// @vitest-environment jsdom
// /prototype: the journey (account -> health file -> photo -> reading -> review -> analysis -> results with Evidence Cards),
// real-reading failures that never produce a made-up result, the personalised demonstration and the safety rules.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findForbiddenWord } from '../engine/safetyWords';
import type { Rule } from '../engine/schema';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import { bundledRules } from '../ui/lib/rules';
import { analyze } from './analysis';
import { sessionImages } from './ctx';
import { ocr } from './ocr';
import Prototype from './Prototype';
import { HISTORY_KEY, PROFILE_KEY } from './store';
import { pr, prototypePairs } from './strings';

const s = safetyStrings.ar;
const ui = uiStrings.ar;
type Read = typeof ocr.read;
const origRead = ocr.read;
const origDownscale = ocr.downscale;

const SAMPLE_TEXT = 'Wheat flour, sugar, fava bean flour, palm oil, salt, raising agent.\n\nالمكونات:\nدقيق القمح، سكر، دقيق الفول، زيت النخيل، ملح، مادة رافعة.';
const CLEAN_TEXT = 'Ingredients: sugar, salt, vegetable oil, natural flavouring, cocoa powder';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.location.hash = '';
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:test';
  (URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => undefined;
  ocr.downscale = async () => new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' });
  sessionImages.clear();
});
afterEach(() => {
  cleanup();
  ocr.read = origRead;
  ocr.downscale = origDownscale;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const click = (el: HTMLElement) => fireEvent.click(el);
const nav = () => within(screen.getByRole('navigation', { name: pr.navLabel }));
const goto = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });
const seedProfile = (p: Partial<{ g6pd: boolean; allergy: boolean; allergens: string[]; otherAllergy: string; none: boolean; name: string }> = {}) =>
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, name: 'سارة', email: 'name@example.com', g6pd: true, allergy: false, allergens: [], otherAllergy: '', none: false, consent: true, saved_at: '2026-11-30T00:00:00Z', ...p }));
const open = (hash = '') => {
  window.location.hash = hash;
  return render(<Prototype />);
};
const mockRead = (out: Awaited<ReturnType<Read>>) => {
  const fn = vi.fn(async () => out);
  ocr.read = fn as unknown as Read;
  return fn;
};
const photoFile = () => new File([new Uint8Array([1])], 'label.jpg', { type: 'image/jpeg' });
/** Choose a photo and press "read the photo". */
async function readPhoto() {
  const input = document.querySelectorAll<HTMLInputElement>('input[type=file]')[1];
  fireEvent.change(input, { target: { files: [photoFile()] } });
  await act(async () => {
    click(screen.getByText(pr.readPhoto));
  });
  await act(async () => {});
}
/** Pick saved sample i (TEST data) and go to the review page. */
const useSample = (i: number) => {
  click(screen.getAllByRole('radio')[i]);
  click(screen.getByText(pr.useSample));
};
const analyzeIt = () => click(screen.getByText(pr.analyzeButton));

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
    expect(nav().getByText(pr.navHome).getAttribute('aria-current')).toBe('page');
  });
  it('the home page has the headline, description, both buttons and the three steps', () => {
    open();
    const home = within(screen.getByTestId('page-home'));
    expect(home.getByRole('heading', { level: 1 }).textContent).toBe('نفس المنتج، لكن التحليل يختلف حسب حالتك الصحية');
    expect(home.getByText(pr.startNow)).toBeTruthy();
    expect(home.getByText(pr.scanProduct)).toBeTruthy();
    expect(home.getAllByRole('listitem')).toHaveLength(3);
  });
  it('buttons and nav open the right pages', () => {
    open();
    click(screen.getByText(pr.startNow));
    expect(screen.getByTestId('page-profile')).toBeTruthy();
    goto('#/');
    click(screen.getByText(pr.scanProduct));
    expect(screen.getByTestId('page-analyze-noprofile')).toBeTruthy();
    click(nav().getByText(pr.navHistory));
    expect(screen.getByTestId('page-history')).toBeTruthy();
    click(nav().getByText(pr.navAbout));
    expect(screen.getByTestId('page-about')).toBeTruthy();
    goto('#/nonsense');
    expect(screen.getByTestId('page-home')).toBeTruthy();
  });
  it('the menu button opens and closes the nav on small screens', () => {
    open();
    click(screen.getByText(pr.menuOpen));
    expect(screen.getByText(pr.menuClose).getAttribute('aria-expanded')).toBe('true');
  });
});

