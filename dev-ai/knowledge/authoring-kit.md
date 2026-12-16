# Lesson authoring kit (read this instead of whole lessons and engine source)

Everything a builder needs to write a lesson file. It covers about 90% of cases. Only open engine source to
settle a specific doubt, and grep first. Full types: `src/components/lessons/types.ts`, `src/components/sim/types.ts`.

## Engine demos

`engines/index.html` shows every engine running and which to use when. When an engine changes, update its demo in `engines/src/` and run `npm run engines` in the same change. A new engine gets a new demo there and a row in `engines/src/index.tsx`.

## File skeleton

```ts
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * <Title>. One line on what the candidate leaves with.
 * Engines per step: 1 diagram + focus · 2 Board columns · 3 PrepSim trace · …
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

export const SOME_SIM: TraceSim = { … }; // export sims and data so the check can recompute them

export const fooLesson: Lesson = {
  slug: "<slug>",
  title: "…",
  subtitle: "…",
  level: "Intermediate",
  minutes: 10,
  nodes: [ … ],
  links: [ … ],
  metricsSpec: [{ id: "lat", label: "Latency", icon: "timer" }], // icons: users activity timer alert heart server gauge
  learn: ["…", "…", "…"],
  config: { rules: "<rules id>", controls: [ … ] }, // only if a step uses Try It
  steps: [ … ],
};
```

Register it in `src/content/lessons/index.ts` with one import and one registry entry. Re-read the file just before
editing it: other builders edit it too.

## Step

```ts
base({
  short: "Hit vs miss",                 // stepper label, ≤ 3 words
  tag: "PROBLEM",                       // PROBLEM | TECHNIQUE | SOLUTION | RECAP
  title: "…",
  show: ["users", "app", "cache"],      // node ids drawn (diagram steps); 4–5 max
  text: ["…", "…"],                     // 2–4 short paragraphs, ≤ 900 chars total; <b> allowed
  learned: 2,                           // how many `learn` items are covered so far
  note: { type: "tip", title: "…", text: "…" },   // tip | insight | warn | next
  // then at most ONE of: diagram fields (+ focus) · board · sim · config (Try It on the diagram)
})
```

Diagram fields: `flows: [{ from, to, kind, label?, count?, speed? }]` (kind: request response lookup slow heavy health
fail), `badges: { nodeId: { text, tone? } }`, `captions: { nodeId: "…" }`, `state: { nodeId: "busy"|"down"|"ok"|"ghost" }`,
`metrics: { lat: ["12 ms", "good"] }` (drawn as one even row of labelled figures, regular weight, 3 columns on a phone; keep each value short, no flag needed), `queues`, `meters`, `panels`.

Focus (tap targets over the diagram; the first one starts on):
`focus: [{ id: "hit", label: "1 · Hit", text: "one line", view: { badges, flows, state, captions, metrics } }]`

## Buttons (owner's rule, 2026-12-13)

Write no Back / Next / Continue buttons in lesson content, and no text that names them ("tap Next point"). The bar on top
of the card walks every row, card, tab, case, chapter and frame, then moves to the next step. Say "Press Next".

## Owner's pattern fields (default for new lessons: see `patterns.md`)

A step uses ONE of: `overview` · `compare` · `exchanges` with (`board:columns` or `explain`) · `sim` · `simChapters` · diagram.
Steps without a diagram omit `show`. `steps[].metrics` still fills the metric tiles. Pattern to copy: `service-discovery-health.ts`.

- `overview: { title, context, options: [{ name, interaction, useWhen, poorFit, example, benefit, cost, limitation }], stages: [{ label, summary }], comparisons: [{ label, question, cases: [2 × { situation, choice, path: ["A","B","C"], benefit, cost }], exercise: { prompt, choices: [{ label, consequence }] } }] }`. One sentence per field, 3–4 options, 4 stages, 1 comparison.
- `exchanges: ExchangeDiagram[]` (2–3). Message kind: `{ name, caller, service, messages: [{ direction: "send"|"receive", label }], takeaway }`. Picture kind: `{ name, topology: { nodes: [[x, y, "Label", "sub?"]], edges: [[from, to, "label?", dashed?]], description }, takeaway }`.
  Default canvas 345×172, box centres; a box is max(88, 7.6·label chars, 6.2·sub chars + 20) wide and 42 high with a sub (30 without). `wide: true` pictures set `width: 600, height: 220–240`. Keep boxes inside the canvas and ≥ 60px of clear line for a labelled edge; edges horizontal or vertical where possible; edge labels ≤ 3 words. Boxes are painted over labels: a label needs about 6px per character of clear line, and one beside a vertical line must fit between it and the canvas edge (layout-lint reports both).
- `explain: [{ label, question, example, reasoning }]`: 3–4 cards. The example sets the case, the reasoning reveals the answer. No unbroken string over 24 characters (ids, compact JSON): it runs off the card on a phone; add spaces or a `\u200b` break point.
- `compare: { subject, question, cases: [{ title, signal, bestFit, situation, rationale, reconsider, exchange? }] }`: 4 cases, distinct titles; an `exchange` must be a message kind.
- `simChapters: [{ label, instruction, sim }]`: 2–3 sims that make one decision together.
- RECAP: `exchanges: [wide final design, focused, focused]` + `explain` cards Evidence, Decision, Change the choice, Interview answer.
- Reuse one `exchanges` const object across steps; keep `text` to 2–3 paragraphs because the stage carries the detail.

## Nodes and links

