// ALL safety-relevant sentences live here (CLAUDE.md safety rules 1 to 4). Result text is built from
// rule fields and this file only, never from model output.
// Tests scan these strings for forbidden words and check the not-a-guarantee and draft-rules lines.
// Arabic wording is a DRAFT and needs native-speaker review.

export type Lang = 'en' | 'ar';
export type EvidenceLevel = 'Established' | 'Limited or conflicting' | 'Not reviewed' | 'Not applicable';

export interface SafetyStrings {
  resultLabel: { alert: string; uncertain: string; nothing_found: string };
  alertHeadline: string;
  uncertainHeadline: string;
  nothingHeadline: string;
  /** Mandatory on every Nothing found result (safety rule 2). */
  notGuarantee: string;
  scope: string;
  /** Mandatory on every result (safety rule 4, while rules are drafts). */
  draftBadge: string;
  medicalNote: string;
  /** Short line on every result screen. */
  checkDoctor: string;
  /** Tag shown on every demo result (a saved example, not a live scan). */
  demoTag: string;
  aboutTitle: string;
  aboutPoints: string[];
  checkAdvice: string;
  onLabel: string;
  mayContainNote: string;
  unclearWording: string;
  evidenceLabel: string;
  evidenceLevels: Record<Exclude<EvidenceLevel, 'Not applicable'>, string>;
  sourceLabel: string;
  linkToBeConfirmed: string;
  sourceToBeSupplied: string;
  openInNewTab: string;
  labelLimitNote: string;
  explanationPending: string;
  retakeHeadline: string;
  retakeBody: string;
  retakeTips: string[];
  privacyLine: string;
  /** The /showcase route (a local simulation with saved results). */
  showcase: {
    /** Shown on every showcase screen. */
    badge: string;
    /** Above the registration form (owner wording, 30 Nov 2026). */
    simulationLabel: string;
    consent: string;
    /** Marks a result as a saved sample, never a live scan. */
    savedSample: string;
    limitsTitle: string;
    /** What is not built or not tested yet. */
    notBuilt: string[];
  };
  /** The /prototype pages (an interactive prototype; saved samples plus the real matching engine on typed text). */
  prototype: {
    /** The three result statuses (owner wording, 30 Nov 2026). The "nothing found" one is always followed by notGuarantee. */
    alertStatus: string;
    noMatchStatus: string;
    unsureStatus: string;
    /** Profile has no condition selected: nothing is checked. */
    noChecks: string;
    /** Shown on every page. */
    disclaimer: string;
    /** On the profile form: what the file is for. */
    purpose: string;
    emailNote: string;
    /** An allergy the user typed has no rules in the table, so it is not checked. */
    otherAllergyNote: string;
    /** Ingredients the user typed themselves (not read by AI). */
    manualNote: string;
  };
  /** Used when a result has no G6PD rule (allergy-only results). */
  uncertainHeadlineGeneric: string;
  /** Medicine check. These are the ONLY outcomes; none of them says a medicine is OK to take. */
  medicine: {
    concernHeadline: string; // a rule matches the profile
    noMatchHeadline: string; // not in our table, or not readable as a known ingredient
    noConcernHeadline: string; // two reads agree AND the table has an entry with no concern
    /** Mandatory under the no-concern headline. */
    notApproval: string;
    resultLabel: { known_concern: string; no_match: string; no_concern_found: string };
    scope: string;
  };
}

