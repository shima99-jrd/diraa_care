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
| 52 | prototype.alertStatus | تنبيه صحي يستدعي الانتباه. | A health alert that needs your attention. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 53 | prototype.noMatchStatus | لم يتم العثور على تطابق ضمن القواعد المتاحة. | No match was found in the available rules. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 54 | prototype.unsureStatus | معلومات تحتاج إلى مراجعة. | Information that needs review. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 55 | prototype.noChecks | ملفك الصحي لا يتضمن حالة محددة، لذلك لم يُفحص شيء. | Your file has no specific condition, so nothing was checked. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 56 | prototype.disclaimer | نموذج تجريبي وليس تقييمًا طبيًا حقيقيًا. للمعلومات فقط: اسأل طبيبك أو الصيدلي. | Demo prototype, not a real medical assessment. Information only: ask a doctor or pharmacist. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 57 | prototype.purpose | يُستخدم الملف الصحي لتخصيص تحليل المنتجات فقط، ويبقى على هذا الجهاز. | The health file is used only to personalise product analysis, and it stays on this device. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 58 | prototype.emailNote | بيانات تجريبية: استخدم عنوانًا تجريبيًا مثل name@example.com. لا يُرسل ولا يُتحقق منه. | Demo data: use a sample address such as name@example.com. It is not sent or verified. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 59 | prototype.otherAllergyNote | لا تتوفر لدينا قواعد للحساسية التي كتبتها، لذلك لم تُفحص. | We have no rules for the allergy you typed, so it was not checked. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 60 | prototype.manualNote | هذه المكونات كتبتها بنفسك، ولم تُقرأ من صورة. | These ingredients were typed by you, not read from a photo. | Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note |  |  |
| 61 | uncertainHeadlineGeneric | قد يحتوي هذا المنتج على شيء ذي صلة بملفك. | This may contain something relevant to your profile. | Uncertain result for allergy-only profiles: headline |  |  |
| 62 | medicine.concernHeadline | مصدر قلق معروف، اسأل الصيدلي أو الطبيب | Known concern, ask a pharmacist or doctor | Medicine result: the three outcome sentences and labels |  |  |
| 63 | medicine.noMatchHeadline | لم نتمكن من مطابقة هذا الدواء مع قواعدنا. اسأل الصيدلي أو الطبيب. | We could not match this medicine to our rules. Ask a pharmacist or doctor. | Medicine result: the three outcome sentences and labels |  |  |
| 64 | medicine.noConcernHeadline | لم نجد ما يثير القلق في قواعدنا؛ هذا ليس موافقة | No concern found in our rules; this is not approval | Medicine result: the three outcome sentences and labels |  |  |
| 65 | medicine.notApproval | هذا ليس موافقة على تناول هذا الدواء. اسأل الصيدلي أو الطبيب. | This is not approval to take this medicine. Ask a pharmacist or doctor. | Medicine result: the three outcome sentences and labels |  |  |
| 66 | medicine.resultLabel.known_concern | مصدر قلق معروف | Known concern | Medicine result: the three outcome sentences and labels |  |  |
| 67 | medicine.resultLabel.no_match | لم تتم المطابقة | Not matched | Medicine result: the three outcome sentences and labels |  |  |
| 68 | medicine.resultLabel.no_concern_found | لا يوجد ما يثير القلق | No concern found | Medicine result: the three outcome sentences and labels |  |  |
| 69 | medicine.scope | بناءً على اسم الدواء والمادة الفعالة اللذين أمكن قراءتهما. | Based on the medicine name and active ingredient we could read. | Medicine result: the three outcome sentences and labels |  |  |

## Interface strings (src/i18n/uiStrings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 70 | appName | DIRAA CARE | DIRAA CARE | Every screen: app name (not translated) |  |  |
| 71 | tagline | صوّر ملصق المنتج واحصل على إجابة واضحة ومدعومة بمصدر. | Photograph a food label. Get a clear, sourced answer. | Welcome |  |  |
| 72 | langToggleLabel | اللغة | Language | Language button: accessible name (screen readers) |  |  |
| 73 | langOther | English | العربية | Language button: shows the other language |  |  |
| 74 | welcomeTitle | ما الذي نبحث عنه؟ | What should we look for? | Welcome: heading |  |  |
| 75 | welcomeBody | اختر ملفك مرة واحدة. يبقى على هذا الهاتف. | Pick a profile once. It stays on this phone. | Welcome: sentence under the heading |  |  |
| 76 | profileLegend | الملف | Profile | Welcome: hidden group label (screen readers) |  |  |
| 77 | profileG6pd | نقص إنزيم G6PD | G6PD deficiency | Welcome: profile option |  |  |
| 78 | profileG6pdHint | يفحص ملصقات الأغذية بحثًا عن مكوّنات مرتبطة بنقص G6PD. | Checks food labels for ingredients linked to G6PD. | Welcome: profile option description |  |  |
| 79 | profileAllergies | الحساسية الغذائية | Food allergies | Welcome: profile option (disabled, later) |  |  |
| 80 | profileMedicines | الأدوية | Medicines | Welcome: profile option (disabled, later) |  |  |
| 81 | comingLater | قريبًا | Coming later | Welcome: tag on disabled options |  |  |
| 82 | allergenNames.milk | الحليب | Milk | App screens |  |  |
| 83 | allergenNames.egg | البيض | Egg | App screens |  |  |
| 84 | allergenNames.peanut | الفول السوداني | Peanut | App screens |  |  |
| 85 | allergenNames.tree_nuts | المكسرات | Tree nuts | App screens |  |  |
| 86 | allergenNames.wheat | القمح | Wheat | App screens |  |  |
| 87 | allergenNames.soy | الصويا | Soy | App screens |  |  |
| 88 | allergenNames.fish | السمك | Fish | App screens |  |  |
| 89 | allergenNames.shellfish | المحاريات والقشريات | Shellfish | App screens |  |  |
| 90 | allergenNames.sesame | السمسم | Sesame | App screens |  |  |
| 91 | allergensLegend | الحساسية الغذائية | Food allergies | App screens |  |  |
| 92 | allergensHint | اختر ما ينطبق عليك. نفحص ما تختاره فقط. | Tick the ones that apply. We only check what you tick. | App screens |  |  |
| 93 | profileNeedOne | اختر واحدًا على الأقل: نقص إنزيم G6PD أو حساسية غذائية. | Pick at least one: G6PD deficiency or a food allergy. | App screens |  |  |
| 94 | scanMedicine | افحص دواءً | Check a medicine | App screens |  |  |
| 95 | scanMedicineHint | صوّر اسم الدواء والمادة الفعالة على العلبة أو النشرة. | Photograph the name and active ingredient on the box or leaflet. | App screens |  |  |
| 96 | medicineScanTitle | افحص دواءً | Check a medicine | App screens |  |  |
| 97 | medicineConfirmTitle | هل هذا ما هو مكتوب على العبوة؟ | Is this what the pack says? | App screens |  |  |
| 98 | medicineConfirmBody | هذا هو النص الذي قرأناه. قارنه بالعبوة قبل أن نراجع قواعدنا. | This is the text we read. Check it against the pack before we look at our rules. | App screens |  |  |
| 99 | medicineConfirmYes | نعم، افحص قواعدنا | Yes, check our rules | App screens |  |  |
| 100 | medicineNoG6pd | يستخدم فحص الأدوية قواعد G6PD. أضف نقص إنزيم G6PD إلى ملفك لاستخدامه. | Medicine checks use the G6PD rules. Add G6PD deficiency to your profile to use them. | App screens |  |  |
| 101 | continue | متابعة | Continue | Welcome: button |  |  |
| 102 | scanTitle | افحص قائمة المكوّنات | Scan an ingredient list | Scan: heading |  |  |
| 103 | scanInstruction | صوّر قائمة المكوّنات على العبوة. | Photograph the ingredient list on the pack. | Scan: instruction |  |  |
| 104 | takePhoto | التقاط صورة | Take photo | Scan: camera button |  |  |
| 105 | uploadPhoto | رفع صورة | Upload a photo | Scan: upload button |  |  |
| 106 | scanTips[1] | اجعل قائمة المكوّنات تملأ الإطار. | Fill the frame with the ingredient list. | Scan: tips list |  |  |
| 107 | scanTips[2] | ثبّت الهاتف وتجنب الانعكاس. | Hold steady and avoid glare. | Scan: tips list |  |  |
| 108 | scanTips[3] | الإضاءة الجيدة تساعد. | Good light helps. | Scan: tips list |  |  |
| 109 | changeProfile | تغيير الملف | Change profile | Scan: link-style button |  |  |
| 110 | readingTitle | جارٍ قراءة الملصق… | Reading the label… | Reading screen: heading |  |  |
| 111 | readingHint | يستغرق ذلك عادةً بضع ثوانٍ. | This usually takes a few seconds. | Reading screen: sentence |  |  |
| 112 | cancel | إلغاء | Cancel | Reading screen: button |  |  |
| 113 | scanAnother | فحص منتج آخر | Scan another product | Result and Error: button |  |  |
| 114 | showWhatWeRead | عرض ما قرأناه | Show what we read | Result: button that shows the text read from the photo |  |  |
| 115 | hideWhatWeRead | إخفاء ما قرأناه | Hide what we read | Result: button that hides it |  |  |
| 116 | whatWeReadNote | النص المقروء من صورتك (قد يحتوي على أخطاء): | Text read from your photo (it can contain mistakes): | Result: sentence above the text read from the photo |  |  |
| 117 | retakePhoto | إعادة التقاط الصورة | Retake photo | Retake: camera button |  |  |
| 118 | uploadDifferent | رفع صورة أخرى | Upload a different photo | Retake: upload button |  |  |
| 119 | errorHeadline | حدث خطأ ما. | Something went wrong. | Error screen: heading |  |  |
| 120 | errorBody | لم نتمكن من إنهاء قراءة هذه الصورة. تحقق من اتصالك وحاول مرة أخرى. | We couldn’t finish reading this photo. Check your connection and try again. | Error screen: general message |  |  |
| 121 | errorRateLimited | عدد كبير من الفحوصات في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى. | Too many scans in a short time. Please wait a minute and try again. | Error screen: too many scans |  |  |
| 122 | errorTooLarge | هذه الصورة كبيرة جدًا. جرّب صورة أصغر. | This photo is too large. Try a smaller one. | Error screen: photo too large |  |  |
| 123 | errorBadType | هذا الملف ليس صورة مدعومة. استخدم صورة JPEG أو PNG أو WebP. | This file is not a supported photo. Use a JPEG, PNG or WebP image. | Error screen: unsupported file |  |  |
| 124 | errorConfig | قراءة الملصقات لم تُعدّ بعد. | Label reading is not set up yet. | Error screen: label reading not set up |  |  |
| 125 | tryAgain | حاول مرة أخرى | Try again | Error screen: button |  |  |
| 126 | offlineBanner | أنت غير متصل. الفحص يحتاج إلى اتصال. | You’re offline. Scanning needs a connection. | All screens: banner when offline |  |  |
| 127 | offlineScanNote | اتصل بالإنترنت لفحص ملصق. | Connect to the internet to scan a label. | Scan: note when offline |  |  |
| 128 | feedbackPlaceholder | عنصر مؤقت للمرحلة 4: زر الملاحظات الاختياري | Phase 4 placeholder: optional feedback button | Not shown (Phase 4 placeholder) |  |  |
| 129 | footerInfoOnly | للمعلومات فقط. ليس نصيحة طبية. | Information only. Not medical advice. | Bottom of every screen |  |  |
| 130 | about | حول التطبيق | About | Header button on every screen |  |  |
| 131 | back | رجوع | Back | About and demo list: button |  |  |
| 132 | tryDemo | جرّب منتجًا تجريبيًا | Try a demo product | Scan: demo row button |  |  |
| 133 | tryDemoHint | أمثلة محفوظة تعمل بدون إنترنت. | Saved examples. They work without internet. | Scan: demo row sentence |  |  |
| 134 | demoTitle | منتجات تجريبية | Demo products | Demo list: heading |  |  |
| 135 | demoIntro | هذه أمثلة محفوظة. تعمل بدون اتصال وتستخدم القواعد نفسها المستخدمة في الفحص الفعلي. | These are saved examples. They work without internet and use the same rules as a real scan. | Demo list: sentence |  |  |
| 136 | demoProduct | منتج تجريبي | Demo product | Demo list: button text (followed by a number) |  |  |
| 137 | useDemoInstead | استخدم مثالًا تجريبيًا بدلًا من ذلك | Use a demo example instead | Error and Retake screens: button |  |  |

