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
  },
  ar: {
    resultLabel: { alert: 'تنبيه', uncertain: 'غير مؤكد', nothing_found: 'لم نجد شيئًا' },
    alertHeadline: 'وُجد على الملصق',
    uncertainHeadline: 'قد يحتوي هذا المنتج على شيء ذي صلة بنقص G6PD.',
    nothingHeadline: 'لم نجد مكوّنات معروفة ذات صلة في النص الذي أمكن قراءته.',
    notGuarantee: 'هذا ليس ضمانًا. نحن نتحقق من قائمة صغيرة من المكوّنات فقط، وقد لا يكون كل النص قد قُرئ.',
    scope: 'بناءً على النص الذي أمكن قراءته.',
    draftBadge: 'قواعد أولية بانتظار مراجعة المختصين',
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
  },
};
