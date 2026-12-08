"use client";
import { PenLine, Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Line } from "@/engine/provenance";
import { BlackBar, Badge, CarefulTag, Clipping, HandInk } from "../marks/Marks";
import { Button, IconButton } from "../ui/Button";
import { Why } from "../ui/Why";

type Props = {
  line: Line;
  title: string;
  selected: boolean;
  onSelect: () => void;
  onSave: (text: string) => void;
  onRemove: () => void;
};

export function ItemRow({ line, title, selected, onSelect, onSave, onRemove }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const rowRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);
  useEffect(() => {
    if (selected) rowRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  const isMissing = line.label === "missing" && line.provenance === "client";
  const start = () => {
    setDraft(line.userText ?? (isMissing ? "" : (line.evidence?.quote ?? "")));
    setEditing(true);
  };
  const save = () => {
    onSave(draft);
    setEditing(false);
  };

  let body: React.ReactNode;
  if (line.provenance === "edited" && line.userText) {
    body = (
      <HandInk
        text={line.userText}
        tag={
          <>
            You wrote this · was:{" "}
            <span className="font-chat font-medium text-ink">✂ {line.was?.quote}</span>
          </>
        }
      />
    );
  } else if (line.provenance === "your_proposal" && line.userText) {
    body = <HandInk text={line.userText} tag="Your proposal · not from the client" />;
  } else if (line.evidence) {
    body = (
      <span className="inline-flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <Clipping text={line.evidence.quote} normalised={line.normalised} />
        <CarefulTag careful={line.careful} />
      </span>
    );
  } else {
    body = <BlackBar />;
  }

  const badgeLabel = line.provenance === "client" ? line.label : null;
  // With a mouse, edit/remove show on hover or keyboard focus; on touch they're always there.
  const quiet = selected
    ? ""
    : "pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-visible:opacity-100 pointer-fine:group-focus-within:opacity-100 transition-opacity";

  return (
    <li
      ref={rowRef}
      className={`group grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-line py-3 last:border-b-0 @[40rem]:grid-cols-[124px_112px_minmax(0,1fr)_auto] @[40rem]:items-start ${
        selected ? "-mx-2 rounded-md bg-paper px-2" : ""
      }`}
      data-item={line.id}
    >
      <button
        type="button"
        onClick={onSelect}
        className="col-start-1 min-h-11 text-left text-[15px] font-semibold"
        aria-label={`${title}: show where the client said this`}
      >
        {title}
      </button>
      <div className="col-start-2 row-start-1 flex min-h-11 items-center justify-end @[40rem]:justify-start">
        {badgeLabel ? (
          <Badge label={badgeLabel} />
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-cobalt">
            <PenLine size={16} aria-hidden="true" />
            You wrote
          </span>
        )}
      </div>
      <div
        className={`flex min-h-11 min-w-0 items-center @[40rem]:col-start-3 @[40rem]:row-start-1 ${editing ? "col-span-2 col-start-1 row-start-2 @[40rem]:col-span-2" : "col-start-1 row-start-2"}`}
      >
        {editing ? (
          <form
            className="flex w-full flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              {isMissing ? `Your proposal for ${title}` : `Change ${title}`}
            </label>
            <input
              id={inputId}
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
              placeholder={isMissing ? "Your proposal" : undefined}
              className="hand min-h-11 min-w-0 flex-1 rounded-md border border-cobalt bg-surface px-3 focus:outline-none"
            />
            <Button variant="primary" type="submit">
              Save
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </form>
        ) : (
          // Tapping the quote does what the title button does; the title stays the
          // keyboard and screen-reader path, so this is a pointer shortcut only.
          <div className="min-w-0 cursor-pointer" onClick={onSelect}>
            {body}
          </div>
        )}
      </div>
      {!editing ? (
        <div className="col-start-2 row-start-2 flex items-start justify-end gap-0.5 @[40rem]:col-start-4 @[40rem]:row-start-1">
          {isMissing && !line.userText ? (
            <Button variant="ghost" onClick={start} className="px-3 text-[14px]">
              <PenLine size={16} aria-hidden="true" />
              Fill in
            </Button>
          ) : (
            <IconButton label={`Edit ${title}`} onClick={start} className={quiet}>
              <Pencil size={17} />
            </IconButton>
          )}
          <IconButton label={`Remove ${title}`} onClick={onRemove} className={quiet}>
            <Trash2 size={17} />
          </IconButton>
          <Why text={line.why} />
        </div>
      ) : null}
    </li>
  );
}
