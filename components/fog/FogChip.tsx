"use client";
/*
 * One vague phrase in the sky. Hover, focus or tap it and it comes into focus
 * and shows the question BriefReady's rules write for it.
 */
import { useId, useState } from "react";
import s from "./sky.module.css";

export function FogChip({
  before,
  vague,
  after,
  ask,
}: {
  before: string;
  vague: string;
  after: string;
  ask: string | null;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className={s.chipWrap}>
      <button
        type="button"
        className={s.chip}
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
      >
        {before}
        <span className={s.vagueBit}>{vague}</span>
        {after}
      </button>
      <span id={id} role="tooltip" className={s.bubble} data-open={open ? "" : undefined}>
        {ask ? (
          <>
            <span className={s.bubbleLabel}>BriefReady asks</span>
            {ask}
          </>
        ) : (
          <span className={s.bubbleLabel}>BriefReady marks this Unclear</span>
        )}
      </span>
    </span>
  );
}
