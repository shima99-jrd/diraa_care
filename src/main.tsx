// Self-hosted fonts (no third-party requests): IBM Plex Sans for Latin, IBM Plex Sans Arabic for Arabic.
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import './ui/styles.css';
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

const root = createRoot(document.getElementById('root')!);
const show = (Page: ComponentType) =>
  root.render(
    <StrictMode>
      <Page />
    </StrictMode>,
  );

// /showcase is a separate, lazily loaded page (an Arabic showcase with saved results and no network calls).
// The two pages are loaded separately, so the showcase never loads the main app's reading code, and the main app is untouched.
if (/^\/showcase\/?$/.test(window.location.pathname)) void import('./showcase/Showcase').then((m) => show(m.default));
// /prototype: an interactive Arabic prototype (hash routes). Also lazily loaded; makes no network call.
else if (/^\/prototype\/?$/.test(window.location.pathname)) void import('./prototype/Prototype').then((m) => show(m.default));
else void import('./ui/App').then((m) => show(m.default as ComponentType));