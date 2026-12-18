import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Circuit Breakers, Retries, Jitter & Bulkheads. The candidate leaves able to explain why a slow dependency kills a service
 * (threads = rate x latency), set timeouts and a deadline budget, retry safely, walk the breaker states, isolate dependencies
 * with bulkheads, choose honest fallbacks, and state the order the tools are composed in.
 * Engines per step (owner's pattern): 1 overview · 2 simChapters (trace, trace) · 3 exchanges + explain ·
 * 4 simChapters (trace, live) · 5 PrepSim live · 6 exchanges + columns · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers are illustrative: 200 req/s, pool 50, payments 100 ms (5 s when slow), recommendations 50 ms (3 s when slow, pool 20).
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Shared numbers the check recomputes. */
export const NUMBERS = {
  rate: 200,
  pool: 50,
  recsPool: 20,
  fastS: 0.1,
  slowS: 5,
  recsSlowS: 3,
  tries: 3,
  layers: 3,
  budget: 0.1,
  deadlineMs: 2000,
  attemptMs: 800,
};

/** Step 2, chapter 1: threads needed = rate x latency, against a pool of 50. */
export const POOL_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Threads needed = rate x latency (illustrative, 200 req/s, pool of 50)",
  pace: 3,
  vars: [
    { id: "lat", label: "Payments latency", text: true },
    { id: "need", label: "Threads needed", text: true },
    { id: "pool", label: "Pool of 50", text: true },
    { id: "cart", label: "Cart (healthy)", text: true },
  ],
  frames: [
    {
      vars: { lat: "100 ms", need: "200 × 0.1 = 20", pool: "20 busy", cart: "fast" },
      hot: "need",
      note: "Normal day. <b>200 req/s × 0.1 s = 20 threads</b> busy. 30 spare.",
      tone: "good",
    },
    {
      vars: { lat: "250 ms", need: "200 × 0.25 = 50", pool: "50 busy, none spare", cart: "fast, no spare" },
      hot: "pool",
      note: "<b>200 × 0.25 = 50</b>. The pool is exactly full. One more slow call and requests wait.",
      tone: "warn",
    },
    {
      vars: { lat: "1 s", need: "200 × 1 = 200", pool: "50 busy, queue grows", cart: "waits in queue" },
      hot: "cart",
      note: "Needs 200, has 50. About 150 requests per second queue up. <b>Cart</b> shares the pool, so it waits too.",
      tone: "bad",
    },
    {
      vars: { lat: "5 s", need: "200 × 5 = 1,000", pool: "50 busy, about 10 req/s served", cart: "stalled" },
      hot: "need",
      note: "<b>1,000 threads needed</b>, 50 exist. The pool serves 50 ÷ 5 = 10 req/s. Checkout is effectively down, though payments still answers.",
      tone: "bad",
    },
    {
      vars: { lat: "Down: refused in 5 ms", need: "200 × 0.005 = 1", pool: "1 busy", cart: "fast" },
      hot: "pool",
      note: "A dependency that refuses connections is cheap: it fails at once and holds a thread for 5 ms. <b>Slow is worse than down</b>, because slow calls hold threads. A dead host that never answers behaves like a slow one, which is why timeouts still matter.",
      tone: "good",
    },
    {
      vars: { lat: "5 s, timeout 800 ms", need: "200 × 0.8 = 160", pool: "50 busy, still full", cart: "still waits" },
      hot: "need",
      note: "A timeout caps the hold: <b>200 × 0.8 = 160</b> threads. Better than 1,000, still above 50. Timeouts are needed first, but not enough alone.",
      tone: "warn",
    },
  ],
};

