// Which rules apply to a user: ONLY the conditions they selected (G6PD and/or food allergens).
// Pure function. Rule `condition` values: "g6pd" or "allergy:<allergen id>".
import type { Rule } from './schema.js';

export const ALLERGEN_IDS = ['milk', 'egg', 'peanut', 'tree_nuts', 'wheat', 'soy', 'fish', 'shellfish', 'sesame'] as const;
export type AllergenId = (typeof ALLERGEN_IDS)[number];

export interface ProfileSelection {
  conditions: string[];
  allergens: string[];
}

/** The condition ids a profile selects, in rule form. */
export function selectedConditions(p: ProfileSelection): string[] {
  const out: string[] = [];
  if (p.conditions.includes('g6pd')) out.push('g6pd');
  for (const a of p.allergens) if ((ALLERGEN_IDS as readonly string[]).includes(a)) out.push(`allergy:${a}`);
  return out;
}

/** Rules for the selected conditions only. An empty selection gives no rules (the UI requires a selection). */
export function rulesForProfile(rules: Rule[], p: ProfileSelection): Rule[] {
  const wanted = new Set(selectedConditions(p));
  return rules.filter((r) => wanted.has(r.condition));
}
