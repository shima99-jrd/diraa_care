# Arabic review sheet

Every Arabic string in DIRAA CARE, in one place, for a native Arabic reader. **All of it is a draft written by the engineer and needs review.**

How to use: read the "Arabic text" column, compare with "English meaning", and fill "Approved?" (Yes / No) and "Correction" (the wording you want). Pay most attention to: the result labels, the "not a guarantee" sentence, the rule explanations (medical wording, supplied by the founder), the evidence-level words, and the wordings and exclusions that decide a match.

Notes for the reviewer:
- Text with matching rules (wordings, exclusions, may-contain markers) is compared after normalisation: diacritics removed, alef and yaa forms unified, and ة/ه, ؤ/و, ئ/ي treated as the same. Prefixes ال، ب، و، ل are removed.
- The forbidden-word list is never shown to users. It lists Arabic words for "safe" that must not appear in any app text.
- This file is generated: run `npm run make:arabic-review` after changing any Arabic string (a test fails if it is out of date). Your corrections go in the last column; the engineer then applies them in the source files.


## Safety strings (src/i18n/safetyStrings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | resultLabel.alert | تنبيه | Alert | Result screen: big heading (Alert / Uncertain / Nothing found) |  |  |
| 2 | resultLabel.uncertain | غير مؤكد | Uncertain | Result screen: big heading (Alert / Uncertain / Nothing found) |  |  |
| 3 | resultLabel.nothing_found | لم نجد شيئًا | Nothing found | Result screen: big heading (Alert / Uncertain / Nothing found) |  |  |
| 4 | alertHeadline | وُجد على الملصق | Found on the label | Alert result: headline under the heading |  |  |
| 5 | uncertainHeadline | قد يحتوي هذا المنتج على شيء ذي صلة بنقص G6PD. | This may contain something relevant to G6PD. | Uncertain result: headline under the heading |  |  |
| 6 | nothingHeadline | لم نجد مكوّنات معروفة ذات صلة في النص الذي أمكن قراءته. | We found no known triggers in the text we could read. | Nothing found result: headline under the heading |  |  |
| 7 | notGuarantee | هذا ليس ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يكون كل النص قد قُرئ. | This is not a guarantee. We only check a small list of ingredients, and some text may not have been read. | Nothing found result: mandatory "not a guarantee" sentence |  |  |
| 8 | scope | بناءً على النص الذي أمكن قراءته. | Based on the text we could read. | Result screen: line under the result card |  |  |
| 9 | draftBadge | قواعد أولية بانتظار مراجعة المختصين | Draft rules, pending specialist review | Every result, Welcome, Scan and About: draft-rules badge |  |  |
| 10 | medicalNote | هذا التطبيق للمعلومات فقط. | This app gives information only. | Result screen: information-only line |  |  |
| 11 | checkDoctor | راجع طبيبك أو الصيدلي للحصول على نصيحة طبية. | Check with your doctor or pharmacist for medical advice. | Result screen and About: check-with-doctor line |  |  |
| 12 | demoTag | مثال توضيحي (نتيجة محفوظة، ملصق تجريبي) | Demo example (saved result, sample label) | Demo results: tag that says it is a saved example |  |  |
| 13 | aboutTitle | كيف يعمل هذا التطبيق وحدوده | How this works and its limits | About screen: title (also the About button name for screen readers) |  |  |
| 14 | aboutPoints[1] | يقرأ الذكاء الاصطناعي نص المكوّنات من صورتك. هو يقرأ فقط ولا يقرر. | An AI reads the ingredient text from your photo. It only reads; it does not decide. | About screen: bullet list |  |  |
| 15 | aboutPoints[2] | قواعد ثابتة هي التي تحدد ما يُنبَّه إليه. هذه القواعد أولية وبانتظار مراجعة المختصين. | Fixed rules decide what to flag. The rules are drafts, pending specialist review. | About screen: bullet list |  |  |
| 16 | aboutPoints[3] | النتائج ليست ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يُقرأ كل النص. | Results are not a guarantee. We only check a small list of ingredients, and some text may not be read. | About screen: bullet list |  |  |
| 17 | aboutPoints[4] | لا نحتفظ بصورتك، ويبقى ملفك على هذا الهاتف. | We do not keep your photo, and your profile stays on this phone. | About screen: bullet list |  |  |
| 18 | aboutPoints[5] | راجع طبيبك أو الصيدلي للحصول على نصيحة طبية. | Check with your doctor or pharmacist for medical advice. | About screen: bullet list |  |  |
| 19 | checkAdvice | إذا كنت غير متأكد، اسأل الشركة المصنّعة أو الطبيب أو الصيدلي. | If you are unsure, check with the maker or ask a doctor or pharmacist. | Uncertain result: advice line |  |  |
| 20 | onLabel | كما ظهر على الملصق | On the label | Result card: small heading above the matched wording |  |  |
| 21 | mayContainNote | ورد في سطر «قد يحتوي»، لذلك قد توجد آثار منه. | Found in a “may contain” line, so traces may be present. | Result card: note when the wording was in a "may contain" line |  |  |
| 22 | unclearWording | الصياغة على الملصق غير محددة، لذلك لا نعرف بالضبط إلى ماذا تشير. | The wording on the label is not specific, so we cannot tell exactly what it refers to. | Result card: note when a bare word is followed by an unknown word |  |  |
| 23 | evidenceLabel | مستوى الدليل | Evidence level | Result card: "Evidence level" label |  |  |
| 24 | evidenceLevels.Established | راسخ | Established | Result card: evidence level value |  |  |
| 25 | evidenceLevels.Limited or conflicting | محدود أو متضارب | Limited or conflicting | Result card: evidence level value |  |  |
| 26 | evidenceLevels.Not reviewed | لم تتم مراجعته | Not reviewed | Result card: evidence level value |  |  |
| 27 | sourceLabel | المصدر | Source | Result card: "Source" label |  |  |
| 28 | linkToBeConfirmed | (الرابط قيد التأكيد) | (link to be confirmed) | Result card: shown after the source name when the link is missing |  |  |
| 29 | sourceToBeSupplied | سيُضاف المصدر | Source to be supplied | Result card: shown when the rule has no source yet |  |  |
| 30 | openInNewTab | يُفتح في تبويب جديد | opens in a new tab | Result card: accessible name of the source link (screen readers) |  |  |
| 31 | labelLimitNote | هذا قيد في الملصق نفسه، وليس ادعاءً طبيًا. | This is a limit of the label, not a medical claim. | Result card for the unspecified-legume rule (instead of evidence and source) |  |  |
| 32 | explanationPending | سيُضاف التفسير بعد مراجعة المختصين. | Explanation to be added after specialist review. | Result card: shown when a rule has no explanation text yet |  |  |
| 33 | retakeHeadline | لم نتمكن من قراءة الصورة بوضوح. | We couldn’t read this clearly. | Retake screen: heading |  |  |
| 34 | retakeBody | يرجى إعادة التقاط الصورة. | Please retake the photo. | Retake screen: instruction |  |  |
| 35 | retakeTips[1] | استخدم إضاءة جيدة وتجنب الانعكاس. | Use good light and avoid glare. | Retake screen: tips list |  |  |
| 36 | retakeTips[2] | اجعل الملصق مسطّحًا. | Keep the label flat. | Retake screen: tips list |  |  |
| 37 | retakeTips[3] | اجعل قائمة المكوّنات تملأ الإطار. | Fill the frame with the ingredient list. | Retake screen: tips list |  |  |
| 38 | privacyLine | ملفك يبقى على هذا الهاتف. لا ننشئ حسابات ولا نحتفظ بالصور. | Your profile stays on this phone. We don’t make accounts and we don’t keep photos. | Welcome and Scan: privacy sentence |  |  |