## Showcase page text (src/showcase/strings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 138 | brandTagline | نظام حماية صحي مخصص لكل شخص | A health-protection system personalised for each person | Showcase page or phone screen |  |  |
| 139 | brandName | درعة كير | DIRAA CARE (Arabic name) | Showcase page or phone screen |  |  |
| 140 | showcaseName | نموذج عرض تفاعلي | Interactive showcase | Showcase page or phone screen |  |  |
| 141 | heroEyebrow | ما هو درعة كير | What DIRAA CARE is | Showcase page or phone screen |  |  |
| 142 | heroTitle | الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر | AI reads, the documented rules decide | Showcase page or phone screen |  |  |
| 143 | heroBody | يصوّر المستخدم قائمة مكوّنات منتج أو علبة دواء، فتُقرأ الصورة نصًّا، ثم تُقارَن بجدول قواعد ثابت له مصادر مسمّاة. الذكاء الاصطناعي لا يقرر ولا يشرح الخطر الصحي، وكل ما يظهر من القواعد. | The user photographs a product label or a medicine box, the photo is read as text, then compared with a fixed rules table with named sources. The AI neither decides nor explains health risk; everything shown comes from the rules. | Showcase page or phone screen |  |  |
| 144 | previous | السابق | Previous | Showcase page or phone screen |  |  |
| 145 | next | الخطوة التالية | Next step | Showcase page or phone screen |  |  |
| 146 | stepOf | من | of | Showcase page or phone screen |  |  |
| 147 | say | للعرض: | To say: | Showcase page or phone screen |  |  |
| 148 | stepsLabel | خطوات العرض | Demo steps | Showcase page or phone screen |  |  |
| 149 | panelLabel | شرح الخطوة | Explanation of the step | Showcase page or phone screen |  |  |
| 150 | phoneLabel | التطبيق التجريبي | The demo app | Showcase page or phone screen |  |  |
| 151 | tabFile | الملف الطبي | Medical file | Showcase page or phone screen |  |  |
| 152 | tabFood | فحص منتج | Scan a product | Showcase page or phone screen |  |  |
| 153 | tabMedicine | فحص دواء | Scan a medicine | Showcase page or phone screen |  |  |
| 154 | tabResults | النتائج | Results | Showcase page or phone screen |  |  |
| 155 | tabsLabel | التنقل في التطبيق | App navigation | Showcase page or phone screen |  |  |
| 156 | limitsLink | الحدود | Limits | Showcase page or phone screen |  |  |
| 157 | regTitle | تسجيل الملف الطبي | Medical file registration | Showcase page or phone screen |  |  |
| 158 | regIntro | سجّل حالتك مرة واحدة، وسنفحص ما سجّلته فقط. | Record your condition once; we check only what you recorded. | Showcase page or phone screen |  |  |
| 159 | fieldName | الاسم المعروض | Display name | Showcase page or phone screen |  |  |
| 160 | namePlaceholder | مثال: سارة (اسم تجريبي) | Example: Sara (a sample name) | Showcase page or phone screen |  |  |
| 161 | fieldAge | الفئة العمرية | Age range | Showcase page or phone screen |  |  |
| 162 | ageRanges | أقل من ١٨\|١٨ إلى ٢٩\|٣٠ إلى ٤٤\|٤٥ إلى ٥٩\|٦٠ فأكثر | Under 18\|18 to 29\|30 to 44\|45 to 59\|60 and over | Showcase page or phone screen |  |  |
| 163 | fieldG6pd | حالة G6PD | G6PD status | Showcase page or phone screen |  |  |
| 164 | g6pdYes | نقص إنزيم G6PD (مسجّل) | G6PD deficiency (recorded) | Showcase page or phone screen |  |  |
| 165 | g6pdNo | لا يوجد نقص G6PD مسجّل | No G6PD deficiency recorded | Showcase page or phone screen |  |  |
| 166 | fieldAllergies | الحساسية الغذائية المسجّلة | Recorded food allergies | Showcase page or phone screen |  |  |
| 167 | fieldMeds | الأدوية التي تتناولها | Medicines you take | Showcase page or phone screen |  |  |
| 168 | medPlaceholder | اسم دواء (اختياري) | Medicine name (optional) | Showcase page or phone screen |  |  |
| 169 | medAdd | إضافة | Add | Showcase page or phone screen |  |  |
| 170 | medRemove | حذف | Remove | Showcase page or phone screen |  |  |
| 171 | medNone | لم تضف أدوية بعد. | No medicines added yet. | Showcase page or phone screen |  |  |
| 172 | medNote | تبقى هذه القائمة على جهازك ولا تُستخدم في الفحص بعد. | This list stays on your device and is not used in checks yet. | Showcase page or phone screen |  |  |
| 173 | consentNeeded | يلزم الموافقة قبل الحفظ. | Consent is needed before saving. | Showcase page or phone screen |  |  |
| 174 | saveFile | حفظ الملف ومتابعة | Save the file and continue | Showcase page or phone screen |  |  |
| 175 | savedFile | تم حفظ الملف على هذا الجهاز. | The file was saved on this device. | Showcase page or phone screen |  |  |
| 176 | clearFile | مسح الملف من هذا الجهاز | Clear the file from this device | Showcase page or phone screen |  |  |
| 177 | fileSummary | ملفك المحفوظ | Your saved file | Showcase page or phone screen |  |  |
| 178 | foodTitle | فحص منتج | Scan a product | Showcase page or phone screen |  |  |
| 179 | foodIntro | اختر منتجًا تجريبيًّا محفوظًا. لا تُقرأ صورة في هذا العرض. | Pick a saved demo product. No photo is read in this showcase. | Showcase page or phone screen |  |  |
| 180 | unreadable | صورة غير واضحة (مثال) | Unclear photo (example) | Showcase page or phone screen |  |  |
| 181 | readingTitle | جارٍ عرض القراءة المحفوظة… | Showing the saved reading… | Showcase page or phone screen |  |  |
| 182 | readingNote | محاكاة: لا اتصال بأي خدمة ولا نموذج. | Simulation: no service and no model is contacted. | Showcase page or phone screen |  |  |
| 183 | noConditions | لا توجد حالة مسجّلة للفحص. عدّل الملف الطبي أولًا. | No condition is recorded to check. Edit the medical file first. | Showcase page or phone screen |  |  |
| 184 | goFile | الذهاب إلى الملف الطبي | Go to the medical file | Showcase page or phone screen |  |  |
| 185 | backToList | رجوع إلى القائمة | Back to the list | Showcase page or phone screen |  |  |
| 186 | noSecondRead | لهذا المنتج التجريبي قراءة محفوظة واحدة فقط، ولا يظهر «لا شيء ملحوظ» دون قراءتين متفقتين؛ لذلك نطلب إعادة التصوير بدل التخمين. | This demo product has only one saved read, and Nothing found is never shown without two agreeing reads, so we ask for a retake instead of guessing. | Showcase page or phone screen |  |  |
| 187 | noFileDefault | مثال: يُفحص G6PD افتراضيًا إلى أن تحفظ ملفك. | Example: G6PD is checked by default until you save your file. | Showcase page or phone screen |  |  |
| 188 | checkedFor | يُفحص حسب ملفك فقط | Checked for your file only | Showcase page or phone screen |  |  |
| 189 | medTitle | فحص دواء | Scan a medicine | Showcase page or phone screen |  |  |
| 190 | medIntro | اختر عيّنة دواء محفوظة. لا تظهر إلا الجمل الثلاث المسموح بها. | Pick a saved medicine sample. Only the three allowed sentences can appear. | Showcase page or phone screen |  |  |
| 191 | medSampleA | عيّنة دواء أ | Medicine sample A | Showcase page or phone screen |  |  |
| 192 | medSampleB | عيّنة دواء ب | Medicine sample B | Showcase page or phone screen |  |  |
| 193 | medUnreadable | صورة دواء غير واضحة (مثال) | Unclear medicine photo (example) | Showcase page or phone screen |  |  |
| 194 | medSampleNote | نص تجريبي محفوظ، وليس من علبة حقيقية. | A saved demo text, not from a real box. | Showcase page or phone screen |  |  |
| 195 | histTitle | النتائج | Results | Showcase page or phone screen |  |  |
| 196 | histEmpty | لا توجد نتائج في هذه الجلسة بعد. افحص منتجًا أو دواءً. | No results in this session yet. Scan a product or a medicine. | Showcase page or phone screen |  |  |
| 197 | histKindFood | منتج | Product | Showcase page or phone screen |  |  |
| 198 | histKindMed | دواء | Medicine | Showcase page or phone screen |  |  |
| 199 | limitsTitle | الحدود والتنبيهات | Limits and cautions | Showcase page or phone screen |  |  |
| 200 | altRegister | بطاقة شخصية عامة بجانب درع صغير | A generic profile card next to a small shield | Showcase page or phone screen |  |  |
| 201 | altFile | بطاقة صحية فيها رموز عامة لنقص الإنزيم ولأنواع من الحساسية | A health card with generic symbols for an enzyme deficiency and for allergies | Showcase page or phone screen |  |  |
| 202 | altFood | ملصق عام بأسطر، وسطر منها محاط بإطار مسح | A generic label with lines, one of them inside a scan frame | Showcase page or phone screen |  |  |
| 203 | altMedicine | علبة دواء عامة وشريط أقراص بلا أسماء | A generic medicine box and a blister strip with no names | Showcase page or phone screen |  |  |
| 204 | altHow | أربع خطوات: صورة، قراءة، جدول قواعد، نتيجة | Four steps: photo, reading, rules table, result | Showcase page or phone screen |  |  |
| 205 | altLimits | شخصان يتحدثان: مستخدم ومختص صحي | Two people talking: a user and a health professional | Showcase page or phone screen |  |  |
| 206 | altAlert | علامة تنبيه على شكل مثلث | A triangle-shaped alert sign | Showcase page or phone screen |  |  |
| 207 | altUncertain | علامة استفهام داخل معيّن | A question mark inside a diamond | Showcase page or phone screen |  |  |
| 208 | altNothing | عدسة مكبّرة فوق أسطر وبجانبها شرطة | A magnifier over lines with a dash beside it | Showcase page or phone screen |  |  |
| 209 | altRetake | إطار كاميرا وسهم دائري لإعادة التصوير | A camera frame and a circular arrow for retaking | Showcase page or phone screen |  |  |
| 210 | altLogo | شعار درعة كير: درع فيه إطار مسح وورقة | DIRAA CARE logo: a shield with a scan frame and a leaf | Showcase page or phone screen |  |  |
| 211 | file.eyebrow | ١ • الملف الطبي | 1 • Medical file | Showcase explanation page: eyebrow of the "file" step |  |  |
| 212 | file.chip | الملف | File | Showcase explanation page: chip of the "file" step |  |  |
| 213 | file.title | ابدأ بالشخص، لا بالجهاز | Start with the person, not the device | Showcase explanation page: title of the "file" step |  |  |
| 214 | file.body | يبدأ درعة كير بملف طبي تسجّل فيه حالتك: نقص إنزيم G6PD والحساسية الغذائية. لا يفحص التطبيق إلا ما سجّلته. | DIRAA CARE starts with a medical file where you record your condition: G6PD deficiency and food allergies. The app checks only what you recorded. | Showcase explanation page: body of the "file" step |  |  |
| 215 | file.say | ما تسجله هنا هو ما تفحصه القواعد لاحقًا، ولا شيء غيره. | What you record here is what the rules check later, nothing else. | Showcase explanation page: say of the "file" step |  |  |
| 216 | file.card1.label | G6PD أولًا | G6PD first | Showcase explanation page: card1 of the "file" step |  |  |
| 217 | file.card1.text | تُسجَّل حالة G6PD في أول القائمة. | G6PD status comes first in the list. | Showcase explanation page: card1 of the "file" step |  |  |
| 218 | file.card2.label | على جهازك فقط | On your device only | Showcase explanation page: card2 of the "file" step |  |  |
| 219 | file.card2.text | يُحفظ الملف في هذا المتصفح ولا يُرسل إلى أي خادم. | The file is kept in this browser and sent to no server. | Showcase explanation page: card2 of the "file" step |  |  |
| 220 | file.card3.label | محاكاة | Simulation | Showcase explanation page: card3 of the "file" step |  |  |
| 221 | file.card3.text | التسجيل هنا محاكاة: لا حساب ولا كلمة مرور. | Registration here is a simulation: no account, no password. | Showcase explanation page: card3 of the "file" step |  |  |
| 222 | food.eyebrow | ٢ • فحص منتج | 2 • Scan a product | Showcase explanation page: eyebrow of the "food" step |  |  |
| 223 | food.chip | فحص منتج | Product | Showcase explanation page: chip of the "food" step |  |  |
| 224 | food.title | صورة واحدة لقائمة المكوّنات | One photo of the ingredient list | Showcase explanation page: title of the "food" step |  |  |
| 225 | food.body | في التطبيق الحقيقي تُصوَّر قائمة المكوّنات. في هذا العرض تختار منتجًا تجريبيًّا محفوظًا: لا تُقرأ صورة ولا يُستدعى أي نموذج. | In the real app you photograph the ingredient list. In this showcase you pick a saved demo product: no photo is read and no model is called. | Showcase explanation page: body of the "food" step |  |  |
| 226 | food.say | عندما لا نستطيع القراءة، نطلب صورة جديدة ولا نخمّن. | When we cannot read, we ask for a new photo and do not guess. | Showcase explanation page: say of the "food" step |  |  |
| 227 | food.card1.label | ثلاثة منتجات | Three products | Showcase explanation page: card1 of the "food" step |  |  |
| 228 | food.card1.text | واحد فيه تنبيه، وواحد غير مؤكد، وواحد لا شيء ملحوظ فيه. | One gives an Alert, one Uncertain, one Nothing found. | Showcase explanation page: card1 of the "food" step |  |  |
| 229 | food.card2.label | ملصقات عيّنة | Sample labels | Showcase explanation page: card2 of the "food" step |  |  |
| 230 | food.card2.text | هي ملصقات مولّدة للتجربة وليست منتجات حقيقية. | They are generated sample labels, not real products. | Showcase explanation page: card2 of the "food" step |  |  |
| 231 | food.card3.label | صورة غير واضحة | Unclear photo | Showcase explanation page: card3 of the "food" step |  |  |
| 232 | food.card3.text | إن تعذّرت القراءة نطلب إعادة التصوير بدل التخمين. | When reading fails we ask for a retake instead of guessing. | Showcase explanation page: card3 of the "food" step |  |  |
| 233 | how.eyebrow | ٣ • كيف يعمل | 3 • How it works | Showcase explanation page: eyebrow of the "how" step |  |  |
| 234 | how.chip | القراءة | Reading | Showcase explanation page: chip of the "how" step |  |  |
| 235 | how.title | صورة، قراءة، جدول قواعد، نتيجة | Photo, reading, rules table, result | Showcase explanation page: title of the "how" step |  |  |
| 236 | how.body | تُقرأ الصورة نصًّا بالعربية والإنجليزية، ثم يطابق محرك ثابت الكلمات مع جدول القواعد حسب ملفك. لكل قاعدة مصدر مسمّى ومستوى دليل وحالة مراجعة. | The photo is read as text in Arabic and English, then a fixed engine matches the words against the rules table for your file. Every rule has a named source, an evidence level and a review status. | Showcase explanation page: body of the "how" step |  |  |
| 237 | how.say | الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر. | AI reads, the documented rules decide. | Showcase explanation page: say of the "how" step |  |  |
| 238 | how.card1.label | ١ صورة | 1 Photo | Showcase explanation page: card1 of the "how" step |  |  |
| 239 | how.card1.text | تصوير قائمة المكوّنات. | Photographing the ingredient list. | Showcase explanation page: card1 of the "how" step |  |  |
| 240 | how.card2.label | ٢ قراءة | 2 Reading | Showcase explanation page: card2 of the "how" step |  |  |
| 241 | how.card2.text | يحوّل الذكاء الاصطناعي الصورة إلى نص فقط. | The AI turns the photo into text only. | Showcase explanation page: card2 of the "how" step |  |  |
| 242 | how.card3.label | ٣ قواعد | 3 Rules | Showcase explanation page: card3 of the "how" step |  |  |
| 243 | how.card3.text | جدول ثابت هو الذي يقرر: تنبيه أو غير مؤكد أو لا شيء ملحوظ. | A fixed table decides: Alert, Uncertain or Nothing found. | Showcase explanation page: card3 of the "how" step |  |  |
| 244 | result.eyebrow | ٤ • النتيجة | 4 • The result | Showcase explanation page: eyebrow of the "result" step |  |  |
| 245 | result.chip | النتيجة | Result | Showcase explanation page: chip of the "result" step |  |  |
| 246 | result.title | ثلاث نتائج بأشكال مختلفة | Three results with different shapes | Showcase explanation page: title of the "result" step |  |  |
| 247 | result.body | لكل نتيجة شكلها واسمها ونصها، فاللون وحده لا يحمل المعنى. السبب ومستوى الدليل والمصدر تأتي من حقول القاعدة نفسها، لا من النموذج. | Each result has its own shape, name and text, so colour alone never carries the meaning. The reason, evidence level and source come from the rule fields, not from the model. | Showcase explanation page: body of the "result" step |  |  |
| 248 | result.say | كل نتيجة تُظهر مصدرها ومستوى دليلها. | Every result shows its source and its evidence level. | Showcase explanation page: say of the "result" step |  |  |
| 249 | result.card1.label | تنبيه | Alert | Showcase explanation page: card1 of the "result" step |  |  |
| 250 | result.card1.text | وُجد مكوّن مرتبط بحالة سجّلتها. | An ingredient linked to a condition you recorded was found. | Showcase explanation page: card1 of the "result" step |  |  |
| 251 | result.card2.label | غير مؤكد | Uncertain | Showcase explanation page: card2 of the "result" step |  |  |
| 252 | result.card2.text | الصياغة على الملصق غير محددة، أو الدليل محدود. | The wording on the label is not specific, or the evidence is limited. | Showcase explanation page: card2 of the "result" step |  |  |
| 253 | result.card3.label | لا شيء ملحوظ | Nothing found | Showcase explanation page: card3 of the "result" step |  |  |
| 254 | result.card3.text | لا يعني ذلك أن المنتج مناسب: هذا ليس ضمانًا. | This does not mean the product is suitable: it is not a guarantee. | Showcase explanation page: card3 of the "result" step |  |  |
| 255 | double.eyebrow | ٥ • القراءة المزدوجة | 5 • The double read | Showcase explanation page: eyebrow of the "double" step |  |  |
| 256 | double.chip | قراءتان | Double read | Showcase explanation page: chip of the "double" step |  |  |
| 257 | double.title | لا يظهر «لا شيء ملحوظ» إلا إذا اتفقت قراءتان منفصلتان | Nothing found appears only if two separate reads agree | Showcase explanation page: title of the "double" step |  |  |
| 258 | double.body | قد تفوّت قراءة واحدة كلمة مهمة. لذلك تُقرأ الصورة مرتين، وإن اختلفت القراءتان أو غابت الثانية نطلب صورة جديدة بدل أن نخمّن. | One read can miss an important word. So the photo is read twice, and if the two reads differ or the second is missing we ask for a new photo instead of guessing. | Showcase explanation page: body of the "double" step |  |  |
| 259 | double.say | القراءة الثانية لا تُلغي أي تنبيه، بل قد تضيفه فقط. | The second read never removes an alert, it can only add one. | Showcase explanation page: say of the "double" step |  |  |
| 260 | double.card1.label | أي تنبيه يكفي | Any alert is enough | Showcase explanation page: card1 of the "double" step |  |  |
| 261 | double.card1.text | إن وجدت إحدى القراءتين تنبيهًا ظهر التنبيه. | If either read finds an alert, the alert is shown. | Showcase explanation page: card1 of the "double" step |  |  |
| 262 | double.card2.label | اختلاف يعني إعادة | A difference means retake | Showcase explanation page: card2 of the "double" step |  |  |
| 263 | double.card2.text | إن اختلف النصان كثيرًا نطلب إعادة التصوير. | If the two texts differ a lot we ask for a retake. | Showcase explanation page: card2 of the "double" step |  |  |
| 264 | double.card3.label | العرض محفوظ | The demo is saved | Showcase explanation page: card3 of the "double" step |  |  |
| 265 | double.card3.text | القراءتان هنا محفوظتان مسبقًا من ملصق عيّنة. | The two reads here were saved earlier from a sample label. | Showcase explanation page: card3 of the "double" step |  |  |
| 266 | medicine.eyebrow | ٦ • فحص دواء | 6 • Scan a medicine | Showcase explanation page: eyebrow of the "medicine" step |  |  |
| 267 | medicine.chip | فحص دواء | Medicine | Showcase explanation page: chip of the "medicine" step |  |  |
| 268 | medicine.title | اسم الدواء والمادة الفعالة فقط | Only the medicine name and active ingredient | Showcase explanation page: title of the "medicine" step |  |  |
| 269 | medicine.body | يقرأ النظام اسم الدواء والمادة الفعالة، ولا يعلّق على ملاءمته. هناك ثلاث جمل ممكنة فقط، ولا تقول أي منها إن الدواء مسموح. | The system reads the medicine name and the active ingredient and never comments on suitability. Only three sentences are possible, and none of them says a medicine is allowed. | Showcase explanation page: body of the "medicine" step |  |  |
| 270 | medicine.say | لا تقول النتيجة أبدًا إن دواءً مسموح أو جائز. | The result never says a medicine is allowed or fine. | Showcase explanation page: say of the "medicine" step |  |  |
| 271 | medicine.card1.label | مصدر قلق معروف | Known concern | Showcase explanation page: card1 of the "medicine" step |  |  |
| 272 | medicine.card1.text | قاعدة تطابق ملفك: اسأل الصيدلي أو الطبيب. | A rule matches your file: ask a pharmacist or doctor. | Showcase explanation page: card1 of the "medicine" step |  |  |
| 273 | medicine.card2.label | لم تتم المطابقة | Not matched | Showcase explanation page: card2 of the "medicine" step |  |  |
| 274 | medicine.card2.text | المادة غير موجودة في جدول القواعد. | The ingredient is not in the rules table. | Showcase explanation page: card2 of the "medicine" step |  |  |
| 275 | medicine.card3.label | لا قلق في قواعدنا | No concern in our rules | Showcase explanation page: card3 of the "medicine" step |  |  |
| 276 | medicine.card3.text | يحتاج قراءتين متفقتين وقاعدة بلا قلق؛ وهذا ليس موافقة. لا يظهر مع بيانات اليوم. | Needs two agreeing reads and a rule with no concern; this is not approval. It cannot appear with today's data. | Showcase explanation page: card3 of the "medicine" step |  |  |
| 277 | history.eyebrow | ٧ • سجل النتائج | 7 • Results history | Showcase explanation page: eyebrow of the "history" step |  |  |
| 278 | history.chip | السجل | History | Showcase explanation page: chip of the "history" step |  |  |
| 279 | history.title | نتائج هذه الجلسة | Results of this session | Showcase explanation page: title of the "history" step |  |  |
| 280 | history.body | تبقى نتائجك في ذاكرة هذه الصفحة فقط، وتُمحى عند إغلاقها. | Your results stay in the memory of this page only and disappear when you close it. | Showcase explanation page: body of the "history" step |  |  |
| 281 | history.say | لا شيء من هذا يغادر هذه الصفحة. | Nothing here leaves this page. | Showcase explanation page: say of the "history" step |  |  |
| 282 | history.card1.label | للجلسة فقط | This session only | Showcase explanation page: card1 of the "history" step |  |  |
| 283 | history.card1.text | لا يُحفظ السجل على الجهاز ولا يُرسل. | The history is not saved on the device and not sent. | Showcase explanation page: card1 of the "history" step |  |  |
| 284 | history.card2.label | نتائج محفوظة | Saved results | Showcase explanation page: card2 of the "history" step |  |  |
| 285 | history.card2.text | كل سطر موسوم بأنه نتيجة محفوظة. | Every line is marked as a saved result. | Showcase explanation page: card2 of the "history" step |  |  |
| 286 | history.card3.label | بلا حساب | No account | Showcase explanation page: card3 of the "history" step |  |  |
| 287 | history.card3.text | لا يوجد حساب ولا مزامنة. | There is no account and no sync. | Showcase explanation page: card3 of the "history" step |  |  |
| 288 | limits.eyebrow | ٨ • الحدود والتنبيهات | 8 • Limits and cautions | Showcase explanation page: eyebrow of the "limits" step |  |  |
| 289 | limits.chip | الحدود | Limits | Showcase explanation page: chip of the "limits" step |  |  |
| 290 | limits.title | اعرف حدود هذا النموذج | Know the limits of this prototype | Showcase explanation page: title of the "limits" step |  |  |
| 291 | limits.body | قواعدنا مسودة وتنتظر مراجعة مختص، والنتيجة ليست ضمانًا ولا نصيحة طبية. اسأل طبيبك أو الصيدلي دائمًا. | Our rules are drafts waiting for a specialist; a result is not a guarantee or medical advice. Always ask your doctor or pharmacist. | Showcase explanation page: body of the "limits" step |  |  |
| 292 | limits.say | هذا النموذج يعرض الفكرة، ولا يحل محل الطبيب. | This prototype shows the idea; it does not replace a doctor. | Showcase explanation page: say of the "limits" step |  |  |
| 293 | limits.card1.label | قواعد مسودة | Draft rules | Showcase explanation page: card1 of the "limits" step |  |  |
| 294 | limits.card1.text | لم يراجعها مختص بعد. | No specialist has reviewed them yet. | Showcase explanation page: card1 of the "limits" step |  |  |
| 295 | limits.card2.label | ليست ضمانًا | Not a guarantee | Showcase explanation page: card2 of the "limits" step |  |  |
| 296 | limits.card2.text | «لا شيء ملحوظ» لا يعني خلو المنتج مما يضر. | "Nothing found" does not mean the product is free of harm. | Showcase explanation page: card2 of the "limits" step |  |  |
| 297 | limits.card3.label | اسأل مختصًا | Ask a specialist | Showcase explanation page: card3 of the "limits" step |  |  |
| 298 | limits.card3.text | الطبيب أو الصيدلي هو المرجع. | The doctor or pharmacist is the reference. | Showcase explanation page: card3 of the "limits" step |  |  |

