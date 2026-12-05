"use client";
/*
 * Three promises, typed onto strips of paper. Each strip feeds in from the
 * left and its line is typed out character by character as it rises into
 * view. Screen readers get the plain sentence; the typed copy is hidden from
 * them. Before hydration and with reduced motion, every line is fully typed.
 */
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { s } from "./bits";
import { useLive } from "./hooks";

export type PromiseSpec = { line: string; detail: string };

function Strip({ p, i }: { p: PromiseSpec; i: number }) {
  const live = useLive();
  const ref = useRef<HTMLLIElement>(null);
  const [typed, setTyped] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.4"] });
  const x = useTransform(scrollYProgress, [0, 0.35], [-56, 0]);
  const n = p.line.length;

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!live) return;
    const t = Math.max(0, Math.min(1, (v - 0.2) / 0.75));
    setTyped(Math.round(t * n));
  });

  const shown = live && typed !== null ? typed : n;
  const offset = [0, 48, 16][i % 3];

  return (
    <li ref={ref} className="relative" style={{ marginLeft: `min(${offset}px, 6vw)` }}>
      <motion.div
        className={`${s.strip} px-7 py-4 sm:px-10 sm:py-5 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.5deg]"}`}
        style={live ? { x } : undefined}
      >
        <p className={`${s.typed} text-[17px] leading-[1.55] sm:text-[22px]`}>
          <span className="sr-only">{p.line}</span>
          <span aria-hidden="true">
            {[...p.line].map((ch, k) => (
              <span key={k} style={k < shown ? undefined : { visibility: "hidden" }}>
                {k === shown && live ? (
                  <span className="relative inline-block w-0">
                    <span
                      className={`${s.caret} absolute bottom-[-0.2em] left-0`}
                      style={{ visibility: "visible" }}
                    />
                  </span>
                ) : null}
                {ch}
              </span>
            ))}
          </span>
        </p>
      </motion.div>
      <p className="mt-3 max-w-[560px] pl-7 text-[16px] leading-[1.6] text-muted sm:pl-10">
        {p.detail}
      </p>
    </li>
  );
}

export function Promises({ items }: { items: PromiseSpec[] }) {
  return (
    <ol className="space-y-10 sm:space-y-12">
      {items.map((p, i) => (
        <Strip key={p.line} p={p} i={i} />
      ))}
    </ol>
  );
}
