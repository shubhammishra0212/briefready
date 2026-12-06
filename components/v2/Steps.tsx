"use client";
/*
 * How it works, sideways. On a wide screen the section pins and vertical
 * scrolling moves through four full-screen panels. Each panel also has its
 * own arrival value (--a, 0 → 1) that drives the marks inside it: boxes get
 * cut out, vague words blur, the black bar slides over, questions thread in.
 *
 * The server renders the plain vertical stack with every mark in its final
 * state (--a = 1). The pinned layout and scroll-linked values only switch on
 * after mount, on a large screen, when the reader allows motion.
 */
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import { Copy, Scissors } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DemoData } from "@/components/home/demoData";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Status } from "./Status";
import { segments, splitReply } from "./text";
import s from "./v2.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;
const k = (n: number) => ({ "--n": n }) as CSSVars;

const STEPS = [
  {
    verb: "Paste",
    title: "Paste the message.",
    line: "WhatsApp or email. English or Hinglish, emoji and all.",
  },
  {
    verb: "See",
    title: "See what they said.",
    line: "Every fact is a quote, cut from their message and checked character by character.",
  },
  {
    verb: "Ask",
    title: "Ask about the gaps.",
    line: "Vague words blur. Things nobody said get a black bar. Questions come ranked.",
  },
  {
    verb: "Copy",
    title: "Copy the reply.",
    line: "Your questions, threaded into the client’s own message. Paste it back in the chat.",
  },
];

