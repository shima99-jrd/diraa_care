# DIRAA CARE: Technical Requirements Document (TRD)

Status: draft for hackathon prototype. Product scope source of truth: the PRD (`DIRAA CARE – Omantel AI Hackathon PRD.md`).

> **PRD update needed (owner action).** The PRD §5.1 and §7.1 still say "no backend". This TRD supersedes that: we are building a small backend (rules API, reviewer page, feedback, label-reading endpoint). The PRD has not been edited; it needs updating to match. Also, the PRD's §7.1 line "AI … writes the plain-language explanation" is superseded by decision C1: the AI never writes medical explanations; each rule stores reviewed explanation text in Arabic and English.

Items marked UNVERIFIED need confirmation.

## 1. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | Vite + React + TypeScript, mobile-first PWA (`vite-plugin-pwa`) | Static build, installable, phone browser, offline cache. |
| Styling | Tailwind CSS, logical properties (`ms-`, `ps-`, `text-start`) | RTL and LTR without duplicate styles. |
| i18n | Plain TS dictionaries (`en`, `ar`) + `dir` attribute | Two languages only. |
| API | Vercel serverless functions in `/api` | Same deploy as the app; keys stay server-side. |
| Database | Hosted Postgres, free tier. **Proposed: Neon.** | See §5. |
| Label reading | Gemini via one provider adapter (`api/_lib/labelProvider.ts`) | Owner decision; adapter keeps it swappable. |
| Validation | Zod (rules, AI output, API payloads) | One schema layer shared by client, server and tests. |
| Tests | Vitest | Engine, schema, safety strings, offline demo flow. |

## 2. Architecture (maps to the PRD flow)

1. **Input**: camera or upload. Photo is downscaled in the browser and kept in memory only.
2. **UI**: profile pick, capture, reading, results, retake, error, offline (see `APP_FLOW.md`, `UI_UX_BRIEF.md`).
3. **AI (read only)**: `POST /api/read-label` sends the image to the provider through the adapter and returns `{ "text": string, "legible": boolean }`. No classification, no explanation.
4. **Business logic (decides)**: `src/engine/match.ts` matches `text` against the rules and returns Alert, Uncertain, Nothing found, or Retake. Pure function, no network.
5. **Data**: Postgres is the master copy of rules (`GET /api/rules`). A bundled `data/rules.json` is the client fallback and is what the demo uses. Profile stays in `localStorage`.
6. **Output**: result text comes from the rule's stored `explanation_en/ar` plus the central strings file.
7. **Human checkpoint**: reviewer page (specialist marks rules reviewed with name and date, logged), retake on unreadable photos, medicine ingredient confirmation (Phase 7 only).

### Resilience rule (hard requirement)

The app must work with the backend and the AI provider both down. Phase 4 (backend) is additive and must never be able to break the demo:
- The client ships `data/rules.json` and `data/demo-results.json` in the bundle and precaches them.
- Rules sync from `GET /api/rules` runs in the background with a short timeout. A synced set replaces the bundled set only if it passes schema validation and has a rules version at or above the bundled one. Any failure is silent and the bundled set stays.
- The three demo products render from cached results with no network.
- Automated test: full demo flow with the network blocked (Phase 6).
- The reviewer page and feedback are separate routes; their failure affects nothing else.

## 3. Key technical decisions

- **AI never decides and never explains.** It transcribes. Grades, reasons, evidence and sources are rule data.
- **Fail closed.** Invalid model JSON, `legible: false`, timeout or provider error leads to Retake or Error, never to a result.
- **Profile never leaves the device.** `/api/read-label` receives the image only.
- **Provider-agnostic.** Everything provider-specific lives in `api/_lib/labelProvider.ts` plus three env vars.
- **Rules are data with a lifecycle.** Rule changes happen through the reviewer page and are written to `rule_review_log`.
- **Evidence level and review status are separate fields.** Evidence level: `Established`, `Limited or conflicting`, `Not reviewed`. Review status: `draft`, `reviewed`.

## 3b. Matching approach (implemented in `src/engine/`, Phase 1)

The engine is a pure function: `matchIngredients(text, rules, { legible })` returns `{ outcome, matches, excluded, retakeReason?, draftRules }`. It returns rule ids, enums and the matched wording only; it never builds a user-facing sentence.

