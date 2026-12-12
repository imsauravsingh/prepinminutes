import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Distributed Caching: Redis, Strategies, Eviction & Invalidation. The candidate leaves able to pick a cache and a write strategy by its
 * stale or loss window, explain the update race and why we delete after commit plus a TTL, choose an eviction policy, name stampede,
 * hot key, penetration and avalanche with one fix each, compare Sentinel and Cluster (16384 slots), explain async replication loss
 * and say what happens when the cache dies.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 PrepSim trace · 4 exchanges + explain · 5 PrepSim live ·
 * 6 exchanges + columns · 7 simChapters (trace, live) · 8 compare · 9 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3: price 10 is cached with TTL 300 s. Two writers race; then the same writers with delete after commit. */
export const RACE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "The update race: set versus delete (illustrative, TTL 300 s)",
  pace: 2.8,
  vars: [
    { id: "db", label: "Database", text: true },
    { id: "cache", label: "Cache", text: true },
    { id: "result", label: "Result", text: true },
  ],
  frames: [
    {
      vars: { db: "price 10", cache: "price 10", result: "In sync" },
      hot: "cache",
      note: "<b>Start with set</b>: price 10 is cached with a <b>TTL of 300 s</b>. Writer A wants 12. Writer B wants 15 right after.",
    },
    {
      vars: { db: "price 12 (A)", cache: "price 10", result: "Cache behind" },
      hot: "db",
      note: "<b>A commits</b> 12 to the database. A has not touched the cache yet; it is slow.",
    },
    {
      vars: { db: "price 15 (B)", cache: "price 10", result: "Cache behind" },
      hot: "db",
      note: "<b>B commits</b> 15 to the database. The database now holds the final price.",
    },
    {
      vars: { db: "price 15", cache: "price 15 (B set)", result: "In sync" },
      hot: "cache",
      note: "<b>B sets the cache</b> to 15. Everything looks right so far.",
      tone: "good",
    },
    {
      vars: { db: "price 15", cache: "price 12 (A set)", result: "Wrong up to 300 s" },
      hot: "result",
      note: "<b>The slow A finally sets the cache</b> to 12. The cache shows 12 and the database holds 15. Nothing fixes it until the <b>TTL of 300 s</b> runs out, so shoppers can see the wrong price for up to 300 s.",
      tone: "bad",
    },
    {
      vars: { db: "price 10", cache: "price 10", result: "In sync" },
      hot: "cache",
      note: "<b>Replay with delete after commit</b>: the same start. The rule is: commit to the database first, then <code>DEL</code> the key. Never set it.",
    },
    {
      vars: { db: "price 15 (A then B)", cache: "price 10", result: "Cache behind" },
      hot: "db",
      note: "<b>A commits 12, B commits 15</b>. Each commit is followed by a delete, so neither writer decides what the cache holds.",
    },
    {
      vars: { db: "price 15", cache: "empty", result: "Safe" },
      hot: "cache",
      note: "<b>Both writers DEL the key</b>. The cache is empty. Late deletes cannot leave a wrong value behind.",
      tone: "good",
    },
    {
      vars: { db: "price 15", cache: "price 15 (reader)", result: "In sync" },
      hot: "cache",
      note: "<b>The next read misses</b>, loads 15 from the database and caches it. The order of the two writers no longer matters.",
      tone: "good",
    },
    {
      vars: { db: "price 12", cache: "empty", result: "Reader in flight" },
      hot: "db",
      note: "<b>Edge case</b>: a reader misses and loads 12 from the database, but it is slow and has not cached it yet.",
      tone: "warn",
    },
    {
      vars: { db: "price 15", cache: "empty", result: "Reader in flight" },
      hot: "db",
      note: "<b>The writer commits 15 and deletes the key</b>. The cache is empty, but the slow reader still holds 12.",
      tone: "warn",
    },
    {
      vars: { db: "price 15", cache: "price 12 (reader)", result: "Stale up to 300 s" },
      hot: "result",
      note: "<b>The reader caches 12</b>. A delete cannot stop this. The stale value lives until the TTL, so <b>the TTL is the backstop</b>, not an extra. Delete before the commit is worse: a reader refills the old price right away.",
      tone: "bad",
    },
    {
      vars: { db: "price 15", cache: "price 15 (reloaded)", result: "Fixed by TTL" },
      hot: "cache",
      note: "<b>After 300 s the key expires</b>, the next read loads 15. Delayed double delete exists, but it is only a mention here.",
      tone: "good",
    },
  ],
};

