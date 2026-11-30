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
| 39 | uncertainHeadlineGeneric | قد يحتوي هذا المنتج على شيء ذي صلة بملفك. | This may contain something relevant to your profile. | Result screens |  |  |
| 40 | medicine.concernHeadline | مصدر قلق معروف، اسأل الصيدلي أو الطبيب | Known concern, ask a pharmacist or doctor | Result screens |  |  |
| 41 | medicine.noMatchHeadline | لم نتمكن من مطابقة هذا الدواء مع قواعدنا. اسأل الصيدلي أو الطبيب. | We could not match this medicine to our rules. Ask a pharmacist or doctor. | Result screens |  |  |
| 42 | medicine.noConcernHeadline | لم نجد ما يثير القلق في قواعدنا؛ هذا ليس موافقة | No concern found in our rules; this is not approval | Result screens |  |  |
| 43 | medicine.notApproval | هذا ليس موافقة على تناول هذا الدواء. اسأل الصيدلي أو الطبيب. | This is not approval to take this medicine. Ask a pharmacist or doctor. | Result screens |  |  |
| 44 | medicine.resultLabel.known_concern | مصدر قلق معروف | Known concern | Result screens |  |  |
| 45 | medicine.resultLabel.no_match | لم تتم المطابقة | Not matched | Result screens |  |  |
| 46 | medicine.resultLabel.no_concern_found | لا يوجد ما يثير القلق | No concern found | Result screens |  |  |
| 47 | medicine.scope | بناءً على اسم الدواء والمادة الفعالة اللذين أمكن قراءتهما. | Based on the medicine name and active ingredient we could read. | Result screens |  |  |

