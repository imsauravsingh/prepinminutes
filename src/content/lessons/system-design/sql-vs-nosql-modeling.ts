import type { Lesson, LessonFlow } from "@/components/lessons/types";
import type { DatabaseLesson, DatabaseTable } from "@/components/database/types";
import type { LiveSim } from "@/components/sim/types";
import { dbCompareScene, documentScene, relationalScene } from "./workflows/dbmodel";

/*
 * Relational vs NoSQL & Access Patterns (FND006).
 * Engines per step: 1 PrepDB (join) · 2 PrepDB · 3 columns · 4 diagram (focus: queries, keys, copy) ·
 * 5 PrepSim live · 6 diagram (focus: one transaction, relational failure, denormalised failure, fixes) · 7 pick · 8 flip.
 * No rules module. Product names are examples only. All numbers are illustrative (see sql-vs-nosql-modeling.check.mjs).
 */

type Cells = (string | number)[];
const shop = (
  mark: { users?: string[]; orders?: string[]; order_items?: string[] },
  answer: [id: string, ...Cells][],
): DatabaseTable[] => [
  {
    name: "users",
    columns: ["id", "name"],
    rows: [
      ["u1", 1, "Ana"],
      ["u2", 2, "Ben"],
    ].map(([id, ...cells]) => ({ id: String(id), cells })),
    highlighted: mark.users,
  },
  {
    name: "orders",
    columns: ["id", "user_id"],
    rows: [
      ["o7", 7, 1],
      ["o8", 8, 2],
      ["o9", 9, 1],
    ].map(([id, ...cells]) => ({ id: String(id), cells })),
    highlighted: mark.orders,
  },
  {
    name: "order_items",
    columns: ["order_id", "item"],
    rows: [
      ["i1", 7, "book"],
      ["i2", 7, "pen"],
      ["i3", 8, "mug"],
      ["i4", 9, "lamp"],
    ].map(([id, ...cells]) => ({ id: String(id), cells })),
    highlighted: mark.order_items,
  },
  { name: "answer", role: "result", columns: ["name", "order", "item"], rows: answer.map(([id, ...cells]) => ({ id, cells })) },
];
const ASK = "-- Ana's orders, with their items";

/** Step 1: one join, built one table at a time. This is the logical order; the planner may read the tables in another. */
export const JOIN_DB: DatabaseLesson = {
  kind: "database",
  title: "Ana's orders, with their items",
  scenarios: [
    {
      title: "One question, three tables",
      frames: [
        {
          label: "Three tables",
          sql: ASK,
          note: "Each fact is stored once. Ana's name is in one row of users, not copied into every order.",
          tables: shop({}, []),
        },
        {
          label: "Follow the keys",
          sql: ASK,
          note: "user_id in orders points at one row in users. order_id in order_items points at one order in the same way.",
          tables: shop({ users: ["u1"], orders: ["o7", "o9"], order_items: ["i1", "i2", "i4"] }, []),
          callouts: [
            { at: "orders", text: "foreign key: user_id" },
            { at: "order_items", text: "foreign key: order_id" },
          ],
        },
        {
          label: "Find Ana",
          sql: `${ASK}\nSELECT u.name\nFROM users u\nWHERE u.name = 'Ana';`,
          note: "Start with the one row in users that matches.",
          tables: shop({ users: ["u1"] }, [["r1", "Ana", "", ""]]),
          flights: [{ from: "users/u1", to: "answer/r1" }],
        },
        {
          label: "Join orders",
          sql: `${ASK}\nSELECT u.name, o.id\nFROM users u\nJOIN orders o ON o.user_id = u.id\nWHERE u.name = 'Ana';`,
          note: "Orders 7 and 9 carry her user_id, so one row becomes two. Order 8 belongs to Ben and stays behind.",
          tables: shop({ orders: ["o7", "o9"] }, [
            ["r1", "Ana", 7, ""],
            ["r3", "Ana", 9, ""],
          ]),
          flights: [
            { from: "orders/o7", to: "answer/r1" },
            { from: "orders/o9", to: "answer/r3" },
          ],
        },
        {
          label: "Join items",
          sql: `${ASK}\nSELECT u.name, o.id, i.item\nFROM users u\nJOIN orders o ON o.user_id = u.id\nJOIN order_items i ON i.order_id = o.id\nWHERE u.name = 'Ana';`,
          note: "Order 7 has two items, so it appears twice in the answer. The stored tables have not changed.",
          tables: shop({ order_items: ["i1", "i2", "i4"] }, [
            ["r1", "Ana", 7, "book"],
            ["r2", "Ana", 7, "pen"],
            ["r3", "Ana", 9, "lamp"],
          ]),
          flights: [
            { from: "order_items/i1", to: "answer/r1" },
            { from: "order_items/i2", to: "answer/r2" },
            { from: "order_items/i4", to: "answer/r3" },
          ],
          callouts: [{ at: "answer", text: "3 tables → 1 answer", tone: "ok" }],
        },
      ],
    },
  ],
};

