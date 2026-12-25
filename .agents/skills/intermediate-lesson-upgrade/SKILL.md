---
name: intermediate-lesson-upgrade
description: Build or upgrade any PrepInMinutes Intermediate, Advanced, or Practice System Design lesson to the owner-approved comic-bubble gold standard (white stage, bespoke topic-specific visuals, bottom-routed connectors, dynamic "At a glance" 4-pointer cards, fresher-first analogies, flowOverview modal, white comic PrepCompare, and InterviewAnswerScene). Use whenever creating, reviewing, or refactoring a System Design lesson.
---

# PrepInMinutes Lesson Upgrade Standard

Works across any AI coding editor (Antigravity, Claude Code, Cursor, Codex, Windsurf). Always read `docs/LESSON-DESIGN-STANDARD.md` alongside this skill.

## 1. Golden Reference Implementations

Study any of these 4 completed, live-verified Intermediate lessons before starting a new topic:

| Topic | Lesson file | Bespoke scene component | Signature visual |
| --- | --- | --- | --- |
| **Proxies & API Gateway** | `src/content/lessons/system-design/api-gateway-reverse-proxy.ts` | `src/components/workflow/GatewayScene.tsx` | 5 isometric edge roles, 4-scenario pipeline (200/401/429/504), Thin vs God boundary |
| **Monolith vs Microservices** | `src/content/lessons/system-design/monolith-to-microservices.ts` | `src/components/workflow/MonolithScene.tsx` | 3 shapes + `At a glance`, 3 DB setups (incl. Modular), 6-step Strangler migration, 5-step Slow Inventory walkthrough |
| **Event-Driven & Pub/Sub** | `src/content/lessons/system-design/event-driven-pub-sub.ts` | `src/components/workflow/PubSubScene.tsx` | Queue vs Pub/Sub vs Log, **3D cylindrical `topic` pipe** with flowing dots, 3-lane 3D fan-out w/ Stock buffers, Risk/Fix SVGs, bespoke visual Choose (`#0..#4` tape) |
| **Service Discovery** | `src/content/lessons/system-design/service-discovery-health.ts` | `src/components/workflow/DiscoveryScene.tsx` | Client/Server/DNS cards, live Registry table + 15 s TTL clock, `/livez` vs `/readyz` probe simulator |

## 2. Standard 6-Step Lesson Blueprint

Do **not** copy the same diagram across topics. Keep the **shell** identical and make the **internal visuals** genuinely shaped like the topic:

1. **Step 1 — Bespoke Concept Comparison (`PROBLEM`)**
   - Skip clunky `Start here` / `Compare` overview pages copied from Fundamentals. Open directly on the topic's clearest visual comparison (3–5 clickable SVG cards or isometric blocks).
   - Attach `data-point-now=""` **and** `data-point-under=""` to the active HTML card (or `anchor={idx === i}` in SVG `IsoBlock`) with at least `margin-bottom: 18px` + `gap: 12px` (`30px` open channel) so `PanelLink` drops straight down and runs underneath neighbors with **zero overlap**.
   - Directly below that open channel, render a dynamic **`<Selection> — At a glance`** comic card containing:
     - Header title + pastel status pill
     - **4 scannable pointers** in a 2×2 grid (`<small>` uppercase label + crisp plain-English value, **no raw markdown backticks** in JSX strings!)
     - Bottom 2-column strip: **`✓ Big win:`** (green `#f5fbf0`) and **`⚠ Watch out:`** (red `#fdf3f1`)
   - Leave `autoPlay` off and omit top-left `metrics`.

