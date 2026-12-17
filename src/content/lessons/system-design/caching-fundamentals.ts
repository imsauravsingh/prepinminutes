import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { cachingCompareScene, readPathScene, staleScene } from "./workflows/caching";

/*
 * Caching Fundamentals (CMP018).
 * Engines per step: 1 diagram (focus: hit, miss, hit again) · 2 Board columns (five layers) · 3 Try It (hit ratio)
 * · 4 Board columns (four patterns) · 5 PrepSim trace (stale data) · 6 PrepSim trace (LRU vs LFU)
 * · 7 PrepSim live (stampede) · 8 Board sort (what not to cache) · 9 Board flip.
 * Rules module: cache (src/components/lessons/rules/cache.ts).
 * All numbers are illustrative: shared cache lookup 1 ms, database read 20 ms, database capacity 2,000 queries/s.
 * See caching-fundamentals.check.mjs for the maths behind every number.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const NONE = { hit: ["—"], avg: ["—"], db: ["—"] } as LessonStep["metrics"];

/** Step 5: one price, a 60 s TTL, delete on write, and the race that breaks it. Exported for the checks. */
export const STALE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One cached price (illustrative)",
  pace: 3.6,
  vars: [
    { id: "db", label: "Database" },
    { id: "cache", label: "Cache" },
    { id: "ttl", label: "TTL left" },
    { id: "sees", label: "Reader sees" },
  ],
  frames: [
    {
      vars: { db: "$10", cache: "$10", ttl: "60 s", sees: "$10, fresh" },
      hot: "ttl",
      tone: "good",
      note: "A product price is cached with a <b>TTL of 60 seconds</b> (time to live). The database and the cache agree.",
    },
    {
      vars: { db: "$12", cache: "$10", ttl: "45 s", sees: "$10, stale" },
      hot: "sees",
      tone: "bad",
      note: "The price changes to <b>$12</b> in the database. Nobody told the cache, so it still returns <b>$10</b>. That is a <b>stale</b> read.",
    },
    {
      vars: { db: "$12", cache: "$10", ttl: "5 s", sees: "$10, stale" },
      hot: "ttl",
      tone: "warn",
      note: "Reads keep returning $10 while the TTL counts down. <b>A TTL is the maximum staleness you accept</b>: here, at most 60 s.",
    },
    {
      vars: { db: "$12", cache: "$12", ttl: "60 s", sees: "$12, fresh" },
      hot: "cache",
      tone: "good",
      note: "The TTL ends and the key disappears. The next read misses, loads <b>$12</b> from the database and caches it again.",
    },
    {
      vars: { db: "$15", cache: "deleted", ttl: "—", sees: "next read misses" },
      hot: "cache",
      tone: "good",
      note: "A faster fix: when the app writes <b>$15</b> to the database, it also <b>deletes the key</b> from the cache (invalidation on write).",
    },
    {
      vars: { db: "$15", cache: "$15", ttl: "60 s", sees: "$15, fresh" },
      hot: "sees",
      tone: "good",
      note: "The next read misses, loads <b>$15</b> and caches it. Fresh at once, with no waiting for the TTL.",
    },
    {
      vars: { db: "$15", cache: "deleted", ttl: "—", sees: "Reader R holds $15" },
      hot: "sees",
      tone: "warn",
      note: "But steps can interleave. Reader R misses and reads <b>$15</b> from the database. R is slow and has not written it to the cache yet.",
    },
    {
      vars: { db: "$18", cache: "deleted", ttl: "—", sees: "Reader R holds $15" },
      hot: "db",
      tone: "warn",
      note: "Meanwhile a writer saves <b>$18</b> and deletes the key. There is nothing in the cache to delete, so the delete changes nothing.",
    },
    {
      vars: { db: "$18", cache: "$15", ttl: "60 s", sees: "$15, stale" },
      hot: "cache",
      tone: "bad",
      note: "Now R caches the <b>old $15</b>. The delete already happened, so the stale value stays until the TTL ends. This race is <b>why invalidation is hard</b>.",
    },
    {
      vars: { db: "$18", cache: "$15", ttl: "20 s", sees: "$15, stale" },
      hot: "ttl",
      tone: "warn",
      note: "So use both: delete on write, and a TTL as the safety net. <b>Staleness is bounded by the TTL, or by your invalidation being right.</b>",
    },
  ],
};

