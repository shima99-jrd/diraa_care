// Welcome, Scan, Reading, Retake and Error screens.
import { useState } from 'react';
import { Button, DraftBadge, FileButton, Footer, Header, OfflineBanner, Screen, useFocusOnMount } from '../components/common';
import { Icon } from '../components/Icon';
import { useI18n } from '../i18n';
import type { ReadFailure } from '../lib/readLabelClient';
import type { Lang } from '../../i18n/safetyStrings';

type Common = { onLanguage: (l: Lang) => void; onAbout: () => void; online: boolean };

export interface ProfileChoice {
  g6pd: boolean;
  allergens: string[];
}

/** The profile screen: G6PD deficiency and/or food allergens. Stored on this device only. */
export function WelcomeScreen({ onLanguage, onAbout, online, onContinue, initial }: Common & { onContinue: (c: ProfileChoice) => void; initial?: ProfileChoice }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const [g6pd, setG6pd] = useState(initial?.g6pd ?? true);
  const [allergens, setAllergens] = useState<string[]>(initial?.allergens ?? []);
  const toggle = (id: string) => setAllergens((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const none = !g6pd && allergens.length === 0;
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col">
        <p className="text-base text-ink-muted">{ui.tagline}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-4 text-3xl font-semibold outline-none">
          {ui.welcomeTitle}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{ui.welcomeBody}</p>

        <fieldset className="mt-5 flex flex-col gap-3">
          <legend className="sr-only">{ui.profileLegend}</legend>
          <label data-touch="" className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border-4 bg-surface p-4 ${g6pd ? 'border-accent' : 'border-line'}`}>
            <input type="checkbox" name="g6pd" checked={g6pd} onChange={() => setG6pd((v) => !v)} className="mt-1.5 size-5 accent-accent" />
            <span>
              <span className="block text-lg font-semibold">{ui.profileG6pd}</span>
              <span className="block text-base text-ink-muted">{ui.profileG6pdHint}</span>
            </span>
          </label>
        </fieldset>

        <fieldset className="mt-4 flex flex-col gap-2" data-testid="allergens">
          <legend className="text-lg font-semibold">{ui.allergensLegend}</legend>
          <p className="text-base text-ink-muted">{ui.allergensHint}</p>
          <div className="mt-1 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            {Object.entries(ui.allergenNames).map(([id, name]) => (
              <label key={id} data-touch="" className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 bg-surface p-3 ${allergens.includes(id) ? 'border-accent' : 'border-line'}`}>
                <input type="checkbox" name={`allergen-${id}`} value={id} checked={allergens.includes(id)} onChange={() => toggle(id)} className="size-5 accent-accent" />
                <span className="text-base font-semibold">{name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-5 text-base">{safety.privacyLine}</p>
        {none && (
          <p role="alert" className="mt-3 text-base font-semibold" data-testid="profile-need-one">
            {ui.profileNeedOne}
          </p>
        )}
        <div className="mt-6">
          <Button onClick={() => onContinue({ g6pd, allergens })} disabled={none}>
            {ui.continue}
          </Button>
        </div>
        <div className="mt-5">
          <DraftBadge />
        </div>
        <Footer />
      </main>
    </Screen>
  );
}
export function ScanScreen({ onLanguage, onAbout, online, onFile, onMedicine, medicineAvailable, onChangeProfile, onDemo }: Common & { onFile: (f: File) => void; onMedicine: (f: File) => void; medicineAvailable: boolean; onChangeProfile: () => void; onDemo: (() => void) | null }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none">
          {ui.scanTitle}
        </h1>
        <p className="mt-2 text-lg">{ui.scanInstruction}</p>
        <ul className="mt-3 list-disc ps-6 text-base text-ink-muted">
          {ui.scanTips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col gap-3">
          <FileButton label={ui.takePhoto} icon="camera" capture onFile={onFile} disabled={!online} />
          <FileButton label={ui.uploadPhoto} icon="upload" variant="secondary" onFile={onFile} disabled={!online} />
          {!online && <p className="text-base font-semibold">{ui.offlineScanNote}</p>}
        </div>
        <div className="mt-6 rounded-xl border-2 border-line bg-surface p-4" data-testid="medicine-row">
          <p className="text-base text-ink-muted">{medicineAvailable ? ui.scanMedicineHint : ui.medicineNoG6pd}</p>
          {medicineAvailable && (
            <div className="mt-3">
              <FileButton label={ui.scanMedicine} icon="camera" variant="secondary" capture onFile={onMedicine} disabled={!online} />
            </div>
          )}
        </div>
        {onDemo && (
          <div className="mt-6 rounded-xl border-2 border-line bg-surface p-4" data-testid="demo-row">
            <p className="text-base text-ink-muted">{ui.tryDemoHint}</p>
            <div className="mt-3">
              <Button variant="secondary" onClick={onDemo}>
                {ui.tryDemo}
              </Button>
            </div>
          </div>
        )}
        <div className="mt-6">
          <DraftBadge />
        </div>
        <p className="mt-4 text-base text-ink-muted">{safety.privacyLine}</p>
        <div className="mt-4">
          <Button variant="quiet" onClick={onChangeProfile}>
            {ui.changeProfile}
          </Button>
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

export function ReadingScreen({ onLanguage, onAbout, online, onCancel }: Common & { onCancel: () => void }) {
  const { ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col items-center justify-center gap-5 text-center" role="status" aria-live="polite" aria-busy="true">
        <div className="diraa-spinner" aria-hidden="true" />
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          {ui.readingTitle}
        </h1>
        <p className="text-base text-ink-muted">{ui.readingHint}</p>
        <div className="w-full max-w-xs">
          <Button variant="secondary" onClick={onCancel}>
            {ui.cancel}
          </Button>
        </div>
      </main>
    </Screen>
  );
}

/** Shown when the engine returns Retake or the photo was not legible: no result, no guess. */
export function RetakeScreen({ onLanguage, onAbout, online, onFile, onDemo }: Common & { onFile: (f: File) => void; onDemo: (() => void) | null }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col" data-testid="retake">
        <div className="rounded-2xl border-2 border-clear-edge bg-clear-bg p-5 text-clear-ink">
          <div className="flex items-center gap-3">
            <Icon name="retake" className="text-5xl text-clear-edge" />
            <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
              {safety.retakeHeadline}
            </h1>
          </div>
          <p className="mt-3 text-lg font-semibold">{safety.retakeBody}</p>
          <ul className="mt-3 list-disc ps-6 text-base">
            {safety.retakeTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex flex-col gap-3">
          <FileButton label={ui.retakePhoto} icon="camera" capture onFile={onFile} disabled={!online} />
          <FileButton label={ui.uploadDifferent} icon="upload" variant="secondary" onFile={onFile} disabled={!online} />
          {onDemo && (
            <Button variant="secondary" onClick={onDemo}>
              {ui.useDemoInstead}
            </Button>
          )}
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

const errorText = (ui: ReturnType<typeof useI18n>['ui'], kind: ReadFailure) =>
  kind === 'rate_limited' ? ui.errorRateLimited : kind === 'too_large' ? ui.errorTooLarge : kind === 'bad_type' ? ui.errorBadType : kind === 'config' ? ui.errorConfig : ui.errorBody;

export function ErrorScreen({ onLanguage, onAbout, online, kind, onRetry, onNew, onDemo }: Common & { kind: ReadFailure; onRetry: (() => void) | null; onNew: () => void; onDemo: (() => void) | null }) {
  const { ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col" data-testid="error">
        <div className="rounded-2xl border-2 border-clear-edge bg-clear-bg p-5 text-clear-ink">
          <div className="flex items-center gap-3">
            <Icon name="error" className="text-5xl text-clear-edge" />
            <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
              {ui.errorHeadline}
            </h1>
          </div>
          <p className="mt-3 text-lg" data-testid="error-body">
            {errorText(ui, kind)}
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3">
          {onRetry && (
            <Button icon="retake" onClick={onRetry} disabled={!online}>
              {ui.tryAgain}
            </Button>
          )}
          <Button variant="secondary" icon="camera" onClick={onNew}>
            {ui.scanAnother}
          </Button>
          {onDemo && (
            <Button variant="secondary" onClick={onDemo}>
              {ui.useDemoInstead}
            </Button>
          )}
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

/** Saved examples: they use the same engine as a real scan and need no network. */
export function DemoScreen({ onLanguage, onAbout, online, count, onPick, onBack }: Common & { count: number; onPick: (index: number) => void; onBack: () => void }) {
  const { ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col" data-testid="demo-list">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none">
          {ui.demoTitle}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{ui.demoIntro}</p>
        <div className="mt-5 flex flex-col gap-3">
          {Array.from({ length: count }, (_, i) => (
            <Button key={i} variant="secondary" onClick={() => onPick(i)}>
              {`${ui.demoProduct} ${i + 1}`}
            </Button>
          ))}
        </div>
        <div className="mt-6">
          <Button variant="quiet" onClick={onBack}>
            {ui.back}
          </Button>
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

/** "How this works and its limits": reachable from every screen. Text lives in safetyStrings. */
export function AboutScreen({ onLanguage, onAbout, online, onBack }: Common & { onBack: () => void }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col" data-testid="about">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none">
          {safety.aboutTitle}
        </h1>
        <ul className="mt-4 list-disc space-y-3 ps-6 text-lg">
          {safety.aboutPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="mt-6">
          <DraftBadge />
        </div>
        <div className="mt-6">
          <Button onClick={onBack}>{ui.back}</Button>
        </div>
        <Footer />
      </main>
    </Screen>
  );
}
/** PRD requirement: show what was read from the medicine pack and ask the user to confirm before matching. */
export function MedicineConfirmScreen({ onLanguage, onAbout, online, text, onConfirm, onFile, onBack }: Common & { text: string; onConfirm: () => void; onFile: (f: File) => void; onBack: () => void }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} onAbout={onAbout} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col" data-testid="medicine-confirm">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none">
          {ui.medicineConfirmTitle}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{ui.medicineConfirmBody}</p>
        {/* Plain text only: it is data, never HTML. */}
        <p dir="auto" data-testid="medicine-read-text" className="mt-4 whitespace-pre-wrap break-words rounded-xl border-2 border-line bg-surface p-4 text-lg">
          {text}
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Button onClick={onConfirm}>{ui.medicineConfirmYes}</Button>
          <FileButton label={ui.retakePhoto} icon="camera" variant="secondary" capture onFile={onFile} disabled={!online} />
          <Button variant="quiet" onClick={onBack}>
            {ui.back}
          </Button>
        </div>
        <p className="mt-4 text-base text-ink-muted">{safety.medicalNote}</p>
        <Footer />
      </main>
    </Screen>
  );
}