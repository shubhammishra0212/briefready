/*
 * Every hero layer's travel, in one place (design.md §6.3, §9). Tune the
 * motion here, not in the components. The CSS keyframes read these as custom
 * properties; the fallback for browsers without scroll-driven animations
 * (ParallaxFallback) reads the same numbers.
 *
 * ty / tx: travel at the end of the range, in vh / vw. s: scale. o: opacity.
 * from*: the starting value when it isn't the resting one.
 */
export type Travel = {
  ty?: number;
  tx?: number;
  s?: number;
  o?: number;
  fromTy?: number;
  fromO?: number;
};

/** Desktop: the hero stage is pinned while you scroll the first 70vh. */
export const HERO_RANGE_VH = 70;

export const HERO: Record<string, Travel> = {
  dawn: { o: 0, fromO: 0.6 },
  sun: { ty: -6, o: 1, fromO: 0.7 },
  far: { ty: -8 },
  "mist-far": { tx: -14, o: 0.15 },
  mid: { ty: -16, s: 1.04 },
  "mist-near": { tx: 18, o: 0 },
  copy: { ty: -28, o: 0 },
  card: { ty: 0, fromTy: 22, o: 1, fromO: 0.55 },
  foreground: { ty: -18, s: 1.06 },
};

/** Phones: no pin, three layers, half the travel, over the hero's own height. */
export const HERO_MOBILE: Record<string, Travel> = {
  far: { ty: -4 },
  mid: { ty: -8 },
  foreground: { ty: -15, s: 1.04 },
};

/** Inline custom properties for one layer, for the CSS keyframes to read. */
export function travelVars(t: Travel, m?: Travel): React.CSSProperties {
  const v: Record<string, string | number> = {};
  if (t.ty !== undefined) v["--ty"] = `${t.ty}vh`;
  if (t.tx !== undefined) v["--tx"] = `${t.tx}vw`;
  if (t.s !== undefined) v["--s"] = t.s;
  if (t.o !== undefined) v["--o"] = t.o;
  if (t.fromTy !== undefined) v["--ty0"] = `${t.fromTy}vh`;
  if (t.fromO !== undefined) v["--o0"] = t.fromO;
  if (m?.ty !== undefined) v["--mty"] = `${m.ty}vh`;
  if (m?.s !== undefined) v["--ms"] = m.s;
  return v as React.CSSProperties;
}
