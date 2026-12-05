/*
 * clauses.ts — split a message into clauses.
 *
 * Splits only on sentence punctuation, new lines, semicolons and ", but" / "lekin".
 * It deliberately does NOT split on every comma: "a website, 5 pages, by Friday"
 * stays one clause so nearby cues ("by", "budget") still apply.
 */
import type { Span } from "../types";

const SPLIT = /[.!?।]+(?=\s|$)|\n+|;|,?\s+(?:but|lekin|however|though)\s+/giu;

export type Clause = Span & { text: string };

export function clauses(original: string): Clause[] {
  const out: Clause[] = [];
  let last = 0;
  SPLIT.lastIndex = 0;
  let m: RegExpExecArray | null;
  const push = (start: number, end: number) => {
    // trim whitespace inside the range
    while (start < end && /\s/u.test(original[start])) start++;
    while (end > start && /\s/u.test(original[end - 1])) end--;
    if (end > start) out.push({ start, end, text: original.slice(start, end) });
  };
  while ((m = SPLIT.exec(original)) !== null) {
    // keep the full stop with its clause, start the next one after the separator
    const sepEnd = m.index + m[0].length;
    const keepPunct = /^[.!?।]+$/u.test(m[0]);
    push(last, keepPunct ? sepEnd : m.index);
    last = sepEnd;
    if (m[0].length === 0) SPLIT.lastIndex++;
  }
  push(last, original.length);
  return out;
}

/** The clause containing an offset (or the nearest one before it). */
export function clauseAt(cl: Clause[], offset: number): Clause | undefined {
  let best: Clause | undefined;
  for (const c of cl) {
    if (c.start <= offset && offset < c.end) return c;
    if (c.start <= offset) best = c;
  }
  return best;
}
