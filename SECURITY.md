# Security

BriefReady keeps no accounts and no database, so there is no stored user data to breach.
Pasted text is processed in the browser. If the optional AI step is on, a copy with phone
numbers, emails, links, social handles and ID, card or account numbers removed is sent to one server route, which
forwards it to the AI provider and returns the result. Nothing is stored or logged.

## Reporting a problem

Please open a private report through GitHub's **Security → Report a vulnerability** on
this repository. Do not open a public issue for security problems.

## What is in place

- Content-Security-Policy with a per-request nonce, HSTS, nosniff, no-referrer,
  Permissions-Policy, COOP/CORP, frame-ancestors 'none'.
- One AI route (`/api/extract`): POST only, exactly `application/json`, body read no
  further than 32 KB, same-origin check, strict schema, rate limits per network (IPv4
  address or IPv6 /64) and for the whole site, one model call per request, timeout,
  generic error codes. It fails closed when the rate limiter or the visitor's IP is missing.
- The AI only points at the client's words. Code checks every quote against the message
  and decides every label; a quote that is hedged, negated, deferred, asked as a question,
  or lacks the amount/date/number its item needs stays Unclear.
- Google sign-in: authorization code with PKCE and state, `next` limited to our own pages,
  a signed HttpOnly session cookie (HS256, issuer and audience pinned), sign-out by
  same-origin POST only.
- Secrets only in environment variables; a pre-commit secret scan and gitleaks (checksum
  verified) in CI.
- Pinned lockfile, `pnpm audit` in CI, CI actions pinned by commit, Dependabot.

## Security pass, 7 December 2026

We attacked a local production build with scripted requests and a real browser, and had
the code reviewed separately. Each fixed problem has a test in `tests/unit/`
(`attacks.test.ts`, `ai-labels.test.ts`, `redact.test.ts`, `ratelimit.test.ts`).

Fixed:

- A body sent without Content-Length was read to the end before its size was checked.
- `application/jsonx` passed the JSON check; a forged `X-Forwarded-Host` passed the
  origin check (only from scripts, not browsers).
- A malformed cookie crashed the sign-in callback (500); an empty `AUTH_URL` broke
  sign-in redirects.
- AI quotes such as "Budget not decided" could be marked Confirmed.
- Card and account numbers, some phone formats, lowercase PAN, bare domains and @handles
  were not removed before the AI step.
- Each IPv6 address had its own rate-limit quota; a bad AI answer was retried, costing
  two model calls for one rate-limit unit.

Tried and refused, before and after: cross-site and Origin-less calls, `text/plain`
form posts, oversized and deeply nested JSON, extra fields and `__proto__`, every other
HTTP method, open redirects through `next=`, Host-header tricks, forged sessions
(`alg: none`, wrong key, edited payload, expired, wrong issuer, HS512), cross-site
sign-out, HTML and `javascript:` payloads pasted into the app or put in URLs, requests
for `.env`, `.git` and source maps, and 8,000-character inputs built to slow the
engine's regexes (the slowest took about 0.2 s).

Known limits:

- Sessions are stateless: signing out deletes the cookie in that browser, but a stolen
  cookie stays valid until it expires (30 days). Rotating `AUTH_SECRET` signs everyone out.
- The visitor's IP comes from `x-real-ip` / `x-forwarded-for`, which Vercel sets. Behind
  another proxy, that proxy must overwrite them.
- Many networks together can still use up the site's daily AI cap; when that happens the
  app keeps working on rules only.
- The 3 free reviews are counted in the browser and are easy to reset; the server's rate
  limits are what protect the AI step.
