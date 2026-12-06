"use client";
/*
 * Scene 3, "The window" (design.md §4). The scene pins for 250vh while the
 * scroll plays the product inside a glass window: the client's message is
 * pasted in, the facts get cut out as quotes, vague words blur, the missing
 * budget gets its bar, the questions thread in, the reply is copied. Behind
 * the glass the valley's mist clears as the brief gets clearer.
 *
 * One number drives it all: --p (0 → 1, spring-smoothed scroll progress),
 * written to the scene once per frame. Each piece reads its own window of it
 * in CSS (--s start, --d length). The server renders --p = 1, the finished
 * review; with reduced motion it stays there, unpinned. Every word and mark
 * is the real engine run on our example message (DemoData).
 *
 * The step rail is real buttons: click one (or use the arrow keys) to jump.
 */
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { Check, ClipboardCopy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { DemoData } from "@/components/home/demoData";
import { segments, splitReply } from "@/components/v2/text";
import { StatusIcon } from "@/components/v2/Status";
import { STEPS } from "./steps";
import { SunriseHills } from "./Scenery";
import s from "./how.module.css";

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;
const win = (start: number, length: number) => ({ "--s": start, "--d": length }) as CSSVars;

/* Where each step begins on the 0 → 1 scroll. */
const AT = [0, 0.17, 0.37, 0.57, 0.77, 1] as const;
const TYPE = [0.015, 0.13] as const;

const WORD = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" } as const;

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

export function HowItWorks({ data }: { data: DemoData }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const live = useMediaQuery("(prefers-reduced-motion: no-preference)", false);
  const [liveStage, setStage] = useState(4);
  const [liveChars, setChars] = useState(data.message.length);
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

  /** Scroll to the point where step i is showing. */
  const jump = (i: number) => {
    const el = scroller.current;
    if (!el || !live) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const at = i === 4 ? 0.97 : AT[i] + (AT[i + 1] - AT[i]) * 0.75;
    window.scrollTo({ top: top + travel * at, behavior: "smooth" });
  };

  const onRailKey = (e: React.KeyboardEvent, i: number) => {
    const d =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const n = Math.min(4, Math.max(0, i + d));
    rail.current?.querySelectorAll("button")[n]?.focus();
    jump(n);
  };

  const pieces = messagePieces(data);
  const reply = splitReply(data.reply.text, data.reply.inserted);
  const tab = stage <= 2 ? "brief" : stage === 3 ? "questions" : "reply";
  const step = STEPS[stage];
  const typing = live && chars < data.message.length;

  return (
    <div ref={scroller} className={s.scroller} data-live={live ? "" : undefined}>
      <div ref={scene} className={s.scene}>
        <div className={s.valley} aria-hidden="true">
          <div className={s.sun} />
          <SunriseHills className={s.hills} id="how-hills" />
          <div className={s.mist} />
        </div>

        <div className={s.inner}>
          <div className={s.side}>
            <div className={s.now}>
              <motion.p
                key={`t${stage}`}
                className={`display ${s.title}`}
                initial={live ? { y: 18, opacity: 0.4 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {step.title}
              </motion.p>
              <p className={s.line}>{step.line}</p>
            </div>
            <ol ref={rail} className={s.rail} aria-label="Steps">
              {STEPS.map((st, i) => {
                const Icon = st.icon;
                return (
                  <li key={st.verb}>
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      onKeyDown={(e) => onRailKey(e, i)}
                      aria-current={i === stage ? "step" : undefined}
                      data-done={i < stage ? "" : undefined}
                      className={s.railBtn}
                    >
                      <span className={s.railDot} aria-hidden="true">
                        {i < stage ? <Check size={15} strokeWidth={3} /> : <Icon size={15} />}
                      </span>
                      <span className={s.railNum} aria-hidden="true">
                        0{i + 1}
                      </span>
                      {st.verb}
                      {i < stage ? <span className="sr-only">(done)</span> : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className={s.window}>
            <figure
              data-stage={stage}
              className={s.app}
              aria-label="The BriefReady review screen, playing the example"
            >
              <div className={s.appBar}>
                <span className={s.lights} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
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
                        <span className={s.rowStatus} data-label={r.label}>
                          <StatusIcon label={r.label} size={16} />
                          {WORD[r.label]}
                        </span>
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
  return (
    <span className={s.count} style={style}>
      <StatusIcon label={label} size={16} />
      {n} {label}
    </span>
  );
}
