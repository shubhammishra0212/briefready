# BriefReady

**Nothing assumed, everything cited.**

Paste a client's message (WhatsApp, email, DM; English or Roman-script Hinglish). BriefReady
shows the original next to a brief built only from the client's own words: what they said is
cut out of their message and cited, what they didn't say stays marked _not stated by client_,
and vague words are flagged. You get up to five questions to send back, threaded into the
client's own message.

Round 2 build for CodeCrafters India 2026 · Team Parakh (individual entry: Shubham Mishra).
This README grows with the build; docs live in [`docs/`](docs/).

## Run locally

```bash
pnpm install
cp .env.example .env.local   # optional: AI stays off without a key
pnpm dev
```

## Disclosure

Claude Code (Anthropic) is used as a coding assistant during this build.
