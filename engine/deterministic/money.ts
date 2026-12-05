/*
 * money.ts — budgets: "₹15,000", "Rs 15k", "15-20k budget", "2 lakh", "$500".
 *
 * A bare "15k" counts only when the clause also talks about money
 * ("budget", "price", "pay"…), so "15k followers" is not a budget.
 */
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { type Clause, clauseAt } from "./clauses";
import { B, E, rx, scan } from "./scan";

const AMOUNT = "(\\d[\\d,]*(?:\\.\\d+)?)";
const MULT = "(k|thousand|lakh|lakhs|lac|lacs|cr|crore|crores)";
const CUR_BEFORE = "(?:₹|rs\\.?|inr|rupees?|\\$|usd)";
const CUR_AFTER = "(?:rupees?|rs\\.?|inr|/-|usd|dollars?)";

const WITH_CURRENCY = rx(
  `(?:${B}${CUR_BEFORE}\\s*${AMOUNT}(?:\\s*(?:-|to)\\s*${AMOUNT})?\\s*${MULT}?${E}|${B}${AMOUNT}(?:\\s*(?:-|to)\\s*${AMOUNT})?\\s*${MULT}?\\s*${CUR_AFTER}${E})`,
);
const BARE = rx(`${B}${AMOUNT}(?:\\s*(?:-|to)\\s*${AMOUNT})?\\s*${MULT}${E}`);
const MONEY_CUE =
  /(?<![\p{L}])(?:budget|price|pricing|cost|costs|pay|paying|charge|charges|rate|rates|fees?|paisa|paise|amount|under|within|max|maximum|upto|up to|quote|kitna|kitne)(?![\p{L}])/iu;

const MULT_VALUE: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  lakh: 1e5,
  lakhs: 1e5,
  lac: 1e5,
  lacs: 1e5,
  cr: 1e7,
  crore: 1e7,
  crores: 1e7,
};

function inr(n: number): string {
  return new Intl.NumberFormat("en-IN").format(Math.round(n));
}

function normalise(quote: string, a?: string, b?: string, mult?: string): string | undefined {
  const m = mult ? (MULT_VALUE[mult.toLowerCase()] ?? 1) : 1;
  const x = a ? Number(a.replace(/,/g, "")) * m : NaN;
  const y = b ? Number(b.replace(/,/g, "")) * m : NaN;
  const sym = /\$|usd|dollar/i.test(quote) ? "$" : "₹";
  if (Number.isNaN(x)) return undefined;
  return Number.isNaN(y) ? `${sym}${inr(x)}` : `${sym}${inr(x)} to ${sym}${inr(y)}`;
}

export function findMoney(original: string, c: Canon, cl: Clause[]): Hit[] {
  const hits: Hit[] = [];
  const seen: { start: number; end: number }[] = [];
  const push = (
    span: { start: number; end: number },
    g: (string | undefined)[],
    range: boolean,
  ) => {
    if (seen.some((s) => s.start < span.end && span.start < s.end)) return;
    seen.push(span);
    const quote = original.slice(span.start, span.end);
    const [a, b, mult] = g;
    hits.push({
      decisionId: "budget",
      group: "budget",
      span,
      strength: "definite",
      rule: range ? "money:range" : "money",
      why: `Confirmed because the client wrote "${quote}".`,
      value: quote,
      normalised: normalise(quote, a, b, mult),
    });
  };

  for (const m of scan(c, WITH_CURRENCY)) {
    const g = m.groups[0] !== undefined ? m.groups.slice(0, 3) : m.groups.slice(3, 6);
    push(m.span, g, g[1] !== undefined);
  }
  for (const m of scan(c, BARE)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause || !MONEY_CUE.test(clause.text)) continue;
    push(m.span, m.groups, m.groups[1] !== undefined);
  }
  return hits.sort((x, y) => x.span.start - y.span.start);
}
