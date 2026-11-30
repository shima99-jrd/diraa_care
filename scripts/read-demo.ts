// npm run read:demo: runs the 3 demo photos through the configured label-reading model,
// prints the extracted text, then runs the matching engine and prints the grade.
// Prints status only; never the key, the base URL value or the environment.
// Config comes from LABEL_API_KEY / LABEL_API_BASE / LABEL_MODEL (loaded by tsx --env-file from .env.local).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matchIngredients } from '../src/engine/match';
import { parseRulesFile } from '../src/engine/schema';
import { ConfigError, loadConfig } from '../src/server/config';
import { ProviderError, readLabelChain, type ImageMime } from '../src/server/labelProvider';

const PHOTOS = ['hit.jpg', 'ambiguous.jpg', 'nothing.jpg'];
const MIME: Record<string, ImageMime> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

async function main() {
  let cfg;
  try {
    cfg = loadConfig(process.env);
  } catch (e) {
    if (e instanceof ConfigError) {
      console.error(`CONFIG ERROR: ${e.message}`);
      console.error('Set the variables in .env.local (see .env.example).');
      process.exit(1);
    }
    throw e;
  }
  console.log(`model: ${cfg.model} | fallbacks: ${cfg.fallbacks.join(', ') || 'none'} | total budget: ${cfg.timeoutMs} ms | key: set`);

  const rules = parseRulesFile(JSON.parse(readFileSync('data/rules.json', 'utf8'))).rules;
  let failures = 0;

  for (const name of PHOTOS) {
    const path = join('public', 'demo', name);
    console.log(`\n=== ${name} ===`);
    if (!existsSync(path)) {
      console.log('MISSING: put the photo at ' + path);
      failures++;
      continue;
    }
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
    const t0 = Date.now();
    try {
      const { result: r, model } = await readLabelChain({ bytes: new Uint8Array(readFileSync(path)), mimeType: MIME[ext] }, cfg);
      const ms = Date.now() - t0;
      console.log(`status: ok | model: ${model} | latency: ${ms} ms | legible: ${r.legible}`);
      console.log('text:', r.text === '' ? '(empty)' : r.text);
      const m = matchIngredients(r.text, rules, { legible: r.legible });
      console.log(`grade: ${m.outcome}${m.retakeReason ? ` (${m.retakeReason})` : ''}`);
      for (const x of m.matches) console.log(`  - ${x.ruleId}: "${x.matchedText}" [${x.grade}${x.mayContain ? ', may contain' : ''}, ${x.evidenceLevel}]`);
      for (const x of m.excluded) console.log(`  - excluded: ${x.exclusion}`);
    } catch (e) {
      failures++;
      const ms = Date.now() - t0;
      if (e instanceof ProviderError) {
        console.log(`status: FAILED (${e.kind}${e.status ? `, HTTP ${e.status}` : ''}) | latency: ${ms} ms`);
        if (e.kind === 'model_rejected')
          console.log(`The provider rejected the model name "${cfg.model}". Try the fallback: set LABEL_MODEL=gemini-3.6-flash in .env.local.`);
        if (e.kind === 'auth') console.log('The provider rejected the API key (check LABEL_API_KEY).');
        if (e.kind === 'rate_limited') console.log('The provider is rate limiting this key; wait and retry.');
      } else {
        console.log(`status: FAILED (unexpected error) | latency: ${ms} ms`);
      }
    }
  }
  process.exit(failures > 0 ? 1 : 0);
}

main();
