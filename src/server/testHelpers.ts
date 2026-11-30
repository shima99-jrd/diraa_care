// Test helpers: a mocked provider (no network) and request builders. Not imported by app code.
import type { ServerConfig } from './config.js';

/** Fallbacks are switched off here so single-model tests stay simple; chain tests set them explicitly. */
export const FAKE_ENV = {
  LABEL_API_KEY: 'test-key-not-real',
  LABEL_API_BASE: 'https://provider.test/v1/',
  LABEL_MODEL: 'test-model',
  LABEL_MODEL_FALLBACKS: 'none',
};

export const CFG: ServerConfig = {
  apiKey: FAKE_ENV.LABEL_API_KEY,
  apiBase: 'https://provider.test/v1',
  model: FAKE_ENV.LABEL_MODEL,
  fallbacks: [],
  timeoutMs: 1000,
  maxBytes: 5 * 1024 * 1024,
  ratePerMinute: 10,
};

export const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
export const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
export const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50]);
export const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);

/** A provider reply whose message content is the given payload (string = sent as-is). */
export function ok(payload: unknown): Response {
  const content = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
}

export type Step = Response | Error | ((init: RequestInit) => Promise<Response>);

/** Mock fetch that plays the given steps in order and records calls. */
export function mockFetch(steps: Step[]) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fn = (async (url: string | URL | Request, init: RequestInit = {}) => {
    calls.push({ url: String(url), init });
    const step = steps[Math.min(calls.length - 1, steps.length - 1)];
    if (step instanceof Error) throw step;
    if (typeof step === 'function') return step(init);
    return step.clone();
  }) as typeof fetch;
  return Object.assign(fn, { calls });
}

/** A fetch that never answers until its abort signal fires (to test timeouts). */
export const hangUntilAborted: Step = (init) =>
  new Promise((_, reject) => {
    init.signal?.addEventListener('abort', () => reject(init.signal!.reason ?? new DOMException('aborted', 'AbortError')));
  });

export function imageRequest(
  bytes: Uint8Array | null,
  opts: { type?: string; origin?: string | null; ip?: string; method?: string; headers?: Record<string, string>; url?: string } = {},
): Request {
  const headers: Record<string, string> = { ...(opts.headers ?? {}) };
  headers['content-type'] = opts.type !== undefined ? opts.type : 'image/jpeg';
  if (opts.origin !== null) headers.origin = opts.origin ?? 'https://app.test';
  headers['x-forwarded-for'] = opts.ip ?? '203.0.113.7';
  const method = opts.method ?? 'POST';
  return new Request(opts.url ?? 'https://app.test/api/read-label', {
    method,
    headers,
    body: method === 'POST' && bytes ? (bytes as BodyInit) : undefined,
  });
}
