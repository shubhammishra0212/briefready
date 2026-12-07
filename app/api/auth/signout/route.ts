/* Sign out: a same-site POST clears the session and Drive cookies. GET does nothing. */
import { NextResponse } from "next/server";
import { DRIVE_COOKIE, driveCookieOptions } from "@/lib/server/drive";
import { siteOrigin } from "@/lib/server/google";
import { sameOrigin } from "@/lib/server/request";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export function POST(request: Request) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const res = NextResponse.redirect(`${siteOrigin(request)}/`, 303);
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  res.cookies.set(DRIVE_COOKIE, "", { ...driveCookieOptions, maxAge: 0 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
