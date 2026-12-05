"use client";
import { Square } from "lucide-react";
import type { Row } from "@/engine/types";
import { Clipping } from "../marks/Marks";

export function ChecklistTab({ rows }: { rows: Row[] }) {
  return (
    <div className="space-y-4">
      <p className="text-[15px] text-muted">
        Deliverables from confirmed items only. Each row shows the client&rsquo;s words it came
        from.
      </p>
      {rows.length === 0 ? (
        <p className="rounded-md border border-line bg-paper px-4 py-3 text-[15px]">
          Nothing is confirmed yet, so there&rsquo;s nothing to put on the checklist. Send the
          questions first.
        </p>
      ) : (
        <ul>
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-start gap-x-3 gap-y-1 border-b border-line py-3 last:border-b-0"
            >
              <Square size={18} className="mt-0.5 flex-none text-muted" aria-hidden="true" />
              <span className={`min-w-0 flex-1 text-[16px] ${r.pending ? "text-muted" : ""}`}>
                {r.text}
                {r.pending ? <span className="sr-only"> (to be confirmed)</span> : null}
              </span>
              {r.evidence && !r.pending ? (
                <span className="basis-full pl-7 text-[15px] sm:basis-auto sm:pl-0">
                  <Clipping text={r.evidence.quote} />
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
