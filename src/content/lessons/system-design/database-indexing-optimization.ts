import type { DatabaseLesson, DatabaseTable } from "@/components/database/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Database indexing, query optimization and connection pooling.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1. 3 Pillars (3 core concepts) · 2. Indexing (5 steps + flowOverview) · 3. EXPLAIN & N+1 (4 steps)
 *   4. Sort & Page (4 steps + PrepDB + flowOverview) · 5. Conn Pooling (4 steps) · 6. Interview (Full flow + Q1..Q4).
 * All numbers and timings are illustrative. Postgres is the reference engine; MySQL InnoDB is similar.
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

function inventoryView(name: string, available: number): DatabaseTable {
  return { name, columns: ["sku", "available"], rows: [{ id: "lamp", cells: ["desk-lamp", available] }] };
}

export const ORDER_PAGE_SIM: DatabaseLesson = {
  kind: "database",
  title: "Follow a database operation",
  page: {
    appTitle: "Dispatch queue",
    table: "orders",
    labelColumn: "destination",
    sortColumn: "boxes",
    pageSize: 3,
    rows: [
      { id: 41, label: "Pune", value: 4 },
      { id: 42, label: "Delhi", value: 9 },
      { id: 43, label: "Surat", value: 2 },
      { id: 44, label: "Kochi", value: 9 },
      { id: 45, label: "Indore", value: 6 },
      { id: 46, label: "Jaipur", value: 1 },
    ],
  },
  scenarios: [
    {
      title: "Roll back a stock reservation",
      frames: [
        {
          label: "Open transaction",
          sql: "BEGIN;",
          note: "One lamp is available. Compare the writer’s view with a separate READ COMMITTED reader.",
          tables: [inventoryView("Writer session", 1), inventoryView("Other reader", 1)],
        },
        {
          label: "Reserve stock",
          sql: "UPDATE inventory SET available = 0 WHERE sku = 'desk-lamp';",
          note: "The writer sees its own change. An ordinary SELECT in the other session still sees the committed count.",
          tables: [{ ...inventoryView("Writer session", 0), highlighted: ["lamp"] }, inventoryView("Other reader", 1)],
        },
        {
          label: "Roll back",
          sql: "ROLLBACK;",
          note: "Payment failed. Undoing the reservation restores the writer’s count to one. The other session never saw the uncommitted value.",
          tables: [inventoryView("Writer session", 1), inventoryView("Other reader", 1)],
        },
      ],
    },
  ],
};

/** Index lab: table of 1,000,000 rows with columns a, b, c. Counts are illustrative. */
export const TABLE_ROWS = 1_000_000;
export const INDEX_LAB_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Index lab: 1,000,000 rows, columns a, b, c (illustrative counts)",
  vars: [
    { id: "idx", label: "Index", text: true },
    { id: "q", label: "Query shape", text: true },
    { id: "exam", label: "Entries / rows examined" },
    { id: "heap", label: "Heap fetches" },
    { id: "verdict", label: "Verdict", text: true },
  ],
  pace: 4,
  frames: [
    {
      vars: { idx: "none", q: "WHERE a = 5", exam: "1,000,000", heap: "n/a", verdict: "Full scan reads the whole table" },
      hot: "exam",
      note: "No index: every row is read to find the <b>1,000</b> where a = 5.",
      tone: "bad",
    },
    {
      vars: { idx: "(a)", q: "WHERE a = 5", exam: "1,000", heap: "1,000", verdict: "Index finds a = 5, then fetches rows" },
      hot: "exam",
      note: "One index on <b>a</b>: 1,000 entries match, each needs a <b>heap fetch</b> (a visit to the table row).",
      tone: "good",
    },
    {
      vars: { idx: "(a, b)", q: "WHERE a = 5 AND b = 7", exam: "5", heap: "5", verdict: "Both columns narrow the search" },
      hot: "exam",
      note: "Index <b>(a, b)</b> with equality on both: only <b>5</b> entries examined.",
      tone: "good",
    },
    {
      vars: { idx: "(a, b)", q: "WHERE a = 5", exam: "1,000", heap: "1,000", verdict: "Leftmost prefix: a alone is served" },
      hot: "idx",
      note: "A query on just <b>a</b> still uses (a, b): the leftmost column is a valid prefix.",
      tone: "good",
    },
    {
      vars: {
        idx: "(a, b)",
        q: "WHERE b = 7",
        exam: "1,000,000",
        heap: "5,000",
        verdict: "No a: cannot seek, scans most of the index",
      },
      hot: "exam",
      note: "<b>b alone</b> skips the leading column. Near-full scan. (Postgres 18 and MySQL can skip scan in narrow cases.)",
      tone: "bad",
    },
    {
      vars: { idx: "(b, a)", q: "WHERE b = 7", exam: "5,000", heap: "5,000", verdict: "Now b is the leftmost column" },
      hot: "exam",
      note: "Reorder to <b>(b, a)</b> and b alone works. Column order decides which queries it serves.",
      tone: "good",
    },
    {
      vars: {
        idx: "(a, b)",
        q: "WHERE a = 5 AND b BETWEEN 10 AND 19",
        exam: "50",
        heap: "50",
        verdict: "Equality first, range last: narrow",
      },
      hot: "exam",
      note: "Equality on <b>a</b>, then a range on <b>b</b>: only the 50 matching entries are walked.",
      tone: "good",
    },
    {
      vars: {
        idx: "(b, a)",
        q: "WHERE a = 5 AND b BETWEEN 10 AND 19",
        exam: "50,000",
        heap: "50",
        verdict: "Range first: scans b range, checks a inside",
      },
      hot: "exam",
      note: "Range column <b>first</b>: the whole b range (50,000 entries) is walked. a is only checked inside it.",
      tone: "warn",
    },
    {
      vars: {
        idx: "(a, b) INCLUDE (c)",
        q: "SELECT a, b, c WHERE a = 5 AND b = 7",
        exam: "5",
        heap: "0",
        verdict: "Covering: answered from the index alone",
      },
      hot: "heap",
      note: "<b>Covering</b>: c is stored in the index (INCLUDE), so zero heap fetches. Only a and b would also work. Recently changed rows still need a visit (visibility map).",
      tone: "good",
    },
  ],
};

