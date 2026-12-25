# Intermediate Lessons Master Blueprint & Feedback Retrospective

> **Purpose:** Single source of truth synthesizing **every piece of owner feedback**, **every mistake we made and fixed**, and the **exact gold-standard blueprint** discovered across **Proxies & API Gateway**, **Monolith vs Microservices**, **Event-Driven & Pub/Sub**, and **Service Discovery**.
>
> **Review this document before upgrading any remaining Intermediate, Advanced, or Practice System Design lesson so the same mistakes are **never repeated**.**
>
> **Thumb Rule (Continuous Learning):** Whenever the owner gives **any** new feedback or catches a mistake, immediately record it as a permanent rule in **both** this document (Retrospective Table / Pre-Ship Gate) **and** `.agents/skills/intermediate-lesson-upgrade/SKILL.md` + `.claude/skills/intermediate-lesson-upgrade/SKILL.md` in the same session so future topics never repeat it.

---

## 1. Who the End User Is & How We Teach Them

- **Target reader:** A **complete fresher** (student or early-career engineer) who may have **never** used Kubernetes, Consul, Kafka, Redis, circuit breakers, or distributed tracing in production.
- **Core rule:** *Never write for senior engineers reciting buzzwords.* Write like a kind, clear mentor explaining the concept at a whiteboard to a friend on day 1:
  1. **Start with the everyday problem** (*“Why do we even need this?”*) before naming tools or protocols.
  2. **Open hard ideas with a real-life analogy** (`Think of it like…`: phone contacts, food truck vs food court, hotel front desk, DVR tape, cashier flipping a lane sign, firing all 40 cashiers for a Wi-Fi blip).
  3. **Explain every technical term right where it first appears** — never drop raw jargon:
     - `ECONNREFUSED` → *(“nobody is listening here!”)*
     - `SDK` → *(“helper library”)*
     - `JVM` → *(“Java apps”)*
     - `GC pause` → *(“tiny 1-second memory cleanup”)*
     - `deadlock` → *(“two tasks frozen waiting on each other forever”)*
     - `round-robin` → *(“taking turns: A, B, A, B”)*
     - `jitter` → *(“small random delays”)*
     - `Raft quorum` → *(“multiple backup copies staying in sync”)*
     - `TTL` → *(“countdown clock before removing a silent pod”)*
  4. **Separate short diagram labels from full spoken explanations:** keep diagram labels crisp (`Pod A · .4`, `Users svc`, `Registry`), and put the full, plain-English sentences in the right panel.
  5. **Keep tone calm, practical, and interview-ready:** no meta-jargon like `"3D pipeline"`, `"3DH"`, or `"Enforce Clean Walls First"` in candidate-facing titles.

---

## 2. Retrospective: Feedback, Mistakes We Made & Permanent Fixes

These are the real mistakes caught across our 4 flagship topics — every future lesson must check against this table **before** showing work to the owner.

