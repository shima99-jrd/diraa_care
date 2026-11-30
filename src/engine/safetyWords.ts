// Words that must never appear in user-facing strings (CLAUDE.md safety rule 1).
// This file and *.test.ts files are the only places allowed to contain them.
import { normalizeArabic } from './normalize.js';

/** English: "safe", "unsafe", "safely", "safer", "safest" as whole words. ("safety" is not matched.) */
const EN = /\b(?:un)?safe(?:ly|r|st)?\b/i;

/** Arabic equivalents (matched after normalisation, with optional prefixes ال ب و ل).
 *  Draft list, needs native review: آمن/آمنة (safe, secure), مأمون (trusted/safe), أمان (safety),
 *  سالم/سالمة (sound, safe), سليم (sound). */
export const AR_WORDS = ['امن', 'امنه', 'امنة', 'امنين', 'امنون', 'مامون', 'مامونه', 'امان', 'سالم', 'سالمه', 'سليم'];
const AR = new RegExp(`(?:^|[^\\u0600-\\u06FF])(?:وبال|وال|بال|لل|ال|و|ب|ل)?(?:${AR_WORDS.join('|')})(?=[^\\u0600-\\u06FF]|$)`);

export function findForbiddenWord(s: string): string | null {
  const en = s.match(EN);
  if (en) return en[0];
  const ar = normalizeArabic(s).match(AR);
  return ar ? ar[0].trim() : null;
}
