# PIM Decide: authoring notes

Use it for "pick the fix" steps: several incidents, each with a tempting answer and a better answer. The candidate must see what goes wrong, why it happens, and how the fix removes it.

## Shape
Each incident (`DecideCase`) is one story in three phases, each a short list of beats:
1. **problem**: what goes wrong. Ring the spot that shows it (for example the origin flooded).
2. **why**: the cause. Ring the thing the text blames (for example two files with the same name).
3. **fix**: how the better answer removes it. Ring what changes (for example the new file name).

A beat is one picture: `pops` (edges and the chips they hold), `users`, `flow` (`none`, `edge`, `shield`, `origin`), optional `shield`, `origin.load` (0 to 1), optional `badge`, and `marks`. A mark is `{ on, i, j, text, at }`: a dashed ring on the exact spot plus a short label (30 characters or less). The caption (`cap`) must name what the marks point at, so text and picture are linked.

`labels: { edge, origin, shield }` renames the boxes for other topics (for example Cache and Database).

## Lesson step
```ts
scene: { kind: "decide", fill: true, moments: decideMoments(CASES), cases: CASES }
```
`decideMoments` gives 3 Back/Next points per incident, so Next goes problem, why, fix, then the next incident. Do not give the step a `board`.

## Rules
- Simple English, short captions (under 220 characters), numbers illustrative.
- At most 2 marks with labels per beat; give a second label an `at` position if it would sit on the first.
- Run `node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/decide/decide.check.mjs`, and call `validateDecide(cases)` in the lesson check.
- Look at it at desktop and 375px. The picture grows on phones; its text is small there.
- When the engine changes, update `engines/src/decide.tsx` and run `npm run engines`.
