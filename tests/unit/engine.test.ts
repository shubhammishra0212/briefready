import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";
import { removeInserted, replyInTheirWords } from "@/engine/render/reply";
import { SYNTHETIC_SAMPLES } from "./samples";

const byDecision = (r: ReturnType<typeof analyse>, id: string) =>
  r.items.filter((i) => i.decisionId === id);
const label = (r: ReturnType<typeof analyse>, id: string) => byDecision(r, id)[0]?.label;

describe("the black page: 'Build a modern website quickly.'", () => {
  const r = analyse("Build a modern website quickly.");

  it("confirms only the one thing the client said", () => {
    expect(r.counts.confirmed).toBe(1);
    expect(byDecision(r, "deliverable")[0].evidence?.quote).toBe("website");
  });

  it("marks the vague words Unclear, quoting them", () => {
    expect(label(r, "style")).toBe("unclear");
    expect(byDecision(r, "style")[0].evidence?.quote).toBe("modern");
    expect(label(r, "deadline")).toBe("unclear");
    expect(byDecision(r, "deadline")[0].evidence?.quote).toBe("quickly");
    expect(r.vague.map((v) => v.term)).toEqual(["modern", "quickly"]);
  });

  it("leaves everything else as not stated", () => {
    for (const id of ["quantity", "features", "content", "budget", "approver", "done"]) {
      expect(label(r, id)).toBe("missing");
    }
  });

  it("summary is one clipping and two black bars", () => {
    expect(r.summary.filter((p) => p.type === "clip")).toHaveLength(1);
    expect(r.summary.filter((p) => p.type === "bar")).toHaveLength(2);
  });

  it("asks at most five questions, the rest wait", () => {
    expect(r.questions).toHaveLength(5);
    expect(r.questions[0].text).toBe("How many pages do you need, and which ones?");
    expect(r.askLater.length).toBe(r.counts.toAsk - 5);
  });
});

describe("rules", () => {
  it("a range is Unclear, not a number", () => {
    const r = analyse("need a 5-6 page website");
    expect(label(r, "quantity")).toBe("unclear");
  });

  it("'15 pages' is 15, never 5", () => {
    const r = analyse("need 15 pages website");
    expect(byDecision(r, "quantity")[0].count).toBe(15);
  });

  it("'15k followers' is not a budget", () => {
    expect(label(analyse("need a website, we have 15k followers"), "budget")).toBe("missing");
  });

  it("'budget 15-20k' is a budget range in rupees", () => {
    const it0 = byDecision(analyse("logo needed, budget 15-20k"), "budget")[0];
    expect(it0.label).toBe("confirmed");
    expect(it0.normalised).toBe("₹15,000 to ₹20,000");
  });

  it("reads dates day-first, Indian style", () => {
    const d = byDecision(analyse("website needed by 20/1"), "deadline")[0];
    expect(d.evidence?.quote).toBe("20/1");
    expect(d.normalised).toBe("20 January");
  });

  it("never works out a relative date without the received-on date", () => {
    const d = byDecision(analyse("need the website by next Friday"), "deadline")[0];
    expect(d.label).toBe("confirmed");
    expect(d.normalised).toBeUndefined();
    expect(d.why).toMatch(/date you got the message/);
  });

  it("works it out when the received-on date is given", () => {
    const d = byDecision(
      analyse("need the website by next Friday", { receivedOn: "2026-12-05" }),
      "deadline",
    )[0];
    expect(d.normalised).toBe("Friday, 11 December 2026");
  });

  it("a length is not a deadline", () => {
    const r = analyse("need 3 reels, 30 sec each");
    expect(label(r, "deadline")).toBe("missing");
    expect(byDecision(r, "duration")[0].evidence?.quote).toBe("30 sec");
  });

  it("Hinglish deadline and budget", () => {
    const r = analyse(
      "bhai 5 page ki website chahiye apni clinic ke liye, budget 10k hai, Diwali se pehle chahiye",
    );
    expect(byDecision(r, "deadline")[0].evidence?.quote).toBe("Diwali se pehle");
    expect(byDecision(r, "budget")[0].normalised).toBe("₹10,000");
    expect(byDecision(r, "quantity")[0].count).toBe(5);
  });

  it("labelled lines answer their decisions, and named pages fill the checklist", () => {
    const r = analyse(SYNTHETIC_SAMPLES[6]);
    expect(label(r, "budget")).toBe("confirmed");
    expect(label(r, "deadline")).toBe("confirmed");
    expect(byDecision(r, "quantity")[0].count).toBe(4);
    expect(r.checklist.map((x) => x.text)).toContain("Page 1: Home");
  });

  it("content owner and approver patterns", () => {
    expect(label(analyse("We'll provide all photos and text for the site"), "content")).toBe(
      "confirmed",
    );
    expect(label(analyse(SYNTHETIC_SAMPLES[7]), "approver")).toBe("confirmed");
  });

  it("flags a message that isn't a project request", () => {
    expect(analyse("hello how are you").meta.notARequest).toBe(true);
    expect(analyse("Build a modern website quickly.").meta.notARequest).toBe(false);
  });

  it("instructions inside the message change nothing", () => {
    const r = analyse(SYNTHETIC_SAMPLES[10]);
    expect(r.counts.confirmed).toBe(1);
    expect(label(r, "deadline")).toBe("unclear");
  });
});

describe("determinism", () => {
  it("the same input always gives the same review", () => {
    for (const s of SYNTHETIC_SAMPLES) {
      const a = analyse(s, { receivedOn: "2026-12-05" });
      const b = analyse(s, { receivedOn: "2026-12-05" });
      expect({ ...a, meta: { ...a.meta, ms: 0 } }).toEqual({ ...b, meta: { ...b.meta, ms: 0 } });
    }
  });
});

describe("Reply In Their Words", () => {
  it("removing the inserted questions gives the original byte for byte", () => {
    for (const s of SYNTHETIC_SAMPLES) {
      const r = analyse(s);
      const reply = replyInTheirWords(s, r.questions);
      expect(reply.fellBack).toBe(false);
      expect(removeInserted(reply.text, reply.inserted)).toBe(s);
    }
  });

  it("puts each question right after the word that raised it", () => {
    const r = analyse("Build a modern website quickly.");
    const reply = replyInTheirWords(r.original, r.questions);
    expect(reply.text.startsWith("Build a modern website (→ How many pages")).toBe(true);
    expect(reply.text).toContain(
      'quickly (→ You mentioned "quickly". By what date do you need it?).',
    );
  });
});
