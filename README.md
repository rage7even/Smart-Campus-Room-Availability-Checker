# Smart Campus Room Availability Checker

This single-page classroom app checks whether **Science 110** is free for a requested time window. Enter a start and end time and select **Check Availability** to see an available or unavailable result and its reason. **Explain Availability** adds an optional, simulated explanation. The app uses fictional data in memory. It creates no reservations and has no backend, account system, or persistent storage.

## Setup

The final verification used **Node.js 24.13.1** and **npm 11.8.0**. Use those versions to reproduce the recorded setup. Installation needs access to the npm registry or a cache containing the locked packages.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Install from the checked-in [lockfile](package-lock.json).

## Commands

| Purpose | Command |
| --- | --- |
| Start the local development server | `npm run dev` |
| Run the automated tests | `npm test` |
| Run tests in watch mode | `npm run test:watch` |
| Lint | `npm run lint` |
| Type-check the app | `npm exec --no -- tsc --noEmit -p tsconfig.app.json` |
| Type-check the Vite configuration | `npm exec --no -- tsc --noEmit -p tsconfig.node.json` |
| Build for production | `npm run build` |
| Preview the local build | `npm run preview` |

The build runs TypeScript before bundling into `dist/`.

## Stack and architecture

React 18 and TypeScript power the app. Vite 6 handles local development and builds, Tailwind CSS and PostCSS handle styling, and Lucide React supplies icons. Vitest 4 runs the unit tests in Node. ESLint checks the source.

| Path | Responsibility |
| --- | --- |
| [index.html](index.html), [src/main.tsx](src/main.tsx) | HTML entry and React mounting point |
| [src/App.tsx](src/App.tsx), [src/index.css](src/index.css) | Time inputs, room fixtures, confirmed result, explanation panel, and styles |
| [src/availability.ts](src/availability.ts) | Time parsing, fictional fixtures, and public `checkAvailability(start, end, blocked?)` wrapper |
| [src/availability.rules.ts](src/availability.rules.ts) | Deterministic availability rules and typed `reasonCode` |
| [src/explainAvailability.ts](src/explainAvailability.ts) | Structured explanation input, local templates, validation, and fallback |
| [vite.config.ts](vite.config.ts) | React plugin, `@` alias, and Node test configuration |

The historical availability variants and Bolt checkpoint are preserved for reference. [Repository map](evidence/task01/repository-map.md)

## Fictional data and acceptance criteria

The clock is fixed at **09:00**. Science 110 has fictional bookings from **10:00–11:00** and **13:00–14:30**. The default room state is unblocked. The latest supported end time is **23:59**. An end time of **24:00** is rejected.

| ID | Expected behavior |
| --- | --- |
| AC1 | Reject malformed times, invalid minute values, starts at or before 09:00, and windows whose end is at or before their start. Show the applicable reason. |
| AC2 | Accept an otherwise valid 120-minute window and reject a 121-minute window. |
| AC3 | Reject an otherwise valid window with a blocked-room reason when the blocked flag is enabled. |
| AC4 | Reject overlaps, allow touching booking endpoints, and preserve the booking fixtures. |
| AC5 | Show the confirmed status, reason, and requested interval on desktop and mobile through a live status region. Any optional explanation must match the displayed result or show the fallback. |

[Acceptance criteria and coverage](evidence/task01/acceptance-criteria.md) · [Midnight policy verification](evidence/task07/part-a.md#r02--implemented)

## Mock explanation and release status

The explanation uses local, deterministic templates without an external AI API. The confirmed availability result is authoritative. The output validator can accept text with incorrect room, time, or reason details, although the tested built-in template returned the correct details. A pending explanation after resubmission remains an unverified timing risk. Two adapter-failure tests miss the failure branches named in their descriptions. Desktop and mobile rendering, keyboard use, and live announcements still need browser and accessibility evidence. [Risk review](evidence/task04/risk-review.md)

**Release decision: CONDITIONAL for a supervised classroom demonstration.** Task #07 recorded **82 passing Node tests**, successful lint, both TypeScript checks, and a successful production build. The full and production-only npm audits reported zero findings on **November 22, 2026**. The demo still requires evidence for the exact candidate, browser verification, and human approval. Unrestricted production use requires a separate review. [Verified checks](evidence/task07/part-b.md#final-patch-verification) · [Release conditions](evidence/task09/release-decision.md#conditions-for-a-classroom-go) · [Risk register](evidence/task05/risk-register.md) · [Readiness audit](evidence/task06/agent-readiness-audit.md) · [Agent instructions](AGENTS.md)