| Area | Mistake We Made | Owner Feedback | Permanent Fix / Rule |
| --- | --- | --- | --- |
| **Step 1 openings** | Copied `Start here` / `Compare` overview pages from Fundamentals. | Don't repeat Fundamentals; start cleanly on the core roles/styles one by one. | Skip `Start here`/`Compare` openers. Launch directly into 3–5 clickable concept cards + dynamic **`At a glance`** 4-pointer card. |
| **Stage clutter & boxes** | Wrapped diagrams in heavy extra black rounded boxes (`2px solid #2a2622`, shadow) with giant always-visible JSON boxes underneath. | Diagram looked cramped/tiny; keep it simple and open like **Monolith Step 2 (`1 DB vs 3 DBs`)**. | Use clean open borderless **`.openStage`** (`1.5px solid #e2d6c6`, white drafting-dot background). Move heavy JSON/wire payloads into **hover/click tooltips** on the 3D blocks so the diagram breathes. |
| **Desktop blank gap** | CSS Grid stretched the left `.sceneCard` taller than the diagram to match the right column height, leaving empty space below the legend. | Too much wasted blank space below `request · heartbeat · register · failed call`. | Keep **`align-items: start;`** on `.root` in `LessonPlayer.module.css` so the left card tightly hugs its diagram + pills + legend (`~26 px` gap). |
| **Metrics & pills placement** | Put the 6 step selector pills at the *top* and 4 KPI cards at the *bottom* on `Why discovery`. | Move `Lookup key`, `Healthy pods`, `Failed calls`, `Config edits` to the **top-left header inside the diagram** and move the 6 pills **below** the diagram (like Monolith Step 2). | On clean isometric stages, tuck compact metrics into **`.headerMetrics`** (top-left inside diagram) and place scenario pills + 1-line note + dot legend in **`.footerBar`** underneath. |
| **Topic-authentic 3D visuals** | Used flat boxes or tried forcing a hexagon onto Event-Driven `Pub/Sub topic`. | A topic is NOT a hexagon — design a **transparent cylindrical tube** with messages passing through it! Build custom **3D icons** per topic. | Never reuse one fixed shape across topics. Generate lightweight **custom 3D pastel clay icons** (`public/icons/<topic>/`, resized `256px` ~7–10 KB each, pure `#FFFFFF` blended via `mix-blend-mode: multiply`), use **true isometric `IsoSlab` / `IsoCylinder`** (`src/components/lessons/scene.ts`), or add new reusable 3D shapes (like `shape: "topic"`). |
| **Unmapped color tokens** | Used unmapped `color: "edge"` in Monolith Step 2 (`Modular App`), rendering dark/black with poor contrast. | Colors must follow PrepInMinutes pastel palette. | Use **only** mapped tokens from `src/components/lessons/scene.ts`: `client`, `server`, `lb`, `cdn`, `dns`, `db`, `cache`. |
| **Wire / label collisions** | `Checkout → Pod A` crossed the face of `Registry`; `Checkout → Pod D` crossed `UP · zone 1b`; `heartbeat 5 s` touched `Registry`; animated packet dots painted *over* pill text. | Clean routing only — wires must never cut across cylinder labels, boxes, or text. | Route wires around open channels; paint **`<animateMotion>` dots BEFORE status pills** so dots glide *underneath* crisp pill text; use **negative `begin="-0.xs"`** delays so zero dots park at `(0,0)`. |
| **Tooltip flicker** | Used `hovered ?? pinned` + `transform: translateY(-4px)` on `.isoNode:hover` + `pointer-events: auto` on hover tooltips, causing enter/leave flicker loops and swapping pinned cards. | Clicking one component and moving/clicking another caused tooltips to fluctuate and overlap unreadably. | Always use **`pinned ?? hovered`**, static hover glow (no jumping `translateY`), and **`pointerEvents: pinned ? "auto" : "none"`** on `.isoTooltip`. |
| **`PanelLink` dotted connector bugs** | (1) Cut across sibling cards on Step 1. (2) Anchored to outer HTML `.canvasCard` so on shorter right bubbles the horizontal line pointed into empty air (`3/6`!). (3) Vertical line dropped through `Checkout svc` / `Pod C` text labels. (4) Stayed parked permanently at one fixed coordinate on Step 6 instead of pointing to the active component. | Dotted line must **always** plug straight into the right-side bubble AND dynamically point to the **exact component** being explained without crossing boxes or labels. | (1) Step 1 cards use **`data-point-now=""` + `data-point-under=""`** with `30px` open channel underneath. (2) Interactive SVG steps place an invisible **`2×2` `data-point-now=""` `<rect>`** cleared `6px` outside each active component's label (or top rim of upper-half components). (3) **Never** hardcode a single static anchor across multiple modes. (4) `PanelLink` must achieve **`dx = 0.0 px`** to `[data-comic-panel].left` across every substep. |
| **Right panel too thin / out of sync** | (1) Used jargon titles (`3DH pipeline`), `"IN THIS SECTION"` box, and paragraph blobs. (2) Clicking `Q4 · Registry down!` on Step 6 still displayed `Tip 4: Nail /livez vs /readyz`! (3) Left `Lifecycle 1/3/5/6` and `Choose 1–4` with only 1–2 short lines. | Right panel must **always** match the exact selected item, give rich fresher-friendly context, and format points cleanly one by one. | (1) Maintain strict **1-to-1 sync** (`moments.length === tabs.length`, clicking ANY tab, card, or `Next point` updates both sides). (2) Every moment includes `rpPill` + `rpFlow` + **`Think of it like…`** + plain-English explanation + **`Why it matters` / `Big win` / `Watch out`**. (3) No `"IN THIS SECTION"` box, no literal backticks in plain JSX strings, only `"ok" \| "bad" \| "warn" \| "info"` in `rpPill`. |
| **Generic `Choose` & `Interview answer`** | Reused the same `PrepCompare` table and static 5-box recap across unrelated topics. | Step 5 (`Choose`) and Step 6 (`Interview answer`) depend on the topic — design them uniquely! Step 6 needs a **full interactive whiteboard** showing how to explain the whole flow + answer every Q&A right inside the drawing. | Build a **bespoke `Choose` scene** with custom animated 3D diagrams for each winning case. Build a **bespoke interactive `Interview Whiteboard`** where clicking `Full flow` or `Q1..Q4` spotlights that exact path, updates `"Say while pointing:"`, moves the dotted connector, and syncs a rich fresher-first right panel. |
| **Incomplete `Next point` walkthrough** | Monolith Step 4 skipped straight to Step 5 instead of walking every slow/timeout/fallback config. | `Next` must walk every scenario/config one by one from start to end. | Every substep, scenario, or failure case (e.g., `200`, `401`, `429`, `504`; `no timeout` → `+ fallback`) must step through cleanly via `Next point` before advancing to the next lesson step. |
| **Missing `flowOverview` context** | Full-flow modal started mid-pipeline (`TLS terminate`) instead of starting at the user/client. | Always start from **Client / Shopper → ... → Done** so a fresher connects all the dots. | Include **`flowOverview`** (`View full flow →` button) on every multi-step journey with a 1-line `chain` pill strip starting from the caller/user. |
| **Keep `PrepDB` row-flying animations & add `Look here first` cue** | On ACID Step 3 (`Anomalies`), we first kept the beige `PrepDB` shell, then over-corrected by replacing its beloved flying-row animation with heavy bold `Session T1 | DB | Session T2` diagram cards. | Earlier `PrepDB` flying-row animation was better — only wanted the white background matching Step 2, highlighted SQL directly below the tables, lighter/thinner icons & borders (never too bold), and a clear cue telling freshers *what to notice first* instead of clicking Next blindly. | **Never** replace `PrepDB`'s flying-row animation (`DbStage`) with static boxy cards when database rows ARE the concept! Reuse `<PrepDB appearance="white" hideControls ... />` inside `.openStage` (white drafting-dot grid, slim hairline borders, small thin icons, full-width SQL bar below highlighting every active query line), add a **`Look here first`** spotlight banner naming *exactly what to watch* + *why it matters* on every frame, and keep `READ_ANOMALY_DB` / `WRITE_ANOMALY_DB` exported verbatim for `engines/src/prepdb.tsx`. |
| **No duplicate canvas `Replay / − / □ / +` toolbar** | Added a second floating `Replay | − | □ | +` control bar inside the Step 3 `PrepDB` canvas even though the lesson bar directly above already had `Replay`, `Play`, and `Full screen`. | Remove redundant `Replay − +` inside the diagram. | Do **not** add duplicate `Replay / zoom` toolbars inside embedded white-mode canvases when the outer lesson bar already exposes `Replay`, `Play`, and `Full screen`. |
| **Context & End Goal FIRST (no blind mechanics!)** | Jumped straight into `BEGIN` / `WAL` / `Alice −500` on Step 2 and `Dirty read 1/3` on Step 3 without first telling a complete fresher *what problem we're solving*, *what the end goal is*, or *why an interviewer cares*. | Explain the **end goal & big picture FIRST** before stepping through details — and keep **right-panel copy in very layman everyday words**! | Every step MUST open with a crisp **`End goal` / `Big picture` context bar** (*“What problem are we solving? What will you know at the end?”*) in plain human words. Introduce tech terms gently *in parentheses* **after** the everyday analogy. |
| **Flexible step count (topic drives length)** | Treated `6 steps` as a rigid mandate across every topic. | Don't force 6 steps everywhere — use 3, 5, 6, 7, or 8 steps depending on what the topic genuinely needs for a fresher to master it for interviews. | The 6-step blueprint is a *default guide*, NOT a hard cap. Add or combine steps whenever a topic truly needs more (or fewer) steps to teach the end-to-end picture clearly! |
| **`See all steps` storyboard toggle inside multi-substep sections** | Candidates could only advance one substep at a time (`Next point`), making it hard to see the whole sequence side-by-side when revising or trying to connect dots. | Add a clean option inside multi-substep sections so candidates can **either** see **all substeps at once** in one visual storyboard **or** continue step by step interactively. | On multi-substep scenes (transfer walkthroughs, bug labs, lifecycles), include a compact **`Step by step | See all steps`** segmented toggle right inside the white stage header. `See all steps` renders a crisp scannable timeline of every frame (mini state pills, SQL/action, plain-English note, and a **`Play this step →`** jump button returning straight to that animated frame). |
| **Universal visual-first & zero text-wall standard** | Risk of applying rules only to one topic or writing long reading-heavy paragraphs that annoy candidates. | Apply these rules to **ALL topics** (not just ACID). Reading text walls is annoying — teach with relatable infographics, action, animation, motion, varied modern diagrams, and bespoke 3D icons when applicable, led by **`Orchestrator (Neon)`** with right-sized models so quality always improves and tokens stay optimized. | Every topic (Intermediate, Advanced, Practice) must follow the multi-agent pipeline in `.agents/skills/lesson-agent-orchestrator/SKILL.md`: start with visual intuition, keep copy short and relatable for a complete beginner, end with an Interview Whiteboard, and never ship a topic without Fresher + Visual QA sign-off. |
| **In-page `Congratulations!` completion (save immediately, zero button clutter)** | Finishing the last step previously redirected to `/prepare/system-design`, and later showed two extra bottom buttons (`Browse all topics` & `Review this lesson`) without an explicit saved confirmation. | Save progress immediately when finishing, show **Congratulations** + explicit **`Progress saved`** right inside the lesson/diagram area, and **omit** the `Browse all topics` & `Review this lesson` buttons. | `SystemDesignTopicTabs` triggers `markTopicDone` immediately on `Finish lesson` and renders **`LessonCompleteCard`** showing **`Successfully Completed`** + live **`Saving progress…` / `Progress saved` / `Retry`** pill, checklist mastery, and 4 clickable next-topic cards (only `Practice the interview` button when interviews are enabled). |
| **Teach Core Concepts ONE-BY-ONE before sub-features (ALL multi-concept topics!)** | On `Block, File & Object Storage`, Step 1 showed the 3 storage types, then Steps 2–4 jumped straight into `Presigned upload`, `Multipart`, and `Replication` — leaving complete beginners totally lost on what Block, File, and Object even do! | When a topic covers N core concepts (e.g., Block + File + Object), dedicate **separate clear steps to each core concept in order** (Step 2: Block, Step 3: File, Step 4: Object), cover only the interview-essential details (explain helper tricks like presigned URL / multipart gently *inside* Object), compare all N in Step 5 (`Choose`), and keep Step 6 (`Interview`) strictly focused on those core concepts! | **Rule for ALL future topics:** Never jump to advanced sub-features before giving every headline concept its own dedicated step (`Overview → Concept A → Concept B → Concept C → Choose → Interview`), and name every Step 6 Q&A directly after the concepts freshers just learned. |
| **Verify EVERY `PanelLink` dot actually touches its named box/pill** | On `Distributed Caching → Step 2 (Write Patterns)`, frames 3 (`Write-Behind`) and 4 (`Update race bug`) had `data-point-now` floating in empty white space between boxes and dropping vertically straight through the bottom caption pill; frame 2 was 58 px off-center on `Postgres DB`. | Every dotted line MUST connect flush to the **exact box or pill** being explained on the right panel — never float in empty inter-box gaps or cut through pills. | Always check exact dot coordinates vs box bounding boxes across **every substep** (not just `dx: 0`), anchoring snug on the top center rim of the named box/pill (`y < viewBox.h / 2` so lines rise cleanly over empty top air!). |

