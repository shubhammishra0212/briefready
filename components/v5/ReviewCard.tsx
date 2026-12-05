"use client";
/*
 * The example review as four stacked plates. Every plate renders the same layout, with only
 * its own parts visible, so when the plates sit together they read as one finished card,
 * and when they separate each one carries exactly its own layer.
 *   1 The message as sent   2 The marks (film)   3 The brief   4 The questions
 */
import { Check, Scissors, Square, Waves } from "lucide-react";
import { motion, type MotionStyle } from "motion/react";
import type { Ref } from "react";
import type { DemoData, DemoRow } from "@/components/home/demoData";
import type { Label } from "@/engine/types";
import s from "./v5.module.css";

export const LAYERS = [
  {
    title: "The message, as sent",
    body: "Exactly what the client wrote, emoji and all. It is never rewritten.",
  },
  {
    title: "The marks",
    body: "Dashed outlines show the client’s own words. Vague words are blurred. A black bar fills what nobody said.",
  },
  {
    title: "The brief",
    body: "Each row is a quote from the message with a label: Confirmed, Unclear or Missing. Code decides the label, not AI.",
  },
  {
    title: "The questions",
    body: "Every gap becomes a plain question to send, the most important first.",
  },
] as const;

const BADGE: Record<Label, { word: string; icon: React.ReactNode; cls: string }> = {
  confirmed: { word: "Confirmed", icon: <Check size={15} strokeWidth={2.75} />, cls: s.ok },
  unclear: { word: "Unclear", icon: <Waves size={15} strokeWidth={2.5} />, cls: s.warn },
  missing: {
    word: "Missing",
    icon: <Square size={12} fill="currentColor" strokeWidth={2} />,
    cls: s.miss,
  },
};

export function Badge({ label }: { label: Label }) {
  const b = BADGE[label];
  return (
    <span className={`${s.badge} ${b.cls}`}>
      <span aria-hidden="true" className={s.badgeIcon}>
        {b.icon}
      </span>
      {b.word}
    </span>
  );
}

export function Chip({ text, big = false }: { text: string; big?: boolean }) {
  return (
    <span className={`${s.chip} ${big ? s.chipBig : ""}`}>
      <Scissors size={big ? 22 : 13} aria-hidden="true" className={s.chipIcon} />
      <span className="sr-only">Client said: </span>
      <span>{text}</span>
    </span>
  );
}

export function Bar({ big = false }: { big?: boolean }) {
  return (
    <span className={`${s.bar} ${big ? s.barBig : ""}`}>
      <span aria-hidden="true">not stated by client</span>
      <span className="sr-only">Not stated by client. To be confirmed.</span>
    </span>
  );
}

type Layer = 0 | 1 | 2 | 3;
const QUESTIONS_SHOWN = 3;

function segments(text: string, marks: DemoData["marks"]) {
  const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort(
    (a, b) => a - b,
  );
  return cuts.slice(0, -1).map((start, n) => {
    const end = cuts[n + 1];
    const m = marks.find((k) => k.start <= start && end <= k.end);
    return { start, text: text.slice(start, end), kind: m?.kind };
  });
}

function Row({ row, layer }: { row: DemoRow; layer: Layer }) {
  const mine = layer === 2;
  return (
    <li className={`${s.row} ${mine ? "" : s.ghost}`}>
      <span className={s.rowTitle}>{row.title}</span>
      <span className={s.rowVal}>
        {row.quote ? (
          <span className={s.rowQuote}>
            <Chip text={row.quote} />
            {row.normalised ? (
              <span className={s.rowNorm}>
                <span className="sr-only">Read as </span>
                {row.normalised}
              </span>
            ) : null}
          </span>
        ) : (
          <span className={layer === 1 ? s.show : layer === 2 ? s.ghost : undefined}>
            <Bar />
          </span>
        )}
      </span>
      <Badge label={row.label} />
    </li>
  );
}

