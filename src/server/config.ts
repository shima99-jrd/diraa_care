// Server configuration from environment variables only. Nothing is hardcoded.
// Required: LABEL_API_KEY, LABEL_API_BASE, LABEL_MODEL.
// Optional: LABEL_TIMEOUT_MS (default 20000), LABEL_MAX_IMAGE_BYTES (default 5 MB), RATE_LIMIT_PER_MINUTE (default 10).
// Error messages name variables but never include their values.

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

export interface ServerConfig {
  apiKey: string;
  apiBase: string;
  model: string;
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
  const missing = ['LABEL_API_KEY', 'LABEL_API_BASE', 'LABEL_MODEL'].filter((k) => !env[k]?.trim());
  if (missing.length > 0) throw new ConfigError(`Label reading is not configured: ${missing.join(', ')} not set`);

  const apiBase = env.LABEL_API_BASE!.trim();
  try {
    const u = new URL(apiBase);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('protocol');
  } catch {
    throw new ConfigError('LABEL_API_BASE is not a valid http(s) URL');
  }

  return {
    apiKey: env.LABEL_API_KEY!.trim(),
    apiBase: apiBase.replace(/\/+$/, ''),
    model: env.LABEL_MODEL!.trim(),
    timeoutMs: positiveInt(env, 'LABEL_TIMEOUT_MS', 20_000),
    maxBytes: positiveInt(env, 'LABEL_MAX_IMAGE_BYTES', 5 * 1024 * 1024),
    ratePerMinute: positiveInt(env, 'RATE_LIMIT_PER_MINUTE', 10),
  };
}
