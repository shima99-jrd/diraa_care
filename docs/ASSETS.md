# DIRAA CARE: Assets

**Every asset below is original artwork drawn from scratch for DIRAA CARE** (30 Nov 2026). Nothing was copied, traced or generated from an existing logo, stock photo, real product package, brand logo, mascot or real person. There are no photographs and no text inside the images (only generic placeholder lines). No asset loads a font, script or file from another site: the SVGs are inline or bundled, and everything is precached by the service worker for offline use.

Palette: deep green `#0b2e26` / `#0e4636`, cream `#f6efdc`, gold `#d4ae52`. The result illustrations also use the app's alert, uncertain and clear tokens, and each result differs by SHAPE and icon, not by colour alone.

## Logo (source of truth: `scripts/logo-shapes.ts`, built by `npm run make:icons`)

Concept: a **shield** (from "الدرع") holding a **scan frame** (four corner brackets) around a small **leaf**. No checkmark, tick or any symbol that could read as "approved" or "safe" (a test checks the shapes and the file text). Readable at 16 px on dark and light backgrounds (gold rim, cream brackets).

| File | What it is |
| --- | --- |
| `src/assets/logo.svg` | The mark, full colour (viewBox 64x64). Used in the showcase header and phone. |
| `src/assets/logo-full.svg` | The mark plus "DIRAA CARE" and "درعة كير" on its own deep-green plate, so it reads on any background. |
| `src/assets/logo-mono.svg` | One-colour mark (deep green) for print or single-colour use. |
| `public/favicon.svg` | The mark on a rounded deep-green square (browser tab icon). |
| `public/icons/icon-192.png`, `icon-512.png` | PWA icons, rasterised from the same shapes. |
| `public/icons/icon-maskable-512.png` | The maskable PWA icon (extra padding for the safe zone of a mask). |

## Illustrations (`src/showcase/art.tsx`, inline SVG, no files)

| Component | Where it appears | What it shows (all generic) |
| --- | --- | --- |
| `Logo` | Header and phone | The logo as an image (`logo.svg`). |
| `ArtRegister` | Registration screen | A generic profile card (a circle head, lines) next to a small shield with scan brackets. |
| `ArtFile` | Medical-file step | A health card with generic symbols: a cell shape for an enzyme deficiency, a leaf, a nut, a drop and a fish for allergens. |
| `ArtFood` | Product scan screen and step | A generic label with lines; one line is highlighted inside scan brackets. |
| `ArtResult` (alert, uncertain, nothing, retake) | Results | Four different shapes: a triangle with a bar (Alert), a dashed diamond with a question mark (Uncertain), a rounded square with a magnifier and a dash (Nothing found, deliberately neutral: no tick, no smile), a camera frame with a circular arrow (Retake). |
| `ArtMedicine` | Medicine scan | A generic box and a blister strip. No names. |
| `ArtHow` | How-it-works step | Four steps: photo, reading, rules table, result. |
| `ArtDouble` | Double-read step | The same generic label twice, joined by an equals sign. |
| `ArtHistory` | History step | Stacked result cards with a different glyph on each (triangle, diamond, circle). |
| `ArtLimits` | Limits screen and step | Two generic figures talking: a user and a health professional. |

Decorative uses pass an empty alt (the SVG is `aria-hidden`); the others carry an Arabic alt text from `src/showcase/strings.ts` (draft Arabic, listed in `docs/ARABIC_REVIEW.md`).

The same illustrations and logo are reused by the /prototype pages (src/prototype/), with a lighter green page palette; no new artwork was added for it. The prototype's sample label photos (public/demo/*.jpg) are generated sample labels, not real products.

## Not included

No photographs, no real packaging, no brand logos, no mascots, no real people, no animations beyond the reading spinner (which stops under `prefers-reduced-motion`).
