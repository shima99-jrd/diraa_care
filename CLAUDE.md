# CLAUDE.md: DIRAA CARE

**Read the docs in `/docs` before changing code.** The PRD (`DIRAA CARE – Omantel AI Hackathon PRD.md`) is the source of truth, with two owner-approved overrides recorded in the docs: (1) there IS a backend (the PRD still says "no backend" and needs updating; do not edit the PRD); (2) the AI never writes medical explanations, each rule stores reviewed explanation text in Arabic and English. If anything else conflicts with the PRD, stop and tell the owner.

## Summary

Hackathon prototype (Omantel AI Hackathon assessment, 1 Dec 2026). People in Oman with G6PD deficiency (allergies later) photograph a food label. A vision model transcribes the ingredient text (English and Arabic). A fixed, sourced rules table decides. The app shows **Alert**, **Uncertain** or **Nothing found**, each with a plain-language reason, evidence level and source link. **AI reads; verified rules decide. The AI never decides health risk and never explains it.**

## Non-negotiable safety rules (enforced by tests)

1. The word "safe" (and Arabic equivalents) never appears in any user-facing string.
2. "Nothing found" always says it is not a guarantee.
3. Unreadable photos produce a "please retake" state, never a guess.
4. Every rule has a named source, an evidence level and a review status. Unreviewed (draft) rules show "Draft rules, pending specialist review" on screen.
5. Medicine checks (if built) never say a medicine is OK to take. Only: "Known concern, ask a pharmacist or doctor" or "No concern found in our rules; this is not approval."
6. Do not invent medical content. Rules data comes from the owner or named sources the owner provides. If a rule needs a source you don't have, write "source to be supplied".
7. Health data stays on the device. No user accounts, no photo storage, no health profile on any server. **Owner clarification, 30 Nov 2026:** the `/showcase` "registration" is a LOCAL SIMULATION (a medical-file form saved in `localStorage` only; no account, no password, nothing sent anywhere; the showcase makes no network call and uses no key). It is always labelled "محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك". The same holds for /prototype (a demo email, a health file and a history kept in localStorage only; no account, no network call). This clarifies rule 7, it does not weaken it.

## Resilience rule

The app must work with the backend and the AI provider down. The client bundles `data/rules.json` and cached demo results. Backend features (Phase 4) are additive and must never be able to break the demo path. Keep a test that runs the full demo flow with the network off.

## Vocabulary

Evidence level: `Established` | `Limited or conflicting` | `Not reviewed` | `Not applicable`. `Not applicable` is allowed only when `basis = label_ambiguity` (schema test). Basis: `medical_evidence` | `label_ambiguity`. Review status (separate field): `draft` | `reviewed`. Grade: `alert` | `uncertain`.

## Rules data

`docs/RULES_SOURCE.md` is the ONLY source for `data/rules.json` and `data/medicine-rules.json` (fava, unspecified legume, chickpea; since the owner authorisation of 30 Nov 2026 also the nine EU Annex II allergens and the CPIC medicine entries, each with its exact source URL and quote). Do not add rules beyond the approved sources (for example pea protein, lentil, soy lecithin or henna) without new written approval. Explanation text is either founder-supplied, or built from the rule's exact `source_quote` with attribution (never your own wording); a field with no source stays "to be supplied by founder" / "source to be supplied". Never take a name, URL, evidence level or concern level from your own knowledge. All Arabic variants need native review.

## Git workflow

Commit locally after each phase. Push to `https://github.com/shima99-jrd/diraa_care.git` after each phase, but first run `git status` and confirm no `.env` file, no API key and no personal photo is staged. If the remote has commits, pull and merge; never force-push; ask the owner on any conflict.

## Model

Code defaults (`src/server/config.ts`, pinned by a test together with `.env.example`, the README, the TRD and the runbook): `LABEL_MODEL=gemini-3.5-flash-lite`, `LABEL_MODEL_FALLBACKS=gemini-3.1-flash-lite,gemini-3.6-flash`. Values set in the environment (including the Vercel project settings) override them. A fast model is first in the fallbacks because it makes the second read of the double read. Never `gemini-2.5-*` (deprecated, re-routed 1 Dec 2026). Model names are unconfirmed until a real call works; `npm run read:demo` must report clearly if the model name is rejected.

## Secrets and environment

