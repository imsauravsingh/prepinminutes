import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Database indexing, query optimization and connection pooling. The candidate leaves able to say how an index speeds a lookup,
 * which composite index serves which query, how to read EXPLAIN, how to fix N+1 and deep OFFSET, and how to size a pool.
 * Engines per step: 1 diagram + focus · 2 PrepSim trace (index x query matrix; live switches are exclusive, so a trace) ·
 * 3 Board columns · 4 PrepSim trace · 5 PrepSim trace · 6 PrepSim live · 7 Board pick · 8 Board flip.
 * All numbers and timings are illustrative. Postgres is the reference engine; MySQL InnoDB is similar.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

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
  nodes: [
    { id: "q", label: "Query", sub: "WHERE id = 42", shape: "laptop", color: "client", u: 0, v: 0 },
    { id: "tbl", label: "Table", sub: "1,000,000 rows", shape: "cyl", color: "db", u: 2, v: 8 },
    { id: "idx", label: "B-tree index", sub: "sorted keys", shape: "hex", color: "cache", u: 8, v: 2 },
    { id: "leaf", label: "Sorted leaves", sub: "linked in order", shape: "cyl", color: "cache", u: 12, v: 6 },
  ],
  links: [
    { a: "q", b: "tbl" },
    { a: "q", b: "idx" },
    { a: "idx", b: "tbl" },
    { a: "idx", b: "leaf" },
  ],
  metricsSpec: [{ id: "rows", label: "Rows read", icon: "gauge" }],
  learn: [
    "Say an index is a sorted copy of some columns pointing to rows, and why lookups grow with log n",
    "Apply leftmost prefix, put equality before range, and know what covering means and what indexes cost",
    "Read a plan: Seq Scan, Index Scan, Index Only Scan, estimates vs actuals, and that ANALYZE runs the query",
    "Fix N+1 with batching and deep OFFSET with keyset pagination",
    "Size a pool so instances x pool stays under max connections",
    "Pick the right first fix for a slow query or load symptom",
  ],
  steps: [
    base({
      short: "B-tree",
      tag: "PROBLEM",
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
      sim: INDEX_LAB_SIM,
    }),
    base({
      short: "Index cost",
      tag: "TECHNIQUE",
      title: "Every index is paid for on writes",
      text: [
        "Reveal each row. <b>Read-heavy tables earn indexes; write-heavy ones pay for each.</b> Every insert and delete changes every index. An update does too, unless it leaves the indexed columns alone.",
        "Indexes also take storage and memory. Do not index a <b>low-selectivity</b> column (a boolean, a status with 3 values): the planner scans anyway. Skip <b>tiny tables</b>. A rare value can earn a partial index.",
        "Primary and unique keys get an index automatically. Index foreign keys you join on.",
      ],
      learned: 3,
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
      short: "EXPLAIN",
      tag: "TECHNIQUE",
      title: "Ask the database what it did",
      text: [
        "<b>8 frames</b>, press the arrow. Start from the slow query log or pg_stat_statements, then run <code>EXPLAIN</code>. Postgres syntax; MySQL EXPLAIN reads similarly.",
        "Read the <b>node</b> (Seq Scan, Index Scan, Index Only Scan, Bitmap), the <b>cost</b> (arbitrary units), and <b>estimated vs actual rows</b> and loops.",
        "Plain EXPLAIN estimates. <b>EXPLAIN ANALYZE runs the query</b>, so wrap writes in BEGIN and ROLLBACK. A Seq Scan on a small table or a 90% filter is correct, not a bug.",
      ],
      learned: 4,
      sim: EXPLAIN_SIM,
    }),
    base({
      short: "N+1 / paging",
      tag: "SOLUTION",
      title: "Fewer queries, and no skipped rows",
      text: [
        "<b>8 frames</b>, press the arrow. First <b>N+1</b>: 1 query for 50 orders plus 50 for their items is 51 round trips. Batch with a join or an IN list to get 2.",
        "Then pagination. <b>OFFSET</b> is not cheap: the database reads and discards every skipped row. <b>Keyset</b> (WHERE id &lt; last LIMIT n, with an index) reads only n.",
        "Keyset has no jump-to-page and needs a unique, stable sort key. For N+1 in GraphQL (DataLoader), see api-communication-fundamentals.",
      ],
      learned: 5,
      sim: PAGING_SIM,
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
      sim: POOL_SIM,
    }),
    base({
      short: "Pick the fix",
      tag: "SOLUTION",
      title: "Right fix, right order",
      text: [
        "Measure first, then change one thing. Pick a scenario, decide, then read the verdict. Slow query order: <b>index or rewrite</b>, <b>batch</b>, <b>cache</b>, then <b>replicas</b> or <b>sharding</b>. Connection errors: fix the <b>pool</b> first.",
        "Each fix has a cost. Name it when you answer.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "prefix",
            label: "Filter on a non-leading column",
            rows: [
              ["Tempting", "Index every column", "bad"],
              ["Better", "Index leading with the filtered column", "good"],
              ["Cost accepted", "One more tree to update on every write"],
            ],
            verdict:
              "Index (a, b) cannot seek on b alone. Add one led by b, or reorder if a is rarely used. Cost: extra write work. Check with EXPLAIN.",
          },
          {
            id: "n1",
            label: "List endpoint does 1 + N queries",
            rows: [
              ["Tempting", "Make each item query faster", "bad"],
              ["Better", "Batch with IN or join; index the foreign key", "good"],
              ["Cost accepted", "A bigger result set and a code change"],
            ],
            verdict:
              "Fast queries still cost 51 round trips. Batching makes 2. Cost: larger responses. Caching each item is a later fallback.",
          },
          {
            id: "offset",
            label: "Offset page 50,000 is slow",
            rows: [
              ["Tempting", "Add a read replica (see replication topic)", "bad"],
              ["Better", "Keyset pagination on an indexed unique key", "good"],
              ["Cost accepted", "No jump-to-page; needs a stable sort key"],
            ],
            verdict:
              "OFFSET reads and discards about 1,000,000 rows (20 per page). A replica copies the same slow query. Keyset reads only the page. Cost: no random page jumps.",
          },
          {
            id: "pool",
            label: "Connection errors after autoscale",
            rows: [
              ["Tempting", "Raise pool size per pod", "bad"],
              ["Better", "Cap pods x pool under max, add PgBouncer", "good"],
              ["Cost accepted", "One more hop to run and monitor"],
            ],
            verdict:
              "50 pods x pool 20 is 1,000 vs max 100. A bigger pool makes it worse. A pooler stops refusals; it does not add capacity. Cost: another component.",
          },
          {
            id: "writes",
            label: "Write-heavy table with 12 indexes",
            rows: [
              ["Tempting", "Shard the table (see sharding topic)", "bad"],
              ["Better", "Drop unused indexes, keep the selective few", "good"],
              ["Cost accepted", "Some reads get slower; verify usage first"],
            ],
            verdict:
              "Each write updates 12 trees. Dropping unused indexes is cheapest. Cost: a few reads may slow. Sharding is for later.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        "<b>Say it:</b> An index is a sorted copy of columns pointing to rows, so lookups cost log n, not n. Composite indexes follow the leftmost prefix, equality columns first. Each index costs writes and storage. I check EXPLAIN, fix N+1 by batching, use keyset not OFFSET, and keep instances x pool under max connections.",
        "Next: replication and sharding for when one database is not enough.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Leftmost prefix",
            back: "Index (a, b) serves a, and a with b. Not b alone. Equality columns first, range last.",
          },
          {
            id: "f2",
            text: "2. Covering index",
            back: "INCLUDE the selected columns: Index Only Scan, no heap fetches (recent changes still visit).",
          },
          {
            id: "f3",
            text: "3. Index cost",
            back: "Every write updates every index, and each takes storage. Skip tiny tables and low-selectivity columns.",
          },
          {
            id: "f4",
            text: "4. EXPLAIN nodes",
            back: "Seq Scan reads all. Index Scan seeks. Index Only Scan skips the table. ANALYZE runs the query.",
          },
          {
            id: "f5",
            text: "5. N+1",
            back: "1 + N queries from a loop. Fix by batching with IN or a join: 2 queries.",
          },
          {
            id: "f6",
            text: "6. Keyset pagination",
            back: "WHERE id < last LIMIT n reads n rows. No jump-to-page; needs a unique stable key.",
          },
          {
            id: "f7",
            text: "7. Pool sizing",
            back: "Instances x pool <= max_connections. Concurrency is about throughput x query time. Use PgBouncer at scale.",
          },
          {
            id: "f8",
            text: "8. 30-second answer",
            back: "Measure with EXPLAIN. Index or rewrite, batch, cache, pool. Replicas and sharding come later: see those topics.",
          },
        ],
      },
    }),
  ],
};
