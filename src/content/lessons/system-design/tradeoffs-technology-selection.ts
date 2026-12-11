import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Trade-offs & Technology Selection (FND021). The candidate leaves able to name the core trade-off axes, show that one
 * decision moves several qualities, run a selection framework, justify with requirements, evolve at measured triggers
 * and say the decision in one breath (choice, reason, cost, revisit).
 * Engines per step: 1 Board columns · 2 PrepSim live · 3 PrepSim trace · 4 Board sort · 5 diagram + focus · 6 Board pick · 7 Board flip.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 2: replication mode. Weights and ms per switch are exported so the check can recompute the counters. */
export const REPLICATION_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Orders database with one copy (all numbers illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "app", label: "App", color: "server" },
    { id: "primary", label: "Primary", sub: "takes writes", color: "db" },
    { id: "replica", label: "Replica", sub: "copy", color: "db" },
  ],
  paths: [
    { id: "write", label: "Write acknowledged", weight: 1, hops: ["app", "primary", "replica"], ms: 90, tone: "good" },
    { id: "lost", label: "Write lost on failover", weight: 0, hops: ["app", "primary"], ms: 12, tone: "bad" },
    { id: "read", label: "Read: latest data", weight: 1, hops: ["app", "replica"], ms: 10, tone: "good" },
    { id: "stale", label: "Read: old data", weight: 0, hops: ["app", "replica"], ms: 10, tone: "warn" },
  ],
  counters: [
    { label: "Avg latency (ms)", value: "avg", warnAbove: 40 },
    { label: "Writes lost", value: { path: "lost", as: "pct" }, warnAbove: 0.5 },
    { label: "Old reads", value: { path: "stale", as: "pct" }, warnAbove: 5 },
  ],
  switches: [
    {
      id: "async",
      label: "Async copy",
      help: "Everything off is synchronous: a write waits for the replica.",
      weights: { write: 1, lost: 0, read: 0.7, stale: 0.3 },
      ms: { write: 12 },
      note: "The primary answers <b>at once</b> and copies later. Writes drop from 90 ms to 12 ms and the average from 50 to <b>11 ms</b>. The price: the replica lags, so <b>15%</b> of requests are reads of old data.",
    },
    {
      id: "syncfail",
      label: "Sync, primary fails",
      weights: { write: 1, lost: 0, read: 1, stale: 0 },
      ms: { write: 95 },
      down: ["primary"],
      note: "Every acknowledged write already sits on the replica, so promoting it loses <b>nothing</b>. Writes pause briefly (95 ms here) and the average is about <b>53 ms</b>. Safe, and slow all the time.",
    },
    {
      id: "asyncfail",
      label: "Async, primary fails",
      weights: { write: 0.85, lost: 0.15, read: 0.7, stale: 0.3 },
      ms: { write: 12 },
      down: ["primary"],
      note: "Writes the primary acknowledged but had not copied are <b>gone</b>: <b>7.5%</b> of requests here. You bought speed with durability. No free lunch.",
    },
  ],
};

