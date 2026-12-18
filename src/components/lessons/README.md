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
- **States:** `busy`, `down`, `ok`, `ghost`. A ghost is on screen only while traffic or a badge is on it; otherwise the engine leaves it out (`layout.ts`)
- **Arrows that fan out:** give the links of one block `branch: true`; they leave on one line and turn at the same point. `via` sets a route by hand
- **Room:** keep 6 grid units or more between linked blocks, 10 when a branching arrow ends there, so the arrow and its head show
- **Dots:** `request`, `response`, `lookup`, `slow`, `heavy`, `health`, `fail`
- **Per step:** `show`, `flows`, `state`, `badges`, `meters`, `metrics` (one shared design: a row of labelled figures, `.metrics` in `LessonPlayer.module.css`), `note` (`tip` / `insight` / `warn` / `next`), `changed` (rows start with `+ `, `~ ` or `− `)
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

## Buttons (one rule for every engine)

Back and Next sit in one bar on top of the content card (`LessonBar.tsx`), with the card's tools (replay, pause, step,
full screen) on the right. Next is light green. The side panel holds explanation and progress only.

A lesson author writes no button code. A new interactive component must not draw its own Back or Next: take the
`control` (Reveal) prop, list its points in `subSteps.ts`, and the bar walks them. Tabs and cards stay tappable. An
engine with its own levels (PrepWorkflow) renders `LessonBar` itself and walks the levels with the arrow keys too.

## Controls

← / → step · R replay · Space pause · Ctrl/⌘ + scroll zoom · drag to pan · Replay also resets the view.


## PrepCompare

Use `step.compare` for a decision where the right choice depends on the workload.
Each branch gives the candidate a scenario, the deciding signal, a choice and a condition
that would change it. Use distinct scenario titles. Several branches can lead to the same choice.
For a side-by-side feature matrix on an overview, use `overview.options`.

For example, a read-scaling lesson can supply this field on its Choose step:

```ts
compare: {
  subject: "Catalog reads",
  question: "Which work is saturating the database?",
  cases: [
    {
      title: "Repeat requests for popular items", signal: "Reusable hot reads",
      bestFit: "Cache", situation: "Most shoppers open the same ten descriptions.",
      rationale: "Cache hits avoid repeating database reads.",
      reconsider: "Revisit expiry and invalidation if edits must appear immediately.",
    },
    {
      title: "Many distinct lookups", signal: "Read load across the catalog",
      bestFit: "Read replica", situation: "Lookups rarely repeat and the primary is saturated.",
      rationale: "A replica can serve reads for many different items.",
      reconsider: "Route reads that need the latest write to a current source.",
    },
  ],
}
```

For a branch with a meaningful two-party exchange, add an `exchange` using
`ExchangeDiagram`. Set `caller`, `service`, `name`, ordered `messages` and
`takeaway`. A `send` message moves from caller to service and a `receive`
message moves back. Selecting a branch starts playback. Replay repeats the
sequence, and reduced motion displays the ordered arrows. See the API
communication lesson’s Choose step for a working example.

## Sequencing a worked case

Use `simChapters` when several simulations explain one decision. Give each chapter
a short `label`, an `instruction` naming what to watch, and a PrepSim `sim`.
The player numbers chapters in array order. Continue advances to the next one.
Replay restarts the current simulation at the selected speed. The trade-offs
lesson links a slow request trace, a cache workload experiment and a price change.

For a guided comparison of cost or ownership, use a `pick` board with
`guided: true`. Omit `start` to open the first option. Give each option a verdict
so readers can compare consequences using Previous and Next.

For an interview recap, use `exchanges` alongside `explain` cards. The diagram
view supports labelled request/reply messages and four optional scaling
topologies: cache hit/miss, primary/replica, queued work and shard routing.
`topology` also takes a custom `TopologyLayout` (boxes with an optional sub-label,
labelled arrows, dashed for async). Use one with `wide: true` to show the finished
design across the full row, then two or three focused pictures beneath it. Prefer
pictures over message arrows when the point is the shape of the system.
Order the worked example by evidence, decision, changed requirement and answer.


