/* A status is always an icon plus a word, in its mark colour. */
import { StatusIcon } from "@/components/v2/Status";
import type { Label } from "@/engine/types";
import s from "./scenes.module.css";

const WORD: Record<Label, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

export function Mark({ label, className = "" }: { label: Label; className?: string }) {
  return (
    <span className={`${s.mark} ${className}`} data-label={label}>
      <StatusIcon label={label} size={17} />
      {WORD[label]}
    </span>
  );
}
