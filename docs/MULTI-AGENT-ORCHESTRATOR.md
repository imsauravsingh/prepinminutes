# PrepInMinutes — Multi-Agent Orchestrator & Agent Roster

This document records the **exact orchestrator setup, specialized agent roles, model sizing, wave execution order, and token-optimization rules** used to build and verify PrepInMinutes System Design lessons at high quality without wasting tokens.

> **Related docs:**
> - [TOPIC-CREATION-GUIDELINE.md](./TOPIC-CREATION-GUIDELINE.md) — end-to-end lesson structure, full-form copy, `PanelLink`, and QA checklist
> - [`.agents/skills/lesson-agent-orchestrator/SKILL.md`](../.agents/skills/lesson-agent-orchestrator/SKILL.md) — compact agent skill (mirrored at `.claude/skills/`)
> - [`.agents/skills/intermediate-lesson-upgrade/SKILL.md`](../.agents/skills/intermediate-lesson-upgrade/SKILL.md) — visual & content specification

---

## 1. Architecture Overview (4 Parallel Waves)

Rather than running an entire topic inside one huge monolithic conversation context, the **Orchestrator** splits every topic (or batch of 2–4 topics) into **4 lean, parallel waves** where each agent receives **only the file paths and tiny spec it needs** and returns a **compact summary** (never raw code dumps).

```mermaid
flowchart LR
  O["Orchestrator<br/>(Orchestrator Neon)"]
  subgraph W1["Wave 1 — Parallel"]
    R["Recon Scout<br/>(research · flash)"]
    I["3D Icon Artists<br/>(image-generator · ≤6 parallel)"]
  end
  subgraph W2["Wave 2 — Parallel (Disjoint Files)"]
    S["Scene & Motion Builder<br/>(self · Gemini Neon Medium)"]
    C["Content Architect<br/>(self · Gemini Neon Medium)"]
  end
  subgraph W3["Wave 3 — Audit & Build Gate"]
    A["Fresher & Interview Reviewer<br/>(research · Gemini Neon Low)"]
    G["Checks · engines · tsc<br/>(Orchestrator shell)"]
  end
  subgraph W4["Wave 4 — Single Batched Pass"]
    B["Visual QA Inspector<br/>(browser · flash · REUSED)"]
  end
  O --> W1 --> W2 --> W3 --> W4 --> O
```

---

## 2. Exact Agent Roster & Right-Sized Model Split

