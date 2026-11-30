// @vitest-environment jsdom
// Demo examples (Plan B), the About screen, and the "Use a demo example instead" offers.
// The fixture texts below are TEST FIXTURES, not the real demo data (that is generated from photos).
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { combineReads } from '../engine/doubleRead';
import { findForbiddenWord } from '../engine/safetyWords';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import App, { type Services } from './App';
import { bundledDemo, DemoFileSchema, type DemoExample } from './lib/demo';
import { PROFILE_KEY } from './lib/profile';
import type { ReadOutcome } from './lib/readLabelClient';
import { bundledMedicineRules, bundledRules, g6pdRules } from './lib/rules';
import demoJson from '../../data/demo-results.json';

const EN = 'Ingredients: sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, salt';
const FIXTURES: DemoExample[] = [
  { id: 'f1', photo: 'f1.jpg', text: `${EN}, fava flour`, engine_outcome: 'alert' },
  { id: 'f2', photo: 'f2.jpg', text: `${EN}, legume flour`, engine_outcome: 'uncertain' },
  // Nothing found carries its saved second read (it must agree with the first).
  { id: 'f3', photo: 'f3.jpg', text: EN, verify_text: 'ingredients sugar cocoa butter skimmed milk powder emulsifier vanilla extract salt', engine_outcome: 'nothing_found' },
];

const ok = (text: string, legible = true): ReadOutcome => ({ ok: true, text, legible });
function services(read: (b: Blob, s: AbortSignal) => Promise<ReadOutcome>, demo: DemoExample[] = FIXTURES): Services {
  return { downscale: async (f) => new Blob([await f.arrayBuffer()], { type: 'image/jpeg' }), readLabel: vi.fn(read), rules: bundledRules, medicineRules: bundledMedicineRules, demo };
}
const photo = () => new File([new Uint8Array([0xff, 0xd8, 0xff])], 'label.jpg', { type: 'image/jpeg' });
const pick = () => fireEvent.change(document.querySelectorAll<HTMLInputElement>('input[type=file]')[1], { target: { files: [photo()] } });
const profile = (lang: 'en' | 'ar') => window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: lang, created_at: 'x' }));
const setOnline = (v: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { value: v, configurable: true });
  act(() => {
    window.dispatchEvent(new Event(v ? 'online' : 'offline'));
  });
};

