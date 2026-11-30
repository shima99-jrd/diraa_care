import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { NO_SOURCE_LABEL, parseRulesFile, RuleSchema, RulesFileSchema } from './schema';

const file = parseRulesFile(rulesJson);
const base = () => structuredClone(file.rules[0]); // fava rule
const legume = () => structuredClone(file.rules[1]);
const fails = (r: unknown) => RuleSchema.safeParse(r).success === false;

describe('data/rules.json', () => {
  it('validates', () => expect(RulesFileSchema.safeParse(rulesJson).success).toBe(true));

  it('contains exactly the rules and wordings in docs/RULES_SOURCE.md, nothing else', () => {
    expect(file.rules.map((r) => r.id)).toEqual(['g6pd-fava', 'g6pd-legume-unspecified', 'g6pd-chickpea', ...['milk', 'egg', 'peanut', 'tree_nuts', 'wheat', 'soy', 'fish', 'shellfish', 'sesame'].map((a) => `allergy-${a}`)]);
    const words = (id: string) => file.rules.find((r) => r.id === id)!.variants.map((v) => v.text);
    expect(words('g6pd-fava')).toEqual(['fava', 'faba bean', 'broad bean', 'Vicia faba', 'fava flour', 'fava protein', 'فول', 'فول عريض', 'باقلاء']);
    expect(words('g6pd-legume-unspecified')).toEqual(['legume flour', 'legume protein', 'pulse flour', 'vegetable protein', 'دقيق البقوليات']);
    expect(words('g6pd-chickpea')).toEqual(['chickpea', 'garbanzo', 'حمص']);
  });

  it('every rule is a draft with sources and evidence level', () => {
    for (const r of file.rules) {
      expect(r.review_status).toBe('draft');
      expect(r.source_name.length).toBeGreaterThan(0);
      expect(r.evidence_level).toBeTruthy();
    }
  });

  it('founder-supplied text is stored exactly (chickpea, legume); the fava explanation is built from the MedlinePlus quote; all drafts', () => {
    const [fava, legume, chickpea] = file.rules;
    expect(fava.explanation_en).toBe(`MedlinePlus Genetics says: “${fava.source_quote}”`);
    expect(fava.explanation_ar).toContain('MedlinePlus');
    expect(chickpea.explanation_en).toBe('Some local advice suggests caution with chickpeas for G6PD deficiency, but the evidence is limited or conflicting.');
    expect(chickpea.explanation_ar).toBe('تنصح بعض الإرشادات المحلية بالحذر من الحمص لدى المصابين بنقص إنزيم G6PD، لكن الأدلة محدودة أو متضاربة.');
    // no other explanation text was written
    expect(legume.explanation_en).toBe('to be supplied by founder');
    expect(legume.explanation_ar).toBe('to be supplied by founder');
    expect(fava.uncertain_reason_en).toBe('to be supplied by founder');
    expect(chickpea.uncertain_reason_en).toBe('to be supplied by founder');
    for (const r of file.rules) expect(r.review_status).toBe('draft');
  });

  it('fava and chickpea sources and evidence match RULES_SOURCE.md', () => {
    const fava = file.rules[0];
    expect(fava.source_name).toBe('MedlinePlus Genetics: Glucose-6-phosphate dehydrogenase deficiency');
    expect(fava.source_url).toBe('https://medlineplus.gov/genetics/condition/glucose-6-phosphate-dehydrogenase-deficiency/'); // the page that was actually opened (30 Nov 2026)
    expect(fava.source_quote).toBe('Hemolytic anemia can also occur after eating fava beans or inhaling pollen from fava plants (a reaction called favism).');
    expect(fava.evidence_level).toBe('Established');
    expect(fava.grade).toBe('alert');
    expect(file.rules[2]).toMatchObject({ source_name: 'source to be supplied', evidence_level: 'Limited or conflicting', grade: 'uncertain' });
    expect(file.rules[1]).toMatchObject({ basis: 'label_ambiguity', evidence_level: 'Not applicable', source_name: NO_SOURCE_LABEL });
  });

  it('all Arabic variants and exclusions need native review', () => {
    for (const r of file.rules)
      for (const v of [...r.variants, ...r.exclusions]) if (v.lang === 'ar') expect(v.needs_native_review).toBe(true);
  });

  it('legume reason text is stored in the rule', () => {
    expect(legume().uncertain_reason_en).toBe("The label doesn't say which legume this is, so we can't tell whether it contains fava.");
    expect(legume().uncertain_reason_ar).toBe('لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول.');
  });
});

