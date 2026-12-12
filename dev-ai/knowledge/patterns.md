# Learning patterns that worked

- Practice problems open with Board `brief`: what we build, long→short example, jobs, scope, then interviewer-question cards that zoom open with worked numbers and "what it decides". (url-shortener, owner approved 2026-12-11)
- Live PrepSim with switches is the clearest way to show cache hit/miss and failure what-ifs. (url-shortener)
- Comparisons go in Board `columns` with row-by-row reveal, not prose.
- Visual review needs full-page shots + component crops + measured component checks; a viewport screenshot hides everything below the fold (incident 2026-12-11).
- Reviewer marked a component PASS with "not exercised" evidence (consistent-hashing UX re-review); orchestrator inspected the screenshots itself. Gate improvement: reject inspected entries whose evidence names no file.
- A visual fix must be reviewed for the regressions it can cause (label boost covered other labels); measured checks must compare against the normal-size baseline so they flag only what the change introduced.
- Shared engine files never count as topic content, even if a contract lists them (content hash excludes config.sharedFiles).

## Owner's lesson pattern (default for new System Design lessons, since 2026-12-12)
One worked case runs through the whole lesson (the shop: checkout, orders, payments…). About 8 steps:
1. `overview` "Start here" (PROBLEM): the question, 3–4 options with trade-offs, 3–4 stages, one scenario pair with an exercise.
2. Middle (TECHNIQUE, 4–5 steps), by teaching value: `exchanges` + `board:columns` (compare) · `exchanges` + `explain` (reason through 3–4 cases) · `sim` trace/live, or `simChapters` when 2–3 sims explain one decision. One isometric diagram step only where the topology IS the lesson.
3. `compare` "Choose" (SOLUTION): 4 scenarios → signal, best fit, rationale with the accepted cost, what would change it.
4. `exchanges` + `explain` "Interview answer" (RECAP): a `wide` final-design topology + 2 focused ones; explain cards in the order Evidence → Decision → Change the choice → Interview answer.
No sort/flip/plain pick boards: explain cards and compare replace them. Contract `steps[].engine` uses these names.
