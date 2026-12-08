# Improvement results, 8 December 2026

Every set here is **synthetic**: written for testing, not taken from real clients.
"Mine" = written by us while building. "Independent" = written and labelled by a
separate agent that was never shown the rules or code, committed (f8cfe4f) before
any run. Only the independent numbers say how the rules do on messages nobody
tuned on. No set is recorded AI output; Red Pen still needs recorded ChatGPT briefs.

Run: `pnpm exec vitest run tests/unit/improvement-eval.test.ts --silent=false`

| Improvement | Metric | Before (7fbffed) | After | Set |
|---|---|---|---|---|
| 2. Careful reader | careful phrases shown as Confirmed (target 0) | 17 of 33 | **6 of 33** | independent, unseen |
| | statuses read right (asked, maybe, only if, not wanted, earlier chat) | 1 of 33 | **18 of 33** | independent, unseen |
| | main request wrongly downgraded | 1 of 20 | 1 of 20 | independent |
| | careful phrases shown as Confirmed | 9 of 23 | 5 of 23 at freeze, 0 after round 2 | my fresh set |
| 1. Because you wrote… | implied decisions raised | 2 of 31 | **25 of 31** | independent, unseen |
| | false fires | 3 over 20 requests | **5 over 20** | independent |
| 3. Red Pen | unsupported lines caught | 0 (no checker) | **13 of 16** | independent, unseen |
| | supported lines wrongly struck | — | **5 of 23** unseen, 4 of 23 after one bug fix | independent |
| | lines left Unchecked | — | 9 of 47 | independent |

Details, misses and every change made after a run: the other files in this folder.