/** Step 5: shares of requests per path (weights total 100). The check recomputes every counter and note. */
export const FAILURE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Four cache failures and their fixes (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "app", label: "App servers", color: "client" },
    { id: "redis", label: "Redis (spread keys)", color: "cache" },
    { id: "hotn", label: "Redis node with the hot key", color: "cache" },
    { id: "db", label: "Database", color: "db" },
  ],
  paths: [
    { id: "hit", label: "Served from Redis", weight: 95, hops: ["app", "redis"], ms: 2, tone: "good" },
    { id: "db", label: "Miss, loaded from the database", weight: 5, hops: ["app", "redis", "db"], ms: 50, tone: "warn" },
    { id: "hot", label: "Read of the one hot key", weight: 0, hops: ["app", "hotn"], ms: 2, tone: "bad" },
  ],
  counters: [
    { label: "Requests that reach the database (%)", value: { path: "db", as: "pct" }, warnAbove: 20 },
    { label: "Requests on the hot node (%)", value: { path: "hot", as: "pct" }, warnAbove: 50 },
    { label: "Average latency (ms)", value: "avg", warnAbove: 20 },
  ],
  switches: [
    {
      id: "stamp",
      label: "Stampede: a popular key expires",
      weights: { hit: 60, db: 40, hot: 0 },
      note: "10,000 req/s want one key and a load takes 50 ms, so about <b>500</b> requests load the same row at once. Database share jumps to <b>40%</b>.",
    },
    {
      id: "stampFix",
      label: "Stampede + fix: single-flight lock",
      weights: { hit: 95, db: 5, hot: 0 },
      note: "One request loads while the rest wait for its answer: <b>1</b> load instead of 500 with a short lock on the key (in-process merging gives one load per app server). Early refresh before expiry avoids the wait. Share back to <b>5%</b>.",
    },
    {
      id: "hotk",
      label: "Hot key: one key pins one node",
      weights: { hit: 15, db: 5, hot: 80 },
      ms: { hot: 40 },
      note: "<b>100,000</b> reads/s on one key land on one node, which handles about 100,000 ops/s. <b>80%</b> of traffic sits on it and latency climbs.",
    },
    {
      id: "hotkFix",
      label: "Hot key + fix: copies price#0..#7",
      weights: { hit: 85, db: 5, hot: 10 },
      note: "Eight copies spread across nodes, about <b>12,500</b> reads/s each. The busiest copy now takes <b>10%</b> of traffic, one eighth of before. A 1 s near-cache in the app also works.",
    },
    {
      id: "pene",
      label: "Penetration: ids that do not exist",
      weights: { hit: 40, db: 60, hot: 0 },
      note: "<b>1,000</b> req/s ask for ids that are not in the database. They always miss and always reach it. Database share <b>60%</b>.",
    },
    {
      id: "peneFix",
      label: "Penetration + fix: cache the null, Bloom filter",
      weights: { hit: 95, db: 5, hot: 0 },
      note: "Cache <b>not found</b> for 60 s, or reject unknown ids with a Bloom filter. The 1,000 req/s drop to about <b>0</b> at the database; share back to <b>5%</b>.",
    },
    {
      id: "aval",
      label: "Avalanche: 100,000 keys expire together",
      weights: { hit: 30, db: 70, hot: 0 },
      note: "All <b>100,000</b> keys were cached with TTL 600 s, so they expire in the same second. Database share <b>70%</b> in one spike.",
    },
    {
      id: "avalFix",
      label: "Avalanche + fix: jitter the TTL ±10%",
      weights: { hit: 95, db: 5, hot: 0 },
      note: "TTL 600 s ±10% means 540 to 660 s, a spread of <b>120 s</b>. About <b>830</b> expiries/s (100,000 / 120) instead of one spike. Share back to <b>5%</b>.",
    },
  ],
};

/** Step 7 chapter A: async replication loss, then WAIT 1. */
export const REPLICATION_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Async replication: acked, then lost (illustrative)",
  pace: 2.8,
  vars: [
    { id: "primary", label: "Primary", text: true },
    { id: "replica", label: "Replica", text: true },
    { id: "client", label: "Client was told", text: true },
  ],
  frames: [
    {
      vars: { primary: "price 12", replica: "price 12", client: "—" },
      hot: "primary",
      note: "<b>Start</b>: one primary and one replica, three Sentinels watching. Both hold price 12.",
    },
    {
      vars: { primary: "price 15", replica: "price 12 (copy in flight)", client: "OK" },
      hot: "client",
      note: "<b>SET price 15</b>. The primary writes it and answers OK at once. Replication is <b>async</b>: the replica does not have it yet.",
      tone: "warn",
    },
    {
      vars: { primary: "crashed", replica: "price 12", client: "OK" },
      hot: "primary",
      note: "<b>The primary crashes</b> before the copy left. The client already believes 15 was saved.",
      tone: "bad",
    },
    {
      vars: { primary: "crashed", replica: "promoted", client: "OK" },
      hot: "replica",
      note: "<b>Sentinel fails over</b>: 2 of 3 Sentinels agree the primary is down and promote the replica. Sentinel does not shard; it only monitors and fails over.",
    },
    {
      vars: { primary: "crashed", replica: "price 12", client: "Reads 12" },
      hot: "client",
      note: "<b>The write is lost</b>. The new primary holds 12, so the price reverts. Async replication means a failover can lose the last writes.",
      tone: "bad",
    },
    {
      vars: { primary: "price 15", replica: "price 15", client: "OK after replica ack" },
      hot: "replica",
      note: "<b>With WAIT 1</b> the client waits until one replica has the write, then trusts the OK. If the primary now crashes, the promoted replica holds 15.",
      tone: "good",
    },
    {
      vars: { primary: "crashed", replica: "price 15 or lost", client: "Residual risk" },
      hot: "client",
      note: "<b>WAIT narrows the window but does not close it.</b> On a WAIT timeout, or if a replica that did not ack is promoted, the write can still be lost. Redis is not a source of truth for money.",
      tone: "warn",
    },
  ],
};

