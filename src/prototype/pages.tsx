// The pages of the prototype. Everything is a simulation: samples are saved readings, typed ingredients go through the
// real matching engine on this device. No network call, no key. Health data stays in localStorage (see store.ts).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ALLERGEN_IDS } from '../engine/profileRules';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { EvidenceSource } from '../ui/components/ResultPanel';
import { I18nProvider } from '../ui/i18n';
import { bundledDemo } from '../ui/lib/demo';
import { buildResultView } from '../ui/lib/resultView';
import { bundledRules } from '../ui/lib/rules';
import { ArtDouble, ArtFile, ArtFood, ArtHistory, ArtLimits, ArtRegister, ArtResult, Logo } from '../showcase/art';
import { analyze, type Analysis, type Status } from './analysis';
import { useProto } from './ctx';
import { addHistory, clearHistory, clearProfile, draftProblem, emptyDraft, saveProfile, selectionOf, type HistoryEntry, type Profile, type ProfileDraft } from './store';
import { pr } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;
export const READING_MS = 1300;

const statusText: Record<Status, string> = { alert: s.prototype.alertStatus, unsure: s.prototype.unsureStatus, no_match: s.prototype.noMatchStatus, no_checks: s.prototype.noChecks };
const statusLabel: Record<Status, string> = { alert: pr.statusLabelAlert, unsure: pr.statusLabelUnsure, no_match: pr.statusLabelNoMatch, no_checks: pr.statusLabelNoChecks };
const statusKind: Record<Status, 'alert' | 'uncertain' | 'nothing' | 'retake'> = { alert: 'alert', unsure: 'uncertain', no_match: 'nothing', no_checks: 'retake' };

export function conditionLabels(p: Pick<Profile, 'g6pd' | 'allergy' | 'allergens' | 'otherAllergy'> | { conditions: string[]; allergens: string[] }): string[] {
  if ('conditions' in p) return [...(p.conditions.includes('g6pd') ? [pr.condG6pd] : []), ...p.allergens.map((a) => ui.allergenNames[a] ?? a)];
  return [...(p.g6pd ? [pr.condG6pd] : []), ...(p.allergy ? p.allergens.map((a) => ui.allergenNames[a]) : []), ...(p.allergy && p.otherAllergy ? [p.otherAllergy] : [])];
}

const fmtDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export function Heading({ children, art }: { children: ReactNode; art?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="dc-page-head">
      <h1 ref={ref} tabIndex={-1} className="dc-h1">
        {children}
      </h1>
      {art && <div className="dc-page-art">{art}</div>}
    </div>
  );
}

function Btn({ children, onClick, kind = 'primary', type = 'button', disabled, className = '' }: { children: ReactNode; onClick?: () => void; kind?: 'primary' | 'secondary' | 'quiet'; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`dc-btn dc-btn-${kind} ${className}`}>
      {children}
    </button>
  );
}

export function Footnote() {
  return (
    <aside className="dc-note" data-testid="dc-disclaimer">
      <p>{s.prototype.disclaimer}</p>
      <p>{s.checkDoctor}</p>
    </aside>
  );
}

export function DraftNote() {
  return (
    <p className="dc-draft" data-testid="draft-badge" role="note">
      {s.draftBadge}
    </p>
  );
}