| # | Agent Role | Subagent `TypeName` | `Model` | Owns / Edits | What You Pass In (Keep Tiny!) | What It Returns |
| --- | --- | --- | --- | --- | --- | --- |
| **0** | **Orchestrator (Coordinator)** | Main chat session | `Orchestrator (Neon)` *(selected in UI)* | Picks topic batch, locks contracts (`slug`, `kind`, `moments.length`, icons, `flowOverview` chains), wires `StepPicture.tsx`, `engines/src/*.tsx`, `menuLabels.ts`, `TOPIC-CREATION-GUIDELINE.md`, runs checks/builds, commits & pushes | Blueprint + user request + short agent summaries | Final verified report, commit SHA, live preview links |
| **1** | **Recon / Dependency Scout** | `research` | `flash` | Read-only (no edits) | Topic slug + `engines/src/` + `.check.mjs` path | 15–25 line map: metadata, exports, engine deps, current steps, exact domain numbers to preserve |
| **2** | **3D Icon Artist** *(3 per topic)* | `image-generator` | Default *(image model)* | Generates 1 icon image per agent (**max 6 in parallel** to avoid HTTP 429/503) | 2-sentence matte-clay pastel prompt on pure `#FFFFFF` bg, no text/labels/external shadows | Saved image file path → Orchestrator resizes via `sips` to `256px` JPG (~6–11 KB) in `public/icons/<topic>/` |
| **3** | **Scene & Motion Builder** | `self` | `Gemini Neon (Medium)` | Creates `<Topic>Scene.tsx` + `<Topic>Scene.module.css` ONLY | Locked step/moment contract + icon paths + style ref (`CachingScene.tsx`) | Compact 8–10 line summary of exported components & anchor hygiene (`0` TS errors in new files) |
| **4** | **Content & Layman Architect** | `self` | `Gemini Neon (Medium)` | Rewrites `<slug>.ts` + `<slug>.check.mjs` ONLY | Locked contract + Recon key numbers + `rpCard`/`rpFlow`/`rpPill` rules + full-form rule | Compact 8–10 line summary + `<slug>.check.mjs` pass count |
| **5** | **Fresher & Interview Reviewer** | `research` | `Gemini Neon (Low)` | Read-only cold audit (no edits) | Only the rewritten lesson `.ts` file path | Max 8–10 crisp bullets: unexplained jargon, bare acronyms, rushed analogies, pill/heading mismatches, missing interview follow-ups |
| **6** | **Full-Form Updater** *(used on post-pass polish)* | `self` | `Gemini Neon (Medium)` | Updates both `<Topic>Scene.tsx` + `<slug>.ts` | Exact list of acronyms/short forms to expand while keeping `.check.mjs` labels & single-line pills intact | 6-line summary + passing `<slug>.check.mjs` result |
| **7** | **Visual QA Inspector** | `browser` | `flash` *(**REUSE 1 idle subagent** via `send_message`)* | Read-only live browser inspection (`1280×800`, fresh reload) | Exact preview URL(s) + compact checklist of steps/frames | PASS/FAIL table: `consoleErrors`, `brokenImages`, `horizOverflow`, `panelOverflow`, `dx`, full `PanelLink` stem/card check, screenshot paths |

> **Why reuse 1 `browser` subagent?** Keeping a single idle `browser` agent costs zero tokens while waiting and avoids cold-starting a new webview session on every verification step.

---

## 3. Execution Order & Orchestrator Responsibilities

### Wave 1 — Recon & Icons (Parallel)
- Run `grep -rn "lessons/system-design/" engines/src/` first (or via Recon Scouts).
- Spawn **1 Recon Scout (`flash`) per topic** in parallel.
- Spawn **≤6 `image-generator` agents** per batch (for a 4-topic batch = 12 icons, run Batch 1a of 6 → Batch 1b of 6 to prevent HTTP 429/503 capacity errors; retry failed icons gently in groups of 2–3).
- Resize every generated icon with `sips`:
  ```bash
  sips -s format jpeg -s formatOptions 82 -Z 256 <src.jpg> --out public/icons/<topic>/<name>.jpg
  ```
- **Lock the shared contract** before Wave 2: exact `slug`, `title`, `level`, `minutes`, `scene.kind` names, `moments.length`, exact moment labels, icon paths, `flowOverview.chain` strips, and preserved `*_DEMO` / `*_SIM` exports.

### Wave 2 — Disjoint Parallel Build
- Spawn **Scene Builder** and **Content Architect** (`Gemini Neon (Medium)`) **in parallel** per topic.
- **Strict file ownership:** Scene Builders NEVER touch `StepPicture.tsx` or `<slug>.ts`; Content Architects NEVER touch `engines/` or `StepPicture.tsx`. That eliminates merge conflicts completely.

### Wave 3 — Cold Audit, Shared Wiring & Build Gate
- As soon as a topic's `<slug>.ts` finishes, spawn its **Fresher & Interview Reviewer (`Gemini Neon (Low)`)** while its Scene Builder finishes.
- Send the reviewer's exact bullet fixes back to that **same idle Content Architect** via `send_message` (reuses context cheaply!).
- **Orchestrator** wires shared files once in one turn:
  - `src/components/workflow/StepPicture.tsx` (imports + `StepScene` union + render switch)
  - `engines/src/*.tsx` (only if the topic had an engine dependency — repoint to `<TOPIC>_DEMO`)
  - `src/lib/menuLabels.ts` (remove opened slug(s) from `MENU_SOON`; never touch `MENU_HIDDEN`)
  - `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md` (status row)