/** Plan reading: snippets are simplified Postgres EXPLAIN lines. Costs are arbitrary units. */
export const EXPLAIN_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Reading EXPLAIN (simplified Postgres output, illustrative)",
  vars: [
    { id: "plan", label: "Plan line", text: true },
    { id: "node", label: "Node", text: true },
    { id: "meaning", label: "What it says", text: true },
    { id: "fix", label: "Fix", text: true },
  ],
  pace: 5,
  frames: [
    {
      vars: {
        plan: "Seq Scan on orders (cost=0.00..18334.00 rows=5) Filter: customer_id = 42",
        node: "Seq Scan",
        meaning: "Reads every row, then filters",
        fix: "Index on customer_id",
      },
      hot: "node",
      note: "<b>Filter</b> on a Seq Scan means rows are read and thrown away. Cost is in arbitrary units, not ms.",
      tone: "bad",
    },
    {
      vars: {
        plan: "Index Scan using orders_cust_idx (cost=0.43..8.45 rows=5) Index Cond: customer_id = 42",
        node: "Index Scan",
        meaning: "Seeks in the tree, fetches rows",
        fix: "None needed",
      },
      hot: "node",
      note: "<b>Index Cond</b> means the tree did the narrowing. Cost fell from 18334 to 8.45.",
      tone: "good",
    },
    {
      vars: {
        plan: "Index Only Scan using orders_cust_total_idx Heap Fetches: 0",
        node: "Index Only Scan",
        meaning: "Answered from the index alone",
        fix: "None; keep vacuum healthy",
      },
      hot: "node",
      note: "Only indexed columns were selected, so no table visit. EXPLAIN ANALYZE reports Heap Fetches; it rises if rows changed recently.",
      tone: "good",
    },
    {
      vars: {
        plan: "Bitmap Heap Scan on orders Recheck Cond: status = 'late' (rows=4000)",
        node: "Bitmap Scan",
        meaning: "Many matches: collect, then read pages in order",
        fix: "Fine at mid selectivity",
      },
      hot: "node",
      note: "<b>Bitmap</b> sits between index scan and seq scan: too many matches to hop around one by one.",
    },
    {
      vars: {
        plan: "Seq Scan on countries (cost=0.00..4.50 rows=200)",
        node: "Seq Scan (correct)",
        meaning: "Tiny table: one page read",
        fix: "None: not a bug",
      },
      hot: "node",
      note: "An index exists, yet the planner picks a Seq Scan. On a tiny table reading it all is cheaper.",
      tone: "good",
    },
    {
      vars: {
        plan: "Seq Scan on users Filter: is_active (rows=900000 of 1000000)",
        node: "Seq Scan (correct)",
        meaning: "90% match: index would not help",
        fix: "None: low selectivity",
      },
      hot: "node",
      note: "A filter that keeps 90% of rows gains nothing from an index. The planner is right.",
      tone: "good",
    },
    {
      vars: {
        plan: "Index Scan ... (rows=5) (actual rows=4800 loops=1)",
        node: "Estimate vs actual",
        meaning: "Planner guessed 5, got 4,800",
        fix: "ANALYZE orders (the stats command)",
      },
      hot: "meaning",
      note: "<b>EXPLAIN ANALYZE</b> adds actual rows and loops (actual rows are per loop: multiply by loops). Big gaps often mean stale statistics: refresh with ANALYZE.",
      tone: "warn",
    },
    {
      vars: {
        plan: "BEGIN; EXPLAIN ANALYZE UPDATE orders SET ...; ROLLBACK;",
        node: "EXPLAIN ANALYZE",
        meaning: "Runs the query for real",
        fix: "Wrap writes in BEGIN / ROLLBACK",
      },
      hot: "meaning",
      note: "Plain EXPLAIN only estimates. <b>ANALYZE executes</b> the statement, so a write really happens. MySQL EXPLAIN is similar.",
      tone: "warn",
    },
  ],
};

export const PAGING_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "N+1 and pagination (illustrative counts)",
  vars: [
    { id: "queries", label: "Queries sent" },
    { id: "rows", label: "Rows read" },
    { id: "approach", label: "Approach", text: true },
  ],
  pace: 4,
  frames: [
    {
      vars: { queries: "1", rows: "50", approach: "N+1: list 50 orders" },
      hot: "queries",
      note: "<b>1 query</b> lists 50 orders. So far fine.",
    },
    {
      vars: { queries: "2", rows: "50", approach: "N+1: items for order 1" },
      hot: "queries",
      note: "The loop asks for the items of order 1: <b>query 2</b>.",
      tone: "warn",
    },
    {
      vars: { queries: "3", rows: "50", approach: "N+1: items for order 2" },
      hot: "queries",
      note: "Order 2: <b>query 3</b>. One round trip per row.",
      tone: "warn",
    },
    {
      vars: { queries: "51", rows: "50", approach: "N+1: items for order 50" },
      hot: "queries",
      note: "Order 50: <b>51 queries</b> (1 + 50) for one page. Any loop that queries per row does this, not only an ORM.",
      tone: "bad",
    },
    {
      vars: { queries: "2", rows: "50", approach: "Batched: IN list or join" },
      hot: "queries",
      note: "Batch it: <b>1 query</b> for orders, then <b>1</b> with <code>WHERE order_id IN (…50 ids)</code>. Total 2. GraphQL DataLoader does this: see api-communication-fundamentals.",
      tone: "good",
    },
    {
      vars: { queries: "1", rows: "200,000", approach: "OFFSET 199,980 LIMIT 20 (page 10,000)" },
      hot: "rows",
      note: "<b>OFFSET</b> reads and discards 199,980 rows to return 20. Cost grows with the page number.",
      tone: "bad",
    },
    {
      vars: { queries: "1", rows: "20", approach: "Keyset: WHERE id < last_id ORDER BY id DESC LIMIT 20" },
      hot: "rows",
      note: "<b>Keyset</b> seeks straight to the last id through the index and reads just <b>20</b>, on any page.",
      tone: "good",
    },
    {
      vars: { queries: "1", rows: "20", approach: "Keyset limits" },
      hot: "approach",
      note: "Trade-offs: <b>no jump to page N</b>, and the sort key must be unique and stable (id, or created_at plus id).",
      tone: "warn",
    },
  ],
};

