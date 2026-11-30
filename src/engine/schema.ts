// Zod schema for data/rules.json. See docs/BACKEND_SCHEMA.md.
// Every cross-field rule below is a safety rule (CLAUDE.md rule 4 and 6) and is tested in schema.test.ts.
import { z } from 'zod';

export const EVIDENCE_LEVELS = ['Established', 'Limited or conflicting', 'Not reviewed', 'Not applicable'] as const;
export const BASES = ['medical_evidence', 'label_ambiguity'] as const;
export const GRADES = ['alert', 'uncertain'] as const;
export const REVIEW_STATUSES = ['draft', 'reviewed'] as const;

/** Placeholder text allowed only while a rule is still a draft. */
export const PLACEHOLDERS = ['to be supplied by founder', 'source to be supplied'] as const;
/** The only source_name allowed for a label_ambiguity rule that has no medical source. */
export const NO_SOURCE_LABEL = 'None (a limit of the label, not a medical claim)';

const Lang = z.enum(['en', 'ar']);

const Wording = z.object({
  text: z.string().trim().min(1),
  lang: Lang,
  needs_native_review: z.boolean().optional(),
});

export const VariantSchema = Wording.extend({
  /**
   * Matching decision: if this wording is followed by another word the rules do not know,
   * downgrade the match from the rule's grade to 'uncertain'. Used for bare Arabic "فول".
   */
  unknown_follower: z.literal('uncertain').optional(),
  /** Owner-approved label-term synonym of the rule's source entry (a matching word only, not a new medical claim). */
  annex_synonym: z.boolean().optional(),
});

/** An exclusion is a phrase that must NOT count as a match (e.g. Arabic peanut / soybean). */
export const ExclusionSchema = Wording;

export const RuleSchema = z
  .object({
    id: z.string().min(1),
    condition: z.string().min(1),
    ingredient_en: z.string().min(1),
    ingredient_ar: z.string().nullable(),
    grade: z.enum(GRADES),
    basis: z.enum(BASES),
    variants: z.array(VariantSchema).min(1),
    exclusions: z.array(ExclusionSchema),
    evidence_level: z.enum(EVIDENCE_LEVELS),
    explanation_en: z.string().min(1),
    explanation_ar: z.string().min(1),
    uncertain_reason_en: z.string().min(1).nullable(),
    uncertain_reason_ar: z.string().min(1).nullable(),
    source_name: z.string().trim().min(1),
    source_url: z.string().url().nullable(),
    /** A short exact quote from the source page (the explanation text is built from it). null = none yet. */
    source_quote: z.string().min(1).nullable().default(null),
    review_status: z.enum(REVIEW_STATUSES),
    reviewer_name: z.string().min(1).nullable(),
    review_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  })
  .superRefine((r, ctx) => {
    const bad = (message: string, path: (string | number)[] = []) =>
      ctx.addIssue({ code: 'custom', message, path });

    // "Not applicable" evidence only for label ambiguity.
    if (r.evidence_level === 'Not applicable' && r.basis !== 'label_ambiguity')
      bad('evidence_level "Not applicable" is allowed only when basis is label_ambiguity', ['evidence_level']);

    // The "None (...)" source is only allowed for label ambiguity.
    if (r.source_name === NO_SOURCE_LABEL && r.basis !== 'label_ambiguity')
      bad(`source_name "${NO_SOURCE_LABEL}" is allowed only when basis is label_ambiguity`, ['source_name']);

    // A rule with a real source URL must carry the quote it was built from.
    if (r.source_url && !r.source_quote) bad('a rule with a source_url needs a source_quote', ['source_quote']);

    // Review lifecycle.
    if (r.review_status === 'reviewed') {
      if (!r.reviewer_name || !r.review_date) bad('a reviewed rule needs reviewer_name and review_date', ['review_status']);
      for (const f of ['explanation_en', 'explanation_ar'] as const)
        if ((PLACEHOLDERS as readonly string[]).includes(r[f])) bad(`${f} is still a placeholder`, [f]);
      if ((PLACEHOLDERS as readonly string[]).includes(r.source_name)) bad('source_name is still a placeholder', ['source_name']);
    } else if (r.reviewer_name || r.review_date) {
      bad('a draft rule must not have reviewer_name or review_date', ['review_status']);
    }

    // An uncertain result needs reasons; so does any rule that can downgrade via unknown_follower.
    const canBeUncertain = r.grade === 'uncertain' || r.variants.some((v) => v.unknown_follower);
    if (canBeUncertain && (!r.uncertain_reason_en || !r.uncertain_reason_ar))
      bad('uncertain_reason_en and uncertain_reason_ar are required', ['uncertain_reason_en']);
    if (r.review_status === 'reviewed' && canBeUncertain)
      for (const f of ['uncertain_reason_en', 'uncertain_reason_ar'] as const)
        if (r[f] && (PLACEHOLDERS as readonly string[]).includes(r[f] as string)) bad(`${f} is still a placeholder`, [f]);

    // All Arabic wordings need native-speaker review while the rule is a draft.
    if (r.review_status === 'draft') {
      r.variants.forEach((v, i) => {
        if (v.lang === 'ar' && v.needs_native_review !== true) bad('Arabic variant must set needs_native_review', ['variants', i]);
      });
      r.exclusions.forEach((v, i) => {
        if (v.lang === 'ar' && v.needs_native_review !== true) bad('Arabic exclusion must set needs_native_review', ['exclusions', i]);
      });
    }
  });

export const RulesFileSchema = z
  .object({
    schema_version: z.number().int(),
    rules_version: z.number().int().min(1),
    rules: z.array(RuleSchema).min(1),
  })
  .superRefine((f, ctx) => {
    const ids = new Set<string>();
    const seen = new Map<string, string>(); // wording -> grade
    for (const r of f.rules) {
      if (ids.has(r.id)) ctx.addIssue({ code: 'custom', message: `duplicate rule id ${r.id}`, path: ['rules'] });
      ids.add(r.id);
      for (const v of r.variants) {
        const key = v.text.toLowerCase();
        const prev = seen.get(key);
        if (prev && prev !== r.grade)
          ctx.addIssue({ code: 'custom', message: `wording "${v.text}" appears under rules with different grades`, path: ['rules'] });
        seen.set(key, r.grade);
      }
    }
  });

export type Rule = z.infer<typeof RuleSchema>;
export type RulesFile = z.infer<typeof RulesFileSchema>;
export type Variant = z.infer<typeof VariantSchema>;

/** Validate untrusted rules data (bundled file or server sync). Throws a ZodError on failure. */
export function parseRulesFile(data: unknown): RulesFile {
  return RulesFileSchema.parse(data);
}