describe('account (a local simulation) and the health file', () => {
  it('has the two sections, the simulation label, the demo email and the purpose line', () => {
    open('#/register');
    expect(screen.getByText(pr.regSection1)).toBeTruthy();
    expect(screen.getByText(pr.regSection2)).toBeTruthy();
    expect(screen.getByTestId('dc-simulation').textContent).toBe('محاكاة تجريبية: لا يتم إنشاء حساب ولا تُرسل بياناتك');
    expect(screen.getByTestId('dc-purpose').textContent).toBe(s.prototype.purpose);
    expect((screen.getByLabelText(pr.fieldEmail) as HTMLInputElement).placeholder).toBe('name@example.com');
  });
  it('allergy types, a typed other allergy, several conditions, and "none" excludes the others', () => {
    open('#/register');
    const conds = within(screen.getByTestId('dc-conditions'));
    click(conds.getByLabelText(pr.condG6pd));
    click(conds.getByLabelText(pr.condAllergy));
    const box = within(screen.getByTestId('dc-allergens'));
    for (const id of ['milk', 'peanut', 'tree_nuts', 'egg', 'wheat', 'soy']) expect(box.getByLabelText(ui.allergenNames[id])).toBeTruthy();
    expect(screen.getByLabelText(pr.allergenOther)).toBeTruthy();
    click(conds.getByLabelText(pr.condNone));
    expect((conds.getByLabelText(pr.condG6pd) as HTMLInputElement).checked).toBe(false);
  });
  it('saving needs a choice and consent, stores ONLY the localStorage key, and opens the dashboard', () => {
    open('#/register');
    click(screen.getByText(pr.saveProfile));
    expect(screen.getByRole('alert').textContent).toBe(pr.chooseOne);
    register({ name: 'سارة', allergy: true, allergens: ['peanut'] });
    expect(screen.getByTestId('page-dashboard')).toBeTruthy();
    expect(Object.keys(window.localStorage)).toEqual([PROFILE_KEY]);
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!)).toMatchObject({ name: 'سارة', allergy: true, allergens: ['peanut'], consent: true });
    expect(document.cookie).toBe('');
  });
  it('the dashboard welcomes the user, summarises the file and lets it be edited and deleted', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: ['milk'] });
    open('#/dashboard');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('مرحبًا، سارة');
    expect(within(screen.getByTestId('dc-summary')).getByText(pr.condG6pd)).toBeTruthy();
    expect(screen.getByTestId('dc-alerts-empty').textContent).toBe(pr.alertsEmpty);
    click(screen.getByText(pr.editProfile));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(pr.profileTitle);
    click(screen.getByText(pr.deleteProfile));
    expect(window.localStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(screen.getByTestId('page-profile')).toBeTruthy();
  });
});

