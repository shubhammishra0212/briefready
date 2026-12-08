import { describe, expect, it } from "vitest";
import rules from "@/data/rules.json";
import { analyse } from "@/engine/analyse";
import { applyEdits, baseQuestions } from "@/engine/provenance";

const ids = (text: string) => (analyse(text).gates ?? []).map((g) => g.id);

describe("Because you wrote…", () => {
  it("has 15–25 rules, each with one question that quotes the client", () => {
    expect(rules.rules.length).toBeGreaterThanOrEqual(15);
    expect(rules.rules.length).toBeLessThanOrEqual(25);
    for (const r of rules.rules) expect(r.question).toMatch(/^You wrote "\{quote\}"\. .+\?$/);
  });

  it("asks one question first for 'sell online', quoting the words", () => {
    const r = analyse("Need a website for my saree shop. Want to sell online.");
    const g = r.gates?.find((x) => x.id === "pay-on-site");
    expect(g?.trigger.quote).toBe("sell online");
    expect(g?.question.text).toBe(
      'You wrote "sell online". Will customers pay on the site itself?',
    );
    expect([...r.questions, ...r.askLater].map((q) => q.id)).toContain("q-gate-pay-on-site");
    // the dependents are not asked yet
    expect([...r.questions, ...r.askLater].some((q) => q.text.includes("refund"))).toBe(false);
  });

  it("only fires for the kinds of job it fits", () => {
    expect(ids("Logo for my cafe, it goes on the signboard.")).toContain("print-use");
    expect(ids("Website for my cafe with a signboard photo.")).not.toContain("print-use");
  });

  it("stays quiet when the message already settles it", () => {
    expect(ids("Website for my shop. We already have the domain.")).not.toContain("domain");
    expect(ids("Online store, payment through Razorpay.")).not.toContain("pay-on-site");
  });

  it("never fires on careful words", () => {
    expect(ids("Website for my clinic. Can you also do SEO?")).not.toContain("seo-scope");
    expect(ids("Website for my clinic. No login needed.")).not.toContain("accounts");
    expect(ids("Website for my firm. A blog only if we have time.")).not.toContain("blog-owner");
  });

  it("Yes opens the dependents as Missing lines and questions; No moves it to Not included", () => {
    const r = analyse("Need a website for my saree shop. Want to sell online.");
    const yes = applyEdits(r, [{ kind: "gate", gateId: "pay-on-site", answer: "yes" }]);
    const deps = yes.lines.filter((l) => l.gate?.parent === "pay-on-site");
    expect(deps.map((d) => d.title)).toEqual([
      "Payment methods",
      "Shipping",
      "Returns and refunds",
      "Legal pages",
    ]);
    expect(deps.every((d) => d.label === "missing" && d.why.includes('"sell online"'))).toBe(true);
    const qs = baseQuestions(r, [{ kind: "gate", gateId: "pay-on-site", answer: "yes" }]);
    expect(qs.some((q) => q.id === "q-gate-pay-on-site")).toBe(false);
    expect(qs.filter((q) => q.decisionId.startsWith("gate:pay-on-site:")).length).toBe(4);

    const no = applyEdits(r, [{ kind: "gate", gateId: "pay-on-site", answer: "no" }]);
    expect(no.lines.some((l) => l.gate?.parent === "pay-on-site")).toBe(false);
    expect(no.excluded.map((x) => [x.text, x.evidence?.quote])).toEqual([
      ["Payment on the site", "sell online"],
    ]);
  });

  it("changing Yes to Not sure closes the dependents and asks again", () => {
    const r = analyse("Need a website for my saree shop. Want to sell online.");
    const edits = [
      { kind: "gate" as const, gateId: "pay-on-site", answer: "yes" as const },
      { kind: "gate" as const, gateId: "pay-on-site", answer: "unsure" as const },
    ];
    expect(applyEdits(r, edits).lines.some((l) => l.gate?.parent)).toBe(false);
    expect(baseQuestions(r, edits).some((q) => q.id === "q-gate-pay-on-site")).toBe(true);
  });

  it("a proposal for a dependent replaces its question", () => {
    const r = analyse("Need a website for my saree shop. Want to sell online.");
    const edits = [
      { kind: "gate" as const, gateId: "pay-on-site", answer: "yes" as const },
      {
        kind: "propose" as const,
        itemId: "gate-pay-on-site-shipping",
        text: "Free shipping in Delhi",
      },
    ];
    const qs = baseQuestions(r, edits);
    expect(qs.some((q) => q.id === "q-gate-pay-on-site-shipping")).toBe(false);
    expect(qs.some((q) => q.text.includes("Free shipping in Delhi"))).toBe(true);
  });
});