/** Pool sim. Each pod serves 500 req/s (illustrative); each query holds a connection for `query ms`. DB max_connections 100. */
export const POOL_DEMAND = { reqPerSecPerPod: 500, queryMs: 20, slowMs: 200, dbMax: 100 };
export const POOL_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Pool sizing: pods x pool vs max_connections 100 (illustrative)",
  nodes: [
    { id: "app", label: "App pods", color: "client" },
    { id: "pool", label: "Pool", sub: "reused connections", color: "lb" },
    { id: "db", label: "Postgres", sub: "max_connections 100", color: "db" },
  ],
  paths: [
    { id: "ok", label: "Served at once", weight: 100, hops: ["app", "pool", "db"], ms: 20, tone: "good" },
    { id: "wait", label: "Waited for a free connection", weight: 0, hops: ["app", "pool", "db"], ms: 40, tone: "warn" },
    { id: "err", label: "Refused: too many connections", weight: 0, hops: ["app", "pool", "db"], ms: 5, tone: "bad" },
  ],
  counters: [
    { label: "Average latency (ms)", value: "avg", warnAbove: 60 },
    { label: "Waiting for a connection (%)", value: { path: "wait", as: "pct" }, warnAbove: 5 },
    { label: "Errors (%)", value: { path: "err", as: "pct" }, warnAbove: 1 },
  ],
  switches: [
    {
      id: "tiny",
      label: "Pool 5 per pod, 3 pods",
      help: "15 of 100 connections. A pod needs 500 x 0.02 = 10 at once.",
      weights: { ok: 50, wait: 50, err: 0 },
      ms: { ok: 20, wait: 40, err: 5 },
      note: "15 of 100 connections used, but each pod needs 10 and has 5. Requests queue.",
    },
    {
      id: "huge",
      label: "Pool 200 per pod, 3 pods",
      help: "600 wanted vs 100 allowed.",
      weights: { ok: 17, wait: 0, err: 83 },
      ms: { ok: 20, wait: 40, err: 5 },
      note: "Fixed-size pools hold all 200 per pod: 600 connections wanted, 100 allowed. Bigger is not faster: the database refuses most.",
    },
    {
      id: "scale",
      label: "Autoscale to 50 pods, pool 20",
      help: "1,000 wanted vs 100 allowed.",
      weights: { ok: 10, wait: 0, err: 90 },
      ms: { ok: 20, wait: 40, err: 5 },
      note: "50 x 20 = 1,000 vs 100 max. Every instance multiplies connections.",
    },
    {
      id: "pooler",
      label: "50 pods through PgBouncer (busy)",
      help: "About 40 server connections: 40 / 0.02 s = 2,000 req/s.",
      weights: { ok: 8, wait: 92, err: 0 },
      ms: { ok: 20, wait: 500, err: 5 },
      note: "PgBouncer ends the refusals: pods hold cheap client connections, only about 40 reach Postgres. It adds no capacity, so busy pods queue.",
    },
    {
      id: "slow",
      label: "Query 10x slower, pool 20, 3 pods",
      help: "Needs 500 x 0.2 = 100 per pod.",
      weights: { ok: 20, wait: 80, err: 0 },
      ms: { ok: 200, wait: 1000, err: 5 },
      note: "60 of 100 used, but each pod needs 100 at once and has 20. Waits pile up.",
    },
    {
      id: "slowbig",
      label: "Slow query, pool 33, 3 pods",
      help: "99 of 100 connections.",
      weights: { ok: 33, wait: 67, err: 0 },
      ms: { ok: 200, wait: 600, err: 5 },
      note: "99 of 100 used, still waiting. A bigger pool does not fix a slow query: fix the query.",
    },
  ],
  rate: 2,
  scale: "1 dot stands for many requests",
};

