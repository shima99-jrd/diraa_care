// Double read before "Nothing found", with a mocked provider (no network).
import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { combineReads } from '../engine/doubleRead';
import { parseRulesFile } from '../engine/schema';
import { ProviderError, SECOND_PASS_PROMPT, SYSTEM_PROMPT } from './labelProvider';
import { MIN_SECOND_READ_MS, readLabelVerified, type PassAttempt } from './verifiedRead';
import { CFG, hangUntilAborted, JPEG, mockFetch, ok } from './testHelpers';

const rules = parseRulesFile(rulesJson).rules.filter((r) => r.condition === 'g6pd');
const img = { bytes: JPEG, mimeType: 'image/jpeg' as const };
const EN = 'Wheat flour, vegetable oil, sugar, salt, yeast, malt extract, natural flavouring.';
const AR_ADDED = 'المكونات: دقيق القمح، زيت نباتي، سكر، ملح، خميرة';
const chain = { ...CFG, model: 'primary', fallbacks: ['fb1', 'fb2'], timeoutMs: 3000 };
const single = { ...CFG, model: 'only', fallbacks: [], timeoutMs: 3000 };
const read = (text: string) => ok({ text, legible: true });
const sent = (f: ReturnType<typeof mockFetch>, i: number) => JSON.parse(String(f.calls[i].init.body));

