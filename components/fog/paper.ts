/* A seeded torn-paper edge: the same seed always tears the same way. Plain data. */

/** Small, fast, seeded PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (v: number) => Math.round(v * 10) / 10;

/** A torn paper edge along the top of a box (100 wide, height h), as a path. */
export function tornEdge(seed: number, h = 14, step = 1.4) {
  const r = rng(seed);
  let d = `M0 ${h}`;
  for (let x = 0; x <= 100; x += step * (0.5 + r())) {
    d += `L${f1(x)} ${f1(h * (0.15 + r() * 0.55 + (r() < 0.12 ? 0.25 : 0)))}`;
  }
  return `${d}L100 ${h * 0.4}L100 ${h}Z`;
}
