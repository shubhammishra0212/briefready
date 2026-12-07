/*
 * Google sends the user back here. Check the state, swap the code for tokens
 * (with the PKCE verifier), read the verified identity and set the session
 * cookie. Nothing is written anywhere else. Errors never echo Google's text.
 */
import { decodeIdToken } from "arctic";
import { NextResponse } from "next/server";
import {
  DRIVE_COOKIE,
  DRIVE_SCOPE,
  driveCookieOptions,
  safeDriveNext,
  sealDrive,
  sessionFrom,
} from "@/lib/server/drive";
import {
  google,
  identityFrom,
  OAUTH_COOKIES,
  oauthCookieOptions,
  siteOrigin,
} from "@/lib/server/google";
import { readCookie } from "@/lib/server/request";
import { safeNext, SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = siteOrigin(request);
  const url = new URL(request.url);
  const fail = (why: "cancelled" | "failed" | "setup") => {
    const res = NextResponse.redirect(`${origin}/login?error=${why}`, 303);
    for (const c of Object.values(OAUTH_COOKIES))
      res.cookies.set(c, "", { ...oauthCookieOptions, maxAge: 0 });
    return res;
  };

  const g = google(request);
  if (!g) return fail("setup");
  if (url.searchParams.get("error")) {
    if (readCookie(request, OAUTH_COOKIES.purpose) === "drive") {
      // Said no to Drive: back where they were, still signed in.
      const next = safeDriveNext(readCookie(request, OAUTH_COOKIES.next));
      const res = NextResponse.redirect(`${origin}${next}?drive=cancelled`, 303);
      for (const c of Object.values(OAUTH_COOKIES))
        res.cookies.set(c, "", { ...oauthCookieOptions, maxAge: 0 });
      return res;
    }
    return fail("cancelled");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = readCookie(request, OAUTH_COOKIES.state);
  const verifier = readCookie(request, OAUTH_COOKIES.verifier);
  if (!code || !state || !savedState || !verifier || state !== savedState) return fail("failed");

  if (readCookie(request, OAUTH_COOKIES.purpose) === "drive")
    return connectDrive(request, code, verifier);

  let identity: ReturnType<typeof identityFrom> = null;
  try {
    const tokens = await g.validateAuthorizationCode(code, verifier);
    identity = identityFrom(decodeIdToken(tokens.idToken()), process.env.GOOGLE_CLIENT_ID!);
  } catch {
    identity = null;
  }
  console.log(JSON.stringify({ route: "auth/callback", outcome: identity ? "ok" : "failed" }));
  if (!identity) return fail("failed");

  const next = safeNext(readCookie(request, OAUTH_COOKIES.next));
  const res = NextResponse.redirect(`${origin}${next}`, 303);
  res.cookies.set(SESSION_COOKIE, await signSession(identity), sessionCookieOptions);
  for (const c of Object.values(OAUTH_COOKIES))
    res.cookies.set(c, "", { ...oauthCookieOptions, maxAge: 0 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/**
 * The user came back from granting Drive access. They must still be signed in
 * as the same Google account, and Google must have granted the Drive scope
 * with a refresh token; then the token is sealed into the Drive cookie.
 */
async function connectDrive(request: Request, code: string, verifier: string) {
  const origin = siteOrigin(request);
  const next = safeDriveNext(readCookie(request, OAUTH_COOKIES.next));
  const back = (outcome: "connected" | "failed") => {
    const res = NextResponse.redirect(`${origin}${next}?drive=${outcome}`, 303);
    for (const c of Object.values(OAUTH_COOKIES))
      res.cookies.set(c, "", { ...oauthCookieOptions, maxAge: 0 });
    res.headers.set("Cache-Control", "no-store");
    return res;
  };
  const session = await sessionFrom(request);
  const g = google(request);
  if (!session || !g) return back("failed");

  let refresh: string | null = null;
  try {
    const tokens = await g.validateAuthorizationCode(code, verifier);
    const who = identityFrom(decodeIdToken(tokens.idToken()), process.env.GOOGLE_CLIENT_ID!);
    const granted = tokens.scopes().includes(DRIVE_SCOPE);
    if (who?.sub === session.sub && granted && tokens.hasRefreshToken())
      refresh = tokens.refreshToken();
  } catch {
    refresh = null;
  }
  console.log(
    JSON.stringify({
      route: "auth/callback",
      purpose: "drive",
      outcome: refresh ? "ok" : "failed",
    }),
  );
  if (!refresh) return back("failed");
  const res = back("connected");
  res.cookies.set(DRIVE_COOKIE, await sealDrive(session.sub, refresh), driveCookieOptions);
  return res;
}
