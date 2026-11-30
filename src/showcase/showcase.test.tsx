// @vitest-environment jsdom
// /showcase: every screen, the safety rules, "nothing leaves the device", and "no network call".
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findForbiddenWord } from '../engine/safetyWords';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { bundledDemo } from '../ui/lib/demo';
import { FILE_KEY } from './file';
import { READING_MS } from './PhoneApp';
import Showcase from './Showcase';
import { sc, showcasePairs, STEP_IDS, stepAr } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const settle = () => act(() => void vi.advanceTimersByTime(READING_MS + 100));
const click = (el: HTMLElement) => fireEvent.click(el);
const phone = () => within(screen.getByRole('region', { name: sc.phoneLabel }));
const tab = (label: string) => within(screen.getByRole('navigation', { name: sc.tabsLabel })).getByText(label).closest('button')!;

/** Fill the registration form and save it. */
function register(opts: { g6pd?: 'deficiency' | 'none'; allergens?: string[] } = {}) {
  if (opts.g6pd) fireEvent.change(screen.getByLabelText(sc.fieldG6pd), { target: { value: opts.g6pd } });
  for (const a of opts.allergens ?? []) click(within(screen.getByTestId('sc-allergies')).getByText(ui.allergenNames[a]));
  click(screen.getByLabelText(s.showcase.consent));
  click(screen.getByText(sc.saveFile));
}

describe('first screen: medical file registration', () => {
  it('the app opens directly on the registration, with the simulation label and the demo badge', () => {
    render(<Showcase />);
    expect(screen.getByRole('heading', { level: 2, name: sc.regTitle })).toBeTruthy();
    expect(screen.getByTestId('sc-simulation').textContent).toBe('محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك');
    expect(screen.getByTestId('sc-badge').textContent).toBe('عرض تجريبي (محاكاة، نتائج محفوظة)');
  });
  it('has the fields: name (sample placeholder), age range, G6PD first, nine allergens, medicines, consent', () => {
    render(<Showcase />);
    expect((screen.getByLabelText(sc.fieldName) as HTMLInputElement).placeholder).toBe(sc.namePlaceholder);
    expect((screen.getByLabelText(sc.fieldName) as HTMLInputElement).value).toBe(''); // no real data pre-filled
    expect(screen.getByLabelText(sc.fieldAge)).toBeTruthy();
    const g6pd = screen.getByLabelText(sc.fieldG6pd) as HTMLSelectElement;
    expect([...g6pd.options].map((o) => o.textContent)).toEqual([sc.g6pdYes, sc.g6pdNo]); // G6PD first
    expect(within(screen.getByTestId('sc-allergies')).getAllByRole('checkbox')).toHaveLength(9);
    expect(screen.getByTestId('sc-meds')).toBeTruthy();
    expect(screen.getByLabelText(s.showcase.consent)).toBeTruthy();
  });
  it('saving needs consent; with consent it saves ONLY in localStorage, under one key, and goes to the next screen', () => {
    render(<Showcase />);
    click(screen.getByText(sc.saveFile));
    expect(screen.getByRole('alert').textContent).toBe(sc.consentNeeded);
    expect(window.localStorage.length).toBe(0);
    fireEvent.change(screen.getByLabelText(sc.fieldName), { target: { value: 'سارة' } });
    register({ allergens: ['milk', 'peanut'] });
    expect(window.localStorage.length).toBe(1);
    const saved = JSON.parse(window.localStorage.getItem(FILE_KEY)!);
    expect(saved).toMatchObject({ version: 1, name: 'سارة', g6pd: 'deficiency', allergens: ['milk', 'peanut'], consent: true });
    expect(window.sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
    expect(screen.getByTestId('sc-food-list')).toBeTruthy();
  });
  it('medicines can be added and removed, and are saved in the same local file', () => {
    render(<Showcase />);
    const meds = within(screen.getByTestId('sc-meds'));
    fireEvent.change(meds.getByPlaceholderText(sc.medPlaceholder), { target: { value: 'دواء تجريبي' } });
    click(meds.getByText(sc.medAdd));
    expect(meds.getByText('دواء تجريبي')).toBeTruthy();
    click(meds.getByText(sc.medAdd)); // empty input: nothing added
    register();
    expect(JSON.parse(window.localStorage.getItem(FILE_KEY)!).medicines).toEqual(['دواء تجريبي']);
  });
  it('a returning user with a saved file skips to screen 2 and can edit or clear the file from the tab bar', () => {
    render(<Showcase />);
    register({ allergens: ['soy'] });
    cleanup();
    render(<Showcase />);
    expect(screen.getByTestId('sc-food-list')).toBeTruthy();
    click(tab(sc.tabFile));
    expect(screen.getByText(sc.fileSummary)).toBeTruthy();
    expect(within(screen.getByTestId('sc-allergies')).getByLabelText(ui.allergenNames.soy)).toHaveProperty('checked', true);
    click(screen.getByText(sc.clearFile));
    expect(window.localStorage.getItem(FILE_KEY)).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: sc.regTitle })).toBeTruthy();
  });
  it('a corrupt saved file is ignored (the registration opens)', () => {
    window.localStorage.setItem(FILE_KEY, '{"version":1,"name":123}');
    render(<Showcase />);
    expect(screen.getByRole('heading', { level: 2, name: sc.regTitle })).toBeTruthy();
  });
});

