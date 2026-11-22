# Task #05 — Risk register

This register uses the [Task #04 review](../task04/risk-review.md) of commit `36cc316`. Status describes the evidence for the finding. Scores estimate current risk. Mitigations, owners, and residual risks are proposals pending human review.

## Scoring

- **Likelihood:** 1 = needs an unusual trigger or an input outside the current normal path. 2 = a credible but conditional trigger, or exposure that has not been measured. 3 = expected during routine use without a special precondition.
- **Impact:** 1 = limited assurance or maintenance cost. 2 = incorrect or blocked checker feedback, an accessibility impact, or a repeated verification failure. 3 = potential compromise of a development environment, its files, or code execution.
- **Score:** likelihood × impact. Unsupported findings are excluded. An unverified finding may receive a provisional score and remains outside the confirmed mitigation ranking.

## Ratings and rationale

| ID · Category · Component | Cause → event → consequence | Evidence and status | L × I = score and rationale |
| --- | --- | --- | --- |
| R01 · Correctness · Explanation output validator | Keyword checks omit room, interval, and reason comparisons → an incorrect candidate is accepted → users can be misled while the confirmed decision remains intact. | **CONFIRMED.** Direct Node probe accepted incorrect facts. The current template produced the correct explanation for the same input. | **1 × 2 = 2.** The current deterministic path supplied correct facts in the probe. Wrong accepted text would materially change the feedback. |
| R02 · Correctness · Evaluator, form parser, explanation | Minute 1440 is permitted by the evaluator and rejected by text validation → an end-of-day request is rejected or loses its explanation → the same slot behaves differently across entry points. | **CONFIRMED.** Numeric acceptance, parser rejection, and fallback were reproduced. Product policy is open. | **2 × 2 = 4.** It reproduces whenever the boundary is requested. End-of-day requests are a specific use case, with no frequency evidence. The discrepancy affects completion of that check. |
| R03 · Correctness · Form and explanation timer | Form edits leave the request ID valid → resubmission before the pending callback may display old text → contradictory feedback can appear. | **PLAUSIBLE / UNVERIFIED.** Source trace only. | **2 × 2 = 4 (provisional).** Requires a feasible interaction within 300 ms. A stale explanation could materially contradict the current result. |
| R04 · Maintainability · Adapter-failure tests | Named tests bypass the failure branches → a fallback regression can escape the test suite → maintainers lose confidence in error handling. | **CONFIRMED.** Source inspection and input-validation probe verified a coverage gap. | **2 × 1 = 2.** Relevant changes may go undetected. The observed impact is missing assurance and no runtime fallback failure was demonstrated. |
| R05 · Dependency · Development toolchain | Locked development packages match advisories → an advisory-specific exposure occurs → local files or execution can be compromised. | **CONFIRMED.** Full audit 21 findings, including two critical. All affected lockfile entries were development-only. Production-only audit reported zero. | **2 × 3 = 6.** Vulnerable versions are present in routinely installed tooling. The conditions for abuse are specific and unverified. Consequences can extend to the developer machine. |
| R06 · Agent operations · Browser verification | Node-only suite provides no browser checks → a UI regression can escape automation → responsive or accessibility behavior may go unverified. | **CONFIRMED.** Tracked test inventory and Vitest configuration establish the gap. | **2 × 1 = 2.** UI changes can recur. The observed impact is missing verification, with no demonstrated accessibility or layout failure. |
| R07 · Correctness · Booking fixtures | Candidate historical mutation → a rejected overlap might add a fixture → a later valid request might be rejected. | **UNSUPPORTED.** Active evaluator and runtime snapshot contradict it. | **N/A.** Excluded from active-risk ranking. |

## Proposed actions and verification

| ID | Proposed mitigation | Proposed owner | Verification plan | Expected residual risk after verification |
| --- | --- | --- | --- | --- |
| R01 | Check explanation facts against structured input, or constrain generated text to approved templates and fields. | Explanation module maintainer | Reject wrong room, time, and reason independently. Accept existing valid templates and preserve the fallback and confirmed result. | Lower likelihood of incorrect text; status and content checks still need coverage for future templates. |
| R02 | Obtain a midnight policy decision, then align evaluator, form input, formatting, and explanation handling. | Product owner for policy; availability maintainer for change | Verify boundary cases around 23:59, 24:00, and out-of-range times through the checker and explanation. Verify the actual form behavior in a browser. | Lower likelihood of inconsistent handling; native time-input support still needs verification if 24:00 is allowed. |
| R03 | First reproduce with a controlled timer. If confirmed, invalidate pending explanation work when inputs or submitted results change. | Frontend maintainer | Start explanation A, submit B, then advance the clock. Assert that A cannot appear under B and B can be explained. | Pending confirmation. A verified fix would reduce stale-result likelihood; other async sequences still need coverage. |
| R04 | Add a focused test seam that forces an adapter exception and empty output for otherwise valid input. | Test maintainer | Exercise both failure branches, verify the fallback content, and retain successful-path assertions. | Lower chance of undetected regressions on the two paths; other failure modes remain possible. |
| R05 | Review affected dependency paths and tool exposure. Apply approved targeted upgrades or controls for reachable paths and record any accepted advisories. | Dependency and tooling maintainer | Repeat full and production-only audits, check each critical and high result against locked versions and actual tool usage, and run tests, lint, type checks, and build after approved changes. | Lower exposure if fixes or controls are verified. Remaining advisories and future dependency disclosures still require review. |
| R06 | Add a small browser smoke check for responsive results, live-region behavior, and explanation resubmission. | Frontend QA owner | Run on representative desktop and mobile viewports and verify announcements with assistive technology. | Lower chance of an unnoticed UI regression; untested browser and assistive-technology combinations remain. |
| R07 | Leave the active evaluator as-is and retain fixture-preservation coverage. | Availability maintainer | Keep the fixture snapshot tests. Repeat the overlap-then-available probe if the claim resurfaces. | N/A for the unsupported claim. |

## Top two confirmed risks for Task #07

1. **R05 — Development toolchain exposure (6).** Its potential consequence extends beyond the checker to developer files or execution. No production dependency findings were reported. Confirm tooling exposure and obtain approval before changing dependency versions.
2. **R02 — Inconsistent midnight handling (4).** It is a reproducible discrepancy in the current checker workflow and directly affects a request and its explanation. The remaining confirmed findings scored 2. R03 also provisionally scores 4 and remains outside the confirmed ranking until reproduced.

## Decisions and AI use

The product owner must decide whether to support 24:00 as an end time. The tooling owner must identify whether development servers or Vitest UI listen where they can be reached and whether untrusted inputs reach affected tooling. Reproduce R03 before upgrading its status. Owners are proposed roles and need assignment.

Codex, GPT-6.2 Sol Medium, November 22, 2026. The assistant preserved the review, scored current exposure and impact, and proposed mitigations and verification plans. Human verification is required for scores, ownership, exposure, and approval of the Task #07 scope. No mitigation has been implemented or verified.
