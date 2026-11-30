// Text normalisation for label text. Pure functions, no network.
// Decisions are marked DECISION so they can be reviewed with the founder / a native Arabic speaker.

/** Basic Arabic clean-up: removes diacritics and tatweel, unifies alef and yaa forms. */
export function normalizeArabic(input: string): string {
  return input
    .normalize('NFKC') // presentation forms (ﻓ) and ligatures become base letters
    .replace(/[ً-ٰٟۖ-ۭ]/g, '') // tashkeel, dagger alef, Quranic marks
    .replace(/ـ/g, '') // tatweel
    .replace(/[أإآٱ]/g, 'ا') // أ إ آ ٱ -> ا
    .replace(/[ىی]/g, 'ي') // ى and Persian ی -> ي
    .replace(/ک/g, 'ك'); // Persian ک -> ك
}

/** DECISION (founder-approved): the MATCHING FORM also unifies ة -> ه, ؤ -> و, ئ -> ي.
 *  It is used for comparison only; the original characters are kept for display (Word.orig). */
export function toMatchForm(word: string): string {
  return normalizeArabic(word)
    .toLowerCase()
    .replace(/ة/g, 'ه') // ة -> ه
    .replace(/ؤ/g, 'و') // ؤ -> و
    .replace(/ئ/g, 'ي'); // ئ -> ي
}

export const hasArabic = (s: string) => /[؀-ۿ]/.test(s);

/** One word of the label: as printed (orig) and in matching form (norm). */
export interface Word {
  orig: string;
  norm: string;
}

/** Words a label may put before the list; dropped so they do not count as ingredients. */
export const HEADER_WORD_LIST = ['ingredients', 'ingredient', 'المكونات', 'مكونات'];
const HEADER_WORDS = new Set(HEADER_WORD_LIST);

/** DECISION: phrases that start a "may contain" statement (founder-approved English list; Arabic
 *  markers need native review). The marker and everything after it, to the end of the text, form
 *  the may-contain segment. */
export const MAY_CONTAIN_MARKER_TEXT = [
  'may also contain',
  'may contain',
  'contains traces of',
  'traces of',
  'produced in a facility that also processes',
  'produced in a facility',
  'manufactured in a facility',
  'made in a facility',
  'قد يحتوي',
  'قد تحتوي',
  'اثار من',
];
const MAY_CONTAIN_MARKERS = MAY_CONTAIN_MARKER_TEXT.map((m) => m.split(' ').map(toMatchForm));

export interface SplitLabel {
  /** Ingredient items (each an array of words) before any may-contain marker. */
  main: Word[][];
  /** Items from the first may-contain marker onward. */
  mayContain: Word[][];
}

/** Split an item string into words. Keeps letters, digits and combining marks (Arabic diacritics);
 *  everything else (punctuation, hyphens) becomes a space. */
function words(item: string): Word[] {
  return item
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((orig) => ({ orig, norm: toMatchForm(orig) }))
    .filter((w) => w.norm.length > 0);
}

/** DECISION: items are separated by commas, semicolons, parentheses, brackets, periods, colons,
 *  newlines and slashes (Latin and Arabic comma/semicolon). Matching never crosses an item boundary. */
const SEPARATORS = /[,;،؛()[\]{}\n\r.:•·|/]+/;

function findMarker(item: Word[]): number {
  for (let k = 0; k < item.length; k++)
    for (const m of MAY_CONTAIN_MARKERS)
      if (k + m.length <= item.length && m.every((w, j) => item[k + j].norm === w)) return k;
  return -1;
}

export function splitLabel(raw: string): SplitLabel {
  const items = raw
    .split(SEPARATORS)
    .map(words)
    .filter((w) => w.length > 0 && !(w.length === 1 && HEADER_WORDS.has(w[0].norm)));
  const main: Word[][] = [];
  const mayContain: Word[][] = [];
  let inMay = false;
  for (const item of items) {
    if (inMay) {
      mayContain.push(item);
      continue;
    }
    const k = findMarker(item);
    if (k === -1) main.push(item);
    else {
      inMay = true;
      if (k > 0) main.push(item.slice(0, k));
      mayContain.push(item.slice(k));
    }
  }
  return { main, mayContain };
}

/** Arabic prefixes handled in the matching form: ال (the), ب (with), و (and), ل (for), and
 *  combinations. Longest first. DECISION: a prefix is stripped only if at least 2 letters remain. */
export const AR_PREFIXES = ['وبال', 'وال', 'بال', 'لل', 'ال', 'و', 'ب', 'ل'];

/** All forms a word may take: itself plus itself minus one Arabic prefix.
 *  Two words match if their form sets intersect, so "الفول", "بالفول", "للفول" and "فول" all meet. */
export function wordForms(word: string): string[] {
  const forms = new Set([word]);
  if (hasArabic(word)) {
    for (const p of AR_PREFIXES) {
      if (word.startsWith(p) && word.length - p.length >= 2) forms.add(word.slice(p.length));
    }
  }
  return [...forms];
}

/** Count letters, words and the letter ratio for the "is this a real read?" check. */
export function readStats(items: Word[][]): { letters: number; words: number; letterRatio: number } {
  const flat = items.flat().map((w) => w.norm);
  const wordsWithLetters = flat.filter((w) => /\p{L}/u.test(w));
  const letters = [...wordsWithLetters.join('')].filter((c) => /\p{L}/u.test(c)).length;
  const nonSpace = flat.join('').length;
  return { letters, words: wordsWithLetters.length, letterRatio: nonSpace === 0 ? 0 : letters / nonSpace };
}
