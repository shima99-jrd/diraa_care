// npm run eval:ocr: sends up to 10 ingredient-list images from the Open Food Facts test set through the
// label-reading adapter and compares the extracted text with the dataset's ingredients text. TESTING ONLY.
// Images go to data/test-set/images/ (git-ignored, never committed). Prints status only, never the key.
// Caveats: the dataset text can be wrong, may be in another language than the photo, and may cover only
// part of what the photo shows, so a low score does not always mean an OCR error.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigError, loadConfig } from '../src/server/config';
import { ProviderError, readLabel, type ImageMime } from '../src/server/labelProvider';
import { similarity } from './similarity';

const FILE = join('data', 'test-set', 'products.json');
const IMG_DIR = join('data', 'test-set', 'images');
const UA = 'TestSetFetcher/0.1 (non-commercial prototype testing)';
const MAX = 10;

async function download(url: string, dest: string, maxBytes: number): Promise<string | null> {
  if (existsSync(dest)) return dest;
  // Image names follow <name>.<rev>.<resolution>.jpg (100, 200, 400, full); try full first, then the URL as given.
  const candidates = [url.replace(/\.(100|200|400)\.jpg$/, '.full.jpg'), url];
  for (const u of [...new Set(candidates)]) {
    try {
      const res = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) continue;
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.length > maxBytes || buf.length === 0) continue;
      writeFileSync(dest, buf);
      return dest;
    } catch {
      /* try next */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return null;
}

async function main() {
  if (!existsSync(FILE)) {
    console.error(`No test set at ${FILE}. Run: npm run fetch:test-set`);
    process.exit(1);
  }
  let cfg;
  try {
    cfg = loadConfig(process.env);
  } catch (e) {
    if (e instanceof ConfigError) {
      console.error(`CONFIG ERROR: ${e.message}`);
      process.exit(1);
    }
    throw e;
  }
  const { products } = JSON.parse(readFileSync(FILE, 'utf8')) as { products: any[] };
  // Prefer products with Arabic text, then any with an ingredient image URL and some text.
  const withImg = products.filter((p) => p.ingredients_image_url && (p.ingredients_text || p.ingredients_text_ar));
  const picked = [...withImg.filter((p) => p.ingredients_text_ar), ...withImg.filter((p) => !p.ingredients_text_ar)].slice(0, MAX);
  console.log(`model: ${cfg.model} | products with an ingredient-list image: ${withImg.length} | evaluating ${picked.length}`);
  console.log('NOTE: testing only. Dataset ingredient texts can be wrong; a low score is not always an OCR error.\n');
  if (picked.length === 0) {
    console.log('No ingredient-list image URLs in the test set. Nothing to evaluate.');
    return;
  }
  mkdirSync(IMG_DIR, { recursive: true });

  const rows: Array<{ barcode: string; name: string; score: number | null; ms: number; ocr: string; truth: string; status: string }> = [];
  for (const p of picked) {
    const truth: string = p.ingredients_text_ar || p.ingredients_text;
    const path = join(IMG_DIR, `${p.barcode}.jpg`);
    const got = await download(p.ingredients_image_url, path, cfg.maxBytes);
    if (!got) {
      rows.push({ barcode: p.barcode, name: p.name ?? '', score: null, ms: 0, ocr: '', truth, status: 'image download failed' });
      continue;
    }
    const t0 = Date.now();
    try {
      const bytes = new Uint8Array(readFileSync(path));
      const mime: ImageMime = bytes[0] === 0x89 ? 'image/png' : 'image/jpeg';
      const r = await readLabel({ bytes, mimeType: mime }, cfg);
      const ms = Date.now() - t0;
      rows.push({ barcode: p.barcode, name: p.name ?? '', score: r.legible ? similarity(r.text, truth) : 0, ms, ocr: r.text, truth, status: r.legible ? 'ok' : 'model said not legible' });
    } catch (e) {
      const kind = e instanceof ProviderError ? `${e.kind}${e.status ? ` HTTP ${e.status}` : ''}` : 'error';
      rows.push({ barcode: p.barcode, name: p.name ?? '', score: null, ms: Date.now() - t0, ocr: '', truth, status: `read failed (${kind})` });
    }
    console.log(`${p.barcode}  ${rows[rows.length - 1].status.padEnd(34)} score: ${rows[rows.length - 1].score ?? 'n/a'}  ${rows[rows.length - 1].ms} ms`);
  }

  const scored = rows.filter((r) => r.score !== null);
  console.log(`\nscored: ${scored.length} of ${rows.length}`);
  if (scored.length) {
    const avg = Math.round(scored.reduce((s, r) => s + (r.score as number), 0) / scored.length);
    console.log(`average similarity: ${avg}/100 | average latency: ${Math.round(scored.reduce((s, r) => s + r.ms, 0) / scored.length)} ms`);
    console.log('\n--- 3 worst cases ---');
    for (const r of [...scored].sort((a, b) => (a.score as number) - (b.score as number)).slice(0, 3)) {
      console.log(`${r.barcode} | ${r.name} | score ${r.score} | ${r.status}\n  OCR:     ${r.ocr.slice(0, 300) || '(empty)'}\n  dataset: ${r.truth.slice(0, 300)}`);
    }
  }
  const failed = rows.filter((r) => r.score === null);
  if (failed.length) console.log(`\nnot scored (${failed.length}): ${failed.map((r) => `${r.barcode} [${r.status}]`).join(', ')}`);
}

main();
