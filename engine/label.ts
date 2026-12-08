/*
 * label.ts — the ONLY place a label is set.
 *
 *   Confirmed  the client stated it plainly, and code found and verified the words
 *   Unclear    the client touched on it, but vaguely ("modern", "jaldi", "5-6 pages")
 *   Missing    the client didn't mention it → shown as a black bar, becomes a question
 *
 * Input is evidence that verify.ts has already accepted. AI output never reaches
 * this function as a label: at most it adds verified quotes, like any rule.
 */
import core from "@/data/decisions/core.json";
import { stillHolds } from "./verify";
import type { Evidence, Hit, Item, Label } from "./types";

export type CoreDecision = {
  id: string;
  kind: "ask" | "quote";
  group: Item["group"];
  title: string;
  rank?: number;
  missing?: string;
  unclear?: string;
  reminder?: string;
};

export const DECISIONS = core.decisions as CoreDecision[];
export const ASK = DECISIONS.filter((d) => d.kind === "ask");

/** Decisions where every mention is its own line (each feature, each deliverable). */
const MULTI = new Set(["deliverable", "features"]);

function evidenceOf(original: string, h: Hit): Evidence {
  const ev: Evidence = {
    span: h.span,
    quote: original.slice(h.span.start, h.span.end),
    source: h.rule.startsWith("ai:") ? "ai" : "rules",
    verified: true,
  };
  if (!stillHolds(original, ev)) throw new Error(`unverified evidence from rule ${h.rule}`);
  return ev;
}

function itemFrom(original: string, h: Hit, label: Label, id: string): Item {
  return {
    id,
    decisionId: h.decisionId,
    group: h.group,
    label,
    evidence: evidenceOf(original, h),
    value: h.value,
    normalised: h.normalised,
    why: h.why,
    provenance: "client",
    title: h.title,
    count: h.count,
    noun: h.noun,
    careful: h.careful,
  };
}

/** "Client asked you" lines: never in the brief, never Confirmed. */
export function askedItems(original: string, asked: Hit[]): Item[] {
  return asked.map((h, i) => ({
    ...itemFrom(original, h, "unclear", `asked-${i + 1}`),
    title: h.title ?? original.slice(h.span.start, h.span.end),
  }));
}

export function labelItems(original: string, hits: Hit[]): Item[] {
  const items: Item[] = [];
  let n = 0;
  const nextId = (d: string) => `${d}-${++n}`;

  for (const d of ASK) {
    const mine = hits.filter((h) => h.decisionId === d.id);
    const definite = mine.filter((h) => h.strength === "definite");
    const hedged = mine.filter(isHedged);
    const vague = mine.filter((h) => h.strength === "vague" && !isHedged(h));

    if (MULTI.has(d.id) && definite.length + hedged.length > 0) {
      // each thing they named is its own line; hedged ones stay, marked Unclear
      for (const h of [...definite, ...hedged].sort((a, b) => a.span.start - b.span.start))
        items.push(hedgedOr(original, h, nextId(d.id)));
    } else if (definite.length > 0) {
      items.push(itemFrom(original, pickBest(definite), "confirmed", nextId(d.id)));
    } else if (hedged.length > 0) {
      // "maybe by Friday" is an unclear date: the usual Unclear question fits
      items.push(itemFrom(original, hedged[0], "unclear", nextId(d.id)));
    } else if (vague.length > 0) {
      const h = vague[0];
      const others = vague.slice(1).map((v) => `"${original.slice(v.span.start, v.span.end)}"`);
      const item = itemFrom(original, h, "unclear", nextId(d.id));
      if (others.length > 0) item.why += ` The client also wrote ${others.join(", ")}.`;
      items.push(item);
    } else {
      items.push({
        id: nextId(d.id),
        decisionId: d.id,
        group: d.group,
        label: "missing",
        why: "Missing because the client didn't mention it.",
        provenance: "client",
      });
    }
  }

  // things the client stated that aren't core decisions: lengths, platforms, links, own labels
  const coreIds = new Set(DECISIONS.map((d) => d.id));
  for (const h of hits) {
    if (coreIds.has(h.decisionId) || (h.strength !== "definite" && !isHedged(h))) continue;
    items.push(hedgedOr(original, h, nextId(h.decisionId)));
  }
  // stated quote-decisions (e.g. "2 revisions") are kept, but as reminders, not questions
  for (const d of DECISIONS.filter((x) => x.kind === "quote")) {
    const h = hits.find((x) => x.decisionId === d.id && x.strength === "definite");
    if (h) items.push(itemFrom(original, h, "confirmed", nextId(d.id)));
  }
  return items;
}

/** Said with a hedge, a condition, or by pointing at an earlier chat: never Confirmed. */
const isHedged = (h: Hit) =>
  h.rule.startsWith("hedge:") || (h.careful !== undefined && h.careful !== "stated");

/** Confirmed, unless the client hedged it ("maybe a blog"). */
function hedgedOr(original: string, h: Hit, id: string): Item {
  if (!isHedged(h)) return itemFrom(original, h, "confirmed", id);
  return { ...itemFrom(original, h, "unclear", id), hedged: true };
}

/** Prefer a hit that carries a number or a parsed value, then the earliest. */
function pickBest(hs: Hit[]): Hit {
  return [...hs].sort((a, b) => {
    const score = (h: Hit) => (h.count !== undefined ? 2 : 0) + (h.normalised ? 1 : 0);
    return score(b) - score(a) || a.span.start - b.span.start;
  })[0];
}
