// One analysis: ingredient text -> the SAME rules engine as the main app. Deterministic: the same text and the same health
// file always give the same result. The AI only READ the text (OCR); fixed, documented rules decide. A finding is only an
// Alert when its rule has a named source URL and a source quote (the documentation guard below).
import { combineReads, readAgreement } from '../engine/doubleRead';
import { matchIngredients, type MatchResult } from '../engine/match';
import { READ_AGREEMENT_MIN_SIMILARITY } from '../engine/config';
import { rulesForProfile, type ProfileSelection } from '../engine/profileRules';
import type { Rule } from '../engine/schema';
import { bundledRules } from '../ui/lib/rules';
import type { HistoryEntry } from './store';

export type Status = 'alert' | 'unsure' | 'no_match' | 'no_checks';
/** Clarity of the whole extraction. */
export type Clarity = 'high' | 'medium' | 'manual';
/** Reliability of ONE finding: found by both readings, by one, or from the user's own text. */
export type Reliability = 'high' | 'medium' | 'user';
/** Review state of a finding (owner wording): documented alert, needs review, or not enough information. */
export type ReviewState = 'documented' | 'needs_review' | 'insufficient';

export interface Finding {
  ruleId: string;
  grade: 'alert' | 'uncertain';
  matchedTexts: string[];
  mayContain: boolean;
  unclearWording: boolean;
  reliability: Reliability;
  state: ReviewState;
}

export interface Analysis {
  status: Status;
  match: MatchResult | null;
  findings: Finding[];
  /** Ingredients the system could not verify: uncertain matches (vague or "may contain" wording). */
  unverified: string[];
  /** Ingredients by line of the label (English line, Arabic line...), or the typed list. */
  ingredientGroups: string[][];
  mayContain: string[];
  clarity: Clarity;
  /** True when a Retake reason says the second reading is missing. */
  noSecondRead: boolean;
  /** True when the text itself was too short or unclear to analyse. */
  unclearInput: boolean;
}

const HEADER = /^\s*(ingredients|المكونات|المكوّنات)\s*[:：]?\s*/i;
const SPLIT = /[,،;؛]/;
const MAY = /(may contain|traces of|قد يحتوي|قد تحتوي|آثار من|اثار من)/i;

/** Clean and split the label text into display lists (one per line). Display only: the engine does its own matching. */
export function ingredientLines(text: string): { groups: string[][]; mayContain: string[] } {
  const groups: string[][] = [];
  const mayContain: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.replace(HEADER, '').replace(/\s+/g, ' ').trim();
    if (!line) continue;
    const m = line.search(MAY);
    if (m >= 0) {
      const tail = line.slice(m).replace(MAY, '').replace(/^[\s:：-]+/, '');
      mayContain.push(...tail.split(SPLIT).map((s) => s.replace(/[.。]$/, '').trim()).filter(Boolean));
      line = line.slice(0, m);
    }
    const items = line.split(SPLIT).map((s) => s.replace(/[.。]$/, '').trim()).filter(Boolean);
    if (items.length) groups.push(items);
  }
  return { groups, mayContain };
}

/** A rule may raise an Alert only with a named source URL AND a quote from it (owner rule, 30 Nov 2026). */
export const isDocumented = (r: Pick<Rule, 'source_url' | 'source_quote'>): boolean => !!r.source_url && !!r.source_quote;

type Input = Pick<HistoryEntry, 'kind' | 'text' | 'verifyText' | 'selection'> & { edited?: boolean };

export function analyze(e: Input, allRules: Rule[] = bundledRules): Analysis {
  const rules = rulesForProfile(allRules, e.selection as ProfileSelection);
  const byId = new Map(allRules.map((r) => [r.id, r]));
  const { groups, mayContain } = ingredientLines(e.text);
  const own = e.kind === 'manual' || !!e.edited; // the user's own input, not an AI reading
  const twoReads = !own && !!e.verifyText;
  const agree = twoReads && readAgreement({ text: e.text, legible: true }, { text: e.verifyText!, legible: true }) >= READ_AGREEMENT_MIN_SIMILARITY;
  const clarity: Clarity = own ? 'manual' : agree ? 'high' : 'medium';
  const base = { ingredientGroups: groups, mayContain, noSecondRead: false, unclearInput: false, findings: [] as Finding[], unverified: [] as string[], clarity };
  if (rules.length === 0) return { ...base, status: 'no_checks', match: null };

  const match = own
    ? matchIngredients(e.text, rules, { legible: true }) // typed or edited by the user: one input is the input
    : combineReads({ text: e.text, legible: true }, e.verifyText ? { text: e.verifyText, legible: true } : undefined, rules);

  // which reading found which rule (for the reliability of each finding)
  const ids = (text: string | null) => new Set(text ? matchIngredients(text, rules, { legible: true }).matches.map((m) => m.ruleId) : []);
  const in1 = ids(e.text);
  const in2 = ids(e.verifyText);

  const findings: Finding[] = [];
  for (const m of match.matches) {
    const rule = byId.get(m.ruleId);
    if (!rule) continue;
    let f = findings.find((x) => x.ruleId === m.ruleId);
    if (!f) {
      f = { ruleId: m.ruleId, grade: m.grade, matchedTexts: [], mayContain: true, unclearWording: false, reliability: own ? 'user' : in1.has(m.ruleId) && in2.has(m.ruleId) ? 'high' : 'medium', state: 'insufficient' };
      findings.push(f);
    }
    if (!f.matchedTexts.includes(m.matchedText)) f.matchedTexts.push(m.matchedText);
    if (m.grade === 'alert') f.grade = 'alert';
    if (!m.mayContain) f.mayContain = false;
    if (m.reason === 'unknown_follower') f.unclearWording = true;
  }
  for (const f of findings) {
    const rule = byId.get(f.ruleId)!;
    // the documentation guard: no Alert without a documented rule and its source
    if (f.grade === 'alert' && !isDocumented(rule)) f.grade = 'uncertain';
    f.state = f.grade === 'alert' ? 'documented' : isDocumented(rule) && rule.basis !== 'label_ambiguity' ? 'needs_review' : 'insufficient';
  }
  findings.sort((a, b) => (a.grade === b.grade ? 0 : a.grade === 'alert' ? -1 : 1));

  const status: Status = match.outcome === 'retake' ? 'unsure' : findings.some((f) => f.grade === 'alert') ? 'alert' : findings.length > 0 ? 'unsure' : 'no_match';
  return {
    ...base,
    status,
    match,
    findings,
    unverified: findings.filter((f) => f.grade === 'uncertain').flatMap((f) => f.matchedTexts),
    noSecondRead: match.retakeReason === 'second_read_missing',
    unclearInput: match.outcome === 'retake' && match.retakeReason !== 'second_read_missing',
  };
}
