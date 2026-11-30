// Server configuration from environment variables only. Nothing is hardcoded.
// Required: LABEL_API_KEY, LABEL_API_BASE.
// Optional (code defaults below; a value set in the environment, for example in the Vercel project settings, overrides them):
//           LABEL_MODEL (default "gemini-3.5-flash-lite"),
//           LABEL_MODEL_FALLBACKS (default "gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.8-flash"; "none" disables),
//           LABEL_TIME_BUDGET_MS (TOTAL time budget per read, default 25000; LABEL_TIMEOUT_MS is accepted as an old name),
//           LABEL_MAX_IMAGE_BYTES (default 5 MB),
//           RATE_LIMIT_PER_MINUTE (default 10).
// Error messages name variables but never include their values.

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

/** Primary model. LABEL_MODEL overrides it; unset or blank = this default.
 *  Tests pin this value, .env.example, the README, the TRD and the runbook so they cannot drift. */
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

/** Fallback models tried, in order, when the primary model returns 503 / 429 or times out.
 *  A FAST model goes first: the next model in the chain also makes the second read of the double read
 *  before "Nothing found", which happens on most scans.
 *  LABEL_MODEL_FALLBACKS: comma-separated; unset or blank = this default; "none" = no fallbacks. */
export const DEFAULT_FALLBACKS = 'gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.8-flash';

export interface ServerConfig {
  apiKey: string;
  apiBase: string;
  model: string;
  /** Fallback models, in order (never contains the primary model or duplicates). */
  fallbacks: string[];
  /** TOTAL time budget for one read, across all models and retries (default 25 s). */
  timeoutMs: number;
  maxBytes: number;
  ratePerMinute: number;
}

type Env = Record<string, string | undefined>;

function positiveInt(env: Env, name: string, fallback: number): number {
  const raw = env[name]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) throw new ConfigError(`${name} must be a positive integer`);
  return n;
}

export function loadConfig(env: Env): ServerConfig {
  const missing = ['LABEL_API_KEY', 'LABEL_API_BASE'].filter((k) => !env[k]?.trim());
  if (missing.length > 0) throw new ConfigError(`Label reading is not configured: ${missing.join(', ')} not set`);

  const apiBase = env.LABEL_API_BASE!.trim();
  try {
    const u = new URL(apiBase);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('protocol');
  } catch {
    throw new ConfigError('LABEL_API_BASE is not a valid http(s) URL');
  }

  const model = env.LABEL_MODEL?.trim() || DEFAULT_MODEL;
  const rawFallbacks = env.LABEL_MODEL_FALLBACKS?.trim() || DEFAULT_FALLBACKS;
  const fallbacks =
    rawFallbacks.toLowerCase() === 'none'
      ? []
      : [...new Set(rawFallbacks.split(',').map((m) => m.trim()).filter((m) => m && m !== model))];

  return {
    apiKey: env.LABEL_API_KEY!.trim(),
    apiBase: apiBase.replace(/\/+$/, ''),
    model,
    fallbacks,
    timeoutMs: env.LABEL_TIME_BUDGET_MS?.trim() ? positiveInt(env, 'LABEL_TIME_BUDGET_MS', 25_000) : positiveInt(env, 'LABEL_TIMEOUT_MS', 25_000),
    maxBytes: positiveInt(env, 'LABEL_MAX_IMAGE_BYTES', 5 * 1024 * 1024),
    ratePerMinute: positiveInt(env, 'RATE_LIMIT_PER_MINUTE', 10),
  };
}