- Run **one combined shell gate**:
  ```bash
  node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/<slug>.check.mjs && \
  node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/ready.check.mjs && \
  npm run engines ; \
  npx tsc --noEmit
  ```
  *(Note: only run `npm run engines` when `engines/src/*` or shared `src/components/workflow/*` files changed.)*

### Wave 4 — Single Batched Visual QA Pass
- Send **one** batched checklist to the reused **`browser` (`flash`)** subagent covering all newly built/modified URLs at `1280×800` (fresh reload per URL).
- Check:
  - `consoleErrors: 0`, `brokenImages: 0`
  - `horizOverflow: 0 px` & `panelOverflow: 0 px`
  - `Step by step | See all steps` toggle works and stays on 1 line
  - Bottom pills (`.pillCompact`) & Step 6 tabs stay on 1 line and synced 1-to-1 with right panel
  - **`PanelLink`:** `dx: 0` **AND** the entire vertical + horizontal dashed path crosses **zero** boxes, pills, or text (top-half SVG anchors on **top rim**, bottom-half SVG anchors on **bottom rim**, HTML cards use `data-point-under` + `30px` channel)
  - Full forms shown for every acronym/short form across visual cards and right panel
- Fix any reported issue immediately → run a short targeted re-check via `send_message` to the same `browser` agent → commit/push only when asked.

---

## 4. Token-Optimization Rules (Zero Quality Compromise)

1. **Slice, never dump:** Pass file paths and locked bullet specs to subagents — never paste 1,500-line files into prompts.
2. **Reuse idle subagents via `send_message`:** Send audit fixes back to the existing Content Architect and QA re-checks back to the existing Browser Inspector.
3. **Cap parallel image bursts at 6:** Prevents wasted HTTP 429/503 retries and extra turns.
4. **Right-size models per role:** Never spend a heavy model on file recon (`flash`) or cold-reading prose (`Gemini Neon (Low)`); reserve `Gemini Neon (Medium)` for authoring scenes/content and `Orchestrator (Neon)` for coordination.
5. **Batch independent tool calls & shell gates:** Combine `.check.mjs`, `ready.check.mjs`, `npm run engines`, and `npx tsc --noEmit` into a single run; wire `StepPicture.tsx`, `engines/`, and `menuLabels.ts` in one parallel turn.
6. **Prevent rework via permanent rules:** Immediately save every new owner feedback item to all 6 files (`TOPIC-CREATION-GUIDELINE.md`, `INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`, both `.agents/skills/` + `.claude/skills/` mirrors) so no future agent repeats the same mistake.

---

## 5. Compact Copy-Paste Prompt Templates

### Recon Scout (`research`, `Model: "flash"`)
```text
Scout `src/content/lessons/system-design/<slug>.ts` and `.check.mjs`.
Return a compact 20-line summary ONLY (no code dumps):
1. Metadata (slug, title, level, minutes, exported symbols).
2. Any `engines/src/` imports & exact fields read (so we can preserve `<TOPIC>_DEMO`).
3. Current step list (shorts, tags, kinds).
4. Core concepts & exact numbers/examples to preserve.
```

### Scene Builder (`self`, `Model: "Gemini Neon (Medium)"`)
```text
Build `src/components/workflow/<Topic>Scene.module.css` and `<Topic>Scene.tsx` for **<Title>** (`<slug>`).
Style: white-stage flat rounded pastel cards + matte-clay icons (`mix-blend-mode: multiply`), ref `CachingScene.tsx`.
Icons: `/icons/<topic>/<a.jpg>`, `<b.jpg>`, `<c.jpg>`.
Export 6 components (`{ at, onPick }`): <locked list with exact moments & labels>.
Rules: `data-point-now` + `data-point-under` + 30px channel on HTML cards; flush TOP rim for top-half SVG anchors and flush BOTTOM rim for bottom-half SVG anchors; `<animateMotion>` dots painted BEFORE pills; `Step by step | See all 4 steps` on Steps 2–4; single-line pills; full forms for ALL acronyms in `End goal`, `At a glance`, `stepNote`, `storyCard`, `Say while pointing:`; zero `"3D"` jargon or JSX backticks. Do NOT edit `StepPicture.tsx` or lesson `.ts`.
```

