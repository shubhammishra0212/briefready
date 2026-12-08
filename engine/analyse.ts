/*
 * analyse.ts — one entry point: analyse(text, options) → Review.
 *
 *   canon → rules → (optional AI candidates, each re-verified) → label → render
 *
 * Deterministic: the same text and options always give the same Review
 * (apart from meta.ms, the time it took).
 */
import { canon } from "./canon";
import { findGates } from "./gates";
import { runRules } from "./deterministic";
import { clauses } from "./deterministic/clauses";
import { aiSettled } from "./deterministic/settled";
import { ASK, DECISIONS, askedItems, labelItems } from "./label";
import { buildChecklist, buildSummary } from "./render/brief";
import { buildQuestions } from "./render/questions";
import type { Group, Hit, Review } from "./types";
import { verifyQuote } from "./verify";

export const MAX_CHARS = 8000;

export type AiCandidate = { decisionId: string; group: Group; quote: string; value: string | null };

export type AnalyseOptions = {
  /** The date the client's message was received (ISO yyyy-mm-dd). */
  receivedOn?: string;
  aiCandidates?: AiCandidate[];
  fallbackReason?: string;
};

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

export function analyse(text: string, opts: AnalyseOptions = {}): Review {
  const t0 = now();
  const original = text;
  const c = canon(original);
  const receivedOn = opts.receivedOn ? new Date(`${opts.receivedOn}T12:00:00Z`) : undefined;
  const rules = runRules(original, c, { receivedOn });
  const hits: Hit[] = [...rules.hits];

  // AI candidates are only ever extra quotes. Each one must pass verify.ts;
  // the label is still decided below by code. The group comes from our own
  // decision list, never from the model, and a quote only counts as stated
  // when its words settle it (settled.ts); otherwise it is Unclear.
  let aiBlocked = 0;
  let aiAccepted = 0;
  const byId = new Map(DECISIONS.map((d) => [d.id, d]));
  const cl = opts.aiCandidates?.length ? clauses(original) : [];
  for (const cand of opts.aiCandidates ?? []) {
    const r = verifyQuote(original, cand.quote, {
      value: cand.value,
      source: "ai",
      canonOriginal: c,
    });
    if (!r.ok) {
      aiBlocked++;
      continue;
    }
    const overlapsRule = hits.some(
      (h) => h.span.start < r.evidence.span.end && r.evidence.span.start < h.span.end,
    );
    if (overlapsRule) continue; // rules already cover these words
    aiAccepted++;
    const decision = byId.get(cand.decisionId);
    const decisionId = decision ? decision.id : "other";
    const check = aiSettled(original, cl, r.evidence.span, decisionId);
    hits.push({
      decisionId,
      group: (decision?.group ?? "other") as Group,
      span: r.evidence.span,
      strength: check.settled ? "definite" : "vague",
      rule: `ai:${decisionId}`,
      why: check.settled
        ? `Found with AI help, then checked by code: the client wrote "${r.evidence.quote}".`
        : check.why,
      value: cand.value ?? r.evidence.quote,
      title: decisionId === "other" ? "Also mentioned" : undefined,
    });
  }
  hits.sort((a, b) => a.span.start - b.span.start);

  const items = labelItems(original, hits);
  // "Because you wrote…": only from words said plainly, never from careful ones
  const carefulSpans = [
    ...hits.filter((h) => h.careful && h.careful !== "stated").map((h) => h.span),
    ...rules.asked.map((h) => h.span),
    ...rules.excluded.map((x) => x.span),
  ];
  const gates = findGates(original, c, rules.kind, carefulSpans);
  const { questions, askLater } = buildQuestions(
    items,
    rules.kind,
    gates.map((g) => g.question),
  );
  const pageNames = rules.pageNames.map((h) => ({
    quote: original.slice(h.span.start, h.span.end),
    evidence: {
      span: h.span,
      quote: original.slice(h.span.start, h.span.end),
      source: "rules" as const,
      verified: true as const,
    },
  }));

  const askItems = items.filter((i) => ASK.some((d) => d.id === i.decisionId));
  const status = (l: string) =>
    new Set(askItems.filter((i) => i.label === l).map((i) => i.decisionId)).size;
  const counts = {
    confirmed: status("confirmed"),
    unclear: status("unclear"),
    missing: status("missing"),
    toAsk: questions.length + askLater.length,
  };

  const reminders = DECISIONS.filter((d) => d.kind === "quote").map((d) => ({
    decisionId: d.id,
    title: d.title,
    text: d.reminder ?? "",
    item: items.find((i) => i.decisionId === d.id),
  }));

  const definiteCount = rules.hits.filter((h) => h.strength === "definite").length;
  const notARequest =
    !items.some((i) => i.decisionId === "deliverable" && i.label === "confirmed") &&
    definiteCount < 2;

  return {
    original,
    items,
    vague: rules.vague,
    questions,
    askLater,
    checklist: buildChecklist(items, pageNames),
    clientAsked: askedItems(original, rules.asked),
    notIncluded: rules.excluded.map((x, i) => ({
      id: `not-${i + 1}`,
      text: x.text,
      evidence: {
        span: x.span,
        quote: original.slice(x.span.start, x.span.end),
        source: "rules" as const,
        verified: true as const,
      },
      careful: "not_wanted" as const,
      why: x.why,
    })),
    summary: buildSummary(items),
    gates,
    reminders,
    kind: rules.kind,
    counts,
    meta: {
      aiUsed: opts.aiCandidates !== undefined,
      aiBlocked,
      aiAccepted,
      fallbackReason: opts.fallbackReason,
      notARequest,
      receivedOn: opts.receivedOn,
      ms: Math.round(now() - t0),
    },
  };
}
