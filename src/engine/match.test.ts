import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { matchIngredients } from './match';
import { parseRulesFile } from './schema';

const rules = parseRulesFile(rulesJson).rules.filter((r) => r.condition === 'g6pd');
const run = (text: string, legible?: boolean) => matchIngredients(text, rules, { legible });

// A realistic English label with no rule wording, long enough to count as a real read.
const LONG_EN = 'Ingredients: sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, salt';
const LONG_AR = 'المكونات: سكر، زبدة الكاكاو، حليب مجفف، مستحلب، خلاصة الفانيليا، ملح';

describe('fava: every wording in English and Arabic gives Alert with the rule evidence level', () => {
  const en = ['fava', 'faba bean', 'broad bean', 'Vicia faba', 'fava flour', 'fava protein'];
  const ar = ['فول', 'فول عريض', 'باقلاء'];
  for (const w of [...en, ...ar]) {
    it(`"${w}" -> alert`, () => {
      const r = run(`${LONG_EN}, ${w}`);
      expect(r.outcome).toBe('alert');
      const m = r.matches.find((x) => x.ruleId === 'g6pd-fava')!;
      expect(m.grade).toBe('alert');
      expect(m.evidenceLevel).toBe('Established');
      expect(m.lang).toBe(ar.includes(w) ? 'ar' : 'en');
    });
  }
  it('is case-insensitive and tolerates hyphens and plural', () => {
    expect(run(`${LONG_EN}, BROAD-BEANS`).outcome).toBe('alert');
    expect(run(`${LONG_EN}, vicia FABA`).outcome).toBe('alert');
  });
  it('matches inside a bracketed sub-list', () => {
    expect(run('chocolate (sugar, cocoa, fava flour), salt, vanilla').outcome).toBe('alert');
  });
});

describe('Arabic prefixes and diacritics', () => {
  for (const w of ['الفول', 'بالفول', 'والفول', 'للفول', 'الباقلاء', 'بالباقلاء']) {
    it(`prefixed "${w}" -> alert`, () => expect(run(`${LONG_AR}، ${w}`).outcome).toBe('alert'));
  }
  it('same result with and without diacritics', () => {
    const plain = run(`${LONG_AR}، باقلاء`);
    const marked = run(`${LONG_AR}، بَاقِلَّاء`);
    const fool = run(`${LONG_AR}، فُولٌ`);
    expect(marked.outcome).toBe(plain.outcome);
    expect(marked.matches.map((m) => m.matchedNormalized)).toEqual(plain.matches.map((m) => m.matchedNormalized));
    expect(fool.outcome).toBe('alert');
  });
  it('returns the original characters for display and the matching form separately', () => {
    const r = run(`${LONG_AR}، بَاقِلَّاء`);
    expect(r.matches[0].matchedText).toBe('بَاقِلَّاء'); // as printed, with diacritics
    expect(r.matches[0].matchedNormalized).toBe('باقلاء');
    const e = run(`${LONG_EN}, Broad BEANS`);
    expect(e.matches[0].matchedText).toBe('Broad BEANS');
    expect(e.matches[0].matchedNormalized).toBe('broad beans');
  });
  it('unifies alef forms, yaa forms and tatweel', () => {
    expect(run(`${LONG_AR}، اﻟﻔﻮل`).outcome).toBe('alert'); // presentation forms
    expect(run(`${LONG_AR}، فـــول`).outcome).toBe('alert'); // tatweel
    expect(run(`${LONG_AR}، حمّص`).outcome).toBe('uncertain');
  });
});

describe('Arabic exclusions: peanut and soybean are not fava', () => {
  const excluded = ['فول سوداني', 'فول الصويا', 'فول صويا', 'الفول السوداني', 'بالفول السوداني', 'والفول السوداني', 'للفول السوداني', 'فول السوداني'];
  for (const w of excluded) {
    it(`"${w}" with a full read -> nothing_found, never alert`, () => {
      const r = run(`${LONG_AR}، ${w}`);
      expect(r.outcome).toBe('nothing_found');
      expect(r.excluded.length).toBeGreaterThan(0);
    });
  }
  it('peanut only, short text -> retake (not alert, not nothing_found)', () => {
    const r = run('فول سوداني');
    expect(r.outcome).toBe('retake');
    expect(r.retakeReason).toBe('too_short');
  });
  it('peanut and bare fava on one label -> alert wins', () => {
    expect(run(`${LONG_AR}، فول سوداني، فول`).outcome).toBe('alert');
    expect(run(`${LONG_AR}، فول سوداني فول`).outcome).toBe('alert');
  });
  it('"فولاذ" (a different word) never matches', () => {
    expect(run(`${LONG_AR}، فولاذ`).outcome).toBe('nothing_found');
  });
});

