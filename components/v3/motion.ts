"use client";
/*
 * Motion gates for the conversation page.
 *
 * Everything renders complete on the server. Only after hydration, and only
 * when the reader hasn't asked for reduced motion, do below-the-fold beats
 * step back to a "waiting" state so they can arrive as the reader scrolls.
 */
import { useInView, useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/** True only on the client, after hydration, with motion allowed. */
export function useMotionOK() {
  return useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(QUERY).matches,
    () => false,
  );
}

export type Phase = "static" | "waiting" | "live";

/**
 * "static": final state (server, reduced motion, or already on screen at load).
 * "waiting": armed, not reached yet. "live": reached; play the entrance.
 */
export function useArm<T extends HTMLElement>(margin = "0px 0px -16% 0px") {
  const ref = useRef<T | null>(null);
  const [armed, setArmed] = useState(false);
  const setRef = useCallback((el: T | null) => {
    ref.current = el;
    if (!el) return;
    if (window.matchMedia(QUERY).matches) return;
    if (el.getBoundingClientRect().top > window.innerHeight * 0.9) setArmed(true);
  }, []);
  const inView = useInView(ref, { once: true, margin: margin as `${number}px` });
  const phase: Phase = !armed ? "static" : inView ? "live" : "waiting";
  return [setRef, phase, ref] as const;
}

/** Scroll progress (0–1) through a pinned beat, quantised so renders stay cheap. */
export function usePinProgress<T extends HTMLElement>(steps = 240) {
  const ref = useRef<T | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [p, setP] = useState<number | null>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const q = Math.round(Math.min(1, Math.max(0, v)) * steps) / steps;
    setP((old) => (old === q ? old : q));
  });
  return [ref, p ?? 0] as const;
}

/*
 * Arrivals play one after another, like a real chat: if several bubbles come
 * into view together they queue instead of all typing at once. The wait is
 * capped so a fast scroller never waits long.
 */
let nextFree = 0;
export function takeSlot(duration: number) {
  const now = performance.now();
  const wanted = Math.max(now, nextFree);
  const start = Math.min(wanted, now + 500);
  nextFree = Math.max(nextFree, start + duration);
  // When the queue is backed up (fast scrolling), skip the typing dots.
  return { wait: start - now, backedUp: wanted > start };
}
