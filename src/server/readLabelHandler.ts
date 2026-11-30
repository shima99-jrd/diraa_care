// POST /api/read-label: one image in, { text, legible } out.
// Platform-independent (Web Request/Response) so it can be tested without a server.
//
// Privacy: the image and the extracted text are never stored or logged. Logs hold only status,
// latency, model name and a call counter. The user's profile is never part of any request.
// The output is plain data: it is returned as JSON, never rendered as HTML, never used to build
// sentences or to choose rules (the matching engine does that from the rules table).
import { ConfigError, loadConfig, type ServerConfig } from './config.js';
import { ProviderError, type ImageMime } from './labelProvider.js';
import { RateLimiter, stats } from './rateLimit.js';
import { serverRules } from './rules.js';
import { readLabelVerified, type PassAttempt } from './verifiedRead.js';
import type { Rule } from '../engine/schema.js';

export interface Deps {
  env: Record<string, string | undefined>;
  limiter: RateLimiter;
  fetchImpl?: typeof fetch;
  /** Rules used to decide whether a second read is needed (default: the bundled rules). */
  rules?: Rule[];
  /** Receives one log object per request. Default: console.log as JSON. */
  log?: (entry: Record<string, unknown>) => void;
}

const ALLOWED_TYPES = new Set<string>(['image/jpeg', 'image/png', 'image/webp']);

function json(status: number, body: unknown, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extra,
    },
  });
}

/** Detect the real image type from the first bytes (the Content-Type header alone is not trusted). */
export function sniffImage(b: Uint8Array): ImageMime | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a)
    return 'image/png';
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

/** Read the body but stop as soon as it exceeds the limit. */
async function readCapped(req: Request, max: number): Promise<Uint8Array | 'too_large'> {
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      return 'too_large';
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

/** Same-origin only: no CORS headers are ever sent, and cross-site browser requests are refused. */
function isCrossOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return true;
  const site = req.headers.get('sec-fetch-site');
  return site === 'cross-site';
}

function clientKey(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
}

export async function handleReadLabel(req: Request, deps: Deps): Promise<Response> {
  const started = Date.now();
  const log = deps.log ?? ((e) => console.log(JSON.stringify(e)));
  let model: string | null = null;
  let reads = 0; // provider reads made for this scan (1, or 2 when Nothing found needed a second read)
  // Every provider attempt of this scan: model, time used, time allowed, result kind. No text, no image.
  const attempts: PassAttempt[] = [];
  const done = (status: number, outcome: string, res: Response) => {
    log({ event: 'read-label', status, outcome, latencyMs: Date.now() - started, model, reads, attempts, requests: stats.requests, providerCalls: stats.providerCalls });
    return res;
  };

  if (req.method !== 'POST') return done(405, 'method_not_allowed', json(405, { error: 'method_not_allowed' }, { allow: 'POST' }));
  stats.requests += 1;
  if (isCrossOrigin(req)) return done(403, 'cross_origin', json(403, { error: 'forbidden' }));

  let cfg: ServerConfig;
  try {
    cfg = loadConfig(deps.env);
    model = cfg.model;
  } catch (e) {
    if (e instanceof ConfigError) return done(500, 'config_error', json(500, { error: 'config_error', message: e.message }));
    throw e;
  }

  const rl = deps.limiter.check(clientKey(req), cfg.ratePerMinute);
  if (!rl.allowed) return done(429, 'rate_limited', json(429, { error: 'rate_limited' }, { 'retry-after': String(rl.retryAfterSec) }));

  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_TYPES.has(type)) return done(415, 'unsupported_type', json(415, { error: 'unsupported_media_type' }));

  const declared = Number(req.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > cfg.maxBytes) return done(413, 'too_large', json(413, { error: 'image_too_large' }));

  const bytes = await readCapped(req, cfg.maxBytes);
  if (bytes === 'too_large') return done(413, 'too_large', json(413, { error: 'image_too_large' }));
  if (bytes.length === 0) return done(400, 'empty_body', json(400, { error: 'empty_body' }));

  const real = sniffImage(bytes);
  if (real === null || real !== type) return done(415, 'unsupported_type', json(415, { error: 'unsupported_media_type' }));

  try {
    stats.providerCalls += 1;
    // ?kind=medicine reads a medicine box or leaflet (name and active ingredient only). Both kinds are read twice
    // on every legible scan, because the server never sees the profile (see verifiedRead.ts).
    const medicine = new URL(req.url).searchParams.get('kind') === 'medicine';
    const { result, model: used, verify } = await readLabelVerified({ bytes, mimeType: real }, cfg, deps.rules ?? serverRules, deps.fetchImpl, Date.now, (a) => attempts.push(a), undefined, { medicine, verifyAlways: true });
    model = used; // log which model actually answered (never sent to the client)
    reads = verify === undefined ? 1 : 2;
    // Response is { text, legible } whatever the label said, plus verify (the second read, or null if it
    // failed) ONLY when the first read found nothing and a second read was required.
    const body: { text: string; legible: boolean; verify?: { text: string; legible: boolean } | null } = { text: result.text, legible: result.legible };
    if (verify !== undefined) body.verify = verify ? { text: verify.text, legible: verify.legible } : null;
    return done(200, result.legible ? 'ok' : 'not_legible', json(200, body));
  } catch (e) {
    if (!(e instanceof ProviderError)) return done(500, 'internal_error', json(500, { error: 'internal_error' }));
    // Fail closed: nothing is read, so no result is produced.
    switch (e.kind) {
      case 'invalid_output':
        return done(200, 'invalid_output', json(200, { text: '', legible: false })); // client shows Retake
      case 'timeout':
        return done(504, 'timeout', json(504, { error: 'timeout' }));
      case 'rate_limited':
        return done(503, 'provider_busy', json(503, { error: 'provider_busy' }));
      default:
        return done(502, e.kind, json(502, { error: 'provider_error' }));
    }
  }
}
