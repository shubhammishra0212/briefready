/*
 * SYNTHETIC, hand-labelled sets for the three Round 2 improvements. Written by
 * us on 8 December 2026 (with AI assistance), not taken from real clients, and
 * labelled BEFORE the improvement code was written. The baseline below each
 * metric is the engine as it stood at commit 7fbffed.
 *
 * DEV sets: rules are tuned on these, so their scores flatter the rules.
 * HELDOUT sets: never used for tuning. Only these say how the rules do on
 * messages they haven't seen. Same author for both: say so wherever a number
 * from here is quoted.
 */

/* ---------- Improvement 2: careful reader ---------- */

export type CarefulStatus = "asked" | "maybe" | "conditional" | "not_wanted" | "off_text";
export type CarefulCase = {
  text: string;
  /** The main thing they want, which must stay Confirmed (false-downgrade check). */
  main: string;
  /** Words of the client's that must NOT be shown as Confirmed, and how to read them. */
  careful: { quote: string; status: CarefulStatus }[];
};

export const CAREFUL_DEV: CarefulCase[] = [
  {
    text: "Need a 5 page site. Can you also do SEO? Maybe a blog. Colours same as last time.",
    main: "site",
    careful: [
      { quote: "SEO", status: "asked" },
      { quote: "blog", status: "maybe" },
      { quote: "same as last time", status: "off_text" },
    ],
  },
  {
    text: "Hi, I want a website for my clinic with online appointments. No login needed for patients. Add a gallery only if budget allows.",
    main: "website",
    careful: [
      { quote: "login", status: "not_wanted" },
      { quote: "gallery", status: "conditional" },
    ],
  },
  {
    text: "Bhai logo banana hai mere cafe ka. Jaisa pehle discuss kiya tha waisa. Business card nahi chahiye abhi.",
    main: "logo",
    careful: [
      { quote: "Jaisa pehle discuss kiya tha", status: "off_text" },
      { quote: "Business card", status: "not_wanted" },
    ],
  },
  {
    text: "Can you build me an online store for my saree shop? Do you also do Instagram reels? Payment gateway if possible.",
    main: "online store",
    careful: [
      { quote: "Instagram reels", status: "asked" },
      { quote: "Payment gateway", status: "maybe" },
    ],
  },
  {
    text: "Need 4 reels for our gym launch. Voiceover only if it doesn't cost extra. Music as discussed on call.",
    main: "reels",
    careful: [
      { quote: "Voiceover", status: "conditional" },
      { quote: "as discussed on call", status: "off_text" },
    ],
  },
  {
    text: "We need a landing page for our webinar. We don't need a blog or a newsletter. Could you also make the registration form?",
    main: "landing page",
    careful: [
      { quote: "blog", status: "not_wanted" },
      { quote: "newsletter", status: "not_wanted" },
      { quote: "registration form", status: "asked" },
    ],
  },
];

