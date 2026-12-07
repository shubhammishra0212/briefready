/*
 * A short-lived Google access token for BriefReady's own Drive folder, so the
 * page can read and write the user's saved clients directly with Google.
 * Same-site POST only, signed-in user only, and the encrypted refresh token
 * must belong to that user. Nothing is logged but the outcome.
 */
import { NextResponse } from "next/server";
import { DRIVE_COOKIE, driveCookieOptions, openDrive, sessionFrom } from "@/lib/server/drive";
import { google } from "@/lib/server/google";
import { readCookie, sameOrigin } from "@/lib/server/request";

export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const session = await sessionFrom(request);
  if (!session) return json({ error: "signed-out" }, 401);

  const refresh = await openDrive(readCookie(request, DRIVE_COOKIE), session.sub);
  if (!refresh) return json({ connected: false });
  const g = google(request);
  if (!g) return json({ connected: false });

  try {
    const tokens = await g.refreshAccessToken(refresh);
    console.log(JSON.stringify({ route: "drive/token", outcome: "ok" }));
    return json({
      connected: true,
      accessToken: tokens.accessToken(),
      expiresAt: tokens.accessTokenExpiresAt().getTime(),
    });
  } catch {
    // Revoked or expired at Google: forget it, so the page offers to reconnect.
    console.log(JSON.stringify({ route: "drive/token", outcome: "refresh-failed" }));
    const res = json({ connected: false });
    res.cookies.set(DRIVE_COOKIE, "", { ...driveCookieOptions, maxAge: 0 });
    return res;
  }
}

export function GET() {
  return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
}
