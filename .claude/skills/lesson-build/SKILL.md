---
name: lesson-build
description: House rules for writing a PrepInMinutes Learn-tab lesson file — data shape, design tokens, step patterns and what not to touch. Use when implementing or fixing a lesson.
---

# Lesson build

**Design standard (always):** read `docs/LESSON-DESIGN-STANDARD.md` first. White background, bubble-style right panel, a data-driven dotted line from the part being explained into the panel (set `explains`, `data-point-now`, `talks` or the step target; never a one-off), paused by default (nothing autoplays), full-width diagrams, intro screens.

- Lesson file: `src/content/lessons/<domain>/<slug>.ts`, exporting a `Lesson` (`src/components/lessons/types.ts`). Register it in `src/content/lessons/index.ts`.
- **Plain data only**: no functions, JSX or imports of components. Logic lives in engines and is referenced by id (`config.rules: "estimation"`). This file will become JSON in the database later.
- Read `dev-ai/knowledge/authoring-kit.md` first: shapes, examples, pitfalls and checks. Open a reference lesson (`load-balancers-traffic.ts` for diagram + Try It, `url-shortener.ts` for brief and PrepSim) only for the one step type you need, never whole.
- A step: `short`, `tag` (PROBLEM/TECHNIQUE/SOLUTION/RECAP), `title`, `show`, `metrics`, `text` (2–4 short paragraphs), `learned`, plus at most one of `board` / `sim` / diagram fields; optional `note`, `callout`.
- Writing: short sentences, the interviewer's angle, numbers worked out, say why each thing matters. Simulated numbers are labelled illustrative.
- Look: only PrepInMinutes tokens (`--paper --card --ink --muted --line --line-2 --green --green-ink --red --red-ink --amber --purple --blue-ink`), 3D card edge `0 Npx 0 var(--line), 0 Npx 0 1.5px var(--ink)`. No new colours, themes or dark panels. Never a CSS class named "outline". Reference sites are for behaviour only.
- Add `<slug>.check.mjs` beside the lesson when it has numbers or specs: assert the maths, that every shown node exists, and that sim specs pass `validateSim`.
- Engines (`LessonPlayer`, `Board`, `scene`, rules, `TryIt`, `sim`, `motion`): only small backward-compatible changes when the task allows; list them in your result.
- Format with `npx prettier --print-width 130 --write <files>`.
