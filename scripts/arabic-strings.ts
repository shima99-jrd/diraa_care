// Collects EVERY Arabic string the app uses, so a native reader can review them in one pass.
// Used by `npm run make:arabic-review` (writes docs/ARABIC_REVIEW.md) and by a test that fails if the file is stale
// or misses a string. Sources: src/i18n (all interface and safety strings), data/rules.json (variants, exclusions,
// explanations, reasons), and the engine lists that contain Arabic (may-contain markers, header words, prefixes,
// forbidden-word list).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AR_PREFIXES, HEADER_WORD_LIST, MAY_CONTAIN_MARKER_TEXT } from '../src/engine/normalize';
import { AR_WORDS } from '../src/engine/safetyWords';
import { safetyStrings } from '../src/i18n/safetyStrings';
import { uiStrings } from '../src/i18n/uiStrings';
import { prototypePairs } from '../src/prototype/strings';
import { showcasePairs } from '../src/showcase/strings';

export interface Row {
  group: string;
  key: string;
  ar: string;
  en: string;
  where: string;
}

const hasArabic = (s: string) => /[؀-ۿ]/.test(s);

/** Flatten a string table into [key, arabic, english] triples (arrays get [i] keys). */
function flatten(ar: unknown, en: unknown, prefix = ''): Array<[string, string, string]> {
  if (typeof ar === 'string') return [[prefix, ar, typeof en === 'string' ? en : '']];
  if (Array.isArray(ar)) return ar.flatMap((v, i) => flatten(v, (en as unknown[])?.[i], `${prefix}[${i + 1}]`));
  if (ar && typeof ar === 'object') return Object.entries(ar).flatMap(([k, v]) => flatten(v, (en as Record<string, unknown>)?.[k], prefix ? `${prefix}.${k}` : k));
  return [];
}

