import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Rate Limiter, Throttling & Admission Control.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars       · Why limit traffic, Rate Limiter (per-user), Admission Control (server load)
 *   2 Algorithms      · Fixed Window, Sliding Window, Token Bucket, Leaky Bucket
 *   3 Distributed     · Race condition, Atomic Redis (INCR/Lua), Local+Global batching, Fail-open vs Fail-closed
 *   4 Admission Ctrl  · Slow downstream & Little's Law, In-flight cap, Priority load shedding, 429 vs 503
 *   5 Choose          · Match real workloads to the right guard & algorithm
 *   6 Interview       · Interactive whiteboard Q&As covering algorithms, Redis+Lua, Redis outage, and 429 vs 503
 * Preserves MODEL, BOUNDARY_SIM, SLIDING_SIM, BUCKET_SIM, REDIS_SIM, ADMIT, and ADMIT_SIM exports verbatim.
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

export const rateLimitingLesson: Lesson = {
  slug: "rate-limiting-admission-control",
  title: "Rate Limiter, Throttling & Admission Control",
  subtitle: "Stop abuse with per-user rate limits, share counts atomically in Redis, and protect servers with admission control.",
  level: "Intermediate",
  minutes: 12,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Tell per-user rate limiting apart from server-load admission control using everyday mental models",
    "Compare Fixed Window, Sliding Window, Token Bucket, and Leaky Bucket—and pick the right one for bursts",
    "Prevent race conditions and hot keys across multiple gateways using atomic Redis Lua scripts and local batches",
    "Cap live in-flight work, shed low-priority traffic during slowdowns, and return polite 429 vs 503 responses",
    "Answer common interview follow-ups on algorithms, distributed Redis races, fail-open vs fail-closed, and 429 vs 503",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "3 guards that keep your API standing under heavy traffic",
      scene: {
        kind: "ratelimit-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 traffic guards",
        moments: [
          {
            label: "1 · Why Limit Traffic",
            html: true,
            text:
              rpPill("Stop abuse · Stay fair", "warn") +
              rpFlow("500 req/s scraper", "Starves normal shoppers", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>popular bakery with no line rules</b>. If one person orders 500 croissants at once, the oven melts down and every regular customer walks out hungry!",
              ) +
              rpCard(
                "what",
                "4 problems limits solve",
                "They stop <b>abuse</b> (scrapers and password-guessing bots), keep things <b>fair</b> (one noisy partner can't hog the whole app), control <b>cloud bills</b> (expensive AI/search endpoints), and keep the system <b>alive</b>.",
              ) +
              rpCard(
                "good",
                "First question to ask",
                "<b>Who are you counting?</b> Pick the right key: API key for partners, or <b>IP + account</b> for login (IP alone blocks a whole office sharing one Wi-Fi router, known as a shared NAT).",
              ),
          },
          {
            label: "2 · Rate Limiter (Per-User)",
            html: true,
            text:
              rpPill("Quota per caller · 429", "info") +
              rpFlow("Caller key", "Max 100 requests / min", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>amusement park punch card</b>. Every guest gets 10 ride punches per hour—once your card is full, you wait until the next hour while everyone else keeps riding!",
              ) +
              rpCard(
                "what",
                "What it is",
                "A traffic guard at your front door (<b>API Gateway</b>) that counts how many requests each caller sends over time—like <code>100 req/min</code> per API key. Over-limit callers get <b>429 Too Many Requests</b>.",
              ) +
              rpCard(
                "bad",
                "Blind spot",
                "A rate limit only counts how fast requests <i>arrive</i>—it has no idea if your database or payment provider suddenly got 5× slower!",
              ),
          },
          {
            label: "3 · Admission Control (Load)",
            html: true,
            text:
              rpPill("Server health · 503", "ok") +
              rpFlow("Live work = 20 slots", "Shed extras before crash", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant fire-code occupancy sign</b>: max 20 diners seated inside at once. Even if guests arrive politely, no one else enters until a table opens—and VIP checkout tables stay reserved!",
              ) +
              rpCard(
                "what",
                "What it is",
                "A safety cap inside your service that limits <b>live in-flight requests</b> (concurrency slots). When the server is full, it drops cheap requests fast (<i>load shedding</i>) with <b>503 Service Unavailable</b> so checkout stays fast.",
              ) +
              rpCard(
                "why",
                "Why you need both",
                "<b>Rate limiting</b> protects you from greedy callers. <b>Admission control</b> protects your servers from melting when a downstream dependency slows down.",
              ),
          },
        ],
      },
      text: ["Compare why traffic limits exist, how per-user Rate Limiting works, and why Admission Control caps live server load."],
      learned: 1,
    }),

    base({
      short: "Algorithms",
      tag: "TECHNIQUE",
      title: "4 ways to count requests without letting bursts break your app",
      scene: {
        kind: "ratelimit-algos",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Counting algorithms",
        moments: [
          {
            label: "Algo 1: Fixed Window (Cheap, But 2× Edge Burst!)",
            html: true,
            text:
              rpPill("1 counter · Boundary bug", "warn") +
              rpFlow("100 at :59 + 100 at :00", "200 in 1 second!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>cookie jar that resets every hour on the dot</b>. A sneaky kid eats 100 cookies at 1:59 PM and 100 more at 2:00 PM—200 cookies in two minutes!",
              ) +
              rpCard(
                "what",
                "How it works",
                "Keep one tiny counter per clock minute (e.g., <code>limit = 100/min</code>). Super cheap in memory, but when the clock flips from <code>00:59</code> to <code>01:00</code>, the counter resets to zero—letting up to <b>2× the limit</b> slip through right across the edge.",
              ) +
              rpCard(
                "good",
                "Best for",
                "Simple internal quotas where a short double-burst won't hurt your backend.",
              ),
          },
          {
            label: "Algo 2: Sliding Window (Exact Log vs Weighted Counter)",
            html: true,
            text:
              rpPill("No boundary burst", "info") +
              rpFlow("84 × 75% + 36", "Est = 99 (< 100 → Allow)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking the <b>last 60 seconds on a moving stopwatch</b> instead of resetting at the top of the minute—no midnight loophole!",
              ) +
              rpCard(
                "what",
                "Two flavors",
                "<b>Sliding Log</b> saves every request timestamp (100% exact, great for tight 5/min login caps, but uses more memory). <b>Sliding Window Counter</b> keeps just 2 numbers (previous minute + current minute) and blends them by overlap time—tiny memory and nearly exact!",
              ) +
              rpCard(
                "good",
                "Best for",
                "<b>Sliding Log</b> for strict login security; <b>Sliding Window Counter</b> for millions of public API keys.",
              ),
          },
          {
            label: "Algo 3: Token Bucket (Friendly Bursts + Steady Refill)",
            html: true,
            text:
              rpPill("Most popular · Bursts OK", "ok") +
              rpFlow("14 burst (cap 10, +2/s)", "10 Allowed · 4 get 429", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>arcade token jar</b> that holds up to 10 tokens and drips in 2 fresh tokens every second. A quiet user builds up 10 tokens and can click fast in a burst, then settles to 2 per second!",
              ) +
              rpCard(
                "what",
                "How it works",
                "Store only <b>2 values per user</b> (current tokens + last refill time). Each request spends 1 token; if the jar is empty, reply immediately with <b>429 Too Many Requests</b> and <code>Retry-After: 1</code> (telling the client to wait 1 second).",
              ) +
              rpCard(
                "why",
                "Why APIs love it",
                "Real humans click in short bursts and then pause. Token Bucket feels natural while still enforcing a strict long-term average rate.",
              ),
          },
          {
            label: "Algo 4: Leaky Bucket (Smooth Steady Drip)",
            html: true,
            text:
              rpPill("Smooth output · Adds wait", "info") +
              rpFlow("Spiky 14 requests", "Queue 10 · Drain 2/s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>funnel with a tiny hole at the bottom</b>. No matter how fast you pour water in, it drips out at one calm, steady pace—and overflows if the funnel fills up!",
              ) +
              rpCard(
                "what",
                "How it works",
                "Incoming requests wait in a fixed-size queue (say 10 slots) and leave at a strict steady rate (2/sec). Extra requests past the queue size are dropped.",
              ) +
              rpCard(
                "bad",
                "Trade-off vs Token Bucket",
                "Protects fragile fixed-rate partners (like a legacy payment bank), but queuing adds <b>extra waiting time (latency)</b> for callers.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Per-Request Rate Limit Decision Flow",
        subtitle: "How the gateway checks a caller's quota and either forwards the request or replies politely with 429.",
        chain: ["Request", "Check quota", "Allow (200) or Reject (429)"],
        items: [
          { badge: "Arrive", label: "Request hits the API Gateway", detail: "Extract the limit key (API key, user ID, or IP + account for login).", tone: "info" },
          { badge: "Check", label: "Run the chosen algorithm (e.g., Token Bucket)", detail: "Refill tokens based on elapsed time and check if at least 1 token is available.", tone: "info" },
          { badge: "Allow", label: "Token available → forward to backend (200 OK)", detail: "Deduct 1 token and attach remaining quota headers so the client knows its budget.", tone: "ok" },
          { badge: "Reject", label: "Bucket empty → stop at the edge (429)", detail: "Return 429 Too Many Requests with Retry-After seconds so the backend does zero wasted work.", tone: "warn" },
        ],
      },
      text: ["Step through Fixed Window, Sliding Window, Token Bucket, and Leaky Bucket to see how each handles bursts and memory."],
      learned: 2,
    }),

    base({
      short: "Distributed",
      tag: "TECHNIQUE",
      title: "Many gateways, one shared limit (without races or melting Redis)",
      scene: {
        kind: "ratelimit-distributed",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Distributed limiter",
        moments: [
          {
            label: "Distributed 1: The Race Condition (Read, Then Write)",
            html: true,
            text:
              rpPill("Race bug · Over limit!", "bad") +
              rpFlow("GW A & B both read 99", "Both write 100 → 101 allowed!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two bouncers at two doors checking the same clipboard</b>. Both glance at <i>99 inside</i> at the exact same second, both let 1 more guest in, and both write <i>100</i>—now 101 people are inside!",
              ) +
              rpCard(
                "what",
                "Why it happens",
                "When 3 gateways share one counter in <b>Redis</b> (a fast shared in-memory counter store) using separate <code>GET</code> and <code>SET</code> commands, two requests arriving together read the same old count and overwrite each other (a <i>race condition</i>).",
              ) +
              rpCard(
                "bad",
                "Under heavy bots",
                "A bot blasting 100 parallel requests can sneak way past your limit before the counter catches up.",
              ),
          },
          {
            label: "Distributed 2: One-Step Atomic Check (Redis INCR & Lua)",
            html: true,
            text:
              rpPill("Atomic · Zero races", "ok") +
              rpFlow("3 Gateways → Redis Lua", "100 Allow · 101 Reject", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single turnstile clicker</b> that only lets one person click through at a time—no two bouncers can ever read the same number!",
              ) +
              rpCard(
                "what",
                "How to fix it",
                "For simple counters, use Redis <b>atomic INCR</b> (adds 1 and returns the new number in one unbreakable step, plus <code>EXPIRE 60</code> to auto-reset after 60 s). For Token Bucket, run read + refill + deduct inside <b>one Redis Lua script</b> (a tiny script that runs completely inside Redis as one atomic unit).",
              ) +
              rpCard(
                "good",
                "Interview keyword",
                "Always say <i>“atomic Redis Lua script”</i>—it eliminates both the race condition and extra network round trips!",
              ),
          },
          {
            label: "Distributed 3: Hot Key Relief (Local Batch + Global Redis)",
            html: true,
            text:
              rpPill("96% fewer Redis calls", "info") +
              rpFlow("4 Gateways × 25 batch", "1 Redis call per 25 reqs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Instead of every cashier walking to the bank vault for <b>every single dollar</b>, each cashier grabs a <b>$25 stack of tokens</b> and hands them out locally until the stack runs low!",
              ) +
              rpCard(
                "what",
                "The hot-key problem",
                "If one viral IP sends 50,000 req/s to a single Redis key, that one Redis shard (single Redis server slice) overloads. With <b>local + global batching</b>, each gateway pulls 25 tokens at once from Redis—cutting Redis traffic down to 4%.",
              ) +
              rpCard(
                "bad",
                "Trade-off to mention",
                "You accept a tiny bit of looseness (up to 1 batch of slack per gateway) in exchange for massive speed and lower Redis load.",
              ),
          },
          {
            label: "Distributed 4: When Redis Goes Down (Fail-Open vs Fail-Closed)",
            html: true,
            text:
              rpPill("Decide per route!", "warn") +
              rpFlow("Redis timeout (20 ms)", "Browse: Open · Login: Closed", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "If the <b>ticket scanner breaks at a mall</b>, you wave shoppers into the open food court (<i>fail open</i>), but you keep the jewelry vault locked (<i>fail closed</i>)!",
              ) +
              rpCard(
                "what",
                "How real teams handle outages",
                "Set a tight Redis timeout (like 20 ms) and fall back to a <b>local in-memory bucket</b> on each gateway. For public browsing/search, <b>fail open</b> so you don't take the store down. For login/payments, <b>fail closed</b> (or strict local cap) so attackers can't brute-force.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Proves you never let a helper component like Redis become a single point of failure for the entire site.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Distributed Rate Limiter Flow Across 3 Gateways",
        subtitle: "How multiple gateways share one accurate global limit in Redis without race conditions or hot-key meltdowns.",
        chain: ["3 Gateways", "Atomic Redis check", "Accurate global limit"],
        items: [
          { badge: "Edge", label: "Traffic lands across 3 API Gateways", detail: "Load balancer spreads the same user's requests across multiple gateway servers.", tone: "info" },
          { badge: "Atomic", label: "Gateway runs 1-step Redis Lua script (or INCR)", detail: "Refill, check, and deduct happen atomically inside Redis—zero GET-then-SET races.", tone: "ok" },
          { badge: "Scale", label: "Optional local batching for hot keys", detail: "Grab 25 tokens at a time per gateway to cut Redis calls by 96% under massive traffic.", tone: "info" },
          { badge: "Fallback", label: "Per-route policy if Redis times out", detail: "Fail open (local fallback) for browsing; fail closed (strict cap) for login & payments.", tone: "warn" },
        ],
      },
      text: ["See how distributed gateways avoid Redis race conditions, survive hot keys with local batches, and handle Redis outages."],
      learned: 3,
    }),

    base({
      short: "Admission Ctrl",
      tag: "TECHNIQUE",
      title: "Admission Control: cap live work when dependencies slow down",
      scene: {
        kind: "ratelimit-admission",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Admission control",
        moments: [
          {
            label: "Admission 1: Why Rate Limits Fail During a Slowdown",
            html: true,
            text:
              rpPill("Rate limit blind spot", "bad") +
              rpFlow("100 req/s × 1.0 s slow", "100 live in flight → Timeouts!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>car wash that lets 1 car enter every minute</b>. Normally each wash takes 12 seconds (fine!). If the soap machine slows down to 1 minute, cars pile up out onto the highway even though the arrival rate never changed!",
              ) +
              rpCard(
                "what",
                "The simple math (Little's Law)",
                "<code>Live in-flight work = request rate × latency</code>. At 100 req/s and 0.2 s payments, only <b>20 requests</b> are live at once. When payments slow to 1 s, the exact same 100 req/s creates <b>100 live requests</b>—filling every worker thread until 80% time out!",
              ) +
              rpCard(
                "why",
                "Key takeaway",
                "Rate limiting watches the <i>front door speed</i>; it cannot see that the <i>kitchen is backed up</i>.",
              ),
          },
          {
            label: "Admission 2: Cap In-Flight Work (Concurrency Slots)",
            html: true,
            text:
              rpPill("20 live slots · Fast reject", "ok") +
              rpFlow("Slot 21 arrives", "Reject in 5 ms (503) — No queue!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing out <b>20 physical pagers at a busy diner</b>. When all 20 pagers are in use, the host politely tells the 21st guest right away instead of making them wait 45 minutes for cold food!",
              ) +
              rpCard(
                "what",
                "How concurrency limits work",
                "Cap the service at <b>20 in-flight requests</b> (concurrency limit). Admitted requests finish cleanly in 1 s, while excess requests are rejected in <b>5 ms</b> instead of hanging for 5 seconds and crashing memory.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Your server stays healthy at 100% steady output instead of collapsing into a timeout spiral.",
              ),
          },
          {
            label: "Admission 3: Priority Lanes (Shed Cheap Calls, Save Checkout)",
            html: true,
            text:
              rpPill("Load shedding · Save revenue", "ok") +
              rpFlow("Browse flood (85 req/s)", "15 Checkout ✓ · 5 Browse · Drop rest", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport security checkpoint</b> during a holiday rush: keep the express lane open for passengers whose flights board in 10 minutes, while non-urgent visitors wait!",
              ) +
              rpCard(
                "what",
                "How priority shedding works",
                "If all 20 slots are shared, a flood of browsing traffic starves paying customers (checkout drops to 3/15!). Reserve <b>15 slots for checkout</b> and <b>5 for browse</b>—dropping cheap calls (<i>load shedding</i>) so 100% of checkouts succeed.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Tag every request with a priority tier (<code>critical</code>, <code>normal</code>, <code>bulk</code>) so admission control always sheds the cheapest work first.",
              ),
          },
          {
            label: "Admission 4: Answer Politely (429 vs 503 + Retry-After)",
            html: true,
            text:
              rpPill("429 vs 503 + Jitter", "info") +
              rpFlow("Reject + Retry-After", "Client backs off + random jitter", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saying <b>“Come back in 15 seconds”</b> instead of slamming the door silently—silent drops make impatient users mash the refresh button even harder!",
              ) +
              rpCard(
                "what",
                "Pick the right status code",
                "Return <b>429 Too Many Requests</b> when <i>this caller</i> exceeded their quota (rate limit). Return <b>503 Service Unavailable</b> when <i>the server</i> is overloaded (admission control). Always include <code>Retry-After</code> in whole seconds.",
              ) +
              rpCard(
                "good",
                "Stop retry storms",
                "Tell clients to add a tiny random delay (<i>jitter</i>) on top of <code>Retry-After</code> so 10,000 waiting apps don't stampede back at the exact same millisecond!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Admission Control & Priority Load Shedding Flow",
        subtitle: "How an in-flight concurrency cap drops cheap calls in 5 ms so paying checkout traffic stays alive during a slowdown.",
        chain: ["Spike", "In-flight cap full", "Shed cheap calls", "Protect checkout"],
        items: [
          { badge: "Spike", label: "Payment slows down or browse traffic floods in", detail: "Live in-flight work rises (in-flight = rate × latency) even if requests/sec stays flat.", tone: "warn" },
          { badge: "Cap", label: "20 in-flight concurrency slots fill up", detail: "Admission gate tracks active work right now—not just requests per minute.", tone: "info" },
          { badge: "Shed", label: "Cheap browse calls rejected fast in 5 ms (503)", detail: "Low-priority traffic is shed with Retry-After before it can bloat queues or memory.", tone: "warn" },
          { badge: "Protect", label: "15 reserved slots keep checkout 100% healthy", detail: "Paying customers still complete orders smoothly while the downstream recovers.", tone: "ok" },
        ],
      },
      text: ["See why a rate limit alone fails when payments slow down, and how concurrency slots and priority shedding protect checkout."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which guard & algorithm fits your real-world traffic?",
      scene: {
        kind: "ratelimit-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "When to pick which",
        moments: [
          {
            label: "Case 1: Login Brute Force (5 tries/min) → Sliding Window Log",
            html: true,
            text:
              rpPill("Pick Sliding Log + IP & Account", "info") +
              rpFlow("Login 5/min", "Exact timestamps · Fail closed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>strict bank PIN pad</b> that counts every single wrong guess in the last 60 seconds—no resetting at the top of the minute!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Storing 5 timestamps per key costs almost zero memory and stops the 2× boundary burst (10 tries in 1 s). Key by <b>IP + account</b> (plus a low per-account cap) so one shared office NAT doesn't lock out coworkers.",
              ) +
              rpCard(
                "what",
                "Outage policy",
                "<b>Fail closed</b> (or use a strict local cap) if Redis dies—never leave login wide open during an attack.",
              ),
          },
          {
            label: "Case 2: Public API Fairness (Millions of Keys) → Sliding Window Counter",
            html: true,
            text:
              rpPill("Pick Sliding Window Counter", "ok") +
              rpFlow("Millions of API keys", "2 counters/key · No 2× edge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tracking <b>just last minute's and this minute's tally</b> on a tiny sticky note—light enough to scale to millions of users!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Uses only 2 counters per key (huge memory savings over Sliding Log) while smoothing away Fixed Window's 2× boundary burst.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If strict billing requires 100% exact per-request counts, log usage asynchronously for billing separate from rate limiting.",
              ),
          },
          {
            label: "Case 3: Bursty Shopper Checkout → Token Bucket + Redis Lua",
            html: true,
            text:
              rpPill("Pick Token Bucket", "ok") +
              rpFlow("Cap 10, +2/s refill", "Allows legit bursts · 429 excess", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving real shoppers a <b>small burst allowance</b> for rapid page loads without letting a bot hammer checkout forever.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Only 2 values per key, handles natural human bursts gracefully, and runs race-free in Redis with one atomic Lua script (plus local batching for hot keys).",
              ) +
              rpCard(
                "what",
                "Watch out",
                "Token Bucket still passes bursts of size 10 straight to your service—pair it with Admission Control if downstream can slow down.",
              ),
          },
          {
            label: "Case 4: Slow Payment Downstream → Admission Control (Reserved Slots)",
            html: true,
            text:
              rpPill("Pick Admission Control", "warn") +
              rpFlow("20 live slots", "15 Checkout ✓ · 5 Browse · 503 rest", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>live headcount cap inside the restaurant</b> with reserved tables for VIP orders whenever the kitchen slows down!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "A per-minute rate limit cannot save you when latency jumps 5×. Capping live in-flight slots rejects excess work in 5 ms (<code>503</code>) and keeps checkout healthy.",
              ) +
              rpCard(
                "what",
                "Extra credit",
                "In production, combine both: <b>Token Bucket at the gateway</b> for caller fairness + <b>Admission Control in the service</b> for overload survival.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to match it with the right rate-limiting algorithm or admission control guard."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Rate Limiting & Admission Control in an interview",
      scene: {
        kind: "ratelimit-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow: Rate Limiter + Redis Lua + Admission Control",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Gateway (Token Bucket)", "Redis Lua → Service (20 slots)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>punch card at the front gate</b> (per-user Rate Limiter) backed by one <b>shared atomic clicker</b> (Redis + Lua) plus a <b>20-seat occupancy cap inside</b> (Admission Control)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I use two layers. At the API Gateway, I run a <b>Token Bucket</b> (or <b>Sliding Window Counter</b> for huge public APIs) keyed by API key or IP+account, backed by <b>Distributed Redis + Lua</b> so multiple gateways share one atomic count. Inside the service, I add <b>Admission Control</b> with reserved concurrency slots so a slow downstream never takes checkout down.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "You immediately separate caller fairness (Rate Limiting) from server survival (Admission Control) and show real distributed-systems judgment!",
              ),
          },
          {
            label: "Q1 · Algorithm? Token Bucket vs Sliding Window",
            html: true,
            text:
              rpPill("Pick by burst & memory", "info") +
              rpFlow("Bursts → Token Bucket", "Strict/Scale → Sliding Window", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking between an <b>arcade token jar</b> (Token Bucket for friendly bursts) and a <b>moving 60-second stopwatch</b> (Sliding Window for strict fairness without the Fixed Window 2× edge bug).",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For most APIs I default to <b>Token Bucket</b> (2 values per key, allows short real-user bursts, enforces steady rate) executed atomically in <b>Distributed Redis + Lua</b>. For strict small limits like 5/min login I use <b>Sliding Window Log</b>, for millions of keys <b>Sliding Window Counter</b>, and for slow downstream protection I still pair it with <b>Admission Control</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Don't confuse Token Bucket (allows bursts up to capacity) with Leaky Bucket (queues requests to smooth output, adding latency)!",
              ),
          },
          {
            label: "Q2 · Race cond: Multiple Gateways Sharing One Limit",
            html: true,
            text:
              rpPill("Atomic Redis + Lua", "ok") +
              rpFlow("GET+SET (Race!)", "1 Lua script + Local batch ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing two bouncers sharing a messy clipboard with <b>one atomic turnstile</b>—and letting each door grab a 25-ticket stack if one celebrity user creates a hot key!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Separate <code>GET</code> and <code>SET</code> calls race across gateways—two servers read 99 and both allow. I run my <b>Token Bucket</b> or <b>Sliding Window</b> check inside a single <b>Distributed Redis + Lua</b> script (or atomic <code>INCR</code>). For hot keys at 50k req/s, gateways pull local batches (e.g., 25 tokens) from Redis, while <b>Admission Control</b> protects backend slots.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you think about concurrency across multiple stateless gateways and single-shard Redis hot keys.",
              ),
          },
          {
            label: "Q3 · Redis down? Fail-Open vs Fail-Closed",
            html: true,
            text:
              rpPill("Per-route fallback", "warn") +
              rpFlow("Redis timeout (20 ms)", "Browse: Open · Login: Closed", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "If the ticket scanner breaks, keep the <b>public store open</b> with a local clicker, but keep the <b>login vault locked</b>!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Never let <b>Distributed Redis + Lua</b> take the whole site down. I set a tight ~20 ms timeout and fall back to a local in-memory <b>Token Bucket</b> or <b>Sliding Window</b> per gateway: <b>fail open</b> for browsing/search so revenue keeps flowing, <b>fail closed</b> (or strict local cap) for login/payments—while in-service <b>Admission Control</b> still caps live load.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never give a blanket “always fail open” or “always fail closed” answer—always decide per route by business and security risk!",
              ),
          },
          {
            label: "Q4 · 429 vs 503: Rate Limiting vs Admission Control",
            html: true,
            text:
              rpPill("Caller quota vs Server load", "ok") +
              rpFlow("429 (Your quota)", "503 (Server full) + Retry-After", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>429</b> says <i>“You used all your ride tickets”</i> (Rate Limiter). <b>503</b> says <i>“The rollercoaster is full right now—come back in a moment”</i> (Admission Control)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I return <b>429 Too Many Requests</b> when a caller hits their <b>Token Bucket</b> or <b>Sliding Window</b> quota tracked in <b>Distributed Redis + Lua</b>. I return <b>503 Service Unavailable</b> when <b>Admission Control</b> sheds excess traffic because live in-flight slots are full (like a slow payment API)—always with <code>Retry-After</code> plus random jitter.”</i>",
              ) +
              rpCard(
                "good",
                "Extra credit detail",
                "Mentioning Little's Law (<code>in-flight = rate × latency</code>) and reserved slots for checkout instantly signals senior-level clarity!",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on algorithms, Redis races, outages, and 429 vs 503."],
      learned: 5,
    }),
  ],
};
