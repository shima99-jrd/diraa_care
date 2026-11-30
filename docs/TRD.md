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

1. **Normalise** (`normalize.ts`): every word keeps its original characters (`orig`, for display) and gets a **matching form** (`norm`): NFKC, lowercase; Arabic: remove diacritics and Quranic marks, remove tatweel, unify alef forms (أ إ آ ٱ → ا), yaa forms (ى ی → ي), **and (founder-approved) ة → ه, ؤ → و, ئ → ي**; Persian kaf → kaf. The unification is for comparison only; the engine returns both `matchedText` (original characters as printed, hyphens and punctuation become spaces) and `matchedNormalized`.
2. **Split** into ingredient items on commas, semicolons (Latin and Arabic), parentheses, brackets, periods, colons, slashes, newlines. A match never crosses an item boundary. A leading "Ingredients" / "المكونات" is dropped. Everything from the first "may contain" marker to the end of the text is a separate may-contain segment. English markers (founder-approved): "may contain", "may also contain", "contains traces of", "traces of", "produced in a facility that also processes", "produced in / manufactured in / made in a facility". Arabic markers (need native review): "قد يحتوي", "قد تحتوي", "اثار من".
3. **Word-based matching, never substring.** A wording matches only a run of whole words. English: optional plural "s" on the last word ("broad beans"); hyphens count as spaces. Arabic: a word also matches itself minus one prefix (ال, ب, و, ل and combinations such as بال, وال, لل), only if at least 2 letters remain. So "الفول", "بالفول", "للفول" and "فول" meet, while "فولاذ" does not.
4. **Longest phrase first.** All wording and exclusion candidates in an item are sorted by word count (an exclusion wins a tie) and claim their words greedily. "فول سوداني" (peanut) beats "فول"; "فول عريض" beats "فول".
5. **Exclusions** (fava rule): فول سوداني, فول الصويا, فول صويا. A claimed exclusion produces no match; it is reported in `excluded` for transparency.
6. **Bare "فول" followed by another unclaimed word** becomes Uncertain (flag `unknown_follower` on the variant). If it is the last word of its item, or is followed only by words claimed by a wording or exclusion, it is Alert.
7. **May contain** matches are never Alert: they are Uncertain with `mayContain = true`.
8. **Precedence**: Alert > Uncertain > NothingFound.
9. **Fail closed**: `legible = false` gives Retake (no matches reported). Empty, garbage (few letters) or short text with no match gives Retake. NothingFound needs a real read: at least 15 letters, 3 words, and 70% letters in the ingredient segment. These are named constants in one file, `src/engine/config.ts` (`MIN_LETTERS`, `MIN_WORDS`, `MIN_LETTER_RATIO`), to be tuned on real labels. A match on a short read is still reported, since it can only add a warning.

**Known limits (all documented, tested where possible):**
- Text before an Arabic "فول" is not examined, so "زيت فول" (fava oil) is Alert. **Founder decision: keep it as Alert (cautious). Open question for the specialist reviewer: does refined fava oil matter for G6PD?** Any unlisted compound ending in فول, or an unlisted peanut/soy phrase, can also mis-grade. Only the three listed exclusions exist.
- Arabic exclusions and the may-contain markers are drafts needing native review.
- Spelling variants not in the rules (e.g. "faba", "fava beans" is covered, "favabean" is not) are not matched.
- A may-contain marker cuts everything after it, even if the label puts real ingredients later.
- Plural handling is English-only and only "s".
- `matchedText` shows the original characters, but punctuation such as a hyphen inside a matched phrase becomes a space.
- OCR errors (e.g. a misread letter) simply do not match; the read-quality check is the only protection.

## 4. Label reading: provider adapter

