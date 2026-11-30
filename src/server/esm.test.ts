// Production (Vercel) runs api/*.ts and what it imports as Node ES modules ("type": "module" in package.json).
// Node ESM needs EXPLICIT file extensions on relative imports, and an explicit attribute on JSON imports.
// Vite, Vitest, tsx and tsc accept ".js" for a ".ts" file, so local tests cannot catch a missing extension:
// this test does. (Found the hard way: the first production deploy crashed with ERR_MODULE_NOT_FOUND.)
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');
// Everything the serverless functions load: api/, src/server and src/engine (non-test files).
const files = ['api', 'src/server', 'src/engine'].flatMap((d) =>
  readdirSync(join(ROOT, d))
    .filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'))
    .map((n) => join(d, n)),
);

describe('Node ESM compatibility of the code that runs on Vercel', () => {
  it('finds the files to check', () => {
    expect(files.length).toBeGreaterThan(15);
    expect(files).toContain(join('api', 'health.ts'));
    expect(files).toContain(join('src', 'server', 'readLabelHandler.ts'));
  });
  for (const f of files) {
    it(`${f.replaceAll('\\', '/')}: relative imports have a file extension`, () => {
      const src = readFileSync(join(ROOT, f), 'utf8');
      const bad = [...src.matchAll(/(?:from|import)\s+'(\.{1,2}\/[^']+)'/g)].map((m) => m[1]).filter((spec) => !/\.(js|json)$/.test(spec));
      expect(bad, `extensionless relative import(s) in ${relative(ROOT, join(ROOT, f))}`).toEqual([]);
    });
    it(`${f.replaceAll('\\', '/')}: JSON imports use the import attribute`, () => {
      const src = readFileSync(join(ROOT, f), 'utf8');
      for (const m of src.matchAll(/import\s+[^;]*?from\s+'[^']+\.json'([^;]*);/g)) expect(m[1]).toMatch(/with\s*\{\s*type:\s*'json'\s*\}/);
    });
  }
});
