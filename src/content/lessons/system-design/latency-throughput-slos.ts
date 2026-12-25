import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * SLA, SLO, SLI, Tail Latency & Error Budgets.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 SLI, SLO & SLA · Side-by-side overview of SLI (Measure), SLO (Target), and SLA (Contract)
 *   2 Good SLIs      · Availability (4xx excluded), Latency & Freshness, Throughput (QPS), and Where to Measure
 *   3 Tail Latency   · Mean lies (p99), Merging histograms across hosts, Fan-out (1 − 0.99^N), and Request Hedging
 *   4 Error Budgets  · Budget math (99.9%–99.999%), Dual-window burn-rate alerts, Blip vs outage, and Freeze policy
 *   5 Choose         · Real budget decisions (80% left, 0% left, 1× slow burn, 99.99% SLA ask)
 *   6 Interview      · Interactive whiteboard Q&As covering SLI/SLO/SLA, p99 vs Mean, Error Budgets, and Fan-out/Hedging
 *
 * Preserved exports:
 *   REQUESTS, HOST_A, HOST_B, PERCENTILE_SIM, TAIL_TRACE, HEDGE_SIM, BUDGET, BUDGET_SIM.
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

/** Preserved data: 100 checkout requests (98 at 100 ms, 2 at 3,000 ms). Percentiles use nearest rank. */
export const REQUESTS = { fast: { ms: 100, n: 98 }, slow: { ms: 3000, n: 2 } };
/** Preserved data: [latency in ms, request count] buckets. Host A has 900 requests (p99 400 ms), Host B 100 (p99 2,000 ms). */
export const HOST_A: [number, number][] = [
  [100, 800],
  [400, 91],
  [600, 9],
];
export const HOST_B: [number, number][] = [
  [200, 90],
  [2000, 9],
  [2500, 1],
];

export const PERCENTILE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Checkout latency: mean against percentiles (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "mean", label: "Mean", text: true },
    { id: "p95", label: "p95", text: true },
    { id: "p99", label: "p99", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 100 requests", mean: "—", p95: "—", p99: "—" },
      note: "<b>100 checkout requests</b>: 98 take <b>100 ms</b> and 2 take <b>3,000 ms</b>. Sort them from fastest to slowest and read the answers off the list.",
    },
    {
      vars: { stage: "2 Mean", mean: "158 ms", p95: "—", p99: "—" },
      hot: "mean",
      note: "<b>Mean</b>: (98 × 100 + 2 × 3,000) ÷ 100 = <b>158 ms</b>. The dashboard looks healthy, and nobody actually waited 158 ms.",
      tone: "good",
    },
    {
      vars: { stage: "3 p50 and p95", mean: "158 ms", p95: "100 ms", p99: "—" },
      hot: "p95",
      note: "<b>p50</b> is the 50th request in the sorted list: <b>100 ms</b>. <b>p95</b> is the 95th: also <b>100 ms</b>. Both still miss the slow ones.",
      tone: "good",
    },
    {
      vars: { stage: "4 p99", mean: "158 ms", p95: "100 ms", p99: "3,000 ms" },
      hot: "p99",
      note: "<b>p99</b> is the 99th request: <b>3,000 ms</b>. Replace the mean with p99 and 158 ms becomes 3,000 ms. That is what the unhappy users felt.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Two hosts", mean: "—", p95: "—", p99: "A 400, B 2,000" },
      hot: "p99",
      note: "<b>Two hosts</b>. Host A served <b>900</b> requests with p99 <b>400 ms</b>. Host B served <b>100</b> with p99 <b>2,000 ms</b>. What is the p99 of all 1,000?",
    },
    {
      vars: { stage: "6 Average them", mean: "—", p95: "—", p99: "1,200 ms" },
      hot: "p99",
      note: "<b>Wrong</b>: (400 + 2,000) ÷ 2 = 1,200 ms. Weighting by traffic also fails: (900 × 400 + 100 × 2,000) ÷ 1,000 = 560 ms. A percentile is a position in a sorted list, not a quantity you can average.",
      tone: "bad",
    },
    {
      vars: { stage: "7 Merge counts", mean: "—", p95: "—", p99: "600 ms" },
      hot: "p99",
      note: "<b>Merge the counts</b>: put both hosts' histograms in one list of 1,000. The 990th request is <b>600 ms</b>. Neither average was close to the real p99.",
      tone: "good",
    },
    {
      vars: { stage: "8 What to store", mean: "—", p95: "—", p99: "600 ms" },
      hot: "stage",
      note: "<b>Store histogram buckets</b> (count of requests per latency range) on every host and add them up. Fleet percentiles come from the merged histogram, never from per-host percentiles.",
      tone: "good",
    },
  ],
};

