import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Key-Value Store (Dynamo), SYS-DYN — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Save a Key, Copy to 3 Servers, Server Dies, Still Works! (no jargon!)
 *   2 Core Design         · Consistent Hashing (Split) vs Quorum Copies (Survive Crash) side by side
 *   3 Scope & Sizing      · Scope & API, 100K QPS Traffic, 30 TB Storage (3×), Quorum Math (N/W/R), Virtual Nodes (Ring), LSM-Tree Write Speed
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Hash Ring & Vnodes, Quorum Write (W=2), WAL & LSM-Tree Disk, Quorum Read (R=2), Sloppy Quorum & Handoff, Gossip & Merkle Sync
 *   6 Trade-offs & Scale  · CAP: AP vs CP, LWW vs Vector Clocks, LSM-Tree vs B-Tree, Read Repair vs Merkle
 *   7 Scenarios           · Shopping Cart (AP), Bank Balance (CP), Session & Cache Store, High-Write Telemetry
 *   8 Interview           · Full flow, Q1 · Node Crashes, Q2 · Stale Read, Q3 · Split Conflict, Q4 · Add Node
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

export const distributedKeyValueStoreLesson: Lesson = {
  slug: "distributed-key-value-store",
  title: "Design a Key-Value Store (Dynamo)",
  subtitle:
    "Design a planet-scale leaderless Key-Value Store like Amazon Dynamo and Apache Cassandra: partition 30 TB (terabytes) across a consistent-hashing ring, tune N/W/R quorums, write fast with WAL (Write-Ahead Log) and LSM-tree (Log-Structured Merge-tree) storage, and heal crashes via Gossip and Merkle trees.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "clients", label: "Clients", caption: "100K ops/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "lb", label: "Load\nBalancer", sub: "any healthy node", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "coord", label: "Coordinator\nNode", sub: "hash + quorum", shape: "hex", color: "server", icon: "split", u: 11, v: 4, size: 0.98 },
    { id: "gossip", label: "Gossip\nRing", sub: "heartbeats", shape: "hex", color: "dns", icon: "heart", u: 11, v: -3, size: 0.88 },
    { id: "wal", label: "WAL +\nLSM-Tree", sub: "fast disk engine", shape: "hex", color: "cache", icon: "layers", u: 11, v: 11, size: 0.88 },
    { id: "merkle", label: "Merkle\nTree", sub: "anti-entropy", shape: "hex", color: "cdn", icon: "rotate", u: 5.5, v: 11, size: 0.88 },
    { id: "nodeA", label: "Node A", sub: "primary owner", shape: "cyl", color: "db", icon: "db", u: 17, v: -1.8, size: 0.84 },
    { id: "nodeB", label: "Node B", sub: "replica 2", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 0.84 },
    { id: "nodeC", label: "Node C", sub: "replica 3", shape: "cyl", color: "db", icon: "db", u: 17, v: 9.8, size: 0.84 },
  ],
  links: [
    { a: "clients", b: "lb" },
    { a: "lb", b: "coord" },
    { a: "coord", b: "nodeA", via: [[14, 4], [14, -1.8]] },
    { a: "coord", b: "nodeB" },
    { a: "coord", b: "nodeC", via: [[14, 4], [14, 9.8]] },
    { a: "coord", b: "gossip", dash: true },
    { a: "gossip", b: "nodeA", dash: true, via: [[17, -3]] },
    { a: "coord", b: "wal", dash: true },
    { a: "wal", b: "nodeC", dash: true, via: [[17, 11]] },
    { a: "coord", b: "merkle", dash: true, via: [[8.2, 4], [8.2, 11]] },
  ],
  metricsSpec: [],
  learn: [
    "Split 30 TB (terabytes) of keys across storage nodes using consistent hashing and virtual nodes so adding or losing a server moves minimal data",
    "Tune N, W, and R quorums (W + R > N for strong reads vs lower W/R for fast availability) under the CAP (Consistency, Availability, Partition Tolerance) trade-off",
    "Handle 100K peak QPS (Queries Per Second) under 10 ms (milliseconds) p99 (99th percentile) using WAL (Write-Ahead Log), RAM (Random Access Memory) memtables, and LSM-tree (Log-Structured Merge-tree) SSTable (Sorted String Table) files",
    "Survive crashes and network splits with hinted handoff, read repair, vector clocks vs LWW (Last-Write-Wins), Gossip heartbeats, and Merkle tree sync",
    "Answer senior Dynamo interview follow-ups on node crashes, stale reads, split-brain conflicts, and live cluster expansion",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a distributed key-value store does for everyday users",
      scene: {
        kind: "dyn-intro",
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
              rpFlow("1 single locker crashes", "user:42 & cart:9 unreachable · App fails!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping every shopper's coat and bag inside <b>one tiny locker room with a single door</b>: if that one door jams during a holiday sale, nobody can open their profile or shopping cart!",
              ) +
              rpCard(
                "what",
                "Why one single storage machine fails at scale",
                "When millions of people save profiles (<code>user:42 → Maya</code>) or shopping carts (<code>cart:9 → 2 items</code>) at once, one computer quickly runs out of space and turns into a single weak link. Press <b>Next</b> to see how we fix it!",
              ),
          },
          {
            label: "2 · Save a Key",
            html: true,
            text:
              rpPill("Simple lookup · Key → Value", "info") +
              rpFlow('PUT user:42 "Maya"', "Saved in Locker A · Fast GET lookup", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping your backpack into a <b>numbered train-station locker</b>: you do not fill out a big form — you just hand over a short locker label (the <b>key</b>, like <code>user:42</code> or <code>cart:9</code>) and store whatever is inside (the <b>value</b>, like <code>Maya</code> or <code>2 items</code>)!",
              ) +
              rpCard(
                "what",
                "What the app saves and fetches",
                "Every item has a short label (like <code>user:42</code> or <code>cart:9</code>) and a saved value (<code>Maya</code> or <code>2 items</code>). To save (<code>PUT</code>) or read (<code>GET</code>) it back, the app just asks by that label — simple, fast, and instant.",
              ),
          },
          {
            label: "3 · Copy to 3 Servers",
            html: true,
            text:
              rpPill("Built-in safety · 3 copies", "ok") +
              rpFlow("PUT user:42 once", "Copied to Locker A, Locker B & Locker C", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing your flight ticket number on <b>three separate sticky notes</b> — one in your wallet, one in your bag, and one with your travel buddy — so losing one never ruins your trip!",
              ) +
              rpCard(
                "what",
                "How the cluster protects every save",
                "Behind the scenes, the moment the app runs <code>PUT</code>, the system quietly sends copies of your key into <b>3 different lockers</b> (<code>Locker A</code>, <code>Locker B</code>, and <code>Locker C</code>). Even if one machine melts down, two fresh copies are already safe.",
              ),
          },
          {
            label: "4 · Server Dies, Still Works!",
            html: true,
            text:
              rpPill("End payoff · Always online", "warn") +
              rpFlow("Node B goes down!", 'GET user:42 → "Maya" from Locker A & C!', "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "One cashier's register losing power while <b>two neighbor registers already have your receipt on screen</b> — you tap to pay and walk out without even noticing a hiccup!",
              ) +
              rpCard(
                "what",
                "Why giants run on this pattern",
                "Even with <b>Node B down</b>, <code>GET user:42</code> returns <code>Maya</code> (and <code>GET cart:9</code> returns <code>2 items</code>) from Locker A &amp; C in milliseconds. Real systems like <b>Amazon DynamoDB</b>, <b>Apache Cassandra</b>, and <b>Riak</b> use this exact idea so apps never stop.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how a distributed key-value store keeps data fast and alive even when servers crash."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two core ideas power Dynamo: Consistent Hashing & Quorum Copies",
      scene: {
        kind: "dyn-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Consistent Hashing (Split)",
            html: true,
            text:
              rpPill("Pillar 1 · Partitioning data", "info") +
              rpFlow("hash(key) → spot on 0..360° ring", "Walk clockwise → owner storage node", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Seating <b>storage servers around a giant clock face</b>: to store a key, you hash it to a minute mark and walk clockwise to the first server you meet. If a new server joins at 3 o'clock, only the keys right before 3 o'clock move!",
              ) +
              rpCard(
                "what",
                "Why we split keys on a hash ring instead of hash(key) % N",
                "With plain modulo (<code>hash(key) % N</code>), adding 1 server changes <code>N</code> and forces almost <b>100% of keys</b> to shuffle across the network. On a <b>consistent-hashing ring</b> with <b>virtual nodes</b> (each physical server gets ~100–200 small slices around the circle), adding or removing 1 of <code>K</code> servers moves only <code>~1/K</code> of the data and prevents hot spots.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Zero central directory bottleneck: any server can hash <code>cart_u42</code> in microseconds and know the exact 3 replica nodes that own it.",
              ),
          },
          {
            label: "2 · Quorum Copies (Survive Crash)",
            html: true,
            text:
              rpPill("Pillar 2 · Leaderless replication", "warn") +
              rpFlow("N = 3 copies · W = 2 writes · R = 2 reads", "W + R = 4 > 3 → overlap guarantees fresh read!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving a message with <b>at least 2 out of 3 housemates</b> (<code>W = 2</code>), and later asking <b>any 2 of the 3</b> (<code>R = 2</code>) what the message said — by the pigeonhole principle, at least one person you ask MUST have heard the latest update!",
              ) +
              rpCard(
                "what",
                "Why Dynamo has no single leader",
                "A single leader <b>DB (Database)</b> stalls writes if the leader dies. In a <b>leaderless</b> Dynamo cluster, <b>any node</b> can coordinate a <code>put(key, val)</code> or <code>get(key)</code>. You copy each key to <b>N = 3</b> clockwise neighbors and tune <b>W</b> (write acknowledgments) and <b>R</b> (read replies) to trade off freshness vs speed under <b>HA (High Availability)</b>.",
              ) +
              rpCard(
                "why",
                "Why W + R > N is the golden rule",
                "When <code>W + R &gt; N</code> (like <code>N=3, W=2, R=2</code>), the read set and write set always intersect on at least 1 up-to-date node, so you still tolerate <b>1 dead server</b> with zero downtime.",
              ),
          },
        ],
      },
      text: ["Compare Consistent Hashing (how we split keys) and Quorum Copies (how we survive crashes) before sizing the cluster."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size traffic, 30 TB storage, quorum math, virtual nodes, and disk speed",
      scene: {
        kind: "dyn-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope & API",
            html: true,
            text:
              rpPill("Clarify first · Simple API", "info") +
              rpFlow("put(k, v, ctx) · get(k) · delete(k)", "Target: < 10 ms p99 · 99.99% HA", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on whether you are building a <b>high-speed coat-check locker</b> (fast key lookups) or a <b>full library search desk</b> (complex SQL joins) before pouring concrete!",
              ) +
              rpCard(
                "what",
                "Lock in the API (Application Programming Interface) and SLA (Service Level Agreement)",
                "<b>In scope:</b> <code>put(key, value, context)</code>, <code>get(key)</code>, and optional <b>TTL (Time To Live)</b> expiry over <b>HTTP (Hypertext Transfer Protocol)</b> or binary RPC, storing values up to ~10 <b>KB (kilobytes)</b>.<br/><b>Out of scope:</b> multi-key SQL joins or ad-hoc secondary indexes.<br/><b>Non-functional SLA (Service Level Agreement):</b> under <b>10 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, <b>HA (High Availability)</b> (always writable during failures), and horizontal scale to <b>TB (terabytes)</b>.",
              ) +
              rpCard(
                "why",
                "Why the context token matters",
                "Passing a small version <code>context</code> (vector clock) on every <code>put</code> lets the store detect concurrent edits during network splits without locking.",
              ),
          },
          {
            label: "2 · 100K QPS Traffic",
            html: true,
            text:
              rpPill("Throughput · Balanced read/write", "warn") +
              rpFlow("50K reads/s + 50K writes/s", "100K peak QPS (×3 replicas = 150K disk writes/s)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>busy toll highway with 100,000 cars every second</b>: a single lane jams instantly, so you open dozens of parallel lanes and keep every booth's work under 10 milliseconds!",
              ) +
              rpCard(
                "what",
                "Sizing peak QPS (Queries Per Second)",
                "Suppose our cluster serves an illustrative workload of <b>100,000 peak QPS (Queries Per Second)</b> — split roughly <b>50K reads/s</b> and <b>50K writes/s</b>.<br/>• Because each write copies to <b>N = 3</b> nodes, internal storage writes reach <b>150,000 writes/s</b>.<br/>• Each storage node comfortably sustains ~5K–10K writes/s, so we want <b>~20–30 storage nodes</b> for headroom and crash absorption.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "High write volume rules out a single primary <b>DB (Database)</b> — we need leaderless horizontal writes and an append-only disk engine.",
              ),
          },
          {
            label: "3 · 30 TB Storage (3×)",
            html: true,
            text:
              rpPill("Capacity · 10 TB raw → 30 TB total", "info") +
              rpFlow("10B keys × 1 KB = 10 TB raw", "× 3 replicas = 30 TB total across ring", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Storing <b>10 warehouses of boxes with 3 identical copies</b> so a fire in one building loses zero inventory — you need 30 warehouses of total shelf space!",
              ) +
              rpCard(
                "what",
                "Sizing disk and RAM (Random Access Memory)",
                "• <b>Active keys:</b> 10 billion keys × ~1 <b>KB (kilobytes)</b> average = <b>10 TB (terabytes)</b> raw.<br/>• <b>3× replication (N = 3):</b> 10 TB × 3 = <b>30 TB (terabytes)</b> total disk.<br/>• <b>Per node:</b> across 20 nodes (~2 TB SSD each), every node holds <b>~1.5 TB (terabytes)</b> plus <b>64 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> for hot memtables and Bloom filters.",
              ) +
              rpCard(
                "why",
                "Why 30 TB forces partitioning",
                "<b>30 TB (terabytes)</b> cannot live comfortably on one server — consistent hashing splits it cleanly across 20+ commodity machines.",
              ),
          },
          {
            label: "4 · Quorum Math (N/W/R)",
            html: true,
            text:
              rpPill("Tunable consistency · W + R > N", "ok") +
              rpFlow("N = 3, W = 2, R = 2 (Strong)", "N = 3, W = 1, R = 1 (Ultra-fast AP)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sliding volume dial between freshness and speed</b>: turn <code>W</code> and <code>R</code> up to 2 so reads always overlap the latest write, or turn <code>W = 1</code> for blazing-fast saves when brief staleness is okay!",
              ) +
              rpCard(
                "what",
                "Comparing the three classic quorum presets (N = 3)",
                "• <b>Balanced Strong (W = 2, R = 2):</b> <code>2 + 2 &gt; 3</code>. Guarantees reading the latest write and survives 1 dead node.<br/>• <b>Fast Writes (W = 1, R = 3):</b> writes return after 1 node (~2 <b>ms (milliseconds)</b>), but reads wait for all 3 nodes.<br/>• <b>Fast Reads (W = 3, R = 1):</b> reads hit 1 node fast, but any single dead node blocks writes.<br/>• <b>Eventual AP (W = 1, R = 1):</b> lowest latency and highest uptime, accepting occasional stale reads healed in the background.",
              ) +
              rpCard(
                "good",
                "Interview superpower",
                "Dynamo lets each <b>table or request</b> pick its own <code>W</code> and <code>R</code> instead of forcing one global setting.",
              ),
          },
          {
            label: "5 · Virtual Nodes (Ring)",
            html: true,
            text:
              rpPill("Even load · ~150 vnodes/server", "ok") +
              rpFlow("1 physical node → 150 ring tokens", "Std-dev skew drops from ~40% to < 5%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Cutting a birthday cake into <b>150 thin slices per guest</b> instead of 1 giant chunk each — even if the cuts are slightly uneven, everyone ends up with almost the exact same amount of cake!",
              ) +
              rpCard(
                "what",
                "Why raw consistent hashing still creates hot spots",
                "With only 1 point per server on a 20-node ring, random hash positions can leave one server owning 3× more keys than its neighbor. Giving each server <b>100–200 virtual nodes (vnodes)</b> spreads its ownership across the whole ring — and when a node dies, its recovery load is shared by <i>all</i> surviving nodes instead of crushing one neighbor.",
              ) +
              rpCard(
                "bad",
                "Trade-off to mention",
                "More virtual nodes mean a slightly larger ring-routing table in <b>RAM (Random Access Memory)</b> — ~150 vnodes per server is the sweet spot.",
              ),
          },
          {
            label: "6 · LSM-Tree Write Speed",
            html: true,
            text:
              rpPill("Storage engine · Sequential I/O", "ok") +
              rpFlow("Append WAL + RAM MemTable", "Flush sorted SSTables in background", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Jotting every incoming order onto the <b>bottom line of a notepad</b> (instant!) and sorting neat index cards later during quiet minutes, instead of hunting through filing cabinets while customers wait in line!",
              ) +
              rpCard(
                "what",
                "How WAL and LSM-tree (Log-Structured Merge-tree) hit < 10 ms p99",
                "Random disk seeks kill write throughput. Instead, each storage node appends every write sequentially to a disk <b>WAL (Write-Ahead Log)</b> for crash durability, inserts it into a sorted in-memory <b>MemTable</b> in <b>RAM (Random Access Memory)</b> (~1 <b>ms (milliseconds)</b>), and periodically flushes immutable sorted files called <b>SSTable (Sorted String Table)</b> segments to disk. Background compaction merges old SSTables, while <b>Bloom filters</b> let reads skip files that definitely do not contain the key.",
              ) +
              rpCard(
                "good",
                "Why Dynamo & Cassandra use LSM-trees",
                "Turns random 50K/s writes into sequential disk appends, keeping write latency flat under <b>10 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 100K QPS sizing to ring partitioning, quorums, and LSM-tree storage",
        subtitle: "How traffic, 30 TB storage, N/W/R quorums, virtual nodes, and WAL + LSM-tree lock in the architecture",
        chain: [
          "100K Peak QPS",
          "30 TB (3× Replicas)",
          "Hash Ring + Vnodes",
          "Quorum (N=3, W=2, R=2)",
          "WAL + LSM-Tree (<10 ms)",
        ],
        items: [
          {
            badge: "API & SLA",
            label: "put(k, v, ctx) & get(k) under 10 ms p99",
            detail: "Simple key-value API (Application Programming Interface) targeting 99.99% HA (High Availability) with optional TTL (Time To Live).",
            tone: "info",
          },
          {
            badge: "Scale",
            label: "100K peak QPS & 30 TB across 20+ nodes",
            detail: "50K writes/s × 3 replicas = 150K internal writes/s; 10 TB raw × 3 replicas = 30 TB (terabytes) total disk.",
            tone: "warn",
          },
          {
            badge: "Quorum",
            label: "N = 3, W = 2, R = 2 (W + R > N)",
            detail: "Tunable per-request quorum guarantees overlapping reads and writes while tolerating 1 failed node.",
            tone: "ok",
          },
          {
            badge: "Engine",
            label: "WAL + MemTable + SSTable (LSM-tree)",
            detail: "Sequential disk appends to WAL (Write-Ahead Log) and background compaction keep writes blazing fast.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 100K QPS, 30 TB storage, N/W/R quorum math, virtual nodes, and LSM-tree write speed."],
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
      show: ["clients", "lb", "coord", "nodeA", "nodeB", "nodeC", "wal", "merkle", "gossip"],
      flows: [
        { from: "clients", to: "lb", kind: "request", count: 3, speed: 0.55, label: "PUT / GET" },
        { from: "lb", to: "coord", kind: "request", count: 3, speed: 0.55 },
        { from: "coord", to: "nodeA", kind: "request", count: 2, speed: 0.52, label: "W1" },
        { from: "coord", to: "nodeB", kind: "request", count: 2, speed: 0.52, label: "W2" },
        { from: "coord", to: "nodeC", kind: "lookup", count: 1, speed: 0.42, label: "W3" },
        { from: "coord", to: "gossip", kind: "health", count: 1, speed: 0.35, label: "alive?" },
        { from: "coord", to: "wal", kind: "lookup", count: 1, speed: 0.38, label: "LSM" },
        { from: "coord", to: "merkle", kind: "health", count: 1, speed: 0.32, label: "sync" },
      ],
      captions: {
        nodeC: "N = 3 replicas · W = 2 · R = 2",
      },
      explains: "nodeB",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Dynamo Key-Value Architecture — End to End",
          html: true,
          view: {
            explains: "nodeB",
            show: ["clients", "lb", "coord", "nodeA", "nodeB", "nodeC", "wal", "merkle", "gossip"],
            flows: [
              { from: "clients", to: "lb", kind: "request", count: 3, speed: 0.55, label: "PUT / GET" },
              { from: "lb", to: "coord", kind: "request", count: 3, speed: 0.55 },
              { from: "coord", to: "nodeA", kind: "request", count: 2, speed: 0.52, label: "W1" },
              { from: "coord", to: "nodeB", kind: "request", count: 2, speed: 0.52, label: "W2" },
              { from: "coord", to: "nodeC", kind: "lookup", count: 1, speed: 0.42, label: "W3" },
              { from: "coord", to: "gossip", kind: "health", count: 1, speed: 0.35, label: "alive?" },
              { from: "coord", to: "wal", kind: "lookup", count: 1, speed: 0.38, label: "LSM" },
              { from: "coord", to: "merkle", kind: "health", count: 1, speed: 0.32, label: "sync" },
            ],
            captions: {
              nodeC: "N = 3 replicas · W = 2 · R = 2",
            },
          },
          text:
            rpPill("Live Blueprint · Leaderless Ring", "info") +
            rpFlow("Client → LB → Coordinator", "Nodes A/B/C + WAL/LSM + Gossip + Merkle", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A self-healing <b>locker warehouse with no single boss</b>: the front gate (<b>Load Balancer</b>) sends you to any clerk (<b>Coordinator</b>), who hashes your key to 3 lockers (<b>Node A, B, C</b>), writes fast via a sequential notepad (<b>WAL + LSM-Tree</b>), whispers health updates (<b>Gossip</b>), and runs nightly inventory audits (<b>Merkle Tree</b>)!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to inspect each component. For every box, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "coord",
          label: "2 · Coord",
          title: "Coordinator Node — Stateless Request Router & Quorum Waiter",
          html: true,
          view: {
            explains: "coord",
            show: ["clients", "lb", "coord", "nodeA", "nodeB", "nodeC"],
            flows: [
              { from: "clients", to: "lb", kind: "request", count: 2, speed: 0.55, label: "PUT k" },
              { from: "lb", to: "coord", kind: "request", count: 2, speed: 0.55, label: "any node" },
              { from: "coord", to: "nodeA", kind: "request", count: 2, speed: 0.52, label: "fan-out" },
              { from: "coord", to: "nodeB", kind: "request", count: 2, speed: 0.52 },
              { from: "coord", to: "nodeC", kind: "request", count: 1, speed: 0.45 },
            ],
            captions: {
              coord: "hash(key) → 3 replicas",
            },
          },
          text:
            rpPill("Leaderless Entry · Zero SPOF", "ok") +
            rpFlow("Any node acts as Coordinator", "Fans out to N = 3 · waits for W or R replies", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Any bank teller being able to look up your vault number and collect <b>2 out of 3 signatures</b> for you — you never wait in line for one special manager!",
            ) +
            rpCard(
              "what",
              "Why we added the Coordinator role",
              "There is <b>no master node</b> and therefore no <b>SPOF (Single Point of Failure)</b>. The Load Balancer hands each <code>PUT</code> or <code>GET</code> to any healthy node, which hashes the key on its local ring map, forwards to the <b>N = 3</b> preference-list nodes, waits for <b>W</b> or <b>R</b> acknowledgments, and replies to the client.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds 1 extra internal network hop (~0.5–1 <b>ms (milliseconds)</b>) when the Coordinator is not itself one of the 3 replica owners, and requires keeping every node's ring map fresh via Gossip.",
            ),
        },
        {
          id: "nodeA",
          label: "3 · Node A",
          title: "Node A — Primary Ring Owner & Local LSM-Tree Storage",
          html: true,
          view: {
            explains: "nodeA",
            show: ["coord", "nodeA", "wal"],
            flows: [
              { from: "coord", to: "nodeA", kind: "request", count: 3, speed: 0.55, label: "1st owner" },
              { from: "coord", to: "wal", kind: "lookup", count: 2, speed: 0.45, label: "WAL + MemTable" },
            ],
            captions: {
              nodeA: "1st clockwise owner",
              wal: "append-only < 2 ms",
            },
          },
          text:
            rpPill("Primary Slice · Fast Local Write", "info") +
            rpFlow("hash(cart_u42) → Node A", "Append WAL + RAM MemTable → ACK", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>first storage locker clockwise</b> from your key's hash mark on the clock face — it logs your item onto a crash-safe notepad before saying Done!",
            ) +
            rpCard(
              "what",
              "Why Node A uses WAL + LSM-tree (Log-Structured Merge-tree)",
              "Node A is the first clockwise virtual node for <code>cart_u42</code>. To sustain 50K+ cluster writes/s under <b>10 ms (milliseconds)</b>, Node A appends sequentially to its <b>WAL (Write-Ahead Log)</b>, updates its sorted <b>RAM (Random Access Memory)</b> MemTable, and flushes sorted <b>SSTable (Sorted String Table)</b> files asynchronously.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>LSM-tree (Log-Structured Merge-tree)</b> compaction uses extra background disk I/O (write amplification), and reads that miss the MemTable may check multiple SSTables unless sped up with Bloom filters.",
            ),
        },
        {
          id: "nodeB",
          label: "4 · Node B",
          title: "Node B — Second Replica That Completes Quorum (W = 2)",
          html: true,
          view: {
            explains: "nodeB",
            show: ["coord", "nodeA", "nodeB"],
            flows: [
              { from: "coord", to: "nodeA", kind: "request", count: 2, speed: 0.55, label: "ACK #1" },
              { from: "coord", to: "nodeB", kind: "response", count: 2, speed: 0.55, label: "ACK #2 (W=2)" },
            ],
            captions: {
              nodeB: "2nd distinct rack · W = 2 met",
            },
          },
          text:
            rpPill("Quorum Partner · Rack-Aware Copy", "ok") +
            rpFlow("Node A + Node B both ACK", "W = 2 satisfied → return 200 OK!", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Storing your backup spare key in a <b>different building across the street</b> — if Building A loses power, Building B still answers the door immediately!",
            ) +
            rpCard(
              "what",
              "Why Node B sits in a separate rack or availability zone",
              "Walking clockwise around the ring, Dynamo skips duplicate virtual nodes on the same physical machine and places Replica 2 on <b>Node B</b> in a different rack/zone. Once Node A and Node B both acknowledge, <b>W = 2</b> is met and the client gets a fast success response.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Cross-zone replication adds ~1–2 <b>ms (milliseconds)</b> of network latency and doubles storage cost compared to a single-copy store.",
            ),
        },
        {
          id: "nodeC",
          label: "5 · Node C",
          title: "Node C — Third Replica & Hinted Handoff Safety Net",
          html: true,
          view: {
            explains: "nodeC",
            show: ["coord", "nodeB", "nodeC", "wal"],
            flows: [
              { from: "coord", to: "nodeB", kind: "request", count: 2, speed: 0.52, label: "healthy" },
              { from: "coord", to: "nodeC", kind: "slow", count: 1, speed: 0.4, label: "async / hint" },
              { from: "wal", to: "nodeC", kind: "lookup", count: 1, speed: 0.35, label: "replay" },
            ],
            captions: {
              nodeC: "3rd copy · tolerates 1 crash",
            },
          },
          text:
            rpPill("3rd Copy · Fault Tolerance", "warn") +
            rpFlow("Node C lags or reboots", "W = 2 still succeeds · Hint queued for replay", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>third teammate who steps out for coffee</b>: the first two still finish the job on time, and a neighbor leaves a sticky note (<b>hinted handoff</b>) on their desk so they catch up the second they return!",
            ) +
            rpCard(
              "what",
              "Why N = 3 (not N = 2) is the production standard",
              "With only 2 copies and <code>W = 2</code>, a single dead server blocks all writes. Adding <b>Node C</b> (<code>N = 3</code>) means <b>1 node can crash or reboot for maintenance</b> while <code>W = 2, R = 2</code> keeps serving reads and writes with zero errors. Under <b>sloppy quorum</b>, if a target node is unreachable, a healthy stand-in holds a temporary hint until Node C recovers.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "3× replication triples raw disk usage (10 TB raw → <b>30 TB (terabytes)</b>) and requires background repair if Node C stays offline longer than the hint retention window.",
            ),
        },
        {
          id: "gossip",
          label: "6 · Gossip",
          title: "Gossip Protocol — Decentralized Membership & Failure Detection",
          html: true,
          view: {
            explains: "gossip",
            show: ["coord", "gossip", "nodeA"],
            flows: [
              { from: "coord", to: "gossip", kind: "health", count: 2, speed: 0.42, label: "heartbeat++" },
              { from: "gossip", to: "nodeA", kind: "health", count: 2, speed: 0.42, label: "peer exchange" },
            ],
            captions: {
              gossip: "every 1s · no central master",
            },
          },
          text:
            rpPill("Cluster Health · Epidemic Sync", "warn") +
            rpFlow("Every 1s: ping 2 random peers", "Dead node detected across cluster in seconds", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "<b>Office word-of-mouth</b>: every second, each worker chats with two random coworkers and compares who was last seen active — if someone stops checking in, everyone learns within a few seconds without needing a boss!",
            ) +
            rpCard(
              "what",
              "Why we added Gossip instead of a central heartbeat master",
              "Each node increments its own heartbeat counter and exchanges membership tables with random peers every second. If a node's counter stops rising past a timeout, peers mark it <b>suspected down</b> and route traffic around it — keeping membership completely decentralized.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Gossip is <b>eventually consistent</b>: during a brief network hiccup, two nodes can temporarily disagree on whether Node C is down (false positives), so Dynamo uses a suspicion window before declaring a node dead.",
            ),
        },
        {
          id: "merkle",
          label: "7 · Merkle",
          title: "Merkle Tree — Fast Background Anti-Entropy Sync",
          html: true,
          view: {
            explains: "merkle",
            show: ["coord", "merkle", "nodeC"],
            flows: [
              { from: "coord", to: "merkle", kind: "health", count: 2, speed: 0.4, label: "root hash" },
              { from: "coord", to: "nodeC", kind: "response", count: 1, speed: 0.4, label: "sync 1 diff" },
            ],
            captions: {
              merkle: "O(log N) diff · tiny bandwidth",
            },
          },
          text:
            rpPill("Permanent Repair · Anti-Entropy", "ok") +
            rpFlow("Compare 1 root hash first", "Equal = 0 bytes sent · Differ = sync exact leaf", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Comparing <b>two 1,000-page encyclopedias by checking a single summary fingerprint on the cover</b>: if the cover fingerprints match, you skip all 1,000 pages; if not, you check left half vs right half until you pinpoint the exact misprinted paragraph!",
            ) +
            rpCard(
              "what",
              "Why Merkle Trees are essential for long-term durability",
              "What if a node crashes for 2 days and hinted handoffs expire, or a cold key is never read so read-repair never triggers? Two replicas build a <b>hash tree (Merkle tree)</b> over each shared key range and compare root hashes. Only differing branches are walked, repairing silently diverged keys using tiny network bandwidth.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Rebuilding Merkle trees when key ranges split (adding or removing nodes) costs CPU and disk reads, so clusters run anti-entropy syncs on a throttled background schedule.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Dynamo request, storage, membership, and repair map",
        subtitle: "How Clients, Load Balancer, Coordinator, 3 Replicas, WAL/LSM-Tree, Gossip, and Merkle Trees work together",
        chain: [
          "Client → Load Balancer",
          "Coordinator (Hash Ring)",
          "N=3 Replicas (WAL + LSM)",
          "Gossip Health",
          "Merkle Anti-Entropy",
        ],
        items: [
          {
            badge: "Entry",
            label: "Load Balancer → Any Coordinator Node",
            detail: "Leaderless design eliminates any SPOF (Single Point of Failure); any node can coordinate reads or writes.",
            tone: "info",
          },
          {
            badge: "Replicas",
            label: "Nodes A, B, C across separate racks",
            detail: "W = 2 and R = 2 overlap to keep reads fresh while surviving 1 crashed node with zero downtime.",
            tone: "ok",
          },
          {
            badge: "Disk",
            label: "WAL (Write-Ahead Log) + LSM-tree",
            detail: "Sequential appends plus RAM (Random Access Memory) MemTable hit < 10 ms p99 even at 50K writes/s.",
            tone: "ok",
          },
          {
            badge: "Healing",
            label: "Gossip + Hinted Handoff + Merkle Tree",
            detail: "Gossip spots dead nodes in seconds; hinted handoff handles short blips; Merkle trees heal long outages.",
            tone: "warn",
          },
        ],
      },
      learned: 3,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Trace every path: ring routing, writes, disk engine, reads, handoff & healing",
      scene: {
        kind: "dyn-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Hash Ring & Vnodes",
            html: true,
            text:
              rpPill("Stage 1 · Partition routing", "info") +
              rpFlow("hash(cart_u42) → 142° on ring", "Preference list: [Node A, Node B, Node C]", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spinning a <b>compass needle to 142°</b> and picking the next <b>3 different buildings</b> clockwise so your 3 copies never sit inside the same power panel!",
              ) +
              rpCard(
                "what",
                "Building the preference list",
                "When a request arrives at the Coordinator, it hashes the key (e.g. MD5/Murmur3) onto the <code>0..2³²-1</code> ring and walks clockwise to pick the first <b>N = 3 distinct physical nodes</b> (skipping extra virtual nodes that belong to the same host or rack).",
              ) +
              rpCard(
                "good",
                "Why skipping same-host vnodes matters",
                "Guarantees all 3 copies live on independent hardware, protecting against both single-server crashes and top-of-rack switch failures.",
              ),
          },
          {
            label: "2 · Quorum Write (W=2)",
            html: true,
            text:
              rpPill("Stage 2 · Parallel write fan-out", "ok") +
              rpFlow("Coordinator → A, B, C in parallel", "2 ACKs received (W = 2) → 200 OK (< 6 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a group text to <b>3 friends</b> and moving forward the second <b>2 of them reply Got it!</b> — one slow phone never holds up your whole evening!",
              ) +
              rpCard(
                "what",
                "How a write completes without waiting for the slowest node",
                "The Coordinator attaches a new version (vector clock or timestamp) and sends <code>put(cart_u42, v2)</code> to <b>Node A, Node B, and Node C</b> simultaneously. As soon as any <b>W = 2</b> nodes persist the write and reply, the Coordinator returns success to the client while Node C finishes asynchronously.",
              ) +
              rpCard(
                "good",
                "Tail-latency win",
                "Waiting for 2 of 3 nodes cuts <b>p99 (99th percentile)</b> tail latency dramatically because a single garbage-collection pause on Node C does not slow the client.",
              ),
          },
          {
            label: "3 · WAL & LSM-Tree Disk",
            html: true,
            text:
              rpPill("Stage 3 · Inside each storage node", "info") +
              rpFlow("1. Append WAL → 2. RAM MemTable", "3. Flush SSTable → 4. Compact + Bloom", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant writing orders straight onto a <b>kitchen receipt roll</b> (WAL) and pinning them to a <b>sorted rail</b> (MemTable), then archiving neat stacks into binders (SSTables) once the rail fills up!",
              ) +
              rpCard(
                "what",
                "What happens inside Node A during a write",
                "1. <b>WAL (Write-Ahead Log):</b> append bytes sequentially to disk so a power cut loses zero acknowledged writes.<br/>2. <b>MemTable:</b> insert into a sorted tree in <b>RAM (Random Access Memory)</b>.<br/>3. <b>SSTable (Sorted String Table):</b> once MemTable reaches ~64 MB, flush it as an immutable sorted file on disk.<br/>4. <b>Compaction + Bloom filter:</b> merge old SSTables to reclaim overwritten/deleted keys (tombstones) and use Bloom filters to avoid pointless disk reads.",
              ) +
              rpCard(
                "why",
                "Why deletes use tombstones",
                "Because SSTables are immutable, <code>delete(k)</code> writes a special <b>tombstone</b> marker that compaction later purges after all replicas agree.",
              ),
          },
          {
            label: "4 · Quorum Read (R=2)",
            html: true,
            text:
              rpPill("Stage 4 · Fresh read + Read Repair", "ok") +
              rpFlow("Read Node A (v2) + Node C (v1)", "Return v2 to client · Async repair Node C!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>two wall calendars</b> where one says Tuesday (v2) and the other still says Monday (v1): you trust the newer page right away and flip the old calendar forward so it stays accurate!",
              ) +
              rpCard(
                "what",
                "How quorum reads heal stale replicas on the fly",
                "On <code>get(cart_u42)</code>, the Coordinator reads from <b>R = 2</b> nodes (or sends a digest check to the 3rd). Suppose Node A returns <code>v2</code> and Node C returns stale <code>v1</code>. Because <code>W + R &gt; N</code>, the Coordinator spots that <code>v2</code> is newer, returns <code>v2</code> to the user immediately, and fires an asynchronous <b>read repair</b> write to update Node C.",
              ) +
              rpCard(
                "good",
                "Zero extra latency for healing",
                "Read repair happens in the background after replying to the user — hot keys stay self-healed automatically.",
              ),
          },
          {
            label: "5 · Sloppy Quorum & Handoff",
            html: true,
            text:
              rpPill("Stage 5 · Always-writable resilience", "warn") +
              rpFlow("Node C down → Node D holds hint", "Node C returns → Node D replays write!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A delivery driver leaving your parcel with your <b>next-door neighbor (Node D)</b> when you are not home, with a tag saying <i>For House C</i> — the moment you return, the neighbor walks it over!",
              ) +
              rpCard(
                "what",
                "How sloppy quorum + hinted handoff keep writes alive",
                "In a <b>strict quorum</b>, if 2 of the 3 preference-list nodes go down, writes fail. Under Dynamo's <b>sloppy quorum</b>, the Coordinator walks further clockwise to the next healthy node (<b>Node D</b>), saves the write with a <b>hint header</b> (<code>target: Node C</code>), and still returns success. When Gossip announces Node C is back, Node D streams the hinted writes home and deletes its temporary copy.",
              ) +
              rpCard(
                "bad",
                "Trade-off to call out",
                "Sloppy quorum trades strict consistency for <b>HA (High Availability)</b>: until hints replay, a read on another partition might briefly miss that write.",
              ),
          },
          {
            label: "6 · Gossip & Merkle Sync",
            html: true,
            text:
              rpPill("Stage 6 · Background cluster healing", "info") +
              rpFlow("Gossip spots failures in ~3 s", "Merkle trees sync cold missing keys", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Pairing a <b>live group chat</b> (Gossip — who is online right now?) with a <b>weekly warehouse barcode audit</b> (Merkle tree — did any box go missing on shelf 4?)!",
              ) +
              rpCard(
                "what",
                "Two background loops keep the ring healthy forever",
                "• <b>Gossip membership:</b> every node exchanges heartbeat tables with random peers every second — zero central coordinator, zero <b>SPOF (Single Point of Failure)</b>.<br/>• <b>Merkle tree anti-entropy:</b> replicas periodically compare root hashes of each virtual-node key range. If two roots match, 0 data is sent; if they differ, only the exact out-of-sync keys are transferred — healing even cold keys that nobody has read in months.",
              ) +
              rpCard(
                "good",
                "Complete defense in depth",
                "Hinted handoff fixes short blips, read repair fixes hot keys, and Merkle trees fix long outages and cold keys.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Dynamo write, disk, read, failover, and anti-entropy pipeline",
        subtitle: "Every stage from hashing a key to self-healing replicas after a crash",
        chain: [
          "Hash Ring + Vnodes",
          "Quorum Write (W=2)",
          "WAL + LSM-Tree",
          "Quorum Read + Repair",
          "Hinted Handoff + Merkle",
        ],
        items: [
          {
            badge: "Write",
            label: "Parallel fan-out to 3 distinct racks",
            detail: "Coordinator waits for W = 2 ACKs; each node appends sequentially to WAL (Write-Ahead Log) + MemTable.",
            tone: "ok",
          },
          {
            badge: "Read",
            label: "R = 2 overlap + async Read Repair",
            detail: "Coordinator compares versions, returns the newest value, and silently heals any stale replica.",
            tone: "ok",
          },
          {
            badge: "Failover",
            label: "Sloppy quorum + Hinted Handoff",
            detail: "Healthy stand-in node buffers writes with a target hint and replays them when the original node recovers.",
            tone: "warn",
          },
          {
            badge: "Audit",
            label: "Gossip heartbeats + Merkle Tree sync",
            detail: "Decentralized failure detection plus O(log N) hash-tree diffing heals long outages and cold keys.",
            tone: "info",
          },
        ],
      },
      text: ["Walk through stages 1→6 to trace consistent hashing, quorum writes, WAL/LSM-trees, read repair, hinted handoff, and Merkle sync."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four senior design trade-offs every interviewer probes on Dynamo",
      scene: {
        kind: "dyn-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · CAP: AP vs CP",
            html: true,
            text:
              rpPill("Decision 1 · Network split behavior", "warn") +
              rpFlow("AP (Dynamo / Cassandra): stay writable", "CP (etcd / Spanner): block minority side", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two bank branches when the phone line snaps: an <b>AP</b> branch keeps letting customers add items to a wishlist and merges later, while a <b>CP</b> branch locks the vault until both sides reconnect so nobody double-spends!",
              ) +
              rpCard(
                "what",
                "CAP (Consistency, Availability, Partition Tolerance) in practice",
                "Network partitions (<code>P</code>) always happen in real data centers, so you must pick how a split behaves:<br/>• <b>AP (Availability + Partition Tolerance):</b> Dynamo with sloppy quorum or <code>W=1, R=1</code> keeps accepting writes on both sides — great for shopping carts and feeds, risking temporary stale reads or conflicts.<br/>• <b>CP (Consistency + Partition Tolerance):</b> Raft/Paxos stores (like etcd or Spanner) reject writes on the minority side so every read is strictly linearizable.",
              ) +
              rpCard(
                "why",
                "How Dynamo stays flexible",
                "With <code>N=3, W=2, R=2</code> and strict quorum, Dynamo leans consistent on the majority side; with sloppy quorum, it leans <b>AP</b> for maximum uptime.",
              ),
          },
          {
            label: "2/4 · LWW vs Vector Clocks",
            html: true,
            text:
              rpPill("Decision 2 · Conflict resolution", "warn") +
              rpFlow("LWW: highest clock wins (simple)", "Vector Clocks: detect siblings (zero loss)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two editors editing the same grocery list offline: <b>LWW</b> throws away the earlier paper completely, while <b>Vector Clocks</b> hand both papers to the shopper so they merge <i>milk + bread</i> without losing either item!",
              ) +
              rpCard(
                "what",
                "LWW (Last-Write-Wins) vs Vector Clocks",
                "• <b>LWW (Last-Write-Wins):</b> attach a wall-clock timestamp; highest timestamp wins. Super simple (Cassandra default), <i>but</i> server clocks drift (NTP skew), which can silently drop a valid concurrent write.<br/>• <b>Vector Clocks:</b> track a list of <code>[node, counter]</code> pairs (e.g. <code>[(A,1), (B,1)]</code>). If one vector dominates the other, overwrite automatically; if neither dominates, return both <b>siblings</b> to the client to merge (Amazon's shopping cart unions both carts!).",
              ) +
              rpCard(
                "bad",
                "Vector clock catch",
                "Vector lists grow if many nodes touch a key, so Dynamo caps vector length and prunes the oldest entries.",
              ),
          },
          {
            label: "3/4 · LSM-Tree vs B-Tree",
            html: true,
            text:
              rpPill("Decision 3 · Storage engine choice", "ok") +
              rpFlow("LSM-Tree: blazing sequential writes", "B-Tree: predictable fast point reads", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tossing new receipts onto a <b>fast chronological stack</b> (<b>LSM-tree</b>) versus opening a <b>heavy alphabetical binder</b> to slip every single page into its exact slot right away (<b>B-Tree</b>)!",
              ) +
              rpCard(
                "what",
                "Why Dynamo-style stores favor LSM-tree (Log-Structured Merge-tree)",
                "• <b>LSM-tree (Log-Structured Merge-tree):</b> sequential <b>WAL (Write-Ahead Log)</b> + <b>RAM (Random Access Memory)</b> MemTable + immutable <b>SSTable (Sorted String Table)</b> flushes. Unbeatable for write-heavy workloads (50K+ writes/s), with Bloom filters keeping point reads fast.<br/>• <b>B-Tree:</b> updates 4–16 KB pages in place. Faster predictable reads (1 tree lookup), but random writes cause page splits and lower write throughput.",
              ) +
              rpCard(
                "why",
                "When to mention compaction tuning",
                "Size-tiered compaction optimizes write-heavy logs; leveled compaction (RocksDB) cuts space amplification and read tail latency.",
              ),
          },
          {
            label: "4/4 · Read Repair vs Merkle",
            html: true,
            text:
              rpPill("Decision 4 · Keeping replicas in sync", "info") +
              rpFlow("Read Repair: heals hot keys on read", "Merkle Tree: heals cold keys in background", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Fixing a typo on a <b>popular front-page sign the moment a visitor spots it</b> (Read Repair), while also running a <b>monthly audit of dusty back-room files</b> nobody opens (Merkle Tree)!",
              ) +
              rpCard(
                "what",
                "Why production clusters run BOTH together",
                "• <b>Read Repair (Active):</b> piggybacks on normal <code>get()</code> requests — zero extra schedule, heals hot keys within milliseconds, <i>but</i> never touches keys that are rarely read.<br/>• <b>Merkle Tree Anti-Entropy (Passive):</b> compares hash trees across key ranges in the background — heals cold keys and long-offline nodes using minimal network traffic, <i>but</i> runs periodically rather than instantly.",
              ) +
              rpCard(
                "good",
                "Together they close every gap",
                "Hot keys heal immediately via read repair; cold keys heal reliably via Merkle trees; short outages heal via hinted handoff.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four core Dynamo trade-offs: CAP, conflicts, storage engine, and repair",
        subtitle: "How to weigh AP vs CP, LWW vs Vector Clocks, LSM-tree vs B-Tree, and Read Repair vs Merkle Trees",
        chain: [
          "CAP: AP vs CP",
          "LWW vs Vector Clocks",
          "LSM-Tree vs B-Tree",
          "Read Repair + Merkle",
        ],
        items: [
          {
            badge: "CAP",
            label: "Tune W, R, and sloppy quorum per use case",
            detail: "AP keeps carts writable during splits; CP blocks minority partitions to protect strict balances.",
            tone: "warn",
          },
          {
            badge: "Conflicts",
            label: "Vector Clocks preserve concurrent edits",
            detail: "LWW (Last-Write-Wins) is simple but can drop updates under clock skew; Vector Clocks let clients merge siblings.",
            tone: "ok",
          },
          {
            badge: "Storage",
            label: "LSM-tree (Log-Structured Merge-tree) for write scale",
            detail: "Sequential WAL + MemTable + SSTable + Bloom filters outperform B-Trees on write-heavy key-value workloads.",
            tone: "info",
          },
          {
            badge: "Repair",
            label: "Read Repair (hot) + Merkle Tree (cold)",
            detail: "Combining active read repair with background Merkle anti-entropy keeps 100% of replicas converged.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to master CAP, LWW vs Vector Clocks, LSM-tree vs B-Tree, and Read Repair vs Merkle Trees."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right Dynamo configuration for four real-world workloads",
      scene: {
        kind: "dyn-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Shopping Cart (AP)",
            html: true,
            text:
              rpPill("Best fit · Classic Amazon Dynamo", "ok") +
              rpFlow("N=3, W=1/2, R=2 + Sloppy Quorum", "Vector Clocks merge concurrent cart edits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A supermarket that <b>never locks the shopping cart bay</b> — if two family members add items from different phones during a Wi-Fi blip, both items show up in the cart instead of throwing an error!",
              ) +
              rpCard(
                "what",
                "Why AP + Vector Clocks wins for Shopping Carts",
                "Every failed <b>Add to Cart</b> click directly loses revenue, so <b>HA (High Availability)</b> beats strict locking. Use <b>N = 3</b>, sloppy quorum with hinted handoff, and <b>Vector Clocks</b> so concurrent updates merge cleanly by unioning both carts.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "At final <b>Checkout / Payment</b>, hand off to a strongly consistent <b>CP</b> transactional database so inventory is never oversold.",
              ),
          },
          {
            label: "Bank Balance (CP)",
            html: true,
            text:
              rpPill("Strict fit · Do NOT use AP here!", "bad") +
              rpFlow("Leaderless AP risks double-spend", "Pick CP Raft/Paxos DB (Spanner / CockroachDB)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>ATM cash dispenser</b>: if the network to headquarters breaks, you would rather see <i>Temporarily unavailable</i> than let someone withdraw the same $500 twice!",
              ) +
              rpCard(
                "what",
                "Why Bank Balances need CP (Consistency + Partition Tolerance)",
                "Even with <code>W = 2, R = 2</code>, Dynamo's leaderless sloppy quorum cannot guarantee cross-key atomic transfers or prevent split-brain overdrafts. Use a <b>CP</b> consensus store (Raft/Paxos) with strict serializable transactions.",
              ) +
              rpCard(
                "good",
                "Senior interview signal",
                "Knowing when <b>NOT</b> to use Dynamo earns huge trust — always match the consistency model to the business risk.",
              ),
          },
          {
            label: "Session & Cache Store",
            html: true,
            text:
              rpPill("Speed fit · Sub-5 ms reads", "info") +
              rpFlow("N=3, W=1, R=1 + TTL (Time To Live)", "LWW (Last-Write-Wins) + RAM-first reads", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>concert wristband that expires at midnight</b>: checking it at the door must take half a second, and if a guest refreshes their pass, the newest timestamp simply wins!",
              ) +
              rpCard(
                "what",
                "Why W=1, R=1 + TTL fits user sessions",
                "Login sessions, feature flags, and user preferences need ultra-low latency (< 5 <b>ms (milliseconds)</b>) and automatic expiry via <b>TTL (Time To Live)</b>. Using <code>W = 1, R = 1</code> with <b>LWW (Last-Write-Wins)</b> and heavy <b>RAM (Random Access Memory)</b> caching delivers massive QPS cheaply.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "For security-critical revocation (like instant password-reset logout), bump reads/writes to <code>W = 2, R = 2</code> so revoked tokens are rejected immediately.",
              ),
          },
          {
            label: "High-Write Telemetry",
            html: true,
            text:
              rpPill("Throughput fit · 500K+ writes/s", "warn") +
              rpFlow("N=3, W=1 + LSM-tree + TTL", "Size-tiered compaction · Time-bucket keys", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>flight black-box recorder</b> streaming thousands of sensor readings every second onto fast sequential tape and automatically recycling tapes older than 30 days!",
              ) +
              rpCard(
                "what",
                "Why LSM-tree + W=1 dominates IoT & metrics ingestion",
                "Sensor pings and clickstreams are 95% writes and rarely edited in place. Pairing <code>W = 1</code>, <b>WAL (Write-Ahead Log)</b> + <b>LSM-tree (Log-Structured Merge-tree)</b> sequential writes, and time-bucketed keys with <b>TTL (Time To Live)</b> sustains hundreds of thousands of writes/s with minimal hardware.",
              ) +
              rpCard(
                "bad",
                "Watch out for hot partitions",
                "Never use raw timestamp alone as the partition key — combine <code>device_id + hour_bucket</code> so writes spread evenly across the consistent-hashing ring.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see which quorum, conflict strategy, and storage tuning wins — and when to pick a CP database instead."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Nail the Dynamo interview: 30-second pitch & 4 senior follow-ups",
      scene: {
        kind: "dyn-interview",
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
              rpFlow("Hash Ring + Vnodes → Quorum (N/W/R)", "WAL/LSM Disk + Handoff + Gossip + Merkle", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Explaining a <b>self-healing locker network</b> in three clear beats: how we <b>split</b> keys evenly, how we <b>copy</b> them without a single boss, and how we <b>heal</b> automatically when servers crash!",
              ) +
              rpCard(
                "what",
                "Say this 30-second pitch smoothly",
                "<i>“To build a Dynamo-style Key-Value Store, I make it leaderless so there is no single point of failure. I partition keys across storage nodes using <b>consistent hashing with virtual nodes</b> for even load. Each key is replicated to <b>N = 3</b> distinct racks, with tunable <b>W</b> and <b>R</b> quorums (default <code>W = 2, R = 2</code> so <code>W + R &gt; N</code>). Every node writes sequentially to a <b>WAL (Write-Ahead Log)</b> and <b>LSM-tree (Log-Structured Merge-tree)</b> for sub-10 ms writes, while <b>Gossip</b>, <b>hinted handoff</b>, <b>read repair</b>, and <b>Merkle trees</b> keep replicas healed automatically.”</i>",
              ) +
              rpCard(
                "good",
                "Practice the 4 follow-ups next",
                "Click <b>Q1 → Q4</b> below to rehearse the exact stress-test questions interviewers ask right after you draw the ring.",
              ),
          },
          {
            label: "Q1 · Node Crashes",
            html: true,
            text:
              rpPill("Follow-up 1 · Fault tolerance", "warn") +
              rpFlow("Node C dies mid-write", "W = 2 still succeeds · Hinted Handoff + Merkle", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>three-person relay team</b> where one runner trips: the other two still finish the handoff on time, and a reserve runner holds the missed baton until they recover!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Because we replicate to <b>N = 3</b> racks with <code>W = 2, R = 2</code>, losing one node causes zero downtime — the other two replicas still satisfy both read and write quorums. <b>Gossip</b> detects the dead node in seconds. Under sloppy quorum, the next healthy node on the ring stores a <b>hinted handoff</b> and replays it once the node returns. If the outage is permanent, <b>Merkle tree</b> anti-entropy streams missing ranges to a replacement node.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Verifies you distinguish <b>temporary blips</b> (hinted handoff) from <b>permanent disk loss</b> (Merkle tree re-replication).",
              ),
          },
          {
            label: "Q2 · Stale Read",
            html: true,
            text:
              rpPill("Follow-up 2 · Consistency & repair", "info") +
              rpFlow("Node C holds v1 · Node A holds v2", "R = 2 spots v2 → returns v2 + Read Repair!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>two clerks for the latest price</b>: one has the updated sticker and one has yesterday's, so you pay the updated price and hand the second clerk a fresh sticker on the way out!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“With <code>N = 3, W = 2, R = 2</code>, <code>W + R &gt; N</code> guarantees our read set overlaps at least one node holding the newest write. The Coordinator compares versions (timestamps or vector clocks), immediately returns the newest value to the client, and triggers asynchronous <b>read repair</b> to update the lagging replica. If a client chose <code>W = 1, R = 1</code> for speed, they explicitly accept brief eventual consistency healed by read repair and Merkle trees.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Claiming <code>W + R &gt; N</code> gives full linearizability — in leaderless Dynamo, sloppy quorum or concurrent writes can still create edge cases, so call it strong-quorum freshness rather than strict Raft linearizability.",
              ),
          },
          {
            label: "Q3 · Split Conflict",
            html: true,
            text:
              rpPill("Follow-up 3 · Concurrent writes", "bad") +
              rpFlow("Network splits → two writes to cart_u42", "Vector Clocks detect siblings → client merges", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two people editing the same shopping list on an airplane without Wi-Fi: instead of silently deleting one person's items, you <b>combine both lists</b> when the plane lands!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“During a network partition, two users can write to the same key on opposite sides. If we use <b>LWW (Last-Write-Wins)</b>, the highest wall-clock timestamp wins — simple, but clock skew can silently lose data. For critical user state like shopping carts, I use <b>Vector Clocks</b>: each write increments its coordinator's counter, so when neither version dominates the other, the store keeps both <b>siblings</b> and returns them on the next read for application-level merge.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning that vector clocks detect <b>causality</b> (not just wall-clock time) and require bounding vector size shows deep distributed-systems mastery.",
              ),
          },
          {
            label: "Q4 · Add Node",
            html: true,
            text:
              rpPill("Follow-up 4 · Zero-downtime scaling", "ok") +
              rpFlow("Add Node E with 150 virtual nodes", "Only ~1/K keys stream · Gossip updates ring", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>new checkout lane</b> where every neighboring lane hands over just a few shoppers — nobody closes the store and no single lane does all the moving!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When we add a new server to a 20-node cluster, it joins via <b>Gossip</b> and claims ~150 <b>virtual nodes</b> spread around the consistent-hashing ring. Because of consistent hashing, only roughly <code>1/21</code> (~5%) of keys need to move, and because of virtual nodes, that transfer streams in parallel from all 20 existing nodes instead of overloading one neighbor. We throttle streaming bandwidth and switch ownership cleanly once caught up.”</i>",
              ) +
              rpCard(
                "good",
                "Why this closes the interview strong",
                "Ties virtual nodes, Gossip membership, and throttled background streaming together into a clean zero-downtime operations story.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Dynamo pitch and all 4 senior interview follow-ups on node crashes, stale reads, split conflicts, and adding nodes."],
      learned: 5,
    }),
  ],
};
