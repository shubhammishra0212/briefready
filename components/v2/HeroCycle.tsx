"use client";
/*
 * The hero headline: "Your client said “modern.”" where the quoted word is a
 * real vague word from one of our example messages, and the card beside it is
 * the question the engine writes for that word (both computed on the server).
 *
 * Each word: its letters come into focus in a scattered order, the dashed
 * underline draws and the Unclear stamp lands, the gradient drifts through
 * the letters and the card types the question; then the letters blur away in
 * scattered order and the next word comes. Pauses off screen, when the tab is hidden, and with the Pause button.
 * With reduced motion it shows the first word and its question, still.
 */
import { Pause, Play, Waves } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { FocusLetters } from "./FocusText";
import s from "./hero.module.css";

export type CycleItem = { word: string; question: string; source: string };

type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>;

const HOLD = 4200; // ms a word stays (from its arrival)
const OUT = 520; // ms for the letters to drop away
const TYPE_START = 1050; // ms after arrival the question starts typing
const TYPE_STEP = 16; // ms per character

/* A fixed scattered order for the quoted word's letters to come into focus. */
const SCATTER = [
  0.42, 0.05, 0.71, 0.28, 0.93, 0.15, 0.6, 0.36, 0.84, 0.21, 0.55, 0.02, 0.77, 0.47, 0.9, 0.11,
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HeroCycle({ items }: { items: CycleItem[] }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const [typedFor, setTyped] = useState<{ i: number; n: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const motionOk = useMediaQuery("(prefers-reduced-motion: no-preference)", false);
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const item = items[i];
  // null = the whole question (server render, reduced motion).
  const typed = motionOk ? (typedFor?.i === i ? typedFor.n : 0) : null;
  const running = motionOk && !paused && visible && items.length > 1;

  // Pause when the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Type the question for the current word.
  useEffect(() => {
    if (!motionOk) return;
    let n = 0;
    let iv: number | undefined;
    const t = window.setTimeout(() => {
      iv = window.setInterval(() => {
        n += 1;
        setTyped({ i, n });
        if (n >= item.question.length) window.clearInterval(iv);
      }, TYPE_STEP);
    }, TYPE_START);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(iv);
    };
  }, [i, motionOk, item.question.length]);

  // Advance: hold, drop the letters, next word.
  useEffect(() => {
    if (!running) return;
    const a = window.setTimeout(() => setOut(true), HOLD);
    const b = window.setTimeout(() => {
      setOut(false);
      setI((n) => (n + 1) % items.length);
    }, HOLD + OUT);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [running, i, items.length]);

  // One gradient across the whole word, though every letter moves on its own:
  // each letter paints its slice (offsets ignore transforms).
  const measure = useCallback(() => {
    const w = word.current;
    if (!w) return;
    w.style.setProperty("--ww", `${w.offsetWidth}px`);
    for (const ch of w.querySelectorAll<HTMLElement>("[data-ch]"))
      ch.style.setProperty("--x", `${ch.offsetLeft}px`);
    w.dataset.measured = "";
  }, []);
  useIsoLayoutEffect(measure, [i, measure]);
  useEffect(() => {
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (word.current?.parentElement) ro.observe(word.current.parentElement);
    return () => ro.disconnect();
  }, [measure]);

  const shown = typed === null ? item.question : item.question.slice(0, typed);
  const letters = [...`“${item.word}”`];

  return (
    <div ref={root} className={s.stage} data-motion={motionOk ? "" : undefined}>
      <h1 className={s.h1}>
        <span className="sr-only">
          Your client said &ldquo;{items[0].word}&rdquo;. Know what they meant before you quote.
        </span>
        <span className={s.lead}>
          <FocusLetters text="Your client said" mode="load" delay={0.1} spread={0.6} />
        </span>
        <span aria-hidden="true" className={s.wordLine}>
          <span
            key={i}
            className={`${s.wordBox} ${out ? s.out : ""}`}
            style={{ "--len": letters.length } as CSSVars}
          >
            <span className={s.wordMask}>
              <span ref={word} className={s.word}>
                {letters.map((c, n) => (
                  <span
                    key={n}
                    data-ch=""
                    className={s.ch}
                    style={{ "--n": n, "--r": SCATTER[n % SCATTER.length] } as CSSVars}
                  >
                    {c === " " ? " " : c}
                  </span>
                ))}
              </span>
            </span>
            <span className={s.underline} />
            <span className={s.stamp}>
              <Waves size={18} strokeWidth={2.5} aria-hidden="true" />
              Unclear
            </span>
          </span>
        </span>
      </h1>
      <p aria-hidden="true" className={s.tail}>
        <span className={s.tail1}>
          <FocusLetters text="Know what they" mode="load" delay={1.2} spread={0.6} />{" "}
          <em className={s.meant}>
            <FocusLetters text="meant" mode="load" delay={1.5} spread={0.4} />
          </em>
        </span>
        <span className={s.tail2}>
          <FocusLetters text="before you quote." mode="load" delay={1.4} spread={0.6} />
        </span>
      </p>

      <figure className={s.card} aria-label="The question BriefReady writes for that word">
        <figcaption className={s.cardHead}>
          <span className={s.cardStatus}>
            <Waves size={17} strokeWidth={2.5} aria-hidden="true" />
            Unclear: &ldquo;{item.word}&rdquo;
          </span>
          {motionOk && items.length > 1 ? (
            <button
              type="button"
              className={s.pause}
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
            >
              {paused ? (
                <Play size={15} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Pause size={15} strokeWidth={2.5} aria-hidden="true" />
              )}
              {paused ? "Play" : "Pause"}
            </button>
          ) : null}
        </figcaption>
        <p className={s.cardLabel}>BriefReady asks</p>
        <p className={s.question}>
          {/* The full question holds the card's height while it types. */}
          <span className={s.qGhost} aria-hidden="true">
            {item.question}
          </span>
          <span className={s.qLive}>
            {shown}
            {typed !== null && typed < item.question.length ? (
              <span className={s.caret} aria-hidden="true" />
            ) : null}
          </span>
        </p>
        <p className={s.cardFoot}>
          {item.source}
          <span className={s.dots} aria-hidden="true">
            {items.map((_, n) => (
              <span key={n} data-on={n === i ? "" : undefined} />
            ))}
          </span>
        </p>
      </figure>
    </div>
  );
}
