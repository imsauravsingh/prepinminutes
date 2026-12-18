# dev-ai — PrepInMinutes lesson factory (lean v1)

Builds Learn-tab lessons domain by domain, with independent review and hard limits.
Owner decides: which domain, major architecture/product changes, database integration, merges to main/develop.

## Pieces

| Layer          | What                                                                                                                        | Where                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Orchestrator   | the main Claude session following the `orchestrate` skill (subagents cannot start subagents in Claude Code)                 | `.claude/skills/orchestrate`                                            |
| 6 subagents    | learning-architect · lesson-engineer · technical-reviewer · candidate-reviewer · ux-interaction-reviewer · blocker-resolver | `.claude/agents/`                                                       |
| 7 skills       | learning-contract · engine-selection · lesson-build · browser-validation · review-rubric · handoff · blocker-resolution     | `.claude/skills/`                                                       |
| Control layer  | budgets, revisions, stale evidence, gates, blockers, no-progress stop, domain selection                                     | `dev-ai/scripts/orch.mjs`, `dev-ai/config.json`                         |
| Guard hook     | blocks DB writes/migrations, Neon, pushes to main/develop, force-push                                                       | `dev-ai/guards/guard.mjs`, `.claude/settings.json`                      |
| Browser checks | every step, desktop + phone, console errors, overflow                                                                       | `dev-ai/scripts/shoot.mjs`, route `/login-dev/lesson/<slug>` (dev only) |
| State          | domain registry, topics, contracts, evidence, handoff                                                                       | `dev-ai/state`, `dev-ai/contracts`, `dev-ai/evidence`                   |
| Knowledge      | research notes, engine registry, patterns                                                                                   | `dev-ai/knowledge`                                                      |

Old 13 roles → here: Curriculum Planner + Research + Learning Architect = learning-architect · Lesson Implementation + Engine & Architecture = lesson-engineer · Interaction & Simulation folded into ux-interaction-reviewer · QA & Performance = shoot.mjs + tsc + checks · Knowledge & Progress = orch.mjs + handoff skill.

## Completion = all gates, current revision

contract · automated checks (types, lesson-check, browser-desktop, browser-phone) · each required reviewer PASS · every objective MET (candidate reviewer) · no open CRITICAL/HIGH · no open blocker. Any code change makes earlier evidence stale. Missing evidence never counts as a pass.

## Limits (config.json)

Per topic: planning 1 + 1 correction, research 2, alternatives 3, approaches 2, refinement 2, arbitration 1, blocker 1 cycle per root cause; invocations A 10 · B 13 · C 16 · D 14. Per session: 60 invocations. Same finding returning twice after a fix → STOPPED_NO_PROGRESS. Budgets live in files, so a new session or a different agent never resets them.

## Run

- Tests: `node --test dev-ai/test/`
- Status: `node dev-ai/scripts/orch.mjs status [slug]`
- Start work: open Claude Code in this repo and say "run the orchestrate skill".

## Known limitations (honest)

- Token and wall-clock limits cannot be measured or interrupted by Claude Code; budgets are counted in agent invocations and rounds instead.
- The orchestrator calling `orch.mjs` is an instruction, not a sandbox: the script enforces every rule it is asked about, and the guard hook hard-blocks the dangerous commands, but a session that skips the script entirely is only caught at review/commit time.
- The guard hook applies to Claude sessions opened in this repo (project settings).
- Candidate review is an AI proxy, not measured learning with real users.
- No background running: work happens while a session is open; `handoff.md` carries it to the next.
