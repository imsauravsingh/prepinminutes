import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Fraud Detection System — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Card Swipe, Instant Check, Safe or Blocked (zero jargon!)
 *   2 Core Design         · Live Rules & Signals (Fast) vs ML Risk Score & Review (Smart)
 *   3 Scope & Sizing      · Scope, 15K Peak QPS, 50 ms Budget, 12 GB Velocity, 4 TB History, 3 Decisions
 *   4 System Diagram      · Interactive isometric flow — why each box exists & its drawback
 *   5 Full Architecture   · Fast Rules, Redis Velocity, Feature Store, ML Scorer, Shadow & Canary, Feedback Loop
 *   6 Trade-offs & Scale  · Rules vs ML, False Blocks vs Missed Fraud, Sync vs Async Checks, Fail-Open vs Fail-Closed
 *   7 Scenarios           · Card-Not-Present Checkout, Instant Bank Transfer, New Account Promo Abuse, High-Value Wire Transfer
 *   8 Interview           · Full flow, Q1 · Under 50 ms, Q2 · False Blocks, Q3 · New Scam, Q4 · Scorer Down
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

export const fraudRiskDetectionLesson: Lesson = {
  slug: "fraud-risk-detection",
  title: "Design a Fraud Detection System",
  subtitle:
    "Design a real-time payment fraud detection engine that scores 15K peak QPS (Queries Per Second) under a 50 ms (milliseconds) p99 (99th percentile) SLA (Service Level Agreement) using fast rules, Redis velocity counters, a Feature Store, ML (Machine Learning) models, and an async human review loop.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "tx", label: "Card\nSwipes", caption: "15K tx/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "lb", label: "API\nGateway", sub: "TLS + limits", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.92 },
    { id: "risk", label: "Risk\nEngine", sub: "< 50 ms p99", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.98 },
    { id: "rules", label: "Rules\nEngine", sub: "blocklists", shape: "hex", color: "dns", icon: "warn", u: 11, v: -3, size: 0.9 },
    { id: "velocity", label: "Redis\nVelocity", sub: "1m/1h counts", shape: "cyl", color: "cache", icon: "clock", u: 17, v: -2, size: 0.84 },
    { id: "features", label: "Feature\nStore", sub: "user profile", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 0.84 },
    { id: "ml", label: "ML\nScorer", sub: "score 0–1", shape: "hex", color: "cdn", icon: "cpu", u: 17, v: 10, size: 0.9 },
    { id: "queue", label: "Kafka\nQueue", sub: "async stream", shape: "hex", color: "client", icon: "layers", u: 11, v: 11, size: 0.88 },
    { id: "review", label: "Human\nReview", sub: "analyst desk", shape: "hex", color: "busy", icon: "users", u: 5.5, v: 11, size: 0.88 },
  ],
  links: [
    { a: "tx", b: "lb" },
    { a: "lb", b: "risk" },
    { a: "risk", b: "rules" },
    { a: "risk", b: "velocity", via: [[14, 4], [14, -2]] },
    { a: "risk", b: "features" },
    { a: "risk", b: "ml", via: [[14, 4], [14, 10]] },
    { a: "risk", b: "queue", dash: true },
    { a: "queue", b: "review", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Split real-time fraud defense into fast deterministic rules (~5 ms) and smart ML (Machine Learning) risk scoring (~20 ms) under a 50 ms (milliseconds) p99 (99th percentile) budget",
    "Size 15,000 peak QPS (Queries Per Second), 12 GB (gigabytes) of Redis sliding-window velocity counters, and 4 TB (terabytes) of historical transaction features",
    "Balance false declines (blocking good shoppers) against missed fraud using 3 risk bands: Approve, Step-Up SMS (Short Message Service) challenge, and Decline",
    "Ship new rules and ML models safely with shadow mode, canary rollouts, and an async Kafka + Human Review feedback loop that turns chargebacks into training labels",
    "Answer senior interview follow-ups on staying under 50 ms, cutting false blocks, stopping brand-new scams in minutes, and surviving an ML Scorer outage",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a fraud detection system does when someone taps a card",
      scene: {
        kind: "frd-intro",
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
              rpFlow("Stolen card tried online", "Money gone in seconds if nobody checks", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving your <b>front door unlocked</b> while a thief with a copied house key walks straight in and empties your living room before you even notice!",
              ) +
              rpCard(
                "what",
                "Why every payment app needs instant fraud checks",
                "You just bought a $5 coffee in Chicago. Two minutes later, a thief using your copied card number tries to buy a $1,800 laptop from London. If the bank waits until tomorrow to check, the money is already gone. Press <b>Next</b> to stop it in real time!",
              ),
          },
          {
            label: "2 · Card Swipe",
            html: true,
            text:
              rpPill("User action · Tap or click Pay", "info") +
              rpFlow("Shopper taps Pay Now", "Checkout pauses for a blink (~0.05 sec)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing your <b>passport at an airport gate</b> — the officer takes one quick glance at your photo and recent stamps before waving you onto the plane!",
              ) +
              rpCard(
                "what",
                "What happens the moment someone hits Pay",
                "Before moving a single dollar, the checkout app sends a tiny packet of clues — who is paying, how much, which store, which device, and which city — to the bank's safety guard. The shopper expects the green checkmark right away, so the guard only has a blink of an eye to decide.",
              ),
          },
          {
            label: "3 · Instant Check",
            html: true,
            text:
              rpPill("Split-second detective work", "warn") +
              rpFlow("Compare clues vs normal habits", "Chicago coffee → London laptop = Red flag!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sharp store clerk who knows your usual routine</b>: when someone claims to be you from another country two minutes after you walked out the door, they immediately smell trouble!",
              ) +
              rpCard(
                "what",
                "How the safety guard spots a thief in a blink",
                "The guard checks simple hard rules first (is this card reported stolen? did it just swipe 10 times in 60 seconds?) and then compares the purchase against your normal habits — usual city, usual phone, usual spending amount — to compute a single risk score.",
              ),
          },
          {
            label: "4 · Safe or Blocked",
            html: true,
            text:
              rpPill("End payoff · 3 smart outcomes", "ok") +
              rpFlow("Low → Approve · Mid → Text code · High → Block", "Thief stopped · Real shopper protected", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smart hotel doorman</b>: regular guests stroll right in, an unfamiliar visitor gets asked for a quick ID check, and a known burglar is stopped at the curb!",
              ) +
              rpCard(
                "what",
                "Three outcomes in under a heartbeat",
                "Normal purchases sail through with zero friction. Borderline purchases trigger a quick 6-digit phone text check so the real owner is never embarrassed at checkout. High-risk attacks like the London laptop are blocked instantly — just like Visa, Stripe Radar, PayPal, and Apple Pay do every second.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how fraud detection protects shoppers in a split second before diving into system architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two engines working together: Fast Rules + Smart ML Risk Scoring",
      scene: {
        kind: "frd-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Live Rules & Signals (Fast)",
            html: true,
            text:
              rpPill("Layer 1 · Deterministic & instant (~5 ms)", "warn") +
              rpFlow("Known bad card / >5 swipes in 60s", "Instant DECLINE in ~5 ms (milliseconds)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>printed “Do Not Admit” checklist taped to a nightclub door</b>: the bouncer checks three obvious rules in two seconds and stops known troublemakers before they even reach the metal detector!",
              ) +
              rpCard(
                "what",
                "What Live Rules & Velocity Signals do",
                "Every transaction first runs through deterministic rules and real-time counters in <b>RAM (Random Access Memory)</b>: Is the card on a stolen blocklist? Did this card swipe more than 5 times in 1 minute? Was it just used 3,000 miles away 2 minutes ago (impossible travel)? Rules execute in under <b>5 ms (milliseconds)</b> and are 100% explainable.",
              ) +
              rpCard(
                "good",
                "Why you always keep rules even with AI",
                "When a brand-new scam hits at 2 AM, an analyst can ship a new rule in <b>60 seconds</b> — no waiting hours to collect labels and retrain a model.",
              ),
          },
          {
            label: "2 · ML Risk Score & Review (Smart)",
            html: true,
            text:
              rpPill("Layer 2 · Pattern recognition (~20 ms)", "info") +
              rpFlow("50+ live & historical features → ML model", "Risk score 0.00–1.00 + Async Human Review", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>veteran detective who spots subtle combinations of clues</b> — a brand-new phone, a strange typing speed, a high-risk gift card, and an unusual hour — that no single yes/no rule could ever catch alone!",
              ) +
              rpCard(
                "what",
                "What ML (Machine Learning) Scoring & Human Review do",
                "If a payment passes the hard rules, the Risk Engine fetches 50+ behavioral features (user average spend, device age, merchant risk) and sends them to a fast <b>ML (Machine Learning)</b> model (like gradient-boosted trees). The model returns a probability from <code>0.00</code> (safe) to <code>1.00</code> (fraud) in ~20 <b>ms (milliseconds)</b>. Borderline cases go to an async <b>Human Review</b> queue so analysts confirm fraud and feed fresh labels back into future models.",
              ) +
              rpCard(
                "why",
                "Why both layers beat either one alone",
                "Rules give instant emergency reflexes and zero-latency blocks; <b>ML (Machine Learning)</b> catches sneaky, multi-signal fraud patterns that stay just below static rule thresholds.",
              ),
          },
        ],
      },
      text: ["Click Live Rules & Signals and ML Risk Score & Review to see why production fraud systems combine both layers."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size traffic, the 50 ms budget, Redis memory, history storage, and risk bands",
      scene: {
        kind: "frd-sizing",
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
              rpFlow("In scope: Real-time score + Rules + Review", "Target: < 50 ms p99 · 99.99% availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>which doors the security system guards and how fast the badge scanner must beep</b> before buying a single camera!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> score every payment in real time via an <b>API (Application Programming Interface)</b>, return <code>APPROVE</code> / <code>CHALLENGE</code> / <code>DECLINE</code>, track short-term velocity counts, support hot-reloaded rules, and route flagged cases to async human review.<br/><b>Out of scope for MVP:</b> full money-movement ledger, tax compliance, and merchant onboarding.<br/><b>Non-functional SLA (Service Level Agreement):</b> under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> and 99.99% uptime.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Fraud detection sits directly on the checkout critical path — clarifying the <b>50 ms (milliseconds)</b> budget up front justifies every caching and parallelism decision later.",
              ),
          },
          {
            label: "2 · 15K Peak QPS",
            html: true,
            text:
              rpPill("Traffic math · Spiky holiday checkout", "warn") +
              rpFlow("150M tx/day → ~1,750 avg QPS", "Black Friday peak (8–9×) → ~15,000 QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Designing a <b>mall parking garage for Black Friday</b> instead of a quiet Tuesday morning — if you only size for the daily average, checkout freezes on your biggest sales day!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "A day has <code>86,400 seconds</code>.<br/>• <b>Daily volume:</b> 150 million card transactions/day.<br/>• <b>Average load:</b> <code>150M ÷ 86,400 ≈ 1,750 QPS (Queries Per Second)</code>.<br/>• <b>Peak load (8–9× flash sales / holidays):</b> plan for <b>~15,000 QPS (Queries Per Second)</b>.<br/>• <b>Fraud rate:</b> typically only <b>0.1%–0.5%</b> of payments are actually fraudulent (highly imbalanced data!).",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Every single transaction triggers a real-time lookup, so stateless Risk Engine workers must auto-scale horizontally and never run slow cross-table SQL joins on the hot path.",
              ),
          },
          {
            label: "3 · 50 ms Budget",
            html: true,
            text:
              rpPill("Strict latency budget · < 50 ms p99", "bad") +
              rpFlow("5 ms rules + 8 ms parallel reads + 20 ms ML", "≈ 38 ms total (< 50 ms p99 SLA)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>Formula 1 pit stop</b>: if one mechanic changes all four tires one by one, you lose the race — four mechanics work in parallel so the car leaves in 2 seconds!",
              ) +
              rpCard(
                "what",
                "How we stay under 50 ms (milliseconds) at p99 (99th percentile)",
                "Break the 50 <b>ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b> into strict sub-budgets:<br/>• <b>API (Application Programming Interface) Gateway + Rules Engine:</b> ~5 <b>ms</b>.<br/>• <b>Redis Velocity + Feature Store (fetched in parallel!):</b> ~8 <b>ms</b>.<br/>• <b>ML (Machine Learning) Scorer inference:</b> ~20 <b>ms</b>.<br/>• <b>Decision + async event publish:</b> ~5 <b>ms</b>.<br/>Total ≈ <b>~38 ms</b>, leaving ~12 ms headroom before our 50 ms ceiling.",
              ) +
              rpCard(
                "bad",
                "What blows the budget immediately",
                "Calling velocity, user history, device reputation, and ML sequentially (or writing to an analyst <b>DB (Database)</b> synchronously) pushes p99 past 150 <b>ms (milliseconds)</b> and times out checkouts.",
              ),
          },
          {
            label: "4 · 12 GB Velocity",
            html: true,
            text:
              rpPill("Hot sliding-window counters in RAM", "ok") +
              rpFlow("20M active cards/hr × 600 B", "≈ 12 GB (gigabytes) in Redis RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>barista keeping a tiny whiteboard right behind the register</b> listing only the last hour's orders — fast to glance at and wiped clean automatically every hour!",
              ) +
              rpCard(
                "what",
                "Sizing Redis velocity counters in RAM (Random Access Memory)",
                "Velocity features answer questions like <i>“how many swipes did this card make in the last 5 minutes?”</i> or <i>“how many unique cards used this device in the last hour?”</i><br/>• <b>Active entities/hour:</b> ~20M active cards, devices, and IPs.<br/>• <b>Per-entity counters:</b> ~600 bytes (1m, 5m, 1h, 24h rolling buckets).<br/>• <b>Total hot RAM:</b> <code>20M × 600 B ≈ 12 GB (gigabytes)</code>.<br/>• <b>Expiry:</b> every key carries a short <b>TTL (Time To Live)</b> (e.g., 24 hours) so memory never grows unbounded.",
              ) +
              rpCard(
                "good",
                "Massive speed payoff",
                "12 <b>GB (gigabytes)</b> fits comfortably inside a small replicated Redis Cluster, answering sliding-window lookups in <b>~1–2 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "5 · 4 TB History",
            html: true,
            text:
              rpPill("1-year audit & training store", "info") +
              rpFlow("55B tx/yr × 75 B compact log", "≈ 4 TB raw (~12 TB w/ 3× replicas)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>12 months of store security footage in a basement archive</b>: you do not watch it while ringing up groceries, yet you need it to investigate disputes and train new guards!",
              ) +
              rpCard(
                "what",
                "Sizing historical transactions for features & ML (Machine Learning)",
                "• <b>Yearly volume:</b> 150M transactions/day × 365 days ≈ <b>55 billion transactions/year</b>.<br/>• <b>Compact feature & decision record:</b> ~75 bytes compressed (card hash, merchant, score, outcome, timestamp) → <b>~4 TB (terabytes)</b> raw per year.<br/>• <b>With 3× replication:</b> ~12 <b>TB (terabytes)</b> in an offline data lake / column store (e.g., Parquet on object storage) for model training and bank chargeback audits.",
              ) +
              rpCard(
                "why",
                "Why hot RAM and cold history stay separated",
                "The live checkout path only reads pre-computed summaries from Redis and the Feature Store — never scanning terabytes of historical rows.",
              ),
          },
          {
            label: "6 · 3 Decisions",
            html: true,
            text:
              rpPill("Risk bands · Protect good shoppers", "ok") +
              rpFlow("0.00–0.49 Approve · 0.50–0.84 Challenge", "0.85–1.00 Decline + Review Queue", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>traffic light with green, yellow, and red</b> — instead of slamming the brakes on every slightly unusual car, yellow asks the driver to slow down and verify!",
              ) +
              rpCard(
                "what",
                "Why binary Allow/Block is not enough",
                "Turn the <b>ML (Machine Learning)</b> score (<code>0.00</code> to <code>1.00</code>) into three clean actions:<br/>• <b>Low risk (0.00–0.49):</b> <code>APPROVE</code> immediately (~96% of traffic).<br/>• <b>Medium risk (0.50–0.84):</b> <code>CHALLENGE</code> via <b>SMS (Short Message Service)</b> / 3-D Secure code (~3.5% of traffic) — lets real travelers pass without false declines.<br/>• <b>High risk (0.85–1.00):</b> <code>DECLINE</code> instantly and emit an async case to Human Review (~0.5% of traffic).",
              ) +
              rpCard(
                "good",
                "Why interviewers love the middle Challenge band",
                "A false decline on a real customer costs both lost revenue and customer trust — the step-up challenge slashes false blocks dramatically.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 15K peak QPS sizing to 3 real-time risk decisions under 50 ms",
        subtitle: "How traffic, latency budgets, Redis RAM, and historical storage lock in the design",
        chain: [
          "150M tx/day (15K peak QPS)",
          "< 50 ms p99 Budget",
          "12 GB Redis Velocity",
          "4 TB Offline History",
          "Approve / Challenge / Decline",
        ],
        items: [
          {
            badge: "QPS",
            label: "1,750 avg vs 15,000 peak QPS (Queries Per Second)",
            detail: "Holiday spikes reach 8–9× normal volume; stateless workers must scale horizontally with zero slow joins.",
            tone: "warn",
          },
          {
            badge: "Latency",
            label: "~38 ms total inside a 50 ms (milliseconds) p99 SLA",
            detail: "5 ms rules + 8 ms parallel Redis & Feature Store reads + 20 ms ML inference + 5 ms async emit.",
            tone: "ok",
          },
          {
            badge: "Memory",
            label: "12 GB (gigabytes) Redis RAM with 24h TTL",
            detail: "Stores sliding-window counts for ~20M active cards/devices/IPs with ~1–2 ms lookup speed.",
            tone: "ok",
          },
          {
            badge: "Action",
            label: "3 Risk Bands: Approve, Challenge, Decline",
            detail: "Middle SMS (Short Message Service) challenge band protects legitimate travelers from false declines.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to size 15K peak QPS, the 50 ms budget, 12 GB Redis velocity counters, 4 TB history, and 3 decision bands."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every fraud component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["tx", "lb", "risk", "rules", "velocity", "features", "ml", "queue", "review"],
      flows: [
        { from: "tx", to: "lb", kind: "request", count: 3, speed: 0.55, label: "POST /score" },
        { from: "lb", to: "risk", kind: "request", count: 3, speed: 0.55 },
        { from: "risk", to: "rules", kind: "lookup", count: 2, speed: 0.6, label: "5 ms" },
        { from: "risk", to: "velocity", kind: "lookup", count: 2, speed: 0.6, label: "counts" },
        { from: "risk", to: "features", kind: "lookup", count: 2, speed: 0.58, label: "profile" },
        { from: "risk", to: "ml", kind: "request", count: 2, speed: 0.5, label: "20 ms" },
        { from: "risk", to: "queue", kind: "health", count: 1, speed: 0.35, label: "event" },
        { from: "queue", to: "review", kind: "health", count: 1, speed: 0.32, label: "flagged" },
      ],
      captions: {
        risk: "< 50 ms p99",
        review: "async feedback",
      },
      explains: "features",
      focus: [
        {
          id: "map",
          label: "1 · Map",
          title: "Full Fraud Detection Architecture — End to End",
          html: true,
          view: {
            explains: "features",
            show: ["tx", "lb", "risk", "rules", "velocity", "features", "ml", "queue", "review"],
            flows: [
              { from: "tx", to: "lb", kind: "request", count: 3, speed: 0.55, label: "POST /score" },
              { from: "lb", to: "risk", kind: "request", count: 3, speed: 0.55 },
              { from: "risk", to: "rules", kind: "lookup", count: 2, speed: 0.6, label: "5 ms" },
              { from: "risk", to: "velocity", kind: "lookup", count: 2, speed: 0.6, label: "counts" },
              { from: "risk", to: "features", kind: "lookup", count: 2, speed: 0.58, label: "profile" },
              { from: "risk", to: "ml", kind: "request", count: 2, speed: 0.5, label: "20 ms" },
              { from: "risk", to: "queue", kind: "health", count: 1, speed: 0.35, label: "event" },
              { from: "queue", to: "review", kind: "health", count: 1, speed: 0.32, label: "flagged" },
            ],
            captions: {
              risk: "< 50 ms p99",
              review: "async feedback",
            },
          },
          text:
            rpPill("Live Blueprint · 15K peak tx/sec", "info") +
            rpFlow("Card Swipe → Gateway → Risk Engine", "Rules + Velocity + Features + ML → Async Review", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>airport security lane</b>: travelers enter the front gate (<b>API Gateway</b>), a coordinator (<b>Risk Engine</b>) checks the no-fly list (<b>Rules</b>), recent gate scans (<b>Redis Velocity</b>), and passport history (<b>Feature Store</b>) in parallel, runs a smart scan (<b>ML Scorer</b>), and sends suspicious bags to a side room (<b>Kafka Queue → Human Review</b>) without stopping the line!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "risk-api",
          label: "2 · Risk API",
          title: "API Gateway & Risk Engine — Orchestration Under 50 ms",
          html: true,
          view: {
            explains: "risk",
            show: ["tx", "lb", "risk"],
            flows: [
              { from: "tx", to: "lb", kind: "request", count: 3, speed: 0.55, label: "JSON payload" },
              { from: "lb", to: "risk", kind: "request", count: 3, speed: 0.55, label: "auth + route" },
            ],
            captions: {
              lb: "TLS + rate limit",
              risk: "parallel fan-out",
            },
          },
          text:
            rpPill("Orchestration · Tight Timeout Guard", "info") +
            rpFlow("POST /v1/score (JSON payload)", "Fan out in parallel → Reply < 50 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>restaurant expeditor</b> calling out salads, drinks, and steaks to three stations at the exact same second with a strict stopwatch so the table never waits!",
            ) +
            rpCard(
              "what",
              "Why we need the API (Application Programming Interface) Gateway & Risk Engine",
              "The Gateway terminates <b>TLS (Transport Layer Security)</b>, verifies merchant keys, and stops card-testing bot floods. The stateless <b>Risk Engine</b> receives the <b>HTTP (Hypertext Transfer Protocol)</b> <b>JSON (JavaScript Object Notation)</b> payload, fans out reads to Rules, Velocity, and Features in parallel, enforces strict per-call timeouts, and merges the final decision.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without an orchestrator enforcing hard timeouts (e.g., 15 ms on Feature Store, 25 ms on ML), one slow downstream service becomes a cascading bottleneck and stalls all 15,000 checkouts/sec. Having a single un-replicated Gateway would also be a <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
        {
          id: "rules",
          label: "3 · Rules",
          title: "Rules Engine — Instant Blocklists & 60-Second Hot Patches",
          html: true,
          view: {
            explains: "rules",
            show: ["lb", "risk", "rules"],
            flows: [
              { from: "lb", to: "risk", kind: "request", count: 2, speed: 0.55 },
              { from: "risk", to: "rules", kind: "lookup", count: 3, speed: 0.62, label: "~5 ms check" },
            ],
            captions: {
              rules: "hot-reloaded rules",
            },
          },
          text:
            rpPill("Fast Guard · Zero Retraining Wait", "warn") +
            rpFlow("Stolen BIN / Sanctioned IP / Impossible Travel", "Short-circuit DECLINE in ~5 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fire alarm pull-station</b> on the wall: you do not wait for a committee meeting when smoke appears — you pull the lever and stop the fire in seconds!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Rules Engine",
              "Evaluates human-authored conditions in memory (e.g., <code>card_in_blocklist</code>, <code>amount &gt; $5,000 AND new_device</code>) in <b>~2–5 ms (milliseconds)</b>. Known attacks short-circuit immediately without paying for <b>ML (Machine Learning)</b> inference, and fraud ops can push a new rule during a live attack without redeploying code.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Rules are rigid and brittle: if teams pile up 500 overlapping rules, they become hard to audit, cause unexpected false blocks on good customers, and still miss subtle fraudsters who stay just under every fixed threshold.",
            ),
        },
        {
          id: "velocity",
          label: "4 · Velocity",
          title: "Redis Velocity Store — Sliding-Window Burst Counters",
          html: true,
          view: {
            explains: "velocity",
            show: ["risk", "velocity"],
            flows: [
              { from: "risk", to: "velocity", kind: "lookup", count: 3, speed: 0.62, label: "1m / 5m / 1h" },
            ],
            captions: {
              velocity: "12 GB RAM · ~2 ms",
            },
          },
          text:
            rpPill("Real-Time Signals · Sub-2 ms RAM", "ok") +
            rpFlow("INCR card:4242:5m (TTL 1h)", "Returns swipe count & unique devices in ~2 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bouncer's handheld clicker counting how many times the same wristband tries to re-enter in 5 minutes</b> — one glance tells you a bot is testing stolen cards!",
            ) +
            rpCard(
              "what",
              "Why Redis Velocity is essential",
              "Card-testing bots fire dozens of $1 charges in seconds, and account takeovers try 10 cards from 1 device. An in-memory <b>Redis</b> cluster (~12 <b>GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>) tracks sliding-window counts (1m, 5m, 1h, 24h) with automatic <b>TTL (Time To Live)</b> expiry in <b>~1–2 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Redis <b>RAM (Random Access Memory)</b> is volatile and costs more per gigabyte than disk. A single hot merchant or viral promo key can also create a hot-shard skew unless keys are hashed cleanly across a replicated cluster.",
            ),
        },
        {
          id: "features",
          label: "5 · Features",
          title: "Online Feature Store — Pre-Computed User & Merchant Profiles",
          html: true,
          view: {
            explains: "features",
            show: ["risk", "features"],
            flows: [
              { from: "risk", to: "features", kind: "lookup", count: 3, speed: 0.58, label: "50+ features" },
            ],
            captions: {
              features: "DynamoDB / Cassandra · ~6 ms",
            },
          },
          text:
            rpPill("Profile Context · Pre-Aggregated", "info") +
            rpFlow("GET profile(user_id, device_id, merchant_id)", "Returns 30-day avg spend & home city in ~6 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>doctor reading a 1-page patient summary card</b> before walking into the exam room instead of flipping through 500 raw lab printouts while the patient waits!",
            ) +
            rpCard(
              "what",
              "Why we added an Online Feature Store",
              "Computing a customer's 30-day average spend, usual country, account age, and merchant chargeback rate from raw history on every swipe would take seconds. A low-latency key-value <b>DB (Database)</b> (like DynamoDB or Cassandra) stores pre-computed feature vectors so the Risk Engine fetches 50+ signals in <b>~5–8 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>Training-serving skew:</b> if the offline pipeline computes a feature differently from the online store (or lags behind), <b>ML (Machine Learning)</b> accuracy drops silently — both paths must share one feature definition.",
            ),
        },
        {
          id: "ml",
          label: "6 · ML Scorer",
          title: "ML Scorer — Real-Time Gradient-Boosted Risk Model",
          html: true,
          view: {
            explains: "ml",
            show: ["risk", "velocity", "features", "ml"],
            flows: [
              { from: "risk", to: "velocity", kind: "lookup", count: 2, speed: 0.6 },
              { from: "risk", to: "features", kind: "lookup", count: 2, speed: 0.58 },
              { from: "risk", to: "ml", kind: "request", count: 3, speed: 0.5, label: "vector → 0.91" },
            ],
            captions: {
              ml: "XGBoost / LightGBM · ~20 ms",
            },
          },
          text:
            rpPill("Smart Layer · Multi-Signal Scoring", "ok") +
            rpFlow("Feature vector (50+ signals)", "ML risk probability 0.00–1.00 (~20 ms)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>weather forecaster combining wind, pressure, humidity, and radar together</b> to give an 88% storm chance — no single thermometer reading could predict it alone!",
            ) +
            rpCard(
              "what",
              "Why we use a dedicated ML (Machine Learning) Scorer",
              "Tree-based models (XGBoost / LightGBM) excel on tabular payment features and score a transaction in <b>~10–20 ms (milliseconds)</b> on CPU. They spot subtle nonlinear patterns — like a slightly elevated amount + brand-new device + risky merchant category — that bypass static rules.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Models suffer from <b>concept drift</b> as scammers adapt every week, need continuous retraining on fresh labels, and are harder to explain to regulators than simple rules (requiring reason codes like SHAP values).",
            ),
        },
        {
          id: "review",
          label: "7 · Review",
          title: "Kafka Queue & Human Review — Off-Path Investigation & Labels",
          html: true,
          view: {
            explains: "review",
            show: ["risk", "queue", "review"],
            flows: [
              { from: "risk", to: "queue", kind: "health", count: 2, speed: 0.42, label: "async event" },
              { from: "queue", to: "review", kind: "health", count: 2, speed: 0.36, label: "high-risk case" },
            ],
            captions: {
              queue: "off critical path",
              review: "labels → retrain ML",
            },
          },
          text:
            rpPill("Async Loop · Never Slow Checkout", "ok") +
            rpFlow("Risk Engine replies first → Kafka Queue", "Human Analysts confirm fraud → Retrain ML", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>sports referee reviewing slow-motion replay in the booth</b> after the whistle blows — the game stays fast, and tomorrow's training tape gets smarter!",
            ) +
            rpCard(
              "what",
              "Why Kafka Queue & Human Review sit off the critical path",
              "Every scored transaction is published asynchronously to <b>Kafka</b> so logging and case creation add <b>0 ms</b> to checkout. Flagged high-value cases land on an analyst dashboard; confirmed fraud decisions and bank chargebacks flow back into the 4 <b>TB (terabytes)</b> training archive to retrain the next <b>ML (Machine Learning)</b> model.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>Delayed labels:</b> a customer may not notice a stolen charge and file a bank chargeback for <b>30–60 days</b>, so the training pipeline must carefully handle unconfirmed recent transactions instead of blindly labeling them “safe.”",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Fraud Detection system diagram",
        subtitle: "Every component from card swipe to human review — why it exists and what trade-off it brings",
        chain: [
          "Card Swipes (15K/s)",
          "API Gateway + Risk Engine",
          "Rules + Redis Velocity",
          "Feature Store + ML Scorer",
          "Kafka Queue + Human Review",
        ],
        items: [
          {
            badge: "Entry",
            label: "API Gateway + Stateless Risk Engine",
            detail: "Terminates TLS, enforces rate limits, fans out downstream lookups in parallel, and guards the 50 ms p99 SLA.",
            tone: "info",
          },
          {
            badge: "Rules",
            label: "In-Memory Rules Engine (~5 ms)",
            detail: "Blocks known bad cards/IPs instantly and ships emergency fraud patches in 60 seconds without retraining.",
            tone: "warn",
          },
          {
            badge: "Signals",
            label: "12 GB Redis Velocity + Online Feature Store",
            detail: "Combines 1m/1h burst counts (~2 ms) with pre-aggregated 30-day user/device/merchant profiles (~6 ms).",
            tone: "ok",
          },
          {
            badge: "ML",
            label: "Real-Time ML Scorer (~20 ms)",
            detail: "Scores 50+ combined signals into a 0.00–1.00 risk probability to catch subtle multi-factor fraud.",
            tone: "ok",
          },
          {
            badge: "Loop",
            label: "Async Kafka Queue + Human Review",
            detail: "Keeps case queues and audit logs off the checkout critical path while feeding confirmed labels back to ML.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→7 to see why each fraud component exists, how it fits the 50 ms budget, and its real-world trade-off."],
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Build the pipeline stage by stage: from fast rules to safe ML rollouts",
      scene: {
        kind: "frd-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Fast Rules",
            html: true,
            text:
              rpPill("Stage 1 · Instant first line (~5 ms)", "warn") +
              rpFlow("Transaction → Blocklists & Hard Rules", "Obvious fraud blocked before ML runs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>spam filter throwing away emails from known scammer addresses</b> at the front gate so your inbox never even wastes time reading them!",
              ) +
              rpCard(
                "what",
                "Stage 1: Deterministic Rules Engine",
                "Start the request lifecycle with fast in-memory rules: stolen card hashes, banned device fingerprints, sanctioned countries, and impossible-travel checks. Rules run in <b>~2–5 ms (milliseconds)</b> and short-circuit obvious attacks immediately — saving compute on the downstream <b>ML (Machine Learning)</b> cluster.",
              ) +
              rpCard(
                "good",
                "Hot-reload advantage",
                "Rules live in a versioned config store pushed to all Risk Engine nodes in seconds, letting analysts stop a new attack wave without a full code deploy.",
              ),
          },
          {
            label: "2 · Redis Velocity",
            html: true,
            text:
              rpPill("Stage 2 · Burst & card-testing defense", "ok") +
              rpFlow("Sliding windows (1m / 5m / 1h) in Redis", "Spots 20 swipes/min in ~2 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>speed radar gun on a highway</b>: one car passing is normal, but the same license plate zooming past 15 times in 60 seconds triggers an instant alert!",
              ) +
              rpCard(
                "what",
                "Stage 2: Sliding-Window Velocity Counters",
                "As soon as a swipe arrives, the Risk Engine queries and updates <b>Redis</b> counters in <b>RAM (Random Access Memory)</b> for key entities: <code>swipes_per_card_5m</code>, <code>unique_cards_per_device_1h</code>, and <code>declines_per_ip_10m</code>. Every key uses a short <b>TTL (Time To Live)</b> so the ~12 <b>GB (gigabytes)</b> working set stays fresh and sub-2 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Why sliding windows beat fixed clock buckets",
                "A fixed 1-minute bucket resets at <code>:00</code>, letting a bot fire 4 swipes at <code>12:00:58</code> and 4 more at <code>12:01:02</code>; a rolling window catches all 8 swipes in 4 seconds.",
              ),
          },
          {
            label: "3 · Feature Store",
            html: true,
            text:
              rpPill("Stage 3 · Parallel profile enrichment", "info") +
              rpFlow("Parallel fetch: Redis + Feature Store", "50+ signals assembled in ~8 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>assistants grabbing the customer's recent receipts and their yearly profile folder at the same time</b> so the detective gets a complete dossier in one step!",
              ) +
              rpCard(
                "what",
                "Stage 3: Online Feature Store (Pre-Aggregated History)",
                "In parallel with Redis, the Risk Engine reads pre-computed behavioral features from a fast key-value <b>DB (Database)</b> (e.g., DynamoDB or Cassandra): customer's 30-day average spend, usual city, account age, and merchant dispute rate. Combining real-time velocity + historical profile creates the full feature vector in <b>~8 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out for training-serving skew",
                "Always compute offline training features and online serving features from the exact same shared feature definitions so the <b>ML (Machine Learning)</b> model sees identical math in production.",
              ),
          },
          {
            label: "4 · ML Scorer",
            html: true,
            text:
              rpPill("Stage 4 · Smart risk scoring (~20 ms)", "ok") +
              rpFlow("50+ features → Gradient-Boosted Trees", "Score 0.00–1.00 → Approve / Challenge / Decline", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>panel of 200 tiny specialist judges</b> each voting on one clue combination — together they produce a crisp 0-to-100 risk score in a fraction of a blink!",
              ) +
              rpCard(
                "what",
                "Stage 4: Real-Time ML (Machine Learning) Model Serving",
                "The Risk Engine sends the assembled feature vector to a stateless fleet of <b>ML (Machine Learning)</b> model servers running quantized gradient-boosted trees (XGBoost / LightGBM). Inference finishes in <b>~10–20 ms (milliseconds)</b>, returning a score plus top reason codes (e.g., <i>new device + 6× normal spend</i>) that map cleanly into Approve, Step-Up <b>SMS (Short Message Service)</b> Challenge, or Decline.",
              ) +
              rpCard(
                "good",
                "Graceful fallback if ML times out",
                "If the ML Scorer exceeds its 25 <b>ms (milliseconds)</b> timeout, the circuit breaker trips and falls back cleanly to the Rules Engine + Velocity signals so checkout never hangs.",
              ),
          },
          {
            label: "5 · Shadow & Canary",
            html: true,
            text:
              rpPill("Stage 5 · Safe rule & model deploys", "warn") +
              rpFlow("Shadow mode (0% block) → 5% Canary → 100%", "Catches bad rules before hurting shoppers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>new pilot flying in a flight simulator before taking real passengers</b> — you measure every decision on live traffic without risking a single real checkout!",
              ) +
              rpCard(
                "what",
                "Stage 5: Shadow Mode & Canary Rollouts",
                "A buggy rule or over-eager <b>ML (Machine Learning)</b> model can accidentally decline 10% of legitimate holiday shoppers in one minute. Always run new models and rules in <b>shadow mode</b> first: score live traffic in parallel, log what they <i>would</i> have blocked, verify false-positive rates, then ramp 1% → 5% → 25% → 100% with automatic rollback triggers.",
              ) +
              rpCard(
                "good",
                "Huge senior interview signal",
                "Explaining shadow scoring and champion/challenger rollouts shows you think about production blast radius, not just model accuracy.",
              ),
          },
          {
            label: "6 · Feedback Loop",
            html: true,
            text:
              rpPill("Stage 6 · Continuous learning off-path", "info") +
              rpFlow("Kafka → Human Review + Chargebacks", "Fresh labels → Retrain & redeploy ML", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sports team watching game film every Monday</b> to spot the opponent's new trick plays and update the playbook before next Sunday!",
              ) +
              rpCard(
                "what",
                "Stage 6: Async Kafka Queue, Human Review & Label Loop",
                "Every decision emits an event asynchronously to <b>Kafka</b> (0 ms added to checkout). High-risk and borderline cases flow to a <b>Human Review</b> analyst queue; confirmed fraud, customer-approved challenges, and 30-to-60-day bank chargebacks are joined back into the 4 <b>TB (terabytes)</b> offline warehouse to retrain models weekly (or daily during attacks).",
              ) +
              rpCard(
                "why",
                "Closing the loop beats concept drift",
                "Fraudsters constantly probe and adapt; without an automated label feedback loop, even the best <b>ML (Machine Learning)</b> model degrades within weeks.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Fraud Detection pipeline: fast path + async learning loop",
        subtitle: "How rules, velocity, features, ML scoring, shadow deploys, and feedback work together",
        chain: [
          "Fast Rules (~5 ms)",
          "Redis Velocity + Feature Store (~8 ms)",
          "ML Scorer (~20 ms)",
          "Shadow & Canary Gate",
          "Kafka → Review → Retrain",
        ],
        items: [
          {
            badge: "Sync",
            label: "Rules + Parallel Signal Fetch (~13 ms)",
            detail: "Short-circuits known bad entities in ~5 ms and fetches Redis velocity + Feature Store profiles in parallel (~8 ms).",
            tone: "ok",
          },
          {
            badge: "Score",
            label: "ML Scorer + 25 ms Circuit Breaker",
            detail: "Gradient-boosted trees score 50+ features in ~20 ms; falls back to rules if ML times out.",
            tone: "ok",
          },
          {
            badge: "Deploy",
            label: "Shadow Mode + Canary Rollout",
            detail: "Evaluates new rules and models on live traffic with zero customer impact before ramping to 100%.",
            tone: "warn",
          },
          {
            badge: "Async",
            label: "Kafka + Human Review + Chargeback Labels",
            detail: "Keeps logging off the checkout path and retrains models continuously to defeat concept drift.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to evolve from fast rules and Redis velocity to parallel feature stores, ML scoring, shadow rollouts, and the feedback loop."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four critical fraud-system trade-offs interviewers always probe",
      scene: {
        kind: "frd-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Rules vs ML",
            html: true,
            text:
              rpPill("Explainable speed vs subtle patterns", "info") +
              rpFlow("Rules: ~5 ms · 60s patch · rigid", "ML: ~20 ms · catches combos · needs labels", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Smoke detectors plus a trained firefighter</b>: the detector screams in one second on obvious smoke (rules), while the firefighter reads hidden heat patterns behind the walls (<b>ML (Machine Learning)</b>)!",
              ) +
              rpCard(
                "what",
                "Rules Engine vs ML (Machine Learning) Model",
                "• <b>Rules Engine:</b> ultra-fast (~5 <b>ms (milliseconds)</b>), 100% explainable, and deployable in 60 seconds during a brand-new scam — but brittle when stacked in the hundreds.<br/>• <b>ML (Machine Learning) Scorer:</b> combines 50+ subtle signals into a calibrated probability — but requires labeled data, monitoring for drift, and reason codes for compliance.",
              ) +
              rpCard(
                "good",
                "The winning answer",
                "Never pick just one: run <b>Rules first</b> for hard blocklists and emergency hotfixes, then <b>ML</b> for nuanced scoring.",
              ),
          },
          {
            label: "2/4 · False Blocks vs Missed Fraud",
            html: true,
            text:
              rpPill("Precision vs Recall · Business cost", "warn") +
              rpFlow("Threshold too low → Angry real buyers", "Threshold too high → Stolen money leaks", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Setting a <b>car alarm's sensitivity dial</b>: too sensitive and every passing breeze wakes the neighborhood (false blocks); too loose and a real thief drives away silently (missed fraud)!",
              ) +
              rpCard(
                "what",
                "Balancing False Positives vs False Negatives",
                "• <b>False Positive (False Block):</b> declining a legitimate shopper at dinner or checkout. Studies show false declines often cost <b>more lifetime revenue</b> than fraud itself because insulted shoppers switch cards forever.<br/>• <b>False Negative (Missed Fraud):</b> letting a thief through, causing direct chargeback losses and card-network fines.",
              ) +
              rpCard(
                "good",
                "How production systems beat the trade-off",
                "Use a <b>middle Step-Up Challenge band</b> (<b>SMS (Short Message Service)</b> / biometric check) and tune thresholds per merchant risk and dollar amount — stricter on $2,000 electronics, looser on $8 coffee.",
              ),
          },
          {
            label: "3/4 · Sync vs Async Checks",
            html: true,
            text:
              rpPill("Critical path vs background depth", "ok") +
              rpFlow("Sync (< 50 ms): Rules + Velocity + Fast ML", "Async (secs–mins): Graph rings + Human Review", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Checking a ticket at the movie door vs auditing the security cameras later</b>: the ticket check must take 2 seconds so the lobby moves, while deep fraud-ring detective work runs in the back office!",
              ) +
              rpCard(
                "what",
                "What belongs on the synchronous path vs asynchronous path",
                "• <b>Synchronous (< 50 ms):</b> only what is needed to authorize the swipe — Rules, Redis Velocity, pre-computed Feature Store, and fast tree-based <b>ML (Machine Learning)</b>.<br/>• <b>Asynchronous (via Kafka):</b> heavy multi-hop graph analysis (linking 50 accounts sharing one phone or address), deep neural nets, analyst review queues, and audit writes to the 4 <b>TB (terabytes)</b> <b>DB (Database)</b>.",
              ) +
              rpCard(
                "good",
                "Why async still catches fraud before money settles",
                "Physical goods do not ship for hours and bank payouts settle in 1–2 days — async graph alerts can freeze an account or cancel shipment before funds leave!",
              ),
          },
          {
            label: "4/4 · Fail-Open vs Fail-Closed",
            html: true,
            text:
              rpPill("Outage policy · When ML Scorer dies", "bad") +
              rpFlow("Fail-Closed = 100% checkout outage", "Tiered Fail-Open = Rules + Caps keep sales alive", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bridge toll scanner losing internet</b>: locking the gates creates a 10-mile traffic jam (fail-closed), so instead you wave small commuter cars through while checking giant cargo trucks manually!",
              ) +
              rpCard(
                "what",
                "What happens if the ML (Machine Learning) Scorer or Feature Store goes down?",
                "• <b>Fail-Closed (block everything):</b> stops 100% of fraud, but also destroys 100% of legitimate checkout revenue during an outage.<br/>• <b>Blind Fail-Open (approve everything):</b> keeps sales running, but scammers notice within minutes and drain accounts.<br/>• <b>Tiered Graceful Degradation (best practice):</b> fall back to the local <b>Rules Engine + Redis Velocity</b>, allow low-dollar trusted shoppers, and step-up challenge or decline high-dollar / new-device payments until ML recovers.",
              ) +
              rpCard(
                "why",
                "Why interviewers love tiered degradation",
                "It protects 95%+ of real checkout revenue while keeping worst-case fraud exposure tightly capped during an incident.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four high-leverage Fraud Detection trade-offs",
        subtitle: "Rules vs ML, Precision vs Recall, Sync vs Async, and Fail-Open vs Fail-Closed",
        chain: [
          "Rules + ML Hybrid",
          "3-Band Challenge Thresholds",
          "Sync (<50 ms) + Async Graph",
          "Tiered Fail-Open Fallback",
        ],
        items: [
          {
            badge: "Hybrid",
            label: "Rules Engine + ML Scorer Together",
            detail: "Rules deliver 60-second emergency blocks; ML catches subtle 50-signal combinations.",
            tone: "info",
          },
          {
            badge: "Balance",
            label: "Cut False Blocks with Step-Up Challenge",
            detail: "Middle SMS (Short Message Service) verification band protects good shoppers without letting thieves slip through.",
            tone: "warn",
          },
          {
            badge: "Latency",
            label: "Split Sync (< 50 ms) vs Async Graph Analysis",
            detail: "Keep heavy multi-hop fraud-ring detection and human review off the checkout critical path via Kafka.",
            tone: "ok",
          },
          {
            badge: "Outage",
            label: "Tiered Graceful Degradation over Blind Fail-Closed",
            detail: "If ML dies, fall back to Rules + Velocity + dollar caps so 95%+ of good sales continue safely.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare Rules vs ML, False Blocks vs Missed Fraud, Sync vs Async checks, and Fail-Open vs Fail-Closed one trade-off at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right fraud defense setup for 4 real-world payment workloads",
      scene: {
        kind: "frd-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Card-Not-Present Checkout",
            html: true,
            text:
              rpPill("Best fit: Fast Rules + Velocity + ML + SMS Step-Up", "ok") +
              rpFlow("Online cart swipe (< 50 ms)", "3-band score + 3-D Secure / SMS challenge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>online concierge who recognizes your regular phone and shipping address</b> — returning regulars check out in one tap, while a brand-new laptop ordering gift cards gets a quick text check!",
              ) +
              rpCard(
                "what",
                "Why Card-Not-Present e-commerce prioritizes low friction",
                "Online shoppers abandon carts if checkout slows down or falsely declines their card. Run fast <b>Redis</b> velocity checks (stopping card-testing bots) + device/shipping features + <b>ML (Machine Learning)</b> scoring under <b>50 ms (milliseconds)</b>, and route borderline scores (<code>0.50–0.84</code>) to a quick <b>SMS (Short Message Service)</b> / 3-D Secure challenge instead of a hard decline.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Hard-blocking every cross-border or first-time purchase kills conversion — let step-up authentication verify real travelers.",
              ),
          },
          {
            label: "Instant Bank Transfer",
            html: true,
            text:
              rpPill("Best fit: Strict Sync ML + Behavioral Biometrics", "bad") +
              rpFlow("Irreversible P2P / instant transfer", "Stricter threshold + Mandatory biometric/OTP", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Handing over physical cash on the street</b> — once it leaves your hand you cannot call it back, so you double-check who you are paying before opening your wallet!",
              ) +
              rpCard(
                "what",
                "Why instant bank transfers demand tighter synchronous checks",
                "Unlike credit cards, instant account-to-account transfers settle in seconds and are nearly impossible to reverse. Raise sensitivity on new-payee transfers, account-takeover signals (new device + recent password reset + unusual IP), and require mandatory biometric or <b>OTP (One-Time Password)</b> step-up before funds leave.",
              ) +
              rpCard(
                "good",
                "When to add cooling-off friction",
                "For first-time large transfers to a brand-new recipient, a 30-second warning prompt or short hold stops social-engineering scams dramatically.",
              ),
          },
          {
            label: "New Account Promo Abuse",
            html: true,
            text:
              rpPill("Best fit: Device Fingerprinting + Async Graph Rings", "warn") +
              rpFlow("100 fake signups claiming $20 coupon", "Link shared device / IP / card hash → Block ring", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spotting <b>the same person putting on five different hats to grab free samples</b> — their name changes every time, yet their shoes and phone stay the same!",
              ) +
              rpCard(
                "what",
                "Why promo abuse needs entity-linking & graph checks",
                "Brand-new accounts have zero purchase history, so classic spending-profile features are empty! Defend with <b>Redis</b> velocity on device fingerprints, phone prefixes, and <b>IP (Internet Protocol)</b> subnets at signup, plus an <b>async graph job</b> off <b>Kafka</b> that links clusters of accounts sharing the same funding card or delivery address and revokes abusive promos.",
              ) +
              rpCard(
                "good",
                "Bonus payoff",
                "Catching linked promo-abuse rings early also stops those same bot farms before they escalate to stolen credit cards.",
              ),
          },
          {
            label: "High-Value Wire Transfer",
            html: true,
            text:
              rpPill("Best fit: Tiered Hold + Mandatory Human Review", "info") +
              rpFlow("$50,000+ wire → Auto-hold + Analyst Queue", "Fail-closed on outage · Zero irreversible loss", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank vault requiring two keys and a manager's signature</b> — nobody expects a $50,000 transfer to clear in 50 milliseconds, so taking 5 minutes to verify saves millions!",
              ) +
              rpCard(
                "what",
                "Why high-value wires flip the latency & fail-open rules",
                "A single fraudulent $50,000 wire hurts far more than a 5-minute verification delay. Route anomalous high-value wires through synchronous rules + <b>ML (Machine Learning)</b>, then automatically place a temporary hold and dispatch to the <b>Human Review</b> desk for callback verification — and configure <b>fail-closed</b> (hold for review) if the Risk Engine is degraded.",
              ) +
              rpCard(
                "why",
                "Key design takeaway",
                "Fraud policy is never one-size-fits-all: latency tolerance and fail-open vs fail-closed depend directly on dollar size and reversibility.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how thresholds, step-up challenges, graph rings, and human review adapt to payment risk."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "frd-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("15K peak QPS · < 50 ms p99 · 12 GB Redis · 4 TB history", "Rules + Parallel Signals + ML + Async Review", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining an airport security checkpoint in four beats</b>: quick no-fly list (rules), recent scans + passport summary in parallel (Redis + Feature Store), smart detector (<b>ML (Machine Learning)</b>), and a side inspection room (Kafka + Human Review)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A real-time fraud detection system scores up to 15,000 peak <b>QPS (Queries Per Second)</b> under a <b>50 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>. Every swipe enters through an <b>API (Application Programming Interface)</b> Gateway into a stateless Risk Engine. First, an in-memory Rules Engine blocks obvious stolen cards and hot-patched scams in ~5 ms. Next, we fetch sliding-window velocity counters from ~12 <b>GB (gigabytes)</b> of <b>Redis</b> <b>RAM (Random Access Memory)</b> and 50+ pre-computed user/device profiles from an Online Feature Store in parallel (~8 ms). A fast gradient-boosted <b>ML (Machine Learning)</b> Scorer outputs a 0-to-1 risk score in ~20 ms, mapping to Approve, <b>SMS (Short Message Service)</b> Step-Up Challenge, or Decline. Everything logs asynchronously to <b>Kafka</b> for Human Review, graph ring checks, and weekly retraining on our 4 <b>TB (terabytes)</b> history archive.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "It connects every component directly to latency budgets, false-decline cost, and continuous learning in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Under 50 ms",
            html: true,
            text:
              rpPill("Follow-up 1 · Latency engineering", "ok") +
              rpFlow("5 ms rules + 8 ms parallel reads + 20 ms ML", "Zero raw DB scans · Zero sync logging", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pre-chopping vegetables before dinner service and cooking sides in parallel</b> — you never wait until a guest orders to go harvest carrots from the farm!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To stay under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, I enforce four rules: first, pre-compute 30-day profiles offline into an Online Feature Store instead of running live SQL aggregations; second, keep sliding-window velocity counters in <b>Redis</b> <b>RAM (Random Access Memory)</b> (~2 ms); third, fan out Redis and Feature Store calls in parallel (~8 ms total instead of sequential); and fourth, serve compact tree-based <b>ML (Machine Learning)</b> models (~20 ms) while pushing all logging, graph analysis, and analyst queues asynchronously onto <b>Kafka</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Querying a raw transactions <b>DB (Database)</b> with <code>SELECT COUNT(*) WHERE created_at &gt; NOW() - 1h</code> on every checkout — that blows past 50 ms immediately under 15K peak QPS.",
              ),
          },
          {
            label: "Q2 · False Blocks",
            html: true,
            text:
              rpPill("Follow-up 2 · Precision vs Recall", "warn") +
              rpFlow("Middle Challenge band (0.50–0.84) + Shadow deploys", "Slashes false declines on real shoppers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Asking a traveler for a quick text code instead of tearing up their boarding pass</b> — real customers breeze through in 5 seconds, while thieves without the phone are stopped cold!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“False declines often hurt more than fraud itself because frustrated shoppers switch cards. I cut false blocks in three ways: first, introduce a middle <b>Challenge</b> risk band (e.g., <code>0.50–0.84</code>) that triggers an <b>SMS (Short Message Service)</b> or biometric check instead of a hard decline; second, tune thresholds by dollar amount and merchant risk rather than one global cutoff; and third, test every new rule and <b>ML (Machine Learning)</b> model in <b>shadow mode</b> on live traffic before enabling blocks.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Proves you understand business trade-offs — maximizing fraud caught at the cost of blocking 5% of real buyers is a failed system.",
              ),
          },
          {
            label: "Q3 · New Scam",
            html: true,
            text:
              rpPill("Follow-up 3 · Zero-day attack response", "info") +
              rpFlow("Minute 1: Hot-reload Rule · Day 1: Human labels", "Week 1: Retrain & shadow-deploy ML model", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Putting a temporary patch on a leaky pipe in 60 seconds</b> so the basement stops flooding right now, then replacing the whole pipe cleanly the next morning!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A brand-new scam pattern will not exist in last month's training data, so <b>ML (Machine Learning)</b> alone will lag. That is why we pair ML with a hot-reloadable <b>Rules Engine</b>: analysts spot the spike on live dashboards, test a targeted rule in shadow mode for a few minutes, and push it to all Risk Engine nodes in under 60 seconds to stop the bleeding. Meanwhile, confirmed cases stream through <b>Kafka</b> and <b>Human Review</b> into our training set so the next ML retrain absorbs the pattern automatically.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning delayed chargeback labels (30–60 days) and using analyst-confirmed labels for fast retraining shows deep real-world ML ops maturity.",
              ),
          },
          {
            label: "Q4 · Scorer Down",
            html: true,
            text:
              rpPill("Follow-up 4 · Resilience & degraded mode", "bad") +
              rpFlow("ML timeout (25 ms) → Circuit breaker opens", "Tiered fallback: Rules + Velocity + Dollar caps", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Switching to backup manual checklists when the airport computer blinks</b> — regular passengers keep moving safely while high-risk bags get extra hand inspection!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If the <b>ML (Machine Learning)</b> Scorer crashes or slows past its 25 <b>ms (milliseconds)</b> timeout, a circuit breaker trips immediately so checkout never hangs. Instead of blindly failing closed (total outage) or blindly failing open (open season for thieves), we use <b>tiered graceful degradation</b>: fall back to our local <b>Rules Engine + Redis Velocity</b>, auto-approve low-dollar trusted customers, and step-up challenge or hold high-dollar and new-device payments until the multi-zone ML fleet recovers.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “we just fail closed and reject all payments until ML restarts” — turning a 10-minute ML hiccup into a 100% checkout outage.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Fraud Detection pitch and all 4 interview follow-up questions on sub-50 ms latency, false blocks, new scams, and ML outages."],
      learned: 5,
    }),
  ],
};
