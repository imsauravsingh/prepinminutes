import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Rate Limiter, Throttling & Admission Control. The candidate leaves able to pick a limit key and place, compare the five algorithms,
 * compute allow/reject decisions, build a correct distributed limiter on Redis, answer limited clients and decide fail-open vs
 * fail-closed, and say why a request-rate limit is not a concurrency limit.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 simChapters (trace x3) · 4 PrepSim trace ·
 * 5 exchanges + explain · 6 PrepSim live · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3 maths, recomputed by the check. */
export const MODEL = {
  limit: 100,
  windowS: 60,
  boundary: { before: 100, after: 100 },
  sliding: { prev: 84, cur: 36, elapsedS: 15 },
  bucket: { capacity: 10, refillPerS: 2, burst: 14, laterS: 3, laterReqs: 6 },
  redis: { count: 99, budget: 100, nodes: 4, tokensPerNode: 25, hotRps: 50000 },
} as const;

export const BOUNDARY_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "100 requests per minute, a burst across the boundary (illustrative)",
  pace: 2.8,
  vars: [
    { id: "time", label: "Time", text: true },
    { id: "fixed", label: "Fixed window", text: true },
    { id: "log", label: "Sliding log", text: true },
    { id: "out", label: "Allowed in that second", text: true },
  ],
  frames: [
    {
      vars: { time: "Start", fixed: "0 of 100", log: "0 of 100", out: "—" },
      hot: "time",
      note: "Limit <b>100 per minute</b>. The fixed window counts per clock minute. The sliding log keeps the time of every allowed request and counts those in the last 60 s.",
    },
    {
      vars: { time: "00:59.5", fixed: "100 of 100", log: "100 of 100", out: "Fixed 100 · Log 100" },
      hot: "fixed",
      note: "100 requests arrive at <b>00:59.5</b>. Both algorithms allow all 100. The window for minute 0 is now full.",
      tone: "good",
    },
    {
      vars: { time: "01:00.0", fixed: "New window: 0 of 100", log: "100 of 100", out: "Fixed 100 · Log 100" },
      hot: "fixed",
      note: "The clock passes <b>01:00</b>. The fixed counter <b>resets to 0</b>. The log still holds 100 timestamps, all under 60 s old.",
      tone: "warn",
    },
    {
      vars: { time: "01:00.5", fixed: "100 of 100", log: "Full: 100 rejected", out: "Fixed 200 · Log 100" },
      hot: "out",
      note: "100 more arrive at <b>01:00.5</b>. Fixed window allows all 100: <b>200 in 1 second</b>, twice the limit. Sliding log allows <b>0</b> of them and rejects 100, so it allowed 100.",
      tone: "bad",
    },
  ],
};

export const SLIDING_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Sliding window counter, 15 s into the window (illustrative)",
  pace: 2.8,
  vars: [
    { id: "prev", label: "Previous window", text: true },
    { id: "cur", label: "Current window", text: true },
    { id: "est", label: "Estimate", text: true },
    { id: "verdict", label: "Decision", text: true },
  ],
  frames: [
    {
      vars: { prev: "84 requests", cur: "36 requests", est: "—", verdict: "—" },
      hot: "prev",
      note: "Keep two counters: <b>84</b> in the previous minute and <b>36</b> so far in this one. We are <b>15 s</b> into the window, so 45 s of the previous minute still overlaps the last 60 s.",
    },
    {
      vars: { prev: "84 requests", cur: "36 requests", est: "84 x 45/60 + 36 = 63 + 36 = 99", verdict: "99 below 100: allow" },
      hot: "est",
      note: "Estimate = 84 x (60 - 15)/60 + 36 = 63 + 36 = <b>99</b>. Below 100, so <b>allow</b>.",
      tone: "good",
    },
    {
      vars: { prev: "84 requests", cur: "37 requests", est: "63 + 37 = 100", verdict: "100 is not below 100: reject next" },
      hot: "verdict",
      note: "The allowed request makes the current count <b>37</b>. The estimate is now <b>100</b>, so the next request is <b>rejected</b>. It is an approximation: it assumes the previous minute was evenly spread.",
      tone: "warn",
    },
  ],
};

