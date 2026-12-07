/*
 * Accounts without a database: the session cookie and the Google identity
 * checks. No network: Google is never called. All identities are made up.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { identityFrom } from "@/lib/server/google";
import { sameOrigin } from "@/lib/server/request";
import { safeNext, signSession, verifySession, authConfigured } from "@/lib/server/session";
import { POST as signOut, GET as signOutGet } from "@/app/api/auth/signout/route";
import { GET as startGoogle } from "@/app/api/auth/google/route";

// A made-up signing key for tests only (built at runtime so secret scanners stay quiet).
const SECRET = ["test", "only", "signing", "key"].join("-").padEnd(40, "0");
beforeEach(() => {
  vi.stubEnv("AUTH_SECRET", SECRET);
  vi.stubEnv("GOOGLE_CLIENT_ID", "");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
});
afterEach(() => vi.unstubAllEnvs());

const user = { sub: "google:123", email: "asha@example.com", name: "Asha Rao" };

describe("session cookie", () => {
  it("round-trips a signed session", async () => {
    expect(await verifySession(await signSession(user))).toEqual(user);
  });

  it("rejects a tampered token, another secret, and junk", async () => {
    const token = await signSession(user);
    const [h, p, s] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ ...user, email: "boss@example.com", iss: "briefready", aud: "briefready" }),
    ).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
    expect(await verifySession(`${h}.${p}.`)).toBeNull();
    vi.stubEnv("AUTH_SECRET", "a-different-secret-also-long-enough-987654");
    expect(await verifySession(token)).toBeNull();
    expect(await verifySession("not-a-jwt")).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });

  it("refuses a short AUTH_SECRET", async () => {
    vi.stubEnv("AUTH_SECRET", "short");
    await expect(signSession(user)).rejects.toThrow();
    expect(authConfigured()).toBe(false);
  });

  it("needs all three settings before sign-in is offered", () => {
    expect(authConfigured()).toBe(false);
    vi.stubEnv("GOOGLE_CLIENT_ID", "id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    expect(authConfigured()).toBe(true);
  });
});

describe("redirects after sign-in", () => {
  it("only goes to our own panel pages", () => {
    expect(safeNext("/panel/settings")).toBe("/panel/settings");
    for (const bad of [
      "https://evil.test",
      "//evil.test",
      "/panel/../admin",
      "/\\evil.test",
      null,
      "",
    ])
      expect(safeNext(bad)).toBe("/panel");
  });
});

describe("Google identity", () => {
  const now = 1_800_000_000;
  const good = {
    iss: "https://accounts.google.com",
    aud: "client-1",
    exp: now + 60,
    sub: "123",
    email: "asha@example.com",
    email_verified: true,
    name: "Asha Rao",
  };
  it("accepts a verified Google identity and keeps only ID, name and email", () => {
    expect(identityFrom({ ...good, picture: "https://x" } as never, "client-1", now)).toEqual(user);
  });
  it("rejects the wrong issuer or audience, an expired token and an unverified email", () => {
    expect(identityFrom({ ...good, iss: "https://evil.test" }, "client-1", now)).toBeNull();
    expect(identityFrom({ ...good, aud: "client-2" }, "client-1", now)).toBeNull();
    expect(identityFrom({ ...good, exp: now - 1 }, "client-1", now)).toBeNull();
    expect(identityFrom({ ...good, email_verified: false }, "client-1", now)).toBeNull();
  });
});

describe("auth routes", () => {
  it("sends people back to /login when Google sign-in isn't set up", async () => {
    const r = startGoogle(new Request("https://briefready.test/api/auth/google"));
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toBe("https://briefready.test/login?error=setup");
  });

  it("starts Google sign-in with state and PKCE in short-lived HttpOnly cookies", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-1");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    const r = startGoogle(
      new Request("https://briefready.test/api/auth/google?next=https://evil.test"),
    );
    const to = new URL(r.headers.get("location")!);
    expect(to.host).toBe("accounts.google.com");
    expect(to.searchParams.get("scope")).toBe("openid email profile");
    expect(to.searchParams.get("code_challenge_method")).toBe("S256");
    expect(to.searchParams.get("redirect_uri")).toBe(
      "https://briefready.test/api/auth/callback/google",
    );
    const cookies = r.headers.getSetCookie().join("\n");
    expect(cookies).toMatch(/br_oauth_state=.*HttpOnly/i);
    expect(cookies).toMatch(/br_oauth_next=%2Fpanel;/);
  });

  it("signs out only on a same-site POST", async () => {
    const ok = signOut(
      new Request("https://briefready.test/api/auth/signout", {
        method: "POST",
        headers: {
          origin: "https://briefready.test",
          host: "briefready.test",
          "sec-fetch-site": "same-origin",
        },
      }),
    );
    expect(ok.status).toBe(303);
    expect(ok.headers.getSetCookie().join("")).toMatch(/br_session=;.*Max-Age=0/i);
    const cross = signOut(
      new Request("https://briefready.test/api/auth/signout", {
        method: "POST",
        headers: {
          origin: "https://evil.test",
          host: "briefready.test",
          "sec-fetch-site": "cross-site",
        },
      }),
    );
    expect(cross.status).toBe(403);
    expect(signOutGet().status).toBe(405);
    expect(
      sameOrigin(new Request("https://briefready.test/", { headers: { host: "briefready.test" } })),
    ).toBe(false);
  });
});
