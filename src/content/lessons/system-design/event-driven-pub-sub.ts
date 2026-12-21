import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Event-Driven Architecture & Pub/Sub Brokers (CMP010).
 * Follows the approved Proxies & API Gateway / Monolith vs Microservices gold standard:
 *   1 Broker shapes      · Work Queue vs Pub/Sub Topic vs Retained Log (promoteMoment + analogies)
 *   2 Announce vs Call   · Live PrepFlow (autoPlay: true, promoteFocus, View full flow modal)
 *   3 Fan-out & lag      · Interactive 3-lane subscriber board (Email, Inventory DOWN, Analytics)
 *   4 Event risks        · 3 Problem vs Fix comparisons (Duplicates, Ordering, Schema)
 *   5 Choose             · Unified white comic PrepCompare (promoted: true)
 *   6 Interview answer   · Reusable InterviewAnswerScene (whiteboard sketch, 30s pitch, follow-ups, say/avoid)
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

const exchanges = {
  query: {
    name: "Direct call (Query)",
    caller: "Cart page",
    service: "Pricing svc",
    messages: [
      { direction: "send", label: "GET /price?sku=42 · waiting for reply" },
      { direction: "receive", label: "₹1,200 · shopper sees it right now" },
    ],
    takeaway: "Use a direct call whenever the caller needs an answer right now before continuing.",
  },
  fanout: {
    name: "Pub/Sub fan-out",
    caller: "Orders svc",
    service: "Broker → Email, Stock, Stats",
    messages: [
      { direction: "send", label: "Publish OrderPlaced · ~5 ms, no wait" },
      { direction: "receive", label: "Each subscriber gets its own copy and acks alone" },
    ],
    takeaway: "Orders finishes fast. A slow subscriber lags only itself—never the checkout button.",
  },
  work: {
    name: "Work queue",
    caller: "Upload svc",
    service: "Resize queue → 3 workers",
    messages: [
      { direction: "send", label: "ResizeImage · job #77" },
      { direction: "receive", label: "Exactly ONE worker picks up job #77" },
    ],
    takeaway: "Workers share the workload. Pub/sub would resize the exact same photo 3 times!",
  },
  log: {
    name: "Retained log",
    caller: "New Audit svc",
    service: "orders log (offset 0)",
    messages: [
      { direction: "send", label: "Read from offset 0" },
      { direction: "receive", label: "Every OrderPlaced since launch, in order per key" },
    ],
    takeaway: "A log keeps history so brand-new services can rewind and replay past events.",
  },
} satisfies Record<string, ExchangeDiagram>;

