import type { DatabaseLesson, DatabaseTable } from "@/components/database/types";
import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Database indexing, query optimization and connection pooling. The candidate leaves able to say how an index speeds a lookup,
 * which composite index serves which query, how to read EXPLAIN, how to fix N+1 and deep OFFSET, and how to size a pool.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (the B-tree is the lesson) · 3 PrepSim trace (index x query matrix) ·
 * 4 exchanges + columns · 5 simChapters (EXPLAIN trace, N+1/paging trace) · 6 PrepSim live · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers and timings are illustrative. Postgres is the reference engine; MySQL InnoDB is similar.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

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

/** Message diagrams reused across steps: the shop's orders page against Postgres. */
const exchanges = {
  seqScan: {
    name: "Before the index",
    caller: "You",
    service: "Postgres",
    messages: [
      { direction: "send", label: "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 7" },
      { direction: "receive", label: "Seq Scan · estimated 10 rows, actual 48 · 1,000,000 rows read · 412 ms" },
    ],
    takeaway: "EXPLAIN ANALYZE runs the query and shows what happened. Every row was read to find 48.",
  },
  indexScan: {
    name: "After the index",
    caller: "You",
    service: "Postgres",
    messages: [
      { direction: "send", label: "CREATE INDEX ON orders (customer_id) · then EXPLAIN ANALYZE again" },
      { direction: "receive", label: "Index Scan using orders_customer_id_idx · actual 48 rows · 0.3 ms" },
    ],
    takeaway: "Same answer, a few page reads instead of a million rows (illustrative timings).",
  },
  insertOne: {
    name: "One index",
    caller: "App",
    service: "Postgres",
    messages: [
      { direction: "send", label: "INSERT INTO orders …" },
      { direction: "receive", label: "1 table write + 1 index update" },
    ],
    takeaway: "One selective index on a read-heavy column is usually worth its write cost.",
  },
  insertMany: {
    name: "Twelve indexes",
    caller: "App",
    service: "Postgres",
    messages: [
      { direction: "send", label: "INSERT INTO orders …" },
      { direction: "receive", label: "1 table write + 12 index updates · more storage and memory" },
    ],
    takeaway: "Every insert and delete changes every index. Check usage before adding more.",
  },
  nPlusOne: {
    name: "N+1",
    caller: "Orders page",
    service: "Postgres",
    messages: [
      { direction: "send", label: "SELECT 50 orders" },
      { direction: "send", label: "SELECT items WHERE order_id = ? · 50 times" },
      { direction: "receive", label: "51 round trips for one page" },
    ],
    takeaway: "Each query is fast, but the round trips add up.",
  },
  batched: {
    name: "Batched",
    caller: "Orders page",
    service: "Postgres",
    messages: [
      { direction: "send", label: "SELECT 50 orders" },
      { direction: "send", label: "SELECT items WHERE order_id IN (… 50 ids)" },
      { direction: "receive", label: "2 round trips · index the foreign key" },
    ],
    takeaway: "Batching with IN or a join turns 51 trips into 2.",
  },
  keyset: {
    name: "Keyset page",
    caller: "Orders page",
    service: "Postgres",
    messages: [
      { direction: "send", label: "WHERE id < 98,231 ORDER BY id DESC LIMIT 20" },
      { direction: "receive", label: "20 rows read, however deep the page" },
    ],
    takeaway: "OFFSET reads and discards every skipped row. Keyset seeks straight to the page; there is no jump-to-page.",
  },
  pooler: {
    name: "Pooler",
    caller: "50 pods × pool 20",
    service: "PgBouncer → Postgres (max 100)",
    messages: [
      { direction: "send", label: "1,000 client connections" },
      { direction: "receive", label: "Shared over 90 server connections · no refusals" },
    ],
    takeaway: "A pooler stops connection errors. It adds no database capacity, and it never fixes a slow query.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: pooled connections, indexed reads",
    wide: true,
    topology: {
      width: 620,
      height: 220,
      nodes: [
        [75, 55, "App ×50", "pool 20 each"],
        [300, 55, "PgBouncer", "90 server conns"],
        [530, 55, "Postgres", "max 100"],
        [530, 170, "Index", "customer_id, created_at"],
        [300, 170, "orders", "1,000,000 rows"],
      ],
      edges: [
        [0, 1, "1,000 clients"],
        [1, 2, "pooled"],
        [2, 3, "seek ~3 pages"],
        [3, 4, "48 rows"],
      ],
      description:
        "Fifty app pods share about 90 server connections through PgBouncer. Postgres answers the orders query by seeking a composite index and fetching only the 48 matching rows.",
    },
    takeaway: "Measure with EXPLAIN ANALYZE, index equality before range, and keep instances × pool under max connections.",
  },
  {
    name: "N+1 against batched",
    topology: {
      nodes: [
        [70, 40, "Orders page"],
        [282, 40, "Postgres"],
        [70, 135, "Batched page"],
        [282, 135, "Postgres"],
      ],
      edges: [
        [0, 1, "51 queries", true],
        [2, 3, "2 queries"],
      ],
      description: "The naive page sends 51 queries; the batched page sends two, using an IN list.",
    },
    takeaway: "Fast queries still cost round trips. Batch with IN or a join and index the foreign key.",
  },
  {
    name: "OFFSET against keyset",
    topology: {
      nodes: [
        [65, 40, "OFFSET page"],
        [65, 135, "Keyset page"],
        [282, 86, "orders", "index on id"],
      ],
      edges: [
        [0, 2, "1,000,020 rows", true],
        [1, 2, "20 rows"],
      ],
      description: "A deep OFFSET page reads and discards over a million rows; a keyset page seeks the index and reads 20.",
    },
    takeaway: "Keyset reads only the page, at the cost of no jump-to-page.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "The orders page got slow",
  overview: {
    title: "What is the first fix for a slow database?",
    context:
      "The orders table has grown to 1,000,000 rows. The customer’s orders page now takes 400 ms, page 50,000 of the admin list times out, and after autoscaling the app starts getting “too many connections”. Measure first, then ask whether the database reads too much, is asked too often, or has run out of connections.",
    options: [
      {
        name: "Add an index",
        interaction: "A sorted copy of some columns pointing to rows.",
        useWhen: "A selective filter or sort on a read-heavy table, confirmed with EXPLAIN.",
        poorFit: "Tiny tables, low-selectivity columns, write-heavy tables with many indexes already.",
        example: "An index on orders.customer_id turns a 1,000,000-row scan into a few page reads.",
        benefit: "Lookups grow with log n, not n.",
        cost: "Every write updates the index, and it takes storage.",
        limitation: "Composite indexes serve only their leftmost prefix.",
      },
      {
        name: "Rewrite the query",
        interaction: "Ask fewer times and read fewer rows.",
        useWhen: "N+1 loops or deep OFFSET pages.",
        poorFit: "A single query that is already using a good index.",
        example: "Batch 50 item queries into one IN list; page by WHERE id < last instead of OFFSET.",
        benefit: "51 round trips become 2; deep pages read 20 rows.",
        cost: "A code change, and keyset has no jump-to-page.",
        limitation: "Needs an index on the key to pay off.",
      },
      {
        name: "Size the pool",
        interaction: "Reuse a bounded set of connections.",
        useWhen: "Connection errors or waits, especially after scaling out.",
        poorFit: "Slow queries: a bigger pool only queues more of them.",
        example: "50 pods × pool 20 = 1,000 against max 100: cap it and add PgBouncer.",
        benefit: "No refusals and no connection storms.",
        cost: "One more component to run.",
        limitation: "Adds no database capacity.",
      },
    ],
    stages: [
      { label: "B-tree", summary: "Log n page reads instead of n rows." },
      { label: "Composite", summary: "Leftmost prefix, equality before range." },
      { label: "EXPLAIN", summary: "See the plan; EXPLAIN ANALYZE runs it." },
      { label: "Pool", summary: "Instances × pool under max connections." },
    ],
    comparisons: [
      {
        label: "Read less or ask less?",
        question: "Is one query slow, or are there too many queries?",
        cases: [
          {
            situation: "EXPLAIN ANALYZE shows a Seq Scan reading 1,000,000 rows to return 48.",
            choice: "Add an index",
            path: ["EXPLAIN ANALYZE", "Seq Scan found", "Index on customer_id"],
            benefit: "The query drops from about 400 ms to under 1 ms (illustrative).",
            cost: "Every insert now updates one more tree.",
          },
          {
            situation: "Each item query takes 1 ms, but the page runs 51 of them.",
            choice: "Batch the queries",
            path: ["50 single queries", "One IN list", "2 round trips"],
            benefit: "Round trips drop from 51 to 2.",
            cost: "A larger result set and a code change.",
          },
        ],
        exercise: {
          prompt:
            "After autoscaling to 50 pods, each with a pool of 20, the app sees “too many connections” (max 100). What do you change?",
          choices: [
            {
              label: "Cap pods × pool and add PgBouncer",
              consequence:
                "Clients share about 90 server connections and refusals stop. One more component to run; no extra capacity.",
            },
            { label: "Raise each pod’s pool to 40", consequence: "Now 2,000 connections chase 100 slots. The errors get worse." },
            {
              label: "Add an index",
              consequence: "Indexes make queries read less; they do not change how many connections you open.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "Most slow databases are reading too many rows, being asked too many times, or out of connections. Each has a different first fix.",
    "Compare the three fixes, then decide what to change after autoscaling. Postgres is the reference engine; MySQL InnoDB is similar.",
  ],
  metrics: { rows: ["1,000,000", "bad"], trips: ["51"], conns: ["1,000 vs 100", "bad"] },
  learned: 0,
});

export const databaseIndexingLesson: Lesson = {
  slug: "database-indexing-optimization",
  title: "Database Indexing, Query Optimization & Connection Pooling",
  subtitle: "Make the database read less, ask it fewer times, and not run out of connections",
  level: "Intermediate",
  minutes: 14,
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
    "Say an index is a sorted copy of some columns pointing to rows, and why lookups grow with log n",
    "Apply leftmost prefix, put equality before range, and know what covering means and what indexes cost",
    "Read a plan: Seq Scan, Index Scan, Index Only Scan, estimates vs actuals, and that EXPLAIN ANALYZE runs the query",
    "Fix N+1 with batching and deep OFFSET with keyset pagination",
    "Size a pool so instances x pool stays under max connections",
    "Pick the right first fix for a slow query or load symptom",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "B-tree",
      tag: "TECHNIQUE",
      title: "Scan every row, or walk a few pages",
      show: ["q", "tbl", "idx", "leaf"],
      text: [
        "An <b>index</b> is a sorted copy of some columns, each entry pointing to its row. A <b>B-tree</b> keeps it shallow: with about 100 keys per page, 1,000,000 rows need about 3 page reads (illustrative).",
        "Lookup cost grows with <b>log of the rows</b>. A full scan grows with <b>the rows</b>. 1,000 times more rows adds only 1 or 2 more page reads to a lookup.",
        "Because leaves are sorted and linked, a <b>range</b> or ORDER BY walks along them. Tap the three stages.",
      ],
      learned: 1,
      focus: [
        {
          id: "scan",
          label: "1 · No index",
          text: "Every row is read to find one.",
          view: {
            flows: [{ from: "q", to: "tbl", kind: "heavy", count: 3, speed: 0.4, label: "reads every row" }],
            badges: { tbl: { text: "1,000,000 read", tone: "bad" } },
            state: { idx: "ghost", leaf: "ghost" },
            metrics: { rows: ["1,000,000", "bad"] },
          },
        },
        {
          id: "tree",
          label: "2 · B-tree",
          text: "About 3 page reads, then one row.",
          view: {
            flows: [
              { from: "q", to: "idx", kind: "lookup", count: 1, speed: 0.4, label: "3 page reads" },
              { from: "idx", to: "tbl", kind: "lookup", count: 1, speed: 0.4 },
            ],
            badges: { tbl: { text: "1 row", tone: "good" } },
            state: { leaf: "ghost" },
            metrics: { rows: ["~4", "good"] },
          },
        },
        {
          id: "range",
          label: "3 · Range",
          text: "Find the start, then walk sorted leaves.",
          view: {
            flows: [
              { from: "q", to: "idx", kind: "lookup", count: 1, speed: 0.4, label: "find start" },
              { from: "idx", to: "leaf", kind: "lookup", count: 2, speed: 0.4, label: "walk in order" },
            ],
            badges: { leaf: { text: "already sorted", tone: "good" } },
            state: { tbl: "ghost" },
            metrics: { rows: ["~3 + matches", "good"] },
          },
        },
      ],
    }),
    base({
      short: "Index lab",
      tag: "TECHNIQUE",
      title: "Which index serves which query",
      text: [
        "<b>9 frames</b>, press the arrow. A table of 1,000,000 rows has columns a, b, c. Watch <b>entries examined</b> and <b>heap fetches</b> as the index and the query change (illustrative counts).",
        "Think of a phone book sorted by last name, then first name: look up a last name, or both, never a first name alone. That is the <b>leftmost prefix</b>: (a, b) serves a, and a with b, not b alone. Put <b>equality columns first</b>, the range column last (Postgres: leading equalities plus the first range narrow the scan).",
        "A <b>covering</b> index (INCLUDE) answers from the index alone; recently changed rows still need a heap visit (visibility map).",
      ],
      learned: 2,
      metrics: { rows: ["Depends on the prefix"], trips: ["1"], conns: ["—"] },
      sim: INDEX_LAB_SIM,
    }),
    base({
      short: "Index cost",
      tag: "TECHNIQUE",
      title: "Every index is paid for on writes",
      text: [
        "Open <b>Comparison table</b> and reveal each row. <b>Read-heavy tables earn indexes; write-heavy ones pay for each.</b> Every insert and delete changes every index. An update does too, unless it leaves the indexed columns alone.",
        "Indexes also take storage and memory. Do not index a <b>low-selectivity</b> column (a boolean, a status with 3 values): the planner scans anyway. Skip <b>tiny tables</b>. A rare value can earn a partial index.",
        "Primary and unique keys get an index automatically. Index foreign keys you join on.",
      ],
      learned: 3,
      exchanges: [exchanges.insertOne, exchanges.insertMany],
      metrics: { rows: ["Fewer on reads"], trips: ["1"], conns: ["—"] },
      board: {
        mode: "columns",
        prompt: "No index, one index, many indexes",
        columns: [
          { id: "none", label: "No index" },
          { id: "one", label: "One index" },
          { id: "many", label: "Many indexes (12)" },
        ],
        cards: [
          { id: "n1", text: "Full scan: slow as table grows", col: "none" },
          { id: "n2", text: "Cheapest: one table write", col: "none" },
          { id: "n3", text: "Table only", col: "none" },
          { id: "n4", text: "Tiny tables, bulk loads", col: "none" },
          { id: "o1", text: "Fast on its columns", col: "one" },
          { id: "o2", text: "One more tree to update", col: "one" },
          { id: "o3", text: "One extra sorted copy", col: "one" },
          { id: "o4", text: "Selective, read-heavy columns", col: "one" },
          { id: "m1", text: "Fast for many query shapes", col: "many" },
          { id: "m2", text: "Each write updates 12 trees", col: "many" },
          { id: "m3", text: "Indexes can outgrow the table", col: "many" },
          { id: "m4", text: "Rarely: drop unused ones", col: "many" },
        ],
        compare: {
          rows: ["Read", "Write", "Storage", "When it fits"],
          reveal: true,
          guided: true,
          notes: [
            "Reads are the reason to index at all.",
            "Write cost is the price. 12 indexes means about 13 writes per insert.",
            "Storage and cache memory go to index pages too.",
            "Check usage (pg_stat_user_indexes) before adding more.",
          ],
          summary: {
            title: "Say it",
            points: [
              "Read-heavy tables earn indexes; write-heavy ones pay for each.",
              "Low-selectivity columns and tiny tables do not benefit.",
              "NoSQL secondary indexes: see sql-vs-nosql-modeling.",
            ],
          },
        },
      },
    }),
    base({
      short: "Diagnose",
      tag: "TECHNIQUE",
      title: "Ask the database what it did, then ask it less",
      simChapters: [
        {
          label: "Read the plan",
          instruction:
            "Step through 8 frames. Read the node (Seq Scan, Index Scan, Index Only Scan, Bitmap), the cost in arbitrary units, and estimated against actual rows and loops.",
          sim: EXPLAIN_SIM,
        },
        {
          label: "N+1 and paging",
          instruction:
            "Step through 8 frames. First 1 query for 50 orders plus 50 for their items, then batched into 2. Then OFFSET reading and discarding skipped rows against keyset reading only the page.",
          sim: PAGING_SIM,
        },
        {
          label: "Query playback",
          instruction:
            "Predict which three orders dispatch will see. Follow the sort and page cut, then change the direction or offset.",
          sim: ORDER_PAGE_SIM,
        },
      ],
      text: [
        "Start from the slow query log or pg_stat_statements, then run <code>EXPLAIN</code>. Plain EXPLAIN estimates; <b>EXPLAIN ANALYZE runs the query</b>, so wrap writes in BEGIN and ROLLBACK. A Seq Scan on a small table or a 90% filter is correct, not a bug.",
        "<b>N+1</b>: 51 round trips; batch with a join or an IN list to get 2. <b>OFFSET</b> reads and discards every skipped row; <b>keyset</b> (WHERE id &lt; last LIMIT n, with an index) reads only n, with no jump-to-page. For DataLoader in GraphQL, see api-communication-fundamentals.",
      ],
      learned: 5,
      metrics: { rows: ["Estimated vs actual"], trips: ["51 → 2"], conns: ["—"] },
    }),
    base({
      short: "Pool",
      tag: "TECHNIQUE",
      title: "Connections are scarce: reuse a bounded pool",
      text: [
        "Opening a connection is expensive, and Postgres defaults to <b>max_connections = 100</b>, each a server process (illustrative). So apps reuse a <b>pool</b>. Rule: <b>instances x pool size &lt;= max</b>, with headroom.",
        "Needed concurrency is about <b>throughput x query time</b>: 500 req/s x 20 ms = 10 connections per pod. A full pool makes requests wait.",
        "Try each switch. At scale use an external pooler (PgBouncer, RDS Proxy): it shares few server connections among many clients but adds no capacity. A bigger pool never fixes a slow query.",
      ],
      learned: 5,
      metrics: { rows: ["—"], trips: ["—"], conns: ["Instances × pool ≤ max"] },
      sim: POOL_SIM,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Right fix, right order",
      compare: {
        subject: "The orders database",
        question: "What does the measurement say, and what is the cheapest fix?",
        cases: [
          {
            title: "Filter on a non-leading column",
            signal: "Seq Scan despite an index",
            bestFit: "Index led by that column",
            situation: "Index (a, b) exists, but the query filters on b alone.",
            rationale: "A composite index seeks only on its leftmost prefix. Accept one more tree to update on every write.",
            reconsider: "If a is rarely queried, reorder to (b, a) instead of adding a second index.",
            exchange: exchanges.indexScan,
          },
          {
            title: "List endpoint does 1 + N",
            signal: "51 queries per page",
            bestFit: "Batch with IN or a join",
            situation: "The orders page runs one query per order for its items.",
            rationale: "Fast queries still cost 51 round trips. Accept a bigger result set; index the foreign key.",
            reconsider: "If the items rarely change, cache them after batching.",
            exchange: exchanges.batched,
          },
          {
            title: "Offset page 50,000 is slow",
            signal: "Rows read grow with the page",
            bestFit: "Keyset pagination",
            situation: "The admin list uses OFFSET 1,000,000 LIMIT 20.",
            rationale:
              "OFFSET reads and discards every skipped row; a replica copies the same slow query. Accept no jump-to-page.",
            reconsider: "If users truly need page numbers, cap how deep they can go.",
            exchange: exchanges.keyset,
          },
          {
            title: "Connection errors after autoscale",
            signal: "Pods × pool above max",
            bestFit: "Cap pools + PgBouncer",
            situation: "50 pods × pool 20 = 1,000 connections against max 100.",
            rationale: "A bigger pool makes it worse. A pooler stops refusals. Accept one more hop to run and monitor.",
            reconsider: "If queries are slow, the pool fills anyway: fix the queries first.",
            exchange: exchanges.pooler,
          },
        ],
      },
      text: [
        "Measure first, then change one thing. Slow query order: <b>index or rewrite</b>, <b>batch</b>, <b>cache</b>, then <b>replicas</b> or <b>sharding</b>. Connection errors: fix the <b>pool</b> first.",
        "Select each situation and name the cost. A write-heavy table with 12 indexes is the opposite case: drop the unused ones first.",
      ],
      learned: 6,
      metrics: { rows: ["Measured"], trips: ["Batched"], conns: ["Capped"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "How did you find the problem?",
          example:
            "pg_stat_statements pointed at the orders query. EXPLAIN ANALYZE showed a Seq Scan reading 1,000,000 rows for 48 results, with estimates far from actuals.",
          reasoning:
            "Plain EXPLAIN only estimates; EXPLAIN ANALYZE runs the query, so wrap writes in BEGIN and ROLLBACK. A Seq Scan on a tiny table is correct, not a bug.",
        },
        {
          label: "Decision",
          question: "Which index would you add?",
          example: "WHERE customer_id = 7 AND created_at > now() - interval '30 days'.",
          reasoning:
            "A composite index on (customer_id, created_at): equality column first, range last. INCLUDE the selected columns for an Index Only Scan if the query is hot.",
        },
        {
          label: "Change the choice",
          question: "What if the table is write-heavy, or the errors are connections?",
          example: "Inserts update 12 indexes; separately, 50 pods × pool 20 exceed max 100.",
          reasoning:
            "Drop unused indexes before adding any. For connections, keep instances × pool under max and use PgBouncer; a bigger pool never fixes a slow query.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“An index is a sorted copy of columns pointing to rows, so lookups cost log n, not n. Composite indexes follow the leftmost prefix, equality columns first. Each index costs writes and storage.”",
          reasoning:
            "Add the method: “I check EXPLAIN ANALYZE, fix N+1 by batching, use keyset not OFFSET, and keep instances × pool under max connections.” Next: replication and sharding.",
        },
      ],
      text: [
        "“An index is a sorted copy of columns pointing to rows, so lookups cost log n, not n. Composite indexes follow the leftmost prefix, equality columns first. Each index costs writes and storage.”",
        "“I check EXPLAIN ANALYZE, fix N+1 by batching, use keyset not OFFSET, and keep instances × pool under max connections. Replicas and sharding come later.”",
      ],
      learned: 6,
      metrics: { rows: ["~4", "good"], trips: ["2", "good"], conns: ["90 of 100", "good"] },
    }),
  ],
};
