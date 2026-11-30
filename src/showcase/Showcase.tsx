// /showcase: a fully Arabic (RTL) showcase. A phone with the clickable demo app, and an explanation page that follows
// the screen shown in the phone. A local simulation with saved results: no network call, no AI, no key.
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ArtDouble, ArtFile, ArtFood, ArtHistory, ArtHow, ArtLimits, ArtMedicine, ArtResult, Logo } from './art';
import { PhoneApp } from './PhoneApp';
import { sc, STEP_IDS, stepAr, type StepId } from './strings';
import './showcase.css';

const nf = new Intl.NumberFormat('ar-EG');

function useDesktop(): boolean {
  const q = '(min-width: 1024px)';
  const get = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false);
  const [on, setOn] = useState(get);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const m = window.matchMedia(q);
    const h = () => setOn(m.matches);
    m.addEventListener?.('change', h);
    h();
    return () => m.removeEventListener?.('change', h);
  }, []);
  return on;
}

function StepArt({ id }: { id: StepId }): ReactNode {
  switch (id) {
    case 'file': return <ArtFile alt="" />;
    case 'food': return <ArtFood alt="" />;
    case 'how': return <ArtHow alt={sc.altHow} />;
    case 'result':
      return (
        <div className="sc-art-row" aria-hidden="true">
          <ArtResult kind="alert" />
          <ArtResult kind="uncertain" />
          <ArtResult kind="nothing" />
          <ArtResult kind="retake" />
        </div>
      );
    case 'double': return <ArtDouble alt="" />;
    case 'medicine': return <ArtMedicine alt="" />;
    case 'history': return <ArtHistory alt="" />;
    case 'limits': return <ArtLimits alt="" />;
  }
}

function StepCard({ id, index, headingLevel = 2 }: { id: StepId; index: number; headingLevel?: 2 | 3 }) {
  const t = stepAr(id);
  const H = (headingLevel === 2 ? 'h2' : 'h3') as 'h2';
  return (
    <article className="sc-step" data-testid={`sc-step-${id}`} aria-labelledby={`sc-step-title-${id}`}>
      <p className="sc-eyebrow">{t.eyebrow}</p>
      <div className="sc-step-art">
        <StepArt id={id} />
      </div>
      <H id={`sc-step-title-${id}`} className="sc-h2">
        {t.title}
      </H>
      <p className="sc-body">{t.body}</p>
      <div className="sc-cards">
        {t.cards.map((c) => (
          <div key={c.label} className="sc-mini">
            <p className="sc-mini-label">{c.label}</p>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
      <p className="sc-say">
        <span>{sc.say} </span>
        {t.say}
      </p>
      <span className="sr-only">{nf.format(index + 1)}</span>
    </article>
  );
}

export default function Showcase() {
  const desktop = useDesktop();
  const [step, setStep] = useState<StepId>('file');
  const [command, setCommand] = useState<{ step: StepId; n: number } | null>(null);
  const goStep = useCallback((id: StepId) => setCommand((c) => ({ step: id, n: (c?.n ?? 0) + 1 })), []);
  const onStep = useCallback((id: StepId) => setStep(id), []);
  const i = STEP_IDS.indexOf(step);

  useEffect(() => {
    const el = document.documentElement;
    const prev = { lang: el.lang, dir: el.dir, title: document.title };
    el.lang = 'ar';
    el.dir = 'rtl';
    document.title = `${sc.brandName} | ${sc.showcaseName}`;
    return () => {
      el.lang = prev.lang;
      el.dir = prev.dir;
      document.title = prev.title;
    };
  }, []);

  const phone = (
    <div className="sc-phone-wrap" aria-label={sc.phoneLabel} role="region">
      <div className="sc-phone">
        <div className="sc-notch" aria-hidden="true" />
        <div className="sc-screen">
          <PhoneApp onStep={onStep} command={command} />
        </div>
      </div>
    </div>
  );

  const hero = (
    <section className="sc-hero" aria-labelledby="sc-hero-title">
      <p className="sc-eyebrow">{sc.heroEyebrow}</p>
      <h1 id="sc-hero-title" className="sc-h1">
        {sc.heroTitle}
      </h1>
      <p className="sc-body">{sc.heroBody}</p>
    </section>
  );

  return (
    <div className="sc-root" data-testid="showcase" dir="rtl" lang="ar">
      <header className="sc-header">
        <div className="sc-brand">
          <Logo size={40} alt={sc.altLogo} />
          <div>
            <p className="sc-brand-name">DIRAA CARE</p>
            <p className="sc-brand-tag">{sc.brandTagline}</p>
          </div>
        </div>
        <p className="sc-header-note">{sc.showcaseName}</p>
      </header>

      <main className="sc-main">
        <div className="sc-panel-col">
          {hero}
          {desktop ? (
            <section aria-label={sc.panelLabel} className="sc-panel" data-testid="sc-panel">
              <div aria-live="polite">
                <StepCard id={step} index={i} />
              </div>
              <div className="sc-nav">
                <button type="button" className="sc-nav-btn" disabled={i === 0} onClick={() => goStep(STEP_IDS[i - 1])}>
                  {sc.previous}
                </button>
                <p className="sc-count" data-testid="sc-count">
                  {nf.format(i + 1)} {sc.stepOf} {nf.format(STEP_IDS.length)}
                </p>
                <button type="button" className="sc-nav-btn sc-nav-next" disabled={i === STEP_IDS.length - 1} onClick={() => goStep(STEP_IDS[i + 1])}>
                  {sc.next}
                </button>
              </div>
              <nav aria-label={sc.stepsLabel} className="sc-chips">
                {STEP_IDS.map((id) => (
                  <button key={id} type="button" aria-current={id === step ? 'step' : undefined} className={`sc-step-chip ${id === step ? 'sc-step-chip-on' : ''}`} onClick={() => goStep(id)}>
                    {stepAr(id).chip}
                  </button>
                ))}
              </nav>
            </section>
          ) : (
            <section aria-label={sc.stepsLabel} className="sc-stack" data-testid="sc-stack">
              {STEP_IDS.map((id, k) => (
                <StepCard key={id} id={id} index={k} headingLevel={3} />
              ))}
            </section>
          )}
        </div>
        {phone}
      </main>
    </div>
  );
}
