// @vitest-environment jsdom
// /prototype: every page, the three result statuses, the personalised demonstration, the safety rules and "no network".
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findForbiddenWord } from '../engine/safetyWords';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { analyze } from './analysis';
import { READING_MS } from './pages';
import Prototype from './Prototype';
import { HISTORY_KEY, PROFILE_KEY } from './store';
import { pr, prototypePairs } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.location.hash = '';
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:test';
  (URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => undefined;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const click = (el: HTMLElement) => fireEvent.click(el);
const settle = () => act(() => void vi.advanceTimersByTime(READING_MS + 100));
const nav = () => within(screen.getByRole('navigation', { name: pr.navLabel }));
const page = () => screen.getByTestId('dc-page');
const goto = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });
const seedProfile = (p: Partial<{ g6pd: boolean; allergy: boolean; allergens: string[]; otherAllergy: string; none: boolean; name: string }> = {}) =>
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, name: 'سارة', email: 'name@example.com', g6pd: true, allergy: false, allergens: [], otherAllergy: '', none: false, consent: true, saved_at: '2026-11-30T00:00:00Z', ...p }));
const open = (hash = '') => {
  window.location.hash = hash;
  return render(<Prototype />);
};

/** Register through the form. */
function register(opts: { name?: string; g6pd?: boolean; allergy?: boolean; allergens?: string[]; other?: string; none?: boolean } = {}) {
  if (opts.name) fireEvent.change(screen.getByLabelText(pr.fieldName), { target: { value: opts.name } });
  const conds = within(screen.getByTestId('dc-conditions'));
  if (opts.g6pd) click(conds.getByLabelText(pr.condG6pd));
  if (opts.allergy) click(conds.getByLabelText(pr.condAllergy));
  if (opts.none) click(conds.getByLabelText(pr.condNone));
  for (const a of opts.allergens ?? []) click(within(screen.getByTestId('dc-allergens')).getByLabelText(ui.allergenNames[a]));
  if (opts.other) fireEvent.change(screen.getByLabelText(pr.allergenOther), { target: { value: opts.other } });
  click(screen.getByLabelText(s.showcase.consent));
  click(screen.getByText(pr.saveProfile));
}

describe('navigation and home page', () => {
  it('the Arabic nav has the five items and is RTL', () => {
    open();
    expect(nav().getAllByRole('link').map((a) => a.textContent)).toEqual([pr.navHome, pr.navProfile, pr.navAnalyze, pr.navHistory, pr.navAbout]);
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    expect(nav().getByText(pr.navHome).getAttribute('aria-current')).toBe('page');
  });
  it('the home page has the owner\'s headline, description, both buttons and the three steps', () => {
    open();
    const home = within(screen.getByTestId('page-home'));
    expect(home.getByRole('heading', { level: 1 }).textContent).toBe('نفس المنتج، لكن التحليل يختلف حسب حالتك الصحية');
    expect(home.getByText('منصة ذكية تساعدك على فهم مكونات المنتجات وربطها بحالتك الصحية، من خلال تحليل المكونات وتقديم تنبيهات مخصصة مدعومة بمصادر معلومات موثوقة.')).toBeTruthy();
    expect(home.getByText(pr.startNow)).toBeTruthy();
    expect(home.getByText(pr.scanProduct)).toBeTruthy();
    expect(home.getAllByRole('listitem')).toHaveLength(3);
    for (const t of [pr.how1Title, pr.how2Title, pr.how3Title]) expect(home.getByText(t)).toBeTruthy();
    expect(screen.getByTestId('dc-disclaimer').textContent).toContain(s.prototype.disclaimer);
  });
  it('"ابدأ الآن" opens the registration, "امسح منتجًا" opens the analysis, the demo button opens the demonstration', () => {
    open();
    click(screen.getByText(pr.startNow));
    expect(screen.getByTestId('page-profile')).toBeTruthy();
    goto('#/');
    click(screen.getByText(pr.scanProduct));
    expect(screen.getByTestId('page-analyze-noprofile')).toBeTruthy();
    goto('#/');
    click(screen.getByText(pr.homeDemoButton));
    expect(screen.getByTestId('page-demo')).toBeTruthy();
  });
  it('each nav item opens its page, and the active item is marked', () => {
    open();
    click(nav().getByText(pr.navAnalyze));
    expect(screen.getByTestId('page-analyze-noprofile')).toBeTruthy();
    expect(nav().getByText(pr.navAnalyze).getAttribute('aria-current')).toBe('page');
    click(nav().getByText(pr.navHistory));
    expect(screen.getByTestId('page-history')).toBeTruthy();
    click(nav().getByText(pr.navAbout));
    expect(screen.getByTestId('page-about')).toBeTruthy();
    click(nav().getByText(pr.navProfile));
    expect(screen.getByTestId('page-profile')).toBeTruthy(); // no file yet: the registration
    click(nav().getByText(pr.navHome));
    expect(screen.getByTestId('page-home')).toBeTruthy();
  });
  it('the menu button opens and closes the nav on small screens', () => {
    open();
    const btn = screen.getByText(pr.menuOpen);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    click(btn);
    expect(screen.getByText(pr.menuClose).getAttribute('aria-expanded')).toBe('true');
  });
  it('an unknown route falls back to the home page', () => {
    open('#/nonsense');
    expect(screen.getByTestId('page-home')).toBeTruthy();
  });
});