---

## 3. Master 6-Step Blueprint for Every Topic

Each topic keeps a **consistent outer shell** (so candidates never feel lost) while making the **inner visuals, 3D icons, and metaphors 100% unique to the topic**:

1. **Step 1 — Bespoke Concept Comparison (`PROBLEM`)**
   - 3–5 clickable concept cards with custom **3D clay icons** (e.g., Client-side / Server-side / DNS; Monolith / Modular / Microservices; Queue / Pub/Sub / Log).
   - Active card has `data-point-now=""` + `data-point-under=""` with at least `30px` open gap (`margin-bottom: 18px` + `gap: 12px`) underneath so `PanelLink` drops below neighboring cards straight into the right bubble.
   - Below that open gap: dynamic **`<Concept> — At a glance`** card with **4 short scannable pointers** (2×2 grid) + **`✓ Big win:`** and **`⚠ Watch out:`**.
   - Paused by default (`autoPlay` off), zero top-left `metrics`.

2. **Step 2 — Clean Isometric 3D End-to-End Flow (`TECHNIQUE`)**
   - **Preferred pattern (Monolith Step 2 / Service Discovery Step 2):**
     - Open borderless white drafting-grid stage (**`.openStage`**, no inner black rectangle!).
     - Compact top-left **`.headerMetrics`** (only when numbers meaningfully change) + subtle `Hover/click any block for data` pill.
     - True **isometric 3D blocks (`IsoSlab` / `IsoCylinder` / custom 3D shape)** with soft drop shadows, pastel faces, custom miniature 3D clay icons, and smooth `<animateMotion>` packets painted *before* status pills.
     - **Hover/click tooltips** (`pinned ?? hovered`, static hover highlight, `pointerEvents: pinned ? "auto" : "none"`) revealing live JSON / wire / HTTP data on demand without cluttering the stage.
     - Scenario pills + 1-line summary + dot legend tucked cleanly in **`.footerBar`** *below* the diagram.
     - Dynamic `data-point-now` anchor positioned `6px` clear of labels on the active 3D component.
     - **`flowOverview`** modal starting from **Client / Shopper → ... → Done**.
   - *(Note: `PrepFlow` steps may use `autoPlay: true` strictly for continuous ambient flow; interactive steppers stay paused by default.)*

