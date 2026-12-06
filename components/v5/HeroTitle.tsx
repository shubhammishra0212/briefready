"use client";
/*
 * The hero headline, set in the palette's display gradient. On load each word rises out of its
 * own mask (transform inside an overflow clip), and the gradient sweeps across the line once and
 * rests (background-position / size only). Every word carries its slice of ONE gradient: the
 * words are transformed, so a gradient clipped on the h1 would not paint through them. Their
 * offsets inside the h1 are measured so the slices line up into a continuous gradient.
 * Before measuring (server render) each word shows the whole gradient, which still reads fine.
 * Reduced motion: no rise, no sweep, the finished headline.
 */
import { useLayoutEffect, useRef } from "react";
import s from "./v5.module.css";

const WORDS: { w: string; em?: boolean; after?: string }[] = [
  { w: "Take" },
  { w: "your" },
  { w: "client’s" },
  { w: "message" },
  { w: "apart", em: true, after: "." },
];

export function HeroTitle({ id }: { id: string }) {
  const h1 = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = h1.current;
    if (!el) return;
    const measure = () => {
      el.style.setProperty("--gw", `${el.offsetWidth}px`);
      el.style.setProperty("--gh", `${el.offsetHeight}px`);
      // Layout offsets ignore transforms, so a word mid-rise still gets its resting slice.
      el.querySelectorAll<HTMLElement>("[data-word]").forEach((w) => {
        w.style.setProperty("--wx", `${w.offsetLeft}px`);
        w.style.setProperty("--wy", `${w.offsetTop}px`);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  return (
    <h1 ref={h1} id={id} className={`${s.display} ${s.h1} ${s.heroTitle}`}>
      {WORDS.map((x, i) => (
        <span key={x.w}>
          <span className={s.mask}>
            <span
              data-word=""
              className={s.word}
              style={{ ["--i" as string]: i } as React.CSSProperties}
            >
              {x.em ? <em>{x.w}</em> : x.w}
              {x.after}
            </span>
          </span>
          {i < WORDS.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}
