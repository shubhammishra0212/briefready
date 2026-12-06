"use client";
import { ArrowDown, ArrowUp, ChevronRight, Clock, Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button, IconButton } from "../ui/Button";
import { Why } from "../ui/Why";
import type { QView, useQuestionList } from "./useQuestionList";

type List = ReturnType<typeof useQuestionList>;

export function QuestionsTab({
  list,
  onRemoved,
}: {
  list: List;
  onRemoved: (text: string) => void;
}) {
  return (
    <div className="space-y-6">
      <p className="text-[15px] text-muted">
        Up to 5 questions, most important first. Edit the wording, reorder, or move one to later.
      </p>
      {list.now.length === 0 ? (
        <p className="rounded-md border border-line bg-paper px-4 py-3 text-[15px]">
          Nothing to ask right now. Everything in the brief came from the client.
        </p>
      ) : (
        <ol className="space-y-2">
          {list.now.map((q, i) => (
            <QuestionRow
              key={q.id}
              q={q}
              n={i + 1}
              first={i === 0}
              last={i === list.now.length - 1}
              list={list}
              onRemoved={onRemoved}
            />
          ))}
        </ol>
      )}

      {list.later.length > 0 ? (
        <details className="group rounded-md border border-line px-4 py-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] font-semibold">
            <ChevronRight
              size={17}
              className="transition-transform group-open:rotate-90"
              aria-hidden="true"
            />
            Ask later ({list.later.length})
          </summary>
          <ul className="pb-2">
            {list.later.map((q) => (
              <li
                key={q.id}
                className="flex flex-wrap items-center gap-2 border-t border-line py-2"
              >
                <span className="min-w-0 flex-1 text-[15px]">{q.text}</span>
                <Button variant="ghost" className="text-[14px]" onClick={() => list.askNow(q.id)}>
                  <ArrowUp size={16} aria-hidden="true" />
                  Ask now
                </Button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

function QuestionRow({
  q,
  n,
  first,
  last,
  list,
  onRemoved,
}: {
  q: QView;
  n: number;
  first: boolean;
  last: boolean;
  list: List;
  onRemoved: (text: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(q.text);
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  useEffect(() => {
    if (editing) ref.current?.select();
  }, [editing]);

  return (
    <li
      className="rounded-md border border-line bg-surface px-3 py-2"
      onKeyDown={(e) => {
        if (editing || !e.altKey) return;
        if (e.key === "ArrowUp" && !first) list.move(q.id, -1);
        if (e.key === "ArrowDown" && !last) list.move(q.id, 1);
      }}
    >
      <div className="flex items-start gap-3">
        <span className="mt-2.5 w-5 flex-none text-right text-[15px] font-semibold text-muted tabular-nums">
          {n}.
        </span>
        <div className="min-w-0 flex-1 py-2">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                list.edit(q.id, draft);
                setEditing(false);
              }}
              className="space-y-2"
            >
              <label htmlFor={id} className="sr-only">
                Question {n}
              </label>
              <textarea
                id={id}
                ref={ref}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setEditing(false);
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    list.edit(q.id, draft);
                    setEditing(false);
                  }
                }}
                className="hand block w-full rounded-md border border-cobalt px-3 py-2 focus:outline-none"
              />
              <div className="flex gap-2">
                <Button variant="primary" type="submit">
                  Save
                </Button>
                <Button variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : q.userText ? (
            <span className="hand">
              <span className="sr-only">You wrote: </span>
              {q.text}
            </span>
          ) : (
            <span className="text-[16px]">{q.text}</span>
          )}
        </div>
      </div>
      {!editing ? (
        <div className="flex flex-wrap items-center justify-end gap-0.5 border-t border-line pt-1">
          <IconButton
            label={`Move question ${n} up`}
            disabled={first}
            onClick={() => list.move(q.id, -1)}
          >
            <ArrowUp size={17} />
          </IconButton>
          <IconButton
            label={`Move question ${n} down`}
            disabled={last}
            onClick={() => list.move(q.id, 1)}
          >
            <ArrowDown size={17} />
          </IconButton>
          <IconButton
            label={`Edit question ${n}`}
            onClick={() => {
              setDraft(q.text);
              setEditing(true);
            }}
          >
            <Pencil size={17} />
          </IconButton>
          <IconButton label={`Ask question ${n} later`} onClick={() => list.askLater(q.id)}>
            <Clock size={17} />
          </IconButton>
          <IconButton
            label={`Remove question ${n}`}
            onClick={() => {
              list.remove(q.id);
              onRemoved(q.text);
            }}
          >
            <Trash2 size={17} />
          </IconButton>
          <Why text={q.why} />
        </div>
      ) : null}
    </li>
  );
}
