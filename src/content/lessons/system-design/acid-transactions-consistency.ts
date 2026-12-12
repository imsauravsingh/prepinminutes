import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { DatabaseLesson, DatabaseTable } from "@/components/database/types";
import type { LiveSim } from "@/components/sim/types";

/*
 * ACID, isolation and transactions. The candidate leaves able to name the four ACID promises, the five concurrency
 * anomalies, the real defaults, how MVCC works, and the cheapest fix per race.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 simChapters (PrepDB, PrepDB) ·
 * 4 diagram + focus (row versions are the lesson) · 5 exchanges + columns · 6 PrepSim live · 7 PrepCompare · 8 exchanges + explain recap.
 * All simulated numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

type Row = [id: string, ...cells: (string | number)[]];
const rowsOf = (rows: Row[]) => rows.map(([id, ...cells]) => ({ id, cells }));
/** T1 on the left, the stored table in the middle, T2 on the right. */
const sessions = (
  stored: { name: string; columns: string[]; rows: Row[]; wrong?: string[] },
  columns: string[],
  t1: Row[],
  t2: Row[],
  wrong: { t1?: string[]; t2?: string[] } = {},
): DatabaseTable[] => [
  { name: "T1", role: "session", columns, rows: rowsOf(t1), wrong: wrong.t1 },
  { ...stored, rows: rowsOf(stored.rows) },
  { name: "T2", role: "session", columns, rows: rowsOf(t2), wrong: wrong.t2 },
];
const account = (balance: number, wrong?: string[]) => ({
  name: "accounts",
  columns: ["id", "balance"],
  rows: [["a", 1, balance] as Row],
  wrong,
});
const product = (price: number) => ({ name: "products", columns: ["id", "price"], rows: [["p", 7, price] as Row] });
const orders = (ids: number[]) => ({
  name: "orders",
  columns: ["id", "status"],
  rows: ids.map((id): Row => [String(id), id, "open"]),
});
const doctors = (alice: string, bob: string, wrong?: string[]) => ({
  name: "doctors",
  columns: ["name", "on_call"],
  rows: [["alice", "Alice", alice] as Row, ["bob", "Bob", bob] as Row],
  wrong,
});
const BALANCE = ["step", "balance"];
const PRICE = ["step", "price"];
const COUNT = ["step", "orders"];
const ON_CALL = ["step", "on call"];

export const READ_ANOMALY_DB: DatabaseLesson = {
  kind: "database",
  title: "Read anomalies: two sessions, one table",
  scenarios: [
    {
      title: "Dirty read",
      frames: [
        {
          label: "T1 updates",
          sql: "-- T1\nBEGIN;\nUPDATE accounts SET balance = 50 WHERE id = 1;",
          note: "T1 changes the balance but has not committed. The committed value is still 100.",
          tables: sessions(account(100), BALANCE, [["w", "update", 50]], []),
          callouts: [{ at: "T1", text: "not committed" }],
        },
        {
          label: "T2 reads 50",
          sql: "-- T2, at Read Uncommitted\nSELECT balance FROM accounts WHERE id = 1;",
          note: "T2 sees 50, a value nobody committed.",
          tables: sessions(account(100), BALANCE, [["w", "update", 50]], [["r", "read", 50]], { t2: ["r"] }),
          flights: [{ from: "T1/w", to: "T2/r" }],
          callouts: [{ at: "T2", text: "wrong value seen", tone: "warn" }],
        },
        {
          label: "T1 rolls back",
          sql: "-- T1\nROLLBACK;",
          note: "The 50 never existed, yet T2 used it. Read Committed and above stop this.",
          tables: sessions(account(100), BALANCE, [], [["r", "read", 50]], { t2: ["r"] }),
          callouts: [{ at: "T2", text: "acted on 50", tone: "warn" }],
        },
      ],
    },
    {
      title: "Non-repeatable read",
      frames: [
        {
          label: "T1 reads 10",
          sql: "-- T1\nBEGIN;\nSELECT price FROM products WHERE id = 7;",
          note: "T1 reads the price once and gets 10. Its transaction stays open.",
          tables: sessions(product(10), PRICE, [["r1", "1st read", 10]], []),
          flights: [{ from: "products/p", to: "T1/r1" }],
        },
        {
          label: "T2 commits 20",
          sql: "-- T2\nUPDATE products SET price = 20 WHERE id = 7;\nCOMMIT;",
          note: "T2 commits a change in the middle of T1.",
          tables: sessions(product(20), PRICE, [["r1", "1st read", 10]], [["w", "update", 20]]),
          flights: [{ from: "T2/w", to: "products/p" }],
        },
        {
          label: "T1 reads 20",
          sql: "-- T1, at Read Committed\nSELECT price FROM products WHERE id = 7;",
          note: "Same query, same transaction: 10, then 20.",
          tables: sessions(
            product(20),
            PRICE,
            [
              ["r1", "1st read", 10],
              ["r2", "2nd read", 20],
            ],
            [["w", "update", 20]],
            { t1: ["r2"] },
          ),
          flights: [{ from: "products/p", to: "T1/r2" }],
          callouts: [{ at: "T1", text: "10, then 20", tone: "warn" }],
        },
      ],
    },
    {
      title: "Phantom",
      frames: [
        {
          label: "T1 counts 3",
          sql: "-- T1\nBEGIN;\nSELECT COUNT(*) FROM orders WHERE status = 'open';",
          note: "T1 counts the rows that match a condition. There are 3.",
          tables: sessions(orders([71, 72, 73]), COUNT, [["c1", "1st count", 3]], []),
          flights: [{ from: "orders/72", to: "T1/c1" }],
        },
        {
          label: "T2 inserts",
          sql: "-- T2\nINSERT INTO orders (id, status) VALUES (74, 'open');\nCOMMIT;",
          note: "T2 adds a new row that matches T1's condition.",
          tables: sessions(orders([71, 72, 73, 74]), COUNT, [["c1", "1st count", 3]], [["i", "insert", 1]]),
          flights: [{ from: "T2/i", to: "orders/74" }],
        },
        {
          label: "T1 counts 4",
          sql: "-- T1, at Read Committed\nSELECT COUNT(*) FROM orders WHERE status = 'open';",
          note: "A row appeared in the middle of the transaction: 3, then 4.",
          tables: sessions(
            orders([71, 72, 73, 74]),
            COUNT,
            [
              ["c1", "1st count", 3],
              ["c2", "2nd count", 4],
            ],
            [["i", "insert", 1]],
            { t1: ["c2"] },
          ),
          flights: [{ from: "orders/74", to: "T1/c2" }],
          callouts: [{ at: "T1", text: "3, then 4", tone: "warn" }],
        },
      ],
    },
  ],
};

