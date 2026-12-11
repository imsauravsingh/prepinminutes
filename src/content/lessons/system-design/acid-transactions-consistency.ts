import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * ACID, isolation and transactions. The candidate leaves able to name the four ACID promises, the five concurrency
 * anomalies, the real defaults, how MVCC works, and the cheapest fix per race.
 * Engines per step: 1 Board columns · 2 PrepSim trace · 3 PrepSim trace · 4 diagram + focus · 5 Board columns ·
 * 6 PrepSim live · 7 Board pick · 8 Board flip.
 * All simulated numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

export const READ_ANOMALY_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Read anomalies: two sessions, one row (illustrative values)",
  vars: [
    { id: "t1", label: "Session T1", text: true },
    { id: "t2", label: "Session T2", text: true },
    { id: "db", label: "Committed value", text: true },
  ],
  frames: [
    {
      vars: { t1: "UPDATE balance = 50 (not committed)", t2: "idle", db: "balance = 100" },
      hot: "t1",
      note: "<b>Dirty read</b>, 1/3. T1 changes the balance but has not committed.",
    },
    {
      vars: { t1: "still open", t2: "SELECT balance returns 50", db: "balance = 100" },
      hot: "t2",
      tone: "bad",
      note: "<b>Dirty read</b>, 2/3. T2 sees <b>50</b>, a value nobody committed. Wrong value seen.",
    },
    {
      vars: { t1: "ROLLBACK", t2: "acted on 50", db: "balance = 100" },
      hot: "t2",
      tone: "bad",
      note: "<b>Dirty read</b>, 3/3. The 50 never existed, yet T2 used it. Read Committed and above stop this.",
    },
    {
      vars: { t1: "BEGIN, SELECT price returns 10", t2: "idle", db: "price = 10" },
      hot: "t1",
      note: "<b>Non-repeatable read</b>, 1/3. T1 reads the price once.",
    },
    {
      vars: { t1: "open", t2: "UPDATE price = 20, COMMIT", db: "price = 20" },
      hot: "t2",
      note: "<b>Non-repeatable read</b>, 2/3. T2 commits a change in the middle of T1.",
    },
    {
      vars: { t1: "SELECT price returns 20", t2: "done", db: "price = 20" },
      hot: "t1",
      tone: "bad",
      note: "<b>Non-repeatable read</b>, 3/3. Same query, same transaction, <b>10 then 20</b>. Wrong value seen.",
    },
    {
      vars: { t1: "BEGIN, COUNT orders returns 3", t2: "idle", db: "3 orders" },
      hot: "t1",
      note: "<b>Phantom</b>, 1/3. T1 counts the rows that match a condition.",
    },
    {
      vars: { t1: "open", t2: "INSERT a matching order, COMMIT", db: "4 orders" },
      hot: "t2",
      note: "<b>Phantom</b>, 2/3. T2 adds a new row that matches T1's condition.",
    },
    {
      vars: { t1: "COUNT orders returns 4", t2: "done", db: "4 orders" },
      hot: "t1",
      tone: "bad",
      note: "<b>Phantom</b>, 3/3. A row <b>appeared</b> mid-transaction: 3 then 4. Wrong value seen.",
    },
  ],
};