describe('registration and the health file', () => {
  it('has name (optional), demo email, the three conditions, the simulation label and the purpose line', () => {
    open('#/register');
    expect(screen.getByTestId('dc-simulation').textContent).toBe('محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك');
    expect(screen.getByTestId('dc-purpose').textContent).toBe(s.prototype.purpose);
    expect(screen.getByLabelText(pr.fieldName)).toBeTruthy();
    expect((screen.getByLabelText(pr.fieldEmail) as HTMLInputElement).placeholder).toBe('name@example.com');
    expect(screen.getByText(s.prototype.emailNote)).toBeTruthy();
    const conds = within(screen.getByTestId('dc-conditions'));
    for (const c of [pr.condG6pd, pr.condAllergy, pr.condNone]) expect(conds.getByLabelText(c)).toBeTruthy();
    expect(screen.getByTestId('dc-no-extra').textContent).toBe(pr.noExtraData);
    expect(screen.queryByTestId('dc-allergens')).toBeNull();
  });
  it('choosing food allergy shows the allergy types and a typed "other allergy"; several can be chosen', () => {
    open('#/register');
    click(within(screen.getByTestId('dc-conditions')).getByLabelText(pr.condAllergy));
    const box = within(screen.getByTestId('dc-allergens'));
    for (const id of ['milk', 'peanut', 'tree_nuts', 'egg', 'wheat', 'soy']) expect(box.getByLabelText(ui.allergenNames[id])).toBeTruthy();
    expect(screen.getByLabelText(pr.allergenOther)).toBeTruthy();
    click(box.getByLabelText(ui.allergenNames.milk));
    click(box.getByLabelText(ui.allergenNames.wheat));
    expect((box.getByLabelText(ui.allergenNames.milk) as HTMLInputElement).checked).toBe(true);
    expect((box.getByLabelText(ui.allergenNames.wheat) as HTMLInputElement).checked).toBe(true);
  });
  it('"no specific condition" excludes the others, and G6PD together with an allergy is allowed', () => {
    open('#/register');
    const conds = within(screen.getByTestId('dc-conditions'));
    click(conds.getByLabelText(pr.condG6pd));
    click(conds.getByLabelText(pr.condAllergy));
    expect((conds.getByLabelText(pr.condG6pd) as HTMLInputElement).checked).toBe(true);
    expect((conds.getByLabelText(pr.condAllergy) as HTMLInputElement).checked).toBe(true);
    click(conds.getByLabelText(pr.condNone));
    expect((conds.getByLabelText(pr.condG6pd) as HTMLInputElement).checked).toBe(false);
    expect((conds.getByLabelText(pr.condAllergy) as HTMLInputElement).checked).toBe(false);
  });
  it('saving needs a choice and consent; it saves ONLY the localStorage key and opens the dashboard', () => {
    open('#/register');
    click(screen.getByText(pr.saveProfile));
    expect(screen.getByRole('alert').textContent).toBe(pr.chooseOne);
    click(within(screen.getByTestId('dc-conditions')).getByLabelText(pr.condAllergy));
    click(screen.getByLabelText(s.showcase.consent));
    click(screen.getByText(pr.saveProfile));
    expect(screen.getByRole('alert').textContent).toBe(pr.chooseAllergen);
    click(within(screen.getByTestId('dc-allergens')).getByLabelText(ui.allergenNames.peanut));
    click(screen.getByLabelText(s.showcase.consent)); // untick
    click(screen.getByText(pr.saveProfile));
    expect(screen.getByRole('alert').textContent).toBe(pr.consentNeeded);
    expect(window.localStorage.length).toBe(0);
    click(screen.getByLabelText(s.showcase.consent));
    fireEvent.change(screen.getByLabelText(pr.fieldName), { target: { value: 'سارة' } });
    fireEvent.change(screen.getByLabelText(pr.fieldEmail), { target: { value: 'name@example.com' } });
    click(screen.getByText(pr.saveProfile));
    expect(screen.getByTestId('page-dashboard')).toBeTruthy();
    expect(window.localStorage.length).toBe(1);
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!)).toMatchObject({ name: 'سارة', email: 'name@example.com', allergy: true, allergens: ['peanut'], g6pd: false, consent: true });
    expect(window.sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
  });
  it('a typed "other allergy" alone is enough to save', () => {
    open('#/register');
    register({ allergy: true, other: 'حساسية تجريبية' });
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!).otherAllergy).toBe('حساسية تجريبية');
  });
  it('"no specific condition" can be saved, and the name is optional', () => {
    open('#/register');
    register({ none: true });
    expect(screen.getByTestId('dc-summary').textContent).toBe(pr.summaryNone);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(pr.welcomeNoName);
  });
  it('a corrupt saved file is ignored', () => {
    window.localStorage.setItem(PROFILE_KEY, '{"version":1,"g6pd":"yes"}');
    open('#/dashboard');
    expect(screen.getByTestId('page-profile')).toBeTruthy();
  });
});

