/*
 * settled.ts — is an AI-found quote really a settled answer?
 *
 * The AI may only point at the client's words; code decides the label. A quote
 * that exists in the message is not enough to call it Confirmed: "Budget not
 * decided" contains the word budget, and "we pay later" is not an approver.
 * So an AI quote counts as definite only when
 *   - its clause has no hedge ("maybe") and no negation or deferral ("not",
 *     "yet", "later", "nahi", a question mark), and
 *   - for budget, deadline and quantity, it holds the kind of value those need
 *     (an amount, a date, a number).
 * Otherwise it is Unclear, and its question stays.
 */
import type { Span } from "../types";
import { clauseAt, type Clause } from "./clauses";
import { HEDGES } from "./hedge";

const word = (list: readonly string[]) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`,
    "iu",
  );

const NOT_SETTLED = word([
  ...HEDGES,
  "not",
  "no",
  "never",
  "don't",
  "dont",
  "doesn't",
  "haven't",
  "hasn't",
  "isn't",
  "aren't",
  "won't",
  "can't",
  "cannot",
  "undecided",
  "unsure",
  "tbd",
  "tba",
  "unknown",
  "yet",
  "later",
  "nahi",
  "nahin",
  "nhi",
  "mat",
  "pata nahi",
  "abhi tak",
  "नहीं",
]);

const HAS_NUMBER =
  /[\p{N}]|(?<![\p{L}])(?:one|two|three|four|five|six|seven|eight|nine|ten|dozen|hundred|thousand|lakh|lac|crore|k)(?![\p{L}])/iu;
const HAS_DATE =
  /[\p{N}]|(?<![\p{L}])(?:today|tonight|tomorrow|kal|parso|week|weekend|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december|diwali|holi|eid|christmas|end of|before|by)(?![\p{L}])/iu;

/** What a decision's answer must contain to be taken as stated. */
const NEEDS: Record<string, RegExp> = {
  budget: HAS_NUMBER,
  quantity: HAS_NUMBER,
  deadline: HAS_DATE,
};

export function aiSettled(
  original: string,
  cl: Clause[],
  span: Span,
  decisionId: string,
): { settled: true } | { settled: false; why: string } {
  const quote = original.slice(span.start, span.end);
  const clause = clauseAt(cl, span.start);
  const around = clause ? original.slice(clause.start, Math.max(clause.end, span.end)) : quote;
  const after = original.slice(span.end, span.end + 2);
  const hit = around.match(NOT_SETTLED)?.[0] ?? (/\?/.test(around + after) ? "?" : null);
  if (hit)
    return {
      settled: false,
      why:
        hit === "?"
          ? `Found with AI help, but the client asked it as a question, so it isn't settled.`
          : `Found with AI help, but the client wrote "${hit}" around it, so it isn't settled.`,
    };
  const need = NEEDS[decisionId];
  if (need && !need.test(quote))
    return {
      settled: false,
      why: `Found with AI help, but "${quote}" doesn't state a ${decisionId === "deadline" ? "date" : decisionId === "budget" ? "amount" : "number"}.`,
    };
  return { settled: true };
}
