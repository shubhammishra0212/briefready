/*
 * THE QUOTE GATE (CI fails the build if this fails).
 *
 * For every sample and every fixture: each Confirmed or Unclear item must carry
 * evidence whose span slices back to its exact quote in the original, and every
 * checklist row and summary clipping must be cited the same way.
 * Target and result must both be: 0 items without a verified quote.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { analyse } from "@/engine/analyse";
import { stillHolds } from "@/engine/verify";
import type { Review } from "@/engine/types";
import { SYNTHETIC_SAMPLES } from "./samples";

function fixtureTexts(): string[] {
  const root = join(__dirname, "..", "fixtures");
  if (!existsSync(root)) return [];
  const out: string[] = [];
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of readdirSync(join(root, dir.name))) {
      if (!f.endsWith(".json")) continue;
      const data = JSON.parse(readFileSync(join(root, dir.name, f), "utf8")) as { text?: string };
      if (typeof data.text === "string") out.push(data.text);
    }
  }
  return out;
}

export function unverified(r: Review): string[] {
  const bad: string[] = [];
  for (const i of r.items) {
    if (i.label === "missing") continue;
    if (!i.evidence || !stillHolds(r.original, i.evidence)) bad.push(`item ${i.id}`);
  }
  for (const row of r.checklist) {
    if (!row.evidence || !stillHolds(r.original, row.evidence)) bad.push(`row ${row.id}`);
  }
  for (const p of r.summary) {
    if (p.type === "clip" && !stillHolds(r.original, p.evidence)) bad.push(`summary ${p.itemId}`);
  }
  return bad;
}

describe("quote gate", () => {
  const texts = [...SYNTHETIC_SAMPLES, ...fixtureTexts()];

  it(`Confirmed/Unclear items without a verified quote: 0 (across ${texts.length} messages)`, () => {
    const failures: string[] = [];
    for (const t of texts) {
      for (const receivedOn of [undefined, "2026-12-05"]) {
        const bad = unverified(analyse(t, { receivedOn }));
        if (bad.length) failures.push(`${JSON.stringify(t.slice(0, 40))}: ${bad.join(", ")}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
