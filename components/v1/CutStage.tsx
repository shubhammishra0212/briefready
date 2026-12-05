"use client";
/*
 * The centre piece. A pinned stage on the cutting mat: the client's message
 * on the left, the brief board on the right (below, on a phone). Scrolling
 * cuts each quote out (dashed line traced by scissors), lifts the clipping
 * (shadow grows, it tilts), carries it to its row on the board and stamps
 * the row. The missing budget gets a strip of black tape.
 *
 * Before hydration and with reduced motion, the board is simply complete.
 */
import { motion, motionValue, useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DemoRow } from "@/components/home/demoData";
import { Gaffer, Stamp, Tape, s } from "./bits";
import { easeInOut, easeOut, span, useLive } from "./hooks";
import { Scrap, type Span, type Target } from "./Scrap";

const TILT = [-1.2, 0.9, -0.6, 1.3, -1, 0.5];
const STAMP_TILT = [-4, 3, -2, 4, -3, 2];

function rowValues() {
  return {
    trace: motionValue(1),
    x: motionValue(0),
    y: motionValue(0),
    rotate: motionValue(0),
    scale: motionValue(1),
    shadow: motionValue("none"),
    opacity: motionValue(1),
    stampScale: motionValue(1),
    stampRotate: motionValue(0),
    stampOpacity: motionValue(1),
    tape: motionValue(1),
    hole: motionValue(0),
  };
}

