import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Monolith vs Microservices (CMP004).
 * Follows the approved Proxies & API Gateway gold-standard format:
 *   1 Three shapes        · Side-by-side Monolith / Modular Monolith / Microservices (promoteMoment + analogies)
 *   2 One DB vs 3 DBs     · Live PrepFlow (autoPlay: true, promoteFocus, View full flow modal)
 *   3 Strangler migration · 6-step animated traffic-split migration (data moves LAST!)
 *   4 Split cost          · PrepFlow + Try It chaos simulator (rules: monolith, Slow down Inventory)
 *   5 Choose              · Unified white comic PrepCompare (promoted: true)
 *   6 Interview answer    · Reusable InterviewAnswerScene (whiteboard sketch, 30s pitch, follow-ups, say/avoid)
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const exchanges = {
  inproc: {
    name: "Monolith: function call",
    caller: "Orders module",
    service: "Inventory module",
    messages: [
      { direction: "send", label: "reserve(sku 42, qty 2) · same process" },
      { direction: "receive", label: "Reserved · same transaction as the order row" },
    ],
    takeaway: "Microseconds, no network to fail, and one database transaction covers both the order and stock.",
  },
  net: {
    name: "Microservices: network call",
    caller: "Orders service",
    service: "Inventory service",
    messages: [
      { direction: "send", label: "POST /reservations · timeout 500 ms" },
      { direction: "receive", label: "201 Created · or a timeout, 503, or lost reply" },
    ],
    takeaway: "Milliseconds, plus network failures. Order and stock commit in two separate databases—no shared transaction.",
  },
  capability: {
    name: "Capability boundary",
    caller: "Orders service",
    service: "Payments service",
    messages: [
      { direction: "send", label: "Charge order 42 · one call" },
      { direction: "receive", label: "Charged · Payments writes its own DB" },
    ],
    takeaway: "One clean call per business job. Payments owns its own database and deploys without asking Orders.",
  },
  chatty: {
    name: "Distributed monolith trap",
    caller: "Orders service",
    service: "5 tiny services",
    messages: [
      { direction: "send", label: "getPrice, getTax, getDiscount, getStock, getShipping" },
      { direction: "receive", label: "5 replies · waits for slowest; breaks if any fails" },
    ],
    takeaway: "Every extra network hop multiplies latency and failures. If all 5 deploy together, it is just a slow monolith!",
  },
} satisfies Record<string, ExchangeDiagram>;

