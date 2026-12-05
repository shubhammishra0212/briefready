/*
 * The /api/extract contract, shared by the route and the browser.
 *
 * The AI may only suggest candidates: a decision, the client's exact words and
 * an optional value. There is no label field and no value without a quote, so
 * the AI cannot mark anything Confirmed. The browser re-verifies every quote
 * against the original message before it is shown.
 */
import { z } from "zod";
import core from "@/data/decisions/core.json";
import { MAX_CHARS } from "@/engine/analyse";

export const MAX_BODY_BYTES = 32 * 1024;
export const MAX_CANDIDATES = 40;
export const MAX_QUOTE = 240;
export const CLIENT_TIMEOUT_MS = 8000;

const DECISION_IDS: [string, ...string[]] = ["other", ...core.decisions.map((d) => d.id)];
export const DecisionId = z.enum(DECISION_IDS);
export const GroupId = z.enum([
  "what",
  "items",
  "features",
  "content",
  "timeline",
  "budget",
  "roles",
  "other",
]);

export const ExtractRequest = z.strictObject({ text: z.string().min(1).max(MAX_CHARS) });

export const Candidate = z.strictObject({
  decisionId: DecisionId,
  group: GroupId,
  quote: z.string().min(1).max(MAX_QUOTE),
  value: z.string().max(120).nullable(),
});
export type Candidate = z.infer<typeof Candidate>;

export const FallbackReason = z.enum(["disabled", "timeout", "rate_limited", "invalid", "error"]);
export type FallbackReason = z.infer<typeof FallbackReason>;

export const ExtractResponse = z.union([
  z.strictObject({ candidates: z.array(Candidate).max(MAX_CANDIDATES) }),
  z.strictObject({ fallback: z.literal(true), reason: FallbackReason }),
]);
export type ExtractResponse = z.infer<typeof ExtractResponse>;

/** Plain words for each fallback, shown in the "AI step skipped" banner's details. */
export const FALLBACK_WORDS: Record<FallbackReason, string> = {
  disabled: "AI isn't switched on for this site.",
  timeout: "The AI took longer than 8 seconds.",
  rate_limited: "Too many requests right now. Try again in a minute.",
  invalid: "The AI's answer wasn't in the expected shape.",
  error: "The AI service didn't answer.",
};
