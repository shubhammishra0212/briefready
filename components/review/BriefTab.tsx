"use client";
import { Ban, ChevronRight, MessageCircleQuestion, RotateCcw, Shapes, X } from "lucide-react";
import { DECISIONS } from "@/engine/label";
import type { GateAnswer, Line } from "@/engine/provenance";
import type { DeliverableKind, Excluded, Gate, Group, Review } from "@/engine/types";
import { GatesSection } from "./GatesSection";
import { BlackBar, Clipping } from "../marks/Marks";
import { Button } from "../ui/Button";
import { Why } from "../ui/Why";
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
  onAnswer: (gate: Gate, answer: GateAnswer) => void;
  /** What isn't included: the client's own no's, then the user's No answers. */
  excluded: Excluded[];
};

const KIND_WORD: Record<DeliverableKind, string> = {
  website: "Website",
  app: "App",
  logo: "Logo and brand",
  video: "Video",
  social: "Social media",
  print: "Print design",
  other: "Other",
};

export function BriefTab({
  review,
  lines,
  selectedId,
  onSelect,
  onSave,
  onRemove,
  onAnswer,
  excluded,
}: Props) {
  const visible = lines.filter((l) => !l.removed && !QUOTE_DECISIONS.has(l.decisionId) && !l.gate);
  const main = lines.find(
    (l) => l.decisionId === "deliverable" && l.label === "confirmed" && l.evidence,
  );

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

      {review.kind && main?.evidence ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
          <Shapes size={16} aria-hidden="true" className="text-muted" />
          <span className="font-semibold">{KIND_WORD[review.kind]} job</span>
          <span className="text-muted">because they wrote</span>
          <button type="button" onClick={() => onSelect(main.id)} aria-label="Show where">
            <Clipping text={main.evidence.quote} />
          </button>
        </p>
      ) : null}

      {review.clientAsked.length > 0 ? (
        <section
          aria-labelledby="client-asked"
          className="rounded-md border border-line bg-paper px-4 py-3"
        >
          <h3 id="client-asked" className="flex items-center gap-2 text-[15px] font-semibold">
            <MessageCircleQuestion size={17} aria-hidden="true" />
            The client asked you
          </h3>
          <p className="mt-0.5 text-[15px] text-muted">
            Questions for you, not part of the job yet. Answer them in your reply.
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {review.clientAsked.map((i) => (
              <li key={i.id} className="flex items-center gap-1">
                {i.evidence ? <Clipping text={i.evidence.quote} /> : null}
                <Why text={i.why} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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

      <GatesSection
        gates={review.gates ?? []}
        lines={lines}
        selectedId={selectedId}
        onSelect={onSelect}
        onAnswer={onAnswer}
        onSave={onSave}
        onRemove={onRemove}
      />

      {excluded.length > 0 ? (
        <section aria-labelledby="not-included">
          <h3
            id="not-included"
            className="mb-1 flex items-center gap-2 text-[15px] font-semibold text-muted"
          >
            <Ban size={16} aria-hidden="true" />
            Not included unless confirmed
          </h3>
          <ul>
            {excluded.map((x) => (
              <li
                key={x.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-line py-3 last:border-b-0 sm:grid-cols-[132px_minmax(0,1fr)_auto]"
              >
                <span className="text-[15px] font-semibold">{x.text}</span>
                <span className="col-start-1 row-start-2 min-w-0 sm:col-start-2 sm:row-start-1">
                  {x.careful === "gate_no" ? (
                    <span className="inline-flex items-center gap-1.5 text-[15px] text-muted">
                      <X size={15} strokeWidth={2.5} aria-hidden="true" />
                      You answered No
                    </span>
                  ) : x.evidence ? (
                    <Clipping text={x.evidence.quote} />
                  ) : null}
                </span>
                <span className="col-start-2 row-start-1 flex items-center gap-1 sm:col-start-3">
                  {x.careful === "gate_no" ? (
                    <Button
                      variant="ghost"
                      className="px-3 text-[14px]"
                      onClick={() => {
                        const g = review.gates?.find((y) => `gate-no-${y.id}` === x.id);
                        if (g) onAnswer(g, "unsure");
                      }}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      Ask again
                    </Button>
                  ) : null}
                  <Why text={x.why} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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
