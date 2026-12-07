"use client";
/*
 * Step 1 of 3: paste the client's message. One sheet, one action.
 * The examples (written by us) type themselves into the sheet so it's clear
 * where they went.
 */
import { ArrowRight, CalendarPlus, LockKeyhole, MessageSquareText } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { MAX_CHARS } from "@/engine/analyse";
import { EXAMPLES } from "@/lib/examples";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { FocusLetters } from "../v2/FocusText";
import s from "./paste.module.css";

type Props = {
  text: string;
  receivedOn: string;
  onText: (t: string) => void;
  onReceivedOn: (d: string) => void;
  onReview: () => void;
  busy?: boolean;
  aiNote?: React.ReactNode;
  /** A client's reply: own heading and help line, no examples, a way back. */
  title?: string;
  lede?: React.ReactNode;
  label?: string;
  onCancel?: () => void;
};

// The server can't know the reader's keyboard, so it says "Ctrl"; the browser
// corrects it after hydration (no mismatch, no flash of wrong content in the HTML).
const noSubscribe = () => () => {};
const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const useIsMac = () => useSyncExternalStore(noSubscribe, onMac, () => false);

const wordCount = (s: string) => (s.trim().match(/[\p{L}\p{N}]+/gu) ?? []).length;

const TYPE_MS = 700; // an example takes this long to type itself in

export function PasteScreen({
  text,
  receivedOn,
  onText,
  onReceivedOn,
  onReview,
  busy = false,
  aiNote,
  title = "Paste your client’s message",
  lede,
  label = "Client’s message",
  onCancel,
}: Props) {
  const [showDate, setShowDate] = useState(Boolean(receivedOn));
  const [filling, setFilling] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const raf = useRef(0);
  const t0 = useRef(-1);
  const ids = { help: useId(), count: useId(), date: useId(), err: useId(), ex: useId() };
  const words = wordCount(text);
  const over = text.length > MAX_CHARS;
  const ready = words >= 3 && !over && !filling;
  const isMac = useIsMac();
  const motionOk = useMediaQuery("(prefers-reduced-motion: no-preference)", false);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const focusEnd = () => {
    const el = area.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  };

  /** Put an example in the sheet: typed in word by word, or at once with reduced motion. */
  const putExample = (full: string) => {
    cancelAnimationFrame(raf.current);
    if (!motionOk) {
      onText(full);
      requestAnimationFrame(focusEnd);
      return;
    }
    setFilling(true);
    t0.current = -1;
    const step = (now: number) => {
      if (t0.current < 0) t0.current = now;
      const k = Math.min(1, (now - t0.current) / TYPE_MS);
      // Whole words only, so a half word never flashes up.
      let n = Math.round(k * full.length);
      if (k < 1) {
        const space = full.indexOf(" ", n);
        n = space === -1 ? full.length : space;
      }
      onText(full.slice(0, n));
      if (k < 1) raf.current = requestAnimationFrame(step);
      else {
        setFilling(false);
        requestAnimationFrame(focusEnd);
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <main className={s.main}>
      <div className={s.body}>
        <h1 className={`display ${s.h1}`}>
          <span className="sr-only">{title}</span>
          <FocusLetters text={title} mode="load" delay={0.05} spread={0.5} />
        </h1>
        <p id={ids.help} className={s.lede}>
          {lede ?? (
            <>
              We&rsquo;ll show what they actually said, what&rsquo;s unclear and what to ask. We
              never keep what you paste.
            </>
          )}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ready) onReview();
          }}
        >
          <div className={`${s.sheet} ${filling ? s.filling : ""}`}>
            <div className={s.sheetHead}>
              <label htmlFor="message" className={s.sheetLabel}>
                <MessageSquareText size={18} strokeWidth={2.25} aria-hidden="true" />
                {label}
              </label>
              <span id={ids.count} className={`${s.count} ${over ? s.over : ""}`}>
                {text.length > MAX_CHARS * 0.8
                  ? `${text.length.toLocaleString("en-IN")} / ${MAX_CHARS.toLocaleString("en-IN")} characters`
                  : `${words} ${words === 1 ? "word" : "words"}`}
              </span>
            </div>
            <textarea
              id="message"
              ref={area}
              value={text}
              onChange={(e) => {
                cancelAnimationFrame(raf.current);
                setFilling(false);
                onText(e.target.value);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && ready) {
                  e.preventDefault();
                  onReview();
                }
              }}
              rows={6}
              spellCheck={false}
              autoFocus
              aria-describedby={`${ids.help} ${over ? ids.err : ""} ${ids.count}`}
              aria-invalid={over || undefined}
              placeholder="e.g. hi bro need website for my shop, modern type, need it jaldi"
              className={s.area}
            />
            <div className={s.sheetFoot}>
              {showDate ? (
                <div className={s.dateRow}>
                  <label htmlFor={ids.date}>Date you got the message</label>
                  <input
                    id={ids.date}
                    type="date"
                    value={receivedOn}
                    onChange={(e) => onReceivedOn(e.target.value)}
                    className={s.dateInput}
                  />
                  <span className={s.dateHint}>
                    Helps with &ldquo;next Friday&rdquo; or &ldquo;kal&rdquo;.
                  </span>
                </div>
              ) : (
                <button type="button" onClick={() => setShowDate(true)} className={s.dateBtn}>
                  <CalendarPlus size={18} strokeWidth={2.25} aria-hidden="true" />
                  Add the date you got it
                  <span className={`${s.dateHint} hidden sm:inline`}>
                    (helps with &ldquo;next Friday&rdquo;)
                  </span>
                </button>
              )}
              <div className={s.go}>
                {onCancel ? (
                  <button type="button" onClick={onCancel} className={s.cancel}>
                    Cancel
                  </button>
                ) : null}
                <span className={s.kbd} aria-hidden="true">
                  {isMac ? "⌘" : "Ctrl"} + Enter
                </span>
                <button
                  type="submit"
                  className={s.review}
                  disabled={!ready || busy}
                  aria-busy={busy}
                >
                  {busy ? "Reading the message…" : onCancel ? "Add and review" : "Review message"}
                  <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          {over ? (
            <p id={ids.err} className={s.error}>
              That&rsquo;s longer than one request. Paste just the client&rsquo;s message (up to
              8,000 characters).
            </p>
          ) : null}

          {!ready && !over && !filling && text.trim().length > 0 ? (
            <p className={s.hint}>Paste a few more words to review.</p>
          ) : null}
          <p className={s.note}>
            <LockKeyhole size={17} strokeWidth={2.25} aria-hidden="true" />
            <span>{aiNote}</span>
          </p>
          {onCancel ? null : (
            <section className={s.examples} aria-labelledby={ids.ex}>
              <p className={s.exHead}>
                <strong id={ids.ex}>No message to hand? Try an example.</strong>
                <span>Examples written by us</span>
              </p>
              <ul className={s.exList}>
                {EXAMPLES.map((ex, i) => (
                  <li key={ex.label}>
                    <button
                      type="button"
                      className={s.ex}
                      aria-pressed={text === ex.text}
                      onClick={() => putExample(ex.text)}
                    >
                      <span className={s.exKey} aria-hidden="true">
                        {"ABC"[i]}
                      </span>
                      <span className={s.exLabel}>{ex.label}</span>
                      <span className={s.exPreview} aria-hidden="true">
                        {ex.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </form>
      </div>
    </main>
  );
}