export const databaseIndexingLesson: Lesson = {
  slug: "database-indexing-optimization",
  title: "Database Indexing, Query Optimization & Connection Pooling",
  subtitle: "Make the database read less, ask it fewer times, and not run out of connections",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [
    { id: "q", label: "Query", sub: "WHERE id = 42", shape: "laptop", color: "client", u: 0, v: 2 },
    { id: "tbl", label: "Table", sub: "1,000,000 rows", shape: "cyl", color: "db", u: 8, v: 10 },
    { id: "idx", label: "B-tree index", sub: "sorted keys", shape: "hex", color: "cache", u: 8, v: 2 },
    { id: "leaf", label: "Sorted leaves", sub: "linked in order", shape: "cyl", color: "cache", u: 16, v: 2 },
  ],
  links: [
    { a: "q", b: "tbl", via: [[0, 10]] },
    { a: "q", b: "idx" },
    { a: "idx", b: "tbl" },
    { a: "idx", b: "leaf" },
  ],
  metricsSpec: [
    { id: "rows", label: "Rows read", icon: "gauge" },
    { id: "trips", label: "Round trips", icon: "activity" },
    { id: "conns", label: "Connections", icon: "server" },
  ],
  learn: [
    "Tell the 3 pillars apart: Database Indexing (read less), Query Optimization (ask smarter & fewer times), and Connection Pooling (share DB lanes safely)",
    "Design B-tree, composite (equality-first, range-last), and covering (INCLUDE) indexes—knowing their write tax and CREATE INDEX CONCURRENTLY",
    "Optimize queries by batching N+1 loops, catching WHERE LOWER(email) traps, and reading EXPLAIN vs EXPLAIN ANALYZE safely",
    "Replace slow deep OFFSET paging with constant-time Keyset (cursor) pagination and explain its UX trade-off",
    "Size a connection pool (pods × pool ≤ max_connections) and know when PgBouncer transaction pooling helps—and its caveats",
    "Deliver a clear 30-second interview answer tying Database Indexing, Query Optimization, and Connection Pooling together",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "3 pillars that keep a database fast under load",
      text: [
        "When an orders page suddenly crawls, the fix almost always belongs to one of three core pillars: Database Indexing (read fewer rows), Query Optimization (send smarter, fewer queries), or Connection Pooling (share open DB lanes safely).",
        "Tap each pillar on the left to see what breaks without it, how it works, and where we dive in next.",
      ],
      learned: 0,
      scene: {
        kind: "indexing-causes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 core pillars",
        moments: [
          {
            label: "1 · Database Indexing",
            html: true,
            text: [
              rpPill("Pillar 1 · Read fewer rows", "info"),
              rpFlow("1,000,000 rows read", "3 B-tree page reads (~4 ms)", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Using the <b>alphabetical index at the back of a 1,000-page textbook</b> instead of flipping through every single page to find one topic.",
              ),
              rpCard(
                "what",
                "What Database Indexing solves",
                "Without an index on <code>customer_id</code>, Postgres runs a <b>full table scan</b> (<code>Seq Scan</code>) and reads all 1,000,000 rows on disk just to return 48. A <b>B-tree index</b> jumps straight to those rows in ~3 page reads (tiny disk blocks).",
              ),
              rpCard(
                "good",
                "What you’ll master in Step 2",
                "B-tree 3-hop lookups, multi-column <b>leftmost prefix</b> ordering, <b>covering indexes</b> (<code>INCLUDE</code>), write cost, and zero-downtime <code>CREATE INDEX CONCURRENTLY</code>.",
              ),
            ].join(""),
          },
          {
            label: "2 · Query Optimization",
            html: true,
            text: [
              rpPill("Pillar 2 · Ask smarter & fewer times", "warn"),
              rpFlow("51 N+1 trips + deep OFFSET", "2 batched trips + Keyset cursor", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Taking <b>one shopping cart</b> instead of 50 separate store trips—and putting a <b>bookmark</b> in your book instead of re-counting 10,000 pages every time you turn a page.",
              ),
              rpCard(
                "what",
                "What Query Optimization solves",
                "Even well-indexed tables crawl if your app fires <b>N+1 query loops</b> (51 round trips for one screen), wraps indexed columns in functions like <code>WHERE LOWER(email)</code>, or uses deep <code>OFFSET</code> that reads and discards 200,000 rows.",
              ),
              rpCard(
                "good",
                "What you’ll master in Steps 3 & 4",
                "Batching N+1 with <code>IN (…)</code> or <code>JOIN</code>, reading <code>EXPLAIN ANALYZE</code> safely, knowing when a <code>Seq Scan</code> is right, and switching deep <code>OFFSET</code> to <b>Keyset pagination</b>.",
              ),
            ].join(""),
          },
          {
            label: "3 · Connection Pooling",
            html: true,
            text: [
              rpPill("Pillar 3 · Share open DB lanes safely", "ok"),
              rpFlow("50 pods × 20 = 1,000 conns", "PgBouncer → 40 shared DB lanes", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant <b>host stand</b> seating 400 waiting guests across 40 open tables the instant a table finishes—instead of letting 1,000 people storm the kitchen at once.",
              ),
              rpCard(
                "what",
                "What Connection Pooling solves",
                "Every app pod (running app server instance) opens its own database connections. When autoscaling spins up 50 pods, <code>50 × 20 = 1,000</code> smashes into Postgres’s default <code>max_connections = 100</code>—or one slow query hogs every open lane.",
              ),
              rpCard(
                "good",
                "What you’ll master in Step 5",
                "Pool sizing math (<code>pods × pool ≤ max_connections</code>), why slow queries jam healthy pools, and how <code>PgBouncer</code> transaction pooling multiplexes hundreds of clients safely.",
              ),
            ].join(""),
          },
        ],
      },
    }),
    base({
      short: "Indexing",
      tag: "TECHNIQUE",
      title: "Database Indexing: how a B-tree turns 1M rows into 3 hops",
      text: [
        "Pillar 1 is Database Indexing: a sorted shortcut copy of one or more columns that points directly to each table row. A B-tree keeps that shortcut super shallow so even a million rows take only ~3 page hops.",
        "Walk through all 5 stages—from full scan to composite order, covering indexes, and the write tax.",
      ],
      learned: 1,
      flowOverview: {
        buttonLabel: "View full flow",
        title: "How a B-tree index finds your row",
        subtitle: "From a user’s SQL query to the exact table row in ~3 page hops.",
        chain: ["User query", "Root", "Branch", "Leaf", "Table row"],
        items: [
          {
            badge: "1",
            label: "User query",
            detail: "App sends WHERE customer_id = 42. Postgres checks if a B-tree index starts with customer_id.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Root page",
            detail: "One tiny top signpost splits the whole table into big ranges (e.g. 1–300k, 300k–700k, 700k–1M).",
            tone: "info",
          },
          {
            badge: "3",
            label: "Branch page",
            detail: "Follows the matching pointer one level down to narrow straight to the 1–100 bucket.",
            tone: "info",
          },
          {
            badge: "4",
            label: "Sorted leaf page",
            detail: "Finds key 42 in sorted order. Leaves are linked side-by-side, so ranges and ORDER BY just walk right.",
            tone: "ok",
          },
          {
            badge: "5",
            label: "Table row (heap fetch)",
            detail: "Jumps directly to the row’s address—or skips this hop completely if a covering index (INCLUDE) already has the columns.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "indexing-btree",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Database indexing",
        moments: [
          {
            label: "1 · No index: Full table scan",
            html: true,
            text: [
              rpPill("Slow · Linear O(n)", "bad"),
              rpFlow("WHERE customer_id = 42", "1,000,000 rows checked", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "Looking for the word <i>“indexing”</i> in a textbook that has <b>no back-of-book index</b>—you read every page from page 1 until the end.",
              ),
              rpCard(
                "what",
                "Why it gets worse as you grow",
                "In a <b>full table scan</b> (<code>Seq Scan</code>), doubling the table doubles the wait time. At 1,000,000 rows, finding 48 orders takes hundreds of milliseconds.",
              ),
            ].join(""),
          },
          {
            label: "2 · B-tree lookup: 3 hops to the row",
            html: true,
            text: [
              rpPill("Fast · Logarithmic O(log n)", "ok"),
              rpFlow("Root → Branch → Leaf", "3 page reads + 1 row", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a textbook’s <b>alphabetical index</b>: jump to “I”, scan to “Indexing”, and flip straight to page 214.",
              ),
              rpCard(
                "what",
                "Why B-trees stay shallow",
                "Each B-tree page (tiny disk block) holds ~100 sorted keys. So 1,000,000 rows fit in just <b>3 levels</b> (<code>100³ = 1,000,000</code>). Even 1,000× more rows adds only 1–2 extra hops!",
              ),
              rpCard(
                "good",
                "Bonus: Range queries & sorting",
                "Because the bottom <b>leaf pages</b> are sorted and linked together, finding a date range just seeks the start and walks sideways.",
              ),
            ].join(""),
          },
          {
            label: "3 · Multi-column index: Leftmost prefix rule",
            html: true,
            text: [
              rpPill("Column order matters!", "info"),
              rpFlow("INDEX (customer_id, created_at)", "Equality first, range last", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A phonebook sorted by <b>(Last Name, First Name)</b>. You can look up <i>Patel</i>, or <i>Patel, Asha</i>—but you <b>cannot</b> quickly find every <i>Asha</i> without knowing the last name.",
              ),
              rpCard(
                "what",
                "The leftmost prefix rule",
                "An index on <code>(a, b)</code> speeds up <code>WHERE a = 5</code> and <code>WHERE a = 5 AND b = 7</code>, but filtering on <code>b</code> alone skips the tree and scans almost everything.",
              ),
              rpCard(
                "why",
                "Golden rule for ordering",
                "Put <b>exact-match columns first</b> (<code>=</code>), and the <b>range column last</b> (<code>&gt;</code>, <code>BETWEEN</code>): e.g. <code>(customer_id, created_at)</code>.",
              ),
            ].join(""),
          },
          {
            label: "4 · Covering index: Skip the table visit",
            html: true,
            text: [
              rpPill("Zero table hops · Index Only Scan", "ok"),
              rpFlow("INDEX (customer_id) INCLUDE (total)", "0 heap fetches", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A library catalog card that already prints the <b>book’s summary right on the card</b>—you get your answer without walking to the shelves.",
              ),
              rpCard(
                "what",
                "How a covering index works",
                "Normally, after finding a key in the leaf, Postgres visits the main table (a <b>heap fetch</b>) to grab other columns. Adding <code>INCLUDE (total)</code> stores <code>total</code> right in the leaf so Postgres runs an <b>Index Only Scan</b>.",
              ),
              rpCard(
                "bad",
                "Small caveat",
                "Only add small columns you select on hot queries—bloating leaves makes the index bigger and slower to cache.",
              ),
            ].join(""),
          },
          {
            label: "5 · The write tax & safe rollout",
            html: true,
            text: [
              rpPill("Every index slows writes", "warn"),
              rpFlow("1 INSERT on 12 indexes", "1 table write + 12 tree updates", "warn"),
              rpCard(
                "tip",
                "Think of it like…",
                "Adding a new book to a library that keeps <b>12 different paper catalogs</b>—you have to update all 12 binders every time one book arrives.",
              ),
              rpCard(
                "what",
                "When to skip an index",
                "Read-heavy tables earn indexes; write-heavy tables pay for each one. Skip <b>tiny tables</b> (fits on 1 page) and <b>low-selectivity columns</b> (like a boolean <code>is_active</code> where 90% match).",
              ),
              rpCard(
                "good",
                "Production rollout pro tip",
                "Build new indexes on live tables with <code>CREATE INDEX CONCURRENTLY</code> so writes aren’t blocked. Index foreign keys (the ID columns linking child rows to parent tables) you join on, and drop unused indexes via <code>pg_stat_user_indexes</code> (Postgres’s index-usage view).",
              ),
            ].join(""),
          },
        ],
      },
    }),
    base({
      short: "EXPLAIN & N+1",
      tag: "TECHNIQUE",
      title: "Query Optimization (Part 1): fix N+1 loops & read EXPLAIN",
      text: [
        "Pillar 2 starts with Query Optimization for round trips and execution plans: even perfectly indexed queries make a page slow if your code fires them inside a loop or silently disables the index.",
        "Step through all 4 stages to batch N+1 loops, run EXPLAIN ANALYZE safely, and catch index-breaking SQL traps.",
      ],
      learned: 2,
      scene: {
        kind: "indexing-nplus1",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Query optimization · Part 1",
        moments: [
          {
            label: "1 · The N+1 query loop",
            html: true,
            text: [
              rpPill("Hidden latency killer", "bad"),
              rpFlow("1 orders query + 50 item queries", "51 round trips", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "Walking to the grocery store <b>50 separate times</b> to pick up 1 item per trip—even if the store is 1 minute away, 50 trips take almost an hour.",
              ),
              rpCard(
                "what",
                "Why it sneaks into code",
                "You run <code>1</code> query to load 50 orders, then a <code>for</code> loop (or an ORM lazy loader — code that silently auto-fetches related rows one by one) fires <code>1</code> query per order. Every single query looks “fast” alone, yet the page waits for <b>51 network round trips</b>.",
              ),
            ].join(""),
          },
          {
            label: "2 · Fix: Batch with IN (…) or JOIN",
            html: true,
            text: [
              rpPill("51 trips → 2 trips", "ok"),
              rpFlow("WHERE order_id IN (…50 ids)", "2 round trips total", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Bringing <b>one shopping cart</b> and grabbing all 50 items in a single visit.",
              ),
              rpCard(
                "what",
                "How to batch cleanly",
                "Collect the 50 order IDs from query 1, then send <b>1 batched query</b>: <code>SELECT * FROM items WHERE order_id IN (1, 2, …, 50)</code> (or use a <code>JOIN</code>, or a batcher like GraphQL DataLoader). Make sure the foreign key <code>items.order_id</code> has an index!",
              ),
            ].join(""),
          },
          {
            label: "3 · EXPLAIN ANALYZE & index-breaking traps",
            html: true,
            text: [
              rpPill("Measure before guessing", "info"),
              rpFlow("EXPLAIN ANALYZE SELECT …", "Real plan + actual rows & ms", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "<code>EXPLAIN</code> is a GPS <b>route preview</b> (an estimate). <code>EXPLAIN ANALYZE</code> actually <b>drives the car</b> and clocks the real time.",
              ),
              rpCard(
                "what",
                "What to spot in the plan",
                "Check the scan node (<code>Seq Scan</code> vs <code>Index Scan</code> vs <code>Index Only Scan</code>) and watch for traps that silently disable a normal B-tree index: wrapping a column in a function like <code>WHERE LOWER(email) = …</code> or a leading wildcard <code>LIKE '%shoe'</code>.",
              ),
              rpCard(
                "bad",
                "Critical safety warning!",
                "Because <code>EXPLAIN ANALYZE</code> <b>actually runs the query</b>, testing an <code>UPDATE</code> or <code>DELETE</code> will really change data! Always wrap writes in <code>BEGIN; EXPLAIN ANALYZE …; ROLLBACK;</code>.",
              ),
            ].join(""),
          },
          {
            label: "4 · When a Seq Scan is RIGHT (and stale stats)",
            html: true,
            text: [
              rpPill("Not every Seq Scan is a bug", "ok"),
              rpFlow("200-row table OR 90% match", "Seq Scan beats Index Scan", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Reading a 1-page café menu from top to bottom—flipping to an index for 20 items would actually take <b>longer</b>.",
              ),
              rpCard(
                "what",
                "Two cases where Postgres rightly ignores an index",
                "1) <b>Tiny tables</b> (e.g. 200 countries fit in one disk page). 2) <b>Low-selectivity filters</b> (e.g. <code>WHERE is_active = true</code> matches 90% of rows). Also compare <b>estimated vs actual rows</b> in <code>EXPLAIN ANALYZE</code>: a huge gap means stale table stats (Postgres’s row-count cheat sheet) — refresh them with <code>ANALYZE orders</code>.",
              ),
            ].join(""),
          },
        ],
      },
    }),
    base({
      short: "Sort & Page",
      tag: "TECHNIQUE",
      title: "Query Optimization (Part 2): sorting rows & Keyset paging",
      text: [
        "Query Optimization also means never sorting or throwing away thousands of rows just to render one screen. Watch how ORDER BY, LIMIT, and OFFSET behave—then see why deep pages time out and how Keyset pagination keeps every page instant.",
        "Use the live table playback on the left to trace rows moving from the orders table to the screen.",
      ],
      learned: 3,
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From unsorted table to fast pagination",
        subtitle: "Why ORDER BY + OFFSET slows down on deep pages, and how Keyset fixes it.",
        chain: ["Orders list", "ORDER BY", "LIMIT/OFFSET", "Keyset fix"],
        items: [
          {
            badge: "1",
            label: "Orders list",
            detail: "Rows sit in the table in whatever order they were inserted—not sorted by boxes or created_at.",
            tone: "info",
          },
          {
            badge: "2",
            label: "ORDER BY sort",
            detail: "Without a matching index, Postgres must sort rows first. With an index on the sort column, leaves are already in order.",
            tone: "info",
          },
          {
            badge: "3",
            label: "LIMIT / OFFSET cut",
            detail: "OFFSET 199,980 LIMIT 20 still reads and throws away 199,980 rows to hand back 20—work grows linearly with page number.",
            tone: "bad",
          },
          {
            badge: "4",
            label: "Keyset (cursor) fix",
            detail: "WHERE id < last_id ORDER BY id DESC LIMIT 20 seeks straight to the bookmark via the index and reads only 20 rows on any page.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "indexing-paging",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Query optimization · Part 2",
        orderPageDb: ORDER_PAGE_SIM,
        moments: [
          {
            label: "1 · Sorting with ORDER BY",
            html: true,
            text: [
              rpPill("Order before cutting", "info"),
              rpFlow("Table rows → ORDER BY boxes DESC", "Sorted list ready to slice", "info"),
              rpCard(
                "tip",
                "Think of it like…",
                "Sorting a stack of delivery slips by box count before handing the top 3 urgent slips to the driver.",
              ),
              rpCard(
                "what",
                "Index makes sorting free",
                "Without an index on the sort column, Postgres reads all matching rows and sorts them in memory (or disk). With a B-tree index, leaves are <b>already linked in sorted order</b>—just read straight off the top.",
              ),
            ].join(""),
          },
          {
            label: "2 · Shallow pages: LIMIT & small OFFSET",
            html: true,
            text: [
              rpPill("Fine on page 1–5", "ok"),
              rpFlow("LIMIT 3 OFFSET 0", "Reads 3 rows → instant", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Flipping past the first 3 pages of a menu to see page 2—barely any effort.",
              ),
              rpCard(
                "what",
                "Why OFFSET looks fine in dev",
                "On a small test database or page 1–5, <code>LIMIT 20 OFFSET 40</code> only skips 40 rows. Everything feels snappy—until your table hits a million rows and someone opens page 10,000.",
              ),
            ].join(""),
          },
          {
            label: "3 · The deep OFFSET trap",
            html: true,
            text: [
              rpPill("Linear slowdown · Timeouts!", "bad"),
              rpFlow("OFFSET 199,980 LIMIT 20", "200,000 rows read & discarded", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "Throwing away the first <b>10,000 pages</b> of a book onto the floor every time you want to read page 10,001.",
              ),
              rpCard(
                "what",
                "Why even an index cannot save deep OFFSET",
                "Postgres still has to walk and count 199,980 entries one by one just to know where row 199,981 starts. Adding a read replica (a read-only copy of your DB) only copies the exact same slow scan!",
              ),
            ].join(""),
          },
          {
            label: "4 · Keyset (cursor) pagination fix",
            html: true,
            text: [
              rpPill("Constant speed · Any page!", "ok"),
              rpFlow("WHERE id < last_id LIMIT 20", "Seeks index → 20 rows read", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>bookmark</b> on the last row you saw. Next time, open straight to the bookmark and read the next 20 lines.",
              ),
              rpCard(
                "what",
                "How keyset works",
                "Pass the last seen ID (<code>WHERE id &lt; 98231 ORDER BY id DESC LIMIT 20</code>). The B-tree seeks straight to <code>98231</code> and reads just 20 rows—whether it is page 2 or page 50,000.",
              ),
              rpCard(
                "bad",
                "Trade-off to mention in interviews",
                "<b>No “jump to page 47”</b> button (only Next/Previous or infinite scroll), and the sort key must be unique and stable — pair <code>(created_at, id)</code> so rows with the same timestamp never get skipped or duplicated.",
              ),
            ].join(""),
          },
        ],
      },
    }),
    base({
      short: "Conn Pooling",
      tag: "TECHNIQUE",
      title: "Connection Pooling: keep pods × pool under max",
      text: [
        "Pillar 3 is Connection Pooling: every open Postgres connection uses memory and a server process, so the database caps how many can connect at once (often max_connections = 100). Reusing a bounded pool keeps apps fast—until autoscaling multiplies pools past the cap.",
        "Walk through the 4 pool scenarios to see healthy sizing math, the slow-query jam, oversized pools, and PgBouncer multiplexing.",
      ],
      learned: 4,
      scene: {
        kind: "indexing-pool",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Connection pooling",
        moments: [
          {
            label: "1 · Healthy pool & sizing math",
            html: true,
            text: [
              rpPill("Reuse, don’t reconnect", "ok"),
              rpFlow("500 req/s × 0.02s query", "10 active conns/pod", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>10 tollbooth lanes</b> open and staffed instead of building a brand-new booth and tearing it down for every single car.",
              ),
              rpCard(
                "what",
                "Two formulas to remember",
                "1) Needed slots per pod ≈ <code>req/s × query_time</code> (500 req/s × 0.02s = <b>10 connections</b>). 2) Safety cap: <b><code>pods × pool_size ≤ max_connections</code></b> (leaving headroom for migrations and admins).",
              ),
            ].join(""),
          },
          {
            label: "2 · Slow query jams the entire pool!",
            html: true,
            text: [
              rpPill("Fix the query, not the pool!", "warn"),
              rpFlow("Query 20 ms → 200 ms (10×)", "10× more slots held → queue piles up", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "If every cashier suddenly takes <b>10× longer</b> to scan groceries, adding more checkout lanes with the same slow scanner just jams the whole store.",
              ),
              rpCard(
                "what",
                "Why slow queries stall healthy apps",
                "When a missing index slows a query from 20 ms to 200 ms, each open lane is held 10× longer (10 slots needed becomes 100!). Cranking up the pool size only lets more slow queries thrash Postgres at once. <b>Fix the slow query first!</b>",
              ),
            ].join(""),
          },
          {
            label: "3 · Huge pool crashes Postgres",
            html: true,
            text: [
              rpPill("Refused: too many connections", "bad"),
              rpFlow("10 apps × pool 50 = 500", "Postgres max = 100 (most fail!)", "bad"),
              rpCard(
                "tip",
                "Think of it like…",
                "Opening 50 new hotel lobbies that all share the same <b>100 parking spots</b>—everyone fights for a spot and most guests get turned away.",
              ),
              rpCard(
                "what",
                "Why bigger pools make it worse",
                "Each Postgres connection takes ~10 MB RAM plus lock overhead. During autoscaling (or with huge per-app pools), hundreds of connections smash into <code>max_connections</code> and thrash CPU & RAM.",
              ),
            ].join(""),
          },
          {
            label: "4 · PgBouncer multiplexing (fix!)",
            html: true,
            text: [
              rpPill("Multiplexing · Zero refusals", "ok"),
              rpFlow("400 app clients → PgBouncer", "40 shared Postgres lanes ✓", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant <b>host stand</b>: 400 guests wait comfortably in the lobby while the host seats them at 40 tables the instant a table finishes.",
              ),
              rpCard(
                "what",
                "How PgBouncer saves the database",
                "In <b>transaction pooling</b> mode, pods hold cheap client connections to <code>PgBouncer</code>, which borrows a real Postgres slot only for the few milliseconds a transaction runs, then hands it to the next pod.",
              ),
              rpCard(
                "bad",
                "Important transaction-pooling caveats",
                "A pooler stops connection refusals, but it <b>adds zero DB CPU or disk capacity</b>—and breaks session-only features like prepared statements, temp tables, or <code>SET</code> vars.",
              ),
            ].join(""),
          },
        ],
      },
    }),
    base({
      short: "Interview",
      tag: "RECAP",
      title: "Your 30-second interview whiteboard & top follow-ups",
      text: [
        "Walk through all 3 pillars—Database Indexing, Query Optimization, and Connection Pooling—on the whiteboard, then tap Q1–Q4 to practice the exact follow-ups interviewers love to ask.",
      ],
      learned: 6,
      scene: {
        kind: "indexing-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow · The 30-second whiteboard answer",
            html: true,
            text: [
              rpPill("Start here · All 3 pillars", "ok"),
              rpFlow("Indexing → Query Opt → Pooling", "Replicas & sharding come later", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "A doctor checking vitals before prescribing medicine: measure first, fix the cheapest bottleneck, and don’t jump straight to surgery (sharding — splitting one DB across many servers).",
              ),
              rpCard(
                "good",
                "Say this in simple words",
                "“I diagnose a slow database across three pillars. First, <b>Query Optimization</b>: I measure with <code>pg_stat_statements</code> (Postgres’s slow-query stats view) and <code>EXPLAIN ANALYZE</code>, batch N+1 loops, and replace deep <code>OFFSET</code> with Keyset pagination. Second, <b>Database Indexing</b>: if a query reads too many rows, I add a composite B-tree index (equality first, range last) with <code>CREATE INDEX CONCURRENTLY</code>. Third, <b>Connection Pooling</b>: I cap <code>pods × pool ≤ max_connections</code> and put <code>PgBouncer</code> in front. Replicas and sharding come only after single-node queries are clean.”",
              ),
              rpCard(
                "why",
                "Why interviewers love this order",
                "It names all 3 pillars cleanly and shows you fix 100× query bugs before throwing expensive hardware at them.",
              ),
            ].join(""),
          },
          {
            label: "Q1 · Indexing — Composite order & safe rollout",
            html: true,
            text: [
              rpPill("Follow-up Q1 · Database Indexing", "info"),
              rpFlow("WHERE customer_id = 7 AND created_at > …", "INDEX (customer_id, created_at)", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Sorting a phonebook by <b>Last Name</b> first (exact match), then <b>First Name</b> (range)—never the other way around.",
              ),
              rpCard(
                "good",
                "Say this in simple words",
                "“For <b>Database Indexing</b>, I’d create a composite B-tree index on <code>(customer_id, created_at)</code>: exact-match column first, range column last, so Postgres uses the leftmost prefix and walks dates in order. If the query only selects <code>total</code>, I’d add <code>INCLUDE (total)</code> for an Index Only Scan—and roll it out with <code>CREATE INDEX CONCURRENTLY</code> so live writes aren’t blocked. That cuts row reads, which helps <b>Query Optimization</b> and frees <b>Connection Pooling</b> lanes faster.”",
              ),
              rpCard(
                "bad",
                "Common fresher trap",
                "Putting <code>created_at</code> first, over-indexing write-heavy tables, OR wrapping an indexed column in a function like <code>WHERE LOWER(email) = …</code> (which quietly disables a normal B-tree index)!",
              ),
            ].join(""),
          },
          {
            label: "Q2 · Query Opt — Spot N+1, EXPLAIN & traps",
            html: true,
            text: [
              rpPill("Follow-up Q2 · Query Optimization", "info"),
              rpFlow("51 N+1 trips → 2 batched trips", "BEGIN; EXPLAIN ANALYZE; ROLLBACK;", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Checking your grocery receipts to spot 50 single-apple trips, switching to one cart, and test-driving a write inside a safe sandbox.",
              ),
              rpCard(
                "good",
                "Say this in simple words",
                "“For <b>Query Optimization</b>, I batch N+1 loops (51 trips → 2) using <code>WHERE order_id IN (…)</code> or a <code>JOIN</code> paired with <b>Database Indexing</b> on the foreign key. I verify plans with <code>EXPLAIN ANALYZE</code>—wrapping writes in <code>BEGIN</code> / <code>ROLLBACK</code> because it actually executes—watch for index-breaking traps like <code>WHERE LOWER(email)</code> or stale stats (<code>ANALYZE orders</code>), and know a <code>Seq Scan</code> is right on tiny tables. Shorter queries also keep <b>Connection Pooling</b> lanes free.”",
              ),
              rpCard(
                "bad",
                "Common fresher trap",
                "Running <code>EXPLAIN ANALYZE DELETE …</code> in production without a transaction—it really deletes the rows!",
              ),
            ].join(""),
          },
          {
            label: "Q3 · Keyset — Why is page 50,000 timing out?",
            html: true,
            text: [
              rpPill("Follow-up Q3 · Query Optimization (Keyset)", "warn"),
              rpFlow("OFFSET 1,000,000 LIMIT 20", "WHERE id < last_id LIMIT 20", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>bookmark</b> instead of counting and throwing away a million pages every time you turn the page.",
              ),
              rpCard(
                "good",
                "Say this in simple words",
                "“This is a classic <b>Query Optimization</b> bottleneck: deep <code>OFFSET</code> reads and discards every skipped row, so latency grows linearly and holds <b>Connection Pooling</b> lanes hostage. I’d switch to <b>Keyset (cursor) pagination</b>—<code>WHERE id &lt; last_id ORDER BY id DESC LIMIT 20</code>—backed by <b>Database Indexing</b> on a unique stable key like <code>(created_at, id)</code>. The UX trade-off is no random jump-to-page-N; if product needs page numbers, we cap max depth.”",
              ),
              rpCard(
                "why",
                "Why interviewers ask this",
                "They want to see you catch the hidden linear scan, explain the B-tree seek, AND name the UX trade-off (no jump-to-page).",
              ),
            ].join(""),
          },
          {
            label: "Q4 · Pool math — “Too many connections” storm!",
            html: true,
            text: [
              rpPill("Follow-up Q4 · Connection Pooling", "bad"),
              rpFlow("50 pods × 20 = 1,000 > 100", "Cap pools + PgBouncer", "ok"),
              rpCard(
                "tip",
                "Think of it like…",
                "Adding a restaurant host stand (<code>PgBouncer</code>) so 1,000 waiting guests share 40–90 tables instead of crashing through the kitchen doors.",
              ),
              rpCard(
                "good",
                "Say this in simple words",
                "“For <b>Connection Pooling</b>, every autoscaled pod multiplies open connections—50 pods × 20 smashes Postgres’s 100 limit, and raising the pool only makes RAM and CPU thrash worse. I cap per-pod pools so <code>pods × pool ≤ max_connections</code> and put <code>PgBouncer</code> in transaction-pooling mode in front—noting it adds zero DB CPU and breaks session-only features (prepared statements, temp tables, <code>SET</code> vars). If the pool is jammed by slow queries, I fix <b>Database Indexing</b> and <b>Query Optimization</b> first.”",
              ),
              rpCard(
                "why",
                "Why interviewers ask this",
                "Many candidates instinctively say “increase pool size” or “add a read replica”—this tests whether you understand connection math and PgBouncer trade-offs.",
              ),
            ].join(""),
          },
        ],
      },
    }),
  ],
};