export const CAREFUL_HELDOUT: CarefulCase[] = [
  {
    text: "Hello, need a website for my bakery with a menu page. Is it possible to add online orders too? No chat button please.",
    main: "website",
    careful: [
      { quote: "online orders", status: "asked" },
      { quote: "chat", status: "not_wanted" },
    ],
  },
  {
    text: "Want a logo and maybe a brand guide. Same colours as our old board.",
    main: "logo",
    careful: [
      { quote: "brand guide", status: "maybe" },
      { quote: "Same colours as our old board", status: "off_text" },
    ],
  },
  {
    text: "Need a YouTube video edited, 12 minutes. Subtitles only if time permits. Thumbnail? Do you do those?",
    main: "video",
    careful: [
      { quote: "Subtitles", status: "conditional" },
      { quote: "Thumbnail", status: "asked" },
    ],
  },
  {
    text: "Mujhe ek app chahiye delivery ke liye. Login nahi chahiye. Payment shayad baad mein.",
    main: "app",
    careful: [
      { quote: "Login", status: "not_wanted" },
      { quote: "Payment", status: "maybe" },
    ],
  },
  {
    text: "Please make our company website like we talked about yesterday. 6 pages. Can you handle the domain as well?",
    main: "website",
    careful: [
      { quote: "like we talked about yesterday", status: "off_text" },
      { quote: "domain", status: "asked" },
    ],
  },
  {
    text: "Need Instagram posts for Diwali, 10 posts. Animation only if the budget allows it. No reels this time.",
    main: "posts",
    careful: [
      { quote: "Animation", status: "conditional" },
      { quote: "reels", status: "not_wanted" },
    ],
  },
  {
    text: "Can you build me a 3 page website for my tuition classes? Bookings would be nice, not sure yet.",
    main: "website",
    careful: [{ quote: "Bookings", status: "maybe" }],
  },
  {
    text: "Looking for a brochure design. As per our last conversation, 8 pages. Without any stock photos please.",
    main: "brochure",
    careful: [
      { quote: "As per our last conversation", status: "off_text" },
      { quote: "stock photos", status: "not_wanted" },
    ],
  },
  {
    text: "Need an e-commerce website. Do you also offer maintenance after launch? Hindi version if possible.",
    main: "e-commerce website",
    careful: [
      { quote: "maintenance", status: "asked" },
      { quote: "Hindi version", status: "maybe" },
    ],
  },
  {
    text: "Make a promo video for our restaurant, 30 seconds. Music same as the last video you made. Voiceover not required.",
    main: "promo video",
    careful: [
      { quote: "same as the last video you made", status: "off_text" },
      { quote: "Voiceover", status: "not_wanted" },
    ],
  },
  {
    text: "Need a website for a law firm. A blog only if we have time before launch. Could you also set up Google Maps?",
    main: "website",
    careful: [
      { quote: "blog", status: "conditional" },
      { quote: "Google Maps", status: "asked" },
    ],
  },
  {
    text: "I want a mobile app for my gym. No payments inside the app. Maybe a diet tracker.",
    main: "app",
    careful: [
      { quote: "payments", status: "not_wanted" },
      { quote: "diet tracker", status: "maybe" },
    ],
  },
  {
    text: "Wedding invite video chahiye, 1 minute. Gaana wahi jo call pe bataya tha.",
    main: "video",
    careful: [{ quote: "jo call pe bataya tha", status: "off_text" }],
  },
  {
    text: "Need a simple portfolio website. Will you also write the content? No contact form needed.",
    main: "portfolio website",
    careful: [
      { quote: "write the content", status: "asked" },
      { quote: "contact form", status: "not_wanted" },
    ],
  },
  {
    text: "Logo for my tea brand, please. Packaging design too if it fits the budget.",
    main: "Logo",
    careful: [{ quote: "Packaging design", status: "conditional" }],
  },
];

/* ---------- Improvement 1: "Because you wrote…" ---------- */

/**
 * The implied decisions a careful freelancer would raise from the client's
 * own words, in a fixed vocabulary. Labelled from what a message implies,
 * not from which rules exist; some labels have no rule, on purpose.
 */
export type ImpliedCase = { text: string; implied: string[] };

export const IMPLIED_DEV: ImpliedCase[] = [
  {
    text: "Hi, need a website for my saree shop. Want to sell online. 5 pages.",
    implied: ["pay-on-site", "domain"],
  },
  {
    text: "Website for my salon with online appointments and a Hindi version.",
    implied: ["booking-flow", "bilingual", "domain"],
  },
  {
    text: "Need a logo for my cafe, it will go on the signboard and cups.",
    implied: ["print-use"],
  },
  {
    text: "4 reels for Instagram and YouTube shorts with voiceover, for our gym.",
    implied: ["platform-versions", "voice"],
  },
  {
    text: "Redesign of our existing website, members should be able to log in.",
    implied: ["redesign", "accounts"],
  },
  {
    text: "Need an app for my restaurant for home delivery orders.",
    implied: ["app-platforms", "pay-on-site", "delivery-area"],
  },
  {
    text: "Instagram posts for my boutique, 12 per month, and boost the best ones as ads.",
    implied: ["posting-scope", "paid-ad"],
  },
  {
    text: "Full branding for my startup: logo, colours, business cards.",
    implied: ["brand-scope", "print-use", "print-handling"],
  },
];

export const IMPLIED_HELDOUT: ImpliedCase[] = [
  {
    text: "Need a website for my handmade jewellery, customers should be able to buy directly.",
    implied: ["pay-on-site", "domain", "product-content"],
  },
  {
    text: "Website for my dental clinic, patients book slots online.",
    implied: ["booking-flow", "domain"],
  },
  {
    text: "Make our school website in English and Hindi. We already have the domain.",
    implied: ["bilingual"],
  },
  {
    text: "Logo for my food truck, will be painted on the truck and printed on menus.",
    implied: ["print-use"],
  },
  {
    text: "Wedding teaser video with a Bollywood song, for Instagram.",
    implied: ["music-licence", "platform-versions"],
  },
  {
    text: "Our old site looks outdated, please revamp it and make it show up on Google.",
    implied: ["redesign", "seo-scope"],
  },
  {
    text: "Need an online store with around 200 products and cash on delivery.",
    implied: ["pay-on-site", "domain", "product-content", "delivery-area"],
  },
  {
    text: "App for my coaching centre where students log in to see notes.",
    implied: ["app-platforms", "accounts"],
  },
  {
    text: "Social media management for my clinic, 3 posts a week on Facebook and Instagram.",
    implied: ["posting-scope"],
  },
  {
    text: "Explainer video for our SaaS product with a professional voiceover, 60 seconds.",
    implied: ["voice"],
  },
  {
    text: "Visiting cards and letterhead for my CA firm.",
    implied: ["print-handling"],
  },
  {
    text: "Landing page for our Facebook ad campaign with an enquiry form.",
    implied: ["form-destination", "domain"],
  },
  {
    text: "Brand identity for our organic farm: logo, colour palette and fonts.",
    implied: ["brand-scope"],
  },
  {
    text: "Website for my restaurant with a menu and table reservations.",
    implied: ["booking-flow", "domain"],
  },
  {
    text: "Need a blog website, I will write posts every week.",
    implied: ["domain", "blog-owner"],
  },
];