describe('dashboard', () => {
  it('welcomes the user, summarises the file, has the scan button, and empty history and alerts', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: ['milk'], otherAllergy: 'سمسم تجريبي' });
    open('#/dashboard');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('مرحبًا، سارة');
    const sum = within(screen.getByTestId('dc-summary'));
    expect(sum.getByText(pr.condG6pd)).toBeTruthy();
    expect(sum.getByText(ui.allergenNames.milk)).toBeTruthy();
    expect(sum.getByText('سمسم تجريبي')).toBeTruthy();
    expect(screen.getByText(pr.scanProduct)).toBeTruthy();
    expect(screen.getByTestId('dc-alerts-empty').textContent).toBe(pr.alertsEmpty);
    expect(screen.getByTestId('dc-recent-empty').textContent).toBe(pr.recentEmpty);
  });
  it('the nav item "الملف الصحي" opens the dashboard when a file exists, and the file can be edited and deleted', () => {
    seedProfile();
    open();
    click(nav().getByText(pr.navProfile));
    expect(screen.getByTestId('page-dashboard')).toBeTruthy();
    click(screen.getByText(pr.editProfile));
    expect(screen.getByTestId('page-profile')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(pr.profileTitle);
    expect((within(screen.getByTestId('dc-conditions')).getByLabelText(pr.condG6pd) as HTMLInputElement).checked).toBe(true);
    click(within(screen.getByTestId('dc-conditions')).getByLabelText(pr.condAllergy));
    click(within(screen.getByTestId('dc-allergens')).getByLabelText(ui.allergenNames.egg));
    click(screen.getByLabelText(s.showcase.consent));
    click(screen.getByText(pr.saveProfile));
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!)).toMatchObject({ g6pd: true, allergy: true, allergens: ['egg'] });
    click(screen.getByText(pr.editProfile));
    click(screen.getByText(pr.deleteProfile));
    expect(window.localStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(screen.getByTestId('page-profile')).toBeTruthy();
  });
});