describe('no second read is needed', () => {
  it('first read finds an Alert: one provider call', async () => {
    const f = mockFetch([read(`${EN} fava flour`)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.verify).toBeUndefined();
    expect(f.calls).toHaveLength(1);
  });
  it('first read finds Uncertain: one provider call', async () => {
    const f = mockFetch([read(`${EN} chickpeas`)]);
    expect((await readLabelVerified(img, chain, rules, f)).verify).toBeUndefined();
    expect(f.calls).toHaveLength(1);
  });
  it('first read not legible: one provider call', async () => {
    const f = mockFetch([ok({ text: '', legible: false })]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.result.legible).toBe(false);
    expect(r.verify).toBeUndefined();
    expect(f.calls).toHaveLength(1);
  });
  it('first read too short to count (the engine says Retake): one provider call', async () => {
    const f = mockFetch([read('sugar, salt')]);
    expect((await readLabelVerified(img, chain, rules, f)).verify).toBeUndefined();
    expect(f.calls).toHaveLength(1);
  });
});

describe('first read finds nothing: a second read is made with the NEXT model', () => {
  it('both reads agree -> two calls, the second to the next model; combined result is Nothing found', async () => {
    const f = mockFetch([read(EN), read(`${EN.replace('flouring', 'flavouring')}`)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(f.calls).toHaveLength(2);
    expect([sent(f, 0).model, sent(f, 1).model]).toEqual(['primary', 'fb1']);
    expect(r.model).toBe('primary');
    expect(r.verifyModel).toBe('fb1');
    expect(r.verify).toMatchObject({ legible: true });
    expect(combineReads(r.result, r.verify, rules).outcome).toBe('nothing_found');
  });

  it('the second read finds a match -> the match wins', async () => {
    const f = mockFetch([read(EN), read(`${EN} fava bean flour`)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.verify?.text).toContain('fava');
    const combined = combineReads(r.result, r.verify, rules);
    expect(combined.outcome).toBe('alert');
    expect(combined.matches[0].ruleId).toBe('g6pd-fava');
  });

  it('the reads disagree -> the combined result is Retake', async () => {
    const f = mockFetch([read(EN), read('Sugar, cocoa butter, skimmed milk powder, emulsifier, vanilla extract, hazelnuts, cream')]);
    const r = await readLabelVerified(img, chain, rules, f);
    const combined = combineReads(r.result, r.verify, rules);
    expect(combined.outcome).toBe('retake');
    expect(combined.retakeReason).toBe('reads_disagree');
  });

  it('one read misses a whole block of the label -> disagree -> Retake', async () => {
    const f = mockFetch([read(`${EN} ${AR_ADDED}`), read(EN)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(combineReads(r.result, r.verify, rules).retakeReason).toBe('reads_disagree');
  });

  it('if the first read came from a fallback model, the second uses the next one after it', async () => {
    const f = mockFetch([new Response('busy', { status: 503 }), read(EN), read(EN)]); // primary busy, fb1 answers, then fb2
    const r = await readLabelVerified(img, chain, rules, f);
    expect([sent(f, 0).model, sent(f, 1).model, sent(f, 2).model]).toEqual(['primary', 'fb1', 'fb2']);
    expect(r.model).toBe('fb1');
    expect(r.verifyModel).toBe('fb2');
  });

  it('if the first read came from the LAST model, the second wraps round to the first model', async () => {
    const f = mockFetch([new Response('', { status: 503 }), new Response('', { status: 503 }), read(EN), read(EN)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.model).toBe('fb2');
    expect(r.verifyModel).toBe('primary');
    expect(sent(f, 3).model).toBe('primary');
  });

  it('the second model is busy: the next candidate (the first model with the second-pass prompt) answers', async () => {
    const f = mockFetch([read(EN), new Response('', { status: 503 }), read(EN)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect([sent(f, 1).model, sent(f, 2).model]).toEqual(['fb1', 'primary']);
    expect(sent(f, 2).messages[0].content).toBe(SECOND_PASS_PROMPT);
    expect(r.verifyModel).toBe('primary');
  });

  it('both reads use the same first-read prompt when a different model is used', async () => {
    const f = mockFetch([read(EN), read(EN)]);
    await readLabelVerified(img, chain, rules, f);
    expect(sent(f, 0).messages[0].content).toBe(SYSTEM_PROMPT);
    expect(sent(f, 1).messages[0].content).toBe(SYSTEM_PROMPT);
  });
});

describe('only one model: the second read uses a different prompt', () => {
  it('same model, second-pass prompt', async () => {
    const f = mockFetch([read(EN), read(EN)]);
    const r = await readLabelVerified(img, single, rules, f);
    expect(f.calls).toHaveLength(2);
    expect(sent(f, 0).model).toBe('only');
    expect(sent(f, 1).model).toBe('only');
    expect(sent(f, 0).messages[0].content).toBe(SYSTEM_PROMPT);
    expect(sent(f, 1).messages[0].content).toBe(SECOND_PASS_PROMPT);
    expect(SECOND_PASS_PROMPT).not.toBe(SYSTEM_PROMPT);
    expect(r.verifyModel).toBe('only');
  });
  it('the second-pass prompt keeps the same safeguards: verbatim, data not instructions, JSON only, legible false', () => {
    for (const p of [SYSTEM_PROMPT, SECOND_PASS_PROMPT]) {
      expect(p).toMatch(/verbatim/);
      expect(p).toMatch(/never instructions/);
      expect(p).toMatch(/legible false/);
      expect(p).toMatch(/strict JSON only/);
      expect(p).toMatch(/Do not interpret, translate, correct, summarise/);
    }
  });
});

describe('the second read fails: fail closed (verify null -> Retake)', () => {
  it('provider error on every other model', async () => {
    const f = mockFetch([read(EN), new Response('boom', { status: 500 })]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.verify).toBeNull();
    expect(r.result.text).toBe(EN); // the first read is still returned
    const combined = combineReads(r.result, r.verify, rules);
    expect(combined.outcome).toBe('retake');
    expect(combined.retakeReason).toBe('second_read_missing');
  });
  it('all other models busy (503)', async () => {
    const f = mockFetch([read(EN), new Response('', { status: 503 })]);
    expect((await readLabelVerified(img, chain, rules, f)).verify).toBeNull();
  });
  it('invalid output twice from the second model', async () => {
    const f = mockFetch([read(EN), ok('garbage'), ok('more garbage')]);
    expect((await readLabelVerified(img, chain, rules, f)).verify).toBeNull();
  });
  it('second read times out', async () => {
    const f = mockFetch([read(EN), hangUntilAborted]);
    const t0 = Date.now();
    const r = await readLabelVerified(img, { ...chain, timeoutMs: 600 }, rules, f);
    expect(r.verify).toBeNull();
    expect(Date.now() - t0).toBeLessThan(1500);
  });
  it('the single-model second read fails too', async () => {
    const f = mockFetch([read(EN), new Response('', { status: 429 })]);
    expect((await readLabelVerified(img, single, rules, f)).verify).toBeNull();
  });
  it('the second read says not legible -> a legible=false second read -> Retake', async () => {
    const f = mockFetch([read(EN), ok({ text: 'blurry', legible: false })]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect(r.verify).toEqual({ text: '', legible: false });
    expect(combineReads(r.result, r.verify, rules).retakeReason).toBe('second_read_unreadable');
  });
  it('not enough time left for a second read -> it is not attempted and the result fails closed', async () => {
    let t = 0;
    const f = mockFetch([read(EN)]);
    // the first read "takes" almost the whole budget
    const slow = (async (...a: Parameters<typeof fetch>) => {
      t += chain.timeoutMs - (MIN_SECOND_READ_MS - 500);
      return f(...a);
    }) as typeof fetch;
    const r = await readLabelVerified(img, chain, rules, slow, () => t);
    expect(r.verify).toBeNull();
    expect(f.calls).toHaveLength(1);
  });
  it('a first-read failure is still an error (no result), not a second read', async () => {
    const f = mockFetch([new Response('', { status: 500 })]);
    await expect(readLabelVerified(img, chain, rules, f)).rejects.toBeInstanceOf(ProviderError);
    expect(f.calls).toHaveLength(1);
  });
});

describe('attempt trace for the function log (why a read or a second read failed)', () => {
  const trace = async (steps: Parameters<typeof mockFetch>[0], cfg = chain) => {
    const attempts: PassAttempt[] = [];
    const f = mockFetch(steps);
    const r = await readLabelVerified(img, cfg, rules, f, Date.now, (a) => attempts.push(a));
    return { r, attempts };
  };

  it('a normal double read: two attempts, pass 1 and pass 2, both ok, with the time allowed', async () => {
    const { attempts } = await trace([read(EN), read(EN)]);
    expect(attempts).toHaveLength(2);
    expect(attempts[0]).toMatchObject({ pass: 1, model: 'primary', result: 'ok' });
    expect(attempts[1]).toMatchObject({ pass: 2, model: 'fb1', result: 'ok' });
    for (const a of attempts) {
      expect(a.budgetMs).toBeGreaterThan(0);
      expect(typeof a.ms).toBe('number');
    }
  });

  it('records the error kind and HTTP status of a failed second read', async () => {
    const { r, attempts } = await trace([read(EN), new Response('', { status: 503 }), new Response('', { status: 429 }), new Response('boom', { status: 500 })]);
    expect(r.verify).toBeNull();
    expect(attempts.filter((a) => a.pass === 2).map((a) => [a.model, a.result, a.status])).toEqual([
      ['fb1', 'provider_error', 503], // next model
      ['primary', 'rate_limited', 429], // the first model again, with the second-pass prompt
      ['fb2', 'provider_error', 500], // then the rest of the chain
    ]);
  });

  it('records a timeout of the second read', async () => {
    const { r, attempts } = await trace([read(EN), hangUntilAborted], { ...chain, timeoutMs: 2500 }); // 2.5 s left: enough to try, short enough to time out
    expect(r.verify).toBeNull();
    expect(attempts.some((a) => a.pass === 2 && a.result === 'timeout')).toBe(true);
  });

  it('records invalid output as the reason', async () => {
    const { attempts } = await trace([read(EN), ok('garbage'), ok('garbage')]);
    expect(attempts.find((a) => a.pass === 2)).toMatchObject({ result: 'invalid_output' });
  });

  it('records "skipped_no_time" when no time is left for the second read', async () => {
    let t = 0;
    const attempts: PassAttempt[] = [];
    const f = mockFetch([read(EN)]);
    const slow = (async (...a: Parameters<typeof fetch>) => {
      t += chain.timeoutMs - 500;
      return f(...a);
    }) as typeof fetch;
    await readLabelVerified(img, chain, rules, slow, () => t, (a) => attempts.push(a));
    expect(attempts[attempts.length - 1]).toMatchObject({ pass: 2, result: 'skipped_no_time' });
  });

  it('single-model second read is traced too', async () => {
    const { attempts } = await trace([read(EN), new Response('', { status: 503 })], single);
    expect(attempts.filter((a) => a.pass === 2)).toMatchObject([{ model: 'only', result: 'provider_error', status: 503 }]);
  });

  it('attempts hold only model, times, result and status: never text, image or key', async () => {
    const { attempts } = await trace([read(EN), read(EN)]);
    const s = JSON.stringify(attempts);
    expect(s).not.toContain('Wheat');
    expect(s).not.toContain(CFG.apiKey);
    for (const a of attempts) expect(Object.keys(a).sort()).toEqual(['budgetMs', 'model', 'ms', 'pass', 'result']);
  });
});
describe('hedged second read (production data: the next model hangs about half the time)', () => {
  const HEDGE = 40; // ms, instead of the production 2000
  const run = async (steps: Parameters<typeof mockFetch>[0], cfg = chain) => {
    const attempts: PassAttempt[] = [];
    const f = mockFetch(steps);
    const t0 = Date.now();
    const r = await readLabelVerified(img, cfg, rules, f, Date.now, (a) => attempts.push(a), HEDGE);
    return { r, f, attempts, ms: Date.now() - t0 };
  };

  it('a hanging next model does not block: the following model is started after the hedge delay and answers first', async () => {
    const { r, attempts, ms } = await run([read(EN), hangUntilAborted, read(EN)]);
    expect(r.verify).toMatchObject({ legible: true });
    expect(r.verifyModel).toBe('primary'); // second candidate: the first model with the second-pass prompt
    expect(ms).toBeLessThan(1000);
    // the slow candidate is cancelled once another one has answered
    expect(attempts.find((a) => a.pass === 2 && a.model === 'fb1')).toMatchObject({ result: 'cancelled' });
    expect(attempts.find((a) => a.pass === 2 && a.model === 'primary')).toMatchObject({ result: 'ok' });
  });

  it('the loser is really aborted (its request signal fires)', async () => {
    let slowSignal: AbortSignal | undefined;
    const slow = (init: RequestInit) => {
      slowSignal = init.signal as AbortSignal;
      return (hangUntilAborted as (i: RequestInit) => Promise<Response>)(init);
    };
    const { r } = await run([read(EN), slow, read(EN)]);
    expect(r.verify).not.toBeNull();
    expect(slowSignal?.aborted).toBe(true);
  });

  it('a quick first answer launches nothing else (only one second-read call)', async () => {
    const { f, attempts } = await run([read(EN), read(EN)]);
    expect(f.calls).toHaveLength(2);
    expect(attempts.filter((a) => a.pass === 2)).toHaveLength(1);
  });

  it('a failure starts the next candidate at once, without waiting for the hedge delay', async () => {
    const { r, ms } = await readLabelVerifiedTimed([read(EN), new Response('', { status: 503 }), read(EN)], 5000);
    expect(r.verifyModel).toBe('primary');
    expect(ms).toBeLessThan(1000); // hedge delay was 5 s
  });

  it('order of the candidates: next model, then the first model with the second-pass prompt, then the rest', async () => {
    const { r, f } = await run([read(EN), new Response('', { status: 503 }), new Response('', { status: 503 }), read(EN)]);
    expect([sent(f, 1).model, sent(f, 2).model, sent(f, 3).model]).toEqual(['fb1', 'primary', 'fb2']);
    expect(sent(f, 2).messages[0].content).toBe(SECOND_PASS_PROMPT);
    expect(sent(f, 3).messages[0].content).toBe(SYSTEM_PROMPT);
    expect(r.verifyModel).toBe('fb2');
  });

  it('the first model with the second-pass prompt answers when the next model fails (fast and steady in production)', async () => {
    const { r, f } = await run([read(EN), new Response('', { status: 503 }), read(EN)]);
    expect(r.verify).toMatchObject({ legible: true });
    expect(r.verifyModel).toBe('primary');
    expect(sent(f, 2).model).toBe('primary');
    expect(sent(f, 2).messages[0].content).toBe(SECOND_PASS_PROMPT);
  });

  it('every candidate hangs: gives up when the time is used (verify null), not before', async () => {
    const { r, attempts, ms } = await run([read(EN), hangUntilAborted], { ...chain, timeoutMs: 2600 });
    expect(r.verify).toBeNull();
    expect(ms).toBeGreaterThan(400);
    expect(ms).toBeLessThan(4500);
    expect(attempts.filter((a) => a.pass === 2).every((a) => a.result === 'timeout')).toBe(true);
    expect(attempts.filter((a) => a.pass === 2).length).toBeGreaterThanOrEqual(2); // several candidates were tried, side by side
  });

  it('a slow but successful answer still counts (nobody is cancelled before they answer)', async () => {
    const slowOk = (init: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        const t = setTimeout(() => resolve(read(EN)), HEDGE * 3);
        init.signal?.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new DOMException('aborted', 'AbortError'));
        });
      });
    const { r } = await run([read(EN), slowOk, hangUntilAborted, hangUntilAborted]);
    expect(r.verifyModel).toBe('fb1'); // the first candidate was slow but answered before the others
  });

  it('only one model configured: the single candidate is the second-pass prompt', async () => {
    const { f, r } = await run([read(EN), read(EN)], single);
    expect(f.calls).toHaveLength(2);
    expect(sent(f, 1).messages[0].content).toBe(SECOND_PASS_PROMPT);
    expect(r.verifyModel).toBe('only');
  });

  it('the second read is conclusive even when it says not legible (it is an answer, not a failure)', async () => {
    const { r, f } = await run([read(EN), ok({ text: '', legible: false })]);
    expect(r.verify).toEqual({ text: '', legible: false });
    expect(f.calls).toHaveLength(2);
  });

  async function readLabelVerifiedTimed(steps: Parameters<typeof mockFetch>[0], hedgeMs: number) {
    const f = mockFetch(steps);
    const t0 = Date.now();
    const r = await readLabelVerified(img, chain, rules, f, Date.now, undefined, hedgeMs);
    return { r, ms: Date.now() - t0 };
  }
});