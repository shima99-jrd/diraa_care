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
| 9 | draftBadge | قواعد مسودة، بانتظار مراجعة مختص | Draft rules, pending specialist review | Every result, Welcome, Scan and About: draft-rules badge |  |  |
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
| 39 | showcase.badge | عرض تجريبي (محاكاة، نتائج محفوظة) | Showcase demo (simulation, saved results) | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 40 | showcase.simulationLabel | محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك | Demo simulation: no account is created and your data is not sent | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 41 | showcase.consent | أوافق على حفظ هذا الملف على هذا الجهاز فقط، لأغراض العرض التجريبي. | I agree to save this file on this device only, for the demo. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 42 | showcase.savedSample | نتيجة محفوظة، وليست فحصًا حيًّا | Saved sample, not a live scan | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 43 | showcase.limitsTitle | ما لم يُبنَ أو لم يُختبر بعد | Not built or not tested yet | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 44 | showcase.notBuilt[1] | القواعد مسودة ولم يراجعها مختص بعد. | The rules are drafts and no specialist has reviewed them. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 45 | showcase.notBuilt[2] | مجموعة القواعد صغيرة: لا تغطي كل المكوّنات ولا كل الأدوية. | The rule set is small: it does not cover every ingredient or every medicine. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 46 | showcase.notBuilt[3] | النص العربي مسودة ويحتاج إلى مراجعة ناطق أصلي. | The Arabic text is a draft and needs a native reader. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 47 | showcase.notBuilt[4] | لم يُجرَ أي اختبار مع أشخاص من خارج الفريق. | No testing with people outside the team has been done. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 48 | showcase.notBuilt[5] | لم يُختبر التطبيق على هاتف حقيقي بعد: الكاميرا والتثبيت والعمل دون إنترنت. | The app has not been tested on a real phone: camera, install and offline use. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 49 | showcase.notBuilt[6] | قراءة الصور بالذكاء الاصطناعي قد تفشل مع الإضاءة السيئة أو العبوات المنحنية. | Reading photos with AI can fail in poor light or on curved packs. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 50 | showcase.notBuilt[7] | هذا العرض لا يقرأ صورًا: نتائجه محفوظة مسبقًا وليست فحصًا حيًّا. | This showcase reads no photos: its results are saved samples, not live scans. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 51 | showcase.notBuilt[8] | الأدوية التي تسجلها تبقى على جهازك فقط ولا تُستخدم في الفحص بعد. | The medicines you list are kept on your device only and are not used in checks yet. | Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list |  |  |
| 52 | uncertainHeadlineGeneric | قد يحتوي هذا المنتج على شيء ذي صلة بملفك. | This may contain something relevant to your profile. | Uncertain result for allergy-only profiles: headline |  |  |
| 53 | medicine.concernHeadline | مصدر قلق معروف، اسأل الصيدلي أو الطبيب | Known concern, ask a pharmacist or doctor | Medicine result: the three outcome sentences and labels |  |  |
| 54 | medicine.noMatchHeadline | لم نتمكن من مطابقة هذا الدواء مع قواعدنا. اسأل الصيدلي أو الطبيب. | We could not match this medicine to our rules. Ask a pharmacist or doctor. | Medicine result: the three outcome sentences and labels |  |  |
| 55 | medicine.noConcernHeadline | لم نجد ما يثير القلق في قواعدنا؛ هذا ليس موافقة | No concern found in our rules; this is not approval | Medicine result: the three outcome sentences and labels |  |  |
| 56 | medicine.notApproval | هذا ليس موافقة على تناول هذا الدواء. اسأل الصيدلي أو الطبيب. | This is not approval to take this medicine. Ask a pharmacist or doctor. | Medicine result: the three outcome sentences and labels |  |  |
| 57 | medicine.resultLabel.known_concern | مصدر قلق معروف | Known concern | Medicine result: the three outcome sentences and labels |  |  |
| 58 | medicine.resultLabel.no_match | لم تتم المطابقة | Not matched | Medicine result: the three outcome sentences and labels |  |  |
| 59 | medicine.resultLabel.no_concern_found | لا يوجد ما يثير القلق | No concern found | Medicine result: the three outcome sentences and labels |  |  |
| 60 | medicine.scope | بناءً على اسم الدواء والمادة الفعالة اللذين أمكن قراءتهما. | Based on the medicine name and active ingredient we could read. | Medicine result: the three outcome sentences and labels |  |  |

