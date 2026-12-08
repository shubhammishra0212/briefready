/*
 * Prints the improvement metrics on the SYNTHETIC sets (improvement-sets.ts).
 * Floors only stop things getting worse; the numbers quoted in docs/RESULTS.md
 * come from this output.
 */
import { describe, expect, it } from "vitest";
import { scoreCareful, scoreImplied, scorePen } from "./improvement-eval";
import {
  CAREFUL_DEV,
  CAREFUL_FRESH,
  CAREFUL_HELDOUT,
  IMPLIED_DEV,
  IMPLIED_HELDOUT,
  PEN_DEV,
  PEN_HELDOUT,
} from "./improvement-sets";
import { CAREFUL_INDEPENDENT, IMPLIED_INDEPENDENT, PEN_INDEPENDENT } from "./independent-sets";

describe("improvement metrics (synthetic sets)", () => {
  for (const [name, set] of [
    ["dev", CAREFUL_DEV],
    ["held-out", CAREFUL_HELDOUT],
    ["fresh held-out", CAREFUL_FRESH],
    ["independent", CAREFUL_INDEPENDENT],
  ] as const) {
    it(`careful reader, ${name}`, () => {
      const s = scoreCareful(set);
      console.log(
        `[careful] ${name}: violations ${s.violations} of ${s.total}; statuses found ${s.found} of ${s.total}; ` +
          `main deliverable downgraded ${s.downgraded} of ${s.cases}\n  ${s.notes.join("\n  ")}`,
      );
      expect(s.total).toBeGreaterThan(0);
    });
  }
  for (const [name, set] of [
    ["dev", IMPLIED_DEV],
    ["held-out", IMPLIED_HELDOUT],
    ["independent", IMPLIED_INDEPENDENT],
  ] as const) {
    it(`because you wrote, ${name}`, () => {
      const s = scoreImplied(set);
      console.log(
        `[implied] ${name}: found ${s.found} of ${s.total}; false fires ${s.falseFires} over ${s.requests} requests` +
          `\n  ${s.notes.join("\n  ")}`,
      );
      expect(s.total).toBeGreaterThan(0);
    });
  }
  for (const [name, set] of [
    ["dev", PEN_DEV],
    ["held-out", PEN_HELDOUT],
    ["independent", PEN_INDEPENDENT],
  ] as const) {
    it(`red pen, ${name}`, () => {
      const s = scorePen(set);
      console.log(
        `[redpen] ${name}: unsupported caught ${s.caught} of ${s.unsupported}; supported wrongly struck ${s.struckWrongly} of ${s.supported}; unchecked ${s.unchecked} of ${s.lines} lines` +
          `\n  ${s.notes.join("\n  ")}`,
      );
      expect(s.lines).toBeGreaterThan(0);
    });
  }
});
