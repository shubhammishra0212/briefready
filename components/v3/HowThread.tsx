"use client";
/*
 * How it works, told as four beats of the thread.
 * 01 you paste, 02 BriefReady cuts the client's words out (scroll-scrubbed),
 * 03 the gaps become questions, 04 the questions are typed into the client's
 * own message in the composer (scroll-scrubbed), then "Copied."
 */
import { Check, Copy } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { DemoData } from "@/components/home/demoData";
import { Badge, BlackBar, Clipping, HandInk } from "@/components/marks/Marks";
import { Arrive } from "./Arrive";
import { Bubble, Card, Chapter, Pill, cx, splitRanges } from "./Thread";
import { useArm, useMotionOK, usePinProgress } from "./motion";
import s from "./v3.module.css";

const STEPS = [
  {
    n: "01",
    title: "Paste",
    body: "Their WhatsApp or email message, as it came. English, Hinglish, emoji.",
  },
  {
    n: "02",
    title: "See what they said",
    body: "Every fact is cut from their message, word for word.",
  },
  {
    n: "03",
    title: "Ask about the gaps",
    body: "Vague and missing things become questions, most important first.",
  },
  {
    n: "04",
    title: "Copy the reply",
    body: "Each question sits right after the word that raised it.",
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function HowThread({ data }: { data: DemoData }) {
  const ok = useMotionOK();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollY } = useScroll();
  const { scrollYProgress: rail } = useScroll({
    target: sectionRef,
    offset: ["start 60%", "end 60%"],
  });
  useMotionValueEvent(scrollY, "change", () => {
    const line = window.innerHeight * 0.55;
    let a = 0;
    sectionRef.current?.querySelectorAll("[data-beat]").forEach((el, i) => {
      if (el.getBoundingClientRect().top < line) a = i;
    });
    setActive((old) => (old === a ? old : a));
  });

  return (
    <div ref={sectionRef}>
      <Chapter
        id="how-it-works"
        labelledBy="v3-how"
        side={
          <>
            <h2 id="v3-how" className={`${s.h2} grad-type`}>
              Paste. Read. Ask. <em>Copy.</em>
            </h2>
            <p className={s.lead}>
              One message in, one reply out, in about a minute. Each step happens in the thread
              beside this.
            </p>
            <div className={s.railWrap}>
              <motion.span
                aria-hidden="true"
                className={s.railFill}
                style={ok ? { scaleY: rail } : undefined}
              />
              <ol className={s.rail}>
                {STEPS.map((st, i) => (
                  <li
                    key={st.n}
                    className={cx(s.railItem, (!ok || i === active) && s.railOn)}
                    aria-current={ok && i === active ? "step" : undefined}
                  >
                    <span className={s.railN}>{st.n}</span>
                    <span>
                      <span className={s.railTitle}>{st.title}</span>
                      <span className={s.railBody}>{st.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </>
        }
      >
        <div data-beat className={s.beat}>
          <Pill n="01">Paste</Pill>
          <p className="sr-only">Step 1, paste: {STEPS[0].body}</p>
          <Arrive who="you">
            <Bubble who="you" name wide>
              <Card>
                <p className={s.pasted}>{data.message}</p>
                <p className={s.pastedMeta}>
                  <span>Got it on 1 December 2026</span>
                  <span className={s.fauxBtn} aria-hidden="true">
                    Review message
                  </span>
                </p>
              </Card>
            </Bubble>
          </Arrive>
          <Arrive who="br" delay={150}>
            <Bubble who="br" name>
              Reading it with fixed rules: what to make, how many, dates, money, who supplies
              content, who approves. Code decides every label. AI is optional.
            </Bubble>
          </Arrive>
        </div>

        <div data-beat>
          <CutBeat data={data} ok={ok} />
        </div>

        <div data-beat className={s.beat}>
          <Pill n="03">Ask about the gaps</Pill>
          <p className="sr-only">Step 3, ask about the gaps: {STEPS[2].body}</p>
          <Arrive who="br">
            <Bubble who="br" name wide>
              <p>Some of it is vague. Some of it they never said.</p>
              <Card title="Vague or missing" className={s.gapCard}>
                <ul className={s.rows}>
                  {data.rows
                    .filter((r) => r.label !== "confirmed")
                    .map((r, i) => (
                      <li
                        key={r.title}
                        className={s.row}
                        style={{ ["--d" as string]: `${300 + i * 260}ms` }}
                      >
                        <span className={s.rowHead}>
                          <span className={s.rowTitle}>{r.title}</span>
                          <span className={s.stampGap}>
                            <Badge label={r.label} />
                          </span>
                        </span>
                        {r.quote ? (
                          <span className={s.gapQuote}>
                            <span className="sr-only">They wrote, vaguely: </span>
                            {r.quote}
                          </span>
                        ) : (
                          <span className={s.wipe}>
                            <BlackBar />
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
              </Card>
            </Bubble>
          </Arrive>
          <Arrive who="you" delay={100}>
            <Bubble who="you" name>
              <p className={s.youSmall}>Budget is missing, so I&rsquo;ll propose one:</p>
              <span className={s.handDraw}>
                <HandInk text="₹20,000" tag="Your proposal · not from the client" />
              </span>
            </Bubble>
          </Arrive>
          <Arrive who="br" delay={100}>
            <Bubble who="br" name wide>
              <p>Ask these, most important first:</p>
              <Questions questions={data.questions} />
            </Bubble>
          </Arrive>
        </div>

        <div data-beat>
          <ReplyBeat data={data} ok={ok} />
        </div>
      </Chapter>
    </div>
  );
}

/* ---------- 02: cut the client's words out (scrubbed by scroll) ---------- */

function CutBeat({ data, ok }: { data: DemoData; ok: boolean }) {
  const [pinRef, p] = usePinProgress<HTMLDivElement>();
  const clips = data.marks.filter((m) => m.kind === "clip");
  const FINAL = clips.length + 1;
  const stage = ok ? Math.min(FINAL, Math.floor(span(p, 0.06, 0.82) * (FINAL + 0.999))) : FINAL;

  const quoteOf = (m: { start: number; end: number }) => data.message.slice(m.start, m.end);
  const rowFor = new Map(
    data.rows.filter((r) => r.label === "confirmed").map((r) => [r.quote ?? "", r]),
  );
  const extra = clips.map((m, i) => ({ m, i })).filter(({ m }) => !rowFor.has(quoteOf(m)));

  const src = useRef<(HTMLSpanElement | null)[]>([]);
  const tgt = useRef<(HTMLSpanElement | null)[]>([]);
  const prev = useRef(stage);
  useEffect(() => {
    const was = prev.current;
    prev.current = stage;
    if (!ok || stage <= was) return;
    for (let i = was; i < Math.min(stage, clips.length); i++) {
      const a = src.current[i];
      const b = tgt.current[i];
      if (!a || !b) continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      b.animate(
        [
          {
            transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px) rotate(-3deg) scale(1.06)`,
            opacity: 0.4,
          },
          { opacity: 1, offset: 0.3 },
          { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
        ],
        { duration: 680, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)", delay: 140 },
      );
    }
  }, [stage, ok, clips.length]);

  // Cut the message into segments at every mark boundary.
  const cuts = [
    ...new Set([0, data.message.length, ...data.marks.flatMap((m) => [m.start, m.end])]),
  ].sort((a, b) => a - b);
  const clipIndexAt = (start: number, end: number) =>
    clips.findIndex((m) => m.start <= start && end <= m.end);
  const vagueAt = (start: number, end: number) =>
    data.marks.some((m) => m.kind === "vague" && m.start <= start && end <= m.end);

  const confirmedRows = clips
    .map((m, i) => ({ i, row: rowFor.get(quoteOf(m)) }))
    .filter((x): x is { i: number; row: NonNullable<typeof x.row> } => Boolean(x.row));

  return (
    <div ref={pinRef} className={cx(s.pin, ok && s.pinOn, s.pinCut)}>
      <div className={s.pinInner}>
        <Pill n="02">See what they said</Pill>
        <p className="sr-only">Step 2, see what they said: {STEPS[1].body}</p>
        <Bubble who="br" name wide>
          <p>Here&rsquo;s what they actually said, cut from their own message:</p>
          <blockquote className={s.quote}>
            <span className={s.quoteWho}>
              Client <span className={s.quoteNote}>· example, written by us</span>
            </span>
            <span className={s.quoteText}>
              {cuts.slice(0, -1).map((start, n) => {
                const end = cuts[n + 1];
                const ci = clipIndexAt(start, end);
                const vague = vagueAt(start, end);
                return (
                  <span
                    key={start}
                    ref={
                      ci >= 0
                        ? (el) => {
                            src.current[ci] = el;
                          }
                        : undefined
                    }
                    className={cx(
                      s.seg,
                      ci >= 0 && stage >= ci + 1 && s.segClip,
                      ci >= 0 && ok && stage === ci + 1 && s.segNow,
                      vague && stage >= FINAL && s.segVague,
                    )}
                  >
                    {data.message.slice(start, end)}
                  </span>
                );
              })}
            </span>
          </blockquote>
          <Card title="What they said" className={s.cutCard}>
            <ul className={s.rows}>
              {confirmedRows.map(({ i, row }) => (
                <li key={row.title} className={cx(s.row, s.cutRow, stage >= i + 1 && s.cutOn)}>
                  <span className={s.rowHead}>
                    <span className={s.rowTitle}>{row.title}</span>
                    <span className={s.stamp}>
                      <Badge label="confirmed" />
                    </span>
                  </span>
                  <span className={s.slot}>
                    <span
                      className={s.flyer}
                      ref={(el) => {
                        tgt.current[i] = el;
                      }}
                    >
                      <Clipping text={row.quote!} normalised={row.normalised} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {extra.length ? (
              <p className={s.alsoCut}>
                <span className={s.alsoLabel}>Also cut</span>
                {extra.map(({ m, i }) => (
                  <span key={m.start} className={cx(s.slot, s.cutChip, stage >= i + 1 && s.cutOn)}>
                    <span
                      className={s.flyer}
                      ref={(el) => {
                        tgt.current[i] = el;
                      }}
                    >
                      <Clipping text={quoteOf(m)} />
                    </span>
                  </span>
                ))}
              </p>
            ) : null}
          </Card>
          <p className={cx(s.vagueNote, stage >= FINAL && s.vagueOn)}>
            The blurred words are vague. They come next.
          </p>
        </Bubble>
      </div>
    </div>
  );
}

/* ---------- 03: the questions, typed in order ---------- */

function Questions({ questions }: { questions: string[] }) {
  const [ref, phase, el] = useArm<HTMLOListElement>("0px 0px -25% 0px");
  const total = questions.reduce((n, q) => n + q.length, 0);
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (phase !== "live") return;
    let n = 0;
    let id = 0;
    // Type once the bubble holding the list has arrived.
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        const host = el.current?.closest("[data-arrive]");
        if (host && host.getAttribute("data-arrive") !== "shown") return;
        n = Math.min(total, n + 3);
        setTyped(n);
        if (n >= total) window.clearInterval(id);
      }, 16);
    }, 250);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [phase, total, el]);
  const shown = phase === "static" ? total : typed;
  const offsets = questions.map((_, i) => questions.slice(0, i).reduce((n, q) => n + q.length, 0));
  return (
    <ol ref={ref} className={s.questions}>
      {questions.map((q, qi) => {
        const k = Math.max(0, Math.min(q.length, shown - offsets[qi]));
        const typing = k > 0 && k < q.length;
        return (
          <li key={q} className={cx(s.question, k === 0 && phase !== "static" && s.qWait)}>
            <span className="sr-only">{q}</span>
            <span aria-hidden="true">
              {q.slice(0, k)}
              {typing ? <span className={s.caret} /> : null}
              <span className={s.ghost}>{q.slice(k)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- 04: the reply, composed in their own words (scrubbed) ---------- */

function ReplyBeat({ data, ok }: { data: DemoData; ok: boolean }) {
  const [pinRef, p] = usePinProgress<HTMLDivElement>();
  const [clicked, setClicked] = useState(false);
  const parts = splitRanges(data.reply.text, data.reply.inserted);
  const total = parts.filter((x) => x.inserted).reduce((n, x) => n + x.text.length, 0);
  const typed = ok ? Math.round(span(p, 0.1, 0.66) * total) : total;
  const pressed = ok ? p >= 0.74 : true;
  const copied = clicked || (ok ? p >= 0.8 : true);

  async function copy() {
    try {
      await navigator.clipboard.writeText(data.reply.text);
      setClicked(true);
    } catch {
      /* Clipboard blocked: the scroll demo still shows the idea. */
    }
  }

  const offsets = parts.map((_, i) =>
    parts.slice(0, i).reduce((n, x) => n + (x.inserted ? x.text.length : 0), 0),
  );
  return (
    <div ref={pinRef} className={cx(s.pin, ok && s.pinOn, s.pinReply)}>
      <div className={s.pinInner}>
        <Pill n="04">Copy the reply</Pill>
        <p className="sr-only">Step 4, copy the reply: {STEPS[3].body}</p>
        <Bubble who="br" name>
          I&rsquo;ve put the top questions into their own message, right after the words that raised
          them.
        </Bubble>
        <div className={s.composer}>
          <p className={s.composerLabel}>
            <span>Reply in their own words</span>
            <span className={s.composerHint}>Highlighted: your questions</span>
          </p>
          <p className={s.composerText}>
            {parts.map((part, i) => {
              if (!part.inserted) return <span key={i}>{part.text}</span>;
              const k = Math.max(0, Math.min(part.text.length, typed - offsets[i]));
              if (k === 0) return null;
              return (
                <span key={i} className={s.inserted}>
                  {part.text.slice(0, k)}
                  {k < part.text.length ? <span className={s.caretInk} aria-hidden="true" /> : null}
                </span>
              );
            })}
          </p>
          <div className={s.composerFoot}>
            <span className={s.composerNote}>Example, written by us</span>
            <button
              type="button"
              onClick={copy}
              className={cx(s.copyBtn, pressed && s.copyPressed)}
              aria-label="Copy this example reply"
            >
              {copied ? (
                <Check size={18} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <Copy size={18} strokeWidth={2.2} aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy reply"}
            </button>
          </div>
        </div>
        <p className={cx(s.copied, copied && s.copiedOn)} aria-hidden="true">
          <Check size={16} strokeWidth={2.8} aria-hidden="true" />
          Copied. Paste it into your chat with the client.
        </p>
        <p className="sr-only" role="status">
          {clicked ? "Copied." : ""}
        </p>
      </div>
    </div>
  );
}