/** Step 7 chapter B: cache down at 20,000 req/s against a database sized for 2,000/s. Weights total 100. */
export const CACHE_DOWN_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Redis dies at 20,000 req/s; database capacity 2,000/s (illustrative)",
  rate: 2,
  scale: "1 dot ≈ 1,000 requests/s",
  nodes: [
    { id: "app", label: "App servers", color: "client" },
    { id: "cache", label: "Redis", color: "cache" },
    { id: "limiter", label: "Limiter", sub: "answers with a default", color: "lb" },
    { id: "db", label: "Database", sub: "capacity 2,000/s", color: "db" },
  ],
  paths: [
    { id: "hit", label: "Served from Redis", weight: 95, hops: ["app", "cache"], ms: 2, tone: "good" },
    { id: "miss", label: "Sent to the database", weight: 5, hops: ["app", "cache", "db"], ms: 50, tone: "warn" },
    { id: "merged", label: "Waits for one in-flight load", weight: 0, hops: ["app", "cache"], ms: 60, tone: "good" },
    { id: "shed", label: "Shed: default or error answer", weight: 0, hops: ["app", "limiter"], ms: 1, tone: "bad" },
  ],
  counters: [
    { label: "Requests that reach the database (%, over 10% is overload)", value: { path: "miss", as: "pct" }, warnAbove: 10 },
    { label: "Requests shed (%)", value: { path: "shed", as: "pct" }, warnAbove: 50 },
    { label: "Served by Redis or merged (%)", value: { path: ["hit", "merged"], as: "pct" } },
  ],
  switches: [
    {
      id: "down",
      label: "Redis down, nothing else",
      weights: { hit: 0, miss: 100, merged: 0, shed: 0 },
      down: ["cache"],
      note: "At 95% hits the database got <b>1,000/s</b>. Now every request misses: <b>20,000/s</b> against a capacity of <b>2,000/s</b>, <b>10x</b> overload. It slows, then falls over.",
    },
    {
      id: "coalesce",
      label: "Redis down + coalesce repeats",
      weights: { hit: 0, miss: 20, merged: 80, shed: 0 },
      down: ["cache"],
      note: "Assume 80% of requests repeat a key already being loaded and share that load: <b>4,000/s</b> reach the database. Better, still 2x over. Unique keys cannot merge.",
    },
    {
      id: "shed",
      label: "Redis down + shed to the limit",
      weights: { hit: 0, miss: 9, merged: 0, shed: 91 },
      down: ["cache"],
      note: "A limiter admits <b>1,800/s</b>, under the 2,000/s capacity. The database survives, but <b>91%</b> of requests get a default or an error.",
    },
    {
      id: "both",
      label: "Redis down + coalesce and shed",
      weights: { hit: 0, miss: 9, merged: 80, shed: 11 },
      down: ["cache"],
      note: "Merge repeats first (80% served), then limit the rest to <b>1,800/s</b>. Only <b>11%</b> are shed and the database stays under capacity.",
    },
    {
      id: "cold",
      label: "Cold restart: empty Redis",
      weights: { hit: 20, miss: 80, merged: 0, shed: 0 },
      note: "Redis is back but empty. Only 20% hit, so <b>16,000/s</b> still hit the database: the same overload while it refills.",
    },
    {
      id: "warm",
      label: "Warm restart: restored or standby",
      weights: { hit: 95, miss: 5, merged: 0, shed: 0 },
      note: "A replica or snapshot brings the hot keys back. The hit ratio returns to 95% and the database sees <b>1,000/s</b> again.",
    },
  ],
};