/** Step 2, chapter 2: a 2 s deadline, 800 ms per attempt. Backoff pauses are ignored to keep the arithmetic visible. */
export const DEADLINE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One checkout request with a 2,000 ms deadline (illustrative, backoff ignored)",
  pace: 3,
  vars: [
    { id: "used", label: "Time used", text: true },
    { id: "left", label: "Budget left", text: true },
    { id: "act", label: "Action", text: true },
  ],
  frames: [
    {
      vars: { used: "0 ms", left: "2,000 ms", act: "Start" },
      hot: "left",
      note: "Checkout promises its caller an answer within <b>2,000 ms</b>. That is the deadline, and it travels with the request.",
    },
    {
      vars: { used: "0 ms", left: "2,000 ms", act: "Attempt 1, timeout 800" },
      hot: "act",
      note: "Each payments attempt gets <b>800 ms</b>. The inner timeout (800) is smaller than the outer deadline (2,000), always.",
    },
    {
      vars: { used: "800 ms", left: "1,200 ms", act: "Attempt 1 timed out" },
      hot: "left",
      note: "Attempt 1 used 800 ms. <b>1,200 ms</b> are left, enough for another attempt.",
      tone: "warn",
    },
    {
      vars: { used: "800 ms", left: "1,200 ms", act: "Attempt 2, timeout 800" },
      hot: "act",
      note: "Attempt 2 starts. It needs up to 800 ms and 1,200 ms remain, so it may run.",
    },
    {
      vars: { used: "1,600 ms", left: "400 ms", act: "Attempt 2 timed out" },
      hot: "left",
      note: "Attempt 2 also timed out. Only <b>400 ms</b> remain.",
      tone: "warn",
    },
    {
      vars: { used: "1,600 ms", left: "400 ms", act: "Attempt 3 skipped" },
      hot: "act",
      note: "A third attempt needs 800 ms and only 400 remain, so it is <b>skipped</b>. Starting it would finish after the caller gave up.",
      tone: "bad",
    },
    {
      vars: { used: "1,600 ms", left: "400 ms", act: "Fail fast with a clear error" },
      hot: "act",
      note: "Checkout answers at 1,600 ms with a clear error, inside its 2,000 ms promise.",
      tone: "good",
    },
  ],
};

/** Step 4, chapter 1: breaker states. Window of 20 calls, opens at 50% failures (10 of 20), open 30 s, 3 probes. */
export const BREAKER_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Breaker states (illustrative thresholds: 20-call window, 50%, 30 s, 3 probes)",
  pace: 3,
  vars: [
    { id: "state", label: "Breaker", text: true },
    { id: "window", label: "Last 20 calls", text: true },
    { id: "caller", label: "Caller gets", text: true },
  ],
  frames: [
    {
      vars: { state: "Closed", window: "2 of 20 failed (10%)", caller: "real calls pass through" },
      hot: "state",
      note: "<b>Closed</b>: normal. Every call goes to the provider and the breaker counts results in a window of 20.",
      tone: "good",
    },
    {
      vars: { state: "Closed", window: "8 of 20 failed (40%)", caller: "real calls pass through" },
      hot: "window",
      note: "40% is below the <b>50%</b> threshold, so it stays closed. Retries and timeouts still protect each call.",
      tone: "warn",
    },
    {
      vars: { state: "Open", window: "10 of 20 failed (50%)", caller: "fast failure in about 1 ms" },
      hot: "state",
      note: "<b>10 of 20 is 50%</b>: the breaker opens. Slow calls can count as failures too.",
      tone: "bad",
    },
    {
      vars: { state: "Open for 30 s", window: "no calls sent", caller: "fallback or clear error" },
      hot: "caller",
      note: "While open, a call fails in about <b>1 ms</b>, holds no thread for the timeout, and the provider gets a rest.",
      tone: "bad",
    },
    {
      vars: { state: "Half-open", window: "3 probe calls allowed", caller: "only the probes are real" },
      hot: "state",
      note: "After 30 s the breaker goes <b>half-open</b>. It lets just 3 probes through, not a flood, so a recovering provider is not hit by a herd.",
      tone: "warn",
    },
    {
      vars: { state: "Closed again", window: "3 of 3 probes ok", caller: "real calls pass through" },
      hot: "state",
      note: "<b>3 of 3</b> probes succeeded, so the breaker closes and traffic resumes.",
      tone: "good",
    },
    {
      vars: { state: "Open again", window: "1 probe failed", caller: "fast failure in about 1 ms" },
      hot: "state",
      note: "The other branch: <b>any probe fails</b> and the breaker reopens for another 30 s. Thresholds here are illustrative and tuned per service.",
      tone: "bad",
    },
  ],
};

