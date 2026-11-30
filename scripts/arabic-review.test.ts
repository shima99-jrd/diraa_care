// docs/ARABIC_REVIEW.md must list EVERY Arabic string and must not be stale.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { safetyStrings } from '../src/i18n/safetyStrings';
import { uiStrings } from '../src/i18n/uiStrings';
import { prototypePairs } from '../src/prototype/strings';
import { showcasePairs } from '../src/showcase/strings';
import { collectRows, renderMarkdown } from './arabic-strings';

const doc = readFileSync(join(__dirname, '..', 'docs', 'ARABIC_REVIEW.md'), 'utf8');
const rows = collectRows(join(__dirname, '..'));
const esc = (s: string) => s.replace(/\|/g, '\\|');

describe('docs/ARABIC_REVIEW.md', () => {
  it('is up to date (run: npm run make:arabic-review)', () => {
    expect(doc.replace(/\r\n/g, '\n')).toBe(renderMarkdown(rows));
  });
  it('contains every Arabic string from the interface, safety, rules and matching lists', () => {
    const all: string[] = [];
    const walk = (v: unknown) => {
      if (typeof v === 'string') all.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(safetyStrings.ar);
    walk(uiStrings.ar);
    const rules = JSON.parse(readFileSync(join(__dirname, '..', 'data', 'rules.json'), 'utf8')).rules;
    for (const r of rules) {
      for (const f of [r.explanation_ar, r.uncertain_reason_ar, r.ingredient_ar]) if (f && /[؀-ۿ]/.test(f)) all.push(f);
      for (const v of [...r.variants, ...r.exclusions]) if (v.lang === 'ar') all.push(v.text);
    }
    const med = JSON.parse(readFileSync(join(__dirname, '..', 'data', 'medicine-rules.json'), 'utf8')).rules;
    for (const r of med) {
      all.push(r.explanation_ar, r.active_ingredient_ar);
      for (const n of r.names) if (n.lang === 'ar') all.push(n.text);
    }
    for (const [ar] of Object.values(showcasePairs)) all.push(ar);
    for (const [ar] of Object.values(prototypePairs)) if (/[؀-ۿ]/.test(ar)) all.push(ar);
    expect(all.length).toBeGreaterThan(80);
    for (const s of all) expect(doc, s).toContain(esc(s));
  });
  it('has the review columns and covers evidence levels, may-contain markers and exclusions', () => {
    expect(doc).toContain('| # | Key | Arabic text | English meaning | Where it appears | Approved? | Correction |');
    for (const word of ['راسخ', 'محدود أو متضارب', 'قد يحتوي', 'اثار من', 'فول سوداني', 'فول الصويا']) expect(doc).toContain(word);
    expect(rows.some((r) => r.group.includes('Forbidden'))).toBe(true);
  });
  it('no row is missing its English meaning', () => {
    for (const r of rows) expect(r.en, `${r.key}: ${r.ar}`).toBeTruthy();
    expect(doc).not.toContain('(add meaning)');
  });
});
