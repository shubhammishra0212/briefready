// SYNTHETIC test data. Hand-written and hand-labelled by an independent writer who had
// NOT seen the BriefReady rules or code, on 8 December 2026. No real client messages.

export type CarefulStatus = "asked" | "maybe" | "conditional" | "not_wanted" | "off_text";
export type CarefulCase = {
  text: string;
  main: string;
  careful: { quote: string; status: CarefulStatus }[];
};
export type ImpliedCase = { text: string; implied: string[] };
export type PenVerdict = "supported" | "not_in_message" | "unchecked";
export type PenCase = {
  client: string;
  brief: string;
  lines: { has: string; verdict: PenVerdict }[];
};

export const CAREFUL_INDEPENDENT: CarefulCase[] = [
  {
    text: "Hi, need a logo for my bakery 'Sweet Crumbs'. Do you also make the menu card? Colours same as last time pls.",
    main: "logo",
    careful: [
      { quote: "menu card", status: "asked" },
      { quote: "same as last time", status: "off_text" },
    ],
  },
  {
    text: "Want a 5 page website for my dental clinic. Online appointment booking would be nice, not sure about a blog though.",
    main: "website",
    careful: [
      { quote: "Online appointment booking", status: "maybe" },
      { quote: "a blog", status: "maybe" },
    ],
  },
  {
    text: "Bhai mere cafe ke liye Instagram reels banwani hai, 4 reels. Thumbnail bhi banaoge kya? Voiceover nahi chahiye.",
    main: "Instagram reels",
    careful: [
      { quote: "Thumbnail", status: "asked" },
      { quote: "Voiceover", status: "not_wanted" },
    ],
  },
  {
    text: "Need a mobile app for my gym members. If the budget stretches, add a diet tracker too. We'll skip the payment gateway for now.",
    main: "mobile app",
    careful: [
      { quote: "diet tracker", status: "conditional" },
      { quote: "payment gateway", status: "not_wanted" },
    ],
  },
  {
    text: "Please design visiting cards and a letterhead for my CA firm. No. of cards: 500. No rush, and I don't mind any colour except pink.",
    main: "visiting cards",
    careful: [],
  },
  {
    text: "Can you make me a promo video for our Diwali sale? Around 30 sec. Use the footage I sent on WhatsApp.",
    main: "promo video",
    careful: [{ quote: "the footage I sent on WhatsApp", status: "off_text" }],
  },
  {
    text: "Humein ek landing page chahiye apne coaching institute ke liye. Agar budget ho toh ek chatbot bhi laga dena. Design jaisa pehle bataya waisa hi.",
    main: "landing page",
    careful: [
      { quote: "chatbot", status: "conditional" },
      { quote: "jaisa pehle bataya waisa hi", status: "off_text" },
    ],
  },
  {
    text: "Looking for someone to make a pitch deck, 12 slides, for our investor meeting on 20th. Is the speaker notes part included? Animations are not needed.",
    main: "pitch deck",
    careful: [
      { quote: "speaker notes", status: "asked" },
      { quote: "Animations", status: "not_wanted" },
    ],
  },
  {
    text: "Need an online store for my saree business with 50 products, a WhatsApp chat button and cash on delivery. Pages: Home, Shop, About, Contact.",
    main: "online store",
    careful: [],
  },
  {
    text: "Hey, want 10 social media posts for my salon for December. Possibly a couple of stories too. A festive reel only if it doesn't cost extra.",
    main: "social media posts",
    careful: [
      { quote: "a couple of stories", status: "maybe" },
      { quote: "A festive reel", status: "conditional" },
    ],
  },
  {
    text: "Redesign of our restaurant website pls. Keep the menu section like we talked on call. Online ordering — do you handle that as well?",
    main: "restaurant website",
    careful: [
      { quote: "like we talked on call", status: "off_text" },
      { quote: "Online ordering", status: "asked" },
    ],
  },
  {
    text: "Mujhe apni shop ke liye logo aur signboard design chahiye. Packaging design shayad baad mein, abhi pakka nahi. Tagline mat dalna.",
    main: "logo",
    careful: [
      { quote: "Packaging design", status: "maybe" },
      { quote: "Tagline", status: "not_wanted" },
    ],
  },
  {
    text: "I'd like a tri-fold brochure for our real estate project. Translation into Hindi if it's not too expensive. Photos — use the ones from the drive link.",
    main: "brochure",
    careful: [
      { quote: "Translation into Hindi", status: "conditional" },
      { quote: "the ones from the drive link", status: "off_text" },
    ],
  },
  {
    text: "Could you build a booking website for my homestay in Manali? A small blog section might be good, idk. No need for multi-language.",
    main: "booking website",
    careful: [
      { quote: "A small blog section", status: "maybe" },
      { quote: "multi-language", status: "not_wanted" },
    ],
  },
  {
    text: "Please edit my YouTube video (18 min) and make a thumbnail for it. Add subtitles in English. Background music is fine, no copyright issues please.",
    main: "YouTube video",
    careful: [],
  },
  {
    text: "Want an explainer animation for our fintech app, 60-90 sec. Would you be writing the script or do I? Voice over in Hindi as per the earlier brief.",
    main: "explainer animation",
    careful: [
      { quote: "writing the script", status: "asked" },
      { quote: "as per the earlier brief", status: "off_text" },
    ],
  },
  {
    text: "Sir hamare school ka website banana hai. Parents login wala feature ho sake toh accha rahega. Fees online lene ki zarurat nahi hai.",
    main: "website",
    careful: [
      { quote: "Parents login wala feature", status: "maybe" },
      { quote: "Fees online", status: "not_wanted" },
    ],
  },
  {
    text: "need a wedding invite video asap, 1 min. maybe a printed card design too?? and the colours like the sample i showed u.",
    main: "wedding invite video",
    careful: [
      { quote: "a printed card design", status: "maybe" },
      { quote: "like the sample i showed u", status: "off_text" },
    ],
  },
  {
    text: "We run a small CA practice and need an app for clients to upload documents. iOS version only when Android does well. Any chance you also do the backend hosting?",
    main: "app",
    careful: [
      { quote: "iOS version", status: "conditional" },
      { quote: "the backend hosting", status: "asked" },
    ],
  },
  {
    text: "Ek company profile PDF banana hai, 8 pages. Cover pe 3D illustration ho to badhiya, warna simple bhi chalega. Hindi version abhi nahi.",
    main: "company profile PDF",
    careful: [
      { quote: "3D illustration", status: "maybe" },
      { quote: "Hindi version", status: "not_wanted" },
    ],
  },
];