/* ---------------- Home ---------------- */
export function HomePage() {
  const { go } = useProto();
  return (
    <div data-testid="page-home">
      <section className="dc-hero">
        <div className="dc-hero-text">
          <div className="dc-hero-logo">
            <Logo size={56} alt={pr.altHome} />
            <p className="dc-brand-big">{pr.brand}</p>
          </div>
          <h1 className="dc-hero-title" tabIndex={-1}>
            {pr.homeTitle}
          </h1>
          <p className="dc-lead">{pr.homeLead}</p>
          <div className="dc-actions">
            <Btn onClick={() => go('/register')}>{pr.startNow}</Btn>
            <Btn kind="secondary" onClick={() => go('/analyze')}>
              {pr.scanProduct}
            </Btn>
          </div>
        </div>
        <div className="dc-hero-art" aria-hidden="true">
          <ArtFood />
        </div>
      </section>

      <section aria-labelledby="dc-how" className="dc-section">
        <h2 id="dc-how" className="dc-h2">
          {pr.howTitle}
        </h2>
        <ol className="dc-steps">
          {[
            [pr.how1Title, pr.how1Text, <ArtRegister key="a" />],
            [pr.how2Title, pr.how2Text, <ArtFood key="b" />],
            [pr.how3Title, pr.how3Text, <ArtFile key="c" />],
          ].map(([title, text, art], i) => (
            <li key={String(title)} className="dc-card dc-step">
              <span className="dc-step-n" aria-hidden="true">
                {(i + 1).toLocaleString('ar-EG')}
              </span>
              <div className="dc-step-art" aria-hidden="true">
                {art}
              </div>
              <h3 className="dc-h3">{title as string}</h3>
              <p>{text as string}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="dc-section dc-band">
        <div>
          <h2 className="dc-h2">{pr.homeDemoTitle}</h2>
          <p className="dc-lead">{pr.homeDemoText}</p>
          <Btn onClick={() => go('/demo')}>{pr.homeDemoButton}</Btn>
        </div>
        <div className="dc-band-art" aria-hidden="true">
          <ArtDouble />
        </div>
      </section>

      <section className="dc-section">
        <div className="dc-card dc-principle">
          <h2 className="dc-h2">{pr.principleTitle}</h2>
          <p>{pr.principleText}</p>
        </div>
      </section>
      <Footnote />
    </div>
  );
}

/* ---------------- Profile (registration and editing) ---------------- */
export function ProfilePage({ editing }: { editing: boolean }) {
  const { profile, setProfile, go } = useProto();
  const [d, setD] = useState<ProfileDraft>(() => (editing && profile ? { ...profile } : emptyDraft()));
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const toggleAllergen = (id: (typeof ALLERGEN_IDS)[number]) => setD((x) => ({ ...x, allergens: x.allergens.includes(id) ? x.allergens.filter((a) => a !== id) : [...x.allergens, id] }));
  return (
    <div data-testid="page-profile">
      <Heading art={<ArtRegister />}>{editing ? pr.profileTitle : pr.regTitle}</Heading>
      <p data-testid="dc-simulation" className="dc-sim">
        {s.showcase.simulationLabel}
      </p>
      <p className="dc-lead" data-testid="dc-purpose">
        {s.prototype.purpose}
      </p>
      <form
        className="dc-card dc-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const problem = draftProblem(d);
          if (problem) return setErr(pr[problem]);
          if (!consent) return setErr(pr.consentNeeded);
          const saved = saveProfile(d);
          if (!saved) return setErr(pr.chooseOne);
          setProfile(saved);
          go('/dashboard');
        }}
      >
        <div className="dc-field">
          <label htmlFor="dc-name">{pr.fieldName}</label>
          <input id="dc-name" className="dc-input" value={d.name} maxLength={40} placeholder={pr.namePlaceholder} autoComplete="off" onChange={(e) => setD({ ...d, name: e.target.value })} />
        </div>
        <div className="dc-field">
          <label htmlFor="dc-email">{pr.fieldEmail}</label>
          <input id="dc-email" type="email" dir="ltr" className="dc-input dc-input-ltr" value={d.email} maxLength={80} placeholder={pr.emailPlaceholder} autoComplete="off" onChange={(e) => setD({ ...d, email: e.target.value })} />
          <p className="dc-hint">{s.prototype.emailNote}</p>
        </div>

        <fieldset className="dc-field" data-testid="dc-conditions">
          <legend>{pr.fieldConditions}</legend>
          <p className="dc-hint">{pr.conditionsHint}</p>
          <div className="dc-options">
            <label className={`dc-opt ${d.g6pd ? 'dc-opt-on' : ''}`}>
              <input type="checkbox" checked={d.g6pd} onChange={() => setD((x) => ({ ...x, g6pd: !x.g6pd, none: false }))} />
              <span>{pr.condG6pd}</span>
            </label>
            <label className={`dc-opt ${d.allergy ? 'dc-opt-on' : ''}`}>
              <input type="checkbox" checked={d.allergy} onChange={() => setD((x) => ({ ...x, allergy: !x.allergy, none: false }))} />
              <span>{pr.condAllergy}</span>
            </label>
            <label className={`dc-opt ${d.none ? 'dc-opt-on' : ''}`}>
              <input type="checkbox" checked={d.none} onChange={() => setD((x) => ({ ...x, none: !x.none, g6pd: false, allergy: false }))} />
              <span>{pr.condNone}</span>
            </label>
          </div>
        </fieldset>

        {d.allergy && (
          <fieldset className="dc-field" data-testid="dc-allergens">
            <legend>{pr.fieldAllergens}</legend>
            <div className="dc-chips">
              {ALLERGEN_IDS.filter((id) => ['milk', 'peanut', 'tree_nuts', 'egg', 'wheat', 'soy'].includes(id)).map((id) => (
                <label key={id} className={`dc-chip ${d.allergens.includes(id) ? 'dc-chip-on' : ''}`}>
                  <input type="checkbox" checked={d.allergens.includes(id)} onChange={() => toggleAllergen(id)} />
                  <span>{ui.allergenNames[id]}</span>
                </label>
              ))}
              {ALLERGEN_IDS.filter((id) => !['milk', 'peanut', 'tree_nuts', 'egg', 'wheat', 'soy'].includes(id)).map((id) => (
                <label key={id} className={`dc-chip ${d.allergens.includes(id) ? 'dc-chip-on' : ''}`}>
                  <input type="checkbox" checked={d.allergens.includes(id)} onChange={() => toggleAllergen(id)} />
                  <span>{ui.allergenNames[id]}</span>
                </label>
              ))}
            </div>
            <label htmlFor="dc-other" className="dc-sub">
              {pr.allergenOther}
            </label>
            <input id="dc-other" className="dc-input" value={d.otherAllergy} maxLength={60} placeholder={pr.otherPlaceholder} autoComplete="off" onChange={(e) => setD({ ...d, otherAllergy: e.target.value })} />
          </fieldset>
        )}

        <p className="dc-hint" data-testid="dc-no-extra">
          {pr.noExtraData}
        </p>
        <label className="dc-consent">
          <input type="checkbox" checked={consent} onChange={(e) => (setConsent(e.target.checked), setErr(null))} />
          <span>{s.showcase.consent}</span>
        </label>
        {err && (
          <p role="alert" className="dc-error">
            {err}
          </p>
        )}
        <div className="dc-actions">
          <Btn type="submit">{pr.saveProfile}</Btn>
          {editing && profile && (
            <Btn
              kind="quiet"
              onClick={() => {
                clearProfile();
                setProfile(null);
                go('/register');
              }}
            >
              {pr.deleteProfile}
            </Btn>
          )}
        </div>
      </form>
      <Footnote />
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function HistoryRow({ e, onOpen }: { e: HistoryEntry; onOpen: () => void }) {
  const a = analyze(e);
  return (
    <li className="dc-row" data-testid="dc-history-item">
      <div className="dc-row-art" aria-hidden="true">
        <ArtResult kind={statusKind[a.status]} />
      </div>
      <div className="dc-row-main">
        <p className="dc-row-title">
          <bdi dir="auto">{e.name || (e.kind === 'sample' ? `${pr.sampleName}` : pr.historyManual)}</bdi>
        </p>
        <p className="dc-row-sub">
          {statusLabel[a.status]} · {e.kind === 'sample' ? pr.historySample : pr.historyManual} · {fmtDate(e.at)}
        </p>
      </div>
      <Btn kind="secondary" onClick={onOpen} className="dc-btn-sm">
        {pr.openResult}
      </Btn>
    </li>
  );
}

export function DashboardPage() {
  const { profile, history, go } = useProto();
  useEffect(() => {
    if (!profile) go('/register');
  }, [profile, go]);
  if (!profile) return null;
  const labels = conditionLabels(profile);
  const alerts = history.filter((e) => ['alert', 'unsure'].includes(analyze(e).status)).slice(0, 3);
  return (
    <div data-testid="page-dashboard">
      <Heading art={<ArtFile />}>{profile.name ? `${pr.welcome}، ${profile.name}` : pr.welcomeNoName}</Heading>
      <p data-testid="dc-simulation" className="dc-sim">
        {s.showcase.simulationLabel}
      </p>
      <div className="dc-grid2">
        <section className="dc-card" aria-labelledby="dc-sum">
          <h2 id="dc-sum" className="dc-h3">
            {pr.summaryTitle}
          </h2>
          {labels.length === 0 ? (
            <p data-testid="dc-summary">{pr.summaryNone}</p>
          ) : (
            <ul className="dc-tags" data-testid="dc-summary">
              {labels.map((l) => (
                <li key={l}>
                  <bdi dir="auto">{l}</bdi>
                </li>
              ))}
            </ul>
          )}
          <div className="dc-actions">
            <Btn kind="secondary" onClick={() => go('/profile/edit')}>
              {pr.editProfile}
            </Btn>
          </div>
        </section>
        <section className="dc-card dc-cta" aria-label={pr.scanProduct}>
          <ArtFood />
          <Btn onClick={() => go('/analyze')} className="dc-btn-lg">
            {pr.scanProduct}
          </Btn>
        </section>
      </div>

      <section className="dc-section" aria-labelledby="dc-alerts">
        <h2 id="dc-alerts" className="dc-h2">
          {pr.alertsTitle}
        </h2>
        {alerts.length === 0 ? (
          <p className="dc-card" data-testid="dc-alerts-empty">
            {pr.alertsEmpty}
          </p>
        ) : (
          <ul className="dc-list" data-testid="dc-alerts">
            {alerts.map((e) => (
              <HistoryRow key={e.id} e={e} onOpen={() => go(`/result/${e.id}`)} />
            ))}
          </ul>
        )}
      </section>

      <section className="dc-section" aria-labelledby="dc-recent">
        <h2 id="dc-recent" className="dc-h2">
          {pr.recentTitle}
        </h2>
        {history.length === 0 ? (
          <p className="dc-card" data-testid="dc-recent-empty">
            {pr.recentEmpty}
          </p>
        ) : (
          <>
            <ul className="dc-list">
              {history.slice(0, 5).map((e) => (
                <HistoryRow key={e.id} e={e} onOpen={() => go(`/result/${e.id}`)} />
              ))}
            </ul>
            <Btn kind="quiet" onClick={() => go('/history')}>
              {pr.viewAll}
            </Btn>
          </>
        )}
      </section>
      <Footnote />
    </div>
  );
}

/* ---------------- Analyze ---------------- */
export function AnalyzePage() {
  const { profile, history, setHistory, go } = useProto();
  const [sample, setSample] = useState<number | null>(null);
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [name, setName] = useState('');
  const [manual, setManual] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  if (!profile)
    return (
      <div data-testid="page-analyze-noprofile">
        <Heading art={<ArtRegister />}>{pr.analyzeTitle}</Heading>
        <p className="dc-card">{pr.needProfile}</p>
        <div className="dc-actions">
          <Btn onClick={() => go('/register')}>{pr.createProfile}</Btn>
        </div>
        <Footnote />
      </div>
    );

  const run = () => {
    const typed = manual.trim();
    if (sample === null && !typed) return setMsg(photo ? pr.photoNotRead : pr.nothingToAnalyze);
    setMsg(null);
    setBusy(true);
    const ex = sample !== null ? bundledDemo[sample] : null;
    const entry: Omit<HistoryEntry, 'id' | 'at'> = {
      kind: ex ? 'sample' : 'manual',
      sampleId: ex ? ex.id : null,
      name: name.trim() || (ex ? `${pr.sampleName} ${(sample! + 1).toLocaleString('ar-EG')}` : ''),
      text: ex ? ex.text : typed,
      verifyText: ex?.verify_text ?? null,
      selection: selectionOf(profile),
      otherAllergy: profile.allergy ? profile.otherAllergy : '',
    };
    timer.current = setTimeout(() => {
      const r = addHistory(entry, history);
      setHistory(r.list);
      go(`/result/${r.entry.id}`);
    }, READING_MS);
  };

  if (busy)
    return (
      <div className="dc-reading" role="status" aria-live="polite" aria-busy="true" data-testid="dc-reading">
        <div className="diraa-spinner" aria-hidden="true" />
        <h1 className="dc-h2" tabIndex={-1}>
          {pr.readingTitle}
        </h1>
        <p>{pr.readingNote}</p>
      </div>
    );

  return (
    <div data-testid="page-analyze">
      <Heading art={<ArtFood />}>{pr.analyzeTitle}</Heading>
      <p className="dc-lead">{pr.analyzeLead}</p>
      <div className="dc-grid2">
        <section className="dc-card" aria-labelledby="dc-photo">
          <h2 id="dc-photo" className="dc-h3">
            {pr.uploadBox}
          </h2>
          <div className="dc-upload">
            {photo ? (
              <figure>
                <img src={photo.url} alt={pr.photoChosen} />
                <figcaption>
                  <bdi dir="auto">{photo.name}</bdi>
                </figcaption>
              </figure>
            ) : (
              <p className="dc-hint">{pr.uploadBox}</p>
            )}
            <div className="dc-actions">
              <label className="dc-btn dc-btn-secondary">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) (setPhoto({ url: URL.createObjectURL(f), name: f.name }), setSample(null), setMsg(null));
                  }}
                />
                <span>{pr.takePhoto}</span>
              </label>
              <label className="dc-btn dc-btn-secondary">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) (setPhoto({ url: URL.createObjectURL(f), name: f.name }), setSample(null), setMsg(null));
                  }}
                />
                <span>{pr.uploadPhoto}</span>
              </label>
              {photo && (
                <Btn kind="quiet" onClick={() => setPhoto(null)}>
                  {pr.removePhoto}
                </Btn>
              )}
            </div>
          </div>
          <div className="dc-field">
            <label htmlFor="dc-pname">{pr.productName}</label>
            <input id="dc-pname" className="dc-input" value={name} maxLength={60} placeholder={pr.productNamePlaceholder} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          </div>
        </section>

        <section className="dc-card" aria-labelledby="dc-samples">
          <h2 id="dc-samples" className="dc-h3">
            {pr.samplesTitle}
          </h2>
          <p className="dc-hint">{pr.samplesNote}</p>
          <div className="dc-samples" role="radiogroup" aria-labelledby="dc-samples">
            {bundledDemo.map((ex, i) => (
              <button key={ex.id} type="button" role="radio" aria-checked={sample === i} className={`dc-sample ${sample === i ? 'dc-sample-on' : ''}`} onClick={() => (setSample(sample === i ? null : i), setPhoto(null), setMsg(null))}>
                <img src={`/demo/${ex.photo}`} alt="" loading="lazy" />
                <span>{`${pr.sampleName} ${(i + 1).toLocaleString('ar-EG')}`}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="dc-card dc-section">
        <h2 id="dc-manual" className="dc-h3">
          {pr.manualTitle}
        </h2>
        <p className="dc-hint">{pr.manualHint}</p>
        <textarea aria-labelledby="dc-manual" className="dc-input dc-textarea" rows={4} value={manual} maxLength={2000} placeholder={pr.manualPlaceholder} onChange={(e) => (setManual(e.target.value), setMsg(null))} />
      </section>

      {msg && (
        <p role="alert" className="dc-error" data-testid="dc-msg">
          {msg}
        </p>
      )}
      <div className="dc-actions">
        <Btn onClick={run} className="dc-btn-lg">
          {pr.analyzeButton}
        </Btn>
      </div>
      <Footnote />
    </div>
  );
}

/* ---------------- Result ---------------- */
export function ResultBody({ entry, a }: { entry: HistoryEntry; a: Analysis }) {
  const view = a.match && a.match.outcome !== 'retake' ? buildResultView(a.match, bundledRules, 'ar') : null;
  const conds = conditionLabels(entry.selection);
  const manual = entry.kind === 'manual';
  return (
    <I18nProvider lang="ar">
      <div className={`dc-result dc-result-${a.status}`} data-testid={`dc-result-${a.status}`}>
        <div className="dc-result-head">
          <div className="dc-result-art" aria-hidden="true">
            <ArtResult kind={statusKind[a.status]} />
          </div>
          <div>
            <p className="dc-tag">{statusLabel[a.status]}</p>
            <h2 className="dc-h2" data-testid="dc-status">
              {statusText[a.status]}
            </h2>
            {a.status === 'no_match' && (
              <p className="dc-strong" data-testid="not-a-guarantee">
                {s.notGuarantee}
              </p>
            )}
            {a.noSecondRead && (
              <p className="dc-strong" data-testid="dc-no-second-read">
                {pr.resNoSecondRead}
              </p>
            )}
            {a.unclearInput && (
              <p className="dc-strong" data-testid="dc-unclear-input">
                {pr.resUnclearInput}
              </p>
            )}
          </div>
        </div>

        <dl className="dc-facts">
          <div>
            <dt>{pr.resProduct}</dt>
            <dd data-testid="dc-product">
              <bdi dir="auto">{entry.name || pr.resNameUnknown}</bdi>
            </dd>
          </div>
          <div>
            <dt>{pr.resClarity}</dt>
            <dd data-testid="dc-clarity">{a.clarity === 'high' ? pr.clarityHigh : a.clarity === 'medium' ? pr.clarityMedium : pr.clarityManual}</dd>
          </div>
          <div>
            <dt>{pr.resCheckedFor}</dt>
            <dd data-testid="dc-checked-for">{conds.length ? conds.join('، ') : pr.summaryNone}</dd>
          </div>
        </dl>

        <section aria-labelledby="dc-ing" className="dc-block">
          <h3 id="dc-ing" className="dc-h3">
            {manual ? pr.resIngredientsManual : pr.resIngredients}
          </h3>
          {manual && <p className="dc-hint">{s.prototype.manualNote}</p>}
          {a.ingredientGroups.map((g, i) => (
            <ul key={i} className="dc-tags" data-testid="dc-ingredients">
              {g.map((x) => (
                <li key={x}>
                  <bdi dir="auto">{x}</bdi>
                </li>
              ))}
            </ul>
          ))}
          {a.mayContain.length > 0 && (
            <>
              <p className="dc-sub">{pr.resMayContain}</p>
              <ul className="dc-tags">
                {a.mayContain.map((x) => (
                  <li key={x}>
                    <bdi dir="auto">{x}</bdi>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {view && view.rules.length > 0 && (
          <section aria-labelledby="dc-alerts-h" className="dc-block">
            <h3 id="dc-alerts-h" className="dc-h3">
              {pr.resAlerts}
            </h3>
            {view.rules.map((r) => {
              const rule = bundledRules.find((x) => x.id === r.ruleId)!;
              const cond = rule.condition === 'g6pd' ? pr.condG6pd : ui.allergenNames[rule.condition.replace('allergy:', '')] ?? rule.ingredient_en;
              return (
                <article key={r.ruleId} className={`dc-flag dc-flag-${r.grade}`} data-testid="dc-flag" data-rule-id={r.ruleId}>
                  <p className="dc-sub">{pr.resFlagged}</p>
                  <p className="dc-flag-words">
                    {r.matchedTexts.map((t) => (
                      <bdi key={t} dir="auto" className="dc-word">
                        {t}
                      </bdi>
                    ))}
                  </p>
                  {r.mayContain && <p className="dc-strong">{s.mayContainNote}</p>}
                  {r.unclearWording && <p className="dc-strong">{s.unclearWording}</p>}
                  <p className="dc-sub">{pr.resWhy}</p>
                  <p data-testid="dc-why">
                    {pr.resWhyBecause} <bdi dir="auto">{cond}</bdi>
                    {r.labelLimit ? ` — ${s.labelLimitNote}` : ''}
                  </p>
                  {!r.labelLimit && (
                    <>
                      <p className="dc-sub">{pr.resSimple}</p>
                      {r.reasons.map((x) => (
                        <p key={x} data-testid="dc-simple">
                          {x}
                        </p>
                      ))}
                    </>
                  )}
                  {r.labelLimit && r.reasons.map((x) => <p key={x}>{x}</p>)}
                  <p className="dc-sub">{pr.resSource}</p>
                  <EvidenceSource rule={r} />
                </article>
              );
            })}
          </section>
        )}

        {entry.otherAllergy && (
          <p className="dc-flag dc-flag-note" data-testid="dc-other-allergy">
            {s.prototype.otherAllergyNote} (<bdi dir="auto">{entry.otherAllergy}</bdi>)
          </p>
        )}
        {view?.draft !== false && <DraftNote />}
      </div>
    </I18nProvider>
  );
}

export function ResultPage({ id }: { id: string }) {
  const { history, go } = useProto();
  const entry = history.find((e) => e.id === id);
  if (!entry)
    return (
      <div data-testid="page-result-missing">
        <Heading art={<ArtHistory />}>{pr.resultTitle}</Heading>
        <p className="dc-card">{pr.resNotFound}</p>
        <div className="dc-actions">
          <Btn onClick={() => go('/history')}>{pr.resHistory}</Btn>
        </div>
      </div>
    );
  const a = analyze(entry);
  return (
    <div data-testid="page-result">
      <Heading>{pr.resultTitle}</Heading>
      <ResultBody entry={entry} a={a} />
      <div className="dc-actions">
        <Btn onClick={() => go('/analyze')}>{pr.resAnother}</Btn>
        <Btn kind="secondary" onClick={() => go('/history')}>
          {pr.resHistory}
        </Btn>
      </div>
      <Footnote />
    </div>
  );
}

/* ---------------- Demonstration: the same product, two health files ---------------- */
const DEMO_USERS: Array<{ key: string; title: string; selection: { conditions: string[]; allergens: string[] } }> = [
  { key: 'g6pd', title: pr.demoUserG6pd, selection: { conditions: ['g6pd'], allergens: [] } },
  { key: 'wheat', title: pr.demoUserWheat, selection: { conditions: [], allergens: ['wheat'] } },
];

export function DemoPage() {
  const [i, setI] = useState(0);
  const ex = bundledDemo[i];
  return (
    <div data-testid="page-demo">
      <Heading art={<ArtDouble />}>{pr.demoTitle}</Heading>
      <p className="dc-lead">{pr.demoLead}</p>
      <p className="dc-sim" data-testid="dc-demo-disclaimer">
        {pr.demoDisclaimer}
      </p>
      <div role="radiogroup" aria-label={pr.demoPickProduct} className="dc-samples">
        {bundledDemo.map((d, k) => (
          <button key={d.id} type="button" role="radio" aria-checked={i === k} className={`dc-sample ${i === k ? 'dc-sample-on' : ''}`} onClick={() => setI(k)}>
            <img src={`/demo/${d.photo}`} alt="" loading="lazy" />
            <span>{`${pr.sampleName} ${(k + 1).toLocaleString('ar-EG')}`}</span>
          </button>
        ))}
      </div>
      <div className="dc-grid2">
        {DEMO_USERS.map((u) => {
          const a = analyze({ kind: 'sample', text: ex.text, verifyText: ex.verify_text ?? null, selection: u.selection });
          const flagged = (a.match?.matches ?? []).map((m) => m.matchedText);
          return (
            <section key={u.key} className={`dc-card dc-demo-card dc-result-${a.status}`} data-testid={`dc-demo-${u.key}`} aria-labelledby={`dc-demo-h-${u.key}`}>
              <h2 id={`dc-demo-h-${u.key}`} className="dc-h3">
                {u.title}
              </h2>
              <div className="dc-result-art dc-result-art-sm" aria-hidden="true">
                <ArtResult kind={statusKind[a.status]} />
              </div>
              <p className="dc-tag">{statusLabel[a.status]}</p>
              <p className="dc-strong" data-testid="dc-demo-status">
                {statusText[a.status]}
              </p>
              {a.status === 'no_match' && <p>{s.notGuarantee}</p>}
              {a.noSecondRead && <p>{pr.resNoSecondRead}</p>}
              <p className="dc-sub">{pr.demoFlagged}</p>
              <p data-testid="dc-demo-flagged">
                {flagged.length ? (
                  flagged.map((f) => (
                    <bdi key={f} dir="auto" className="dc-word">
                      {f}
                    </bdi>
                  ))
                ) : (
                  pr.demoNone
                )}
              </p>
            </section>
          );
        })}
      </div>
      <DraftNote />
      <Footnote />
    </div>
  );
}

/* ---------------- History ---------------- */
export function HistoryPage() {
  const { history, setHistory, go } = useProto();
  return (
    <div data-testid="page-history">
      <Heading art={<ArtHistory />}>{pr.historyTitle}</Heading>
      <p className="dc-hint">{pr.historyNote}</p>
      {history.length === 0 ? (
        <p className="dc-card" data-testid="dc-history-empty">
          {pr.historyEmpty}
        </p>
      ) : (
        <>
          <ul className="dc-list">
            {history.map((e) => (
              <HistoryRow key={e.id} e={e} onOpen={() => go(`/result/${e.id}`)} />
            ))}
          </ul>
          <Btn
            kind="quiet"
            onClick={() => {
              clearHistory();
              setHistory([]);
            }}
          >
            {pr.historyClear}
          </Btn>
        </>
      )}
      <Footnote />
    </div>
  );
}

/* ---------------- About ---------------- */
export function AboutPage() {
  const blocks: Array<[string, string]> = [
    [pr.aboutProblemTitle, pr.aboutProblem],
    [pr.aboutHowTitle, pr.aboutHow],
    [pr.aboutPersonalTitle, pr.aboutPersonal],
    [pr.aboutSourcesTitle, pr.aboutSources],
    [pr.aboutToolTitle, pr.aboutTool],
  ];
  return (
    <div data-testid="page-about">
      <Heading art={<ArtLimits />}>{pr.aboutTitle}</Heading>
      <div className="dc-prose">
        {blocks.map(([t, p]) => (
          <section key={t} className="dc-card">
            <h2 className="dc-h3">{t}</h2>
            <p>{p}</p>
          </section>
        ))}
        <section className="dc-card">
          <h2 className="dc-h3">{pr.aboutLimitsTitle}</h2>
          <ul className="dc-bullets" data-testid="dc-not-built">
            {[pr.nb1, pr.nb2, pr.nb3, pr.nb4, pr.nb5, pr.nb6].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>
      <DraftNote />
      <Footnote />
    </div>
  );
}