describe('reading a photo (real OCR through the server) and reviewing the text', () => {
  it('the analysis page has the photo box, camera and upload, the read button, manual entry and a separate TEST-data section', () => {
    seedProfile();
    open('#/analyze');
    const p = within(screen.getByTestId('page-analyze'));
    expect(p.getAllByText(pr.takePhoto).length).toBeGreaterThan(0); // the button (and the journey bar)
    expect(p.getByText(pr.uploadPhoto)).toBeTruthy();
    expect((p.getByText(pr.readPhoto).closest('button') as HTMLButtonElement).disabled).toBe(true); // no photo yet
    expect(p.getByText(pr.manualTitle)).toBeTruthy();
    expect(within(screen.getByTestId('dc-testdata')).getByText(pr.testDataTitle)).toBeTruthy();
    expect(within(screen.getByTestId('dc-testdata')).getByText(pr.testDataNote)).toBeTruthy();
    expect(screen.getByTestId('dc-flow')).toBeTruthy();
  });
  it('a real reading: the photo is read, the extracted text is shown for review (editable), and no result exists yet', async () => {
    seedProfile();
    const read = mockRead({ ok: true, text: SAMPLE_TEXT, legible: true, verify: { text: SAMPLE_TEXT, legible: true } });
    open('#/analyze');
    await readPhoto();
    expect(read).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('page-review')).toBeTruthy();
    expect((screen.getByLabelText(pr.reviewTextLabel) as HTMLTextAreaElement).value).toBe(SAMPLE_TEXT);
    expect(screen.getByTestId('dc-input-tag').textContent).toBe(pr.liveTag);
    expect(screen.getAllByTestId('dc-clean-list').length).toBeGreaterThan(0);
    expect(screen.queryByTestId('dc-status')).toBeNull();
    expect(window.localStorage.getItem(HISTORY_KEY)).toBeNull();
  });
  it('only the photo is sent: the request gets a blob and a signal, never the profile or the text', async () => {
    seedProfile({ g6pd: true, name: 'سارة' });
    const read = mockRead({ ok: true, text: SAMPLE_TEXT, legible: true, verify: null });
    open('#/analyze');
    await readPhoto();
    const args = read.mock.calls[0] as unknown[];
    expect(args[0]).toBeInstanceOf(Blob);
    expect(args[1]).toBeInstanceOf(AbortSignal);
    expect(JSON.stringify(args.slice(2))).not.toMatch(/سارة|g6pd|name@example/);
  });
  it('analysing the reviewed text gives a result tagged as a LIVE reading with the photo shown (this session only)', async () => {
    seedProfile();
    mockRead({ ok: true, text: SAMPLE_TEXT, legible: true, verify: { text: SAMPLE_TEXT, legible: true } });
    open('#/analyze');
    await readPhoto();
    fireEvent.change(screen.getByLabelText(pr.productName), { target: { value: 'بسكويت تجريبي' } });
    analyzeIt();
    expect(screen.getByTestId('page-result')).toBeTruthy();
    expect(screen.getByTestId('dc-input-source').textContent).toBe(pr.liveTag);
    expect(screen.getByTestId('dc-product').textContent).toBe('بسكويت تجريبي');
    expect(within(screen.getByTestId('dc-product-image')).getByAltText(pr.resImage)).toBeTruthy();
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityHigh);
    expect(screen.getByTestId('dc-status').textContent).toBe('تنبيه صحي يستدعي الانتباه.');
    const stored = JSON.parse(window.localStorage.getItem(HISTORY_KEY)!)[0];
    expect(stored.kind).toBe('photo');
    expect(JSON.stringify(stored)).not.toContain('blob:'); // the photo is never stored
  });
  it('correcting the text changes the result and turns it into text the user entered (clarity: entered by you)', async () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['milk'] });
    mockRead({ ok: true, text: 'Wheat flour, sugar, mi1k powder, salt, palm oil', legible: true, verify: { text: 'Wheat flour, sugar, mi1k powder, salt, palm oil', legible: true } });
    open('#/analyze');
    await readPhoto();
    fireEvent.change(screen.getByLabelText(pr.reviewTextLabel), { target: { value: 'Wheat flour, sugar, milk powder, salt, palm oil' } }); // fix the misread word
    expect(screen.getByTestId('dc-edited-note').textContent).toBe(pr.reviewEdited);
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.alertStatus);
    expect(screen.getByTestId('dc-input-source').textContent).toBe(pr.typedTag);
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityManual);
    expect(screen.getByTestId('dc-ev-reliability').textContent).toBe(pr.relUser);
  });
  it('"edit the ingredients and analyse again" reopens the review page with the saved text', async () => {
    seedProfile();
    mockRead({ ok: true, text: SAMPLE_TEXT, legible: true, verify: { text: SAMPLE_TEXT, legible: true } });
    open('#/analyze');
    await readPhoto();
    analyzeIt();
    click(screen.getByText(pr.resEdit));
    expect(screen.getByTestId('page-review')).toBeTruthy();
    expect((screen.getByLabelText(pr.reviewTextLabel) as HTMLTextAreaElement).value).toBe(SAMPLE_TEXT);
    fireEvent.change(screen.getByLabelText(pr.reviewTextLabel), { target: { value: CLEAN_TEXT } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.noMatchStatus);
    expect(JSON.parse(window.localStorage.getItem(HISTORY_KEY)!)).toHaveLength(2); // both analyses are in the history
  });
  it('a service that returns one reading only is said so on the review page', async () => {
    seedProfile();
    mockRead({ ok: true, text: SAMPLE_TEXT, legible: true, verify: null });
    open('#/analyze');
    await readPhoto();
    expect(screen.getByTestId('dc-one-read').textContent).toBe(pr.reviewOneRead);
  });

  describe('failures never produce a made-up result', () => {
    const cases: Array<[string, Awaited<ReturnType<Read>>, string]> = [
      ['offline', { ok: false, kind: 'offline' }, pr.errOffline],
      ['network', { ok: false, kind: 'network' }, pr.errNetwork],
      ['timeout', { ok: false, kind: 'timeout' }, pr.errTimeout],
      ['busy', { ok: false, kind: 'busy' }, pr.errBusy],
      ['rate limited', { ok: false, kind: 'rate_limited' }, pr.errRate],
      ['too large', { ok: false, kind: 'too_large' }, pr.errTooLarge],
      ['bad type', { ok: false, kind: 'bad_type' }, pr.errBadType],
      ['not configured (no OCR key on the server)', { ok: false, kind: 'config' }, pr.errConfig],
      ['server error', { ok: false, kind: 'server' }, pr.errServer],
      ['unreadable photo', { ok: true, text: '', legible: false }, pr.errUnreadable],
      ['empty text', { ok: true, text: '   ', legible: true }, pr.errUnreadable],
    ];
    for (const [name, out, text] of cases) {
      it(`${name}: a clear message, "no analysis was done", the ways out, and no result or history`, async () => {
        seedProfile();
        mockRead(out);
        open('#/analyze');
        await readPhoto();
        const msg = screen.getByTestId('dc-msg');
        expect(msg.textContent).toContain(text);
        expect(msg.textContent).toContain(pr.noAnalysisDone);
        expect(within(msg).getByText(pr.retakePhoto)).toBeTruthy();
        expect(within(msg).getByText(pr.goManual)).toBeTruthy();
        expect(screen.queryByTestId('page-review')).toBeNull();
        expect(screen.queryByTestId('dc-status')).toBeNull();
        expect(window.localStorage.getItem(HISTORY_KEY)).toBeNull();
      });
    }
    it('a thrown network error is reported, not hidden', async () => {
      seedProfile();
      ocr.read = (async () => {
        throw new Error('boom');
      }) as unknown as Read;
      open('#/analyze');
      await readPhoto();
      expect(screen.getByTestId('dc-msg').textContent).toContain(pr.errNetwork);
    });
    it('a file that cannot be turned into an image is refused', async () => {
      seedProfile();
      ocr.downscale = async () => {
        throw new Error('not_an_image');
      };
      const read = mockRead({ ok: true, text: 'x', legible: true });
      open('#/analyze');
      await readPhoto();
      expect(screen.getByTestId('dc-msg').textContent).toContain(pr.errBadType);
      expect(read).not.toHaveBeenCalled();
    });
    it('when the browser is offline no request is made and the user is told', async () => {
      seedProfile();
      Object.defineProperty(window.navigator, 'onLine', { value: false, configurable: true });
      const read = mockRead({ ok: true, text: 'x', legible: true });
      open('#/analyze');
      await readPhoto();
      expect(read).not.toHaveBeenCalled();
      expect(screen.getByTestId('dc-msg').textContent).toContain(pr.errOffline);
      Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
    });
    it('the unreadable-photo message has a working "manual entry" way out', async () => {
      seedProfile();
      mockRead({ ok: true, text: '', legible: false });
      open('#/analyze');
      await readPhoto();
      click(within(screen.getByTestId('dc-msg')).getByText(pr.goManual));
      expect(screen.getByTestId('page-review')).toBeTruthy();
      expect((screen.getByLabelText(pr.reviewTextLabelManual) as HTMLTextAreaElement).value).toBe('');
    });
  });

  it('manual entry goes through the same review page and the real engine, and is labelled as typed by the user', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['milk'] });
    open('#/analyze');
    click(screen.getAllByText(pr.manualTitle)[0]);
    expect(screen.getByTestId('dc-input-tag').textContent).toBe(pr.typedTag);
    click(screen.getByText(pr.analyzeButton));
    expect(screen.getByTestId('dc-msg').textContent).toBe(pr.reviewNeedText);
    fireEvent.change(screen.getByLabelText(pr.reviewTextLabelManual), { target: { value: 'دقيق القمح، سكر، حليب كامل الدسم، ملح، زيت نباتي' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.alertStatus);
    expect(screen.getByTestId('dc-evidence').getAttribute('data-rule-id')).toBe('allergy-milk');
  });
  it('saved samples are TEST data: tagged as such on the review page and on the result', () => {
    seedProfile();
    open('#/analyze');
    useSample(0);
    expect(screen.getByTestId('dc-input-tag').textContent).toBe(pr.sampleTag);
    analyzeIt();
    expect(screen.getByTestId('dc-input-source').textContent).toBe(pr.sampleTag);
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityMedium);
  });
});

