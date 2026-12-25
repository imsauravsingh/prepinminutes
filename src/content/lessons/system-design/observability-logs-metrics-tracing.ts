import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Observability: Logging, Metrics & Distributed Tracing.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Signals        · Side-by-side overview of Metrics (Alert), Traces (Locate), and Logs (Explain)
 *   2 Metrics & Alerts · Counter/Gauge/Histogram, Cardinality Trap, RED & USE, and Symptom Alerts
 *   3 Tracing          · Trace Waterfall, Exclusive Time & Bottleneck, Queue traceparent, and Head vs Tail Sampling
 *   4 Logs & Pipeline  · Structured JSON + trace_id, Scrubbing Secrets/PII, OpenTelemetry Collector, Hot/Warm/Cold
 *   5 Choose           · Real scenarios (New service launch, Intermittent errors, Cost blow-up, Cross-queue delay)
 *   6 Interview        · Interactive whiteboard Q&As (Full flow, 3 Signals, Cardinality, Head vs Tail, Queue Context)
 *
 * Preserved exports:
 *   observabilityLesson, TRACE_ID, NEW_TRACE_ID, SPANS, CARD, SAMPLING, TRACE_SIM, SAMPLING_SIM.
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

/** Fake ids with valid W3C lengths: trace id 32 hex, span id 16 hex. */
export const TRACE_ID = "7d3c5a19e2b84f06a1c9d4e8b2f01357";
export const NEW_TRACE_ID = "9b2e4f60d1a85c37e0f4a6b93d52c814";

/** The slow checkout. start/end in ms from the start of the root span; check recomputes durations, exclusive time and shares. */
export const SPANS = [
  { name: "checkout.order", id: "3a91c0d27e5b4f68", parent: null, start: 0, end: 1800 },
  { name: "inventory.check", id: "5e20b7c1946d0a83", parent: "checkout.order", start: 20, end: 80 },
  { name: "payments.charge", id: "8c14f6a0b39d2e57", parent: "checkout.order", start: 90, end: 1690 },
  { name: "fraud.check", id: "1f6b83d9c0a24e75", parent: "payments.charge", start: 100, end: 160 },
  { name: "bank.authorize", id: "b7e2d41a9c35086f", parent: "payments.charge", start: 170, end: 1670 },
  { name: "db.insert", id: "04d9e6b15a7c3f82", parent: "checkout.order", start: 1700, end: 1760 },
] as const;

/** Cardinality maths used in Step 2. */
export const CARD = { routes: 20, statuses: 5, users: 100000, buckets: 10, extraHistSeries: 2 };

/** Sampling maths used in Step 3 (per second, 1,000 requests per second). */
export const SAMPLING = { rate: 1000, normal: 970, errors: 10, slow: 20, headPct: 10, tailNormalPct: 1, windowSec: 30 };

const tp = (spanId: string, traceId = TRACE_ID) => `00-${traceId}-${spanId}-01`;

/** Lets a long name or id wrap at a sensible point on a phone; the zero-width space is invisible. */
const soft = (s: string) => s.replace(/\.(?=[a-z])/g, ".\u200b").replace(/[0-9a-f]{16}(?=[0-9a-f])/g, "$&\u200b");

