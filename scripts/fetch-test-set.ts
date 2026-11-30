// npm run fetch:test-set: builds data/test-set/products.json from Open Food Facts. TESTING ONLY.
// Never imported by the app, never loaded into rules.json, never medical evidence.
//
// API (from the OFF docs read on 2026-11-30):
//  - GET https://world.openfoodfacts.org/api/v2/search  (structured filters only; no full-text search in v2)
//  - Documented filters used: countries_tags_en, allergens_tags_en (generic <tag>_tags_<lang> pattern),
//    ingredients_tags_en (same generic pattern; tag names are tried and the results checked locally).
//  - Documented params: fields, page, page_size. Response keys: count, page, page_size, products.
//  - Rate limit stated by OFF: 10 requests/min/IP for search. This script waits 7 s between network calls.
//  - OFF asks for a custom User-Agent in the form AppName/Version (contact). A generic one is used here.
//  - Raw responses are cached in data/test-set/.cache (git-ignored) so a query is never fetched twice.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = 'https://world.openfoodfacts.org/api/v2/search';
const UA = 'TestSetFetcher/0.1 (non-commercial prototype testing)';
const OUT_DIR = join('data', 'test-set');
const CACHE_DIR = join(OUT_DIR, '.cache');
const MAX_PRODUCTS = 100;
const MIN_GAP_MS = 12_000; // OFF states 10 search requests/min; stay well under it (they also return 503 when busy)
const FIELDS = [
  'code', 'product_name', 'ingredients_text', 'ingredients_text_ar', 'ingredients_text_en', 'ingredients_lc',
  'image_ingredients_url', 'selected_images',
].join(',');

interface Query { label: string; params: Record<string, string>; pageSize: number; cap: number }

// Gulf countries (documented filter countries_tags_en) and ingredient/allergen topics.
const QUERIES: Query[] = [
  { label: 'gulf:oman', params: { countries_tags_en: 'oman' }, pageSize: 60, cap: 25 },
  { label: 'gulf:united-arab-emirates', params: { countries_tags_en: 'united-arab-emirates' }, pageSize: 40, cap: 8 },
  { label: 'gulf:saudi-arabia', params: { countries_tags_en: 'saudi-arabia' }, pageSize: 40, cap: 8 },
  { label: 'gulf:kuwait', params: { countries_tags_en: 'kuwait' }, pageSize: 30, cap: 4 },
  { label: 'gulf:bahrain', params: { countries_tags_en: 'bahrain' }, pageSize: 30, cap: 4 },
  { label: 'gulf:qatar', params: { countries_tags_en: 'qatar' }, pageSize: 30, cap: 4 },
  { label: 'topic:fava-bean', params: { ingredients_tags_en: 'fava-bean' }, pageSize: 20, cap: 6 },
  { label: 'topic:broad-bean', params: { ingredients_tags_en: 'broad-bean' }, pageSize: 20, cap: 6 },
  { label: 'topic:faba-bean', params: { ingredients_tags_en: 'faba-bean' }, pageSize: 20, cap: 6 },
  { label: 'topic:chickpea', params: { ingredients_tags_en: 'chickpea' }, pageSize: 20, cap: 8 },
  { label: 'topic:chickpeas', params: { ingredients_tags_en: 'chickpeas' }, pageSize: 20, cap: 8 },
  { label: 'topic:legume-flour', params: { ingredients_tags_en: 'legume-flour' }, pageSize: 20, cap: 6 },
  { label: 'topic:vegetable-protein', params: { ingredients_tags_en: 'vegetable-protein' }, pageSize: 20, cap: 6 },
  { label: 'topic:peanut', params: { ingredients_tags_en: 'peanut' }, pageSize: 30, cap: 8 },
  { label: 'topic:allergen-peanuts', params: { allergens_tags_en: 'peanuts' }, pageSize: 30, cap: 8 },
  { label: 'topic:allergen-soybeans', params: { allergens_tags_en: 'soybeans' }, pageSize: 30, cap: 8 },
];

let lastCall = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function searchCached(q: Query): Promise<{ products: any[]; count: number | null; cached: boolean; error?: string }> {
  const qs = new URLSearchParams({ ...q.params, fields: FIELDS, page_size: String(q.pageSize), page: '1' });
  const url = `${BASE}?${qs}`;
  const file = join(CACHE_DIR, createHash('sha1').update(url).digest('hex') + '.json');
  if (existsSync(file)) {
    const j = JSON.parse(readFileSync(file, 'utf8'));
    return { products: j.products ?? [], count: j.count ?? null, cached: true };
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
      if (res.status === 503 && attempt === 1) {
        console.log('  HTTP 503 (OFF busy or rate limited): waiting 30 s, one retry');
        await sleep(30_000);
        continue;
      }
      if (!res.ok) return { products: [], count: null, cached: false, error: `HTTP ${res.status}` };
      const j: any = await res.json();
      writeFileSync(file, JSON.stringify(j));
      return { products: j.products ?? [], count: j.count ?? null, cached: false };
    } catch (e) {
      return { products: [], count: null, cached: false, error: (e as Error).name };
    }
  }
  return { products: [], count: null, cached: false, error: 'retry failed' };
}

/** Ingredient-list image URL: image_ingredients_url if present, else selected_images.ingredients.display (shape unverified). */
function ingredientsImage(p: any): string | null {
  if (typeof p.image_ingredients_url === 'string' && p.image_ingredients_url) return p.image_ingredients_url;
  const d = p.selected_images?.ingredients?.display;
  if (d && typeof d === 'object') {
    const first = Object.values(d).find((v) => typeof v === 'string');
    if (first) return first as string;
  }
  return null;
}

