"use client";
/* The four marks as large specimens. Each tile swings up from the table into place, then its
   mark does what it means: the outline is cut, the bar is laid down, the word goes soft,
   the handwriting is written. */
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Bar, Chip } from "./ReviewCard";
import { seg, useLive } from "./useLive";
import s from "./v5.module.css";
import t from "./sections.module.css";

const TILES = [
  {
    name: "A clipping",
    body: "The client said it. Code found these exact words in their message, character by character.",
  },
  {
    name: "A black bar",
    body: "Nobody said it yet. It stays black until the client answers.",
  },
  {
    name: "A blurred word",
    body: "Vague, like “modern” or “jaldi”. It sharpens when you point at it, and it becomes a question.",
  },
  {
    name: "Handwriting",
    body: "You wrote it. It is copied as “proposed, please confirm”, so it can never pass as the client’s.",
  },
];

export function MarkTiles() {
  return (
    <section className={s.section} aria-labelledby="v5-marks">
      <div className={s.wrap}>
        <div className={s.secHead}>
          <h2 id="v5-marks" className={`${s.h2} grad-type`}>
            Four marks. You already know how to <em>read</em> them.
          </h2>
          <p className={s.lede}>
            The whole review is drawn with these. Each one says what it means in words too, so
            nothing depends on colour.
          </p>
        </div>
        <ul className={t.tiles}>
          {TILES.map((tile, i) => (
            <Tile key={tile.name} i={i} {...tile} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tile({ i, name, body }: { i: number; name: string; body: string }) {
  const live = useLive();
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", i % 2 ? "start 0.42" : "start 0.5"],
  });
  const rotateX = useTransform(p, (v) => (1 - seg(v, 0, 0.75)) ** 2 * 62);
  const y = useTransform(p, (v) => (1 - seg(v, 0, 0.75)) * 70);
  const act = useTransform(p, (v) => seg(v, 0.62, 1));
  const rule = useTransform(p, (v) => seg(v, 0.5, 0.9));
  return (
    <motion.li
      ref={ref}
      className={t.tile}
      style={
        live ? { rotateX, y, transformPerspective: 1100, transformOrigin: "50% 100%" } : undefined
      }
    >
      <div className={t.specimen}>
        <Specimen i={i} act={act} live={live} />
      </div>
      <motion.span
        aria-hidden="true"
        className={t.tileRule}
        style={live ? { scaleX: rule } : undefined}
      />
      <h3 className={t.tileName}>{name}</h3>
      <p className={t.tileBody}>{body}</p>
    </motion.li>
  );
}

function Specimen({ i, act, live }: { i: number; act: MotionValue<number>; live: boolean }) {
  const cut = useTransform(act, (v) => 1 - v);
  const lift = useTransform(act, (v) => -v * 8);
  const wipe = useTransform(act, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const blur = useTransform(act, (v) => `blur(${(v * 2.6).toFixed(2)}px)`);
  const under = useTransform(act, (v) => v);
  if (i === 0)
    return (
      <span className={t.clipStage}>
        <svg
          className={t.cutLine}
          aria-hidden="true"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <motion.rect
            x="1"
            y="1"
            width="98"
            height="98"
            rx="3"
            pathLength={1}
            vectorEffect="non-scaling-stroke"
            style={live ? { strokeDashoffset: cut } : { strokeDashoffset: 0 }}
          />
        </svg>
        <motion.span className={t.clipLift} style={live ? { x: lift, y: lift } : undefined}>
          <Chip text="5 pages" big />
        </motion.span>
      </span>
    );
  if (i === 1)
    return (
      <span className={t.barStage}>
        <span className={t.barUnder} aria-hidden="true">
          Budget
        </span>
        <motion.span style={live ? { clipPath: wipe } : undefined} className={t.barWipe}>
          <Bar big />
        </motion.span>
      </span>
    );
  if (i === 2)
    return (
      <span className={t.vagueStage}>
        <motion.span
          className={t.vagueWord}
          style={live ? { filter: blur } : { filter: "blur(2.6px)" }}
        >
          modern
        </motion.span>
        <motion.span
          aria-hidden="true"
          className={t.vagueUnder}
          style={live ? { scaleX: under } : undefined}
        />
        <span className="sr-only">(a vague word, shown blurred)</span>
      </span>
    );
  return (
    <span className={t.handStage}>
      <motion.span
        className={`${s.hand} ${t.handWord}`}
        style={live ? { clipPath: wipe } : undefined}
      >
        <span className="sr-only">You wrote: </span>₹20,000
      </motion.span>
      <span className={t.handTag}>Your proposal, not from the client</span>
    </span>
  );
}
