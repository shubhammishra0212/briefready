/*
 * features.ts — what the client says it must do ("sell online", "booking",
 * "WhatsApp button"), platforms they name ("Shopify", "Instagram") and page
 * names they list ("Home, About, Contact").
 *
 * Each feature is cited with the client's own words. The display name
 * ("Selling online") is a fixed label from this table, never generated text.
 */
import type { Canon } from "../canon";
import type { Hit } from "../types";
import { type Clause, clauseAt } from "./clauses";
import { overlaps, phrases, rx, scan } from "./scan";

const FEATURES: Record<string, string[]> = {
  "Selling online": [
    "sell online",
    "selling online",
    "sell products online",
    "sell my products online",
    "online selling",
    "online orders",
    "order online",
    "take orders",
    "accept orders",
    "online ordering",
    "e-commerce",
    "ecommerce",
    "add to cart",
    "cart",
    "checkout",
    "online sale",
    "online bechna",
  ],
  Payments: [
    "payment gateway",
    "online payment",
    "online payments",
    "payments",
    "payment",
    "razorpay",
    "paytm",
    "upi",
    "stripe",
    "cash on delivery",
    "cod",
    "phonepe",
    "gpay",
    "google pay",
  ],
  Bookings: [
    "booking",
    "bookings",
    "appointment",
    "appointments",
    "reservation",
    "reservations",
    "table booking",
    "book online",
    "slot booking",
    "online booking",
  ],
  "Accounts / login": [
    "login",
    "log in",
    "sign up",
    "signup",
    "sign in",
    "user accounts",
    "user login",
    "register",
  ],
  "Contact form": ["contact form", "enquiry form", "inquiry form", "query form", "lead form"],
  Chat: [
    "whatsapp button",
    "whatsapp chat",
    "whatsapp integration",
    "live chat",
    "chatbot",
    "chat bot",
  ],
  Gallery: ["gallery", "photo gallery", "image gallery"],
  Blog: ["blog", "blogs"],
  SEO: ["seo", "google ranking", "rank on google", "google pe aaye", "google search"],
  "Admin panel": [
    "admin panel",
    "admin dashboard",
    "dashboard",
    "cms",
    "update it myself",
    "edit it myself",
  ],
  Languages: [
    "multi language",
    "multi-language",
    "multilingual",
    "bilingual",
    "hindi and english",
    "english and hindi",
    "hindi version",
  ],
  Delivery: ["home delivery", "shipping", "delivery charges"],
  "Order tracking": ["track orders", "order tracking", "track my order"],
  Newsletter: ["newsletter", "mailing list", "email signup"],
  Map: ["google map", "google maps", "location map", "map"],
  Reviews: ["reviews", "testimonials", "ratings"],
  "Domain & hosting": ["domain and hosting", "domain", "hosting"],
  "Social links": ["social media links", "instagram feed", "instagram link", "social links"],
  Search: ["search bar", "search option", "filters"],
  Subtitles: ["subtitles", "captions"],
  Music: ["background music", "bgm", "music"],
  Voiceover: ["voiceover", "voice over", "voice-over"],
  Thumbnail: ["thumbnail", "thumbnails"],
  Animation: ["logo animation", "animated logo", "intro animation"],
  "Responsive design": [
    "responsive",
    "mobile friendly",
    "mobile-friendly",
    "mobile responsive",
    "works on mobile",
  ],
};

const PLATFORMS = [
  "shopify",
  "wordpress",
  "wix",
  "webflow",
  "woocommerce",
  "squarespace",
  "godaddy",
  "android",
  "ios",
  "play store",
  "app store",
  "instagram",
  "facebook",
  "youtube",
  "whatsapp",
  "linkedin",
  "google my business",
  "figma",
  "canva",
  "framer",
];

