/*
 * careful.ts — read what the client meant, not just what they named.
 *
 * Naming a thing is not asking for it. After the rules have found what the
 * client named, this pass reads the words around each thing, one clause at a
 * time, and decides how it was said:
 *
 *   off_text     "same as last time", "as discussed", "jaisa pehle": points at a
 *                chat we can't see. Unclear, and it needs to be put in writing.
 *   not_wanted   "no login needed", "we don't need a blog", "nahi chahiye":
 *                taken out of the brief and listed under Not included.
 *   conditional  "only if budget allows", "if time permits": Unclear, with the
 *                condition quoted.
 *   maybe        "maybe a brand guide" with nothing the rules know after it.
 *                (A hedge on something the rules found is hedge.ts's job.)
 *   asked        "Can you also do SEO?", "Thumbnail? Do you do those?": the
 *                client asked you a question. It goes to "Client asked you",
 *                not into the brief.
 *
 * Clauses split only on sentence punctuation, new lines, semicolons and
 * ", but" (clauses.ts), so a cue never reaches across sentences.
 */
import type { Canon } from "../canon";
import type { Careful, Hit, Span, VagueFlag } from "../types";
import { clauseAt, type Clause } from "./clauses";
import { B, E, overlaps, rx, scan } from "./scan";

export type Exclusion = { span: Span; text: string; why: string };

export type CarefulResult = {
  hits: Hit[];
  asked: Hit[];
  excluded: Exclusion[];
  flags: VagueFlag[];
};

const W = "[\\p{L}\\p{N}'&-]+";

const OFF_TEXT = rx(
  `${B}(?:` +
    [
      `same(?: ${W}){0,2} as (?:the |our |my |your |in the |in our )?(?:last|before|previous|old|earlier|usual|pehle)(?: ${W}){0,4}`,
      `(?:as|like|what) (?:we |i |you )?(?:discussed|talked|spoke|agreed|mentioned|decided|said)(?: about)?(?: (?:earlier|before|yesterday|last time|today|(?:on|in|during) (?:the |our )?(?:${W} ){0,2}(?:call|phone|whatsapp|meeting|chat)))?`,
      `(?:that|which|the ones?|like the ones?|what) (?:i|we) (?:sent|showed|shared|gave|forwarded)(?: (?:you|u|to you))?(?: (?:earlier|before|yesterday|last week|last time|on whatsapp))?`,
      `as per (?:our |the |my )?(?:last |earlier |previous |yesterday's )?(?:call|conversation|discussion|chat|talk|meeting)`,
      `like (?:before|last time|the last one|the old one)`,
      `(?:jaisa|jaise|jaisi) pehle`,
      `pehle (?:jaisa|jaise|jaisi|wala|wali|wale)`,
      `(?:jo|jaisa|jaise) (?:call|phone) pe`,
      `call pe (?:bataya|baat|discuss)`,
      `pichli baar`,
    ].join("|") +
    `)${E}`,
);

/** Cues that come before the unwanted thing: "no login", "we don't need a blog". */
const NOT_BEFORE = rx(
  `${B}(?:no need (?:for|of)|(?:don't|dont|do not|won't|will not) (?:need|want|require)|without(?: any)?|skip(?: the)?|excluding|exclude|no)${E}`,
);
/** Cues that come after it: "voiceover not required", "login nahi chahiye". */
const NOT_AFTER = rx(
  `${B}(?:(?:is |are )?(?:not|isn't|aren't) (?:required|needed|necessary|wanted)|(?:nahi|nahin|nai) (?:chahiye|chaiye|chahie)|(?:ki )?(?:zarurat|zaroorat|jarurat|jaroorat) (?:nahi|nahin|nai)(?: hai)?|not this time)${E}`,
);
/** "no problem", "no rush", "no later than": not a thing they don't want. */
const NOT_A_THING =
  /^(?:problem|problems|rush|hurry|worries|worry|issue|issues|idea|doubt|matter|later|more|less|one|limit|budget|constraint|constraints|pressure|stress|clue|it|this|that|them|anything|much|too|other)$/iu;

const CONDITION = rx(
  `${B}(?:` +
    [
      `only if(?: ${W})*`,
      `if (?:the |our |my )?budget (?:allows|permits)(?: it)?`,
      `if (?:it |that )?(?:fits|is within|comes within) (?:in |into )?(?:the |our |my )?budget`,
      `if (?:time permits|time allows|there is time|there's time|we have time)(?: ${W}){0,3}`,
      `if (?:the |our |my |it |that )?(?:${W} )?(?:allows|permits|is right|works out|is ok|is okay|is fine|is cheap|isn't too (?:costly|expensive)|is not too (?:costly|expensive))`,
      `depending on (?:the )?(?:cost|budget|price|time)`,
      `if (?:it )?(?:doesn't|does not|won't|will not) cost (?:extra|more|much)`,
      `agar budget(?: ${W}){0,3}`,
      `budget (?:ho|rahe|bache|bacha) (?:to|toh)`,
    ].join("|") +
    `)${E}`,
);

