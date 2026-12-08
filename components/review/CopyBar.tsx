"use client";
import { ChevronDown, Copy } from "lucide-react";
import { AlertDialog, DropdownMenu } from "radix-ui";
import { Button } from "../ui/Button";
import type { CopyFormat } from "@/engine/render/reply";

const FORMATS: { id: CopyFormat; label: string; hint: string }[] = [
  { id: "reply", label: "Reply in their words", hint: "Questions inside the client's own message" },
  { id: "whatsapp", label: "WhatsApp", hint: "A short numbered list" },
  { id: "markdown", label: "Markdown", hint: "Questions + confirmed checklist" },
  { id: "plain", label: "Plain text", hint: "Just the questions" },
  { id: "checklist", label: "Checklist only", hint: "Confirmed deliverables" },
];

export function CopyBar({
  onCopy,
  onStartOver,
}: {
  onCopy: (f: CopyFormat) => void;
  onStartOver?: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface lg:left-(--panel-offset)">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {onStartOver ? (
          <AlertDialog.Root>
            <AlertDialog.Trigger asChild>
              <Button variant="secondary">Start over</Button>
            </AlertDialog.Trigger>
            <AlertDialog.Portal>
              <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
              <AlertDialog.Content className="fade-in fixed top-1/2 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-md bg-surface p-5">
                <AlertDialog.Title className="text-[19px] font-semibold">
                  Start over?
                </AlertDialog.Title>
                <AlertDialog.Description className="mt-2 text-[15px] text-muted">
                  This clears the message, the brief and your edits from this screen. We never kept
                  a copy.
                </AlertDialog.Description>
                <div className="mt-5 flex justify-end gap-2">
                  <AlertDialog.Cancel asChild>
                    <Button variant="secondary">Keep working</Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action asChild>
                    <Button variant="primary" onClick={onStartOver}>
                      Start over
                    </Button>
                  </AlertDialog.Action>
                </div>
              </AlertDialog.Content>
            </AlertDialog.Portal>
          </AlertDialog.Root>
        ) : (
          <span />
        )}

        <div className="flex items-stretch">
          <Button variant="primary" className="rounded-r-none px-5" onClick={() => onCopy("reply")}>
            <Copy size={17} aria-hidden="true" />
            Copy reply
          </Button>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button
                variant="primary"
                className="rounded-l-none border-l border-white/25 px-3"
                aria-label="Other copy formats"
              >
                <ChevronDown size={18} aria-hidden="true" />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                side="top"
                sideOffset={6}
                className="fade-in z-50 w-72 rounded-md border border-line bg-surface p-1 shadow-[0_4px_16px_rgba(0,0,0,0.1)]"
              >
                <DropdownMenu.Label className="px-3 py-2 text-[14px] font-semibold text-muted">
                  Copy as
                </DropdownMenu.Label>
                {FORMATS.map((f) => (
                  <DropdownMenu.Item
                    key={f.id}
                    onSelect={() => onCopy(f.id)}
                    className="flex min-h-11 cursor-pointer flex-col justify-center rounded px-3 py-1.5 outline-none data-[highlighted]:bg-paper"
                  >
                    <span className="text-[15px] font-semibold">
                      {f.label}
                      {f.id === "reply" ? (
                        <span className="font-medium text-muted"> (default)</span>
                      ) : null}
                    </span>
                    <span className="text-[14px] text-muted">{f.hint}</span>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
    </div>
  );
}
