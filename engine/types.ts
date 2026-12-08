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
  /** The client hedged it ("maybe a blog"): Unclear, with its own question. */
  hedged?: boolean;
  /** Display title for non-core items (e.g. "Selling online", or the client's own label). */
  title?: string;
  count?: number;
  noun?: string;
};

/** What a deterministic rule found, before labelling. */
export type Hit = {
  decisionId: string;
  group: Group;
  span: Span;
  strength: "definite" | "vague";
  /** Name of the rule that fired (shown in "Why?" and in test reports). */
  rule: string;
  why: string;
  value?: string;
  normalised?: string;
  count?: number;
  noun?: string;
  /** Deliverable kind, for deliverable hits. */
  kind?: DeliverableKind;
  /** Display title for items that are not core decisions (e.g. a client's own "Label:"). */
  title?: string;
  /** How the client said it, when it wasn't a plain statement (careful.ts, hedge.ts). */
  careful?: Careful;
};

export type DeliverableKind = "website" | "app" | "logo" | "video" | "social" | "print" | "other";

export type VagueFlag = {
  span: Span;
  term: string;
  decisionId: string;
  why: string;
};

export type Question = {
  id: string;
  decisionId: string;
  text: string;
  rank: number;
  /** Offset in the original right after the word that raised it (for Reply In Their Words). */
  anchor?: number;
  /** The client's words this question quotes back, if any. */
  quotes?: Evidence;
  why: string;
};

export type Row = {
  id: string;
  text: string;
  evidence?: Evidence;
  /** "To be confirmed" rows carry no evidence and say so. */
  pending?: boolean;
};

/** Summary line built from template slots; never free text. */
export type SummaryPart =
  | { type: "text"; text: string }
  | { type: "clip"; itemId: string; evidence: Evidence }
  | { type: "bar"; decisionId: string };

/** Something kept out of the brief: the client said no, or answered No to a gate. */
export type Excluded = {
  id: string;
  text: string;
  evidence?: Evidence;
  careful: "not_wanted" | "gate_no";
  why: string;
};

/** "Because you wrote…": one question opened by the client's own words. */
export type Gate = {
  id: string;
  title: string;
  trigger: Evidence;
  question: Question;
  /** What this opens up on Yes (each becomes a Missing line, asked because of the trigger). */
  dependents: { id: string; title: string; question: string }[];
};

export type Reminder = { decisionId: string; title: string; text: string; item?: Item };

export type Review = {
  original: string;
  items: Item[];
  vague: VagueFlag[];
  questions: Question[];
  askLater: Question[];
  checklist: Row[];
  clientAsked: Item[];
  notIncluded: Excluded[];
  gates?: Gate[];
  summary: SummaryPart[];
  reminders: Reminder[];
  kind: DeliverableKind | null;
  counts: { confirmed: number; unclear: number; missing: number; toAsk: number };
  meta: {
    aiUsed: boolean;
    aiBlocked: number;
    aiAccepted: number;
    fallbackReason?: string;
    notARequest: boolean;
    receivedOn?: string;
    ms: number;
  };
};
