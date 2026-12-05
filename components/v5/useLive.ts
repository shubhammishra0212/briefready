"use client";
import { useSyncExternalStore } from "react";

/*
 * `live` is false on the server, during hydration, and for readers who asked for reduced motion.
 * Every hidden or transformed starting state on this page is applied only when live, so the
 * server-rendered page is complete and readable before (or without) any JavaScript.
 */
function media(query: string) {
  const subscribe = (cb: () => void) => {
    const m = window.matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  };
  const get = () => window.matchMedia(query).matches;
  return { subscribe, get };
}

const motionOk = media("(prefers-reduced-motion: no-preference)");
const wideQ = media("(min-width: 1024px)");

export function useLive() {
  return useSyncExternalStore(motionOk.subscribe, motionOk.get, () => false);
}

export function useWide() {
  return useSyncExternalStore(wideQ.subscribe, wideQ.get, () => true);
}

/** 0..1 position of `p` between a and b. */
export function seg(p: number, a: number, b: number) {
  return Math.min(1, Math.max(0, (p - a) / (b - a)));
}

/** Piecewise-linear keyframes with a soft ease inside each step. */
export function keys(p: number, at: number[], vals: number[]) {
  if (p <= at[0]) return vals[0];
  for (let i = 1; i < at.length; i++) {
    if (p <= at[i]) {
      const t = seg(p, at[i - 1], at[i]);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      return vals[i - 1] + (vals[i] - vals[i - 1]) * e;
    }
  }
  return vals[vals.length - 1];
}
