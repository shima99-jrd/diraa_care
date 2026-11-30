// Double read before "Nothing found" (safety improvement).
//
// Reading a label with a vision model can miss text. A miss that hides "fava" would turn a real Alert into
// "Nothing found". So "Nothing found" is shown ONLY when two independent reads of the same photo agree:
//   1. The first read is matched as usual. Alert, Uncertain or Retake stand as they are (a warning is never
//      removed, so no second read is needed).
//   2. If the first read gives Nothing found, a second read (next model in the chain, or a different prompt
//      when only one model exists) is matched too. Any Alert or Uncertain from the second read wins.
//   3. If both give Nothing found but the two texts differ a lot (similarity below
//      READ_AGREEMENT_MIN_SIMILARITY), the reads disagree: Retake.
//   4. A missing, failed or unreadable second read is Retake (fail closed).
// Pure function: no network, no AI. The browser applies it to what the server returns; the server only
// decides whether a second read is needed.
import { READ_AGREEMENT_MIN_SIMILARITY } from './config.js';
import { matchIngredients, type MatchResult } from './match.js';
import type { Rule } from './schema.js';
import { similarity } from './similarity.js';

export interface Read {
  text: string;
  legible: boolean;
}

export function combineReads(
  first: Read,
  second: Read | null | undefined,
  rules: Rule[],
  opts: { minSimilarity?: number } = {},
): MatchResult {
  const min = opts.minSimilarity ?? READ_AGREEMENT_MIN_SIMILARITY;
  const m1 = matchIngredients(first.text, rules, { legible: first.legible });
  if (m1.outcome !== 'nothing_found') return m1; // Alert, Uncertain and Retake stand

  const retake = (retakeReason: MatchResult['retakeReason']): MatchResult => ({ outcome: 'retake', matches: [], excluded: [], retakeReason, draftRules: m1.draftRules });
  if (!second) return retake('second_read_missing');

  const m2 = matchIngredients(second.text, rules, { legible: second.legible });
  // Union of matches: any Alert or Uncertain from the second read wins.
  if (m2.outcome === 'alert' || m2.outcome === 'uncertain') {
    return { outcome: m2.outcome, matches: [...m1.matches, ...m2.matches], excluded: [...m1.excluded, ...m2.excluded], draftRules: m1.draftRules };
  }
  if (m2.outcome === 'retake') return retake('second_read_unreadable');

  // Both reads found nothing: they must also agree with each other.
  if (similarity(first.text, second.text) < min) return retake('reads_disagree');
  return { outcome: 'nothing_found', matches: [], excluded: [...m1.excluded, ...m2.excluded], draftRules: m1.draftRules };
}

/** Similarity of the two reads (0 to 100), for logs and tests. */
export const readAgreement = (a: Read, b: Read): number => similarity(a.text, b.text);
