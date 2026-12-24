import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Kafka & Event Streaming — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Concepts      · Topics & Partitions, Consumer Groups, Brokers & Replication
 *   2 Append-Only Log    · What, Why & Where, Partitions, Offset Pointer, Retention & Replay, Key Ordering, Hot Partition
 *   3 Consumer Groups    · What & Why, 1-to-1 Partition Rule, Parallel Scaling, Idle Consumer Trap, Rebalance Storm, Offset Commit
 *   4 Replication & Acks · acks=0 (Fire & Forget), acks=1 (Leader Only), acks=all + ISR, KRaft & Zero-Copy
 *   5 Choose             · Clickstream Analytics, Order Event Bus, Simple Background Email, Live Replay / Audit
 *   6 Interview          · Interactive whiteboard Q&As (Full flow, vs RabbitMQ, Scale Consumers, Zero Data Loss, Message Ordering)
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

export const kafkaStreamingLesson: Lesson = {
  slug: "kafka-event-streaming",
  title: "Kafka & Event Streaming",
  subtitle:
    "Master Apache Kafka's append-only partitioned log, consumer groups, ISR (In-Sync Replicas) durability, and KRaft (Kafka Raft Metadata Mode) zero-copy architecture to design high-throughput event streams.",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why Kafka stores events in an immutable, partitioned append-only log instead of deleting messages after delivery",
    "Scale parallel readers using consumer groups, the 1-to-1 partition rule, safe offset commits, and rebalance-storm avoidance",
    "Tune durability vs latency across acks=0, acks=1, and acks=all with ISR (In-Sync Replicas) and min.insync.replicas=2",
    "Explain how KRaft (Kafka Raft Metadata Mode) replaces ZooKeeper and how OS (Operating System) zero-copy DMA (Direct Memory Access) moves GB (gigabytes) per second",
    "Choose cleanly between Kafka and a traditional queue like RabbitMQ, and nail ordering, scaling, and zero-data-loss interview questions",
  ],
  steps: [
    base({
      short: "Core Concepts",
      tag: "PROBLEM",
      title: "Three building blocks behind every Apache Kafka event stream",
      scene: {
        kind: "kafka-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Kafka core concepts",
        moments: [
          {
            label: "1 · Topics & Partitions",
            html: true,
            text:
              rpPill("Durable, partitioned append-only log", "info") +
              rpFlow("Event arrives", "Appended to Topic → Partition 0, 1, or 2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>set of numbered receipt books at a busy supermarket</b>: instead of one cashier cramming every receipt into a single notebook, three lanes each write sequentially into their own notebook — fast, ordered, and never erased when someone reads a page!",
              ) +
              rpCard(
                "what",
                "What Topics & Partitions are",
                "A <b>Topic</b> is a named stream of events (such as <code>orders</code> or <code>page-clicks</code>). Under the hood, Kafka splits each topic into numbered <b>Partitions</b> (<code>P0</code>, <code>P1</code>, <code>P2</code>) — each partition is an immutable, <b>FIFO (First In, First Out)</b> append-only log stored on disk where every event gets a sequential number called an <b>offset</b>.",
              ) +
              rpCard(
                "good",
                "Big win & watch out",
                "Splitting a topic across partitions lets you scale writes and storage across multiple machines to handle hundreds of <b>MB (megabytes)</b> per second — just remember Kafka guarantees strict ordering <i>within one partition</i>, not across the entire topic.",
              ),
          },
          {
            label: "2 · Consumer Groups",
            html: true,
            text:
              rpPill("Independent parallel readers", "ok") +
              rpFlow("1 Topic · 3 Partitions", "Group A (Billing) + Group B (Analytics)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>separate departments reading the same company ledger with their own bookmarks</b>: the Billing team splits the 3 notebooks across 3 accountants so work finishes 3× faster, while the Analytics team independently reads the exact same notebooks at its own pace!",
              ) +
              rpCard(
                "what",
                "What Consumer Groups do",
                "A <b>Consumer Group</b> is a team of worker instances cooperating to read a topic. Inside a single group, Kafka assigns each partition to <b>at most one consumer</b> so workers split the load without duplicating work. Meanwhile, <i>different</i> consumer groups each track their own offset bookmarks, enabling <b>pub-sub (publish-subscribe)</b> fan-out from the exact same retained log.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Adding more consumers than partitions inside one group leaves extra consumers completely idle — partitions are the hard ceiling on parallelism.",
              ),
          },
          {
            label: "3 · Brokers & Replication",
            html: true,
            text:
              rpPill("Fault-tolerant cluster storage", "warn") +
              rpFlow("Leader Broker writes", "Copies to ISR (In-Sync Replicas)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>three identical copies of a flight log across three different airports</b>: one airport is the active <b>Leader</b> taking new entries, and two backup airports copy every line immediately so a power outage at one site never loses a single flight!",
              ) +
              rpCard(
                "what",
                "What Brokers & Replication do",
                "A Kafka cluster is a group of servers called <b>Brokers</b>. Each partition has one <b>Leader</b> broker that handles all producer writes and consumer reads, plus backup <b>Followers</b> on other brokers. Followers that stay caught up form the <b>ISR (In-Sync Replicas)</b> set — if the leader crashes, an in-sync follower takes over automatically in seconds.",
              ) +
              rpCard(
                "why",
                "Why Kafka scales to TB (terabytes)",
                "Because brokers write sequentially to disk and copy data directly through the <b>OS (Operating System)</b> page cache, a modest cluster stores <b>TB (terabytes)</b> of replayable events without melting <b>RAM (Random Access Memory)</b>.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how Topics & Partitions, Consumer Groups, and Brokers & Replication fit together."],
      learned: 1,
    }),

    base({
      short: "Append-Only Log",
      tag: "TECHNIQUE",
      title: "Inside the append-only log: partitions, offsets, replay, and key ordering",
      scene: {
        kind: "kafka-log",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Append-only log deep dive",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Immutable · Sequential disk writes", "info") +
              rpFlow("New event arrives", "Append to tail (offset N+1) · Never edit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing in a <b>bound ink journal where pages can never be torn out or erased</b>: you only ever write the next line at the bottom, and anyone can flip back to line 42 whenever they need to re-read history!",
              ) +
              rpCard(
                "what",
                "What an append-only log is",
                "Unlike a traditional queue that deletes a message the moment a worker pops it, Kafka stores every event permanently at the end of a sequential disk file. Each new record receives a strictly increasing integer <b>offset</b> (<code>0, 1, 2, 3…</code>). Because writes only append to the tail, disk I/O (Input/Output) is blazingly fast — often hundreds of <b>MB (megabytes)</b> per second per broker.",
              ) +
              rpCard(
                "why",
                "Why sequential beats random",
                "Modern disks and <b>OS (Operating System)</b> page caches stream sequential appends orders of magnitude faster than random in-place updates in a traditional <b>DB (database)</b>.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Decoupled event backbone", "ok") +
              rpFlow("1 Producer writes once", "Billing + Search + Fraud all read freely", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>central airport departures board</b>: the gate agent posts each flight update once, and baggage handlers, passengers, taxis, and cafes all read the board independently without the gate agent calling each of them!",
              ) +
              rpCard(
                "what",
                "Why & where teams use Kafka",
                "Use Kafka whenever <b>multiple downstream services</b> need the same high-volume stream, or when you need <b>replay</b> after a bug fix. Common real-world workloads include clickstream analytics (in an example 100,000 events/second stream), order event buses across microservices, real-time fraud detection, and <b>CDC (Change Data Capture)</b> streaming row updates out of a primary <b>DB (database)</b>.",
              ) +
              rpCard(
                "bad",
                "When NOT to use Kafka",
                "For a tiny app sending 50 password-reset emails per minute with one worker, a lightweight task queue or RabbitMQ is far simpler to operate.",
              ),
          },
          {
            label: "3 · Partitions",
            html: true,
            text:
              rpPill("Horizontal scaling unit", "info") +
              rpFlow("Topic: orders", "Split across P0 (Broker 1), P1 (Broker 2), P2 (Broker 3)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Adding <b>more highway toll lanes</b> when one lane backs up: instead of forcing 100,000 cars per hour through a single booth, three lanes on three booths process traffic in parallel!",
              ) +
              rpCard(
                "what",
                "How Partitions scale throughput & storage",
                "A single disk or server eventually hits a throughput ceiling. Kafka splits one logical topic into <code>N</code> independent <b>Partitions</b> distributed across different brokers. Producers write to all partitions in parallel, and storage spreads across disks so one topic can hold many <b>TB (terabytes)</b> of events.",
              ) +
              rpCard(
                "good",
                "Rule of thumb",
                "Pick partition count based on target throughput and future peak consumer count — you can increase partitions later, but changing partition count alters <code>hash(key) % N</code> routing for keyed events.",
              ),
          },
          {
            label: "4 · Offset Pointer",
            html: true,
            text:
              rpPill("Per-consumer bookmark", "ok") +
              rpFlow("Consumer reads offset 4", "Commits bookmark → Next poll starts at 5", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>colored sticky-note bookmark</b> in a library book: you know you finished page 4, while another reader with a green bookmark is already on page 92 — neither of you erases a single word!",
              ) +
              rpCard(
                "what",
                "How the Offset Pointer works",
                "An <b>offset</b> is a 64-bit integer identifying each record's exact position inside a partition. Kafka does <i>not</i> track which messages to delete for every reader; instead, each consumer group simply stores its own current offset in an internal Kafka topic (<code>__consumer_offsets</code>). Reading is a cheap sequential scan starting from that bookmark.",
              ) +
              rpCard(
                "why",
                "Why this unlocks massive fan-out",
                "A slow analytics batch job sitting at offset 1,000 never slows down a real-time fraud service reading live at offset 950,000.",
              ),
          },
          {
            label: "5 · Retention & Replay",
            html: true,
            text:
              rpPill("Time travel for bugs & rebuilds", "ok") +
              rpFlow("Retention: 7 days or 500 GB", "Reset offset → 0 · Replay entire stream", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>security camera DVR (Digital Video Recorder) that keeps the last 7 days of footage</b>: if you spot a mistake from Tuesday afternoon, you simply rewind to 2:00 PM and re-watch every frame!",
              ) +
              rpCard(
                "what",
                "How Retention & Replay work",
                "Kafka keeps events on disk according to a configurable <b>retention policy</b> — by time (for example, <b>7 days</b>), by size (for example, <b>500 GB (gigabytes)</b> per partition), or via <b>log compaction</b> (keeping the latest value per key forever). If a downstream service deploys a bug or a brand-new search index joins the company, it simply resets its offset to an earlier timestamp and replays every missed event.",
              ) +
              rpCard(
                "good",
                "Big win",
                "You never have to ask upstream producers to re-send yesterday's traffic — the log itself is your durable audit trail.",
              ),
          },
          {
            label: "6 · Key Ordering",
            html: true,
            text:
              rpPill("Strict FIFO per key", "info") +
              rpFlow("hash(user_42) % 3 → P1", "Created → Paid → Shipped stay in order", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Assigning <b>every letter for Customer #42 to the exact same postal carrier</b>: even though 10 carriers deliver across the city in parallel, Customer #42's “Order Placed” card always arrives before “Order Shipped”!",
              ) +
              rpCard(
                "what",
                "How Key-Based Partitioning preserves order",
                "Kafka guarantees <b>FIFO (First In, First Out)</b> ordering <i>only within a single partition</i>. When a producer attaches a <b>message key</b> (such as <code>user_id</code> or <code>order_id</code>), Kafka computes <code>murmur2(key) % numPartitions</code> so every event for that entity lands in the exact same partition in strict chronological order. Without a key, Kafka uses a sticky partitioner to batch records evenly across partitions.",
              ) +
              rpCard(
                "why",
                "Interview must-know",
                "Global ordering across an entire topic requires 1 partition (destroying parallelism); <b>per-key ordering</b> gives you both strict entity order and horizontal scale.",
              ),
          },
          {
            label: "7 · Hot Partition",
            html: true,
            text:
              rpPill("Skew trap · Celebrity key", "bad") +
              rpFlow("90% traffic shares 1 key", "P1 overloads · P0 & P2 sit idle", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Routing <b>alphabetical checkout lines where 90% of shoppers have last name “Smith”</b>: Lane S has a mile-long queue while Lanes A–R stand completely empty!",
              ) +
              rpCard(
                "what",
                "Why Hot Partitions happen & how to fix them",
                "If one key generates huge traffic (like a celebrity account, a mega-merchant <code>tenant_id</code>, or a bad key like <code>country=US</code>), hashing sends all of its events to a <b>single partition</b>. That one broker and one consumer max out <b>CPU (Central Processing Unit)</b> and lag behind while other partitions sit idle.",
              ) +
              rpCard(
                "good",
                "Proven fixes",
                "Choose a <b>high-cardinality key</b> (like <code>order_id</code> instead of <code>merchant_id</code>), add <b>key salting</b> (append a random suffix <code>celebrity#0..9</code> when strict single-key order is not required), or isolate mega-tenants onto a dedicated topic.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Append-Only Log Lifecycle",
        subtitle: "How an event travels from producer through key hashing into an immutable partition and stays replayable.",
        chain: ["Producer sends event", "Hash key → Partition", "Append at offset N", "Persist for retention", "Consumers read or replay"],
        items: [
          {
            badge: "Produce",
            label: "Producer emits a keyed event",
            detail: "An app service sends an event (e.g., OrderCreated) with a key like order_id or user_id.",
            tone: "info",
          },
          {
            badge: "Route",
            label: "Key hashes to one partition",
            detail: "murmur2(key) % N maps every event for that key to the exact same partition for strict FIFO (First In, First Out) order.",
            tone: "ok",
          },
          {
            badge: "Append",
            label: "Broker appends sequentially to disk",
            detail: "The partition leader writes the record at offset N+1 in the OS (Operating System) page cache at high throughput.",
            tone: "ok",
          },
          {
            badge: "Retain",
            label: "Log retains history by time or size",
            detail: "Records remain readable for e.g. 7 days or 500 GB (gigabytes), allowing any group to rewind and replay.",
            tone: "warn",
          },
          {
            badge: "Guard",
            label: "Watch for hot-partition skew",
            detail: "Pick high-cardinality keys or salt mega-keys so one partition never bottlenecks the cluster.",
            tone: "bad",
          },
        ],
      },
      text: ["Step through 1→7 to see how Kafka's append-only log, partitions, offsets, replay, key ordering, and hot-partition fixes work."],
      learned: 2,
    }),

    base({
      short: "Consumer Groups",
      tag: "TECHNIQUE",
      title: "Consumer groups: parallel scaling, idle traps, rebalances, and offset commits",
      scene: {
        kind: "kafka-consumers",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Consumer group mechanics",
        moments: [
          {
            label: "1 · What & Why",
            html: true,
            text:
              rpPill("Queue + Pub-Sub in one model", "info") +
              rpFlow("Same group = split work", "Different groups = broadcast copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>newspaper printed once and delivered to two households</b>: inside House A, four roommates divide the sections (News, Sports, Business, Comics) so they finish faster; House B gets its own full copy and reads at its own speed!",
              ) +
              rpCard(
                "what",
                "Why Consumer Groups unify queues and pub-sub",
                "Kafka replaces separate queue and broadcast brokers with one abstraction. Put 4 workers in the <b>same</b> <code>group.id</code> (for example, <code>billing-service</code>) and they share the load like a work queue — each event is processed once by the group. Give another service a <b>different</b> <code>group.id</code> (like <code>fraud-detector</code>) and it receives every single event independently.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Adding a brand-new microservice requires zero changes to producers — just spin up a new consumer group and start reading.",
              ),
          },
          {
            label: "2 · 1-to-1 Partition Rule",
            html: true,
            text:
              rpPill("Golden ownership invariant", "warn") +
              rpFlow("1 Partition (P0)", "Assigned to at most 1 consumer per group", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single-lane toll booth with one cashier inside</b>: two cashiers grabbing tickets from the exact same lane at the same time would process cars out of order!",
              ) +
              rpCard(
                "what",
                "Why Kafka enforces the 1-to-1 Partition Rule",
                "Within a single consumer group, <b>one partition is never shared by two consumers simultaneously</b>. Why? Because if Consumer 1 and Consumer 2 both pulled records from Partition 0 concurrently, Consumer 2 could finish <code>OrderShipped</code> before Consumer 1 finishes <code>OrderCreated</code>, breaking <b>FIFO (First In, First Out)</b> order!",
              ) +
              rpCard(
                "why",
                "What one consumer CAN own",
                "The reverse is totally fine: <b>one consumer can own multiple partitions</b> (for example, 2 consumers splitting 6 partitions so each handles 3).",
              ),
          },
          {
            label: "3 · Parallel Scaling",
            html: true,
            text:
              rpPill("Scale up to N = partition count", "ok") +
              rpFlow("4 Partitions + 4 Consumers", "4× parallel throughput · Zero overlap", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening <b>all 4 checkout lanes when the holiday rush hits</b>: moving from 1 cashier handling 4 queues to 4 cashiers each owning 1 queue multiplies checkout speed by 4×!",
              ) +
              rpCard(
                "what",
                "How horizontal consumer scaling works",
                "When consumer lag grows (producers writing faster than consumers can process), you scale out by launching more consumer instances in the same <code>group.id</code>. The <b>Group Coordinator</b> broker automatically redistributes partitions evenly — moving from 1 consumer (owning <code>P0–P3</code>) to 4 consumers (each owning 1 partition) quadruples throughput linearly.",
              ) +
              rpCard(
                "good",
                "Design tip",
                "Plan partition count ahead of time: if peak traffic needs 12 parallel workers, start with at least 12 partitions (for example, 12 or 24) so autoscaling has room to grow.",
              ),
          },
          {
            label: "4 · Idle Consumer Trap",
            html: true,
            text:
              rpPill("Consumers > Partitions = Wasted", "bad") +
              rpFlow("4 Partitions + 6 Consumers", "4 active · 2 sit 100% IDLE", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring <b>6 drivers when your delivery company only owns 4 vans</b>: 4 drivers hit the road and 2 sit in the breakroom drinking coffee until someone calls in sick!",
              ) +
              rpCard(
                "what",
                "Why extra consumers sit idle",
                "Because of the <b>1-to-1 Partition Rule</b>, if a topic has <code>4</code> partitions and you autoscale your consumer group to <code>6</code> pods, 4 pods get 1 partition each and <b>2 pods receive zero partitions</b>. They stay connected as warm standbys (helpful only if a pod crashes), burning cloud budget without reducing lag.",
              ) +
              rpCard(
                "good",
                "How to scale past partition count",
                "Either <b>increase the topic's partition count</b> (careful if key-hash order matters across old vs new partitions) or decouple slow external <b>API (Application Programming Interface)</b> calls inside each consumer with bounded worker threads while committing offsets carefully.",
              ),
          },
          {
            label: "5 · Rebalance Storm",
            html: true,
            text:
              rpPill("Stop-the-world pause risk", "bad") +
              rpFlow("Consumer stalls > max.poll.interval", "Kicked out → Rebalance → Freeze loop", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>game of musical chairs every 30 seconds in an office</b>: every time one worker takes a long bathroom break, the manager stops the entire floor, reshuffles every desk, and nobody gets real work done!",
              ) +
              rpCard(
                "what",
                "What triggers a Rebalance Storm",
                "Whenever a consumer joins, crashes, deploys, or takes longer than <code>max.poll.interval.ms</code> (for example, 5 minutes) to process a batch, Kafka triggers a <b>Rebalance</b> to reassign partitions. With legacy eager rebalancing, <i>all</i> consumers stop reading during reassignment. If a slow poison-pill message keeps stalling pods, the group loops endlessly in a <b>Rebalance Storm</b>.",
              ) +
              rpCard(
                "good",
                "Production defenses",
                "Use <b>Cooperative Sticky Assignor</b> (incremental rebalances that only move the affected partitions instead of pausing everyone), enable <b>Static Group Membership</b> (<code>group.instance.id</code>) for rolling restarts, keep <code>max.poll.records</code> modest, and route poison messages to a <b>DLQ (Dead Letter Queue)</b>.",
              ),
          },
          {
            label: "6 · Offset Commit",
            html: true,
            text:
              rpPill("At-least-once vs At-most-once", "warn") +
              rpFlow("Process event → Commit offset", "Crash before commit → Safe retry (idempotent)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Crossing an item off your grocery list</b>: if you cross it off <i>before</i> grabbing the milk and drop your basket, you forget the milk (at-most-once); if you cross it off <i>after</i> paying, a retry might check twice — so you check your receipt first (idempotent)!",
              ) +
              rpCard(
                "what",
                "How Offset Commits control delivery guarantees",
                "• <b>Auto-commit / commit BEFORE processing (At-most-once):</b> if the consumer crashes mid-work, the offset is already saved, so the event is <b>permanently lost</b>.<br/>• <b>Manual commit AFTER processing (At-least-once):</b> if the consumer crashes right before committing, the next consumer re-reads the event — zero data loss, but occasional duplicates.<br/>• <b>Idempotent consumer (effectively Exactly-Once):</b> deduplicate by <code>event_id</code> in your target <b>DB (database)</b> (or use Kafka transactional read-process-write) so retries never double-charge.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Always say: <b>“Manual commit after processing + idempotent writes (or unique constraint on event_id)”</b> — that is the practical gold standard in production.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Consumer Group Scaling & Commit Flow",
        subtitle: "How a consumer group coordinates partitions, scales horizontally, avoids storms, and commits offsets safely.",
        chain: ["Join group.id", "Assign 1 partition/worker", "Poll & process batch", "Handle poison → DLQ", "Manual commit offset"],
        items: [
          {
            badge: "Join",
            label: "Consumers register with Group Coordinator",
            detail: "Workers with the same group.id share work; different group.ids each receive an independent copy of the stream.",
            tone: "info",
          },
          {
            badge: "Assign",
            label: "Enforce 1-to-1 partition ownership",
            detail: "Each partition goes to at most one consumer in the group; extra consumers beyond partition count sit idle.",
            tone: "warn",
          },
          {
            badge: "Process",
            label: "Poll batch & keep heartbeats healthy",
            detail: "Use Cooperative Sticky rebalancing and bounded max.poll.records so slow batches never trigger a rebalance storm.",
            tone: "ok",
          },
          {
            badge: "Isolate",
            label: "Route poison pills to DLQ (Dead Letter Queue)",
            detail: "If a malformed record repeatedly fails parsing, publish it to a DLQ topic instead of blocking the entire partition.",
            tone: "bad",
          },
          {
            badge: "Commit",
            label: "Commit offset AFTER idempotent write",
            detail: "Save the offset only after processing succeeds, paired with event_id deduplication for safe at-least-once delivery.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to master consumer groups, the 1-to-1 partition rule, parallel scaling, idle traps, rebalance storms, and safe offset commits."],
      learned: 3,
    }),

    base({
      short: "Replication & Acks",
      tag: "TECHNIQUE",
      title: "Durability & speed: acks=0, acks=1, acks=all + ISR, and KRaft zero-copy",
      scene: {
        kind: "kafka-durability",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Durability & broker internals",
        moments: [
          {
            label: "1/4 · acks=0 (Fire & Forget)",
            html: true,
            text:
              rpPill("Fastest (~1 ms) · Highest data loss risk", "bad") +
              rpFlow("Producer sends packet", "Returns immediately · No broker reply", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Tossing postcards into a mailbox from a moving car</b> without checking if the slot was open — blindingly fast, and totally fine for ad impressions, but you never know if a postcard blew away!",
              ) +
              rpCard(
                "what",
                "How acks=0 (Fire & Forget) works",
                "With <code>acks=0</code>, the producer considers a write successful the instant bytes leave its network buffer — it does <b>not</b> wait for any broker response (~<b>1 ms (milliseconds)</b> latency). If the leader broker crashes or a network packet drops, the producer never knows and never retries.",
              ) +
              rpCard(
                "why",
                "Where it fits",
                "High-volume, loss-tolerant telemetry like raw mouse-hover metrics or ephemeral sensor pings where dropping 0.1% of events is completely harmless.",
              ),
          },
          {
            label: "2/4 · acks=1 (Leader Only)",
            html: true,
            text:
              rpPill("Balanced (~4 ms) · Failover loss window", "warn") +
              rpFlow("Leader writes local log", "Acks producer · Followers copy async", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a <b>package to the front-desk receptionist who signs immediately</b> before walking it to the backup vault — quick and usually safe, unless a fire hits the front desk in those 2 seconds!",
              ) +
              rpCard(
                "what",
                "How acks=1 (Leader Only) works",
                "With <code>acks=1</code>, the producer waits for the <b>Leader</b> broker to append the event to its local log (~<b>4 ms (milliseconds)</b>) and reply <code>OK</code>. Followers replicate asynchronously in the background. If the leader crashes <i>after</i> replying <code>OK</code> but <i>before</i> followers copy that record, the newly elected leader will not have it — causing silent data loss.",
              ) +
              rpCard(
                "why",
                "Where it fits",
                "Clickstream analytics, application logs, and activity feeds where low latency matters and losing a couple of milliseconds of events during a rare broker crash is acceptable.",
              ),
          },
          {
            label: "3/4 · acks=all + ISR",
            html: true,
            text:
              rpPill("Zero data loss · Production gold standard", "ok") +
              rpFlow("Leader + ISR (In-Sync Replicas) write", "min.insync.replicas=2 → Ack (~12 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank notary waiting until both the main branch AND a backup vault lock in the receipt</b> before handing you the stamped confirmation — takes a few extra seconds, and survives any single building going dark!",
              ) +
              rpCard(
                "what",
                "How acks=all + ISR (In-Sync Replicas) guarantees zero data loss",
                "With <code>acks=all</code> (also written <code>acks=-1</code>), the leader waits until <b>every broker in the ISR (In-Sync Replicas)</b> set has copied the record before replying (~<b>12 ms (milliseconds)</b>). Pair it with <b>RF=3 (Replication Factor of 3)</b> and <code>min.insync.replicas=2</code> (plus <code>enable.idempotence=true</code> and <code>unclean.leader.election.enable=false</code>): now a write only succeeds when at least <b>2 brokers</b> hold it, and if 2 brokers go down, Kafka rejects writes cleanly instead of risking silent data loss.",
              ) +
              rpCard(
                "good",
                "Interview formula to memorize",
                "<b>Zero data loss =</b> <code>RF=3</code> + <code>acks=all</code> + <code>min.insync.replicas=2</code> + <code>unclean.leader.election=false</code> + producer <code>enable.idempotence=true</code>.",
              ),
          },
          {
            label: "4/4 · KRaft & Zero-Copy",
            html: true,
            text:
              rpPill("Modern Kafka internals · GB/sec speed", "info") +
              rpFlow("Disk → OS Page Cache → NIC (DMA)", "Zero user-space copies · KRaft metadata", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving luggage on a <b>direct conveyor belt straight from the baggage room onto the plane</b> (<b>Zero-Copy</b>) instead of hauling every suitcase upstairs to the lobby and back down — while the airport runs its own built-in control tower (<b>KRaft</b>) instead of renting an external one!",
              ) +
              rpCard(
                "what",
                "Why modern Kafka is both simpler and insanely fast",
                "• <b>KRaft (Kafka Raft Metadata Mode):</b> modern Kafka (3.3+ / 4.0) completely removes <b>Apache ZooKeeper</b>! Brokers elect a built-in Raft controller quorum that stores cluster metadata in an internal log — cutting failover times from tens of seconds to milliseconds and scaling to millions of partitions.<br/>• <b>Zero-Copy (<code>sendfile</code>):</b> normally, sending a file copies bytes 4 times (Disk → Kernel → User-space JVM (Java Virtual Machine) → Kernel → Network). Kafka asks the <b>OS (Operating System)</b> kernel to stream bytes straight from the page cache to the <b>NIC (Network Interface Card)</b> via <b>DMA (Direct Memory Access)</b>, slashing <b>CPU (Central Processing Unit)</b> usage so one broker pushes multiple <b>GB (gigabytes)</b> per second.",
              ) +
              rpCard(
                "why",
                "Why interviewers love hearing this",
                "Mentioning <b>KRaft (Kafka Raft Metadata Mode)</b> (no ZooKeeper!) and <b>OS zero-copy DMA</b> immediately signals up-to-date, production-grade Kafka knowledge.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Durability & Broker Internals Flow",
        subtitle: "How a write moves through producer acks, ISR (In-Sync Replicas), KRaft metadata, and zero-copy consumer reads.",
        chain: ["Producer picks acks", "Leader appends log", "Replicate to ISR", "KRaft tracks leader", "Zero-copy DMA to consumer"],
        items: [
          {
            badge: "Acks",
            label: "Choose acks=0, acks=1, or acks=all",
            detail: "Trade latency (~1 ms vs ~4 ms vs ~12 ms) against durability guarantees based on business criticality.",
            tone: "info",
          },
          {
            badge: "ISR",
            label: "Replicate to ISR (In-Sync Replicas)",
            detail: "With RF=3 and min.insync.replicas=2, at least 2 brokers hold every committed record before acknowledging.",
            tone: "ok",
          },
          {
            badge: "KRaft",
            label: "KRaft (Kafka Raft Metadata Mode) manages cluster",
            detail: "Built-in Raft controllers replace ZooKeeper for sub-second leader failover and millions of partitions.",
            tone: "warn",
          },
          {
            badge: "Zero-Copy",
            label: "OS (Operating System) DMA (Direct Memory Access) streams reads",
            detail: "The sendfile system call moves bytes straight from page cache to the network card with zero user-space copies.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare acks=0, acks=1, and acks=all + ISR (In-Sync Replicas), plus KRaft and zero-copy internals."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right streaming or queueing setup for 4 real workloads",
      scene: {
        kind: "kafka-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right messaging architecture",
        moments: [
          {
            label: "Clickstream Analytics",
            html: true,
            text:
              rpPill("Winner: Kafka · acks=1 · High Partitions", "ok") +
              rpFlow("100k clicks/sec · Many readers", "Kafka (24 partitions, acks=1, 7-day log)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Installing a <b>wide 24-lane highway with automatic cameras</b> for city traffic counts — speed and massive throughput matter far more than stopping every car to double-sign a receipt!",
              ) +
              rpCard(
                "what",
                "Why Kafka with acks=1 wins",
                "In an example 100,000 events/second clickstream, multiple teams (real-time dashboards, ad attribution, ML (Machine Learning) feature pipelines) all read the exact same stream. Kafka handles hundreds of <b>MB (megabytes)</b> per second with <code>acks=1</code> (~4 ms (milliseconds)) and <b>7-day retention</b> so analysts can replay data anytime.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "If ad-billing clicks become legally auditable revenue events, bump that specific topic to <code>acks=all</code> + <code>min.insync.replicas=2</code>.",
              ),
          },
          {
            label: "Order Event Bus",
            html: true,
            text:
              rpPill("Winner: Kafka · acks=all + Keyed by order_id", "info") +
              rpFlow("OrderCreated → Paid → Shipped", "RF=3 · acks=all · ISR=2 · Key=order_id", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>armored courier chain with stamped duplicate receipts</b>: every step of Order #901 travels in strict order down the same lane, and Inventory, Billing, and Shipping each read their own guaranteed copy!",
              ) +
              rpCard(
                "what",
                "Why Kafka with acks=all + ISR wins",
                "Losing a paid order or processing <code>OrderShipped</code> before <code>OrderCreated</code> breaks customer trust. Partition by <code>order_id</code> for strict <b>FIFO (First In, First Out)</b> per-order ordering, enforce <code>RF=3</code> + <code>acks=all</code> + <code>min.insync.replicas=2</code> for zero data loss, and make each consumer group idempotent by <code>event_id</code> with a <b>DLQ (Dead Letter Queue)</b> for bad payloads.",
              ) +
              rpCard(
                "why",
                "Why not a simple queue?",
                "Inventory, Billing, Notifications, and Analytics all consume the same order lifecycle independently — Kafka's multi-group log fans out cleanly without duplicating producer logic.",
              ),
          },
          {
            label: "Simple Background Email",
            html: true,
            text:
              rpPill("Winner: RabbitMQ / SQS (Skip Kafka!)", "warn") +
              rpFlow("50 emails/min · 1 worker pool", "RabbitMQ / SQS · Per-message ack + retry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>neighborhood bicycle courier instead of chartering a 100-car freight train</b> to deliver 50 letters across town — simpler, cheaper, and zero heavy track maintenance!",
              ) +
              rpCard(
                "what",
                "Why a traditional queue beats Kafka here",
                "For low-volume background tasks (welcome emails, invoice documents, thumbnail resizing) where one worker pool processes each job once and deletes it, <b>RabbitMQ</b> or <b>Amazon SQS (Simple Queue Service)</b> wins hands down. You get built-in per-message acknowledgments, priority queues, delayed retries, and a ready-made <b>DLQ (Dead Letter Queue)</b> without sizing partitions or managing Kafka brokers.",
              ) +
              rpCard(
                "bad",
                "Interview trap",
                "Throwing Kafka at every single async task looks like resume-driven architecture — knowing when <i>not</i> to use Kafka impresses senior interviewers.",
              ),
          },
          {
            label: "Live Replay / Audit",
            html: true,
            text:
              rpPill("Winner: Kafka · Long Retention / Compaction", "ok") +
              rpFlow("Compliance audit or DB rebuild", "Rewind offset → Replay TB (terabytes)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>bank's uneditable chronological checkbook</b>: if a new reporting tool launches next month or a bug miscalculated last week's totals, you simply re-run the checkbook from page 1!",
              ) +
              rpCard(
                "what",
                "Why Kafka's immutable log wins",
                "Traditional queues erase messages after acknowledgment, making historical replay impossible. Kafka's durable log (retaining 30+ days or tiered <b>TB (terabytes)</b> in object storage, or using <b>log compaction</b> for latest-state-per-key snapshots) lets you rebuild search indexes, retrain fraud models, or prove regulatory audit trails on demand.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Decouples storage from compute: new services can bootstrap their entire state directly from the event stream without hammering your primary production <b>DB (database)</b>.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see when Kafka wins, how to configure it, and when a simple queue like RabbitMQ or SQS is the smarter choice."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Kafka & Event Streaming in an interview",
      scene: {
        kind: "kafka-interview",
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
              rpFlow("Partitioned Log + Consumer Groups", "ISR Durability + KRaft Zero-Copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>unbreakable, multi-lane highway logbook</b>: producers append keyed events to parallel lanes, independent teams read with their own bookmarks, and backup vaults copy every entry before confirming!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Apache Kafka is a distributed, append-only event streaming log built for high throughput and multi-consumer replay. Topics split into partitions for horizontal scale, with strict <b>FIFO (First In, First Out)</b> ordering per message key. Consumer groups let one team split partitions in parallel while other teams read the same retained log independently. For durability, I configure replication factor 3 with <code>acks=all</code> and <code>min.insync.replicas=2</code> across <b>ISR (In-Sync Replicas)</b>, backed by <b>KRaft (Kafka Raft Metadata Mode)</b> and <b>OS (Operating System)</b> zero-copy <b>DMA (Direct Memory Access)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits log semantics, partitioning, consumer groups, durability knobs, and modern KRaft/zero-copy internals cleanly in 30 seconds.",
              ),
          },
          {
            label: "Q1 · vs RabbitMQ",
            html: true,
            text:
              rpPill("Most common follow-up", "info") +
              rpFlow("Kafka = Replayable Pull Log", "RabbitMQ = Smart Push Queue", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>DVR (Digital Video Recorder) broadcast feed (Kafka)</b> versus a <b>postal sorting office (RabbitMQ)</b>: the DVR keeps every frame so 10 viewers can rewind anytime, while the sorting office routes each envelope to one mailbox and throws away the wrapper once delivered!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“RabbitMQ is a traditional smart-broker push queue: it excels at complex routing, priority tasks, per-message retries, and deleting jobs once a worker acknowledges them. Kafka is a dumb-broker, smart-consumer pull log: it retains events on disk for days so multiple consumer groups can read and replay at their own pace at huge throughput. I pick RabbitMQ or Amazon SQS (Simple Queue Service) for simple background task queues and complex per-message routing, and Kafka for high-volume event buses, analytics, and replayable streams.”</i>",
              ) +
              rpCard(
                "bad",
                "Avoid saying",
                "“Kafka is just a faster RabbitMQ.” Their storage models (retained log vs transient queue) solve fundamentally different problems.",
              ),
          },
          {
            label: "Q2 · Scale Consumers",
            html: true,
            text:
              rpPill("Parallelism & lag debugging", "ok") +
              rpFlow("1 Partition → 1 Consumer max", "Scale up to N · Fix skew & storms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Opening more checkout cashiers up to the number of physical lanes</b> — once every lane has a cashier, hiring extra cashiers leaves them idle until you build more lanes or speed up each scan!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Inside one consumer group, each partition is owned by at most one consumer to preserve order, so you can scale out consumers up to the partition count. Beyond that, extra consumers sit idle. If lag still grows, I check for hot-partition key skew, increase partitions (careful with keyed-order migration), use Cooperative Sticky rebalancing to prevent rebalance storms, and send poison messages to a <b>DLQ (Dead Letter Queue)</b> so one bad record never stalls a partition.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand the 1-to-1 partition ceiling, idle consumer trap, and hot-key skew in real production incidents.",
              ),
          },
          {
            label: "Q3 · Zero Data Loss",
            html: true,
            text:
              rpPill("End-to-end durability checklist", "warn") +
              rpFlow("Producer + Broker + Consumer", "acks=all + ISR≥2 + Manual Commit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three locks on a vault transfer</b>: the sender demands a signed receipt (<code>acks=all</code>), the bank stores copies in two vaults (<code>ISR</code>), and the receiver only marks the job done after locking the money away (manual commit)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Zero data loss requires configuring all three hops. On the producer, set <code>acks=all</code>, <code>enable.idempotence=true</code>, and retries. On the broker, set replication factor 3, <code>min.insync.replicas=2</code> so at least two <b>ISR (In-Sync Replicas)</b> persist every write, and disable unclean leader election. On the consumer, disable auto-commit, commit offsets manually only after processing succeeds, and make downstream writes idempotent by <code>event_id</code>.”</i>",
              ) +
              rpCard(
                "good",
                "Senior bonus",
                "Mentioning all 3 sides (producer, broker, consumer) instead of only saying <code>acks=all</code> is what separates a senior answer from a memorized one.",
              ),
          },
          {
            label: "Q4 · Message Ordering",
            html: true,
            text:
              rpPill("Per-key FIFO vs Global order", "info") +
              rpFlow("Key = order_id → Same Partition", "Strict FIFO + enable.idempotence", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending <b>every chapter of one book through the exact same conveyor belt</b>: different books travel on parallel belts at full speed, while Book #42 always arrives Chapter 1, then 2, then 3!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Kafka guarantees strict <b>FIFO (First In, First Out)</b> ordering within a single partition, not globally across a topic. To keep all events for one user or order in exact sequence while still scaling horizontally, I partition by <code>user_id</code> or <code>order_id</code> so every event for that entity hashes to the same partition, enable <code>enable.idempotence=true</code> so producer retries never reorder in-flight batches, and watch out for celebrity keys that could create a hot partition.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks that you know global ordering kills parallelism (1 partition) and that per-key partitioning + idempotent retries solve 99% of real ordering needs.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on RabbitMQ vs Kafka, consumer scaling, zero data loss, and message ordering."],
      learned: 5,
    }),
  ],
};
