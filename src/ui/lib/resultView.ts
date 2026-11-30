// Turns an engine result into what the screen shows. Sentences come ONLY from the rule fields
// (reviewed text stored in the rules) and src/i18n/safetyStrings.ts; never from model output.
import type { MatchResult } from '../../engine/match';
import { NO_SOURCE_LABEL, PLACEHOLDERS, type Rule } from '../../engine/schema';
import { safetyStrings, type Lang } from '../../i18n/safetyStrings';

export interface RuleView {
  ruleId: string;
  grade: 'alert' | 'uncertain';
  /** The wording(s) exactly as printed on the label. */
  matchedTexts: string[];
  /** Reason text from the rule fields (or a fixed "pending" string). */
  reasons: string[];
  /** Evidence level label; null for label-ambiguity rules (not a medical claim). */
  evidence: { level: string; raw: string } | null;
  /** Source; null for label-ambiguity rules. */
  source: { name: string; url: string | null; linkToBeConfirmed: boolean; toBeSupplied: boolean } | null;
  labelLimit: boolean;
  mayContain: boolean;
  unclearWording: boolean;
  /** The rule's condition ("g6pd", "allergy:milk"). */
  condition: string;
}

export interface ResultView {
  outcome: 'alert' | 'uncertain' | 'nothing_found';
  rules: RuleView[];
  /** True while any rule is a draft: the badge is then mandatory. */
  draft: boolean;
}

const isPlaceholder = (s: string | null | undefined): boolean => !s || (PLACEHOLDERS as readonly string[]).includes(s.trim());

export function buildResultView(result: MatchResult, rules: Rule[], lang: Lang): ResultView | null {
  if (result.outcome === 'retake') return null;
  const s = safetyStrings[lang];
  const byId = new Map(rules.map((r) => [r.id, r]));
  const grouped = new Map<string, RuleView>();

  for (const m of result.matches) {
    const rule = byId.get(m.ruleId);
    if (!rule) continue;
    let v = grouped.get(rule.id);
    if (!v) {
      const labelAmbiguity = rule.basis === 'label_ambiguity';
      const sourceMissing = isPlaceholder(rule.source_name);
      v = {
        ruleId: rule.id,
        grade: m.grade,
        matchedTexts: [],
        reasons: [],
        evidence: labelAmbiguity || rule.evidence_level === 'Not applicable' ? null : { level: s.evidenceLevels[rule.evidence_level], raw: rule.evidence_level },
        source:
          labelAmbiguity || rule.source_name === NO_SOURCE_LABEL
            ? null
            : {
                name: sourceMissing ? s.sourceToBeSupplied : rule.source_name,
                url: rule.source_url,
                linkToBeConfirmed: !sourceMissing && !rule.source_url,
                toBeSupplied: sourceMissing,
              },
        labelLimit: labelAmbiguity,
        mayContain: true,
        unclearWording: false,
        condition: rule.condition,
      };
      grouped.set(rule.id, v);
    }
    if (!v.matchedTexts.includes(m.matchedText)) v.matchedTexts.push(m.matchedText);
    if (m.grade === 'alert') v.grade = 'alert';
    if (!m.mayContain) v.mayContain = false; // "may contain" note only if every hit was in such a line
    if (m.reason === 'unknown_follower') v.unclearWording = true;
  }

  for (const v of grouped.values()) {
    const rule = byId.get(v.ruleId)!;
    const reason = lang === 'ar' ? rule.uncertain_reason_ar : rule.uncertain_reason_en;
    const explanation = lang === 'ar' ? rule.explanation_ar : rule.explanation_en;
    const parts: string[] = [];
    if (v.grade === 'uncertain' && !isPlaceholder(reason)) parts.push(reason as string);
    if (!isPlaceholder(explanation) && !v.labelLimit) parts.push(explanation);
    v.reasons = parts.length > 0 ? parts : [s.explanationPending];
  }

  const list = [...grouped.values()].sort((a, b) => (a.grade === b.grade ? 0 : a.grade === 'alert' ? -1 : 1));
  return { outcome: result.outcome, rules: list, draft: result.draftRules };
}

// ---- Medicine check ----
import type { MedicineResult } from '../../engine/medicine';
import type { MedicineRule } from '../../engine/medicineSchema';

export interface MedicineView {
  outcome: 'known_concern' | 'no_match' | 'no_concern_found';
  rules: RuleView[];
  draft: boolean;
}

/** Cards for the medicine rules that matched. Text comes from the rule fields only (never from model output). */
export function buildMedicineView(result: MedicineResult, rules: MedicineRule[], lang: Lang): MedicineView | null {
  if (result.outcome === 'retake') return null;
  const s = safetyStrings[lang];
  const byId = new Map(rules.map((r) => [r.id, r]));
  const cards: RuleView[] = [];
  for (const id of result.ruleIds) {
    const r = byId.get(id);
    if (!r) continue;
    const sourceMissing = isPlaceholder(r.source_name);
    const explanation = lang === 'ar' ? r.explanation_ar : r.explanation_en;
    cards.push({
      ruleId: r.id,
      grade: 'alert',
      matchedTexts: result.matchedTexts,
      reasons: [isPlaceholder(explanation) ? s.explanationPending : explanation],
      evidence: { level: s.evidenceLevels[r.evidence_level as Exclude<Rule['evidence_level'], 'Not applicable'>], raw: r.evidence_level },
      source: { name: sourceMissing ? s.sourceToBeSupplied : r.source_name, url: r.source_url, linkToBeConfirmed: !sourceMissing && !r.source_url, toBeSupplied: sourceMissing },
      labelLimit: false,
      mayContain: false,
      unclearWording: false,
      condition: r.condition,
    });
  }
  return { outcome: result.outcome, rules: cards, draft: result.draftRules };
}