"use client";
/*
 * How it works: four index cards dealt onto the table. On a wide screen the
 * section pins and the cards are dealt one by one from the deck at the
 * bottom right into a fanned row. On a phone each card slides in from
 * alternating sides as it reaches the reader, and the cards overlap like a
 * pile being spread out.
 */
import { motion, motionValue, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { s } from "./bits";
import { easeOut, span, useLive, useWide } from "./hooks";

const REST = [-2.2, 1.4, -1, 2];
const lifted = (a: number) =>
  `0 1px 0 rgba(23,22,15,0.06), 0 ${2 + 22 * a}px ${3 + 34 * a}px rgba(23,22,15,${0.12 + 0.14 * a}), 0 10px 18px -12px rgba(23,22,15,0.35)`;

export type CardSpec = { n: string; title: string; body: string; detail: React.ReactNode };

export function IndexCards({ cards, children }: { cards: CardSpec[]; children: React.ReactNode }) {
  const live = useLive();
  const wide = useWide();
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [mv] = useState(() =>
    cards.map(() => ({
      x: motionValue(0),
      y: motionValue(0),
      r: motionValue(0),
      sh: motionValue(""),
    })),
  );

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  const dealWide = (p: number) => {
    cards.forEach((_, i) => {
      const t = easeOut(span(p, 0.06 + i * 0.19, 0.06 + i * 0.19 + 0.2));
      const m = mv[i];
      // From the deck: off to the bottom right, turned, then onto its place.
      const fromX = 900 - i * 230;
      m.x.set(fromX * (1 - t));
      m.y.set(520 * (1 - t) - Math.sin(Math.PI * t) * 60);
      m.r.set(REST[i] + 24 * (1 - t));
      m.sh.set(lifted(Math.sin(Math.PI * t)));
    });
  };

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (live && wide) dealWide(p);
  });

  // Phone: each card follows its own position on the screen.
  useEffect(() => {
    if (!live) return;
    if (wide) {
      dealWide(scrollYProgress.get());
      return;
    }
    const tick = () => {
      const vh = window.innerHeight;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        const t = easeOut(span(vh - top, 40, vh * 0.55));
        const side = i % 2 ? 1 : -1;
        const m = mv[i];
        m.x.set(side * 260 * (1 - t));
        m.y.set(40 * (1 - t));
        m.r.set(REST[i] + side * 14 * (1 - t));
        m.sh.set(lifted(Math.sin(Math.PI * t)));
      });
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, wide]);

  return (
    <div ref={trackRef} className={`${s.track} relative lg:h-[300vh]`}>
      <div
        className={`${s.stage} max-lg:!p-0 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:overflow-hidden`}
      >
        <div className="mx-auto mb-12 w-full max-w-[1240px] px-5 sm:px-8 lg:mb-14 lg:px-12">
          {children}
        </div>
        <ol className="mx-auto grid w-full max-w-[1240px] gap-0 px-5 pb-6 sm:px-8 lg:grid-cols-4 lg:gap-6 lg:px-10 lg:pb-0">
          {cards.map((c, i) => (
            <motion.li
              key={c.n}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`${s.card} relative flex flex-col px-6 pt-5 pb-6 max-lg:-mt-3 max-lg:first:mt-0 lg:min-h-[400px] ${
                i % 2 ? "max-lg:ml-8" : "max-lg:mr-8"
              }`}
              style={
                live
                  ? {
                      x: mv[i].x,
                      y: mv[i].y,
                      rotate: mv[i].r,
                      boxShadow: mv[i].sh,
                      zIndex: i + 1,
                    }
                  : { rotate: REST[i], zIndex: i + 1 }
              }
            >
              {/* Index card rules: one red, the rest pale blue. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[68px] h-px bg-[#c2554a]/45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[69px] bottom-4 bg-[repeating-linear-gradient(transparent_0_27px,rgba(58,96,160,0.1)_27px_28px)]"
              />
              <div className="relative flex items-baseline justify-between">
                <span className="font-serif text-[40px] leading-none font-medium italic">
                  {c.n}
                </span>
                <span className="text-[14px] font-semibold text-muted">
                  Step {Number(c.n)} of 4
                </span>
              </div>
              <h3 className="relative mt-7 font-serif text-[25px] leading-[1.12] font-medium">
                {c.title}
              </h3>
              <p className="relative mt-2 text-[15px] leading-[1.6] text-muted">{c.body}</p>
              <div className="relative mt-auto pt-5">{c.detail}</div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