`{ id, label, sub?, caption?, shape?: "box"|"hex"|"cyl"|"crowd"|"laptop"|"phone"|"zone"|"panel"|"queue"|"ring", color?: "client"|"server"|"cache"|"db"|"lb"|"dns"|"cdn", u, v }`.
The grid is isometric: u runs down-right and v runs down-left. Keep the nodes of a step inside about 0–8 on both.
On screen x = (u−v)·26px and y = (u+v)·15px. Nodes on one row need ≥5 apart in (u−v); a node below another needs ≥7 more in (u+v), or they overlap (layout-lint cannot see this). A focus view inherits step-level state: if the step ghosts a node, a view that uses it must set its state back (layout-lint fails this).
Links: `{ a, b, via?: [[u,v],…], branch?, dash?, until? }`. Waypoints share u or v with the previous point. `branch: true` on the links that fan out from one block gives them one shared line and one turning point.
A flow needs a link between its two nodes and both on screen, or no arrow is drawn (layout-lint fails this). Linked nodes under 5 units apart are reported. A `ghost` node without a flow or badge is not shown.

## Board (step `board`)

- `columns` (comparisons): `{ mode: "columns", columns: [{id,label,tone?}], cards: [{id,text,col}], compare: { rows: ["…"], reveal: true, guided: true, notes: ["…"], summary: { title, points } } }`. The nth card of each column is row n. Cells are ≤ 8 words. Prefer 3 columns; with 4, every word must be ≤ 7 characters (≤ 6 in the bold headings) or the phone splits it.
- `sort` (classify): `{ mode: "sort", prompt, columns, cards: [{ id, text, col, why }] }`. Every card needs `col` and `why`, and nothing is pre-placed.
- `pick` (which would you choose): `{ mode: "pick", prompt, start: null, options: [{ id, label, rows: [[k, v, tone?]], verdict }] }`. Always `start: null`.
- `flip` (recall): `{ mode: "flip", prompt, cards: [{ id, text, back }] }`.
- `brief` (practice problems only).

## PrepSim (step `sim`)

Trace, for a value that changes frame by frame:
`{ v: 1, kind: "trace", title, vars: [{id,label,text?}], tapeLabel?, tapeWide?, pace?, frames: [{ vars: {id: "…"}, tape?, tapeHot?, hot?, note, tone? }] }`.
Tape cells are 46px slots for ≤3 characters: words need `tapeWide: true`. A var whose values are phrases (any word over 10 chars) needs `text: true`, else it overflows the phone tile. layout-lint fails both.
The step text says how many frames there are and "press the arrow".

Live, for requests flowing with counters:
`{ v: 1, kind: "live", title, nodes: [{id,label,sub?,color?}], paths: [{id,label,weight,hops:[nodeIds],ms,tone?}], counters: [{ label, value: "total"|"avg"|{path, as:"count"|"pct"}, warnAbove? }], switches?: [{ id, label, help?, weights?, ms?, down?, note? }], rate?, scale? }`.
Use ≤ 5 nodes. Switches are exclusive, so combine settings into one switch when needed. Label numbers as illustrative.
Check every spec with `validateSim` from `src/components/sim/validate.ts`.

## Try It (step `config`, on a diagram)

Lesson-level `config: { rules: "<id>", controls: [{ id, kind: "slider", label, values: [..], unit? } | stepper | choice | toggle | event] }`.
Step-level `config: { set: { … }, lock?, hide?, try?: { control, text } }`.
It needs a rules module (`src/components/lessons/rules/<id>.ts`, `RulesModule` in `rules/types.ts`: initRuntime, isIdle,
resolve(step, values, rt) → { view, summary }, disabled, onChange, onEvent, tick, format), plus `<id>.check.mjs` and one
entry in `rules/index.ts`. Only add one when the contract approves a new rules module. Copy the shape of
`rules/dns.ts`, which is small.

## Get it right first time (from past reviews)

- Numbers in the text must exactly match what the visual shows, and the check must recompute them.
- Label every illustrative number.
- No callouts: they cover nodes. Put the point in the text or a badge.
- Use ≤ 3 floating labels (flow labels + badges + captions) per diagram view or focus view, and 4–5 nodes per stage. Keep routes inside the stage.
- Boards start unanswered: pick uses `start: null`, and sort has no pre-placed cards.
- Tiles for concepts not taught yet show "—".
- Explain cards are read and revealed, never "placed". Tell the candidate which tab to open by its name on screen: `Message diagram` (or `Design diagram` when a picture is `wide`), then `Comparison table` (board) or `Worked example` (explain).
- Point only at things on screen: name counters, switches and frames exactly as labelled.
- When a trace replays a scenario, say so in that frame ("Replay: …"); every frame's values must follow from the one before.
- Next topics by readable title, never by slug. Do not call something a library's "default" unless the contract does.
- Trace steps say the frame count and "press the arrow".
- The last step is a RECAP with a 3–4 sentence "say it in the interview" answer, plus pointers to the next topics.
- Follow the owner's pattern above; clear every layout-lint `LOOK … overlap`/`canvas` line yourself.

## Checks you run (no screenshots, no dev server)

```
npx tsc --noEmit -p .
node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/<domain>/<slug>.check.mjs
node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs dev-ai/scripts/layout-lint.mjs <slug>
npx prettier --print-width 130 --write <your files>
```

`<slug>.check.mjs`: import the lesson and its exported sims and data, assert the engine per step, that shown nodes
exist, the maths behind every number in the text, and `validateSim` for each sim. Copy the `ok(name, fn)` helper
from any existing check.
