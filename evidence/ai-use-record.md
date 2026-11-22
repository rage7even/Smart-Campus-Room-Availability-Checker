# Assignment #05 — AI-use record

**Date:** November 22, 2026, for Tasks #01–10. Dates are supported by local Git history, task evidence, and the conversation for activities without a commit. The task table summarizes each prompt. The appendix preserves selected exact excerpts from the available Codex conversation.

- **ChatGPT** helped with assignment guidance and prompt preparation, as described in the [reflection](task10/ai-reflection.md). The exact ChatGPT model, original conversations, and individual guidance dates are unavailable in this record.
- **Codex, GPT-6.2 Sol** performed repository work and executed the recorded checks. The reported reasoning setting was High initially and Medium later. The exact task at which it changed is unverified. The [risk review](task04/risk-review.md) and [risk register](task05/risk-register.md) identify Medium for that work.
- The human decisions below come from the user's task requests, approvals, and review statement. This record makes no claim of independently executed commands, manual browser testing, or other unrecorded personal actions.

## Task record

| Task | Prompt summary and AI output used | Problems identified and changes made | Verification evidence | Human decisions |
| --- | --- | --- | --- | --- |
| #01 · Baseline and context | Preserve the original project, install from the lockfile, run quality checks, and document architecture and criteria. Used the baseline evidence, repository map, and five acceptance criteria. | Created the original local commit `92d6e97`. Excluded the ZIP and generated build metadata locally. Install retries exposed sandbox issues. The successful install reported 21 audit findings. | 75 tests passed. Lint, both type checks, and build succeeded. The evidence files were later committed separately as `8e2f98f`. [Baseline checks](task01/baseline-checks.md) | Authorized local baseline, install, and checks. Required original source to be preserved. |
| #02 · Agent instructions | Review the Task #01 evidence and update the root agent guide. Used the concise commands, scope limits, acceptance criteria, and review gates. | Replaced old instructions that described a skipped blocked-room test and unfinished refactor. Updated only root `AGENTS.md` in `4f7a9a5`. | Diff check and the 75-test suite passed. Lint, type checks, and build passed. A fresh `codex debug prompt-input` invocation loaded the updated guide. Loading in the already-open desktop session was unverified. [Agent instructions](../AGENTS.md) | Requested separate evidence and instruction commits and required human review gates. |
| #03 · Pattern decision | Compare Strategy, Adapter, and a focused refactor. Used the recommendation to return a typed `reasonCode`. | Explanation selection depended on parsing user-facing text. The evaluator now supplies the code directly, and the existing explanation builder uses it. Added focused tests in `36cc316`. | 79 tests passed. Lint, both type checks, and build passed. A direct comparison matched 4,164,510 outcomes. [Pattern decision](task03/pattern-decision.md) | Approved the typed-code change after analysis and kept the four known explanation and timing issues outside scope. |
| #04 · Read-only risk review | Investigate risk candidates against active source and actual dependency advisories. Used seven evidence-backed dispositions. | Confirmed the validator, midnight, test coverage, dependency, and browser-coverage findings. Timing remained unverified. The active booking list did not exhibit historical Bug B. No repository files changed during the review. | Node probes and source checks supported the classifications. Full audit 21, production-only audit 0. Git stayed clean. [Risk review](task04/risk-review.md) | Required read-only work, evidence-based classification, and no fixes. |
| #05 · Risk register | Save the review, score the risks, and rank two confirmed mitigation priorities. Used R05 first and R02 second. | Preserved R03 as provisional and excluded unsupported R07. Added the review and risk register in `c1bcced`. | Reviewed evidence, rating rationale, and scoped diff. `git diff --check` passed. [Risk register](task05/risk-register.md) | Requested rankings and proposed mitigations; ownership and risk acceptance remained subject to human review. |
| #06 · Agent readiness | Audit eight readiness areas using existing checks. Used the **Level 2 — Documented** assessment. | Found a missing root README, missing browser evidence, and unresolved dependency exposure at that time. Added the audit in `9fa2f92`. | Confirmed that the recorded test and tooling inputs had not changed. Checked evidence links and diff. Runtime checks were reused. [Readiness audit](task06/agent-readiness-audit.md) | Asked to record the gaps and leave README creation and later work out of this task. |
| #07 · Mitigation | Apply the midnight policy, investigate advisories, and run the approved dependency updates in stages. Used boundary tests and targeted version recommendations. | Fixed rejection of 24:00 in `a16777d`. Approved updates and a small tooling compatibility change resolved the reported dependencies in `9100350`. R02 residual score became 2 and R05 became 3. | Two midnight regressions failed before the fix. Final result: 82 tests passed, lint/types/build passed, alias and bundle verified, full audit 21 → 3 → 0, production-only audit 0. No browser retest. [Part A](task07/part-a.md) · [Part B](task07/part-b.md) | Selected 23:59 as the latest end time. Approved three initial dev upgrades and later approved only Vite 6.4.6 and Vitest 4.1.12 as final patches. |
| #08 · Background safeguards | Design a hypothetical README-only task with isolation and review gates. Used the 15-minute worktree and review plan. | Documented safeguards in `101fd7a`. No agent, worktree, or README was created for this task. | Reviewed the document and passed `git diff --check`. [Safeguards](task08/background-agent-safeguards.md) | Required a hypothetical design with no execution. |
| #09 · Release decision | Reuse verified evidence and select one release decision. Used **CONDITIONAL** for a supervised classroom demo. | Recorded the missing README, browser and timing gates, and remaining explanation risks in `b8afdcc`. No release or deployment occurred. | Compared the reviewed candidate with Task #07 and confirmed only the Task #08 document had changed. The existing check evidence was reused. [Release decision](task09/release-decision.md) | Requested an evidence-based decision and prohibited an actual release or deployment. |
| #10 · AI reflection | Draft a 200–300 word first-person reflection with accurate attribution. Used the typed-code example, unsupported Bug B finding, and evidence-based release lesson. | Corrected the R02 policy description after review. Committed the reflection separately in `eefcb1a`. | The final body is 268 words. It attributes repository checks to Codex and describes the student's review and approval role. [Reflection](task10/ai-reflection.md) | The user stated that the draft had been reviewed and requested the R02 correction and separate commit. |

