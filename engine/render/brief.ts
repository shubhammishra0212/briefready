/*
 * brief.ts — the summary line and the deliverables checklist.
 *
 * Both are assembled from fixed slots. A slot is either a clipping of the
 * client's exact words or a black bar ("not stated by client"). Nothing here
 * writes a new fact.
 */
import type { Item, Row, SummaryPart } from "../types";

/** "website for my saree shop · 5 pages · ready by ▇▇▇" */
export function buildSummary(items: Item[]): SummaryPart[] {
  const parts: SummaryPart[] = [];
  const slot = (decisionId: string) => {
    const it = items.find(
      (i) => i.decisionId === decisionId && i.label === "confirmed" && i.evidence,
    );
    if (it?.evidence) parts.push({ type: "clip", itemId: it.id, evidence: it.evidence });
    else parts.push({ type: "bar", decisionId });
  };
  slot("deliverable");
  parts.push({ type: "text", text: " · " });
  slot("quantity");
  parts.push({ type: "text", text: " · ready by " });
  slot("deadline");
  return parts;
}

const MAX_ROWS = 30;
const SINGULAR: Record<string, string> = {
  pages: "Page",
  screens: "Screen",
  products: "Product",
  videos: "Video",
  posts: "Post",
  concepts: "Concept",
  "logo concepts": "Concept",
  sections: "Section",
  languages: "Language",
  categories: "Category",
};

/**
 * Deliverables from Confirmed items only. A stated count becomes that many rows:
 * named ones are cited, the rest say "To be confirmed".
 */
export function buildChecklist(
  items: Item[],
  pageNames: { quote: string; evidence: Item["evidence"] }[],
): Row[] {
  const rows: Row[] = [];
  const confirmed = items.filter((i) => i.label === "confirmed" && i.provenance === "client");

  for (const d of confirmed.filter((i) => i.decisionId === "deliverable")) {
    rows.push({ id: `row-${d.id}`, text: d.evidence?.quote ?? "", evidence: d.evidence });
  }

  const q = confirmed.find((i) => i.decisionId === "quantity");
  if (q) {
    const n = q.count ?? pageNames.length;
    const word = SINGULAR[q.noun ?? ""] ?? "Item";
    if (n > 0 && n <= MAX_ROWS) {
      for (let i = 0; i < n; i++) {
        const named = pageNames[i];
        rows.push(
          named
            ? {
                id: `row-q-${i}`,
                text: `${word} ${i + 1}: ${named.quote}`,
                evidence: named.evidence,
              }
            : {
                id: `row-q-${i}`,
                text: `${word} ${i + 1}: name to be confirmed`,
                evidence: q.evidence,
                pending: true,
              },
        );
      }
    } else {
      rows.push({ id: `row-q`, text: q.evidence?.quote ?? "", evidence: q.evidence });
    }
  }

  for (const f of confirmed.filter((i) => i.decisionId === "features")) {
    rows.push({
      id: `row-${f.id}`,
      text: f.title ?? f.evidence?.quote ?? "",
      evidence: f.evidence,
    });
  }
  for (const id of ["duration", "content", "done", "deadline"]) {
    const it = confirmed.find((i) => i.decisionId === id);
    if (!it?.evidence) continue;
    const prefix =
      id === "deadline"
        ? "Ready by: "
        : id === "content"
          ? `${it.value}: `
          : id === "duration"
            ? "Length: "
            : "Hand over: ";
    rows.push({ id: `row-${it.id}`, text: `${prefix}${it.evidence.quote}`, evidence: it.evidence });
  }
  return rows;
}
