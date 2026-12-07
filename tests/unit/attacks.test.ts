/*
 * Requests an attacker might send, found in a security pass (Dec 2026).
 * Each test is one attack that used to get further than it should, or one
 * we want to keep refused. All text is synthetic; the model is never called.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/extract/route";
import { GET as callback } from "@/app/api/auth/callback/google/route";
import { readCookie, sameOrigin } from "@/lib/server/request";
import { analyse, MAX_CHARS } from "@/engine/analyse";
import { redact } from "@/engine/redact";

const SITE = "https://briefready.test";
const base = {
  "content-type": "application/json",
  origin: SITE,
  host: "briefready.test",
  "sec-fetch-site": "same-origin",
};
const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request(`${SITE}/api/extract`, {
    method: "POST",
    body,
    headers: { ...base, ...headers },
    // @ts-expect-error: needed by Node for a streamed body
    duplex: "half",
  });

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubEnv("AI_ENABLED", "false");
  vi.stubEnv("AUTH_URL", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("/api/extract", () => {
  it("ignores a forged X-Forwarded-Host when checking the origin", async () => {
    const r = await POST(
      post(JSON.stringify({ text: "hi" }), {
        origin: "https://evil.test",
        "x-forwarded-host": "evil.test",
        "sec-fetch-site": "",
      }),
    );
    expect(r.status).toBe(403);
  });

  it("checks the origin against AUTH_URL when it is set", () => {
    vi.stubEnv("AUTH_URL", "https://briefready.example");
    const req = (origin: string) =>
      new Request(`${SITE}/x`, { method: "POST", headers: { origin, host: "evil.test" } });
    expect(sameOrigin(req("https://evil.test"))).toBe(false);
    expect(sameOrigin(req("https://briefready.example"))).toBe(true);
  });

  it("accepts our own pages' 'Origin: null' (no-referrer policy) only with Sec-Fetch-Site same-origin", () => {
    vi.stubEnv("AUTH_URL", "https://briefready.example");
    const req = (headers: Record<string, string>) =>
      new Request(`${SITE}/x`, {
        method: "POST",
        headers: { host: "briefready.example", ...headers },
      });
    expect(sameOrigin(req({ origin: "null", "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(sameOrigin(req({ "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(sameOrigin(req({ origin: "null", "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(sameOrigin(req({ origin: "null", "sec-fetch-site": "same-site" }))).toBe(false);
    expect(sameOrigin(req({ origin: "null", "sec-fetch-site": "none" }))).toBe(false);
    expect(sameOrigin(req({ origin: "null" }))).toBe(false);
    // a real foreign Origin is refused even next to a same-origin marker
    expect(sameOrigin(req({ origin: "https://evil.test", "sec-fetch-site": "same-origin" }))).toBe(
      false,
    );
  });

  it("accepts only application/json, not look-alikes", async () => {
    for (const type of ["application/jsonx", "application/json-patch+json", "text/json"])
      expect(
        (await POST(post(JSON.stringify({ text: "hi" }), { "content-type": type }))).status,
      ).toBe(415);
    expect(
      (
        await POST(
          post(JSON.stringify({ text: "hi" }), {
            "content-type": "application/json; charset=utf-8",
          }),
        )
      ).status,
    ).toBe(200);
  });

  it("stops reading a streamed body with no length as soon as it passes 32 KB", async () => {
    let pulled = 0;
    const chunk = new Uint8Array(16 * 1024).fill(97);
    const endless = new ReadableStream<Uint8Array>({
      pull(c) {
        pulled++;
        c.enqueue(chunk);
      },
    });
    const r = await POST(post(endless));
    expect(r.status).toBe(413);
    expect(pulled).toBeLessThan(6); // ~48 KB read, not the whole stream
  });

  it("refuses a body that isn't valid UTF-8", async () => {
    const bad = new Uint8Array([0x7b, 0x22, 0x74, 0x22, 0x3a, 0x22, 0xff, 0xfe, 0x22, 0x7d]);
    expect((await POST(post(bad))).status).toBe(400);
  });
});

describe("sign-in callback", () => {
  it("doesn't crash on a malformed cookie", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "id.apps.googleusercontent.com");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    vi.stubEnv("AUTH_SECRET", "x".repeat(40));
    const r = await callback(
      new Request(`${SITE}/api/auth/callback/google?code=c&state=a`, {
        headers: { cookie: "br_oauth_state=%E0%A4%A; br_oauth_verifier=v" },
      }),
    );
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toMatch(/\/login\?error=failed$/);
  });

  it("reads cookies without throwing", () => {
    const req = (c: string) => new Request(SITE, { headers: { cookie: c } });
    expect(readCookie(req("a=%E0%A4%A"), "a")).toBeUndefined();
    expect(readCookie(req("a=x%20y; b=2"), "a")).toBe("x y");
  });
});

describe("engine on hostile input", () => {
  // Shapes chosen to make backtracking regexes slow; the paste box takes 8,000 characters.
  const n = MAX_CHARS;
  const inputs = {
    digits: "9".repeat(n),
    dots: ".".repeat(n),
    emailish: "a.".repeat(n / 2),
    urlish: "http://" + "a.".repeat(n / 2 - 4),
    money: "₹" + "1,".repeat(n / 2 - 1),
    dashDigits: "1-".repeat(n / 2),
    spaces: " ".repeat(n),
    plus: "+".repeat(n),
    bidi: "‮​".repeat(n / 2),
  };
  for (const [name, text] of Object.entries(inputs))
    it(`stays fast: ${name}`, () => {
      const t = performance.now();
      redact(text);
      analyse(text);
      expect(performance.now() - t).toBeLessThan(1500);
    });
});
