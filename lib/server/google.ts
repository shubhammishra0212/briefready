/*
 * Google sign-in (OpenID Connect, authorization code + PKCE) via arctic.
 * Signing in asks only for "openid email profile": a stable ID, the email
 * address and the display name. No Gmail or contacts access. Drive access
 * (BriefReady's own hidden folder only) is asked for separately, the first
 * time the user saves a client: see lib/server/drive.ts.
 */
import { Google } from "arctic";
import { authConfigured } from "./session";

export const OAUTH_COOKIES = {
  state: "br_oauth_state",
  verifier: "br_oauth_verifier",
  next: "br_oauth_next",
  purpose: "br_oauth_purpose",
} as const;

export const oauthCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth",
  maxAge: 10 * 60,
};

/** AUTH_URL pins the public address (it must match the redirect URI registered with Google). */
export function siteOrigin(request: Request): string {
  // An empty AUTH_URL (as .env.example ships it) means "not set".
  const pinned = process.env.AUTH_URL?.trim().replace(/\/$/, "");
  return pinned || new URL(request.url).origin;
}

export function google(request: Request): Google | null {
  if (!authConfigured()) return null;
  return new Google(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${siteOrigin(request)}/api/auth/callback/google`,
  );
}

type Claims = {
  iss?: unknown;
  aud?: unknown;
  exp?: unknown;
  sub?: unknown;
  email?: unknown;
  email_verified?: unknown;
  name?: unknown;
};

/**
 * The ID token came straight from Google's token endpoint over TLS in exchange
 * for our code, so its contents are trusted (OIDC Core 3.1.3.7); we still
 * check who issued it, who it is for, that it hasn't expired and that the
 * email address is verified.
 */
export function identityFrom(
  claims: Claims,
  clientId: string,
  now = Date.now() / 1000,
): { sub: string; email: string; name: string } | null {
  const issOk =
    claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  const audOk =
    claims.aud === clientId || (Array.isArray(claims.aud) && claims.aud.includes(clientId));
  if (!issOk || !audOk) return null;
  if (typeof claims.exp !== "number" || claims.exp < now) return null;
  if (typeof claims.sub !== "string" || typeof claims.email !== "string") return null;
  if (claims.email_verified !== true) return null;
  const name =
    typeof claims.name === "string" && claims.name.trim() ? claims.name.trim() : claims.email;
  return { sub: `google:${claims.sub}`, email: claims.email, name: name.slice(0, 80) };
}
