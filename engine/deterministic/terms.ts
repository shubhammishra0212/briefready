/*
 * terms.ts — two short sentence shapes the other rules miss:
 *
 *  - payment terms: "50% advance", "full payment upfront", "payment after delivery"
 *  - a stated look: "Tone should be calm, not salesy", "theme is royal blue"
 *
 * A look made only of vague words ("style should be modern") is left to the
 * vague-word rules, so it stays Unclear.
 */
import lexicon from "@/data/lexicon.json";
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { B, E, rx, scan } from "./scan";

const PAYMENT = rx(
  `${B}(?:\\d{1,3}\\s*%\\s*(?:advance|upfront|up front|in advance|before (?:we )?start(?:ing)?|on (?:signing|start|delivery|completion)|after (?:delivery|completion))|(?:full|complete|advance|upfront)\\s+payment|payment\\s+(?:in advance|upfront|up front|after delivery|on delivery|after completion|on completion|in (?:two|2|three|3) (?:parts|installments|instalments)|per milestone|50-50))${E}`,
);

const STYLE = rx(
  `${B}(?:tone|look|feel|vibe|theme|colou?r scheme|colou?rs?|fonts?|style)\\s+(?:should be|must be|has to be|needs to be|will be|is|are)\\s+([^.\\n!?]{2,60})`,
);

const VAGUE_STYLE = new RegExp(
  `^(?:${[...lexicon.groups.style.terms]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})$`,
  "iu",
);

/** True when every part of the value is a vague style word ("modern and clean"). */
function onlyVague(value: string): boolean {
  const parts = value
    .split(/\s*(?:,|\band\b|\bor\b|&|\/)\s*/iu)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 && parts.every((p) => VAGUE_STYLE.test(p));
}

export function findTerms(original: string, c: Canon): Hit[] {
  const hits: Hit[] = [];
  for (const m of scan(c, PAYMENT)) {
    const quote = original.slice(m.span.start, m.span.end);
    hits.push({
      decisionId: "payment",
      group: "other",
      span: m.span,
      strength: "definite",
      rule: "terms:payment",
      why: `Confirmed because the client wrote "${quote}".`,
      value: quote,
      title: "Payment terms",
    });
  }
  for (const m of scan(c, STYLE)) {
    const value = (m.groups[0] ?? "").trim();
    if (!value || onlyVague(value)) continue;
    const span = { start: m.span.start, end: m.span.end };
    // keep the clipping tidy: no trailing spaces or commas
    const raw = original.slice(span.start, span.end);
    span.end = span.start + raw.replace(/[\s,;]+$/u, "").length;
    const quote = original.slice(span.start, span.end);
    hits.push({
      decisionId: "style",
      group: "what",
      span,
      strength: "definite",
      rule: "terms:style",
      why: `Confirmed because the client wrote "${quote}".`,
      value: quote,
    });
  }
  return hits;
}