/** Docs: image folder = barcode padded to 13 digits, split with /^(...)(...)(...)(.*)$/;
 *  selected image file = <image_name>.<rev>.<resolution>.jpg with image_name ingredients_<lang>. */
function imageFolder(code: string): string {
  const padded = code.padStart(13, '0');
  const m = padded.match(/^(...)(...)(...)(.*)$/);
  return m ? `${m[1]}/${m[2]}/${m[3]}/${m[4]}` : padded;
}

/** Look up an ingredient-list image for one product (product read API; OFF limit: 15 req/min). */
async function lookupIngredientsImage(code: string): Promise<{ url: string | null; error?: string; cached: boolean }> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${code}?fields=selected_images,images`;
  const file = join(CACHE_DIR, 'p-' + createHash('sha1').update(url).digest('hex') + '.json');
  let j: any;
  let cached = false;
  if (existsSync(file)) {
    j = JSON.parse(readFileSync(file, 'utf8'));
    cached = true;
  } else {
    const wait = lastCall + 6000 - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) return { url: null, error: `HTTP ${res.status}`, cached };
      j = await res.json();
      writeFileSync(file, JSON.stringify(j));
    } catch (e) {
      return { url: null, error: (e as Error).name, cached };
    }
  }
  const prod = j.product ?? {};
  const display = prod.selected_images?.ingredients?.display;
  if (display && typeof display === 'object') {
    const first = Object.values(display).find((v) => typeof v === 'string');
    if (first) return { url: first as string, cached };
  }
  const images = prod.images ?? {};
  const key = Object.keys(images).find((k) => /^ingredients_[a-z]{2}$/.test(k) && images[k]?.rev);
  if (key) return { url: `https://images.openfoodfacts.org/images/products/${imageFolder(code)}/${key}.${images[key].rev}.400.jpg`, cached };
  return { url: null, cached };
}

async function main() {
  mkdirSync(CACHE_DIR, { recursive: true });
  const byCode = new Map<string, any>();
  console.log(`Fetching from Open Food Facts (max ${MAX_PRODUCTS} products, cached, 1 request per ${MIN_GAP_MS / 1000} s)\n`);

  let consecutiveErrors = 0;
  for (const q of QUERIES) {
    if (byCode.size >= MAX_PRODUCTS) break;
    if (consecutiveErrors >= 3) {
      console.log('Stopping early: 3 errors in a row (Open Food Facts busy?). Run again later; cached queries are not re-fetched.');
      break;
    }
    const r = await searchCached(q);
    consecutiveErrors = r.error ? consecutiveErrors + 1 : 0;
    let kept = 0;
    for (const p of r.products) {
      if (kept >= q.cap || byCode.size >= MAX_PRODUCTS) break;
      const code = String(p.code ?? '').trim();
      const text = (p.ingredients_text ?? '').trim();
      const textAr = (p.ingredients_text_ar ?? '').trim();
      if (!code || (!text && !textAr)) continue; // need ingredient text for the evaluation
      const existing = byCode.get(code);
      if (existing) {
        existing.source_query.push(q.label);
        continue;
      }
      byCode.set(code, {
        barcode: code,
        name: (p.product_name ?? '').trim() || null,
        ingredients_text: text || null,
        ingredients_text_ar: textAr || null,
        ingredients_lc: p.ingredients_lc ?? null,
        ingredients_image_url: ingredientsImage(p),
        product_url: `https://world.openfoodfacts.org/product/${code}`,
        source_query: [q.label],
      });
      kept++;
    }
    console.log(
      `${q.label.padEnd(28)} ${r.error ? `ERROR ${r.error}` : `returned ${String(r.products.length).padStart(3)} (total matching: ${r.count ?? '?'})`}  kept ${kept}${r.cached ? '  [cache]' : ''}`,
    );
  }

  const products = [...byCode.values()];

  // Second phase: find ingredient-list images (search results only expose front images). Max 25 lookups,
  // Arabic-text products first; stops after 3 errors in a row.
  const need = [...products.filter((p) => !p.ingredients_image_url && p.ingredients_text_ar), ...products.filter((p) => !p.ingredients_image_url && !p.ingredients_text_ar)].slice(0, 25);
  let lookups = 0;
  let found = 0;
  let errs = 0;
  for (const p of need) {
    if (errs >= 3) {
      console.log('Stopping image lookups: 3 errors in a row.');
      break;
    }
    const r = await lookupIngredientsImage(p.barcode);
    lookups++;
    errs = r.error ? errs + 1 : 0;
    if (r.url) {
      p.ingredients_image_url = r.url;
      found++;
    }
  }
  console.log(`\nimage lookups: ${lookups} | ingredient-list images found: ${found}`);

  writeFileSync(join(OUT_DIR, 'products.json'), JSON.stringify({ fetched_on: new Date().toISOString().slice(0, 10), source: 'Open Food Facts', products }, null, 2) + '\n');
  const withImg = products.filter((p) => p.ingredients_image_url).length;
  const withAr = products.filter((p) => p.ingredients_text_ar).length;
  console.log(`\nSaved ${products.length} products to ${join(OUT_DIR, 'products.json')}`);
  console.log(`with ingredient-list image URL: ${withImg} | with Arabic ingredients text: ${withAr}`);
  console.log('NOTE: testing data only. Ingredient texts in the dataset can be wrong or incomplete.');
}

main();
