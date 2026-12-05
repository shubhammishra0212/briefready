/* "Maybe a blog" is not a request for a blog. All messages here are synthetic. */
import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";
import { replyInTheirWords } from "@/engine/render/reply";

const line = (t: string, decisionId: string) =>
  analyse(t).items.filter((i) => i.decisionId === decisionId);

describe("hedges", () => {
  it("keeps a hedged feature as Unclear next to a plain one", () => {
    const items = line("Need a website. Can you also do SEO? Maybe a blog.", "features");
    expect(items.map((i) => [i.label, i.evidence?.quote])).toEqual([
      ["confirmed", "SEO"],
      ["unclear", "Maybe a blog"],
    ]);
    expect(items[1].why).toContain('"Maybe"');
  });

  it("asks whether the hedged thing is part of the job, right after it", () => {
    const text = "Need a website, shayad blog bhi";
    const r = analyse(text);
    const q = r.questions.find((x) => x.id.startsWith("q-hedge-"));
    expect(q?.text).toBe('You wrote "shayad blog". Should that be part of this job?');
    expect(q?.anchor).toBe(text.indexOf("blog") + 4);
    const reply = replyInTheirWords(text, r.questions);
    expect(reply.originalUnchanged).toBe(true);
    expect(reply.fellBack).toBe(false);
  });

  it("uses the usual Unclear question for a hedged date", () => {
    const r = analyse("Need a logo, maybe by Friday.");
    const d = r.items.find((i) => i.decisionId === "deadline");
    expect(d?.label).toBe("unclear");
    expect(d?.hedged).toBeUndefined();
    expect(r.questions.map((q) => q.text)).toContain(
      'You mentioned "maybe by Friday". By what date do you need it?',
    );
  });

  it("does not hedge across a comma or a long gap", () => {
    expect(line("Maybe we talk later, I need SEO.", "features")[0].label).toBe("confirmed");
    expect(
      line("Maybe after the launch next month we also think about SEO", "features")[0].label,
    ).toBe("confirmed");
  });

  it("blurs the whole hedged phrase in the message", () => {
    const r = analyse("Need a website. Maybe a blog.");
    expect(r.vague.map((v) => r.original.slice(v.span.start, v.span.end))).toContain(
      "Maybe a blog",
    );
  });
});