/** Step 4, chapter 2: provider slow with no breaker vs provider down with breaker open. 200 x 5 = 1,000 threads vs 200 x 0.001 = 0.2. */
export const BREAKER_LIVE: LiveSim = {
  v: 1,
  kind: "live",
  title: "No breaker vs open breaker (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "checkout", label: "Checkout", color: "client" },
    { id: "breaker", label: "Breaker", color: "lb" },
    { id: "payments", label: "Payments", color: "server" },
  ],
  paths: [
    {
      id: "ok",
      label: "Call answered by payments",
      weight: 100,
      hops: ["checkout", "breaker", "payments"],
      ms: 100,
      tone: "good",
    },
    {
      id: "slow",
      label: "Call waits on a slow provider",
      weight: 0,
      hops: ["checkout", "breaker", "payments"],
      ms: 5000,
      tone: "bad",
    },
    { id: "fast", label: "Breaker open: failed fast", weight: 0, hops: ["checkout", "breaker"], ms: 1, tone: "warn" },
  ],
  counters: [
    { label: "Average ms per call", value: "avg", warnAbove: 1000 },
    { label: "Calls waiting on the provider (%)", value: { path: "slow", as: "pct" }, warnAbove: 10 },
    { label: "Calls failed fast (%)", value: { path: "fast", as: "pct" } },
  ],
  switches: [
    {
      id: "nobreaker",
      label: "Provider slow, no breaker",
      weights: { ok: 0, slow: 100, fast: 0 },
      note: "Every call waits <b>5,000 ms</b>. <b>200 × 5 = 1,000 threads</b> are needed, 50 exist: checkout stalls.",
    },
    {
      id: "open",
      label: "Provider down or slow, breaker open",
      weights: { ok: 0, slow: 0, fast: 100 },
      down: ["payments"],
      note: "Calls fail in about <b>1 ms</b>: 200 × 0.001 = 0.2 threads. The caller gets a fallback or a clear error at once.",
    },
  ],
};

/** Step 5: recommendations at 3 s. Shared pool vs bulkhead (20 threads). 200 x 3 = 600 needed, 20 / 3 = 6.67 served per second. */
export const BULKHEAD_LIVE: LiveSim = {
  v: 1,
  kind: "live",
  title: "Recommendations slow at 3 s: shared pool vs bulkhead (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 orders",
  nodes: [
    { id: "checkout", label: "Checkout", color: "client" },
    { id: "payments", label: "Payments", sub: "own pool of 50", color: "server" },
    { id: "recs", label: "Recommendations", sub: "pool of 20", color: "cache" },
    { id: "fallback", label: "Fallback", sub: "popular items", color: "lb" },
  ],
  paths: [
    {
      id: "ok",
      label: "Order done, recommendations served",
      weight: 100,
      hops: ["checkout", "payments", "recs"],
      ms: 100,
      tone: "good",
    },
    {
      id: "fb",
      label: "Order done, recommendation fallback",
      weight: 0,
      hops: ["checkout", "payments", "fallback"],
      ms: 100,
      tone: "good",
    },
    {
      id: "late",
      label: "Order done, waited on slow recommendations",
      weight: 0,
      hops: ["checkout", "payments", "recs"],
      ms: 3000,
      tone: "warn",
    },
    {
      id: "stalled",
      label: "Order stalled behind recommendations",
      weight: 0,
      hops: ["checkout", "recs"],
      ms: 3000,
      tone: "bad",
    },
  ],
  counters: [
    { label: "Orders finished in about 100 ms (%)", value: { path: ["ok", "fb"], as: "pct" } },
    { label: "Orders stalled (%)", value: { path: "stalled", as: "pct" }, warnAbove: 10 },
    { label: "Average ms per order", value: "avg", warnAbove: 1000 },
  ],
  switches: [
    {
      id: "shared",
      label: "Recommendations 3 s, one shared pool",
      weights: { ok: 0, fb: 0, late: 0, stalled: 100 },
      note: "Recommendation calls need <b>200 × 3 = 600</b> threads and take the shared pool. Checkout threads wait behind them.",
    },
    {
      id: "bulkhead",
      label: "Recommendations 3 s, bulkhead of 20",
      weights: { ok: 0, fb: 193.33, late: 6.67, stalled: 0 },
      note: "Its own pool of 20 serves <b>20 ÷ 3 = 6.7 req/s</b>. The other 193.3 are rejected at once and get the fallback. Payments keeps its 50 threads, so about 97% of orders finish in 100 ms.",
    },
  ],
};