## Prototype page text (src/prototype/strings.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 299 | brand | DIRAA CARE – درع كير | DIRAA CARE (brand line) | Prototype (/prototype) page or button |  |  |
| 300 | navHome | الرئيسية | Home | Prototype (/prototype) page or button |  |  |
| 301 | navProfile | الملف الصحي | Health file | Prototype (/prototype) page or button |  |  |
| 302 | navAnalyze | تحليل المنتجات | Product analysis | Prototype (/prototype) page or button |  |  |
| 303 | navHistory | سجل التحليلات | Analysis history | Prototype (/prototype) page or button |  |  |
| 304 | navAbout | عن المشروع | About the project | Prototype (/prototype) page or button |  |  |
| 305 | navLabel | القائمة الرئيسية | Main navigation | Prototype (/prototype) page or button |  |  |
| 306 | menuOpen | فتح القائمة | Open the menu | Prototype (/prototype) page or button |  |  |
| 307 | menuClose | إغلاق القائمة | Close the menu | Prototype (/prototype) page or button |  |  |
| 308 | skipToContent | الانتقال إلى المحتوى | Skip to content | Prototype (/prototype) page or button |  |  |
| 309 | protoBadge | نموذج أولي تفاعلي | Interactive prototype | Prototype (/prototype) page or button |  |  |
| 310 | homeTitle | نفس المنتج، لكن التحليل يختلف حسب حالتك الصحية | The same product, but the analysis differs with your health condition | Prototype (/prototype) page or button |  |  |
| 311 | homeLead | منصة ذكية تساعدك على فهم مكونات المنتجات وربطها بحالتك الصحية، من خلال تحليل المكونات وتقديم تنبيهات مخصصة مدعومة بمصادر معلومات موثوقة. | A smart platform that helps you understand product ingredients and link them to your health condition, by analysing the ingredients and giving personalised alerts backed by reliable information sources. | Prototype (/prototype) page or button |  |  |
| 312 | startNow | ابدأ الآن | Start now | Prototype (/prototype) page or button |  |  |
| 313 | scanProduct | امسح منتجًا | Scan a product | Prototype (/prototype) page or button |  |  |
| 314 | howTitle | كيف يعمل التطبيق في ثلاث خطوات | How the app works in three steps | Prototype (/prototype) page or button |  |  |
| 315 | how1Title | أنشئ ملفك الصحي | Create your health file | Prototype (/prototype) page or button |  |  |
| 316 | how1Text | اختر حالتك: نقص إنزيم G6PD أو حساسية غذائية، وسنخصص التحليل لها. | Pick your condition: G6PD deficiency or a food allergy, and we personalise the analysis for it. | Prototype (/prototype) page or button |  |  |
| 317 | how2Title | صوّر مكونات المنتج | Photograph the product ingredients | Prototype (/prototype) page or button |  |  |
| 318 | how2Text | ارفع صورة قائمة المكونات، أو اكتب المكونات بنفسك إن تعذرت القراءة. | Upload a photo of the ingredient list, or type the ingredients yourself if reading fails. | Prototype (/prototype) page or button |  |  |
| 319 | how3Title | احصل على تحليل مرتبط بحالتك | Get an analysis linked to your condition | Prototype (/prototype) page or button |  |  |
| 320 | how3Text | تقارن قواعد موثقة المكونات بملفك، وتُظهر لك السبب والمصدر. | Documented rules compare the ingredients with your file and show you the reason and the source. | Prototype (/prototype) page or button |  |  |
| 321 | homeDemoTitle | شاهد الفرق بنفسك | See the difference yourself | Prototype (/prototype) page or button |  |  |
| 322 | homeDemoText | جرّب تحليل منتج واحد لمستخدمين مختلفين: النتيجة تتغير بتغير الملف الصحي، وفق قواعد محددة مسبقًا. | Try analysing one product for different users: the result changes with the health file, following pre-defined rules. | Prototype (/prototype) page or button |  |  |
| 323 | homeDemoButton | افتح التجربة التوضيحية | Open the demonstration | Prototype (/prototype) page or button |  |  |
| 324 | principleTitle | الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر | AI reads, the documented rules decide | Prototype (/prototype) page or button |  |  |
| 325 | principleText | لا يصدر الذكاء الاصطناعي أحكامًا طبية: كل تنبيه يأتي من جدول قواعد له مصدر مسمّى ومستوى دليل. | The AI issues no medical judgements: every alert comes from a rules table with a named source and an evidence level. | Prototype (/prototype) page or button |  |  |
| 326 | regTitle | إنشاء الملف الصحي | Create the health file | Prototype (/prototype) page or button |  |  |
| 327 | profileTitle | تعديل الملف الصحي | Edit the health file | Prototype (/prototype) page or button |  |  |
| 328 | fieldName | الاسم (اختياري) | Name (optional) | Prototype (/prototype) page or button |  |  |
| 329 | namePlaceholder | مثال: سارة (اسم تجريبي) | Example: Sara (a sample name) | Prototype (/prototype) page or button |  |  |
| 330 | fieldEmail | البريد الإلكتروني (بيانات تجريبية) | Email (demo data) | Prototype (/prototype) page or button |  |  |
| 331 | emailPlaceholder | name@example.com | name@example.com | Prototype (/prototype) page or button |  |  |
| 332 | fieldConditions | الحالة الصحية | Health condition | Prototype (/prototype) page or button |  |  |
| 333 | condG6pd | نقص إنزيم G6PD (نقص الخميرة) | G6PD enzyme deficiency | Prototype (/prototype) page or button |  |  |
| 334 | condAllergy | الحساسية الغذائية | Food allergy | Prototype (/prototype) page or button |  |  |
| 335 | condNone | لا توجد حالة محددة | No specific condition | Prototype (/prototype) page or button |  |  |
| 336 | conditionsHint | يمكنك اختيار أكثر من حالة. | You can choose more than one condition. | Prototype (/prototype) page or button |  |  |
| 337 | fieldAllergens | نوع الحساسية | Type of allergy | Prototype (/prototype) page or button |  |  |
| 338 | allergenOther | حساسية أخرى (إدخال يدوي) | Another allergy (typed) | Prototype (/prototype) page or button |  |  |
| 339 | otherPlaceholder | اكتب اسم الحساسية | Type the name of the allergy | Prototype (/prototype) page or button |  |  |
| 340 | chooseOne | اختر حالة واحدة على الأقل، أو «لا توجد حالة محددة». | Choose at least one condition, or "No specific condition". | Prototype (/prototype) page or button |  |  |
| 341 | chooseAllergen | اختر نوع حساسية واحدًا على الأقل أو اكتب حساسية أخرى. | Choose at least one allergy type or type another allergy. | Prototype (/prototype) page or button |  |  |
| 342 | consentNeeded | يلزم الموافقة قبل الحفظ. | Consent is needed before saving. | Prototype (/prototype) page or button |  |  |
| 343 | saveProfile | حفظ الملف الصحي | Save the health file | Prototype (/prototype) page or button |  |  |
| 344 | profileSaved | تم حفظ الملف الصحي على هذا الجهاز. | The health file was saved on this device. | Prototype (/prototype) page or button |  |  |
| 345 | noExtraData | لا نجمع أي بيانات طبية غير ضرورية: فقط ما يلزم لتخصيص التحليل. | We collect no unnecessary medical data: only what is needed to personalise the analysis. | Prototype (/prototype) page or button |  |  |
| 346 | deleteProfile | حذف الملف الصحي من هذا الجهاز | Delete the health file from this device | Prototype (/prototype) page or button |  |  |
| 347 | welcome | مرحبًا | Welcome | Prototype (/prototype) page or button |  |  |
| 348 | welcomeNoName | مرحبًا بك | Welcome | Prototype (/prototype) page or button |  |  |
| 349 | dashTitle | لوحتي | My dashboard | Prototype (/prototype) page or button |  |  |
| 350 | summaryTitle | ملخص الملف الصحي | Health file summary | Prototype (/prototype) page or button |  |  |
| 351 | summaryNone | لا توجد حالة محددة | No specific condition | Prototype (/prototype) page or button |  |  |
| 352 | summaryAllergies | الحساسية | Allergies | Prototype (/prototype) page or button |  |  |
| 353 | editProfile | تعديل الملف الصحي | Edit the health file | Prototype (/prototype) page or button |  |  |
| 354 | recentTitle | آخر المنتجات التي حُللت | Products analysed recently | Prototype (/prototype) page or button |  |  |
| 355 | recentEmpty | لم تحلل أي منتج بعد. ابدأ بمسح منتج. | You have not analysed a product yet. Start by scanning one. | Prototype (/prototype) page or button |  |  |
| 356 | alertsTitle | التنبيهات الصحية | Health alerts | Prototype (/prototype) page or button |  |  |
| 357 | alertsEmpty | لا توجد تنبيهات حتى الآن. | No alerts so far. | Prototype (/prototype) page or button |  |  |
| 358 | viewAll | عرض كل السجل | See the whole history | Prototype (/prototype) page or button |  |  |
| 359 | openResult | عرض النتيجة | Open the result | Prototype (/prototype) page or button |  |  |
| 360 | needProfile | أنشئ ملفك الصحي أولًا ليُخصَّص التحليل. | Create your health file first so the analysis can be personalised. | Prototype (/prototype) page or button |  |  |
| 361 | createProfile | إنشاء الملف الصحي | Create the health file | Prototype (/prototype) page or button |  |  |
| 362 | analyzeTitle | تحليل المنتج | Product analysis | Prototype (/prototype) page or button |  |  |
| 363 | analyzeLead | صوّر قائمة المكونات أو ارفع صورتها، وسنقرأها بخدمة OCR ثم تراجع النص وتصححه قبل التحليل. يمكنك أيضًا إدخال المكونات يدويًا. | Photograph the ingredient list or upload its photo; we read it with an OCR service, then you review and correct the text before the analysis. You can also enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 364 | useSample | استخدام العينة | Use the sample | Prototype (/prototype) page or button |  |  |
| 365 | uploadBox | اضغط لرفع صورة المنتج | Tap to upload a photo of the product | Prototype (/prototype) page or button |  |  |
| 366 | takePhoto | تصوير | Take a photo | Prototype (/prototype) page or button |  |  |
| 367 | uploadPhoto | رفع صورة | Upload a photo | Prototype (/prototype) page or button |  |  |
| 368 | photoChosen | الصورة المختارة | The chosen photo | Prototype (/prototype) page or button |  |  |
| 369 | removePhoto | إزالة الصورة | Remove the photo | Prototype (/prototype) page or button |  |  |
| 370 | productName | اسم المنتج (إن توفر) | Product name (if known) | Prototype (/prototype) page or button |  |  |
| 371 | productNamePlaceholder | مثال: بسكويت (اسم تجريبي) | Example: biscuits (a sample name) | Prototype (/prototype) page or button |  |  |
| 372 | samplesTitle | أو اختر عينة محفوظة | Or pick a saved sample | Prototype (/prototype) page or button |  |  |
| 373 | samplesNote | العينات ملصقات مولّدة للتجربة وليست منتجات حقيقية، ونصها محفوظ من قراءة سابقة. | The samples are generated demo labels, not real products, and their text was saved from an earlier reading. | Prototype (/prototype) page or button |  |  |
| 374 | sampleName | عينة منتج | Product sample | Prototype (/prototype) page or button |  |  |
| 375 | manualTitle | إدخال المكونات يدويًا | Enter the ingredients manually | Prototype (/prototype) page or button |  |  |
| 376 | manualHint | استخدمه إذا تعذرت قراءة الصورة. افصل بين المكونات بفاصلة. | Use it if the photo cannot be read. Separate the ingredients with commas. | Prototype (/prototype) page or button |  |  |
| 377 | manualPlaceholder | مثال: دقيق القمح، سكر، حليب، ملح | Example: wheat flour, sugar, milk, salt | Prototype (/prototype) page or button |  |  |
| 378 | analyzeButton | تحليل المكونات | Analyse the ingredients | Prototype (/prototype) page or button |  |  |
| 379 | readingTitle | جارٍ تحليل المكونات… | Analysing the ingredients… | Prototype (/prototype) page or button |  |  |
| 380 | readingNote | محاكاة: لا يُرسل شيء إلى أي خدمة، والتحليل يجري على هذا الجهاز. | Simulation: nothing is sent to any service and the analysis runs on this device. | Prototype (/prototype) page or button |  |  |
| 381 | photoNotRead | هذا النموذج لا يقرأ الصور (لا اتصال بالذكاء الاصطناعي). اختر عينة محفوظة أو اكتب المكونات بنفسك. | This prototype does not read photos (no AI connection). Pick a saved sample or type the ingredients yourself. | Prototype (/prototype) page or button |  |  |
| 382 | nothingToAnalyze | اختر عينة أو اكتب المكونات أولًا. | Pick a sample or type the ingredients first. | Prototype (/prototype) page or button |  |  |
| 383 | resultTitle | نتيجة التحليل | Analysis result | Prototype (/prototype) page or button |  |  |
| 384 | resProduct | اسم المنتج | Product name | Prototype (/prototype) page or button |  |  |
| 385 | resNameUnknown | غير متوفر | Not available | Prototype (/prototype) page or button |  |  |
| 386 | resIngredients | المكونات المستخرجة | Extracted ingredients | Prototype (/prototype) page or button |  |  |
| 387 | resIngredientsManual | المكونات التي أدخلتها | The ingredients you entered | Prototype (/prototype) page or button |  |  |
| 388 | resMayContain | قد يحتوي على | May contain | Prototype (/prototype) page or button |  |  |
| 389 | resAlerts | التنبيهات المرتبطة بملفك الصحي | Alerts linked to your health file | Prototype (/prototype) page or button |  |  |
| 390 | resFlagged | المكون الذي يستدعي الانتباه | The ingredient that needs attention | Prototype (/prototype) page or button |  |  |
| 391 | resWhy | لماذا ظهر هذا التنبيه؟ | Why did this alert appear? | Prototype (/prototype) page or button |  |  |
| 392 | resWhyBecause | لأن ملفك الصحي يتضمن: | Because your health file includes: | Prototype (/prototype) page or button |  |  |
| 393 | resSimple | شرح بسيط | Simple explanation | Prototype (/prototype) page or button |  |  |
| 394 | resSource | مصدر المعلومات الصحية | Source of the health information | Prototype (/prototype) page or button |  |  |
| 395 | resClarity | وضوح البيانات المستخرجة | Clarity of the extracted data | Prototype (/prototype) page or button |  |  |
| 396 | clarityHigh | عالٍ: قراءتان متفقتان | High: two readings agree | Prototype (/prototype) page or button |  |  |
| 397 | clarityMedium | متوسط: قراءة واحدة | Medium: one reading | Prototype (/prototype) page or button |  |  |
| 398 | clarityManual | أدخلتها بنفسك | Entered by you | Prototype (/prototype) page or button |  |  |
| 399 | resCheckedFor | فُحص حسب | Checked for | Prototype (/prototype) page or button |  |  |
| 400 | resUserDemo | مستخدم تجريبي | Demo user | Prototype (/prototype) page or button |  |  |
| 401 | resNoSecondRead | لهذه العينة قراءة محفوظة واحدة فقط، ولا يظهر «لا يوجد تطابق» دون قراءتين متفقتين؛ لذلك لا نستطيع التأكيد. | This sample has only one saved reading, and "no match" is never shown without two agreeing readings, so we cannot confirm. | Prototype (/prototype) page or button |  |  |
| 402 | resUnclearInput | النص قصير أو غير واضح، يرجى إدخال قائمة المكونات كاملة. | The text is short or unclear; please enter the whole ingredient list. | Prototype (/prototype) page or button |  |  |
| 403 | resAnother | تحليل منتج آخر | Analyse another product | Prototype (/prototype) page or button |  |  |
| 404 | resHistory | فتح سجل التحليلات | Open the analysis history | Prototype (/prototype) page or button |  |  |
| 405 | resNotFound | هذه النتيجة غير موجودة في سجلك. | This result is not in your history. | Prototype (/prototype) page or button |  |  |
| 406 | demoTitle | نفس المنتج، تحليل مختلف | The same product, a different analysis | Prototype (/prototype) page or button |  |  |
| 407 | demoLead | اختر منتجًا ثم قارن نتيجته لمستخدمين لهما ملفان صحيان مختلفان. النتيجة تأتي من قواعد محددة مسبقًا وليست عشوائية. | Pick a product, then compare its result for two users with different health files. The result comes from pre-defined rules and is not random. | Prototype (/prototype) page or button |  |  |
| 408 | demoDisclaimer | هذا نموذج تجريبي وليس تقييمًا طبيًا حقيقيًا. | This is a demo prototype and not a real medical assessment. | Prototype (/prototype) page or button |  |  |
| 409 | demoUserG6pd | مستخدم لديه نقص إنزيم G6PD | A user with G6PD deficiency | Prototype (/prototype) page or button |  |  |
| 410 | demoUserWheat | مستخدم لديه حساسية من القمح | A user with a wheat allergy | Prototype (/prototype) page or button |  |  |
| 411 | demoPickProduct | اختر المنتج | Pick the product | Prototype (/prototype) page or button |  |  |
| 412 | demoFlagged | المكونات المنبَّه عليها | Flagged ingredients | Prototype (/prototype) page or button |  |  |
| 413 | demoNone | لا شيء | None | Prototype (/prototype) page or button |  |  |
| 414 | historyTitle | سجل التحليلات | Analysis history | Prototype (/prototype) page or button |  |  |
| 415 | historyEmpty | لا توجد تحليلات بعد. حلل منتجًا ليظهر هنا. | No analyses yet. Analyse a product and it will appear here. | Prototype (/prototype) page or button |  |  |
| 416 | historySample | عينة محفوظة | Saved sample | Prototype (/prototype) page or button |  |  |
| 417 | historyManual | مكونات مكتوبة | Typed ingredients | Prototype (/prototype) page or button |  |  |
| 418 | historyClear | مسح السجل من هذا الجهاز | Clear the history from this device | Prototype (/prototype) page or button |  |  |
| 419 | historyNote | السجل محفوظ على هذا الجهاز فقط. | The history is kept on this device only. | Prototype (/prototype) page or button |  |  |
| 420 | aboutTitle | عن درع كير | About DIRAA CARE | Prototype (/prototype) page or button |  |  |
| 421 | aboutProblemTitle | المشكلة التي يعالجها المشروع | The problem the project addresses | Prototype (/prototype) page or button |  |  |
| 422 | aboutProblem | يصعب على من لديه نقص إنزيم G6PD أو حساسية غذائية أن يعرف وهو أمام الرف ما إذا كان في المنتج مكوّن يهمه. فالملصقات تستخدم صياغات غامضة مثل «دقيق البقوليات»، وتتعدد أسماء المكوّن الواحد، وتختلط التوصيات القوية بتوصيات أضعف دليلًا. | Someone with G6PD deficiency or a food allergy finds it hard to know at the shelf whether a product has an ingredient that matters to them. Labels use vague wording such as "legume flour", one ingredient has many names, and strong advice is mixed with advice with weaker evidence. | Prototype (/prototype) page or button |  |  |
| 423 | aboutHowTitle | كيف يعمل | How it works | Prototype (/prototype) page or button |  |  |
| 424 | aboutHow | تُقرأ قائمة المكونات من الصورة نصًّا، ثم يطابق محرك ثابت الكلمات مع جدول قواعد موثقة وفق ملفك الصحي، فيعرض تنبيهًا أو «غير مؤكد» أو «لا يوجد تطابق»، مع السبب ومستوى الدليل والمصدر. | The ingredient list is read from the photo as text, then a fixed engine matches the words against a table of documented rules for your health file, and shows an alert, "unconfirmed" or "no match", with the reason, the evidence level and the source. | Prototype (/prototype) page or button |  |  |
| 425 | aboutPersonalTitle | لماذا يختلف التحليل الشخصي عن العام؟ | Why does a personal analysis differ from a general one? | Prototype (/prototype) page or button |  |  |
| 426 | aboutPersonal | المكوّن نفسه قد يهمّ شخصًا ولا يهمّ آخر. القمح مثلًا يعني شيئًا لمن لديه حساسية منه، ولا يعني شيئًا لمن لديه نقص G6PD فقط. لذلك نفحص ما سجّلته في ملفك دون سواه. | The same ingredient may matter to one person and not to another. Wheat, for example, means something to someone allergic to it and nothing to someone with G6PD deficiency only. So we check only what you recorded in your file. | Prototype (/prototype) page or button |  |  |
| 427 | aboutSourcesTitle | أهمية المصادر الصحية الموثوقة | Why reliable health sources matter | Prototype (/prototype) page or button |  |  |
| 428 | aboutSources | لكل قاعدة مصدر مسمّى (مثل MedlinePlus ولائحة الاتحاد الأوروبي 1169/2011) ومستوى دليل وحالة مراجعة. القواعد الحالية مسودة وتنتظر مراجعة مختص، ولا نكتب أي معلومة صحية من عندنا. | Every rule has a named source (such as MedlinePlus and EU Regulation 1169/2011), an evidence level and a review status. The current rules are drafts waiting for a specialist, and we write no health information of our own. | Prototype (/prototype) page or button |  |  |
| 429 | aboutToolTitle | أداة مساعدة للتوعية | An awareness aid | Prototype (/prototype) page or button |  |  |
| 430 | aboutTool | درع كير أداة مساعدة للتوعية، وليست بديلًا عن الطبيب أو المختص. النتيجة ليست ضمانًا، ولا تُغني عن قراءة الملصق ومراجعة الطبيب أو الصيدلي. | DIRAA CARE is an awareness aid, not a substitute for a doctor or specialist. A result is not a guarantee and does not replace reading the label and asking a doctor or pharmacist. | Prototype (/prototype) page or button |  |  |
| 431 | aboutLimitsTitle | ما لم يُبنَ بعد | What is not built yet | Prototype (/prototype) page or button |  |  |
| 432 | nb1 | القواعد مسودة ولم يراجعها مختص بعد. | The rules are drafts and no specialist has reviewed them. | Prototype (/prototype) page or button |  |  |
| 433 | nb2 | مجموعة القواعد صغيرة: تغطي G6PD وتسعة أنواع من الحساسية الغذائية فقط، ولا تغطي كل المكونات. | The rule set is small: it covers G6PD and nine food allergy types only, not every ingredient. | Prototype (/prototype) page or button |  |  |
| 434 | nb3 | قراءة الصور تتم بخدمة قراءة على الخادم وقد تخطئ، لذلك تُراجع النتيجة قبل التحليل. لم نستخدم Google Cloud Vision (لا مفتاح له هنا)، والعينات المحفوظة بيانات اختبار. | Photos are read by a reading service on the server and it can be wrong, so you review the text before the analysis. We did not use Google Cloud Vision (there is no key for it here), and the saved samples are test data. | Prototype (/prototype) page or button |  |  |
| 435 | nb4 | الحساسية التي تكتبها بنفسك لا تُفحص لأنه لا توجد قواعد لها. | An allergy you type yourself is not checked because there are no rules for it. | Prototype (/prototype) page or button |  |  |
| 436 | nb5 | النص العربي مسودة ويحتاج إلى مراجعة ناطق أصلي. | The Arabic text is a draft and needs a native reader. | Prototype (/prototype) page or button |  |  |
| 437 | nb6 | لم يُجرَ أي اختبار مع أشخاص من خارج الفريق، ولم يُختبر التطبيق على هاتف حقيقي. | No testing with people outside the team has been done, and the app has not been tested on a real phone. | Prototype (/prototype) page or button |  |  |
| 438 | flowLabel | مراحل التحليل | Analysis stages | Prototype (/prototype) page or button |  |  |
| 439 | flowCapture | تصوير | Photograph | Prototype (/prototype) page or button |  |  |
| 440 | flowExtract | استخراج | Extract | Prototype (/prototype) page or button |  |  |
| 441 | flowReview | مراجعة النص | Review the text | Prototype (/prototype) page or button |  |  |
| 442 | flowAnalyze | تحليل | Analyse | Prototype (/prototype) page or button |  |  |
| 443 | flowResults | النتائج | Results | Prototype (/prototype) page or button |  |  |
| 444 | readPhoto | قراءة الصورة واستخراج المكونات | Read the photo and extract the ingredients | Prototype (/prototype) page or button |  |  |
| 445 | readingPhotoTitle | جارٍ قراءة الصورة… | Reading the photo… | Prototype (/prototype) page or button |  |  |
| 446 | readingPhotoNote | تُرسل الصورة وحدها إلى خدمة القراءة (OCR) ولا تُحفظ، ولا يُرسل ملفك الصحي. | Only the photo is sent to the reading (OCR) service and it is not kept; your health file is not sent. | Prototype (/prototype) page or button |  |  |
| 447 | cancelRead | إلغاء | Cancel | Prototype (/prototype) page or button |  |  |
| 448 | testDataTitle | بيانات اختبار (للتجربة فقط) | Test data (for trying only) | Prototype (/prototype) page or button |  |  |
| 449 | testDataNote | هذه عينات محفوظة مسبقًا لأغراض الاختبار، وليست نتيجة قراءة حقيقية لصورة. | These are samples saved in advance for testing; they are not the result of really reading a photo. | Prototype (/prototype) page or button |  |  |
| 450 | liveTag | قراءة حية من صورتك | Live reading of your photo | Prototype (/prototype) page or button |  |  |
| 451 | sampleTag | عينة اختبار محفوظة (ليست قراءة حقيقية لصورتك) | Saved test sample (not a real reading of your photo) | Prototype (/prototype) page or button |  |  |
| 452 | typedTag | مكونات كتبتها بنفسك | Ingredients you typed yourself | Prototype (/prototype) page or button |  |  |
| 453 | errOffline | لا يوجد اتصال بالإنترنت. القراءة تحتاج إلى اتصال؛ يمكنك إدخال المكونات يدويًا. | There is no internet connection. Reading needs a connection; you can enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 454 | errNetwork | تعذر الاتصال بخدمة القراءة. تحقق من الاتصال ثم أعد المحاولة، أو أدخل المكونات يدويًا. | The reading service could not be reached. Check the connection and try again, or enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 455 | errTimeout | استغرقت القراءة وقتًا طويلًا. أعد المحاولة، أو أدخل المكونات يدويًا. | Reading took too long. Try again, or enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 456 | errBusy | خدمة القراءة مشغولة الآن. أعد المحاولة بعد قليل، أو أدخل المكونات يدويًا. | The reading service is busy. Try again in a moment, or enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 457 | errRate | محاولات كثيرة في وقت قصير. انتظر دقيقة ثم أعد المحاولة. | Too many attempts in a short time. Wait a minute and try again. | Prototype (/prototype) page or button |  |  |
| 458 | errTooLarge | الصورة كبيرة جدًا. التقط صورة أصغر أو أعد التصوير. | The photo is too large. Take a smaller photo or retake it. | Prototype (/prototype) page or button |  |  |
| 459 | errBadType | نوع الملف غير مدعوم. اختر صورة (JPEG أو PNG أو WebP). | The file type is not supported. Choose an image (JPEG, PNG or WebP). | Prototype (/prototype) page or button |  |  |
| 460 | errConfig | خدمة قراءة الصور غير مهيأة على هذا الخادم، لذلك لا نستطيع قراءة الصورة. يمكنك إدخال المكونات يدويًا. | The photo-reading service is not set up on this server, so we cannot read the photo. You can enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 461 | errServer | حدث خطأ في خدمة القراءة. أعد المحاولة أو أدخل المكونات يدويًا. | The reading service had an error. Try again or enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 462 | errUnreadable | لم نتمكن من قراءة قائمة المكونات في الصورة. أعد التصوير بإضاءة أفضل، أو أدخل المكونات يدويًا. | We could not read the ingredient list in the photo. Retake it in better light, or enter the ingredients manually. | Prototype (/prototype) page or button |  |  |
| 463 | noAnalysisDone | لم يُجرَ أي تحليل. | No analysis was done. | Prototype (/prototype) page or button |  |  |
| 464 | retakePhoto | إعادة التصوير | Retake the photo | Prototype (/prototype) page or button |  |  |
| 465 | goManual | إدخال يدوي | Enter manually | Prototype (/prototype) page or button |  |  |
| 466 | reviewTitle | مراجعة النص المستخرج | Review the extracted text | Prototype (/prototype) page or button |  |  |
| 467 | reviewLead | هذا ما قرأناه من الصورة. صحّح أي خطأ قبل التحليل، فقد تخطئ القراءة. | This is what we read from the photo. Correct any mistake before the analysis, because reading can be wrong. | Prototype (/prototype) page or button |  |  |
| 468 | reviewTextLabel | النص المستخرج (يمكنك تعديله) | The extracted text (you can edit it) | Prototype (/prototype) page or button |  |  |
| 469 | reviewTextLabelManual | المكونات | Ingredients | Prototype (/prototype) page or button |  |  |
| 470 | reviewEmptyHint | اكتب المكونات هنا، مفصولة بفواصل أو في أسطر. | Type the ingredients here, separated by commas or on separate lines. | Prototype (/prototype) page or button |  |  |
| 471 | reviewCleaned | المكونات بعد التنظيف | The ingredients after cleaning | Prototype (/prototype) page or button |  |  |
| 472 | reviewEdited | عدّلت النص، لذلك سيُعامل كنص أدخلته بنفسك. | You edited the text, so it will be treated as text you entered yourself. | Prototype (/prototype) page or button |  |  |
| 473 | reviewOneRead | أعادت الخدمة قراءة واحدة فقط لهذه الصورة، فراجع النص جيدًا. | The service returned only one reading of this photo, so check the text carefully. | Prototype (/prototype) page or button |  |  |
| 474 | reviewNeedText | اكتب المكونات أو أعد التصوير أولًا. | Type the ingredients or retake the photo first. | Prototype (/prototype) page or button |  |  |
| 475 | reviewImage | صورة المنتج | The product photo | Prototype (/prototype) page or button |  |  |
| 476 | resInputSource | مصدر المكونات | Source of the ingredients | Prototype (/prototype) page or button |  |  |
| 477 | resImage | صورة المنتج | Product photo | Prototype (/prototype) page or button |  |  |
| 478 | resImageNote | لا تُحفظ الصور: تُعرض هنا خلال هذه الجلسة فقط. | Photos are not kept: it is shown here for this session only. | Prototype (/prototype) page or button |  |  |
| 479 | resMatched | المكونات التي تطابقت مع قواعد صحية | Ingredients that matched health rules | Prototype (/prototype) page or button |  |  |
| 480 | resEdit | تعديل المكونات وإعادة التحليل | Edit the ingredients and analyse again | Prototype (/prototype) page or button |  |  |
| 481 | resUnverified | مكونات لم نتمكن من التحقق منها | Ingredients we could not verify | Prototype (/prototype) page or button |  |  |
| 482 | resUnverifiedNone | لا توجد. | None. | Prototype (/prototype) page or button |  |  |
| 483 | resOthers | باقي المكونات لا تغطيها القواعد الحالية، ولا يعني ذلك أنها بلا أثر. | The other ingredients are not covered by the current rules, which does not mean they have no effect. | Prototype (/prototype) page or button |  |  |
| 484 | evTitle | بطاقة الدليل الصحي | Health evidence card | Prototype (/prototype) page or button |  |  |
| 485 | evIngredient | المكوّن | Ingredient | Prototype (/prototype) page or button |  |  |
| 486 | evCondition | الحالة الصحية المرتبطة | The linked health condition | Prototype (/prototype) page or button |  |  |
| 487 | evWhy | سبب ظهور التنبيه | Why the alert appeared | Prototype (/prototype) page or button |  |  |
| 488 | evSimple | شرح مبسط | Simple explanation | Prototype (/prototype) page or button |  |  |
| 489 | evSource | المصدر الطبي | Medical source | Prototype (/prototype) page or button |  |  |
| 490 | evQuote | اقتباس من المصدر | Quote from the source | Prototype (/prototype) page or button |  |  |
| 491 | evOpenSource | فتح المصدر | Open the source | Prototype (/prototype) page or button |  |  |
| 492 | evReliability | موثوقية استخراج المكوّن من الصورة | Reliability of extracting the ingredient from the photo | Prototype (/prototype) page or button |  |  |
| 493 | relHigh | عالية: ظهر في القراءتين | High: it appeared in both readings | Prototype (/prototype) page or button |  |  |
| 494 | relMedium | متوسطة: ظهر في قراءة واحدة | Medium: it appeared in one reading | Prototype (/prototype) page or button |  |  |
| 495 | relUser | من نص أدخلته أو عدّلته أنت | From text you entered or edited | Prototype (/prototype) page or button |  |  |
| 496 | evReview | حالة المراجعة | Review state | Prototype (/prototype) page or button |  |  |
| 497 | stateDocumented | تنبيه موثق | Documented alert | Prototype (/prototype) page or button |  |  |
| 498 | stateNeedsReview | يحتاج مراجعة | Needs review | Prototype (/prototype) page or button |  |  |
| 499 | stateInsufficient | معلومات غير كافية | Insufficient information | Prototype (/prototype) page or button |  |  |
| 500 | stateDraftNote | القاعدة مسودة بانتظار مراجعة مختص. | The rule is a draft waiting for a specialist. | Prototype (/prototype) page or button |  |  |
| 501 | evNoSource | لا يوجد مصدر موثق لهذه القاعدة بعد، لذلك لا يُعرض تنبيه. | This rule has no documented source yet, so no alert is shown. | Prototype (/prototype) page or button |  |  |
| 502 | regSection1 | ١. الحساب (محاكاة) | 1. The account (simulation) | Prototype (/prototype) page or button |  |  |
| 503 | regSection2 | ٢. الملف الصحي | 2. The health file | Prototype (/prototype) page or button |  |  |
| 504 | demoRulesNote | تختلف النتائج فقط حين تنطبق قاعدة موثقة على الحالة. لا نفترض أن كل المكسرات أو البقوليات تشكل خطرًا على كل من لديه نقص G6PD. | Results differ only when a documented rule applies to the condition. We do not assume that all nuts or legumes are a risk for everyone with G6PD deficiency. | Prototype (/prototype) page or button |  |  |
| 505 | demoTestData | المنتج هنا عينة اختبار محفوظة، وليس قراءة حقيقية لصورة. | The product here is a saved test sample, not a real reading of a photo. | Prototype (/prototype) page or button |  |  |
| 506 | historyPhoto | قراءة حية | Live reading | Prototype (/prototype) page or button |  |  |
| 507 | back | رجوع | Back | Prototype (/prototype) page or button |  |  |
| 508 | save | حفظ | Save | Prototype (/prototype) page or button |  |  |
| 509 | cancel | إلغاء | Cancel | Prototype (/prototype) page or button |  |  |
| 510 | footerNote | درع كير: نموذج أولي لأغراض العرض. | DIRAA CARE: a prototype for demonstration. | Prototype (/prototype) page or button |  |  |
| 511 | statusLabelAlert | تنبيه | Alert | Prototype (/prototype) page or button |  |  |
| 512 | statusLabelUnsure | غير مؤكد | Unconfirmed | Prototype (/prototype) page or button |  |  |
| 513 | statusLabelNoMatch | لا يوجد تطابق | No match | Prototype (/prototype) page or button |  |  |
| 514 | statusLabelNoChecks | لم يُفحص | Not checked | Prototype (/prototype) page or button |  |  |
| 515 | mayContainTag | ورد في سطر «قد يحتوي» | Found in a "may contain" line | Prototype (/prototype) page or button |  |  |
| 516 | altHome | شعار درع كير ورسم لقائمة مكونات داخل إطار مسح | The DIRAA CARE logo and a drawing of an ingredient list in a scan frame | Prototype (/prototype) page or button |  |  |