/** A bare hedge with a thing after it that no rule knows: "maybe a brand guide". */
const BARE_HEDGE = rx(`${B}(?:maybe|may be|perhaps|possibly|probably|shayad|shaayad)${E}`);
/** A hedge that ends the clause: "Reels too maybe.", "Class timetable maybe." */
const END_HEDGE =
  /\s+(?:(?:too|also|bhi)\s+)?(?:maybe|perhaps|probably|possibly|shayad)\s*[.!?]*$/iu;
const NOT_AN_OBJECT =
  /^(?:need|needs|want|wants|be|is|are|have|has|we|i|you|it|also|later|not|next|in|this|that|tomorrow|today|by|around|after|before|on|at|for|to|more|less|some|we'll|i'll|you|baad|kal|abhi|[\p{N}].*)$/iu;

const QUESTION_START = /^(?:can|could|would|will|do|does|is|are|kya)\b/iu;
const MORE = /\b(?:also|too|as well|bhi|additionally|extra|included|part of)\b/iu;
const ABOUT_YOU = /\bdo you (?:also )?(?:do|offer|make|provide|handle)\b/iu;
const ASK_VERB =
  /\b(?:do|make|build|design|create|add|set up|setup|handle|offer|provide|write|manage|include|give|edit|shoot)\s+/giu;

const SKIP_WORDS = new Set(["a", "an", "the", "any", "some", "our", "my", "us", "me"]);
const STOP_WORDS =
  /^(?:please|pls|plz|needed|required|for|in|inside|on|at|this|that|as|too|also|after|before|with|from|to|and|or|but|ka|ki|ke|abhi|this time|bhi)$/iu;

/** Up to `max` words of the original after `from`, skipping articles, stopping at stop words. */
function objectAfter(original: string, from: number, end: number, max = 4): Span | undefined {
  const re = /[\p{L}\p{N}'&-]+/gu;
  re.lastIndex = from;
  let start: number | undefined;
  let last: number | undefined;
  let taken = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(original)) !== null && m.index < end) {
    const between = original.slice(last ?? from, m.index);
    if (/[,;:?!.]/u.test(between)) break;
    const w = m[0];
    if (start === undefined && SKIP_WORDS.has(w.toLowerCase())) continue;
    if (STOP_WORDS.test(w)) break;
    if (start === undefined) start = m.index;
    last = m.index + w.length;
    if (++taken >= max) break;
  }
  return start !== undefined && last !== undefined ? { start, end: last } : undefined;
}

const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const trimEnd = (original: string, cl: Clause) => {
  let end = cl.end;
  while (end > cl.start && /[\s.!?।,]/u.test(original[end - 1])) end--;
  return end;
};
const inClause = (cl: Clause, s: Span) => cl.start <= s.start && s.end <= cl.end;
const quote = (original: string, s: Span) => original.slice(s.start, s.end);

function carefulHit(
  original: string,
  span: Span,
  careful: Careful,
  title: string,
  why: string,
  decisionId = "other",
): Hit {
  // a core decision keeps its own title ("Style"); only loose things get one here
  return {
    decisionId,
    group: decisionId === "style" ? "what" : "other",
    span,
    strength: "vague",
    rule: `careful:${careful}`,
    why,
    value: quote(original, span),
    title: decisionId === "other" ? title : undefined,
    careful,
  };
}

const KINDS_TO_READ = new Set(["deliverable", "features", "other"]);
const isThing = (h: Hit) => KINDS_TO_READ.has(h.decisionId);

