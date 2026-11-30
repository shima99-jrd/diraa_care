// npm run make:icons: writes the DIRAA CARE logo files and the PWA icons from scripts/logo-shapes.ts
// (original artwork; no dependencies, PNGs are rasterised here with node:zlib). Outputs:
//   src/assets/logo.svg, logo-full.svg, logo-mono.svg, public/favicon.svg, public/icons/icon-192.png, icon-512.png, icon-maskable-512.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { COLORS, MARK, MONO_PARTS, MONO_RIM, pathToPolygon } from './logo-shapes';

// ---------- SVG files ----------
const paths = MARK.map((s) => `<path d="${s.d}" fill="${s.fill}"/>`).join('');
const title = '<title>درعة كير DIRAA CARE</title>';
const mark = (extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img"${extra}>${title}${paths}</svg>\n`;

mkdirSync(join('src', 'assets'), { recursive: true });
writeFileSync(join('src', 'assets', 'logo.svg'), mark());
writeFileSync(
  join('src', 'assets', 'logo-mono.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img">${title}<path d="${MONO_RIM}" fill="${COLORS.deep}" fill-rule="evenodd"/>${MONO_PARTS.map((d) => `<path d="${d}" fill="${COLORS.deep}"/>`).join('')}</svg>\n`,
);
// full logo: mark + "DIRAA CARE" + "درعة كير" on its own deep-green plate, so it reads on any background
writeFileSync(
  join('src', 'assets', 'logo-full.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 80" role="img">${title}<rect width="264" height="80" rx="16" fill="${COLORS.deep}"/><g transform="translate(12 8) scale(1)">${paths}</g><text x="88" y="38" font-family="'IBM Plex Sans',system-ui,sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="${COLORS.cream}">DIRAA CARE</text><text x="88" y="62" font-family="'IBM Plex Sans Arabic','IBM Plex Sans',system-ui,sans-serif" font-size="20" font-weight="600" fill="${COLORS.gold}">درعة كير</text></svg>\n`,
);
writeFileSync(
  join('public', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${COLORS.deep}"/><g transform="translate(6.4 6.4) scale(0.8)">${paths}</g></svg>\n`,
);

// ---------- PNG icons (software rasteriser: 3x3 supersampling, painter's algorithm) ----------
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Buffer) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Buffer) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const shapes = MARK.map((s) => {
  const poly = pathToPolygon(s.d);
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  return { poly, color: hex(s.fill), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
});
const inside = (poly: Array<[number, number]>, x: number, y: number) => {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
};

/** scale: share of the canvas used by the mark (maskable icons need extra padding around it). */
function png(size: number, scale: number): Buffer {
  const bg = hex(COLORS.deep);
  const k = (size * scale) / 64;
  const o = (size - 64 * k) / 2;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const N = 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < N; sy++)
        for (let sx = 0; sx < N; sx++) {
          const vx = (x + (sx + 0.5) / N - o) / k, vy = (y + (sy + 0.5) / N - o) / k;
          let col = bg;
          for (let s = shapes.length - 1; s >= 0; s--) {
            const sh = shapes[s];
            if (vx >= sh.box[0] && vx <= sh.box[2] && vy >= sh.box[1] && vy <= sh.box[3] && inside(sh.poly, vx, vy)) {
              col = sh.color;
              break;
            }
          }
          r += col[0]; g += col[1]; b += col[2];
        }
      const p = y * (size * 3 + 1) + 1 + x * 3;
      raw[p] = Math.round(r / (N * N));
      raw[p + 1] = Math.round(g / (N * N));
      raw[p + 2] = Math.round(b / (N * N));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const dir = join('public', 'icons');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'icon-192.png'), png(192, 0.84));
writeFileSync(join(dir, 'icon-512.png'), png(512, 0.84));
writeFileSync(join(dir, 'icon-maskable-512.png'), png(512, 0.6));
console.log('wrote src/assets/logo*.svg, public/favicon.svg and public/icons/*.png');
