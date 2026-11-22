# Task #01 baseline weaknesses

These observations describe the Task #01 snapshot. Links identify corresponding sections in the current tree. For original source lines, use `git show 92d6e97:<path>`.

## Confirmed by direct execution

1. **Explanation validation accepts incorrect facts.** The baseline validator accepted `Room 999 is unavailable at 18:00 because it is blocked.` for an actual Science 110 overlap at 10:10–10:50. It checks message size, sentence count, and availability keywords. It does not compare the room, requested times, or reason with the input. This is a validator gap. The built-in overlap template itself uses the supplied room and times. A regression test can assert that the incorrect explanation is rejected and the current correct template is accepted. [`src/explainAvailability.ts` lines 105–139](../../src/explainAvailability.ts#L105-L139)
2. **The evaluator and the text boundaries disagree on `24:00`.** `checkAvailability(1380, 1440)` returned available. The form parser returned `null` for `24:00`. Building an explanation from the valid numeric result produced an end time of `24:00`, which led to the fallback. The evaluator permits minute 1440 as an end time; both text validators reject it. Confirm the intended midnight policy before setting a cross-layer regression expectation. [Current evaluator range](../../src/availability.rules.ts#L43-L48) · [Later midnight fix](../task07/part-a.md#r02--implemented) · [`src/availability.ts` lines 22–27](../../src/availability.ts#L22-L27) · [`src/explainAvailability.ts` lines 69–87](../../src/explainAvailability.ts#L69-L87)

The inputs and actual outputs are in [`check-output/direct-node-checks.txt`](check-output/direct-node-checks.txt).

## Supported by source inspection

3. **Two tests do not reach the adapter failures named in their descriptions.** The throw test asserts the fallback constant without running the explanation pipeline. The empty-output test supplies an inconsistent status and reason code, causing input validation to reject it before the adapter runs. A targeted test would use valid input and force the adapter to throw or return an empty explanation, then assert the fallback. [`src/explainAvailability.test.ts` lines 315–337](../../src/explainAvailability.test.ts#L315-L337) · [`src/explainAvailability.ts` lines 198–213](../../src/explainAvailability.ts#L198-L213)
4. **Agent instructions describe a superseded test baseline.** `AGENTS.md` lists two test files and a skipped blocked-room assertion. The active wrapper already accepts the optional `blocked` parameter, there is an enabled regression test for it, and the active explanation tests are in a third file. The stale instructions could cause duplicate implementation work. Baseline `AGENTS.md` lines 44–60 (`git show 92d6e97:AGENTS.md`) · [`src/availability.ts` lines 30–43](../../src/availability.ts#L30-L43) · [`src/availability.blocked.test.ts` lines 41–45](../../src/availability.blocked.test.ts#L41-L45)

## Requires additional testing

5. **An earlier explanation can be published after a new submission.** Form changes and submissions clear the explanation state, but they do not invalidate the request ID. The 300 ms callback can publish its captured input under the newer confirmed result. A browser or component test should start explaining an available slot, submit a conflicting slot before the timer fires, then verify that only the latest result and any explanation for that result are shown. This timing path was inferred from the code. Responsive layout and live-region announcements also need browser or assistive-technology verification. [`src/App.tsx` lines 43–99](../../src/App.tsx#L43-L99) · [`src/App.tsx` lines 239–327](../../src/App.tsx#L239-L327)
