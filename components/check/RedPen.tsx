"use client";
/*
 * Red Pen: paste the client's message and a brief someone else wrote; each line
 * of the brief is marked Supported, Not in the client's message, or Unchecked.
 * Runs in the browser. Nothing is sent or saved, and the text never goes in the URL.
 */
import { Check, CircleHelp, Copy, FileText, MessageSquareText, PenLine, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { MAX_CHARS } from "@/engine/analyse";
import { checkBrief, correctionsList, type Verdict } from "@/engine/redpen";
import { copyText } from "@/lib/clipboard";
import { Clipping } from "../marks/Marks";
import s from "../paste/paste.module.css";
import { Button } from "../ui/Button";

const EXAMPLE = {
  client:
    "Need a website for my bakery quickly. 5 pages. Can you also do SEO? Budget around ₹30,000.",
  brief:
    "Project: Bakery website\nPages: 5 (Home, Menu, About, Order, Contact)\nDeadline: 2 weeks\nSEO: included\nOnline ordering with payment gateway\nBudget: ₹30,000\nRevisions: 2 rounds",
};

const MARK: Record<Verdict, { word: string; icon: React.ReactNode; cls: string }> = {
  supported: {
    word: "Supported",
    icon: <Check size={16} strokeWidth={2.5} aria-hidden="true" />,
    cls: "text-ok",
  },
  not_in_message: {
    word: "Not in the client's message",
    icon: <X size={16} strokeWidth={2.5} aria-hidden="true" />,
    cls: "text-warn",
  },
  unchecked: {
    word: "Unchecked",
    icon: <CircleHelp size={16} strokeWidth={2.5} aria-hidden="true" />,
    cls: "text-muted",
  },
};

export function RedPen() {
  const [client, setClient] = useState("");
  const [brief, setBrief] = useState("");
  const [checked, setChecked] = useState<{ client: string; brief: string } | null>(null);
  const [copied, setCopied] = useState<"ok" | "blocked" | null>(null);
  const [example, setExample] = useState(false);
  const ids = { client: useId(), brief: useId() };

  const result = useMemo(
    () => (checked ? checkBrief(checked.client, checked.brief) : null),
    [checked],
  );
  const tooLong = client.length > MAX_CHARS || brief.length > MAX_CHARS;
  const ready = client.trim().length > 0 && brief.trim().length > 0 && !tooLong;

  const run = () => {
    if (!ready) return;
    setCopied(null);
    setChecked({ client, brief });
  };

  return (
    <main className="mx-auto max-w-[1240px] px-4 pt-8 pb-24 sm:px-6">
      <h1 className="display text-[38px] sm:text-[52px]">Check a brief</h1>
      <p className="mt-2 max-w-[640px] text-[17px] text-muted">
        Got a brief from ChatGPT, a colleague, anyone? Paste it next to the client&rsquo;s own
        message. Each line is marked by what the client actually wrote.
      </p>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={s.sheet}>
            <div className={s.sheetHead}>
              <label htmlFor={ids.client} className={s.sheetLabel}>
                <MessageSquareText size={18} strokeWidth={2.25} aria-hidden="true" />
                Client&rsquo;s message
              </label>
            </div>
            <textarea
              id={ids.client}
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
                setExample(false);
              }}
              rows={8}
              spellCheck={false}
              placeholder="What the client wrote to you"
              className={s.area}
            />
          </div>
          <div className={s.sheet}>
            <div className={s.sheetHead}>
              <label htmlFor={ids.brief} className={s.sheetLabel}>
                <FileText size={18} strokeWidth={2.25} aria-hidden="true" />
                The brief to check
              </label>
              <span className={s.count}>from ChatGPT, a colleague, anyone</span>
            </div>
            <textarea
              id={ids.brief}
              value={brief}
              onChange={(e) => {
                setBrief(e.target.value);
                setExample(false);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  run();
                }
              }}
              rows={8}
              spellCheck={false}
              placeholder={"One point per line, for example:\nDeadline: 2 weeks\nSEO: included"}
              className={s.area}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" size="lg" disabled={!ready}>
            <PenLine size={18} aria-hidden="true" />
            Check the brief
          </Button>
          {!client && !brief ? (
            <Button
              variant="ghost"
              onClick={() => {
                setClient(EXAMPLE.client);
                setBrief(EXAMPLE.brief);
                setExample(true);
              }}
            >
              Try an example
            </Button>
          ) : null}
          <span className="text-[14px] text-muted">
            {tooLong
              ? `Each box takes up to ${MAX_CHARS.toLocaleString("en-IN")} characters.`
              : example
                ? "Example written by us. Runs in your browser; nothing is sent or saved."
                : "Runs in your browser. Nothing is sent or saved."}
          </span>
        </div>
      </form>

      {result ? (
        <section aria-labelledby="pen-h" className="mt-10" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="pen-h" className="flex flex-wrap gap-x-5 gap-y-1 text-[17px] font-semibold">
              <span className="sr-only">Result: </span>
              {(["supported", "not_in_message", "unchecked"] as const).map((v) => (
                <span key={v} className={`inline-flex items-center gap-1.5 ${MARK[v].cls}`}>
                  {MARK[v].icon}
                  {result.tally[v]}{" "}
                  {v === "not_in_message" ? "not in message" : MARK[v].word.toLowerCase()}
                </span>
              ))}
            </h2>
            <Button
              variant="secondary"
              onClick={async () =>
                setCopied((await copyText(correctionsList(result))) ? "ok" : "blocked")
              }
            >
              <Copy size={17} aria-hidden="true" />
              {copied === "ok" ? "Copied" : "Copy corrections list"}
            </Button>
          </div>
          {copied === "blocked" ? (
            <p className="mt-2 text-[15px] text-warn">Your browser blocked copying. Try again.</p>
          ) : null}
          {checked && (checked.client !== client || checked.brief !== brief) ? (
            <p className="mt-2 text-[15px] text-muted">
              You changed the text. Press Check the brief again to update this.
            </p>
          ) : null}
          <ol className="mt-4 rounded-xl border border-line bg-surface px-4 sm:px-6">
            {result.claims.map((c, i) => (
              <li key={i} className="border-b border-line py-4 last:border-b-0">
                <div className="grid gap-x-4 gap-y-1 sm:grid-cols-[240px_minmax(0,1fr)]">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[14px] font-semibold ${MARK[c.verdict].cls}`}
                  >
                    {MARK[c.verdict].icon}
                    {MARK[c.verdict].word}
                  </span>
                  <span
                    className={`text-[16px] ${c.verdict === "not_in_message" ? "text-muted line-through decoration-warn decoration-2" : ""}`}
                  >
                    {c.verdict === "not_in_message" ? (
                      <span className="sr-only">Struck: </span>
                    ) : null}
                    {c.text}
                  </span>
                  <span className="text-[15px] text-muted sm:col-start-2">{c.reason}</span>
                  {c.client && c.verdict === "supported" ? (
                    <span className="sm:col-start-2">
                      <Clipping text={c.client.quote} />
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </main>
  );
}
