import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Distributed SQL (NewSQL) — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars    · Sharded SQL, Consensus Replication, and Global Transactions
 *   2 How It Works · What, Why & Where, SQL Layer, Range Split, Raft Write, Cross-Node TX (2PC Prepare, Atomic Commit, Read Timestamp)
 *   3 Time & Reads · Clock Drift, TrueTime, Hybrid Clock, Follower Reads, Geo-Partition, Isolation
 *   4 Real DBs     · Google Spanner, CockroachDB, TiDB, YugabyteDB
 *   5 Choose       · Global Payments, Multi-Region SaaS, Simple Startup App, High-Churn IoT Logs
 *   6 Interview    · Interactive whiteboard Q&As (Full flow, vs Sharded PG, Why Raft?, TrueTime vs HLC, Latency Cost)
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

export const distributedSqlLesson: Lesson = {
  slug: "distributed-newsql-databases",
  title: "Distributed SQL",
  subtitle:
    "Combine horizontal scale with strict ACID (Atomicity, Consistency, Isolation, Durability) transactions using automatic range sharding, Raft consensus, and synchronized clocks.",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain the 3 pillars of Distributed SQL (Structured Query Language): automatic sharding, consensus replication, and global ACID transactions",
    "Trace how a query flows through the stateless SQL layer, 64 MB (megabytes) range splits, Raft quorums, and 2PC (Two-Phase Commit)",
    "Compare Google TrueTime (GPS + atomic clocks) against HLC (Hybrid Logical Clock) and use follower reads or geo-partitioning to cut latency",
    "Contrast real Distributed SQL engines — Google Spanner, CockroachDB, TiDB, and YugabyteDB — by clock model and storage design",
    "Choose Distributed SQL when global correctness matters, and avoid it when a single PostgreSQL node or time-series store is simpler and faster",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "Why single-node SQL breaks — and the 3 pillars of Distributed SQL",
      scene: {
        kind: "newsql-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 pillars of Distributed SQL",
        moments: [
          {
            label: "1 · Sharded SQL",
            html: true,
            text:
              rpPill("Pillar 1 · Automatic horizontal scale", "info") +
              rpFlow("100 TB (terabytes) table", "Auto-split into 64 MB ranges across nodes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>giant library that automatically splits overcrowded bookshelves</b> into two smaller shelves and moves half to a new room — while readers still search one single catalog!",
              ) +
              rpCard(
                "what",
                "What Sharded SQL (Structured Query Language) solves",
                "A single <b>DB (database)</b> server hits hard ceiling limits on disk, memory, and write throughput once data grows from <b>GB (gigabytes)</b> to <b>TB (terabytes)</b>. <b>Distributed SQL</b> automatically slices every table into sorted key ranges and spreads them across many commodity nodes, while your app still talks to one logical relational database.",
              ) +
              rpCard(
                "why",
                "Why manual sharding hurts",
                "Hand-sharding PostgreSQL forces your application code to track shard maps, rewrite joins, and run painful midnight resharding scripts whenever one shard gets hot.",
              ),
          },
          {
            label: "2 · Consensus Replication",
            html: true,
            text:
              rpPill("Pillar 2 · Zero-data-loss failover", "ok") +
              rpFlow("Every range → 3+ replicas", "Raft majority vote · RPO (Recovery Point Objective) = 0", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Three <b>court stenographers typing the same testimony</b>: a sentence is only official once at least 2 of 3 confirm they wrote it down — so even if one person faints, not a single word is lost!",
              ) +
              rpCard(
                "what",
                "How consensus replication protects every slice",
                "Instead of fragile primary-replica async copying that can lose recent writes during a crash, Distributed SQL replicates each range using a consensus protocol like <b>Raft</b> or <b>Paxos</b>. A write commits only after a majority quorum (for example, 2 of 3 replicas) persists it, delivering <b>RPO (Recovery Point Objective) = 0</b> and automatic failover in seconds (<b>RTO (Recovery Time Objective) &lt; 10 seconds</b>).",
              ) +
              rpCard(
                "good",
                "Big win",
                "No split-brain leaders and no manual pager duty to promote a standby replica when an availability zone goes dark.",
              ),
          },
          {
            label: "3 · Global Transactions",
            html: true,
            text:
              rpPill("Pillar 3 · Cross-node ACID", "warn") +
              rpFlow("Debit Node A + Credit Node B", "2PC (Two-Phase Commit) → All or nothing", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>escrow agent closing a house sale across two cities</b>: the buyer's money and the seller's deed either swap together or both stay untouched — never half-finished!",
              ) +
              rpCard(
                "what",
                "What global ACID (Atomicity, Consistency, Isolation, Durability) gives you",
                "Traditional NoSQL stores scaled horizontally by dropping multi-row transactions and joins. Distributed SQL combines <b>2PC (Two-Phase Commit)</b> with <b>MVCC (Multi-Version Concurrency Control)</b> timestamps so a transaction touching rows on different continents still commits atomically with strict <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> guarantees.",
              ) +
              rpCard(
                "why",
                "The catch to remember",
                "Coordinating consensus and timestamps across regions adds network <b>RTT (Round-Trip Time)</b> — often tens of <b>ms (milliseconds)</b> — which we unpack in Steps 2 and 3.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how Distributed SQL combines automatic sharding, consensus replication, and cross-node ACID transactions."],
      learned: 1,
    }),

    base({
      short: "How It Works",
      tag: "TECHNIQUE",
      title: "Inside a Distributed SQL engine: from SQL query to cross-node commit",
      scene: {
        kind: "newsql-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Distributed SQL architecture",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Relational feel · Distributed engine", "info") +
              rpFlow("App sends standard SQL", "Stateless SQL layer → Distributed KV (Key-Value) store", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant chain with one familiar menu</b> (SQL) backed by a <b>network of coordinated central kitchens</b> (distributed storage nodes) — diners order normally while the kitchens split and sync the work behind the scenes!",
              ) +
              rpCard(
                "what",
                "What Distributed SQL (NewSQL) actually is",
                "A <b>Distributed SQL</b> database splits the classic monolith into two clean tiers: a <b>stateless SQL (Structured Query Language) execution layer</b> that speaks PostgreSQL or MySQL wire protocol, sitting on top of a <b>distributed, strongly consistent KV (Key-Value) storage layer</b> that handles sharding, Raft replication, and transactions automatically.",
              ) +
              rpCard(
                "good",
                "Why teams adopt it",
                "Developers keep familiar tables, secondary indexes, foreign keys, and <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions without writing custom shard-routing code.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("OLTP (Online Transaction Processing) at global scale", "ok") +
              rpFlow("Scale > 10 TB (terabytes) + strict ACID", "Distributed SQL shines", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Upgrading from a <b>single-lane bridge to a multi-deck highway with synchronized traffic lights</b> — you only build it when one bridge truly jams under global traffic!",
              ) +
              rpCard(
                "what",
                "Why and where Distributed SQL fits best",
                "Use Distributed SQL for high-stakes <b>OLTP (Online Transaction Processing)</b> workloads that outgrow one server's disk or write capacity (for example, <b>10+ TB (terabytes)</b>) or need multi-region active-active survival with <b>RPO (Recovery Point Objective) = 0</b> — such as payment ledgers, global e-commerce inventory, and multi-region <b>SaaS (Software as a Service)</b> control planes.",
              ) +
              rpCard(
                "bad",
                "Where NOT to force it",
                "Do not reach for Distributed SQL for a 50 <b>GB (gigabytes)</b> single-region app or bulk <b>OLAP (Online Analytical Processing)</b> data warehousing — a single PostgreSQL node or columnar warehouse is cheaper and faster.",
              ),
          },
          {
            label: "3 · SQL Layer",
            html: true,
            text:
              rpPill("Stateless query gateway", "info") +
              rpFlow("SELECT / UPDATE SQL", "Parse → Cost-based plan → KV range lookups", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bilingual hotel concierge</b> who takes your plain-English request, checks a directory to see which floor holds each item, and dispatches staff to fetch only the exact rooms needed!",
              ) +
              rpCard(
                "what",
                "How the stateless SQL layer works",
                "Any node in the cluster can accept a client's <b>SQL (Structured Query Language)</b> connection. The node parses the query, runs a <b>cost-based optimizer</b> aware of data locality, translates relational rows into sorted byte keys (like <code>/Table/Orders/PK=42</code> where <b>PK = Primary Key</b>), and fans out parallel requests to the exact storage ranges holding those keys.",
              ) +
              rpCard(
                "good",
                "Scaling benefit",
                "Because the SQL gateway holds no permanent state, you can put a load balancer in front and add more query nodes in seconds during traffic spikes.",
              ),
          },
          {
            label: "4 · Range Split",
            html: true,
            text:
              rpPill("Auto-sharding · ~64 MB ranges", "ok") +
              rpFlow("Range exceeds 64 MB (megabytes)", "Auto-split into 2 ranges & rebalance", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>phonebook binder that splits automatically</b> into <code>A–M</code> and <code>N–Z</code> the moment it gets too thick to hold, then slides the new binder onto the least-crowded desk!",
              ) +
              rpCard(
                "what",
                "How automatic range splitting works",
                "All table rows and indexes live in one giant sorted key space, chopped into contiguous chunks (called <b>Ranges</b>, <b>Tablets</b>, or <b>Regions</b>) typically around <b>64 MB (megabytes)</b> to <b>512 MB</b>. When a chunk grows past its size limit or gets too hot, the cluster splits it in half and moves one half to a less-loaded node automatically.",
              ) +
              rpCard(
                "bad",
                "Watch out for hot ranges",
                "Using an auto-increment integer primary key (<code>1, 2, 3…</code>) sends 100% of new inserts to the single rightmost range! Prefer random <b>UUID (Universally Unique Identifier)</b> keys or hash-sharded prefixes to spread writes evenly.",
              ),
          },
          {
            label: "5 · Raft Write",
            html: true,
            text:
              rpPill("Per-range consensus group", "info") +
              rpFlow("Leader appends log", "2 of 3 replicas confirm → Commit (~5–50 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>committee chair reading a motion aloud</b> to two teammates: the moment one teammate nods (making 2 of 3), the motion passes and goes into the permanent record — even if the third member's mic is muted!",
              ) +
              rpCard(
                "what",
                "How a single-range Raft write commits",
                "Each range forms its own mini <b>Raft</b> consensus group (usually 3 or 5 replicas placed in separate failure zones). The <b>Range Leader</b> (or <b>Leaseholder</b>) writes the mutation to its local log and replicates it to followers in parallel; as soon as a majority quorum acknowledges, the write is durable — taking ~<b>2–5 ms (milliseconds)</b> within one region or ~<b>40–100 ms (milliseconds)</b> across regions.",
              ) +
              rpCard(
                "why",
                "Why Multi-Raft matters",
                "Running thousands of tiny independent Raft groups (<b>Multi-Raft</b>) instead of one cluster-wide leader lets every node act as leader for different ranges at once, unlocking linear write scaling.",
              ),
          },
          {
            label: "6 · Cross-Node TX (1/3) — 2PC Prepare",
            html: true,
            text:
              rpPill("Multi-range TX · Phase 1", "warn") +
              rpFlow("Coordinator writes intents", "Lock keys on Range A & Range B via Raft", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>“Reserved — Pending Sale” sticky note</b> on both a house and a car before signing the final contract, so nobody else can accidentally buy either one mid-deal!",
              ) +
              rpCard(
                "what",
                "Phase 1 of 2PC (Two-Phase Commit): writing provisional intents",
                "When a <b>TX (transaction)</b> updates rows on two different ranges (for example, debiting Alice on Range A and crediting Bob on Range B), the transaction coordinator creates a <b>transaction record</b> (status: <code>PENDING</code>) and writes provisional <b>write intents</b> (locks + new values) onto every involved range via their Raft groups.",
              ) +
              rpCard(
                "why",
                "Why traditional 2PC used to block",
                "In classic 2PC, if the coordinator crashed, participants stayed stuck forever. Distributed SQL fixes this by storing the transaction record inside a <b>Raft-replicated range</b> — so even if the coordinator node dies, another replica safely finishes or aborts the transaction!",
              ),
          },
          {
            label: "6 · Cross-Node TX (2/3) — Atomic Commit",
            html: true,
            text:
              rpPill("Multi-range TX · Phase 2", "ok") +
              rpFlow("Flip TX record → COMMITTED", "1 Raft write makes all ranges visible at once", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Flipping <b>one master light switch</b> that instantly turns every “Reserved” sticky note into an official “Sold” sign at the exact same moment!",
              ) +
              rpCard(
                "what",
                "Phase 2 of 2PC (Two-Phase Commit): the atomic flip",
                "Once all write intents succeed, the coordinator flips the single <b>transaction record</b> from <code>PENDING</code> to <code>COMMITTED</code> via one Raft consensus write. That single atomic flip makes both Alice's debit and Bob's credit logically committed at once; the client gets an immediate success reply while intent cleanup happens asynchronously in the background.",
              ) +
              rpCard(
                "good",
                "Parallel commit optimization",
                "Modern engines like CockroachDB pipeline the intents and transaction-record commit in parallel, cutting cross-node transaction latency down to ~<b>1 consensus RTT (Round-Trip Time)</b> in the common case.",
              ),
          },
          {
            label: "6 · Cross-Node TX (3/3) — Read Timestamp",
            html: true,
            text:
              rpPill("MVCC (Multi-Version Concurrency Control)", "info") +
              rpFlow("Read at timestamp T", "Return latest committed version <= T", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>time-stamped photo album at 2:00 PM</b>: every page shows the exact snapshot as of 2:00 PM, so ongoing edits at 2:01 PM never blur or block your view!",
              ) +
              rpCard(
                "what",
                "How MVCC (Multi-Version Concurrency Control) timestamps power lock-free reads",
                "Instead of overwriting rows in place, Distributed SQL keeps timestamped versions of every key using <b>MVCC (Multi-Version Concurrency Control)</b>. A read transaction picks a read timestamp <code>T</code> and reads the newest committed version at or before <code>T</code> without taking read locks — so readers never block writers and writers never block readers.",
              ) +
              rpCard(
                "why",
                "The next big puzzle",
                "Because every node in a global cluster has its own physical clock, picking a consistent timestamp <code>T</code> across continents is hard — which brings us directly to Step 3: Time &amp; Reads!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-End Distributed SQL Write Lifecycle",
        subtitle: "How a single SQL transaction travels from the stateless query layer through automatic ranges, Raft consensus, and 2PC.",
        chain: ["Stateless SQL Layer", "Range Lookup (64 MB)", "Multi-Raft Quorum", "2PC Intents & Flip", "MVCC Read Timestamp"],
        items: [
          {
            badge: "Parse",
            label: "Stateless SQL layer plans the query",
            detail: "Any gateway node parses standard SQL (Structured Query Language) and maps rows to sorted KV (Key-Value) byte keys.",
            tone: "info",
          },
          {
            badge: "Shard",
            label: "Automatic 64 MB range routing",
            detail: "Ranges split and rebalance automatically across nodes as data grows from GB (gigabytes) to TB (terabytes).",
            tone: "ok",
          },
          {
            badge: "Replicate",
            label: "Multi-Raft consensus commits each range",
            detail: "Each range leader replicates to a majority quorum (for example, 2 of 3 replicas) for RPO (Recovery Point Objective) = 0.",
            tone: "info",
          },
          {
            badge: "Commit",
            label: "2PC (Two-Phase Commit) coordinates cross-node TX",
            detail: "Provisional write intents lock keys across ranges, then one Raft-backed transaction record flip commits all changes atomically.",
            tone: "warn",
          },
          {
            badge: "Read",
            label: "MVCC (Multi-Version Concurrency Control) serves snapshots",
            detail: "Timestamped versions allow lock-free snapshot reads without blocking concurrent writers.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→8 to trace how Distributed SQL turns standard SQL into range splits, Multi-Raft writes, 2PC commits, and MVCC reads."],
      learned: 2,
    }),

    base({
      short: "Time & Reads",
      tag: "TECHNIQUE",
      title: "Clocks, timestamps, and how to keep global reads fast",
      scene: {
        kind: "newsql-clocks",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Clocks, reads & isolation",
        moments: [
          {
            label: "1 · Clock Drift",
            html: true,
            text:
              rpPill("Why server time lies", "bad") +
              rpFlow("Node A: 12:00:00.100", "Node B: 12:00:00.250 (150 ms ahead!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>referees with slightly out-of-sync stopwatches</b>: Runner 2 finishes second, yet Referee B's faster watch gives Runner 2 an earlier timestamp — flipping the true order of events!",
              ) +
              rpCard(
                "what",
                "Why NTP (Network Time Protocol) clock drift breaks naive timestamps",
                "Standard server clocks synced with <b>NTP (Network Time Protocol)</b> routinely drift by <b>10 to 250 ms (milliseconds)</b> due to quartz crystal wobble and network jitter. If Transaction 1 commits on Node A at <code>t = 100</code> and Transaction 2 starts later on Node B whose clock reads <code>t = 80</code>, a naive timestamp check makes Transaction 2 miss Transaction 1's committed write — breaking <b>external consistency (strict linearizability)</b>.",
              ) +
              rpCard(
                "why",
                "Why every Distributed SQL DB must solve this",
                "Without a bounded clock strategy, cross-node <b>MVCC (Multi-Version Concurrency Control)</b> snapshots can return stale or time-reversed histories.",
              ),
          },
          {
            label: "2 · TrueTime",
            html: true,
            text:
              rpPill("Google Spanner · Hardware clocks", "info") +
              rpFlow("GPS + Atomic clocks", "Uncertainty <= 7 ms → Commit-wait guarantees order", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Waiting <b>7 extra seconds at a finish line</b> when you know every watch is accurate within ±3.5 seconds — once you wait out the tiny uncertainty window, nobody can possibly dispute who crossed first!",
              ) +
              rpCard(
                "what",
                "How Google TrueTime achieves external consistency",
                "Google installs <b>GPS (Global Positioning System)</b> receivers and rubidium <b>atomic clocks</b> inside every data center. Its <b>TrueTime</b> <b>API (Application Programming Interface)</b> returns a tight interval <code>[earliest, latest]</code> whose uncertainty is only ~<b>1 to 7 ms (milliseconds)</b>. Before confirming a write, Spanner performs a short <b>commit-wait</b> (sleeping out that tiny ~7 ms uncertainty) so any transaction starting afterward is mathematically guaranteed a strictly higher timestamp.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Unlocking lock-free, globally consistent reads anywhere on Earth without cross-region read coordination — at the cost of specialized data-center hardware.",
              ),
          },
          {
            label: "3 · Hybrid Clock",
            html: true,
            text:
              rpPill("Commodity servers · Software clocks", "ok") +
              rpFlow("Physical time + Logical counter", "HLC (Hybrid Logical Clock) + read restarts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stamping office memos with <b>“3:05 PM, #1” and “3:05 PM, #2”</b> — even if two wall clocks disagree by a fraction of a second, the tie-breaking sequence number keeps cause-and-effect in strict order!",
              ) +
              rpCard(
                "what",
                "How HLC (Hybrid Logical Clock) works without atomic hardware",
                "Databases running on ordinary cloud servers (like CockroachDB and YugabyteDB) cannot rely on custom atomic clocks. Instead they use an <b>HLC (Hybrid Logical Clock)</b> that blends <b>NTP (Network Time Protocol)</b> physical time with a logical counter. Whenever a node receives a message with a higher timestamp, it advances its own clock; if a read encounters a value inside the uncertain clock-skew window (typically up to ~<b>250–500 ms (milliseconds)</b>), the transaction simply refreshes its timestamp and restarts.",
              ) +
              rpCard(
                "bad",
                "Trade-off vs TrueTime",
                "Zero special hardware required, so it runs on any cloud — but under heavy skew or contention, read restarts add occasional tail latency spikes.",
              ),
          },
          {
            label: "4 · Follower Reads",
            html: true,
            text:
              rpPill("Cut read latency 10×", "ok") +
              rpFlow("Read 5 seconds in the past", "Hit nearest follower (~3 ms) instead of leader (~90 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>yesterday's printed bank statement at your local branch</b> in 3 seconds instead of calling headquarters across the ocean for the live second-by-second ticker!",
              ) +
              rpCard(
                "what",
                "How follower reads (bounded staleness) work",
                "Normal strongly consistent reads must contact the range leader, which might sit in another continent (~<b>90 ms (milliseconds)</b> <b>RTT (Round-Trip Time)</b>). With <b>follower reads</b> (such as <code>AS OF SYSTEM TIME '-5s'</code>), a query asks for a consistent <b>MVCC (Multi-Version Concurrency Control)</b> snapshot a few seconds in the past — safely served by the closest local follower in ~<b>2–5 ms (milliseconds)</b> because followers know no future writes can land at that older timestamp.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Product catalogs, dashboards, user profiles, and historical reports where 5-second-old data is completely fine.",
              ),
          },
          {
            label: "5 · Geo-Partition",
            html: true,
            text:
              rpPill("Row-level data residency", "info") +
              rpFlow("EU user rows → Frankfurt leader", "US user rows → Virginia leader (~10 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>European customer folders in the Frankfurt office</b> and <b>US customer folders in the New York office</b> — every local clerk grabs their folder in seconds, and European paperwork never leaves Europe!",
              ) +
              rpCard(
                "what",
                "How geo-partitioning tames cross-ocean latency",
                "Distributed SQL lets you pin specific rows by region column (for example, <code>region = 'EU'</code> vs <code>region = 'US'</code>) so each user's Raft leader and majority replicas live near that user. Local writes drop from ~<b>150 ms (milliseconds)</b> trans-Atlantic hops down to ~<b>10–25 ms (milliseconds)</b>, while also satisfying strict data-residency laws like <b>GDPR (General Data Protection Regulation)</b>.",
              ) +
              rpCard(
                "why",
                "Design tip",
                "Include the <code>region</code> column as the leading key of your primary key so the engine keeps each region's rows grouped in contiguous ranges.",
              ),
          },
          {
            label: "6 · Isolation",
            html: true,
            text:
              rpPill("Preventing write skew & anomalies", "warn") +
              rpFlow("Snapshot Isolation vs Serializable", "SSI (Serializable Snapshot Isolation) = Zero anomalies", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>on-call doctors checking the schedule at the exact same second</b> and both taking the night off because each saw the other still on duty — <b>Serializable</b> isolation catches the overlap and forces one to stay!",
              ) +
              rpCard(
                "what",
                "Snapshot Isolation vs Serializable isolation",
                "<b>Snapshot Isolation</b> prevents dirty reads and lost updates on the same row, but still allows <b>write skew</b> (two concurrent transactions reading overlapping rows and updating disjoint rows so a business rule breaks). Strict <b>Serializable</b> isolation — such as <b>SSI (Serializable Snapshot Isolation)</b> in CockroachDB or external consistency in Spanner — guarantees the outcome matches running transactions one by one, eliminating subtle race bugs.",
              ) +
              rpCard(
                "why",
                "Interview nuance",
                "Serializable safety costs extra conflict detection and occasional transaction retries under hot-row contention — always build idempotent retry loops in your client!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Solving Time, Latency & Isolation Globally",
        subtitle: "How Distributed SQL overcomes physical clock drift, serves fast local reads, and guarantees strict isolation.",
        chain: ["NTP Clock Drift", "TrueTime or HLC", "Follower Reads (~3 ms)", "Geo-Partitioning", "Serializable Isolation"],
        items: [
          {
            badge: "Problem",
            label: "NTP (Network Time Protocol) clocks drift",
            detail: "Commodity server clocks drift by 10–250 ms (milliseconds), which can misorder MVCC (Multi-Version Concurrency Control) timestamps across nodes.",
            tone: "bad",
          },
          {
            badge: "Clocks",
            label: "Bound uncertainty with TrueTime or HLC",
            detail: "Spanner uses GPS (Global Positioning System) + atomic clocks (~7 ms commit-wait); CockroachDB and YugabyteDB use software HLC (Hybrid Logical Clock) + read restarts.",
            tone: "info",
          },
          {
            badge: "Fast Reads",
            label: "Use follower reads for bounded staleness",
            detail: "Reading a few seconds in the past lets the nearest local replica answer in ~3 ms instead of crossing oceans to the leader.",
            tone: "ok",
          },
          {
            badge: "Locality",
            label: "Geo-partition rows by user region",
            detail: "Pin EU and US rows to local Raft leaders to slash write RTT (Round-Trip Time) and comply with GDPR (General Data Protection Regulation).",
            tone: "info",
          },
          {
            badge: "Safety",
            label: "Enforce Serializable isolation",
            detail: "Prevents write skew anomalies so multi-row invariants hold even under heavy global concurrency.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to see why server clocks drift, how TrueTime vs HLC fix ordering, and how follower reads and geo-partitioning keep latency low."],
      learned: 3,
    }),

    base({
      short: "Real DBs",
      tag: "TECHNIQUE",
      title: "Compare the 4 major Distributed SQL databases in production",
      scene: {
        kind: "newsql-dbs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real Distributed SQL engines",
        moments: [
          {
            label: "1/4 · Google Spanner",
            html: true,
            text:
              rpPill("The pioneer · External consistency", "info") +
              rpFlow("Paxos + TrueTime (GPS + Atomic)", "Global linearizable SQL · 99.999% SLA (Service Level Agreement)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>Swiss railway synchronized by atomic station clocks</b>: every train across the continent departs on one shared master timeline, delivering unmatched precision if you ride on Google's tracks!",
              ) +
              rpCard(
                "what",
                "How Google Spanner is built",
                "Google Spanner pioneered modern Distributed SQL by combining <b>Paxos</b> consensus groups, <b>2PC (Two-Phase Commit)</b>, and hardware <b>TrueTime</b> (<b>GPS (Global Positioning System)</b> + atomic clocks with ~1–7 <b>ms (milliseconds)</b> uncertainty). It delivers strict external consistency, supports both GoogleSQL and a PostgreSQL interface, and scales effortlessly to hundreds of <b>TB (terabytes)</b>.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Managed exclusively on Google Cloud — you cannot self-host TrueTime's atomic-clock hardware in your own rack, and baseline node costs are higher for small apps.",
              ),
          },
          {
            label: "2/4 · CockroachDB",
            html: true,
            text:
              rpPill("Cloud-agnostic · PostgreSQL wire", "ok") +
              rpFlow("Multi-Raft + HLC (Hybrid Logical Clock)", "Serializable SQL anywhere", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>resilient expedition team that packs its own solar gear</b>: no custom satellite towers needed — it runs on any cloud or bare-metal server and survives losing whole regions!",
              ) +
              rpCard(
                "what",
                "How CockroachDB is built",
                "Inspired by the Spanner paper but designed for commodity clouds, CockroachDB pairs a PostgreSQL-compatible SQL layer with <b>Multi-Raft</b> range replication (~64–512 <b>MB (megabytes)</b> ranges), a custom Pebble <b>LSM (Log-Structured Merge-Tree)</b> storage engine, and software <b>HLC (Hybrid Logical Clock)</b> timestamps. It enforces strict <b>Serializable</b> isolation by default with built-in geo-partitioning.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Under high clock skew or hot-row contention, <b>HLC (Hybrid Logical Clock)</b> read restarts and serializable retries require application retry logic.",
              ),
          },
          {
            label: "3/4 · TiDB",
            html: true,
            text:
              rpPill("MySQL wire · Built-in HTAP", "warn") +
              rpFlow("TiDB (SQL) → TiKV (OLTP) + TiFlash (OLAP)", "Real-time transactions + analytics", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>store with both a fast checkout counter and a live glass-walled analytics room</b>: every receipt instantly mirrors to a column-sorted board so managers run live reports without slowing down shoppers!",
              ) +
              rpCard(
                "what",
                "How TiDB is built",
                "TiDB speaks the <b>MySQL</b> wire protocol and cleanly separates compute from storage: stateless <b>TiDB</b> SQL servers talk to <b>TiKV</b> (Multi-Raft row store for fast <b>OLTP (Online Transaction Processing)</b>) and optionally mirror ranges via Raft Learner nodes into <b>TiFlash</b> (columnar store for <b>OLAP (Online Analytical Processing)</b>), creating true <b>HTAP (Hybrid Transactional/Analytical Processing)</b>. Timestamp ordering comes from a central <b>PD (Placement Driver)</b> cluster.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Because the central <b>PD (Placement Driver)</b> issues timestamps, TiDB excels inside one region or nearby zones rather than active-active multi-continent writes.",
              ),
          },
          {
            label: "4/4 · YugabyteDB",
            html: true,
            text:
              rpPill("Reuses real PostgreSQL query engine", "info") +
              rpFlow("PostgreSQL C planner + DocDB (Multi-Raft)", "High PG (PostgreSQL) compatibility + HLC", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping the <b>exact familiar dashboard and steering wheel of your PostgreSQL car</b> while swapping the single engine underneath for a multi-motor distributed drivetrain!",
              ) +
              rpCard(
                "what",
                "How YugabyteDB is built",
                "Instead of rewriting PostgreSQL's SQL engine from scratch, YugabyteDB reuses the upper half of actual PostgreSQL (parser, planner, triggers, extensions) on top of <b>DocDB</b> — a distributed RocksDB-based <b>Multi-Raft</b> storage engine using <b>HLC (Hybrid Logical Clock)</b>. It supports both <b>Snapshot Isolation</b> and <b>Serializable</b> isolation, plus a Cassandra-style API.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Teams migrating feature-rich PostgreSQL apps (stored procedures, complex SQL syntax) to a horizontally scalable cluster with minimal SQL rewrites.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing Between the 4 Real Distributed SQL Engines",
        subtitle: "Match your cloud platform, wire protocol, clock model, and analytics needs to the right engine.",
        chain: ["Google Spanner", "CockroachDB", "TiDB", "YugabyteDB"],
        items: [
          {
            badge: "Google Cloud",
            label: "Google Spanner (Paxos + TrueTime)",
            detail: "Strict external consistency using GPS (Global Positioning System) + atomic clocks; best on Google Cloud at global scale.",
            tone: "info",
          },
          {
            badge: "Multi-Cloud",
            label: "CockroachDB (Multi-Raft + HLC)",
            detail: "PostgreSQL wire protocol, Serializable by default, strong geo-partitioning on any cloud or bare metal.",
            tone: "ok",
          },
          {
            badge: "MySQL + HTAP",
            label: "TiDB (TiKV + TiFlash + PD)",
            detail: "MySQL-compatible engine combining OLTP (Online Transaction Processing) and real-time OLAP (Online Analytical Processing) analytics.",
            tone: "warn",
          },
          {
            badge: "PG Engine",
            label: "YugabyteDB (PostgreSQL planner + DocDB)",
            detail: "Deepest PostgreSQL feature compatibility over a Multi-Raft and HLC (Hybrid Logical Clock) storage layer.",
            tone: "info",
          },
        ],
      },
      text: ["Click each of the 4 engines to compare their consensus protocol, clock mechanism, SQL compatibility, and best-fit trade-offs."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "When to pick Distributed SQL — and when to walk away",
      scene: {
        kind: "newsql-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right database by workload",
        moments: [
          {
            label: "Global Payments",
            html: true,
            text:
              rpPill("Winner: Distributed SQL (Spanner / CockroachDB)", "ok") +
              rpFlow("Multi-region ledger · 50 TB (terabytes)", "Strict ACID + RPO = 0 · ~80–120 ms commit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>international wire-transfer clearinghouse</b>: an extra tenth of a second to verify funds across continents is totally fine, whereas losing a single dollar or double-spending is unacceptable!",
              ) +
              rpCard(
                "what",
                "Why Distributed SQL wins for Global Payments",
                "Global payment ledgers require cross-account <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transfers, zero lost commits (<b>RPO (Recovery Point Objective) = 0</b>), and survival if an entire cloud region fails. Distributed SQL (Spanner or CockroachDB) provides automatic sharding across tens of <b>TB (terabytes)</b> plus strict Serializable isolation out of the box.",
              ) +
              rpCard(
                "bad",
                "Why single-node SQL or NoSQL struggle",
                "A single PostgreSQL primary cannot survive a full-region outage with zero data loss without complex cross-region sync stalls, while eventual NoSQL risks double-spends.",
              ),
          },
          {
            label: "Multi-Region SaaS",
            html: true,
            text:
              rpPill("Winner: Geo-Partitioned Distributed SQL", "ok") +
              rpFlow("EU + US + APAC (Asia-Pacific) tenants", "Pin rows locally (~15 ms) · 1 global schema", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "One <b>global coworking brand with local keycards</b>: Tokyo members swipe in instantly at the Tokyo desk, Berlin members keep their files in Berlin, yet headquarters manages one unified system!",
              ) +
              rpCard(
                "what",
                "Why geo-partitioned Distributed SQL wins for Multi-Region SaaS (Software as a Service)",
                "A multi-region <b>SaaS (Software as a Service)</b> app needs low local write latency (~<b>15–25 ms (milliseconds)</b>), <b>GDPR (General Data Protection Regulation)</b> residency compliance, and occasional cross-region billing or admin queries. Geo-partitioned CockroachDB or YugabyteDB pins each tenant's Raft leader to their home region while exposing one unified SQL schema.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Avoids running and migrating dozens of separate regional database clusters with fragile custom routing middleware.",
              ),
          },
          {
            label: "Simple Startup App",
            html: true,
            text:
              rpPill("Avoid Distributed SQL · Pick Single PostgreSQL", "bad") +
              rpFlow("50 GB (gigabytes) · 1 region", "Single PG (PostgreSQL) = ~1 ms writes · 5× simpler & cheaper", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying an <b>18-wheeler freight truck to drive 2 miles to the grocery store</b> — it costs more, parks slower, and adds huge maintenance for groceries that fit in a hatchback!",
              ) +
              rpCard(
                "what",
                "Why a single PostgreSQL primary beats Distributed SQL here",
                "A modern single PostgreSQL instance easily handles <b>1–5 TB (terabytes)</b> of storage and tens of thousands of <b>OLTP (Online Transaction Processing)</b> queries per second with ~<b>1 ms (milliseconds)</b> local commits and zero distributed <b>2PC (Two-Phase Commit)</b> overhead. Add a same-region read replica and automated backups, and you get rock-solid reliability at a fraction of the operational cost.",
              ) +
              rpCard(
                "why",
                "Senior interview signal",
                "Saying “we do <i>not</i> need Distributed SQL yet — start with managed PostgreSQL and only migrate if we hit multi-region active-active or 10+ TB write ceilings” wins instant trust.",
              ),
          },
          {
            label: "High-Churn IoT Logs",
            html: true,
            text:
              rpPill("Avoid Distributed SQL · Pick Cassandra / ClickHouse", "bad") +
              rpFlow("500k sensor events/sec", "Append-only time-series · No cross-row ACID needed", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a <b>notary public to witness every single tick of a weather thermometer</b> — you just need a fast logbook, not a three-person committee vote on every temperature reading!",
              ) +
              rpCard(
                "what",
                "Why Distributed SQL is the wrong tool for High-Churn IoT (Internet of Things) Logs",
                "High-volume <b>IoT (Internet of Things)</b> telemetry and clickstreams are append-only, rarely update existing rows, and never need cross-node <b>2PC (Two-Phase Commit)</b>. Paying Raft quorum consensus and <b>MVCC (Multi-Version Concurrency Control)</b> overhead on 500,000 writes/sec burns massive compute and cost — use a wide-column store (Cassandra/ScyllaDB) or columnar time-series store (ClickHouse/TimescaleDB) instead.",
              ) +
              rpCard(
                "good",
                "Rule of thumb",
                "Only pay the consensus and transaction tax when your workload truly needs relational joins and strict multi-row <b>ACID (Atomicity, Consistency, Isolation, Durability)</b>.",
              ),
          },
        ],
      },
      text: ["Click all 4 scenarios to see when Distributed SQL is the ideal choice — and when single PostgreSQL or a NoSQL/columnar store wins."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to nail Distributed SQL questions in a system design interview",
      scene: {
        kind: "newsql-interview",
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
              rpFlow("Auto-sharded ranges + Multi-Raft", "2PC + TrueTime/HLC = Global ACID SQL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Explaining a <b>modern airline hub in 30 seconds</b>: one unified booking screen (<b>SQL layer</b>), flights split across gates automatically (<b>range sharding</b>), strict tower handoffs (<b>Multi-Raft + 2PC</b>), and synchronized watches (<b>TrueTime/HLC</b>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Distributed SQL gives us horizontal write scaling and full-region survival without giving up relational schemas or strict <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions. Under the hood, a stateless <b>SQL (Structured Query Language)</b> layer maps tables onto ~64 MB sorted ranges, each replicated via its own <b>Multi-Raft</b> consensus group for <b>RPO (Recovery Point Objective) = 0</b>. Cross-range transactions use Raft-backed <b>2PC (Two-Phase Commit)</b> and <b>MVCC (Multi-Version Concurrency Control)</b> timestamps ordered by <b>TrueTime</b> or <b>HLC (Hybrid Logical Clock)</b>. I only adopt it when we outgrow a single primary or need multi-region active-active.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits architecture, failure guarantees, clock ordering, and pragmatic “don't over-engineer” judgment in one crisp breath.",
              ),
          },
          {
            label: "Q1 · vs Sharded PG",
            html: true,
            text:
              rpPill("Distributed SQL vs Manually Sharded PG (PostgreSQL)", "info") +
              rpFlow("Manual Sharding = App complexity", "Distributed SQL = Automated splits & TX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Hand-driving 12 separate moving vans</b> and coordinating routes by phone (manual sharding) versus booking a <b>single logistics fleet that auto-balances every box</b> (Distributed SQL)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“With manually sharded <b>PostgreSQL</b>, your application owns shard routing, resharding migrations, and cannot easily run cross-shard joins or <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions — though single-shard writes stay ultra-fast (~1 ms) with zero consensus overhead. Distributed SQL automates range splitting, rebalancing, failover, and cross-node <b>2PC (Two-Phase Commit)</b>, trading slightly higher write latency (~10–100 ms) for huge operational and correctness simplicity.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus point",
                "Mention that tools like Vitess or Citus sit in the middle — adding sharding middleware over MySQL/PostgreSQL — when you want shard locality without full Raft-per-range consensus.",
              ),
          },
          {
            label: "Q2 · Why Raft?",
            html: true,
            text:
              rpPill("Consensus vs async replication", "warn") +
              rpFlow("Async primary-replica → Data loss risk", "Multi-Raft quorum → RPO = 0, auto-failover", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving a <b>backup note on your coworker's desk after you hang up</b> (async — lost if the building loses power) versus <b>confirming two coworkers wrote it down before hanging up</b> (Raft quorum)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Traditional async replication risks losing the last few seconds of committed writes during a primary crash and risks split-brain if two nodes think they are primary. <b>Multi-Raft</b> replicates every 64 MB range to a majority quorum before acknowledging, guaranteeing <b>RPO (Recovery Point Objective) = 0</b> and automatic leader election in seconds (<b>RTO (Recovery Time Objective) &lt; 10 s</b>). Running thousands of small Raft groups also spreads leadership across all nodes instead of bottlenecking on one global leader.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you know the difference between a single cluster-wide Raft group (which doesn't scale writes) and <b>Multi-Raft</b> (one group per range).",
              ),
          },
          {
            label: "Q3 · TrueTime vs HLC",
            html: true,
            text:
              rpPill("Hardware clocks vs software clocks", "info") +
              rpFlow("TrueTime: <=7 ms commit-wait", "HLC: Commodity NTP + read restarts", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Synchronizing two offices with atomic wall clocks</b> and waiting 7 milliseconds to be 100% sure (TrueTime) versus using <b>ordinary wristwatches plus numbered tickets</b> and re-checking only when two timestamps look suspiciously close (HLC)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Google Spanner's <b>TrueTime</b> uses <b>GPS (Global Positioning System)</b> and atomic clocks to bound clock uncertainty to ~1–7 <b>ms (milliseconds)</b>, then sleeps out that tiny window on commit (commit-wait) to guarantee strict external consistency without read restarts. Open-source engines like CockroachDB and YugabyteDB run on standard clouds with <b>NTP (Network Time Protocol)</b>, so they use an <b>HLC (Hybrid Logical Clock)</b> — physical time plus a logical counter — and retry reads if a key falls inside the ~250 ms uncertainty window.”</i>",
              ) +
              rpCard(
                "why",
                "Senior distinction",
                "Spanner pays a tiny deterministic wait on writes; HLC engines avoid hardware lock-in and pay occasional read restarts when concurrent writes land within the skew window.",
              ),
          },
          {
            label: "Q4 · Latency Cost",
            html: true,
            text:
              rpPill("Taming cross-region RTT", "warn") +
              rpFlow("Cross-region quorum (~100 ms)", "Geo-partition + follower reads (~5–20 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Cutting a <b>cross-country courier trip</b> from 2 days to 10 minutes by opening a <b>local regional warehouse</b> for active orders (geo-partitioning) and keeping a <b>local catalog copy</b> for browsing (follower reads)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“You cannot beat the speed of light — a cross-continent Raft quorum adds ~80–150 <b>ms (milliseconds)</b> of <b>RTT (Round-Trip Time)</b>, and multi-range <b>2PC (Two-Phase Commit)</b> adds another round-trip unless pipelined with parallel commits. To keep user latency snappy, I apply three levers: <b>geo-partition</b> user rows so Raft leaders sit in the user's home region (~15 ms), use <b>follower reads</b> (~3 ms bounded staleness) for read-heavy dashboards, and keep hot transactions co-located inside a single range whenever possible.”</i>",
              ) +
              rpCard(
                "good",
                "Closing mic-drop",
                "Always pair your Distributed SQL choice with those 3 concrete latency mitigations — it proves you have operated or architected real multi-region systems.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on manual sharding, Multi-Raft, TrueTime vs HLC, and latency tuning."],
      learned: 5,
    }),
  ],
};
