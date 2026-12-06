"use client";
/* Three promises, set huge. Words light up one by one as each line passes the reading point,
   ending at the full gradient (the line is gradient type; unlit words are veiled in the page colour). */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

const PROMISES = [
  {
    n: "i.",
    line: "Never writes a fact the client didn’t say.",
    hi: ["didn’t", "say."],
    body: "Everything marked Confirmed is a quote, checked character by character against the message you pasted. If the words aren’t there, it isn’t shown as something the client said.",
  },
  {
    n: "ii.",
    line: "Never lets AI decide what’s confirmed.",
    hi: ["AI"],
    body: "Labels come from fixed rules in code. When AI is switched on it can only suggest quotes, and code checks every one. It works fully without AI.",
  },
  {
    n: "iii.",
    line: "Never keeps your client’s message.",
    hi: ["keeps"],
    body: "The message is read and forgotten when you leave. There is no database of messages, and a message never goes into a link.",
  },
];

export function Promises() {
  return (
    <section className={s.section} aria-labelledby="v5-promises">
      <div className={s.wrap}>
        <h2 id="v5-promises" className={`${s.h2} grad-type`}>
          Three <em>promises</em>.
        </h2>
        <ol className={t.promises}>
          {PROMISES.map((pr) => (
            <PromiseItem key={pr.n} {...pr} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function PromiseItem({ n, line, hi: keyWords, body }: (typeof PROMISES)[number]) {
  const live = useLive();
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "start 0.3"] });
  const rule = useTransform(p, (v) => seg(v, 0, 0.5));
  const words = line.split(" ");
  return (
    <li ref={ref} className={t.promise}>
      <motion.span
        aria-hidden="true"
        className={t.promiseRule}
        style={live ? { scaleX: rule } : undefined}
      />
      <span className={t.promiseN} aria-hidden="true">
        {n}
      </span>
      <div>
        <p className={`${t.promiseLine} grad-type`}>
          {live ? (
            <>
              <span className="sr-only">{line}</span>
              <span aria-hidden="true">
                {words.map((w, i) => (
                  <Word
                    key={i}
                    p={p}
                    at={(i / words.length) * 0.85 + 0.05}
                    em={keyWords.includes(w)}
                  >
                    {w}
                  </Word>
                ))}
              </span>
            </>
          ) : (
            words.map((w, i) => (
              <span key={i} className={keyWords.includes(w) ? t.em : undefined}>
                {w}{" "}
              </span>
            ))
          )}
        </p>
        <p className={t.promiseBody}>{body}</p>
      </div>
    </li>
  );
}

function Word({
  p,
  at,
  em,
  children,
}: {
  p: MotionValue<number>;
  at: number;
  em: boolean;
  children: string;
}) {
  // 0 = unlit, 1 = lit. The line's gradient shows through; unlit words are veiled in --bg.
  const lit = useTransform(p, [at, at + 0.12], [0, 1]);
  return (
    <>
      <motion.span
        className={`${t.word} ${em ? t.em : ""}`}
        style={{ ["--lit" as string]: lit }}
      >
        {children}
      </motion.span>{" "}
    </>
  );
}