export const BUCKET_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Token bucket and leaky bucket, same input (illustrative)",
  pace: 2.8,
  vars: [
    { id: "time", label: "Time", text: true },
    { id: "token", label: "Token bucket (10, +2/s)", text: true },
    { id: "leaky", label: "Leaky bucket (queue 10, 2/s)", text: true },
  ],
  frames: [
    {
      vars: { time: "t = 0 s", token: "10 tokens", leaky: "Queue empty" },
      hot: "time",
      note: "Checkout bucket: capacity <b>10</b>, refill <b>2 per second</b>, starts full. The leaky bucket holds up to 10 queued requests and releases <b>2 per second</b>.",
    },
    {
      vars: { time: "t = 0 s, 14 arrive", token: "10 allowed, 4 get 429. 0 left", leaky: "10 queued, 4 dropped" },
      hot: "token",
      note: "14 requests arrive at once. Token bucket: <b>10 allowed</b>, <b>4 rejected</b> with 429. Leaky bucket: <b>10 queued</b>, <b>4 dropped</b>. The token bucket passes the burst on; the leaky bucket smooths it.",
      tone: "warn",
    },
    {
      vars: { time: "t = 3 s, 6 arrive", token: "6 refilled: 6 of 6 allowed", leaky: "6 drained, 4 left, 6 queued" },
      hot: "token",
      note: "After <b>3 s</b> the token bucket has refilled 3 x 2 = <b>6</b> tokens (capped at 10), so <b>6 of 6</b> are allowed. The leaky bucket drained 6; the new 6 join the 4 left, so 10 are queued.",
      tone: "good",
    },
    {
      vars: { time: "t = 5 s", token: "4 tokens", leaky: "10th request of batch 1 leaves" },
      hot: "leaky",
      note: "At <b>t = 5 s</b> the token bucket holds <b>4</b> tokens (0 after the 6 allowed at 3 s, plus 2 x 2 s). The 10th queued request of the first batch leaves (10 / 2 per second). The second batch finishes at 8 s. Smooth output has a price: <b>added latency</b>.",
    },
  ],
};

/** Step 4: the Redis race and the local plus global split. */
export const REDIS_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "A shared limiter on Redis, limit 100 per minute (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "redis", label: "Redis", text: true },
    { id: "gw", label: "Gateways", text: true },
    { id: "truth", label: "Result", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Start", redis: "count = 99", gw: "A and B idle", truth: "99 of 100 used" },
      hot: "redis",
      note: "Two gateways, A and B, share one count in Redis. <b>99</b> of 100 are used, so exactly one more request fits.",
    },
    {
      vars: { stage: "2 GET", redis: "count = 99", gw: "A reads 99 · B reads 99", truth: "Both see room" },
      hot: "gw",
      note: "<b>GET then SET</b>: A and B each read 99 at the same moment. Each thinks it has the last slot.",
      tone: "warn",
    },
    {
      vars: {
        stage: "3 SET",
        redis: "count = 100",
        gw: "A sets 100, allows · B sets 100, allows",
        truth: "True count 101: over the limit",
      },
      hot: "truth",
      note: "Both write <b>100</b> and both allow. Redis says 100, but the true count is <b>101</b>. That is the race.",
      tone: "bad",
    },
    {
      vars: { stage: "4 INCR", redis: "count = 99, then 100", gw: "A: INCR returns 100, allow", truth: "100 of 100 used" },
      hot: "gw",
      note: "Replay with the fix: Redis starts at 99 again. <b>Atomic INCR</b> adds one and returns the new value in one step. A gets <b>100</b>: allow.",
      tone: "good",
    },
    {
      vars: { stage: "5 INCR", redis: "count = 101", gw: "B: INCR returns 101, reject", truth: "100 allowed, 1 rejected" },
      hot: "gw",
      note: "B gets <b>101</b>: reject. Redis counts the attempt, but only <b>100 were allowed</b>, so the limit holds. A fixed window sets <b>EXPIRE 60</b> on the first INCR; a token bucket runs read, refill, take and write as <b>one Lua script</b>.",
      tone: "good",
    },
    {
      vars: { stage: "6 Hot key", redis: "one shard", gw: "One IP at 50,000 req/s", truth: "One key overloads one shard" },
      hot: "truth",
      note: "A <b>hot key</b>: one IP sends <b>50,000 requests per second</b> to a single key on a single Redis shard. Calling Redis on every request does not scale.",
      tone: "bad",
    },
    {
      vars: {
        stage: "7 Local + global",
        redis: "1 call per 25 requests",
        gw: "4 gateways x 25 tokens = 100",
        truth: "Redis calls down to 4%",
      },
      hot: "redis",
      note: "<b>Local plus global</b>: each of 4 gateways takes <b>25</b> tokens of the 100 per minute budget from Redis, then decides locally. That is <b>1 Redis call per 25 requests</b> (4%). Cost: up to 25 tokens of slack per gateway.",
      tone: "good",
    },
  ],
};