const balances = (name: string, a?: number, b?: number, extra: Partial<DatabaseTable> = {}): DatabaseTable => ({
  name,
  columns: ["account", "balance"],
  rows: [...(a === undefined ? [] : [{ id: "a", cells: ["A", a] }]), ...(b === undefined ? [] : [{ id: "b", cells: ["B", b] }])],
  ...extra,
});
const TX = "transaction";
const tx = (a?: number, b?: number, wrong?: string[]) => balances(TX, a, b, { role: "session", wrong });
const DEBIT = "UPDATE accounts SET balance = balance - 30 WHERE id = 'A';";
const CREDIT = "UPDATE accounts SET balance = balance + 30 WHERE id = 'B';";

/**
 * Step 2: a transfer of 30 from A to B that commits, then a second one that fails at the credit.
 * The stored table always totals 150: both changes reach it together, or neither does.
 */
export const TRANSFER_DB: DatabaseLesson = {
  kind: "database",
  title: "Transfer of 30 from A to B",
  scenarios: [
    {
      title: "Both writes work",
      frames: [
        {
          label: "Before",
          sql: "-- Move 30 from A to B",
          note: "A has 100 and B has 50, so 150 in all. Moving 30 takes two writes, a debit and a credit.",
          tables: [tx(), balances("accounts", 100, 50)],
        },
        {
          label: "Begin",
          sql: "BEGIN;",
          note: "The database opens a transaction. Writes made now count only if the transaction commits.",
          tables: [tx(), balances("accounts", 100, 50)],
          callouts: [{ at: TX, text: "open" }],
        },
        {
          label: "Debit A",
          sql: `BEGIN;\n${DEBIT}`,
          note: "Inside the transaction A drops to 70. The 30 has not reached B yet, and the stored table has not changed.",
          tables: [tx(70), balances("accounts", 100, 50)],
          flights: [{ from: "accounts/a", to: `${TX}/a` }],
          callouts: [{ at: TX, text: "30 not in B yet", tone: "warn" }],
        },
        {
          label: "Credit B",
          sql: `BEGIN;\n${DEBIT}\n${CREDIT}`,
          note: "B rises to 80. Both changes are ready, and still only this transaction sees them.",
          tables: [tx(70, 80), balances("accounts", 100, 50)],
          flights: [{ from: "accounts/b", to: `${TX}/b` }],
        },
        {
          label: "Commit",
          sql: `BEGIN;\n${DEBIT}\n${CREDIT}\nCOMMIT;`,
          note: "Both changes become permanent together. A has 70, B has 80, and the total is still 150.",
          tables: [tx(), balances("accounts", 70, 80)],
          flights: [
            { from: `${TX}/a`, to: "accounts/a" },
            { from: `${TX}/b`, to: "accounts/b" },
          ],
          callouts: [{ at: "accounts", text: "70 + 80 = 150", tone: "ok" }],
        },
      ],
    },
    {
      title: "The credit fails",
      frames: [
        {
          label: "Begin",
          sql: "BEGIN;",
          note: "Another transfer of 30 from A to B. A has 70 and B has 80.",
          tables: [tx(), balances("accounts", 70, 80)],
          callouts: [{ at: TX, text: "open" }],
        },
        {
          label: "Debit A",
          sql: `BEGIN;\n${DEBIT}`,
          note: "Inside the transaction A drops to 40, exactly as before.",
          tables: [tx(40), balances("accounts", 70, 80)],
          flights: [{ from: "accounts/a", to: `${TX}/a` }],
          callouts: [{ at: TX, text: "30 not in B yet", tone: "warn" }],
        },
        {
          label: "Credit fails",
          sql: `BEGIN;\n${DEBIT}\n${CREDIT} -- ERROR`,
          note: "The credit fails, for example because a check on B rejects it. Committing now would lose the 30.",
          tables: [tx(40, undefined, ["a"]), balances("accounts", 70, 80)],
          callouts: [{ at: TX, text: "half a transfer", tone: "warn" }],
        },
        {
          label: "Roll back",
          sql: "ROLLBACK;",
          note: "The debit is undone. The stored table never changed, so no money was lost. That is atomicity.",
          tables: [tx(), balances("accounts", 70, 80)],
          callouts: [{ at: "accounts", text: "70 + 80 = 150", tone: "ok" }],
        },
      ],
    },
  ],
};

