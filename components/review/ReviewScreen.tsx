"use client";
import { Check, CircleHelp, MessageSquareText, Waves, X } from "lucide-react";
import { Tabs } from "radix-ui";
import { useMemo, useState } from "react";
import {
  applyEdits,
  baseQuestions,
  readiness,
  recheck,
  type Line,
  type UserEdit,
} from "@/engine/provenance";
import { formatCopy, type CopyFormat } from "@/engine/render/reply";
import type { Review } from "@/engine/types";
import { copyText } from "@/lib/clipboard";
import { FALLBACK_WORDS, type FallbackReason } from "@/lib/ai/contract";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useToast } from "../ui/Toast";
import { BriefTab, titleOf } from "./BriefTab";
import { ChecklistTab } from "./ChecklistTab";
import { CopyBar } from "./CopyBar";
import { OriginalPane } from "./OriginalPane";
import { QuestionsTab } from "./QuestionsTab";
import { SourceSheet } from "./SourceSheet";
import { useQuestionList } from "./useQuestionList";
import { Steps } from "../paste/Steps";

type Props = {
  review: Review;
  plain: boolean;
  onPlain: (v: boolean) => void;
  /** Hidden when absent (a saved client's review has nothing to start over). */
  onStartOver?: () => void;
  banner?: React.ReactNode;
  /** A row above the review: saving it to a client, or the client's own controls. */
  top?: React.ReactNode;
};