const exchanges = {
  permanent: {
    name: "Permanent error: do not retry",
    caller: "Checkout",
    service: "Payments",
    messages: [
      { direction: "send", label: "POST /charge · card number invalid" },
      { direction: "receive", label: "400 Bad request · fail now, a retry returns the same 400" },
    ],
    takeaway: "Retry only transient errors: timeouts, 503, connection reset. A 400 will not heal.",
  },
  idempotent: {
    name: "Idempotency key",
    caller: "Checkout",
    service: "Payments",
    messages: [
      { direction: "send", label: "POST /charge · Idempotency-Key k-91 · times out, reply lost" },
      { direction: "receive", label: "Retry with the same k-91 · provider returns the first charge, charged once" },
    ],
    takeaway: "The key lets the provider spot the repeat. Without it, a retried charge can bill the customer twice.",
  },
  backoff: {
    name: "Backoff with full jitter",
    caller: "Checkout",
    service: "Payments",
    messages: [
      { direction: "send", label: "Retry n waits random(0, ceiling) · ceilings 100, 200, 400, 800 ms" },
      { direction: "receive", label: "Callers spread out · no synchronised wave hits a recovering provider" },
    ],
    takeaway: "Sleep = random(0, min(cap, base × 2^n)). Full jitter spreads callers; plain backoff keeps them in step.",
  },
  recsFallback: {
    name: "Recommendations fallback",
    caller: "Checkout",
    service: "Recommendations (bulkhead full)",
    messages: [
      { direction: "send", label: "GET /recommendations · pool of 20 busy or breaker open" },
      { direction: "receive", label: "Popular items (or an empty list) · order page still renders" },
    ],
    takeaway: "An optional feature can degrade quietly. The fallback is honest: it is a generic list, not a lie.",
  },
  paymentsError: {
    name: "Payments: clear failure",
    caller: "Checkout",
    service: "Payments (breaker open)",
    messages: [
      { direction: "send", label: "POST /charge · breaker open" },
      { direction: "receive", label: "503 in about 1 ms · “Payment not confirmed. We are checking; do not pay again.”" },
    ],
    takeaway:
      "Fail fast and say so. Never show “paid” when no charge happened. “Not charged” is only safe when no call was sent, as with an open breaker. After a timeout the charge may have gone through, so say “we are checking” and settle it later with the same idempotency key.",
  },
  paymentsPending: {
    name: "Payments: pending and retry",
    caller: "Checkout",
    service: "Payments (breaker open)",
    messages: [
      { direction: "send", label: "POST /charge · order saved as PENDING with key k-91" },
      { direction: "receive", label: "“We are confirming your payment” · a worker retries k-91 later" },
    ],
    takeaway: "Pending is honest only if the order really is retried and the user is told. Same key means one charge.",
  },
  rateLimited: {
    name: "Provider says slow down",
    caller: "Checkout",
    service: "Payments provider",
    messages: [
      { direction: "send", label: "POST /charge · over our quota" },
      { direction: "receive", label: "429 Retry-After 2 s · wait that long, with jitter, then try once" },
    ],
    takeaway: "A 429 is a request to back off. Retrying faster makes the provider block you for longer.",
  },
} satisfies Record<string, ExchangeDiagram>;

