#!/usr/bin/env node
/*
 * ui-shots.mjs — screenshots every screen at desktop and phone width, for the
 * UI judge (.claude/agents/ui-judge.md) and for reviewing changes by eye.
 *
 *   node scripts/ui-shots.mjs [baseUrl] [outDir]
 *
 * Uses the Google Chrome already installed on this Mac (playwright-core, no
 * browser download). Signed-in screens are captured by signing a session
 * cookie with AUTH_SECRET from .env.local, exactly as the app itself does;
 * without that secret they are skipped. Only synthetic example text is used.
 */
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { SignJWT } from "jose";

const base = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const out = process.argv[3] ?? "/tmp/briefready-shots";
mkdirSync(out, { recursive: true });

function envLocal(name) {
  if (process.env[name]) return process.env[name];
  if (!existsSync(".env.local")) return undefined;
  const line = readFileSync(".env.local", "utf8")
    .split("\n")
    .find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim() || undefined;
}

async function sessionCookie() {
  const secret = envLocal("AUTH_SECRET");
  if (!secret) return null;
  const token = await new SignJWT({ email: "test.user@example.com", name: "Test User" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("ui-shots-test-user")
    .setIssuer("briefready")
    .setAudience("briefready")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(secret));
  const { hostname } = new URL(base);
  return { name: "br_session", value: token, domain: hostname, path: "/", httpOnly: true };
}

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

const SCREENS = [
  { name: "landing", path: "/", full: true },
  { name: "login", path: "/login" },
  { name: "how-it-works", path: "/how-it-works", full: true },
  { name: "privacy", path: "/privacy", full: true },
  { name: "app-paste", path: "/app" },
  {
    name: "app-review",
    path: "/app",
    async act(page) {
      await page.getByRole("button", { name: "Saree shop, Hinglish" }).click();
      await page.getByRole("button", { name: "Review message" }).click();
      await page.getByText("Readiness").first().waitFor();
    },
  },
  {
    name: "app-trial-limit",
    path: "/app",
    async before(page) {
      await page.addInitScript(() => localStorage.setItem("briefready:free-reviews", "3"));
    },
    async act(page) {
      await page.getByRole("button", { name: "Logo request" }).click();
      await page.getByRole("button", { name: "Review message" }).click();
      await page.waitForTimeout(400);
    },
  },
  { name: "panel", path: "/panel", signedIn: true },
  {
    name: "panel-review",
    path: "/panel",
    signedIn: true,
    async act(page) {
      await page.getByRole("button", { name: "Logo request" }).click();
      await page.getByRole("button", { name: "Review message" }).click();
      await page.getByText("Readiness").first().waitFor();
    },
  },
  { name: "panel-account", path: "/panel/account", signedIn: true },
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const cookie = await sessionCookie();
const saved = [];
try {
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    for (const s of SCREENS) {
      if (s.signedIn && !cookie) continue;
      const context = await browser.newContext({
        viewport: size,
        ...size,
        reducedMotion: "reduce",
      });
      if (s.signedIn) await context.addCookies([cookie]);
      const page = await context.newPage();
      if (s.before) await s.before(page);
      await page.goto(base + s.path, { waitUntil: "networkidle" });
      if (s.act) await s.act(page);
      await page.waitForTimeout(300);
      const file = join(out, `${s.name}--${vp}.png`);
      await page.screenshot({ path: file, fullPage: Boolean(s.full) });
      saved.push(file);
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log(saved.join("\n"));
if (!cookie) console.log("(signed-in screens skipped: no AUTH_SECRET in .env.local)");
