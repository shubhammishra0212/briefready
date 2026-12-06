"use client";
/*
 * How it works, as the product itself. The section pins and the scroll plays
 * the app: the client's message is pasted in, the facts get cut out as quotes,
 * vague words blur, the missing budget gets its bar, the questions thread in,
 * and the reply is copied. Every word and mark is the real engine run on our
 * example message (DemoData, computed on the server).
 *
 * One number drives it all: --p (0 → 1, the spring-smoothed scroll progress
 * through the section), written to the scene once per frame. Each piece reads
 * its own window of it in CSS (--s start, --d length). The server renders
 * --p = 1, the finished review; with reduced motion it stays there, unpinned.
 */
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import {
  Check,
  ClipboardCopy,
  Copy,
  MessageSquareText,
  ScanSearch,
  Scissors,
  Send,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { DemoData } from "@/components/home/demoData";
import { Status, StatusIcon } from "./Status";
import { segments, splitReply } from "./text";
import s from "./product.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;
const win = (start: number, length: number) => ({ "--s": start, "--d": length }) as CSSVars;

/* Where each step begins and ends on the 0 → 1 scroll. */
const AT = [0, 0.17, 0.37, 0.57, 0.77, 1] as const;
const TYPE = [0.015, 0.13] as const;

const STEPS = [
  {
    icon: MessageSquareText,
    verb: "Paste",
    title: "Paste the message.",
    line: "WhatsApp or email, English or Hinglish, emoji and all.",
  },
  {
    icon: Scissors,
    verb: "See",
    title: "See what they said.",
    line: "Every fact is a quote, cut from their own message and checked character by character.",
  },
  {
    icon: ScanSearch,
    verb: "Spot",
    title: "Spot what’s vague or missing.",
    line: "Vague words blur. Anything nobody said is marked Missing, never guessed.",
  },
  {
    icon: Send,
    verb: "Ask",
    title: "Ask about the gaps.",
    line: "The questions come ranked, the most important first.",
  },
  {
    icon: Copy,
    verb: "Copy",
    title: "Copy the reply.",
    line: "Your questions, threaded into the client’s own words. Paste it back in the chat.",
  },
];

/** The message cut at every mark, each piece with its start offset and its moment to be marked. */
function messagePieces(data: DemoData) {
  const segs = segments(data.message, data.marks);
  const clips = Math.max(1, data.marks.filter((m) => m.kind === "clip").length);
  const vagues = Math.max(1, data.marks.filter((m) => m.kind === "vague").length);
  const out: { text: string; start: number; cls?: string; style?: CSSVars }[] = [];
  let at = 0;
  let c = 0;
  let v = 0;
  for (const g of segs) {
    const piece: (typeof out)[number] = { text: g.text, start: at };
    if (g.clip) {
      piece.cls = s.clip;
      piece.style = win(AT[1] + 0.012 + (c++ / clips) * 0.15, 0.035);
    } else if (g.vague) {
      piece.cls = s.vague;
      piece.style = win(AT[2] + 0.012 + (v++ / vagues) * 0.12, 0.04);
    }
    out.push(piece);
    at += g.text.length;
  }
  return out;
}

function stageOf(p: number) {
  let n = 0;
  for (let i = 1; i < 5; i++) if (p >= AT[i]) n = i;
  return n;
}

export function ProductScroll({ data }: { data: DemoData }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const live = useMediaQuery("(prefers-reduced-motion: no-preference)", false);
  const [liveStage, setStage] = useState(4);
  const [liveChars, setChars] = useState(data.message.length);
  // Without motion (and on the server) the review is shown finished.
  const stage = live ? liveStage : 4;
  const chars = live ? liveChars : data.message.length;

  const { scrollYProgress } = useScroll({ target: scroller, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 34, mass: 0.35 });

  const apply = (v: number) => {
    const el = scene.current;
    if (!el) return;
    el.style.setProperty("--p", v.toFixed(4));
    const t = Math.min(1, Math.max(0, (v - TYPE[0]) / (TYPE[1] - TYPE[0])));
    setChars(Math.round(t * data.message.length));
    setStage(stageOf(v));
  };

  useEffect(() => {
    if (!live) {
      scene.current?.style.removeProperty("--p");
      return;
    }
    const id = requestAnimationFrame(() => apply(p.get()));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  useMotionValueEvent(p, "change", (v) => {
    if (live) apply(v);
  });

  const pieces = messagePieces(data);
  const reply = splitReply(data.reply.text, data.reply.inserted);
  const tab = stage <= 2 ? "brief" : stage === 3 ? "questions" : "reply";
  const step = STEPS[stage];
  const typing = live && chars < data.message.length;

  return (
    <div ref={scroller} className={s.scroller} data-live={live ? "" : undefined}>
      <div ref={scene} className={s.scene}>
        <div className={s.inner}>
          {/* Left: where you are. */}
          <div className={s.side}>
            <div className={s.now} aria-live="off">
              <motion.span
                key={stage}
                className={`${s.num} grad-type`}
                initial={live ? { y: "70%" } : false}
                animate={{ y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                {String(stage + 1).padStart(2, "0")}
              </motion.span>
              <div className={s.nowText}>
                <motion.h3
                  key={`t${stage}`}
                  className={s.title}
                  initial={live ? { y: 24 } : false}
                  animate={{ y: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 26 }}
                >
                  {step.title}
                </motion.h3>
                <p className={s.line}>{step.line}</p>
              </div>
            </div>
            <ol className={s.rail} aria-label="Steps">
              {STEPS.map((st, i) => {
                const Icon = st.icon;
                return (
                  <li
                    key={st.verb}
                    data-on={i === stage ? "" : undefined}
                    data-done={i < stage ? "" : undefined}
                  >
                    <span className={s.railDot} aria-hidden="true">
                      {i < stage ? (
                        <Check size={15} strokeWidth={3} />
                      ) : (
                        <Icon size={15} aria-hidden="true" />
                      )}
                    </span>
                    <span>{st.verb}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: the app. */}
          <figure
            data-stage={stage}
            className={s.app}
            aria-label="The BriefReady review screen, playing the example"
          >
            <div className={s.appBar}>
              <span className={s.appTitle}>Review</span>
              <span className={s.appTag}>Example message, written by us</span>
            </div>

            <div className={s.msgPane}>
              <div className={s.msgInner}>
                <p className={s.paneLabel}>Client&rsquo;s message</p>
                <p className={s.msg}>
                  {pieces.map((g, i) =>
                    g.start >= chars ? null : (
                      <span key={i} className={g.cls} style={g.style}>
                        {g.text.slice(0, Math.max(0, chars - g.start))}
                      </span>
                    ),
                  )}
                  {typing ? <span className={s.caret} aria-hidden="true" /> : null}
                </p>
                <div className={s.reviewRow}>
                  <span className={s.reviewBtn} style={win(TYPE[1] + 0.01, 0.03)}>
                    Review
                  </span>
                  <span className={s.counts}>
                    <Count
                      label="confirmed"
                      n={data.counts.confirmed}
                      style={win(AT[1] + 0.17, 0.02)}
                    />
                    <Count
                      label="unclear"
                      n={data.counts.unclear}
                      style={win(AT[2] + 0.15, 0.02)}
                    />
                    <Count
                      label="missing"
                      n={data.counts.missing}
                      style={win(AT[2] + 0.17, 0.02)}
                    />
                  </span>
                </div>
              </div>
            </div>

            <div className={s.tabs} role="presentation">
              {(["brief", "questions", "reply"] as const).map((t) => (
                <span key={t} className={s.tab} data-on={t === tab ? "" : undefined}>
                  {t === "brief"
                    ? "Brief"
                    : t === "questions"
                      ? `Questions (${data.questions.length})`
                      : "Reply"}
                </span>
              ))}
            </div>

            <div className={s.panes} data-tab={tab}>
              <ul className={s.pane} aria-label="Brief">
                {data.rows.map((r, i) => {
                  const start =
                    r.label === "confirmed"
                      ? AT[1] + 0.03 + i * 0.03
                      : AT[2] + 0.04 + (r.label === "missing" ? 0.1 : i * 0.012);
                  return (
                    <li key={r.title} className={s.row} style={win(start, 0.035)}>
                      <span className={s.rowTitle}>{r.title}</span>
                      <span className={s.rowVal}>
                        {r.quote ? (
                          <span className={s.chip}>
                            {r.quote}
                            {r.normalised ? (
                              <span className={s.norm}> · {r.normalised}</span>
                            ) : null}
                          </span>
                        ) : (
                          <span className={s.bar}>not stated by client</span>
                        )}
                      </span>
                      <Status label={r.label} className={s.rowStatus} />
                    </li>
                  );
                })}
              </ul>

              <ol className={s.pane} aria-label="Questions">
                {data.questions.map((q, i) => (
                  <li key={q} className={s.q} style={win(AT[3] + 0.02 + i * 0.03, 0.035)}>
                    <span className={s.qNum}>{i + 1}</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>

              <div className={s.pane}>
                <p className={s.reply}>
                  {reply.map((r, i) =>
                    r.inserted ? (
                      <mark key={i} className={s.ins} style={win(AT[4] + 0.02 + i * 0.02, 0.06)}>
                        {r.text}
                      </mark>
                    ) : (
                      <span key={i}>{r.text}</span>
                    ),
                  )}
                </p>
                <div className={s.copyRow}>
                  <span className={s.copyBtn} style={win(0.9, 0.03)}>
                    <ClipboardCopy size={18} aria-hidden="true" />
                    Copy reply
                  </span>
                  <span className={s.copied} style={win(0.93, 0.03)}>
                    <Check size={17} strokeWidth={3} aria-hidden="true" />
                    Copied. Paste it into your chat with the client.
                  </span>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </div>
  );
}

function Count({
  label,
  n,
  style,
}: {
  label: "confirmed" | "unclear" | "missing";
  n: number;
  style: CSSVars;
}) {
  const word = label === "confirmed" ? "confirmed" : label === "unclear" ? "unclear" : "missing";
  return (
    <span className={s.count} style={style}>
      <StatusIcon label={label} size={16} />
      {n} {word}
    </span>
  );
}