3. **Step 3 — Bespoke Interactive Lifecycle / Mechanic Walkthrough (`TECHNIQUE`)**
   - Custom visual mechanic shaped like the real concept (not reused boxes!):
     - *Pub/Sub* → 3D horizontal `topic` cylinder + per-subscriber held buffers
     - *Service Discovery* → Registry table + live 15 s heartbeat/TTL countdown clock + crash/stale/evict/graceful stop
     - *Message Queues* → Visibility timeout conveyor + crash simulator
     - *Storage* → 4-chunk multipart upload visualizer
     - *Rate Limiting (upcoming)* → Token bucket / sliding window log visualizer
     - *Circuit Breaker (upcoming)* → Physical Closed / Open / Half-Open switch
   - `Full flow:` tracker strip at top, custom 3D clay icons, animated motion, and **dynamic `data-point-now` SVG anchors** moving cleanly to the active component on every substep.

4. **Step 4 — Failure Modes / Rules / Trade-offs Simulator (`TECHNIQUE`)**
   - Real **visual SVG diagrams** comparing **BAD vs GOOD** blast radius (e.g., `/livez` hitting Postgres and crashing all 40 pods vs local `/livez` surviving!), NOT just text bullets.
   - `Next point` steps through every single scenario one by one before advancing to Step 5.
   - Compact **`— Rule of thumb`** / **`— Probe rule`** 4-pointer card underneath (`Big win` + `Watch out`).

