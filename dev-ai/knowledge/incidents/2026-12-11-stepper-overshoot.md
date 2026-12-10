# Incident: "In this lesson" track overshoots the circles (pilot-1)

**Found by:** owner, after the orchestrator marked sync-vs-async-communication COMPLETED_STATIC.

## Defect
On 8-step lessons the stepper's connecting line started before circle 1 and ran past the last circle (21 px on desktop, 7 px on phone). 10–11-step lessons (HTTP, Load balancers) looked right.

## Root cause (shared component, not the lesson)
`.stepper ol::before` and `.rail` used a fixed 4% inset. Circles sit mid-column, i.e. at 50%/N of the width. The 4% only approximates that for N≈12; the gap (50/N − 4)% is hidden behind the 13.5 px circle for N=10–11 (≤ 9 px) but shows for N=8 (2.25% ≈ 21 px). Affected: sync-vs-async-communication, url-shortener (both 8 steps); latent for any lesson with ≤ 9 steps.
Fix: `--steps` on the list; inset `calc(50% / var(--steps))`; progress rail width `calc((100% − 100%/N) × cur/(N−1))`. Default keeps the old 4% if the variable is missing.

## Why the UX reviewer missed it
- It was invoked and did open all 16 screenshots, and drove the step-3 switches — but every screenshot was a 1400×900 / 390×844 **viewport** shot. The stepper sits below 900 px, so it was in **no** desktop screenshot; the reviewer never saw it.
- Its instructions checked the page, not components; nothing asked it to compare with a reference lesson or to confirm it had seen every component.
- It reported PASS instead of NEEDS_EVIDENCE for parts of the page it had not seen.

## Why the orchestrator passed it
- The gate accepted any reviewer `PASS` at the current revision; it never checked *what* the reviewer had inspected.
- `browser-desktop/phone` only checked console errors and horizontal overflow — no component assertions.
- Engine files were not part of a topic's revision, so an engine change would not have invalidated evidence either.

## Changes made
- Shared fix in `LessonPlayer.tsx` / `LessonPlayer.module.css`; all 10 lessons re-checked desktop + phone, stepper aligned everywhere.
- `shoot.mjs`: full-page screenshots, component crops, measured `checkStepper` (±2 px, first and last step, desktop and phone), retry on dev-server 500.
- `components.md`: reference records per reusable component; reference crops in `evidence/_reference/`.
- UX agent + review rubric: page- and component-level checks, compare with reference crops, `inspected` map required, NEEDS_EVIDENCE when full-page shots/crops are missing.
- Gates (`orch.mjs`): UX PASS needs evidence for every required component; shared engine files are hashed into every revision (UX and browser checks go stale on engine changes; content reviews carry over via `contentRevision`); `reopen` command uses the shared refinement budget.
- Tests: 21 control-layer tests (3 new for these rules); the stepper check fails on the old code (verified) and passes on the fix.

## Lesson for the system
A reviewer's PASS is a claim, not evidence. Visual approval needs (1) evidence that covers the whole page, (2) measured assertions for reusable components, and (3) a gate that checks coverage, not just status.
