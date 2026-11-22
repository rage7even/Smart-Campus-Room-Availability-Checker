# Task #03 — Focused pattern decision

## Maintainability problem and decision

The evaluator knew which rule produced each outcome but returned only `available` and human-readable `reason`. `buildExplainInput` recovered the rule by matching that message against regular expressions. For example, the duration code depended on the words “Maximum allowed.” This tied explanation selection to copy and required reviewers to check both modules whenever a reason changed. The previous implementation is preserved in commit `4f7a9a5`.

**Decision:** return a typed rule identifier from the existing evaluator. Strategy would add interchangeable availability policies to an app with one policy. An extra Adapter would leave the message dependency in place or move it to another layer. The existing `buildExplainInput` function already adapts the evaluator result to the explanation input.

| Before | After |
| --- | --- |
| Evaluator returns `{ available, reason }`. The explanation builder parses `reason` to choose a code. | Every evaluator return includes `{ available, reason, reasonCode }`. The explanation builder copies the typed code directly. |
| The explanation module owns the code type and regex table. | The evaluator module owns the single `ReasonCode` type and assigns codes at their source. The explanation module imports and re-exports the type. The dependency flows from the explanation module to the rules. |

`checkAvailability(start, end, blocked?)` retains its call signature and defaults. The result object gains one field. Exact-object consumers must account for the new field. The evaluator's rule order, decisions, messages, and fixtures were preserved. Nine exact-result tests cover each return branch, replacing six message-parser tests. One explanation regression verifies that rewording the message leaves the blocked explanation unchanged.

## Acceptance criteria verification

| Criterion | Evidence |
| --- | --- |
| AC1 — Invalid times and fixed clock | Tests cover fractional and out-of-range minutes, reversed and equal intervals, and starts at or before 09:00. The numeric decisions and reasons matched the previous implementation. The UI parser was unchanged. |
| AC2 — Maximum duration | The 120-minute acceptance and 121-minute rejection tests passed. The over-limit result also asserts `duration_exceeded` and the exact message. |
| AC3 — Blocked room | The tests passed for the explicit blocked flag and default unblocked behavior. The blocked result asserts `blocked` and the exact message. |
| AC4 — Overlap and touching endpoints | The overlap, endpoint, and fixture-preservation tests passed. The overlap result asserts `overlap` and the exact message. |
| AC5 — Result and explanation consistency | The builder and explanation tests passed, including the reworded blocked result. Direct comparison confirmed that the new codes match those previously derived from actual evaluator messages. `App.tsx` and the explanation templates were unchanged. Desktop/mobile rendering and live announcements were not exercised in a browser. |

## Executed checks

| Command | Exit code | Result |
| --- | --- | --- |
| `npm test` | 0 | 79 passed, 0 failed, 0 skipped across 3 files. |
| `npm run lint` | 0 | No findings. |
| `npm exec --no -- tsc --noEmit -p tsconfig.app.json` | 0 | No diagnostics. |
| `npm exec --no -- tsc --noEmit -p tsconfig.node.json` | 0 | No diagnostics. |
| `npm run build` | 0 | Build succeeded with the existing outdated Browserslist data warning. |
| `git diff --check` | 0 | No whitespace errors. |

An additional in-memory Node comparison against `4f7a9a5` exited 0. It compared 4,164,510 outcomes across every pair of integer inputs from −1 through 1441, both blocked settings, and explicit `NaN`, infinity, and fractional inputs. The decisions, exact messages, and reason codes matched. The booking fixtures retained their original contents. Node emitted its experimental TypeScript stripping warning.

Output-validator accuracy, midnight handling, adapter-failure coverage, and asynchronous explanation timing remain deferred.
