/*
 * Small, strict helpers for reading requests in route handlers. Server only.
 * Each one assumes the request may have been written by an attacker.
 */

/** The site's own host: AUTH_URL when set (pinned), otherwise the Host header. */
function siteHost(request: Request): string | null {
  const pinned = process.env.AUTH_URL?.trim();
  if (pinned) {
    try {
      return new URL(pinned).host;
    } catch {
      return null;
    }
  }
  // Not x-forwarded-host: any client can send that header.
  return request.headers.get("host");
}

/**
 * Was this state-changing request made by our own pages?
 *
 * Browsers mark every request with Sec-Fetch-Site, which page scripts can't
 * set. Our pages send no referrer (privacy), and with that policy Chrome sends
 * `Origin: null` on our own form posts and fetches, so "null" can't be read
 * as foreign. The rules:
 *  - a real Origin that isn't our host: refused, whatever else is sent;
 *  - Sec-Fetch-Site present: only "same-origin" passes;
 *  - neither marker (older browsers): a matching real Origin is required.
 */
export function sameOrigin(request: Request): boolean {
  const host = siteHost(request);
  if (!host) return false;
  const origin = request.headers.get("origin");
  const realOrigin = origin && origin !== "null" ? origin : null;
  if (realOrigin) {
    try {
      if (new URL(realOrigin).host !== host) return false;
    } catch {
      return false;
    }
  }
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  return realOrigin !== null;
}

/** Content-Type is exactly application/json (parameters such as charset allowed). */
export function isJson(request: Request): boolean {
  const type = request.headers.get("content-type") ?? "";
  return type.split(";")[0].trim().toLowerCase() === "application/json";
}

/**
 * The body as text, read no further than `max` bytes. Returns "too-large" as
 * soon as the limit is passed (whatever Content-Length claimed, chunked or
 * not), so an oversized body is never held in memory.
 */
export async function readBody(
  request: Request,
  max: number,
): Promise<string | "too-large" | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > max) return "too-large";
  if (!request.body) return "";
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel().catch(() => {});
        return "too-large";
      }
      parts.push(value);
    }
  } catch {
    return null;
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(all);
  } catch {
    return null; // not valid UTF-8
  }
}

/** One cookie's value, or undefined. Never throws on a malformed value. */
export function readCookie(request: Request, name: string): string | undefined {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k !== name) continue;
    try {
      return decodeURIComponent(v.join("="));
    } catch {
      return undefined;
    }
  }
  return undefined;
}