describe('screen 2: scan a product (saved demo results, the same engine)', () => {
  const scan = (index: number | 'unclear') => {
    click(screen.getByText(index === 'unclear' ? sc.unreadable : `${ui.demoProduct} ${index + 1}`));
    expect(screen.getByTestId('sc-reading')).toBeTruthy();
    settle();
  };
  const outcomeIndex = (o: string) => bundledDemo.findIndex((d) => d.engine_outcome === o);

  it('G6PD file: the three saved products give Alert, Uncertain and Nothing found, as in the main app', () => {
    render(<Showcase />);
    register();
    scan(outcomeIndex('alert'));
    expect(screen.getByTestId('result-alert')).toBeTruthy();
    expect(screen.getByTestId('evidence')).toBeTruthy();
    expect(screen.getByTestId('source').querySelector('a')!.getAttribute('href')).toContain('medlineplus.gov');
    expect(screen.getByTestId('sc-saved-sample').textContent).toBe(s.showcase.savedSample);
    expect(screen.getByTestId('demo-tag').textContent).toBe(s.demoTag);
    expect(screen.getByTestId('draft-badge').textContent).toBe('قواعد مسودة، بانتظار مراجعة مختص');
    click(screen.getByText(ui.scanAnother));
    scan(outcomeIndex('uncertain'));
    expect(screen.getByTestId('result-uncertain')).toBeTruthy();
    click(screen.getByText(ui.scanAnother));
    scan(outcomeIndex('nothing_found'));
    expect(screen.getByTestId('result-nothing_found')).toBeTruthy();
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(s.notGuarantee);
  });
  it('only the conditions saved in the file are checked: a milk-only file ignores the G6PD (fava) product', () => {
    render(<Showcase />);
    register({ g6pd: 'none', allergens: ['milk'] });
    // the "nothing" product has two saved reads that agree and no milk: Nothing found, with the not-a-guarantee line
    scan(outcomeIndex('nothing_found'));
    expect(screen.getByTestId('result-nothing_found')).toBeTruthy();
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(s.notGuarantee);
    click(screen.getByText(ui.scanAnother));
    // the fava product has only ONE saved read, and fava is not checked for this file: Nothing found is never shown
    // from one read, so it is a Retake with the reason (the double-read rule)
    scan(outcomeIndex('alert'));
    expect(screen.queryByTestId('result-alert')).toBeNull();
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
    expect(screen.getByTestId('sc-no-second-read').textContent).toBe(sc.noSecondRead);
  });
  it('a wheat file checks wheat: every saved product lists wheat flour, so each gives an Alert from the EU Annex II rule', () => {
    render(<Showcase />);
    register({ g6pd: 'none', allergens: ['wheat'] });
    scan(0);
    expect(screen.getByTestId('result-alert')).toBeTruthy();
    expect(screen.getByTestId('source').textContent).toContain('1169/2011');
  });
  it('a file with no condition checks nothing and points to the medical file', () => {
    render(<Showcase />);
    register({ g6pd: 'none' });
    expect(screen.getByTestId('sc-no-conditions').textContent).toContain(sc.noConditions);
    expect(screen.queryByText(`${ui.demoProduct} 1`)).toBeNull();
    click(screen.getByText(sc.goFile));
    expect(screen.getByRole('heading', { level: 2, name: sc.regTitle })).toBeTruthy();
  });
  it('the unclear-photo example gives the Retake screen: no result, no guess', () => {
    render(<Showcase />);
    register();
    scan('unclear');
    expect(screen.getByTestId('sc-retake')).toBeTruthy();
    expect(screen.getByText(s.retakeHeadline)).toBeTruthy();
    expect(screen.queryByTestId('result-alert')).toBeNull();
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
  });
  it('without a saved file the demo still works with G6PD as the default, and says so', () => {
    render(<Showcase />);
    click(tab(sc.tabFood));
    expect(screen.getByTestId('sc-no-file').textContent).toBe(sc.noFileDefault);
    scan(outcomeIndex('alert'));
    expect(screen.getByTestId('result-alert')).toBeTruthy();
  });
});

