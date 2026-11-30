// The rules bundled into the app. Validated at start-up: invalid rules data stops the app (fail closed).
// (Phase 4 will add a validated sync from the server; this bundled copy stays the fallback.)
import rulesJson from '../../../data/rules.json';
import { parseRulesFile, type Rule } from '../../engine/schema';

export const bundledRules: Rule[] = parseRulesFile(rulesJson).rules;
