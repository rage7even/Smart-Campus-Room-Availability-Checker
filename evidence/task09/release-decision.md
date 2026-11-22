# Task #09 — Evidence-based release decision

**Decision: CONDITIONAL for a supervised classroom demonstration.** The automated evidence supports preparing the demo. The missing README, unverified browser behavior, and explanation timing risk leave release conditions open. This decision authorizes no deployment.

## Reviewed candidate and verified evidence

Reviewed `101fd7a855ae92c3165bdc79c17da91ced44e577` on November 22, 2026. The working tree was clean. The only change from the verified Task #07 commit `91003507df982a65d165448a40efcab0bb4b0630` was the Task #08 safeguards document. The application, tests, dependencies, and tooling configuration therefore match the verification inputs. The root README is still absent. No application checks were rerun for this document.

| Area | Verified result |
| --- | --- |
| Automated tests | 82 Node tests passed across three files, with zero failures or skips. Edge cases and module-level explanation agreement were exercised. |
| Lint, types, build | ESLint and both TypeScript project checks exited 0. Vite produced the production bundle. Its artifacts matched the interim Part B build byte for byte, and the `@` alias resolved to `src/`. |
| npm advisory checks | Final full and production-only audits both exited 0 with zero findings. Full findings fell 21 → 3 → 0. This is a snapshot of the resolved graph and the npm advisory data on **November 22, 2026**. |
| R02 and R05 | The evaluator, parser, and explanation agree on the approved 23:59 latest end time. R02 residual score is **2**, down from 4. The approved dev dependency patches installed cleanly and cleared the final audit. R05 residual score is **3**, down from 6. Future development-tool advisories remain possible. |

[Task #07 final checks](../task07/part-b.md#final-patch-verification) · [Verified risk register](../task05/risk-register.md#verified-status-after-task-07-finalization)

## Remaining limitations

| Area | Current evidence |
| --- | --- |
| README and readiness | No root README. The recorded readiness level remains **Level 2 — Documented**. Task #07 resolved the identified dependency findings and midnight mismatch. The onboarding and browser evidence gaps still stand. |
| R03 · Explanation timing | **4, provisional.** The source shows a pending explanation can survive a new submission. The visible stale output has not been reproduced in a browser or component test. |
| R01 · Output validator | **2, confirmed.** A probe accepted the wrong room, time, and reason. The built-in template for the same input returned the correct facts. |
| R04 · Adapter-failure coverage | **2, confirmed coverage gap.** The named tests miss the throw and empty-output branches. No runtime failure of those branches was established. |
| R06 · Browser coverage | **2, confirmed coverage gap.** Desktop and mobile rendering, keyboard use, status announcements, and timing lack browser/assistive-technology evidence. Passing Node tests cover modules and do not establish browser behavior. |

[Readiness audit](../task06/agent-readiness-audit.md#readiness-decision) · [Risk review](../task04/risk-review.md)

## Conditions for a classroom GO

| Owner role | Required verification and acceptance criteria |
| --- | --- |
| Documentation owner | Add a root README in the authorized documentation task. A reviewer confirms that setup, modules, commands, the 23:59 policy, and the mock explanation limits match the exact demo candidate and existing evidence. |
| Frontend QA and frontend maintainer | Run and record a browser smoke check on desktop and mobile for valid and rejected input, visible results, keyboard operation, and live status announcements. Exercise resubmission with a pending explanation using a controlled timing check, backed by browser evidence for the demo flow. Accept only if an earlier explanation cannot appear with a newer result. If it reproduces, require an approved fix and a passing regression before approval. |
| Tooling maintainer | Record the demo candidate commit and dependency audit date. Run full and production-only audits for that candidate and require zero unresolved high or critical findings. Reuse the 82-test, lint, type-check, and build results only when their inputs match. Rerun the affected checks after executable or tooling changes. |
| Human release reviewer and classroom facilitator | Review the candidate diff and signed-off evidence. Explicitly accept the documented R01 and R04 limitations and remaining R06 automation gap for the supervised demo, with fictional fixtures and the deterministic confirmed result treated as authoritative. Record the decision and any restrictions before scheduling the demonstration. |

Move to **GO for the classroom demo only** when all four gates have recorded passing evidence or the stated human risk acceptance at the exact candidate commit. Run it locally or in an approved isolated classroom environment using fictional data. Unrestricted production deployment requires a separate review of browser accessibility, explanation correctness and failure handling, operational exposure, and security evidence, plus explicit human authorization. [Agent operating boundaries](../../AGENTS.md#L42-L47)
