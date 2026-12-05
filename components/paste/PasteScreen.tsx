"use client";
import { CalendarPlus } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { MAX_CHARS } from "@/engine/analyse";
import { EXAMPLES } from "@/lib/examples";
import { Button } from "../ui/Button";

type Props = {
  text: string;
  receivedOn: string;
  onText: (t: string) => void;
  onReceivedOn: (d: string) => void;
  onReview: () => void;
  busy?: boolean;
  aiNote?: React.ReactNode;
};

// The server can't know the reader's keyboard, so it says "Ctrl"; the browser
// corrects it after hydration (no mismatch, no flash of wrong content in the HTML).
const noSubscribe = () => () => {};
const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const useIsMac = () => useSyncExternalStore(noSubscribe, onMac, () => false);

const wordCount = (s: string) => (s.trim().match(/[\p{L}\p{N}]+/gu) ?? []).length;

export function PasteScreen({
  text,
  receivedOn,
  onText,
  onReceivedOn,
  onReview,
  busy = false,
  aiNote,
}: Props) {
  const [showDate, setShowDate] = useState(Boolean(receivedOn));
  const area = useRef<HTMLTextAreaElement>(null);
  const ids = { help: useId(), count: useId(), date: useId(), err: useId() };
  const words = wordCount(text);
  const over = text.length > MAX_CHARS;
  const ready = words >= 3 && !over;
  const isMac = useIsMac();

  return (
    <main className="mx-auto max-w-[760px] px-4 pt-10 pb-16 sm:px-6 sm:pt-16">
      <h1 className="display text-[34px] sm:text-[44px]">Paste your client&rsquo;s message</h1>
      <p id={ids.help} className="mt-3 text-[17px] leading-relaxed text-muted">
        We&rsquo;ll show what they actually said, what&rsquo;s unclear and what to ask. Nothing is
        saved.
      </p>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) onReview();
        }}
      >
        <label htmlFor="message" className="sr-only">
          Your client&rsquo;s message
        </label>
        <textarea
          id="message"
          ref={area}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && ready) {
              e.preventDefault();
              onReview();
            }
          }}
          rows={9}
          spellCheck={false}
          autoFocus
          aria-describedby={`${ids.help} ${over ? ids.err : ""} ${ids.count}`}
          aria-invalid={over || undefined}
          placeholder={"e.g. hi bro need website for my shop, modern type, need it jaldi"}
          className="paste-box block w-full resize-y rounded-xl border border-line-strong bg-surface px-5 py-4 font-serif text-[18px] leading-relaxed shadow-[0_1px_0_rgba(23,22,15,0.04)] placeholder:font-sans placeholder:text-[16px] placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <div className="mt-1 flex min-h-6 justify-end text-[14px] text-muted" id={ids.count}>
          {text.length > MAX_CHARS * 0.8 ? (
            <span className={over ? "font-semibold text-danger" : ""}>
              {text.length.toLocaleString("en-IN")} / {MAX_CHARS.toLocaleString("en-IN")} characters
            </span>
          ) : null}
        </div>
        {over ? (
          <p id={ids.err} className="text-[15px] font-semibold text-danger">
            That&rsquo;s longer than one request. Paste just the client&rsquo;s message (up to 8,000
            characters).
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[15px] text-muted">Try an example:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                onText(ex.text);
                area.current?.focus();
              }}
              className="min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-[15px] hover:bg-paper"
            >
              {ex.label}
            </button>
          ))}
          <span className="text-[14px] text-muted">(examples written by us)</span>
        </div>

        <div className="mt-4">
          {showDate ? (
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor={ids.date} className="text-[15px]">
                Date you got the message
              </label>
              <input
                id={ids.date}
                type="date"
                value={receivedOn}
                onChange={(e) => onReceivedOn(e.target.value)}
                className="min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-[15px]"
              />
              <span className="text-[14px] text-muted">
                Helps with &ldquo;next Friday&rdquo; or &ldquo;kal&rdquo;.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowDate(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-[15px] text-ink underline-offset-4 hover:underline"
            >
              <CalendarPlus size={17} aria-hidden="true" />
              Add the date you got it
              <span className="hidden text-muted sm:inline">
                (helps with &ldquo;next Friday&rdquo;)
              </span>
            </button>
          )}
        </div>

        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[14px] text-muted">{aiNote}</div>
          <div className="flex items-center gap-3 self-end">
            <span className="hidden text-[14px] text-muted sm:inline" aria-hidden="true">
              {isMac ? "⌘" : "Ctrl"} + Enter
            </span>
            <Button
              variant="primary"
              type="submit"
              disabled={!ready || busy}
              aria-busy={busy}
              className="px-6"
            >
              {busy ? "Reading the message…" : "Review message"}
            </Button>
          </div>
        </div>
        {!ready && !over && text.trim().length > 0 ? (
          <p className="mt-2 text-right text-[14px] text-muted">
            Paste a few more words to review.
          </p>
        ) : null}
      </form>
    </main>
  );
}
