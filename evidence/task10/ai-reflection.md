# AI reflection

I used ChatGPT to understand the assignment and write prompts. For work in the repository, I used Codex with GPT-6.2 Sol, first at High reasoning and later at Medium. Codex had the assignment requirements, AGENTS.md, source files, acceptance criteria, and evidence from earlier tasks.

One useful suggestion was to add a typed reasonCode. Before this change, the explanation used regex to guess the reason from the message text. Now the checker gives the reason code directly, so a change in wording does not change the explanation chosen. AI also raised a possible problem that the evidence did not support. Bug B changed the booking list in a historical file. Codex checked the active code and showed that the list stayed the same after an overlap check.

Codex ran the commands and recorded the results. My role was to review its reports and approve changes. There were 75 passing tests at the start and 82 at the end. For R02, the approved policy set 23:59 as the latest end time, and Codex ran tests that confirmed 23:59 still works and 24:00 is rejected. For R05, the dependency updates brought the full npm audit from 21 findings to zero. The release decision was still CONDITIONAL for a classroom demo because the passing Node tests did not verify the browser experience.

AGENTS.md made the work more consistent by listing the commands, setting clear limits, and requiring human review. It also prohibited risky actions such as using secrets or deploying the app. The project still needs a README, desktop and mobile browser checks, and better checks for explanation accuracy, timing, and failures.
