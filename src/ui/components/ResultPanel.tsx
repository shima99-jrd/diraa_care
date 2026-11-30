// The result screen content for Alert, Uncertain and Nothing found.
// Colour is never the only signal: each type has its own icon SHAPE, its own text label and its own border style.
import { useState } from 'react';
import { Button, DraftBadge, FeedbackPlaceholder, useFocusOnMount } from './common';
import { Icon, type IconName } from './Icon';
import { useI18n } from '../i18n';
import type { MedicineView, ResultView, RuleView } from '../lib/resultView';

const look = {
  alert: { icon: 'alert' as IconName, card: 'border-4 border-solid border-alert-edge bg-alert-bg text-alert-ink border-s-[12px]', iconColor: 'text-alert-edge' },
  uncertain: { icon: 'uncertain' as IconName, card: 'border-4 border-dashed border-unsure-edge bg-unsure-bg text-unsure-ink', iconColor: 'text-unsure-edge' },
  nothing_found: { icon: 'nothing' as IconName, card: 'border-2 border-solid border-clear-edge bg-clear-bg text-clear-ink', iconColor: 'text-clear-edge' },
};

/** Evidence level and source. Label-ambiguity rules show a note instead (no medical claim, no source). */
export function EvidenceSource({ rule }: { rule: RuleView }) {
  const { safety } = useI18n();
  if (rule.labelLimit) return <p className="mt-3 text-base font-semibold">{safety.labelLimitNote}</p>;
  return (
    <dl className="mt-3 grid grid-cols-1 gap-1 text-base" data-testid="evidence-source">
      {rule.evidence && (
        <div data-testid="evidence">
          <dt className="inline font-semibold">{safety.evidenceLabel}: </dt>
          <dd className="inline">{rule.evidence.level}</dd>
        </div>
      )}
      {rule.source && (
        <div data-testid="source">
          <dt className="inline font-semibold">{safety.sourceLabel}: </dt>
          <dd className="inline">
            {rule.source.url ? (
              <a
                href={rule.source.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${rule.source.name}, ${safety.openInNewTab}`}
                className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4"
              >
                <span>{rule.source.name}</span>
                <Icon name="external" className="text-base" />
              </a>
            ) : (
              <span>
                {rule.source.name}
                {rule.source.linkToBeConfirmed ? ` ${safety.linkToBeConfirmed}` : ''}
              </span>
            )}
          </dd>
        </div>
      )}
    </dl>
  );
}

function RuleCard({ rule }: { rule: RuleView }) {
  const { safety } = useI18n();
  return (
    <article className="mt-4 rounded-xl border-2 border-current/30 bg-surface/70 p-4 text-ink" data-testid="rule-card" data-rule-id={rule.ruleId}>
      <p className="text-sm font-semibold text-ink-muted">{safety.onLabel}</p>
      <p className="mt-1 flex flex-wrap gap-2 text-xl font-semibold" data-testid="matched-wording">
        {/* A chip instead of quotation marks: quote marks reorder badly when Latin text sits inside Arabic text. */}
        {rule.matchedTexts.map((t) => (
          <bdi key={t} dir="auto" className="rounded-lg border-2 border-line bg-surface px-3 py-1">
            {t}
          </bdi>
        ))}
      </p>
      {rule.reasons.map((r) => (
        <p key={r} className="mt-3 text-base" data-testid="reason">
          {r}
        </p>
      ))}
      {rule.unclearWording && <p className="mt-3 text-base font-semibold">{safety.unclearWording}</p>}
      {rule.mayContain && <p className="mt-3 text-base font-semibold">{safety.mayContainNote}</p>}
      <EvidenceSource rule={rule} />
    </article>
  );
}

export function ResultPanel({ view, readText, onScanAnother, demo = false }: { view: ResultView; readText: string; onScanAnother: () => void; demo?: boolean }) {
  const { safety, ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const [showText, setShowText] = useState(false);
  const l = look[view.outcome];
  const headline = view.outcome === 'alert' ? safety.alertHeadline : view.outcome === 'uncertain' ? (view.rules.some((r) => r.condition === 'g6pd') ? safety.uncertainHeadline : safety.uncertainHeadlineGeneric) : safety.nothingHeadline;

  return (
    <section aria-live="polite" data-testid={`result-${view.outcome}`} data-outcome={view.outcome}>
      {/* A saved example is always labelled as such, so it is never mistaken for a live scan. */}
      {demo && (
        <p data-testid="demo-tag" role="note" className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-edge bg-surface px-4 py-2 text-sm font-semibold text-ink">
          <Icon name="info" className="text-lg" />
          <span>{safety.demoTag}</span>
        </p>
      )}
      <div className={`rounded-2xl p-5 ${l.card}`}>
        <div className="flex items-center gap-3">
          <Icon name={l.icon} className={`text-5xl ${l.iconColor}`} />
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none" data-testid="result-label">
            {safety.resultLabel[view.outcome]}
          </h1>
        </div>
        <p className="mt-3 text-xl font-semibold" data-testid="headline">
          {headline}
        </p>
        {view.outcome === 'nothing_found' && (
          <p className="mt-3 text-xl font-semibold" data-testid="not-a-guarantee">
            {safety.notGuarantee}
          </p>
        )}
        {view.rules.map((r) => (
          <RuleCard key={r.ruleId} rule={r} />
        ))}
      </div>

      <p className="mt-4 text-base text-ink-muted">{safety.scope}</p>
      {view.outcome === 'uncertain' && <p className="mt-2 text-base font-semibold">{safety.checkAdvice}</p>}
      <div className="mt-4">{view.draft && <DraftBadge />}</div>
      <p className="mt-4 text-base text-ink-muted">{safety.medicalNote}</p>
      <p className="mt-2 text-base font-semibold" data-testid="check-doctor">
        {safety.checkDoctor}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <Button icon="camera" onClick={onScanAnother}>
          {ui.scanAnother}
        </Button>
        <Button variant="secondary" aria-expanded={showText} onClick={() => setShowText((s) => !s)}>
          {showText ? ui.hideWhatWeRead : ui.showWhatWeRead}
        </Button>
        {showText && (
          <div className="rounded-xl border-2 border-line bg-surface p-4 text-base" data-testid="what-we-read">
            <p className="font-semibold">{ui.whatWeReadNote}</p>
            {/* Plain text only: label text is data, never HTML, never used to build sentences. */}
            <p dir="auto" className="mt-2 whitespace-pre-wrap break-words">
              {readText}
            </p>
          </div>
        )}
      </div>
      <FeedbackPlaceholder />
    </section>
  );
}

const medicineLook = {
  known_concern: look.alert,
  no_match: look.uncertain,
  no_concern_found: look.nothing_found,
};
const medicineIcon = { known_concern: 'alert', no_match: 'uncertain', no_concern_found: 'nothing' } as const;

/** Medicine result. The three sentences come from safetyStrings.medicine; none says a medicine is OK to take. */
export function MedicinePanel({ view, readText, onScanAnother }: { view: MedicineView; readText: string; onScanAnother: () => void }) {
  const { safety, ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const [showText, setShowText] = useState(false);
  const m = safety.medicine;
  const l = medicineLook[view.outcome];
  const headline = view.outcome === 'known_concern' ? m.concernHeadline : view.outcome === 'no_match' ? m.noMatchHeadline : m.noConcernHeadline;
  return (
    <section aria-live="polite" data-testid={`medicine-${view.outcome}`} data-outcome={view.outcome}>
      <div className={`rounded-2xl p-5 ${l.card}`}>
        <div className="flex items-center gap-3">
          <Icon name={medicineIcon[view.outcome]} className={`text-5xl ${l.iconColor}`} />
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none" data-testid="result-label">
            {m.resultLabel[view.outcome]}
          </h1>
        </div>
        <p className="mt-3 text-xl font-semibold" data-testid="headline">
          {headline}
        </p>
        {view.outcome === 'no_concern_found' && (
          <p className="mt-3 text-xl font-semibold" data-testid="not-approval">
            {m.notApproval}
          </p>
        )}
        {view.rules.map((r) => (
          <RuleCard key={r.ruleId} rule={r} />
        ))}
      </div>
      <p className="mt-4 text-base text-ink-muted">{m.scope}</p>
      <div className="mt-4">{view.draft && <DraftBadge />}</div>
      <p className="mt-4 text-base text-ink-muted">{safety.medicalNote}</p>
      <p className="mt-2 text-base font-semibold" data-testid="check-doctor">
        {safety.checkDoctor}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Button icon="camera" onClick={onScanAnother}>
          {ui.scanAnother}
        </Button>
        <Button variant="secondary" aria-expanded={showText} onClick={() => setShowText((s) => !s)}>
          {showText ? ui.hideWhatWeRead : ui.showWhatWeRead}
        </Button>
        {showText && (
          <div className="rounded-xl border-2 border-line bg-surface p-4 text-base" data-testid="what-we-read">
            <p className="font-semibold">{ui.whatWeReadNote}</p>
            <p dir="auto" className="mt-2 whitespace-pre-wrap break-words">
              {readText}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}