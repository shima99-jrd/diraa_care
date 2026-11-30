import { describe, expect, it } from 'vitest';
import { RateLimiter } from './rateLimit';
import { handleHealth, resetHealthCache, type HealthDeps } from './healthHandler';
import { FAKE_ENV, hangUntilAborted, mockFetch, type Step } from './testHelpers';

const SECRET_ENV = { LABEL_API_KEY: 'super-secret-key-9876', LABEL_API_BASE: 'https://hidden-provider.example/v1beta/openai/', LABEL_MODEL: 'hidden-model-name' };

function run(steps: Step[], env: HealthDeps['env'] = SECRET_ENV, opts: Partial<HealthDeps> = {}, ip = '198.51.100.9') {
  const fetchImpl = mockFetch(steps);
  let cache: HealthDeps['cache'] = null;
  const deps: HealthDeps = { env, limiter: new RateLimiter(), fetchImpl, cache, setCache: (c) => (cache = c), ...opts };
  const call = async (init: { method?: string; headers?: Record<string, string> } = {}) => {
    const res = await handleHealth(new Request('https://app.test/api/health', { method: init.method ?? 'GET', headers: { 'x-forwarded-for': ip, ...(init.headers ?? {}) } }), { ...deps, cache });
    return { res, text: await res.clone().text(), body: await res.json() };
  };
  return { call, fetchImpl, deps };
}
const okModels = () => new Response('{"data":[{"id":"hidden-model-name"}]}', { status: 200 });

describe('GET /api/health returns only booleans', () => {
  it('config present and provider reachable', async () => {
    const { call, fetchImpl } = run([okModels()]);
    const { res, body } = await call();
    expect(res.status).toBe(200);
    expect(body).toEqual({ ok: true, config: true, provider: true });
    expect(fetchImpl.calls).toHaveLength(1);
    expect(fetchImpl.calls[0].url).toBe('https://hidden-provider.example/v1beta/openai/models');
  });

  it('every value in the response is a boolean, and nothing secret is ever included', async () => {
    for (const steps of [[okModels()], [new Response('boom', { status: 503 })], [new Error('network down')]] as Step[][]) {
      const { text, body } = await run(steps).call();
      for (const v of Object.values(body)) expect(typeof v).toBe('boolean');
      for (const secret of ['super-secret-key', 'hidden-provider', 'example', 'hidden-model', 'Bearer', 'models', 'v1beta']) expect(text).not.toContain(secret);
    }
  });

  it('config missing -> config false, provider false, and the provider is not called', async () => {
    // (the model has a code default, so a missing LABEL_MODEL is not a config problem; see defaults.test.ts)
    for (const env of [{}, { ...SECRET_ENV, LABEL_API_BASE: '' }, { ...SECRET_ENV, LABEL_API_KEY: '' }, { ...SECRET_ENV, LABEL_API_BASE: 'not a url' }]) {
      const { call, fetchImpl } = run([okModels()], env);
      const { body, text } = await call();
      expect(body).toEqual({ ok: false, config: false, provider: false });
      expect(fetchImpl.calls).toHaveLength(0);
      expect(text).not.toContain('LABEL_'); // not even the variable names
    }
  });

  it('provider failures -> provider false (503, 401, 404, network error, timeout)', async () => {
    for (const step of [new Response('', { status: 503 }), new Response('', { status: 401 }), new Response('', { status: 404 }), new TypeError('fetch failed')] as Step[]) {
      expect((await run([step]).call()).body).toEqual({ ok: false, config: true, provider: false });
    }
  });

  it('a hanging provider times out and reports provider false', async () => {
    const t0 = Date.now();
    const { body } = await run([hangUntilAborted], SECRET_ENV, { checkTimeoutMs: 60 }).call();
    expect(body).toEqual({ ok: false, config: true, provider: false });
    expect(Date.now() - t0).toBeLessThan(2000);
  });

  it('the provider result is cached for 30 s, then checked again', async () => {
    let t = 1_000_000;
    const fetchImpl = mockFetch([okModels(), new Response('', { status: 503 })]);
    let cache: HealthDeps['cache'] = null;
    const deps: HealthDeps = { env: SECRET_ENV, limiter: new RateLimiter(), fetchImpl, now: () => t, setCache: (c) => (cache = c) };
    const get = async () => (await handleHealth(new Request('https://app.test/api/health', { headers: { 'x-forwarded-for': '1.1.1.1' } }), { ...deps, cache })).json();
    expect((await get()).provider).toBe(true);
    t += 10_000;
    expect((await get()).provider).toBe(true); // cached
    expect(fetchImpl.calls).toHaveLength(1);
    t += 25_000;
    expect((await get()).provider).toBe(false); // re-checked
    expect(fetchImpl.calls).toHaveLength(2);
  });

  it('POST -> 405, cross-site browser request -> 403, no CORS headers', async () => {
    const { call } = run([okModels()]);
    expect((await call({ method: 'POST' })).res.status).toBe(405);
    const cross = await call({ headers: { 'sec-fetch-site': 'cross-site' } });
    expect(cross.res.status).toBe(403);
    expect(cross.res.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('is rate limited per IP', async () => {
    const { call } = run([okModels()], SECRET_ENV, {}, '203.0.113.50');
    const statuses: number[] = [];
    for (let i = 0; i < 14; i++) statuses.push((await call()).res.status);
    expect(statuses.slice(0, 12).every((s) => s === 200)).toBe(true);
    expect(statuses.slice(12)).toEqual([429, 429]);
  });

  it('works with the test env too, and resetHealthCache exists for the module cache', async () => {
    resetHealthCache();
    expect((await run([okModels()], FAKE_ENV).call()).body.config).toBe(true);
  });
});
