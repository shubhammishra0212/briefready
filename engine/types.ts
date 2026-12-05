/*
 * Shared types for the BriefReady engine.
 * The engine is plain TypeScript (no React, no DOM) so the same code runs in the
 * browser, in Vitest and on the /tests page.
 */

/** Offsets into the ORIGINAL pasted text, in UTF-16 code units (JS string indices). */
export type Span = { start: number; end: number };

export type Label = "confirmed" | "unclear" | "missing";

export type Group =
  "what" | "items" | "features" | "content" | "timeline" | "budget" | "roles" | "other";

export type Careful = "stated" | "asked" | "maybe" | "conditional" | "not_wanted" | "off_text";

/** A piece of the client's message that code found and checked. */
export type Evidence = {
  span: Span;
  /** Always original.slice(span.start, span.end): the client's exact words. */
  quote: string;
  source: "rules" | "ai";
  verified: true;
};

export type Provenance = "client" | "your_proposal" | "edited";

export type Item = {
  id: string;
  decisionId: string;
  group: Group;
  label: Label;
  evidence?: Evidence;
  /** Verbatim token from the quote, or a code-parsed form of it (shown under the clipping). */
  value?: string;
  normalised?: string;
  careful?: Careful;
  /** One sentence: the rule that fired. Shown behind the "Why?" button. */
  why: string;
  trigger?: Evidence;
  provenance: Provenance;
};
