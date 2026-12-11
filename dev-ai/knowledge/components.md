# Component references (visual validation)

Before a UX PASS, compare each component below against its reference lesson's crop. Same component = same behaviour; intentional differences are listed under "Variations". Measured checks run in `dev-ai/scripts/shoot.mjs` (COMPONENT_CHECKS) and fail the browser check automatically.

| Component (id) | Reference lesson | Expected | Responsive | Variations | Acceptance | Automated |
|---|---|---|---|---|---|---|
| Lesson header (`header`) | http-https-tls | crumb, title, one-line subtitle, time/level/steps pills right-aligned | pills wrap under title on phone | — | no clipping; subtitle ≤ 2 lines desktop | overflow only |
| Metric tiles (`metric-tiles`) | http-https-tls | 2–4 tiles, coloured left edge, "?" before the step that sets them | 2 per row on phone | values may be baseline; must say so if a sim changes them | labels readable; no wrap mid-number | — |
| Stage controls (`stage-controls`) | load-balancers-traffic | Replay / Pause / Full screen top-right, never over content | icons only on phone | PrepSim adds speed radiogroup in its head | nothing hidden under them | — |
| Step panel (`step-panel`) | http-https-tls | STEP n / N, tag pill, title, 2–4 paragraphs, note, Back/Next | below stage on phone | — | Next label names the next step | — |
| You'll learn (`learn-list`) | http-https-tls | ticks advance with steps, never un-tick going forward | — | — | `learned` non-decreasing | lesson check |
| In this lesson stepper (`stepper`) | http-https-tls (10 steps); verified also at 8 and 11 | track and progress rail run exactly from the first circle centre to the last; circles on one line; labels centred under circles | same rules at 390 px | step count 8–11 | line ends within 2 px of first/last circle centre on desktop and phone, first and last step | `checkStepper` |
| Board (`board`) | requirements-engineering (columns), url-shortener (brief) | 3D cards, tokens only, guided "Next point" control visible | prompt and controls wrap on phone | mode-specific | no clipped control (known issue on phone columns, see backlog) | — |
| PrepSim (`prepsim`) | url-shortener | head with title + speed, counters as 3D cards, "illustrative" label | stacks, dots hidden on phone | trace vs live | no dev warnings; switches update counters/diagram/note | — |
| Diagram (`diagram`) | load-balancers-traffic | isometric blocks, readable labels | scales down; long u-spread gets tiny | — | labels ≥ ~8 px on phone or a Full screen hint | — |

Reference crops: `dev-ai/evidence/_reference/` (desktop and phone stepper of http-https-tls after the 2026-12-11 fix).
| stage (every step) | measured in shoot.mjs checkStage | floating labels ≥ 7.5 px, stage buttons not cut off left/right, Try It hint ≥ 160 px |
