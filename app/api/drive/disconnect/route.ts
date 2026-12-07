/*
 * Disconnect Google Drive: revoke BriefReady's access at Google and forget the
 * refresh token. Files already saved stay in the user's Drive unless the page
 * deleted them first ("Delete all saved clients" does that, then calls this).
 */
import { NextResponse } from "next/server";
import { DRIVE_COOKIE, driveCookieOptions, openDrive, sessionFrom } from "@/lib/server/drive";
import { google } from "@/lib/server/google";
import { readCookie, sameOrigin } from "@/lib/server/request";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const session = await sessionFrom(request);
  if (!session) return new NextResponse(null, { status: 401 });

  const refresh = await openDrive(readCookie(request, DRIVE_COOKIE), session.sub);
  const g = google(request);
  let revoked = false;
  if (refresh && g) {
    try {
      await g.revokeToken(refresh);
      revoked = true;
    } catch {
      revoked = false;
    }
  }
  console.log(
    JSON.stringify({ route: "drive/disconnect", outcome: revoked ? "ok" : "local-only" }),
  );
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(DRIVE_COOKIE, "", { ...driveCookieOptions, maxAge: 0 });
  return res;
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
