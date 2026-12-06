"use client";
/*
 * The client's message as a printed scrap of paper. Quotes that become
 * clippings get a dashed cut line around them; `traces` (0..1) draw each cut
 * line, and a small pair of scissors rides the head of whichever line is
 * being cut. Without traces (server, reduced motion) every line is drawn.
 */
import { Scissors } from "lucide-react";
import { motion, motionValue, type MotionValue } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { s } from "./bits";

export type Span = { start: number; end: number };
export type Target = Span & { tone: "confirmed" | "unclear" };

type Box = { x: number; y: number; w: number; h: number };

function roundRect({ x, y, w, h }: Box, pad = 3, r = 3) {
  const l = x - pad;
  const t = y - pad + 1;
  const R = x + w + pad;
  const B = y + h + pad - 1;
  return `M${l + r} ${t}H${R - r}Q${R} ${t} ${R} ${t + r}V${B - r}Q${R} ${B} ${R - r} ${B}H${l + r}Q${l} ${B} ${l} ${B - r}V${t + r}Q${l} ${t} ${l + r} ${t}Z`;
}

export function Scrap({
  message,
  targets,
  vague,
  guides = [],
  traces,
  holes,
  onTarget,
  textClassName = "",
}: {
  message: string;
  targets: Target[];
  vague: Span[];
  guides?: Span[];
  traces?: MotionValue<number>[];
  /** 0..1 per target: the quote has been cut out, leaving a hole onto the mat. */
  holes?: MotionValue<number>[];
  onTarget?: (i: number, el: HTMLElement | null) => void;
  textClassName?: string;
}) {
  const id = useId().replace(/:/g, "");
  const textRef = useRef<HTMLParagraphElement>(null);
  const spanRefs = useRef<(HTMLElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [head] = useState(() => ({
    x: motionValue(0),
    y: motionValue(0),
    r: motionValue(0),
    o: motionValue(0),
  }));

  // Measure each quote in the scrap's own (untransformed) coordinates.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () =>
      setBoxes(
        spanRefs.current.map((sp) =>
          sp
            ? { x: sp.offsetLeft, y: sp.offsetTop, w: sp.offsetWidth, h: sp.offsetHeight }
            : { x: 0, y: 0, w: 0, h: 0 },
        ),
      );
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // Scissors follow the line being cut.
  useEffect(() => {
    if (!traces?.length) return;
    const place = () => {
      let active = -1;
      traces.forEach((t, i) => {
        const v = t.get();
        if (v > 0.001 && v < 0.999) active = i;
      });
      const path = active >= 0 ? pathRefs.current[active] : null;
      if (!path) {
        head.o.set(0);
        return;
      }
      const L = path.getTotalLength();
      const at = traces[active].get() * L;
      const p = path.getPointAtLength(at);
      const q = path.getPointAtLength(Math.min(L, at + 3));
      head.x.set(p.x);
      head.y.set(p.y);
      head.r.set((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI);
      head.o.set(1);
    };
    const offs = traces.map((t) => t.on("change", place));
    place();
    return () => offs.forEach((off) => off());
  }, [traces, head, boxes]);

  // Split the message at every boundary; wrap targets/guides, smudge vague words.
  const outer = [
    ...targets.map((t, i) => ({ ...t, kind: "target" as const, i })),
    ...guides.map((g) => ({ ...g, kind: "guide" as const, i: -1 })),
  ].sort((a, b) => a.start - b.start);

  const inner = (a: number, b: number) => {
    const out: React.ReactNode[] = [];
    let at = a;
    for (const v of vague) {
      const vs = Math.max(v.start, a);
      const ve = Math.min(v.end, b);
      if (vs >= ve) continue;
      if (vs > at) out.push(message.slice(at, vs));
      out.push(
        <span key={vs} className={s.smudge} title="Vague: hover to read">
          {message.slice(vs, ve)}
          <span className="sr-only"> (vague)</span>
        </span>,
      );
      at = ve;
    }
    if (at < b) out.push(message.slice(at, b));
    return out;
  };

  const nodes: React.ReactNode[] = [];
  let at = 0;
  for (const o of outer) {
    if (o.start > at) nodes.push(<span key={`t${at}`}>{inner(at, o.start)}</span>);
    if (o.kind === "target") {
      nodes.push(
        <span
          key={`q${o.start}`}
          ref={(el) => {
            spanRefs.current[o.i] = el;
            onTarget?.(o.i, el);
          }}
          className="mx-[2px] inline-block"
        >
          {inner(o.start, o.end)}
        </span>,
      );
    } else {
      nodes.push(
        <span key={`g${o.start}`} className={s.guide}>
          {inner(o.start, o.end)}
        </span>,
      );
    }
    at = o.end;
  }
  if (at < message.length) nodes.push(<span key={`t${at}`}>{inner(at, message.length)}</span>);

  return (
    <p ref={textRef} className={`relative ${textClassName}`}>
      {nodes}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 overflow-visible"
        width="1"
        height="1"
      >
        {boxes.map((b, i) => {
          if (!b.w) return null;
          const d = roundRect(b);
          const tone = targets[i]?.tone === "unclear" ? "var(--warn)" : "var(--ink)";
          const t = traces?.[i];
          return (
            <g key={i}>
              {t ? (
                <mask
                  id={`${id}m${i}`}
                  maskUnits="userSpaceOnUse"
                  x="-20"
                  y="-20"
                  width="4000"
                  height="4000"
                >
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="#fff" /* mask luminance, not a colour */
                    strokeWidth={6}
                    style={{ pathLength: t }}
                  />
                </mask>
              ) : null}
              {holes?.[i] ? (
                <motion.path
                  d={d}
                  style={{
                    fill: "color-mix(in oklab, var(--mat) 16%, transparent)",
                    opacity: holes[i],
                  }}
                />
              ) : null}
              <path
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                d={d}
                fill="none"
                stroke={tone}
                strokeWidth={1.4}
                strokeDasharray="5 4"
                mask={t ? `url(#${id}m${i})` : undefined}
              />
            </g>
          );
        })}
        {traces?.length ? (
          <motion.g style={{ x: head.x, y: head.y, rotate: head.r, opacity: head.o }}>
            <g transform="translate(-11 -11)">
              <rect x="1" y="1" width="20" height="20" rx="10" style={{ fill: "var(--ink)" }} />
              <Scissors
                x={4}
                y={4}
                width={14}
                height={14}
                color="var(--surface)"
                strokeWidth={2.4}
              />
            </g>
          </motion.g>
        ) : null}
      </svg>
    </p>
  );
}
