/* Status is always an icon plus a word. Set in ink, never colour alone. */
import { Check, Square, Waves } from "lucide-react";
import type { Label } from "@/engine/types";
import s from "./v2.module.css";

const WORD: Record<Label, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

export function StatusIcon({ label, size = 18 }: { label: Label; size?: number }) {
  if (label === "confirmed") return <Check size={size} strokeWidth={2.75} aria-hidden="true" />;
  if (label === "unclear") return <Waves size={size} strokeWidth={2.5} aria-hidden="true" />;
  return <Square size={size - 3} fill="currentColor" strokeWidth={0} aria-hidden="true" />;
}

export function Status({ label, className = "" }: { label: Label; className?: string }) {
  return (
    <span className={`${s.status} ${className}`}>
      <StatusIcon label={label} />
      {WORD[label]}
    </span>
  );
}