export function readCarefully(
  original: string,
  c: Canon,
  cl: Clause[],
  input: Hit[],
): CarefulResult {
  let hits = [...input];
  const asked: Hit[] = [];
  const excluded: Exclusion[] = [];
  const flags: VagueFlag[] = [];
  const flag = (span: Span, term: string, decisionId: string, why: string) =>
    flags.push({ span, term, decisionId, why });

  /* 1. Off-text: "same as last time". Anything named inside it is not a fact here. */
  for (const m of scan(c, OFF_TEXT)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    // start at the clause if nothing they named comes before the cue ("Colours same as…")
    const before = hits.some(
      (h) =>
        h.strength === "definite" && h.span.start >= clause.start && h.span.end <= m.span.start,
    );
    const start = before ? m.span.start : clause.start;
    // stop at a comma, so "As per our last conversation, 8 pages" keeps "8 pages"
    const comma = original.slice(m.span.end, clause.end).search(/,/u);
    const end = comma >= 0 ? m.span.end + comma : trimEnd(original, clause);
    const span = { start, end };
    hits = hits.filter((h) => !overlaps(h.span, span));
    const cue = quote(original, m.span);
    const why = `Marked Unclear because "${cue}" points to an earlier chat that isn't in this message. Get it in writing.`;
    const isStyle = /colou?r|font|style|look|design|theme/iu.test(quote(original, span));
    hits.push(
      carefulHit(
        original,
        span,
        "off_text",
        "Not in this message",
        why,
        isStyle ? "style" : "other",
      ),
    );
    flag(span, cue, isStyle ? "style" : "other", why);
  }

  /* 2. Not wanted: take it out of the brief and say why. */
  const exclude = (span: Span, cue: string) => {
    const named = hits.filter((h) => isThing(h) && overlaps(h.span, span));
    const why = `Left out because the client wrote "${quote(original, span)}".`;
    if (named.length === 0) {
      const obj = quote(original, span).replace(new RegExp(cue, "iu"), "").trim();
      excluded.push({ span, text: obj || quote(original, span), why });
    }
    for (const h of named) excluded.push({ span, text: h.title ?? quote(original, h.span), why });
    hits = hits.filter((h) => !named.includes(h));
  };
  for (const m of scan(c, NOT_BEFORE)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    let obj = objectAfter(original, m.span.end, clause.end);
    if (!obj) continue;
    const first = words(quote(original, obj))[0] ?? "";
    if (NOT_A_THING.test(first)) continue;
    // "a blog or a newsletter": one cue, a list of things
    for (;;) {
      const rest = original.slice(obj.end, clause.end);
      const join = rest.match(/^\s*(?:,|or|and|aur|ya|nor)\s+/iu);
      if (!join) break;
      const next = objectAfter(original, obj.end + join[0].length, clause.end);
      if (!next) break;
      obj = { start: obj.start, end: next.end };
    }
    const tail = original.slice(obj.end, clause.end).match(/^\s+(?:needed|required|necessary)\b/iu);
    const span = { start: m.span.start, end: obj.end + (tail ? tail[0].length : 0) };
    // a plain "no" needs a thing the rules know, a "needed" after it, or the start of the clause
    if (/^no$/iu.test(m.text)) {
      const knows = hits.some((h) => isThing(h) && overlaps(h.span, obj!));
      const atStart = m.span.start === clause.start;
      if (!knows && !tail && !atStart) continue;
    }
    exclude(span, quote(original, m.span));
  }
  for (const m of scan(c, NOT_AFTER)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    const named = hits
      .filter((h) => isThing(h) && h.span.start >= clause.start && h.span.end <= m.span.start)
      .filter((h) => words(original.slice(h.span.end, m.span.start)).length <= 3);
    let start: number;
    if (named.length > 0) start = Math.min(...named.map((h) => h.span.start));
    else {
      const lead = original.slice(clause.start, m.span.start);
      const ws = [...lead.matchAll(/[\p{L}\p{N}'&-]+/gu)].slice(-3);
      if (ws.length === 0) continue;
      start = clause.start + ws[0].index!;
    }
    const after = original.slice(m.span.end, clause.end).match(/^\s+(?:abhi|for now|yet)\b/iu);
    exclude({ start, end: m.span.end + (after ? after[0].length : 0) }, quote(original, m.span));
  }

  /* 3. Conditional: "a gallery only if budget allows". Unclear, condition quoted. */
  for (const m of scan(c, CONDITION)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    const end = trimEnd(original, clause);
    const condEnd = Math.min(end, m.span.end);
    const condition = quote(original, { start: m.span.start, end: condEnd });
    const atStart = words(original.slice(clause.start, m.span.start)).length === 0;
    const named = hits.filter(
      (h) =>
        isThing(h) &&
        inClause(clause, h.span) &&
        (atStart ? h.span.start >= condEnd : h.span.end <= m.span.start),
    );
    const why = `Marked Unclear because the client made it depend on something: "${condition}".`;
    if (named.length === 0) {
      const span = { start: clause.start, end };
      hits.push(carefulHit(original, span, "conditional", "Possible extra", why));
      flag(span, condition, "other", why);
      continue;
    }
    hits = hits.map((h) => {
      if (!named.includes(h)) return h;
      const span = atStart
        ? { start: m.span.start, end: h.span.end }
        : { start: h.span.start, end };
      flag(span, condition, h.decisionId, why);
      return {
        ...h,
        span,
        strength: "vague" as const,
        rule: `careful:${h.rule}`,
        why,
        careful: "conditional" as const,
      };
    });
    // "only if budget allows" is not a budget the client gave
    hits = hits.filter(
      (h) =>
        !(
          h.strength === "vague" &&
          !h.careful &&
          overlaps(h.span, { start: m.span.start, end: condEnd })
        ),
    );
  }

  /* 4. A bare hedge: "maybe a brand guide", with nothing the rules know after it. */
  for (const m of scan(c, BARE_HEDGE)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    if (hits.some((h) => h.careful && overlaps(h.span, m.span))) continue;
    const obj = objectAfter(original, m.span.end, clause.end, 3);
    if (!obj) continue;
    if (NOT_AN_OBJECT.test(words(quote(original, obj))[0] ?? "")) continue;
    if (hits.some((h) => overlaps(h.span, obj))) continue;
    const span = { start: m.span.start, end: obj.end };
    const why = `Marked Unclear because the client wrote "${quote(original, m.span)}" before it, so it may not be wanted.`;
    hits.push(carefulHit(original, span, "maybe", "Possible extra", why));
    flag(span, quote(original, m.span), "other", why);
  }

  /* 4b. A hedge that ends the clause: "Reels too maybe." */
  for (const clause of cl) {
    const m = clause.text.match(END_HEDGE);
    if (!m || m.index === undefined) continue;
    const cueStart = clause.start + m.index + m[0].search(/\S/u);
    const cue = original.slice(cueStart, trimEnd(original, clause));
    const why = `Marked Unclear because the client wrote "${cue.trim()}", so it may not be wanted.`;
    // the main thing they want is never hedged by a trailing "maybe" on its own clause
    const main0 = hits.find((h) => h.decisionId === "deliverable");
    const named = hits.filter((h) => isThing(h) && !h.careful && inClause(clause, h.span));
    const own = named.filter((h) => h !== main0);
    if (own.length > 0) {
      hits = hits.map((h) => {
        if (!own.includes(h)) return h;
        const span = { start: h.span.start, end: trimEnd(original, clause) };
        flag(span, cue.trim(), h.decisionId, why);
        return {
          ...h,
          span,
          strength: "vague" as const,
          rule: `hedge:${h.rule}`,
          why,
          careful: "maybe" as const,
        };
      });
      continue;
    }
    if (named.length > 0) continue;
    const lead = words(original.slice(clause.start, cueStart));
    if (lead.length === 0 || lead.length > 5) continue;
    const span = { start: clause.start, end: trimEnd(original, clause) };
    hits.push(carefulHit(original, span, "maybe", "Possible extra", why));
    flag(span, cue.trim(), "other", why);
  }

  /* 5. Asked: "Can you also do SEO?" is a question for you, not a request. */
  const main = hits.find(
    (h) => h.decisionId === "deliverable" && !isAskedClause(original, cl, h.span),
  );
  for (const clause of cl) {
    if (!isAskedClause(original, cl, clause)) continue;
    const named = hits.filter(
      (h) =>
        (isThing(h) || h.decisionId === "content") &&
        inClause(clause, h.span) &&
        h !== main &&
        h.careful !== "off_text",
    );
    const why =
      "The client asked whether you do this. It isn't part of the job until you both agree.";
    if (named.length > 0) {
      for (const h of named) asked.push({ ...h, strength: "vague", careful: "asked", why });
      hits = hits.filter((h) => !named.includes(h));
      continue;
    }
    // nothing the rules know: take the object of the verb ("make the registration form")
    const text = original.slice(clause.start, clause.end);
    let obj: Span | undefined;
    for (const v of text.matchAll(ASK_VERB)) {
      const o = objectAfter(original, clause.start + v.index + v[0].length, clause.end);
      const first = o ? (words(quote(original, o))[0] ?? "") : "";
      if (o && !NOT_A_THING.test(first) && !/^(?:you|i|we|those|these)$/iu.test(first)) {
        obj = o;
        break;
      }
    }
    // "Is colour grading included?"
    const inc = text.match(
      /^(?:is|are|will|would)\s+(?:the\s+|a\s+|an\s+)?(.+?)\s+(?:be\s+)?(?:included|part of)/iu,
    );
    if (!obj && inc?.[1] && words(inc[1]).length <= 4) {
      const start = clause.start + text.indexOf(inc[1]);
      obj = { start, end: start + inc[1].length };
    }
    if (!obj) continue;
    asked.push(carefulHit(original, obj, "asked", "They asked", why));
  }

  return { hits, asked, excluded, flags };
}

/** A clause that asks you for something extra: "Can you also…?", "Thumbnail?". */
function isAskedClause(original: string, cl: Clause[], s: Span): boolean {
  const clause = clauseAt(cl, s.start);
  if (!clause) return false;
  const text = clause.text;
  const question = /\?\s*$/u.test(text) || QUESTION_START.test(text);
  if (!question) return false;
  if (MORE.test(text) || ABOUT_YOU.test(text)) return true;
  // a bare noun asked on its own: "Thumbnail?"
  return /\?\s*$/u.test(text) && words(text).length <= 3 && !QUESTION_START.test(text);
}
