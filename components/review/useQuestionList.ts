"use client";
/*
 * The question list the user is shaping: at most five to ask now, the rest
 * "Ask later". The user can reword, reorder, remove and move questions; all of
 * it can be undone. When an edit elsewhere adds or retires a question, the list
 * is reconciled without losing the user's own changes.
 */
import { useMemo, useState } from "react";
import { MAX_QUESTIONS } from "@/engine/render/questions";
import type { Question } from "@/engine/types";

type Entry = { id: string; text?: string; later?: boolean };
type ListState = { order: Entry[]; removed: string[] };

export type QView = Question & { userText?: string };

export function useQuestionList(base: Question[]) {
  const [state, setState] = useState<ListState>({ order: [], removed: [] });
  const [history, setHistory] = useState<ListState[]>([]);

  const view = useMemo(() => {
    const byId = new Map(base.map((q) => [q.id, q]));
    const known = new Set(state.order.map((e) => e.id));
    // keep the user's order for questions that still exist, slot new ones in by rank
    let entries: Entry[] = state.order.filter((e) => byId.has(e.id));
    for (const q of base) {
      if (known.has(q.id) || state.removed.includes(q.id)) continue;
      const at = entries.findIndex((e) => (byId.get(e.id)?.rank ?? 99) > q.rank && !e.later);
      const entry = { id: q.id };
      entries =
        at === -1 ? [...entries, entry] : [...entries.slice(0, at), entry, ...entries.slice(at)];
    }
    entries = entries.filter((e) => !state.removed.includes(e.id));
    const now: QView[] = [];
    const later: QView[] = [];
    for (const e of entries) {
      const q = byId.get(e.id)!;
      const v: QView = { ...q, text: e.text ?? q.text, userText: e.text };
      if (!e.later && now.length < MAX_QUESTIONS) now.push(v);
      else later.push(v);
    }
    return { now, later, entries };
  }, [base, state]);

  const commit = (next: ListState) => {
    setHistory((h) => [...h.slice(-20), state]);
    setState(next);
  };
  const snapshot = (): ListState => ({ order: view.entries, removed: state.removed });

  return {
    now: view.now,
    later: view.later,
    canUndo: history.length > 0,
    undo() {
      setHistory((h) => {
        const prev = h[h.length - 1];
        if (prev) setState(prev);
        return h.slice(0, -1);
      });
    },
    edit(id: string, text: string) {
      const s = snapshot();
      commit({
        ...s,
        order: s.order.map((e) => (e.id === id ? { ...e, text: text.trim() || undefined } : e)),
      });
    },
    remove(id: string) {
      const s = snapshot();
      commit({ order: s.order.filter((e) => e.id !== id), removed: [...s.removed, id] });
    },
    /** Move within the "ask now" list. */
    move(id: string, dir: -1 | 1) {
      const s = snapshot();
      const nowIds = view.now.map((q) => q.id);
      const i = nowIds.indexOf(id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= nowIds.length) return;
      const order = [...s.order];
      const a = order.findIndex((e) => e.id === nowIds[i]);
      const b = order.findIndex((e) => e.id === nowIds[j]);
      [order[a], order[b]] = [order[b], order[a]];
      commit({ ...s, order });
    },
    askLater(id: string) {
      const s = snapshot();
      const e = s.order.find((x) => x.id === id);
      if (!e) return;
      commit({ ...s, order: [...s.order.filter((x) => x.id !== id), { ...e, later: true }] });
    },
    askNow(id: string) {
      const s = snapshot();
      const e = s.order.find((x) => x.id === id);
      if (!e) return;
      // goes to the end of the "now" list; if that's full, the last one waits
      const rest = s.order.filter((x) => x.id !== id);
      const nowCount = view.now.length;
      const lastNow = view.now[nowCount - 1];
      const order = rest.map((x) =>
        nowCount >= MAX_QUESTIONS && x.id === lastNow?.id ? { ...x, later: true } : x,
      );
      const insertAt = order.findIndex((x) => x.later);
      const entry = { ...e, later: false };
      commit({
        ...s,
        order:
          insertAt === -1
            ? [...order, entry]
            : [...order.slice(0, insertAt), entry, ...order.slice(insertAt)],
      });
    },
  };
}
