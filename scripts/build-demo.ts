// npm run build:demo: reads public/demo/hit.jpg, ambiguous.jpg and nothing.jpg, runs them through the SAME
// reading chain and matching engine as the app, and saves the extracted text to data/demo-results.json.
// Nothing is invented: a missing or unreadable photo is reported and nothing is written for it.
// Prints status only; never the key.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { matchIngredients, type Outcome } from '../src/engine/match';
import { parseRulesFile } from '../src/engine/schema';
import { ConfigError, loadConfig } from '../src/server/config';
import { ProviderError, readLabelChain, type ImageMime } from '../src/server/labelProvider';

const PHOTOS: Array<{ file: string; id: string; expect: Outcome }> = [
  { file: 'hit.jpg', id: 'hit', expect: 'alert' },
  { file: 'ambiguous.jpg', id: 'ambiguous', expect: 'uncertain' },
  { file: 'nothing.jpg', id: 'nothing', expect: 'nothing_found' },
];
const MIME: Record<string, ImageMime> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const OUT = join('data', 'demo-results.json');

async function main() {
  const missing = PHOTOS.filter((p) => !existsSync(join('public', 'demo', p.file)));
  if (missing.length === PHOTOS.length) {
    console.error('No demo photos found. Put hit.jpg, ambiguous.jpg and nothing.jpg in public/demo/ and run again. Nothing was written.');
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
  const parsed = parseRulesFile(JSON.parse(readFileSync('data/rules.json', 'utf8')));
  const examples: Array<{ id: string; photo: string; text: string; engine_outcome: Outcome }> = [];
  let problems = 0;
  let usedModel = cfg.model;

  for (const p of PHOTOS) {
    const path = join('public', 'demo', p.file);
    console.log(`\n=== ${p.file} (expected: ${p.expect}) ===`);
    if (!existsSync(path)) {
      console.log('MISSING: nothing saved for this one.');
      problems++;
      continue;
    }
    try {
      const ext = p.file.slice(p.file.lastIndexOf('.')).toLowerCase();
      const { result, model } = await readLabelChain({ bytes: new Uint8Array(readFileSync(path)), mimeType: MIME[ext] }, cfg);
      usedModel = model;
      if (!result.legible) {
        console.log(`model said not legible: nothing saved (retake the photo).`);
        problems++;
        continue;
      }
      const m = matchIngredients(result.text, parsed.rules, { legible: true });
      console.log(`model: ${model} | engine: ${m.outcome}${m.retakeReason ? ` (${m.retakeReason})` : ''}`);
      console.log('text:', result.text);
      if (m.outcome === 'retake') {
        console.log('the engine says Retake: nothing saved.');
        problems++;
        continue;
      }
      if (m.outcome !== p.expect) console.log(`WARNING: expected ${p.expect} but the engine says ${m.outcome}. Saved as it is; check the photo or the rules.`);
      examples.push({ id: p.id, photo: p.file, text: result.text, engine_outcome: m.outcome });
    } catch (e) {
      problems++;
      console.log(e instanceof ProviderError ? `FAILED (${e.kind}${e.status ? `, HTTP ${e.status}` : ''}): nothing saved.` : 'FAILED (unexpected error): nothing saved.');
    }
  }

  if (examples.length === 0) {
    console.error('\nNo example could be generated. data/demo-results.json was not changed.');
    process.exit(1);
  }
  writeFileSync(
    OUT,
    JSON.stringify({ generated_on: new Date().toISOString().slice(0, 10), model: usedModel, rules_version: parsed.rules_version, examples }, null, 2) + '\n',
  );
  console.log(`\nSaved ${examples.length} example(s) to ${OUT}: ${examples.map((e) => `${e.id}=${e.engine_outcome}`).join(', ')}`);
  if (problems > 0) {
    console.log(`${problems} photo(s) not saved: see above. The demo list shows only the saved ones.`);
    process.exit(1);
  }
}

main();
