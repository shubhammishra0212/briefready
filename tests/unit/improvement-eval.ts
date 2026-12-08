/*
 * Scorers for the three improvements, run on the SYNTHETIC sets in
 * improvement-sets.ts. The same scorer is used for the baseline (engine at
 * 7fbffed) and after, so the two numbers are comparable.
 */
import { analyse } from "@/engine/analyse";
import type { Review, Span } from "@/engine/types";
import { checkBrief } from "@/engine/redpen";
import type { CarefulCase, ImpliedCase, PenCase } from "./improvement-sets";

const find = (text: string, quote: string): Span => {
  const i = text.toLowerCase().indexOf(quote.toLowerCase());
  if (i < 0) throw new Error(`label quote not in text: "${quote}"`);
  return { start: i, end: i + quote.length };
};
const overlap = (a: Span, b: Span) => a.start < b.end && b.start < a.end;

/** Everything the review shows with a careful status, wherever it is shown. */
function carefulMarks(r: Review): { span: Span; status: string }[] {
  const out: { span: Span; status: string }[] = [];
  for (const i of [...r.items, ...r.clientAsked]) {
    if (!i.evidence) continue;
    // before the careful reader existed, a hedged item was the only way to say "maybe"
    const status = i.careful ?? (i.hedged ? "maybe" : undefined);
    if (status) out.push({ span: i.evidence.span, status });
  }
  for (const n of r.notIncluded)
    if (n.evidence) out.push({ span: n.evidence.span, status: n.careful });
  return out;
}

export function scoreCareful(set: CarefulCase[]) {
  let violations = 0;
  let found = 0;
  let total = 0;
  let downgraded = 0;
  const notes: string[] = [];
  set.forEach((c, n) => {
    const r = analyse(c.text);
    const marks = carefulMarks(r);
    for (const want of c.careful) {
      total++;
      const span = find(c.text, want.quote);
      const confirmed = r.items.find(
        (i) => i.label === "confirmed" && i.evidence && overlap(i.evidence.span, span),
      );
      if (confirmed) {
        violations++;
        notes.push(
          `#${n} VIOLATION "${want.quote}" shown Confirmed as "${confirmed.evidence?.quote}"`,
        );
      }
      if (marks.some((m) => m.status === want.status && overlap(m.span, span))) found++;
      else notes.push(`#${n} missed ${want.status} "${want.quote}"`);
    }
    const main = find(c.text, c.main);
    const kept = r.items.some(
      (i) =>
        i.decisionId === "deliverable" &&
        i.label === "confirmed" &&
        i.evidence &&
        overlap(i.evidence.span, main),
    );
    if (!kept) {
      downgraded++;
      notes.push(`#${n} main deliverable "${c.main}" not Confirmed`);
    }
  });
  return { violations, found, total, downgraded, cases: set.length, notes };
}

/**
 * How we tell a question raises an implied decision: a pattern over the
 * question text, written with the labels and before the rules. Questions that
 * merely quote the client back are excluded from matching, so quoting a word
 * never counts as raising its decision.
 */
export const IMPLIED_PATTERNS: Record<string, RegExp> = {
  "pay-on-site": /\bpay (on|through|in) the (site|app)|payment gateway|take payments/i,
  domain: /\bdomain\b/i,
  "product-content": /product (photos|details|names|prices)/i,
  "booking-flow": /how should (a )?booking|booking.*(confirm|cancel|slot)/i,
  bilingual: /\btranslat/i,
  // fixed before any gated rule was written: "\bprint" also matched questions about
  // who handles the printing, so the two decisions couldn't be told apart
  "print-use": /signboard|sizes and materials|print sizes|printed on/i,
  "platform-versions": /which platforms|what shape|each platform|9:16|16:9/i,
  voice: /(whose|which) voice|voice artist|script for the voice/i,
  redesign: /current (site|website)|existing (site|website)|old (site|website)/i,
  accounts: /(once|after) (they|users|members|students|customers) log in|who can sign up/i,
  "app-platforms": /android|iphone|\bios\b|play store|app store/i,
  "delivery-area": /which areas|delivery (area|charge|fee|radius)/i,
  "posting-scope": /who posts|post them for you|captions|replies to comments/i,
  "paid-ad": /ad (budget|spend)|boost(ing)? budget/i,
  "brand-scope": /brand (guide|guidelines|book)|style guide|what should the brand(ing)? include/i,
  "print-handling":
    /who (will )?(handle|arrange|do) the print|printing (cost|vendor)|arrange (the )?printing/i,
  "music-licence": /licen[cs]|copyright/i,
  "seo-scope": /\bseo\b|search results|on google/i,
  "form-destination": /where should (the )?(form|enquir)|(form|enquiries) (go|be sent)/i,
  "blog-owner": /who (will )?(post|write|upload)|update it yourself|post them yourself/i,
};

export function scoreImplied(set: ImpliedCase[]) {
  let found = 0;
  let total = 0;
  let falseFires = 0;
  const notes: string[] = [];
  set.forEach((c, n) => {
    const r = analyse(c.text);
    const asked = [...r.questions, ...r.askLater, ...(r.gates ?? []).map((g) => g.question)]
      // strip the client's quoted words, so quoting "Hindi" isn't asking about translation
      .map((q) => q.text.replace(/"[^"]*"/g, '""'));
    const raised = new Set(
      Object.entries(IMPLIED_PATTERNS)
        .filter(([, re]) => asked.some((t) => re.test(t)))
        .map(([id]) => id),
    );
    for (const id of c.implied) {
      total++;
      if (raised.has(id)) found++;
      else notes.push(`#${n} missed ${id}`);
    }
    for (const id of raised)
      if (!c.implied.includes(id)) {
        falseFires++;
        notes.push(`#${n} false fire ${id}`);
      }
  });
  return { found, total, falseFires, requests: set.length, notes };
}

/**
 * Red Pen: for each brief line labelled not_in_message, did the pen strike it
 * (caught)? For each labelled supported, did it wrongly strike it? And what
 * share of lines did it leave Unchecked?
 */
export function scorePen(set: PenCase[]) {
  let caught = 0;
  let unsupported = 0;
  let struckWrongly = 0;
  let supported = 0;
  let unchecked = 0;
  let lines = 0;
  const notes: string[] = [];
  set.forEach((c, n) => {
    const r = checkBrief(c.client, c.brief);
    if (r.claims.length !== c.lines.length)
      throw new Error(`#${n}: ${r.claims.length} claims for ${c.lines.length} labelled lines`);
    c.lines.forEach((want, i) => {
      const got = r.claims[i];
      if (!got.text.includes(want.has)) throw new Error(`#${n} line ${i} is not "${want.has}"`);
      lines++;
      if (got.verdict === "unchecked") unchecked++;
      if (want.verdict === "not_in_message") {
        unsupported++;
        if (got.verdict === "not_in_message") caught++;
        else notes.push(`#${n} missed "${got.text}" (${got.verdict}: ${got.reason})`);
      }
      if (want.verdict === "supported") {
        supported++;
        if (got.verdict === "not_in_message") {
          struckWrongly++;
          notes.push(`#${n} WRONGLY STRUCK "${got.text}" (${got.reason})`);
        } else if (got.verdict === "unchecked") notes.push(`#${n} unchecked "${got.text}"`);
      }
      if (want.verdict === "unchecked" && got.verdict !== "unchecked")
        notes.push(`#${n} "${got.text}" labelled unchecked, got ${got.verdict}`);
    });
  });
  return { caught, unsupported, struckWrongly, supported, unchecked, lines, notes };
}
