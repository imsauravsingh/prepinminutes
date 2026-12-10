import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Design a URL Shortener (TinyURL), SYS001. First lesson to use PrepSim.
 * Engines per step: 1 flip · 2 diagram · 3 PrepSim trace (base62) · 4 PrepSim live (cache)
 * · 5 diagram (ID ranges + shards) · 6 comparison (301 vs 302) · 7 PrepSim live + switches (what if) · 8 flip (say it).
 * Numbers match the Back-of-the-Envelope lesson: 100M links/month, 100:1 reads, ~4K redirects/s, 10K at peak.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const START: LessonStep["metrics"] = { p99: ["?", "warn"], hit: ["—"], db: ["?", "warn"], codes: ["?", "warn"] };
const BASIC: LessonStep["metrics"] = { p99: ["~15 ms", "warn"], hit: ["none", "bad"], db: ["4K/s", "bad"], codes: ["?", "warn"] };
const CACHED: LessonStep["metrics"] = {
  p99: ["~5 ms", "good"],
  hit: ["90%", "good"],
  db: ["400/s", "good"],
  codes: ["3.5T", "good"],
};

/** Step 3: link ID 11157 → "2TX" (0–9, a–z, A–Z). Exported for the checks. */
export const BASE62_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Turning link ID 11157 into a short code",
  tapeLabel: "Short code",
  pace: 3.2,
  vars: [
    { id: "n", label: "Number left" },
    { id: "q", label: "÷ 62" },
    { id: "r", label: "Remainder" },
    { id: "c", label: "Character" },
  ],
  frames: [
    {
      vars: { n: "11157", q: "—", r: "—", c: "—" },
      tape: ["", "", ""],
      hot: "n",
      note: "The database just gave the new link the ID <b>11157</b>. To make the code, divide by 62 again and again; each remainder becomes one character.",
    },
    {
      vars: { n: "11157", q: "179", r: "59", c: "X" },
      tape: ["", "", "X"],
      tapeHot: 2,
      hot: "r",
      note: "11157 ÷ 62 = 179, remainder <b>59</b>. In <code>0–9 a–z A–Z</code>, position 59 is <b>X</b>. It fills the last slot.",
    },
    {
      vars: { n: "179", q: "2", r: "55", c: "T" },
      tape: ["", "T", "X"],
      tapeHot: 1,
      hot: "r",
      note: "Carry on with 179. 179 ÷ 62 = 2, remainder <b>55</b> → <b>T</b>.",
    },
    {
      vars: { n: "2", q: "0", r: "2", c: "2" },
      tape: ["2", "T", "X"],
      tapeHot: 0,
      hot: "r",
      note: "2 ÷ 62 = 0, remainder <b>2</b> → <b>2</b>. Nothing is left, so we stop.",
    },
    {
      vars: { n: "0", q: "—", r: "—", c: "—" },
      tape: ["2", "T", "X"],
      tone: "good",
      note: "Link 11157 is <code>tiny.url/2TX</code>. Every ID is different, so codes <b>never collide</b>. 7 characters give 62⁷ ≈ 3.5 trillion codes: at 100M a month that lasts ~2,900 years.",
    },
    {
      vars: { n: "11158", q: "—", r: "—", c: "—" },
      tape: ["2", "T", "Y"],
      tapeHot: 2,
      tone: "warn",
      note: "The catch: the next link is <code>2TY</code>. Codes in order are easy to guess. Fix: shuffle the ID (or add a random offset) before encoding.",
    },
  ],
};

const NODES: LiveSim["nodes"] = [
  { id: "user", label: "User", sub: "clicks a link", color: "client" },
  { id: "app", label: "App server", sub: "looks up code", color: "server" },
  { id: "cache", label: "Cache", sub: "Redis · hot links", color: "cache" },
  { id: "db", label: "Database", sub: "all links", color: "db" },
];
const COUNTERS: LiveSim["counters"] = [
  { label: "Redirects", value: "total" },
  { label: "Cache hits", value: { path: "hit", as: "pct" } },
  { label: "Database reads", value: { path: "miss", as: "count" } },
  { label: "Avg latency", value: "avg", warnAbove: 10 },
];

