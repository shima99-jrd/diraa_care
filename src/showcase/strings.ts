// Arabic text of the /showcase route. Every entry is [Arabic, English meaning]: the English meaning is only used by
// docs/ARABIC_REVIEW.md (for the native reader). ALL of this Arabic is a DRAFT and needs native review.
// Safety sentences (the badge, the simulation label, the limits list, result and medicine sentences) live in
// src/i18n/safetyStrings.ts, never here. A test scans every string below for the forbidden words (rule 1).
type Pair = readonly [string, string];

export interface StepText {
  eyebrow: Pair;
  title: Pair;
  body: Pair;
  cards: readonly [Pair, Pair][]; // [label, text]
  say: Pair;
  chip: Pair;
}

export const STEP_IDS = ['file', 'food', 'how', 'result', 'double', 'medicine', 'history', 'limits'] as const;
export type StepId = (typeof STEP_IDS)[number];

const STEPS: Record<StepId, StepText> = {
  file: {
    eyebrow: ['١ • الملف الطبي', '1 • Medical file'],
    chip: ['الملف', 'File'],
    title: ['ابدأ بالشخص، لا بالجهاز', 'Start with the person, not the device'],
    body: ['يبدأ درعة كير بملف طبي تسجّل فيه حالتك: نقص إنزيم G6PD والحساسية الغذائية. لا يفحص التطبيق إلا ما سجّلته.', 'DIRAA CARE starts with a medical file where you record your condition: G6PD deficiency and food allergies. The app checks only what you recorded.'],
    cards: [
      [['G6PD أولًا', 'G6PD first'], ['تُسجَّل حالة G6PD في أول القائمة.', 'G6PD status comes first in the list.']],
      [['على جهازك فقط', 'On your device only'], ['يُحفظ الملف في هذا المتصفح ولا يُرسل إلى أي خادم.', 'The file is kept in this browser and sent to no server.']],
      [['محاكاة', 'Simulation'], ['التسجيل هنا محاكاة: لا حساب ولا كلمة مرور.', 'Registration here is a simulation: no account, no password.']],
    ],
    say: ['ما تسجله هنا هو ما تفحصه القواعد لاحقًا، ولا شيء غيره.', 'What you record here is what the rules check later, nothing else.'],
  },
  food: {
    eyebrow: ['٢ • فحص منتج', '2 • Scan a product'],
    chip: ['فحص منتج', 'Product'],
    title: ['صورة واحدة لقائمة المكوّنات', 'One photo of the ingredient list'],
    body: ['في التطبيق الحقيقي تُصوَّر قائمة المكوّنات. في هذا العرض تختار منتجًا تجريبيًّا محفوظًا: لا تُقرأ صورة ولا يُستدعى أي نموذج.', 'In the real app you photograph the ingredient list. In this showcase you pick a saved demo product: no photo is read and no model is called.'],
    cards: [
      [['ثلاثة منتجات', 'Three products'], ['واحد فيه تنبيه، وواحد غير مؤكد، وواحد لا شيء ملحوظ فيه.', 'One gives an Alert, one Uncertain, one Nothing found.']],
      [['ملصقات عيّنة', 'Sample labels'], ['هي ملصقات مولّدة للتجربة وليست منتجات حقيقية.', 'They are generated sample labels, not real products.']],
      [['صورة غير واضحة', 'Unclear photo'], ['إن تعذّرت القراءة نطلب إعادة التصوير بدل التخمين.', 'When reading fails we ask for a retake instead of guessing.']],
    ],
    say: ['عندما لا نستطيع القراءة، نطلب صورة جديدة ولا نخمّن.', 'When we cannot read, we ask for a new photo and do not guess.'],
  },
  how: {
    eyebrow: ['٣ • كيف يعمل', '3 • How it works'],
    chip: ['القراءة', 'Reading'],
    title: ['صورة، قراءة، جدول قواعد، نتيجة', 'Photo, reading, rules table, result'],
    body: ['تُقرأ الصورة نصًّا بالعربية والإنجليزية، ثم يطابق محرك ثابت الكلمات مع جدول القواعد حسب ملفك. لكل قاعدة مصدر مسمّى ومستوى دليل وحالة مراجعة.', 'The photo is read as text in Arabic and English, then a fixed engine matches the words against the rules table for your file. Every rule has a named source, an evidence level and a review status.'],
    cards: [
      [['١ صورة', '1 Photo'], ['تصوير قائمة المكوّنات.', 'Photographing the ingredient list.']],
      [['٢ قراءة', '2 Reading'], ['يحوّل الذكاء الاصطناعي الصورة إلى نص فقط.', 'The AI turns the photo into text only.']],
      [['٣ قواعد', '3 Rules'], ['جدول ثابت هو الذي يقرر: تنبيه أو غير مؤكد أو لا شيء ملحوظ.', 'A fixed table decides: Alert, Uncertain or Nothing found.']],
    ],
    say: ['الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر.', 'AI reads, the documented rules decide.'],
  },
  result: {
    eyebrow: ['٤ • النتيجة', '4 • The result'],
    chip: ['النتيجة', 'Result'],
    title: ['ثلاث نتائج بأشكال مختلفة', 'Three results with different shapes'],
    body: ['لكل نتيجة شكلها واسمها ونصها، فاللون وحده لا يحمل المعنى. السبب ومستوى الدليل والمصدر تأتي من حقول القاعدة نفسها، لا من النموذج.', 'Each result has its own shape, name and text, so colour alone never carries the meaning. The reason, evidence level and source come from the rule fields, not from the model.'],
    cards: [
      [['تنبيه', 'Alert'], ['وُجد مكوّن مرتبط بحالة سجّلتها.', 'An ingredient linked to a condition you recorded was found.']],
      [['غير مؤكد', 'Uncertain'], ['الصياغة على الملصق غير محددة، أو الدليل محدود.', 'The wording on the label is not specific, or the evidence is limited.']],
      [['لا شيء ملحوظ', 'Nothing found'], ['لا يعني ذلك أن المنتج مناسب: هذا ليس ضمانًا.', 'This does not mean the product is suitable: it is not a guarantee.']],
    ],
    say: ['كل نتيجة تُظهر مصدرها ومستوى دليلها.', 'Every result shows its source and its evidence level.'],
  },
  double: {
    eyebrow: ['٥ • القراءة المزدوجة', '5 • The double read'],
    chip: ['قراءتان', 'Double read'],
    title: ['لا يظهر «لا شيء ملحوظ» إلا إذا اتفقت قراءتان منفصلتان', 'Nothing found appears only if two separate reads agree'],
    body: ['قد تفوّت قراءة واحدة كلمة مهمة. لذلك تُقرأ الصورة مرتين، وإن اختلفت القراءتان أو غابت الثانية نطلب صورة جديدة بدل أن نخمّن.', 'One read can miss an important word. So the photo is read twice, and if the two reads differ or the second is missing we ask for a new photo instead of guessing.'],
    cards: [
      [['أي تنبيه يكفي', 'Any alert is enough'], ['إن وجدت إحدى القراءتين تنبيهًا ظهر التنبيه.', 'If either read finds an alert, the alert is shown.']],
      [['اختلاف يعني إعادة', 'A difference means retake'], ['إن اختلف النصان كثيرًا نطلب إعادة التصوير.', 'If the two texts differ a lot we ask for a retake.']],
      [['العرض محفوظ', 'The demo is saved'], ['القراءتان هنا محفوظتان مسبقًا من ملصق عيّنة.', 'The two reads here were saved earlier from a sample label.']],
    ],
    say: ['القراءة الثانية لا تُلغي أي تنبيه، بل قد تضيفه فقط.', 'The second read never removes an alert, it can only add one.'],
  },
  medicine: {
    eyebrow: ['٦ • فحص دواء', '6 • Scan a medicine'],
    chip: ['فحص دواء', 'Medicine'],
    title: ['اسم الدواء والمادة الفعالة فقط', 'Only the medicine name and active ingredient'],
    body: ['يقرأ النظام اسم الدواء والمادة الفعالة، ولا يعلّق على ملاءمته. هناك ثلاث جمل ممكنة فقط، ولا تقول أي منها إن الدواء مسموح.', 'The system reads the medicine name and the active ingredient and never comments on suitability. Only three sentences are possible, and none of them says a medicine is allowed.'],
    cards: [
      [['مصدر قلق معروف', 'Known concern'], ['قاعدة تطابق ملفك: اسأل الصيدلي أو الطبيب.', 'A rule matches your file: ask a pharmacist or doctor.']],
      [['لم تتم المطابقة', 'Not matched'], ['المادة غير موجودة في جدول القواعد.', 'The ingredient is not in the rules table.']],
      [['لا قلق في قواعدنا', 'No concern in our rules'], ['يحتاج قراءتين متفقتين وقاعدة بلا قلق؛ وهذا ليس موافقة. لا يظهر مع بيانات اليوم.', 'Needs two agreeing reads and a rule with no concern; this is not approval. It cannot appear with today\'s data.']],
    ],
    say: ['لا تقول النتيجة أبدًا إن دواءً مسموح أو جائز.', 'The result never says a medicine is allowed or fine.'],
  },
  history: {
    eyebrow: ['٧ • سجل النتائج', '7 • Results history'],
    chip: ['السجل', 'History'],
    title: ['نتائج هذه الجلسة', 'Results of this session'],
    body: ['تبقى نتائجك في ذاكرة هذه الصفحة فقط، وتُمحى عند إغلاقها.', 'Your results stay in the memory of this page only and disappear when you close it.'],
    cards: [
      [['للجلسة فقط', 'This session only'], ['لا يُحفظ السجل على الجهاز ولا يُرسل.', 'The history is not saved on the device and not sent.']],
      [['نتائج محفوظة', 'Saved results'], ['كل سطر موسوم بأنه نتيجة محفوظة.', 'Every line is marked as a saved result.']],
      [['بلا حساب', 'No account'], ['لا يوجد حساب ولا مزامنة.', 'There is no account and no sync.']],
    ],
    say: ['لا شيء من هذا يغادر هذه الصفحة.', 'Nothing here leaves this page.'],
  },
  limits: {
    eyebrow: ['٨ • الحدود والتنبيهات', '8 • Limits and cautions'],
    chip: ['الحدود', 'Limits'],
    title: ['اعرف حدود هذا النموذج', 'Know the limits of this prototype'],
    body: ['قواعدنا مسودة وتنتظر مراجعة مختص، والنتيجة ليست ضمانًا ولا نصيحة طبية. اسأل طبيبك أو الصيدلي دائمًا.', 'Our rules are drafts waiting for a specialist; a result is not a guarantee or medical advice. Always ask your doctor or pharmacist.'],
    cards: [
      [['قواعد مسودة', 'Draft rules'], ['لم يراجعها مختص بعد.', 'No specialist has reviewed them yet.']],
      [['ليست ضمانًا', 'Not a guarantee'], ['«لا شيء ملحوظ» لا يعني خلو المنتج مما يضر.', '"Nothing found" does not mean the product is free of harm.']],
      [['اسأل مختصًا', 'Ask a specialist'], ['الطبيب أو الصيدلي هو المرجع.', 'The doctor or pharmacist is the reference.']],
    ],
    say: ['هذا النموذج يعرض الفكرة، ولا يحل محل الطبيب.', 'This prototype shows the idea; it does not replace a doctor.'],
  },
};

