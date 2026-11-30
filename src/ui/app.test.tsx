// @vitest-environment jsdom
// The full flow with fake services (no network, no camera): profile, language and RTL, scan, reading,
// every result, Retake, Error, Offline, cancel, retry. Plus screen-level checks: touch targets and safety words.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findForbiddenWord } from '../engine/safetyWords';
import { safetyStrings } from '../i18n/safetyStrings';
import { uiStrings } from '../i18n/uiStrings';
import App, { type Services } from './App';
import { bundledMedicineRules, bundledRules } from './lib/rules';
import { PROFILE_KEY } from './lib/profile';
import type { ReadOutcome } from './lib/readLabelClient';

const EN = 'Ingredients: sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, salt';

function services(read: (blob: Blob, signal: AbortSignal) => Promise<ReadOutcome>): Services {
  return { downscale: async (f) => new Blob([await f.arrayBuffer()], { type: 'image/jpeg' }), readLabel: vi.fn(read), rules: bundledRules, medicineRules: bundledMedicineRules, demo: [] };
}
const ok = (text: string, legible = true): ReadOutcome => ({ ok: true, text, legible });
/** A read the server double-checked: Nothing found needs a second read that agrees. */
const okTwice = (text: string, second: string = text): ReadOutcome => ({ ok: true, text, legible: true, verify: { text: second, legible: true } });
const photo = () => new File([new Uint8Array([0xff, 0xd8, 0xff])], 'label.jpg', { type: 'image/jpeg' });

/** Pick a photo through the first file input on screen. */
function pick(which = 0) {
  const inputs = document.querySelectorAll<HTMLInputElement>('input[type=file]');
  fireEvent.change(inputs[which], { target: { files: [photo()] } });
}
const setOnline = (value: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', { value, configurable: true });
  act(() => {
    window.dispatchEvent(new Event(value ? 'online' : 'offline'));
  });
};

beforeEach(() => {
  window.localStorage.clear();
  Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('profile and language', () => {
  it('first visit: Welcome with G6PD ticked and allergens available; Continue saves the profile on this device', () => {
    render(<App services={services(async () => ok(EN))} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.welcomeTitle);
    expect((screen.getByRole('checkbox', { name: /G6PD/ }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('checkbox', { name: 'Peanut' }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByRole('checkbox', { name: 'Peanut' }).hasAttribute('disabled')).toBe(false);
    fireEvent.click(screen.getByText(uiStrings.en.continue));
    const saved = JSON.parse(window.localStorage.getItem(PROFILE_KEY)!);
    expect(saved).toMatchObject({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'en' });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.scanTitle);
  });

  it('a saved profile skips Welcome', () => {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'ar', created_at: 'x' }));
    render(<App services={services(async () => ok(EN))} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.ar.scanTitle);
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
  });

  it('language toggle switches text, lang and direction, and is remembered', () => {
    render(<App services={services(async () => ok(EN))} />);
    fireEvent.click(screen.getByText(uiStrings.en.continue));
    fireEvent.click(screen.getByRole('button', { name: /Language/ }));
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.ar.scanTitle);
    expect(JSON.parse(window.localStorage.getItem(PROFILE_KEY)!).ui_language).toBe('ar');
    fireEvent.click(screen.getByRole('button', { name: /اللغة/ }));
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('works when localStorage throws (private window): no crash, no saved profile', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<App services={services(async () => ok(EN))} />);
    fireEvent.click(screen.getByText(uiStrings.en.continue));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.scanTitle);
  });
});

