/*
 * Google sends the user back here. Check the state, swap the code for tokens
 * (with the PKCE verifier), read the verified identity and set the session
 * cookie. Nothing is written anywhere else. Errors never echo Google's text.
 */
import { decodeIdToken } from "arctic";
import { NextResponse } from "next/server";
import {
  google,
  identityFrom,
  OAUTH_COOKIES,
  oauthCookieOptions,
  siteOrigin,
} from "@/lib/server/google";
import { safeNext, SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/server/session";

export const dynamic = "force-dynamic";

function readCookie(request: Request, name: string): string | undefined {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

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
  if (url.searchParams.get("error")) return fail("cancelled");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = readCookie(request, OAUTH_COOKIES.state);
  const verifier = readCookie(request, OAUTH_COOKIES.verifier);
  if (!code || !state || !savedState || !verifier || state !== savedState) return fail("failed");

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
