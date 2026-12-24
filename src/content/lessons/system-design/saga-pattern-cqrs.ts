import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Sagas & CQRS — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Two Patterns    · Saga Pattern and CQRS (Command Query Responsibility Segregation) side by side
 *   2 Saga Pattern    · What, Why & Where, Happy Path, Step 3 Fails, Compensating Undo, Choreography, and Orchestration
 *   3 CQRS Read/Write · What, Why & Where, Command Side, Event Projection, Read Side, Read Lag Caveat, and Event Sourcing Link
 *   4 Real Patterns   · 2PC vs Saga, Choreography vs Orch, Plain CQRS, and CQRS + Event Sourcing
 *   5 Choose          · Flight + Hotel Booking, Order Checkout + Feed, Single-DB Admin App, and Banking Audit Ledger
 *   6 Interview       · Interactive whiteboard Q&As (Full flow, Why Not 2PC?, Semantic Undo, Choreo vs Orch, CQRS Lag Fix)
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

export const sagaCqrsLesson: Lesson = {
  slug: "saga-pattern-cqrs",
  title: "Sagas & CQRS",
  subtitle:
    "Coordinate multi-service workflows safely without locking databases using the Saga Pattern, and scale reads and writes independently with CQRS (Command Query Responsibility Segregation).",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why microservices break single-database ACID (Atomicity, Consistency, Isolation, Durability) transactions and how Sagas replace blocking locks",
    "Trace Saga happy paths, failures, and semantic compensating undo actions across Choreography and Orchestration",
    "Split write models from fast read projections using CQRS (Command Query Responsibility Segregation) and handle eventual read lag gracefully",
    "Distinguish Plain CQRS from CQRS + Event Sourcing, and compare 2PC (Two-Phase Commit) against Sagas in production",
    "Pick the right pattern for travel bookings, checkout + feeds, simple admin apps, and banking audit ledgers in interviews",
  ],
  steps: [
    base({
      short: "Two Patterns",
      tag: "PROBLEM",
      title: "Two patterns that keep microservices reliable and fast at scale",
      scene: {
        kind: "saga-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Two core patterns",
        moments: [
          {
            label: "1 · Saga Pattern",
            html: true,
            text:
              rpPill("Multi-service workflow safety", "info") +
              rpFlow("Order → Pay → Inventory", "If Step 3 fails → Run undo steps in reverse", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Booking a <b>flight, hotel, and rental car from three different companies</b>: there is no single magic undo button across all three, so if the car rental sells out, you call the hotel and airline to cancel and refund your earlier bookings!",
              ) +
              rpCard(
                "what",
                "What the Saga Pattern solves",
                "In microservices, each service owns its own <b>DB (Database)</b>, so you lose single-database <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions. A <b>Saga</b> breaks one big business workflow into a chain of small local commits; if a later step fails, earlier services run <b>compensating transactions</b> (semantic undo actions like refunding a charge or releasing stock) in reverse order.",
              ) +
              rpCard(
                "why",
                "Why it beats locking",
                "Holding locks across multiple databases via <b>2PC (Two-Phase Commit)</b> freezes traffic whenever one service slows down; Sagas keep every service fast and independent.",
              ),
          },
          {
            label: "2 · CQRS",
            html: true,
            text:
              rpPill("Split writes from reads", "ok") +
              rpFlow("Commands → Write DB", "Events → Fast Read DB (~5 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A busy restaurant with a <b>separate order kitchen (writes)</b> and a <b>printed menu display board (reads)</b>: 500 hungry diners can read the board in 2 seconds without crowding the chefs while they cook!",
              ) +
              rpCard(
                "what",
                "What CQRS (Command Query Responsibility Segregation) solves",
                "<b>CQRS (Command Query Responsibility Segregation)</b> separates the <b>Command side</b> (writes that validate rules and mutate normalized tables) from the <b>Query side</b> (pre-joined, read-optimized views served in a few <b>ms (milliseconds)</b>). When a command succeeds, an event updates the read store asynchronously.",
              ) +
              rpCard(
                "good",
                "Why teams pair Sagas + CQRS",
                "Sagas coordinate safe writes across microservices, while <b>CQRS (Command Query Responsibility Segregation)</b> stitches their events into fast dashboards and search feeds without slow cross-service joins.",
              ),
          },
        ],
      },
      text: ["Click each pattern to see how Sagas keep multi-service writes consistent and how CQRS keeps reads blazing fast."],
      learned: 1,
    }),

    base({
      short: "Saga Pattern",
      tag: "TECHNIQUE",
      title: "Saga Pattern step by step: local commits, failures, and compensating undos",
      scene: {
        kind: "saga-flows",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Saga Pattern lifecycle",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Sequence of local commits", "info") +
              rpFlow("T1 → T2 → T3", "No global lock · Paired with Undo C2 → C1", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay race with a safety plan</b>: each runner finishes their own lap locally and hands off the baton, and if Runner 3 trips, Runners 2 and 1 cleanly walk back their moves instead of freezing the whole stadium!",
              ) +
              rpCard(
                "what",
                "What a Saga actually is",
                "A <b>Saga</b> is a sequence of local <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions inside separate services (<code>T1</code>, <code>T2</code>, <code>T3</code>). Each step commits to its own <b>DB (Database)</b> right away and triggers the next step, while defining a matching <b>compensating action</b> (<code>C1</code>, <code>C2</code>) to undo its business effect if a later step fails.",
              ) +
              rpCard(
                "why",
                "Key insight for freshers",
                "A Saga does <i>not</i> give instant all-or-nothing isolation across services — instead, it guarantees <b>eventual atomicity</b>: either every step finishes, or every completed step is semantically undone.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("When monolith ACID breaks", "warn") +
              rpFlow("1 Shared DB → ACID", "3 Microservice DBs → Saga Pattern", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving from a <b>single family notebook</b> (where one pen strokes out a mistake cleanly) to <b>three separate company ledgers</b> (airline, hotel, bank) where no single person owns all three books!",
              ) +
              rpCard(
                "what",
                "Why & where teams use Sagas",
                "Inside one <b>SQL (Structured Query Language)</b> database, a single <code>BEGIN ... COMMIT</code> gives full <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> safety. Once you split into Order, Payment, and Inventory services — each with its own <b>DB (Database)</b> — a single transaction cannot span them. Sagas shine in <b>e-commerce checkouts, travel bookings, ride-hailing trips, and food delivery workflows</b>.",
              ) +
              rpCard(
                "bad",
                "Where NOT to use a Saga",
                "If all your tables live inside one single database, skip Sagas completely and just use a normal local database transaction!",
              ),
          },
          {
            label: "3 · Happy Path",
            html: true,
            text:
              rpPill("All 3 services succeed", "ok") +
              rpFlow("1. Order Created → 2. Card Charged", "3. Stock Reserved → Order Confirmed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Ordering a <b>custom pizza online</b>: the order ticket prints, your card clears, and the kitchen grabs the last box of dough — each station does its job in ~20 <b>ms (milliseconds)</b> and passes the ticket along!",
              ) +
              rpCard(
                "what",
                "Tracing the happy path",
                "<b>Step 1 (Order Service):</b> writes <code>PENDING</code> to the Order <b>DB (Database)</b>.<br/><b>Step 2 (Payment Service):</b> charges $80 and commits locally.<br/><b>Step 3 (Inventory Service):</b> reserves 1 item and commits locally.<br/>Finally, Order updates from <code>PENDING</code> to <code>CONFIRMED</code> — zero cross-database locks were ever held.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Every database commits in a few <b>ms (milliseconds)</b>, so throughput stays high even during flash sales.",
              ),
          },
          {
            label: "4 · Step 3 Fails",
            html: true,
            text:
              rpPill("Partial commit problem", "bad") +
              rpFlow("Order OK · Payment $80 OK", "Inventory = 0 left → FAIL!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Paying the cashier for a <b>concert T-shirt</b>, walking to the pickup counter, and hearing <b>“sorry, we just handed out the last Medium!”</b> — your money is already taken, so the store cannot just shrug and walk away!",
              ) +
              rpCard(
                "what",
                "What breaks when Step 3 fails",
                "Order is already committed as <code>PENDING</code> and Payment already committed the $80 charge in its own <b>DB (Database)</b>. Because those local transactions finished seconds ago, you <b>cannot run a database rollback</b> — the charge is already permanent in the Payment ledger.",
              ) +
              rpCard(
                "why",
                "Why naive retries aren't enough",
                "Retrying an out-of-stock warehouse 10 times still returns zero items. The workflow must now actively reverse Steps 2 and 1.",
              ),
          },
          {
            label: "5 · Compensating Undo",
            html: true,
            text:
              rpPill("Semantic reverse actions", "warn") +
              rpFlow("Inventory Failed", "C2: Refund $80 → C1: Mark Order CANCELLED", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank statement that never uses white-out</b>: instead of erasing a $80 debit line, the bank posts a brand-new <b>+$80 refund line</b> so the net balance returns to zero with a clear audit trail!",
              ) +
              rpCard(
                "what",
                "How compensating transactions work",
                "Sagas run <b>compensating actions</b> in reverse order: Payment executes <code>C2: Refund $80</code> (a new forward write, not a row deletion), and Order executes <code>C1: Mark CANCELLED</code>. Compensations must be <b>idempotent</b> (safe to retry multiple times without refunding twice) and routed to a <b>DLQ (Dead Letter Queue)</b> for ops alerting if retries ever exhaust.",
              ) +
              rpCard(
                "bad",
                "Watch out for dirty reads",
                "Because Payment committed before Inventory failed, another screen briefly saw the $80 charge — mark orders <code>PENDING</code> until the final step succeeds to protect the <b>UI (User Interface)</b>.",
              ),
          },
          {
            label: "6 · Choreography",
            html: true,
            text:
              rpPill("Event-driven · No central boss", "info") +
              rpFlow("Order emits event", "Payment listens → Inventory listens", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>jazz band on stage</b>: there is no conductor waving a baton — the drummer listens to the pianist and jumps in on cue, which feels effortless with 3 players but turns chaotic with 12!",
              ) +
              rpCard(
                "what",
                "How Choreography Sagas work",
                "Each service publishes domain events (like <code>OrderCreated</code> or <code>PaymentCharged</code>) to a message broker such as Kafka or RabbitMQ. Downstream services subscribe and react on their own, and on failure publish <code>StockFailed</code> so upstream services trigger their own undo steps.",
              ) +
              rpCard(
                "good",
                "Best fit & limit",
                "Clean and loosely coupled for <b>2–4 simple steps</b>. Beyond 4 steps, the flow becomes scattered across many repos and hard to debug (cyclic event spaghetti).",
              ),
          },
          {
            label: "7 · Orchestration",
            html: true,
            text:
              rpPill("Central state machine boss", "ok") +
              rpFlow("Saga Orchestrator", "Commands T1 → T2 → T3 (or Undo C2 → C1)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airline flight coordinator with a checklist</b>: one central person tells Check-In, Baggage, and Boarding when to act, and if Baggage stalls, the coordinator knows the exact status and cancels in order!",
              ) +
              rpCard(
                "what",
                "How Orchestration Sagas work",
                "A dedicated <b>Saga Orchestrator</b> (often built with Temporal, Amazon Web Services Step Functions, or a stateful workflow service) owns the state machine. It sends explicit commands via <b>API (Application Programming Interface)</b> or queues to each worker service, tracks every reply, and triggers exact compensating commands on failure.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Easy to visualize, monitor, and change complex <b>5–15 step workflows</b> — just keep the orchestrator thin so it only coordinates steps and never steals business logic.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Saga Pattern Execution & Compensation Flow",
        subtitle: "How a multi-service workflow progresses through local commits and safely reverses when a downstream step fails.",
        chain: ["Local Commit T1", "Local Commit T2", "Step T3 Fails", "Compensate C2", "Compensate C1"],
        items: [
          {
            badge: "Step 1",
            label: "Order Service commits PENDING locally",
            detail: "Writes a local ACID (Atomicity, Consistency, Isolation, Durability) row in its own DB (Database) in a few ms (milliseconds) with zero cross-service locks.",
            tone: "info",
          },
          {
            badge: "Step 2",
            label: "Payment Service charges card locally",
            detail: "Commits the $80 charge in its own DB (Database) and signals the next step via Choreography event or Orchestrator reply.",
            tone: "ok",
          },
          {
            badge: "Failure",
            label: "Inventory Service rejects out-of-stock item",
            detail: "Step 3 fails after Steps 1 and 2 already committed, so a classic database rollback is impossible.",
            tone: "bad",
          },
          {
            badge: "Undo C2",
            label: "Payment runs idempotent Refund",
            detail: "Issues a semantic compensating refund transaction; retries safely and escalates stuck failures to a DLQ (Dead Letter Queue).",
            tone: "warn",
          },
          {
            badge: "Undo C1",
            label: "Order marks status CANCELLED",
            detail: "Closes the workflow cleanly so the user's UI (User Interface) reflects the final cancelled state with full audit history.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→7 to trace a Saga from local commits to failure, semantic undo, Choreography, and Orchestration."],
      learned: 2,
    }),

    base({
      short: "CQRS Read/Write",
      tag: "TECHNIQUE",
      title: "CQRS (Command Query Responsibility Segregation): separate write safety from read speed",
      scene: {
        kind: "saga-cqrs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "CQRS architecture",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Commands ≠ Queries", "info") +
              rpFlow("Commands (Write Model)", "Queries (Read Model · Fast Views)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>library's cataloging back-office vs its public search kiosk</b>: librarians carefully check and stamp new books in the back room (Writes), while hundreds of readers search a pre-indexed kiosk in seconds (Reads)!",
              ) +
              rpCard(
                "what",
                "What CQRS (Command Query Responsibility Segregation) means",
                "<b>CQRS (Command Query Responsibility Segregation)</b> splits your application into two distinct models: <b>Commands</b> that change state (<code>PlaceOrder</code>, <code>UpdatePrice</code>) and <b>Queries</b> that only read state (<code>GetOrderSummary</code>, <code>SearchCatalog</code>). Each side uses its own schema — and often its own <b>DB (Database)</b> — tuned strictly for its job.",
              ) +
              rpCard(
                "why",
                "Why one shared schema hurts",
                "Normalized <b>SQL (Structured Query Language)</b> tables keep writes clean and duplicate-free, but force heavy 6-table joins on every page load.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Asymmetric read/write workloads", "ok") +
              rpFlow("100 writes/sec · 50,000 reads/sec", "Scale Read DBs independently", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium ticket office vs the stadium scoreboard</b>: only a few scorekeepers update the score, while 60,000 fans glance at the scoreboard every second — you never make fans walk into the scorekeeper's booth!",
              ) +
              rpCard(
                "what",
                "Where CQRS shines in real apps",
                "Use <b>CQRS (Command Query Responsibility Segregation)</b> when reads vastly outnumber writes (for example, 100:1 in e-commerce feeds, analytics dashboards, or social timelines), or when a single <b>UI (User Interface)</b> screen needs data combined from 4 different microservices without slow live <b>API (Application Programming Interface)</b> fan-outs.",
              ) +
              rpCard(
                "bad",
                "Where CQRS is overkill",
                "For a simple internal admin panel with 500 users and basic forms, splitting into two databases adds unnecessary moving parts.",
              ),
          },
          {
            label: "3 · Command Side",
            html: true,
            text:
              rpPill("Strict rules · Source of truth", "info") +
              rpFlow("POST /orders (Command)", "Validate → Commit to Write DB (~15 ms)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank teller verifying your signature and balance</b> before recording a deposit in the master vault book — slow enough to be 100% accurate, never cutting corners!",
              ) +
              rpCard(
                "what",
                "How the Command side works",
                "The Command service receives intent-driven requests (like <code>PlaceOrder</code>), validates business invariants (stock available, valid coupon, non-negative total), and commits to a normalized <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>. It returns only an acknowledgement or new order reference — never a huge pre-joined view.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Because heavy dashboard queries never touch the Write <b>DB (Database)</b>, checkout writes stay fast and predictable under load.",
              ),
          },
          {
            label: "4 · Event Projection",
            html: true,
            text:
              rpPill("Async sync bridge", "warn") +
              rpFlow("Write DB / Outbox → CDC", "Projector builds Read View (~50–200 ms)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>newspaper typesetter listening to the wire</b>: the moment a reporter files a story, the typesetter formats a clean front-page summary card so readers never have to sift through raw reporter notes!",
              ) +
              rpCard(
                "what",
                "How writes flow to the Read side",
                "After committing a write, the Command side publishes an event safely using the <b>Transactional Outbox</b> pattern or <b>CDC (Change Data Capture)</b> — streaming committed database log changes into Kafka. A <b>Projector</b> worker consumes each event, reshapes the data into a denormalized card, and upserts it into the Read store.",
              ) +
              rpCard(
                "why",
                "Why Outbox / CDC matters",
                "Writing to a <b>DB (Database)</b> and then calling Kafka separately can crash in between; <b>CDC (Change Data Capture)</b> or an Outbox table guarantees the event is never lost.",
              ),
          },
          {
            label: "5 · Read Side",
            html: true,
            text:
              rpPill("Pre-joined · Zero-join reads", "ok") +
              rpFlow("GET /feed (Query)", "1 key lookup in Read DB (~5 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Grabbing a <b>pre-packed bento lunch box from the fridge</b> instead of cooking rice, grilling salmon, and slicing veggies from scratch every time a customer walks in!",
              ) +
              rpCard(
                "what",
                "How the Read side achieves ~5 ms speed",
                "The Query service reads from purpose-built stores — such as <b>Elasticsearch</b> for full-text search, <b>Redis</b> for hot user feeds, or a denormalized document <b>DB (Database)</b> for order history screens. Every screen reads its exact pre-shaped record in a single lookup (~<b>5 ms (milliseconds)</b>) with zero joins.",
              ) +
              rpCard(
                "good",
                "Bonus superpower",
                "You can build <b>multiple Read views</b> from the exact same event stream — one for mobile search, one for merchant analytics, and one for customer support.",
              ),
          },
          {
            label: "6 · Read Lag Caveat",
            html: true,
            text:
              rpPill("Eventual consistency window", "bad") +
              rpFlow("User saves profile", "Refreshes 30 ms later → Sees old name!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Changing your <b>home address at the post office</b> and checking your mailbox 10 seconds later — the clerk accepted your form, but the delivery truck needs a moment to update the route sheet!",
              ) +
              rpCard(
                "what",
                "The #1 CQRS pitfall: stale read lag",
                "Because the Projector updates the Read <b>DB (Database)</b> asynchronously (typically <b>50–200 ms (milliseconds)</b>, or seconds during a traffic spike), a user who immediately refreshes after clicking Save might see stale data.",
              ) +
              rpCard(
                "good",
                "How senior engineers fix read lag",
                "Use <b>optimistic UI (User Interface) updates</b> (show the saved value instantly in the browser), return the updated state directly from the Command <b>API (Application Programming Interface)</b>, or pass a <b>version token</b> so the Read side waits briefly until its projection catches up to that exact version.",
              ),
          },
          {
            label: "7 · Event Sourcing Link",
            html: true,
            text:
              rpPill("Optional pair · Not mandatory", "info") +
              rpFlow("Append-only Event Log", "Replay events → Rebuild any Read View", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>bank passbook of every deposit and withdrawal ever made</b> (Event Sourcing) instead of overwriting just today's balance — you can always replay the passbook to compute any summary chart!",
              ) +
              rpCard(
                "what",
                "How CQRS connects to Event Sourcing",
                "<b>Event Sourcing</b> stores every state change as an immutable append-only event (<code>MoneyDeposited</code>, <code>MoneyWithdrawn</code>) instead of updating rows in place. Because querying an event log directly is slow, teams pair it with <b>CQRS (Command Query Responsibility Segregation)</b> so Projectors build fast Read views from the log.",
              ) +
              rpCard(
                "why",
                "Crucial clarification",
                "You can use <b>Plain CQRS</b> with a normal <b>SQL (Structured Query Language)</b> write table + <b>CDC (Change Data Capture)</b> without Event Sourcing — only add Event Sourcing when you truly need full time-travel audits.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "CQRS Write-to-Read Projection Pipeline",
        subtitle: "How commands commit safely to a normalized write store and asynchronously materialize into ultra-fast read views.",
        chain: ["Command API", "Write DB (ACID)", "Outbox / CDC Event", "Projector Worker", "Read DB (~5 ms)"],
        items: [
          {
            badge: "Command",
            label: "Validate business intent",
            detail: "Command API (Application Programming Interface) checks invariants and rejects invalid writes before touching storage.",
            tone: "info",
          },
          {
            badge: "Write DB",
            label: "Commit normalized state",
            detail: "Stores authoritative rows in an ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) DB (Database).",
            tone: "ok",
          },
          {
            badge: "Stream",
            label: "Publish reliably via Outbox or CDC",
            detail: "CDC (Change Data Capture) or a Transactional Outbox emits the committed event to a broker without dual-write data loss.",
            tone: "warn",
          },
          {
            badge: "Project",
            label: "Reshape into screen-ready cards",
            detail: "Idempotent projector workers denormalize data into search indexes, caches, or summary tables within ~50–200 ms (milliseconds).",
            tone: "info",
          },
          {
            badge: "Query",
            label: "Serve reads in ~5 ms",
            detail: "Query API reads pre-joined views directly; UI (User Interface) handles brief lag via optimistic updates or version tokens.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to see how CQRS splits Commands from Queries, syncs via CDC, handles read lag, and links to Event Sourcing."],
      learned: 3,
    }),

    base({
      short: "Real Patterns",
      tag: "TECHNIQUE",
      title: "Real-world comparisons: 2PC vs Saga, Choreography vs Orchestration, and CQRS flavors",
      scene: {
        kind: "saga-compare",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-off comparisons",
        moments: [
          {
            label: "1/4 · 2PC vs Saga",
            html: true,
            text:
              rpPill("Blocking locks vs async undo", "warn") +
              rpFlow("2PC: Lock all DBs until commit", "Saga: Local commit + Compensate on fail", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>2PC (Two-Phase Commit)</b> is a <b>group wedding vow</b> where everyone stands frozen at the altar until every single person says “I do,” while a <b>Saga</b> is signing contracts one by one with a clean cancellation clause!",
              ) +
              rpCard(
                "what",
                "2PC (Two-Phase Commit) vs Saga Pattern",
                "<b>2PC (Two-Phase Commit)</b> uses a coordinator to hold row locks across all databases during a <i>Prepare</i> phase before sending <i>Commit</i>. It gives strong isolation, but if the coordinator or one node hangs, every locked database stalls. A <b>Saga</b> never holds cross-service locks — it trades strict isolation for high availability and handles failures with compensating actions.",
              ) +
              rpCard(
                "why",
                "Interview takeaway",
                "<b>2PC (Two-Phase Commit)</b> does not scale across independent microservices or external payment gateways (Stripe will never let you hold a lock on their DB!) — Sagas are the standard microservice choice.",
              ),
          },
          {
            label: "2/4 · Choreography vs Orch",
            html: true,
            text:
              rpPill("Decentralized vs centralized", "info") +
              rpFlow("2–4 steps → Choreography", "5+ steps / branching → Orchestration", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Choreography</b> is a <b>4-person roundabout</b> (no traffic light needed), while <b>Orchestration</b> is a <b>6-lane downtown intersection with a smart traffic controller</b> so cars never gridlock!",
              ) +
              rpCard(
                "what",
                "Choreography vs Orchestration compared",
                "<b>Choreography</b> has zero central coordinator: services react to events, keeping simple 2–4 step flows decoupled, but complex workflows become hard to trace and risk cyclic dependencies. <b>Orchestration</b> uses one central state machine (like Temporal) that commands each service — slightly more upfront setup, yet crystal-clear visibility, timeouts, and compensation ordering for complex flows.",
              ) +
              rpCard(
                "good",
                "Rule of thumb",
                "Start with Choreography for tiny linear chains; switch to Orchestration the moment you need branching, retries, or more than 4 services.",
              ),
          },
          {
            label: "3/4 · Plain CQRS",
            html: true,
            text:
              rpPill("90% of real CQRS apps", "ok") +
              rpFlow("Normalized SQL Write DB", "CDC → Elasticsearch / Redis Read DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Editing your <b>master spreadsheet (Write DB)</b> and auto-exporting a <b>read-only summary dashboard (Read DB)</b> every few seconds — simple, familiar, and zero weird new storage paradigms!",
              ) +
              rpCard(
                "what",
                "How Plain CQRS works without Event Sourcing",
                "Most production teams run <b>Plain CQRS (Command Query Responsibility Segregation)</b>: keep a standard <b>SQL (Structured Query Language)</b> table storing current state on the write side, stream row changes via <b>CDC (Change Data Capture)</b> (like Debezium), and populate fast read stores (Elasticsearch, Redis, or read replicas).",
              ) +
              rpCard(
                "good",
                "Why teams love Plain CQRS",
                "You get ~<b>5 ms (milliseconds)</b> read speed and independent scaling without the steep complexity of event versioning, snapshots, and log replays.",
              ),
          },
          {
            label: "4/4 · CQRS + Event Sourcing",
            html: true,
            text:
              rpPill("Full audit & time-travel", "info") +
              rpFlow("Append-Only Event Store", "Projections → Current Balance + Audit UI", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>chess game recorded move by move</b> (<code>1. e4 e5 2. Nf3...</code>): you can replay to see the board at any exact minute in history, or project a live scoreboard of captured pieces!",
              ) +
              rpCard(
                "what",
                "When to combine CQRS + Event Sourcing",
                "Instead of updating a balance row in place, the write side appends immutable domain events to an Event Store. Projectors consume that stream to build multiple read views, and you can replay history to fix bugs, prove regulatory compliance, or spin up a brand-new analytics view months later.",
              ) +
              rpCard(
                "bad",
                "Watch out for complexity",
                "Changing event schemas over years requires careful upcasting, and long streams need periodic <b>snapshots</b> so replays stay fast — reserve Event Sourcing for ledgers, finance, and strict audit domains.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Pattern Selection Decision Map",
        subtitle: "How senior architects choose between 2PC, Sagas, Choreography, Orchestration, Plain CQRS, and Event Sourcing.",
        chain: ["Cross-service writes?", "Pick Saga style", "Read/write mismatch?", "Add Event Sourcing?"],
        items: [
          {
            badge: "Writes",
            label: "Avoid 2PC across microservices",
            detail: "2PC (Two-Phase Commit) blocks under latency or external APIs; use Sagas with local commits and idempotent compensations.",
            tone: "bad",
          },
          {
            badge: "Saga Style",
            label: "Match workflow complexity",
            detail: "Use Choreography for 2–4 simple linear steps; use Orchestration (state machine) for 5+ steps, branching, or strict timeouts.",
            tone: "info",
          },
          {
            badge: "Reads",
            label: "Start with Plain CQRS",
            detail: "Pair a SQL (Structured Query Language) Write DB (Database) with CDC (Change Data Capture) to feed fast ~5 ms (milliseconds) read views.",
            tone: "ok",
          },
          {
            badge: "Audit",
            label: "Add Event Sourcing only when required",
            detail: "Upgrade to CQRS + Event Sourcing when compliance, financial double-entry history, or time-travel replay is a core product requirement.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare 2PC vs Sagas, Choreography vs Orchestration, Plain CQRS, and CQRS + Event Sourcing."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right pattern for 4 real-world system design scenarios",
      scene: {
        kind: "saga-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right architecture",
        moments: [
          {
            label: "Flight + Hotel Booking",
            html: true,
            text:
              rpPill("Winner: Orchestrated Saga", "ok") +
              rpFlow("Book Flight → Book Hotel → Charge Card", "Hotel full → Orchestrator cancels Flight", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>travel agent holding your whole itinerary on one clipboard</b>: if the hotel rejects your dates, the agent immediately calls the airline to cancel your seat and refunds your card in the exact right order!",
              ) +
              rpCard(
                "what",
                "Why an Orchestrated Saga wins",
                "Booking spans external airline, hotel, and payment <b>API (Application Programming Interface)</b> providers — none of them support <b>2PC (Two-Phase Commit)</b> locks. A central <b>Orchestrator</b> (such as Temporal) manages timeouts, retries, and exact reverse compensations (<code>CancelFlight</code>, <code>RefundCard</code>), routing stuck cancellations to a <b>DLQ (Dead Letter Queue)</b> for manual recovery.",
              ) +
              rpCard(
                "bad",
                "Why Choreography falls short",
                "With retries, expiry timers, and partial refund rules across 3 external vendors, event-only Choreography quickly becomes impossible to trace.",
              ),
          },
          {
            label: "Order Checkout + Feed",
            html: true,
            text:
              rpPill("Winner: Saga + Plain CQRS", "ok") +
              rpFlow("Saga writes Order/Pay/Stock", "CDC → Fast Order Feed (~5 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>busy e-commerce warehouse with two doors</b>: the back door runs a careful step-by-step checklist for packing and charging (Saga), while the front window posts a live tracking board so shoppers check status in 5 seconds (CQRS)!",
              ) +
              rpCard(
                "what",
                "Why Saga + Plain CQRS wins together",
                "Checkout spans Order, Payment, and Inventory services, so a <b>Saga</b> guarantees no double-charges or stuck stock. Meanwhile, millions of shoppers refresh their “My Orders” feed and search catalog — <b>Plain CQRS (Command Query Responsibility Segregation)</b> streams committed changes via <b>CDC (Change Data Capture)</b> into a pre-joined read store served in ~<b>5 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Handling read lag cleanly",
                "Show the newly placed order immediately in the checkout <b>UI (User Interface)</b> using the Command response so shoppers never see an empty order list during the ~100 <b>ms (milliseconds)</b> projection lag.",
              ),
          },
          {
            label: "Single-DB Admin App",
            html: true,
            text:
              rpPill("Winner: Plain ACID SQL (Skip both!)", "warn") +
              rpFlow("1 PostgreSQL DB · Low traffic", "Local ACID Transaction · Zero lag", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Driving a <b>compact sedan to the corner grocery store</b> instead of chartering a cargo plane — simple, instant, and zero airport security lines!",
              ) +
              rpCard(
                "what",
                "Why you should skip Sagas and CQRS here",
                "An internal employee or inventory admin portal with 300 staff and one <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> already gets instant <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> rollbacks and sub-10 <b>ms (milliseconds)</b> indexed queries. Adding Sagas, Kafka, and separate read databases would only introduce eventual consistency bugs and extra operational cost.",
              ) +
              rpCard(
                "why",
                "Senior interview gold",
                "Knowing when <i>not</i> to use an advanced pattern proves you design for real requirements instead of resume-driven architecture.",
              ),
          },
          {
            label: "Banking Audit Ledger",
            html: true,
            text:
              rpPill("Winner: CQRS + Event Sourcing", "info") +
              rpFlow("Append immutable ledger events", "Project live balance + compliance audit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>accountant's ink-pen ledger book</b>: you never erase yesterday's entry — every deposit, fee, and reversal is appended forever, and you can total the column to get today's balance or inspect last Tuesday's!",
              ) +
              rpCard(
                "what",
                "Why CQRS + Event Sourcing wins",
                "Financial regulators demand an immutable, tamper-evident history of every penny moved. Storing every transfer as an append-only event gives exact time-travel audits, while <b>CQRS (Command Query Responsibility Segregation)</b> projectors maintain fast current-balance views and monthly statement tables (~<b>5 ms (milliseconds)</b> reads) with periodic snapshots.",
              ) +
              rpCard(
                "good",
                "Bonus fit",
                "If a transfer crosses two separate banks, wrap the cross-bank leg in an <b>Orchestrated Saga</b> that appends a compensating reversal event on failure.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see when to use Sagas, Plain CQRS, CQRS + Event Sourcing — or neither!"],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Sagas & CQRS clearly in a system design interview",
      scene: {
        kind: "saga-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch", "ok") +
              rpFlow("Sagas = Safe multi-service writes", "CQRS = Fast independent reads", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a <b>large restaurant smoothly</b>: a <b>step-by-step kitchen workflow with a refund policy</b> handles orders across stations (<b>Saga</b>), while a <b>separate status board</b> serves hungry customers fast (<b>CQRS</b>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When microservices each own their own <b>DB (Database)</b>, we lose single-database <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions and avoid blocking <b>2PC (Two-Phase Commit)</b> locks. I use the <b>Saga Pattern</b> to run local commits across services and reverse earlier steps with idempotent compensating actions if a downstream step fails. For read-heavy screens spanning multiple services, I pair it with <b>CQRS (Command Query Responsibility Segregation)</b> — committing validated commands to a write store and streaming events via Outbox or <b>CDC (Change Data Capture)</b> into pre-joined ~5 <b>ms (milliseconds)</b> read views.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects microservice boundaries, lock avoidance, compensating undos, and CQRS read projections in one crisp 30-second flow.",
              ),
          },
          {
            label: "Q1 · Why Not 2PC?",
            html: true,
            text:
              rpPill("Locking vs availability", "bad") +
              rpFlow("2PC holds cross-DB locks", "1 slow node or external API → System stalls", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>four busy cashiers to hold their drawers open and freeze every line</b> until a fifth store across town picks up the phone — one busy signal halts the entire mall!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>2PC (Two-Phase Commit)</b> is a blocking protocol: every participating <b>DB (Database)</b> locks its rows during the Prepare phase until the coordinator broadcasts Commit. If the coordinator crashes or one service lags, locks stay stuck and throughput collapses. Worse, third-party <b>API (Application Programming Interface)</b> services like payment gateways do not expose 2PC hooks at all — so Sagas with local commits and compensations are the practical choice.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand why distributed locks destroy microservice availability and autonomy.",
              ),
          },
          {
            label: "Q2 · Semantic Undo",
            html: true,
            text:
              rpPill("Compensations ≠ DB Rollback", "warn") +
              rpFlow("Row already committed", "Issue idempotent Refund + DLQ fallback", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a <b>follow-up correction email</b> instead of trying to un-send a letter that was already delivered — you cannot erase history, so you issue a clean opposite action!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Once a Saga step commits locally, you cannot roll back the database. Instead, you run a <b>semantic compensating transaction</b> — like posting a new refund entry or releasing reserved stock. Every compensation must be <b>idempotent</b> using a unique request key so retries never double-refund, and we retry with backoff until it succeeds or escalates to a <b>DLQ (Dead Letter Queue)</b> for ops recovery.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus point",
                "Mention using a <code>PENDING</code> state on the Order row until the final Saga step completes, preventing users from seeing half-finished state in the <b>UI (User Interface)</b>.",
              ),
          },
          {
            label: "Q3 · Choreo vs Orch",
            html: true,
            text:
              rpPill("Pick by workflow size", "info") +
              rpFlow("2–4 steps → Choreography", "5+ steps / retries → Orchestration", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Letting <b>3 roommates coordinate dinner by text</b> (Choreography) versus hiring a <b>wedding planner with a master timeline</b> for a 10-vendor reception (Orchestration)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For a small, linear 2-to-4 step flow, <b>Choreography</b> keeps services loosely coupled via domain events. Once a workflow grows beyond 4 steps, adds branching logic, or needs strict timeout and refund ordering, I switch to <b>Orchestration</b> with a central state machine like Temporal — giving one place to inspect state, enforce retries, and debug failures without cyclic event spaghetti.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Shows you weigh operational debuggability against loose coupling rather than blindly picking one style.",
              ),
          },
          {
            label: "Q4 · CQRS Lag Fix",
            html: true,
            text:
              rpPill("Handling eventual read lag", "ok") +
              rpFlow("Write commits · Read lags ~100 ms", "Optimistic UI + Version Token / Read-Your-Writes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a diner a <b>printed receipt right at the register</b> so they already see their order number even if the overhead TV screen takes 2 seconds to refresh!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Because <b>CQRS (Command Query Responsibility Segregation)</b> updates the read store asynchronously (~50–200 <b>ms (milliseconds)</b> lag), a user refreshing immediately could see stale data. I solve this in three ways: return the new state directly from the Command <b>API (Application Programming Interface)</b> for an <b>optimistic UI (User Interface)</b> update, attach a <b>monotonic version token</b> so the read query waits briefly until the projector reaches that version, or route that single user's immediate read-your-writes check to a short-lived cache.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Proves you anticipate real user-facing experience bugs caused by eventual consistency and know concrete fixes.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 follow-up questions on 2PC, semantic undo, Choreography vs Orchestration, and CQRS read lag."],
      learned: 5,
    }),
  ],
};