/**
 * Step 5: 100 requests over 4 partitions. Each partition can take about 40% of all traffic before it throttles.
 * Partition 1 is the busiest in every case, so one counter tracks it. Baseline (no switch): key = order_id, an even 25% each.
 */
export const PARTITION_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Four partitions, one partition key (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "clients", label: "Clients", color: "client" },
    { id: "p1", label: "Partition 1", color: "db" },
    { id: "p2", label: "Partition 2", color: "db" },
    { id: "p3", label: "Partition 3", color: "db" },
    { id: "p4", label: "Partition 4", color: "db" },
  ],
  paths: [
    { id: "ok1", label: "Partition 1: served", weight: 25, hops: ["clients", "p1"], ms: 40, tone: "good" },
    { id: "hot1", label: "Partition 1: throttled", weight: 0, hops: ["clients", "p1"], ms: 300, tone: "bad" },
    { id: "ok2", label: "Partition 2: served", weight: 25, hops: ["clients", "p2"], ms: 40, tone: "good" },
    { id: "ok3", label: "Partition 3: served", weight: 25, hops: ["clients", "p3"], ms: 40, tone: "good" },
    { id: "ok4", label: "Partition 4: served", weight: 25, hops: ["clients", "p4"], ms: 40, tone: "good" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Busiest partition", value: { path: ["ok1", "hot1"], as: "pct" }, warnAbove: 40 },
    { label: "Throttled", value: { path: "hot1", as: "pct" }, warnAbove: 5 },
    { label: "Avg latency", value: "avg", warnAbove: 80 },
  ],
  switches: [
    {
      id: "country",
      label: "Key: country",
      help: "Everything off: the key is order_id, so every order lands on a partition by its own id and each partition gets about 25%, an even split. Each partition can take about 40% before it throttles. Press play or a switch to fill the counters, then compare.",
      weights: { ok1: 40, hot1: 20, ok2: 20, ok3: 12, ok4: 8 },
      note: "Few distinct values and one big country: partition 1 takes <b>60%</b> against an even 25%. It can only serve 40%, so <b>20%</b> of requests are throttled and average latency rises to <b>92 ms</b>. That is a low-cardinality key. The fix is a key with many more values, not a bigger box.",
    },
    {
      id: "product",
      label: "Key: product_id",
      weights: { ok1: 35, hot1: 0, ok2: 25, ok3: 22, ok4: 18 },
      note: "Many products, some more popular than others: the busiest partition takes <b>35%</b>. That is under the 40% limit, so nothing throttles. A skewed key can look fine on a normal day.",
    },
    {
      id: "flashproduct",
      label: "Flash sale + product_id",
      weights: { ok1: 40, hot1: 35, ok2: 12, ok3: 7, ok4: 6 },
      note: "One product goes viral and all its traffic lands on one partition: <b>75%</b> against a 40% limit. <b>35%</b> of requests are throttled and average latency rises to <b>131 ms</b>. A bigger box does not fix it. Use a higher-cardinality key, or add a suffix to the key to spread one hot item (reads then gather every suffix).",
    },
    {
      id: "flashorder",
      label: "Flash sale + order_id",
      weights: { ok1: 25, hot1: 0, ok2: 25, ok3: 25, ok4: 25 },
      note: "Same sale, but the key is order_id: every order has its own id, so the load stays at <b>25%</b> each and nothing throttles. The catch: the key must still match your read queries, and 'all orders for this product' is no longer one read.",
    },
  ],
};

/* Step 4 views (queries, keys, copy) */
const QUERY_FLOWS: LessonFlow[] = [
  { from: "qapp", to: "byid", kind: "request", count: 1, speed: 0.4, label: "order by id" },
  { from: "qapp", to: "byuser", kind: "request", count: 1, speed: 0.4, label: "user's orders" },
  { from: "qapp", to: "bystatus", kind: "slow", count: 1, speed: 0.4, label: "by status" },
];
const KEY_FLOWS: LessonFlow[] = [
  { from: "qapp", to: "byid", kind: "lookup", count: 1, speed: 0.5 },
  { from: "qapp", to: "byuser", kind: "lookup", count: 1, speed: 0.5 },
  { from: "qapp", to: "bystatus", kind: "slow", count: 1, speed: 0.4 },
];

