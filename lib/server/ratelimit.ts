/*
 * Rate limits for /api/extract: 10 a minute and 60 a day per visitor, plus a
 * daily cap for the whole site. Backed by Upstash Redis (free tier).
 *
 * The visitor key is a one-way hash of the IP address and today's date, so
 * the store never holds an IP and the key changes every day. Nothing about
 * the message is ever sent to the store.
 *
 * Fails closed everywhere: if Redis isn't configured, `limiter()` returns null
 * and the route won't call the model; if Redis is slow or down, the check
 * gives up after 1.5 s and the request is refused. (@upstash/ratelimit's own
 * timeout would let requests through, so it is switched off.)
 */
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Limiters = { minute: Ratelimit; day: Ratelimit; site: Ratelimit };
let cached: Limiters | null | undefined;

export function limiter(): Limiters | null {
  if (cached !== undefined) return cached;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return (cached = null);
  const redis = new Redis({ url, token, retry: { retries: 1, backoff: () => 50 } });
  const siteCap = Number(process.env.SITE_DAILY_CAP ?? "500");
  cached = {
    minute: new Ratelimit({
      redis,
      timeout: 0,
      prefix: "br:min",
      limiter: Ratelimit.slidingWindow(10, "1 m"),
    }),
    day: new Ratelimit({
      redis,
      timeout: 0,
      prefix: "br:day",
      limiter: Ratelimit.fixedWindow(60, "1 d"),
    }),
    site: new Ratelimit({
      redis,
      timeout: 0,
      prefix: "br:site",
      limiter: Ratelimit.fixedWindow(Number.isFinite(siteCap) ? siteCap : 500, "1 d"),
    }),
  };
  return cached;
}

export async function visitorKey(request: Request): Promise<string> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day}|${ip}`));
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

export type Verdict = "ok" | "limited" | "unavailable";

/**
 * May this request go ahead? Checks the site cap last so refused visitors
 * don't use it up. Anything slow, failing or odd counts as "unavailable".
 */
export async function allow(
  l: Pick<Limiters, "minute" | "day" | "site">,
  key: string,
  budgetMs = 1500,
): Promise<Verdict> {
  type R = { success: boolean; reason?: string };
  const timedOut = (r: R) => r.reason === "timeout";
  const check = async (): Promise<Verdict> => {
    const [m, d] = await Promise.all([l.minute.limit(key), l.day.limit(key)]);
    if (timedOut(m) || timedOut(d)) return "unavailable";
    if (!m.success || !d.success) return "limited";
    const s = await l.site.limit("all");
    if (timedOut(s)) return "unavailable";
    return s.success ? "ok" : "limited";
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const giveUp = new Promise<Verdict>(
    (resolve) => (timer = setTimeout(() => resolve("unavailable"), budgetMs)),
  );
  try {
    return await Promise.race([check().catch((): Verdict => "unavailable"), giveUp]);
  } finally {
    clearTimeout(timer);
  }
}
