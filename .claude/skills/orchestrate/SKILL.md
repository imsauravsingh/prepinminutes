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
4. **Deterministic checks**: `dev-ai/scripts/checks.sh <slug> [rules-module]` computes the revision, runs types, lesson check + layout lint and the screenshots once, and records all 4 checks. Builders never take screenshots. Broken build → back to the engineer once before any reviewer runs.
5. **Review in parallel** — Content: one agent run doing technical + candidate (two result files). UX: if `look.txt` is empty, glance at `phone-full.jpg` yourself (one scaled read) and record `O ux:auto <slug> --report <dir>/report.json --look <dir>/look.txt` instead of starting the UX agent. Otherwise — give the UX reviewer report.json, the full-page shots, the stepper crops, `look.txt` (the only step shots it opens, plus steps using an engine/mode no completed lesson uses) and `dev-ai/knowledge/components.md`. A reviewer's PASS is not evidence by itself: the gate requires the UX result to list every required component with the file inspected, and the browser checks include measured component assertions.
   Run them (max 3 at once, same revision): invoke `technical-reviewer`, `candidate-reviewer`, `ux-interaction-reviewer` with the revision, file list, contract and screenshot paths. Save each JSON to `dev-ai/evidence/<slug>/<rev>/<agent>.json`; `O result <slug> <agent> <file>`.
6. **Consolidate**: dedupe findings, settle conflicts (authoritative source > deterministic check > opinion; one `O round <slug> arbitration` max). One combined fix task.
7. **Refine**: `O round <slug> refinement` (2 total, ever) → engineer fixes → `checks.sh` → only reviewers with open findings re-review, told "re-review" and given the changed steps. A reviewer that already PASSED with no open findings is not re-run: `O carry <slug> <reviewer> --reason "..."` (refused unless all checks pass at the new revision).
8. **Decide**: `O gates <slug>`. Exit 0 → `O complete <slug>`. Otherwise: blocker (skill `blocker-resolution`), or stop if the script stopped it. Stop refining the moment gates pass.
9. **Persist**: research notes, gallery entry, `O handoff`.

## Token budget (owner's rule: finish every domain without burning tokens)
- Screenshots and image reads are the most expensive thing an agent does: only `checks.sh` takes screenshots; only the UX reviewer opens them, and only the `look.txt` steps + full-page shots.
- Orchestrator context is the hidden cost: every call re-reads the whole conversation. Run each sidebar section in a fresh session (write `O handoff` at the end of a section), keep agent reports short, and never paste agent transcripts.
- Target per topic: architect ≤ 50k, builder ≤ 130k, content review ≤ 60k, UX 0 (auto) or ≤ 60k. Check the token board after each topic; a topic over 350k gets a one-line note in `backlog.md` explaining why.
- Briefs stay short: slug, contract path, one or two pattern lessons, file scope, known pitfalls. No conversation history.
- Fix rounds: one combined fix task; re-review only reviewers with open findings; carry the others.
- Check "Where the tokens go" in `dev-ai/state/progress.html` after each topic.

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