/** Step 6 model: Little's law, in-flight = rate x latency. Slots and reserves are illustrative. */
export const ADMIT = {
  rate: 100,
  fastS: 0.2,
  slowS: 1,
  slots: 20,
  checkoutSlots: 15,
  browseSlots: 5,
  checkoutDemand: 15,
  rejectMs: 5,
  timeoutMs: 5000,
} as const;

export const ADMIT_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Rate limit vs admission control (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 5 requests per second",
  nodes: [
    { id: "client", label: "Clients", color: "client" },
    { id: "gate", label: "Admission", sub: "slots", color: "lb" },
    { id: "checkout", label: "Checkout", color: "server" },
    { id: "pay", label: "Payment", color: "db" },
  ],
  paths: [
    { id: "co", label: "Checkout served", weight: 100, hops: ["client", "gate", "checkout", "pay"], ms: 200, tone: "good" },
    { id: "br", label: "Browse served", weight: 0, hops: ["client", "gate", "checkout"], ms: 200, tone: "good" },
    {
      id: "slow",
      label: "Queued, then timed out",
      weight: 0,
      hops: ["client", "gate", "checkout", "pay"],
      ms: 5000,
      tone: "bad",
    },
    { id: "rej", label: "Rejected fast (503)", weight: 0, hops: ["client", "gate"], ms: 5, tone: "warn" },
  ],
  counters: [
    { label: "Average latency (ms)", value: "avg", warnAbove: 1000 },
    { label: "Checkout served (% of all requests)", value: { path: "co", as: "pct" } },
    { label: "Queued, then timed out (%)", value: { path: "slow", as: "pct" }, warnAbove: 10 },
    { label: "Rejected fast (%)", value: { path: "rej", as: "pct" } },
  ],
  switches: [
    {
      id: "rateFast",
      label: "Rate limit 100/s, payment 0.2 s",
      weights: { co: 100, br: 0, slow: 0, rej: 0 },
      ms: { co: 200, br: 200, slow: 5000, rej: 5 },
      note: "In-flight = 100/s x 0.2 s = <b>20</b>. The 20 slots serve all 100 per second. The rate limit looks fine.",
    },
    {
      id: "rateSlow",
      label: "Rate limit 100/s, payment 1 s",
      weights: { co: 20, br: 0, slow: 80, rej: 0 },
      ms: { co: 1000, br: 1000, slow: 5000, rej: 5 },
      note: "The rate is still 100/s, but in-flight = 100 x 1 s = <b>100</b>. Only 20 slots work, so <b>80%</b> queue and time out. The rate limit did not help.",
    },
    {
      id: "concSlow",
      label: "Concurrency limit 20, payment 1 s",
      weights: { co: 20, br: 0, slow: 0, rej: 80 },
      ms: { co: 1000, br: 1000, slow: 5000, rej: 5 },
      note: "Only <b>20</b> in flight. Accepted throughput is 20/s. The other <b>80%</b> are rejected in 5 ms, so clients retry or back off at once instead of waiting.",
    },
    {
      id: "flood",
      label: "Browse flood, shared 20 slots",
      weights: { co: 3, br: 17, slow: 0, rej: 80 },
      ms: { co: 1000, br: 1000, slow: 5000, rej: 5 },
      note: "Demand: 15 checkout and 85 browse per second. Shared slots go in proportion, so checkout gets <b>3</b> of its 15. Browse is starving checkout.",
    },
    {
      id: "priority",
      label: "Browse flood, 15 slots reserved for checkout",
      weights: { co: 15, br: 5, slow: 0, rej: 80 },
      ms: { co: 1000, br: 1000, slow: 5000, rej: 5 },
      note: "<b>15</b> slots are reserved for checkout and <b>5</b> for browse. Checkout gets all <b>15</b> it asked for. The flood is rejected, not checkout.",
    },
  ],
};

