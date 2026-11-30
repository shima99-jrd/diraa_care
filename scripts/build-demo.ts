// npm run build:demo: reads public/demo/hit.jpg, ambiguous.jpg and nothing.jpg, runs them through the SAME
// reading chain (including the double read before "Nothing found") and matching engine as the app, and saves the
// extracted text to data/demo-results.json.
// Nothing is invented: a missing or unreadable photo is reported and nothing is written for it.
// Prints status only; never the key.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { combineReads } from '../src/engine/doubleRead';
import type { Outcome } from '../src/engine/match';
import { parseRulesFile } from '../src/engine/schema';
import { similarity } from '../src/engine/similarity';
import { ConfigError, loadConfig } from '../src/server/config';
import { ProviderError, type ImageMime } from '../src/server/labelProvider';
import { readLabelVerified } from '../src/server/verifiedRead';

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
  const examples: Array<{ id: string; photo: string; text: string; verify_text?: string; engine_outcome: Outcome }> = [];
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
    const t0 = Date.now();
    try {
      const ext = p.file.slice(p.file.lastIndexOf('.')).toLowerCase();
      const r = await readLabelVerified({ bytes: new Uint8Array(readFileSync(path)), mimeType: MIME[ext] }, cfg, parsed.rules);
      const ms = Date.now() - t0;
      usedModel = r.model;
      if (!r.result.legible) {
        console.log(`model said not legible: nothing saved (retake the photo). (${ms} ms)`);
        problems++;
        continue;
      }
      const m = combineReads(r.result, r.verify, parsed.rules);
      const reads = r.verify === undefined ? 1 : 2;
      console.log(`first read: ${r.model} | ${reads} read(s) | total ${ms} ms | result: ${m.outcome}${m.retakeReason ? ` (${m.retakeReason})` : ''}`);
      console.log('first text:', r.result.text);
      if (r.verify) console.log(`second read (${r.verifyModel}), agreement ${similarity(r.result.text, r.verify.text)}/100:\n${r.verify.text}`);
      if (r.verify === null) console.log('the second read failed.');
      if (m.outcome === 'retake') {
        console.log('the result is Retake: nothing saved.');
        problems++;
        continue;
      }
      if (m.outcome !== p.expect) console.log(`WARNING: expected ${p.expect} but the result is ${m.outcome}. Saved as it is; check the photo or the rules.`);
      examples.push({
        id: p.id,
        photo: p.file,
        text: r.result.text,
        ...(r.verify && r.verify.legible ? { verify_text: r.verify.text } : {}),
        engine_outcome: m.outcome,
      });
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
