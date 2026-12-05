/* The message with marks, cut into segments. `shown` limits typed characters; `on(mark)` turns a mark on. */
import type { DemoMark } from "./demoData";

export function MessageText({
  text,
  marks,
  shown = text.length,
  on = () => true,
}: {
  text: string;
  marks: DemoMark[];
  shown?: number;
  on?: (m: DemoMark, index: number) => boolean;
}) {
  const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.start, m.end])])].sort(
    (a, b) => a - b,
  );
  return (
    <>
      {cuts.slice(0, -1).map((start, n) => {
        const end = cuts[n + 1];
        if (start >= shown) return null;
        const inside = marks
          .map((m, i) => ({ m, i }))
          .filter(({ m }) => m.start <= start && end <= m.end);
        const clip = inside.some(({ m, i }) => m.kind === "clip" && on(m, i));
        const vague = inside.some(({ m, i }) => m.kind === "vague" && on(m, i));
        return (
          <span
            key={start}
            className={`demo-seg ${clip ? "is-clip" : ""} ${vague ? "is-vague" : ""}`}
          >
            {text.slice(start, Math.min(end, shown))}
          </span>
        );
      })}
    </>
  );
}
