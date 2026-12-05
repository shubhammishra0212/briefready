# Security

BriefReady keeps no accounts and no database, so there is no stored user data to breach.
Pasted text is processed in the browser. If the optional AI step is on, a copy with phone
numbers, emails, links and ID-like numbers removed is sent to one server route, which
forwards it to the AI provider and returns the result. Nothing is stored or logged.

## Reporting a problem

Please open a private report through GitHub's **Security → Report a vulnerability** on
this repository. Do not open a public issue for security problems.

## What is in place

- Content-Security-Policy with a per-request nonce, HSTS, nosniff, no-referrer,
  Permissions-Policy, COOP/CORP, frame-ancestors 'none'.
- One server route (`/api/extract`): POST only, JSON only, size limits, same-origin check,
  schema validation, per-IP and global rate limits, timeout, generic error codes.
- Secrets only in environment variables; a pre-commit secret scan and gitleaks in CI.
- Pinned lockfile, `pnpm audit` in CI, Dependabot.
