/*
 * redpen.ts — check a brief someone else wrote (ChatGPT, a colleague, anyone)
 * against what the client actually wrote.
 *
 * Each line of the brief is read with the same rules as a client message. Every
 * fact the rules find in the line is looked up in the client's own review:
 *
 *   Supported          the client stated it plainly; the client's words are shown
 *   Not in the message the client never said it, said something different, or
 *                      only asked, hedged, made it conditional or said no
 *   Unchecked          code can't tell. Shown openly, never treated as fine
 *
 * Deterministic: no AI. A line with no fact the rules know is judged only by
 * whether its words appear in the client's message at all.
 */
import { analyse } from "./analyse";
import { canonText } from "./canon";
import type { Evidence, Item, Review } from "./types";

export type Verdict = "supported" | "not_in_message" | "unchecked";

export type Claim = {
  /** The line as written in the brief. */
  text: string;
  verdict: Verdict;
  /** Plain-words reason, quoting the client where it can. */
  reason: string;
  /** The client's words that support it, or that show why it's struck. */
  client?: Evidence;
};

export type PenResult = {
  claims: Claim[];
  tally: Record<Verdict, number>;
  review: Review;
};

/** Things the freelancer sets in their own quote, not facts about the request. */
const POLICY = new Set(["revisions", "payment", "lead_time"]);
const POLICY_LABEL =
  /^(?:revisions?|rounds of revisions?|payment terms?|payment schedule|advance|deposit|lead time|turnaround|invoic\w*|quote valid\w*|validity|support period|warranty)$/iu;

const STOP = new Set(
  `a an the and or of to in on at by for with from per each every our your their my his her its this that these those
  is are be will would should can could must may it as up out into via about over under within
  client clients project brief deliverable deliverables include includes included including provided provide
  required requirement requirements need needs needed new type format scope details detail item items yes no
  page pages total around approx approximately approximate main plus also all any some etc`
    .split(/\s+/)
    .filter(Boolean),
);

const words = (s: string) =>
  (canonText(s).match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.replace(/(?:es|s)$/u, ""));

