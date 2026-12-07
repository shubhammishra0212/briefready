/* Start Google sign-in: set short-lived state + PKCE cookies, then go to Google. */
import { generateCodeVerifier, generateState } from "arctic";
import { NextResponse } from "next/server";
import { google, OAUTH_COOKIES, oauthCookieOptions, siteOrigin } from "@/lib/server/google";
import { safeNext } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const origin = siteOrigin(request);
  const g = google(request);
  if (!g) return NextResponse.redirect(`${origin}/login?error=setup`, 303);

  const state = generateState();
  const verifier = generateCodeVerifier();
  const url = g.createAuthorizationURL(state, verifier, ["openid", "email", "profile"]);
  url.searchParams.set("prompt", "select_account");

  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const res = NextResponse.redirect(url, 303);
  res.cookies.set(OAUTH_COOKIES.state, state, oauthCookieOptions);
  res.cookies.set(OAUTH_COOKIES.verifier, verifier, oauthCookieOptions);
  res.cookies.set(OAUTH_COOKIES.next, next, oauthCookieOptions);
  // A plain sign-in, even if an abandoned "connect Drive" left its marker behind.
  res.cookies.set(OAUTH_COOKIES.purpose, "signin", oauthCookieOptions);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
