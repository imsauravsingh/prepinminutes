---
name: browser-validation
description: Deterministic checks for a PrepInMinutes lesson — type check, lesson check, and headless desktop/phone screenshots of every step via the dev preview route. Use after building a lesson and before any review.
---

# Browser validation

Run from the frontend repo root. Each produces a log/screenshot that becomes evidence.

Who runs it: the orchestrator, once per revision, with `dev-ai/scripts/checks.sh <slug> [rules-module]` (a script, so no model tokens). Builders never take screenshots; they run types, their lesson check and `dev-ai/scripts/layout-lint.mjs` only.

1. **types**: `npx tsc --noEmit -p . > dev-ai/evidence/<slug>/<rev>/types.log 2>&1` → PASS when exit 0.
2. **lesson-check**: `node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/<domain>/<slug>.check.mjs` (if the lesson has one), plus `dev-ai/scripts/layout-lint.mjs <slug>` — any FAIL line fails the check. Its LOOK lines go to `look.txt`: the steps the UX reviewer must view.
3. **browser-desktop / browser-phone**: `node dev-ai/scripts/shoot.mjs <slug> <rev>` (dev server must be running on :3000; the route `/login-dev/lesson/<slug>` renders the lesson without sign-in and only outside production). It saves one screenshot per step at 1400×900 and 390×844, plus `report.json` with console errors and overflow checks.
   It also saves `desktop-full.jpg` / `phone-full.jpg` (whole page) and component crops (`*-stepper-step1.png`, `*-stepper-step<last>.png`), and runs the measured component checks (`components` in report.json — e.g. the stepper track must start and end within 2 px of the first and last circle centres).
   PASS only if: every step rendered, no console errors, no horizontal overflow on phone, every component check PASS.
   Viewport screenshots alone are not enough evidence for a UX review: anything below 900 px (desktop) is invisible in them.
4. Record: `node dev-ai/scripts/orch.mjs check <slug> <name> PASS|FAIL --evidence <path>`.

Never record PASS without the evidence file. If a check cannot run (no Chrome, server down), record NEEDS_EVIDENCE.
