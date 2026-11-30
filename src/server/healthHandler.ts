// GET /api/health: answers two questions with booleans only.
//   config   : are LABEL_API_KEY, LABEL_API_BASE and LABEL_MODEL set and valid?
//   provider : does the provider answer an authenticated request (GET {base}/models)?
// It NEVER returns the key, the URL, the model name, an error message or any other detail.
// The provider check is cached for 30 s and rate limited, so reloading the page cannot hammer the provider.
import { loadConfig, type ServerConfig } from './config.js';
import { RateLimiter } from './rateLimit.js';

export interface HealthDeps {
  env: Record<string, string | undefined>;
  limiter: RateLimiter;
  fetchImpl?: typeof fetch;
  now?: () => number;
  /** Provider check timeout in ms (default 5000). */
  checkTimeoutMs?: number;
  /** Cache shared between calls (module-level in production). */
  cache?: { at: number; provider: boolean } | null;
  setCache?: (c: { at: number; provider: boolean }) => void;
}

const CACHE_MS = 30_000;
const CHECK_TIMEOUT_MS = 5_000;
const PER_MINUTE = 12;

let moduleCache: { at: number; provider: boolean } | null = null;
export const resetHealthCache = () => {
  moduleCache = null;
};

function json(status: number, body: unknown, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
  });
}

async function providerReachable(cfg: ServerConfig, fetchImpl: typeof fetch, timeoutMs: number): Promise<boolean> {
  try {
    const res = await fetchImpl(`${cfg.apiBase}/models`, {
      method: 'GET',
      headers: { authorization: `Bearer ${cfg.apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    void res.body?.cancel().catch(() => {}); // the answer is not read or kept (not awaited: nothing depends on it)
    return res.ok;
  } catch {
    return false;
  }
}

export async function handleHealth(req: Request, deps: HealthDeps): Promise<Response> {
  if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' }, { allow: 'GET' });
  if (req.headers.get('sec-fetch-site') === 'cross-site') return json(403, { error: 'forbidden' });

  const key = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const rl = deps.limiter.check(`health:${key}`, PER_MINUTE);
  if (!rl.allowed) return json(429, { error: 'rate_limited' }, { 'retry-after': String(rl.retryAfterSec) });

  let cfg: ServerConfig;
  try {
    cfg = loadConfig(deps.env);
  } catch {
    return json(200, { ok: false, config: false, provider: false });
  }

  const now = (deps.now ?? Date.now)();
  const cache = deps.cache !== undefined ? deps.cache : moduleCache;
  let provider: boolean;
  if (cache && now - cache.at < CACHE_MS) {
    provider = cache.provider;
  } else {
    provider = await providerReachable(cfg, deps.fetchImpl ?? fetch, deps.checkTimeoutMs ?? CHECK_TIMEOUT_MS);
    const fresh = { at: now, provider };
    if (deps.setCache) deps.setCache(fresh);
    else moduleCache = fresh;
  }
  return json(200, { ok: provider, config: true, provider });
}
