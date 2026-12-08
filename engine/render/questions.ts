/*
 * questions.ts — up to five questions, ranked by how much each gap blocks work.
 *
 * Questions are fixed templates with slots. An Unclear question quotes the
 * client's own word back ("You mentioned "quickly". By what date…?"). Each
 * question remembers the word that raised it, so Reply In Their Words can place
 * it right after that word.
 */
import { ASK } from "../label";
import type { DeliverableKind, Item, Question } from "../types";

export const MAX_QUESTIONS = 5;
/** "Same as last time" can hide whole requirements, so it is asked early. */
const OFF_TEXT_RANK = 3.5;

const NOUN: Record<DeliverableKind, string> = {
  website: "pages",
  app: "screens",
  logo: "logo concepts",
  video: "videos",
  social: "posts",
  print: "designs",
  other: "items",
};

/** Kind-specific wording where the generic question would read oddly. */
const BY_KIND: Partial<Record<DeliverableKind, Partial<Record<string, string>>>> = {
  logo: {
    features: "Where will the logo be used: signboard, social media, packaging, all of these?",
    done: "Which files do you need at the end: PNG, SVG, source files?",
  },
  video: {
    features: "Where will it be posted, and in what shape (for example, 9:16 reels)?",
    done: "What should the final files be: format, size, with or without subtitles?",
  },
  social: {
    features: "Which platforms, and how many posts a week?",
  },
  print: {
    features: "What size should it be, and is it for print or for screens?",
    done: "Which files do you need at the end: print-ready PDF, source files?",
  },
  website: {
    quantity: "How many pages do you need, and which ones?",
  },
  app: {
    features: "What must the app do? For example: orders, bookings, accounts?",
  },
};

/** The question for something said carefully, quoting the client's words back. */
export function carefulQuestion(item: Item): string {
  const q = item.evidence?.quote ?? "";
  if (item.careful === "off_text")
    return `You wrote "${q}". I can't see our earlier chat here, so could you write it out?`;
  if (item.careful === "conditional")
    return `You wrote "${q}". Shall I price it separately, so you can decide?`;
  return `You wrote "${q}". Should that be part of this job?`;
}

export function buildQuestions(
  items: Item[],
  kind: DeliverableKind | null,
  /** Questions raised elsewhere, such as "Because you wrote…" gates. */
  extra: Question[] = [],
): { questions: Question[]; askLater: Question[] } {
  const noun = NOUN[kind ?? "other"];
  const mainDeliverable = items.find(
    (i) => i.decisionId === "deliverable" && i.label === "confirmed",
  );
  const all: Question[] = [];

  for (const d of ASK) {
    const item = items.find((i) => i.decisionId === d.id && !i.hedged);
    if (!item || item.label === "confirmed") continue;
    const special = kind ? BY_KIND[kind]?.[d.id] : undefined;
    let text: string;
    let anchor: number | undefined;
    let why: string;
    if (item.label === "unclear" && d.unclear && item.evidence) {
      text = d.unclear.replace("{quote}", item.evidence.quote).replace("{noun}", noun);
      anchor = item.evidence.span.end;
      why = item.why;
    } else {
      text = (special ?? d.missing ?? "").replace("{noun}", noun);
      // a missing count or style belongs right after the thing being made
      if ((d.id === "quantity" || d.id === "style") && mainDeliverable?.evidence) {
        anchor = mainDeliverable.evidence.span.end;
      }
      why = `Asked because the client didn't say: ${d.title.toLowerCase()}.`;
    }
    if (item.label === "unclear" && d.id === "quantity" && item.evidence) {
      text = `You mentioned "${item.evidence.quote}". How many exactly?`;
    }
    // "maybe by Friday" keeps the usual date question; an earlier chat or a condition doesn't
    if ((item.careful === "off_text" || item.careful === "conditional") && item.evidence) {
      text = carefulQuestion(item);
      anchor = item.evidence.span.end;
    }
    all.push({
      id: `q-${d.id}`,
      decisionId: d.id,
      text,
      rank: item.careful === "off_text" ? Math.min(d.rank ?? 99, OFF_TEXT_RANK) : (d.rank ?? 99),
      anchor,
      quotes: item.label === "unclear" ? item.evidence : undefined,
      why,
    });
  }

  // "Maybe a blog", "only if budget allows", "same as last time": ask about it, right after where they said it
  for (const item of items) {
    if (!item.hedged || !item.evidence) continue;
    const rank =
      item.careful === "off_text"
        ? OFF_TEXT_RANK
        : (ASK.find((d) => d.id === item.decisionId)?.rank ?? 6);
    all.push({
      id: `q-hedge-${item.evidence.span.start}`,
      decisionId: item.decisionId,
      text: carefulQuestion(item),
      rank: rank + 0.1,
      anchor: item.evidence.span.end,
      quotes: item.evidence,
      why: item.why,
    });
  }

  all.push(...extra);
  all.sort((a, b) => a.rank - b.rank);
  return { questions: all.slice(0, MAX_QUESTIONS), askLater: all.slice(MAX_QUESTIONS) };
}