describe('results and the Evidence Card', () => {
  const sample = (i: number) => {
    open('#/analyze');
    useSample(i);
    analyzeIt();
  };

  it('G6PD file + the fava sample: Alert status, the journey bar, and a full Evidence Card per finding', () => {
    seedProfile();
    sample(0);
    expect(screen.getByTestId('dc-status').textContent).toBe('تنبيه صحي يستدعي الانتباه.');
    expect(screen.getByTestId('dc-flow').querySelector('[aria-current=step]')!.textContent).toContain(pr.flowResults);
    const card = within(screen.getByTestId('dc-evidence'));
    expect(card.getByText(pr.evTitle)).toBeTruthy();
    expect(screen.getByTestId('dc-ev-ingredient').textContent).toMatch(/fava|الفول/);
    expect(screen.getByTestId('dc-ev-condition').textContent).toBe(pr.condG6pd);
    expect(screen.getByTestId('dc-ev-why').textContent).toContain(pr.condG6pd);
    expect(screen.getByTestId('dc-ev-simple').textContent).toContain('MedlinePlus');
    expect(screen.getByTestId('dc-ev-state').textContent).toBe(pr.stateDocumented);
    expect(screen.getByTestId('dc-ev-reliability').textContent).toBe(pr.relMedium); // one saved reading
    const link = within(screen.getByTestId('dc-ev-source')).getByRole('link');
    expect(link.getAttribute('href')).toBe('https://medlineplus.gov/genetics/condition/glucose-6-phosphate-dehydrogenase-deficiency/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(screen.getByTestId('dc-ev-source').textContent).toContain('favism'); // the quote from the source
    expect(card.getByText(pr.stateDraftNote)).toBeTruthy();
    expect(screen.getByTestId('draft-badge').textContent).toBe('قواعد مسودة، بانتظار مراجعة مختص');
    expect(screen.queryByTestId('not-a-guarantee')).toBeNull();
  });
  it('the result page shows the product image, the extracted ingredients with the matched ones marked, and the unverified list', () => {
    seedProfile();
    sample(0);
    expect(within(screen.getByTestId('dc-product-image')).getByAltText(pr.resImage).getAttribute('src')).toBe('/demo/hit.jpg');
    const hits = [...document.querySelectorAll('[data-hit=true]')].map((e) => e.textContent);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.join(' ')).toMatch(/fava|الفول/);
    expect(screen.getByTestId('dc-unverified').textContent).toBe(pr.resUnverifiedNone);
    expect(screen.getByText(pr.resOthers)).toBeTruthy();
  });
  it('the legume sample: "needs review" with the label-limit note, an "insufficient information" card, and the unverified ingredient listed', () => {
    seedProfile();
    sample(1);
    expect(screen.getByTestId('dc-status').textContent).toBe('معلومات تحتاج إلى مراجعة.');
    const card = screen.getByTestId('dc-evidence');
    expect(card.getAttribute('data-state')).toBe('insufficient');
    expect(card.textContent).toContain(s.labelLimitNote);
    expect(screen.getByTestId('dc-unverified').textContent).toMatch(/legume|البقوليات/);
  });
  it('the clean sample: "no match" + the not-a-guarantee line, high clarity (two agreeing saved readings), no evidence card', () => {
    seedProfile();
    sample(2);
    expect(screen.getByTestId('dc-status').textContent).toBe('لم يتم العثور على تطابق ضمن القواعد المتاحة.');
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(s.notGuarantee);
    expect(screen.getByTestId('dc-clarity').textContent).toBe(pr.clarityHigh);
    expect(screen.queryByTestId('dc-evidence')).toBeNull();
  });
  it('a sample with one saved reading cannot give "no match" (double-read rule)', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['milk'] });
    sample(0);
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.unsureStatus);
    expect(screen.getByTestId('dc-no-second-read').textContent).toBe(pr.resNoSecondRead);
    expect(screen.queryByTestId('not-a-guarantee')).toBeNull();
  });
  it('"may contain" is never an Alert: it needs review, and is marked as such', () => {
    seedProfile({ g6pd: false, allergy: true, allergens: ['peanut'] });
    open('#/analyze');
    click(screen.getAllByText(pr.manualTitle)[0]);
    fireEvent.change(screen.getByLabelText(pr.reviewTextLabelManual), { target: { value: 'sugar, salt, vegetable oil. May contain peanuts' } });
    analyzeIt();
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.unsureStatus);
    expect(screen.getByTestId('dc-evidence').getAttribute('data-state')).toBe('needs_review');
    expect(screen.getByTestId('dc-ev-why').textContent).toContain(s.mayContainNote);
    expect(screen.getByTestId('dc-unverified').textContent).toMatch(/peanut/i);
  });
  it('an allergy typed by the user has no rules, so the result says it was not checked', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: [], otherAllergy: 'سمسم تجريبي' });
    sample(2);
    expect(screen.getByTestId('dc-other-allergy').textContent).toContain(s.prototype.otherAllergyNote);
  });
  it('a file with "no specific condition" checks nothing and says so', () => {
    seedProfile({ g6pd: false, none: true });
    sample(0);
    expect(screen.getByTestId('dc-status').textContent).toBe(s.prototype.noChecks);
    expect(screen.queryByTestId('dc-evidence')).toBeNull();
  });
  it('an unknown result id says it is not in the history', () => {
    seedProfile();
    open('#/result/nope');
    expect(screen.getByText(pr.resNotFound)).toBeTruthy();
  });
});

