/*
 * Everything the home page animates comes from the real engine, run on the
 * synthetic "saree shop" example (written by us, labelled on the page).
 * Computed on the server; only plain data goes to the browser.
 */
import { analyse } from "@/engine/analyse";
import { DECISIONS } from "@/engine/label";
import { replyInTheirWords } from "@/engine/render/reply";
import type { Item, Label } from "@/engine/types";
import { EXAMPLES } from "@/lib/examples";

const TITLE = new Map(DECISIONS.map((d) => [d.id, d.title]));
const titleOf = (i: Item) => i.title ?? TITLE.get(i.decisionId) ?? "Also mentioned";

export type DemoRow = { title: string; quote?: string; normalised?: string; label: Label };
export type DemoMark = { start: number; end: number; kind: "clip" | "vague" };
export type DemoData = {
  message: string;
  marks: DemoMark[];
  rows: DemoRow[];
  questions: string[];
  reply: { text: string; inserted: { start: number; end: number }[] };
  counts: { confirmed: number; unclear: number; missing: number };
};

export function demoData(): DemoData {
  const message = EXAMPLES.find((e) => e.label === "Saree shop, Hinglish")!.text;
  const r = analyse(message, { receivedOn: "2026-12-01" });
  const pick = (id: string, pred: (i: Item) => boolean = () => true) =>
    r.items.find((i) => i.decisionId === id && pred(i));
  const rows = [
    pick("deliverable"),
    pick("quantity"),
    pick("deadline"),
    pick("features", (i) => Boolean(i.hedged)),
    pick("style"),
    pick("budget"),
  ]
    .filter((i): i is Item => Boolean(i))
    .map((i) => ({
      title: titleOf(i),
      quote: i.evidence?.quote,
      normalised: i.normalised && i.normalised !== i.evidence?.quote ? i.normalised : undefined,
      label: i.label,
    }));
  const marks: DemoMark[] = [
    ...r.items
      .filter((i) => i.label === "confirmed" && i.evidence)
      .map((i) => ({ ...i.evidence!.span, kind: "clip" as const })),
    ...r.vague.map((v) => ({ ...v.span, kind: "vague" as const })),
  ].sort((a, b) => a.start - b.start);
  const reply = replyInTheirWords(
    message,
    r.questions.filter((q) => q.anchor !== undefined).slice(0, 2),
  );
  return {
    message,
    marks,
    rows,
    questions: r.questions.map((q) => q.text),
    reply: { text: reply.text, inserted: reply.inserted },
    counts: { confirmed: r.counts.confirmed, unclear: r.counts.unclear, missing: r.counts.missing },
  };
}
