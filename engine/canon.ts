/*
 * canon.ts — the shared normaliser and matcher.
 *
 * Every check in BriefReady compares text in a "canonical" form: Unicode NFKC,
 * lower case, typographic quotes and dashes folded, runs of whitespace collapsed.
 * Those steps can change a string's length ("ﬁ" → "fi", "İ" → "i̇"), so canon()
 * keeps a per-character map from each canonical character back to the original
 * text. Any match found in canonical text can be turned back into exact offsets
 * in what the client typed.
 *
 * Work is done one grapheme at a time (Intl.Segmenter), so an emoji, a skin-tone
 * modifier or a Devanagari conjunct is never split, and offsets never land inside
 * a surrogate pair.
 *
 * Word boundaries use Unicode lookarounds, because JavaScript's \b only knows
 * ASCII letters and silently fails on Devanagari ("जल्दी").
 */
import type { Span } from "./types";

export type Canon = {
  /** The canonical text. */
  text: string;
  /** For canonical char i: offset in the original where its grapheme starts. */
  starts: number[];
  /** For canonical char i: offset in the original where its grapheme ends. */
  ends: number[];
  /** Length of the original text. */
  originalLength: number;
};

const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

/** Invisible characters that should not affect matching. */
const INVISIBLE = /[​‌‍⁠﻿­]/g;

const FOLD: Record<string, string> = {
  "‘": "'",
  "’": "'",
  "‚": "'",
  "‛": "'",
  "′": "'",
  "“": '"',
  "”": '"',
  "„": '"',
  "″": '"',
  "‐": "-",
  "‑": "-",
  "‒": "-",
  "–": "-",
  "—": "-",
  "−": "-",
  "…": "...",
};

function foldGrapheme(g: string): string {
  let out = g.normalize("NFKC").toLowerCase();
  out = out.replace(INVISIBLE, "");
  if (FOLD[out] !== undefined) out = FOLD[out];
  return out;
}

const WS = /^\s+$/u;

/** Build the canonical form of a text with a map back to the original. */
export function canon(original: string): Canon {
  let text = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let lastWasSpace = false;

  for (const { segment, index } of graphemes.segment(original)) {
    const end = index + segment.length;
    if (WS.test(segment)) {
      if (!lastWasSpace) {
        text += " ";
        starts.push(index);
        ends.push(end);
        lastWasSpace = true;
      } else {
        // extend the single collapsed space over this whitespace too
        ends[ends.length - 1] = end;
      }
      continue;
    }
    lastWasSpace = false;
    const folded = foldGrapheme(segment);
    for (let i = 0; i < folded.length; i++) {
      starts.push(index);
      ends.push(end);
    }
    text += folded;
  }
  return { text, starts, ends, originalLength: original.length };
}

/** Canonical form only, for comparing two short strings. */
export function canonText(s: string): string {
  return canon(s).text.trim();
}

/** Map a [start, end) range in canonical text back to a span in the original. */
export function toOriginalSpan(c: Canon, start: number, end: number): Span {
  if (start < 0 || end > c.text.length || start >= end) {
    throw new RangeError(`bad canonical range ${start}-${end}`);
  }
  return { start: c.starts[start], end: c.ends[end - 1] };
}

const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;

export function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && ch !== "" && WORD_CHAR.test(ch);
}

/** Escape a string for use inside a RegExp. */
export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Find every whole-word occurrence of `needle` in `haystack` (both already in the
 * same form). A boundary is only required on a side where the needle itself
 * starts or ends with a letter, mark or digit, so "5 pages" never matches inside
 * "15 pages" but "(5 pages)" can still be found after a letter.
 */
export function findWhole(haystack: string, needle: string): number[] {
  if (needle.length === 0) return [];
  const before = isWordChar(needle[0]) ? "(?<![\\p{L}\\p{M}\\p{N}])" : "";
  const after = isWordChar(needle[needle.length - 1]) ? "(?![\\p{L}\\p{M}\\p{N}])" : "";
  const re = new RegExp(`${before}${escapeRegExp(needle)}${after}`, "gu");
  const hits: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(haystack)) !== null) {
    hits.push(m.index);
    // Step one whole code point. With the u flag, a lastIndex inside a surrogate
    // pair snaps back to the pair's start and would match the same place forever.
    re.lastIndex = m.index + ((haystack.codePointAt(m.index) ?? 0) > 0xffff ? 2 : 1);
  }
  return hits;
}

/**
 * Find `needle` (any form) in an original text, returning spans in the original.
 * Exact match is tried first; the canonical match is the fallback. Never fuzzy.
 */
export function findInOriginal(
  original: string,
  needle: string,
  c: Canon = canon(original),
): { spans: Span[]; how: "exact" | "normalised" | "none" } {
  const trimmed = needle.trim();
  if (!trimmed) return { spans: [], how: "none" };

  const exact = findWhole(original, trimmed);
  if (exact.length > 0) {
    return { spans: exact.map((s) => ({ start: s, end: s + trimmed.length })), how: "exact" };
  }

  const cn = canonText(trimmed);
  if (!cn) return { spans: [], how: "none" };
  const hits = findWhole(c.text, cn);
  if (hits.length > 0) {
    return { spans: hits.map((h) => toOriginalSpan(c, h, h + cn.length)), how: "normalised" };
  }
  return { spans: [], how: "none" };
}

/** Cut a display snippet without ever splitting a grapheme (emoji, conjunct). */
export function clipGraphemes(s: string, max: number): string {
  let out = "";
  let n = 0;
  for (const { segment } of graphemes.segment(s)) {
    if (n >= max) return out + "…";
    out += segment;
    n++;
  }
  return out;
}

/** Count user-visible characters (graphemes), not UTF-16 units. */
export function graphemeLength(s: string): number {
  let n = 0;
  for (const _ of graphemes.segment(s)) n++;
  return n;
}