export function Steps({ data }: { data: DemoData }) {
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 680px)", false);
  const horizontal = wide && !reduce;
  const live = reduce === false;

  const outer = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const stops = [0, 0.07, 0.29, 0.37, 0.6, 0.68, 0.9, 1];
  const x = useTransform(scrollYProgress, stops, [
    "0%",
    "0%",
    "-25%",
    "-25%",
    "-50%",
    "-50%",
    "-75%",
    "-75%",
  ]);
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = v < 0.2 ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3;
    if (next !== active) setActive(next);
  });
  const fill = useTransform(scrollYProgress, [0.02, 0.92], [0.25, 1], { clamp: true });
  const arrive = [
    useTransform(scrollYProgress, () => 1),
    useTransform(scrollYProgress, [0.07, 0.29], [0, 1]),
    useTransform(scrollYProgress, [0.37, 0.6], [0, 1]),
    useTransform(scrollYProgress, [0.68, 0.9], [0, 1]),
  ];

  const segs = segments(data.message, data.marks);
  const confirmed = data.rows.filter((r) => r.label === "confirmed");
  const gaps = data.rows.filter((r) => r.label !== "confirmed");
  const reply = splitReply(data.reply.text, data.reply.inserted);

  const bodies = [
    // 1 Paste
    <figure key="paste" className={s.fig}>
      <figcaption className={s.cap}>Example, written by us</figcaption>
      <p className={`${s.msgBox} ${s.wipeA}`}>
        {data.message}
        <span className={s.caret} aria-hidden="true" />
      </p>
      <p className={`${s.cap} ${s.riseA}`}>Got it on 1 December 2026. Press Review message.</p>
    </figure>,
    // 2 What they said
    <figure key="said" className={s.fig}>
      <figcaption className={s.cap}>
        Example, written by us. Dashed: where each quote was cut from.
      </figcaption>
      <p className={s.msgSmall}>
        {segs.map((g, i) => (
          <span key={i} className={g.clip ? s.srcClip : undefined}>
            {g.text}
          </span>
        ))}
      </p>
      <dl className={s.rows}>
        {confirmed.map((r, i) => (
          <div key={r.title} className={`${s.row} ${s.stA}`} style={k(i)}>
            <dt className={s.rowTitle}>{r.title}</dt>
            <dd className={s.rowQuote}>
              <span className={s.clipBox}>
                <Scissors size={18} strokeWidth={2.25} aria-hidden="true" />
                <span className="sr-only">Client said: </span>
                {r.quote}
              </span>
              {r.normalised ? (
                <span className={s.readAs}>
                  <span className="sr-only">Read as </span>
                  {r.normalised}
                </span>
              ) : null}
            </dd>
            <dd>
              <Status label="confirmed" />
            </dd>
          </div>
        ))}
      </dl>
    </figure>,
    // 3 Gaps
    <figure key="gaps" className={s.fig}>
      <figcaption className={s.cap}>Example, written by us</figcaption>
      <dl className={s.rows}>
        {gaps.map((r, i) => (
          <div key={r.title} className={`${s.row} ${s.stA}`} style={k(i)}>
            <dt className={s.rowTitle}>{r.title}</dt>
            <dd className={s.rowQuote}>
              {r.quote ? (
                <span className={s.blurA}>
                  <span className="sr-only">Client said, vaguely: </span>
                  {r.quote}
                </span>
              ) : (
                <span className={s.barA}>
                  <span aria-hidden="true">not stated by client</span>
                  <span className="sr-only">Not stated by client. To be confirmed.</span>
                </span>
              )}
            </dd>
            <dd>
              <Status label={r.label} />
            </dd>
          </div>
        ))}
      </dl>
      <p className={s.qHead}>Questions to send, most blocking first</p>
      <ol className={s.qs}>
        {data.questions.map((q, i) => (
          <li key={q} className={s.stA} style={k(i + 2)}>
            <span className={s.qn} aria-hidden="true">
              {i + 1}
            </span>
            <span>{q}</span>
          </li>
        ))}
      </ol>
    </figure>,
    // 4 Reply
    <figure key="reply" className={s.fig}>
      <figcaption className={s.cap}>
        Example, written by us. The client&rsquo;s words in plain type, your questions highlighted.
      </figcaption>
      <p className={s.reply}>
        {reply.map((p, i) =>
          p.inserted ? (
            <span key={i} className={s.ins}>
              <span className="sr-only">Your question: </span>
              {p.text}
            </span>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </p>
      <span className={`${s.copied} ${s.stampA}`} aria-hidden="true">
        <Copy size={18} strokeWidth={2.5} />
        Copy reply
      </span>
    </figure>,
  ];

  return (
    <div ref={outer} className={horizontal ? s.hzOuter : undefined}>
      <div className={horizontal ? s.hzSticky : undefined}>
        {horizontal ? (
          <div className={`${s.wrap} ${s.hzBar}`} aria-hidden="true">
            <ol className={s.hzSteps}>
              {STEPS.map((st, i) => (
                <li key={st.verb} data-on={i === active ? "" : undefined}>
                  <span className={s.hzN}>{i + 1}</span> {st.verb}
                </li>
              ))}
            </ol>
            <span className={s.hzTrackLine}>
              <motion.span className={s.hzFill} style={{ scaleX: fill }} />
            </span>
          </div>
        ) : null}
        <motion.ol
          className={horizontal ? s.hzTrack : s.vtTrack}
          style={horizontal ? { x } : undefined}
        >
          {STEPS.map((st, i) => (
            <Panel
              key={st.verb}
              n={i + 1}
              title={st.title}
              line={st.line}
              horizontal={horizontal}
              live={live}
              arrive={arrive[i]}
            >
              {bodies[i]}
            </Panel>
          ))}
        </motion.ol>
      </div>
    </div>
  );
}

function Panel({
  n,
  title,
  line,
  horizontal,
  live,
  arrive,
  children,
}: {
  n: number;
  title: string;
  line: string;
  horizontal: boolean;
  live: boolean;
  arrive: MotionValue<number>;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  // Starts complete (server render); follows the scroll only once mounted.
  const a = useMotionValue(1);
  useEffect(() => {
    if (!live) {
      a.set(1);
      return;
    }
    const src = horizontal ? arrive : scrollYProgress;
    a.set(src.get());
    return src.on("change", (v) => a.set(v));
  }, [live, horizontal, arrive, scrollYProgress, a]);

  return (
    <motion.li
      ref={ref}
      className={horizontal ? s.hzPanel : s.vtPanel}
      style={{ "--a": a } as unknown as MotionStyle}
    >
      <div className={`${s.wrap} ${s.g} ${s.panelGrid}`}>
        <div className={`${s.panelHead} col-span-full lg:col-start-1 lg:col-end-6`}>
          <span className={`${s.stepNum} ${s.gt}`} aria-hidden="true">
            {n}
          </span>
          <h3 className={s.stepTitle}>
            <span className="sr-only">Step {n}: </span>
            {title}
          </h3>
          <p className={s.stepLine}>{line}</p>
        </div>
        <div className={`${s.panelBody} col-span-full lg:col-start-6 lg:col-end-13`}>
          {children}
        </div>
      </div>
    </motion.li>
  );
}
