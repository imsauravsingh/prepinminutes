# Backlog (non-blocking findings from verified topics)

## Engine (affects many lessons — fix once, then regression-check all lessons)
- PrepSim: dot ids restart at 0 when the animation effect re-runs → duplicate React keys (dev "Issues" badge). Fix: id counter in a ref. (`src/components/sim/PrepSim.tsx`) — from sync-vs-async-communication UX review.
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