/** Step 6: the access list and what each policy holds after each access. Slots fill left to right; a victim's slot is reused. */
export const ACCESS: string[] = ["A", "A", "A", "B", "C", "D", "A", "B"];
export const EVICT_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "A 3-slot cache, one access list (illustrative)",
  tapeLabel: "Keys read, in order",
  pace: 3.6,
  vars: [
    { id: "lru", label: "LRU slots" },
    { id: "lfu", label: "LFU slots" },
    { id: "score", label: "Hits (LRU / LFU)" },
  ],
  frames: [
    {
      vars: { lru: "– | – | –", lfu: "– | – | –", score: "0 / 0" },
      tape: ACCESS,
      note: "Two caches, each with <b>3 slots</b>, see the same 8 reads. <b>LRU</b> evicts the key used least <i>recently</i>. <b>LFU</b> evicts the key used least <i>often</i>.",
    },
    {
      vars: { lru: "A | – | –", lfu: "A | – | –", score: "0 / 0" },
      tape: ACCESS,
      tapeHot: 0,
      note: "Read <b>A</b>: a miss in both, so both load it from the database.",
    },
    {
      vars: { lru: "A | – | –", lfu: "A | – | –", score: "1 / 1" },
      tape: ACCESS,
      tapeHot: 1,
      tone: "good",
      note: "Read <b>A</b> again: a hit in both.",
    },
    {
      vars: { lru: "A | – | –", lfu: "A | – | –", score: "2 / 2" },
      tape: ACCESS,
      tapeHot: 2,
      tone: "good",
      note: "A a third time: a hit. A is the popular key: <b>3 uses</b>.",
    },
    {
      vars: { lru: "A | B | –", lfu: "A | B | –", score: "2 / 2" },
      tape: ACCESS,
      tapeHot: 3,
      note: "<b>B</b> misses and takes the second slot. There is still room, so nothing is evicted.",
    },
    {
      vars: { lru: "A | B | C", lfu: "A | B | C", score: "2 / 2" },
      tape: ACCESS,
      tapeHot: 4,
      note: "<b>C</b> misses and takes the last slot. The cache is now <b>full</b>. The next new key forces an eviction.",
    },
    {
      vars: { lru: "D | B | C", lfu: "A | D | C", score: "2 / 2" },
      tape: ACCESS,
      tapeHot: 5,
      hot: "lru",
      tone: "warn",
      note: "<b>D</b> misses and the cache is full. <b>LRU</b> evicts <b>A</b>: nobody touched it for the longest time, even though it is the hottest key. <b>LFU</b> evicts <b>B</b>: used once, and older than C.",
    },
    {
      vars: { lru: "D | A | C", lfu: "A | D | C", score: "2 / 3" },
      tape: ACCESS,
      tapeHot: 6,
      hot: "score",
      tone: "good",
      note: "Read <b>A</b>. LRU threw it out, so it misses and evicts B. LFU kept it: a <b>hit</b>. Here LFU was right to protect the popular key.",
    },
    {
      vars: { lru: "D | A | B", lfu: "A | D | B", score: "2 / 3" },
      tape: ACCESS,
      tapeHot: 7,
      hot: "score",
      note: "<b>B</b> misses in both. LRU is the simpler default and adapts to change. LFU can keep a once-popular key too long. Neither is always better.",
    },
  ],
};