describe('screen 3: scan a medicine (saved samples, the three allowed sentences)', () => {
  const run = (label: string) => {
    click(screen.getByText(label));
    settle();
    expect(screen.getByTestId('sc-med-confirm')).toBeTruthy(); // the user confirms what was read first
    click(screen.getByText(ui.medicineConfirmYes));
  };
  it('sample A: known concern, with source and evidence; sample B: could not match', () => {
    render(<Showcase />);
    register();
    click(tab(sc.tabMedicine));
    run(sc.medSampleA);
    expect(screen.getByTestId('headline').textContent).toBe('مصدر قلق معروف، اسأل الصيدلي أو الطبيب');
    expect(screen.getByTestId('source').textContent).toContain('CPIC');
    expect(screen.getByTestId('draft-badge')).toBeTruthy();
    click(screen.getByText(ui.scanAnother));
    run(sc.medSampleB);
    expect(screen.getByTestId('headline').textContent).toBe('لم نتمكن من مطابقة هذا الدواء مع قواعدنا. اسأل الصيدلي أو الطبيب.');
  });
  it('never says a medicine is OK, fine or allowed, and the shipped data cannot give "no concern"', () => {
    render(<Showcase />);
    register();
    click(tab(sc.tabMedicine));
    run(sc.medSampleB);
    const text = document.body.textContent ?? '';
    expect(findForbiddenWord(text)).toBeNull();
    expect(text).not.toMatch(/\b(ok|okay|fine|allowed)\b/i);
    expect(text).not.toContain(s.medicine.noConcernHeadline);
  });
  it('the unclear medicine photo example gives Retake', () => {
    render(<Showcase />);
    register();
    click(tab(sc.tabMedicine));
    click(screen.getByText(sc.medUnreadable));
    settle();
    expect(screen.getByTestId('sc-retake')).toBeTruthy();
  });
  it('a file without G6PD cannot start a medicine check', () => {
    render(<Showcase />);
    register({ g6pd: 'none', allergens: ['egg'] });
    click(tab(sc.tabMedicine));
    expect(screen.getByTestId('sc-med-no-g6pd').textContent).toContain(ui.medicineNoG6pd);
  });
});

