/*
 * The hill-country scenery, drawn in code. Each ridge is seeded noise smoothed
 * into a curve, so the same seed always paints the same hill (no image files,
 * no layout shift, a few KB of SVG). Plain data: safe on server and client.
 *
 * Coordinates are in a 1600 × 900 box. Shapes run past every edge so layers
 * can move without showing a gap.
 */

export const W = 1600;
export const H = 900;
const X0 = -320;
const X1 = W + 320;

export type Pt = [number, number];

/** Small, fast, seeded PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 1-D value noise with a few octaves, 0..1. */
function noise1(seed: number, octaves: number) {
  const r = rng(seed);
  const table = Array.from({ length: 256 }, () => r());
  const at = (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return table[i & 255] * (1 - s) + table[(i + 1) & 255] * s;
  };
  return (x: number) => {
    let v = 0;
    let amp = 1;
    let sum = 0;
    let fr = 1;
    for (let o = 0; o < octaves; o++) {
      v += at(x * fr + o * 17.3) * amp;
      sum += amp;
      amp *= 0.5;
      fr *= 2.03;
    }
    return v / sum;
  };
}

export type RidgeSpec = {
  seed: number;
  /** Baseline height (y) of the ridge. */
  y: number;
  /** How far the ridge rises and falls around its baseline. */
  amp: number;
  /** Hills across the frame (roughly). */
  hills?: number;
  octaves?: number;
  /** Tilt across the frame: positive rises to the right. */
  tilt?: number;
  step?: number;
};

export function ridge({ seed, y, amp, hills = 3, octaves = 4, tilt = 0, step = 40 }: RidgeSpec) {
  const n = noise1(seed, octaves);
  const pts: Pt[] = [];
  for (let x = X0; x <= X1; x += step) {
    const u = x / W;
    pts.push([x, y - (n(u * hills) - 0.5) * 2 * amp - tilt * (u - 0.5)]);
  }
  return pts;
}

const f1 = (v: number) => Math.round(v * 10) / 10;

/** A smooth curve through the points (Catmull-Rom as cubic Béziers). */
export function curve(pts: Pt[]) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}

/** The ridge filled down to well below the frame. */
export function area(pts: Pt[], bottom = H * 1.6) {
  return `${curve(pts)}L${X1} ${bottom}L${X0} ${bottom}Z`;
}

/** Height of the ridge at x. */
export function yAt(pts: Pt[], x: number) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    if (x >= ax && x <= bx) {
      const t = (x - ax) / (bx - ax);
      const s = t * t * (3 - 2 * t);
      return ay + (by - ay) * s;
    }
  }
  return pts[pts.length - 1][1];
}

/** Rows of tea bushes: the ridge line, repeated down the slope, each a little wavier. */
export function teaRows(pts: Pt[], seed: number, rows: number, gap: number) {
  const r = rng(seed);
  const out: string[] = [];
  for (let k = 1; k <= rows; k++) {
    const g = gap * k * (1 + k * 0.08);
    const wob = noise1(seed + k * 31, 2);
    const row: Pt[] = pts.map(([x, y]) => [x, y + g + (wob(x / 220) - 0.5) * (6 + k * 1.5)]);
    out.push(curve(row));
    r();
  }
  return out;
}

/** Grass blades and wild flowers for the foreground strip. */
export function meadow(seed: number, count: number, base: number, tall: number) {
  const r = rng(seed);
  const blades: string[] = [];
  const flowers: { x: number; y: number; r: number; c: number }[] = [];
  for (let i = 0; i < count; i++) {
    const x = X0 + r() * (X1 - X0);
    const h = tall * (0.35 + r() * 0.65);
    const lean = (r() - 0.4) * h * 0.5;
    const w = 3 + r() * 5;
    const y0 = base + r() * 40;
    blades.push(
      `M${f1(x - w)} ${f1(y0)}Q${f1(x + lean * 0.3)} ${f1(y0 - h * 0.6)} ${f1(x + lean)} ${f1(y0 - h)}Q${f1(x + lean * 0.2 + w * 0.6)} ${f1(y0 - h * 0.5)} ${f1(x + w)} ${f1(y0)}Z`,
    );
    if (r() < 0.16)
      flowers.push({ x: x + lean, y: y0 - h, r: 5 + r() * 7, c: Math.floor(r() * 3) });
  }
  return { blades, flowers };
}

/** A torn paper edge along the top of a box (100 wide, height h), as a path. */
export function tornEdge(seed: number, h = 14, step = 1.4) {
  const r = rng(seed);
  let d = `M0 ${h}`;
  for (let x = 0; x <= 100; x += step * (0.5 + r())) {
    d += `L${f1(x)} ${f1(h * (0.15 + r() * 0.55 + (r() < 0.12 ? 0.25 : 0)))}`;
  }
  return `${d}L100 ${h * 0.4}L100 ${h}Z`;
}
