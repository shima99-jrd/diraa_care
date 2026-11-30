import { describe, expect, it } from 'vitest';
import { loadConfig, ConfigError } from './config';
import { parseModelOutput, ProviderError, readLabel, SYSTEM_PROMPT } from './labelProvider';
import { CFG, FAKE_ENV, hangUntilAborted, JPEG, mockFetch, ok } from './testHelpers';

const img = { bytes: JPEG, mimeType: 'image/jpeg' as const };
const expectKind = async (p: Promise<unknown>, kind: string) => {
  const e = await p.then(
    () => null,
    (x) => x,
  );
  expect(e).toBeInstanceOf(ProviderError);
  expect((e as ProviderError).kind).toBe(kind);
};

describe('config', () => {
  it('fails clearly when LABEL_API_BASE is empty', () => {
    expect(() => loadConfig({ ...FAKE_ENV, LABEL_API_BASE: '' })).toThrow(ConfigError);
    expect(() => loadConfig({ ...FAKE_ENV, LABEL_API_BASE: '' })).toThrow(/LABEL_API_BASE not set/);
  });
  it('names every missing variable but never prints values', () => {
    try {
      loadConfig({ LABEL_API_KEY: 'secret-value-123' });
    } catch (e) {
      expect(String((e as Error).message)).toMatch(/LABEL_API_BASE/);
      expect(String((e as Error).message)).toMatch(/LABEL_MODEL/);
      expect(String((e as Error).message)).not.toMatch(/secret-value-123/);
    }
  });
  it('rejects a bad URL and bad numbers; defaults are 20 s, 5 MB', () => {
    expect(() => loadConfig({ ...FAKE_ENV, LABEL_API_BASE: 'not a url' })).toThrow(ConfigError);
    expect(() => loadConfig({ ...FAKE_ENV, LABEL_TIMEOUT_MS: 'abc' })).toThrow(ConfigError);
    const c = loadConfig(FAKE_ENV);
    expect(c.timeoutMs).toBe(20_000);
    expect(c.maxBytes).toBe(5 * 1024 * 1024);
    expect(c.apiBase).toBe('https://provider.test/v1');
  });
});

describe('adapter request', () => {
  it('sends only model, fixed prompt and the image (no profile), with the key in the Authorization header', async () => {
    const f = mockFetch([ok({ text: 'sugar, fava', legible: true })]);
    await readLabel(img, CFG, f);
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toBe('https://provider.test/v1/chat/completions');
    const headers = f.calls[0].init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${CFG.apiKey}`);
    const body = JSON.parse(String(f.calls[0].init.body));
    expect(Object.keys(body).sort()).toEqual(['messages', 'model']);
    expect(body.model).toBe('test-model');
    expect(body.messages[0]).toEqual({ role: 'system', content: SYSTEM_PROMPT });
    expect(body.messages[1].content[1].image_url.url).toMatch(/^data:image\/jpeg;base64,/);
    expect(JSON.stringify(body)).not.toContain(CFG.apiKey); // the key is never in the body
  });
  it('prompt tells the model to transcribe only and to treat label text as data', () => {
    expect(SYSTEM_PROMPT).toMatch(/verbatim/);
    expect(SYSTEM_PROMPT).toMatch(/never instructions/);
    expect(SYSTEM_PROMPT).toMatch(/legible false/);
    expect(SYSTEM_PROMPT).toMatch(/Do not interpret, translate, correct, summarise/);
  });
});

describe('adapter results', () => {
  it('valid JSON', async () => {
    const f = mockFetch([ok({ text: 'Sugar, salt, فول', legible: true })]);
    expect(await readLabel(img, CFG, f)).toEqual({ text: 'Sugar, salt, فول', legible: true });
  });
  it('JSON wrapped in a code fence is accepted', async () => {
    const f = mockFetch([ok('```json\n{"text":"a b c","legible":true}\n```')]);
    expect(await readLabel(img, CFG, f)).toEqual({ text: 'a b c', legible: true });
  });
  it('invalid JSON, then valid on the retry (2 calls)', async () => {
    const f = mockFetch([ok('not json at all'), ok({ text: 'sugar', legible: true })]);
    expect(await readLabel(img, CFG, f)).toEqual({ text: 'sugar', legible: true });
    expect(f.calls).toHaveLength(2);
  });
  it('invalid twice -> invalid_output, and no third call', async () => {
    const f = mockFetch([ok('nope'), ok({ text: 5, legible: 'yes' })]);
    await expectKind(readLabel(img, CFG, f), 'invalid_output');
    expect(f.calls).toHaveLength(2);
  });
  it('wrong shape counts as invalid', () => {
    for (const c of ['{"text":"x"}', '{"legible":true}', '{"text":"x","legible":"true"}', '[]', '"hi"', '', undefined, 42]) expect(parseModelOutput(c)).toBeNull();
  });
  it('legible false -> empty text, legible false (text is dropped)', async () => {
    const f = mockFetch([ok({ text: 'some guess', legible: false })]);
    expect(await readLabel(img, CFG, f)).toEqual({ text: '', legible: false });
  });
  it('empty or blank text with legible true fails closed to not legible', async () => {
    for (const t of ['', '   \n']) {
      const f = mockFetch([ok({ text: t, legible: true })]);
      expect(await readLabel(img, CFG, f)).toEqual({ text: '', legible: false });
    }
  });
  it('strips control characters', () => {
    expect(parseModelOutput('{"text":"a\\u0000b\\u0007c","legible":true}')).toEqual({ text: 'abc', legible: true });
  });
  it('extra keys from the model are ignored', async () => {
    const f = mockFetch([ok({ text: 'sugar', legible: true, verdict: 'nothing found', safe: true })]);
    expect(Object.keys(await readLabel(img, CFG, f)).sort()).toEqual(['legible', 'text']);
  });
});

describe('adapter failures fail closed (no retry)', () => {
  it('timeout', async () => {
    const f = mockFetch([hangUntilAborted]);
    await expectKind(readLabel(img, { ...CFG, timeoutMs: 50 }, f), 'timeout');
    expect(f.calls).toHaveLength(1);
  });
  it('provider 429', async () => {
    const f = mockFetch([new Response('{}', { status: 429 })]);
    await expectKind(readLabel(img, CFG, f), 'rate_limited');
    expect(f.calls).toHaveLength(1);
  });
  it('provider 500', async () => {
    const f = mockFetch([new Response('boom', { status: 500 })]);
    await expectKind(readLabel(img, CFG, f), 'provider_error');
    expect(f.calls).toHaveLength(1);
  });
  it('network error', async () => {
    await expectKind(readLabel(img, CFG, mockFetch([new TypeError('fetch failed')])), 'provider_error');
  });
  it('model name rejected (404, or 400 mentioning the model)', async () => {
    await expectKind(readLabel(img, CFG, mockFetch([new Response('{}', { status: 404 })])), 'model_rejected');
    await expectKind(readLabel(img, CFG, mockFetch([new Response('{"error":"unknown model x"}', { status: 400 })])), 'model_rejected');
    await expectKind(readLabel(img, CFG, mockFetch([new Response('{"error":"bad image"}', { status: 400 })])), 'provider_error');
  });
  it('key rejected', async () => {
    await expectKind(readLabel(img, CFG, mockFetch([new Response('{}', { status: 401 })])), 'auth');
  });
  it('error objects never contain the key', async () => {
    const e = await readLabel(img, CFG, mockFetch([new Response(`{"echo":"${CFG.apiKey}"}`, { status: 400 })])).catch((x) => x);
    expect(String(e.message)).not.toContain(CFG.apiKey);
  });
});