## Interface strings (src/i18n/uiStrings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 39 | appName | DIRAA CARE | DIRAA CARE | Every screen: app name (not translated) |  |  |
| 40 | tagline | صوّر ملصق المنتج واحصل على إجابة واضحة ومدعومة بمصدر. | Photograph a food label. Get a clear, sourced answer. | Welcome |  |  |
| 41 | langToggleLabel | اللغة | Language | Language button: accessible name (screen readers) |  |  |
| 42 | langOther | English | العربية | Language button: shows the other language |  |  |
| 43 | welcomeTitle | ما الذي نبحث عنه؟ | What should we look for? | Welcome: heading |  |  |
| 44 | welcomeBody | اختر ملفك مرة واحدة. يبقى على هذا الهاتف. | Pick a profile once. It stays on this phone. | Welcome: sentence under the heading |  |  |
| 45 | profileLegend | الملف | Profile | Welcome: hidden group label (screen readers) |  |  |
| 46 | profileG6pd | نقص إنزيم G6PD | G6PD deficiency | Welcome: profile option |  |  |
| 47 | profileG6pdHint | يفحص ملصقات الأغذية بحثًا عن مكوّنات مرتبطة بنقص G6PD. | Checks food labels for ingredients linked to G6PD. | Welcome: profile option description |  |  |
| 48 | profileAllergies | الحساسية الغذائية | Food allergies | Welcome: profile option (disabled, later) |  |  |
| 49 | profileMedicines | الأدوية | Medicines | Welcome: profile option (disabled, later) |  |  |
| 50 | comingLater | قريبًا | Coming later | Welcome: tag on disabled options |  |  |
| 51 | continue | متابعة | Continue | Welcome: button |  |  |
| 52 | scanTitle | افحص قائمة المكوّنات | Scan an ingredient list | Scan: heading |  |  |
| 53 | scanInstruction | صوّر قائمة المكوّنات على العبوة. | Photograph the ingredient list on the pack. | Scan: instruction |  |  |
| 54 | takePhoto | التقاط صورة | Take photo | Scan: camera button |  |  |
| 55 | uploadPhoto | رفع صورة | Upload a photo | Scan: upload button |  |  |
| 56 | scanTips[1] | اجعل قائمة المكوّنات تملأ الإطار. | Fill the frame with the ingredient list. | Scan: tips list |  |  |
| 57 | scanTips[2] | ثبّت الهاتف وتجنب الانعكاس. | Hold steady and avoid glare. | Scan: tips list |  |  |
| 58 | scanTips[3] | الإضاءة الجيدة تساعد. | Good light helps. | Scan: tips list |  |  |
| 59 | changeProfile | تغيير الملف | Change profile | Scan: link-style button |  |  |
| 60 | readingTitle | جارٍ قراءة الملصق… | Reading the label… | Reading screen: heading |  |  |
| 61 | readingHint | يستغرق ذلك عادةً بضع ثوانٍ. | This usually takes a few seconds. | Reading screen: sentence |  |  |
| 62 | cancel | إلغاء | Cancel | Reading screen: button |  |  |
| 63 | scanAnother | فحص منتج آخر | Scan another product | Result and Error: button |  |  |
| 64 | showWhatWeRead | عرض ما قرأناه | Show what we read | Result: button that shows the text read from the photo |  |  |
| 65 | hideWhatWeRead | إخفاء ما قرأناه | Hide what we read | Result: button that hides it |  |  |
| 66 | whatWeReadNote | النص المقروء من صورتك (قد يحتوي على أخطاء): | Text read from your photo (it can contain mistakes): | Result: sentence above the text read from the photo |  |  |
| 67 | retakePhoto | إعادة التقاط الصورة | Retake photo | Retake: camera button |  |  |
| 68 | uploadDifferent | رفع صورة أخرى | Upload a different photo | Retake: upload button |  |  |
| 69 | errorHeadline | حدث خطأ ما. | Something went wrong. | Error screen: heading |  |  |
| 70 | errorBody | لم نتمكن من إنهاء قراءة هذه الصورة. تحقق من اتصالك وحاول مرة أخرى. | We couldn’t finish reading this photo. Check your connection and try again. | Error screen: general message |  |  |
| 71 | errorRateLimited | عدد كبير من الفحوصات في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى. | Too many scans in a short time. Please wait a minute and try again. | Error screen: too many scans |  |  |
| 72 | errorTooLarge | هذه الصورة كبيرة جدًا. جرّب صورة أصغر. | This photo is too large. Try a smaller one. | Error screen: photo too large |  |  |
| 73 | errorBadType | هذا الملف ليس صورة مدعومة. استخدم صورة JPEG أو PNG أو WebP. | This file is not a supported photo. Use a JPEG, PNG or WebP image. | Error screen: unsupported file |  |  |
| 74 | errorConfig | قراءة الملصقات لم تُعدّ بعد. | Label reading is not set up yet. | Error screen: label reading not set up |  |  |
| 75 | tryAgain | حاول مرة أخرى | Try again | Error screen: button |  |  |
| 76 | offlineBanner | أنت غير متصل. الفحص يحتاج إلى اتصال. | You’re offline. Scanning needs a connection. | All screens: banner when offline |  |  |
| 77 | offlineScanNote | اتصل بالإنترنت لفحص ملصق. | Connect to the internet to scan a label. | Scan: note when offline |  |  |
| 78 | feedbackPlaceholder | عنصر مؤقت للمرحلة 4: زر الملاحظات الاختياري | Phase 4 placeholder: optional feedback button | Not shown (Phase 4 placeholder) |  |  |
| 79 | footerInfoOnly | للمعلومات فقط. ليس نصيحة طبية. | Information only. Not medical advice. | Bottom of every screen |  |  |
| 80 | about | حول التطبيق | About | Header button on every screen |  |  |
| 81 | back | رجوع | Back | About and demo list: button |  |  |
| 82 | tryDemo | جرّب منتجًا تجريبيًا | Try a demo product | Scan: demo row button |  |  |
| 83 | tryDemoHint | أمثلة محفوظة تعمل بدون إنترنت. | Saved examples. They work without internet. | Scan: demo row sentence |  |  |
| 84 | demoTitle | منتجات تجريبية | Demo products | Demo list: heading |  |  |
| 85 | demoIntro | هذه أمثلة محفوظة. تعمل بدون اتصال وتستخدم القواعد نفسها المستخدمة في الفحص الفعلي. | These are saved examples. They work without internet and use the same rules as a real scan. | Demo list: sentence |  |  |
| 86 | demoProduct | منتج تجريبي | Demo product | Demo list: button text (followed by a number) |  |  |
| 87 | useDemoInstead | استخدم مثالًا تجريبيًا بدلًا من ذلك | Use a demo example instead | Error and Retake screens: button |  |  |