const exchanges = {
  fixed: {
    name: "Fixed window",
    topology: {
      nodes: [
        [65, 40, "Burst A", "100 at 00:59.5"],
        [282, 40, "Window 1", "count 100"],
        [65, 135, "Burst B", "100 at 01:00.5"],
        [282, 135, "Window 2", "count 100"],
      ],
      edges: [
        [0, 1, "allowed"],
        [2, 3, "allowed"],
      ],
      description:
        "The counter resets at 01:00, so both bursts are allowed: 200 requests in 1 second at a limit of 100 per minute.",
    },
    takeaway: "Fixed window: one counter, cheap, but up to 2x the limit across a boundary.",
  },
  token: {
    name: "Token bucket",
    topology: {
      nodes: [
        [65, 40, "Client"],
        [282, 40, "Bucket", "10, +2/s"],
        [282, 135, "Service"],
      ],
      edges: [
        [0, 1, "request"],
        [1, 2, "if token"],
      ],
      description:
        "Each request takes one token. The bucket refills 2 per second up to 10, so a quiet client can burst up to 10.",
    },
    takeaway: "Token bucket: two values per key, bursts up to capacity, steady rate over time.",
  },
  leaky: {
    name: "Leaky bucket",
    topology: {
      nodes: [
        [65, 40, "Client"],
        [282, 40, "Queue", "holds 10"],
        [282, 135, "Service", "2 per second"],
      ],
      edges: [
        [0, 1, "request"],
        [1, 2, "drain"],
      ],
      description: "Requests wait in a queue of 10 and leave at 2 per second. A full queue drops the rest.",
    },
    takeaway: "Leaky bucket: smooth output for a fixed-rate downstream, at the cost of waiting.",
  },
  search429: {
    name: "429 on public search",
    caller: "Client",
    service: "Gateway limiter",
    messages: [
      { direction: "send", label: "GET /search · 101st request, 45 s into the minute" },
      { direction: "receive", label: "429 Too Many Requests · Retry-After: 15 (60 - 45)" },
    ],
    takeaway: "Tell the client when to come back: Retry-After in seconds. Well-behaved clients wait and add jitter.",
  },
  checkout429: {
    name: "429 on checkout",
    caller: "Client",
    service: "Checkout limiter",
    messages: [
      { direction: "send", label: "POST /checkout · bucket empty" },
      { direction: "receive", label: "429 · Retry-After: 1 (next token in 0.5 s, rounded up)" },
    ],
    takeaway: "An empty bucket refilling 2 per second has a token in 0.5 s. Retry-After uses whole seconds, so say 1.",
  },
  place: {
    name: "Gateway vs service",
    topology: {
      nodes: [
        [65, 40, "Gateway", "per key"],
        [282, 40, "Service", "per resource"],
        [65, 135, "Client"],
      ],
      edges: [
        [2, 0, "request"],
        [0, 1, "passed"],
      ],
      description:
        "The gateway applies coarse per-key and per-IP limits before work starts. The service applies per-resource or cost-based limits it alone can see.",
    },
    takeaway: "Gateway for coarse per-key limits. Service for per-resource or cost-based limits.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: limit at the edge, cap work inside",
    wide: true,
    topology: {
      width: 600,
      height: 240,
      nodes: [
        [70, 150, "Client"],
        [250, 150, "Gateway", "local bucket"],
        [250, 40, "Redis", "global count"],
        [480, 150, "Service", "20 slots"],
      ],
      edges: [
        [0, 1, "request"],
        [1, 2, "INCR"],
        [1, 3, "admitted"],
      ],
      description:
        "The client calls the gateway. The gateway spends tokens from a local bucket and refills them from Redis in batches. Admitted requests reach the service, which caps work in flight at 20 slots.",
    },
    takeaway: "Rate limit by key at the edge. Concurrency limit by slots inside.",
  },
  {
    name: "Limited client",
    caller: "Client",
    service: "Gateway",
    messages: [
      { direction: "send", label: "POST /login · over 5 per minute" },
      { direction: "receive", label: "429 · Retry-After: 30" },
    ],
    takeaway: "Always say 429 with Retry-After. A silent drop makes clients retry harder.",
  },
  {
    name: "Redis down",
    caller: "Gateway",
    service: "Redis",
    messages: [
      { direction: "send", label: "INCR login:ip:account · no answer in 20 ms" },
      { direction: "receive", label: "Fallback: local bucket decides. Browsing fails open, login fails closed" },
    ],
    takeaway: "Decide the failure mode per route before the outage, not during it.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Let good traffic in, stop the rest",
  overview: {
    title: "How does the shop API stay up under abuse?",
    context:
      "Four pressures hit the shop API: a scraper at 500 requests per second on public search, a brute-force attacker on login, one noisy partner using the whole shared budget, and a cost spike from an expensive endpoint. Ask who the caller is, what one request costs, and what happens if the limiter fails.",
    options: [
      {
        name: "No limit",
        interaction: "Every request is served.",
        useWhen: "A private tool with a few trusted callers.",
        poorFit: "A public API.",
        example: "A scraper at 500 req/s starves normal shoppers.",
        benefit: "Nothing to build.",
        cost: "One bad caller can take everyone down.",
        limitation: "No protection, no fairness.",
      },
      {
        name: "Static block list",
        interaction: "Known bad addresses are refused.",
        useWhen: "A known attacker with a fixed address.",
        poorFit: "Rotating botnets and shared addresses.",
        example: "Block 203.0.113.9 after the first scrape.",
        benefit: "Cheap and simple.",
        cost: "Someone must notice and update it.",
        limitation: "Always reacts after the damage.",
      },
      {
        name: "Per-key limit",
        interaction: "Count requests per key and reject above a rate.",
        useWhen: "Any public API with identifiable callers.",
        poorFit: "A slow dependency that overloads at a low rate.",
        example: "100 requests per minute per API key.",
        benefit: "Fair share, automatic.",
        cost: "A counter per key, shared across gateways.",
        limitation: "Counts requests, not work in progress.",
      },
      {
        name: "Limit plus admission control",
        interaction: "Rate limit by key, and cap in-flight work.",
        useWhen: "A dependency can slow down, such as payments.",
        poorFit: "A tiny internal tool.",
        example: "20 slots, 15 reserved for checkout.",
        benefit: "Protects from slow dependencies and keeps checkout alive.",
        cost: "More to tune and explain.",
        limitation: "Reserved slots can sit idle.",
      },
    ],
    stages: [
      { label: "Identify", summary: "Pick the key: IP, account, API key or endpoint." },
      { label: "Count", summary: "Track usage with an algorithm and a store." },
      { label: "Decide", summary: "Allow, delay or reject; open or closed on failure." },
      { label: "Respond", summary: "Send 429 with Retry-After." },
    ],
    comparisons: [
      {
        label: "Choose the key",
        question: "Who exactly are you limiting?",
        cases: [
          {
            situation: "A scraper hits public search at 500 req/s with one API key.",
            choice: "Limit by API key",
            path: ["Request", "Key lookup", "100 per minute"],
            benefit: "Stops that caller; others are unaffected.",
            cost: "A new key evades it, so key signup needs care.",
          },
          {
            situation: "An attacker tries passwords on one account, 5 tries per minute allowed.",
            choice: "Limit by IP plus account",
            path: ["Request", "IP and account", "5 per minute"],
            benefit: "Stops one IP guessing on one account. Add a lower global cap per account to stop many IPs.",
            cost: "Two keys to store and a lock-out risk.",
          },
        ],
        exercise: {
          prompt: "Login brute force from 200 office users behind one shared NAT address. Which key?",
          choices: [
            {
              label: "IP only",
              consequence:
                "All 200 users share one address, so a few failed logins block the whole office. A botnet rotating IPs gets through.",
            },
            {
              label: "Account only",
              consequence: "Stops guessing on one account, but an attacker can lock any user out by guessing on purpose.",
            },
            {
              label: "IP plus account",
              consequence:
                "The best fit: limit each account per IP, with a lower global cap per account. One office does not block another.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "A limit protects the shop four ways: <b>abuse</b> (scrapers, brute force), <b>fairness</b> (one noisy partner), <b>cost</b> (an expensive endpoint) and <b>protection</b> (the system stays up).",
    "Every limiter picks a <b>key</b>, a <b>place</b> and an <b>answer</b>. Compare four approaches, then pick the key for the exercise. IP alone fails behind a shared NAT.",
  ],
  metrics: { ask: ["Who and how much?"], algo: ["—"], fail: ["—"] },
  learned: 0,
});

export const rateLimitingLesson: Lesson = {
  slug: "rate-limiting-admission-control",
  title: "Rate Limiter, Throttling & Admission Control",
  subtitle: "Pick a key, count with the right algorithm, share it across servers, answer politely and cap work in flight.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "client", label: "Client", shape: "hex", color: "client", icon: "users", u: 0, v: 4, size: 1.0 },
    { id: "gate", label: "Gateway", sub: "limiter", shape: "hex", color: "lb", icon: "server", u: 6, v: 4, size: 1.0 },
  ],
  links: [{ a: "client", b: "gate" }],
  metricsSpec: [
    { id: "ask", label: "Ask", icon: "activity" },
    { id: "algo", label: "Algorithm", icon: "gauge" },
    { id: "fail", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Say why a system limits traffic and choose the limit key and the place",
    "Compare fixed window, sliding log, sliding window counter, token bucket and leaky bucket",
    "Work out allow and reject decisions for three algorithms",
    "Design a distributed limiter on Redis and name its failure modes",
    "Answer limited clients and choose fail-open or fail-closed, throttle or reject",
    "Tell admission control from rate limiting",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Algorithms",
      tag: "TECHNIQUE",
      title: "Five ways to count",
      exchanges: [exchanges.fixed, exchanges.token, exchanges.leaky],
      text: [
        "At a limit of <b>100 per minute</b>, the five algorithms differ in memory per key, burst behaviour and accuracy. Open <b>Comparison table</b> and reveal each row.",
        "Fixed window is cheapest but lets a burst through at the boundary. Sliding log is exact but stores every timestamp. Token bucket and leaky bucket are <b>not</b> the same: one allows bursts, the other smooths output.",
      ],
      learned: 1,
      metrics: { ask: ["How much memory?"], algo: ["Five options"], fail: ["Boundary burst"] },
      board: {
        mode: "columns",
        prompt: "Five algorithms at 100 per minute",
        columns: [
          { id: "mem", label: "Memory per key" },
          { id: "burst", label: "Bursts" },
          { id: "acc", label: "Exact?" },
          { id: "best", label: "Best for" },
        ],
        cards: [
          { id: "m1", text: "1 counter", col: "mem" },
          { id: "m2", text: "Up to 100 times", col: "mem" },
          { id: "m3", text: "2 counters", col: "mem" },
          { id: "m4", text: "2 values", col: "mem" },
          { id: "m5", text: "A queue", col: "mem" },
          { id: "b1", text: "2x at the edge", col: "burst" },
          { id: "b2", text: "None above the limit", col: "burst" },
          { id: "b3", text: "Small", col: "burst" },
          { id: "b4", text: "Up to capacity", col: "burst" },
          { id: "b5", text: "None, output is smooth", col: "burst" },
          { id: "a1", text: "Exact per window only", col: "acc" },
          { id: "a2", text: "Exact", col: "acc" },
          { id: "a3", text: "Close, not exact", col: "acc" },
          { id: "a4", text: "Exact average rate", col: "acc" },
          { id: "a5", text: "Exact output rate", col: "acc" },
          { id: "f1", text: "Simple quotas", col: "best" },
          { id: "f2", text: "Login, small limits", col: "best" },
          { id: "f3", text: "Public API at scale", col: "best" },
          { id: "f4", text: "Legit bursty users", col: "best" },
          { id: "f5", text: "Fixed-rate target", col: "best" },
        ],
        compare: {
          rows: ["Fixed window", "Sliding log", "Sliding window counter", "Token bucket", "Leaky bucket"],
          reveal: true,
          guided: true,
          notes: [
            "One counter per window. The counter resets, so 100 at the end plus 100 at the start is 200 in 1 s.",
            "Stores a timestamp per allowed request. Exact, but memory grows with the limit.",
            "Weights the previous window: two counters, close to exact.",
            "Tokens refill at a fixed rate. A full bucket allows a burst up to capacity.",
            "Requests queue and leave at a fixed rate. Smooth for the next system, slower for the caller.",
          ],
          summary: {
            title: "Say the trade-off",
            points: [
              "Fixed window: cheap, boundary burst. Sliding log: exact, memory heavy.",
              "Sliding counter: cheap and close. Token bucket: bursts allowed.",
              "Leaky bucket: smooth output, added waiting.",
            ],
          },
        },
      },
    }),
    base({
      short: "Do the maths",
      tag: "TECHNIQUE",
      title: "Compute the decision",
      simChapters: [
        {
          label: "Boundary burst",
          instruction: "Press the arrow through 4 frames. Fixed window vs sliding log at 100 per minute.",
          sim: BOUNDARY_SIM,
        },
        {
          label: "Sliding counter",
          instruction: "Press the arrow through 3 frames. Weight the previous window, add the current one.",
          sim: SLIDING_SIM,
        },
        {
          label: "Buckets",
          instruction: "Press the arrow through 4 frames. 14 requests at once, then 6 after 3 s.",
          sim: BUCKET_SIM,
        },
      ],
      text: [
        "Three short traces, <b>press the arrow</b> in each. All numbers are illustrative.",
        "<b>1</b>: fixed window allows 200 in 1 s; sliding log allows 100. <b>2</b>: estimate 84 x 45/60 + 36 = 99, so allow. <b>3</b>: token bucket allows 10 and rejects 4, then allows 6 after 3 s. Leaky bucket queues 10 and drops 4.",
      ],
      learned: 3,
      metrics: { ask: ["Allow or reject?"], algo: ["Do the sum"], fail: ["Off-by-one"] },
    }),
    base({
      short: "Shared limiter",
      tag: "TECHNIQUE",
      title: "Many gateways, one count",
      sim: REDIS_SIM,
      text: [
        "Several gateways must share one count. The trace has <b>7 frames</b>: <b>press the arrow</b>. Numbers are illustrative.",
        "GET then SET races: both read 99 and both allow, true count 101. <b>Atomic INCR</b> (or one Lua script) returns 100 and 101, so the second is rejected. A hot key overloads one shard; a <b>local plus global</b> split cuts Redis calls to 1 per 25 requests.",
      ],
      learned: 4,
      metrics: { ask: ["Who counts?"], algo: ["INCR or Lua"], fail: ["Race, hot key"] },
    }),
    base({
      short: "Answer them",
      tag: "TECHNIQUE",
      title: "What does the limited client get?",
      exchanges: [exchanges.search429, exchanges.checkout429, exchanges.place],
      explain: [
        {
          label: "Login brute force",
          question: "Five tries a minute on one account. Key, place, and what if Redis dies?",
          example: "Key IP plus account, 5 per minute, at the gateway. Pressure: a brute-force attacker.",
          reasoning:
            "IP alone fails: a shared NAT blocks a whole office and a botnet rotates IPs. <b>Fail closed</b> or use a strict local fallback: open means no protection exactly when someone attacks.",
        },
        {
          label: "Scraper on search",
          question: "A scraper hits public search. What does it get back?",
          example: "Key API key, 100 per minute, at the gateway. It is at 45 s into the window.",
          reasoning:
            "<b>429</b> with <b>Retry-After: 15</b> (60 - 45). Fail <b>open</b> here: if the limiter breaks, browsing should keep working. Reject, do not queue: queuing a scraper wastes memory.",
        },
        {
          label: "Checkout burst",
          question: "A legit shopper bursts 14 requests. Throttle or reject?",
          example: "Key user, token bucket 10 with +2/s, empty after the burst.",
          reasoning:
            "<b>Reject</b> with 429 and <b>Retry-After: 1</b> (0.5 s rounded up) when the user can retry. <b>Throttle</b> (delay or queue) when the client cannot, at the cost of latency. A cost spike on one expensive endpoint is limited by endpoint, in the service.",
        },
        {
          label: "Noisy partner",
          question: "One partner uses the shared budget. Key and place?",
          example: "Key the partner's API key, quota per tier (free vs paid), enforced at the gateway.",
          reasoning:
            "The gateway sees the key before any work starts. Send <b>X-RateLimit-*</b> headers (de facto, not a standard) so the partner sees the quota. Per-resource and cost-based limits belong in the service.",
        },
      ],
      text: [
        "A limited client should get <b>429 Too Many Requests</b> and a <b>Retry-After</b> in seconds. Reject, or <b>throttle</b> by delaying. Decide <b>fail-open</b> or <b>fail-closed</b> per route.",
        "Open <b>Worked example</b> and read the four cases. Keys by pressure: scraper by API key, login by IP plus account, partner by API key, cost spike by endpoint.",
      ],
      learned: 5,
      metrics: { ask: ["What to say?"], algo: ["429 + Retry-After"], fail: ["Open or closed"] },
    }),
    base({
      short: "Cap in-flight",
      tag: "TECHNIQUE",
      title: "A rate limit is not enough",
      sim: ADMIT_SIM,
      text: [
        "Numbers are <b>illustrative</b>. In-flight = rate x latency. Checkout takes 0.2 s, so 20 slots serve 100 per second (20 / 0.2). Try the switches in order.",
        "When payment slows to 1 s, the same 100/s means <b>100</b> in flight (100 x 1) and queues and timeouts follow. A <b>concurrency limit of 20</b> rejects the excess fast. With a browse flood, <b>15</b> slots for checkout and <b>5</b> for browse protect checkout.",
        "Next: Backpressure and Load Shedding, Circuit Breaker and Bulkhead.",
      ],
      learned: 6,
      metrics: { ask: ["How many in flight?"], algo: ["Slots"], fail: ["Slow dependency"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which algorithm for which job?",
      compare: {
        subject: "The shop",
        question: "What matters most: exactness, scale, bursts or a fixed downstream rate?",
        cases: [
          {
            title: "Login attacks",
            signal: "5 tries per minute per account",
            bestFit: "Sliding log",
            situation: "Attackers guess passwords on one account.",
            rationale:
              "Small limits need exact counts. A fixed counter would allow 10 tries across a boundary. Memory for 5 timestamps per key is cheap.",
            reconsider: "If the limit grows to thousands, move to a sliding window counter.",
          },
          {
            title: "Public API fairness",
            signal: "Millions of keys, 100 per minute",
            bestFit: "Sliding window counter",
            situation: "Many API keys, each with the same fair share.",
            rationale: "Two counters per key and no boundary burst. Accept an approximation.",
            reconsider: "If billing needs exact counts, count usage separately.",
          },
          {
            title: "Checkout with real bursts",
            signal: "Legit bursts of about 10",
            bestFit: "Token bucket",
            situation: "Shoppers click fast, then go quiet.",
            rationale: "Allows a burst up to capacity and a steady rate over time. Accept bursts reaching the service.",
            reconsider: "If the service cannot take a burst, add a concurrency limit.",
          },
          {
            title: "Fixed-rate target",
            signal: "Payment takes 2 per second",
            bestFit: "Leaky bucket or concurrency limit",
            situation: "A downstream that must see a steady stream.",
            rationale: "Smooth output protects it. Accept added latency while requests wait.",
            reconsider: "If callers cannot wait, reject with 429 instead.",
          },
        ],
      },
      text: [
        "Pick by the signal: how exact, how many keys, how bursty, what is downstream. Select each case and say the cost you accept.",
        "Rate limiting counts requests. Admission control caps work in flight. Many systems use both.",
      ],
      learned: 6,
      metrics: { ask: ["Fit the job"], algo: ["Name the cost"], fail: ["Over-engineering"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the traces show?",
          example:
            "Fixed window allowed 200 in 1 s at a limit of 100 per minute, GET then SET let 101 through, and a 100/s rate limit still had 100 in flight when payment slowed to 1 s (illustrative).",
          reasoning:
            "Each simple design has a failure: boundary bursts, races, and slow dependencies. Name the failure when you pick a design.",
        },
        {
          label: "Decision",
          question: "What would you build?",
          example: "A public shop API on several gateways.",
          reasoning:
            "Token bucket per key at the gateway, refilled from Redis in batches of 25 tokens (one atomic Lua script or INCR), 429 with Retry-After, and a 20-slot concurrency limit with 15 reserved for checkout.",
        },
        {
          label: "Change the choice",
          question: "What if Redis is down for 30 s?",
          example: "Browsing and login both rely on the shared count.",
          reasoning:
            "Fail open allows everything and leaves login unprotected. Fail closed rejects everything and takes the shop down. Use a local fallback bucket per node, open for browsing and strict for login.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“I pick a key per threat: API key for partners, IP plus account for login. At the gateway I run a token bucket, with atomic counts in Redis and a local batch to keep calls low.”",
          reasoning:
            "Add the rest: “Limited clients get 429 with Retry-After. If Redis fails I fall back to local buckets, open for browsing and closed for login. I also cap in-flight work, because a rate limit does not protect against a slow dependency.” Next: Backpressure and Load Shedding, Circuit Breaker and Bulkhead.",
        },
      ],
      text: [
        "“I pick a key per threat and run a token bucket at the gateway, with atomic counts in Redis and a local batch to keep Redis calls low. Limited clients get 429 with Retry-After.”",
        "“If Redis fails, a local fallback decides: open for browsing, closed for login. I also cap in-flight work and reserve slots for checkout, since a rate limit does not protect against a slow dependency.”",
      ],
      learned: 6,
      metrics: { ask: ["Key, place, answer"], algo: ["Token bucket"], fail: ["Redis down"] },
    }),
  ],
};
