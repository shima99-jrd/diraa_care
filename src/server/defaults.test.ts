// The default model chain must not drift. The values below are the founder-approved defaults; the code, .env.example,
// the README, the TRD, the runbook and CLAUDE.md must all agree with them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_FALLBACKS, DEFAULT_MODEL, loadConfig } from './config';

const MODEL = 'gemini-3.5-flash-lite';
const FALLBACKS = 'gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.8-flash';
const ROOT = join(__dirname, '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const base = { LABEL_API_KEY: 'k', LABEL_API_BASE: 'https://p.test/v1' };

describe('defaults in the code', () => {
  it('DEFAULT_MODEL and DEFAULT_FALLBACKS are exactly the approved values', () => {
    expect(DEFAULT_MODEL).toBe(MODEL);
    expect(DEFAULT_FALLBACKS).toBe(FALLBACKS);
  });
  it('with only the key and the base URL set, loadConfig uses them', () => {
    const c = loadConfig(base);
    expect(c.model).toBe(MODEL);
    expect(c.fallbacks).toEqual(FALLBACKS.split(','));
    expect(c.fallbacks[0]).toBe('gemini-3.1-flash-lite'); // a fast model is first: it makes the second read
  });
  it('blank values also fall back to the defaults', () => {
    const c = loadConfig({ ...base, LABEL_MODEL: '  ', LABEL_MODEL_FALLBACKS: '' });
    expect(c.model).toBe(MODEL);
    expect(c.fallbacks).toEqual(FALLBACKS.split(','));
  });
  it('values set in the environment (for example in Vercel) override the defaults', () => {
    const c = loadConfig({ ...base, LABEL_MODEL: 'gemini-3.8-flash', LABEL_MODEL_FALLBACKS: 'gemini-3.6-flash' });
    expect(c.model).toBe('gemini-3.8-flash');
    expect(c.fallbacks).toEqual(['gemini-3.6-flash']);
    expect(loadConfig({ ...base, LABEL_MODEL_FALLBACKS: 'none' }).fallbacks).toEqual([]);
  });
  it('the primary model is never repeated in the fallbacks', () => {
    expect(loadConfig({ ...base, LABEL_MODEL: 'gemini-3.1-flash-lite' }).fallbacks).toEqual(['gemini-3.6-flash', 'gemini-3.8-flash']);
  });
  it('the model is no longer a required variable; the key and base URL still are', () => {
    expect(() => loadConfig({ LABEL_API_KEY: 'k' })).toThrow(/LABEL_API_BASE/);
    expect(() => loadConfig({ LABEL_API_BASE: 'https://p.test/v1' })).toThrow(/LABEL_API_KEY/);
  });
});

describe('the same values appear everywhere they are documented', () => {
  it('.env.example sets LABEL_MODEL and LABEL_MODEL_FALLBACKS to the defaults, and keeps secrets empty', () => {
    const lines = read('.env.example').split(/\r?\n/);
    const val = (name: string) => lines.find((l) => l.startsWith(`${name}=`))?.slice(name.length + 1);
    expect(val('LABEL_MODEL')).toBe(MODEL);
    expect(val('LABEL_MODEL_FALLBACKS')).toBe(FALLBACKS);
    for (const secret of ['LABEL_API_KEY', 'LABEL_API_BASE', 'DATABASE_URL', 'REVIEWER_PASSWORD', 'SESSION_SECRET']) expect(val(secret), secret).toBe('');
  });
  for (const file of ['README.md', 'docs/TRD.md', 'docs/DEMO_RUNBOOK.md', 'CLAUDE.md']) {
    it(`${file} quotes the default primary model and fallback chain`, () => {
      const text = read(file);
      expect(text).toContain(MODEL);
      expect(text).toContain(FALLBACKS);
    });
  }
  it('the README and the runbook say that Vercel settings override the code defaults', () => {
    expect(read('README.md')).toMatch(/Vercel[^\n]*override[^\n]*(defaults|code)/i);
    expect(read('docs/DEMO_RUNBOOK.md')).toMatch(/override the code defaults/i);
  });
  it('the pre-demo checklist has the "check LABEL_MODEL and LABEL_MODEL_FALLBACKS in Vercel" line', () => {
    expect(read('docs/DEMO_RUNBOOK.md')).toMatch(/Check `LABEL_MODEL` and `LABEL_MODEL_FALLBACKS` in Vercel/);
  });
  it('the runbook and the TRD quote the measured latency: one read for Alert and Uncertain, two reads for Nothing found, 2.6 to 4.7 s (median 4.1 s) on the live site', () => {
    const t = read('docs/DEMO_RUNBOOK.md');
    expect(t).toMatch(/one read/i);
    expect(t).toMatch(/two reads/i);
    expect(t).toContain('median 4.1 s');
    expect(read('docs/TRD.md')).toContain('median 4.1 s');
    expect(read('docs/TRD.md')).toContain('SECOND_READ_HEDGE_MS');
  });
});