/** Step 3: one worked choice, six stages. The tape is the shrinking candidate list. */
export const SELECT_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Order history: choosing a database (illustrative numbers)",
  tapeLabel: "Candidates still in play",
  tapeWide: true,
  pace: 3.2,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "constraint", label: "Dominant constraint", text: true },
    { id: "left", label: "Candidates left" },
    { id: "trigger", label: "Revisit trigger", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 of 6 · Requirements", constraint: "—", left: "4", trigger: "—" },
      tape: ["Relational", "Document", "Wide-column", "Key-value"],
      hot: "stage",
      note: "Order history: <b>5,000 reads/s</b> and <b>200 writes/s</b> at peak. Reads are 5,000 / 200 = <b>25x</b> writes. Users list their orders newest first and filter by date range. An order and its payment must commit together.",
    },
    {
      vars: { stage: "2 of 6 · Constraint", constraint: "Date-range queries, consistent writes", left: "4", trigger: "—" },
      tape: ["Relational", "Document", "Wide-column", "Key-value"],
      hot: "constraint",
      note: "The dominant constraint is <b>query shape plus consistency</b>, not scale. 5,200 requests a second is small enough for one primary with a replica, so size does not decide this.",
    },
    {
      vars: { stage: "3 of 6 · Shortlist", constraint: "Date-range queries, consistent writes", left: "2", trigger: "—" },
      tape: ["Relational", "Document", "", ""],
      hot: "left",
      tone: "warn",
      note: "<b>Key-value out</b>: range queries by date need a sort key designed up front, and ad-hoc filters are hard. <b>Wide-column out</b>: it wants one table per query, and support also asks for orders by status and date, which we cannot predict.",
    },
    {
      vars: { stage: "4 of 6 · Pick", constraint: "Date-range queries, consistent writes", left: "1", trigger: "—" },
      tape: ["Relational", "", "", ""],
      tapeHot: 0,
      hot: "left",
      tone: "good",
      note: "<b>Document out</b>: reading a whole order is easy, and multi-document transactions exist, but order and payment commit together most naturally in a relational transaction. <b>Pick relational</b> with an index on (user, date) and one read replica.",
    },
    {
      vars: { stage: "5 of 6 · Cost accepted", constraint: "Date-range queries, consistent writes", left: "1", trigger: "—" },
      tape: ["Relational", "", "", ""],
      tapeHot: 0,
      hot: "stage",
      tone: "warn",
      note: "<b>Cost accepted</b>: writes stay on one primary, so growing them later means sharding, which is hard. Replica reads can lag by about a second (illustrative). Schema changes need migrations.",
    },
    {
      vars: {
        stage: "6 of 6 · Revisit",
        constraint: "Date-range queries, consistent writes",
        left: "1",
        trigger: "Writes over 2,000/s or table over 2 TB",
      },
      tape: ["Relational", "", "", ""],
      tapeHot: 0,
      hot: "trigger",
      tone: "good",
      note: "<b>Revisit trigger</b>: sustained writes past <b>2,000/s</b> (10x today's 200) or a table past <b>2 TB</b>. Until a number says so, we do not shard.",
    },
  ],
};