## Interface strings (src/i18n/uiStrings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 61 | appName | DIRAA CARE | DIRAA CARE | Every screen: app name (not translated) |  |  |
| 62 | tagline | صوّر ملصق المنتج واحصل على إجابة واضحة ومدعومة بمصدر. | Photograph a food label. Get a clear, sourced answer. | Welcome |  |  |
| 63 | langToggleLabel | اللغة | Language | Language button: accessible name (screen readers) |  |  |
| 64 | langOther | English | العربية | Language button: shows the other language |  |  |
| 65 | welcomeTitle | ما الذي نبحث عنه؟ | What should we look for? | Welcome: heading |  |  |
| 66 | welcomeBody | اختر ملفك مرة واحدة. يبقى على هذا الهاتف. | Pick a profile once. It stays on this phone. | Welcome: sentence under the heading |  |  |
| 67 | profileLegend | الملف | Profile | Welcome: hidden group label (screen readers) |  |  |
| 68 | profileG6pd | نقص إنزيم G6PD | G6PD deficiency | Welcome: profile option |  |  |
| 69 | profileG6pdHint | يفحص ملصقات الأغذية بحثًا عن مكوّنات مرتبطة بنقص G6PD. | Checks food labels for ingredients linked to G6PD. | Welcome: profile option description |  |  |
| 70 | profileAllergies | الحساسية الغذائية | Food allergies | Welcome: profile option (disabled, later) |  |  |
| 71 | profileMedicines | الأدوية | Medicines | Welcome: profile option (disabled, later) |  |  |
| 72 | comingLater | قريبًا | Coming later | Welcome: tag on disabled options |  |  |
| 73 | allergenNames.milk | الحليب | Milk | App screens |  |  |
| 74 | allergenNames.egg | البيض | Egg | App screens |  |  |
| 75 | allergenNames.peanut | الفول السوداني | Peanut | App screens |  |  |
| 76 | allergenNames.tree_nuts | المكسرات | Tree nuts | App screens |  |  |
| 77 | allergenNames.wheat | القمح | Wheat | App screens |  |  |
| 78 | allergenNames.soy | الصويا | Soy | App screens |  |  |
| 79 | allergenNames.fish | السمك | Fish | App screens |  |  |
| 80 | allergenNames.shellfish | المحاريات والقشريات | Shellfish | App screens |  |  |
| 81 | allergenNames.sesame | السمسم | Sesame | App screens |  |  |
| 82 | allergensLegend | الحساسية الغذائية | Food allergies | App screens |  |  |
| 83 | allergensHint | اختر ما ينطبق عليك. نفحص ما تختاره فقط. | Tick the ones that apply. We only check what you tick. | App screens |  |  |
| 84 | profileNeedOne | اختر واحدًا على الأقل: نقص إنزيم G6PD أو حساسية غذائية. | Pick at least one: G6PD deficiency or a food allergy. | App screens |  |  |
| 85 | scanMedicine | افحص دواءً | Check a medicine | App screens |  |  |
| 86 | scanMedicineHint | صوّر اسم الدواء والمادة الفعالة على العلبة أو النشرة. | Photograph the name and active ingredient on the box or leaflet. | App screens |  |  |
| 87 | medicineScanTitle | افحص دواءً | Check a medicine | App screens |  |  |
| 88 | medicineConfirmTitle | هل هذا ما هو مكتوب على العبوة؟ | Is this what the pack says? | App screens |  |  |
| 89 | medicineConfirmBody | هذا هو النص الذي قرأناه. قارنه بالعبوة قبل أن نراجع قواعدنا. | This is the text we read. Check it against the pack before we look at our rules. | App screens |  |  |
| 90 | medicineConfirmYes | نعم، افحص قواعدنا | Yes, check our rules | App screens |  |  |
| 91 | medicineNoG6pd | يستخدم فحص الأدوية قواعد G6PD. أضف نقص إنزيم G6PD إلى ملفك لاستخدامه. | Medicine checks use the G6PD rules. Add G6PD deficiency to your profile to use them. | App screens |  |  |
| 92 | continue | متابعة | Continue | Welcome: button |  |  |
| 93 | scanTitle | افحص قائمة المكوّنات | Scan an ingredient list | Scan: heading |  |  |
| 94 | scanInstruction | صوّر قائمة المكوّنات على العبوة. | Photograph the ingredient list on the pack. | Scan: instruction |  |  |
| 95 | takePhoto | التقاط صورة | Take photo | Scan: camera button |  |  |
| 96 | uploadPhoto | رفع صورة | Upload a photo | Scan: upload button |  |  |
| 97 | scanTips[1] | اجعل قائمة المكوّنات تملأ الإطار. | Fill the frame with the ingredient list. | Scan: tips list |  |  |
| 98 | scanTips[2] | ثبّت الهاتف وتجنب الانعكاس. | Hold steady and avoid glare. | Scan: tips list |  |  |
| 99 | scanTips[3] | الإضاءة الجيدة تساعد. | Good light helps. | Scan: tips list |  |  |
| 100 | changeProfile | تغيير الملف | Change profile | Scan: link-style button |  |  |
| 101 | readingTitle | جارٍ قراءة الملصق… | Reading the label… | Reading screen: heading |  |  |
| 102 | readingHint | يستغرق ذلك عادةً بضع ثوانٍ. | This usually takes a few seconds. | Reading screen: sentence |  |  |
| 103 | cancel | إلغاء | Cancel | Reading screen: button |  |  |
| 104 | scanAnother | فحص منتج آخر | Scan another product | Result and Error: button |  |  |
| 105 | showWhatWeRead | عرض ما قرأناه | Show what we read | Result: button that shows the text read from the photo |  |  |
| 106 | hideWhatWeRead | إخفاء ما قرأناه | Hide what we read | Result: button that hides it |  |  |
| 107 | whatWeReadNote | النص المقروء من صورتك (قد يحتوي على أخطاء): | Text read from your photo (it can contain mistakes): | Result: sentence above the text read from the photo |  |  |
| 108 | retakePhoto | إعادة التقاط الصورة | Retake photo | Retake: camera button |  |  |
| 109 | uploadDifferent | رفع صورة أخرى | Upload a different photo | Retake: upload button |  |  |
| 110 | errorHeadline | حدث خطأ ما. | Something went wrong. | Error screen: heading |  |  |
| 111 | errorBody | لم نتمكن من إنهاء قراءة هذه الصورة. تحقق من اتصالك وحاول مرة أخرى. | We couldn’t finish reading this photo. Check your connection and try again. | Error screen: general message |  |  |
| 112 | errorRateLimited | عدد كبير من الفحوصات في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى. | Too many scans in a short time. Please wait a minute and try again. | Error screen: too many scans |  |  |
| 113 | errorTooLarge | هذه الصورة كبيرة جدًا. جرّب صورة أصغر. | This photo is too large. Try a smaller one. | Error screen: photo too large |  |  |
| 114 | errorBadType | هذا الملف ليس صورة مدعومة. استخدم صورة JPEG أو PNG أو WebP. | This file is not a supported photo. Use a JPEG, PNG or WebP image. | Error screen: unsupported file |  |  |
| 115 | errorConfig | قراءة الملصقات لم تُعدّ بعد. | Label reading is not set up yet. | Error screen: label reading not set up |  |  |
| 116 | tryAgain | حاول مرة أخرى | Try again | Error screen: button |  |  |
| 117 | offlineBanner | أنت غير متصل. الفحص يحتاج إلى اتصال. | You’re offline. Scanning needs a connection. | All screens: banner when offline |  |  |
| 118 | offlineScanNote | اتصل بالإنترنت لفحص ملصق. | Connect to the internet to scan a label. | Scan: note when offline |  |  |
| 119 | feedbackPlaceholder | عنصر مؤقت للمرحلة 4: زر الملاحظات الاختياري | Phase 4 placeholder: optional feedback button | Not shown (Phase 4 placeholder) |  |  |
| 120 | footerInfoOnly | للمعلومات فقط. ليس نصيحة طبية. | Information only. Not medical advice. | Bottom of every screen |  |  |
| 121 | about | حول التطبيق | About | Header button on every screen |  |  |
| 122 | back | رجوع | Back | About and demo list: button |  |  |
| 123 | tryDemo | جرّب منتجًا تجريبيًا | Try a demo product | Scan: demo row button |  |  |
| 124 | tryDemoHint | أمثلة محفوظة تعمل بدون إنترنت. | Saved examples. They work without internet. | Scan: demo row sentence |  |  |
| 125 | demoTitle | منتجات تجريبية | Demo products | Demo list: heading |  |  |
| 126 | demoIntro | هذه أمثلة محفوظة. تعمل بدون اتصال وتستخدم القواعد نفسها المستخدمة في الفحص الفعلي. | These are saved examples. They work without internet and use the same rules as a real scan. | Demo list: sentence |  |  |
| 127 | demoProduct | منتج تجريبي | Demo product | Demo list: button text (followed by a number) |  |  |
| 128 | useDemoInstead | استخدم مثالًا تجريبيًا بدلًا من ذلك | Use a demo example instead | Error and Retake screens: button |  |  |

