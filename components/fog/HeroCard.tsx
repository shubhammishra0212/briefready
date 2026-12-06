"use client";
/*
 * The glass card in the hero: a vague word from one of our example messages
 * and the question the engine writes for it (both computed on the server).
 * It cycles through the words, three rounds at most, with a Pause button; it
 * waits while off screen or in a hidden tab. With reduced motion it shows the
 * first word and its question, still.
 */
import { Pause, Play, Waves } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import s from "./hero.module.css";

export type CardItem = { word: string; question: string; source: string };

const HOLD = 4600; // ms each word stays
const TYPE_START = 500; // ms after arrival the question starts typing
const TYPE_STEP = 18; // ms per character
const ROUNDS = 3; // then it stops on the first word

export function HeroCard({ items }: { items: CardItem[] }) {
  const [i, setI] = useState(0);
  const [shownFor, setShown] = useState<{ i: number; n: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [done, setDone] = useState(false);
  const steps = useRef(0);
  const root = useRef<HTMLElement>(null);
  const motionOk = useMediaQuery("(prefers-reduced-motion: no-preference)", false);
  const item = items[i];
  const canCycle = motionOk && items.length > 1 && !done;
  const running = canCycle && !paused && visible;
  // null = the whole question (server render, reduced motion).
  const typed = motionOk ? (shownFor?.i === i ? shownFor.n : 0) : null;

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
        setShown({ i, n });
        if (n >= item.question.length) window.clearInterval(iv);
      }, TYPE_STEP);
    }, TYPE_START);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(iv);
    };
  }, [i, motionOk, item.question.length]);

  // Next word, until the last round ends back on the first.
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      steps.current += 1;
      const next = (i + 1) % items.length;
      if (steps.current >= items.length * ROUNDS) setDone(true);
      setI(next);
    }, HOLD);
    return () => window.clearTimeout(t);
  }, [running, i, items.length]);

  const q = typed === null ? item.question : item.question.slice(0, typed);

  return (
    <figure
      ref={root}
      className={s.card}
      aria-label="The question BriefReady writes for a vague word"
    >
      <figcaption className={s.cardHead}>
        <span className={s.cardStatus}>
          <Waves size={17} strokeWidth={2.5} aria-hidden="true" />
          Unclear
        </span>
        {canCycle ? (
          <button
            type="button"
            className={s.pause}
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
          >
            {paused ? (
              <Play size={14} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <Pause size={14} strokeWidth={2.5} aria-hidden="true" />
            )}
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
      </figcaption>
      <p key={i} className={s.cardWord}>
        &ldquo;{item.word}&rdquo;
      </p>
      <p className={s.cardLabel}>BriefReady asks</p>
      <p className={s.cardQ}>
        {/* The full question holds the card's height while it types. */}
        <span className={s.qGhost} aria-hidden="true">
          {item.question}
        </span>
        <span className={s.qLive}>
          {q}
          {typed !== null && typed < item.question.length ? (
            <span className={s.caret} aria-hidden="true" />
          ) : null}
        </span>
      </p>
      <p className={s.cardFoot}>
        <span>{item.source}</span>
        <span className={s.dots} aria-hidden="true">
          {items.map((_, n) => (
            <span key={n} data-on={n === i ? "" : undefined} />
          ))}
        </span>
      </p>
    </figure>
  );
}
