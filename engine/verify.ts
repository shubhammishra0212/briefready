/*
 * verify.ts — the guarantee.
 *
 * Nothing is shown as something the client said unless this module finds it in
 * the client's message. A quote is accepted only if it appears in the original
 * exactly, or after normalisation (case, Unicode form, spacing, curly quotes).
 * There is no fuzzy matching: a quote that is "close" is a quote that is wrong.
 *
 * If a value is attached (e.g. "5" for a page count), it must sit inside the
 * quote too, so a real quote can't carry an invented value.
 *
 * Every rejection returns a reason, so the UI and the test report can say how
 * many AI claims were blocked and why.
 */
import { canon, canonText, findInOriginal, findWhole, type Canon } from "./canon";
import type { Evidence, Span } from "./types";

export type RejectReason =
  "empty" | "too_long" | "too_few_words" | "not_found" | "value_not_in_quote";

export type VerifyResult =
  | { ok: true; evidence: Evidence; how: "exact" | "normalised"; occurrences: number }
  | { ok: false; reason: RejectReason };

export type VerifyOptions = {
  value?: string | null;
  source?: Evidence["source"];
  /** Prefer the occurrence nearest to this offset (e.g. a rule's own match). */
  near?: number;
  minContentWords?: number;
  maxQuoteLength?: number;
  canonOriginal?: Canon;
};

/** Words too common to count as evidence on their own. */
const STOPWORDS = new Set(
  (
    "a an the and or but if of to in on at by for from with as is are was were be been am " +
    "it its this that these those i me my we our you your he she they them his her their " +
    "so do does did can could will would should shall may might must have has had not no " +
    "yes ok okay pls please hi hello hey bro sir madam ji also just very too " +
    "hai hain ka ki ke ko se me mein bhi aur ya na nahi kya toh to"
  ).split(" "),
);

const WORDS = /[\p{L}\p{M}\p{N}]+/gu;

export function contentWords(s: string): string[] {
  return (canonText(s).match(WORDS) ?? []).filter((w) => !STOPWORDS.has(w));
}

export const DEFAULT_MAX_QUOTE = 240;

export function verifyQuote(
  original: string,
  quote: string,
  opts: VerifyOptions = {},
): VerifyResult {
  const q = quote.trim();
  if (!q) return { ok: false, reason: "empty" };
  if (q.length > (opts.maxQuoteLength ?? DEFAULT_MAX_QUOTE))
    return { ok: false, reason: "too_long" };
  if (contentWords(q).length < (opts.minContentWords ?? 1)) {
    return { ok: false, reason: "too_few_words" };
  }

  const c = opts.canonOriginal ?? canon(original);
  const found = findInOriginal(original, q, c);
  if (found.how === "none") return { ok: false, reason: "not_found" };

  const span = pickSpan(found.spans, opts.near);
  const exactQuote = original.slice(span.start, span.end);

  if (opts.value !== undefined && opts.value !== null && opts.value.trim() !== "") {
    if (!valueInside(exactQuote, opts.value)) return { ok: false, reason: "value_not_in_quote" };
  }

  return {
    ok: true,
    how: found.how,
    occurrences: found.spans.length,
    evidence: { span, quote: exactQuote, source: opts.source ?? "rules", verified: true },
  };
}

/** True when `value` appears as whole words inside `quote` (canonical compare). */
export function valueInside(quote: string, value: string): boolean {
  const v = canonText(value);
  if (!v) return false;
  return findWhole(canonText(quote), v).length > 0;
}

function pickSpan(spans: Span[], near?: number): Span {
  if (near === undefined || spans.length === 1) return spans[0];
  return spans.reduce((best, s) =>
    Math.abs(s.start - near) < Math.abs(best.start - near) ? s : best,
  );
}

/**
 * Re-check a span that was verified earlier (used at copy time and after edits):
 * the original must still hold the same words at the same place.
 */
export function stillHolds(original: string, evidence: Evidence, value?: string): boolean {
  const { start, end } = evidence.span;
  if (start < 0 || end > original.length || start >= end) return false;
  if (original.slice(start, end) !== evidence.quote) return false;
  if (value !== undefined && value.trim() !== "" && !valueInside(evidence.quote, value))
    return false;
  return true;
}
