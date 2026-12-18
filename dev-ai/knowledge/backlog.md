# Backlog (non-blocking findings from verified topics)

## Engine (affects many lessons — fix once, then regression-check all lessons)
- ~~PrepSim: dot ids restart at 0 when the animation effect re-runs~~ FIXED 2026-12-12 (id counter in a ref).
- Board `columns` on phone: "Next point" button clipped, prompt cut; wrap prompt and controls on narrow widths. (`Board.tsx` / CSS)
- PrepFlow on phone: wide diagrams shrink labels to ~4–5 px; consider a "Tap Full screen to read labels" hint or a minimum scale.
- Step metric tiles can't follow PrepSim live switches; tiles show the healthy baseline only.

## Lesson: sync-vs-async-communication (COMPLETED_STATIC at 6f6593f28d)
- MEDIUM pick step shows verdicts before the candidate commits ("Decide first, then tap").
- MEDIUM step 4: say "numbers are illustrative".
- MEDIUM step 3: label header tiles as the healthy baseline.
- LOW: hop wording (10 ms round trip per link), "assume at-least-once", sync failure row wording, `learned` counter non-decreasing, switches are exclusive, split step-6 stages, step-2 availability before explanation, "a queue does not give exactly-once".

## Tooling
- `npm run check:lessons` fails on requirements-engineering.check.mjs (`@/` alias not resolved without the ts-resolve loader). Pre-existing; add `--import ./src/components/motion/test/ts-resolve.mjs` to that script.

## Review tooling
- Reference crops exist only for the stepper; add crops for header, tiles, stage controls, step panel, board, PrepSim and diagram so every component comparison is against a picture (UX re-review 2026-12-11 noted "no crop in _reference").
- Try It head on phone squeezed the hint to one word per line once the reset pill / event button appeared (found by UX review of scaling, 2026-12-11). Fixed in shared CSS (.tryHead wraps, hint flex-basis 220px); affected load-balancers too. Add a measured shoot.mjs check: after changing a control, hint width >= 200px on phone.
- Try It log (.tryLog max-height 64px) hides the end of long summaries on phone (scaling UX review, LOW).
- Ring labels on phone stay ~8px whatever the ring size (scene fits the ring to stage width and scales labels down). Needs an engine-level minimum label scale; Full-screen hint used meanwhile (consistent-hashing).

## Closed 2026-12-11 (phone fixes)
- Board columns phone header/clipped Next point: FIXED (shared CSS).
- Tiny phone diagram/ring labels: FIXED for floating labels (label boost). Still small: labels drawn inside blocks (e.g. "App 1" on block tops) — needs a layout change, kept open.
- Try It log hiding the end of results on phone: FIXED.
- Phone layout for crowded diagram steps (labels stay small because enlarging would collide). shoot.mjs marks them "boost capped by crowding". As of 2026-12-11: sync 6; scaling 2,3,4,7; url-shortener 5; intro 4–11; load-balancers 1,2,4,6–9; requirements 8; back-of-envelope 4–6; client-server 4; dns 3,8. Needs an owner decision (per-step phone layout vs. simpler phone diagrams vs. accept + Full screen).

## caching-fundamentals (completed 38278a8176) — open MEDIUM polish, non-blocking
- Step 2 Board: Browser row says "fastest of all" while the text says in-process is fastest — align the wording.
- Step 7 stampede sim: "spread expiry" shows ~14% reaching the database vs ~2% normal, which reads as worse; spread expiry protects many keys expiring together, not one hot key. Reframe the switch or its note; counters are shares, not queries/s.
- Step 7 phone: switches sit ~760 px down inside the PrepSim scroller (existing PrepSim phone pattern); consider a scroll hint.

- (2026-12-11, Intermediate run) Diagram engine `fit()` in src/components/lessons/scene.ts frames at least 560×340 px, so on a ~330px phone stage every diagram renders at ~0.55 scale (node labels ~6px). Engine-wide, not lesson-fixable; changing it alters every lesson's visuals → needs owner approval. Proposal: minW = max(360, stage aspect-based) on narrow stages.

## 2026-12-12 Intermediate run (9 topics), open items
Need an owner decision (changes existing lessons):
- Four-column `columns` boards split words on phone ("Databas/e"). New lessons use short cell text; acid-transactions, caching-fundamentals, data-serialization and sql-vs-nosql still show it.
- `wide` topology pictures render very small text on phone (readable only in Full screen).
- `simChapters` on phone: the tab row, instructions and Continue bar leave little of the sim above the fold.
Follow-up work, not decisions:
- Topics 3-11 of Intermediate and older overview-first lessons were never shot by a runner that could pass the intro page or see dev errors. shoot.mjs does both now: rerun them.
- New layout-lint LOOK lines (blocks drawn close together) in api-gateway, message-queues, monolith, acid, event-driven and spof lessons.
- `pick` boards with `start` set FAIL lint in horizontal-vs-vertical, spof and sync-vs-async; one callout in load-balancers. Pre-existing.
- layout-lint cannot load lessons that import values through `@/components`.
- layout-lint now also reports edge labels hidden behind a box or cut off at the canvas in topology pictures. Older lessons with it: api-gateway step 8 ("1 call"), message-queues step 7 ("Processed keys"), service-discovery step 8 ("payments:8080", "last-known").
