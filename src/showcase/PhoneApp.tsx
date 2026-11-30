// The clickable app inside the phone frame. Everything here is a SIMULATION: results come from the saved demo
// examples (data/demo-results.json) and saved medicine sample texts, run through the SAME engine as the real app.
// No network call, no API, no key. The medical file lives in localStorage only (see file.ts).
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { combineReads } from '../engine/doubleRead';
import { checkMedicine, type MedicineResult } from '../engine/medicine';
import type { MatchResult } from '../engine/match';
import { ALLERGEN_IDS, rulesForProfile, type ProfileSelection } from '../engine/profileRules';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { Button, DraftBadge } from '../ui/components/common';
import { MedicinePanel, ResultPanel } from '../ui/components/ResultPanel';
import { I18nProvider } from '../ui/i18n';
import { bundledDemo } from '../ui/lib/demo';
import { buildMedicineView, buildResultView } from '../ui/lib/resultView';
import { bundledMedicineRules, bundledRules } from '../ui/lib/rules';
import { ArtFile, ArtFood, ArtLimits, ArtMedicine, ArtRegister, ArtResult, Logo } from './art';
import { clearFile, emptyFile, loadFile, saveFile, selectionOf, type MedicalFile } from './file';
import { ageRanges, sc, type StepId } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;

type View =
  | { name: 'file' }
  | { name: 'food-list' }
  | { name: 'food-reading'; id: number | 'unclear' }
  | { name: 'food-result'; match: MatchResult; text: string; id: number }
  | { name: 'food-retake'; reason?: string }
  | { name: 'med-list' }
  | { name: 'med-reading'; sample: 'a' | 'b' | 'unclear' }
  | { name: 'med-confirm'; sample: 'a' | 'b'; first: string; second: string }
  | { name: 'med-result'; result: MedicineResult; text: string }
  | { name: 'med-retake' }
  | { name: 'history' }
  | { name: 'limits' };

export interface HistoryEntry {
  id: number;
  kind: 'food' | 'medicine';
  label: string;
  outcome: string;
}

/** Saved medicine sample TEXTS (generic, not from a real box). "Sampleol" is a made-up name that is not in the rules. */
export const MEDICINE_SAMPLES = {
  a: { name: sc.medSampleA, first: 'Dapsone 100 mg tablets', second: 'Active ingredient: Dapsone' },
  b: { name: sc.medSampleB, first: 'Sampleol 250 mg tablets', second: 'Active ingredient: Sampleol' },
} as const;

export const READING_MS = 1400;

export function stepFor(v: View): StepId {
  switch (v.name) {
    case 'file':
      return 'file';
    case 'food-list':
    case 'food-retake':
      return 'food';
    case 'food-reading':
      return 'how';
    case 'food-result':
      return v.match.outcome === 'nothing_found' ? 'double' : 'result';
    case 'med-list':
    case 'med-reading':
    case 'med-confirm':
    case 'med-result':
    case 'med-retake':
      return 'medicine';
    case 'history':
      return 'history';
    case 'limits':
      return 'limits';
  }
}

/** Badge on EVERY showcase screen. */
function DemoBadge() {
  return (
    <p data-testid="sc-badge" role="note" className="sc-badge">
      {s.showcase.badge}
    </p>
  );
}

function Title({ children, art }: { children: ReactNode; art?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="mb-3">
      {art && <div className="sc-art">{art}</div>}
      <h2 ref={ref} tabIndex={-1} className="text-2xl font-semibold outline-none">
        {children}
      </h2>
    </div>
  );
}

const chip = (on: boolean) => `sc-chip ${on ? 'sc-chip-on' : ''}`;

