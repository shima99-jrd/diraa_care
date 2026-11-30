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


---

## Owner authorisation for new rules data (30 Nov 2026)

**Date: 30 Nov 2026.** The founder gave explicit written approval (the "FINAL BUILD PROMPT", under CLAUDE.md rule 6) to draft rules ONLY from the approved sources below. This overrides the earlier lines in this file that said "do not add rules for peanut, soy ..." and "never write explanations": from this date, allergen rules, medicine rules and explanation text built from a source quote are allowed, and ONLY from these sources. Every rule is `draft`. Nothing was marked `reviewed`. Evidence level is filled only when the source states it (otherwise `Not reviewed`). Concern levels are never taken from openFDA or RxNorm.

The founder-supplied fava evidence level `Established` (first section of this file) is kept: it came from the founder, not from the MedlinePlus page, which does not state an evidence level. Chickpea and the unspecified-legume rule are unchanged.

### Sources opened (30 Nov 2026)

| Source | Exact page that loaded | Used for |
| --- | --- | --- |
| MedlinePlus Genetics, "Glucose-6-phosphate dehydrogenase deficiency" (last updated April 12, 2023 on the page) | https://medlineplus.gov/genetics/condition/glucose-6-phosphate-dehydrogenase-deficiency/ | Fava rule: `source_url` and `source_quote`: "Hemolytic anemia can also occur after eating fava beans or inhaling pollen from fava plants (a reaction called favism)." |
| MedlinePlus Medical Encyclopedia, "Glucose-6-phosphate dehydrogenase deficiency" (review date 1/29/2026 on the page) | https://medlineplus.gov/ency/article/000528.htm | Read, not used for a rule (it names fava beans and a list of medicines; medicines come from CPIC per the approved-source list) |
| EU Regulation (EU) No 1169/2011, Annex II "Substances or products causing allergies or intolerances" | https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32011R1169 | Nine allergen rules (milk, egg, peanut, tree nuts, wheat, soy, fish, shellfish, sesame). Each `source_quote` is the Annex II entry, exact. English wordings are only words that appear in that entry. |
| CPIC guideline "Expanded CPIC Guideline for Medication Use in the Context of G6PD Genotype" (ClinPGx) | https://www.clinpgx.org/guideline/PA166251450 | Eight medicine entries, taken from the page's list "Drugs and Genes With Actionable Recommendations": dapsone, methylene blue, nitrofurantoin, pegloticase, primaquine, rasburicase, tafenoquine, toluidine blue. `source_quote` is "With Actionable Recommendations … <drug> and G6PD". |
| RxNorm (NLM RxNav REST API) | https://rxnav.nlm.nih.gov/REST/ (rxcui + allrelated) | Medicine NAMES and synonyms only: the RxNorm ingredient name of toluidine blue is "tolonium chloride"; the other seven names are unchanged. Never concern levels. (Salt forms such as "primaquine phosphate" already match by their first word.) |

### Sources NOT usable (marked "source to be supplied" / left out)

- **G6PD Deficiency Association drug lists** (https://www.g6pd.org/en/G6PDDeficiency/SafeUnsafe/DrugsToAvoid_ByName): the page loaded but its content is rendered by script and returned no text, in two different readers. No drug, category or quote was taken from it. Medicines that are only on that list are NOT in `data/medicine-rules.json`. **To supply:** the founder pastes the list or its text.
- **openFDA:** not opened. RxNorm covered the names needed.

### Fields left as "source to be supplied" or to be supplied by the founder

- Chickpea rule: `source_name` = "source to be supplied" (unchanged).
- Chickpea and fava `uncertain_reason_*`, and the unspecified-legume `explanation_*`: "to be supplied by founder" (unchanged).
- Every `reviewer_name` and `review_date`: empty. Nothing is reviewed.
- No medicine entry says "no concern": the approved sources give none. The "No concern found in our rules; this is not approval" outcome is implemented and tested, but the shipped table cannot produce it until an entry with a real source and quote is added.
- CPIC lists many more drugs under "Without Actionable Recommendations" (the page says they "were determined not to have an actionable recommendation"). That is not the same as "no concern", so none of them is in the table.

### Known limits of the source-bound wordings (not fixed on purpose)

The allergen wordings are limited to the words printed in the Annex II entries. Common label words that are NOT in those entries are therefore not matched, for example: soy, soya, soy lecithin, whey, casein, butter, cheese, shrimp, prawn, crab, lobster, squid, salmon, tuna, tahini, durum, semolina. A label with only such a word can give "Nothing found" (always with the "not a guarantee" sentence). To add them, the founder approves a source or the list in writing.
Generic Arabic words (for example "جوز" which also means coconut in "جوز الهند") were not added, to avoid false matches. "Coconut milk" matches "milk" (a false alert for a milk allergy, not a miss).

### Arabic

Every Arabic wording, name and explanation in the allergen and medicine rules is a DRAFT translation by the engineer and needs native review (see `docs/ARABIC_REVIEW.md`).
### Owner-approved label-term synonyms (30 Nov 2026, later the same day)

The founder approved these as label-term synonyms of the existing EU Annex II entries. They add matching words only, not new medical claims. Each is a variant flagged `annex_synonym` on the existing rule; `source_quote` is still the Annex II entry; rules stay `draft`; Arabic equivalents are drafts needing native review.
- **Soybeans** (`allergy-soy`): soy, soya, soy lecithin, soya lecithin. Arabic: ليسيثين الصويا, ليسيتين الصويا.
- **Milk** (`allergy-milk`): whey, casein, caseinate, butter, cream (lactose was already in the entry). Arabic: مصل اللبن, كازين, كازينات, زبدة, كريمة, قشدة.
- **Crustaceans** (`allergy-shellfish`): shrimp, prawn, crab, lobster, crayfish. Arabic: روبيان, جمبري, سلطعون, كركند.
This supersedes the "Known limits" list above for these words (soy, soya, soy lecithin, whey, casein, butter, cream, shrimp, prawn, crab, lobster). Still not matched: cheese, squid, salmon, tuna, tahini, durum, semolina. Side effect of "butter": cocoa butter and shea butter match for a milk allergy (an extra Alert, not a miss).