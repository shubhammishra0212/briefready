/*
 * scan.ts — run a pattern over the canonical text and get spans in the original.
 *
 * Rules are written against canonical text (lower case, folded quotes, single
 * spaces), which keeps every pattern simple. Each match is mapped back through
 * canon()'s per-character map, so the span always points at what the client typed.
 */
import { toOriginalSpan, type Canon } from "../canon";
import type { Span } from "../types";

/** Unicode word boundaries (JavaScript's \b fails on Devanagari). */
export const B = "(?<![\\p{L}\\p{M}\\p{N}])";
export const E = "(?![\\p{L}\\p{M}\\p{N}])";

export type Match = {
  span: Span;
  /** Canonical start/end of the whole match. */
  cStart: number;
  cEnd: number;
  text: string;
  groups: (string | undefined)[];
  /** Original spans of capture groups, where present. */
  groupSpans: (Span | undefined)[];
};

/** Build a global, unicode, indices-enabled RegExp. */
export function rx(source: string): RegExp {
  return new RegExp(source, "gud");
}

/** Alternation of phrases, longest first, as whole words. */
export function phrases(list: readonly string[]): string {
  const sorted = [...new Set(list)].sort((a, b) => b.length - a.length);
  return `${B}(?:${sorted.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})${E}`;
}

export function scan(c: Canon, re: RegExp): Match[] {
  const out: Match[] = [];
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(c.text)) !== null) {
    if (m[0].length === 0) {
      re.lastIndex = m.index + 1;
      continue;
    }
    const idx = m.indices ?? [];
    out.push({
      span: toOriginalSpan(c, m.index, m.index + m[0].length),
      cStart: m.index,
      cEnd: m.index + m[0].length,
      text: m[0],
      groups: Array.from(m).slice(1),
      groupSpans: idx
        .slice(1)
        .map((g) => (g && g[1] > g[0] ? toOriginalSpan(c, g[0], g[1]) : undefined)),
    });
  }
  return out;
}

export function overlaps(a: Span, b: Span): boolean {
  return a.start < b.end && b.start < a.end;
}

export function contains(outer: Span, inner: Span): boolean {
  return outer.start <= inner.start && inner.end <= outer.end;
}
