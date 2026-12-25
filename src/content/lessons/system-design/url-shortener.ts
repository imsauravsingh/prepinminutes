import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Design a URL Shortener (TinyURL), SYS001 — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (33 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Problem, How It Works, Why Use It, Real Examples (no jargon!)
 *   2 Core Design         · Create (Write) vs Redirect (Read) side by side
 *   3 Scope & Base62      · Scope, 40 W/s & 10K R/s, 9 TB Data, 40 GB Cache, Base62 (11157), 3.5T Codes, Shuffle Tip
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Basic, Redis (90%), ID Ranges, 3 Shards, Cache Down, Cold Cache, Rate Limit
 *   6 301 vs 302 & Scale  · 301 Permanent, 302 Temporary, Hash vs Base62, Expiry / TTL
 *   7 Scenarios           · Marketing Analytics, Pure Cheap Redirect, Private / Expiring, Custom Vanity Alias
 *   8 Interview           · Full flow, Q1 · No Collision, Q2 · Scale 10K/s, Q3 · 301 vs 302, Q4 · Cache Dies
 *
 * Preserved backwards-compatibility exports (used by engines/src/board.tsx, engines/src/prepsim.tsx, and math tests):
 *   BASE62_SIM, CACHE_SIM, WHATIF_SIM, URL_SHORTENER_DEMO.
 * Numbers match the Back-of-the-Envelope lesson: 100M links/month, 100:1 reads, ~4K redirects/s, 10K at peak.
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

/** Preserved for engines/src/prepsim.tsx and math checks: link ID 11157 → "2TX" (0–9, a–z, A–Z). */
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

/** Preserved for engines/src/prepsim.tsx and math checks: redirects with a cache in front of the database. */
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

/** Preserved for math checks: the same system, with things going wrong. */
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
    "Design a high-scale URL (Uniform Resource Locator) shortener like TinyURL: size 10K peak QPS (Queries Per Second), encode collision-free Base62 codes, cache hot redirects in Redis RAM (Random Access Memory), shard 9 TB (terabytes), and nail 301 vs 302.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "users", label: "Users", caption: "10K clicks/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "dns", label: "DNS", sub: "sho.rt → IP", shape: "hex", color: "dns", icon: "globe", u: 0, v: -3, size: 0.88 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + limits", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "app", label: "App\nServers", sub: "stateless API", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.98 },
    { id: "cache", label: "Redis\nCache", sub: "90% hot hits", shape: "hex", color: "cache", icon: "key", u: 11, v: -3, size: 0.9 },
    { id: "ids", label: "ID Range\nService", sub: "1M-ID blocks", shape: "hex", color: "dns", icon: "layers", u: 11, v: 11, size: 0.9 },
    { id: "analytics", label: "Click\nQueue", sub: "async events", shape: "hex", color: "cdn", icon: "layers", u: 5.5, v: 11, size: 0.86 },
    { id: "s1", label: "Shard 1", sub: "codes 0–k", shape: "cyl", color: "db", icon: "db", u: 17, v: -1.8, size: 0.84 },
    { id: "s2", label: "Shard 2", sub: "codes l–Q", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 0.84 },
    { id: "s3", label: "Shard 3", sub: "codes R–Z", shape: "cyl", color: "db", icon: "db", u: 17, v: 9.8, size: 0.84 },
  ],
  links: [
    { a: "users", b: "dns" },
    { a: "users", b: "lb" },
    { a: "lb", b: "app" },
    { a: "app", b: "cache" },
    { a: "app", b: "ids", dash: true },
    { a: "app", b: "analytics", dash: true, via: [[8.2, 11]] },
    { a: "app", b: "s1", via: [[14, 4], [14, -1.8]] },
    { a: "app", b: "s2" },
    { a: "app", b: "s3", via: [[14, 4], [14, 9.8]] },
  ],
  metricsSpec: [],
  learn: [
    "Separate the rare Create (Write) path (~40 QPS) from the ultra-hot Redirect (Read) path (~10K peak QPS) and size 9 TB storage + 40 GB Redis cache",
    "Generate collision-free 7-character Base62 short codes (~3.5 trillion codes) from distributed ID ranges and shuffle IDs to block scraping",
    "Scale redirects under 10 ms (milliseconds) p99 (99th percentile) with Redis cache-aside, 3 DB (Database) shards, and rate limiting",
    "Choose cleanly between HTTP (Hypertext Transfer Protocol) 301 Permanent and 302 Temporary redirects, and expire links with TTL (Time To Live)",
    "Handle cache outages, cold restarts, custom vanity aliases, and senior interview follow-up questions with confidence",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a URL shortener does for everyday users",
      scene: {
        kind: "url-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · End-user view", "bad") +
              rpFlow("95-character messy link", "Breaks chats · Looks spammy", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Texting someone a <b>five-line GPS address full of numbers</b> instead of simply dropping a neat one-word pin name!",
              ) +
              rpCard(
                "what",
                "Why a user opens a URL Shortener",
                "Look at the red message on the phone: real shopping, video, and map links are packed with tracking codes and wrap awkwardly across 4 lines in SMS, WhatsApp, or Instagram bios. Press <b>Next</b> to fix it!",
              ),
          },
          {
            label: "2 · Paste & Shorten",
            html: true,
            text:
              rpPill("User action · One click", "info") +
              rpFlow("Paste messy link → Shorten", "Get clean sho.rt/2TX (89% shorter)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a bulky paragraph to a <b>contact app</b> and saving it as one short nickname — “Boots Deal”!",
              ) +
              rpCard(
                "what",
                "What the app gives back",
                "The user pastes their long link into <b>sho.rt</b> and taps <b>Shorten Link →</b>. The app instantly hands back a tiny 10-character link (<b>sho.rt/2TX</b>) with a one-click <b>Copy</b> button — try switching examples or typing your own!",
              ),
          },
          {
            label: "3 · Share Cleanly",
            html: true,
            text:
              rpPill("Issue resolved · Ready to share", "ok") +
              rpFlow("Replace ugly link", "Clean green bubble: sho.rt/2TX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing a crumpled handwritten note with a <b>neat printed business card</b> — people trust it and immediately want to tap it!",
              ) +
              rpCard(
                "what",
                "How the problem is now solved",
                "Look at the friend's phone now: the message is short, clean, and trustworthy. It fits comfortably inside SMS limits, social media bios, QR codes, and printed flyers without breaking.",
              ),
          },
          {
            label: "4 · Tap & Track",
            html: true,
            text:
              rpPill("End payoff · Instant open + counts", "warn") +
              rpFlow("Friend taps sho.rt/2TX", "Real page opens + clicks: 1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>shop doorbell counter</b>: your friend walks straight in without noticing anything extra, and the owner sees the visitor count tick up!",
              ) +
              rpCard(
                "what",
                "What happens when someone clicks",
                "Your friend opens the exact original webpage right away, and <b>Friend clicks</b> ticks up live on the left (tap <b>sho.rt/2TX</b> again to watch it climb!). Real apps like <code>bit.ly</code>, <code>tinyurl.com</code>, <code>youtu.be</code>, and <code>amzn.to</code> work the exact same way.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see what a URL shortener does for everyday users before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two jobs every URL shortener must nail: Create vs Redirect",
      scene: {
        kind: "url-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Create (Write)",
            html: true,
            text:
              rpPill("Rare write path · ~40 QPS", "info") +
              rpFlow("POST /links (long URL)", "201 Created → tiny.url/2TX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a bulky winter coat at a <b>coat-check counter</b>: you hand over the long coat once and walk away with a tiny numbered claim ticket like <code>2TX</code>!",
              ) +
              rpCard(
                "what",
                "What the Create (Write) path does",
                "A user pastes a long <b>URL (Uniform Resource Locator)</b> like <code>shop.com/shoes?size=9&amp;ref=sale</code> and calls <code>POST /links</code>. The app server grabs a unique numeric ID, encodes it into a 7-character <b>Base62</b> code (e.g., <code>2TX</code>), stores the mapping <code>code → long URL</code> in the <b>DB (Database)</b>, and returns the short link.",
              ) +
              rpCard(
                "good",
                "Why writes are the easy half",
                "At 100 million new links per month, writes average only <b>~40 QPS (Queries Per Second)</b>. The hard part of writes is not throughput — it is guaranteeing <b>zero code collisions</b> across multiple app servers without a slow global lock.",
              ),
          },
          {
            label: "2 · Redirect (Read)",
            html: true,
            text:
              rpPill("Hot read path · 100:1 read-heavy", "warn") +
              rpFlow("GET /2TX (browser click)", "HTTP 301/302 → Location: long URL (< 10 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing your tiny <b>coat-check ticket</b> to an attendant who already keeps the most popular coats hanging right behind the front desk so they can hand yours back in 1 second flat!",
              ) +
              rpCard(
                "what",
                "What the Redirect (Read) path does",
                "Every time someone clicks <code>tiny.url/2TX</code>, their browser sends an <b>HTTP (Hypertext Transfer Protocol)</b> <code>GET /2TX</code> request. Our server checks the in-memory <b>Redis</b> cache first (~1–2 <b>ms (milliseconds)</b>), falls back to the <b>DB (Database)</b> only on a miss, and replies with an <b>HTTP (Hypertext Transfer Protocol)</b> redirect pointing to the original <b>URL (Uniform Resource Locator)</b>.",
              ) +
              rpCard(
                "why",
                "Why redirects drive the whole architecture",
                "Each link is clicked ~100 times on average: <b>4,000 QPS (Queries Per Second)</b> steady and <b>10,000 QPS</b> at peak. Our <b>SLA (Service Level Agreement)</b> is under <b>10 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> — so almost every design choice optimizes fast, cheap reads.",
              ),
          },
        ],
      },
      text: ["Click Create (Write) and Redirect (Read) to see why a 100:1 read-heavy URL shortener is built around fast lookups."],
      learned: 1,
    }),

    base({
      short: "Scope & Base62",
      tag: "TECHNIQUE",
      title: "Size the numbers first, then turn unique IDs into Base62 codes",
      scene: {
        kind: "url-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope, Sizing & Base62",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("In scope: Create + Redirect + 5-yr TTL", "Target: < 10 ms p99 · High availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>how many bedrooms and what budget</b> before sketching house blueprints — five minutes of scoping saves you from designing a skyscraper when the client wants a duplex!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> shorten any long <b>URL (Uniform Resource Locator)</b>, redirect clicks to the original page, and expire links after 5 years using a <b>TTL (Time To Live)</b>.<br/><b>Out of scope for MVP (Minimum Viable Product):</b> user accounts, custom vanity aliases, and full analytics dashboards (we revisit those in Scenarios!).<br/><b>Non-functional SLA (Service Level Agreement):</b> redirect latency under <b>10 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> and high availability.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Saying what is <i>out</i> of scope keeps the 45-minute interview focused on the hardest scaling bottlenecks instead of login screens.",
              ),
          },
          {
            label: "2 · 40 W/s · 10K R/s",
            html: true,
            text:
              rpPill("Traffic math · 100:1 read ratio", "warn") +
              rpFlow("100M writes/mo → ~40 W/s", "10B reads/mo → 4K avg · 10K peak R/s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bestselling book</b>: the author writes the manuscript once, and a hundred readers open it — you print extra copies for readers rather than buying a faster typewriter!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "A 30-day month has <code>30 × 86,400 ≈ 2.6 million seconds</code>.<br/>• <b>Writes:</b> 100M new links ÷ 2.6M s ≈ <b>40 QPS (Queries Per Second)</b> (~80/s at 2× peak).<br/>• <b>Reads (100:1):</b> 10 billion redirects ÷ 2.6M s ≈ <b>4,000 QPS</b> average.<br/>• <b>Peak reads (2.5×):</b> plan for <b>~10,000 redirects/s</b> during busy hours or viral spikes.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "A single relational <b>DB (Database)</b> handles 40 writes/s effortlessly, but 10,000 reads/s under <b>10 ms (milliseconds)</b> requires an in-memory cache in front.",
              ),
          },
          {
            label: "3 · 9 TB Data",
            html: true,
            text:
              rpPill("5-year storage sizing", "info") +
              rpFlow("6B links × 500 B = 3 TB raw", "× 3 replicas = ~9 TB total", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Packing a <b>storage warehouse for 5 years of paper files</b> — plus keeping two backup copies in other rooms so a single fire never destroys a customer's record!",
              ) +
              rpCard(
                "what",
                "How 100M links/month grows to 9 TB (terabytes)",
                "• <b>Total links (5 years):</b> 100M/month × 60 months = <b>6 billion links</b>.<br/>• <b>Row size:</b> short code + long <b>URL (Uniform Resource Locator)</b> + timestamps ≈ <b>500 B (bytes)</b>.<br/>• <b>Raw data:</b> 6B × 500 <b>B (bytes)</b> = <b>3 TB (terabytes)</b>.<br/>• <b>Replication (3×):</b> keep 3 copies so a failed disk loses zero links → <b>~9 TB (terabytes)</b>.",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "<b>9 TB (terabytes)</b> is too heavy for one comfortable <b>DB (Database)</b> node to back up and fail over quickly — so we will split links across <b>3 shards</b>.",
              ),
          },
          {
            label: "4 · 40 GB Cache",
            html: true,
            text:
              rpPill("80/20 hot-set math", "ok") +
              rpFlow("70M hot links × 500 B", "≈ 35–40 GB in Redis RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>coffee shop keeping milk and espresso beans right beside the machine</b> instead of walking to the back freezer for every latte — 20% of items cover 80% of orders!",
              ) +
              rpCard(
                "what",
                "Sizing the Redis cache in RAM (Random Access Memory)",
                "Clicks follow the <b>80/20 rule</b>: roughly 20% of links receive 80–90% of all clicks.<br/>• <b>Daily clicks:</b> 4,000/s × 86,400 s ≈ 350M clicks/day.<br/>• <b>Hot working set (20%):</b> ~70M unique hot links × 500 <b>B (bytes)</b> ≈ <b>35–40 GB (gigabytes)</b>.<br/>• <b>Hardware fit:</b> <b>40 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> fits cleanly inside a single 64 <b>GB (gigabytes)</b> Redis primary (plus replicas for failover).",
              ) +
              rpCard(
                "good",
                "Massive payoff",
                "Caching just ~1.3% of our 3 <b>TB (terabytes)</b> dataset in <b>RAM (Random Access Memory)</b> absorbs ~90% of all redirect traffic at ~1–2 <b>ms (milliseconds)</b>!",
              ),
          },
          {
            label: "5 · Base62 (11157)",
            html: true,
            text:
              rpPill("Collision-free encoding", "ok") +
              rpFlow("Unique ID 11157 ÷ 62 repeatedly", "Remainders [2, 55, 59] → 2TX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a big house number using <b>62 symbols instead of 10 digits</b> — just like hours and minutes pack 3,600 seconds into a shorter label, Base62 squeezes huge numbers into tiny <b>URL (Uniform Resource Locator)</b>-safe codes!",
              ) +
              rpCard(
                "what",
                "Step-by-step Base62 conversion for ID 11157",
                "Our alphabet has 62 web-safe characters: <code>0–9</code> (0–9), <code>a–z</code> (10–35), and <code>A–Z</code> (36–61). Divide ID <b>11157</b> by 62 until 0:<br/>• <code>11157 ÷ 62 = 179</code>, remainder <b>59</b> → <code>X</code><br/>• <code>179 ÷ 62 = 2</code>, remainder <b>55</b> → <code>T</code><br/>• <code>2 ÷ 62 = 0</code>, remainder <b>2</b> → <code>2</code><br/>Read remainders bottom-to-top: <code>11157 → 2TX</code> (<code>tiny.url/2TX</code>).",
              ) +
              rpCard(
                "good",
                "Zero collisions guaranteed",
                "Base62 is a pure 1-to-1 math conversion: if every link gets a unique integer ID, two links can <b>never</b> produce the same short code — no database collision-check loop needed!",
              ),
          },
          {
            label: "6 · 3.5T Codes",
            html: true,
            text:
              rpPill("Keyspace capacity · 62^7", "ok") +
              rpFlow("7 Base62 characters", "62^7 ≈ 3.52 trillion codes (~2,900 yrs)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Adding just <b>one extra letter to a car license plate</b> — multiplying total possible plates by 62× so the city will not run out for millennia!",
              ) +
              rpCard(
                "what",
                "Why 7 characters is the sweet spot",
                "• <b>6 characters:</b> 62⁶ ≈ 56.8 billion codes (~47 years at 100M/month).<br/>• <b>7 characters:</b> 62⁷ ≈ <b>3.52 trillion codes</b>.<br/>• At 100M new links/month (1.2 billion/year), 7 characters last <b>~2,900 years</b> — plenty of room for growth, skipped ID blocks, and custom aliases while staying short enough for texts and QR codes.",
              ) +
              rpCard(
                "why",
                "Why interviewers love seeing this math",
                "Proving <code>62^7 ≈ 3.5T</code> in 10 seconds shows you choose code length from real math instead of guessing.",
              ),
          },
          {
            label: "7 · Shuffle Tip",
            html: true,
            text:
              rpPill("Security fix · Stop guessing", "warn") +
              rpFlow("11157 → 2TX, 11158 → 2TY (predictable)", "Shuffle bits first → unguessable", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Shuffling a numbered deck of raffle tickets</b> before handing them out: every ticket still has a unique number, so there are zero duplicates, yet nobody can guess the next ticket!",
              ) +
              rpCard(
                "what",
                "Why raw sequential IDs are a trap",
                "If ID <code>11157</code> becomes <code>2TX</code> and <code>11158</code> becomes <code>2TY</code>, two bad things happen: competitors can measure how many links you create per day, and bots can enumerate private links — an <b>IDOR (Insecure Direct Object Reference)</b> and scraping risk.",
              ) +
              rpCard(
                "good",
                "How to fix it without losing uniqueness",
                "Run each sequential ID through a reversible <b>bijective bit-shuffle</b> (like a small Feistel cipher or multiplicative permutation mod 62⁷) or add a random salt before Base62 encoding. Output looks completely random while staying <b>100% collision-free</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From interview sizing to collision-free Base62 short codes",
        subtitle: "How traffic, storage, cache math, and Base62 encoding lock in the architecture",
        chain: [
          "100M Links/mo (40 W/s)",
          "100:1 Reads (10K peak R/s)",
          "9 TB DB + 40 GB Redis",
          "Unique ID → Shuffle",
          "7-Char Base62 (3.5T)",
        ],
        items: [
          {
            badge: "QPS",
            label: "40 writes/s vs 10,000 peak reads/s",
            detail: "100:1 read-to-write ratio proves the architecture must optimize redirect speed above all else.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "9 TB (terabytes) across 3 replicas",
            detail: "6 billion links over 5 years × 500 B (bytes) = 3 TB raw; 3× replication requires sharding.",
            tone: "info",
          },
          {
            badge: "Cache",
            label: "40 GB (gigabytes) Redis hot set",
            detail: "Caching the hottest 20% (~70M links) in RAM (Random Access Memory) serves ~90% of clicks under 2 ms.",
            tone: "ok",
          },
          {
            badge: "Base62",
            label: "Shuffled unique ID → 7-char code",
            detail: "62^7 ≈ 3.5 trillion collision-free codes (~2,900 years); bit-shuffling hides sequential IDs.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to size traffic, storage, and cache, then watch Base62 turn ID 11157 into 2TX without collisions."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["users", "dns", "lb", "app", "cache", "ids", "analytics", "s1", "s2", "s3"],
      flows: [
        { from: "users", to: "dns", kind: "lookup", count: 1, speed: 0.45, label: "IP" },
        { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "GET /2TX" },
        { from: "lb", to: "app", kind: "request", count: 3, speed: 0.55 },
        { from: "app", to: "cache", kind: "lookup", count: 3, speed: 0.6, label: "90% hit" },
        { from: "app", to: "s2", kind: "request", count: 1, speed: 0.42, label: "10% miss" },
        { from: "ids", to: "app", kind: "health", count: 1, speed: 0.3, label: "1M IDs" },
        { from: "app", to: "analytics", kind: "health", count: 1, speed: 0.35, label: "event" },
      ],
      badges: {
        cache: { text: "90% hits · ~2 ms", tone: "good", icon: "key" },
      },
      explains: "s2",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full URL Shortener Architecture — End to End",
          html: true,
          view: {
            explains: "s2",
            show: ["users", "dns", "lb", "app", "cache", "ids", "analytics", "s1", "s2", "s3"],
            flows: [
              { from: "users", to: "dns", kind: "lookup", count: 1, speed: 0.45, label: "IP" },
              { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "GET /2TX" },
              { from: "lb", to: "app", kind: "request", count: 3, speed: 0.55 },
              { from: "app", to: "cache", kind: "lookup", count: 3, speed: 0.6, label: "90% hit" },
              { from: "app", to: "s2", kind: "request", count: 1, speed: 0.42, label: "10% miss" },
              { from: "ids", to: "app", kind: "health", count: 1, speed: 0.3, label: "1M IDs" },
              { from: "app", to: "analytics", kind: "health", count: 1, speed: 0.35, label: "event" },
            ],
            badges: {
              cache: { text: "90% hits · ~2 ms", tone: "good", icon: "key" },
            },
          },
          text:
            rpPill("Live Blueprint · 10K peak clicks/sec", "info") +
            rpFlow("User → DNS → LB → App", "Redis (90%) / Shards (10%) + IDs + Queue", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A bustling airport check-in hall: signs (<b>DNS</b>) point you to the right terminal, security gates (<b>Load Balancer</b>) spread the crowd across counters (<b>App Servers</b>), a fast rack (<b>Redis</b>) keeps popular coats up front, numbered roll dispensers (<b>ID Range Service</b>) issue unique tickets, three storage vaults (<b>Shards</b>) hold everything long-term, and a clipboard clerk (<b>Click Queue</b>) counts visitors in the background!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or problem</b> it brings.",
            ),
        },
        {
          id: "entry",
          label: "2 · DNS & LB",
          title: "DNS & Load Balancer — Front Door & Traffic Protection",
          html: true,
          view: {
            explains: "lb",
            show: ["users", "dns", "lb", "app"],
            flows: [
              { from: "users", to: "dns", kind: "lookup", count: 1, speed: 0.45, label: "sho.rt → IP" },
              { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "HTTPS" },
              { from: "lb", to: "app", kind: "request", count: 3, speed: 0.55, label: "balance" },
            ],
            captions: {
              dns: "name → IP",
              lb: "TLS + rate limit",
            },
          },
          text:
            rpPill("Entry Layer · Protect & Balance", "info") +
            rpFlow("DNS (sho.rt → IP)", "Load Balancer (TLS + Rate Limit) → App Pool", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A highway exit sign (<b>DNS</b>) leading into a multi-lane toll plaza (<b>Load Balancer</b>) that sends each car to the shortest open booth and turns away prank drivers honking nonstop.",
            ) +
            rpCard(
              "what",
              "Why we added DNS (Domain Name System) & Load Balancer",
              "• <b>DNS</b> turns <code>sho.rt</code> into our edge IP address (~0–20 <b>ms (milliseconds)</b> cached).<br/>• <b>Load Balancer</b> terminates <b>TLS (Transport Layer Security)</b> once, enforces per-IP rate limits against bots, and spreads <b>10,000 peak QPS (Queries Per Second)</b> evenly across healthy App Servers.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without a Load Balancer, one server handles everything and becomes a <b>SPOF (Single Point of Failure)</b> — one crash or bot burst takes down all short links. Drawback: adds one extra network hop (~1 ms) and requires redundant Load Balancer pairs.",
            ),
        },
        {
          id: "app",
          label: "3 · App",
          title: "Stateless App Servers — Create & Redirect Logic",
          html: true,
          view: {
            explains: "app",
            show: ["lb", "app"],
            flows: [{ from: "lb", to: "app", kind: "request", count: 3, speed: 0.55, label: "POST / GET" }],
            captions: {
              app: "stateless · autoscale",
            },
          },
          text:
            rpPill("Compute Layer · Horizontal Scaling", "ok") +
            rpFlow("POST /links · GET /2TX", "Any server can handle any request", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Interchangeable fast-food cashiers who all read the same menu board and store nothing personal in their pockets — if a rush arrives, the manager opens five more registers instantly!",
            ) +
            rpCard(
              "what",
              "Why stateless App Servers matter",
              "Keeping zero user sessions or link tables inside local server memory lets us scale from <b>4 servers at night to 20 servers at peak</b> automatically. One server handles <code>POST /links</code> (encode Base62 + write) and <code>GET /2TX</code> (cache/DB lookup + HTTP 301/302).",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Stateless servers rely on external systems (Redis, Shards, ID Range Coordinator) for every shared piece of state — so if a downstream store slows down, app worker threads can pile up unless you add tight timeouts and circuit breakers.",
            ),
        },
        {
          id: "redis",
          label: "4 · Redis",
          title: "Redis Cache — Why We Put RAM in Front of the Database",
          html: true,
          view: {
            explains: "cache",
            show: ["lb", "app", "cache", "s2"],
            flows: [
              { from: "lb", to: "app", kind: "request", count: 3, speed: 0.55 },
              { from: "app", to: "cache", kind: "lookup", count: 3, speed: 0.62, label: "90% hit · ~2 ms" },
              { from: "app", to: "s2", kind: "request", count: 1, speed: 0.38, label: "10% miss" },
            ],
            badges: {
              cache: { text: "40 GB · 90% hits", tone: "good", icon: "key" },
              s2: { text: "400/s instead of 4K/s", icon: "db" },
            },
          },
          text:
            rpPill("Speed Layer · 100:1 Read-Heavy Win", "ok") +
            rpFlow("40 GB (gigabytes) Redis RAM", "90% redirects in ~2 ms (DB reads cut 10×!)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A librarian placing the <b>20 most-borrowed books on a tray right beside the checkout desk</b> instead of jogging down three flights of stairs into the warehouse for every student!",
            ) +
            rpCard(
              "what",
              "Why we use Redis Cache",
              "Remember our sizing: <b>~20% of links drive ~80–90% of clicks</b>. Holding those ~70M hot links takes only <b>~40 GB (gigabytes) of RAM (Random Access Memory)</b>. Serving them from Redis cuts redirect latency from <b>~15 ms (DB disk) down to ~2 ms</b> and drops DB reads from <b>4,000/s to ~400/s</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / What goes wrong",
              "<b>Two real risks:</b> (1) <b>RAM costs more per GB than disk</b> and is volatile; (2) if Redis crashes or restarts cold (empty), all 10,000 clicks/sec slam the DB shards at once! Fix: replicated Redis Cluster, request coalescing, and pre-warming.",
            ),
        },
        {
          id: "ids",
          label: "5 · IDs",
          title: "ID Range Coordinator — Zero Collisions Without DB Locks",
          html: true,
          view: {
            explains: "ids",
            show: ["app", "ids", "s2"],
            flows: [
              { from: "ids", to: "app", kind: "health", count: 2, speed: 0.4, label: "block: 1M–2M" },
              { from: "app", to: "s2", kind: "request", count: 1, speed: 0.48, label: "save code → URL" },
            ],
            captions: {
              ids: "unique 1M-ID block",
            },
          },
          text:
            rpPill("Write Uniqueness · Zero Collisions", "warn") +
            rpFlow("Coordinator (etcd / ZooKeeper)", "Each App gets 1M IDs in local RAM", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Giving each ticket booth at a stadium its own <b>sealed roll of 1 million pre-numbered tickets</b> (Booth A: 1–1M, Booth B: 1M–2M). Booths never call each other to sell a ticket, yet two guests can <i>never</i> receive the same number!",
            ) +
            rpCard(
              "what",
              "Why we needed an ID Range Coordinator",
              "With 10 App Servers running in parallel, a single shared DB <code>AUTO_INCREMENT</code> counter becomes a write bottleneck and a single point of failure. Fetching a <b>1-million-ID range once every few hours</b> means servers encode Base62 straight from local memory with <b>zero locks and zero hash-collision retries</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "• If an App Server crashes, its leftover unused IDs are <b>skipped</b> (gaps are harmless with 3.5 trillion codes!).<br/>• Sequential numbers like <code>11157 → 2TX, 11158 → 2TY</code> are predictable, so we <b>bit-shuffle</b> each ID before Base62 encoding.",
            ),
        },
        {
          id: "shards",
          label: "6 · Shards",
          title: "Sharded Database — Splitting 9 TB Across Multiple Machines",
          html: true,
          view: {
            explains: "s2",
            show: ["app", "s1", "s2", "s3"],
            flows: [
              { from: "app", to: "s1", kind: "request", count: 1, speed: 0.45, label: "0–k" },
              { from: "app", to: "s2", kind: "request", count: 2, speed: 0.45, label: "l–Q" },
              { from: "app", to: "s3", kind: "request", count: 1, speed: 0.45, label: "R–Z" },
            ],
            captions: {
              s3: "3 TB each · 9 TB total",
            },
          },
          text:
            rpPill("Storage Layer · Sharded by Short Code", "info") +
            rpFlow("hash(shortCode) → Shard 1 / 2 / 3", "Each holds ~3 TB (9 TB total w/ 3 copies)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Splitting a massive <b>9-million-folder archive</b> into three separate rooms labeled <b>0–k, l–Q, and R–Z</b> (since Base62 characters run <code>0–9, a–z, A–Z</code>). Anyone looking up ticket <code>2TX</code> walks straight into the right room without searching the other two!",
            ) +
            rpCard(
              "what",
              "Why we sharded the Database",
              "Over 5 years at 100M links/month (<b>6 billion links × 500 bytes × 3 replicas ≈ 9 TB (terabytes)</b>), one single DB becomes expensive to back up, slow to recover, and tight on disk I/O. Sharding by short code keeps every point lookup (<code>SELECT long_url WHERE code = '2TX'</code>) on <b>exactly 1 shard</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Sharding makes <b>cross-shard queries</b> (like “list all links created by user #42”) slower and adds operational work when adding a 4th shard — which is why we use <b>consistent hashing with virtual nodes</b> to minimize data movement.",
            ),
        },
        {
          id: "analytics",
          label: "7 · Queue",
          title: "Async Click Queue — Fast Redirects + Accurate Analytics",
          html: true,
          view: {
            explains: "analytics",
            show: ["users", "app", "cache", "analytics"],
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.52, label: "GET /2TX" },
              { from: "app", to: "cache", kind: "lookup", count: 2, speed: 0.58, label: "302 fast" },
              { from: "app", to: "analytics", kind: "health", count: 2, speed: 0.36, label: "click event" },
            ],
            captions: {
              cache: "reply < 10 ms",
              analytics: "off critical path",
            },
          },
          text:
            rpPill("Async Layer · Never Slow the Click", "ok") +
            rpFlow("Redirect returns 302 first", "Click event pushed to Queue → Analytics DB", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A ticket taker clicking a handheld counter and tossing the stub into a <b>drop box</b> for someone else to tally tonight — the crowd keeps streaming smoothly through the gate without waiting!",
            ) +
            rpCard(
              "what",
              "Why analytics runs through an Async Queue",
              "If we chose <b>HTTP 302</b> to count clicks, writing a row to the analytics DB synchronously would add 10–30 ms to every redirect and crash clicks if analytics went down. Pushing a lightweight JSON event onto a queue (Kafka / SQS) keeps redirects under <b>10 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Click dashboards become <b>eventually consistent</b> (lagging a few seconds behind live traffic), and you must make consumers <b>idempotent</b> so retried queue messages never double-count the same click.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end URL Shortener system diagram",
        subtitle: "Every component from browser click to storage & analytics — why it exists and what trade-off it introduces",
        chain: [
          "Users (10K/s)",
          "DNS + Load Balancer",
          "Stateless App Pool",
          "Redis Cache (90%)",
          "ID Ranges + 3 Shards",
          "Async Click Queue",
        ],
        items: [
          {
            badge: "Entry",
            label: "DNS + Load Balancer (TLS & Rate Limiting)",
            detail: "Resolves sho.rt, terminates TLS once, blocks bot abuse, and balances 10K peak clicks/sec across healthy app nodes.",
            tone: "info",
          },
          {
            badge: "Compute",
            label: "Stateless App Servers",
            detail: "Handles POST /links and GET /2TX with zero local session state so auto-scaling adds/removes capacity instantly.",
            tone: "ok",
          },
          {
            badge: "Cache",
            label: "40 GB Redis Cache (90% Hot Hits)",
            detail: "Cuts redirect latency from ~15 ms DB reads down to ~2 ms RAM reads; requires replication to survive cache outages.",
            tone: "ok",
          },
          {
            badge: "IDs",
            label: "ID Range Coordinator (1M-ID Blocks)",
            detail: "Hands non-overlapping blocks to servers for collision-free Base62 codes with zero per-write database locks.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "3 Sharded Databases (~9 TB Total)",
            detail: "Splits 6B links × 500 bytes × 3 replicas by short code so every point lookup hits exactly one shard.",
            tone: "info",
          },
          {
            badge: "Analytics",
            label: "Async Click Queue (Off Critical Path)",
            detail: "Records click events asynchronously so HTTP 302 analytics never slow down user redirects.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Evolve from basic app + DB to cached, sharded, resilient scale",
      scene: {
        kind: "url-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Basic",
            html: true,
            text:
              rpPill("Stage 1 · Simplest working MVP", "warn") +
              rpFlow("User → App Server → Single DB", "Every click hits disk (~15 ms p99)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>small library with one librarian walking to the basement archive</b> for every single book request — simple on day one, backed up out the door when a crowd arrives!",
              ) +
              rpCard(
                "what",
                "Stage 1: App Servers + Single DB (Database)",
                "Start simple in the interview: stateless App Servers handle <code>POST /links</code> (create) and <code>GET /:code</code> (redirect) backed by one <b>DB (Database)</b> table mapping <code>short_code → long_url</code>.",
              ) +
              rpCard(
                "bad",
                "Where Stage 1 breaks",
                "Every single redirect hits disk at ~5–15 <b>ms (milliseconds)</b>. At 4,000–10,000 <b>QPS (Queries Per Second)</b>, disk <b>I/O (Input/Output)</b> saturates and latency blows past our <b>10 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>.",
              ),
          },
          {
            label: "2 · Redis (90%)",
            html: true,
            text:
              rpPill("Stage 2 · Cache-aside in RAM", "ok") +
              rpFlow("90% Redis hit (~2 ms) · 10% DB miss (~12 ms)", "Avg ~3 ms · DB load cut 10×", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>bestsellers shelf right by the library front door</b> — 9 out of 10 visitors grab their book in 2 seconds without ever troubling the archive basement!",
              ) +
              rpCard(
                "what",
                "How Redis cache-aside slashes redirect latency",
                "On <code>GET /2TX</code>, the app server checks <b>Redis</b> in <b>RAM (Random Access Memory)</b> first. On a <b>cache hit (~90%)</b>, it returns the long <b>URL (Uniform Resource Locator)</b> in ~2 <b>ms (milliseconds)</b>. On a <b>cache miss (~10%)</b>, it queries the <b>DB (Database)</b> (~12 <b>ms (milliseconds)</b>), writes the result into Redis with a <b>TTL (Time To Live)</b>, and redirects the user.",
              ) +
              rpCard(
                "good",
                "Immediate win",
                "Database reads drop 10× from 4,000/s to ~400/s, and average redirect latency stays comfortably under <b>10 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "3 · ID Ranges",
            html: true,
            text:
              rpPill("Stage 3 · Lock-free distributed IDs", "info") +
              rpFlow("ID Range Service → 1M ID block per server", "Zero shared DB counter lock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving each <b>box-office cashier their own pre-printed roll of 1,000 numbered movie tickets</b> (Cashier A: 1–1,000; Cashier B: 1,001–2,000) so they never have to shout across the room before selling a seat!",
              ) +
              rpCard(
                "what",
                "How the ID Range Service removes the write bottleneck",
                "Multiple app servers cannot share one <b>DB (Database)</b> auto-increment counter without locking. Instead, a lightweight coordinator (backed by ZooKeeper or etcd) leases each app server a <b>block of 1 million IDs</b>. Each server hands out IDs locally from <b>RAM (Random Access Memory)</b> at nanoseconds per write and only asks for the next block when its current roll runs low.",
              ) +
              rpCard(
                "why",
                "What if an app server crashes mid-block?",
                "Its leftover unused IDs are simply skipped. With 3.5 trillion codes available, <b>gaps in IDs are completely fine</b> — duplicates are what we never allow.",
              ),
          },
          {
            label: "4 · 3 Shards",
            html: true,
            text:
              rpPill("Stage 4 · Horizontal DB sharding", "ok") +
              rpFlow("9 TB across Shard 1 (0–k) · Shard 2 (l–Q) · Shard 3 (R–Z)", "1/3 storage & 1/3 misses each", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Splitting a giant <b>phonebook into three volumes (A–I, J–R, S–Z)</b> on three separate desks — three clerks look up names in parallel and each desk holds only a third of the weight!",
              ) +
              rpCard(
                "what",
                "Sharding by short code (key-value lookup)",
                "Because every redirect looks up a single <code>short_code</code> with zero cross-row joins, short links shard cleanly! Partition by code prefix or consistent hash across <b>3 DB (Database) shards</b> (each with read replicas). Each shard stores ~3 <b>TB (terabytes)</b> instead of 9 <b>TB (terabytes)</b> and serves only one-third of cache misses.",
              ) +
              rpCard(
                "good",
                "Why a key-value or NoSQL (Not Only SQL) store fits well too",
                "Whether you use sharded PostgreSQL or a managed key-value store like DynamoDB/Cassandra, sharding by <code>short_code</code> guarantees every lookup touches <b>exactly one shard</b>.",
              ),
          },
          {
            label: "5 · Cache Down",
            html: true,
            text:
              rpPill("Failure mode · Cache outage", "bad") +
              rpFlow("Redis down → all 10K R/s hit DB", "Latency spikes to ~45 ms+ (> 10 ms SLA)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>front-desk coat rack collapsing during a concert intermission</b> — suddenly every single guest storms the tiny basement storage room at once and the line freezes!",
              ) +
              rpCard(
                "what",
                "What happens if Redis disappears",
                "With 0% cache hits, all <b>10,000 QPS (Queries Per Second)</b> slam the <b>DB (Database)</b> shards directly. Latency jumps from ~3 <b>ms (milliseconds)</b> to <b>~45 ms+</b>, connection pools fill up, and slow queries can snowball into a total outage.",
              ) +
              rpCard(
                "good",
                "How to defend the database",
                "1) Run Redis as a <b>replicated cluster</b> across availability zones so one dead node fails over in seconds.<br/>2) Add <b>DB (Database) read replicas</b> for extra headroom.<br/>3) <b>Shed excess load</b> fast with <b>HTTP (Hypertext Transfer Protocol)</b> <code>503 Service Unavailable</code> instead of letting every thread time out.",
              ),
          },
          {
            label: "6 · Cold Cache",
            html: true,
            text:
              rpPill("Failure mode · Empty cache after restart", "warn") +
              rpFlow("Restart → ~40% hit / 60% miss (~20 ms)", "Warm top hot links + single-flight", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>brand-new coffee shop shift with zero cups brewed</b> — the first 50 morning commuters all wait while fresh pots brew until the counter catches up!",
              ) +
              rpCard(
                "what",
                "Why a fresh Redis restart still hurts",
                "Even after Redis comes back online, its <b>RAM (Random Access Memory)</b> starts empty. Hit rate drops from 90% to ~40%, pushing 60% of clicks to the <b>DB (Database)</b> (~20 <b>ms (milliseconds)</b>). Worse, if 500 users click one viral link at the exact same millisecond, all 500 miss and stampede the database.",
              ) +
              rpCard(
                "good",
                "Two clean production fixes",
                "• <b>Cache warming:</b> preload the top hot links from a snapshot or replica before routing full traffic.<br/>• <b>Single-flight coalescing:</b> let only 1 request per missing code query the <b>DB (Database)</b> while concurrent clicks on the same code share that single lookup.",
              ),
          },
          {
            label: "7 · Rate Limit",
            html: true,
            text:
              rpPill("Abuse & bot defense", "info") +
              rpFlow("Bot flood on POST /links or GET /*", "API Gateway token bucket → HTTP 429", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bouncer with a clicker at a club door</b> — regular guests walk straight in, while one spammer trying to rush the door 500 times a second gets politely turned away!",
              ) +
              rpCard(
                "what",
                "Why a public URL shortener needs rate limiting",
                "Without limits, a single bot script can spam <code>POST /links</code> to bloat your <b>DB (Database)</b> with junk links, or scrape random <code>GET /:code</code> paths (causing 100% cache misses — a cache penetration attack).",
              ) +
              rpCard(
                "good",
                "How to enforce it cleanly",
                "Place a Redis-backed <b>token-bucket rate limiter</b> at the <b>API (Application Programming Interface)</b> Gateway per client <b>IP (Internet Protocol)</b> or API key, returning <b>HTTP (Hypertext Transfer Protocol)</b> <code>429 Too Many Requests</code> on abuse — plus cache negative <code>404</code> hits with a short <b>TTL (Time To Live)</b> (e.g., 60 s) so random garbage codes never hammer the DB.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end URL shortener architecture at 10K peak QPS",
        subtitle: "How rate limiting, Redis caching, ID ranges, and 3 DB shards work together",
        chain: [
          "User Click / Create",
          "API Gateway (Rate Limit)",
          "App Servers (+ ID Ranges)",
          "Redis Cache (90% Hit)",
          "3 DB Shards (10% Miss)",
        ],
        items: [
          {
            badge: "Edge",
            label: "API Gateway + Rate Limiting",
            detail: "Stops link-creation spam and random code scraping with per-IP token buckets (HTTP 429).",
            tone: "info",
          },
          {
            badge: "IDs",
            label: "ID Range Service (1M-ID blocks)",
            detail: "App servers hand out unique IDs from RAM (Random Access Memory) with zero database lock contention.",
            tone: "ok",
          },
          {
            badge: "Cache",
            label: "Replicated Redis Cluster (40 GB)",
            detail: "Absorbs ~90% of redirects at ~2 ms; warmed on restart and guarded with single-flight coalescing.",
            tone: "ok",
          },
          {
            badge: "Data",
            label: "3 DB Shards + Read Replicas",
            detail: "Splits 9 TB (terabytes) by short code with fast 503 load shedding if cache fails.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to evolve from a basic app + DB to Redis caching, ID ranges, 3 shards, failure drills, and rate limiting."],
      learned: 3,
    }),

    base({
      short: "301 vs 302 & Scale",
      tag: "TECHNIQUE",
      title: "Four critical design decisions interviewers always probe",
      scene: {
        kind: "url-decisions",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "301 vs 302 & Scale",
        moments: [
          {
            label: "1/4 · 301 Permanent",
            html: true,
            text:
              rpPill("HTTP 301 Moved Permanently", "info") +
              rpFlow("First click → Server · Repeat clicks → Browser cache", "Lowest server load · No repeat analytics", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Telling a friend <b>“I moved permanently — update my address in your contacts”</b>: next time they mail you, they send it straight to the new house without ever calling your old number again!",
              ) +
              rpCard(
                "what",
                "How HTTP (Hypertext Transfer Protocol) 301 works",
                "<code>301 Moved Permanently</code> tells the user's browser and intermediate proxies to <b>cache the redirect locally</b>. After the first click, repeat visits jump directly to the destination <b>URL (Uniform Resource Locator)</b> without hitting your servers at all.",
              ) +
              rpCard(
                "bad",
                "The catch with 301",
                "Because repeat clicks bypass your servers, you <b>cannot count repeat clicks</b> for analytics, and if the link owner wants to edit the destination later, browsers will stubbornly keep sending users to the old page.",
              ),
          },
          {
            label: "2/4 · 302 Temporary",
            html: true,
            text:
              rpPill("HTTP 302 Found (Temporary)", "ok") +
              rpFlow("Every click → Your server → Redirect", "Full click analytics · Editable target", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>receptionist pointing visitors to today's meeting room</b>: every visitor checks in at the desk first, so the receptionist can count attendance and move the room anytime!",
              ) +
              rpCard(
                "what",
                "How HTTP (Hypertext Transfer Protocol) 302 works",
                "<code>302 Found</code> (or <code>307 Temporary Redirect</code>) tells the browser <b>not to cache the destination permanently</b> — it must ask your server on every click. That gives you accurate click counts, geo/device analytics, A/B routing, and instant target updates.",
              ) +
              rpCard(
                "good",
                "Why 302 is the default for most products",
                "Yes, 302 sends more requests to your servers — but our <b>Redis cache</b> already absorbs 90% of them in ~2 <b>ms (milliseconds)</b>, and click metrics can be logged <b>asynchronously</b> to a message queue so analytics never slow down redirects.",
              ),
          },
          {
            label: "3/4 · Hash vs Base62",
            html: true,
            text:
              rpPill("Short-code strategy comparison", "ok") +
              rpFlow("Truncated MD5/SHA → Collisions & retries", "ID Range + Shuffled Base62 → Zero collisions", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Assigning locker numbers by <b>cutting everyone's last name to 3 letters</b> (collisions everywhere!) versus handing out <b>pre-numbered locker keys</b> from a shuffled box (zero collisions ever)!",
              ) +
              rpCard(
                "what",
                "Why unique ID + Base62 beats hashing the URL",
                "• <b>Hash + truncate (e.g., first 7 chars of MD5 (Message-Digest Algorithm 5) / SHA-256 (Secure Hash Algorithm 256-bit)):</b> two different long <b>URLs (Uniform Resource Locators)</b> can produce the same 7-character prefix. Every write must query the <b>DB (Database)</b> to check for a collision and append a salt + retry if taken.<br/>• <b>ID Range + Shuffled Base62:</b> guaranteed unique in <b>RAM (Random Access Memory)</b> in O(1) with zero read-before-write collision checks.",
              ) +
              rpCard(
                "why",
                "When hashing is still mentioned",
                "If an interviewer asks “what if two users shorten the exact same URL?”, explain that deduplicating requires a secondary index on <code>hash(long_url)</code> — usually skipped at high scale unless storage savings outweigh extra write lookups.",
              ),
          },
          {
            label: "4/4 · Expiry / TTL",
            html: true,
            text:
              rpPill("5-year lifecycle & cleanup", "info") +
              rpFlow("Lazy expiry on read + Async batch purge", "Stale links blocked · Disk & RAM reclaimed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>grocery store checking milk expiration dates</b> in two ways: the cashier refuses expired milk at checkout (lazy check), and a night crew clears old cartons off the shelves (background cleanup)!",
              ) +
              rpCard(
                "what",
                "How to expire links cleanly with TTL (Time To Live)",
                "Every row stores an <code>expires_at</code> timestamp (default: 5 years), and every Redis entry gets a matching <b>TTL (Time To Live)</b>.<br/>• <b>Lazy expiration (on read):</b> if a user clicks an expired code, return <b>HTTP (Hypertext Transfer Protocol)</b> <code>410 Gone</code> (or <code>404 Not Found</code>) and delete the row.<br/>• <b>Active background cleanup:</b> an offline cron/TTL sweeper quietly deletes expired rows that nobody ever clicks again so <b>DB (Database)</b> disk and <b>RAM (Random Access Memory)</b> stay lean.",
              ) +
              rpCard(
                "good",
                "Why combining both works best",
                "Users never get sent to an expired link (instant accuracy via lazy check), and deletion storms never slow down peak traffic (smooth background purge).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key trade-offs: 301 vs 302, code generation, and TTL expiry",
        subtitle: "Four high-leverage decisions that separate a junior answer from a senior design",
        chain: [
          "301 (Browser Cache)",
          "302 (Full Analytics)",
          "Shuffled Base62 (0 Collisions)",
          "Lazy + Batch TTL Expiry",
        ],
        items: [
          {
            badge: "301",
            label: "HTTP 301 Moved Permanently",
            detail: "Browser caches the target URL — lowest server load, best for static links with no repeat analytics.",
            tone: "info",
          },
          {
            badge: "302",
            label: "HTTP 302 Found (Temporary)",
            detail: "Every click hits your server — unlocks click analytics, A/B tests, and instant destination edits.",
            tone: "ok",
          },
          {
            badge: "Codes",
            label: "ID Range + Shuffled Base62 over Hashing",
            detail: "Avoids DB collision-check retry loops while preventing sequential IDOR scraping.",
            tone: "ok",
          },
          {
            badge: "TTL",
            label: "Lazy check + Background Sweeper",
            detail: "Returns 410 Gone immediately on expired clicks and reclaims unused 5-year storage asynchronously.",
            tone: "warn",
          },
        ],
      },
      text: ["Compare HTTP 301 vs 302, Hash vs Base62, and Lazy + Batch TTL expiration one decision at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right URL shortener setup for 4 real-world workloads",
      scene: {
        kind: "url-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Marketing Analytics",
            html: true,
            text:
              rpPill("Best fit: HTTP 302 + Redis + Async Events", "ok") +
              rpFlow("GET /promo → 302 + push click event to queue", "Fast < 10 ms redirect + exact metrics", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium turnstile that clicks automatically as you walk through</b> — it counts every fan accurately without making anyone stop to fill out a clipboard form!",
              ) +
              rpCard(
                "what",
                "Why Marketing Campaigns need HTTP 302 + async logging",
                "Marketers need exact click counts, campaign attribution, and the ability to fix a typo in the landing page <b>URL (Uniform Resource Locator)</b> after emailing 1 million customers. Use <b>HTTP (Hypertext Transfer Protocol)</b> <b>302</b> so every click visits your server, serve the redirect from <b>Redis</b> in ~2 <b>ms (milliseconds)</b>, and fire the click event asynchronously to Kafka/a queue so analytics writes never block the user.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never write click-counter increments synchronously to the primary <b>DB (Database)</b> on every redirect — that turns a read-heavy cache hit into a write storm!",
              ),
          },
          {
            label: "Pure Cheap Redirect",
            html: true,
            text:
              rpPill("Best fit: HTTP 301 + CDN / Edge Cache", "info") +
              rpFlow("First click → 301 Permanent", "Repeat clicks served by browser/CDN (0 origin load)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>printed highway detour sign bolted permanently in concrete</b> — once drivers learn the new exit, they take it directly without asking a traffic officer every morning!",
              ) +
              rpCard(
                "what",
                "Why static immutable links love HTTP 301 + CDN",
                "For QR codes printed on hardware manuals or immutable documentation links where destinations never change and repeat analytics do not matter, return <b>HTTP (Hypertext Transfer Protocol)</b> <b>301 Moved Permanently</b> and cache at the <b>CDN (Content Delivery Network)</b> edge. Repeat clicks cost your origin servers zero compute.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Switch new links to <b>302</b> if the product team later asks for click dashboards or link editing — you cannot easily revoke a cached 301 already stored in users' browsers.",
              ),
          },
          {
            label: "Private / Expiring",
            html: true,
            text:
              rpPill("Best fit: Unguessable Code + 302 + Strict TTL", "warn") +
              rpFlow("Shuffled/crypto code + 24h TTL", "No IDOR scraping · Instant 410 Gone on expiry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel keycard that stops working at 11:00 AM checkout</b> and has a random encrypted code instead of “Room 101, 102, 103” — nobody can guess your neighbor's key!",
              ) +
              rpCard(
                "what",
                "Securing temporary or private share links",
                "When sharing private invoices, beta builds, or 24-hour invite links, never use sequential codes (which invite <b>IDOR (Insecure Direct Object Reference)</b> enumeration) and never use <b>301</b> (which browsers cache past expiration). Combine a <b>shuffled or cryptographically random code</b>, <b>HTTP (Hypertext Transfer Protocol)</b> <b>302</b> with <code>Cache-Control: no-store</code>, and a strict <b>TTL (Time To Live)</b> checked lazily on every read.",
              ) +
              rpCard(
                "good",
                "Extra safety layer",
                "Pair with per-<b>IP (Internet Protocol)</b> rate limiting so bots cannot brute-force short codes.",
              ),
          },
          {
            label: "Custom Vanity Alias",
            html: true,
            text:
              rpPill("Best fit: UNIQUE Index + Validation", "info") +
              rpFlow("POST /links { alias: 'summer-sale' }", "UNIQUE constraint → 201 OK or 409 Conflict", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Ordering a <b>personalized vanity license plate</b> at the DMV: instead of grabbing the next number off the stack, the clerk checks the master registry to ensure nobody else owns <code>FASTCAR</code>!",
              ) +
              rpCard(
                "what",
                "Supporting branded aliases like tiny.url/summer-sale",
                "Custom aliases bypass the Base62 ID generator. Validate allowed characters and max length (e.g., 4–32 chars), reserve system paths (<code>/api</code>, <code>/admin</code>), and insert directly with a <b>DB (Database)</b> <code>UNIQUE</code> constraint on <code>short_code</code>. If another user already claimed it, return <b>HTTP (Hypertext Transfer Protocol)</b> <code>409 Conflict</code> immediately.",
              ) +
              rpCard(
                "why",
                "Why both live in the same lookup path",
                "Keeping vanity aliases and Base62 codes in the same <code>short_code → long_url</code> schema lets redirects hit the exact same <b>Redis</b> cache and shard routing with zero extra hops.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how HTTP 301/302, Redis, TTL, and code generation adapt to business needs."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "url-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("40 W/s · 10K peak R/s · 9 TB DB · 40 GB Redis", "ID Ranges + Shuffled Base62 + Shards + 302", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing a whole city map in four landmarks</b>: tiny writes via ticket rolls (ID ranges), hot reads from the front desk (Redis), big archives split into 3 rooms (shards), and clear traffic signs (301 vs 302)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>URL (Uniform Resource Locator)</b> shortener is 100:1 read-heavy: about 40 writes/s versus 4,000 average and 10,000 peak redirects/s, with ~9 <b>TB (terabytes)</b> of storage over 5 years. On writes, each app server grabs a 1M-ID block from an ID Range Service, shuffles the ID to prevent <b>IDOR (Insecure Direct Object Reference)</b> guessing, and encodes it into a 7-character <b>Base62</b> code (~3.5 trillion collision-free codes). On reads, a 40 <b>GB (gigabytes)</b> <b>Redis</b> cache in <b>RAM (Random Access Memory)</b> serves ~90% of redirects in ~2 <b>ms (milliseconds)</b>, while 3 code-sharded <b>DB (Database)</b> clusters handle the 10% misses. We return <b>HTTP (Hypertext Transfer Protocol)</b> 302 for analytics/editable links or 301 for cheapest static redirects.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Every single component ties directly back to a back-of-the-envelope number in 30 clear seconds.",
              ),
          },
          {
            label: "Q1 · No Collision",
            html: true,
            text:
              rpPill("Follow-up 1 · Distributed IDs", "ok") +
              rpFlow("ID Range Service (1M blocks) + Shuffle + Base62", "Zero collisions · Zero global lock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Each cashier getting their own sealed roll of 1 million pre-numbered raffle tickets</b> — no two cashiers can ever hand out the same number, even without talking to each other!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Instead of hashing the <b>URL (Uniform Resource Locator)</b> and retrying on collisions — or bottlenecking on one database auto-increment lock — I use an <b>ID Range Service</b> (backed by ZooKeeper or etcd) that leases each app server a disjoint block of 1 million IDs. Servers allocate IDs in <b>RAM (Random Access Memory)</b>, apply a reversible bit-shuffle so codes are not sequential, and encode them in <b>Base62</b>. If a server crashes, its unused IDs are simply skipped; gaps are fine, duplicates are impossible.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Proposing <code>MD5(url).slice(0, 7)</code> without mentioning birthday-paradox collisions or the expensive database check-and-retry loop.",
              ),
          },
          {
            label: "Q2 · Scale 10K/s",
            html: true,
            text:
              rpPill("Follow-up 2 · Sub-10 ms p99 reads", "info") +
              rpFlow("40 GB Redis (90% hit, ~2 ms)", "3 DB Shards + Replicas (10% miss)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping the <b>20% bestselling books right on the front counter</b> while splitting the remaining archive across 3 librarians in the back — almost nobody waits in line!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To keep 10,000 peak redirects/s under our <b>10 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>, I exploit the 80/20 rule: caching the hottest ~70M links takes only ~40 <b>GB (gigabytes)</b> of <b>Redis</b> <b>RAM (Random Access Memory)</b> and absorbs ~90% of traffic at ~2 <b>ms (milliseconds)</b>. For the remaining ~10% misses and 9 <b>TB (terabytes)</b> of total data, I shard the <b>DB (Database)</b> by short code across 3 shards with read replicas so every miss hits one shard directly.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you connect the 40 GB cache sizing and 3-shard partitioning directly to the 10 ms latency budget.",
              ),
          },
          {
            label: "Q3 · 301 vs 302",
            html: true,
            text:
              rpPill("Follow-up 3 · HTTP redirect semantics", "warn") +
              rpFlow("301 = Browser caches (cheap)", "302 = Server sees every click (analytics)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Forwarding mail permanently vs checking in at a reception desk</b>: permanent forwarding saves the receptionist work, but the desk can no longer count how many visitors arrived!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>HTTP (Hypertext Transfer Protocol)</b> <b>301 Moved Permanently</b> tells browsers to cache the redirect, which slashes repeat server load — great for static, cheapest-possible redirects, but you lose repeat click analytics and cannot easily change the target later. <b>HTTP 302 Found</b> forces every click back through our servers, which unlocks accurate analytics, A/B testing, and editable links. Because Redis handles reads in ~2 <b>ms (milliseconds)</b> and we log clicks asynchronously to a queue, <b>302</b> is the right default for most products.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning asynchronous click logging proves you will not bottleneck the fast redirect path with synchronous analytics writes.",
              ),
          },
          {
            label: "Q4 · Cache Dies",
            html: true,
            text:
              rpPill("Follow-up 4 · Resilience & failover", "bad") +
              rpFlow("Redis down / cold → DB spike (~45 ms)", "Replicated Redis + Warmup + Single-Flight + 503", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>backup generator plus a velvet rope at the door</b> — if the main power trips, the backup kicks in fast, and if the room still fills up, the bouncer pauses entry so the building never collapses!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If Redis dies, all 10K <b>QPS (Queries Per Second)</b> hit the <b>DB (Database)</b> and latency spikes past 45 <b>ms (milliseconds)</b>. I defend in four layers: first, run Redis as a multi-zone replicated cluster for fast failover; second, pre-warm hot keys after a cold restart; third, use single-flight request coalescing so 500 simultaneous clicks on one viral link send only 1 query to the DB; and fourth, add DB read replicas plus fast <b>HTTP (Hypertext Transfer Protocol)</b> <code>503</code> load shedding so the database never melts down.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “the database will just handle it until Redis restarts” — at 10× normal read load, an unprotected database crashes too.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second TinyURL pitch and all 4 interview follow-up questions on collisions, 10K/s scale, 301 vs 302, and cache outages."],
      learned: 5,
    }),
  ],
};

/* ---------- Preserved legacy demo export for engines/src/board.tsx & engines/src/prepsim.tsx ---------- */

const DEMO_START: LessonStep["metrics"] = { p99: ["?", "warn"], hit: ["—"], db: ["?", "warn"], codes: ["?", "warn"] };
const DEMO_BASIC: LessonStep["metrics"] = { p99: ["~15 ms", "warn"], hit: ["none", "bad"], db: ["4K/s", "bad"], codes: ["?", "warn"] };
const DEMO_CACHED: LessonStep["metrics"] = {
  p99: ["~5 ms", "good"],
  hit: ["90%", "good"],
  db: ["400/s", "good"],
  codes: ["3.5T", "good"],
};

/** Preserved verbatim legacy demo for engines/src/board.tsx (brief) and engines/src/prepsim.tsx (trace + live). */
export const URL_SHORTENER_DEMO: Lesson = {
  slug: "url-shortener-demo",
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
    "Make short codes that never collide (base62)",
    "Keep redirects under 10 ms with a cache",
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
      metrics: DEMO_START,
      note: {
        type: "insight",
        title: "Why ask first",
        text: "These five answers decide the whole design: read-heavy means a cache, 9 TB means shards, 10 ms means memory.",
      },
      learned: 1,
    }),
    base({
      short: "Short code",
      tag: "TECHNIQUE",
      title: "Making a short code that never collides",
      text: [
        "Take a unique number for each link and write it in <b>base62</b> (0–9, a–z, A–Z). Watch the code being built.",
        "Use Back and Next to go back and forth, or change the speed at the top.",
      ],
      sim: BASE62_SIM,
      metrics: { ...DEMO_BASIC, codes: ["3.5T", "good"] },
      note: {
        type: "tip",
        title: "Why not hash the URL?",
        text: "A hash cut to 7 characters can collide, so you must check and retry. A unique ID can't collide.",
      },
      learned: 2,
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
      metrics: DEMO_CACHED,
      changed: ["+ Redis cache: code → URL for hot links", "~ Database reads: 4K/s → ~400/s"],
      learned: 3,
    }),
  ],
};
