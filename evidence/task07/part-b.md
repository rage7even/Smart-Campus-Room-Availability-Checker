# Task #07 Part B — Controlled development dependency update

## Initial Part B scope and reproducibility

Pre-update reference: `a16777d8ba90afaff20a295a9fa0d844c1a0fcab`. Part A had already enforced the 23:59 boundary and retained the original dependency graph. The manifest diff contains exactly the three approved development pins. The production lockfile entries match the pre-update reference. The application and tests were unchanged. Work was performed with Node 24.13.1 and npm 11.8.0.

| Command | Exit | Observed result |
| --- | ---: | --- |
| `npm install --save-dev --save-exact --package-lock-only --ignore-scripts --no-audit --no-fund vite@6.4.4 vitest@4.1.11 typescript-eslint@8.73.0` | 0 | Regenerated the lockfile and saved only the approved direct pins. |
| `npm update --package-lock-only --ignore-scripts --no-audit --no-fund sucrase browserslist flatted picomatch postcss-selector-parser yaml` | 0 | Refreshed the affected transitive paths within parent ranges. No override was added. |
| `npm ci --no-audit --no-fund` | 0 | Clean install added 267 packages. npm warned that the existing ESLint 9.39.5 is deprecated. Audit ran separately. |
| `npm ls --all --json --logs-max=0 --no-update-notifier` | 0 | No installed-tree problems. The checked installed manifests matched the lockfile versions. |

The registry operations used the public npm registry and a temporary cache outside the repository. A structured comparison of the lockfiles found 23 added package paths, 46 removed paths, and 81 version changes, including platform-specific tool binaries. No incompatible override, force fix, or unapproved direct upgrade was used.

| Resolved package or path | Before → installed |
| --- | --- |
| Vite and React plugin | Vite 5.4.21 → **6.4.4**. React plugin remains **4.7.0**. |
| Vitest and its mocker | Vitest and `@vitest/mocker` 2.1.9 → **4.1.11**. Tinypool 1.1.1 and vite-node 2.1.9 are absent. |
| TypeScript ESLint | 8.71.2 → **8.73.0**. Its minimatch 10.2.6 → **11.0.9** and brace-expansion 5.0.12 → **5.0.13**. |
| Vite build tooling | esbuild 0.21.5 → **0.25.12**, Rollup 4.24.0 → **4.68.8**. |
| Tailwind configuration tooling | Sucrase 3.35.0 → **3.35.1**. Glob 10.4.5 and its nested minimatch 9.0.5 and brace-expansion 2.0.1 are absent. |
| Other reviewed development packages | Browserslist **4.29.6**, flatted **3.4.4**, picomatch (2.x path) **2.3.2**, postcss-selector-parser **6.1.6**, YAML **2.9.1**. ESLint **9.39.5** and TypeScript **5.6.3** are unchanged. |

## Initial compatibility and checks

With the clean tree, the first Vite config type check exited 1. The updated graph no longer supplied incidental `@types/node`, so `path` and `__dirname` were unresolved, and the old Vitest type reference did not augment Vite's `test` config. The tooling-only change uses the installed `vitest/config` type entry and preserves the absolute `@` alias using Vite's path normalizer and the config directory it supplies. A direct `resolveConfig` probe confirmed the alias still points to the same absolute `src` directory. The Vitest options and test files were preserved. [Tooling config](../../vite.config.ts)

| Final command | Exit | Observed result |
| --- | ---: | --- |
| `npm test` | 0 | **82 passed**, 0 failed, 0 skipped across three files, including the Part A midnight regressions. |
| `npm run lint` | 0 | No findings. |
| `npm exec --no -- tsc --noEmit -p tsconfig.app.json` | 0 | No diagnostics. |
| `npm exec --no -- tsc --noEmit -p tsconfig.node.json` | 0 | No diagnostics after the tooling config adjustment. |
| `npm run build` | 0 | Vite 6.4.4 built the production bundle. The previous outdated Browserslist data warning did not appear. |
| `git diff --check` | 0 | No whitespace errors. |

