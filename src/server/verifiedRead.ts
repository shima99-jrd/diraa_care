// One scan = one upload = one or two reads.
// First read (model chain, as before). If the engine finds NOTHING in it, a second read of the same image is
// made before "Nothing found" can be shown (see src/engine/doubleRead.ts for the full rule).
//
// Second read, HEDGED: production data (30 Nov 2026) showed the first read is fast and steady (about 1 s) but
// the NEXT model in the chain answers in 1 to 2 s about half the time and hangs until its timeout the rest of
// the time, so waiting for each model's full time share could use the whole 25 s budget and end in Retake.
// So the candidates start one after another, HEDGE_MS apart (or at once when one fails), they run side by side,
// and the FIRST answer wins; the others are cancelled. Candidates, in order:
//   1. the next model in the chain after the one that answered the first read (wrapping round): the most independent read,
//   2. then the same model as the first read with a different prompt (SECOND_PASS_PROMPT), which is
//      less independent but fast and steady (6 of 6 in production, about 1 s). It is also the only candidate
//      when just one model is configured,
//   3. then the remaining models of the chain.
// A failed or slow candidate never blocks the next one. If nobody answers in time the second read is null and
// the browser shows Retake (fail closed). A first read that finds an Alert or Uncertain, or cannot read the
// label, needs no second read.
// Time: LABEL_TIME_BUDGET_MS is the TOTAL for the whole scan (both reads). The second read gets what is left.
import { matchIngredients } from '../engine/match.js';
import type { Rule } from '../engine/schema.js';
import type { ServerConfig } from './config.js';
import { MEDICINE_PROMPT, MEDICINE_SECOND_PASS_PROMPT, ProviderError, readLabel, readLabelChain, SECOND_PASS_PROMPT, type Attempt, type ImageMime, type ReadResult } from './labelProvider.js';
import { stats } from './rateLimit.js';

/** Below this much remaining time the second read is not attempted (it would only time out). */
export const MIN_SECOND_READ_MS = 2000;

/** Start the next second-read candidate this long after the previous one if nobody has answered yet.
 *  Healthy answers took 1 to 2 s in production; anything slower is probably hanging. */
export const SECOND_READ_HEDGE_MS = 1500;

export interface VerifiedRead {
  result: ReadResult;
  /** Model that answered the first read. */
  model: string;
  /** undefined = no second read was needed; null = it was needed but failed; otherwise the second read. */
  verify?: ReadResult | null;
  verifyModel?: string;
}

/** An attempt tagged with the read it belongs to (1 = first read, 2 = second read). */
export type PassAttempt = Attempt & { pass: 1 | 2 };

interface Candidate {
  model: string;
  prompt?: string;
}

/** Run the candidates hedged (see the top of this file). Resolves with the first answer, or null. */
function hedgedRead(
  image: { bytes: Uint8Array; mimeType: ImageMime },
  cfg: ServerConfig,
  candidates: Candidate[],
  remainingMs: number,
  fetchImpl: typeof fetch,
  now: () => number,
  record: (a: Attempt) => void,
  hedgeMs: number,
): Promise<{ result: ReadResult; model: string } | null> {
  return new Promise((resolve) => {
    const controller = new AbortController();
    const deadline = now() + remainingMs;
    let next = 0;
    let running = 0;
    let settled = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    // Candidates that have been started and not yet recorded, so a cancelled one is logged at once
    // (before the result is returned), not whenever its aborted request happens to reject.
    const inflight = new Set<{ model: string; started: number; budgetMs: number; recorded: boolean }>();

    const finish = (value: { result: ReadResult; model: string } | null) => {
      if (settled) return;
      settled = true;
      if (timer) clearInterval(timer);
      for (const e of inflight) {
        if (!e.recorded) {
          e.recorded = true;
          record({ model: e.model, ms: now() - e.started, budgetMs: e.budgetMs, result: 'cancelled' });
        }
      }
      controller.abort(); // cancel the candidates that are still running
      resolve(value);
    };

    const launch = () => {
      if (settled || next >= candidates.length) return;
      const left = deadline - now();
      if (left < 500) {
        if (running === 0) finish(null);
        return;
      }
      const c = candidates[next++];
      running++;
      stats.providerCalls += 1;
      const started = now();
      const entry = { model: c.model, started, budgetMs: left, recorded: false };
      inflight.add(entry);
      readLabel(image, { ...cfg, model: c.model, timeoutMs: left }, fetchImpl, { systemPrompt: c.prompt, signal: controller.signal })
        .then((result) => {
          entry.recorded = true;
          inflight.delete(entry);
          record({ model: c.model, ms: now() - started, budgetMs: left, result: 'ok' });
          finish({ result, model: c.model });
        })
        .catch((e) => {
          const kind = e instanceof ProviderError ? e.kind : 'internal_error';
          const status = e instanceof ProviderError ? e.status : undefined;
          if (!entry.recorded) {
            entry.recorded = true;
            record({ model: c.model, ms: now() - started, budgetMs: left, result: kind, ...(status ? { status } : {}) });
          }
          inflight.delete(entry);
          running--;
          if (settled) return;
          // A failure starts the next candidate straight away; with none left and none running, give up.
          if (next < candidates.length) launch();
          else if (running === 0) finish(null);
        });
    };

    timer = setInterval(launch, hedgeMs);
    launch();
  });
}

