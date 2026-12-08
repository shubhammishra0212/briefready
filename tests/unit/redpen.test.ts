import { describe, expect, it } from "vitest";
import { checkBrief, correctionsList } from "@/engine/redpen";

const verdicts = (client: string, brief: string) =>
  checkBrief(client, brief).claims.map((c) => [c.verdict, c.reason]);

describe("Red Pen", () => {
  it("strikes an invented deadline and 'SEO included', each with the client's real words", () => {
    const r = checkBrief(
      "Need a website for my bakery quickly. Can you also do SEO?",
      "Website for a bakery\nDeadline: 2 weeks\nSEO: included",
    );
    expect(r.claims.map((c) => c.verdict)).toEqual([
      "supported",
      "not_in_message",
      "not_in_message",
    ]);
    expect(r.claims[1].reason).toBe('The client wrote "quickly", no date given.');
    expect(r.claims[2].reason).toBe('The client asked about "SEO". They didn\'t request it.');
    expect(r.tally).toEqual({ supported: 1, not_in_message: 2, unchecked: 0 });
  });

  it("catches a changed amount and a thing the client said no to", () => {
    expect(
      verdicts(
        "Logo for my cafe. No business cards needed. Budget ₹5,000.",
        "Budget: ₹8,000\nDeliverables: logo, business cards",
      ),
    ).toEqual([
      ["not_in_message", 'The client wrote "₹5,000", not this.'],
      ["not_in_message", 'The client said no: "No business cards needed".'],
    ]);
  });

  it("leaves the freelancer's own terms Unchecked, never fine", () => {
    const r = checkBrief("Need a logo.", "Revisions: 3 rounds\nPayment terms: 50% advance");
    expect(r.claims.every((c) => c.verdict === "unchecked")).toBe(true);
  });

  it("checks each part of a list on its own", () => {
    const r = checkBrief("Online store. Payment through UPI.", "Payments: UPI and cards");
    expect(r.claims[0].verdict).toBe("not_in_message");
  });

  it("every supporting quote is the client's exact words", () => {
    const client = "Need a 5 page website for my bakery by 20 December. Budget ₹40,000.";
    for (const c of checkBrief(client, "5 pages\nBy 20 December\nBudget ₹40,000").claims)
      if (c.client)
        expect(client.slice(c.client.span.start, c.client.span.end)).toBe(c.client.quote);
  });

  it("writes a corrections list", () => {
    const r = checkBrief("Need a logo quickly.", "Logo\nDeadline: 3 days");
    expect(correctionsList(r)).toBe(
      `1 supported · 1 not in the client's message · 0 unchecked\n\n- Remove or confirm: "Deadline: 3 days". The client wrote "quickly", no date given.`,
    );
  });
});
