/*
 * counts.ts — "5 pages", "five reels", "3-4 logo concepts", "30 sec video".
 *
 * A number must stand alone ("5 pages" never matches inside "15 pages").
 * A range ("5-6 pages") is kept as the client's words but marked Unclear:
 * it isn't one number yet.
 */
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { B, E, rx, scan } from "./scan";

const WORD_NUM: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  fifty: 50,
  hundred: 100,
  ek: 1,
  teen: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
};

type NounInfo = { decisionId: string; noun: string };
const NOUNS: Record<string, NounInfo> = {};
const add = (decisionId: string, noun: string, words: string[]) => {
  for (const w of words) NOUNS[w] = { decisionId, noun };
};
add("quantity", "pages", ["pages", "page", "pg", "pgs", "webpages", "web pages", "पेज", "पन्ने"]);
add("quantity", "slides", ["slides", "slide"]);
add("quantity", "screens", ["screens", "screen"]);
add("quantity", "products", ["products", "product", "items", "skus", "sku"]);
add("quantity", "videos", [
  "videos",
  "video",
  "reels",
  "reel",
  "shorts",
  "short videos",
  "edits",
  "वीडियो",
  "रील",
  "रील्स",
]);
add("quantity", "posts", ["posts", "post", "creatives", "carousels", "stories", "पोस्ट"]);
add("quantity", "concepts", [
  "logo concepts",
  "concepts",
  "logo options",
  "options",
  "logos",
  "designs",
]);
add("quantity", "sections", ["sections", "section"]);
add("quantity", "languages", ["languages", "language"]);
add("quantity", "categories", ["categories", "category"]);
add("revisions", "revisions", [
  "revisions",
  "revision",
  "rounds of changes",
  "rounds of revisions",
  "changes",
]);
add("duration", "duration", [
  "minutes",
  "minute",
  "min",
  "mins",
  "seconds",
  "second",
  "sec",
  "secs",
]);

const NUM = `(\\d{1,4}|${Object.keys(WORD_NUM).join("|")})`;
const NOUN_ALT = Object.keys(NOUNS)
  .sort((a, b) => b.length - a.length)
  .join("|");
const ADJ =
  "(?:(?:more|extra|additional|different|separate|static|inner|main|short|long|logo|product|instagram|youtube)\\s+)?";

const RE = rx(`${B}${NUM}(?:\\s*(?:-|to|or|/)\\s*${NUM})?\\s*-?\\s*${ADJ}(${NOUN_ALT})${E}`);

function toNumber(s: string | undefined): number | undefined {
  if (!s) return undefined;
  if (/^\d+$/.test(s)) return Number(s);
  return WORD_NUM[s];
}

export function findCounts(original: string, c: Canon): Hit[] {
  const hits: Hit[] = [];
  for (const m of scan(c, RE)) {
    const [a, b, nounWord] = m.groups;
    const info = NOUNS[nounWord ?? ""];
    const n = toNumber(a);
    if (!info || n === undefined || n === 0) continue;
    const quote = original.slice(m.span.start, m.span.end);
    const isRange = b !== undefined;
    const title =
      info.decisionId === "duration"
        ? "Length"
        : info.decisionId === "revisions"
          ? "Revisions"
          : undefined;
    hits.push({
      decisionId: info.decisionId,
      group: info.decisionId === "revisions" ? "other" : "items",
      span: m.span,
      strength: isRange ? "vague" : "definite",
      rule: isRange ? "count:range" : "count",
      why: isRange
        ? `Marked Unclear because the client gave a range ("${quote}"), not one number.`
        : `Confirmed because the client wrote "${quote}".`,
      value: a,
      normalised: isRange ? undefined : `${n} ${info.noun}`,
      count: isRange ? undefined : n,
      noun: info.noun,
      title,
    });
  }
  return hits;
}