export const sqlNosqlLesson: Lesson = {
  slug: "sql-vs-nosql-modeling",
  title: "Relational vs NoSQL & Access Patterns",
  subtitle: "Start from the queries, not the brand: what each kind of store is good at, and what you give up for it.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    // Step 4: the same order stored for different queries
    { id: "qapp", label: "App", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "byid", label: "orders\nby id", shape: "cyl", color: "db", icon: "key", u: 9, v: -2, size: 0.95 },
    { id: "byuser", label: "orders\nby user", shape: "cyl", color: "db", icon: "users", u: 12, v: 4, size: 0.95 },
    { id: "bystatus", label: "orders\nby status", shape: "cyl", color: "db", icon: "layers", u: 15, v: 10, size: 0.95 },
    // Step 6: two copies of one order
    { id: "wapp", label: "App", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "word", label: "orders", shape: "cyl", color: "db", icon: "db", u: 10, v: 0, size: 0.95 },
    { id: "wlist", label: "user's\norder list", shape: "cyl", color: "db", icon: "layers", u: 10, v: 8, size: 0.95 },
  ],
  links: [
    {
      a: "qapp",
      b: "byid",
      via: [
        [5, 4],
        [5, -2],
      ],
    },
    { a: "qapp", b: "byuser" },
    {
      a: "qapp",
      b: "bystatus",
      via: [
        [5, 4],
        [5, 10],
      ],
    },
    {
      a: "wapp",
      b: "word",
      via: [
        [5, 4],
        [5, 0],
      ],
    },
    {
      a: "wapp",
      b: "wlist",
      via: [
        [5, 4],
        [5, 8],
      ],
    },
  ],
  metricsSpec: [
    { id: "copies", label: "Copies of an order", icon: "layers" },
    { id: "newq", label: "A new query later", icon: "gauge" },
    { id: "together", label: "Both writes together", icon: "heart" },
  ],
  learn: [
    "Tables, keys and joins",
    "Transactions: all or nothing",
    "The four NoSQL families",
    "Model from the queries",
    "Partition keys and hot partitions",
    "Copies, trade-offs and choosing a store",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "Same orders, two ways to store them",
      show: [],
      metrics: {},
      text: ["A food app stores orders. Watch tables and documents answer the same questions."],
      overview: {
        tone: "light",
        title: "Do you store data once and join, or shape it for the question?",
        context: "One food app, the same orders and questions. One lane keeps tables linked by id. The other keeps one document per order.",
        stages: [],
        workflow: [
          { name: "Compare", what: "The same orders in tables and in documents.", scene: dbCompareScene },
          { name: "Relational", what: "Tables and joins. Ask a planned and an unplanned question.", scene: relationalScene },
          { name: "NoSQL", what: "One document per order. Same two questions.", scene: documentScene },
        ],
      },
      learned: 1,
    },
    {
      short: "Relational",
      tag: "PROBLEM",
      title: "Tables, keys and a join",
      show: [],
      database: JOIN_DB,
      metrics: { copies: ["1", "good"], newq: ["Flexible", "good"], together: ["—"] },
      text: [
        "A <b class='k'>relational</b> database keeps data in tables of rows. Illustrative shop data sits in three: <b>users</b>, <b>orders</b> and <b>order_items</b>. Each fact is stored once.",
        "A <b class='k'>foreign key</b> points from one table to a row in another, and a <b class='k'>join</b> follows those keys when you ask a question. Press Next to build one join row by row.",
        "That gives you three things: one copy of each fact, flexible queries you did not plan, and transactions across several rows (next step).",
      ],
      note: {
        type: "insight",
        title: "WHY IT IS THE DEFAULT",
        text: "When you do not yet know the queries, a relational database lets you ask almost any question later. Start here unless the queries say otherwise.",
      },
      changed: ["Three tables hold each fact once", "A join answers a question nobody planned for"],
      learned: 1,
    },
    {
      short: "Transaction",
      tag: "TECHNIQUE",
      title: "A transaction: all writes happen or none",
      show: [],
      metrics: {},
      text: [
        "Moving money is two writes: debit A, credit B. If the credit fails after the debit, money has vanished. A <b class='k'>transaction</b> groups the two so they both happen or neither does.",
        "Press Next to follow the rows. In the first run both writes work and commit together. In the second the credit fails and everything is rolled back. The stored table totals 150 at every step. Numbers are illustrative.",
      ],
      database: TRANSFER_DB,
      note: {
        type: "tip",
        title: "ACID, NAMED ONCE",
        text: "All-or-nothing is the A (atomicity) in ACID. Isolation levels and locking are a later topic. Many NoSQL stores offer transactions too, often limited in scope: check the one you use. The cost: joins get slower as tables grow and much harder across machines, and transactions hold locks and coordinate, which caps write throughput.",
      },
      learned: 2,
    },
    {
      short: "NoSQL families",
      tag: "TECHNIQUE",
      title: "Four NoSQL families",
      show: [],
      metrics: {},
      text: [
        "NoSQL means <b class='k'>not only relational</b>. It is four families, each shaped for one way of reading data. Products named here are examples only.",
        "Press <b>Next</b> to go row by row. Then match: <b>sessions by id</b>, <b>a product catalog with varying fields</b>, <b>time-ordered events by device</b>, <b>friends of friends</b>.",
      ],
      board: {
        mode: "columns",
        prompt: "Key-value vs document vs wide-column vs graph",
        compare: {
          rows: ["Data shape", "Example", "Typical use", "Main weakness"],
          reveal: true,
          guided: true,
          notes: [
            "Key-value maps one key to one value. A document store holds self-contained nested records. Wide-column groups rows under a partition key and sorts them. A graph stores things and the links between them.",
            "Examples only: Redis or DynamoDB for key-value, MongoDB for documents, Cassandra for wide-column, Neo4j for graphs. Redis here is a store; caching is its own lesson.",
            "Sessions by id fit key-value. A product catalog with varying fields fits documents. Time-ordered events by device fit wide-column. Friends of friends fits a graph.",
            "Each family is fast for the queries it was built around and weak outside them. Check the one you pick against your list of queries.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Key-value</b> for lookups by id. <b>Document</b> for nested records read whole.",
              "<b>Wide-column</b> for huge time-ordered writes by partition. <b>Graph</b> for multi-hop links.",
              "Each is strong on its designed queries and weak elsewhere.",
            ],
          },
        },
        columns: [
          { id: "kv", label: "Key-value" },
          { id: "doc", label: "Document" },
          { id: "wide", label: "Wide-column" },
          { id: "graph", label: "Graph" },
        ],
        cards: [
          { id: "kv1", text: "One key, one value", col: "kv" },
          { id: "kv2", text: "Redis, DynamoDB", col: "kv" },
          { id: "kv3", text: "Sessions, counters by id", col: "kv", tone: "good" },
          { id: "kv4", text: "Weak beyond lookups by key", col: "kv", tone: "bad" },
          { id: "d1", text: "Nested, self-contained records", col: "doc" },
          { id: "d2", text: "MongoDB", col: "doc" },
          { id: "d3", text: "Catalog with varying fields", col: "doc", tone: "good" },
          { id: "d4", text: "Shared data gets copied", col: "doc", tone: "bad" },
          { id: "w1", text: "Rows under a partition key, sorted", col: "wide" },
          { id: "w2", text: "Cassandra", col: "wide" },
          { id: "w3", text: "Time-ordered events by device", col: "wide", tone: "good" },
          { id: "w4", text: "Queries must follow the key design", col: "wide", tone: "bad" },
          { id: "g1", text: "Things and links between them", col: "graph" },
          { id: "g2", text: "Neo4j", col: "graph" },
          { id: "g3", text: "Friends of friends", col: "graph", tone: "good" },
          { id: "g4", text: "Weak at plain lookups and bulk scans", col: "graph", tone: "bad" },
        ],
      },
      note: {
        type: "tip",
        title: "ONE LINE, NOT A MENU",
        text: "Do not recite products. Say the data shape and the query it fits, then name one product as an example.",
      },
      learned: 3,
    },
    {
      short: "Access patterns",
      tag: "TECHNIQUE",
      title: "Model from the queries",
      show: ["qapp", "byid", "byuser", "bystatus"],
      state: { qapp: "ok", byid: "ok", byuser: "ok", bystatus: "ok" },
      flows: QUERY_FLOWS,
      focus: [
        {
          id: "queries",
          label: "1 · Three queries",
          view: {
            flows: QUERY_FLOWS,
            metrics: { copies: ["1", "good"], newq: ["—"], together: ["—"] },
          },
          text: "First write down the queries: get an order by id, list a user's orders newest first, list orders by status.",
        },
        {
          id: "keys",
          label: "2 · A key each",
          view: {
            flows: KEY_FLOWS,
            badges: {
              byid: { text: "key: order_id", tone: "good", icon: "key" },
              byuser: { text: "key: user_id + time", tone: "good", icon: "key" },
              bystatus: { text: "no key path: scan", tone: "bad", icon: "warn" },
            },
            metrics: { copies: ["1", "good"], newq: ["Only designed ones", "warn"], together: ["—"] },
          },
          text: "Give each query a key path. The first two read one place. 'By status' has no key path, so it would scan everything.",
        },
        {
          id: "copy",
          label: "3 · Store it twice",
          view: {
            flows: [
              { from: "qapp", to: "byid", kind: "heavy", count: 1, speed: 0.4, label: "write 1" },
              { from: "qapp", to: "byuser", kind: "heavy", count: 1, speed: 0.4, label: "write 2" },
            ],
            badges: { byuser: { text: "copy", tone: "warn", icon: "layers" } },
            captions: { bystatus: "would need a third copy" },
            metrics: { copies: ["2", "warn"], newq: ["Only designed ones", "warn"], together: ["—"] },
          },
          text: "Store each order twice: once by order_id, once under its user_id sorted by time. Both queries are now one read.",
        },
      ],
      metrics: { copies: ["1", "good"], newq: ["—"], together: ["—"] },
      text: [
        "In key-based NoSQL the order of work flips. List the <b class='k'>queries</b> first, then choose the <b class='k'>keys</b>, then shape the <b class='k'>tables</b>. A query with no key path means a <b class='k'>scan</b>.",
        "Tap the three moments. Storing the same order twice is <b class='k'>denormalisation</b>. It buys one read and no join. It costs more writes (every order is written 2 times) and copies you must keep in sync.",
      ],
      note: {
        type: "insight",
        title: "COMPARE WITH STEP 1",
        text: "Relational: model the things, then ask anything. Key-based NoSQL: model the questions, then the questions you did not plan are slow or need a new copy.",
      },
      changed: ["Each query has a key path", "The order is stored twice"],
      learned: 4,
    },
    {
      short: "Partition key",
      tag: "PROBLEM",
      title: "A good key spreads the load",
      show: [],
      metrics: {},
      text: [
        "Data is split into <b class='k'>partitions</b> and the <b class='k'>partition key</b> decides which one serves a request. With 4 partitions an even split is 25% each. Each partition can take about 40% of all traffic before it throttles. Numbers are illustrative.",
        "Turn on <b>Key: country</b>, then <b>Key: product_id</b>, then the two flash-sale cases. Watch the busiest partition, throttled requests and latency. A <b class='k'>hot partition</b> is one that takes far more than its share.",
      ],
      sim: PARTITION_SIM,
      note: {
        type: "warn",
        title: "THE FIX IS THE KEY",
        text: "Pick a key with many distinct values and put it in your queries. A bigger box does not spread one hot key. The sort key then orders rows inside a partition.",
      },
      learned: 5,
    },
    {
      short: "Copies stay in sync?",
      tag: "PROBLEM",
      title: "Two copies: one transaction or two writes",
      show: ["wapp", "word", "wlist"],
      state: { wapp: "ok", word: "ok", wlist: "ok" },
      captions: { word: "orders table", wlist: "list in same database" },
      flows: [
        { from: "wapp", to: "word", kind: "heavy", count: 1, speed: 0.4, label: "write 1" },
        { from: "wapp", to: "wlist", kind: "heavy", count: 1, speed: 0.4, label: "write 2" },
      ],
      badges: { wapp: { text: "one transaction", tone: "good", icon: "key" } },
      focus: [
        {
          id: "txn",
          label: "1 · One transaction",
          view: {
            flows: [
              { from: "wapp", to: "word", kind: "heavy", count: 1, speed: 0.4, label: "write 1" },
              { from: "wapp", to: "wlist", kind: "heavy", count: 1, speed: 0.4, label: "write 2" },
            ],
            badges: { wapp: { text: "one transaction", tone: "good", icon: "key" } },
            captions: { word: "orders table", wlist: "list in same database" },
            metrics: { copies: ["2", "warn"], newq: ["—"], together: ["Yes", "good"] },
          },
          text: "A relational database can update the orders table and the user's order list inside one transaction.",
        },
        {
          id: "undo",
          label: "2 · Write 2 fails",
          view: {
            state: { wlist: "down" },
            flows: [
              { from: "wapp", to: "word", kind: "heavy", count: 1, speed: 0.4 },
              { from: "wapp", to: "wlist", kind: "fail", count: 1, speed: 0.4, label: "write 2 fails" },
            ],
            badges: {
              wapp: { text: "both undone", tone: "good", icon: "key" },
              word: { text: "rolled back", tone: "good" },
            },
            captions: { word: "orders table", wlist: "list in same database" },
            metrics: { copies: ["2", "warn"], newq: ["—"], together: ["Yes", "good"] },
          },
          text: "If the second write fails, the transaction rolls back the first. Neither copy changed, so they still agree.",
        },
        {
          id: "stale",
          label: "3 · Two separate writes",
          view: {
            state: { wlist: "down" },
            flows: [
              { from: "wapp", to: "word", kind: "heavy", count: 1, speed: 0.4, label: "write 1 ok" },
              { from: "wapp", to: "wlist", kind: "fail", count: 1, speed: 0.4, label: "write 2 fails" },
            ],
            badges: { wlist: { text: "stale copy", tone: "bad", icon: "warn" } },
            captions: { word: "updated", wlist: "separate copy" },
            metrics: { copies: ["2", "warn"], newq: ["—"], together: ["Not by default", "warn"] },
          },
          text: "In a denormalised store the two copies are separate writes. The first stays written and the list is now stale.",
        },
        {
          id: "fix",
          label: "4 · Fix it",
          view: {
            flows: [{ from: "wapp", to: "wlist", kind: "heavy", count: 1, speed: 0.4, label: "retry" }],
            badges: { wapp: { text: "retry or queue", tone: "warn", icon: "rotate" } },
            captions: { word: "updated", wlist: "catching up" },
            metrics: { copies: ["2", "warn"], newq: ["—"], together: ["Your job", "warn"] },
          },
          text: "Your code closes the gap: retry the write, put it on a queue, or accept brief lag if a stale list is harmless.",
        },
      ],
      metrics: { copies: ["2", "warn"], newq: ["—"], together: ["Yes", "good"] },
      text: [
        "An order must update two copies: the orders table and the user's order list. Tap the four moments to see the same failure in a relational database and in a denormalised store.",
        "Relational: one transaction, both writes or neither. Denormalised: two writes, so a failure between them leaves a <b class='k'>stale copy</b>. Fixes are <b>retry</b>, a <b>queue</b>, or <b>accepting brief lag</b>.",
        "Many stores limit transactions to one item or key, or offer them as an option: check the one you use. Isolation levels, replication lag and CAP have their own topics.",
      ],
      note: {
        type: "insight",
        title: "THE COST OF A COPY",
        text: "Denormalising moves the job of keeping copies in sync from the database to your code. Every copy must be worth that.",
      },
      changed: ["One transaction undoes both writes", "Separate writes can leave a stale copy"],
      learned: 6,
    },
    {
      short: "Pick a store",
      tag: "TECHNIQUE",
      title: "Which store for which job?",
      show: [],
      metrics: {},
      text: [
        "Four cases, illustrative. Decide in your head first: what are the queries, and what must stay correct?",
        "Then tap a case. Each answer says what to pick and why the other choices lose. Products are examples only.",
      ],
      board: {
        mode: "pick",
        prompt: "Which store for this one?",
        start: null,
        options: [
          {
            id: "orders",
            label: "Orders and payments",
            rows: [
              ["Case", "Orders, items and payments that link up (illustrative: about 50 orders a second)"],
              ["Pick", "Relational", "good"],
              ["Why", "Joins and a transaction over several rows: charge and order together"],
              ["Not key-value", "No joins; you would rebuild the links in code", "bad"],
              ["Not NoSQL for scale", "That volume is small; relational handles it on one machine with replicas", "bad"],
            ],
            verdict: "Relational. Linked records and multi-row transactions are exactly what it is for.",
          },
          {
            id: "session",
            label: "Sessions and rate limits",
            rows: [
              ["Case", "Short-lived data, always read by one id (illustrative)"],
              ["Pick", "Key-value", "good"],
              ["Why", "One key in, one value out, with no joins needed"],
              ["Not relational", "It works, but you pay for joins and schema you never use", "bad"],
              ["Not graph", "There are no links to walk", "bad"],
            ],
            verdict: "Key-value. The only query is by id, so the simplest shape wins.",
          },
          {
            id: "chat",
            label: "Chat, huge write rate",
            rows: [
              ["Case", "Messages by conversation, newest first, very high write rate (illustrative)"],
              ["Pick", "Wide-column", "good"],
              ["Why", "Known partition key (conversation), time-ordered, append-heavy"],
              ["Not document", "One record per conversation grows without bound", "bad"],
              ["Not relational", "Fine at modest volume; at this rate you shard by conversation anyway", "warn"],
            ],
            verdict: "Wide-column. Partition by conversation, sort by time, and the read is one partition.",
          },
          {
            id: "friends",
            label: "Who do my friends follow?",
            rows: [
              ["Case", "Multi-hop links between people (illustrative)"],
              ["Pick", "Graph", "good"],
              ["Why", "Walking links is the whole job, and each hop stays cheap"],
              ["Not relational", "Possible, but every extra hop is another join", "warn"],
              ["Not key-value", "One lookup per hop, done in your code", "bad"],
            ],
            verdict: "Graph. Multi-hop relationships are where this family earns its place.",
          },
        ],
      },
      note: {
        type: "tip",
        title: "MORE THAN ONE STORE",
        text: "Real systems often use several stores: relational for orders, key-value for sessions, a search index for text. Pick per job, not once per company.",
      },
      learned: 6,
    },
    {
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      show: [],
      metrics: {},
      text: [
        "Say it: I list the queries first, and if I do not know them yet I start relational, because joins and multi-row transactions keep me flexible and safe. If the queries are one key, nested records, time-ordered writes per partition or multi-hop links, I pick key-value, document, wide-column or graph and model from the queries with denormalised copies. I choose a high-cardinality partition key so no partition runs hot, and I accept more writes and copies to keep in sync. Relational scales a long way, NoSQL is not automatically faster, and real systems often use more than one store.",
        "Tap each card to check yourself: the decision tree in order, the three mistakes, then what to mention next.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "t1",
            text: "Tree 1: queries known?",
            sub: "not sure: relational",
            back: "If the queries are not known or may change, choose relational. Joins let you ask new questions later.",
          },
          {
            id: "t2",
            text: "Tree 2: joins or multi-row transactions?",
            sub: "yes: relational",
            back: "If you need joins across tables or a transaction over several rows, choose relational.",
          },
          {
            id: "t3",
            text: "Tree 3: one key lookup?",
            sub: "key-value",
            back: "Always read by one id, such as sessions or counters: key-value.",
          },
          {
            id: "t4",
            text: "Tree 4: self-contained nested records?",
            sub: "document",
            back: "Records read and written whole, with varying fields: document.",
          },
          {
            id: "t5",
            text: "Tree 5: huge time-ordered writes by a known partition?",
            sub: "wide-column",
            back: "Very high write rate, queries always name the partition and read in time order: wide-column.",
          },
          {
            id: "t6",
            text: "Tree 6: multi-hop relationships?",
            sub: "graph",
            back: "Walking links several hops, such as friends of friends: graph.",
          },
          {
            id: "m1",
            text: "Mistake: 'NoSQL because scale'",
            sub: "not a reason alone",
            back: "Scale is not a reason by itself. Name the queries and the data size first. Relational scales a long way on one machine and with read replicas.",
          },
          {
            id: "m2",
            text: "Mistake: 'SQL cannot scale'",
            sub: "it scales differently",
            back: "Relational and NoSQL scale in different ways. NoSQL scale comes from restricting queries by key, and relational limits arrive later than most candidates claim.",
          },
          {
            id: "m3",
            text: "Mistake: choosing before listing queries",
            sub: "queries first",
            back: "A store picked before the queries are listed is a guess. List the queries, then the keys, then pick.",
          },
          {
            id: "s1",
            text: "Say it",
            sub: "4 sentences",
            back: "I list the queries first, and if I do not know them yet I start relational. If they are one key, nested records, time-ordered writes or multi-hop links, I pick key-value, document, wide-column or graph and model from the queries. I choose a high-cardinality partition key so no partition runs hot, and accept the cost of copies. Relational scales a long way, and real systems often use more than one store.",
          },
          {
            id: "n1",
            text: "Mention next: caching",
            sub: "Redis as a cache",
            back: "Caching strategy, expiry and invalidation. See the caching fundamentals lesson.",
          },
          {
            id: "n2",
            text: "Mention next: transactions, indexes",
            sub: "isolation, B-tree",
            back: "Isolation levels and locking, then how indexes work. These are Intermediate topics.",
          },
          {
            id: "n3",
            text: "Mention next: replication, sharding, CAP",
            sub: "scale and consistency",
            back: "Replication lag and sharding strategies are Intermediate. CAP and tunable consistency are Advanced.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Queries first · relational by default · four families · keys, then copies · high-cardinality partition key · cost of each copy.",
      },
      learned: 6,
    },
  ],
};