export const monolithToMicroservicesLesson: Lesson = {
  slug: "monolith-to-microservices",
  title: "Monolith vs Microservices",
  subtitle: "One app or many small services — how to spot clean boundaries, avoid network traps, and migrate safely.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "client", label: "Checkout", sub: "shoppers", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "mono", label: "Monolith", sub: "all modules", shape: "hex", color: "server", icon: "server", u: 8, v: 4, size: 1.05 },
    { id: "mdb", label: "Shared DB", sub: "1 ACID tx", shape: "cyl", color: "db", icon: "db", u: 16, v: 4, size: 1.0 },
    { id: "orders", label: "Orders svc", shape: "hex", color: "lb", icon: "server", u: 8, v: 1.5, size: 1.0 },
    { id: "inv", label: "Inventory svc", shape: "hex", color: "server", icon: "server", u: 8, v: 9, size: 1.0 },
    { id: "odb", label: "Orders DB", shape: "cyl", color: "db", icon: "db", u: 15.5, v: 1.5, size: 0.95 },
    { id: "idb", label: "Stock DB", shape: "cyl", color: "db", icon: "db", u: 15.5, v: 9, size: 0.95 },
  ],
  links: [
    { a: "client", b: "mono" },
    { a: "mono", b: "mdb" },
    { a: "client", b: "orders" },
    { a: "orders", b: "inv", dash: true },
    { a: "orders", b: "odb" },
    { a: "inv", b: "idb" },
  ],
  metricsSpec: [
    { id: "lat", label: "Checkout latency", icon: "timer" },
    { id: "err", label: "Error rate", icon: "alert" },
    { id: "hops", label: "Network calls", icon: "activity" },
  ],
  config: {
    rules: "monolith",
    controls: [
      {
        id: "arch",
        kind: "choice",
        label: "Architecture",
        help: "Compare one in-process app against two services calling over the network.",
        options: [
          { value: "mono", label: "Monolith" },
          { value: "micro", label: "Microservices" },
        ],
      },
      {
        id: "timeout",
        kind: "choice",
        label: "Timeout & fallback",
        help: "Cut off slow network calls after 500 ms instead of hanging forever.",
        options: [
          { value: "none", label: "No timeout" },
          { value: "fb", label: "500 ms + fallback" },
        ],
      },
      {
        id: "slow",
        kind: "event",
        label: "Slow down Inventory",
        help: "Simulate Inventory getting slow and watch how latency and errors react.",
        icon: "warn",
      },
    ],
  },
  learn: [
    "Tell a monolith, modular monolith, and microservices apart cleanly",
    "Explain why microservices trade speed and shared transactions for independent teams",
    "Migrate safely with the Strangler Fig pattern — moving the database LAST",
    "Spot a distributed monolith and prevent slow-service cascades with timeouts",
    "Defend staying on a monolith (or modular monolith) when teams are small",
  ],
  steps: [
    base({
      short: "Three shapes",
      tag: "PROBLEM",
      title: "Three ways to structure your app",
      scene: {
        kind: "monolith-shapes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Architecture shapes",
        moments: [
          {
            label: "Monolith",
            html: true,
            text:
              rpPill("Best for starting out", "ok") +
              rpFlow("1 codebase", "1 deploy · 1 database") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single food truck</b>. One kitchen, one fridge, and one chef passes food instantly—super simple until 20 chefs try to squeeze inside.",
              ) +
              rpCard(
                "what",
                "What it is",
                "All features (<b>Users</b>, <b>Orders</b>, <b>Payments</b>) live inside one running program (<i>one deployable</i>) and share one database.",
              ) +
              rpCard(
                "why",
                "Why it is great early on",
                "Calling another feature is just a tiny <b>function call</b> (microseconds, never drops on Wi-Fi). One database <b>transaction</b> safely updates the order and stock together.",
              ) +
              rpCard(
                "bad",
                "When it starts to hurt",
                "Every tiny fix requires re-deploying the whole app, and one slow feature can scale up the entire server bill.",
              ),
          },
          {
            label: "Modular Monolith",
            html: true,
            text:
              rpPill("Sweet spot for most teams", "ok") +
              rpFlow("Clean room walls", "Still 1 fast deploy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A neat <b>restaurant kitchen with taped stations</b> (prep, grill, pastry) inside one building. Everyone stays organized, without building separate buildings.",
              ) +
              rpCard(
                "what",
                "What it is",
                "Still <b>one app and one deploy</b>, but code is divided into strict rooms (modules). Orders can only talk to Payments through a clean public interface—never by peeking inside Payments' tables.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this answer",
                "You get clean boundaries and happy teams with <b>zero network latency</b>. If one room ever explodes with traffic later, lifting it out into its own service is easy!",
              ) +
              rpCard("good", "Real example", "Shopify famously runs one of the world's largest modular monoliths."),
          },
          {
            label: "Microservices",
            html: true,
            text:
              rpPill("For large orgs & scale", "warn") +
              rpFlow("3 services", "Own deploy · Own DB · Network") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>food court</b>. Separate stalls, own fridges, own staff, and independent hours—but if one stall needs sauce from another, someone has to walk across the room.",
              ) +
              rpCard(
                "what",
                "What it is",
                "Users, Orders, and Payments run as <b>separate programs</b>, each with its <b>own private database</b>. They talk over the network (HTTP, gRPC, or events).",
              ) +
              rpCard(
                "why",
                "What you gain",
                "Payments can scale to 10× servers during a sale without scaling Reviews, and each team ships code independently at its own speed.",
              ) +
              rpCard(
                "bad",
                "What you pay",
                "Network calls can fail or hang, there is no single database transaction across services, and you need monitoring, discovery, and retries.",
              ),
          },
        ],
      },
      text: ["Pick a shape to see how the code, deploys, and databases change."],
      learned: 1,
    }),
    base({
      short: "1 DB vs 3 DBs",
      tag: "TECHNIQUE",
      title: "In-process calls vs network calls",
      show: ["client", "mono", "mdb"],
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Data & calls",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Checkout Flow: Inside a Monolith vs Across Microservices",
        subtitle: "Follow one customer clicking 'Place Order' to see what actually changes when you split the app.",
        chain: ["Shopper", "Orders", "Inventory", "Database", "Shopper"],
        items: [
          {
            badge: "Start · Shopper",
            label: "Customer clicks 'Place Order'",
            detail: "Your app asks the backend to save Order #42 and subtract 2 items from stock at the same time.",
            tone: "info",
          },
          {
            badge: "Monolith",
            label: "1 function call + 1 ACID transaction",
            detail: "Orders calls Inventory directly in memory (~25 ms total). Both the order row and stock deduction commit together in ONE database—either both succeed or neither does.",
            tone: "ok",
          },
          {
            badge: "Split",
            label: "HTTP / gRPC call over the network",
            detail: "In microservices, Orders sends a network message to Inventory (~90 ms). Networks can drop, stall, or time out—so Orders now needs a timeout and retry rule.",
            tone: "warn",
          },
          {
            badge: "Two DBs",
            label: "No single shared database transaction",
            detail: "Orders writes Orders DB and Inventory writes Stock DB separately. If Stock fails halfway, you need a compensating undo step (a pattern called a Saga).",
            tone: "bad",
          },
          {
            badge: "Finish · Shopper",
            label: "Customer gets confirmation (or clean fallback)",
            detail: "Good microservice design handles partial failures gracefully so a slow Inventory service never freezes the whole checkout screen.",
            tone: "ok",
          },
        ],
      },
      flows: [
        { from: "client", to: "mono", kind: "request", count: 2, speed: 0.45, label: "in-process" },
        { from: "mono", to: "mdb", kind: "request", count: 2, speed: 0.45, label: "1 ACID tx" },
      ],
      state: { mono: "ok", mdb: "ok" },
      text: ["Watch how traffic and database ownership change when you split one app into separate services."],
      learned: 2,
      focus: [
        {
          id: "mono",
          label: "1 · Monolith (1 DB)",
          title: "Inside One Process (1 Shared DB)",
          html: true,
          view: {
            show: ["client", "mono", "mdb"],
            flows: [
              { from: "client", to: "mono", kind: "request", count: 2, speed: 0.45, label: "in-process" },
              { from: "mono", to: "mdb", kind: "request", count: 2, speed: 0.45, label: "1 ACID tx" },
            ],
            badges: { mono: { text: "function call", tone: "good" } },
            state: { mono: "ok", mdb: "ok" },
          },
          text:
            rpPill("Fast & transactional", "ok") +
            rpFlow("Orders", "reserve() in memory → 1 DB", "ok") +
            rpCard(
              "good",
              "What happens",
              "Orders calls Inventory like calling another function in the same file. Both save inside <b>1 ACID transaction</b> (an all-or-nothing database save).",
            ) +
            rpCard(
              "why",
              "Why it matters",
              "Zero chance of saving an order without deducting stock—and virtually zero network delay or partial outage.",
            ) +
            rpCard("tip", "Main downside", "Teams share one release train and scale the entire app together."),
        },
        {
          id: "micro",
          label: "2 · Microservices (2 DBs)",
          title: "Split Services (Database per Service)",
          html: true,
          view: {
            show: ["client", "orders", "inv", "odb", "idb"],
            flows: [
              { from: "client", to: "orders", kind: "request", count: 2, speed: 0.45 },
              { from: "orders", to: "inv", kind: "lookup", count: 2, speed: 0.4, label: "network call" },
              { from: "orders", to: "odb", kind: "request", count: 1, speed: 0.45 },
              { from: "inv", to: "idb", kind: "request", count: 1, speed: 0.45 },
            ],
            badges: {
              orders: { text: "own DB + deploy", tone: "good" },
              inv: { text: "separate DB", tone: "warn" },
            },
            state: { orders: "ok", inv: "ok", odb: "ok", idb: "ok" },
          },
          text:
            rpPill("Independent · Harder data", "warn") +
            rpFlow("Orders svc", "HTTP / gRPC → Inventory svc", "warn") +
            rpCard(
              "what",
              "What happens",
              "Each service owns its <b>own private database</b>. Orders can no longer run one SQL query joining the stock table—it must call Inventory's API over the network.",
            ) +
            rpCard(
              "why",
              "Why keep DBs separate?",
              "If both services share one database, changing one column can secretly break the other team—you lose independent deploys!",
            ) +
            rpCard("tip", "New problem to solve", "If Inventory fails after Orders saved, use a <b>Saga</b> (step-by-step undo) or events to stay consistent."),
        },
      ],
    }),
    base({
      short: "Strangler migration",
      tag: "TECHNIQUE",
      title: "How to migrate safely without a rewrite",
      scene: {
        kind: "monolith-strangler",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Strangler Fig pattern",
        moments: [
          {
            label: "1 · Enforce Clean Walls First",
            html: true,
            text:
              rpPill("Step 1 of 6 · Safe", "ok") +
              rpFlow("Tangled app", "Clean Reviews module", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Building a <b>brand-new bridge right beside an old bridge</b>—cars keep crossing safely while the new one goes up.",
              ) +
              rpCard(
                "what",
                "What happens",
                "Start inside the monolith! Put clean walls around one low-risk feature (like <b>Reviews</b>) so other code only calls it through a tiny interface.",
              ) +
              rpCard("why", "Why never do a big-bang rewrite?", "Freezing features for 12 months to rewrite everything usually fails or introduces huge bugs all at once."),
          },
          {
            label: "2 · Put a Router in Front",
            html: true,
            text:
              rpPill("Step 2 of 6 · Safe", "ok") +
              rpFlow("Shoppers", "Router → 100% Monolith") +
              rpCard(
                "what",
                "What happens",
                "Add a tiny traffic <b>router / reverse proxy</b> in front. Right now, 100% of shoppers still go to the monolith—nothing visibly changes.",
              ) +
              rpCard(
                "why",
                "Why this unlocks safety",
                "The router becomes your <b>instant undo switch</b>. If anything breaks later, flip the dial back to 100% monolith in seconds.",
              ),
          },
          {
            label: "3 · Deploy Empty Reviews Service",
            html: true,
            text:
              rpPill("Step 3 of 6 · Standby", "ok") +
              rpFlow("New Reviews svc", "0% live traffic yet") +
              rpCard(
                "what",
                "What happens",
                "Build and deploy the new <b>Reviews service</b> beside the monolith. Temporarily, it reads the shared DB so you only change <b>one risky thing at a time</b>.",
              ) +
              rpCard("why", "One risk at a time", "Test the new code with zero real users first, then shift traffic slowly."),
          },
          {
            label: "4 · Shift 5% Traffic (Canary)",
            html: true,
            text:
              rpPill("Step 4 of 6 · Reversible", "warn") +
              rpFlow("Router", "95% old · 5% new Reviews", "warn") +
              rpCard(
                "what",
                "What happens",
                "Send just <b>5%</b> of <code>/reviews/*</code> requests to the new service and watch errors and speed (<i>canary rollout</i>). Good? Raise to 25% → 50% → 100%.",
              ) +
              rpCard("tip", "Rollback trigger", "If errors or latency spike above the old baseline, immediately flip back to 0% new!"),
          },
          {
            label: "5 · Move the Database LAST",
            html: true,
            text:
              rpPill("Step 5 of 6 · Highest care", "warn") +
              rpFlow("Dual-write & verify", "Own Reviews DB", "warn") +
              rpCard(
                "what",
                "What happens",
                "Copy historical reviews to a new <b>Reviews DB</b>. During sync, write updates to both DBs (<i>dual-write</i>), compare row counts to verify zero drift, then switch reads over.",
              ) +
              rpCard("bad", "Why data moves last", "Rolling back bad code takes seconds; rolling back lost or mismatched database rows is painfully hard."),
          },
          {
            label: "6 · Retire Old Module",
            html: true,
            text:
              rpPill("Step 6 of 6 · Complete", "ok") +
              rpFlow("100% New svc", "Old code deleted", "ok") +
              rpCard(
                "good",
                "Clean finish",
                "After a stable soak period, delete the old Reviews module and drop its old tables from the monolith DB.",
              ) +
              rpCard("tip", "What next?", "Only repeat for the next feature that actually hurts—many teams stop after extracting 2–3 hot services!"),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Strangler Fig Migration (Safe, Reversible Order)",
        subtitle: "Move one capability at a time—never pause the business for a big-bang rewrite.",
        chain: ["Shoppers", "Router", "Canary 5%", "100% New svc", "Move DB Last", "Delete Old"],
        items: [
          { badge: "Step 1", label: "Clean boundaries inside monolith", detail: "Pick one low-risk feature (Reviews) and isolate its code behind a clear interface.", tone: "info" },
          { badge: "Step 2", label: "Add a router in front", detail: "All traffic still goes to the monolith—now you have an instant undo switch.", tone: "info" },
          { badge: "Step 3", label: "Build new service alongside", detail: "Deploy Reviews service at 0% traffic while still reading the old DB temporarily.", tone: "info" },
          { badge: "Step 4", label: "Shift 5% → 50% → 100% traffic", detail: "Canary rollout: compare errors and latency. Anything worse? Flip right back to the monolith.", tone: "warn" },
          { badge: "Step 5", label: "Move the database LAST", detail: "Backfill data, dual-write, verify zero mismatch, switch over, and only then cut the old DB link.", tone: "warn" },
          { badge: "Step 6", label: "Delete the old code", detail: "After running stably, retire the old Reviews module from the monolith.", tone: "ok" },
        ],
      },
      text: ["Step through the 6 safe stages to pull Reviews out of a running monolith."],
      learned: 3,
    }),
    base({
      short: "Split cost",
      tag: "TECHNIQUE",
      title: "Feel the network cost & cascade",
      show: ["client", "mono", "mdb"],
      flows: [
        { from: "client", to: "mono", kind: "request", count: 2, speed: 0.45, label: "in-process" },
        { from: "mono", to: "mdb", kind: "request", count: 2, speed: 0.45, label: "1 ACID tx" },
      ],
      state: { mono: "ok", mdb: "ok" },
      badges: { mono: { text: "function call · 25 ms", tone: "good" } },
      config: {
        set: { arch: "mono", timeout: "none" },
        try: {
          control: "slow",
          text: "Slow down Inventory in Monolith first, then switch to Microservices with No timeout vs 500 ms + fallback!",
        },
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Why Slow Services Cause Cascades After Splitting",
        subtitle: "The exact same bug behaves completely differently in memory vs over a network.",
        chain: ["Slow Code", "Network Wait", "Threads Fill Up", "Cascade 40% Err", "Timeout + Fallback"],
        items: [
          { badge: "Monolith", label: "Slow code stays small (60 ms, 0% errors)", detail: "No network cable means no dropped packets or hanging sockets—users wait slightly longer, nothing crashes.", tone: "ok" },
          { badge: "Split · OK", label: "Normal network hop (~90 ms)", detail: "Even when healthy, adding one HTTP hop makes checkout noticeably slower than an in-memory function call.", tone: "info" },
          { badge: "Cascade", label: "No timeout = 40% checkout errors!", detail: "Orders threads wait endlessly for hanging Inventory calls. Eventually Orders runs out of workers and crashes for everyone.", tone: "bad" },
          { badge: "Fix", label: "500 ms timeout + fallback", detail: "Stop waiting after 500 ms and return a safe fallback (e.g. 'allow checkout, re-verify async'). Errors plunge from 40% → 10%.", tone: "warn" },
        ],
      },
      text: [
        "All numbers are <b>illustrative</b>. Compare the exact same Inventory slowdown before and after splitting:",
        "<b>1 · Monolith + slow Inventory:</b> ~60 ms, <b>0% errors</b> (no network to fail).",
        "<b>2 · Microservices + no timeout:</b> hanging calls pile up—latency spikes to <b>3,500 ms</b> and <b>40% error out</b> (a <i>cascade</i>).",
        "<b>3 · Fix (500 ms + fallback):</b> stop waiting early so checkout recovers to <b>520 ms</b> and <b>10% errors</b>.",
      ],
      learned: 4,
      metrics: { lat: ["25 ms", "good"], err: ["0%", "good"], hops: ["0 (in-process)", "good"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Monolith, modular monolith or microservices?",
      promoteCompare: true,
      sectionLabel: "Pick the right shape",
      compare: {
        subject: "Your team",
        question: "Which architecture actually fits your situation?",
        cases: [
          {
            title: "5-person startup building v1",
            signal: "Small team, requirements change weekly",
            bestFit: "Monolith",
            situation: "You are still finding out what customers want and ship fast with five engineers.",
            rationale: "One codebase, one log, and one ACID database transaction let a tiny team move 3× faster without wasting time on network plumbing.",
            reconsider: "When boundaries stabilize and teams step on each other's code, add module walls first.",
            exchange: exchanges.inproc,
          },
          {
            title: "40 engineers, clear domains",
            signal: "Frequent merge conflicts, same traffic profile",
            bestFit: "Modular monolith",
            situation: "Teams bump into each other in one repo, yet no single feature needs 10× extra servers today.",
            rationale: "Enforced internal module walls give clean ownership with zero network failures or distributed transaction headaches.",
            reconsider: "When one module (like Payments or Search) needs its own scaling or daily deploys, extract just that module.",
            exchange: exchanges.inproc,
          },
          {
            title: "Payments spikes 10× & needs isolation",
            signal: "Different scale + separate release cadence",
            bestFit: "Extract 1 service",
            situation: "The Payments team needs strict security isolation, faster deploys, and independent scaling during big sales.",
            rationale: "Extract Payments behind a router using the Strangler Fig pattern, giving it its own database and autoscaling rules.",
            reconsider: "If Payments and Orders start needing constant back-and-forth sync calls, re-check where you drew the wall.",
            exchange: exchanges.capability,
          },
          {
            title: "5 tiny services deployed together",
            signal: "Shared DB & lockstep releases",
            bestFit: "Merge them back!",
            situation: "Pricing, Tax, Discount, Shipping, and Stock are 5 separate services—but one checkout calls all 5 and they always deploy together.",
            rationale: "This is the classic <b>distributed monolith</b> anti-pattern: you paid every microservice cost (latency, outages) with zero independence.",
            reconsider: "Merge tightly coupled services back into one cohesive service until real team or scaling pressure appears.",
            exchange: exchanges.chatty,
          },
        ],
      },
      text: ["Pick the simplest shape that solves today's real pain."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Follow-up 1: Start monolith?",
            text: "Yes—start with a modular monolith so you move fast with ACID transactions and zero network cost. Only split when team size, independent deploys, or uneven scaling truly justify it.",
          },
          {
            label: "Follow-up 2: Safe migration",
            text: "Use the Strangler Fig pattern: put a router in front, extract one capability behind it, canary shift 5% -> 100% traffic, and move the database LAST with dual-writes and verification.",
          },
          {
            label: "Follow-up 3: Distributed monolith",
            text: "That happens when teams split code into many services that still share a database or must deploy together—giving you all the network failures with none of the agility.",
          },
          {
            label: "Follow-up 4: Shared transactions",
            text: "With a database per service, you lose single ACID transactions. Use the Saga pattern (ordered steps with compensating undo actions) or async events to keep data eventually consistent.",
          },
        ],
        answer: {
          sketchTitle: "Sketch this evolution (start clean, extract only what hurts)",
          sketch: [
            { label: "Shoppers", sub: "web · mobile", tone: "client" },
            { label: "Router", sub: "strangler facade", tone: "edge" },
            { label: "Modular Monolith", sub: "most features", tone: "gw" },
            { label: "Payments svc", sub: "extracted hot path", tone: "svc" },
            { label: "Own DBs", sub: "+ async events", tone: "data" },
          ],
          pitch:
            "I always start with a modular monolith—one deployable with strict internal boundaries—because it gives fast in-process calls and single ACID database transactions without network overhead. I only extract a microservice when one area genuinely needs independent scaling, security isolation, or its own team release speed. When splitting, I use the Strangler Fig pattern behind a router, canary-shift traffic slowly, move the database last, and handle cross-service transactions with Sagas or events.",
          keywords: ["modular monolith first", "database per service", "Strangler Fig", "move DB last", "distributed monolith", "Saga / events"],
          followUps: [
            {
              tag: "Judgment",
              q: "Should a brand-new startup start with microservices?",
              a: "No. Start with a modular monolith. Early requirements shift weekly—in-process calls and one shared DB let a small team iterate fast without paying for service discovery, retries, and distributed debugging.",
            },
            {
              tag: "Migration",
              q: "How would you split a live monolith without downtime?",
              a: "Strangler Fig pattern: add a router in front, extract one low-risk module alongside it, shift 5% -> 100% traffic via canary monitoring, and migrate its database LAST using backfill + dual-writes before deleting old code.",
            },
            {
              tag: "Anti-pattern",
              q: "What is a distributed monolith?",
              a: "Services deployed separately that still share one database or must always deploy together in lockstep. You suffer every distributed downside (latency, cascades, ops burden) with zero independent speed.",
            },
            {
              tag: "Data",
              q: "How do you keep Orders and Payments consistent without 1 shared DB?",
              a: "Replace single-DB ACID transactions with the Saga pattern (e.g. Reserve Stock -> Charge Card -> Confirm; if Card fails, Release Stock) or publish durable events using the Outbox pattern.",
            },
          ],
          sayThis: [
            "Recommend a modular monolith by default and name the exact trigger to split.",
            "Always emphasize 'database per service' and 'move the database last'.",
            "Mention network failure trade-offs: timeouts, fallbacks, retries, and Sagas.",
          ],
          avoidThis: [
            "Defaulting to 15 microservices for a small team or brand-new MVP.",
            "Suggesting a 6-month 'big-bang rewrite' instead of incremental Strangler Fig.",
            "Splitting app services while keeping every service querying the same shared DB tables.",
          ],
        },
      },
      text: ["Open with 'modular monolith first', then show exactly how and when to extract safely."],
      learned: 5,
    }),
  ],
};