export const WRITE_ANOMALY_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Write anomalies: both sessions commit, result is wrong (illustrative values)",
  vars: [
    { id: "t1", label: "Session T1", text: true },
    { id: "t2", label: "Session T2", text: true },
    { id: "db", label: "Committed value", text: true },
  ],
  frames: [
    {
      vars: { t1: "idle", t2: "idle", db: "balance = 100" },
      note: "<b>Lost update</b>, 1/6. Two buyers each add money to one balance. Each does read, compute, write.",
    },
    {
      vars: { t1: "SELECT balance returns 100", t2: "idle", db: "balance = 100" },
      hot: "t1",
      note: "<b>Lost update</b>, 2/6. T1 reads 100.",
    },
    {
      vars: { t1: "holds 100", t2: "SELECT balance returns 100", db: "balance = 100" },
      hot: "t2",
      note: "<b>Lost update</b>, 3/6. T2 also reads 100, before T1 writes.",
    },
    {
      vars: { t1: "UPDATE balance = 110, COMMIT", t2: "holds 100", db: "balance = 110" },
      hot: "t1",
      note: "<b>Lost update</b>, 4/6. T1 adds 10 and commits.",
    },
    {
      vars: { t1: "done", t2: "UPDATE balance = 120, COMMIT", db: "balance = 120" },
      hot: "t2",
      tone: "bad",
      note: "<b>Lost update</b>, 5/6. T2 adds 20 to its stale 100 and overwrites. Both succeeded.",
    },
    {
      vars: { t1: "done", t2: "done", db: "balance = 120, should be 130" },
      hot: "db",
      tone: "bad",
      note: "<b>Lost update</b>, 6/6. T1's +10 is gone. Fixes are in step 6.",
    },
    {
      vars: { t1: "idle", t2: "idle", db: "Alice on call, Bob on call (2)" },
      note: "<b>Write skew</b>, 1/6. Rule: at least one doctor must stay on call. Two are.",
    },
    {
      vars: { t1: "COUNT on call returns 2, so Alice may leave", t2: "idle", db: "2 on call" },
      hot: "t1",
      note: "<b>Write skew</b>, 2/6. T1 checks the rule: 2 on call, safe to leave.",
    },
    {
      vars: { t1: "holds 2", t2: "COUNT on call returns 2, so Bob may leave", db: "2 on call" },
      hot: "t2",
      note: "<b>Write skew</b>, 3/6. T2 checks the same rule and sees 2 as well.",
    },
    {
      vars: { t1: "UPDATE Alice off, COMMIT", t2: "holds 2", db: "Bob on call (1)" },
      hot: "t1",
      note: "<b>Write skew</b>, 4/6. T1 writes <b>Alice's</b> row only.",
    },
    {
      vars: { t1: "done", t2: "UPDATE Bob off, COMMIT", db: "nobody on call (0)" },
      hot: "t2",
      tone: "bad",
      note: "<b>Write skew</b>, 5/6. T2 writes <b>Bob's</b> row. Different rows, so no write conflict is raised.",
    },
    {
      vars: { t1: "rule was true when checked", t2: "rule was true when checked", db: "0 on call: rule broken" },
      hot: "db",
      tone: "bad",
      note: "<b>Write skew</b>, 6/6. Each check passed, the rule is broken. Not a lost update: no row was overwritten.",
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
  metricsSpec: [{ id: "block", label: "Reader blocked?", icon: "alert" }],
  learn: [
    "Say what each ACID letter promises, and that Consistency is not CAP consistency",
    "Recognise dirty read, non-repeatable read, phantom, lost update and write skew by sequence",
    "Explain MVCC: row versions and snapshots, and what they cost",
    "State the isolation levels, the real Postgres and MySQL defaults, and what each still allows",
    "Pick the cheapest fix for a race and name its cost",
    "Know where one database transaction stops",
  ],
  steps: [
    base({
      short: "ACID",
      tag: "PROBLEM",
      title: "ACID, letter by letter",
      text: [
        "The interview opener: <b>what does ACID stand for, and which letter is the hard one?</b> Reveal each row and say it out loud.",
        "<b>Consistency</b> here means your rules (constraints, balances that add up) hold. It is not CAP consistency, which is replicas agreeing. <b>Isolation</b> is the hard letter, because it has levels and trade-offs.",
        "For the atomic transfer and rollback trace, see <b>sql-vs-nosql-modeling</b>. This lesson is about what happens when two transactions overlap.",
      ],
      learned: 1,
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
      short: "Read bugs",
      tag: "PROBLEM",
      title: "Reading wrong values",
      text: [
        "Two sessions, T1 and T2, take turns on one row. <b>9 frames</b>, three anomalies of 3 frames each. Press the arrow to step, and watch the red frame where the wrong value shows up. Values are illustrative.",
        "<b>Dirty read</b>: you see an uncommitted change. <b>Non-repeatable read</b>: the same row reads differently twice. <b>Phantom</b>: a new matching row appears between two queries.",
      ],
      learned: 1,
      sim: READ_ANOMALY_SIM,
    }),
    base({
      short: "Write bugs",
      tag: "PROBLEM",
      title: "Both commit, result is wrong",
      text: [
        "<b>12 frames</b>, press the arrow. Frames 1 to 6 show a <b>lost update</b>: both sessions read 100, both write, one effect vanishes (illustrative amounts).",
        "Frames 7 to 12 show <b>write skew</b>: two on-call doctors each see 2 on call and each leave, so 0 remain. They write different rows, so nothing overwrites. Fixes come in step 6.",
      ],
      learned: 2,
      sim: WRITE_ANOMALY_SIM,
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
        "Reveal each row. Defaults: <b>Postgres is Read Committed</b>, <b>MySQL InnoDB is Repeatable Read</b>. Postgres treats Read Uncommitted as Read Committed, so it never allows dirty reads.",
        "Postgres Repeatable Read is snapshot isolation: no phantoms, but <b>write skew still happens</b>. Serializable blocks all five but aborts a transaction with a retryable error (SQLSTATE 40001).",
        "The SQL standard's table differs from real engines. Check your engine.",
      ],
      learned: 4,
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
      tag: "SOLUTION",
      title: "Race the fixes",
      text: [
        "RC = Read Committed, RR = Repeatable Read. Live sim, all numbers illustrative. Switches: <b>RC, no fix, high</b>, <b>RC, row lock, high</b>, <b>RC, version check, high</b>, <b>RR, no fix, high</b>, <b>Serializable, high</b>, then the same four at low contention: <b>RC, no fix, low</b>, <b>RC, row lock, low</b>, <b>RC, version check, low</b>, <b>Serializable, low</b>.",
        "Read the counters: <b>Lost updates / write skew</b>, <b>Aborts / retries</b>, <b>Lock waits</b> and <b>Throughput: avg ms per request</b> (higher ms means lower throughput).",
        "Row lock trades waits for safety. A version check trades retries. Serializable trades the most aborts. The cheapest fix of all is an atomic <code>UPDATE stock = stock - 1 WHERE stock &gt; 0</code>.",
      ],
      learned: 5,
      sim: RACE_SIM,
    }),
    base({
      short: "Decide",
      tag: "SOLUTION",
      title: "Cheapest tool that stops the bug",
      text: [
        "Pick the scenario, then decide. Use the cheapest tool that stops <b>that</b> anomaly, and say its cost.",
        "A single-database transaction stops at the database. Across two services it does not help.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "ticket",
            label: "Last ticket sold twice",
            rows: [
              ["Tempting", "Read stock in the app, then write stock - 1", "bad"],
              ["Better", "Atomic UPDATE with WHERE stock > 0, or FOR UPDATE", "good"],
              ["Cost accepted", "A row lock makes buyers queue on a hot item"],
            ],
            verdict:
              "Read then write is a lost update at Read Committed. An atomic update is cheapest. A lock is the fallback. Cost: waits on a hot row.",
          },
          {
            id: "report",
            label: "Report reads while writes run",
            rows: [
              ["Tempting", "Run the report at Serializable", "bad"],
              ["Better", "Repeatable Read snapshot, or Read Committed if drift is fine", "good"],
              ["Cost accepted", "A snapshot may be slightly stale and keeps old versions"],
            ],
            verdict:
              "A report needs one consistent view, not write protection. A snapshot gives it, and readers do not block writers. Serializable adds aborts for nothing.",
          },
          {
            id: "oncall",
            label: "At least one on-call doctor",
            rows: [
              ["Tempting", "Repeatable Read, since each check passes", "bad"],
              ["Better", "Serializable with retry, or lock the roster rows first", "good"],
              ["Cost accepted", "Aborts and retries, or waits on the lock"],
            ],
            verdict:
              "Two checks pass on one snapshot, then both leave: write skew, which Repeatable Read allows. Serializable or an explicit lock stops it. Cost: retries or waits.",
          },
          {
            id: "cross",
            label: "Money across two services",
            rows: [
              ["Tempting", "One BEGIN and COMMIT around both calls", "bad"],
              ["Better", "A saga or two-phase commit: see those topics", "good"],
              ["Cost accepted", "More moving parts, and eventual consistency"],
            ],
            verdict:
              "A transaction covers one database. Two services with two databases need a saga or two-phase commit, covered in the later distributed transaction topics. Cost: complexity.",
          },
        ],
      },
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        'Tap each card to turn it. The 30-second answer: <b>"ACID is atomic, consistent, isolated, durable. Consistency means my invariants hold, not CAP. Isolation is the hard one: Postgres defaults to Read Committed and MySQL to Repeatable Read, and both still allow some anomalies, such as write skew. I stop a specific race with an atomic update, a row lock, a version check with retry, or Serializable with retry, and I pay in waits or aborts. A transaction covers one database."</b>',
        "Next topics: distributed transactions with sagas and two-phase commit, and database-indexing-optimization.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. ACID letters",
            sub: "A, C, I, D",
            back: "Atomic: all or nothing. Consistent: your invariants hold, not CAP. Isolated: overlap is safe. Durable: commit survives a crash.",
          },
          {
            id: "f2",
            text: "2. Read anomalies",
            sub: "dirty, non-repeatable, phantom",
            back: "Dirty: see uncommitted data. Non-repeatable: same row, two values. Phantom: a new matching row appears.",
          },
          {
            id: "f3",
            text: "3. Write anomalies",
            sub: "lost update, write skew",
            back: "Lost update: both read, both write, one effect gone. Write skew: each check passes on its own snapshot, together they break a rule.",
          },
          {
            id: "f4",
            text: "4. MVCC",
            sub: "versions and snapshots",
            back: "Writes create new row versions, reads use a snapshot, so readers and writers do not block. Cost: old versions kept, cleaned later.",
          },
          {
            id: "f5",
            text: "5. Defaults",
            sub: "Postgres, MySQL",
            back: "Postgres: Read Committed (Read Uncommitted acts as it). MySQL InnoDB: Repeatable Read. Postgres Repeatable Read still allows write skew.",
          },
          {
            id: "f6",
            text: "6. Fix costs",
            sub: "lock, version, Serializable",
            back: "Atomic update: cheapest. Row lock: waits. Version check: retries under contention. Serializable: most aborts, retry on 40001.",
          },
          {
            id: "f7",
            text: "7. Where it stops",
            sub: "one database",
            back: "A transaction covers one database. Across services use a saga or two-phase commit: later topics.",
          },
        ],
      },
    }),
  ],
};
