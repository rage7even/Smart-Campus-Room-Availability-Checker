# Task #08 — Background-agent safeguards

**Hypothetical design only.** No agent was launched, no branch or worktree was created, and no README or application check was produced for this scenario.

## Goal and expected outcome

Prepare a reviewable root `README.md` for the Smart Campus Room Availability Checker. Describe setup with the verified Node and npm versions and `npm ci`, the browser entry point and active modules, the development and quality-check commands, and the application's limits. Include Science 110, the fixed fictional 09:00 clock, the fictional fixtures, the 23:59 latest end time, the local mock explanation, and the absence of reservations and persistence. Distinguish recorded Node/build evidence from the browser verification gap. Use the existing [agent instructions](../../AGENTS.md), [repository map](../task01/repository-map.md), [readiness audit](../task06/agent-readiness-audit.md), and [final Task #07 checks](../task07/part-b.md#final-patch-verification).

## Isolation and permissions

- A human approves the scope and records a clean base commit before launch. The design reference is `91003507df982a65d165448a40efcab0bb4b0630`. The human provisions a fresh local worktree on a dedicated branch such as `docs/readme-agent`, with a unique directory outside the shared checkout and a separate scratch directory for artifacts. The agent checks that its branch, worktree path, and starting commit match the approved values before editing. If a README already exists, stop for review.
- **Only proposed repository change:** add `README.md` at the worktree root. Read access covers `AGENTS.md`, tracked application source, tests, setup/configuration files, and relevant evidence. These paths are read-only, including `src/`, `package.json`, `package-lock.json`, `vite.config.ts`, other configuration, `.bolt/`, `evidence/`, and Git metadata. The agent may write verification artifacts to scratch and ordinary ignored outputs inside its worktree, such as `dist/`, TypeScript build metadata, and tool caches. Allow only approved workspace paths and reject symlinks or redirects to other locations.
- Use a local sandbox without secrets, production access, credential-store access, network access, or write access to the shared checkout. A human provisions the locked dependencies in advance from the approved lockfile. Missing or mismatched dependencies block verification. The agent has no authority to install, update, or regenerate dependencies or to request broader permissions on its own.

## Commands and hard limits

Allow scoped file reads, `rg`, `node --version`, `npm --version`, `npm ls --depth=0`, and read-only Git commands such as `git status --short --branch --untracked-files=all`, `git rev-parse HEAD`, `git diff`, and `git diff --check`. Allow `npm test`, `npm run lint`, `npm exec --no -- tsc --noEmit -p tsconfig.app.json`, `npm exec --no -- tsc --noEmit -p tsconfig.node.json`, and `npm run build` after reviewing the checked-in scripts. Keep the sandbox restrictions on any child processes. Development and preview commands may be documented for readers.

The supervisor enforces **15 minutes of wall time** from launch, including verification and handoff. Reserve time to report partial work. Prohibit reading, printing, or storing secrets or personal data, destructive cleanup or reset commands, dependency commands that mutate the tree, committing, rewriting history, any push (including force-push), merges, and deployments. Production systems are outside the task.

## Verification and artifacts

1. Record the approved base, branch, worktree location, tool versions, and initial status. Review the README statements against the lockfile, scripts, active source, and prior evidence. Label anything that has not been independently checked during this run.
2. Compare tracked changes against the approved base with `git diff --name-status <base>` and inspect untracked files separately. The reviewable change set must contain only root `README.md`. Confirm unchanged application code, tests, dependency files, and configuration. Run `git diff --check` and use `git diff --no-index --check -- /dev/null README.md` for the new file. `git diff --no-index -- /dev/null README.md` displays the proposal and normally returns 1 to indicate a difference. Read the diagnostics when checking the new file.
3. Run the allowed test, lint, type-check, and build commands from the isolated worktree. Compare the pass/fail/skip counts with the approved baseline, whose Task #07 record reports 82 Node tests and a successful build. Review warnings or changes in results. The README-only diff and successful checks support unchanged behavior within tested scope. Preserve the separate browser and accessibility verification gap.
4. Return a **change summary**, the **complete README diff and file inventory**, **test and quality-check logs** with commands and exit codes, the **build result** with warnings, and **risk notes** covering limitations, failed or blocked checks, and any scope discrepancies. Keep the artifacts in the approved review location and redact sensitive local details.

## Human review, failure, and rollback

- A human reviews the diff, checks the file allowlist and claims against the base, and decides whether the verification is sufficient. Only an authorized human may integrate the proposal after explicit approval. Any deployment requires a separate human decision outside this README task.
- On a check failure, record the exact error and preserve the proposed diff. Report checks as failed, blocked, or unrun as appropriate. Refer out-of-scope fixes, base changes, and missing prerequisites to the human reviewer.
- On timeout or cancellation, the supervisor stops the agent and its child processes, preserves the partial diff and logs, and reports unfinished work. The agent exits without staging, committing, or merging. Do not start additional commands after the deadline.
- If the draft is rejected, the human can archive the review artifacts and discard only the verified isolated worktree after confirming it contains no unrelated work. If the change has already been integrated, an authorized human can propose a normal revert under review. Never rewrite shared history or clean the shared checkout.
