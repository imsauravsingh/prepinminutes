import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Distributed Job Scheduler & Workflow Engine — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Schedule a Job, Step Runs on Time, Auto-Retry & Done (zero jargon!)
 *   2 Core Design         · Timed Trigger (Durable Queue) vs Step Workflow (DAG & Retry)
 *   3 Scope & Sizing      · Scope, 50K Peak QPS, Time Buckets, 18 TB History, 32 GB Hot RAM, SLA & Jitter
 *   4 System Diagram      · Interactive isometric flow — why each box exists & its drawback
 *   5 Full Architecture   · Job Submission, Time-Bucket Lease, Queue Dispatch, Worker Heartbeat, DAG Unlock, Retry & DLQ
 *   6 Trade-offs & Scale  · Polling vs Time Wheel, At-Least-Once vs Exactly-Once, Leader vs Partitioned Leases, Cron vs Event DAG
 *   7 Scenarios           · Monthly Billing Run, Nightly Data Pipeline, Order Checkout Timeout, 10M Email Backfill
 *   8 Interview           · Full flow, Q1 · Scheduler Crashes, Q2 · Duplicate Runs, Q3 · Stuck Worker, Q4 · Giant Backfill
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

export const distributedWorkflowSchedulerLesson: Lesson = {
  slug: "distributed-workflow-scheduler",
  title: "Design a Job Scheduler & Workflow Engine",
  subtitle:
    "Design a fault-tolerant distributed job scheduler and DAG (Directed Acyclic Graph) workflow engine that fires 50K peak QPS (Queries Per Second) on time using partitioned time buckets, ACID (Atomicity, Consistency, Isolation, Durability) leases, worker heartbeats, idempotent retries, and a DLQ (Dead-Letter Queue).",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "clients", label: "App\nClients", caption: "50K jobs/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "api", label: "Job\nAPI", sub: "idempotent", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.92 },
    { id: "db", label: "Job DB", sub: "schedules + DAG", shape: "cyl", color: "db", icon: "db", u: 11, v: -3, size: 0.84 },
    { id: "sched", label: "Scheduler\nPool", sub: "time leases", shape: "hex", color: "server", icon: "clock", u: 11, v: 4, size: 0.98 },
    { id: "queue", label: "Task\nQueue", sub: "durable buffer", shape: "hex", color: "dns", icon: "layers", u: 17, v: 4, size: 0.9 },
    { id: "worker1", label: "Worker 1", sub: "runs + heartbeats", shape: "hex", color: "cdn", icon: "cpu", u: 17, v: -2, size: 0.9 },
    { id: "worker2", label: "Worker 2", sub: "retries + backoff", shape: "hex", color: "cdn", icon: "cpu", u: 17, v: 10, size: 0.9 },
    { id: "dlq", label: "DLQ", sub: "failed jobs", shape: "cyl", color: "cache", icon: "warn", u: 11, v: 11, size: 0.84 },
    { id: "alerts", label: "Alerts &\nReplay", sub: "on-call + fix", shape: "hex", color: "busy", icon: "heart", u: 5.5, v: 11, size: 0.88 },
  ],
  links: [
    { a: "clients", b: "api" },
    { a: "api", b: "db", via: [[5.5, -3]] },
    { a: "sched", b: "db" },
    { a: "sched", b: "queue" },
    { a: "queue", b: "worker1" },
    { a: "queue", b: "worker2" },
    { a: "worker1", b: "db", dash: true, via: [[17, -3]] },
    { a: "worker2", b: "dlq", dash: true, via: [[14, 10], [14, 11]] },
    { a: "dlq", b: "alerts", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Separate timed trigger dispatch (durable time buckets + queue) from multi-step DAG (Directed Acyclic Graph) workflow coordination and retry state",
    "Size 500M daily executions (~50,000 peak QPS at top-of-the-hour spikes), 18 TB (terabytes) of yearly run history, and 32 GB (gigabytes) of hot lease RAM (Random Access Memory)",
    "Prevent missed or duplicate runs with partitioned time-bucket leases, worker heartbeats, visibility timeouts, and idempotency keys",
    "Choose cleanly between DB (Database) polling vs hashed time wheels, at-least-once + idempotency vs exactly-once, and cron vs event-driven DAGs",
    "Handle senior interview follow-ups on scheduler crashes, duplicate execution, stuck workers, and 10-million-job backfills without starving live traffic",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a job scheduler & workflow engine does for everyday apps",
      scene: {
        kind: "sch-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · Everyday view", "bad") +
              rpFlow("One laptop runs midnight billing", "Laptop reboots → bills never sent!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Setting a <b>single kitchen egg timer</b> to remind one chef to bake 10,000 morning loaves — if that chef oversleeps or the battery dies, the entire bakery opens with empty shelves!",
              ) +
              rpCard(
                "what",
                "Why apps cannot rely on one simple timer",
                "Every night at midnight, a subscription app must charge cards, generate PDF receipts, and email customers. Running a plain script on one computer breaks the moment that machine restarts, crashes halfway through, or accidentally runs twice and double-charges everyone. Press <b>Next</b> to automate it safely!",
              ),
          },
          {
            label: "2 · Schedule a Job",
            html: true,
            text:
              rpPill("User action · Set time & steps", "info") +
              rpFlow("Pick 9:00 AM + 3 steps", "Saved safely in the shared planner", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing your weekly chore checklist on a <b>shared family wall calendar</b> instead of keeping it inside one person's head — even if someone goes on vacation, the plan is still right there!",
              ) +
              rpCard(
                "what",
                "What the app user configures",
                "An engineer or business team picks <b>when</b> the work should run (for example, every day at 9:00 AM or 15 minutes after checkout) and lists the <b>ordered steps</b>: Charge Card → Create Receipt → Send Email. The scheduler saves this plan safely before returning a green confirmation.",
              ),
          },
          {
            label: "3 · Step Runs on Time",
            html: true,
            text:
              rpPill("Right on schedule · Step by step", "warn") +
              rpFlow("Clock hits 9:00 AM", "Step 1 finishes → unlocks Step 2 & 3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay race where the starter pistol fires on time</b> and each runner only takes off the instant the baton is placed cleanly in their hand!",
              ) +
              rpCard(
                "what",
                "How steps run in the right order",
                "When the clock reaches 9:00 AM, a healthy worker picks up Step 1 (Charge Card). Only after Step 1 succeeds does the engine automatically unlock Step 2 (Create Receipt) and Step 3 (Send Email) — so a receipt is never emailed before the payment clears.",
              ),
          },
          {
            label: "4 · Auto-Retry & Done",
            html: true,
            text:
              rpPill("End payoff · Self-healing reliability", "ok") +
              rpFlow("Email server hiccups", "Wait 5s → auto-retry → green check!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>reliable delivery driver who rings the bell again five minutes later</b> when nobody answers the first knock, instead of tossing the package into the trash!",
              ) +
              rpCard(
                "what",
                "What happens when a step briefly fails",
                "Real networks blink all the time. If the email service hiccups on try #1, the workflow engine waits a few seconds and retries just that failed step — without re-charging the customer's card! Real tools like Airflow, Temporal, GitHub Actions, and Stripe Billing work the exact same way.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how a job scheduler and workflow engine runs timed, multi-step tasks reliably before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two core jobs every scheduler & workflow engine must nail",
      scene: {
        kind: "sch-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Timed Trigger (Durable Queue)",
            html: true,
            text:
              rpPill("Pillar 1 · When to run", "info") +
              rpFlow("Cron / delay saved in DB", "Due jobs leased → pushed to Task Queue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>train station master watching the master departure board</b>: every minute, they check which trains are due to leave and wave them onto the open tracks so none leave early or get forgotten!",
              ) +
              rpCard(
                "what",
                "What the Timed Trigger layer does",
                "Apps submit one-off delayed jobs (<code>run in 15 min</code>) or recurring cron schedules (<code>0 9 * * *</code>) through the <b>API (Application Programming Interface)</b>. We persist each job with its next <code>run_at</code> timestamp in a durable <b>DB (Database)</b>, partition due jobs into time buckets, and push ready tasks onto a durable queue for workers.",
              ) +
              rpCard(
                "good",
                "Why we separate triggering from execution",
                "The scheduler stays light and fast: it only decides <i>what is due right now</i> and hands off the heavy lifting (charging cards, crunching reports) to an elastic fleet of stateless workers.",
              ),
          },
          {
            label: "2 · Step Workflow (DAG & Retry)",
            html: true,
            text:
              rpPill("Pillar 2 · Order & recovery", "warn") +
              rpFlow("Step A succeeds → mark state", "Unlock Step B & C · Retry failures safely", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant kitchen order rail</b>: the dessert chef only starts plating once the main course is marked done, and if a dish drops on the floor, only that single plate is remade!",
              ) +
              rpCard(
                "what",
                "What the Step Workflow layer does",
                "Multi-step jobs are modeled as a <b>DAG (Directed Acyclic Graph)</b> — a flowchart of tasks with arrows showing dependencies and zero loops. As each task finishes, the engine records its state in the <b>DB (Database)</b>, unlocks downstream tasks whose parents are all green, and retries failed steps with exponential backoff before routing hopeless jobs to a <b>DLQ (Dead-Letter Queue)</b>.",
              ) +
              rpCard(
                "why",
                "Why state tracking is the hardest part",
                "Workers crash mid-task and networks drop acknowledgements. Tracking durable step state plus idempotency keys guarantees a workflow resumes from the exact step that failed without corrupting data.",
              ),
          },
        ],
      },
      text: ["Click Timed Trigger and Step Workflow to see how scheduling due work and coordinating multi-step DAGs split cleanly into two pillars."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size the schedule load, top-of-hour spikes, storage, and hot leases first",
      scene: {
        kind: "sch-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("One-off + Cron + DAG + Retries", "Target: < 500 ms p99 · At-least-once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Confirming whether you are building a <b>home alarm clock or an airport flight tower</b> before buying parts — locking the scope keeps the whole design focused!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> submit one-off delayed jobs, recurring cron jobs, and multi-step <b>DAG (Directed Acyclic Graph)</b> workflows via <b>HTTP (Hypertext Transfer Protocol)</b> <b>JSON (JavaScript Object Notation)</b> <b>API (Application Programming Interface)</b>; automatic retries with backoff; cancel/pause; and a <b>DLQ (Dead-Letter Queue)</b>.<br/><b>Out of scope for MVP:</b> custom drag-and-drop visual workflow builders and full billing dashboards.<br/><b>Non-functional SLA (Service Level Agreement):</b> dispatch lag under <b>500 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, <b>HA (High Availability)</b> with zero <b>SPOF (Single Point of Failure)</b>, and at-least-once execution.",
              ) +
              rpCard(
                "why",
                "Why at-least-once + idempotency is the industry standard",
                "True network-level exactly-once execution is impossible across crashes, so we promise at-least-once delivery and teach workers to deduplicate safely using an idempotency key.",
              ),
          },
          {
            label: "2 · 50K Peak QPS",
            html: true,
            text:
              rpPill("Traffic math · Spiky cron traffic", "warn") +
              rpFlow("500M jobs/day → ~5.8K avg QPS", "Top-of-hour :00 burst → ~50K peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>school hallway between classes</b>: almost empty for 55 minutes, then thousands of students pour out the exact second the bell rings at the top of the hour!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "A day has <code>86,400 seconds</code>.<br/>• <b>Average load:</b> 500 million job executions ÷ 86,400 s ≈ <b>5,787 QPS (Queries Per Second)</b> (~6K/s).<br/>• <b>Peak cron spike (~8–9×):</b> millions of customers schedule jobs at <code>00:00</code> or <code>:00</code> on the hour, creating a <b>~50,000 QPS</b> dispatch burst.<br/>• <b>Worker completions:</b> each job sends at least 1 state update (and heartbeats for long tasks), so the control plane must absorb ~100K total state ops/s at peak.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "A single scheduler node polling one unpartitioned table will collapse at <code>00:00</code> — we must shard schedules into time buckets and spread non-exact crons with jitter.",
              ),
          },
          {
            label: "3 · Time Buckets",
            html: true,
            text:
              rpPill("Partitioning · Beat the :00 stampede", "ok") +
              rpFlow("50K peak QPS ÷ 64 shards", "≈ 781 jobs/shard/sec (cleanly leaseable)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sorting mail into <b>64 labeled pigeonholes by minute and zip code</b> so 64 postal clerks can grab their own stack simultaneously without elbowing each other!",
              ) +
              rpCard(
                "what",
                "How partitioned time buckets scale scheduling",
                "Instead of scanning all 500M rows every second, we index due jobs by <code>(shard_id, run_at_bucket, job_id)</code> across <b>64 shards</b>. At 50,000 peak jobs/s, each shard only holds <code>50,000 ÷ 64 ≈ 781 jobs/second</code>. A scheduler leases a small batch using <b>SQL (Structured Query Language)</b> <code>FOR UPDATE SKIP LOCKED</code> so no two schedulers ever claim the same row.",
              ) +
              rpCard(
                "why",
                "Why this avoids global locks",
                "Each scheduler owns a subset of shards, so scaling from 50K to 200K QPS simply means adding more shards and scheduler replicas.",
              ),
          },
          {
            label: "4 · 18 TB History",
            html: true,
            text:
              rpPill("1-year audit & run storage", "info") +
              rpFlow("500M runs/day × 365 × 100 B", "≈ 18.25 TB/yr raw (350 GB hot 7-day DB)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>this week's active folders on your desk</b> and moving last month's finished paperwork into a basement archive box so your desk never overflows!",
              ) +
              rpCard(
                "what",
                "Splitting hot active jobs from cold run history",
                "• <b>Yearly run count:</b> 500M runs/day × 365 days ≈ <b>182.5 billion executions/year</b>.<br/>• <b>Audit metadata:</b> ~100 bytes per compressed run record → <b>~18.25 TB (terabytes)</b> per year (stored cheaply in object storage or partitioned cold tables with a 1-year <b>TTL (Time To Live)</b>).<br/>• <b>Hot working DB (Database):</b> keeping only the active 7-day window in our <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> database takes just <code>500M × 7 × 100 B = 350 GB (gigabytes)</code> — super fast to index and back up!",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Never leave 18 <b>TB (terabytes)</b> of finished runs inside the live scheduling index — archive completed runs asynchronously so scheduler queries stay tiny and predictable.",
              ),
          },
          {
            label: "5 · 32 GB Hot RAM",
            html: true,
            text:
              rpPill("In-memory leases & deduplication", "ok") +
              rpFlow("64M active leases & keys × 500 B", "≈ 32 GB in Redis / scheduler RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coat-check attendant keeping today's active claim stubs pinned on a board right in front of them</b> instead of opening a locked filing cabinet every time someone walks up!",
              ) +
              rpCard(
                "what",
                "Sizing hot memory in RAM (Random Access Memory)",
                "To keep dispatch fast and stop duplicates, we cache upcoming 10-minute job lookaheads, active worker heartbeats, and 24-hour idempotency keys in <b>RAM (Random Access Memory)</b>.<br/>• <b>Working set:</b> ~64 million active leases and deduplication keys × 500 bytes ≈ <b>32 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>.<br/>• <b>Auto-cleanup:</b> every key carries a <b>TTL (Time To Live)</b> (e.g., 24 hours for idempotency keys, 30 seconds for worker leases) so memory never leaks.",
              ) +
              rpCard(
                "why",
                "Why 32 GB fits comfortably",
                "A small replicated Redis cluster (e.g., 2–3 shards of 32 <b>GB (gigabytes)</b> each) handles 32 <b>GB (gigabytes)</b> with generous headroom and sub-millisecond reads.",
              ),
          },
          {
            label: "6 · SLA & Jitter",
            html: true,
            text:
              rpPill("Smooth the :00 cliff · < 500 ms p99", "ok") +
              rpFlow("Add ±30 s jitter to flexible crons", "Cuts :00 spike by 5–10× · Meets SLA", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Staggering <b>office lunch breaks between 12:00 and 12:30</b> so 1,000 people do not all hit the cafeteria microwave at the exact same second!",
              ) +
              rpCard(
                "what",
                "How jitter protects your latency SLA (Service Level Agreement)",
                "Most recurring jobs (daily digests, cache warmers, analytics rollups) do not need to fire at <code>00:00:00.000</code> sharp. Adding deterministic jitter (e.g., <code>hash(job_id) % 30s</code>) flattens the midnight cliff so exact-time jobs (like flash-sale launches or stock-market alerts) easily hit their <b>&lt; 500 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>.",
              ) +
              rpCard(
                "good",
                "Interview bonus tip",
                "Always separate <b>priority queues</b> (urgent exact-time jobs vs bulk low-priority backfills) so a giant batch never delays a 1-second checkout timeout.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From traffic math to partitioned time-bucket scheduling",
        subtitle: "How 50K peak QPS, 64 time-bucket shards, 18 TB cold archive, and 32 GB hot RAM shape the engine",
        chain: [
          "500M Jobs/Day (~5.8K avg)",
          ":00 Cron Spike (50K peak)",
          "64 Time-Bucket Shards",
          "350 GB Hot DB + 18 TB Cold",
          "32 GB RAM Leases (< 500 ms)",
        ],
        items: [
          {
            badge: "Peak QPS",
            label: "50,000 peak QPS (Queries Per Second) at :00",
            detail: "Average load is ~5,787 QPS, but top-of-hour crons spike 8–9×; jitter and priority queues protect latency.",
            tone: "warn",
          },
          {
            badge: "Buckets",
            label: "64 shards ≈ 781 jobs/shard/sec",
            detail: "Partitioned (shard_id, run_at) indexes let schedulers lease batches via SKIP LOCKED with zero global locks.",
            tone: "ok",
          },
          {
            badge: "Storage",
            label: "350 GB hot DB + 18 TB (terabytes) cold archive",
            detail: "Keep 7 days of active runs in ACID SQL and stream finished audit rows to cheap cold storage.",
            tone: "info",
          },
          {
            badge: "Hot RAM",
            label: "32 GB (gigabytes) for leases & idempotency",
            detail: "64M active leases and dedupe keys × 500 bytes fit cleanly in replicated RAM with automatic TTL expiry.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to lock scope, size 50K peak QPS, partition time buckets, and protect the 500 ms p99 SLA with jitter."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["clients", "api", "db", "sched", "queue", "worker1", "worker2", "dlq", "alerts"],
      flows: [
        { from: "clients", to: "api", kind: "request", count: 2, speed: 0.52, label: "POST /jobs" },
        { from: "api", to: "db", kind: "request", count: 2, speed: 0.48, label: "save DAG" },
        { from: "sched", to: "db", kind: "lookup", count: 2, speed: 0.45, label: "lease due" },
        { from: "sched", to: "queue", kind: "request", count: 3, speed: 0.58, label: "dispatch" },
        { from: "queue", to: "worker1", kind: "request", count: 2, speed: 0.55, label: "step 1" },
        { from: "queue", to: "worker2", kind: "request", count: 2, speed: 0.5, label: "retry" },
        { from: "worker1", to: "db", kind: "response", count: 1, speed: 0.42, label: "done ✓" },
        { from: "worker2", to: "dlq", kind: "fail", count: 1, speed: 0.36, label: "max tries" },
        { from: "dlq", to: "alerts", kind: "health", count: 1, speed: 0.34, label: "page" },
      ],
      badges: {
        sched: { text: "64 shards · < 500 ms", tone: "good", icon: "clock" },
      },
      explains: "queue",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Job Scheduler & Workflow Architecture — End to End",
          html: true,
          view: {
            explains: "queue",
            show: ["clients", "api", "db", "sched", "queue", "worker1", "worker2", "dlq", "alerts"],
            flows: [
              { from: "clients", to: "api", kind: "request", count: 2, speed: 0.52, label: "POST /jobs" },
              { from: "api", to: "db", kind: "request", count: 2, speed: 0.48, label: "save DAG" },
              { from: "sched", to: "db", kind: "lookup", count: 2, speed: 0.45, label: "lease due" },
              { from: "sched", to: "queue", kind: "request", count: 3, speed: 0.58, label: "dispatch" },
              { from: "queue", to: "worker1", kind: "request", count: 2, speed: 0.55, label: "step 1" },
              { from: "queue", to: "worker2", kind: "request", count: 2, speed: 0.5, label: "retry" },
              { from: "worker1", to: "db", kind: "response", count: 1, speed: 0.42, label: "done ✓" },
              { from: "worker2", to: "dlq", kind: "fail", count: 1, speed: 0.36, label: "max tries" },
              { from: "dlq", to: "alerts", kind: "health", count: 1, speed: 0.34, label: "page" },
            ],
            badges: {
              sched: { text: "64 shards · < 500 ms", tone: "good", icon: "clock" },
            },
          },
          text:
            rpPill("Live Blueprint · 50K peak jobs/sec", "info") +
            rpFlow("Client → API → Job DB", "Scheduler → Queue → Workers → DLQ / Alerts", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>modern parcel fulfillment center</b>: customers drop orders at the front counter (<b>Job API</b>), the master ledger (<b>Job DB</b>) logs every delivery date, dispatchers (<b>Scheduler Pool</b>) load due boxes onto conveyor belts (<b>Task Queue</b>), packers (<b>Workers</b>) complete steps and check them off, and damaged parcels go to a side inspection bin (<b>DLQ</b>) that alerts a supervisor!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "api",
          label: "2 · API",
          title: "Job API — Validation, Quotas & Idempotent Submission",
          html: true,
          view: {
            explains: "api",
            show: ["clients", "api", "db"],
            flows: [
              { from: "clients", to: "api", kind: "request", count: 3, speed: 0.55, label: "POST /jobs" },
              { from: "api", to: "db", kind: "request", count: 2, speed: 0.48, label: "commit" },
            ],
            captions: {
              api: "validate + dedupe",
            },
          },
          text:
            rpPill("Front Door · Safe Intake", "info") +
            rpFlow("POST /jobs (idempotency_key)", "Validate DAG → Persist in Job DB → 201", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>airline check-in kiosk</b> that checks your passport, verifies your itinerary has no impossible loops, and prevents you from accidentally booking the exact same seat twice!",
            ) +
            rpCard(
              "what",
              "Why we added the Job API (Application Programming Interface)",
              "The stateless <b>API (Application Programming Interface)</b> validates cron syntax, rejects cyclic graphs (ensuring every workflow is a valid <b>DAG (Directed Acyclic Graph)</b>), enforces per-tenant quotas, and deduplicates retried client calls using an <code>idempotency_key</code> before returning <b>HTTP (Hypertext Transfer Protocol)</b> <code>201 Created</code>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Synchronous writes to the <b>Job DB (Database)</b> add ~10–20 <b>ms (milliseconds)</b> to submission latency, and poorly tuned tenant rate limits can accidentally throttle a legitimate traffic burst.",
            ),
        },
        {
          id: "db",
          label: "3 · Job DB",
          title: "Job DB — Durable Source of Truth for Schedules & DAG State",
          html: true,
          view: {
            explains: "db",
            show: ["api", "db", "sched", "worker1"],
            flows: [
              { from: "api", to: "db", kind: "request", count: 2, speed: 0.48, label: "insert" },
              { from: "sched", to: "db", kind: "lookup", count: 2, speed: 0.48, label: "claim batch" },
              { from: "worker1", to: "db", kind: "response", count: 1, speed: 0.44, label: "step done" },
            ],
            captions: {
              db: "ACID · 64 shards",
            },
          },
          text:
            rpPill("State Layer · Never Lose a Job", "info") +
            rpFlow("Schedules + DAG Edges + Lease State", "ACID SQL Shards (350 GB hot)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bank's fireproof master ledger</b>: even if every teller walks out during a power outage, every scheduled transfer and completed step is still safely recorded on disk!",
            ) +
            rpCard(
              "what",
              "Why we use an ACID Job DB (Database)",
              "We need strong <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions so claiming a due job, updating a workflow step from <code>RUNNING</code> to <code>SUCCEEDED</code>, and unlocking child steps happen atomically without race conditions. Partitioning across <b>64 shards</b> keeps hot queries fast.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Relational <b>SQL (Structured Query Language)</b> databases are expensive to poll aggressively if indexes are wrong, and keeping <b>18 TB (terabytes)</b> of old history in live tables degrades vacuuming — so completed runs must be archived out.",
            ),
        },
        {
          id: "sched",
          label: "4 · Scheduler",
          title: "Scheduler Pool — Partitioned Time-Bucket Dispatchers",
          html: true,
          view: {
            explains: "sched",
            show: ["db", "sched", "queue"],
            flows: [
              { from: "sched", to: "db", kind: "lookup", count: 2, speed: 0.48, label: "SKIP LOCKED" },
              { from: "sched", to: "queue", kind: "request", count: 3, speed: 0.58, label: "enqueue due" },
            ],
            captions: {
              sched: "stateless · HA leases",
            },
          },
          text:
            rpPill("Brain Layer · Zero Single Point of Failure", "ok") +
            rpFlow("Scan owned shards every 250 ms", "Lease due jobs → Push to Task Queue", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>team of air-traffic controllers sharing the sky by sector</b>: each controller watches their assigned lanes, and if one steps away, a neighbor immediately takes over their sector!",
            ) +
            rpCard(
              "what",
              "Why we run a partitioned Scheduler Pool",
              "A single scheduler node is a <b>SPOF (Single Point of Failure)</b> and cannot push <b>50,000 peak QPS (Queries Per Second)</b> alone. Running multiple stateless scheduler nodes that lease shards (with a 15-second <b>TTL (Time To Live)</b>) delivers <b>HA (High Availability)</b> and linear horizontal scale.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Distributed clock skew (~50–100 <b>ms (milliseconds)</b>) and lease failover windows (~10–15 seconds after a node crash) can add brief jitter — and a crash right after enqueueing can fire a job twice, requiring worker idempotency.",
            ),
        },
        {
          id: "queue",
          label: "5 · Queue",
          title: "Task Queue — Shock Absorber Between Triggers & Workers",
          html: true,
          view: {
            explains: "queue",
            show: ["sched", "queue", "worker1", "worker2"],
            flows: [
              { from: "sched", to: "queue", kind: "request", count: 3, speed: 0.58, label: "50K/s burst" },
              { from: "queue", to: "worker1", kind: "request", count: 2, speed: 0.52, label: "pull" },
              { from: "queue", to: "worker2", kind: "request", count: 2, speed: 0.52, label: "pull" },
            ],
            captions: {
              queue: "priority lanes + buffer",
            },
          },
          text:
            rpPill("Buffer Layer · Absorb :00 Spikes", "warn") +
            rpFlow("50K/s midnight burst → Durable Queue", "Workers pull at safe pace · Zero drops", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>coffee shop order ticket rail</b>: even when 40 commuters order at 8:00 AM sharp, every cup is clipped cleanly to the rail while baristas pull tickets at full steady speed without dropping a single order!",
            ) +
            rpCard(
              "what",
              "Why we put a durable Task Queue in the middle",
              "If schedulers called workers directly over <b>HTTP (Hypertext Transfer Protocol)</b>, a midnight spike or slow worker pool would cause timeouts and lost jobs. A partitioned queue (like Kafka or SQS) buffers bursts durably, separates <b>high-priority vs backfill lanes</b>, and provides visibility timeouts when a worker dies mid-job.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds one extra network hop (~5–20 <b>ms (milliseconds)</b>) and requires careful tuning of visibility timeouts: too short causes duplicate runs on slow jobs, while too long delays recovery when a worker truly crashes.",
            ),
        },
        {
          id: "workers",
          label: "6 · Workers",
          title: "Worker Fleet — Stateless Execution, Heartbeats & Idempotency",
          html: true,
          view: {
            explains: "worker1",
            show: ["queue", "worker1", "worker2", "db"],
            flows: [
              { from: "queue", to: "worker1", kind: "request", count: 2, speed: 0.55, label: "lease task" },
              { from: "queue", to: "worker2", kind: "request", count: 2, speed: 0.52, label: "lease task" },
              { from: "worker1", to: "db", kind: "response", count: 2, speed: 0.45, label: "heartbeat + done" },
            ],
            captions: {
              worker1: "autoscale · idempotent",
            },
          },
          text:
            rpPill("Execution Layer · Elastic & Safe", "ok") +
            rpFlow("Pull task → Heartbeat every 10s", "Run idempotently → Unlock child steps", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "<b>Field technicians carrying walkie-talkies</b>: every 10 seconds they radio in “still working on repair #42,” and if one loses signal, dispatch automatically sends a backup technician!",
            ) +
            rpCard(
              "what",
              "Why stateless Workers with heartbeats are essential",
              "Workers autoscale independently based on queue depth. For long-running tasks (like a 10-minute video transcode), the worker renews its lease via periodic heartbeats and checks an idempotency key (<code>run_id + step_id</code>) so a retry never double-charges a card.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Workers can hang (frozen network or memory leak) while still looking alive, or crash <i>after</i> charging a card but <i>before</i> saving <code>SUCCEEDED</code> — making downstream idempotency keys mandatory.",
            ),
        },
        {
          id: "dlq",
          label: "7 · DLQ",
          title: "DLQ & Alerts — Quarantine Poison Jobs & Replay Safely",
          html: true,
          view: {
            explains: "dlq",
            show: ["worker2", "dlq", "alerts"],
            flows: [
              { from: "worker2", to: "dlq", kind: "fail", count: 2, speed: 0.42, label: "5 tries failed" },
              { from: "dlq", to: "alerts", kind: "health", count: 2, speed: 0.4, label: "alert + replay" },
            ],
            captions: {
              dlq: "isolate poison jobs",
              alerts: "inspect & replay",
            },
          },
          text:
            rpPill("Safety Net · Stop Infinite Loops", "bad") +
            rpFlow("Fail 5× with exponential backoff", "Move to DLQ → Alert on-call → Replay", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>conveyor-belt side chute for unreadable barcodes</b>: instead of jamming the entire factory line forever, the bad box slides into a marked bin so a human can fix the label and send it back through!",
            ) +
            rpCard(
              "what",
              "Why every scheduler needs a DLQ (Dead-Letter Queue)",
              "A corrupt <b>JSON (JavaScript Object Notation)</b> payload or deleted customer ID will fail every single time. After N retries with exponential backoff + jitter (e.g., 5s → 20s → 80s → 5m), workers park the job in the <b>DLQ (Dead-Letter Queue)</b> and notify on-call engineers so healthy jobs keep flowing unhindered.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "An unmonitored <b>DLQ (Dead-Letter Queue)</b> becomes a silent graveyard for lost business work — you must pair it with alerts, stack-trace inspection, and a one-click replay tool.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end distributed job lifecycle across all 9 components",
        subtitle: "How a scheduled job moves from client submission to on-time execution, DAG progression, and DLQ safety",
        chain: [
          "Job API (Validate)",
          "Job DB (ACID + 64 Shards)",
          "Scheduler Pool (Leases)",
          "Task Queue (Priority Lanes)",
          "Workers (Heartbeat) → DLQ",
        ],
        items: [
          {
            badge: "Intake",
            label: "Job API + Job DB persist schedules & DAGs",
            detail: "Idempotency keys block duplicate submissions; 64 ACID shards store active runs safely.",
            tone: "info",
          },
          {
            badge: "Trigger",
            label: "Scheduler Pool leases due time buckets",
            detail: "Stateless schedulers claim due batches via SKIP LOCKED with zero Single Point of Failure.",
            tone: "ok",
          },
          {
            badge: "Buffer",
            label: "Task Queue absorbs 50K/s midnight bursts",
            detail: "Priority lanes keep urgent exact-time tasks isolated from giant low-priority backfills.",
            tone: "warn",
          },
          {
            badge: "Safety",
            label: "Worker heartbeats + DLQ (Dead-Letter Queue)",
            detail: "Expired leases auto-requeue crashed workers; poison jobs move to DLQ with alerts and replay.",
            tone: "bad",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk through every stage of a fault-tolerant job & DAG execution",
      scene: {
        kind: "sch-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Job Submission",
            html: true,
            text:
              rpPill("Stage 1 · Idempotent Intake", "info") +
              rpFlow("POST /jobs {cron, dag, key}", "Validate → Write Job DB (PENDING)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a <b>signed work order with a unique receipt number</b> to a front desk: if your internet blinks and you hand over the same receipt twice, the clerk spots the matching number and files it only once!",
              ) +
              rpCard(
                "what",
                "How a job enters the system safely",
                "The client sends a <b>JSON (JavaScript Object Notation)</b> payload over <b>HTTP (Hypertext Transfer Protocol)</b> containing the schedule (<code>run_at</code> or cron), the <b>DAG (Directed Acyclic Graph)</b> steps, retry policy, and an <code>idempotency_key</code>. The <b>API (Application Programming Interface)</b> checks for cycles, computes <code>shard_id = hash(job_id) % 64</code>, and inserts the row into the <b>Job DB (Database)</b> inside one <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction.",
              ) +
              rpCard(
                "good",
                "Why we compute next_run_at on write",
                "Pre-computing the exact next <code>run_at</code> timestamp lets the database index due jobs chronologically so schedulers never parse cron strings at poll time.",
              ),
          },
          {
            label: "2 · Time-Bucket Lease",
            html: true,
            text:
              rpPill("Stage 2 · Atomic Claiming", "ok") +
              rpFlow("WHERE run_at <= now() LIMIT 500", "FOR UPDATE SKIP LOCKED → LEASED", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Cashiers grabbing the next unflagged order slip from a shared spindle</b>: the moment Cashier A stamps “Mine until 9:01” on slip #12, Cashier B automatically skips straight to slip #13!",
              ) +
              rpCard(
                "what",
                "How schedulers claim due jobs without collisions",
                "Every 250 <b>ms (milliseconds)</b>, each scheduler polls its assigned shards for rows with <code>status = PENDING</code> and <code>run_at &lt;= now()</code> using <b>SQL (Structured Query Language)</b> <code>FOR UPDATE SKIP LOCKED</code>. It marks the batch <code>QUEUED</code> with a <code>lease_until</code> timestamp and a monotonically increasing <code>fencing_token</code>.",
              ) +
              rpCard(
                "why",
                "Why a fencing token matters",
                "If a slow scheduler pauses for 30 seconds and wakes up after another node already re-claimed the job, the stale <code>fencing_token</code> is rejected by the database.",
              ),
          },
          {
            label: "3 · Queue Dispatch",
            html: true,
            text:
              rpPill("Stage 3 · Priority Lanes", "warn") +
              rpFlow("Transactional Outbox → Task Queue", "High / Normal / Backfill lanes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport security hall with separate express, standard, and crew lanes</b>: even if a tour group of 500 passengers arrives in the bulk lane, express flyers still breeze through on time!",
              ) +
              rpCard(
                "what",
                "How due jobs reach workers reliably",
                "Schedulers publish each leased task (containing <code>job_id</code>, <code>run_id</code>, <code>step_id</code>, and <code>attempt</code>) into a durable partitioned queue. Separate topics or weighted queues isolate urgent <b>SLA (Service Level Agreement)</b> jobs from huge low-priority backfills so live traffic is never starved.",
              ) +
              rpCard(
                "good",
                "Crash-safe handoff",
                "If a scheduler crashes after marking a row <code>QUEUED</code> but before pushing to the queue, a lightweight sweeper sees the expired <code>lease_until</code> and re-dispatches it automatically.",
              ),
          },
          {
            label: "4 · Worker Heartbeat",
            html: true,
            text:
              rpPill("Stage 4 · Liveness & Idempotency", "ok") +
              rpFlow("Worker extends lease every 10s", "Crashes → lease expires → auto-requeue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>deep-sea diver tugging the safety rope every 10 seconds</b>: as long as the tugs keep coming, the boat knows they are fine; if the rope goes quiet for 30 seconds, the backup team dives in!",
              ) +
              rpCard(
                "what",
                "Handling long jobs and silent worker crashes",
                "A job might take 50 <b>ms (milliseconds)</b> or 15 minutes. Workers start with a short 30-second lease and send a lightweight heartbeat every 10 seconds to extend <code>lease_until</code> in <b>RAM (Random Access Memory)</b>/<b>DB (Database)</b>. Before side effects (like charging a card), the worker passes <code>run_id + step_id</code> as an idempotency key so a re-delivered task never executes twice.",
              ) +
              rpCard(
                "why",
                "Why short leases beat 1-hour timeouts",
                "With a 30-second lease + 10-second heartbeat, a crashed worker is detected and recovered in ~30 seconds even for a 2-hour job.",
              ),
          },
          {
            label: "5 · DAG Unlock",
            html: true,
            text:
              rpPill("Stage 5 · Dependency Resolution", "info") +
              rpFlow("Step A = SUCCEEDED in DB", "Decrement child in-degree → 0 = READY!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>university course prerequisite checklist</b>: once you pass both Math 101 and CS 101, your remaining prerequisite count hits zero and Algorithms 201 unlocks automatically!",
              ) +
              rpCard(
                "what",
                "How the engine advances a multi-step DAG (Directed Acyclic Graph)",
                "Every step in a <b>DAG (Directed Acyclic Graph)</b> stores an <code>unmet_parents</code> counter (its in-degree). When Step A finishes, a single <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction marks Step A <code>SUCCEEDED</code>, decrements <code>unmet_parents</code> on its children, and immediately enqueues any child whose count hits <code>0</code> — supporting fan-out (parallel branches) and fan-in (join barriers) cleanly.",
              ) +
              rpCard(
                "good",
                "Automatic next-cron scheduling",
                "For recurring cron jobs, the same completion transaction computes and inserts the next <code>run_at</code> occurrence so the schedule never drifts or double-books.",
              ),
          },
          {
            label: "6 · Retry & DLQ",
            html: true,
            text:
              rpPill("Stage 6 · Backoff & Quarantine", "bad") +
              rpFlow("Fail → 5s → 20s → 80s + jitter", "Max retries hit → DLQ + On-call alert", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Redialing a busy phone line after waiting 1 minute, then 4 minutes, then 15 minutes</b> — and if nobody answers after five tries, leaving a high-priority note on the manager's desk instead of dialing forever!",
              ) +
              rpCard(
                "what",
                "Surviving transient vs permanent failures",
                "Transient errors (network timeout, HTTP 503) are rescheduled with <b>exponential backoff + random jitter</b> (so 10,000 failed jobs do not slam a recovering API at the exact same second). Permanent errors (invalid payload, exhausted max retries) move to the <b>DLQ (Dead-Letter Queue)</b> with full error logs, firing an alert and exposing a safe one-click replay endpoint.",
              ) +
              rpCard(
                "bad",
                "Watch out for retry storms",
                "Always cap total retry amplification (e.g., max 5 retries + circuit breaker) so a broken downstream dependency does not multiply queue load by 5× during an outage.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "6-stage fault-tolerant execution pipeline",
        subtitle: "How schedules, atomic leases, priority queues, heartbeats, DAG fan-in, and DLQ work together",
        chain: [
          "1 · Idempotent Submit",
          "2 · SKIP LOCKED Lease",
          "3 · Priority Queue",
          "4 · Heartbeat + Run",
          "5 · DAG Unlock",
          "6 · Backoff → DLQ",
        ],
        items: [
          {
            badge: "Lease",
            label: "SKIP LOCKED + fencing tokens stop double-claims",
            detail: "Multiple schedulers poll 64 shards in parallel without blocking each other or overlapping rows.",
            tone: "ok",
          },
          {
            badge: "Liveness",
            label: "10 s worker heartbeats catch crashes in 30 s",
            detail: "Even multi-hour jobs recover fast when a worker dies, without false timeouts on healthy runs.",
            tone: "ok",
          },
          {
            badge: "DAG",
            label: "Atomic in-degree counters unlock child steps",
            detail: "Fan-out and fan-in joins resolve in one ACID transaction with zero orphaned branches.",
            tone: "info",
          },
          {
            badge: "DLQ",
            label: "Exponential backoff + jitter → DLQ (Dead-Letter Queue)",
            detail: "Prevents retry storms on recovering services and isolates poison jobs with on-call alerts.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to trace a job from idempotent submission through time-bucket leasing, heartbeats, DAG unlocking, and DLQ safety."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four core trade-offs interviewers probe in every scheduler design",
      scene: {
        kind: "sch-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Polling vs Time Wheel",
            html: true,
            text:
              rpPill("Trigger Engine · Simplicity vs Sub-Second Precision", "info") +
              rpFlow("DB Bucket Polling (250 ms)", "vs In-Memory Hashed Time Wheel (10 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a <b>wall planner every 15 seconds</b> (simple, survives power loss) versus spinning a <b>mechanical clockwork wheel on your desk</b> (instant chime to the millisecond, but you must reload it if the power blinks)!",
              ) +
              rpCard(
                "what",
                "When to use DB Polling vs a Hashed Time Wheel",
                "• <b>Partitioned DB (Database) Polling:</b> simple, immediately durable, easy to cancel/update jobs, great up to ~50K QPS with ~250–500 <b>ms (milliseconds)</b> lag.<br/>• <b>Hashed Time Wheel (in RAM):</b> loads the next 5–10 minutes of due jobs into circular memory slots for <b>O(1)</b> sub-50 <b>ms (milliseconds)</b> firing, backed by the DB for crash recovery.<br/>• <b>Production hybrid:</b> poll the DB once every 30 seconds to pre-load upcoming jobs into an in-memory time wheel!",
              ) +
              rpCard(
                "good",
                "Why the hybrid wins at scale",
                "Pre-loading a 5-minute lookahead into <b>RAM (Random Access Memory)</b> cuts DB read pressure by 10× while keeping millisecond precision and full durability.",
              ),
          },
          {
            label: "2/4 · At-Least-Once vs Exactly-Once",
            html: true,
            text:
              rpPill("Delivery Semantics · Real-World Guarantee", "warn") +
              rpFlow("At-Least-Once + Idempotency Key", "Effective Exactly-Once without slow 2PC", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>courier who may ring twice if the receipt gets lost in the rain</b>, paired with a customer who checks the invoice number before paying so they never pay twice!",
              ) +
              rpCard(
                "what",
                "Why pure exactly-once is a myth across networks",
                "If a worker calls Stripe to charge a card and crashes 1 <b>ms (milliseconds)</b> before telling our <b>Job DB (Database)</b> <code>SUCCEEDED</code>, the scheduler <i>must</i> assume the job failed and retry it. Attempting distributed two-phase commit across external <b>API (Application Programming Interface)</b>s is slow and fragile.<br/>• <b>Winning pattern:</b> guarantee <b>at-least-once delivery</b> in the scheduler and pass a stable <code>idempotency_key = hash(run_id, step_id)</code> to every downstream service.",
              ) +
              rpCard(
                "bad",
                "What breaks if you skip idempotency",
                "Users get double-charged, duplicate emails flood inboxes, and ledger balances drift every time a worker pod restarts.",
              ),
          },
          {
            label: "3/4 · Leader vs Partitioned Leases",
            html: true,
            text:
              rpPill("Coordination · Avoid the Bottleneck", "ok") +
              rpFlow("1 Active Leader (bottleneck)", "vs Partitioned Shard Leases (linear scale)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>one overworked restaurant host seating every table in a 500-seat hall</b> versus assigning <b>8 hosts to 8 dining zones</b> who step in for each other if anyone takes a break!",
              ) +
              rpCard(
                "what",
                "Single Leader Election vs Partitioned Shard Leases",
                "• <b>Single Leader (Active-Passive):</b> simple to reason about at small scale (&lt; 2K QPS), but one leader caps throughput and sits idle on standby replicas.<br/>• <b>Partitioned Leases (Active-Active):</b> split 64 shards across N scheduler nodes via etcd/ZooKeeper or DB lease rows with a 15-second <b>TTL (Time To Live)</b>. All nodes do useful work, throughput scales linearly, and a single node crash only pauses 1/N of shards for ~15 seconds.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this comparison",
                "Naming the exact crossover point (~2K QPS) shows you do not over-engineer a tiny service, yet know how to scale to 50K+ QPS with zero <b>SPOF (Single Point of Failure)</b>.",
              ),
          },
          {
            label: "4/4 · Cron vs Event DAG",
            html: true,
            text:
              rpPill("Orchestration Style · Clock vs Completion", "info") +
              rpFlow("Cron (fixed wall-clock times)", "vs Event DAG (trigger on upstream done)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Telling a bakery to <b>frost the cake at 2:00 PM sharp</b> (disaster if the oven ran 10 minutes late!) versus frosting the cake <b>the moment the baking timer dings</b>!",
              ) +
              rpCard(
                "what",
                "When to pick Cron Schedules vs Event-Driven DAGs",
                "• <b>Cron Schedules:</b> best for independent wall-clock triggers (e.g., “start nightly ETL at 01:00 UTC”, “send weekly digest every Monday 9 AM”).<br/>• <b>Event-Driven DAG (Directed Acyclic Graph):</b> best for dependent steps (Extract → Transform → Load → Notify). Never chain dependent steps with fragile staggered crons like <code>01:00</code>, <code>01:30</code>, <code>02:00</code> — if step 1 runs slow, step 2 reads half-written data!",
              ) +
              rpCard(
                "good",
                "Best practice",
                "Use a single Cron trigger only at the <b>root</b> of the workflow, and let the <b>DAG (Directed Acyclic Graph)</b> engine drive every downstream step on completion events.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four architecture decisions that separate junior from senior designs",
        subtitle: "Choosing the right trigger engine, delivery guarantee, coordination model, and orchestration style",
        chain: [
          "Hybrid Time Wheel",
          "At-Least-Once + Dedupe",
          "Partitioned Leases",
          "Cron Root + Event DAG",
        ],
        items: [
          {
            badge: "Trigger",
            label: "DB polling + in-memory time wheel hybrid",
            detail: "Pre-load 5-minute buckets from ACID SQL into RAM for sub-50 ms firing and crash durability.",
            tone: "info",
          },
          {
            badge: "Delivery",
            label: "At-least-once + idempotency keys",
            detail: "Achieves effective exactly-once outcomes without brittle distributed two-phase commits.",
            tone: "ok",
          },
          {
            badge: "Scale",
            label: "Partitioned active-active shard leases",
            detail: "Eliminates single-leader ceilings and limits blast radius to 1/N shards on node crash.",
            tone: "ok",
          },
          {
            badge: "Workflow",
            label: "Cron at root · DAG (Directed Acyclic Graph) inside",
            detail: "Never stagger dependent jobs with separate crons; trigger downstream steps on parent completion.",
            tone: "warn",
          },
        ],
      },
      text: ["Walk through 1/4→4/4 to compare Polling vs Time Wheel, At-Least-Once vs Exactly-Once, Leader vs Partitioned Leases, and Cron vs Event DAG."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Match the right scheduler & workflow pattern to 4 real-world scenarios",
      scene: {
        kind: "sch-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real-World Scenarios",
        moments: [
          {
            label: "Monthly Billing Run",
            html: true,
            text:
              rpPill("Scenario 1 · Financial Accuracy", "ok") +
              rpFlow("10M subscriptions on the 1st", "Jittered Cron + Strict Idempotency + DLQ", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automated payroll clerk who double-checks every paycheck number</b> before signing, and spreads direct deposits across 60 minutes so the bank portal never crashes!",
              ) +
              rpCard(
                "what",
                "Winning design: Monthly Subscription Billing",
                "Charging 10 million cards at <code>00:00</code> on the 1st combines a massive burst with zero tolerance for double-charging. Spread renewals across a <b>jittered window</b> (e.g., over 1 hour), pass a deterministic <code>idempotency_key = invoice_id</code> to the payment gateway, retry soft declines (<code>insufficient funds</code>) over 3 days, and route hard failures to a monitored <b>DLQ (Dead-Letter Queue)</b>.",
              ) +
              rpCard(
                "why",
                "When to evolve it later",
                "Add per-payment-processor rate limiters and circuit breakers so a slow card network does not exhaust all billing workers.",
              ),
          },
          {
            label: "Nightly Data Pipeline",
            html: true,
            text:
              rpPill("Scenario 2 · Multi-Step Dependencies", "info") +
              rpFlow("Extract → Clean → Train → Publish", "Cron Root + Fan-Out/Fan-In DAG + Heartbeats", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Building a house in strict order</b>: electricians and plumbers can work in parallel once framing is done, but nobody paints the drywall until both pass inspection!",
              ) +
              rpCard(
                "what",
                "Winning design: Nightly Analytics & ML Pipeline",
                "A single nightly cron starts the root node of a <b>DAG (Directed Acyclic Graph)</b>. Parallel extract steps fan out across workers, long 20-minute transforms stay alive via <b>10-second heartbeats</b>, and a fan-in join waits for every partition to succeed before publishing the morning dashboard. Failed steps resume from their last checkpoint instead of restarting the whole pipeline.",
              ) +
              rpCard(
                "why",
                "When to evolve it later",
                "Add data-freshness <b>SLA (Service Level Agreement)</b> alerts that page engineers if an upstream step is still running 30 minutes before executive reports are due.",
              ),
          },
          {
            label: "Order Checkout Timeout",
            html: true,
            text:
              rpPill("Scenario 3 · Millions of Short Delays", "warn") +
              rpFlow("Hold concert seat for 10 min", "Delayed Queue + Cancel on Payment + Time Wheel", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant hostess holding a table for 15 minutes</b>: if the party arrives early, she cancels the timer; if time runs out, she immediately seats the next waiting family!",
              ) +
              rpCard(
                "what",
                "Winning design: 10-Minute Checkout Reservation Timeout",
                "When a shopper starts checkout, schedule a one-off delayed job for <code>now + 10 minutes</code> keyed by <code>order_id</code>. If the user pays at minute 2, cancel the job (or let the worker check <code>order.status == PAID</code> and exit as a safe no-op!). A <b>hashed time wheel</b> fires unpaid expirations within <b>&lt; 500 ms (milliseconds)</b> so seats return to inventory immediately.",
              ) +
              rpCard(
                "why",
                "Why a no-op guard beats strict cancellation",
                "Even if a cancel call races with timer firing, checking <code>IF status == PENDING THEN expire</code> inside an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction guarantees a paid order is never accidentally canceled.",
              ),
          },
          {
            label: "10M Email Backfill",
            html: true,
            text:
              rpPill("Scenario 4 · Massive Bulk Workload", "bad") +
              rpFlow("Re-send 10M receipts after outage", "Dedicated Backfill Queue + Token Bucket Throttle", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving a <b>convoy of 500 freight trucks in the right-hand slow lane at 45 mph</b> so ambulances and daily commuters in the express lane never get stuck in traffic!",
              ) +
              rpCard(
                "what",
                "Winning design: Giant 10-Million-Job Backfill",
                "Dumping 10 million historical jobs into the main queue would bury live password resets and checkout timeouts for hours. Instead, route backfills into a <b>low-priority isolated lane</b> with a strict <b>rate-limited token bucket</b> (e.g., 2,000 jobs/sec) and chunked pagination so live traffic keeps its <b>&lt; 500 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>.",
              ) +
              rpCard(
                "why",
                "When to evolve it later",
                "Add pause/resume controls and progress checkpoints so operators can dial backfill speed up at night and throttle it down during peak daytime traffic.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see which scheduler & workflow configuration wins and why."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Nail the 45-minute whiteboard & 4 classic senior follow-up questions",
      scene: {
        kind: "sch-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview Whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-Second Pitch · Start Strong", "ok") +
              rpFlow("API → 64-Shard Job DB → Scheduler Pool", "Priority Queue → Workers (Heartbeat) → DLQ", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Explaining an <b>automated airport baggage system</b> in three clear beats: check-in tags every bag once (<b>API + Job DB</b>), timed sorters push due bags onto priority belts (<b>Scheduler + Queue</b>), and scanners track every transfer with a side chute for lost tags (<b>Workers + DLQ</b>)!",
              ) +
              rpCard(
                "what",
                "How to structure your whiteboard answer",
                "1. <b>Scope & Math:</b> 500M jobs/day (~5.8K avg, <b>50K peak QPS (Queries Per Second)</b> at <code>:00</code>), <b>&lt; 500 ms (milliseconds)</b> <b>p99 (99th percentile)</b> lag, at-least-once + idempotency.<br/>2. <b>Core Split:</b> 64-shard <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>Job DB (Database)</b> + active-active Scheduler Pool using <code>SKIP LOCKED</code> leases + Priority Task Queue.<br/>3. <b>Workflows & Safety:</b> <b>DAG (Directed Acyclic Graph)</b> in-degree counters, 10s worker heartbeats, exponential backoff + jitter, and a monitored <b>DLQ (Dead-Letter Queue)</b>.",
              ) +
              rpCard(
                "good",
                "Use the 4 tabs (Q1–Q4) to rehearse follow-ups",
                "Every senior interviewer will try to break your scheduler. Click <b>Q1 · Scheduler Crashes</b> through <b>Q4 · Giant Backfill</b> to practice crisp, concrete answers.",
              ),
          },
          {
            label: "Q1 · Scheduler Crashes",
            html: true,
            text:
              rpPill("Follow-up Q1 · High Availability", "warn") +
              rpFlow("Scheduler node dies mid-poll", "15 s lease expires → Peer claims shard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>lifeguard rotating off a tower unexpectedly</b>: the neighboring lifeguard spots the empty chair within seconds and watches both sections until a replacement climbs up!",
              ) +
              rpCard(
                "what",
                "What if a Scheduler node crashes right after leasing 500 jobs?",
                "• <b>Shard failover:</b> our Scheduler Pool is active-active with <b>no SPOF (Single Point of Failure)</b>. Each node holds shard leases with a <b>15-second TTL (Time To Live)</b>; when a node stops renewing, a healthy peer takes over those shards within ~15 seconds.<br/>• <b>Orphaned rows:</b> any job marked <code>QUEUED</code> whose <code>lease_until</code> expires without a worker starting it is automatically picked up by the lease sweeper and re-dispatched.<br/>• <b>Zero split-brain:</b> monotonically increasing <code>fencing_token</code> checks reject any zombie scheduler that wakes up after a network pause.",
              ) +
              rpCard(
                "good",
                "Say this out loud",
                "“Because every scheduler lease has a short 15-second TTL and a fencing token, a dead scheduler only affects 1/N of shards for ~15 seconds and never loses or corrupts a job.”",
              ),
          },
          {
            label: "Q2 · Duplicate Runs",
            html: true,
            text:
              rpPill("Follow-up Q2 · Double-Charge Trap", "bad") +
              rpFlow("Crash after side effect, before ACK", "Re-run hits idempotency_key → Safe no-op!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>concert ticket scanner that remembers scanned barcodes</b>: if the usher accidentally scans your ticket twice, the screen says “Already Checked In” instead of charging you for a second seat!",
              ) +
              rpCard(
                "what",
                "How do you prevent duplicate executions (like double-charging a card)?",
                "We defend in <b>two layers</b>:<br/>1. <b>Control-plane deduplication:</b> <code>FOR UPDATE SKIP LOCKED</code> prevents two schedulers from claiming the same row, and a unique constraint on <code>(job_id, scheduled_for)</code> stops duplicate cron rows.<br/>2. <b>Execution-plane idempotency:</b> networks can still drop an acknowledgement after a worker finishes, so we guarantee <b>at-least-once</b> delivery and pass a deterministic <code>idempotency_key = hash(run_id, step_id)</code> (cached in <b>RAM (Random Access Memory)</b> / stored in the downstream <b>DB (Database)</b>) so retries become harmless no-ops.",
              ) +
              rpCard(
                "good",
                "Say this out loud",
                "“We minimize duplicates with SKIP LOCKED and fencing tokens, and we make any rare retry 100% safe by passing a deterministic run_id + step_id idempotency key to downstream APIs.”",
              ),
          },
          {
            label: "Q3 · Stuck Worker",
            html: true,
            text:
              rpPill("Follow-up Q3 · Zombie Task Recovery", "warn") +
              rpFlow("Worker hangs on 20-min job", "No heartbeat for 30 s → Requeue + Fence", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel keycard that deactivates the instant a new guest checks into the room</b>: even if the old guest shows up late with the old card, the door refuses to open!",
              ) +
              rpCard(
                "what",
                "How do you tell a slow healthy job apart from a dead or stuck worker?",
                "• <b>Heartbeats, not huge timeouts:</b> every task gets a short <b>30-second lease</b>, and healthy workers send a background heartbeat every 10 seconds to extend <code>lease_until</code> while also enforcing a hard <code>max_execution_time</code> cap.<br/>• <b>Fast recovery:</b> if a worker freezes or crashes, heartbeats stop and the job is re-queued in ~30 seconds with an incremented <code>attempt</code> / <code>fencing_token</code>.<br/>• <b>Block zombie writes:</b> when the old stuck worker finally wakes up and tries to mark the step <code>SUCCEEDED</code>, the <b>Job DB (Database)</b> rejects the stale fencing token.",
              ) +
              rpCard(
                "good",
                "Say this out loud",
                "“Short 30-second leases renewed by 10-second heartbeats let us run multi-hour jobs while still detecting a dead worker in 30 seconds — and fencing tokens block zombie commits.”",
              ),
          },
          {
            label: "Q4 · Giant Backfill",
            html: true,
            text:
              rpPill("Follow-up Q4 · Noisy Neighbor Isolation", "info") +
              rpFlow("10M historical jobs dumped at once", "Backfill Lane + Rate Limit → Live stays < 500 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Separating freight trains onto their own track</b> so a 100-car coal train never blocks the morning commuter express!",
              ) +
              rpCard(
                "what",
                "A team submits a 10-million-job backfill — how do you protect live jobs?",
                "1. <b>Priority queue isolation:</b> separate <code>high-priority</code> (live checkout timeouts, billing) from <code>backfill</code> topics with dedicated worker pools (bulkhead pattern).<br/>2. <b>Per-tenant token-bucket throttling:</b> cap backfill dispatch to a safe rate (e.g., 2,000 jobs/s) so downstream <b>API (Application Programming Interface)</b>s and the <b>Job DB (Database)</b> never saturate.<br/>3. <b>Lazy materialization:</b> store a backfill cursor/range record and materialize small chunks (e.g., 10K jobs at a time) instead of inserting 10 million rows into the hot <b>DB (Database)</b> in one burst.",
              ) +
              rpCard(
                "good",
                "Say this out loud",
                "“We isolate backfills in a dedicated low-priority lane, throttle them with per-tenant token buckets, and materialize rows lazily in chunks so live p99 latency stays under 500 ms.”",
              ),
          },
        ],
      },
      text: ["Use Full flow and Q1–Q4 to rehearse the 30-second whiteboard pitch and senior follow-up answers."],
      learned: 5,
    }),
  ],
};
