// Unit tests for the browser-side helpers: image size, API client mapping, result view-model.
import { describe, expect, it, vi } from 'vitest';
import { matchIngredients } from '../../engine/match';
import { JPEG_QUALITY, MAX_DIMENSION, targetSize } from './image';
import { readLabelRequest } from './readLabelClient';
import { buildResultView } from './resultView';
import { bundledRules } from './rules';

describe('downscale target size', () => {
  it('proposed limits: longest side 1600 px, JPEG quality 0.82', () => {
    expect(MAX_DIMENSION).toBe(1600);
    expect(JPEG_QUALITY).toBe(0.82);
  });
  it('scales the longest side down and keeps the aspect ratio', () => {
    expect(targetSize(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(targetSize(3000, 4000)).toEqual({ width: 1200, height: 1600 });
  });
  it('never scales up', () => expect(targetSize(800, 600)).toEqual({ width: 800, height: 600 }));
});

describe('readLabelRequest', () => {
  const blob = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' });
  const run = (res: Response | Error) =>
    readLabelRequest(blob, new AbortController().signal, (async () => {
      if (res instanceof Error) throw res;
      return res;
    }) as typeof fetch);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

  it('posts only the image (no profile) to /api/read-label', async () => {
    const f = vi.fn(async () => json({ text: 'sugar', legible: true }));
    await readLabelRequest(blob, new AbortController().signal, f as unknown as typeof fetch);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/read-label');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(blob);
    expect(Object.keys(init.headers as object)).toEqual(['content-type']);
  });
  it('valid response', async () => expect(await run(json({ text: 'a b c', legible: true }))).toEqual({ ok: true, text: 'a b c', legible: true }));
  it('not legible response', async () => expect(await run(json({ text: '', legible: false }))).toEqual({ ok: true, text: '', legible: false }));
  it('malformed response -> server error, never a guess', async () => {
    expect(await run(json({ text: 5 }))).toEqual({ ok: false, kind: 'server' });
    expect(await run(new Response('not json', { status: 200 }))).toEqual({ ok: false, kind: 'server' });
  });
  it('status mapping', async () => {
    const kinds: Record<number, string> = { 413: 'too_large', 415: 'bad_type', 429: 'rate_limited', 503: 'busy', 504: 'timeout', 500: 'config', 502: 'server', 403: 'server' };
    for (const [status, kind] of Object.entries(kinds)) expect(await run(json({ error: 'x' }, Number(status)))).toEqual({ ok: false, kind });
  });
  it('network failure -> network error', async () => expect(await run(new TypeError('fetch failed'))).toEqual({ ok: false, kind: 'network' }));
  it('user cancel rethrows so the caller can stop quietly', async () => {
    const c = new AbortController();
    c.abort();
    await expect(readLabelRequest(blob, c.signal, (async () => { throw new DOMException('aborted', 'AbortError'); }) as typeof fetch)).rejects.toBeTruthy();
  });
});

describe('result view-model', () => {
  const EN = 'Ingredients: sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, salt';
  it('retake has no view', () => expect(buildResultView(matchIngredients('', bundledRules), bundledRules, 'en')).toBeNull());
  it('groups several wordings of one rule into one card, Alert before Uncertain', () => {
    const v = buildResultView(matchIngredients(`${EN}, chickpea, fava flour, broad beans`, bundledRules, { legible: true }), bundledRules, 'en')!;
    expect(v.rules.map((r) => r.ruleId)).toEqual(['g6pd-fava', 'g6pd-chickpea']);
    expect(v.rules[0].matchedTexts).toEqual(['fava flour', 'broad beans']);
  });
  it('placeholder text is never shown to the user', () => {
    const v = buildResultView(matchIngredients(`${EN}, legume flour`, bundledRules, { legible: true }), bundledRules, 'en')!;
    const shown = JSON.stringify(v);
    expect(shown).not.toMatch(/to be supplied by founder|source to be supplied|None \(a limit/);
  });
  it('draft flag is true while any rule is a draft', () => {
    expect(buildResultView(matchIngredients(EN, bundledRules, { legible: true }), bundledRules, 'en')!.draft).toBe(true);
  });
});
