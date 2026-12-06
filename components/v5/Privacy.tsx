"use client";
/* Privacy: a lock drawn in one line, then the shackle drops shut and a seal is drawn around it. */
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

const POINTS = [
  "Nothing you paste is saved, not on our server and not in your browser.",
  "A message never goes into a link, so it never sits in your browser history.",
  "Before any AI step, phone numbers, emails, links and UPI IDs are taken out.",
  "Your account is a signed cookie holding your name and email. There is no user database.",
];

export function Privacy() {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const body = useTransform(p, (v) => seg(v, 0, 0.35));
  const shackle = useTransform(p, (v) => seg(v, 0.2, 0.5));
  const drop = useTransform(p, (v) => (1 - seg(v, 0.5, 0.62)) * -16);
  const hole = useTransform(p, (v) => seg(v, 0.55, 0.7));
  const seal = useTransform(p, (v) => seg(v, 0.62, 0.95));
  const ticks = useTransform(p, (v) => seg(v, 0.8, 1));
  const L = (mv: typeof body) => (live ? { pathLength: mv, opacity: mv } : undefined);
  return (
    <section className={s.section} aria-labelledby="v5-privacy">
      <div ref={ref} className={`${s.wrap} ${t.privacy}`}>
        <div className={t.lockCol}>
          <svg viewBox="0 0 240 240" className={t.lock} aria-hidden="true">
            <motion.circle cx="120" cy="120" r="112" className={t.ln} style={L(seal)} />
            <motion.circle
              cx="120"
              cy="120"
              r="102"
              className={t.lnDash}
              style={live ? { opacity: ticks } : undefined}
            />
            <motion.g style={live ? { y: drop } : undefined}>
              <motion.path
                d="M88 112 V86 a32 32 0 0 1 64 0 V112"
                className={t.lnAcc}
                style={L(shackle)}
              />
            </motion.g>
            <motion.rect
              x="72"
              y="108"
              width="96"
              height="76"
              rx="10"
              className={t.ln}
              style={L(body)}
            />
            <motion.path
              d="M120 136 a8 8 0 1 1 0.1 0 M120 144 v16"
              className={t.lnAcc}
              style={L(hole)}
            />
          </svg>
        </div>
        <div>
          <h2 id="v5-privacy" className={`${s.h2} grad-type`}>
            Your client&rsquo;s words <em>stay with you.</em>
          </h2>
          <ul className={t.points}>
            {POINTS.map((pt, i) => (
              <Point key={pt} text={pt} i={i} live={live} p={p} />
            ))}
          </ul>
          <Link href="/privacy" className={t.textLink}>
            Read exactly what happens to your data
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Point({
  text,
  i,
  live,
  p,
}: {
  text: string;
  i: number;
  live: boolean;
  p: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const a = 0.1 + i * 0.15;
  const rule = useTransform(p, (v) => seg(v, a, a + 0.2));
  const x = useTransform(p, (v) => (1 - seg(v, a + 0.04, a + 0.24)) * 20);
  return (
    <li className={t.point}>
      <motion.span
        aria-hidden="true"
        className={t.pointRule}
        style={live ? { scaleX: rule } : undefined}
      />
      <motion.span className={t.pointText} style={live ? { x } : undefined}>
        {text}
      </motion.span>
    </li>
  );
}
