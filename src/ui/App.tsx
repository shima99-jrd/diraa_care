// App shell: profile, language, and the scan flow
//   Welcome -> Scan -> Reading -> Result | Retake | Error      (+ Demo list, About)
// The photo is downscaled in the browser, sent ONLY to /api/read-label, and never stored. The returned text is
// matched against the bundled rules IN THE BROWSER. The profile never leaves the device.
// Demo examples (Plan B) use the same engine on saved text and need no network.
import { useCallback, useEffect, useRef, useState } from 'react';
import { combineReads } from '../engine/doubleRead';
import type { MatchResult } from '../engine/match';
import type { Rule } from '../engine/schema';
import type { Lang } from '../i18n/safetyStrings';
import { ResultPanel } from './components/ResultPanel';
import { Screen, Header, Footer, OfflineBanner } from './components/common';
import { I18nProvider, dirOf } from './i18n';
import { bundledDemo, type DemoExample } from './lib/demo';
import { downscaleImage } from './lib/image';
import { defaultLanguage, loadProfile, newProfile, saveProfile, type Profile } from './lib/profile';
import { readLabelRequest, type ReadFailure, type ReadOutcome } from './lib/readLabelClient';
import { buildResultView } from './lib/resultView';
import { bundledRules } from './lib/rules';
import { AboutScreen, DemoScreen, ErrorScreen, ReadingScreen, RetakeScreen, ScanScreen, WelcomeScreen } from './screens/screens';
import { useOnline } from './useOnline';

export interface Services {
  downscale: (file: File) => Promise<Blob>;
  readLabel: (blob: Blob, signal: AbortSignal) => Promise<ReadOutcome>;
  rules: Rule[];
  demo: DemoExample[];
}
const defaultServices: Services = { downscale: downscaleImage, readLabel: (b, s) => readLabelRequest(b, s), rules: bundledRules, demo: bundledDemo };

type MainView =
  | { name: 'welcome' }
  | { name: 'scan' }
  | { name: 'reading' }
  | { name: 'demo' }
  | { name: 'result'; match: MatchResult; text: string; demo: boolean }
  | { name: 'retake' }
  | { name: 'error'; kind: ReadFailure };
type View = MainView | { name: 'about'; back: MainView };

export default function App({ services = {} }: { services?: Partial<Services> }) {
  const svc: Services = { ...defaultServices, ...services };
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [lang, setLang] = useState<Lang>(() => profile?.ui_language ?? defaultLanguage());
  const [view, setView] = useState<View>(() => (profile ? { name: 'scan' } : { name: 'welcome' }));
  const online = useOnline();
  const abort = useRef<AbortController | null>(null);
  const lastBlob = useRef<Blob | null>(null); // kept in memory only so "Try again" works; never stored

  /** Show a screen. If the user is reading About meanwhile (a scan finishing in the background),
   *  the new screen waits behind it instead of replacing it. */
  const show = useCallback((next: MainView) => setView((v) => (v.name === 'about' ? { name: 'about', back: next } : next)), []);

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
      show({ name: 'reading' });
      let out: ReadOutcome;
      try {
        out = await svc.readLabel(blob, controller.signal);
      } catch {
        if (controller.signal.aborted) return; // cancelled by the user
        out = { ok: false, kind: 'network' };
      }
      if (controller.signal.aborted) return;
      if (!out.ok) return show({ name: 'error', kind: out.kind });
      // The rules decide. Not legible, or the engine says Retake: no result, no guess.
      // Nothing found is shown only when a second read agrees (double read, see src/engine/doubleRead.ts);
      // a missing or failed second read is Retake.
      const match = combineReads({ text: out.text, legible: out.legible }, out.verify, svc.rules);
      lastBlob.current = null;
      show(match.outcome === 'retake' ? { name: 'retake' } : { name: 'result', match, text: out.text, demo: false });
    },
    [svc.readLabel, svc.rules, show],
  );

  const handleFile = useCallback(
    async (file: File) => {
      lastBlob.current = null;
      const controller = new AbortController();
      abort.current = controller;
      show({ name: 'reading' });
      let blob: Blob;
      try {
        blob = await svc.downscale(file);
      } catch {
        if (controller.signal.aborted) return;
        return show({ name: 'error', kind: 'bad_type' });
      }
      if (controller.signal.aborted) return; // cancelled while resizing
      await runBlob(blob, controller);
    },
    [svc.downscale, runBlob, show],
  );

  const cancel = () => {
    abort.current?.abort();
    lastBlob.current = null;
    show({ name: 'scan' });
  };
  const toScan = () => {
    lastBlob.current = null;
    show({ name: 'scan' });
  };

  /** Open a saved example: same engine, no network. */
  const openDemo = (index: number) => {
    const ex = svc.demo[index];
    if (!ex) return;
    lastBlob.current = null;
    // Saved examples follow the same rule: a Nothing found example carries its saved second read.
    const match = combineReads({ text: ex.text, legible: true }, ex.verify_text ? { text: ex.verify_text, legible: true } : undefined, svc.rules);
    show(match.outcome === 'retake' ? { name: 'retake' } : { name: 'result', match, text: ex.text, demo: true });
  };
  const hasDemo = svc.demo.length > 0;
  const toDemo = hasDemo ? () => show({ name: 'demo' }) : null;

  const openAbout = () => setView((v) => (v.name === 'about' ? v : { name: 'about', back: v }));
  const common = { onLanguage: changeLanguage, onAbout: openAbout, online };

  const renderMain = (v: MainView) => {
    switch (v.name) {
      case 'welcome':
        return (
          <WelcomeScreen
            {...common}
            onContinue={() => {
              const p = newProfile(lang);
              setProfile(p);
              saveProfile(p); // saved on this device only; failure is ignored (the app keeps working)
              show({ name: 'scan' });
            }}
          />
        );
      case 'scan':
        return <ScanScreen {...common} onFile={handleFile} onChangeProfile={() => show({ name: 'welcome' })} onDemo={toDemo} />;
      case 'reading':
        return <ReadingScreen {...common} onCancel={cancel} />;
      case 'demo':
        return <DemoScreen {...common} count={svc.demo.length} onPick={openDemo} onBack={toScan} />;
      case 'retake':
        return <RetakeScreen {...common} onFile={handleFile} onDemo={toDemo} />;
      case 'error':
        return <ErrorScreen {...common} kind={v.kind} onRetry={lastBlob.current ? () => runBlob(lastBlob.current as Blob) : null} onNew={toScan} onDemo={toDemo} />;
      case 'result': {
        const rv = buildResultView(v.match, svc.rules, lang);
        return (
          <Screen>
            <Header onLanguage={changeLanguage} onAbout={openAbout} />
            {!online && <OfflineBanner />}
            <main className="flex-1">
              {rv && <ResultPanel view={rv} readText={v.text} onScanAnother={toScan} demo={v.demo} />}
              <Footer />
            </main>
          </Screen>
        );
      }
    }
  };

  const screen = view.name === 'about' ? <AboutScreen {...common} onBack={() => setView(view.back)} /> : renderMain(view);
  return <I18nProvider lang={lang}>{screen}</I18nProvider>;
}