## Interface strings (src/i18n/uiStrings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 48 | appName | DIRAA CARE | DIRAA CARE | Every screen: app name (not translated) |  |  |
| 49 | tagline | صوّر ملصق المنتج واحصل على إجابة واضحة ومدعومة بمصدر. | Photograph a food label. Get a clear, sourced answer. | Welcome |  |  |
| 50 | langToggleLabel | اللغة | Language | Language button: accessible name (screen readers) |  |  |
| 51 | langOther | English | العربية | Language button: shows the other language |  |  |
| 52 | welcomeTitle | ما الذي نبحث عنه؟ | What should we look for? | Welcome: heading |  |  |
| 53 | welcomeBody | اختر ملفك مرة واحدة. يبقى على هذا الهاتف. | Pick a profile once. It stays on this phone. | Welcome: sentence under the heading |  |  |
| 54 | profileLegend | الملف | Profile | Welcome: hidden group label (screen readers) |  |  |
| 55 | profileG6pd | نقص إنزيم G6PD | G6PD deficiency | Welcome: profile option |  |  |
| 56 | profileG6pdHint | يفحص ملصقات الأغذية بحثًا عن مكوّنات مرتبطة بنقص G6PD. | Checks food labels for ingredients linked to G6PD. | Welcome: profile option description |  |  |
| 57 | profileAllergies | الحساسية الغذائية | Food allergies | Welcome: profile option (disabled, later) |  |  |
| 58 | profileMedicines | الأدوية | Medicines | Welcome: profile option (disabled, later) |  |  |
| 59 | comingLater | قريبًا | Coming later | Welcome: tag on disabled options |  |  |
| 60 | allergenNames.milk | الحليب | Milk | App screens |  |  |
| 61 | allergenNames.egg | البيض | Egg | App screens |  |  |
| 62 | allergenNames.peanut | الفول السوداني | Peanut | App screens |  |  |
| 63 | allergenNames.tree_nuts | المكسرات | Tree nuts | App screens |  |  |
| 64 | allergenNames.wheat | القمح | Wheat | App screens |  |  |
| 65 | allergenNames.soy | الصويا | Soy | App screens |  |  |
| 66 | allergenNames.fish | السمك | Fish | App screens |  |  |
| 67 | allergenNames.shellfish | المحاريات والقشريات | Shellfish | App screens |  |  |
| 68 | allergenNames.sesame | السمسم | Sesame | App screens |  |  |
| 69 | allergensLegend | الحساسية الغذائية | Food allergies | App screens |  |  |
| 70 | allergensHint | اختر ما ينطبق عليك. نفحص ما تختاره فقط. | Tick the ones that apply. We only check what you tick. | App screens |  |  |
| 71 | profileNeedOne | اختر واحدًا على الأقل: نقص إنزيم G6PD أو حساسية غذائية. | Pick at least one: G6PD deficiency or a food allergy. | App screens |  |  |
| 72 | scanMedicine | افحص دواءً | Check a medicine | App screens |  |  |
| 73 | scanMedicineHint | صوّر اسم الدواء والمادة الفعالة على العلبة أو النشرة. | Photograph the name and active ingredient on the box or leaflet. | App screens |  |  |
| 74 | medicineScanTitle | افحص دواءً | Check a medicine | App screens |  |  |
| 75 | medicineConfirmTitle | هل هذا ما هو مكتوب على العبوة؟ | Is this what the pack says? | App screens |  |  |
| 76 | medicineConfirmBody | هذا هو النص الذي قرأناه. قارنه بالعبوة قبل أن نراجع قواعدنا. | This is the text we read. Check it against the pack before we look at our rules. | App screens |  |  |
| 77 | medicineConfirmYes | نعم، افحص قواعدنا | Yes, check our rules | App screens |  |  |
| 78 | medicineNoG6pd | يستخدم فحص الأدوية قواعد G6PD. أضف نقص إنزيم G6PD إلى ملفك لاستخدامه. | Medicine checks use the G6PD rules. Add G6PD deficiency to your profile to use them. | App screens |  |  |
| 79 | continue | متابعة | Continue | Welcome: button |  |  |
| 80 | scanTitle | افحص قائمة المكوّنات | Scan an ingredient list | Scan: heading |  |  |
| 81 | scanInstruction | صوّر قائمة المكوّنات على العبوة. | Photograph the ingredient list on the pack. | Scan: instruction |  |  |
| 82 | takePhoto | التقاط صورة | Take photo | Scan: camera button |  |  |
| 83 | uploadPhoto | رفع صورة | Upload a photo | Scan: upload button |  |  |
| 84 | scanTips[1] | اجعل قائمة المكوّنات تملأ الإطار. | Fill the frame with the ingredient list. | Scan: tips list |  |  |
| 85 | scanTips[2] | ثبّت الهاتف وتجنب الانعكاس. | Hold steady and avoid glare. | Scan: tips list |  |  |
| 86 | scanTips[3] | الإضاءة الجيدة تساعد. | Good light helps. | Scan: tips list |  |  |
| 87 | changeProfile | تغيير الملف | Change profile | Scan: link-style button |  |  |
| 88 | readingTitle | جارٍ قراءة الملصق… | Reading the label… | Reading screen: heading |  |  |
| 89 | readingHint | يستغرق ذلك عادةً بضع ثوانٍ. | This usually takes a few seconds. | Reading screen: sentence |  |  |
| 90 | cancel | إلغاء | Cancel | Reading screen: button |  |  |
| 91 | scanAnother | فحص منتج آخر | Scan another product | Result and Error: button |  |  |
| 92 | showWhatWeRead | عرض ما قرأناه | Show what we read | Result: button that shows the text read from the photo |  |  |
| 93 | hideWhatWeRead | إخفاء ما قرأناه | Hide what we read | Result: button that hides it |  |  |
| 94 | whatWeReadNote | النص المقروء من صورتك (قد يحتوي على أخطاء): | Text read from your photo (it can contain mistakes): | Result: sentence above the text read from the photo |  |  |
| 95 | retakePhoto | إعادة التقاط الصورة | Retake photo | Retake: camera button |  |  |
| 96 | uploadDifferent | رفع صورة أخرى | Upload a different photo | Retake: upload button |  |  |
| 97 | errorHeadline | حدث خطأ ما. | Something went wrong. | Error screen: heading |  |  |
| 98 | errorBody | لم نتمكن من إنهاء قراءة هذه الصورة. تحقق من اتصالك وحاول مرة أخرى. | We couldn’t finish reading this photo. Check your connection and try again. | Error screen: general message |  |  |
| 99 | errorRateLimited | عدد كبير من الفحوصات في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى. | Too many scans in a short time. Please wait a minute and try again. | Error screen: too many scans |  |  |
| 100 | errorTooLarge | هذه الصورة كبيرة جدًا. جرّب صورة أصغر. | This photo is too large. Try a smaller one. | Error screen: photo too large |  |  |
| 101 | errorBadType | هذا الملف ليس صورة مدعومة. استخدم صورة JPEG أو PNG أو WebP. | This file is not a supported photo. Use a JPEG, PNG or WebP image. | Error screen: unsupported file |  |  |
| 102 | errorConfig | قراءة الملصقات لم تُعدّ بعد. | Label reading is not set up yet. | Error screen: label reading not set up |  |  |
| 103 | tryAgain | حاول مرة أخرى | Try again | Error screen: button |  |  |
| 104 | offlineBanner | أنت غير متصل. الفحص يحتاج إلى اتصال. | You’re offline. Scanning needs a connection. | All screens: banner when offline |  |  |
| 105 | offlineScanNote | اتصل بالإنترنت لفحص ملصق. | Connect to the internet to scan a label. | Scan: note when offline |  |  |
| 106 | feedbackPlaceholder | عنصر مؤقت للمرحلة 4: زر الملاحظات الاختياري | Phase 4 placeholder: optional feedback button | Not shown (Phase 4 placeholder) |  |  |
| 107 | footerInfoOnly | للمعلومات فقط. ليس نصيحة طبية. | Information only. Not medical advice. | Bottom of every screen |  |  |
| 108 | about | حول التطبيق | About | Header button on every screen |  |  |
| 109 | back | رجوع | Back | About and demo list: button |  |  |
| 110 | tryDemo | جرّب منتجًا تجريبيًا | Try a demo product | Scan: demo row button |  |  |
| 111 | tryDemoHint | أمثلة محفوظة تعمل بدون إنترنت. | Saved examples. They work without internet. | Scan: demo row sentence |  |  |
| 112 | demoTitle | منتجات تجريبية | Demo products | Demo list: heading |  |  |
| 113 | demoIntro | هذه أمثلة محفوظة. تعمل بدون اتصال وتستخدم القواعد نفسها المستخدمة في الفحص الفعلي. | These are saved examples. They work without internet and use the same rules as a real scan. | Demo list: sentence |  |  |
| 114 | demoProduct | منتج تجريبي | Demo product | Demo list: button text (followed by a number) |  |  |
| 115 | useDemoInstead | استخدم مثالًا تجريبيًا بدلًا من ذلك | Use a demo example instead | Error and Retake screens: button |  |  |

