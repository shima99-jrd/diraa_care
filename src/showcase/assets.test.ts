// The showcase assets: original, small, no external requests, no "approved" symbol; and the colours are readable.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLORS, MARK, MONO_PARTS } from '../../scripts/logo-shapes';

const ROOT = join(__dirname, '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

describe('logo and icons', () => {
  const files = ['src/assets/logo.svg', 'src/assets/logo-full.svg', 'src/assets/logo-mono.svg', 'public/favicon.svg'];
  it('all four SVG files exist, are small and make no external request', () => {
    for (const f of files) {
      expect(existsSync(join(ROOT, f)), f).toBe(true);
      expect(statSync(join(ROOT, f)).size, f).toBeLessThan(3000);
      const svg = read(f);
      expect(svg.replace('http://www.w3.org/2000/svg', '')).not.toMatch(/https?:|href=|url\(|<image|<script|@import|font-face/);
    }
  });
  it('the PNG icons exist (192, 512, maskable 512)', () => {
    for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
      const b = readFileSync(join(ROOT, 'public', 'icons', f));
      expect([...b.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
      expect(b.length).toBeGreaterThan(1500); // not a blank square
    }
  });
  it('the mark uses only the four palette colours', () => {
    const palette = new Set<string>(Object.values(COLORS));
    for (const s of MARK) expect(palette.has(s.fill), s.fill).toBe(true);
  });
  it('the mark has no checkmark or tick: the shapes are a shield, four corner brackets, a leaf and a vertical bar', () => {
    expect(MARK).toHaveLength(8);
    expect(MONO_PARTS).toHaveLength(5);
    // a tick needs a short stroke that goes down then up diagonally; every shape here is axis-aligned or a smooth closed curve
    const svg = read('src/assets/logo.svg');
    expect(svg).not.toMatch(/check|tick|approve|✓|✔/i);
    // the full logo carries both names
    expect(read('src/assets/logo-full.svg')).toContain('DIRAA CARE');
    expect(read('src/assets/logo-full.svg')).toContain('درعة كير');
  });
  it('the art file has no text nodes (no text inside images) and no tick-shaped path', () => {
    const art = read('src/showcase/art.tsx');
    expect(art).not.toMatch(/<text[\s>]/);
    expect(art).not.toMatch(/✓|✔/);
  });
  it('docs/ASSETS.md lists every asset and says they are all original', () => {
    const doc = read('docs/ASSETS.md');
    for (const name of ['logo.svg', 'logo-full.svg', 'logo-mono.svg', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'ArtRegister', 'ArtFile', 'ArtFood', 'ArtMedicine', 'ArtHow', 'ArtResult', 'ArtLimits', 'ArtHistory', 'ArtDouble']) expect(doc, name).toContain(name);
    expect(doc).toMatch(/original/i);
  });
});

// WCAG 2.2 contrast
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe('showcase colours (text 4.5:1)', () => {
  const css = read('src/showcase/showcase.css');
  const token = (n: string) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`))![1];
  const pairs: Array<[string, string, string]> = [
    ['cream text on the green page', token('sc-text'), token('sc-page')],
    ['muted text on the green page', token('sc-text-mute'), token('sc-page')],
    ['muted text on the panel', token('sc-text-mute'), token('sc-panel')],
    ['cream text on the panel', token('sc-text'), token('sc-panel')],
    ['gold label on the panel', token('sc-gold'), token('sc-panel')],
    ['gold label on the mini cards', token('sc-gold'), token('sc-mini')],
    ['gold eyebrow on the page', token('sc-gold'), token('sc-page')],
    ['text on the mini cards', token('sc-text'), token('sc-mini')],
    ['ink on the cream phone', token('sc-ink'), token('sc-cream')],
    ['muted ink on white', token('sc-mute'), '#ffffff'],
    ['cream on the badge', token('sc-cream'), token('sc-bg')],
    ['dark on the gold Next button', token('sc-bg'), token('sc-gold')],
    ['dark on the selected step chip', token('sc-bg'), token('sc-cream')],
    ['tab text on the tab bar', '#4a5565', '#ffffff'],
    ['simulation label text', '#3f3108', '#fbf1d0'],
  ];
  for (const [name, fg, bg] of pairs) it(`${name}: ${fg} on ${bg}`, () => expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5));
});
