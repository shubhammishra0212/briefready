"use client";
/*
 * The hero parallax for browsers without CSS scroll-driven animations
 * (design.md §6.3). A passive scroll listener, throttled to one write per
 * frame and attached only while the hero is on screen, writes the same
 * travel the CSS would, from the same config. Does nothing where CSS handles
 * it, or when the reader prefers reduced motion.
 */
import { useEffect, useRef } from "react";
import { HERO, HERO_MOBILE, HERO_RANGE_VH, type Travel } from "./parallax.config";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function ParallaxFallback() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline: scroll()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = ref.current?.parentElement;
    if (!hero) return;
    const layers = [...hero.querySelectorAll<HTMLElement>("[data-layer]")];
    let frame = 0;

    const apply = () => {
      frame = 0;
      const phone = window.innerWidth < 768;
      const range = phone ? window.innerHeight : (window.innerHeight * HERO_RANGE_VH) / 100;
      const p = clamp(window.scrollY / range);
      for (const el of layers) {
        const name = el.dataset.layer!;
        const t: Travel | undefined = phone ? HERO_MOBILE[name] : HERO[name];
        if (!t) {
          el.style.translate = el.style.scale = el.style.opacity = "";
          continue;
        }
        const ty = lerp(t.fromTy ?? 0, t.ty ?? 0, p);
        const tx = lerp(0, t.tx ?? 0, p);
        let o = lerp(t.fromO ?? 1, t.o ?? 1, p);
        if (name === "copy") o = p < 0.6 ? 1 : lerp(1, t.o ?? 1, (p - 0.6) / 0.4);
        if (name === "card") o = lerp(t.fromO ?? 1, 1, clamp(p / 0.5));
        el.style.translate = `${tx}vw ${ty}vh`;
        el.style.scale = String(lerp(1, t.s ?? 1, p));
        el.style.opacity = String(o);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else window.removeEventListener("scroll", onScroll);
    });
    io.observe(hero);
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <span ref={ref} hidden />;
}
