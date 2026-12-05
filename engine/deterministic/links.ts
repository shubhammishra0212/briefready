/*
 * links.ts — links the client shared.
 *
 * A link next to "like", "similar", "reference", "jaisa"… is a style reference,
 * which answers the Style decision. Any other link is kept as "a link they shared".
 */
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { type Clause, clauseAt } from "./clauses";
import { rx, scan } from "./scan";

const URL_RE = rx(
  "(?<![\\p{L}\\p{N}@.])(?:https?://[^\\s<>\"']+|www\\.[^\\s<>\"']+|[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:com|in|co\\.in|org|net|io|co|store|shop|app|dev|me|info|biz)(?:/[^\\s<>\"']*)?)(?![\\p{L}\\p{N}])",
);
const REF_CUE =
  /(?<![\p{L}])(?:like|similar|reference|references|refs?|inspiration|inspired|example|examples|same as|jaisa|jaisi|jaise|jaise hi|style)(?![\p{L}])/iu;

export function findLinks(original: string, c: Canon, cl: Clause[]): Hit[] {
  const hits: Hit[] = [];
  for (const m of scan(c, URL_RE)) {
    const start = m.span.start;
    let end = m.span.end;
    while (end > start && /[.,!?)\]]/.test(original[end - 1])) end--;
    const quote = original.slice(start, end);
    const clause = clauseAt(cl, start);
    const isRef = clause ? REF_CUE.test(clause.text) : false;
    hits.push({
      decisionId: isRef ? "style" : "link",
      group: isRef ? "what" : "other",
      span: { start, end },
      strength: "definite",
      rule: isRef ? "link:reference" : "link",
      why: isRef
        ? `Confirmed because the client shared a reference: "${quote}".`
        : `The client shared a link: "${quote}".`,
      value: quote,
      title: isRef ? undefined : "A link they shared",
    });
  }
  return hits;
}
