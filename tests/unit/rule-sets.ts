/*
 * Two SYNTHETIC message sets for measuring the rules. Both were written by us
 * on 7 December 2026, not taken from real clients, and each message is
 * hand-labelled with the decisions the client actually touched (stated or
 * hedged; "found" in the eval means the rules did not leave it Missing).
 *
 * DEV: the 10 "harder" messages first used to test on-device AI models.
 *      Rule fixes are tuned on these, so their score flatters the rules.
 * HELDOUT: written before any rule was changed, and never used for tuning.
 *      Only this set says how the rules do on messages they haven't seen.
 */
export type Labelled = { text: string; expect: string[] };

export const DEV: Labelled[] = [
  {
    text: "Hello sir, I got your number from Ramesh ji. We are a small coaching institute in Lucknow, around 200 students. We want our own app where students can see notes and test results, parents also should get updates. Fees will be discussed after demo. Our director Mr. Saxena will finalise. Admission season starts in April so before that only.",
    expect: ["deliverable", "features", "approver", "deadline", "budget"],
  },
  {
    text: "need someone for my youtube channel editing. 2 videos weekly 10-12 min each. raw footage i will upload on drive. paying 800 per video. thumbnails also if possible",
    expect: ["deliverable", "quantity", "content", "budget", "features"],
  },
  {
    text: "Sir humari company ka brochure banana hai, 8 pages, print ke liye. Content hum denge, design aapko karna hai. Payment 50% advance baaki delivery pe. Next week tak final chahiye.",
    expect: ["deliverable", "quantity", "content", "payment", "deadline"],
  },
  {
    text: "Hey! Looking for a Shopify store setup for my handmade candles brand. Around 30 products to start. I want it to feel minimal, earthy, like Aesop's site. Can you share a quote? Launch is planned for 1st March.",
    expect: ["deliverable", "quantity", "style", "deadline"],
  },
  {
    text: "We need a pitch deck for investors, roughly 12-15 slides. My co-founder and I will both review it. We have the numbers in a google sheet. Budget around 15k. It's needed for a meeting on the 18th.",
    expect: ["deliverable", "quantity", "approver", "content", "budget", "deadline"],
  },
  {
    text: "logo + visiting card + letterhead for my CA firm. something professional, navy blue. 3 options for logo pls. total budget 7000. no rush, within this month is fine",
    expect: ["deliverable", "style", "quantity", "budget", "deadline"],
  },
  {
    text: "Can you fix my WordPress site? It's very slow and the contact form is not sending emails. Also want to add a booking calendar. How much will it cost and how soon can you start?",
    expect: ["deliverable", "features"],
  },
  {
    text: "भाई मुझे अपनी दुकान के लिए Instagram पोस्ट चाहिए, हर हफ्ते 4 पोस्ट, बजट 3000 महीना, फोटो मैं भेजूंगा",
    expect: ["deliverable", "quantity", "budget", "content"],
  },
  {
    text: "Wedding video edit needed. Footage is from 2 cameras, about 6 hours total. Final film 8-10 minutes plus a 1 min teaser for insta. Bride's family will approve the final cut. We need it before the reception on 22 Dec.",
    expect: ["deliverable", "content", "quantity", "approver", "deadline"],
  },
  {
    text: "Need landing page copy rewritten, not design. Product is a meditation app. Tone should be calm, not salesy. Max 2 rounds of changes. Done when it's live on the site.",
    expect: ["deliverable", "style", "revisions", "done"],
  },
];

export const HELDOUT: Labelled[] = [
  {
    text: "Hi, I run a bakery in Pune. Need a menu card design, double sided, A4. I'll send the item list and prices tomorrow. My budget is ₹2,500. Can you deliver by Friday?",
    expect: ["deliverable", "content", "budget", "deadline"],
  },
  {
    text: "We want an explainer video, 60 to 90 seconds, 2D animation. Script is ready. Our marketing head will sign off. Rs 40000 max. Launch event is on 10 March.",
    expect: ["deliverable", "quantity", "style", "content", "approver", "budget", "deadline"],
  },
  {
    text: "bhai ek landing page bana do product launch ke liye, 3 sections bas, kal shaam tak, 4k dunga",
    expect: ["deliverable", "quantity", "deadline", "budget"],
  },
  {
    text: "Need help with my Instagram. 12 posts and 4 reels a month, I'll shoot the videos myself. Payment monthly in advance. Looking for someone long term.",
    expect: ["deliverable", "quantity", "content", "payment"],
  },
  {
    text: "Please redesign our school website. Principal ma'am has final say. Must have admission form, gallery and notice board. Old site content can be reused.",
    expect: ["deliverable", "approver", "features", "content"],
  },
  {
    text: "Need 2 product photos edited, white background, for Amazon listing. Will pay 150 per photo. Urgent!!",
    expect: ["deliverable", "quantity", "style", "budget", "deadline"],
  },
  {
    text: "Looking for a wedding invitation design (digital, for WhatsApp). Theme: royal Rajasthani. Need 2 revisions included. Done once we approve the final PNG.",
    expect: ["deliverable", "style", "revisions", "done"],
  },
  {
    text: "मुझे अपने यूट्यूब चैनल के लिए लोगो चाहिए, लाल और काले रंग में, अगले हफ्ते तक",
    expect: ["deliverable", "style", "deadline"],
  },
  {
    text: "Can you build a mobile app for my gym? Members should be able to book classes and pay online. Budget not fixed yet.",
    expect: ["deliverable", "features", "budget"],
  },
  {
    text: "Resume formatting needed, 2 pages, I have the content in Word. ₹500. Today itself pls.",
    expect: ["deliverable", "quantity", "content", "budget", "deadline"],
  },
  {
    text: "We are an NGO. Need a 10 page annual report designed. Photos and text will come from our team. Board will review before printing. Deadline 31st Jan.",
    expect: ["deliverable", "quantity", "content", "approver", "deadline"],
  },
  { text: "Thanks for your time yesterday!", expect: [] },
  {
    text: "Need someone to set up Google Ads for my clinic. Monthly ad spend around 20k, your fee separate. Start ASAP.",
    expect: ["deliverable", "budget", "deadline"],
  },
  {
    text: "Podcast editing: 4 episodes a month, each about 45 min. We send raw audio on Drive. Clean, minimal style. 50% upfront, 50% after each batch.",
    expect: ["deliverable", "quantity", "content", "style", "payment"],
  },
  {
    text: "Pls make a poster for our college fest, A3 size, neon theme, need it by 5 pm tomorrow, our cultural secretary will approve",
    expect: ["deliverable", "style", "deadline", "approver"],
  },
];
