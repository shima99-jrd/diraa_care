// Text normalisation for label text. Pure functions, no network.
// Decisions are marked DECISION so they can be reviewed with the founder / a native Arabic speaker.

/** DECISION: Arabic normalisation. Removes diacritics, tatweel; unifies alef and yaa forms.
 *  NOT unified (kept as-is): ta marbuta (ة) vs ha (ه), and hamza-on-waw/yaa (ؤ, ئ).
 *  Reason: unifying them can merge different words; none of the current rule wordings need it. */
export function normalizeArabic(input: string): string {
  return input
    .normalize('NFKC') // presentation forms (ﻓ) and ligatures become base letters
    .replace(/[ً-ٰٟۖ-ۭ]/g, '') // tashkeel, dagger alef, Quranic marks
    .replace(/ـ/g, '') // tatweel
    .replace(/[أإآٱ]/g, 'ا') // أ إ آ ٱ -> ا
    .replace(/[ىی]/g, 'ي') // ى and Persian ی -> ي
    .replace(/ک/g, 'ك'); // Persian ک -> ك
}

/** Lowercase + Arabic normalisation + whitespace collapse. Keeps punctuation (needed for splitting). */
export function normalizeBasic(input: string): string {
  return normalizeArabic(input).toLowerCase().replace(/\s+/g, ' ').trim();
}

const hasArabic = (s: string) => /[؀-ۿ]/.test(s);
export { hasArabic };

/** Words a label may put before the list; dropped so they do not count as ingredients. */
const HEADER_WORDS = new Set(['ingredients', 'ingredient', 'المكونات', 'مكونات']);

/** DECISION: phrases that start a "may contain" statement. Everything from the first marker to the
 *  end of the text is the may-contain segment. Arabic markers need native review. */
const MAY_CONTAIN_MARKERS = [
  'may also contain',
  'may contain',
  'contains traces of',
  'traces of',
  'produced in a facility',
  'manufactured in a facility',
  'made in a facility',
  'قد يحتوي',
  'قد تحتوي',
  'اثار من',
];

export interface SplitLabel {
  /** Ingredient items (each an array of normalised words) before any may-contain marker. */
  main: string[][];
  /** Items after a may-contain marker. */
  mayContain: string[][];
}

/** Split an item string into words. Punctuation other than letters/digits becomes a space. */
function words(item: string): string[] {
  return item
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** DECISION: items are separated by commas, semicolons, parentheses, brackets, periods, colons,
 *  newlines and slashes (Latin and Arabic comma/semicolon). Matching never crosses an item boundary. */
function toItems(segment: string): string[][] {
  return segment
    .split(/[,;،؛()[\]{}\n\r.:•·|/]+/)
    .map(words)
    .filter((w) => w.length > 0 && !(w.length === 1 && HEADER_WORDS.has(w[0])));
}

export function splitLabel(raw: string): SplitLabel {
  // Newlines are item separators, so keep them until after marker search.
  const text = normalizeArabic(raw).toLowerCase().replace(/[ \t]+/g, ' ');
  let cut = -1;
  for (const m of MAY_CONTAIN_MARKERS) {
    const i = text.indexOf(m);
    if (i !== -1 && (cut === -1 || i < cut)) cut = i;
  }
  const main = cut === -1 ? text : text.slice(0, cut);
  const may = cut === -1 ? '' : text.slice(cut);
  return { main: toItems(main), mayContain: toItems(may) };
}

/** Arabic prefixes handled by normalisation: ال (the), ب (with), و (and), ل (for), and combinations.
 *  Longest first. DECISION: a prefix is stripped only if at least 2 letters remain. */
const AR_PREFIXES = ['وبال', 'وال', 'بال', 'لل', 'ال', 'و', 'ب', 'ل'];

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
export function readStats(items: string[][]): { letters: number; words: number; letterRatio: number } {
  const flat = items.flat();
  const wordsWithLetters = flat.filter((w) => /\p{L}/u.test(w));
  const letters = [...wordsWithLetters.join('')].filter((c) => /\p{L}/u.test(c)).length;
  const nonSpace = flat.join('').length;
  return { letters, words: wordsWithLetters.length, letterRatio: nonSpace === 0 ? 0 : letters / nonSpace };
}
