/*
 * Saved clients: the merged-thread logic and the Drive routes' refusals.
 * Google is never called. All names, messages and identities are synthetic.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyse, MAX_CHARS } from "@/engine/analyse";
import {
  addMessage,
  combine,
  JOIN,
  newClient,
  parseClient,
  shortForIndex,
  MAX_MESSAGES,
} from "@/lib/clients/thread";
import { openDrive, safeDriveNext, sealDrive, DRIVE_COOKIE } from "@/lib/server/drive";
import { signSession, SESSION_COOKIE } from "@/lib/server/session";
import { POST as token, GET as tokenGet } from "@/app/api/drive/token/route";
import { POST as disconnect } from "@/app/api/drive/disconnect/route";
import { GET as connectDrive } from "@/app/api/drive/connect/route";
import { GET as callback } from "@/app/api/auth/callback/google/route";
import { GET as startSignIn } from "@/app/api/auth/google/route";
import { POST as signOut } from "@/app/api/auth/signout/route";

const SECRET = ["test", "only", "drive", "key"].join("-").padEnd(40, "0");
const user = { sub: "google:123", email: "asha@example.com", name: "Asha Rao" };
const SITE = "https://briefready.test";

beforeEach(() => {
  vi.stubEnv("AUTH_SECRET", SECRET);
  vi.stubEnv("AUTH_URL", SITE);
  vi.stubEnv("GOOGLE_CLIENT_ID", "");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const msg = (text: string, receivedOn = "") => ({ text, receivedOn });

describe("a client's chat (synthetic)", () => {
  it("reads all messages together, so a reply's answers count", () => {
    let c = newClient(
      "Riya’s Bakery",
      msg("Need a modern website for my bakery quickly.", "2026-12-01"),
    );
    const before = analyse(combine(c.messages).text);
    c = addMessage(
      c,
      msg("5 pages: home, menu, about, order, contact. Budget ₹40,000. Need it by 20 December."),
    );
    const merged = combine(c.messages);
    expect(merged.text).toBe(c.messages.map((m) => m.text).join(JOIN));
    expect(merged.receivedOn).toBe("2026-12-01");
    expect(merged.left).toBe(0);
    const after = analyse(merged.text, { receivedOn: merged.receivedOn });
    const confirmed = (r: typeof after) => r.items.filter((i) => i.label === "confirmed").length;
    expect(confirmed(after)).toBeGreaterThan(confirmed(before));
  });

  it("leaves out the oldest messages when all of them don't fit, and says so", () => {
    const big = "a".repeat(Math.floor(MAX_CHARS * 0.6));
    let c = newClient("Long", msg(big));
    c = addMessage(c, msg(big));
    c = addMessage(c, msg("Short reply with the date."));
    const m = combine(c.messages);
    expect(m.used).toBe(2);
    expect(m.left).toBe(1);
    expect(m.text.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(m.text.endsWith("Short reply with the date.")).toBe(true);
  });

  it("keeps at most MAX_MESSAGES, dropping the oldest", () => {
    let c = newClient("Many", msg("first"));
    for (let i = 0; i < MAX_MESSAGES + 3; i++) c = addMessage(c, msg(`reply ${i}`));
    expect(c.messages).toHaveLength(MAX_MESSAGES);
    expect(c.messages.at(-1)!.text).toBe(`reply ${MAX_MESSAGES + 2}`);
  });

  it("only accepts well-formed client files", () => {
    const good = newClient("  Riya   Bakery ", msg("hello there friend"));
    expect(good.name).toBe("Riya Bakery");
    expect(parseClient(JSON.parse(JSON.stringify(good)))).toEqual(good);
    expect(parseClient({ ...good, v: 2 })).toBeNull();
    expect(parseClient({ ...good, name: "" })).toBeNull();
    expect(
      parseClient({ ...good, messages: [{ ...good.messages[0], receivedOn: "next friday" }] }),
    ).toBeNull();
    expect(
      parseClient({
        ...good,
        messages: [{ ...good.messages[0], text: "x".repeat(MAX_CHARS + 1) }],
      }),
    ).toBeNull();
    expect(parseClient("<html>")).toBeNull();
  });

  it("fits names into Drive's 124-byte property limit, Hindi included", () => {
    const hindi = "रिया की बेकरी ".repeat(10);
    const s = shortForIndex(hindi);
    expect(new TextEncoder().encode(s).length).toBeLessThanOrEqual(96 + 3);
    expect(s.endsWith("…")).toBe(true);
    expect(shortForIndex("Riya")).toBe("Riya");
  });
});

describe("Drive cookie", () => {
  it("is encrypted, and only opens for the same user", async () => {
    const sealed = await sealDrive(user.sub, "refresh-token-synthetic");
    expect(sealed).not.toContain("refresh-token-synthetic");
    expect(sealed.split(".")).toHaveLength(5); // JWE compact
    expect(await openDrive(sealed, user.sub)).toBe("refresh-token-synthetic");
    expect(await openDrive(sealed, "google:999")).toBeNull();
    expect(await openDrive(sealed.slice(0, -4) + "AAAA", user.sub)).toBeNull();
    vi.stubEnv("AUTH_SECRET", "another-secret-that-is-long-enough-12345");
    expect(await openDrive(sealed, user.sub)).toBeNull();
    expect(await openDrive(undefined, user.sub)).toBeNull();
  });

  it("returns only to our own panel pages", () => {
    expect(safeDriveNext("/panel")).toBe("/panel");
    expect(safeDriveNext("/panel/c/1AbC_dEf-2345678")).toBe("/panel/c/1AbC_dEf-2345678");
    for (const bad of ["https://evil.test", "//evil.test", "/panel/c/../../x", "/panel/c/a", null])
      expect(safeDriveNext(bad)).toBe("/panel/clients");
  });
});

async function req(
  path: string,
  opts: { method?: string; cookies?: Record<string, string>; site?: string; origin?: string } = {},
) {
  const cookie = Object.entries(opts.cookies ?? {})
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  return new Request(`${SITE}${path}`, {
    method: opts.method ?? "POST",
    headers: {
      host: "briefready.test",
      origin: opts.origin ?? SITE,
      "sec-fetch-site": opts.site ?? "same-origin",
      ...(cookie ? { cookie } : {}),
    },
  });
}

describe("/api/drive routes", () => {
  it("token: refuses other sites, signed-out users and GET", async () => {
    const s = await signSession(user);
    expect(
      (
        await token(
          await req("/api/drive/token", {
            site: "cross-site",
            origin: "https://evil.test",
            cookies: { [SESSION_COOKIE]: s },
          }),
        )
      ).status,
    ).toBe(403);
    expect((await token(await req("/api/drive/token"))).status).toBe(401);
    expect(tokenGet().status).toBe(405);
  });

  it("token: says 'not connected' without a Drive cookie, or with someone else's", async () => {
    const s = await signSession(user);
    const r1 = await token(await req("/api/drive/token", { cookies: { [SESSION_COOKIE]: s } }));
    expect(await r1.json()).toEqual({ connected: false });
    expect(r1.headers.get("cache-control")).toBe("no-store");
    const other = await sealDrive("google:999", "rt-synthetic");
    const r2 = await token(
      await req("/api/drive/token", { cookies: { [SESSION_COOKIE]: s, [DRIVE_COOKIE]: other } }),
    );
    expect(await r2.json()).toEqual({ connected: false });
  });

  it("disconnect: same-site and signed-in only; clears the Drive cookie", async () => {
    const s = await signSession(user);
    expect(
      (
        await disconnect(
          await req("/api/drive/disconnect", { site: "cross-site", origin: "https://evil.test" }),
        )
      ).status,
    ).toBe(403);
    expect((await disconnect(await req("/api/drive/disconnect"))).status).toBe(401);
    const r = await disconnect(
      await req("/api/drive/disconnect", { cookies: { [SESSION_COOKIE]: s } }),
    );
    expect(r.status).toBe(200);
    expect(r.headers.get("set-cookie")).toMatch(/br_drive=;.*Path=\/api\/drive/i);
  });

  it("connect: signed-out users go to sign in; without Google set up, back to Clients", async () => {
    const out = await connectDrive(await req("/api/drive/connect", { method: "GET" }));
    expect(out.headers.get("location")).toBe(`${SITE}/login`);
    const s = await signSession(user);
    const r = await connectDrive(
      await req("/api/drive/connect?next=/panel", {
        method: "GET",
        cookies: { [SESSION_COOKIE]: s },
      }),
    );
    expect(r.headers.get("location")).toBe(`${SITE}/panel/clients?drive=setup`);
  });

  it("connect: asks Google for the app folder only, offline, for this user", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id-synthetic");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret-synthetic");
    const s = await signSession(user);
    const r = await connectDrive(
      await req("/api/drive/connect?next=https://evil.test", {
        method: "GET",
        cookies: { [SESSION_COOKIE]: s },
      }),
    );
    const to = new URL(r.headers.get("location")!);
    expect(to.host).toBe("accounts.google.com");
    expect(to.searchParams.get("scope")).toBe(
      "openid email https://www.googleapis.com/auth/drive.appdata",
    );
    expect(to.searchParams.get("access_type")).toBe("offline");
    expect(to.searchParams.get("login_hint")).toBe(user.email);
    expect(to.searchParams.get("code_challenge_method")).toBe("S256");
    const set = r.headers.get("set-cookie") ?? "";
    expect(set).toMatch(/br_oauth_purpose=drive/);
    expect(set).toMatch(/br_oauth_next=%2Fpanel%2Fclients/);
  });

  it("a plain sign-in resets a leftover 'connect Drive' marker", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id-synthetic");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret-synthetic");
    const r = startSignIn(await req("/api/auth/google", { method: "GET" }));
    expect(r.headers.get("set-cookie")).toMatch(/br_oauth_purpose=signin/);
  });

  it("saying no to Drive goes back to the panel, still signed in", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id-synthetic");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret-synthetic");
    const r = await callback(
      await req("/api/auth/callback/google?error=access_denied", {
        method: "GET",
        cookies: { br_oauth_purpose: "drive", br_oauth_next: "%2Fpanel" },
      }),
    );
    expect(r.headers.get("location")).toBe(`${SITE}/panel?drive=cancelled`);
    expect(r.headers.get("set-cookie") ?? "").not.toMatch(/br_session=;/);
  });

  it("sign-out clears the Drive cookie too", async () => {
    const r = signOut(await req("/api/auth/signout"));
    expect(r.headers.get("set-cookie")).toMatch(/br_drive=;/);
  });
});
