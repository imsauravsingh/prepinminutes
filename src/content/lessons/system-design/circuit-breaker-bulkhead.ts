import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Circuit Breakers, Retries, Jitter & Bulkheads.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars       · Side-by-side overview of Circuit Breaker, Safe Retries, and Bulkheads
 *   2 Circuit Breaker · Closed, Open (fail fast), Half-Open (probes), and Thresholds & State
 *   3 Safe Retries    · Retryable Errors, Backoff + Full Jitter, Idempotency Key, and Retry Amplification vs Budget
 *   4 Bulkheads       · Slow Kills Pool (rate x latency), Separate Pools, Deadlines, and Honest Fallbacks
 *   5 Choose          · Match real failures (Payments slow, Flaky 503s, Optional recs down, 429 rate-limit)
 *   6 Interview       · Interactive whiteboard Q&As covering Breaker vs Retry, Jitter, Slow vs Down, Bulkhead + Fallback
 *
 * Preserved exports for engines/src/prepexplain.tsx, engines/src/prepcompare.tsx, and checks:
 *   NUMBERS, POOL_SIM, DEADLINE_SIM, BREAKER_SIM, BREAKER_LIVE, BULKHEAD_LIVE, CIRCUIT_BREAKER_DEMO.
 * All numbers are illustrative: 200 req/s, pool 50, payments 100 ms (5 s when slow), recommendations 50 ms (3 s when slow, pool 20).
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

/** Preserved sim: threads needed = rate x latency, against a pool of 50. */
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

/** Preserved sim: a 2 s deadline, 800 ms per attempt. Backoff pauses are ignored to keep the arithmetic visible. */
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

/** Preserved sim: breaker states. Window of 20 calls, opens at 50% failures (10 of 20), open 30 s, 3 probes. */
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

/** Preserved sim: provider slow with no breaker vs provider down with breaker open. 200 x 5 = 1,000 threads vs 200 x 0.001 = 0.2. */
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

/** Preserved sim: recommendations at 3 s. Shared pool vs bulkhead (20 threads). 200 x 3 = 600 needed, 20 / 3 = 6.67 served per second. */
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

/* ---------- Preserved demo lesson for engines/src/prepexplain.tsx & engines/src/prepcompare.tsx ---------- */

