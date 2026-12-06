"use client";
/*
 * Odometer readout of the example's real counts. The server renders the final
 * numbers. After mount, if the readout is still below the fold and the reader
 * allows motion, the drums reset to 0 and roll to their value when seen.
 */
import { useEffect, useRef } from "react";
import type { Label } from "@/engine/types";
import { Status } from "./Status";
import s from "./v2.module.css";

type Item = { label: Label; value: number; note: React.ReactNode };

export function Readout({ items }: { items: Item[] }) {
  const root = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only drums still below the fold reset; each rolls when its own window is seen.
    const drums = [...el.querySelectorAll<HTMLElement>("[data-drum]")].filter(
      (d) => d.parentElement!.getBoundingClientRect().top > window.innerHeight * 0.9,
    );
    if (!drums.length) return;
    drums.forEach((d) => {
      d.style.transition = "none";
      d.style.transform = "translateY(0)";
    });
    const io = new IntersectionObserver(
      (entries) => {
        // Drums that come into view together still roll one after another.
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const d = e.target.querySelector<HTMLElement>("[data-drum]");
            if (!d) return;
            io.unobserve(e.target);
            d.style.transition = `transform 1.9s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.18}s`;
            d.style.transform = `translateY(-${d.dataset.final}em)`;
          });
      },
      { threshold: 0.8 },
    );
    drums.forEach((d) => io.observe(d.parentElement!));
    return () => io.disconnect();
  }, []);

  return (
    <dl ref={root} className={`${s.g} ${s.readout}`}>
      {items.map((it) => {
        const strip = [...Array(10).keys(), ...Array.from({ length: it.value + 1 }, (_, i) => i)];
        return (
          <div key={it.label} className={`${s.readItem} col-span-full lg:col-span-4`}>
            <dt className={s.readLabel}>
              <Status label={it.label} className={s.statusBig} />
            </dt>
            <dd className={s.drumWin}>
              <span className="sr-only">{it.value}</span>
              <span
                data-drum
                data-final={strip.length - 1}
                aria-hidden="true"
                className={s.drum}
                style={{ transform: `translateY(-${strip.length - 1}em)` }}
              >
                {strip.map((d, i) => (
                  <span key={i} className={s.gt}>
                    {d}
                  </span>
                ))}
              </span>
            </dd>
            <dd className={s.readNote}>{it.note}</dd>
          </div>
        );
      })}
    </dl>
  );
}
