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
3. Run `npm run dev`. To check label reading on the demo photos: put them in `demo-photos/` and run `npm run read:demo`.

### Vercel

Project, Settings, Environment Variables: add each variable above for the Production and Preview environments, then redeploy. Do not prefix them with `VITE_` (that would expose them to the browser).

### Checking label reading

Put three product photos at `public/demo/hit.jpg`, `public/demo/ambiguous.jpg` and `public/demo/nothing.jpg`, then run `npm run read:demo`. It prints status, latency, the extracted text and the engine grade for each (never the key). If the model name is rejected it says so; the fallback is `LABEL_MODEL=gemini-3.6-flash`. Optional settings (`LABEL_TIMEOUT_MS`, `LABEL_MAX_IMAGE_BYTES`, `RATE_LIMIT_PER_MINUTE`) are in `.env.example`.

### Providers

- **Gemini (current):** key from Google AI Studio. The Gemini docs list an OpenAI-compatible base URL, `https://generativelanguage.googleapis.com/v1beta/openai/`, which accepts image input and is labelled beta. Confirm on the live docs before relying on it.
- **Switching (e.g. OpenRouter):** change `LABEL_API_KEY`, `LABEL_API_BASE`, `LABEL_MODEL`. If the new provider is not OpenAI-compatible, edit only `src/server/labelProvider.ts`.

### Model and fallbacks

Primary: `LABEL_MODEL=gemini-3.5-flash-lite` (set it in `.env.local`). If the primary returns 503 or 429, or times out, the server tries `LABEL_MODEL_FALLBACKS` in order (default `gemini-3.8-flash,gemini-3.6-flash`; write `none` to disable) inside one total budget of `LABEL_TIMEOUT_MS` (default 25000 ms), shared equally between the models still to try. Model names can change; list the ones your key can use with the provider's models endpoint.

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

## Status

Phases 1 to 3 built: rules and matching engine, label-reading endpoint with model fallbacks, mobile UI in English and Arabic. Rules are drafts pending specialist review.