const demoExchanges = {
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

/** Preserved for engines/src/prepexplain.tsx and engines/src/prepcompare.tsx demos (overview, explain+exchanges, compare). */
export const CIRCUIT_BREAKER_DEMO: Lesson = {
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
    base({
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
    }),
    base({
      short: "Safe retries",
      tag: "TECHNIQUE",
      title: "Retries help, until they are the outage",
      exchanges: [demoExchanges.permanent, demoExchanges.idempotent, demoExchanges.backoff],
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
            exchange: demoExchanges.paymentsError,
          },
          {
            title: "Flaky 503s",
            signal: "Short bursts of 503s, then fine",
            bestFit: "Retry with jitter and a budget",
            situation: "Payments returns 503 for a second at a time.",
            rationale:
              "The errors are transient and the charge carries an idempotency key. Accept a little extra latency and load, capped by a 10% budget.",
            reconsider: "If failures last longer than a few retries, the breaker should open instead.",
            exchange: demoExchanges.backoff,
          },
          {
            title: "Optional service down",
            signal: "Recommendations errors or 3 s calls",
            bestFit: "Bulkhead + fallback",
            situation: "Recommendations is slow and checkout shares threads with it.",
            rationale:
              "Its own pool of 20 contains the damage and a popular-items fallback keeps the page whole. Accept less relevant suggestions.",
            reconsider: "If recommendations drive revenue, treat it as critical and give it a stronger budget.",
            exchange: demoExchanges.recsFallback,
          },
          {
            title: "Provider rate-limiting us",
            signal: "429 with Retry-After",
            bestFit: "Back off, honour Retry-After",
            situation: "The provider answers 429 because we exceed our quota.",
            rationale:
              "Wait as told, with jitter, and slow the source of traffic. A breaker does not fix a quota. Accept delayed orders.",
            reconsider: "If it repeats all day, ask for a higher quota or queue payments. See rate limiting.",
            exchange: demoExchanges.rateLimited,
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
  ],
};

/* ---------- Gold-standard 6-step lesson ---------- */

export const circuitBreakerLesson: Lesson = {
  slug: "circuit-breaker-bulkhead",
  title: "Circuit Breakers, Retries, Jitter & Bulkheads",
  subtitle: "Learn why one slow dependency kills an app — and how circuit breakers, safe retries, and bulkheads keep checkout alive.",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why slow is worse than down using threads = rate × latency",
    "Walk the circuit breaker lifecycle: Closed, Open (fail fast), and Half-Open probes",
    "Retry safely: transient errors only, exponential backoff with full jitter, idempotency keys, and a 10% retry budget",
    "Isolate dependencies with bulkheads, pass a shared deadline budget, and return honest fallbacks",
    "Stack resilience guards in outside-in order and pick the right tool for each real outage",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "Why one slow dependency kills checkout — and the 3 pillars that stop it",
      scene: {
        kind: "resilience-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Resilience pillars",
        moments: [
          {
            label: "1 · Circuit Breaker",
            html: true,
            text:
              rpPill("Stop calling what is broken", "bad") +
              rpFlow("50% failures", "Open breaker → Fail fast in ~1 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>electrical breaker box in your home</b> — when a toaster shorts out, the switch flips off right away so the bad wire does not burn down the whole house!",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Watches recent calls to a partner service (like Payments). When half of them fail or time out, it <b>trips open</b> and fails new calls in ~1 ms instead of letting 200 req/s (requests per second) pile up and hang.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Gives the struggling partner a breather to recover while your own workers stay free for healthy traffic.",
              ),
          },
          {
            label: "2 · Safe Retries",
            html: true,
            text:
              rpPill("Hide brief blips safely", "warn") +
              rpFlow("503 / timeout", "Idempotency key + Backoff + Jitter", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Redialing a friend whose call dropped in a tunnel</b> — you wait a few random seconds before trying again, and you do not send the same money transfer twice without checking!",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Smooths over tiny 1-second network hiccups like a <code>503</code> (Service Unavailable — temporary “server busy” error) using <b>exponential backoff</b> (doubling the wait after each try) with <b>full jitter</b> (random waits), an <code>Idempotency-Key</code> (unique request ID so a retry never double-charges), and a <b>10% retry budget</b> so retries never become an outage.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Blind retries across 3 layers (3 × 3 × 3 = 27×) turn 200 req/s (requests per second) into 5,400 req/s and crush a recovering server!",
              ),
          },
          {
            label: "3 · Bulkheads",
            html: true,
            text:
              rpPill("Contain the blast radius", "info") +
              rpFlow("Shared pool clogs", "Separate pools + Deadlines + Fallback", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Watertight doors inside a ship's hull</b> — if one compartment floods, the sealed walls stop water from sinking the rest of the ship!",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Gives each dependency its own separate pool of <b>threads</b> (worker slots handling one request at a time), called a <i>bulkhead</i> — e.g., <b>50 threads</b> for Payments and <b>20 threads</b> for optional Recommendations — paired with a shared request <b>deadline</b> and honest fallbacks.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Even if Recommendations slows down to 3 s, ~97% of orders still finish in 100 ms with a simple popular-items fallback.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how circuit breakers, safe retries, and bulkheads keep one slow partner from crashing your whole app."],
      learned: 1,
    }),

    base({
      short: "Circuit Breaker",
      tag: "TECHNIQUE",
      title: "Circuit Breaker: stop calling a failing service before your threads run out",
      scene: {
        kind: "resilience-breaker",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Circuit breaker states",
        moments: [
          {
            label: "1 · Closed (Normal)",
            html: true,
            text:
              rpPill("Normal traffic · Counting", "ok") +
              rpFlow("Checkout → Breaker (Closed)", "Payments answers in 100 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>green traffic light with a smart counter</b> — every car drives straight through while the light quietly tracks how many cars break down in the last 20 tries.",
              ) +
              rpCard(
                "what",
                "How Closed works",
                "In <b>Closed</b> state, all calls pass through to Payments normally. The breaker keeps a rolling count of the last <b>20 calls</b>. If only 2 of 20 (10%) or 8 of 20 (40%) fail, it stays closed and lets retries and timeouts handle small blips.",
              ) +
              rpCard(
                "why",
                "Why track a window, not 1 error",
                "A single random blip should never shut off Payments — you only trip when a clear pattern of failure appears.",
              ),
          },
          {
            label: "2 · Open (Fail Fast)",
            html: true,
            text:
              rpPill("Tripped at 50% · Fail in ~1 ms", "bad") +
              rpFlow("10 of 20 failed (50%)", "Breaker Open (30 s) → 1 ms error", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>“Bridge Closed” barrier at the highway entrance</b> — drivers turn around in 1 second instead of sitting in a 5-mile dead-end traffic jam!",
              ) +
              rpCard(
                "what",
                "How Open saves your service",
                "Once failures hit <b>50% (10 of 20 calls)</b> — including slow timeouts — the breaker trips <b>Open for 30 s</b>. Every call fails immediately in ~<b>1 ms</b>, holding just <code>200 × 0.001 = 0.2 threads</code> (rate × wait time) instead of 1,000!",
              ) +
              rpCard(
                "good",
                "Double win",
                "Your Checkout threads stay free, and the overloaded Payments server gets 30 seconds of quiet to heal.",
              ),
          },
          {
            label: "3 · Half-Open (Probe)",
            html: true,
            text:
              rpPill("Careful test · 3 probes", "warn") +
              rpFlow("After 30 s → Half-Open", "3/3 ok → Closed · 1 fail → Open", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sending 3 scouts across a repaired bridge</b> before letting 200 trucks roll over at once — if all 3 cross safely, reopen the highway; if even 1 slips, close the gate again!",
              ) +
              rpCard(
                "what",
                "How recovery works",
                "After the <b>30 s</b> cooldown, the breaker moves to <b>Half-Open</b> and lets just <b>3 probe calls</b> through. If <b>3 of 3 succeed</b>, it closes and normal traffic resumes. If <b>any probe fails</b>, it snaps back Open for another 30 s.",
              ) +
              rpCard(
                "why",
                "Why not open the floodgates",
                "Dumping 200 req/s (requests per second) onto a barely-recovered server immediately crashes it a second time.",
              ),
          },
          {
            label: "4 · Thresholds & State",
            html: true,
            text:
              rpPill("Tune per dependency", "info") +
              rpFlow("20-call window · 50% · 30 s · 3 probes", "Count slow calls + errors", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Setting <b>different thermostat limits for your fridge and your oven</b> — a fast cache breaker should trip much sooner than a slow bank-transfer breaker!",
              ) +
              rpCard(
                "what",
                "What counts as a failure",
                "Numbers like <b>20 calls, 50%, 30 s, 3 probes</b> are illustrative defaults. Always count <b>slow calls and timeouts</b> alongside <code>5xx</code> (Server Errors — partner broke) responses, and pair the breaker with timeouts — a breaker adds to timeouts, it never replaces them.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Do not trip the breaker on <code>400 Bad Request</code> errors (caller/user mistake) — an invalid credit card number does not mean Payments is down!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Circuit Breaker Lifecycle Flow",
        subtitle: "How a breaker spots a failing dependency, fails fast to protect threads, and safely probes recovery.",
        chain: ["Normal calls", "50% failures", "Open (fail fast)", "Half-open probes", "Recover"],
        items: [
          { badge: "Closed", label: "Normal calls pass through", detail: "Requests reach Payments (~100 ms) while the breaker tracks the last 20 calls.", tone: "ok" },
          { badge: "Trip", label: "Failure rate hits 50% (10 of 20)", detail: "Errors and slow timeouts cross the threshold and trip the switch.", tone: "bad" },
          { badge: "Open", label: "Fail fast in ~1 ms for 30 s", detail: "Calls return a clear error or fallback immediately (0.2 threads vs 1,000) so Payments can rest.", tone: "bad" },
          { badge: "Probe", label: "Half-open lets 3 test calls through", detail: "Tests whether Payments is healthy without unleashing a full traffic herd.", tone: "warn" },
          { badge: "Recover", label: "3 of 3 probes ok → Close again", detail: "Traffic resumes cleanly; if any probe fails, the breaker reopens for another 30 s.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to walk the circuit breaker states: Closed, Open, Half-Open, and how to tune thresholds per service."],
      learned: 2,
    }),

    base({
      short: "Safe Retries",
      tag: "TECHNIQUE",
      title: "Safe Retries: fix brief blips without starting a retry storm",
      scene: {
        kind: "resilience-retries",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Safe retries & jitter",
        moments: [
          {
            label: "1 · Retryable Errors",
            html: true,
            text:
              rpPill("Transient only · Skip 4xx Client Errors", "info") +
              rpFlow("503 / timeout → Retry", "400 invalid card → Fail now", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Knocking again when someone is briefly on another call</b> (temporary), versus <b>knocking ten times at an empty house with a “Wrong Address” sign</b> (permanent)!",
              ) +
              rpCard(
                "what",
                "Which errors to retry",
                "Retry only <b>transient</b> (temporary) failures: <code>503 Service Unavailable</code>, <code>504 Gateway Timeout</code>, network timeouts, or connection resets. Never retry permanent <code>400 Bad Request</code> or <code>404 Not Found</code> errors — sending the same bad card 3 times just wastes load.",
              ) +
              rpCard(
                "why",
                "Special case: 429 Too Many Requests",
                "When a provider replies <code>429 Too Many Requests</code> with <code>Retry-After: 2 s</code>, obey that wait time (plus small jitter) instead of hammering faster.",
              ),
          },
          {
            label: "2 · Backoff + Jitter",
            html: true,
            text:
              rpPill("Spread the crowd out", "ok") +
              rpFlow("Ceilings: 100, 200, 400, 800 ms", "sleep = random(0, ceiling)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>1,000 concertgoers all walking out at random seconds</b> instead of rushing the single exit door on the exact same “3, 2, 1, GO!” count!",
              ) +
              rpCard(
                "what",
                "Why full jitter beats plain backoff",
                "Plain exponential backoff doubles wait ceilings (<b>100, 200, 400, 800 ms</b>), so callers who failed together wake up together in synchronized waves. <b>Full jitter</b> picks <code>random(0, ceiling)</code> (averaging <b>50, 100, 200, 400 ms</b>) so a recovering server sees a gentle trickle.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Breaks up synchronized <i>thundering herds</i> (that concert-exit rush all hitting the door at once) with one line of math.",
              ),
          },
          {
            label: "3 · Idempotency Key",
            html: true,
            text:
              rpPill("Charge once, never twice", "warn") +
              rpFlow("POST /charge (Idempotency-Key: k-91)", "Retry returns same receipt", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a <b>unique check number (#k-91) on a paper check</b> — if the mail gets delayed and you send a copy with the same number, the bank sees #k-91 was already cashed and refuses to pay it twice!",
              ) +
              rpCard(
                "what",
                "How idempotency makes retries safe",
                "When a charge times out, the money may already have moved while the reply got lost. Attach <code>Idempotency-Key: k-91</code> so the provider remembers the first result and returns it on retry. <b>Without an idempotency key, never retry a payment!</b>",
              ) +
              rpCard(
                "why",
                "Plain-English meaning",
                "<i>Idempotent</i> simply means “doing the same action twice produces the exact same result as doing it once.”",
              ),
          },
          {
            label: "4 · Retry Amplification",
            html: true,
            text:
              rpPill("27× storm vs 10% budget", "bad") +
              rpFlow("3 × 3 × 3 = 27× (5,400 req/s)", "10% budget → 220 req/s cap", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three people in a phone chain each redialing 3 times</b> — one missed call turns into 27 frantic phone calls ringing the same desk at once!",
              ) +
              rpCard(
                "what",
                "How layers multiply & how budgets stop it",
                "If 3 service layers each try 3 times, 1 request becomes <code>3 × 3 × 3 = 27 attempts</code> — turning <b>200 req/s (requests per second) into 5,400 req/s</b>! Fix it by retrying at <b>one layer only</b> and enforcing a <b>10% retry budget</b> (at most 20 extra req/s, capping total load at <b>220 req/s</b>).",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Always place <b>Retry outside the Circuit Breaker</b> (<code>Retry → Breaker → Network</code>): Retry runs first and calls through the Breaker, so the breaker counts every attempt and stops retries immediately once open.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Safe Retry & Budget Flow",
        subtitle: "How to recover from brief 503 (Service Unavailable) errors or timeouts without double-charging customers or causing a retry storm.",
        chain: ["503 / timeout", "Check idempotent", "Backoff + jitter", "10% retry budget"],
        items: [
          { badge: "Signal", label: "Receive transient 503 or timeout", detail: "Confirm the error is temporary; fail fast on permanent 400 (Bad Request) errors.", tone: "warn" },
          { badge: "Safety", label: "Verify Idempotency-Key (k-91)", detail: "Ensure the provider deduplicates repeats so the customer is never charged twice.", tone: "info" },
          { badge: "Wait", label: "Sleep random(0, ceiling) with full jitter", detail: "Spread retries across 100/200/400/800 ms ceilings to avoid synchronized waves.", tone: "ok" },
          { badge: "Budget", label: "Enforce 10% retry budget (220 req/s)", detail: "Cap extra traffic at 10% (220 requests per second) and retry at one layer only so 27× amplification never happens.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to learn which errors are safe to retry, why full jitter matters, how idempotency keys stop double charges, and how retry budgets prevent 27× storms."],
      learned: 3,
    }),

    base({
      short: "Bulkheads",
      tag: "TECHNIQUE",
      title: "Bulkheads, deadlines & honest fallbacks: keep failures small",
      scene: {
        kind: "resilience-bulkhead",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Bulkheads & deadlines",
        moments: [
          {
            label: "1 · Slow Kills Pool",
            html: true,
            text:
              rpPill("Slow is worse than down!", "bad") +
              rpFlow("threads = rate × latency", "200 × 5 s = 1,000 vs pool of 50", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>50 supermarket cashiers all stuck waiting 5 minutes for one slow price-check</b> — even shoppers buying a single apple (Cart) get trapped in line behind them!",
              ) +
              rpCard(
                "what",
                "Why slow beats down for damage",
                "Use Little's Law: <b>threads needed = rate × latency</b>. At <b>200 req/s (requests per second)</b>, normal 100 ms calls need <code>200 × 0.1 = 20</code> threads (30 spare in a pool of 50). When Payments slows to <b>5 s</b>, you need <code>200 × 5 = 1,000</code> threads — all 50 fill up and healthy Cart stalls too! A fast crash (5 ms) only holds <code>200 × 0.005 = 1</code> thread.",
              ) +
              rpCard(
                "why",
                "Why timeouts come first",
                "An 800 ms timeout caps holds to <code>200 × 0.8 = 160</code> threads — much better than 1,000, though still above 50, which is why you also need breakers and bulkheads.",
              ),
          },
          {
            label: "2 · Separate Pools",
            html: true,
            text:
              rpPill("Isolate each dependency", "ok") +
              rpFlow("Payments: 50 · Recs: 20", "Recs slow (3 s) → ~97% orders in 100 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Giving the gift-wrapping counter its own 20-person line</b> separate from the 50-cashier checkout — if gift wrapping gets backed up, regular shoppers still pay and leave in seconds!",
              ) +
              rpCard(
                "what",
                "Bulkhead math in action",
                "If optional Recommendations slows to <b>3 s</b> on a shared pool, it demands <code>200 × 3 = 600</code> threads and stalls Checkout. With its own <b>bulkhead of 20 threads</b> (or a simple max-in-flight counter, called a <i>semaphore</i>), it serves <code>20 ÷ 3 = 6.7 req/s</code> (requests per second), rejects the other 193.3 at once to a fallback, and <b>Payments keeps its 50 threads</b> so <b>~97% of orders still finish in 100 ms</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "One noisy, optional feature can never starve your core money-making path.",
              ),
          },
          {
            label: "3 · Deadlines",
            html: true,
            text:
              rpPill("Pass the remaining clock", "info") +
              rpFlow("2,000 ms deadline · 800 ms/try", "After 2 tries (400 ms left) → Skip #3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A pizza delivery promised in 20 minutes</b> — if 16 minutes have already passed and baking a fresh pie takes 8 minutes, stop and call the customer now instead of baking a late pizza nobody will eat!",
              ) +
              rpCard(
                "what",
                "How deadline budgets work",
                "Carry one overall <b>2,000 ms deadline</b> from the edge across every hop, with each attempt capped at a smaller <b>800 ms timeout</b>. After 2 timeouts (1,600 ms used), only <b>400 ms</b> remain — not enough for an 800 ms try, so Checkout skips Attempt 3 and fails cleanly inside its 2,000 ms promise.",
              ) +
              rpCard(
                "why",
                "Why inner timeout &lt; outer deadline",
                "Stops “zombie work” where downstream servers keep running long after the user's browser already gave up.",
              ),
          },
          {
            label: "4 · Honest Fallbacks",
            html: true,
            text:
              rpPill("Never fake success!", "warn") +
              rpFlow("Recs → Popular items", "Payments → Clear error or PENDING", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant saying <b>“We're out of today's special, here's our classic burger”</b> (optional) versus <b>never handing you an empty box and claiming your meal is paid for</b> (critical)!",
              ) +
              rpCard(
                "what",
                "Honest fallbacks & outside-in stack order",
                "Optional <b>Recommendations</b> can degrade quietly to popular items or an empty list. Critical <b>Payments</b> must return a clear <code>503 Service Unavailable</code> error or save <code>PENDING</code> (payment in progress, reconciled later with <code>k-91</code>) — <b>never fake success</b>. Stack guards <b>outside-in</b> (the outermost wrapper runs first, while <code>Timeout</code> sits closest to the network call): <code>Fallback → Deadline → Retry → Breaker → Bulkhead → Timeout → Call</code>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "After a timeout, never tell the user “Not charged” because the charge might have succeeded — say “We are checking” and reconcile with <code>k-91</code>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Bulkhead Isolation, Deadlines & Honest Fallback Flow",
        subtitle: "How separate pools, deadline propagation, and outside-in guard stacking keep checkout fast under partial failure.",
        chain: ["Shared pool clogs", "Split bulkheads", "Pass deadline", "Honest fallback"],
        items: [
          { badge: "Problem", label: "Shared pool clogs on slow calls", detail: "threads = rate × latency: slow Recommendations (3 s) needs 600 threads and stalls Checkout.", tone: "bad" },
          { badge: "Isolate", label: "Split into separate bulkheads", detail: "Payments gets 50 threads; Recommendations gets 20 (serves 6.7 req/s — requests per second — and rejects overflow instantly).", tone: "ok" },
          { badge: "Budget", label: "Propagate 2,000 ms deadline (800 ms/try)", detail: "Skip any retry whose timeout exceeds the remaining deadline budget.", tone: "info" },
          { badge: "Fallback", label: "Return honest fallback per dependency", detail: "Popular items for optional Recommendations (~97% orders in 100 ms); clear 503 (Service Unavailable) or PENDING (verifying status) for Payments.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see why slow kills shared pools, how bulkheads isolate damage, how deadlines stop zombie work, and how to stack guards outside-in."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Match each real failure to the right resilience tool",
      scene: {
        kind: "resilience-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "When to pick which",
        moments: [
          {
            label: "1 · Payments slow",
            html: true,
            text:
              rpPill("Timeout + Breaker + Bulkhead", "bad") +
              rpFlow("p99 climbs 100 ms → 5 s", "800 ms timeout → Open breaker (~1 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Closing a flooded highway ramp</b> before the backup spills onto every city street — a few drivers take a detour, while the rest of the city keeps moving!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "When <b>p99</b> (99th percentile — the slowest 1% of requests) jumps to 5 s at 200 req/s (requests per second), calls demand 1,000 threads against a pool of 50. Timeouts cap holds, the <b>circuit breaker</b> trips at 50% and fails fast in ~1 ms (0.2 threads), and Payments' own <b>bulkhead</b> keeps Cart healthy.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Some orders get an honest <code>503 Service Unavailable</code> error or <code>PENDING</code> (verifying payment status) state during the slowdown. If slow calls are rare 1-second blips, a timeout plus one jittered retry may be enough.",
              ),
          },
          {
            label: "2 · Flaky 503s",
            html: true,
            text:
              rpPill("Retry + Full Jitter + 10% Budget", "warn") +
              rpFlow("Brief 503 bursts", "Idempotency-Key: k-91 + random(0, ceil)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Trying a busy elevator button once more after a couple of random seconds</b> — brief hiccups vanish seamlessly without jamming the lobby!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Short <code>503 Service Unavailable</code> blips are transient. Retrying with <code>Idempotency-Key: k-91</code> prevents double charges, full jitter across 100/200/400/800 ms spreads callers out, and a <b>10% retry budget</b> (220 req/s — requests per second — max) prevents storms.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Slightly higher latency and up to 10% extra load. If 503 (Service Unavailable) errors last longer than a few retries, let the circuit breaker open instead of retrying endlessly.",
              ),
          },
          {
            label: "3 · Optional recs down",
            html: true,
            text:
              rpPill("Bulkhead (20) + Popular Fallback", "ok") +
              rpFlow("Recs 3 s or down", "Cap at 20 threads → ~97% orders 100 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Serving a hot meal even when the dessert display is broken</b> — nobody walks out of checkout just because “You might also like” is slow!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Giving Recommendations its own <b>bulkhead of 20 threads</b> caps slow calls at <code>20 ÷ 3 = 6.7 req/s</code> (requests per second) and immediately routes the rest to a generic <b>popular-items fallback</b>, keeping Payments' 50 threads untouched.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Less personalized suggestions while Recommendations recovers. If Recommendations ever becomes revenue-critical, give it a dedicated <b>SLA</b> (Service Level Agreement — uptime/speed promise) and stronger pool budget.",
              ),
          },
          {
            label: "4 · 429 rate-limit",
            html: true,
            text:
              rpPill("Back off · Honour Retry-After", "info") +
              rpFlow("429 Retry-After: 2 s", "Wait 2 s + jitter · Slow caller", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A bouncer saying “Wait 2 minutes, we're at capacity”</b> — pushing harder against the door only gets you kicked to the back of the line!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "A <code>429 Too Many Requests</code> means you exceeded the provider's quota, not that it crashed. Respect <code>Retry-After: 2 s</code> plus small jitter and throttle your outgoing rate — a circuit breaker alone does not fix a quota.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Delayed orders during peak bursts. If 429 (Too Many Requests) errors happen all day, request a higher quota or buffer non-urgent work in a queue.",
              ),
          },
        ],
      },
      text: ["Click each outage scenario to see which resilience guard fits best and what trade-off you consciously accept."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Circuit Breakers, Retries & Bulkheads in an interview",
      scene: {
        kind: "resilience-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Outside-in stack", "Fallback → Deadline → Retry → Breaker → Bulkhead → Timeout", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A ship with watertight doors (Bulkheads), an electrical fuse (Breaker), and a calm redial rule (Retries + Jitter)</b> — so one slow partner never sinks Checkout!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Slow is worse than down because <b>threads = rate × latency</b>. I stack guards outside-in: <code>Fallback → Deadline (2,000 ms) → Retry (transient only, idempotency key k-91, full jitter, 10% budget) → Circuit Breaker (50% over 20 calls, 30 s open, 3 probes) → Bulkhead (50 Payments / 20 Recommendations) → Timeout (800 ms)</code>. Retry sits outside the breaker. Recommendations falls back to popular items; Payments fails honestly with 503 (Service Unavailable) or goes PENDING (verifying status), never fake success.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you know the exact math, the exact outside-in order, and the difference between optional and critical fallbacks in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Breaker vs Retry",
            html: true,
            text:
              rpPill("Retry sits outside Breaker", "info") +
              rpFlow("Retry (10% budget)", "Breaker (counts each try & stops storm)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Knocking twice on a door, then stopping the instant a “Closed” sign flips up</b> — the breaker sees every knock and cuts off wasted retries immediately!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>Retries</b> fix brief 1-second blips (503 Service Unavailable or timeouts) on idempotent calls using <code>Idempotency-Key: k-91</code> and a 10% budget (220 req/s instead of 3×3×3 = 27× or 5,400 req/s — requests per second). A <b>Circuit Breaker</b> handles sustained outages by tripping Open at 50% failures — only after a minimum call volume (e.g. 20 calls, so 1 failure at 3 AM doesn't trip it) — and failing fast in ~1 ms. I put <b>Retry outside the Breaker</b> (<code>Retry → Breaker → Network</code>) so every attempt is counted and an open breaker stops further retries right away.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand how retries and breakers cooperate instead of fighting each other.",
              ),
          },
          {
            label: "Q2 · Why Jitter",
            html: true,
            text:
              rpPill("Break thundering herds", "warn") +
              rpFlow("Ceilings: 100, 200, 400, 800 ms", "random(0, ceiling) → Smooth trickle", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Staggering dismissal times after a movie</b> — if 1,000 people all wait exactly 200 ms and walk back at once, they jam the doorway all over again!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Plain exponential backoff (100, 200, 400, 800 ms) keeps callers synchronized in waves, so a recovering server gets hammered again at the exact same millisecond. Adding <b>full jitter</b> — <code>sleep = random(0, ceiling)</code>, averaging 50, 100, 200, 400 ms — spreads retries evenly over time and lets the server recover cleanly. For <code>429 Too Many Requests</code> with <code>Retry-After: 2 s</code>, I honour the server's wait plus jitter.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “just use exponential backoff” without mentioning jitter — synchronized retries still create waves!",
              ),
          },
          {
            label: "Q3 · Slow vs Down",
            html: true,
            text:
              rpPill("threads = rate × latency", "bad") +
              rpFlow("5 s slow → 1,000 threads", "1 ms open breaker → 0.2 threads", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A customer who takes 5 minutes to find their wallet at checkout</b> clogs the line far worse than a “Lane Closed” sign that turns people away in 1 second!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“By Little's Law, <b>threads = rate × latency</b>. At 200 req/s (requests per second) against a pool of 50, a fast crash (5 ms) uses 1 thread, and an open breaker (1 ms) uses 0.2 threads. A slow 5 s dependency demands <b>1,000 threads</b>, fills the pool, and stalls healthy endpoints like Cart. That is why we start with tight per-attempt timeouts (800 ms) inside a 2,000 ms deadline, then add breakers and bulkheads.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “I'll just raise the thread pool to 1,000” — a slower partner still fills any pool and gets crushed by 1,000 in-flight calls.",
              ),
          },
          {
            label: "Q4 · Bulkhead + Fallback",
            html: true,
            text:
              rpPill("Isolate + Be honest", "ok") +
              rpFlow("Payments (50) · Recs (20)", "Recs → Popular · Payments → Honest error", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Watertight ship compartments plus honest signs</b> — flood one optional room without sinking the engine room, and never tell a customer their card was charged when you don't know!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I give each dependency its own <b>bulkhead</b>: 50 threads for Payments and 20 for optional Recommendations. When Recommendations slows to 3 s, its pool serves <code>20 ÷ 3 = 6.7 req/s</code> (requests per second) and rejects the rest straight to a <b>popular-items fallback</b>, so ~97% of orders finish in 100 ms. For Payments, I <b>never fake success</b> — I return a clear 503 (Service Unavailable) error when the breaker is open, or save <code>PENDING</code> (verifying payment status) for timed-out calls and reconcile via a webhook or background job using <code>Idempotency-Key: k-91</code>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you protect critical money paths from optional features and design trustworthy user-facing fallbacks.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions covering Circuit Breakers, Safe Retries + Jitter, Slow vs Down, and Bulkheads + Honest Fallbacks."],
      learned: 6,
    }),
  ],
};