## Rules (data/rules.json): g6pd-fava

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 88 | explanation_ar | يُعد الفول (الفول العريض والباقلاء) من المحفزات المعروفة لتكسّر خلايا الدم الحمراء لدى المصابين بنقص إنزيم G6PD. | Fava (broad) beans are a well-established trigger of red blood cell breakdown in people with G6PD deficiency. | Result card: reason text |  |  |
| 89 | variant (Uncertain if followed by an unknown word) | فول | fava / broad bean (also the general word for beans) | Matching: Arabic wording that triggers this rule |  |  |
| 90 | variant | فول عريض | broad bean | Matching: Arabic wording that triggers this rule |  |  |
| 91 | variant | باقلاء | broad bean (fava) | Matching: Arabic wording that triggers this rule |  |  |
| 92 | exclusion | فول سوداني | peanut (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 93 | exclusion | فول الصويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 94 | exclusion | فول صويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |

## Rules (data/rules.json): g6pd-legume-unspecified

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 95 | uncertain_reason_ar | لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول. | The label doesn't say which legume this is, so we can't tell whether it contains fava. | Result card: reason text for Uncertain |  |  |
| 96 | variant | دقيق البقوليات | legume flour | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): g6pd-chickpea

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 97 | explanation_ar | تنصح بعض الإرشادات المحلية بالحذر من الحمص لدى المصابين بنقص إنزيم G6PD، لكن الأدلة محدودة أو متضاربة. | Some local advice suggests caution with chickpeas for G6PD deficiency, but the evidence is limited or conflicting. | Result card: reason text |  |  |
| 98 | variant | حمص | chickpea | Matching: Arabic wording that triggers this rule |  |  |

