# BriefReady

**Nothing assumed, everything cited.**

**Live:** https://briefready-one.vercel.app · **Red Pen:** https://briefready-one.vercel.app/check

Paste a client's message (WhatsApp, email, DM; English or Roman-script Hinglish). BriefReady
shows the original next to a brief built only from the client's own words: what they said is
cut out of their message and cited, what they didn't say stays marked _not stated by client_,
and vague words are flagged. You get up to five questions to send back, threaded into the
client's own message.

Round 2 build for CodeCrafters India 2026 · Team Parakh (individual entry: Shubham Mishra).
Round 2 write-up: [`docs/ROUND2.md`](docs/ROUND2.md) and the PDF
[`docs/BriefReady-Round2-Build-Team-Parakh.pdf`](docs/BriefReady-Round2-Build-Team-Parakh.pdf).
Measured results: [`docs/results/`](docs/results/README.md).

## Try it

1. Open `/app`. Three reviews per browser need no account; after that, sign in with Google (free).
2. Paste a client's message, or tap an example, and press **Review message**.
3. Fix anything, then **Copy reply**.
4. Have a brief from ChatGPT or a colleague? Check it line by line at `/check`.

Every example message in the app and in this repo is written by us and labelled synthetic.

## How it works

The engine runs in the browser. Code reads the message (dates, counts, money, platforms,
hedges, "maybe", "only if", "same as last time"), and `engine/label.ts` is the only place
a label (Confirmed / Unclear / Missing) is set. Every Confirmed or Unclear item carries an
exact span of the original text; `engine/verify.ts` checks quotes exactly, never fuzzily.

An optional server route (`/api/extract`, Claude Haiku 5.5) can propose extra quotes. It
redacts contacts and IDs first, refuses without a working rate limit, and every proposal must
pass the same quote check. **It is switched off on the live site** (no API key); the product is
complete without it.

```
engine/
  canon.ts          normalise text, keep a per-character map back to the original
  deterministic/    rules: dates, money, counts, deliverable, features, hedges, careful reader…
  label.ts          the only place a label is set
  gates.ts          "Because you wrote…" gated rules (data/rules.json)
  provenance.ts     user edits become handwriting; gate answers open follow-ups
  redpen.ts         Red Pen: check any brief against the client's words
  render/           questions, checklist, Reply In Their Words, copy formats
  redact.ts         phones, emails, UPI, PAN/GSTIN, cards, links, before any AI call
```

## Built with

| What                               | Version         | Licence    | Used for                                                   |
| ---------------------------------- | --------------- | ---------- | ---------------------------------------------------------- |
| Next.js                            | 16.5.0          | MIT        | App Router, proxy (per-request CSP nonce)                  |
| React                              | 19.3.1          | MIT        | UI                                                         |
| TypeScript                         | 5.9.3           | Apache-2.0 | Strict types everywhere                                    |
| Tailwind CSS                       | 4.3.5           | MIT        | Styling                                                    |
| Radix UI                           | 1.8.1           | MIT        | Tabs, popovers, accessible primitives                      |
| lucide-react                       | 1.87.0          | ISC        | Icons                                                      |
| chrono-node                        | 2.10.3          | MIT        | Date parsing                                               |
| zod                                | 4.6.7           | MIT        | Request and response schemas                               |
| Motion                             | 15.0.1          | MIT        | Home page animation                                        |
| arctic                             | 3.7.0           | MIT        | Google sign-in (OAuth)                                     |
| jose                               | 6.2.19          | MIT        | Signed session cookie (no database)                        |
| @anthropic-ai/sdk                  | 1.17.0          | Apache-2.0 | Optional AI route, Claude Haiku 5.5 (off on the live site) |
| @upstash/ratelimit, @upstash/redis | 2.2.4, 1.41.1   | MIT        | Rate limit for the AI route (fails closed when absent)     |
| Vitest                             | 5.1.2           | MIT        | Unit tests                                                 |
| playwright-core                    | 1.65.2          | Apache-2.0 | Screenshot script                                          |
| ESLint, Prettier                   | 10.16.0, 3.10.2 | MIT        | Lint and format                                            |

**Services:** Vercel (hosting), Google sign-in and Google Drive (optional saved clients, in the
user's own Drive), Anthropic API (optional, off), GitHub Actions (CI).
**Datasets:** none external. Test sets are our own synthetic messages, labelled as such.

## Security and privacy

No database. Nothing pasted is stored or logged on a server, and pasted text never goes in a
URL. CSP with a per-request nonce, HSTS, `frame-ancestors 'none'`. Secrets live only in server
environment variables. CI scans the full git history with gitleaks on every push. See
[`SECURITY.md`](SECURITY.md).

## Run locally

```bash
pnpm install
cp .env.example .env.local   # optional: AI stays off without a key
pnpm dev
pnpm test                    # 218 unit tests
```

## Contribution and disclosure

Built by Shubham Mishra (Team Parakh, individual entry): product, design, engine, tests,
deployment. Claude Code (Anthropic) was used as a coding assistant during the build.