describe('screens 4 and 5: results history and limits', () => {
  it('history is empty at first, then lists this session\'s results, each marked as a saved sample', () => {
    render(<Showcase />);
    register();
    click(tab(sc.tabResults));
    expect(screen.getByTestId('sc-history-empty').textContent).toBe(sc.histEmpty);
    click(tab(sc.tabFood));
    click(screen.getByText(`${ui.demoProduct} 1`));
    settle();
    click(tab(sc.tabMedicine));
    click(screen.getByText(sc.medSampleA));
    settle();
    click(screen.getByText(ui.medicineConfirmYes));
    click(tab(sc.tabResults));
    const items = screen.getAllByTestId('sc-history-item');
    expect(items).toHaveLength(2);
    for (const it of items) expect(it.textContent).toContain(s.showcase.savedSample);
    // session only: nothing about results is stored
    expect(window.localStorage.length).toBe(1);
  });
  it('the limits screen: draft rules, not a guarantee, not medical advice, ask a doctor, what is not built', () => {
    render(<Showcase />);
    register();
    click(phone().getByText(sc.limitsLink));
    const box = within(screen.getByTestId('sc-limits'));
    expect(box.getByText(s.notGuarantee)).toBeTruthy();
    expect(box.getByText(s.medicalNote)).toBeTruthy();
    expect(box.getAllByText(s.checkDoctor).length).toBeGreaterThan(0);
    expect(within(screen.getByTestId('sc-not-built')).getAllByRole('listitem')).toHaveLength(s.showcase.notBuilt.length);
    expect(screen.getByTestId('draft-badge').textContent).toBe(s.draftBadge);
  });
  it('the demo badge is on EVERY screen', () => {
    render(<Showcase />);
    const seen = new Set<string>();
    const check = (name: string) => {
      expect(screen.getByTestId('sc-badge').textContent, name).toBe(s.showcase.badge);
      seen.add(name);
    };
    check('file');
    register();
    check('food-list');
    click(screen.getByText(`${ui.demoProduct} 1`));
    check('reading');
    settle();
    check('result');
    click(tab(sc.tabMedicine));
    check('med-list');
    click(screen.getByText(sc.medSampleA));
    check('med-reading');
    settle();
    check('med-confirm');
    click(screen.getByText(ui.medicineConfirmYes));
    check('med-result');
    click(tab(sc.tabResults));
    check('history');
    click(phone().getByText(sc.limitsLink));
    check('limits');
    click(tab(sc.tabFood));
    click(screen.getByText(sc.unreadable));
    settle();
    check('retake');
    expect(seen.size).toBe(11);
  });
});

describe('the explanation page', () => {
  const desktop = () => vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));

  it('mobile: no frame logic, all eight steps stack below the app', () => {
    render(<Showcase />);
    expect(screen.getByTestId('sc-stack')).toBeTruthy();
    for (const id of STEP_IDS) expect(screen.getByTestId(`sc-step-${id}`)).toBeTruthy();
  });
  it('desktop: the panel shows the step of the screen in the phone and follows the app', () => {
    desktop();
    render(<Showcase />);
    const eyebrow = () => within(screen.getByTestId('sc-panel')).getByText(/^[٠-٩] •/).textContent;
    expect(eyebrow()).toBe(stepAr('file').eyebrow);
    register();
    expect(eyebrow()).toBe(stepAr('food').eyebrow);
    click(screen.getByText(`${ui.demoProduct} 1`));
    expect(eyebrow()).toBe(stepAr('how').eyebrow);
    settle();
    expect(eyebrow()).toBe(stepAr('result').eyebrow);
    click(screen.getByText(ui.scanAnother));
    const nothing = bundledDemo.findIndex((d) => d.engine_outcome === 'nothing_found');
    click(screen.getByText(`${ui.demoProduct} ${nothing + 1}`));
    settle();
    expect(eyebrow()).toBe(stepAr('double').eyebrow);
    click(tab(sc.tabMedicine));
    expect(eyebrow()).toBe(stepAr('medicine').eyebrow);
    click(tab(sc.tabResults));
    expect(eyebrow()).toBe(stepAr('history').eyebrow);
    click(phone().getByText(sc.limitsLink));
    expect(eyebrow()).toBe(stepAr('limits').eyebrow);
  });
  it('desktop: Next / Previous and the step chips move the phone to the matching screen', () => {
    desktop();
    render(<Showcase />);
    register();
    click(screen.getByText(sc.previous)); // from the food step back to the file step
    expect(screen.getByRole('heading', { level: 2, name: sc.regTitle })).toBeTruthy();
    click(screen.getByText(sc.next));
    expect(screen.getByTestId('sc-food-list')).toBeTruthy();
    click(within(screen.getByRole('navigation', { name: sc.stepsLabel })).getByText(stepAr('medicine').chip));
    expect(screen.getByTestId('sc-med-list')).toBeTruthy();
    click(within(screen.getByRole('navigation', { name: sc.stepsLabel })).getByText(stepAr('double').chip));
    expect(screen.getByTestId('result-nothing_found')).toBeTruthy();
    expect(screen.getByTestId('sc-count').textContent).toBe('٥ من ٨');
    expect((screen.getByText(sc.previous) as HTMLButtonElement).disabled).toBe(false);
  });
  it('covers what it is, how it works and the double read, in the owner\'s wording', () => {
    render(<Showcase />);
    const page = document.body.textContent ?? '';
    expect(page).toContain('الذكاء الاصطناعي يقرأ، والقواعد الموثقة تقرر');
    expect(page).toContain('لا يظهر «لا شيء ملحوظ» إلا إذا اتفقت قراءتان منفصلتان');
    expect(page).toContain(stepAr('how').title);
  });
  it('sets the page to Arabic and RTL, and restores it on unmount', () => {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    const { unmount } = render(<Showcase />);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    unmount();
    expect(document.documentElement.lang).toBe('en');
  });
});