export const WRITE_ANOMALY_DB: DatabaseLesson = {
  kind: "database",
  title: "Write anomalies: both sessions commit, the result is wrong",
  scenarios: [
    {
      title: "Lost update",
      frames: [
        {
          label: "Two deposits",
          sql: "-- T1 will add 10, T2 will add 20",
          note: "Two sessions each add money to one balance. Each one reads, computes, then writes.",
          tables: sessions(account(100), BALANCE, [], []),
        },
        {
          label: "T1 reads",
          sql: "-- T1\nSELECT balance FROM accounts WHERE id = 1;",
          note: "T1 reads 100.",
          tables: sessions(account(100), BALANCE, [["r", "read", 100]], []),
          flights: [{ from: "accounts/a", to: "T1/r" }],
        },
        {
          label: "T2 reads",
          sql: "-- T2\nSELECT balance FROM accounts WHERE id = 1;",
          note: "T2 also reads 100, before T1 writes.",
          tables: sessions(account(100), BALANCE, [["r", "read", 100]], [["r", "read", 100]]),
          flights: [{ from: "accounts/a", to: "T2/r" }],
        },
        {
          label: "T1 commits",
          sql: "-- T1: 100 + 10\nUPDATE accounts SET balance = 110 WHERE id = 1;\nCOMMIT;",
          note: "T1 adds 10 to the 100 it read and commits 110.",
          tables: sessions(
            account(110),
            BALANCE,
            [
              ["r", "read", 100],
              ["w", "write", 110],
            ],
            [["r", "read", 100]],
          ),
          flights: [{ from: "T1/w", to: "accounts/a" }],
        },
        {
          label: "T2 commits",
          sql: "-- T2: 100 + 20\nUPDATE accounts SET balance = 120 WHERE id = 1;\nCOMMIT;",
          note: "T2 adds 20 to its stale 100 and overwrites T1. Both commits succeeded.",
          tables: sessions(
            account(120, ["a"]),
            BALANCE,
            [
              ["r", "read", 100],
              ["w", "write", 110],
            ],
            [
              ["r", "read", 100],
              ["w", "write", 120],
            ],
          ),
          flights: [{ from: "T2/w", to: "accounts/a" }],
        },
        {
          label: "10 is missing",
          sql: "-- 100 + 10 + 20 = 130\nSELECT balance FROM accounts WHERE id = 1;",
          note: "T1's 10 is gone. The fixes are in step 6.",
          tables: sessions(
            account(120, ["a"]),
            BALANCE,
            [
              ["r", "read", 100],
              ["w", "write", 110],
            ],
            [
              ["r", "read", 100],
              ["w", "write", 120],
            ],
          ),
          callouts: [{ at: "accounts", text: "should be 130", tone: "warn" }],
        },
      ],
    },
    {
      title: "Write skew",
      frames: [
        {
          label: "The rule",
          sql: "-- Rule: at least one doctor stays on call",
          note: "Two doctors are on call, and both want to leave.",
          tables: sessions(doctors("yes", "yes"), ON_CALL, [], []),
        },
        {
          label: "T1 checks",
          sql: "-- T1, for Alice\nSELECT COUNT(*) FROM doctors WHERE on_call = 'yes';",
          note: "T1 checks the rule. Two are on call, so Alice may leave.",
          tables: sessions(doctors("yes", "yes"), ON_CALL, [["c", "count", 2]], []),
          flights: [{ from: "doctors/alice", to: "T1/c" }],
        },
        {
          label: "T2 checks",
          sql: "-- T2, for Bob\nSELECT COUNT(*) FROM doctors WHERE on_call = 'yes';",
          note: "T2 checks the same rule and also sees 2, so Bob may leave.",
          tables: sessions(doctors("yes", "yes"), ON_CALL, [["c", "count", 2]], [["c", "count", 2]]),
          flights: [{ from: "doctors/bob", to: "T2/c" }],
        },
        {
          label: "Alice leaves",
          sql: "-- T1\nUPDATE doctors SET on_call = 'no' WHERE name = 'Alice';\nCOMMIT;",
          note: "T1 writes Alice's row only.",
          tables: sessions(
            doctors("no", "yes"),
            ON_CALL,
            [
              ["c", "count", 2],
              ["w", "Alice", "no"],
            ],
            [["c", "count", 2]],
          ),
          flights: [{ from: "T1/w", to: "doctors/alice" }],
        },
        {
          label: "Bob leaves",
          sql: "-- T2\nUPDATE doctors SET on_call = 'no' WHERE name = 'Bob';\nCOMMIT;",
          note: "T2 writes Bob's row. The rows are different, so the database sees no write conflict.",
          tables: sessions(
            doctors("no", "no"),
            ON_CALL,
            [
              ["c", "count", 2],
              ["w", "Alice", "no"],
            ],
            [
              ["c", "count", 2],
              ["w", "Bob", "no"],
            ],
          ),
          flights: [{ from: "T2/w", to: "doctors/bob" }],
        },
        {
          label: "Nobody on call",
          sql: "-- The rule, checked again\nSELECT COUNT(*) FROM doctors WHERE on_call = 'yes';",
          note: "Each check passed, yet the rule is broken. This is not a lost update: no row was overwritten.",
          tables: sessions(
            doctors("no", "no", ["alice", "bob"]),
            ON_CALL,
            [
              ["c", "count", 2],
              ["w", "Alice", "no"],
            ],
            [
              ["c", "count", 2],
              ["w", "Bob", "no"],
            ],
          ),
          callouts: [{ at: "doctors", text: "0 on call", tone: "warn" }],
        },
      ],
    },
  ],
};

