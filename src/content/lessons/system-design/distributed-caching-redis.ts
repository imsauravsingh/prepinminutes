import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Distributed Caching: Redis, Strategies, Eviction & Invalidation.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars      · Side-by-side overview of Caching Patterns, Failures & Fixes, and Redis Scale (HA)
 *   2 Write Patterns · Cache-Aside, Write-Through, Write-Behind, and Delete-After-Commit + TTL
 *   3 TTL & Eviction · Stampede (single-flight), Penetration/Avalanche (nulls + jitter), Hot Keys, and Eviction policies
 *   4 Redis Cluster  · Sentinel (HA) vs Cluster (16,384 hash slots), async replication loss, and Redis-down protection
 *   5 Choose         · Match real workloads (Catalogue, Flash-Sale Prices, View Counters, Sessions & Carts)
 *   6 Interview      · Interactive whiteboard Q&As covering Caching Patterns, Stampede/TTL, Stale Data, and Redis Outage
 *
 * Preserved simulation exports (used by engines/src/prepsim.tsx and engines/src/walkthrough.tsx):
 *   RACE_SIM, FAILURE_SIM, REPLICATION_SIM, CACHE_DOWN_SIM.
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

/** Preserved for engines/src/prepsim.tsx: price 10 is cached with TTL 300 s. Two writers race; then delete after commit. */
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

/** Preserved for engines/src/prepsim.tsx: shares of requests per path (weights total 100). */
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

/** Preserved for engines/src/walkthrough.tsx: async replication loss, then WAIT 1. */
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

/** Preserved for engines/src/walkthrough.tsx: cache down at 20,000 req/s against a database sized for 2,000/s. */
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

