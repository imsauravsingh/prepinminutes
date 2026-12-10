---
name: handoff
description: Save and resume PrepInMinutes dev-ai progress across sessions. Use at the end of a session, when the session budget runs out, or at the start of a session to pick up where work stopped.
---

# Handoff

End of session:
1. `node dev-ai/scripts/orch.mjs handoff` → writes `dev-ai/state/handoff.md` (every topic, status, revision, budgets, open findings and blockers).
2. Append to it, under "Notes": what was in flight, the next action per topic, decisions waiting on the owner.
3. New research → `dev-ai/knowledge/research/<slug>.md`; reusable lessons learned → `dev-ai/knowledge/patterns.md`; engine changes → `dev-ai/knowledge/engines.md`.

Start of session: read `handoff.md`, then `orch.mjs status <slug>` for each unfinished topic. Budgets and counters carry over; a new session never resets them. Do not redo COMPLETED_STATIC topics unless the curriculum or an engine they use changed.
