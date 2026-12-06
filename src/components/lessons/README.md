# PrepFlow

PrepFlow is the animated diagram system behind the Learn tab: isometric 3D blocks with traffic flowing between them, stepped through as a short lesson.

## Parts

| Name                | What it is                                                                 | File                                          |
| ------------------- | -------------------------------------------------------------------------- | --------------------------------------------- |
| **PrepFlow Engine** | Draws the blocks, lines, moving dots, effects and camera in plain SVG      | `scene.ts`                                    |
| **PrepFlow Player** | The page around the diagram: metrics, step dots, side panel, buttons, keys | `LessonPlayer.tsx`, `LessonPlayer.module.css` |
| **PrepFlow Lesson** | The data format a lesson is written in                                     | `types.ts`                                    |

Lessons themselves are data only, under `src/content/lessons/<domain>/<slug>.ts`, registered in `src/content/lessons/index.ts`. A new lesson needs no drawing code.

## What a lesson can use

- **Blocks:** `box`, `hex`, `cyl` (database), `crowd` (users), `laptop`, `phone`
- **Scene pieces:** `zone` (dashed floor region), `panel` (card with rows, per step via `panels`), `queue` (waiting messages, per step via `queues`), `ring` (hash ring)
- **States:** `busy`, `down`, `ok`, `ghost`
- **Dots:** `request`, `response`, `lookup`, `slow`, `heavy`, `health`, `fail`
- **Per step:** `show`, `flows`, `state`, `badges`, `meters`, `metrics`, `note` (`tip` / `insight` / `warn` / `next`), `changed` (rows start with `+ `, `~ ` or `− `)
- **Chapters:** `PROBLEM` (red), `TECHNIQUE` (blue), `SOLUTION` (green), `RECAP` (ink)

## Look rules (agreed, keep them)

- Keep the 3D isometric look. No 2D or flat-cuboid versions.
- Each block has one dark outline around its silhouette; no dark seam lines between top and sides.
- A database shows its icon on the cylinder top only; its name pill is text only.
- Block names sit inside the top face (scaled down if needed, never spilling out).
- Line labels must not cover blocks, chips or captions.
- Never use the CSS class name `outline` in the SVG (Tailwind's `.outline` utility draws boxes).
- No AI/LLM topics in System Design or language-domain lessons.

## Motion

Entering easing `cubic-bezier(.2,.7,.2,1)`. Lines draw in when they first appear, arrivals pop green, failures burst red with a ✕, changed metrics flash, the step rail fills over 0.7 s and the panel slides in by direction. Everything respects `prefers-reduced-motion`.

## PrepFlow with Configuration

A lesson can add a "Try it" control bar to chosen steps, right under the diagram (settings in one row, actions and reset in its title row, a short "What just happened" log below), in the same styles.

Full guide, name list and layout: [PREPFLOW-WITH-CONFIGURATION.md](PREPFLOW-WITH-CONFIGURATION.md). On desktop the diagram is always `--prepflow-stage-h` (600px) tall and the side panel scrolls.

- **Lesson:** `config.controls` lists the controls (`slider`, `stepper`, `choice`, `toggle`, `event`); `config.rules` names a rules module.
- **Step:** `config.set` gives the starting values, `lock` / `hide` limit controls, `try` names the one control to try. Steps without `config` show no card.
- **Rules** (`rules/<lesson>.ts`): pure functions that turn (step, values, runtime) into what the diagram shows, plus `onChange` / `onEvent` / `tick` for timed effects. Register them in `rules/index.ts`.
- **Player:** `useLessonConfig.ts` holds the values (remembered per step), the runtime clock (stops on Pause, resets on step change) and the "What just happened" log; `TryIt.tsx` draws the card.
- **Sync rules:** until the reader touches a control the authored step shows unchanged; after that every number comes from the rules. "changed · reset" returns to the step's setup.
- **Checks:** `npm run check:lessons` (rule checks plus every control combination for contradictions).

## Controls

← / → step · R replay · Space pause · Ctrl/⌘ + scroll zoom · drag to pan · Replay also resets the view.
