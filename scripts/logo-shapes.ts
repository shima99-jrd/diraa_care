// The DIRAA CARE mark, drawn from scratch (original artwork, no copied logo or stock image).
// Concept: a shield (from "الدرع", shield) holding a scan frame (four corner brackets) around a small leaf.
// Deep green, cream and gold. No checkmark, tick or any symbol that could read as "approved".
// One source of truth: `npm run make:icons` turns these shapes into the SVG files and the PNG app icons.
// Only absolute M, L, C and Z commands are used, so a tiny rasteriser can draw the same shapes.
export const COLORS = { deep: '#0b2e26', green: '#0e4636', gold: '#d4ae52', cream: '#f6efdc' } as const;

export interface Shape {
  d: string;
  fill: string;
}

const SHIELD_OUTER = 'M32 3 L56 11 L56 31 C56 46 46 56 32 61 C18 56 8 46 8 31 L8 11 Z';
const SHIELD_INNER = 'M32 7 L52 13.6 L52 31 C52 43.6 44 52 32 56.6 C20 52 12 43.6 12 31 L12 13.6 Z';
// four L-shaped corner brackets of the scan frame (frame is 20..44 by 19..43)
const BRACKETS = [
  'M20 19 L26 19 L26 22 L23 22 L23 25 L20 25 Z',
  'M44 19 L38 19 L38 22 L41 22 L41 25 L44 25 Z',
  'M20 43 L26 43 L26 40 L23 40 L23 37 L20 37 Z',
  'M44 43 L38 43 L38 40 L41 40 L41 37 L44 37 Z',
];
const LEAF = 'M32 24 C38.5 27 39.5 33 32 39 C24.5 33 25.5 27 32 24 Z';
const VEIN = 'M31.3 28 L32.7 28 L32.7 36 L31.3 36 Z';

/** Full-colour mark, painted back to front. */
export const MARK: Shape[] = [
  { d: SHIELD_OUTER, fill: COLORS.gold },
  { d: SHIELD_INNER, fill: COLORS.green },
  ...BRACKETS.map((d) => ({ d, fill: COLORS.cream })),
  { d: LEAF, fill: COLORS.gold },
  { d: VEIN, fill: COLORS.green },
];

/** One-colour mark: a shield rim (outer minus inner, even-odd), the brackets and the leaf. */
export const MONO_RIM = `${SHIELD_OUTER} ${SHIELD_INNER}`;
export const MONO_PARTS = [...BRACKETS, LEAF];

/** Flatten an absolute M/L/C/Z path into a polygon (curves sampled). */
export function pathToPolygon(d: string): Array<[number, number]> {
  const t = d.replace(/([MLCZ])/g, ' $1 ').trim().split(/\s+/);
  const pts: Array<[number, number]> = [];
  let i = 0;
  let cur: [number, number] = [0, 0];
  while (i < t.length) {
    const c = t[i++];
    if (c === 'M' || c === 'L') {
      cur = [Number(t[i++]), Number(t[i++])];
      pts.push(cur);
    } else if (c === 'C') {
      const [x1, y1, x2, y2, x, y] = [0, 1, 2, 3, 4, 5].map(() => Number(t[i++]));
      for (let k = 1; k <= 16; k++) {
        const u = k / 16;
        const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, e = 3 * (1 - u) * u ** 2, f = u ** 3;
        pts.push([a * cur[0] + b * x1 + e * x2 + f * x, a * cur[1] + b * y1 + e * y2 + f * y]);
      }
      cur = [x, y];
    }
    // Z: closes the polygon implicitly
  }
  return pts;
}
