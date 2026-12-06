"use client";
/*
 * The hero headline, opened like a cut. The gradient line rises out of a
 * slot (clip + transform) while its colours flow in from the far end, the
 * second line follows, then a pair of scissors cuts a dashed guide around
 * "actually", the one word the whole product is about. All CSS-driven from
 * first paint (see .heroLine in the module); the cut guide is drawn once the
 * page is live. With reduced motion everything is in its finished state.
 */
import { Scissors } from "lucide-react";
import { animate, motion, motionValue } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { s } from "./bits";
import { useLive } from "./hooks";

type Box = { x: number; y: number; w: number; h: number };

function guide({ x, y, w, h }: Box) {
  const l = x - 6;
  const t = y + h * 0.1;
  const R = x + w + 4;
  const B = y + h * 0.98;
  const r = 6;
  return `M${l + r} ${t}H${R - r}Q${R} ${t} ${R} ${t + r}V${B - r}Q${R} ${B} ${R - r} ${B}H${l + r}Q${l} ${B} ${l} ${B - r}V${t + r}Q${l} ${t} ${l + r} ${t}Z`;
}

export function HeroTitle() {
  const live = useLive();
  const id = useId().replace(/:/g, "");
  const wordRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [cut] = useState(() => ({
    trace: motionValue(1),
    x: motionValue(0),
    y: motionValue(0),
    r: motionValue(0),
    o: motionValue(0),
  }));

  // Where "actually" sits inside the headline (offsets ignore transforms).
  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;
    const measure = () => {
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n.tagName !== "H1") {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      setBox({ x, y, w: el.offsetWidth, h: el.offsetHeight });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el.closest("h1") ?? el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // The cut, once: after the headline has landed.
  useEffect(() => {
    if (!live || !box) return;
    const place = () => {
      const v = cut.trace.get();
      const path = pathRef.current;
      if (!path || v <= 0.001 || v >= 0.999) {
        cut.o.set(0);
        return;
      }
      const L = path.getTotalLength();
      const p = path.getPointAtLength(v * L);
      const q = path.getPointAtLength(Math.min(L, v * L + 3));
      cut.x.set(p.x);
      cut.y.set(p.y);
      cut.r.set((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI);
      cut.o.set(1);
    };
    const off = cut.trace.on("change", place);
    // Elapsed since navigation, so a late hydration doesn't replay it late.
    const since = performance.now() / 1000;
    const delay = Math.max(0, 1.05 - since);
    const run =
      since > 3.5
        ? null
        : animate(cut.trace, [0, 1], { delay, duration: 0.9, ease: [0.45, 0, 0.3, 1] });
    return () => {
      off();
      run?.stop();
      cut.trace.set(1);
      cut.o.set(0);
    };
    // Only on the first measure: later resizes just move the finished guide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, box === null]);

  const d = box ? guide(box) : null;

  return (
    <h1 className="relative font-serif text-[48px] leading-[0.98] font-medium tracking-[-0.03em] sm:text-[66px] lg:text-[76px]">
      <span className={`${s.heroLine} ${s.heroGrad} relative block`}>
        Cut out what your client{" "}
        <em ref={wordRef} className="font-medium">
          actually
        </em>{" "}
        said.
      </span>
      <span className="mt-4 block overflow-hidden pb-[0.08em] sm:mt-5">
        <span
          className={`${s.heroSub} block text-[0.5em] leading-[1.1] tracking-[-0.02em] text-muted`}
        >
          Then ask about the rest.
        </span>
      </span>
      {d ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 overflow-visible"
          width="1"
          height="1"
        >
          {live ? (
            <mask
              id={`${id}c`}
              maskUnits="userSpaceOnUse"
              x="-40"
              y="-40"
              width="3000"
              height="3000"
            >
              {/* Mask luminance, not a colour: white shows the drawn part. */}
              <motion.path
                d={d}
                fill="none"
                stroke="#fff"
                strokeWidth={8}
                style={{ pathLength: cut.trace }}
              />
            </mask>
          ) : null}
          <path
            ref={pathRef}
            d={d}
            fill="none"
            style={{ stroke: "var(--cobalt)" }}
            strokeWidth={2}
            strokeDasharray="7 5"
            mask={live ? `url(#${id}c)` : undefined}
          />
          {live ? (
            <motion.g style={{ x: cut.x, y: cut.y, rotate: cut.r, opacity: cut.o }}>
              <g transform="translate(-14 -14)">
                <rect x="1" y="1" width="26" height="26" rx="13" style={{ fill: "var(--ink)" }} />
                <Scissors x={6} y={6} width={16} height={16} color="var(--bg)" strokeWidth={2.4} />
              </g>
            </motion.g>
          ) : null}
        </svg>
      ) : null}
    </h1>
  );
}