/* ---------- Improvement 3: Red Pen ---------- */

export type PenVerdict = "supported" | "not_in_message" | "unchecked";
export type PenCase = {
  client: string;
  /** SYNTHETIC: written by us to look like a typical AI-generated brief. */
  brief: string;
  /** One entry per brief line, in order: a word from the line and the right verdict. */
  lines: { has: string; verdict: PenVerdict }[];
};

export const PEN_DEV: PenCase[] = [
  {
    client: "Build a modern website quickly.",
    brief:
      "Project: Modern website\nPages: 5 (Home, About, Services, Blog, Contact)\nDeadline: 2 weeks\nSEO: included\nBudget: ₹25,000",
    lines: [
      { has: "Modern website", verdict: "supported" },
      { has: "Pages", verdict: "not_in_message" },
      { has: "Deadline", verdict: "not_in_message" },
      { has: "SEO", verdict: "not_in_message" },
      { has: "Budget", verdict: "not_in_message" },
    ],
  },
  {
    client:
      "Need a 5 page website for my bakery. Can you also do SEO? Budget ₹40,000. Need it by 20 December.",
    brief:
      "- A 5-page website for a bakery\n- SEO optimisation included\n- Budget: ₹40,000\n- Delivery by 20 December\n- Online ordering with payment gateway",
    lines: [
      { has: "5-page", verdict: "supported" },
      { has: "SEO", verdict: "not_in_message" },
      { has: "Budget", verdict: "supported" },
      { has: "20 December", verdict: "supported" },
      { has: "Online ordering", verdict: "not_in_message" },
    ],
  },
  {
    client: "Logo for my cafe. No business cards needed. Maybe a menu design later.",
    brief:
      "Deliverables: logo, business cards, menu design\nStyle: warm, rustic\nRevisions: 3 rounds",
    lines: [
      { has: "Deliverables", verdict: "not_in_message" },
      { has: "Style", verdict: "not_in_message" },
      { has: "Revisions", verdict: "unchecked" },
    ],
  },
];

export const PEN_HELDOUT: PenCase[] = [
  {
    client:
      "Need 4 reels for my gym launch, 30 seconds each. Voiceover only if it doesn't cost extra.",
    brief:
      "1. Four 30-second Instagram reels for a gym launch\n2. Professional voiceover included\n3. Background music: licensed\n4. Delivery within 7 days",
    lines: [
      { has: "Four 30-second", verdict: "supported" },
      { has: "voiceover", verdict: "not_in_message" },
      { has: "music", verdict: "not_in_message" },
      { has: "7 days", verdict: "not_in_message" },
    ],
  },
  {
    client:
      "Hi, I want a website for my clinic with online appointments. No login needed for patients.",
    brief:
      "Website for a clinic\nFeatures: online appointment booking, patient login portal, contact form\nTimeline: 3 weeks",
    lines: [
      { has: "clinic", verdict: "supported" },
      { has: "Features", verdict: "not_in_message" },
      { has: "Timeline", verdict: "not_in_message" },
    ],
  },
  {
    client:
      "Need an online store for my saree shop with about 50 products. Payment through UPI. Launch on 15 January.",
    brief:
      "Online store for a saree shop\n50 products\nPayments: UPI and cards\nLaunch date: 15 January\nMobile-friendly design",
    lines: [
      { has: "saree shop", verdict: "supported" },
      { has: "50 products", verdict: "supported" },
      { has: "Payments", verdict: "not_in_message" },
      { has: "15 January", verdict: "supported" },
      { has: "Mobile-friendly", verdict: "not_in_message" },
    ],
  },
  {
    client: "YouTube video editing, 2 videos a week, 10 minutes each. Paying ₹800 per video.",
    brief:
      "Edit 2 YouTube videos per week\nLength: 10 minutes each\nRate: ₹1,000 per video\nThumbnails included\nColour grading",
    lines: [
      { has: "2 YouTube videos", verdict: "supported" },
      { has: "10 minutes", verdict: "supported" },
      { has: "Rate", verdict: "not_in_message" },
      { has: "Thumbnails", verdict: "not_in_message" },
      { has: "Colour grading", verdict: "not_in_message" },
    ],
  },
  {
    client:
      "Brochure for our company, 8 pages, for print. Content we will give. Next week tak chahiye.",
    brief:
      "8-page print brochure\nContent provided by the client\nDeadline: next week\nPrint run: 1,000 copies\nTone: corporate and professional",
    lines: [
      { has: "8-page", verdict: "supported" },
      { has: "Content provided", verdict: "supported" },
      { has: "next week", verdict: "supported" },
      { has: "1,000 copies", verdict: "not_in_message" },
      { has: "Tone", verdict: "not_in_message" },
    ],
  },
];

