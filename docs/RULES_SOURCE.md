# RULES SOURCE

Source: the founder's PRD document, section 6 "Ingredient rules and evidence model". This is the only source for `data/rules.json`. It overrides any earlier "PRD section 6" reference. The Omantel template PRD has no rules table.

## RULES (all draft, none reviewed by a specialist)

- **Fava / broad bean**: wordings fava, faba bean, broad bean, Vicia faba, fava flour, fava protein; Arabic: فول, فول عريض, باقلاء. Result: Alert. Evidence level: Established. Source: "MedlinePlus, G6PD deficiency (exact link to be confirmed by founder)".
- **Unspecified legume ingredient**: wordings legume flour, legume protein, pulse flour, vegetable protein; Arabic: دقيق البقوليات. Result: Uncertain. Basis: label_ambiguity (the label does not say what it contains). Evidence level: Not applicable. Source: none; this is a limit of the label, not a medical claim.
- **Chickpea**: wordings chickpea, garbanzo; Arabic: حمص. Result: Uncertain. Evidence level: Limited or conflicting. Source: "source to be supplied".
- **Other legumes** (pea protein, lentil, soy lecithin, peanut): NOT flagged. Do not add rules for them.
- **Henna**: out of scope (not a food ingredient). No rule.

Update (founder, Phase 3): the fava source is displayed as "MedlinePlus (link to be confirmed)" until the verified URL is supplied, so `source_name` is now `MedlinePlus`. Founder-approved draft explanations were added for the fava and chickpea rules (both Arabic texts need native review). All other explanations stay "to be supplied by founder".

Arabic variants all need native-speaker review. Explanation text for every rule: "to be supplied by founder"; do not write explanations yourself.
