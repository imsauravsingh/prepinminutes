import type { Lesson } from "@/components/lessons/types";
import type { LiveSim } from "@/components/sim/types";
import { spofModesScene, spofPathScene } from "./workflows/spof";

/*
 * Single Point of Failure & Redundancy (FND029).
 * Engines per step: 1 diagram (tap to crash) · 2 diagram · 3 diagram · 4 columns · 5 PrepSim live · 6 columns · 7 PrepSim live ·
 * 8 pick · 9 diagram (tap through 5 moves) · 10 flip. No rules module. All numbers are illustrative.
 */

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${tone !== "info" ? ` class="rp-out-${tone}"` : ""}>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

/** Step 5: three active-active copies at about 60% busy; lose one, lose two. */
export const SPARE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Three app copies, each about 60% busy (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "user", label: "Users", color: "client" },
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "a1", label: "App 1", sub: "60% busy", color: "server" },
    { id: "a2", label: "App 2", sub: "60% busy", color: "server" },
    { id: "a3", label: "App 3", sub: "60% busy", color: "server" },
  ],
  paths: [
    { id: "p1", label: "Served by app 1", weight: 1, hops: ["user", "lb", "a1"], ms: 40, tone: "good" },
    { id: "p2", label: "Served by app 2", weight: 1, hops: ["user", "lb", "a2"], ms: 40, tone: "good" },
    { id: "p3", label: "Served by app 3", weight: 1, hops: ["user", "lb", "a3"], ms: 40, tone: "good" },
    { id: "over", label: "Overloaded: slow or failed", weight: 0, hops: ["user", "lb", "a3"], ms: 900, tone: "bad" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Fast and ok", value: { path: ["p1", "p2", "p3"], as: "pct" } },
    { label: "Slow or failed", value: { path: "over", as: "pct" }, warnAbove: 5 },
    { label: "Avg latency", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "lose1",
      label: "Lose 1 of 3",
      help: "Start with Lose 1 of 3, then try Lose 2.",
      weights: { p1: 0, p2: 1, p3: 1 },
      ms: { p2: 70, p3: 70 },
      down: ["a1"],
      note: "Two survivors share the work: 3 × 60 = 180 units of load split across 2 copies = <b>90% busy each</b>. Still healthy, just slightly slower. The traffic needs 2 copies (N = 2), and the 3rd is the spare — that is <b>N+1 redundancy</b>.",
    },
    {
      id: "lose2",
      label: "Lose 2 of 3",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 0.55, over: 0.45 },
      ms: { p3: 120 },
      down: ["a1", "a2"],
      note: "One lone survivor would need <b>180% capacity</b>. It caps out at 100%, so about 45% of requests turn slow or fail. With 4 copies (<b>N+2 redundancy</b>), two survivors would sit at 90% and keep serving.",
    },
  ],
};

/** Step 7: correlated failure. Copies sit at about 30% busy so one survivor can cope. */
export const SHARED_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Three copies: two in zone 1, one in zone 2 (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "user", label: "Users", color: "client" },
    { id: "lb", label: "Load balancer", sub: "zone 1 and 2", color: "lb" },
    { id: "a1", label: "App 1", sub: "zone 1 · 30% busy", color: "server" },
    { id: "a2", label: "App 2", sub: "zone 1 · 30% busy", color: "server" },
    { id: "a3", label: "App 3", sub: "zone 2 · 30% busy", color: "server" },
  ],
  paths: [
    { id: "p1", label: "Served by app 1", weight: 1, hops: ["user", "lb", "a1"], ms: 40, tone: "good" },
    { id: "p2", label: "Served by app 2", weight: 1, hops: ["user", "lb", "a2"], ms: 40, tone: "good" },
    { id: "p3", label: "Served by app 3", weight: 1, hops: ["user", "lb", "a3"], ms: 40, tone: "good" },
    { id: "err", label: "Error: every copy is broken", weight: 0, hops: ["user", "lb", "a1"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Ok", value: { path: ["p1", "p2", "p3"], as: "pct" } },
    { label: "Errors", value: { path: "err", as: "pct" }, warnAbove: 1 },
    { label: "Avg latency", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "zone1",
      label: "Zone 1 outage",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 1 },
      ms: { p3: 90 },
      down: ["a1", "a2"],
      note: "Power fails in AZ (Availability Zone) 1: <b>two of three copies</b> die together because they share the same building. The copy in AZ 2 keeps serving (3 × 30% = <b>90% busy</b> on one survivor). Separate AZs contain the blast radius.",
    },
    {
      id: "config",
      label: "Bad config push",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 0, err: 1 },
      down: ["a1", "a2", "a3"],
      note: "A bad config change rolled out to every copy at once: <b>all three fail together (shared fate)</b>, so three copies across two AZs did not help. Roll changes out to one canary copy first, then the rest.",
    },
  ],
};

