// Text similarity between two reads of the same label (and, in scripts, between OCR output and dataset text).
// Score = Dice coefficient on character bigrams after normalisation, as a percentage (0 to 100).
// Normalisation: matching form per word (case, Arabic diacritics and letter unification), punctuation and
// spacing ignored, so line breaks, commas and diacritics never lower the score.
import { toMatchForm } from './normalize.js';

function prep(s: string): string {
  return s
    .split(/\s+/)
    .map(toMatchForm)
    .join(' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function bigrams(s: string): Map<string, number> {
  const m = new Map<string, number>();
  for (let i = 0; i < s.length - 1; i++) {
    const g = s.slice(i, i + 2);
    m.set(g, (m.get(g) ?? 0) + 1);
  }
  return m;
}

export function similarity(a: string, b: string): number {
  const x = prep(a);
  const y = prep(b);
  if (x === '' && y === '') return 100;
  if (x === '' || y === '') return 0;
  const bx = bigrams(x);
  const by = bigrams(y);
  let overlap = 0;
  for (const [g, n] of bx) overlap += Math.min(n, by.get(g) ?? 0);
  const total = [...bx.values()].reduce((s, n) => s + n, 0) + [...by.values()].reduce((s, n) => s + n, 0);
  return total === 0 ? 0 : Math.round((200 * overlap) / total);
}