5. **Step 5 — Bespoke Topic-Specific Decision Scene (`SOLUTION`)**
   - **Never blindly copy the generic `PrepCompare` template.**
   - 4 clickable real-world case cards (`data-point-now=""` + `data-point-under=""` with `30px` channel underneath) showing 3D clay icons.
   - Below: a **custom animated 3D architecture diagram** showing the *exact winning pattern* for that case (e.g., `Registry DOWN → 40 s local cache bypass`, `#0..#4` replayable Kafka tape).
   - Concise **`Why pick...?`** (green) and **`When to switch later`** (amber) boxes.

6. **Step 6 — Interactive Interview Whiteboard (`RECAP`)**
   - Full end-to-end **open isometric whiteboard** containing all core components + custom 3D clay icons.
   - Interactive lens tabs (`Full flow (①→④)`, `Q1`, `Q2`, `Q3`, `Q4`) **1-to-1 synced** with:
     - The **Q&A cards** directly underneath
     - The **spotlighted whiteboard path** (dimming unrelated nodes, animating the active fix/fallback arc)
     - The **`Say while pointing:`** callout bar inside the whiteboard
     - The **dynamic `data-point-now` anchor** (moving to the exact component explained on the right!)
     - The **rich fresher-first right-side comic bubble** (`moments.length === 1 + followUps.length`)
   - Below Q&A cards: speakable **30-second plain-English pitch** + `Copy answer` button + 6 memory pills + 3-step story strip + **Say this / Avoid this**.

