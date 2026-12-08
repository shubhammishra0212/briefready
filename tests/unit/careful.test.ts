import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";

const confirmed = (text: string) =>
  analyse(text)
    .items.filter((i) => i.label === "confirmed")
    .map((i) => i.evidence?.quote);

describe("careful reader", () => {
  it("reads the demo message: one Confirmed thing, three honest non-facts, one asked", () => {
    const r = analyse(
      "Need a 5 page site. Can you also do SEO? Maybe a blog. Colours same as last time.",
    );
    expect(confirmed(r.original)).toEqual(["site", "5 page"]);
    expect(r.clientAsked.map((i) => i.evidence?.quote)).toEqual(["SEO"]);
    const careful = r.items.filter((i) => i.careful).map((i) => [i.careful, i.evidence?.quote]);
    expect(careful).toEqual([
      ["maybe", "Maybe a blog"],
      ["off_text", "Colours same as last time"],
    ]);
    expect(r.questions.map((q) => q.text)).toContain(
      `You wrote "Colours same as last time". I can't see our earlier chat here, so could you write it out?`,
    );
  });

  it("keeps the main request Confirmed when it is phrased as a question", () => {
    const r = analyse("Can you build me a 3 page website for my tuition classes?");
    expect(confirmed(r.original)).toContain("website for my tuition classes");
    expect(r.clientAsked).toEqual([]);
  });

  it("puts 'Do you also…?' and a bare 'Thumbnail?' under Client asked you", () => {
    const r = analyse(
      "Need a YouTube video edited. Thumbnail? Do you also offer maintenance after launch?",
    );
    expect(r.clientAsked.map((i) => i.evidence?.quote)).toEqual(["Thumbnail", "maintenance"]);
    expect(r.clientAsked.every((i) => i.label === "unclear" && i.careful === "asked")).toBe(true);
  });

  it("leaves out what they said no to, with their words", () => {
    const r = analyse(
      "Website for my clinic. No login needed. We don't need a blog or a newsletter. Voiceover not required. Business card nahi chahiye abhi.",
    );
    expect(r.notIncluded.map((x) => x.text)).toEqual([
      "Accounts / login",
      "Blog",
      "Newsletter",
      "Voiceover",
      "Business card",
    ]);
    expect(r.notIncluded[0].evidence?.quote).toBe("No login needed");
    expect(r.notIncluded[4].evidence?.quote).toBe("Business card nahi chahiye abhi");
    expect(confirmed(r.original)).toEqual(["Website for my clinic"]);
  });

  it("does not read 'no rush' or 'no later than' as something unwanted", () => {
    const r = analyse(
      "Need a logo, no rush. Send it no later than Friday. No problem with revisions.",
    );
    expect(r.notIncluded).toEqual([]);
  });

  it("keeps the condition with the thing it applies to", () => {
    const r = analyse("Need a website. Add a gallery only if budget allows.");
    const g = r.items.find((i) => i.title === "Gallery");
    expect(g?.label).toBe("unclear");
    expect(g?.careful).toBe("conditional");
    expect(g?.evidence?.quote).toBe("gallery only if budget allows");
    expect(g?.why).toContain('"only if budget allows"');
    // "only if budget allows" is not a budget
    expect(r.items.find((i) => i.decisionId === "budget")?.label).toBe("missing");
  });

  it("does not take a date or a deliverable from inside an earlier-chat reference", () => {
    const r = analyse("Please make our company website like we talked about yesterday. 6 pages.");
    expect(r.items.find((i) => i.decisionId === "deadline")?.label).toBe("missing");
    expect(r.items.find((i) => i.careful === "off_text")?.evidence?.quote).toBe(
      "like we talked about yesterday",
    );
  });

  it("stops an earlier-chat reference at a comma, so the stated part stays", () => {
    const r = analyse("Brochure design. As per our last conversation, 8 pages.");
    expect(confirmed(r.original)).toContain("8 pages");
  });

  it("reads a hedge after the thing", () => {
    for (const [text, q] of [
      ["Online store. Payment gateway if possible.", "Payment gateway if possible"],
      ["App chahiye. Payment shayad baad mein.", "Payment shayad"],
      ["Website. Bookings would be nice, not sure yet.", "Bookings would be nice"],
    ]) {
      const item = analyse(text).items.find((i) => i.evidence?.quote === q);
      expect(item?.careful, text).toBe("maybe");
      expect(item?.label).toBe("unclear");
    }
  });

  it("every careful quote slices back to the client's exact words", () => {
    const text =
      "Logo chahiye. Jaisa pehle discuss kiya tha waisa. Maybe a brand guide. No stock photos please. Can you also make the visiting card?";
    const r = analyse(text);
    for (const e of [
      ...r.items.map((i) => i.evidence),
      ...r.clientAsked.map((i) => i.evidence),
      ...r.notIncluded.map((x) => x.evidence),
    ])
      if (e) expect(text.slice(e.span.start, e.span.end)).toBe(e.quote);
  });
});

describe("careful reader in the copied brief", () => {
  it("closes the brief with what isn't included, in the client's words", async () => {
    const { formatCopy } = await import("@/engine/render/reply");
    const r = analyse("Website for my clinic. Can you also do SEO? No login needed.");
    const md = formatCopy(r, r.questions, "markdown").text;
    expect(md).toContain('## The client asked you\n\n- "SEO"');
    expect(md).toContain(
      '## Not included unless confirmed\n\n- Accounts / login ("No login needed")',
    );
    const list = formatCopy(r, r.questions, "checklist").text;
    expect(list).toContain(
      'Not included unless confirmed:\n- Accounts / login ("No login needed")',
    );
  });
});

describe("careful reader, more ways of saying it", () => {
  const status = (text: string, q: string) => {
    const r = analyse(text);
    const all = [
      ...r.items.map((i) => [i.careful, i.evidence?.span] as const),
      ...r.clientAsked.map((i) => [i.careful, i.evidence?.span] as const),
      ...r.notIncluded.map((x) => [x.careful, x.evidence?.span] as const),
    ];
    const at = text.indexOf(q);
    return all.find(([, s]) => s && s.start <= at && at < s.end)?.[0];
  };
  it.each([
    [
      "Logo for my salon. Colours like the ones I sent you on WhatsApp.",
      "the ones I sent",
      "off_text",
    ],
    ["Deck of 10 slides, as we discussed on Friday's call.", "Friday", "off_text"],
    ["Online store chahiye. Blog ki zarurat nahi hai.", "Blog", "not_wanted"],
    ["Wedding video. Drone shots if the venue allows.", "Drone", "conditional"],
    ["Posts for my cafe. Reels too maybe.", "Reels", "maybe"],
    ["App for turf booking. Probably a referral system.", "referral", "maybe"],
    ["Need a wedding video. Is colour grading included?", "colour grading", "asked"],
  ])("%s", (text, q, want) => {
    expect(status(text, q)).toBe(want);
  });

  it("doesn't let 'Is it ready by Friday?' or 'Can you include a gallery?' become asked", () => {
    expect(analyse("Website for my shop. Is it doable by Friday?").clientAsked).toEqual([]);
    expect(analyse("Website for my shop. Can you include a gallery?").clientAsked).toEqual([]);
  });

  it("never hedges the main request with a trailing maybe", () => {
    const r = analyse("Need a logo maybe.");
    expect(r.items.find((i) => i.decisionId === "deliverable")?.label).toBe("confirmed");
  });
});
