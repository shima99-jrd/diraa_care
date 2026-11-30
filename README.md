# DIRAA CARE

Hackathon prototype: photograph a food label, get a graded, sourced result for G6PD triggers. AI reads the label text; fixed rules decide. Draft rules, pending specialist review. Docs are in [`docs/`](docs/); safety rules and conventions are in [`CLAUDE.md`](CLAUDE.md).

## Environment variables

Names only; never put values in the repo, in chat or in docs.

| Variable | Used for |
| --- | --- |
| `LABEL_API_KEY` | Key for the label-reading provider (Gemini key from Google AI Studio) |
| `LABEL_API_BASE` | Provider base URL (see below) |
| `LABEL_MODEL` | Vision-capable model code, chosen by the owner from the provider's docs |
| `DATABASE_URL` | Hosted Postgres connection string (Phase 4) |
| `REVIEWER_PASSWORD` | Demo-level password for the reviewer page (Phase 4) |
| `SESSION_SECRET` | Signs the reviewer cookie (Phase 4) |

### Local

1. Copy `.env.example` to `.env.local` (it is git-ignored).
2. Fill in the values in your editor. Do not paste them into chat.
3. Run `npm run dev`. To check label reading on the demo photos: put them in `public/demo/` and run `npm run read:demo`.

### Vercel

Project, Settings, Environment Variables: add each variable above for the Production and Preview environments, then redeploy. Do not prefix them with `VITE_` (that would expose them to the browser).

### Checking label reading

Put three product photos at `public/demo/hit.jpg`, `public/demo/ambiguous.jpg` and `public/demo/nothing.jpg`, then run `npm run read:demo`. It prints status, latency, the extracted text and the engine grade for each (never the key). If the model name is rejected it says so; the fallback is `LABEL_MODEL=gemini-3.6-flash`. Optional settings (`LABEL_TIME_BUDGET_MS`, `LABEL_MAX_IMAGE_BYTES`, `RATE_LIMIT_PER_MINUTE`) are in `.env.example`.

### Providers

- **Gemini (current):** key from Google AI Studio. The Gemini docs list an OpenAI-compatible base URL, `https://generativelanguage.googleapis.com/v1beta/openai/`, which accepts image input and is labelled beta. Confirm on the live docs before relying on it.
- **Switching (e.g. OpenRouter):** change `LABEL_API_KEY`, `LABEL_API_BASE`, `LABEL_MODEL`. If the new provider is not OpenAI-compatible, edit only `src/server/labelProvider.ts`.

### Model and fallbacks

Primary: `LABEL_MODEL=gemini-3.5-flash-lite` (set it in `.env.local`). If the primary returns 503 or 429, or times out, the server tries `LABEL_MODEL_FALLBACKS` in order (default `gemini-3.8-flash,gemini-3.6-flash`; write `none` to disable) inside one total budget of `LABEL_TIME_BUDGET_MS` (default 25000 ms; the old name `LABEL_TIMEOUT_MS` still works), shared equally between the models still to try. Model names can change; list the ones your key can use with the provider's models endpoint.

### Double read before "Nothing found"

When the first read of a photo finds nothing, the server reads the same image a second time with the next model in the chain (or a different prompt if only one model is set). "Nothing found" is shown only if both reads agree; a match from either read wins, and a disagreement or a failed second read shows Retake. This makes a Nothing found scan use **two provider calls**, so **put a fast model first in `LABEL_MODEL_FALLBACKS`** (for example `gemini-3.1-flash-lite`), because that model now answers most second reads. Details, threshold and measured latency: [docs/TRD.md](docs/TRD.md) section 4e.

### Model candidates read from the docs

Vision-capable models listed in the Gemini docs on 30 Nov 2026 (read via a helper; re-check the live page): `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite` (stable); `gemini-3-flash-preview` (preview); `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-4-argon` (Gemini 4, no stage label shown). Avoid `gemini-2.5-flash` and `gemini-2.5-pro`: the docs mark them deprecated and re-routed on 1 Dec 2026. No model is hardcoded in the code.

## Run it

```powershell
npm install
npm run dev      # UI and API together at http://localhost:5173 (reads .env.local)
npm test         # engine, server, UI tests
npm run build    # production build (PWA)
npm run typecheck
```

`npm run dev` serves the app and the `/api/read-label` function from one process. Restart it after changing `.env.local`. To try it on a phone on the same Wi-Fi, run `npm run dev -- --host` (camera access needs HTTPS or localhost, so use a deployed preview for the camera).