describe('schema: a rule missing a required field fails', () => {
  for (const f of ['source_name', 'evidence_level', 'review_status', 'basis', 'grade', 'variants']) {
    it(`missing ${f}`, () => {
      const r: any = base();
      delete r[f];
      expect(fails(r)).toBe(true);
    });
  }
  it('empty source_name', () => expect(fails({ ...base(), source_name: '  ' })).toBe(true));
  it('unknown evidence level', () => expect(fails({ ...base(), evidence_level: 'Strong' })).toBe(true));
  it('unknown review status', () => expect(fails({ ...base(), review_status: 'approved' })).toBe(true));
});

describe('schema: "Not applicable" and the "None" source need label_ambiguity', () => {
  it('Not applicable with medical_evidence fails', () =>
    expect(fails({ ...base(), evidence_level: 'Not applicable' })).toBe(true));
  it('Not applicable with label_ambiguity passes', () => expect(fails(legume())).toBe(false));
  it('"None (...)" source with medical_evidence fails', () =>
    expect(fails({ ...base(), source_name: NO_SOURCE_LABEL })).toBe(true));
  it('"None (...)" source with label_ambiguity passes', () =>
    expect(fails({ ...legume(), source_name: NO_SOURCE_LABEL })).toBe(false));
});

describe('schema: other rules', () => {
  it('reviewed needs reviewer and date', () => expect(fails({ ...base(), review_status: 'reviewed' })).toBe(true));
  const reviewed = { review_status: 'reviewed', reviewer_name: 'A', review_date: '2026-12-01' };
  it('reviewed rule cannot keep placeholder explanation text', () => expect(fails({ ...legume(), ...reviewed })).toBe(true));
  it('reviewed rule cannot keep a placeholder uncertain reason', () => {
    // fava has real explanations and a real source now, but its uncertain reason (used for unclear wording) is still a placeholder
    expect(fails({ ...base(), ...reviewed })).toBe(true);
    expect(fails({ ...base(), ...reviewed, uncertain_reason_en: 'x', uncertain_reason_ar: 'y' })).toBe(false);
  });
  it('draft cannot carry reviewer fields', () => expect(fails({ ...base(), reviewer_name: 'A' })).toBe(true));
  it('uncertain rule needs both reasons', () => expect(fails({ ...legume(), uncertain_reason_ar: null })).toBe(true));
  it('rule with unknown_follower needs reasons', () => expect(fails({ ...base(), uncertain_reason_en: null })).toBe(true));
  it('draft Arabic variant must be flagged for native review', () => {
    const r = base();
    r.variants[6] = { text: 'فول', lang: 'ar' } as any;
    expect(fails(r)).toBe(true);
  });
  it('draft Arabic exclusion must be flagged for native review', () => {
    const r = base();
    r.exclusions[0] = { text: 'فول سوداني', lang: 'ar' } as any;
    expect(fails(r)).toBe(true);
  });
  it('same wording under different grades fails', () => {
    const f = structuredClone(rulesJson) as any;
    f.rules[2].variants.push({ text: 'fava', lang: 'en' });
    expect(RulesFileSchema.safeParse(f).success).toBe(false);
  });
  it('duplicate ids fail', () => {
    const f = structuredClone(rulesJson) as any;
    f.rules[1].id = f.rules[0].id;
    expect(RulesFileSchema.safeParse(f).success).toBe(false);
  });
});
