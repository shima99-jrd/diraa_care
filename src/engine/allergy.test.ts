// Allergy profile: the engine checks ONLY the conditions the user selected, with the existing matching
// (whole words, Arabic normalisation, "may contain" never Alert). Allergen rules come from EU Regulation 1169/2011, Annex II.
import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { combineReads } from './doubleRead';
import { matchIngredients } from './match';
import { ALLERGEN_IDS, rulesForProfile, selectedConditions } from './profileRules';
import { parseRulesFile } from './schema';
import { findForbiddenWord } from './safetyWords';

const all = parseRulesFile(rulesJson).rules;
const profile = (g6pd: boolean, allergens: string[] = []) => rulesForProfile(all, { conditions: g6pd ? ['g6pd'] : [], allergens });
const pad = 'Ingredients: sugar, salt, vegetable oil, flavouring';
const outcome = (text: string, rules = profile(true, ['milk'])) => matchIngredients(`${pad}, ${text}`, rules, { legible: true });

describe('rulesForProfile: only what the user selected is checked', () => {
  it('selectedConditions maps the profile to rule conditions', () => {
    expect(selectedConditions({ conditions: ['g6pd'], allergens: ['milk', 'sesame'] })).toEqual(['g6pd', 'allergy:milk', 'allergy:sesame']);
    expect(selectedConditions({ conditions: [], allergens: ['nonsense'] })).toEqual([]);
  });
  it('a G6PD-only profile gets no allergen rules, an allergy-only profile gets no G6PD rules', () => {
    expect(profile(true).every((r) => r.condition === 'g6pd')).toBe(true);
    expect(profile(false, ['peanut']).map((r) => r.id)).toEqual(['allergy-peanut']);
    expect(profile(false)).toEqual([]);
  });
  it('there is one rule for each of the nine allergens, all draft', () => {
    expect(ALLERGEN_IDS).toHaveLength(9);
    for (const a of ALLERGEN_IDS) {
      const r = all.find((x) => x.id === `allergy-${a}`)!;
      expect(r, a).toBeTruthy();
      expect(r.condition).toBe(`allergy:${a}`);
      expect(r.review_status).toBe('draft');
    }
  });
});