/**
 * Step 7: a hot key at about 5,000 req/s. The database answers 2,000 queries/s.
 * Expiry: about 500 requests ask for the key before the first rebuild finishes; the database needs 500 / 2,000 = 0.25 s to
 * answer them all, so the average wait is 20 ms + 125 ms = 145 ms.
 * Single rebuild: 1 request queries the database (21 ms), the other 499 wait about 20 ms for it and read the cache.
 * Spread expiry: 10 keys share the traffic with random TTLs, so about 1 in 10 is expiring at any moment: 50 requests query
 * the database, which needs 25 ms to answer them, so the average wait is 20 + 12.5, about 33 ms.
 * Exported for the checks.
 */
export const STAMPEDE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "A hot key at 5,000 requests a second (illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "users", label: "Users", sub: "5,000 req/s", color: "client" },
    { id: "app", label: "App", color: "server" },
    { id: "cache", label: "Cache", sub: "hot key", color: "cache" },
    { id: "db", label: "Database", sub: "2,000 queries/s max", color: "db" },
  ],
  paths: [
    { id: "hit", label: "Cache hit", weight: 98, hops: ["users", "app", "cache"], ms: 1, tone: "good" },
    { id: "miss", label: "One request rebuilds the key", weight: 2, hops: ["users", "app", "cache", "db"], ms: 21, tone: "warn" },
    { id: "herd", label: "Miss: asks the database too", weight: 0, hops: ["users", "app", "cache", "db"], ms: 145, tone: "bad" },
    { id: "wait", label: "Waits for the rebuild", weight: 0, hops: ["users", "app", "cache"], ms: 21, tone: "warn" },
  ],
  counters: [
    { label: "Reach the database", value: { path: ["miss", "herd"], as: "pct" }, warnAbove: 20 },
    { label: "Wait for a rebuild", value: { path: "wait", as: "pct" } },
    { label: "Avg latency", value: "avg", warnAbove: 50 },
  ],
  switches: [
    {
      id: "expire",
      label: "Hot key expires now",
      help: "Everything off is a normal moment: 98% hits, so about 100 database queries a second.",
      weights: { hit: 0, miss: 0, herd: 100, wait: 0 },
      note: "The key is gone and <b>every</b> request for it misses. About <b>500</b> requests ask the database for the same row at once. It answers 2,000 a second, so the last waits about 250 ms and the average is <b>145 ms</b> instead of 1 ms. Under real load this can knock the database over. This is a <b>cache stampede</b>.",
    },
    {
      id: "single",
      label: "One request rebuilds",
      weights: { hit: 0, miss: 1, herd: 0, wait: 499 },
      note: "The first miss takes a lock and rebuilds the key. The other 499 <b>wait about 20 ms</b> and then read the fresh value. The database sees <b>1 query</b> for the key, so almost no request reaches it (under 1%).",
    },
    {
      id: "spread",
      label: "Spread expiry times",
      weights: { hit: 90, miss: 0, herd: 10, wait: 0 },
      ms: { herd: 33 },
      note: "Add a random amount to each TTL so keys do not all expire together. At any moment only about <b>1 in 10</b> is expiring: about 50 requests ask the database, which answers them in about 25 ms. Average latency stays around <b>4 ms</b>. This protects when many keys are cached at the same moment.",
    },
  ],
};

