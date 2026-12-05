"use client";
/*
 * `live` is false on the server and during hydration, and stays false when the
 * reader asks for reduced motion. Every animated element renders its finished,
 * readable state until `live` turns true, so nothing depends on JS to appear.
 */
import { useSyncExternalStore } from "react";

function media(query: string) {
  return {
    subscribe(cb: () => void) {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const reduced = media("(prefers-reduced-motion: reduce)");
const wide = media("(min-width: 1024px)");

export function useLive(): boolean {
  return useSyncExternalStore(
    reduced.subscribe,
    () => !reduced.get(),
    () => false,
  );
}

/** Desktop layout (lg). False on the server; only read together with `live`. */
export function useWide(): boolean {
  return useSyncExternalStore(wide.subscribe, wide.get, () => false);
}

export const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
/** Progress of `p` through the window [a, b], clamped to 0..1. */
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
