# Visual Experience Engine — Phase 1: Reference analysis

Reference: https://www.ai-native-founder.com/ (inspected 2026-12-10 in a desktop browser at 1440×900, plus a narrow ~440 px layout).
Purpose: learn *behaviour and technique* only. No assets, illustrations, branding or source code are copied.

---

## 1. Summary

The site has **two** visual experiences, both hand-built SVG:

| # | Experience | What it teaches | Driven by | States | Trigger |
|---|---|---|---|---|---|
| A | "How a software factory is built" — one diagram that **grows through 4 stages** (loop → harness → factory → learning loop) | How a simple idea becomes a full system, one layer at a time | JavaScript writing SVG attributes every frame | 4 stages, each with a continuous ambient simulation | Tabs (01–04) below the hero; auto-plays; Pause/Play button |
| B | "The loop" — a tiny loop animation (Prompt → Model → Tools → Output, test fails, goes round, test passes) | One cycle of a process, including a failure and retry | Pure CSS `@keyframes` on SVG elements | 1 storyline, ~5 beats | Auto-plays 3 times then stops; Pause and Replay buttons |

The most valuable idea for PrepInMinutes is **A: one diagram that builds up in stages**, with a live simulation running inside each stage.

## 2. Technology findings (verified, not assumed)

| Question | Finding | How verified |
|---|---|---|
| Framework | Next.js (Turbopack chunks under `/_next/static`) | Script URLs |
| Rendering | Inline **SVG** only: `path`, `rect`, `circle`, `text`, `g`, `mask`. No `foreignObject`. | DOM inspection |
| Canvas / Lottie / video | None (0 canvas, 0 video, no Lottie player) | DOM query |
| SMIL (`<animate>`) | None | DOM query |
| Experience A motion | **JS per frame**: ~1,100 SVG attribute writes per second (`transform`, `d`, `opacity`, `r`, `stroke-dashoffset`, `width`). Paths are re-computed (`d`), dots move along them (`transform`), bars grow (`width`/`height`). | MutationObserver over 4 s |
| Experience B motion | **CSS keyframes**, 8 s cycle, 3 iterations, then rests. Named per part (`in`, `round`, `out`, `tools`, `fail`, `pass`, `done`). | `document.getAnimations()` |
| Off-screen | Experience A **stops completely** when scrolled out of view (0 writes/s) | Counted writes after scrolling away |
| Pause | Pause stops all writes (0/s); button toggles `aria-label` "Pause animation" ↔ "Play animation" and `aria-pressed` | Clicked and counted |
| Reduced motion | Honoured everywhere: durations set to 0, keyframes removed, Pause button hidden in B | CSS `prefers-reduced-motion` rules |
| Accessibility | Each SVG has an `aria-label` describing the picture **and the story** ("A job goes to the model… the test passes…"); stage tabs are a real `role="tablist"` with `aria-selected` | DOM attributes |
| Honesty label | "ILLUSTRATIVE SIMULATION, NOT REAL DATA" under the diagram | Page text |
| Responsive | Same SVG; different `viewBox` per layout (960×642 wide, 420×692 tall). The tall version re-arranges nodes, it does not just shrink. | Three SVG variants in the DOM |

Not established: the exact JS animation code (minified, and we should not copy it anyway); whether the simulation is seeded or random (it looks random: counters like "ask 63", "bug 219" change each run).

## 3. Experience inventory

### A. Staged system diagram (4 stages, one canvas)

| Stage | What is added | Ambient motion inside |
|---|---|---|
| 01 The loop | One cycle: context → act → verify around "one agent" | A dot travels the loop, nodes pulse as it passes |
| 02 The harness | A frame around the loop: sandbox, tools, memory, done checks, a checklist (tests/types/lint) | Loop keeps running inside the frame; a progress bar fills |
| 03 The factory | Work queue on top, **three** loops side by side, a review gate (diamond), Production bar chart | Jobs leave the queue, run in a loop, wait at the gate, ship; Production bars grow; a red dot marks a failure |
| 04 The learning loop | Company brain at the bottom, LESSON and SELF-HEALING return paths, numbered phases 1–4 | Lessons flow back to the brain; failures flow back to the queue as new work |

Patterns worth reusing:

1. **Progressive build-up.** Each stage keeps everything from the previous one and adds one idea. The learner never loses their place.
2. **Same canvas, stage tabs.** Tabs, not scroll, choose the stage. Any stage can be revisited.
3. **Ambient simulation.** Inside a stage, the system runs on its own (jobs move, counters tick). It shows *behaviour*, not just structure.
4. **Small live data.** Counters ("20 shipped", "20 lessons"), queue length (+2), bar charts that grow. Numbers make the system feel real.
5. **Labels in two lines**: name + one-line purpose ("sandbox / where it runs"). Never a paragraph inside the picture.
6. **Status colour only where it matters**: one accent colour for "active", red only for failure.
7. **Return paths** drawn as dashed lines, so feedback loops read differently from the main flow.

