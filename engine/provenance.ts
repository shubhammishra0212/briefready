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
import type { Evidence, Item, Question, Review } from "./types";
import { stillHolds } from "./verify";

export type UserEdit =
  | { kind: "edit"; itemId: string; text: string }
  | { kind: "propose"; itemId: string; text: string }
  | { kind: "remove"; itemId: string };

export type Line = Item & {
  /** What the user wrote, for edited lines and proposals. */
  userText?: string;
  /** The client's words this line used to be, for edited lines. */
  was?: Evidence;
  removed?: boolean;
};

const rankOf = (decisionId: string) => DECISIONS.find((d) => d.id === decisionId)?.rank ?? 50;

/** Apply the user's edits, in order, to a review's items. Later edits win. */
export function applyEdits(
  review: Review,
  edits: UserEdit[],
): { lines: Line[]; added: Question[]; superseded: Set<string> } {
  const lines = new Map<string, Line>(review.items.map((i) => [i.id, { ...i }]));
  for (const e of edits) {
    const line = lines.get(e.itemId);
    if (!line) continue;
    if (e.kind === "remove") {
      lines.set(e.itemId, { ...line, removed: true });
      continue;
    }
    const text = e.text.trim();
    const base = review.items.find((i) => i.id === e.itemId);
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

  const added: Question[] = [];
  const superseded = new Set<string>();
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
  return { lines: [...lines.values()], added, superseded };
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