function FileForm({ saved, onSaved, onCleared }: { saved: MedicalFile | null; onSaved: (f: MedicalFile) => void; onCleared: () => void }) {
  const [f, setF] = useState(() => (saved ? { version: 1 as const, name: saved.name, age: saved.age, g6pd: saved.g6pd, allergens: saved.allergens, medicines: saved.medicines } : emptyFile()));
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState(false);
  const [medInput, setMedInput] = useState('');
  const toggle = (id: (typeof ALLERGEN_IDS)[number]) => setF((x) => ({ ...x, allergens: x.allergens.includes(id) ? x.allergens.filter((a) => a !== id) : [...x.allergens, id] }));
  const addMed = () => {
    const m = medInput.trim();
    if (m && f.medicines.length < 20 && !f.medicines.includes(m)) setF((x) => ({ ...x, medicines: [...x.medicines, m] }));
    setMedInput('');
  };
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!consent) return setErr(true);
        const out = saveFile(f);
        if (out) onSaved(out);
      }}
    >
      <Title art={<ArtRegister alt={sc.altRegister} />}>{sc.regTitle}</Title>
      <p data-testid="sc-simulation" className="sc-sim">
        {s.showcase.simulationLabel}
      </p>
      <p className="mt-2 text-base text-ink-muted">{sc.regIntro}</p>
      {saved && (
        <p role="status" className="mt-2 text-base font-semibold">
          {sc.fileSummary}
        </p>
      )}

      <div className="sc-field">
        <label htmlFor="sc-name">{sc.fieldName}</label>
        <input id="sc-name" className="sc-input" value={f.name} maxLength={40} placeholder={sc.namePlaceholder} autoComplete="off" onChange={(e) => setF({ ...f, name: e.target.value })} />
      </div>
      <div className="sc-field">
        <label htmlFor="sc-age">{sc.fieldAge}</label>
        <select id="sc-age" className="sc-input" value={f.age} onChange={(e) => setF({ ...f, age: Number(e.target.value) })}>
          {ageRanges.map((a, i) => (
            <option key={a} value={i}>
              {a}
            </option>
          ))}
        </select>
      </div>
      <div className="sc-field">
        <label htmlFor="sc-g6pd">{sc.fieldG6pd}</label>
        <select id="sc-g6pd" className="sc-input" value={f.g6pd} onChange={(e) => setF({ ...f, g6pd: e.target.value as 'deficiency' | 'none' })}>
          <option value="deficiency">{sc.g6pdYes}</option>
          <option value="none">{sc.g6pdNo}</option>
        </select>
      </div>
      <fieldset className="sc-field" data-testid="sc-allergies">
        <legend>{sc.fieldAllergies}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ALLERGEN_IDS.map((id) => (
            <label key={id} data-touch="" className={chip(f.allergens.includes(id))}>
              <input type="checkbox" className="sr-only" checked={f.allergens.includes(id)} onChange={() => toggle(id)} />
              <span>{ui.allergenNames[id]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="sc-field" data-testid="sc-meds">
        <legend>{sc.fieldMeds}</legend>
        <div className="mt-2 flex gap-2">
          <input aria-label={sc.fieldMeds} className="sc-input flex-1" value={medInput} maxLength={60} placeholder={sc.medPlaceholder} autoComplete="off" onChange={(e) => setMedInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMed())} />
          <button type="button" data-touch="" className="sc-btn-small" onClick={addMed}>
            {sc.medAdd}
          </button>
        </div>
        {f.medicines.length === 0 ? (
          <p className="mt-2 text-base text-ink-muted">{sc.medNone}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {f.medicines.map((m) => (
              <li key={m} className="flex items-center justify-between gap-2 rounded-xl border-2 border-line bg-surface px-3 py-2">
                <bdi dir="auto">{m}</bdi>
                <button type="button" data-touch="" className="sc-btn-small" onClick={() => setF((x) => ({ ...x, medicines: x.medicines.filter((y) => y !== m) }))}>
                  {sc.medRemove}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-sm text-ink-muted">{sc.medNote}</p>
      </fieldset>

      <label data-touch="" className="mt-4 flex items-start gap-3 text-base">
        <input type="checkbox" className="mt-1.5 size-5 accent-accent" checked={consent} onChange={(e) => (setConsent(e.target.checked), setErr(false))} />
        <span>{s.showcase.consent}</span>
      </label>
      {err && (
        <p role="alert" className="mt-2 text-base font-semibold text-alert-ink">
          {sc.consentNeeded}
        </p>
      )}
      <div className="mt-5 flex flex-col gap-3">
        <Button type="submit">{sc.saveFile}</Button>
        {saved && (
          <Button
            variant="quiet"
            onClick={() => {
              clearFile();
              onCleared();
            }}
          >
            {sc.clearFile}
          </Button>
        )}
      </div>
    </form>
  );
}

export function PhoneApp({ onStep, command }: { onStep: (id: StepId) => void; command: { step: StepId; n: number } | null }) {
  const [file, setFile] = useState<MedicalFile | null>(() => loadFile());
  const [view, setView] = useState<View>(() => (loadFile() ? { name: 'food-list' } : { name: 'file' }));
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const selection: ProfileSelection = file ? selectionOf(file) : { conditions: ['g6pd'], allergens: [] };
  const noConditions = selection.conditions.length === 0 && selection.allergens.length === 0;

  const record = useCallback((kind: HistoryEntry['kind'], label: string, outcome: string) => setHistory((h) => [{ id: nextId.current++, kind, label, outcome }, ...h]), []);

  const foodResult = useCallback(
    (id: number): View => {
      const ex = bundledDemo[id];
      const rules = rulesForProfile(bundledRules, selection);
      const match = combineReads({ text: ex.text, legible: true }, ex.verify_text ? { text: ex.verify_text, legible: true } : undefined, rules);
      return match.outcome === 'retake' ? { name: 'food-retake', reason: match.retakeReason } : { name: 'food-result', match, text: ex.text, id };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [file],
  );

  // tell the explanation panel which step this screen belongs to
  useEffect(() => {
    onStep(stepFor(view));
  }, [view, onStep]);
  useEffect(() => {
    scroller.current?.scrollTo?.({ top: 0 });
  }, [view.name]);

  // the saved "reading" step of a food scan
  useEffect(() => {
    if (view.name !== 'food-reading') return;
    const t = setTimeout(() => {
      setView(view.id === 'unclear' ? { name: 'food-retake' } : foodResult(view.id));
    }, READING_MS);
    return () => clearTimeout(t);
  }, [view, foodResult]);
  // the saved "reading" step of a medicine scan
  useEffect(() => {
    if (view.name !== 'med-reading') return;
    const t = setTimeout(() => {
      if (view.sample === 'unclear') {
        setView({ name: 'med-retake' });
        return;
      }
      const m = MEDICINE_SAMPLES[view.sample];
      setView({ name: 'med-confirm', sample: view.sample, first: m.first, second: m.second });
    }, READING_MS);
    return () => clearTimeout(t);
  }, [view]);

  // record a result in the session history once, when it appears
  const lastRecorded = useRef<unknown>(null);
  useEffect(() => {
    if (view.name === 'food-result' && lastRecorded.current !== view) {
      lastRecorded.current = view;
      record('food', `${ui.demoProduct} ${view.id + 1}`, s.resultLabel[view.match.outcome as 'alert' | 'uncertain' | 'nothing_found']);
    }
    if (view.name === 'med-result' && lastRecorded.current !== view && view.result.outcome !== 'retake') {
      lastRecorded.current = view;
      record('medicine', view.text, s.medicine.resultLabel[view.result.outcome]);
    }
  }, [view, record]);

  // commands from the explanation panel (Previous / Next, step chips)
  useEffect(() => {
    if (!command) return;
    const idx = (o: string) => Math.max(0, bundledDemo.findIndex((d) => d.engine_outcome === o));
    switch (command.step) {
      case 'file': setView({ name: 'file' }); break;
      case 'food': setView({ name: 'food-list' }); break;
      case 'how': setView({ name: 'food-reading', id: idx('alert') }); break;
      case 'result': setView(foodResult(idx('alert'))); break;
      case 'double': setView(foodResult(idx('nothing_found'))); break;
      case 'medicine': setView({ name: 'med-list' }); break;
      case 'history': setView({ name: 'history' }); break;
      case 'limits': setView({ name: 'limits' }); break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  const tab = view.name === 'file' ? 'file' : view.name.startsWith('food') ? 'food' : view.name.startsWith('med') ? 'medicine' : view.name === 'history' ? 'history' : 'limits';
  const go = (v: View) => setView(v);

  const NoFile = () =>
    file ? null : (
      <p data-testid="sc-no-file" className="mt-2 text-sm font-semibold text-ink-muted">
        {sc.noFileDefault}
      </p>
    );

  let body: ReactNode;
  switch (view.name) {
    case 'file':
      body = (
        <FileForm
          key={file?.saved_at ?? 'new'}
          saved={file}
          onSaved={(f) => (setFile(f), go({ name: 'food-list' }))}
          onCleared={() => (setFile(null), go({ name: 'file' }))}
        />
      );
      break;
    case 'food-list':
      body = (
        <div data-testid="sc-food-list">
          <Title art={<ArtFood alt={sc.altFood} />}>{sc.foodTitle}</Title>
          <p className="text-base text-ink-muted">{sc.foodIntro}</p>
          {noConditions ? (
            <div className="mt-4 rounded-2xl border-2 border-line bg-surface p-4" data-testid="sc-no-conditions">
              <p className="text-base font-semibold">{sc.noConditions}</p>
              <div className="mt-3">
                <Button onClick={() => go({ name: 'file' })}>{sc.goFile}</Button>
              </div>
            </div>
          ) : (
            <>
              <NoFile />
              <div className="mt-4 flex flex-col gap-3">
                {bundledDemo.map((_, i) => (
                  <Button key={i} variant="secondary" onClick={() => go({ name: 'food-reading', id: i })}>
                    {`${ui.demoProduct} ${i + 1}`}
                  </Button>
                ))}
                <Button variant="secondary" onClick={() => go({ name: 'food-reading', id: 'unclear' })}>
                  {sc.unreadable}
                </Button>
              </div>
            </>
          )}
        </div>
      );
      break;
    case 'food-reading':
    case 'med-reading':
      body = (
        <div className="flex flex-col items-center gap-4 py-10 text-center" role="status" aria-live="polite" aria-busy="true" data-testid="sc-reading">
          <div className="diraa-spinner" aria-hidden="true" />
          <h2 className="text-xl font-semibold">{sc.readingTitle}</h2>
          <p className="text-base text-ink-muted">{sc.readingNote}</p>
        </div>
      );
      break;
    case 'food-result': {
      const rv = buildResultView(view.match, bundledRules, 'ar');
      body = rv && (
        <I18nProvider lang="ar">
          <div className="sc-result" data-testid="sc-food-result">
            <div className="sc-art sc-art-sm">
              <ArtResult kind={view.match.outcome === 'alert' ? 'alert' : view.match.outcome === 'uncertain' ? 'uncertain' : 'nothing'} alt={view.match.outcome === 'alert' ? sc.altAlert : view.match.outcome === 'uncertain' ? sc.altUncertain : sc.altNothing} />
            </div>
            <p className="mb-2 text-sm font-semibold" data-testid="sc-saved-sample">
              {s.showcase.savedSample}
            </p>
            <p className="mb-3 text-sm text-ink-muted">{sc.checkedFor}</p>
            <ResultPanel view={rv} readText={view.text} onScanAnother={() => go({ name: 'food-list' })} demo />
          </div>
        </I18nProvider>
      );
      break;
    }
    case 'food-retake':
    case 'med-retake':
      body = (
        <div data-testid="sc-retake" className="rounded-2xl border-2 border-clear-edge bg-clear-bg p-5 text-clear-ink">
          <div className="sc-art sc-art-sm">
            <ArtResult kind="retake" alt={sc.altRetake} />
          </div>
          <p className="mb-2 text-sm font-semibold">{s.showcase.savedSample}</p>
          <h2 className="text-2xl font-semibold">{s.retakeHeadline}</h2>
          <p className="mt-2 text-lg font-semibold">{s.retakeBody}</p>
          {view.name === 'food-retake' && view.reason === 'second_read_missing' && (
            <p className="mt-3 text-base font-semibold" data-testid="sc-no-second-read">
              {sc.noSecondRead}
            </p>
          )}
          <ul className="mt-3 list-disc ps-6 text-base">
            {s.retakeTips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="mt-4">
            <Button onClick={() => go(view.name === 'food-retake' ? { name: 'food-list' } : { name: 'med-list' })}>{sc.backToList}</Button>
          </div>
        </div>
      );
      break;
    case 'med-list':
      body = (
        <div data-testid="sc-med-list">
          <Title art={<ArtMedicine alt={sc.altMedicine} />}>{sc.medTitle}</Title>
          <p className="text-base text-ink-muted">{sc.medIntro}</p>
          <p className="mt-1 text-sm text-ink-muted">{sc.medSampleNote}</p>
          {!selection.conditions.includes('g6pd') ? (
            <div className="mt-4 rounded-2xl border-2 border-line bg-surface p-4" data-testid="sc-med-no-g6pd">
              <p className="text-base font-semibold">{ui.medicineNoG6pd}</p>
              <div className="mt-3">
                <Button onClick={() => go({ name: 'file' })}>{sc.goFile}</Button>
              </div>
            </div>
          ) : (
            <>
              <NoFile />
              <div className="mt-4 flex flex-col gap-3">
                <Button variant="secondary" onClick={() => go({ name: 'med-reading', sample: 'a' })}>
                  {sc.medSampleA}
                </Button>
                <Button variant="secondary" onClick={() => go({ name: 'med-reading', sample: 'b' })}>
                  {sc.medSampleB}
                </Button>
                <Button variant="secondary" onClick={() => go({ name: 'med-reading', sample: 'unclear' })}>
                  {sc.medUnreadable}
                </Button>
              </div>
            </>
          )}
        </div>
      );
      break;
    case 'med-confirm':
      body = (
        <div data-testid="sc-med-confirm">
          <Title>{ui.medicineConfirmTitle}</Title>
          <p className="text-base text-ink-muted">{ui.medicineConfirmBody}</p>
          <p dir="auto" className="mt-4 whitespace-pre-wrap break-words rounded-xl border-2 border-line bg-surface p-4 text-lg" data-testid="sc-med-read">
            {view.first}
          </p>
          <p className="mt-2 text-sm text-ink-muted">{sc.medSampleNote}</p>
          <div className="mt-4 flex flex-col gap-3">
            <Button
              onClick={() => {
                const r = checkMedicine({ text: view.first, legible: true }, { text: view.second, legible: true }, bundledMedicineRules, selection.conditions);
                go(r.outcome === 'retake' ? { name: 'med-retake' } : { name: 'med-result', result: r, text: view.first });
              }}
            >
              {ui.medicineConfirmYes}
            </Button>
            <Button variant="quiet" onClick={() => go({ name: 'med-list' })}>
              {sc.backToList}
            </Button>
          </div>
        </div>
      );
      break;
    case 'med-result': {
      const mv = buildMedicineView(view.result, bundledMedicineRules, 'ar');
      body = mv && (
        <I18nProvider lang="ar">
          <div data-testid="sc-med-result">
            <div className="sc-art sc-art-sm">
              <ArtResult kind={mv.outcome === 'known_concern' ? 'alert' : mv.outcome === 'no_match' ? 'uncertain' : 'nothing'} alt={mv.outcome === 'known_concern' ? sc.altAlert : mv.outcome === 'no_match' ? sc.altUncertain : sc.altNothing} />
            </div>
            <p className="mb-3 text-sm font-semibold">{s.showcase.savedSample}</p>
            <MedicinePanel view={mv} readText={view.text} onScanAnother={() => go({ name: 'med-list' })} />
          </div>
        </I18nProvider>
      );
      break;
    }
    case 'history':
      body = (
        <div data-testid="sc-history">
          <Title>{sc.histTitle}</Title>
          {history.length === 0 ? (
            <p className="text-base text-ink-muted" data-testid="sc-history-empty">
              {sc.histEmpty}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {history.map((h) => (
                <li key={h.id} className="rounded-xl border-2 border-line bg-surface p-3" data-testid="sc-history-item">
                  <p className="text-sm text-ink-muted">{h.kind === 'food' ? sc.histKindFood : sc.histKindMed}</p>
                  <p className="text-lg font-semibold">{h.outcome}</p>
                  <p className="text-base">
                    <bdi dir="auto">{h.label}</bdi>
                  </p>
                  <p className="mt-1 text-sm font-semibold">{s.showcase.savedSample}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
      break;
    case 'limits':
      body = (
        <div data-testid="sc-limits">
          <Title art={<ArtLimits alt={sc.altLimits} />}>{sc.limitsTitle}</Title>
          <ul className="list-disc space-y-2 ps-6 text-base">
            {s.aboutPoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg font-semibold">{s.showcase.limitsTitle}</h3>
          <ul className="mt-2 list-disc space-y-2 ps-6 text-base" data-testid="sc-not-built">
            {s.showcase.notBuilt.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="mt-4 text-base font-semibold">{s.notGuarantee}</p>
          <p className="mt-2 text-base">{s.medicalNote}</p>
          <p className="mt-2 text-base font-semibold">{s.checkDoctor}</p>
        </div>
      );
      break;
  }

  const tabs: Array<{ id: typeof tab; label: string; to: View; icon: ReactNode }> = [
    { id: 'file', label: sc.tabFile, to: { name: 'file' }, icon: <path d="M6 4h9l3 3v13H6z M9 11h6 M9 15h6" /> },
    { id: 'food', label: sc.tabFood, to: { name: 'food-list' }, icon: <path d="M5 8V5h3 M16 5h3v3 M19 16v3h-3 M8 19H5v-3 M8 12h8" /> },
    { id: 'medicine', label: sc.tabMedicine, to: { name: 'med-list' }, icon: <path d="M8.5 4.5l11 11a4 4 0 01-5.7 5.7l-11-11a4 4 0 015.7-5.7z M9 9l6 6" /> },
    { id: 'history', label: sc.tabResults, to: { name: 'history' }, icon: <path d="M5 6h14 M5 12h14 M5 18h9" /> },
  ];

  return (
    <I18nProvider lang="ar">
      <div className="sc-phone-app">
        <header className="sc-phone-head">
          <span className="flex items-center gap-2 font-semibold">
            <Logo size={28} alt={sc.altLogo} />
            <span>{sc.brandName}</span>
          </span>
          <button type="button" data-touch="" className="sc-btn-small" aria-pressed={tab === 'limits'} onClick={() => go({ name: 'limits' })}>
            {sc.limitsLink}
          </button>
        </header>
        <DemoBadge />
        <div ref={scroller} className="sc-phone-scroll" data-testid="sc-scroll">
          {body}
          {view.name !== 'food-result' && view.name !== 'med-result' && (
            <div className="mt-5">
              <DraftBadge />
            </div>
          )}
        </div>
        <nav aria-label={sc.tabsLabel} className="sc-tabbar">
          {tabs.map((t) => (
            <button key={t.id} type="button" data-touch="" aria-current={tab === t.id ? 'page' : undefined} className={`sc-tab ${tab === t.id ? 'sc-tab-on' : ''}`} onClick={() => go(t.to)}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                {t.icon}
              </svg>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </I18nProvider>
  );
}
