/*
 * Browser side of the AI step. Sends only the redacted text, gives up after
 * 8 seconds, and caches answers in memory (per redacted text) so re-renders
 * never call again. Quotes come back with tokens like [PHONE_1]; the real
 * text is put back here, and analyse() then verifies each quote against the
 * client's original message.
 */
import type { AiCandidate } from "@/engine/analyse";
import { redact, unredact } from "@/engine/redact";
import { CLIENT_TIMEOUT_MS, ExtractResponse, type FallbackReason } from "./contract";

export type AiOutcome = { candidates: AiCandidate[] } | { fallback: FallbackReason };

const cache = new Map<string, AiOutcome>();

export async function askAi(original: string): Promise<AiOutcome> {
  const { text, redactions } = redact(original);
  const hit = cache.get(text);
  if (hit) return hit;

  let outcome: AiOutcome;
  try {
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      cache: "no-store",
      credentials: "same-origin",
    });
    const parsed = ExtractResponse.safeParse(await res.json());
    if (!parsed.success) outcome = { fallback: "invalid" };
    else if ("fallback" in parsed.data) outcome = { fallback: parsed.data.reason };
    else
      outcome = {
        candidates: parsed.data.candidates.map((c) => ({
          ...c,
          quote: unredact(c.quote, redactions),
          value: c.value === null ? null : unredact(c.value, redactions),
        })),
      };
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === "TimeoutError";
    return { fallback: timedOut ? "timeout" : "error" };
  }
  // only keep real answers; a timeout or rate limit may succeed next time
  if ("candidates" in outcome) cache.set(text, outcome);
  return outcome;
}