export const TRACE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One slow order as a trace (illustrative)",
  pace: 3.2,
  vars: [
    { id: "span", label: "Span (own id)", text: true },
    { id: "parent", label: "Parent span", text: true },
    { id: "time", label: "Time", text: true },
    { id: "header", label: "traceparent sent", text: true },
  ],
  frames: [
    {
      vars: {
        span: soft("checkout.order · 3a91c0d27e5b4f68"),
        parent: soft("none (root)"),
        time: "0 to 1,800 ms",
        header: "not sent yet",
      },
      hot: "span",
      note: "The alert fired, so we open the trace of one slow order. <b>Checkout</b> starts the trace: a <b>trace id</b> (32 hex characters) and a <b>root span</b> with a 16-hex span id. It lasts <b>1,800 ms</b>.",
    },
    {
      vars: {
        span: soft("inventory.check · 5e20b7c1946d0a83"),
        parent: soft("checkout.order"),
        time: "20 to 80 ms = 60 ms",
        header: tp("3a91c0d27e5b4f68"),
      },
      hot: "header",
      note: "<b>HTTP hop</b>: checkout adds a <code>traceparent</code> header: <b>00</b> (version), the trace id, the <b>caller's span id</b> (it becomes the parent), <b>01</b> (the sampled flag: record this trace; with tail sampling the final keep or drop is decided later at the collector). Inventory reads it and starts a child span.",
    },
    {
      vars: {
        span: soft("payments.charge · 8c14f6a0b39d2e57"),
        parent: soft("checkout.order"),
        time: "90 to 1,690 ms = 1,600 ms",
        header: tp("3a91c0d27e5b4f68"),
      },
      hot: "header",
      note: "<b>Queue hop</b>: checkout puts the charge on the payment queue, copies the same header into the message attributes, and waits for the reply, so the root span stays open until 1,690 ms. The worker reads the header from the message, so its span joins the same trace.",
    },
    {
      vars: {
        span: soft("fraud.check · 1f6b83d9c0a24e75"),
        parent: soft("payments.charge"),
        time: "100 to 160 ms = 60 ms",
        header: tp("8c14f6a0b39d2e57"),
      },
      hot: "parent",
      note: "Payments calls the fraud check over HTTP. The header now carries <b>payments.charge's</b> span id, so the parent is payments.charge, not checkout. That is how the tree is built.",
    },
    {
      vars: {
        span: soft("bank.authorize · b7e2d41a9c35086f"),
        parent: soft("payments.charge"),
        time: "170 to 1,670 ms = 1,500 ms",
        header: tp("8c14f6a0b39d2e57"),
      },
      hot: "time",
      tone: "bad",
      note: "The bank call is the long bar: <b>1,500 ms</b>, starting right after the fraud check. It is a child of payments.charge.",
    },
    {
      vars: {
        span: soft("db.insert · 04d9e6b15a7c3f82"),
        parent: soft("checkout.order"),
        time: "1,700 to 1,760 ms = 60 ms",
        header: tp("3a91c0d27e5b4f68"),
      },
      hot: "span",
      note: "After the charge returns, checkout saves the order: a <b>60 ms</b> child of the root. The waterfall is complete.",
    },
    {
      vars: {
        span: soft("bank.authorize · b7e2d41a9c35086f"),
        parent: soft("payments.charge"),
        time: "1,500 of 1,800 ms = 83%",
        header: "not sent",
      },
      hot: "time",
      tone: "good",
      note: "<b>Reading it</b>: bank.authorize is <b>1,500 of 1,800 ms (83%)</b>. <b>Exclusive time</b> is a span's total minus its children. payments.charge: 1,600 − 60 − 1,500 = <b>40 ms</b>. So the fix is not in payments code.",
    },
    {
      vars: {
        span: soft("bank.authorize log lines"),
        parent: soft("trace_id " + TRACE_ID),
        time: "timeout 1,000 ms, then retry 500 ms",
        header: "not sent",
      },
      hot: "time",
      note: "The trace says <b>where</b>. Search the logs by this trace id for <b>why</b>: the bank call hit a <b>1,000 ms timeout</b>, then a retry took <b>500 ms</b>. 1,000 + 500 = 1,500 ms.",
    },
    {
      vars: {
        span: soft("payments.charge · 8c14f6a0b39d2e57"),
        parent: soft("none: a new trace " + NEW_TRACE_ID),
        time: "90 to 1,690 ms, in another trace",
        header: "missing at the queue",
      },
      hot: "parent",
      tone: "bad",
      note: "<b>Replay</b>: remove the header at the queue hop. The worker finds no context and starts a <b>new trace id</b>. The checkout waterfall now has a gap from 90 to 1,690 ms, and the slow span is in a different trace. Always propagate across queues.",
    },
  ],
};

export const SAMPLING_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Which traces do we keep? (illustrative, 1,000 requests per second)",
  nodes: [
    { id: "app", label: "Services", sub: "all spans", color: "client" },
    { id: "coll", label: "Collector", color: "lb" },
    { id: "store", label: "Trace store", color: "db" },
  ],
  paths: [
    { id: "keepN", label: "Normal request, trace kept", weight: 97, hops: ["app", "coll", "store"], ms: 100, tone: "good" },
    { id: "dropN", label: "Normal request, trace dropped", weight: 873, hops: ["app", "coll"], ms: 100, tone: "good" },
    { id: "keepI", label: "Error or slow request, trace kept", weight: 3, hops: ["app", "coll", "store"], ms: 100, tone: "warn" },
    { id: "dropI", label: "Error or slow request, trace dropped", weight: 27, hops: ["app", "coll"], ms: 100, tone: "bad" },
  ],
  counters: [
    { label: "Traces kept (% of requests)", value: { path: ["keepN", "keepI"], as: "pct" } },
    { label: "Errors and slow traces kept (% of requests)", value: { path: "keepI", as: "pct" } },
    { label: "Errors and slow traces lost (% of requests)", value: { path: "dropI", as: "pct" }, warnAbove: 1 },
  ],
  switches: [
    {
      id: "head",
      label: "Head sampling 10%",
      weights: { keepN: 97, dropN: 873, keepI: 3, dropI: 27 },
      note: "Decide at the <b>start</b>, blind to the outcome: keep <b>100 of 1,000</b> traces per second (10%). Of the <b>30</b> errors and slow ones per second, only about <b>3</b> are kept, so <b>27</b> are lost.",
    },
    {
      id: "tail",
      label: "Tail sampling",
      weights: { keepN: 9.7, dropN: 960.3, keepI: 30, dropI: 0 },
      note: "Decide at the <b>end</b>: keep all <b>10</b> errors, all <b>20</b> slow, and 1% of the <b>970</b> normal (<b>9.7</b>) = <b>39.7 traces per second</b> (3.97%). All <b>30</b> interesting ones kept. The collector buffers <b>30,000</b> traces (1,000 per second × a 30 s window).",
    },
  ],
  rate: 6,
  scale: "1 dot stands for many requests",
};