2. **Step 2 — Continuous Flow (`TECHNIQUE`, `PrepFlow`)**
   - Use `show`, `flows`, `focus` (2–3 progressive views), **`autoPlay: true`** (the *only* step type allowed to auto-play), **`promoteFocus: true`**, and **`flowOverview`** (`View full flow →` modal).
   - Prefix **every** focus `title` clearly with the concept name + colon (e.g., `Monolith: Inside One Process (1 Shared DB)`, `Modular Monolith: Separate Rooms, 1 Shared DB`, `Microservices: Split Services (1 DB Each)`).
   - Only use valid pastel color tokens from `src/components/lessons/scene.ts`:
     - `client` (`#b9cdf7` blue), `server` (`#a6c0f0` blue), `lb` (`#f2b27e` orange), `cdn` (`#bfe2a8` green), `dns` (`#f3d48a` warm yellow), `db` (`#d3c3f0` purple), `cache` (`#f1b5c6` pink).
     - **Never** invent unmapped tokens like `"edge"` — they render dark/black with poor text contrast!
   - Omit top-left `metrics` unless numbers genuinely change with interactive controls.

3. **Step 3 — Bespoke Interactive Walkthrough (`TECHNIQUE`)**
   - Build a topic-shaped visual mechanic (never reuse a generic box grid or force a hexagon onto every concept!):
     - **Pub/Sub Topics / Message Streams** → use the reusable **`shape: "topic"`** 3D transparent horizontal cylinder (`src/components/lessons/scene.ts`) with colored message dots flowing left → right *inside* the tube!
     - **Migration / Lifecycle** → split bar, registry table, countdown clock bar
     - **Fan-out / Async** → 3D Topic cylinder + visible per-subscriber held buffers (`[e-42] [e-43] [e-44]`) & ACK badges
     - **Pipeline** → multi-stage checkpoints walking through **every** scenario on `Next`
   - **Invent a new 3D shape when the topic demands it**: if an existing shape in `scene.ts` does not visually *feel* like the real-world concept (e.g., a topic is a pipe, not a hex; a queue is slots, not a diamond; a ring is a hash ring; a lock is a lease/token), add a new opt-in shape to `src/components/lessons/types.ts` + `scene.ts` (and run `npm run engines`), or draw a bespoke extruded SVG scene.
   - Use **plain, fresher-friendly** headings prefixed with the section name (e.g., `Migration 1: Separate One Feature Inside the App`, `Fan-out 4: Inventory Crashes — Others Keep Running!`, `Lifecycle 4: Stale Window (Dead Pod Listed)`). Avoid jargon like `"3D"` or `"Enforce Clean Walls First"`.
   - Include a **`flowOverview`** modal button if the step shows a multi-step flow.
   - Anchor `data-point-now=""` on the outer `.canvasCard` (not inside the middle of an SVG where lines can cross box labels).
   - **Full start-to-end animated flows with icon-matched data cards**: Whenever a diagram shows data/JSON records beneath it (like `DiscoveryJourneyScene`), include:
     1. A **compact `Full flow:` tracker strip** at the top of the card (`1 → 2 → 3 → 4 → 5 → 6`) lighting up the current stage.
     2. A **generously sized SVG (`viewBox` ~ `760×278`)** with readable node labels, `<animateMotion>` packet dots painted **before** status pills so dots glide *underneath* text, marching dashed wires, and `prefers-reduced-motion` support.
     3. **Color-coded matching mini SVG icons + top border accents** on every data card below (`Inside Registry` amber cylinder, `Inside Checkout` blue icon, `Pod B → Registry` green pod) so beginners instantly see *which component owns each record*.

4. **Step 4 — Interactive Scenarios / Cost / Rules (`TECHNIQUE`)**
   - **Rule for `Next` button**: clicking the top green **`Next point (x/y) →`** button must walk through **every** configuration/scenario one by one (e.g., `Monolith` → `Monolith (slow)` → `Modular (slow)` → `Micro (no timeout)` → `Micro (+ fallback)`) before advancing to Step 5.
   - If using `PrepFlow` + `focus`, put live numeric **`metrics`** on the step **only** when those numbers visibly change per configuration.
   - If using a side-by-side / stacked comparison scene (`Risk vs Fix`, `/livez` vs `/readyz`), **draw real visual SVG flow diagrams** showing *where* the failure hits and *where* the fix sits (not just monospace text strings!), and include a compact **`— Rule of thumb`** / **`— Probe rule`** 4-pointer card underneath so candidates get instant takeaways with no wasted stage space.