/** Message diagrams reused across steps. */
const exchanges = {
  inProcess: {
    name: "In-process cache",
    caller: "App server 1",
    service: "Its own memory (8 servers, 8 copies)",
    messages: [
      { direction: "send", label: "Get price for product 42 · server 1 holds 10" },
      { direction: "receive", label: "10 · server 2 already holds 12 · no server can invalidate the others" },
    ],
    takeaway: "Fastest reads, but N copies drift apart and each dies with its process. A shared Redis gives one copy.",
  },
  writeThrough: {
    name: "Write-through",
    caller: "Price service",
    service: "Cache layer, then database",
    messages: [
      { direction: "send", label: "Write price 12 · cache layer writes cache and database together" },
      { direction: "receive", label: "Done once both are written · slower, and the two writes can fail apart" },
    ],
    takeaway: "No stale value with a single writer. Concurrent writers can still interleave, so it is not a race fix.",
  },
  writeBehind: {
    name: "Write-behind",
    caller: "View counter service",
    service: "Cache, then database later",
    messages: [
      { direction: "send", label: "Increment views · cache answers at once" },
      { direction: "receive", label: "Database written in batches every 5 s · a crash loses up to 5 s of writes" },
    ],
    takeaway: "Very fast writes, but unflushed writes are gone if the cache dies. Fine for counters, wrong for prices.",
  },
  lfu: {
    name: "Eviction under memory pressure",
    caller: "App",
    service: "Redis (allkeys-lfu)",
    messages: [
      { direction: "send", label: "SET product:900 · memory is full" },
      { direction: "receive", label: "Evicts a rarely used key from a sample of 5 · the write succeeds" },
    ],
    takeaway: "Eviction frees memory by dropping keys. It is approximate: Redis samples 5 keys by default, not the whole set.",
  },
  oom: {
    name: "noeviction",
    caller: "App",
    service: "Redis (noeviction)",
    messages: [
      { direction: "send", label: "SET session:77 · memory is full" },
      { direction: "receive", label: "OOM command not allowed · nothing is evicted, reads still work" },
    ],
    takeaway: "Right for data you cannot lose, wrong for a cache that must keep accepting writes.",
  },
  expiry: {
    name: "Expiry is not eviction",
    caller: "Redis",
    service: "Key product:42",
    messages: [
      { direction: "send", label: "TTL of 300 s reached · memory is mostly free" },
      { direction: "receive", label: "Key removed because of time, not memory pressure" },
    ],
    takeaway: "Expiry is time. Eviction is memory pressure. They are separate settings.",
  },
  sentinel: {
    name: "Sentinel: one dataset",
    topology: {
      nodes: [
        [65, 40, "App"],
        [282, 40, "Primary", "all the data"],
        [282, 135, "Replica", "full copy"],
        [65, 135, "Sentinels", "3 monitors"],
      ],
      edges: [
        [0, 1, "reads, writes"],
        [1, 2, "async copy"],
        [3, 2, "fail over"],
      ],
      description:
        "One primary holds the whole dataset and one replica copies it. Three Sentinels watch them. If the primary dies, they promote the replica. Nothing is split.",
    },
    takeaway: "Sentinel monitors and fails over. It does not shard data.",
  },
  cluster: {
    name: "Cluster: 16384 slots",
    wide: true,
    topology: {
      width: 600,
      height: 240,
      nodes: [
        [80, 120, "Client", "CRC16(key) mod 16384"],
        [330, 40, "Master 1", "slots 0-5460"],
        [330, 120, "Master 2", "slots 5461-10922"],
        [330, 200, "Master 3", "slots 10923-16383"],
        [540, 40, "Replica 1"],
        [540, 120, "Replica 2"],
        [540, 200, "Replica 3"],
      ],
      edges: [
        [0, 1],
        [0, 2, "MOVED redirect"],
        [0, 3],
        [1, 4, "async"],
        [2, 5, "async"],
        [3, 6, "async"],
      ],
      description:
        "Three masters own fixed slot ranges that together cover slots 0 to 16383. The client hashes the key to a slot and calls the owner. A wrong node answers with a MOVED redirect. Each master has a replica.",
    },
    takeaway: "Cluster uses 16384 fixed slots, not a hash ring. Keys that share a hash tag land in one slot.",
  },
  update: {
    name: "Price update: delete path",
    caller: "Price service",
    service: "Database, then Redis",
    messages: [
      { direction: "send", label: "COMMIT price 15, then DEL product:42" },
      { direction: "receive", label: "Next read misses, loads 15 and caches it · TTL 300 s bounds any late refill" },
    ],
    takeaway: "Commit, then delete, with a TTL as the backstop. Never set the cache from the writer.",
  },
  degraded: {
    name: "Cache down: degraded path",
    caller: "App server",
    service: "Redis (down), then database",
    messages: [
      { direction: "send", label: "GET product:42 · connection refused" },
      { direction: "receive", label: "Merge repeats, limit the database to 1,800/s, shed the rest with a default" },
    ],
    takeaway: "Protect the database first. A degraded answer beats a dead system.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: near-cache, Redis Cluster, one loader",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [75, 50, "App 1", "near-cache 1 s"],
        [75, 170, "App 2", "near-cache 1 s"],
        [300, 110, "Redis Cluster", "3 masters + replicas"],
        [520, 110, "Database", "source of truth"],
      ],
      edges: [
        [0, 2, "get"],
        [1, 2, "get"],
        [2, 3, "one loader"],
      ],
      description:
        "App servers keep a small near-cache for very hot keys, then ask a Redis Cluster of three masters with replicas. On a miss, single-flight (a short lock on the key, or a merge per app server) lets one request load from the database for each key.",
    },
    takeaway: "Short near-cache for hot keys, Cluster for size, single-flight to protect the database.",
  },
  exchanges.update,
  exchanges.degraded,
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "20,000 reads a second, and prices change",
  overview: {
    title: "How does the shop cache product prices?",
    context:
      "The product page serves 20,000 reads/s (illustrative) and the database can take about 2,000/s. A price change from 10 to 12 must show quickly. Ask how stale a price may be, whether a lost write matters, and what happens when the cache is down.",
    options: [
      {
        name: "No cache",
        interaction: "Every read goes to the database.",
        useWhen: "Low traffic or data that must always be exact.",
        poorFit: "20,000 reads/s against a database sized for 2,000/s.",
        example: "Each page view runs a SELECT on the product row.",
        benefit: "Always fresh, nothing extra to run.",
        cost: "The database needs 10x capacity.",
        limitation: "A traffic peak slows or kills the database.",
      },
      {
        name: "In-process cache",
        interaction: "Each app server keeps its own map in memory.",
        useWhen: "Small, rarely changing data where seconds of drift are fine.",
        poorFit: "Prices that must change everywhere at once.",
        example: "Eight servers each hold their own copy of product 42.",
        benefit: "Fastest read, no network hop.",
        cost: "N copies drift apart and none can invalidate the others.",
        limitation: "Dies with the process and warms up again after each deploy.",
      },
      {
        name: "Shared Redis",
        interaction: "All app servers read one cache over the network.",
        useWhen: "Many servers need one consistent copy with quick invalidation.",
        poorFit: "Data that must survive every failure.",
        example: "Servers GET product:42 from Redis and fall back to the database.",
        benefit: "One copy, one place to invalidate.",
        cost: "A network hop and a system to run and size.",
        limitation: "Redis failing sends all reads to the database.",
      },
      {
        name: "Write strategy",
        interaction: "Choose how writes reach the cache and database.",
        useWhen: "You must state the stale window and the loss window.",
        poorFit: "Treating the cache as a source of truth.",
        example: "Cache-aside deletes the key after commit; write-behind batches writes.",
        benefit: "Matches the cost of stale or lost data to the data.",
        cost: "More moving parts to reason about.",
        limitation: "Every strategy has a window; none gives both speed and zero risk.",
      },
    ],
    stages: [
      { label: "Read path", summary: "Where the price is read and who loads it on a miss." },
      { label: "Write path", summary: "How a price change reaches the cache and database." },
      { label: "Failure", summary: "Eviction, stampede, failover and a dead cache." },
      { label: "Scale", summary: "Replicas, Sentinel and Cluster slots." },
    ],
    comparisons: [
      {
        label: "How long a wrong price may show",
        question: "Is a stale price annoying, or does it cost money?",
        cases: [
          {
            situation: "A catalogue page where a 60 s old price is fine (illustrative).",
            choice: "Cache-aside with a TTL",
            path: ["App reads Redis", "Miss loads the database", "TTL expires the key"],
            benefit: "Simple, no loss window.",
            cost: "A price can be stale for up to the TTL.",
          },
          {
            situation: "A flash-sale price that must change within a second.",
            choice: "Cache-aside, delete after commit, short TTL",
            path: ["Commit to database", "Delete the key", "Next read reloads"],
            benefit: "Stale window of about one read.",
            cost: "A miss after each change, and the TTL is still needed.",
          },
        ],
        exercise: {
          prompt: "Price 10 becomes 12. How long can a shopper still see 10?",
          choices: [
            {
              label: "In-process cache, 60 s TTL, 8 servers",
              consequence: "Up to 60 s on each server, and different shoppers see different prices at the same time.",
            },
            {
              label: "Redis cache-aside, delete after commit",
              consequence: "Usually until the next read after the delete. A rare race can last until the TTL, so keep a TTL.",
            },
            {
              label: "Write-behind, 5 s batch",
              consequence: "Shoppers see 12 at once, but the database may lack it for up to 5 s, and a crash loses it.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "The shop reads <b>20,000 prices/s</b>; the database handles about <b>2,000/s</b> (illustrative). A cache is not optional, so the questions are <b>where</b> it lives and <b>how writes reach it</b>.",
    "Compare four options, then decide how long a shopper may see the old price when 10 becomes 12.",
  ],
  metrics: { read: ["20,000/s"], window: ["—"], risk: ["Stale or lost"] },
  learned: 0,
});

const WRITE_STRATEGIES = base({
  short: "Write strategies",
  tag: "TECHNIQUE",
  title: "Where is the cache, and how do writes reach it?",
  exchanges: [exchanges.inProcess, exchanges.writeThrough, exchanges.writeBehind],
  text: [
    "A cache inside each app server is the fastest but gives <b>N different copies</b>. A shared Redis gives one. Then pick a write strategy by two windows: how long data can be <b>stale</b>, and how much can be <b>lost</b>.",
    "Open <b>Comparison table</b> and reveal each row. Write-behind with a 5 s batch can lose up to 5 s of writes. For prices, keep cache-aside.",
  ],
  learned: 1,
  metrics: { read: ["Shared copy"], window: ["Stale vs loss"], risk: ["Write-behind loss"] },
  board: {
    mode: "columns",
    prompt: "Four write strategies, four questions",
    columns: [
      { id: "load", label: "Who loads" },
      { id: "write", label: "Write path" },
      { id: "stale", label: "Stale window" },
      { id: "loss", label: "Loss window" },
    ],
    cards: [
      { id: "l1", text: "The app, on a miss", col: "load" },
      { id: "l2", text: "The cache layer's loader", col: "load" },
      { id: "l3", text: "The cache layer", col: "load" },
      { id: "l4", text: "The cache layer", col: "load" },
      { id: "w1", text: "DB first, then delete key", col: "write" },
      { id: "w2", text: "DB first, then delete key", col: "write" },
      { id: "w3", text: "Cache and DB at once", col: "write" },
      { id: "w4", text: "Cache first, DB later", col: "write" },
      { id: "s1", text: "Until delete or TTL", col: "stale" },
      { id: "s2", text: "Until delete or TTL", col: "stale" },
      { id: "s3", text: "None with a single writer", col: "stale" },
      { id: "s4", text: "DB lags the cache", col: "stale" },
      { id: "x1", text: "None", col: "loss" },
      { id: "x2", text: "None", col: "loss" },
      { id: "x3", text: "None; two writes can fail apart", col: "loss" },
      { id: "x4", text: "Queued writes, e.g. 5 s", col: "loss" },
    ],
    compare: {
      rows: ["Cache-aside", "Read-through", "Write-through", "Write-behind"],
      reveal: true,
      guided: true,
      notes: [
        "The app checks the cache, loads on a miss and deletes on a write. The default for prices.",
        "Same as cache-aside, but the loader sits in the cache layer so apps stay simple.",
        "Slower writes, no stale value with one writer. Concurrent writers can still race.",
        "Fast writes, but a crash loses what was not flushed. Fine for view counters.",
      ],
      summary: {
        title: "Say the difference",
        points: [
          "In-process: N copies that drift. Shared Redis: one copy.",
          "Name the stale window and the loss window for each strategy.",
          "Prices: cache-aside. Counters: write-behind. Never write-behind for money.",
        ],
      },
    },
  },
});

const RACE = base({
  short: "Update race",
  tag: "TECHNIQUE",
  title: "Why delete the key, not set it",
  sim: RACE_SIM,
  text: [
    "Two writers change one price: A sets 12, B sets 15. The trace has <b>13 frames</b>; press the arrow. Numbers are <b>illustrative</b>, with a TTL of 300 s.",
    "First, both writers <b>set the cache</b> and the slow A lands last: cache 12, database 15, wrong for up to 300 s. Then the same writers <b>delete after commit</b>: the key is empty and the next read loads 15.",
    "A reader that was already loading can still refill the old price, so keep the <b>TTL</b>. Delete before commit is worse.",
  ],
  learned: 2,
  metrics: { read: ["Miss reloads"], window: ["Up to TTL"], risk: ["Set races"] },
});

const EVICTION = base({
  short: "Eviction",
  tag: "TECHNIQUE",
  title: "Memory is full: what does Redis do?",
  exchanges: [exchanges.lfu, exchanges.oom, exchanges.expiry],
  explain: [
    {
      label: "Scan pollution",
      question: "A one-off job reads 1 million catalogue pages once. Which policy keeps the hot products?",
      example: "Each scanned page is touched once and never again, but it is the most recent key.",
      reasoning:
        "allkeys-lfu. LRU keeps the newest keys, so the scan pushes hot products out. LFU counts use, so one-off keys stay at the bottom. Redis LRU is also approximate: it samples 5 keys by default.",
    },
    {
      label: "Stable popular set",
      question: "The same 5,000 products draw most traffic for weeks. Which policy fits?",
      example: "A few products are read thousands of times; the long tail is read rarely.",
      reasoning:
        "allkeys-lfu keeps the frequently used keys through quiet spells. allkeys-lru also works if popularity shifts quickly. Pick allkeys-* when the whole instance is a cache.",
    },
    {
      label: "Cache and sessions together",
      question: "Cache keys and session keys share one Redis. Which policy is safe?",
      example: "Sessions also carry TTLs, so volatile-* policies see them as candidates too.",
      reasoning:
        "None. Both LRU and LFU families can evict a live session, which logs a shopper out. Put sessions in their own instance sized for them, with <b>noeviction</b> and a memory alert. Keep the cache on allkeys-lfu.",
    },
    {
      label: "Full with noeviction",
      question: "Memory is full and the policy is noeviction. What happens?",
      example: "Writes fail with an OOM error. Reads still work and nothing is dropped.",
      reasoning:
        "noeviction is right for a primary store or sessions, where losing a key is worse than refusing a write. The OOM errors are wrong for a cache, where dropping the coldest key is the whole point. Eviction is memory pressure; expiry is a TTL.",
    },
  ],
  text: [
    "When memory reaches <b>maxmemory</b>, the policy decides what goes. Redis defaults to no maxmemory limit and <b>noeviction</b>, so a cache needs both set. <b>allkeys-*</b> may evict any key; <b>volatile-*</b> only keys with a TTL; <b>noeviction</b> refuses writes with an OOM error.",
    "Open <b>Worked example</b> and read the four cases, naming the policy for each before you open it. Expiry removes a key by time; eviction removes keys by memory pressure.",
  ],
  learned: 3,
  metrics: { read: ["Keep hot keys"], window: ["—"], risk: ["Wrong policy"] },
});

const FAILURES = base({
  short: "Failure patterns",
  tag: "TECHNIQUE",
  title: "Four ways a cache hurts the database",
  sim: FAILURE_SIM,
  text: [
    "All numbers are <b>illustrative</b>. Counters are shares of requests: <b>reaching the database</b>, <b>on the hot node</b> and <b>average latency</b>. Exact rates are in each switch note.",
    "Each switch shows a problem, then the same problem with its fix. <b>Stampede</b>: single-flight, 500 loads become 1. <b>Hot key</b>: copies price#0..#7, 100,000 reads/s become about 12,500 each. <b>Penetration</b>: cache the null. <b>Avalanche</b>: TTL jitter.",
    "A bigger cache fixes none of these.",
  ],
  learned: 4,
  metrics: { read: ["Counters"], window: ["Spike vs spread"], risk: ["DB overload"] },
});

const TOPOLOGY = base({
  short: "Sentinel vs Cluster",
  tag: "TECHNIQUE",
  title: "One dataset or many slots?",
  exchanges: [exchanges.sentinel, exchanges.cluster],
  text: [
    "<b>Sentinel</b> keeps one dataset on a primary with replicas. It monitors and fails over, and does not split data. <b>Cluster</b> splits keys over <b>16384 fixed slots</b> using CRC16(key) mod 16384, each master owning a range.",
    "Open <b>Comparison table</b>. Cluster is not a hash ring. A client follows a MOVED redirect, and multi-key operations need hash tags so keys share a slot.",
  ],
  learned: 5,
  metrics: { read: ["Slots"], window: ["—"], risk: ["Multi-key ops"] },
  board: {
    mode: "columns",
    prompt: "Sentinel and Cluster, four questions",
    columns: [
      { id: "split", label: "Splits data?" },
      { id: "fail", label: "Failover" },
      { id: "client", label: "Client needs" },
      { id: "cost", label: "Cost" },
    ],
    cards: [
      { id: "s1", text: "No, one dataset", col: "split" },
      { id: "s2", text: "Yes, 16384 slots", col: "split" },
      { id: "f1", text: "Sentinel picks a replica", col: "fail" },
      { id: "f2", text: "Masters vote in a replica", col: "fail" },
      { id: "c1", text: "Ask Sentinel for the primary", col: "client" },
      { id: "c2", text: "Follow MOVED, use hash tags", col: "client" },
      { id: "k1", text: "Limited by one node's memory", col: "cost" },
      { id: "k2", text: "More nodes, no cross-slot ops", col: "cost" },
    ],
    compare: {
      rows: ["Sentinel", "Cluster"],
      reveal: true,
      guided: true,
      notes: [
        "Good while the data fits one node. It adds high availability only.",
        "Good when data or throughput outgrows one node. It shards and fails over.",
      ],
      summary: {
        title: "Say the difference",
        points: [
          "Sentinel: failover only, no sharding.",
          "Cluster: 16384 fixed slots, not a ring; each master owns a range.",
          "Both replicate async, so both can lose the last writes.",
        ],
      },
    },
  },
});

const FAILOVER = base({
  short: "Loss and outage",
  tag: "TECHNIQUE",
  title: "When Redis fails: what is lost?",
  simChapters: [
    {
      label: "Replication loss",
      instruction: "Press the arrow through 7 frames. See the primary ack before the replica has the write, then WAIT 1.",
      sim: REPLICATION_SIM,
    },
    {
      label: "Cache down",
      instruction: "Switch on each option in turn. Watch the database share against the 10% overload line (2,000 of 20,000/s).",
      sim: CACHE_DOWN_SIM,
    },
  ],
  text: [
    "Two failures, both <b>illustrative</b>. In the first, the primary answers OK before the replica has the write. Crash, failover, and the write is gone. <b>WAIT 1</b> narrows the window but does not close it.",
    "In the second, Redis dies at <b>20,000 req/s</b>. The database that normally sees 1,000/s now gets 20,000/s against a capacity of 2,000/s, <b>10x</b>. Coalescing helps only repeated keys, so combine it with shedding, and restart warm.",
  ],
  learned: 5,
  metrics: { read: ["20,000/s"], window: ["Last writes"], risk: ["10x overload"] },
});

export const distributedCachingLesson: Lesson = {
  slug: "distributed-caching-redis",
  title: "Distributed Caching: Redis, Strategies, Eviction & Invalidation",
  subtitle: "Where the cache lives, how writes reach it, how it fails, and what you protect when it does.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "app", label: "App servers", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "cache", label: "Redis", shape: "cyl", color: "cache", u: 5, v: 5, size: 1.0 },
    { id: "db", label: "Database", shape: "cyl", color: "db", u: 11, v: 5, size: 1.0 },
  ],
  links: [
    { a: "app", b: "cache" },
    { a: "cache", b: "db" },
  ],
  metricsSpec: [
    { id: "read", label: "Reads", icon: "activity" },
    { id: "window", label: "Window", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Choose in-process or shared cache and a write strategy by its stale and loss window",
    "Explain the update race and why we delete after commit plus a TTL",
    "Pick an eviction policy and keep sessions safe",
    "Name stampede, hot key, penetration and avalanche with one fix each",
    "Compare Sentinel and Cluster (16384 slots) and the loss from async replication",
    "Say what happens when the cache dies and how to protect the database",
  ],
  steps: [
    OVERVIEW,
    WRITE_STRATEGIES,
    RACE,
    EVICTION,
    FAILURES,
    TOPOLOGY,
    FAILOVER,
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which cache design for which workload?",
      compare: {
        subject: "The shop",
        question: "How stale may data be, and what does losing it cost?",
        cases: [
          {
            title: "Read-heavy catalogue",
            signal: "Tolerates 60 s stale",
            bestFit: "Cache-aside + TTL + jitter",
            situation: "Product descriptions and images, read thousands of times a second and edited rarely.",
            rationale: "Simple and no loss window. Jitter stops a mass expiry. Accept up to 60 s of stale data.",
            reconsider: "If a change must show within seconds, add a delete after commit.",
          },
          {
            title: "Price must change fast",
            signal: "Correctness matters",
            bestFit: "Cache-aside, delete after commit, short TTL",
            situation: "A flash-sale price that must be right within a second or two.",
            rationale: "Commit, then delete; the TTL bounds any late refill. Accept one miss after each change.",
            reconsider: "If misses overload the database, add single-flight on the loader.",
            exchange: exchanges.update,
          },
          {
            title: "View counters",
            signal: "100,000 writes/s, loss OK",
            bestFit: "Write-behind",
            situation: "Page-view counters updated 100,000 times a second where losing a few seconds is fine.",
            rationale: "Batching turns many writes into few. Accept losing the unflushed seconds on a crash.",
            reconsider: "If the count is billed or audited, write synchronously.",
            exchange: exchanges.writeBehind,
          },
          {
            title: "Sessions and carts",
            signal: "Dataset beyond one node",
            bestFit: "Redis Cluster + replicas, noeviction",
            situation: "Sessions and carts that no longer fit in one node's memory.",
            rationale:
              "Cluster splits the data over slots, and replicas cover node loss. Use noeviction sized with headroom: evicting a session logs a shopper out. Accept that async replication can lose the last writes.",
            reconsider: "If it fits one node, Sentinel is simpler. If carts must never be lost, store them in the database.",
          },
        ],
      },
      text: [
        "Match the design to how stale the data may be and what losing it costs. Select each case and say the cost you accept.",
        "Persistence (RDB, AOF) does not make a cache the source of truth.",
      ],
      learned: 6,
      metrics: { read: ["Fit the data"], window: ["Name it"], risk: ["Accepted cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the traces and sims show?",
          example:
            "Set raced to cache 12 against database 15 for up to 300 s. An async-replicated write vanished on failover. A dead cache sent 20,000/s to a 2,000/s database (illustrative).",
          reasoning:
            "Caches drift, replicas lag and a dead cache moves all load to the database. Each needs a bounded window and a plan.",
        },
        {
          label: "Decision",
          question: "How would the shop cache prices?",
          example: "Read-heavy, with prices that must be right within seconds, on a Cluster.",
          reasoning:
            "Cache-aside with commit, then delete, and a TTL with jitter as backstop. allkeys-lfu for the cache, sessions in their own noeviction instance. Single-flight on miss, a small near-cache for hot keys, and a limiter to protect the database.",
        },
        {
          label: "Change the choice",
          question: "What if writes become 100,000 a second of counters?",
          example: "A lost few seconds of counts is acceptable to the business.",
          reasoning:
            "Switch that data to write-behind. Keep prices on cache-aside. If a master's memory fills, shard with Cluster. Do not use write-behind for money.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Shared Redis, cache-aside: commit to the database, then delete the key, with a TTL as backstop. Eviction is allkeys-lfu for the cache; sessions get their own noeviction instance.”",
          reasoning:
            "Add: “Stampede, hot key, penetration and avalanche get single-flight, key copies, null caching and TTL jitter. Cluster uses 16384 slots; replication is async, so failover can lose the last writes. If Redis dies, I merge repeats, limit the database and restart warm.” Next: Consistent Hashing and Rate Limiting.",
        },
      ],
      text: [
        "“Shared Redis with cache-aside: commit to the database, then delete the key, with a TTL as backstop. allkeys-lfu for the cache; sessions in their own noeviction instance.”",
        "“Single-flight, key copies, null caching and TTL jitter handle stampede, hot key, penetration and avalanche. Cluster shards over 16384 slots; replication is async. If Redis dies, I limit the database and restart warm.”",
      ],
      learned: 6,
      metrics: { read: ["Delete, TTL"], window: ["Named, bounded"], risk: ["Cache outage"] },
    }),
  ],
};
