// Zod schema for data/medicine-rules.json. Medicine names and synonyms may come from openFDA / RxNorm; concern
// levels and every other medical field come ONLY from the named source (CPIC, G6PD Deficiency Association).
import { z } from 'zod';
import { EVIDENCE_LEVELS, PLACEHOLDERS, REVIEW_STATUSES } from './schema.js';

export const CONCERN_LEVELS = ['known_concern', 'no_concern_found'] as const;

const Name = z.object({ text: z.string().trim().min(1), lang: z.enum(['en', 'ar']), needs_native_review: z.boolean().optional() });

export const MedicineRuleSchema = z
  .object({
    id: z.string().min(1),
    condition: z.string().min(1), // "g6pd"
    active_ingredient_en: z.string().min(1),
    active_ingredient_ar: z.string().min(1).nullable(),
    /** Names that count as this ingredient: the ingredient itself and synonyms (RxNorm), English and Arabic. */
    names: z.array(Name).min(1),
    concern_level: z.enum(CONCERN_LEVELS),
    evidence_level: z.enum(EVIDENCE_LEVELS),
    explanation_en: z.string().min(1),
    explanation_ar: z.string().min(1),
    source_name: z.string().trim().min(1),
    source_url: z.string().url().nullable(),
    source_quote: z.string().min(1).nullable(),
    review_status: z.enum(REVIEW_STATUSES),
    reviewer_name: z.string().min(1).nullable(),
    review_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  })
  .superRefine((r, ctx) => {
    const bad = (message: string, path: (string | number)[] = []) => ctx.addIssue({ code: 'custom', message, path });
    const isPlaceholder = (s: string) => (PLACEHOLDERS as readonly string[]).includes(s);
    // "Not applicable" evidence is for label ambiguity only; a medicine entry is always a medical claim.
    if (r.evidence_level === 'Not applicable') bad('evidence_level "Not applicable" is not allowed for a medicine', ['evidence_level']);
    // Any entry needs the page it came from and the quote it was built from.
    if (!r.source_url || !r.source_quote) {
      if (r.concern_level === 'no_concern_found') bad('a no_concern_found entry needs a source_url and a source_quote', ['source_url']);
      else if (!isPlaceholder(r.source_name)) bad('without a source_url the source_name must be a placeholder ("source to be supplied")', ['source_name']);
    }
    if (r.review_status === 'reviewed') {
      if (!r.reviewer_name || !r.review_date) bad('a reviewed rule needs reviewer_name and review_date', ['review_status']);
    } else if (r.reviewer_name || r.review_date) {
      bad('a draft rule must not have reviewer_name or review_date', ['review_status']);
    }
    if (r.review_status === 'draft')
      r.names.forEach((n, i) => {
        if (n.lang === 'ar' && n.needs_native_review !== true) bad('Arabic name must set needs_native_review', ['names', i]);
      });
  });

export const MedicineRulesFileSchema = z
  .object({ schema_version: z.number().int(), rules_version: z.number().int().min(1), rules: z.array(MedicineRuleSchema).min(1) })
  .superRefine((f, ctx) => {
    const ids = new Set<string>();
    const seen = new Map<string, string>(); // name -> concern level
    for (const r of f.rules) {
      if (ids.has(r.id)) ctx.addIssue({ code: 'custom', message: `duplicate rule id ${r.id}`, path: ['rules'] });
      ids.add(r.id);
      for (const n of r.names) {
        const key = n.text.toLowerCase();
        const prev = seen.get(key);
        if (prev && prev !== r.concern_level) ctx.addIssue({ code: 'custom', message: `name "${n.text}" appears with different concern levels`, path: ['rules'] });
        seen.set(key, r.concern_level);
      }
    }
  });

export type MedicineRule = z.infer<typeof MedicineRuleSchema>;
export type MedicineRulesFile = z.infer<typeof MedicineRulesFileSchema>;

export function parseMedicineRulesFile(data: unknown): MedicineRulesFile {
  return MedicineRulesFileSchema.parse(data);
}
