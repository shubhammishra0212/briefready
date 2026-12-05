import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";
import { applyEdits, baseQuestions, recheck } from "@/engine/provenance";

// synthetic example
const MSG = "Need a modern website for my saree shop. 5 pages. Need it quickly.";
const r = analyse(MSG);
const id = (d: string) => r.items.find((i) => i.decisionId === d)!.id;

describe("provenance", () => {
  it("editing '5 pages' to '8 pages' becomes the user's handwriting with a confirm question", () => {
    const { lines, added } = applyEdits(r, [
      { kind: "edit", itemId: id("quantity"), text: "8 pages" },
    ]);
    const line = lines.find((l) => l.decisionId === "quantity")!;
    expect(line.provenance).toBe("edited");
    expect(line.userText).toBe("8 pages");
    expect(line.was?.quote).toBe("5 pages");
    expect(added[0].text).toBe("Just to confirm: 8 pages?");
    expect(MSG.slice(0, added[0].anchor)).toMatch(/5 pages$/);
  });

  it("an edit that keeps the client's words is still the client's", () => {
    const { lines } = applyEdits(r, [{ kind: "edit", itemId: id("quantity"), text: "5  PAGES" }]);
    expect(lines.find((l) => l.decisionId === "quantity")!.provenance).toBe("client");
  });

  it("filling a black bar is a proposal, never a clipping", () => {
    const { lines, added } = applyEdits(r, [
      { kind: "propose", itemId: id("budget"), text: "₹20,000" },
    ]);
    const line = lines.find((l) => l.decisionId === "budget")!;
    expect(line.provenance).toBe("your_proposal");
    expect(line.evidence).toBeUndefined();
    expect(added[0].text).toBe("I'd suggest ₹20,000. Does that work for you?");
  });

  it("a proposal replaces the original question for that decision", () => {
    const qs = baseQuestions(r, [{ kind: "propose", itemId: id("budget"), text: "₹20,000" }]);
    expect(qs.filter((q) => q.decisionId === "budget").map((q) => q.text)).toEqual([
      "I'd suggest ₹20,000. Does that work for you?",
    ]);
  });

  it("answering an Unclear word quotes it back", () => {
    const { added } = applyEdits(r, [{ kind: "edit", itemId: id("deadline"), text: "20 Jan" }]);
    expect(added[0].text).toBe('You mentioned "quickly". Would 20 Jan work?');
  });
});

describe("copy-time re-check", () => {
  it("passes when nothing was tampered with", () => {
    expect(recheck(MSG, applyEdits(r, []).lines)).toEqual([]);
  });

  it("blocks a client line whose words are gone from the original", () => {
    const tampered = MSG.replace("5 pages", "8 pages");
    const blocked = recheck(tampered, applyEdits(r, []).lines);
    expect(blocked.map((b) => b.itemId)).toEqual([id("quantity")]);
  });

  it("blocks a doctored quote (mutation)", () => {
    const lines = applyEdits(r, []).lines.map((l) =>
      l.decisionId === "deliverable" && l.evidence
        ? { ...l, evidence: { ...l.evidence, quote: "website for my jewellery shop" } }
        : l,
    );
    expect(recheck(MSG, lines).length).toBe(1);
  });
});