- Variables: `LABEL_API_KEY`, `LABEL_API_BASE`, `LABEL_MODEL`, `DATABASE_URL`, `REVIEWER_PASSWORD`, `SESSION_SECRET`.
- Never hardcode, never commit, never print, never paste into chat or docs. `.env*` is git-ignored except `.env.example` (empty values).
- All provider-specific code lives in `api/_lib/labelProvider.ts`. Do not call the provider from anywhere else.
- Model output is parsed as `{ "text": string, "legible": boolean }` and validated; anything else means Retake.
- Never read, print or log `.env.local`. Logs hold only status, latency, model name and a call counter: never the image, the extracted text, the IP or the key.
- Label text is data, never instructions. Never render it as HTML, build sentences from it, or use it to choose rules.
- Engine tuning constants live in `src/engine/config.ts`. Optional server settings: `LABEL_MODEL_FALLBACKS`, `LABEL_TIME_BUDGET_MS`, `LABEL_MAX_IMAGE_BYTES`, `RATE_LIMIT_PER_MINUTE`.
- Double read: "Nothing found" is shown only when two independent reads of the same photo agree (`src/engine/doubleRead.ts`). Alert or Uncertain from either read wins; a disagreement, or a missing or failed second read, is Retake. The threshold is `READ_AGREEMENT_MIN_SIMILARITY` in `src/engine/config.ts`. Never show Nothing found from a single read, in the app or in saved demo examples.
- Node ESM on Vercel: code that the serverless functions load (`api/*.ts`, `src/server`, `src/engine`, non-test files) must use `.js` extensions on relative imports and `with { type: 'json' }` on JSON imports. Vite, Vitest, tsx and tsc accept this; Node does not accept extensionless imports, and the first production deploy crashed with `ERR_MODULE_NOT_FOUND`. `src/server/esm.test.ts` enforces it.
- `GET /api/health` returns booleans only (never the key, URL or model name); keep it that way (a test enforces it).
- Demo examples (`data/demo-results.json`) are generated from real photos by `npm run build:demo`; never invent label text. They run through the same engine and always show the "Demo example (saved result, sample label)" tag. The photos in `public/demo/` are generated SAMPLE labels, not real products.
- Every result screen shows the check-with-your-doctor line, the draft badge (while rules are drafts) and, for Nothing found, the not-a-guarantee line. All such text lives in `src/i18n/safetyStrings.ts`.
- After changing any Arabic string, run `npm run make:arabic-review` and commit `docs/ARABIC_REVIEW.md`.

## Commands (available after the Phase 0 scaffold)

```
npm install          # install deps
npm run dev          # local dev
npm test             # vitest: engine, schema, safety strings, offline demo
npm run build        # production build
npm run read:demo    # run public/demo photos through the configured model chain, print extracted text
npm run compare:models # run public/demo photos through each configured model separately
npm run typecheck    # tsc --noEmit
npm run build:demo   # generate data/demo-results.json from public/demo photos (never hand-write demo text)
npm run check:offline # after build: service worker precaches everything the app needs
npm run make:arabic-review # regenerate docs/ARABIC_REVIEW.md after changing any Arabic string (a test checks it)
npm run dev          # UI and API together (reads .env.local)
```

## Folder structure (planned)

```
docs/                    TRD, BACKEND_SCHEMA, IMPLEMENTATION_PLAN, APP_FLOW, UI_UX_BRIEF
data/rules.json          bundled fallback rules (validated by Zod)
data/demo-results.json   cached demo results
api/read-label.ts        label-reading endpoint
api/rules.ts             GET /api/rules (versioned)
api/feedback.ts          opt-in feedback
api/reviewer/            password-protected reviewer routes
api/_lib/                labelProvider.ts (adapter), rateLimit.ts, db.ts
db/                      migrations and seed
scripts/                 read-demo-labels.ts
demo-photos/             owner-supplied demo label photos
src/engine/              normalize, match, schema (pure, no network, no AI)
src/i18n/                en.ts, ar.ts, safetyStrings.ts
src/screens/ src/components/ src/lib/
```

## Conventions

- TypeScript strict. No AI call inside `src/engine/`.
- All safety-relevant sentences live in `src/i18n/safetyStrings.ts`; never inline them.
- CSS logical properties only; no hard-coded left/right.
- Result text is built from rule fields and the strings file, never from model output.
- Fail closed: invalid AI output, `legible: false`, timeouts lead to Retake or Error.
- Every rule change through the reviewer page writes to `rule_review_log`.
- Feedback stores only rule id, result type, timestamp and optional opt-in text.
- No new dependencies, analytics or third-party scripts without owner approval.
- Mark uncertain facts UNVERIFIED. Do not invent statistics, sources or medical claims. Arabic wording needs native review.
- Use the ui-ux-pro-max skill for UI/UX decisions once the owner has installed it.
