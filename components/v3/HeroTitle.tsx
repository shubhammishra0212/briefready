"use client";
/*
 * The hero headline, arriving like a message: each word rises out of its own
 * mask, then the palette's display gradient flows in from the left like ink
 * and rests. Transform and background-position only; the server markup is the
 * finished headline.
 *
 * Gradient text can't paint through transformed children, so each word
 * carries the gradient itself, sized to the whole headline and offset by the
 * word's position (measured here), which keeps it continuous across lines.
 */
import { useLayoutEffect, useRef } from "react";
import s from "./v3.module.css";

const WORDS: { t: string; em?: boolean }[] = [
  { t: "Read" },
  { t: "what" },
  { t: "your" },
  { t: "client" },
  { t: "actually", em: true },
  { t: "said." },
];

export function HeroTitle({ id }: { id: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const h = ref.current;
    if (!h) return;
    const measure = () => {
      h.style.setProperty("--hw", `${h.clientWidth}px`);
      h.style.setProperty("--hh", `${h.clientHeight}px`);
      h.querySelectorAll<HTMLElement>(`.${s.w}`).forEach((w) => {
        const inner = w.firstElementChild as HTMLElement | null;
        if (!inner) return;
        inner.style.setProperty("--ox", `${w.offsetLeft}px`);
        inner.style.setProperty("--oy", `${w.offsetTop}px`);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(h);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  return (
    <h1 id={id} ref={ref} className={s.h1}>
      {WORDS.map((w, i) => {
        const word = (
          <span className={s.w}>
            <span className={s.wi} style={{ ["--i" as string]: i }}>
              {w.t}
            </span>
          </span>
        );
        return (
          <span key={w.t}>
            {w.em ? <em>{word}</em> : word}
            {i < WORDS.length - 1 ? " " : null}
          </span>
        );
      })}
    </h1>
  );
}