5. **Step 5 — Bespoke Topic-Specific Decision Scene (`SOLUTION`)**
   - **Do not reuse the same `Choose` template across topics.** Design a **bespoke interactive decision scene** tailored to the topic's real architecture choices (like `PubSubChooseScene` showing a `#0..#4` replayable tape for a Retained Log, or `DiscoveryChooseScene` showing 4 custom animated 3D diagrams including the Registry-down → local cache fallback!).
   - Pair clickable scenario cards (`data-point-now=""` + `data-point-under=""`) with a crisp animated diagram of the *winning* architecture, plus plain-English **"Why pick this?"** and **"When to switch later"** boxes.
   - Only fall back to white comic `PrepCompare` (`promoteCompare: true`) when a topic truly has no meaningful visual distinction between choices.

6. **Step 6 — Fresher-First Interactive Interview Whiteboard (`RECAP`)**
   - Build a **full end-to-end interactive whiteboard diagram** where every follow-up question (`Full flow`, `Q1..Q4`) has a **1-to-1 matching right-panel moment** (`moments.length === 1 + followUps.length`).
   - Clicking ANY top whiteboard tab, Q&A card below, or top `Next point` button MUST keep **both the spotlighted diagram path AND the right-side comic bubble 100% in sync** (never let `Q4` show a `/livez` tip!).
   - Every right-panel card for a fresher MUST include: `rpPill` + `rpFlow` + **`Think of it like…`** (everyday analogy) + **`Say this in simple words`** (natural spoken answer) + **`Why interviewers ask this`** or **`Common fresher trap`** — never a thin 1-line stub!
   - **Dynamic connector rule (ALL steps everywhere)**: **Never** leave `data-point-now=""` parked in one fixed static coordinate. Move `data-point-now` dynamically to point directly at the **exact active component** being explained in the right panel (e.g., `Pod B` on `Q1 · Stale window`, `Pod C` on `Q2 · /livez vs /readyz`, `Postgres DB` on `Q3 · DB trap`, `Registry ✕` on `Q4 · Registry down!`), clearing all text labels and pills.
   - Include a **`Say while pointing:`** callout bar inside the whiteboard, a speakable 30 s pitch + Copy button, 3-step simple story, and Say This / Avoid This.
   - Otherwise use `InterviewAnswerScene` (`scene: { kind: "interview-answer", fill: true, expand: true, moments: [...], answer: {...} }`) with **everyday fresher-first spoken language** (no buzzword walls!), keeping `data-point-now` **off** individual follow-up cards.

## 3. Fresher-First Writing, 3D Icons & Right-Panel Helpers

Every dynamic right-side comic bubble (`promoteMoment: true` or `promoteFocus: true`) uses these exact HTML helpers (styled via `.promotedBody :global(.rp-*)` in `LessonPlayer.module.css`):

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

**Important rules:**
- `rpPill` tone accepts **only** `"ok" | "bad" | "warn" | "info"` (never `"good"`!).
- Write for a **complete fresher**: always open hard concepts with a `tip` card titled **`Think of it like…`** using an everyday analogy (food truck, hotel front desk, deli counter, elevator button, DVR tape, etc.), and explain terms like *TTL*, *ACK*, *idempotent*, *canary*, *dual-write*, or *Saga* right where they first appear.
- **No `"IN THIS SECTION"` box** inside promoted right panels — use crisp dynamic headings.
- **No `"3D"` / meta-jargon** in candidate-facing titles or copy.
- **No raw backticks** inside plain JSX text strings (use `<code>` only in HTML strings or plain text like `SELECT 1`, `/users/*`, `payments:8080`).
- **Diagram labels stay short** (`Users svc`, `Orders svc`, `Stock svc`); full words belong in the right panel.
- **`flowOverview` modal** always tells the story **`Client / Shopper → ... → Client / Done`** with a 1-line `chain?: string[]` pill strip.