## Appendix — Verbatim Codex prompt excerpts

These excerpts are from the user messages for the listed tasks. The separate ChatGPT prompts are unavailable. The reflection provides a summary of that use.

| Task | Verbatim excerpt |
| --- | --- |
| #01 | Create an initial commit named `baseline: original Smart Campus project`. |
| #02 | Keep `AGENTS.md` concise and specific to this repository. |
| #03 analysis | Check if the project already uses an appropriate pattern. Do not introduce unnecessary abstractions. |
| #03 approval | I approve your proposed focused refactoring: replace message-based reason identification with a typed reasonCode. |
| #04 | Perform a strictly READ-ONLY AI-assisted risk review of the current repository. |
| #05 | Include all seven reviewed findings. Clearly mark R07 as unsupported and exclude it from active-risk ranking. Keep R03 unverified. |
| #06 | Do not claim that a successful Node test suite proves browser behavior. |
| #07 Part A | For this classroom application, `24:00` is NOT a supported end-time input. The valid UI time range ends at `23:59`. |
| #07 Part B | I approve a controlled dependency update for R05. |
| #08 | Design a HYPOTHETICAL background-agent task for this repository. Do not actually launch a background agent. |
| #09 | Select exactly ONE decision: GO, CONDITIONAL, or NO-GO. |
| #10 | Draft a 200–300 word AI reflection in simple, natural B1-level English. |
| #10 review | Update the R02 sentence in `evidence/task10/ai-reflection.md` to accurately describe the approved 23:59 policy and subsequent tests. |

Task #07 final patch approval, from the same conversation:

> I approve ONLY:
>
> - vite@6.4.6
> - vitest@4.1.12
>
> Keep the already verified typescript-eslint@8.73.0.

The README and this record were prepared for human review. Browser and accessibility verification, R03 reproduction, and the remaining release gates are open. [Release conditions](task09/release-decision.md#conditions-for-a-classroom-go)