1. **Normalise** (`normalize.ts`): NFKC, lowercase; Arabic: remove diacritics and Quranic marks, remove tatweel, unify alef forms (أ إ آ ٱ → ا) and yaa forms (ى ی → ي), Persian kaf → kaf. Not unified (decision to confirm): ta marbuta (ة) vs ha (ه), hamza on waw/yaa (ؤ ئ).
2. **Split** into ingredient items on commas, semicolons (Latin and Arabic), parentheses, brackets, periods, colons, slashes, newlines. A match never crosses an item boundary. A leading "Ingredients" / "المكونات" is dropped. Everything from the first "may contain" marker (English or Arabic) to the end of the text is a separate may-contain segment.
3. **Word-based matching, never substring.** A wording matches only a run of whole words. English: optional plural "s" on the last word ("broad beans"); hyphens count as spaces. Arabic: a word also matches itself minus one prefix (ال, ب, و, ل and combinations such as بال, وال, لل), only if at least 2 letters remain. So "الفول", "بالفول", "للفول" and "فول" meet, while "فولاذ" does not.
4. **Longest phrase first.** All wording and exclusion candidates in an item are sorted by word count (an exclusion wins a tie) and claim their words greedily. "فول سوداني" (peanut) beats "فول"; "فول عريض" beats "فول".
5. **Exclusions** (fava rule): فول سوداني, فول الصويا, فول صويا. A claimed exclusion produces no match; it is reported in `excluded` for transparency.
6. **Bare "فول" followed by another unclaimed word** becomes Uncertain (flag `unknown_follower` on the variant). If it is the last word of its item, or is followed only by words claimed by a wording or exclusion, it is Alert.
7. **May contain** matches are never Alert: they are Uncertain with `mayContain = true`.
8. **Precedence**: Alert > Uncertain > NothingFound.
9. **Fail closed**: `legible = false` gives Retake (no matches reported). Empty, garbage (few letters) or short text with no match gives Retake. NothingFound needs a real read: at least 15 letters, 3 words, and 70% letters in the ingredient segment (constants `MIN_LETTERS`, `MIN_WORDS`, `MIN_LETTER_RATIO`, to confirm). A match on a short read is still reported, since it can only add a warning.

**Known limits (all documented, tested where possible):**
- Text before an Arabic "فول" is not examined, so "زيت فول" (bean oil) is Alert and any unlisted compound ending in فول, or an unlisted peanut/soy phrase, can mis-grade. Only the three listed exclusions exist.
- Arabic exclusions and the may-contain markers are drafts needing native review.
- Spelling variants not in the rules (e.g. "faba", "fava beans" is covered, "favabean" is not) are not matched.
- A may-contain marker cuts everything after it, even if the label puts real ingredients later.
- Plural handling is English-only and only "s".
- The matched wording returned is the normalised text, not the original characters.
- OCR errors (e.g. a misread letter) simply do not match; the read-quality check is the only protection.

## 4. Label reading: provider adapter

- Environment variables only: `LABEL_API_KEY`, `LABEL_API_BASE`, `LABEL_MODEL`. Never hardcoded, never in the repo or in chat. `.env.example` has empty values; `.env*` is git-ignored (except `.env.example`). Setup is documented in `README.md` (local `.env.local`, and Vercel project environment variables).
- One exported function, `readLabel(image: {base64, mimeType}) -> {text, legible}`, in one file. Switching provider means editing that file and the three variables.
- **Default implementation: OpenAI-compatible chat-completions request** (`{LABEL_API_BASE}/chat/completions`, `Authorization: Bearer`, image as a `data:` URL). The Gemini docs list an OpenAI-compatible base URL (`https://generativelanguage.googleapis.com/v1beta/openai/`) that supports image input but label it beta. The same shape works with OpenRouter. Gemini's own native API (Interactions API, header `x-goog-api-key`, image sent as base64 with `mime_type`, `response_format` with a JSON schema) is documented too, and the adapter can be swapped to it by editing the one file. Exact request fields to be confirmed against the live docs during Phase 2 (UNVERIFIED until a real call succeeds).
- Prompt (fixed): transcribe the ingredient list exactly as printed, in its original language; do not translate, interpret, summarise or assess health; reply with JSON only: `{"text": "...", "legible": true|false}`; set `legible` to false if the ingredient list cannot be read reliably.
- Output validated with Zod (`text` string, `legible` boolean). Invalid JSON, wrong shape, empty `text`, or `legible: false` leads to the Retake state.
- Model choice: owner picks from the vision-capable models in the provider's docs; none is hardcoded. Candidates read from the Gemini docs are in `README.md`. Note: the docs state `gemini-2.5-flash` and `gemini-2.5-pro` are deprecated and route elsewhere on 1 Dec 2026, so avoid them for the assessment day.
- **Demo-label script** `scripts/read-demo-labels.ts` (`npm run read:demo`): reads the photos in `demo-photos/`, runs each through the configured adapter, prints the extracted text and `legible`, so English and Arabic reading can be checked by eye. Never prints the key.

## 5. Backend (Phase 4, after the demo path works)