## Showcase page text (src/showcase/strings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 129 | brandTagline | نظام حماية صحي مخصص لكل شخص | A health-protection system personalised for each person | Showcase page or phone screen |  |  |
| 130 | brandName | درعة كير | DIRAA CARE (Arabic name) | Showcase page or phone screen |  |  |
| 131 | showcaseName | نموذج عرض تفاعلي | Interactive showcase | Showcase page or phone screen |  |  |
| 132 | heroEyebrow | ما هو درعة كير | What DIRAA CARE is | Showcase page or phone screen |  |  |
| 133 | heroTitle | الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر | AI reads, the documented rules decide | Showcase page or phone screen |  |  |
| 134 | heroBody | يصوّر المستخدم قائمة مكوّنات منتج أو علبة دواء، فتُقرأ الصورة نصًّا، ثم تُقارَن بجدول قواعد ثابت له مصادر مسمّاة. الذكاء الاصطناعي لا يقرر ولا يشرح الخطر الصحي، وكل ما يظهر من القواعد. | The user photographs a product label or a medicine box, the photo is read as text, then compared with a fixed rules table with named sources. The AI neither decides nor explains health risk; everything shown comes from the rules. | Showcase page or phone screen |  |  |
| 135 | previous | السابق | Previous | Showcase page or phone screen |  |  |
| 136 | next | الخطوة التالية | Next step | Showcase page or phone screen |  |  |
| 137 | stepOf | من | of | Showcase page or phone screen |  |  |
| 138 | say | للعرض: | To say: | Showcase page or phone screen |  |  |
| 139 | stepsLabel | خطوات العرض | Demo steps | Showcase page or phone screen |  |  |
| 140 | panelLabel | شرح الخطوة | Explanation of the step | Showcase page or phone screen |  |  |
| 141 | phoneLabel | التطبيق التجريبي | The demo app | Showcase page or phone screen |  |  |
| 142 | tabFile | الملف الطبي | Medical file | Showcase page or phone screen |  |  |
| 143 | tabFood | فحص منتج | Scan a product | Showcase page or phone screen |  |  |
| 144 | tabMedicine | فحص دواء | Scan a medicine | Showcase page or phone screen |  |  |
| 145 | tabResults | النتائج | Results | Showcase page or phone screen |  |  |
| 146 | tabsLabel | التنقل في التطبيق | App navigation | Showcase page or phone screen |  |  |
| 147 | limitsLink | الحدود | Limits | Showcase page or phone screen |  |  |
| 148 | regTitle | تسجيل الملف الطبي | Medical file registration | Showcase page or phone screen |  |  |
| 149 | regIntro | سجّل حالتك مرة واحدة، وسنفحص ما سجّلته فقط. | Record your condition once; we check only what you recorded. | Showcase page or phone screen |  |  |
| 150 | fieldName | الاسم المعروض | Display name | Showcase page or phone screen |  |  |
| 151 | namePlaceholder | مثال: سارة (اسم تجريبي) | Example: Sara (a sample name) | Showcase page or phone screen |  |  |
| 152 | fieldAge | الفئة العمرية | Age range | Showcase page or phone screen |  |  |
| 153 | ageRanges | أقل من ١٨\|١٨ إلى ٢٩\|٣٠ إلى ٤٤\|٤٥ إلى ٥٩\|٦٠ فأكثر | Under 18\|18 to 29\|30 to 44\|45 to 59\|60 and over | Showcase page or phone screen |  |  |
| 154 | fieldG6pd | حالة G6PD | G6PD status | Showcase page or phone screen |  |  |
| 155 | g6pdYes | نقص إنزيم G6PD (مسجّل) | G6PD deficiency (recorded) | Showcase page or phone screen |  |  |
| 156 | g6pdNo | لا يوجد نقص G6PD مسجّل | No G6PD deficiency recorded | Showcase page or phone screen |  |  |
| 157 | fieldAllergies | الحساسية الغذائية المسجّلة | Recorded food allergies | Showcase page or phone screen |  |  |
| 158 | fieldMeds | الأدوية التي تتناولها | Medicines you take | Showcase page or phone screen |  |  |
| 159 | medPlaceholder | اسم دواء (اختياري) | Medicine name (optional) | Showcase page or phone screen |  |  |
| 160 | medAdd | إضافة | Add | Showcase page or phone screen |  |  |
| 161 | medRemove | حذف | Remove | Showcase page or phone screen |  |  |
| 162 | medNone | لم تضف أدوية بعد. | No medicines added yet. | Showcase page or phone screen |  |  |
| 163 | medNote | تبقى هذه القائمة على جهازك ولا تُستخدم في الفحص بعد. | This list stays on your device and is not used in checks yet. | Showcase page or phone screen |  |  |
| 164 | consentNeeded | يلزم الموافقة قبل الحفظ. | Consent is needed before saving. | Showcase page or phone screen |  |  |
| 165 | saveFile | حفظ الملف ومتابعة | Save the file and continue | Showcase page or phone screen |  |  |
| 166 | savedFile | تم حفظ الملف على هذا الجهاز. | The file was saved on this device. | Showcase page or phone screen |  |  |
| 167 | clearFile | مسح الملف من هذا الجهاز | Clear the file from this device | Showcase page or phone screen |  |  |
| 168 | fileSummary | ملفك المحفوظ | Your saved file | Showcase page or phone screen |  |  |
| 169 | foodTitle | فحص منتج | Scan a product | Showcase page or phone screen |  |  |
| 170 | foodIntro | اختر منتجًا تجريبيًّا محفوظًا. لا تُقرأ صورة في هذا العرض. | Pick a saved demo product. No photo is read in this showcase. | Showcase page or phone screen |  |  |
| 171 | unreadable | صورة غير واضحة (مثال) | Unclear photo (example) | Showcase page or phone screen |  |  |
| 172 | readingTitle | جارٍ عرض القراءة المحفوظة… | Showing the saved reading… | Showcase page or phone screen |  |  |
| 173 | readingNote | محاكاة: لا اتصال بأي خدمة ولا نموذج. | Simulation: no service and no model is contacted. | Showcase page or phone screen |  |  |
| 174 | noConditions | لا توجد حالة مسجّلة للفحص. عدّل الملف الطبي أولًا. | No condition is recorded to check. Edit the medical file first. | Showcase page or phone screen |  |  |
| 175 | goFile | الذهاب إلى الملف الطبي | Go to the medical file | Showcase page or phone screen |  |  |
| 176 | backToList | رجوع إلى القائمة | Back to the list | Showcase page or phone screen |  |  |
| 177 | noSecondRead | لهذا المنتج التجريبي قراءة محفوظة واحدة فقط، ولا يظهر «لا شيء ملحوظ» دون قراءتين متفقتين؛ لذلك نطلب إعادة التصوير بدل التخمين. | This demo product has only one saved read, and Nothing found is never shown without two agreeing reads, so we ask for a retake instead of guessing. | Showcase page or phone screen |  |  |
| 178 | noFileDefault | مثال: يُفحص G6PD افتراضيًا إلى أن تحفظ ملفك. | Example: G6PD is checked by default until you save your file. | Showcase page or phone screen |  |  |
| 179 | checkedFor | يُفحص حسب ملفك فقط | Checked for your file only | Showcase page or phone screen |  |  |
| 180 | medTitle | فحص دواء | Scan a medicine | Showcase page or phone screen |  |  |
| 181 | medIntro | اختر عيّنة دواء محفوظة. لا تظهر إلا الجمل الثلاث المسموح بها. | Pick a saved medicine sample. Only the three allowed sentences can appear. | Showcase page or phone screen |  |  |
| 182 | medSampleA | عيّنة دواء أ | Medicine sample A | Showcase page or phone screen |  |  |
| 183 | medSampleB | عيّنة دواء ب | Medicine sample B | Showcase page or phone screen |  |  |
| 184 | medUnreadable | صورة دواء غير واضحة (مثال) | Unclear medicine photo (example) | Showcase page or phone screen |  |  |
| 185 | medSampleNote | نص تجريبي محفوظ، وليس من علبة حقيقية. | A saved demo text, not from a real box. | Showcase page or phone screen |  |  |
| 186 | histTitle | النتائج | Results | Showcase page or phone screen |  |  |
| 187 | histEmpty | لا توجد نتائج في هذه الجلسة بعد. افحص منتجًا أو دواءً. | No results in this session yet. Scan a product or a medicine. | Showcase page or phone screen |  |  |
| 188 | histKindFood | منتج | Product | Showcase page or phone screen |  |  |
| 189 | histKindMed | دواء | Medicine | Showcase page or phone screen |  |  |
| 190 | limitsTitle | الحدود والتنبيهات | Limits and cautions | Showcase page or phone screen |  |  |
| 191 | altRegister | بطاقة شخصية عامة بجانب درع صغير | A generic profile card next to a small shield | Showcase page or phone screen |  |  |
| 192 | altFile | بطاقة صحية فيها رموز عامة لنقص الإنزيم ولأنواع من الحساسية | A health card with generic symbols for an enzyme deficiency and for allergies | Showcase page or phone screen |  |  |
| 193 | altFood | ملصق عام بأسطر، وسطر منها محاط بإطار مسح | A generic label with lines, one of them inside a scan frame | Showcase page or phone screen |  |  |
| 194 | altMedicine | علبة دواء عامة وشريط أقراص بلا أسماء | A generic medicine box and a blister strip with no names | Showcase page or phone screen |  |  |
| 195 | altHow | أربع خطوات: صورة، قراءة، جدول قواعد، نتيجة | Four steps: photo, reading, rules table, result | Showcase page or phone screen |  |  |
| 196 | altLimits | شخصان يتحدثان: مستخدم ومختص صحي | Two people talking: a user and a health professional | Showcase page or phone screen |  |  |
| 197 | altAlert | علامة تنبيه على شكل مثلث | A triangle-shaped alert sign | Showcase page or phone screen |  |  |
| 198 | altUncertain | علامة استفهام داخل معيّن | A question mark inside a diamond | Showcase page or phone screen |  |  |
| 199 | altNothing | عدسة مكبّرة فوق أسطر وبجانبها شرطة | A magnifier over lines with a dash beside it | Showcase page or phone screen |  |  |
| 200 | altRetake | إطار كاميرا وسهم دائري لإعادة التصوير | A camera frame and a circular arrow for retaking | Showcase page or phone screen |  |  |
| 201 | altLogo | شعار درعة كير: درع فيه إطار مسح وورقة | DIRAA CARE logo: a shield with a scan frame and a leaf | Showcase page or phone screen |  |  |
| 202 | file.eyebrow | ١ • الملف الطبي | 1 • Medical file | Showcase explanation page: eyebrow of the "file" step |  |  |
| 203 | file.chip | الملف | File | Showcase explanation page: chip of the "file" step |  |  |
| 204 | file.title | ابدأ بالشخص، لا بالجهاز | Start with the person, not the device | Showcase explanation page: title of the "file" step |  |  |
| 205 | file.body | يبدأ درعة كير بملف طبي تسجّل فيه حالتك: نقص إنزيم G6PD والحساسية الغذائية. لا يفحص التطبيق إلا ما سجّلته. | DIRAA CARE starts with a medical file where you record your condition: G6PD deficiency and food allergies. The app checks only what you recorded. | Showcase explanation page: body of the "file" step |  |  |
| 206 | file.say | ما تسجله هنا هو ما تفحصه القواعد لاحقًا، ولا شيء غيره. | What you record here is what the rules check later, nothing else. | Showcase explanation page: say of the "file" step |  |  |
| 207 | file.card1.label | G6PD أولًا | G6PD first | Showcase explanation page: card1 of the "file" step |  |  |
| 208 | file.card1.text | تُسجَّل حالة G6PD في أول القائمة. | G6PD status comes first in the list. | Showcase explanation page: card1 of the "file" step |  |  |
| 209 | file.card2.label | على جهازك فقط | On your device only | Showcase explanation page: card2 of the "file" step |  |  |
| 210 | file.card2.text | يُحفظ الملف في هذا المتصفح ولا يُرسل إلى أي خادم. | The file is kept in this browser and sent to no server. | Showcase explanation page: card2 of the "file" step |  |  |
| 211 | file.card3.label | محاكاة | Simulation | Showcase explanation page: card3 of the "file" step |  |  |
| 212 | file.card3.text | التسجيل هنا محاكاة: لا حساب ولا كلمة مرور. | Registration here is a simulation: no account, no password. | Showcase explanation page: card3 of the "file" step |  |  |
| 213 | food.eyebrow | ٢ • فحص منتج | 2 • Scan a product | Showcase explanation page: eyebrow of the "food" step |  |  |
| 214 | food.chip | فحص منتج | Product | Showcase explanation page: chip of the "food" step |  |  |
| 215 | food.title | صورة واحدة لقائمة المكوّنات | One photo of the ingredient list | Showcase explanation page: title of the "food" step |  |  |
| 216 | food.body | في التطبيق الحقيقي تُصوَّر قائمة المكوّنات. في هذا العرض تختار منتجًا تجريبيًّا محفوظًا: لا تُقرأ صورة ولا يُستدعى أي نموذج. | In the real app you photograph the ingredient list. In this showcase you pick a saved demo product: no photo is read and no model is called. | Showcase explanation page: body of the "food" step |  |  |
| 217 | food.say | عندما لا نستطيع القراءة، نطلب صورة جديدة ولا نخمّن. | When we cannot read, we ask for a new photo and do not guess. | Showcase explanation page: say of the "food" step |  |  |
| 218 | food.card1.label | ثلاثة منتجات | Three products | Showcase explanation page: card1 of the "food" step |  |  |
| 219 | food.card1.text | واحد فيه تنبيه، وواحد غير مؤكد، وواحد لا شيء ملحوظ فيه. | One gives an Alert, one Uncertain, one Nothing found. | Showcase explanation page: card1 of the "food" step |  |  |
| 220 | food.card2.label | ملصقات عيّنة | Sample labels | Showcase explanation page: card2 of the "food" step |  |  |
| 221 | food.card2.text | هي ملصقات مولّدة للتجربة وليست منتجات حقيقية. | They are generated sample labels, not real products. | Showcase explanation page: card2 of the "food" step |  |  |
| 222 | food.card3.label | صورة غير واضحة | Unclear photo | Showcase explanation page: card3 of the "food" step |  |  |
| 223 | food.card3.text | إن تعذّرت القراءة نطلب إعادة التصوير بدل التخمين. | When reading fails we ask for a retake instead of guessing. | Showcase explanation page: card3 of the "food" step |  |  |
| 224 | how.eyebrow | ٣ • كيف يعمل | 3 • How it works | Showcase explanation page: eyebrow of the "how" step |  |  |
| 225 | how.chip | القراءة | Reading | Showcase explanation page: chip of the "how" step |  |  |
| 226 | how.title | صورة، قراءة، جدول قواعد، نتيجة | Photo, reading, rules table, result | Showcase explanation page: title of the "how" step |  |  |
| 227 | how.body | تُقرأ الصورة نصًّا بالعربية والإنجليزية، ثم يطابق محرك ثابت الكلمات مع جدول القواعد حسب ملفك. لكل قاعدة مصدر مسمّى ومستوى دليل وحالة مراجعة. | The photo is read as text in Arabic and English, then a fixed engine matches the words against the rules table for your file. Every rule has a named source, an evidence level and a review status. | Showcase explanation page: body of the "how" step |  |  |
| 228 | how.say | الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر. | AI reads, the documented rules decide. | Showcase explanation page: say of the "how" step |  |  |
| 229 | how.card1.label | ١ صورة | 1 Photo | Showcase explanation page: card1 of the "how" step |  |  |
| 230 | how.card1.text | تصوير قائمة المكوّنات. | Photographing the ingredient list. | Showcase explanation page: card1 of the "how" step |  |  |
| 231 | how.card2.label | ٢ قراءة | 2 Reading | Showcase explanation page: card2 of the "how" step |  |  |
| 232 | how.card2.text | يحوّل الذكاء الاصطناعي الصورة إلى نص فقط. | The AI turns the photo into text only. | Showcase explanation page: card2 of the "how" step |  |  |
| 233 | how.card3.label | ٣ قواعد | 3 Rules | Showcase explanation page: card3 of the "how" step |  |  |
| 234 | how.card3.text | جدول ثابت هو الذي يقرر: تنبيه أو غير مؤكد أو لا شيء ملحوظ. | A fixed table decides: Alert, Uncertain or Nothing found. | Showcase explanation page: card3 of the "how" step |  |  |
| 235 | result.eyebrow | ٤ • النتيجة | 4 • The result | Showcase explanation page: eyebrow of the "result" step |  |  |
| 236 | result.chip | النتيجة | Result | Showcase explanation page: chip of the "result" step |  |  |
| 237 | result.title | ثلاث نتائج بأشكال مختلفة | Three results with different shapes | Showcase explanation page: title of the "result" step |  |  |
| 238 | result.body | لكل نتيجة شكلها واسمها ونصها، فاللون وحده لا يحمل المعنى. السبب ومستوى الدليل والمصدر تأتي من حقول القاعدة نفسها، لا من النموذج. | Each result has its own shape, name and text, so colour alone never carries the meaning. The reason, evidence level and source come from the rule fields, not from the model. | Showcase explanation page: body of the "result" step |  |  |
| 239 | result.say | كل نتيجة تُظهر مصدرها ومستوى دليلها. | Every result shows its source and its evidence level. | Showcase explanation page: say of the "result" step |  |  |
| 240 | result.card1.label | تنبيه | Alert | Showcase explanation page: card1 of the "result" step |  |  |
| 241 | result.card1.text | وُجد مكوّن مرتبط بحالة سجّلتها. | An ingredient linked to a condition you recorded was found. | Showcase explanation page: card1 of the "result" step |  |  |
| 242 | result.card2.label | غير مؤكد | Uncertain | Showcase explanation page: card2 of the "result" step |  |  |
| 243 | result.card2.text | الصياغة على الملصق غير محددة، أو الدليل محدود. | The wording on the label is not specific, or the evidence is limited. | Showcase explanation page: card2 of the "result" step |  |  |
| 244 | result.card3.label | لا شيء ملحوظ | Nothing found | Showcase explanation page: card3 of the "result" step |  |  |
| 245 | result.card3.text | لا يعني ذلك أن المنتج مناسب: هذا ليس ضمانًا. | This does not mean the product is suitable: it is not a guarantee. | Showcase explanation page: card3 of the "result" step |  |  |
| 246 | double.eyebrow | ٥ • القراءة المزدوجة | 5 • The double read | Showcase explanation page: eyebrow of the "double" step |  |  |
| 247 | double.chip | قراءتان | Double read | Showcase explanation page: chip of the "double" step |  |  |
| 248 | double.title | لا يظهر «لا شيء ملحوظ» إلا إذا اتفقت قراءتان منفصلتان | Nothing found appears only if two separate reads agree | Showcase explanation page: title of the "double" step |  |  |
| 249 | double.body | قد تفوّت قراءة واحدة كلمة مهمة. لذلك تُقرأ الصورة مرتين، وإن اختلفت القراءتان أو غابت الثانية نطلب صورة جديدة بدل أن نخمّن. | One read can miss an important word. So the photo is read twice, and if the two reads differ or the second is missing we ask for a new photo instead of guessing. | Showcase explanation page: body of the "double" step |  |  |
| 250 | double.say | القراءة الثانية لا تُلغي أي تنبيه، بل قد تضيفه فقط. | The second read never removes an alert, it can only add one. | Showcase explanation page: say of the "double" step |  |  |
| 251 | double.card1.label | أي تنبيه يكفي | Any alert is enough | Showcase explanation page: card1 of the "double" step |  |  |
| 252 | double.card1.text | إن وجدت إحدى القراءتين تنبيهًا ظهر التنبيه. | If either read finds an alert, the alert is shown. | Showcase explanation page: card1 of the "double" step |  |  |
| 253 | double.card2.label | اختلاف يعني إعادة | A difference means retake | Showcase explanation page: card2 of the "double" step |  |  |
| 254 | double.card2.text | إن اختلف النصان كثيرًا نطلب إعادة التصوير. | If the two texts differ a lot we ask for a retake. | Showcase explanation page: card2 of the "double" step |  |  |
| 255 | double.card3.label | العرض محفوظ | The demo is saved | Showcase explanation page: card3 of the "double" step |  |  |
| 256 | double.card3.text | القراءتان هنا محفوظتان مسبقًا من ملصق عيّنة. | The two reads here were saved earlier from a sample label. | Showcase explanation page: card3 of the "double" step |  |  |
| 257 | medicine.eyebrow | ٦ • فحص دواء | 6 • Scan a medicine | Showcase explanation page: eyebrow of the "medicine" step |  |  |
| 258 | medicine.chip | فحص دواء | Medicine | Showcase explanation page: chip of the "medicine" step |  |  |
| 259 | medicine.title | اسم الدواء والمادة الفعالة فقط | Only the medicine name and active ingredient | Showcase explanation page: title of the "medicine" step |  |  |
| 260 | medicine.body | يقرأ النظام اسم الدواء والمادة الفعالة، ولا يعلّق على ملاءمته. هناك ثلاث جمل ممكنة فقط، ولا تقول أي منها إن الدواء مسموح. | The system reads the medicine name and the active ingredient and never comments on suitability. Only three sentences are possible, and none of them says a medicine is allowed. | Showcase explanation page: body of the "medicine" step |  |  |
| 261 | medicine.say | لا تقول النتيجة أبدًا إن دواءً مسموح أو جائز. | The result never says a medicine is allowed or fine. | Showcase explanation page: say of the "medicine" step |  |  |
| 262 | medicine.card1.label | مصدر قلق معروف | Known concern | Showcase explanation page: card1 of the "medicine" step |  |  |
| 263 | medicine.card1.text | قاعدة تطابق ملفك: اسأل الصيدلي أو الطبيب. | A rule matches your file: ask a pharmacist or doctor. | Showcase explanation page: card1 of the "medicine" step |  |  |
| 264 | medicine.card2.label | لم تتم المطابقة | Not matched | Showcase explanation page: card2 of the "medicine" step |  |  |
| 265 | medicine.card2.text | المادة غير موجودة في جدول القواعد. | The ingredient is not in the rules table. | Showcase explanation page: card2 of the "medicine" step |  |  |
| 266 | medicine.card3.label | لا قلق في قواعدنا | No concern in our rules | Showcase explanation page: card3 of the "medicine" step |  |  |
| 267 | medicine.card3.text | يحتاج قراءتين متفقتين وقاعدة بلا قلق؛ وهذا ليس موافقة. لا يظهر مع بيانات اليوم. | Needs two agreeing reads and a rule with no concern; this is not approval. It cannot appear with today's data. | Showcase explanation page: card3 of the "medicine" step |  |  |
| 268 | history.eyebrow | ٧ • سجل النتائج | 7 • Results history | Showcase explanation page: eyebrow of the "history" step |  |  |
| 269 | history.chip | السجل | History | Showcase explanation page: chip of the "history" step |  |  |
| 270 | history.title | نتائج هذه الجلسة | Results of this session | Showcase explanation page: title of the "history" step |  |  |
| 271 | history.body | تبقى نتائجك في ذاكرة هذه الصفحة فقط، وتُمحى عند إغلاقها. | Your results stay in the memory of this page only and disappear when you close it. | Showcase explanation page: body of the "history" step |  |  |
| 272 | history.say | لا شيء من هذا يغادر هذه الصفحة. | Nothing here leaves this page. | Showcase explanation page: say of the "history" step |  |  |
| 273 | history.card1.label | للجلسة فقط | This session only | Showcase explanation page: card1 of the "history" step |  |  |
| 274 | history.card1.text | لا يُحفظ السجل على الجهاز ولا يُرسل. | The history is not saved on the device and not sent. | Showcase explanation page: card1 of the "history" step |  |  |
| 275 | history.card2.label | نتائج محفوظة | Saved results | Showcase explanation page: card2 of the "history" step |  |  |
| 276 | history.card2.text | كل سطر موسوم بأنه نتيجة محفوظة. | Every line is marked as a saved result. | Showcase explanation page: card2 of the "history" step |  |  |
| 277 | history.card3.label | بلا حساب | No account | Showcase explanation page: card3 of the "history" step |  |  |
| 278 | history.card3.text | لا يوجد حساب ولا مزامنة. | There is no account and no sync. | Showcase explanation page: card3 of the "history" step |  |  |
| 279 | limits.eyebrow | ٨ • الحدود والتنبيهات | 8 • Limits and cautions | Showcase explanation page: eyebrow of the "limits" step |  |  |
| 280 | limits.chip | الحدود | Limits | Showcase explanation page: chip of the "limits" step |  |  |
| 281 | limits.title | اعرف حدود هذا النموذج | Know the limits of this prototype | Showcase explanation page: title of the "limits" step |  |  |
| 282 | limits.body | قواعدنا مسودة وتنتظر مراجعة مختص، والنتيجة ليست ضمانًا ولا نصيحة طبية. اسأل طبيبك أو الصيدلي دائمًا. | Our rules are drafts waiting for a specialist; a result is not a guarantee or medical advice. Always ask your doctor or pharmacist. | Showcase explanation page: body of the "limits" step |  |  |
| 283 | limits.say | هذا النموذج يعرض الفكرة، ولا يحل محل الطبيب. | This prototype shows the idea; it does not replace a doctor. | Showcase explanation page: say of the "limits" step |  |  |
| 284 | limits.card1.label | قواعد مسودة | Draft rules | Showcase explanation page: card1 of the "limits" step |  |  |
| 285 | limits.card1.text | لم يراجعها مختص بعد. | No specialist has reviewed them yet. | Showcase explanation page: card1 of the "limits" step |  |  |
| 286 | limits.card2.label | ليست ضمانًا | Not a guarantee | Showcase explanation page: card2 of the "limits" step |  |  |
| 287 | limits.card2.text | «لا شيء ملحوظ» لا يعني خلو المنتج مما يضر. | "Nothing found" does not mean the product is free of harm. | Showcase explanation page: card2 of the "limits" step |  |  |
| 288 | limits.card3.label | اسأل مختصًا | Ask a specialist | Showcase explanation page: card3 of the "limits" step |  |  |
| 289 | limits.card3.text | الطبيب أو الصيدلي هو المرجع. | The doctor or pharmacist is the reference. | Showcase explanation page: card3 of the "limits" step |  |  |

