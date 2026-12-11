---
name: blocker-resolution
description: Research-driven, bounded recovery when a PrepInMinutes lesson cannot be built or keeps failing review. Use only after a blocker is recorded with orch.mjs blocker.
---

# Blocker resolution

Budget: one cycle per root cause (the script refuses a second unless something changed), at most 2 research rounds and 3 alternatives — all shared with the topic's budget.

1. **Root cause** in one sentence. Reproduce it. Check `dev-ai/knowledge/` and other topics' blockers: same cause → reuse that answer.
2. **What does the candidate actually need?** Which contract objective is affected; is it MANDATORY, SUPPORTING or OPTIONAL; how much it matters in interviews.
3. **Research** (only if needed): official docs, engineering write-ups, how good interactive learning sites explain it (behaviour only, never their visuals or code). Record sources.
4. **Alternatives (≤3)**: fix the current approach · teach it with another existing engine · simpler explanation · small reusable engine improvement. Compare on candidate value, accuracy, UX, effort, reuse, regression risk.
5. **Choose** the simplest one that keeps every mandatory objective. Never trade away accuracy or a mandatory objective to get unblocked. Prefer a reusable engine fix when several topics share the cause.
6. **Outcome**: RESOLVED · ALTERNATIVE_ACCEPTED (contract revision, if any, uses the one planning correction) · WAITING_DEPENDENCY · NEEDS_APPROVAL (breaking engine/schema change) · DEFERRED. Close with `orch.mjs blocker:close`.
7. **Record** root cause, sources, alternatives, choice and "retry when" in `dev-ai/knowledge/research/<slug>.md`.
