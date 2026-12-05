/*
 * vague.ts — find vague words from data/lexicon.json.
 *
 * Each hit blurs in the client's message and, unless the client also stated the
 * same thing plainly, makes its decision Unclear. Longer phrases win over the
 * words inside them ("as soon as possible" beats "soon").
 */
import lexicon from "@/data/lexicon.json";
import type { Canon } from "../canon";
import type { Hit, VagueFlag } from "../types";
import { overlaps, phrases, rx, scan } from "./scan";

type LexGroup = { why: string; terms: string[] };
const GROUPS = lexicon.groups as Record<string, LexGroup>;

const GROUP_OF: Record<string, Hit["group"]> = {
  style: "what",
  deadline: "timeline",
  quantity: "items",
  budget: "budget",
  features: "features",
};

const PATTERNS = Object.entries(GROUPS).map(([decisionId, g]) => ({
  decisionId,
  why: g.why,
  re: rx(phrases(g.terms)),
}));

export function findVague(original: string, c: Canon): { flags: VagueFlag[]; hits: Hit[] } {
  const all: VagueFlag[] = [];
  for (const p of PATTERNS) {
    for (const m of scan(c, p.re)) {
      const term = original.slice(m.span.start, m.span.end);
      all.push({
        span: m.span,
        term,
        decisionId: p.decisionId,
        why: p.why.replace("{term}", term),
      });
    }
  }
  // keep the longest of any overlapping matches
  all.sort(
    (a, b) =>
      b.span.end - b.span.start - (a.span.end - a.span.start) || a.span.start - b.span.start,
  );
  const flags: VagueFlag[] = [];
  for (const f of all) if (!flags.some((k) => overlaps(k.span, f.span))) flags.push(f);
  flags.sort((a, b) => a.span.start - b.span.start);

  const hits: Hit[] = flags.map((f) => ({
    decisionId: f.decisionId,
    group: GROUP_OF[f.decisionId] ?? "other",
    span: f.span,
    strength: "vague",
    rule: `vague:${f.decisionId}`,
    why: f.why,
    value: f.term,
  }));
  return { flags, hits };
}
