/*
 * provenance.ts — keeps the client's words and the user's words apart.
 *
 * The review screen lets the user change things. This module decides what each
 * change means, so the UI never has to:
 *   - editing a client line so it no longer says what the client said turns it
 *     into the user's handwriting ("You wrote this · was: ✂ 5 pages") and adds a
 *     question asking the client to confirm;
 *   - filling a black bar is a proposal, never a clipping, and also adds a question;
 *   - removing a line hides it (undo puts it back).
 * At copy time, every line still shown as the client's is checked against the
 * original once more. A line that fails is left out, with a reason.
 */
import { canonText } from "./canon";
import { DECISIONS } from "./label";
import { GATE_RANK } from "./gates";
import type { Evidence, Excluded, Gate, Item, Question, Review } from "./types";
import { stillHolds } from "./verify";

export type UserEdit =
  | { kind: "edit"; itemId: string; text: string }
  | { kind: "propose"; itemId: string; text: string }
  | { kind: "remove"; itemId: string }
  /** An answer to a "Because you wrote…" question. */
  | { kind: "gate"; gateId: string; answer: GateAnswer };

export type GateAnswer = "yes" | "no" | "unsure";

export type Line = Item & {
  /** What the user wrote, for edited lines and proposals. */
  userText?: string;
  /** The client's words this line used to be, for edited lines. */
  was?: Evidence;
  removed?: boolean;
  /** For a "Because you wrote…" line: its gate, and the answer so far. */
  gate?: { id: string; answer?: GateAnswer; parent?: string };
};

const gateLineId = (g: Gate) => `gate-${g.id}`;
const depLineId = (g: Gate, d: { id: string }) => `gate-${g.id}-${d.id}`;

/** The gate itself, as a line: the client's trigger words, still to be decided. */
function gateLine(g: Gate, answer?: GateAnswer): Line {
  return {
    id: gateLineId(g),
    decisionId: `gate:${g.id}`,
    group: "other",
    label: "missing",
    evidence: g.trigger,
    trigger: g.trigger,
    title: g.title,
    why: `Asked because you wrote "${g.trigger.quote}".`,
    provenance: "client",
    gate: { id: g.id, answer },
  };
}

/** On Yes, each dependent is a Missing line, asked because of the same words. */
function dependentLines(g: Gate): Line[] {
  return g.dependents.map((d) => ({
    id: depLineId(g, d),
    decisionId: `gate:${g.id}:${d.id}`,
    group: "other" as const,
    label: "missing" as const,
    trigger: g.trigger,
    title: d.title,
    why: `Asked because you wrote "${g.trigger.quote}" and said yes to "${g.title.toLowerCase()}".`,
    provenance: "client" as const,
    gate: { id: g.id, parent: g.id },
  }));
}

const rankOf = (decisionId: string) => DECISIONS.find((d) => d.id === decisionId)?.rank ?? 50;

