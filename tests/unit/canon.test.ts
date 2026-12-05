/*
 * The RT1 traps: five ways naive string matching gets offsets or boundaries wrong.
 * These were found before the build (docs: feasibility notes) and must all pass.
 */
import { describe, expect, it } from "vitest";
import {
  canon,
  clipGraphemes,
  findInOriginal,
  findWhole,
  graphemeLength,
  toOriginalSpan,
} from "@/engine/canon";

const slice = (s: string, sp: { start: number; end: number }) => s.slice(sp.start, sp.end);

describe("RT1 trap 1 — Devanagari word boundaries", () => {
  const text = "वेबसाइट जल्दी चाहिए";

  it("JavaScript's \\b fails here (documents why we don't use it)", () => {
    expect(/\bजल्दी\b/u.test(text)).toBe(false);
  });

  it("finds a Devanagari word with Unicode boundaries", () => {
    const r = findInOriginal(text, "जल्दी");
    expect(r.how).toBe("exact");
    expect(slice(text, r.spans[0])).toBe("जल्दी");
  });

  it("does not match inside a longer Devanagari word", () => {
    expect(findInOriginal("मुझे जल्दीसे चाहिए", "जल्दी").how).toBe("none");
  });
});

describe("RT1 trap 2 — NFKC changes length", () => {
  const text = "ﬁnal logo ① by ５ Dec";

  it("NFKC really does change the length", () => {
    expect(text.length).toBe(20);
    expect(text.normalize("NFKC").length).toBe(21);
  });

  it("maps a normalised match back to the exact original characters", () => {
    const r = findInOriginal(text, "final logo");
    expect(r.how).toBe("normalised");
    expect(slice(text, r.spans[0])).toBe("ﬁnal logo");
  });

  it("finds a full-width digit and returns the original glyph", () => {
    const r = findInOriginal(text, "5 Dec");
    expect(slice(text, r.spans[0])).toBe("５ Dec");
  });
});

describe("RT1 trap 3 — lower-casing changes length", () => {
  const text = "İstanbul shop";

  it("toLowerCase really does change the length", () => {
    expect(text.toLowerCase().length).toBe(14);
  });

  it("offsets after the changed character stay correct", () => {
    const r = findInOriginal(text, "SHOP");
    expect(r.spans[0]).toEqual({ start: 9, end: 13 });
    expect(slice(text, r.spans[0])).toBe("shop");
  });

  it("the changed word itself still matches exactly", () => {
    expect(slice(text, findInOriginal(text, "İstanbul").spans[0])).toBe("İstanbul");
  });
});

describe("RT1 trap 4 — emoji and surrogate pairs", () => {
  const text = "👍🏽 5 pages pls";

  it("offsets are UTF-16 units and slice back exactly", () => {
    const r = findInOriginal(text, "5 pages");
    expect(r.spans[0].start).toBe(5);
    expect(slice(text, r.spans[0])).toBe("5 pages");
  });

  it("an emoji counts as one visible character", () => {
    expect(graphemeLength("👍🏽 ok")).toBe(4);
  });

  it("cutting a snippet never splits an emoji", () => {
    const cut = clipGraphemes(text, 1);
    expect(cut).toBe("👍🏽…");
    expect(cut.isWellFormed()).toBe(true);
  });

  it("a quote that includes the emoji still verifies", () => {
    expect(slice(text, findInOriginal(text, "👍🏽 5 pages").spans[0])).toBe("👍🏽 5 pages");
  });
});

describe("RT1 trap 5 — digits need a boundary", () => {
  it("indexOf gives a false hit", () => {
    expect("need 15 pages".indexOf("5 pages")).toBe(6);
  });

  it("'5 pages' does not match inside '15 pages'", () => {
    expect(findInOriginal("need 15 pages", "5 pages").how).toBe("none");
  });

  it("'5 pages' still matches next to punctuation", () => {
    expect(findInOriginal("site (5 pages)", "5 pages").how).toBe("exact");
  });
});

describe("canon map", () => {
  it("collapses whitespace and still maps back", () => {
    const text = "Need   a\n\n5  page   site";
    const r = findInOriginal(text, "5 page site");
    expect(r.how).toBe("normalised");
    expect(slice(text, r.spans[0])).toBe("5  page   site");
  });

  it("folds curly quotes", () => {
    const text = "it’s for my shop";
    expect(slice(text, findInOriginal(text, "it's for").spans[0])).toBe("it’s for");
  });

  it("every canonical range maps to a well-formed original slice", () => {
    const text = "👍🏽 ﬁnal İstanbul जल्दी ５ pages";
    const c = canon(text);
    for (let i = 0; i < c.text.length; i++) {
      for (let j = i + 1; j <= c.text.length; j++) {
        const sp = toOriginalSpan(c, i, j);
        expect(sp.start).toBeLessThan(sp.end);
        expect(text.slice(sp.start, sp.end).isWellFormed()).toBe(true);
      }
    }
  });

  it("findWhole finds every occurrence", () => {
    expect(findWhole("logo, logo and logos", "logo")).toEqual([0, 6]);
  });
});