/** Step 4: redirects with a cache in front of the database. */
export const CACHE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Live redirects with a cache in front",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 redirects",
  nodes: NODES,
  paths: [
    { id: "hit", label: "Cache hit", weight: 90, hops: ["user", "app", "cache"], ms: 2, tone: "good" },
    { id: "miss", label: "Cache miss → database", weight: 10, hops: ["user", "app", "cache", "db"], ms: 12, tone: "warn" },
  ],
  counters: COUNTERS,
};

/** Step 7: the same system, with things going wrong. */
export const WHATIF_SIM: LiveSim = {
  ...CACHE_SIM,
  title: "What if the cache goes away?",
  paths: [
    ...CACHE_SIM.paths,
    { id: "direct", label: "Straight to database", weight: 0, hops: ["user", "app", "db"], ms: 45, tone: "bad" },
  ],
  counters: COUNTERS.map((c) => (c.label === "Database reads" ? { ...c, value: { path: ["miss", "direct"], as: "count" } } : c)),
  switches: [
    {
      id: "down",
      label: "Cache down",
      help: "Turn on a problem and watch the counters.",
      weights: { hit: 0, miss: 0, direct: 1 },
      down: ["cache"],
      note: "All 10K redirects/s now hit the database. It slows to ~45 ms and latency goes far past the 10 ms target.",
    },
    {
      id: "cold",
      label: "Cold cache",
      help: "Turn on a problem and watch the counters.",
      weights: { hit: 40, miss: 60 },
      ms: { miss: 20 },
      note: "Just after a restart the cache is empty: most clicks miss until hot links load again. Warm it up before taking traffic.",
    },
  ],
};

