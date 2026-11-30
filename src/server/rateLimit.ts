// Simple per-IP rate limit, fixed one-minute window, held in memory.
//
// KNOWN LIMIT (demo level): serverless instances do not share memory, so each instance counts on its
// own and the real limit is roughly (limit x number of warm instances). A cold start resets counts.
// Proper fix for later: a shared store (Vercel KV / Upstash Redis, or the Postgres api_usage table
// planned for Phase 4) keyed by a hash of the IP, plus a global daily cap to protect the provider quota.

export class RateLimiter {
  private hits = new Map<string, { windowStart: number; count: number }>();

  constructor(
    private windowMs = 60_000,
    private now: () => number = Date.now,
  ) {}

  check(key: string, limit: number): { allowed: boolean; retryAfterSec: number } {
    const t = this.now();
    if (this.hits.size > 5000) this.prune(t);
    const h = this.hits.get(key);
    if (!h || t - h.windowStart >= this.windowMs) {
      this.hits.set(key, { windowStart: t, count: 1 });
      return { allowed: true, retryAfterSec: 0 };
    }
    h.count += 1;
    if (h.count > limit) return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((h.windowStart + this.windowMs - t) / 1000)) };
    return { allowed: true, retryAfterSec: 0 };
  }

  private prune(t: number) {
    for (const [k, h] of this.hits) if (t - h.windowStart >= this.windowMs) this.hits.delete(k);
  }
}

/** Shared instance for the running function. */
export const defaultLimiter = new RateLimiter();

/** Call counter shown in logs (per instance; see the known limit above). */
export const stats = { requests: 0, providerCalls: 0 };