## 4. Visual Palette & Comic Card Tokens

- Pure white stage (`#fff`), drafting dot grid (`radial-gradient(rgba(42,38,34,0.08) 1px, transparent 1px)`, `20px 20px`).
- Borders & ink: `#2a2622` (`2px` solid), rounded corners `14–18px`, hard shadow `3px 4px 0 #2a2622`.
- Pastels: blue `#dfebf9` / `#b9cdf7`, warm yellow `#fff3d6` / `#f3d48a`, orange `#fee6cc` / `#f2b27e`, green `#e2f2d7` / `#cfe5b8`, purple `#f2eaf9` / `#d9cbef`, pink `#fde9ef` / `#f1b5c6`, red alert `#fdf3f1` / `#f3c9c2`.
- SVG DB cylinders: draw body with `<path d="M{x} {y} v{h} a{rx} {ry} 0 0 0 {2*rx} 0 v-{h} Z" />` + top `<ellipse>` so no rectangle seam cuts through cylinder labels.
- SVG Topic / Stream cylinders: reuse `shape: "topic"` in `scene.ts` (transparent horizontal amber tube, dashed inner ribs, left open dark mouth, animated colored dots inside, glossy top highlight, `text-anchor="middle"` on centered labels underneath so they never cross diagonal wires).
- **Context & End Goal FIRST + Layman Right Panel + Flexible Step Count**: Before jumping into mechanics on *any* step, add a crisp **`End goal` / `Big picture` context bar** telling a complete fresher *what real problem we are solving*, *what they will learn*, and *why interviewers ask it*. Write every right-panel card in **very layman everyday English first** (introduce jargon like `WAL`, `fsync`, `ROLLBACK`, `SERIALIZABLE` gently in parentheses *after* the analogy). Do **not** force exactly 6 steps everywhere — use 3, 5, 6, 7, or 8 steps depending on what the topic truly needs. Do **not** add duplicate floating `Replay / − / □ / +` toolbars inside white-mode canvases when the outer lesson bar already has `Replay`, `Play`, and `Full screen`. On multi-substep sections, include a compact **`Step by step | See all steps`** toggle so candidates can view every substep together as a scannable storyboard and click **`Play this step →`** to jump right back into the live animation.
- **Keep `PrepDB` flying-row animations, skinned white (`appearance="white"`)**: When database rows moving between tables ARE the lesson (e.g., ACID Anomalies, Indexing), **do NOT replace `PrepDB` with heavy bold boxy cards**! Instead embed `<PrepDB appearance="white" hideControls ... />` inside the clean white drafting-dot `.openStage` (slim hairline borders, small thin Lucide icons, real `DbStage` row flights), put the **full-width highlighted SQL bar directly below the tables** (highlighting every active executing statement line), add a **`Look here first`** spotlight banner explaining *what to notice first* + *why it matters* on each frame, and keep `READ_ANOMALY_DB` / `WRITE_ANOMALY_DB` exports intact for `engines/src/prepdb.tsx`.
- **Topic-first 3D visual & custom 3D icon rule**: Do **not** lock every topic to the same flat boxes. Generate bespoke pastel matte-clay **3D icons** per topic (saved in `public/icons/<topic>/`, resized to `256px` ~7–10 KB each, pure `#FFFFFF` background blended cleanly with `mix-blend-mode: multiply` inside white rounded medallions or extruded `SvgCard3D` nodes) whenever custom 3D imagery makes components instantly recognizable for freshers. Design bespoke 3D shapes when the concept calls for a distinct physical metaphor (pipe, queue slots, hash ring, lease timer, B-tree, shard buckets, circuit breaker switch, token bucket, etc.).
- **Universal visual-first learning (ALL topics) + In-page Congratulations + Instant Sidebar Checkmark**: These standards apply to **every** Intermediate, Advanced, and Practice lesson — never just one topic. Reading walls of text annoys candidates: lead with relatable **infographics, action, motion, animation, and topic-authentic diagrams** (plus bespoke matte-clay 3D icons when applicable) so complete beginners remember concepts effortlessly. Every topic ends with an **Interview Answer / Whiteboard** section, and clicking **`Finish lesson`** must **save immediately**, display **`LessonCompleteCard`** in-page (**`Successfully Completed`** + explicit **`Progress saved`** pill + 4 clickable next-topic cards — **NO** auto-redirect and **NO** `Browse all topics` / `Review this lesson` buttons), AND **immediately broadcast `TOPIC_PROGRESS_EVENT`** (via `setStoredCandidateOverlay`) so the left sidebar menu (`useAreaDetail` / `Sidebar`) flips to the **green done checkmark right away with zero page refresh**.
- **Always show full forms for EVERY short form / acronym (ALL lessons, visuals & right panel)**: Whenever using any short form (`HA vs FT`, `DR`, `AZ`, `VIP`, `RTO`, `RPO`, `TTL`, `DNS`, `FIFO`, `LIFO`, `OOM`, `RED`, `USE`, `PII`, `OTel`, `OTLP`, `SDK`, `HPA`, `RPS`, `QPS`, `SLI`, `SLO`, `SLA`, `RUM`, `JWT`, `JWKS`, `PKCE`, `RBAC`, `ABAC`, `IDOR`, `XSS`, `CSRF`, `mTLS`, `MFA`, `SPA`, `VPC`, etc.), **always show the full form** alongside it (e.g., `HA (High Availability) vs FT (Fault Tolerance)`) in `End goal` banners, `At a glance` cards, `stepNote`s, `Say while pointing:` bars, right-panel cards, and Interview Q&As — never leave a beginner guessing what an abbreviation stands for! Keep compact button pills short enough to stay on 1 line, and put the full form right in the matching heading, card subtitle, or `stepNote`.
- **No-overlap `PanelLink` dotted-line routing (ALL steps everywhere)**: The dotted connector joining the right panel to any active component must **NEVER cross any box, pill, neighbor card, or text label**. `PanelLink.tsx` routes SVG connectors cleanly **outside** the SVG frame (`frame.top - 8` / `frame.bottom + 8`), never cutting across `frame.top + 12` / `frame.bottom - 12`, and HTML cards use `data-point-under` + a `30px` open channel (or `data-point-over`). Always inspect the full dashed path visually at `1280×800`, not just `dx = 0`.
- **Flat rounded cards + clay icons over cluttered isometric boxes when clearer**: Learned from the `Distributed Caching (Redis)` comparison — only use isometric 3D boxes when spatial depth genuinely teaches the concept (like edge gateway layers). For most flows/patterns/eviction/queues/auth/SLO topics, crisp flat rounded pastel cards with bespoke clay 3D icons and smooth `<animateMotion>` dots are cleaner and easier for freshers to read.
- **Teach headline concepts one-by-one before sub-features (ALL multi-concept topics)**: If a topic is titled after multiple concepts (like `Block, File & Object Storage`), **do NOT** jump from Step 1 straight into advanced sub-features (`Presigned URL`, `Multipart`, `Replication`). Give **each core concept its own dedicated step** in order (`Overview → Concept A → Concept B → Concept C → Choose → Interview`), explain helper sub-features gently in plain English *inside* the concept they belong to, and make Step 6 (`Interview`) Q&As explicitly reference those core concepts.
- **Zero-to-Advanced Ramp (ALL Advanced topics)**: Never jump straight into edge cases or failure modes (e.g., network partition hits). Always walk **What → Why → Where → How to choose a DB/system → Scenarios** so even a fresher learns from zero to advanced smoothly.
- **Strict Step 1 Focus (headline concepts only)**: Step 1 pillar cards must show **only** the headline concepts named in the topic title (e.g., `CAP Theorem` and `PACELC Theorem` — never promote an internal condition like `Network Partitions` into a peer pillar card).
- **Animated Step 1 Mini Overview Diagram**: Inside Step 1's `At a glance` panel, render a crisp animated high-level mini SVG diagram synced to the currently selected concept so candidates immediately see *how* the concept works at a glance.
- **`Next`-Synced Real DB/System Sub-Steps**: Whenever a concept section shows a real DB/system matrix (e.g., `CAP DBs`, `PACELC DBs`), split **each category/class into its own `Next`-synced spotlight sub-step** (`1/3 · CP Databases`, `2/3 · AP Databases`, `3/3 · 1-Node / Tunable`) with rim-aligned `PanelLink` dot and dedicated right-panel explanation.
- **Unified White Stage & Concepts Before Math**: Never mix dark `PrepSim` boxes onto a white-stage lesson — rebuild legacy simulation steps (like `mod N` or `How many?`) on the same white drafting-dot + pastel palette (preserving `*_SIM` exports for tests). Never open Step 1 with heavy math/modulo drills; teach *what* the headline concepts are and *where* they're used first, and move tuning/math drills into later steps.
- **`rp-*` Cards on All Steps & Plain Stepper Labels**: Use `rp-pill` + `rp-flow` + `rp-card` (`Think of it like…` → `What` → `Why`/trap) on regular/legacy steps too (`LessonPlayer.tsx` auto-wraps `.promotedBody` when `s.text` contains `rp-`). Avoid idioms like `"In the wild"` — use literal beginner-friendly names like `"Real Systems"`.
- **Inline Embedded Congratulations**: Render `<LessonCompleteCard embedded ... />` **directly inside `[data-lesson-stage]`** (never replace the whole lesson UI page). Keep header, `Back` / `Start again` / `Full screen` bar, stepper, and right panel (`DONE · N/N · COMPLETE`) visible, hide `Replay`/`Play` and `PanelLink`, and drop outer borders/shadows.
- **Tight Visual Clearance QA**: Confirm every bottom pill row (especially 6–8 pills) fits on 1 line (`fitsContainer: true`, `0 px` overflow), compact SVG matrix rows & winning-lane pills (e.g., `PICK ✓`) never collide, `.subFact` left labels stay wide (`84px`, `gap: 10px`), and mini overview SVG curves route around inner text labels.
- **Practice Lessons — Interactive Step 1 (`What Is It?`) Device-Authentic App Demo**: Before `Core Design`, open every **Practice** lesson with a zero-jargon, **real human-interaction mockup matching the real product's form factor** — do **not** repeat a generic desktop browser window for mobile, real-time, or infra products. Use dual smartphones + live map for `Ride-Sharing (Uber)` (standing waving rider on curb, cruising cars, driver `Accept/Skip` alert), dual editor panes for collaborative docs, live video call tiles for conferencing, card terminal/checkout + ledger receipt for payments, token-bucket toll gate for rate limiters, etc. Wire **4 `Next`-synced end-user story sub-steps** (`1 · The Pain` → `2 · Action` → `3 · Solved` → `4 · Payoff`) with synced copy/numbers, live manual controls, bottom-bezel `PanelLink` routing above compact **`Why people love it`** + **`Real examples you already use`** strips, and a bridge strip to `Step 2: Core Design →`.
- **Actor-Authentic Isometric `System Diagram` Icons**: When contrasting distinct real-world actors in `LessonScene` (e.g., **Drivers** vs **Riders**), never reuse the 16-person `crowd` blob for both sides — use `shape: "cars"` (3 crisp pastel cars + `captionIcon: "car"`) for driver/vehicle fleets and `shape: "people"` (5 crisp spaced riders) for passenger/customer groups.
- **Practice Lessons — Interactive `System Diagram` Before `Full Architecture`**: For every **Practice** system design lesson, insert an interactive isometric `System Diagram` step (`nodes`, `links`, `focus`, `promoteFocus: true`, `autoPlay: true`, `flowOverview`, tuned `zoom` e.g. `0.78` for top clearance) **right BEFORE `Full Architecture`**, keeping `Full Architecture` intact. Use `StepFocus.view.explains` per focus view so `PanelLink` tracks the active node cleanly (outer-edge node on `1 · Map` so stems never cross siblings), format every focus view with `html: true` + `rp-pill` + `rp-flow` + `rp-card` (`Think of it like…` → **Why we added it** → **Drawback / Trade-off**), keep 6–7 focus pill labels short for **1 horizontal line** at `1280×800`, prefer bottom `captions` over redundant overlapping floating `badges` (single summary caption under the bottom-most node in tight clusters like stacked shards), and match edge/node labels exactly to right-panel analogies.

