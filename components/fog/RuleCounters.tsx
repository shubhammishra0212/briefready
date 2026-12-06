"use client";
/*
 * Scene 5, "Counted by rules, not by AI" (design.md §4): the example's real
 * counts on glass tiles over clear midday hills. The server renders the final
 * numbers. If the tiles are still below the fold when the page loads and the
 * reader allows motion, each number counts up once (800ms) when it is seen.
 * Screen readers only ever get the final number.
 */
import { useEffect, useRef } from "react";
import type { Label } from "@/engine/types";
import { Mark } from "./Mark";
import s from "./scenes.module.css";

type Item = { label: Label; value: number; note: React.ReactNode };

export function RuleCounters({ items }: { items: Item[] }) {
  const root = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    const nums = [...el.querySelectorAll<HTMLElement>("[data-n]")];
    nums.forEach((n) => (n.textContent = "0"));
    let frame = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let t0 = -1;
        const tick = (now: number) => {
          if (t0 < 0) t0 = now;
          const k = Math.min(1, (now - t0) / 800);
          const ease = 1 - Math.pow(1 - k, 3);
          nums.forEach((n) => (n.textContent = String(Math.round(Number(n.dataset.n) * ease))));
          if (k < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      nums.forEach((n) => (n.textContent = n.dataset.n!));
    };
  }, []);

  return (
    <dl ref={root} className={s.tiles} data-reveal-group data-stagger="120">
      {items.map((it) => (
        <div key={it.label} className={s.tileGlass} data-reveal="lg">
          <dt>
            <Mark label={it.label} />
          </dt>
          <dd className={s.big}>
            <span className="sr-only">{it.value}</span>
            <span data-n={it.value} aria-hidden="true">
              {it.value}
            </span>
          </dd>
          <dd className={s.tileNote}>{it.note}</dd>
        </div>
      ))}
    </dl>
  );
}