/** Apply the user's edits, in order, to a review's items. Later edits win. */
export function applyEdits(
  review: Review,
  edits: UserEdit[],
): {
  lines: Line[];
  added: Question[];
  superseded: Set<string>;
  answers: Map<string, GateAnswer>;
  excluded: Excluded[];
} {
  const gates = review.gates ?? [];
  const lines = new Map<string, Line>(review.items.map((i) => [i.id, { ...i }]));
  for (const g of gates) lines.set(gateLineId(g), gateLine(g));
  const answers = new Map<string, GateAnswer>();
  for (const e of edits) {
    if (e.kind === "gate") {
      const g = gates.find((x) => x.id === e.gateId);
      if (!g) continue;
      answers.set(g.id, e.answer);
      lines.set(gateLineId(g), gateLine(g, e.answer));
      if (e.answer === "yes")
        for (const d of dependentLines(g)) if (!lines.has(d.id)) lines.set(d.id, d);
      continue;
    }
    const line = lines.get(e.itemId);
    if (!line) continue;
    if (e.kind === "remove") {
      lines.set(e.itemId, { ...line, removed: true });
      continue;
    }
    const text = e.text.trim();
    const base = review.items.find((i) => i.id === e.itemId) ?? (line.gate ? line : undefined);
    if (!base) continue;
    if (!text) {
      // clearing an edit puts the client's line back
      lines.set(e.itemId, { ...base });
      continue;
    }
    if (base.evidence && canonText(text) === canonText(base.evidence.quote)) {
      lines.set(e.itemId, { ...base }); // same words as the client: still theirs
      continue;
    }
    if (base.label === "missing" || e.kind === "propose") {
      lines.set(e.itemId, { ...base, provenance: "your_proposal", userText: text, removed: false });
    } else {
      lines.set(e.itemId, {
        ...base,
        provenance: "edited",
        userText: text,
        was: base.evidence,
        removed: false,
      });
    }
  }

  // dependents only stay while the answer is Yes
  for (const [id, l] of lines)
    if (l.gate?.parent && answers.get(l.gate.parent) !== "yes") lines.delete(id);
  const excluded: Excluded[] = gates
    .filter((g) => answers.get(g.id) === "no")
    .map((g) => ({
      id: `gate-no-${g.id}`,
      text: g.title,
      evidence: g.trigger,
      careful: "gate_no" as const,
      why: `You answered No to: ${g.question.text}`,
    }));

  const added: Question[] = [];
  const superseded = new Set<string>();
  for (const g of gates) {
    const a = answers.get(g.id);
    if (a === "yes" || a === "no") superseded.add(`gate:${g.id}`);
    if (a !== "yes") continue;
    g.dependents.forEach((d, j) =>
      added.push({
        id: `q-${depLineId(g, d)}`,
        decisionId: `gate:${g.id}:${d.id}`,
        text: d.question,
        rank: GATE_RANK + 0.3 + j / 100,
        anchor: g.trigger.span.end,
        quotes: g.trigger,
        why: `Asked because you wrote "${g.trigger.quote}".`,
      }),
    );
  }
  for (const line of lines.values()) {
    if (line.removed || !line.userText) continue;
    superseded.add(line.decisionId);
    if (line.provenance === "edited" && line.was) {
      const text =
        line.label === "unclear"
          ? `You mentioned "${line.was.quote}". Would ${line.userText} work?`
          : `Just to confirm: ${line.userText}?`;
      added.push({
        id: `q-user-${line.id}`,
        decisionId: line.decisionId,
        text,
        rank: rankOf(line.decisionId) - 0.5,
        anchor: line.was.span.end,
        why: "Added because you changed what the client said.",
      });
    } else if (line.provenance === "your_proposal") {
      added.push({
        id: `q-user-${line.id}`,
        decisionId: line.decisionId,
        text: `I'd suggest ${line.userText}. Does that work for you?`,
        rank: rankOf(line.decisionId) - 0.5,
        anchor: undefined,
        why: "Added because you proposed this; the client hasn't said it.",
      });
    }
  }
  // a proposal for a dependent replaces its question, like any other proposal
  const proposed = new Set(
    [...lines.values()].filter((l) => !l.removed && l.userText).map((l) => l.decisionId),
  );
  return {
    lines: [...lines.values()],
    added: added.filter((q) => !(q.id.startsWith("q-gate-") && proposed.has(q.decisionId))),
    superseded,
    answers,
    excluded,
  };
}

/**
 * The starting question list once edits are applied: the engine's questions,
 * minus any a proposal or edit now covers, plus the questions edits added.
 */
export function baseQuestions(review: Review, edits: UserEdit[]): Question[] {
  const { added, superseded, lines } = applyEdits(review, edits);
  const removedDecisions = new Set(
    lines.filter((l) => l.removed && l.label !== "confirmed").map((l) => l.decisionId),
  );
  return [...review.questions, ...review.askLater]
    .filter((q) => !superseded.has(q.decisionId) && !removedDecisions.has(q.decisionId))
    .concat(added)
    .sort((a, b) => a.rank - b.rank);
}

export type Blocked = { itemId: string; reason: string };

/** Copy-time re-check: every line still shown as the client's must still be in the original. */
export function recheck(original: string, lines: Line[]): Blocked[] {
  const blocked: Blocked[] = [];
  for (const l of lines) {
    if (l.removed || l.provenance !== "client" || l.label === "missing") continue;
    if (!l.evidence || !stillHolds(original, l.evidence)) {
      blocked.push({
        itemId: l.id,
        reason:
          "The client's words for this line couldn't be found in their message, so it wasn't copied.",
      });
    }
  }
  return blocked;
}

/** Counts shown in the readiness line, after edits. User-written lines are never "confirmed". */
export function readiness(lines: Line[], questionCount: number) {
  const ask = new Set(DECISIONS.filter((d) => d.kind === "ask").map((d) => d.id));
  const seen = new Map<string, Line>();
  for (const l of lines)
    if (ask.has(l.decisionId) && !seen.has(l.decisionId)) seen.set(l.decisionId, l);
  let confirmed = 0;
  let unclear = 0;
  for (const l of seen.values()) {
    if (l.provenance !== "client") continue;
    if (l.label === "confirmed" && !l.removed) confirmed++;
    else if (l.label === "unclear") unclear++;
  }
  return { confirmed, unclear, toAsk: questionCount };
}
