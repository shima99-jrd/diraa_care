// Matching engine: label text + rules -> outcome. Pure function. No AI, no network, no sentences.
// The engine returns rule ids and fields only; user-facing text is built elsewhere
// (from rule fields and src/i18n/safetyStrings.ts).
//
// MATCHING APPROACH (documented in docs/TRD.md):
//  1. Text is split into ingredient items (commas, semicolons, parentheses...). Each word keeps its
//     original characters (for display) and a matching form (case, Arabic diacritics, letter unification).
//     Text after "may contain" goes to a separate segment.
//  2. Matching is WORD-BASED, never substring: a wording matches only a run of whole words in one item.
//     English: an optional plural "s" is allowed on the last word ("broad beans").
//     Arabic: a word also matches itself minus one prefix (ال, ب, و, ل and combinations).
//  3. LONGEST PHRASE FIRST: candidate matches and exclusions are sorted by number of words and claim
//     their words greedily, so "فول سوداني" (exclusion) beats "فول", and "فول عريض" beats "فول".
//  4. A claimed exclusion produces no match (peanut, soybean).
//  5. A wording flagged unknown_follower (bare "فول") followed by another unclaimed word becomes Uncertain.
//  6. A match found after "may contain" is never Alert: it is Uncertain with mayContain = true.
//  7. Precedence: Alert > Uncertain > NothingFound. Fail closed: Retake unless the text is a real read.
import { MIN_LETTER_RATIO, MIN_LETTERS, MIN_WORDS } from './config.js';
import { hasArabic, readStats, splitLabel, wordForms, type Word } from './normalize.js';
import type { Rule } from './schema.js';

export type Outcome = 'alert' | 'uncertain' | 'nothing_found' | 'retake';
export type RetakeReason =
  | 'empty'
  | 'too_short'
  | 'garbage'
  | 'illegible'
  // double read (see doubleRead.ts): Nothing found needs a second read that agrees
  | 'second_read_missing' // no second read was made, or it failed
  | 'second_read_unreadable' // the second read could not read the label
  | 'reads_disagree'; // both reads found nothing, but their texts differ a lot

export interface RuleMatch {
  ruleId: string;
  /** Grade after engine decisions (may-contain and unknown-follower force 'uncertain'). */
  grade: 'alert' | 'uncertain';
  /** The grade the rule itself carries. */
  ruleGrade: 'alert' | 'uncertain';
  /** The matched words as printed on the label (original characters, for display). */
  matchedText: string;
  /** The matched words in matching form (for comparison and tests). */
  matchedNormalized: string;
  variant: string; // the rule wording that matched, as written in the rules file
  lang: 'en' | 'ar'; // language of the matched wording
  evidenceLevel: Rule['evidence_level'];
  basis: Rule['basis'];
  reviewStatus: Rule['review_status'];
  mayContain: boolean;
  reason: 'variant' | 'unknown_follower';
}

export interface ExcludedMatch {
  ruleId: string;
  exclusion: string;
  lang: 'en' | 'ar';
  mayContain: boolean;
}

export interface MatchResult {
  outcome: Outcome;
  matches: RuleMatch[];
  excluded: ExcludedMatch[];
  retakeReason?: RetakeReason;
  /** True while any rule in the table is still a draft (drives the draft badge). */
  draftRules: boolean;
}

interface Candidate {
  start: number;
  len: number;
  kind: 'match' | 'exclude';
  rule: Rule;
  text: string;
  lang: 'en' | 'ar';
  unknownFollower: boolean;
}

/** Split a rule wording into comparable words (same normalisation as label text). */
function wordingWords(text: string): string[] {
  return splitLabel(text).main.flat().map((w) => w.norm);
}

function wordMatches(labelWord: string, wordingWord: string, isLast: boolean): boolean {
  if (hasArabic(wordingWord) || hasArabic(labelWord)) {
    const a = wordForms(labelWord);
    return wordForms(wordingWord).some((f) => a.includes(f));
  }
  // English: whole word; plural "s" tolerated on the last word only.
  return labelWord === wordingWord || (isLast && labelWord === wordingWord + 's');
}