---

## 4. Visual, Icon, Motion & Right-Panel Standards

### Visual Palette (`src/components/lessons/scene.ts`)
- Pure white stage (`#fff`), faint drafting dot grid (`rgba(42,38,34,0.08)`, `20px × 20px`), ink `#2a2622`, soft outer border `#e2d6c6`.
- Pastels only:
  - `client`: `#dfebf9` / `#b9cdf7` (blue)
  - `server` / `cdn`: `#e2f2d7` / `#cfe5b8` (sage green)
  - `dns` / warning: `#fff3d6` / `#f3d48a` (warm yellow/amber)
  - `lb` / router: `#fee6cc` / `#f2b27e` (peach orange)
  - `db`: `#f2eaf9` / `#d3c3f0` (lavender purple)
  - `cache`: `#fde9ef` / `#f1b5c6` (pastel pink)
  - Error / alert: `#fce0dc` / `#f3c9c2` / `#a8402f`

### Custom 3D Clay Icons
- Generate bespoke topic icon sets into `public/icons/<topic>/` using the same matte-clay pastel studio aesthetic:
  - Pure solid `#FFFFFF` background, soft grounded contact shadow, **NO text/letters/numbers/watermarks**.
  - Resize every icon with `sips -Z 256` (~7–10 KB per icon, total ~40–60 KB per lesson!).
  - Blend cleanly with `mix-blend-mode: multiply` inside white rounded medallions or on top faces of `IsoSlab` / `IsoCylinder`.

### Motion & Accessibility
- Marching dashed wires (`wire-march` keyframes) + `<animateMotion>` packet dots with **negative `begin="-0.xs"`** offsets (no dots sitting at `(0,0)`).
- Always paint **dots BEFORE status pills** so labels stay razor crisp.
- Wrap all animations in `@media (prefers-reduced-motion: reduce)`.
- Hover states use static subtle glow/shadow — never jump with `translateY` on mouseover targets that open tooltips.

