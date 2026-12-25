import type { Lesson, LessonStep } from "@/components/lessons/types";
import { introView } from "@/components/lessons/rules/intro-system-design";

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/*
 * Preserved isometric PrepFlow demo for engines/src/prepflow-diagram.tsx
 * ("Queues and meters" demo picks a step with both `queues` and `meters`).
 */
export const INTRO_SD_DEMO: Lesson = {
  slug: "intro-system-design",
  title: "Intro to System Design",
  subtitle: "Grow one shop from a single machine to a design you can defend: scope, estimate, build, find what breaks.",
  level: "Beginner",
  minutes: 15,
  nodes: [
    {
      id: "users",
      label: "Users",
      caption: "463 req/s at peak",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    {
      id: "mono",
      label: "Server",
      sub: "app + database",
      shape: "box",
      color: "server",
      icon: "server",
      u: 12,
      v: 4,
      size: 1.05,
    },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 6, v: 4, size: 0.95 },
    { id: "app", label: "App", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 1.0 },
    { id: "app1", label: "App 1", shape: "hex", color: "server", icon: "server", u: 12, v: -1, size: 1.0 },
    { id: "app2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 1.0 },
    { id: "app3", label: "App 3", shape: "hex", color: "server", icon: "server", u: 12, v: 9, size: 1.0 },
    { id: "db", label: "Database", caption: "products · orders", shape: "cyl", color: "db", icon: "db", u: 19, v: 4, size: 1.0 },
    {
      id: "replica",
      label: "Replica",
      caption: "copy of the database",
      shape: "cyl",
      color: "db",
      icon: "db",
      u: 19,
      v: 12,
      size: 0.85,
    },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 19, v: -3, size: 0.9 },
    { id: "queue", label: "Queue", shape: "queue", count: 3, u: 5, v: -6 },
    { id: "worker", label: "Worker", sub: "emails", shape: "hex", color: "server", icon: "clock", u: -1, v: -6, size: 0.85 },
  ],
  links: [
    { a: "users", b: "mono" },
    { a: "users", b: "app" },
    { a: "users", b: "lb" },
    { a: "lb", b: "app1", via: [[9, 4], [9, -1]] },
    { a: "lb", b: "app2" },
    { a: "lb", b: "app3", via: [[9, 4], [9, 9]] },
    { a: "app", b: "db" },
    { a: "app1", b: "db", via: [[17, -1], [17, 4]] },
    { a: "app2", b: "db" },
    { a: "app3", b: "db", via: [[17, 9], [17, 4]] },
    { a: "app", b: "cache", via: [[15, 4], [15, -3]] },
    { a: "app1", b: "cache", via: [[15, -1], [15, -3]] },
    { a: "app", b: "queue", via: [[12, -6]] },
    { a: "app1", b: "queue", via: [[12, -6]] },
    { a: "queue", b: "worker" },
    { a: "db", b: "replica", dash: true },
    { a: "app", b: "replica", via: [[16, 4], [16, 12]] },
    { a: "app2", b: "replica", via: [[16, 4], [16, 12]] },
  ],
  config: {
    rules: "intro-system-design",
    controls: [
      { id: "users", kind: "slider", label: "Daily users", help: "Millions of users a day; peak traffic follows.", values: [0.5, 1, 2, 4, 8], unit: "M" },
      { id: "servers", kind: "stepper", label: "App servers", help: "Two or more need a load balancer in front.", min: 1, max: 3 },
      { id: "cache", kind: "toggle", label: "Cache", help: "Keep hot reads in memory." },
      { id: "queue", kind: "toggle", label: "Queue", help: "Do slow work (emails) later, in a worker." },
      { id: "replica", kind: "toggle", label: "Replica", help: "A live copy that can take over." },
      { id: "dbcrash", kind: "event", label: "Crash the database", icon: "warn" },
      { id: "spike", kind: "event", label: "Traffic spike ×5", icon: "activity" },
    ],
  },
  metricsSpec: [
    { id: "rps", label: "Peak req/s", icon: "activity" },
    { id: "p95", label: "p95 latency", icon: "timer" },
    { id: "err", label: "Errors", icon: "alert" },
    { id: "spof", label: "Single points of failure", icon: "server" },
  ],
  learn: [
    "Agree the scope before drawing boxes",
    "Follow one request end to end",
    "Estimate the load before picking parts",
    "Bottlenecks move: app, then database",
    "The standard blocks: LB, cache, queue, replica",
    "Find and remove single points of failure",
  ],
  steps: [
    base({
      ...introView(
        base({
          short: "Queue",
          tag: "SOLUTION",
          title: "Do slow work later",
          show: ["users"],
          text: [
            "Orders still wait ~350 ms for the confirmation email. Put the email job on a <b class='k'>queue</b> and answer the user right away.",
            "A worker sends emails from the queue at its own pace. p95 drops from 430 ms to 80 ms, and a slow mail server can't slow down checkout.",
          ],
          changed: ["+ Queue + email worker", "~ p95 430 ms → 80 ms"],
          learned: 5,
        }),
        { users: 2, servers: 3, cache: true, queue: true },
      ),
    }),
    base({
      ...introView(
        base({
          short: "Recap",
          tag: "RECAP",
          title: "The design you can defend",
          show: ["users"],
          text: [
            "From one machine to: load balancer, three stateless app servers, a cache, a queue with a worker, and a replicated database.",
          ],
          changed: ["~ Full system: LB → 3 apps → cache · queue · DB + replica"],
          learned: 6,
        }),
        { users: 2, servers: 3, cache: true, queue: true, replica: true },
      ),
    }),
  ],
};

