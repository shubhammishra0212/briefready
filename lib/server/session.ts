/*
 * Accounts without a database. Signing in with Google gives us a name and an
 * email address; we put them in a signed, HttpOnly cookie and nowhere else.
 * There is no user table and no copy of anything the user pastes.
 *
 * The cookie is a JWT signed with AUTH_SECRET (HS256). Changing AUTH_SECRET
 * signs everyone out.
 */
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "br_session";
export const SESSION_DAYS = 30;
const ISSUER = "briefready";

export type Session = { sub: string; email: string; name: string };

function secret(): Uint8Array | null {
  const s = process.env.AUTH_SECRET;
  return s && s.length >= 32 ? new TextEncoder().encode(s) : null;
}

/** Google sign-in needs a client ID, a client secret and a long AUTH_SECRET. */
export function authConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && secret());
}

export async function signSession(s: Session): Promise<string> {
  const key = secret();
  if (!key) throw new Error("AUTH_SECRET is missing or shorter than 32 characters");
  return new SignJWT({ email: s.email, name: s.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.sub)
    .setIssuer(ISSUER)
    .setAudience(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(key);
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  const key = secret();
  if (!token || !key) return null;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: ISSUER,
    });
    const { sub, email, name } = payload;
    if (typeof sub !== "string" || typeof email !== "string") return null;
    return { sub, email, name: typeof name === "string" && name ? name : email };
  } catch {
    return null;
  }
}

/** The signed-in user for this request, or null. */
export async function getSession(): Promise<Session | null> {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};

/** Where to go after signing in. Only our own panel pages; anything else goes to /panel. */
export function safeNext(next: string | null | undefined): string {
  return next === "/panel" || next === "/panel/settings" || next === "/panel/account"
    ? next
    : "/panel";
}

/** Same-site check for state-changing requests (sign out). */
export function sameOrigin(request: Request): boolean {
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
