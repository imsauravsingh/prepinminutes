---
name: review-rubric
description: Shared review criteria and the exact result JSON for PrepInMinutes lesson reviewers (technical, candidate, UX & interaction). Use when reviewing a lesson revision.
---

# Review rubric

Review the **revision given in the task**. Evidence or it did not happen: cite the step number, file:line or screenshot path for every finding.

## Technical
Facts, numbers (recompute), units, terminology, trade-offs, real-world examples, assumptions stated, illustrative metrics labelled, engines reused rather than duplicated, engine changes backward-compatible.

## Candidate
Learning order, cognitive load, clarity at beginner and mid level, every contract objective MET/NOT_MET against its acceptance criterion, interview readiness (what/why/how/when/limits/trade-offs/real system), misconceptions addressed, nothing that wastes the candidate's time.

## UX and interaction
Design tokens only, 3D card look, hierarchy, no overlap/clipping, phone layout, controls discoverable, keyboard/focus, reduced motion, animation teaches. Interactive steps: each config/switch updates the right parts, reset works, numbers consistent.

## Severity
CRITICAL wrong or broken in a way that teaches something false or blocks the lesson · HIGH breaks an objective or a required interaction · MEDIUM noticeably worse, objective still met · LOW polish · SUGGESTION optional idea.
PASS = no CRITICAL/HIGH and every objective in your area met. Missing evidence = NEEDS_EVIDENCE.

## Result JSON (final message, nothing else)
```json
{
  "status": "PASS|FAIL|NEEDS_EVIDENCE|NOT_APPLICABLE",
  "revision": "<from task>",
  "summary": "two sentences",
  "objectives": { "O1": "MET|NOT_MET" },
  "findings": [
    { "severity": "HIGH", "category": "accuracy|clarity|coverage|layout|a11y|interaction|engine", "objective": "O2", "step": 3,
      "expected": "...", "actual": "...", "evidence": "step 3 screenshot / file:line / source URL", "fix": "..." }
  ],
  "reason": "only for NOT_APPLICABLE"
}
```
Do not repeat a finding in different words. Do not ask for redesigns once acceptance criteria are met.
