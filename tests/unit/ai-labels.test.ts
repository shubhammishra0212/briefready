/*
 * The AI may point at the client's words; code decides the label. Found in the
 * Dec 2026 security pass: a verified quote alone used to be enough for
 * Confirmed, even "Budget not decided". All text and candidates are synthetic.
 */
import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";

describe("AI candidates can't mark unsettled words Confirmed", () => {
  const label = (r: ReturnType<typeof analyse>, id: string) =>
    r.items.find((i) => i.decisionId === id)?.label;

  it("negated, deferred or mismatched quotes stay Unclear and keep their questions", () => {
    const text =
      "Budget not decided yet, maybe we pay later. Also we have not agreed any deadline.";
    const rulesOnly = analyse(text);
    const withAi = analyse(text, {
      aiCandidates: [
        { decisionId: "budget", group: "budget", quote: "Budget not decided", value: null },
        { decisionId: "deadline", group: "timeline", quote: "agreed any deadline", value: null },
        { decisionId: "approver", group: "roles", quote: "we pay later", value: null },
      ],
    });
    for (const id of ["budget", "deadline", "approver"])
      expect(label(withAi, id)).not.toBe("confirmed");
    expect(withAi.counts.confirmed).toBe(rulesOnly.counts.confirmed);
    expect(withAi.counts.toAsk).toBeGreaterThanOrEqual(rulesOnly.counts.toAsk);
  });

  it("a budget quote with no amount, or asked as a question, isn't Confirmed", () => {
    const r = analyse("Need a logo. What would the budget be? We have a reasonable budget", {
      aiCandidates: [
        { decisionId: "budget", group: "budget", quote: "What would the budget be", value: null },
        { decisionId: "budget", group: "budget", quote: "a reasonable budget", value: null },
      ],
    });
    expect(label(r, "budget")).not.toBe("confirmed");
  });

  it("takes the group from our decision list, not from the model", () => {
    const r = analyse("Need a logo, the owner Priya signs off on it", {
      aiCandidates: [
        {
          decisionId: "approver",
          group: "budget",
          quote: "the owner Priya signs off",
          value: "Priya",
        },
      ],
    });
    const item = r.items.find((i) => i.decisionId === "approver");
    expect(item?.group).toBe("roles");
  });

  it("a plain, stated answer found by AI is still Confirmed", () => {
    const r = analyse("Need a logo. Approval will come from our founder Priya", {
      aiCandidates: [
        {
          decisionId: "approver",
          group: "roles",
          quote: "Approval will come from our founder Priya",
          value: "Priya",
        },
      ],
    });
    expect(label(r, "approver")).toBe("confirmed");
  });
});
