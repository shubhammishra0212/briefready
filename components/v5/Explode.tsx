"use client";
/*
 * Hero + the long pinned "exploded view". The example review sits in perspective beside the
 * headline; scrolling lifts its four plates apart, each with a callout that draws itself,
 * then sets them back down as one finished review.
 * Server render / reduced motion: the assembled card beside the headline, then the four
 * layers listed in plain text.
 */
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createRef, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { DemoData } from "@/components/home/demoData";
import { LAYERS, LIFT, ReviewCard } from "./ReviewCard";
import { keys, seg, useLive, useWide } from "./useLive";
import s from "./v5.module.css";

export function Explode({ data, copy }: { data: DemoData; copy: ReactNode }) {
  const live = useLive();
  const wide = useWide();
  if (!live) return <StaticHero data={data} copy={copy} />;
  return <LiveHero key={wide ? "w" : "n"} data={data} copy={copy} wide={wide} />;
}

const HERO_POSE = { rotateX: 9, rotateY: 16, scale: 0.96, transformPerspective: 2400 };

function StaticHero({ data, copy }: { data: DemoData; copy: ReactNode }) {
  return (
    <section aria-labelledby="v5-hero" className={s.hero}>
      <div className={s.heroGrid}>
        <div className={s.heroCopy}>{copy}</div>
        <div className={s.cardCell}>
          <ReviewCard data={data} styles={{ root: HERO_POSE }} />
        </div>
      </div>
      <div className={s.legend}>
        <h2 className={s.h2}>
          Four layers in <em>every</em> review.
        </h2>
        <ol className={s.legendList}>
          {LAYERS.map((l, i) => (
            <li key={l.title}>
              <span className={s.calloutNum} aria-hidden="true">
                {i + 1}
              </span>
              <span className={s.calloutTitle}>{l.title}</span>
              <span className={s.calloutBody}>{l.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Progress points. */
const T = { iso: 0.14, apart: 0.28, hold: 0.7, back: 0.86 };
const START = (i: number) => T.apart + i * 0.088;

const POSES = {
  wide: {
    rotX: [9, 55, 55, 55, 0, 0],
    rotY: [16, 0, 0, 0, 0, 0],
    rotZ: [0, -32, -32, -32, 0, 0],
    scale: [0.96, 0.8, 0.8, 0.8, 0.96, 0.96],
    sep: [0, 0.14, 1, 1, 0, 0],
    toCenter: [0, 1, 1, 1, 0, 0],
    y: [0, 24, 24, 24, 0, 0],
    gap: 128,
  },
  // Phone: no full explosion. The stack tilts a little and one layer at a time slides up
  // out of it while the others dim.
  narrow: {
    rotX: [8, 26, 26, 26, 0, 0],
    rotY: [0, 0, 0, 0, 0, 0],
    rotZ: [0, 0, 0, 0, 0, 0],
    scale: [1, 0.7, 0.7, 0.7, 0.66, 0.66],
    sep: [0, 0, 0, 0, 0, 0],
    toCenter: [0, 0, 0, 0, 0, 0],
    y: [0, -44, -44, -44, -124, -124],
    gap: 70,
  },
};
const AT = [0, T.iso, T.apart, T.hold, T.back, 1];

function LiveHero({ data, copy, wide }: { data: DemoData; copy: ReactNode; wide: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cell = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const anchors = useMemo(() => [0, 1, 2, 3].map(() => createRef<HTMLSpanElement>()), []);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.5 });
  const P = wide ? POSES.wide : POSES.narrow;

  // Horizontal distance from the card's slot (beside the headline) to the stage centre.
  const dx = useMotionValue(0);
  useEffect(() => {
    const measure = () => {
      const st = stage.current?.getBoundingClientRect();
      const c = cell.current?.getBoundingClientRect();
      if (st && c) dx.set(st.left + st.width / 2 - (c.left + c.width / 2));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [dx]);

  const rotateX = useTransform(p, (v) => keys(v, AT, P.rotX));
  const rotateY = useTransform(p, (v) => keys(v, AT, P.rotY));
  const rotateZ = useTransform(p, (v) => keys(v, AT, P.rotZ));
  const scale = useTransform(p, (v) => keys(v, AT, P.scale));
  const sep = useTransform(p, (v) => keys(v, AT, P.sep));
  const x = useTransform(
    [p, dx] as MotionValue<number>[],
    ([v, d]: number[]) => keys(v, AT, P.toCenter) * d,
  );
  const y = useTransform(p, (v) => keys(v, AT, P.y));
  const back = useTransform(sep, [0.1, 0.5], [0, 1]);
  const L = [
    useLayer(p, sep, 0, P.gap, wide),
    useLayer(p, sep, 1, P.gap, wide),
    useLayer(p, sep, 2, P.gap, wide),
    useLayer(p, sep, 3, P.gap, wide),
  ];
  const titleO = useTransform(
    p,
    (v) => seg(v, T.iso, T.iso + 0.05) - seg(v, T.hold - 0.03, T.hold),
  );
  const endO = useTransform(p, (v) => seg(v, T.back - 0.02, T.back + 0.06));
  const endY = useTransform(endO, (v) => (1 - v) * 24);
  const figO = useTransform(p, (v) => 1 - seg(v, 0.02, 0.08));

  // Leader lines follow the plates: measured each frame while the plates are apart.
  useAnimationFrame(() => {
    if (!wide || !svg.current) return;
    const v = p.get();
    if (v < T.apart - 0.02 || v > T.hold + 0.03) return;
    const box = svg.current.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      const a = anchors[i].current?.getBoundingClientRect();
      const l = labels.current[i]?.getBoundingClientRect();
      const path = paths.current[i];
      const dot = dots.current[i];
      if (!a || !l || !path || !dot) continue;
      const ax = a.left + a.width / 2 - box.left;
      const ay = a.top + a.height / 2 - box.top;
      const left = l.left + l.width / 2 < box.width / 2;
      const tx = (left ? l.right + 14 : l.left - 14) - box.left;
      const ty = l.top + 13 - box.top;
      const sx = left
        ? Math.max(tx, Math.min(tx + 56, ax - 12))
        : Math.min(tx, Math.max(tx - 56, ax + 12));
      path.setAttribute(
        "d",
        `M${ax.toFixed(1)} ${ay.toFixed(1)} L${sx.toFixed(1)} ${ty.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)}`,
      );
      dot.setAttribute("cx", ax.toFixed(1));
      dot.setAttribute("cy", ay.toFixed(1));
    }
  });

  return (
    <section aria-labelledby="v5-hero" className={`${s.hero} ${s.heroLive}`}>
      <div className={s.copyLayer}>
        <div className={s.heroGrid}>
          <div className={s.heroCopy}>{copy}</div>
          <div aria-hidden="true" className={s.copySpacer} />
        </div>
      </div>
      <div ref={track} className={s.track}>
        <div ref={stage} className={s.stage}>
          <span className={`${s.crop} ${s.cropTL}`} aria-hidden="true" />
          <span className={`${s.crop} ${s.cropTR}`} aria-hidden="true" />
          <span className={`${s.crop} ${s.cropBL}`} aria-hidden="true" />
          <span className={`${s.crop} ${s.cropBR}`} aria-hidden="true" />

          <motion.h2 className={`${s.h2} ${s.stageTitle}`} style={{ opacity: titleO }}>
            Four layers in <em>every</em> review.
          </motion.h2>

          <div className={s.heroGrid}>
            <div aria-hidden="true" className={s.copySpacer} />
            <div ref={cell} className={s.cardCell}>
              <ReviewCard
                data={data}
                anchors={anchors}
                styles={{
                  root: {
                    x,
                    y,
                    rotateX,
                    rotateY,
                    rotateZ,
                    scale,
                    transformPerspective: wide ? 2400 : 1600,
                    ["--back" as string]: back,
                    ["--sep" as string]: sep,
                    ["--gap" as string]: `${P.gap}px`,
                  },
                  layers: L.map((l) =>
                    wide
                      ? { z: l.z, ["--hi" as string]: l.hi }
                      : {
                          z: l.z,
                          y: l.y,
                          x: l.x,
                          ["--hi" as string]: l.hi,
                          ["--back" as string]: l.back,
                        },
                  ),
                  inner: wide ? undefined : L.map((l) => ({ opacity: l.fade })),
                }}
              />
            </div>
          </div>

          {wide ? (
            <svg ref={svg} className={s.leaders} aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                  <motion.path
                    ref={(el) => {
                      paths.current[i] = el;
                    }}
                    d="M0 0"
                    pathLength={1}
                    strokeDasharray="1 1"
                    style={{ strokeDashoffset: L[i].draw }}
                  />
                  <motion.circle
                    ref={(el) => {
                      dots.current[i] = el;
                    }}
                    r={3.5}
                    cx={-20}
                    cy={-20}
                    style={{ opacity: L[i].show }}
                  />
                </g>
              ))}
            </svg>
          ) : null}

          {LAYERS.map((l, i) => (
            <motion.div
              key={l.title}
              ref={(el) => {
                labels.current[i] = el;
              }}
              className={`${s.callout} ${wide ? s[`slot${i}`] : s.slotPhone}`}
              style={{ opacity: L[i].show, y: L[i].labelY }}
            >
              <span className={s.calloutNum} aria-hidden="true">
                {i + 1}
              </span>
              <span className={s.calloutTitle}>{l.title}</span>
              <span className={s.calloutBody}>{l.body}</span>
            </motion.div>
          ))}

          <motion.div className={s.endNote} style={{ opacity: endO, y: endY }}>
            <p className={s.endTitle}>
              Put back together, it&rsquo;s <em>one</em> review.
            </p>
            <p className={s.endBody}>
              Every fact traced to the client&rsquo;s words, every gap turned into a question.
            </p>
          </motion.div>

          <motion.p className={s.fig} style={{ opacity: figO }} aria-hidden="true">
            Fig. 1 &nbsp;Example, written by us, run through the real engine.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

/** Motion values for one plate: its lift, its highlight, its callout line and label. */
function useLayer(
  p: MotionValue<number>,
  sep: MotionValue<number>,
  i: number,
  gap: number,
  wide: boolean,
) {
  const a = START(i);
  // On desktop every label stays until the plates go back; on a phone one caption at a time.
  const out = (v: number) =>
    wide || i === 3 ? seg(v, T.hold - 0.03, T.hold) : seg(v, a + 0.08, a + 0.095);
  const bump = (v: number) => Math.max(0, seg(v, a, a + 0.025) - out(v));
  const base = !wide && i === 3; // the phone's base plate stays put; the others dim around it
  const z = useTransform([p, sep] as MotionValue<number>[], ([v, s]: number[]) =>
    wide ? LIFT[i] * (2 + s * gap) : LIFT[i] * 2 + (base ? 0 : bump(v) * gap),
  );
  // The phone's film slides aside rather than up, so its marks sit just off the words they mark.
  const film = !wide && i === 1;
  const y = useTransform(p, (v) => (base ? 0 : -bump(v) * (film ? 10 : 30)));
  const x = useTransform(p, (v) => (film ? bump(v) * 22 : 0));
  const back = useTransform(p, (v) => bump(v));
  const fade = useTransform(p, (v) => {
    const any = seg(v, T.apart - 0.01, T.apart + 0.02) - seg(v, T.hold - 0.02, T.hold + 0.01);
    return 1 - 0.78 * Math.max(0, any - bump(v));
  });
  const hi = useTransform(p, (v) => Math.max(0, seg(v, a, a + 0.03) - seg(v, a + 0.085, a + 0.1)));
  const draw = useTransform(p, (v) => Math.min(1, 1 - seg(v, a, a + 0.045) + out(v)));
  const show = useTransform(p, (v) =>
    Math.max(0, (wide ? seg(v, a + 0.02, a + 0.05) : seg(v, a, a + 0.02)) - out(v)),
  );
  const labelY = useTransform(show, (v) => (1 - v) * 14);
  return { z, y, x, back, fade, hi, draw, show, labelY };
}