export const introSystemDesignLesson: Lesson = {
  slug: "intro-system-design",
  title: "Intro to System Design",
  subtitle: "Grow one small shop into a resilient design you can defend: building blocks, traffic growth, five pillars, and interview flow.",
  level: "Beginner",
  minutes: 15,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Connect the core building blocks: LB, App Servers, Cache, Queue, and DB",
    "Grow an app step by step as bottlenecks move from App to DB to slow jobs",
    "Apply the 5 pillars: Scope, Estimate, Read vs Write, Speed, and Failures",
    "Trace one real user request end to end from DNS to DB and back",
    "Match real-world apps (Startup, Viral, Bank, Video) to the right setup",
    "Defend your architecture cleanly on an interview whiteboard",
  ],
  steps: [
    /* ========================================================================
     * STEP 1 — CORE IDEA (2 moments)
     * ====================================================================== */
    {
      short: "Core Idea",
      tag: "PROBLEM",
      title: "What is System Design really about?",
      show: [],
      metrics: {},
      text: [
        "System Design is simply connecting small, reliable building blocks so an application stays fast and online as traffic grows from 100 users to millions.",
      ],
      learned: 1,
      scene: {
        kind: "intro-sd-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Building Blocks",
            html: true,
            text:
              rpPill("Core Idea 1 of 2", "info") +
              rpFlow("Users → LB → App Servers", "Cache + DB (Database)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a busy restaurant: a host greets guests at the door (<strong>LB — Load Balancer</strong>), cooks prepare meals (<strong>App Servers</strong>), a warming tray holds popular dishes (<strong>Cache</strong>), and the pantry stores everything safely (<strong>DB — Database</strong>).",
              ) +
              rpCard(
                "what",
                "One job per box",
                "Instead of cramming everything onto one giant computer, System Design separates code from storage. Each building block does one job well so you can scale or replace it independently.",
              ) +
              rpCard(
                "good",
                "Why beginners love this",
                "You do not need to memorize 100 tools. Mastering 6 core blocks — <code>LB</code>, stateless <code>App Servers</code>, <code>Cache</code>, <code>Queue</code>, <code>DB</code>, and <code>Replica</code> — lets you design almost any modern app.",
              ),
          },
          {
            label: "2 · Growing Traffic",
            html: true,
            text:
              rpPill("Core Idea 2 of 2", "ok") +
              rpFlow("0.5M users (463 QPS)", "2M users (1,852 QPS peak)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A neighborhood coffee cart that suddenly goes viral. One barista handles 20 customers fine, but at 2,000 customers you need multiple cashiers, pre-brewed popular drinks, and a runner for special orders.",
              ) +
              rpCard(
                "why",
                "Bottlenecks always move",
                "When traffic climbs in <strong>QPS (Queries Per Second)</strong>, fixing one bottleneck reveals the next: adding App Servers saves <strong>CPU (Central Processing Unit)</strong>, which immediately shifts pressure onto your single <strong>DB (Database)</strong>.",
              ) +
              rpCard(
                "bad",
                "Watch out for SPOF",
                "Any box without a backup is a <strong>SPOF (Single Point of Failure)</strong>. Good System Design asks of every single box: <em>what happens if this machine crashes at 2 AM?</em>",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * STEP 2 — GROW IT STEP BY STEP (5 moments + flowOverview)
     * ====================================================================== */
    {
      short: "Grow It Step by Step",
      tag: "TECHNIQUE",
      title: "Grow Snapkart from 1 box to a resilient system",
      show: [],
      metrics: {},
      text: [
        "Watch how an online shop (Snapkart) evolves across 5 practical stages — adding each building block only when a real bottleneck or failure appears.",
      ],
      learned: 2,
      flowOverview: {
        buttonLabel: "View full growth flow",
        title: "5-Stage Architecture Growth",
        chain: [
          "1 Machine",
          "LB + 3 Apps + DB",
          "Add Cache (RAM)",
          "Add Queue + Worker",
          "Add Live DB Replica",
        ],
        items: [
          {
            badge: "Stage 1",
            label: "Start on One Machine",
            detail: "Run App code and DB (Database) on 1 box for 0.5M daily users (~463 QPS). Cheap and simple, but 1 crash takes everything down.",
            tone: "warn",
          },
          {
            badge: "Stage 2",
            label: "Split App and DB + Add LB",
            detail: "At 2M daily users (~1,852 QPS peak), put an LB (Load Balancer) in front of 3 stateless App Servers and move the DB to its own server.",
            tone: "bad",
          },
          {
            badge: "Stage 3",
            label: "Add In-Memory Cache",
            detail: "Cache hot product pages in RAM (Random Access Memory, e.g., Redis) so 85% of reads skip the DB — dropping DB load from 116% to 37%.",
            tone: "ok",
          },
          {
            badge: "Stage 4",
            label: "Offload Slow Work to a Queue",
            detail: "Push slow ~350 ms order emails onto a Message Queue so a background Worker sends them while checkout replies in ~80 ms.",
            tone: "info",
          },
          {
            badge: "Stage 5",
            label: "Add a Live Standby DB Replica",
            detail: "Copy every DB write to a live Standby Replica (~1 s lag) so failover promotes it in ~8 s if the Primary DB crashes.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "intro-sd-growth",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · One Machine",
            html: true,
            text:
              rpPill("Stage 1 · Day 1", "warn") +
              rpFlow("0.5M users (463 QPS)", "1 Machine (App + DB · 31% CPU)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A solo shop owner who cooks, takes payments, and stores supplies in one tiny booth. It is cheap and fast to open on Day 1, but if the booth loses power, the whole shop closes.",
              ) +
              rpCard(
                "what",
                "What happens here",
                "Both the web application code and the <strong>DB (Database)</strong> share one computer. At 463 <strong>QPS (Queries Per Second)</strong>, it runs at 31% busy — totally fine for a small launch.",
              ) +
              rpCard(
                "bad",
                "Why it breaks later",
                "Code and data cannot scale separately, and this single server is a <strong>SPOF (Single Point of Failure)</strong>: one hardware fault takes the entire store offline.",
              ),
          },
          {
            label: "2 · Separate DB",
            html: true,
            text:
              rpPill("Stage 2 · Bottleneck Moves", "bad") +
              rpFlow("LB → 3 Stateless Apps (41%)", "1 DB (116% Overloaded!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring three cashiers (App Servers) guided by a line manager (<strong>LB — Load Balancer</strong>), while moving the stockroom (<strong>DB — Database</strong>) to its own room. Now the cashiers are fast, but all three are stuck waiting at the single stockroom door!",
              ) +
              rpCard(
                "why",
                "Keep App Servers stateless",
                "At 2M daily users (~1,852 QPS peak), 3 stateless App Servers sit at a healthy 41% load. Stateless means no user data lives on the app machine itself, so any server can answer any click.",
              ) +
              rpCard(
                "bad",
                "The bottleneck moved",
                "Every request still hits the one DB (limit ~1,600 queries/s), pushing DB saturation to 116% and dropping ~14% of user queries.",
              ),
          },
          {
            label: "3 · Add Cache",
            html: true,
            text:
              rpPill("Stage 3 · Fast Reads", "ok") +
              rpFlow("85% Popular Reads → Cache (RAM)", "DB Load: 116% → 37%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your 20 best-selling items on the front counter (<strong>Cache</strong>) instead of walking to the back warehouse (<strong>DB — Database</strong>) every time a customer asks for the same product.",
              ) +
              rpCard(
                "what",
                "How Cache saves the DB",
                "In our example shop, 80% of traffic is reading popular product pages. An in-memory <strong>Cache</strong> in <strong>RAM (Random Access Memory)</strong> like Redis answers 85% of reads in ~40 ms, cutting DB load from 116% down to 37% and dropping errors from 14% to 0.1%.",
              ) +
              rpCard(
                "why",
                "The trade-off",
                "Cached pages can be a few seconds stale — totally fine for product descriptions, never right for live bank balances.",
              ),
          },
          {
            label: "4 · Add Queue",
            html: true,
            text:
              rpPill("Stage 4 · Async Slow Work", "info") +
              rpFlow("Order Saved → Enqueue Email", "p95 Latency: 430 ms → 80 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A coffee shop handing you a receipt right away (<code>80 ms</code>) while pinning your order ticket on a rail (<strong>Message Queue</strong>) for a barista (<strong>Background Worker</strong>) to finish without holding up the cashier line.",
              ) +
              rpCard(
                "what",
                "Why checkout was slow",
                "Previously, checkout waited ~350 ms for an email server before replying, pushing <strong>p95 (95th Percentile Latency)</strong> to 430 ms. Dropping the email job onto a Queue lets checkout reply in ~80 ms while a Worker sends emails at its own pace.",
              ) +
              rpCard(
                "good",
                "Extra resilience bonus",
                "If the external email provider slows down or restarts, jobs wait safely in the Queue and retry automatically — checkout never breaks.",
              ),
          },
          {
            label: "5 · Add Backup",
            html: true,
            text:
              rpPill("Stage 5 · Remove SPOF", "ok") +
              rpFlow("Primary DB → Live Replica (~1 s lag)", "Auto Failover in ~8 s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a co-pilot sitting right next to the pilot who already knows every flight detail. If the main pilot steps away, the co-pilot takes the controls in seconds — unlike a paper manual stored in a vault (nightly backup).",
              ) +
              rpCard(
                "what",
                "Live Replica vs Nightly Backup",
                "Nightly backups recover data in hours, not seconds. A live <strong>Standby Replica</strong> continuously copies every write (~1 s behind). If the Primary DB crashes, automatic failover promotes the Replica in ~8 seconds (<strong>RTO — Recovery Time Objective</strong>).",
              ) +
              rpCard(
                "why",
                "Check every remaining box",
                "Pair your LB with a standby LB, run 3 stateless App Servers, and keep a live DB Replica — now no single machine crash takes Snapkart offline.",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * STEP 3 — FIVE PILLARS (5 moments + flowOverview)
     * ====================================================================== */
    {
      short: "Five Pillars",
      tag: "TECHNIQUE",
      title: "The 5 pillars behind every system design",
      show: [],
      metrics: {},
      text: [
        "Every great System Design follows five simple pillars: Scope, Estimation, Read vs Write paths, Speed & Caching, and Failure Planning.",
      ],
      learned: 3,
      flowOverview: {
        buttonLabel: "View 5-pillar checklist",
        title: "The 5 Universal System Design Pillars",
        chain: [
          "1. Scope",
          "2. Estimate QPS",
          "3. Read vs Write",
          "4. Speed & Signals",
          "5. Failure Audit",
        ],
        items: [
          {
            badge: "Pillar 1",
            label: "Scope & Boundaries",
            detail: "List what is IN scope (core user flows, DAU, latency SLA) and OUT of scope (deferred features or third-party providers).",
            tone: "info",
          },
          {
            badge: "Pillar 2",
            label: "Back-of-Envelope Estimation",
            detail: "Convert daily users into average QPS and multiply by 3–5× for peak traffic so you size servers with real numbers.",
            tone: "warn",
          },
          {
            badge: "Pillar 3",
            label: "Read vs Write Split",
            detail: "Design fast cached paths for heavy reads (80%+) and durable primary + async queue paths for writes.",
            tone: "info",
          },
          {
            badge: "Pillar 4",
            label: "Speed, Cache & Golden Signals",
            detail: "Layer CDN + RAM Cache and track the 4 Golden Signals: Traffic, Latency, Errors, and Saturation.",
            tone: "ok",
          },
          {
            badge: "Pillar 5",
            label: "Failure Audit & Degradation",
            detail: "Remove every SPOF (Single Point of Failure) and degrade gracefully under 5× spikes instead of crashing.",
            tone: "bad",
          },
        ],
      },
      scene: {
        kind: "intro-sd-blueprint",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Pillar 1 · Boundaries", "info") +
              rpFlow("IN: Browse, Cart, Order", "OUT: Payments, ML Recs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on a house blueprint with the homeowner before pouring concrete. Are we building a 2-bedroom cottage or a 40-story hotel? Drawing the wrong building wastes the entire hour.",
              ) +
              rpCard(
                "what",
                "What to lock down first",
                "Agree on core features (browse, cart, place order), scale target (2M <strong>DAU — Daily Active Users</strong>), and speed target (<strong>SLA — Service Level Agreement</strong> of p95 under 300 ms). Explicitly push payments to a provider and defer recommendations.",
              ) +
              rpCard(
                "good",
                "Interview habit",
                "Spend the first 3–5 minutes asking clarifying questions and stating assumptions out loud before drawing a single box.",
              ),
          },
          {
            label: "2 · Estimate",
            html: true,
            text:
              rpPill("Pillar 2 · Quick Math", "warn") +
              rpFlow("2M × 20 = 40M/day ÷ 86,400 s", "463 avg · 1,852 peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting how many guests are coming to dinner before buying groceries. You do not need exact grams — knowing whether you are cooking for 5 people or 500 completely changes your kitchen.",
              ) +
              rpCard(
                "what",
                "The 3-line formula",
                "2M users × 20 requests = 40M requests/day. Divide by 86,400 seconds (round to 100,000 in an interview!) ≈ 463 <strong>QPS (Queries Per Second)</strong> average. Multiply by 4× evening peak ≈ 1,852 QPS. Since 1 App Server handles ~1,500 QPS, you immediately know you need 2–3 servers.",
              ) +
              rpCard(
                "why",
                "Round aggressively",
                "Interviewers care about order of magnitude (100 vs 10,000 QPS), not decimal precision.",
              ),
          },
          {
            label: "3 · Read vs Write",
            html: true,
            text:
              rpPill("Pillar 3 · Traffic Shape", "info") +
              rpFlow("80% Reads → Cache (~40 ms)", "20% Writes → DB + Queue (~80 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A library where 80% of visitors just glance at popular displays (<strong>Reads</strong>) and only 20% check out books at the front desk (<strong>Writes</strong>). You speed up displays with extra copies, while keeping checkout records strictly accurate.",
              ) +
              rpCard(
                "what",
                "Why split them",
                "Reads (<code>GET /product/42</code>) are easy to scale with <strong>Caches</strong> and <strong>Read Replicas</strong>. Writes (<code>POST /orders</code>) modify source-of-truth data, so they must go straight to the Primary <strong>DB (Database)</strong> and offload slow work to a <strong>Queue</strong>.",
              ),
          },
          {
            label: "4 · Speed & Cache",
            html: true,
            text:
              rpPill("Pillar 4 · Fast & Measured", "ok") +
              rpFlow("CDN (~15 ms) → Cache (~40 ms)", "DB Disk (~110 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A car dashboard showing speed, fuel, engine temperature, and warning lights. Without those 4 gauges, you only discover a problem after smoke comes out of the hood.",
              ) +
              rpCard(
                "what",
                "Speed layers + 4 Golden Signals",
                "Serve static images from a <strong>CDN (Content Delivery Network)</strong> near the user and hot rows from an in-memory <strong>Cache</strong>. Monitor the <strong>4 Golden Signals</strong>: Traffic (QPS), Latency (p95/p99), Errors (HTTP 5xx %), and Saturation (CPU/DB %).",
              ),
          },
          {
            label: "5 · Failures",
            html: true,
            text:
              rpPill("Pillar 5 · Survive Outages", "bad") +
              rpFlow("Audit Every Box for SPOF", "Failover + Graceful Degradation", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A hospital backup generator: when the main city grid fails, life-support machines keep running while hallway decorative lights turn off.",
              ) +
              rpCard(
                "what",
                "No SPOF + Graceful Degradation",
                "Remove every <strong>SPOF (Single Point of Failure)</strong> using an active-standby LB pair, 3+ stateless App Servers, and a live DB Replica. During a 5× traffic spike, practice <strong>graceful degradation</strong>: keep cached browsing and checkout alive while pausing non-critical features like reviews or emails.",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * STEP 4 — ONE REQUEST END TO END (4 moments + flowOverview)
     * ====================================================================== */
    {
      short: "One Request",
      tag: "TECHNIQUE",
      title: "Follow one user click end to end",
      show: [],
      metrics: {},
      text: [
        "Walk one real request across every layer — from Browser and DNS lookup through CDN, Load Balancer, App Server, Cache, Database, and Queue.",
      ],
      learned: 4,
      flowOverview: {
        buttonLabel: "View request lifecycle",
        title: "One Request End to End",
        chain: [
          "1. Browser + DNS",
          "2. CDN + Load Balancer",
          "3. App + Cache",
          "4. DB + Queue → Reply",
        ],
        items: [
          {
            badge: "Hop 1",
            label: "User Clicks & DNS Resolves",
            detail: "DNS (Domain Name System) maps snapkart.com to an IP address so the browser opens an HTTPS connection.",
            tone: "info",
          },
          {
            badge: "Hop 2",
            label: "CDN Edge & Load Balancer",
            detail: "CDN serves product images in ~15 ms while the LB (Load Balancer) routes the API request to a healthy App Server.",
            tone: "warn",
          },
          {
            badge: "Hop 3",
            label: "Stateless App Checks Cache",
            detail: "The App Server checks Redis Cache first — 85% of product reads return immediately in ~40 ms without touching the DB.",
            tone: "ok",
          },
          {
            badge: "Hop 4",
            label: "DB Saves & Queue Handles Email",
            detail: "Writes save durably to the Primary DB, enqueue slow email receipts for a Worker, and reply HTTP 200 OK in ~80 ms.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "intro-sd-flow",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · User Clicks",
            html: true,
            text:
              rpPill("Hop 1 · DNS Lookup", "info") +
              rpFlow("snapkart.com", "DNS → Server IP Address", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Looking up a friend's name in your phone contacts to get their actual phone number before dialing.",
              ) +
              rpCard(
                "what",
                "What happens first",
                "When a shopper clicks product #42, the browser asks <strong>DNS (Domain Name System)</strong> to translate <code>snapkart.com</code> into an <strong>IP (Internet Protocol)</strong> address, then sends an <strong>HTTP (Hypertext Transfer Protocol)</strong> request (<code>GET /product/42</code>).",
              ),
          },
          {
            label: "2 · Edge & LB",
            html: true,
            text:
              rpPill("Hop 2 · Edge & Traffic Split", "warn") +
              rpFlow("Static Images → CDN (~15 ms)", "API Calls → LB → Healthy App", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking up a local newspaper from a nearby kiosk (<strong>CDN — Content Delivery Network</strong>) while a receptionist (<strong>LB — Load Balancer</strong>) directs custom questions to the shortest desk line.",
              ) +
              rpCard(
                "what",
                "Two jobs at the front door",
                "The <strong>CDN</strong> delivers product photos from a nearby city in ~15 ms. Meanwhile, the <strong>LB (Load Balancer)</strong> checks which App Servers are healthy and forwards the <strong>API (Application Programming Interface)</strong> request to the least-busy server.",
              ),
          },
          {
            label: "3 · Server & Cache",
            html: true,
            text:
              rpPill("Hop 3 · Fast Memory Check", "ok") +
              rpFlow("App Server → Cache (RAM)", "85% Hit · Reply in ~40 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking sticky notes on your desk (<strong>Cache</strong>) before walking down to the basement filing cabinet (<strong>DB — Database</strong>).",
              ) +
              rpCard(
                "what",
                "Cache-Aside pattern",
                "The stateless App Server checks the in-memory <strong>Cache</strong> first. If product #42 is there (85% of reads), it returns the page in ~40 ms and never bothers the DB. On a miss, it reads from the DB and saves a copy in Cache for the next visitor.",
              ),
          },
          {
            label: "4 · Saved & Reply",
            html: true,
            text:
              rpPill("Hop 4 · Durable Write & Async", "ok") +
              rpFlow("Save to Primary DB + Queue Email", "HTTP 200 OK in ~80 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Signing a hotel check-in ledger (<strong>Primary DB</strong>) and getting your room key right away, while the bellhop (<strong>Worker</strong>) brings your luggage up a minute later via the service elevator (<strong>Queue</strong>).",
              ) +
              rpCard(
                "what",
                "Fast, safe checkout",
                "When the shopper clicks Buy (<code>POST /orders</code>), the App Server saves the order safely to the Primary <strong>DB (Database)</strong>, pushes the confirmation email job onto the <strong>Message Queue</strong>, and replies <code>HTTP 200 OK</code> in ~80 ms.",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * STEP 5 — CHOOSE (4 moments)
     * ====================================================================== */
    {
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right starting design for 4 real apps",
      show: [],
      metrics: {},
      text: [
        "There is no single 'best' architecture for every app. Match 4 common scenarios to the simplest design that meets their real goals.",
      ],
      learned: 5,
      scene: {
        kind: "intro-sd-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "1 · Day-1 Startup",
            html: true,
            text:
              rpPill("Pick: Simple 2-Box", "warn") +
              rpFlow("500 Early Users (<50 QPS)", "1 App Server + 1 Managed DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting a small studio office for a 3-person startup instead of signing a 10-year lease on a skyscraper before you have paying customers.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "One stateless App Server and one managed <strong>DB (Database)</strong> with automated backups ship in days, cost almost nothing, and keep debugging trivial.",
              ) +
              rpCard(
                "why",
                "When to upgrade",
                "Add an <strong>LB (Load Balancer)</strong> and a second App Server once <strong>CPU (Central Processing Unit)</strong> stays above 60% or downtime starts hurting revenue.",
              ),
          },
          {
            label: "2 · Viral App",
            html: true,
            text:
              rpPill("Pick: Cache + CDN", "ok") +
              rpFlow("95% Reads · 10× Viral Spike", "CDN + LB + Apps + Redis Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing 10,000 copies of a breaking news headline and placing them at every street corner instead of making every reader call the journalist directly.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "A global <strong>CDN (Content Delivery Network)</strong> and in-memory <strong>Cache</strong> absorb 85–95% of repeat reads so a sudden 10× traffic wave never overwhelms your DB.",
              ) +
              rpCard(
                "why",
                "When to upgrade",
                "Add Read Replicas and a Message Queue once writes (likes, comments, notifications) begin saturating the primary DB.",
              ),
          },
          {
            label: "3 · Bank App",
            html: true,
            text:
              rpPill("Pick: Durable + Backup", "info") +
              rpFlow("Money Transfers · Zero Loss", "LB Pair + Sync DB Replica", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing every bank deposit into two fireproof ledgers at the same time before handing the customer a stamped receipt.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Financial apps cannot serve stale balances from a Cache or lose a committed transfer. A Primary <strong>DB (Database)</strong> with a synchronous <strong>Standby Replica</strong> guarantees zero lost writes (<strong>RPO — Recovery Point Objective</strong> of 0).",
              ) +
              rpCard(
                "bad",
                "Avoid this mistake",
                "Never cache live account balances with loose expiration timers — a stale read could let someone withdraw the same money twice.",
              ),
          },
          {
            label: "4 · Video App",
            html: true,
            text:
              rpPill("Pick: CDN + Queue", "ok") +
              rpFlow("Large Video Uploads & Global Views", "Object Storage + CDN + Queue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shipping heavy furniture through a dedicated freight network (<strong>CDN</strong>) and factory assembly line (<strong>Queue + Workers</strong>) instead of stuffing sofas into regular mail envelopes.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Store gigabyte video files in <strong>Object Storage</strong>, stream them globally via a <strong>CDN (Content Delivery Network)</strong>, and use a <strong>Message Queue</strong> so background Workers transcode uploads into 1080p/720p without blocking the creator.",
              ) +
              rpCard(
                "bad",
                "Avoid this mistake",
                "Never store or stream large video blobs directly through your App Servers or relational DB — bandwidth will saturate almost instantly.",
              ),
          },
        ],
      },
    },

    /* ========================================================================
     * STEP 6 — INTERVIEW WHITEBOARD (5 moments)
     * ====================================================================== */
    {
      short: "Interview",
      tag: "RECAP",
      title: "Defend your design on the interview whiteboard",
      show: [],
      metrics: {},
      text: [
        "Walk the interviewer calmly through one structured 3-branch blueprint: Scope & Estimate → Scale & Bottlenecks → Failures & Trade-offs.",
      ],
      learned: 6,
      scene: {
        kind: "intro-sd-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("Whiteboard Overview", "ok") +
              rpFlow("Scope + Estimate → Build Simple", "Fix Bottlenecks → Remove SPOFs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A pilot's pre-flight checklist: you follow the same calm, repeatable order every time so you never forget a critical safety step under interview pressure.",
              ) +
              rpCard(
                "good",
                "Why interviewers love this flow",
                "It shows structured engineering thinking: you justify every box with estimated <strong>QPS (Queries Per Second)</strong>, latency <strong>SLA (Service Level Agreement)</strong>, and failure analysis rather than buzzwords.",
              ),
          },
          {
            label: "Q1 · Start",
            html: true,
            text:
              rpPill("Q1 · First 5 Minutes", "info") +
              rpFlow("Clarify IN / OUT Scope", "Estimate Average & Peak QPS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking the recipe and guest count before turning on the stove. Five minutes of alignment saves thirty minutes of building the wrong system.",
              ) +
              rpCard(
                "what",
                "What to say out loud",
                "Confirm the 2–3 core features, target <strong>DAU (Daily Active Users)</strong>, read-to-write ratio, and latency <strong>SLA (Service Level Agreement)</strong>. Then divide daily requests by ~100,000 seconds and multiply by 3–5× for peak <strong>QPS (Queries Per Second)</strong>.",
              ),
          },
          {
            label: "Q2 · Scale",
            html: true,
            text:
              rpPill("Q2 · Horizontal Scaling", "ok") +
              rpFlow("1 Box → LB + Stateless Apps", "Separate DB (Database)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening extra checkout lanes at a supermarket whenever lines grow — it works smoothly because every cashier follows the same stateless rules and shares one central inventory system.",
              ) +
              rpCard(
                "what",
                "Why stateless matters",
                "Keep user sessions in a shared <strong>Cache</strong> or <strong>DB (Database)</strong> instead of local server memory. That way the <strong>LB (Load Balancer)</strong> can route any request to any App Server and you can add more machines in minutes.",
              ),
          },
          {
            label: "Q3 · Bottleneck",
            html: true,
            text:
              rpPill("Q3 · Moving Bottlenecks", "warn") +
              rpFlow("Hot Reads → Cache (RAM)", "Slow Jobs → Message Queue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Widening a highway tollbooth only to discover the bridge ahead is now the traffic jam. You measure where the queue builds next and relieve that exact spot.",
              ) +
              rpCard(
                "what",
                "How to diagnose and fix",
                "Trace one read and one write end to end. If the <strong>DB (Database)</strong> is overwhelmed by repeat reads, add an in-memory <strong>Cache</strong> and <strong>CDN (Content Delivery Network)</strong>. If writes wait on slow tasks like emails or video processing, offload them to a <strong>Message Queue</strong> and Worker.",
              ),
          },
          {
            label: "Q4 · Failures",
            html: true,
            text:
              rpPill("Q4 · Reliability Audit", "bad") +
              rpFlow("Every Box Checked for SPOF", "Live Replica + 4 Golden Signals", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking around a plane before takeoff to inspect every wing, tire, and backup system — you expect parts to wear out eventually, so you make sure no single failure grounds the flight.",
              ) +
              rpCard(
                "what",
                "Close like a senior engineer",
                "Point to every box and verify it has no <strong>SPOF (Single Point of Failure)</strong>: active-standby LB, 3+ stateless Apps, and a live <strong>DB Replica</strong> for fast failover. Mention watching the <strong>4 Golden Signals</strong> (Traffic, Latency, Errors, Saturation) and degrading gracefully during spikes.",
              ),
          },
        ],
      },
    },
  ],
};
