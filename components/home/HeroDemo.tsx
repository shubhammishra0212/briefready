"use client";
/*
 * The hero is a short film of the product doing its job, on loop:
 * the message arrives -> it is read -> the client's words are cut out ->
 * the brief fills in, label by label -> a black bar for what nobody said ->
 * the first question to send. All content is real engine output.
 * Pauses off-screen; with reduced motion it shows the finished state.
 */
import { Check, Scissors, Square, Waves } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Label } from "@/engine/types";
import type { DemoData } from "./demoData";
import { MessageText } from "./MessageText";

type Stage = { typed: number; reading: boolean; marked: number; rows: number; question: boolean };

const BADGE: Record<Label, { word: string; icon: React.ReactNode; cls: string }> = {
  confirmed: { word: "Confirmed", icon: <Check size={15} strokeWidth={2.75} />, cls: "text-ok" },
  unclear: { word: "Unclear", icon: <Waves size={15} strokeWidth={2.75} />, cls: "text-warn" },
  missing: { word: "Missing", icon: <Square size={12} fill="currentColor" />, cls: "text-ink" },
};

export function HeroDemo({ data }: { data: DemoData }) {
  const done: Stage = {
    typed: data.message.length,
    reading: false,
    marked: data.marks.length,
    rows: data.rows.length,
    question: true,
  };
  const [s, setS] = useState<Stage>(done);
  const [cycle, setCycle] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.2 });
    if (root.current) io.observe(root.current);

    const steps: [Partial<Stage>, number][] = [];
    const start: Stage = { typed: 0, reading: false, marked: 0, rows: 0, question: false };
    steps.push([start, 500]);
    for (let i = 6; i <= data.message.length + 5; i += 6)
      steps.push([{ typed: Math.min(i, data.message.length) }, 42]);
    steps.push([{ reading: true }, 1100]);
    steps.push([{ reading: false }, 150]);
    for (let i = 1; i <= data.marks.length; i++) steps.push([{ marked: i }, 140]);
    steps.push([{}, 350]);
    for (let i = 1; i <= data.rows.length; i++) steps.push([{ rows: i }, 380]);
    steps.push([{ question: true }, 5200]);

    let k = 0;
    const tick = () => {
      if (!visible || document.hidden) {
        timer = setTimeout(tick, 400);
        return;
      }
      const [patch, wait] = steps[k];
      setS((prev) => ({ ...prev, ...patch }));
      if (k === 0) setCycle((c) => c + 1);
      k = (k + 1) % steps.length;
      timer = setTimeout(tick, wait);
    };
    tick();
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [data]);

  const typing = s.typed < data.message.length;

  return (
    <div ref={root} className="hero-stage relative" aria-label="Example review, written by us">
      <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[0_1px_0_rgba(23,22,15,0.05),0_40px_80px_-40px_rgba(23,22,15,0.35),0_12px_24px_-16px_rgba(23,22,15,0.18)]">
        {/* Message */}
        <div className="relative border-b border-line bg-bg/70 px-5 pt-4 pb-5 sm:px-6">
          <div className="flex items-center justify-between text-[14px]">
            <span className="font-semibold text-muted">Client&rsquo;s message</span>
            <span className="text-muted">Example, written by us</span>
          </div>
          <div className="relative mt-3 max-w-[460px] rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-3">
            <p
              className="min-h-[5.4em] font-serif text-[17px] leading-[1.75] sm:text-[18px]"
              aria-hidden="true"
            >
              <MessageText
                key={cycle}
                text={data.message}
                marks={data.marks}
                shown={s.typed}
                on={(_, i) => i < s.marked}
              />
              {typing ? <span className="demo-caret" /> : null}
            </p>
            <p className="sr-only">{data.message}</p>
            {s.reading ? <span className="demo-scan" aria-hidden="true" /> : null}
          </div>
        </div>

        {/* Brief */}
        <div className="px-5 pt-2 pb-1 sm:px-6" aria-hidden="true">
          {data.rows.map((r, i) => {
            const on = i < s.rows;
            const b = BADGE[r.label];
            return (
              <div
                key={`${cycle}-${r.title}`}
                className={`demo-row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-line py-2.5 last:border-b-0 sm:grid-cols-[88px_minmax(0,1fr)_auto] ${on ? "is-on" : ""}`}
              >
                <span className="demo-title text-[14px] font-semibold text-muted">{r.title}</span>
                <span className="demo-val col-span-2 row-start-2 min-w-0 truncate sm:col-span-1 sm:row-start-auto">
                  {r.quote ? (
                    <span className="clip demo-clip">
                      <Scissors size={13} />
                      <span className="truncate">{r.quote}</span>
                    </span>
                  ) : (
                    <span className="bar demo-bar">not stated by client</span>
                  )}
                </span>
                <span
                  className={`demo-badge inline-flex items-center gap-1.5 text-[14px] font-semibold ${b.cls}`}
                >
                  {b.icon}
                  <span>{b.word}</span>
                </span>
              </div>
            );
          })}
        </div>

        {/* First question */}
        <div
          className="border-t border-line bg-ink px-5 py-4 text-white sm:px-6"
          aria-hidden="true"
        >
          <p className="text-[14px] font-semibold text-white/60">First question to send</p>
          <p
            key={`q-${cycle}-${s.question}`}
            className={`mt-1 font-serif text-[18px] leading-snug ${s.question ? "demo-question" : "opacity-0"}`}
          >
            {data.questions[0]}
          </p>
        </div>
      </div>
    </div>
  );
}
