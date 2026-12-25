import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Distributed Rate Limiter, SYS-DRL — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Send Requests, Limit Kicks In, Smooth Reset (no jargon!)
 *   2 Core Design         · Counting Algorithm (Tokens) vs Edge Gate & Cluster Sync side by side
 *   3 Scope & Sizing      · Scope & API, 1M RPS Traffic, 4 GB Redis RAM, Token Bucket Math, Rule Config Size, Latency Budget (< 5 ms)
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Edge & Gateway Fleet, Rules Cache & Push, Redis Atomic Lua, HTTP 429 & Headers, Local Cap + Async Sync, Fail-Open & Observability
 *   6 Trade-offs & Scale  · Token vs Leaky Bucket, Fixed vs Sliding Window, Fail-Open vs Fail-Closed, Global vs Regional Sync
 *   7 Scenarios           · Public SaaS API, Login & OTP Shield, Payment & Bank Gateway, Global Flash Sale
 *   8 Interview           · Full flow, Q1 · Race Condition, Q2 · Redis Dies, Q3 · Boundary Burst, Q4 · Multi-Region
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

export const distributedRateLimiterLesson: Lesson = {
  slug: "design-distributed-rate-limiter",
  title: "Design a Distributed Rate Limiter",
  subtitle:
    "Design a high-scale Distributed Rate Limiter for 1M peak RPS (Requests Per Second): stop noisy bots with Token Bucket and Sliding Window rules, run atomic Redis Lua scripts in 4 GB (gigabytes) of RAM (Random Access Memory) under 5 ms (milliseconds) p99 (99th percentile), and survive outages cleanly.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "clients", label: "Clients", caption: "1M RPS peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "cdn", label: "Edge CDN", sub: "DDoS shield", shape: "hex", color: "cdn", icon: "globe", u: 4.8, v: 4, size: 0.9 },
    { id: "gw1", label: "Gateway 1", sub: "rate limiter", shape: "hex", color: "lb", icon: "route", u: 10.2, v: 0.8, size: 0.92 },
    { id: "gw2", label: "Gateway 2", sub: "rate limiter", shape: "hex", color: "lb", icon: "route", u: 10.2, v: 7.2, size: 0.92 },
    { id: "rules", label: "Rules\nStore", sub: "2 MB config", shape: "cyl", color: "dns", icon: "book", u: 10.2, v: -4.2, size: 0.84 },
    { id: "redis", label: "Redis\nCluster", sub: "Lua atomic", shape: "cyl", color: "cache", icon: "key", u: 16.2, v: -0.5, size: 0.84 },
    { id: "local", label: "Local Cap", sub: "in-RAM burst", shape: "hex", color: "dns", icon: "gauge", u: 10.2, v: 12.2, size: 0.86 },
    { id: "api", label: "API Pool", sub: "protected", shape: "hex", color: "server", icon: "server", u: 16.5, v: 5.2, size: 0.96 },
    { id: "metrics", label: "Metrics &\nAlerts", sub: "429 stream", shape: "cyl", color: "db", icon: "layers", u: 16.2, v: 10.8, size: 0.84 },
  ],
  links: [
    { a: "clients", b: "cdn" },
    { a: "cdn", b: "gw1", via: [[7.5, 4], [7.5, 0.8]] },
    { a: "cdn", b: "gw2", via: [[7.5, 4], [7.5, 7.2]] },
    { a: "rules", b: "gw1", dash: true },
    { a: "gw1", b: "redis", via: [[13.4, 0.8], [13.4, -0.5]] },
    { a: "gw2", b: "redis", via: [[13.4, 7.2], [13.4, -0.5]] },
    { a: "gw2", b: "local", dash: true },
    { a: "gw1", b: "api", via: [[13.8, 0.8], [13.8, 5.2]] },
    { a: "gw2", b: "api", via: [[13.8, 7.2], [13.8, 5.2]] },
    { a: "gw2", b: "metrics", dash: true, via: [[13.4, 7.2], [13.4, 10.8]] },
  ],
  metricsSpec: [],
  learn: [
    "Protect API (Application Programming Interface) servers from noisy bots and traffic spikes by placing rate limiting at the edge gateway before backend work runs",
    "Size a 1,000,000 RPS (Requests Per Second) cluster: ~4 GB (gigabytes) of Redis RAM (Random Access Memory) for 50M active buckets, 2 MB (megabytes) of cached rules, and < 5 ms (milliseconds) p99 (99th percentile) overhead",
    "Eliminate race conditions across multiple gateways with atomic Redis Lua scripts, and compare Token Bucket, Leaky Bucket, Fixed Window, and Sliding Window Counter",
    "Handle Redis outages and hot keys cleanly using fail-open vs fail-closed policies, local in-RAM token batching, and HTTP (Hypertext Transfer Protocol) 429 + Retry-After headers",
    "Answer senior interview follow-ups on race conditions, Redis failover, boundary bursts, and multi-region synchronization",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a rate limiter does for everyday apps and users",
      scene: {
        kind: "drl-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · End-user view", "bad") +
              rpFlow("1 runaway script hammers refresh", "App freezes for every real customer!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "One person pressing the <b>elevator button 500 times a second</b> or a single shopper dumping 10,000 coupons on the cashier desk — the whole line grinds to a halt for everyone else!",
              ) +
              rpCard(
                "what",
                "Why every popular app needs a bouncer at the door",
                "Without a traffic limit, one buggy mobile loop or a single aggressive bot can flood the servers, spike cloud bills, and slow the app to a crawl for honest users. Press <b>Next</b> to see how a rate limiter fixes it!",
              ),
          },
          {
            label: "2 · Send Requests",
            html: true,
            text:
              rpPill("Normal traffic · Smooth entry", "info") +
              rpFlow("User taps app normally", "1 ticket used → Instant green response", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing each visitor a <b>small punch-card with 5 free passes</b> every minute: normal guests walk right through the turnstile without waiting a second!",
              ) +
              rpCard(
                "what",
                "What happens during everyday browsing",
                "Each caller gets their own tiny bucket of passes. Every tap spends one pass and opens the page immediately — normal users never even notice the gate is there.",
              ),
          },
          {
            label: "3 · Limit Kicks In",
            html: true,
            text:
              rpPill("Protection active · Only abuser paused", "warn") +
              rpFlow("Noisy caller hits 0 passes", "Blocked politely: Slow down, try in 4s", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A polite <b>amusement-park ride attendant</b> telling one guest who just rode five times in a row to step aside for a moment so the rest of the crowd keeps moving smoothly!",
              ) +
              rpCard(
                "what",
                "How the problem is now solved",
                "The instant one caller empties their bucket, only <i>their</i> extra clicks get a polite pause message. Every other customer keeps checking out and browsing at full speed!",
              ),
          },
          {
            label: "4 · Smooth Reset",
            html: true,
            text:
              rpPill("End payoff · Fair & automatic", "ok") +
              rpFlow("Timer ticks → Fresh passes refill", "Caller resumes cleanly · Servers stay cool", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>water pitcher refilling steadily at the tap</b>: even if you pour a quick burst of glasses, wait a few seconds and fresh water is ready again!",
              ) +
              rpCard(
                "what",
                "Why real apps rely on this every second",
                "Passes refill automatically a moment later so honest users are never permanently locked out. Services like <b>Stripe</b>, <b>GitHub</b>, <b>Cloudflare</b>, and <b>Twitter / X</b> run rate limiters on every single request.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how a rate limiter stops one noisy caller from freezing the whole app for everyone else."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two big pillars: how we count requests & where we enforce limits",
      scene: {
        kind: "drl-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Counting Algorithm (Tokens)",
            html: true,
            text:
              rpPill("Pillar 1 · Fair counting", "info") +
              rpFlow("Bucket (capacity B, refill R/s)", "Spend 1 token → Allow or HTTP 429", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>arcade coin pouch</b> that holds at most 10 coins and gets 2 new coins dropped in every second: you can play a quick burst of games, then play at a steady rhythm — and once empty, you wait for the next coin!",
              ) +
              rpCard(
                "what",
                "How the Token Bucket algorithm counts traffic",
                "Each user or <b>API (Application Programming Interface)</b> key has a virtual bucket holding up to <code>B</code> tokens that refills at <code>R</code> tokens per second. Every incoming <b>HTTP (Hypertext Transfer Protocol)</b> request takes 1 token. If tokens remain, it passes; if the bucket is at <code>0</code>, the gateway rejects it with <code>HTTP 429 Too Many Requests</code>.",
              ) +
              rpCard(
                "good",
                "Why Token Bucket is the interview favorite",
                "It stores only <b>two tiny numbers per key</b> (current tokens + last refill timestamp), naturally allows healthy short user bursts, and avoids the ugly 2× boundary spike of naive fixed-minute counters.",
              ),
          },
          {
            label: "2 · Edge Gate & Cluster Sync",
            html: true,
            text:
              rpPill("Pillar 2 · Distributed enforcement", "warn") +
              rpFlow("100 Edge Gateways → Shared Redis Lua", "1 global count · Zero race conditions", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Ten stadium entry gates sharing one live digital turnstile scoreboard</b>: if a fan tries scanning the same ticket at Gate 1 and Gate 7 in the same millisecond, both gates check the exact same scoreboard before letting them in!",
              ) +
              rpCard(
                "what",
                "Why limits sit at the Edge Gateway + shared Redis",
                "We place the rate limiter inside the <b>API (Application Programming Interface)</b> Gateway so bad traffic is stopped <i>before</i> it reaches expensive application servers or the <b>DB (Database)</b>. Because a load balancer spreads one user's calls across dozens of gateways, all gateways share counters in an in-memory <b>Redis</b> cluster instead of isolated local memory.",
              ) +
              rpCard(
                "why",
                "Why plain read-then-write fails across servers",
                "If Gateway 1 and Gateway 2 both read <code>tokens = 1</code> at the exact same millisecond, both could allow the request! Running a single atomic <b>Redis Lua script</b> checks and subtracts tokens in one indivisible step.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see why Token Bucket counting and shared Edge Gateway + Redis enforcement form the backbone of a distributed rate limiter."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size 1M RPS traffic, 4 GB Redis RAM, 2 MB rules, and a < 5 ms budget",
      scene: {
        kind: "drl-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope & API",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("Check(key, rule) → Allow | 429", "Target: < 5 ms p99 · High availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on the <b>dress code and max headcount</b> before hiring security guards — clear rules prevent you from building a slow fortress when the app needs a fast, invisible turnstile!",
              ) +
              rpCard(
                "what",
                "Functional & non-functional requirements",
                "<b>In scope:</b> throttle by user ID, IP address, or <b>API (Application Programming Interface)</b> key; support custom rules per endpoint (e.g., 100 <b>RPS (Requests Per Second)</b> on search, 5/min on login); return <b>HTTP (Hypertext Transfer Protocol)</b> <code>429 Too Many Requests</code> with <code>X-RateLimit-Remaining</code> and <code>Retry-After</code> headers.<br/><b>Non-functional SLA (Service Level Agreement):</b> add under <b>5 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, stay highly available, and never be a <b>SPOF (Single Point of Failure)</b>.",
              ) +
              rpCard(
                "why",
                "Why clarifying accuracy vs latency wins points",
                "Asking early whether <i>exact</i> strictness (payments) or <i>99% accurate</i> ultra-fast limiting (public feeds) is required immediately tells you how much local caching is allowed.",
              ),
          },
          {
            label: "2 · 1M RPS Traffic",
            html: true,
            text:
              rpPill("Traffic math · Massive fan-in", "warn") +
              rpFlow("1,000,000 peak RPS across fleet", "100 Gateways × 10K RPS · 16+ Redis shards", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handling <b>one million highway cars every second</b>: no single toll booth can wave them all through, so you build 100 parallel lanes feeding 16 fast automated toll-card readers!",
              ) +
              rpCard(
                "what",
                "Sizing gateway and Redis throughput",
                "In an example global <b>SaaS (Software as a Service)</b> platform peaking at <b>1,000,000 RPS (Requests Per Second)</b>:<br/>• <b>API Gateways:</b> 100 stateless nodes handling ~10,000 <b>RPS (Requests Per Second)</b> each.<br/>• <b>Redis Cluster:</b> one Redis shard comfortably executes ~60,000–100,000 simple Lua <b>QPS (Queries Per Second)</b> — so <b>16–20 Redis primary shards</b> (plus replicas) handle 1M checks/sec with comfortable headroom.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "One single Redis box would melt at ~100K <b>QPS (Queries Per Second)</b> and become a <b>SPOF (Single Point of Failure)</b> — so sharding Redis by rate-limit key is mandatory from day one.",
              ),
          },
          {
            label: "3 · 4 GB Redis RAM",
            html: true,
            text:
              rpPill("Memory math · Tiny per-user footprint", "ok") +
              rpFlow("50M active keys × ~80 bytes", "≈ 4 GB total in Redis RAM (easy fit!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Storing just <b>two sticky-note numbers per visitor</b> instead of photocopying their entire history — 50 million tiny notes fit inside one small filing cabinet!",
              ) +
              rpCard(
                "what",
                "Why all active rate-limit state fits in RAM (Random Access Memory)",
                "• <b>Active keys in window:</b> assume 50 million active users/IPs inside a rolling window.<br/>• <b>Bytes per Token Bucket key:</b> key name (~24 bytes) + token float (8 bytes) + timestamp (8 bytes) + Redis key/<b>TTL (Time To Live)</b> metadata (~40 bytes) ≈ <b>~80 bytes</b>.<br/>• <b>Total memory:</b> <code>50M × 80 bytes ≈ 4 GB (gigabytes)</code> across the cluster (plus replicas ≈ 8 <b>GB (gigabytes)</b>).",
              ) +
              rpCard(
                "good",
                "Automatic cleanup via TTL (Time To Live)",
                "Every key gets an automatic <b>TTL (Time To Live)</b> equal to its full refill duration (e.g., 60 seconds), so idle users disappear from <b>RAM (Random Access Memory)</b> automatically with zero manual garbage collection!",
              ),
          },
          {
            label: "4 · Token Bucket Math",
            html: true,
            text:
              rpPill("Algorithm math · O(1) memory & time", "ok") +
              rpFlow("tokens = min(B, old + Δt × R)", "If tokens >= 1 → allow & subtract 1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking your <b>phone battery icon</b> only when you unlock the screen: instead of a timer ticking every millisecond in the background, you just multiply <i>elapsed seconds × charge speed</i> on demand!",
              ) +
              rpCard(
                "what",
                "Lazy refill formula (zero background timers)",
                "Suppose a rule sets burst capacity <code>B = 100</code> and refill rate <code>R = 20 tokens/sec</code>. When a request arrives <code>Δt = 0.5 s</code> after the last call:<br/>• <code>refilled = 0.5 × 20 = 10 tokens</code>.<br/>• <code>tokens = min(100, old_tokens + 10)</code>.<br/>• If <code>tokens &gt;= 1</code>, allow and save <code>tokens - 1</code>; else return <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> with <code>Retry-After = ceil((1 - tokens) / R)</code>.",
              ) +
              rpCard(
                "why",
                "Why lazy refill scales to 50M users",
                "You never run 50 million background timers! Math runs only when a request actually arrives — pure <code>O(1)</code> CPU and <code>O(1)</code> memory.",
              ),
          },
          {
            label: "5 · Rule Config Size",
            html: true,
            text:
              rpPill("Config caching · Zero DB reads", "info") +
              rpFlow("10,000 rules × ~200 bytes", "≈ 2 MB total → Cached in every Gateway RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing the <b>1-page store price list</b> and taping a copy right beside every cashier's screen instead of phoning headquarters before scanning every apple!",
              ) +
              rpCard(
                "what",
                "Why rules are never queried from disk on live requests",
                "Even a large <b>SaaS (Software as a Service)</b> platform rarely exceeds ~10,000 rate-limit rules (plan tiers + endpoints + overrides). At ~200 bytes per rule, the entire ruleset is only <b>~2 MB (megabytes)</b> — tiny enough to hold in local <b>RAM (Random Access Memory)</b> inside every single gateway.",
              ) +
              rpCard(
                "good",
                "Fast updates without restarts",
                "A small Config Service stores rules in a durable <b>DB (Database)</b> and pushes changes via pub/sub (or 10-second polling), so new limits take effect cluster-wide in seconds with <b>0.05 ms (milliseconds)</b> lookup time.",
              ),
          },
          {
            label: "6 · Latency Budget (< 5 ms)",
            html: true,
            text:
              rpPill("Speed budget · Sub-5 ms p99", "ok") +
              rpFlow("Rule 0.05 ms + Redis Lua 1.8 ms + Parse 0.2 ms", "≈ 2.1 ms total (well under 5 ms SLA!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport automated passport e-gate</b>: if scanning your passport took 30 seconds, the terminal would back up for miles — keeping the check under 2 seconds makes the gate feel invisible!",
              ) +
              rpCard(
                "what",
                "Breaking down every millisecond on the hot path",
                "• <b>Local rule lookup (RAM):</b> ~0.05 <b>ms (milliseconds)</b>.<br/>• <b>Redis Lua check (same Availability Zone, pipelined):</b> ~1.5–2.0 <b>ms (milliseconds)</b>.<br/>• <b>Header formatting & routing:</b> ~0.2 <b>ms (milliseconds)</b>.<br/>• <b>Total overhead:</b> ~2.1 <b>ms (milliseconds)</b> at <b>p99 (99th percentile)</b> — beating our <b>5 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b> with room to spare.",
              ) +
              rpCard(
                "bad",
                "What blows the budget immediately",
                "Doing 2 separate Redis round-trips (<code>GET</code> then <code>SET</code>), querying a SQL <b>DB (Database)</b> for rules, or making a cross-region call adds 20–120 <b>ms (milliseconds)</b> and wrecks user experience.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 1M RPS sizing to a sub-5 ms distributed rate-limit check",
        subtitle: "How throughput, 4 GB Redis RAM, 2 MB local rules, and lazy Token Bucket math lock in the architecture",
        chain: [
          "1M Peak RPS (100 GWs)",
          "2 MB Local Rules (0.05 ms)",
          "16+ Redis Shards (4 GB RAM)",
          "Lazy Token Bucket Math",
          "Total < 5 ms p99 SLA",
        ],
        items: [
          {
            badge: "Traffic",
            label: "1,000,000 RPS (Requests Per Second) peak",
            detail: "100 stateless gateways (~10K RPS each) backed by 16–20 sharded Redis primaries.",
            tone: "warn",
          },
          {
            badge: "RAM",
            label: "4 GB (gigabytes) Redis RAM for 50M active keys",
            detail: "~80 bytes per Token Bucket key with automatic TTL (Time To Live) expiry.",
            tone: "ok",
          },
          {
            badge: "Rules",
            label: "2 MB (megabytes) rules cached in gateway RAM",
            detail: "10K tenant/endpoint rules stay in local memory — zero DB (Database) calls on live requests.",
            tone: "info",
          },
          {
            badge: "Latency",
            label: "~2.1 ms (milliseconds) p99 (99th percentile) overhead",
            detail: "Single atomic Redis Lua round-trip keeps checks comfortably under the 5 ms SLA (Service Level Agreement).",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 1M RPS traffic, 4 GB Redis memory, Token Bucket math, 2 MB local rules, and the sub-5 ms latency budget."],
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
      show: ["clients", "cdn", "gw1", "gw2", "rules", "redis", "local", "api", "metrics"],
      flows: [
        { from: "clients", to: "cdn", kind: "request", count: 3, speed: 0.55, label: "1M RPS" },
        { from: "cdn", to: "gw1", kind: "request", count: 2, speed: 0.55, label: "HTTPS" },
        { from: "cdn", to: "gw2", kind: "request", count: 2, speed: 0.55 },
        { from: "rules", to: "gw1", kind: "health", count: 1, speed: 0.32, label: "2 MB push" },
        { from: "gw1", to: "redis", kind: "lookup", count: 2, speed: 0.62, label: "Lua 1.8ms" },
        { from: "gw2", to: "redis", kind: "lookup", count: 2, speed: 0.62 },
        { from: "gw2", to: "local", kind: "health", count: 1, speed: 0.35, label: "hot batch" },
        { from: "gw1", to: "api", kind: "response", count: 2, speed: 0.52, label: "allowed" },
        { from: "gw2", to: "api", kind: "response", count: 2, speed: 0.52 },
        { from: "gw2", to: "metrics", kind: "fail", count: 1, speed: 0.38, label: "429 log" },
      ],
      captions: {
        redis: "4 GB · atomic Lua",
      },
      explains: "api",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Distributed Rate Limiter Architecture — End to End",
          html: true,
          view: {
            explains: "api",
            show: ["clients", "cdn", "gw1", "gw2", "rules", "redis", "local", "api", "metrics"],
            flows: [
              { from: "clients", to: "cdn", kind: "request", count: 3, speed: 0.55, label: "1M RPS" },
              { from: "cdn", to: "gw1", kind: "request", count: 2, speed: 0.55, label: "HTTPS" },
              { from: "cdn", to: "gw2", kind: "request", count: 2, speed: 0.55 },
              { from: "rules", to: "gw1", kind: "health", count: 1, speed: 0.32, label: "2 MB push" },
              { from: "gw1", to: "redis", kind: "lookup", count: 2, speed: 0.62, label: "Lua 1.8ms" },
              { from: "gw2", to: "redis", kind: "lookup", count: 2, speed: 0.62 },
              { from: "gw2", to: "local", kind: "health", count: 1, speed: 0.35, label: "hot batch" },
              { from: "gw1", to: "api", kind: "response", count: 2, speed: 0.52, label: "allowed" },
              { from: "gw2", to: "api", kind: "response", count: 2, speed: 0.52 },
              { from: "gw2", to: "metrics", kind: "fail", count: 1, speed: 0.38, label: "429 log" },
            ],
            captions: {
              redis: "4 GB · atomic Lua",
            },
          },
          text:
            rpPill("Live Blueprint · 1M peak RPS", "info") +
            rpFlow("Clients → Edge CDN → Gateways", "Rules + Redis Lua + Local Cap → API Pool + Metrics", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>concert stadium entrance</b>: outer street barricades (<b>Edge CDN</b>) block giant crowds of trespassers, ticket gates (<b>Gateway 1 &amp; 2</b>) read the day's rulebook (<b>Rules Store</b>) and scan passes against one live scoreboard (<b>Redis Cluster</b>), a fast stamp pad (<b>Local Cap</b>) handles sudden rushes, valid guests enter the arena (<b>API Pool</b>), and a control room (<b>Metrics &amp; Alerts</b>) logs every rejected ticket!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to inspect each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "edge",
          label: "2 · Edge GW",
          title: "Edge CDN & API Gateways — Stopping Abuse Before Backend Compute",
          html: true,
          view: {
            explains: "gw1",
            show: ["clients", "cdn", "gw1", "gw2"],
            flows: [
              { from: "clients", to: "cdn", kind: "request", count: 3, speed: 0.55, label: "1M RPS" },
              { from: "cdn", to: "gw1", kind: "request", count: 2, speed: 0.55, label: "clean traffic" },
              { from: "cdn", to: "gw2", kind: "request", count: 2, speed: 0.55, label: "balanced" },
            ],
            captions: {
              cdn: "blocks L3/L4 DDoS",
              gw1: "10K RPS/node",
            },
          },
          text:
            rpPill("Entry Layer · Edge Shield & Gateways", "info") +
            rpFlow("Edge CDN (coarse DDoS shield)", "Stateless Gateways (per-user & per-key rules)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Outer <b>highway police checkpoints</b> stopping massive traffic jams miles away (<b>Edge CDN</b>), followed by parallel <b>toll booths</b> (<b>Gateways</b>) checking each driver's individual pass!",
            ) +
            rpCard(
              "what",
              "Why we added Edge CDN (Content Delivery Network) & Gateways",
              "• <b>Edge CDN</b> drops volumetric <b>DDoS (Distributed Denial of Service)</b> bot floods at the network perimeter before they ever touch our data center.<br/>• <b>Stateless API Gateways</b> enforce fine-grained per-user, per-IP, and per-<b>API (Application Programming Interface)</b>-key rules in one central place instead of duplicating rate-limit code in 40 microservices.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without gateway-level limiting, every backend service gets hammered by abusive traffic and wastes CPU parsing bad requests. Drawback: the gateway fleet sits on the critical path, so it must stay stateless, auto-scaled, and redundant to avoid becoming a <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
        {
          id: "rules",
          label: "3 · Rules",
          title: "Rules Store & Local Config Cache — Zero DB Hits on Hot Path",
          html: true,
          view: {
            explains: "rules",
            show: ["rules", "gw1", "gw2"],
            flows: [
              { from: "rules", to: "gw1", kind: "health", count: 2, speed: 0.42, label: "push 2 MB" },
            ],
            captions: {
              rules: "10K rules · ~2 MB",
              gw1: "0.05 ms RAM read",
            },
          },
          text:
            rpPill("Control Plane · Cached Config", "info") +
            rpFlow("Rules DB (10K rules · 2 MB)", "Pushed to Gateway RAM (0.05 ms lookup)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Sending every branch manager a <b>2-page laminated rule sheet</b> whenever prices change, rather than making cashiers call headquarters on every single checkout!",
            ) +
            rpCard(
              "what",
              "Why we added a Rules Store with local RAM caching",
              "Different endpoints and customer tiers need different limits (e.g., Free tier = 10 <b>RPS (Requests Per Second)</b>, Enterprise = 1,000 <b>RPS</b>, Login = 5/min). Storing rules in a durable <b>DB (Database)</b> and caching the ~2 <b>MB (megabytes)</b> snapshot in each gateway's <b>RAM (Random Access Memory)</b> delivers ~0.05 <b>ms (milliseconds)</b> rule matching.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Rule updates are <b>eventually consistent</b> for 1–10 seconds while changes propagate across all 100 gateways, and a buggy rule push (like accidentally setting a limit to <code>0</code>) can block everyone unless guarded by schema validation and canary rollouts.",
            ),
        },
        {
          id: "redis",
          label: "4 · Redis Lua",
          title: "Sharded Redis Cluster + Atomic Lua — Exact Global Counts",
          html: true,
          view: {
            explains: "redis",
            show: ["gw1", "gw2", "redis"],
            flows: [
              { from: "gw1", to: "redis", kind: "lookup", count: 2, speed: 0.6, label: "EVALSHA 1.8ms" },
              { from: "gw2", to: "redis", kind: "lookup", count: 2, speed: 0.6, label: "atomic check" },
            ],
            captions: {
              redis: "16+ shards · 4 GB RAM",
            },
          },
          text:
            rpPill("State Layer · Atomic & Fast", "ok") +
            rpFlow("Gateways → EVALSHA Lua script", "1 atomic round-trip (~1.8 ms) · Zero races", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "One <b>lightning-fast bank teller who finishes each withdrawal in one unbroken motion</b> before looking at the next person — so two family members at different ATMs can never spend the same last dollar twice!",
            ) +
            rpCard(
              "what",
              "Why we use sharded Redis with Lua scripts",
              "Because Redis executes each Lua script atomically on a single thread, reading the bucket, refilling tokens, decrementing by 1, and refreshing <b>TTL (Time To Live)</b> happens in <b>1 network hop (~1.8 ms)</b> with zero race conditions. Sharding across 16+ primaries handles <b>1M QPS (Queries Per Second)</b> in just <b>4 GB (gigabytes) of RAM (Random Access Memory)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / What goes wrong",
              "Every single request still pays a ~1–2 <b>ms (milliseconds)</b> network hop to Redis, and if a Redis shard fails or suffers a network partition, gateways need a clean fallback (<b>fail-open</b> or <b>fail-closed</b>) plus replicas for automatic failover.",
            ),
        },
        {
          id: "local",
          label: "5 · Local Cap",
          title: "Local In-RAM Cap & Token Batching — Surviving Hot Keys & Redis Blips",
          html: true,
          view: {
            explains: "local",
            show: ["gw2", "local", "redis"],
            flows: [
              { from: "gw2", to: "local", kind: "health", count: 2, speed: 0.55, label: "0.02 ms local" },
              { from: "gw2", to: "redis", kind: "lookup", count: 1, speed: 0.32, label: "batch 50 tokens" },
            ],
            captions: {
              local: "50× fewer Redis calls",
            },
          },
          text:
            rpPill("Resilience & Hot-Key Layer", "warn") +
            rpFlow("Reserve 50 tokens in local RAM", "Serve 49 checks at 0.02 ms · Fallback if Redis dies", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A cashier grabbing a <b>roll of 50 quarters from the vault once</b> instead of walking back to the vault every time a customer needs 25 cents in change!",
            ) +
            rpCard(
              "what",
              "Why we added a Local Cap inside each Gateway",
              "Two huge wins: (1) For a viral <b>hot key</b> hitting 200,000 <b>RPS (Requests Per Second)</b> on one single Redis shard, each gateway grabs a mini-batch (e.g., 50 tokens) or flushes counts every 50 <b>ms (milliseconds)</b>, slashing Redis load by 50×; (2) if Redis goes down, gateways fall back to a local per-node cap (<code>limit ÷ N gateways</code>) so backends stay protected.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Slightly <b>relaxed accuracy</b>: while batched tokens sit in local gateway memory, a caller might briefly exceed the strict global cap by a few percent until the next sync — totally fine for public APIs, not for strict bank ledgers.",
            ),
        },
        {
          id: "api",
          label: "6 · API Pool",
          title: "Protected Backend API Pool — Clean, Predictable Traffic Only",
          html: true,
          view: {
            explains: "api",
            show: ["gw1", "gw2", "api"],
            flows: [
              { from: "gw1", to: "api", kind: "response", count: 2, speed: 0.55, label: "allowed" },
              { from: "gw2", to: "api", kind: "response", count: 2, speed: 0.55, label: "safe load" },
            ],
            captions: {
              api: "zero bot overload",
            },
          },
          text:
            rpPill("Protected Target · Steady CPU", "ok") +
            rpFlow("Only valid requests pass gateways", "API Pool & DB stay healthy under spikes", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>restaurant kitchen</b> that only receives tickets at the pace chefs can cook — even when 500 hungry diners line up outside the door, every plate comes out hot and on time!",
            ) +
            rpCard(
              "what",
              "Why keeping the API Pool behind the limiter matters",
              "Backend microservices run expensive business logic, ML models, and <b>DB (Database)</b> queries. Rejecting excess calls at the gateway with <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> prevents thread-pool exhaustion, cascading timeouts, and runaway auto-scaling bills.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Gateway limits protect against request <i>count</i>, not request <i>cost</i> — one heavy GraphQL or export query can still chew 100× more CPU than a simple GET unless you pair it with <b>cost-based token weights</b> (e.g., expensive query costs 10 tokens).",
            ),
        },
        {
          id: "metrics",
          label: "7 · Metrics",
          title: "Async Metrics & Alerts — Spot Abuse & Misconfigured Rules Fast",
          html: true,
          view: {
            explains: "metrics",
            show: ["gw2", "metrics"],
            flows: [
              { from: "gw2", to: "metrics", kind: "fail", count: 2, speed: 0.45, label: "429 stream" },
            ],
            captions: {
              metrics: "off critical path",
            },
          },
          text:
            rpPill("Observability · Async Telemetry", "info") +
            rpFlow("Gateway emits allow/429 counters", "Async pipeline → Dashboards & Pager Alerts", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>security camera feed going to a separate monitor room</b>: guards keep checking tickets at full speed at the door, while the monitor room spots sudden spikes or jammed gates immediately!",
            ) +
            rpCard(
              "what",
              "Why we stream rate-limit metrics asynchronously",
              "Recording every allowed vs <code>429</code> decision off the hot path (buffered in memory and flushed to Kafka / Prometheus) lets engineers catch bot attacks, detect false positives from bad rule changes, and track Redis <b>p99 (99th percentile)</b> latency without adding a single millisecond to user requests.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Logging 1,000,000 raw events per second would cost more than the rate limiter itself! Always aggregate into per-rule counters or sample <code>429</code> payloads so telemetry stays cheap and dashboards stay eventually consistent (a few seconds lag).",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Distributed Rate Limiter system diagram",
        subtitle: "Every component from Edge CDN to Redis Lua, Local Cap, API Pool, and Metrics — why it exists and its trade-off",
        chain: [
          "Clients (1M RPS)",
          "Edge CDN (DDoS)",
          "Gateways + 2 MB Rules",
          "Redis Cluster (Lua)",
          "Local Cap Fallback",
          "API Pool + Metrics",
        ],
        items: [
          {
            badge: "Edge",
            label: "Edge CDN + Stateless API Gateways",
            detail: "CDN absorbs volumetric DDoS (Distributed Denial of Service); gateways enforce per-key limits before backend compute.",
            tone: "info",
          },
          {
            badge: "Rules",
            label: "Rules Store + 2 MB Local RAM Cache",
            detail: "Pushes tenant and endpoint rules to gateway memory for 0.05 ms lookups with zero DB (Database) calls.",
            tone: "info",
          },
          {
            badge: "State",
            label: "Sharded Redis Cluster + Atomic Lua",
            detail: "Executes check-and-decrement in 1 atomic ~1.8 ms hop across 16+ shards (~4 GB RAM) with zero race conditions.",
            tone: "ok",
          },
          {
            badge: "Resilience",
            label: "Local Cap + Async 429 Metrics",
            detail: "Batches hot keys, protects backends if Redis blips, and streams telemetry off the critical path.",
            tone: "warn",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk the live request lifecycle from edge shield to Redis Lua & fallback",
      scene: {
        kind: "drl-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Edge & Gateway Fleet",
            html: true,
            text:
              rpPill("Stage 1 · Perimeter & Entry", "info") +
              rpFlow("Client → Edge CDN → Stateless Gateway", "DDoS dropped early · Key extracted", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>two-stage stadium check</b>: outer street barriers block huge uninvited mobs, then each turnstile reads the visitor's wristband ID before letting them enter the concourse!",
              ) +
              rpCard(
                "what",
                "Layer 1: Edge CDN + API Gateway middleware",
                "First, the <b>CDN (Content Delivery Network)</b> drops raw volumetric <b>DDoS (Distributed Denial of Service)</b> packets at the internet edge. Surviving <b>HTTP (Hypertext Transfer Protocol)</b> requests land on any stateless <b>API (Application Programming Interface)</b> Gateway, which extracts the rate-limit key (e.g., <code>user:u42:search</code> or <code>ip:203.0.113.9</code>).",
              ) +
              rpCard(
                "good",
                "Why middleware at the gateway wins",
                "Centralizing rate limiting at the gateway means every backend team gets instant protection without re-implementing algorithms in Python, Go, and Java.",
              ),
          },
          {
            label: "2 · Rules Cache & Push",
            html: true,
            text:
              rpPill("Stage 2 · Fast rule matching", "info") +
              rpFlow("Rules DB → Pub/Sub Push → Gateway RAM", "Match key → {B: 100, R: 20/s} in 0.05 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant host glancing at a laminated seating chart</b> pinned right on the podium — zero trips to the manager's office, yet updates arrive instantly whenever a new table opens!",
              ) +
              rpCard(
                "what",
                "Layer 2: Control plane pushes 2 MB rules to RAM",
                "Admins edit rules in a versioned <b>DB (Database)</b> or Git repo (e.g., <code>POST /checkout: 10 RPS</code>). A Config Service validates and broadcasts updates to all 100 gateways into local <b>RAM (Random Access Memory)</b>. Matching a rule takes ~0.05 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Why we separate Control Plane from Data Plane",
                "Even if the Rules <b>DB (Database)</b> goes down for maintenance, all gateways keep serving traffic smoothly from their last known good 2 <b>MB (megabytes)</b> in-memory snapshot.",
              ),
          },
          {
            label: "3 · Redis Atomic Lua",
            html: true,
            text:
              rpPill("Stage 3 · Zero race conditions", "ok") +
              rpFlow("EVALSHA token_bucket key now B R", "Atomic refill + decrement + TTL in 1 hop", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>check-balance + withdraw + print-receipt</b> routine inside one locked bank vault transaction so no two tellers can ever step on each other's math!",
              ) +
              rpCard(
                "what",
                "Layer 3: Single-hop atomic Redis Lua execution",
                "The gateway hashes the key to its Redis shard and invokes a preloaded Lua script (<code>EVALSHA</code>). Inside Redis's single-threaded event loop, the script reads <code>(tokens, last_ts)</code>, adds <code>(now - last_ts) × R</code> capped at <code>B</code>, subtracts 1 if available, sets <b>TTL (Time To Live)</b>, and returns <code>[allowed, remaining, retry_after]</code> in ~1.8 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Why Redis time matters too",
                "Always pass or read <code>redis.call('TIME')</code> inside Lua rather than trusting individual gateway clocks, so minor server clock skew never corrupts refill math!",
              ),
          },
          {
            label: "4 · HTTP 429 & Headers",
            html: true,
            text:
              rpPill("Stage 4 · Polite rejection", "warn") +
              rpFlow("tokens < 1 → HTTP 429 Too Many Requests", "Headers: Limit, Remaining, Retry-After", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bakery sign saying ‘Next fresh batch in 3 minutes’</b> instead of slamming the door silently — polite customers check their watch and come back calmly instead of rattling the handle every second!",
              ) +
              rpCard(
                "what",
                "Layer 4: Standard HTTP 429 response headers",
                "On every response, attach standard <b>HTTP (Hypertext Transfer Protocol)</b> headers:<br/>• <code>X-RateLimit-Limit: 100</code> (max burst)<br/>• <code>X-RateLimit-Remaining: 0</code> (tokens left)<br/>• <code>Retry-After: 2</code> (seconds until a token refills)<br/>Rejected calls immediately return <code>HTTP 429 Too Many Requests</code> so the backend <b>API (Application Programming Interface)</b> never wastes a single CPU cycle.",
              ) +
              rpCard(
                "bad",
                "Preventing retry storms",
                "Tell SDK clients to combine <code>Retry-After</code> with <b>exponential backoff + random jitter</b>, otherwise 10,000 blocked users all retry on the exact same second and cause a second spike!",
              ),
          },
          {
            label: "5 · Local Cap + Async Sync",
            html: true,
            text:
              rpPill("Stage 5 · Taming viral hot keys", "warn") +
              rpFlow("Hot key (200K RPS) → Batch 50 tokens", "Redis QPS drops 50× · Local check 0.02 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving each stadium gate a <b>pre-counted stack of 50 VIP wristbands</b> from the central desk during a championship rush — gates hand them out in milliseconds and only walk back when their stack runs low!",
              ) +
              rpCard(
                "what",
                "Layer 5: Local token batching for ultra-hot keys",
                "If a single celebrity endpoint or shared tenant key spikes to 200,000 <b>RPS (Requests Per Second)</b>, all calls hash to <b>one single Redis shard</b> and can saturate it. With token batching (or 50 <b>ms (milliseconds)</b> async counter flushes), each gateway grabs a chunk of 50 tokens from Redis and serves the next 49 requests locally in 0.02 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Smart trade-off interviewers love",
                "You trade ~1–3% temporary burst softness for a <b>50× reduction in Redis QPS (Queries Per Second)</b> and near-zero tail latency on hot keys.",
              ),
          },
          {
            label: "6 · Fail-Open & Observability",
            html: true,
            text:
              rpPill("Stage 6 · Survive Redis outages", "ok") +
              rpFlow("Redis timeout (> 5 ms) → Circuit opens", "Fallback to local cap + emit 429 alerts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>metro station whose central ticket computer reboots</b>: instead of locking 50,000 commuters inside, the turnstiles switch to a safe local backup mode while alerting the control room!",
              ) +
              rpCard(
                "what",
                "Layer 6: Graceful degradation & async metrics",
                "Wrap Redis calls in a strict 3–5 <b>ms (milliseconds)</b> timeout + circuit breaker. If a Redis shard stalls, gateways switch to a <b>local in-RAM cap</b> (fail-open for general APIs, fail-closed for sensitive login/payment routes) while streaming aggregated allow/<code>429</code>/error metrics asynchronously to dashboards and alerts.",
              ) +
              rpCard(
                "good",
                "Zero SPOF (Single Point of Failure)",
                "Your rate limiter must never become the reason the whole company goes down — fast timeouts, local fallback, and async metrics keep the <b>API (Application Programming Interface)</b> alive even during Redis failover.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "6-stage request lifecycle inside a Distributed Rate Limiter",
        subtitle: "How every request moves from Edge CDN to local rules, atomic Redis Lua, HTTP 429 headers, hot-key batching, and failover",
        chain: [
          "Edge CDN & GW",
          "2 MB Local Rules",
          "Redis Atomic Lua",
          "HTTP 429 + Headers",
          "Hot-Key Batching",
          "Fallback & Metrics",
        ],
        items: [
          {
            badge: "Entry",
            label: "Edge CDN + Stateless Gateways",
            detail: "Drops DDoS (Distributed Denial of Service) at the perimeter and extracts per-user/API-key identity.",
            tone: "info",
          },
          {
            badge: "Atomic",
            label: "Single-Hop Redis Lua Script (EVALSHA)",
            detail: "Refills, checks, decrements, and sets TTL (Time To Live) atomically in ~1.8 ms with zero race conditions.",
            tone: "ok",
          },
          {
            badge: "Hot Keys",
            label: "Local Token Batching (50× less Redis QPS)",
            detail: "Protects single Redis shards from viral tenant spikes with tiny accuracy trade-off.",
            tone: "warn",
          },
          {
            badge: "Resilience",
            label: "Timeout Circuit Breaker + Async Metrics",
            detail: "Falls back cleanly on Redis blips and streams aggregated 429 alerts off the critical path.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to trace a request from the Edge CDN through local rules, atomic Redis Lua, HTTP 429 headers, hot-key batching, and outage fallback."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four key design trade-offs every senior interviewer tests",
      scene: {
        kind: "drl-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Token vs Leaky Bucket",
            html: true,
            text:
              rpPill("Trade-off 1 · Burst vs Smooth Drip", "info") +
              rpFlow("Token Bucket: allows burst B", "Leaky Bucket: constant smooth outflow", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Token Bucket</b> is a prepaid coffee card (buy 4 lattes at once for friends, then recharge slowly); <b>Leaky Bucket</b> is a funnel with a tiny hole at the bottom (no matter how fast you pour, liquid drips out at one exact steady pace)!",
              ) +
              rpCard(
                "what",
                "When to pick Token Bucket vs Leaky Bucket",
                "• <b>Token Bucket:</b> allows short bursts up to capacity <code>B</code> and refills at <code>R/s</code>. Best for user-facing <b>API (Application Programming Interface)</b> traffic where loading a page fires 10 parallel calls at once.<br/>• <b>Leaky Bucket (FIFO queue):</b> processes requests at a strictly constant drain rate. Best when protecting fragile downstream systems (legacy payment gateways or strict <b>DB (Database)</b> write queues) that cannot tolerate bursts.",
              ) +
              rpCard(
                "bad",
                "Leaky Bucket catch",
                "During a sudden spike, older requests sit in the queue and add queuing latency — and newer urgent calls can get dropped if the queue fills.",
              ),
          },
          {
            label: "2/4 · Fixed vs Sliding Window",
            html: true,
            text:
              rpPill("Trade-off 2 · Fixing the 2× Edge Spike", "warn") +
              rpFlow("Fixed Window: 2× burst at :59/:01", "Sliding Counter: weighted avg (< 1% error)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A gym rule saying <b>‘max 10 visits per calendar month’</b>: someone could visit 10 times on Jan 22–31 and 10 more times on Feb 1–10 — 20 visits in 20 days! A <b>rolling 30-day window</b> closes that loophole.",
              ) +
              rpCard(
                "what",
                "Fixed Window vs Sliding Window Log vs Sliding Window Counter",
                "• <b>Fixed Window:</b> 1 tiny integer per minute, but a user can fire 100 calls at <code>12:00:59</code> and 100 more at <code>12:01:01</code> (<b>2× burst</b>!).<br/>• <b>Sliding Window Log:</b> stores every timestamp in a Redis sorted set — 100% exact, but eats huge <b>RAM (Random Access Memory)</b> for high-volume users.<br/>• <b>Sliding Window Counter:</b> stores only 2 integers (previous + current window) and computes <code>prev × overlap% + curr</code> — <b>~16 bytes</b> and ~99.5% accurate!",
              ) +
              rpCard(
                "good",
                "Interview sweet spot",
                "Recommend <b>Token Bucket</b> (burst-friendly) or <b>Sliding Window Counter</b> (smooth rolling cap, tiny memory) — and explain why Sliding Window Log is too memory-heavy at 1M <b>RPS (Requests Per Second)</b>.",
              ),
          },
          {
            label: "3/4 · Fail-Open vs Fail-Closed",
            html: true,
            text:
              rpPill("Trade-off 3 · Availability vs Strict Safety", "bad") +
              rpFlow("Redis unreachable", "Fail-Open (keep UX) vs Fail-Closed (lock down)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>ticket scanner losing Wi-Fi</b>: at a busy subway turnstile you open the gate so commuters aren't trapped (<b>Fail-Open</b>), whereas at a bank vault door you keep it locked until power returns (<b>Fail-Closed</b>)!",
              ) +
              rpCard(
                "what",
                "Choosing the right failure mode per endpoint",
                "• <b>Fail-Open (with local cap):</b> if Redis times out after 5 <b>ms (milliseconds)</b>, allow requests through (guarded by a local per-gateway safety limit). Keeps checkout, search, and core <b>SaaS (Software as a Service)</b> revenue online.<br/>• <b>Fail-Closed:</b> reject requests with <code>HTTP 503</code> or <code>429</code> if Redis is down. Required for security-critical routes like password login, OTP verification, or money transfers.",
              ) +
              rpCard(
                "good",
                "Senior nuance",
                "Make fail-open vs fail-closed a <b>per-rule config flag</b> in the Rules Store — never one rigid global switch for the whole company!",
              ),
          },
          {
            label: "4/4 · Global vs Regional Sync",
            html: true,
            text:
              rpPill("Trade-off 4 · Multi-Region Latency", "info") +
              rpFlow("Cross-region sync: +100 ms", "Regional Redis + Async Sync: < 2 ms local", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global coffee chain</b> with shops in New York and Tokyo: you don't phone Tokyo before handing over a New York latte — each city tracks locally and syncs totals every second in the background!",
              ) +
              rpCard(
                "what",
                "Why synchronous global Redis breaks our 5 ms SLA",
                "Sending a check from Europe to a single US Redis cluster adds <b>80–150 ms (milliseconds)</b> per request — shattering our <b>5 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>. Instead, deploy a local Redis cluster in every region and choose one of two patterns:<br/>• <b>Sticky Geo-Routing:</b> route each user to their nearest home region so their bucket lives in one local Redis.<br/>• <b>Split Quota + Async Sync:</b> split limits across regions (or sync delta counters asynchronously every ~100–500 ms) for globally distributed API keys.",
              ) +
              rpCard(
                "why",
                "When to mention strict global quota",
                "Only enforce synchronous cross-region locking for ultra-low-QPS billing/compliance caps where 100 <b>ms (milliseconds)</b> is acceptable.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four core trade-offs that shape a production Distributed Rate Limiter",
        subtitle: "Choosing algorithms, failure modes, and multi-region sync based on real business risk",
        chain: [
          "Token vs Leaky Bucket",
          "Fixed vs Sliding Counter",
          "Fail-Open vs Fail-Closed",
          "Regional + Async Sync",
        ],
        items: [
          {
            badge: "Burst",
            label: "Token Bucket (bursty APIs) vs Leaky Bucket (smooth drip)",
            detail: "Match the algorithm to whether users send parallel page-load bursts or downstream queues need constant pacing.",
            tone: "info",
          },
          {
            badge: "Edge Spike",
            label: "Sliding Window Counter beats Fixed Window & Log",
            detail: "Eliminates the 2× boundary burst in just ~16 bytes per key with < 1% approximation error.",
            tone: "ok",
          },
          {
            badge: "Outages",
            label: "Per-Rule Fail-Open (local cap) vs Fail-Closed",
            detail: "Keep public APIs running during Redis blips while locking down login, OTP, and payment endpoints.",
            tone: "warn",
          },
          {
            badge: "Global",
            label: "Regional Redis + Sticky Routing / Async Sync",
            detail: "Preserves sub-5 ms p99 (99th percentile) checks worldwide instead of paying 100 ms cross-ocean hops.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare Token vs Leaky Bucket, Fixed vs Sliding Window, Fail-Open vs Fail-Closed, and Global vs Regional Sync."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Match the right rate-limiter recipe to four real-world scenarios",
      scene: {
        kind: "drl-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Public SaaS API",
            html: true,
            text:
              rpPill("Best fit · Bursty developer traffic", "ok") +
              rpFlow("Token Bucket + Regional Redis Lua", "Per-tier API key · Fail-Open + local cap", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>flexible mobile data plan</b> with clear tier speeds (Free, Pro, Enterprise) and a live meter showing how much data is left — customers burst briefly when loading dashboards and always see clear headers!",
              ) +
              rpCard(
                "what",
                "Why Token Bucket + Fail-Open wins for SaaS APIs",
                "Developer and <b>SaaS (Software as a Service)</b> workloads fire bursty parallel calls when a page loads. Token Bucket in regional Redis (atomic Lua) handles bursts cleanly, returns <code>X-RateLimit-*</code> headers, and fails open to a local per-gateway cap so a Redis blip never breaks paying customers.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Add <b>cost-based token weights</b> (e.g., GraphQL search = 5 tokens, simple GET = 1 token) once power users discover expensive endpoints.",
              ),
          },
          {
            label: "Login & OTP Shield",
            html: true,
            text:
              rpPill("Security fit · Stop brute force", "bad") +
              rpFlow("Sliding Window Counter + Fail-Closed", "Key: IP + account ID · Progressive cooldown", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smartphone lock screen</b> that makes you wait 1 minute, then 5 minutes after wrong passcodes — and never unlocks itself just because the Wi-Fi blinked!",
              ) +
              rpCard(
                "what",
                "Why Sliding Window + Fail-Closed wins for auth",
                "Credential-stuffing bots love exploiting Fixed Window boundaries (trying 5 passwords at <code>:59</code> and 5 more at <code>:01</code>). A <b>Sliding Window Counter</b> keyed by both IP and <code>account_id</code> stops boundary tricks, and <b>Fail-Closed</b> ensures an outage never opens the door to brute-force attacks.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Pair with CAPTCHA or step-up risk scoring at the edge so legitimate users behind a shared office NAT IP aren't unfairly locked out.",
              ),
          },
          {
            label: "Payment & Bank Gateway",
            html: true,
            text:
              rpPill("Strict fit · Protect core ledger", "warn") +
              rpFlow("Leaky Bucket + Strict Redis Quorum", "Constant outflow · Fail-Closed · Zero bursts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>metered highway on-ramp light</b> turning green one car every 2 seconds so the narrow bridge ahead never clogs or collapses!",
              ) +
              rpCard(
                "what",
                "Why Leaky Bucket + strict limits fit payment rails",
                "Legacy bank processors and core financial <b>DB (Database)</b> ledgers often enforce hard transactions-per-second caps and drop connections on sudden bursts. A <b>Leaky Bucket</b> smooths outgoing calls to a steady drip, paired with strict synchronous checks (no loose local batching) and <b>Fail-Closed</b> protection.",
              ) +
              rpCard(
                "good",
                "Senior interview signal",
                "Showing you know when to trade a few milliseconds of latency for <b>strict pacing and zero bursts</b> immediately distinguishes senior engineers.",
              ),
          },
          {
            label: "Global Flash Sale",
            html: true,
            text:
              rpPill("Extreme scale · 1M+ RPS hot key", "info") +
              rpFlow("Edge CDN + Local Cap Batching", "Grab 50-token chunks · Async Redis sync", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>concert ticket drop</b> where outer barriers filter bots first and every ticket booth holds a pre-counted stack of wristbands so the central office isn't crushed by 1 million phone calls at once!",
              ) +
              rpCard(
                "what",
                "Why CDN + Local Batching survives viral spikes",
                "During a global sneaker drop or ticket sale, millions of requests hammer one single endpoint key. <b>CDN (Content Delivery Network)</b> edge rules block obvious bot floods, while gateways use <b>Local Cap batching</b> (reserving chunks of tokens from Redis and syncing asynchronously) to cut Redis load 50× and stay under 5 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Once a user passes the gateway into checkout, switch to a strict queue / waiting room backed by inventory locks so you never oversell stock.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see which algorithm, failure mode, and sync strategy wins — and when to evolve it."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Nail the Distributed Rate Limiter interview: 30-second pitch & 4 follow-ups",
      scene: {
        kind: "drl-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch · Full whiteboard", "ok") +
              rpFlow("Edge CDN → Gateways + 2 MB Rules", "Sharded Redis Lua (< 5 ms) + Local Cap + 429", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Explaining a <b>smart stadium turnstile system</b> in three clear beats: stop floods at the <b>Edge</b>, count fairly in <b>atomic Redis</b>, and degrade gracefully if the scoreboard blinks!",
              ) +
              rpCard(
                "what",
                "Say this 30-second pitch smoothly",
                "<i>“To build a Distributed Rate Limiter for 1M peak <b>RPS (Requests Per Second)</b>, I place rate-limit middleware inside stateless <b>API (Application Programming Interface)</b> Gateways behind an edge <b>CDN (Content Delivery Network)</b> for coarse <b>DDoS (Distributed Denial of Service)</b> protection. Gateways cache ~2 <b>MB (megabytes)</b> of rules in local <b>RAM (Random Access Memory)</b> for sub-millisecond matching and enforce <b>Token Bucket</b> (or Sliding Window Counter) limits against a sharded <b>Redis</b> cluster (~4 <b>GB (gigabytes)</b> RAM) using a single atomic <b>Lua script</b> (~2 ms p99). Exceeded calls return <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> with <code>Retry-After</code> headers, hot keys use local token batching, and per-rule fail-open or fail-closed fallbacks protect us if Redis blips.”</i>",
              ) +
              rpCard(
                "good",
                "Practice the 4 follow-ups next",
                "Click <b>Q1 → Q4</b> below to rehearse the exact stress-test questions interviewers ask right after you draw the boxes.",
              ),
          },
          {
            label: "Q1 · Race Condition",
            html: true,
            text:
              rpPill("Follow-up 1 · Concurrency", "warn") +
              rpFlow("2 Gateways read tokens = 1 at once", "Fix: Single atomic Redis Lua (EVALSHA)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two siblings checking the <b>same last cookie in the jar at the exact same second</b> and both grabbing for it — putting a one-person-at-a-time turnstile on the jar makes sure only one gets it!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If two gateways run separate <code>GET</code> and <code>SET</code> commands against Redis, both can read <code>tokens = 1</code> simultaneously and allow 2 requests instead of 1. I eliminate that race condition completely by executing the refill, check, decrement, and <b>TTL (Time To Live)</b> update inside a single <b>Redis Lua script</b> (<code>EVALSHA</code>). Because Redis runs Lua atomically on one thread, no other request can interleave — and it cuts network latency from 2 round-trips down to 1.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Immediately tests whether you understand distributed read-modify-write hazards and why Redis Lua beats heavy distributed locks here.",
              ),
          },
          {
            label: "Q2 · Redis Dies",
            html: true,
            text:
              rpPill("Follow-up 2 · Fault tolerance", "bad") +
              rpFlow("Redis shard unreachable (> 5 ms)", "Circuit opens → Local cap (Open) or 503 (Closed)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "When the <b>stadium's central ticket network drops</b>, normal gates switch to a quick local headcount so fans aren't stranded, while the VIP vault stays locked until the network recovers!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“First, Redis runs with primary-replica failover in every region so a single node crash heals in seconds. During the brief failover window, gateways enforce a strict 3–5 <b>ms (milliseconds)</b> timeout and circuit breaker. For revenue/public <b>API (Application Programming Interface)</b> routes, we <b>fail-open with a local in-RAM cap</b> (<code>global_limit ÷ gateway_count</code>) so users stay online without melting backends. For sensitive routes like login or payments, we configure the rule to <b>fail-closed</b> so security is never weakened.”</i>",
              ) +
              rpCard(
                "good",
                "Why this earns senior marks",
                "Combining a <b>local safety cap</b> with per-route fail-open vs fail-closed proves you protect both user availability and backend stability.",
              ),
          },
          {
            label: "Q3 · Boundary Burst",
            html: true,
            text:
              rpPill("Follow-up 3 · Algorithm edge case", "info") +
              rpFlow("100 calls at :59 + 100 at :01 = 200 in 2s", "Fix: Sliding Window Counter or Token Bucket", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Eating your <b>entire Monday calorie budget at 11:55 PM and Tuesday's entire budget at 12:05 AM</b> — technically within each calendar day, yet twice as much in 10 minutes!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A naive Fixed Window counter resets sharply at each minute boundary, letting a caller send 2× the limit in two seconds straddling the reset. To fix that without storing every timestamp (which bloats memory in Sliding Window Log), I use either <b>Token Bucket</b> (continuous lazy refill capped at burst <code>B</code>) or <b>Sliding Window Counter</b>, which weights the previous minute's count by the remaining overlap percentage using just 2 integers (~16 bytes) and under 1% error.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus detail",
                "Mentioning the exact formula <code>prev_count × (1 - elapsed%) + curr_count</code> shows crisp mastery of the Sliding Window Counter approximation.",
              ),
          },
          {
            label: "Q4 · Multi-Region",
            html: true,
            text:
              rpPill("Follow-up 4 · Global scale", "ok") +
              rpFlow("US + EU + APAC gateways", "Local Redis (< 2 ms) + Sticky Routing / Async Sync", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Regional ticket offices</b> that check passes locally in 1 second and whisper updated totals to each other every few seconds instead of making every guest wait on a trans-oceanic phone call!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Never do synchronous cross-region Redis calls on the hot path — an 80–150 <b>ms (milliseconds)</b> ocean hop breaks our 5 <b>ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>. Instead, I deploy a Redis cluster in each region. For most users, <b>sticky geo-routing</b> pins them to their nearest home region so their bucket is exact and local. For global <b>API (Application Programming Interface)</b> keys hitting multiple regions at once, we either split the quota proportionally per region or sync counter deltas asynchronously every 100–500 <b>ms (milliseconds)</b>, accepting slight eventual drift in exchange for global sub-5 ms speed.”</i>",
              ) +
              rpCard(
                "good",
                "Why this closes the interview strong",
                "Directly ties physics (cross-region latency) to architecture (regional Redis + sticky routing / async delta sync) with crystal-clear trade-offs.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Distributed Rate Limiter pitch and all 4 senior interview follow-ups on race conditions, Redis failover, boundary bursts, and multi-region sync."],
      learned: 5,
    }),
  ],
};