- Environment variables: `LABEL_API_KEY` and `LABEL_API_BASE` (secrets and the provider URL: never hardcoded, never in the repo or in chat), plus `LABEL_MODEL` and `LABEL_MODEL_FALLBACKS`, which have defaults in the code (model names are not secrets). `.env.example` has empty secrets and shows the model defaults; `.env*` is git-ignored (except `.env.example`). Setup is documented in `README.md` (local `.env.local`, and Vercel project environment variables).
- One exported function, `readLabel(image: {base64, mimeType}) -> {text, legible}`, in one file. Switching provider means editing that file and the three variables.
- **Default implementation: OpenAI-compatible chat-completions request** (`{LABEL_API_BASE}/chat/completions`, `Authorization: Bearer`, image as a `data:` URL). The Gemini docs list an OpenAI-compatible base URL (`https://generativelanguage.googleapis.com/v1beta/openai/`) that supports image input but label it beta. The same shape works with OpenRouter. Gemini's own native API (Interactions API, header `x-goog-api-key`, image sent as base64 with `mime_type`, `response_format` with a JSON schema) is documented too, and the adapter can be swapped to it by editing the one file. Exact request fields to be confirmed against the live docs during Phase 2 (UNVERIFIED until a real call succeeds).
- Prompt (fixed): transcribe the ingredient list exactly as printed, in its original language; do not translate, interpret, summarise or assess health; reply with JSON only: `{"text": "...", "legible": true|false}`; set `legible` to false if the ingredient list cannot be read reliably.
- Output validated with Zod (`text` string, `legible` boolean). Invalid JSON, wrong shape, empty `text`, or `legible: false` leads to the Retake state.
- Model choice: owner picks from the vision-capable models in the provider's docs; none is hardcoded. Candidates read from the Gemini docs are in `README.md`. Note: the docs state `gemini-2.5-flash` and `gemini-2.5-pro` are deprecated and route elsewhere on 1 Dec 2026, so avoid them for the assessment day.
- **Demo-label script** `scripts/read-demo-labels.ts` (`npm run read:demo`): reads the photos in `demo-photos/`, runs each through the configured adapter, prints the extracted text and `legible`, so English and Arabic reading can be checked by eye. Never prints the key.

### 4b. Label-reading endpoint as built (Phase 2)

Files: `api/read-label.ts` (thin Vercel wrapper), `src/server/readLabelHandler.ts` (logic, platform-independent), `src/server/labelProvider.ts` (the adapter), `src/server/config.ts`, `src/server/rateLimit.ts`.

