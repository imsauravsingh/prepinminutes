# Session handoff

Written 2026-12-11T13:07:16.419Z · session s-1796970063703 · 50 invocations used

| Topic | Type | Status | Revision | Invocations | Refinement | Open HIGH+ | Open blockers |
|---|---|---|---|---|---|---|---|
| availability-reliability-durability | B | COMPLETED_STATIC | e04e861328 | 9/13 | 1/2 | 0 | 0 |
| caching-fundamentals | B | COMPLETED_STATIC | 38278a8176 | 5/13 | 0/2 | 0 | 0 |
| consistent-hashing | C | COMPLETED_STATIC | c8e484a392 | 15/16 | 2/2 | 0 | 0 |
| horizontal-vs-vertical-scaling | B | COMPLETED_STATIC | a7e16cd39a | 12/13 | 2/2 | 0 | 0 |
| latency-vs-throughput | B | COMPLETED_STATIC | 0e61fb5148 | 12/13 | 2/2 | 0 | 0 |
| spof-redundancy | B | COMPLETED_STATIC | 2f60ce874c | 10/13 | 1/2 | 0 | 0 |
| sql-vs-nosql-modeling | C | COMPLETED_STATIC | e0a7694a16 | 5/16 | 1/2 | 0 | 0 |
| stateful-vs-stateless | B | COMPLETED_STATIC | 64ead878bc | 9/13 | 1/2 | 0 | 0 |
| sync-vs-async-communication | A | COMPLETED_STATIC | 3e376f00bd | 8/10 | 2/2 | 0 | 0 |

Resume: run `node dev-ai/scripts/orch.mjs status <slug>` for each unfinished topic; budgets carry over.

## Notes for the next session (2026-12-11)
- Fundamentals: 15/16 done. Next: cdn-edge-caching (not started). Then checkpoint, then Intermediate.
- New flow: builder reads dev-ai/knowledge/authoring-kit.md, no screenshots; orchestrator runs `dev-ai/scripts/checks.sh <slug> [rules]`; content review = one agent (tech + candidate); UX = `orch ux:auto` when look.txt is empty, else UX agent on flagged steps only; after fixes, `orch carry` passing reviewers.
- Measure the CDN topic's tokens on the progress board and compare with the targets in the orchestrate skill.
- Owner decision pending: candidate lens (apply after token plan is verified) and the widget slot for custom UIs (needs approval) — plan in dev-ai/knowledge/lesson-design-plan-demo.html.
- Local run: frontend `npm run dev` (webpack), backend `npm run dev` in prepinminutes-backend (port 8787, Neon dev DB).