beforeEach(() => {
  window.localStorage.clear();
  Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

for (const lang of ['en', 'ar'] as const) {
  const ui = uiStrings[lang];
  const s = safetyStrings[lang];

  describe(`demo examples (${lang})`, () => {
    it('Scan shows a clearly labelled demo row; it opens a list of the saved examples', () => {
      profile(lang);
      render(<App services={services(async () => ok(EN))} />);
      expect(screen.getByTestId('demo-row').textContent).toContain(ui.tryDemo);
      fireEvent.click(screen.getByText(ui.tryDemo));
      expect(screen.getByTestId('demo-list')).toBeTruthy();
      for (let i = 1; i <= 3; i++) expect(screen.getByText(`${ui.demoProduct} ${i}`)).toBeTruthy();
    });

    it('each example runs the same engine: Alert, Uncertain, Nothing found; the demo tag is always shown', () => {
      profile(lang);
      const expected = ['alert', 'uncertain', 'nothing_found'];
      FIXTURES.forEach((ex, i) => {
        // what the engine says, independent of the UI
        expect(combineReads({ text: ex.text, legible: true }, ex.verify_text ? { text: ex.verify_text, legible: true } : undefined, g6pdRules).outcome).toBe(expected[i]);
        const r = render(<App services={services(async () => ok(EN))} />);
        fireEvent.click(screen.getByText(ui.tryDemo));
        fireEvent.click(screen.getByText(`${ui.demoProduct} ${i + 1}`));
        expect(screen.getByTestId(`result-${expected[i]}`)).toBeTruthy();
        expect(screen.getByTestId('demo-tag').textContent).toBe(s.demoTag);
        expect(screen.getByTestId('draft-badge')).toBeTruthy();
        expect(screen.getByTestId('check-doctor')).toBeTruthy();
        expect(findForbiddenWord(document.body.innerHTML)).toBeNull();
        r.unmount();
      });
    });

    it('works with fetch mocked to fail and the browser offline: no network call is made', async () => {
      profile(lang);
      const fetchMock = vi.fn(() => Promise.reject(new TypeError('network down')));
      vi.stubGlobal('fetch', fetchMock);
      const svc = services(async () => ok(EN));
      render(<App services={svc} />);
      setOnline(false);
      expect(screen.getByTestId('offline-banner')).toBeTruthy();
      fireEvent.click(screen.getByText(ui.tryDemo)); // demo stays usable while scanning is disabled
      fireEvent.click(screen.getByText(`${ui.demoProduct} 1`));
      expect(screen.getByTestId('result-alert')).toBeTruthy();
      expect(screen.getByTestId('demo-tag')).toBeTruthy();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(svc.readLabel).not.toHaveBeenCalled();
    });

    it('a live scan has NO demo tag', async () => {
      profile(lang);
      render(<App services={services(async () => ok(`${EN}, fava`))} />);
      pick();
      await waitFor(() => expect(screen.getByTestId('result-alert')).toBeTruthy());
      expect(screen.queryByTestId('demo-tag')).toBeNull();
    });

    it('Error screen offers "Use a demo example instead" and it leads to the list and a result', async () => {
      profile(lang);
      render(<App services={services(async () => ({ ok: false, kind: 'network' }))} />);
      pick();
      await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
      fireEvent.click(screen.getByText(ui.useDemoInstead));
      fireEvent.click(screen.getByText(`${ui.demoProduct} 3`));
      expect(screen.getByTestId('result-nothing_found')).toBeTruthy();
      expect(screen.getByTestId('demo-tag').textContent).toBe(s.demoTag);
    });

    it('Retake screen offers the same', async () => {
      profile(lang);
      render(<App services={services(async () => ok('', false))} />);
      pick();
      await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
      fireEvent.click(screen.getByText(ui.useDemoInstead));
      expect(screen.getByTestId('demo-list')).toBeTruthy();
    });

    it('Back from the list returns to Scan; "Scan another" from a demo result returns to Scan', () => {
      profile(lang);
      render(<App services={services(async () => ok(EN))} />);
      fireEvent.click(screen.getByText(ui.tryDemo));
      fireEvent.click(screen.getByText(ui.back));
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(ui.scanTitle);
      fireEvent.click(screen.getByText(ui.tryDemo));
      fireEvent.click(screen.getByText(`${ui.demoProduct} 1`));
      fireEvent.click(screen.getByText(ui.scanAnother));
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(ui.scanTitle);
    });
  });
}

describe('demo tag wording (the demo photos are generated sample labels, not real products)', () => {
  it('says "sample label" in English and Arabic', () => {
    expect(safetyStrings.en.demoTag).toBe('Demo example (saved result, sample label)');
    expect(safetyStrings.ar.demoTag).toBe('مثال توضيحي (نتيجة محفوظة، ملصق تجريبي)');
  });
  it('every saved demo result in the real data shows that tag', () => {
    for (const [i] of bundledDemo.entries()) {
      profile('en');
      const r = render(<App services={{ ...services(async () => ok(EN)), demo: bundledDemo }} />);
      fireEvent.click(screen.getByText(uiStrings.en.tryDemo));
      fireEvent.click(screen.getByText(`${uiStrings.en.demoProduct} ${i + 1}`));
      expect(screen.getByTestId('demo-tag').textContent).toBe('Demo example (saved result, sample label)');
      r.unmount();
    }
  });
});

describe('no demo examples saved yet', () => {
  it('the demo row and the demo offers are hidden (nothing is invented)', async () => {
    profile('en');
    render(<App services={services(async () => ({ ok: false, kind: 'network' }), [])} />);
    expect(screen.queryByTestId('demo-row')).toBeNull();
    pick();
    await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
    expect(screen.queryByText(uiStrings.en.useDemoInstead)).toBeNull();
  });
});

describe('generated demo data (data/demo-results.json)', () => {
  const parsed = DemoFileSchema.parse(demoJson);
  it('the file is valid', () => expect(DemoFileSchema.safeParse(demoJson).success).toBe(true));
  const generated = parsed.examples.length > 0;
  // Skipped until the three photos exist and `npm run build:demo` has been run.
  it.skipIf(!generated)('has exactly one Alert, one Uncertain and one Nothing found', () => {
    expect(bundledDemo.map((e) => e.engine_outcome).sort()).toEqual(['alert', 'nothing_found', 'uncertain']);
  });
  it.skipIf(!generated)('the engine reproduces every saved outcome from the saved text', () => {
    for (const ex of bundledDemo) {
      const verify = ex.verify_text ? { text: ex.verify_text, legible: true } : undefined;
      expect(combineReads({ text: ex.text, legible: true }, verify, g6pdRules).outcome, ex.id).toBe(ex.engine_outcome);
    }
  });
  it.skipIf(!generated)('the Nothing found example carries a saved second read that agrees with the first', () => {
    const nothing = bundledDemo.find((e) => e.engine_outcome === 'nothing_found')!;
    expect(nothing.verify_text, 'Nothing found needs a saved second read: run npm run build:demo').toBeTruthy();
  });
  it.skipIf(!generated)('saved texts are real reads (non-empty, from a named photo)', () => {
    for (const ex of bundledDemo) {
      expect(ex.text.trim().length).toBeGreaterThan(15);
      expect(ex.photo).toMatch(/\.(jpe?g|png|webp)$/);
    }
  });
});

describe('About screen: how this works and its limits', () => {
  for (const lang of ['en', 'ar'] as const) {
    const ui = uiStrings[lang];
    const s = safetyStrings[lang];
    it(`reachable from Welcome, Scan, Reading, Demo list, Retake, Error and Result; Back returns (${lang})`, async () => {
      const open = () => fireEvent.click(screen.getByRole('button', { name: s.aboutTitle }));
      const check = (heading: string) => {
        open();
        expect(screen.getByTestId('about')).toBeTruthy();
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(s.aboutTitle);
        for (const p of s.aboutPoints) expect(screen.getByText(p)).toBeTruthy();
        expect(screen.getByTestId('draft-badge').textContent).toBe(s.draftBadge);
        expect(findForbiddenWord(document.body.innerHTML)).toBeNull();
        fireEvent.click(screen.getByText(ui.back));
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(heading);
      };
      // Welcome
      let r = render(<App services={services(async () => ok(EN))} />);
      document.documentElement.lang = lang;
      if (lang === 'ar') fireEvent.click(screen.getByRole('button', { name: /Language/ }));
      check(ui.welcomeTitle);
      fireEvent.click(screen.getByText(ui.continue));
      check(ui.scanTitle); // Scan
      fireEvent.click(screen.getByText(ui.tryDemo));
      check(ui.demoTitle); // Demo list
      fireEvent.click(screen.getByText(`${ui.demoProduct} 1`));
      open(); // Result
      expect(screen.getByTestId('about')).toBeTruthy();
      fireEvent.click(screen.getByText(ui.back));
      expect(screen.getByTestId('result-alert')).toBeTruthy();
      r.unmount();
      // Reading, Retake, Error
      profile(lang);
      r = render(<App services={services(() => new Promise<ReadOutcome>(() => {}))} />);
      pick();
      check(ui.readingTitle);
      r.unmount();
      r = render(<App services={services(async () => ok('', false))} />);
      pick();
      await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
      check(s.retakeHeadline);
      r.unmount();
      r = render(<App services={services(async () => ({ ok: false, kind: 'network' }))} />);
      pick();
      await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
      check(ui.errorHeadline);
    });

    it(`says the AI only reads, rules decide, rules are drafts, not a guarantee, check with a doctor (${lang})`, () => {
      expect(s.aboutPoints).toHaveLength(5);
      const all = s.aboutPoints.join(' ');
      expect(all).toContain(lang === 'en' ? 'only reads' : 'يقرأ فقط');
      expect(all).toContain(lang === 'en' ? 'Fixed rules decide' : 'قواعد ثابتة');
      expect(all).toContain(lang === 'en' ? 'drafts, pending specialist review' : 'بانتظار مراجعة المختصين');
      expect(all).toContain(lang === 'en' ? 'not a guarantee' : 'ليست ضمانًا');
      expect(all).toContain(s.checkDoctor);
    });
  }

  it('a scan that finishes while About is open waits behind it (About is not replaced)', async () => {
    profile('en');
    let finish!: (o: ReadOutcome) => void;
    render(<App services={services(() => new Promise<ReadOutcome>((r) => (finish = r)))} />);
    pick();
    await waitFor(() => expect(finish).toBeTypeOf('function'));
    fireEvent.click(screen.getByRole('button', { name: safetyStrings.en.aboutTitle }));
    await act(async () => finish(ok(`${EN}, fava`)));
    expect(screen.getByTestId('about')).toBeTruthy();
    fireEvent.click(screen.getByText(uiStrings.en.back));
    expect(screen.getByTestId('result-alert')).toBeTruthy();
  });
});
