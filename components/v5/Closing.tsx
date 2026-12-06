"use client";
/* Closing: the review card turns over to show the reply that gets copied, with the questions
   threaded into the client's own message. */
import { Check } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import type { DemoData } from "@/components/home/demoData";
import { Badge } from "./ReviewCard";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

function splitReply(text: string, inserted: { start: number; end: number }[]) {
  const parts: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of [...inserted].sort((a, b) => a.start - b.start)) {
    if (r.start > at) parts.push({ text: text.slice(at, r.start), inserted: false });
    parts.push({ text: text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), inserted: false });
  return parts;
}

export function Closing({ data, actions }: { data: DemoData; actions: ReactNode }) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "center 0.45"] });
  const rotateY = useTransform(p, (v) => 180 * seg(v, 0.45, 0.9));
  const lift = useTransform(p, (v) => {
    const k = seg(v, 0.45, 0.9);
    return -Math.sin(k * Math.PI) * 40;
  });
  const stamp = useTransform(p, (v) => 1 + (1 - seg(v, 0.9, 1)) * 0.25);
  const reply = splitReply(data.reply.text, data.reply.inserted);
  const confirmed = data.rows.filter((r) => r.label === "confirmed").slice(0, 3);

  const back = (
    <div className={`${t.face} ${live ? t.faceBack : ""}`}>
      <p className={t.faceLabel}>Reply, in their own words</p>
      <p className={t.replyText}>
        {reply.map((part, i) =>
          part.inserted ? (
            <span key={i} className={t.inserted}>
              {part.text}
            </span>
          ) : (
            <span key={i}>{part.text}</span>
          ),
        )}
      </p>
      <div className={t.faceFoot}>
        <span className={t.faceNote}>Example, written by us</span>
        <motion.span className={t.copied} style={live ? { scale: stamp } : undefined}>
          <Check size={16} strokeWidth={2.75} aria-hidden="true" />
          Copied.
        </motion.span>
      </div>
    </div>
  );

  return (
    <section className={`${s.section} ${t.closing}`} aria-labelledby="v5-close">
      <div className={`${s.wrap} ${t.closeGrid}`}>
        <div>
          <h2 id="v5-close" className={`${s.display} ${t.closeTitle} grad-type`}>
            Paste your next client message <em>before</em> you reply to it.
          </h2>
          <div className={t.closeActions}>{actions}</div>
        </div>
        <div ref={ref} className={t.flipCell}>
          {live ? (
            <motion.div
              className={t.flipper}
              style={{ rotateY, y: lift, transformPerspective: 1800 }}
            >
              <div className={t.face} aria-hidden="true">
                <p className={t.faceLabel}>The review</p>
                <ul className={t.frontRows}>
                  {confirmed.map((r) => (
                    <li key={r.title}>
                      <span className={t.frontTitle}>{r.title}</span>
                      <span className={t.frontQuote}>{r.quote}</span>
                      <Badge label={r.label} />
                    </li>
                  ))}
                </ul>
                <p className={t.frontQ}>{data.questions[0]}</p>
                <p className={t.faceNote}>Example, written by us</p>
              </div>
              {back}
            </motion.div>
          ) : (
            back
          )}
        </div>
      </div>
    </section>
  );
}