### B. Micro storyline loop

A 5-beat story (in → model → tools → fail → round again → pass → out) that plays 3 times and stops. Shows that **failure and retry are part of the normal path**.

Pattern: short, finite, captioned story; Replay button; stops by itself so it doesn't distract.

## 4. Animation timing observed

| Item | Value |
|---|---|
| Story loop (B) | 8 s per cycle, 3 cycles, then rest |
| Halo/pulse on an alert | 2.4 s, infinite |
| Stage change (A) | about 0.5–0.8 s cross-fade/grow; elements of the new stage enter, old ones stay put |
| Frame updates (A) | every animation frame (~60/s) while visible |

## 5. How this compares with what PrepInMinutes already has

PrepInMinutes already has a config-driven visual engine:

| Need from the brief | Already in PrepInMinutes | Gap |
|---|---|---|
| Diagram engine (nodes, links, labels, groups, status, captions) | **PrepFlow** scene engine (`scene.ts`), isometric SVG, data-driven | Zoom/pan; groups/containers as first-class |
| Flow engine (animated directional flows, active/completed, steps, back) | PrepFlow flows + `LessonPlayer` steps, Back/Next, step rail | Branching/conditional paths as data |
| Animation engine (enter/exit, pulse, sequence, controls, reduced motion) | **PrepMotion** (`src/components/motion`), Web Animations API; Replay/Pause/Full screen | Playback speed; pause when off-screen |
| Interaction engine (tap targets, parameters, predict) | Try It (`TryIt.tsx` + rules modules), focus targets | Predict-first (planned "D4") |
| Guided learning (intro → demo → explore → check → recap) | Lesson steps with tags PROBLEM/TECHNIQUE/SOLUTION/RECAP, Board modes (sort/columns/flip/pick), guided comparison tables | Knowledge-check scoring |
| Safe config, no arbitrary code | Lessons are typed TS data; rules modules are trusted code | JSON schema + validator for DB-stored lessons |

What is genuinely **new** from the reference:

1. **Staged build-up of one diagram** (stage tabs on one canvas, each stage adds a layer).
2. **Ambient simulation** with live counters (system keeps running inside a step).
3. **Off-screen pause** and a visible Pause/Play with `aria-pressed`.
4. **Layout per screen size** (a tall arrangement for phones, not a shrunk wide one).
5. **Story-level `aria-label`** for every diagram.
6. **"Illustrative simulation" label** on simulated numbers.

What the brief asks for that **neither** the reference nor PrepInMinutes has today: execution timelines (event loop, hoisting), memory/scope views (closures, GC), data-structure and algorithm simulators (arrays, trees, graphs, DP tables), sequence diagrams (OAuth). These need new renderers.

## 6. Recommendations

1. **Do not build a second, parallel engine.** Extend PrepFlow + PrepMotion. A separate engine would split the visual language and double the maintenance. (React Flow, D3, Mermaid, Lottie are not needed: everything observed is plain SVG + JS/CSS, which is what PrepFlow already uses.)
2. Add the reference's techniques as **opt-in** features:
   - `stages`: one diagram, stage tabs, each stage adds nodes/links (data only).
   - `simulate`: an ambient loop per step (seeded, so it is repeatable and honest), with counters.
   - Pause when off-screen; Pause/Play with `aria-pressed`; speed 0.5×/1×/2×.
   - Phone layout: an optional second set of node positions.
   - A story `aria-label` per step.
3. Add **new renderers** behind the same player, for topics that are not architecture diagrams:
   - Timeline (event loop, hoisting, promises), Memory/scope (closures, GC), Array/Tree/Graph/Table simulators (DSA), Sequence diagram (OAuth, distributed transactions).
4. Move lesson data to a **versioned JSON schema** with a validator, so lessons can come from the database without running any code. Rules (maths for Try It) stay as trusted, named modules picked by id.
5. Prove it on the 10 topics in the brief **one at a time**, as with the Fundamentals lessons, before the full curriculum.

## 7. Constraints that apply here

- The existing engines (`scene.ts`, `LessonPlayer`, rules, `useLessonConfig`, `TryIt`, `Board`) are **frozen**: any change above needs the owner's approval first.
- Keep the PrepInMinutes 3D isometric look; reference sites are for behaviour only.
- No database seeding until each lesson's UI is approved.

## 8. Open questions / uncertainties

- The reference's per-frame JS approach costs ~1,100 DOM writes/s. PrepFlow should prefer Web Animations (compositor-driven) and only use per-frame JS for simulations, paused off-screen.
- Whether the reference's simulation is seeded is unknown; ours should be seeded so a replay looks the same.
- Tablet layout of the reference was not separately inspected (desktop and narrow only).

## Appendix: screenshots

Stored outside the repo with the other design notes: `prepflow-config-spec/visual-engine-reference/ref-stage{1..4}-*.jpg` (for internal review only, not for reuse).