## Rules (data/rules.json): g6pd-fava

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 517 | explanation_ar | تقول MedlinePlus Genetics (ترجمة أولية بانتظار مراجعة ناطق أصلي): «قد يحدث فقر الدم الانحلالي أيضًا بعد تناول الفول العريض أو استنشاق غبار طلع نباتات الفول (وهو تفاعل يُسمّى الفوال).» | MedlinePlus Genetics says: “Hemolytic anemia can also occur after eating fava beans or inhaling pollen from fava plants (a reaction called favism).” | Result card: reason text |  |  |
| 518 | variant (Uncertain if followed by an unknown word) | فول | fava / broad bean (also the general word for beans) | Matching: Arabic wording that triggers this rule |  |  |
| 519 | variant | فول عريض | broad bean | Matching: Arabic wording that triggers this rule |  |  |
| 520 | variant | باقلاء | broad bean (fava) | Matching: Arabic wording that triggers this rule |  |  |
| 521 | exclusion | فول سوداني | peanut (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 522 | exclusion | فول الصويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |
| 523 | exclusion | فول صويا | soybean (excluded: not fava) | Matching: phrase that must NOT trigger the fava rule |  |  |

## Rules (data/rules.json): g6pd-legume-unspecified

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 524 | uncertain_reason_ar | لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول. | The label doesn't say which legume this is, so we can't tell whether it contains fava. | Result card: reason text for Uncertain |  |  |
| 525 | variant | دقيق البقوليات | legume flour | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): g6pd-chickpea

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 526 | explanation_ar | تنصح بعض الإرشادات المحلية بالحذر من الحمص لدى المصابين بنقص إنزيم G6PD، لكن الأدلة محدودة أو متضاربة. | Some local advice suggests caution with chickpeas for G6PD deficiency, but the evidence is limited or conflicting. | Result card: reason text |  |  |
| 527 | variant | حمص | chickpea | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-milk

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 528 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحليب ومنتجاته (بما في ذلك اللاكتوز)». | EU Regulation (EU) No 1169/2011, Annex II lists “Milk and products thereof (including lactose)” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 529 | variant | حليب | milk | Matching: Arabic wording that triggers this rule |  |  |
| 530 | variant | لاكتوز | lactose | Matching: Arabic wording that triggers this rule |  |  |
| 531 | variant | مصل اللبن | whey | Matching: Arabic wording that triggers this rule |  |  |
| 532 | variant | كازين | casein | Matching: Arabic wording that triggers this rule |  |  |
| 533 | variant | كازينات | caseinate | Matching: Arabic wording that triggers this rule |  |  |
| 534 | variant | زبدة | butter | Matching: Arabic wording that triggers this rule |  |  |
| 535 | variant | كريمة | cream | Matching: Arabic wording that triggers this rule |  |  |
| 536 | variant | قشدة | cream (clotted / dairy cream) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-egg

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 537 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «البيض ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Eggs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 538 | variant | بيض | egg | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-peanut

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 539 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الفول السوداني ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Peanuts and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 540 | variant | فول سوداني | peanut (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-tree_nuts

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 541 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «المكسرات، وهي: اللوز والبندق والجوز والكاجو والبيكان وجوز البرازيل والفستق الحلبي والمكاديميا، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Nuts, namely: almonds (Amygdalus communis L.), hazelnuts (Corylus avellana), walnuts (Juglans regia), cashews (Anacardium occidentale), pecan nuts (Carya illinoinensis (Wangenh.) K. Koch), Brazil nuts (Bertholletia excelsa), pistachio nuts (Pistacia vera), macadamia or Queensland nuts (Macadamia ternifolia), and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 542 | variant | مكسرات | nuts | Matching: Arabic wording that triggers this rule |  |  |
| 543 | variant | لوز | almond | Matching: Arabic wording that triggers this rule |  |  |
| 544 | variant | بندق | hazelnut | Matching: Arabic wording that triggers this rule |  |  |
| 545 | variant | كاجو | cashew | Matching: Arabic wording that triggers this rule |  |  |
| 546 | variant | بيكان | pecan | Matching: Arabic wording that triggers this rule |  |  |
| 547 | variant | جوز البرازيل | Brazil nut | Matching: Arabic wording that triggers this rule |  |  |
| 548 | variant | فستق حلبي | pistachio | Matching: Arabic wording that triggers this rule |  |  |
| 549 | variant | مكاديميا | macadamia | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-wheat

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 550 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «الحبوب المحتوية على الغلوتين، وهي: القمح والجاودار والشعير والشوفان والسبلت والكاموت أو سلالاتها الهجينة، ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Cereals containing gluten, namely: wheat, rye, barley, oats, spelt, kamut or their hybridised strains, and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 551 | variant | قمح | wheat | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-soy

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 552 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «فول الصويا ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Soybeans and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 553 | variant | فول الصويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 554 | variant | فول صويا | soybean (excluded: not fava) | Matching: Arabic wording that triggers this rule |  |  |
| 555 | variant | صويا | soy | Matching: Arabic wording that triggers this rule |  |  |
| 556 | variant | ليسيثين الصويا | soy lecithin | Matching: Arabic wording that triggers this rule |  |  |
| 557 | variant | ليسيتين الصويا | soy lecithin (alternative spelling) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-fish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 558 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «السمك ومنتجاته». | EU Regulation (EU) No 1169/2011, Annex II lists “Fish and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 559 | variant | سمك | fish | Matching: Arabic wording that triggers this rule |  |  |
| 560 | variant | أسماك | fish (plural) | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-shellfish

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 561 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «القشريات ومنتجاتها؛ الرخويات ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Crustaceans and products thereof; Molluscs and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 562 | variant | قشريات | crustaceans | Matching: Arabic wording that triggers this rule |  |  |
| 563 | variant | رخويات | molluscs | Matching: Arabic wording that triggers this rule |  |  |
| 564 | variant | روبيان | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 565 | variant | جمبري | shrimp / prawn | Matching: Arabic wording that triggers this rule |  |  |
| 566 | variant | سلطعون | crab | Matching: Arabic wording that triggers this rule |  |  |
| 567 | variant | كركند | lobster / crayfish | Matching: Arabic wording that triggers this rule |  |  |

## Rules (data/rules.json): allergy-sesame

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 568 | explanation_ar | تدرج اللائحة الأوروبية (EU) رقم 1169/2011، الملحق II (ترجمة أولية بانتظار مراجعة ناطق أصلي)، ضمن المواد المسببة للحساسية أو عدم التحمل: «بذور السمسم ومنتجاتها». | EU Regulation (EU) No 1169/2011, Annex II lists “Sesame seeds and products thereof” among the substances causing allergies or intolerances. | Result card: reason text |  |  |
| 569 | variant | سمسم | sesame | Matching: Arabic wording that triggers this rule |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-dapsone

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 570 | active_ingredient_ar | دابسون | dapsone | Not shown yet (the matched wording is shown instead) |  |  |
| 571 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «دابسون وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “dapsone and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 572 | name | دابسون | dapsone | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-methylene-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 573 | active_ingredient_ar | أزرق الميثيلين | methylene blue | Not shown yet (the matched wording is shown instead) |  |  |
| 574 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق الميثيلين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “methylene blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 575 | name | أزرق الميثيلين | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |
| 576 | name | ميثيلين بلو | methylene blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-nitrofurantoin

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 577 | active_ingredient_ar | نيتروفورانتوين | nitrofurantoin | Not shown yet (the matched wording is shown instead) |  |  |
| 578 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «نيتروفورانتوين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “nitrofurantoin and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 579 | name | نيتروفورانتوين | nitrofurantoin | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-pegloticase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 580 | active_ingredient_ar | بيغلوتيكاز | pegloticase | Not shown yet (the matched wording is shown instead) |  |  |
| 581 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بيغلوتيكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “pegloticase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 582 | name | بيغلوتيكاز | pegloticase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-primaquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 583 | active_ingredient_ar | بريماكين | primaquine | Not shown yet (the matched wording is shown instead) |  |  |
| 584 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «بريماكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “primaquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 585 | name | بريماكين | primaquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-rasburicase

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 586 | active_ingredient_ar | راسبوريكاز | rasburicase | Not shown yet (the matched wording is shown instead) |  |  |
| 587 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «راسبوريكاز وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “rasburicase and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 588 | name | راسبوريكاز | rasburicase | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-tafenoquine

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 589 | active_ingredient_ar | تافينوكين | tafenoquine | Not shown yet (the matched wording is shown instead) |  |  |
| 590 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «تافينوكين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “tafenoquine and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 591 | name | تافينوكين | tafenoquine | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Medicine rules (data/medicine-rules.json): g6pd-med-toluidine-blue

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 592 | active_ingredient_ar | أزرق التولويدين | toluidine blue | Not shown yet (the matched wording is shown instead) |  |  |
| 593 | explanation_ar | تدرج إرشادات CPIC الخاصة بالأدوية في سياق النمط الجيني لإنزيم G6PD (ترجمة أولية بانتظار مراجعة ناطق أصلي) «أزرق التولويدين وG6PD» ضمن «التوصيات القابلة للتنفيذ». | CPIC: Expanded Clinical Pharmacogenetics Implementation Consortium Guideline for Medication Use in the Context of G6PD Genotype, lists “toluidine blue and G6PD” under “With Actionable Recommendations”. | Medicine result card: reason text |  |  |
| 594 | name | أزرق التولويدين | toluidine blue | Matching: Arabic name that counts as this medicine ingredient |  |  |

## Matching lists (src/engine/normalize.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 595 | may-contain marker | قد يحتوي | may contain | Matching: starts the "may contain" part of a label |  |  |
| 596 | may-contain marker | قد تحتوي | may contain (feminine form) | Matching: starts the "may contain" part of a label |  |  |
| 597 | may-contain marker | اثار من | traces of | Matching: starts the "may contain" part of a label |  |  |
| 598 | heading word | المكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 599 | heading word | مكونات | ingredients | Matching: heading before the ingredient list, ignored |  |  |
| 600 | prefix | وبال | and + with + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 601 | prefix | وال | and + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 602 | prefix | بال | with/in + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 603 | prefix | لل | for + the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 604 | prefix | ال | the | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 605 | prefix | و | and | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 606 | prefix | ب | with / in | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |
| 607 | prefix | ل | for / to | Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول" |  |  |

## Forbidden-word list (src/engine/safetyWords.ts)

| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |
| --- | --- | --- | --- | --- | --- | --- |
| 608 | forbidden word | امن | safe / secure | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 609 | forbidden word | امنه | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 610 | forbidden word | امنة | safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 611 | forbidden word | امنين | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 612 | forbidden word | امنون | safe (pl.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 613 | forbidden word | مامون | trusted / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 614 | forbidden word | مامونه | trusted / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 615 | forbidden word | امان | safety / security | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 616 | forbidden word | سالم | sound / safe | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 617 | forbidden word | سالمه | sound / safe (f.) | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |
| 618 | forbidden word | سليم | sound / healthy | Never shown. A test fails if any of these appears in the app text (normalised spelling). |  |  |

Total: 618 Arabic strings.