export const IMPLIED_INDEPENDENT: ImpliedCase[] = [
  {
    text: "I want a website for my bakery where people can order cakes online and pay.",
    implied: ["pay-on-site", "domain"],
  },
  {
    text: "Need a new logo for my chai brand, it'll go on our cart, cups and the shop board.",
    implied: ["print-use"],
  },
  {
    text: "Make a 30 sec reel for my gym that I can post on Insta and also run as a YouTube short.",
    implied: ["platform-versions"],
  },
  {
    text: "Hamari clinic ke liye website chahiye jisme patients appointment slot book kar sakein.",
    implied: ["domain", "booking-flow"],
  },
  {
    text: "Please update our existing school site, it looks very old, and add a login for students to see homework.",
    implied: ["redesign", "accounts"],
  },
  {
    text: "Need a mobile app for my tiffin service so office people can see the daily menu, delivery bhi karte hain.",
    implied: ["app-platforms", "delivery-area"],
  },
  {
    text: "Can you handle our Instagram page for 3 months and also boost a few posts?",
    implied: ["posting-scope", "paid-ad"],
  },
  { text: "Need complete branding for my new organic skincare line.", implied: ["brand-scope"] },
  {
    text: "Please design 1000 visiting cards and letterheads for my law office.",
    implied: ["print-handling"],
  },
  {
    text: "Edit my wedding highlight video on 'Kesariya' by Arijit Singh.",
    implied: ["music-licence"],
  },
  {
    text: "Want my furniture shop to show up on Google when people search near me, make a site for it.",
    implied: ["seo-scope", "domain"],
  },
  {
    text: "Landing page for our webinar with a contact form for enquiries.",
    implied: ["domain", "form-destination"],
  },
  {
    text: "Website for my travel agency in English and Marathi, with a blog where we share trip stories.",
    implied: ["domain", "bilingual", "blog-owner"],
  },
  {
    text: "Online store for my handmade jewellery, around 80 pieces.",
    implied: ["product-content", "pay-on-site", "domain"],
  },
  {
    text: "Product explainer video with a professional voiceover, about a minute long.",
    implied: ["voice"],
  },
  { text: "Please resize these 5 posters I already made into A4.", implied: [] },
  { text: "Need a 10 slide pitch deck from my notes, clean and minimal.", implied: [] },
  {
    text: "Yaar mere restaurant ka naya logo chahiye jo bahar board pe lagega, aur menu card bhi print karwana hai.",
    implied: ["print-use", "print-handling"],
  },
  {
    text: "Need an app where members of my yoga studio log in and book classes.",
    implied: ["app-platforms", "accounts", "booking-flow"],
  },
  {
    text: "Can you remove the background from 20 product photos for my Amazon listing?",
    implied: [],
  },
];

