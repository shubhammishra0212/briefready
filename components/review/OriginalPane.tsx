"use client";
/*
 * The client's message, read-only. Built from offsets into text nodes only
 * (no HTML strings). Clipped words show a faint dashed outline where they were
 * cut; vague words are blurred until hovered or focused.
 */
import { useEffect, useMemo, useRef } from "react";
import type { Span, VagueFlag } from "@/engine/types";
import type { Line } from "@/engine/provenance";

type Mark = { span: Span; kind: "clip" | "vague"; itemId?: string; flag?: VagueFlag };

type Props = {
  text: string;
  lines: Line[];
  vague: VagueFlag[];
  selected?: Span;
  pulseKey?: number;
  onSelect: (itemId: string) => void;
};

export function OriginalPane({ text, lines, vague, selected, pulseKey, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const segments = useMemo(() => {
    const marks: Mark[] = [];
    for (const l of lines) {
      if (l.removed || l.label !== "confirmed" || l.provenance !== "client" || !l.evidence)
        continue;
      marks.push({ span: l.evidence.span, kind: "clip", itemId: l.id });
    }
    for (const f of vague) {
      const owner = lines.find(
        (l) =>
          l.evidence &&
          l.evidence.span.start === f.span.start &&
          l.evidence.span.end === f.span.end,
      );
      marks.push({ span: f.span, kind: "vague", flag: f, itemId: owner?.id });
    }
    const cuts = new Set<number>([0, text.length]);
    for (const m of marks) {
      cuts.add(m.span.start);
      cuts.add(m.span.end);
    }
    if (selected) {
      cuts.add(selected.start);
      cuts.add(selected.end);
    }
    const points = [...cuts].sort((a, b) => a - b);
    const out: { start: number; end: number; marks: Mark[]; selected: boolean }[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i];
      const end = points[i + 1];
      if (end <= start) continue;
      out.push({
        start,
        end,
        marks: marks.filter((m) => m.span.start <= start && end <= m.span.end),
        selected: Boolean(selected && selected.start <= start && end <= selected.end),
      });
    }
    return out;
  }, [text, lines, vague, selected]);

  useEffect(() => {
    if (!selected || pulseKey === undefined) return;
    const el = ref.current?.querySelector<HTMLElement>("[data-selected='true']");
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected, pulseKey]);

  return (
    <div
      ref={ref}
      className="font-serif text-[17px] leading-[1.75] whitespace-pre-wrap break-words text-ink"
      lang="en"
    >
      {segments.map((s) => {
        const content = text.slice(s.start, s.end);
        const clip = s.marks.find((m) => m.kind === "clip");
        const vagueMark = s.marks.find((m) => m.kind === "vague");
        const cls = [
          clip ? "src-clip" : "",
          vagueMark ? "src-vague" : "",
          s.selected ? `src-selected ${pulseKey !== undefined ? "pulse" : ""}` : "",
        ]
          .filter(Boolean)
          .join(" ");
        if (!cls) return <span key={`${s.start}-${pulseKey ?? 0}`}>{content}</span>;
        const label = vagueMark
          ? `Vague word: ${vagueMark.flag?.term}. Ask the client.`
          : `Client said: ${content}. Show in the brief.`;
        const target = clip?.itemId ?? vagueMark?.itemId;
        return (
          <span
            key={`${s.start}-${s.selected ? pulseKey : 0}`}
            className={cls}
            data-selected={s.selected || undefined}
            title={vagueMark ? "Vague — ask the client" : undefined}
            tabIndex={clip || vagueMark ? 0 : undefined}
            role={target ? "button" : undefined}
            aria-label={label}
            onClick={target ? () => onSelect(target) : undefined}
            onKeyDown={
              target
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(target);
                    }
                  }
                : undefined
            }
          >
            {content}
          </span>
        );
      })}
    </div>
  );
}