export const urlShortenerLesson: Lesson = {
  slug: "url-shortener",
  title: "Design a URL Shortener (TinyURL)",
  subtitle:
    "Build a service like TinyURL: it turns a long link into a short one, and sends everyone who opens the short link to the original page in a few milliseconds.",
  level: "Beginner",
  minutes: 12,
  nodes: [
    {
      id: "user",
      label: "Users",
      caption: "10K clicks/s at peak",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    { id: "app", label: "App\nServers", shape: "hex", color: "server", icon: "server", u: 7, v: 4, size: 1.0 },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 7, v: -3, size: 0.9 },
    {
      id: "ids",
      label: "ID ranges",
      sub: "1 block = 1M IDs",
      shape: "hex",
      color: "dns",
      icon: "layers",
      u: 7,
      v: 11,
      size: 0.9,
    },
    { id: "db", label: "Database", caption: "code → long URL", shape: "cyl", color: "db", icon: "db", u: 14, v: 4, size: 1.0 },
    { id: "s1", label: "Shard 1", sub: "codes 0–k", shape: "cyl", color: "db", icon: "db", u: 15, v: -2, size: 0.85 },
    { id: "s2", label: "Shard 2", sub: "codes l–Q", shape: "cyl", color: "db", icon: "db", u: 15, v: 4, size: 0.85 },
    { id: "s3", label: "Shard 3", sub: "codes R–Z", shape: "cyl", color: "db", icon: "db", u: 15, v: 10, size: 0.85 },
  ],
  links: [
    { a: "user", b: "app" },
    { a: "app", b: "db" },
    { a: "app", b: "cache" },
    { a: "app", b: "ids", dash: true },
    {
      a: "app",
      b: "s1",
      via: [
        [11, 4],
        [11, -2],
      ],
    },
    { a: "app", b: "s2" },
    {
      a: "app",
      b: "s3",
      via: [
        [11, 4],
        [11, 10],
      ],
    },
  ],
  metricsSpec: [
    { id: "p99", label: "Redirect p99", icon: "timer" },
    { id: "hit", label: "Cache hits", icon: "gauge" },
    { id: "db", label: "DB reads", icon: "server" },
    { id: "codes", label: "Codes available", icon: "activity" },
  ],
  learn: [
    "Size the system: writes, reads, storage",
    "Draw the basic create + redirect path",
    "Make short codes that never collide (base62)",
    "Keep redirects under 10 ms with a cache",
    "Scale IDs and data: ID ranges and shards",
    "Choose 301 or 302, and handle failures",
  ],
  steps: [
    base({
      short: "The brief",
      tag: "PROBLEM",
      title: "Understand the service, then size it",
      text: [
        "In the interview, don't start drawing. First say back <b>what the service does</b>, then ask a few questions that <b>size</b> it.",
        "Tap each question card. It opens with the answer, how it's worked out, and what it means for the design. Tap <b>Got it</b> to put it back.",
        "The four numbers above the diagram start as <b>?</b>. They fill in as the design gets better, step by step.",
      ],
      board: {
        mode: "brief",
        prompt: "The brief: Design a URL shortener",
        what: "A service that turns a long web link into a short one. Anyone who opens the short link is sent straight to the original page.",
        example: {
          from: "https://www.shop.com/products/shoes/running/mens?size=9&color=blue&ref=summer-sale",
          to: "tiny.url/2TX",
        },
        jobs: [
          { label: "1 · Create", text: "Someone pastes a long link and gets a short code back. Happens rarely." },
          { label: "2 · Redirect", text: "Someone clicks the short link and lands on the long one. Happens all the time." },
        ],
        scope: {
          inc: ["create short link", "redirect", "links expire after 5 years"],
          exc: ["user accounts", "custom names", "analytics dashboard"],
        },
        cards: [
          {
            id: "w",
            topic: "Writes",
            ask: "How many new links a month?",
            answer: "100M ≈ 40 per second",
            steps: [
              "Interviewer: <b>about 100 million new links a month</b>.",
              "A month is ~2.6 million seconds (30 × 86,400).",
              "100M ÷ 2.6M ≈ <b>40 writes per second</b>. Even at 2× peak, ~80/s.",
            ],
            decides: "Writes are small. One database handles them easily, so creating links is not the hard part.",
          },
          {
            id: "r",
            topic: "Reads",
            ask: "How often is each link clicked?",
            answer: "≈ 4,000/s, 10K at peak",
            steps: [
              "Interviewer: <b>about 100 clicks per link</b> → 10 billion redirects a month.",
              "10B ÷ 2.6M seconds ≈ <b>4,000 redirects per second</b>.",
              "Busy hours run 2–3× the average → plan for <b>~10K per second</b>.",
            ],
            bars: [
              { label: "Writes", value: 40, text: "40/s", tone: "good" },
              { label: "Reads", value: 4000, text: "4,000/s", tone: "warn" },
            ],
            decides: "100 reads for every write. Spend the effort on making redirects fast and cheap.",
          },
          {
            id: "l",
            topic: "Speed",
            ask: "How fast must a redirect be?",
            answer: "under 10 ms",
            steps: [
              "Our redirect sits between the click and the real page, so it should feel invisible.",
              "Target: <b>under 10 ms</b> for 99 out of 100 clicks (p99).",
              "Reading from memory takes ~1 ms; a database read takes 5–15 ms.",
            ],
            bars: [
              { label: "Memory", value: 1, text: "~1 ms", tone: "good" },
              { label: "Target", value: 10, text: "10 ms", tone: "warn" },
              { label: "Database", value: 15, text: "5–15 ms", tone: "bad" },
            ],
            decides: "Only an in-memory cache hits 10 ms reliably. The database alone is too close to the limit.",
          },
          {
            id: "s",
            topic: "Storage",
            ask: "How long do we keep links?",
            answer: "≈ 9 TB over 5 years",
            steps: [
              "Interviewer: <b>keep links for 5 years</b>.",
              "100M a month × 60 months = <b>6 billion links</b>.",
              "Each link (code + long URL + dates) ≈ 500 bytes → 6B × 500 B = <b>3 TB</b>.",
              "Keep 3 copies so a failed disk loses nothing → <b>~9 TB</b>.",
            ],
            decides: "Too much for one comfortable machine. Split the data across a few shards.",
          },
          {
            id: "c",
            topic: "Cache",
            ask: "Which links are clicked most?",
            answer: "~20% hot → 40 GB cache",
            steps: [
              "Most clicks go to a small share of links: <b>~20% of links get ~80% of clicks</b>.",
              "A day has ~350M clicks (4,000/s × 86,400 s). Cache the busiest 20%: ~70M links × 500 B ≈ <b>35–40 GB</b>.",
              "40 GB fits in one Redis server (plus a copy for safety).",
            ],
            bars: [
              { label: "All links", value: 3000, text: "3 TB", tone: "warn" },
              { label: "Hot links", value: 40, text: "40 GB", tone: "good" },
            ],
            decides: "A small, cheap cache can answer about 9 out of 10 redirects without touching the database.",
          },
        ],
      },
      metrics: START,
      note: {
        type: "insight",
        title: "Why ask first",
        text: "These five answers decide the whole design: read-heavy means a cache, 9 TB means shards, 10 ms means memory.",
      },
      learned: 1,
    }),
    base({
      short: "Basic",
      tag: "TECHNIQUE",
      title: "Stage 1: the simplest thing that works",
      text: [
        "<b>Create:</b> <code>POST /links</code> saves the long URL and returns a code. <b>Redirect:</b> <code>GET /2TX</code> looks the code up and answers with a redirect.",
        "It works, but every click goes to the database: 4,000 lookups a second, and more at peak.",
      ],
      show: ["user", "app", "db"],
      flows: [
        { from: "user", to: "app", kind: "request", count: 3, speed: 0.55, label: "GET /2TX" },
        { from: "app", to: "db", kind: "lookup", count: 3, speed: 0.55, label: "code → URL" },
        { from: "app", to: "user", kind: "response", count: 2, speed: 0.55, label: "302 → long URL" },
      ],
      badges: { db: { text: "every click", tone: "warn", icon: "warn" } },
      metrics: BASIC,
      changed: ["+ App servers: create and redirect", "+ Database: code → long URL"],
      learned: 2,
    }),
    base({
      short: "Short code",
      tag: "TECHNIQUE",
      title: "Making a short code that never collides",
      text: [
        "Take a unique number for each link and write it in <b>base62</b> (0–9, a–z, A–Z). Watch the code being built.",
        "Use the arrows to go back and forth, or change the speed at the top.",
      ],
      sim: BASE62_SIM,
      metrics: { ...BASIC, codes: ["3.5T", "good"] },
      note: {
        type: "tip",
        title: "Why not hash the URL?",
        text: "A hash cut to 7 characters can collide, so you must check and retry. A unique ID can't collide.",
      },
      learned: 3,
    }),
    base({
      short: "Cache",
      tag: "SOLUTION",
      title: "Stage 2: put a cache in front",
      text: [
        "Most clicks go to a few popular links. Keep those in Redis and only go to the database on a miss.",
        "Watch the counters: about 9 in 10 redirects never touch the database.",
      ],
      sim: CACHE_SIM,
      metrics: CACHED,
      changed: ["+ Redis cache: code → URL for hot links", "~ Database reads: 4K/s → ~400/s"],
      learned: 4,
    }),
    base({
      short: "Scale",
      tag: "SOLUTION",
      title: "Stage 3: ID ranges and shards",
      text: [
        "Many app servers can't share one counter. Each one takes a <b>block of 1M IDs</b> from an ID range service and hands them out from memory.",
        "Data is split across <b>shards</b> by the code, so each shard holds a third of the links and a third of the misses.",
      ],
      show: ["user", "app", "cache", "ids", "s1", "s2", "s3"],
      flows: [
        { from: "user", to: "app", kind: "request", count: 3, speed: 0.55 },
        { from: "app", to: "cache", kind: "lookup", count: 2, speed: 0.55, label: "hit" },
        { from: "app", to: "s1", kind: "request", count: 1, speed: 0.45 },
        { from: "app", to: "s2", kind: "request", count: 1, speed: 0.45 },
        { from: "app", to: "s3", kind: "request", count: 1, speed: 0.45 },
        { from: "ids", to: "app", kind: "health", count: 1, speed: 0.3, label: "next 1M IDs" },
      ],
      badges: { ids: { text: "rarely called", icon: "layers" } },
      metrics: CACHED,
      changed: ["+ ID range service (no shared counter)", "~ Database → 3 shards by code"],
      note: {
        type: "insight",
        title: "If a server dies",
        text: "Its unused IDs are skipped. Gaps in IDs are fine; duplicates are not.",
      },
      learned: 5,
    }),
    base({
      short: "301 vs 302",
      tag: "TECHNIQUE",
      title: "Which redirect do you send?",
      text: ["The status code decides whether clicks come back to you. Tap <b>Next point</b> above the table to go row by row."],
      board: {
        mode: "columns",
        prompt: "301 Moved Permanently vs 302 Found",
        compare: {
          rows: ["Browser", "Load on you", "Click analytics", "Change target later", "Use for"],
          reveal: true,
          guided: true,
          notes: [
            "A 301 is remembered by the browser; a 302 is asked again every time.",
            "Because 301s are cached, repeat clicks never reach your servers. 302s always do.",
            "That's the catch: with a 301 you can't count repeat clicks. With a 302 you see every one.",
            "A cached 301 keeps sending people to the old target. A 302 can be changed at once.",
            "Pick 302 when links are a product (analytics, editing). 301 when you only want the cheapest redirect.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>302</b> if we need click analytics or editable links (most products).",
              "<b>301</b> if we only care about the cheapest, fastest redirect.",
              "The cache does the heavy lifting either way.",
            ],
          },
        },
        columns: [
          { id: "p", label: "301 permanent" },
          { id: "t", label: "302 temporary" },
        ],
        cards: [
          { id: "p1", text: "Caches it", col: "p" },
          { id: "p2", text: "Lower", col: "p", tone: "good" },
          { id: "p3", text: "Only the first click", col: "p", tone: "bad" },
          { id: "p4", text: "Hard: browsers remember", col: "p", tone: "bad" },
          { id: "p5", text: "Pure redirects, lowest cost", col: "p" },
          { id: "t1", text: "Asks every time", col: "t" },
          { id: "t2", text: "Higher", col: "t", tone: "warn" },
          { id: "t3", text: "Every click", col: "t", tone: "good" },
          { id: "t4", text: "Easy", col: "t", tone: "good" },
          { id: "t5", text: "Analytics, editable links", col: "t" },
        ],
      },
      metrics: CACHED,
      learned: 6,
    }),
    base({
      short: "What if?",
      tag: "TECHNIQUE",
      title: "What if the cache fails?",
      text: [
        "Turn on a problem under the diagram and watch the counters reset and climb.",
        "This is the question interviewers ask next: what happens when one part disappears?",
      ],
      sim: WHATIF_SIM,
      metrics: CACHED,
      note: {
        type: "warn",
        title: "Defend the database",
        text: "Run the cache as a replicated cluster, add database read replicas, and shed load (fail fast with 503) instead of letting everything time out.",
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "The answer in 60 seconds",
      text: ["Five points the interviewer is listening for. Try to say each one before you turn the card."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a",
            text: "Short codes",
            sub: "1",
            back: "Unique ID → base62. 7 characters ≈ 3.5 trillion codes, no collisions.",
          },
          {
            id: "b",
            text: "IDs at scale",
            sub: "2",
            back: "Each server takes a block of IDs from a range service; no shared counter.",
          },
          { id: "c", text: "Fast redirects", sub: "3", back: "Redis cache for hot links: ~90% hits, under 10 ms." },
          {
            id: "d",
            text: "Redirect code",
            sub: "4",
            back: "302 for analytics and editable links, 301 for the cheapest redirect.",
          },
          {
            id: "e",
            text: "Data",
            sub: "5",
            back: "Shard by code; replicas for reads; fail fast if the database is overloaded.",
          },
        ],
      },
      metrics: CACHED,
      learned: 6,
    }),
  ],
};