## Rules (data/rules.json): g6pd-fava

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 290 | explanation_ar | تقول MedlinePlus Genetics (ترجمة أولية بانتظار مراجعة ناطق أصلي): «قد يحدث فقر الدم الانحلالي أيضًا بعد تناول الفول العريض أو استنشاق غبار طلع نباتات الفول (وهو تفاعل يُسمّى الفوال).» | MedlinePlus Genetics says: “Hemolytic anemia can also occur after eating fava beans or inhaling pollen from fava plants (a reaction called favism).” | Result card: reason text |  |  |
| 291 | variant (Uncertain if followed by an unknown word) | فول | fava / broad bean (also the general word for beans) | Matching: Arabic wording that triggers this rule |  |  |
| 292 | variant | فول عريض | broad bean | Matching: Arabic wording that triggers this rule |  |  |
| 293 | variant | باقلاء | broad bean (fava) | Matching: Arabic wording that triggers this rule |  |  |
| 294 | exclusion | فول سوداني | peanut (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 295 | exclusion | فول الصويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 296 | exclusion | فول صويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |

## Rules (data/rules.json): g6pd-legume-unspecified

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 297 | uncertain_reason_ar | لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول. | The label doesn't say which legume this is, so we can't tell whether it contains fava. | Result card: reason text for Uncertain |  |  |
| 298 | variant | دقيق البقوليات | legume flour | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): g6pd-chickpea

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 299 | explanation_ar | تنصح بعض الإرشادات المحلية بالحذر من الحمص لدى المصابين بنقص إنزيم G6PD، لكن الأدلة محدودة أو متضاربة. | Some local advice suggests caution with chickpeas for G6PD deficiency, but the evidence is limited or conflicting. | Result card: reason text |  |  |
| 300 | variant | حمص | chickpea | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-milk

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 301 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحليب ومنتجاته (بما في ذلك اللاكتوز)». | EU Regulation (EU) No 1169/2011, Annex II lists “Milk and products thereof (including lactose)” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 302 | variant | حليب | milk | Matching: Arabic wording that triggers this rule |  |  |
| 303 | variant | لاكتوز | lactose | Matching: Arabic wording that triggers this rule |  |  |
| 304 | variant | مصل اللبن | whey | Matching: Arabic wording that triggers this rule |  |  |
| 305 | variant | كازين | casein | Matching: Arabic wording that triggers this rule |  |  |
| 306 | variant | كازينات | caseinate | Matching: Arabic wording that triggers this rule |  |  |
| 307 | variant | زبدة | butter | Matching: Arabic wording that triggers this rule |  |  |
| 308 | variant | كريمة | cream | Matching: Arabic wording that triggers this rule |  |  |
| 309 | variant | قشدة | cream (clotted / dairy cream) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-egg

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 310 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «البيض ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Eggs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 311 | variant | بيض | egg | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-peanut

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 312 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الفول السوداني ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Peanuts and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 313 | variant | فول سوداني | peanut (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-tree_nuts

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 314 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «المكسرات، وهي: اللوز والبندق والجوز والكاجو والبيكان وجوز البرازيل والفستق الحلبي والمكاديميا، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Nuts, namely: almonds (Amygdalus communis L.), hazelnuts (Corylus avellana), walnuts (Juglans regia), cashews (Anacardium occidentale), pecan nuts (Carya illinoinensis (Wangenh.) K. Koch), Brazil nuts (Bertholletia excelsa), pistachio nuts (Pistacia vera), macadamia or Queensland nuts (Macadamia ternifolia), and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 315 | variant | مكسرات | nuts | Matching: Arabic wording that triggers this rule |  |  |
| 316 | variant | لوز | almond | Matching: Arabic wording that triggers this rule |  |  |
| 317 | variant | بندق | hazelnut | Matching: Arabic wording that triggers this rule |  |  |
| 318 | variant | كاجو | cashew | Matching: Arabic wording that triggers this rule |  |  |
| 319 | variant | بيكان | pecan | Matching: Arabic wording that triggers this rule |  |  |
| 320 | variant | جوز البرازيل | Brazil nut | Matching: Arabic wording that triggers this rule |  |  |
| 321 | variant | فستق حلبي | pistachio | Matching: Arabic wording that triggers this rule |  |  |
| 322 | variant | مكاديميا | macadamia | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-wheat

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 323 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحبوب المحتوية على الغلوتين، وهي: القمح والجاودار والشعير والشوفان والسبلت والكاموت أو سلالاتها الهجينة، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Cereals containing gluten, namely: wheat, rye, barley, oats, spelt, kamut or their hybridised strains, and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 324 | variant | قمح | wheat | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-soy

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 325 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «فول الصويا ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Soybeans and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 326 | variant | فول الصويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 327 | variant | فول صويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 328 | variant | صويا | soy | Matching: Arabic wording that triggers this rule |  |  |
| 329 | variant | ليسيثين الصويا | soy lecithin | Matching: Arabic wording that triggers this rule |  |  |
| 330 | variant | ليسيتين الصويا | soy lecithin (alternative spelling) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-fish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 331 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «السمك ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Fish and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 332 | variant | سمك | fish | Matching: Arabic wording that triggers this rule |  |  |
| 333 | variant | أسماك | fish (plural) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-shellfish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 334 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «القشريات ومنتجاتها؛ الرخويات ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Crustaceans and products thereof; Molluscs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 335 | variant | قشريات | crustaceans | Matching: Arabic wording that triggers this rule |  |  |
| 336 | variant | رخويات | molluscs | Matching: Arabic wording that triggers this rule |  |  |
| 337 | variant | روبيان | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 338 | variant | جمبري | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 339 | variant | سلطعون | crab | Matching: Arabic wording that triggers this rule |  |  |
| 340 | variant | كركند | lobster / crayfish | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-sesame

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 341 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «بذور السمسم ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Sesame seeds and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 342 | variant | سمسم | sesame | Matching: Arabic wording that triggers this rule |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-dapsone

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 343 | active_ingredient_ar | دابسون | dapsone | Not shown yet (the matched wording is shown instead) |  |  |
| 344 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «دابسون وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “dapsone and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 345 | name | دابسون | dapsone | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-methylene-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 346 | active_ingredient_ar | أزرق الميثيلين | methylene blue | Not shown yet (the matched wording is shown instead) |  |  |
| 347 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق الميثيلين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “methylene blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 348 | name | أزرق الميثيلين | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |
| 349 | name | ميثيلين بلو | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-nitrofurantoin

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 350 | active_ingredient_ar | نيتروفورانتوين | nitrofurantoin | Not shown yet (the matched wording is shown instead) |  |  |
| 351 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «نيتروفورانتوين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “nitrofurantoin and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 352 | name | نيتروفورانتوين | nitrofurantoin | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-pegloticase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 353 | active_ingredient_ar | بيغلوتيكاز | pegloticase | Not shown yet (the matched wording is shown instead) |  |  |
| 354 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بيغلوتيكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “pegloticase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 355 | name | بيغلوتيكاز | pegloticase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-primaquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 356 | active_ingredient_ar | بريماكين | primaquine | Not shown yet (the matched wording is shown instead) |  |  |
| 357 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بريماكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “primaquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 358 | name | بريماكين | primaquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-rasburicase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 359 | active_ingredient_ar | راسبوريكاز | rasburicase | Not shown yet (the matched wording is shown instead) |  |  |
| 360 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «راسبوريكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “rasburicase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 361 | name | راسبوريكاز | rasburicase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-tafenoquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 362 | active_ingredient_ar | تافينوكين | tafenoquine | Not shown yet (the matched wording is shown instead) |  |  |
| 363 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «تافينوكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “tafenoquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 364 | name | تافينوكين | tafenoquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-toluidine-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 365 | active_ingredient_ar | أزرق التولويدين | toluidine blue | Not shown yet (the matched wording is shown instead) |  |  |
| 366 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق التولويدين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “toluidine blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 367 | name | أزرق التولويدين | toluidine blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Matching lists (src/engine/normalize.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 368 | may-contain marker | قد يحتوي | may contain | Matching: starts the "may contain" part of a label |  |  |
| 369 | may-contain marker | قد تحتوي | may contain (feminine form) | Matching: starts the "may contain" part of a label |  |  |
| 370 | may-contain marker | اثار من | traces of | Matching: starts the "may contain" part of a label |  |  |
| 371 | heading word | المكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 372 | heading word | مكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 373 | prefix | وبال | and + with + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 374 | prefix | وال | and + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 375 | prefix | بال | with/in + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 376 | prefix | لل | for + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 377 | prefix | ال | the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 378 | prefix | و | and | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 379 | prefix | ب | with / in | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 380 | prefix | ل | for / to | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |

## Forbidden-word list (src/engine/safetyWords.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 381 | forbidden word | امن | safe / secure | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 382 | forbidden word | امنه | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 383 | forbidden word | امنة | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 384 | forbidden word | امنين | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 385 | forbidden word | امنون | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 386 | forbidden word | مامون | trusted / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 387 | forbidden word | مامونه | trusted / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 388 | forbidden word | امان | safety / security | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 389 | forbidden word | سالم | sound / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 390 | forbidden word | سالمه | sound / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 391 | forbidden word | سليم | sound / healthy | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |

Total: 391 Arabic strings.
