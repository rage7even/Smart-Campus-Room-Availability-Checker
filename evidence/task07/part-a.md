# Task #07 Part A — Midnight policy and dependency investigation

## R02 — Implemented

The approved policy sets 23:59 as the latest supported end time. The evaluator now rejects `end >= minutesInDay` with the existing `out_of_range` code and the message “End time must be between 00:01 and 23:59.” The form parser and explanation input validator already rejected 24:00. They continue to do so. The public checker signature, rule order, other reason codes, fixtures, and 120-minute limit were preserved. [Evaluator](../../src/availability.rules.ts#L39-L50) · [Parser](../../src/availability.ts#L22-L27) · [Explanation validator](../../src/explainAvailability.ts#L69-L87)

| Case | Before | After |
| --- | --- | --- |
| 23:00–23:59, numeric end 1439 | Parser returned 1439, evaluator returned available, explanation succeeded. | Same result. |
| 23:00–24:00, numeric end 1440 | Parser returned `null`, evaluator returned available with `available`, explanation input was invalid and the pipeline returned the fallback. | Parser returned `null`, evaluator returned unavailable with `out_of_range` and the corrected range, and the unsupported explanation input still received the fallback. No layer accepts 24:00. |
| Numeric end 1441 | Rejected with `out_of_range`, with a message that listed 24:00 as allowed. | Same code and rejection with the corrected range. |

An inline `node --input-type=module` probe imported the active modules and observed both boundaries before and after. Before the evaluator change, `npm test -- src/availability.test.ts src/explainAvailability.test.ts` exited 1 with 73 passed and 2 failed. Both failures came from the checker accepting minute 1440. The final tests also cover the valid latest end and the unchanged fallback for rejected input. [Checker tests](../../src/availability.test.ts#L11-L28) · [Explanation tests](../../src/explainAvailability.test.ts#L76-L101)

## Verification after implementation

| Command | Exit | Observed result |
| --- | ---: | --- |
| `npm test` | 0 | 82 passed, 0 failed, 0 skipped across 3 files. Availability 31, blocked-room 7, explanation 44. |
| `npm run lint` | 0 | No findings. |
| `npm exec --no -- tsc --noEmit -p tsconfig.app.json` | 0 | No diagnostics. |
| `npm exec --no -- tsc --noEmit -p tsconfig.node.json` | 0 | No diagnostics. |
| `npm run build` | 0 | Vite built the production bundle. The existing outdated Browserslist data warning remained. |
| `git diff --check` | 0 | No whitespace errors. |

The probe and suite verified the evaluator, parser, and explanation pipeline. No browser session was used.

## R05 — Investigation only

On November 22, 2026, `npm audit --json --ignore-scripts` exited 1 with **21 findings (11 moderate, 8 high, 2 critical)**. `npm audit --json --ignore-scripts --omit=dev` exited 0 with **zero** findings. All entries below are development-only in the current lockfile. The audit used a temporary cache outside the workspace. Published release manifests and advisory ranges were inspected without installing packages. [Manifest](../../package.json#L19-L35) · [Task #05 risk register](../task05/risk-register.md)

| Severity · dependency · locked version | Advisory floor and recommended resolution |
| --- | --- |
| Critical · direct `vitest@2.1.9` | The critical UI advisory is fixed at 3.2.6 or 4.1.0 on those lines. **Target 4.1.11** to also clear the current mocker advisory and remove Vitest's Tinypool and vite-node paths. Vitest 3.2.6 still depends on `tinypool@^1.1.1`. [Vitest UI](https://github.com/advisories/GHSA-5xrq-8626-4rwp) · [Vitest mocker](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) |
| Critical · transitive `tinypool@1.1.1` via Vitest | **2.1.2** covers both advisory ranges. It is outside current Vitest's `^1.0.1` range. Remove the path via the Vitest upgrade rather than forcing a major override. [Tinypool advisory 1](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) · [Tinypool advisory 2](https://github.com/advisories/GHSA-85c8-ppgw-ccpr) |
| High · direct `vite@5.4.21` | **Target 6.4.4**. The Vite advisories on the current line end at 6.4.3 or earlier. The new release also moves esbuild from `^0.21.3` to `^0.25.0`, excluding the current moderate advisory through 0.24.2. [Vite high advisory](https://github.com/advisories/GHSA-587h-7wmj-h5pm) · [esbuild advisory](https://github.com/advisories/GHSA-67mh-4wv8-2f99) |
| High · transitive `rollup@4.24.0` via Vite | Resolve **4.59.0** or later on 4.x. This fits Vite 6.4.4's `^4.34.9` range. [Rollup advisory](https://github.com/advisories/GHSA-mw96-cpmx-2vgc) |
| High · transitive `glob@10.4.5` via Tailwind → Sucrase | **10.5.0** clears the high CLI advisory and fits Sucrase 3.35.0's `^10.3.10` range. Clearing the separate moderate advisory in place requires 14.0.2 and exceeds that range. Recommend **Sucrase 3.35.1**, which fits Tailwind's `^3.35.0` range and no longer declares glob. Verify removal in the regenerated lockfile. [High glob advisory](https://github.com/advisories/GHSA-5j98-mcp5-4vw2) · [Moderate glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) |
| High aggregate · transitive `minimatch@9.0.5` via glob and `10.2.6` via typescript-eslint | **9.0.7** clears the reported 9.x high ranges. The 10.2.6 path is flagged for the separate moderate range ending below **11.0.1**. Recommend removing the 9.x path with Sucrase 3.35.1 and updating direct **typescript-eslint to 8.73.0**, whose typescript-estree requests `minimatch@^11.0.1`. This remains in the declared typescript-eslint 8.x range and supports the locked ESLint and TypeScript majors. [High minimatch advisory](https://github.com/advisories/GHSA-7r86-cg39-jmmj) · [Moderate minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| High · transitive `brace-expansion@2.0.1` via glob → minimatch 9 | **2.1.6** clears the high ranges and **2.1.7** also clears the reported moderate range. Recommend removing this nested 2.x path with Sucrase 3.35.1. The proposed minimatch 11.0.1 requires the patched `^5.0.12` line. [High brace-expansion advisory](https://github.com/advisories/GHSA-qhr7-859c-m2p7) · [Moderate brace-expansion advisory](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) |
| High · transitive `browserslist@4.24.0` via Autoprefixer and Babel | Resolve **4.28.7** or later on 4.x. The parent ranges admit it. [Browserslist advisory 1](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) · [Browserslist advisory 2](https://github.com/advisories/GHSA-73wf-gq98-2v4g) |
| High · transitive `flatted@3.3.1` via ESLint's cache tooling | Resolve **3.4.2** or later on 3.x. It fits flat-cache's `^3.2.9` range and covers both advisories. [Flatted advisory 1](https://github.com/advisories/GHSA-25h7-pfq9-p65f) · [Flatted advisory 2](https://github.com/advisories/GHSA-rf6f-7fwh-wjgh) |
| High · transitive `picomatch@2.3.1` via file watching and matching tools | Resolve **2.3.2** or later on 2.x. The current parents admit it. Leave the separate patched 4.x instance on 4.x. [Picomatch advisory](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj) |

**Compatibility and next decision.** Published metadata shows Vitest 4.1.11 accepts Vite 6.x, the installed React plugin 4.7.0 accepts Vite 6.x, and the recorded Node 24.13.1 satisfies both engine ranges. These direct upgrades cross majors, so the test configuration, peer resolution, clean install, test suite, type checks, lint, and build need verification in an approved dependency change. Use targeted transitive lockfile resolutions within parent ranges. Reaudit the resolved graph before closing any finding. [Vite metadata](https://registry.npmjs.org/vite/6.4.4) · [Vitest metadata](https://registry.npmjs.org/vitest/4.1.11) · [React plugin metadata](https://registry.npmjs.org/@vitejs%2fplugin-react/4.7.0)

**Compensating controls pending approval.** Run one-shot build and test commands in an isolated no-secrets environment. At the sandbox boundary, deny outbound connections and listening sockets during execution and restrict filesystem writes to disposable output. Restrict tooling inputs and configuration to trusted repository files. These are proposed controls. Actual local tooling exposure was not tested and no dependency mitigation has been applied.