describe('scan flow', () => {
  const start = (svc: Services) => {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'en', created_at: 'x' }));
    return render(<App services={svc} />);
  };

  it('camera input uses the rear camera; upload input does not force the camera', () => {
    start(services(async () => ok(EN)));
    const inputs = document.querySelectorAll<HTMLInputElement>('input[type=file]');
    expect(inputs[0].getAttribute('capture')).toBe('environment');
    expect(inputs[1].hasAttribute('capture')).toBe(false);
    expect(inputs[0].accept).toBe('image/*');
  });

  it('fava on the label -> Alert result; only the blob and a signal are sent (never the profile)', async () => {
    const svc = services(async () => ok(`${EN}, fava flour`));
    start(svc);
    pick();
    expect(screen.getByText(uiStrings.en.readingTitle)).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId('result-alert')).toBeTruthy());
    const args = (svc.readLabel as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(args).toHaveLength(3); // blob, signal and the scan kind (food)
    expect(args[2]).toBe('food');
    expect(args[0]).toBeInstanceOf(Blob);
    expect(args[1]).toBeInstanceOf(AbortSignal);
    expect(screen.getByTestId('draft-badge').textContent).toBe(safetyStrings.en.draftBadge);
  });

  it('chickpea -> Uncertain; clean read -> Nothing found with the not-a-guarantee line', async () => {
    start(services(async () => ok(`${EN}, chickpeas`)));
    pick();
    await waitFor(() => expect(screen.getByTestId('result-uncertain')).toBeTruthy());
    cleanup();
    start(services(async () => okTwice(EN)));
    pick();
    await waitFor(() => expect(screen.getByTestId('result-nothing_found')).toBeTruthy());
    expect(screen.getByTestId('not-a-guarantee').textContent).toBe(safetyStrings.en.notGuarantee);
  });

  it('not legible -> Retake, no result, never a guess', async () => {
    start(services(async () => ok('', false)));
    pick();
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
    expect(screen.queryByTestId('result-alert')).toBeNull();
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(safetyStrings.en.retakeHeadline);
  });

  it('legible but too short to count as a read -> Retake (the engine fails closed)', async () => {
    start(services(async () => ok('sugar, salt')));
    pick();
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
  });

  it('legible=false wins even if the text contains a trigger: Retake, not Alert', async () => {
    start(services(async () => ok(`${EN}, fava`, false)));
    pick();
    await waitFor(() => expect(screen.getByTestId('retake')).toBeTruthy());
  });

  it('request failures -> Error state with a specific message', async () => {
    const cases: Array<[ReadOutcome, string]> = [
      [{ ok: false, kind: 'network' }, uiStrings.en.errorBody],
      [{ ok: false, kind: 'rate_limited' }, uiStrings.en.errorRateLimited],
      [{ ok: false, kind: 'too_large' }, uiStrings.en.errorTooLarge],
      [{ ok: false, kind: 'bad_type' }, uiStrings.en.errorBadType],
    ];
    for (const [out, message] of cases) {
      start(services(async () => out));
      pick();
      await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
      expect(screen.getByTestId('error-body').textContent).toBe(message);
      cleanup();
    }
  });

  it('a thrown error is an Error state, not a result', async () => {
    start(
      services(async () => {
        throw new Error('boom');
      }),
    );
    pick();
    await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
  });

  it('Try again re-sends the same photo from memory and can then succeed', async () => {
    let n = 0;
    const svc = services(async () => (++n === 1 ? { ok: false, kind: 'busy' } : ok(`${EN}, fava`)));
    start(svc);
    pick();
    await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
    fireEvent.click(screen.getByText(uiStrings.en.tryAgain));
    await waitFor(() => expect(screen.getByTestId('result-alert')).toBeTruthy());
    const calls = (svc.readLabel as ReturnType<typeof vi.fn>).mock.calls;
    expect(calls[1][0]).toBe(calls[0][0]); // same in-memory blob
  });

  it('Cancel aborts the request and returns to Scan', async () => {
    let seen: AbortSignal | null = null;
    const svc = services((_b, signal) => {
      seen = signal;
      return new Promise<ReadOutcome>(() => {}); // never answers
    });
    start(svc);
    pick();
    await waitFor(() => expect(seen).not.toBeNull()); // the photo has been resized and sent
    fireEvent.click(screen.getByText(uiStrings.en.cancel));
    expect(seen!.aborted).toBe(true);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.scanTitle);
  });

  it('Cancel while the photo is still being resized: nothing is sent and the screen stays on Scan', async () => {
    let release!: (b: Blob) => void;
    const svc = services(async () => ok(`${EN}, fava`));
    svc.downscale = () => new Promise<Blob>((resolve) => (release = resolve));
    start(svc);
    pick();
    fireEvent.click(screen.getByText(uiStrings.en.cancel));
    await act(async () => release(new Blob([new Uint8Array([1])], { type: 'image/jpeg' })));
    expect(svc.readLabel).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.scanTitle);
  });

  it('Scan another returns to Scan', async () => {
    start(services(async () => okTwice(EN)));
    pick();
    await waitFor(() => expect(screen.getByTestId('result-nothing_found')).toBeTruthy());
    fireEvent.click(screen.getByText(uiStrings.en.scanAnother));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(uiStrings.en.scanTitle);
  });

  it('Arabic end to end: Alert for فول, RTL, Arabic labels', async () => {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'ar', created_at: 'x' }));
    render(<App services={services(async () => ok('المكونات: سكر، زبدة الكاكاو، حليب مجفف، مستحلب، خلاصة الفانيليا، ملح، فول'))} />);
    pick();
    await waitFor(() => expect(screen.getByTestId('result-alert')).toBeTruthy());
    expect(screen.getByTestId('result-label').textContent).toBe(safetyStrings.ar.resultLabel.alert);
    expect(document.documentElement.dir).toBe('rtl');
  });
});

