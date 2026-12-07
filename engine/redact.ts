/*
 * redact.ts — what leaves the browser when AI is on.
 *
 * Phones, emails, links (also bare domains), @handles, UPI IDs, PAN/GSTIN and
 * long numbers (cards, bank accounts) are swapped for tokens
 * such as [PHONE_1] before any network call. The same value always gets the
 * same token. The token map never leaves the browser; it is used to put the
 * real text back into the AI's quotes, which are then verified against the
 * client's original message like any other quote.
 */

export type RedactKind = "EMAIL" | "URL" | "UPI" | "PHONE" | "ID" | "HANDLE";
export type Redaction = {
  token: string;
  kind: RedactKind;
  value: string;
  start: number;
  end: number;
};
export type Redacted = { text: string; redactions: Redaction[] };

/* Between the digits of one phone number: spaces, dots, dashes, brackets. */
const SEP = "[\\s.\\-\u2013\u2014()]";
const TLDS = "com|in|net|org|co|io|ai|app|dev|me|info|biz|shop|store|site|online|xyz|uk|us";

/** In order: earlier patterns win where matches overlap. */
const PATTERNS: [RedactKind, RegExp][] = [
  ["URL", /\b(?:https?:\/\/|www\.)[^\s<>"']+/giu],
  ["EMAIL", /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu],
  // UPI handles have no dot after the @ (name@okaxis, 98xxxxxx10@ybl)
  ["UPI", /[\p{L}\p{N}._-]{2,}@[a-z]{2,}(?!\.?[\p{L}\p{N}])/giu],
  // bare domains, with or without a path: example.com/shop, mybrand.in
  [
    "URL",
    new RegExp(
      `(?<![\\p{L}\\p{N}@._-])[\\p{L}\\p{N}-]+(?:\\.[\\p{L}\\p{N}-]+)*\\.(?:${TLDS})(?![\\p{L}\\p{N}])(?:/[^\\s<>"']*)?`,
      "giu",
    ),
  ],
  // @handles (Instagram, X): an @ with nothing before it
  ["HANDLE", /(?<![\p{L}\p{N}._%+-])@[\p{L}\p{N}._]{2,30}/gu],
  // GSTIN (15) before PAN (10), since a GSTIN contains a PAN; any case
  ["ID", /\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]\b/giu],
  ["ID", /\b[A-Z]{5}\d{4}[A-Z]\b/giu],
  // cards and bank accounts: 15 to 19 digits, before phones so a phone-sized
  // tail of a card number is never matched on its own
  [
    "ID",
    new RegExp(`(?<!\\p{Nd}${SEP}{0,3})\\p{Nd}(?:[\\s-]?\\p{Nd}){14,18}(?![\\s-]?\\p{Nd})`, "gu"),
  ],
  // phones: 10 to 14 digits (any script), optionally with + and separators,
  // never starting or ending inside a longer run of digits
  [
    "PHONE",
    new RegExp(
      `(?<!\\p{Nd}${SEP}{0,3})\\+?\\(?\\p{Nd}(?:${SEP}{0,3}\\p{Nd}){9,13}(?!${SEP}{0,3}\\p{Nd})`,
      "gu",
    ),
  ],
  // other long numbers: Aadhaar, account numbers (9 to 19 digits)
  [
    "ID",
    new RegExp(`(?<!\\p{Nd}[\\s-]?)\\p{Nd}(?:[\\s-]?\\p{Nd}){8,18}(?![\\s-]?\\p{Nd})`, "gu"),
  ],
];

const trimUrl = (s: string) => s.replace(/[.,!?;:)\]]+$/u, "");

export function redact(original: string): Redacted {
  type Hit = { kind: RedactKind; start: number; end: number };
  const hits: Hit[] = [];
  for (const [kind, re] of PATTERNS) {
    re.lastIndex = 0;
    for (const m of original.matchAll(re)) {
      const raw = kind === "URL" ? trimUrl(m[0]) : m[0];
      const start = m.index;
      const end = start + raw.length;
      if (hits.some((h) => start < h.end && h.start < end)) continue;
      hits.push({ kind, start, end });
    }
  }
  hits.sort((a, b) => a.start - b.start);

  const seen = new Map<string, string>();
  const counters: Partial<Record<RedactKind, number>> = {};
  const redactions: Redaction[] = [];
  let text = "";
  let at = 0;
  for (const h of hits) {
    const value = original.slice(h.start, h.end);
    const key = `${h.kind}\u0000${value}`;
    let token = seen.get(key);
    if (!token) {
      counters[h.kind] = (counters[h.kind] ?? 0) + 1;
      token = `[${h.kind}_${counters[h.kind]}]`;
      seen.set(key, token);
    }
    text += original.slice(at, h.start) + token;
    redactions.push({ token, kind: h.kind, value, start: h.start, end: h.end });
    at = h.end;
  }
  text += original.slice(at);
  return { text, redactions };
}

/** Put the client's real text back in place of tokens (used on AI quotes and values). */
export function unredact(s: string, redactions: Redaction[]): string {
  const byToken = new Map(redactions.map((r) => [r.token, r.value]));
  return s.replace(/\[(?:EMAIL|URL|UPI|PHONE|ID|HANDLE)_\d+\]/g, (t) => byToken.get(t) ?? t);
}