describe('analysis rules: documentation guard and per-finding reliability', () => {
  const sel = { conditions: ['g6pd'], allergens: [] as string[] };
  it('no Alert without a documented rule: a rule with no source URL or quote is demoted to "insufficient information"', () => {
    const rules: Rule[] = bundledRules.map((r) => (r.id === 'g6pd-fava' ? ({ ...r, source_url: null, source_quote: null } as Rule) : r));
    const a = analyze({ kind: 'manual', text: 'sugar, salt, fava bean flour, palm oil, wheat flour', verifyText: null, selection: sel }, rules);
    expect(a.status).toBe('unsure');
    expect(a.findings[0]).toMatchObject({ ruleId: 'g6pd-fava', grade: 'uncertain', state: 'insufficient' });
  });
  it('the shipped fava rule is documented: it raises an Alert', () => {
    const a = analyze({ kind: 'manual', text: 'sugar, salt, fava bean flour, palm oil, wheat flour', verifyText: null, selection: sel });
    expect(a.status).toBe('alert');
    expect(a.findings[0]).toMatchObject({ grade: 'alert', state: 'documented', reliability: 'user' });
  });
  it('reliability: found by both readings = high; by one reading only = medium', () => {
    const both = analyze({ kind: 'photo', text: SAMPLE_TEXT, verifyText: SAMPLE_TEXT, selection: sel });
    expect(both.findings[0].reliability).toBe('high');
    const one = analyze({ kind: 'photo', text: SAMPLE_TEXT, verifyText: 'Wheat flour, sugar, palm oil, salt, raising agent.\n\nالمكونات:\nدقيق القمح، سكر، زيت النخيل، ملح، مادة رافعة.', selection: sel });
    expect(one.status).toBe('alert');
    expect(one.findings[0].reliability).toBe('medium');
  });
  it('a reading that fails the agreement check is not "high" clarity; edited text is the user\'s own', () => {
    const a = analyze({ kind: 'photo', text: 'sugar salt flour oil water yeast', verifyText: 'completely different words here for the test', selection: sel });
    expect(a.clarity).toBe('medium');
    expect(analyze({ kind: 'photo', text: 'sugar salt flour oil water yeast', verifyText: 'sugar salt flour oil water yeast', selection: sel, edited: true }).clarity).toBe('manual');
  });
  it('only conditions in the file are checked: wheat means nothing to a G6PD-only file, and is an Alert for a wheat-allergy file', () => {
    expect(analyze({ kind: 'manual', text: 'wheat flour, sugar, salt, palm oil, yeast', verifyText: null, selection: sel }).status).toBe('no_match');
    expect(analyze({ kind: 'manual', text: 'wheat flour, sugar, salt, palm oil, yeast', verifyText: null, selection: { conditions: [], allergens: ['wheat'] } }).status).toBe('alert');
  });
  it('legumes and nuts are not assumed to be a risk for G6PD: chickpea is "needs review" with no source, never an Alert', () => {
    const a = analyze({ kind: 'manual', text: 'sugar, salt, chickpea flour, palm oil, almonds, peanuts, soybean oil', verifyText: null, selection: sel });
    expect(a.status).toBe('unsure');
    expect(a.findings.map((f) => f.ruleId)).toEqual(['g6pd-chickpea']);
    expect(a.findings[0].state).toBe('insufficient');
  });
});

