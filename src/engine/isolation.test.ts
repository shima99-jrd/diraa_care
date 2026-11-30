// The Open Food Facts test set (data/test-set) is for testing only: it must never ship in the app,
// never be loaded into rules.json, and never be treated as medical evidence.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');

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

describe('test-set isolation', () => {
  const shipped = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'api'))].filter((p) => /\.(ts|tsx|json|html|css)$/.test(p) && !/\.test\.(ts|tsx)$/.test(p));
  for (const f of shipped) {
    it(`${relative(ROOT, f)} does not reference the test set`, () => {
      expect(readFileSync(f, 'utf8')).not.toMatch(/test-set|openfoodfacts/i);
    });
  }
  it('rules.json contains no Open Food Facts data', () => {
    const raw = readFileSync(join(ROOT, 'data', 'rules.json'), 'utf8');
    expect(raw).not.toMatch(/openfoodfacts|barcode|test-set/i);
  });
  it('the test set stays out of the shipped data folder (it lives in data/test-set only)', () => {
    const top = readdirSync(join(ROOT, 'data')).filter((n) => /product|barcode|off-/i.test(n));
    expect(top).toEqual([]);
  });
});
