import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Observability: Logging, Metrics & Distributed Tracing. The candidate leaves able to say which signal to open first for a slow
 * checkout (metric, then trace, then log), compute label cardinality, apply RED and USE, read a trace waterfall and explain
 * traceparent propagation over HTTP and a queue, compare head and tail sampling with numbers, and describe the pipeline and log hygiene.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 exchanges + explain · 4 PrepSim trace · 5 PrepSim live ·
 * 6 exchanges + explain · 7 compare · 8 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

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

/** Cardinality maths used in step 3. */
export const CARD = { routes: 20, statuses: 5, users: 100000, buckets: 10, extraHistSeries: 2 };

/** Sampling maths used in step 5 (per second, 1,000 requests per second). */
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

const exchanges = {
  monitoring: {
    name: "Monitoring",
    caller: "On-call engineer",
    service: "Dashboard and alert",
    messages: [
      { direction: "send", label: "Is checkout p99 over budget?" },
      { direction: "receive", label: "Yes · alert fired at 02:10 · a question we charted in advance" },
    ],
    takeaway: "Monitoring answers questions you wrote down before the incident.",
  },
  observability: {
    name: "Observability",
    caller: "On-call engineer",
    service: "Traces and logs",
    messages: [
      { direction: "send", label: "Why was this one order slow?" },
      { direction: "receive", label: "bank.authorize took 1,500 ms · nobody built a chart for that" },
    ],
    takeaway: "Observability lets you ask a new question from data you already emit, without shipping new code first.",
  },
  labels: {
    name: "Bounded labels",
    caller: "Checkout",
    service: "Metrics store",
    messages: [
      { direction: "send", label: "requests_total{route, status}" },
      { direction: "receive", label: "20 routes × 5 status = 100 series" },
    ],
    takeaway: "Every label value multiplies the number of series stored.",
  },
  userId: {
    name: "Adding user_id",
    caller: "Checkout",
    service: "Metrics store",
    messages: [
      { direction: "send", label: "requests_total{route, status, user_id}" },
      { direction: "receive", label: "100 × 100,000 users = 10,000,000 series · memory and cost alarm" },
    ],
    takeaway: "Unbounded values such as user_id belong in logs and trace attributes, not metric labels.",
  },
  alert: {
    name: "Page on the symptom",
    caller: "Alert rule",
    service: "On-call pager",
    messages: [
      { direction: "send", label: "checkout p99 burn rate above threshold" },
      { direction: "receive", label: "Page: users are slow now · open the trace next" },
    ],
    takeaway: "Page on what users feel. CPU at 85% is a cause to look at, not a reason to wake someone.",
  },
  redact: {
    name: "Log with redaction",
    caller: "Payments service",
    service: "Log pipeline",
    messages: [
      { direction: "send", label: "level WARN · trace_id · order_id · card number removed" },
      { direction: "receive", label: "Stored as JSON · searchable by trace_id · no secrets" },
    ],
    takeaway: "Log the order id, never the card number, token or password.",
  },
  context: {
    name: "Header on a message",
    caller: "Checkout",
    service: "Payment queue",
    messages: [
      { direction: "send", label: "charge order o-48213 · attributes: traceparent" },
      { direction: "receive", label: "Worker reads the header · its span joins the same trace" },
    ],
    takeaway: "A queue message needs the context copied into its attributes, or the trace breaks there.",
  },
} satisfies Record<string, ExchangeDiagram>;

const pipelinePicture: ExchangeDiagram = {
  name: "Pipeline: SDK to collector to stores",
  wide: true,
  topology: {
    width: 600,
    height: 220,
    nodes: [
      [65, 110, "50 services", "SDK"],
      [215, 110, "Collector", "sample, redact"],
      [375, 40, "Metric store", "series"],
      [375, 110, "Trace store", "spans kept"],
      [375, 180, "Log store", "bytes"],
      [530, 40, "Alerts"],
      [530, 150, "Dashboards"],
    ],
    edges: [
      [0, 1, "OTLP"],
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
      [3, 6],
      [4, 6],
    ],
    description:
      "Fifty services send metrics, spans and logs through an SDK to a collector. The collector samples and redacts, then writes to a metric store, a trace store and a log store. Alerts read the metrics. Dashboards read all three.",
  },
  takeaway: "One vendor-neutral SDK and collector, three stores, each with its own retention and cost driver.",
};

