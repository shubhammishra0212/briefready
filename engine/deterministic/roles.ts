/*
 * roles.ts — who does what: who supplies content, who approves, and what
 * "done" means (file formats, hand-over).
 *
 * These are short fixed patterns. When none match, the decision stays Missing
 * and becomes a question; we never guess who owns the content.
 */
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { B, E, rx, scan } from "./scan";

const ASSETS =
  "(?:photos?|pictures?|images?|pics|content|text|texts|logo|videos?|footage|details|data|material|info|copy|clips?|script|numbers|figures|फोटो|फ़ोटो|फोटोज़|तस्वीरें|कंटेंट|टेक्स्ट|वीडियो)";
const I = "(?:i|we|i'll|we'll|i will|we will|i can|we can|main|hum|mai|मैं|हम)";
const GIVE =
  "(?:will\\s+)?(?:send|provide|give|share|supply|arrange|upload|de dunga|de denge|bhej dunga|bhej denge|bhejunga|bhejenge|dunga|denge|de dungi|bhej dungi|भेजूंगा|भेजूँगा|भेजूंगी|भेजेंगे|भेज दूंगा|भेज देंगे|दूंगा|दूँगा|देंगे)";
/** Someone other than the freelancer: "our director Mr. Saxena", "my co-founder and I", "Bride's family". */
const WHO =
  "(?:(?:my|our|the|mere|hamare)\\s+(?:[\\p{L}.'-]+\\s+){0,3}?|[\\p{L}]+'s\\s+(?:[\\p{L}-]+\\s+)?)(?:and\\s+i\\s+)?";

type Rule = {
  decisionId: "content" | "approver" | "done";
  rule: string;
  value: string;
  re: RegExp;
};

const RULES: Rule[] = [
  {
    decisionId: "content",
    rule: "content:client-gives",
    value: "Client provides",
    re: rx(
      `${B}${I}\\s+${GIVE}\\s+(?:you\\s+|u\\s+|aapko\\s+)?(?:the\\s+|all\\s+|sab\\s+)?${ASSETS}${E}`,
    ),
  },
  {
    decisionId: "content",
    rule: "content:client-gives",
    value: "Client provides",
    re: rx(`${B}${ASSETS}\\s+${I}\\s+(?:can\\s+)?${GIVE}${E}`),
  },
  {
    decisionId: "content",
    rule: "content:client-has",
    value: "Client provides",
    re: rx(
      `${B}(?:i|we)\\s+(?:already\\s+)?(?:have|got)\\s+(?:the\\s+|all\\s+|our\\s+|my\\s+)?${ASSETS}${E}`,
    ),
  },
  {
    decisionId: "content",
    rule: "content:client-has",
    value: "Client provides",
    re: rx(`${B}${ASSETS}\\s+(?:ready|available|mere paas|hamare paas|hai mere paas)${E}`),
  },
  {
    decisionId: "content",
    rule: "content:you-make",
    value: "You provide",
    re: rx(
      `${B}(?:you|u|aap|tum)\\s+(?:will\\s+|can\\s+|have to\\s+|should\\s+)?(?:write|create|make|arrange|handle|do|banao|likho)\\s+(?:the\\s+|all\\s+)?${ASSETS}${E}`,
    ),
  },
  {
    decisionId: "content",
    rule: "content:you-make",
    value: "You provide",
    re: rx(
      `${B}${ASSETS}\\s+(?:you|u|aap)\\s+(?:will\\s+|can\\s+)?(?:write|create|make|handle|do)${E}`,
    ),
  },

  {
    decisionId: "approver",
    rule: "approver:named",
    value: "Someone else approves",
    re: rx(
      `${B}(?:my|our|mere|hamare)\\s+(?:partner|boss|manager|dad|father|papa|brother|bhai|bhaiya|wife|husband|team|owner|director|founder|ceo|mom|mother|sir|client|uncle)\\s+(?:will|would|has to|needs to|should|ko|ki)\\s+(?:decide|approve|check|see|finali[sz]e|confirm|review|pasand|dekhenge|batayenge)${E}`,
    ),
  },
  {
    decisionId: "approver",
    rule: "approver:named",
    value: "Someone else approves",
    re: rx(
      `${B}${WHO}(?:will|would|has to|have to|needs to|need to|should|must)\\s+(?:both\\s+|also\\s+)?(?:approve|review|sign off|finali[sz]e|decide|confirm)${E}`,
    ),
  },
  {
    decisionId: "approver",
    rule: "approver:self",
    value: "Client approves",
    re: rx(
      `${B}(?:i|i'll|i will|main|mai)\\s+(?:will\\s+)?(?:approve|decide|finali[sz]e|take the final call|make the final call)${E}`,
    ),
  },
  {
    decisionId: "approver",
    rule: "approver:final-call",
    value: "Named in message",
    re: rx(
      `${B}final\\s+(?:call|decision|approval|say)\\s+(?:is\\s+|will be\\s+)?(?:mine|by\\s+[\\p{L}]+|with\\s+[\\p{L}]+|from\\s+[\\p{L}]+)${E}`,
    ),
  },

  {
    decisionId: "done",
    rule: "done:defined",
    value: "Stated",
    re: rx(`${B}(?:done|complete|finished|final)\\s+(?:when|means|once)${E}[^.\\n]{0,60}`),
  },
  {
    decisionId: "done",
    rule: "done:files",
    value: "Files stated",
    re: rx(
      `${B}(?:source files?|open files?|editable files?|working files?|project files?|raw files?|figma files?|psd|\\.ai file|ai file|svg|png and svg|mp4|4k|1080p|vertical 9:16|9:16|16:9)${E}`,
    ),
  },
  {
    decisionId: "done",
    rule: "done:handover",
    value: "Hand-over stated",
    re: rx(
      `${B}(?:hand over|handover|transfer)\\s+(?:the\\s+)?(?:login|admin|access|website|domain|files)${E}`,
    ),
  },
];

export function findRoles(original: string, c: Canon): Hit[] {
  const hits: Hit[] = [];
  for (const r of RULES) {
    for (const m of scan(c, r.re)) {
      if (
        hits.some(
          (h) =>
            h.decisionId === r.decisionId && h.span.start < m.span.end && m.span.start < h.span.end,
        )
      )
        continue;
      const quote = original.slice(m.span.start, m.span.end).trim();
      hits.push({
        decisionId: r.decisionId,
        group: r.decisionId === "content" ? "content" : "roles",
        span: m.span,
        strength: "definite",
        rule: r.rule,
        why: `Confirmed because the client wrote "${quote}".`,
        value: r.value,
      });
    }
  }
  return hits.sort((a, b) => a.span.start - b.span.start);
}
