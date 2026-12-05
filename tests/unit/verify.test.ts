import { describe, expect, it } from "vitest";
import { stillHolds, verifyQuote } from "@/engine/verify";
import { canonText } from "@/engine/canon";

// synthetic example, written for this test
const MSG =
  "Hi, need a modern website for my saree shop. Want to sell online. 5 pages. " +
  "Can you also do SEO? Maybe a blog. Need it live before 20 Jan 🙏";

describe("verifyQuote", () => {
  it("accepts an exact quote and returns the client's exact words", () => {
    const r = verifyQuote(MSG, "website for my saree shop");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.how).toBe("exact");
      expect(MSG.slice(r.evidence.span.start, r.evidence.span.end)).toBe(
        "website for my saree shop",
      );
      expect(r.evidence.verified).toBe(true);
    }
  });

  it("accepts a quote that differs only in case and spacing", () => {
    const r = verifyQuote(MSG, "  WEBSITE  for my Saree shop ");
    expect(r.ok && r.how).toBe("normalised");
    if (r.ok) expect(r.evidence.quote).toBe("website for my saree shop");
  });

  it("rejects an invented quote", () => {
    expect(verifyQuote(MSG, "8 pages")).toEqual({ ok: false, reason: "not_found" });
  });

  it("never matches fuzzily (one letter off is a different quote)", () => {
    expect(verifyQuote(MSG, "website for my sari shop")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("rejects a real quote carrying a value that isn't in it", () => {
    expect(verifyQuote(MSG, "5 pages", { value: "8" })).toEqual({
      ok: false,
      reason: "value_not_in_quote",
    });
  });

  it("accepts a real quote with its own value", () => {
    expect(verifyQuote(MSG, "5 pages", { value: "5" }).ok).toBe(true);
  });

  it("rejects quotes with no content words", () => {
    expect(verifyQuote(MSG, "a")).toEqual({ ok: false, reason: "too_few_words" });
    expect(verifyQuote(MSG, "   ")).toEqual({ ok: false, reason: "empty" });
  });

  it("rejects a quote that is the whole message (can't be evidence for one thing)", () => {
    expect(verifyQuote(MSG + " " + MSG + " " + MSG, MSG + " " + MSG)).toEqual({
      ok: false,
      reason: "too_long",
    });
  });

  it("picks the occurrence nearest a hint", () => {
    const text = "logo now, logo later";
    const r = verifyQuote(text, "logo", { near: 12 });
    expect(r.ok && r.evidence.span.start).toBe(10);
    if (r.ok) expect(r.occurrences).toBe(2);
  });
});

describe("stillHolds (copy-time re-check)", () => {
  it("holds while the original is unchanged", () => {
    const r = verifyQuote(MSG, "5 pages");
    expect(r.ok && stillHolds(MSG, r.evidence, "5")).toBe(true);
  });

  it("fails once the source words are edited away", () => {
    const r = verifyQuote(MSG, "5 pages");
    expect(r.ok && stillHolds(MSG.replace("5 pages", "8 pages"), r.evidence)).toBe(false);
  });

  it("fails when the value no longer sits in the quote", () => {
    const r = verifyQuote(MSG, "5 pages");
    expect(r.ok && stillHolds(MSG, r.evidence, "8")).toBe(false);
  });
});

/*
 * Property-style test: take every run of 1–6 words from a set of messages,
 * verify it, and check the returned span slices back to text that is the same
 * words (canonically) as the quote. Offsets must never drift.
 */
describe("property: verified spans slice back to the quote", () => {
  const samples = [
    MSG,
    "ﬁnal logo ① by ５ Dec, budget Rs 15k",
    "bhai mujhe ek website chahiye, jaldi 😊 5 pages, आज ही",
    "İstanbul shop — “premium” look… 3 reels/week",
  ];

  it("holds for every word run in the samples", () => {
    let checked = 0;
    for (const s of samples) {
      const words = s.split(/\s+/).filter(Boolean);
      for (let i = 0; i < words.length; i++) {
        for (let n = 1; n <= 6 && i + n <= words.length; n++) {
          const q = words.slice(i, i + n).join(" ");
          const r = verifyQuote(s, q, { minContentWords: 0 });
          if (!r.ok) continue;
          const back = s.slice(r.evidence.span.start, r.evidence.span.end);
          expect(back).toBe(r.evidence.quote);
          expect(canonText(back)).toBe(canonText(q));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
