/*
 * The rule fixes of 7 December 2026, one case each, worded differently from
 * the eval sets so they test the pattern, not the sentence. All SYNTHETIC.
 */
import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";

const item = (text: string, id: string) =>
  analyse(text).items.find((i) => i.decisionId === id && i.label !== "missing");

describe("budget", () => {
  it("reads a plain amount right after a money word", () => {
    expect(item("My budget is 6000 for this.", "budget")?.evidence?.quote).toBe("budget is 6000");
    expect(item("we are paying 1200 per reel", "budget")?.normalised).toBe("₹1,200");
    expect(item("लोगो चाहिए, बजट 2500", "budget")?.label).toBe("confirmed");
  });

  it("reads 'I'll give 5k' in Hinglish", () => {
    expect(item("ek poster bana do, 5k dunga", "budget")?.label).toBe("confirmed");
  });

  it("does not read a 4k budget as a 4K file format", () => {
    expect(item("reel edit karna hai, 4k dunga", "done")).toBeUndefined();
    expect(item("Need the final video in 4k", "done")?.label).toBe("confirmed");
  });

  it("does not read other numbers as money", () => {
    expect(item("Need a website, we have 15k followers", "budget")).toBeUndefined();
    expect(item("Need 300 product photos edited", "budget")).toBeUndefined();
    expect(item("price list has 250 items", "budget")?.label).not.toBe("confirmed");
  });

  it("marks 'to be discussed' Unclear, not Confirmed", () => {
    const b = item("Need an app. Price can be discussed later.", "budget");
    expect(b?.label).toBe("unclear");
  });
});

describe("who gives the content", () => {
  it("reads the asset first, then who sends it", () => {
    expect(item("The photos we will share on Monday.", "content")?.label).toBe("confirmed");
    expect(item("logo design chahiye, text main dunga", "content")?.label).toBe("confirmed");
    expect(item("पोस्टर चाहिए, फोटो हम भेजेंगे", "content")?.label).toBe("confirmed");
  });
});

describe("approver", () => {
  it("reads a named person between the role and the verb", () => {
    expect(item("Our manager Priya will approve the designs.", "approver")?.label).toBe(
      "confirmed",
    );
    expect(item("My sister and I will review it.", "approver")?.label).toBe("confirmed");
    expect(item("The client's team must sign off.", "approver")?.label).toBe("confirmed");
  });

  it("does not take the freelancer for the approver", () => {
    expect(item("You will review the copy.", "approver")).toBeUndefined();
  });
});

describe("payment terms", () => {
  it("reads advance and on-delivery terms", () => {
    expect(item("Need a logo. 30% advance, rest on delivery.", "payment")?.label).toBe("confirmed");
    expect(item("Full payment upfront is fine.", "payment")?.label).toBe("confirmed");
  });

  it("keeps a real payment feature as a feature", () => {
    expect(item("Website with online payment and booking", "features")).toBeDefined();
    expect(item("Website with online payment and booking", "payment")).toBeUndefined();
  });

  it("does not call payment terms a payment feature", () => {
    const r = analyse("Need a menu design. Payment 40% advance.");
    expect(r.items.some((i) => i.decisionId === "features" && i.label !== "missing")).toBe(false);
  });
});

describe("stated look", () => {
  it("confirms a concrete look", () => {
    expect(item("Need a flyer. Colours should be teal and white.", "style")?.label).toBe(
      "confirmed",
    );
  });

  it("leaves a look made only of vague words Unclear", () => {
    expect(item("Need a flyer. Style should be modern and clean.", "style")?.label).toBe("unclear");
  });
});

describe("what they want and how many", () => {
  it("knows pitch decks and slides", () => {
    expect(item("Need a pitch deck, 10 slides.", "deliverable")?.evidence?.quote).toBe(
      "pitch deck",
    );
    expect(item("Need a pitch deck, 10 slides.", "quantity")?.label).toBe("confirmed");
  });

  it("knows Hindi-script nouns", () => {
    expect(item("मुझे वेबसाइट चाहिए, 6 पेज", "deliverable")?.label).toBe("confirmed");
    expect(item("मुझे वेबसाइट चाहिए, 6 पेज", "quantity")?.label).toBe("confirmed");
  });
});

describe("dates", () => {
  it("reads 'by the 9th' as a deadline", () => {
    expect(item("Need the banner by the 9th.", "deadline")?.evidence?.quote).toBe("the 9th");
  });

  it("does not read 'about 3 hours' as a date", () => {
    const r = analyse("Edit a vlog, about 3 hours of footage.");
    expect(r.items.some((i) => i.decisionId === "date")).toBe(false);
  });
});

describe("a listed set of pages (synthetic)", () => {
  const named = (t: string) =>
    JSON.stringify(analyse(t)).match(/(\d+) pages, named/)?.[1] ?? null;

  it("counts pages we don't know by name when the client is listing pages", () => {
    expect(named("Pages: home, menu, about, order, contact.")).toBe("5");
    expect(named("home, gallery, contact and booking calendar pages")).toBe("4");
  });

  it("doesn't count a description as a page", () => {
    expect(named("We need home, about and contact pages, and a clean modern look.")).toBe("3");
    expect(named("Need a website with home, about, contact. Budget 40k and quick delivery.")).toBe(
      "3",
    );
  });
});