/** Requests flowing through the finished design (step 9). */
const FLOW9 = [
  { from: "users", to: "dns", kind: "lookup", count: 1, speed: 0.5 },
  { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
  { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4 },
  { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
] as const;
const SPOF = { text: "SPOF", tone: "bad", icon: "warn" } as const;

export const spofRedundancyLesson: Lesson = {
  slug: "spof-redundancy",
  title: "Single Point of Failure & Redundancy",
  subtitle: "Find every box with one copy, fix them in the right order, and learn why three servers can still go down together.",
  level: "Beginner",
  minutes: 11,
  nodes: [
    { id: "users", label: "Users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "dns", label: "DNS", shape: "hex", color: "dns", icon: "globe", u: 7, v: -3, size: 0.9 },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    { id: "lb2", shape: "hex", label: "Second\nBalancer", color: "lb", icon: "split", u: 7, v: 10, size: 0.9 },
    { id: "app1", label: "App", shape: "hex", color: "server", icon: "server", u: 14, v: 1, size: 1.0 },
    { id: "app2", label: "App copy", shape: "hex", color: "server", icon: "server", u: 14, v: 7, size: 1.0 },
    { id: "db", label: "Database", shape: "cyl", color: "db", icon: "db", u: 21, v: 4, size: 1.0 },
  ],
  links: [
    { a: "users", b: "app1", via: [[0, 1]], until: 0 },
    { a: "users", b: "lb" },
    { a: "users", b: "dns", via: [[0, -3]] },
    { a: "users", b: "lb2", branch: true },
    {
      a: "lb",
      b: "app1",
      via: [
        [10.5, 4],
        [10.5, 1],
      ],
    },
    {
      a: "lb",
      b: "app2",
      via: [
        [10.5, 4],
        [10.5, 7],
      ],
    },
    {
      a: "lb2",
      b: "app1",
      via: [
        [10.5, 10],
        [10.5, 1],
      ],
    },
    { a: "lb", b: "lb2", dash: true },
    {
      a: "app1",
      b: "db",
      via: [
        [17.5, 1],
        [17.5, 4],
      ],
    },
    {
      a: "app2",
      b: "db",
      via: [
        [17.5, 7],
        [17.5, 4],
      ],
    },
  ],
  metricsSpec: [
    { id: "spofs", label: "Single-copy layers", icon: "alert" },
    { id: "survive", label: "Survives any one crash", icon: "heart" },
    { id: "boxes", label: "Machines (excl. DNS)", icon: "server" },
  ],
  learn: [
    "What a single point of failure is",
    "Why one fix just moves the problem",
    "Hunting SPOFs layer by layer",
    "Spare capacity: N+1, N+2, active-active",
    "Copies that fail together",
    "What is worth it, and the interview answer",
  ],
  steps: [
    {
      short: "Watch it",
      tag: "PROBLEM",
      title: "One box fails, the whole path fails",
      show: [],
      metrics: {},
      text: [
        rpPill("START HERE · BIG PICTURE", "bad") +
          rpFlow("1 weak link breaks", "Entire service goes down", "bad") +
          rpCard(
            "tip",
            "Think of it like…",
            "A single bridge leading into an island city. Even if the city has ten hospitals and wide highways, one blocked bridge cuts off everyone trying to enter.",
          ) +
          rpCard(
            "what",
            "What you will see here",
            "Every user request hops across a chain of boxes: <b>LB (Load Balancer)</b>, app server, and <b>DB (Database)</b>. Any box with only one copy and no automatic backup is a <b>SPOF (Single Point of Failure)</b>.",
          ) +
          rpCard(
            "why",
            "HA (High Availability) vs FT (Fault Tolerance)",
            "<b>HA (High Availability)</b> keeps downtime tiny by switching to a spare quickly. <b>FT (Fault Tolerance)</b> aims for zero interruption at all — both start by hunting down every SPOF (Single Point of Failure).",
          ),
      ],
      overview: {
        tone: "light",
        title: "What is a single point of failure, and how does a spare remove it?",
        context:
          "One request path: users, a load balancer, an App and a Database. See one box fail, add a spare, and find the next weak spot.",
        stages: [],
        workflow: [
          { name: "Watch", what: "One path. One box fails. A spare saves it.", scene: spofPathScene },
          { name: "Redundancy", what: "Active-active or active-passive, tested or not.", scene: spofModesScene },
        ],
      },
      learned: 1,
    },
    {
      short: "One of each",
      tag: "PROBLEM",
      title: "One app, one database: crash either",
      show: ["users", "app1", "db"],
      state: { app1: "ok", db: "ok" },
      flows: [
        { from: "users", to: "app1", kind: "request", count: 2, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "app",
          label: "Crash the app",
          title: "App server crashes: 100% outage",
          view: {
            state: { app1: "down", db: "ok" },
            flows: [{ from: "users", to: "app1", kind: "fail", count: 2, speed: 0.4 }],
            badges: { app1: SPOF },
            captions: { users: "Every request fails" },
          },
          html: true,
          text:
            rpPill("APP TIER · SPOF", "bad") +
            rpFlow("Users → App (down)", "Every request fails", "bad") +
            rpCard(
              "tip",
              "Think of it like…",
              "A coffee shop with only one barista. The espresso machine and beans are fine, but if that barista goes home sick, the shop shuts its doors.",
            ) +
            rpCard(
              "what",
              "Why the whole site stops",
              "Even though the <b>DB (Database)</b> is healthy, there is only one app server and nothing automatic to replace it — textbook <b>SPOF (Single Point of Failure)</b>.",
            ) +
            rpCard(
              "bad",
              "Impact on MTTR (Mean Time To Recovery)",
              "Users stay stuck until a human notices the alert and restarts or rebuilds the server, stretching <b>MTTR (Mean Time To Recovery)</b> from seconds to minutes or hours.",
            ),
        },
        {
          id: "db",
          label: "Crash the database",
          title: "Database crashes: app is alive, still an outage",
          view: {
            state: { app1: "ok", db: "down" },
            flows: [
              { from: "users", to: "app1", kind: "request", count: 1, speed: 0.4 },
              { from: "app1", to: "db", kind: "fail", count: 2, speed: 0.5 },
            ],
            badges: { db: SPOF },
            captions: { users: "Every request fails" },
          },
          html: true,
          text:
            rpPill("DATABASE TIER · SPOF", "bad") +
            rpFlow("App → DB (down)", "No data = errors for users", "bad") +
            rpCard(
              "tip",
              "Think of it like…",
              "A restaurant where the waiters are ready and smiling, but the kitchen power is out. Orders get taken, then immediately fail.",
            ) +
            rpCard(
              "what",
              "A second SPOF (Single Point of Failure)",
              "The app server is green, yet every user gets an error because it cannot read or save data. The <b>DB (Database)</b> is its own <b>SPOF (Single Point of Failure)</b>.",
            ) +
            rpCard(
              "bad",
              "Why stateful crashes hurt more",
              "Restarting a crashed <b>DB (Database)</b> risks data loss — threatening both <b>RTO (Recovery Time Objective)</b> (how long you are down) and <b>RPO (Recovery Point Objective)</b> (how much recent data you lose).",
            ),
        },
      ],
      metrics: { spofs: ["2", "bad"], survive: ["No", "bad"], boxes: ["2"] },
      text: [
        rpPill("DEFINITION · SPOF", "bad") +
          rpFlow("1 copy + no auto-backup", "SPOF (Single Point of Failure)", "bad") +
          rpCard(
            "tip",
            "Think of it like…",
            "A chain with two links. Pull either link out and the whole chain snaps — it does not matter how strong the other link is.",
          ) +
          rpCard(
            "what",
            "What makes a box a SPOF (Single Point of Failure)?",
            "Any component with <b>one copy and no automatic replacement</b> whose crash stops the whole service. Tap both crash buttons under the diagram to watch either box turn the entire path red.",
          ) +
          rpCard(
            "why",
            "The simple interview test",
            "Draw every box in the path, point at one, and ask: <i>If I pull this power plug right now, do users see errors?</i> If yes, mark it as a <b>SPOF (Single Point of Failure)</b>.",
          ),
      ],
      note: {
        type: "tip",
        title: "INTERVIEW OPENER",
        text: "Start by drawing every box in the request path, then circle every one that exists only once — those are your SPOFs (Single Points of Failure).",
      },
      changed: ["Illustrative: two machines, both with one copy"],
      learned: 1,
    },
    {
      short: "Move the SPOF",
      tag: "PROBLEM",
      title: "Add an app copy: the SPOF moves",
      show: ["users", "lb", "app1", "app2", "db"],
      state: { lb: "ok", app1: "ok", app2: "ok", db: "ok" },
      badges: { lb: SPOF },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
        { from: "lb", to: "app1", kind: "request", count: 1, speed: 0.4 },
        { from: "lb", to: "app2", kind: "request", count: 1, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
        { from: "app2", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "app",
          label: "Crash an app",
          title: "App 1 crashes — App 2 keeps serving",
          view: {
            state: { lb: "ok", app1: "down", app2: "ok", db: "ok" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
              { from: "lb", to: "app1", kind: "fail", count: 1, speed: 0.4 },
              { from: "lb", to: "app2", kind: "request", count: 2, speed: 0.4 },
              { from: "app2", to: "db", kind: "request", count: 1, speed: 0.5 },
            ],
            badges: { lb: { text: "Still serving", tone: "good", icon: "heart" } },
          },
          html: true,
          text:
            rpPill("APP TIER · REDUNDANT", "ok") +
            rpFlow("App 1 down", "LB routes 100% to App 2", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Two cashiers at a grocery store. When cashier 1 steps away, the manager waves everyone to cashier 2 and the line keeps moving.",
            ) +
            rpCard(
              "good",
              "App tier SPOF (Single Point of Failure) is gone",
              "The <b>LB (Load Balancer)</b> spots that App 1 stopped answering health checks and sends all traffic to App 2. Users barely notice.",
            ),
        },
        {
          id: "lb",
          label: "Crash the balancer",
          title: "Load balancer crashes — both healthy apps are unreachable",
          view: {
            state: { lb: "down", app1: "ok", app2: "ok", db: "ok" },
            flows: [{ from: "users", to: "lb", kind: "fail", count: 2, speed: 0.4 }],
            badges: { lb: SPOF },
            captions: { users: "Every request fails" },
          },
          html: true,
          text:
            rpPill("LOAD BALANCER · NEW SPOF", "bad") +
            rpFlow("LB (down)", "2 healthy apps sit idle", "bad") +
            rpCard(
              "tip",
              "Think of it like…",
              "Hiring two receptionists behind a single locked front door. If the door jams, nobody can reach either receptionist.",
            ) +
            rpCard(
              "bad",
              "The SPOF (Single Point of Failure) just moved up",
              "Two app servers need a traffic splitter in front of them — and that single <b>LB (Load Balancer)</b> is now the new <b>SPOF (Single Point of Failure)</b>. Both apps are healthy, yet every user fails.",
            ),
        },
      ],
      metrics: { spofs: ["2", "warn"], survive: ["Only apps", "warn"], boxes: ["4"] },
      text: [
        rpPill("CLASSIC TRAP · MOVING THE SPOF", "warn") +
          rpFlow("Add App 2 + 1 LB", "LB becomes the new SPOF", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "Adding a second lane inside a tunnel while keeping a single one-lane toll booth at the entrance. The bottleneck just moved forward.",
          ) +
          rpCard(
            "what",
            "Why adding one copy is rarely enough",
            "We added a second app server, so users now need a <b>LB (Load Balancer)</b> to split traffic between them. Because there is only one <b>LB (Load Balancer)</b>, we did not eliminate the <b>SPOF (Single Point of Failure)</b> — we moved it up the stack.",
          ) +
          rpCard(
            "why",
            "Try both crash buttons",
            "Crashing an app now stays green, but crashing the single <b>LB (Load Balancer)</b> cuts off both healthy apps at once.",
          ),
      ],
      note: {
        type: "warn",
        title: "TWO SERVERS IS NOT ENOUGH",
        text: "A common interview mistake: drawing two app servers and claiming zero SPOFs (Single Points of Failure). Always check what sits in front of and behind them.",
      },
      changed: ["+ Second app copy", "+ Load balancer (one copy)"],
      learned: 2,
    },
    {
      short: "Pair the LB",
      tag: "TECHNIQUE",
      title: "Pair the balancer: the database is next",
      show: ["users", "lb", "lb2", "app1", "db"],
      state: { lb: "ok", lb2: "ok", app1: "ok", db: "ok" },
      captions: { app1: "2 copies", lb2: "takes over" },
      badges: { db: SPOF },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
        { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "lb",
          label: "Crash a balancer",
          title: "Primary balancer dies — second balancer takes the VIP",
          view: {
            state: { lb: "down", lb2: "ok", app1: "ok", db: "ok" },
            captions: { app1: "2 copies", lb2: "took over" },
            flows: [
              { from: "users", to: "lb2", kind: "request", count: 2, speed: 0.4 },
              { from: "lb2", to: "app1", kind: "request", count: 2, speed: 0.4 },
              { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
            ],
            badges: { lb2: { text: "Still serving", tone: "good", icon: "heart" } },
          },
          html: true,
          text:
            rpPill("LOAD BALANCER · PAIRED", "ok") +
            rpFlow("LB 1 dies", "VIP moves to LB 2 in seconds", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Two customer-support phones sharing one hotline number. If phone 1 unplugs, the hotline rings straight on phone 2 without callers dialing a new number.",
            ) +
            rpCard(
              "what",
              "How paired balancers hand off traffic",
              "In an <b>active-passive</b> pair, both <b>LB (Load Balancer)</b> nodes share a floating <b>VIP (Virtual IP)</b>. LB 2 watches heartbeats from LB 1 and grabs the <b>VIP (Virtual IP)</b> automatically if LB 1 goes silent.",
            ) +
            rpCard(
              "good",
              "Low MTTR (Mean Time To Recovery)",
              "Failover happens automatically in seconds, so the <b>LB (Load Balancer)</b> tier is no longer a <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
        {
          id: "db",
          label: "Crash the database",
          title: "Database dies — everything in front fails together",
          view: {
            state: { lb: "ok", lb2: "ok", app1: "ok", db: "down" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 1, speed: 0.4 },
              { from: "lb", to: "app1", kind: "request", count: 1, speed: 0.4 },
              { from: "app1", to: "db", kind: "fail", count: 2, speed: 0.5 },
            ],
            badges: { db: SPOF },
            captions: { users: "Every request fails" },
          },
          html: true,
          text:
            rpPill("DATABASE · LAST BOX STANDING", "bad") +
            rpFlow("2 LBs + 2 Apps → 1 DB (down)", "All traffic fails at the DB", "bad") +
            rpCard(
              "tip",
              "Think of it like…",
              "Having two doors and ten bank tellers, but only one locked vault. If the vault jams, every teller has to turn customers away.",
            ) +
            rpCard(
              "bad",
              "Why the DB (Database) is the hardest SPOF",
              "Doubling stateless front-end boxes cannot save a single <b>DB (Database)</b>. Because it holds live data, you cannot just boot an empty clone — you need a synced replica ready to take over.",
            ),
        },
      ],
      metrics: { spofs: ["1", "warn"], survive: ["Not yet", "warn"], boxes: ["5"] },
      text: [
        rpPill("PAIR THE ENTRY · THEN CHECK STATE", "info") +
          rpFlow("Pair LB (VIP failover)", "DB becomes the next SPOF", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "Peeling an onion: fix the outer layer (app servers), then the next layer (load balancer), until you hit the core that holds the data.",
          ) +
          rpCard(
            "what",
            "Stateless vs stateful redundancy",
            "Stateless app servers and <b>LB (Load Balancer)</b> pairs are easy to duplicate because they hold no permanent user data. A <b>DB (Database)</b> is stateful: its standby copy must stay synced with every write and promote cleanly on failure.",
          ) +
          rpCard(
            "good",
            "The finish line for HA (High Availability)",
            "You are only done when <b>no single box crash stops the service</b>. Next, we list every layer in order so you never miss a hidden <b>SPOF (Single Point of Failure)</b>.",
          ),
      ],
      note: {
        type: "insight",
        title: "STATELESS VS STATEFUL",
        text: "Stateless app copies are cheap and easy to add. A DB (Database) holds live data, so copies must stay in sync and one must promote automatically.",
      },
      changed: ["+ Second balancer (takes over)", "App tier shown as 2 copies to keep the diagram small"],
      learned: 2,
    },
    {
      short: "Every layer",
      tag: "TECHNIQUE",
      title: "Walk the layers: one failure, one fix",
      show: [],
      metrics: {},
      text: [
        rpPill("SYSTEMATIC METHOD · 7 LAYERS", "info") +
          rpFlow("User → DNS → LB → App → Cache → DB → AZ", "Zero blind spots", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A pilot's pre-flight checklist. You don't guess which part might fail — you walk from nose to tail checking every single system in order.",
          ) +
          rpCard(
            "what",
            "How to hunt SPOFs (Single Points of Failure)",
            "Trace a request from the user's browser inward: <b>DNS (Domain Name System)</b>, <b>LB (Load Balancer)</b>, app tier, cache, <b>DB (Database)</b>, and <b>AZ (Availability Zone)</b>. Press <b>Next</b> to reveal one layer at a time.",
          ) +
          rpCard(
            "bad",
            "The hidden 7th layer people forget",
            "Not every <b>SPOF (Single Point of Failure)</b> is a server. One bad config push, one expired security certificate, or one lone engineer who knows the password can take down everything.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Layer by layer: what one failure does, and the usual fix",
        compare: {
          rows: [
            "DNS (Domain Name System)",
            "LB (Load Balancer)",
            "App tier",
            "Cache",
            "DB (Database)",
            "AZ (Availability Zone) or region",
            "Config, certificate, people",
          ],
          reveal: true,
          guided: true,
          notes: [
            "If DNS (Domain Name System) does not resolve your domain name, nobody can reach you even if every server is healthy. Use a second DNS provider (anycast helps inside one provider, not if that provider fails). Cached answers only hide short outages.",
            "Every request enters through the LB (Load Balancer), so it is the next SPOF (Single Point of Failure) after you add app copies. Pair it with a floating VIP (Virtual IP), or use a managed balancer spread across multiple AZs (Availability Zones).",
            "Stateless app copies are the cheapest layer to make redundant. Keep spare headroom so the surviving copies can carry the extra load.",
            "A cache that vanishes sends every read straight to the DB (Database) at once. Replicate the cache, and make sure the DB can survive a cold cache briefly.",
            "The hardest layer because it holds live state. A primary + replica with automatic promotion is the standard fix, though async replication can lose the last few writes (RPO — Recovery Point Objective).",
            "Copies inside one building share power, cooling, and fiber. Spread them across at least two AZs (Availability Zones); add a second region only when the cost of downtime justifies the complexity.",
            "A bad config push, an expired TLS certificate, or a single engineer who knows how to restart the cluster can stop everything. Stagger rollouts, automate expiry alerts, and write runbooks.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Walk the path</b> from user to data: DNS (Domain Name System), LB (Load Balancer), app, cache, DB (Database), and AZ (Availability Zone).",
              "<b>Name a fix</b> for each single-copy layer, and call out that stateful data is the hardest.",
              "<b>Finish with non-hardware SPOFs</b>: bad config pushes, expired certificates, and single-person knowledge.",
            ],
          },
        },
        columns: [
          { id: "fail", label: "One failure does" },
          { id: "fix", label: "The usual fix" },
        ],
        cards: [
          { id: "f1", text: "Site unreachable", col: "fail", tone: "bad" },
          { id: "f2", text: "All traffic stops", col: "fail", tone: "bad" },
          { id: "f3", text: "Less capacity, no outage", col: "fail", tone: "warn" },
          { id: "f4", text: "Every read hits the database", col: "fail", tone: "warn" },
          { id: "f5", text: "Reads and writes stop", col: "fail", tone: "bad" },
          { id: "f6", text: "Whole site loses power", col: "fail", tone: "bad" },
          { id: "f7", text: "Bad push, expired cert, one expert", col: "fail", tone: "bad" },
          { id: "x1", text: "Second DNS provider", col: "fix", tone: "good" },
          { id: "x2", text: "Paired or managed balancer", col: "fix", tone: "good" },
          { id: "x3", text: "2+ copies, spare room", col: "fix", tone: "good" },
          { id: "x4", text: "Replicated cache", col: "fix", tone: "good" },
          { id: "x5", text: "Replica with promotion", col: "fix", tone: "good" },
          { id: "x6", text: "Copies in 2+ AZs", col: "fix", tone: "good" },
          { id: "x7", text: "Staged rollouts, alerts, runbooks", col: "fix", tone: "good" },
        ],
      },
      note: {
        type: "tip",
        title: "TWO NON-HARDWARE EXAMPLES",
        text: "Always name at least two non-hardware SPOFs (Single Points of Failure): an expired certificate and a bad config push. Interviewers love them.",
      },
      learned: 3,
    },
    {
      short: "N+1 and N+2",
      tag: "TECHNIQUE",
      title: "How much spare room do the survivors need?",
      show: [],
      metrics: {},
      text: [
        rpPill("CAPACITY MATH · N+1 REDUNDANCY", "ok") +
          rpFlow("3 copies × 60% load", "Lose 1 → 2 survivors at 90% each", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "Three friends carrying a heavy couch that takes at least two people to lift. If one person trips, the other two can still hold it — they just sweat harder. If two trip, the couch hits the floor.",
          ) +
          rpCard(
            "what",
            "What N+1 redundancy means",
            "<b>N</b> is the minimum number of servers needed to carry peak traffic. <b>N+1</b> adds one extra copy so any single server can crash while the survivors absorb its work without overloading. Here, all 3 run <b>active-active</b> (every copy serves traffic all the time).",
          ) +
          rpCard(
            "bad",
            "Try Lose 1, then Lose 2",
            "With <b>Lose 1</b>, two survivors jump from 60% to 90% busy and stay healthy. With <b>Lose 2</b>, one survivor would need 180% capacity — nearly half of all requests fail unless you budgeted for <b>N+2</b>.",
          ),
      ],
      sim: SPARE_SIM,
      note: {
        type: "insight",
        title: "N+1 IS THE DEFAULT",
        text: "N copies carry peak load, plus 1 spare (N+1). Pay for N+2 only when losing two copies at once is likely or very costly, such as during a rolling upgrade.",
      },
      learned: 4,
    },
    {
      short: "Active vs passive",
      tag: "TECHNIQUE",
      title: "Active-active or active-passive?",
      show: [],
      metrics: {},
      text: [
        rpPill("TWO MODES · ACTIVE VS PASSIVE", "info") +
          rpFlow("Active-active: all work", "Active-passive: spare waits", "info") +
          rpCard(
            "tip",
            "Think of it like…",
            "<b>Active-active</b> is two open checkout lanes both ringing up shoppers right now. <b>Active-passive</b> is one open lane plus a backup cashier sitting in the break room waiting to be paged.",
          ) +
          rpCard(
            "what",
            "How to pick between them",
            "Use <b>active-active</b> when boxes are stateless or easy to sync (app servers, managed balancers) for near-zero failover time. Use <b>active-passive</b> when only one writer is safe (a classic relational <b>DB (Database)</b> or a floating <b>VIP (Virtual IP)</b> pair).",
          ) +
          rpCard(
            "bad",
            "The hidden trap with active-passive",
            "A passive standby that never takes traffic can silently rot (stale config, cold cache, broken scripts). Press <b>Next</b> to compare both row by row.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Active-active vs active-passive",
        compare: {
          rows: ["Spare capacity", "Failover", "Cost", "State", "Typical use"],
          reveal: true,
          guided: true,
          notes: [
            "Active-active uses every copy all the time, so no machine sits idle. Active-passive keeps a standby doing zero user work until a crash happens.",
            "In active-active, losing one copy is nearly instant (near-zero RTO — Recovery Time Objective) because survivors already serve traffic. A passive standby must be detected, promoted, and warmed up — which is where failovers often break.",
            "An idle standby costs the same hardware bill as an active server. Active-active gets more value per machine, but every node must keep spare headroom (N+1) so survivors do not overload.",
            "Active-active requires stateless nodes or carefully replicated state. Active-passive copies data one way from primary to standby, which is much simpler to reason about.",
            "Stateless app tiers usually run active-active. LB (Load Balancer) pairs can be either: a floating VIP (Virtual IP) pair is active-passive, while cloud managed or DNS-spread balancers are active-active. Single-writer DBs (Databases) are usually active-passive.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Active-active</b> for stateless tiers: all hardware works, near-instant failover.",
              "<b>Active-passive</b> for single-writer state: simpler data flow, slower failover that must be rehearsed.",
              "<b>Either way</b>, survivors must have enough spare room to carry peak traffic.",
            ],
          },
        },
        columns: [
          { id: "aa", label: "Active-active" },
          { id: "ap", label: "Active-passive" },
        ],
        cards: [
          { id: "a1", text: "All copies used", col: "aa", tone: "good" },
          { id: "a2", text: "Near instant", col: "aa", tone: "good" },
          { id: "a3", text: "Each node needs spare room", col: "aa", tone: "warn" },
          { id: "a4", text: "Shared or replicated state", col: "aa", tone: "warn" },
          { id: "a5", text: "App tier, stateless services", col: "aa" },
          { id: "b1", text: "Standby sits idle", col: "ap", tone: "warn" },
          { id: "b2", text: "Slower, riskier switch", col: "ap", tone: "bad" },
          { id: "b3", text: "Pays for unused machine", col: "ap", tone: "warn" },
          { id: "b4", text: "One-way copy, simpler", col: "ap", tone: "good" },
          { id: "b5", text: "Single-writer databases", col: "ap" },
        ],
      },
      note: {
        type: "warn",
        title: "UNTESTED STANDBY",
        text: "A passive standby you have never failed over to is a hope, not a plan. Run scheduled failover drills so you know your real RTO (Recovery Time Objective).",
      },
      learned: 4,
    },
    {
      short: "Shared fate",
      tag: "PROBLEM",
      title: "Three copies, one site down",
      show: [],
      metrics: {},
      text: [
        rpPill("SHARED FATE · BLAST RADIUS", "bad") +
          rpFlow("3 copies, 1 shared cause", "All 3 can die at once", "bad") +
          rpCard(
            "tip",
            "Think of it like…",
            "Keeping three spare house keys — all clipped to the exact same keychain. Lose that one keychain and all three spares disappear together.",
          ) +
          rpCard(
            "what",
            "Multi-AZ (Availability Zone) vs shared fate",
            "An <b>AZ (Availability Zone)</b> is a physically separate data center building with its own power, cooling, and network. Putting copies in different AZs limits the <b>blast radius</b> of a power cut — but a bad config pushed to all copies at once still gives them <b>shared fate</b>.",
          ) +
          rpCard(
            "why",
            "Test both switches in the sim",
            "Each copy sits at 30% busy so one survivor can handle 90%. Flip <b>Zone 1 outage</b> (AZ 2 saves you), then flip <b>Bad config push</b> (all 3 die together).",
          ),
      ],
      sim: SHARED_SIM,
      note: {
        type: "tip",
        title: "THE RULE",
        text: "Spread copies across separate failure domains (rack, AZ — Availability Zone, provider) to shrink the blast radius, and roll out config or code changes one canary at a time.",
      },
      learned: 5,
    },
    {
      short: "Worth it?",
      tag: "TECHNIQUE",
      title: "How much redundancy is worth paying for?",
      show: [],
      metrics: {},
      text: [
        rpPill("TRADE-OFF · COST VS DOWNTIME", "warn") +
          rpFlow("Downtime cost > Extra servers?", "Yes → add redundancy", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Buying a backup generator. A hospital needs one immediately because a 5-minute blackout costs lives; a backyard shed does not.",
          ) +
          rpCard(
            "what",
            "Redundancy is never free",
            "Every extra layer adds cloud bills, operational work, and brand-new bugs (split-brain, replication lag, broken failover scripts). Match your <b>RTO (Recovery Time Objective)</b> and <b>RPO (Recovery Point Objective)</b> to what downtime actually costs the business.",
          ) +
          rpCard(
            "why",
            "Tap each scenario",
            "Decide in your head first whether you need backups, a retry, multi-<b>AZ (Availability Zone)</b>, or full multi-region before checking the verdict.",
          ),
      ],
      board: {
        mode: "pick",
        prompt: "How much redundancy for this one?",
        start: "admin",
        options: [
          {
            id: "admin",
            label: "Internal admin tool",
            rows: [
              ["Pick", "One copy plus backups", "good"],
              ["Why", "A few staff waiting an hour is cheap. Paying for HA (High Availability) failover costs more than the outage."],
              ["Catch", "Test backup restores so you know your real RTO (Recovery Time Objective)", "warn"],
            ],
            verdict: "When downtime is cheap, spend nothing on live failover.",
          },
          {
            id: "checkout",
            label: "Checkout database",
            rows: [
              ["Pick", "Multi-AZ replica with automatic promotion", "good"],
              ["Why", "Every minute down loses real orders — far more than a second DB (Database) machine costs."],
              ["Catch", "Async failover can lose the last few writes (RPO — Recovery Point Objective); rehearse it", "warn"],
            ],
            verdict: "Cost of downtime is high and the fix is standard, so pay for it.",
          },
          {
            id: "dns",
            label: "Marketing site DNS (Domain Name System)",
            rows: [
              ["Pick", "Add a second DNS provider", "good"],
              ["Why", "One lookup failure takes the whole site off the internet, and a second DNS (Domain Name System) provider is cheap."],
              ["Catch", "Keep DNS records synced automatically between both providers", "warn"],
            ],
            verdict: "Cheap fix for a total outage: worth it.",
          },
          {
            id: "batch",
            label: "Nightly batch job",
            rows: [
              ["Pick", "No redundancy: retry the job", "good"],
              ["Why", "Nobody is waiting live. If the job crashes at 2 AM, automatically run it again."],
              ["Catch", "Make the job safe to run twice without duplicate work (idempotent)", "warn"],
            ],
            verdict: "Retries beat live redundancy when nobody is waiting.",
          },
          {
            id: "region",
            label: "Payments API (Application Programming Interface), cross-region",
            rows: [
              ["Pick", "Only if the downtime cost is stated", "warn"],
              ["Why", "A second region is the priciest layer: cross-region data sync, global traffic routing, and double the testing."],
              ["Catch", "Without a business number for lost revenue, multi-AZ (Availability Zone) is usually enough", "bad"],
            ],
            verdict: "Multi-region is a business decision: justify it with the real cost of an outage.",
          },
        ],
      },
      learned: 6,
    },
    {
      short: "Walkthrough",
      tag: "SOLUTION",
      title: "Interview: make this app highly available",
      show: ["users", "dns", "lb", "app1", "db"],
      state: { dns: "ok", lb: "ok", app1: "ok", db: "ok" },
      flows: [...FLOW9],
      focus: [
        {
          id: "m1",
          label: "1 · App copy",
          title: "Move 1: Add a second stateless app copy",
          view: {
            captions: { app1: "2 copies" },
            badges: { lb: SPOF },
            flows: [...FLOW9],
            metrics: { spofs: ["4", "warn"], survive: ["Only apps", "warn"], boxes: ["4"] },
          },
          html: true,
          text:
            rpPill("MOVE 1 · CHEAPEST WIN", "ok") +
            rpFlow("1 App → 2 active-active Apps", "LB is now the top SPOF", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "Opening a second register first — it is the fastest, cheapest way to keep the line moving if one cashier leaves.",
            ) +
            rpCard(
              "what",
              "Why start with the app tier?",
              "App servers are stateless, so adding a second copy takes minutes. That removes the app <b>SPOF (Single Point of Failure)</b>, leaving the <b>LB (Load Balancer)</b>, <b>DB (Database)</b>, <b>AZ (Availability Zone)</b>, and <b>DNS (Domain Name System)</b> still single.",
            ),
        },
        {
          id: "m2",
          label: "2 · Pair the LB",
          title: "Move 2: Pair the Load Balancer",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers" },
            badges: { lb: { text: "Paired", tone: "good", icon: "heart" }, db: SPOF },
            flows: [...FLOW9],
            metrics: { spofs: ["3", "warn"], survive: ["Not yet", "warn"], boxes: ["5"] },
          },
          html: true,
          text:
            rpPill("MOVE 2 · FRONT DOOR SECURED", "ok") +
            rpFlow("Paired LB (VIP / managed)", "DB is now the main SPOF", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "Adding a second main entrance before renovating the vault — every visitor passes through the front door first.",
            ) +
            rpCard(
              "what",
              "How to remove the LB (Load Balancer) SPOF",
              "Run two <b>LB (Load Balancer)</b> instances sharing a floating <b>VIP (Virtual IP)</b> (active-passive) or use a cloud-managed active-active balancer. Now the front door survives any single crash.",
            ),
        },
        {
          id: "m3",
          label: "3 · DB replica",
          title: "Move 3: Add a DB replica with automatic promotion",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica" },
            badges: { db: { text: "Promotes on failure", tone: "good", icon: "heart" } },
            flows: [...FLOW9],
            metrics: { spofs: ["2", "warn"], survive: ["Mostly", "warn"], boxes: ["6"] },
          },
          html: true,
          text:
            rpPill("MOVE 3 · HARDEST LAYER", "ok") +
            rpFlow("Primary DB → Standby replica", "Auto-promotes on crash", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Keeping a live shadow ledger written in real time so if the main bookkeeper collapses, the backup steps in without starting from scratch.",
            ) +
            rpCard(
              "what",
              "Protecting stateful data",
              "Add an active-passive <b>DB (Database)</b> replica with automatic failover. Call out the trade-off: sync replication protects <b>RPO (Recovery Point Objective)</b> (zero lost writes) at higher latency; async is faster but risks losing the last few writes.",
            ),
        },
        {
          id: "m4",
          label: "4 · Second zone",
          title: "Move 4: Spread every pair across two AZs",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica" },
            badges: { app1: { text: "Zone A + Zone B", tone: "good", icon: "layers" } },
            flows: [...FLOW9],
            metrics: { spofs: ["1", "warn"], survive: ["Zone loss too", "good"], boxes: ["6"] },
          },
          html: true,
          text:
            rpPill("MOVE 4 · MULTI-AZ DEPLOYMENT", "ok") +
            rpFlow("AZ A + AZ B (independent power)", "Survives a building outage", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Putting your two backup generators in two different buildings on separate power grids so one blown transformer cannot knock out both.",
            ) +
            rpCard(
              "what",
              "Breaking hardware shared fate",
              "Place one <b>LB (Load Balancer)</b>, one app copy, and the primary <b>DB (Database)</b> in <b>AZ (Availability Zone)</b> A, and their counterparts in AZ B. One data-center outage now has a contained <b>blast radius</b>.",
            ),
        },
        {
          id: "m5",
          label: "5 · Second DNS",
          title: "Move 5: Second DNS provider + name what is still at risk",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica", dns: "2 providers" },
            badges: { dns: { text: "Redundant", tone: "good", icon: "heart" } },
            flows: [...FLOW9],
            metrics: { spofs: ["0 listed", "good"], survive: ["Yes, mostly", "good"], boxes: ["6+"] },
          },
          html: true,
          text:
            rpPill("MOVE 5 · HONEST FINISH", "ok") +
            rpFlow("5 layers redundant", "Name remaining shared risks", "warn") +
            rpCard(
              "good",
              "All 5 listed layers are now redundant",
              "Adding a second <b>DNS (Domain Name System)</b> provider removes the last single-copy box on our diagram.",
            ) +
            rpCard(
              "bad",
              "Still at risk (say this out loud!)",
              "Never claim zero failure risk. <b>Still at risk</b>: a bad <b>config</b> push to all servers at once, a whole-<b>region</b> outage, expired certificates, and <b>human</b> error.",
            ),
        },
      ],
      metrics: { spofs: ["5", "bad"], survive: ["No", "bad"], boxes: ["3"] },
      text: [
        rpPill("INTERVIEW WALKTHROUGH · 5 MOVES", "ok") +
          rpFlow("Cheapest & biggest risk first", "5 moves → HA architecture", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Upgrading home security step by step: lock the doors first, install alarms next, and finish by admitting what still needs insurance.",
          ) +
          rpCard(
            "what",
            "Walk through the 5 moves in order",
            "The interviewer hands you one app and one <b>DB (Database)</b> and asks for <b>HA (High Availability)</b>. Tap moves 1 to 5 to remove each <b>SPOF (Single Point of Failure)</b> in priority order.",
          ) +
          rpCard(
            "why",
            "What separates a great answer",
            "After move 5, explicitly name what is <b>still shared</b> (config pushes, whole region, human error) — that honesty shows real production judgment.",
          ),
      ],
      note: {
        type: "tip",
        title: "END WITH WHAT IS LEFT",
        text: "Never claim 'zero SPOFs (Single Points of Failure)'. Always finish by naming what is still shared: config rollouts, a whole region, and human operators.",
      },
      changed: ["Each tap adds one move; the counts below the diagram update"],
      learned: 6,
    },
    {
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      show: [],
      metrics: {},
      text: [
        rpPill("INTERVIEW SCRIPT · 4 SENTENCES", "ok") +
          rpFlow("Find → Order → Spread → Size & test", "Complete HA answer", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A 30-second elevator pitch: four crisp sentences that prove you have a repeatable checklist instead of random guesses.",
          ) +
          rpCard(
            "what",
            "How to practice with these cards",
            "Say your answer out loud before tapping each card to flip it. Then flip the two bonus cards to see what senior candidates mention next.",
          ) +
          rpCard(
            "good",
            "Key terms to drop naturally",
            "<b>SPOF (Single Point of Failure)</b>, <b>N+1</b> headroom, <b>active-active</b> vs <b>active-passive</b>, multi-<b>AZ (Availability Zone)</b> <b>blast radius</b>, and rehearsed failover for low <b>MTTR (Mean Time To Recovery)</b>.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "s1",
            text: "1. Find them",
            sub: "layer by layer",
            back: "I walk every layer from user to data and mark single copies: DNS (Domain Name System), LB (Load Balancer), app, cache, DB (Database), AZ (Availability Zone), plus config, certificates, and people.",
          },
          {
            id: "s2",
            text: "2. Fix in order",
            sub: "risk and cost",
            back: "I remove SPOFs (Single Points of Failure) cheapest and riskiest first: second app copy, paired LB (Load Balancer), DB (Database) replica with auto-promotion, second AZ (Availability Zone), and second DNS provider.",
          },
          {
            id: "s3",
            text: "3. Spread them",
            sub: "failure domains",
            back: "I place copies in separate AZs (Availability Zones) and providers to shrink the blast radius, and roll out config changes in stages so shared fate cannot kill every copy at once.",
          },
          {
            id: "s4",
            text: "4. Size and weigh",
            sub: "N+1 and cost",
            back: "I size for N+1 spare capacity so survivors handle peak load, justify higher tiers (like multi-region) using real downtime cost, and rehearse failover to verify RTO (Recovery Time Objective) and RPO (Recovery Point Objective).",
          },
          {
            id: "n1",
            text: "Mention next: backups",
            sub: "not the same thing",
            back: "Redundancy (HA — High Availability) keeps serving during a hardware crash. Backups restore data after accidental deletion or corruption. You need both.",
          },
          {
            id: "n2",
            text: "Mention next: dependencies",
            sub: "not yours",
            back: "A third-party API (Application Programming Interface) or payment gateway is a SPOF (Single Point of Failure) of your product too. Add timeouts, fallbacks, or a secondary provider.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "One copy + no auto-backup = SPOF (Single Point of Failure) · walk layers · N+1 · active-active vs active-passive · multi-AZ blast radius · cost vs downtime · test failover.",
      },
      learned: 6,
    },
  ],
};
