import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Webhook Delivery System — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?       · Everyday end-user view: The Pain, Payment Happens, Auto-POST Sent, Retry & Verify (no jargon!)
 *   2 Core Design       · Reliable Delivery (Queue & Retry) vs Security & Verify (HMAC + Dedup)
 *   3 Scope & Sizing    · Scope, 10K Avg · 50K Peak, 5 TB Logs, Worker Pool, HMAC Signing, Backoff Math
 *   4 System Diagram    · Interactive isometric flow — why each box exists & its drawback
 *   5 Full Architecture · Direct Call, Durable Queue, HMAC + SSRF, Exp Backoff, Circuit Breaker, DLQ & Replay
 *   6 Trade-offs & Scale· At-Least-Once, Per-Tenant Queues, Strict Ordering, Replay & Audit
 *   7 Scenarios         · Payment Alerts, High-Volume SaaS, Multi-Tenant Isolation, Strict Security
 *   8 Interview         · Full flow, Q1 · Partner Down, Q2 · Duplicate Event, Q3 · Fake Request, Q4 · Slow Endpoint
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

export const webhookDeliveryLesson: Lesson = {
  slug: "design-webhook-delivery",
  title: "Design a Webhook Delivery System",
  subtitle:
    "Design a reliable, secure webhook delivery platform like Stripe or GitHub: fan out 50K peak QPS (Queries Per Second), sign payloads with HMAC (Hash-based Message Authentication Code) SHA-256 (Secure Hash Algorithm 256-bit), block SSRF (Server-Side Request Forgery), isolate slow endpoints, and retry with exponential backoff + DLQ (Dead Letter Queue).",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    {
      id: "events",
      label: "Event\nSources",
      caption: "50K events/s peak",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 0.95,
    },
    { id: "api", label: "Event\nAPI", sub: "validate + fanout", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "subs", label: "Subs DB", sub: "endpoints + keys", shape: "cyl", color: "db", icon: "db", u: 5.5, v: -2.5, size: 0.84 },
    { id: "queue", label: "Delivery\nQueue", sub: "durable partitions", shape: "hex", color: "dns", icon: "layers", u: 11, v: 4, size: 0.94 },
    { id: "worker", label: "Delivery\nWorkers", sub: "HTTP POST pool", shape: "hex", color: "server", icon: "server", u: 16.5, v: 4, size: 0.96 },
    { id: "signer", label: "HMAC\nSigner", sub: "SHA-256 + SSRF", shape: "hex", color: "cache", icon: "key", u: 16.5, v: -2.5, size: 0.9 },
    { id: "retry", label: "Retry\nTimer", sub: "exp backoff", shape: "hex", color: "cdn", icon: "clock", u: 11, v: 10.5, size: 0.9 },
    { id: "dlq", label: "Dead Letter\nQueue", sub: "replay + alert", shape: "cyl", color: "busy", icon: "warn", u: 16.5, v: 10.5, size: 0.84 },
    { id: "logs", label: "Delivery\nLogs", sub: "30-day audit", shape: "cyl", color: "db", icon: "book", u: 5.5, v: 10.5, size: 0.84 },
  ],
  links: [
    { a: "events", b: "api" },
    { a: "api", b: "subs" },
    { a: "api", b: "queue" },
    { a: "queue", b: "worker" },
    { a: "worker", b: "signer" },
    { a: "worker", b: "dlq" },
    { a: "retry", b: "queue" },
    { a: "retry", b: "dlq" },
    { a: "retry", b: "logs", dash: true },
    { a: "api", b: "logs", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Decouple event ingestion from outbound delivery with a durable queue so slow customer servers never block checkout or core APIs",
    "Authenticate every webhook with HMAC (Hash-based Message Authentication Code) SHA-256 (Secure Hash Algorithm 256-bit) + timestamps and block SSRF (Server-Side Request Forgery)",
    "Handle flaky customer endpoints with exponential backoff + jitter, per-endpoint circuit breakers, and a replayable DLQ (Dead Letter Queue)",
    "Prevent noisy-neighbor starvation across multi-tenant SaaS (Software as a Service) endpoints using per-tenant queues and concurrency caps",
    "Guarantee at-least-once delivery safely with unique event IDs and idempotent receiver deduplication",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what webhooks do for everyday apps",
      scene: {
        kind: "whk-intro",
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
              rpFlow("Shop asks “Paid yet?” every 5 sec", "99% empty replies · Wasted traffic", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a pizza shop <b>every 30 seconds</b> to ask “Is my order ready yet?” instead of simply giving them your phone number so they text you the moment it leaves the oven!",
              ) +
              rpCard(
                "what",
                "Why constant checking hurts everyone",
                "Without webhooks, an online store has to keep knocking on the payment app's door over and over just to learn when a customer finishes paying. Almost every check comes back empty, wasting servers and delaying order confirmations.",
              ),
          },
          {
            label: "2 · Payment Happens",
            html: true,
            text:
              rpPill("Real trigger · Instant event", "info") +
              rpFlow("Customer taps Pay $49", "Payment succeeds → Event created", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>kitchen bell dinging</b> the exact second your pizza comes out of the oven — no one has to guess or keep peeking through the window!",
              ) +
              rpCard(
                "what",
                "What sparks a webhook",
                "A shopper clicks <b>Pay $49</b> and the payment succeeds. Inside the payment platform, that moment creates a neat event record — <code>payment.succeeded</code> — ready to be pushed out immediately.",
              ),
          },
          {
            label: "3 · Auto-POST Sent",
            html: true,
            text:
              rpPill("Push notification · Server to server", "ok") +
              rpFlow("Payment app sends automatic alert", "Store ships order right away", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automatic delivery text message</b> that arrives on your phone the instant the package hits your porch — zero checking required!",
              ) +
              rpCard(
                "what",
                "How the problem is solved",
                "Instead of waiting for the store to ask, the payment platform automatically sends a message straight to the store's registered web address. The store receives the receipt in under a second and marks the order <b>Paid &amp; Ready to Ship</b>.",
              ),
          },
          {
            label: "4 · Retry & Verify",
            html: true,
            text:
              rpPill("End payoff · Safe & dependable", "warn") +
              rpFlow("Store down? Retry later + Signed seal", "Zero missed orders · Zero fakes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>certified courier with a wax seal</b>: if your front door is locked, the courier tries again later instead of tossing the letter away — and the wax seal proves it really came from the bank!",
              ) +
              rpCard(
                "what",
                "Why real businesses trust webhooks",
                "If the store's website restarts for two minutes, the webhook service safely retries until the store confirms receipt. A tamper-proof seal proves the message is genuine. Real platforms like Stripe, GitHub, Shopify, and Twilio rely on this exact flow.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see why apps use automatic push webhooks instead of constant polling before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two pillars every webhook platform must nail: Reliable Delivery & Security",
      scene: {
        kind: "whk-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Reliable Delivery (Queue & Retry)",
            html: true,
            text:
              rpPill("Pillar 1 · Never lose an event", "info") +
              rpFlow("Event API → Durable Queue → Workers", "Exponential backoff + DLQ on failure", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>post office sorting bin and retry truck</b>: once you drop a letter in the mailbox, the sender walks away immediately while postal workers keep trying to deliver it even if the recipient's gate is closed today!",
              ) +
              rpCard(
                "what",
                "What Reliable Delivery guarantees",
                "When an internal service publishes an event to our <b>API (Application Programming Interface)</b>, we persist it into a durable queue right away and return <code>202 Accepted</code>. Background workers send <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST</code> requests with <b>JSON (JavaScript Object Notation)</b> payloads. If a partner returns <code>500</code> or times out, we retry with exponential backoff and move exhausted events to a <b>DLQ (Dead Letter Queue)</b>.",
              ) +
              rpCard(
                "good",
                "Why decoupling is non-negotiable",
                "You do not control your customers' servers — they crash, deploy, and stall for 30 seconds. Buffering deliveries in a queue guarantees a broken partner never slows down your core checkout.",
              ),
          },
          {
            label: "2 · Security & Verify (HMAC + Dedup)",
            html: true,
            text:
              rpPill("Pillar 2 · Trust & safety on the open web", "warn") +
              rpFlow("Sign body + timestamp · Block private IPs", "Receiver verifies HMAC & deduplicates ID", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>signed bank check with a unique serial number</b>: the signature proves nobody forged it, the date blocks old replays, and the serial number ensures the bank never cashes the same check twice!",
              ) +
              rpCard(
                "what",
                "What Security & Verify protects against",
                "Because webhook endpoints sit on the public internet, attackers can forge fake <code>payment.succeeded</code> calls or enter internal addresses like <code>http://169.254.169.254</code> to trigger <b>SSRF (Server-Side Request Forgery)</b>. We enforce <b>TLS (Transport Layer Security)</b>, validate resolved <b>IP (Internet Protocol)</b> ranges, sign every payload using <b>HMAC (Hash-based Message Authentication Code)</b> <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> + timestamp, and include a unique <code>event_id</code> so receivers deduplicate retries safely.",
              ) +
              rpCard(
                "why",
                "Why interviewers probe this immediately",
                "Reliability without security lets attackers trigger fake shipments; retries without idempotency double-charge or double-ship orders.",
              ),
          },
        ],
      },
      text: ["Compare Reliable Delivery (Queue & Retry) and Security & Verify (HMAC + Dedup) to lock in the two core pillars."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size event throughput, log storage, worker concurrency, and retry windows",
      scene: {
        kind: "whk-sizing",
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
              rpFlow("In scope: Fan-out + Retries + HMAC + DLQ", "Target: < 500 ms ingest · At-least-once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>package weight limits and delivery hours</b> before buying a fleet of vans — clear rules keep the design laser-focused!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> register webhook <b>URLs (Uniform Resource Locators)</b> per event type, deliver signed <b>JSON (JavaScript Object Notation)</b> <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST</code> payloads over <b>TLS (Transport Layer Security)</b>, retry failures up to 24 hours, store 30-day delivery logs, and replay from a <b>DLQ (Dead Letter Queue)</b>.<br/><b>Non-functional SLA (Service Level Agreement):</b> at-least-once delivery, <b>p99 (99th percentile)</b> first-attempt dispatch under <b>500 ms (milliseconds)</b>, and strict isolation so one slow customer never stalls others.",
              ) +
              rpCard(
                "why",
                "Why strict ordering is out of scope by default",
                "Strict global ordering across retries stalls every newer event behind one failed delivery — we treat ordering as an opt-in trade-off in Step 6.",
              ),
          },
          {
            label: "2 · 10K Avg · 50K Peak",
            html: true,
            text:
              rpPill("Traffic math · Fan-out & retries", "warn") +
              rpFlow("10K events/s × ~1.5 subs → 15K deliveries/s", "5× burst + retries → ~50K peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium loudspeaker during a concert finale</b>: steady chatter averages 10,000 messages a second, but when a flash sale drops, bursts jump 5× all at once!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "• <b>Inbound events:</b> ~10,000 events/s average (≈ 864 million/day).<br/>• <b>Fan-out factor:</b> each event matches ~1.5 active webhook subscriptions on average → <b>15,000 outbound deliveries/s</b> steady.<br/>• <b>Peak traffic:</b> flash sales, billing runs, and retry waves push total outbound load to <b>~50,000 QPS (Queries Per Second)</b>.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "A single monolithic server cannot hold 50K concurrent outbound <b>HTTP (Hypertext Transfer Protocol)</b> connections — we need partitioned queues and horizontally scaled async worker pools.",
              ),
          },
          {
            label: "3 · 5 TB Logs",
            html: true,
            text:
              rpPill("30-day delivery audit storage", "info") +
              rpFlow("1.3B attempts/day (~160 GB/day compressed)", "30-day TTL retention ≈ ~5 TB total", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>30 days of shipping receipts in filing cabinets</b> while shredding older boxes automatically so the office never overflows!",
              ) +
              rpCard(
                "what",
                "Sizing delivery logs and subscription metadata",
                "• <b>Subscriptions DB (Database):</b> 1 million endpoints × 1 KB ≈ <b>1 GB (gigabytes)</b> — tiny enough to cache completely in <b>RAM (Random Access Memory)</b>!<br/>• <b>Delivery logs:</b> ~1.3 billion attempts/day × ~120 bytes compressed metadata (or ~1.5 KB raw before compression) ≈ <b>~160 GB (gigabytes)/day</b>.<br/>• <b>30-day retention with TTL (Time To Live):</b> 30 × ~160 GB ≈ <b>~5 TB (terabytes)</b> stored in time-partitioned tables or object storage.",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "Keep hot subscriptions in a fast relational <b>DB (Database)</b> + cache, and write append-only delivery logs to time-bucketed storage with automatic 30-day <b>TTL (Time To Live)</b> expiry.",
              ),
          },
          {
            label: "4 · Worker Pool",
            html: true,
            text:
              rpPill("Concurrency math · Little's Law", "ok") +
              rpFlow("50K QPS × 200 ms avg partner latency", "≈ 10,000 in-flight HTTP sockets", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant kitchen counting how many tables are occupied at once</b>: if 50 diners arrive per minute and stay 20 minutes, you need 1,000 chairs even if cooking takes 10 seconds!",
              ) +
              rpCard(
                "what",
                "Why slow partners multiply worker count",
                "By Little's Law (<code>Concurrency = QPS × Latency</code>):<br/>• At <b>50,000 QPS (Queries Per Second)</b> and <b>200 ms (milliseconds)</b> average partner response time, workers hold <code>50,000 × 0.2 = 10,000</code> simultaneous sockets.<br/>• If one slow partner hangs for <b>5,000 ms (milliseconds)</b> (5 seconds), just 2,000 req/s to them eats <b>10,000 sockets alone</b>!",
              ) +
              rpCard(
                "good",
                "Design takeaway",
                "Use non-blocking async I/O workers (Go goroutines / Node / Rust) with strict <b>5-second timeouts</b> and per-endpoint concurrency caps so one slow server never starves the fleet.",
              ),
          },
          {
            label: "5 · HMAC Signing",
            html: true,
            text:
              rpPill("Tamper-proof webhook verification", "ok") +
              rpFlow("HMAC-SHA256(secret, timestamp + '.' + body)", "Header: X-Webhook-Signature: t=...,v1=...", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stamping a <b>dated wax seal using a secret ring</b> only you and your friend own — if anyone changes a single penny or reuses an old envelope from last week, the seal fails!",
              ) +
              rpCard(
                "what",
                "How HMAC (Hash-based Message Authentication Code) works",
                "Each subscription gets a unique shared secret key. Before sending, the worker computes <code>HMAC-SHA256(secret, timestamp + '.' + raw_body)</code> using <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> and attaches it in <code>X-Webhook-Signature</code>. The receiver recomputes the hash in constant time and rejects timestamps older than 5 minutes to block replay attacks.",
              ) +
              rpCard(
                "good",
                "Zero-downtime secret rotation",
                "Support <b>dual active secrets</b> (<code>v1</code> old + new) for a 24-hour overlap window so customers can rotate compromised keys without dropping live webhooks.",
              ),
          },
          {
            label: "6 · Backoff Math",
            html: true,
            text:
              rpPill("Smart retries · Exponential backoff + jitter", "warn") +
              rpFlow("1s → 4s → 16s → 1m → 5m → 30m → 2h", "Full jitter prevents thundering herds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Waiting longer between knocks</b> when a friend is in the shower — and adding a random few seconds so ten friends do not all ring the doorbell at the exact same tick!",
              ) +
              rpCard(
                "what",
                "How retry scheduling protects both sides",
                "Retry only transient errors (<code>5xx</code>, <code>429</code>, network timeouts) — never permanent client bugs like <code>400 Bad Request</code> or <code>404 Not Found</code>. Multiply delay by <code>2^attempt</code> (capped at e.g. 2 hours) over a 24-hour window, plus <b>random jitter (±20%)</b> so thousands of failed events do not slam a recovering partner at the exact same millisecond.",
              ) +
              rpCard(
                "why",
                "When to stop retrying",
                "After ~10–12 failed attempts (or 24 hours), move the delivery to the <b>DLQ (Dead Letter Queue)</b>, alert the customer, and let them trigger one-click replay once fixed.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From interview sizing to worker concurrency, HMAC signing, and retry math",
        subtitle: "How 50K peak QPS, 5 TB logs, Little's Law, and exponential backoff lock in the architecture",
        chain: [
          "10K Avg / 50K Peak QPS",
          "1 GB Subs + 5 TB Logs",
          "10K In-Flight Sockets",
          "HMAC-SHA256 + Timestamp",
          "Exp Backoff + Jitter → DLQ",
        ],
        items: [
          {
            badge: "QPS",
            label: "10K avg → 50K peak outbound deliveries/s",
            detail: "Fan-out (~1.5 subs/event) plus bursty billing and retry waves require partitioned durable queues.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "1 GB Subscriptions DB + 5 TB 30-day Logs",
            detail: "Hot subscription routing fits in RAM; compressed audit logs expire automatically with 30-day TTL.",
            tone: "info",
          },
          {
            badge: "Workers",
            label: "10,000 concurrent async HTTP sockets",
            detail: "Little's Law proves strict 5 s timeouts and per-endpoint caps are essential against slow partners.",
            tone: "ok",
          },
          {
            badge: "Security",
            label: "HMAC-SHA256 + Timestamp + Dual-Key Rotation",
            detail: "Authenticates every payload, blocks 5-minute+ replays, and allows zero-downtime key rotation.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 50K peak QPS, 5 TB logs, worker sockets, HMAC signing, and exponential backoff."],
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
      show: ["events", "api", "subs", "queue", "worker", "signer", "retry", "dlq", "logs"],
      flows: [
        { from: "events", to: "api", kind: "request", count: 3, speed: 0.52, label: "event" },
        { from: "api", to: "subs", kind: "lookup", count: 1, speed: 0.45, label: "subs" },
        { from: "api", to: "queue", kind: "request", count: 3, speed: 0.55, label: "enqueue" },
        { from: "queue", to: "worker", kind: "request", count: 3, speed: 0.55, label: "POST" },
        { from: "worker", to: "signer", kind: "lookup", count: 2, speed: 0.5, label: "HMAC" },
        { from: "retry", to: "queue", kind: "health", count: 1, speed: 0.35, label: "backoff" },
        { from: "retry", to: "dlq", kind: "fail", count: 1, speed: 0.3, label: "exhausted" },
        { from: "api", to: "logs", kind: "health", count: 1, speed: 0.32, label: "audit" },
      ],
      explains: "worker",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Webhook Delivery Architecture — End to End",
          html: true,
          view: {
            explains: "worker",
            show: ["events", "api", "subs", "queue", "worker", "signer", "retry", "dlq", "logs"],
            flows: [
              { from: "events", to: "api", kind: "request", count: 3, speed: 0.52, label: "event" },
              { from: "api", to: "subs", kind: "lookup", count: 1, speed: 0.45, label: "subs" },
              { from: "api", to: "queue", kind: "request", count: 3, speed: 0.55, label: "enqueue" },
              { from: "queue", to: "worker", kind: "request", count: 3, speed: 0.55, label: "POST" },
              { from: "worker", to: "signer", kind: "lookup", count: 2, speed: 0.5, label: "HMAC" },
              { from: "retry", to: "queue", kind: "health", count: 1, speed: 0.35, label: "backoff" },
              { from: "retry", to: "dlq", kind: "fail", count: 1, speed: 0.3, label: "exhausted" },
              { from: "api", to: "logs", kind: "health", count: 1, speed: 0.32, label: "audit" },
            ],
          },
          text:
            rpPill("Live Blueprint · 50K peak deliveries/s", "info") +
            rpFlow("Events → Event API → Queue → Workers", "HMAC Signer + Retry Timer + DLQ + Logs", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>high-speed parcel courier hub</b>: packages enter at intake (<b>Event API</b>), clerks check destination addresses (<b>Subs DB</b>), conveyor belts sort parcels (<b>Delivery Queue</b>), couriers seal and verify addresses (<b>HMAC Signer</b>), vans deliver (<b>Delivery Workers</b>), failed stops get rescheduled (<b>Retry Timer</b>), undeliverable mail goes to holding (<b>DLQ</b>), and every scan is saved in <b>Delivery Logs</b>!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or problem</b> it brings.",
            ),
        },
        {
          id: "api",
          label: "2 · Event API",
          title: "Event API — Fast Validation, Idempotent Intake & Fan-Out",
          html: true,
          view: {
            explains: "api",
            show: ["events", "api", "subs", "queue"],
            flows: [
              { from: "events", to: "api", kind: "request", count: 3, speed: 0.52, label: "POST /events" },
              { from: "api", to: "subs", kind: "lookup", count: 1, speed: 0.45, label: "match subs" },
              { from: "api", to: "queue", kind: "request", count: 3, speed: 0.55, label: "fan-out" },
            ],
            captions: {
              api: "returns 202 Accepted fast",
            },
          },
          text:
            rpPill("Intake Layer · Fast & Decoupled", "info") +
            rpFlow("Internal service → Event API", "Validate + fan-out to Queue → 202 Accepted", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>mailroom drop-off counter</b> that stamps your parcel, checks how many branches need a copy, tosses them into the sorting chute, and hands you a receipt in 5 milliseconds!",
            ) +
            rpCard(
              "what",
              "Why we added the Event API (Application Programming Interface)",
              "It validates the <b>JSON (JavaScript Object Notation)</b> schema, assigns a globally unique <code>event_id</code>, looks up matching customer endpoints, enqueues one delivery task per subscriber, and returns <code>202 Accepted</code> immediately — keeping upstream checkout latency untouched.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without a stateless intake layer, internal services would hardcode partner <b>URLs (Uniform Resource Locators)</b> and crash whenever a customer endpoint hangs. Drawback: fan-out bursts (e.g., 1 event matching 500 endpoints) must be batched or async-expanded so intake never times out.",
            ),
        },
        {
          id: "subs",
          label: "3 · Subs DB",
          title: "Subscriptions DB — Endpoints, Event Filters & Encrypted Secrets",
          html: true,
          view: {
            explains: "subs",
            show: ["api", "subs"],
            flows: [{ from: "api", to: "subs", kind: "lookup", count: 2, speed: 0.5, label: "tenant + topic" }],
            captions: {
              subs: "~1 GB · cached in RAM",
            },
          },
          text:
            rpPill("Metadata Layer · Routing & Keys", "info") +
            rpFlow("Query (tenant_id, event_type)", "Target URLs + HMAC secrets + active status", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>receptionist's address book</b> listing every customer's mailing address, which magazines they subscribed to, and their secret wax-seal key!",
            ) +
            rpCard(
              "what",
              "Why we keep a dedicated Subscriptions DB (Database)",
              "It stores each tenant's webhook <b>URL (Uniform Resource Locator)</b>, subscribed event types (<code>payment.succeeded</code>, <code>invoice.paid</code>), encrypted signing secrets, rate limits, and enabled/disabled status. At ~1 <b>GB (gigabytes)</b> total, hot entries sit in <b>RAM (Random Access Memory)</b> cache for sub-millisecond fan-out.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Caching subscription records means a user who disables an endpoint or rotates a secret could see a brief propagation delay unless we invalidate cache keys on write (or keep dual active secrets during rotation).",
            ),
        },
        {
          id: "queue",
          label: "4 · Queue",
          title: "Durable Delivery Queue — Shock Absorber & Tenant Isolation",
          html: true,
          view: {
            explains: "queue",
            show: ["api", "queue", "worker"],
            flows: [
              { from: "api", to: "queue", kind: "request", count: 3, speed: 0.55, label: "50K/s burst" },
              { from: "queue", to: "worker", kind: "request", count: 3, speed: 0.55, label: "steady pull" },
            ],
            captions: {
              queue: "partitioned · durable disk",
            },
          },
          text:
            rpPill("Buffer Layer · Zero Event Loss", "ok") +
            rpFlow("50K/s spikes → Partitioned Queue", "Workers pull at safe per-endpoint pace", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>multi-lane airport luggage belt</b>: even when three jumbo jets unload at once, bags wait safely on separate belts instead of spilling onto the tarmac!",
            ) +
            rpCard(
              "what",
              "Why a Durable Queue is the heart of the system",
              "Persisting every delivery task to replicated disk (e.g., Kafka, Pulsar, or partitioned SQS) guarantees zero lost events if workers crash and absorbs 5× traffic spikes smoothly. Partitioning by tenant or routing slow endpoints to a separate tier prevents noisy-neighbor starvation.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds ~5–20 <b>ms (milliseconds)</b> of extra hop latency and requires careful consumer-lag monitoring; standard queues also deliver <b>at-least-once</b>, meaning workers must send unique <code>event_id</code> headers so receivers handle duplicates cleanly.",
            ),
        },
        {
          id: "signer",
          label: "5 · Signer",
          title: "HMAC Signer & SSRF Guard — Proving Identity & Blocking Internal IPs",
          html: true,
          view: {
            explains: "signer",
            show: ["queue", "worker", "signer"],
            flows: [
              { from: "queue", to: "worker", kind: "request", count: 2, speed: 0.52 },
              { from: "worker", to: "signer", kind: "lookup", count: 3, speed: 0.58, label: "sign + check IP" },
            ],
            captions: {
              signer: "HMAC-SHA256 + SSRF proxy",
            },
          },
          text:
            rpPill("Security Layer · Auth & Network Guard", "warn") +
            rpFlow("Resolve DNS → Block private IP", "Sign HMAC-SHA256(secret, t + body) → TLS POST", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>security checkpoint at a post office exit</b>: it stamps the official wax seal on the envelope AND checks the map to make sure the courier is not accidentally being tricked into walking inside the bank's own vault!",
            ) +
            rpCard(
              "what",
              "Why workers run HMAC signing and SSRF (Server-Side Request Forgery) checks",
              "• <b>HMAC (Hash-based Message Authentication Code) SHA-256 (Secure Hash Algorithm 256-bit):</b> signs <code>timestamp.body</code> with the tenant's secret so receivers verify authenticity and block replay attacks.<br/>• <b>SSRF Guard:</b> routes outbound traffic through a dedicated egress proxy that resolves <b>DNS (Domain Name System)</b> at connect time and blocks private/metadata <b>IP (Internet Protocol)</b> ranges (<code>10.0.0.0/8</code>, <code>127.0.0.1</code>, <code>169.254.169.254</code>) and disables unsafe redirects.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Routing all outbound <b>HTTP (Hypertext Transfer Protocol)</b> calls through an isolated egress proxy and verifying <b>TLS (Transport Layer Security)</b> certificates adds a small latency overhead and extra proxy fleet capacity to scale.",
            ),
        },
        {
          id: "retry",
          label: "6 · Retry",
          title: "Retry Timer — Exponential Backoff + Jitter Without Blocking Live Traffic",
          html: true,
          view: {
            explains: "retry",
            show: ["queue", "worker", "retry", "logs"],
            flows: [
              { from: "queue", to: "worker", kind: "request", count: 2, speed: 0.52, label: "503 fail" },
              { from: "retry", to: "queue", kind: "health", count: 2, speed: 0.42, label: "1s → 4s → 16s" },
              { from: "retry", to: "logs", kind: "health", count: 1, speed: 0.35, label: "log attempt" },
            ],
            captions: {
              retry: "delayed buckets · jitter",
            },
          },
          text:
            rpPill("Resilience Layer · Non-Blocking Retries", "ok") +
            rpFlow("5xx / timeout → Schedule next_attempt_at", "Re-enqueue when timer fires (up to 24h)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>snooze tray beside a busy cashier</b>: if a customer's card network blips, you set their slip on a 1-minute timer tray instead of freezing the entire checkout line!",
            ) +
            rpCard(
              "what",
              "Why we use a separate Retry Timer / Delay Queue",
              "Workers must <i>never</i> sleep in memory waiting 5 minutes to retry — that would lock up worker threads and lose retries on restart. Instead, failed deliveries are placed in delayed retry buckets (or a time-indexed scheduler DB) with <b>exponential backoff + random jitter</b>, and re-enqueued only when due.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Retrying failed events out-of-band means a newer event can arrive before an older retried event (breaking strict arrival order), and large partner outages can accumulate millions of pending retry timers.",
            ),
        },
        {
          id: "dlq",
          label: "7 · DLQ",
          title: "Dead Letter Queue & Delivery Logs — Safe Exhaustion & One-Click Replay",
          html: true,
          view: {
            explains: "dlq",
            show: ["worker", "retry", "dlq", "logs"],
            flows: [
              { from: "worker", to: "dlq", kind: "fail", count: 1, speed: 0.38, label: "4xx / tripped" },
              { from: "retry", to: "dlq", kind: "fail", count: 2, speed: 0.38, label: "after 24h" },
              { from: "retry", to: "logs", kind: "health", count: 2, speed: 0.38, label: "30-day audit" },
            ],
            captions: {
              dlq: "alert + manual replay",
              logs: "status + latency + body",
            },
          },
          text:
            rpPill("Safety Net · Zero Silent Drops", "bad") +
            rpFlow("Max retries hit → DLQ + Alert", "Customer fixes server → Replay batch", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>post office “held for pickup” shelf</b>: after ten failed delivery attempts, they do not burn the package — they text you a notice and hold it safely until you come claim it!",
            ) +
            rpCard(
              "what",
              "Why a DLQ (Dead Letter Queue) + Delivery Logs are mandatory",
              "Once an endpoint fails for 24 hours (or trips a circuit breaker), retrying forever wastes fleet capacity. Moving exhausted events into a durable <b>DLQ (Dead Letter Queue)</b> triggers an alert email/Slack notification and lets the developer inspect exact <b>HTTP (Hypertext Transfer Protocol)</b> status codes in <b>Delivery Logs</b> and replay missed events in one click.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Storing full failed payloads for days consumes extra storage, and replaying 100,000 backlogged DLQ events at once can DDoS the customer's freshly recovered server unless replay is rate-limited!",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Webhook Delivery system diagram",
        subtitle: "Every component from internal event to signed HTTP POST, retries, and DLQ replay",
        chain: [
          "Event Sources (50K/s)",
          "Event API + Subs DB",
          "Durable Delivery Queue",
          "Workers + HMAC/SSRF",
          "Retry Timer (Backoff)",
          "DLQ + 30-Day Logs",
        ],
        items: [
          {
            badge: "Intake",
            label: "Event API + Subscriptions DB",
            detail: "Validates events, matches active tenant URLs from cached metadata, and returns 202 Accepted fast.",
            tone: "info",
          },
          {
            badge: "Queue",
            label: "Partitioned Durable Delivery Queue",
            detail: "Buffers 50K peak QPS bursts on replicated disk and isolates slow tenants from healthy ones.",
            tone: "ok",
          },
          {
            badge: "Security",
            label: "HMAC-SHA256 Signer + SSRF Egress Proxy",
            detail: "Signs every payload with secret + timestamp and blocks private/internal IP ranges at connect time.",
            tone: "warn",
          },
          {
            badge: "Retry",
            label: "Exponential Backoff Timer + Jitter",
            detail: "Schedules transient 5xx/timeout retries off-thread for up to 24 hours without blocking live workers.",
            tone: "ok",
          },
          {
            badge: "Safety",
            label: "DLQ (Dead Letter Queue) + 30-Day Audit Logs",
            detail: "Alerts developers on exhausted deliveries and supports rate-limited replay once fixed.",
            tone: "bad",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Evolve from brittle direct calls to a secure, isolated, replayable platform",
      scene: {
        kind: "whk-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Direct Call",
            html: true,
            text:
              rpPill("Stage 1 · Naive synchronous webhook", "bad") +
              rpFlow("Checkout Service → HTTP POST partner", "Partner hangs 30s → Checkout freezes!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>waiter refusing to serve any other table</b> until a customer who stepped outside answers their phone — one distracted diner grinds the whole restaurant to a halt!",
              ) +
              rpCard(
                "what",
                "Why synchronous direct calls fail in production",
                "Calling a customer's webhook <b>URL (Uniform Resource Locator)</b> directly inside your payment or order-creation <b>API (Application Programming Interface)</b> couples your uptime to their uptime. If their server takes 20 seconds or crashes, your thread pool fills up and your own checkout starts failing — a classic cascading failure.",
              ) +
              rpCard(
                "bad",
                "Two immediate failures",
                "1) Slow partners destroy your <b>p99 (99th percentile)</b> latency. 2) If your server restarts mid-call, the webhook event vanishes forever.",
              ),
          },
          {
            label: "2 · Durable Queue",
            html: true,
            text:
              rpPill("Stage 2 · Async ingestion + worker pool", "ok") +
              rpFlow("Event API → Durable Queue (202 OK)", "Async workers dispatch HTTP POSTs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>kitchen order ticket rail</b> between cashiers and chefs — cashiers keep ringing up orders at top speed while cooks work steadily through the tickets!",
              ) +
              rpCard(
                "what",
                "How a durable queue + async workers fix Stage 1",
                "Your core service writes the event to the Event <b>API (Application Programming Interface)</b>, which persists delivery jobs into a partitioned durable queue (Kafka / SQS) and replies <code>202 Accepted</code> in ~10 <b>ms (milliseconds)</b>. Stateless async delivery workers pull jobs, send <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST</code> requests with a strict <b>5-second timeout</b>, and scale horizontally with queue lag.",
              ) +
              rpCard(
                "good",
                "Immediate win",
                "Zero lost events on worker crashes, and your core product latency stays fast even when dozens of customer servers go offline.",
              ),
          },
          {
            label: "3 · HMAC + SSRF",
            html: true,
            text:
              rpPill("Stage 3 · Production security boundary", "warn") +
              rpFlow("Egress Proxy (SSRF block) + HMAC-SHA256", "Verified HTTPS POST · Zero internal leaks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>armored delivery van with GPS geofencing</b>: it stamps a tamper-proof seal on every parcel AND automatically locks its wheels if anyone types an internal company vault as the delivery address!",
              ) +
              rpCard(
                "what",
                "Hardening outbound webhooks against attackers",
                "• <b>HMAC (Hash-based Message Authentication Code) SHA-256 (Secure Hash Algorithm 256-bit):</b> sign <code>t=timestamp,v1=hmac(secret, timestamp + '.' + body)</code> so partners reject forged requests and 5-minute+ replays.<br/>• <b>SSRF (Server-Side Request Forgery) defense:</b> force <b>TLS (Transport Layer Security)</b> (HTTPS only), disable 3xx redirects, and route calls through a dedicated egress proxy that blocks private/loopback/cloud-metadata <b>IPs (Internet Protocol)</b> after <b>DNS (Domain Name System)</b> resolution (preventing DNS rebinding).",
              ) +
              rpCard(
                "good",
                "Why DNS-rebinding protection matters",
                "Checking the URL only when saved is not enough — an attacker can point their domain to a public IP during registration and switch it to <code>169.254.169.254</code> right before delivery!",
              ),
          },
          {
            label: "4 · Exp Backoff",
            html: true,
            text:
              rpPill("Stage 4 · Resilient retries", "ok") +
              rpFlow("5xx / Timeout → Delay buckets + jitter", "1s → 4s → 16s → 1m → 5m → 30m → 2h", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Redialing a busy helpline with growing pauses</b> instead of mashing redial 100 times a second and making the busy line even worse!",
              ) +
              rpCard(
                "what",
                "Non-blocking exponential backoff with jitter",
                "When a partner returns <code>500</code>, <code>502</code>, <code>503</code>, <code>429</code>, or times out, the worker records the attempt in Delivery Logs and schedules the next retry into a delayed queue/timer bucket with <code>delay = base × 2^n ± 20% jitter</code>. Permanent errors like <code>400</code> or <code>410 Gone</code> skip retries immediately.",
              ) +
              rpCard(
                "why",
                "Honoring Retry-After headers",
                "If a partner replies <code>HTTP 429 Too Many Requests</code> with a <code>Retry-After: 60</code> header, respect their hint so you cooperate with their rate limiter.",
              ),
          },
          {
            label: "5 · Circuit Breaker",
            html: true,
            text:
              rpPill("Stage 5 · Isolate broken endpoints", "warn") +
              rpFlow("Partner fails 90%+ → Open circuit breaker", "Pause flood · Half-open canary probes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>home electrical breaker tripping</b> when one toaster shorts out — the rest of the house keeps power, and you test one gentle switch later to see if the toaster is fixed!",
              ) +
              rpCard(
                "what",
                "Protecting your fleet from a dead partner",
                "If a large customer's endpoint goes completely down for 3 hours, sending 5,000 req/s that each hang for 5 seconds wastes 25,000 sockets! A <b>per-endpoint circuit breaker</b> tracks recent failure rate: once failures cross e.g. 90% over 1 minute, it trips <b>Open</b>, parks new events straight into the retry/delay tier, and sends 1 <b>Half-Open</b> probe every few minutes to detect recovery.",
              ) +
              rpCard(
                "good",
                "Eliminates noisy-neighbor meltdowns",
                "Healthy tenants keep getting sub-second deliveries even while a major partner is completely offline.",
              ),
          },
          {
            label: "6 · DLQ & Replay",
            html: true,
            text:
              rpPill("Stage 6 · Exhaustion, alerts & replay", "info") +
              rpFlow("24h exhausted → DLQ + Developer Alert", "Endpoint fixed → Rate-limited Replay", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>DVR recording missed shows while your TV was unplugged</b> — once you plug it back in, you can play them back at normal speed instead of flashing all 100 episodes at once!",
              ) +
              rpCard(
                "what",
                "Closing the loop with DLQ (Dead Letter Queue) & Replay",
                "After 24 hours of failed retries, events land in the <b>DLQ (Dead Letter Queue)</b> and we auto-disable repeatedly dead endpoints (e.g., 3 days of 100% failures) after emailing the customer. From the developer dashboard, they inspect failed <b>HTTP (Hypertext Transfer Protocol)</b> responses in the 30-day audit log and click <b>Replay</b>, which feeds events back through a rate-limited queue.",
              ) +
              rpCard(
                "good",
                "Why rate-limited replay is a senior touch",
                "Dumping 50,000 backlogged events in 1 second would knock the customer's freshly restarted server right back offline!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Six-stage evolution of a production Webhook Delivery architecture",
        subtitle: "From brittle direct calls to durable queues, HMAC/SSRF security, circuit breakers, and DLQ replay",
        chain: [
          "Durable Queue (202 OK)",
          "HMAC-SHA256 + SSRF Proxy",
          "Exp Backoff + Jitter",
          "Per-Endpoint Breaker",
          "DLQ + Throttled Replay",
        ],
        items: [
          {
            badge: "Decouple",
            label: "Event API → Durable Queue → Async Workers",
            detail: "Protects core checkout latency and guarantees zero event loss when workers or partners crash.",
            tone: "ok",
          },
          {
            badge: "Security",
            label: "HMAC-SHA256 + Dedicated SSRF Egress Proxy",
            detail: "Proves webhook authenticity with timestamped signatures and blocks internal IP/metadata leaks.",
            tone: "warn",
          },
          {
            badge: "Resilience",
            label: "Exponential Backoff + Per-Endpoint Circuit Breaker",
            detail: "Retries transient errors smoothly and trips open on dead endpoints to save worker sockets.",
            tone: "ok",
          },
          {
            badge: "Recovery",
            label: "DLQ (Dead Letter Queue) + Rate-Limited Replay",
            detail: "Alerts customers on exhausted events and replays backlogs gently once their endpoint recovers.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to evolve from direct calls to durable queues, HMAC + SSRF defense, backoff, circuit breakers, and DLQ replay."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four hard trade-offs interviewers probe at high scale",
      scene: {
        kind: "whk-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · At-Least-Once",
            html: true,
            text:
              rpPill("Delivery semantics · Idempotency", "ok") +
              rpFlow("Partner crashes after DB commit, before 200 OK", "Retry sends same event_id → Receiver deduplicates", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>invoice with a printed invoice number</b>: if the vendor emails the PDF twice by mistake, accounting checks the invoice number and pays it only once!",
              ) +
              rpCard(
                "what",
                "Why true “exactly-once” over HTTP is impossible",
                "Across the public internet, a partner can process your webhook and commit to their <b>DB (Database)</b>, then lose the network packet carrying <code>HTTP 200 OK</code>. Our worker sees a timeout and retries. Therefore, every production webhook system guarantees <b>at-least-once delivery</b> and attaches a unique <code>event_id</code> (e.g., <code>evt_9xK2</code>) so receivers store processed IDs with a <b>TTL (Time To Live)</b> (e.g., 24–72h) for idempotency.",
              ) +
              rpCard(
                "why",
                "What if we used at-most-once instead?",
                "Fire-and-forget drops paid orders whenever a 1-second network blip happens — unacceptable for billing or fulfillment.",
              ),
          },
          {
            label: "2/4 · Per-Tenant Queues",
            html: true,
            text:
              rpPill("Multi-tenant fairness · Noisy neighbor", "warn") +
              rpFlow("Shared FIFO queue → 1 slow tenant stalls all", "Per-tenant virtual queues / slow-lane tier", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Separate express checkout lanes at a supermarket</b>: if one shopper has 200 coupons and takes 15 minutes, other shoppers still breeze through in 10 seconds!",
              ) +
              rpCard(
                "what",
                "Solving the noisy-neighbor problem",
                "In a single shared queue, one enterprise customer generating 20,000 events/s to a slow 3-second endpoint fills the queue and delays tiny startups by minutes. Instead of creating 1 million physical Kafka topics (which explodes metadata), use <b>tiered queues</b> (fast lane vs slow/retry lane) plus <b>fair weighted round-robin scheduling</b> and per-endpoint concurrency caps.",
              ) +
              rpCard(
                "good",
                "Best of both worlds",
                "Small tenants keep sub-second delivery while huge bursts stay cleanly isolated without operating a million brokers.",
              ),
          },
          {
            label: "3/4 · Strict Ordering",
            html: true,
            text:
              rpPill("Ordering vs Throughput trade-off", "info") +
              rpFlow("Strict per-entity FIFO → Head-of-line blocking", "Unordered + version/timestamp → Fast & resilient", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Numbered status letters</b> (“Step 2: Shipped” vs “Step 1: Paid”): even if Letter 2 arrives five seconds early, the reader checks the version number and knows the latest state without freezing the whole mailbox!",
              ) +
              rpCard(
                "what",
                "Why strict ordering is expensive across retries",
                "If <code>order.created</code> fails and waits 5 minutes to retry, strict ordering must pause <code>order.paid</code> and <code>order.shipped</code> behind it (head-of-line blocking). Most platforms default to <b>best-effort unordered delivery</b> and include an increasing <code>sequence_number</code> or <code>updated_at</code> timestamp — or offer opt-in per-entity FIFO queues only when a customer explicitly accepts slower failure recovery.",
              ) +
              rpCard(
                "why",
                "Thin vs Fat payloads tie-in",
                "Sending a thin payload (just <code>event_id</code> + <code>order_id</code>) lets the receiver fetch the latest state from your <b>API (Application Programming Interface)</b>, eliminating out-of-order stale overwrites!",
              ),
          },
          {
            label: "4/4 · Replay & Audit",
            html: true,
            text:
              rpPill("Observability · Developer trust", "info") +
              rpFlow("Log every attempt (status, latency, headers)", "30-day retention + throttled batch replay", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>package tracking timeline</b> showing every scan (“Arrived 2:01 PM · Gate closed 2:02 PM · Delivered 2:06 PM”) so nobody has to guess what went wrong!",
              ) +
              rpCard(
                "what",
                "Designing 30-day logs and safe replay at 5 TB scale",
                "Write attempt logs asynchronously (off the hot delivery path!) to a time-partitioned store (e.g., ClickHouse, Cassandra, or partitioned Postgres + S3 cold archive) with automatic 30-day <b>TTL (Time To Live)</b>. Mask sensitive fields or encrypt payloads at rest, and always <b>rate-limit DLQ (Dead Letter Queue) replays</b> per endpoint so recovery never triggers a self-inflicted outage.",
              ) +
              rpCard(
                "bad",
                "Common mistake",
                "Storing full 100 KB payloads synchronously in the primary transactional <b>DB (Database)</b> — that bloats indexes and slows down live fan-out.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four high-scale trade-offs in Webhook Delivery design",
        subtitle: "Idempotency, multi-tenant fairness, ordering vs head-of-line blocking, and safe replay",
        chain: [
          "At-Least-Once + event_id",
          "Fast/Slow Tiered Queues",
          "Unordered + Version #",
          "30-Day Logs + Throttled Replay",
        ],
        items: [
          {
            badge: "Semantics",
            label: "At-Least-Once Delivery + Idempotent Receivers",
            detail: "Every payload carries a unique event_id so retries after lost 200 OK responses never cause double-processing.",
            tone: "ok",
          },
          {
            badge: "Fairness",
            label: "Tiered Queues + Per-Endpoint Concurrency Caps",
            detail: "Stops one slow or bursty tenant from starving thousands of healthy SaaS customers.",
            tone: "warn",
          },
          {
            badge: "Ordering",
            label: "Unordered Default + Sequence/Timestamp (Opt-in FIFO)",
            detail: "Avoids head-of-line blocking during retries while letting receivers ignore stale out-of-order updates.",
            tone: "info",
          },
          {
            badge: "Audit",
            label: "Async 30-Day Audit Logs + Rate-Limited Replay",
            detail: "Gives developers full debugging visibility without slowing down hot delivery workers.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare at-least-once semantics, per-tenant queues, strict ordering, and audit/replay trade-offs one decision at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right webhook delivery setup for 4 real-world workloads",
      scene: {
        kind: "whk-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Payment Alerts",
            html: true,
            text:
              rpPill("Best fit: At-Least-Once + HMAC + 24h Retries + DLQ", "ok") +
              rpFlow("payment.succeeded → Signed POST + event_id", "Zero missed charges · Safe idempotent retry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>certified bank wire receipt</b>: it must never be lost, must carry an unforgeable signature, and has a unique transaction ID so the merchant never credits the same payment twice!",
              ) +
              rpCard(
                "what",
                "Why financial webhooks prioritize durability and verification",
                "For Stripe-style payment notifications, missing one <code>charge.succeeded</code> event means a paid customer never gets their order. Combine durable queue persistence, <b>HMAC (Hash-based Message Authentication Code)</b> <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> signatures with 5-minute replay windows, 24-hour exponential backoff, a <b>DLQ (Dead Letter Queue)</b>, and mandatory receiver deduplication on <code>event_id</code>.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never skip signature verification or use fire-and-forget delivery for money-moving events.",
              ),
          },
          {
            label: "High-Volume SaaS",
            html: true,
            text:
              rpPill("Best fit: Partitioned Queue + Batching + Async Logs", "info") +
              rpFlow("50K/s SaaS events → Partitioned async pool", "Optional batching + compressed 30-day logs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Loading 50 small letters into one express mailbag</b> instead of sending 50 separate motorcycles to the exact same office building!",
              ) +
              rpCard(
                "what",
                "Scaling high-throughput SaaS (Software as a Service) webhooks",
                "High-volume <b>SaaS (Software as a Service)</b> platforms (like GitHub, Shopify, or analytics tools) handle huge bursts of repository pushes or inventory updates. Scale horizontally with partitioned queues, non-blocking worker pools, optional <b>micro-batching</b> (e.g., up to 50 events or 100 <b>ms (milliseconds)</b> per <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST</code> for consenting partners), and asynchronous compressed log writes.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Keep single-event payloads as the default for small integrations, and offer batched webhook delivery as an opt-in tier for enterprise high-volume consumers.",
              ),
          },
          {
            label: "Multi-Tenant Isolation",
            html: true,
            text:
              rpPill("Best fit: Fast/Slow Lanes + Circuit Breakers", "warn") +
              rpFlow("Slow tenant → Slow-lane queue + concurrency cap", "Healthy tenants stay < 500 ms p99", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Airport security moving a traveler with five oversized bags to a side inspection desk</b> so the main line keeps flowing smoothly for everyone else!",
              ) +
              rpCard(
                "what",
                "Stopping one broken customer from hurting thousands",
                "When hosting 100,000+ tenant endpoints, several customers are <i>always</i> down or timing out at any given minute. Enforce strict <b>5-second timeouts</b>, per-endpoint in-flight concurrency caps, automatic demotion to a <b>slow/retry lane</b>, and per-endpoint <b>circuit breakers</b> so healthy tenants never feel a neighbor's outage.",
              ) +
              rpCard(
                "good",
                "Extra operational win",
                "Auto-disable endpoints that fail 100% of deliveries for 72 consecutive hours (after sending warning emails) so abandoned dev URLs stop burning fleet capacity.",
              ),
          },
          {
            label: "Strict Security",
            html: true,
            text:
              rpPill("Best fit: SSRF Proxy + Thin Payload + Dual Keys", "info") +
              rpFlow("Thin event_id payload + HMAC + Egress Proxy", "Partner fetches sensitive data over auth API", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank texting “You have a new secure message — log in to read it”</b> instead of putting your full account balance inside an unencrypted text!",
              ) +
              rpCard(
                "what",
                "Hardening regulated healthcare or fintech webhooks",
                "When payloads contain sensitive PII or financial data, send <b>thin webhooks</b> containing only <code>event_id</code> and resource ID so the receiver fetches full details over an authenticated <b>TLS (Transport Layer Security)</b> <b>API (Application Programming Interface)</b>. Pair with <b>HMAC (Hash-based Message Authentication Code)</b> + dual-key rotation, static allowlisted egress <b>IPs (Internet Protocol)</b>, and strict <b>SSRF (Server-Side Request Forgery)</b> blocking.",
              ) +
              rpCard(
                "why",
                "Bonus benefit of thin payloads",
                "Fetching current state from your API also guarantees the partner reads the latest version even if two webhooks arrive out of order.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how queues, HMAC security, isolation lanes, and thin payloads adapt to different workloads."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "whk-interview",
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
              rpFlow("Event API → Durable Queue → Async Workers", "HMAC + SSRF Proxy + Backoff + Breaker + DLQ", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing a courier network in four beats</b>: drop off fast at intake (Queue), seal and check the address (HMAC + SSRF), retry closed doors smartly (Backoff + Breaker), and hold failed mail for replay (DLQ)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A webhook delivery platform must decouple event creation from untrusted external endpoints. Internal services post events to a stateless Event <b>API (Application Programming Interface)</b>, which matches cached subscriptions, enqueues delivery jobs onto a partitioned durable queue, and returns <code>202 Accepted</code> immediately. Non-blocking async workers pull jobs, sign each <b>JSON (JavaScript Object Notation)</b> payload with <b>HMAC (Hash-based Message Authentication Code)</b> <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> + timestamp, and dispatch over <b>TLS (Transport Layer Security)</b> through an <b>SSRF (Server-Side Request Forgery)</b>-protected egress proxy with strict 5-second timeouts. Failures retry off-thread with exponential backoff + jitter, per-endpoint circuit breakers isolate slow partners, and exhausted deliveries land in a replayable <b>DLQ (Dead Letter Queue)</b> with 30-day audit logs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Covers durability, security, multi-tenant isolation, and operational recovery cleanly in 30 seconds.",
              ),
          },
          {
            label: "Q1 · Partner Down",
            html: true,
            text:
              rpPill("Follow-up 1 · Outage resilience", "warn") +
              rpFlow("5xx / timeout → Exp Backoff + Jitter + Breaker", "24h limit → DLQ + Alert + Throttled Replay", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>courier pausing deliveries to a flooded street</b>, checking once in a while if the road reopened, and holding parcels safely at the depot until the owner clicks replay!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When a partner's server goes down, I never block live workers or sleep in memory. Failed transient deliveries move to delayed retry buckets using exponential backoff plus random jitter over 24 hours. If failure rates cross a threshold, a per-endpoint circuit breaker trips open so we stop wasting sockets and only send periodic canary probes. After 24 hours, events move to a <b>DLQ (Dead Letter Queue)</b>, we alert the customer, and once they recover we offer rate-limited replay so we do not knock them right back down.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Retrying in a tight loop inside the worker thread — that exhausts the worker pool and DDoSes the recovering partner.",
              ),
          },
          {
            label: "Q2 · Duplicate Event",
            html: true,
            text:
              rpPill("Follow-up 2 · At-least-once & idempotency", "ok") +
              rpFlow("Lost 200 OK → Retry with same event_id", "Receiver deduplicates via unique event_id store", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Numbering every check</b>: even if the same check arrives twice, the bank checks its ledger of processed serial numbers and pays it only once!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Because a partner can commit an update and crash before their <code>HTTP 200 OK</code> reaches us, true exactly-once delivery over <b>HTTP (Hypertext Transfer Protocol)</b> is impossible. Instead, we guarantee <b>at-least-once delivery</b> and include a globally unique, immutable <code>event_id</code> (and delivery attempt ID) in every payload and header. On the receiver side, they record processed <code>event_id</code>s in a database or Redis set with a <b>TTL (Time To Live)</b> (e.g., 72 hours) inside the same transaction so duplicate retries are safely ignored.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand distributed network ambiguity and why idempotency must be enforced end-to-end.",
              ),
          },
          {
            label: "Q3 · Fake Request",
            html: true,
            text:
              rpPill("Follow-up 3 · Security & SSRF", "bad") +
              rpFlow("HMAC-SHA256(secret, t + body) + 5m window", "Constant-time verify + Egress SSRF IP block", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>dated wax seal checked in a locked room</b>: only the true sender knows the secret stamp, expired envelopes are tossed out, and nobody can trick the courier into entering private rooms!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To block forged webhooks, we assign every endpoint a unique secret and send an <code>X-Webhook-Signature</code> header computed as <b>HMAC (Hash-based Message Authentication Code)</b> <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> over <code>timestamp + '.' + raw_body</code>. Receivers verify the signature using a constant-time comparison and reject timestamps older than 5 minutes to prevent replay attacks, with dual-key support for zero-downtime secret rotation. On our own egress side, we enforce <b>TLS (Transport Layer Security)</b> and block private/metadata <b>IPs (Internet Protocol)</b> at connect time to prevent <b>SSRF (Server-Side Request Forgery)</b> and <b>DNS (Domain Name System)</b> rebinding.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning constant-time comparison (against timing attacks) and DNS-rebinding SSRF defense immediately stands out.",
              ),
          },
          {
            label: "Q4 · Slow Endpoint",
            html: true,
            text:
              rpPill("Follow-up 4 · Noisy-neighbor isolation", "info") +
              rpFlow("5s timeout + per-endpoint concurrency cap", "Demote to slow-lane queue → Zero SPOF impact", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Moving a slow truck into the climbing lane</b> on a highway so ambulances and regular cars still cruise at full speed!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“By Little's Law, one endpoint taking 5 seconds at 2,000 req/s hogs 10,000 sockets and can starve everyone else in a shared queue — turning a single slow tenant into a fleet-wide <b>SPOF (Single Point of Failure)</b>. I defend in three layers: enforce strict 5-second timeouts, cap max in-flight concurrency per endpoint, and automatically route consistently slow or failing endpoints onto a separate slow-lane/retry queue tier so fast tenants keep sub-500 <b>ms (milliseconds)</b> <b>p99 (99th percentile)</b> delivery.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Suggesting one physical Kafka topic per customer — at 100,000+ tenants, that overwhelms cluster metadata; tiered queues + per-tenant fairness caps scale far cleaner.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Webhook Delivery pitch and all 4 interview follow-up questions on outages, duplicates, security, and slow endpoints."],
      learned: 5,
    }),
  ],
};
