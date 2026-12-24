import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Backpressure, Load Shedding & Graceful Degradation.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars      · Bounded Queues vs Backpressure vs Load Shedding
 *   2 Queue Limits   · Unbounded Flood (0/s goodput at 9 s), Bounded Cap 200 (2.0 s), Drop Policies, LIFO (Fresh First)
 *   3 Backpressure   · Bounded Buffer (1,000 rows / 100 batch), Pull / Credits (10), TCP Receive Window & Prefetch, Controlled vs Public
 *   4 Shed & Degrade · Priority Tiers (150/s = 60+40+50), Kill Switch, Stale Cache Fallback (40% headroom), Retry Storm Fix (80+80=160/s)
 *   5 Choose         · Real overload decisions (Checkout overload, Recs slow, Export batch flood, Public API spike)
 *   6 Interview      · Interactive whiteboard Q&As covering Backpressure vs Shed, Bounded Queues, Retry Storms, Graceful Degrade & 1.5× load test
 *
 * Preserved exports:
 *   MODEL, UNBOUNDED_SIM, BOUNDED_SIM, SHED_SIM, STORM_SIM, backpressureLoadSheddingLesson.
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

/** The numbers every step uses. The check recomputes the traces and the live sim from these. */
export const MODEL = {
  arrival: 150,
  service: 100,
  timeoutS: 3,
  cap: 200,
  bigCap: 400,
  checkout: 60,
  browse: 40,
  recs: 50,
  freshAfterSale: 80,
  retries: 80,
} as const;

