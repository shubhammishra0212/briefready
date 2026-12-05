"use client";
/*
 * The four marks, laid out on the desk as four different pieces of paper.
 * Each one moves the way it means:
 *   clipping   — cut out of the message and lifted onto the table
 *   black tape — unrolled across the gap nobody filled
 *   pencil     — smudges as it comes into view; hover or tap to read it
 *   your ink   — writes itself, in your own hand
 */
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Gaffer, Stamp, Tape, s } from "./bits";
import { easeInOut, easeOut, span, useLive } from "./hooks";
import { Scrap } from "./Scrap";

function Specimen({
  name,
  children,
  copy,
  className = "",
}: {
  name: string;
  children: React.ReactNode;
  copy: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      {children}
      <figcaption className="mt-5 max-w-[440px]">
        <span className="block font-serif text-[26px] leading-tight font-medium">{name}</span>
        <span className="mt-1.5 block text-[16px] leading-[1.6] text-muted">{copy}</span>
      </figcaption>
    </figure>
  );
}

/* 1. Clipping */
function ClipSpecimen({
  excerpt,
  quoteAt,
  quote,
}: {
  excerpt: string;
  quoteAt: number;
  quote: string;
}) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const srcRefs = useRef<(HTMLElement | null)[]>([]);
  const dstRef = useRef<HTMLSpanElement>(null);
  const [delta, setDelta] = useState({ dx: 0, dy: 0 });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.9", "center 0.4"] });
  const trace = useTransform(p, (v) => span(v, 0.05, 0.45));
  const t = useTransform(p, (v) => easeInOut(span(v, 0.5, 0.95)));
  const lift = useTransform(p, (v) => easeOut(span(v, 0.44, 0.56)));
  const x = useTransform(t, (v) => delta.dx * (1 - v));
  const y = useTransform(t, (v) => delta.dy * (1 - v));
  const rotate = useTransform([lift, t], ([l, v]: number[]) => l * (1 - v) * -5 + v * 2);
  const opacity = useTransform(lift, (l) => (l > 0 ? 1 : 0));
  const boxShadow = useTransform([lift, t], ([l, v]: number[]) => {
    const a = l * (1 - v) + Math.sin(Math.PI * v) * 0.6;
    return `0 ${1 + 18 * a}px ${2 + 28 * a}px rgba(23,22,15,${0.14 + 0.18 * a}), 0 0 0 1px rgba(23,22,15,0.1)`;
  });

  useEffect(() => {
    if (!live) return;
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const a = srcRefs.current[0]?.getBoundingClientRect();
      const b = dstRef.current?.getBoundingClientRect();
      if (a && b)
        setDelta({
          dx: a.left + a.width / 2 - (b.left + b.width / 2),
          dy: a.top + a.height / 2 - (b.top + b.height / 2),
        });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [live]);

  return (
    <div ref={ref} className="relative">
      <div className={`${s.tornWrap} -rotate-1`}>
        <div className={`${s.scrap} ${s.torn} px-6 pt-5 pb-8`}>
          <Scrap
            message={excerpt}
            targets={[{ start: quoteAt, end: quoteAt + quote.length, tone: "confirmed" }]}
            vague={[]}
            traces={live ? [trace] : undefined}
            onTarget={(i, el) => {
              srcRefs.current[i] = el;
            }}
            textClassName="font-serif text-[20px] leading-[1.8] sm:text-[23px]"
          />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 pl-2">
        <span ref={dstRef} className="relative inline-block">
          {live ? (
            <span
              aria-hidden="true"
              className="absolute -inset-[3px] border border-dashed border-[rgba(23,22,15,0.3)]"
            />
          ) : null}
          <motion.span
            className={`${s.clipping} relative text-[20px]`}
            style={live ? { x, y, rotate, opacity, boxShadow, zIndex: 5 } : { rotate: 2 }}
          >
            <span className="sr-only">Client said: </span>
            {quote}
          </motion.span>
        </span>
        <Stamp label="confirmed" className="-rotate-3" />
      </div>
    </div>
  );
}

/* 2. Black tape */
function TapeSpecimen() {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "center 0.5"] });
  const roll = useTransform(p, (v) => easeOut(span(v, 0.15, 0.75)));
  const press = useTransform(p, (v) => easeOut(span(v, 0.75, 0.95)));
  const stampScale = useTransform(press, (v) => 1.8 - 0.8 * v);
  const stampOpacity = useTransform(press, (v) => (v > 0 ? 1 : 0));
  return (
    <div ref={ref} className={`${s.card} rotate-[1.2deg] px-6 pt-5 pb-6`}>
      <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
      <div className="flex items-baseline justify-between border-b border-line-strong pb-2">
        <span className="text-[15px] font-semibold text-muted">Budget</span>
        <span className="text-[14px] font-semibold text-muted">From the example</span>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <motion.span
          className="inline-block origin-left"
          style={live ? { scaleX: roll } : undefined}
        >
          <Gaffer />
        </motion.span>
        <motion.span
          className="inline-block"
          style={live ? { scale: stampScale, opacity: stampOpacity, rotate: -3 } : { rotate: -3 }}
        >
          <Stamp label="missing" />
        </motion.span>
      </div>
    </div>
  );
}

