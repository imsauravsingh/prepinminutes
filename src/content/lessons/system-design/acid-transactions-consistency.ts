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

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

export const acidLesson: Lesson = {
  slug: "acid-transactions-consistency",
  title: "ACID & Transactions",
  subtitle: "How databases promise safe money transfers, catch overlapping bugs, and keep readers fast with MVCC.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "writer", label: "Writer", sub: "commits v2", shape: "laptop", color: "client", u: 0, v: 8 },
    { id: "v1", label: "Row v1", sub: "price = 10", shape: "hex", color: "db", u: 8, v: 0 },
    { id: "v2", label: "Row v2", sub: "price = 20", shape: "hex", color: "cdn", u: 8, v: 8 },
    { id: "reader", label: "Reader", sub: "sees snapshot", shape: "laptop", color: "dns", u: 16, v: 0 },
  ],
  links: [
    { a: "writer", b: "v2" },
    { a: "reader", b: "v1" },
  ],
  metricsSpec: [
    { id: "block", label: "Blocking", icon: "gauge" },
    { id: "bug", label: "Watch for", icon: "alert" },
    { id: "cost", label: "Trade-off", icon: "activity" },
  ],
  learn: [
    "Explain all 4 ACID promises (Atomicity, Consistency, Isolation, Durability) in plain words",
    "Trace a bank transfer step-by-step including crash rollback and WAL durability",
    "Spot Dirty Read, Non-repeatable Read, Phantom, Lost Update, and Write Skew",
    "Explain how MVCC keeps readers from waiting on writers — and Postgres Read Committed default",
    "Pick the cheapest safe fix: atomic UPDATE, row lock, SERIALIZABLE, or Saga + Outbox",
  ],
  steps: [
    base({
      short: "ACID",
      tag: "PROBLEM",
      title: "Four promises behind every database transaction",
      scene: {
        kind: "acid-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Four ACID promises",
        moments: [
          {
            label: "A · Atomicity (All or Nothing)",
            html: true,
            text:
              rpPill("All succeed, or NONE do", "ok") +
              rpFlow("Debit Alice + Credit Bob", "1 unbreakable unit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing cash across a counter: either <b>both</b> hands finish the swap, or nobody loses a rupee if the lights go out halfway!",
              ) +
              rpCard(
                "what",
                "What it means",
                "A transaction bundles multiple SQL writes. If step 2 crashes after step 1 ran, the database reads its <b>Undo log</b> (a safety reverse-list) and automatically <b>rolls back</b> (undoes) step 1.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Atomicity only covers <b>one</b> database. Across two separate microservices, you need a <b>Saga</b> (a chain of local undo steps across services) instead!",
              ),
          },
          {
            label: "C · Consistency (Valid Rules)",
            html: true,
            text:
              rpPill("No illegal data states", "ok") +
              rpFlow("Valid DB → TX", "Still valid DB ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A bouncer checking rules at the door. If a transfer tries to make Alice's balance <b>−₹500</b>, the rule blocks it immediately!",
              ) +
              rpCard(
                "what",
                "What enforces it?",
                "Database rules like <code>UNIQUE</code> (no duplicate emails), <code>CHECK balance &gt;= 0</code>, and <b>foreign keys</b> (row links ensuring child rows point to real parents) — plus your app's own logic.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Bad writes get stopped at the door before they silently corrupt reports, wallets, or inventory counts.",
              ),
          },
          {
            label: "I · Isolation (No Collisions)",
            html: true,
            text:
              rpPill("Users don't step on each other", "info") +
              rpFlow("T1 & T2 at once", "Behave cleanly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two shoppers trying to buy the <b>last concert seat</b> at the exact same second—private checkout booths stop both from paying for seat A1!",
              ) +
              rpCard(
                "what",
                "What it controls",
                "How much of Transaction 1's unfinished edits Transaction 2 is allowed to see. You pick from 4 <b>isolation levels</b> depending on safety vs speed.",
              ) +
              rpCard(
                "bad",
                "Big surprise",
                "Postgres's default (<b>Read Committed</b>) still allows <i>Lost Updates</i> (second write erases first) and <i>Write Skew</i> (different rows break one shared rule)!",
              ),
          },
          {
            label: "D · Durability (Saved Forever)",
            html: true,
            text:
              rpPill("Survives power cuts", "ok") +
              rpFlow("COMMIT OK", "Saved on disk (WAL) ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing your receipt in <b>permanent ink in a notebook</b> before handing over the coffee—even if the power flickers, the record stays safe!",
              ) +
              rpCard(
                "what",
                "How DB does it",
                "It appends changes to a <b>WAL (Write-Ahead Log)</b> on real disk and runs <code>fsync</code> (forces disk save) <i>before</i> replying <code>COMMIT OK</code>.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "You can safely send confirmation emails or show <i>“Payment received!”</i> right after commit—even a crash 1 ms later won't erase it.",
              ),
          },
        ],
      },
      text: ["Click each letter of ACID to see what it promises with an everyday analogy."],
      learned: 1,
    }),
    base({
      short: "How TX works",
      tag: "TECHNIQUE",
      title: "One bank transfer: rollback vs durable commit",
      scene: {
        kind: "acid-transfer",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Transfer walkthrough",
        moments: [
          {
            label: "Why This Step Matters: One Safe Money Transfer",
            html: true,
            text:
              rpPill("Start here · The goal", "info") +
              rpFlow("Alice sends ₹500", "Both change, or neither does", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting <b>two sticky notes inside one sealed envelope</b>: <i>“take ₹500 from Alice”</i> and <i>“give ₹500 to Bob”</i>. Until you seal it, nothing is final!",
              ) +
              rpCard(
                "what",
                "What you'll learn here",
                "In 5 quick clicks, you'll see how a bank app survives a sudden power cut without losing anyone's money. <i>(In tech words, opening the envelope is called <code>BEGIN</code>.)</i>",
              ),
          },
          {
            label: "Step 2: Take ₹500 From Alice (Still Private!)",
            html: true,
            text:
              rpPill("Temporary draft only", "warn") +
              rpFlow("Alice: ₹1,000", "₹500 (hidden from others)", "warn") +
              rpCard(
                "what",
                "What happens right now?",
                "The database subtracts ₹500 from Alice — <b>but keeps it hidden!</b> If anyone else checks Alice's wallet right now, they still see ₹1,000.",
              ) +
              rpCard(
                "why",
                "Why write a backup note?",
                "Before touching anything, the database quietly jots down Alice's old ₹1,000 in its <b>safety diary</b> (called the <code>WAL</code> — Write-Ahead Log). If power dies, it knows how to undo!",
              ),
          },
          {
            label: "Step 3: Give ₹500 To Bob (Math Balances!)",
            html: true,
            text:
              rpPill("Total still ₹1,000 ✓", "ok") +
              rpFlow("Bob: ₹0", "₹500 (draft) · Sum ₹1,000", "ok") +
              rpCard(
                "what",
                "Check the simple math",
                "Alice (₹500) + Bob (₹500) = <b>₹1,000</b>. No money appeared out of thin air, and none vanished! Both changes sit in the safety diary waiting for our next choice.",
              ) +
              rpCard(
                "tip",
                "Try both endings next!",
                "Click <b>4 · What if power cuts?</b> to see how the database cancels safely — then click <b>5 · Save forever ✓</b> to see the happy ending.",
              ),
          },
          {
            label: "Step 4: Power Cuts Mid-Way → Zero Money Lost!",
            html: true,
            text:
              rpPill("Saved from disaster!", "bad") +
              rpFlow("No 'Done' stamp", "Alice put back to ₹1,000 ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Closing a form <b>without clicking Save</b>. When you reopen the app tomorrow, nothing is half-broken — it's cleanly back to how it started!",
              ) +
              rpCard(
                "good",
                "What interviewers love hearing",
                "When the server restarts, it reads the safety diary (<code>WAL</code>), notices there's no <i>Done</i> stamp, and puts Alice's ₹1,000 right back. <i>(Tech word: <code>ROLLBACK</code> = Atomicity!)</i>",
              ),
          },
          {
            label: "Step 5: Safe Save → Locked On Disk Forever ✓",
            html: true,
            text:
              rpPill("Saved forever ✓", "ok") +
              rpFlow("Save diary on disk first", "Then reply 'Done!'", "ok") +
              rpCard(
                "good",
                "The golden order (remember this!)",
                "The database saves its safety diary onto the real hard drive <b>FIRST</b> (tech word: <code>fsync</code>). <b>Only after that</b> does it tell your app <i>“Transfer complete!”</i> — so even a crash 1 second later keeps Bob's ₹500!",
              ) +
              rpCard(
                "why",
                "Real-life habit",
                "Only send payment SMS or email receipts <b>after</b> you get that final <i>Done</i> reply (<code>COMMIT</code>).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Bank Transfer Flow: BEGIN → WAL → COMMIT (or Rollback)",
        subtitle: "Watch how a single ₹500 transfer stays safe even if the server loses power mid-way.",
        chain: ["Client BEGIN", "Debit Alice", "Credit Bob", "WAL fsync()", "COMMIT OK"],
        items: [
          { badge: "Open", label: "BEGIN starts one atomic unit", detail: "Changes stay hidden from other users until COMMIT.", tone: "info" },
          { badge: "Edit 1", label: "Alice −₹500 (logged PENDING)", detail: "Old value saved in WAL undo log in case of crash.", tone: "warn" },
          { badge: "Edit 2", label: "Bob +₹500 (sum still ₹1,000)", detail: "Consistency invariant holds before locking in.", tone: "info" },
          { badge: "Crash?", label: "Power cut before COMMIT → ROLLBACK", detail: "DB undoes Alice's edit so zero money vanishes.", tone: "bad" },
          { badge: "Commit", label: "WAL flushed to disk → reply OK", detail: "Durable forever — safe to send receipts now!", tone: "ok" },
        ],
      },
      text: ["Step through 1→5 and hover or click any 3D block to inspect live SQL and WAL records."],
      learned: 2,
    }),
    base({
      short: "Anomalies",
      tag: "TECHNIQUE",
      title: "Live bug lab: 5 ways overlapping users break data",
      scene: {
        kind: "acid-anomalies",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Live bug lab",
        chapters: [READ_ANOMALY_DB, WRITE_ANOMALY_DB],
        moments: [
          // --- DIRTY READ (0..2) ---
          {
            label: "Dirty Read (1/3): T1 Edits Without Saving",
            html: true,
            text:
              rpPill("Read Bug 1 · Uncommitted", "warn") +
              rpFlow("T1: 100 → 50", "NOT saved yet!", "warn") +
              rpCard(
                "tip",
                "Look here first",
                "Compare <b>T1</b> (shows <b>50</b>) against the middle <b>accounts</b> table (still <b>100</b>).",
              ) +
              rpCard(
                "what",
                "Think of it like…",
                "Typing a new price in a spreadsheet <b>without clicking Save</b>. Nobody else should trust your unfinished draft yet!",
              ),
          },
          {
            label: "Dirty Read (2/3): T2 Reads Fake 50!",
            html: true,
            text:
              rpPill("Dirty Read Bug!", "bad") +
              rpFlow("T1 draft 50", "Flies straight to T2 ✕", "bad") +
              rpCard(
                "bad",
                "Look here first",
                "Watch the <b>red row 50</b> land inside <b>T2</b>! Because T2 runs at <b>Read Uncommitted</b>, it peeked at T1's unsaved draft.",
              ) +
              rpCard(
                "why",
                "Why it hurts",
                "T2 might approve or reject a real payment based on a number that was never committed!",
              ),
          },
          {
            label: "Dirty Read (3/3): T1 Rolls Back!",
            html: true,
            text:
              rpPill("50 never existed!", "bad") +
              rpFlow("T1 ROLLBACK", "T2 stuck with ghost 50 ✕", "bad") +
              rpCard(
                "what",
                "Look here first",
                "<b>T1</b> is empty and <b>accounts</b> is still <b>100</b> — yet <b>T2</b> stays red with <b>50</b>!",
              ) +
              rpCard(
                "good",
                "How to fix it",
                "Use <b>Read Committed</b> or higher (default in Postgres & MySQL). It blocks reading unsaved drafts completely.",
              ),
          },
          // --- NON-REPEATABLE READ (3..5) ---
          {
            label: "Non-Repeatable (1/3): T1 Reads 10",
            html: true,
            text:
              rpPill("Read Bug 2 · Shifting row", "info") +
              rpFlow("T1 1st read", "Gets price = 10", "ok") +
              rpCard(
                "tip",
                "Look here first",
                "Watch <b>10</b> fly from <b>products</b> into <b>T1</b>. Remember: T1 stays open because it has more queries to run.",
              ) +
              rpCard(
                "what",
                "Think of it like…",
                "Checking a food bill at the top of the screen (10), then scrolling down to pay while someone edits the menu price!",
              ),
          },
          {
            label: "Non-Repeatable (2/3): T2 Commits 20",
            html: true,
            text:
              rpPill("Committed mid-way", "warn") +
              rpFlow("T2 UPDATE → COMMIT", "products becomes 20", "warn") +
              rpCard(
                "what",
                "Look here first",
                "Watch <b>20</b> fly from <b>T2</b> into the middle <b>products</b> table. T2 didn't break any rule — it committed cleanly!",
              ),
          },
          {
            label: "Non-Repeatable (3/3): Same Query, New Answer!",
            html: true,
            text:
              rpPill("10, then 20!", "bad") +
              rpFlow("T1 2nd read", "Gets 20 (changed!) ✕", "bad") +
              rpCard(
                "bad",
                "Look here first",
                "Check <b>T1</b>: the red 2nd read returned <b>20</b> even though the 1st read inside the <i>exact same transaction</i> returned <b>10</b>!",
              ) +
              rpCard(
                "good",
                "How to fix it",
                "Run reports at <b>Repeatable Read</b>. T1 keeps reading one steady photo (snapshot) of 10 from start to finish.",
              ),
          },
          // --- PHANTOM (6..8) ---
          {
            label: "Phantom (1/3): T1 Counts 3 Orders",
            html: true,
            text:
              rpPill("Read Bug 3 · New row", "info") +
              rpFlow("T1 COUNT(*)", "Sees 3 open orders", "ok") +
              rpCard(
                "tip",
                "Look here first",
                "Check <b>orders</b> (#71, #72, #73) and watch <b>count = 3</b> fly into <b>T1</b>.",
              ) +
              rpCard(
                "what",
                "Think of it like…",
                "Counting <b>3 people in line</b>, turning around for 3 cups, and suddenly spotting a 4th person who just walked in!",
              ),
          },
          {
            label: "Phantom (2/3): T2 Inserts Order #74",
            html: true,
            text:
              rpPill("New row committed", "warn") +
              rpFlow("T2 INSERT #74", "orders now has 4 rows", "warn") +
              rpCard(
                "what",
                "Look here first",
                "Watch brand-new row <b>#74</b> fly from <b>T2</b> into <b>orders</b>. Notice #71–#73 did NOT change — a new matching row joined!",
              ),
          },
          {
            label: "Phantom (3/3): T1 Counts 4!",
            html: true,
            text:
              rpPill("Ghost row appeared!", "bad") +
              rpFlow("T1 2nd COUNT(*)", "3 → 4 open orders ✕", "bad") +
              rpCard(
                "bad",
                "Look here first",
                "<b>T1</b>'s red 2nd count jumped from <b>3 → 4</b> mid-transaction — row #74 appeared like a phantom!",
              ) +
              rpCard(
                "good",
                "How to fix it",
                "Use <b>Repeatable Read</b> (Postgres snapshot stops it) or <b>Serializable</b> in strict SQL standards.",
              ),
          },
          // --- LOST UPDATE (9..14) ---
          {
            label: "Lost Update (1/6): Two Deposits Start",
            html: true,
            text:
              rpPill("Write Bug 1 · Setup", "info") +
              rpFlow("Start: 100", "Goal: 100 + 10 + 20 = 130", "ok") +
              rpCard(
                "tip",
                "Look here first",
                "<b>accounts</b> holds <b>100</b>. T1 will deposit <b>+10</b>, and T2 will deposit <b>+20</b>. Keep <b>130</b> in mind!",
              ) +
              rpCard(
                "what",
                "Think of it like…",
                "Two teammates downloading the same Excel file (<b>100</b>), editing separately, and both hitting Upload!",
              ),
          },
          {
            label: "Lost Update (2/6): T1 Reads 100",
            html: true,
            text:
              rpPill("T1 takes copy", "info") +
              rpFlow("accounts → T1", "T1 reads 100", "ok") +
              rpCard(
                "what",
                "Look here first",
                "Watch <b>100</b> fly into <b>T1</b>. T1 will compute <code>100 + 10 = 110</code> on its side.",
              ),
          },
          {
            label: "Lost Update (3/6): T2 Also Reads 100!",
            html: true,
            text:
              rpPill("Both hold stale 100!", "warn") +
              rpFlow("accounts → T2", "T2 reads 100 too!", "warn") +
              rpCard(
                "why",
                "Look here first",
                "Watch the <b>same 100</b> fly into <b>T2</b> before T1 saves! Even Postgres's default <b>Read Committed</b> allows this.",
              ),
          },
          {
            label: "Lost Update (4/6): T1 Commits 110",
            html: true,
            text:
              rpPill("T1 saved cleanly", "ok") +
              rpFlow("T1: 100 + 10", "accounts becomes 110 ✓", "ok") +
              rpCard(
                "what",
                "Look here first",
                "Watch <b>110</b> fly into <b>accounts</b>. Looks right — but glance at <b>T2</b> on the right: it still holds old <b>100</b>!",
              ),
          },
          {
            label: "Lost Update (5/6): T2 Overwrites With 120!",
            html: true,
            text:
              rpPill("Silent overwrite!", "bad") +
              rpFlow("T2: 100 + 20", "Wipes out T1's +10 ✕", "bad") +
              rpCard(
                "bad",
                "Look here first",
                "Watch <b>120</b> fly from <b>T2</b> and turn <b>accounts</b> RED! <b>Zero errors</b> — both commits said OK, yet +10 vanished!",
              ),
          },
          {
            label: "Lost Update (6/6): 10 Is Missing Forever!",
            html: true,
            text:
              rpPill("120 ≠ 130!", "bad") +
              rpFlow("Fix: Atomic SQL", "balance = balance + 20", "ok") +
              rpCard(
                "good",
                "Cheapest fix (interview favorite!)",
                "Let the database do the math in one atomic line: <code>UPDATE accounts SET balance = balance + 20 WHERE id = 1</code>. Zero stale copy, zero lost money!",
              ) +
              rpCard(
                "tip",
                "Other fixes",
                "Use <code>SELECT … FOR UPDATE</code> (locks the row) or an optimistic <code>version</code> column check.",
              ),
          },
          // --- WRITE SKEW (15..20) ---
          {
            label: "Write Skew (1/6): Rule ≥1 Doctor On Call",
            html: true,
            text:
              rpPill("Write Bug 2 · Setup", "info") +
              rpFlow("Alice = yes · Bob = yes", "Rule: ≥1 stays on call", "ok") +
              rpCard(
                "tip",
                "Look here first",
                "Check the middle <b>doctors</b> table: both Alice and Bob are on call (<b>yes</b>). Watch closely — they will edit <b>two different rows</b>!",
              ) +
              rpCard(
                "what",
                "Think of it like…",
                "Two roommates checking the fridge, seeing milk left, and <b>both deciding</b> the other will buy more — next morning, zero milk!",
              ),
          },
          {
            label: "Write Skew (2/6): T1 Checks Count = 2",
            html: true,
            text:
              rpPill("Alice checks rule", "info") +
              rpFlow("doctors → T1", "Sees 2 on call ✓", "ok") +
              rpCard(
                "what",
                "Look here first",
                "Watch <b>count = 2</b> fly into <b>T1</b>. Since 2 ≥ 1, Alice's app thinks it is safe for her to leave.",
              ),
          },
          {
            label: "Write Skew (3/6): T2 Checks Count = 2!",
            html: true,
            text:
              rpPill("Bob also sees 2!", "warn") +
              rpFlow("doctors → T2", "Sees 2 on call too!", "warn") +
              rpCard(
                "why",
                "Look here first",
                "Watch <b>count = 2</b> ALSO fly into <b>T2</b>! Because Alice hasn't saved yet, Bob's check also says 'safe to leave'.",
              ),
          },
          {
            label: "Write Skew (4/6): Alice Leaves",
            html: true,
            text:
              rpPill("T1 edits Alice's row", "warn") +
              rpFlow("T1 → doctors/Alice", "Alice becomes no", "warn") +
              rpCard(
                "what",
                "Look here first",
                "Watch <b>Alice → no</b> fly into Alice's row <i>only</i>. Notice Bob's row wasn't touched at all.",
              ),
          },
          {
            label: "Write Skew (5/6): Bob Leaves Too!",
            html: true,
            text:
              rpPill("Different rows edited!", "bad") +
              rpFlow("T2 → doctors/Bob", "0 row conflict ✕", "bad") +
              rpCard(
                "bad",
                "Look here first",
                "Watch <b>Bob → no</b> fly into Bob's <b>different</b> row! Because Alice's row ≠ Bob's row, even <b>Repeatable Read</b> sees zero clash and lets both commit!",
              ),
          },
          {
            label: "Write Skew (6/6): 0 Doctors Left On Call!",
            html: true,
            text:
              rpPill("Rule broken: 0 left!", "bad") +
              rpFlow("Fix: SERIALIZABLE", "Retry error 40001 ✓", "ok") +
              rpCard(
                "good",
                "How to fix Write Skew",
                "Run at <b>SERIALIZABLE</b> isolation (and retry error <code>40001</code> in your app), OR lock one shared parent row (the shift itself) with <code>FOR UPDATE</code>.",
              ) +
              rpCard(
                "why",
                "Interview takeaway",
                "Lost Update = <b>same row</b> overwritten. Write Skew = <b>different rows</b> breaking one shared rule!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "All 5 Concurrency Bugs in Plain English",
        subtitle: "Keep this 1-line cheat sheet handy while watching rows fly between T1, the DB table, and T2.",
        chain: ["Dirty Read", "Non-repeatable", "Phantom", "Lost Update", "Write Skew"],
        items: [
          { badge: "Read 1", label: "Dirty Read: reading uncommitted data", detail: "T1 edits 100→50 without committing; T2 reads 50; T1 rolls back!", tone: "bad" },
          { badge: "Read 2", label: "Non-repeatable: same row changes mid-TX", detail: "T1 reads price=10, T2 commits 20, T1 reads again and sees 20.", tone: "warn" },
          { badge: "Read 3", label: "Phantom: new matching row appears", detail: "T1 counts 3 open orders, T2 inserts #74, T1 counts 4!", tone: "warn" },
          { badge: "Write 1", label: "Lost Update: second write erases first", detail: "Both read 100; T1 writes 110; T2 writes 120 — T1's +10 vanished!", tone: "bad" },
          { badge: "Write 2", label: "Write Skew: different rows break one rule", detail: "Alice & Bob each see 2 doctors on call and both leave → 0 left!", tone: "bad" },
        ],
      },
      text: [
        "Watch database rows fly live between <b>T1</b>, the stored table, and <b>T2</b> — check the <b>Look here first</b> bar and highlighted SQL right underneath.",
      ],
      learned: 3,
    }),
    base({
      short: "MVCC & Levels",
      tag: "TECHNIQUE",
      title: "How MVCC works & the 4 isolation levels",
      scene: {
        kind: "acid-mvcc",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "MVCC & isolation",
        moments: [
          {
            label: "MVCC 1: Reader Saves Snapshot (v1)",
            html: true,
            text:
              rpPill("Photo of the table", "info") +
              rpFlow("Reader (T1)", "Reads row v1 = ₹10", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>Google Doc version history</b>. You stay calmly reading Version 1 while a teammate edits Version 2!",
              ) +
              rpCard(
                "what",
                "What MVCC means",
                "<b>Multi-Version Concurrency Control</b> keeps older copies of changed rows instead of overwriting them in place.",
              ),
          },
          {
            label: "MVCC 2: Writer Appends v2 (No Overwrite)",
            html: true,
            text:
              rpPill("Zero overwriting", "ok") +
              rpFlow("Writer (T2)", "Writes new row v2 = ₹20", "ok") +
              rpCard(
                "what",
                "Why keep v1?",
                "Because Reader T1 is still using it! T2 safely builds <code>v2</code> right beside <code>v1</code> without touching T1's view.",
              ),
          },
          {
            label: "MVCC 3: Zero Blocking Between Read & Write",
            html: true,
            text:
              rpPill("Readers never wait ✓", "ok") +
              rpFlow("T1 sees v1 · T2 commits v2", "0 waits!", "ok") +
              rpCard(
                "good",
                "Big performance win",
                "Reports and dashboards keep high <b>throughput</b> (speed / tasks per second) without freezing live checkouts! Later, <b>Postgres <code>VACUUM</code></b> (background garbage collector) quietly cleans up old versions nobody needs.",
              ),
          },
          {
            label: "Level 1: Read Uncommitted (Riskiest)",
            html: true,
            text:
              rpPill("Allows all 5 bugs", "bad") +
              rpFlow("No snapshot", "Dirty Reads allowed!", "bad") +
              rpCard(
                "bad",
                "Avoid in real apps",
                "Users can literally read another transaction's half-finished math before it rolls back! Almost never used in production.",
              ),
          },
          {
            label: "Level 2: Read Committed (Postgres Default)",
            html: true,
            text:
              rpPill("Postgres default", "warn") +
              rpFlow("Blocks Dirty Reads", "4 bugs can still slip!", "warn") +
              rpCard(
                "why",
                "Interview favorite!",
                "Most freshers assume default Postgres stops Lost Updates. <b>It doesn't!</b> For wallets or last tickets, add an atomic <code>UPDATE … WHERE qty &gt; 0</code> or <code>FOR UPDATE</code> lock.",
              ),
          },
          {
            label: "Level 3: Repeatable Read (MySQL Default)",
            html: true,
            text:
              rpPill("MySQL InnoDB default", "ok") +
              rpFlow("1 snapshot per TX", "Reads stay consistent ✓", "ok") +
              rpCard(
                "good",
                "Great for reports",
                "Default in <b>InnoDB</b> (MySQL's default engine). Your transaction keeps seeing one steady photo (v1) from start to finish. Just watch out: <b>Write Skew</b> (two different rows breaking one rule) can still sneak past!",
              ),
          },
          {
            label: "Level 4: Serializable (Strictest)",
            html: true,
            text:
              rpPill("Stops all 5 bugs ✓", "ok") +
              rpFlow("Pretends TXs ran 1-by-1", "Safe, adds retries", "ok") +
              rpCard(
                "bad",
                "What you pay",
                "Highest safety, lowest <b>concurrency</b> (users running at once). When two transactions conflict, the DB <b>aborts</b> one (cancels &amp; asks to retry) — so your app code <b>must retry</b> it!",
              ),
          },
        ],
      },
      text: ["Step 1→7 to watch MVCC version cards and compare all 4 isolation levels against the 5 bugs."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the cheapest safe fix for each bug",
      scene: {
        kind: "acid-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the cheapest fix",
        moments: [
          {
            label: "Case 1: Last Ticket Sold Twice",
            html: true,
            text:
              rpPill("1 fast atomic SQL line", "ok") +
              rpFlow("UPDATE … WHERE qty > 0", "Zero double-sell ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "One turnstile at a stadium gate—only 1 person squeezes through at a time, and the counter checks <i>qty &gt; 0</i> in the exact same step!",
              ) +
              rpCard(
                "good",
                "Why it beats SERIALIZABLE",
                "Locks only that single ticket row for microseconds — fast, tiny, and zero retries needed for most traffic! When conflicts are rare, an optimistic <b>version column</b> (a row counter checked before saving) works too.",
              ),
          },
          {
            label: "Case 2: Report While Writes Run",
            html: true,
            text:
              rpPill("Snapshot reads (MVCC)", "ok") +
              rpFlow("REPEATABLE READ", "Reads v1 while orders write v2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting cash inside a locked glass room using a photograph taken at midnight while the cashiers keep ringing up morning shoppers!",
              ) +
              rpCard(
                "why",
                "Extra scale tip",
                "For huge monthly reports, route queries to a <b>read replica</b> (a read-only DB copy) so the main DB stays snappy for checkout.",
              ),
          },
          {
            label: "Case 3: At Least 1 Doctor On Call",
            html: true,
            text:
              rpPill("Stops Write Skew!", "warn") +
              rpFlow("SERIALIZABLE / Lock", "0 doctors impossible ✓", "ok") +
              rpCard(
                "what",
                "Why ordinary locks miss it",
                "Alice writes Alice's row and Bob writes Bob's row — so no single row overlaps! Only locking the shared shift row (<code>FOR UPDATE</code>) or <code>SERIALIZABLE</code> catches it.",
              ) +
              rpCard("bad", "Watch out", "When <code>SERIALIZABLE</code> cancels one conflicting edit, your app must catch the error and retry cleanly."),
          },
          {
            label: "Case 4: Money Across 2 Services",
            html: true,
            text:
              rpPill("Saga + Outbox", "ok") +
              rpFlow("Orders DB TX", "Outbox → Event → Undo if fail", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Booking a trip online: if your hotel cancels after your flight booked, the travel app runs an <b>automatic refund</b> (compensation) instead of freezing every airline seat worldwide!",
              ) +
              rpCard(
                "what",
                "How Outbox + Saga work",
                "Save the order and an <b>Outbox</b> row (a 'to-send' table saved in the same TX) together so the event never gets lost, then let a <b>Saga</b> undo earlier steps if Payment fails.",
              ) +
              rpCard(
                "bad",
                "Why NOT 2PC?",
                "<b>2PC</b> (two-phase commit — slow coordinator lock) locks two separate microservice DBs across a network — if one stalls, both stay frozen!",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see the winning architecture diagram and why it is the cheapest safe fix."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to explain ACID & Transactions simply",
      scene: {
        kind: "acid-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Fresher cheat sheet",
        moments: [
          {
            label: "Full Flow: Explain ACID in 30 Seconds",
            html: true,
            text:
              rpPill("Start simple · 30 seconds", "ok") +
              rpFlow("BEGIN…COMMIT", "A · C · I · D + WAL ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Swapping ₹500 between two wallets: <b>all-or-nothing</b> (A), <b>valid rules</b> like no negative balance (C), <b>no messy overlaps</b> between users (I), and <b>saved on disk</b> in a <b>WAL</b> (Write-Ahead Log — saved to disk before OK) (D)!",
              ) +
              rpCard(
                "what",
                "30-second spoken answer",
                "<i>“ACID makes a multi-step transfer act like one unbreakable move: Atomicity rolls back partial crashes, Consistency enforces DB rules, Isolation separates overlapping users with MVCC snapshots, and Durability flushes the WAL to disk before saying COMMIT OK.”</i>",
              ),
          },
          {
            label: "Q1 · Crash safe: Why Won't a Power Cut Lose Money?",
            html: true,
            text:
              rpPill("WAL + ROLLBACK vs fsync", "ok") +
              rpFlow("Crash before COMMIT → Undo", "After fsync → Kept ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a bank receipt in a safety diary before handing over cash: if the lights die <b>before</b> the 'Done' stamp, you erase the draft; <b>after</b> the stamp is on disk, it survives any power cut!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Every edit is logged in the <b>WAL</b> first. If power dies mid-transfer with no commit record, restart runs <b>ROLLBACK</b> so Alice gets her ₹500 back. Once <code>fsync</code> flushes the WAL to disk before returning <code>COMMIT OK</code>, the transfer is durable forever.”</i>",
              ),
          },
          {
            label: "Q2 · Double-spend: Stop Two Buyers Grabbing the Last Ticket",
            html: true,
            text:
              rpPill("3-way race fix", "warn") +
              rpFlow("PG default (RC) = unsafe", "Pick cheapest fix ✓", "ok") +
              rpCard(
                "what",
                "The 3-way fix (interview gold!)",
                "For a flash-sale last ticket or double withdrawal at Postgres's default Read Committed:<br/><b>1) 1-step math:</b> <code>UPDATE items SET qty = qty - 1 WHERE id = 42 AND qty &gt; 0</code> (cheapest!).<br/><b>2) Multi-step checks:</b> <code>SELECT … FOR UPDATE</code> (locks the row until commit).<br/><b>3) Rare conflicts:</b> optimistic <code>version</code> column check (retry if 0 rows updated).",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Assuming <code>BEGIN…COMMIT</code> alone stops double-spend — plain read-then-write still suffers a <b>Lost Update</b>!",
              ),
          },
          {
            label: "Q3 · Write skew: Why Isn't REPEATABLE READ Enough?",
            html: true,
            text:
              rpPill("Different rows, 1 rule", "bad") +
              rpFlow("Alice row ≠ Bob row", "SERIALIZABLE + 40001 ✓", "ok") +
              rpCard(
                "what",
                "Why REPEATABLE READ misses it",
                "For <i>“≥1 doctor stays on call”</i>, Alice updates Alice's row and Bob updates Bob's row. Because they touch <b>different rows</b>, no row lock collides — both commit and leave 0 doctors on call!",
              ) +
              rpCard(
                "good",
                "Say this in simple words",
                "<i>“To stop Write Skew, I either run at <b>SERIALIZABLE</b> isolation and retry Postgres error <code>40001</code>, or lock one shared <code>shift</code> row with <code>SELECT … FOR UPDATE</code> so both doctors queue on the same lock.”</i>",
              ),
          },
          {
            label: "Q4 · Cross-service: Keep Order DB & Payment Event in Sync",
            html: true,
            text:
              rpPill("Outbox + Saga (not 2PC)", "ok") +
              rpFlow("Order + Outbox in 1 TX", "Relay → Payment / Undo ✓", "ok") +
              rpCard(
                "bad",
                "The dual-write crash trap",
                "If your app saves the order to DB and then crashes before publishing to Kafka/Payment, you get an order with no payment (or a charge with no order)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I use the <b>Outbox</b> pattern — save the order and a 'to-send' row in the <b>same DB TX</b>, then a relay publishes the event reliably. Across services, I use a <b>Saga</b> (compensating undo steps if Payment fails) instead of slow <b>2PC</b> coordinator locks.”</i>",
              ),
          },
        ],
      },
      text: ["Click any tab or Q&A card to spotlight that exact concept on the whiteboard and read the plain-English answer."],
      learned: 5,
    }),
  ],
};
