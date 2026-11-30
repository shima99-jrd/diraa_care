// The rules bundled with the server. They decide only ONE thing here: whether the first read found nothing
// (so a second read is needed). The browser makes the final decision with its own rules and fails closed
// if the second read is missing (see src/engine/doubleRead.ts).
import rulesJson from '../../data/rules.json';
import { parseRulesFile, type Rule } from '../engine/schema';

export const serverRules: Rule[] = parseRulesFile(rulesJson).rules;
