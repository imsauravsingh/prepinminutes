---
name: engine-selection
description: Choose the right PrepInMinutes learning engine for each lesson step (PrepFlow diagram, Try It, Board modes, PrepSim, PrepMotion). Use while planning or building a lesson.
---

# Engine selection (owner-approved mapping)

| What the step teaches | Engine |
|---|---|
| Something moves or flows (how it works) | PrepFlow diagram (`show`, `flows`, `state`, `badges`). Load Balancers lesson is the reference. |
| "What happens if…" | Try It (`config`), always on a diagram |
| Compare / differences | Board `columns` (row-by-row reveal, highlighted row) |
| Classify | Board `sort` · "Which would you choose" → Board `pick` · Facts to recall → Board `flip` |
| Practice problem opening (what we build, the numbers) | Board `brief` |
| State that changes over time: queues, memory, data-structure steps, index structures, message sequences | PrepSim `trace` (frames) or `live` (weighted traffic, counters, switches) |
| Motion polish | PrepMotion, never decides content |

Rules: one engine per step (board OR sim OR diagram); mix engines across steps; pick by teaching value, not visual flash; expect PrepSim in ~15–25% of topics; plain text is fine when it teaches best.

If no engine fits a mandatory objective, that is a blocker — do not invent a one-off engine inside a lesson.