- **Input**: `POST /api/read-label` with the **raw image as the body** and `Content-Type: image/jpeg | image/png | image/webp`. The real type is also checked from the first bytes (a PDF labelled as JPEG gets 415). Size limit `LABEL_MAX_IMAGE_BYTES` (default 5 MB, 413 above it, enforced while reading). The profile is never sent. Output: exactly `{ "text": string, "legible": boolean }`.
- **Env vars**: required `LABEL_API_KEY` and `LABEL_API_BASE`; optional with code defaults `LABEL_MODEL` (`gemini-3.5-flash-lite`), `LABEL_MODEL_FALLBACKS` (`gemini-3.1-flash-lite,gemini-3.6-flash`), `LABEL_TIME_BUDGET_MS` (25000), `LABEL_MAX_IMAGE_BYTES` (5 MB), `RATE_LIMIT_PER_MINUTE` (10). A value set in the environment (including the Vercel project settings) overrides the code default. Missing required variables give a clear `config_error` (HTTP 500) naming the variable, never its value.
- **Failure mapping (fail closed)**: invalid or empty model output → one retry, then `200 {text:"", legible:false}` (client shows Retake); `legible:false` or blank text → same; provider timeout → 504; provider 429 → 503; other provider errors (5xx, auth, rejected model name) → 502 with no detail. No failure path ever returns text.
- **Prompt injection**: label text is data. The prompt says so; the response is always exactly `{text, legible}` (extra keys are dropped); the text is returned as JSON only (`nosniff`), never rendered as HTML and never used to build sentences or choose rules; the engine decides from the rules table. Residual risk: a manipulated model could return wrong text (for example omit "fava"); the engine cannot detect that. Mitigation is the prompt, the retake path, and hand-checking on real labels (Phase 6).
- **Privacy**: image and text are not stored or logged. One JSON log line per request holds only `status`, `outcome`, `latencyMs`, `model`, `reads` (1 or 2), `attempts` (one entry per provider call: pass 1 or 2, model, time used, time allowed, and the result kind: `ok`, `timeout`, `rate_limited`, `provider_error` with its HTTP status, `invalid_output`, `cancelled` or `skipped_no_time`), and per-instance counters `requests` and `providerCalls`. No IP, no text, no image.
- **Same-origin only**: no CORS headers are ever sent and there is no OPTIONS handler. A request with a different `Origin`, or `Sec-Fetch-Site: cross-site`, gets 403. Requests with no `Origin` (curl, scripts) are not blocked by this check; they are limited by the rate limit.
- **Rate limit**: per client IP (first `x-forwarded-for`), fixed one-minute window, in memory. Known limit: serverless instances do not share memory, so the real limit is roughly the limit times the number of warm instances, and a cold start resets counts. Proper fix later: a shared store (Vercel KV / Upstash Redis, or the Postgres `api_usage` table in Phase 4) with a global daily cap.
- **Model chain**: the primary model (`LABEL_MODEL`, **code default `gemini-3.5-flash-lite`**) is tried first; on HTTP 503, 429 or a timeout the server tries `LABEL_MODEL_FALLBACKS` in order (**code default `gemini-3.1-flash-lite,gemini-3.6-flash`**; `none` disables) inside one **total** budget `LABEL_TIME_BUDGET_MS` (default 25 s; covers both reads of a double read). A value set in the environment, including the Vercel project settings, **overrides the code default**; the defaults are pinned by a test together with `.env.example`, the README, this document and the runbook. Each model gets an equal share of the time still left, so a slow primary cannot use up the budget (with four models, the primary's share is about 6 s of 25 s). Invalid output, a rejected model name, 401 and 500 do not fall through. The model that answered is logged, never sent to the client. `npm run compare:models` runs the photos in `public/demo/` through each model separately for comparison.
- **Provider call**: OpenAI-compatible `POST {LABEL_API_BASE}/chat/completions` with the image as a `data:` URL, `Authorization: Bearer`. Whether the live Gemini endpoint and model names accept this exact request is UNVERIFIED until a real photo call succeeds (see the Phase 2 report).
- **Demo script**: `npm run read:demo` (uses `tsx`, a dev dependency) reads `public/demo/hit.jpg`, `ambiguous.jpg`, `nothing.jpg`, prints status, latency, extracted text and the engine grade. It loads `.env.local` through Node's `--env-file-if-exists` and never prints the key. If the model name is rejected it says so and tells you to set `LABEL_MODEL` to another model.

### 4c. Browser app as built (Phase 3)

- **Stack as built**: Vite 8, React 19, TypeScript 7, Tailwind CSS 4 (`@tailwindcss/vite`), `vite-plugin-pwa` 2, self-hosted IBM Plex Sans (latin) and IBM Plex Sans Arabic (arabic) through `@fontsource` 5.3, Vitest 5 with `@testing-library/react` 16 and jsdom 31. No third-party scripts or font requests.
- **Flow**: Welcome (profile) → Scan → Reading → Result | Retake | Error, with an Offline banner. The photo is downscaled in the browser (longest side 1600 px, JPEG 0.82), sent only to `/api/read-label`, kept in memory for one scan (so Try again works) and never stored. The returned `{text, legible}` is matched against the **bundled** `data/rules.json` in the browser; `legible=false` or an engine Retake shows the Retake screen, never a guess.
- **Profile**: `localStorage` key `diraa.profile.v1`, every access in try/catch; never sent anywhere.
- **Result text**: built from rule fields (`explanation_*`, `uncertain_reason_*`, evidence level, source) and `src/i18n/safetyStrings.ts` only. Placeholder rule text is replaced by fixed "pending" strings. Source display: a link when `source_url` exists, otherwise "(link to be confirmed)" or "Source to be supplied". The label-ambiguity rule shows a label-limit note instead of an evidence level and source.
- **Dev**: `npm run dev` runs the UI and the same API handler in one process (a dev-only Vite middleware loads `.env.local` with Vite's `loadEnv`). On Vercel the handler runs as `api/read-label.ts`; `vercel.json` raises its max duration so the 25 s budget fits (UNVERIFIED against the plan's limits).
- **PWA**: app shell, fonts and icons are precached (about 0.5 MB); `/api` is never cached. Offline: the shell opens and shows the offline banner; scanning needs a connection. Cached demo results are Phase 6.
- **Size**: about 107 kB gzipped JavaScript.
- **Checks in tests**: forbidden words on every screen and result in both languages, contrast of design tokens, logical CSS properties only, touch-target classes, offline, cancel, retry, localStorage failure, and isolation of the Open Food Facts test set from the app.

### 4d. Demo hardening and deployment readiness (built after Phase 3)

- **Demo examples (Plan B)**: `data/demo-results.json` holds the text read from the three demo photos, generated by `npm run build:demo` (the same adapter and engine as the app; a missing or unreadable photo is reported and nothing is invented). The UI row "Try a demo product" and the Error / Retake offer "Use a demo example instead" load the saved text, run `matchIngredients` and show the normal result screen with the tag "Demo example (saved result, sample label)" (the demo photos are generated sample labels, not real products). No network is used. Until the file is generated the row and offers are hidden.
- **Time budget**: `LABEL_TIME_BUDGET_MS` (default 25000; `LABEL_TIMEOUT_MS` still accepted) is the total across all models. The Vercel function limit for the plan is UNVERIFIED; `vercel.json` asks for 30 s. If the limit is lower, set the budget below it and use fewer fallbacks (README).
- **`GET /api/health`**: returns `{ ok, config, provider }`, all booleans. `provider` is an authenticated `GET {base}/models` with a 5 s timeout, cached for 30 s, rate limited to 12 per minute per IP. It never returns the key, URL, model name, error text or variable names (tests assert this).
- **Offline**: the generated service worker precaches `index.html`, JS, CSS, the four fonts, icons and the manifest, takes control at once (`skipWaiting`, `clientsClaim`), serves `index.html` for navigations and never caches `/api` (`npm run check:offline`). The built-in browser pane cannot register service workers, so the live offline test was not run there (see the Phase report).
- **About screen**: "How this works and its limits", reachable from the header of every screen; text in `safetyStrings.ts`. A scan that finishes while About is open waits behind it.
- **Check-with-doctor line**: shown on every result screen (and in About); the information-only line was shortened to avoid repeating it.

### 4e. Double read before "Nothing found" (safety improvement)

**Why.** A vision model can miss text. A miss that hides "fava" would turn a real Alert into "Nothing found", the most dangerous error the app can make. So "Nothing found" is shown only when two independent reads of the same photo agree.

**Rule** (`src/engine/doubleRead.ts`, pure function `combineReads`):
1. The first read is matched as usual. Alert, Uncertain and Retake stand as they are (a warning is never removed), so they need no second read.
2. If the first read gives Nothing found, a second read is matched too. **Any Alert or Uncertain from the second read wins** (union of matches), even if the two texts differ a lot.
3. If both reads give Nothing found but their texts are less similar than `READ_AGREEMENT_MIN_SIMILARITY` (in `src/engine/config.ts`), the reads disagree: **Retake**.
4. A missing, failed or unreadable second read is **Retake** (fail closed). Only a Nothing found agreed by both reads is shown.

**Second read** (`src/server/verifiedRead.ts`), **hedged**. Production measurements (30 Nov 2026, from the per-attempt data in the function log) showed that the first read is fast and steady (about 1 s, 0.8 to 1.0 s on every run), but the next model in the chain, `gemini-3.1-flash-lite`, answered in about 1 s on only 4 of 10 second reads and hung until its timeout on the rest; `gemini-3.6-flash` never answered first and `gemini-3.8-flash` was rate limited or unavailable on 6 of 7 tries; the **same model as the first read with a different prompt answered in 0.75 to 1.1 s on 6 of 6 tries**. Waiting for each model's full time share in turn therefore sometimes used the whole 25 s budget and ended in Retake (1 of 6 runs, up to 26 s). So the candidates are started **side by side**, one every `SECOND_READ_HEDGE_MS` (1.5 s) or at once when one fails, and the **first answer wins**; the others are cancelled (logged as `cancelled`). Order: (1) the **next model in the chain** after the one that answered the first read (wrapping round), the most independent read; (2) the **same model with a different prompt** (`SECOND_PASS_PROMPT`: a slow, line-by-line pass with the same verbatim, data-not-instructions and JSON-only rules), less independent but fast and steady; (3) the remaining models. With only one model configured, only candidate 2 exists. If nobody answers in time, `verify` is `null` and the browser shows Retake. One upload, one HTTP request: the server decides whether a second read is needed (using the bundled rules) and returns it as `verify` (a `{text, legible}` object, or `null` if it failed; absent when no second read was needed). **The browser makes the final decision** with `combineReads` and fails closed if `verify` is absent while its own rules say Nothing found (an old server, or rules that differ). Saved demo examples follow the same rule: the Nothing found example stores its second read as `verify_text`.

**Threshold: `READ_AGREEMENT_MIN_SIMILARITY = 85`** (proposed, to be tuned on real labels; similarity is bigram Dice, 0 to 100, ignoring case, punctuation, spacing and Arabic diacritics; "at least 85" agrees). Measured on synthetic pairs of one ingredient list: formatting only 100, one wrong letter 97, one dropped item 96, two dropped items 85, English plus Arabic block versus English only 68 to 77, half the items 65, a different product 26. A first proposal of 75 let a missing Arabic block through, so it was raised. **Real pair measured: the two reads of the Nothing found sample label agreed at 96/100.** A single dropped item cannot hide a match (if either read has a trigger word it wins), so the threshold mainly guards against badly degraded reads.

**Time budget.** `LABEL_TIME_BUDGET_MS` (default 25 s) is now the total for the whole scan, both reads. The first read can use all of it; the second gets what is left, and its candidates run side by side inside that time. If less than 2 s is left the second read is not attempted and the result is Retake.

#### Cost and latency impact

| Scan outcome | Provider reads | Typical added latency |
| --- | --- | --- |
| Alert, Uncertain, Retake (first read not legible or too short) | 1 (no change) | none |
| Nothing found (the common case for products without triggers) | **2** | + one more read |

- **Cost.** Every scan that ends in Nothing found makes two provider calls instead of one, so cost per scan rises by up to 100% for those scans. Most products contain none of the listed ingredients, so most scans will be in this group (share UNVERIFIED), which makes the average close to double. Cost per read is still not measured and no price is assumed here; with a free-tier key the effect is on the request quota instead (a Nothing found scan uses two calls, plus any fallback calls when a model is busy). The usage log records `reads` (1 or 2) and the per-instance `providerCalls` counter so the real number can be read. The per-IP rate limit counts HTTP requests (one per scan), not provider calls.
- **Measured latency on the live site** (production `https://diraa-care.vercel.app`, from a laptop, so network included; 30 Nov 2026; default chain; the three sample labels): **Alert and Uncertain: one read, about 2 to 3 s end to end** (function time 1.3 to 2.3 s). **Nothing found: two reads, 2.6 to 4.7 s over 12 runs (median 4.1 s), and 12 of 12 completed.** History of the same scan: with the sequential fallback it took 3.4 to 26 s over 6 runs and 1 of 6 failed (the second read timed out, so the app would show Retake); with the first hedged version, candidate 3 (the same model with a different prompt) started last, 10 of 10 completed in 2.8 to 9.2 s (median about 7 s); starting it second and shortening the hedge delay gave the figures above. Locally the best case was about 2.5 s. Times depend on the provider's load and can change: re-measure before the demo (`vercel logs` shows every attempt).
- **Default chain.** Because the next model in the chain is used on most scans, the default fallbacks (`gemini-3.1-flash-lite,gemini-3.6-flash`) start with a fast model and keep the slower ones after it. Check the combination you actually deploy with `npm run read:demo` (it prints reads, latency and agreement) and `npm run compare:models`, and make sure the Vercel project settings do not hold older values (they override the code).
- **Vercel.** Worst-case scan time is still bounded by `LABEL_TIME_BUDGET_MS`, so the function-limit guidance in the README is unchanged.

**Limits.** A second read by the same model with a different prompt is less independent than a different model. Two reads that both miss the same text still agree on Nothing found; the similarity check cannot see that. The first read is the only one used when it finds an Alert or Uncertain. The server's decision to make a second read uses the bundled rules; the browser re-checks with its own, so a rules mismatch can only cause a Retake, never a Nothing found without agreement.

### 4f. Allergy profile, medicine check, no database (final build, 30 Nov 2026)

**No database, on purpose.** The prototype keeps no database and no server-side storage of any kind: the profile (G6PD and allergens) lives only in the browser's `localStorage`, photos are never stored, and rules are bundled files (`data/rules.json`, `data/medicine-rules.json`). This is a deliberate choice for the 1 Dec prototype (privacy, and nothing that can break the demo path); the Phase 4 backend stays unbuilt.

**Profile and engine.** The profile screen has G6PD deficiency plus nine food allergens (milk, egg, peanut, tree nuts, wheat, soy, fish, shellfish, sesame). Each rule has a `condition` ("g6pd" or "allergy:<id>"). `rulesForProfile` (`src/engine/profileRules.ts`) keeps only the rules for the conditions the user selected, and the browser matches with those. The matching is the existing one (whole words, Arabic normalisation, "may contain" never Alert, longest phrase first). One change: matching is done per condition, so a condition's exclusions (fava excludes Arabic "peanut") cannot hide another condition's match (the peanut allergy rule). With a G6PD-only profile the results are identical to before (tests). Nothing found keeps the double-read rule and the not-a-guarantee sentence for every profile.

**The server never sees the profile**, so it cannot know which rules apply. It therefore makes the second read on every legible food scan (`verifyAlways`), and the browser decides, with the profile's rules, whether the second read is needed (Alert and Uncertain ignore it). Cost: every legible scan makes two provider calls, and Alert and Uncertain scans now take about as long as Nothing found scans (see section 4e for the measured times).

**Rules data (final build).** Allergen rules come only from EU Regulation (EU) 1169/2011, Annex II; the fava rule's `source_url` and `source_quote` from the MedlinePlus Genetics page; medicine entries from the CPIC G6PD guideline page. Each rule stores `source_name`, the exact `source_url`, a short exact `source_quote` (new field) and an explanation built from that quote with attribution. Evidence level is filled only when the source states one (`Not reviewed` otherwise). Everything is `draft`. `docs/RULES_SOURCE.md` lists every source opened, the date, what could not be opened and every field left as "source to be supplied". English allergen wordings are limited to words printed in the Annex II entries (a test enforces it), so common words that are not in the entries (for example soy lecithin, whey, shrimp) are not matched.

**Medicine check** (`POST /api/read-label?kind=medicine`, `src/engine/medicine.ts`, `data/medicine-rules.json` with its own Zod schema). The model only transcribes the medicine name and active ingredient (JSON only, same contract; its prompt forbids any comment on suitability). The text is read twice. The browser shows what was read and asks the user to confirm it (PRD requirement 9), then the rules decide. The only outcomes, all from `safetyStrings.medicine`: (a) "Known concern, ask a pharmacist or doctor" when a rule matches the user's profile (one read is enough, a concern in either read wins); (b) "We could not match this medicine to our rules. Ask a pharmacist or doctor." when the ingredient is not in the table; (c) "No concern found in our rules; this is not approval" ONLY when both reads name the same table entry that has `concern_level = no_concern_found` for the user's conditions. An unreadable photo, or a missing or unreadable second read, is Retake. A medicine is never shown as OK, fine or allowed (tests scan the strings). The shipped table contains only known concerns (the approved sources give no "no concern" entries), so outcome (c) is built and tested but cannot occur with the shipped data. Medicine checks use the G6PD rules, so they need G6PD in the profile.
### 4g. The /showcase route (30 Nov 2026)

A fully Arabic (RTL) showcase at `/showcase`, reusing the engine, i18n, rules and `data/demo-results.json`. **Owner decision (rule 7 clarification, 30 Nov 2026):** its "registration" is a local simulation: a medical-file form saved in `localStorage` under one key (`diraa.showcase.file.v1`), no account, no password, no cookie, nothing sent. It is labelled "محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك". The route makes **no network call** and uses no key (tests spy on fetch, XHR, beacon and WebSocket, and scan the source for network code); results are saved samples run through the same engine (`combineReads`, `checkMedicine`, `rulesForProfile`), always labelled "نتيجة محفوظة، وليست فحصًا حيًّا", and every screen carries the badge "عرض تجريبي (محاكاة، نتائج محفوظة)".

**Code.** `src/showcase/`: `Showcase.tsx` (layout: sticky header; on desktop two columns, the explanation panel and a phone frame; below 1024 px no frame, the app fills the screen and the eight steps stack below), `PhoneApp.tsx` (the clickable app: registration, product scan, medicine scan, results history, limits, bottom tab bar), `file.ts` (the local medical file, Zod-validated), `strings.ts` (the Arabic page text as [Arabic, English meaning] pairs, included in `docs/ARABIC_REVIEW.md`), `art.tsx` (original SVG illustrations), `showcase.css` (logical properties only; reduced motion respected). `src/main.tsx` loads the showcase or the main app lazily by path, so neither loads the other's code; `vercel.json` rewrites `/showcase` to the app shell, and the service worker's navigation fallback serves it offline. Safety sentences (badge, simulation label, consent, saved-sample tag, limits list) are in `src/i18n/safetyStrings.ts`; the Arabic draft badge now reads "قواعد مسودة، بانتظار مراجعة مختص" (owner wording).

**Behaviour that follows the rules.** Only the conditions saved in the file are checked. A product whose saved data has a single read (the "hit" and "ambiguous" samples) is a Retake for a profile that does not select the condition that matched, with the reason shown, because Nothing found is never shown from one read. The medicine screen uses the same three sentences and needs G6PD in the file; the shipped medicine table has no "no concern" entry, so that outcome cannot appear. The medicines listed in the file are stored on the device only and are not used in checks yet.

**Logo and icons** are generated from `scripts/logo-shapes.ts` by `npm run make:icons` (shield, scan frame, leaf; no tick). See `docs/ASSETS.md`. The main app's favicon and PWA icons now use this logo.
### 4h. The /prototype route (30 Nov 2026)

An interactive Arabic (RTL) prototype of the product-ingredient analysis, at `/prototype` (hash routes: `#/`, `#/register`, `#/dashboard`, `#/profile/edit`, `#/analyze`, `#/result/<id>`, `#/demo`, `#/history`, `#/about`). Pages: home, health-file registration and editing, dashboard (welcome, summary, scan button, recent products, health alerts), product analysis (photo upload or camera, saved samples, manual ingredient entry), result, a personalised demonstration, history and about. Nav: الرئيسية، الملف الصحي، تحليل المنتجات، سجل التحليلات، عن المشروع. Nothing about wearables, sensors or the environment is in it (a test scans for it).

**Same rules as the showcase.** It is a local simulation: the health file (name, a DEMO email, G6PD / food allergy / no specific condition, allergy types, a typed "other allergy") and the analysis history are in `localStorage` only (`diraa.prototype.profile.v1`, `diraa.prototype.history.v1`). No account, no password, no cookie, no network call, no key (tests spy on fetch, XHR, beacon and WebSocket and scan the source). The email is stored only on the device and never validated or sent; the form says so. This extends the 30 Nov 2026 owner clarification of rule 7 (see section 7 and CLAUDE.md).

**What is real and what is saved.** Saved samples (`data/demo-results.json`, with their sample photos in `public/demo/`) carry their saved readings and go through `combineReads`; **typed ingredients go through `matchIngredients` on this device**. A typed list is the user's own input, not an AI reading, so the double-read rule does not apply to it; its result is labelled "typed by you", clarity "entered by you", and a "no match" result still carries the not-a-guarantee line. A photo can be chosen and previewed but is **not read** (there is no AI connection): the page says so and offers the samples or manual entry. Only the conditions selected in the file are checked (`rulesForProfile`). An allergy typed as free text has no rules, so the result says it was not checked. A file with "no specific condition" checks nothing and says so.

**The three statuses** (owner wording, from `safetyStrings.prototype`): "تنبيه صحي: مكون يحتاج إلى مراجعة." (Alert), "لم يتم العثور على تطابق ضمن قواعد المعلومات المتاحة." (no match, always followed by the not-a-guarantee line), "تعذر التأكد من بعض المكونات." (Uncertain, or a Retake such as a saved sample with only one reading, or typed text that is too short). The result shows the product name (if given), the extracted ingredients, the flagged ingredient, why (the condition in the file), a simple explanation (the rule's text, built from its source quote), the source and evidence level, and the clarity of the extracted data. No absolute wording ("آمن تمامًا", "ممنوع تمامًا") is used (a test checks).

**Demonstration (`#/demo`).** One saved product, two health files (G6PD, wheat allergy), computed live by the same engine from fixed rules: the result changes with the file, deterministically, and the page says it is a demo and not a medical assessment.

**Code.** `src/prototype/`: `Prototype.tsx` (hash router, nav, page transition), `pages.tsx`, `store.ts` (Zod-validated file and history), `analysis.ts` (one analysis), `strings.ts` (Arabic text as [Arabic, English meaning] pairs, in `docs/ARABIC_REVIEW.md`), `prototype.css` (logical properties only, reduced motion respected). It reuses the showcase illustrations (`docs/ASSETS.md`). The sample photos are now precached so the pages work offline. Class names use the `dc-` prefix (the logical-properties test would read `pr-` as a physical utility).
### 4i. The prototype reads real photos (30 Nov 2026, owner request)

**Owner decision, 30 Nov 2026:** `/prototype` now sends the user's photo to the existing reading endpoint (`POST /api/read-label`, the vision model behind the server-side key, double read), through the one door `src/prototype/ocr.ts`. This replaces the earlier "no network call" statement of section 4h for the photo only. What still never leaves the device: the health file, the history, typed or edited text, and the account simulation. The photo is downscaled in the browser, sent as the request body and not stored (a test checks that the request carries no profile data and that the history stores no photo; the photo is shown for the current session only).

**OCR service.** There is no Google Cloud Vision key here, so the reading is done by the project's vision model (Gemini, chain with fallbacks) through the existing endpoint. It is not Google Cloud Vision; if a Vision key is supplied later only `readLabelProvider` changes. If the service is not set up, down, slow or rate limited, or the browser is offline, the page shows a clear message plus "no analysis was done", and offers retake or manual entry. A failed or empty reading never produces a result, and saved samples are never used in its place.

**Journey.** account (a local simulation) -> health file -> photograph -> reading -> **review and correct the extracted text** -> analysis -> results. The review page shows the text (editable), the cleaned ingredient list and the photo. Changing the text makes it the user's own input (single input, tagged "typed by you", reliability "user"); unchanged text keeps the two readings and the double-read rule. Results can be reopened for editing and re-analysis. Saved samples live in a separate "test data" section and carry a "saved test sample" tag everywhere; live readings carry "live reading of your photo".

**Matching and the Evidence Card.** The engine is unchanged: whole-word matching with Arabic normalisation and the wordings listed in the rules (that is where synonyms are unified); fixed documented rules decide. The AI only reads the text; it neither explains nor judges (CLAUDE.md, owner-approved: explanations are the rules' own quote-based text). A finding raises an **Alert only if its rule has a source URL and a quote** (a guard in `src/prototype/analysis.ts`, tested); otherwise it is shown as "insufficient information". Each finding has an Evidence Card (`evidence.tsx`): ingredient, linked condition, why, simple explanation, medical source with a direct link, the source quote and evidence level, reliability of extracting that ingredient (found by both readings / one reading / the user's own text) and a review state: documented alert, needs review, or insufficient information (the rule itself stays a draft, and says so). The three result statuses are now "تنبيه صحي يستدعي الانتباه." / "معلومات تحتاج إلى مراجعة." / "لم يتم العثور على تطابق ضمن القواعد المتاحة." (plus the not-a-guarantee line). The result page also lists the ingredients that could not be verified, marks the matched ones in the ingredient list, shows the product image for the session, and says other ingredients are not covered by the current rules.

**Structured data instead of a database.** The rules, sources, quotes and synonyms are structured, Zod-validated files (`data/rules.json`, `data/medicine-rules.json`); there is still no database (deliberate, see section 4f). **Personal demo:** one saved sample analysed for a G6PD file and a wheat-allergy file; results differ only where a documented rule applies, and nuts and legumes are not assumed to be a risk for G6PD (the chickpea rule has no source, so it is never an Alert).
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

**Owner decision, 30 Nov 2026 (rule 7 clarification):** the `/showcase` "registration" is a local simulation. The medical-file form is saved in `localStorage` on the device and nowhere else: no account, no password, no server call, no cookie. The showcase calls no API and uses no key (saved demo results only). It is labelled "محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك" on the form. See section 4g.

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