const SAFETY_WHERE: Record<string, string> = {
  resultLabel: 'Result screen: big heading (Alert / Uncertain / Nothing found)',
  alertHeadline: 'Alert result: headline under the heading',
  uncertainHeadline: 'Uncertain result: headline under the heading',
  nothingHeadline: 'Nothing found result: headline under the heading',
  notGuarantee: 'Nothing found result: mandatory "not a guarantee" sentence',
  scope: 'Result screen: line under the result card',
  draftBadge: 'Every result, Welcome, Scan and About: draft-rules badge',
  medicalNote: 'Result screen: information-only line',
  checkDoctor: 'Result screen and About: check-with-doctor line',
  demoTag: 'Demo results: tag that says it is a saved example',
  aboutTitle: 'About screen: title (also the About button name for screen readers)',
  aboutPoints: 'About screen: bullet list',
  checkAdvice: 'Uncertain result: advice line',
  onLabel: 'Result card: small heading above the matched wording',
  mayContainNote: 'Result card: note when the wording was in a "may contain" line',
  unclearWording: 'Result card: note when a bare word is followed by an unknown word',
  evidenceLabel: 'Result card: "Evidence level" label',
  evidenceLevels: 'Result card: evidence level value',
  sourceLabel: 'Result card: "Source" label',
  linkToBeConfirmed: 'Result card: shown after the source name when the link is missing',
  sourceToBeSupplied: 'Result card: shown when the rule has no source yet',
  openInNewTab: 'Result card: accessible name of the source link (screen readers)',
  labelLimitNote: 'Result card for the unspecified-legume rule (instead of evidence and source)',
  explanationPending: 'Result card: shown when a rule has no explanation text yet',
  retakeHeadline: 'Retake screen: heading',
  retakeBody: 'Retake screen: instruction',
  retakeTips: 'Retake screen: tips list',
  privacyLine: 'Welcome and Scan: privacy sentence',
  showcase: 'Showcase (/showcase): badge, simulation label, consent, saved-sample tag, limits list',
  prototype: 'Prototype (/prototype): the three result statuses, disclaimer, purpose line, email note, other-allergy note, typed-ingredients note',
  uncertainHeadlineGeneric: 'Uncertain result for allergy-only profiles: headline',
  medicine: 'Medicine result: the three outcome sentences and labels',
};
const UI_WHERE: Record<string, string> = {
  appName: 'Every screen: app name (not translated)',
  tagline: 'Welcome',
  langToggleLabel: 'Language button: accessible name (screen readers)',
  langOther: 'Language button: shows the other language',
  welcomeTitle: 'Welcome: heading',
  welcomeBody: 'Welcome: sentence under the heading',
  profileLegend: 'Welcome: hidden group label (screen readers)',
  profileG6pd: 'Welcome: profile option',
  profileG6pdHint: 'Welcome: profile option description',
  profileAllergies: 'Welcome: profile option (disabled, later)',
  profileMedicines: 'Welcome: profile option (disabled, later)',
  comingLater: 'Welcome: tag on disabled options',
  continue: 'Welcome: button',
  scanTitle: 'Scan: heading',
  scanInstruction: 'Scan: instruction',
  takePhoto: 'Scan: camera button',
  uploadPhoto: 'Scan: upload button',
  scanTips: 'Scan: tips list',
  changeProfile: 'Scan: link-style button',
  readingTitle: 'Reading screen: heading',
  readingHint: 'Reading screen: sentence',
  cancel: 'Reading screen: button',
  scanAnother: 'Result and Error: button',
  showWhatWeRead: 'Result: button that shows the text read from the photo',
  hideWhatWeRead: 'Result: button that hides it',
  whatWeReadNote: 'Result: sentence above the text read from the photo',
  retakePhoto: 'Retake: camera button',
  uploadDifferent: 'Retake: upload button',
  errorHeadline: 'Error screen: heading',
  errorBody: 'Error screen: general message',
  errorRateLimited: 'Error screen: too many scans',
  errorTooLarge: 'Error screen: photo too large',
  errorBadType: 'Error screen: unsupported file',
  errorConfig: 'Error screen: label reading not set up',
  tryAgain: 'Error screen: button',
  offlineBanner: 'All screens: banner when offline',
  offlineScanNote: 'Scan: note when offline',
  feedbackPlaceholder: 'Not shown (Phase 4 placeholder)',
  footerInfoOnly: 'Bottom of every screen',
  about: 'Header button on every screen',
  back: 'About and demo list: button',
  tryDemo: 'Scan: demo row button',
  tryDemoHint: 'Scan: demo row sentence',
  demoTitle: 'Demo list: heading',
  demoIntro: 'Demo list: sentence',
  demoProduct: 'Demo list: button text (followed by a number)',
  useDemoInstead: 'Error and Retake screens: button',
};
const rootKey = (k: string) => k.replace(/\[\d+\]$/, '').split('.')[0];

