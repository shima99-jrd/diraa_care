# DIRAA CARE: UI/UX Brief (final for Phase 3)

Status: final for Phase 3. **Process note:** the ui-ux-pro-max skill and impeccable were not available in this environment, so neither was used. Design decisions below were made from general accessibility and health-UI practice and are enforced by automated checks (see §10) and a visual check in the browser. If the skills are installed later, run them against this brief and reconcile any differences.

## 1. Design direction

Calm, plain, trustworthy. An information tool used in an aisle, often one-handed. Large type, one primary action per screen, honest wording. No scores, no gamification, no mascots, nothing that looks like a diagnosis. Light theme only (dark mode is not shipped).

## 2. Colour (tokens in `src/ui/styles.css`)

| Token | Value | Use |
| --- | --- | --- |
| canvas / surface | `#fafaf7` / `#ffffff` | page / cards |
| ink / ink-muted | `#1b2430` / `#4a5565` | text |
| accent / accent-ink | `#0f5e63` / `#ffffff` | primary button, app name |
| edge | `#667085` | control borders |
| focus | `#0b57d0` | focus ring (3 px) |
| alert bg / edge / ink | `#fdecea` / `#b42318` / `#7a1710` | Alert |
| unsure bg / edge / ink | `#fff4d6` / `#b54708` / `#6b3205` | Uncertain |
| clear bg / edge / ink | `#eef2f6` / `#475467` / `#1d2939` | Nothing found |

Nothing found is neutral blue-grey, never green (green reads as approved). Contrast is verified in `contrast.test.ts`: all text pairs at least 4.5:1, borders, icons and the focus ring at least 3:1.

## 3. Type

- Latin: **IBM Plex Sans** (400, 600). Arabic: **IBM Plex Sans Arabic** (400, 600). Self-hosted through `@fontsource` (latin and arabic subsets only, about 135 kB of font files), no third-party requests.
- Base 18 px; headings 24 to 30 px; result label 30 px. Arabic line height 1.85 (English 1.5), no letter spacing, no italics, extra block padding on text so diacritics are never clipped.
- Matched wording from the label is shown in a bordered chip (`<bdi dir="auto">`), not in quotation marks, because quote marks reorder badly when Latin text sits inside Arabic text.

## 4. Arabic RTL and English

- `<html lang dir>` and the wrapper follow the language toggle; the choice is saved in the on-device profile.
- Layout uses logical properties only (`ms-`, `ps-`, `text-start`, `border-s-*`, `border-block-start-color`); `logical.test.ts` fails on any physical left/right utility or property.
- Mirrored automatically: layout order, the heavy Alert edge, list indents. Not mirrored: icons, the camera and upload glyphs.
- The language toggle (labelled in the other language, with its own `lang`) is on every screen header.
- Result language follows the toggle, not the language of the label.
- Arabic strings are drafts and need native-speaker review.

## 5. Layout

Single column, max width 28 rem, 16 px gutters, designed at 360 to 430 px. The primary action is a full-width button. Touch targets at least 48 px (`min-h-12`; links `min-h-11`), above the 44 px minimum; a test asserts every button, link, summary and file label carries a minimum height class.

## 6. The three results (colour is never the only signal)

| Result | Icon shape | Label | Border | Tone |
| --- | --- | --- | --- | --- |
| Alert | solid triangle with "!" | Alert / تنبيه | 4 px solid, extra heavy edge on the start side | red |
| Uncertain | circle with "?" | Uncertain / غير مؤكد | 4 px dashed | amber |
| Nothing found | outlined circle with a dash (no tick) | Nothing found / لم نجد شيئًا | 2 px solid, thin | neutral |

No tick and no shield anywhere. Nothing found shows the "not a guarantee" sentence at headline size directly under the headline.

Every result also shows: the matched wording as printed, the reason from the rule fields, the evidence level, the source (link, or "link to be confirmed" / "source to be supplied"), the scope line, the draft-rules badge, and the medical note. The label-ambiguity rule shows a label-limit note instead of an evidence level and source (it is not a medical claim). Retake and Error use a neutral card with their own icons.

## 7. Evidence-and-source component

`EvidenceSource`: "Evidence level: Established" and "Source: MedlinePlus (link to be confirmed)" as text-first lines (no stars). With a URL it renders a real link (new tab, `rel="noopener noreferrer"`, an accessible name that says it opens in a new tab). Placeholder text from the rules ("to be supplied by founder") is never shown to users; fixed "pending" strings are used instead.

## 8. Draft-rules badge

Outlined pill with a pencil icon: "Draft rules, pending specialist review". Shown on every result and on Welcome and Scan while any rule is a draft; not dismissible; 14 px semibold.

## 9. Screens and states

Welcome and profile pick (G6PD selectable; allergies and medicines visible but disabled, "Coming later"), Scan (camera and upload buttons, three tips, offline note), Reading (spinner, Cancel; reduced-motion shows a static ring), Result, Retake, Error (specific message per cause, Try again re-sends the photo from memory), Offline banner. Focus moves to the screen heading on each change; results are in an `aria-live="polite"` region.

### Added after Phase 3

- **Header**: app name, an **About** button (info icon plus text, 48 px) and the language toggle, on every screen.
- **About screen**: "How this works and its limits" with five short bullets, the draft badge and a Back button.
- **Demo**: a labelled "Try a demo product" row on Scan, a demo list screen, and "Use a demo example instead" on Error and Retake. Every demo result shows an outlined tag "Demo example (saved result, sample label)" above the result card (the demo photos are generated sample labels, not real products).
- **Result footer**: scope line, draft badge, "This app gives information only.", and the bold line "Check with your doctor or pharmacist for medical advice." on every result.

## 10. Accessibility and checks

- Automated: contrast tokens, logical properties, touch-target classes, forbidden safety words on every screen and result in both languages, localStorage failure, offline and cancel flows.
- Reduced motion respected. Visible 3 px focus ring. Text scales with the system font size.
- Camera has an upload alternative. All icons are decorative with text beside them.
- Checked visually at 375 px in English and Arabic for Welcome, Scan, Alert, Uncertain, Nothing found and Retake (a real label image through the real API). Not yet checked on real phones or with a screen reader.

## 11. Photo handling (UX-relevant decisions)

The photo is resized in the browser before upload: longest side 1600 px, JPEG quality 0.82 (about 300 to 600 kB instead of 3 to 8 MB) so reading is fast. It is never stored; it stays in memory for one scan (so Try again works) and is dropped afterwards.

## 12. Components built

`Icon`, `Button`, `FileButton`, `LanguageToggle`, `Header`, `DraftBadge`, `OfflineBanner`, `ResultPanel` (with `EvidenceSource` and rule cards), `FeedbackPlaceholder` (Phase 4, renders nothing), `Screen`, `Footer`, and the screens Welcome, Scan, Reading, Retake, Error.