const PAGE_NAMES = [
  "home",
  "homepage",
  "home page",
  "about",
  "about us",
  "contact",
  "contact us",
  "services",
  "service",
  "gallery",
  "shop",
  "products",
  "product page",
  "blog",
  "faq",
  "faqs",
  "testimonials",
  "pricing",
  "portfolio",
  "team",
  "our team",
  "careers",
  "cart",
  "checkout",
  "menu",
  "booking page",
  "landing",
];

const FEATURE_RE = Object.entries(FEATURES).map(([name, list]) => ({
  name,
  re: rx(phrases(list)),
}));
const PLATFORM_RE = rx(phrases(PLATFORMS));
const PAGE_RE = rx(phrases(PAGE_NAMES));

export function findFeatures(original: string, c: Canon): Hit[] {
  const all: Hit[] = [];
  for (const f of FEATURE_RE) {
    for (const m of scan(c, f.re)) {
      const quote = original.slice(m.span.start, m.span.end);
      all.push({
        decisionId: "features",
        group: "features",
        span: m.span,
        strength: "definite",
        rule: `feature:${f.name}`,
        why: `Confirmed because the client wrote "${quote}".`,
        value: quote,
        title: f.name,
      });
    }
  }
  // longest wins on overlap; one item per feature name (first mention)
  all.sort((a, b) => b.span.end - b.span.start - (a.span.end - a.span.start));
  const kept: Hit[] = [];
  for (const h of all) {
    if (kept.some((k) => overlaps(k.span, h.span) || k.title === h.title)) continue;
    kept.push(h);
  }
  return kept.sort((a, b) => a.span.start - b.span.start);
}

export function findPlatforms(original: string, c: Canon, taken: Hit[]): Hit[] {
  const hits: Hit[] = [];
  for (const m of scan(c, PLATFORM_RE)) {
    if (taken.some((t) => overlaps(t.span, m.span))) continue;
    const quote = original.slice(m.span.start, m.span.end);
    if (hits.some((h) => h.value?.toLowerCase() === quote.toLowerCase())) continue;
    hits.push({
      decisionId: "platform",
      group: "features",
      span: m.span,
      strength: "definite",
      rule: "platform",
      why: `The client named "${quote}".`,
      value: quote,
      title: "Platform they named",
    });
  }
  return hits;
}

/**
 * Page names count only when the clause talks about pages, or when two or more
 * are listed together, so "contact me" is not a Contact page.
 */
export function findPageNames(
  original: string,
  c: Canon,
  cl: Clause[],
): { names: Hit[]; listHit?: Hit } {
  const byClause = new Map<Clause, Hit[]>();
  for (const m of scan(c, PAGE_RE)) {
    const clause = clauseAt(cl, m.span.start);
    if (!clause) continue;
    const quote = original.slice(m.span.start, m.span.end);
    const h: Hit = {
      decisionId: "page_name",
      group: "items",
      span: m.span,
      strength: "definite",
      rule: "page-name",
      why: `The client listed "${quote}".`,
      value: quote,
    };
    byClause.set(clause, [...(byClause.get(clause) ?? []), h]);
  }
  const names: Hit[] = [];
  let listHit: Hit | undefined;
  for (const [clause, found] of byClause) {
    const talksPages = /(?<![\p{L}])(?:pages?|sections?|pg)(?![\p{L}])/iu.test(clause.text);
    if (!(talksPages || found.length >= 2)) continue;
    // without the word "pages", only a real list counts: "home, menu and contact",
    // not "a store for my shop with 50 products"
    if (!talksPages) {
      const sorted = [...found].sort((x, y) => x.span.start - y.span.start);
      const listed = sorted.every(
        (h, i) =>
          i === 0 ||
          /^\s*(?:,|&|\/|\+|and|aur)\s*(?:(?:the|a|an)\s+)?$/iu.test(
            original.slice(sorted[i - 1].span.end, h.span.start),
          ),
      );
      if (!listed) continue;
    }
    // "Pages: home, menu, about, order, contact": the list also holds names
    // we don't know ("order"). Count them too, but only as short plain items
    // next to known ones, in a clause that is about pages.
    const hs =
      talksPages && found.length >= 2
        ? [...found, ...listNeighbours(original, clause, found)]
        : found;
    hs.sort((x, y) => x.span.start - y.span.start);
    names.push(...hs);
    if (hs.length >= 2 && !listHit) {
      const start = hs[0].span.start;
      let end = hs[hs.length - 1].span.end;
      const after = /^\s*(?:pages?|sections?)(?![\p{L}])/iu.exec(original.slice(end));
      if (after) end += after[0].length;
      const quote = original.slice(start, end);
      listHit = {
        decisionId: "quantity",
        group: "items",
        span: { start, end },
        strength: "definite",
        rule: "count:named-pages",
        why: `Confirmed because the client listed the pages: "${quote}".`,
        value: quote,
        count: hs.length,
        noun: "pages",
        normalised: `${hs.length} pages, named`,
      };
    }
  }
  return { names: names.sort((a, b) => a.span.start - b.span.start), listHit };
}