export function ReviewScreen({ review, plain, onPlain, onStartOver, banner, top }: Props) {
  const desktop = useMediaQuery("(min-width: 1024px)");
  const toast = useToast();
  const [edits, setEdits] = useState<UserEdit[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [pulseKey, setPulseKey] = useState<number>();
  const [tab, setTab] = useState("brief");
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const { lines, excluded: gateNo } = useMemo(() => applyEdits(review, edits), [review, edits]);
  const excluded = useMemo(() => [...review.notIncluded, ...gateNo], [review, gateNo]);
  const base = useMemo(() => baseQuestions(review, edits), [review, edits]);
  const list = useQuestionList(base);
  const ready = readiness(lines, list.now.length + list.later.length);
  const selectedLine = lines.find((l) => l.id === selectedId);
  const selectedSpan = selectedLine?.evidence?.span ?? selectedLine?.was?.span;

  const select = (id: string) => {
    setSelectedId(id);
    setPulseKey(Date.now());
    if (!desktop) setSheetId(id);
  };
  const selectFromSource = (id: string) => {
    setSelectedId(id);
    setPulseKey(Date.now());
    setTab("brief");
  };

  const pushEdit = (e: UserEdit, message: string) => {
    setEdits((prev) => [...prev, e]);
    toast.show(message, () => setEdits((prev) => prev.slice(0, -1)));
  };
  const onSave = (line: Line, text: string) => {
    if (text.trim() === (line.userText ?? line.evidence?.quote ?? "").trim()) return;
    const kind = line.label === "missing" && line.provenance !== "edited" ? "propose" : "edit";
    pushEdit(
      { kind, itemId: line.id, text },
      kind === "propose"
        ? "Proposal added. A question was added too."
        : "Changed. It now shows as your words.",
    );
  };
  const onRemove = (line: Line) =>
    pushEdit({ kind: "remove", itemId: line.id }, `Removed "${titleOf(line)}".`);

  const onCopy = async (format: CopyFormat) => {
    const blocked = recheck(review.original, lines);
    const blockedSpans = lines
      .filter((l) => blocked.some((b) => b.itemId === l.id))
      .map((l) => l.evidence?.span);
    const checklist = review.checklist.filter(
      (r) =>
        !blockedSpans.some(
          (s) =>
            s && r.evidence && s.start === r.evidence.span.start && s.end === r.evidence.span.end,
        ),
    );
    const out = formatCopy(
      {
        original: review.original,
        checklist,
        notIncluded: excluded,
        clientAsked: review.clientAsked,
      },
      list.now,
      format,
    );
    let text = out.text;
    const mine = lines.filter((l) => !l.removed && l.userText);
    if (format === "markdown" && mine.length) {
      text += `\n## Your notes (not from the client, please confirm)\n\n${mine
        .map((l) => `- ${titleOf(l)}: ${l.userText} (proposed — please confirm)`)
        .join("\n")}\n`;
    }
    const ok = await copyText(text);
    if (!ok) {
      toast.show("Your browser blocked copying. Try again, or choose Plain text from the menu.");
      return;
    }
    const left = blocked.length ? ` ${blocked.length} line left out: ${blocked[0].reason}` : "";
    toast.show(`${out.note && format === "reply" ? `Copied. ${out.note}` : "Copied."}${left}`);
  };

  const banners: { id: string; text: string }[] = [];
  if (review.meta.fallbackReason) {
    banners.push({
      id: "ai-skipped",
      text: `AI step skipped — results come from rules only. Still accurate; may find fewer items. (${
        FALLBACK_WORDS[review.meta.fallbackReason as FallbackReason] ?? "The AI didn't answer."
      })`,
    });
  }
  if (review.meta.aiBlocked > 0) {
    banners.push({
      id: "ai-blocked",
      text: `The AI suggested ${review.meta.aiBlocked} ${
        review.meta.aiBlocked === 1 ? "thing" : "things"
      } it couldn't quote exactly from the message. ${
        review.meta.aiBlocked === 1 ? "It was" : "They were"
      } left out.`,
    });
  }
  if (review.meta.notARequest) {
    banners.push({
      id: "thin",
      text: "This doesn't look like a project request. Results may be thin.",
    });
  }

  const summaryLine = (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
      <h1 className="display text-[38px] sm:text-[52px]">Review</h1>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-semibold" aria-live="polite">
        <span className="sr-only">Readiness: </span>
        <span className="inline-flex items-center gap-1.5 text-ok">
          <Check size={16} strokeWidth={2.5} aria-hidden="true" />
          {ready.confirmed} confirmed
        </span>
        <span className="inline-flex items-center gap-1.5 text-warn">
          <Waves size={16} strokeWidth={2.5} aria-hidden="true" />
          {ready.unclear} unclear
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleHelp size={16} strokeWidth={2.5} aria-hidden="true" />
          {list.now.length} to ask
        </span>
        <span className="sr-only">. Review ready.</span>
      </p>
    </div>
  );

  const bannerEls = (
    <>
      {banner}
      {banners
        .filter((b) => !dismissed.includes(b.id))
        .map((b) => (
          <div
            key={b.id}
            role="status"
            className="flex items-center gap-2 rounded-lg border border-line-strong bg-surface py-1 pr-1 pl-4 text-[15px]"
          >
            <span className="flex-1">{b.text}</span>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-md text-muted hover:text-ink"
              aria-label="Dismiss"
              onClick={() => setDismissed((d) => [...d, b.id])}
            >
              <X size={18} />
            </button>
          </div>
        ))}
    </>
  );

  const original = (
    <OriginalPane
      text={review.original}
      lines={lines}
      vague={review.vague}
      selected={selectedSpan}
      pulseKey={pulseKey}
      onSelect={selectFromSource}
    />
  );

  const plainToggle = (
    <button
      type="button"
      aria-pressed={plain}
      onClick={() => onPlain(!plain)}
      className="min-h-11 rounded-lg border border-line-strong bg-surface px-3 text-[15px] font-semibold hover:bg-paper aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
    >
      Plain view
    </button>
  );

  const panes = {
    brief: (
      <BriefTab
        review={review}
        lines={lines}
        selectedId={selectedId}
        onSelect={select}
        onSave={onSave}
        onRemove={onRemove}
        onAnswer={(g, answer) =>
          pushEdit(
            { kind: "gate", gateId: g.id, answer },
            answer === "yes" && g.dependents.length > 0
              ? `"${g.title}" opened ${g.dependents.length} more ${g.dependents.length === 1 ? "question" : "questions"}.`
              : answer === "yes"
                ? `"${g.title}": marked yes.`
                : answer === "no"
                  ? `"${g.title}" moved to Not included.`
                  : `"${g.title}" stays a question for the client.`,
          )
        }
        excluded={excluded}
      />
    ),
    questions: (
      <QuestionsTab
        list={list}
        onRemoved={(t) =>
          toast.show(`Removed "${t.slice(0, 40)}${t.length > 40 ? "…" : ""}".`, list.undo)
        }
      />
    ),
    checklist: <ChecklistTab rows={review.checklist} />,
  };

  const tabTrigger =
    "-mb-px min-h-12 min-w-0 flex-1 border-b-2 border-transparent px-1 text-[15px] font-semibold text-muted hover:text-ink data-[state=active]:border-ink data-[state=active]:text-ink sm:flex-none sm:px-4";
  const sheet = "rounded-xl border border-line bg-surface px-4 py-4 sm:px-6 sm:py-5";

  return (
    <main
      className={`mx-auto max-w-[1240px] px-4 pt-6 pb-32 sm:px-6 lg:pt-8 ${plain ? "plain" : ""}`}
    >
      <Steps current={1} className="mb-6 lg:mb-8" />
      {top ? <div className="mb-6">{top}</div> : null}
      {desktop ? (
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8">
          <section aria-labelledby="orig-h" className="sticky top-4 self-start">
            <div className="sheet-in max-h-[calc(100dvh-220px)] overflow-auto rounded-[28px] border border-line bg-surface shadow-[var(--shadow-float)]">
              <h2
                id="orig-h"
                className="flex items-center gap-2 border-b border-line px-5 py-2.5 text-[15px] font-semibold text-ink"
              >
                <MessageSquareText size={18} strokeWidth={2.25} aria-hidden="true" />
                Client&rsquo;s message
                <span className="font-medium text-muted">(read-only)</span>
              </h2>
              <div className="p-5">{original}</div>
            </div>
            <div className="mt-5 flex gap-2">{plainToggle}</div>
          </section>
          <section aria-label="Brief" className="min-w-0 space-y-4">
            {bannerEls}
            {summaryLine}
            <Tabs.Root value={tab} onValueChange={setTab}>
              <Tabs.List aria-label="Review" className="flex gap-2 border-b border-line">
                <Tabs.Trigger value="brief" className={tabTrigger}>
                  Brief
                </Tabs.Trigger>
                <Tabs.Trigger value="questions" className={tabTrigger}>
                  Questions {list.now.length}
                </Tabs.Trigger>
                <Tabs.Trigger value="checklist" className={tabTrigger}>
                  Checklist
                </Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="brief" className={`mt-5 ${sheet}`}>
                {panes.brief}
              </Tabs.Content>
              <Tabs.Content value="questions" className={`mt-5 ${sheet}`}>
                {panes.questions}
              </Tabs.Content>
              <Tabs.Content value="checklist" className={`mt-5 ${sheet}`}>
                {panes.checklist}
              </Tabs.Content>
            </Tabs.Root>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          {bannerEls}
          {summaryLine}
          <Tabs.Root value={tab} onValueChange={setTab}>
            <Tabs.List
              aria-label="Review"
              className="sticky top-0 z-30 -mx-4 flex gap-1 border-b border-line bg-bg px-4"
            >
              <Tabs.Trigger value="message" className={tabTrigger}>
                Message
              </Tabs.Trigger>
              <Tabs.Trigger value="brief" className={tabTrigger}>
                Brief
              </Tabs.Trigger>
              <Tabs.Trigger value="questions" className={tabTrigger}>
                Questions
              </Tabs.Trigger>
              <Tabs.Trigger value="checklist" className={tabTrigger}>
                Checklist
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="message" className="pt-4">
              <div className={sheet}>{original}</div>
              <div className="mt-3">{plainToggle}</div>
            </Tabs.Content>
            <Tabs.Content value="brief" className={`mt-4 ${sheet}`}>
              {panes.brief}
            </Tabs.Content>
            <Tabs.Content value="questions" className={`mt-4 ${sheet}`}>
              {panes.questions}
            </Tabs.Content>
            <Tabs.Content value="checklist" className={`mt-4 ${sheet}`}>
              {panes.checklist}
            </Tabs.Content>
          </Tabs.Root>
          <SourceSheet
            text={review.original}
            line={lines.find((l) => l.id === sheetId) ?? null}
            title={sheetId ? titleOf(lines.find((l) => l.id === sheetId)!) : ""}
            onClose={() => setSheetId(null)}
          />
        </div>
      )}
      <CopyBar onCopy={onCopy} onStartOver={onStartOver} />
    </main>
  );
}