describe('bare "فول" followed by another unknown word -> uncertain', () => {
  it('فول + unknown word', () => {
    const r = run(`${LONG_AR}، فول مدمس`);
    expect(r.outcome).toBe('uncertain');
    const m = r.matches[0];
    expect(m.reason).toBe('unknown_follower');
    expect(m.ruleGrade).toBe('alert');
    expect(m.ruleId).toBe('g6pd-fava');
  });
  it('فول alone in its item is still alert', () => expect(run(`${LONG_AR}، فول، ملح`).outcome).toBe('alert'));
  it('فول عريض (known phrase) stays alert, not downgraded', () => expect(run(`${LONG_AR}، فول عريض`).outcome).toBe('alert'));
});

describe('English matches whole words only', () => {
  for (const t of ['favalicious', 'unfavaed', 'Beanfava', 'chickpeasoup', 'bean']) {
    it(`"${t}" does not match`, () => expect(run(`${LONG_EN}, ${t}`).outcome).toBe('nothing_found'));
  }
  it('"broad" or "bean" alone do not match', () => expect(run(`${LONG_EN}, broad, green bean`).outcome).toBe('nothing_found'));
});

describe('unspecified legume wording -> uncertain (information gap)', () => {
  for (const w of ['legume flour', 'legume protein', 'pulse flour', 'vegetable protein', 'دقيق البقوليات', 'دقيق بقوليات']) {
    it(`"${w}"`, () => {
      const r = run(`${LONG_EN}, ${w}`);
      expect(r.outcome).toBe('uncertain');
      expect(r.matches[0]).toMatchObject({ ruleId: 'g6pd-legume-unspecified', basis: 'label_ambiguity', evidenceLevel: 'Not applicable' });
    });
  }
});

describe('chickpea -> uncertain (limited evidence)', () => {
  for (const w of ['chickpea', 'chickpeas', 'garbanzo', 'حمص', 'الحمص']) {
    it(`"${w}"`, () => {
      const r = run(`${LONG_EN}, ${w}`);
      expect(r.outcome).toBe('uncertain');
      expect(r.matches[0]).toMatchObject({ ruleId: 'g6pd-chickpea', evidenceLevel: 'Limited or conflicting' });
    });
  }
});

describe('other legumes are not flagged', () => {
  for (const w of ['pea protein', 'lentil', 'soy lecithin', 'peanut', 'henna']) {
    it(`"${w}" -> nothing_found on a full read`, () => expect(run(`${LONG_EN}, ${w}`).outcome).toBe('nothing_found'));
  }
});

describe('founder decisions: cautious fava oil, extra may-contain markers', () => {
  it('"زيت فول" (fava oil) stays Alert (cautious; specialist question)', () => {
    expect(run(`${LONG_AR}، زيت فول`).outcome).toBe('alert');
  });
  it('English may-contain markers', () => {
    for (const s of [
      `${LONG_EN}. Traces of fava.`,
      `${LONG_EN}. Produced in a facility that also processes fava beans.`,
      `${LONG_EN}, may contain fava`,
    ]) {
      const r = run(s);
      expect(r.outcome).toBe('uncertain');
      expect(r.matches[0].mayContain).toBe(true);
    }
  });
});

