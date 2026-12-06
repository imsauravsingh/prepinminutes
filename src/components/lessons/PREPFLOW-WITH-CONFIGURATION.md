# PrepFlow with Configuration

The standard design for every Learn-tab lesson, in any domain: the PrepFlow isometric diagram, plus a "Try it" card on chosen steps where the reader changes the setup and watches the diagram react.

The Load Balancers lesson (`src/content/lessons/system-design/load-balancers-traffic.ts`) is the reference. A new lesson copies its structure; it never needs drawing code.

## Names

| Name                            | What it is                                                                               | File                                                |
| ------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **PrepFlow with Configuration** | The whole design: diagram, step panel, Try it card, fixed layout                         | this folder                                         |
| **PrepFlow Engine**             | Draws blocks, lines, moving dots, effects and the camera (plain SVG)                     | `scene.ts`                                          |
| **PrepFlow Player**             | The page around the diagram: metrics, step rail, side panel, buttons, keys, fixed layout | `LessonPlayer.tsx`, `LessonPlayer.module.css`       |
| **PrepFlow Lesson**             | The data format a lesson is written in                                                   | `types.ts`                                          |
| **PrepFlow Rules**              | Pure functions that turn the reader's settings into what the diagram shows               | `rules/<lesson>.ts`, registered in `rules/index.ts` |
| **PrepFlow Config state**       | Values per step, runtime clock, "What just happened" log                                 | `useLessonConfig.ts`                                |
| **Try it card**                 | The controls card inside the step panel                                                  | `TryIt.tsx`                                         |
| **Rule checks**                 | Tests for a rules module, including every control combination                            | `rules/<lesson>.check.mjs`, `npm run check:lessons` |

## Layout (same on every step and every lesson)

- Desktop (wider than 1100px): the diagram area is always `--prepflow-stage-h` (600px) tall, whether or not the step has a Try it card. The side panel matches the diagram card's height and scrolls inside itself.
- The camera fits each step's visible blocks into that fixed area, so the picture never squeezes on short steps.
- 1100px and narrower: diagram and panel stack; full screen fills the screen.
- To change the height for all lessons, change `--prepflow-stage-h` in `LessonPlayer.module.css` only.

## Building a new lesson

1. **Story, 8–12 steps:** PROBLEM → TECHNIQUE → SOLUTION → RECAP. Each step changes one thing in the picture.
2. **Nodes:** place every block the lesson will ever show on the `u`/`v` grid (see `README.md` for shapes, states, dots). Keep the layout readable on the step that shows the most.
3. **Steps:** for each, `show`, `flows`, `state`, `badges`, `meters`, `metrics`, a short `note`, and `changed` rows (`+ ` added, `~ ` changed, `− ` removed).
4. **Controls** (`config.controls`), at most about 6, from: `slider` (fixed values), `stepper` (min–max), `choice` (pills), `toggle` (on/off), `event` (one-off action like "Crash a server").
5. **Rules module:** `initRuntime`, `isIdle`, `resolve(step, values, runtime) → { view, summary }`, `disabled`, `onChange`, `onEvent`, `tick`, `format`. Numbers come from a small model, never typed per combination. Register it in `rules/index.ts`.
6. **Per-step config** on the steps that teach a lever: `set` (starting values matching the authored step), `lock` / `hide` for controls not yet taught, `try` with the one control to try and a one-line hint. Steps without `config` show no card.
7. **Checks:** write `rules/<lesson>.check.mjs` (key cases plus all combinations without contradictions) and add it to `check:lessons`.
8. **Verify in the browser:** every step at desktop width, every control, Pause/Play, Back/Next memory.

## Behaviour rules

- Until the reader touches a control, the authored step shows unchanged; after that every number comes from the rules. "changed · reset" returns to the step's setup.
- Values are remembered per step. The runtime clock ticks every 0.25 s, stops on Pause and resets on step change.
- The log keeps the latest 5 rows.
- Captions, badges and metrics must never contradict each other or the log.

## Look rules

Same as `README.md`: keep the 3D isometric look, one dark outline per block, database icon on the cylinder top only, no CSS class `outline`, reuse the existing tokens and styles. Reference sites are for behaviour only, never for visuals.