## PrepDB

Use a `database: DatabaseLesson` lesson step or a database chapter in a walkthrough.
For sorting and paging, supply the source rows, numeric sort key and page size. For other
database operations, author scenarios as ordered frames. Each frame contains the active SQL,
an explanation and one or more tables showing the state visible at that event. Table names
and row IDs should stay stable across frames. Row cells follow the declared column order.
Use separate tables for writer/reader visibility, source/result or intermediate join results.
A query's logical working order is distinct from its physical storage order. Keep physical
plan costs illustrative unless they come from an actual plan. The renderer fills its box and
uses the lesson theme. `scene.ts` gives every row a position, `plan.ts` decides what moves and when,
`stage.ts` draws each frame, and all timing lives in `timing.ts`. Run `prepdb.check.mjs` after a change.
Preview at `/prepdb`, which uses the real lesson player.

Approved by the owner on 2026-12-12 as the engine for database content: keep its motion, layout and colours
as they are, and extend it only with optional fields. Copy the closest example:

| To show | Author | Example |
| --- | --- | --- |
| Table → query result → app screen | `delivery`, with `packet` for the request and the reply | `database/cartLesson.ts` |
| ORDER BY, LIMIT, OFFSET | `page` (frames are generated) | `database-indexing-optimization.ts`, `ORDER_PAGE_SIM` |
| Reads, commits and races between connections | a table per connection with `role: "session"`, plus `flights` | `acid-transactions-consistency.ts` |
| A join built row by row | an answer table with `role: "result"`, one join per frame | `sql-vs-nosql-modeling.ts`, `JOIN_DB` |

`flights` copy a row from `"table/rowId"` to `"table/rowId"`. Landing on an existing row keeps its old value
on screen until the copy arrives. `wrong` marks bad values in red and `callouts` label the outcome.

## PrepWorkflow

`src/components/workflow`: one running system explained at four zoom levels. Use it when the lesson is about a
process that repeats and grows: one loop, the box that keeps it safe, many of them behind a queue and a gate, and
the feedback that improves the next run. Preview at `/prepworkflow`.

Author a `WorkflowLesson` (`types.ts`); `releaseWorkflow.ts` is the example. All text, parts, tasks, alerts and status
lines are data. The shape is fixed: three steps in the loop, three workers, one queue, one gate, one result, one store.
Each part names a place in the picture with `at`; hovering or selecting it lights that place up.

`run.ts` works out the whole run in advance and `WorkflowScene.tsx` draws any moment of it from a time and a zoom, so
Pause, Step, Replay and the camera never disagree. Next and Back under the picture are the main way through the levels. `layout.ts` holds the wide and phone layouts, `timing.ts` all timing.
Numbers are illustrative. Run `prepworkflow.check.mjs` after a change.

### Component maps

When the fixed shape does not fit, author a `WorkflowMap` (`mapTypes.ts`): the topic brings its own components, links, four
levels, trips and events. `content/lessons/system-design/workflows/api-gateway.ts` is the example. `map.ts` turns it into
exact times and `MapScene.tsx` draws it; the player, camera and controls are the same.

- Each component has a `wide` and a `tall` (phone) box and the levels it is on screen for. Use `short` for a phone title.
- A trip is a list of stops. Work out every answer from the topic's rules, never write a result by hand.
- Mark a status line `urgent` when it explains a refusal or a failure, so a busy moment cannot hide it.
- `makeMap.ts` is the short way to write one; `workflows/reverse-proxy.ts` is the example.
- A lesson about two things gives `overview.workflow` a list of parts (`{ name, what, map }`), shown one after another.
- Show it in a lesson's first section with `overview.workflow`. It sits above the comparison, which stays.
- `overview.infographic` (an `InfographicSpec`) shows infographic panels under the workflow, numbered from 1.
- Every file in the `workflows/` folder is checked by `prepworkflow.check.mjs`.

Components and levels planned per topic: `dev-ai/knowledge/prepworkflow-components.md`.
