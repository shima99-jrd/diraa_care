// Medicine check. Pure function: no network, no AI, no sentences.
// The AI only READ the text (name, active ingredient). The rules decide. Outcomes (and nothing else):
//   known_concern     a rule matches the user's conditions            -> "Known concern, ask a pharmacist or doctor"
//   no_match          not in our table / not for this profile         -> "We could not match this medicine to our rules..."
//   no_concern_found  TWO separate reads agree on the active ingredient AND the table has an entry for it,
//                     for the user's conditions, with no concern      -> "No concern found in our rules; this is not approval"
//   retake            unreadable, or the second read is missing/unreadable (fail closed)
// A medicine is never shown as OK, fine or allowed. A known concern in EITHER read wins.
import { matchIngredients } from './match.js';
import type { MedicineRule } from './medicineSchema.js';
import type { Rule } from './schema.js';
import type { Read } from './doubleRead.js';

export type MedicineOutcome = 'known_concern' | 'no_match' | 'no_concern_found' | 'retake';

export interface MedicineResult {
  outcome: MedicineOutcome;
  /** Rule ids that matched (known concern: the concerns; no concern: the agreed ingredients). */
  ruleIds: string[];
  /** The wording(s) matched, as printed on the pack. */
  matchedTexts: string[];
  retakeReason?: 'illegible' | 'second_read_missing' | 'second_read_unreadable';
  draftRules: boolean;
}

/** A medicine entry as a plain rule, so the same word-based matching (whole words, Arabic normalisation) is used. */
function asRule(m: MedicineRule): Rule {
  return {
    id: m.id,
    condition: `medicine:${m.condition}`,
    ingredient_en: m.active_ingredient_en,
    ingredient_ar: m.active_ingredient_ar,
    grade: 'alert',
    basis: 'medical_evidence',
    variants: m.names.map((n) => ({ text: n.text, lang: n.lang, ...(n.needs_native_review ? { needs_native_review: true } : {}) })),
    exclusions: [],
    evidence_level: m.evidence_level,
    explanation_en: m.explanation_en,
    explanation_ar: m.explanation_ar,
    uncertain_reason_en: null,
    uncertain_reason_ar: null,
    source_name: m.source_name,
    source_url: m.source_url,
    source_quote: m.source_quote,
    review_status: m.review_status,
    reviewer_name: m.reviewer_name,
    review_date: m.review_date,
  };
}

interface Found {
  concern: Map<string, string[]>; // rule id -> matched texts
  clear: Map<string, string[]>;
}

function find(text: string, rules: MedicineRule[]): Found {
  const byId = new Map(rules.map((r) => [r.id, r]));
  const out: Found = { concern: new Map(), clear: new Map() };
  const res = matchIngredients(text, rules.map(asRule), { legible: true });
  for (const m of res.matches) {
    const r = byId.get(m.ruleId);
    if (!r) continue;
    const target = r.concern_level === 'known_concern' ? out.concern : out.clear;
    target.set(r.id, [...(target.get(r.id) ?? []), m.matchedText]);
  }
  return out;
}

const merge = (a: Map<string, string[]>, b: Map<string, string[]>): Map<string, string[]> => {
  const out = new Map(a);
  for (const [k, v] of b) out.set(k, [...(out.get(k) ?? []), ...v]);
  return out;
};
const uniq = (xs: string[]) => [...new Set(xs)];

export function checkMedicine(first: Read, second: Read | null | undefined, rules: MedicineRule[], conditions: string[]): MedicineResult {
  const applicable = rules.filter((r) => conditions.includes(r.condition));
  const draftRules = applicable.some((r) => r.review_status === 'draft');
  const done = (outcome: MedicineOutcome, f?: Map<string, string[]>, retakeReason?: MedicineResult['retakeReason']): MedicineResult => ({
    outcome,
    ruleIds: f ? [...f.keys()] : [],
    matchedTexts: f ? uniq([...f.values()].flat()) : [],
    ...(retakeReason ? { retakeReason } : {}),
    draftRules,
  });

  if (!first.legible || first.text.trim() === '') return done('retake', undefined, 'illegible');
  const f1 = find(first.text, applicable);
  if (f1.concern.size > 0) return done('known_concern', f1.concern); // a concern stands; no second read needed

  // Nothing in our table for this profile: nothing to confirm either.
  if (applicable.length === 0) return done('no_match');

  // No concern in the first read: the second read must exist and be readable.
  if (!second) return done('retake', undefined, 'second_read_missing');
  if (!second.legible || second.text.trim() === '') return done('retake', undefined, 'second_read_unreadable');
  const f2 = find(second.text, applicable);
  if (f2.concern.size > 0) return done('known_concern', merge(f1.concern, f2.concern)); // a concern in either read wins

  // No concern in either read. "No concern found" only when both reads name the same table ingredient(s).
  const a = [...f1.clear.keys()].sort().join('|');
  const b = [...f2.clear.keys()].sort().join('|');
  if (a !== '' && a === b) return done('no_concern_found', merge(f1.clear, f2.clear));
  return done('no_match');
}
