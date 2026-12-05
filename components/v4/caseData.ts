/*
 * Everything the Case File page shows about the example comes from the real
 * engine, run on the synthetic "saree shop" message (written by us, labelled
 * on the page). Computed on the server; only plain data reaches the browser.
 */
import { demoData } from "@/components/home/demoData";
import { analyse } from "@/engine/analyse";
import { DECISIONS } from "@/engine/label";
import type { Item } from "@/engine/types";

export const RECEIVED_ON = "2026-12-01";

const TITLE = new Map(DECISIONS.map((d) => [d.id, d.title]));
const titleOf = (i: Item) => i.title ?? TITLE.get(i.decisionId) ?? "Also mentioned";

/** 1-based position as a reader counts characters (an emoji is one character). */
const charAt = (text: string, index: number) => Array.from(text.slice(0, index)).length + 1;

export type Segment = { text: string; kind?: "clip" | "vague"; n?: number };
export type Citation = {
  n: number;
  title: string;
  quote: string;
  normalised?: string;
  from: number;
  to: number;
};
export type Vague = { quote: string; title: string; why: string };
export type Missing = { title: string; why: string };

export function caseData() {
  const demo = demoData();
  const { message, marks } = demo;
  const r = analyse(message, { receivedOn: RECEIVED_ON });

  // Cut the message into plain, clipped (numbered as footnotes) and vague segments.
  const segments: Segment[] = [];
  const citations: Citation[] = [];
  let at = 0;
  let n = 0;
  for (const m of marks) {
    if (m.start > at) segments.push({ text: message.slice(at, m.start) });
    const quote = message.slice(m.start, m.end);
    if (m.kind === "clip") {
      n += 1;
      const item = r.items.find(
        (i) => i.evidence && i.evidence.span.start === m.start && i.evidence.span.end === m.end,
      );
      citations.push({
        n,
        title: item ? titleOf(item) : "Also mentioned",
        quote,
        normalised: item?.normalised && item.normalised !== quote ? item.normalised : undefined,
        from: charAt(message, m.start),
        to: charAt(message, m.end) - 1,
      });
      segments.push({ text: quote, kind: "clip", n });
    } else {
      segments.push({ text: quote, kind: "vague" });
    }
    at = m.end;
  }
  if (at < message.length) segments.push({ text: message.slice(at) });

  const vague: Vague[] = marks
    .filter((m) => m.kind === "vague")
    .map((m) => {
      const quote = message.slice(m.start, m.end);
      const flag = r.vague.find((v) => v.span.start < m.end && m.start < v.span.end);
      const item = r.items.find(
        (i) =>
          i.label === "unclear" &&
          i.evidence &&
          i.evidence.span.start < m.end &&
          m.start < i.evidence.span.end,
      );
      return {
        quote,
        title: item ? titleOf(item) : flag ? (TITLE.get(flag.decisionId) ?? "Unclear") : "Unclear",
        why: flag?.why ?? item?.why ?? "",
      };
    });

  const missing: Missing[] = r.items
    .filter((i) => i.label === "missing")
    .map((i) => ({ title: titleOf(i), why: i.why }));

  return {
    message,
    length: Array.from(message).length,
    segments,
    citations,
    vague,
    missing,
    questions: demo.questions,
    reply: demo.reply,
    rows: demo.rows,
  };
}

export type CaseData = ReturnType<typeof caseData>;
