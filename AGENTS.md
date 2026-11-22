# AGENTS.md — Practice #09

Smart Campus Room Availability Checker. A single-page availability checker for
one campus room. It does **not** reserve or book anything — it only reports
whether a requested time window is free given a set of fictional bookings and a
fixed fictional clock.

## Application overview

- **Room:** `Science 110` (single, hard-coded room).
- **Current time:** fixed at `09:00` (`NOW = 540` minutes). This is a fictional
  clock, not the real wall clock, so test results are deterministic.
- **Existing bookings:** fictional, hard-coded fixtures inside the module:
  - `10:00 – 11:00` (`600 – 660`)
  - `13:00 – 14:30` (`780 – 870`)
- **What it does:** given a start and end time (in minutes-of-day), report
  `available: true/false` with a human-readable `reason`.
- **What it does NOT do:** create, edit, or delete bookings; persist anything;
  talk to a backend. All data is in-memory and resets on reload.

## Paths and commands

| Purpose | Path / Command |
| --- | --- |
| UI (React + Tailwind, single page) | `src/App.tsx` |
| Availability rules, types, and booking fixtures | `src/availability.ts` |
| Core availability tests | `src/availability.test.ts` |
| Blocked-room tests (AC3, current observable state) | `src/availability.blocked.test.ts` |
| Run the test suite | `npm test` (runs `vitest run`) |

### Historical variants (do not edit or delete)

These are preserved for history and must remain untouched:

- `src/availability.baseline.ts` — the clean production baseline (identical to
  `src/availability.ts`).
- `src/availability.bug-a.ts` — Bug A: overlap test uses `<= / >=` instead of
  `< / >`, which wrongly rejects touching endpoints.
- `src/availability.bug-b.ts` — Bug B: overlap branch `push`es into
  `EXISTING_BOOKINGS`, mutating the fixtures.
- `src/availability.bug-b-clean.ts` — Bug B with the mutation removed (the fix
  path for Bug B).

## Actual test counts

Running `npm test` (`vitest run`) currently produces:

```
Test Files  2 passed (2)
Tests       25 passed | 1 skipped (26)
```

Per file:

- `src/availability.test.ts` — 21 tests, all passing.
- `src/availability.blocked.test.ts` — 5 tests (1 `it.skip`, 4 passing).

The single skipped test is the "rejects when blocked" case. It is skipped
honestly because the blocked branch is unreachable while `BLOCKED` is a
module-level `const` read by closure (see the refactor below).

## Acceptance criteria

- **AC1 — Reject past requests and reversed intervals.** Reject any request
  whose start is at or before `NOW` (the fixed `09:00` clock), and any interval
  where `start >= end`.
- **AC2 — Reject durations longer than 120 minutes.** `end - start` must be
  `<= MAX_DURATION` (120). Exactly 120 minutes is allowed; 121 is rejected.
- **AC3 — Reject requests for a blocked room.** When the room is blocked, an
  otherwise-valid request must be rejected with a "blocked" message. In the
  current baseline `BLOCKED = false`, so this branch is dormant; the suite
  documents the observable state and skips the active-blocked assertion.
- **AC4 — Reject overlaps, allow touching endpoints.** Two intervals overlap
  iff `start < booking.end && end > booking.start`. Intervals that only touch at
  an endpoint (one ends exactly where another starts) must be allowed.
- **AC5 — Preserve booking fixtures without mutation.** `checkAvailability`
  must never modify `EXISTING_BOOKINGS` or the `Booking` objects inside it.
- **AC6 — Keep clear feedback on desktop and mobile.** The result panel uses an
  `aria-live` status region, colored success/error states, and a responsive
  layout; the same message text is shown on all viewport sizes.

## Required: one focused refactor

**Goal:** make the blocked-room branch (AC3) testable without changing any
existing behavior, results, messages, UI, or assertions.

**Problem:** `checkAvailability` reads the module-level `const BLOCKED` via
closure. No external test can flip that value, so the AC3 rejection branch is
unreachable and is recorded as `it.skip`. This is the one gap left in the suite.

**Refactor (one change, narrowly scoped):** inject `BLOCKED` as an optional
third parameter to `checkAvailability`, defaulting to the module constant:

```ts
export function checkAvailability(
  start: number,
  end: number,
  blocked: boolean = BLOCKED,
): CheckResult {
  // ...all existing logic unchanged, but the `if (BLOCKED)` check
  // references the `blocked` parameter instead of the module constant.
}
```

Why this is safe and within the rules:

- **Preserves `checkAvailability(start, end)`:** every existing 2-argument call
  (`src/App.tsx` and both test files) keeps working identically — the default
  binds to `BLOCKED`, which is still `false`.
- **Preserves existing results and messages:** the only edit inside the body is
  `if (BLOCKED)` → `if (blocked)`. No reason strings, no return values, and no
  ordering of checks change.
- **Preserves UI behavior:** `src/App.tsx` is not edited; it still calls
  `checkAvailability(start, end)`.
- **Preserves the historical baseline and bug variants:** none of
  `availability.baseline.ts`, `availability.bug-a.ts`, `availability.bug-b.ts`,
  or `availability.bug-b-clean.ts` are touched.
- **Preserves existing assertions:** all 25 passing tests and the 1 skipped test
  are left as-is. The skipped AC3 test can then be un-skipped and made to pass
  by calling `checkAvailability(900, 960, true)`.

### Planned files (shown before editing code)

Only one source file changes for the refactor itself:

1. `src/availability.ts` — add the optional `blocked` parameter (default
   `BLOCKED`) and reference it in the blocked check. No other edits.

Optional follow-up (only if the refactor is approved), still a single file:

2. `src/availability.blocked.test.ts` — un-skip the `it.skip` AC3 case and
   assert `available: false` with a `/blocked/i` reason by passing
   `blocked = true`. Existing tests in this file are not modified.

No other files are touched. Dependencies in `package.json` are unchanged.

## Non-goals

- Do not add new features (booking creation, editing, persistence, auth, extra
  rooms, real-time clock).
- Do not add, remove, or upgrade dependencies.
- Do not edit the UI or change any user-facing message text.
- Do not edit the historical baseline or bug variant files.
- Do not change the public two-argument call shape of `checkAvailability`.