export function CutStage({
  message,
  rows,
  vague,
  guides,
  summary,
}: {
  message: string;
  rows: DemoRow[];
  vague: Span[];
  guides: Span[];
  summary: string;
}) {
  const live = useLive();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const srcRefs = useRef<(HTMLElement | null)[]>([]);
  const slotRefs = useRef<(HTMLElement | null)[]>([]);
  const geo = useRef<{ dx: number; dy: number }[]>([]);

  // Which rows are cut from the message, and where.
  const cut = rows.map((r) => (r.quote ? message.indexOf(r.quote) : -1));
  const targets: Target[] = [];
  const targetOf: number[] = [];
  rows.forEach((r, i) => {
    if (cut[i] >= 0 && r.quote) {
      targetOf[i] = targets.length;
      targets.push({
        start: cut[i],
        end: cut[i] + r.quote.length,
        tone: r.label === "unclear" ? "unclear" : "confirmed",
      });
    } else targetOf[i] = -1;
  });

  const [mv] = useState(() => rows.map(rowValues));
  const [traces] = useState(() => mv.filter((_, i) => targetOf[i] >= 0).map((m) => m.trace));
  const [holes] = useState(() => mv.filter((_, i) => targetOf[i] >= 0).map((m) => m.hole));

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  const update = useCallback(
    (p: number) => {
      const n = rows.length;
      const a0 = 0.05;
      const seg = (0.93 - a0) / n;
      rows.forEach((r, i) => {
        const m = mv[i];
        const st = a0 + i * seg;
        if (targetOf[i] >= 0) {
          const g = geo.current[i] ?? { dx: 0, dy: 0 };
          const trace = span(p, st, st + 0.36 * seg);
          const lift = easeOut(span(p, st + 0.34 * seg, st + 0.48 * seg));
          const travel = easeInOut(span(p, st + 0.46 * seg, st + 0.84 * seg));
          const press = span(p, st + 0.8 * seg, st + 0.96 * seg);
          const air = lift * (1 - travel) + Math.sin(Math.PI * travel) * 0.5;
          m.trace.set(trace);
          m.hole.set(lift > 0.5 ? 1 : lift * 2);
          m.opacity.set(lift > 0 ? 1 : 0);
          m.x.set(g.dx * (1 - travel));
          m.y.set(g.dy * (1 - travel));
          m.rotate.set(lift * (1 - travel) * (i % 2 ? 4 : -4) + travel * TILT[i % TILT.length]);
          m.scale.set(1 + 0.07 * air);
          m.shadow.set(
            `0 ${1 + 16 * air}px ${2 + 26 * air}px rgba(23,22,15,${0.14 + 0.18 * air}), 0 0 0 1px rgba(23,22,15,0.1)`,
          );
          m.stampOpacity.set(press > 0 ? 1 : 0);
          m.stampScale.set(1.9 - 0.9 * easeOut(press));
          m.stampRotate.set(STAMP_TILT[i % 6] - 10 * (1 - easeOut(press)));
        } else {
          const roll = easeOut(span(p, st + 0.12 * seg, st + 0.6 * seg));
          const press = span(p, st + 0.62 * seg, st + 0.82 * seg);
          m.tape.set(roll);
          m.stampOpacity.set(press > 0 ? 1 : 0);
          m.stampScale.set(1.9 - 0.9 * easeOut(press));
          m.stampRotate.set(STAMP_TILT[i % 6] - 10 * (1 - easeOut(press)));
        }
      });
    },
    // targetOf is derived from rows/message, which never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, mv],
  );

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (live) update(p);
  });

  // Where each clipping starts (its quote in the message) relative to its slot.
  useEffect(() => {
    if (!live) return;
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      geo.current = rows.map((_, i) => {
        const t = targetOf[i];
        const src = t >= 0 ? srcRefs.current[t] : null;
        const dst = slotRefs.current[i];
        if (!src || !dst) return { dx: 0, dy: 0 };
        const a = src.getBoundingClientRect();
        const b = dst.getBoundingClientRect();
        return {
          dx: a.left + a.width / 2 - (b.left + b.width / 2),
          dy: a.top + a.height / 2 - (b.top + b.height / 2),
        };
      });
      update(scrollYProgress.get());
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      mv.forEach((m) => {
        m.trace.set(1);
        m.hole.set(0);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, update, scrollYProgress, rows, mv]);

  return (
    <div ref={trackRef} className={`${s.track} relative h-[400vh] lg:h-[440vh]`}>
      <div
        ref={stageRef}
        className={`${s.stage} sticky top-0 flex h-svh flex-col justify-center gap-4 overflow-hidden px-3 py-4 sm:px-8 lg:flex-row lg:items-center lg:gap-14 lg:px-12`}
      >
        {/* The message */}
        <div className="relative mx-auto w-full max-w-[460px] shrink-0 lg:mx-0 lg:w-[40%] lg:max-w-[470px]">
          <p className="mb-3 hidden text-[15px] font-medium text-[var(--mat-muted)] lg:block">
            The client&rsquo;s message, as it arrived
          </p>
          <div className={`${s.tornWrap} -rotate-[1.2deg] lg:-rotate-[1.6deg]`}>
            <div className={`${s.scrap} ${s.torn} px-4 pt-4 pb-6 text-ink sm:px-7 sm:pt-7 sm:pb-9`}>
              <p className="mb-2 text-[14px] font-semibold text-muted">
                From the client &middot; Example, written by us
              </p>
              <Scrap
                message={message}
                targets={targets}
                vague={vague}
                guides={guides}
                traces={live ? traces : undefined}
                holes={live ? holes : undefined}
                onTarget={(i, el) => {
                  srcRefs.current[i] = el;
                }}
                textClassName="font-serif text-[16px] leading-[1.65] sm:text-[19px] lg:text-[21px] lg:leading-[1.75]"
              />
            </div>
          </div>
          <Tape className="top-6 left-[42%] z-10 -rotate-3 max-lg:hidden" />
        </div>

        {/* The brief board */}
        <div className="relative mx-auto w-full max-w-[640px] lg:mx-0 lg:max-w-[690px] lg:flex-1">
          <Tape className="-top-3 -left-3 z-10 -rotate-[38deg]" />
          <Tape className="-top-3 -right-3 z-10 rotate-[38deg]" />
          <div
            className={`${s.card} rotate-[0.4deg] px-3.5 pt-4 pb-3 text-ink sm:px-7 sm:pt-6 sm:pb-5`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-ink pb-2 sm:pb-3">
              <p className="font-serif text-[22px] leading-tight font-medium sm:text-[28px]">
                The brief
              </p>
              <p className="text-[14px] font-semibold text-muted">Saree shop website</p>
            </div>
            <ul>
              {rows.map((r, i) => {
                const m = mv[i];
                const has = targetOf[i] >= 0;
                return (
                  <li
                    key={r.title}
                    className="grid min-h-[44px] grid-cols-[68px_minmax(0,1fr)_auto] items-center gap-x-2 border-b border-dashed border-[rgba(23,22,15,0.2)] py-1.5 last:border-b-0 sm:min-h-[62px] sm:grid-cols-[104px_minmax(0,1fr)_auto] lg:min-h-[66px] sm:gap-x-4"
                  >
                    <span className="text-[14px] leading-tight font-semibold text-muted sm:text-[15px]">
                      {r.title}
                    </span>
                    <span className="min-w-0">
                      {has ? (
                        <span
                          ref={(el) => {
                            slotRefs.current[i] = el;
                          }}
                          className="relative inline-block max-w-full align-middle"
                        >
                          {live ? (
                            <span
                              aria-hidden="true"
                              className="absolute -inset-[3px] rounded-[2px] border border-dashed border-[rgba(23,22,15,0.25)]"
                            />
                          ) : null}
                          <motion.span
                            className={`${s.clipping} relative text-[16px] sm:text-[18px] lg:text-[19px]`}
                            style={
                              live
                                ? {
                                    x: m.x,
                                    y: m.y,
                                    rotate: m.rotate,
                                    scale: m.scale,
                                    boxShadow: m.shadow,
                                    opacity: m.opacity,
                                    zIndex: 20,
                                  }
                                : { rotate: TILT[i % TILT.length] }
                            }
                          >
                            <span className="sr-only">Client said: </span>
                            {r.label === "unclear" ? (
                              <span className={s.smudge} style={{ filter: "blur(0.6px)" }}>
                                {r.quote}
                              </span>
                            ) : (
                              r.quote
                            )}
                          </motion.span>
                        </span>
                      ) : null}
                      {has && r.normalised ? (
                        <span className="mt-1 block pl-1 text-[14px] text-muted">
                          read as {r.normalised}
                        </span>
                      ) : null}
                      {has ? null : (
                        <motion.span
                          className="inline-block origin-left"
                          style={live ? { scaleX: m.tape } : undefined}
                        >
                          <Gaffer className={s.gafferCompact} />
                        </motion.span>
                      )}
                    </span>
                    <motion.span
                      className="justify-self-end"
                      style={
                        live
                          ? { scale: m.stampScale, rotate: m.stampRotate, opacity: m.stampOpacity }
                          : { rotate: STAMP_TILT[i % 6] }
                      }
                    >
                      <Stamp label={r.label} className={s.stampCompact} />
                    </motion.span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 border-t border-line-strong pt-2 text-[14px] leading-snug font-medium text-muted sm:mt-3 sm:pt-3">
              {summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