**Database: proposed Neon (serverless Postgres).** Plain Postgres, no extra platform to learn, serverless driver works well from Vercel functions, free tier. Alternative: Supabase (more features we do not need: auth, storage). Free-tier limits and cold-start behaviour are UNVERIFIED; the offline fallback covers cold starts.

**Tables**: `sources`, `rules`, `rule_variants`, `rule_review_log`, `feedback`, plus `api_usage` (daily call counts for usage visibility and rate limiting). Columns are in `BACKEND_SCHEMA.md`.

**Endpoints**
| Endpoint | Purpose |
| --- | --- |
| `POST /api/read-label` | Image in, `{text, legible}` out. Rate-limited, call count logged. |
| `GET /api/rules` | Returns `{ rules_version, rules[] }`. Version increases on every reviewer change. |
| `POST /api/feedback` | Opt-in only. Stores rule id, result type, timestamp, optional text (max 500 chars). |
| Reviewer routes (`/reviewer`, `/api/reviewer/*`) | Password-protected (env secret). List rules including drafts, mark reviewed with reviewer name and date, view usage. Every change writes to `rule_review_log`. |

**Reviewer auth (demo level).** Single shared password in `REVIEWER_PASSWORD`; on success the server sets an httpOnly, signed, short-lived cookie (signing key in `SESSION_SECRET`). Login attempts are rate-limited. This is not real authentication; per-reviewer accounts come later.

**Rate limiting and usage logging.** Per client (hashed IP) limit on `/api/read-label` (initial target: 10 requests per minute, 60 per day; tune later), plus a global daily cap to protect the provider quota. Phase 2 ships an in-memory limiter and a console log of call counts so it works with no database; Phase 4 persists counts to `api_usage` and shows them on the reviewer page. In-memory limits are per serverless instance, so they are approximate (UNVERIFIED how strict on Vercel).

**Explicitly out of scope on the server**: user accounts, stored photos, the health profile. `feedback` never stores the profile, the scan text or the image.

## 6. Error handling

| Case | Behaviour |
| --- | --- |
| `legible: false`, empty text, invalid JSON, wrong shape | Retake. No result. |
| Provider error, timeout, rate-limited (429) | Error state with retry; demo items still open. |
| Backend or database down | Bundled rules and demo results are used; no error shown to the user. |
| Offline | Banner; demo items only. |
| Camera denied | Upload fallback. |
| Rule sync returns invalid data | Ignored; bundled rules stay. |

## 7. Security and privacy

- Keys only in server environment variables; a test greps the client bundle for key-like strings and variable names.
- No accounts, no stored photos, no health profile on the server.
- Photos are sent to the third-party provider for reading; the provider's retention and training terms apply (UNVERIFIED, to check before real users). Omani data-protection requirements UNVERIFIED (PRD §6).
- Feedback is opt-in, minimal, and free text carries a warning not to enter personal details.
- Reviewer endpoints require the cookie; all SQL is parameterised.
- No analytics, no third-party scripts.

## 8. Performance targets (targets, not measured)

- Capture to result: ≤ 10 s on a typical mobile connection.
- Cached demo result: ≤ 1 s, no network.
- App shell: ≤ 200 kB gzipped JS.
- Cost per scan: not measured; measure with the demo script and usage log.

## 9. Offline and caching

Service worker precaches the shell, `rules.json`, `demo-results.json` and demo images. Rules sync updates a local copy only after validation. New scans need the network.

## 10. Testing strategy

- **Engine**: every variant, Arabic normalisation, grade precedence, retake on `legible: false`.
- **Schema**: rules need `source_name`, `evidence_level`, `review_status`; `reviewed` needs reviewer and date.
- **Safety strings**: fails on "safe" and Arabic equivalents; Nothing-found text contains not-a-guarantee; draft badge rendered while any rule is draft.
- **Adapter contract** (mocked provider): valid, invalid JSON, `legible: false`, timeout.
- **Bundle secrets**: no key variables in the client bundle.
- **Offline demo flow**: the full demo runs with all network requests blocked.
- **Backend** (Phase 4): reviewer-auth, review-log write on every change, rules version increments, rate limit, feedback accepts only the allowed fields.
- **Manual**: 10+ real labels hand-checked, no fava variant missed.

## 11. Known limitations

- Rules are drafts until a specialist reviews them; the app says so.
- OCR can fail on curved packs, glare, low light.
- Only a small set of ingredients is covered; the rest are not flagged.
- Reviewer login is demo-level, not real authentication.
- In-memory rate limits are approximate on serverless.
- Arabic variants and strings need native review.
- No outside user testing yet.
- Regulatory status as a medical device UNVERIFIED.