export const distributedCachingLesson: Lesson = {
  slug: "distributed-caching-redis",
  title: "Distributed Caching: Redis, Strategies, Eviction & Invalidation",
  subtitle: "Learn caching patterns, TTL & eviction, failure fixes, and Redis Cluster — and how to keep your database safe.",
  level: "Intermediate",
  minutes: 12,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Compare Cache-Aside, Write-Through, Write-Behind, and delete-after-commit + TTL in plain English",
    "Fix cache stampede, penetration, avalanche, and hot keys before they crush your database",
    "Pick the right eviction policy (allkeys-lfu vs noeviction) and keep user sessions safe",
    "Tell Redis Sentinel (failover only) apart from Redis Cluster (16,384 hash slots)",
    "Explain async replication loss and how to protect your database when Redis goes down",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "Why apps add Redis — and the 3 pillars you must master",
      scene: {
        kind: "caching-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 caching pillars",
        moments: [
          {
            label: "1 · Caching Patterns",
            html: true,
            text:
              rpPill("How reads & writes move", "info") +
              rpFlow("App", "Check Redis → DB fallback → Save copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your <b>most-checked phone numbers on a sticky note</b> on your desk instead of walking to the basement filing room (your database) 20,000 times a second!",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Decides <b>who fills the cache</b> and <b>how updates stay fresh</b> — using Cache-Aside, Write-Through, Write-Behind, and deleting old keys after saving to the database.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "A fast cache that shows the wrong price is worse than a slow database — always know how stale a copy can get.",
              ),
          },
          {
            label: "2 · Failures & Fixes",
            html: true,
            text:
              rpPill("Protect the database", "warn") +
              rpFlow("Key expires / RAM full", "Stampede, hot keys, or eviction", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>popular bakery running out of croissants at 9:00 AM</b> — if 500 hungry customers rush the kitchen at once (a <i>cache stampede</i>), the kitchen shuts down!",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Handles expiry timers (<i>TTL</i>), full-memory cleanups (<i>eviction</i>), and the four classic cache storms: <b>stampede</b>, <b>penetration</b>, <b>avalanche</b>, and <b>hot keys</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Simple guards like single-flight locks, random timer jitter, and smart eviction keep your database calm even during spikes.",
              ),
          },
          {
            label: "3 · Redis Scale (HA)",
            html: true,
            text:
              rpPill("High availability & sharding", "ok") +
              rpFlow("1 Redis box → Many shards (slices)", "Sentinel (HA) or Cluster (16,384 slots)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>backup cashier ready to step in</b> if one gets sick (<i>Sentinel</i>), or opening <b>3 checkout lanes split by last name</b> when one lane gets too busy (<i>Cluster</i>).",
              ) +
              rpCard(
                "what",
                "What it solves",
                "Keeps your cache alive when a server crashes and splits huge datasets across multiple Redis machines so memory and traffic scale smoothly.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Redis copies data to backups in the background (<i>async replication</i>), so a sudden crash can lose the last few writes — never treat Redis as the only home for money.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how caching patterns, failure guards, and Redis scaling work together."],
      learned: 1,
    }),

    base({
      short: "Write Patterns",
      tag: "TECHNIQUE",
      title: "Caching patterns: how reads and writes stay in sync",
      scene: {
        kind: "caching-patterns",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Caching patterns",
        moments: [
          {
            label: "Pattern 1: Cache-Aside (Check Cache First)",
            html: true,
            text:
              rpPill("Most common · Default pick", "ok") +
              rpFlow("App → Check Redis", "Miss → Load DB → Save + TTL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking your <b>desk sticky note first</b>. If the price is there, answer in 1 ms! If not, walk to the filing room (the database), grab the price, and write a new sticky note with an expiry time.",
              ) +
              rpCard(
                "what",
                "How it works",
                "In <b>Cache-Aside</b> (lazy loading), your app controls both Redis and the database. Only data people actually ask for gets cached, saving memory.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Zero lost writes (every write goes safely to the database) and if Redis restarts empty, the app simply falls back to the database.",
              ),
          },
          {
            label: "Pattern 2: Write-Through (Update Both Together)",
            html: true,
            text:
              rpPill("Always fresh · Slower writes", "info") +
              rpFlow("App writes price", "Update Redis + DB together", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Updating both the <b>front-desk whiteboard AND the master ledger</b> before telling the customer “done!” — nobody reads an old number, but every update takes two stops.",
              ) +
              rpCard(
                "what",
                "How it works",
                "Every write passes through the cache layer, which updates Redis and the database synchronously before returning <code>OK</code>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Writes are slower, you waste RAM caching items nobody ever reads, and two simultaneous writers can still interleave.",
              ),
          },
          {
            label: "Pattern 3: Write-Behind (Fast Cache, Batched DB)",
            html: true,
            text:
              rpPill("Ultra-fast writes · Loss risk!", "warn") +
              rpFlow("App writes counter", "Redis OK now → Flush DB every 5 s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tallying <b>coffee shop visitors on a clicker counter</b> all minute and writing the total in the logbook once every 5 minutes — super fast, but if the clicker breaks you lose the last few taps!",
              ) +
              rpCard(
                "what",
                "How it works",
                "In <b>Write-Behind</b> (write-back), the app writes straight to Redis and gets an instant <code>OK</code>. A background worker batches updates to the database every few seconds.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "If Redis crashes before flushing, those queued writes are gone forever. Great for YouTube view counts; <b>never</b> use it for bank balances or orders.",
              ),
          },
          {
            label: "Pattern 4: Delete After Commit + TTL (Stop Update Races)",
            html: true,
            text:
              rpPill("Golden invalidation rule", "ok") +
              rpFlow("DB COMMIT price 15", "DEL product:42 (never SET!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Tearing off the old sticky note</b> after updating the master ledger instead of writing over it — if two coworkers race to edit the note, tearing it off guarantees the next reader fetches the real final price!",
              ) +
              rpCard(
                "what",
                "Why delete beats set",
                "If slow Writer A (price 12) overwrites fast Writer B (price 15) in Redis, shoppers see the wrong price for minutes. Saving to the DB first and running <code>DEL</code> avoids that race, and a short <b>TTL</b> (time-to-live expiry) catches any rare slow reader.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Knowing <i>commit → delete + TTL</i> immediately separates real production experience from textbook guessing.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Cache-Aside Read & Safe Invalidation Flow",
        subtitle: "How an app serves fast reads from Redis, falls back safely on a miss, and keeps prices fresh.",
        chain: ["App", "Check Redis", "DB fallback", "Populate + TTL"],
        items: [
          { badge: "App", label: "App receives GET product:42", detail: "Instead of hitting the database directly, it asks the shared Redis cache first.", tone: "info" },
          { badge: "Cache", label: "Check Redis for the key", detail: "A cache hit answers in ~1–2 ms; a cache miss moves to the database.", tone: "ok" },
          { badge: "DB", label: "Load authoritative row from DB", detail: "The database remains the single source of truth for prices and orders.", tone: "warn" },
          { badge: "Refill", label: "Populate Redis with a TTL", detail: "Store the value with an expiry timer (and DEL on writes) so stale data never lives forever.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to compare Cache-Aside, Write-Through, Write-Behind, and delete-after-commit + TTL."],
      learned: 2,
    }),

    base({
      short: "TTL & Eviction",
      tag: "TECHNIQUE",
      title: "TTL, eviction & the 4 cache failures that crush databases",
      scene: {
        kind: "caching-eviction",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "TTL, eviction & failures",
        moments: [
          {
            label: "Failure 1: Cache Stampede → Single-Flight Lock",
            html: true,
            text:
              rpPill("Thundering herd fix", "bad") +
              rpFlow("Hot key expires", "1 loader fetches DB · 99 wait", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending <b>one teammate to grab coffee for the whole table</b> instead of 100 people cramming through the doorway at the exact same second!",
              ) +
              rpCard(
                "what",
                "What happens & how to fix it",
                "When a popular key's timer (<i>TTL</i>) expires, hundreds of requests miss at once and slam the database. A <b>single-flight lock</b> (request coalescing) lets just 1 request query the DB and refill Redis while the others wait a few milliseconds for its answer.",
              ) +
              rpCard(
                "good",
                "Extra win",
                "Refreshing hot keys slightly <i>before</i> their timer hits zero avoids even that brief wait.",
              ),
          },
          {
            label: "Failure 2: Penetration & Avalanche → Null Cache + Jitter",
            html: true,
            text:
              rpPill("Missing IDs & mass expiry", "warn") +
              rpFlow("Fake ID / 100k expire", "Cache 'not found' + TTL ±10%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>“Sold Out” sign on the door</b> so people stop asking for items that don't exist (<i>penetration</i>), and staggering shop closing times so all 100,000 alarms don't ring at once (<i>avalanche</i>)!",
              ) +
              rpCard(
                "what",
                "Two simple fixes",
                "For <b>Penetration</b> (requests for non-existent IDs that always miss), cache a short <code>null</code> / “not found” marker (or check a fast yes/no <i>Bloom filter</i>). For <b>Avalanche</b> (thousands of keys expiring together), add random <b>TTL jitter</b> (e.g. 600 s ±10% = 540–660 s) to spread refills out.",
              ) +
              rpCard(
                "why",
                "Why a bigger Redis won't help",
                "Adding more RAM does not stop fake IDs or synced timers — you must fix the access pattern.",
              ),
          },
          {
            label: "Failure 3: Hot Key → Local Near-Cache or Key Copies",
            html: true,
            text:
              rpPill("1 viral key melts 1 shard", "warn") +
              rpFlow("100k req/s on 1 key", "1 s app near-cache or price#0..#7", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>celebrity flash sale</b> where everyone asks for the exact same sneaker — instead of one cashier answering 100,000 times, print 8 copies of the price tag across 8 counters!",
              ) +
              rpCard(
                "what",
                "How to spread the load",
                "Even in a multi-node Redis Cluster, one viral key lives on just one shard. Keep a tiny <b>1-second in-app cache</b> (near-cache) on each web server, or split the key into 8 copies (<code>price#0..#7</code>) so reads spread evenly.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Key copies make updates slightly trickier because you must delete or expire all 8 copies.",
              ),
          },
          {
            label: "Eviction: When Redis RAM Is Full (LFU vs LRU vs Noeviction)",
            html: true,
            text:
              rpPill("Time = TTL · RAM = Eviction", "info") +
              rpFlow("RAM hits maxmemory (memory cap)", "Cache: allkeys-lfu · Sessions: noeviction", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Cleaning out a <b>full bookshelf</b>: <i>LRU (Least Recently Used)</i> tosses the book you haven't opened lately, while <i>LFU (Least Frequently Used)</i> tosses the book you've read the fewest times overall — so one giant catalog scan doesn't kick out your bestsellers!",
              ) +
              rpCard(
                "what",
                "Pick the right policy",
                "<b>Expiry (TTL)</b> removes a key because time ran out; <b>Eviction</b> drops keys because memory is full. Use <code>allkeys-lfu</code> for caches with stable popular items, and put user <b>sessions</b> in their own Redis with <code>noeviction</code> so a full cache never logs shoppers out.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never mix disposable cache keys and login sessions in the same evicting Redis instance!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Stampede Protection & Safe Refill Flow",
        subtitle: "How single-flight locking stops 100 simultaneous cache misses from crashing your database.",
        chain: ["Key expires", "100 requests rush DB", "Single-flight lock", "Safe refill"],
        items: [
          { badge: "Expire", label: "Popular key's TTL hits zero", detail: "The key vanishes from Redis while heavy traffic is still arriving.", tone: "warn" },
          { badge: "Rush", label: "100 concurrent requests miss", detail: "Without protection, all 100 queries stampede straight into the database.", tone: "bad" },
          { badge: "Lock", label: "Single-flight picks 1 loader", detail: "One request acquires a short key lock and queries the database while 99 wait.", tone: "info" },
          { badge: "Refill", label: "Redis refills with jittered TTL", detail: "The single DB result populates Redis and unblocks all waiting callers safely.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see how single-flight, null caching, TTL jitter, hot-key copies, and LFU eviction protect your DB."],
      learned: 3,
    }),

    base({
      short: "Redis Cluster",
      tag: "TECHNIQUE",
      title: "Scaling Redis: Sentinel, 16,384 hash slots & outages",
      scene: {
        kind: "caching-cluster",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Redis scale & HA",
        moments: [
          {
            label: "Scale 1: Redis Sentinel (Backup Failover, 1 Dataset)",
            html: true,
            text:
              rpPill("High availability · No sharding", "info") +
              rpFlow("Primary crashes", "3 Sentinels promote Replica", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three lifeguards watching one head cashier and a backup</b>. If the head cashier faints, 2 of the 3 lifeguards agree and instantly point customers to the backup!",
              ) +
              rpCard(
                "what",
                "When to use Sentinel",
                "Use <b>Redis Sentinel</b> when all your data fits comfortably on <b>one machine's RAM</b>, and you just want automatic failover if that machine crashes. Sentinel monitors and fails over — it does <b>not</b> split data.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Once your dataset or write traffic outgrows one server, Sentinel alone cannot scale horizontally.",
              ),
          },
          {
            label: "Scale 2: Redis Cluster (16,384 Fixed Hash Slots)",
            html: true,
            text:
              rpPill("Sharded RAM + built-in HA", "ok") +
              rpFlow("CRC16(key) mod 16384 (fast hash)", "Routes straight to owning Shard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>16,384 numbered mailboxes split across 3 post offices</b> (Office 1 owns 0–5460, Office 2 owns 5461–10922, Office 3 owns 10923–16383). Every key's name deterministically picks its mailbox!",
              ) +
              rpCard(
                "what",
                "How Cluster routes keys",
                "<b>Redis Cluster</b> splits keys across <b>16,384 fixed hash slots</b> (simple numbered buckets mapped by a fast hash). If a client asks the wrong shard, Redis replies with a <code>MOVED</code> redirect. Need multi-key commands? Wrap a shared prefix in curly braces like <code>{user:42}:cart</code> (<i>hash tags</i>) so both keys land in the same slot.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Each master shard has its own replica, so you get both horizontal RAM scaling and automatic failover.",
              ),
          },
          {
            label: "Scale 3: Async Replication & Failover Write Loss",
            html: true,
            text:
              rpPill("Fast OK · Small loss window", "warn") +
              rpFlow("Primary answers OK", "Crash before copy → Write lost", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A cashier handing you a <b>receipt before photocopying it</b> for the backup binder — if a fire starts two milliseconds later, the backup binder doesn't have your latest update!",
              ) +
              rpCard(
                "what",
                "How replication works",
                "Both Sentinel and Cluster copy writes to replicas in the background (<i>async replication</i>) to stay blazingly fast. Using <code>WAIT 1</code> tells Redis to wait for 1 replica copy, narrowing the risk window — but never shrinking it to zero.",
              ) +
              rpCard(
                "why",
                "Rule to remember",
                "Redis is a speed layer, <b>not</b> a durable source of truth for money or orders.",
              ),
          },
          {
            label: "Scale 4: When Redis Dies Completely (Protect the DB!)",
            html: true,
            text:
              rpPill("Outage survival plan", "bad") +
              rpFlow("Redis down (20k/s)", "Coalesce + Shed to 1.8k/s → Warm restart", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "When the <b>express checkout lane shuts down</b>, a store manager holds a velvet rope at the back counter so 20,000 shoppers don't crush a kitchen built for 2,000!",
              ) +
              rpCard(
                "what",
                "3 steps to survive a cache outage",
                "1) <b>Coalesce</b> repeated misses (single-flight), 2) <b>Rate-limit / shed</b> excess traffic at your DB's safe cap with a degraded default answer, and 3) <b>Warm restart</b> (pre-load hot keys or restore a replica) so an empty Redis doesn't cause a second crash.",
              ) +
              rpCard(
                "good",
                "Interview gold",
                "A degraded answer for 11% of users always beats a completely dead database for 100% of users.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Redis Cluster Slot Routing & Failover Flow",
        subtitle: "How an app hashes a key to one of 16,384 slots, hits the right shard, and survives a node crash.",
        chain: ["App", "Hash slot", "Redis Shard", "Replica failover"],
        items: [
          { badge: "App", label: "App requests key product:42", detail: "Smart Redis client caches the cluster slot map locally.", tone: "info" },
          { badge: "Slot", label: "Compute CRC16(key) mod 16384", detail: "Deterministically maps the key to one of 16,384 fixed slots.", tone: "info" },
          { badge: "Shard", label: "Route directly to owning Master", detail: "Master serves the read/write in ~1–2 ms and replicates asynchronously.", tone: "ok" },
          { badge: "Failover", label: "Promote Replica if Master dies", detail: "Remaining masters vote to promote the replica automatically with zero manual intervention.", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to compare Sentinel vs Cluster, understand async failover loss, and plan for a Redis outage."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Match each real-world workload to the right caching setup",
      scene: {
        kind: "caching-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "When to pick which",
        moments: [
          {
            label: "Case 1: Read-Heavy Product Catalogue → Cache-Aside + TTL Jitter",
            html: true,
            text:
              rpPill("Pick Cache-Aside + Jitter", "ok") +
              rpFlow("20k reads/s · Rare edits", "Cache-Aside + 60 s TTL ±10%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing a <b>daily café menu</b> — customers read it thousands of times a day, and waiting 60 seconds for a typo fix is totally fine!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Simple, zero write-loss risk, and random TTL jitter stops 100,000 catalogue keys from expiring in the same second (avalanche).",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If edits must appear within a second, add delete-after-commit on writes.",
              ),
          },
          {
            label: "Case 2: Flash-Sale Prices → Delete-After-Commit + Single-Flight",
            html: true,
            text:
              rpPill("Pick Delete-After-Commit", "info") +
              rpFlow("DB COMMIT → DEL key", "Next read refills via Single-Flight", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Tearing down the old sale sign</b> the instant the price changes, and letting one clerk check the new price sheet while everyone else waits a split second.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Avoids the two-writer update race, bounds any rare slow-reader refill with a short TTL, and prevents a stampede right after each delete.",
              ) +
              rpCard(
                "what",
                "Watch out",
                "Always commit to the database <i>before</i> deleting the Redis key — deleting first lets a concurrent reader refill the old price.",
              ),
          },
          {
            label: "Case 3: High-Write View Counters → Write-Behind (Batched)",
            html: true,
            text:
              rpPill("Pick Write-Behind", "warn") +
              rpFlow("100k increments/s", "INCR in Redis → Flush DB every 5 s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>tally clicker at a concert gate</b> and recording the total every 5 minutes — losing 3 seconds of clicks during a power blip won't hurt anyone!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Batching collapses 100,000 tiny writes into a handful of fast database updates while keeping user latency at ~1 ms.",
              ) +
              rpCard(
                "bad",
                "When NOT to use it",
                "Never use Write-Behind for payments, inventory, or anything audited — switch to synchronous database writes there.",
              ),
          },
          {
            label: "Case 4: User Sessions & Carts at Scale → Cluster + Noeviction",
            html: true,
            text:
              rpPill("Pick Cluster + noeviction", "ok") +
              rpFlow("Exceeds 1 node RAM", "16,384 slots + Replicas + noeviction", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving <b>checked luggage its own dedicated, spacious locker room</b> instead of mixing suitcases into a coat rack that throws old coats away when full!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Redis Cluster shards memory across nodes with automatic replica failover, and <code>noeviction</code> (with memory alerts) ensures active shoppers are never randomly logged out.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If all sessions fit comfortably on one machine, Redis Sentinel is simpler. If carts must never lose a single item on failover, back them with your primary DB.",
              ),
          },
        ],
      },
      text: ["Click each workload to see which caching pattern, eviction policy, and Redis topology fits best."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Distributed Caching & Redis in an interview",
      scene: {
        kind: "caching-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Caching Patterns", "Failures/TTL + Sentinel/Cluster", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sticky notes on your desk</b> (Caching Patterns), with a <b>bouncer and staggered timers</b> (Stampede & TTL guards), backed by <b>multiple checkout lanes</b> (Sentinel or Cluster)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For caching patterns, I default to shared Redis with <b>Cache-Aside</b> (commit to the DB, then delete the key, plus a TTL backstop). I protect against failures using <b>single-flight</b> for stampedes, <b>TTL jitter</b> for avalanches, <b>null caching</b> for penetration, and <code>allkeys-lfu</code> for cache eviction (keeping sessions in a separate <code>noeviction</code> store). I start with <b>Sentinel</b> for failover and move to <b>Redis Cluster</b> (16,384 slots) when data outgrows one node.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Covers all three pillars — Caching Patterns, Failures/TTL, and Sentinel/Cluster — in 30 crisp, jargon-free seconds.",
              ),
          },
          {
            label: "Q1 · Cache-Aside",
            html: true,
            text:
              rpPill("Caching Patterns", "info") +
              rpFlow("Cache-Aside vs Write-Through", "Safe default · Write-Behind for counters", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Only writing sticky notes for numbers people actually ask for</b> (Cache-Aside) instead of copying every page of the phonebook upfront (Write-Through).",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Among caching patterns, <b>Cache-Aside</b> is my default for read-heavy data like prices because it only caches hot keys, has zero write-loss risk, and pairs cleanly with a TTL backstop and stampede lock. I pick <b>Write-Behind</b> only for high-write counters where losing a few seconds on a Sentinel or Cluster crash is acceptable — never for money.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you choose patterns by stale window and loss window rather than guessing.",
              ),
          },
          {
            label: "Q2 · Stampede",
            html: true,
            text:
              rpPill("Failures · Stampede & TTL", "warn") +
              rpFlow("Hot TTL expires", "Single-flight lock + TTL jitter", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sending one person into the kitchen</b> when a popular dish runs out instead of letting 500 diners rush the stove at once!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When a popular key's <b>TTL</b> expires, hundreds of Cache-Aside misses cause a <b>stampede</b> on the database. I add a <b>single-flight lock</b> so only 1 request queries the DB while others wait, add <b>±10% TTL jitter</b> to prevent mass avalanches, and use a 1-second local near-cache or key copies if a single hot key pins one Redis Cluster shard.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “I'll just add more Redis RAM or Sentinel replicas” — bigger RAM never fixes a stampede or a hot key!",
              ),
          },
          {
            label: "Q3 · Stale data",
            html: true,
            text:
              rpPill("Invalidation · Update race", "info") +
              rpFlow("DB COMMIT → DEL key", "TTL backstop bounds rare race", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Ripping off the old price tag</b> after updating the register instead of letting two clerks overwrite each other's handwriting!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In Cache-Aside caching patterns, two writers calling <code>SET</code> can finish out of order and leave a stale price stuck until the <b>TTL</b> expires. Instead, I always <b>commit to the database first, then <code>DEL</code> the key</b> in Redis, and keep a short TTL as a safety net for any slow reader — even across Sentinel or Cluster failovers.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never delete the cache <i>before</i> committing to the DB — a concurrent read will immediately refill the old value!",
              ),
          },
          {
            label: "Q4 · Redis down?",
            html: true,
            text:
              rpPill("Outage · Sentinel & Cluster", "bad") +
              rpFlow("Redis dies (10x DB load)", "Coalesce + Shed + Warm restart", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Putting up a velvet rope at the kitchen door</b> when the express counter closes — serving fewer people slowly beats burning down the whole restaurant!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If Redis Sentinel or Cluster goes down completely, Cache-Aside traffic jumps straight to the database (a 10x stampede!). First I <b>coalesce</b> repeated in-flight misses, then I <b>rate-limit and shed</b> excess requests below the DB's safe cap with a degraded fallback, and finally I do a <b>warm restart</b> with jittered TTLs so an empty cache doesn't re-trigger the crash.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Separates senior-thinking engineers who protect the database first from candidates who assume the cache never dies.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions covering Caching Patterns, Stampede/TTL, and Redis Cluster."],
      learned: 5,
    }),
  ],
};