## 5. Implementation Workflow & Required Checks

1. **Check engine demo dependencies first** before editing or removing exports from any lesson:
   ```bash
   rg -n "lessons/system-design/" engines/src/
   ```
   *(Known dependencies: `distributed-caching-redis`, `circuit-breaker-bulkhead`, `database-indexing-optimization`, `acid-transactions-consistency`, `auto-scaling-elasticity`.)*
2. Create bespoke scene pair:
   - `src/components/workflow/<Topic>Scene.module.css`
   - `src/components/workflow/<Topic>Scene.tsx`
3. Register scene `kind` values in `src/components/workflow/StepPicture.tsx`.
4. Rewrite `src/content/lessons/system-design/<slug>.ts` and its `<slug>.check.mjs`.
5. Remove `"<slug>"` from `MENU_SOON` in `src/lib/menuLabels.ts` (never touch `MENU_HIDDEN` unless requested).
6. Run verification commands:
   ```bash
   node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/<slug>.check.mjs
   node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/ready.check.mjs
   npx tsc --noEmit
   ```
   If any shared component under `src/components/workflow/` (like `PanelLink.tsx`) or any lesson imported by `engines/src/*.tsx` changed, also run:
   ```bash
   npm run engines
   ```
7. **Live browser QA at `1280×800`** before committing:
   - Zero console errors.
   - Click every card, pill, focus toggle, `Next point` button, `View full flow →` modal, and `Choose` branch.
   - Verify dotted connectors never cross sibling cards or text labels, right-side comic bubble never overflows/clips, no stray top-left `metrics`, `autoPlay` active **only** on Step 2, and `Interview answer` expands fully with zero clipping.
   - Verify zero unmapped dark node colors and zero literal backticks in rendered UI text.