/** Preserved sim: share of pages that hit at least one slow call: 1 - 0.99^N. */
export const TAIL_TRACE: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Slow pages as the fan-out grows (each call 1% slow, illustrative)",
  pace: 2.8,
  vars: [
    { id: "calls", label: "Calls per page", text: true },
    { id: "slow", label: "Slow pages", text: true },
  ],
  frames: [
    {
      vars: { calls: "N = 1", slow: "1%" },
      hot: "slow",
      note: "<b>One call</b> per page, 99% fast: the page is slow <b>1%</b> of the time, which is 1 − 0.99¹.",
      tone: "good",
    },
    {
      vars: { calls: "N = 10", slow: "9.6%" },
      hot: "slow",
      note: "<b>10 calls</b>: a page is fast only if all 10 are fast. 1 − 0.99¹⁰ = <b>9.6%</b> slow pages.",
      tone: "warn",
    },
    {
      vars: { calls: "N = 100", slow: "63.4%" },
      hot: "slow",
      note: "<b>100 calls</b>: 1 − 0.99¹⁰⁰ = <b>63.4%</b>. Each service meets its 99% target, yet most pages are slow.",
      tone: "bad",
    },
    {
      vars: { calls: "N = 100, hedged", slow: "1%" },
      hot: "slow",
      note: "<b>Hedged at p95</b>: a call is slow only if both copies are slow, 0.01 × 0.01 = 0.01%. Over 100 calls, 1 − 0.9999¹⁰⁰ is about <b>1%</b> slow pages. Next chapter: the price.",
      tone: "good",
    },
  ],
};

/** Preserved sim: per 100 calls, hedging off = 99 fast + 1 slow. On = 95 fast, 4.99 hedged (fast copy wins), 0.01 both slow. */
export const HEDGE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Hedge one checkout call (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 calls",
  nodes: [
    { id: "checkout", label: "Checkout", color: "client" },
    { id: "ok", label: "Fast backend", color: "server" },
    { id: "slowb", label: "Slow backend", color: "server" },
    { id: "copy", label: "Duplicate backend", color: "server" },
  ],
  paths: [
    { id: "fast", label: "Call answered in 100 ms", weight: 99, hops: ["checkout", "ok"], ms: 100, tone: "good" },
    { id: "slow", label: "Call stuck for 3,000 ms", weight: 1, hops: ["checkout", "slowb"], ms: 3000, tone: "bad" },
    {
      id: "hedged",
      label: "Duplicate sent after 100 ms, fast copy wins",
      weight: 0,
      hops: ["checkout", "slowb", "copy"],
      ms: 200,
      tone: "warn",
    },
    { id: "both", label: "Both copies slow", weight: 0, hops: ["checkout", "slowb", "copy"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Slow calls (%)", value: { path: ["slow", "both"], as: "pct" }, warnAbove: 0 },
    { label: "Calls sent a duplicate: extra load (%)", value: { path: ["hedged", "both"], as: "pct" }, warnAbove: 10 },
    { label: "Calls done", value: "total" },
  ],
  switches: [
    {
      id: "hedge",
      label: "Hedge after p95",
      help: "Send a duplicate when a call is still waiting at the p95 time.",
      weights: { fast: 95, slow: 0, hedged: 4.99, both: 0.01 },
      ms: { hedged: 200 },
      note: "About <b>5%</b> of calls get a duplicate, so about <b>5% extra load</b>. A call is slow only if both copies are slow: 0.01 × 0.01 = <b>0.01%</b>, which the counter rounds to 0%. Hedge only reads that are safe to repeat.",
    },
  ],
};

/** Preserved data: 30 days = 720 h, 10,000,000 requests. Budget = (1 - SLO) × requests. */
export const BUDGET = { requests: 10_000_000, days: 30 };

export const BUDGET_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One month of error budget (10,000,000 requests, illustrative)",
  pace: 3,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "allowed", label: "Allowed failures", text: true },
    { id: "burn", label: "Burn rate", text: true },
    { id: "left", label: "Budget left", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 SLO 99.9%", allowed: "10,000 = 43.2 min", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>Budget = 1 − SLO</b>. A 99.9% SLO over 30 days allows 0.1%: <b>10,000</b> of 10,000,000 requests, or <b>43.2 min</b> of full outage (30 × 24 × 60 × 0.001).",
    },
    {
      vars: { stage: "2 SLO 99.99%", allowed: "1,000 = 4.32 min", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>99.99%</b> allows <b>1,000</b> failures, or <b>4.32 min</b>. One more nine means 10 times less allowed failure.",
      tone: "warn",
    },
    {
      vars: { stage: "3 SLO 99.999%", allowed: "100 = about 26 s", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>99.999%</b> allows <b>100</b> failures, about <b>26 s</b>. Each nine costs redundancy, automation and on-call, so ask whether users would notice.",
      tone: "bad",
    },
    {
      vars: { stage: "4 Replay: 14.4x, 1 h", allowed: "10,000 = 43.2 min", burn: "14.4x for 1 h", left: "98%" },
      hot: "left",
      note: "<b>Replay at 99.9%</b>: burn rate 1x spends the budget in exactly 30 days. At <b>14.4x for 1 h</b>, 14.4 × 1 ÷ 720 = <b>2%</b> of the budget (200 failures) is gone. <b>Page</b>, but only if the 5-minute window also shows 14.4x.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Replay: 6x, 6 h", allowed: "10,000 = 43.2 min", burn: "6x for 6 h", left: "95%" },
      hot: "left",
      note: "<b>Replay, fresh month</b>: <b>6x for 6 h</b> burns 6 × 6 ÷ 720 = <b>5%</b> (500 failures). <b>Page</b>, but only if the 30-minute window also shows 6x. Two rules catch both fast and medium burns.",
      tone: "bad",
    },
    {
      vars: { stage: "6 Replay: 5 min blip", allowed: "10,000 = 43.2 min", burn: "14.4x for 5 min", left: "99.8%" },
      hot: "burn",
      note: "<b>Replay: a 5-minute blip</b> at 14.4x burns 14.4 × (5 ÷ 60) ÷ 720 = 0.17%. Over the 1-hour window that is only 1.2x, well under 14.4x, so <b>no page</b>.",
      tone: "good",
    },
    {
      vars: { stage: "7 Fix lands", allowed: "10,000 = 43.2 min", burn: "back to 0x", left: "98%" },
      hot: "burn",
      note: "<b>Replay of the 14.4x incident</b>. Why two windows: the long window decides if the burn matters; the short one confirms it is still happening. When the fix lands, the 5-minute window drops first and the alert <b>clears within minutes</b>, not an hour later.",
      tone: "good",
    },
    {
      vars: { stage: "8 Budget at 0", allowed: "10,000 used", burn: "—", left: "0%" },
      hot: "left",
      note: "<b>0% left</b>: the policy applies. <b>Freeze risky releases</b>, fix reliability first, and ship only fixes, until the window rolls and budget returns.",
      tone: "bad",
    },
  ],
};