export const PEN_INDEPENDENT: PenCase[] = [
  {
    client:
      "Hi, I need a website for my yoga studio in Pune. 5 pages - Home, Classes, Trainers, Pricing, Contact. Maybe online class booking later. Budget is around 25k.",
    brief: [
      "Project: Website for yoga studio in Pune",
      "Pages: Home, Classes, Trainers, Pricing, Contact",
      "Online class booking included",
      "Budget: ₹35,000",
      "Revisions: 2 rounds",
    ].join("\n"),
    lines: [
      { has: "Website for yoga studio in Pune", verdict: "supported" },
      { has: "Home, Classes, Trainers, Pricing, Contact", verdict: "supported" },
      { has: "Online class booking included", verdict: "not_in_message" },
      { has: "₹35,000", verdict: "not_in_message" },
      { has: "Revisions: 2 rounds", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Need a logo for my tea brand 'Chaiwala Bros'. Earthy colours, nothing too fancy. Do you also do packaging? Need it by 15 Dec.",
    brief: [
      "- Logo for tea brand Chaiwala Bros",
      "- Earthy colour palette, simple look",
      "- Packaging design for tea pouches",
      "- Deadline: 12 December",
      "- File formats: AI, PNG, SVG",
    ].join("\n"),
    lines: [
      { has: "Logo for tea brand Chaiwala Bros", verdict: "supported" },
      { has: "Earthy colour palette", verdict: "supported" },
      { has: "Packaging design for tea pouches", verdict: "not_in_message" },
      { has: "Deadline: 12 December", verdict: "not_in_message" },
      { has: "File formats: AI, PNG, SVG", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Bhai 3 reels chahiye meri cloud kitchen ke liye, har ek 20-25 sec. Voiceover nahi chahiye, sirf music. Captions Hindi mein.",
    brief: [
      "Deliverable: 3 reels for cloud kitchen",
      "Length: 20-25 seconds each",
      "Voiceover: professional Hindi VO",
      "Audio: background music only",
      "Captions in Hindi",
      "Revisions: 1 round included",
    ].join("\n"),
    lines: [
      { has: "3 reels for cloud kitchen", verdict: "supported" },
      { has: "20-25 seconds each", verdict: "supported" },
      { has: "professional Hindi VO", verdict: "not_in_message" },
      { has: "background music only", verdict: "supported" },
      { has: "Captions in Hindi", verdict: "supported" },
      { has: "Revisions: 1 round included", verdict: "unchecked" },
    ],
  },
  {
    client:
      "We need an online store for our handloom sarees, around 40 products. Cash on delivery only within Kolkata. We'll send the photos ourselves. No blog needed.",
    brief: [
      "Online store for handloom sarees",
      "Products: about 40",
      "Payment: UPI and card via Razorpay",
      "Cash on delivery within Kolkata",
      "Product photos supplied by client",
      "Blog with 4 launch articles",
      "Timeline: to be agreed",
    ].join("\n"),
    lines: [
      { has: "Online store for handloom sarees", verdict: "supported" },
      { has: "Products: about 40", verdict: "supported" },
      { has: "UPI and card via Razorpay", verdict: "not_in_message" },
      { has: "Cash on delivery within Kolkata", verdict: "supported" },
      { has: "Product photos supplied by client", verdict: "supported" },
      { has: "Blog with 4 launch articles", verdict: "not_in_message" },
      { has: "Timeline: to be agreed", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Can you make a pitch deck for our edtech startup? Around 15 slides. If time permits, a one-page summary too. Investor meeting is on 22 January.",
    brief: [
      "Pitch deck for edtech startup",
      "Slide count: 15",
      "One-page summary included",
      "Deadline: before investor meeting on 22 January",
      "Font: client's brand font",
      "Revisions: 2 rounds",
    ].join("\n"),
    lines: [
      { has: "Pitch deck for edtech startup", verdict: "supported" },
      { has: "Slide count: 15", verdict: "supported" },
      { has: "One-page summary included", verdict: "not_in_message" },
      { has: "investor meeting on 22 January", verdict: "supported" },
      { has: "client's brand font", verdict: "not_in_message" },
      { has: "Revisions: 2 rounds", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Hi, I want a 60 sec explainer video for my insurance agency. Script I will give. Same style as the video we discussed last week. Hindi and English both.",
    brief: [
      "- 60-second explainer video for insurance agency",
      "- Script provided by client",
      "- Style: flat 2D motion graphics",
      "- Languages: Hindi and English",
      "- Voiceover by professional artist",
      "- Tone: professional",
    ].join("\n"),
    lines: [
      { has: "60-second explainer video", verdict: "supported" },
      { has: "Script provided by client", verdict: "supported" },
      { has: "flat 2D motion graphics", verdict: "not_in_message" },
      { has: "Hindi and English", verdict: "supported" },
      { has: "Voiceover by professional artist", verdict: "not_in_message" },
      { has: "Tone: professional", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Need social media management for my salon for December — 12 posts and 4 reels. Ads only if budget allows, maybe 5k. Posting I will do myself.",
    brief: [
      "Scope: social media management for salon, December",
      "Content: 12 posts and 4 reels",
      "Paid ads budget: ₹5,000",
      "Posting handled by freelancer",
      "Captions and hashtags included",
      "Revisions: 2 rounds per post",
    ].join("\n"),
    lines: [
      { has: "social media management for salon", verdict: "supported" },
      { has: "12 posts and 4 reels", verdict: "supported" },
      { has: "Paid ads budget: ₹5,000", verdict: "not_in_message" },
      { has: "Posting handled by freelancer", verdict: "not_in_message" },
      { has: "Captions and hashtags included", verdict: "not_in_message" },
      { has: "Revisions: 2 rounds per post", verdict: "unchecked" },
    ],
  },
  {
    client:
      "Visiting cards for my CA office, 2 partners. Front English, back Hindi. Printing I'll get done locally. Logo we already have.",
    brief: [
      "Deliverable: visiting cards for CA office",
      "Cards for 2 partners",
      "Front English, back Hindi",
      "Printing and delivery of 500 cards",
      "New logo design",
      "Final files: print-ready PDF",
    ].join("\n"),
    lines: [
      { has: "visiting cards for CA office", verdict: "supported" },
      { has: "2 partners", verdict: "supported" },
      { has: "Front English, back Hindi", verdict: "supported" },
      { has: "Printing and delivery of 500 cards", verdict: "not_in_message" },
      { has: "New logo design", verdict: "not_in_message" },
      { has: "print-ready PDF", verdict: "unchecked" },
    ],
  },
];
