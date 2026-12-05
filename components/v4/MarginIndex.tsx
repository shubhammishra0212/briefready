"use client";
/* The sticky margin index (desktop): which part of the file you're reading, and how far in. */
import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import s from "./case.module.css";

export type IndexEntry = { id: string; num: string; label: string };

export function MarginIndex({
  entries,
  cta,
}: {
  entries: IndexEntry[];
  cta: { href: string; label: string };
}) {
  const [active, setActive] = useState(entries[0]?.id);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const els = entries
      .map((e) => document.getElementById(e.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [entries]);

  return (
    <nav aria-label="In this file" className={s.index}>
      <p className={s.indexHead}>In this file</p>
      <div className={s.indexBody}>
        <span className={s.indexTrack} aria-hidden="true">
          <motion.span className={s.indexFill} style={{ scaleY: progress }} />
        </span>
        <ol className={s.indexList}>
          {entries.map((e) => (
            <li key={e.id}>
              <a
                href={`#${e.id}`}
                className={s.indexLink}
                aria-current={active === e.id ? "location" : undefined}
              >
                <span className={s.indexNum}>{e.num}</span>
                <span>{e.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <a href={cta.href} className={s.indexCta}>
        {cta.label}
        <span aria-hidden="true"> →</span>
      </a>
    </nav>
  );
}
