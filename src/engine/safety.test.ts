// Safety rule 1: the word "safe" (and Arabic equivalents) must never appear in user-facing strings.
// Scans src/ (code, comments and strings, conservatively) and data/ (every JSON string value).
// Later phases inherit this test: any new file under src/ or data/ is scanned automatically.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findForbiddenWord } from './safetyWords';

const ROOT = join(__dirname, '..', '..');
/** Files allowed to contain the words: tests, the word list itself, and third-party test data
 *  (data/test-set holds Open Food Facts texts, which are never shown in the app). */
const ALLOWED = (p: string) =>
  /\.test\.(ts|tsx)$/.test(p) ||
  p.endsWith(join('engine', 'safetyWords.ts')) ||
  p.endsWith(join('scripts', 'arabic-strings.ts')) || // documents the forbidden-word list for the Arabic reviewer; never shown to users
  p.includes(join('data', 'test-set')) ||
  p.endsWith(join('data', 'demo-results.json')); // text read from real demo labels, shown only as "what we read"

function walk(dir: string): string[] {
  try {
    return readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  } catch {
    return [];
  }
}

function jsonStrings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => jsonStrings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => jsonStrings(x, out));
  return out;
}

describe('scanner self-test', () => {
  it('detects English forms', () => {
    for (const s of ['This is safe', 'UNSAFE', 'Safely stored', 'the safest choice', 'safe.']) expect(findForbiddenWord(s)).not.toBeNull();
  });
  it('detects Arabic forms, with prefixes and diacritics', () => {
    for (const s of ['منتج آمن', 'المنتج آمِن', 'بأمان', 'الأمان', 'غير آمنة', 'سالم', 'مأمون']) expect(findForbiddenWord(s)).not.toBeNull();
  });
  it('does not flag unrelated words', () => {
    for (const s of ['safety file', 'Nothing found', 'not a guarantee', 'الفول السوداني', 'حمص', 'لم نجد شيئًا']) expect(findForbiddenWord(s)).toBeNull();
  });
});

describe('no forbidden words in src/ or data/', () => {
  const files = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'data')), ...walk(join(ROOT, 'api')), ...walk(join(ROOT, 'scripts'))].filter(
    (p) => /\.(ts|tsx|json|css|html)$/.test(p) && !ALLOWED(p),
  );
  it('scans at least the engine and the rules file', () => {
    const rel = files.map((f) => relative(ROOT, f));
    expect(rel).toContain(join('src', 'engine', 'match.ts'));
    expect(rel).toContain(join('data', 'rules.json'));
  });
  for (const f of files) {
    it(relative(ROOT, f), () => {
      const raw = readFileSync(f, 'utf8');
      const strings = f.endsWith('.json') ? jsonStrings(JSON.parse(raw)) : [raw];
      for (const s of strings) expect(findForbiddenWord(s), `forbidden word in ${f}`).toBeNull();
    });
  }
});
