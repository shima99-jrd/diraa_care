// RTL rule: logical CSS properties only. No physical left/right utilities or properties in the UI source.
// (Use ms-/me-/ps-/pe-, start/end, text-start/text-end, border-s/border-e, rounded-s/rounded-e, ltr/rtl-safe flex.)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = [...walk(join(ROOT, 'src', 'ui')), ...walk(join(ROOT, 'src', 'showcase')), ...walk(join(ROOT, 'src', 'prototype')), join(ROOT, 'index.html')].filter((p) => /\.(tsx|css|html)$/.test(p));

// Tailwind class tokens for physical sides
const PHYSICAL_CLASS =
  /(?<![\w-])(?:-?(?:ml|mr|pl|pr)-[\w./[\]%-]+|-?(?:left|right)-[\w./[\]%-]+|text-(?:left|right)|float-(?:left|right)|clear-(?:left|right)|border-[lr](?:-[\w./[\]%-]+)?|rounded-(?:l|r|tl|tr|bl|br)(?:-[\w./[\]%-]+)?|scroll-[mp][lr]-[\w-]+)(?![\w-])/;
// Physical CSS properties
const PHYSICAL_CSS = /\b(?:margin|padding)-(?:left|right)\b|(?:^|[\s;{])(?:left|right)\s*:|text-align\s*:\s*(?:left|right)|border-(?:left|right)|border-(?:top|bottom)-(?:left|right)-radius/m;

describe('logical properties only', () => {
  for (const f of files) {
    it(relative(ROOT, f), () => {
      const src = readFileSync(f, 'utf8');
      if (f.endsWith('.css')) expect(src).not.toMatch(PHYSICAL_CSS);
      else expect(src.match(PHYSICAL_CLASS)?.[0] ?? null).toBeNull();
    });
  }
  it('the checker itself catches physical utilities', () => {
    for (const bad of ['ml-2', 'pr-4', 'text-left', 'left-0', 'border-l-4', 'rounded-r-lg', '-mr-1']) expect(bad).toMatch(PHYSICAL_CLASS);
    for (const good of ['ms-2', 'pe-4', 'text-start', 'start-0', 'border-s-4', 'rounded-e-lg', 'px-4', 'text-lg', 'clear-ink']) expect(good).not.toMatch(PHYSICAL_CLASS);
  });
});
