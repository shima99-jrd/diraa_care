# DIRAA CARE: Implementation Plan (revised)

Deadline: assessment 1 Dec 2026. Plan assumes tonight (30 Nov) plus tomorrow morning. Estimates are targets for one engineer with AI assistance. Do not start Phase 1 until the owner says "go".

> **PRD update needed (owner action).** The PRD still says "no backend". Phase 4 adds one. The PRD has not been edited.

**Demo path = Phases 1, 2, 3, 5, 6.** Phase 4 (backend) is additive and must never be able to break the demo: the client always has bundled rules and cached demo results, and every network call to the backend is optional. Recommended execution order if time is short: 1, 2, 3, 5, 6, then 4. Phase 7 is optional.

| Phase | Est. | Part of demo? |
| --- | --- | --- |
| 0 Setup | done: tools installed; scaffold 0:30 | n/a |
| 1 Rules file and matching engine | 1:30 | yes |
| 2 Label reading endpoint, adapter, retake | 1:15 | yes |
| 3 Mobile UI, AR/EN, RTL, results, draft badge | 2:00 | yes |
| 4 Backend: DB, rules API, reviewer page, feedback, rate limiting | 2:30 | no (must not break it) |
| 5 Safety pass | 0:45 | yes |
| 6 Demo hardening and offline test | 1:15 | yes |
| 7 (optional) allergy profile, then one medicine demo entry | 1:15 | no |
| 8 After the hackathon | not scheduled | no |

Demo path total: about 7:15 including the scaffold. With Phase 4: about 9:45. That is more than tonight plus tomorrow morning at a relaxed pace, which is why Phase 4 goes last.

**Git rule (every phase):** commit locally at the end of each phase; push to `https://github.com/shima99-jrd/diraa_care.git` after `git status` confirms no `.env` file, no API key and no personal photo is staged; pull and merge if the remote has commits; never force-push; ask the owner on a conflict.

**Model (current defaults in code):** `LABEL_MODEL=gemini-3.5-flash-lite`, `LABEL_MODEL_FALLBACKS=gemini-3.1-flash-lite,gemini-3.6-flash`; the demo script reports clearly if the model name is rejected.

## Phase 0: Setup (scaffold 0:30)

Done so far: Node LTS, Git and GitHub CLI installed via winget (versions verified). `.gitignore`, `.env.example` and `README.md` created.
Remaining: owner installs the UI/UX skill (plugin commands); `git init` and connect `shima99-jrd/diraa_care`; scaffold Vite + React + TS + Tailwind + Vitest + `vite-plugin-pwa`; commit.
Files: `package.json`, `vite.config.ts`, `tailwind.config.*`, `tsconfig.json`.
Acceptance: `npm run dev` serves a blank app; `npm test` runs; `.env*` ignored; no secrets in the repo.

## Phase 1: Rules file and matching engine, no AI (1:30)

Tasks: Zod schema (including `basis` and the rule that `Not applicable` needs `label_ambiguity`); `data/rules.json` built only from `docs/RULES_SOURCE.md` (fava, unspecified legume, chickpea; nothing else; test asserts exactly these wordings); known risk to test: Arabic "فول" must not flag "فول سوداني" (peanut, not flagged) so Arabic matching uses whole-word logic, to be confirmed with the founder; normaliser (case, Arabic diacritics, alef/ya/ta marbuta, tatweel, punctuation); matcher (word boundaries for English, substring for Arabic); precedence; tests.
Files: `src/engine/schema.ts`, `normalize.ts`, `match.ts`, `data/rules.json`, `src/engine/*.test.ts`.
Acceptance: every fava variant gives Alert; "legume flour" and "vegetable protein" give Uncertain; chickpea gives Uncertain; unrelated text with `legible: true` gives Nothing found; `legible: false` gives Retake; schema test fails if a rule lacks source, evidence level or review status.

## Phase 2: Label-reading endpoint, provider adapter, retake state (1:15) (built; see TRD §4b)

Built in `src/server/` and `api/read-label.ts`, with tests using a mocked provider and `npm run read:demo`. Remaining for the owner: put the 3 demo photos in `public/demo/` and confirm the live call works.
Original plan (kept for reference):

Tasks: `api/_lib/labelProvider.ts` (single adapter reading `LABEL_API_KEY`, `LABEL_API_BASE`, `LABEL_MODEL`); Zod validation of `{text, legible}`; `POST /api/read-label` with in-memory rate limit and a call-count log; client helper (downscale, call, map failures to Retake or Error); `scripts/read-demo-labels.ts` and `npm run read:demo` for the 3 demo photos in `demo-photos/`; model chosen by the owner from the provider docs.
Files: `api/read-label.ts`, `api/_lib/labelProvider.ts`, `api/_lib/rateLimit.ts`, `src/lib/readLabel.ts`, `src/lib/image.ts`, `scripts/read-demo-labels.ts`, tests.
Acceptance: client bundle contains none of the env var names or key values; invalid JSON, wrong shape, empty text and `legible: false` all give Retake; request body contains no profile data; the script prints extracted English and Arabic text for each photo; rate limit returns 429 after the limit.

## Phase 3: Mobile UI, Arabic and English with RTL (2:00) (built; see TRD §4c and UI_UX_BRIEF.md)

Built in `src/ui/`, `src/i18n/`, with component and flow tests. Remaining for the owner: real-phone check (camera, install), native Arabic review, the verified MedlinePlus URL.
Original plan (kept for reference):