The 82 passing Node tests confirm the approved R02 policy at the parser, evaluator, and explanation boundaries. No browser session was used. [Part A evidence](part-a.md#r02--implemented)

## Interim audit and exposure conditions

| Audit | Before, Part A | After, Part B |
| --- | --- | --- |
| `npm audit --json --ignore-scripts` | Exit 1. 21 entries, including 11 moderate, 8 high, and 2 critical. | Exit 1. **3 moderate**, 0 high, 0 critical. |
| `npm audit --json --ignore-scripts --omit=dev` | Exit 0. Zero entries. | Exit 0. Zero entries. |

Three package entries represent three advisory IDs. The `vitest` entry inherits the two advisories from `@vitest/mocker`; it is not a separate advisory. All remaining entries are development-only in the lockfile.

| Advisory and affected installed version | Conditions relevant to this project | Patch for approval |
| --- | --- | --- |
| Vite 6.4.4 · GHSA-8g5g-mxqh-grgj | The Vite development server must be explicitly exposed to the network, and a sensitive file must be inside a served directory and match a deny rule. The checked-in dev script and config do not opt into network exposure. Operator flags and actual machines were not inspected. [Vite advisory](https://github.com/advisories/GHSA-8g5g-mxqh-grgj) | The advisory fixes this in 6.4.5. npm offered **Vite 6.4.6** as the patch target. |
| `@vitest/mocker` 4.1.11 · GHSA-qxg6-89mg-rqv8 | A client must reach a development server with the mock interceptor WebSocket active. Injected module output would execute if loaded in the developer's browser. This repository uses Node tests and does not enable browser mode, a Vitest UI, or a mock interceptor in the app's Vite config. [Mock registration advisory](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) | **Vitest 4.1.12** resolves the patched mocker. |
| `@vitest/mocker` 4.1.11 · GHSA-xp26-3454-mjgp | Requires Windows and access to the mock interceptor's redirect registration path. The workspace is on Windows, and the checked-in one-shot Node test command does not request browser mode or the UI. A reachable interceptor was not demonstrated. [Windows redirect advisory](https://github.com/advisories/GHSA-xp26-3454-mjgp) | **Vitest 4.1.12** resolves the patched mocker. |

At the interim checkpoint, the proposed R05 score was **1 × 3 = 3**, down from **2 × 3 = 6**. The remaining findings depended on a specifically exposed development server or mock interceptor, with potential file disclosure or script execution in a developer browser.

The interim recommendation was **REVISE**. The two patch upgrades were subsequently approved and verified below.

## Final patch verification

The patch-only manifest change was Vite **6.4.4 → 6.4.6** and Vitest **4.1.11 → 4.1.12**. TypeScript ESLint remained **8.73.0**. npm changed nine lockfile package paths compared with interim Part B: Vite, Vitest, and seven corresponding `@vitest/*` packages. The installed mocker is **4.1.12**. The React Vite plugin remained **4.7.0**, TypeScript **5.6.3**, and ESLint **9.39.5**. No production entry changed. The Part B compatibility adjustment and evidence were preserved.

| Command | Exit | Observed result |
| --- | ---: | --- |
| `npm install --save-dev --save-exact --package-lock-only --ignore-scripts --no-audit --no-fund vite@6.4.6 vitest@4.1.12` | 0 | npm regenerated the lockfile with the approved patches. |
| `npm ci --no-audit --no-fund` | 0 | Clean install added 267 packages. The existing ESLint 9.39.5 deprecation warning remained. |
| `npm ls --all --json --logs-max=0 --no-update-notifier` | 0 | Zero tree problems. Installed manifests confirmed the exact versions above. |
| `npm test` | 0 | 82 passed, 0 failed, 0 skipped across 3 files. |
| `npm run lint` | 0 | No findings. |
| `npm exec --no -- tsc --noEmit -p tsconfig.app.json` | 0 | No diagnostics. |
| `npm exec --no -- tsc --noEmit -p tsconfig.node.json` | 0 | No diagnostics. |
| `npm run build` | 0 | Vite 6.4.6 built successfully. SHA-256 hashes of the HTML, JS, and CSS matched the interim Part B build byte for byte. |
| `npm audit --json --ignore-scripts` | 0 | Zero findings at every severity. Original full audit: 11 moderate, 8 high, 2 critical. Interim: 3 moderate. Final: 0. |
| `npm audit --json --ignore-scripts --omit=dev` | 0 | Zero findings at every severity, matching both prior production-only audits. |
| `git diff --check` | 0 | No whitespace errors. |

An inline Node check verified that Vite resolves `@` to the same absolute `src/` directory. The unchanged test suite and module probes verified invalid time handling and the fixed clock (AC1), the 120/121-minute boundary (AC2), blocked and unblocked decisions (AC3), overlaps, touching endpoints and fixture preservation (AC4), and confirmed-result/explanation agreement (AC5). The UI source was unchanged and the built artifacts were identical to interim Part B. No browser or assistive-technology session was used, so the existing browser verification gap remains separate.

## Final disposition and residual risk

| Risk | Original score | Final residual score | Basis |
| --- | ---: | ---: | --- |
| R02 · Midnight policy | 2 × 2 = 4 | **1 × 2 = 2** | The checker, parser, and explanation boundaries agree on 23:59 and 24:00. The regressions passed on the final graph. An eventual regression could still mislead or block a user. |
| R05 · Development dependencies | 2 × 3 = 6 | **1 × 3 = 3** | Both final audits found zero known advisories in the resolved graph. Likelihood is at the scale's minimum. Impact is retained because a future development-tool compromise can affect local files or execution. The interim and final scores share the same minimum likelihood band even though the known findings went from three to zero. |

**Recommendation: ACCEPT** the verified Task #07 mitigation. Audit results describe the resolved graph against the registry's advisory data at verification time. They do not assess future advisories, operator launch flags, or exposure beyond that graph.
