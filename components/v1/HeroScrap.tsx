"use client";
/*
 * Hero visual: the printed message lands on the desk, two strips of tape
 * press it down and the cut guides trace themselves around every quote the
 * client actually wrote. Scrolling away lifts the scrap off the desk.
 */
import { animate, motion, motionValue, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Tape, s } from "./bits";
import { useLive } from "./hooks";
import { Scrap, type Span, type Target } from "./Scrap";

export function HeroScrap({
  message,
  targets,
  vague,
}: {
  message: string;
  targets: Target[];
  vague: Span[];
}) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const [traces] = useState(() => targets.map(() => motionValue(1)));
  const [drop] = useState(() => ({ y: motionValue(0), r: motionValue(0), tape: motionValue(1) }));

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const liftY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const liftR = useTransform(scrollYProgress, [0, 1], [0, 3]);
  const shadow = useTransform(
    scrollYProgress,
    [0, 1],
    [
      "drop-shadow(0 1px 1px rgb(var(--shadow-c) / 0.16)) drop-shadow(0 12px 14px rgb(var(--shadow-c) / 0.2))",
      "drop-shadow(0 6px 6px rgb(var(--shadow-c) / 0.14)) drop-shadow(0 48px 40px rgb(var(--shadow-c) / 0.26))",
    ],
  );

  useEffect(() => {
    if (!live) return;
    const runs = [
      animate(drop.y, [-46, 0], { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }),
      animate(drop.r, [-6, 0], { duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }),
      animate(drop.tape, [1.35, 1], { duration: 0.35, delay: 0.7, ease: "easeOut" }),
      ...traces.map((t, i) =>
        animate(t, [0, 1], { duration: 0.75, delay: 1.95 + i * 0.42, ease: [0.45, 0, 0.3, 1] }),
      ),
    ];
    return () => runs.forEach((r) => r.stop());
  }, [live, traces, drop]);

  return (
    <div ref={ref} className="relative">
      <motion.div
        className={`relative ${s.tornWrap}`}
        style={live ? { y: liftY, rotate: liftR, filter: shadow } : undefined}
      >
        <motion.div
          className="relative -rotate-2"
          style={live ? { y: drop.y, rotate: drop.r } : undefined}
        >
          <div className={`${s.scrap} ${s.torn} px-6 pt-6 pb-9 sm:px-9 sm:pt-8 sm:pb-12`}>
            <div className="mb-4 flex flex-col gap-0.5 border-b border-dashed border-line-strong pb-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
              <span className="text-[14px] font-semibold text-muted">From the client, 1 Dec</span>
              <span className="text-[14px] font-semibold text-muted">Example, written by us</span>
            </div>
            <Scrap
              message={message}
              targets={targets}
              vague={vague}
              traces={live ? traces : undefined}
              textClassName="font-serif text-[20px] leading-[1.75] sm:text-[24px] sm:leading-[1.8]"
            />
          </div>
          <motion.span
            className="absolute -top-3 left-6 block"
            style={live ? { scale: drop.tape } : undefined}
          >
            <Tape className="relative! block -rotate-6" />
          </motion.span>
          <motion.span
            className="absolute -top-2 right-8 block"
            style={live ? { scale: drop.tape } : undefined}
          >
            <Tape className="relative! block rotate-[5deg]" />
          </motion.span>
        </motion.div>
      </motion.div>
    </div>
  );
}
