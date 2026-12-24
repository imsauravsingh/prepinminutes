import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Payment Gateway & Double-Entry Ledger (Stripe / PayPal) — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke scene moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Click Pay, Double-Check Safe, Balanced Receipt (zero jargon!)
 *   2 Core Design         · Safe Charge (Idempotency) vs Double-Entry Ledger (Audit)
 *   3 Scope & Sizing      · Scope & SLA, Payment QPS, Peak Holiday Burst, Ledger Storage (TB), Idempotency Store (GB), Reconciliation Math
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · PCI Tokenize, Idempotency Key, Call PSP & Bank, Double-Entry Commit, Outbox & Webhooks, Nightly Reconcile
 *   6 Trade-offs & Scale  · Sync vs Async Pay, SQL vs NoSQL Ledger, Single vs Multi-PSP, Ledger Sharding
 *   7 Scenarios           · E-Commerce Checkout, Marketplace Split Payout, SaaS Recurring Billing, Global Multi-Currency
 *   8 Interview           · Full flow, Q1 · Double Charge, Q2 · Crash Mid-Pay, Q3 · Money Doesn't Match, Q4 · Bank Timeout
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

export const paymentGatewayLedgerLesson: Lesson = {
  slug: "payment-gateway-ledger",
  title: "Design a Payment Gateway & Ledger (Stripe / PayPal)",
  subtitle:
    "Design a fault-tolerant payment gateway and double-entry ledger: stop double charges with idempotency keys, protect card numbers with PCI (Payment Card Industry) DSS (Data Security Standard) tokenization, record every cent in an ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) ledger, and verify every bank settlement nightly.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "buyer", label: "Buyer", caption: "2K pay/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + limits", shape: "hex", color: "lb", icon: "route", u: 4.5, v: 4, size: 0.92 },
    { id: "api", label: "Payment\nAPI", sub: "token + pay", shape: "hex", color: "server", icon: "server", u: 9.5, v: 4, size: 0.96 },
    { id: "idem", label: "Idempotency\nStore", sub: "24h key lock", shape: "hex", color: "cache", icon: "key", u: 9.5, v: -2.5, size: 0.9 },
    { id: "psp", label: "PSP\nAdapter", sub: "Stripe / Adyen", shape: "hex", color: "dns", icon: "globe", u: 15, v: -2.5, size: 0.9 },
    { id: "bank", label: "Card\nBank", sub: "Visa / Issuer", shape: "hex", color: "cdn", icon: "cloud", u: 20.5, v: -2.5, size: 0.88 },
    { id: "ledger", label: "Ledger DB\n(SQL)", sub: "double-entry", shape: "cyl", color: "db", icon: "db", u: 15, v: 4, size: 0.84 },
    { id: "queue", label: "Event\nQueue", sub: "outbox + async", shape: "hex", color: "cdn", icon: "layers", u: 15, v: 10.5, size: 0.88 },
    { id: "recon", label: "Reconcile\nJob", sub: "nightly audit", shape: "hex", color: "dns", icon: "rotate", u: 20.5, v: 10.5, size: 0.88 },
  ],
  links: [
    { a: "buyer", b: "lb" },
    { a: "lb", b: "api" },
    { a: "api", b: "idem" },
    { a: "api", b: "psp", via: [[12.2, 4], [12.2, -2.5]] },
    { a: "psp", b: "bank" },
    { a: "api", b: "ledger" },
    { a: "ledger", b: "queue", dash: true },
    { a: "queue", b: "recon", dash: true },
    { a: "bank", b: "recon", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Guarantee zero double charges across flaky mobile networks and frantic retries using 24-hour TTL (Time To Live) idempotency keys",
    "Keep raw card numbers off your servers with PCI (Payment Card Industry) DSS (Data Security Standard) tokenization before calling any PSP (Payment Service Provider)",
    "Track every single cent with an append-only double-entry ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) ledger where debits always equal credits",
    "Survive crashes mid-payment and bank timeouts using a strict state machine, transactional outbox queue, and multi-PSP failover",
    "Catch missing cents or ghost charges every night with automated reconciliation against bank settlement files — and ace senior interview follow-ups",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a payment gateway does for everyday shoppers",
      scene: {
        kind: "pay-intro",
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
              rpFlow("Tap Pay twice on slow Wi-Fi", "Card charged $50 × 2 = $100!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Swiping your card at a noisy coffee shop when the receipt printer jams — the cashier asks you to swipe again, and later you discover <b>both charges went through</b>!",
              ) +
              rpCard(
                "what",
                "Why online payments are scary when networks glitch",
                "A shopper buys a $50 jacket on shaky subway Wi-Fi. The spinner freezes, so they tap <b>Pay $50</b> a second time. Without a smart payment system, the store charges their card twice or loses track of whether the money actually arrived. Press <b>Next</b> to see how the gateway fixes this!",
              ),
          },
          {
            label: "2 · Click Pay",
            html: true,
            text:
              rpPill("User action · Sealed checkout", "info") +
              rpFlow("Tap Pay $50 once", "Order stamped with unique Ticket #4812", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting cash inside a <b>numbered, tamper-proof envelope</b> before handing it to the bank courier — your secret card digits stay sealed, and the envelope carries one unique order number!",
              ) +
              rpCard(
                "what",
                "What happens the moment you tap Pay",
                "The checkout screen locks your card digits into a safe one-time token and stamps the order with a unique receipt number (like <code>ord_4812</code>). Even if your phone loses signal right now, the system knows <b>which exact purchase</b> you meant.",
              ),
          },
          {
            label: "3 · Double-Check Safe",
            html: true,
            text:
              rpPill("Issue resolved · Zero double charge", "ok") +
              rpFlow("Second frantic tap arrives", "Same Ticket #4812 → Replay first result!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A careful cashier checking the <b>stamped ticket number</b> before ringing up the register — “Wait, I already charged ticket #4812! Here is your exact same receipt, no second charge!”",
              ) +
              rpCard(
                "what",
                "How the double-charge problem is solved",
                "When the retry arrives with the exact same order stamp, the payment gateway recognizes it immediately. Instead of asking the bank for another $50, it safely hands back the <b>original confirmation</b>. Your card is charged <b>exactly once</b>.",
              ),
          },
          {
            label: "4 · Balanced Receipt",
            html: true,
            text:
              rpPill("End payoff · Every cent accounted for", "warn") +
              rpFlow("Buyer −$50 · Store +$48.50 · Fee +$1.50", "Sum = $0.00 · Instant clean receipt", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>old-school accountant's balance book</b> where every dollar leaving one pocket must land in another pocket — nothing ever vanishes into thin air!",
              ) +
              rpCard(
                "what",
                "What you and the store see at the end",
                "You get an instant green receipt for <b>$50.00</b>, the store sees <b>+$48.50</b>, and the platform fee records <b>+$1.50</b>. Services you use every day — <b>Stripe, PayPal, Apple Pay, and Razorpay</b> — run this exact safety engine behind every checkout button.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how a payment gateway stops double charges and keeps every cent balanced before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two pillars every payment system must guarantee: Safe Charge & Double-Entry Ledger",
      scene: {
        kind: "pay-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Safe Charge (Idempotency)",
            html: true,
            text:
              rpPill("Pillar 1 · Exactly-once charging", "info") +
              rpFlow("POST /payments + Idempotency-Key", "First call charges · Retries return saved result", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>elevator floor button</b>: pressing Floor 5 once lights it up, and mashing Floor 5 ten more times still takes you to Floor 5 <b>only once</b> — never five times!",
              ) +
              rpCard(
                "what",
                "What Safe Charge (Idempotency) does",
                "When a checkout app calls our <b>API (Application Programming Interface)</b> via <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST /payments</code>, it attaches a unique <code>Idempotency-Key</code> (a <b>UUID (Universally Unique Identifier)</b> per checkout attempt). Our server saves that key with a 24-hour <b>TTL (Time To Live)</b> before calling the <b>PSP (Payment Service Provider)</b> like Stripe or Adyen. Any network retry with the same key gets the exact saved <b>JSON (JavaScript Object Notation)</b> response instead of charging the card again.",
              ) +
              rpCard(
                "good",
                "Why it is non-negotiable in payments",
                "Networks drop responses all the time. Idempotency makes retries <b>100% safe</b> from the buyer's browser all the way to the external <b>PSP (Payment Service Provider)</b>.",
              ),
          },
          {
            label: "2 · Double-Entry Ledger (Audit)",
            html: true,
            text:
              rpPill("Pillar 2 · Append-only money truth", "warn") +
              rpFlow("Debit Buyer −$50 | Credit Seller +$48.50 + Fee +$1.50", "Sum = $0.00 · Never UPDATE rows", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing bank records in <b>permanent ink instead of pencil</b>: you never erase an old number — if you issue a refund, you write a brand-new opposite line so auditors can trace every single penny!",
              ) +
              rpCard(
                "what",
                "What a Double-Entry Ledger does",
                "Never store money as a single editable <code>balance = balance - 50</code> column! Instead, every payment inserts <b>immutable journal rows</b> into an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>: one <b>Debit</b> row leaving the buyer's account and matching <b>Credit</b> rows entering the merchant and fee accounts so the transaction sums to exactly zero.",
              ) +
              rpCard(
                "why",
                "Why every financial auditor demands this",
                "Because rows are <b>append-only</b>, you can reconstruct any merchant's balance at any millisecond in history, prove zero money leaked, and trace refunds or chargebacks with complete clarity.",
              ),
          },
        ],
      },
      text: ["Compare Safe Charge (Idempotency) and Double-Entry Ledger (Audit) — the two pillars that make real money systems trustworthy."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size traffic, storage, and memory before drawing a single box",
      scene: {
        kind: "pay-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope & SLA",
            html: true,
            text:
              rpPill("Clarify first · Money correctness > speed", "info") +
              rpFlow("In scope: Pay-in, Ledger, Refund, Reconcile", "SLA: 99.99% uptime · < 500 ms API", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>which vault rooms you are building</b> before pouring concrete — a bank needs bulletproof doors for cash transfers first, not a flashy lobby coffee bar!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> card pay-in via a <b>PSP (Payment Service Provider)</b>, idempotent retries, append-only double-entry ledger, refunds, and nightly bank reconciliation.<br/><b>Out of scope for MVP:</b> crypto wallets, tax filing, and machine-learning fraud models.<br/><b>Non-functional SLA (Service Level Agreement):</b> <b>99.99%</b> availability, zero double charges, strong consistency on ledger writes, and internal gateway overhead under <b>500 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> (excluding bank network time).",
              ) +
              rpCard(
                "why",
                "Why payments are different from social apps",
                "A dropped tweet is annoying; a dropped or duplicated $500 charge is a legal and trust crisis. Correctness and auditability always outrank raw speed.",
              ),
          },
          {
            label: "2 · Payment QPS",
            html: true,
            text:
              rpPill("Steady traffic · Modest QPS, huge value", "info") +
              rpFlow("10M payments/day ÷ 86,400 s", "≈ 115 avg QPS · ~2,000 peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>armored cash truck route</b>: far fewer trucks than pizza scooters on the road, yet every single truck carries high-value cargo that cannot be lost!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "Suppose our platform processes <b>10 million payments per day</b>.<br/>• <b>Average rate:</b> <code>10,000,000 ÷ 86,400 s ≈ 115 QPS (Queries Per Second)</code>.<br/>• <b>Daily busy hours (3×):</b> ~350 <b>QPS (Queries Per Second)</b>.<br/>• <b>Ledger writes (2–3 rows per payment):</b> ~350 average row inserts/s, climbing to <b>~6,000 row inserts/s</b> at holiday peak.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Unlike a 100K-read social feed, payment <b>QPS (Queries Per Second)</b> is modest enough for a strongly consistent <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> — so we never need to sacrifice strict money safety for eventual consistency!",
              ),
          },
          {
            label: "3 · Peak Holiday Burst",
            html: true,
            text:
              rpPill("Black Friday / flash sale · 15–20× spike", "warn") +
              rpFlow("115 avg QPS × ~17× burst", "~2,000 peak QPS · PSP rate-limit risk", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium exit gate at the final whistle</b>: quiet for two hours, then 20× as many people push through the exact same turnstiles in five minutes!",
              ) +
              rpCard(
                "what",
                "Planning for Black Friday and concert drops",
                "In an illustrative holiday surge, checkout traffic jumps from 115 <b>QPS (Queries Per Second)</b> to <b>~2,000 peak QPS</b>. External banks and <b>PSP (Payment Service Provider)</b> endpoints often take <b>300–1,500 ms (milliseconds)</b> to authorize a card — meaning 2,000 requests/s × 1 s hold <b>~2,000 concurrent open connections</b> waiting on banks!",
              ) +
              rpCard(
                "bad",
                "What breaks if you hold DB locks during bank calls",
                "Never hold a <b>DB (Database)</b> row lock while waiting 1,000 <b>ms (milliseconds)</b> for an external bank <b>HTTP (Hypertext Transfer Protocol)</b> response — your connection pool will freeze in seconds. Write <code>PENDING</code> first, call the bank outside the DB transaction, then commit <code>SUCCEEDED</code>.",
              ),
          },
          {
            label: "4 · Ledger Storage (TB)",
            html: true,
            text:
              rpPill("7-year legal retention · Append-only", "info") +
              rpFlow("10M pay/day × 3 rows × 200 B × 7 yrs", "~15 TB raw · ~45 TB with 3× replicas", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>tax filing room that legally cannot shred a single receipt for 7 years</b> — every year's folders stack neatly into cold archive cabinets while this month's folders stay on your desk!",
              ) +
              rpCard(
                "what",
                "Sizing 7 years of immutable ledger rows",
                "• <b>Rows per payment:</b> 3 ledger lines (Buyer debit, Merchant credit, Platform fee credit) × ~200 bytes = <b>600 bytes/payment</b>.<br/>• <b>Daily growth:</b> 10M payments × 600 bytes ≈ <b>6 GB (gigabytes) per day</b> (~2.2 <b>TB (terabytes)</b> per year).<br/>• <b>7-year compliance:</b> ~<b>15 TB (terabytes)</b> raw, or <b>~45 TB (terabytes)</b> with 3× replication + indexes.",
              ) +
              rpCard(
                "good",
                "How to keep queries fast at 45 TB",
                "Partition ledger tables by month and shard by <code>merchant_id</code> (or <code>account_id</code>) once a single primary nears 2–4 <b>TB (terabytes)</b>, moving older years to warm read-only archives.",
              ),
          },
          {
            label: "5 · Idempotency Store (GB)",
            html: true,
            text:
              rpPill("24-hour key window · Tiny RAM footprint", "ok") +
              rpFlow("10M keys/day × 500 B", "≈ 5 GB/day in Redis / SQL · 24h TTL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coat-check clipboard that only keeps today's claim stubs</b> — once 24 hours pass, old stubs expire automatically so the desk never overflows!",
              ) +
              rpCard(
                "what",
                "Sizing the Idempotency Key table",
                "Each checkout attempt stores <code>idempotency_key</code> + status + cached <b>JSON (JavaScript Object Notation)</b> receipt (~500 bytes).<br/>• <b>Daily memory:</b> 10M attempts × 500 bytes ≈ <b>5 GB (gigabytes)</b>.<br/>• <b>24-hour TTL (Time To Live):</b> holding a full 24–48 hour retry window takes only <b>5–10 GB (gigabytes)</b> — tiny enough to sit cleanly in fast <b>RAM (Random Access Memory)</b> or a hot indexed <b>SQL (Structured Query Language)</b> table!",
              ) +
              rpCard(
                "why",
                "Why 24 hours is the industry standard",
                "Stripe and Adyen default to a <b>24-hour TTL (Time To Live)</b>: long enough for mobile retries and background job replays, short enough to keep lookups under <b>5 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "6 · Reconciliation Math",
            html: true,
            text:
              rpPill("Nightly bank audit · Zero missing cents", "ok") +
              rpFlow("10M internal ledger rows vs 10M bank CSV rows", "Match in ~5 mins · Flag any $0.01 mismatch", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant manager counting the cash register drawer at closing time</b> and comparing every dollar against the printed kitchen tickets — if even $1 is missing, an alarm goes off before morning!",
              ) +
              rpCard(
                "what",
                "How nightly reconciliation proves accuracy",
                "Once a day, each <b>PSP (Payment Service Provider)</b> drops a settlement file (a ~1–2 <b>GB (gigabytes)</b> <b>CSV (Comma-Separated Values)</b> list of every settled charge). Our batch job joins 10M internal ledger entries against 10M bank lines by <code>psp_tx_id</code> in ~5 minutes, verifying <code>sum(internal) == sum(bank)</code> down to the last cent.",
              ) +
              rpCard(
                "good",
                "Why interviewers love hearing this",
                "Distributed systems can still crash between a bank charge and your <b>DB (Database)</b> commit. Nightly reconciliation is the final safety net that catches and heals every rare discrepancy.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From payment sizing to bulletproof ledger & reconciliation math",
        subtitle: "How modest QPS, 7-year TB storage, 5 GB idempotency keys, and nightly audits shape the design",
        chain: [
          "10M Pay/day (115 avg · 2K peak QPS)",
          "5 GB Idempotency (24h TTL)",
          "ACID SQL Ledger (~15 TB / 7 yrs)",
          "External PSP Call (300–1500 ms)",
          "Nightly Reconcile (Zero Drift)",
        ],
        items: [
          {
            badge: "QPS",
            label: "115 avg vs 2,000 peak QPS (Queries Per Second)",
            detail: "Low enough for strongly consistent ACID SQL, but bank latency (1 s) means never hold DB locks during PSP calls.",
            tone: "warn",
          },
          {
            badge: "Keys",
            label: "5 GB (gigabytes) Idempotency Store (24h TTL)",
            detail: "10M daily keys × 500 bytes fits easily in fast indexed storage to block every duplicate charge.",
            tone: "ok",
          },
          {
            badge: "Ledger",
            label: "15 TB (terabytes) raw / 45 TB replicated over 7 years",
            detail: "3 immutable double-entry rows per payment keep full audit history with monthly partitioning.",
            tone: "info",
          },
          {
            badge: "Audit",
            label: "Nightly 10M-row bank reconciliation",
            detail: "Compares internal ledger totals against bank settlement files every night to catch any $0.01 mismatch.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size payment QPS, peak bursts, 7-year ledger TB, 5 GB idempotency memory, and nightly reconciliation."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every payment component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["buyer", "lb", "api", "idem", "psp", "bank", "ledger", "queue", "recon"],
      flows: [
        { from: "buyer", to: "lb", kind: "request", count: 2, speed: 0.5, label: "POST /pay" },
        { from: "lb", to: "api", kind: "request", count: 2, speed: 0.5 },
        { from: "api", to: "idem", kind: "lookup", count: 2, speed: 0.55, label: "key lock" },
        { from: "api", to: "psp", kind: "request", count: 2, speed: 0.45, label: "charge" },
        { from: "psp", to: "bank", kind: "request", count: 2, speed: 0.42, label: "auth" },
        { from: "api", to: "ledger", kind: "request", count: 2, speed: 0.48, label: "debit+credit" },
        { from: "ledger", to: "queue", kind: "health", count: 1, speed: 0.35, label: "outbox" },
        { from: "queue", to: "recon", kind: "health", count: 1, speed: 0.32, label: "audit" },
        { from: "bank", to: "recon", kind: "lookup", count: 1, speed: 0.3, label: "CSV" },
      ],
      explains: "recon",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Payment Gateway & Ledger Architecture — End to End",
          html: true,
          view: {
            explains: "recon",
            show: ["buyer", "lb", "api", "idem", "psp", "bank", "ledger", "queue", "recon"],
            flows: [
              { from: "buyer", to: "lb", kind: "request", count: 2, speed: 0.5, label: "POST /pay" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.5 },
              { from: "api", to: "idem", kind: "lookup", count: 2, speed: 0.55, label: "key lock" },
              { from: "api", to: "psp", kind: "request", count: 2, speed: 0.45, label: "charge" },
              { from: "psp", to: "bank", kind: "request", count: 2, speed: 0.42, label: "auth" },
              { from: "api", to: "ledger", kind: "request", count: 2, speed: 0.48, label: "debit+credit" },
              { from: "ledger", to: "queue", kind: "health", count: 1, speed: 0.35, label: "outbox" },
              { from: "queue", to: "recon", kind: "health", count: 1, speed: 0.32, label: "audit" },
              { from: "bank", to: "recon", kind: "lookup", count: 1, speed: 0.3, label: "CSV" },
            ],
            captions: {
              recon: "nightly bank match",
            },
          },
          text:
            rpPill("Live Blueprint · Zero double charge · Zero drift", "info") +
            rpFlow("Buyer → LB → Pay API", "Idempotency + PSP/Bank + ACID Ledger + Reconcile", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>high-security bank branch</b>: the front gate (<b>Load Balancer</b>) checks badges, the teller (<b>Payment API</b>) checks the duplicate stamp book (<b>Idempotency Store</b>), calls the card network (<b>PSP &amp; Bank</b>), writes permanent ink lines in the vault book (<b>Ledger DB</b>), drops receipts in the mail chute (<b>Event Queue</b>), and the night auditor (<b>Reconcile Job</b>) balances every penny!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "api",
          label: "2 · Pay API",
          title: "Load Balancer & Payment API — Safe Entry & State Machine",
          html: true,
          view: {
            explains: "api",
            show: ["buyer", "lb", "api"],
            flows: [
              { from: "buyer", to: "lb", kind: "request", count: 2, speed: 0.52, label: "HTTPS + token" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.52, label: "POST /payments" },
            ],
            captions: {
              lb: "TLS + rate limit",
              api: "stateless · PCI token",
            },
          },
          text:
            rpPill("Entry Layer · Orchestrate & Protect", "info") +
            rpFlow("Buyer (card token) → LB → Payment API", "Strict state: INIT → PENDING → SUCCEEDED", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>trained bank teller behind bulletproof glass</b> who only accepts sealed card tokens, checks your form for mistakes, and moves your slip strictly one step forward at a time!",
            ) +
            rpCard(
              "what",
              "Why we added Load Balancer & Payment API (Application Programming Interface)",
              "• <b>Load Balancer</b> terminates <b>TLS (Transport Layer Security)</b>, blocks bot card-testing floods with rate limits, and removes any <b>SPOF (Single Point of Failure)</b>.<br/>• <b>Payment API</b> receives only a safe <b>PCI (Payment Card Industry)</b> <b>DSS (Data Security Standard)</b> token (never raw 16-digit card numbers), validates the amount in integer cents (<code>5000</code>, never floating point!), and drives the payment state machine.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "If the Payment API accepts raw card numbers, your entire backend falls under strict <b>PCI DSS (Payment Card Industry Data Security Standard)</b> audits. And if it uses floating-point dollars (<code>0.1 + 0.2 = 0.30000000000000004</code>), cents drift across millions of orders!",
            ),
        },
        {
          id: "idem",
          label: "3 · Idempotency",
          title: "Idempotency Store — Stop Duplicate Charges on Retries",
          html: true,
          view: {
            explains: "idem",
            show: ["buyer", "api", "idem"],
            flows: [
              { from: "buyer", to: "api", kind: "request", count: 2, speed: 0.5, label: "key: ord_4812" },
              { from: "api", to: "idem", kind: "lookup", count: 2, speed: 0.58, label: "atomic lock" },
            ],
            captions: {
              idem: "24h TTL · ~5 GB",
            },
          },
          text:
            rpPill("Safety Lock · Exactly-Once Charge", "ok") +
            rpFlow("INSERT key (UNIQUE)", "New → proceed · Duplicate → return saved JSON", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bouncer holding a guest list with a highlighter</b>: the first time Ticket #4812 walks in, they mark it IN PROGRESS; if a twin copy runs up two seconds later, they say “Already handled!” and hand back the same stamp.",
            ) +
            rpCard(
              "what",
              "Why we added an Idempotency Store",
              "Before calling any external bank, the Payment API atomically claims the client's <code>Idempotency-Key</code> (a unique key with a 24-hour <b>TTL (Time To Live)</b>). If two identical clicks arrive in the same millisecond, the second sees <code>IN_PROGRESS</code> and waits or gets HTTP 409; once complete, retries instantly get the cached <b>JSON (JavaScript Object Notation)</b> receipt.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds one extra fast lookup (~2–5 <b>ms (milliseconds)</b>) on every payment, and requires clients to generate a <b>new</b> key if they intentionally change the cart amount (we hash the request body to catch mismatched key reuse!).",
            ),
        },
        {
          id: "psp",
          label: "4 · PSP",
          title: "PSP Adapter & Card Bank — Talking to External Money Rails",
          html: true,
          view: {
            explains: "psp",
            show: ["api", "psp", "bank"],
            flows: [
              { from: "api", to: "psp", kind: "request", count: 2, speed: 0.48, label: "token + key" },
              { from: "psp", to: "bank", kind: "request", count: 2, speed: 0.42, label: "300–1500 ms" },
            ],
            captions: {
              psp: "multi-PSP router",
              bank: "Visa / Mastercard",
            },
          },
          text:
            rpPill("External Rails · Slow & Unreliable", "warn") +
            rpFlow("PSP Adapter → Stripe / Adyen → Issuing Bank", "Forward same Idempotency-Key + timeout", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>universal travel plug adapter</b>: your app speaks one clean internal format, while the adapter translates it for Stripe, Adyen, or Braintree — and switches outlets if one wall socket sparks out!",
            ) +
            rpCard(
              "what",
              "Why we isolate a PSP (Payment Service Provider) Adapter",
              "External card networks (Visa, Mastercard, and issuing banks) are slow (<b>300–1,500 ms (milliseconds)</b>) and outside our control. Wrapping them behind a <b>PSP (Payment Service Provider)</b> Adapter lets us forward our idempotency key, enforce strict timeouts + circuit breakers, and route traffic to a backup PSP if primary success rates drop.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Network timeouts leave payments in an <b>ambiguous state</b> (did the bank charge it or not?). Never blindly retry on another PSP! Mark it <code>PENDING</code>, poll the original PSP's status <b>API (Application Programming Interface)</b>, or wait for its webhook.",
            ),
        },
        {
          id: "ledger",
          label: "5 · Ledger DB",
          title: "Double-Entry Ledger DB (SQL) — Immutable Financial Truth",
          html: true,
          view: {
            explains: "ledger",
            show: ["api", "ledger"],
            flows: [
              { from: "api", to: "ledger", kind: "request", count: 2, speed: 0.48, label: "ACID insert" },
            ],
            captions: {
              ledger: "SQL · append-only · sum = 0",
            },
          },
          text:
            rpPill("Source of Truth · Strong Consistency", "ok") +
            rpFlow("BEGIN TX → INSERT Debit + Credit rows", "COMMIT (ACID · zero balance drift)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>stone-carved accounting book</b> where every transfer carves two matching lines at once (<code>−$50</code> from Buyer, <code>+$50</code> to Merchant/Fee) — if power fails halfway, neither line appears!",
            ) +
            rpCard(
              "what",
              "Why we use an ACID SQL Ledger DB (Database)",
              "Using a relational <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> (like PostgreSQL) with full <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> guarantees ensures all debit and credit rows commit <b>together or not at all</b>. Because rows are append-only (never updated or deleted), every historical balance is 100% auditable.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Append-only tables grow steadily (~15 <b>TB (terabytes)</b> raw over 7 years) and summing millions of rows on every balance read would be slow — so we maintain a versioned <code>account_balances</code> snapshot updated inside the exact same <b>ACID</b> transaction.",
            ),
        },
        {
          id: "queue",
          label: "6 · Queue",
          title: "Transactional Outbox & Event Queue — Safe Async Side Effects",
          html: true,
          view: {
            explains: "queue",
            show: ["api", "ledger", "queue"],
            flows: [
              { from: "api", to: "ledger", kind: "request", count: 2, speed: 0.48, label: "ledger + outbox" },
              { from: "ledger", to: "queue", kind: "health", count: 2, speed: 0.4, label: "publish event" },
            ],
            captions: {
              queue: "receipts + webhooks",
            },
          },
          text:
            rpPill("Async Pipeline · Zero Lost Events", "ok") +
            rpFlow("Ledger + Outbox Row (1 TX)", "Relay → Queue → Email / Webhook / Fulfill", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Dropping a <b>carbon-copy shipping slip into the outbox tray at the exact moment you stamp the ledger</b> — even if the mailroom is busy, the slip is safely recorded and guaranteed to be delivered!",
            ) +
            rpCard(
              "what",
              "Why we use the Transactional Outbox + Event Queue",
              "If the Payment API writes to the Ledger DB and then crashes before sending a message to Kafka, the buyer paid but the store never ships the jacket! Writing an <code>outbox_events</code> row inside the <b>same SQL transaction</b> as the ledger guarantees at-least-once delivery for receipts, merchant webhooks, and order fulfillment.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Outbox relays deliver events <b>at-least-once</b> (a rare crash right after publishing can send the same event twice), so downstream consumers (email sender, shipping service) must deduplicate by <code>event_id</code>.",
            ),
        },
        {
          id: "recon",
          label: "7 · Reconcile",
          title: "Nightly Reconciliation Job — Catch Every $0.01 Mismatch",
          html: true,
          view: {
            explains: "recon",
            show: ["ledger", "queue", "bank", "recon"],
            flows: [
              { from: "ledger", to: "queue", kind: "health", count: 1, speed: 0.35, label: "internal rows" },
              { from: "queue", to: "recon", kind: "health", count: 1, speed: 0.35, label: "expected $" },
              { from: "bank", to: "recon", kind: "lookup", count: 2, speed: 0.38, label: "bank CSV" },
            ],
            captions: {
              recon: "3-way audit · auto-alert",
            },
          },
          text:
            rpPill("Final Safety Net · Financial Integrity", "warn") +
            rpFlow("Internal Ledger vs Bank Settlement CSV", "Match 100% · Flag & resolve exceptions", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Checking your <b>monthly credit card statement line-by-line against your paper receipts</b> — the fastest way to spot a surprise double charge or a missing refund!",
            ) +
            rpCard(
              "what",
              "Why every real payment system runs Reconciliation",
              "Even with idempotency and outbox queues, external banks can settle a slightly different currency amount, apply a surprise chargeback, or silently complete a timed-out request. Our nightly job compares <b>Ledger DB vs PSP settlement file vs Bank deposit</b> and routes any mismatch to an automated healing queue or finance ops alert.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Bank settlement files usually arrive <b>T+1 (next business day)</b>, so reconciliation is not instant — which is why we combine real-time webhook status polling (for fast recovery) with nightly reconciliation (for 100% certainty).",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Payment Gateway & Double-Entry Ledger map",
        subtitle: "How every box protects money from the buyer's tap to the nightly bank audit",
        chain: [
          "Buyer → LB (TLS)",
          "Payment API (PCI Token)",
          "Idempotency Lock",
          "PSP → Card Bank",
          "ACID Ledger + Outbox",
          "Nightly Reconcile",
        ],
        items: [
          {
            badge: "Entry",
            label: "Load Balancer + Payment API",
            detail: "Terminates TLS, enforces rate limits, accepts PCI tokens only, and tracks integer cents.",
            tone: "info",
          },
          {
            badge: "Lock",
            label: "Idempotency Store (24h TTL)",
            detail: "Blocks duplicate charges on network retries by returning the saved receipt for any repeated key.",
            tone: "ok",
          },
          {
            badge: "Rails",
            label: "PSP Adapter + Issuing Bank",
            detail: "Wraps slow external card networks (300–1500 ms) with timeouts, circuit breakers, and multi-PSP failover.",
            tone: "warn",
          },
          {
            badge: "Truth",
            label: "ACID SQL Ledger + Outbox + Reconcile",
            detail: "Records balanced debit/credit rows atomically, publishes events reliably, and verifies bank CSVs nightly.",
            tone: "ok",
          },
        ],
      },
      learned: 3,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Trace one $50 payment end-to-end — from card tap to nightly audit",
      scene: {
        kind: "pay-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · PCI Tokenize",
            html: true,
            text:
              rpPill("Stage 1 · Keep raw cards off your servers", "info") +
              rpFlow("Browser iframe → PSP Vault", "Returns safe token: tok_visa_9x2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>casino chip instead of carrying your real passport around the floor</b> — even if someone glimpses the chip, they cannot steal your identity!",
              ) +
              rpCard(
                "what",
                "How PCI (Payment Card Industry) DSS (Data Security Standard) tokenization works",
                "The buyer types their 16-digit card number into a hosted checkout iframe served directly by the <b>PSP (Payment Service Provider)</b>. The PSP vault encrypts the card and returns a one-time token (<code>tok_visa_9x2</code>). Your backend servers <b>never see, log, or store raw card numbers</b>, shrinking your compliance scope dramatically.",
              ) +
              rpCard(
                "good",
                "Big win",
                "If your app servers are ever breached, zero raw credit card numbers exist in your logs or <b>DB (Database)</b>.",
              ),
          },
          {
            label: "2 · Idempotency Key",
            html: true,
            text:
              rpPill("Stage 2 · Atomic lock before charging", "ok") +
              rpFlow("POST /payments (Key: uuid-4812)", "INSERT key UNIQUE → IN_PROGRESS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing <b>“RESERVED — ORDER #4812”</b> on a whiteboard before picking up the phone to call the bank — any twin request that walks in sees the note and stops!",
              ) +
              rpCard(
                "what",
                "Claiming the idempotency lock safely",
                "The Payment <b>API (Application Programming Interface)</b> runs an atomic <code>INSERT</code> into the Idempotency Store with a <b>UNIQUE</b> constraint on <code>idempotency_key</code> and status <code>IN_PROGRESS</code>. It also saves a <code>PENDING</code> payment intent row in the <b>DB (Database)</b> <b>before</b> calling the bank, so we always have a durable trail even if the server crashes next.",
              ) +
              rpCard(
                "why",
                "Why we release the DB transaction before calling the PSP",
                "Keeping a <b>DB (Database)</b> connection locked during a 1-second bank call starves the pool at 2,000 peak <b>QPS (Queries Per Second)</b>. Commit <code>PENDING</code> in ~3 <b>ms (milliseconds)</b>, then make the network call!",
              ),
          },
          {
            label: "3 · Call PSP & Bank",
            html: true,
            text:
              rpPill("Stage 3 · External authorization", "warn") +
              rpFlow("PSP Adapter → Stripe → Visa → Buyer Bank", "200 OK: psp_tx_8821 (Authorized)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling the buyer's bank to ask: <b>“Does Maya really have $50, and is this card active? If yes, set $50 aside for us!”</b>",
              ) +
              rpCard(
                "what",
                "Authorizing and capturing funds through the card network",
                "Our <b>PSP (Payment Service Provider)</b> Adapter sends <code>tok_visa_9x2</code>, amount <code>5000</code> (cents), and the <b>same</b> <code>Idempotency-Key</code> to the PSP. The PSP routes through Visa/Mastercard to the buyer's issuing bank, which checks balance and fraud rules and returns <code>APPROVED</code> with a unique <code>psp_tx_8821</code> reference.",
              ) +
              rpCard(
                "bad",
                "Watch out for timeouts",
                "If the <b>HTTP (Hypertext Transfer Protocol)</b> call times out after 5 seconds, the bank <i>might</i> have approved it anyway. Keep the state <code>PENDING</code> and let our background poller or PSP webhook resolve the final outcome safely.",
              ),
          },
          {
            label: "4 · Double-Entry Commit",
            html: true,
            text:
              rpPill("Stage 4 · Atomic balanced ledger", "ok") +
              rpFlow("Buyer −5000¢ | Merchant +4850¢ | Fee +150¢", "ACID COMMIT → SUCCEEDED (Sum = 0)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving <b>50 marbles from Maya's jar</b> into two jars — <b>48.5 to the Store</b> and <b>1.5 to the Platform</b> — inside a locked glass box so nobody can ever count fewer than 50 marbles!",
              ) +
              rpCard(
                "what",
                "Recording the immutable double-entry transaction",
                "Once the PSP confirms success, one single <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> transaction updates the payment intent to <code>SUCCEEDED</code>, inserts the 3 balanced ledger rows (stored as integer cents: <code>-5000</code>, <code>+4850</code>, <code>+150</code>), updates the Idempotency Store with the final <b>JSON (JavaScript Object Notation)</b> receipt, and writes an outbox event.",
              ) +
              rpCard(
                "good",
                "Why integer cents matter",
                "Storing <code>$48.50</code> as integer <code>4850</code> (smallest currency unit) eliminates floating-point rounding bugs forever.",
              ),
          },
          {
            label: "5 · Outbox & Webhooks",
            html: true,
            text:
              rpPill("Stage 5 · Reliable notifications", "info") +
              rpFlow("Outbox Row → Relay → Event Queue", "Email receipt + Merchant webhook + Ship", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>postal courier picking up stamped letters from the bank's outgoing tray</b> every second — even if the recipient's mailbox is temporarily full, the courier retries with backoff until it is delivered!",
              ) +
              rpCard(
                "what",
                "Delivering receipts and webhooks without slowing checkout",
                "The buyer immediately sees <b>Payment Successful</b> in ~450 <b>ms (milliseconds)</b>. Behind the scenes, an outbox relay reads committed events from the <b>DB (Database)</b> and pushes them to the Event Queue. Workers send the buyer's email receipt, notify the merchant's webhook (signed with an HMAC secret + exponential backoff), and trigger order shipping.",
              ) +
              rpCard(
                "why",
                "Why we never send emails synchronously during checkout",
                "If an email server lags for 8 seconds, the buyer should still get their payment confirmation in under half a second!",
              ),
          },
          {
            label: "6 · Nightly Reconcile",
            html: true,
            text:
              rpPill("Stage 6 · Close the books every night", "ok") +
              rpFlow("Ledger DB (10M rows) ⋈ Bank CSV (10M rows)", "99.999% matched · Exceptions auto-flagged", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automated night watchman</b> verifying that every single ticket sold during the day matches the exact cash deposited in the bank vault!",
              ) +
              rpCard(
                "what",
                "Three-way reconciliation and self-healing",
                "Every night, the Reconciliation Job pulls the <b>PSP (Payment Service Provider)</b> settlement <b>CSV (Comma-Separated Values)</b> and matches every transaction ID and cent against our Ledger DB. If it finds a rare charge that succeeded at the bank after a server crash, it automatically creates a compensating ledger entry and alerts ops.",
              ) +
              rpCard(
                "good",
                "Audit-ready every morning",
                "Finance teams wake up with a verified daily balance sheet — zero silent leaks, zero mystery shortfalls.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Lifecycle of a $50 payment from card tap to nightly reconciliation",
        subtitle: "Every stage preserves PCI safety, exactly-once charging, and balanced double-entry accounting",
        chain: [
          "1 · PCI Tokenize",
          "2 · Idempotency Lock",
          "3 · PSP & Bank Auth",
          "4 · ACID Double-Entry",
          "5 · Outbox & Webhooks",
          "6 · Nightly Reconcile",
        ],
        items: [
          {
            badge: "PCI",
            label: "Hosted iframe returns safe token",
            detail: "Raw 16-digit card numbers go straight to the PSP vault — never to your Payment API.",
            tone: "info",
          },
          {
            badge: "Lock",
            label: "Atomic Idempotency-Key + PENDING row",
            detail: "Committed before the bank call so retries are blocked and crashes leave a durable trail.",
            tone: "ok",
          },
          {
            badge: "Ledger",
            label: "Single ACID TX: −5000¢, +4850¢, +150¢ + Outbox",
            detail: "Zero-sum double-entry rows and the outbox event commit together atomically.",
            tone: "ok",
          },
          {
            badge: "Audit",
            label: "Async webhooks + Nightly Bank CSV match",
            detail: "Fast checkout for users plus 100% verified financial books every night.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to trace one $50 payment from PCI tokenization to double-entry commit and nightly bank reconciliation."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four tough engineering trade-offs senior interviewers will test you on",
      scene: {
        kind: "pay-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Sync vs Async Pay",
            html: true,
            text:
              rpPill("Trade-off 1 · User UX vs bank latency", "info") +
              rpFlow("Card checkout → Sync (< 2 s)", "Bank transfer / Batch payout → Async + Webhook", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying a coffee at the counter (<b>Synchronous</b>: wait 2 seconds for the beep) versus mailing a bank check (<b>Asynchronous</b>: get a “Processing” slip and a text when it clears)!",
              ) +
              rpCard(
                "what",
                "When to charge synchronously vs asynchronously",
                "• <b>Synchronous card checkout:</b> Buyers expect an immediate “Approved” or “Card Declined” while staring at the screen (typically 400–1,500 <b>ms (milliseconds)</b>).<br/>• <b>Asynchronous processing:</b> Bank wire transfers, subscription renewals, and nightly merchant payouts go through an Event Queue so slow banks never block web threads, updating the order via signed webhooks.",
              ) +
              rpCard(
                "good",
                "Best of both worlds",
                "Keep the card authorization synchronous with a tight 5-second timeout, and fall back gracefully to <code>PENDING</code> + async webhook resolution if a bank hangs.",
              ),
          },
          {
            label: "2/4 · SQL vs NoSQL Ledger",
            html: true,
            text:
              rpPill("Trade-off 2 · Correctness beats raw write speed", "ok") +
              rpFlow("Ledger → ACID SQL (PostgreSQL / Spanner)", "Idempotency / Logs → Fast KV or Redis", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your <b>official birth certificate in a fireproof bank safe</b> (SQL) while jotting quick grocery reminders on <b>sticky notes</b> (NoSQL / Redis)!",
              ) +
              rpCard(
                "what",
                "Why SQL wins for the financial ledger",
                "A double-entry ledger requires multi-row <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions, strict unique constraints, and serializable isolation so two concurrent refunds can never overdraft a merchant account. <b>SQL (Structured Query Language)</b> databases like PostgreSQL (or globally distributed Google Spanner / CockroachDB) give you this out of the box.",
              ) +
              rpCard(
                "bad",
                "Why pure NoSQL is risky for ledgers",
                "Eventually consistent NoSQL stores can serve stale balances or fail halfway across multi-account transfers — turning simple double-entry math into a nightmare of custom compensating code.",
              ),
          },
          {
            label: "3/4 · Single vs Multi-PSP",
            html: true,
            text:
              rpPill("Trade-off 3 · Eliminate external SPOF", "warn") +
              rpFlow("Stripe down (5xx spike)", "Circuit breaker flips → Route new pays to Adyen", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>grocery store keeping two card machines from different banks</b> under the counter — if one bank network goes down on Black Friday, cashiers keep ringing up customers without losing a single sale!",
              ) +
              rpCard(
                "what",
                "Single PSP vs Multi-PSP smart routing",
                "• <b>Single PSP (Startup):</b> Fast to ship (one integration, one reconciliation format), but the PSP becomes a <b>SPOF (Single Point of Failure)</b>.<br/>• <b>Multi-PSP (Scale):</b> Abstract behind a <b>PSP (Payment Service Provider)</b> Adapter with a health monitor. Route by region (lower fees) and fail over automatically if one PSP's approval rate dips.",
              ) +
              rpCard(
                "bad",
                "Critical safety rule during failover",
                "Only route <b>brand-new</b> payments to the backup PSP — never blindly retry a timed-out payment on PSP #2 until PSP #1 confirms it was not charged, or you will double-charge the customer!",
              ),
          },
          {
            label: "4/4 · Ledger Sharding",
            html: true,
            text:
              rpPill("Trade-off 4 · Scaling past 4 TB & hot accounts", "warn") +
              rpFlow("Shard by merchant_id", "Hot platform fee account → Sub-accounts (0..15)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening <b>16 cash registers for the store's own fee jar</b> instead of forcing every single customer in the mall to line up at one tiny coin slot!",
              ) +
              rpCard(
                "what",
                "How to shard a ledger without breaking ACID",
                "When ledger data crosses several <b>TB (terabytes)</b>, shard by <code>merchant_id</code> so all transactions for one merchant stay on a single shard (keeping local <b>ACID</b> transactions fast).<br/><b>The hot-account trap:</b> Every single payment credits your one <code>platform_fee</code> account — causing massive row-lock contention! Fix: split <code>platform_fee</code> into <b>16 or 64 sub-accounts</b> (<code>fee_00..fee_15</code>), pick one randomly per payment, and sum them in a background rollup.",
              ) +
              rpCard(
                "good",
                "Senior-level interview bonus",
                "Mentioning <b>sub-account sharding for hot fee/settlement accounts</b> immediately signals real-world fintech production experience.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key architectural trade-offs that separate junior vs senior designs",
        subtitle: "Choosing sync vs async, ACID SQL, multi-PSP resilience, and hot-account sharding",
        chain: [
          "Sync Card · Async Payout",
          "ACID SQL Ledger",
          "Multi-PSP Failover",
          "Shard + Fee Sub-Accounts",
        ],
        items: [
          {
            badge: "Sync/Async",
            label: "Sync checkout (< 2 s) + Async webhooks/payouts",
            detail: "Fast user feedback for card auth, decoupled queues for emails, retries, and bank transfers.",
            tone: "info",
          },
          {
            badge: "Storage",
            label: "ACID SQL Ledger (PostgreSQL / Spanner)",
            detail: "Multi-row atomicity and strict constraints guarantee debits always equal credits.",
            tone: "ok",
          },
          {
            badge: "Uptime",
            label: "Multi-PSP Adapter with Circuit Breaker",
            detail: "Removes single-provider SPOF while never retrying ambiguous timeouts on a second PSP.",
            tone: "warn",
          },
          {
            badge: "Scale",
            label: "Merchant Sharding + Hot Fee Sub-Accounts",
            detail: "Splits the contended platform fee account into 16–64 buckets to eliminate lock bottlenecks.",
            tone: "ok",
          },
        ],
      },
      text: ["Walk through 1/4→4/4 to weigh sync vs async payments, SQL vs NoSQL ledgers, multi-PSP failover, and hot-account sharding."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right payment blueprint for four real-world business models",
      scene: {
        kind: "pay-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "E-Commerce Checkout",
            html: true,
            text:
              rpPill("Scenario 1 · Instant buyer-to-store pay", "ok") +
              rpFlow("Hosted PCI Token → Sync PSP Auth", "ACID Ledger + Outbox Ship Event", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>express supermarket lane</b>: scan, tap your card once, hear the green beep in 1 second, and grab your receipt!",
              ) +
              rpCard(
                "what",
                "Winning architecture for E-Commerce Checkout",
                "Use hosted <b>PCI (Payment Card Industry)</b> tokenization, a 24-hour <b>TTL (Time To Live)</b> Idempotency Store, synchronous <b>PSP (Payment Service Provider)</b> authorization with a 5-second timeout, and a 2-line double-entry commit (<code>Buyer −$50</code>, <code>Store +$50</code>) plus a transactional outbox to trigger warehouse shipping.",
              ) +
              rpCard(
                "why",
                "When to evolve it later",
                "Once you cross ~500 peak <b>QPS (Queries Per Second)</b> or expand internationally, add a second <b>PSP (Payment Service Provider)</b> for failover and local payment methods.",
              ),
          },
          {
            label: "Marketplace Split Payout",
            html: true,
            text:
              rpPill("Scenario 2 · Uber / Airbnb / Etsy multi-party", "warn") +
              rpFlow("Buyer −$100 → Escrow +$100", "On delivery: Seller +$85 · Fee +$15 → T+2 Payout", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>trusted referee holding the prize money in a locked box</b> until the ride finishes or the package arrives, then splitting it fairly between the driver and the platform!",
              ) +
              rpCard(
                "what",
                "Winning architecture for Marketplace Split Payouts",
                "Separate <b>Pay-In</b> from <b>Pay-Out</b>! On checkout, credit an internal <b>Escrow</b> liability account (<code>Buyer −$100, Escrow +$100</code>). When delivery confirms, record the split (<code>Escrow −$100, Seller +$85, Platform Fee +$15</code>). Then run an async batch Payout Worker that transfers settled seller balances to their bank accounts.",
              ) +
              rpCard(
                "good",
                "Why Escrow makes refunds painless",
                "If a buyer cancels before delivery, you reverse the Escrow hold cleanly without ever clawing money back from a seller's bank account.",
              ),
          },
          {
            label: "SaaS Recurring Billing",
            html: true,
            text:
              rpPill("Scenario 3 · Netflix / Spotify subscriptions", "info") +
              rpFlow("Scheduler → Vault Card Token → Async Worker", "Smart dunning retries (Day 1, 3, 7)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>gym membership on auto-pay</b>: nobody clicks a button on the 1st of the month — a polite billing clerk tries your saved card, and if it is expired, sends a friendly reminder instead of locking you out immediately!",
              ) +
              rpCard(
                "what",
                "Winning architecture for SaaS (Software as a Service) Recurring Billing",
                "Use deterministic idempotency keys like <code>sub_991_2026_05</code> so the monthly billing scheduler can <b>never</b> double-bill a subscriber even if the cron job restarts. Process renewals asynchronously via an Event Queue with <b>dunning</b> (smart retries on Day 1, 3, and 7) and card-updater webhooks.",
              ) +
              rpCard(
                "why",
                "Why deterministic keys are the secret sauce",
                "A random <b>UUID (Universally Unique Identifier)</b> per job retry would double-charge! Keying by <code>(subscription_id, billing_cycle)</code> makes every renewal mathematically idempotent.",
              ),
          },
          {
            label: "Global Multi-Currency",
            html: true,
            text:
              rpPill("Scenario 4 · Cross-border USD / EUR / INR", "warn") +
              rpFlow("Freeze FX quote (15m TTL) → Currency-tagged Ledger", "Local PSP routing + FX Gain/Loss account", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport currency exchange counter</b> that locks your exchange rate on a printed quote slip for 15 minutes and keeps separate drawers for Dollars, Euros, and Rupees — never mixing coins in one bowl!",
              ) +
              rpCard(
                "what",
                "Winning architecture for Global Multi-Currency",
                "Tag every ledger account and row with an explicit ISO currency code (<code>USD</code>, <code>EUR</code>, <code>INR</code>) and integer minor units. Never sum different currencies in one journal entry without routing through an explicit <b>FX (Foreign Exchange) Conversion</b> clearing account, and route local cards to regional <b>PSP (Payment Service Provider)</b> endpoints to boost approval rates and cut cross-border fees.",
              ) +
              rpCard(
                "good",
                "Zero rounding surprises",
                "Locking the exchange quote ID inside the payment intent ensures refunds and nightly reconciliation match to the exact cent.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how the core payment gateway adapts to checkout, marketplaces, subscriptions, and global currencies."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Ace the 45-minute Payment Gateway interview & senior follow-ups",
      scene: {
        kind: "pay-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("PCI Token → Idempotency → PSP → ACID Ledger", "Outbox Events + Nightly Reconcile", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Explaining a <b>bank vault in three calm sentences</b>: seal the card first, check the duplicate ticket before calling the bank, write permanent ink in both columns, and audit the drawer every night!",
              ) +
              rpCard(
                "what",
                "How to structure your whiteboard answer",
                "Draw 3 clean lanes: <b>(1) Safe Intake</b> (Load Balancer + hosted <b>PCI (Payment Card Industry)</b> token + 24-hour <b>TTL (Time To Live)</b> Idempotency Store), <b>(2) External Money Rails</b> (<b>PSP (Payment Service Provider)</b> Adapter with timeouts &amp; circuit breaker), and <b>(3) Source of Truth</b> (append-only double-entry <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> Ledger + Transactional Outbox + Nightly Reconciliation).",
              ) +
              rpCard(
                "good",
                "Key phrase interviewers love",
                "Lead with: <i>“In payments, correctness and auditability always beat raw speed — so we use idempotency keys for exactly-once charging and an append-only ACID SQL double-entry ledger.”</i>",
              ),
          },
          {
            label: "Q1 · Double Charge",
            html: true,
            text:
              rpPill("Follow-up 1 · Frantic retries & race conditions", "info") +
              rpFlow("2 identical taps at t = 0 ms", "UNIQUE key lock blocks #2 → Same receipt returned", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two people trying to claim the <b>same unique coat-check stub at the exact same millisecond</b> — the database lock lets only one hand grab the ticket while the other gets the saved result!",
              ) +
              rpCard(
                "what",
                "How do you guarantee zero double charges?",
                "<b>Three layers of defense:</b><br/>1. <b>Client-generated Idempotency-Key</b> (one per checkout attempt, stored for 24 hours).<br/>2. <b>Atomic DB UNIQUE insert</b> before calling the PSP — if two requests race at the exact same millisecond, only one inserts <code>IN_PROGRESS</code>; the second is rejected or waits.<br/>3. <b>Forward the exact same key to the PSP</b> (Stripe/Adyen also deduplicate on their end!), so even our own internal retry cannot charge the card twice.",
              ) +
              rpCard(
                "bad",
                "Common mistake to avoid",
                "Never generate the idempotency key on the <i>server</i> — if the buyer's phone retries after a dropped response, the server would invent a second key and charge them twice!",
              ),
          },
          {
            label: "Q2 · Crash Mid-Pay",
            html: true,
            text:
              rpPill("Follow-up 2 · Server dies after PSP says OK", "warn") +
              rpFlow("PSP charged $50 → App crashes before DB commit", "Stays PENDING → Poller / Webhook commits ledger", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A teller who wrote <b>“CALLING BANK — $50”</b> on a sticky note before the power flickered — when the backup teller wakes up, they see the open note, ask the bank what happened, and finish recording the receipt!",
              ) +
              rpCard(
                "what",
                "What if your server crashes right after the bank charges the card?",
                "Because we persisted a <code>PENDING</code> payment intent row <b>before</b> calling the <b>PSP (Payment Service Provider)</b>, the payment is never lost in memory. Within seconds, either (1) the PSP's asynchronous <b>webhook</b> arrives announcing <code>charge.succeeded</code>, or (2) a background <b>recovery sweeper</b> scans stuck <code>PENDING</code> rows older than 30 seconds, queries the PSP status <b>API (Application Programming Interface)</b> by idempotency key, and commits the double-entry ledger rows + outbox event.",
              ) +
              rpCard(
                "good",
                "Why this is rock-solid",
                "State transitions are strictly one-way (<code>PENDING → SUCCEEDED</code> or <code>FAILED</code>), so both the webhook and the sweeper are completely idempotent if they run together.",
              ),
          },
          {
            label: "Q3 · Money Doesn't Match",
            html: true,
            text:
              rpPill("Follow-up 3 · Ledger vs Bank discrepancy", "bad") +
              rpFlow("Internal ledger ≠ Bank CSV", "Reconcile flags row → Append compensating entry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spotting a <b>$5 mistake in a permanent-ink checkbook</b>: you never rip out the page — you write a clearly labeled correction line underneath so every auditor sees what happened and how it was fixed!",
              ) +
              rpCard(
                "what",
                "What do you do when internal ledger totals do not match the bank?",
                "1. <b>Detect:</b> Our nightly Reconciliation Job compares every <code>psp_tx_id</code> and cent between Ledger DB and the bank settlement <b>CSV (Comma-Separated Values)</b>.<br/>2. <b>Classify:</b> Is it a timing cutoff (settled after midnight), a missing webhook, an unexpected FX fee, or a silent chargeback?<br/>3. <b>Heal without mutating history:</b> Never <code>UPDATE</code> or <code>DELETE</code> old ledger rows! Append a new <b>compensating / adjustment journal entry</b> linked to the original transaction ID, and alert finance ops for manual review if over threshold.",
              ) +
              rpCard(
                "why",
                "Why never editing rows wins the room",
                "Auditors and regulators treat mutated ledger rows as a red flag. Append-only compensating entries keep an unbroken paper trail.",
              ),
          },
          {
            label: "Q4 · Bank Timeout",
            html: true,
            text:
              rpPill("Follow-up 4 · Ambiguous 5-second timeout", "warn") +
              rpFlow("PSP call times out (unknown state)", "NEVER switch PSP · Mark PENDING & query status", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking a waiter if your credit card went through when the terminal freezes — you <b>never hand them a second card</b> until you know for sure the first swipe was declined!",
              ) +
              rpCard(
                "what",
                "How do you handle a slow or timed-out bank response?",
                "A timeout means <b>“outcome unknown”</b>, NOT “declined.”<br/>• <b>Step 1:</b> Return HTTP <code>202 Accepted</code> (or “Processing payment…”) to the client while keeping the intent <code>PENDING</code>.<br/>• <b>Step 2:</b> Retry the status check against the <b>same</b> <b>PSP (Payment Service Provider)</b> using the <b>same</b> <code>Idempotency-Key</code> (or wait for its webhook).<br/>• <b>Step 3:</b> Trip a <b>circuit breaker</b> so <i>future new</i> checkouts route to your backup PSP until the slow bank recovers.",
              ) +
              rpCard(
                "bad",
                "The #1 trap interviewers look for",
                "If a candidate says “catch the timeout and immediately retry on Adyen,” they just caused a <b>guaranteed double charge</b>!",
              ),
          },
        ],
      },
      text: ["Use the 5 tabs to practice the 30-second whiteboard pitch and the 4 hardest senior payment interview follow-ups."],
      learned: 5,
    }),
  ],
};