/** Illustrative weights per switch. Paths: ok, anom, retry, wait. */
export const RACE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Race for the last item (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 purchases",
  nodes: [
    { id: "app", label: "Two buyers", color: "client" },
    { id: "db", label: "Database", color: "db" },
  ],
  paths: [
    { id: "ok", label: "Committed cleanly", weight: 45, hops: ["app", "db"], ms: 10, tone: "good" },
    { id: "anom", label: "Lost update or write skew", weight: 55, hops: ["app", "db"], ms: 10, tone: "bad" },
    { id: "retry", label: "Aborted, retried", weight: 0, hops: ["app", "db"], ms: 40, tone: "warn" },
    { id: "wait", label: "Waited on a row lock", weight: 0, hops: ["app", "db"], ms: 60, tone: "warn" },
  ],
  counters: [
    { label: "Lost updates / write skew (%)", value: { path: "anom", as: "pct" }, warnAbove: 5 },
    { label: "Aborts / retries (%)", value: { path: "retry", as: "pct" }, warnAbove: 30 },
    { label: "Lock waits (%)", value: { path: "wait", as: "pct" }, warnAbove: 30 },
    { label: "Throughput: avg ms per request", value: "avg", warnAbove: 30 },
  ],
  switches: [
    {
      id: "rcNoneHigh",
      label: "RC, no fix, high",
      weights: { ok: 45, anom: 55, retry: 0, wait: 0 },
      note: "Read Committed, read then write, high contention. Lost updates <b>55%</b>, no aborts, no waits, fastest (avg <b>10 ms</b>) and wrong.",
    },
    {
      id: "rcLockHigh",
      label: "RC, row lock, high",
      weights: { ok: 50, anom: 0, retry: 0, wait: 50 },
      note: "SELECT FOR UPDATE. Lost updates <b>0%</b>, but lock waits <b>50%</b> and avg <b>35 ms</b>: buyers queue on the hot row.",
    },
    {
      id: "rcVersionHigh",
      label: "RC, version check, high",
      weights: { ok: 40, anom: 0, retry: 60, wait: 0 },
      note: "Optimistic version column. Lost updates <b>0%</b>, but retries <b>60%</b> and avg <b>28 ms</b>: conflicts are detected, not avoided.",
    },
    {
      id: "rrNoneHigh",
      label: "RR, no fix, high",
      weights: { ok: 40, anom: 15, retry: 45, wait: 0 },
      note: "Repeatable Read as in Postgres: the second updater of a row aborts (retries <b>45%</b>), but write skew survives (<b>15%</b>). Avg <b>24 ms</b>.",
    },
    {
      id: "serHigh",
      label: "Serializable, high",
      weights: { ok: 30, anom: 0, retry: 70, wait: 0 },
      note: "Serializable. Anomalies <b>0%</b>, aborts <b>70%</b> (error 40001, retry), avg <b>31 ms</b>: the most aborts at high contention.",
    },
    {
      id: "rcNoneLow",
      label: "RC, no fix, low",
      weights: { ok: 94, anom: 6, retry: 0, wait: 0 },
      note: "Rare collisions: lost updates only <b>6%</b>, but still wrong. Avg <b>10 ms</b>.",
    },
    {
      id: "rcLockLow",
      label: "RC, row lock, low",
      weights: { ok: 92, anom: 0, retry: 0, wait: 8 },
      note: "Few collisions, so few waits: lock waits <b>8%</b>, lost updates <b>0%</b>, avg <b>14 ms</b>.",
    },
    {
      id: "rcVersionLow",
      label: "RC, version check, low",
      weights: { ok: 93, anom: 0, retry: 7, wait: 0 },
      note: "Few collisions, so few retries: retries <b>7%</b>, lost updates <b>0%</b>, avg <b>12 ms</b>. Optimistic wins when conflicts are rare.",
    },
    {
      id: "serLow",
      label: "Serializable, low",
      weights: { ok: 90, anom: 0, retry: 10, wait: 0 },
      note: "Serializable at low contention: aborts <b>10%</b>, anomalies <b>0%</b>, avg <b>13 ms</b>. The app must still retry.",
    },
  ],
};

