---
name: orchestrate
description: Run the PrepInMinutes lesson factory as the Master Orchestrator. Use when asked to build, continue or resume lessons for the active curriculum domain, or to run the dev-ai pilot. The main session is the orchestrator; it starts subagents, routes work and decides completion only through dev-ai/scripts/orch.mjs.
---

# Orchestrate (main session only)

Claude Code subagents cannot start other subagents, so the main session is the orchestrator. Every state change goes through the control script; you never mark progress by hand.

`O = node dev-ai/scripts/orch.mjs` — exit codes: 0 ok · 1 gates not passed · 2 bad input · 3 budget exhausted · 4 refused/stale · 5 blocker retry refused. Never work around a non-zero exit: it is the rule doing its job.

## Session start
1. `O status` — which domain is active (owner-selected). No active domain → ask the owner; never pick one.
2. Read `dev-ai/state/handoff.md` and resume unfinished topics before starting new ones. `O session:start`.
3. Load the domain's topic list (sidebar order). Skip topics already COMPLETED_STATIC.

## Per topic (bounded lifecycle)
1. **Classify** A concept · B interactive · C complex · D practice. `O topic:start <slug> --type T --domain D` (resumes if it exists — budgets carry over).
2. **Plan**: `O invoke <slug> learning-architect --task plan` → subagent `learning-architect`. Read its draft contract; fix obvious gaps yourself; `O contract <slug> dev-ai/contracts/<slug>.draft.json` (frozen; a second freeze is the one allowed correction).
3. **Build**: `O invoke <slug> lesson-engineer --task build` → subagent. Engine changes: only small, backward-compatible; anything breaking → NEEDS_APPROVAL to the owner.
4. **Deterministic checks**: `O revision <slug>`, then run `browser-validation` and record each: `O check <slug> <name> PASS|FAIL --evidence <file>`. Broken build → back to the engineer once before any reviewer runs.
5. **Review in parallel** — give the UX reviewer the full-page shots, every step shot, the component crops and `dev-ai/knowledge/components.md`. A reviewer's PASS is not evidence by itself: the gate requires the UX result to list every required component with the file inspected, and the browser checks include measured component assertions.
   Run them (max 3 at once, same revision): invoke `technical-reviewer`, `candidate-reviewer`, `ux-interaction-reviewer` with the revision, file list, contract and screenshot paths. Save each JSON to `dev-ai/evidence/<slug>/<rev>/<agent>.json`; `O result <slug> <agent> <file>`.
6. **Consolidate**: dedupe findings, settle conflicts (authoritative source > deterministic check > opinion; one `O round <slug> arbitration` max). One combined fix task.
7. **Refine**: `O round <slug> refinement` (2 total, ever) → engineer fixes → new revision → re-run checks → re-review only what changed.
8. **Decide**: `O gates <slug>`. Exit 0 → `O complete <slug>`. Otherwise: blocker (skill `blocker-resolution`), or stop if the script stopped it. Stop refining the moment gates pass.
9. **Persist**: research notes, gallery entry, `O handoff`.

## Routing
- Every topic: learning-architect, lesson-engineer, the 3 reviewers.
- `blocker-resolver` only on a recorded blocker. Research inside planning only when facts are uncertain (type C usually).
- Pass each subagent only its task, the contract and file paths — not the whole conversation.

## Engine changes
Shared engine files are hashed into every topic's revision, so an engine change makes all earlier visual evidence stale. After an engine change: re-run `shoot.mjs` on every lesson using the component; reopen affected completed topics with `O reopen <slug> --reason "..."` (uses one of their 2 refinement rounds) and re-review.

## Checkpoints and limits
- After each sidebar section: run all lesson checks, commit, push to `feature/claude-phase-2` only. Never main/develop, never force (the guard hook blocks it anyway).
- No database writes until the owner approves the domain (guard hook blocks seeding/migrations).
- Domain done → completion report, list other domains with a recommendation, ask the owner. Never start the next domain yourself.
- Session budget used → `O handoff` and stop scheduling work.