/** English meaning of Arabic rule wordings (engineer's understanding, to be confirmed by the reviewer). */
const WORDING_MEANING: Record<string, string> = {
  'فول': 'fava / broad bean (also the general word for beans)',
  'فول عريض': 'broad bean',
  'باقلاء': 'broad bean (fava)',
  'دقيق البقوليات': 'legume flour',
  'حمص': 'chickpea',
  'فول سوداني': 'peanut (excluded: not fava)',
  'فول الصويا': 'soybean (excluded: not fava)',
  'فول صويا': 'soybean (excluded: not fava)',
  'حليب': 'milk', 'لاكتوز': 'lactose', 'بيض': 'egg', 'مكسرات': 'nuts', 'لوز': 'almond', 'بندق': 'hazelnut', 'كاجو': 'cashew', 'بيكان': 'pecan',
  'جوز البرازيل': 'Brazil nut', 'فستق حلبي': 'pistachio', 'مكاديميا': 'macadamia', 'قمح': 'wheat', 'صويا': 'soy', 'سمك': 'fish', 'أسماك': 'fish (plural)',
  'قشريات': 'crustaceans', 'رخويات': 'molluscs', 'سمسم': 'sesame',
  'ليسيثين الصويا': 'soy lecithin', 'ليسيتين الصويا': 'soy lecithin (alternative spelling)', 'مصل اللبن': 'whey', 'كازين': 'casein', 'كازينات': 'caseinate', 'زبدة': 'butter', 'كريمة': 'cream', 'قشدة': 'cream (clotted / dairy cream)',
  'روبيان': 'shrimp / prawn', 'جمبري': 'shrimp / prawn', 'سلطعون': 'crab', 'كركند': 'lobster / crayfish',
};
const MARKER_MEANING: Record<string, string> = { 'قد يحتوي': 'may contain', 'قد تحتوي': 'may contain (feminine form)', 'اثار من': 'traces of' };
const PREFIX_MEANING: Record<string, string> = { 'وبال': 'and + with + the', 'وال': 'and + the', 'بال': 'with/in + the', 'لل': 'for + the', 'ال': 'the', 'و': 'and', 'ب': 'with / in', 'ل': 'for / to' };
/** English meanings, in the same order as AR_WORDS (so the Arabic words are not repeated in this file). */
const FORBIDDEN_MEANING = ['safe / secure', 'safe (f.)', 'safe (f.)', 'safe (pl.)', 'safe (pl.)', 'trusted / safe', 'trusted / safe (f.)', 'safety / security', 'sound / safe', 'sound / safe (f.)', 'sound / healthy'];

export function collectRows(root = process.cwd()): Row[] {
  const rows: Row[] = [];
  for (const [key, ar, en] of flatten(safetyStrings.ar, safetyStrings.en)) {
    rows.push({ group: 'Safety strings (src/i18n/safetyStrings.ts)', key, ar, en, where: SAFETY_WHERE[rootKey(key)] ?? 'Result screens' });
  }
  for (const [key, ar, en] of flatten(uiStrings.ar, uiStrings.en)) {
    rows.push({ group: 'Interface strings (src/i18n/uiStrings.ts)', key, ar, en, where: UI_WHERE[rootKey(key)] ?? 'App screens' });
  }
  for (const [key, [ar, en]] of Object.entries(showcasePairs)) {
    rows.push({ group: 'Showcase page text (src/showcase/strings.ts)', key, ar, en, where: key.includes('.') ? `Showcase explanation page: ${key.split('.')[1]} of the "${key.split('.')[0]}" step` : 'Showcase page or phone screen' });
  }
  for (const [key, [ar, en]] of Object.entries(prototypePairs)) {
    rows.push({ group: 'Prototype page text (src/prototype/strings.ts)', key, ar, en, where: 'Prototype (/prototype) page or button' });
  }
  const rules = JSON.parse(readFileSync(join(root, 'data', 'rules.json'), 'utf8')).rules as Array<Record<string, any>>;
  for (const r of rules) {
    const g = `Rules (data/rules.json): ${r.id}`;
    if (r.ingredient_ar) rows.push({ group: g, key: 'ingredient_ar', ar: r.ingredient_ar, en: r.ingredient_en, where: 'Not shown yet (the matched wording is shown instead)' });
    for (const f of ['explanation', 'uncertain_reason'] as const) {
      const ar = r[`${f}_ar`];
      if (ar && hasArabic(ar)) rows.push({ group: g, key: `${f}_ar`, ar, en: r[`${f}_en`], where: f === 'explanation' ? 'Result card: reason text' : 'Result card: reason text for Uncertain' });
    }
    for (const v of r.variants.filter((x: any) => x.lang === 'ar')) {
      rows.push({ group: g, key: `variant${v.unknown_follower ? ' (Uncertain if followed by an unknown word)' : ''}`, ar: v.text, en: WORDING_MEANING[v.text] ?? '(add meaning)', where: 'Matching: Arabic wording that triggers this rule' });
    }
    for (const v of r.exclusions.filter((x: any) => x.lang === 'ar')) {
      rows.push({ group: g, key: 'exclusion', ar: v.text, en: WORDING_MEANING[v.text] ?? '(add meaning)', where: 'Matching: phrase that must NOT trigger the fava rule' });
    }
  }
  const med = JSON.parse(readFileSync(join(root, 'data', 'medicine-rules.json'), 'utf8')).rules as Array<Record<string, any>>;
  for (const r of med) {
    const g = `Medicine rules (data/medicine-rules.json): ${r.id}`;
    if (r.active_ingredient_ar) rows.push({ group: g, key: 'active_ingredient_ar', ar: r.active_ingredient_ar, en: r.active_ingredient_en, where: 'Not shown yet (the matched wording is shown instead)' });
    rows.push({ group: g, key: 'explanation_ar', ar: r.explanation_ar, en: r.explanation_en, where: 'Medicine result card: reason text' });
    for (const n of r.names.filter((x: any) => x.lang === 'ar')) rows.push({ group: g, key: 'name', ar: n.text, en: r.active_ingredient_en, where: 'Matching: Arabic name that counts as this medicine ingredient' });
  }
  for (const m of MAY_CONTAIN_MARKER_TEXT.filter(hasArabic)) rows.push({ group: 'Matching lists (src/engine/normalize.ts)', key: 'may-contain marker', ar: m, en: MARKER_MEANING[m] ?? '(add meaning)', where: 'Matching: starts the "may contain" part of a label' });
  for (const h of HEADER_WORD_LIST.filter(hasArabic)) rows.push({ group: 'Matching lists (src/engine/normalize.ts)', key: 'heading word', ar: h, en: 'ingredients', where: 'Matching: heading before the ingredient list, ignored' });
  for (const p of AR_PREFIXES) rows.push({ group: 'Matching lists (src/engine/normalize.ts)', key: 'prefix', ar: p, en: PREFIX_MEANING[p] ?? '(add meaning)', where: 'Matching: prefix removed so "الفول", "بالفول", "للفول" match "فول"' });
  AR_WORDS.forEach((w, i) => rows.push({ group: 'Forbidden-word list (src/engine/safetyWords.ts)', key: 'forbidden word', ar: w, en: FORBIDDEN_MEANING[i] ?? '(add meaning)', where: 'Never shown. A test fails if any of these appears in the app text (normalised spelling).' }));
  return rows;
}

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

