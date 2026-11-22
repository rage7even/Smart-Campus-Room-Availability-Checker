# Task #01 baseline checks

## Local Git baseline

- Branch `main`, root commit `92d6e972bcc74aa129090c7c07fb5a69c5efa584`, subject `baseline: original Smart Campus project`.
- The working tree was clean immediately after the commit. The Task #01 evidence was created afterward and was untracked at the end of Task #01. There were no remotes.
- The pre-staging review inspected `.gitignore`, inventoried the workspace, listed the archive contents without extracting them, and scanned the candidate files for common credential formats and personal-data patterns. The scans reported no matches. This was a pattern-based review.
- The 50 tracked files include the active application, configuration, tests, agent instructions, and Bolt checkpoint. Staged hashes matched the original files byte for byte. The existing Git author configuration resolved successfully.
- The original `.gitignore` excludes dependency and build directories and `.env`. Repository-local `.git/info/exclude` also excludes the 44,364-byte ZIP export and `*.tsbuildinfo`. These items were omitted from the commit. Repository-local `core.autocrlf=false` preserved the original bytes. The new `.git` directory ownership was aligned with the workspace so Git resolves it under the local account without a global trust setting.
- After installation and checks, all 50 tracked file hashes still matched the commit. `node_modules/` and `dist/` contain generated output and are ignored. [`Git evidence`](check-output/git-baseline.txt)

## Dependency installation

Environment versions were Node `24.13.1`, npm `11.8.0`, and Git `2.47.1.windows.2`.

| Exact command | Exit code | Result |
| --- | ---: | --- |
| `npm ci` | 1 | Initial attempt failed. npm reported `Exit handler never called!` and could not write its default logs. [`Output`](check-output/npm-ci.txt) |
| `npm ci` | 1 | Retry with a writable temporary cache failed. The debug log showed `EACCES` on requests to the npm registry. [`Output`](check-output/npm-ci-retry.txt) |
| `npm ci` | 0 | Network-enabled retry installed 302 packages and audited 303. npm warned that `eslint@9.39.5` is deprecated and reported 21 vulnerabilities, including 11 moderate, 8 high, and 2 critical. [`Output`](check-output/npm-ci-authorized-retry.txt) |

The vulnerability counts are from the installation audit summary. Individual advisories were outside the Task #01 checks. The manifest and lockfile match the baseline, and no audit fix or upgrade was run. Local profile paths in the failed install logs and the absolute workspace path in the test log were redacted.

## Baseline verification

| Exact command | Exit code | Status | Result |
| --- | ---: | --- | --- |
| `npm test` | 0 | Passed | Vitest 2.1.9 ran 3 test files. 75 passed, 0 failed, 0 skipped. [`Output`](check-output/npm-test.txt) |
| `npm run lint` | 0 | Passed | ESLint reported no findings. [`Output`](check-output/npm-lint.txt) |
| `npm exec --no -- tsc --noEmit -p tsconfig.app.json` | 0 | Passed | Application type check produced no diagnostics. [`Output`](check-output/typecheck-app.txt) |
| `npm exec --no -- tsc --noEmit -p tsconfig.node.json` | 0 | Passed | Vite configuration type check produced no diagnostics. [`Output`](check-output/typecheck-node.txt) |
| `npm run build` | 0 | Passed with warning | TypeScript build and Vite production bundling succeeded. Browserslist reported an outdated `caniuse-lite` database. [`Output`](check-output/npm-build.txt) |

Supplementary Node probes exited `0` and recorded the blocked/default behavior, inconsistent midnight handling, and acceptance of incorrect explanation facts. [`Output`](check-output/direct-node-checks.txt)

The requested command checks are complete. Browser layout, live announcements, and the asynchronous explanation sequence remain outside the verified baseline. The intended midnight input policy and the package-level audit findings remain open.
