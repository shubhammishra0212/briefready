/*
 * Rate limits for /api/extract: 10 a minute and 60 a day per visitor, plus a
 * daily cap for the whole site. Backed by Upstash Redis (free tier).
 *
 * The visitor key is a one-way hash of the visitor's network (the IPv4
 * address, or the IPv6 /64) and today's date, so the store never holds an IP
 * and the key changes every day. Nothing about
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

/**
 * The network a request came from: an IPv4 address, or the /64 an IPv6
 * address belongs to (one home or phone gets a whole /64, so counting single
 * IPv6 addresses would hand out billions of quotas). Null if it isn't an IP.
 */
export function network(ip: string): string | null {
  const v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (v4) return v4[1].split(".").every((n) => Number(n) <= 255) ? v4[1] : null;
  if (!/^[0-9a-f:]+$/i.test(ip) || !ip.includes(":")) return null;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [];
  const t = ip.includes("::") ? (tail ? tail.split(":") : []) : [];
  const groups = ip.includes("::") ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t] : h;
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":")}::/64`;
}

/**
 * A one-way, daily key for the visitor's network, or null when the request
 * carries no usable address (then the AI step is refused, rather than putting
 * everyone in one shared bucket). On Vercel, x-real-ip and x-forwarded-for are
 * written by the platform, not the browser; behind another proxy, make sure it
 * overwrites them too.
 */
export async function visitorKey(request: Request): Promise<string | null> {
  const raw =
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "";
  const net = network(raw);
  if (!net) return null;
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day}|${net}`));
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
