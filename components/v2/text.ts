/* Plain-data helpers for variant 2. No React, safe on server and client. */
import type { DemoMark } from "@/components/home/demoData";

export type Seg = { text: string; clip: boolean; vague: boolean };

/** Cut the message at every mark edge; each piece knows which marks cover it. */
export function segments(text: string, marks: DemoMark[]): Seg[] {
  const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort(
    (a, b) => a - b,
  );
  return cuts.slice(0, -1).map((start, n) => {
    const end = cuts[n + 1];
    const inside = marks.filter((m) => m.start <= start && end <= m.end);
    return {
      text: text.slice(start, end),
      clip: inside.some((m) => m.kind === "clip"),
      vague: inside.some((m) => m.kind === "vague"),
    };
  });
}

/** The reply, split into the client's own words and the questions threaded into them. */
export function splitReply(text: string, inserted: { start: number; end: number }[]) {
  const out: { text: string; inserted: boolean }[] = [];
  let at = 0;
  for (const r of [...inserted].sort((a, b) => a.start - b.start)) {
    if (r.start > at) out.push({ text: text.slice(at, r.start), inserted: false });
    out.push({ text: text.slice(r.start, r.end), inserted: true });
    at = r.end;
  }
  if (at < text.length) out.push({ text: text.slice(at), inserted: false });
  return out;
}