describe('matching follows the profile', () => {
  it('milk on the label: Alert for a milk-allergic user, nothing for a G6PD-only user', () => {
    expect(outcome('skimmed milk powder', profile(false, ['milk'])).outcome).toBe('alert');
    expect(outcome('skimmed milk powder', profile(true)).outcome).toBe('nothing_found');
  });
  it('fava on the label: Alert for G6PD, not for an allergy-only profile', () => {
    expect(outcome('fava flour', profile(true, ['milk'])).outcome).toBe('alert');
    expect(outcome('fava flour', profile(false, ['milk'])).outcome).toBe('nothing_found');
  });
  it('a user with G6PD and an allergy sees both kinds of rule', () => {
    const r = outcome('fava flour, egg powder', profile(true, ['egg']));
    expect(r.outcome).toBe('alert');
    expect(r.matches.map((m) => m.ruleId).sort()).toEqual(['allergy-egg', 'g6pd-fava']);
  });
  it('whole words only: buckwheat is not wheat; wheat flour is', () => {
    expect(outcome('buckwheat flour', profile(false, ['wheat'])).outcome).toBe('nothing_found');
    expect(outcome('wheat flour', profile(false, ['wheat'])).outcome).toBe('alert');
  });
  it('plural is tolerated: eggs, almonds, soybeans, crustaceans', () => {
    expect(outcome('eggs', profile(false, ['egg'])).outcome).toBe('alert');
    expect(outcome('roasted almonds', profile(false, ['tree_nuts'])).outcome).toBe('alert');
    expect(outcome('soybeans', profile(false, ['soy'])).outcome).toBe('alert');
    expect(outcome('crustaceans', profile(false, ['shellfish'])).outcome).toBe('alert');
  });
  it('"may contain" is never Alert: it is Uncertain, with the may-contain flag', () => {
    const r = matchIngredients(`${pad}. May contain peanuts`, profile(false, ['peanut']), { legible: true });
    expect(r.outcome).toBe('uncertain');
    expect(r.matches[0]).toMatchObject({ ruleId: 'allergy-peanut', grade: 'uncertain', ruleGrade: 'alert', mayContain: true });
  });
  it('Arabic peanut (فول سوداني) is an Alert for a peanut-allergic user, and still NOT a fava Alert for a G6PD user', () => {
    const text = 'المكونات: سكر، ملح، فول سوداني محمص، نكهة طبيعية';
    expect(matchIngredients(text, profile(false, ['peanut']), { legible: true }).outcome).toBe('alert');
    expect(matchIngredients(text, profile(true), { legible: true }).outcome).toBe('nothing_found');
    // both selected: only the peanut rule fires, the fava exclusion does not hide it
    const both = matchIngredients(text, profile(true, ['peanut']), { legible: true });
    expect(both.matches.map((m) => m.ruleId)).toEqual(['allergy-peanut']);
  });
  it('Arabic names with the article and prefixes: الحليب, بالقمح', () => {
    expect(matchIngredients('المكونات: سكر، الحليب، ملح، زيت نباتي', profile(false, ['milk']), { legible: true }).outcome).toBe('alert');
    expect(matchIngredients('المكونات: سكر، بالقمح، ملح، زيت نباتي', profile(false, ['wheat']), { legible: true }).outcome).toBe('alert');
  });
  it('Nothing found keeps the double-read rule for allergen profiles too', () => {
    const rules = profile(false, ['milk']);
    const first = { text: `${pad}, cocoa`, legible: true };
    expect(combineReads(first, undefined, rules).retakeReason).toBe('second_read_missing');
    expect(combineReads(first, null, rules).outcome).toBe('retake');
    expect(combineReads(first, { text: `${pad}, cocoa`, legible: true }, rules).outcome).toBe('nothing_found');
    // a milk hit in the second read wins
    expect(combineReads(first, { text: `${pad}, cocoa, milk`, legible: true }, rules).outcome).toBe('alert');
  });
  it('no selection, no rules: an unreadable label is still a Retake, never a guess', () => {
    expect(matchIngredients('', [], { legible: true }).outcome).toBe('retake');
    expect(matchIngredients('x', profile(false, ['milk']), { legible: false }).outcome).toBe('retake');
  });
});

describe('allergen rules come only from the approved source (EU Regulation 1169/2011, Annex II)', () => {
  const rules = all.filter((r) => r.condition.startsWith('allergy:'));
  it('each has the EUR-Lex URL, a quote, "Not reviewed" evidence (the source states none) and an explanation built from the quote', () => {
    for (const r of rules) {
      expect(r.source_url).toBe('https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32011R1169');
      expect(r.source_name).toBe('EU Regulation (EU) No 1169/2011, Annex II');
      expect(r.source_quote, r.id).toBeTruthy();
      expect(r.evidence_level).toBe('Not reviewed');
      expect(r.explanation_en).toContain(r.source_quote!);
      expect(r.explanation_en).toContain('Annex II');
      expect(r.review_status).toBe('draft');
    }
  });
  it('every English wording is a word that appears in the quoted Annex II entry (no outside knowledge)', () => {
    for (const r of rules)
      for (const v of r.variants.filter((x) => x.lang === 'en')) expect(r.source_quote!.toLowerCase(), `${r.id}: ${v.text}`).toContain(v.text.toLowerCase());
  });
  it('Arabic wordings are drafts for native review', () => {
    for (const r of rules) for (const v of r.variants.filter((x) => x.lang === 'ar')) expect(v.needs_native_review).toBe(true);
  });
  it('no rule text contains the word "safe" (English or Arabic)', () => {
    for (const r of all) for (const s of [r.explanation_en, r.explanation_ar, r.source_name, r.uncertain_reason_en ?? '', r.uncertain_reason_ar ?? '']) expect(findForbiddenWord(s), `${r.id}: ${s}`).toBeNull();
  });
});
