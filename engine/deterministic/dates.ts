/*
 * dates.ts — deadlines.
 *
 * English dates come from chrono-node (day-first, Indian style: 20/1 = 20 Jan).
 * Hinglish ones ("kal tak", "agle hafte", "Diwali se pehle") use our own patterns.
 *
 * The clipping is always the client's exact words. A code-worked-out date is
 * shown small underneath, and only when it is certain:
 *  - "20 Jan" without a year → "20 January" (year only if the received-on date is given)
 *  - "next Friday", "kal" → worked out only from the received-on date; otherwise the
 *    item explains that the date the message arrived is needed.
 * Output never depends on today's date, so the same input always gives the same result.
 *
 * A date counts as the deadline only when its clause has a deadline cue
 * ("by", "before", "till", "need", "live", "tak"…). Other dates are kept as
 * "a date they mentioned".
 */
import * as chrono from "chrono-node";
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { type Clause, clauseAt } from "./clauses";
import { B, E, rx, scan } from "./scan";

const DEADLINE_CUE =
  /(?<![\p{L}])(?:by|before|till|until|untill|deadline|due|launch|launching|live|ready|need|needed|needs|want|chahiye|tak|within|latest|deliver|delivery|complete|completed|finish|finished|submit|event|opening|inauguration|on|se pehle|pehle|ke andar|ke andar|mein)(?![\p{L}])/iu;

const MONTH = /(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*/i;

const HINGLISH: { re: RegExp; days?: number; label: string }[] = [
  { re: rx(`${B}(?:kal|kl)\\s+(?:tak|tk|ko|subah|shaam)${E}`), days: 1, label: "tomorrow" },
  { re: rx(`${B}parso(?:n)?(?:\\s+(?:tak|tk|ko))?${E}`), days: 2, label: "day after tomorrow" },
  { re: rx(`${B}aaj\\s+(?:hi|tak|raat)${E}`), days: 0, label: "today" },
  { re: rx(`${B}(?:agle|next)\\s+(?:hafte|week)${E}`), label: "next week" },
  { re: rx(`${B}(?:is|iss)\\s+(?:hafte|week)${E}`), label: "this week" },
  { re: rx(`${B}(?:agle|next)\\s+(?:mahine|month)${E}`), label: "next month" },
  {
    re: rx(
      `${B}(?:\\d{1,2}|ek|do|teen|char|paanch)\\s+(?:din|dino|hafte|hafton|mahine)\\s+(?:me|mein|mai|ke andar)${E}`,
    ),
    label: "within",
  },
];

/** "on the 18th", "by the 3rd": a day of the month with no month named. */
const ORDINAL_DAY = rx(
  `(?<=${B}(?:on|by|before|till|until)\\s+)the\\s+(?:[1-9]|[12]\\d|3[01])(?:st|nd|rd|th)${E}`,
);

const FESTIVALS = rx(
  `${B}(?:diwali|deepawali|holi|eid|christmas|xmas|new year|navratri|durga puja|dussehra|raksha bandhan|rakhi|pongal|onam|lohri|karva chauth|ganesh chaturthi|valentine'?s day|black friday)(?:\\s+(?:se\\s+pehle|se\\s+pahle|tak|before|ke\\s+pehle))?${E}`,
);

export type DateOptions = { receivedOn?: Date };

function fmt(d: Date, withYear: boolean, withWeekday: boolean): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(d);
}

/** A date written with a day and a month (absolute), not "next Friday" (relative). */
function isAbsolute(text: string): boolean {
  return /\d/.test(text) && (MONTH.test(text) || /\d{1,2}\s*[/.-]\s*\d{1,2}/.test(text));
}

function toUtcNoon(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12));
}

export function findDates(original: string, c: Canon, cl: Clause[], opts: DateOptions = {}): Hit[] {
  const hits: Hit[] = [];
  const add = (
    span: { start: number; end: number },
    normalised: string | undefined,
    rule: string,
    relative: boolean,
  ) => {
    if (hits.some((h) => h.span.start < span.end && span.start < h.span.end)) return;
    const quote = original.slice(span.start, span.end);
    const clause = clauseAt(cl, span.start);
    const isDeadline = clause ? DEADLINE_CUE.test(clause.text) : false;
    const needsDate = relative && !opts.receivedOn;
    hits.push({
      decisionId: isDeadline ? "deadline" : "date",
      group: isDeadline ? "timeline" : "other",
      span,
      strength: "definite",
      rule,
      why: needsDate
        ? `Confirmed because the client wrote "${quote}". Add the date you got the message to work out which day that is.`
        : `Confirmed because the client wrote "${quote}".`,
      value: quote,
      normalised,
      title: isDeadline ? undefined : "A date they mentioned",
    });
  };

  // chrono-node runs on the original text so its indices are original offsets
  const ref = opts.receivedOn ?? new Date(Date.UTC(2000, 0, 1, 12));
  for (const r of chrono.en.GB.parse(original, ref, { forwardDate: true })) {
    const span = { start: r.index, end: r.index + r.text.length };
    // trim a leading "on " that chrono includes in the text
    const lead = /^(?:on|by|before|till|until)\s+/i.exec(r.text);
    if (lead) span.start += lead[0].length;
    const text = original.slice(span.start, span.end);
    if (/^\d{1,2}$/.test(text.trim())) continue; // a lone number is not a date
    // a length ("30 sec", "2 minutes") or a clock time alone is not a deadline
    if (
      /^\s*(?:about|around|approx\.?|roughly|~)?\s*\d+\s*(?:s|sec|secs|seconds?|m|min|mins|minutes?|h|hrs?|hours?)\s*$/i.test(
        text,
      )
    )
      continue;
    const known =
      r.start.isCertain("day") || r.start.isCertain("weekday") || r.start.isCertain("month");
    if (!known) continue;
    const absolute = isAbsolute(text);
    const date = toUtcNoon(r.start.date());
    let normalised: string | undefined;
    if (absolute) {
      const yearKnown = r.start.isCertain("year") || Boolean(opts.receivedOn);
      normalised = fmt(date, yearKnown, false);
    } else if (opts.receivedOn) {
      normalised = fmt(date, true, true);
    }
    add(span, normalised, absolute ? "date:absolute" : "date:relative", !absolute);
  }

  for (const h of HINGLISH) {
    for (const m of scan(c, h.re)) {
      let normalised: string | undefined;
      if (opts.receivedOn && h.days !== undefined) {
        const d = new Date(opts.receivedOn.getTime() + h.days * 86400000);
        normalised = fmt(toUtcNoon(d), true, true);
      }
      add(m.span, normalised, `date:hinglish:${h.label}`, true);
    }
  }

  for (const m of scan(c, ORDINAL_DAY)) add(m.span, undefined, "date:day-of-month", true);
  for (const m of scan(c, FESTIVALS)) add(m.span, undefined, "date:festival", true);

  return hits.sort((a, b) => a.span.start - b.span.start);
}
