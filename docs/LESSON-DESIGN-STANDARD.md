# Lesson design standard

Every System Design lesson follows this. It was set while reviewing TCP vs UDP and Functional vs Non-Functional, and now applies to
every topic. Judge new work against it before showing it to the owner.

## 1. Background and colour

- The whole lesson is **white**: the lesson card, the stage, the board, the top bar. No beige boxes inside it.
  `LessonPlayer` does this for every lesson (`.lightLesson` in `LessonPlayer.module.css`).
- Outlines are dark (`#2a2622`), 2px, with the hard shadow `3px 4px 0 #2a2622`. Rounded corners are 18px.

## 2. The right panel is the "bubble"

- Every explanation panel on the right looks like the speech bubble of the Functional vs Non-Functional lesson: white, dark
  outline, rounded, hard shadow. This covers `LessonPlayer` side panels, PrepWorkflow panels, the live scenes
  (`LiveScene.module.css` `.panel`) and the PrepDB guide (`PrepDBGuide`, `plain.bubbles`).
- There is **no separate "Client says" pop-up**. The panel is the bubble.
- Compare views (`race-wait`) keep a bubble inside the panel, with a **title that says what the step explains**, and one short
  line per thing compared (TCP / UDP, SQL / NoSQL, and so on) inside the same bubble. The title is never fixed text such as
  "Client says". Set `bubble: { title, parts: [{ label, text }] }` on each step.

## 3. Dotted line into the panel

- A pulsing dot sits on the part of the picture being explained. A dotted line joins it to the panel (`PanelLink` /
  `LinkToPanel` in `src/components/workflow/PanelLink.tsx`; the host has `data-bubble-host`, the panel `data-comic-panel`).
- The line must **never cross a box or another step**. In a picture it leaves from the top or bottom edge and runs round the
  outside; above a row of steps it runs over the row; from a table row it goes straight right.
- PrepWorkflow maps follow the latest stop of the story automatically. Use `talks: [{ t, at }]` to choose the node by hand.
- Phones: the panel sits under the picture and only the dot shows.

## 3A. The line is data-driven, never per scene (rule)

Every right-panel explanation must link to the part it explains, in every engine. Nobody writes a special case for one lesson.
- Plain lessons (isometric scene): the step may set `explains: "<block id>"` (`LessonStep` in `types.ts`). If left out, it is
  worked out: first badge, else where the last flow arrives, else the last block shown. Tap targets use the same rule through
  their own `view`. Blocks carry `data-lesson-node`.
- Boards and sub-steps: the row being explained carries `data-point-now`.
- Workflow maps: `talks: [{t, at}]` sets the node; without it the latest reached stop is used. Nodes carry `data-map-node`.
- Live scenes and compare views: the current step button (`aria-current="step"` or `data-step`) is the target.
- A new engine or component must expose a target like this and mount `PanelLink`/`LinkToPanel` (host `data-bubble-host`,
  panel `data-comic-panel`). It is not finished without it.

## 4. Paused by default

- Nothing plays by itself. Compare views and maps open on their first moment (`manual: true`); **Next**, **Step** or **Play**
  moves on. Replay still plays from the start.
- Interactive scenes (`*-wait`) already start paused and move on **Next**.

**Rule (no exceptions):** nothing plays by itself, in any engine (scene, PrepWorkflow maps, RaceWait/live scenes, PrepDB, PrepSim,
walkthroughs, Try It). The default state is paused on a still frame. "Next" or "Next point" steps through; "Play" plays;
"Pause" pauses. Only an explicit click may start motion. A new engine must start paused. Check by opening the lesson and
watching for 5 seconds without touching it: nothing may move.

## 5. Full-width diagrams

- On laptop and desktop a diagram fills its container with no big side gaps: use the wide layout, and the tall layout only
  below about 480px (`tallBelow: 480`; see `sync-compare.ts`, `http-compare.ts`).
- Cards that are only shown at one zoom level sit in one row beside or under the main box, so the picture is wide, not tall.
- No text overlaps text, a box or a line (scan with `getBBox`; see the `no-text-overlap` memory).

## 6. Intro screens

- A lesson opens with plain intro screens (definition, a few everyday examples, when to use) before the diagram. Back returns
  to the intro; the list is not repeated on the diagram screen. Compare topics follow `.claude/skills/compare-lesson`.

## 7. Checks before showing it

`npx tsc --noEmit`, then look at it in the browser at laptop width and at 375px: every step, every zoom level, Compare, and each
tab. Report what was not checked.

## 8. Intermediate, Advanced & Practice Gold Standard (Owner-approved)

For upgrading Intermediate, Advanced, and Practice lessons in any AI coding editor, read **both** `.agents/skills/intermediate-lesson-upgrade/SKILL.md` (also mirrored at `.claude/skills/intermediate-lesson-upgrade/SKILL.md`) and [`docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`](./INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md) (full feedback retrospective, anti-mistake rules, 3D icon standard, dynamic connectors, interactive Interview Whiteboard, and curriculum status). Key additions on top of Sections 1–7:

- **Step 1 cards**: Use `data-point-now=""` + `data-point-under=""` with a `30px` gap below the row so `PanelLink` drops underneath neighboring cards directly into the side bubble, above a dynamic **“At a glance”** 4-pointer card (`Big win` + `Watch out`).
- **Continuous-flow `PrepFlow` step (Step 2)**: Opt-in `autoPlay: true` is approved on continuous-flow diagrams only; interactive steppers and pipelines remain paused by default. Include `flowOverview` (`View full flow →` modal, **Client → ... → Client** with a 1-line `chain` pill strip).
- **Clear headings & fresher-first analogies**: Prefix step/focus titles clearly (`Monolith:`, `Migration 1:`, `Fan-out 4:`, `Lifecycle 4:`), avoid `"3D"` jargon, avoid literal backticks in plain JSX text, and use `rpPill` / `rpFlow` / `rpCard` (`"ok" | "bad" | "warn" | "info"` only).
- **Next walks every config**: Every configuration/scenario inside a step (including slow/timeout/fallback cases) must advance one by one on `Next point` before moving to the next lesson step.
- **Unified `Choose` & `Interview answer`**: Step 5 prefers a topic-specific visual Choose scene (or white comic `PrepCompare` with `promoteCompare: true`); Step 6 uses the reusable `InterviewAnswerScene` (`kind: "interview-answer"`, `expand: true`, no `data-point-now` on individual follow-up cards).
- **Topic-authentic 3D shapes (never one fixed template)**: Invent or reuse shapes that match the real-world concept — e.g., `shape: "topic"` (`src/components/lessons/scene.ts`) renders a transparent 3D horizontal cylinder with flowing message dots for Pub/Sub & streaming topics, clean SVG `<path>` cylinders for DBs, visible slot buffers for queues, and visual SVG Risk/Fix flow lanes for failure modes. Always center labels (`text-anchor="middle"`) cleanly clear of diagonal wires.
- **Palette tokens**: Only use mapped pastel colors in `src/components/lessons/scene.ts` (`client`, `server`, `lb`, `cdn`, `dns`, `db`, `cache`); never invent unmapped tokens like `"edge"`.
