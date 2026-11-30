// App shell: profile, language, and the scan flow
//   Welcome -> Scan -> Reading -> Result | Retake | Error
// The photo is downscaled in the browser, sent ONLY to /api/read-label, and never stored. The returned text is
// matched against the bundled rules IN THE BROWSER. The profile never leaves the device.
import { useCallback, useEffect, useRef, useState } from 'react';
import { matchIngredients, type MatchResult } from '../engine/match';
import type { Rule } from '../engine/schema';
import type { Lang } from '../i18n/safetyStrings';
import { ResultPanel } from './components/ResultPanel';
import { Screen, Header, Footer, OfflineBanner } from './components/common';
import { I18nProvider, dirOf } from './i18n';
import { downscaleImage } from './lib/image';
import { defaultLanguage, loadProfile, newProfile, saveProfile, type Profile } from './lib/profile';
import { readLabelRequest, type ReadFailure, type ReadOutcome } from './lib/readLabelClient';
import { buildResultView } from './lib/resultView';
import { bundledRules } from './lib/rules';
import { ErrorScreen, ReadingScreen, RetakeScreen, ScanScreen, WelcomeScreen } from './screens/screens';
import { useOnline } from './useOnline';

export interface Services {
  downscale: (file: File) => Promise<Blob>;
  readLabel: (blob: Blob, signal: AbortSignal) => Promise<ReadOutcome>;
  rules: Rule[];
}
const defaultServices: Services = { downscale: downscaleImage, readLabel: (b, s) => readLabelRequest(b, s), rules: bundledRules };

type View =
  | { name: 'welcome' }
  | { name: 'scan' }
  | { name: 'reading' }
  | { name: 'result'; match: MatchResult; text: string }
  | { name: 'retake' }
  | { name: 'error'; kind: ReadFailure };

export default function App({ services = {} }: { services?: Partial<Services> }) {
  const svc: Services = { ...defaultServices, ...services };
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [lang, setLang] = useState<Lang>(() => profile?.ui_language ?? defaultLanguage());
  const [view, setView] = useState<View>(() => (profile ? { name: 'scan' } : { name: 'welcome' }));
  const online = useOnline();
  const abort = useRef<AbortController | null>(null);
  const lastBlob = useRef<Blob | null>(null); // kept in memory only so "Try again" works; never stored

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
  }, [lang]);

  const changeLanguage = (l: Lang) => {
    setLang(l);
    if (profile) {
      const next = { ...profile, ui_language: l };
      setProfile(next);
      saveProfile(next);
    }
  };

  /** Send one downscaled photo to the API and show the outcome. `controller` is shared with the downscale
   *  step, so Cancel works at any point (resizing or waiting for the server). */
  const runBlob = useCallback(
    async (blob: Blob, controller: AbortController = new AbortController()) => {
      lastBlob.current = blob;
      abort.current = controller;
      setView({ name: 'reading' });
      let out: ReadOutcome;
      try {
        out = await svc.readLabel(blob, controller.signal);
      } catch {
        if (controller.signal.aborted) return; // cancelled by the user
        out = { ok: false, kind: 'network' };
      }
      if (controller.signal.aborted) return;
      if (!out.ok) return setView({ name: 'error', kind: out.kind });
      // The rules decide. Not legible, or the engine says Retake: no result, no guess.
      const match = matchIngredients(out.text, svc.rules, { legible: out.legible });
      lastBlob.current = null;
      setView(match.outcome === 'retake' ? { name: 'retake' } : { name: 'result', match, text: out.text });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [svc.readLabel, svc.rules],
  );

  const handleFile = useCallback(
    async (file: File) => {
      lastBlob.current = null;
      const controller = new AbortController();
      abort.current = controller;
      setView({ name: 'reading' });
      let blob: Blob;
      try {
        blob = await svc.downscale(file);
      } catch {
        if (controller.signal.aborted) return;
        return setView({ name: 'error', kind: 'bad_type' });
      }
      if (controller.signal.aborted) return; // cancelled while resizing
      await runBlob(blob, controller);
    },
    [svc.downscale, runBlob],
  );

  const cancel = () => {
    abort.current?.abort();
    lastBlob.current = null;
    setView({ name: 'scan' });
  };
  const toScan = () => {
    lastBlob.current = null;
    setView({ name: 'scan' });
  };

  const common = { onLanguage: changeLanguage, online };
  let screen;
  switch (view.name) {
    case 'welcome':
      screen = (
        <WelcomeScreen
          {...common}
          onContinue={() => {
            const p = newProfile(lang);
            setProfile(p);
            saveProfile(p); // saved on this device only; failure is ignored (the app keeps working)
            setView({ name: 'scan' });
          }}
        />
      );
      break;
    case 'scan':
      screen = <ScanScreen {...common} onFile={handleFile} onChangeProfile={() => setView({ name: 'welcome' })} />;
      break;
    case 'reading':
      screen = <ReadingScreen {...common} onCancel={cancel} />;
      break;
    case 'retake':
      screen = <RetakeScreen {...common} onFile={handleFile} />;
      break;
    case 'error':
      screen = <ErrorScreen {...common} kind={view.kind} onRetry={lastBlob.current ? () => runBlob(lastBlob.current as Blob) : null} onNew={toScan} />;
      break;
    case 'result': {
      const rv = buildResultView(view.match, svc.rules, lang);
      screen = (
        <Screen>
          <Header onLanguage={changeLanguage} />
          {!online && <OfflineBanner />}
          <main className="flex-1">
            {rv && <ResultPanel view={rv} readText={view.text} onScanAnother={toScan} />}
            <Footer />
          </main>
        </Screen>
      );
      break;
    }
  }
  return <I18nProvider lang={lang}>{screen}</I18nProvider>;
}
