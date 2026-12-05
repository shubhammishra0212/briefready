/* Small paper-craft pieces shared by the variant. No hooks, safe anywhere. */
import { Check, Square, Waves } from "lucide-react";
import type { Label } from "@/engine/types";
import s from "./v1.module.css";

export { s };

export function Tape({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return <span aria-hidden="true" className={`${s.tape} ${className}`} style={style} />;
}

const STAMP: Record<Label, { word: string; cls: string; icon: React.ReactNode }> = {
  confirmed: {
    word: "Confirmed",
    cls: s.stampConfirmed,
    icon: <Check size={16} strokeWidth={3} aria-hidden="true" />,
  },
  unclear: {
    word: "Unclear",
    cls: s.stampUnclear,
    icon: <Waves size={16} strokeWidth={2.75} aria-hidden="true" />,
  },
  missing: {
    word: "Missing",
    cls: s.stampMissing,
    icon: <Square size={13} fill="currentColor" aria-hidden="true" />,
  },
};

/** Status as a rubber stamp: always the icon and the word. */
export function Stamp({ label, className = "" }: { label: Label; className?: string }) {
  const b = STAMP[label];
  return (
    <span className={`${s.stamp} ${b.cls} ${className}`}>
      {b.icon}
      {b.word}
    </span>
  );
}

/** The black bar, as a strip of gaffer tape. */
export function Gaffer({ className = "" }: { className?: string }) {
  return (
    <span className={`${s.gaffer} ${className}`}>
      <span aria-hidden="true">not stated by client</span>
      <span className="sr-only">Not stated by client. To be confirmed.</span>
    </span>
  );
}

/** A section number set in the margin like a measurement. */
export function Mark({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="flex items-baseline gap-3 text-[15px] font-semibold text-muted">
      <span className="font-serif text-[22px] font-medium text-ink italic">{n}</span>
      <span className="h-px w-8 translate-y-[-5px] bg-current opacity-50" aria-hidden="true" />
      {children}
    </p>
  );
}
