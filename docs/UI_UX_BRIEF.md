# DIRAA CARE: UI/UX Brief

**Status: DRAFT. The ui-ux-pro-max skill is NOT yet installed** (Node.js is missing on this machine and the skill's install paths need it; see the review summary). This brief was written from general accessibility and health-UI practice. Once the skill is installed, run its design-system search with the RTL option and reconcile this document with its output before Phase 3. Nothing here is a verified recommendation from the skill.

## 1. Design direction

Calm, plain, trustworthy. This is an information tool used standing in an aisle, often one-handed, sometimes anxiously. Prefer clarity over brand flair: large type, few elements per screen, honest wording, one primary action per screen. No gamification, no scores, no confetti, no mascots. Avoid anything that looks like a medical diagnosis.

## 2. Colour and type (proposed, to validate)

- Base: off-white background, near-black text, one calm accent (deep teal or blue) for actions.
- Result tones are secondary signals only: Alert = warm red/orange, Uncertain = amber, Nothing found = **neutral grey-blue, not green** (green reads as "approved", which we must not imply).
- Contrast: body text ≥ 4.5:1, large text and UI components ≥ 3:1 (WCAG 2.2 AA target). Test in light and dark mode if dark mode is shipped; otherwise light only for tonight.
- Type: one family covering Latin and Arabic with matching weights (candidates: Noto Sans + Noto Sans Arabic, or IBM Plex Sans + IBM Plex Sans Arabic; to decide). Base 18 px, headings 24 to 28 px. Arabic gets ~10% more line height (about 1.6) than English (about 1.45). Never use italics for Arabic.
- Numerals: keep source and evidence text in the language it was written; do not force Arabic-Indic digits.

## 3. Arabic RTL and English

- Set `<html lang dir>` from the chosen language; build with CSS logical properties so layout mirrors automatically.
- Mirror: navigation, back arrows, progress, list bullets. Do not mirror: the camera icon, brand mark, product photos, URLs, numbers.
- Mixed-direction text (a Latin ingredient like "Vicia faba" inside Arabic) uses `<bdi>` or `unicode-bidi: isolate`.
- Language toggle always visible on the capture screen and in settings. Result language follows the toggle, not the label language.
- Test every screen in both directions at 360 px width.

## 4. Mobile layout

- Single column, 16 px side gutters, 360 to 430 px design widths.
- Primary action fixed at the bottom within thumb reach; touch targets ≥ 48 px.
- Camera screen: full-width viewfinder, guide frame for the ingredient list, shutter button centred bottom, upload as secondary text button.
- Results scroll; the label and headline sit above the fold; the draft badge is visible without scrolling.

## 5. The three results (colour is never the only signal)

Each result has: a **distinct icon shape**, a **text label**, a **different layout cue**, plus the colour.

| Result | Icon (shape) | Label | Cue | Tone |
| --- | --- | --- | --- | --- |
| Alert | filled triangle with "!" | "Alert" / "تنبيه" | solid bordered card, heavy left (start) edge | red/orange |
| Uncertain | circle with "?" | "Uncertain" / "غير مؤكد" | dashed border card | amber |
| Nothing found | outlined circle with a dash, no tick | "Nothing found" / "لم نجد شيئًا" | thin neutral border, mandatory "not a guarantee" line directly under the headline | neutral grey-blue |

Rules: never use a tick or shield icon on any result; never green; "Nothing found" shows its not-a-guarantee line at the same text size as the headline.

## 6. Evidence-level and source-link component

A small card under every result: "Evidence level: {level}" with a short level indicator that is text-first (a labelled chip, not stars), "Source: {name}" as a link with an external-link icon, opens in a new tab, and a plain "Link to be supplied" state when no URL exists. Level definitions come from the owner (open question Q4); do not invent a scale.

## 7. Draft-rules badge

Persistent pill on every result and in the footer: "Draft rules, pending specialist review" / Arabic equivalent. Shown whenever any matched rule or the table is not `reviewed`. Neutral outline style, readable size (≥ 14 px), not dismissible, not decorative.

## 8. Empty and error states

- Capture screen, first use: short how-to with 3 tips, plus "Try a demo product".
- Retake: friendly, specific tips, one big "Retake photo" button; no result shown.
- Error: one sentence, "Try again", demo fallback.
- Offline: banner at top; scanning disabled with an explanation; demo items still work.
- History empty (if built): "No scans yet."

## 9. Accessibility

- Screen-reader order matches visual order in both directions; result label is the first thing announced; `aria-live="polite"` on the result region.
- Visible focus rings; minimum 48 px targets; text resizable to 200% without loss.
- Respect `prefers-reduced-motion`; the reading screen uses a simple indicator, no animation required.
- Camera must have an upload alternative; all images have alt text; icons have text labels.
- Plain language, reading level around lower secondary; avoid medical jargon; no idioms in translations.

## 10. Component list

`LanguageToggle`, `ProfilePicker`, `CaptureView`, `ReadingIndicator`, `ResultCard` (variants: Alert, Uncertain, NothingFound), `EvidenceSource`, `DraftBadge`, `NotAGuarantee`, `RetakePanel`, `ErrorPanel`, `OfflineBanner`, `DemoList`, `ReadTextViewer` ("what we read"), `PrimaryButton`, `SecondaryButton`, `SettingsSheet`, (Phase 6) `IngredientConfirm`, `DemoEntryTag`.