/* 3. Smudged pencil */
function PencilSpecimen({ words }: { words: string[] }) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const [sharp, setSharp] = useState<string | null>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.9", "center 0.45"] });
  // Written crisply, then it smudges as you look closer.
  const blur = useTransform(p, (v) => `blur(${(1.4 * easeOut(span(v, 0.2, 0.9))).toFixed(2)}px)`);
  return (
    <div
      ref={ref}
      className="relative -rotate-[0.8deg] rounded-[3px] bg-[#fbfaf3] px-6 pt-5 pb-6 shadow-[0_1px_0_rgba(23,22,15,0.06),0_2px_3px_rgba(23,22,15,0.1),0_10px_18px_-12px_rgba(23,22,15,0.35)]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(58,96,160,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(58,96,160,0.14) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <p className="text-[14px] font-semibold text-muted">
        Vague words from the example. Tap one to read it.
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {words.map((w) => {
          const on = sharp === w;
          return (
            <li key={w}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSharp(on ? null : w)}
                className="min-h-11 rounded-md px-2 font-serif text-[26px] leading-none hover:bg-black/[0.03]"
              >
                <motion.span
                  className={`${s.smudge} ${on ? s.sharp : ""} inline-block`}
                  style={live && !on ? { filter: blur } : undefined}
                >
                  {w}
                </motion.span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex">
        <Stamp label="unclear" className="rotate-2" />
      </div>
    </div>
  );
}

/* 4. Your own ink */
function InkSpecimen({ text, tag }: { text: string; tag: string }) {
  const live = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "center 0.45"] });
  const w = useTransform(p, (v) => span(v, 0.15, 0.75));
  // Pen strokes come in small steps, like letters being written.
  const clip = useTransform(
    w,
    (v) => `inset(-20% ${100 - Math.round(v * 12) * (100 / 12)}% -20% -4%)`,
  );
  const under = useTransform(p, (v) => span(v, 0.72, 0.95));
  return (
    <div ref={ref} className={`${s.card} -rotate-[1.4deg] px-6 pt-5 pb-6`}>
      <div className="flex items-baseline justify-between border-b border-line-strong pb-2">
        <span className="text-[15px] font-semibold text-muted">Budget</span>
        <span className="text-[14px] font-semibold text-muted">Your proposal</span>
      </div>
      <div className="relative mt-4 inline-block">
        <motion.span
          className={`${s.ink} block text-[44px] leading-[1.15]`}
          style={live ? { clipPath: clip } : undefined}
        >
          <span className="sr-only">You wrote: </span>
          {text}
        </motion.span>
        <svg
          aria-hidden="true"
          viewBox="0 0 200 14"
          preserveAspectRatio="none"
          className="absolute -bottom-1 left-0 h-3.5 w-full overflow-visible"
        >
          <motion.path
            d="M2 9 C 40 3, 90 12, 130 6 S 185 5, 198 8"
            fill="none"
            stroke="var(--cobalt)"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={live ? { pathLength: under } : undefined}
          />
        </svg>
      </div>
      <p className="mt-3 text-[15px] font-semibold text-cobalt">{tag}</p>
    </div>
  );
}

export function MarksSheet({
  excerpt,
  quoteAt,
  quote,
  vagueWords,
}: {
  excerpt: string;
  quoteAt: number;
  quote: string;
  vagueWords: string[];
}) {
  return (
    <div className="grid gap-x-10 gap-y-16 lg:grid-cols-12 lg:gap-y-24">
      <Specimen
        className="lg:col-span-7"
        name="The clipping"
        copy="The client said it, word for word. Code checks every character against their message before it goes on the brief."
      >
        <ClipSpecimen excerpt={excerpt} quoteAt={quoteAt} quote={quote} />
      </Specimen>
      <Specimen
        className="lg:col-span-5 lg:mt-24"
        name="The black tape"
        copy="Nobody said it, so nothing is written there. It stays taped over until the client answers."
      >
        <TapeSpecimen />
      </Specimen>
      <Specimen
        className="lg:col-span-5 lg:col-start-2"
        name="The smudge"
        copy="Words that sound clear but aren't. They stay smudged, and each one becomes a question for the client."
      >
        <PencilSpecimen words={vagueWords} />
      </Specimen>
      <Specimen
        className="lg:col-span-5 lg:col-start-8 lg:mt-20"
        name="Your own ink"
        copy="Anything you add, like your price, goes down in your handwriting in blue, so it is never mistaken for something the client said."
      >
        <InkSpecimen text="₹20,000" tag="Your proposal · not from the client" />
      </Specimen>
    </div>
  );
}
