/*
 * labelled.ts — structured lines the client typed themselves:
 *   "Budget: 20k", "Pages - Home, About, Contact", "Colours: maroon and gold".
 *
 * The client's own label decides which decision the line answers. Lines with a
 * label we don't recognise are kept under "Other things they mentioned", with the
 * client's label as the title. Lines whose value is only vague words are left to
 * the vague-word rules.
 */
import type { Hit } from "../types";
import type { Clause } from "./clauses";

const LINE =
  /^[ \t]*(?:[-*•·]\s*|\d{1,2}[.)]\s*)?([\p{L}][\p{L}\p{N} /&'-]{1,28}?)\s*([:=–-])\s+(\S.*?)[\s.!?।]*$/u;

const MAP: [RegExp, Hit["decisionId"], Hit["group"]][] = [
  [/^(?:pages?|no\.? of pages|number of pages|total pages|screens?)$/i, "quantity", "items"],
  [/^(?:budget|price|cost|rate|amount|my budget)$/i, "budget", "budget"],
  [
    /^(?:deadline|timeline|due|due date|delivery|delivery date|launch|launch date|date|by|time)$/i,
    "deadline",
    "timeline",
  ],
  [
    /^(?:colou?rs?|style|theme|look|vibe|reference|references|refs?|inspiration|fonts?)$/i,
    "style",
    "what",
  ],
  [/^(?:features?|requirements?|must haves?|functions?|functionality)$/i, "features", "features"],
  [/^(?:content|photos?|images?|text|copy|material)$/i, "content", "content"],
  [/^(?:approver|approval|decision maker|final approval)$/i, "approver", "roles"],
  [/^(?:project|type|service|work|requirement|need|i need|we need)$/i, "deliverable", "what"],
];

const VAGUE_ONLY =
  /^(?:modern|clean|simple|premium|professional|nice|good|asap|urgent|soon|jaldi|quick|fast|tbd|na|n\/a|-|\?|not sure|any|anything)$/i;

/** Each clause (a line or a sentence) is checked on its own. */
export function findLabelled(original: string, cl: Clause[]): Hit[] {
  const hits: Hit[] = [];
  for (const clause of cl) {
    const m = LINE.exec(clause.text);
    if (!m) continue;
    const label = m[1].trim();
    const sep = m[2];
    const value = m[3];
    if (/^(?:https?|www)$/i.test(label)) continue;
    if (VAGUE_ONLY.test(value.trim())) continue;
    const start = clause.start + m[0].indexOf(m[1]);
    const valueAt = m[0].lastIndexOf(value);
    const span = { start, end: clause.start + valueAt + value.length };
    const quote = original.slice(span.start, span.end);
    const mapped = MAP.find(([re]) => re.test(label));
    // "Hi - need a site" is not a labelled line: a dash only counts for known labels
    if (!mapped && sep !== ":" && sep !== "=") continue;
    if (mapped) {
      const [, decisionId, group] = mapped;
      const n = decisionId === "quantity" ? /^\s*(\d{1,3})(?!\d)/.exec(value) : null;
      hits.push({
        decisionId,
        group,
        span,
        strength: "definite",
        rule: `labelled:${decisionId}`,
        why: `Confirmed because the client wrote "${quote}".`,
        value,
        count: n ? Number(n[1]) : undefined,
        noun: decisionId === "quantity" ? "pages" : undefined,
      });
    } else {
      hits.push({
        decisionId: "other",
        group: "other",
        span,
        strength: "definite",
        rule: "labelled:other",
        why: `The client wrote "${quote}".`,
        value,
        title: label,
      });
    }
  }
  return hits;
}
