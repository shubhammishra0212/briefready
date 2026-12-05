/*
 * hedge.ts — "Maybe a blog" is not a request for a blog.
 *
 * When a hedge word ("maybe", "if possible", "shayad") comes just before
 * something the client named, in the same clause, that thing is turned from
 * definite into vague: it becomes Unclear, quoted from the hedge to the end of
 * the thing named, and gets its own question. Nothing is dropped.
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
/** At most this many words between the hedge and the thing it hedges. */
const MAX_GAP_WORDS = 3;

export function applyHedges(
  original: string,
  c: Canon,
  cl: Clause[],
  definite: Hit[],
): { hits: Hit[]; flags: VagueFlag[] } {
  const hedges = scan(c, HEDGE_RE);
  if (hedges.length === 0) return { hits: definite, flags: [] };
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
    if (!hedge) return h;
    const span = { start: hedge.span.start, end: h.span.end };
    const term = original.slice(hedge.span.start, hedge.span.end);
    const why = `Marked Unclear because the client wrote "${term}" before it, so it may not be wanted.`;
    flags.push({ span, term, decisionId: h.decisionId, why });
    return { ...h, span, strength: "vague" as const, rule: `hedge:${h.rule}`, why };
  });
  return { hits, flags };
}
