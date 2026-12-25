import type { Lesson, LessonStep } from "@/components/lessons/types";
import { cachingCompareScene, cachingEvictScene, cachingRatioScene, cachingTtlScene, cachingWriteScene } from "./workflows/caching";

/*
 * Caching Fundamentals (CMP018).
 * Step 1 is one PrepWorkflow box: Compare (no cache vs cache, 5 moments) + live tabs Hit ratio, Stale data, Who fills it, Full cache
 * (CacheWait, src/components/workflow/cacheRules.ts). Then Where caches live, Patterns (Board), What not to cache (Board sort), Say it (Board flip).
 * All numbers are illustrative: cache hit 2 ms, database read 100 ms, the database can answer 300 reads a second.
 */

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const NONE = { hit: ["—"], avg: ["—"], db: ["—"] } as LessonStep["metrics"];

export const cachingFundamentalsLesson: Lesson = {
  slug: "caching-fundamentals",
  title: "Caching Fundamentals",
  subtitle: "Why a fast nearby copy speeds up reads, what a hit ratio saves your database, how stale data happens, and what should stay uncached.",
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
    "Explain why we cache in RAM (Random Access Memory), and trace a cache hit vs a cache miss",
    "Calculate average latency and DB (Database) QPS (Queries Per Second) load from the hit ratio",
    "Explain stale data, TTL (Time To Live), and delete-on-write invalidation",
    "Choose cache-aside, write-through, or write-back, and explain LRU (Least Recently Used), LFU (Least Frequently Used), and FIFO (First In, First Out) eviction",
    "Name the five layers where caches live — from Browser and CDN (Content Delivery Network) to DB (Database) buffer",
    "Know what to cache and what to leave uncached",
  ],

  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "The same menu, with and without a cache",
      show: [],
      metrics: {},
      text: [
        rpPill("CORE IDEA · NEARBY COPY", "info") +
          rpFlow("Cache Hit (2 ms)", "vs DB (Database) Read (100 ms)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Keeping your most-used spice jar right next to the stove instead of walking to the pantry every time. A cache keeps hot data in fast <b>RAM (Random Access Memory)</b> so your app skips the slow trip to the <b>DB (Database)</b>.",
          ) +
          rpCard(
            "what",
            "What you are about to see",
            "Thousands of hungry users open the exact same pizza menu. Compare <b>no cache</b> vs a <b>cache</b> across five moments, then open the tabs to test <b>hit ratio</b>, <b>TTL (Time To Live)</b>, write patterns, and <b>LRU (Least Recently Used)</b> vs <b>LFU (Least Frequently Used)</b> eviction.",
          ) +
          rpCard(
            "why",
            "Why a small hit ratio jump matters",
            "At <code>1,000 QPS (Queries Per Second)</code>, raising the hit ratio from <code>90%</code> to <code>99%</code> drops database traffic from <code>100</code> to <code>10</code> reads/sec — a <b>10x</b> reduction in database load.",
          ),
      ],
      overview: {
        tone: "light",
        title: "What does a cache save, and what does it cost?",
        context: "One food app, one pizza price. A user asks, the App checks the Cache in RAM (Random Access Memory) first, and only then the DB (Database). Press Next to walk five moments, or open a tab to try a choice.",
        stages: [],
        workflow: [
          { name: "Compare", what: "No cache and a cache: five moments, side by side.", scene: cachingCompareScene },
          { name: "Hit ratio", what: "How often the cache must answer before DB (Database) QPS (Queries Per Second) spikes.", scene: cachingRatioScene },
          { name: "Stale data", what: "Pick a TTL (Time To Live) or delete the key on write.", scene: cachingTtlScene },
          { name: "Who fills it", what: "Cache-aside or write-through.", scene: cachingWriteScene },
          { name: "Full cache", what: "LRU (Least Recently Used) or LFU (Least Frequently Used): what gets removed.", scene: cachingEvictScene },
        ],
      },
      learned: 4,
    },
    base({
      short: "Where",
      tag: "TECHNIQUE",
      title: "Where caches live",
      text: [
        rpPill("FIVE LAYERS · USER TO DISK", "info") +
          rpFlow("Browser → CDN → App RAM", "Shared Cache → DB Buffer", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Keeping notes open on your desk (Browser), on a nearby shelf (<b>CDN (Content Delivery Network)</b>), in your backpack (App <b>RAM (Random Access Memory)</b>), in a shared locker (Shared cache), or at the library counter (<b>DB (Database)</b> buffer).",
          ) +
          rpCard(
            "what",
            "How to walk this table",
            "The same caching idea appears at five layers, from the user's device all the way inside the database. Press <b>Next</b> to reveal one layer at a time.",
          ) +
          rpCard(
            "good",
            "The two layers to contrast",
            "An <b>in-process</b> cache inside each app server has zero network hop, but each server holds its own copy. A <b>shared cache</b> (like Redis or Memcached) gives every server one shared view for a ~<code>2 ms</code> network hop.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Five places to cache a read",
        compare: {
          rows: ["Browser", "CDN", "App in-process", "Shared cache", "Database buffer"],
          reveal: true,
          guided: true,
          notes: [
            "Closest to the user, so the fastest of all — just like how <b>DNS (Domain Name System)</b> answers are cached locally on the device. It lives on one machine, so your server cannot wipe it on demand.",
            "Edge servers near users hold public files via <b>CDN (Content Delivery Network)</b> caching. This lesson only introduces it; the next topics cover <b>HTTP (Hypertext Transfer Protocol)</b> cache headers in detail.",
            "A plain lookup map inside the app's own <b>RAM (Random Access Memory)</b>: no network hop at all. But App 1 and App 2 each keep their own copy, so they can disagree right after a write.",
            "One cache all app servers share, such as Redis or Memcached. Every server sees the exact same value; the trade-off is about <code>2 ms</code> of network time and one more service to operate.",
            "The <b>DB (Database)</b> automatically keeps recently read disk pages in its own memory buffer. You get it for free, though you have very little direct control over what stays in it.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Closer to the user is faster</b>, but harder to share across users and harder to clear on demand.",
              "<b>In-process</b> RAM (Random Access Memory) is fastest but per server; a <b>shared cache</b> gives one consistent view for a small network hop.",
              "Start with <b>one shared cache</b> in front of the <b>DB (Database)</b>; add browser or <b>CDN (Content Delivery Network)</b> layers when traffic justifies them.",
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
          { id: "h1", text: "Files, API (Application Programming Interface) responses", col: "holds" },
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
          { id: "r2", text: "Next: CDN (Content Delivery Network)", col: "risk" },
          { id: "r3", text: "Servers disagree after a change", col: "risk", tone: "warn" },
          { id: "r4", text: "A network hop; one more part", col: "risk" },
          { id: "r5", text: "You barely control it", col: "risk" },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "In-process RAM (Random Access Memory) is fastest, but each server keeps its own copy. A shared cache gives one shared copy for the price of a small network hop.",
      },
      learned: 5,
    }),
    base({
      short: "Patterns",
      tag: "TECHNIQUE",
      title: "Four ways to read and write through a cache",
      text: [
        rpPill("READ & WRITE PATTERNS", "info") +
          rpFlow("Cache-aside (default)", "Read-through · Write-through · Write-back", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Updating a cafe price board: <b>Cache-aside</b> updates the ledger and wipes the board; <b>Write-through</b> updates both together; <b>Write-back</b> scribbles on the board now and copies to the ledger at closing time.",
          ) +
          rpCard(
            "what",
            "What separates the four patterns",
            "They differ in <b>who talks to the DB (Database)</b> and <b>when the write reaches disk</b>. Press <b>Next</b> to reveal one pattern at a time.",
          ) +
          rpCard(
            "bad",
            "Watch the durability trap",
            "<b>Write-back</b> gives the fastest writes, but if the cache crashes before flushing to the <b>DB (Database)</b>, those buffered writes are lost forever.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Four caching patterns",
        compare: {
          rows: ["Cache-aside (the usual default)", "Read-through", "Write-through", "Write-back"],
          reveal: true,
          guided: true,
          notes: [
            "Your app owns the logic and fills the cache lazily, only for keys users actually ask for. On a write: update the <b>DB (Database)</b>, then delete the cache key. Simple, resilient, and the default choice.",
            "The same lazy fill, except the cache layer itself fetches from the <b>DB (Database)</b> on a miss. Your app code only talks to the cache, though the cache layer must know how to load rows.",
            "Every write goes to both the cache and the <b>DB (Database)</b> together. Reads are always fresh, but every write waits for two systems, making writes slower.",
            "Writes land in fast cache <b>RAM (Random Access Memory)</b> first and flush to the <b>DB (Database)</b> later in batches. Fastest writes, but if the cache dies before flushing, those writes are lost.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "Pick <b>Cache-aside</b> by default: lazy fill on a miss, update the <b>DB (Database)</b> and delete the key on a write, plus a safety <b>TTL (Time To Live)</b>.",
              "Use <b>Write-through</b> when reads must stay fresh right after a write and slower writes are acceptable.",
              "Use <b>Write-back</b> only for high-volume data you can afford to lose if the cache crashes before flushing.",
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
        text: "Start with cache-aside. Switch to write-through when reads must stay fresh immediately, and to write-back only for data you can afford to lose on a crash.",
      },
      learned: 5,
    }),
    base({
      short: "Do not cache",
      tag: "TECHNIQUE",
      title: "What not to cache",
      text: [
        rpPill("SORTING CHALLENGE · 6 ITEMS", "warn") +
          rpFlow("Hot + Repeats + Slight Stale OK", "Cache it", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Photocopying a café menu vs photocopying a live bank statement. Menus repeat all day and rarely change, so a copy saves effort. Money balances must be exact, so an old copy causes real mistakes.",
          ) +
          rpCard(
            "what",
            "Your turn: sort all six items",
            "Tap a card, then choose <b>Cache it</b> or <b>Leave it uncached</b>. You will see the reason right away, and one card needs a careful per-user key with a short <b>TTL (Time To Live)</b>.",
          ) +
          rpCard(
            "why",
            "Why one-off reads hurt your cache",
            "Data read only once never produces a cache hit — it wastes <b>RAM (Random Access Memory)</b> and forces eviction policies like <b>LRU (Least Recently Used)</b> or <b>FIFO (First In, First Out)</b> to kick out useful keys.",
          ),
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
            why: "Read thousands of times, changes rarely. Perfect fit: use a short TTL (Time To Live) and delete the key when the item updates.",
          },
          {
            id: "cart",
            text: "A user's cart total",
            col: "yes",
            why: "Nuance: cache it per user (the key includes the user id) with a short TTL (Time To Live), and delete the key when the cart changes. Never share it between users.",
          },
          {
            id: "balance",
            text: "Bank balance",
            col: "no",
            why: "Money must be exact. A stale balance can let someone overspend. Always read the DB (Database), the source of truth.",
          },
          {
            id: "terms",
            text: "Search autocomplete top terms",
            col: "yes",
            why: "Everyone asks for the same popular prefixes, and a few minutes of staleness is completely fine.",
          },
          {
            id: "report",
            text: "A one-off report for one admin",
            col: "no",
            why: "Nobody asks for it again, so it never gets a hit. It only wastes RAM (Random Access Memory) and evicts useful keys.",
          },
          {
            id: "asset",
            text: "A static logo or script file",
            col: "yes",
            why: "Identical for everyone and almost never changes. Cache it at the CDN (Content Delivery Network) or in the browser using HTTP (Hypertext Transfer Protocol) cache headers.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "THE QUICK TEST",
        text: "Ask three questions: does it repeat, how stale can it safely be, and what is the cost of a wrong answer? Money and inventory counts fail the second test.",
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        rpPill("INTERVIEW READY · 4 SENTENCES", "ok") +
          rpFlow("Why → Maths → Pattern", "Eviction & Failure Mode", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A crisp 30-second pitch backed by back-of-the-envelope math. Quoting <code>2 ms</code> vs <code>100 ms</code> and showing how <code>90%</code> → <code>99%</code> cuts <b>DB (Database)</b> load <b>10x</b> proves you understand the numbers.",
          ) +
          rpCard(
            "what",
            "Practice with these flip cards",
            "Four numbered cards cover the core answer. Tap each card to check yourself, then flip the next-topic cards for Redis, <b>CDN (Content Delivery Network)</b>, and cache failure.",
          ) +
          rpCard(
            "good",
            "Name eviction policies cleanly",
            "Contrast <b>LRU (Least Recently Used)</b> for recency, <b>LFU (Least Frequently Used)</b> for popularity, and <b>FIFO (First In, First Out)</b> as the simplest queue-order baseline.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. Why",
            sub: "latency and load",
            back: "I cache hot reads in RAM (Random Access Memory) to cut latency and protect the DB (Database). It works because reads far outnumber writes and the same keys repeat. A cache hit takes about 2 ms; a miss pays the database too, about 100 ms.",
          },
          {
            id: "a2",
            text: "2. The numbers",
            sub: "hit ratio",
            back: "Average latency is the hit share times 2 ms plus the miss share times 100 ms; DB (Database) load is QPS (Queries Per Second) times (1 − hit ratio). At 1,000 reads a second, 90% sends 100 to the database (about 12 ms on average) and 99% sends 10 (about 3 ms). Going from 90% to 99% cuts database load 10 times.",
          },
          {
            id: "a3",
            text: "3. Pattern and freshness",
            sub: "how I write",
            back: "Cache-aside by default: check the cache, on a miss load from the DB (Database) and fill; on a write, update the database and delete the key. A TTL (Time To Live) caps how stale a value can get. Write-through is slower to write; write-back can lose data if the cache crashes.",
          },
          {
            id: "a4",
            text: "4. Full and stampede",
            sub: "what can go wrong",
            back: "When RAM (Random Access Memory) is full, LRU (Least Recently Used) evicts the least recently used key, LFU (Least Frequently Used) evicts the least frequently used, and FIFO (First In, First Out) evicts the oldest entry. When a hot key expires, one request rebuilds it and I add jitter to expiry times so the database is not hit all at once. I do not cache money or stock levels.",
          },
          {
            id: "n1",
            text: "Mention next: Redis in depth",
            sub: "distributed-caching-redis",
            back: "Clustering, replication, hot-key sharding, and advanced invalidation for high-QPS (Queries Per Second) API (Application Programming Interface) workloads. A topic of its own: distributed-caching-redis.",
          },
          {
            id: "n2",
            text: "Mention next: CDN (Content Delivery Network)",
            sub: "cdn-edge-caching",
            back: "Caching public files at the edge, near the user, using HTTP (Hypertext Transfer Protocol) cache headers and DNS (Domain Name System) routing. See cdn-edge-caching.",
          },
          {
            id: "n3",
            text: "If the cache dies",
            sub: "the fall-through",
            back: "All traffic falls straight onto the DB (Database), which must survive it via rate limits or shedding. A cache is a speed layer, never the source of truth — the system must still work on a miss, only slower.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Why cache · hit ratio maths · five layers · cache-aside, write-through, write-back · TTL (Time To Live) & invalidation · LRU (Least Recently Used), LFU (Least Frequently Used), FIFO (First In, First Out) · stampede · what not to cache.",
      },
      learned: 6,
    }),
  ],
};