### Right-Side Comic Bubble Helpers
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
- `rpPill` tones: **only** `"ok" | "bad" | "warn" | "info"` (never `"good"`).
- **Never** put an `"IN THIS SECTION"` box inside promoted bubbles.
- **Never** put literal markdown backticks (`` ` ``) inside plain JSX strings.
- **Every moment** must give a fresher enough context to *understand and explain it aloud*, fitting with **`0 px` overflow** inside the `356–360px` comic bubble.

---

## 5. Pre-Ship QA Checklist (Zero-Repeat Gate)

Before committing or presenting **any** upgraded lesson, confirm every item below:

- [ ] **Engine dependencies checked:** `grep -rn "lessons/system-design/" engines/src/` (keep exported sims intact; run `npm run engines` if shared engine/scene files changed).
- [ ] **Checks pass:** `<slug>.check.mjs`, `ready.check.mjs`, and `npx tsc --noEmit` (0 source errors).
- [ ] **Custom 3D icons loaded:** all `<img>` and SVG `<image>` tags load with **`0` broken images** and tiny resized file sizes (`256px`).
- [ ] **No visual clutter / wasted gap:** Step 2 uses clean open `.openStage` (no inner black rectangle), top-left `.headerMetrics` (when numeric), bottom `.footerBar` pills + dot legend, and tight desktop bottom spacing (`~26 px`).
- [ ] **Tooltips rock-solid:** `pinned ?? hovered`, static hover highlight, `pointerEvents: pinned ? "auto" : "none"` on hover-only tooltips — zero flicker!
- [ ] **`PanelLink` dynamic & exact:** programmatically verify `join.x === panel.left` (**`dx = 0.0 px`**), `join.y` inside `[panel.top, panel.bottom]`, **`dot` actually moves** to the active component across modes, and **zero** crossed text/boxes/pills.
- [ ] **1-to-1 right-panel sync:** clicking ANY tab, card, Q&A item, or `Next point` button updates **both** diagram and right panel together (`moments.length === options.length`).
- [ ] **Fresher-first copy audit:** read every right-panel card as someone new to system design — analogy present, jargon explained, spoken interview wording clear, zero raw backticks, zero `"3D"` meta-jargon, **`0 px` overflow** inside `[data-comic-panel]`.
- [ ] **Console clean:** **`0` console errors** at `1280×800`.
- [ ] **Commit & push cleanly** on `antigravity/phase-4` before starting the next topic.

---

## 6. Intermediate Curriculum Status & Roadmap

### Hidden (`MENU_HIDDEN` — do not touch)
- `tradeoffs-technology-selection` (Design Trade-offs)
- `api-communication-fundamentals` (API Protocols)
- `data-serialization-schema` (Serialization & Schemas)

### Completed & Open in Menu (17 / 17 active — COMPLETE!)
| Slug | Title | Bespoke Highlights |
| --- | --- | --- |
| `api-gateway-reverse-proxy` | Proxies & API Gateway | 5 isometric edge roles, 4-scenario pipeline (`200/401/429/504`), Thin vs God boundary |
| `monolith-to-microservices` | Monolith vs Microservices | 3 shapes + `At a glance`, isometric `1 DB vs 3 DBs` (incl. Modular), 6-step Strangler migration, 5-step Slow Inventory walkthrough |
| `event-driven-pub-sub` | Event-Driven & Pub/Sub | 3D horizontal `topic` cylinder w/ flowing dots, 3-lane fan-out buffers, Risk/Fix SVGs, bespoke Choose (`#0..#4` retained log tape) |
| `service-discovery-health` | Service Discovery | 7 custom 3D clay icons, open isometric `Why discovery` w/ flicker-free hover/click tooltips, animated Lifecycle + Probe blast-radius SVGs, bespoke `Choose`, 1-to-1 synced interactive `Interview Whiteboard` |
| `message-queues-async-processing` | Message Queues | Standard/FIFO/DLQ + `At a glance`, `autoPlay` pipe, 6-stage Visibility Timeout conveyor, DLQ SVGs, bespoke `Choose` |
| `block-file-object-storage` | Block, File & Object Storage | Core-concepts-first: `3 Types → Block → File → Object → Choose → Interview` + 4 clay icons |
| `acid-transactions-consistency` | ACID & Transactions | `PrepDB` white flying-row anomalies + `Step by step | See all steps`, MVCC, 5-tab whiteboard |
| `database-indexing-optimization` | Database Indexing | Core-concepts-first: `3 Pillars → Indexing → EXPLAIN & N+1 → Sort & Page (PrepDB) → Conn Pooling → Interview` + 5 clay icons |
| `distributed-caching-redis` | Distributed Caching (Redis) | Classic clean flat rounded-card design (owner preferred flat over isometric 3D!) + 3 clay icons, 4 preserved sims |
| `rate-limiting-admission-control` | Rate Limiting | 3 clay icons, Token/Sliding/Leaky algorithms, Redis Lua atomic, admission control, 5-tab whiteboard |
| `circuit-breaker-bulkhead` | Circuit Breakers & Retries | 3 clay icons, physical breaker lever + 20-call window, jitter bars, `Idempotency-Key`, Little's Law bulkheads, `CIRCUIT_BREAKER_DEMO` engine decoupled |
| `authn-authz-identity` | Authentication & Authorization | 3 clay icons, Sessions vs JWT + JWKS, OAuth + PKCE, 401/403/ABAC/IDOR/mTLS, 5-tab whiteboard |
| `latency-throughput-slos` | SLA, SLO & SLI | 3 clay icons, `good ÷ valid` + QPS curve, `158 ms` mean vs `3,000 ms` p99, merged histograms, hedging, `10M/30d` budgets & dual-window burn alerts |
| `fault-tolerance-failover` | Fault Tolerance & Failover | 3 clay icons, Cold/Warm/Hot + Active-Active, RTO clock (DNS `43s` vs VIP `16s`), 2/3-zone headroom, quorum + fencing `41/42`, Game Day `41s` drill |
| `backpressure-load-shedding` | Backpressure & Load Shedding | 3 clay icons, unbounded flood vs `cap=200`, LIFO/FIFO, pull credits/TCP window, priority shedding + stale cache, retry storm fix |
| `observability-logs-metrics-tracing` | Observability | 3 clay icons, Metrics/Cardinality (`1,200` vs `10M`), RED/USE, `1,800 ms` animated waterfall + `traceparent`, Head vs Tail sampling, OTel JSON/PII |
| `auto-scaling-elasticity` | Auto Scaling | 3 clay icons, `ceil(current × metric / target)` + `0.1` tolerance, `210 s` lag + `50%` headroom, flapping `5 min` window, DB cap/pooler/drain, `AUTO_SCALING_DEMO` engine decoupled |

### Permanent Owner QA Rules (Never Require Repeating!)
1. **Always show FULL FORMS for every short form / acronym (ALL visuals & right panel)**: Never write bare abbreviations like `HA vs FT`, `DR`, `RTO`, `RPO`, `VIP`, `FIFO`, `LIFO`, `OOM`, `RED`, `USE`, `PII`, `OTel`, `HPA`, `JWT`, `RBAC`, `ABAC`, `IDOR`, `mTLS`, `SLI/SLO/SLA` without showing what they stand for (e.g., `HA (High Availability) vs FT (Fault Tolerance)`). Keep tiny button pills short (1 line), and spell the full form clearly right inside the card subtitle, `At a glance` pointer, `End goal` banner, `stepNote`, `Say while pointing:` bar, and right-panel explanation.
2. **Dotted lines (`PanelLink`) NEVER overlap ANY box, pill, or text**: Route SVG connectors cleanly **outside** SVG bounds (`frame.top - 8` / `frame.bottom + 8`), never cutting across inner diagrams (`frame.top + 12` / `frame.bottom - 12`). Always check the **entire dashed path**, not just `dx = 0`.
2. **Instant green done checkmark in left sidebar**: On `Finish lesson`, `setStoredCandidateOverlay` emits `TOPIC_PROGRESS_EVENT`, so `useAreaDetail` / `Sidebar` / `AreaPathWorkspace` immediately flip to done (`green checkmark` + updated counts) **with zero page refresh**.
3. **Prefer crisp flat rounded pastel cards + custom clay 3D icons over cluttered isometric boxes** whenever flat diagrams communicate more clearly to freshers (learned from `Distributed Caching (Redis)` side-by-side comparison).

### Remaining Queue in `MENU_SOON` (0 / 17 active)
All 17 active Intermediate topics are now live and open! (3 hidden topics in `MENU_HIDDEN` remain untouched per owner instruction.)
