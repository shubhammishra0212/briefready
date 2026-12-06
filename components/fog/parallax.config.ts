/*
 * Every hero layer's travel, in one place (design.md §6.3, §9). Tune the
 * motion here, not in the components; SceneMotion.tsx plays it.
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
  photo: { ty: -10, s: 1.06 },
  dawn: { o: 0, fromO: 0.6 },
  "mist-far": { tx: -14, o: 0.15 },
  "mist-near": { tx: 18, o: 0 },
  copy: { ty: -28, o: 0 },
  card: { ty: 0, fromTy: 22, o: 1, fromO: 0.55 },
  foreground: { ty: -4, s: 1.06 },
};

/** Phones: no pin, the photo and the grass only, half the travel, over the first screen. */
export const HERO_MOBILE: Record<string, Travel> = {
  photo: { ty: -5 },
  foreground: { ty: -3, s: 1.06 },
};
