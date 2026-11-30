// Contrast check on the design tokens in src/ui/styles.css (WCAG 2.2 AA: text 4.5:1, borders and icons 3:1).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(__dirname, 'styles.css'), 'utf8');
const color = (name: string): string => {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token ${name} not found`);
  return m[1];
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe('text contrast (at least 4.5:1)', () => {
  const pairs: Array<[string, string]> = [
    ['ink', 'canvas'],
    ['ink', 'surface'],
    ['ink-muted', 'canvas'],
    ['ink-muted', 'surface'],
    ['accent-ink', 'accent'],
    ['alert-ink', 'alert-bg'],
    ['unsure-ink', 'unsure-bg'],
    ['clear-ink', 'clear-bg'],
    ['ink', 'alert-bg'], // result cards place ink text on a translucent white panel over these colours
    ['ink', 'unsure-bg'],
    ['ink', 'clear-bg'],
    ['accent', 'canvas'], // app name
  ];
  for (const [fg, bg] of pairs) it(`${fg} on ${bg}`, () => expect(ratio(color(fg), color(bg))).toBeGreaterThanOrEqual(4.5));
});

describe('non-text contrast (at least 3:1): borders, icons, focus ring', () => {
  const pairs: Array<[string, string]> = [
    ['alert-edge', 'alert-bg'],
    ['alert-edge', 'canvas'],
    ['unsure-edge', 'unsure-bg'],
    ['unsure-edge', 'canvas'],
    ['clear-edge', 'clear-bg'],
    ['clear-edge', 'canvas'],
    ['edge', 'canvas'], // control borders
    ['edge', 'surface'],
    ['focus', 'canvas'],
    ['focus', 'surface'],
    ['accent', 'surface'],
  ];
  for (const [fg, bg] of pairs) it(`${fg} on ${bg}`, () => expect(ratio(color(fg), color(bg))).toBeGreaterThanOrEqual(3));
});

describe('the three result colours are different from each other', () => {
  it('edges differ (and shape, label and border style differ too)', () => {
    const edges = new Set([color('alert-edge'), color('unsure-edge'), color('clear-edge')]);
    expect(edges.size).toBe(3);
  });
  it('Nothing found is not green (green would read as approved)', () => {
    const hex = color('clear-edge');
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    expect(g > r + 20 && g > b + 20).toBe(false);
    const bg = color('clear-bg');
    const [r2, g2, b2] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
    expect(g2 > r2 + 10 && g2 > b2 + 10).toBe(false);
  });
});