function findCandidates(item: Word[], rules: Rule[]): Candidate[] {
  const out: Candidate[] = [];
  for (const rule of rules) {
    const sets: Array<['match' | 'exclude', Array<{ text: string; lang: 'en' | 'ar'; unknown_follower?: 'uncertain' }>]> = [
      ['match', rule.variants],
      ['exclude', rule.exclusions],
    ];
    for (const [kind, list] of sets) {
      for (const w of list) {
        const ww = wordingWords(w.text);
        if (ww.length === 0) continue;
        for (let i = 0; i + ww.length <= item.length; i++) {
          if (ww.every((word, k) => wordMatches(item[i + k].norm, word, k === ww.length - 1)))
            out.push({ start: i, len: ww.length, kind, rule, text: w.text, lang: w.lang, unknownFollower: w.unknown_follower === 'uncertain' });
        }
      }
    }
  }
  return out;
}

function matchItem(item: Word[], rules: Rule[], mayContain: boolean): { matches: RuleMatch[]; excluded: ExcludedMatch[] } {
  const cands = findCandidates(item, rules).sort(
    // longest phrase first; on a tie an exclusion wins; then left to right
    (a, b) => b.len - a.len || (a.kind === b.kind ? 0 : a.kind === 'exclude' ? -1 : 1) || a.start - b.start,
  );
  const claimed: boolean[] = item.map(() => false);
  const taken: Candidate[] = [];
  for (const c of cands) {
    const free = claimed.slice(c.start, c.start + c.len).every((x) => !x);
    if (!free) continue;
    for (let k = c.start; k < c.start + c.len; k++) claimed[k] = true;
    taken.push(c);
  }
  taken.sort((a, b) => a.start - b.start);

  const matches: RuleMatch[] = [];
  const excluded: ExcludedMatch[] = [];
  for (const c of taken) {
    if (c.kind === 'exclude') {
      excluded.push({ ruleId: c.rule.id, exclusion: c.text, lang: c.lang, mayContain });
      continue;
    }
    // A following word counts as "unknown" only if no wording or exclusion claimed it.
    const next = c.start + c.len;
    const followedByUnknown = c.unknownFollower && next < item.length && !claimed[next];
    const forcedUncertain = mayContain || followedByUnknown;
    const span = item.slice(c.start, c.start + c.len);
    matches.push({
      ruleId: c.rule.id,
      grade: forcedUncertain ? 'uncertain' : c.rule.grade,
      ruleGrade: c.rule.grade,
      matchedText: span.map((w) => w.orig).join(' '),
      matchedNormalized: span.map((w) => w.norm).join(' '),
      variant: c.text,
      lang: c.lang,
      evidenceLevel: c.rule.evidence_level,
      basis: c.rule.basis,
      reviewStatus: c.rule.review_status,
      mayContain,
      reason: followedByUnknown ? 'unknown_follower' : 'variant',
    });
  }
  return { matches, excluded };
}

export function matchIngredients(text: string, rules: Rule[], opts: { legible?: boolean } = {}): MatchResult {
  const draftRules = rules.some((r) => r.review_status === 'draft');
  const retake = (retakeReason: RetakeReason): MatchResult => ({ outcome: 'retake', matches: [], excluded: [], retakeReason, draftRules });

  // Fail closed: the model said it could not read the label.
  if (opts.legible === false) return retake('illegible');
  if (typeof text !== 'string' || text.trim() === '') return retake('empty');

  const { main, mayContain } = splitLabel(text);
  const matches: RuleMatch[] = [];
  const excluded: ExcludedMatch[] = [];
  // Each condition (g6pd, allergy:peanut, ...) is matched on its own: one condition's exclusions
  // (for example fava excluding Arabic "peanut") must never hide another condition's match.
  const groups = new Map<string, Rule[]>();
  for (const r of rules) groups.set(r.condition, [...(groups.get(r.condition) ?? []), r]);
  for (const [items, isMay] of [[main, false], [mayContain, true]] as const) {
    for (const item of items) {
      for (const group of groups.values()) {
        const r = matchItem(item, group, isMay);
        matches.push(...r.matches);
        excluded.push(...r.excluded);
      }
    }
  }

  // A hit is shown even on a short read: it can only add a warning, never remove one.
  if (matches.some((m) => m.grade === 'alert')) return { outcome: 'alert', matches, excluded, draftRules };
  if (matches.length > 0) return { outcome: 'uncertain', matches, excluded, draftRules };

  // No match: NothingFound only for a real read of the ingredient list (thresholds in config.ts).
  const stats = readStats(main);
  if (stats.words === 0) return retake('garbage');
  if (stats.letterRatio < MIN_LETTER_RATIO) return retake('garbage');
  if (stats.letters < MIN_LETTERS || stats.words < MIN_WORDS) return retake('too_short');
  return { outcome: 'nothing_found', matches, excluded, draftRules };
}