describe('analysis page and results', () => {
  const pickSample = (i: number) => click(screen.getAllByRole('radio')[i]);
  const analyzeIt = () => {
    click(screen.getByText(pr.analyzeButton));
    expect(screen.getByTestId('dc-reading')).toBeTruthy();
    settle();
  };

  it('has the upload box, camera and upload buttons, the product name field, samples, manual entry and the analyse button', () => {
    seedProfile();
    open('#/analyze');
    const p = within(screen.getByTestId('page-analyze'));
    expect(p.getByText(pr.takePhoto)).toBeTruthy();
    expect(p.getByText(pr.uploadPhoto)).toBeTruthy();
    expect(p.getByLabelText(pr.productName)).toBeTruthy();
    expect(p.getAllByRole('radio')).toHaveLength(3);
    expect(p.getByLabelText(pr.manualTitle)).toBeTruthy();
    expect(p.getByText(pr.analyzeButton)).toBeTruthy();
    expect(document.querySelectorAll('input[type=file]')).toHaveLength(2);
  });
  it('a photo can be chosen and previewed, but this prototype does not read it: it says so, with no result', () => {
    seedProfile();
    open('#/analyze');
    const input = document.querySelectorAll<HTMLInputElement>('input[type=file]')[1];
    fireEvent.change(input, { target: { files: [new File([new Uint8Array([1])], 'label.jpg', { type: 'image/jpeg' })] } });
    expect(screen.getByAltText(pr.photoChosen)).toBeTruthy();
    click(screen.getByText(pr.analyzeButton));
    expect(screen.getByTestId('dc-msg').textContent).toBe(pr.photoNotRead);
    expect(screen.queryByTestId('dc-reading')).toBeNull();
    expect(window.localStorage.getItem(HISTORY_KEY)).toBeNull();
  });
  it('with nothing chosen it asks for a sample or typed ingredients', () => {
    seedProfile();
    open('#/analyze');
    click(screen.getByText(pr.analyzeButton));
    expect(screen.getByTestId('dc-msg').textContent).toBe(pr.nothingToAnalyze);
  });
  it('without a health file the analysis asks to create one', () => {
    open('#/analyze');
    expect(screen.getByText(pr.needProfile)).toBeTruthy();
    click(screen.getByText(pr.createProfile));
    expect(screen.getByTestId('page-profile')).toBeTruthy();
  });

  it('G6PD file + the fava sample: the Alert status, with every result field', () => {
    seedProfile();
    open('#/analyze');
    fireEvent.change(screen.getByLabelText(pr.productName), { target: { value: 'بسكويت تجريبي' } });
    pickSample(0);
    analyzeIt();
    expect(screen.getByTestId('page-result')).toBeTruthy();
    expect(screen.getByTestId('dc-status').textContent).toBe('تنبيه صحي: مكون يحتاج إلى مراجعة.');
    expect(screen.getByTestId('dc-product').textContent).toBe('بسكويت تجريبي');
    expect(screen.getAllByTestId('dc-ingredients').length).toBeGreaterThan(0);
    expect(screen.getByText('دقيق الفول')).toBeTruthy(); // extracted ingredients
    const flag = within(screen.getByTestId('dc-flag'));
    expect(flag.getByText(pr.resFlagged)).toBeTruthy();
    expect(flag.getByText(pr.resWhy)).toBeTruthy();
    expect(screen.getByTestId('dc-why').textContent).toContain(pr.condG6pd);
    expect(screen.getByTestId('dc-simple').textContent).toContain('MedlinePlus');
    expect(flag.getByText(pr.resSource)).toBeTruthy();
    expect(screen.getByTestId('source').querySelector('a')!.getAttribute('href')).toContain('medlineplus.gov');
    expect(screen.getByTestId('evidence')).toBeTruthy();
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityMedium);
    expect(screen.getByTestId('draft-badge').textContent).toBe('قواعد مسودة، بانتظار مراجعة مختص');
    expect(screen.queryByTestId('not-a-guarantee')).toBeNull();
  });
  it('the legume sample: the "could not confirm" status with the label-limit note', () => {
    seedProfile();
    open('#/analyze');
    pickSample(1);
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe('تعذر التأكد من بعض المكونات.');
    expect(screen.getByTestId('dc-flag').textContent).toContain(s.labelLimitNote);
  });
  it('the clean sample (two agreeing saved readings): "no match" + the not-a-guarantee line, high clarity', () => {
    seedProfile();
    open('#/analyze');
    pickSample(2);
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe('لم يتم العثور على تطابق ضمن قواعد المعلومات المتاحة.');
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(s.notGuarantee);
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityHigh);
  });
  it('a sample with one saved reading cannot give "no match" (the double-read rule): it says it could not confirm', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['milk'] });
    open('#/analyze');
    pickSample(0); // the fava sample has one saved reading and no milk
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.unsureStatus);
    expect(screen.getByTestId('dc-no-second-read').textContent).toBe(pr.resNoSecondRead);
    expect(screen.queryByTestId('not-a-guarantee')).toBeNull();
  });
  it('typed ingredients are analysed on this device: milk is an Alert for a milk allergy, and typed text is labelled as yours', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['milk'] });
    open('#/analyze');
    fireEvent.change(screen.getByLabelText(pr.manualTitle), { target: { value: 'دقيق القمح، سكر، حليب كامل الدسم، ملح، زيت نباتي' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.alertStatus);
    expect(screen.getByTestId('dc-flag').getAttribute('data-rule-id')).toBe('allergy-milk');
    expect(screen.getByText(s.prototype.manualNote)).toBeTruthy();
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityManual);
    expect(screen.getByTestId('source').textContent).toContain('1169/2011');
  });
  it('typed ingredients with no match: "no match" with the not-a-guarantee line; text too short: could not confirm', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['peanut'] });
    open('#/analyze');
    fireEvent.change(screen.getByLabelText(pr.manualTitle), { target: { value: 'sugar, salt, vegetable oil, flavouring' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.noMatchStatus);
    expect(screen.getByTestId('not-a-guarantee')).toBeTruthy();
    click(screen.getByText(pr.resAnother));
    fireEvent.change(screen.getByLabelText(pr.manualTitle), { target: { value: 'ملح' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.unsureStatus);
    expect(screen.getByTestId('dc-unclear-input').textContent).toBe(pr.resUnclearInput);
    expect(screen.queryByTestId('not-a-guarantee')).toBeNull();
  });
  it('"may contain" is never an Alert: it is "could not confirm" with the may-contain note', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['peanut'] });
    open('#/analyze');
    fireEvent.change(screen.getByLabelText(pr.manualTitle), { target: { value: 'sugar, salt, vegetable oil. May contain peanuts' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.unsureStatus);
    expect(screen.getByText(s.mayContainNote)).toBeTruthy();
  });
  it('an allergy the user typed has no rules: the result says it was not checked', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: [], otherAllergy: 'سمسم تجريبي' });
    open('#/analyze');
    pickSample(2);
    analyzeIt();
    expect(screen.getByTestId('dc-other-allergy').textContent).toContain(s.prototype.otherAllergyNote);
    expect(screen.getByTestId('dc-other-allergy').textContent).toContain('سمسم تجريبي');
  });
  it('a file with "no specific condition" checks nothing and says so', () => {
    seedProfile({ g6pd: false, none: true });
    open('#/analyze');
    pickSample(0);
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.noChecks);
    expect(screen.queryByTestId('dc-flag')).toBeNull();
  });
  it('the result page is deterministic: the same entry always gives the same analysis', () => {
    const e = { kind: 'sample' as const, text: bundled(0), verifyText: null, selection: { conditions: ['g6pd'], allergens: [] } };
    expect(JSON.stringify(analyze(e))).toBe(JSON.stringify(analyze(e)));
  });
  it('an unknown result id says it is not in the history', () => {
    seedProfile();
    open('#/result/nope');
    expect(screen.getByText(pr.resNotFound)).toBeTruthy();
  });
});