const recapDiagrams: ExchangeDiagram[] = [
  pipelinePicture,
  {
    name: "Propagation path",
    topology: {
      nodes: [
        [65, 40, "Checkout", "root span"],
        [282, 40, "Inventory", "child span"],
        [65, 145, "Queue", "header attached"],
        [282, 145, "Payments", "worker"],
      ],
      edges: [
        [0, 1, "HTTP header"],
        [0, 2],
        [2, 3, "msg header"],
      ],
      description:
        "Checkout calls inventory over HTTP with a traceparent header, and sends the charge to the payment queue with the same header in the message. The worker's span stays in the same trace.",
    },
    takeaway: "Same trace id on every hop, and the caller's span id becomes the parent.",
  },
  {
    name: "Sampling at the collector",
    topology: {
      nodes: [
        [65, 40, "Services", "all spans"],
        [282, 40, "Collector", "buffers 30 s"],
        [282, 145, "Trace store", "39.7/s kept"],
      ],
      edges: [
        [0, 1, "by trace id"],
        [1, 2, "keep or drop"],
      ],
      description:
        "Every span of one trace is routed to the same collector by trace id. The collector buffers 30,000 traces for 30 seconds, then keeps errors, slow traces and 1% of the rest.",
    },
    takeaway: "Tail sampling needs all spans of a trace in one place, and memory to hold them while it waits.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "The checkout alert fires at 02:10. What now?",
  overview: {
    title: "Checkout p99 is burning its error budget. What do you open first?",
    context:
      "The shop has 50 services. The alert says checkout p99 is far above its target (the burn-rate alert from the SLO lesson). You must find where the time goes and why, fast. Ask what the alert already told you, how many services a request crosses, and what you can afford to store.",
    options: [
      {
        name: "Read the logs",
        interaction: "Search text lines from many services.",
        useWhen: "You already know the failing service and request.",
        poorFit: "Finding which of 50 services is slow.",
        example: "Grep for “timeout” in the payments logs and read hundreds of lines.",
        benefit: "Full detail of one event.",
        cost: "Bytes ingested, and slow search.",
        limitation: "Lines from one service do not show the whole request path.",
      },
      {
        name: "Check dashboards",
        interaction: "Look at charts of metrics you chose earlier.",
        useWhen: "You need to know if something is wrong.",
        poorFit: "A question nobody charted.",
        example: "The checkout p99 chart is high since 02:05.",
        benefit: "A fast, cheap yes or no.",
        cost: "Few series, so little storage.",
        limitation: "Shows that it is slow, not where or why.",
      },
      {
        name: "Add more metrics",
        interaction: "Add labels so charts can be sliced finer.",
        useWhen: "The labels have a small, fixed set of values.",
        poorFit: "Per-user or per-order detail.",
        example: "Add user_id to requests_total and the store explodes.",
        benefit: "Finer slices of known questions.",
        cost: "Series multiply with every label.",
        limitation: "A metric cannot hold unbounded values.",
      },
      {
        name: "Follow a trace",
        interaction: "Open the span waterfall of one slow request.",
        useWhen: "A request crosses many services.",
        poorFit: "A problem inside one process.",
        example: "The waterfall shows bank.authorize took 1,500 of 1,800 ms.",
        benefit: "Shows where the time went.",
        cost: "Spans kept, instrumentation, and context propagation.",
        limitation: "Sampling may have dropped the trace you need.",
      },
    ],
    stages: [
      { label: "Detect", summary: "A metric alert says users feel it." },
      { label: "Locate", summary: "A trace shows which service and span." },
      { label: "Explain", summary: "Logs for that trace say why." },
    ],
    comparisons: [
      {
        label: "Which signal first",
        question: "What do you know when you start?",
        cases: [
          {
            situation: "The checkout p99 alert has just fired. You know nothing else.",
            choice: "Metric, then trace",
            path: ["Metric alert", "Slow trace", "Span's logs"],
            benefit: "Cheap start, then the exact slow span.",
            cost: "The trace may be missing if it was sampled out.",
          },
          {
            situation: "One customer reports order o-48213 took two minutes.",
            choice: "Trace by id, then logs",
            path: ["Order id", "Trace", "Logs"],
            benefit: "Goes straight to one request.",
            cost: "Needs the order id or trace id on the trace and in the log.",
          },
        ],
        exercise: {
          prompt: "Orders from one region are slow and no chart has a region label. What now?",
          choices: [
            {
              label: "Filter traces by the region attribute",
              consequence: "Works. A trace attribute can hold any value, and the waterfall shows where those orders wait.",
            },
            {
              label: "Add region to every metric label",
              consequence: "Region has few values, so it is affordable, but you wait for a deploy and only see future data.",
            },
            {
              label: "Grep all 50 services' logs",
              consequence: "Finds lines, but not the path of one request across services. Slow and costly.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "At 02:10 the <b>checkout p99 burn alert</b> fires. Four ways to start, each with a cost. The skill is to open the cheapest signal that narrows the search.",
    "The case runs through the lesson: <b>detect</b> with a metric, <b>locate</b> with a trace, <b>explain</b> with a log. Pick the first signal in the exercise.",
  ],
  metrics: { sig: ["Which first?"], cost: ["—"], risk: ["Guessing"] },
  learned: 0,
});

const SAMPLE = base({
  short: "Sampling",
  tag: "TECHNIQUE",
  title: "Keep every trace, or only some?",
  sim: SAMPLING_SIM,
  text: [
    "Every number here is <b>illustrative</b>: 1,000 requests per second, of which 970 are normal, 10 are errors and 20 are slow. Counters are shares of requests: <b>Traces kept</b>, <b>Errors and slow traces kept</b> and <b>Errors and slow traces lost</b>. Per-second figures are in each switch note.",
    "Choose <b>Head sampling 10%</b>: it keeps 100 traces per second, but only about 3 of the 30 interesting ones. Now <b>Tail sampling</b>: it keeps 39.7 per second and all 30 interesting ones.",
    "The price of tail sampling: every span of a trace must reach the <b>same collector</b>, which buffers 30,000 traces for a 30 s window while it waits for the outcome.",
  ],
  learned: 5,
  metrics: { sig: ["Trace"], cost: ["Spans kept"], risk: ["Lost errors"] },
});

export const observabilityLesson: Lesson = {
  slug: "observability-logs-metrics-tracing",
  title: "Observability: Logging, Metrics & Distributed Tracing",
  subtitle:
    "Which signal to open for a slow checkout, what each one costs, and how a trace stays connected across services and queues.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "shop", label: "Shop services", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "coll", label: "Collector", sub: "sample, redact", shape: "cyl", color: "lb", u: 6, v: 4, size: 1.0 },
  ],
  links: [{ a: "shop", b: "coll" }],
  metricsSpec: [
    { id: "sig", label: "Signal", icon: "activity" },
    { id: "cost", label: "Cost driver", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Say what each signal answers and what drives its cost, and which to open first",
    "Pick a metric type and compute label cardinality",
    "Apply RED to services and USE to resources, and alert on symptoms",
    "Read a trace waterfall and explain traceparent across HTTP and a queue",
    "Compare head and tail sampling with numbers",
    "Describe the pipeline and log hygiene, then walk from alert to root cause",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Three signals",
      tag: "TECHNIQUE",
      title: "Metrics, traces and logs answer different questions",
      text: [
        "<b>Monitoring</b> answers questions you wrote down in advance. <b>Observability</b> means you can ask a <b>new</b> question from data the system already emits.",
        "Open <b>Comparison table</b> and reveal each row. A <b>metric</b> says something is wrong, a <b>trace</b> says where, a <b>log</b> says why. For the slow checkout, open the metric first because it is cheapest, then the trace, then the log.",
      ],
      learned: 1,
      exchanges: [exchanges.monitoring, exchanges.observability],
      metrics: { sig: ["Metric first"], cost: ["Series, spans, bytes"], risk: ["Logs only"] },
      board: {
        mode: "columns",
        prompt: "Three signals, three questions",
        columns: [
          { id: "metric", label: "Metric" },
          { id: "trace", label: "Trace" },
          { id: "log", label: "Log" },
        ],
        cards: [
          { id: "m1", text: "Is something wrong?", col: "metric" },
          { id: "m2", text: "Number of series", col: "metric" },
          { id: "m3", text: "First: the alert", col: "metric" },
          { id: "t1", text: "Where is the time lost?", col: "trace" },
          { id: "t2", text: "Spans kept", col: "trace" },
          { id: "t3", text: "Second: one slow request", col: "trace" },
          { id: "l1", text: "Why did it happen?", col: "log" },
          { id: "l2", text: "Bytes ingested", col: "log" },
          { id: "l3", text: "Last: the failing span's lines", col: "log" },
        ],
        compare: {
          rows: ["Question it answers", "Cost driver", "Order to open"],
          reveal: true,
          guided: true,
          notes: [
            "Metric: wrong or not. Trace: which service and span. Log: the reason, in detail.",
            "Metrics cost by series count, traces by spans kept, logs by bytes ingested.",
            "Cheap and broad first, then narrow down. Logs are searched by the trace id the trace gave you.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Metric: is it wrong. Trace: where. Log: why.",
              "Cost: series count, spans kept, bytes ingested.",
              "More dashboards is not observability. Being able to ask new questions is.",
            ],
          },
        },
      },
    }),
    base({
      short: "Metrics",
      tag: "TECHNIQUE",
      title: "Pick the type, count the series",
      exchanges: [exchanges.labels, exchanges.userId, exchanges.alert],
      explain: [
        {
          label: "Metric types",
          question: "Which type for orders placed, connections in use and checkout latency?",
          example: "requests_total, db_connections_in_use and checkout_duration_\u200bseconds.",
          reasoning:
            "A <b>counter</b> only goes up (requests_total); you chart its rate. A <b>gauge</b> goes up and down (connections in use). A <b>histogram</b> counts values into buckets, so you can compute p99 across many servers. An average hides the slow tail.",
        },
        {
          label: "Cardinality",
          question: "Why can't I put user_id on a Prometheus label?",
          example: "requests_total{route, status}: 20 routes × 5 status = 100 series. Add user_id with 100,000 users.",
          reasoning:
            "Series multiply: 100 × 100,000 = <b>10,000,000</b> series, each held in memory. A histogram also stores 10 buckets (including +Inf), a sum and a count: <b>12 series</b> per combination, so 100 × 12 = <b>1,200</b>. Keep user_id in logs and trace attributes. Series counts here are illustrative.",
        },
        {
          label: "RED and USE",
          question: "What do you chart for a new service and for its resources?",
          example: "Checkout is the service. Its database connection pool is the resource.",
          reasoning:
            "<b>RED</b> for a service: <b>R</b>ate (orders per second), <b>E</b>rrors (failed share), <b>D</b>uration (p99). <b>USE</b> for a resource: <b>U</b>tilisation (connections in use of the max), <b>S</b>aturation (requests waiting for a connection), <b>E</b>rrors (connection timeouts).",
        },
        {
          label: "What to page on",
          question: "Page on CPU at 85%?",
          example: "CPU is high but checkout p99 is fine. Or p99 is burning budget with CPU normal.",
          reasoning:
            "No. Page on the symptom users feel: <b>checkout p99 burn rate</b>, not a cause such as CPU 85%. Causes go on dashboards for the investigation. Burn-rate maths is in the SLO lesson.",
        },
      ],
      text: [
        "Open <b>Worked example</b> and read the four cards. Pick the type, count the series, then choose what to chart and what to page on.",
        "Each label value multiplies the series stored, so labels must have a small, fixed set of values.",
      ],
      learned: 2,
      metrics: { sig: ["Metric"], cost: ["100 to 10,000,000 series"], risk: ["Label explosion"] },
    }),
    base({
      short: "Trace",
      tag: "TECHNIQUE",
      title: "Follow the slow order across services",
      sim: TRACE_SIM,
      text: [
        "Follow one slow order as a trace. There are <b>9 frames</b>. Press the arrow to step through them. The numbers are illustrative.",
        "Watch the <b>traceparent sent</b> tile: the trace id stays the same on every hop and the caller's span id becomes the next parent. It crosses an HTTP call and a queue message. The last frame replays what breaks when the header is missing at the queue.",
      ],
      learned: 3,
      metrics: { sig: ["Trace"], cost: ["Spans kept"], risk: ["Broken context"] },
    }),
    SAMPLE,
    base({
      short: "Logs, pipeline",
      tag: "TECHNIQUE",
      title: "A log line you can use, and where it travels",
      exchanges: [pipelinePicture, exchanges.redact],
      explain: [
        {
          label: "Log line",
          question: "What should the bank timeout line look like?",
          example: soft(
            '{"level": "WARN", "service": "payments", "trace_id": "7d3c5a19e2b84f06a1c9d4e8b2f01357", "order_id": "o-48213", "msg": "bank timeout after 1000 ms, retry 500 ms"}',
          ),
          reasoning:
            "<b>Structured JSON</b> with a <b>level</b>, the service and the <b>trace_id</b>, so you can jump from the span to its lines. Use levels: ERROR and WARN always, DEBUG sampled or off in production.",
        },
        {
          label: "Leak",
          question: "A developer logs the whole payment request. Is that fine?",
          example: "It contains the card number, a bearer token and the customer's email.",
          reasoning:
            "No. Never log secrets or personal data. Log ids such as order_id, and redact in the SDK or the collector as a safety net. Logs are copied to many stores and kept for weeks.",
        },
        {
          label: "Collector",
          question: "Should each service export straight to the vendor?",
          example: "50 services, each with its own keys, retry code and vendor library.",
          reasoning:
            "Send to a <b>collector</b> (OpenTelemetry is a vendor-neutral SDK and collector). It batches, retries, samples and redacts in one place, and you can change storage without changing 50 services.",
        },
        {
          label: "Retention",
          question: "How long do you keep each signal?",
          example: "Metrics are small. Traces and logs are large.",
          reasoning:
            "Use tiers: <b>hot</b> for days, <b>warm</b> for weeks, <b>cold</b> and cheap for months. Keep metrics longest because they are small. Sample traces and debug logs. Retention periods here are examples.",
        },
      ],
      text: [
        "Open <b>Worked example</b> and read the four cases: the log line, a leak, collector or direct export, and retention. In the <b>Design diagram</b>, follow the path: SDK, collector, stores, dashboards.",
        "A log line with a <b>trace_id</b> ties the three signals together.",
      ],
      learned: 5,
      metrics: { sig: ["Log"], cost: ["Bytes ingested"], risk: ["Secrets and PII"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which signal for which problem?",
      compare: {
        subject: "The shop",
        question: "What do you know, and what can you afford to store?",
        cases: [
          {
            title: "New service launch",
            signal: "No history, no known failure",
            bestFit: "RED and USE dashboards, symptom alert",
            situation: "A new recommendations service goes live next week.",
            rationale:
              "Rate, errors and duration for the service, utilisation and saturation for its pool, and one alert on its p99 burn rate. Accept that unknown problems wait for traces.",
            reconsider: "If it calls many services, add tracing from day one.",
            exchange: exchanges.alert,
          },
          {
            title: "Intermittent errors",
            signal: "1% of orders fail, no pattern",
            bestFit: "Tail sampling plus logs with trace_id",
            situation: "About 10 orders per second fail at random.",
            rationale:
              "Tail sampling keeps every error trace; the trace_id leads to the failing log line. Accept a collector that buffers traces and routes spans by trace id.",
            reconsider: "If the collector memory is too costly, keep head sampling and add error-only logs.",
          },
          {
            title: "Cost blow-up",
            signal: "Series count grew 100,000 times",
            bestFit: "Drop the unbounded label",
            situation: "Someone added user_id to requests_total.",
            rationale:
              "Remove it: 10,000,000 series back to 100. Keep the user in logs and trace attributes. Accept that you can no longer chart per user.",
            reconsider: "If you need top users, use a log query or a sampled trace search.",
            exchange: exchanges.userId,
          },
          {
            title: "Cross-queue delay",
            signal: "Slow only after the payment queue",
            bestFit: "Propagate traceparent in messages",
            situation: "Orders wait long in the payment queue and the trace stops there.",
            rationale:
              "Copy the header into message attributes so the worker's span joins the trace and the queue wait shows up. Accept a small change in every producer and consumer.",
            reconsider: "If a vendor queue drops attributes, put the context inside the message body.",
            exchange: exchanges.context,
          },
        ],
      },
      text: [
        "Select each situation. Say the signal you open, the best fit and the cost you accept.",
        "The same order of work repeats: metric to detect, trace to locate, log to explain.",
      ],
      learned: 5,
      metrics: { sig: ["Fit the problem"], cost: ["Name it"], risk: ["Blind spots"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the slow checkout show?",
          example:
            "The alert fired on p99. The trace showed bank.authorize at 1,500 of 1,800 ms (83%), and its log said a 1,000 ms timeout then a 500 ms retry (illustrative).",
          reasoning:
            "Alert, then trace, then log. payments.charge had only 40 ms of its own time (1,600 − 60 − 1,500), so the fix is a bank timeout and retry policy.",
        },
        {
          label: "Decision",
          question: "How would you build observability for 50 services?",
          example: "Each service uses one SDK. A collector sits in front of the stores.",
          reasoning:
            "Metrics for RED and USE with bounded labels, traces with traceparent through HTTP and queues, structured JSON logs with trace_id and no secrets. Page on the symptom: checkout p99 burn rate.",
        },
        {
          label: "Change the choice",
          question: "What if the trace volume is too costly?",
          example: "At 1,000 requests per second, head 10% keeps 3 of 30 interesting traces per second (illustrative).",
          reasoning:
            "Use tail sampling: it keeps all 30 interesting traces plus 1% of normal, 39.7 per second. The cost is a collector that buffers 30,000 traces and receives every span of a trace.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Metrics tell me something is wrong, traces tell me where, logs tell me why. I alert on the symptom, open the slow trace, then read the logs by trace id.”",
          reasoning:
            "Add the guardrails: “Labels stay bounded to avoid cardinality blow-ups, context is propagated through HTTP and queues, I use tail sampling for errors and slow requests, and logs are structured with no secrets.” Next: Auto Scaling & Elasticity.",
        },
      ],
      text: [
        "“Metrics tell me something is wrong, traces tell me where, and logs tell me why. I page on the symptom, a checkout p99 burn rate, open a slow trace, then read its logs by trace id.”",
        "“I keep metric labels bounded, propagate traceparent through HTTP and queues, use tail sampling so errors and slow requests are kept, and keep secrets out of logs.”",
      ],
      learned: 6,
      metrics: { sig: ["Alert, trace, log"], cost: ["Sampled and tiered"], risk: ["Cardinality, PII"] },
    }),
  ],
};
