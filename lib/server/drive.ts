/*
 * Saving clients in the user's own Google Drive, in the app's hidden data
 * folder (scope drive.appdata: only BriefReady's own folder, nothing else in
 * their Drive). Asked for only when the user first saves a client; sign-in
 * itself still asks for nothing but name and email.
 *
 * We keep no database, so the Google refresh token lives in an encrypted,
 * HttpOnly cookie (JWE, A256GCM, key derived from AUTH_SECRET) that only the
 * /api/drive routes receive. The page asks /api/drive/token for a short-lived
 * access token and talks to Drive itself: client messages go from the browser
 * to Google and never pass through our server.
 */
import { EncryptJWT, jwtDecrypt } from "jose";
import { readCookie } from "./request";
import { SESSION_COOKIE, verifySession, type Session } from "./session";

export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
export const DRIVE_COOKIE = "br_drive";
export const DRIVE_DAYS = 180;
const ISSUER = "briefready-drive";

export const driveCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/drive",
  maxAge: DRIVE_DAYS * 24 * 60 * 60,
};

async function key(): Promise<Uint8Array | null> {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) return null;
  // A separate key for encryption, derived from the signing secret.
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`briefready drive cookie v1\u0000${s}`),
  );
  return new Uint8Array(digest);
}

/** Encrypt the refresh token, bound to the signed-in user. */
export async function sealDrive(sub: string, refreshToken: string): Promise<string> {
  const k = await key();
  if (!k) throw new Error("AUTH_SECRET is missing or shorter than 32 characters");
  return new EncryptJWT({ rt: refreshToken })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(sub)
    .setIssuer(ISSUER)
    .setAudience(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${DRIVE_DAYS}d`)
    .encrypt(k);
}

/** The refresh token, only if the cookie is ours, unexpired and for this user. */
export async function openDrive(token: string | undefined, sub: string): Promise<string | null> {
  const k = await key();
  if (!token || !k) return null;
  try {
    const { payload } = await jwtDecrypt(token, k, { issuer: ISSUER, audience: ISSUER });
    if (payload.sub !== sub || typeof payload.rt !== "string" || !payload.rt) return null;
    return payload.rt;
  } catch {
    return null;
  }
}

/** The signed-in user, read from the request itself (route handlers). */
export async function sessionFrom(request: Request): Promise<Session | null> {
  return verifySession(readCookie(request, SESSION_COOKIE));
}

/** Where to return after connecting Drive: only our own panel pages. */
export function safeDriveNext(next: string | null | undefined): string {
  if (next === "/panel" || next === "/panel/clients" || next === "/panel/account") return next;
  if (next && /^\/panel\/c\/[A-Za-z0-9_-]{8,80}$/.test(next)) return next;
  return "/panel/clients";
}
