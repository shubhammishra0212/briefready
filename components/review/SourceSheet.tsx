"use client";
/* Phone only: tapping an item shows the client's sentence it came from, in a bottom sheet. */
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { Line } from "@/engine/provenance";
import { Badge } from "../marks/Marks";
import { IconButton } from "../ui/Button";

function sentenceAround(text: string, start: number, end: number) {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const s = Math.max(before.search(/[^.!?।\n]*$/u), 0);
  const eRel = after.search(/[.!?।\n]/u);
  const e = eRel === -1 ? text.length : end + eRel + 1;
  return { pre: text.slice(s, start), hit: text.slice(start, end), post: text.slice(end, e) };
}

export function SourceSheet({
  text,
  line,
  title,
  onClose,
}: {
  text: string;
  line: Line | null;
  title: string;
  onClose: () => void;
}) {
  const ev = line?.evidence ?? line?.was;
  const s = ev ? sentenceAround(text, ev.span.start, ev.span.end) : null;
  return (
    <Dialog.Root open={Boolean(line)} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Content className="fade-in fixed inset-x-0 bottom-0 z-50 max-h-[80dvh] overflow-auto rounded-t-xl bg-surface px-5 pt-3 pb-8">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="text-[18px] font-semibold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label="Close">
                <X size={20} />
              </IconButton>
            </Dialog.Close>
          </div>
          {line ? (
            <div className="mt-2 space-y-3">
              {line.provenance === "client" ? <Badge label={line.label} /> : null}
              {s ? (
                <>
                  <p className="text-[14px] font-semibold text-muted">Where the client said it</p>
                  <p className="rounded-md bg-paper px-3 py-3 font-serif text-[17px] leading-relaxed">
                    {s.pre}
                    <mark className="rounded bg-[rgba(17,17,17,0.12)] px-0.5 text-ink">
                      {s.hit}
                    </mark>
                    {s.post}
                  </p>
                </>
              ) : (
                <p className="text-[15px]">The client didn&rsquo;t say anything about this.</p>
              )}
              <Dialog.Description className="text-[15px] text-muted">{line.why}</Dialog.Description>
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