Tasks: screens per `APP_FLOW.md`; language toggle with `dir`; evidence-and-source component; draft badge; follow `UI_UX_BRIEF.md` (reconcile with the ui-ux-pro-max output once installed).
Files: `src/App.tsx`, `src/screens/*`, `src/components/*`, `src/i18n/en.ts`, `ar.ts`, `src/styles/*`.
Acceptance: usable one-handed at 360 px; layout mirrors in Arabic; the three results differ by icon, text and layout, not colour alone; draft badge on every result; source shown (link or "Link to be supplied").

## Phase 4: Backend (2:30)

Tasks: create hosted Postgres (proposed Neon); migrations for `sources`, `rules`, `rule_variants`, `rule_review_log`, `feedback`, `api_usage`, `meta`; seed from `data/rules.json`; `GET /api/rules` (versioned); `POST /api/feedback` (opt-in, restricted fields); reviewer page behind `REVIEWER_PASSWORD` with signed cookie, draft list, mark-reviewed with name and date, every change to `rule_review_log`, usage view; persist rate limiting and call counts to `api_usage`; client background rules sync with timeout and validation, bundled rules always the fallback.
Files: `api/rules.ts`, `api/feedback.ts`, `api/reviewer/*`, `api/_lib/db.ts`, `db/migrations/*.sql`, `db/seed.ts`, `src/lib/syncRules.ts`, `src/screens/Reviewer.tsx`.
Acceptance: reviewer without the password gets 401; marking reviewed writes a log row and bumps `rules_version`; feedback with extra fields is rejected and stores no profile or text of scan; with the database unreachable the app and demo still work (test); feature can be switched off by one flag.
Out of scope: user accounts, stored photos, health profile on the server.

## Phase 5: Safety pass (0:45)

Tasks: central `src/i18n/safetyStrings.ts`; test failing on "safe" (and Arabic equivalents) in any user-facing string; not-a-guarantee test for Nothing found in both languages; draft-badge render test; manual read-through.
Files: `src/i18n/safetyStrings.ts`, `src/i18n/safety.test.ts`.
Acceptance: adding "safe" anywhere in user-facing strings fails `npm test`; each of the 7 safety rules maps to a test or a documented check.

## Phase 6: Demo hardening and offline test (1:15) (mostly built; see TRD §4d and DEMO_RUNBOOK.md)

Built: demo-example generator and UI, demo offers on Error and Retake, service-worker precache check, `/api/health`, Vercel instructions, runbook, Arabic review sheet, About screen. Remaining for the owner: put the 3 photos in `public/demo/` and run `npm run build:demo`; live offline test on a real browser; hand-check of 10+ real labels; screenshots (Plan C); real-phone check.
Original plan (kept for reference):

Tasks: 3 real products (one Alert, one Uncertain, one Nothing found) with cached results in `data/demo-results.json`; test that the engine reproduces each cached result; service worker precache; offline banner; **test running the full demo flow with the network blocked and the backend and provider unreachable**; screenshots (Plan C); hand-check 10+ labels for missed fava variants.
Files: `data/demo-results.json`, `public/demo/*`, `src/screens/DemoList.tsx`, `tests/offline-demo.test.ts` (or Playwright), `screenshots/`.
Acceptance: offline test passes; airplane mode shows the 3 results; live scan works on all 3 products; hand-check log shows no missed fava variant.

## Phase 7: Allergy profile and medicine check (built in the final build, 30 Nov 2026; see TRD section 4f)

Allergen picker on the same engine (names and sources from the owner); then, only if time remains, one medicine demo entry from the owner, labelled "Demo example, not a real recommendation", with ingredient confirmation and the two permitted outcome texts.
Built: allergen picker (9 allergens, rules from EU 1169/2011 Annex II), medicine check (8 CPIC entries, all draft, three outcomes, user confirms the read text). Acceptance met: medicine strings pass a dedicated test (no "OK to take" wording). Decision: no database (profile in localStorage only); Phase 4 stays unbuilt.

## Phase 8: After the hackathon

Specialist review of every rule through the reviewer page; real authentication for reviewers; owner interviews per PRD §8; real medicine rules from a pharmacist; Omani data-protection and device-regulation checks; provider data-retention review; native Arabic review; update the PRD; cost per scan from `api_usage`.

## Showcase (30 Nov 2026, built; see TRD section 4g and docs/ASSETS.md)
A fully Arabic `/showcase` route: a phone frame with the clickable app (local-simulation registration, product scan, medicine scan, results history, limits) and an explanation page that follows the app. Saved results only, no network call, no key. Original logo (`npm run make:icons`) and SVG illustrations. Acceptance met by tests: forbidden-word scan of every new Arabic string, registration stores only the localStorage key, no fetch/XHR/beacon/WebSocket, offline check includes the new assets, badge on every screen. Not built: live scanning in the showcase, a real account, using the medicines list in checks.

## Prototype (30 Nov 2026, built; see TRD section 4h)
An interactive Arabic `/prototype` of the whole journey: home, health-file registration (local simulation), dashboard, product analysis (saved samples and typed ingredients on the real engine), results with the three owner statuses, personalised demonstration, history and about. No wearables, sensors or environment features. Not built: reading uploaded photos (no AI in the prototype), a real account, a backend, medicines.

## Prototype: real reading, review, Evidence Cards (30 Nov 2026, built; see TRD section 4i)
Photo upload and camera wired to the existing OCR endpoint; review and correction of the extracted text; the documentation guard (no Alert without a source URL and quote); Evidence Cards with reliability and review state; the personalised demo with cards; result page with product image, matched and unverified ingredients and re-analysis. Not built: Google Cloud Vision (no key), a database, real accounts, the AI writing explanations (kept out on purpose).