/** Preserved sim: no limit on the queue. Queue = 50 x t, a new arrival waits queue / 100. */
export const UNBOUNDED_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Flash sale, queue with no limit (illustrative)",
  pace: 2.6,
  vars: [
    { id: "t", label: "Time" },
    { id: "queue", label: "Queue" },
    { id: "wait", label: "Wait if you arrive now" },
    { id: "good", label: "Useful work" },
  ],
  frames: [
    {
      vars: { t: "0 s", queue: "0", wait: "0.0 s", good: "100 /s" },
      hot: "queue",
      note: "<b>Sale starts</b>: 150 requests arrive each second and the workers finish 100. The queue gains <b>50 every second</b>. Clients give up after 3 s.",
    },
    {
      vars: { t: "2 s", queue: "100", wait: "1.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 50 x 2 = 100. A new request waits 100 / 100 = <b>1.0 s</b>. Still fine.",
    },
    {
      vars: { t: "4 s", queue: "200", wait: "2.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 200, wait = <b>2.0 s</b>. Everything is still answered in time, so nothing looks wrong yet.",
    },
    {
      vars: { t: "6 s", queue: "300", wait: "3.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 300, wait = <b>3.0 s</b>. A request arriving after this moment waits over 3 s and will time out. The damage is done, but it does not show yet.",
      tone: "warn",
    },
    {
      vars: { t: "8 s", queue: "400", wait: "4.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 400, wait = 4.0 s. The workers are still serving requests that arrived near 5.3 s and waited about 2.7 s, so goodput holds for now.",
      tone: "warn",
    },
    {
      vars: { t: "9 s", queue: "450", wait: "4.5 s", good: "0 /s" },
      hot: "good",
      note: "The request being served now arrived at 6 s and has waited 3.0 s. Its client gave up. From here <b>every request served is already late</b>: workers are 100% busy and goodput is 0.",
      tone: "bad",
    },
    {
      vars: { t: "10 s", queue: "500", wait: "5.0 s", good: "0 /s" },
      hot: "good",
      note: "Queue = 500, wait = 5.0 s. All 100 /s of work is wasted. <b>Goodput</b> is useful work; busy is not the same as useful.",
      tone: "bad",
    },
  ],
};

/** Preserved sim: queue capped at 200 (wait 2.0 s), then the same sale with a cap of 400 (wait 4.0 s). */
export const BOUNDED_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Same sale, queue capped at 200 (illustrative)",
  pace: 2.6,
  vars: [
    { id: "t", label: "Time" },
    { id: "queue", label: "Queue" },
    { id: "wait", label: "Wait if you arrive now" },
    { id: "rej", label: "Refused fast" },
    { id: "good", label: "Useful work" },
  ],
  frames: [
    {
      vars: { t: "0 s", queue: "0", wait: "0.0 s", rej: "0 /s", good: "100 /s" },
      hot: "queue",
      note: "Same sale, but the queue holds at most <b>200</b>. The longest wait is 200 / 100 = <b>2.0 s</b>, under the 3 s timeout.",
    },
    {
      vars: { t: "2 s", queue: "100", wait: "1.0 s", rej: "0 /s", good: "100 /s" },
      hot: "queue",
      note: "The queue grows by 50 a second, as before. Nothing is refused yet.",
    },
    {
      vars: { t: "4 s", queue: "200", wait: "2.0 s", rej: "0 /s", good: "100 /s" },
      hot: "wait",
      note: "<b>Full</b> at 200. Wait is 2.0 s. Every queued request will be answered in time.",
    },
    {
      vars: { t: "6 s", queue: "200", wait: "2.0 s", rej: "50 /s", good: "100 /s" },
      hot: "rej",
      note: "150 arrive, 100 are served, <b>50 a second get a fast 503</b>. They know at once and can retry later. The other 100 are served in time.",
      tone: "good",
    },
    {
      vars: { t: "10 s", queue: "200", wait: "2.0 s", rej: "50 /s", good: "100 /s" },
      hot: "good",
      note: "Steady state: wait stays 2.0 s and goodput stays 100 /s. Compare with the first chapter, where goodput fell to 0.",
      tone: "good",
    },
    {
      vars: { t: "10 s", queue: "400", wait: "4.0 s", rej: "50 /s", good: "0 /s" },
      hot: "wait",
      note: "Replay with a cap of <b>400</b>: wait is 400 / 100 = 4.0 s, past the 3 s timeout. The queue is bounded, but too big, so accepted work is wasted again.",
      tone: "bad",
    },
  ],
};

/**
 * Preserved sim: 150 /s = checkout 60 + browse 40 + recommendations 50 into 100 /s. Switches are exclusive.
 * Off (no switch): all 150 share one queue and answer in 5,000 ms (queue of 500 at 10 s). The check recomputes every counter.
 */
export const SHED_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Flash sale at 150 requests/s into 100/s (illustrative)",
  rate: 2,
  scale: "1 dot ≈ 10 requests",
  nodes: [
    { id: "shop", label: "Shoppers", color: "client" },
    { id: "edge", label: "Edge", sub: "decides first", color: "lb" },
    { id: "app", label: "App", sub: "100/s", color: "server" },
    { id: "cache", label: "Cache", sub: "stale catalogue", color: "cache" },
  ],
  paths: [
    {
      id: "late",
      label: "Any request, queued behind the rest, answered late",
      weight: 150,
      hops: ["shop", "edge", "app"],
      ms: 5000,
      tone: "bad",
    },
    { id: "checkout", label: "Checkout, served in time", weight: 0, hops: ["shop", "edge", "app"], ms: 300, tone: "good" },
    { id: "browse", label: "Browse, served in time", weight: 0, hops: ["shop", "edge", "app"], ms: 300, tone: "good" },
    {
      id: "rejected",
      label: "Recommendations, fast 503 with Retry-After",
      weight: 0,
      hops: ["shop", "edge"],
      ms: 20,
      tone: "warn",
    },
    { id: "stale", label: "Browse from the stale catalogue", weight: 0, hops: ["shop", "edge", "cache"], ms: 60, tone: "warn" },
  ],
  counters: [
    { label: "Average response (ms)", value: "avg", warnAbove: 3000 },
    { label: "Answered too late, past 3 s (%)", value: { path: "late", as: "pct" }, warnAbove: 1 },
    { label: "Rejected fast with 503 (%)", value: { path: "rejected", as: "pct" } },
    { label: "Served from stale cache (%)", value: { path: "stale", as: "pct" } },
  ],
  switches: [
    {
      id: "shed",
      label: "Shed by priority at the edge",
      weights: { late: 0, checkout: 60, browse: 40, rejected: 50, stale: 0 },
      ms: { checkout: 300, browse: 300, rejected: 20 },
      note: "The edge decides <b>before queueing</b>. Checkout <b>60</b> and browse <b>40</b> fill the 100/s. Recommendations <b>50</b> (33.3%) get a fast 503 with Retry-After, or an empty panel.",
    },
    {
      id: "kill",
      label: "Kill switch: recommendations off",
      weights: { late: 0, checkout: 60, browse: 40, rejected: 0, stale: 0 },
      ms: { checkout: 300, browse: 300 },
      note: "Recommendations are switched off at the source, so <b>50/s never arrive</b>. Checkout 60 + browse 40 = 100/s fits. Nothing is rejected.",
    },
    {
      id: "degrade",
      label: "Degrade more: stale catalogue, small pages",
      weights: { late: 0, checkout: 60, browse: 0, rejected: 0, stale: 40 },
      ms: { checkout: 250, stale: 60 },
      note: "Recommendations off, browse served from a <b>stale cache</b>, pages smaller. The app now carries 60/s, so it has <b>40% headroom</b>.",
    },
  ],
};

/** Preserved sim: load falls to 80 /s, but timed-out requests retry once, so 80 + 80 = 160 /s stays above 100 /s. */
export const STORM_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Why the site stays down after the sale ends (illustrative)",
  pace: 2.8,
  vars: [
    { id: "phase", label: "Moment", text: true },
    { id: "fresh", label: "New requests" },
    { id: "retry", label: "Retries" },
    { id: "total", label: "Total load" },
    { id: "state", label: "System", text: true },
  ],
  frames: [
    {
      vars: { phase: "1 Sale peak", fresh: "150 /s", retry: "0 /s", total: "150 /s", state: "Overloaded" },
      hot: "total",
      note: "<b>Sale peak</b>: 150 /s into 100 /s. Requests are starting to time out, but none has retried yet. Capacity is 100 /s.",
      tone: "bad",
    },
    {
      vars: { phase: "2 Sale ends", fresh: "80 /s", retry: "80 /s", total: "160 /s", state: "Still down" },
      hot: "total",
      note: "<b>Load falls to 80 /s</b>, below capacity. Worst case, the backlog makes every request time out and retry once: 80 + 80 = <b>160 /s</b>, still above 100 /s.",
      tone: "bad",
    },
    {
      vars: { phase: "3 Stuck", fresh: "80 /s", retry: "80 /s", total: "160 /s", state: "Down, queue grows" },
      hot: "state",
      note: "The queue gains 160 - 100 = 60 a second, full of requests whose clients left. Retries make more timeouts, which make more retries. This is <b>metastable failure</b>: the trigger is gone, the failure feeds itself.",
      tone: "bad",
    },
    {
      vars: { phase: "4 Shed retries", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Load below 100" },
      hot: "retry",
      note: "<b>Fix 1</b>: refuse retries at the edge with a 503 and Retry-After, and give clients a retry budget. Load is 80 /s, under capacity. The old queue is still full of dead requests.",
      tone: "good",
    },
    {
      vars: { phase: "5 Backoff", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Load below 100" },
      hot: "retry",
      note: "<b>Fix 2</b>: clients that do retry use exponential backoff with <b>jitter</b>, random waits that stop thousands of clients from returning at the same instant.",
      tone: "good",
    },
    {
      vars: { phase: "6 Drop queue", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Queue empty" },
      hot: "state",
      note: "<b>Fix 3</b>: drop the old queue. Its requests are already past their timeout, so nobody is waiting for them.",
      tone: "good",
    },
    {
      vars: { phase: "7 Restore", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Recovered" },
      hot: "state",
      note: "<b>Restore</b>: switch features back on and let traffic in step by step while queue wait stays short. Goodput is back to everything that arrives.",
      tone: "good",
    },
  ],
};

export const backpressureLoadSheddingLesson: Lesson = {
  slug: "backpressure-load-shedding",
  title: "Backpressure, Load Shedding & Graceful Degradation",
  subtitle: "What to slow, refuse, or switch off when demand climbs above capacity.",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Tell Bounded Queues, Backpressure, and Load Shedding apart at a glance",
    "Work the overload math: why 150 requests per second (150/s) into 100/s drops goodput to 0/s at 9 s unless capped at 200",
    "Use backpressure (bounded buffers, credits, TCP receive window — Transmission Control Protocol, prefetch) for senders you control",
    "Shed low-priority traffic at the edge with HTTP 503 Retry-After (Service Unavailable), flip kill switches, and serve stale fallbacks",
    "Break a retry storm (80+80=160 requests per second) and metastable failure with jittered backoff and retry budgets",
    "Prove checkout goodput stays at 100% with a 1.5× capacity load test",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "Three defenses when 150/s hits a 100/s shop",
      scene: {
        kind: "backpressure-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Overload pillars",
        moments: [
          {
            label: "1 · Bounded Queues",
            html: true,
            text:
              rpPill("Cap wait before timeout", "ok") +
              rpFlow("150/s in → 100/s out", "Cap 200 → max 2.0 s wait (< 3 s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>small coffee shop with only 6 waiting chairs</b>. Once the chairs fill up, new people are told right away instead of standing for 20 minutes and walking out before their latte is ready!",
              ) +
              rpCard(
                "what",
                "What it does",
                "Put a hard size limit on every waiting line (queue). When a flash sale sends <b>150 requests per second (150/s)</b> into a <b>100/s</b> shop with a <b>3 s</b> client timeout, capping the queue at <b>200</b> keeps the longest wait at <b>2.0 s</b> so every served order finishes in time.",
              ) +
              rpCard(
                "good",
                "Why it saves goodput",
                "<b>Goodput</b> (useful work finished before the caller gives up) stays at <b>100/s</b> instead of collapsing to <b>0/s</b> while servers burn 100% CPU (processor time) on already-abandoned requests.",
              ),
          },
          {
            label: "2 · Backpressure",
            html: true,
            text:
              rpPill("Slow senders you control", "info") +
              rpFlow("Receiver full", "Pause signal → Sender slows (0 loss)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two friends washing dishes — when the drying rack fills up, the dryer says <b>“hold on!”</b> and the washer pauses until there is room. No plates hit the floor!",
              ) +
              rpCard(
                "what",
                "What it does",
                "The slow receiver signals the fast sender to slow down — using a full buffer that blocks writes, pull/credit grants, or built-in limits like the <b>TCP receive window</b> (Transmission Control Protocol — the network buffer size a receiver advertises so the sender pauses when full).",
              ) +
              rpCard(
                "bad",
                "Where it stops working",
                "Only works when <b>you control the sender</b> (your own batch job, microservice, or worker). You cannot tell thousands of anonymous shoppers on the public internet to click slower!",
              ),
          },
          {
            label: "3 · Load Shedding",
            html: true,
            text:
              rpPill("Refuse low-value work fast", "warn") +
              rpFlow("Public spike (150/s)", "Fast 503 on recs → Checkout 100%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>emergency room triage nurse</b> during a busy night — heart attacks go straight in, while minor sprains wait or get redirected so nobody dies in the lobby.",
              ) +
              rpCard(
                "what",
                "What it does",
                "When you cannot slow the caller down, your front door (edge) intentionally drops low-priority traffic first — returning a fast <b>503 Retry-After</b> (HTTP “Service Unavailable” with a header telling clients how many seconds to wait before trying again) — or flips a kill switch to degrade non-essential features.",
              ) +
              rpCard(
                "why",
                "Why it beats autoscaling in second 1",
                "Spinning up new servers takes a minute or more. At <b>150/s</b> into <b>100/s</b>, an uncapped queue blows past the <b>3 s</b> timeout in just <b>6 s</b> — shedding protects checkout right now.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how Bounded Queues, Backpressure, and Load Shedding protect a 100/s shop under a 150/s flash sale."],
      learned: 1,
    }),

    base({
      short: "Queue Limits",
      tag: "TECHNIQUE",
      title: "Why unbounded queues kill goodput — and how to cap & drop",
      scene: {
        kind: "backpressure-queues",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Overload math & queue policies",
        moments: [
          {
            label: "1 · Unbounded Flood",
            html: true,
            text:
              rpPill("100% busy · 0/s goodput!", "bad") +
              rpFlow("150/s in − 100/s out = +50/s", "At 6 s wait=3.0 s → At 9 s goodput=0/s", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant that keeps taking orders with no line limit</b> — by minute 9, every burger coming off the grill belongs to a hungry customer who already walked out at minute 3!",
              ) +
              rpCard(
                "what",
                "The exact overload math",
                "With <b>150 requests per second (150/s)</b> arriving and <b>100/s</b> served, an unbounded <b>FIFO</b> (First In, First Out — strict line order, oldest first) queue grows by <b>50 every second</b>. At <b>6 s</b>, queue = <b>300</b> and wait hits the <b>3 s</b> timeout. By <b>9 s</b> (queue = <b>450</b>), the request reaching a worker arrived at 6 s and already timed out — workers stay 100% busy, yet <b>goodput drops to 0/s</b>! At <b>10 s</b>, queue = <b>500</b> (<b>5.0 s</b> wait).",
              ) +
              rpCard(
                "bad",
                "Why bigger queues hurt",
                "A bigger queue does not add capacity — it only converts fast errors into slow timeouts and wasted CPU (processor time).",
              ),
          },
          {
            label: "2 · Bounded (Cap 200)",
            html: true,
            text:
              rpPill("Fast no beats late yes", "ok") +
              rpFlow("Cap = 2.0 s × 100/s = 200", "Wait capped 2.0 s · 50/s fast 503 · 100/s goodput", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bouncer with a 200-person counter</b> at the door — everyone inside gets served in <b>2.0 s</b>, and the extra 50 people per second hear “full right now” instantly instead of waiting outside in vain.",
              ) +
              rpCard(
                "what",
                "How to pick the cap",
                "Use the rule: <code>cap = wait budget × service rate</code>. To stay safely under the <b>3 s</b> timeout, pick a <b>2.0 s</b> wait budget: <code>2.0 × 100/s = 200</code>. Once full at 4 s, <b>100/s</b> finish in time and <b>50/s</b> get a fast <b>HTTP 503 (Service Unavailable)</b>.",
              ) +
              rpCard(
                "bad",
                "Trap: cap too big (400)",
                "If you set <b>cap = 400</b> instead of 200, a full queue waits <code>400 / 100 = 4.0 s</code> — past the <b>3 s</b> timeout! You still refuse 50/s, yet every accepted request also times out (<b>0/s goodput</b>).",
              ),
          },
          {
            label: "3 · Drop Policies",
            html: true,
            text:
              rpPill("Never serve dead work", "warn") +
              rpFlow("Check deadline on dequeue", "Skip > 3 s expired → Serve live caller", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>barista checking the pickup counter</b> — if the ticket is 20 minutes old and the customer already left, toss the ticket and make the drink for someone still standing there!",
              ) +
              rpCard(
                "what",
                "Two smart ways to drop",
                "<b>Drop newest (tail drop):</b> simple — when the cap of 200 is full, reject new arrivals immediately with a fast <b>HTTP 503 (Service Unavailable)</b>. <b>Drop oldest / deadline-aware:</b> stamp each request with its <b>3 s</b> deadline and throw away expired items before a worker wastes time on them.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Every single slot of your <b>100/s</b> worker capacity goes to a shopper who is still actually waiting for the response.",
              ),
          },
          {
            label: "4 · LIFO (Fresh First)",
            html: true,
            text:
              rpPill("Controlled unfairness = high goodput", "info") +
              rpFlow("Under overload: serve newest (LIFO)", "Fresh requests finish in time", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stack of kitchen order tickets</b> — when the kitchen is backed up past 3 seconds, cooking the freshest ticket from the top guarantees someone gets a hot meal while the 2.9 s old ticket at the bottom would have walked out anyway!",
              ) +
              rpCard(
                "what",
                "Why LIFO beats FIFO in overload",
                "<b>LIFO</b> (Last In, First Out — serving the newest request first) feels unfair in calm weather, but during a spike the oldest request in a <b>FIFO</b> (First In, First Out) line is the closest to timing out. Serving newest first maximizes <b>goodput</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out: starvation",
                "Old requests at the bottom of a LIFO stack can wait forever if the spike never ends — pair LIFO with a short <b>cap (200)</b> and <b>deadline expiry</b> so stale items get evicted cleanly.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Overload Math & Bounded Queue Flow",
        subtitle: "How capping the queue at 200 turns 0/s wasted work into 100/s goodput.",
        chain: ["150/s hits 100/s", "Cap queue at 200", "Drop stale / excess", "Keep goodput 100%"],
        items: [
          { badge: "Flood", label: "150/s hits 100/s service (+50/s)", detail: "Uncapped FIFO (First In, First Out) hits 3.0 s wait at 6 s and 0/s goodput by 9 s.", tone: "bad" },
          { badge: "Cap", label: "Cap = wait budget × service rate", detail: "2.0 s × 100/s = cap of 200 (cap 400 = 4.0 s wait, still fails!).", tone: "ok" },
          { badge: "Drop", label: "Drop newest (50/s fast HTTP 503 Service Unavailable) or expired", detail: "Check the 3 s deadline so workers never serve abandoned requests.", tone: "warn" },
          { badge: "Order", label: "Switch to LIFO (Last In, First Out) under overload", detail: "Serve fresh requests first to keep goodput at 100/s.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see why an uncapped queue collapses goodput to 0/s at 9 s and how a cap of 200, deadlines, and LIFO keep workers useful."],
      learned: 2,
    }),

    base({
      short: "Backpressure",
      tag: "TECHNIQUE",
      title: "Slow the sender — and know when you cannot",
      scene: {
        kind: "backpressure-signal",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Backpressure signals",
        moments: [
          {
            label: "1 · Bounded Buffer",
            html: true,
            text:
              rpPill("Zero data loss", "ok") +
              rpFlow("Export writer (100 rows/batch)", "Buffer 1,000 full → Write blocks & slows", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>factory conveyor belt with a stopper switch</b> — when 1,000 boxes fill the belt, the belt pauses so the packing machine upstream automatically slows down instead of dumping boxes on the floor.",
              ) +
              rpCard(
                "what",
                "How it works",
                "Your order-export writer sends <b>100 rows</b> per batch into a <b>1,000-row</b> bounded buffer. When the buffer fills, the write call simply waits (blocks). The slowdown travels back to the producer automatically — zero rows lost!",
              ) +
              rpCard(
                "why",
                "Trade-off",
                "The export job takes longer to finish, which is completely fine for a nightly batch — and it never starves the live checkout store.",
              ),
          },
          {
            label: "2 · Pull / Credits",
            html: true,
            text:
              rpPill("Consumer sets the pace", "ok") +
              rpFlow("Consumer: “Send 10 more”", "Producer sends exactly 10, then stops", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sushi chef waiting for you to ask for the next plate</b> instead of stacking 50 plates in front of you before you finish chewing.",
              ) +
              rpCard(
                "what",
                "How pull & credits work",
                "Instead of letting the producer push as fast as it wants, the consumer explicitly asks (pulls) or hands out <b>10 credits</b>. The producer sends only those <b>10 items</b> and pauses until fresh credits arrive — the core idea behind <b>reactive streams</b> (systems that pull data only when ready).",
              ) +
              rpCard(
                "good",
                "Big win",
                "Memory stays rock-steady and predictable — a fast producer can never crash a slower consumer with an <b>OOM (Out Of Memory)</b> error.",
              ),
          },
          {
            label: "3 · TCP Window",
            html: true,
            text:
              rpPill("Built into TCP & brokers", "info") +
              rpFlow("TCP receive window = 0 / Prefetch 10", "Sender pauses automatically", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>mailbox slot that won't take another letter</b> until you empty it, or a waiter who only carries <b>10 orders</b> in their hand at a time.",
              ) +
              rpCard(
                "what",
                "Where backpressure is already built in",
                "Every network socket has a <b>TCP receive window</b> (Transmission Control Protocol receive window, often written <code>rwnd</code> — the buffer space a receiver advertises so the sender pauses when it hits zero). Message brokers like RabbitMQ also offer <b>prefetch</b> (how many unacknowledged messages a broker hands a worker at once) — setting <b>prefetch = 10</b> stops a broker from flooding a slow worker.",
              ) +
              rpCard(
                "why",
                "Interview bonus",
                "Naming both <b>TCP receive window</b> (Transmission Control Protocol) and <b>consumer prefetch = 10</b> proves you know backpressure isn't just theory — it's already inside the stack.",
              ),
          },
          {
            label: "4 · Controlled vs Public",
            html: true,
            text:
              rpPill("Public internet = MUST SHED", "bad") +
              rpFlow("Shoppers on public web", "Cannot slow → Edge sends 503 Retry-After: 30", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "You can tell your own <b>delivery truck driver</b> to wait in the warehouse (backpressure), but you cannot tell <b>10,000 Black Friday shoppers</b> outside the mall to walk slower — you have to close the doors (load shedding)!",
              ) +
              rpCard(
                "bad",
                "The crucial boundary",
                "<b>Backpressure</b> only works for senders you control (internal services, batch pipelines, TCP — Transmission Control Protocol — and broker consumers). Anonymous browsers on the public internet ignore pause signals — and angry users often hit Refresh even faster!",
              ) +
              rpCard(
                "good",
                "The rule to remember",
                "<b>Backpressure</b> slows a sender you control; <b>load shedding</b> at the edge protects you from callers you do not control using a fast <b>503 Retry-After</b> (HTTP Service Unavailable).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Backpressure vs Edge Load Shedding",
        subtitle: "Slow down internal producers with buffers, credits, or TCP (Transmission Control Protocol) — shed public spikes at the edge.",
        chain: ["Buffer fills", "Send pause / credits", "Sender slows", "Edge sheds public"],
        items: [
          { badge: "Buffer", label: "Bounded buffer (1,000 rows, 100/batch)", detail: "Full buffer blocks the export writer with zero data loss.", tone: "ok" },
          { badge: "Credits", label: "Pull / credits (10 items at a time)", detail: "Consumer explicitly declares how much work it can handle.", tone: "ok" },
          { badge: "Built-in", label: "TCP (Transmission Control Protocol) receive window & broker prefetch 10", detail: "Transport and queue layers pause senders automatically.", tone: "info" },
          { badge: "Public", label: "Public browsers cannot be slowed", detail: "Edge must shed excess load fast with HTTP 503 (Service Unavailable) + Retry-After.", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to see how buffers, credits, and TCP slow internal senders — and why public traffic needs edge shedding instead."],
      learned: 3,
    }),

    base({
      short: "Shed & Degrade",
      tag: "TECHNIQUE",
      title: "Drop recommendations, flip kill switches, and stop retry storms",
      scene: {
        kind: "backpressure-shed",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Shedding, degradation & recovery",
        moments: [
          {
            label: "1 · Priority Tiers",
            html: true,
            text:
              rpPill("33.3% shed at 20 ms · Avg 207 ms", "ok") +
              rpFlow("150/s = 60 Checkout + 40 Browse + 50 Recs", "Shed 50 Recs → 100/s served in 300 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>grocery store during a power outage</b> — keep the cash registers (checkout) and aisles (browse) open, and turn off the free sample booth (recommendations) first!",
              ) +
              rpCard(
                "what",
                "Shed at the edge BEFORE queueing",
                "Without shedding, all <b>150 requests per second (150/s)</b> pile into one queue and answer in <b>5,000 ms</b> (all late). When the edge sheds <b>50/s Priority 2 (optional) recommendations (33.3%)</b> in <b>20 ms</b> with <b>503 Retry-After</b> (HTTP Service Unavailable), <b>60 Priority 0 (critical) checkout + 40 Priority 1 browse = 100/s</b> finish in <b>300 ms</b> — dropping overall average latency to <code>(100×300 + 50×20) ÷ 150 = </code><b>207 ms</b>!",
              ) +
              rpCard(
                "why",
                "What signal triggers shedding?",
                "Trigger on <b>queue wait or utilisation</b> (% of busy workers), not <b>CPU</b> (processor usage) alone — CPU can look calm at 40% while requests are stuck waiting on a slow database lock!",
              ),
          },
          {
            label: "2 · Kill Switch",
            html: true,
            text:
              rpPill("0% rejected · No deploy needed", "ok") +
              rpFlow("Feature flag: Recs OFF", "50/s never sent → 60+40 = 100/s fits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>breaker switch for the patio lights</b> — instead of turning guests away at the door, you flip one switch so the heavy patio heater stops drawing power altogether!",
              ) +
              rpCard(
                "what",
                "Graceful degradation at the source",
                "A <b>kill switch</b> (runtime feature flag flipped by on-call with zero code deploy) turns off recommendations in the UI (user interface) itself. Those <b>50/s</b> never even leave the browser — <b>60 checkout + 40 browse = 100/s</b> fit cleanly with <b>0% rejected</b> (300 ms average).",
              ) +
              rpCard(
                "good",
                "Pre-agree who flips it",
                "Decide before the sale which features have kill switches and empower the on-call engineer to flip them in seconds — never debate priorities mid-outage.",
              ),
          },
          {
            label: "3 · Stale Fallback",
            html: true,
            text:
              rpPill("60 ms cache · 174 ms avg · 40% headroom", "ok") +
              rpFlow("Browse → Stale cache (60 ms)", "App takes 60/s checkout → 40% headroom", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing diners a <b>printed yesterday's menu</b> when the kitchen's live menu screen breaks — prices might be slightly older, but everyone still orders and eats fast!",
              ) +
              rpCard(
                "what",
                "Degrade deeper to create headroom",
                "With recommendations off and <b>40/s browse</b> served from a <b>stale cache</b> in <b>60 ms</b> (plus smaller pages), the app handles only <b>60/s checkout</b> (250 ms). Overall average drops to <code>(60×250 + 40×60) ÷ 100 = </code><b>174 ms</b>, giving the app <b>40% headroom</b> (spare capacity kept free below 100% so the next spike doesn't tip you over).",
              ) +
              rpCard(
                "why",
                "Name the trade-off",
                "Shoppers see plainer pages and slightly older catalogue prices — a small, planned cost to keep checkout 100% alive.",
              ),
          },
          {
            label: "4 · Retry Storm Fix",
            html: true,
            text:
              rpPill("80 + 80 = 160/s metastable trap!", "bad") +
              rpFlow("Sale ends (80/s) + 80/s retries = 160/s", "Shed retries + Jitter + Drop queue → 80/s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Everyone trying to <b>call back at the exact same second</b> after a concert ends — the crowd already left, yet redials keep the cell tower jammed until people spread out their calls!",
              ) +
              rpCard(
                "bad",
                "Why the site stays down after the sale",
                "Fresh load drops to <b>80/s</b> (below 100/s capacity), but if every timed-out caller retries once, <b>80 + 80 = 160/s</b> still beats 100/s (queue grows <b>+60/s</b>)! That is <b>metastable failure</b> (a self-sustaining failure that stays stuck even after the original spike ends).",
              ) +
              rpCard(
                "good",
                "4-step recovery order & load test",
                "1) <b>Shed retries</b> at the edge with <b>HTTP 503 Retry-After</b> (Service Unavailable) and a <b>retry budget</b> (capping retries to a small % of traffic), 2) use <b>exponential backoff</b> (doubling wait time each attempt: 1 s, 2 s, 4 s) with <b>jitter</b> (random waits so clients don't return in sync), 3) <b>drop the dead queue</b> of expired requests, and 4) <b>restore</b> features step by step. Prove it ahead of time with a <b>1.5× capacity load test</b> (150/s into 100/s) until checkout goodput stays at 100%.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Shed, Degrade & Break Retry Storms",
        subtitle: "Protect checkout first, create 40% headroom with fallbacks, and recover cleanly from retry storms.",
        chain: ["Spot wait spike", "Shed low priority", "Flip kill switch", "Serve stale + calm retries"],
        items: [
          { badge: "Shed", label: "Shed 50/s Priority 2 recommendations (33.3%) at 20 ms", detail: "Checkout (60) + browse (40) finish in 300 ms; overall average 207 ms.", tone: "warn" },
          { badge: "Kill", label: "Flip kill switch for recommendations", detail: "Removes 50/s at the source with zero code deploy and 0% rejected.", tone: "ok" },
          { badge: "Cache", label: "Serve 40/s browse from stale cache (60 ms)", detail: "Overall average 174 ms and 40% app headroom kept free for checkout.", tone: "ok" },
          { badge: "Storm", label: "Break 80+80=160/s retry storms", detail: "Retry budget + jittered backoff + drop dead queue + gradual restore.", tone: "bad" },
        ],
      },
      text: ["Step through 1→4 to see priority shedding, kill switches, stale cache fallbacks, and how to break a metastable retry storm."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Match each overload scenario to the right defense",
      scene: {
        kind: "backpressure-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Overload decisions",
        moments: [
          {
            label: "1 · Checkout overload",
            html: true,
            text:
              rpPill("Bounded queue + Edge shedding", "ok") +
              rpFlow("Queue wait > 1 s (150/s into 100/s)", "Cap 200 + Shed recs first → Checkout 100%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping the <b>express checkout lane open</b> during a holiday rush by temporarily closing the gift-wrapping counter!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Sale traffic is <b>150 requests per second (150/s)</b> against <b>100/s</b> and queue wait climbs past 1 s. Shedding <b>50/s Priority 2 (optional) recommendations</b> at the edge with a fast <b>HTTP 503 (Service Unavailable)</b> and capping the queue at <b>200</b> keeps Priority 0 (critical) checkout fast (under 2.0 s).",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If traffic stays above 100/s for hours, <b>scale out</b> by adding servers — shedding bridges the minutes while autoscaling boots up.",
              ),
          },
          {
            label: "2 · Recs slow",
            html: true,
            text:
              rpPill("Kill switch + Degrade panel", "ok") +
              rpFlow("Recs latency spikes", "Flip flag OFF → Blank or cached panel", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Unplugging a <b>broken neon sign</b> that's tripping the shop's fuse box so the lights and cash registers stay on!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "When the recommendations service answers in seconds and drags down every page that calls it, on-call flips the <b>kill switch</b> (no deploy) and renders a blank or cached panel. Cost: less personalized pages until recs recovers.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If recommendations actually drive most of your business revenue, protect recs and degrade a lower-value widget instead.",
              ),
          },
          {
            label: "3 · Export batch flood",
            html: true,
            text:
              rpPill("Backpressure (Bounded buffer)", "info") +
              rpFlow("Nightly export (100 rows/batch)", "1,000-row buffer full → Writer pauses (0 loss)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking your own <b>stockroom clerk</b> to pause restocking shelves while the checkout line is wrapped around the store!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Because the export job is <b>your own code</b>, a bounded <b>1,000-row buffer</b> blocks writes when full and naturally slows the writer down. Nothing is lost and checkout stays untouched.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If the export has a strict regulatory deadline, give it a small reserved capacity share — a <b>bulkhead</b> (separate isolated worker pool) — instead of pausing it completely.",
              ),
          },
          {
            label: "4 · Public API spike",
            html: true,
            text:
              rpPill("Edge 503 + Retry-After", "warn") +
              rpFlow("Uncontrolled public crowd", "Fast 503 + Retry-After: 30 at edge", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>theme park posting a “Park Full — try again at 3 PM” sign</b> at the parking lot entrance instead of letting 5,000 cars gridlock the highway!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Public callers on your API (Application Programming Interface) cannot be slowed by backpressure, so the edge watches <b>utilisation and queue wait</b> and refuses excess requests fast with <b>HTTP 503 Retry-After</b> (Service Unavailable) so well-behaved clients back off.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If a single noisy partner or bot is causing the spike, apply a <b>per-caller rate limit</b> first before shedding everyone else.",
              ),
          },
        ],
      },
      text: ["Click each overload situation to pick the right defense based on who sends the load and what you are willing to lose."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Backpressure, Load Shedding & Degradation in an interview",
      scene: {
        kind: "backpressure-interview",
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
              rpFlow("150/s → Edge Shed + Cap 200", "Kill switch + Retry budget → Checkout 100%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a <b>busy restaurant on New Year's Eve</b> — cap the waiting chairs (200), slow your own prep kitchen (backpressure), turn away walk-ins politely (503 Retry-After), and switch to a shorter menu (kill switch) so every seated diner eats hot food!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When 150 requests per second (150/s) hits a 100/s service with a 3 s timeout, an uncapped queue drives goodput to 0/s by 9 s. So I bound every queue (cap 200 = 2.0 s max wait), drop expired requests, and shed low-priority traffic like recommendations at the edge with a fast HTTP 503 Retry-After (Service Unavailable) triggered by queue wait or utilisation. I use backpressure for internal senders I control, kill switches and stale caches for 40% headroom, cap retries with jitter to prevent metastable retry storms, and verify checkout goodput stays at 100% with a 1.5× capacity load test.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects exact overload math, controlled vs public boundaries, retry-storm recovery, and verification in 30 seconds. Next: Auto Scaling & Elasticity, Observability: Logging, Metrics & Distributed Tracing.",
              ),
          },
          {
            label: "Q1 · Backpressure vs Shed",
            html: true,
            text:
              rpPill("Controlled vs Public", "info") +
              rpFlow("Internal sender → Backpressure", "Public caller → Shed (503 Retry-After)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Telling your <b>own kitchen crew</b> to pause chopping (backpressure) versus putting a <b>“Full” sign on the front door</b> for street walk-ins (load shedding)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>Backpressure</b> tells a fast sender to slow down with zero loss — using bounded buffers (1,000 rows / 100 batch), pull credits (10), TCP receive windows (Transmission Control Protocol), or broker prefetch 10. It works only when I control the sender. For the <b>public internet</b>, callers ignore pause signals, so the edge must <b>shed</b> low-priority requests fast with <b>HTTP 503 Retry-After</b> (Service Unavailable).”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “I'll apply backpressure to user browsers” — browsers don't obey your queue limits; holding them open just eats your connections until everything times out.",
              ),
          },
          {
            label: "Q2 · Why Bound Queues",
            html: true,
            text:
              rpPill("Cap = wait budget × rate", "warn") +
              rpFlow("Uncapped → 0/s at 9 s · Cap 400 → 4.0 s", "Cap 200 → 2.0 s wait · 100/s goodput", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bigger waiting room doesn't add more doctors</b> — it only guarantees every patient waits past their patience limit and leaves before being seen!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“At 150 requests per second (150/s) into 100/s with a 3 s timeout, an unbounded FIFO (First In, First Out) queue grows +50/s, passes 3.0 s wait at 6 s, and hits <b>0/s goodput at 9 s</b> while workers stay 100% busy. Setting <b>cap = 2.0 s × 100/s = 200</b> keeps wait at 2.0 s and refuses 50/s fast so goodput stays 100/s. A cap of 400 still waits 4.0 s and fails. Under overload I also drop expired items or switch to <b>LIFO</b> (Last In, First Out) to serve fresh requests.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Separates candidates who think “bigger queue = safer” from engineers who understand <b>Little's Law</b> (<code>cap = wait budget × service rate</code>) and goodput collapse.",
              ),
          },
          {
            label: "Q3 · Retry Storms",
            html: true,
            text:
              rpPill("Metastable failure recovery", "bad") +
              rpFlow("80/s fresh + 80/s retries = 160/s", "Retry budget + Jitter + Drop dead queue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>traffic jam that stays gridlocked</b> long after the fender-bender is cleared because every impatient driver keeps honking and cutting into the intersection!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Even after the sale ends and fresh traffic drops to <b>80 requests per second (80/s)</b>, timed-out requests retrying once push total load to <b>80 + 80 = 160/s</b> — still above 100/s (queue grows +60/s). That's <b>metastable failure</b>. To recover: 1) shed retries at the edge with a <b>retry budget</b> (capping retries to a small % of traffic) and HTTP 503 Retry-After (Service Unavailable), 2) enforce <b>exponential backoff</b> (doubling waits: 1 s, 2 s, 4 s) with <b>jitter</b>, 3) drop the queue of already-expired work, and 4) restore features gradually.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you know how to unstick a live outage — especially <b>draining the dead queue before restoring traffic</b> so stale work doesn't immediately cause fresh timeouts and re-flood retries — and why you rehearse it with a <b>1.5× capacity</b> load test.",
              ),
          },
          {
            label: "Q4 · Graceful Degrade",
            html: true,
            text:
              rpPill("Kill switches + 40% headroom", "ok") +
              rpFlow("Recs OFF + Stale cache (60 ms)", "Avg 174 ms · 40% app headroom", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>plane shutting off cabin Wi-Fi and mood lighting</b> if a generator hiccups — passengers notice less comfort, but the engines and navigation stay 100% powered!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Before the sale, I rank features by business value (Priority 0 critical down to Priority 2 optional) and wire runtime <b>kill switches</b> on-call can flip with no deploy. Turning off <b>50/s recommendations</b> removes 33.3% of load at the source (0% rejected). Serving <b>40/s browse</b> from a <b>60 ms stale cache</b> drops overall average latency to <b>174 ms</b> and frees <b>40% headroom</b> so <b>60/s checkout</b> stays fast and reliable.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Running at 100% utilisation with no planned headroom or waiting until an outage starts to argue about which feature is okay to turn off.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups covering Backpressure vs Shedding, Bounded Queues, Retry Storms, and Graceful Degradation."],
      learned: 6,
    }),
  ],
};