const T = {
  brandTagline: ['نظام حماية صحي مخصص لكل شخص', 'A health-protection system personalised for each person'],
  brandName: ['درعة كير', 'DIRAA CARE (Arabic name)'],
  showcaseName: ['نموذج عرض تفاعلي', 'Interactive showcase'],
  heroEyebrow: ['ما هو درعة كير', 'What DIRAA CARE is'],
  heroTitle: ['الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر', 'AI reads, the documented rules decide'],
  heroBody: ['يصوّر المستخدم قائمة مكوّنات منتج أو علبة دواء، فتُقرأ الصورة نصًّا، ثم تُقارَن بجدول قواعد ثابت له مصادر مسمّاة. الذكاء الاصطناعي لا يقرر ولا يشرح الخطر الصحي، وكل ما يظهر من القواعد.', 'The user photographs a product label or a medicine box, the photo is read as text, then compared with a fixed rules table with named sources. The AI neither decides nor explains health risk; everything shown comes from the rules.'],
  previous: ['السابق', 'Previous'],
  next: ['الخطوة التالية', 'Next step'],
  stepOf: ['من', 'of'],
  say: ['للعرض:', 'To say:'],
  stepsLabel: ['خطوات العرض', 'Demo steps'],
  panelLabel: ['شرح الخطوة', 'Explanation of the step'],
  phoneLabel: ['التطبيق التجريبي', 'The demo app'],
  // phone: tabs
  tabFile: ['الملف الطبي', 'Medical file'],
  tabFood: ['فحص منتج', 'Scan a product'],
  tabMedicine: ['فحص دواء', 'Scan a medicine'],
  tabResults: ['النتائج', 'Results'],
  tabsLabel: ['التنقل في التطبيق', 'App navigation'],
  limitsLink: ['الحدود', 'Limits'],
  // registration
  regTitle: ['تسجيل الملف الطبي', 'Medical file registration'],
  regIntro: ['سجّل حالتك مرة واحدة، وسنفحص ما سجّلته فقط.', 'Record your condition once; we check only what you recorded.'],
  fieldName: ['الاسم المعروض', 'Display name'],
  namePlaceholder: ['مثال: سارة (اسم تجريبي)', 'Example: Sara (a sample name)'],
  fieldAge: ['الفئة العمرية', 'Age range'],
  ageRanges: ['أقل من ١٨|١٨ إلى ٢٩|٣٠ إلى ٤٤|٤٥ إلى ٥٩|٦٠ فأكثر', 'Under 18|18 to 29|30 to 44|45 to 59|60 and over'],
  fieldG6pd: ['حالة G6PD', 'G6PD status'],
  g6pdYes: ['نقص إنزيم G6PD (مسجّل)', 'G6PD deficiency (recorded)'],
  g6pdNo: ['لا يوجد نقص G6PD مسجّل', 'No G6PD deficiency recorded'],
  fieldAllergies: ['الحساسية الغذائية المسجّلة', 'Recorded food allergies'],
  fieldMeds: ['الأدوية التي تتناولها', 'Medicines you take'],
  medPlaceholder: ['اسم دواء (اختياري)', 'Medicine name (optional)'],
  medAdd: ['إضافة', 'Add'],
  medRemove: ['حذف', 'Remove'],
  medNone: ['لم تضف أدوية بعد.', 'No medicines added yet.'],
  medNote: ['تبقى هذه القائمة على جهازك ولا تُستخدم في الفحص بعد.', 'This list stays on your device and is not used in checks yet.'],
  consentNeeded: ['يلزم الموافقة قبل الحفظ.', 'Consent is needed before saving.'],
  saveFile: ['حفظ الملف ومتابعة', 'Save the file and continue'],
  savedFile: ['تم حفظ الملف على هذا الجهاز.', 'The file was saved on this device.'],
  clearFile: ['مسح الملف من هذا الجهاز', 'Clear the file from this device'],
  fileSummary: ['ملفك المحفوظ', 'Your saved file'],
  // food
  foodTitle: ['فحص منتج', 'Scan a product'],
  foodIntro: ['اختر منتجًا تجريبيًّا محفوظًا. لا تُقرأ صورة في هذا العرض.', 'Pick a saved demo product. No photo is read in this showcase.'],
  unreadable: ['صورة غير واضحة (مثال)', 'Unclear photo (example)'],
  readingTitle: ['جارٍ عرض القراءة المحفوظة…', 'Showing the saved reading…'],
  readingNote: ['محاكاة: لا اتصال بأي خدمة ولا نموذج.', 'Simulation: no service and no model is contacted.'],
  noConditions: ['لا توجد حالة مسجّلة للفحص. عدّل الملف الطبي أولًا.', 'No condition is recorded to check. Edit the medical file first.'],
  goFile: ['الذهاب إلى الملف الطبي', 'Go to the medical file'],
  backToList: ['رجوع إلى القائمة', 'Back to the list'],
  noSecondRead: ['لهذا المنتج التجريبي قراءة محفوظة واحدة فقط، ولا يظهر «لا شيء ملحوظ» دون قراءتين متفقتين؛ لذلك نطلب إعادة التصوير بدل التخمين.', 'This demo product has only one saved read, and Nothing found is never shown without two agreeing reads, so we ask for a retake instead of guessing.'],
  noFileDefault: ['مثال: يُفحص G6PD افتراضيًا إلى أن تحفظ ملفك.', 'Example: G6PD is checked by default until you save your file.'],
  checkedFor: ['يُفحص حسب ملفك فقط', 'Checked for your file only'],
  // medicine
  medTitle: ['فحص دواء', 'Scan a medicine'],
  medIntro: ['اختر عيّنة دواء محفوظة. لا تظهر إلا الجمل الثلاث المسموح بها.', 'Pick a saved medicine sample. Only the three allowed sentences can appear.'],
  medSampleA: ['عيّنة دواء أ', 'Medicine sample A'],
  medSampleB: ['عيّنة دواء ب', 'Medicine sample B'],
  medUnreadable: ['صورة دواء غير واضحة (مثال)', 'Unclear medicine photo (example)'],
  medSampleNote: ['نص تجريبي محفوظ، وليس من علبة حقيقية.', 'A saved demo text, not from a real box.'],
  // history
  histTitle: ['النتائج', 'Results'],
  histEmpty: ['لا توجد نتائج في هذه الجلسة بعد. افحص منتجًا أو دواءً.', 'No results in this session yet. Scan a product or a medicine.'],
  histKindFood: ['منتج', 'Product'],
  histKindMed: ['دواء', 'Medicine'],
  // limits screen
  limitsTitle: ['الحدود والتنبيهات', 'Limits and cautions'],
  // art alt texts
  altRegister: ['بطاقة شخصية عامة بجانب درع صغير', 'A generic profile card next to a small shield'],
  altFile: ['بطاقة صحية فيها رموز عامة لنقص الإنزيم ولأنواع من الحساسية', 'A health card with generic symbols for an enzyme deficiency and for allergies'],
  altFood: ['ملصق عام بأسطر، وسطر منها محاط بإطار مسح', 'A generic label with lines, one of them inside a scan frame'],
  altMedicine: ['علبة دواء عامة وشريط أقراص بلا أسماء', 'A generic medicine box and a blister strip with no names'],
  altHow: ['أربع خطوات: صورة، قراءة، جدول قواعد، نتيجة', 'Four steps: photo, reading, rules table, result'],
  altLimits: ['شخصان يتحدثان: مستخدم ومختص صحي', 'Two people talking: a user and a health professional'],
  altAlert: ['علامة تنبيه على شكل مثلث', 'A triangle-shaped alert sign'],
  altUncertain: ['علامة استفهام داخل معيّن', 'A question mark inside a diamond'],
  altNothing: ['عدسة مكبّرة فوق أسطر وبجانبها شرطة', 'A magnifier over lines with a dash beside it'],
  altRetake: ['إطار كاميرا وسهم دائري لإعادة التصوير', 'A camera frame and a circular arrow for retaking'],
  altLogo: ['شعار درعة كير: درع فيه إطار مسح وورقة', 'DIRAA CARE logo: a shield with a scan frame and a leaf'],
} satisfies Record<string, Pair>;

const pairs: Record<string, Pair> = { ...T };
for (const id of STEP_IDS) {
  const s = STEPS[id];
  pairs[`${id}.eyebrow`] = s.eyebrow;
  pairs[`${id}.chip`] = s.chip;
  pairs[`${id}.title`] = s.title;
  pairs[`${id}.body`] = s.body;
  pairs[`${id}.say`] = s.say;
  s.cards.forEach(([label, text], i) => {
    pairs[`${id}.card${i + 1}.label`] = label;
    pairs[`${id}.card${i + 1}.text`] = text;
  });
}

/** Arabic text by key. */
export const sc: Record<keyof typeof T, string> = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[0]])) as Record<keyof typeof T, string>;
/** All pairs (Arabic, English meaning), for the review sheet and the tests. */
export const showcasePairs = pairs;
export const steps = STEPS;
export const stepAr = (id: StepId) => {
  const s = STEPS[id];
  return {
    eyebrow: s.eyebrow[0],
    chip: s.chip[0],
    title: s.title[0],
    body: s.body[0],
    say: s.say[0],
    cards: s.cards.map(([l, t]) => ({ label: l[0], text: t[0] })),
  };
};
/** The age ranges, as a list. */
export const ageRanges = sc.ageRanges.split('|');
