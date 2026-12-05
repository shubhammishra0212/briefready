/*
 * POST /api/extract — the only server route.
 *
 * Locked down in this order: same-origin only, JSON only, body ≤ 32 KB,
 * strict schema (text ≤ 8,000 chars, nothing extra), AI switched on,
 * rate limits, then one bounded model call. Every refusal is a generic
 * { fallback: true, reason } so the browser falls back to rules only.
 *
 * Nothing is stored. The only log line per request is the status, how long
 * it took and how many candidates came back; never the text or the output.
 */
import { ExtractRequest, MAX_BODY_BYTES, type FallbackReason } from "@/lib/ai/contract";
import { extractCandidates } from "@/lib/server/extract";
import { allow, limiter, visitorKey } from "@/lib/server/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "no-store", "Content-Type": "application/json" };

function reply(status: number, body: object, started: number, outcome: string, count = 0) {
  console.log(
    JSON.stringify({
      route: "extract",
      status,
      outcome,
      ms: Date.now() - started,
      candidates: count,
    }),
  );
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}

const fallback = (status: number, reason: FallbackReason, started: number) =>
  reply(status, { fallback: true, reason }, started, reason);

function sameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const started = Date.now();

  if (!sameOrigin(request)) return fallback(403, "invalid", started);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return fallback(415, "invalid", started);
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return fallback(413, "invalid", started);

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fallback(400, "invalid", started);
  }
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES)
    return fallback(413, "invalid", started);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fallback(400, "invalid", started);
  }
  const input = ExtractRequest.safeParse(body);
  if (!input.success) return fallback(400, "invalid", started);

  // kill switch: AI only runs when explicitly switched on and a key exists
  if (process.env.AI_ENABLED !== "true" || !process.env.ANTHROPIC_API_KEY)
    return fallback(200, "disabled", started);

  // never call the model without a working rate limit (fail closed)
  const l = limiter();
  if (!l) return fallback(200, "disabled", started);
  const verdict = await allow(l, await visitorKey(request));
  if (verdict === "limited") return fallback(429, "rate_limited", started);
  if (verdict !== "ok") return fallback(200, "error", started);

  const result = await extractCandidates(input.data.text);
  if ("fallback" in result) return fallback(200, result.reason, started);
  return reply(200, result, started, "ok", result.candidates.length);
}

/** No CORS, no preflight: browsers on other sites can't call this. */
export function OPTIONS() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