export const latencyThroughputSlosLesson: Lesson = {
  slug: "latency-throughput-slos",
  title: "SLA, SLO, SLI, Tail Latency & Error Budgets",
  subtitle: "Measure what users feel, read the slow tail instead of averages, spend error budgets wisely, and alert on burn rate.",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Separate SLI (Service Level Indicator), SLO (Service Level Objective), and SLA (Service Level Agreement)",
    "Pick user-facing SLIs for availability, latency, freshness, and throughput — QPS (Queries Per Second) / RPS (Requests Per Second)",
    "Explain why average latency lies and why you merge histograms instead of averaging p99 (99th percentile) values",
    "Compute fan-out tail amplification (1 − 0.99^N) and hedge safe reads at ~5% extra load",
    "Calculate monthly error budgets (43.2 min, 4.32 min, ~26 s) and dual-window burn-rate alerts",
    "Choose the right release or paging action for any remaining error budget",
  ],
  steps: [
    base({
      short: "SLI, SLO & SLA",
      tag: "PROBLEM",
      title: "Measure it, aim at it, promise it: SLI vs SLO vs SLA",
      scene: {
        kind: "slo-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "SLI, SLO & SLA",
        moments: [
          {
            label: "1 · SLI (Measure)",
            html: true,
            text:
              rpPill("Raw measurement · No target", "info") +
              rpFlow("Good requests ÷ Valid requests", "e.g. 9,990,000 ÷ 10,000,000 = 99.9%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>speedometer on your car dashboard</b> — it simply reads out how fast you are going right now, without telling you whether you are breaking the speed limit!",
              ) +
              rpCard(
                "what",
                "What an SLI is",
                "A <b>Service Level Indicator (SLI)</b> is a real number engineering measures from user traffic: <code>good events ÷ valid events</code>. For checkout, it might be the share of valid <code>POST /checkout</code> requests that return non-<code>5xx</code> (no Server Errors) in under 300 ms.",
              ) +
              rpCard(
                "why",
                "Why it comes first",
                "If you measure CPU (Central Processing Unit) instead of what shoppers actually feel, your dashboard can stay green while customers stare at a spinning wheel.",
              ),
          },
          {
            label: "2 · SLO (Target)",
            html: true,
            text:
              rpPill("Internal goal + time window", "ok") +
              rpFlow("Checkout SLI target", "99.9% over 30 days", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your <b>personal alarm set for 7:45 AM</b> so you reach an 8:30 AM flight with plenty of buffer — if you miss it, nobody fines you, but you immediately speed up!",
              ) +
              rpCard(
                "what",
                "What an SLO is",
                "A <b>Service Level Objective (SLO)</b> pairs an <b>SLI (Service Level Indicator)</b> with a clear target and rolling window — such as <b>99.9% over 30 days</b>. Product and engineering agree on it together.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Keep your internal <b>SLO (Service Level Objective)</b> <b>stricter than your external SLA (Service Level Agreement)</b> (for example, 99.9% SLO vs 99.5% SLA) so your team reacts long before any customer contract is broken.",
              ),
          },
          {
            label: "3 · SLA (Contract)",
            html: true,
            text:
              rpPill("Customer promise · Costs money", "bad") +
              rpFlow("Miss 99.5% monthly SLA", "Refunds or service credits owed", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>pizza shop's “30 minutes or it's free” guarantee</b> — it is looser than the kitchen's internal 20-minute goal, because breaking this promise costs real cash!",
              ) +
              rpCard(
                "what",
                "What an SLA is",
                "A <b>Service Level Agreement (SLA)</b> is a legal contract owned by business and legal teams. It sets a looser floor — like <b>99.5% monthly</b> — with credits or refunds if you drop below it.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never set your <b>SLA (Service Level Agreement)</b> equal to your <b>SLO (Service Level Objective)</b>! If both are 99.9%, the very first minute you slip on your internal goal you already owe customers money.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how SLI (Service Level Indicator), SLO (Service Level Objective), and SLA (Service Level Agreement) fit together."],
      learned: 1,
    }),

    base({
      short: "Good SLIs",
      tag: "TECHNIQUE",
      title: "Pick metrics users actually feel — and measure them in the right place",
      scene: {
        kind: "slo-metrics",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Good SLIs & throughput",
        moments: [
          {
            label: "1 · Availability",
            html: true,
            text:
              rpPill("Exclude 4xx (Client Errors)!", "ok") +
              rpFlow("9,990,000 non-5xx (Server Errors) ÷ 10,000,000 valid", "99.9% availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Grading a <b>coffee shop on whether the espresso machine works</b> — if a customer asks for a hamburger (a client typo), that shouldn't count as the coffee shop being broken!",
              ) +
              rpCard(
                "what",
                "How to count good vs valid",
                "Count <code>5xx</code> (<b>Server Errors</b>) as failures, and count <code>4xx</code> (<b>Client Errors</b>, like bad user input) as valid non-failures (or exclude malformed traffic) so a typo or bot never burns your error budget.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Availability alone is blind to slowness — a checkout page that returns <code>200 OK</code> after 3,000 ms still counts as “available” unless you also track latency.",
              ),
          },
          {
            label: "2 · Latency & Freshness",
            html: true,
            text:
              rpPill("Threshold ratios · User pain", "info") +
              rpFlow("Reply &lt; 300 ms · Order visible &lt; 5 s", "Same good ÷ valid shape", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Not just getting your burger (availability), but getting it <b>hot in under 5 minutes</b> (<i>latency</i>) and seeing your receipt appear on the pickup screen right away (<i>freshness</i>)!",
              ) +
              rpCard(
                "what",
                "Turn speed & data age into SLIs",
                "Pick a clear user threshold: <b>Latency SLI (Service Level Indicator)</b> = share of valid checkouts finishing in <b>under 300 ms</b>. <b>Freshness SLI</b> = share of paid orders visible in order history <b>within 5 seconds</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Expressing latency and freshness as <code>good ÷ valid</code> ratios means they plug straight into the exact same error-budget math as availability.",
              ),
          },
          {
            label: "3 · Throughput (QPS)",
            html: true,
            text:
              rpPill("Capacity · QPS / RPS", "warn") +
              rpFlow("Traffic nears max QPS", "Queues grow → Tail latency spikes!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>highway's cars-per-hour vs your trip time</b> — <i>throughput</i> (<code>QPS</code>, Queries Per Second, or <code>RPS</code>, Requests Per Second) is how many cars cross the tollbooth each second, while <i>latency</i> is how long one car waits!",
              ) +
              rpCard(
                "what",
                "How throughput connects to latency",
                "<b>Throughput</b> measures volume — <b>RPS (Requests Per Second)</b> or <b>QPS (Queries Per Second)</b>. Usually you don't set an <b>SLO (Service Level Objective)</b> on QPS (you don't control how many shoppers arrive), but you track it alongside latency because pushing near 100% capacity causes queues to back up and <b>p99 (99th percentile, the slowest 1% of requests)</b> to explode.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask both",
                "A system can have high throughput (10,000 QPS) with terrible latency (batching everything), or low latency at 5 QPS that melts at 500 QPS. Always state latency <i>at</i> a target QPS.",
              ),
          },
          {
            label: "4 · Where to Measure",
            html: true,
            text:
              rpPill("Load Balancer = default", "ok") +
              rpFlow("Browser (noisy) · LB (Load Balancer) · Server (misses drops)", "Start at Load Balancer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Timing a restaurant from the <b>front host stand (Load Balancer)</b> instead of only timing the kitchen stove (Server) — the stove never sees customers who walked out because the waiting line was full!",
              ) +
              rpCard(
                "what",
                "Compare the 3 measurement points",
                "<b>Server logs</b> are easy, but miss queue waits and dropped connections. <b>Browser / client SDKs (Software Development Kits)</b> capture real network time and retries, but are noisy and harder to ship. The <b>Load Balancer (LB)</b> is the practical default because it sees every request, including <code>502</code> (<b>Bad Gateway</b> — backend crash) drops.",
              ) +
              rpCard(
                "good",
                "Best practice",
                "Measure your primary <b>SLO (Service Level Objective)</b> at the <b>Load Balancer (LB)</b>, and pair it with client-side metrics — <b>Real User Monitoring (RUM)</b> — to spot mobile network or <b>DNS (Domain Name System)</b> issues.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-End SLI Measurement Flow",
        subtitle: "How every user request is observed at the Load Balancer (LB), classified as good or bad, and compared against your SLO (Service Level Objective).",
        chain: ["User request", "Measure at LB", "Count good ÷ valid", "Check vs SLO"],
        items: [
          { badge: "Client", label: "Shopper sends POST /checkout", detail: "The timer starts as soon as the request hits your edge.", tone: "info" },
          { badge: "LB", label: "Load Balancer (LB) records status & time", detail: "Sees every request, including timeouts and 502 (Bad Gateway) errors when backends crash.", tone: "ok" },
          { badge: "Ratio", label: "Count good ÷ valid events", detail: "Good = non-5xx (no Server Errors) under 300 ms; 4xx (Client Errors) like typos are excluded from failures.", tone: "info" },
          { badge: "SLO", label: "Compare rolling 30-day ratio vs 99.9% SLO (Service Level Objective)", detail: "Remaining gap feeds your error budget and burn-rate alerts.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see which SLIs (Service Level Indicators) users feel, how throughput — QPS (Queries Per Second) — affects latency, and where to place your stopwatch."],
      learned: 2,
    }),

    base({
      short: "Tail Latency",
      tag: "TECHNIQUE",
      title: "Why averages hide slow users, and how fan-out multiplies the tail",
      scene: {
        kind: "slo-tail",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Tail latency & hedging",
        moments: [
          {
            label: "1 · Mean Lies",
            html: true,
            text:
              rpPill("Use p99 (99th percentile), not average", "bad") +
              rpFlow("98 × 100 ms + 2 × 3,000 ms", "Mean 158 ms · p50/p95 100 ms · p99 3,000 ms", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "If <b>98 people in a café have $100 and 2 billionaires walk in</b>, the “average” person looks rich — even though nobody in the room actually has that average amount!",
              ) +
              rpCard(
                "what",
                "Why percentiles beat the mean",
                "Sort 100 checkout requests from fastest to slowest: 98 take <b>100 ms</b> and 2 take <b>3,000 ms</b>. A <b>percentile</b> is the speed a share of requests beat: <b>p50 (50th percentile / median)</b> and <b>p95 (95th percentile)</b> are both <b>100 ms</b>, and the <b>mean is 158 ms</b> — all look green! Only <b>p99 (99th percentile)</b> jumps to <b>3,000 ms</b> and exposes the tail that unhappy shoppers actually felt.",
              ) +
              rpCard(
                "why",
                "Why not just use Max?",
                "The single slowest request (max) is dominated by one freak network hiccup. <code>p95</code> (95th percentile) and <code>p99</code> (99th percentile) ignore freak noise while still catching real pain.",
              ),
          },
          {
            label: "2 · Merge Histograms",
            html: true,
            text:
              rpPill("Never average percentiles!", "warn") +
              rpFlow("Host A (900@400) + Host B (100@2,000)", "Naive 1,200 · Weighted 560 · True merged 600 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Finding the <b>tallest 1% of students across two schools</b> — you cannot average School A's top height with School B's top height; you must pour both height tally charts into one combined chart first!",
              ) +
              rpCard(
                "what",
                "How to compute fleet p99",
                "A <b>histogram</b> is a tally of how many requests fell into each speed bucket (like 0–100 ms, 100–400 ms, 400–600 ms). Host A served <b>900</b> requests (p99, 99th percentile = <b>400 ms</b>) and Host B served <b>100</b> (p99 = <b>2,000 ms</b>). Averaging gives <b>1,200 ms</b> (wrong), and traffic-weighting gives <b>560 ms</b> (still wrong!). Merging both hosts' <b>histogram buckets</b> into 1,000 requests gives the true 990th value: <b>600 ms</b>.",
              ) +
              rpCard(
                "good",
                "Rule to remember",
                "Every host stores counts per latency bucket (a <i>histogram</i>), and your metrics pipeline adds bucket counts across hosts before reading <code>p99</code> (99th percentile).",
              ),
          },
          {
            label: "3 · Fan-out (1−0.99^N)",
            html: true,
            text:
              rpPill("Tail amplification", "bad") +
              rpFlow("1 − 0.99^N (1% slow each)", "N=1 → 1% · N=10 → 9.6% · N=100 → 63.4% slow!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Waiting for 100 friends to all arrive before starting dinner</b> — even if each friend is 99% punctual, the odds that <i>at least one</i> gets stuck in traffic jump to <b>63.4%</b>!",
              ) +
              rpCard(
                "what",
                "The fan-out math",
                "When one page waits on <b>N</b> parallel backend calls, the page is only fast if <i>all N</i> are fast: <code>1 − 0.99^N</code>. At <code>N = 1</code>, <b>1%</b> of pages are slow; at <code>N = 10</code>, <b>9.6%</b>; at <code>N = 100</code>, <b>63.4%</b> of pages are slow even though every backend hits 99%!",
              ) +
              rpCard(
                "what",
                "First two defenses",
                "Add strict <b>timeouts</b> (return a partial/cached widget instead of hanging the whole page) and make <b>fewer calls</b> per page by batching or caching.",
              ),
          },
          {
            label: "4 · Request Hedging",
            html: true,
            text:
              rpPill("~5% extra load · Safe reads only", "ok") +
              rpFlow("Still waiting at p95?", "Send duplicate → 0.01% slow (~1% over 100 calls)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "If your <b>first elevator hasn't arrived after 10 seconds</b>, pressing the button for the second bank and taking whichever door opens first — you only press it on the slowest 5% of waits!",
              ) +
              rpCard(
                "what",
                "How hedging tames the tail",
                "Wait until the <code>p95</code> (<b>95th percentile</b>) time (about 100 ms). Only the slowest <b>~5%</b> of calls (<code>4.99%</code> hedged + <code>0.01%</code> both slow) send a duplicate to another <b>replica</b> (another copy of the server) and keep the first reply. Both copies are slow just <code>0.01 × 0.01 = 0.01%</code> of the time, cutting 100-call slow pages from <b>63.4%</b> down to <code>1 − 0.9999¹⁰⁰ ≈ 1%</code>!",
              ) +
              rpCard(
                "bad",
                "Strict safety rule",
                "Hedge <b>idempotent reads only</b> (repeating them changes nothing). <b>Never</b> hedge a payment charge or order creation — and note hedging won't help if all replicas share the same overloaded database.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From Raw Buckets to Hedged Tail Latency",
        subtitle: "How systems aggregate true fleet p99 from histograms and cut fan-out tail spikes with request hedging.",
        chain: ["Collect buckets", "Merge histograms", "Spot p99 tail", "Hedge slow reads"],
        items: [
          { badge: "Buckets", label: "Each host counts latency buckets", detail: "Record counts in fixed ms ranges instead of pre-computing averages.", tone: "info" },
          { badge: "Merge", label: "Sum bucket counts across the fleet", detail: "Host A + Host B merge cleanly to the true 600 ms fleet p99.", tone: "ok" },
          { badge: "Spot", label: "Track p99 and fan-out impact", detail: "Catch the 3,000 ms tail and 63.4% fan-out amplification early.", tone: "warn" },
          { badge: "Hedge", label: "Duplicate slow reads after p95", detail: "Adds ~5% load, drops single-call tail to 0.01% for idempotent reads.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see why averages lie, why histograms merge cleanly, how 100-call fan-out hits 63.4%, and how hedging fixes it."],
      learned: 3,
    }),

    base({
      short: "Error Budgets",
      tag: "TECHNIQUE",
      title: "Turn reliability into a spendable budget — and page on burn rate",
      scene: {
        kind: "slo-budget",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Error budgets & alerts",
        moments: [
          {
            label: "1 · Budget Math",
            html: true,
            text:
              rpPill("100% − SLO (Service Level Objective) = Allowed failure", "info") +
              rpFlow("10M reqs / 30 days", "99.9%: 43.2m · 99.99%: 4.32m · 99.999%: ~26s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>monthly “cheat-day” allowance on a budget</b> — instead of demanding an impossible 100% perfection, you agree upfront how many mistakes are okay so the team can still ship new features!",
              ) +
              rpCard(
                "what",
                "Count it in requests AND minutes",
                "Over <b>10,000,000 requests in 30 days</b> (720 hours): a <b>99.9% SLO (Service Level Objective)</b> allows <code>10,000</code> failures (<b>43.2 min</b>); <b>99.99%</b> allows <code>1,000</code> (<b>4.32 min</b>); <b>99.999%</b> allows <code>100</code> (<b>~26 s</b>). Every extra nine cuts allowed failure by 10× and multiplies engineering cost.",
              ) +
              rpCard(
                "why",
                "Why 100% is the wrong target",
                "Users on mobile Wi-Fi can't even tell the difference between 99.99% and 100%, so chasing extra nines wastes money you could spend building features.",
              ),
          },
          {
            label: "2 · Burn Rate Alerts",
            html: true,
            text:
              rpPill("Dual-window paging", "bad") +
              rpFlow("14.4× (1h + 5m) or 6× (6h + 30m)", "Burns 2% or 5% → Page on-call!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>car fuel gauge warning when you're guzzling gas 14× faster than normal</b> — you don't wait until the tank hits empty on the highway, and you don't panic over one uphill rev!",
              ) +
              rpCard(
                "what",
                "How burn rate works",
                "A <b>1× burn rate</b> spends your 30-day budget in exactly 30 days. At <b>14.4×</b>, you burn a 30-day budget in ~2 days, so <b>1 hour = 2%</b> (200 failures): page fast if both <b>1 h</b> <i>AND</i> <b>5 min</b> stay at 14.4×. Also page on medium leaks: <b>6× over 6 h</b> (burns 5% = 500 failures) <i>AND</i> <b>30 min</b> still at 6×.",
              ) +
              rpCard(
                "good",
                "Why two windows?",
                "The <b>long window</b> proves the outage is big enough to wake a human; the <b>short window</b> confirms it is still broken right now and clears the page within minutes once your fix lands.",
              ),
          },
          {
            label: "3 · Blip vs Real Outage",
            html: true,
            text:
              rpPill("Zero 3 AM false alarms", "ok") +
              rpFlow("5-min blip at 14.4×", "Only 1.2× over 1h (0.17% budget) → No page", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smoke detector that ignores a 5-second burst of toaster steam</b> instead of calling the fire truck at 3 AM — it only rings when smoke stays thick!",
              ) +
              rpCard(
                "what",
                "Do the blip math",
                "A <b>5-minute blip</b> at 14.4× burns just <code>0.17%</code> of your monthly budget. Averaged across the 1-hour window, that is only <code>14.4 × (5 ÷ 60) = 1.2×</code> — well below <code>14.4×</code>, so on-call sleeps peacefully!",
              ) +
              rpCard(
                "why",
                "Why this beats static thresholds",
                "Simple “alert if error rate > 0.1%” rules fire on every brief deploy blip, causing alert fatigue until engineers ignore real outages.",
              ),
          },
          {
            label: "4 · Freeze Policy",
            html: true,
            text:
              rpPill("0% budget → Reliability first", "warn") +
              rpFlow("Budget hits 0%", "Freeze risky releases · Ship fixes only", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pausing restaurant shopping when your monthly dining budget hits $0</b> — you cook at home until next month's allowance refills!",
              ) +
              rpCard(
                "what",
                "What happens at zero budget",
                "When all 10,000 allowed failures are spent, the pre-agreed <b>error budget policy</b> kicks in: <b>freeze risky feature launches</b> and spend sprint time on reliability fixes, tests, and rollbacks until the 30-day window rolls forward and budget returns.",
              ) +
              rpCard(
                "good",
                "Cultural superpower",
                "It removes arguments between Product (“ship faster!”) and <b>SRE (Site Reliability Engineering)</b> (“stop deploying!”) — both sides agreed on the exact rule in advance.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Error Budget & Burn-Rate Alerting Loop",
        subtitle: "How your SLO sets a monthly failure allowance, alerts only on sustained burn, and governs release speed.",
        chain: ["100% − SLO = budget", "Watch burn rate", "Dual-window alert", "Freeze or ship"],
        items: [
          { badge: "Budget", label: "Compute 100% − SLO allowance", detail: "99.9% over 10M reqs / 30d = 10,000 failures (43.2 min).", tone: "info" },
          { badge: "Burn", label: "Measure how fast budget is spent", detail: "1× finishes in 30 days; 14.4× finishes in ~2 days.", tone: "warn" },
          { badge: "Alert", label: "Check long + short windows together", detail: "14.4× (1h + 5m) and 6× (6h + 30m) catch outages while ignoring 5m blips.", tone: "bad" },
          { badge: "Policy", label: "Ship features or freeze at 0%", detail: "Budget left = ship via canary; 0% left = reliability fixes only.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to master error budget math, dual-window burn-rate alerts, why 5-minute blips don't page, and the zero-budget freeze policy."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "What do you do with the error budget you have left?",
      scene: {
        kind: "slo-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "When to act",
        moments: [
          {
            label: "1 · 80% left (day 12)",
            html: true,
            text:
              rpPill("Ship behind a canary", "ok") +
              rpFlow("8,000 of 10,000 failures unspent", "Roll out to 5% traffic first", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>plenty of travel budget left mid-month</b> — you can try a new restaurant, just order one appetizer first before buying dinner for the whole table!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "With <b>80% budget left on day 12</b>, you have healthy room to take calculated product risk. Shipping behind a <b>canary</b> (a tiny slice of users) limits the <b>blast radius</b> (how many users get hit) if a bug slips through.",
              ) +
              rpCard(
                "what",
                "When to pull the plug",
                "If the canary's burn rate spikes past <b>6×</b>, auto-rollback immediately before it eats the month's budget.",
              ),
          },
          {
            label: "2 · 0% left (day 20)",
            html: true,
            text:
              rpPill("Freeze risky releases", "bad") +
              rpFlow("10,000 failures spent · 10 days left", "Reliability fixes only until budget returns", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Hitting your monthly spending limit on the 20th</b> — no new gadgets until payday; only pay for essential repairs!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Further outages will breach your 99.9% <b>SLO (Service Level Objective)</b> and creep toward your 99.5% <b>SLA (Service Level Agreement)</b> penalty. Pausing risky feature launches protects users while the team hardens tests, timeouts, and monitoring.",
              ) +
              rpCard(
                "what",
                "When to resume",
                "As the rolling 30-day window moves past earlier incidents and budget turns positive again, resume normal canary releases.",
              ),
          },
          {
            label: "3 · 1× burn for 3d",
            html: true,
            text:
              rpPill("File a ticket · No page", "warn") +
              rpFlow("3 of 30 days = 10% budget gone", "Fix in normal work hours", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>slowly dripping bathroom faucet</b> — you definitely call a plumber on Monday morning so the bill doesn't pile up, but you don't wake them up at 3 AM!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "At a steady <b>1× burn rate</b>, 3 days uses 10% of the budget. Left alone it will exhaust the budget on day 30, so it deserves a tracked engineering ticket — not a midnight page.",
              ) +
              rpCard(
                "what",
                "When to escalate",
                "If the slow leak accelerates toward <b>6× over 6 h</b>, the burn-rate rule automatically upgrades it to a page.",
              ),
          },
          {
            label: "4 · 99.99% SLA ask",
            html: true,
            text:
              rpPill("Negotiate or price it", "warn") +
              rpFlow("99.99% SLA (4.32 min/mo)", "Needs >99.99% SLO · 10× tighter!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A customer asking for <b>24/7 private helicopter delivery</b> — you can offer it, but only after checking whether the ticket price covers two helicopters and standby pilots!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Because your internal <b>SLO (Service Level Objective)</b> must be stricter than any <b>SLA (Service Level Agreement)</b>, promising a 99.99% SLA (just <b>4.32 min/month</b>) forces an internal target above 99.99% — 10× less failure allowance than today.",
              ) +
              rpCard(
                "what",
                "How to respond",
                "Price in <b>multi-region redundancy</b> (running full backup copies in another city) and <b>automated failover</b> (switching traffic automatically when one fails) if the partner will pay for dedicated capacity — otherwise negotiate back to <b>99.5%–99.9%</b>.",
              ),
          },
        ],
      },
      text: ["Click each situation to see whether to ship a canary, freeze releases, file a ticket, or push back on an expensive SLA."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain SLIs, SLOs, Tail Latency & Error Budgets in an interview",
      scene: {
        kind: "slo-interview",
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
              rpFlow("SLI → SLO (99.9%) > SLA (99.5%)", "p99 histograms + Hedge + Burn-rate alerts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>speedometer</b> — SLI (Service Level Indicator), a <b>personal arrival goal</b> — SLO (Service Level Objective), and a <b>money-back promise</b> — SLA (Service Level Agreement) — backed by watching the slowest 1% of trips and a monthly allowance for traffic jams!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“An <b>SLI (Service Level Indicator)</b> is good events divided by valid events (measured at the Load Balancer, excluding 4xx Client Errors), an <b>SLO (Service Level Objective)</b> is our internal target and window (like 99.9% over 30 days), and an <b>SLA (Service Level Agreement)</b> is a looser customer contract (like 99.5% with credits). I track <b>p99 (99th percentile)</b> from merged histograms instead of averages, tame 100-call fan-out with timeouts and hedging on idempotent reads (~5% load), and alert on dual-window <b>burn rates</b> (14.4×/1h+5m and 6×/6h+30m), freezing risky releases at 0% error budget.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects metrics, tail math, fan-out fixes, and on-call policy in one crisp, practical 30-second story. Next: Rate Limiter, Throttling & Admission Control, Fault Tolerance, High Availability & Failover.",
              ),
          },
          {
            label: "Q1 · SLI vs SLO vs SLA",
            html: true,
            text:
              rpPill("Core definitions", "info") +
              rpFlow("SLI (99.9%) → SLO (99.9%/30d) → SLA (99.5%)", "SLO always stricter than SLA", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Actual delivery time</b> (SLI), the <b>kitchen's 20-minute goal</b> (SLO), and the <b>“30 minutes or free” refund rule</b> (SLA)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>SLI (Service Level Indicator)</b> is the raw ratio of good over valid events users feel — availability (excluding 4xx Client Errors), latency under 300 ms, and freshness within 5 s, plus throughput — <b>QPS (Queries Per Second)</b> — for capacity context. <b>SLO (Service Level Objective)</b> is the internal goal like 99.9% over 30 days. <b>SLA (Service Level Agreement)</b> is the looser legal contract like 99.5% with credits, so we catch trouble internally before owing refunds.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Instantly checks whether you know the difference between an engineering metric, an operational goal, and a legal liability. <b>Likely follow-up:</b> “What if a critical dependency only has a 99% SLO?” — you cannot promise 99.9% unless you decouple it with caching, queues, or a fallback.",
              ),
          },
          {
            label: "Q2 · Why p99 > Mean",
            html: true,
            text:
              rpPill("Tail latency & histograms", "warn") +
              rpFlow("Mean 158 ms vs p99 3,000 ms", "Merge histogram buckets (600 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two billionaires walking into a café</b> skew the average wealth — and you can't average two schools' 99th-percentile heights without combining their height charts first!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“With 98 requests at 100 ms and 2 at 3,000 ms, the <b>mean is 158 ms</b> and looks fine while <b>p99 (99th percentile) is 3,000 ms</b>. Across hosts, I never average per-host p99s (Host A's 400 ms and Host B's 2,000 ms average to 1,200 ms or 560 ms weighted, both wrong) — I collect <b>histogram buckets</b> on each host and merge them to get the true <b>600 ms</b> fleet p99.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “I'll just take a weighted average of each server's p99” — a percentile is a rank position, never an averageable number!",
              ),
          },
          {
            label: "Q3 · Error Budget",
            html: true,
            text:
              rpPill("Budget math & burn rate", "info") +
              rpFlow("99.9% = 43.2 min / 10k fails", "14.4× (1h+5m) & 6× (6h+30m) → Freeze at 0%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>monthly spending cap with a fast-burn alarm</b> — ignore a 5-minute toaster blip (1.2× over 1 h), wake someone up if the house is burning, and pause splurges at $0!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>99.9% SLO (Service Level Objective)</b> over 10M requests / 30 days gives <b>10,000 allowed failures (43.2 min)</b>; 99.99% drops that 10× to 4.32 min. I page on dual-window burn rates — <b>14.4× over 1 h + 5 min</b> (2% burned) and <b>6× over 6 h + 30 min</b> (5% burned) — so 5-minute blips don't wake anyone and alerts clear fast. At <b>0% budget</b>, we freeze risky feature releases and ship reliability fixes only.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Shows you can connect reliability math to real team decisions and sane on-call alerting. <b>Likely follow-up:</b> “Why not just alert when budget hits 0%?” — by 0% the outage already hurt users all month; burn-rate alerts wake you after 2%–5% so you fix the leak with 95%+ budget still intact.",
              ),
          },
          {
            label: "Q4 · Fan-out & Hedge",
            html: true,
            text:
              rpPill("1 − 0.99^N & safe hedging", "bad") +
              rpFlow("100 calls → 63.4% slow", "Hedge at p95 (~5% load) → ~1% slow", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Waiting for 100 friends at dinner</b> (63.4% chance one is late), and calling a backup cab only for the slowest 5% of rides — as long as ordering two rides doesn't double-charge your card!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“With 100 parallel calls each 99% fast, <b>1 − 0.99¹⁰⁰ = 63.4%</b> of pages hit a slow call. I fix it with strict <b>timeouts</b>, <b>fewer calls</b> (caching/batching), and <b>request hedging</b> after <b>p95 (95th percentile)</b>: sending a duplicate on the slowest ~5% adds ~5% load and cuts single-call tail to 0.01% (~1% slow pages). I only hedge <b>idempotent reads</b>, never payment writes.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Hedging non-idempotent writes (double-charging customers!) or forgetting that hedging fails when every replica is stuck behind the same overloaded database.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups covering SLI/SLO/SLA, p99 vs Mean, Error Budgets, and Fan-out/Hedging."],
      learned: 6,
    }),
  ],
};