/** Words that start a description, not a page name ("and a clean look"). */
const NOT_A_PAGE =
  /^(?:a|an|the|some|any|my|our|your|nice|good|clean|modern|simple|fast|quick|cheap|also|etc|more|other|others|all|pages?|sections?|website|site|app|need|want|with|by|for|in|on|to|is|are|be|should|must|will|can)$/iu;

/**
 * Items in the same comma / "and" list as the known page names, that are not
 * known names themselves: one or two plain words, no digits, not a
 * description. Stops at the first item that isn't like that.
 */
function listNeighbours(original: string, clause: Clause, known: Hit[]): Hit[] {
  const SEP = /\s*(?:,|&|\+|\/|\band\b)\s*/giu;
  const segs: { start: number; end: number }[] = [];
  let at = clause.start;
  const text = original.slice(clause.start, clause.end);
  SEP.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SEP.exec(text)) !== null) {
    segs.push({ start: at, end: clause.start + m.index });
    at = clause.start + m.index + m[0].length;
  }
  segs.push({ start: at, end: clause.end });
  const holds = (seg: { start: number; end: number }) =>
    known.some((h) => h.span.start >= seg.start && h.span.end <= seg.end);
  const first = segs.findIndex(holds);
  let last = -1;
  segs.forEach((seg, i) => {
    if (holds(seg)) last = i;
  });
  if (first < 0) return [];
  const plain = (i: number): Hit | null => {
    const seg = segs[i];
    // trim trailing "pages" / punctuation, and a leading label ("Pages:")
    let raw = original.slice(seg.start, seg.end);
    let start = seg.start;
    const label = /^.*:\s*/u.exec(raw);
    if (label) {
      start += label[0].length;
      raw = raw.slice(label[0].length);
    }
    const word =
      /^([\p{L}][\p{L}'’-]*(?:\s+[\p{L}][\p{L}'’-]*)?)(?:\s+(?:pages?|sections?))?\s*[.!?]?\s*$/iu.exec(
        raw,
      );
    if (!word) return null;
    const first = word[1].split(/\s+/)[0];
    if (NOT_A_PAGE.test(first) || NOT_A_PAGE.test(word[1])) return null;
    const span = { start, end: start + word[1].length };
    return {
      decisionId: "page_name",
      group: "items",
      span,
      strength: "definite",
      rule: "page-name:in-list",
      why: `The client listed "${word[1]}" among the pages.`,
      value: word[1],
    };
  };
  const out: Hit[] = [];
  // inside the run (between known names) and outward until something isn't a plain item
  for (let i = first + 1; i < last; i++)
    if (!holds(segs[i])) {
      const h = plain(i);
      if (!h) return out; // a description in the middle: not a simple list
      out.push(h);
    }
  for (let i = last + 1; i < segs.length; i++) {
    const h = plain(i);
    if (!h) break;
    out.push(h);
  }
  for (let i = first - 1; i >= 0; i--) {
    const h = plain(i);
    if (!h) break;
    out.push(h);
  }
  return out;
}

export const FEATURE_NAMES = Object.keys(FEATURES);