/** One plate. `anchor` is the point its callout line starts from. */
function Plate({
  data,
  layer,
  anchor,
}: {
  data: DemoData;
  layer: Layer;
  anchor?: Ref<HTMLSpanElement>;
}) {
  const segs = segments(data.message, data.marks);
  const extra = data.questions.length - QUESTIONS_SHOWN;
  const region = (owner: Layer) =>
    `${s.region} ${layer === owner && layer > 0 ? s.backing : ""} ${owner === 1 && layer === 1 ? s.film : ""}`;
  const tag = (owner: Layer) =>
    layer === owner ? (
      <span className={`${s.tag} ${s.show}`} aria-hidden="true">
        {owner + 1}
      </span>
    ) : null;
  const pin = (owner: Layer, side: "l" | "r") =>
    layer === owner ? (
      <span
        ref={anchor}
        className={`${s.anchor} ${side === "l" ? s.anchorL : s.anchorR}`}
        aria-hidden="true"
      />
    ) : null;

  return (
    <>
      <div className={`${s.cHead} ${layer === 0 ? "" : s.ghost}`}>
        <span>Example, written by us</span>
        <span>Got it 1 Dec 2026</span>
      </div>

      <div className={region(layer === 1 ? 1 : 0)}>
        {tag(0)}
        {tag(1)}
        {pin(0, "l")}
        {pin(1, "r")}
        <p className={`${s.cMsg} ${layer === 0 ? "" : s.ghost}`}>
          {layer === 0 ? (
            <>
              <span className="sr-only">The client&rsquo;s message: </span>
              {data.message}
            </>
          ) : (
            segs.map((g) =>
              layer === 1 && g.kind === "clip" ? (
                <span key={g.start} className={`${s.show} ${s.clipLine}`}>
                  {g.text}
                </span>
              ) : layer === 1 && g.kind === "vague" ? (
                <span key={g.start} className={`${s.show} ${s.vagueOuter}`}>
                  <span className={s.vagueInner}>{g.text}</span>
                </span>
              ) : (
                <span key={g.start}>{g.text}</span>
              ),
            )
          )}
        </p>
      </div>

      <div className={region(2)}>
        {tag(2)}
        {pin(2, "r")}
        <p className={`${s.cLabel} ${layer === 2 ? "" : s.ghost}`}>The brief</p>
        <ul className={s.rows}>
          {data.rows.map((r) => (
            <Row key={r.title} row={r} layer={layer} />
          ))}
        </ul>
      </div>

      <div className={region(3)}>
        {tag(3)}
        {pin(3, "l")}
        <div className={layer === 3 ? "" : s.ghost}>
          <p className={s.cLabel}>Ask the client, most important first</p>
          <ol className={s.qs}>
            {data.questions.slice(0, QUESTIONS_SHOWN).map((q, i) => (
              <li key={q}>
                <span className={s.qn} aria-hidden="true">
                  {i + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
          {extra > 0 ? <p className={s.qMore}>+ {extra} more in the full review</p> : null}
        </div>
      </div>
    </>
  );
}

/*
 * Stacking order, bottom to top. The plates whose content sits highest on the card are lifted
 * highest, so in the exploded view no layer lands on top of another one's words.
 * Narration order stays 1 message, 2 marks, 3 brief, 4 questions.
 */
const STACK = [3, 2, 0, 1] as const;
const BASE = 3;
export const LIFT: Record<number, number> = { 3: 0, 2: 1, 0: 2, 1: 3 };

export type CardStyles = {
  root?: MotionStyle;
  layers?: MotionStyle[];
  /** Style for each plate's contents (not the plate itself), e.g. to dim it. */
  inner?: MotionStyle[];
};

/** The four plates, stacked in 3D. Styles may be plain numbers (static) or motion values (live). */
export function ReviewCard({
  data,
  styles = {},
  anchors,
  className = "",
}: {
  data: DemoData;
  styles?: CardStyles;
  anchors?: Ref<HTMLSpanElement>[];
  className?: string;
}) {
  return (
    <motion.div className={`${s.card} ${className}`} style={styles.root}>
      {STACK.map((l) => (
        <motion.div
          key={l}
          className={`${s.plate} ${l === BASE ? s.plateBase : s.plateUp}`}
          style={styles.layers?.[l]}
          aria-hidden={l === 1 ? true : undefined}
        >
          {l === BASE ? (
            <span className={s.posts} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : null}
          <motion.div style={styles.inner?.[l]}>
            <Plate data={data} layer={l} anchor={anchors?.[l]} />
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
}