describe('forbidden words and the safety lines', () => {
  const allArabic = (): string[] => {
    const out: string[] = Object.values(showcasePairs).map((p) => p[0]);
    const walk = (v: unknown) => (typeof v === 'string' ? out.push(v) : Array.isArray(v) ? v.forEach(walk) : v && typeof v === 'object' ? Object.values(v).forEach(walk) : undefined);
    walk(s.showcase);
    walk(s.medicine);
    walk(ui);
    return out;
  };
  it('no new Arabic string contains the word "safe" or any form of it', () => {
    const all = allArabic();
    expect(all.length).toBeGreaterThan(150);
    for (const str of all) expect(findForbiddenWord(str), str).toBeNull();
  });
  it('no English meaning does either', () => {
    for (const [, en] of Object.values(showcasePairs)) expect(findForbiddenWord(en), en).toBeNull();
  });
  it('every showcase string has Arabic text and an English meaning for the review sheet', () => {
    for (const [key, [ar, en]] of Object.entries(showcasePairs)) {
      expect(/[؀-ۿ]/.test(ar), key).toBe(true);
      expect(en.trim().length, key).toBeGreaterThan(0);
    }
  });
  it('the whole rendered page, on every step, contains no forbidden word', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }));
    render(<Showcase />);
    register();
    for (const id of STEP_IDS) {
      click(within(screen.getByRole('navigation', { name: sc.stepsLabel })).getByText(stepAr(id).chip));
      settle();
      expect(findForbiddenWord(document.body.textContent ?? ''), id).toBeNull();
    }
  });
});

describe('nothing leaves the device: no network call from the showcase', () => {
  it('a full run makes no fetch, XHR, beacon or WebSocket call', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('network is not allowed')));
    vi.stubGlobal('fetch', fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const beacon = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
    const ws = vi.fn();
    vi.stubGlobal('WebSocket', ws);
    render(<Showcase />);
    register({ allergens: ['milk'] });
    for (const i of [0, 1, 2]) {
      click(screen.getByText(`${ui.demoProduct} ${i + 1}`));
      settle();
      click(screen.getByText(ui.scanAnother));
    }
    click(screen.getByText(sc.unreadable));
    settle();
    click(tab(sc.tabMedicine));
    click(screen.getByText(sc.medSampleA));
    settle();
    click(screen.getByText(ui.medicineConfirmYes));
    click(tab(sc.tabResults));
    click(phone().getByText(sc.limitsLink));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    expect(ws).not.toHaveBeenCalled();
    expect(document.cookie).toBe('');
    expect(window.localStorage.length).toBe(1); // the medical file, nothing else
  });
  it('the showcase source has no network code and does not import the label-reading code or any key', () => {
    const dir = __dirname;
    const files = readdirSync(dir).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'));
    expect(files.length).toBeGreaterThanOrEqual(6);
    for (const f of files) {
      const src = readFileSync(join(dir, f), 'utf8');
      expect(src, f).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.share|document\.cookie|sessionStorage|indexedDB/);
      expect(src, f).not.toMatch(/readLabelClient|labelProvider|readLabelHandler|src\/server|\/api\/|LABEL_API|process\.env|import\.meta\.env|https?:\/\/(?!www\.w3\.org)/);
    }
  });
});
