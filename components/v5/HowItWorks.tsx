"use client";
/* Four steps on an assembly rail. The rail draws as you scroll; each step's line drawing
   draws itself when the rail reaches it. */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

const STEPS = [
  {
    title: "Paste the message",
    body: "Copy it from WhatsApp, email or anywhere else. English, Hinglish and emoji are fine. Add the date you got it, and “kal” or “next Friday” become real dates.",
  },
  {
    title: "See what they actually said",
    body: "Every fact in the brief is cut from their message: the exact words, outlined where they appear. If the client never said it, a black bar says so.",
  },
  {
    title: "Ask about the gaps",
    body: "Vague words and hedges become plain questions, most important first. Your own proposal stays in your handwriting, so it can never pass as theirs.",
  },
  {
    title: "Copy the reply",
    body: "Each question goes right after the word that raised it, inside the client’s own message. Copy it and send.",
  },
];

export function HowItWorks() {
  const live = useLive();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.8", "end 0.55"] });
  const rail = useTransform(p, (v) => v);
  return (
    <section id="how-it-works" className={`${s.section} ${t.how}`} aria-labelledby="v5-how">
      <div className={s.wrap}>
        <div className={s.secHead}>
          <h2 id="v5-how" className={`${s.h2} grad-type`}>
            Paste. Read. Ask. <em>Copy.</em>
          </h2>
          <p className={s.lede}>
            How it works, start to finish. Nothing to install, nothing to learn first.
          </p>
        </div>
        <ol ref={ref} className={t.steps}>
          <motion.span
            aria-hidden="true"
            className={t.rail}
            style={live ? { ["--p" as string]: rail } : undefined}
          />
          {STEPS.map((st, i) => (
            <Step key={st.title} i={i} p={p} live={live} {...st} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Step({
  i,
  p,
  live,
  title,
  body,
}: {
  i: number;
  p: MotionValue<number>;
  live: boolean;
  title: string;
  body: string;
}) {
  const a = i * 0.25;
  const draw = useTransform(p, (v) => seg(v, a, a + 0.2));
  const node = useTransform(p, (v) => (v >= a + 0.02 ? 1 : 0));
  const lift = useTransform(p, (v) => (1 - seg(v, a - 0.05, a + 0.12)) * 26);
  const seen = useTransform(draw, (v): number => (v > 0.01 ? 1 : 0));
  const pl = live ? { pathLength: draw, opacity: seen } : undefined;
  return (
    <li className={t.step}>
      <motion.span
        aria-hidden="true"
        className={t.node}
        style={live ? { ["--on" as string]: node } : undefined}
      >
        {i + 1}
      </motion.span>
      <motion.div style={live ? { y: lift } : undefined}>
        <svg viewBox="0 0 160 104" className={t.drawing} aria-hidden="true">
          <Drawing i={i} pl={pl} />
        </svg>
        <h3 className={t.stepTitle}>{title}</h3>
        <p className={t.stepBody}>{body}</p>
      </motion.div>
    </li>
  );
}

type PL = { pathLength: MotionValue<number>; opacity: MotionValue<number> } | undefined;

/* Small technical drawings, one per step. Accent marks the part that matters. */
function Drawing({ i, pl }: { i: number; pl: PL }) {
  const line = { className: t.ln, style: pl };
  const acc = { className: t.lnAcc, style: pl };
  if (i === 0)
    return (
      <>
        <motion.rect x="14" y="10" width="132" height="84" rx="8" {...line} />
        <motion.path d="M30 34h96M30 50h80M30 66h52" {...line} />
        <motion.path d="M88 60v14" {...acc} />
      </>
    );
  if (i === 1)
    return (
      <>
        <motion.rect x="8" y="10" width="96" height="84" rx="8" {...line} />
        <motion.path d="M22 34h68M22 66h56" {...line} />
        <rect
          x="18"
          y="44"
          width="56"
          height="12"
          rx="2"
          strokeDasharray="3 3"
          className={t.lnAcc}
        />
        <motion.path d="M74 50 L128 50" {...line} />
        <motion.rect x="116" y="42" width="38" height="16" rx="2" {...acc} />
      </>
    );
  if (i === 2)
    return (
      <>
        <motion.rect x="14" y="10" width="132" height="84" rx="8" {...line} />
        <motion.path d="M30 34h40M86 34h40M30 66h96" {...line} />
        <motion.path d="M72 30q6 4 12 0M72 38q6-4 12 0" {...acc} />
        <motion.path d="M30 50h22M60 50h66" {...line} />
        <motion.path d="M118 16a8 8 0 1 1 8 10v5M126 36v1" {...acc} />
      </>
    );
  return (
    <>
      <motion.rect x="8" y="16" width="84" height="72" rx="8" {...line} />
      <motion.path d="M20 36h58M20 52h40M20 68h50" {...line} />
      <motion.path d="M60 52h18" {...acc} />
      <motion.rect x="68" y="8" width="84" height="72" rx="8" {...line} />
      <motion.path d="M96 46 l10 10 l20 -22" {...acc} />
    </>
  );
}