## Matching lists (src/engine/normalize.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 99 | may-contain marker | قد يحتوي | may contain | Matching: starts the "may contain" part of a label |  |  |
| 100 | may-contain marker | قد تحتوي | may contain (feminine form) | Matching: starts the "may contain" part of a label |  |  |
| 101 | may-contain marker | اثار من | traces of | Matching: starts the "may contain" part of a label |  |  |
| 102 | heading word | المكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 103 | heading word | مكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 104 | prefix | وبال | and + with + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 105 | prefix | وال | and + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 106 | prefix | بال | with/in + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 107 | prefix | لل | for + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 108 | prefix | ال | the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 109 | prefix | و | and | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 110 | prefix | ب | with / in | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 111 | prefix | ل | for / to | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |

## Forbidden-word list (src/engine/safetyWords.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 112 | forbidden word | امن | safe / secure | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 113 | forbidden word | امنه | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 114 | forbidden word | امنة | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 115 | forbidden word | امنين | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 116 | forbidden word | امنون | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 117 | forbidden word | مامون | trusted / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 118 | forbidden word | مامونه | trusted / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 119 | forbidden word | امان | safety / security | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 120 | forbidden word | سالم | sound / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 121 | forbidden word | سالمه | sound / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 122 | forbidden word | سليم | sound / healthy | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |

Total: 122 Arabic strings.