8. Commit cleanly on your feature branch and push only when verified (one logical lesson or requested polish batch per commit).

## 6. Intermediate Curriculum Queue

- **Hidden (do not touch)**: `tradeoffs-technology-selection`, `api-communication-fundamentals`, `data-serialization-schema`
- **Completed & verified**: `api-gateway-reverse-proxy`, `monolith-to-microservices`, `event-driven-pub-sub`, `service-discovery-health`
- **Remaining (13 in `MENU_SOON`)**:
  1. `message-queues-async-processing`
  2. `acid-transactions-consistency` *(check `engines/src/prepdb.tsx`)*
  3. `database-indexing-optimization` *(check `engines/src/prepdb.tsx`)*
  4. `block-file-object-storage`
  5. `distributed-caching-redis` *(check `engines/src/walkthrough.tsx` & `prepsim.tsx`)*
  6. `rate-limiting-admission-control`
  7. `circuit-breaker-bulkhead` *(check `engines/src/prepexplain.tsx` & `prepcompare.tsx`)*
  8. `authn-authz-identity`
  9. `latency-throughput-slos`
  10. `fault-tolerance-failover`
  11. `backpressure-load-shedding`
  12. `observability-logs-metrics-tracing`
  13. `auto-scaling-elasticity` *(check `engines/src/exchange.tsx`)*
