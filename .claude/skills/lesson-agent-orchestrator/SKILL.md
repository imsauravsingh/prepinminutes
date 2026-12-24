---
name: lesson-agent-orchestrator
description: Token-optimized multi-agent pipeline to design, build, review, and visually verify PrepInMinutes System Design lessons using Orchestrator (Neon) coordination, specialized subagents, fresher-first audits, and interview-scenario upgrades without sacrificing quality.
---

# PrepInMinutes Multi-Agent Lesson Orchestrator (Token-Optimized)

Use this skill whenever upgrading or creating any **Intermediate**, **Advanced**, or **Practice** System Design lesson. Read alongside `.agents/skills/intermediate-lesson-upgrade/SKILL.md` and `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`.

## 1. Role Split & Right-Sized Models (Max Quality, Low Token Burn)

Do **not** run every task on one giant monolithic conversation context. Split independent work across lean, scoped subagents:

| Role | Model / Tool | Owns | Input Budget (Keep Tiny!) | Output Expected |
| --- | --- | --- | --- | --- |
| **Orchestrator (Coordinator)** | `Orchestrator (Neon)` *(user selects in chat, or invoked as coordinator)* | Picks topic order, checks `engines/src/` deps, enforces Master Blueprint gates, integrates edits, commits & pushes | Only `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md` + short target summary | Brief status, final verified diff, commit SHA |
| **Recon / Dependency Scout** | `research` subagent (`Model: "flash"`) | Checks `engines/src/` imports, existing lesson step structure, reused components, valid exports to preserve | Single topic slug + `rg` targets | 15–25 line compact map (exports, steps, reused widgets) |
| **3D Icon Artist** | `image-generator` (run all 4–6 icons **in parallel**!) | Generates bespoke matte-clay pastel **3D icons** matching PrepInMinutes colors on pure `#FFFFFF` background | 2-sentence style prompt per icon | Saved image paths → resize to `256px` JPG (~7–10 KB) in `public/icons/<topic>/` |
| **Content & Layman Architect** | `self` (`Model: "Gemini Neon (Medium)"`) | Designs flexible step count (3–8 steps based on topic need), `End goal` / `Big picture` context bars, layman-first right-panel cards (`Think of it like…` first, jargon in parentheses *after*), `Look here first` cues, `Step by step \| See all steps` storyboard data, and interview scenarios | Target lesson file path + Recon map + Blueprint rules | Clean edits to `src/content/lessons/system-design/<slug>.ts` & `<slug>.check.mjs` |
| **Visual Scene & Motion Builder** | `self` (`Model: "Gemini Neon (Medium)"`) | Builds bespoke white-stage `<Topic>Scene.tsx` + `.module.css` (using `<PrepDB appearance="white" hideControls />` when DB rows are the hero, `IsoSlab`/`IsoCylinder`/bespoke 3D shapes otherwise, zero duplicate `Replay − +`, dynamic `PanelLink` anchors `dx = 0`, 1-to-1 tab/moment sync) | Target scene paths + icon filenames + step outline | Clean scene + `StepPicture.tsx` registration |
| **Fresher & Interview Reviewer** | `research` (`Model: "Gemini Neon (Low)"`) | Cold-reads **every** visible label, right-panel card, and interview Q&A **as a complete fresher**: catches unexplained jargon, missing `End goal`, confusing transitions, rushed analogies, or weak/missing interview follow-up scenarios | Only the edited lesson `.ts` file (or diff) | Concise bullet list of exact fixes (zero praise fluff!) |
| **Visual QA Inspector** | `browser` (`Model: "flash"`, **reuse 1 idle subagent** via `send_message`) | Single batched pass at `1280×800`: checks white stage, single-line top bar, unobstructed callouts, `PanelLink` `dx = 0`, `Step by step \| See all steps`, `0` broken images, `0` console errors, `0 px` overflow | Exact preview URL + compact checklist of steps/frames | Pass/fail + exact numbers (`dx`, overflow px) + screenshot paths |

> **Note:** An agent cannot switch its own active chat model. When starting a new topic batch, ask the owner to keep the main chat on **`Orchestrator (Neon)`** if desired; every `invoke_subagent` call explicitly pins the cheapest capable `Model` listed above.

## 2. Token-Optimization Rules (Never Compromise Output Quality)

