// Double read before "Nothing found", with a mocked provider (no network).
import { describe, expect, it } from 'vitest';
import rulesJson from '../../data/rules.json';
import { combineReads } from '../engine/doubleRead';
import { parseRulesFile } from '../engine/schema';
import { ProviderError, SECOND_PASS_PROMPT, SYSTEM_PROMPT } from './labelProvider';
import { MIN_SECOND_READ_MS, readLabelVerified } from './verifiedRead';
import { CFG, hangUntilAborted, JPEG, mockFetch, ok } from './testHelpers';

const rules = parseRulesFile(rulesJson).rules;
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

  it('the second model is busy: it falls through to the next one', async () => {
    const f = mockFetch([read(EN), new Response('', { status: 503 }), read(EN)]);
    const r = await readLabelVerified(img, chain, rules, f);
    expect([sent(f, 1).model, sent(f, 2).model]).toEqual(['fb1', 'fb2']);
    expect(r.verifyModel).toBe('fb2');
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
