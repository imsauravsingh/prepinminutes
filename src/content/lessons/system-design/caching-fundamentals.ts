import type { Lesson, LessonStep } from "@/components/lessons/types";
import { cachingCompareScene, cachingEvictScene, cachingRatioScene, cachingTtlScene, cachingWriteScene } from "./workflows/caching";

/*
 * Caching Fundamentals (CMP018).
 * Step 1 is one PrepWorkflow box: Compare (no cache vs cache, 5 moments) + live tabs Hit ratio, Stale data, Who fills it, Full cache
 * (CacheWait, src/components/workflow/cacheRules.ts). Then Where caches live, Patterns (Board), What not to cache (Board sort), Say it (Board flip).
 * All numbers are illustrative: cache hit 2 ms, database read 100 ms, the database can answer 300 reads a second.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const NONE = { hit: ["—"], avg: ["—"], db: ["—"] } as LessonStep["metrics"];

export const cachingFundamentalsLesson: Lesson = {
  slug: "caching-fundamentals",
  title: "Caching Fundamentals",
  subtitle: "Why a nearby copy helps, what a hit ratio buys, how it goes stale, and what to cache.",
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
    "Say why we cache, and trace a hit and a miss",
    "Work out speed and database load from the hit ratio",
    "Explain stale data, TTL and delete on write",
    "Choose cache-aside or write-through, and say what a full cache removes",
    "Name where caches live and their trade-offs",
    "Know what not to cache",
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
        context: "One food app, one pizza price. A user asks, the App checks the Cache first, and only then the Database. Press Next to walk five moments, or open a tab to try a choice.",
        stages: [],
        workflow: [
          { name: "Compare", what: "No cache and a cache: five moments, side by side.", scene: cachingCompareScene },
          { name: "Hit ratio", what: "How often the cache must have it.", scene: cachingRatioScene },
          { name: "Stale data", what: "Pick a TTL. Pick delete on write.", scene: cachingTtlScene },
          { name: "Who fills it", what: "Cache-aside or write-through.", scene: cachingWriteScene },
          { name: "Full cache", what: "LRU or LFU: what gets removed.", scene: cachingEvictScene },
        ],
      },
      learned: 4,
    },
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
            "One cache all app servers share, such as Redis or Memcached. Everyone sees the same value; the price is about 2 ms of network and one more part to run.",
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
      learned: 5,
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
      learned: 5,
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
            back: "I cache to cut latency and protect the database. It works because reads far outnumber writes and the same keys repeat. A hit takes about 2 ms; a miss pays the database too, about 100 ms.",
          },
          {
            id: "a2",
            text: "2. The numbers",
            sub: "hit ratio",
            back: "Average latency is the hit share times 2 ms plus the miss share times 100 ms; database load is traffic times (1 − hit ratio). At 1,000 reads a second, 90% sends 100 to the database (about 12 ms on average) and 99% sends 10 (about 3 ms). Going from 90% to 99% cuts database load 10 times.",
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