export const eventDrivenLesson: Lesson = {
  slug: "event-driven-pub-sub",
  title: "Event-Driven & Pub/Sub",
  subtitle: "Announce facts, let consumers decide — how topics, queues, and logs decouple services cleanly.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "order", label: "Orders svc", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "broker", label: "OrderPlaced", sub: "Pub/Sub topic", shape: "hex", color: "lb", icon: "server", u: 7, v: 4, size: 1.12 },
    { id: "email", label: "Email svc", shape: "hex", color: "server", icon: "server", u: 16, v: -1, size: 0.88 },
    { id: "inv", label: "Stock svc", shape: "hex", color: "server", icon: "server", u: 16, v: 4, size: 0.88 },
    { id: "ana", label: "Stats svc", shape: "hex", color: "server", icon: "server", u: 16, v: 9, size: 0.88 },
    { id: "fraud", label: "Fraud svc", shape: "hex", color: "server", icon: "server", u: 16, v: 14, size: 0.88 },
  ],
  links: [
    { a: "order", b: "email", branch: true },
    { a: "order", b: "inv" },
    { a: "order", b: "ana", branch: true },
    { a: "broker", b: "order" },
    { a: "broker", b: "email", branch: true },
    { a: "broker", b: "inv" },
    { a: "broker", b: "ana", branch: true },
    { a: "broker", b: "fraud", branch: true },
  ],
  metricsSpec: [
    { id: "addr", label: "Producer knows", icon: "server" },
    { id: "wait", label: "Producer wait", icon: "timer" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Tell a Work Queue, Pub/Sub Topic, and Retained Log apart instantly",
    "Explain why announcing OrderPlaced keeps producers fast and unchanged",
    "Trace how a down subscriber lags alone without blocking anyone else",
    "Fix the 3 real delivery risks: duplicates, ordering, and schema changes",
    "Tell Commands (ask/can fail), Events (past-tense facts), and Queries apart",
  ],
  steps: [
    base({
      short: "Broker shapes",
      tag: "PROBLEM",
      title: "Three ways a broker delivers messages",
      scene: {
        kind: "pubsub-shapes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Delivery patterns",
        moments: [
          {
            label: "Work Queue",
            html: true,
            text:
              rpPill("1 message → 1 worker", "info") +
              rpFlow("Upload app", "Worker B only gets #77") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>take-a-number deli counter</b>. When ticket #77 is called, <b>one</b> clerk serves it—not all three clerks making three identical sandwiches!",
              ) +
              rpCard(
                "what",
                "What it is",
                "A shared job line (like <b>SQS</b> or <b>RabbitMQ</b>). Many identical workers pull jobs so each task runs <b>once</b>, sharing heavy work.",
              ) +
              rpCard("why", "When to use it", "Resizing uploaded photos, sending PDF invoices, or crunching background jobs in parallel."),
          },
          {
            label: "Pub/Sub Topic",
            html: true,
            text:
              rpPill("1 fact → every subscriber", "ok") +
              rpFlow("Orders svc", "Email + Stock + Stats", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>school PA announcement</b>. The principal says <i>'Lunch is ready!'</i> once—students, teachers, and kitchen staff all hear their own copy and react differently.",
              ) +
              rpCard(
                "what",
                "What it is",
                "The sender publishes one fact (<code>OrderPlaced</code>) to a <b>topic</b> (like <b>SNS</b>, <b>Google Pub/Sub</b>, or <b>NATS</b>). Every subscriber gets its <b>own independent copy</b>.",
              ) +
              rpCard("good", "Big win", "Want a new Fraud service next month? It just subscribes—<b>zero changes</b> to Orders svc."),
          },
          {
            label: "Retained Log",
            html: true,
            text:
              rpPill("Replayable history", "warn") +
              rpFlow("Append #0..#4", "New reader replays from #0", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>DVR recording</b> of a live match. One friend watches live at minute 90, while another arrives late and hits rewind to minute 0.",
              ) +
              rpCard(
                "what",
                "What it is",
                "An append-only numbered tape (like <b>Kafka</b> or <b>Redpanda</b>). Messages stay saved for days or weeks so each consumer keeps its own bookmark (<i>offset</i>).",
              ) +
              rpCard("bad", "Trade-off", "More disk storage and you must stay compatible with older message formats when replaying."),
          },
        ],
      },
      text: ["Pick a broker pattern to see who gets each message."],
      learned: 1,
    }),
    base({
      short: "Announce vs Call",
      tag: "TECHNIQUE",
      title: "Call every service, or announce one fact?",
      show: ["order", "broker", "email", "inv", "ana", "fraud"],
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Direct vs Event-Driven",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "One Order Placed: Direct Calls vs Event-Driven",
        subtitle: "Watch what happens to Orders svc when you add a 4th reacting service (Fraud).",
        chain: ["Shopper", "Orders svc", "Broker Topic", "Email / Stock / Stats / Fraud", "Checkout Done"],
        items: [
          {
            badge: "Direct calls",
            label: "Orders waits for 3 separate services",
            detail: "Every service address lives inside Orders. Total wait climbs (45 ms+), and if Stats is down, checkout can fail!",
            tone: "bad",
          },
          {
            badge: "Publish",
            label: "Orders drops 1 fact: OrderPlaced (~5 ms)",
            detail: "Instead of calling 3 teams, Orders hands a single past-tense event to the Broker and immediately returns OK to the shopper.",
            tone: "info",
          },
          {
            badge: "Fan-out",
            label: "Broker gives each subscriber its own copy",
            detail: "Email, Stock, and Stats process their copies at their own pace with independent retries.",
            tone: "ok",
          },
          {
            badge: "New team",
            label: "Fraud joins next month — Orders untouched!",
            detail: "Fraud just plugs into the OrderPlaced topic. No code change, no redeploy, no extra wait time on checkout.",
            tone: "ok",
          },
        ],
      },
      flows: [
        { from: "order", to: "email", kind: "request", count: 1, speed: 0.4 },
        { from: "order", to: "inv", kind: "request", count: 1, speed: 0.4 },
        { from: "order", to: "ana", kind: "request", count: 1, speed: 0.4 },
      ],
      badges: { order: { text: "waits on 3 svcs", tone: "bad" } },
      state: { broker: "ghost", fraud: "ghost" },
      text: ["Toggle the 3 stages to watch Orders svc stop caring how many services listen."],
      learned: 2,
      focus: [
        {
          id: "direct",
          label: "1 · Direct calls",
          title: "Direct Calls: Tightly Coupled (3 Waits)",
          html: true,
          view: {
            flows: [
              { from: "order", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "order", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "order", to: "ana", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { order: { text: "waits on 3 svcs", tone: "bad" } },
            state: { broker: "ghost", fraud: "ghost" },
          },
          text:
            rpPill("3 addresses · 3 waits", "bad") +
            rpFlow("Orders svc", "Email + Stock + Stats (~45 ms)", "bad") +
            rpCard(
              "bad",
              "Why this gets painful",
              "Orders must know every service's URL and wait for all 3. If <b>Email</b> slows down, checkout slows down!",
            ) +
            rpCard("what", "Adding a 4th service", "Every new feature forces you to edit and redeploy Orders svc."),
        },
        {
          id: "publish",
          label: "2 · Publish 1 event",
          title: "Pub/Sub Topic: Publish Once (~5 ms)",
          html: true,
          view: {
            flows: [
              { from: "order", to: "broker", kind: "request", count: 2, speed: 0.45, label: "OrderPlaced" },
              { from: "broker", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "ana", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              order: { text: "knows broker only", tone: "good" },
              broker: { text: "3 copies", tone: "good" },
            },
            state: { broker: "ok", fraud: "ghost" },
          },
          text:
            rpPill("1 address · ~5 ms", "ok") +
            rpFlow("Orders svc", "Broker → 3 copies", "ok") +
            rpCard(
              "good",
              "What changed",
              "Orders announces <b>one past-tense fact</b> (<code>OrderPlaced</code>) and moves on immediately—no waiting for receipts or dashboards.",
            ) +
            rpCard("tip", "Command vs Event", "A <b>command</b> asks and can fail (<code>ChargeCard</code>). An <b>event</b> states a fact that already happened (<code>OrderPlaced</code>)."),
        },
        {
          id: "fourth",
          label: "3 · Add Fraud svc",
          title: "New Subscriber: Zero Producer Changes",
          html: true,
          view: {
            flows: [
              { from: "order", to: "broker", kind: "request", count: 2, speed: 0.45, label: "OrderPlaced" },
              { from: "broker", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "ana", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "fraud", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              order: { text: "unchanged!", tone: "good" },
              fraud: { text: "new subscriber", tone: "good" },
            },
            state: { broker: "ok", fraud: "ok" },
          },
          text:
            rpPill("Open for extension", "ok") +
            rpFlow("Fraud svc", "Subscribes directly to topic", "ok") +
            rpCard(
              "good",
              "The real superpower",
              "Fraud plugs into the broker topic and instantly gets every new order. <b>Orders svc didn't change a single line!</b>",
            ) +
            rpCard("why", "Price you accept", "Eventual consistency: Fraud runs a tiny moment after checkout—and flows are harder to trace without a correlation ID."),
        },
      ],
    }),
    base({
      short: "Fan-out & lag",
      tag: "TECHNIQUE",
      title: "One subscriber goes down — who gets hurt?",
      scene: {
        kind: "pubsub-fanout",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Independent lanes",
        moments: [
          {
            label: "Fan-out 1: Publish OrderPlaced",
            html: true,
            text:
              rpPill("Producer wait: ~5 ms", "ok") +
              rpFlow("Orders svc", "OrderPlaced → Broker", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping a letter in a <b>mailbox</b>. You don't stand outside waiting until your friend opens the envelope.",
              ) +
              rpCard("what", "What happens", "Orders publishes event <code>e-42</code> and immediately returns OK to the shopper."),
          },
          {
            label: "Fan-out 2: Broker Saves 3 Copies",
            html: true,
            text:
              rpPill("Stored per subscriber", "info") +
              rpFlow("Topic", "3 separate inboxes") +
              rpCard(
                "what",
                "Why store it?",
                "Because the broker gives Email, Inventory, and Analytics <b>each their own copy</b>, they don't race each other or wipe out each other's messages.",
              ),
          },
          {
            label: "Fan-out 3: Email Finishes & Acks Alone",
            html: true,
            text:
              rpPill("Per-subscriber ACK", "ok") +
              rpFlow("Email svc", "Processed e-42 → ACK ✓", "ok") +
              rpCard(
                "what",
                "What is an ACK?",
                "An <b>acknowledgment</b>—a quick 'got it, done!' note back to the broker so the broker knows it can safely stop retrying that copy.",
              ),
          },
          {
            label: "Fan-out 4: Inventory Crashes — Others Keep Running!",
            html: true,
            text:
              rpPill("Isolated blast radius", "ok") +
              rpFlow("Stock DOWN", "Copies held safely in broker", "warn") +
              rpCard(
                "good",
                "Email & Stats keep humming!",
                "Even while Inventory is completely crashed, <b>Orders stays at 5 ms</b> and both Email and Analytics finish normally.",
              ) +
              rpCard(
                "why",
                "Nothing gets dropped",
                "Because Inventory sent no ACK, the broker holds <code>e-42, e-43, e-44</code> safely in Inventory's lane—this waiting pile is called <b>consumer lag</b>.",
              ),
          },
          {
            label: "Fan-out 5: Inventory Restarts & Drains Backlog",
            html: true,
            text:
              rpPill("Catching up", "warn") +
              rpFlow("Stock restarts", "Drains e-42 → e-43 → e-44", "warn") +
              rpCard(
                "what",
                "Zero lost orders",
                "The moment Inventory wakes up, it works through its held backlog one by one. (Events that fail forever go to a <b>Dead-Letter Queue</b> for debugging.)",
              ),
          },
          {
            label: "Fan-out 6: All 3 Subscribers Caught Up",
            html: true,
            text:
              rpPill("Eventual consistency ✓", "ok") +
              rpFlow("All 3 lanes", "0 backlog · All acked", "ok") +
              rpCard(
                "good",
                "Key interview term",
                "Inventory was briefly behind Email before catching up. That brief gap where services agree <i>eventually</i> is called <b>eventual consistency</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Fan-Out Journey (With One Subscriber Crash)",
        subtitle: "See why brokers turn a total checkout outage into a temporary backlog on one lane.",
        chain: ["Orders svc", "Broker Topic", "Email ✓", "Stock DOWN (Held)", "Stock Catch-Up", "All Consistent"],
        items: [
          { badge: "Publish", label: "Orders sends OrderPlaced (~5 ms)", detail: "Orders does not call Email, Stock, or Stats directly.", tone: "info" },
          { badge: "Store", label: "Broker creates 3 independent copies", detail: "Each subscriber tracks its own progress with ACKs.", tone: "info" },
          { badge: "Isolate", label: "Stock crashes — Email & Stats finish!", detail: "Zero customer checkout failures; Stock's events wait safely in its backlog.", tone: "warn" },
          { badge: "Recover", label: "Stock restarts and drains backlog", detail: "No orders lost. Everything reaches eventual consistency.", tone: "ok" },
        ],
      },
      text: ["Step through 1→6 or hit Simulate Inventory down to watch isolation in action."],
      learned: 3,
    }),
    base({
      short: "Event risks",
      tag: "TECHNIQUE",
      title: "3 gotchas every interviewer asks about",
      scene: {
        kind: "pubsub-risks",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Risks & fixes",
        moments: [
          {
            label: "Duplicates & Idempotency",
            html: true,
            text:
              rpPill("At-least-once delivery", "warn") +
              rpFlow("ACK lost", "Broker resends → seen_ids skips it", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>elevator button</b>. Pressing it 5 times does not call 5 elevators—it is <b>idempotent</b> (repeating it has the exact same effect as doing it once).",
              ) +
              rpCard(
                "what",
                "Why duplicates happen",
                "If a consumer handles <code>evt-7</code> but crashes before sending its ACK, the broker sends <code>evt-7</code> again.",
              ) +
              rpCard(
                "good",
                "How to fix it",
                "Store processed <code>event_id</code>s in your database inside the same transaction as your update. If <code>evt-7</code> is already there, skip it!",
              ),
          },
          {
            label: "Ordering per Key",
            html: true,
            text:
              rpPill("No global order", "warn") +
              rpFlow("Partition key = order_42", "Strict order in 1 lane", "ok") +
              rpCard(
                "bad",
                "What breaks without a key",
                "<code>OrderPaid</code> can overtake <code>OrderPlaced</code> when two workers pull from different lanes at different speeds.",
              ) +
              rpCard(
                "good",
                "How to fix it",
                "Stamp every related event with a <b>partition key</b> (like <code>order_42</code>). The broker routes all events with that key to the <b>exact same lane</b> in order.",
              ),
          },
          {
            label: "Schema Evolution",
            html: true,
            text:
              rpPill("Shared contract", "info") +
              rpFlow("Add optional field", "Old consumers keep working", "ok") +
              rpCard(
                "what",
                "Decoupled ≠ no contract",
                "Even if Orders doesn't know Analytics' URL, Analytics still reads JSON fields like <code>total</code>. Deleting or renaming a field breaks consumers instantly!",
              ) +
              rpCard(
                "good",
                "Safe rule of thumb",
                "Make changes <b>additive</b> (add optional fields only). For breaking changes, publish a new versioned topic (e.g. <code>orders.v2</code>) while consumers migrate.",
              ),
          },
        ],
      },
      text: ["Click each risk to see the failure and its standard fix side by side."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Direct call, topic, queue or log?",
      scene: {
        kind: "pubsub-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right tool",
        moments: [
          {
            label: "Direct Call: Live Price in Cart",
            html: true,
            text:
              rpPill("Direct call", "info") +
              rpFlow("Cart", "GET /price → ₹1,200 now", "ok") +
              rpCard("what", "Scenario", "The shopper must see the exact current price before clicking Pay.") +
              rpCard("good", "Why it fits", "Events give no immediate answer. A simple HTTP/gRPC query returns the price in the same request.") +
              rpCard("tip", "Reconsider when", "If a 5-second stale price is okay, cache updates from PriceChanged events instead."),
          },
          {
            label: "Pub/Sub Topic: Order Placed (3+ Reactors)",
            html: true,
            text:
              rpPill("Pub/Sub topic", "ok") +
              rpFlow("Orders svc", "OrderPlaced → 3 copies", "ok") +
              rpCard("what", "Scenario", "Email, Stock, Stats—and soon Fraud—all react whenever an order is placed.") +
              rpCard("good", "Why it fits", "One publish keeps checkout fast (~5 ms) and lets new teams subscribe without touching Orders svc.") +
              rpCard("tip", "Reconsider when", "If Orders must confirm stock BEFORE answering the user, use a direct call or Saga."),
          },
          {
            label: "Work Queue: Resize Uploaded Photos",
            html: true,
            text:
              rpPill("Work queue", "warn") +
              rpFlow("Upload svc", "Queue → 1 worker only", "ok") +
              rpCard("what", "Scenario", "Three background workers resize every photo uploaded by users.") +
              rpCard("good", "Why it fits", "A queue hands each job to exactly ONE worker. Pub/sub would waste 3× CPU resizing the same photo.") +
              rpCard("tip", "Reconsider when", "If other services also need to know a photo arrived, publish PhotoUploaded too."),
          },
          {
            label: "Retained Log: Audit & Future Replay",
            html: true,
            text:
              rpPill("Retained log", "info") +
              rpFlow("New Audit svc", "Rewinds to offset #0", "ok") +
              rpCard("what", "Scenario", "Auditors and future analytics pipelines need to read every order event since launch.") +
              rpCard("good", "Why it fits", "A retained log (Kafka) keeps numbered history (#0, #1, #2…) so any new reader can replay everything from the start.") +
              rpCard("tip", "Reconsider when", "If nobody ever replays old messages, a plain topic or queue is cheaper and simpler."),
          },
        ],
      },
      text: ["Match the delivery shape to who needs the message and when."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Follow-up 1: Command vs Event",
            text: "A command asks one handler to do something and can be refused (ChargeCard). An event announces a past-tense fact to anyone listening (PaymentCharged).",
          },
          {
            label: "Follow-up 2: Duplicates",
            text: "Real brokers guarantee at-least-once delivery—if an ACK is lost, they resend. Always make consumers idempotent by recording processed event IDs.",
          },
          {
            label: "Follow-up 3: Ordering",
            text: "Brokers don't guarantee global order across partitions. Partition by an entity key like order_id so one order's events stay strictly ordered.",
          },
          {
            label: "Follow-up 4: Dual-write safety",
            text: "Never write to the DB and publish to the broker in two separate unlinked steps. Use the Transactional Outbox pattern so the event is never lost if the app crashes mid-way.",
          },
        ],
        answer: {
          sketchTitle: "Sketch this fan-out architecture on the whiteboard",
          sketch: [
            { label: "Orders svc", sub: "writes DB + outbox", tone: "client" },
            { label: "Broker Topic", sub: "OrderPlaced", tone: "gw" },
            { label: "Email svc", sub: "idempotent", tone: "svc" },
            { label: "Stock svc", sub: "own backlog", tone: "edge" },
            { label: "Stats / DLQ", sub: "poison msgs", tone: "data" },
          ],
          pitch:
            "I use event-driven pub/sub when multiple downstream services need to react to a fact without slowing down the producer. Instead of calling Email, Inventory, and Analytics synchronously, Orders publishes one past-tense event like OrderPlaced to a broker topic and returns immediately. Each subscriber gets its own copy and ACKs independently—so if Inventory crashes, checkout stays fast and Inventory catches up when it recovers. Because delivery is at-least-once, I make consumers idempotent, partition by order_id for ordering, evolve schemas additively, and use the Outbox pattern to avoid dual-write bugs.",
          keywords: ["pub/sub vs queue vs log", "at-least-once", "idempotent consumer", "partition key", "eventual consistency", "Outbox pattern"],
          followUps: [
            {
              tag: "Basics",
              q: "What is the difference between a command and an event?",
              a: "A command (ChargeCard) targets one service, expects a result, and can be rejected. An event (PaymentCharged) is a past-tense fact broadcast to anyone who subscribes.",
            },
            {
              tag: "Reliability",
              q: "How do you prevent duplicate processing (e.g. double emails)?",
              a: "Assume at-least-once delivery. Store each processed event_id inside the same database transaction as the side effect so redeliveries are safely skipped (idempotent consumer).",
            },
            {
              tag: "Ordering",
              q: "How do you keep OrderPlaced before OrderPaid?",
              a: "Use order_id as the partition key. All events with the same key route to the same partition/lane in strict order while different orders scale in parallel.",
            },
            {
              tag: "Data",
              q: "What if saving the order succeeds but publishing the event crashes?",
              a: "That's the dual-write problem. Solve it with the Transactional Outbox pattern: write the order AND an outbox event row in one local DB transaction, then a relay publishes it reliably.",
            },
          ],
          sayThis: [
            "Clearly pick between Direct call, Work queue, Pub/Sub topic, and Retained log.",
            "Always mention at-least-once delivery → idempotent consumer.",
            "Name the trade-off honestly: eventual consistency, lag, and harder distributed tracing.",
          ],
          avoidThis: [
            "Saying brokers give 'exactly-once delivery' out of the box with zero consumer work.",
            "Using pub/sub when the caller literally needs an immediate synchronous reply (like live price).",
            "Forgetting schema contracts or the Outbox pattern when writing DB + publishing events.",
          ],
        },
      },
      text: ["Contrast queue vs topic vs log, then hit idempotency, key ordering, and Outbox."],
      learned: 5,
    }),
  ],
};