/** Message diagrams reused across steps: the shop's stock row and a two-account transfer. */
const exchanges = {
  atomic: {
    name: "Atomic transfer",
    caller: "App",
    service: "Database",
    messages: [
      { direction: "send", label: "BEGIN · debit A ₹500 · credit B ₹500" },
      { direction: "receive", label: "Credit fails · ROLLBACK · A still has its ₹500" },
    ],
    takeaway: "All statements commit, or none do. Half a transfer never becomes visible.",
  },
  durable: {
    name: "Durable commit",
    caller: "App",
    service: "Database",
    messages: [
      { direction: "send", label: "COMMIT" },
      { direction: "receive", label: "OK only after the write-ahead log is flushed · survives a crash" },
    ],
    takeaway: "Once the commit is acknowledged, a power cut does not lose it. A lost disk is a replication problem.",
  },
  rrAbort: {
    name: "Repeatable Read (Postgres)",
    caller: "Buyer 2",
    service: "Database",
    messages: [
      { direction: "send", label: "UPDATE stock on a row Buyer 1 changed after my snapshot" },
      { direction: "receive", label: "ERROR: could not serialize access due to concurrent update · retry" },
    ],
    takeaway: "Postgres aborts the second writer of the same row. Write skew on different rows still gets through.",
  },
  serial: {
    name: "Serializable",
    caller: "Doctor 2’s session",
    service: "Database",
    messages: [
      { direction: "send", label: "Check on-call count = 2 · go off call · COMMIT" },
      { direction: "receive", label: "SQLSTATE 40001 · retry the whole transaction" },
    ],
    takeaway: "Serializable stops all five anomalies by aborting one transaction. The app must retry it.",
  },
  atomicUpdate: {
    name: "Atomic update",
    caller: "Buyer",
    service: "Database",
    messages: [
      { direction: "send", label: "UPDATE items SET stock = stock - 1 WHERE id = 42 AND stock > 0" },
      { direction: "receive", label: "1 row updated, or 0 rows: sold out" },
    ],
    takeaway: "The read and the write are one statement, so there is no gap for another buyer to slip into.",
  },
  forUpdate: {
    name: "Row lock",
    caller: "Buyer",
    service: "Database",
    messages: [
      { direction: "send", label: "SELECT stock FROM items WHERE id = 42 FOR UPDATE" },
      { direction: "receive", label: "stock 1 · row locked; the other buyer waits until COMMIT" },
    ],
    takeaway: "Safe when the logic needs more than one statement. Buyers queue on a hot row.",
  },
  snapshot: {
    name: "Snapshot report",
    caller: "Report",
    service: "Database",
    messages: [
      { direction: "send", label: "BEGIN REPEATABLE READ · SUM(balance) per branch" },
      { direction: "receive", label: "One consistent view from the start · writers never blocked" },
    ],
    takeaway: "MVCC gives the report one snapshot. Old row versions stay until it finishes.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: cheapest tool per race",
    wide: true,
    topology: {
      width: 600,
      height: 240,
      nodes: [
        [85, 40, "Checkout"],
        [460, 40, "items.stock", "atomic UPDATE"],
        [85, 120, "Scheduler", "retries 40001"],
        [460, 120, "On-call roster", "SERIALIZABLE"],
        [85, 200, "Finance report"],
        [460, 200, "Balances", "Repeatable Read snapshot"],
      ],
      edges: [
        [0, 1, "stock − 1 WHERE stock > 0"],
        [2, 3, "check + update"],
        [4, 5, "one consistent read"],
      ],
      description:
        "Checkout decrements stock with one conditional UPDATE. The on-call scheduler runs at Serializable and retries on error 40001. The finance report reads balances from one Repeatable Read snapshot.",
    },
    takeaway:
      "Name the anomaly first, then pay the smallest price: nothing, retries, or an old-version snapshot. Across services, use a saga.",
  },
  {
    name: "Lost update",
    topology: {
      nodes: [
        [65, 40, "Buyer 1"],
        [65, 135, "Buyer 2"],
        [282, 86, "stock = 1"],
      ],
      edges: [
        [0, 2, "read 1, write 0"],
        [1, 2, "read 1, write 0"],
      ],
      description: "Two buyers both read stock 1 and both write 0, so one sale is lost.",
    },
    takeaway: "Read then write leaves a gap at Read Committed. One conditional UPDATE closes it.",
  },
  {
    name: "MVCC snapshot",
    topology: {
      nodes: [
        [65, 40, "Writer"],
        [282, 40, "Row v2", "balance 130"],
        [65, 135, "Reader"],
        [282, 135, "Row v1", "balance 100"],
      ],
      edges: [
        [0, 1, "commits"],
        [2, 3, "still reads v1"],
      ],
      description: "A writer commits a new row version while a reader keeps reading the old version from its snapshot.",
    },
    takeaway: "Readers and writers do not block each other. Old versions stay until no snapshot needs them.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Two buyers, one last ticket",
  overview: {
    title: "How do you stop overlapping transactions from breaking your data?",
    context:
      "Item 42 has one ticket left. Two buyers read stock = 1 at the same moment, both subtract one and both commit. The database said yes twice, and you sold a ticket you did not have. Ask which anomaly it is, which level allows it, and which fix costs least.",
    options: [
      {
        name: "Atomic update",
        interaction: "Read and write in one statement with a condition.",
        useWhen: "The change fits in one UPDATE, such as stock = stock - 1 WHERE stock > 0.",
        poorFit: "Logic that needs several reads and decisions in the app.",
        example: "Both buyers send the UPDATE; one gets 1 row updated, the other 0 rows: sold out.",
        benefit: "Cheapest fix: no extra waits or retries.",
        cost: "The rule must be expressible in SQL.",
        limitation: "Does not cover rules that span several rows, such as write skew.",
      },
      {
        name: "Row lock",
        interaction: "SELECT … FOR UPDATE, then write, then COMMIT.",
        useWhen: "The app must read, decide and write the same rows.",
        poorFit: "A very hot row that many sessions want at once.",
        example: "Buyer 1 locks item 42; buyer 2 waits, then sees stock = 0.",
        benefit: "Correct at the default level.",
        cost: "Waits on hot rows and a risk of deadlocks.",
        limitation: "Only locks rows you read, not rows that do not exist yet.",
      },
      {
        name: "Version check",
        interaction: "Write only if the version is unchanged; otherwise retry.",
        useWhen: "Conflicts are rare, such as editing a profile.",
        poorFit: "High contention, where most attempts retry.",
        example: "UPDATE … SET version = 8 WHERE version = 7; 0 rows means someone else won.",
        benefit: "No locks held while the user thinks.",
        cost: "Retries under contention.",
        limitation: "Detects conflicts; does not prevent them.",
      },
      {
        name: "Serializable + retry",
        interaction: "The database aborts any transaction that would break serial order.",
        useWhen: "Rules span several rows, such as at least one doctor on call.",
        poorFit: "Hot paths where aborts would pile up.",
        example: "Two doctors leave together; one commit fails with 40001 and retries.",
        benefit: "Blocks all five anomalies.",
        cost: "The most aborts, and every caller must retry.",
        limitation: "Still one database; it does not span services.",
      },
    ],
    stages: [
      { label: "ACID", summary: "Four promises; Isolation is the hard one." },
      { label: "Anomalies", summary: "Three read bugs and two write bugs." },
      { label: "Levels", summary: "Postgres defaults to RC, MySQL to RR." },
      { label: "Fixes", summary: "Cheapest tool that stops that race." },
    ],
    comparisons: [
      {
        label: "Which race is it?",
        question: "Do both sessions write the same row, or different rows?",
        cases: [
          {
            situation: "Two buyers read stock = 1 for item 42 and both write stock = 0.",
            choice: "Atomic update",
            path: ["Read and write in one statement", "Second buyer gets 0 rows", "Sold out"],
            benefit: "No waits or retries, and correct at Read Committed.",
            cost: "Only works when the rule fits in one statement.",
          },
          {
            situation: "Two doctors each see 2 on call and each go off call, on their own rows.",
            choice: "Serializable with retry",
            path: ["Both check the count", "One commit fails with 40001", "Retry sees 1 on call"],
            benefit: "The rule “at least one on call” holds even though the rows differ.",
            cost: "Aborts and retries, or waits if you lock the roster instead.",
          },
        ],
        exercise: {
          prompt:
            "You move the transfer between Accounts and Payments into two services with two databases. Does one BEGIN … COMMIT still protect it?",
          choices: [
            {
              label: "No: use a saga or two-phase commit",
              consequence:
                "Each service commits locally and compensates on failure, or a coordinator runs two-phase commit. More moving parts and eventual consistency.",
            },
            {
              label: "Yes, wrap both calls in one transaction",
              consequence:
                "The transaction covers only one database. A crash between the calls leaves money debited and never credited.",
            },
            {
              label: "Raise both to Serializable",
              consequence: "Isolation levels act inside one database. They do nothing across two.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "A transaction promises all or nothing, but two transactions that <b>overlap</b> can still produce wrong data, even when both commit.",
    "Compare the four fixes, then decide what happens when a transfer spans two services.",
  ],
  metrics: { block: ["—"], bug: ["Lost update"], cost: ["Pick the cheapest fix"] },
  learned: 0,
});

export const acidLesson: Lesson = {
  slug: "acid-transactions-consistency",
  title: "ACID Properties, Isolation & Transactions",
  subtitle: "What a transaction promises, which concurrent bugs survive the default level, and the cheapest fix for each.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "writer", label: "Writer", sub: "commits v2", shape: "laptop", color: "client", u: 0, v: 5 },
    { id: "v1", label: "Row 42, v1", sub: "balance 100", shape: "cyl", color: "db", u: 4, v: 2 },
    { id: "v2", label: "Row 42, v2", sub: "balance 130", shape: "cyl", color: "db", u: 5, v: 8 },
    { id: "reader", label: "Reader", sub: "snapshot", shape: "laptop", color: "client", u: 9, v: 3 },
  ],
  links: [
    { a: "writer", b: "v2", via: [[0, 8]] },
    { a: "reader", b: "v1", via: [[9, 2]] },
    { a: "reader", b: "v2", via: [[9, 8]] },
  ],
  metricsSpec: [
    { id: "block", label: "Reader blocked?", icon: "alert" },
    { id: "bug", label: "Anomaly", icon: "activity" },
    { id: "cost", label: "Price", icon: "gauge" },
  ],
  learn: [
    "Say what each ACID letter promises, and that Consistency is not CAP consistency",
    "Recognise dirty read, non-repeatable read, phantom, lost update and write skew by sequence",
    "Explain MVCC: row versions and snapshots, and what they cost",
    "State the isolation levels, the real Postgres and MySQL defaults, and what each still allows",
    "Pick the cheapest fix for a race and name its cost",
    "Know where one database transaction stops",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "ACID",
      tag: "TECHNIQUE",
      title: "ACID, letter by letter",
      text: [
        "The interview opener: <b>what does ACID stand for, and which letter is the hard one?</b> Open <b>Comparison table</b>, reveal each row and say it out loud.",
        "<b>Consistency</b> here means your rules (constraints, balances that add up) hold. It is not CAP consistency, which is replicas agreeing. <b>Isolation</b> is the hard letter, because it has levels and trade-offs.",
        "For the atomic transfer and rollback trace, see <b>sql-vs-nosql-modeling</b>. This lesson is about what happens when two transactions overlap.",
      ],
      learned: 1,
      exchanges: [exchanges.atomic, exchanges.durable],
      metrics: { block: ["—"], bug: ["Partial work"], cost: ["Undo and log"] },
      board: {
        mode: "columns",
        prompt: "Four promises, four questions",
        columns: [
          { id: "a", label: "Atomicity" },
          { id: "c", label: "Consistency" },
          { id: "i", label: "Isolation" },
          { id: "d", label: "Durability" },
        ],
        cards: [
          { id: "a1", text: "All statements commit, or none", col: "a" },
          { id: "a2", text: "Half a transfer, money vanishes", col: "a" },
          { id: "a3", text: "Undo and rollback on failure", col: "a" },
          { id: "a4", text: "Covers one database only", col: "a" },
          { id: "c1", text: "Your rules stay true after commit", col: "c" },
          { id: "c2", text: "Negative stock, orphan rows", col: "c" },
          { id: "c3", text: "Constraints, plus A, I and D", col: "c" },
          { id: "c4", text: "Not CAP C: that is replica agreement", col: "c" },
          { id: "i1", text: "Overlapping transactions do not interfere", col: "i" },
          { id: "i2", text: "Dirty, lost or skewed data", col: "i" },
          { id: "i3", text: "Concurrency control: locks, versions", col: "i" },
          { id: "i4", text: "The one with levels and costs", col: "i" },
          { id: "d1", text: "Committed data survives a crash", col: "d" },
          { id: "d2", text: "Acknowledged write lost at power-off", col: "d" },
          { id: "d3", text: "Write-ahead log flushed before commit", col: "d" },
          { id: "d4", text: "Survives a crash, not a lost disk", col: "d" },
        ],
        compare: {
          rows: ["Promise", "Breaks without it", "How it is done", "Watch out"],
          reveal: true,
          guided: true,
          notes: [
            "Atomicity: all or nothing. Consistency: rules stay true. Isolation: overlap is safe. Durability: commit sticks.",
            "Each failure is a different bug: partial work, invalid data, wrong reads, lost commits.",
            "Mechanisms only named: undo, constraints, locks and versions, write-ahead log.",
            "Consistency is the odd one: the database enforces constraints, you define the rules.",
          ],
          summary: {
            title: "Say it",
            points: [
              "A is all or nothing, D is it survives a crash.",
              "ACID C is your invariants, not CAP C.",
              "I is the hard one: the next steps show how it fails.",
            ],
          },
        },
      },
    }),
    base({
      short: "Anomalies",
      tag: "TECHNIQUE",
      title: "Reading wrong values, then writing them",
      simChapters: [
        {
          label: "Read bugs",
          instruction:
            "Three anomalies, 3 steps each: dirty read, non-repeatable read, phantom. Follow each row and watch for the red one, where the wrong value shows up.",
          sim: READ_ANOMALY_DB,
        },
        {
          label: "Write bugs",
          instruction:
            "Two anomalies, 6 steps each: a lost update, then write skew with two on-call doctors. Both sessions commit and the result is still wrong.",
          sim: WRITE_ANOMALY_DB,
        },
      ],
      text: [
        "Two sessions, T1 and T2, take turns. <b>Dirty read</b>: you see an uncommitted change. <b>Non-repeatable read</b>: the same row reads differently twice. <b>Phantom</b>: a new matching row appears between two queries.",
        "<b>Lost update</b>: both read 100, both write, one effect vanishes. <b>Write skew</b>: two on-call doctors each see 2 on call and each leave, so 0 remain; they write different rows, so nothing overwrites. Values are illustrative; fixes come in the race step.",
      ],
      learned: 2,
      metrics: { block: ["—"], bug: ["Five anomalies"], cost: ["—"] },
    }),
    base({
      short: "MVCC",
      tag: "TECHNIQUE",
      title: "Readers and writers without blocking",
      show: ["writer", "v1", "v2", "reader"],
      text: [
        "<b>MVCC</b> (multi-version concurrency control) keeps versions. A write makes a <b>new row version</b>. A reader works from a <b>snapshot</b> and keeps seeing the version that was current when it started. Postgres and InnoDB both use versions.",
        "So readers do not block writers, and writers do not block readers. Tap the four stages.",
        "The cost: old versions stay until no snapshot needs them, then they are cleaned up later. Long transactions keep them alive, so keep transactions short.",
      ],
      learned: 3,
      focus: [
        {
          id: "snap",
          label: "1 · Snapshot",
          text: "The reader starts and sees v1.",
          view: {
            flows: [{ from: "reader", to: "v1", kind: "lookup", count: 1, speed: 0.4, label: "reads v1" }],
            badges: { reader: { text: "snapshot: v1", tone: "good" } },
            state: { writer: "ghost", v2: "ghost" },
            metrics: { block: ["No", "good"] },
          },
        },
        {
          id: "write",
          label: "2 · Writer",
          text: "A writer commits a new version, v2.",
          view: {
            flows: [{ from: "writer", to: "v2", kind: "request", count: 1, speed: 0.4, label: "writes v2" }],
            badges: { v2: { text: "committed", tone: "good" } },
            metrics: { block: ["No", "good"] },
          },
        },
        {
          id: "still",
          label: "3 · Still v1",
          text: "At Repeatable Read the reader keeps v1 until it ends. At Read Committed each statement gets a fresh snapshot.",
          view: {
            flows: [{ from: "reader", to: "v1", kind: "lookup", count: 1, speed: 0.4, label: "still v1" }],
            badges: { reader: { text: "not blocked", tone: "good" } },
            state: { writer: "ghost" },
            metrics: { block: ["No", "good"] },
          },
        },
        {
          id: "cost",
          label: "4 · Cost",
          text: "v1 is kept for the reader, then cleaned later.",
          view: {
            badges: { v1: { text: "old, cleaned later", tone: "warn" }, v2: { text: "newest", tone: "good" } },
            state: { writer: "ghost", reader: "ghost" },
            metrics: { block: ["No", "good"] },
          },
        },
      ],
    }),
    base({
      short: "Levels",
      tag: "TECHNIQUE",
      title: "Isolation levels against anomalies",
      text: [
        "Open <b>Comparison table</b> and reveal each row. Defaults: <b>Postgres is Read Committed</b>, <b>MySQL InnoDB is Repeatable Read</b>. Postgres treats Read Uncommitted as Read Committed, so it never allows dirty reads.",
        "Postgres Repeatable Read is snapshot isolation: no phantoms, but <b>write skew still happens</b>. Serializable blocks all five but aborts a transaction with a retryable error (SQLSTATE 40001).",
        "The SQL standard's table differs from real engines. Check your engine.",
      ],
      learned: 4,
      exchanges: [exchanges.rrAbort, exchanges.serial],
      metrics: { block: ["No"], bug: ["Write skew survives RR"], cost: ["Aborts at Serializable"] },
      board: {
        mode: "columns",
        prompt: "Three levels, eight questions",
        columns: [
          { id: "rc", label: "Read Committed (PG default)" },
          { id: "rr", label: "Repeatable Read (MySQL default)" },
          { id: "se", label: "Serializable" },
        ],
        cards: [
          { id: "rc1", text: "Dirty read: blocked", col: "rc" },
          { id: "rc2", text: "Non-repeatable read: allowed", col: "rc" },
          { id: "rc3", text: "Phantom: allowed", col: "rc" },
          { id: "rc4", text: "Lost update: allowed (read, then write)", col: "rc" },
          { id: "rc5", text: "Write skew: allowed", col: "rc" },
          { id: "rc6", text: "PG default. Read Uncommitted runs as this", col: "rc" },
          { id: "rc7", text: "InnoDB: available, not the default", col: "rc" },
          { id: "rc8", text: "Cheapest, fewest aborts", col: "rc" },
          { id: "rr1", text: "Dirty read: blocked", col: "rr" },
          { id: "rr2", text: "Non-repeatable read: blocked", col: "rr" },
          { id: "rr3", text: "PG blocks it; InnoDB uses gap locks", col: "rr" },
          { id: "rr4", text: "PG aborts 2nd writer; InnoDB may lose", col: "rr" },
          { id: "rr5", text: "Write skew: still allowed", col: "rr" },
          { id: "rr6", text: "PG: snapshot isolation, update-conflict errors", col: "rr" },
          { id: "rr7", text: "InnoDB default: snapshot for plain SELECT", col: "rr" },
          { id: "rr8", text: "Some aborts to retry", col: "rr" },
          { id: "se1", text: "Dirty read: blocked", col: "se" },
          { id: "se2", text: "Non-repeatable read: blocked", col: "se" },
          { id: "se3", text: "Phantom: blocked", col: "se" },
          { id: "se4", text: "Lost update: blocked", col: "se" },
          { id: "se5", text: "Write skew: blocked", col: "se" },
          { id: "se6", text: "PG: error 40001, retry the transaction", col: "se" },
          { id: "se7", text: "InnoDB: reads take locks, more waiting", col: "se" },
          { id: "se8", text: "Most aborts and retries", col: "se" },
        ],
        compare: {
          rows: ["Dirty read", "Non-repeatable", "Phantom", "Lost update", "Write skew", "Postgres note", "MySQL note", "Cost"],
          reveal: true,
          guided: true,
          notes: [
            "No level here allows a dirty read in Postgres.",
            "Read Committed re-reads fresh data, so a row can change mid-transaction.",
            "Phantom handling differs by engine, so name the engine.",
            "Lost update is the read, compute, write pattern. An atomic update or lock stops it at any level.",
            "Write skew survives until Serializable.",
            "Postgres: default Read Committed, Read Uncommitted acts as Read Committed.",
            "InnoDB defaults to Repeatable Read, with snapshots for plain reads.",
            "Stricter means more aborts or waiting. That is the trade.",
          ],
          summary: {
            title: "Say which level",
            points: [
              "PG default is Read Committed, MySQL default is Repeatable Read.",
              "Repeatable Read still allows write skew in Postgres.",
              "Serializable is safest and costs aborts: retry on 40001.",
            ],
          },
        },
      },
    }),
    base({
      short: "Race sim",
      tag: "TECHNIQUE",
      title: "Race the fixes",
      text: [
        "RC = Read Committed, RR = Repeatable Read. Live sim, all numbers illustrative. Switches: <b>RC, no fix, high</b>, <b>RC, row lock, high</b>, <b>RC, version check, high</b>, <b>RR, no fix, high</b>, <b>Serializable, high</b>, then the same four at low contention: <b>RC, no fix, low</b>, <b>RC, row lock, low</b>, <b>RC, version check, low</b>, <b>Serializable, low</b>.",
        "Read the counters: <b>Lost updates / write skew</b>, <b>Aborts / retries</b>, <b>Lock waits</b> and <b>Throughput: avg ms per request</b> (higher ms means lower throughput).",
        "Row lock trades waits for safety. A version check trades retries. Serializable trades the most aborts. The cheapest fix of all is an atomic <code>UPDATE stock = stock - 1 WHERE stock &gt; 0</code>.",
      ],
      learned: 5,
      metrics: { block: ["—"], bug: ["Lost update or skew"], cost: ["Waits, retries, aborts"] },
      sim: RACE_SIM,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Cheapest tool that stops the bug",
      compare: {
        subject: "The shop’s database",
        question: "Which anomaly is it, and what is the cheapest tool that stops it?",
        cases: [
          {
            title: "Last ticket sold twice",
            signal: "Lost update on one row",
            bestFit: "Atomic update",
            situation: "Two buyers read stock = 1 and both write stock = 0.",
            rationale:
              "Read then write is a lost update at Read Committed. One conditional UPDATE closes the gap with no extra cost.",
            reconsider:
              "If the purchase needs several reads and checks, use SELECT … FOR UPDATE and accept waits on the hot row.",
            exchange: exchanges.atomicUpdate,
          },
          {
            title: "Report while writes run",
            signal: "Needs one consistent view",
            bestFit: "Snapshot (Repeatable Read)",
            situation: "A finance report sums balances while transfers keep committing.",
            rationale: "A snapshot gives one view and readers do not block writers. Serializable would add aborts for nothing.",
            reconsider: "If small drift between statements is fine, Read Committed is enough.",
            exchange: exchanges.snapshot,
          },
          {
            title: "At least one doctor on call",
            signal: "Write skew across rows",
            bestFit: "Serializable + retry",
            situation: "Two doctors each see 2 on call and each go off call.",
            rationale:
              "Each check passes on its own snapshot; Repeatable Read allows it. Serializable aborts one; accept retries.",
            reconsider: "If retries pile up, lock the roster rows with FOR UPDATE first and accept waits.",
            exchange: exchanges.serial,
          },
          {
            title: "Money across two services",
            signal: "Two databases",
            bestFit: "Saga or two-phase commit",
            situation: "Accounts debits, then Payments credits, each in its own database.",
            rationale:
              "A transaction covers one database. Accept more moving parts and eventual consistency (later distributed transaction topics).",
            reconsider: "If both tables can live in one database, one local transaction is far simpler.",
          },
        ],
      },
      text: [
        "Use the cheapest tool that stops <b>that</b> anomaly, and say its cost. Select each situation.",
        "A single-database transaction stops at the database. Across two services it does not help.",
      ],
      learned: 6,
      metrics: { block: ["No"], bug: ["Name it first"], cost: ["Waits, retries or aborts"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the race show?",
          example:
            "At Read Committed with no fix, about 55% of contended purchases lost an update. A row lock made 50% wait; a version check made 60% retry (illustrative).",
          reasoning: "The default level does not stop every race. Each fix trades the bug for waits, retries or aborts.",
        },
        {
          label: "Decision",
          question: "What would you use for the last ticket?",
          example: "UPDATE items SET stock = stock - 1 WHERE id = 42 AND stock > 0.",
          reasoning:
            "An atomic update is the cheapest fix for a lost update. Fall back to FOR UPDATE when the logic needs more than one statement.",
        },
        {
          label: "Change the choice",
          question: "What if the rule spans rows, like on-call doctors?",
          example: "Each doctor’s check passes on its own snapshot, and both leave.",
          reasoning:
            "That is write skew, which Postgres Repeatable Read still allows. Use Serializable and retry on 40001, or lock the roster rows. Across two services, use a saga or two-phase commit.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“ACID is atomic, consistent, isolated, durable. Consistency means my invariants hold, not CAP. Isolation is the hard one: Postgres defaults to Read Committed, MySQL to Repeatable Read, and both allow some anomalies.”",
          reasoning:
            "Add the fix and its cost: “I stop a race with an atomic update, a row lock, a version check or Serializable with retry, and I pay in waits or aborts. A transaction covers one database.” Next: distributed transactions, database-indexing-optimization.",
        },
      ],
      text: [
        "“ACID is atomic, consistent, isolated, durable. Consistency means my invariants hold, not CAP. Isolation is the hard one: Postgres defaults to Read Committed and MySQL to Repeatable Read, and both still allow some anomalies, such as write skew.”",
        "“I stop a specific race with an atomic update, a row lock, a version check with retry, or Serializable with retry, and I pay in waits or aborts. A transaction covers one database.”",
      ],
      learned: 6,
      metrics: { block: ["No"], bug: ["Stopped"], cost: ["Named"] },
    }),
  ],
};
