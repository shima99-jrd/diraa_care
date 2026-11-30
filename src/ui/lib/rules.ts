// The rules bundled into the app. Validated at start-up: invalid rules data stops the app (fail closed).
// (Phase 4 will add a validated sync from the server; this bundled copy stays the fallback.)
import rulesJson from '../../../data/rules.json';
import medicineJson from '../../../data/medicine-rules.json';
import { parseMedicineRulesFile, type MedicineRule } from '../../engine/medicineSchema';
import { parseRulesFile, type Rule } from '../../engine/schema';

export const bundledRules: Rule[] = parseRulesFile(rulesJson).rules;

import { rulesForProfile } from '../../engine/profileRules';
/** The G6PD rules only (what a G6PD-only profile uses; the demo examples and many tests use this). */
export const g6pdRules: Rule[] = rulesForProfile(bundledRules, { conditions: ['g6pd'], allergens: [] });

/** Medicine rules (bundled, validated at start-up like the food rules). */
export const bundledMedicineRules: MedicineRule[] = parseMedicineRulesFile(medicineJson).rules;
