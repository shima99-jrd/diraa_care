// One analysis: ingredient text -> the SAME engine as the main app. Deterministic: the same text and the same health
// file always give the same result. Saved samples carry their saved readings (double read); typed text is the user's own.
import { combineReads, readAgreement } from '../engine/doubleRead';
import { matchIngredients, type MatchResult } from '../engine/match';
import { READ_AGREEMENT_MIN_SIMILARITY } from '../engine/config';
import { rulesForProfile, type ProfileSelection } from '../engine/profileRules';
import { bundledRules } from '../ui/lib/rules';
import type { HistoryEntry } from './store';

export type Status = 'alert' | 'unsure' | 'no_match' | 'no_checks';
export type Clarity = 'high' | 'medium' | 'manual';

export interface Analysis {
  status: Status;
  match: MatchResult | null;
  /** Ingredients by line of the label (English line, Arabic line...), or the typed list. */
  ingredientGroups: string[][];
  mayContain: string[];
  clarity: Clarity;
  /** True when a Retake reason says the second saved reading is missing. */
  noSecondRead: boolean;
  /** True when the text itself was too short or unclear to analyse. */
  unclearInput: boolean;
}

const HEADER = /^\s*(ingredients|المكونات|المكوّنات)\s*[:：]?\s*/i;
const SPLIT = /[,،;؛]/;
const MAY = /(may contain|traces of|قد يحتوي|قد تحتوي|آثار من|اثار من)/i;

/** Split the label text into display lists (one per line). Display only: the engine does its own matching. */
export function ingredientLines(text: string): { groups: string[][]; mayContain: string[] } {
  const groups: string[][] = [];
  const mayContain: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.replace(HEADER, '').trim();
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

export function analyze(e: Pick<HistoryEntry, 'kind' | 'text' | 'verifyText' | 'selection'>): Analysis {
  const rules = rulesForProfile(bundledRules, e.selection as ProfileSelection);
  const { groups, mayContain } = ingredientLines(e.text);
  const base = { ingredientGroups: groups, mayContain, noSecondRead: false, unclearInput: false };
  const clarity: Clarity = e.kind === 'manual' ? 'manual' : e.verifyText && readAgreement({ text: e.text, legible: true }, { text: e.verifyText, legible: true }) >= READ_AGREEMENT_MIN_SIMILARITY ? 'high' : 'medium';
  if (rules.length === 0) return { ...base, status: 'no_checks', match: null, clarity };

  const match =
    e.kind === 'manual'
      ? matchIngredients(e.text, rules, { legible: true }) // typed by the user: not an AI reading, so one input is the input
      : combineReads({ text: e.text, legible: true }, e.verifyText ? { text: e.verifyText, legible: true } : undefined, rules);
  const status: Status = match.outcome === 'alert' ? 'alert' : match.outcome === 'nothing_found' ? 'no_match' : 'unsure'; // uncertain and retake
  return {
    ...base,
    status,
    match,
    clarity,
    noSecondRead: match.retakeReason === 'second_read_missing',
    unclearInput: match.outcome === 'retake' && match.retakeReason !== 'second_read_missing',
  };
}