const COMPOSITION: ExchangeDiagram = {
  name: "Order of composition, outside in",
  wide: true,
  topology: {
    width: 600,
    height: 220,
    nodes: [
      [80, 60, "Fallback", "outermost"],
      [300, 60, "Deadline", "2 s overall"],
      [520, 60, "Retry", "budget + jitter"],
      [520, 160, "Breaker", "counts each try"],
      [300, 160, "Bulkhead", "pool per service"],
      [80, 160, "Timeout + call", "800 ms per try"],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
    description:
      "Read it outside in: fallback, overall deadline, retry with a budget and jitter, breaker, bulkhead, per-attempt timeout, then the call. Retry sits outside the breaker, so every attempt is counted and an open breaker stops further attempts.",
  },
  takeaway:
    "Fallback( deadline( retry( breaker( bulkhead( timeout( call )))))). Retry outside the breaker matches Resilience4j’s default order and Polly’s guidance. Where the bulkhead and timeout sit varies by library; the timeout must bound how long a thread is held.",
};

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: each dependency has a pool and a breaker",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [75, 110, "Checkout", "deadline 2 s"],
        [300, 55, "Payments breaker", "bulkhead 50 threads"],
        [300, 165, "Recs breaker", "bulkhead 20 threads"],
        [520, 55, "Payments", "provider"],
        [520, 165, "Recommendations", "optional"],
      ],
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 4, "", true],
      ],
      description:
        "Checkout calls payments and recommendations through separate pools and breakers. Slow recommendations fill only their own 20 threads. Payments keeps its 50 and fails with a clear error if its breaker opens.",
    },
    takeaway: "Isolate each dependency, fail fast, and choose an honest fallback per dependency.",
  },
  {
    name: "Breaker lifecycle",
    topology: {
      nodes: [
        [65, 40, "Closed"],
        [282, 40, "Open", "30 s"],
        [282, 135, "Half-open", "3 probes"],
      ],
      edges: [
        [0, 1, "50% failed"],
        [1, 2, "after 30 s"],
        [2, 0, "3 of 3 ok"],
      ],
      description:
        "Closed opens at 50% failures, waits 30 s, half-opens with 3 probes, and closes if all 3 succeed. Any failed probe reopens it.",
    },
    takeaway: "Thresholds are illustrative and tuned per service.",
  },
  {
    name: "Retry outside the breaker",
    topology: {
      nodes: [
        [65, 40, "Retry", "3 tries"],
        [282, 40, "Breaker", "counts each try"],
        [282, 135, "Provider", "one call per try"],
      ],
      edges: [
        [0, 1, "each try"],
        [1, 2, "if closed"],
      ],
      description:
        "Each retry passes through the breaker, so every attempt is counted, and once the breaker opens further tries stop at once.",
    },
    takeaway: "This stops a retry storm: the breaker cuts it off after the failure window fills.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "One slow dependency can take checkout down",
  overview: {
    title: "Payments is slow. How do you keep checkout alive?",
    context:
      "Checkout calls a payments provider and an optional recommendations service. Numbers here are illustrative: 200 req/s, a pool of 50 threads, payments at 100 ms normally and 5 s when slow. Ask whether the dependency is failing or slow, whether the call is safe to repeat, and whether the feature is optional.",
    options: [
      {
        name: "Wait longer",
        interaction: "Raise the timeout and hope it recovers.",
        useWhen: "A rare job that really takes long and runs alone.",
        poorFit: "A request path where users and threads are waiting.",
        example: "Timeout moves from 2 s to 30 s while payments takes 5 s.",
        benefit: "Fewer timeout errors at first.",
        cost: "Each call holds a thread for longer.",
        limitation: "Threads needed = rate × latency, so waiting longer exhausts the pool sooner.",
      },
      {
        name: "Retry",
        interaction: "Send the call again after a failure.",
        useWhen: "Short transient errors on safe, repeatable calls.",
        poorFit: "A provider that is overloaded or slow.",
        example: "A 503 for 200 ms, retried once, succeeds.",
        benefit: "Hides brief blips.",
        cost: "More load on a provider that may already be struggling.",
        limitation: "Three layers retrying three times send 27 attempts for one request.",
      },
      {
        name: "Add threads",
        interaction: "Make the pool bigger.",
        useWhen: "Steady load slightly above the pool.",
        poorFit: "A dependency that stays slow.",
        example: "Pool from 50 to 1,000 for a 5 s provider.",
        benefit: "Absorbs a short spike.",
        cost: "Memory and context switching, and the provider gets 1,000 in-flight calls.",
        limitation: "Slow enough and any pool fills; the problem only moves.",
      },
      {
        name: "Isolate and fail fast",
        interaction: "Timeouts, a breaker and a pool per dependency.",
        useWhen: "A call can be slow or down and other work must continue.",
        poorFit: "Nothing: this is the default for remote calls.",
        example: "Open breaker answers in about 1 ms; recommendations has its own 20 threads.",
        benefit: "Failure stays small and recovery is quick.",
        cost: "Settings to tune and a fallback to design.",
        limitation: "A fallback must be honest; payments cannot pretend to succeed.",
      },
    ],
    stages: [
      { label: "Timeout", summary: "Bound how long a thread can be held." },
      { label: "Retry", summary: "Repeat safe calls with backoff and a budget." },
      { label: "Breaker", summary: "Stop calling a failing dependency for a while." },
      { label: "Bulkhead", summary: "Give each dependency its own pool." },
    ],
    comparisons: [
      {
        label: "Failing or slow",
        question: "Is the dependency returning errors, or is it just slow?",
        cases: [
          {
            situation: "Payments returns 503 for a second, then recovers.",
            choice: "Retry with backoff and jitter",
            path: ["Error", "Wait random(0, ceiling)", "Try again"],
            benefit: "The blip is hidden from the user.",
            cost: "A little extra load and latency on the retry.",
          },
          {
            situation: "Payments answers every call after 5 s.",
            choice: "Timeout, breaker and bulkhead",
            path: ["Call times out", "Breaker opens", "Fail fast"],
            benefit: "Threads are released and checkout stays up.",
            cost: "Some orders get a clear error during the slowdown.",
          },
        ],
        exercise: {
          prompt: "Payments latency goes from 100 ms to 5 s at 200 req/s with a pool of 50. What do you do first?",
          choices: [
            {
              label: "Raise the pool to 1,000",
              consequence:
                "It covers 200 × 5 = 1,000 threads on paper, but slower still fills it, and the provider gets 1,000 calls at once.",
            },
            {
              label: "Retry each call 3 times",
              consequence: "Load on the slow provider triples and each caller waits even longer. It makes the outage worse.",
            },
            {
              label: "Set timeouts, then a breaker and a separate pool",
              consequence:
                "Threads are released after the timeout, the breaker stops further calls, and cart and other endpoints keep their threads.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "A remote call that fails is easy to handle. One that is <b>slow</b> is not, because it holds a thread the whole time. Payments gets slow and checkout dies even though checkout itself is fine.",
    "Compare four ideas, then follow the tools in order: <b>timeout, retry, breaker, bulkhead</b>. Every number is illustrative.",
  ],
  metrics: { threads: ["Rate × latency"], load: ["—"], risk: ["Slow calls"] },
  learned: 0,
});

export const circuitBreakerLesson: Lesson = {
  slug: "circuit-breaker-bulkhead",
  title: "Circuit Breakers, Retries, Jitter & Bulkheads",
  subtitle: "Why a slow dependency kills a service, and the timeouts, retries, breakers and pools that contain it.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "checkout", label: "Checkout", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "payments", label: "Payments", sub: "provider", shape: "hex", color: "server", icon: "server", u: 8, v: 2, size: 0.9 },
    {
      id: "recs",
      label: "Recommendations",
      sub: "optional",
      shape: "hex",
      color: "cache",
      icon: "server",
      u: 8,
      v: 8,
      size: 0.9,
    },
  ],
  links: [
    { a: "checkout", b: "payments", via: [[0, 2]] },
    { a: "checkout", b: "recs", via: [[0, 8]] },
  ],
  metricsSpec: [
    { id: "threads", label: "Threads", icon: "gauge" },
    { id: "load", label: "Provider load", icon: "activity" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Explain why slow is worse than down, using threads = rate × latency",
    "Set timeouts first and carry a deadline budget across calls",
    "Retry safely: transient errors, idempotency key, full jitter, a budget",
    "Walk the breaker states: closed, open, half-open",
    "Isolate dependencies with bulkheads and choose honest fallbacks",
    "State the order of composition and pick the right tool per case",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Slow kills",
      tag: "TECHNIQUE",
      title: "Slow is worse than down",
      simChapters: [
        {
          label: "Pool fills",
          instruction:
            "Press the arrow through 6 frames. Payments latency rises from 100 ms to 5 s at 200 req/s and the pool of 50 fills; frame 5 shows why down is cheaper than slow.",
          sim: POOL_SIM,
        },
        {
          label: "Deadline budget",
          instruction:
            "Press the arrow through 7 frames. A 2,000 ms deadline, 800 ms per attempt, and a third attempt that is skipped.",
          sim: DEADLINE_SIM,
        },
      ],
      text: [
        "<b>Threads needed = rate × latency</b>. At 200 req/s, 100 ms needs 20 threads. At 5 s it needs 1,000, and the pool has 50. The queue grows and even cart, which is healthy, waits.",
        "<b>Timeouts come first.</b> Give the whole request a deadline (2,000 ms) and each attempt a smaller one (800 ms). If the budget left is below an attempt, skip it.",
      ],
      learned: 2,
      metrics: { threads: ["1,000 vs 50"], load: ["—"], risk: ["Slow, not down"] },
    }),
    base({
      short: "Safe retries",
      tag: "TECHNIQUE",
      title: "Retries help, until they are the outage",
      exchanges: [exchanges.permanent, exchanges.idempotent, exchanges.backoff],
      explain: [
        {
          label: "Which errors",
          question: "Payments returns a 400 for an invalid card. Retry?",
          example: "The same request will get the same 400 every time.",
          reasoning:
            "No. Retry only <b>transient</b> errors: timeouts, 503, connection reset. A 400 is permanent. Retrying it only adds load.",
        },
        {
          label: "Idempotency",
          question: "A charge times out. Did it go through? Can you retry?",
          example: "The reply was lost, but the provider may have charged the card.",
          reasoning:
            "Send an <b>idempotency key</b> with the charge. A retry with the same key returns the first result, so the card is charged once. Without it, do not retry a charge.",
        },
        {
          label: "Backoff + jitter",
          question: "1,000 callers all fail at once. When should they retry?",
          example: "Ceilings double: 100, 200, 400, 800 ms. Plain backoff sends everyone back at the same instant.",
          reasoning:
            "Use <b>full jitter</b>: sleep = random(0, ceiling). The average wait is half the ceiling (50, 100, 200, 400 ms) and callers spread out, so a recovering provider sees a trickle, not a wave.",
        },
        {
          label: "Amplification",
          question: "Three layers each try 3 times. What reaches the provider?",
          example: "3 × 3 × 3 = 27 attempts for one request. At 200 req/s that is 200 × 27 = 5,400 req/s.",
          reasoning:
            "A <b>retry budget</b> caps retries at 10% of normal traffic: 10% of 200 is 20 extra req/s, so about 220 req/s in total. Prefer retrying at one layer only.",
        },
      ],
      text: [
        "Retries fix short blips and make real outages bigger. Retry <b>transient</b> errors only, on <b>idempotent</b> calls, with <b>backoff and full jitter</b>, under a <b>budget</b>.",
        "Open <b>Worked example</b> and read the four cases. The last one is the trap: layers multiply.",
      ],
      learned: 3,
      metrics: { threads: ["—"], load: ["27× vs 1.1×"], risk: ["Retry storm"] },
    }),
    base({
      short: "Breaker",
      tag: "TECHNIQUE",
      title: "Stop calling what is failing",
      simChapters: [
        {
          label: "States",
          instruction:
            "Press the arrow through 7 frames: closed, open, half-open, then closed again, with the reopen branch on the last frame.",
          sim: BREAKER_SIM,
        },
        {
          label: "Live",
          instruction:
            "Switch between a slow provider with no breaker and an open breaker. Compare the average ms and the percentages, and read the threads needed in the note.",
          sim: BREAKER_LIVE,
        },
      ],
      text: [
        "A <b>circuit breaker</b> watches recent calls. It opens at 50% failures over 20 calls, stays open 30 s, then lets 3 probes through. 3 of 3 closes it; one failure reopens it. These thresholds are illustrative and tuned per service.",
        "While open, a call fails in about <b>1 ms</b>, so it holds no thread for the timeout: 200 × 0.001 = 0.2 threads, against 1,000. The caller gets a fallback or a clear fast error. A breaker adds to timeouts; it does not replace them.",
      ],
      learned: 4,
      metrics: { threads: ["1,000 → 0.2"], load: ["Rests the provider"], risk: ["Thresholds"] },
    }),
    base({
      short: "Bulkhead",
      tag: "TECHNIQUE",
      title: "Give each dependency its own pool",
      sim: BULKHEAD_LIVE,
      text: [
        "A <b>bulkhead</b> gives each dependency its own pool: a thread pool or a semaphore. Payments keeps 50 threads. Recommendations gets 20. Numbers are illustrative.",
        "Start with <b>one shared pool</b>: recommendations at 3 s needs 200 × 3 = 600 threads and checkout stalls. Then <b>bulkhead of 20</b>: it serves 20 ÷ 3 = 6.7 req/s and the other 193.3 are rejected at once by the full bulkhead, so they take the fallback instead of queuing. About 97% of orders finish in 100 ms, and the few that wait are why recommendations also needs a short timeout.",
      ],
      learned: 5,
      metrics: { threads: ["600 vs 20"], load: ["—"], risk: ["Shared pool"] },
    }),
    base({
      short: "Fallbacks",
      tag: "TECHNIQUE",
      title: "What do you return, and in what order do you stack it?",
      exchanges: [COMPOSITION, exchanges.recsFallback, exchanges.paymentsError],
      board: {
        mode: "columns",
        prompt: "Two dependencies, two honest fallbacks",
        columns: [
          { id: "fb", label: "Fallback" },
          { id: "user", label: "User sees" },
          { id: "cost", label: "Accepted cost" },
        ],
        cards: [
          { id: "f1", text: "Empty list or popular items", col: "fb" },
          { id: "f2", text: "Clear failure, or pending and retry", col: "fb" },
          { id: "u1", text: "A generic suggestion row", col: "user" },
          { id: "u2", text: "“Not charged” or “confirming”", col: "user" },
          { id: "k1", text: "Less relevant suggestions", col: "cost" },
          { id: "k2", text: "Some orders fail or wait", col: "cost" },
        ],
        compare: {
          rows: ["Recommendations", "Payments"],
          reveal: true,
          guided: true,
          notes: [
            "Optional feature. Degrade quietly and keep checkout moving.",
            "Never fake success. A pending order must really be retried with the same idempotency key.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Optional: a generic fallback. Critical: an honest failure or pending state.",
              "Order outside in: fallback, deadline, retry with budget and jitter, breaker, bulkhead, timeout, call.",
              "Retry sits outside the breaker, so each try is counted and an open breaker stops more tries.",
            ],
          },
        },
      },
      text: [
        "Not every failure needs a fallback. <b>Recommendations</b> can show popular items. <b>Payments</b> must show a clear failure or a pending state, <b>never a fake success</b>.",
        "Open the <b>Design diagram</b> tab to see the order of composition, outside in. Then open <b>Comparison table</b> and reveal each row.",
      ],
      learned: 5,
      metrics: { threads: ["—"], load: ["—"], risk: ["Fake success"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which tool fits which failure?",
      compare: {
        subject: "The shop",
        question: "What does the failure look like, and what are you willing to give up?",
        cases: [
          {
            title: "Payments slow",
            signal: "p99 climbs from 100 ms to 5 s",
            bestFit: "Timeout + breaker + bulkhead",
            situation: "Payments answers, but slowly, and threads are filling.",
            rationale:
              "Timeouts bound the hold, the breaker stops calls, the pool protects cart. Accept clear errors on some orders during the slowdown.",
            reconsider: "If slow calls are rare and short, a timeout and one retry may be enough.",
            exchange: exchanges.paymentsError,
          },
          {
            title: "Flaky 503s",
            signal: "Short bursts of 503s, then fine",
            bestFit: "Retry with jitter and a budget",
            situation: "Payments returns 503 for a second at a time.",
            rationale:
              "The errors are transient and the charge carries an idempotency key. Accept a little extra latency and load, capped by a 10% budget.",
            reconsider: "If failures last longer than a few retries, the breaker should open instead.",
            exchange: exchanges.backoff,
          },
          {
            title: "Optional service down",
            signal: "Recommendations errors or 3 s calls",
            bestFit: "Bulkhead + fallback",
            situation: "Recommendations is slow and checkout shares threads with it.",
            rationale:
              "Its own pool of 20 contains the damage and a popular-items fallback keeps the page whole. Accept less relevant suggestions.",
            reconsider: "If recommendations drive revenue, treat it as critical and give it a stronger budget.",
            exchange: exchanges.recsFallback,
          },
          {
            title: "Provider rate-limiting us",
            signal: "429 with Retry-After",
            bestFit: "Back off, honour Retry-After",
            situation: "The provider answers 429 because we exceed our quota.",
            rationale:
              "Wait as told, with jitter, and slow the source of traffic. A breaker does not fix a quota. Accept delayed orders.",
            reconsider: "If it repeats all day, ask for a higher quota or queue payments. See rate limiting.",
            exchange: exchanges.rateLimited,
          },
        ],
      },
      text: [
        "Pick by the signal you see, then say the cost you accept. Retries suit short transient errors, breakers and pools suit slow or down, fallbacks depend on the feature.",
        "Backpressure and load shedding are a separate topic.",
      ],
      learned: 6,
      metrics: { threads: ["Match the failure"], load: ["Budget retries"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the sim show?",
          example:
            "At 200 req/s, payments at 100 ms needed 20 threads; at 5 s it needed 1,000 against a pool of 50, and cart stalled too (illustrative).",
          reasoning:
            "Slow holds threads, so it is worse than down. An open breaker fails in about 1 ms and holds almost none: 200 × 0.001 = 0.2 threads.",
        },
        {
          label: "Decision",
          question: "What would you build?",
          example: "Checkout calls payments and an optional recommendations service.",
          reasoning:
            "From outside in: fallback( deadline( retry with budget and jitter( breaker( bulkhead( per-attempt timeout( call )))))). Retry sits outside the breaker so each attempt is counted and an open breaker stops more attempts. Payments fails honestly; recommendations degrades.",
        },
        {
          label: "Change the choice",
          question: "What if you drop the retry budget?",
          example: "Three layers × 3 tries = 27 attempts; 200 req/s becomes 5,400 req/s at the provider (illustrative).",
          reasoning:
            "A 10% budget caps extra load at 20 req/s, so about 220 req/s. Without it, retries turn a slowdown into an outage. Thresholds (50%, 30 s, 3 probes) are defaults; tune them per service.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Slow is worse than down because threads needed equal rate times latency. I set timeouts first and carry a deadline, retry only transient errors on idempotent calls with backoff, full jitter and a budget, then add a breaker per dependency.”",
          reasoning:
            "Add the rest: “Each dependency gets its own pool, so a slow recommendations call cannot take checkout down. Recommendations falls back to popular items; payments returns a clear failure or pending, never fake success.” Next topics: Backpressure and Load Shedding, and Fault Tolerance and Failover.",
        },
      ],
      text: [
        "“Slow is worse than down, because threads needed equal rate times latency. I set timeouts and a deadline, retry only transient errors on idempotent calls with full jitter and a budget, and put a breaker and a bulkhead around each dependency.”",
        "“Retry sits outside the breaker. Recommendations falls back to popular items; payments fails honestly or goes pending, and never fakes success.”",
      ],
      learned: 6,
      metrics: { threads: ["Rate × latency"], load: ["Budgeted"], risk: ["Fake success"] },
    }),
  ],
};
