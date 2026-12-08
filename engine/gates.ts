/*
 * gates.ts — "Because you wrote…": decisions the client's own words open up.
 *
 * "Want to sell online" means someone has to decide how customers pay. Rather
 * than ask about gateways, shipping and refunds up front, one question is asked
 * first, quoting the words that raised it. Its dependents only open on Yes.
 *
 * A rule fires only on words the client stated plainly: never inside something
 * they asked about, hedged, made conditional, said no to, or pointed back to an
 * earlier chat. Rules live in data/rules.json.
 */
import data from "@/data/rules.json";
import type { Canon } from "./canon";
import { B, E, overlaps, rx, scan } from "./deterministic/scan";
import type { DeliverableKind, Evidence, Gate, Span } from "./types";

export type GateRule = {
  id: string;
  pack: string;
  title: string;
  kinds?: DeliverableKind[];
  trigger: string;
  unless?: string;
  question: string;
  dependents: { id: string; title: string; question: string }[];
};

export const RULES = data.rules as GateRule[];
export const PACKS = data.packs as Record<string, string>;

/** Rank of a gate question: after what, how many and when; before features and budget. */
export const GATE_RANK = 4.5;

const compiled = RULES.map((r) => ({
  rule: r,
  trigger: rx(`${B}(?:${r.trigger})${E}`),
  unless: r.unless ? new RegExp(r.unless, "u") : undefined,
}));

export function findGates(
  original: string,
  c: Canon,
  kind: DeliverableKind | null,
  /** Spans said carefully (asked, maybe, only if, not wanted, earlier chat). */
  careful: Span[],
): Gate[] {
  const gates: Gate[] = [];
  compiled.forEach(({ rule, trigger, unless }, i) => {
    if (rule.kinds && (!kind || !rule.kinds.includes(kind))) return;
    if (unless?.test(c.text)) return;
    const m = scan(c, trigger).find((x) => !careful.some((s) => overlaps(s, x.span)));
    if (!m) return;
    const quote = original.slice(m.span.start, m.span.end);
    const ev: Evidence = { span: m.span, quote, source: "rules", verified: true };
    gates.push({
      id: rule.id,
      title: rule.title,
      trigger: ev,
      question: {
        id: `q-gate-${rule.id}`,
        decisionId: `gate:${rule.id}`,
        text: rule.question.replace("{quote}", quote),
        rank: GATE_RANK + i / 100,
        anchor: m.span.end,
        quotes: ev,
        why: `Asked because you wrote "${quote}".`,
      },
      dependents: rule.dependents,
    });
  });
  return gates;
}
