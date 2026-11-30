// npm run eval:test-set: runs matchIngredients over the Open Food Facts test set (TESTING ONLY).
// Prints counts and every Alert / Uncertain with the matched wording, for checking by hand.
// Does not change the rules. The dataset's ingredient texts can be wrong or incomplete.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matchIngredients, type MatchResult, type Outcome } from '../src/engine/match';
import { parseRulesFile } from '../src/engine/schema';

const FILE = join('data', 'test-set', 'products.json');
if (!existsSync(FILE)) {
  console.error(`No test set at ${FILE}. Run: npm run fetch:test-set`);
  process.exit(1);
}
const rules = parseRulesFile(JSON.parse(readFileSync('data/rules.json', 'utf8'))).rules;
const { products } = JSON.parse(readFileSync(FILE, 'utf8')) as { products: any[] };

// Peanut / soybean wording (English and Arabic) used only to flag cases for manual checking.
const PEANUT_SOY = /peanut|groundnut|soy|فول\s+سوداني|فول\s+الصويا|فول\s+صويا|الفول\s+السوداني|الفول\s+الصويا/i;
const rank: Record<Outcome, number> = { alert: 3, uncertain: 2, nothing_found: 1, retake: 0 };

const counts: Record<Outcome, number> = { alert: 0, uncertain: 0, nothing_found: 0, retake: 0 };
const listing: string[] = [];
const suspects: string[] = [];

for (const p of products) {
  const texts: Array<{ lang: string; text: string }> = [];
  if (p.ingredients_text) texts.push({ lang: p.ingredients_lc ?? '?', text: p.ingredients_text });
  if (p.ingredients_text_ar && p.ingredients_text_ar !== p.ingredients_text) texts.push({ lang: 'ar', text: p.ingredients_text_ar });
  if (texts.length === 0) continue;

  // Worst outcome across the available texts counts for the product.
  let best: { r: MatchResult; lang: string; text: string } | null = null;
  for (const t of texts) {
    const r = matchIngredients(t.text, rules, { legible: true });
    if (!best || rank[r.outcome] > rank[best.r.outcome]) best = { r, lang: t.lang, text: t.text };
  }
  const { r, lang, text } = best!;
  counts[r.outcome]++;

  if (r.outcome === 'alert' || r.outcome === 'uncertain') {
    const m = r.matches.map((x) => `"${x.matchedText}" -> ${x.ruleId} [${x.grade}${x.mayContain ? ', may contain' : ''}${x.reason === 'unknown_follower' ? ', unknown follower' : ''}, ${x.evidenceLevel}]`).join('; ');
    listing.push(`${r.outcome.toUpperCase().padEnd(9)} ${p.barcode} | ${p.name ?? '(no name)'} | text lang ${lang}\n          ${m}\n          ${p.product_url}`);
  }
  if (r.outcome === 'alert' && PEANUT_SOY.test(text)) {
    const ar = r.matches.some((x) => x.lang === 'ar');
    suspects.push(
      `${p.barcode} | ${p.name ?? '(no name)'} | matched ${r.matches.map((x) => `"${x.matchedText}" (${x.variant})`).join(', ')}${ar ? ' [Arabic wording]' : ''}\n          peanut/soy wording is present in this text: check by hand whether the Alert comes from the peanut/soy phrase.\n          text: ${text.slice(0, 300)}\n          ${p.product_url}`,
    );
  }
}

const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log('Open Food Facts test set (TESTING ONLY; ingredient texts in the dataset can be wrong or incomplete)');
console.log(`products evaluated: ${total} of ${products.length}`);
console.log(`Alert: ${counts.alert} | Uncertain: ${counts.uncertain} | NothingFound: ${counts.nothing_found} | Retake: ${counts.retake}\n`);
console.log(listing.length ? `--- every Alert and Uncertain (${listing.length}), check by hand ---\n${listing.join('\n')}` : '--- no Alert or Uncertain cases ---');
console.log('\n--- peanut / soybean wording that ended in Alert (possible wrong Alerts) ---');
console.log(suspects.length ? suspects.join('\n') : 'none found in this set');
const withPeanutSoy = products.filter((p) => PEANUT_SOY.test(`${p.ingredients_text ?? ''} ${p.ingredients_text_ar ?? ''}`)).length;
console.log(`\n(products whose text contains peanut/soy wording: ${withPeanutSoy}; with Arabic ingredients text: ${products.filter((p) => p.ingredients_text_ar).length})`);
