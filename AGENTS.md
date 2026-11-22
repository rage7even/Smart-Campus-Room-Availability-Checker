# AGENTS.md — Smart Campus Room Availability Checker

## Project and architecture

This React, TypeScript, Vite, and Tailwind single-page app checks availability for Science 110. It uses a fictional 09:00 clock and two in-memory bookings, 10:00–11:00 and 13:00–14:30. The app creates no reservations and has no backend or persistence.

- `index.html` loads `src/main.tsx`, which mounts `src/App.tsx`. The UI parses input, displays the confirmed result, and offers a mock explanation.
- `src/availability.ts` holds the fixtures, time parser, and `checkAvailability(start, end, blocked = BLOCKED)`. The default room state is unblocked. The optional flag is exercised by active tests.
- `src/availability.rules.ts` evaluates the availability rules. `src/explainAvailability.ts` creates and validates a deterministic local explanation. The availability decision is authoritative. The explanation uses no external AI service.
- Historical files include `src/availability.baseline.ts`, `src/availability.bug-a.ts`, `src/availability.bug-b.ts`, `src/availability.bug-b-clean.ts`, and `.bolt/checkpoint-practice-11/`. Preserve them. The local `smart-campus-room-availability-v2.zip` export is outside the active project.

## Commands

Run these from the repository root.

| Purpose | Command |
| --- | --- |
| Install locked dependencies | `npm ci` |
| Start development server | `npm run dev` |
| Run tests once | `npm test` |
| Watch tests | `npm run test:watch` |
| Lint | `npm run lint` |
| Type-check the app | `npm exec --no -- tsc --noEmit -p tsconfig.app.json` |
| Type-check Vite configuration | `npm exec --no -- tsc --noEmit -p tsconfig.node.json` |
| Build | `npm run build` |
| Preview the local build | `npm run preview` |

## Coding and testing

- Follow the surrounding TypeScript and React conventions. Use whole minutes internally, reuse existing helpers, and keep availability evaluation pure and deterministic. Preserve the two-argument checker API and existing messages unless an approved change requires otherwise.
- Vitest runs `src/availability.test.ts`, `src/availability.blocked.test.ts`, and `src/explainAvailability.test.ts` in Node. Use fictional fixtures and add focused regression assertions for approved behavior changes. Verify responsive layout, live announcements, and explanation timing in the browser when the change affects those behaviors.
- Before calling code changes complete, run the relevant tests, lint, both type checks, and the build. Review the diff and run `git diff --check`. Report the commands and outcomes, including failures and blocked checks. The [Task #01 evidence](evidence/task01/baseline-checks.md) records the historical baseline.

## Acceptance criteria

1. Reject malformed times, invalid numeric minutes, an end at or before the start, and starts at or before 09:00. Show the applicable reason.
2. Accept an otherwise valid 120-minute request. Reject a 121-minute request with a duration reason.
3. Reject an otherwise valid request with a blocked-room reason when `blocked` is true. Accept the same slot when it is unblocked.
4. Reject overlaps using `start < booking.end && end > booking.start`. Allow touching endpoints and preserve the booking array and its entries.
5. Show the same confirmed status, reason, and interval on desktop and mobile in a live status region. An optional explanation must match the displayed result. If it fails, show the fallback and retain the confirmed result.

## Agent operating boundaries

- Start with read-only investigation. Support findings with file and line references and, when feasible, a reproducible check. Label what was executed, inferred, or left unverified.
- Make only the smallest changes within the scope a human approved. Obtain approval before expanding scope. Review the final diff before committing and require human review before merging. Unreviewed changes must not be committed or merged.
- Use fictional data only. Do not access, use, print, store, or commit secrets, credentials, or real personal data. Redact evidence and keep `node_modules/`, generated build output, and archive exports out of commits.
- Do not run destructive commands, rewrite Git history, push, or deploy to production. Do not add, remove, or upgrade dependencies, regenerate the lockfile, or run `npm audit fix` without explicit human approval. Use `npm ci` for authorized installs from the existing lockfile.