describe('offline', () => {
  it('shows the offline notice and disables scanning; recovers when back online', () => {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'en', created_at: 'x' }));
    render(<App services={services(async () => ok(EN))} />);
    expect(screen.queryByTestId('offline-banner')).toBeNull();
    setOnline(false);
    expect(screen.getByTestId('offline-banner').textContent).toContain(uiStrings.en.offlineBanner);
    document.querySelectorAll<HTMLInputElement>('input[type=file]').forEach((i) => expect(i.disabled).toBe(true));
    expect(screen.getByText(uiStrings.en.offlineScanNote)).toBeTruthy();
    setOnline(true);
    expect(screen.queryByTestId('offline-banner')).toBeNull();
    document.querySelectorAll<HTMLInputElement>('input[type=file]').forEach((i) => expect(i.disabled).toBe(false));
  });
});

describe('every screen: touch targets, forbidden words, language', () => {
  const check = (name: string) => {
    const html = document.body.innerHTML;
    expect(findForbiddenWord(html), name).toBeNull();
    const interactive = document.querySelectorAll('button, a[href], summary, label[data-touch]');
    expect(interactive.length, name).toBeGreaterThan(0);
    interactive.forEach((el) => expect(el.className, `${name}: <${el.tagName}> ${el.textContent}`).toMatch(/min-h-(11|12)/));
  };

  for (const lang of ['en', 'ar'] as const) {
    it(`welcome, scan, reading, retake, error, result: min height 44 px+ and no forbidden word (${lang})`, async () => {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: lang, created_at: 'x' }));
      const outcomes: ReadOutcome[] = [ok(''), ok('', false), { ok: false, kind: 'network' }, ok(`${EN}, fava`), ok(`${EN}, chickpea`), ok(EN)];
      // scan screen
      let r = render(<App services={services(async () => outcomes[0])} />);
      check(`scan ${lang}`);
      r.unmount();
      // welcome (profile cleared)
      window.localStorage.clear();
      r = render(<App services={services(async () => outcomes[0])} />);
      check(`welcome ${lang}`);
      r.unmount();
      // reading, then each end state
      for (const [i, out] of outcomes.slice(1).entries()) {
        window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: lang, created_at: 'x' }));
        const never = i === 0;
        r = render(<App services={services(never ? () => new Promise<ReadOutcome>(() => {}) : async () => out)} />);
        pick();
        if (never) check(`reading ${lang}`);
        else {
          await waitFor(() => expect(document.querySelector('[data-testid^="result-"], [data-testid="retake"], [data-testid="error"]')).toBeTruthy());
          check(`end state ${i} ${lang}`);
        }
        r.unmount();
      }
    });
  }
});

describe('double read before Nothing found (in the app)', () => {
  const start = (out: ReadOutcome) => {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 1, conditions: ['g6pd'], allergens: [], ui_language: 'en', created_at: 'x' }));
    const r = render(<App services={services(async () => out)} />);
    pick(); // choose a photo: the (mocked) server answers with `out`
    return r;
  };
  const show = async (testId: string) => waitFor(() => expect(screen.getByTestId(testId)).toBeTruthy());

  it('both reads agree on Nothing found -> Nothing found, with the not-a-guarantee line', async () => {
    start(okTwice(EN, `${EN}.`));
    await show('result-nothing_found');
    expect(screen.getByTestId('not-a-guarantee')).toBeTruthy();
  });
  it('the second read finds a match -> the match wins (Alert, and Uncertain)', async () => {
    start(okTwice(EN, `${EN}, fava flour`));
    await show('result-alert');
    cleanup();
    start(okTwice(EN, `${EN}, chickpeas`));
    await show('result-uncertain');
  });
  it('the reads disagree a lot -> Retake, never Nothing found', async () => {
    start(okTwice(EN, 'Sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, hazelnuts, cream'));
    await show('retake');
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
  });
  it('the second read failed (verify null) -> Retake', async () => {
    start({ ok: true, text: EN, legible: true, verify: null });
    await show('retake');
    expect(screen.queryByTestId('result-nothing_found')).toBeNull();
  });
  it('no second read at all (an old server, or rules that differ) -> Retake, fail closed', async () => {
    start(ok(EN));
    await show('retake');
  });
  it('the second read could not read the label -> Retake', async () => {
    start({ ok: true, text: EN, legible: true, verify: { text: '', legible: false } });
    await show('retake');
  });
  it('an Alert from the first read needs no second read', async () => {
    start(ok(`${EN}, fava flour`));
    await show('result-alert');
  });
});