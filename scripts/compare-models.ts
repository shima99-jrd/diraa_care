// npm run compare:models: runs every photo in public/demo/ through each configured model
// (LABEL_MODEL, then LABEL_MODEL_FALLBACKS) and prints the extracted text side by side with latency,
// so the most accurate model can be picked on real labels. Each model is called on its own (no fallback chain).
// Prints status only; never the key.
//   npm run compare:models                       all configured models
//   npm run compare:models -- --models a,b,c     explicit model list
//   npm run compare:models -- --files hit.jpg    only these photos
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { ConfigError, loadConfig } from '../src/server/config';
import { ProviderError, readLabel, type ImageMime } from '../src/server/labelProvider';
import { similarity } from './similarity';

const DIR = join('public', 'demo');
const MIME: Record<string, ImageMime> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

function arg(name: string): string[] | null {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean) : null;
}

interface Run { model: string; ms: number; status: string; legible: boolean | null; text: string }

async function main() {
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
  const models = arg('models') ?? [cfg.model, ...cfg.fallbacks];
  if (!existsSync(DIR)) {
    console.error(`No photos: put images in ${DIR}/`);
    process.exit(1);
  }
  const wanted = arg('files');
  const files = readdirSync(DIR).filter((f) => MIME[extname(f).toLowerCase()] && (!wanted || wanted.includes(f))).sort();
  if (files.length === 0) {
    console.error(`No jpg/png/webp photos found in ${DIR}/`);
    process.exit(1);
  }
  console.log(`models: ${models.join(' | ')}`);
  console.log(`photos: ${files.join(', ')} | per-call timeout: ${cfg.timeoutMs} ms\n`);

  const summary: Array<{ file: string; runs: Run[] }> = [];
  for (const file of files) {
    const bytes = new Uint8Array(readFileSync(join(DIR, file)));
    const mimeType = MIME[extname(file).toLowerCase()];
    console.log(`${'='.repeat(78)}\n${file}\n${'='.repeat(78)}`);
    const runs: Run[] = [];
    for (const model of models) {
      const t0 = Date.now();
      let run: Run;
      try {
        const r = await readLabel({ bytes, mimeType }, { ...cfg, model, fallbacks: [] });
        run = { model, ms: Date.now() - t0, status: 'ok', legible: r.legible, text: r.text };
      } catch (e) {
        const kind = e instanceof ProviderError ? `${e.kind}${e.status ? ` HTTP ${e.status}` : ''}` : 'error';
        run = { model, ms: Date.now() - t0, status: `FAILED (${kind})`, legible: null, text: '' };
      }
      runs.push(run);
      console.log(`\n[${model}]  ${run.status}  ${run.ms} ms${run.legible === null ? '' : `  legible: ${run.legible}`}`);
      console.log(run.text ? run.text : run.status === 'ok' ? '(empty)' : '(no text)');
    }
    summary.push({ file, runs });
    console.log('');
  }

  console.log(`${'='.repeat(78)}\nSUMMARY (latency ms | agreement with the first model that read, 0-100)\n${'='.repeat(78)}`);
  const pad = (s: string, n: number) => s.slice(0, n).padEnd(n);
  console.log(pad('photo', 22) + models.map((m) => pad(m, 26)).join(''));
  for (const { file, runs } of summary) {
    const ref = runs.find((r) => r.status === 'ok' && r.legible);
    const cells = runs.map((r) => {
      if (r.status !== 'ok') return pad(`${r.status} ${r.ms}`, 26);
      if (!r.legible) return pad(`not legible ${r.ms}`, 26);
      const agree = ref && ref !== r ? ` ~${similarity(ref.text, r.text)}` : '';
      return pad(`${r.ms}${agree}`, 26);
    });
    console.log(pad(file, 22) + cells.join(''));
  }
  console.log('\nNote: there is no ground truth here. Compare the texts above with the printed label by eye; agreement only shows how similar two models are.');
}

main();
