/* Small pieces of the Case File: stamps, typed lines, the marked-up message. */
import { Check, Square, Waves } from "lucide-react";
import { Fragment, type CSSProperties } from "react";
import type { Label } from "@/engine/types";
import type { Segment } from "./caseData";
import s from "./case.module.css";

type Vars = CSSProperties & Record<`--${string}`, string | number>;
export const v = (vars: Record<string, string | number>) => vars as Vars;

const STAMP: Record<Label, { word: string; icon: React.ReactNode }> = {
  confirmed: { word: "Confirmed", icon: <Check size={17} strokeWidth={2.75} aria-hidden="true" /> },
  unclear: { word: "Unclear", icon: <Waves size={17} strokeWidth={2.75} aria-hidden="true" /> },
  missing: {
    word: "Missing",
    icon: <Square size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />,
  },
};

/** A rubber stamp: always an icon plus the word, never colour alone. */
export function Stamp({
  label,
  i = 0,
  tilt = -3,
  className = "",
}: {
  label: Label;
  i?: number;
  tilt?: number;
  className?: string;
}) {
  const st = STAMP[label];
  return (
    <span
      className={`${s.stamp} ${className}`}
      data-k={label}
      style={v({ "--i": i, "--tilt": `${tilt}deg` })}
    >
      {st.icon}
      {st.word}
    </span>
  );
}

/** A line that types itself in. Screen readers get the plain sentence once. */
export function Typed({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(" ");
  const starts: number[] = [];
  let count = 0;
  for (const w of words) {
    starts.push(count);
    count += Array.from(w).length + 1;
  }
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={s.typed} style={v({ "--d": `${delay}ms` })}>
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className={s.word}>
              {Array.from(w).map((ch, ci) => (
                <span key={ci} className={s.ch} style={v({ "--c": starts[wi] + ci })}>
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
        <span className={s.caret} style={v({ "--c": count })} />
      </span>
    </>
  );
}

/**
 * The client's message with its marks. `clips` highlights the client's quoted
 * words with numbered footnote references; `vague` strikes the vague words.
 */
export function Marked({
  segments,
  clips = true,
  vague = false,
  refs = true,
  idPrefix,
}: {
  segments: Segment[];
  clips?: boolean;
  vague?: boolean;
  refs?: boolean;
  idPrefix?: string;
}) {
  let k = 0;
  return (
    <>
      {segments.map((seg, i) => {
        if (seg.kind === "clip" && clips) {
          const n = seg.n!;
          // Punctuation right after a quote tucks in against its footnote number.
          const tight = /^[.,;:!?)\]»”’]/.test(segments[i + 1]?.text ?? "");
          return (
            <Fragment key={i}>
              <mark className={s.hl} style={v({ "--i": n - 1 })}>
                {seg.text}
              </mark>
              {refs ? (
                <sup
                  className={tight ? `${s.fnref} ${s.fnTight}` : s.fnref}
                  style={v({ "--i": n - 1 })}
                >
                  {idPrefix ? (
                    <a href={`#${idPrefix}-fn-${n}`} id={`${idPrefix}-ref-${n}`}>
                      <span className="sr-only">footnote </span>
                      {n}
                    </a>
                  ) : (
                    <span aria-hidden="true">{n}</span>
                  )}
                </sup>
              ) : null}
            </Fragment>
          );
        }
        if (seg.kind === "vague" && vague) {
          return (
            <span key={i} className={s.strike} style={v({ "--i": k++ })}>
              {seg.text}
            </span>
          );
        }
        return <Fragment key={i}>{seg.text}</Fragment>;
      })}
    </>
  );
}

/** A margin note, marked with a red asterisk. */
export function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className={s.note}>
      <span className={s.noteMark} aria-hidden="true">
        *
      </span>
      <span>{children}</span>
    </p>
  );
}
