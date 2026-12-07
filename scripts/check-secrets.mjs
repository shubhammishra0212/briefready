#!/usr/bin/env node
/*
 * Secret scanner used as the git pre-commit hook (staged files) and in CI (--all).
 * CI also runs gitleaks over the full history; this is the fast local guard.
 * It prints the file and line, never the matched value.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, statSync } from "node:fs";

const PATTERNS = [
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI-style key", /\bsk-(?:proj-)?[A-Za-z0-9]{32,}/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Vercel token", /\bvercel_[A-Za-z0-9]{20,}/i],
  ["Google OAuth client secret", /\bGOCSPX-[A-Za-z0-9_-]{20,}/],
  ["JSON web token", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  [
    "Secret assigned in env style",
    /^\s*(?:ANTHROPIC_API_KEY|UPSTASH_REDIS_REST_TOKEN|AUTH_SECRET|GOOGLE_CLIENT_SECRET|VERCEL_OIDC_TOKEN)\s*=\s*["']?[A-Za-z0-9_\-+/=.]{12,}/m,
  ],
];

const SKIP = [
  /^pnpm-lock\.yaml$/,
  /\.(png|jpe?g|gif|ico|woff2?|ttf|pdf)$/i,
  /^scripts\/check-secrets\.mjs$/,
];

function files() {
  const all = process.argv.includes("--all");
  const args = all ? ["ls-files"] : ["diff", "--cached", "--name-only", "--diff-filter=ACMR"];
  return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
}

let hits = 0;
for (const file of files()) {
  if (SKIP.some((re) => re.test(file)) || !existsSync(file) || statSync(file).size > 2_000_000)
    continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const [name, re] of PATTERNS) {
      if (re.test(line)) {
        console.error(`✗ ${name} in ${file}:${i + 1}`);
        hits++;
      }
    }
  });
}

if (hits > 0) {
  console.error(`\nBlocked: ${hits} possible secret(s). Move them to .env.local (gitignored).`);
  process.exit(1);
}
console.log("✓ No secrets found");