export const cachingFundamentalsLesson: Lesson = {
  slug: "caching-fundamentals",
  title: "Caching Fundamentals",
  subtitle: "Why a nearby copy helps, what a hit ratio buys, how to write to it, and how it goes stale or stampedes.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    { id: "users", label: "Users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "app", label: "App", shape: "hex", color: "server", icon: "server", u: 7, v: 4, size: 1.0 },
    { id: "cache", label: "Cache", shape: "hex", color: "cache", icon: "key", u: 14, v: 4, size: 1.0 },
    { id: "db", label: "Database", shape: "cyl", color: "db", icon: "db", u: 21, v: 4, size: 1.0 },
  ],
  links: [
    { a: "users", b: "app" },
    { a: "app", b: "cache" },
    { a: "cache", b: "db" },
  ],
  config: {
    rules: "cache",
    controls: [
      {
        id: "hitRatio",
        kind: "slider",
        label: "Hit ratio",
        help: "Share of reads the cache answers without the database.",
        values: [0, 50, 80, 90, 95, 99],
        unit: "%",
      },
      {
        id: "traffic",
        kind: "slider",
        label: "Traffic",
        help: "Reads arriving each second.",
        values: [1000, 5000, 10000],
        unit: "req/s",
      },
    ],
  },
  metricsSpec: [
    { id: "hit", label: "Hit ratio", icon: "gauge" },
    { id: "avg", label: "Average latency", icon: "timer" },
    { id: "db", label: "Database queries/s", icon: "activity" },
  ],
  learn: [
    "Say why we cache and trace a hit and a miss",
    "Name where caches live and their trade-offs",
    "Work out latency and database load from the hit ratio",
    "Choose cache-aside, write-through or write-back",
    "Explain staleness, TTL and eviction",
    "Spot a stampede and know what not to cache",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "The same menu, with and without a cache",
      show: [],
      metrics: {},
      text: ["Many users open the same menu. Watch what a cache changes, and what it costs."],
      overview: {
        tone: "light",
        title: "What does a cache save, and what does it cost?",
        context: "One food app, one restaurant menu. One lane asks the database every time. The other keeps a fast copy in front.",
        stages: [],
        workflow: [
          { name: "Compare", what: "No cache and a cache, same menu, same users.", scene: cachingCompareScene },
          { name: "Hit or miss", what: "Follow one request through the cache.", scene: readPathScene },
          { name: "Stale data", what: "Change the price. Pick how the copy expires.", scene: staleScene },
        ],
      },
      learned: 1,
    },
    base({
      short: "Why cache",
      tag: "PROBLEM",
      title: "Why put a cache in front of the database?",
      show: ["users", "app", "cache", "db"],
      state: { app: "ok", cache: "ok", db: "ok" },
      flows: [
        { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
        { from: "app", to: "cache", kind: "request", count: 2, speed: 0.4, label: "hit · 1 ms", labelIcon: "timer" },
        { from: "cache", to: "app", kind: "response", count: 2, speed: 0.4 },
      ],
      badges: {},
      focus: [
        {
          id: "hit",
          label: "1 · A hit",
          view: {
            state: { app: "ok", cache: "ok", db: "ok" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "cache", kind: "request", count: 2, speed: 0.4, label: "hit · 1 ms", labelIcon: "timer" },
              { from: "cache", to: "app", kind: "response", count: 2, speed: 0.4 },
            ],
            badges: {},
            metrics: { hit: ["—"], avg: ["1 ms", "good"], db: ["—"] },
          },
          text: "The cache already holds the answer, so the request ends there. About 1 ms, and the database is never touched.",
        },
        {
          id: "miss",
          label: "2 · A miss",
          view: {
            state: { app: "ok", cache: "ok", db: "ok" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 1, speed: 0.4 },
              { from: "app", to: "cache", kind: "request", count: 1, speed: 0.4 },
              { from: "cache", to: "db", kind: "slow", count: 1, speed: 0.3, label: "read · 20 ms", labelIcon: "timer" },
              { from: "db", to: "cache", kind: "response", count: 1, speed: 0.3, label: "fills cache" },
            ],
            badges: {},
            metrics: { hit: ["—"], avg: ["21 ms", "warn"], db: ["—"] },
          },
          text: "Not in the cache: the request goes on to the database (20 ms), and the answer is written into the cache on the way back. Total 1 + 20 = 21 ms.",
        },
        {
          id: "again",
          label: "3 · Same key again",
          view: {
            state: { app: "ok", cache: "ok", db: "ok" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "cache", kind: "request", count: 2, speed: 0.4, label: "hit · 1 ms", labelIcon: "timer" },
              { from: "cache", to: "app", kind: "response", count: 2, speed: 0.4 },
            ],
            badges: { cache: { text: "key now cached", tone: "good", icon: "key" } },
            metrics: { hit: ["—"], avg: ["1 ms", "good"], db: ["—"] },
          },
          text: "The next request for the same key is a hit. The slow trip to the database was paid once, by the first reader.",
        },
      ],
      metrics: { hit: ["—"], avg: ["1 ms", "good"], db: ["—"] },
      text: [
        "A <b class='k'>cache</b> keeps a copy of data close to where it is used. A <b class='k'>hit</b> is a read the cache answers. A <b class='k'>miss</b> goes on to the database and fills the cache.",
        "It works for two reasons: data is <b>read far more often than it changes</b>, and the <b>same few keys</b> are asked for again and again. A nearby copy is faster than the source and keeps load off the database. Tap the three cases.",
        "Numbers are illustrative: a shared cache costs about 1 ms (a network hop, see latency-vs-throughput) and a database read about 20 ms.",
      ],
      note: {
        type: "insight",
        title: "THE CACHE IS NOT THE TRUTH",
        text: "A cache is an optimisation. Its data can vanish at any time, so the system must still work on a miss. The database holds the truth.",
      },
      learned: 1,
    }),
    base({
      short: "Where",
      tag: "TECHNIQUE",
      title: "Where caches live",
      text: [
        "The same idea shows up at five layers, from the user's device to inside the database. Press <b>Next</b> to reveal one layer at a time.",
        "Two to remember: an <b>in-process</b> cache is the fastest, but every app server has its own copy. A <b>shared cache</b> fixes that, at the cost of a network hop.",
      ],
      board: {
        mode: "columns",
        prompt: "Five places to cache a read",
        compare: {
          rows: ["Browser", "CDN", "App in-process", "Shared cache", "Database buffer"],
          reveal: true,
          guided: true,
          notes: [
            "Closest to the user, so the fastest of all. But it lives on one device and you cannot clear it from the server.",
            "Servers near the users hold public files. This lesson only names it: the next topics cover the CDN and its HTTP headers.",
            "A plain map inside the app's memory: no network at all. But App 1 and App 2 each keep their own copy, so they can disagree after a change (see stateful-vs-stateless).",
            "One cache all app servers share, such as Redis or Memcached. Everyone sees the same value; the price is about 1 ms of network and one more part to run.",
            "The database keeps recently read pages in memory by itself. It helps a little and you get it for free, but you do not control it.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Closer to the user is faster</b>, but harder to share and to clear.",
              "<b>In-process</b> is fastest but per server; a <b>shared cache</b> gives one view for a network hop.",
              "Start with <b>one shared cache</b> in front of the database; add other layers when numbers justify them.",
            ],
          },
        },
        columns: [
          { id: "where", label: "Sits where" },
          { id: "holds", label: "Holds" },
          { id: "shared", label: "Shared by users?" },
          { id: "risk", label: "Main risk" },
        ],
        cards: [
          { id: "w1", text: "The user's device", col: "where" },
          { id: "w2", text: "Edge servers near users", col: "where" },
          { id: "w3", text: "Inside each app server", col: "where" },
          { id: "w4", text: "A separate service", col: "where" },
          { id: "w5", text: "Inside the database", col: "where" },
          { id: "h1", text: "Files, API responses", col: "holds" },
          { id: "h2", text: "Images, scripts, public pages", col: "holds" },
          { id: "h3", text: "Small hot lookups", col: "holds" },
          { id: "h4", text: "Hot rows, sessions, results", col: "holds" },
          { id: "h5", text: "Recently read pages", col: "holds" },
          { id: "s1", text: "No, one user", col: "shared" },
          { id: "s2", text: "Yes, everyone nearby", col: "shared" },
          { id: "s3", text: "No, one copy per server", col: "shared", tone: "warn" },
          { id: "s4", text: "Yes, all app servers", col: "shared", tone: "good" },
          { id: "s5", text: "Yes, automatic", col: "shared" },
          { id: "r1", text: "You cannot clear it remotely", col: "risk" },
          { id: "r2", text: "Next topics: CDN caching", col: "risk" },
          { id: "r3", text: "Servers disagree after a change", col: "risk", tone: "warn" },
          { id: "r4", text: "A network hop; one more part", col: "risk" },
          { id: "r5", text: "You barely control it", col: "risk" },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "In-process is fastest but each server has its own copy. A shared cache gives one copy for the price of a network hop.",
      },
      learned: 2,
    }),
    base({
      short: "Hit ratio",
      tag: "TECHNIQUE",
      title: "What a hit ratio buys",
      show: ["users", "app", "cache", "db"],
      state: { app: "ok", cache: "ok", db: "ok" },
      captions: { users: "10,000 req/s", cache: "90% hit" },
      flows: [
        { from: "users", to: "app", kind: "request", count: 4, speed: 0.4 },
        { from: "app", to: "cache", kind: "request", count: 4, speed: 0.4 },
        { from: "cache", to: "db", kind: "request", count: 1, speed: 0.4 },
      ],
      meters: { db: 50 },
      metrics: { hit: ["90%"], avg: ["3 ms", "good"], db: ["1,000", "good"] },
      text: [
        "<b class='k'>Hit ratio</b> is the share of reads the cache answers. A hit costs 1 ms. A miss pays the lookup and then the database: 1 + 20 = 21 ms. So <b>average latency = 1 ms + miss share × 20 ms</b>, and <b>database load = traffic × (1 − hit ratio)</b>.",
        "At 10,000 req/s: <b>0%</b> hit → 21 ms and 10,000 database queries/s. <b>50%</b> → 11 ms and 5,000. <b>80%</b> → 5 ms and 2,000. <b>90%</b> → 3 ms and 1,000. <b>99%</b> → 1.2 ms and 100. With no cache a read takes 20 ms.",
        "Illustrative: the database can answer 2,000 queries/s. Try the sliders. Notice that 0% to 50% only halves the load, but 90% to 99% cuts it 10 times.",
      ],
      note: {
        type: "warn",
        title: "A LOW HIT RATIO CAN HURT",
        text: "At 0% every read pays the lookup and the database: 21 ms, slower than having no cache (20 ms). A cache only pays off when keys repeat.",
      },
      changed: [
        "Illustrative numbers: cache lookup 1 ms, database read 20 ms, database capacity 2,000 queries/s",
        "A hit costs 1 ms; a miss costs 1 + 20 = 21 ms",
        "The cache absorbs load, not just latency: more traffic at the same hit ratio means more database queries",
        "Not a measurement of any real system",
      ],
      config: {
        set: { hitRatio: 90, traffic: 10000 },
        try: {
          control: "hitRatio",
          text: "Start at 90% and 10,000 req/s. Try 0, 50, 80 and 99. Then set the traffic to 5,000 at 90% and compare the database load.",
        },
      },
      learned: 3,
    }),
    base({
      short: "Patterns",
      tag: "TECHNIQUE",
      title: "Four ways to read and write through a cache",
      text: [
        "The patterns differ in <b>who talks to the database</b> and when the write reaches it. Press <b>Next</b> to reveal one pattern at a time.",
        "<b>Cache-aside</b> is the usual default: the app checks the cache, and on a miss reads the database and fills the cache itself. The others trade speed, safety or simplicity.",
      ],
      board: {
        mode: "columns",
        prompt: "Four caching patterns",
        compare: {
          rows: ["Cache-aside (the usual default)", "Read-through", "Write-through", "Write-back"],
          reveal: true,
          guided: true,
          notes: [
            "The app owns the logic and fills the cache lazily, only for keys that are asked for. On a write: update the database, then delete the key. Simple and the default choice.",
            "The same lazy fill, but the cache layer loads from the database itself. The app only ever talks to the cache. Cleaner code, but the cache must know how to load.",
            "Every write goes to the cache and the database together. Reads are always fresh, but each write waits for both: slower writes.",
            "Writes land in the cache first and reach the database later in batches. The fastest writes, but if the cache dies before it flushes, those writes are lost.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Cache-aside</b> by default: lazy fill, delete the key on write.",
              "<b>Write-through</b> keeps cache and database in step, at the cost of slower writes.",
              "<b>Write-back</b> is fastest but can lose data if the cache fails first: only for data you can afford to lose.",
            ],
          },
        },
        columns: [
          { id: "who", label: "Who talks to the database" },
          { id: "read", label: "Read path" },
          { id: "write", label: "Write path" },
          { id: "risk", label: "Main risk" },
        ],
        cards: [
          { id: "a1", text: "The app", col: "who", tone: "good" },
          { id: "a2", text: "The cache layer", col: "who" },
          { id: "a3", text: "The cache, on every write", col: "who" },
          { id: "a4", text: "The cache, later in batches", col: "who" },
          { id: "b1", text: "Check cache; on a miss, fill", col: "read" },
          { id: "b2", text: "Cache loads from the database itself", col: "read" },
          { id: "b3", text: "Always served from a fresh cache", col: "read" },
          { id: "b4", text: "Served from the cache", col: "read" },
          { id: "c1", text: "Write database, delete the key", col: "write" },
          { id: "c2", text: "Write database; expire the key", col: "write" },
          { id: "c3", text: "Write cache and database together", col: "write" },
          { id: "c4", text: "Write cache now, database later", col: "write" },
          { id: "d1", text: "Stale if a delete is missed", col: "risk" },
          { id: "d2", text: "First read of each key is slow", col: "risk" },
          { id: "d3", text: "Slower writes: wait for both", col: "risk", tone: "warn" },
          { id: "d4", text: "Data lost if cache dies first", col: "risk", tone: "bad" },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "DEFAULT, THEN JUSTIFY",
        text: "Say cache-aside first. Move to write-through when reads must be fresh, and to write-back only for data you can afford to lose.",
      },
      learned: 4,
    }),
    base({
      short: "Stale data",
      tag: "PROBLEM",
      title: "When the cache is wrong",
      text: [
        "A cache holds a <b>copy</b>, so it can disagree with the database. The trace has 10 frames: press the arrow to step through it. It shows how long an old value can survive, and two ways to bound it.",
        "A <b class='k'>TTL</b> (time to live) deletes a key after a set time. Deleting the key on write is faster, but it has a race. Values are illustrative.",
      ],
      sim: STALE_SIM,
      metrics: NONE,
      note: {
        type: "warn",
        title: "BIGGER TTL, MORE STALE",
        text: "A longer TTL means more hits and more stale reads. Pick the TTL from how wrong the data may be: seconds for prices, hours for a country list.",
      },
      learned: 5,
    }),
    base({
      short: "Eviction",
      tag: "TECHNIQUE",
      title: "When the cache is full",
      text: [
        "A cache has limited memory. When it is full, a new key means <b class='k'>eviction</b>: throw one key out. The policy decides which.",
        "The trace has 9 frames: press the arrow to step through it. Two caches read the same 8 keys. Watch frame 7, where they evict different keys, and frame 8, where that matters.",
      ],
      sim: EVICT_SIM,
      metrics: NONE,
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "LRU evicts the least recently used key; LFU evicts the least frequently used. I would start with LRU. FIFO (oldest first) is simpler but ignores use.",
      },
      learned: 5,
    }),
    base({
      short: "Stampede",
      tag: "PROBLEM",
      title: "When a hot key expires",
      text: [
        "A very popular key expires. For a moment every request for it misses, and <b>all of them ask the database for the same row</b>. This is a <b class='k'>cache stampede</b> (thundering herd).",
        "Press a switch and watch the three counters: how many requests reach the database, how many wait, and the average latency. 5,000 req/s against a database that answers 2,000 queries/s. Illustrative.",
        "Two defences: let <b>one request rebuild</b> while the rest wait, and <b>spread expiry times</b> with a random extra on each TTL.",
      ],
      sim: STAMPEDE_SIM,
      metrics: NONE,
      note: {
        type: "insight",
        title: "THE WORST DAY: A COLD CACHE",
        text: "If the whole cache restarts, every key misses at once: the same stampede on every key. Warm the cache first, and make sure the database can survive the fall-through.",
      },
      learned: 6,
    }),
    base({
      short: "Do not cache",
      tag: "TECHNIQUE",
      title: "What not to cache",
      text: [
        "Cache what is read often, repeats and can be a little stale. Skip what changes fast and must be exact, or is never read twice.",
        "Tap a card, then a column. You will see the reason either way, and one card needs a careful answer.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a card, then cache it or leave it.",
        columns: [
          { id: "yes", label: "Cache it", help: "Repeats, tolerates a little staleness", tone: "good" },
          { id: "no", label: "Leave it uncached", help: "Must be exact or never repeats", tone: "bad" },
        ],
        cards: [
          {
            id: "product",
            text: "Product page",
            col: "yes",
            why: "Read thousands of times, changes rarely. Perfect: a short TTL and delete on update.",
          },
          {
            id: "cart",
            text: "A user's cart total",
            col: "yes",
            why: "Nuance: cache it per user (the key includes the user id) with a short TTL, and delete the key when the cart changes. Never share it between users.",
          },
          {
            id: "balance",
            text: "Bank balance",
            col: "no",
            why: "Money must be exact. A stale balance can let someone overspend. Read the database, the source of truth.",
          },
          {
            id: "terms",
            text: "Search autocomplete top terms",
            col: "yes",
            why: "Everyone asks for the same popular prefixes, and a few minutes of staleness is fine.",
          },
          {
            id: "report",
            text: "A one-off report for one admin",
            col: "no",
            why: "Nobody asks again, so it never hits. It only takes cache memory and evicts useful keys.",
          },
          {
            id: "asset",
            text: "A static logo or script file",
            col: "yes",
            why: "Identical for everyone and almost never changes. Cache it, ideally at the CDN or in the browser (next topics).",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "THE QUICK TEST",
        text: "Ask three things: does it repeat, how wrong may it be, and what is the cost of a wrong answer? Money and stock levels fail the second test.",
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        "Four sentences cover the answer. Tap each card to check yourself, then the cards for what to mention next.",
        "Use the numbers: they show you did the maths.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. Why",
            sub: "latency and load",
            back: "I cache to cut latency and protect the database. It works because reads far outnumber writes and the same keys repeat. A hit takes about 1 ms; a miss pays the database too.",
          },
          {
            id: "a2",
            text: "2. The numbers",
            sub: "hit ratio",
            back: "Average latency is 1 ms plus the miss share times 20 ms; database load is traffic times (1 − hit ratio). At 90% that is 3 ms and 1,000 queries/s out of 10,000. Going from 90% to 99% cuts database load 10 times.",
          },
          {
            id: "a3",
            text: "3. Pattern and freshness",
            sub: "how I write",
            back: "Cache-aside by default: read the cache, on a miss load from the database and fill; on a write, update the database and delete the key. A TTL caps how stale a value can be. Write-through is slower to write; write-back can lose data.",
          },
          {
            id: "a4",
            text: "4. Full and stampede",
            sub: "what can go wrong",
            back: "When full, LRU evicts the least recently used key and LFU the least frequently used. When a hot key expires, one request rebuilds it and I spread expiry times so the database is not hit all at once. I do not cache money or stock levels.",
          },
          {
            id: "n1",
            text: "Mention next: Redis in depth",
            sub: "distributed-caching-redis",
            back: "Clustering, replication, hot-key sharding, and advanced invalidation. A topic of its own: distributed-caching-redis.",
          },
          {
            id: "n2",
            text: "Mention next: CDN",
            sub: "cdn-edge-caching",
            back: "Caching public files at the edge, near the user, with HTTP cache headers. See cdn-edge-caching.",
          },
          {
            id: "n3",
            text: "If the cache dies",
            sub: "the fall-through",
            back: "All traffic falls on the database, which must survive it. The system must still work on a miss, only slower.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Why cache · hit ratio maths · where it lives · cache-aside, write-through, write-back · TTL and invalidation · LRU and LFU · stampede · what not to cache.",
      },
      learned: 6,
    }),
  ],
};
