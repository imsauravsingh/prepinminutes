import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Delivery Guarantees (Transactional Outbox & CDC) — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Three Guarantees  · At-Most-Once, At-Least-Once, and Exactly-Once side by side
 *   2 Dual-Write Problem · What, Why & Where, DB OK / Kafka Fail, Kafka OK / DB Fail, Outbox Fix, Relay Flow
 *   3 Outbox & CDC      · What & Why, Same ACID TX, Polling Publisher, WAL Tail (CDC), Debezium Relay, Idempotent Consumer, Dedup Table
 *   4 Real Patterns     · Outbox + Polling, Outbox + CDC, Kafka Transactions, Idempotency Keys
 *   5 Choose            · Payment Charge, Analytics Metrics, Order Confirmation, Bank Transfer Stream
 *   6 Interview         · Interactive whiteboard Q&As (Full flow, Dual-Write Bug, Exactly-Once Myth, Polling vs CDC, Idempotency Key)
 *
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

export const deliveryGuaranteesLesson: Lesson = {
  slug: "transactional-outbox-cdc",
  title: "Delivery Guarantees",
  subtitle:
    "Master At-Most-Once, At-Least-Once, and Effectively-Once delivery by solving the Dual-Write Problem with Transactional Outbox, CDC (Change Data Capture), and Idempotent Consumers.",
  level: "Advanced",
  minutes: 17,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Compare At-Most-Once, At-Least-Once, and Effectively-Once delivery guarantees and explain why pure network Exactly-Once does not exist",
    "Diagnose the Dual-Write Problem when an app updates a DB (Database) and publishes to Kafka in two separate steps",
    "Design the Transactional Outbox pattern with Polling Publisher vs WAL (Write-Ahead Log) tailing via Debezium CDC (Change Data Capture)",
    "Pair At-Least-Once delivery with Idempotent Consumers, dedup tables, and HTTP (Hypertext Transfer Protocol) Idempotency Keys with TTL (Time To Live)",
    "Choose the right delivery pattern for payments, analytics metrics, order confirmations, and Kafka stream transfers in system design interviews",
  ],
  steps: [
    base({
      short: "Three Guarantees",
      tag: "PROBLEM",
      title: "Three message delivery guarantees every distributed engineer must know",
      scene: {
        kind: "delivery-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Three delivery guarantees",
        moments: [
          {
            label: "1 · At-Most-Once",
            html: true,
            text:
              rpPill("Fire & forget · 0 or 1 times", "warn") +
              rpFlow("Send message once", "No retries · Fast (~2 ms) · May drop", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping a <b>regular postcard into a street mailbox without tracking</b>: it is super cheap and fast, it will never arrive twice, but if the mail truck hits a pothole it can vanish forever!",
              ) +
              rpCard(
                "what",
                "What At-Most-Once means",
                "The producer sends a message once and never retries on a timeout or network blip, or the consumer commits its offset <i>before</i> processing. A message is delivered <b>0 or 1 times</b> — zero duplicates, ultra-low latency (around <b>2 ms (milliseconds)</b>), and minimal broker overhead.",
              ) +
              rpCard(
                "good",
                "Best fit & trade-off",
                "Ideal for high-volume clickstream pings, server metrics, and live sensor heartbeats where losing 0.1% of events is harmless. Never use it for payments, orders, or ledger writes.",
              ),
          },
          {
            label: "2 · At-Least-Once",
            html: true,
            text:
              rpPill("Retry until confirmed · 1 or more times", "info") +
              rpFlow("Send → Wait for ACK (Acknowledgment)", "Timeout? Retry → Never lost, may duplicate", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Texting your friend <b>“Did you lock the door?”</b> and resending if you do not see a checkmark — your friend might read the text twice, but you are 100% sure they did not miss it!",
              ) +
              rpCard(
                "what",
                "What At-Least-Once means",
                "The producer keeps retrying until the broker confirms receipt, and the consumer only marks a message done <i>after</i> finishing its work. Every event arrives <b>1 or more times</b> — zero silent data loss, at the cost of occasional duplicate deliveries when a confirmation packet drops.",
              ) +
              rpCard(
                "why",
                "Why it is the industry default",
                "Almost every reliable production pipeline (Kafka, RabbitMQ, Amazon SQS (Simple Queue Service)) runs on <b>At-Least-Once</b> delivery because retries are simple, fast, and easy to make safe with idempotent consumers.",
              ),
          },
          {
            label: "3 · Exactly-Once",
            html: true,
            text:
              rpPill("Effectively-Once · Exactly 1 side effect", "ok") +
              rpFlow("At-Least-Once transport", "+ Idempotent consumer = Effectively-Once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a <b>unique check number #4021 on every check</b>: even if the same check gets scanned twice at the bank, the teller sees #4021 is already cashed and only moves your money once!",
              ) +
              rpCard(
                "what",
                "What Exactly-Once really means",
                "Over an unreliable network, you cannot guarantee a packet travels exactly once (the classic Two Generals problem). Instead, systems achieve <b>Effectively-Once</b> — also called <b>EOS (Exactly-Once Semantics)</b> — by pairing <b>At-Least-Once</b> delivery with an <b>Idempotent Consumer</b> that deduplicates repeats so the final business side effect happens <b>exactly 1 time</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Kafka <b>EOS (Exactly-Once Semantics)</b> only covers <i>Kafka-to-Kafka</i> stream pipelines. The moment you touch an external <b>DB (Database)</b> or payment <b>API (Application Programming Interface)</b>, you still need Outbox + Idempotency!",
              ),
          },
        ],
      },
      text: ["Click each guarantee to compare At-Most-Once, At-Least-Once, and how real systems achieve Effectively-Once delivery."],
      learned: 1,
    }),

    base({
      short: "Dual-Write Problem",
      tag: "TECHNIQUE",
      title: "The Dual-Write Problem: why writing to a DB and Kafka separately breaks",
      scene: {
        kind: "delivery-dualwrite",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Dual-Write failure modes",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Two systems · No shared transaction", "bad") +
              rpFlow("1. Write Order to DB", "2. Publish Event to Kafka → Partial failure!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Updating a <b>paper notebook AND a whiteboard in two separate steps</b>: if the fire alarm rings right after you write in the notebook, the whiteboard is forever out of sync!",
              ) +
              rpCard(
                "what",
                "What the Dual-Write Problem is",
                "A <b>dual write</b> happens whenever one service tries to update two independent systems in the same request — most commonly saving a row in a <b>DB (Database)</b> like PostgreSQL and publishing an event to a message broker like Apache Kafka. Because they do not share a single atomic transaction, a crash or network blip between step 1 and step 2 leaves them permanently inconsistent.",
              ) +
              rpCard(
                "why",
                "Why it is so sneaky",
                "Dual writes work 99.9% of the time in local testing and staging, then silently corrupt orders, inventory, and billing in production during deploys or broker restarts.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Every event-driven microservice", "info") +
              rpFlow("Checkout API request", "Update DB + Notify Shipping, Email, Search", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant cashier ringing up an order AND shouting it to the kitchen</b>: every modern business needs both the receipt saved and the next team notified!",
              ) +
              rpCard(
                "what",
                "Why & where dual writes show up everywhere",
                "Whenever a user calls an <b>API (Application Programming Interface)</b> — placing an order, transferring money, or updating a profile — the owning service must persist the new state in its <b>DB (Database)</b> and emit a domain event so downstream services (shipping, email, search index, analytics) react asynchronously. Trying to bolt both systems together with distributed <b>2PC (Two-Phase Commit)</b> locks rows across networks and kills throughput.",
              ) +
              rpCard(
                "bad",
                "Why 2PC (Two-Phase Commit) is avoided",
                "<b>2PC (Two-Phase Commit)</b> is slow, blocks if the coordinator crashes, and modern brokers like Kafka do not even participate in database XA (extended architecture) transactions.",
              ),
          },
          {
            label: "3 · DB OK / Kafka Fail",
            html: true,
            text:
              rpPill("Failure Mode A · Lost event", "bad") +
              rpFlow("DB Commit ✓", "App crashes before Kafka publish ✕", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Charging a customer's card at the counter and <b>dropping the kitchen ticket on the floor</b> — the customer paid, the receipt is in the register, yet nobody ever cooks their food!",
              ) +
              rpCard(
                "what",
                "Scenario A: Database commits, Kafka publish fails",
                "Your service commits <code>Order #901</code> to the <b>DB (Database)</b>, then the container restarts or Kafka times out before <code>OrderCreated</code> is published. The database says the order exists and the user was charged, but shipping and email services <b>never hear about it</b> — a silent <b>lost event</b>.",
              ) +
              rpCard(
                "bad",
                "Production impact",
                "Customers get stuck in “Processing forever” with no alert, forcing engineers to write manual backfill scripts at 3 AM.",
              ),
          },
          {
            label: "4 · Kafka OK / DB Fail",
            html: true,
            text:
              rpPill("Failure Mode B · Ghost event", "bad") +
              rpFlow("Kafka Publish ✓", "DB Rollback / Timeout ✕", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shouting <b>“Ship the laptop!”</b> to the warehouse <i>before</i> the customer's credit card clears — the card declines, yet the warehouse already mailed a free laptop!",
              ) +
              rpCard(
                "what",
                "Scenario B: Kafka publishes first, Database rolls back",
                "Swapping the order does not fix dual writes! If you publish <code>OrderCreated</code> to Kafka first and then the <b>DB (Database)</b> transaction fails a constraint check or rolls back, downstream consumers ship an order that <b>does not exist</b> — a dangerous <b>ghost event</b> (also called a phantom publish).",
              ) +
              rpCard(
                "why",
                "Key lesson",
                "No matter which order you choose (DB-first or Kafka-first), two separate writes across two systems can <i>never</i> be atomic on their own.",
              ),
          },
          {
            label: "5 · Outbox Fix",
            html: true,
            text:
              rpPill("Single atomic commit · Zero dual write", "ok") +
              rpFlow("BEGIN TX (Transaction) → Insert Order + Insert Outbox", "COMMIT ✓ (Both succeed or both roll back)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting the <b>receipt and the shipping slip inside the same stapled folder</b> at the desk: either the whole folder lands in the tray together, or neither paper exists!",
              ) +
              rpCard(
                "what",
                "How the Transactional Outbox fixes it",
                "Stop calling Kafka inside your request handler! Instead, create an <code>outbox</code> table inside the <b>same DB (Database)</b>. In a single local <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction, insert the business row into <code>orders</code> <i>and</i> insert the event payload into <code>outbox</code>. One commit makes both atomic — zero lost events and zero ghost events.",
              ) +
              rpCard(
                "good",
                "Big win",
                "You trade a fragile distributed <b>2PC (Two-Phase Commit)</b> for a battle-tested, single-database local transaction that finishes in ~<b>3 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "6 · Relay Flow",
            html: true,
            text:
              rpPill("Async relay · At-Least-Once to Kafka", "ok") +
              rpFlow("Outbox table → Relay reads", "Publish to Kafka → Mark sent / advance offset", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>dedicated mailroom runner</b> who picks up every stamped envelope from the Outbox tray and walks it to the post office — even if the post office is closed for 5 minutes, the runner retries until it is accepted!",
              ) +
              rpCard(
                "what",
                "How the Message Relay completes the journey",
                "A background <b>Message Relay</b> (either a Polling Publisher or a <b>CDC (Change Data Capture)</b> log tailer) reads committed rows from the <code>outbox</code> table and publishes them to Kafka. If Kafka is temporarily down, events sit safely on disk in the database and automatically drain once Kafka recovers.",
              ) +
              rpCard(
                "why",
                "What happens if the relay crashes mid-publish?",
                "The relay simply republishes the event on restart — guaranteeing <b>At-Least-Once</b> delivery, which our consumer handles cleanly via idempotency in Step 3.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From Dual-Write Bug to Transactional Outbox",
        subtitle: "Why writing to a DB (Database) and Kafka separately fails, and how a single local ACID (Atomicity, Consistency, Isolation, Durability) commit eliminates partial failures.",
        chain: ["Dual-write request", "DB or Kafka fails", "Add outbox table", "Single ACID commit", "Async relay to Kafka"],
        items: [
          {
            badge: "Problem",
            label: "Service writes to DB and Kafka separately",
            detail: "Two independent systems cannot share a local transaction, creating a crash window between the two writes.",
            tone: "bad",
          },
          {
            badge: "Failures",
            label: "Lost events or ghost events",
            detail: "DB OK / Kafka Fail drops events silently; Kafka OK / DB Fail emits phantom events for rolled-back rows.",
            tone: "bad",
          },
          {
            badge: "Outbox",
            label: "Store event inside the same DB",
            detail: "Add an outbox table in the exact same database as your business tables so no distributed 2PC (Two-Phase Commit) is needed.",
            tone: "info",
          },
          {
            badge: "Atomic",
            label: "Commit business row + outbox row together",
            detail: "One ACID (Atomicity, Consistency, Isolation, Durability) transaction guarantees both rows commit or both roll back.",
            tone: "ok",
          },
          {
            badge: "Relay",
            label: "Background relay publishes to Kafka",
            detail: "A poller or CDC (Change Data Capture) connector forwards committed outbox rows to Kafka with At-Least-Once reliability.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to see both Dual-Write failure modes and how a single atomic Outbox commit + async relay fixes them."],
      learned: 2,
    }),

    base({
      short: "Outbox & CDC",
      tag: "TECHNIQUE",
      title: "Inside Outbox & CDC: WAL tailing, Debezium, and Idempotent Consumers",
      scene: {
        kind: "delivery-cdc",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Outbox, CDC & idempotency",
        moments: [
          {
            label: "1 · What & Why",
            html: true,
            text:
              rpPill("Zero polling tax · Sub-100 ms lag", "info") +
              rpFlow("Outbox row committed", "Stream straight from DB log → Kafka", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Instead of walking to the mailbox every 5 seconds to peek inside (<b>Polling</b>), you attach a <b>smart doorbell camera that alerts you the exact millisecond a letter drops in</b> (<b>CDC</b>)!",
              ) +
              rpCard(
                "what",
                "What Outbox + CDC (Change Data Capture) achieves",
                "The Transactional Outbox guarantees every event is safely written to your <b>DB (Database)</b>. The next question is: <i>how do we move those rows into Kafka quickly without hammering the database?</i> Pairing the Outbox table with <b>CDC (Change Data Capture)</b> streams changes directly from the database's internal transaction log in milliseconds.",
              ) +
              rpCard(
                "why",
                "Why teams upgrade from polling to CDC",
                "At high write rates (for example, <b>5,000+</b> orders per second), frequent polling queries add lock contention and extra read load, whereas log-based <b>CDC (Change Data Capture)</b> adds virtually zero query load to the primary database.",
              ),
          },
          {
            label: "2 · Same ACID TX",
            html: true,
            text:
              rpPill("Atomicity guaranteed · 1 DB commit", "ok") +
              rpFlow("INSERT orders + INSERT outbox", "Written to DB + WAL in 1 atomic commit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Signing a <b>carbon-copy contract</b>: pressing the pen once writes both the top customer copy and the bottom archive copy simultaneously — you can never have one without the other!",
              ) +
              rpCard(
                "what",
                "What happens inside the same ACID (Atomicity, Consistency, Isolation, Durability) transaction",
                "Inside one <b>TX (Transaction)</b> block, the Order Service executes <code>INSERT INTO orders ...</code> and <code>INSERT INTO outbox (event_id, aggregate_id, payload) ...</code>. When the <b>DB (Database)</b> commits, it durably appends both changes into its sequential <b>WAL (Write-Ahead Log)</b> on disk — guaranteeing exact commit ordering and zero uncommitted leaks.",
              ) +
              rpCard(
                "good",
                "Clean schema tip",
                "Always include a unique <code>event_id</code> (such as a random identifier) and a routing key like <code>order_id</code> so Kafka preserves per-order partition ordering.",
              ),
          },
          {
            label: "3 · Polling Publisher",
            html: true,
            text:
              rpPill("Simple relay · 500 ms–2 s lag", "warn") +
              rpFlow("SELECT ... WHERE sent = false", "Publish to Kafka → UPDATE sent = true", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>clerk checking the outgoing tray every 1 second</b>, carrying new envelopes to the mail truck, and stamping each one “Mailed” when they return!",
              ) +
              rpCard(
                "what",
                "How a Polling Publisher works",
                "A lightweight background worker runs a loop every <b>500 ms (milliseconds)</b> to <b>2 seconds</b>: it queries <code>SELECT * FROM outbox WHERE status = 'PENDING' LIMIT 100 FOR UPDATE SKIP LOCKED</code>, publishes the batch to Kafka, and marks those rows <code>SENT</code> (or deletes them).",
              ) +
              rpCard(
                "bad",
                "Trade-offs to watch",
                "Super easy to build with zero extra infrastructure, making it great for small-to-medium apps. However, it adds polling queries to your <b>DB (Database)</b>, introduces <b>500 ms–2 s</b> lag, and requires careful index cleanup so the outbox table does not bloat.",
              ),
          },
          {
            label: "4 · WAL Tail (CDC)",
            html: true,
            text:
              rpPill("Log-based CDC · ~10–50 ms lag", "ok") +
              rpFlow("DB appends to WAL (Write-Ahead Log)", "CDC tails log stream → Zero SELECT queries", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Reading the <b>black-box flight recorder tape as it spools out</b> instead of interrupting the pilot every second to ask “Did anything change?”",
              ) +
              rpCard(
                "what",
                "How WAL (Write-Ahead Log) tailing works",
                "Every relational <b>DB (Database)</b> already writes committed changes to an append-only log for crash recovery — PostgreSQL calls it the <b>WAL (Write-Ahead Log)</b>, and MySQL calls it the <b>Binlog (Binary Log)</b>. Log-based <b>CDC (Change Data Capture)</b> subscribes to that sequential stream, capturing every committed <code>outbox</code> insert in ~<b>10–50 ms (milliseconds)</b> without running a single <code>SELECT</code> query.",
              ) +
              rpCard(
                "good",
                "Why it scales effortlessly",
                "Because the log is sequential and already written for durability, tailing it preserves exact transaction order, never misses a row, and keeps primary database <b>CPU (Central Processing Unit)</b> untouched.",
              ),
          },
          {
            label: "5 · Debezium Relay",
            html: true,
            text:
              rpPill("Industry-standard CDC connector", "ok") +
              rpFlow("Postgres WAL → Debezium (Kafka Connect)", "Outbox Event Router → Clean Kafka Topic", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bilingual postal translator</b> who reads the database's internal shorthand log, unwraps the clean letter inside, and drops it into the exact right Kafka mailbox!",
              ) +
              rpCard(
                "what",
                "How Debezium relays outbox rows to Kafka",
                "<b>Debezium</b> runs inside Kafka Connect as a managed <b>CDC (Change Data Capture)</b> connector. Using its built-in <b>Outbox Event Router</b> transform, it reads raw PostgreSQL <b>WAL (Write-Ahead Log)</b> entries for the <code>outbox</code> table, extracts the clean domain payload and partition key, and publishes straight to your target topic (for example, <code>orders.events</code>) while checkpointing its log offset.",
              ) +
              rpCard(
                "why",
                "Bonus trick: instant cleanup",
                "Because Debezium reads the <b>WAL (Write-Ahead Log)</b>, your app can even <code>INSERT</code> and immediately <code>DELETE</code> the outbox row inside the same transaction — the insert still lands in the log, keeping the outbox table permanently tiny!",
              ),
          },
          {
            label: "6 · Idempotent Consumer",
            html: true,
            text:
              rpPill("Safe on retries · Effectively-Once", "ok") +
              rpFlow("Receive Event #901 twice", "1st runs business logic · 2nd safely skipped", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Pressing an <b>elevator call button five times</b>: the first press summons the elevator, and presses two through five do not summon four extra elevators!",
              ) +
              rpCard(
                "what",
                "Why every Outbox pipeline needs an Idempotent Consumer",
                "Both Polling Publishers and Debezium guarantee <b>At-Least-Once</b> delivery: if the relay crashes right after Kafka accepts a message but before saving its offset, it will resend that message on restart. An <b>Idempotent Consumer</b> ensures that processing the same <code>event_id</code> 1 time or 10 times produces the exact same final state — completing <b>Effectively-Once</b> delivery end to end.",
              ) +
              rpCard(
                "good",
                "Natural vs tracked idempotency",
                "Some operations are naturally idempotent (<code>SET status = 'PAID'</code>). Non-idempotent actions like <code>balance = balance - 50</code> or sending an email require explicit deduplication.",
              ),
          },
          {
            label: "7 · Dedup Table",
            html: true,
            text:
              rpPill("Atomic dedup · 1 consumer TX", "ok") +
              rpFlow("INSERT processed_events(event_id)", "Duplicate key? Skip! · New? Apply + Commit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>concert bouncer stamping every ticket barcode into a guestbook</b>: if someone waves the same barcode a second time, the guestbook already has it, so they are politely turned away!",
              ) +
              rpCard(
                "what",
                "How the Processed Events (Dedup) table works",
                "In the consumer's own <b>DB (Database)</b>, create a <code>processed_events</code> table with a <code>PRIMARY KEY (event_id)</code>. Inside one local <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction, insert the incoming <code>event_id</code> and apply the business update (like deducting inventory). If a duplicate arrives, the primary-key unique constraint rejects it immediately — so you safely skip it and commit the Kafka offset.",
              ) +
              rpCard(
                "why",
                "Keep the dedup table bounded",
                "Attach a <code>processed_at</code> timestamp and prune old rows after a <b>TTL (Time To Live)</b> retention window (for example, <b>7 to 30 days</b>, longer than your Kafka topic retention) so the table stays fast forever.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-End Outbox + CDC + Idempotent Consumer Pipeline",
        subtitle: "How one local DB (Database) commit flows through the WAL (Write-Ahead Log), Debezium CDC (Change Data Capture), Kafka, and an atomic dedup table.",
        chain: ["Same ACID TX", "WAL append", "Debezium CDC", "Kafka topic", "Dedup table TX"],
        items: [
          {
            badge: "Commit",
            label: "Write business row + outbox row together",
            detail: "One ACID (Atomicity, Consistency, Isolation, Durability) transaction commits both rows atomically with a unique event_id.",
            tone: "info",
          },
          {
            badge: "WAL",
            label: "Database appends to WAL (Write-Ahead Log)",
            detail: "The database records the committed insert sequentially on disk — no extra SELECT polling queries needed.",
            tone: "info",
          },
          {
            badge: "CDC",
            label: "Debezium tails WAL & routes to Kafka",
            detail: "Debezium CDC (Change Data Capture) streams committed outbox events to Kafka in ~10–50 ms (milliseconds) with At-Least-Once reliability.",
            tone: "ok",
          },
          {
            badge: "Dedup",
            label: "Consumer checks processed_events in 1 TX",
            detail: "Inserting event_id alongside the business write deduplicates retries atomically, delivering Effectively-Once side effects.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to trace every stage from the local ACID commit through Polling vs WAL CDC, Debezium, and the atomic Dedup Table."],
      learned: 3,
    }),

    base({
      short: "Real Patterns",
      tag: "TECHNIQUE",
      title: "Four production delivery patterns compared side by side",
      scene: {
        kind: "delivery-patterns",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Four production delivery patterns",
        moments: [
          {
            label: "1/4 · Outbox + Polling",
            html: true,
            text:
              rpPill("Lowest ops overhead · ~500 ms–2 s lag", "info") +
              rpFlow("ACID Outbox TX → Worker polls DB", "Kafka → Idempotent Consumer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring a <b>student with a bicycle to check your outgoing mail tray every second</b>: zero fancy machinery to maintain, totally reliable for a neighborhood shop, just not built for 10,000 packages a second!",
              ) +
              rpCard(
                "what",
                "How Outbox + Polling works in production",
                "Your service commits business state + an <code>outbox</code> row in one <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction. A scheduled worker runs <code>SELECT ... FOR UPDATE SKIP LOCKED</code> every ~<b>500 ms (milliseconds)</b>, publishes to Kafka, and marks rows sent. Pair with a consumer dedup table for Effectively-Once results.",
              ) +
              rpCard(
                "good",
                "When to pick it",
                "Startups and small-to-medium services (&lt;<b>1,000</b> events/sec) that want rock-solid reliability without operating Kafka Connect or Debezium.",
              ),
          },
          {
            label: "2/4 · Outbox + CDC",
            html: true,
            text:
              rpPill("Gold standard at scale · ~10–50 ms lag", "ok") +
              rpFlow("ACID Outbox TX → WAL → Debezium CDC", "Kafka → Idempotent Consumer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Installing a <b>high-speed conveyor belt directly under the cash register</b>: every receipt glides straight to the shipping bay in milliseconds without anyone stopping to check a tray!",
              ) +
              rpCard(
                "what",
                "How Outbox + CDC (Change Data Capture) works in production",
                "Your service writes to the <code>outbox</code> table in the same <b>DB (Database)</b> transaction, and <b>Debezium</b> tails the <b>WAL (Write-Ahead Log)</b> to publish events in ~<b>10–50 ms (milliseconds)</b> with zero polling load. Downstream consumers deduplicate using <code>event_id</code>.",
              ) +
              rpCard(
                "bad",
                "Operational trade-off",
                "You must run and monitor Kafka Connect, Debezium, and database replication slots (if Debezium stalls for hours, an unconsumed replication slot can fill primary disk space).",
              ),
          },
          {
            label: "3/4 · Kafka Transactions",
            html: true,
            text:
              rpPill("Kafka-to-Kafka EOS · Native atomic stream", "warn") +
              rpFlow("Consume Topic A → Transform → Produce Topic B", "Commit offset + output in 1 Kafka TX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving money <b>between two accounts inside the exact same bank</b>: the bank's own internal ledger can debit Account A and credit Account B in one atomic step!",
              ) +
              rpCard(
                "what",
                "How Kafka Transactions (EOS — Exactly-Once Semantics) work",
                "Kafka's native <b>EOS (Exactly-Once Semantics)</b> combines an <b>idempotent producer</b> (sequence numbers per partition so broker retries never duplicate) with a <b>Transaction Coordinator</b> that atomically commits both the input topic offset and the output topic messages. Downstream readers set <code>isolation.level=read_committed</code> so they never see aborted messages.",
              ) +
              rpCard(
                "bad",
                "Strict boundary warning",
                "Kafka <b>EOS (Exactly-Once Semantics)</b> ONLY works inside <i>Kafka-to-Kafka</i> pipelines (such as Kafka Streams or Flink). It cannot wrap an external PostgreSQL <b>DB (Database)</b> or third-party Stripe <b>API (Application Programming Interface)</b>!",
              ),
          },
          {
            label: "4/4 · Idempotency Keys",
            html: true,
            text:
              rpPill("Client → API retry safety · Stripe pattern", "ok") +
              rpFlow("POST /pay + Idempotency-Key: k-842", "Retry? Return cached HTTP 200 response", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>unique order slip #842 on your coffee request</b> when Wi-Fi flickers: if your phone accidentally sends the request twice, the barista hands back the same receipt instead of charging you for two lattes!",
              ) +
              rpCard(
                "what",
                "How HTTP (Hypertext Transfer Protocol) Idempotency Keys work",
                "Before calling a mutating <b>API (Application Programming Interface)</b> like <code>POST /charges</code>, the client generates a unique <code>Idempotency-Key</code> header. The server stores that key alongside the request fingerprint and response in its <b>DB (Database)</b> or Redis with a <b>TTL (Time To Live)</b> (for example, <b>24 hours</b>). If the client retries after a mobile timeout, the server sees the existing key and replays the original <b>HTTP (Hypertext Transfer Protocol)</b> response without charging twice.",
              ) +
              rpCard(
                "good",
                "Why it pairs with Outbox",
                "<b>Idempotency Keys</b> protect the <i>front door</i> (client-to-API retries), while <b>Outbox + CDC + Dedup Table</b> protects the <i>back door</i> (service-to-Kafka-to-consumer events).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing Between the 4 Delivery Patterns",
        subtitle: "Match each boundary of your architecture — client HTTP (Hypertext Transfer Protocol), DB-to-Kafka, and Kafka-to-Kafka — to the exact pattern built for it.",
        chain: ["Client → API key", "DB → Kafka Outbox", "Poll vs WAL CDC", "Kafka-to-Kafka EOS"],
        items: [
          {
            badge: "Front Door",
            label: "Protect client retries with Idempotency Keys",
            detail: "Store Idempotency-Key with a 24-hour TTL (Time To Live) so flaky mobile retries never double-charge.",
            tone: "info",
          },
          {
            badge: "Small Scale",
            label: "Outbox + Polling Publisher",
            detail: "Zero extra infra, ~500 ms–2 s lag; ideal under ~1,000 events/sec.",
            tone: "info",
          },
          {
            badge: "High Scale",
            label: "Outbox + Debezium CDC (Change Data Capture)",
            detail: "Tails the WAL (Write-Ahead Log) in ~10–50 ms (milliseconds) with zero DB polling load.",
            tone: "ok",
          },
          {
            badge: "Stream Only",
            label: "Kafka Transactions (EOS — Exactly-Once Semantics)",
            detail: "Atomic consume-transform-produce strictly within Kafka-to-Kafka stream pipelines.",
            tone: "warn",
          },
        ],
      },
      text: ["Compare all 4 production patterns — Outbox + Polling, Outbox + CDC, Kafka Transactions, and HTTP Idempotency Keys."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right delivery guarantee & pattern for 4 real workloads",
      scene: {
        kind: "delivery-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick delivery pattern by workload",
        moments: [
          {
            label: "Payment Charge",
            html: true,
            text:
              rpPill("Winner: Idempotency Key + Outbox + Dedup", "ok") +
              rpFlow("POST /charge (Idempotency-Key)", "ACID Ledger + Outbox → Dedup Consumer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank teller checking both your receipt number at the window AND the ledger stamp in the back room</b> — neither a shaky phone signal nor a server restart can ever charge you twice!",
              ) +
              rpCard(
                "what",
                "Why Idempotency Key + Transactional Outbox wins",
                "Charging a credit card twice destroys user trust, and losing a paid receipt breaks accounting. Protect the client <b>HTTP (Hypertext Transfer Protocol)</b> boundary with an <b>Idempotency Key</b> (24-hour <b>TTL (Time To Live)</b>), commit the ledger entry + <code>PaymentCaptured</code> outbox row in one <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction, and deduplicate downstream notifications via a <code>processed_events</code> table.",
              ) +
              rpCard(
                "bad",
                "Why dual write or At-Most-Once fails",
                "At-Most-Once silently drops paid receipts, and a raw dual write between the payment <b>DB (Database)</b> and Kafka risks charging a customer without ever fulfilling their order.",
              ),
          },
          {
            label: "Analytics Metrics",
            html: true,
            text:
              rpPill("Winner: At-Most-Once (Fire & Forget)", "warn") +
              rpFlow("100k clicks/sec → Async batch", "No Outbox · ~2 ms · Tiny loss acceptable", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting <b>foot traffic outside a mall with a clicker</b>: if you miss 1 shopper out of 10,000 while sneezing, the hourly trend chart is still 99.99% accurate and nobody waits in line!",
              ) +
              rpCard(
                "what",
                "Why At-Most-Once wins for high-volume telemetry",
                "Page views, hover pings, and server latency samples arrive at <b>100,000+</b> events/sec. Wrapping them in <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> outbox tables or dedup joins would burn massive <b>DB (Database)</b> disk <b>I/O (Input/Output)</b> for zero business value. Send asynchronously with <b>At-Most-Once</b> (~<b>2 ms (milliseconds)</b>) and accept negligible loss.",
              ) +
              rpCard(
                "good",
                "Interview nuance",
                "Separate <i>approximate product analytics</i> (At-Most-Once) from <i>ad-click billing</i> (Effectively-Once with dedup) — billing involves real money!",
              ),
          },
          {
            label: "Order Confirmation",
            html: true,
            text:
              rpPill("Winner: Outbox + CDC + Idempotent Consumer", "ok") +
              rpFlow("Order + Outbox TX → Debezium WAL CDC", "Email & Shipping deduplicate by event_id", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stapling the <b>kitchen ticket to the paid order</b> and letting the mailroom runner deliver it to both the chef and the delivery driver, each crossing off the order number once done!",
              ) +
              rpCard(
                "what",
                "Why Outbox + CDC (Change Data Capture) wins",
                "When a shopper clicks “Place Order,” the Order Service must save the order in its <b>DB (Database)</b> and reliably notify Inventory, Shipping, and Email. Committing <code>orders</code> + <code>outbox</code> in one <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction and streaming via <b>Debezium</b> <b>WAL (Write-Ahead Log)</b> <b>CDC (Change Data Capture)</b> guarantees zero lost orders and ~<b>10–50 ms (milliseconds)</b> lag, while each consumer deduplicates by <code>event_id</code>.",
              ) +
              rpCard(
                "good",
                "Low-scale alternative",
                "If traffic is modest (&lt;<b>1,000</b> orders/sec), start with <b>Outbox + Polling Publisher</b> first and swap only the relay to Debezium later without changing the app code!",
              ),
          },
          {
            label: "Bank Transfer Stream",
            html: true,
            text:
              rpPill("Winner: Kafka Transactions (EOS)", "info") +
              rpFlow("transfers.in → Kafka Streams TX", "transfers.settled + offset committed atomically", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automated sorting machine inside a single post office building</b> that stamps “Processed” on the incoming bin and drops the letter into the outgoing bin in one synchronized gear turn!",
              ) +
              rpCard(
                "what",
                "Why Kafka Transactions — EOS (Exactly-Once Semantics) — wins here",
                "When a real-time fraud or settlement pipeline reads from one Kafka topic, enriches or aggregates balances in-stream, and writes to another Kafka topic with no external <b>DB (Database)</b> in the loop, native Kafka <b>EOS (Exactly-Once Semantics)</b> gives atomic read-process-write semantics out of the box.",
              ) +
              rpCard(
                "why",
                "When to switch back to Outbox + Dedup",
                "The instant the final settlement step writes out to a PostgreSQL ledger or external bank <b>API (Application Programming Interface)</b>, switch to an <b>Idempotent Consumer</b> with a dedup table.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see which delivery guarantee and pattern fits best — and why over-engineering hurts."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Delivery Guarantees & Transactional Outbox in an interview",
      scene: {
        kind: "delivery-interview",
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
              rpFlow("Same DB ACID Outbox TX → WAL CDC", "At-Least-Once Kafka → Dedup Table = Effectively-Once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three safety locks on one shipment</b>: staple the event inside the database commit (<b>Outbox</b>), stream it from the log (<b>CDC</b>), and stamp every ticket on arrival (<b>Idempotent Consumer</b>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Writing to a <b>DB (Database)</b> and Kafka in two separate calls causes the <b>Dual-Write Problem</b> — risking lost events or ghost events. Instead, I use the <b>Transactional Outbox</b> pattern: commit the business row and an outbox event row in one local <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction, relay it via <b>WAL (Write-Ahead Log)</b>-based <b>CDC (Change Data Capture)</b> like Debezium for <b>At-Least-Once</b> delivery, and pair it with an <b>Idempotent Consumer</b> dedup table (plus <b>HTTP (Hypertext Transfer Protocol)</b> Idempotency Keys at the <b>API (Application Programming Interface)</b> edge) to achieve <b>Effectively-Once</b> side effects.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "In 30 crisp seconds you diagnose dual writes, avoid slow <b>2PC (Two-Phase Commit)</b>, name both Outbox + CDC and consumer deduplication, and cover the client API edge.",
              ),
          },
          {
            label: "Q1 · Dual-Write Bug",
            html: true,
            text:
              rpPill("Classic bug · Why not DB + Kafka?", "bad") +
              rpFlow("DB ✓ + Kafka ✕ = Lost Event", "Kafka ✓ + DB ✕ = Ghost Event", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a check in your ledger and mailing it in <b>two separate errands</b>: if you trip between them, either the check is recorded but never mailed, or it is mailed with no record!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>DB (Database)</b> and Kafka cannot share a single local transaction. If I commit to the database first and crash before publishing, downstream services miss the event forever (lost event). If I publish to Kafka first and the database rolls back, consumers process an order that does not exist (ghost event). Wrapping both in distributed <b>2PC (Two-Phase Commit)</b> kills throughput and isn't supported by Kafka, so I commit both the business row and an <code>outbox</code> row in one local <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction instead.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “I'll just put the Kafka publish inside a try/catch after the DB commit and retry 3 times” — if the pod crashes or loses power right after commit, in-memory retries die with the pod!",
              ),
          },
          {
            label: "Q2 · Exactly-Once Myth",
            html: true,
            text:
              rpPill("Network reality · Effectively-Once", "warn") +
              rpFlow("Pure network Exactly-Once = Impossible", "At-Least-Once + Idempotency = Effectively-Once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "You can never stop a friend from <b>accidentally texting you twice when signal drops</b>, so instead you recognize the repeat message and only act on it once!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Strict packet-level Exactly-Once delivery across a network is impossible because acknowledgments can always get lost, forcing a retry. In production, we achieve <b>Effectively-Once</b> processing by combining <b>At-Least-Once</b> delivery with an <b>Idempotent Consumer</b> that records each <code>event_id</code> in a dedup table inside the same <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transaction as the business update. Native Kafka <b>EOS (Exactly-Once Semantics)</b> only covers Kafka-to-Kafka streams — not external databases or payment APIs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand distributed failure modes rather than blindly repeating “just turn on Kafka Exactly-Once.”",
              ),
          },
          {
            label: "Q3 · Polling vs CDC",
            html: true,
            text:
              rpPill("Architecture trade-off · Relay choice", "info") +
              rpFlow("Polling (~500 ms–2 s, simple)", "WAL CDC (~10–50 ms, zero DB query load)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Checking the mailbox every second</b> (Polling) versus getting an <b>instant push notification from the mail slot sensor</b> (CDC) — the first is simpler to set up, the second scales cleanly to thousands of letters!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>Polling Publisher</b> queries the <code>outbox</code> table every ~<b>500 ms (milliseconds)</b> to <b>2 seconds</b> using <code>FOR UPDATE SKIP LOCKED</code> — it needs zero extra infrastructure, so it is great under ~<b>1,000</b> events/sec, but adds read load and polling lag. Log-based <b>CDC (Change Data Capture)</b> with <b>Debezium</b> tails PostgreSQL's <b>WAL (Write-Ahead Log)</b> directly for ~<b>10–50 ms (milliseconds)</b> lag and zero primary query overhead, at the cost of operating Kafka Connect and monitoring replication slots so disk doesn't fill if a connector stalls.”</i>",
              ) +
              rpCard(
                "good",
                "Senior pragmatic move",
                "Mention that because both relays read the exact same <code>outbox</code> table, you can launch with Polling on day 1 and upgrade to Debezium <b>CDC (Change Data Capture)</b> later with zero application rewrite.",
              ),
          },
          {
            label: "Q4 · Idempotency Key",
            html: true,
            text:
              rpPill("API retry safety · Front-door guard", "ok") +
              rpFlow("Idempotency-Key + TTL (24h)", "Same key → Replay cached HTTP response", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a cashier a <b>numbered voucher #842</b>: if the room goes dark and you hand over #842 again, they check their log, see #842 was already redeemed, and hand you your receipt copy instead of charging twice!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For mutating endpoints like <code>POST /payments</code>, the client generates a unique <code>Idempotency-Key</code> header before sending. On the server, I acquire a lock or unique DB constraint on that key, store a hash of the request parameters (returning <b>HTTP (Hypertext Transfer Protocol)</b> 409/422 if the same key is reused with a different payload), execute the charge + outbox commit atomically, and save the serialized response with a <b>TTL (Time To Live)</b> of <b>24 hours</b>. Any client retry gets the exact cached response with zero double-charging.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Calling out the request-fingerprint check, concurrency race lock, and <b>TTL (Time To Live)</b> expiration shows real production experience with payment APIs.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on Dual Writes, Exactly-Once, Polling vs CDC, and Idempotency Keys."],
      learned: 5,
    }),
  ],
};