describe('Arabic letter unification in the matching form (ة/ه, ؤ/و, ئ/ي, ى/ي)', () => {
  // Synthetic test-only rule: these words are not in data/rules.json.
  const synth = [
    {
      ...rules[2],
      id: 'test-synthetic',
      variants: [
        { text: 'حبة', lang: 'ar', needs_native_review: true },
        { text: 'مؤونة', lang: 'ar', needs_native_review: true },
        { text: 'فئة', lang: 'ar', needs_native_review: true },
        { text: 'مصرى', lang: 'ar', needs_native_review: true },
      ],
      exclusions: [],
    },
  ] as typeof rules;
  const at = (w: string) => matchIngredients(`${LONG_AR}، ${w}`, synth).outcome;
  it('ة and ه match each other, both ways', () => {
    expect(at('حبه')).toBe('uncertain');
    expect(at('حبة')).toBe('uncertain');
    expect(matchIngredients(`${LONG_AR}، حبه`, [{ ...synth[0], variants: [{ text: 'حبه', lang: 'ar', needs_native_review: true }] }]).outcome).toBe('uncertain');
  });
  it('ؤ matches و', () => expect(at('موونة')).toBe('uncertain'));
  it('ئ matches ي', () => expect(at('فيه')).toBe('uncertain'));
  it('ى matches ي', () => expect(at('مصري')).toBe('uncertain'));
  it('works with a prefix', () => expect(at('بحبه')).toBe('uncertain'));
  it('does not over-match', () => expect(at('حبل')).toBe('nothing_found'));
});

describe('grading order: Alert > Uncertain > NothingFound', () => {
  it('alert beats uncertain', () => expect(run(`${LONG_EN}, chickpea, legume flour, fava`).outcome).toBe('alert'));
  it('uncertain beats nothing_found', () => expect(run(`${LONG_EN}, chickpea`).outcome).toBe('uncertain'));
  it('returns several matches', () => expect(run(`${LONG_EN}, chickpea, fava`).matches.length).toBe(2));
});

describe('"may contain" is never Alert', () => {
  it('English may contain fava -> uncertain with flag', () => {
    const r = run(`${LONG_EN}. May contain fava beans.`);
    expect(r.outcome).toBe('uncertain');
    expect(r.matches[0]).toMatchObject({ ruleId: 'g6pd-fava', mayContain: true, grade: 'uncertain', ruleGrade: 'alert' });
  });
  it('Arabic may contain', () => expect(run(`${LONG_AR}. قد يحتوي على باقلاء`).matches[0]).toMatchObject({ mayContain: true, grade: 'uncertain' }));
  it('main-list fava still wins over may-contain', () => expect(run(`${LONG_EN}, fava. May contain chickpea`).outcome).toBe('alert'));
  it('no matches in may-contain does not change a clean read', () => expect(run(`${LONG_EN}. May contain nuts`).outcome).toBe('nothing_found'));
});

describe('fail closed', () => {
  it('empty / whitespace -> retake', () => {
    expect(run('').outcome).toBe('retake');
    expect(run('   \n ').retakeReason).toBe('empty');
  });
  it('garbage -> retake', () => {
    expect(run('!!!@@@ ### ///').outcome).toBe('retake');
    expect(run('12 34 56 78 90 11').retakeReason).toBe('garbage');
    expect(run('~~ ^^ 0.0 | |').outcome).toBe('retake');
  });
  it('very short text with no match -> retake, never nothing_found', () => {
    expect(run('sugar').outcome).toBe('retake');
    expect(run('sugar, salt').retakeReason).toBe('too_short');
  });
  it('legible=false -> retake even if text contains a rule word', () => {
    const r = run(`${LONG_EN}, fava`, false);
    expect(r.outcome).toBe('retake');
    expect(r.retakeReason).toBe('illegible');
    expect(r.matches).toEqual([]);
  });
  it('a real read with no match -> nothing_found', () => {
    expect(run(LONG_EN).outcome).toBe('nothing_found');
    expect(run(LONG_AR).outcome).toBe('nothing_found');
  });
  it('a hit on a short read is still reported', () => expect(run('fava').outcome).toBe('alert'));
  it('flags draft rules', () => expect(run(LONG_EN).draftRules).toBe(true));
});

describe('engine returns data, not sentences', () => {
  it('result contains only ids, enums and matched wording', () => {
    const r = run(`${LONG_EN}, fava`);
    expect(Object.keys(r).sort()).toEqual(['draftRules', 'excluded', 'matches', 'outcome']);
    expect(Object.keys(r.matches[0]).sort()).toEqual(
      ['basis', 'evidenceLevel', 'grade', 'lang', 'matchedNormalized', 'matchedText', 'mayContain', 'reason', 'reviewStatus', 'ruleGrade', 'ruleId', 'variant'].sort(),
    );
  });
});
