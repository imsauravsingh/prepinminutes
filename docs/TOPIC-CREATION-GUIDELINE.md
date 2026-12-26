# PrepInMinutes — Topic Creation & Upgrade Guideline

Use this guideline whenever creating or upgrading **any** System Design lesson (**Fundamentals**, **Intermediate**, **Advanced**, or **Practice**). It consolidates every standard and owner-verified QA rule from the completed **17/17 Intermediate** rollout so every future topic ships consistently on the first pass.

> **Companion docs:**
> - [MULTI-AGENT-ORCHESTRATOR.md](./MULTI-AGENT-ORCHESTRATOR.md) — exact orchestrator waves, agent roster, model sizing, & prompt templates
> - [INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md](./INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md) — Intermediate status & feedback history
> - [LESSON-DESIGN-STANDARD.md](./LESSON-DESIGN-STANDARD.md) — visual design tokens
> - [`.agents/skills/intermediate-lesson-upgrade/SKILL.md`](../.agents/skills/intermediate-lesson-upgrade/SKILL.md) — full coding standard
> - [`.agents/skills/lesson-agent-orchestrator/SKILL.md`](../.agents/skills/lesson-agent-orchestrator/SKILL.md) — token-optimized multi-agent roles

---

## 1. Before You Touch Code (Recon & Contract)

1. **Check `engines/src/` dependencies first** so you never break `engines/*.html`:
   ```bash
   grep -rn "lessons/system-design/" engines/src/
   ```
   - If an engine imports the lesson, keep all referenced simulation/model exports intact **and** export a preserved `<TOPIC>_DEMO: Lesson` constant containing the exact step(s) the engine reads, then update the engine import to `<TOPIC>_DEMO` (see `CIRCUIT_BREAKER_DEMO` and `AUTO_SCALING_DEMO`).
2. **Check existing `.check.mjs` tests** to list exact numbers, examples, and exports to preserve.
3. **Lock the shared contract** before writing scene & content files in parallel:
   - `slug`, `title`, `level`, `minutes`, `noLegend: true`
   - Ordered step list (`short`, `tag`, `scene.kind`, `moments.length`, exact moment labels)
   - Icon filenames under `public/icons/<topic>/`
   - `flowOverview` button labels & `chain: string[]` strips on multi-stage steps

---

## 2. Standard Lesson Structure (Core-Concepts-First, Flexible 3–8 Steps)

Never force every topic into 6 identical templates, and never jump into advanced sub-features before teaching the headline concepts named in the title.

| Step | Tag | Purpose | Required Elements |
| --- | --- | --- | --- |
| **Step 1** | `PROBLEM` | Direct visual overview of the headline concepts | Skip old `Watch both` / `Start here` overview tabs. **Strict Step 1 focus:** show **only headline title concepts** as **2–5 clickable pastel cards** (never promote an internal condition or sub-mechanism like `Network Partitions` into a peer pillar card). Explain *what* the concepts are and *where* they are used **before any math/modulo drills** (move `mod N`, formulas, or tuning runs into a later step). Each card uses a bespoke matte-clay 3D icon (`data-point-now` + `data-point-under` + `30px` open bottom channel) + dynamic **`<Selection> — At a glance`** 4-pointer card containing an **animated high-level mini overview diagram** synced to the selected concept + `✓ Big win` / `⚠ Watch out`. |
| **Steps 2..N** | `TECHNIQUE` | One dedicated step per core concept (in title order) | **`End goal`** banner first + **Zero-to-Advanced ramp** (*What → Why → Where → How to choose a DB/system → Scenarios*, never jump straight into failure/edge scenarios) + crisp **flat rounded-card SVG** (animated `<animateMotion>` dots painted *before* status pills) + **`Step by step \| See all steps`** toggle (with **`Play step →`** jump) + **`flowOverview`** modal (`View full flow`) starting from the user/request end-to-end. For real DB/system matrices, split **each category/class into its own `Next`-synced spotlight sub-step** (e.g., `1/3 · CP Databases`, `2/3 · AP Databases`, `3/3 · 1-Node / Tunable`) with rim-aligned `PanelLink` dot and dedicated right-panel detail. |
| **Choose** | `SOLUTION` | Bespoke topic-specific decision scene | 4 clickable real-world scenario cards + animated winning architecture lane + *"Why pick this?"* / *"When to switch later"* cards (never reuse a generic static table). |
| **Interview** | `RECAP` | Interactive fresher-first interview whiteboard | 3-branch whiteboard SVG + **5 single-line tabs** (`Full flow`, `Q1..Q4`) synced 1-to-1 with right panel + `Say while pointing:` bar + clickable Q&A cards + speakable **30-second pitch** with Copy button + 6 memory pills + 3-step story + *Say this / Avoid this*. |

