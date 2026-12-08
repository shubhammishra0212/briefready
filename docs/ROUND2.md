# BriefReady · Round 2 · The Build

Team Parakh · Shubham Mishra (individual entry) · 9 December 2026

- Live product: https://briefready-one.vercel.app (Red Pen at `/check`)
- Source: https://github.com/shubhammishra0212/briefready
- PDF: [`BriefReady-Round2-Build-Team-Parakh.pdf`](BriefReady-Round2-Build-Team-Parakh.pdf)

## Features finished and working in the live link

- Paste screen with examples; English and Roman-script Hinglish
- Review: original and brief side by side; every fact is a clipping cut from the client's words
- Confirmed / Unclear / Missing, set only by code, each with an icon, a word and "Why?"
- Vague words flagged in the original and turned into questions
- Dates, counts, money (₹, k, lakh) and platforms read by code
- Project type shown with its evidence (website, logo, video)
- Up to 5 ranked questions; edit, reorder, or "Ask later"
- Checklist built from Confirmed items only
- Reply In Their Words (questions threaded into the client's own message, with a check that their text is unchanged), plus WhatsApp, Markdown, plain text and checklist formats
- Edit anything; your text appears in handwriting; every change can be undone
- Careful reader: asked, maybe, only if, not wanted, earlier chat are never Confirmed
- "Because you wrote…": 20 gated Yes/No rules; Yes opens the follow-ups, No moves them to "Not included", with "Ask again"
- "Not included unless confirmed" list in the brief and in every copy
- Red Pen at `/check`: any brief checked line by line, with a corrections list
- Google sign-in with no database; 3 free reviews per browser first
- Saved clients in the user's own Google Drive; add a client's reply to the same brief
- Phone layout (checked at 375 px) and desktop
- Security headers with a per-request CSP nonce; CI with secret scan, lint, types, 218 tests, build, audit

## Three improvements named in Round 1: before → after

All sets are **synthetic**. The independent set was written and labelled by a separate agent
that never saw the rules, and committed before the first run. "Before" is the build at commit
`7fbffed`. Full tables, misses and post-run fixes: [`results/`](results/README.md).

| Improvement           | Metric                                             | Before     | After                     |
| --------------------- | -------------------------------------------------- | ---------- | ------------------------- |
| 1. Because you wrote… | implied decisions raised                           | 2 of 31    | 25 of 31                  |
|                       | questions that should not have fired (20 messages) | 3          | 5                         |
| 2. Careful reader     | careful phrases shown as Confirmed (target 0)      | 17 of 33   | 6 of 33                   |
|                       | statuses read right                                | 1 of 33    | 18 of 33                  |
|                       | main request wrongly downgraded                    | 1 of 20    | 1 of 20                   |
| 3. Red Pen            | made-up lines caught                               | no checker | 13 of 16                  |
|                       | correct lines wrongly struck                       | —          | 5 of 23 (4 after one fix) |
|                       | lines left unchecked, shown openly                 | —          | 9 of 47                   |

## What changed from the proposal, and why

**Added**

- Saved clients in the user's own Google Drive, and "Add their reply" to the same brief: freelancers juggle many clients. Still no database.
- Google sign-in, after 3 free reviews per browser.
- A "Not included unless confirmed" list that closes every brief.

**Changed**

- AI assist is built but switched off on the live site: there is no API key yet. Rules-only is the complete product, as the plan required.
- Red Pen is pure code, with no AI, so every strike can be explained.
- The look moved from Round 1's white and cobalt to a calm ivory, built from the same four marks.
- Test data is synthetic and labelled, because no real client requests were collected. An independent agent-written set replaced the human second labeller.

**Removed**

- The "AI off" badge in the header (noise when AI isn't set up).
- The step rail on the paste screen, leaving one clear action.
- Four of the five home-page design candidates (left unlinked at `/v`).

## Round 1 plan vs built

| Round 1 promise                                             | Status       | Note                                                                |
| ----------------------------------------------------------- | ------------ | ------------------------------------------------------------------- |
| Original side by side; Confirmed / Unclear / Missing, cited | Built        | Labels set only by code                                             |
| Brief, checklist, 5 prioritised questions, copy 5 ways      | Built        | Reply In Their Words is the default                                 |
| Three named improvements, each measured                     | Built        | Independent synthetic set                                           |
| Works with AI switched off                                  | Built        | The live site runs rules-only                                       |
| Optional AI proposes; fake quotes blocked                   | Built, off   | Route, redaction and quote gate tested; no API key on the live site |
| Website, logo and video packs                               | Built        | 20 gated rules                                                      |
| Survey, interviews, 20–30 real requests                     | Not done     | Counts stay blank; synthetic sets, labelled                         |
| Second labeller for the held-out set                        | Changed      | Independent agent-written set                                       |
| Tool test: ChatGPT vs BriefPilot vs Brief Check             | Not done     | Moved to Round 3 with recorded briefs                               |
| Under 8 s to a result; keyboard + axe pass                  | Not measured | Still to do                                                         |

## What does not work yet

- AI assist is switched off on the live site (no API key); every review is rules-only.
- The careful reader still shows 6 of 33 careful phrases as Confirmed on the independent set.
- "Because you wrote" misses 6 of 31 implied decisions and asks 5 questions it shouldn't over 20 messages.
- Red Pen wrongly strikes 4–5 of 23 correct lines; its test briefs are synthetic, not recorded ChatGPT output.
- English and Roman-script Hinglish only; Devanagari isn't read.
- Three project types (website, logo, video); other jobs get the core questions only.
- After 3 free reviews, a browser needs Google sign-in to continue.
- No real user tests or real client requests yet.
- No full keyboard or axe accessibility audit yet.

## Three improvements for Round 3

1. **Scope-change check.** When the client writes again after the brief is agreed, BriefReady lists every added, changed or dropped request, with the old and new quote side by side, and drafts a reply naming what's extra.
2. **WhatsApp chat and screenshot import.** Import an exported WhatsApp chat or screenshots. BriefReady works out who said what, so only the client's lines count, and uses message dates to turn "by Friday" into a real date. Text recognition runs in the browser.
3. **Cited scope document.** Turn the reviewed brief into a client-ready scope and quote: every line cited, the freelancer's own terms marked as theirs, a "Not included" list, exported as a PDF.
