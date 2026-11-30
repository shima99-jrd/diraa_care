import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { READ_AGREEMENT_MIN_SIMILARITY } from './config';
import { combineReads, readAgreement } from './doubleRead';
import { parseRulesFile } from './schema';
import { similarity } from './similarity';

const rules = parseRulesFile(rulesJson).rules.filter((r) => r.condition === 'g6pd');
const EN = 'Wheat flour, vegetable oil, sugar, salt, yeast, malt extract, natural flavouring.';
const AR = 'دقيق القمح، زيت نباتي، سكر، ملح، خميرة، مستخلص الشعير، نكهة طبيعية.';
const read = (text: string, legible = true) => ({ text, legible });

describe('the threshold is a named, documented constant', () => {
  it('is a percentage between 0 and 100', () => {
    expect(READ_AGREEMENT_MIN_SIMILARITY).toBe(85);
    expect(READ_AGREEMENT_MIN_SIMILARITY).toBeGreaterThan(0);
    expect(READ_AGREEMENT_MIN_SIMILARITY).toBeLessThan(100);
  });
});

describe('first read is not Nothing found: it stands (no second read needed)', () => {
  it('Alert stays Alert, whatever the second read is', () => {
    for (const second of [undefined, null, read(EN), read('', false)]) expect(combineReads(read(`${EN} fava flour`), second, rules).outcome).toBe('alert');
  });
  it('Uncertain stays Uncertain', () => expect(combineReads(read(`${EN} chickpeas`), undefined, rules).outcome).toBe('uncertain'));
  it('an unreadable first read stays Retake with its own reason', () => {
    const r = combineReads(read('', false), read(EN), rules);
    expect(r.outcome).toBe('retake');
    expect(r.retakeReason).toBe('illegible');
  });
});

describe('first read Nothing found, second read finds a match: the match wins (union)', () => {
  it('second read finds fava -> Alert, with the matched wording', () => {
    const r = combineReads(read(EN), read(`${EN} fava bean flour`), rules);
    expect(r.outcome).toBe('alert');
    expect(r.matches[0]).toMatchObject({ ruleId: 'g6pd-fava', matchedText: 'fava' });
  });
  it('second read finds chickpea -> Uncertain', () => expect(combineReads(read(EN), read(`${EN} chickpeas`), rules).outcome).toBe('uncertain'));
  it('second read finds legume flour in Arabic -> Uncertain, and still wins when the texts are very different', () => {
    const r = combineReads(read(EN), read('دقيق البقوليات'), rules);
    expect(r.outcome).toBe('uncertain');
  });
  it('a match from the second read is kept even if the reads disagree a lot (warnings are never dropped)', () => {
    expect(similarity(EN, `${AR} فول`)).toBeLessThan(READ_AGREEMENT_MIN_SIMILARITY);
    expect(combineReads(read(EN), read(`${AR} فول`), rules).outcome).toBe('alert');
  });
});

describe('both reads find nothing', () => {
  it('and agree -> Nothing found', () => {
    expect(combineReads(read(EN), read(EN), rules).outcome).toBe('nothing_found');
  });
  it('agree despite formatting differences (line breaks, commas, case)', () => {
    const second = 'wheat flour vegetable oil\nsugar salt yeast\nmalt extract natural flavouring';
    expect(readAgreement(read(EN), read(second))).toBeGreaterThanOrEqual(95);
    expect(combineReads(read(EN), read(second), rules).outcome).toBe('nothing_found');
  });
  it('agree despite small OCR slips', () => {
    const second = 'Wheat flour, vegetable oil, sugar, sait, yeast, malt extract, natural flavoring.';
    expect(readAgreement(read(EN), read(second))).toBeGreaterThanOrEqual(READ_AGREEMENT_MIN_SIMILARITY);
    expect(combineReads(read(EN), read(second), rules).outcome).toBe('nothing_found');
  });
  it('the reads disagree a lot -> Retake (reads_disagree), never Nothing found', () => {
    const other = 'Sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, hazelnuts, cream';
    expect(readAgreement(read(EN), read(other))).toBeLessThan(READ_AGREEMENT_MIN_SIMILARITY);
    const r = combineReads(read(EN), read(other), rules);
    expect(r.outcome).toBe('retake');
    expect(r.retakeReason).toBe('reads_disagree');
    expect(r.matches).toEqual([]);
  });
  it('one read has only half the label (a block was missed) -> reads_disagree', () => {
    const half = 'Wheat flour, vegetable oil, sugar, salt';
    const r = combineReads(read(`${EN} ${AR}`), read(half), rules);
    expect(r.retakeReason).toBe('reads_disagree');
  });
  it('the boundary: similarity at the threshold agrees, one point below disagrees', () => {
    const a = read(EN);
    const b = read('Wheat flour, vegetable oil, sugar, salt, yeast, malt extract, natural flavouring and some more extra words here');
    const s = similarity(a.text, b.text);
    expect(combineReads(a, b, rules, { minSimilarity: s }).outcome).toBe('nothing_found');
    expect(combineReads(a, b, rules, { minSimilarity: s + 1 }).outcome).toBe('retake');
  });
});

describe('second read missing or failed: fail closed to Retake', () => {
  for (const [name, second] of [['undefined (no second read was made)', undefined], ['null (the second read failed)', null]] as const) {
    it(name, () => {
      const r = combineReads(read(EN), second, rules);
      expect(r.outcome).toBe('retake');
      expect(r.retakeReason).toBe('second_read_missing');
    });
  }
  it('second read could not read the label (legible false, empty or too short) -> Retake', () => {
    for (const second of [read('', false), read('sugar, salt'), read('!!! ###')]) {
      const r = combineReads(read(EN), second, rules);
      expect(r.outcome).toBe('retake');
      expect(r.retakeReason).toBe('second_read_unreadable');
    }
  });
});

describe('result data', () => {
  it('keeps the draft flag and returns data only (no sentences)', () => {
    const r = combineReads(read(EN), read(EN), rules);
    expect(r.draftRules).toBe(true);
    expect(Object.keys(r).sort()).toEqual(['draftRules', 'excluded', 'matches', 'outcome']);
  });
});
