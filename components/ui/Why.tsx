"use client";
/* The small "Why?" button: shows, in one sentence, the rule that fired. */
import { Info } from "lucide-react";
import { Popover } from "radix-ui";

export function Why({ text, label = "Why?" }: { text: string; label?: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md px-1 text-[14px] font-semibold text-muted hover:text-ink"
        aria-label={`${label} ${text}`}
      >
        <Info size={16} aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">{label}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={4}
          collisionPadding={16}
          className="fade-in z-50 max-w-72 rounded-md border border-line bg-surface px-3 py-2 text-[15px] text-ink shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
        >
          {text}
          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
