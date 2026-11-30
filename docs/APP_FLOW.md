# DIRAA CARE: App Flow

Screen-by-screen flow and exact wording. Strings live in `src/i18n/safetyStrings.ts` (safety-relevant) and `src/i18n/{en,ar}.ts`. Arabic wording is a draft and UNVERIFIED until a native speaker reviews it. Wording must never contain "safe" or Arabic equivalents.

## Flowchart

```mermaid
flowchart TD
    A[Open app] --> B{Profile saved on device?}
    B -- No --> C[Onboarding: language + profile pick]
    C --> D[Capture screen]
    B -- Yes --> D
    D --> E{Camera allowed?}
    E -- No --> F[File upload]
    E -- Yes --> G[Take photo]
    F --> H[Reading screen]
    G --> H
    H --> I{Online?}
    I -- No --> O[Offline state: demo items only]
    I -- Yes --> J[AI reads text via server function]
    J --> K{Valid response and legibility?}
    K -- legible false / invalid JSON --> R[Retake state]
    K -- Error / timeout --> X[Error state]
    K -- legible true --> L[Rules engine matches against profile]
    L --> M{Outcome}
    M -- Alert match --> RA[Result: Alert]
    M -- Uncertain match --> RU[Result: Uncertain]
    M -- No match --> RN[Result: Nothing found]
    R --> D
    X --> D
    O --> DM[Cached demo results]
    RA --> S[Scan another]
    RU --> S
    RN --> S
    S --> D
```

## Screens and states

### 1. Onboarding and profile pick (first launch only)
- Language choice: "English" / "العربية". Sets `dir`.
- Title: "What should we look for?"
- Options: "G6PD deficiency" (selectable). "Food allergies" shown only in Phase 6, otherwise absent.
- Privacy line: "Your profile stays on this phone. We don't make accounts and we don't keep photos."
- Draft line (persistent footer): "Draft rules, pending specialist review"
- Primary button: "Continue"

### 2. Capture (camera or upload)
- Instruction: "Photograph the ingredient list. Fill the frame, hold steady, avoid glare."
- Buttons: "Take photo", "Upload a photo".
- Link: "Try a demo product".
- Camera denied: "Camera access is off. You can upload a photo instead."

### 3. Reading
- Text: "Reading the label…" with progress indicator. Cancel button: "Cancel".
- No result is shown until the rules engine has run.

### 4. Result: Alert
- Label: "Alert"
- Headline: "Found on the label: {matched_text}"
- Reason: rule's `explanation_en` (reviewed text from the rules file).
- Evidence block: "Evidence level: {evidence_level}" · "Source: {source_name}" (link when `source_url` exists, else "Link to be supplied").
- Scope line: "Based on the text we could read."
- Draft badge: "Draft rules, pending specialist review"
- Footer note: "This app gives information only. For medical questions, ask a doctor or pharmacist."
- Buttons: "Scan another product", "Show what we read".

### 5. Result: Uncertain
- Label: "Uncertain"
- Headline: "This may contain something relevant to G6PD."
- Reason: rule's `uncertain_reason_en`, e.g. "The label doesn't say which legume." followed by the rule's explanation.
- Evidence block, scope line, draft badge, footer note, buttons: same as Alert.
- Extra line: "If you are unsure, check with the maker or ask a doctor or pharmacist."

### 6. Result: Nothing found
- Label: "Nothing found"
- Headline: "We found no known triggers in the text we could read."
- Mandatory line: "This is not a guarantee. We only check a small list of ingredients, and some text may not have been read."
- Draft badge: "Draft rules, pending specialist review"
- Buttons: "Scan another product", "Show what we read".
- Never shown when the model reports `legible: false` (that goes to Retake).

### 7. Retake
- Headline: "We couldn't read this clearly."
- Body: "Please retake the photo. Tips: good light, no glare, flat label, ingredient list in the frame."
- Buttons: "Retake photo", "Upload a different photo".
- No result, no guess, no partial verdict.

### 8. Error
- Headline: "Something went wrong."
- Body: "We couldn't finish reading this photo. Check your connection and try again."
- Buttons: "Try again", "Use a demo product".

### 9. Offline
- Banner: "You're offline. Only the demo products work right now."
- Capture button disabled with the note "Scanning needs a connection."
- Demo items open from cache and show their saved results with the tag "Demo example (saved result, sample label)".

### 10. Settings (small)
- Language toggle, "Clear my data" ("Remove my profile and history from this phone"), "About this app" (draft-rules statement, not-a-guarantee statement, sources list).

## Arabic wording (draft, UNVERIFIED)

| Key | Arabic |
| --- | --- |
| Alert label | تنبيه |
| Uncertain label | غير مؤكد |
| Nothing found label | لم نجد شيئًا |
| Alert headline | وُجد على الملصق: {matched_text} |
| Uncertain headline | قد يحتوي هذا المنتج على شيء ذي صلة بنقص G6PD. |
| Nothing found headline | لم نجد مكوّنات معروفة ذات صلة في النص الذي أمكن قراءته. |
| Not a guarantee | هذا ليس ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يكون كل النص قد قُرئ. |
| Draft badge | قواعد أولية بانتظار مراجعة المختصين |
| Retake headline | لم نتمكن من قراءة الصورة بوضوح. |
| Retake body | يرجى إعادة التقاط الصورة. نصائح: إضاءة جيدة، بدون انعكاس، ملصق مسطّح، وقائمة المكوّنات داخل الإطار. |
| Evidence | مستوى الدليل: {evidence_level} · المصدر: {source_name} |
| Scope line | بناءً على النص الذي أمكن قراءته. |
| Privacy line | ملفك يبقى على هذا الهاتف. لا ننشئ حسابات ولا نحتفظ بالصور. |
| Medical note | هذا التطبيق للمعلومات فقط. للأسئلة الطبية اسأل الطبيب أو الصيدلي. |

## Medicine states (Phase 6 only, if built)
- Confirm screen: "We read this active ingredient: {name}. Is that right?" Buttons "Yes, that's right" / "No, let me correct it".
- Outcome A: "Known concern. Ask a pharmacist or doctor."
- Outcome B: "No concern found in our rules. This is not approval."
- Demo entries carry the tag "Demo example, not a real recommendation".
- No other medicine outcome exists.