### Content Architect (`self`, `Model: "Gemini Neon (Medium)"`)
```text
Rewrite `src/content/lessons/system-design/<slug>.ts` and `.check.mjs` to the 6-step fresher-first gold standard.
Preserve exports: <list + `<TOPIC>_DEMO` if engine-imported>. Keep `noLegend: true`, `show: []`, `metrics: {}`.
Exact 6 steps: <locked shorts, tags, scene kinds, moment labels, flowOverview chains>.
Preserve exact numbers: <list>.
Rules: `rpPill` (`ok|bad|warn|info` only), `rpFlow`, `rpCard`; open every moment with `Think of it like…`; full form for EVERY acronym/short form on first mention & in visual summaries; zero `"3D"` jargon or literal backticks (use `<code>...</code>`). Update `.check.mjs` and confirm green.
```

### Fresher & Interview Reviewer (`research`, `Model: "Gemini Neon (Low)"`)
```text
Cold-read `src/content/lessons/system-design/<slug>.ts` (`<lessonExport>` ONLY — skip preserved sims/demo) as a **complete fresher**.
Return max 8–10 crisp bullets (no fluff) flagging unexplained jargon, bare acronyms missing full forms, rushed analogies, pill/heading mismatches, or weak interview follow-ups. Cite exact step/moment names.
```

### Visual QA Inspector (`browser`, `Model: "flash"`, reused)
```text
Batched visual QA at `1280×800` (fresh reload per URL) on:
- `http://localhost:3000/login-dev/lesson/<slug>`
Check all steps: `consoleErrors: 0`, `brokenImages: 0`, `horizOverflow: 0 px`, `panelOverflow: 0 px`, `Step by step | See all` on 1 line, bottom pills & Step 6 tabs on 1 line & synced 1-to-1, `PanelLink` `dx: 0` AND zero vertical/horizontal stem crossing ANY box/pill/text, full forms visible cleanly. Report compact PASS/FAIL table + exact numbers + screenshot paths.
```

---

## 6. Known Engine-Protected Lessons

Always double-check with `grep -rn "lessons/system-design/" engines/src/` before starting a batch:

- **Intermediate (already decoupled & safe):**
  - `acid-transactions-consistency` → `engines/src/prepdb.tsx` (`READ_ANOMALY_DB`, `WRITE_ANOMALY_DB`)
  - `database-indexing-optimization` → `engines/src/prepdb.tsx` (`ORDER_PAGE_SIM`)
  - `distributed-caching-redis` → `engines/src/prepsim.tsx`, `walkthrough.tsx` (`RACE_SIM`, `FAILURE_SIM`, `REPLICATION_SIM`, `CACHE_DOWN_SIM`)
  - `circuit-breaker-bulkhead` → `engines/src/prepexplain.tsx`, `prepcompare.tsx` (`CIRCUIT_BREAKER_DEMO`)
  - `auto-scaling-elasticity` → `engines/src/exchange.tsx` (`AUTO_SCALING_DEMO`)
- **Fundamentals (when upgraded later):** `intro-system-design`, `requirements-engineering`, `back-of-envelope-estimation`, `networking-protocols`, `http-https-tls`, `sync-vs-async-communication`, `availability-reliability-durability`, `spof-redundancy`, `load-balancers-traffic`, `caching-fundamentals`, `cdn-edge-caching`, `url-shortener` *(plus `workflows/*.ts` shared with `prepworkflow.tsx` & `stagewait.check.mjs`)*.
- **Hidden (`MENU_HIDDEN`):** `tradeoffs-technology-selection` (`board`, `exchange`, `prepexplain`, `walkthrough`), `api-communication-fundamentals` (`exchange`, `prepcompare`).
- **Advanced:** `consistent-hashing` (`prepflow-diagram.tsx`).
