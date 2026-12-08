"use client";
/*
 * "Because you wrote…": one question per thing the client's words open up.
 * Yes opens its follow-ups as Missing lines; No moves it to Not included;
 * Not sure keeps the question in the list. Every answer can be undone.
 */
import { Check, CircleHelp, Quote, X } from "lucide-react";
import type { GateAnswer, Line } from "@/engine/provenance";
import type { Gate } from "@/engine/types";
import { Clipping } from "../marks/Marks";
import { Why } from "../ui/Why";
import { ItemRow } from "./ItemRow";

const ANSWERS: { id: GateAnswer; word: string; icon: React.ReactNode }[] = [
  { id: "yes", word: "Yes", icon: <Check size={16} strokeWidth={2.5} aria-hidden="true" /> },
  { id: "no", word: "No", icon: <X size={16} strokeWidth={2.5} aria-hidden="true" /> },
  { id: "unsure", word: "Not sure", icon: <CircleHelp size={16} aria-hidden="true" /> },
];

type Props = {
  gates: Gate[];
  lines: Line[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onAnswer: (gate: Gate, answer: GateAnswer) => void;
  onSave: (line: Line, text: string) => void;
  onRemove: (line: Line) => void;
};

export function GatesSection({
  gates,
  lines,
  selectedId,
  onSelect,
  onAnswer,
  onSave,
  onRemove,
}: Props) {
  const open = gates.filter((g) => {
    const line = lines.find((l) => l.id === `gate-${g.id}`);
    return line && !line.removed && line.gate?.answer !== "no";
  });
  if (open.length === 0) return null;
  return (
    <section aria-labelledby="because-h">
      <h3
        id="because-h"
        className="mb-1 flex items-center gap-2 text-[15px] font-semibold text-muted"
      >
        <Quote size={16} aria-hidden="true" />
        Because they wrote…
      </h3>
      <p className="text-[15px] text-muted">
        Their own words raise these. Answer for yourself if you know, or leave them as questions.
      </p>
      <ul>
        {open.map((g) => {
          const line = lines.find((l) => l.id === `gate-${g.id}`)!;
          const answer = line.gate?.answer;
          const deps = lines.filter((l) => l.gate?.parent === g.id && !l.removed);
          const selected = selectedId === line.id;
          return (
            <li
              key={g.id}
              data-item={line.id}
              className={`border-b border-line py-3 last:border-b-0 ${selected ? "-mx-2 rounded-md bg-paper px-2" : ""}`}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <button
                  type="button"
                  onClick={() => onSelect(line.id)}
                  className="min-h-11 text-left text-[15px] font-semibold"
                  aria-label={`${g.title}: show the words that raised it`}
                >
                  {g.title}
                </button>
                <span className="text-[14px] text-muted">because they wrote</span>
                <span className="cursor-pointer" onClick={() => onSelect(line.id)}>
                  <Clipping text={g.trigger.quote} />
                </span>
                <span className="ml-auto">
                  <Why text={line.why} />
                </span>
              </div>
              <p className="mt-1 text-[15px]">{g.question.text}</p>
              <div
                role="radiogroup"
                aria-label={`Answer: ${g.title}`}
                className="mt-2 flex flex-wrap gap-2"
              >
                {ANSWERS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={answer === a.id}
                    onClick={() => onAnswer(g, a.id)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-[15px] font-semibold hover:bg-paper aria-checked:border-ink aria-checked:bg-ink aria-checked:text-white"
                  >
                    {a.icon}
                    {a.word}
                  </button>
                ))}
              </div>
              {answer === "yes" && deps.length > 0 ? (
                <ul className="mt-2 border-l-2 border-line pl-3">
                  {deps.map((d) => (
                    <ItemRow
                      key={d.id}
                      line={d}
                      title={d.title ?? ""}
                      selected={selectedId === d.id}
                      onSelect={() => onSelect(line.id)}
                      onSave={(t) => onSave(d, t)}
                      onRemove={() => onRemove(d)}
                    />
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