export function renderMarkdown(rows: Row[]): string {
  const out: string[] = [];
  out.push('# Arabic review sheet');
  out.push('');
  out.push('Every Arabic string in DIRAA CARE, in one place, for a native Arabic reader. **All of it is a draft written by the engineer and needs review.**');
  out.push('');
  out.push('How to use: read the "Arabic text" column, compare with "English meaning", and fill "Approved?" (Yes / No) and "Correction" (the wording you want). Pay most attention to: the result labels, the "not a guarantee" sentence, the rule explanations (medical wording, supplied by the founder), the evidence-level words, and the wordings and exclusions that decide a match.');
  out.push('');
  out.push('Notes for the reviewer:');
  out.push('- Text with matching rules (wordings, exclusions, may-contain markers) is compared after normalisation: diacritics removed, alef and yaa forms unified, and ة/ه, ؤ/و, ئ/ي treated as the same. Prefixes ال، ب، و، ل are removed.');
  out.push('- The forbidden-word list is never shown to users. It lists Arabic words for "safe" that must not appear in any app text.');
  out.push('- This file is generated: run `npm run make:arabic-review` after changing any Arabic string (a test fails if it is out of date). Your corrections go in the last column; the engineer then applies them in the source files.');
  out.push('');
  let n = 0;
  let group = '';
  for (const r of rows) {
    if (r.group !== group) {
      group = r.group;
      out.push('');
      out.push(`## ${group}`);
      out.push('');
      out.push('| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |');
      out.push('| --- | --- | --- | --- | --- | --- | --- |');
    }
    n++;
    out.push(`| ${n} | ${cell(r.key)} | ${cell(r.ar)} | ${cell(r.en)} | ${cell(r.where)} |  |  |`);
  }
  out.push('');
  out.push(`Total: ${n} Arabic strings.`);
  out.push('');
  return out.join('\n');
}
