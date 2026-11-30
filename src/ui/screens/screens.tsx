// Welcome, Scan, Reading, Retake and Error screens.
import { useState } from 'react';
import { Button, DraftBadge, FileButton, Footer, Header, OfflineBanner, Screen, useFocusOnMount } from '../components/common';
import { Icon } from '../components/Icon';
import { useI18n } from '../i18n';
import type { ReadFailure } from '../lib/readLabelClient';
import type { Lang } from '../../i18n/safetyStrings';

type Common = { onLanguage: (l: Lang) => void; online: boolean };

export function WelcomeScreen({ onLanguage, online, onContinue }: Common & { onContinue: () => void }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const [choice] = useState<'g6pd'>('g6pd'); // allergies and medicines come later
  return (
    <Screen>
      <Header onLanguage={onLanguage} />
      {!online && <OfflineBanner />}
      <main className="flex flex-1 flex-col">
        <p className="text-base text-ink-muted">{ui.tagline}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-4 text-3xl font-semibold outline-none">
          {ui.welcomeTitle}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{ui.welcomeBody}</p>

        <fieldset className="mt-5 flex flex-col gap-3">
          <legend className="sr-only">{ui.profileLegend}</legend>
          <label data-touch="" className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border-4 border-accent bg-surface p-4">
            <input type="radio" name="profile" value="g6pd" checked={choice === 'g6pd'} readOnly className="mt-1.5 size-5 accent-accent" />
            <span>
              <span className="block text-lg font-semibold">{ui.profileG6pd}</span>
              <span className="block text-base text-ink-muted">{ui.profileG6pdHint}</span>
            </span>
          </label>
          {[ui.profileAllergies, ui.profileMedicines].map((name) => (
            <label key={name} data-touch="" aria-disabled="true" className="flex min-h-12 items-center justify-between gap-3 rounded-xl border-2 border-line bg-surface p-4 text-ink-muted">
              <span className="flex items-center gap-3">
                <input type="radio" name="profile" disabled className="size-5" />
                <span className="text-lg font-semibold">{name}</span>
              </span>
              <span className="text-sm font-semibold">{ui.comingLater}</span>
            </label>
          ))}
        </fieldset>

        <p className="mt-5 text-base">{safety.privacyLine}</p>
        <div className="mt-6">
          <Button onClick={onContinue}>{ui.continue}</Button>
        </div>
        <div className="mt-5">
          <DraftBadge />
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

export function ScanScreen({ onLanguage, online, onFile, onChangeProfile }: Common & { onFile: (f: File) => void; onChangeProfile: () => void }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} />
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

export function ReadingScreen({ onLanguage, online, onCancel }: Common & { onCancel: () => void }) {
  const { ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} />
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
export function RetakeScreen({ onLanguage, online, onFile }: Common & { onFile: (f: File) => void }) {
  const { ui, safety } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} />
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
        </div>
        <Footer />
      </main>
    </Screen>
  );
}

const errorText = (ui: ReturnType<typeof useI18n>['ui'], kind: ReadFailure) =>
  kind === 'rate_limited' ? ui.errorRateLimited : kind === 'too_large' ? ui.errorTooLarge : kind === 'bad_type' ? ui.errorBadType : kind === 'config' ? ui.errorConfig : ui.errorBody;

export function ErrorScreen({ onLanguage, online, kind, onRetry, onNew }: Common & { kind: ReadFailure; onRetry: (() => void) | null; onNew: () => void }) {
  const { ui } = useI18n();
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <Screen>
      <Header onLanguage={onLanguage} />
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
        </div>
        <Footer />
      </main>
    </Screen>
  );
}
