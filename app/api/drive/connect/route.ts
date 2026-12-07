/*
 * Ask Google for access to BriefReady's own hidden folder in the user's Drive.
 * Signed-in users only. Offline access (a refresh token) so the user isn't
 * asked again every hour; prompt=consent so Google always sends one.
 */
import { generateCodeVerifier, generateState } from "arctic";
import { NextResponse } from "next/server";
import { DRIVE_SCOPE, safeDriveNext, sessionFrom } from "@/lib/server/drive";
import { google, OAUTH_COOKIES, oauthCookieOptions, siteOrigin } from "@/lib/server/google";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = siteOrigin(request);
  const session = await sessionFrom(request);
  if (!session) return NextResponse.redirect(`${origin}/login`, 303);
  const g = google(request);
  if (!g) return NextResponse.redirect(`${origin}/panel/clients?drive=setup`, 303);

  const state = generateState();
  const verifier = generateCodeVerifier();
  const url = g.createAuthorizationURL(state, verifier, ["openid", "email", DRIVE_SCOPE]);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("include_granted_scopes", "true");
  url.searchParams.set("login_hint", session.email);

  const next = safeDriveNext(new URL(request.url).searchParams.get("next"));
  const res = NextResponse.redirect(url, 303);
  res.cookies.set(OAUTH_COOKIES.state, state, oauthCookieOptions);
  res.cookies.set(OAUTH_COOKIES.verifier, verifier, oauthCookieOptions);
  res.cookies.set(OAUTH_COOKIES.next, next, oauthCookieOptions);
  res.cookies.set(OAUTH_COOKIES.purpose, "drive", oauthCookieOptions);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
