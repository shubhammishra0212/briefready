/*
 * hedge.ts — "Maybe a blog" is not a request for a blog.
 *
 * When a hedge word ("maybe", "if possible", "shayad") comes just before
 * something the client named, in the same clause, that thing is turned from
 * definite into vague: it becomes Unclear, quoted from the hedge to the end of
 * the thing named, and gets its own question. Nothing is dropped.
 *
 * A hedge can also come just after it: "Payment gateway if possible",
 * "Bookings would be nice", "Payment shayad baad mein".
 */
import type { Canon } from "../canon";
import type { Hit, VagueFlag } from "../types";
import { clauseAt, type Clause } from "./clauses";
import { phrases, rx, scan } from "./scan";

export const HEDGES = [
  "maybe",
  "may be",
  "perhaps",
  "possibly",
  "if possible",
  "optional",
  "optionally",
  "might",
  "not sure",
  "shayad",
  "shaayad",
  "ho sake to",
  "ho sake toh",
  "agar ho sake",
  "शायद",
] as const;

const HEDGE_RE = rx(phrases(HEDGES));

/** Hedges that read naturally after the thing they hedge. */
export const TRAILING = [
  "if possible",
  "if you can",
  "would be nice",
  "would be good",
  "nice to have",
  "good to have",
  "not sure yet",
  "not sure",
  "optional",
  "shayad",
  "shaayad",
  "ho sake to",
  "ho sake toh",
  "baad mein",
  "later maybe",
] as const;
const TRAILING_RE = rx(phrases(TRAILING));
/** At most this many words between the thing and a hedge after it. */
const MAX_TRAIL_WORDS = 2;
/** At most this many words between the hedge and the thing it hedges. */
const MAX_GAP_WORDS = 3;

export function applyHedges(
  original: string,
  c: Canon,
  cl: Clause[],
  definite: Hit[],
): { hits: Hit[]; flags: VagueFlag[] } {
  const hedges = scan(c, HEDGE_RE);
  const trailing = scan(c, TRAILING_RE);
  if (hedges.length === 0 && trailing.length === 0) return { hits: definite, flags: [] };
  const flags: VagueFlag[] = [];
  const hits = definite.map((h) => {
    const clause = clauseAt(cl, h.span.start);
    const hedge = hedges.find((m) => {
      if (m.span.end > h.span.start) return false;
      if (!clause || m.span.start < clause.start) return false;
      const gap = original.slice(m.span.end, h.span.start);
      const words = gap.match(/[\p{L}\p{N}]+/gu) ?? [];
      return words.length <= MAX_GAP_WORDS && !/[,;:]/.test(gap);
    });
    const after = hedge
      ? undefined
      : trailing.find((m) => {
          if (m.span.start < h.span.end) return false;
          if (!clause || m.span.end > clause.end) return false;
          // "shayad" before another thing hedges that thing, not this one
          if (
            definite.some(
              (o) => o !== h && o.span.start >= m.span.end && o.span.start - m.span.end < 20,
            )
          )
            return false;
          const gap = original.slice(h.span.end, m.span.start);
          const words = gap.match(/[\p{L}\p{N}]+/gu) ?? [];
          return words.length <= MAX_TRAIL_WORDS && !/[,;:?]/.test(gap);
        });
    if (!hedge && !after) return h;
    const span = hedge
      ? { start: hedge.span.start, end: h.span.end }
      : { start: h.span.start, end: after!.span.end };
    const cue = (hedge ?? after)!;
    const term = original.slice(cue.span.start, cue.span.end);
    const why = `Marked Unclear because the client wrote "${term}", so it may not be wanted.`;
    flags.push({ span, term, decisionId: h.decisionId, why });
    return {
      ...h,
      span,
      strength: "vague" as const,
      rule: `hedge:${h.rule}`,
      why,
      careful: "maybe" as const,
    };
  });
  return { hits, flags };
}