/**
 * FRESH held-out set, written and committed AFTER the careful-reader rules
 * were frozen and BEFORE they were run on it (see git history). The first
 * held-out set above was read while the rules were being written, so this is
 * the honest unseen number. Still SYNTHETIC and same author.
 */
export const CAREFUL_FRESH: CarefulCase[] = [
  {
    text: "Hey, need a website for our yoga studio. Would you also be able to do the Google listing? Class timetable maybe.",
    main: "website",
    careful: [
      { quote: "Google listing", status: "asked" },
      { quote: "Class timetable", status: "maybe" },
    ],
  },
  {
    text: "Need a logo for my pet grooming business. Fonts like the ones I sent you last week. No mascot.",
    main: "logo",
    careful: [
      { quote: "like the ones I sent you last week", status: "off_text" },
      { quote: "mascot", status: "not_wanted" },
    ],
  },
  {
    text: "Looking for someone to edit 3 podcast videos. Shorts from them only if you have the bandwidth. Captions would be good.",
    main: "videos",
    careful: [
      { quote: "Shorts", status: "conditional" },
      { quote: "Captions", status: "maybe" },
    ],
  },
  {
    text: "Hume ek online store chahiye kurtis ke liye. COD bhi chahiye. Blog ki zarurat nahi hai.",
    main: "online store",
    careful: [{ quote: "Blog", status: "not_wanted" }],
  },
  {
    text: "Website for my CA practice, 4 pages. Do you also handle hosting? Same layout as my friend's site that I showed you.",
    main: "Website",
    careful: [
      { quote: "hosting", status: "asked" },
      { quote: "Same layout as my friend's site that I showed you", status: "off_text" },
    ],
  },
  {
    text: "Need a menu card design for my restaurant. If the price is right, the table tent cards too. We won't need any photography.",
    main: "menu card",
    careful: [
      { quote: "table tent cards", status: "conditional" },
      { quote: "photography", status: "not_wanted" },
    ],
  },
  {
    text: "App for booking turf slots. Can you add a wallet as well? Probably a referral system.",
    main: "App",
    careful: [
      { quote: "wallet", status: "asked" },
      { quote: "referral system", status: "maybe" },
    ],
  },
  {
    text: "We need a pitch deck, around 12 slides. Design should follow what we discussed on Monday's call. Animations are not necessary.",
    main: "pitch deck",
    careful: [
      { quote: "what we discussed on Monday's call", status: "off_text" },
      { quote: "Animations", status: "not_wanted" },
    ],
  },
  {
    text: "Need a wedding highlight video. Drone shots if the venue allows. Is colour grading included?",
    main: "video",
    careful: [
      { quote: "Drone shots", status: "conditional" },
      { quote: "colour grading", status: "asked" },
    ],
  },
  {
    text: "Instagram posts for my cafe, 15 a month. Reels too maybe. Don't want stock images.",
    main: "Instagram posts",
    careful: [
      { quote: "Reels", status: "maybe" },
      { quote: "stock images", status: "not_wanted" },
    ],
  },
  {
    text: "Make a landing page for our app launch, same style as before. Could you write the copy too?",
    main: "landing page",
    careful: [
      { quote: "same style as before", status: "off_text" },
      { quote: "copy", status: "asked" },
    ],
  },
  {
    text: "Need a brochure for our school admissions. Hindi version only if it's not too costly. No need for a QR code.",
    main: "brochure",
    careful: [
      { quote: "Hindi version", status: "conditional" },
      { quote: "QR code", status: "not_wanted" },
    ],
  },
];
