// @vitest-environment jsdom
// Allergy profile screen and the medicine flow, end to end with fake services (no network).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findForbiddenWord } from '../engine/safetyWords';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import App, { type Services } from './App';
import { PROFILE_KEY } from './lib/profile';
import type { ReadOutcome } from './lib/readLabelClient';
import { bundledMedicineRules, bundledRules } from './lib/rules';

const PAD = 'Ingredients: sugar, salt, vegetable oil, natural flavouring';
const photo = () => new File([new Uint8Array([0xff, 0xd8, 0xff])], 'x.jpg', { type: 'image/jpeg' });
const services = (read: (blob: Blob, signal: AbortSignal, kind?: 'food' | 'medicine') => Promise<ReadOutcome>): Services => ({
  downscale: async (f) => new Blob([await f.arrayBuffer()], { type: 'image/jpeg' }),
  readLabel: vi.fn(read),
  rules: bundledRules,
  medicineRules: bundledMedicineRules,
  demo: [],
});
const twice = (a: string, b: string = a): ReadOutcome => ({ ok: true, text: a, legible: true, verify: { text: b, legible: true } });
const pickIn = (index: number) => fireEvent.change(document.querySelectorAll<HTMLInputElement>('input[type=file]')[index], { target: { files: [photo()] } });
const withProfile = (p: { conditions: string[]; allergens: string[] }, lang = 'en') => window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, ...p, ui_language: lang, created_at: 'x' }));
const FOOD = 0;
const MEDICINE = 2; // Scan: camera, upload, medicine

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('profile screen', () => {
  it('lists G6PD and the nine allergens, all stored on this device only', () => {
    render(<App services={services(async () => twice(PAD))} />);
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(10);
    for (const name of Object.values(uiStrings.en.allergenNames)) expect(screen.getByRole('checkbox', { name })).toBeTruthy();
  });
  it('ticking allergens and continuing saves them in localStorage (and nowhere else)', () => {
    const svc = services(async () => twice(PAD));
    render(<App services={svc} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Peanut' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sesame' }));
    fireEvent.click(screen.getByText(uiStrings.en.continue));
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!)).toMatchObject({ conditions: ['g6pd'], allergens: ['peanut', 'sesame'] });
    expect(svc.readLabel).not.toHaveBeenCalled();
  });
  it('with nothing ticked, Continue is disabled and a hint is shown', () => {
    render(<App services={services(async () => twice(PAD))} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /G6PD/ }));
    expect((screen.getByText(uiStrings.en.continue) as HTMLButtonElement).closest('button')!.disabled).toBe(true);
    expect(screen.getByTestId('profile-need-one').textContent).toBe(uiStrings.en.profileNeedOne);
  });
  it('allergen names and hints exist in Arabic and use no "safe" word', () => {
    for (const lang of ['en', 'ar'] as const) {
      const u = uiStrings[lang];
      expect(Object.keys(u.allergenNames).sort()).toEqual(['egg', 'fish', 'milk', 'peanut', 'sesame', 'shellfish', 'soy', 'tree_nuts', 'wheat']);
      for (const s of [...Object.values(u.allergenNames), u.allergensLegend, u.allergensHint, u.profileNeedOne, u.scanMedicine, u.scanMedicineHint, u.medicineConfirmTitle, u.medicineConfirmBody, u.medicineConfirmYes, u.medicineNoG6pd]) {
        expect(s.trim().length).toBeGreaterThan(0);
        expect(findForbiddenWord(s), s).toBeNull();
      }
    }
  });
});

