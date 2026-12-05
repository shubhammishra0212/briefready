"use client";
import { ChevronRight } from "lucide-react";
import { DECISIONS } from "@/engine/label";
import type { Line } from "@/engine/provenance";
import type { Group, Review } from "@/engine/types";
import { BlackBar, Clipping } from "../marks/Marks";
import { ItemRow } from "./ItemRow";

const GROUPS: { id: Group; title: string }[] = [
  { id: "what", title: "What" },
  { id: "items", title: "Pages / items" },
  { id: "features", title: "Features" },
  { id: "content", title: "Content & assets" },
  { id: "timeline", title: "Timeline" },
  { id: "budget", title: "Budget" },
  { id: "roles", title: "Who does what" },
  { id: "other", title: "Other things they mentioned" },
];

const TITLE = new Map(DECISIONS.map((d) => [d.id, d.title]));
const QUOTE_DECISIONS = new Set(DECISIONS.filter((d) => d.kind === "quote").map((d) => d.id));

export function titleOf(l: Line): string {
  return l.title ?? TITLE.get(l.decisionId) ?? "Also mentioned";
}

type Props = {
  review: Review;
  lines: Line[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onSave: (line: Line, text: string) => void;
  onRemove: (line: Line) => void;
};

export function BriefTab({ review, lines, selectedId, onSelect, onSave, onRemove }: Props) {
  const visible = lines.filter((l) => !l.removed && !QUOTE_DECISIONS.has(l.decisionId));

  return (
    <div className="@container space-y-8">
      <p className="text-[17px] leading-loose" aria-label="Summary">
        {review.summary.map((p, i) => {
          if (p.type === "text") {
            // a separator right after a mark is drawn with that mark, so a line never starts with "·"
            const prev = review.summary[i - 1];
            return prev && prev.type !== "text" ? null : (
              <span key={i} className="text-muted">
                {p.text}
              </span>
            );
          }
          const next = review.summary[i + 1];
          const sep = next?.type === "text" ? next.text : "";
          const lead = sep.match(/^\s*·\s*/)?.[0] ?? "";
          return (
            <span key={i}>
              <span className="inline-flex max-w-full items-center gap-1.5 align-middle">
                {p.type === "clip" ? <Clipping text={p.evidence.quote} /> : <BlackBar />}
                {lead ? <span className="text-muted">·</span> : null}
              </span>
              {sep.slice(lead.length) ? (
                <span className="text-muted"> {sep.slice(lead.length)}</span>
              ) : lead ? (
                " "
              ) : null}
            </span>
          );
        })}
      </p>

      {GROUPS.map((g) => {
        const rows = visible.filter((l) => l.group === g.id);
        if (rows.length === 0) return null;
        return (
          <section key={g.id} aria-labelledby={`g-${g.id}`}>
            <h3
              id={`g-${g.id}`}
              className={
                rows.length === 1 && titleOf(rows[0]) === g.title
                  ? "sr-only"
                  : "mb-1 text-[15px] font-semibold text-muted"
              }
            >
              {g.title}
            </h3>
            <ul>
              {rows.map((l) => (
                <ItemRow
                  key={l.id}
                  line={l}
                  title={titleOf(l)}
                  selected={selectedId === l.id}
                  onSelect={() => onSelect(l.id)}
                  onSave={(t) => onSave(l, t)}
                  onRemove={() => onRemove(l)}
                />
              ))}
            </ul>
          </section>
        );
      })}

      <details className="group rounded-md border border-line bg-paper px-4 py-1">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] font-semibold">
          <ChevronRight
            size={17}
            className="transition-transform group-open:rotate-90"
            aria-hidden="true"
          />
          Set in your quote ({review.reminders.length})
          <span className="font-medium text-muted">
            : reminders for you, not questions for the client
          </span>
        </summary>
        <ul className="pb-3">
          {review.reminders.map((r) => (
            <li
              key={r.decisionId}
              className="grid gap-1 border-t border-line py-3 sm:grid-cols-[132px_1fr]"
            >
              <span className="text-[15px] font-semibold">{r.title}</span>
              <span className="flex flex-col items-start gap-1 text-[15px]">
                {r.item?.evidence ? (
                  <>
                    <span className="text-muted">The client already said:</span>
                    <Clipping text={r.item.evidence.quote} />
                  </>
                ) : (
                  r.text
                )}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
