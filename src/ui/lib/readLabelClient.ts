// Browser side of POST /api/read-label. Sends ONLY the image (never the profile).
// The response is validated; anything unexpected is an error, never a guess.
import { z } from 'zod';

export type ReadFailure = 'offline' | 'network' | 'timeout' | 'busy' | 'rate_limited' | 'too_large' | 'bad_type' | 'config' | 'server';
export type ReadOutcome = { ok: true; text: string; legible: boolean } | { ok: false; kind: ReadFailure };

const Body = z.object({ text: z.string(), legible: z.boolean() });

/** Client-side limit; the server has its own total budget (25 s by default). */
export const CLIENT_TIMEOUT_MS = 35_000;

export async function readLabelRequest(blob: Blob, signal: AbortSignal, fetchImpl: typeof fetch = fetch): Promise<ReadOutcome> {
  const timeout = AbortSignal.timeout(CLIENT_TIMEOUT_MS);
  const combined = AbortSignal.any([signal, timeout]);
  let res: Response;
  try {
    res = await fetchImpl('/api/read-label', {
      method: 'POST',
      headers: { 'content-type': blob.type || 'image/jpeg' },
      body: blob,
      signal: combined,
    });
  } catch (e) {
    if (signal.aborted) throw e; // the user cancelled: the caller handles it
    if (timeout.aborted) return { ok: false, kind: 'timeout' };
    return { ok: false, kind: typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'network' };
  }
  if (res.status === 200) {
    try {
      const parsed = Body.safeParse(await res.json());
      return parsed.success ? { ok: true, text: parsed.data.text, legible: parsed.data.legible } : { ok: false, kind: 'server' };
    } catch {
      return { ok: false, kind: 'server' };
    }
  }
  if (res.status === 413) return { ok: false, kind: 'too_large' };
  if (res.status === 415) return { ok: false, kind: 'bad_type' };
  if (res.status === 429) return { ok: false, kind: 'rate_limited' };
  if (res.status === 504) return { ok: false, kind: 'timeout' };
  if (res.status === 503) return { ok: false, kind: 'busy' };
  if (res.status === 500) return { ok: false, kind: 'config' };
  return { ok: false, kind: 'server' };
}
