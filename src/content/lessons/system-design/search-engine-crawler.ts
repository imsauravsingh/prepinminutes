import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Search Engine & Web Crawler, SYS012 — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Type Query, Ranked Results, Open Best Page (no jargon!)
 *   2 Core Design         · Web Crawler (Discover) vs Inverted Index (Find Fast)
 *   3 Scope & Sizing      · Scope, 1B Pages / Mo, 400 Pages/s, 150 TB Storage, Inverted Index, 100K Query QPS
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Seed & Frontier, Politeness & DNS, Fetch & Parse, Dedup & Traps, Sharded Index, Query & Rank
 *   6 Trade-offs & Scale  · BFS vs DFS, Politeness, Doc vs Term Shard, Freshness
 *   7 Scenarios           · Breaking News, Docs & Code Search, E-Commerce Catalog, Global Web Index
 *   8 Interview           · Full flow, Q1 · Avoid Loops, Q2 · Don't Crash Sites, Q3 · Scale Index, Q4 · Ranking Quality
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

export const searchEngineCrawlerLesson: Lesson = {
  slug: "search-engine-crawler",
  title: "Design a Search Engine & Web Crawler",
  subtitle:
    "Design a web-scale search engine and crawler like Google: politely crawl 1 billion pages/month at ~400 pages/s, deduplicate content, build a sharded inverted index across terabytes to petabytes, and rank 100K QPS (Queries Per Second) under 200 ms (milliseconds).",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "web", label: "Public\nWeb", sub: "1B+ pages", shape: "hex", color: "cdn", icon: "globe", u: 0, v: 4, size: 0.94 },
    { id: "dns", label: "DNS\nCache", sub: "domain → IP", shape: "hex", color: "dns", icon: "globe", u: 5.5, v: -3, size: 0.88 },
    { id: "frontier", label: "URL\nFrontier", sub: "priority + polite", shape: "hex", color: "lb", icon: "layers", u: 5.5, v: 11, size: 0.94 },
    { id: "fetcher", label: "HTML\nFetcher", sub: "worker pool", shape: "hex", color: "server", icon: "server", u: 5.5, v: 4, size: 0.96 },
    { id: "parser", label: "Parser &\nExtractor", sub: "text + links", shape: "hex", color: "client", icon: "cpu", u: 11, v: 4, size: 0.92 },
    { id: "dedup", label: "Dedup\nFilter", sub: "SimHash + Bloom", shape: "hex", color: "cache", icon: "key", u: 11, v: 11, size: 0.9 },
    { id: "index", label: "Inverted\nIndex", sub: "word → doc IDs", shape: "cyl", color: "db", icon: "db", u: 16.5, v: 4, size: 0.84 },
    { id: "ranker", label: "Ranker", sub: "BM25 + PageRank", shape: "hex", color: "dns", icon: "gauge", u: 16.5, v: -3, size: 0.88 },
    { id: "query", label: "Query\nService", sub: "< 200 ms p99", shape: "crowd", color: "crowd", u: 11, v: -3, size: 0.92 },
  ],
  links: [
    { a: "frontier", b: "fetcher" },
    { a: "fetcher", b: "dns" },
    { a: "fetcher", b: "web" },
    { a: "fetcher", b: "parser" },
    { a: "parser", b: "dedup" },
    { a: "dedup", b: "frontier", dash: true },
    { a: "parser", b: "index" },
    { a: "dedup", b: "index", dash: true, via: [[16.5, 11]] },
    { a: "index", b: "ranker" },
    { a: "query", b: "ranker" },
  ],
  metricsSpec: [],
  learn: [
    "Split search into two independent pipelines: an offline Web Crawler that discovers pages and an online Query Service that answers searches under 200 ms (milliseconds) p99 (99th percentile)",
    "Design a polite, crash-safe URL (Uniform Resource Locator) Frontier using per-host queues, robots.txt rules, and a local DNS (Domain Name System) cache",
    "Prevent infinite crawler traps and duplicate pages with Bloom filters, URL normalization, and SimHash near-duplicate fingerprints",
    "Scale an Inverted Index across document-sharded clusters and combine BM25 text relevance with PageRank link authority",
    "Answer senior interview follow-ups on crawler loops, site politeness, index sharding, and freshness/ranking quality",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a search engine does for everyday users",
      scene: {
        kind: "se-intro",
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
              rpFlow("Billions of scattered websites", "Impossible to find one answer by hand", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking into a <b>giant library with a billion books piled on the floor</b> with no shelves, no signs, and no catalog — you know the answer is in there somewhere, but you could spend a lifetime looking!",
              ) +
              rpCard(
                "what",
                "Why people need a Search Engine",
                "The internet holds billions of pages — recipes, tutorials, news, and product manuals — scattered across millions of separate websites. Without a search engine, you would have to memorize the exact web address of every page you ever wanted to read. Press <b>Next</b> to see how search fixes this!",
              ),
          },
          {
            label: "2 · Type Query",
            html: true,
            text:
              rpPill("User action · Plain words", "info") +
              rpFlow("Type “best pasta recipe”", "Instant lookup across pre-read pages", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking a <b>super-organized librarian</b> who already read every book last night and wrote down which pages mention “pasta” in a tidy back-of-book index!",
              ) +
              rpCard(
                "what",
                "What happens when you type a search",
                "You type a few everyday words into the search box — no exact web address required. Notice the trick: the search engine does <b>not</b> rush out to visit millions of websites while you wait. It already read and organized them ahead of time!",
              ),
          },
          {
            label: "3 · Ranked Results",
            html: true,
            text:
              rpPill("Issue resolved · Best answers first", "ok") +
              rpFlow("Millions of matching pages", "Top 10 most helpful links in < 0.2 s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Getting a <b>curated Top-10 shortlist</b> where the most trusted, freshest, and clearest guides sit right at the top instead of buried on page 400!",
              ) +
              rpCard(
                "what",
                "Why ordering matters as much as finding",
                "A million pages might contain the words “pasta” and “recipe”, including spam and broken blogs. In a fraction of a second, the search engine scores every match and shows the <b>cleanest, most trustworthy results first</b> with helpful titles and preview snippets.",
              ),
          },
          {
            label: "4 · Open Best Page",
            html: true,
            text:
              rpPill("End payoff · One click to the answer", "warn") +
              rpFlow("Tap top result", "Jump straight to the exact page", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a book directly to the <b>exact bookmarked page</b> you needed — zero wandering through aisles!",
              ) +
              rpCard(
                "what",
                "From question to answer in seconds",
                "You tap the top result and land directly on the real website. Everyday tools like <b>Google</b>, <b>Bing</b>, <b>DuckDuckGo</b>, and even site search inside <b>Wikipedia</b> or <b>Amazon</b> all run on this exact two-part idea: discover pages ahead of time, then rank matches in milliseconds.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see what a search engine does for everyday users before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two separate engines power search: Web Crawler vs Inverted Index",
      scene: {
        kind: "se-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Web Crawler (Discover)",
            html: true,
            text:
              rpPill("Offline background pipeline · Write-heavy", "info") +
              rpFlow("Seed URLs → Fetch HTML → Extract Links", "Continuously maps billions of pages", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A fleet of <b>polite night-shift librarians</b> who visit every bookstore in the world, read new books, jot down references to other books, and bring summaries back to the catalog!",
              ) +
              rpCard(
                "what",
                "What the Web Crawler does behind the scenes",
                "Starting from a list of seed <b>URLs (Uniform Resource Locators)</b>, crawler workers fetch each page's <b>HTML (HyperText Markup Language)</b> over <b>HTTP (Hypertext Transfer Protocol)</b>, parse the <b>DOM (Document Object Model)</b> to extract clean text and outgoing hyperlinks, skip duplicates, and queue newly discovered links to visit next.",
              ) +
              rpCard(
                "good",
                "Why crawling runs completely offline",
                "Downloading billions of pages takes days or weeks and depends on slow external websites. Running the crawler asynchronously in the background means slow sites <b>never</b> slow down a live user's search.",
              ),
          },
          {
            label: "2 · Inverted Index (Find Fast)",
            html: true,
            text:
              rpPill("Online serving pipeline · Ultra-fast reads", "warn") +
              rpFlow("Query “pasta recipe” → Word → Doc IDs", "Ranked Top 10 results in < 200 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>alphabetical index at the back of a textbook</b>: instead of flipping through all 800 pages to find “recursion”, you look up “recursion” once and immediately see <code>pages 42, 118, 305</code>!",
              ) +
              rpCard(
                "what",
                "What the Inverted Index & Query Service do",
                "Scanning 1 billion stored pages linearly on every search would take hours. Instead, we flip (“invert”) the map: every word points to a sorted list of document IDs (a <b>posting list</b>) where that word appears. When a user searches, we intersect posting lists in <b>RAM (Random Access Memory)</b> and rank the best pages in under <b>200 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Why separating both halves is the key insight",
                "Crawling optimizes <b>throughput, politeness, and freshness</b>; searching optimizes <b>sub-200 ms (milliseconds) p99 (99th percentile) latency</b> across <b>100,000 QPS (Queries Per Second)</b>.",
              ),
          },
        ],
      },
      text: ["Compare the offline Web Crawler and the online Inverted Index to see how search engines stay fast at web scale."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size crawl throughput, storage, inverted index, and query QPS first",
      scene: {
        kind: "se-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("In scope: Crawl + Index + Rank + Search API", "Target: < 200 ms p99 · Polite & fresh", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking whether you are building a <b>neighborhood bookstore search or the Library of Congress</b> before ordering shelves — five minutes of scoping prevents wasted design!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> crawl public <b>HTML (HyperText Markup Language)</b> web pages from seed <b>URLs (Uniform Resource Locators)</b>, respect <code>robots.txt</code> politeness, deduplicate pages, build an inverted index, and serve a ranked search <b>API (Application Programming Interface)</b>.<br/><b>Out of scope for MVP (Minimum Viable Product):</b> image/video search, ads bidding, and personalized user profiles.<br/><b>Non-functional SLA (Service Level Agreement):</b> search latency under <b>200 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> and zero site-crashing crawl bursts.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Drawing a clean boundary between web crawling, indexing, and query serving shows structured senior thinking right away.",
              ),
          },
          {
            label: "2 · 1B Pages / Mo",
            html: true,
            text:
              rpPill("Crawl volume · Monthly refresh", "info") +
              rpFlow("1 billion pages crawled per month", "12B pages/yr · ~60B over 5 years", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Planning a <b>monthly city-wide census</b> where some busy streets (news sites) are checked every hour while quiet cul-de-sacs (old blogs) are checked once a month!",
              ) +
              rpCard(
                "what",
                "Setting a realistic crawl budget",
                "Assume our crawler refreshes <b>1 billion web pages per month</b> (a classic mid-to-large interview target; Google-scale systems run 10–100× larger, spanning multiple <b>PB (petabytes)</b>). Some pages are newly discovered, while popular news and wiki pages are re-crawled frequently to keep results fresh.",
              ) +
              rpCard(
                "why",
                "What this number anchors",
                "Every downstream number — fetcher workers, network bandwidth, storage disks, and deduplication memory — flows directly from <b>1 billion pages/month</b>.",
              ),
          },
          {
            label: "3 · 400 Pages/s",
            html: true,
            text:
              rpPill("Crawl QPS · Fetcher throughput", "warn") +
              rpFlow("1B pages ÷ 2.5M seconds/month", "≈ 400 pages/s avg · 800 pages/s peak", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>postal sorting hub</b> that must process 400 letters every single second, day and night, just to finish a billion-letter monthly goal on time!",
              ) +
              rpCard(
                "what",
                "Converting monthly pages into pages/second",
                "A 30-day month has roughly <code>30 × 86,400 ≈ 2.5–2.6 million seconds</code>.<br/>• <b>Average crawl rate:</b> 1 billion ÷ 2.5M s ≈ <b>400 pages/s</b>.<br/>• <b>Peak crawl rate (2×):</b> plan for <b>~800 pages/s</b>.<br/>• <b>Network bandwidth:</b> at ~150 KB average <b>HTML (HyperText Markup Language)</b> per page, 400 pages/s uses <b>~60 MB/s (~480 Mbps)</b> steady — easily handled by a modest fleet of async fetcher workers.",
              ) +
              rpCard(
                "good",
                "Key bottleneck surprise",
                "Raw bandwidth is cheap; the real crawl bottleneck is waiting on slow external servers and <b>DNS (Domain Name System)</b> lookups — which is why fetchers use asynchronous I/O and local DNS caches.",
              ),
          },
          {
            label: "4 · 150 TB Storage",
            html: true,
            text:
              rpPill("Raw page storage · TB to PB scale", "info") +
              rpFlow("1B pages × 150 KB HTML = 150 TB/mo", "5 years → ~9 PB raw (compressed ~2–3 PB)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting a <b>massive archive warehouse</b> for raw newspapers — and vacuum-sealing every stack (gzip/Zstd compression) so it takes 4× less floor space!",
              ) +
              rpCard(
                "what",
                "Sizing raw HTML and metadata storage",
                "• <b>Per page:</b> ~150 KB raw <b>HTML (HyperText Markup Language)</b> + ~500 bytes metadata (<b>URL (Uniform Resource Locator)</b>, timestamp, hash).<br/>• <b>Monthly raw content:</b> 1B × 150 KB ≈ <b>150 TB (terabytes)</b>/month.<br/>• <b>5-year archive (if versioned):</b> 150 TB × 60 = <b>9 PB (petabytes)</b> raw, or <b>~2–3 PB (petabytes)</b> compressed in object storage (like S3 or <b>HDFS (Hadoop Distributed File System)</b>) — while only storing the latest copy of 1B unique pages keeps active storage around <b>~150 TB (terabytes)</b>.",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "Raw pages belong in cheap distributed blob/object storage, <b>not</b> in a relational <b>DB (Database)</b> — only compact extracted text and index postings need fast <b>SSD (Solid-State Drive)</b>/RAM.",
              ),
          },
          {
            label: "5 · Inverted Index",
            html: true,
            text:
              rpPill("Search index footprint · Fits in sharded RAM/SSD", "ok") +
              rpFlow("1B docs × ~500 unique words", "Compressed index ≈ 20–50 TB across shards", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>pocket-sized index booklet</b> on the front desk instead of carrying the entire 150-ton warehouse of full books for every customer question!",
              ) +
              rpCard(
                "what",
                "Why the Inverted Index is much smaller than raw HTML",
                "After stripping <b>HTML (HyperText Markup Language)</b> tags, scripts, ads, and stop-words, an average page contributes ~500 unique terms. Using integer document IDs and delta-encoding compression, the inverted index for 1 billion pages shrinks to roughly <b>20–50 TB (terabytes)</b> — and hot posting lists for top queries fit in <b>hundreds of GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> across index shards.",
              ) +
              rpCard(
                "good",
                "Why sharding is mandatory",
                "No single server holds 50 <b>TB (terabytes)</b> in memory or scans it in under 200 <b>ms (milliseconds)</b> — we will shard the index across dozens of parallel search nodes.",
              ),
          },
          {
            label: "6 · 100K Query QPS",
            html: true,
            text:
              rpPill("Serving traffic · Fan-out reads", "warn") +
              rpFlow("100,000 searches/sec (p99 < 200 ms)", "Query Cache + Parallel Shard Scatter-Gather", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>quiz show host asking 50 panelists at the exact same second</b> for their best answer, then picking the top 10 replies before the 200-millisecond buzzer rings!",
              ) +
              rpCard(
                "what",
                "Sizing the live search serving tier",
                "A busy search engine handles <b>~100,000 QPS (Queries Per Second)</b> at peak with a strict <b>SLA (Service Level Agreement)</b> of <b>< 200 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>.<br/>• <b>Query result cache (RAM):</b> top ~20–30% repeated searches (“weather”, “youtube”, breaking news) return in <b>~5 ms (milliseconds)</b>.<br/>• <b>Cache misses:</b> a Query Coordinator fans out the query in parallel to all document shards, gathers top-K local candidates, merges/ranks them, and returns the Top 10.",
              ) +
              rpCard(
                "why",
                "Why tail latency matters in scatter-gather",
                "When 1 search asks 50 shards in parallel, <b>one slow shard</b> slows down the entire page — so we use strict timeouts, hedged requests, and replicated shard pools.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From back-of-the-envelope sizing to a two-pipeline search engine",
        subtitle: "How 1B pages/mo, 400 pages/s, 150 TB raw storage, and 100K query QPS shape every tier",
        chain: [
          "1B Pages/mo (~400/s)",
          "150 TB Raw HTML (Blob)",
          "20–50 TB Inverted Index",
          "Query Cache (RAM)",
          "100K QPS (< 200 ms p99)",
        ],
        items: [
          {
            badge: "Crawl",
            label: "400 pages/s avg · 800 pages/s peak",
            detail: "1B pages ÷ 2.5M s/mo; async fetchers + local DNS cache remove network wait stalls.",
            tone: "warn",
          },
          {
            badge: "Raw",
            label: "150 TB/mo raw HTML (PB-scale archive)",
            detail: "Compressed and stored in distributed blob/object storage, never inside a single SQL DB.",
            tone: "info",
          },
          {
            badge: "Index",
            label: "20–50 TB compressed Inverted Index",
            detail: "Stripped text mapped word → sorted doc IDs; sharded across parallel search nodes.",
            tone: "ok",
          },
          {
            badge: "Query",
            label: "100K peak QPS under 200 ms p99",
            detail: "RAM query cache handles hot searches in ~5 ms; misses fan out in parallel across shards.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size crawl rate, raw storage, inverted index footprint, and 100K QPS search serving."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every crawler & search component exists",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["web", "dns", "frontier", "fetcher", "parser", "dedup", "index", "ranker", "query"],
      flows: [
        { from: "frontier", to: "fetcher", kind: "request", count: 2, speed: 0.45, label: "next URL" },
        { from: "fetcher", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "IP" },
        { from: "fetcher", to: "web", kind: "request", count: 2, speed: 0.48, label: "HTTP GET" },
        { from: "fetcher", to: "parser", kind: "response", count: 2, speed: 0.48, label: "HTML" },
        { from: "parser", to: "dedup", kind: "lookup", count: 2, speed: 0.45, label: "links" },
        { from: "dedup", to: "frontier", kind: "health", count: 1, speed: 0.35, label: "new URL" },
        { from: "parser", to: "index", kind: "request", count: 2, speed: 0.45, label: "terms" },
        { from: "query", to: "ranker", kind: "lookup", count: 2, speed: 0.58, label: "search" },
        { from: "ranker", to: "index", kind: "lookup", count: 2, speed: 0.55, label: "postings" },
      ],
      captions: {
        index: "sharded · < 200 ms",
      },
      explains: "index",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Search Engine & Web Crawler Architecture — End to End",
          html: true,
          view: {
            explains: "index",
            show: ["web", "dns", "frontier", "fetcher", "parser", "dedup", "index", "ranker", "query"],
            flows: [
              { from: "frontier", to: "fetcher", kind: "request", count: 2, speed: 0.45, label: "next URL" },
              { from: "fetcher", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "IP" },
              { from: "fetcher", to: "web", kind: "request", count: 2, speed: 0.48, label: "HTTP GET" },
              { from: "fetcher", to: "parser", kind: "response", count: 2, speed: 0.48, label: "HTML" },
              { from: "parser", to: "dedup", kind: "lookup", count: 2, speed: 0.45, label: "links" },
              { from: "dedup", to: "frontier", kind: "health", count: 1, speed: 0.35, label: "new URL" },
              { from: "parser", to: "index", kind: "request", count: 2, speed: 0.45, label: "terms" },
              { from: "query", to: "ranker", kind: "lookup", count: 2, speed: 0.58, label: "search" },
              { from: "ranker", to: "index", kind: "lookup", count: 2, speed: 0.55, label: "postings" },
            ],
            captions: {
              index: "sharded · < 200 ms",
            },
          },
          text:
            rpPill("Live Blueprint · Crawl + Index + Serve", "info") +
            rpFlow("Frontier → Fetcher → Parser → Dedup", "Inverted Index ← Ranker ← Query Service", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>two-floor newsroom</b>: downstairs, reporters (<b>URL Frontier</b>, <b>Fetcher</b>, <b>Parser</b>, <b>Dedup</b>) politely gather articles from across the world and file words into a giant card catalog (<b>Inverted Index</b>); upstairs, editors (<b>Query Service</b> & <b>Ranker</b>) answer reader questions in milliseconds!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or problem</b> it brings.",
            ),
        },
        {
          id: "frontier",
          label: "2 · Frontier",
          title: "URL Frontier — Priority Scheduling & Site Politeness",
          html: true,
          view: {
            explains: "frontier",
            show: ["frontier", "fetcher", "dedup"],
            flows: [
              { from: "dedup", to: "frontier", kind: "health", count: 2, speed: 0.4, label: "unseen URL" },
              { from: "frontier", to: "fetcher", kind: "request", count: 2, speed: 0.48, label: "polite dequeue" },
            ],
            captions: {
              frontier: "priority + per-host queues",
            },
          },
          text:
            rpPill("Crawl Brain · Politeness + Priority", "warn") +
            rpFlow("Front queues (priority)", "Back queues (1 host per queue + delay)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>airport air-traffic controller</b> who puts urgent flights first (priority) while spacing out landings on each runway so no single runway ever gets overwhelmed (politeness)!",
            ) +
            rpCard(
              "what",
              "Why we added the URL (Uniform Resource Locator) Frontier",
              "A plain queue would accidentally hit one website 500 times in one second — looking like a denial-of-service attack and getting our crawler banned. The <b>URL Frontier</b> splits into <b>front queues</b> (important/fresh pages first) and <b>back queues</b> (one queue per domain with a cooldown timer between fetches).",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "With billions of queued <b>URLs (Uniform Resource Locators)</b>, the Frontier cannot live purely in <b>RAM (Random Access Memory)</b> — it must spill to disk/RocksDB and replicate state so a crash never loses crawl progress or becomes a <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
        {
          id: "fetcher",
          label: "3 · Fetcher",
          title: "HTML Fetcher & Local DNS Cache — Fast Async Downloads",
          html: true,
          view: {
            explains: "fetcher",
            show: ["web", "dns", "frontier", "fetcher"],
            flows: [
              { from: "frontier", to: "fetcher", kind: "request", count: 2, speed: 0.45, label: "URL + delay" },
              { from: "fetcher", to: "dns", kind: "lookup", count: 2, speed: 0.55, label: "cached IP" },
              { from: "fetcher", to: "web", kind: "request", count: 2, speed: 0.48, label: "HTTP GET" },
            ],
            captions: {
              dns: "local UDP/TCP cache",
              fetcher: "async workers · robots.txt",
            },
          },
          text:
            rpPill("Download Pool · Async I/O + DNS Cache", "info") +
            rpFlow("Check robots.txt + DNS Cache", "Async HTTP GET → Public Web", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>delivery driver with a saved address book (DNS cache)</b> and a list of house rules (<code>robots.txt</code>) — they never waste time calling directory assistance for the same street twice!",
            ) +
            rpCard(
              "what",
              "Why we pair Fetcher Workers with a local DNS (Domain Name System) Cache",
              "Standard <b>DNS (Domain Name System)</b> resolution can stall threads for 50–200 <b>ms (milliseconds)</b> on every page. Running a local DNS cache cuts lookup time to ~1 <b>ms (milliseconds)</b>, while async event-loop fetchers hold thousands of open <b>HTTP (Hypertext Transfer Protocol)</b> connections in parallel and enforce cached <code>robots.txt</code> rules.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without care",
              "Slow or malicious websites can hold connections open forever (“tarpits”) or serve 500 MB junk files — so every fetcher must enforce strict <b>connect/read timeouts</b> and <b>max page size limits</b> (e.g., 2–5 MB).",
            ),
        },
        {
          id: "parser",
          label: "4 · Parser",
          title: "HTML Parser & Link Extractor — Clean Text & New URLs",
          html: true,
          view: {
            explains: "parser",
            show: ["fetcher", "parser", "dedup", "index"],
            flows: [
              { from: "fetcher", to: "parser", kind: "response", count: 2, speed: 0.5, label: "raw HTML" },
              { from: "parser", to: "dedup", kind: "lookup", count: 2, speed: 0.48, label: "extracted links" },
              { from: "parser", to: "index", kind: "request", count: 2, speed: 0.48, label: "clean tokens" },
            ],
            captions: {
              parser: "strip DOM · normalize URLs",
            },
          },
          text:
            rpPill("Extraction Stage · DOM → Tokens + Links", "info") +
            rpFlow("Raw HTML → Strip tags & scripts", "Clean words → Index · Links → Dedup", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>kitchen prep chef</b> who peels away inedible wrappers and stems (navigation bars, ads, HTML tags) so only clean ingredients reach the cooking pot (Inverted Index)!",
            ) +
            rpCard(
              "what",
              "Why we separate Parsing from Fetching",
              "The Parser walks the <b>HTML (HyperText Markup Language)</b> <b>DOM (Document Object Model)</b>, strips boilerplate tags, tokenizes/stems words (e.g., “running” → “run”) for the index, and normalizes relative hyperlinks (like <code>/about</code> → <code>https://site.com/about</code>) before sending them to deduplication.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Modern JavaScript-heavy single-page apps render empty <b>HTML (HyperText Markup Language)</b> until scripts execute — running headless browsers uses 10–50× more <b>CPU (Central Processing Unit)</b>, so engines only render JavaScript selectively for high-value domains.",
            ),
        },
        {
          id: "dedup",
          label: "5 · Dedup",
          title: "Dedup Filter — Stop Loops & Near-Duplicate Pages",
          html: true,
          view: {
            explains: "dedup",
            show: ["parser", "dedup", "frontier", "index"],
            flows: [
              { from: "parser", to: "dedup", kind: "lookup", count: 2, speed: 0.5, label: "URL + SimHash" },
              { from: "dedup", to: "frontier", kind: "health", count: 1, speed: 0.38, label: "only new URLs" },
              { from: "dedup", to: "index", kind: "health", count: 1, speed: 0.38, label: "unique doc" },
            ],
            captions: {
              dedup: "Bloom filter + SimHash",
            },
          },
          text:
            rpPill("Waste Prevention · Zero Infinite Loops", "ok") +
            rpFlow("URL Bloom Filter + Content SimHash", "Drop seen links & ~30% duplicate pages", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>club stamp on your wrist</b> (Bloom filter for seen links) paired with a <b>plagiarism checker</b> (SimHash) that spots two essays differing only by the date at the top!",
            ) +
            rpCard(
              "what",
              "Why we need both URL and Content Deduplication",
              "Roughly <b>25–30% of the web is duplicate or near-duplicate content</b> (print views, tracking parameters like <code>?utm_source=x</code>, mirrored docs). A <b>Bloom filter</b> in <b>RAM (Random Access Memory)</b> checks whether a <b>URL (Uniform Resource Locator)</b> was already seen in ~1–2 <b>GB (gigabytes)</b> per billion URLs, while <b>SimHash</b> detects near-identical page text.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "A Bloom filter can produce rare <b>false positives</b> (~0.1–1%, meaning a brand-new URL is accidentally skipped) and cannot easily delete entries — so large crawlers pair it with periodic resets or a disk-backed seen-URL store.",
            ),
        },
        {
          id: "index",
          label: "6 · Index",
          title: "Sharded Inverted Index — Word → Sorted Document IDs",
          html: true,
          view: {
            explains: "index",
            show: ["parser", "index", "ranker"],
            flows: [
              { from: "parser", to: "index", kind: "request", count: 2, speed: 0.45, label: "doc tokens" },
              { from: "ranker", to: "index", kind: "lookup", count: 2, speed: 0.55, label: "intersect lists" },
            ],
            captions: {
              index: "document-sharded · 20–50 TB",
            },
          },
          text:
            rpPill("Core Data Structure · Document Sharding", "ok") +
            rpFlow("“pasta” → [doc 12, 88, 405]", "Intersect with “recipe” → fast matches", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Splitting a <b>giant library index across 50 desks by book number</b> — every desk checks its own 2% of books at the same time and hands back its best matches in milliseconds!",
            ) +
            rpCard(
              "what",
              "Why we shard the Inverted Index by Document ID",
              "Each index shard owns a slice of documents and keeps a complete mini inverted index for those documents. On a multi-word search (“pasta recipe”), every shard intersects posting lists <b>locally in RAM/SSD</b> with zero cross-shard network joins.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Every single search fans out to <b>all shards</b> (scatter-gather), so if one shard stalls, tail latency spikes — requiring shard replicas and strict partial-result timeouts.",
            ),
        },
        {
          id: "query",
          label: "7 · Query",
          title: "Query Service & Ranker — Sub-200 ms Ranked Top 10",
          html: true,
          view: {
            explains: "query",
            show: ["query", "ranker", "index"],
            flows: [
              { from: "query", to: "ranker", kind: "request", count: 3, speed: 0.58, label: "100K QPS" },
              { from: "ranker", to: "index", kind: "lookup", count: 2, speed: 0.55, label: "top-K per shard" },
            ],
            captions: {
              query: "cache + scatter-gather",
              ranker: "BM25 + PageRank",
            },
          },
          text:
            rpPill("Serving Layer · Two-Stage Ranking", "ok") +
            rpFlow("Query Cache → Fast BM25 + PageRank", "Re-rank top 100 → Return Top 10 (< 200 ms)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>talent show audition</b>: quick judges narrow 10,000 contestants down to 100 finalists in seconds (BM25 + PageRank), then head judges carefully pick the Top 10 winners!",
            ) +
            rpCard(
              "what",
              "Why we use a Query Cache + Two-Stage Ranker",
              "First, the <b>Query Service</b> checks a <b>RAM (Random Access Memory)</b> query cache (~25% hit rate in ~5 <b>ms (milliseconds)</b>). On a miss, shards return top candidates using fast <b>BM25 (Best Matching 25)</b> text relevance + precomputed <b>PageRank</b> authority; the Ranker merges them and builds rich preview snippets under <b>200 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Cached query results can stay slightly stale during fast-breaking news, and running heavy machine-learning rankers on too many candidates blows the 200 <b>ms (milliseconds)</b> budget — so heavy scoring only runs on the top ~100 candidates.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Search Engine & Web Crawler system diagram",
        subtitle: "Every component from polite URL crawling to sub-200 ms ranked search — why it exists and its trade-off",
        chain: [
          "URL Frontier (Polite)",
          "Fetcher + DNS Cache",
          "Parser + Dedup Filter",
          "Sharded Inverted Index",
          "Ranker + Query Service",
        ],
        items: [
          {
            badge: "Frontier",
            label: "Priority + Per-Host Politeness Queues",
            detail: "Crawls important/fresh pages first while enforcing per-domain cooldowns so sites never get overloaded.",
            tone: "warn",
          },
          {
            badge: "Fetch",
            label: "Async HTML Fetchers + Local DNS Cache",
            detail: "Downloads ~400–800 pages/s with robots.txt checks, strict timeouts, and ~1 ms cached DNS lookups.",
            tone: "info",
          },
          {
            badge: "Clean",
            label: "DOM Parser + Bloom / SimHash Dedup",
            detail: "Extracts clean tokens and normalized links while dropping infinite loops and ~30% duplicate pages.",
            tone: "ok",
          },
          {
            badge: "Index",
            label: "Document-Sharded Inverted Index",
            detail: "Maps words to sorted doc IDs so multi-word intersections run locally on each shard in milliseconds.",
            tone: "ok",
          },
          {
            badge: "Serve",
            label: "Query Cache + Two-Stage Ranker",
            detail: "Combines BM25 relevance, PageRank authority, and freshness to serve 100K QPS under 200 ms p99.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk the 6-stage pipeline from seed URLs to ranked search results",
      scene: {
        kind: "se-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Seed & Frontier",
            html: true,
            text:
              rpPill("Stage 1 · Crawl entry & priority", "info") +
              rpFlow("Seed URLs → Priority Front Queues", "Important & fast-changing sites first", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Starting a <b>city tour from major train stations (seed URLs)</b> and sorting your sightseeing list so top landmarks go before tiny alleys!",
              ) +
              rpCard(
                "what",
                "How crawling begins and prioritizes pages",
                "We seed the crawler with diverse, high-authority <b>URLs (Uniform Resource Locators)</b> across topics and languages. A <b>Prioritizer</b> scores each URL by historical update frequency, PageRank, and domain reputation, routing it into one of several priority <b>front queues</b> inside the URL Frontier.",
              ) +
              rpCard(
                "why",
                "Why a single FIFO (First-In, First-Out) queue fails at web scale",
                "Without priority queues, millions of low-value spam links would bury breaking news pages and delay fresh updates for weeks.",
              ),
          },
          {
            label: "2 · Politeness & DNS",
            html: true,
            text:
              rpPill("Stage 2 · Respect every website", "warn") +
              rpFlow("1 Back Queue per Host + Min-Heap Timer", "≤ 1 req/s per site + Local DNS Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Knocking politely once every few seconds</b> instead of banging on a neighbor's door 50 times at once — and remembering their street address instead of looking it up every visit!",
              ) +
              rpCard(
                "what",
                "How Back Queues + robots.txt protect target websites",
                "A router maps every URL by hostname (<code>wiki.org</code>, <code>bbc.com</code>) into a dedicated <b>back queue</b>. A min-heap tracks each host's next allowed fetch timestamp (typically <code>10×</code> the last download time or the site's <code>Crawl-delay</code> in <code>robots.txt</code>). Meanwhile, a local <b>DNS (Domain Name System)</b> cache resolves hostnames to <b>IP (Internet Protocol)</b> addresses in ~1 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Two wins at once",
                "Your crawler downloads 400–800 pages/s across thousands of different domains in parallel, while no single website ever sees more than a gentle trickle.",
              ),
          },
          {
            label: "3 · Fetch & Parse",
            html: true,
            text:
              rpPill("Stage 3 · Async download & DOM extraction", "info") +
              rpFlow("Fetcher Workers → Raw Blob Store", "Parser → Clean Tokens + Normalized Links", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fishing boat hauling nets to the dock (Fetcher)</b> while a separate sorting crew (<b>Parser</b>) cleans the catch, packs fillets for market, and tosses back seaweed!",
              ) +
              rpCard(
                "what",
                "Decoupling network I/O from CPU parsing",
                "Fetcher workers download raw <b>HTML (HyperText Markup Language)</b> over <b>HTTP (Hypertext Transfer Protocol)</b> with strict timeouts and save raw pages to distributed blob storage. Separate Parser workers parse the <b>DOM (Document Object Model)</b>, strip scripts/boilerplate, extract title/headings/body tokens, and normalize outgoing links (removing fragments like <code>#top</code> and sorting query params).",
              ) +
              rpCard(
                "why",
                "Why decouple via a message queue?",
                "A malformed HTML page can spike parser <b>CPU (Central Processing Unit)</b> or crash a parser worker — decoupling ensures fetchers keep humming without losing downloaded pages.",
              ),
          },
          {
            label: "4 · Dedup & Traps",
            html: true,
            text:
              rpPill("Stage 4 · Block loops & 30% web clones", "bad") +
              rpFlow("Seen-URL Bloom Filter + SimHash + Depth Cap", "Stops infinite calendars & duplicates", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping <b>breadcrumbs in a maze</b> so you never walk in circles, and refusing to step onto an endless escalator of fake calendar pages (<code>/cal/2099/12/31</code>)!",
              ) +
              rpCard(
                "what",
                "Defeating crawler traps and duplicate content",
                "Three guards keep the crawler healthy:<br/>• <b>URL Dedup:</b> a memory-efficient <b>Bloom filter</b> (backed by a distributed key-value store) skips already-visited <b>URLs (Uniform Resource Locators)</b>.<br/>• <b>Content Dedup:</b> <b>SimHash</b> creates a 64-bit fingerprint so near-identical pages (different ads, same article) share almost the same bits and get dropped.<br/>• <b>Trap Limits:</b> cap max URL length, max path depth, and max pages per domain.",
              ) +
              rpCard(
                "good",
                "Massive cost savings",
                "Dropping ~30% duplicate pages saves tens of <b>TB (terabytes)</b> of storage and keeps search results free of ten copies of the same article.",
              ),
          },
          {
            label: "5 · Sharded Index",
            html: true,
            text:
              rpPill("Stage 5 · MapReduce / Streaming Index Build", "ok") +
              rpFlow("Doc Tokens → Inverted Index Shards", "word → [docID, freq, positions]", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "50 librarians each maintaining a <b>mini card catalog for their own wing of the library</b> — adding new books only updates one wing, and searches check all 50 wings at the same time!",
              ) +
              rpCard(
                "what",
                "Building and sharding the Inverted Index",
                "Indexing workers invert each unique document into <code>term → posting list</code> entries (storing document ID, term frequency, and word positions for phrase search like <code>“pasta recipe”</code>). Documents are hashed across <b>N document shards</b> (each replicated for high availability) and written in immutable segments merged in the background (like an <b>LSM-tree (Log-Structured Merge-tree)</b> / Lucene segment).",
              ) +
              rpCard(
                "good",
                "Why immutable segments matter",
                "Readers never lock against writers — new crawled pages appear in fresh tiny segments within seconds while background compaction keeps disk reads sequential and fast.",
              ),
          },
          {
            label: "6 · Query & Rank",
            html: true,
            text:
              rpPill("Stage 6 · Sub-200 ms Scatter-Gather & Rank", "ok") +
              rpFlow("Query → Cache → Scatter to N Shards → Gather", "Merge + BM25 + PageRank → Top 10", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant expediter</b> checking if a popular dish is already hot on the pass (Query Cache); if not, calling all stations at once, plating the best dishes, and serving the table in under 200 milliseconds!",
              ) +
              rpCard(
                "what",
                "Serving 100K QPS (Queries Per Second) end to end",
                "1) Check the <b>RAM (Random Access Memory)</b> <b>Query Cache</b> (~5 <b>ms (milliseconds)</b> on hit).<br/>2) On a miss, the Query Coordinator parses/spell-checks the query and fans out to all document shards in parallel.<br/>3) Each shard intersects posting lists and returns its top ~50 candidates scored by <b>BM25 (Best Matching 25)</b> + offline <b>PageRank</b>.<br/>4) The Aggregator merges results, runs a richer re-ranker on the top ~100, attaches highlighted snippets, and replies under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b>.",
              ) +
              rpCard(
                "why",
                "Why partial results beat timeouts",
                "If 1 of 50 shards fails to reply within 120 <b>ms (milliseconds)</b>, returning the merged Top 10 from the other 49 shards keeps the <b>SLA (Service Level Agreement)</b> green instead of showing an error page.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end 6-stage Search Engine & Web Crawler pipeline",
        subtitle: "How polite crawling, deduplication, document sharding, and scatter-gather ranking fit together",
        chain: [
          "Seed & Priority Frontier",
          "Per-Host Politeness + DNS",
          "Async Fetch & DOM Parse",
          "Bloom + SimHash Dedup",
          "Document-Sharded Index",
          "Cache + Scatter-Gather Rank",
        ],
        items: [
          {
            badge: "Frontier",
            label: "Front Priority + Back Per-Host Queues",
            detail: "Balances urgent fresh pages with strict per-domain rate limits and robots.txt compliance.",
            tone: "warn",
          },
          {
            badge: "Fetch",
            label: "Async Workers + Local DNS Cache",
            detail: "Resolves domains in ~1 ms and streams raw HTML into distributed blob storage.",
            tone: "info",
          },
          {
            badge: "Dedup",
            label: "Bloom Filter + SimHash + Trap Caps",
            detail: "Eliminates infinite calendar traps and ~30% duplicate/near-duplicate web pages.",
            tone: "bad",
          },
          {
            badge: "Serve",
            label: "Document Shards + Two-Stage Ranking",
            detail: "Query cache + parallel scatter-gather + BM25/PageRank delivers Top 10 under 200 ms p99.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to trace how seed URLs become politely crawled pages, deduplicated tokens, sharded indexes, and sub-200 ms search results."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four critical design trade-offs interviewers always probe",
      scene: {
        kind: "se-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · BFS vs DFS",
            html: true,
            text:
              rpPill("Traversal order · Breadth-First wins", "ok") +
              rpFlow("DFS → Stuck in one deep site trap", "BFS + Priority → Broad, safe web coverage", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Exploring a <b>museum floor-by-floor (BFS)</b> so you see the famous highlights first, instead of disappearing down one endless basement staircase (DFS) and missing the whole museum!",
              ) +
              rpCard(
                "what",
                "Why crawlers use BFS (Breadth-First Search) over DFS (Depth-First Search)",
                "<b>DFS (Depth-First Search)</b> follows one site's links endlessly deep — hammering one server (breaking politeness!) and getting stuck in infinite dynamic URL traps. <b>BFS (Breadth-First Search)</b> discovers top-level, high-authority pages across many domains first. In production, we use <b>prioritized BFS</b>: breadth-first by default, boosted by PageRank and update frequency.",
              ) +
              rpCard(
                "bad",
                "The catch with pure BFS",
                "Naive BFS still queues links from the same page consecutively (all pointing to the same host) — which is why we pair BFS with per-host <b>back queues</b> in the URL Frontier.",
              ),
          },
          {
            label: "2/4 · Politeness",
            html: true,
            text:
              rpPill("Crawl ethics · Don't DDoS (Distributed Denial of Service) small sites", "warn") +
              rpFlow("Robots.txt + Per-Host Queue + Backoff", "Steady 400–800 pages/s · Zero bans", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Checking the store hours sign on the door (<code>robots.txt</code>)</b> and waiting your turn in line — if the clerk looks swamped (HTTP 429/503), you step back and return later!",
              ) +
              rpCard(
                "what",
                "How production crawlers enforce politeness",
                "1) Fetch and cache each host's <code>robots.txt</code> (24-hour <b>TTL (Time To Live)</b>) to honor <code>Disallow</code> paths and <code>Crawl-delay</code>.<br/>2) Map each domain to <b>one back queue</b> so only one worker talks to a small host at a time.<br/>3) Use adaptive delay (e.g., wait <code>10×</code> the previous response latency) and exponential backoff on <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> / <code>503</code>.",
              ) +
              rpCard(
                "why",
                "Why politeness protects your crawler too",
                "Aggressive crawling gets your IP range blocked by firewalls and CDNs, permanently blinding your search engine to major websites.",
              ),
          },
          {
            label: "3/4 · Doc vs Term Shard",
            html: true,
            text:
              rpPill("Index sharding · Document-based wins", "ok") +
              rpFlow("Term shard → Hot-word & network-join pain", "Doc shard → Local joins & even load", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dividing a <b>team of 10 researchers by assigning each 10% of the books (Document Sharding)</b> instead of making one unlucky person handle every book containing the word “the” (Term Sharding)!",
              ) +
              rpCard(
                "what",
                "Document-partitioned vs Term-partitioned Inverted Index",
                "• <b>Term-based sharding</b> (Shard A owns A–M words, Shard B owns N–Z): sounds neat, but common words create massive <b>hotspots</b>, and a 3-word query must ship huge posting lists across the network to intersect them.<br/>• <b>Document-based sharding</b> (each shard owns 1/N of all web pages): every shard intersects multi-word queries <b>locally in RAM</b>, balances load evenly, and survives a dead shard with graceful partial results.",
              ) +
              rpCard(
                "good",
                "Why Google and Elasticsearch choose Document Sharding",
                "Zero cross-shard posting-list transfers, simple re-indexing when a single page updates, and predictable horizontal scaling.",
              ),
          },
          {
            label: "4/4 · Freshness",
            html: true,
            text:
              rpPill("Recrawl strategy · Adaptive schedule", "info") +
              rpFlow("News: every 5 min · Blogs: weekly", "Fresh results without wasting crawl budget", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking the <b>weather forecast every hour</b> while checking your <b>passport expiration once a year</b> — you match how often you check to how often things actually change!",
              ) +
              rpCard(
                "what",
                "Keeping 1 billion pages fresh on a fixed crawl budget",
                "You cannot recrawl 1 billion pages every hour. Instead, track each page's <b>change history</b> (using <code>ETag</code>, <code>Last-Modified</code>, and content hash diffs):<br/>• <b>High-churn sites</b> (news homepages, stock/sports feeds) get high priority and recrawl every few minutes.<br/>• <b>Static pages</b> (archived docs, old blogs) back off to weekly or monthly checks.<br/>• <b>Conditional HTTP GET</b> (<code>If-None-Match</code>) returns lightweight <code>304 Not Modified</code> when nothing changed.",
              ) +
              rpCard(
                "good",
                "Bonus real-time shortcut",
                "Read <b>XML (Extensible Markup Language)</b> sitemaps and publisher push feeds (like IndexNow/<b>RSS (Really Simple Syndication)</b>) so brand-new breaking articles enter the index in under a minute!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four senior trade-offs in Search Engine & Web Crawler design",
        subtitle: "Prioritized BFS, per-host politeness, document sharding, and adaptive freshness",
        chain: [
          "Prioritized BFS",
          "Per-Host Politeness",
          "Document Sharding",
          "Adaptive Freshness",
        ],
        items: [
          {
            badge: "Crawl",
            label: "Prioritized BFS over DFS",
            detail: "Covers high-value pages broadly without getting trapped inside one deep dynamic website.",
            tone: "ok",
          },
          {
            badge: "Polite",
            label: "robots.txt + Per-Host Delay + Backoff",
            detail: "Keeps target sites healthy and prevents IP bans while still hitting 400–800 pages/s globally.",
            tone: "warn",
          },
          {
            badge: "Shard",
            label: "Document Sharding over Term Sharding",
            detail: "Eliminates hot-word bottlenecks and cross-network posting-list joins.",
            tone: "ok",
          },
          {
            badge: "Fresh",
            label: "Adaptive Recrawl + 304 + Sitemaps",
            detail: "Spends crawl budget on fast-changing news while backing off on static archives.",
            tone: "info",
          },
        ],
      },
      text: ["Compare BFS vs DFS, Politeness, Document vs Term Sharding, and Adaptive Freshness one decision at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Adapt the crawler & index setup for 4 real-world search workloads",
      scene: {
        kind: "se-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Breaking News",
            html: true,
            text:
              rpPill("Best fit: Fast-Lane Frontier + Push Feeds + Freshness Boost", "warn") +
              rpFlow("RSS / Sitemap push → Crawl in < 60 s", "Real-time index segment + recency ranking", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>express ambulance lane on the highway</b> — breaking headlines skip the regular monthly crawl traffic and go straight to the front page!",
              ) +
              rpCard(
                "what",
                "Why Breaking News needs a dedicated fast lane",
                "Waiting days for a normal breadth-first crawl makes news search useless. Subscribe to publisher <b>RSS/sitemaps</b>, give news domains top Frontier priority (recrawling every 1–5 minutes), write straight into near-real-time in-memory index segments, and boost <b>recency</b> heavily in the Ranker while keeping Query Cache <b>TTL (Time To Live)</b> short (~30–60 s).",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Do not cache breaking-news queries for hours — users searching an ongoing event will see outdated scores or headlines.",
              ),
          },
          {
            label: "Docs & Code Search",
            html: true,
            text:
              rpPill("Best fit: Webhook Indexing + Exact/N-Gram Tokens", "info") +
              rpFlow("Git push webhook → Incremental re-index", "Sub-100 ms exact symbol & phrase search", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>office librarian who gets a text the instant someone edits a binder</b> — no need to wander the whole building guessing which page changed!",
              ) +
              rpCard(
                "what",
                "Why Docs & Code Search replaces blind crawling with webhooks",
                "For internal docs, developer portals, or code repositories, you own the source! Skip politeness delays and trigger incremental indexing directly from <b>Git webhooks</b> or <b>CMS (Content Management System)</b> saves. Use custom tokenizers (camelCase splitting, trigrams) so searching <code>getUserById</code> or <code>HTTP 503</code> matches exact symbols instantly.",
              ) +
              rpCard(
                "good",
                "Permission safety note",
                "Attach document <b>ACL (Access Control List)</b> tags to every index entry so private repositories never leak into another team's search results.",
              ),
          },
          {
            label: "E-Commerce Catalog",
            html: true,
            text:
              rpPill("Best fit: Structured Facets + Near-Real-Time Stock Sync", "ok") +
              rpFlow("Product DB change stream → Index update", "BM25 + Price/Rating/In-Stock filters", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>shoe store display connected to the stockroom scanner</b> — the moment the last Size 9 sells, the shelf tag updates so shoppers never queue for an out-of-stock shoe!",
              ) +
              rpCard(
                "what",
                "How E-Commerce search differs from open web search",
                "Instead of crawling random HTML, stream product changes from the catalog <b>DB (Database)</b> into the inverted index. Combine text matching (<b>BM25 (Best Matching 25)</b>) with <b>faceted filters</b> (brand, price range, prime shipping, in-stock) and business ranking signals (conversion rate, ratings, availability).",
              ) +
              rpCard(
                "why",
                "Why freshness splits into two tiers",
                "Product descriptions change rarely, while <b>price and inventory</b> change every second — store volatile fields in fast partial-update doc-values or join them at rank time.",
              ),
          },
          {
            label: "Global Web Index",
            html: true,
            text:
              rpPill("Best fit: Geo-Distributed Crawlers + PB Shards + PageRank", "ok") +
              rpFlow("Multi-region fetchers + 100s of doc shards", "SimHash + PageRank + Query Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running <b>local bureaus on every continent</b> that gather regional news fast, translate it into one global index, and serve nearby readers from the closest data center!",
              ) +
              rpCard(
                "what",
                "Scaling to billions of pages worldwide",
                "Deploy regional crawler fleets close to target websites to cut cross-ocean latency, enforce strict <code>robots.txt</code> + SimHash deduplication across <b>PB (petabytes)</b> of raw pages, compute offline <b>PageRank</b> over the web link graph, and replicate document-sharded indexes across global serving regions for sub-200 <b>ms (milliseconds)</b> <b>p99 (99th percentile)</b> everywhere.",
              ) +
              rpCard(
                "good",
                "Handling spam at global scale",
                "Combine PageRank trust signals, link-farm detection, and content quality classifiers so spam sites cannot game keyword stuffing.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how crawling, indexing, freshness, and ranking adapt to different search products."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "se-interview",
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
              rpFlow("Crawl (400–800/s) + Dedup → Sharded Index", "Query Cache + Scatter-Gather (< 200 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing a search engine in two halves</b>: a polite night-shift fleet that maps and deduplicates the web into a sharded back-of-book index, and a sub-200 ms daytime serving tier that ranks the Top 10!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I split a search engine into two decoupled pipelines. Offline, a <b>Web Crawler</b> pulls seed <b>URLs (Uniform Resource Locators)</b> from a <b>URL Frontier</b> with priority front queues and per-host politeness back queues, resolves domains via a local <b>DNS (Domain Name System)</b> cache, fetches ~400–800 pages/s asynchronously while respecting <code>robots.txt</code>, parses clean text from the <b>HTML (HyperText Markup Language)</b> <b>DOM (Document Object Model)</b>, and removes loops and ~30% duplicate pages with a <b>Bloom filter</b> and <b>SimHash</b>. Online, a <b>document-sharded Inverted Index</b> serves <b>100K QPS (Queries Per Second)</b> under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b> using a <b>RAM (Random Access Memory)</b> query cache, parallel scatter-gather, and two-stage <b>BM25 + PageRank</b> ranking.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "It cleanly separates offline throughput from online latency and hits every major bottleneck in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Avoid Loops",
            html: true,
            text:
              rpPill("Follow-up 1 · Crawler traps & duplicates", "bad") +
              rpFlow("Bloom Filter + URL Normalization + SimHash", "Depth & URL-length caps block infinite traps", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Checking off visited rooms on a map</b>, recognizing cloned rooms by their furniture (SimHash), and refusing to walk past floor 10 of a suspiciously endless staircase!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Websites can trap crawlers with cyclic links, session query parameters, or infinite calendars like <code>/calendar/2099/05/12</code>. I defend in four layers: first, <b>normalize URLs</b> (lowercase host, strip fragments and tracking params); second, check a <b>Bloom filter</b> (backed by a seen-URL store) to skip visited links; third, run <b>SimHash</b> on page text to drop near-duplicate content; and fourth, enforce <b>max URL length, max path depth, and per-domain page caps</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Only checking exact URL string equality — that misses tracking-param clones (<code>?ref=1</code> vs <code>?ref=2</code>) and infinite dynamic calendar traps.",
              ),
          },
          {
            label: "Q2 · Don't Crash Sites",
            html: true,
            text:
              rpPill("Follow-up 2 · Politeness & robots.txt", "warn") +
              rpFlow("Per-Host Back Queues + Min-Heap Delay", "Cached robots.txt + HTTP 429/503 backoff", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>One dedicated checkout lane per website</b> with a polite timer between requests — even if you have 1,000 workers, each small blog only sees one gentle visitor at a time!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Even though our crawler fetches 400–800 pages/s globally, we never hammer one host. The <b>URL Frontier</b> routes URLs by domain into <b>one back queue per host</b>, scheduled by a min-heap cooldown timer (at least <code>10×</code> the site's last response time or its <code>robots.txt</code> <code>Crawl-delay</code>). We cache <code>robots.txt</code> rules per host, honor <code>Disallow</code> paths, and apply exponential backoff whenever a site returns <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> or <code>503</code>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand the two-tier Mercator-style URL Frontier (priority front queues + politeness back queues).",
              ),
          },
          {
            label: "Q3 · Scale Index",
            html: true,
            text:
              rpPill("Follow-up 3 · Sharding & sub-200 ms reads", "info") +
              rpFlow("Document-Sharded Index + Replicas", "RAM Query Cache + Parallel Scatter-Gather", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving <b>50 librarians each 2% of the library</b> so multi-word lookups happen locally at every desk without passing giant stacks of index cards back and forth across the room!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A 20–50 <b>TB (terabytes)</b> inverted index cannot live on one machine. I shard <b>by document ID</b> rather than by term: every shard holds a complete mini inverted index for its slice of pages, so multi-word intersections run locally with zero cross-shard joins and no hot-word hotspots. On reads, a <b>RAM (Random Access Memory)</b> query cache serves ~25% of hot queries in ~5 <b>ms (milliseconds)</b>; misses scatter-gather across replicated shards in parallel with strict timeouts so one slow shard never breaks our 200 <b>ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Contrasting document sharding vs term sharding — and mentioning partial-result timeouts for tail latency — is a textbook senior answer.",
              ),
          },
          {
            label: "Q4 · Ranking Quality",
            html: true,
            text:
              rpPill("Follow-up 4 · Relevance, authority & freshness", "ok") +
              rpFlow("Stage 1: BM25 + PageRank (fast)", "Stage 2: ML Re-rank top 100 + Freshness", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>two-round hiring process</b>: a quick resume screen narrows 10,000 applicants down to 100 strong matches, then a careful panel interviews the finalists to pick the Top 10!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Good ranking balances three signals: <b>relevance</b> (how well the page matches the query via <b>BM25 (Best Matching 25)</b>, title/heading boosts, and phrase proximity), <b>authority</b> (offline <b>PageRank</b> and spam filtering so trustworthy sites beat keyword-stuffed spam), and <b>freshness</b> (recency boosts for news or time-sensitive queries). To stay under 200 <b>ms (milliseconds)</b>, I use <b>two-stage ranking</b>: fast BM25 + PageRank filters millions of docs down to the top ~100 candidates, then a richer machine-learning ranker scores only those 100 to produce the final Top 10.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Running a heavy neural or ML ranker across every matching document — with millions of matches, that takes seconds instead of milliseconds.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Search Engine & Crawler pitch and all 4 interview follow-ups on traps, politeness, index sharding, and ranking."],
      learned: 5,
    }),
  ],
};
