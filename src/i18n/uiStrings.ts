// Interface strings that are not safety-relevant (buttons, titles, instructions).
// Arabic wording is a DRAFT and needs native-speaker review.
import type { Lang } from './safetyStrings';

export interface UiStrings {
  appName: string;
  tagline: string;
  langToggleLabel: string; // accessible name of the toggle
  langOther: string; // shown on the toggle: the language you will switch to
  welcomeTitle: string;
  welcomeBody: string;
  profileLegend: string;
  profileG6pd: string;
  profileG6pdHint: string;
  profileAllergies: string;
  profileMedicines: string;
  comingLater: string;
  /** Allergen names for the profile screen (ids: see src/engine/profileRules.ts). */
  allergenNames: Record<string, string>;
  allergensLegend: string;
  allergensHint: string;
  profileNeedOne: string;
  scanMedicine: string;
  scanMedicineHint: string;
  medicineScanTitle: string;
  medicineConfirmTitle: string;
  medicineConfirmBody: string;
  medicineConfirmYes: string;
  medicineNoG6pd: string;
  continue: string;
  scanTitle: string;
  scanInstruction: string;
  takePhoto: string;
  uploadPhoto: string;
  scanTips: string[];
  changeProfile: string;
  readingTitle: string;
  readingHint: string;
  cancel: string;
  scanAnother: string;
  showWhatWeRead: string;
  hideWhatWeRead: string;
  whatWeReadNote: string;
  retakePhoto: string;
  uploadDifferent: string;
  errorHeadline: string;
  errorBody: string;
  errorRateLimited: string;
  errorTooLarge: string;
  errorBadType: string;
  errorConfig: string;
  tryAgain: string;
  offlineBanner: string;
  offlineScanNote: string;
  feedbackPlaceholder: string;
  footerInfoOnly: string;
  about: string;
  back: string;
  tryDemo: string;
  tryDemoHint: string;
  demoTitle: string;
  demoIntro: string;
  demoProduct: string;
  useDemoInstead: string;
}