### Compare models on real labels

Put photos in `public/demo/` and run:

```powershell
npm run compare:models
npm run compare:models -- --models gemini-3.5-flash-lite,gemini-3.8-flash
```

It sends each photo to each configured model on its own (no fallback chain) and prints the extracted text and latency per model, plus a summary table. There is no ground truth: compare the texts with the printed label by eye.

## Demo examples (Plan B)

The app has a **Try a demo product** row: three saved examples that run through the same rules engine with no network (each result carries the tag "Demo example (saved result, sample label)"). They are generated from the three photos in `public/demo/`, which are generated sample labels, not real products. The text is never typed by hand:

```powershell
# put hit.jpg, ambiguous.jpg and nothing.jpg in public/demo/, then:
npm run build:demo     # reads the photos with the label reader, saves the text to data/demo-results.json
```

Until that is run the demo row is hidden. Commit `data/demo-results.json` afterwards. See [docs/DEMO_RUNBOOK.md](docs/DEMO_RUNBOOK.md).

## Offline use

The app is a PWA: after **one visit online** the browser stores the app, so it opens with the network off and the saved demo examples still work. **Open the app once online on the demo phone before the demo**, then test it in airplane mode. Scanning a new label always needs internet. A new deployment is picked up on the next online visit (reload once). `npm run check:offline` (after `npm run build`) checks that the generated service worker precaches every file the app needs; the live check is DevTools, Network, Offline, reload.

## Deploy on Vercel (step by step)

1. Push the repository to GitHub (already at `shima99-jrd/diraa_care`).
2. On vercel.com choose **Add New, Project**, then **Import** the GitHub repository. Vercel detects **Vite**: build command `npm run build`, output directory `dist`. Leave the defaults.
3. Before the first deploy, open **Environment Variables** and add (Production and Preview). Do **not** prefix them with `VITE_` (that would put them in the browser):

   | Name | Value |
   | --- | --- |
   | `LABEL_API_KEY` | your Google AI Studio key |
   | `LABEL_API_BASE` | `https://generativelanguage.googleapis.com/v1beta/openai/` |
   | `LABEL_MODEL` | `gemini-3.5-flash-lite` (or the model you picked with `npm run compare:models`) |
   | `LABEL_MODEL_FALLBACKS` | optional; default `gemini-3.8-flash,gemini-3.6-flash`; `none` turns fallbacks off |
   | `LABEL_TIME_BUDGET_MS` | optional; default `25000` |
   | `LABEL_MAX_IMAGE_BYTES`, `RATE_LIMIT_PER_MINUTE` | optional (defaults 5 MB and 10 per minute) |

   Phase 4 variables (`DATABASE_URL`, `REVIEWER_PASSWORD`, `SESSION_SECRET`) are not needed yet.
4. Click **Deploy**. Environment variables apply only to **new** deployments: after changing one, redeploy.
5. Open `<your-url>/api/health`. You should see `{"ok":true,"config":true,"provider":true}`. It returns only booleans (never the key, URL or model). `config:false` means a variable is missing; `provider:false` means the provider did not answer (key, quota or outage).
6. Open the URL on a phone and scan a label.

**HTTPS is required for the phone camera.** `*.vercel.app` addresses are HTTPS, so the camera works. A plain `http://` address on your network does not give camera access (only `localhost` is exempt). If the camera is blocked, **Upload a photo** still works.

**Function time limit (UNVERIFIED for your plan).** `vercel.json` asks for a 30 s limit for `api/read-label.ts` so the default 25 s reading budget fits. I could not check what your Vercel plan allows. If the deployment **fails because of `maxDuration`**, delete the `functions` block in `vercel.json`. If a scan **times out on Vercel** (504, or a Vercel timeout page), lower the budget below the limit with some margin: set `LABEL_TIME_BUDGET_MS` to `8000` for a 10 s limit (or limit minus 2 s), and set `LABEL_MODEL_FALLBACKS=none` or a single fallback so one slow model cannot use the whole budget. The app shows the Error screen, which offers a demo example.

If Vercel's **Deployment Protection** asks visitors to log in, use the production domain or switch protection off for the demo (behaviour not verified).

No analytics and no third-party scripts are used.

## Status

Phases 1 to 3 built, plus demo examples, health check, About screen and the demo runbook: rules and matching engine, label-reading endpoint with model fallbacks, mobile UI in English and Arabic. Rules are drafts pending specialist review. Arabic wording is a draft ([docs/ARABIC_REVIEW.md](docs/ARABIC_REVIEW.md)).