function bundled(i: number): string {
  return JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'demo-results.json'), 'utf8')).examples[i].text;
}

describe('the personalised demonstration (same product, two health files)', () => {
  const card = (k: string) => within(screen.getByTestId(`dc-demo-${k}`));
  it('says it is a demo, not a real medical assessment', () => {
    open('#/demo');
    expect(screen.getByTestId('dc-demo-disclaimer').textContent).toBe(pr.demoDisclaimer);
    expect(screen.getByTestId('dc-disclaimer').textContent).toContain(s.prototype.disclaimer);
  });
  it('the fava product: G6PD user gets an Alert for فول, wheat-allergy user gets an Alert for القمح', () => {
    open('#/demo');
    expect(card('g6pd').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
    expect(card('g6pd').getByTestId('dc-demo-flagged').textContent).toContain('الفول');
    expect(card('wheat').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
    expect(card('wheat').getByTestId('dc-demo-flagged').textContent).toContain('القمح');
    expect(card('g6pd').getByTestId('dc-demo-flagged').textContent).not.toContain('القمح');
  });
  it('the legume product: G6PD user "could not confirm", wheat user Alert', () => {
    open('#/demo');
    click(screen.getAllByRole('radio')[1]);
    expect(card('g6pd').getByTestId('dc-demo-status').textContent).toBe(s.prototype.unsureStatus);
    expect(card('wheat').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
  });
  it('the clean product: G6PD user "no match" with the not-a-guarantee line, wheat user Alert: the result changes with the file', () => {
    open('#/demo');
    click(screen.getAllByRole('radio')[2]);
    expect(card('g6pd').getByTestId('dc-demo-status').textContent).toBe(s.prototype.noMatchStatus);
    expect(card('g6pd').getByText(s.notGuarantee)).toBeTruthy();
    expect(card('wheat').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
  });
  it('is deterministic, not random: rendering twice gives the same text', () => {
    const first = render(<Prototype />);
    window.location.hash = '#/demo';
    goto('#/demo');
    const a = screen.getByTestId('page-demo').textContent;
    first.unmount();
    render(<Prototype />);
    goto('#/demo');
    expect(screen.getByTestId('page-demo').textContent).toBe(a);
  });
});

describe('history', () => {
  it('lists analyses (also from the dashboard), opens a saved result, and can be cleared', () => {
    seedProfile();
    open('#/analyze');
    click(screen.getAllByRole('radio')[0]);
    click(screen.getByText(pr.analyzeButton));
    settle();
    click(screen.getByText(pr.resHistory));
    expect(screen.getByTestId('page-history')).toBeTruthy();
    expect(screen.getAllByTestId('dc-history-item')).toHaveLength(1);
    expect(screen.getByText(/تنبيه ·/)).toBeTruthy();
    click(screen.getByText(pr.openResult));
    expect(screen.getByTestId('dc-result-alert')).toBeTruthy();
    goto('#/dashboard');
    expect(screen.getByTestId('dc-alerts')).toBeTruthy(); // the health-alerts section lists it
    goto('#/history');
    click(screen.getByText(pr.historyClear));
    expect(screen.getByTestId('dc-history-empty').textContent).toBe(pr.historyEmpty);
    expect(window.localStorage.getItem(HISTORY_KEY)).toBeNull();
  });
  it('the history survives a reload (it is kept on this device)', () => {
    seedProfile();
    open('#/analyze');
    click(screen.getAllByRole('radio')[2]);
    click(screen.getByText(pr.analyzeButton));
    settle();
    cleanup();
    open('#/history');
    expect(screen.getAllByTestId('dc-history-item')).toHaveLength(1);
  });
});

describe('about page', () => {
  it('covers the problem, how it works, why personal differs, trusted sources, and "not a substitute for a doctor"', () => {
    open('#/about');
    const p = within(screen.getByTestId('page-about'));
    for (const t of [pr.aboutProblemTitle, pr.aboutHowTitle, pr.aboutPersonalTitle, pr.aboutSourcesTitle, pr.aboutToolTitle, pr.aboutLimitsTitle]) expect(p.getByText(t)).toBeTruthy();
    expect(p.getByText(pr.aboutTool).textContent).toContain('وليست بديلًا عن الطبيب أو المختص');
    expect(within(screen.getByTestId('dc-not-built')).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByTestId('draft-badge')).toBeTruthy();
  });
});

describe('safety rules', () => {
  const walk = (v: unknown, out: string[] = []): string[] => (typeof v === 'string' ? (out.push(v), out) : Array.isArray(v) ? (v.forEach((x) => walk(x, out)), out) : v && typeof v === 'object' ? (Object.values(v).forEach((x) => walk(x, out)), out) : out);

  it('no new Arabic string (page text, statuses, purpose, disclaimer) contains "safe" in any form', () => {
    const all = [...Object.values(prototypePairs).map((p) => p[0]), ...walk(s.prototype), ...walk(ui.allergenNames)];
    expect(all.length).toBeGreaterThan(150);
    for (const str of all) expect(findForbiddenWord(str), str).toBeNull();
  });
  it('no English meaning does either, and every string has Arabic text and a meaning', () => {
    for (const [key, [ar, en]] of Object.entries(prototypePairs)) {
      expect(/[؀-ۿ]/.test(ar) || /^[A-Za-z@. –-]+$/.test(ar), key).toBe(true);
      expect(findForbiddenWord(en), en).toBeNull();
      expect(en.trim().length, key).toBeGreaterThan(0);
    }
  });
  it('the three owner statuses are exactly as specified', () => {
    expect(s.prototype.alertStatus).toBe('تنبيه صحي: مكون يحتاج إلى مراجعة.');
    expect(s.prototype.noMatchStatus).toBe('لم يتم العثور على تطابق ضمن قواعد المعلومات المتاحة.');
    expect(s.prototype.unsureStatus).toBe('تعذر التأكد من بعض المكونات.');
  });
  it('no absolute wording ("آمن تمامًا", "ممنوع تمامًا") and nothing about wearables, sensors or the environment', () => {
    const src = readdirSync(__dirname)
      .filter((f) => /^(strings\.ts|pages\.tsx|Prototype\.tsx)$/.test(f))
      .map((f) => readFileSync(join(__dirname, f), 'utf8'))
      .join('\n');
    expect(src).not.toMatch(/ممنوع تمامًا|ممنوع تماما|تمامًا/);
    expect(src).not.toMatch(/سوار|أساور|اساور|قابل للارتداء|القابلة للارتداء|حساسات|مستشعر|جودة الهواء|مراقبة الهواء|الربو|AirGuard|NFC|wearable|bracelet|sensor/i);
  });
  it('the rendered text of every page contains no forbidden word', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: ['milk', 'wheat'], otherAllergy: 'سمسم تجريبي' });
    open('#/');
    for (const h of ['#/', '#/register', '#/dashboard', '#/profile/edit', '#/analyze', '#/demo', '#/history', '#/about']) {
      goto(h);
      expect(findForbiddenWord(document.body.textContent ?? ''), h).toBeNull();
    }
    goto('#/analyze');
    click(screen.getAllByRole('radio')[0]);
    click(screen.getByText(pr.analyzeButton));
    settle();
    expect(findForbiddenWord(document.body.textContent ?? '')).toBeNull();
  });
});

describe('nothing leaves the device', () => {
  it('a full run makes no fetch, XHR, beacon or WebSocket call, and stores only the two localStorage keys', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('network is not allowed')));
    vi.stubGlobal('fetch', fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const beacon = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
    const ws = vi.fn();
    vi.stubGlobal('WebSocket', ws);
    open('#/register');
    register({ name: 'سارة', g6pd: true, allergy: true, allergens: ['wheat'] });
    goto('#/analyze');
    click(screen.getAllByRole('radio')[0]);
    click(screen.getByText(pr.analyzeButton));
    settle();
    goto('#/demo');
    goto('#/history');
    goto('#/about');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    expect(ws).not.toHaveBeenCalled();
    expect(document.cookie).toBe('');
    expect(window.sessionStorage.length).toBe(0);
    expect(Object.keys(window.localStorage).sort()).toEqual([HISTORY_KEY, PROFILE_KEY].sort());
  });
  it('the prototype source has no network code and does not import the label-reading code or any key', () => {
    const files = readdirSync(__dirname).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'));
    expect(files.length).toBeGreaterThanOrEqual(7);
    for (const f of files) {
      const src = readFileSync(join(__dirname, f), 'utf8');
      expect(src, f).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|sessionStorage|indexedDB/);
      expect(src, f).not.toMatch(/readLabelClient|labelProvider|readLabelHandler|src\/server|\/api\/|LABEL_API|process\.env|import\.meta\.env|https?:\/\/(?!www\.w3\.org)/);
    }
  });
});
