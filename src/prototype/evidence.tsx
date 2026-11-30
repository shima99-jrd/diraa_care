// The health Evidence Card: one per finding. Everything on it comes from the rule's own fields (its source, quote,
// evidence level, explanation) and from src/i18n/safetyStrings.ts; nothing is written by the AI.
import { PLACEHOLDERS, type Rule } from '../engine/schema';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { isDocumented, type Finding, type ReviewState } from './analysis';
import { pr } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;

const stateLabel: Record<ReviewState, string> = { documented: pr.stateDocumented, needs_review: pr.stateNeedsReview, insufficient: pr.stateInsufficient };
const reliabilityLabel = { high: pr.relHigh, medium: pr.relMedium, user: pr.relUser } as const;
const isPlaceholder = (x: string | null | undefined) => !x || (PLACEHOLDERS as readonly string[]).includes(x.trim());

export function conditionOf(rule: Pick<Rule, 'condition' | 'ingredient_en'>): string {
  return rule.condition === 'g6pd' ? pr.condG6pd : (ui.allergenNames[rule.condition.replace('allergy:', '')] ?? rule.ingredient_en);
}

export function EvidenceCard({ finding, rule }: { finding: Finding; rule: Rule }) {
  const documented = isDocumented(rule);
  const simple = rule.basis === 'label_ambiguity' ? (isPlaceholder(rule.uncertain_reason_ar) ? s.explanationPending : rule.uncertain_reason_ar!) : isPlaceholder(rule.explanation_ar) ? s.explanationPending : rule.explanation_ar;
  const evidence = rule.evidence_level !== 'Not applicable' && rule.basis !== 'label_ambiguity' ? s.evidenceLevels[rule.evidence_level as Exclude<Rule['evidence_level'], 'Not applicable'>] : null;
  return (
    <article className={`dc-card dc-evidence dc-evidence-${finding.grade}`} data-testid="dc-evidence" data-rule-id={finding.ruleId} data-state={finding.state}>
      <header className="dc-ev-head">
        <h4 className="dc-ev-title">{pr.evTitle}</h4>
        <p className={`dc-state dc-state-${finding.state}`} data-testid="dc-ev-state">
          {stateLabel[finding.state]}
        </p>
      </header>
      <dl className="dc-ev-grid">
        <div>
          <dt>{pr.evIngredient}</dt>
          <dd data-testid="dc-ev-ingredient">
            {finding.matchedTexts.map((t) => (
              <bdi key={t} dir="auto" className="dc-word">
                {t}
              </bdi>
            ))}
          </dd>
        </div>
        <div>
          <dt>{pr.evCondition}</dt>
          <dd data-testid="dc-ev-condition">
            <bdi dir="auto">{conditionOf(rule)}</bdi>
          </dd>
        </div>
        <div>
          <dt>{pr.evReliability}</dt>
          <dd data-testid="dc-ev-reliability">{reliabilityLabel[finding.reliability]}</dd>
        </div>
      </dl>
      <h5 className="dc-ev-sub">{pr.evWhy}</h5>
      <p data-testid="dc-ev-why">
        {pr.resWhyBecause} <bdi dir="auto">{conditionOf(rule)}</bdi>
        {finding.mayContain ? ` — ${s.mayContainNote}` : ''}
        {finding.unclearWording ? ` — ${s.unclearWording}` : ''}
        {rule.basis === 'label_ambiguity' ? ` — ${s.labelLimitNote}` : ''}
      </p>
      <h5 className="dc-ev-sub">{pr.evSimple}</h5>
      <p data-testid="dc-ev-simple">{simple}</p>
      <h5 className="dc-ev-sub">{pr.evSource}</h5>
      {documented ? (
        <div data-testid="dc-ev-source">
          <p>
            <bdi dir="auto">{rule.source_name}</bdi>
          </p>
          {evidence && (
            <p>
              {s.evidenceLabel}: {evidence}
            </p>
          )}
          <blockquote className="dc-quote" dir="auto">
            <p className="dc-ev-sub">{pr.evQuote}</p>
            <bdi dir="auto">“{rule.source_quote}”</bdi>
          </blockquote>
          <a className="dc-link" href={rule.source_url!} target="_blank" rel="noopener noreferrer" aria-label={`${pr.evOpenSource}: ${rule.source_name}, ${s.openInNewTab}`}>
            {pr.evOpenSource}
          </a>
        </div>
      ) : (
        <p data-testid="dc-ev-source">{pr.evNoSource}</p>
      )}
      {rule.review_status === 'draft' && <p className="dc-ev-note">{pr.stateDraftNote}</p>}
    </article>
  );
}
