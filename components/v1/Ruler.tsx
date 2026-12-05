"use client";
/*
 * A steel-rule edge down the left of the desk (wide screens only). The blade
 * marker shows how far down the table you are.
 */
import { motion, useScroll, useTransform } from "motion/react";
import { s } from "./bits";
import { useLive } from "./hooks";

export function Ruler() {
  const live = useLive();
  const { scrollYProgress } = useScroll();
  const top = useTransform(
    scrollYProgress,
    (v) => `calc(${(v * 100).toFixed(2)}% - ${(v * 16).toFixed(1)}px)`,
  );
  return (
    <div
      aria-hidden="true"
      className={`${s.ruler} fixed top-0 bottom-0 left-0 z-40 hidden w-10 text-ink lg:block`}
    >
      <div
        className={`${s.ticksY} absolute top-0 right-0 bottom-0`}
        style={{ transform: "scaleX(-1)" }}
      />
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="absolute left-1.5 text-[14px] font-semibold text-muted tabular-nums"
          style={{ top: (i + 1) * 120 - 10 }}
        >
          {i + 1}
        </span>
      ))}
      <motion.span className="absolute right-0 block h-4 w-6" style={{ top: live ? top : 0 }}>
        <svg viewBox="0 0 24 16" className="h-4 w-6">
          <path d="M24 8 L6 0 L0 0 L0 16 L6 16 Z" fill="var(--ink)" />
        </svg>
      </motion.span>
    </div>
  );
}
