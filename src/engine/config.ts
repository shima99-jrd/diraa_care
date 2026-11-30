// Tunable engine settings, in one place. We will tune these on real labels.

/** A read counts as "real" (so NothingFound is allowed) only if the ingredient text has at least
 *  this many letters and words, and at least this share of its characters are letters. */
export const MIN_LETTERS = 15;
export const MIN_WORDS = 3;
export const MIN_LETTER_RATIO = 0.7;
