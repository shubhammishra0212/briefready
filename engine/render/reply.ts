/*
 * reply.ts — Reply In Their Words, and the other copy formats.
 *
 * The client's own message comes back with each question inserted right after
 * the word that raised it:
 *   Build a modern (→ Could you share 2 or 3 examples…?) website (→ How many pages…?)
 * Questions with no word to sit after go at the end.
 *
 * The check: remove every inserted piece and the client's text must come back
 * byte for byte. If it doesn't, we fall back to a numbered list and say so.
 */
import type { Question, Review } from "../types";

export type Insert = { at: number; text: string };

export type ReplyResult = {
  text: string;
  /** Where each inserted piece sits in the OUTPUT text. */
  inserted: { start: number; end: number }[];
  /** True when removing the inserted pieces gives back the original exactly. */
  originalUnchanged: boolean;
  fellBack: boolean;
};

const ARROW = "→";

export function replyInTheirWords(original: string, questions: Question[]): ReplyResult {
  const anchored = questions
    .filter((q) => q.anchor !== undefined && q.anchor > 0 && q.anchor <= original.length)
    .sort((a, b) => (a.anchor ?? 0) - (b.anchor ?? 0) || a.rank - b.rank);
  const rest = questions.filter((q) => !anchored.includes(q));

  let text = "";
  let cursor = 0;
  const inserted: { start: number; end: number }[] = [];
  // questions raised by the same word share one bracket
  const byAnchor = new Map<number, Question[]>();
  for (const q of anchored)
    byAnchor.set(q.anchor ?? 0, [...(byAnchor.get(q.anchor ?? 0) ?? []), q]);
  for (const [at, qs] of byAnchor) {
    text += original.slice(cursor, at);
    cursor = at;
    const piece = ` (${ARROW} ${qs.map((q) => q.text).join(" ")})`;
    inserted.push({ start: text.length, end: text.length + piece.length });
    text += piece;
  }
  text += original.slice(cursor);
  if (rest.length > 0) {
    const tail = `\n\n${rest.length === 1 ? "One more question" : "A few more questions"}:\n${rest
      .map((q, i) => `${i + 1}. ${q.text}`)
      .join("\n")}`;
    inserted.push({ start: text.length, end: text.length + tail.length });
    text += tail;
  }

  const originalUnchanged = removeInserted(text, inserted) === original;
  if (!originalUnchanged) {
    return {
      text: numberedList(questions),
      inserted: [],
      originalUnchanged: false,
      fellBack: true,
    };
  }
  return { text, inserted, originalUnchanged, fellBack: false };
}

/** Strip the inserted pieces back out (used by the check, and by tests). */
export function removeInserted(text: string, inserted: { start: number; end: number }[]): string {
  let out = "";
  let cursor = 0;
  for (const r of [...inserted].sort((a, b) => a.start - b.start)) {
    out += text.slice(cursor, r.start);
    cursor = r.end;
  }
  return out + text.slice(cursor);
}

export function numberedList(questions: Question[]): string {
  return questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n");
}

export type CopyFormat = "reply" | "whatsapp" | "markdown" | "plain" | "checklist";

/** "Not included unless confirmed": what the client said no to, in their words. */
function notIncludedLines(review: Partial<Pick<Review, "notIncluded">>): string[] {
  return (review.notIncluded ?? []).map(
    (x) => `${x.text}${x.evidence ? ` ("${x.evidence.quote}")` : ""}`,
  );
}

export function formatCopy(
  review: Pick<Review, "original" | "checklist"> &
    Partial<Pick<Review, "notIncluded" | "clientAsked">>,
  questions: Question[],
  format: CopyFormat,
): {
  text: string;
  note?: string;
} {
  switch (format) {
    case "reply": {
      const r = replyInTheirWords(review.original, questions);
      return {
        text: r.text,
        note: r.fellBack
          ? "Couldn't thread the questions into the message, so they're copied as a list."
          : "Your original text is unchanged ✓",
      };
    }
    case "whatsapp":
      return {
        text: `Thanks for the details! A few quick questions before I share a quote:\n\n${questions
          .map((q, i) => `*${i + 1}.* ${q.text}`)
          .join("\n")}`,
      };
    case "markdown": {
      const list = review.checklist.map(
        (r) => `- [ ] ${r.text}${r.evidence ? `  \n  _"${r.evidence.quote}"_` : ""}`,
      );
      const not = notIncludedLines(review);
      const asked = (review.clientAsked ?? []).map((i) => `- "${i.evidence?.quote ?? ""}"`);
      return {
        text:
          `## Questions\n\n${questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")}\n\n## Confirmed so far\n\n${
            list.length ? list.join("\n") : "_Nothing confirmed yet._"
          }\n` +
          (asked.length ? `\n## The client asked you\n\n${asked.join("\n")}\n` : "") +
          (not.length
            ? `\n## Not included unless confirmed\n\n${not.map((l) => `- ${l}`).join("\n")}\n`
            : ""),
      };
    }
    case "plain":
      return { text: numberedList(questions) };
    case "checklist": {
      const not = notIncludedLines(review);
      return {
        text:
          (review.checklist.length
            ? review.checklist.map((r) => `[ ] ${r.text}`).join("\n")
            : "Nothing confirmed yet.") +
          (not.length
            ? `\n\nNot included unless confirmed:\n${not.map((l) => `- ${l}`).join("\n")}`
            : ""),
      };
    }
  }
}