export const uiStrings: Record<Lang, UiStrings> = {
  en: {
    appName: 'DIRAA CARE',
    tagline: 'Photograph a food label. Get a clear, sourced answer.',
    langToggleLabel: 'Language',
    langOther: 'العربية',
    welcomeTitle: 'What should we look for?',
    welcomeBody: 'Pick a profile once. It stays on this phone.',
    profileLegend: 'Profile',
    profileG6pd: 'G6PD deficiency',
    profileG6pdHint: 'Checks food labels for ingredients linked to G6PD.',
    profileAllergies: 'Food allergies',
    profileMedicines: 'Medicines',
    comingLater: 'Coming later',
    allergenNames: { milk: 'Milk', egg: 'Egg', peanut: 'Peanut', tree_nuts: 'Tree nuts', wheat: 'Wheat', soy: 'Soy', fish: 'Fish', shellfish: 'Shellfish', sesame: 'Sesame' },
    allergensLegend: 'Food allergies',
    allergensHint: 'Tick the ones that apply. We only check what you tick.',
    profileNeedOne: 'Pick at least one: G6PD deficiency or a food allergy.',
    scanMedicine: 'Check a medicine',
    scanMedicineHint: 'Photograph the name and active ingredient on the box or leaflet.',
    medicineScanTitle: 'Check a medicine',
    medicineConfirmTitle: 'Is this what the pack says?',
    medicineConfirmBody: 'This is the text we read. Check it against the pack before we look at our rules.',
    medicineConfirmYes: 'Yes, check our rules',
    medicineNoG6pd: 'Medicine checks use the G6PD rules. Add G6PD deficiency to your profile to use them.',
    continue: 'Continue',
    scanTitle: 'Scan an ingredient list',
    scanInstruction: 'Photograph the ingredient list on the pack.',
    takePhoto: 'Take photo',
    uploadPhoto: 'Upload a photo',
    scanTips: ['Fill the frame with the ingredient list.', 'Hold steady and avoid glare.', 'Good light helps.'],
    changeProfile: 'Change profile',
    readingTitle: 'Reading the label…',
    readingHint: 'This usually takes a few seconds.',
    cancel: 'Cancel',
    scanAnother: 'Scan another product',
    showWhatWeRead: 'Show what we read',
    hideWhatWeRead: 'Hide what we read',
    whatWeReadNote: 'Text read from your photo (it can contain mistakes):',
    retakePhoto: 'Retake photo',
    uploadDifferent: 'Upload a different photo',
    errorHeadline: 'Something went wrong.',
    errorBody: 'We couldn’t finish reading this photo. Check your connection and try again.',
    errorRateLimited: 'Too many scans in a short time. Please wait a minute and try again.',
    errorTooLarge: 'This photo is too large. Try a smaller one.',
    errorBadType: 'This file is not a supported photo. Use a JPEG, PNG or WebP image.',
    errorConfig: 'Label reading is not set up yet.',
    tryAgain: 'Try again',
    offlineBanner: 'You’re offline. Scanning needs a connection.',
    offlineScanNote: 'Connect to the internet to scan a label.',
    feedbackPlaceholder: 'Phase 4 placeholder: optional feedback button',
    footerInfoOnly: 'Information only. Not medical advice.',
    about: 'About',
    back: 'Back',
    tryDemo: 'Try a demo product',
    tryDemoHint: 'Saved examples. They work without internet.',
    demoTitle: 'Demo products',
    demoIntro: 'These are saved examples. They work without internet and use the same rules as a real scan.',
    demoProduct: 'Demo product',
    useDemoInstead: 'Use a demo example instead',
  },
  ar: {
    appName: 'DIRAA CARE',
    tagline: 'صوّر ملصق المنتج واحصل على إجابة واضحة ومدعومة بمصدر.',
    langToggleLabel: 'اللغة',
    langOther: 'English',
    welcomeTitle: 'ما الذي نبحث عنه؟',
    welcomeBody: 'اختر ملفك مرة واحدة. يبقى على هذا الهاتف.',
    profileLegend: 'الملف',
    profileG6pd: 'نقص إنزيم G6PD',
    profileG6pdHint: 'يفحص ملصقات الأغذية بحثًا عن مكوّنات مرتبطة بنقص G6PD.',
    profileAllergies: 'الحساسية الغذائية',
    profileMedicines: 'الأدوية',
    comingLater: 'قريبًا',
    allergenNames: { milk: 'الحليب', egg: 'البيض', peanut: 'الفول السوداني', tree_nuts: 'المكسرات', wheat: 'القمح', soy: 'الصويا', fish: 'السمك', shellfish: 'المحاريات والقشريات', sesame: 'السمسم' },
    allergensLegend: 'الحساسية الغذائية',
    allergensHint: 'اختر ما ينطبق عليك. نفحص ما تختاره فقط.',
    profileNeedOne: 'اختر واحدًا على الأقل: نقص إنزيم G6PD أو حساسية غذائية.',
    scanMedicine: 'افحص دواءً',
    scanMedicineHint: 'صوّر اسم الدواء والمادة الفعالة على العلبة أو النشرة.',
    medicineScanTitle: 'افحص دواءً',
    medicineConfirmTitle: 'هل هذا ما هو مكتوب على العبوة؟',
    medicineConfirmBody: 'هذا هو النص الذي قرأناه. قارنه بالعبوة قبل أن نراجع قواعدنا.',
    medicineConfirmYes: 'نعم، افحص قواعدنا',
    medicineNoG6pd: 'يستخدم فحص الأدوية قواعد G6PD. أضف نقص إنزيم G6PD إلى ملفك لاستخدامه.',
    continue: 'متابعة',
    scanTitle: 'افحص قائمة المكوّنات',
    scanInstruction: 'صوّر قائمة المكوّنات على العبوة.',
    takePhoto: 'التقاط صورة',
    uploadPhoto: 'رفع صورة',
    scanTips: ['اجعل قائمة المكوّنات تملأ الإطار.', 'ثبّت الهاتف وتجنب الانعكاس.', 'الإضاءة الجيدة تساعد.'],
    changeProfile: 'تغيير الملف',
    readingTitle: 'جارٍ قراءة الملصق…',
    readingHint: 'يستغرق ذلك عادةً بضع ثوانٍ.',
    cancel: 'إلغاء',
    scanAnother: 'فحص منتج آخر',
    showWhatWeRead: 'عرض ما قرأناه',
    hideWhatWeRead: 'إخفاء ما قرأناه',
    whatWeReadNote: 'النص المقروء من صورتك (قد يحتوي على أخطاء):',
    retakePhoto: 'إعادة التقاط الصورة',
    uploadDifferent: 'رفع صورة أخرى',
    errorHeadline: 'حدث خطأ ما.',
    errorBody: 'لم نتمكن من إنهاء قراءة هذه الصورة. تحقق من اتصالك وحاول مرة أخرى.',
    errorRateLimited: 'عدد كبير من الفحوصات في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى.',
    errorTooLarge: 'هذه الصورة كبيرة جدًا. جرّب صورة أصغر.',
    errorBadType: 'هذا الملف ليس صورة مدعومة. استخدم صورة JPEG أو PNG أو WebP.',
    errorConfig: 'قراءة الملصقات لم تُعدّ بعد.',
    tryAgain: 'حاول مرة أخرى',
    offlineBanner: 'أنت غير متصل. الفحص يحتاج إلى اتصال.',
    offlineScanNote: 'اتصل بالإنترنت لفحص ملصق.',
    feedbackPlaceholder: 'عنصر مؤقت للمرحلة 4: زر الملاحظات الاختياري',
    footerInfoOnly: 'للمعلومات فقط. ليس نصيحة طبية.',
    about: 'حول التطبيق',
    back: 'رجوع',
    tryDemo: 'جرّب منتجًا تجريبيًا',
    tryDemoHint: 'أمثلة محفوظة تعمل بدون إنترنت.',
    demoTitle: 'منتجات تجريبية',
    demoIntro: 'هذه أمثلة محفوظة. تعمل بدون اتصال وتستخدم القواعد نفسها المستخدمة في الفحص الفعلي.',
    demoProduct: 'منتج تجريبي',
    useDemoInstead: 'استخدم مثالًا تجريبيًا بدلًا من ذلك',
  },
};
