/*
 * Measures the rules on the two SYNTHETIC hand-labelled sets in rule-sets.ts.
 * Prints found / labelled and every miss or extra, so a change to the rules
 * shows its effect. The floors below are the scores measured on 7 December
 * 2026 after the rule fixes; they only stop the rules getting worse.
 */
import { describe, expect, it } from "vitest";
import core from "@/data/decisions/core.json";
import { analyse } from "@/engine/analyse";
import { DEV, HELDOUT, type Labelled } from "./rule-sets";

const IDS = new Set(core.decisions.map((d) => d.id));

function score(set: Labelled[]) {
  let found = 0;
  let total = 0;
  const extras: string[] = [];
  const misses: string[] = [];
  set.forEach(({ text, expect: want }, i) => {
    const r = analyse(text);
    const got = new Set(r.items.filter((x) => x.label !== "missing").map((x) => x.decisionId));
    for (const id of want) {
      total++;
      if (got.has(id)) found++;
      else misses.push(`#${i} ${id}`);
    }
    for (const x of r.items)
      if (x.label !== "missing" && IDS.has(x.decisionId) && !want.includes(x.decisionId))
        extras.push(`#${i} ${x.decisionId}: "${x.evidence?.quote ?? ""}"`);
  });
  return { found, total, misses, extras };
}

describe("rules on hand-labelled synthetic sets", () => {
  for (const [name, set, floor] of [
    ["dev", DEV, 42],
    ["held-out", HELDOUT, 36],
  ] as const) {
    it(`${name}: finds what the client touched`, () => {
      const s = score(set);
      console.log(
        `[rule-eval] ${name}: ${s.found}/${s.total} found; extras ${s.extras.length}` +
          `\n  missed: ${s.misses.join(", ") || "none"}` +
          `\n  extras: ${s.extras.join(" | ") || "none"}`,
      );
      expect(s.found).toBeGreaterThanOrEqual(floor);
    });
  }
});