/** "- Pages: 5", "1. Budget: ₹25,000" → label and value. */
function splitLine(line: string): { label?: string; value: string } {
  const bare = line.replace(/^\s*(?:[-*•–]|\d+[.)])\s*/u, "").trim();
  const m = bare.match(/^([\p{L} /&'-]{2,30}):\s*(.+)$/u);
  return m ? { label: m[1].trim(), value: m[2].trim() } : { value: bare };
}

const facts = (r: Review) =>
  r.items.filter((i) => i.label !== "missing" && i.provenance === "client" && i.evidence);

function sameFact(claim: Item, client: Item): boolean {
  if (claim.decisionId !== client.decisionId) return false;
  if (claim.decisionId === "features") return claim.title === client.title;
  return true;
}

/** Compare a value the brief states with the client's own value. */
function valueMatches(claim: Item, client: Item): boolean {
  if (claim.count !== undefined && client.count !== undefined) return claim.count === client.count;
  if (claim.normalised && client.normalised)
    return canonText(claim.normalised) === canonText(client.normalised);
  return true;
}

function judgeFact(fact: Item, client: Review): Claim {
  const q = fact.evidence?.quote ?? "";
  const base = { text: q };
  if (POLICY.has(fact.decisionId))
    return {
      ...base,
      verdict: "unchecked",
      reason: "This is set in your quote, not something the client asks for.",
    };

  const asked = client.clientAsked.find((i) => sameThing(fact, i.title, i.evidence?.quote));
  if (asked?.evidence)
    return {
      ...base,
      verdict: "not_in_message",
      reason: `The client asked about "${asked.evidence.quote}". They didn't request it.`,
      client: asked.evidence,
    };
  const no = client.notIncluded.find(
    (x) => x.evidence && sameThing(fact, x.text, x.evidence.quote),
  );
  if (no?.evidence)
    return {
      ...base,
      verdict: "not_in_message",
      reason: `The client said no: "${no.evidence.quote}".`,
      client: no.evidence,
    };

  const mine = facts(client).filter((i) => sameFact(fact, i));
  const plain = mine.find((i) => i.label === "confirmed" && valueMatches(fact, i));
  if (plain?.evidence)
    return {
      ...base,
      verdict: "supported",
      reason: `The client wrote "${plain.evidence.quote}".`,
      client: plain.evidence,
    };
  // "Modern website" when the client also wrote "modern": a restatement, not a new claim
  const echo = mine.find(
    (i) =>
      fact.label === "unclear" &&
      i.label === "unclear" &&
      canonText(i.evidence?.quote ?? "").includes(canonText(q)),
  );
  if (echo?.evidence)
    return {
      ...base,
      verdict: "supported",
      reason: `The client wrote "${echo.evidence.quote}" (still vague: it stays a question).`,
      client: echo.evidence,
    };
  const careful = mine.find((i) => i.careful && i.careful !== "stated");
  if (careful?.evidence)
    return {
      ...base,
      verdict: "not_in_message",
      reason: `The client only wrote "${careful.evidence.quote}".`,
      client: careful.evidence,
    };
  const vague = mine.find((i) => i.label === "unclear");
  if (vague?.evidence)
    return {
      ...base,
      verdict: "not_in_message",
      reason:
        fact.decisionId === "deadline"
          ? `The client wrote "${vague.evidence.quote}", no date given.`
          : `The client only wrote "${vague.evidence.quote}", nothing exact.`,
      client: vague.evidence,
    };
  const different = mine.find((i) => i.label === "confirmed");
  if (different?.evidence)
    return {
      ...base,
      verdict: "not_in_message",
      reason: `The client wrote "${different.evidence.quote}", not this.`,
      client: different.evidence,
    };
  return { ...base, verdict: "not_in_message", reason: "The client never mentioned this." };
}

/**
 * Is this the same thing the client asked about or said no to? A feature by its
 * name; anything else by its head word ("logo" in "Logo for tea brand"), so a
 * shared "tea brand" never makes a logo the packaging they asked about.
 */
function sameThing(fact: Item, title?: string, quote?: string): boolean {
  if (fact.decisionId === "features" && fact.title && fact.title === title) return true;
  const head = words(fact.evidence?.quote ?? "")[0];
  return Boolean(head) && words(`${title ?? ""} ${quote ?? ""}`).includes(head);
}

/** A part with no fact the rules know: judge it by whether its words are in the message. */
function judgeWords(part: string, client: Review): Claim {
  const ws = words(part);
  if (ws.length === 0)
    return { text: part, verdict: "unchecked", reason: "Nothing here to check against." };
  const theirs = new Set(words(client.original));
  const found = ws.filter((w) => theirs.has(w));
  if (found.length === ws.length) {
    const at = canonText(client.original).indexOf(found[0]);
    return {
      text: part,
      verdict: "supported",
      reason: "The client used these words.",
      client:
        at >= 0
          ? {
              span: { start: at, end: at + found[0].length },
              quote: client.original.slice(at, at + found[0].length),
              source: "rules",
              verified: true,
            }
          : undefined,
    };
  }
  if (found.length === 0)
    return {
      text: part,
      verdict: "not_in_message",
      reason: `The client never mentioned "${part.replace(/^[\s(]+|[\s).]+$/gu, "")}".`,
    };
  return {
    text: part,
    verdict: "unchecked",
    reason: `Only some of these words are in the client's message ("${found.join('", "')}").`,
  };
}

const RANK: Record<Verdict, number> = { supported: 0, unchecked: 1, not_in_message: 2 };

function judgePart(part: string, label: string | undefined, client: Review): Claim {
  // read the label with the value, so "Deadline: 2 weeks" is a deadline
  if (label && POLICY_LABEL.test(label))
    return {
      text: part,
      verdict: "unchecked",
      reason: "This is set in your quote, not something the client asks for.",
    };
  const r = analyse(label ? `${label}: ${part}` : part);
  // the brief's own "Label:" is not a fact about the client
  const found = facts(r).filter((i) => i.decisionId !== "other");
  if (found.length === 0) return judgeWords(part, client);
  const judged = found.map((f) => judgeFact(f, client));
  // "Payments: UPI and cards": if only the label names a fact, the part must
  // still stand on its own words ("cards" isn't in the client's message)
  const partStart = label ? label.length + 2 : 0;
  const onLabel = (f: Item) =>
    (f.evidence?.span.end ?? 0) <= partStart ||
    ((f.evidence?.span.start ?? 0) < partStart && f.count === undefined && !f.normalised);
  if (found.every(onLabel)) judged.push(judgeWords(part, client));
  return judged.sort((a, b) => RANK[b.verdict] - RANK[a.verdict])[0];
}

export function checkBrief(clientMessage: string, brief: string): PenResult {
  const review = analyse(clientMessage);
  const claims: Claim[] = [];
  for (const raw of brief.split(/\r?\n/u)) {
    if (!raw.trim()) continue;
    const { label, value } = splitLine(raw);
    // "UPI and cards", "logo, business cards, menu design": each part must stand
    // (a comma inside a number, "₹40,000", is not a list)
    const parts = value.split(/\s*(?:,(?!\d)|;|\/|&|\band\b|\baur\b)\s*/iu).filter((p) => p.trim());
    const judged = (parts.length > 1 ? parts : [value]).map((p) => judgePart(p, label, review));
    const worst = judged.sort((a, b) => RANK[b.verdict] - RANK[a.verdict])[0];
    claims.push({ ...worst, text: raw.trim() });
  }
  const tally = { supported: 0, not_in_message: 0, unchecked: 0 };
  for (const c of claims) tally[c.verdict]++;
  return { claims, tally, review };
}

/** "Corrections list": what to fix in the brief, in plain text. */
export function correctionsList(result: PenResult): string {
  const lines = result.claims
    .filter((c) => c.verdict !== "supported")
    .map((c) =>
      c.verdict === "not_in_message"
        ? `- Remove or confirm: "${c.text}". ${c.reason}`
        : `- Check by hand: "${c.text}". ${c.reason}`,
    );
  const t = result.tally;
  return `${t.supported} supported · ${t.not_in_message} not in the client's message · ${t.unchecked} unchecked\n\n${
    lines.length ? lines.join("\n") : "Nothing to correct."
  }`;
}
