// npm run check:offline: after `npm run build`, checks that the generated service worker precaches everything the
// app needs to open with the network off: index.html, every JS and CSS file, the fonts, icons and the manifest,
// and that /api is never served from the cache. (This is a static check of dist/sw.js; it does not run a browser.
// The live check is: open the app once online, then use DevTools > Network > Offline and reload.)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
if (!existsSync(join(DIST, 'sw.js'))) {
  console.error('dist/sw.js not found. Run: npm run build');
  process.exit(1);
}
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8');
const precached = new Set([...sw.matchAll(/\{url:"([^"]+)"/g)].map((m) => m[1]));

const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(DIST).map((f) => relative(DIST, f).replaceAll('\\', '/'));
// Not needed offline: the worker itself, its runtime, and the legacy .woff copies (every current browser uses .woff2).
// Also not needed: public/demo/*.jpg, the sample label photos. They are only inputs of `npm run build:demo`; the app
// never loads them (the saved examples are text in data/demo-results.json, bundled in the JS).
const needed = files.filter((f) => f !== 'sw.js' && !/^workbox-.*\.js$/.test(f) && !f.endsWith('.woff') && !f.startsWith('demo/'));

let failed = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? 'ok     ' : 'MISSING'} ${what}`);
  if (!ok) failed++;
};
for (const f of needed) check(precached.has(f), f);
// The /showcase route: its logo, its page chunk (and its stylesheet) must be built AND precached, so it opens offline.
// The logo is small, so the build inlines it (a data: URI inside the page chunk); if it is ever emitted as a file it must be precached.
const logoFile = needed.find((f) => /^assets\/logo-.*\.svg$/.test(f));
const showcaseChunk = needed.find((f) => f.endsWith('.js') && readFileSync(join(DIST, f), 'utf8').includes('sc-phone-app'));
check(!!showcaseChunk && precached.has(showcaseChunk), 'showcase page chunk is built and precached');
check(logoFile ? precached.has(logoFile) : !!showcaseChunk && readFileSync(join(DIST, showcaseChunk), 'utf8').includes('data:image/svg+xml'), 'showcase logo is precached (as a file) or inlined in the precached chunk');
check(needed.some((f) => f.endsWith('.css') && readFileSync(join(DIST, f), 'utf8').includes('.sc-phone')) , 'showcase styles are built');
check(/rewrites/.test(readFileSync('vercel.json', 'utf8')) && readFileSync('vercel.json', 'utf8').includes('/showcase'), 'vercel.json rewrites /showcase to the app shell');
check(/skipWaiting\(\)/.test(sw) && /clientsClaim\(\)/.test(sw), 'new versions activate and take control without a second visit (skipWaiting + clientsClaim)');
check(/createHandlerBoundToURL\("index\.html"\)/.test(sw), 'page navigations fall back to the cached index.html');
check(/denylist:\[\/\^\\\/api\\\//.test(sw), 'navigation fallback excludes /api');
check(![...precached].some((u) => u.startsWith('api') || u.startsWith('/api')), 'no /api URL is precached');
console.log(`\n${precached.size} precache entries, ${needed.length} files required offline. ${failed === 0 ? 'All present.' : `${failed} problem(s).`}`);
process.exit(failed === 0 ? 0 : 1);