export async function readLabelVerified(
  image: { bytes: Uint8Array; mimeType: ImageMime },
  cfg: ServerConfig,
  rules: Rule[],
  fetchImpl: typeof fetch = fetch,
  now: () => number = Date.now,
  onAttempt?: (a: PassAttempt) => void,
  hedgeMs: number = SECOND_READ_HEDGE_MS,
  opts: { medicine?: boolean; verifyAlways?: boolean } = {},
): Promise<VerifiedRead> {
  const deadline = now() + cfg.timeoutMs;
  const rec = (pass: 1 | 2) => (a: Attempt) => onAttempt?.({ pass, ...a });
  const basePrompt = opts.medicine ? MEDICINE_PROMPT : undefined;
  const altPromptText = opts.medicine ? MEDICINE_SECOND_PASS_PROMPT : SECOND_PASS_PROMPT;
  const first = await readLabelChain(image, cfg, fetchImpl, now, rec(1), basePrompt); // throws ProviderError: handled by the caller
  if (!first.result.legible) return { result: first.result, model: first.model };
  // The server never sees the user's profile, so it cannot know which rules apply to this user. For a food label
  // it therefore makes the second read on every legible scan (verifyAlways), and the browser decides, with the
  // profile's rules, whether the second read is needed. A medicine is always read twice.
  if (!opts.medicine && !opts.verifyAlways) {
    const m1 = matchIngredients(first.result.text, rules, { legible: true });
    if (m1.outcome !== 'nothing_found') return { result: first.result, model: first.model };
  }

  // Nothing found in the first read: a second read is required.
  const remaining = deadline - now();
  if (remaining < MIN_SECOND_READ_MS) {
    onAttempt?.({ pass: 2, model: '-', ms: 0, budgetMs: remaining, result: 'skipped_no_time' });
    return { result: first.result, model: first.model, verify: null };
  }

  const models = [cfg.model, ...cfg.fallbacks];
  const i = Math.max(0, models.indexOf(first.model));
  const others = [...models.slice(i + 1), ...models.slice(0, i)]; // next model first
  // Next model first (most independent), then the same model with a different prompt (fast and steady), then the rest.
  const altPrompt: Candidate = { model: first.model, prompt: altPromptText };
  const other = (model: string): Candidate => ({ model, prompt: basePrompt });
  const candidates: Candidate[] = others.length > 0 ? [other(others[0]), altPrompt, ...others.slice(1).map(other)] : [altPrompt];

  const second = await hedgedRead(image, cfg, candidates, remaining, fetchImpl, now, rec(2), hedgeMs);
  if (!second) return { result: first.result, model: first.model, verify: null };
  return { result: first.result, model: first.model, verify: second.result, verifyModel: second.model };
}
