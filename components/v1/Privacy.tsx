"use client";
/*
 * Privacy, shown rather than told: as you scroll, an eraser sweeps the
 * client's message off the scrap, leaving only crumbs. The scrap is a
 * decorative copy of the example; the facts are in the text beside it.
 */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Tape, s } from "./bits";
import { easeInOut, span, useLive } from "./hooks";

const CRUMBS = [
  [12, 30, 5],
  [26, 62, 4],
  [41, 44, 6],
  [55, 70, 4],
  [68, 36, 5],
  [80, 58, 4],
  [90, 40, 3],
];

export function Privacy({ message }: { message: string }) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.8", "end 0.45"] });
  const e = useTransform(p, (v) => easeInOut(span(v, 0.15, 0.85)));
  const clip = useTransform(e, (v) => `inset(-10% ${(v * 100).toFixed(1)}% -10% -2%)`);
  const left = useTransform(e, (v) => `${((1 - v) * 100).toFixed(1)}%`);
  const eraserR = useTransform(p, (v) => Math.sin(v * 40) * 3);
  const eraserO = useTransform(e, (v) => (v > 0.001 && v < 0.999 ? 1 : 0));

  return (
    <div ref={ref} className="relative pt-4">
      <Tape className="-top-1 left-10 z-10 -rotate-6" />
      <div className={`${s.tornWrap} rotate-[1deg]`}>
        <div className={`${s.scrap} ${s.torn} px-7 pt-7 pb-10`}>
          <p className="text-[14px] font-semibold text-muted">After your review</p>
          <div aria-hidden="true" className="relative mt-3 min-h-[150px]">
            <motion.p
              className="font-serif text-[20px] leading-[1.75] text-ink sm:text-[22px]"
              style={live ? { clipPath: clip } : undefined}
            >
              {message}
            </motion.p>
            {live ? (
              <>
                {CRUMBS.map(([x, y, r], i) => (
                  <Crumb key={i} e={e} x={x} y={y} r={r} />
                ))}
                <motion.span
                  className="absolute top-1/2 h-[86px] w-[40px] -translate-y-1/2 rounded-[6px] border border-[rgba(23,22,15,0.25)] shadow-[2px_6px_10px_rgba(23,22,15,0.25)]"
                  style={{
                    left,
                    rotate: eraserR,
                    opacity: eraserO,
                    background: "linear-gradient(#e7dccd 0 58%, #3f5a8a 58% 82%, #e7dccd 82%)",
                  }}
                />
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* A crumb appears once the eraser has passed its spot (it travels right to left). */
function Crumb({ e, x, y, r }: { e: MotionValue<number>; x: number; y: number; r: number }) {
  const opacity = useTransform(e, (v) => ((1 - v) * 100 < x ? 0.8 : 0));
  return (
    <motion.span
      className="absolute rounded-full bg-[#b9ad9d]"
      style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, opacity }}
    />
  );
}