1. **Slice, never dump:** Pass subagents exact file paths and concise specs — never paste entire 1,500-line lesson files inside prompts, and ask them to return **compact bullet summaries** (no raw code dumps).
2. **Parallelize independent waves:**
   - **Wave 1 (parallel):** Recon (`flash`) + 4–6 bespoke 3D icons (`image-generator`).
   - **Wave 2 (parallel when disjoint):** Scene builder (`<Topic>Scene.tsx` + CSS) + Lesson copy/data author (`<slug>.ts` + `.check.mjs`), agreeing on `kind`, `moments.length`, and icon filenames *before* spawning.
   - **Wave 3 (sequential fast gate):** 1 combined shell command (`<slug>.check.mjs && ready.check.mjs && npx tsc --noEmit; npm run engines`) + Fresher/Interview audit (`Gemini Neon (Low)`).
   - **Wave 4 (single batched QA):** Apply any audit tweaks → run 1 batched `browser` (`flash`) pass across all steps.
3. **Reuse one `browser` subagent** via `send_message` for the entire topic instead of spawning new browser agents per step.
4. **Preserve existing beloved engines:** Never replace working `PrepDB` row-flying animations with static cards — wrap `<PrepDB appearance="white" hideControls />` instead. Check `rg -n "lessons/system-design/" engines/src/` before changing any exports!
5. **Single source of truth for feedback (Thumb Rule):** Every new owner feedback item gets added immediately to `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`, `.agents/skills/intermediate-lesson-upgrade/SKILL.md`, and `.claude/skills/intermediate-lesson-upgrade/SKILL.md`.

## 3. PrepInMinutes Visual & Content Checklist (Every Topic Must Pass)

- **Theme match:** Pure white `#fff` stage + faint drafting dots (`rgba(42,38,34,0.08)`), ink `#2a2622`, soft borders `#e2d6c6`, pastel tokens from `src/components/lessons/scene.ts` only (`client`, `server`, `lb`, `cdn`, `dns`, `db`, `cache`).
- **Context & End Goal first:** Every step opens with a concise **`End goal` / `Big picture`** banner answering *"What problem are we solving? What will I know at the end?"*.
- **Core concepts ONE-BY-ONE before sub-features (ALL multi-concept topics!):** When a topic title names multiple concepts (e.g., `Block, File & Object Storage`, `Indexing, Query Optimization & Connection Pooling`, `ACID & Transactions`), Step 1 previews those EXACT headline concepts side-by-side, Steps 2..N dedicate separate clear steps to each headline concept in order (explaining helper tricks gently *inside* the concept they belong to), and the Interview whiteboard groups the 3 concepts side-by-side with tabs named directly after them.
- **Layman-first right panel:** Everyday analogies first; put technical terms gently in parentheses *after* the idea makes sense.
- **Flexible step count:** Let the topic decide (3, 5, 6, 7, or 8 steps — never force 6 rigidly).
- **No duplicate toolbars:** Omit extra floating `Replay / − / □ / +` inside canvases when the top lesson bar already provides them.
- **`Step by step | See all steps` storyboard:** Include on every multi-substep section (aligned cleanly in the top-right bar on 1 single line where room allows, with **`Play step →`** jump buttons back into the live animation).
- **Fresher-first interview finale:** End with an interactive whiteboard covering the full flow + realistic interview follow-up scenarios (Q1..Q4+), spoken 30-second pitch, and crisp *Say this / Avoid this* tips — updating existing Q&As whenever stronger real-world scenarios exist!
- **Always show full forms for short forms:** Never leave acronyms/short cuts unexplained (`HA vs FT` → `HA (High Availability) vs FT (Fault Tolerance)`, `DR`, `RTO`, `RPO`, `FIFO`, `LIFO`, `OOM`, `RED`, `USE`, `PII`, `OTel`, `HPA`, `SLI/SLO/SLA`, `JWT`, `RBAC`, `ABAC`, `IDOR`, `mTLS`, etc.) in **both** visual cards (`End goal`, `At a glance`, `stepNote`, `Say while pointing:`) **and** right-panel cards — keep single-line pills compact while spelling full forms out cleanly right beside them.
- **Zero visual defects:** `PanelLink` `dx = 0 px`, dynamic anchors (never parked statically), dotted lines **never crossing ANY box, pill, or text** (routed outside SVG bounds via `frame.top - 8` / `frame.bottom + 8`, or `data-point-under` / `data-point-over`), unobstructed callouts, `0` broken images, `0` console errors, `0 px` horizontal or right-panel overflow at `1280×800`.
- **Instant sidebar checkmark on finish:** Every completed lesson immediately shows its green done mark in the left sidebar (`TOPIC_PROGRESS_EVENT` from `setStoredCandidateOverlay` → `useAreaDetail` + `Sidebar`), never requiring a manual page refresh.
- **Clarity over novelty:** Prefer clean flat rounded pastel cards + custom matte-clay 3D icons over cluttered isometric 3D boxes whenever flat diagrams communicate faster to freshers (`Distributed Caching` lesson learned).