export const tradeoffsLesson: Lesson = {
  slug: "tradeoffs-technology-selection",
  title: "Trade-offs & Technology Selection",
  subtitle:
    "No technology is best. Learn to pick one for stated requirements, name what it costs and say when you would change it.",
  level: "Intermediate",
  minutes: 11,
  nodes: [
    { id: "users", label: "Users", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "app", label: "App", shape: "hex", color: "server", icon: "server", u: 7, v: 4, size: 1.0 },
    { id: "cache", label: "Cache", shape: "hex", color: "cache", u: 7, v: -1, size: 1.0 },
    { id: "db", label: "Database", sub: "primary", shape: "cyl", color: "db", u: 14, v: 4, size: 1.0 },
    { id: "db2", label: "Shard B", sub: "half the users", shape: "cyl", color: "db", u: 14, v: 9, size: 1.0 },
  ],
  links: [
    { a: "users", b: "app" },
    { a: "app", b: "cache" },
    { a: "app", b: "db" },
    { a: "app", b: "db2", via: [[7, 9]] },
  ],
  metricsSpec: [
    { id: "load", label: "Load", icon: "users" },
    { id: "dbbusy", label: "Database busy", icon: "gauge" },
  ],
  learn: [
    "Name the five trade-off axes and what each choice costs",
    "Show that one decision moves several qualities at once",
    "Run the selection framework: requirement, constraint, shortlist, pick, cost, revisit",
    "Tell a reason tied to a requirement from hype",
    "Start simple and add a part only at a measured trigger",
    "Say the decision in one breath: choice, reason, cost, revisit",
  ],
  steps: [
    base({
      short: "Five axes",
      tag: "PROBLEM",
      title: "Every choice buys something and costs something",
      text: [
        "An interviewer asking <b>what trade-offs did you make?</b> wants a choice and its price, not a list of pros and cons. Tap <b>Next point</b> to reveal one axis at a time.",
        "Each row names the side you picked and what you pay for it. Latency against throughput is covered in its own lesson: here it is one row among five.",
      ],
      board: {
        mode: "columns",
        prompt: "Five axes: what you gain, what you pay, when to lean this way",
        columns: [
          { id: "gain", label: "You gain" },
          { id: "pay", label: "You pay" },
          { id: "lean", label: "Lean this way when" },
        ],
        compare: {
          rows: [
            "Consistency over availability",
            "Low latency over throughput",
            "Read speed over write speed",
            "Performance over cost",
            "Simplicity over flexibility",
          ],
          reveal: true,
          guided: true,
          notes: [
            "Money and stock must not conflict. CAP and PACELC name this choice; the detail comes in later lessons.",
            "Interactive paths feel fast one by one. Batching raises total work per second but makes each item wait.",
            "Indexes, copies and caches speed reads. Each extra copy must be kept up to date on every write.",
            "Headroom and speed cost machines, money and on-call time. Cheap setups are slow at the peak.",
            "Few parts are easy to run and debug. A rigid shape is expensive to change once data and users grow.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "There is no best option, only a fit to the stated requirements.",
              "Name the side you chose <b>and what you pay for it</b>.",
              "The axes interact: one decision usually moves several at once.",
            ],
          },
        },
        cards: [
          { id: "g1", text: "Every read sees the latest write", col: "gain", tone: "good" },
          { id: "g2", text: "Each request answered fast", col: "gain" },
          { id: "g3", text: "Fast reads from indexes and copies", col: "gain" },
          { id: "g4", text: "Headroom and quick responses", col: "gain" },
          { id: "g5", text: "Few parts, easy to debug", col: "gain" },
          { id: "p1", text: "Slower writes; errors in a partition", col: "pay", tone: "good" },
          { id: "p2", text: "Less batching, lower total throughput", col: "pay" },
          { id: "p3", text: "Slower writes; copies to keep fresh", col: "pay" },
          { id: "p4", text: "Bigger bill and more to operate", col: "pay" },
          { id: "p5", text: "Hard to reshape later", col: "pay" },
          { id: "l1", text: "Payments, stock, anything that conflicts", col: "lean", tone: "good" },
          { id: "l2", text: "Clicks, checkout, search as you type", col: "lean" },
          { id: "l3", text: "Reads far outnumber writes, like 25 to 1", col: "lean" },
          { id: "l4", text: "Revenue paths where delay loses money", col: "lean" },
          { id: "l5", text: "Early product, small team, unclear needs", col: "lean" },
        ],
      },
      learned: 1,
    }),
    base({
      short: "No free lunch",
      tag: "TECHNIQUE",
      title: "One decision, three qualities move",
      text: [
        "Why not make every write synchronous and every read strongly consistent? Because it costs. Replication shows it: the primary can wait for its copy (sync) or answer first and copy later (async).",
        "Everything off is <b>sync</b>. Turn on <b>Async copy</b> to compare speed. Then flip <b>Sync, primary fails</b>, then <b>Async, primary fails</b>, and compare <b>Writes lost</b>. Watch three counters: average latency, writes lost and reads of old data. All numbers here are <b>illustrative</b>; only the direction matters.",
      ],
      sim: REPLICATION_SIM,
      note: {
        type: "insight",
        title: "THE ANSWER TO 'WHY NOT ALWAYS SYNC?'",
        text: "Sync is safer but slower on every write, and it stalls when the copy is unreachable. Async is fast but can lose recent writes and serve old reads.",
      },
      learned: 2,
    }),
    base({
      short: "Framework",
      tag: "TECHNIQUE",
      title: "Pick a database for order history",
      text: [
        "Use the same six stages every time: <b>requirements and numbers, dominant constraint, shortlist, pick, cost accepted, revisit trigger</b>.",
        "This trace has 6 frames. Press the arrow to step through. The stage label shows where you are and the candidate list shrinks as you reject options for a stated reason. The numbers are illustrative.",
      ],
      sim: SELECT_SIM,
      learned: 3,
    }),
    base({
      short: "Weak vs strong",
      tag: "TECHNIQUE",
      title: "Which reasons would you accept?",
      text: [
        "Tap a card, then place it. A strong reason ties to a <b>requirement or a number</b>. A weak one points at hype or habit.",
        "Watch the last strong card: team familiarity is a real constraint <b>when you state it as one</b>, with the cost of ignoring it.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a justification, then say if it ties to a requirement.",
        columns: [
          { id: "strong", label: "Ties to a requirement", help: "A need, a number or a stated constraint", tone: "good" },
          { id: "weak", label: "Weak reason", help: "Hype, habit or an unstated assumption", tone: "bad" },
        ],
        cards: [
          {
            id: "tx",
            text: "We need multi-row transactions for orders and payments",
            col: "strong",
            why: "A named requirement that rules out stores without cross-row atomic writes.",
          },
          {
            id: "ratio",
            text: "Reads are 100x writes, so add a cache",
            col: "strong",
            why: "A measured ratio points at the read path as the place to spend.",
          },
          {
            id: "p99",
            text: "p99 must stay under 200 ms, so no cross-region sync writes",
            col: "strong",
            why: "A latency budget with a number turns a vague worry into a limit.",
          },
          {
            id: "team",
            text: "Team of 3 has no Kafka experience, so use a managed queue",
            col: "strong",
            why: "Operations skill is a real constraint when stated as one, with the cost of ignoring it: on-call burden.",
          },
          {
            id: "netflix",
            text: "Netflix uses it",
            col: "weak",
            why: "Their traffic, team and budget are not ours. Show which of our requirements it meets.",
          },
          {
            id: "modern",
            text: "It is modern and everyone is talking about it",
            col: "weak",
            why: "Fashion is not a requirement. It also hides the costs.",
          },
          {
            id: "infinite",
            text: "It scales infinitely",
            col: "weak",
            why: "Nothing does. Scale we do not need is cost we do pay.",
          },
          {
            id: "lastjob",
            text: "I used it at my last job",
            col: "weak",
            why: "Familiarity alone is habit. Say 'our team knows it and migration costs weeks' and it becomes a constraint.",
          },
        ],
      },
      learned: 4,
    }),
    base({
      short: "Evolve",
      tag: "SOLUTION",
      title: "Start simple, add parts at triggers",
      show: ["users", "app", "cache", "db", "db2"],
      state: { app: "ok", db: "ok", cache: "ghost", db2: "ghost" },
      captions: { db: "one database" },
      flows: [
        { from: "users", to: "app", kind: "request", count: 1, speed: 0.4 },
        { from: "app", to: "db", kind: "request", count: 1, speed: 0.4 },
      ],
      meters: { db: 35 },
      metrics: { load: ["500 req/s"], dbbusy: ["35%", "good"] },
      text: [
        "Design for today's load plus a named trigger, not for imaginary scale. Tap the three stages: each part appears only after a number says it is needed. Numbers are illustrative.",
        "Every part has a price. A cache adds <b>stale data and invalidation</b>. A shard adds <b>cross-shard queries and a painful resharding</b>. A single database costs almost nothing to run.",
      ],
      focus: [
        {
          id: "one",
          label: "1 · One database",
          view: {
            state: { app: "ok", db: "ok", cache: "ghost", db2: "ghost" },
            badges: { db: { text: "35% busy", tone: "good" } },
            captions: { db: "one database" },
            metrics: { load: ["500 req/s"], dbbusy: ["35%", "good"] },
          },
          text: "Start here. One database, simple to run and consistent. Nothing is added until a measurement says so.",
        },
        {
          id: "cache",
          label: "2 · Add a cache",
          view: {
            state: { app: "ok", db: "busy", cache: "ok", db2: "ghost" },
            badges: { db: { text: "90% busy: reads", tone: "bad" } },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "cache", kind: "lookup", count: 1, speed: 0.4, label: "reads move here" },
            ],
            captions: { cache: "cost: stale data" },
            metrics: { load: ["3,000 req/s"], dbbusy: ["90%", "bad"] },
          },
          text: "<b>Trigger:</b> reads are 25x writes and the database hits 90% busy. Add a cache or replica for reads. Cost: stale reads and invalidation.",
        },
        {
          id: "shard",
          label: "3 · Shard",
          view: {
            state: { app: "ok", db: "busy", db2: "ok", cache: "ok" },
            badges: { db: { text: "writes 95% busy", tone: "bad" } },
            flows: [{ from: "app", to: "db2", kind: "request", count: 1, speed: 0.4, label: "split by user" }],
            captions: { db2: "cost: cross-shard queries" },
            metrics: { load: ["12,000 req/s"], dbbusy: ["95%", "bad"] },
          },
          text: "<b>Trigger:</b> writes alone fill one primary even with the cache. Only now split by user. Cost: cross-shard queries and hard resharding.",
        },
      ],
      learned: 5,
    }),
    base({
      short: "Decide four",
      tag: "SOLUTION",
      title: "Choose, then say what it costs",
      text: [
        "Four scenarios. Tap one, read the tempting answer, the better one, and the cost you accept by taking it.",
        "Every good answer has the same shape: <b>choice, reason, cost</b>.",
      ],
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "ledger",
            label: "A payments ledger",
            rows: [
              ["Tempting", "Always-available replicas with eventual consistency", "bad"],
              ["Better", "Strong consistency on one primary with sync replication", "good"],
              ["Cost accepted", "Slower writes; refuse writes during a partition"],
            ],
            verdict:
              "Money must not conflict, so consistency beats availability here. Revisit if write latency breaks the checkout budget.",
          },
          {
            id: "feed",
            label: "An activity feed",
            rows: [
              ["Tempting", "Strongly consistent reads everywhere", "bad"],
              ["Better", "Cached, async-replicated reads", "good"],
              ["Cost accepted", "A post can show up seconds late"],
            ],
            verdict:
              "Nobody is harmed by a feed that is a few seconds old, and low latency keeps users. Revisit if freshness becomes a complaint.",
          },
          {
            id: "mvp",
            label: "A startup MVP with 3 engineers",
            rows: [
              ["Tempting", "Microservices plus a sharded database", "bad"],
              ["Better", "One managed relational database in a monolith", "good"],
              ["Cost accepted", "A harder split later and one failure domain"],
            ],
            verdict:
              "Needs are unclear and the team is small, so simplicity wins. Revisit when a number such as 70% database busy says so.",
          },
          {
            id: "export",
            label: "A nightly analytics export",
            rows: [
              ["Tempting", "Real-time streaming pipeline", "bad"],
              ["Better", "A batch job that runs once a night", "good"],
              ["Cost accepted", "Data is up to a day old"],
            ],
            verdict: "Nobody needs it sooner, and batch is cheaper and simpler to run. Revisit if a team needs hourly numbers.",
          },
        ],
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        "The 30-second answer: <b>I chose X because the requirement is Y at about N per second. I accept cost Z. I would revisit if N passes a named limit.</b>",
        "Tap each card to check yourself, then the pointers for what to mention next.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. The 4-part answer",
            sub: "choice, reason, cost, revisit",
            back: "Name the choice, tie the reason to a requirement or number, state the cost you accept and say what would make you revisit, with a number. Listing pros and cons is not an answer.",
          },
          {
            id: "a2",
            text: "2. The five axes",
            sub: "what each choice costs",
            back: "Consistency vs availability and latency, latency vs throughput, read vs write speed, performance vs cost, simplicity vs flexibility. Pick a side and name its price.",
          },
          {
            id: "a3",
            text: "3. The framework",
            sub: "six stages",
            back: "Requirements and numbers, dominant constraint, shortlist, pick, cost accepted, revisit trigger. Reject each option for a reason tied to a requirement.",
          },
          {
            id: "a4",
            text: "4. Start simple",
            sub: "evolve at triggers",
            back: "One database first. Add a cache or replica when reads dominate and the database is busy, and shard only past a single-node write ceiling. Each part has a cost.",
          },
          {
            id: "n1",
            text: "Mention next: consistency",
            sub: "CAP and PACELC",
            back: "CAP and PACELC are vocabulary for the consistency axis, mainly during partitions. They are one axis, not the whole discussion. Details come in the consistency and CAP lessons.",
          },
          {
            id: "n2",
            text: "Mention next: sharding",
            sub: "hard to reverse",
            back: "Data models and shard keys are costly to change, so justify them most carefully. Sharding mechanics come in a later lesson.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Five axes · cost of each choice · six-stage framework · reasons tied to numbers · start simple · choice, reason, cost, revisit.",
      },
      learned: 6,
    }),
  ],
};
