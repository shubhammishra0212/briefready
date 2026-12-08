/*
 * The four marks — the product's grammar. Each says what it means in words,
 * so no legend is needed, and each has screen-reader text.
 */
import { Check, CircleHelp, History, Scissors, Split, Square, Waves } from "lucide-react";
import type { Careful, Label } from "@/engine/types";

/** The client said it; code verified it. */
export function Clipping({ text, normalised }: { text: string; normalised?: string }) {
  return (
    <span className="inline-flex max-w-full min-w-0 flex-col items-start gap-0.5">
      <span className="clip">
        <Scissors size={13} aria-hidden="true" />
        <span className="sr-only">Client said: </span>
        <span>{text}</span>
      </span>
      {normalised && normalised !== text ? (
        <span className="pl-1 text-[14px] text-muted">
          <span className="sr-only">Read as </span>
          {normalised}
        </span>
      ) : null}
    </span>
  );
}

/** Nobody said it. To be confirmed. */
export function BlackBar() {
  return (
    <span className="bar">
      <span aria-hidden="true">
        not stated<span className="max-[419px]:hidden"> by client</span>
      </span>
      <span className="sr-only">Not stated by client. To be confirmed.</span>
    </span>
  );
}

/** The user's own words. */
export function HandInk({ text, tag }: { text: string; tag: React.ReactNode }) {
  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <span className="hand">
        <span className="sr-only">You wrote: </span>
        {text}
      </span>
      <span className="text-[14px] font-semibold text-cobalt">{tag}</span>
    </span>
  );
}

const BADGE: Record<Label, { word: string; icon: React.ReactNode; cls: string }> = {
  confirmed: {
    word: "Confirmed",
    icon: <Check size={16} strokeWidth={2.5} aria-hidden="true" />,
    cls: "text-ok",
  },
  unclear: {
    word: "Unclear",
    icon: <Waves size={16} strokeWidth={2.5} aria-hidden="true" />,
    cls: "text-warn",
  },
  missing: {
    word: "Missing",
    icon: <Square size={14} fill="currentColor" aria-hidden="true" />,
    cls: "text-ink",
  },
};

/** Status is always an icon plus a word, never colour alone. */
export function Badge({ label }: { label: Label }) {
  const b = BADGE[label];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[14px] font-semibold whitespace-nowrap ${b.cls}`}
    >
      {b.icon}
      {b.word}
    </span>
  );
}

const CAREFUL: Partial<Record<Careful, { word: string; icon: React.ReactNode }>> = {
  maybe: { word: "Maybe", icon: <CircleHelp size={15} aria-hidden="true" /> },
  conditional: { word: "Only if", icon: <Split size={15} aria-hidden="true" /> },
  off_text: { word: "Earlier chat", icon: <History size={15} aria-hidden="true" /> },
};

/** How the client said it, when it wasn't a plain statement: an icon plus a word. */
export function CarefulTag({ careful }: { careful?: Careful }) {
  const t = careful ? CAREFUL[careful] : undefined;
  if (!t) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[14px] font-semibold whitespace-nowrap text-muted">
      {t.icon}
      {t.word}
    </span>
  );
}