export const safetyStrings: Record<Lang, SafetyStrings> = {
  en: {
    resultLabel: { alert: 'Alert', uncertain: 'Uncertain', nothing_found: 'Nothing found' },
    alertHeadline: 'Found on the label',
    uncertainHeadline: 'This may contain something relevant to G6PD.',
    nothingHeadline: 'We found no known triggers in the text we could read.',
    notGuarantee: 'This is not a guarantee. We only check a small list of ingredients, and some text may not have been read.',
    scope: 'Based on the text we could read.',
    draftBadge: 'Draft rules, pending specialist review',
    medicalNote: 'This app gives information only.',
    checkDoctor: 'Check with your doctor or pharmacist for medical advice.',
    demoTag: 'Demo example (saved result, sample label)',
    aboutTitle: 'How this works and its limits',
    aboutPoints: [
      'An AI reads the ingredient text from your photo. It only reads; it does not decide.',
      'Fixed rules decide what to flag. The rules are drafts, pending specialist review.',
      'Results are not a guarantee. We only check a small list of ingredients, and some text may not be read.',
      'We do not keep your photo, and your profile stays on this phone.',
      'Check with your doctor or pharmacist for medical advice.',
    ],
    checkAdvice: 'If you are unsure, check with the maker or ask a doctor or pharmacist.',
    onLabel: 'On the label',
    mayContainNote: 'Found in a “may contain” line, so traces may be present.',
    unclearWording: 'The wording on the label is not specific, so we cannot tell exactly what it refers to.',
    evidenceLabel: 'Evidence level',
    evidenceLevels: { Established: 'Established', 'Limited or conflicting': 'Limited or conflicting', 'Not reviewed': 'Not reviewed' },
    sourceLabel: 'Source',
    linkToBeConfirmed: '(link to be confirmed)',
    sourceToBeSupplied: 'Source to be supplied',
    openInNewTab: 'opens in a new tab',
    labelLimitNote: 'This is a limit of the label, not a medical claim.',
    explanationPending: 'Explanation to be added after specialist review.',
    retakeHeadline: 'We couldn’t read this clearly.',
    retakeBody: 'Please retake the photo.',
    retakeTips: ['Use good light and avoid glare.', 'Keep the label flat.', 'Fill the frame with the ingredient list.'],
    privacyLine: 'Your profile stays on this phone. We don’t make accounts and we don’t keep photos.',
    showcase: {
      badge: 'Showcase demo (simulation, saved results)',
      simulationLabel: 'Demo simulation: no account is created and your data is not sent',
      consent: 'I agree to save this file on this device only, for the demo.',
      savedSample: 'Saved sample, not a live scan',
      limitsTitle: 'Not built or not tested yet',
      notBuilt: [
        'The rules are drafts and no specialist has reviewed them.',
        'The rule set is small: it does not cover every ingredient or every medicine.',
        'The Arabic text is a draft and needs a native reader.',
        'No testing with people outside the team has been done.',
        'The app has not been tested on a real phone: camera, install and offline use.',
        'Reading photos with AI can fail in poor light or on curved packs.',
        'This showcase reads no photos: its results are saved samples, not live scans.',
        'The medicines you list are kept on your device only and are not used in checks yet.',
      ],
    },
    prototype: {
      alertStatus: 'Health alert: an ingredient needs review.',
      noMatchStatus: 'No match was found in the available information rules.',
      unsureStatus: 'Some ingredients could not be confirmed.',
      noChecks: 'Your file has no specific condition, so nothing was checked.',
      disclaimer: 'Demo prototype, not a real medical assessment. Information only: ask a doctor or pharmacist.',
      purpose: 'The health file is used only to personalise product analysis, and it stays on this device.',
      emailNote: 'Demo data: use a sample address such as name@example.com. It is not sent or verified.',
      otherAllergyNote: 'We have no rules for the allergy you typed, so it was not checked.',
      manualNote: 'These ingredients were typed by you, not read from a photo.',
    },
    uncertainHeadlineGeneric: 'This may contain something relevant to your profile.',
    medicine: {
      concernHeadline: 'Known concern, ask a pharmacist or doctor',
      noMatchHeadline: 'We could not match this medicine to our rules. Ask a pharmacist or doctor.',
      noConcernHeadline: 'No concern found in our rules; this is not approval',
      notApproval: 'This is not approval to take this medicine. Ask a pharmacist or doctor.',
      resultLabel: { known_concern: 'Known concern', no_match: 'Not matched', no_concern_found: 'No concern found' },
      scope: 'Based on the medicine name and active ingredient we could read.',
    },
  },
  ar: {
    resultLabel: { alert: 'تنبيه', uncertain: 'غير مؤكد', nothing_found: 'لم نجد شيئًا' },
    alertHeadline: 'وُجد على الملصق',
    uncertainHeadline: 'قد يحتوي هذا المنتج على شيء ذي صلة بنقص G6PD.',
    nothingHeadline: 'لم نجد مكوّنات معروفة ذات صلة في النص الذي أمكن قراءته.',
    notGuarantee: 'هذا ليس ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يكون كل النص قد قُرئ.',
    scope: 'بناءً على النص الذي أمكن قراءته.',
    draftBadge: 'قواعد مسودة، بانتظار مراجعة مختص',
    medicalNote: 'هذا التطبيق للمعلومات فقط.',
    checkDoctor: 'راجع طبيبك أو الصيدلي للحصول على نصيحة طبية.',
    demoTag: 'مثال توضيحي (نتيجة محفوظة، ملصق تجريبي)',
    aboutTitle: 'كيف يعمل هذا التطبيق وحدوده',
    aboutPoints: [
      'يقرأ الذكاء الاصطناعي نص المكوّنات من صورتك. هو يقرأ فقط ولا يقرر.',
      'قواعد ثابتة هي التي تحدد ما يُنبَّه إليه. هذه القواعد أولية وبانتظار مراجعة المختصين.',
      'النتائج ليست ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يُقرأ كل النص.',
      'لا نحتفظ بصورتك، ويبقى ملفك على هذا الهاتف.',
      'راجع طبيبك أو الصيدلي للحصول على نصيحة طبية.',
    ],
    checkAdvice: 'إذا كنت غير متأكد، اسأل الشركة المصنّعة أو الطبيب أو الصيدلي.',
    onLabel: 'كما ظهر على الملصق',
    mayContainNote: 'ورد في سطر «قد يحتوي»، لذلك قد توجد آثار منه.',
    unclearWording: 'الصياغة على الملصق غير محددة، لذلك لا نعرف بالضبط إلى ماذا تشير.',
    evidenceLabel: 'مستوى الدليل',
    evidenceLevels: { Established: 'راسخ', 'Limited or conflicting': 'محدود أو متضارب', 'Not reviewed': 'لم تتم مراجعته' },
    sourceLabel: 'المصدر',
    linkToBeConfirmed: '(الرابط قيد التأكيد)',
    sourceToBeSupplied: 'سيُضاف المصدر',
    openInNewTab: 'يُفتح في تبويب جديد',
    labelLimitNote: 'هذا قيد في الملصق نفسه، وليس ادعاءً طبيًا.',
    explanationPending: 'سيُضاف التفسير بعد مراجعة المختصين.',
    retakeHeadline: 'لم نتمكن من قراءة الصورة بوضوح.',
    retakeBody: 'يرجى إعادة التقاط الصورة.',
    retakeTips: ['استخدم إضاءة جيدة وتجنب الانعكاس.', 'اجعل الملصق مسطّحًا.', 'اجعل قائمة المكوّنات تملأ الإطار.'],
    privacyLine: 'ملفك يبقى على هذا الهاتف. لا ننشئ حسابات ولا نحتفظ بالصور.',
    showcase: {
      badge: 'عرض تجريبي (محاكاة، نتائج محفوظة)',
      simulationLabel: 'محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك',
      consent: 'أوافق على حفظ هذا الملف على هذا الجهاز فقط، لأغراض العرض التجريبي.',
      savedSample: 'نتيجة محفوظة، وليست فحصًا حيًّا',
      limitsTitle: 'ما لم يُبنَ أو لم يُختبر بعد',
      notBuilt: [
        'القواعد مسودة ولم يراجعها مختص بعد.',
        'مجموعة القواعد صغيرة: لا تغطي كل المكوّنات ولا كل الأدوية.',
        'النص العربي مسودة ويحتاج إلى مراجعة ناطق أصلي.',
        'لم يُجرَ أي اختبار مع أشخاص من خارج الفريق.',
        'لم يُختبر التطبيق على هاتف حقيقي بعد: الكاميرا والتثبيت والعمل دون إنترنت.',
        'قراءة الصور بالذكاء الاصطناعي قد تفشل مع الإضاءة السيئة أو العبوات المنحنية.',
        'هذا العرض لا يقرأ صورًا: نتائجه محفوظة مسبقًا وليست فحصًا حيًّا.',
        'الأدوية التي تسجلها تبقى على جهازك فقط ولا تُستخدم في الفحص بعد.',
      ],
    },
    prototype: {
      alertStatus: 'تنبيه صحي: مكون يحتاج إلى مراجعة.',
      noMatchStatus: 'لم يتم العثور على تطابق ضمن قواعد المعلومات المتاحة.',
      unsureStatus: 'تعذر التأكد من بعض المكونات.',
      noChecks: 'ملفك الصحي لا يتضمن حالة محددة، لذلك لم يُفحص شيء.',
      disclaimer: 'نموذج تجريبي وليس تقييمًا طبيًا حقيقيًا. للمعلومات فقط: اسأل طبيبك أو الصيدلي.',
      purpose: 'يُستخدم الملف الصحي لتخصيص تحليل المنتجات فقط، ويبقى على هذا الجهاز.',
      emailNote: 'بيانات تجريبية: استخدم عنوانًا تجريبيًا مثل name@example.com. لا يُرسل ولا يُتحقق منه.',
      otherAllergyNote: 'لا تتوفر لدينا قواعد للحساسية التي كتبتها، لذلك لم تُفحص.',
      manualNote: 'هذه المكونات كتبتها بنفسك، ولم تُقرأ من صورة.',
    },
    uncertainHeadlineGeneric: 'قد يحتوي هذا المنتج على شيء ذي صلة بملفك.',
    medicine: {
      concernHeadline: 'مصدر قلق معروف، اسأل الصيدلي أو الطبيب',
      noMatchHeadline: 'لم نتمكن من مطابقة هذا الدواء مع قواعدنا. اسأل الصيدلي أو الطبيب.',
      noConcernHeadline: 'لم نجد ما يثير القلق في قواعدنا؛ هذا ليس موافقة',
      notApproval: 'هذا ليس موافقة على تناول هذا الدواء. اسأل الصيدلي أو الطبيب.',
      resultLabel: { known_concern: 'مصدر قلق معروف', no_match: 'لم تتم المطابقة', no_concern_found: 'لا يوجد ما يثير القلق' },
      scope: 'بناءً على اسم الدواء والمادة الفعالة اللذين أمكن قراءتهما.',
    },
  },
};
