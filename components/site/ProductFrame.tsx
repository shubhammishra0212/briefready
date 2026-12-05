/*
 * The landing page's product shot is the real engine, run on a synthetic
 * example written by us (labelled as such). Nothing here is mocked up: the
 * labels, quotes and question come from analyse() at render time.
 */
import { analyse } from "@/engine/analyse";
import { DECISIONS } from "@/engine/label";
import type { Item, Review, Span } from "@/engine/types";
import { EXAMPLES } from "@/lib/examples";
import { Badge, BlackBar, Clipping } from "../marks/Marks";

const TITLE = new Map(DECISIONS.map((d) => [d.id, d.title]));
const EXAMPLE = EXAMPLES.find((e) => e.label === "Saree shop, Hinglish")!.text;

export function exampleReview(): Review {
  return analyse(EXAMPLE, { receivedOn: "2026-12-01" });
}

function titleOf(i: Item) {
  return i.title ?? TITLE.get(i.decisionId) ?? "Also mentioned";
}

/** The message with clippings outlined and vague words blurred (static, no handlers). */
export function MarkedMessage({ review }: { review: Review }) {
  const text = review.original;
  const marks: { span: Span; kind: "clip" | "vague" }[] = [
    ...review.items
      .filter((i) => i.label === "confirmed" && i.evidence)
      .map((i) => ({ span: i.evidence!.span, kind: "clip" as const })),
    ...review.vague.map((v) => ({ span: v.span, kind: "vague" as const })),
  ];
  const cuts = [
    ...new Set([0, text.length, ...marks.flatMap((m) => [m.span.start, m.span.end])]),
  ].sort((a, b) => a - b);
  return (
    <p className="font-serif text-[17px] leading-[1.8] text-ink">
      {cuts.slice(0, -1).map((start, n) => {
        const end = cuts[n + 1];
        const inside = marks.filter((m) => m.span.start <= start && end <= m.span.end);
        const cls = [
          inside.some((m) => m.kind === "clip") ? "src-clip" : "",
          inside.some((m) => m.kind === "vague") ? "src-vague" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <span key={start} className={cls || undefined}>
            {text.slice(start, end)}
          </span>
        );
      })}
    </p>
  );
}

export function ProductFrame() {
  const review = exampleReview();
  const pick = (id: string, pred: (i: Item) => boolean = () => true) =>
    review.items.find((i) => i.decisionId === id && pred(i));
  const rows = [
    pick("deliverable"),
    pick("quantity"),
    pick("deadline"),
    pick("features", (i) => Boolean(i.hedged)),
    pick("style"),
    pick("budget"),
  ].filter((i): i is Item => Boolean(i));
  const next = review.questions[0];

  return (
    <figure className="overflow-hidden rounded-xl border border-line-strong bg-surface shadow-[0_1px_0_rgba(23,22,15,0.04),0_24px_48px_-28px_rgba(23,22,15,0.28)]">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <span className="text-[15px] font-semibold">Review</span>
        <span className="text-[14px] text-muted">Example message, written by us</span>
      </div>

      <div className="border-b border-line bg-bg/60 px-5 py-4">
        <p className="mb-1 text-[14px] font-semibold text-muted">Client&rsquo;s message</p>
        <MarkedMessage review={review} />
      </div>

      <ul className="px-5" aria-label="What the client said">
        {rows.map((i) => (
          <li
            key={i.id}
            className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-2.5 last:border-b-0 max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-y-1"
          >
            <span className="text-[14px] font-semibold text-muted max-sm:col-span-1">
              {titleOf(i)}
            </span>
            <span className="min-w-0 max-sm:order-3 max-sm:col-span-2">
              {i.evidence ? (
                <Clipping text={i.evidence.quote} normalised={i.normalised} />
              ) : (
                <BlackBar />
              )}
            </span>
            <Badge label={i.label} />
          </li>
        ))}
      </ul>

      {next ? (
        <figcaption className="border-t border-line bg-bg/60 px-5 py-4">
          <p className="text-[14px] font-semibold text-muted">First question to send</p>
          <p className="mt-1 font-serif text-[17px] leading-snug">{next.text}</p>
        </figcaption>
      ) : null}
    </figure>
  );
}