## Rules (data/rules.json): g6pd-fava

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 116 | explanation_ar | تقول MedlinePlus Genetics (ترجمة أولية بانتظار مراجعة ناطق أصلي): «قد يحدث فقر الدم الانحلالي أيضًا بعد تناول الفول العريض أو استنشاق غبار طلع نباتات الفول (وهو تفاعل يُسمّى الفوال).» | MedlinePlus Genetics says: “Hemolytic anemia can also occur after eating fava beans or inhaling pollen from fava plants (a reaction called favism).” | Result card: reason text |  |  |
| 117 | variant (Uncertain if followed by an unknown word) | فول | fava / broad bean (also the general word for beans) | Matching: Arabic wording that triggers this rule |  |  |
| 118 | variant | فول عريض | broad bean | Matching: Arabic wording that triggers this rule |  |  |
| 119 | variant | باقلاء | broad bean (fava) | Matching: Arabic wording that triggers this rule |  |  |
| 120 | exclusion | فول سوداني | peanut (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 121 | exclusion | فول الصويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 122 | exclusion | فول صويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |

## Rules (data/rules.json): g6pd-legume-unspecified

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 123 | uncertain_reason_ar | لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول. | The label doesn't say which legume this is, so we can't tell whether it contains fava. | Result card: reason text for Uncertain |  |  |
| 124 | variant | دقيق البقوليات | legume flour | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): g6pd-chickpea

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 125 | explanation_ar | تنصح بعض الإرشادات المحلية بالحذر من الحمص لدى المصابين بنقص إنزيم G6PD، لكن الأدلة محدودة أو متضاربة. | Some local advice suggests caution with chickpeas for G6PD deficiency, but the evidence is limited or conflicting. | Result card: reason text |  |  |
| 126 | variant | حمص | chickpea | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-milk

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 127 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحليب ومنتجاته (بما في ذلك اللاكتوز)». | EU Regulation (EU) No 1169/2011, Annex II lists “Milk and products thereof (including lactose)” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 128 | variant | حليب | milk | Matching: Arabic wording that triggers this rule |  |  |
| 129 | variant | لاكتوز | lactose | Matching: Arabic wording that triggers this rule |  |  |
| 130 | variant | مصل اللبن | whey | Matching: Arabic wording that triggers this rule |  |  |
| 131 | variant | كازين | casein | Matching: Arabic wording that triggers this rule |  |  |
| 132 | variant | كازينات | caseinate | Matching: Arabic wording that triggers this rule |  |  |
| 133 | variant | زبدة | butter | Matching: Arabic wording that triggers this rule |  |  |
| 134 | variant | كريمة | cream | Matching: Arabic wording that triggers this rule |  |  |
| 135 | variant | قشدة | cream (clotted / dairy cream) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-egg

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 136 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «البيض ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Eggs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 137 | variant | بيض | egg | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-peanut

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 138 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الفول السوداني ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Peanuts and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 139 | variant | فول سوداني | peanut (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-tree_nuts

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 140 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «المكسرات، وهي: اللوز والبندق والجوز والكاجو والبيكان وجوز البرازيل والفستق الحلبي والمكاديميا، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Nuts, namely: almonds (Amygdalus communis L.), hazelnuts (Corylus avellana), walnuts (Juglans regia), cashews (Anacardium occidentale), pecan nuts (Carya illinoinensis (Wangenh.) K. Koch), Brazil nuts (Bertholletia excelsa), pistachio nuts (Pistacia vera), macadamia or Queensland nuts (Macadamia ternifolia), and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 141 | variant | مكسرات | nuts | Matching: Arabic wording that triggers this rule |  |  |
| 142 | variant | لوز | almond | Matching: Arabic wording that triggers this rule |  |  |
| 143 | variant | بندق | hazelnut | Matching: Arabic wording that triggers this rule |  |  |
| 144 | variant | كاجو | cashew | Matching: Arabic wording that triggers this rule |  |  |
| 145 | variant | بيكان | pecan | Matching: Arabic wording that triggers this rule |  |  |
| 146 | variant | جوز البرازيل | Brazil nut | Matching: Arabic wording that triggers this rule |  |  |
| 147 | variant | فستق حلبي | pistachio | Matching: Arabic wording that triggers this rule |  |  |
| 148 | variant | مكاديميا | macadamia | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-wheat

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 149 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحبوب المحتوية على الغلوتين، وهي: القمح والجاودار والشعير والشوفان والسبلت والكاموت أو سلالاتها الهجينة، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Cereals containing gluten, namely: wheat, rye, barley, oats, spelt, kamut or their hybridised strains, and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 150 | variant | قمح | wheat | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-soy

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 151 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «فول الصويا ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Soybeans and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 152 | variant | فول الصويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 153 | variant | فول صويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 154 | variant | صويا | soy | Matching: Arabic wording that triggers this rule |  |  |
| 155 | variant | ليسيثين الصويا | soy lecithin | Matching: Arabic wording that triggers this rule |  |  |
| 156 | variant | ليسيتين الصويا | soy lecithin (alternative spelling) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-fish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 157 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «السمك ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Fish and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 158 | variant | سمك | fish | Matching: Arabic wording that triggers this rule |  |  |
| 159 | variant | أسماك | fish (plural) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-shellfish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 160 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «القشريات ومنتجاتها؛ الرخويات ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Crustaceans and products thereof; Molluscs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 161 | variant | قشريات | crustaceans | Matching: Arabic wording that triggers this rule |  |  |
| 162 | variant | رخويات | molluscs | Matching: Arabic wording that triggers this rule |  |  |
| 163 | variant | روبيان | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 164 | variant | جمبري | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 165 | variant | سلطعون | crab | Matching: Arabic wording that triggers this rule |  |  |
| 166 | variant | كركند | lobster / crayfish | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-sesame

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 167 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «بذور السمسم ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Sesame seeds and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 168 | variant | سمسم | sesame | Matching: Arabic wording that triggers this rule |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-dapsone

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 169 | active_ingredient_ar | دابسون | dapsone | Not shown yet (the matched wording is shown instead) |  |  |
| 170 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «دابسون وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “dapsone and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 171 | name | دابسون | dapsone | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-methylene-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 172 | active_ingredient_ar | أزرق الميثيلين | methylene blue | Not shown yet (the matched wording is shown instead) |  |  |
| 173 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق الميثيلين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “methylene blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 174 | name | أزرق الميثيلين | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |
| 175 | name | ميثيلين بلو | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-nitrofurantoin

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 176 | active_ingredient_ar | نيتروفورانتوين | nitrofurantoin | Not shown yet (the matched wording is shown instead) |  |  |
| 177 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «نيتروفورانتوين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “nitrofurantoin and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 178 | name | نيتروفورانتوين | nitrofurantoin | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-pegloticase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 179 | active_ingredient_ar | بيغلوتيكاز | pegloticase | Not shown yet (the matched wording is shown instead) |  |  |
| 180 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بيغلوتيكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “pegloticase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 181 | name | بيغلوتيكاز | pegloticase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-primaquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 182 | active_ingredient_ar | بريماكين | primaquine | Not shown yet (the matched wording is shown instead) |  |  |
| 183 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بريماكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “primaquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 184 | name | بريماكين | primaquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-rasburicase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 185 | active_ingredient_ar | راسبوريكاز | rasburicase | Not shown yet (the matched wording is shown instead) |  |  |
| 186 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «راسبوريكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “rasburicase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 187 | name | راسبوريكاز | rasburicase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-tafenoquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 188 | active_ingredient_ar | تافينوكين | tafenoquine | Not shown yet (the matched wording is shown instead) |  |  |
| 189 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «تافينوكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “tafenoquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 190 | name | تافينوكين | tafenoquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-toluidine-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 191 | active_ingredient_ar | أزرق التولويدين | toluidine blue | Not shown yet (the matched wording is shown instead) |  |  |
| 192 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق التولويدين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “toluidine blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 193 | name | أزرق التولويدين | toluidine blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Matching lists (src/engine/normalize.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 194 | may-contain marker | قد يحتوي | may contain | Matching: starts the "may contain" part of a label |  |  |
| 195 | may-contain marker | قد تحتوي | may contain (feminine form) | Matching: starts the "may contain" part of a label |  |  |
| 196 | may-contain marker | اثار من | traces of | Matching: starts the "may contain" part of a label |  |  |
| 197 | heading word | المكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 198 | heading word | مكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 199 | prefix | وبال | and + with + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 200 | prefix | وال | and + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 201 | prefix | بال | with/in + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 202 | prefix | لل | for + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 203 | prefix | ال | the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 204 | prefix | و | and | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 205 | prefix | ب | with / in | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 206 | prefix | ل | for / to | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |

## Forbidden-word list (src/engine/safetyWords.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 207 | forbidden word | امن | safe / secure | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 208 | forbidden word | امنه | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 209 | forbidden word | امنة | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 210 | forbidden word | امنين | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 211 | forbidden word | امنون | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 212 | forbidden word | مامون | trusted / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 213 | forbidden word | مامونه | trusted / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 214 | forbidden word | امان | safety / security | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 215 | forbidden word | سالم | sound / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 216 | forbidden word | سالمه | sound / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 217 | forbidden word | سليم | sound / healthy | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |

Total: 217 Arabic strings.
