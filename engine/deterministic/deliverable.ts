/*
 * deliverable.ts — what the client wants made (website, logo, video…).
 *
 * The clipping is the deliverable word plus the client's own "for my saree shop"
 * tail, up to the end of the clause and at most five more words. Vague words
 * such as "modern" are left out of the clipping; they blur separately.
 */
import type { Canon } from "../canon";
import type { DeliverableKind, Hit } from "../types";
import { B, E, rx, scan } from "./scan";

const NOUNS: Record<DeliverableKind, string[]> = {
  website: [
    "website",
    "वेबसाइट",
    "websites",
    "web site",
    "site",
    "webpage",
    "web page",
    "landing page",
    "landing pages",
    "online store",
    "online shop",
    "e-commerce website",
    "ecommerce website",
    "e-commerce site",
    "ecommerce site",
    "web app",
    "webapp",
    "wordpress site",
    "wordpress website",
    "shopify store",
    "portfolio site",
    "portfolio website",
    "vebsite",
    "websit",
  ],
  app: [
    "app",
    "ऐप",
    "एप",
    "mobile app",
    "android app",
    "ios app",
    "iphone app",
    "application",
    "apps",
  ],
  logo: [
    "logo",
    "लोगो",
    "logos",
    "logo design",
    "brand identity",
    "branding",
    "brand kit",
    "visiting card",
    "visiting cards",
    "business card",
    "business cards",
  ],
  video: [
    "video",
    "वीडियो",
    "रील",
    "रील्स",
    "videos",
    "reel",
    "reels",
    "promo video",
    "ad film",
    "explainer video",
    "youtube video",
    "youtube videos",
    "shorts",
    "video editing",
    "animation",
    "motion graphics",
    "wedding film",
    "teaser",
    "trailer",
  ],
  social: [
    "social media posts",
    "instagram posts",
    "insta posts",
    "social media handling",
    "social media management",
    "social media creatives",
    "posts",
    "carousel",
    "carousels",
    "पोस्ट",
  ],
  print: [
    "poster",
    "posters",
    "banner",
    "banners",
    "flyer",
    "flyers",
    "brochure",
    "brochures",
    "menu card",
    "menu design",
    "catalogue",
    "catalog",
    "packaging",
    "label design",
    "pamphlet",
    "standee",
    "पोस्टर",
    "ब्रोशर",
  ],
  other: [
    "pitch deck",
    "pitch decks",
    "investor deck",
    "slide deck",
    "presentation",
    "presentations",
    "ppt",
  ],
};

const KIND_OF = new Map<string, DeliverableKind>();
for (const [kind, list] of Object.entries(NOUNS))
  for (const n of list) KIND_OF.set(n, kind as DeliverableKind);

/** Words allowed just before the noun to stay in the clipping (never vague ones). */
const LEFT =
  "(?:(?:e-?commerce|online|business|personal|portfolio|restaurant|company|wedding|product|promotional|promo|corporate|static|dynamic|instagram|youtube|new|one|single|small|shop|store|brand|event|real estate|clothing|saree|cafe|salon|gym|school|clinic)\\s+){0,2}";

const NOUN_ALT = [...KIND_OF.keys()]
  .sort((a, b) => b.length - a.length)
  .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

/** "for my saree shop", "of our clinic": up to 5 words, stops at clause punctuation. */
const TAIL =
  "(?:\\s+(?:for|of)\\s+(?:my|our|a|an|the|his|her|their|apni|apna|meri|mera|hamari|hamara)?\\s*(?:[\\p{L}\\p{N}'&-]+(?:\\s+|(?=[^\\p{L}\\p{N}]|$))){1,4})?";

const RE = rx(`${B}${LEFT}(${NOUN_ALT})${E}${TAIL}`);

const STOP_TAIL =
  /\s+(?:and|aur|with|by|before|in|on|to|that|which|jo|ki|ke|ka|please|pls|plz|need|want|chahiye)\b.*$/iu;

export function findDeliverables(original: string, c: Canon): Hit[] {
  const hits: Hit[] = [];
  for (const m of scan(c, RE)) {
    const noun = m.groups[0] ?? "";
    const start = m.span.start;
    let end = m.span.end;
    // drop a trailing function word the tail may have swallowed ("for my shop and")
    const raw = original.slice(start, end);
    const cut = raw.replace(STOP_TAIL, "").replace(/[\s,]+$/u, "");
    end = start + cut.length;
    // a bare "site" or "posts" needs some help to count (avoid "on site", "blog posts")
    if (
      (noun === "site" || noun === "posts" || noun === "पोस्ट" || noun === "application") &&
      cut.split(/\s+/).length < 2 &&
      // "a 5 page site" names it plainly
      !(
        noun === "site" &&
        /\d+\s*-?\s*pages?\s+$/iu.test(original.slice(Math.max(0, start - 12), start))
      )
    ) {
      continue;
    }
    const kind = KIND_OF.get(noun) ?? "other";
    hits.push({
      decisionId: "deliverable",
      group: "what",
      span: { start, end },
      strength: "definite",
      rule: `deliverable:${kind}`,
      why: `Confirmed because the client wrote "${original.slice(start, end)}".`,
      value: original.slice(start, end),
      kind,
    });
  }
  return hits;
}

export const DELIVERABLE_NOUNS = NOUNS;