export const observabilityLesson: Lesson = {
  slug: "observability-logs-metrics-tracing",
  title: "Observability: Logging, Metrics & Distributed Tracing",
  subtitle:
    "How to go from a 2 AM alert to the exact root cause across 50 services — using metrics to alert, traces to locate, and logs to explain.",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Know which signal to open first: Metrics (Alert), Traces (Locate), and Logs (Explain)",
    "Pick Counters, Gauges, and Histograms, avoid high-cardinality label traps, and apply RED (Rate, Errors, Duration) & USE (Utilization, Saturation, Errors)",
    "Read a trace waterfall, compute exclusive time, and pass the W3C (World Wide Web Consortium) traceparent header across HTTP (Hypertext Transfer Protocol) and queues",
    "Compare head sampling vs tail sampling with real throughput and collector buffer numbers",
    "Emit structured JSON (JavaScript Object Notation) logs with trace_id (trace identifier), scrub secrets/PII (Personally Identifiable Information), and route through an OpenTelemetry (OTel) collector",
    "Choose the right observability setup for real incidents and explain the full flow in an interview",
  ],
  steps: [
    base({
      short: "3 Signals",
      tag: "PROBLEM",
      title: "Checkout is slow at 2:10 AM: which of the 3 signals do you open first?",
      scene: {
        kind: "obs-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "The 3 signals",
        moments: [
          {
            label: "1 · Metrics (Alert)",
            html: true,
            text:
              rpPill("Open 1st · Cheapest", "ok") +
              rpFlow("50 services", "Checkout p99 high → Page!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A car's <b>dashboard warning light</b>. It flashes immediately to say <i>something is wrong</i>, without telling you which bolt came loose under the hood.",
              ) +
              rpCard(
                "what",
                "What metrics answer",
                "<b>Is something wrong right now?</b> Metrics are tiny numbers recorded over time (requests/sec, error %, and <b>p99 latency</b> — the 99th percentile, meaning the slowest 1% of requests) checked against your <b>SLO</b> (Service Level Objective). Because they are just numbers, they are super cheap to store and fast to alert on.",
              ) +
              rpCard(
                "why",
                "Monitoring vs Observability",
                "<b>Monitoring</b> checks questions you charted in advance (like checkout p99). <b>Observability</b> means you can also ask brand-new questions from traces and logs without shipping new code first.",
              ),
          },
          {
            label: "2 · Traces (Locate)",
            html: true,
            text:
              rpPill("Open 2nd · Finds WHERE", "info") +
              rpFlow("Slow order (1,800 ms)", "bank.authorize = 1,500 ms (83%)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>package tracking timeline</b>. It shows every warehouse your parcel passed through and reveals it sat stuck in one sorting center for 3 days.",
              ) +
              rpCard(
                "what",
                "What traces answer",
                "<b>Where in our 50 services did the time go?</b> A trace follows one request end to end as a tree of timed steps called <b>spans</b> (each span is one operation like <code>inventory.check</code> or <code>bank.authorize</code>).",
              ) +
              rpCard(
                "bad",
                "Cost driver to watch",
                "Traces cost by <b>spans kept</b>. Storing every trace at high traffic gets expensive fast, so teams sample which traces to save.",
              ),
          },
          {
            label: "3 · Logs (Explain)",
            html: true,
            text:
              rpPill("Open 3rd · Finds WHY", "info") +
              rpFlow("Search by trace_id", "1,000 ms timeout + 500 ms retry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>flight black-box transcript</b>. You would never read every line from 50 planes at once—you jump straight to the exact minute the alarm rang.",
              ) +
              rpCard(
                "what",
                "What logs answer",
                "<b>Why did that exact step fail or stall?</b> Logs hold rich structured <b>JSON</b> (JavaScript Object Notation) detail for one event—like the exact error code, timeout duration, or retry count.",
              ) +
              rpCard(
                "good",
                "Golden debugging order",
                "<b>Metric</b> alerts you → <b>Trace</b> points to <code>bank.authorize</code> → copy its <code>trace_id</code> (trace identifier) into <b>Logs</b> to read why. Cost driver: <b>bytes ingested</b>.",
              ),
          },
        ],
      },
      text: ["Click each signal card to see what question it answers, what drives its cost, and when to open it."],
      learned: 1,
    }),
    base({
      short: "Metrics & Alerts",
      tag: "TECHNIQUE",
      title: "Metrics & Alerts: pick the right type, avoid cardinality traps, page on symptoms",
      scene: {
        kind: "obs-metrics",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Metrics & alerts",
        moments: [
          {
            label: "1 · Types (C / G / H)",
            html: true,
            text:
              rpPill("Counter · Gauge · Histogram", "info") +
              rpFlow("Events / levels / latencies", "Rate · Value · p99 buckets", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your car's gauges: a <b>Counter</b> is the odometer (only ticks up), a <b>Gauge</b> is the speedometer (goes up and down), and a <b>Histogram</b> sorts trip times into buckets so you can spot the slowest 1%.",
              ) +
              rpCard(
                "what",
                "When to pick each one",
                "<b>C / G / H</b> stands for <b>Counter</b>, <b>Gauge</b>, and <b>Histogram</b>. Use a <b>Counter</b> for totals like <code>requests_total</code> (you chart its rate). Use a <b>Gauge</b> for current snapshots like <code>db_connections_in_use</code> (database connections in use). Use a <b>Histogram</b> for latency like <code>checkout_duration_seconds</code> so you can compute fleet-wide <b>p99</b> (99th percentile, slowest 1%) across many servers (an average hides slow outliers).",
              ) +
              rpCard(
                "why",
                "Histogram hidden series",
                "A <b>series</b> is one timeline of numbers tracked over time. One histogram stores <b>10 buckets</b> (including <code>+Inf</code>, a catch-all bucket for anything slower than the top limit) plus a <code>sum</code> and a <code>count</code> = <b>12 series</b> per label combo. For <code>20×5=100</code> route/status combos, that is <code>100 × 12 = 1,200</code> series.",
              ),
          },
          {
            label: "2 · Cardinality Trap",
            html: true,
            text:
              rpPill("Never put user_id in labels!", "bad") +
              rpFlow("20×5=100 series", "Add 100k users → 10,000,000!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Creating a brand-new <b>Excel spreadsheet tab for every customer who ever visits your store</b>—your laptop freezes before lunchtime!",
              ) +
              rpCard(
                "what",
                "What is cardinality?",
                "<b>Cardinality</b> simply means how many unique combinations of label values a metric creates. Every label multiplies the total series held in <b>RAM</b> (Random Access Memory): <code>20 routes × 5 statuses = 100</code> series (or <code>1,200</code> for a 12-series histogram).",
              ) +
              rpCard(
                "bad",
                "How bills explode overnight",
                "Add <code>user_id</code> (user identifier) with 100,000 users and <code>100 × 100,000 = 10,000,000</code> series! Keep unbounded identifiers (IDs like <code>user_id</code>, <code>order_id</code>, email) out of metric labels—put them in <b>logs</b> and <b>trace attributes</b> instead.",
              ),
          },
          {
            label: "3 · RED & USE",
            html: true,
            text:
              rpPill("Two easy checklists", "ok") +
              rpFlow("RED (Services) + USE (Resources)", "Complete dashboard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a restaurant from two angles: <b>RED</b> watches the <i>front dining room</i> (orders/min, wrong orders, wait time), while <b>USE</b> checks the <i>kitchen ovens</i> (how full, pans waiting, broken burners).",
              ) +
              rpCard(
                "what",
                "RED (for services like Checkout)",
                "<b>R</b>ate (orders per second), <b>E</b>rrors (failed request share), and <b>D</b>uration (p99 — 99th percentile response time). Start every new microservice dashboard with these three.",
              ) +
              rpCard(
                "good",
                "USE (for resources like database pools & CPU)",
                "<b>U</b>tilization (% busy, like database (DB) connections in use or CPU — Central Processing Unit), <b>S</b>aturation (work queued waiting for a slot), and <b>E</b>rrors (connection timeouts or hardware faults).",
              ),
          },
          {
            label: "4 · Symptom Alerts",
            html: true,
            text:
              rpPill("Wake humans only for user pain", "ok") +
              rpFlow("Checkout p99 burn rate", "Page on-call! (not CPU 85%)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Only calling the doctor when you <b>actually feel sick</b>—not every time your heart rate hits 85% while climbing the stairs!",
              ) +
              rpCard(
                "what",
                "Symptom vs Cause",
                "A <b>symptom</b> is what customers feel (<code>checkout p99 burn rate</code> — how fast you are burning through your <b>p99</b>, 99th percentile, <b>SLO</b> — Service Level Objective — budget, or checkout errors rising). A <b>cause</b> is an internal reading like <code>CPU (Central Processing Unit) at 85%</code>.",
              ) +
              rpCard(
                "bad",
                "Why paging on CPU 85% hurts",
                "CPU (Central Processing Unit) can sit at 85% while every shopper checks out smoothly (false alarm at 3 AM = alert fatigue). Conversely, checkout can stall on a slow bank <b>API</b> (Application Programming Interface) while CPU sits at 10%! Put causes on dashboards; page on symptoms.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Metrics & Alerts: From Fast Counters to Calm On-Call Pages",
        subtitle: "Collect cheap bounded signals, chart RED (Rate, Errors, Duration) & USE (Utilization, Saturation, Errors), and page only when customers feel pain.",
        chain: ["Count fast signals", "Avoid user_id tags", "Apply RED / USE", "Page on symptoms"],
        items: [
          {
            badge: "Types",
            label: "Pick Counter, Gauge, or Histogram (12 series each)",
            detail: "Counters track rates, Gauges track levels, Histograms store 10 buckets + sum + count so p99 (99th percentile, slowest 1%) merges cleanly across hosts.",
            tone: "info",
          },
          {
            badge: "Labels",
            label: "Keep labels bounded (20×5=100, never 10,000,000)",
            detail: "Adding user_id multiplies series by 100,000× and blows up RAM (Random Access Memory) and bills. Put identifiers (IDs) in logs and traces.",
            tone: "bad",
          },
          {
            badge: "Dashboards",
            label: "Chart RED for services, USE for resources",
            detail: "RED (Rate, Errors, Duration) watches user-facing APIs (Application Programming Interfaces); USE (Utilization, Saturation, Errors) watches database (DB) pools and machines.",
            tone: "ok",
          },
          {
            badge: "Alerts",
            label: "Page on checkout p99 burn rate, not CPU 85%",
            detail: "Symptoms like p99 (99th percentile) SLO (Service Level Objective) burn wake engineers when users hurt; causes like CPU (Central Processing Unit) stay on dashboards.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→4 to master metric types, cardinality math, RED/USE, and symptom-based alerting."],
      learned: 2,
    }),
    base({
      short: "Tracing",
      tag: "TECHNIQUE",
      title: "Distributed Tracing: follow one slow order across services, queues, and samplers",
      scene: {
        kind: "obs-tracing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Distributed tracing",
        moments: [
          {
            label: "1 · Trace Waterfall",
            html: true,
            text:
              rpPill("1,800 ms total order", "info") +
              rpFlow("checkout.order (root)", "5 child spans in one tree", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant kitchen ticket timeline</b>. One order number links the salad prep, steak grill, and plating into one side-by-side chart so you see how long each station took.",
              ) +
              rpCard(
                "what",
                "Trace Identifier (ID) vs Span ID",
                "When checkout starts, it mints one shared 32-hex (32 hexadecimal characters) <b>trace_id</b> (trace identifier) and a 16-hex (16 hexadecimal characters) <b>root span</b> (<code>checkout.order</code>, 0 to <code>1,800 ms</code>). Every downstream call creates a child <b>span</b> (a single timed operation) pointing back to its parent span ID.",
              ) +
              rpCard(
                "why",
                "How the tree stays connected",
                "<code>inventory.check</code> (60 ms), <code>payments.charge</code> (1,600 ms), and <code>db.insert</code> (60 ms) all report <code>checkout.order</code> as parent. Inside payments, <code>fraud.check</code> (60 ms) and <code>bank.authorize</code> (1,500 ms) report <code>payments.charge</code> as parent.",
              ),
          },
          {
            label: "2 · Find the Bottleneck",
            html: true,
            text:
              rpPill("1,500 ms = 83% in bank", "bad") +
              rpFlow("payments.charge (1,600 ms)", "Exclusive time = 40 ms!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A travel agent who took <b>60 minutes</b> to book your flight—but spent <b>58 minutes on hold with the airline</b>. The agent's own work was only 2 minutes!",
              ) +
              rpCard(
                "what",
                "What is exclusive time?",
                "<b>Exclusive time</b> (self time) is a span's total duration minus the time spent waiting on its children. For <code>payments.charge</code>: <code>1,600 − 60 − 1,500 = 40 ms</code>.",
              ) +
              rpCard(
                "good",
                "Why this saves hours of debugging",
                "A fresher sees <code>payments.charge</code> at 1,600 ms and starts profiling payments code. Exclusive time proves payments only did <b>40 ms</b> of work—<code>bank.authorize</code> took <b>1,500 ms = 83%</b> of the <code>1,800 ms</code> order (a 1,000 ms timeout + 500 ms retry)!",
              ),
          },
          {
            label: "3 · Queue traceparent",
            html: true,
            text:
              rpPill("W3C traceparent header", "warn") +
              rpFlow("HTTP + Queue msg", "00-traceId-callerSpanId-01", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Taping the <b>exact same order ticket onto a box before putting it on a conveyor belt</b>. If the ticket falls off on the belt, the worker on the other side has no idea which customer's order it belongs to!",
              ) +
              rpCard(
                "what",
                "What is W3C traceparent?",
                "<b>W3C</b> (World Wide Web Consortium, the open web standards body) defines a standard pass-along header called <b>traceparent</b>: <code>00-&lt;trace_id&gt;-&lt;caller_span_id&gt;-01</code>, where <code>00</code> is the format version and <code>01</code> is the sampled flag (telling services to record this trace). Every service reads it, sets the caller's span as its parent, and passes its own span ID onward.",
              ) +
              rpCard(
                "bad",
                "The #1 broken-trace bug",
                "<b>HTTP</b> (Hypertext Transfer Protocol) libraries propagate <code>traceparent</code> automatically, but <b>message queues do not</b> unless you copy it into message attributes! Drop it at the payment queue and the worker starts a brand-new trace ID—leaving a giant mystery gap from 90 to 1,690 ms.",
              ),
          },
          {
            label: "4 · Sampling (Head vs Tail)",
            html: true,
            text:
              rpPill("Tail keeps 30/30 errors & slow", "ok") +
              rpFlow("1,000 req/s (30 bad/slow)", "Head: 3 kept · Tail: 30 kept!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Head sampling</b> is picking 10% of exam papers to grade <i>before</i> anyone writes an answer—you miss 90% of the failing papers. <b>Tail sampling</b> waits until exams finish, keeps <i>every</i> failing paper, plus 1% of passing ones!",
              ) +
              rpCard(
                "what",
                "Numbers at 1,000 req/s",
                "Suppose <code>1,000 req/s</code> (requests per second) = 970 normal + 10 errors + 20 slow (30 interesting/s). <b>Head sampling (10%)</b> decides at the start: keeps <b>100/s</b> total, but only <b>3 kept</b> and <b>27 lost</b> of the 30 interesting traces!",
              ) +
              rpCard(
                "good",
                "Tail sampling & its trade-off",
                "<b>Tail sampling</b> decides at the end: keeps all <b>30 kept / 0 lost</b> + 1% of 970 normal (9.7) = <b>39.7/s</b> stored (60% cheaper!). The cost: every span of a trace must route to the same collector, which keeps <b>30,000 buffered</b> traces in <b>RAM</b> (Random Access Memory, <code>1,000 req/s × 30 s</code> window).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Distributed Tracing: From Root Span to Tail-Sampled Storage",
        subtitle: "Connect every HTTP (Hypertext Transfer Protocol) and queue hop with traceparent, spot exclusive time, and keep 100% of error traces.",
        chain: ["Assign trace_id", "Pass traceparent", "Spot slow span", "Tail-sample errors"],
        items: [
          {
            badge: "Start",
            label: "Checkout creates 32-hex trace_id and root span (1,800 ms)",
            detail: "Every downstream operation becomes a child span with its own 16-hex span identifier (ID).",
            tone: "info",
          },
          {
            badge: "Propagate",
            label: "Carry W3C (World Wide Web Consortium) traceparent over HTTP and queue attributes",
            detail: "Without copying traceparent into queue message headers, workers start an orphan trace and hide the delay.",
            tone: "warn",
          },
          {
            badge: "Analyze",
            label: "Check exclusive time: bank.authorize = 1,500 ms (83%), payments = 40 ms",
            detail: "Subtract child spans from parent spans so you fix the real bottleneck instead of an innocent caller.",
            tone: "bad",
          },
          {
            badge: "Sample",
            label: "Tail-sample at the collector: 39.7/s kept, 30/30 interesting, 0 lost",
            detail: "Beats 10% head sampling (100/s kept, 27 lost), at the cost of buffering 30,000 traces for 30 s.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→4 to read the waterfall, compute exclusive time, fix queue context, and compare sampling."],
      learned: 3,
    }),
    base({
      short: "Logs & Pipeline",
      tag: "TECHNIQUE",
      title: "Structured Logs & OpenTelemetry Pipeline: searchable, safe, and cost-tiered",
      scene: {
        kind: "obs-logs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Logs & pipeline",
        moments: [
          {
            label: "1 · Structured JSON",
            html: true,
            text:
              rpPill("Searchable by trace_id", "ok") +
              rpFlow("order_id o-48213", "JSON + level + trace_id", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Filing receipts in <b>labeled folders with an order number</b> instead of dumping loose handwritten sticky notes into one giant cardboard box.",
              ) +
              rpCard(
                "what",
                "What a great log line looks like",
                "Emit <b>structured JSON</b> (JavaScript Object Notation) with <code>level</code>, <code>service</code>, <code>trace_id</code> (trace identifier), and safe identifiers (IDs) like <code>order_id: \"o-48213\"</code>—e.g. <code>{\"level\":\"WARN\",\"service\":\"payments\",\"trace_id\":\"" +
                  TRACE_ID +
                  "\",\"order_id\":\"o-48213\",\"msg\":\"bank timeout after 1000 ms, retry 500 ms\"}</code>.",
              ) +
              rpCard(
                "good",
                "Log levels in production",
                "Always keep <code>ERROR</code> and <code>WARN</code>. Keep <code>DEBUG</code> off or tightly sampled in production so noisy chatter does not burn your byte budget.",
              ),
          },
          {
            label: "2 · Scrub Secrets / PII",
            html: true,
            text:
              rpPill("Zero PII in logs!", "bad") +
              rpFlow("Card / token / email", "Scrubbed at SDK + Collector", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a customer's <b>order receipt number (#o-48213)</b> on the kitchen ticket—never their full credit card number, password, or home address!",
              ) +
              rpCard(
                "what",
                "What is PII?",
                "<b>PII (Personally Identifiable Information)</b> is any private detail that identifies a person—emails, phone numbers, card numbers, or bearer auth tokens. Never dump raw <b>HTTP</b> (Hypertext Transfer Protocol) request bodies into logs.",
              ) +
              rpCard(
                "bad",
                "Why leaks are hard to undo",
                "Logs get copied across clusters, dashboards, and backups for weeks or months. Log safe IDs like <code>o-48213</code> only, and run automatic redaction rules in both the <b>SDK</b> (Software Development Kit — the library inside your app) and the collector as a safety net.",
              ),
          },
          {
            label: "3 · OpenTelemetry",
            html: true,
            text:
              rpPill("One SDK · 50 services", "ok") +
              rpFlow("50 services → OTel Collector", "Metrics · Traces · Logs stores", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using <b>one universal USB-C cable and a central power strip</b> for 50 devices—instead of wiring 50 different proprietary chargers straight into the wall!",
              ) +
              rpCard(
                "what",
                "What is OpenTelemetry?",
                "<b>OpenTelemetry (OTel)</b> is a free, vendor-neutral open-source standard (<b>SDK</b>, Software Development Kit + collector) for emitting metrics, traces, and logs in one shared wire format called <b>OTLP</b> (OpenTelemetry Protocol).",
              ) +
              rpCard(
                "good",
                "Why route through a Collector?",
                "Instead of putting vendor <b>API</b> (Application Programming Interface) keys, retry loops, redaction, and tail sampling inside all <b>50 services</b>, one central Collector batches, scrubs <b>PII</b> (Personally Identifiable Information), samples, and exports—so you can swap storage vendors without touching app code.",
              ),
          },
          {
            label: "4 · Hot / Warm / Cold",
            html: true,
            text:
              rpPill("Tiered retention saves $$$", "ok") +
              rpFlow("Hot (days) → Warm (weeks)", "Cold archive (months)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keep <b>today's groceries on the kitchen counter (Hot)</b>, this month's cans in the <b>pantry (Warm)</b>, and old tax folders in a <b>cheap basement box (Cold)</b>.",
              ) +
              rpCard(
                "what",
                "Match storage speed to age",
                "<b>Hot</b> (fast <b>SSD</b> — Solid-State Drive, days): live incident queries. <b>Warm</b> (cheaper disk, weeks): postmortems and recent trends. <b>Cold</b> (object storage like Amazon <b>S3</b> — Simple Storage Service, months): cheap compliance archives.",
              ) +
              rpCard(
                "why",
                "Keep metrics longest",
                "Metrics are tiny aggregated numbers, so you can afford to keep them for months or a year. Raw logs and full trace spans are huge—keep them hot for days, sample aggressively, then roll them to warm and cold.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Logs & Pipeline: Safe JSON Through OpenTelemetry to Tiered Storage",
        subtitle: "Connect logs to traces via trace_id (trace identifier), scrub PII (Personally Identifiable Information) in one place, and control storage cost with Hot → Warm → Cold tiers.",
        chain: ["Emit JSON + trace_id", "Scrub PII", "OTel collector", "Hot → Warm → Cold"],
        items: [
          {
            badge: "Emit",
            label: "Write structured JSON (JavaScript Object Notation) with level, service, trace_id, and order_id o-48213",
            detail: "One click jumps from a slow trace span directly to its exact log lines.",
            tone: "info",
          },
          {
            badge: "Scrub",
            label: "Block secrets and PII (Personally Identifiable Information: cards, tokens, emails)",
            detail: "Never log full request payloads; enforce redaction in both the SDK (Software Development Kit) and collector.",
            tone: "bad",
          },
          {
            badge: "Collect",
            label: "50 services export via OpenTelemetry (OTel) SDK (Software Development Kit) to one Collector",
            detail: "Centralizes batching, retries, tail sampling, and PII scrubbing without vendor lock-in.",
            tone: "ok",
          },
          {
            badge: "Retain",
            label: "Age data from Hot (days) → Warm (weeks) → Cold (months)",
            detail: "Keep tiny metrics longest; keep bulky logs and traces hot only while actively needed.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→4 to structure safe logs, wire OpenTelemetry across 50 services, and tier retention."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right observability move for each real-world situation",
      scene: {
        kind: "obs-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right move",
        moments: [
          {
            label: "1 · New service launch",
            html: true,
            text:
              rpPill("RED + USE + Symptom alert", "ok") +
              rpFlow("New recs service", "RED/USE dashboards + p99 burn alert", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Installing a <b>smoke detector and dashboard gauges</b> before moving into a new house—essential baseline safety on day one.",
              ) +
              rpCard(
                "what",
                "Best fit",
                "Ship <b>RED</b> metrics (Rate, Errors, Duration) for the service, <b>USE</b> metrics (Utilization, Saturation, Errors) for its database (DB) pool, and one symptom alert on its <b>p99</b> (99th percentile, slowest 1%) <b>SLO</b> (Service Level Objective) burn rate—not <b>CPU</b> (Central Processing Unit) 85%.",
              ) +
              rpCard(
                "why",
                "Trade-off & when to expand",
                "You accept that unknown deep bottlenecks wait for traces. If this new service calls many downstream services, turn on OpenTelemetry tracing from day one.",
              ),
          },
          {
            label: "2 · Intermittent errors",
            html: true,
            text:
              rpPill("Tail sampling + trace_id logs", "ok") +
              rpFlow("1% random fails (10/s)", "Keep 30/30 bad + read JSON logs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Setting a dashcam to <b>automatically save every clip where the brakes slam hard</b> instead of recording random 10% snippets and hoping you got lucky.",
              ) +
              rpCard(
                "what",
                "Best fit",
                "Use <b>tail sampling</b> at the collector so 100% of the 10 error/s and 20 slow/s traces are kept (39.7/s total, 0 lost), then jump via <code>trace_id</code> (trace identifier) to the exact <b>JSON</b> (JavaScript Object Notation) error log.",
              ) +
              rpCard(
                "bad",
                "Trade-off to accept",
                "Every span of a trace must route to the same collector, which needs <b>RAM</b> (Random Access Memory) for <b>30,000 buffered</b> traces (30 s window). If RAM is tight, keep head sampling plus error-only logs.",
              ),
          },
          {
            label: "3 · Cost blow-up",
            html: true,
            text:
              rpPill("Drop the unbounded label!", "bad") +
              rpFlow("10,000,000 series", "Remove user_id → back to 100!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Deleting 100,000 individual customer tabs from your summary spreadsheet so it opens in 1 second again!",
              ) +
              rpCard(
                "what",
                "Best fit",
                "Someone added <code>user_id</code> (user identifier) to <code>requests_total</code>, multiplying <code>20×5=100</code> series into <b>10,000,000</b> series. Drop the label immediately and keep <code>user_id</code> only in logs and trace attributes.",
              ) +
              rpCard(
                "why",
                "Trade-off to accept",
                "You can no longer draw a per-user <b>Prometheus</b> (a metrics database) chart. If you need to find top heavy users, query structured logs or sampled traces instead.",
              ),
          },
          {
            label: "4 · Cross-queue delay",
            html: true,
            text:
              rpPill("Propagate traceparent", "warn") +
              rpFlow("Checkout → Queue → Worker", "Copy header into msg attributes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sticking the <b>same tracking barcode</b> onto the box before dropping it on the warehouse conveyor so the next scanner connects the journey.",
              ) +
              rpCard(
                "what",
                "Best fit",
                "Copy the <b>W3C</b> (World Wide Web Consortium) <code>traceparent</code> header into the queue message attributes on send, and extract it in the payment worker so its span joins the same trace and reveals the exact queue wait.",
              ) +
              rpCard(
                "why",
                "Trade-off & fallback",
                "Requires a small wrapper in every producer and consumer. If a legacy vendor queue strips custom attributes, place <code>traceparent</code> inside a metadata field in the message body.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see the winning observability architecture and the trade-off you accept."],
      learned: 5,
    }),
    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Observability cleanly in a System Design interview",
      scene: {
        kind: "obs-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview cheat sheet",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch", "ok") +
              rpFlow("Metric (Alert) → Trace (Locate)", "Logs by trace_id (Explain)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A hospital triage: the <b>heart monitor beeps</b> (Metric), the <b>X-ray pinpoints the exact bone</b> (Trace), and the <b>lab report explains why</b> (Log).",
              ) +
              rpCard(
                "what",
                "Say this in 30 seconds",
                "<i>“Across 50 services, I use one OpenTelemetry (OTel) SDK (Software Development Kit) and Collector feeding three stores. Metrics alert me on user symptoms like checkout p99 (99th percentile, slowest 1%) SLO (Service Level Objective) burn rate, traces locate the slow span (like bank.authorize taking 1,500 ms = 83% of 1,800 ms while payments exclusive time is only 40 ms), and structured JSON (JavaScript Object Notation) logs searched by trace_id (trace identifier) explain why—with zero PII (Personally Identifiable Information).”</i>",
              ) +
              rpCard(
                "good",
                "Guardrails that impress interviewers",
                "Keep metric labels bounded, pass <code>traceparent</code> across <b>HTTP</b> (Hypertext Transfer Protocol) and queues, use tail sampling for errors/slow requests, and tier retention Hot → Warm → Cold.",
              ),
          },
          {
            label: "Q1 · 3 Signals",
            html: true,
            text:
              rpPill("Cheap → Narrow → Detailed", "info") +
              rpFlow("Metrics → Traces → Logs", "Series · Spans · Bytes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Zooming in on Google Maps: start with the <b>city traffic color</b> (Metric), click the <b>red highway stretch</b> (Trace), then read the <b>exact accident report</b> (Log).",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Metrics tell me something is wrong and cost by series count. Traces tell me which service and span is slow and cost by spans kept. Logs tell me why it failed and cost by bytes ingested. I always open them in that order—cheapest and broadest first.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never start by <b>grepping</b> (text-searching) raw logs across 50 services—it is slow, expensive, and loses the cross-service request timeline.",
              ),
          },
          {
            label: "Q2 · Cardinality",
            html: true,
            text:
              rpPill("100 vs 10,000,000 series", "bad") +
              rpFlow("Bounded labels only", "Put user_id in logs & traces", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Grouping store sales by <b>20 aisles × 5 payment types (100 rows)</b> instead of creating a separate live counter for every single shopper who walks in!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Every metric label multiplies total time series. 20 routes × 5 statuses is 100 series (1,200 for a 12-series histogram). Adding user_id (user identifier) with 100,000 users explodes that to 10,000,000 series in RAM (Random Access Memory). Unbounded identifiers (IDs) belong in logs and trace attributes, never metric labels.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "High-cardinality metric explosions are one of the fastest ways to crash Prometheus or double a cloud monitoring bill overnight.",
              ),
          },
          {
            label: "Q3 · Head vs Tail",
            html: true,
            text:
              rpPill("3 kept vs 30 kept", "ok") +
              rpFlow("1,000 req/s", "Tail: 39.7/s kept, 30,000 buffered", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Waiting until a soccer match ends so you save <b>every goal highlight</b> (Tail) instead of filming a random 10% of the game and missing 90% of the goals (Head)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“At 1,000 req/s with 30 errors/slow per second, 10% head sampling stores 100/s but only keeps 3 bad traces and loses 27. Tail sampling waits until the end, keeps all 30 bad traces plus 1% of normal (39.7/s total, 0 lost)—at the cost of routing all spans of a trace to one collector buffering 30,000 traces for 30 s.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Forgetting to mention the trade-off! Always name the <b>stateful</b> collector (one that holds spans in <b>RAM</b> — Random Access Memory — for 30 s) routing every span by <code>trace_id</code>.",
              ),
          },
          {
            label: "Q4 · Queue Context",
            html: true,
            text:
              rpPill("Never drop traceparent", "warn") +
              rpFlow("Queue msg attributes", "Worker joins same trace ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Passing the <b>same baton in a relay race</b>—if the runner drops it at the handoff zone, the stopwatch breaks and the next runner starts a brand-new timer!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Over HTTP (Hypertext Transfer Protocol), SDKs (Software Development Kits) attach the W3C (World Wide Web Consortium) traceparent header automatically. Across an async queue, the producer must explicitly copy traceparent into message attributes and the consumer worker must extract it—otherwise the worker mints a new trace ID and your waterfall shows a blank gap.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus detail",
                "Mention that keeping the same <code>trace_id</code> (trace identifier) also lets you jump straight from the worker's span to its structured <b>JSON</b> (JavaScript Object Notation) log for order <code>o-48213</code>.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and click Q1→Q4 to rehearse the four most common observability follow-ups."],
      learned: 6,
    }),
  ],
};