describe('the personalised demonstration (same product, two health files)', () => {
  const card = (k: string) => within(screen.getByTestId(`dc-demo-${k}`));
  it('says it is test data, not a medical assessment, and that nuts and legumes are not assumed to be a risk', () => {
    open('#/demo');
    expect(screen.getByTestId('dc-demo-disclaimer').textContent).toBe(pr.demoDisclaimer);
    expect(screen.getByTestId('dc-demo-testdata').textContent).toBe(pr.demoTestData);
    expect(screen.getByTestId('dc-demo-rules-note').textContent).toBe(pr.demoRulesNote);
  });
  it('the fava product: both get an Alert, each with its OWN documented source (MedlinePlus vs EU Annex II)', () => {
    open('#/demo');
    expect(card('g6pd').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
    expect(card('g6pd').getByTestId('dc-ev-source').textContent).toContain('MedlinePlus');
    expect(card('wheat').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
    expect(card('wheat').getByTestId('dc-ev-source').textContent).toContain('1169/2011');
    expect(card('g6pd').getByTestId('dc-demo-flagged').textContent).not.toContain('القمح');
  });
  it('the clean product: the result differs only because a documented rule applies to one file', () => {
    open('#/demo');
    click(screen.getAllByRole('radio')[2]);
    expect(card('g6pd').getByTestId('dc-demo-status').textContent).toBe(s.prototype.noMatchStatus);
    expect(card('g6pd').getByText(s.notGuarantee)).toBeTruthy();
    expect(card('wheat').getByTestId('dc-demo-status').textContent).toBe(s.prototype.alertStatus);
    expect(card('wheat').getByTestId('dc-ev-condition').textContent).toBe(ui.allergenNames.wheat);
  });
  it('is deterministic, not random', () => {
    open('#/demo');
    const a = screen.getByTestId('page-demo').textContent;
    cleanup();
    open('#/demo');
    expect(screen.getByTestId('page-demo').textContent).toBe(a);
  });
});

describe('history and about', () => {
  it('lists analyses with their input kind, reopens a result, survives a reload and can be cleared', () => {
    seedProfile();
    open('#/analyze');
    useSample(0);
    analyzeIt();
    click(screen.getByText(pr.resHistory));
    expect(screen.getAllByTestId('dc-history-item')).toHaveLength(1);
    expect(screen.getByText(new RegExp(pr.historySample))).toBeTruthy();
    click(screen.getByText(pr.openResult));
    expect(screen.getByTestId('dc-result-alert')).toBeTruthy();
    goto('#/dashboard');
    expect(screen.getByTestId('dc-alerts')).toBeTruthy();
    cleanup();
    open('#/history');
    expect(screen.getAllByTestId('dc-history-item')).toHaveLength(1);
    click(screen.getByText(pr.historyClear));
    expect(screen.getByTestId('dc-history-empty').textContent).toBe(pr.historyEmpty);
  });
  it('the about page covers the five topics and what is not built', () => {
    open('#/about');
    const p = within(screen.getByTestId('page-about'));
    for (const t of [pr.aboutProblemTitle, pr.aboutHowTitle, pr.aboutPersonalTitle, pr.aboutSourcesTitle, pr.aboutToolTitle, pr.aboutLimitsTitle]) expect(p.getByText(t)).toBeTruthy();
    expect(within(screen.getByTestId('dc-not-built')).getAllByRole('listitem')).toHaveLength(6);
  });
});

describe('safety rules', () => {
  const walk = (v: unknown, out: string[] = []): string[] => (typeof v === 'string' ? (out.push(v), out) : Array.isArray(v) ? (v.forEach((x) => walk(x, out)), out) : v && typeof v === 'object' ? (Object.values(v).forEach((x) => walk(x, out)), out) : out);
  it('no new Arabic string contains "safe" in any form, and the three owner statuses are exact', () => {
    const all = [...Object.values(prototypePairs).map((p) => p[0]), ...walk(s.prototype)];
    expect(all.length).toBeGreaterThan(220);
    for (const str of all) expect(findForbiddenWord(str), str).toBeNull();
    expect(s.prototype.alertStatus).toBe('تنبيه صحي يستدعي الانتباه.');
    expect(s.prototype.unsureStatus).toBe('معلومات تحتاج إلى مراجعة.');
    expect(s.prototype.noMatchStatus).toBe('لم يتم العثور على تطابق ضمن القواعد المتاحة.');
  });
  it('every string has Arabic text and an English meaning without forbidden words', () => {
    for (const [key, [ar, en]] of Object.entries(prototypePairs)) {
      expect(/[؀-ۿ]/.test(ar) || /^[A-Za-z@. –-]+$/.test(ar), key).toBe(true);
      expect(findForbiddenWord(en), en).toBeNull();
      expect(en.trim().length, key).toBeGreaterThan(0);
    }
  });
  it('no absolute wording and nothing about wearables, sensors or the environment', () => {
    const src = readdirSync(__dirname)
      .filter((f) => /^(strings\.ts|pages\.tsx|Prototype\.tsx|evidence\.tsx)$/.test(f))
      .map((f) => readFileSync(join(__dirname, f), 'utf8'))
      .join('\n');
    expect(src).not.toMatch(/ممنوع تمامًا|ممنوع تماما|تمامًا/);
    expect(src).not.toMatch(/سوار|أساور|اساور|قابل للارتداء|القابلة للارتداء|حساسات|مستشعر|جودة الهواء|مراقبة الهواء|الربو|AirGuard|NFC|wearable|bracelet|sensor/i);
  });
  it('the rendered text of every page, including a result with Evidence Cards, contains no forbidden word', () => {
    seedProfile({ g6pd: true, allergy: true, allergens: ['milk', 'wheat'], otherAllergy: 'سمسم تجريبي' });
    open('#/');
    for (const h of ['#/', '#/register', '#/dashboard', '#/profile/edit', '#/analyze', '#/demo', '#/history', '#/about']) {
      goto(h);
      expect(findForbiddenWord(document.body.textContent ?? ''), h).toBeNull();
    }
    goto('#/analyze');
    useSample(0);
    analyzeIt();
    expect(findForbiddenWord(document.body.textContent ?? '')).toBeNull();
  });
});

describe('what leaves the device', () => {
  it('without a photo reading, a full run makes no fetch, XHR, beacon or WebSocket call and stores only the two localStorage keys', () => {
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
    useSample(0);
    analyzeIt();
    goto('#/demo');
    goto('#/history');
    goto('#/about');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    expect(ws).not.toHaveBeenCalled();
    expect(document.cookie).toBe('');
    expect(Object.keys(window.localStorage).sort()).toEqual([HISTORY_KEY, PROFILE_KEY].sort());
  });
  it('the real reading call sends ONLY the image to /api/read-label (same origin), with no profile data', async () => {
    seedProfile({ g6pd: true, name: 'سارة' });
    ocr.read = origRead; // the real client, with a fake fetch under it
    const fetchSpy = vi.fn(async (_url: unknown, _init?: RequestInit) => new Response(JSON.stringify({ text: SAMPLE_TEXT, legible: true, verify: { text: SAMPLE_TEXT, legible: true } }), { status: 200, headers: { 'content-type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchSpy);
    open('#/analyze');
    await readPhoto();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toBe('/api/read-label');
    expect(init!.method).toBe('POST');
    expect(init!.body).toBeInstanceOf(Blob);
    expect(JSON.stringify(init!.headers)).not.toMatch(/سارة|g6pd|name@example/);
    expect(screen.getByTestId('page-review')).toBeTruthy();
  });
  it('the prototype source calls no network API itself: the only door is src/prototype/ocr.ts (the existing reading client)', () => {
    const files = readdirSync(__dirname).filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'));
    expect(files.length).toBeGreaterThanOrEqual(9);
    for (const f of files) {
      const src = readFileSync(join(__dirname, f), 'utf8');
      expect(src, f).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|sessionStorage|indexedDB/);
      expect(src, f).not.toMatch(/labelProvider|readLabelHandler|src\/server|\/api\/|LABEL_API|process\.env|import\.meta\.env|https?:\/\/(?!www\.w3\.org)/);
      if (f !== 'ocr.ts') expect(src, f).not.toMatch(/import\s+\{[^}]*readLabelRequest[^}]*\}/);
    }
  });
});