describe('scan with an allergy profile', () => {
  it('an allergy-only profile: milk on the label is an Alert, shown with the EU source and the draft badge', async () => {
    withProfile({ conditions: [], allergens: ['milk'] });
    render(<App services={services(async () => twice(`${PAD}, skimmed milk powder`))} />);
    pickIn(FOOD);
    await waitFor(() => expect(screen.getByTestId('result-alert')).toBeTruthy());
    expect(screen.getByTestId('matched-wording').textContent).toContain('milk');
    expect(screen.getByTestId('source').textContent).toContain('1169/2011');
    expect(screen.getByTestId('draft-badge').textContent).toBe(safetyStrings.en.draftBadge);
    // an allergy-only result never mentions G6PD in its headline
    expect(screen.getByTestId('headline').textContent).not.toMatch(/G6PD/);
  });
  it('a G6PD-only profile ignores milk: two agreeing reads give Nothing found, with the not-a-guarantee line', async () => {
    withProfile({ conditions: ['g6pd'], allergens: [] });
    render(<App services={services(async () => twice(`${PAD}, skimmed milk powder`))} />);
    pickIn(FOOD);
    await waitFor(() => expect(screen.getByTestId('result-nothing_found')).toBeTruthy());
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(safetyStrings.en.notGuarantee);
  });
  it('Nothing found for an allergy profile still needs a second read: none means Retake', async () => {
    withProfile({ conditions: [], allergens: ['egg'] });
    render(<App services={services(async () => ({ ok: true, text: PAD, legible: true }))} />);
    pickIn(FOOD);
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
  });
  it('the profile is never sent: the request carries a blob, a signal and the scan kind only', async () => {
    withProfile({ conditions: ['g6pd'], allergens: ['peanut'] });
    const svc = services(async () => twice(PAD));
    render(<App services={svc} />);
    pickIn(FOOD);
    await waitFor(() => expect(screen.getByTestId('result-nothing_found')).toBeTruthy());
    const args = (svc.readLabel as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(args[0]).toBeInstanceOf(Blob);
    expect(args[2]).toBe('food');
    expect(JSON.stringify(args.slice(2))).not.toMatch(/peanut|g6pd/i);
  });
});

describe('medicine flow', () => {
  const start = (read: ReadOutcome, p = { conditions: ['g6pd'], allergens: [] as string[] }, lang = 'en') => {
    withProfile(p, lang);
    const svc = services(async () => read);
    render(<App services={svc} />);
    pickIn(MEDICINE);
    return svc;
  };
  const confirm = async () => {
    await waitFor(() => expect(screen.getByTestId('medicine-confirm')).toBeTruthy());
    fireEvent.click(screen.getByText(uiStrings.en.medicineConfirmYes));
  };

  it('asks the server for a medicine read, shows what was read, and waits for the user to confirm before matching', async () => {
    const svc = start(twice('Dapsone 100 mg tablets'));
    await waitFor(() => expect(screen.getByTestId('medicine-confirm')).toBeTruthy());
    expect((svc.readLabel as ReturnType<typeof vi.fn>).mock.calls[0][2]).toBe('medicine');
    expect(screen.getByTestId('medicine-read-text').textContent).toBe('Dapsone 100 mg tablets');
    expect(screen.queryByTestId('medicine-known_concern')).toBeNull(); // not matched yet
  });
  it('(a) known concern: exact sentence, source, evidence, draft badge, check-with-doctor line', async () => {
    start(twice('Dapsone 100 mg tablets'));
    await confirm();
    await waitFor(() => expect(screen.getByTestId('medicine-known_concern')).toBeTruthy());
    expect(screen.getByTestId('headline').textContent).toBe('Known concern, ask a pharmacist or doctor');
    expect(screen.getByTestId('source').textContent).toContain('CPIC');
    expect(screen.getByTestId('source').querySelector('a')!.getAttribute('href')).toBe('https://www.clinpgx.org/guideline/PA166251450');
    expect(screen.getByTestId('draft-badge').textContent).toBe(safetyStrings.en.draftBadge);
    expect(screen.getByTestId('check-doctor').textContent).toBe(safetyStrings.en.checkDoctor);
  });
  it('(b) not matched: exact sentence', async () => {
    start(twice('Paracetamol 500 mg tablets'));
    await confirm();
    await waitFor(() => expect(screen.getByTestId('medicine-no_match')).toBeTruthy());
    expect(screen.getByTestId('headline').textContent).toBe('We could not match this medicine to our rules. Ask a pharmacist or doctor.');
  });
  it('(c) never appears with the shipped table (it has no no-concern entry): a clean read is "could not match"', async () => {
    start(twice('Vitamin C 500 mg'));
    await confirm();
    await waitFor(() => expect(screen.getByTestId('medicine-no_match')).toBeTruthy());
    expect(screen.queryByTestId('not-approval')).toBeNull();
  });
  it('unreadable photo: Retake, no result', async () => {
    start({ ok: true, text: '', legible: false });
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
  });
  it('no second read and no concern: Retake after confirming (fail closed)', async () => {
    start({ ok: true, text: 'Paracetamol 500 mg', legible: true });
    await confirm();
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
  });
  it('a concern in the first read is shown even when the second read failed', async () => {
    start({ ok: true, text: 'Primaquine 15 mg', legible: true, verify: null });
    await confirm();
    await waitFor(() => expect(screen.getByTestId('medicine-known_concern')).toBeTruthy());
  });
  it('Arabic: the three sentences and the result are in Arabic, right to left', async () => {
    start(twice('بريماكين 15 ملغ'), { conditions: ['g6pd'], allergens: [] }, 'ar');
    await waitFor(() => expect(screen.getByTestId('medicine-confirm')).toBeTruthy());
    fireEvent.click(screen.getByText(uiStrings.ar.medicineConfirmYes));
    await waitFor(() => expect(screen.getByTestId('medicine-known_concern')).toBeTruthy());
    expect(screen.getByTestId('headline').textContent).toBe(safetyStrings.ar.medicine.concernHeadline);
    expect(document.documentElement.dir).toBe('rtl');
  });
  it('a profile without G6PD cannot start a medicine check: the row explains why', () => {
    withProfile({ conditions: [], allergens: ['milk'] });
    render(<App services={services(async () => twice('x'))} />);
    expect(screen.getByTestId('medicine-row').textContent).toContain(uiStrings.en.medicineNoG6pd);
    expect(document.querySelectorAll('input[type=file]')).toHaveLength(2);
  });
  it('the medicine result never says a medicine is OK, fine or allowed', async () => {
    start(twice('Paracetamol 500 mg'));
    await confirm();
    await waitFor(() => expect(screen.getByTestId('medicine-no_match')).toBeTruthy());
    expect(document.body.textContent).not.toMatch(/\b(ok|okay|fine|allowed|can take)\b/i);
    expect(findForbiddenWord(document.body.textContent ?? '')).toBeNull();
  });
});
