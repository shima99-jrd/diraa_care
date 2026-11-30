// Tunable engine settings, in one place. We will tune these on real labels.

/** A read counts as "real" (so NothingFound is allowed) only if the ingredient text has at least
 *  this many letters and words, and at least this share of its characters are letters. */
export const MIN_LETTERS = 15;
export const MIN_WORDS = 3;
export const MIN_LETTER_RATIO = 0.7;

/** Double read before "Nothing found": if the two reads of the same photo both find nothing but their
 *  texts are less similar than this (0 to 100, bigram Dice, see similarity.ts), the reads disagree and the
 *  app shows Retake instead of Nothing found.
 *  PROPOSED 85, to be tuned on real labels. Scores measured on synthetic pairs of one ingredient list
 *  (English, 7 items; Arabic block of the same list):
 *    formatting only (line breaks, commas, case)   100
 *    one letter wrong                               97
 *    two words with a letter wrong                  95
 *    one ingredient dropped                         96
 *    two ingredients dropped                        85
 *    English + Arabic block vs English only      68-77
 *    half of the ingredients                        65
 *    a different product                            26
 *  The comparison is "at least": 85 passes OCR slips and up to two dropped items (a dropped item cannot hide
 *  a match on its own: if either read contains a trigger word, that match wins) and sends larger
 *  differences, such as a missing block or several missing items, to Retake. Lower it if good photos are sent to Retake too often; raise it to be
 *  stricter. Check it against real pairs of reads with `npm run read:demo` (it prints the agreement). */
export const READ_AGREEMENT_MIN_SIMILARITY = 85;