### Domain Intro Topics (`Intro to <Domain>`, e.g., `Intro to System Design`)
Every domain's opening introduction lesson follows this **compact 2-page structure** (never a 4–6 step technical box dump):
- **Length:** Exactly **2 pages** (`What Is It` · `Roadmap`, ~3–4 min read), **no** premature `Watch It Grow` / architecture diagram step before the learner knows the building blocks.
- **Page 1 — `What Is It` (`PROBLEM`, 3 clickable story moments):**
  - Introduce the domain using one **pure everyday analogy** (zero domain acronyms or component boxes the learner hasn't studied yet — e.g., for System Design: `1 Friend` → `500 Friends` → `Real Café Teamwork` roles with zero `LB`, `DB`, `Cache`, `Queue`, `DNS`, or `HTTP` boxes).
  - Include a bottom single-line takeaway banner + active narrator bar (`data-point-now=""` for a straight zero-overlap horizontal `PanelLink`).
- **Page 2 — `Roadmap` (`SOLUTION`, sequential `roadmap.sh`-style tree):**
  - Do **not** draw clients/routers/node diagrams or list dozens of flat topics in one wall.
  - Group **all real DB topics in that domain** into **5–7 logical categories** along a **vertical center spine (`01 ↓ 02 ↓ ...`)** with downward arrowheads and **balanced left/right dashed leaf branches** (all leaf pills single-line, zero wrapping).
  - Use PrepInMinutes' pastel halftone fills (`butter`, `sky`, `mint`, `peach`, `lavender`) with `#2a2622` ink borders, exact topic counts summing to the domain's real topic total, and a **`Boosts:`** line on every center milestone node.
  - Clicking **any milestone node or leaf pill** highlights that category (`#ffcf5b`/`#ffda6a`) and syncs both the bottom `STEP XX` narrator bar and the right `<aside>` (`Topics in this category` with full forms + `What this boosts`).
  - Include a bottom copyable **1-line interview answer** (`Copy answer` → `Copied ✓`).
- **Strict Copy Hygiene (no meta-labels):**
  - Never print audience, format, or prompt instructions inside candidate-facing UI copy (no `"comic-book guide"`, `"for freshers"`, `"(plain English)"`, `"no jargon"`, `"starter guide"`, `"no memorizing"`, or `"2-page"` labels). Keep `subtitle`, `YOU'LL LEARN` (3 short bullets), and card text focused purely on the topic.
- **Right-Corner Sync & Dev Preview Cache:**
  - `DevLessonClient.tsx` and dev-mode `SystemDesignTopicTabs.tsx` pass `{ bypassCache: true }` to `fetchLesson()` so local edits reflect immediately (production keeps the 5-min TTL + ETag `304`).

### Practice Lessons: Interactive `What Is It?` Step 1 + `System Diagram` Before `Full Architecture`
- **Step 1 (`What Is It?`, `PROBLEM`) — Real Interactive End-User App Demo (zero jargon, device-authentic form factor):**
  - Before introducing backend concepts (`Core Design`, `Read/Write`, `QPS`, databases), start every Practice lesson with a **real human-centered app mockup** whose **form factor matches the real product** — **do NOT reuse the same generic desktop browser chrome everywhere**. Pick the authentic experience for the topic:
    - Web/browser products → Browser app + receiver frame (e.g., `URL Shortener`)
    - Mobile/real-world two-sided apps → **Dual smartphones over a live animated map/feed** (e.g., `Ride-Sharing (Uber)` Rider phone with waving rider on curb + cruising cars ↔ Driver partner phone with incoming ride alert & `Accept/Skip`)
    - Developer/infra/API tools → Realistic terminal/CLI, request burst gauge, live conveyor/log stream, or webhook delivery inspector paired with the end-user effect.
  - Map **4 crisp `Next`-synced end-user story sub-steps** (`1 · The Pain` → `2 · User Action` → `3 · Problem Solved` → `4 · End Payoff`), keeping manual interactive clicks working freely anytime and routing `PanelLink` cleanly to whichever frame is highlighted (bottom-bezel anchor into open whitespace above compact footer strips).
  - Keep numbers, fares, ETAs, and copy **100% synced** between the interactive devices and the right-panel cards.
  - Include compact **`Why people love it`** and **`Real examples you already use`** pill strips plus a warm bridge banner (`Step 2: Core Design →`). Never put internal architecture jargon or concept-box diagrams inside Step 1.
- **Actor-Authentic Isometric `System Diagram` Icons:**
  - When a diagram contrasts distinct real-world actors (e.g., **Drivers** vs **Riders** in `Ride-Sharing`), never reuse the generic 16-person `crowd` blob for both sides. Use **`shape: "cars"`** (3 crisp pastel cars on a slab, `captionIcon: "car"`) for vehicle/driver fleets and **`shape: "people"`** (5 crisp spaced riders on a slab) for passenger/customer groups so each actor is instantly recognizable without visual noise.
- **Interactive Isometric `System Diagram` Before `Full Architecture`:**
  - In every **Practice** system design lesson (e.g., `Design a URL Shortener`), insert a dedicated **interactive isometric `System Diagram` step** (`LessonScene` style matching **Fundamentals → Client–Server Basics**) **right BEFORE `Full Architecture`**, keeping `Full Architecture` and all other steps intact.
- Configure the step with `nodes`, `links`, `focus`, `promoteFocus: true`, `autoPlay: true`, `flowOverview`, and tuned `zoom` (e.g. `0.78`) so top-most nodes (like `DNS`) keep clean top clearance inside the stage.
- **Per-focus `PanelLink` target:** set `explains: "<nodeId>"` inside each `StepFocus.view` (`src/components/lessons/types.ts` supports `"explains"`), choosing an outer-edge node on the full-map overview so the dotted connector **never crosses sibling nodes**.
- **Consistent right-panel cards:** render every focus view with `html: true` and `rp-pill` + `rp-flow` + `rp-card` (`Think of it like…` → **Why we added it** → **Drawback / Trade-off**).
- **Single-line pill row & clean captions:** keep all focus pill labels short so **6–7 pills fit on 1 horizontal line** at `1280×800`; prefer clean bottom `captions` over redundant floating `badges` that overlap incoming edges/packets (and on clustered nodes like stacked shards, place a single summary caption under the bottom-most node only). Always match diagram edge/node labels exactly to right-panel analogies (e.g. `0–k, l–Q, R–Z`).

### When to Preserve Existing Engines vs Build Flat Cards
- **Prefer crisp flat rounded pastel cards + custom matte-clay 3D icons** by default — only use isometric 3D boxes when spatial depth genuinely teaches the concept (e.g., edge proxy/gateway layers), never cluttered isometric boxes for flows, eviction, queues, auth, or SLOs.
- **Keep beloved interactive engines when they *are* the hero:**
  - `PrepDB` flying-row animations → embed `<PrepDB appearance="white" hideControls />` with a `Look here first` spotlight bar + full-width highlighted SQL bar directly below.
  - **Never mix dark `PrepSim` boxes inside white-stage lessons:** when upgrading legacy lessons with dark simulation steps (like `mod N` or `How many?`), rebuild them on the same white drafting-dot + pastel palette (`Step by step | See all steps`, pastel bar charts/tables) while keeping `*_SIM` exports intact if `.check.mjs` tests verify them.
  - Interactive `TryIt` sliders / `PrepSim` / `PimDecide` (when already white-mode) → wrap cleanly inside the white stage with **NO** duplicate `Replay / − / □ / +` toolbar inside the canvas.

---

## 3. Fresher-First Copy & Full-Form Rules

Write every topic for a **complete beginner** who has never heard the term before:

1. **Analogy first (`Think of it like…`):** Every moment opens with an everyday analogy *before* gently introducing the technical term in parentheses.
2. **Always show FULL FORMS for every short form / acronym** — in **both** the visual cards (`End goal`, `At a glance`, `stepNote`, `Say while pointing:`, `storyCard`, `memoryPill`) **and** the right-panel cards:
   - Good: `HA (High Availability) vs FT (Fault Tolerance)`, `DR (Disaster Recovery)`, `RTO (Recovery Time Objective)`, `RPO (Recovery Point Objective)`, `FIFO (First In, First Out)`, `OOM (Out Of Memory)`, `SLI (Service Level Indicator)`, `JWT (JSON Web Token)`, `RBAC (Role-Based Access Control)`, `HTTP 503 (Service Unavailable)`.
   - Keep compact bottom button pills (`.pillCompact`) and Step 6 tabs short enough to fit on **1 single line**; put the full form right inside the matching card title, subtitle, `At a glance` pointer, `stepNote`, or right-panel heading.
3. **Standard right-panel helpers** (`promoteMoment: true`, **no** `"IN THIS SECTION"` box):
   ```ts
   const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
     `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
   const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
     `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
       tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
     }>${right}</code></div>`;
   const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
     `<span class="rp-pill" data-tone="${tone}">${text}</span>`;
   ```
   - `rpPill` tones are strictly **`"ok" | "bad" | "warn" | "info"`** (never `"good"`).
   - **Use `rp-pill` + `rp-flow` + `rp-card` on *all* steps** (including legacy `ring` / `board` steps — `LessonPlayer.tsx` auto-applies `.promotedBody` whenever `s.text` contains `rp-`).
   - **Plain, literal stepper names (no idioms):** avoid vague labels like `"In the wild"` — use clear beginner-friendly names like **`"Real Systems"`** (*Where It Is Used*).
   - **Never** write `"3D"` meta-jargon in candidate-facing headings or prose.
   - **Never** put literal markdown backticks inside HTML or JSX strings (use `<code>...</code>` in HTML strings).
   - **Keep `show: []` and `metrics: {}`** on bespoke white-stage steps (no stray top-left metrics).
   - **Always cite exact illustrative framing** when quoting example numbers (e.g., *"in an example 100 requests/second stream"*).
   - **Do NOT recite synthetic sim numbers blindly** inside spoken interview answers — keep `Say this` scripts natural.

---

## 4. Visual System, Custom 3D Icons & Zero-Overlap `PanelLink`

### Palette & Stage Tokens
- Pure white `#fff` stage with faint drafting dots (`radial-gradient(rgba(42,38,34,0.08) 1px, transparent 1px)`, `20px 20px`).
- Ink & borders: `#2a2622`, `1.6–2px` solid, `14–18px` radius, comic shadow `3px 4px 0 #2a2622`.
- Pastels only (from `src/components/lessons/scene.ts`):
  - Client/Server blue: `#dfebf9` / `#1e3568`
  - Green OK / active: `#e2f2d7` / `#244019`
  - Warm yellow / DNS / warn: `#fff3d6` / `#6b4910`
  - Orange / LB: `#fee6cc` / `#7a4414`
  - Purple / DB: `#f2eaf9` / `#4f3285`
  - Pink / Cache: `#fde9ef` / `#7b2541`
  - Coral / Error / Bad: `#fce0dc` / `#a8402f`

### Custom Matte-Clay 3D Icons
- Generate **3–5 bespoke icons per topic** using `image-generator` (**max 6 in parallel** to avoid HTTP 429/503 capacity errors) on a pure solid `#FFFFFF` background with no text or external shadows.
- Resize via `sips` to `256px` JPG (`quality 82`, **~6–11 KB** each) under `public/icons/<topic>/<name>.jpg`.
- Render with `mix-blend-mode: multiply` so white backgrounds disappear seamlessly on pastel cards.

### Zero-Overlap `PanelLink` Dotted-Line Rules (Check the ENTIRE Path!)
`src/components/workflow/PanelLink.tsx` automatically routes horizontal SVG runs **8 px outside** the SVG bounds (`frame.top - 8` / `frame.bottom + 8`), so **vertical anchor placement** is critical:
- **HTML cards** (`Step 1` / `Choose` grids): put `data-point-now=""` and `data-point-under=""` on the active card with at least a **`30px` open bottom channel** (`margin-bottom` + `gap`) underneath.
- **SVG top-half anchors** (`y < viewBox.height / 2`): place the invisible `<rect data-point-now="" width="2" height="2" />` **flush on the TOP center rim** of the highlighted box/card so the vertical stem exits straight **UP** into empty whitespace.
- **SVG bottom-half anchors** (`y >= viewBox.height / 2`): place `<rect data-point-now="" width="2" height="2" />` **flush on the BOTTOM center rim** of the highlighted box/card (including Step 6 Branch 3 boxes and bottom lanes!) so the vertical stem exits straight **DOWN** — **never** on the top rim of a bottom-half card!
- **Never park an anchor statically** — it must move dynamically with the active moment/tab (`dx = 0`).
- **Right-panel wrapping & `.subFact` spacing:** `.rp-card` and `.rp-card code` enforce `overflow-wrap: anywhere; word-break: break-word;` so long JSON/URL strings never overflow `[data-comic-panel]`. Keep `.subPanel .subFact` left label column wide (`84px`, `gap: 10px`) so uppercase names like `MEMCACHED` never touch the value column.
- **SVG badge & inner-wire clearance:** Verify compact matrix rows and winning-lane cards leave clean horizontal space before right-aligned pills (like `PICK ✓`), and route animated dashed curves *around* inner ring text labels (never through center text).

---

## 5. Completion Celebration, Instant Sidebar Checkmark & Next Topics

Already wired globally — keep these invariants intact:
1. **`Finish lesson`** saves immediately and renders **`LessonCompleteCard` embedded directly inside `[data-lesson-stage]`** (`src/components/lessons/LessonCompleteCard.tsx` with `embedded` prop): keeps the normal lesson header, `Back` / `Start again` / `Full screen` bar, `IN THIS LESSON` stepper, and right panel (`DONE · N/N · COMPLETE` + all `YOU'LL LEARN` green), hides `Replay`/`Play` and `PanelLink`, drops outer borders/shadows (no double box), shows **`Successfully Completed`**, explicit **`Progress saved`** (or **`Not saved · Retry`**), and **4 clickable next-topic cards** — **NO** full-page replacement, **NO** auto-redirect, **NO** `Browse all topics` / `Review this lesson` buttons.
2. **Instant left-sidebar green checkmark (no refresh, no full reload):** `setStoredCandidateOverlay` in `src/hooks/useCurriculum.ts` broadcasts `TOPIC_PROGRESS_EVENT` (`pim:topic-progress-updated`). `src/hooks/useAreaDetail.ts` keeps a **shared module-level in-memory store (`areaStore`) + `localStorage` cache (`pim_dashboard_progress_cache_v1`)** with **in-flight deduplication** and a **5-min freshness TTL** (`useCompanyFocus.ts` has the same 10-min TTL + deduplication), while `AreaNav.tsx` persists the open section in `sessionStorage` (`pim.nav.openSection.<domain>`). On `TOPIC_PROGRESS_EVENT`, `patchTopicProgressInStore` updates **only that single `topicSlug`** — zero sidebar reload, zero checkmark flash, zero redundant API calls when switching menus.
3. **Dynamic upcoming recommendations:** Both `SystemDesignTopicTabs.tsx` (live `navSections` + `practiced` state) and `/login-dev/lesson/[slug]/page.tsx` call **`getUpcomingTopics`** (`src/lib/upcomingTopics.ts`) to suggest the next **4 upcoming uncompleted topics** right after the current lesson (never a hardcoded old list).

---

## 6. Files Touched Per Topic

1. `public/icons/<topic>/*.jpg` (3–5 resized `256px` clay icons)
2. `src/components/workflow/<Topic>Scene.module.css` & `<Topic>Scene.tsx`
3. `src/components/workflow/StepPicture.tsx` (import + `StepScene` union + render switch)
4. `src/content/lessons/system-design/<slug>.ts` & `<slug>.check.mjs`
5. `src/lib/menuLabels.ts` (remove `<slug>` from `MENU_SOON` if present; never touch `MENU_HIDDEN` unless requested)
6. `engines/src/*.tsx` (only if the lesson has an engine dependency)

---

## 7. Token-Optimized Multi-Agent Build Pipeline

| Wave | Agents & Models | Parallel? | Output |
| --- | --- | --- | --- |
| **1. Recon & Icons** | `research` (`flash`) + `image-generator` (≤6 at a time) | Yes | 20-line dependency/concept map + resized `256px` JPGs |
| **2. Build** | `<Topic>Scene` (`Gemini Neon (Medium)`) + `<slug>.ts` & `.check.mjs` (`Gemini Neon (Medium)`) | Yes (locked contract) | Disjoint scene + content files |
| **3. Audit & Gate** | Fresher cold-read (`Gemini Neon (Low)`) + checks + `ready.check.mjs` + `npm run engines` (if shared/engine changed) + `npx tsc --noEmit` | Yes (audit while wiring) | Inline jargon glosses + green tests + `0` source TS errors |
| **4. Visual QA** | **1 reused** `browser` (`flash`) at `1280×800` | Single batched pass | Verified screenshots, `dx = 0`, full-path check |

---

## 8. Pre-Push Verification Checklist

Every topic must pass **all** of these before committing:

- [ ] `<slug>.check.mjs` passes (structure, preserved exports, math, copy hygiene).
- [ ] `ready.check.mjs` matches `index.ts`.
- [ ] `npm run engines` succeeds (whenever `engines/src/*` or shared `src/components/workflow/*` changed).
- [ ] `npx tsc --noEmit` reports **`0` source errors**.
- [ ] Live browser check at **`1280×800`** (fresh reload):
  - [ ] `consoleErrors: 0`, `brokenImages: 0`
  - [ ] `horizOverflow: 0 px` & `panelOverflow: 0 px`
  - [ ] `Step by step | See all steps` toggle works & sits on 1 line
  - [ ] Bottom pill rows (especially 6–8 pills) & Step 6 tabs sit on 1 line (`fitsContainer: true`, `0 px` overflow) and stay 1-to-1 synced with right panel
  - [ ] Compact SVG table rows, winning-lane badges (e.g., `PICK ✓`), `.subFact` labels, and inner mini-diagram curves have clean spacing with zero text collisions
  - [ ] Every `PanelLink` dot has `dx = 0` **AND** its entire vertical + horizontal dashed path crosses **zero** boxes, pills, or text
  - [ ] Full forms shown for every acronym/short form in both visual cards and right panel
  - [ ] Zero `"3D"` meta-jargon, zero literal backticks in rendered UI
- [ ] Working tree clean, committed & pushed to the feature branch when requested.

---

## 9. Continuous Improvement (Thumb Rule)

Whenever the owner gives new feedback or flags a defect, **immediately** add the improvement rule to:
1. `docs/TOPIC-CREATION-GUIDELINE.md` *(this file)*
2. `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`
3. `.agents/skills/intermediate-lesson-upgrade/SKILL.md` + `.claude/skills/intermediate-lesson-upgrade/SKILL.md`
4. `.agents/skills/lesson-agent-orchestrator/SKILL.md` + `.claude/skills/lesson-agent-orchestrator/SKILL.md`
