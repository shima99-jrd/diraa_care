// One scan = one upload = one or two reads.
// First read (model chain, as before). If the engine finds NOTHING in it, a second read of the same image is
// made before "Nothing found" can be shown (see src/engine/doubleRead.ts for the full rule):
//   - with the NEXT model in the chain (after the one that answered, wrapping round), or
//   - with the same model and a different prompt if only one model is configured.
// The second read is best effort: any provider failure gives `verify: null`, and the browser then shows Retake.
// A first read that finds an Alert or Uncertain, or cannot read the label, needs no second read.
// Time: LABEL_TIME_BUDGET_MS is the TOTAL for the whole scan (both reads). The second read gets what is left.
import { matchIngredients } from '../engine/match.js';
import type { Rule } from '../engine/schema.js';
import type { ServerConfig } from './config.js';
import { ProviderError, readLabel, readLabelChain, SECOND_PASS_PROMPT, type ImageMime, type ReadResult } from './labelProvider.js';
import { stats } from './rateLimit.js';

/** Below this much remaining time the second read is not attempted (it would only time out). */
export const MIN_SECOND_READ_MS = 2000;

export interface VerifiedRead {
  result: ReadResult;
  /** Model that answered the first read. */
  model: string;
  /** undefined = no second read was needed; null = it was needed but failed; otherwise the second read. */
  verify?: ReadResult | null;
  verifyModel?: string;
}

export async function readLabelVerified(
  image: { bytes: Uint8Array; mimeType: ImageMime },
  cfg: ServerConfig,
  rules: Rule[],
  fetchImpl: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<VerifiedRead> {
  const deadline = now() + cfg.timeoutMs;
  const first = await readLabelChain(image, cfg, fetchImpl, now); // throws ProviderError: handled by the caller
  if (!first.result.legible) return { result: first.result, model: first.model };
  const m1 = matchIngredients(first.result.text, rules, { legible: true });
  if (m1.outcome !== 'nothing_found') return { result: first.result, model: first.model };

  // Nothing found in the first read: a second read is required.
  const remaining = deadline - now();
  if (remaining < MIN_SECOND_READ_MS) return { result: first.result, model: first.model, verify: null };

  const models = [cfg.model, ...cfg.fallbacks];
  const i = Math.max(0, models.indexOf(first.model));
  const others = [...models.slice(i + 1), ...models.slice(0, i)]; // next model first
  stats.providerCalls += 1;
  try {
    if (others.length > 0) {
      const second = await readLabelChain(image, { ...cfg, model: others[0], fallbacks: others.slice(1), timeoutMs: remaining }, fetchImpl, now);
      return { result: first.result, model: first.model, verify: second.result, verifyModel: second.model };
    }
    // Only one model: same model, different prompt.
    const second = await readLabel(image, { ...cfg, timeoutMs: remaining }, fetchImpl, { systemPrompt: SECOND_PASS_PROMPT });
    return { result: first.result, model: first.model, verify: second, verifyModel: first.model };
  } catch (e) {
    if (e instanceof ProviderError) return { result: first.result, model: first.model, verify: null };
    throw e;
  }
}
