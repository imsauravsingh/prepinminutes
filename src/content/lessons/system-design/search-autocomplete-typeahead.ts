import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design Search Autocomplete (Typeahead), SYS002 — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · End-user interactive Browser + Phone search story (The Pain → Type 2 Letters → Instant Picks → Tap & Search)
 *   2 Core Design         · Query (Read) vs Gather (Write) side by side
 *   3 Scope & Trie        · Scope, 24K–50K QPS, 0.4 GB Storage, Trie Basics, Top-K Cache, Prefix Limit
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Browser Debounce, CDN Edge, Trie Servers, Sampled Logs, Weekly Rebuild, Trie Sharding
 *   6 Freshness & Scale   · Batch vs Live, Range Sharding, Eviction & Filter, Multi-Language
 *   7 Scenarios           · Global Web Search, E-Commerce Store, Breaking News / Social, IDE / Code Search
 *   8 Interview           · Full flow, Q1 · Sub-50 ms, Q2 · Hot Updates, Q3 · Trending Now, Q4 · Hot Shards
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

export const searchAutocompleteLesson: Lesson = {
  slug: "search-autocomplete-typeahead",
  title: "Design Search Autocomplete (Typeahead)",
  subtitle:
    "Design a sub-50 ms (milliseconds) search autocomplete system like Google Search: size 50K peak QPS (Queries Per Second), store precomputed top-5 lists in a Trie in RAM (Random Access Memory), offload hot prefixes to a CDN (Content Delivery Network), and rebuild rankings asynchronously.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "users", label: "Users", caption: "50K keystrokes/s", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "cdn", label: "CDN\nEdge", sub: "hot prefixes", shape: "hex", color: "cdn", icon: "globe", u: 5.5, v: -1.5, size: 0.88 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + limits", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "api", label: "App\nServers", sub: "prefix API", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.98 },
    { id: "trie", label: "Trie\nCache", sub: "top-5 in RAM", shape: "hex", color: "cache", icon: "key", u: 17, v: -1, size: 0.96 },
    { id: "logs", label: "Query\nLogs", sub: "1% sampled", shape: "hex", color: "dns", icon: "layers", u: 5.5, v: 10.5, size: 0.86 },
    { id: "kafka", label: "Event\nStream", sub: "Kafka buffer", shape: "hex", color: "cdn", icon: "layers", u: 11, v: 10.5, size: 0.88 },
    { id: "agg", label: "Aggregator", sub: "weekly counts", shape: "hex", color: "server", icon: "layers", u: 17, v: 10.5, size: 0.9 },
    { id: "db", label: "Trie\nDB", sub: "snapshots", shape: "cyl", color: "db", icon: "db", u: 17, v: 4.5, size: 0.88 },
  ],
  links: [
    { a: "users", b: "cdn", via: [[0, -1.5]] },
    { a: "cdn", b: "lb", dash: true },
    { a: "users", b: "lb" },
    { a: "lb", b: "api" },
    { a: "api", b: "trie", via: [[14, 4], [14, -1]] },
    { a: "api", b: "logs", dash: true, via: [[8.2, 4], [8.2, 10.5]] },
    { a: "logs", b: "kafka" },
    { a: "kafka", b: "agg" },
    { a: "agg", b: "db" },
    { a: "db", b: "trie", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Split Search Autocomplete into an ultra-fast Query (Read) path (< 50 ms p99) and an asynchronous Gather (Write) pipeline",
    "Size 24K average / 50K peak QPS (Queries Per Second) and design a Trie with precomputed top-5 suggestions in RAM (Random Access Memory)",
    "Cut origin load with browser debouncing, CDN (Content Delivery Network) edge caching for 1–2 character prefixes, and read-only Trie replicas",
    "Update rankings with zero read locks using 1% sampled logs, offline aggregation, immutable DB (Database) snapshots, and balanced prefix sharding",
    "Adapt the design for breaking news trends, e-commerce catalogs, content filtering, multi-language support, and senior interview follow-ups",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what search autocomplete does for everyday users",
      scene: {
        kind: "auto-intro",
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
              rpFlow("Typing 28 chars by hand on mobile", "Slow thumbs · Easy typos", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spelling out a <b>long tongue-twister address letter by letter</b> over the phone when the person on the other end could have finished it after the first word!",
              ) +
              rpCard(
                "what",
                "Why typing full searches feels painful",
                "Look at the red search box on the phone: tapping 28 characters on a tiny screen is slow and leads to typos like <b>“systme desgin”</b>. Press <b>Next</b> to see how autocomplete fixes it!",
              ),
          },
          {
            label: "2 · Type 2 Letters",
            html: true,
            text:
              rpPill("User action · Minimal effort", "info") +
              rpFlow("Type just 'sy'", "Search box wakes up immediately", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saying just <b>“Hey, can I get a car…”</b> at your favorite coffee shop — the barista already knows you mean “caramel latte”!",
              ) +
              rpCard(
                "what",
                "What the user does in the app",
                "Instead of typing a full sentence, the user types just two letters — <b>sy</b> — into <b>search.app</b>. Try switching presets (<b>“we”</b> or <b>“pi”</b>) or typing your own letters in the box!",
              ),
          },
          {
            label: "3 · Instant Picks",
            html: true,
            text:
              rpPill("Live dropdown · Top 5 matches", "ok") +
              rpFlow("2 letters typed → Instant list", "Top 5 popular phrases appear", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>helpful librarian holding up the 5 most-requested books</b> the moment you walk up to the desk — you just point at the one you want!",
              ) +
              rpCard(
                "what",
                "How autocomplete helps before you finish typing",
                "Before you even hit a third key, a clean dropdown appears on both laptop and phone showing the <b>top 5 most searched phrases</b> starting with those letters — spelled right every time.",
              ),
          },
          {
            label: "4 · Tap & Search",
            html: true,
            text:
              rpPill("End payoff · Faster + zero typos", "warn") +
              rpFlow("Tap #1 suggestion", "Instant results · Saved ~22 keystrokes!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Pressing a <b>speed-dial button</b> instead of punching in a 10-digit phone number — one tap gets you straight to the answer!",
              ) +
              rpCard(
                "what",
                "Why every major app relies on it",
                "One tap runs the exact search with <b>zero typos</b> and saves ~22 keystrokes. Apps you use every day — <b>Google</b>, <b>Amazon</b>, <b>YouTube</b>, and <b>Netflix</b> — use this exact experience. Ready to see how engineers build it?",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how search autocomplete helps everyday users before diving into the architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two jobs every autocomplete system must separate: Query vs Gather",
      scene: {
        kind: "auto-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Query (Read)",
            html: true,
            text:
              rpPill("Ultra-hot read path · 50K peak QPS", "warn") +
              rpFlow("GET /suggest?q=sys (every keystroke)", "Top 5 matches in JSON (< 50 ms p99)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>mind-reading barista</b> who already has the five most popular drinks starting with “es…” written on a cheat sheet right beside the register — they finish your sentence before you even say “espresso”!",
              ) +
              rpCard(
                "what",
                "What the Query (Read) path does",
                "Every time a user types a letter into the search box, the browser fires an <b>HTTP (Hypertext Transfer Protocol)</b> <code>GET /suggest?q=sys</code> call to our <b>API (Application Programming Interface)</b>. The server walks an in-memory <b>Trie</b> (prefix tree) in <b>RAM (Random Access Memory)</b> and returns a tiny <b>JSON (JavaScript Object Notation)</b> array of the top 5 most popular matching queries.",
              ) +
              rpCard(
                "why",
                "Why speed is everything here",
                "Humans notice lag above ~100 <b>ms (milliseconds)</b>, so our server <b>SLA (Service Level Agreement)</b> is under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> — even at <b>50,000 QPS (Queries Per Second)</b>. That means <b>zero disk DB (Database) reads</b> on the live typing path!",
              ),
          },
          {
            label: "2 · Gather (Write)",
            html: true,
            text:
              rpPill("Async write path · Batch rebuild", "info") +
              rpFlow("Sampled search logs → Aggregator", "Fresh Trie snapshot swapped into RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant manager tallying last week's receipts after closing time</b> to print a fresh “Top 5 Bestsellers” menu card for tomorrow — cashiers never pause the lunch line to recount sales!",
              ) +
              rpCard(
                "what",
                "What the Gather (Write) path does",
                "When users press Enter on a completed search, we append a lightweight log entry asynchronously (often sampling 1 in 100 queries). Offline aggregator workers sum up query frequencies, build a brand-new read-only <b>Trie</b> snapshot in the <b>DB (Database)</b>, and push it to Trie servers.",
              ) +
              rpCard(
                "good",
                "Why decoupling writes protects reads",
                "Suggestions do not need to update on every single click. Rebuilding the <b>Trie</b> offline and swapping a pointer in <b>RAM (Random Access Memory)</b> keeps the live Query path <b>100% lock-free</b> and blisteringly fast.",
              ),
          },
        ],
      },
      text: ["Compare Query (Read) and Gather (Write) to see why autocomplete keeps live typing 100% read-only and rebuilds rankings asynchronously."],
      learned: 1,
    }),

    base({
      short: "Scope & Trie",
      tag: "TECHNIQUE",
      title: "Size the keystroke load, then design an O(p) Top-K Trie in RAM",
      scene: {
        kind: "auto-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope, Sizing & Trie",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("Prefix match · Top 5 by frequency", "SLA: < 50 ms p99 · High availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>how many lanes and what speed limit</b> before paving a highway — five minutes of scoping keeps your design focused on the real bottleneck!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> match the beginning (prefix) of a query, return the <b>top 5 suggestions</b> ranked by historical search frequency, lowercase English text.<br/><b>Out of scope for MVP (Minimum Viable Product):</b> spell-checking typos, personalized per-user history, and multi-language scripts (we cover multi-language and filtering in Step 5!).<br/><b>Non-functional SLA (Service Level Agreement):</b> under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, high availability, and eventual consistency for new trends.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this framing",
                "Confirming “prefix-only, top 5, eventual freshness” immediately unlocks an in-memory <b>Trie</b> with offline batch updates.",
              ),
          },
          {
            label: "2 · 24K–50K QPS",
            html: true,
            text:
              rpPill("Traffic math · Every keystroke counts", "warn") +
              rpFlow("10M DAU × 10 searches × 20 chars = 2B/day", "~24K avg QPS · ~50K peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>spelling bee where the crowd shouts after every single letter</b> instead of waiting for the full word — typing one 4-word search fires 20 separate requests!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "• <b>Users:</b> 10 million <b>DAU (Daily Active Users)</b>.<br/>• <b>Searches per user:</b> ~10 searches/day → 100M searches/day.<br/>• <b>Keystrokes per search:</b> ~4 words × 5 characters = <b>20 characters</b> → <b>2 billion requests/day</b>.<br/>• <b>Average QPS (Queries Per Second):</b> 2B ÷ 86,400 s ≈ <b>24,000 QPS</b>.<br/>• <b>Peak QPS (2×):</b> plan for <b>~48,000–50,000 QPS</b> during busy hours.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "50,000 <b>QPS (Queries Per Second)</b> under <b>50 ms (milliseconds)</b> cannot hit a relational <code>LIKE 'sys%'</code> disk query — we need browser debouncing, edge caching, and an in-memory <b>Trie</b>.",
              ),
          },
          {
            label: "3 · 0.4 GB Storage",
            html: true,
            text:
              rpPill("Compact memory footprint", "ok") +
              rpFlow("20% new queries × 20 B ≈ 0.4 GB/day", "Hot Trie fits cleanly in < 10 GB RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>pocket dictionary compared to a video library</b> — even millions of short search phrases weigh only a few gigabytes, tiny enough to keep completely open in memory!",
              ) +
              rpCard(
                "what",
                "How big is the autocomplete dataset?",
                "• <b>New unique queries/day:</b> ~20% of 100M daily searches = <b>20 million new queries/day</b>.<br/>• <b>Average query size:</b> ~15–20 <b>B (bytes)</b> → <code>20M × 20 B ≈ 0.4 GB (gigabytes)/day</code>.<br/>• <b>One year of raw unique queries:</b> <code>0.4 GB × 365 ≈ 146 GB</code>.<br/>• <b>Pruned hot Trie:</b> keeping the top tens of millions of popular prefixes fits in <b>under 10 GB (gigabytes) of RAM (Random Access Memory)</b> — easily fitting on one machine or a small sharded cluster!",
              ) +
              rpCard(
                "good",
                "Huge architectural win",
                "Because the entire hot dataset fits in <b>RAM (Random Access Memory)</b>, we can serve lookups in ~1–2 <b>ms (milliseconds)</b> with zero disk seeks.",
              ),
          },
          {
            label: "4 · Trie Basics",
            html: true,
            text:
              rpPill("Core data structure · Prefix tree", "info") +
              rpFlow("Root → 's' → 'y' → 's' → subtree", "Walk prefix in O(p) steps", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>filing cabinet with nested letter tabs</b>: open drawer <code>S</code>, then folder <code>Y</code>, then subfolder <code>S</code> — words that share the prefix <code>sys</code> share the exact same path!",
              ) +
              rpCard(
                "what",
                "How a standard Trie works — and where it slows down",
                "A <b>Trie</b> (pronounced “try”) is a tree where each edge represents one character. Finding the node for prefix <code>sys</code> takes only <b>O(p)</b> steps (<code>p = 3</code>).<br/><b>The trap:</b> a basic Trie still has to traverse <i>every</i> child node beneath <code>sys</code> (<code>c</code> nodes) and sort them (<code>O(c log c)</code>) to find the top 5 — far too slow for a short prefix like <code>s</code> with millions of children!",
              ) +
              rpCard(
                "why",
                "What we optimize next",
                "Walking down to the prefix node is instant; scanning the entire subtree is the bottleneck. Next, we eliminate the subtree scan completely.",
              ),
          },
          {
            label: "5 · Top-K Cache",
            html: true,
            text:
              rpPill("The key optimization · O(p) total", "ok") +
              rpFlow("Store top-5 [(query, count)] at EVERY node", "Zero subtree scan · ~1–2 ms lookup", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sticking a <b>Post-it note with the 5 most popular folders on the outside of every cabinet drawer</b> — you never dig through the drawer; you read the sticky note and hand it straight back!",
              ) +
              rpCard(
                "what",
                "Precomputing Top-K suggestions at every Trie node",
                "During our offline Trie build, each node stores a tiny pre-sorted list of its <b>top 5 queries</b> (e.g., node <code>sys</code> stores <code>[system design, system update, system monitor, system check, system restore]</code>).<br/>Now a live read simply walks <code>p</code> pointers in <b>RAM (Random Access Memory)</b> and returns that node's cached array in <b>O(p)</b> time — zero traversal, zero sorting!",
              ) +
              rpCard(
                "bad",
                "Trade-off to mention in interviews",
                "Caching top-5 strings at every node uses extra <b>RAM (Random Access Memory)</b>, which is a classic <b>space-for-speed trade-off</b> — well worth it to hit our <b>50 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>.",
              ),
          },
          {
            label: "6 · Prefix Limit",
            html: true,
            text:
              rpPill("Bound lookup to O(1) time", "ok") +
              rpFlow("Cap prefix at 50 chars + lowercase/trim", "O(p) becomes O(1) · No abuse", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fast-food drive-thru intercom that ignores 10-minute essays</b> — nobody types a 500-character paragraph expecting autocomplete, so capping at 50 letters keeps the lane moving!",
              ) +
              rpCard(
                "what",
                "Why capping prefix length turns O(p) into O(1)",
                "Users rarely type more than a few words before clicking a suggestion. Capping autocomplete prefixes at <b>50 characters</b> means every Trie lookup takes at most 50 pointer hops — mathematically <b>O(1)</b> constant time! We also normalize input (lowercase, collapse extra spaces) so <code>\"  Sys \"</code> and <code>\"sys\"</code> hit the exact same cached node.",
              ) +
              rpCard(
                "good",
                "Bonus protection",
                "Rejecting or skipping autocomplete past 50 characters also shields Trie servers from accidental paste bombs and malicious long-string attacks.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 50K peak QPS sizing to an O(1) Top-K Trie in RAM",
        subtitle: "How keystroke math, memory sizing, and precomputed top-5 lists guarantee sub-50 ms lookups",
        chain: [
          "10M DAU (50K peak QPS)",
          "0.4 GB/day (< 10 GB Hot Trie)",
          "Prefix Tree (O(p) Walk)",
          "Top-5 Cached at Every Node",
          "50-Char Cap → O(1) Lookup",
        ],
        items: [
          {
            badge: "QPS",
            label: "24K average / 50K peak QPS (Queries Per Second)",
            detail: "Every keystroke triggers a request (~2B/day), making disk DB queries impossible under 50 ms.",
            tone: "warn",
          },
          {
            badge: "RAM",
            label: "0.4 GB/day raw · < 10 GB hot Trie",
            detail: "Short text phrases are compact enough to keep the entire hot prefix tree inside RAM (Random Access Memory).",
            tone: "ok",
          },
          {
            badge: "Top-K",
            label: "Precomputed Top-5 list on every node",
            detail: "Eliminates O(c log c) subtree traversal and sorting on live requests in exchange for modest extra RAM.",
            tone: "ok",
          },
          {
            badge: "Cap",
            label: "50-character prefix limit + normalization",
            detail: "Bounds every lookup to at most 50 hops (O(1)) and merges uppercase/whitespace duplicates cleanly.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to size 50K peak keystrokes/s and turn a slow prefix scan into a constant-time Top-K Trie in RAM."],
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
      show: ["users", "cdn", "lb", "api", "trie", "logs", "kafka", "agg", "db"],
      flows: [
        { from: "users", to: "cdn", kind: "lookup", count: 2, speed: 0.52, label: "hot 'a','we'" },
        { from: "users", to: "lb", kind: "request", count: 3, speed: 0.56, label: "GET /suggest" },
        { from: "lb", to: "api", kind: "request", count: 3, speed: 0.56 },
        { from: "api", to: "trie", kind: "lookup", count: 3, speed: 0.62, label: "top-5 RAM" },
        { from: "api", to: "logs", kind: "health", count: 1, speed: 0.35, label: "1% log" },
        { from: "logs", to: "kafka", kind: "health", count: 1, speed: 0.35 },
        { from: "kafka", to: "agg", kind: "health", count: 1, speed: 0.35, label: "counts" },
        { from: "agg", to: "db", kind: "request", count: 1, speed: 0.34, label: "snapshot" },
        { from: "db", to: "trie", kind: "response", count: 1, speed: 0.32, label: "swap" },
      ],
      badges: {
        trie: { text: "< 50 ms · RAM", tone: "good", icon: "key" },
      },
      explains: "trie",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Search Autocomplete Architecture — End to End",
          html: true,
          view: {
            explains: "trie",
            show: ["users", "cdn", "lb", "api", "trie", "logs", "kafka", "agg", "db"],
            flows: [
              { from: "users", to: "cdn", kind: "lookup", count: 2, speed: 0.52, label: "hot 'a','we'" },
              { from: "users", to: "lb", kind: "request", count: 3, speed: 0.56, label: "GET /suggest" },
              { from: "lb", to: "api", kind: "request", count: 3, speed: 0.56 },
              { from: "api", to: "trie", kind: "lookup", count: 3, speed: 0.62, label: "top-5 RAM" },
              { from: "api", to: "logs", kind: "health", count: 1, speed: 0.35, label: "1% log" },
              { from: "logs", to: "kafka", kind: "health", count: 1, speed: 0.35 },
              { from: "kafka", to: "agg", kind: "health", count: 1, speed: 0.35, label: "counts" },
              { from: "agg", to: "db", kind: "request", count: 1, speed: 0.34, label: "snapshot" },
              { from: "db", to: "trie", kind: "response", count: 1, speed: 0.32, label: "swap" },
            ],
            badges: {
              trie: { text: "< 50 ms · RAM", tone: "good", icon: "key" },
            },
          },
          text:
            rpPill("Live Blueprint · 50K peak keystrokes/sec", "info") +
            rpFlow("Read: Users → CDN / LB → App → Trie RAM", "Write: Logs → Kafka → Aggregator → DB → Swap", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>busy city bookstore</b>: sidewalk display racks (<b>CDN Edge</b>) hand out the top 1–2 letter bestsellers immediately, checkout lanes (<b>Load Balancer + App Servers</b>) read a pocket cheat sheet (<b>Trie Cache</b>) in milliseconds, while a back-office crew (<b>Logs → Kafka → Aggregator → Trie DB</b>) counts weekly receipts and prints a fresh cheat sheet overnight!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what trade-off or drawback</b> it brings.",
            ),
        },
        {
          id: "cdn",
          label: "2 · CDN",
          title: "CDN Edge — Serving Ultra-Hot 1–2 Character Prefixes Locally",
          html: true,
          view: {
            explains: "cdn",
            show: ["users", "cdn", "lb"],
            flows: [
              { from: "users", to: "cdn", kind: "lookup", count: 3, speed: 0.56, label: "q=a, q=we" },
              { from: "cdn", to: "lb", kind: "request", count: 1, speed: 0.4, label: "miss → origin" },
            ],
            captions: {
              cdn: "hot 1–2 char hits",
            },
          },
          text:
            rpPill("Edge Layer · Slash Origin QPS", "ok") +
            rpFlow("1–2 char prefix ('a', 'we', 'in')", "CDN Edge hit (~10 ms) · 1-hr TTL", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Placing <b>express kiosks at every subway entrance</b> stocking only the top 20 commuter coffees — most riders grab a cup in 10 seconds without ever walking to the main cafe!",
            ) +
            rpCard(
              "what",
              "Why we added a CDN (Content Delivery Network)",
              "Every single English search starts with one of just <b>26 single letters</b> (or <b>676 two-letter pairs</b>). Caching those tiny <b>JSON (JavaScript Object Notation)</b> responses at edge PoPs (Points of Presence) with <code>Cache-Control: max-age=3600</code> (1-hour <b>TTL (Time To Live)</b>) answers a huge chunk of 50K peak <b>QPS (Queries Per Second)</b> right next to the user.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Cached edge suggestions can be up to 1 hour stale until the <b>TTL (Time To Live)</b> expires (unless you trigger an explicit cache purge for a blocked or breaking term), and <b>CDN (Content Delivery Network)</b> caching works poorly for personalized per-user history.",
            ),
        },
        {
          id: "app",
          label: "3 · App",
          title: "Load Balancer & Stateless App Servers — Front Door & Routing",
          html: true,
          view: {
            explains: "api",
            show: ["users", "lb", "api"],
            flows: [
              { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "HTTPS" },
              { from: "lb", to: "api", kind: "request", count: 3, speed: 0.55, label: "GET /suggest" },
            ],
            captions: {
              lb: "TLS + rate limit",
              api: "stateless prefix API",
            },
          },
          text:
            rpPill("Compute Layer · Stateless Routing", "info") +
            rpFlow("Load Balancer (TLS + limits) → App Pool", "Normalize prefix → route to Trie shard", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>multi-lane airport security gate</b> (<b>Load Balancer</b>) feeding interchangeable ticket agents (<b>App Servers</b>) who tidy up your request and point it to the exact right lookup desk!",
            ) +
            rpCard(
              "what",
              "Why we added Load Balancer & Stateless App Servers",
              "The <b>Load Balancer</b> terminates <b>TLS (Transport Layer Security)</b>, blocks scraper bots with rate limits, and prevents any single node from becoming a <b>SPOF (Single Point of Failure)</b>. Stateless <b>App Servers</b> normalize prefixes (lowercase, trim, 50-char cap), apply safety blocklists, and route each prefix to the matching Trie shard.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds one extra network hop (~1–2 <b>ms (milliseconds)</b>) and requires strict timeouts so a slow Trie replica never ties up app worker threads.",
            ),
        },
        {
          id: "trie",
          label: "4 · Trie",
          title: "In-Memory Trie Cache — Sub-50 ms Top-5 Lookups",
          html: true,
          view: {
            explains: "trie",
            show: ["api", "trie", "db"],
            flows: [
              { from: "api", to: "trie", kind: "lookup", count: 3, speed: 0.62, label: "q=sys → top 5" },
              { from: "db", to: "trie", kind: "response", count: 1, speed: 0.34, label: "atomic swap" },
            ],
            captions: {
              trie: "top-5 cached · < 50 ms",
            },
          },
          text:
            rpPill("Speed Layer · O(1) Bounded Lookup", "ok") +
            rpFlow("Prefix 'sys' → 3 pointer hops in RAM", "Top-5 JSON array in ~1–2 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>open cheat sheet laminated on the desk</b>: every letter tab already has the top 5 answers printed right on it, and once a week someone slides a fresh laminated sheet underneath without stopping work!",
            ) +
            rpCard(
              "what",
              "Why we added an In-Memory Trie Cache",
              "Relational <b>DB (Database)</b> disk scans cannot survive <b>50,000 QPS (Queries Per Second)</b> under <b>50 ms (milliseconds)</b>. Storing the read-only <b>Trie</b> with precomputed top-5 lists in <b>RAM (Random Access Memory)</b> serves lookups in ~1–2 <b>ms (milliseconds)</b> with zero locks — and multiple read replicas scale reads horizontally.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>RAM (Random Access Memory)</b> is pricier than disk and volatile, and caching top-5 strings at every node multiplies memory usage. You also need double-buffering (extra RAM headroom) during an atomic snapshot swap.",
            ),
        },
        {
          id: "logs",
          label: "5 · Logs",
          title: "Sampled Query Logs — Capturing Real Searches Without Slowing Typing",
          html: true,
          view: {
            explains: "logs",
            show: ["api", "logs", "kafka"],
            flows: [
              { from: "api", to: "logs", kind: "health", count: 2, speed: 0.42, label: "1-in-100 log" },
              { from: "logs", to: "kafka", kind: "health", count: 2, speed: 0.42, label: "batch ship" },
            ],
            captions: {
              logs: "1% sampled · async",
            },
          },
          text:
            rpPill("Ingestion Layer · Off Critical Path", "warn") +
            rpFlow("Completed search → 1% sample log", "Zero impact on < 50 ms typing latency", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>TV ratings survey</b>: you do not need to install a meter in every single house on Earth — sampling 1 in 100 households still tells you the exact top 5 shows with 99% accuracy!",
            ) +
            rpCard(
              "what",
              "Why we added Sampled Query Logs",
              "Logging every single search synchronously would flood disk storage and slow down users. Instead, App Servers asynchronously record only <b>completed searches</b> (not partial keystrokes) and sample <b>1 in 100</b> (1%) — cutting log volume 100× while preserving accurate popularity rankings.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Heavy sampling can miss ultra-rare long-tail queries (those searched only 1–2 times a week), though those rarely belong in a global top-5 list anyway.",
            ),
        },
        {
          id: "agg",
          label: "6 · Aggregator",
          title: "Kafka Event Stream & Offline Aggregator — Turning Logs Into Frequencies",
          html: true,
          view: {
            explains: "agg",
            show: ["logs", "kafka", "agg", "db"],
            flows: [
              { from: "logs", to: "kafka", kind: "health", count: 2, speed: 0.44, label: "raw queries" },
              { from: "kafka", to: "agg", kind: "health", count: 2, speed: 0.44, label: "group + sum" },
              { from: "agg", to: "db", kind: "request", count: 2, speed: 0.42, label: "save Trie" },
            ],
            captions: {
              kafka: "buffered stream",
              agg: "weekly counts",
            },
          },
          text:
            rpPill("Analytics Layer · Batch Aggregation", "info") +
            rpFlow("Kafka stream → MapReduce / Spark job", "(query, weighted_frequency) → Trie build", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>conveyor belt (Kafka) feeding a sorting factory (Aggregator)</b> that counts millions of ballot slips every night and produces one clean Top-5 leaderboard!",
            ) +
            rpCard(
              "what",
              "Why we added Kafka & Aggregator Workers",
              "<b>Kafka</b> absorbs traffic bursts safely without dropping logs. Periodic <b>Aggregator</b> jobs (e.g., weekly for general web search, or hourly/streaming for news) clean, deduplicate, apply time-decay weights so recent searches rank higher, and compile the fresh <b>Trie</b> offline.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Batch aggregation introduces <b>freshness lag</b> (hours to a week for brand-new queries) and requires running a separate distributed compute pipeline (Spark/MapReduce) alongside your serving stack.",
            ),
        },
        {
          id: "db",
          label: "7 · DB",
          title: "Trie DB — Durable Versioned Snapshots & Instant Rollback",
          html: true,
          view: {
            explains: "db",
            show: ["agg", "db", "trie"],
            flows: [
              { from: "agg", to: "db", kind: "request", count: 2, speed: 0.42, label: "write v42" },
              { from: "db", to: "trie", kind: "response", count: 2, speed: 0.46, label: "load v42" },
            ],
            captions: {
              db: "versioned snapshots",
            },
          },
          text:
            rpPill("Persistence Layer · Snapshot Store", "info") +
            rpFlow("Serialized Trie v42 in DB / Object Store", "Trie servers load & swap (instant rollback)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Keeping <b>dated master blueprints in a fireproof vault</b>: if a newly printed map has a typo, you simply pull yesterday's verified blueprint out of the vault in 30 seconds!",
            ) +
            rpCard(
              "what",
              "Why we added a Trie DB (Database) / Snapshot Store",
              "<b>RAM (Random Access Memory)</b> is wiped if a Trie server reboots. Persisting serialized, versioned <b>Trie snapshots</b> in a document <b>DB (Database)</b> (like MongoDB) or key-value/object store lets new Trie replicas boot cleanly in seconds and roll back instantly if a bad build ships.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Storing multiple full Trie snapshots consumes extra disk space, and downloading a multi-gigabyte snapshot across dozens of Trie replicas simultaneously requires staggered rollouts so you do not saturate network bandwidth.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Search Autocomplete system diagram",
        subtitle: "Read path (< 50 ms) completely isolated from the async Gather & Rebuild pipeline",
        chain: [
          "Users (50K/s)",
          "CDN Edge (1–2 Chars)",
          "LB + Stateless App",
          "Trie Cache (RAM)",
          "Logs → Kafka → Aggregator",
          "Trie DB (Snapshots)",
        ],
        items: [
          {
            badge: "Edge",
            label: "CDN Edge + Browser Debounce",
            detail: "Debouncing waits 100–200 ms between keystrokes; CDN caches ultra-hot 1–2 char prefixes for 1 hour.",
            tone: "ok",
          },
          {
            badge: "Compute",
            label: "Load Balancer + Stateless App Servers",
            detail: "Terminates TLS, rate-limits bots, normalizes prefixes, filters blocked terms, and routes to Trie shards.",
            tone: "info",
          },
          {
            badge: "Speed",
            label: "In-Memory Trie Cache (< 50 ms p99)",
            detail: "Precomputed top-5 lists on every node serve O(1) bounded lookups in ~1–2 ms with zero read locks.",
            tone: "ok",
          },
          {
            badge: "Pipeline",
            label: "1% Sampled Logs → Kafka → Aggregator → Trie DB",
            detail: "Counts completed searches offline, persists versioned Trie snapshots, and swaps them atomically into RAM.",
            tone: "warn",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Six production layers that keep 50K keystrokes/s under 50 ms",
      scene: {
        kind: "auto-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Browser Debounce",
            html: true,
            text:
              rpPill("Layer 1 · Cut wasted traffic at the client", "ok") +
              rpFlow("Fast typing 's-y-s-t-e-m' (no pause)", "Wait 150 ms → send only 1 request!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>elevator waiting 2 seconds before closing its doors</b> — instead of making five separate trips for five people walking down the hall, it carries everyone in one smooth ride!",
              ) +
              rpCard(
                "what",
                "Browser debouncing + local prefix cache",
                "Sending an <b>HTTP (Hypertext Transfer Protocol)</b> request on every single millisecond of fast typing wastes bandwidth. <b>Debouncing</b> waits ~100–200 <b>ms (milliseconds)</b> after the user pauses before firing <code>GET /suggest</code>, and caching recent prefixes in browser <b>RAM (Random Access Memory)</b> means hitting Backspace costs <b>zero network calls</b>.",
              ) +
              rpCard(
                "good",
                "Instant load reduction",
                "Debouncing plus local browser caching trims live <b>QPS (Queries Per Second)</b> by <b>50–60%</b> before a single packet even leaves the user's laptop!",
              ),
          },
          {
            label: "2 · CDN Edge",
            html: true,
            text:
              rpPill("Layer 2 · Cache 1–2 char prefixes globally", "ok") +
              rpFlow("GET /suggest?q=a (26 letters · 676 pairs)", "CDN Edge hit (~10 ms) · 1-hr TTL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stocking <b>bottled water at every corner store</b> instead of shipping every bottle from a factory 1,000 miles away — the most common items are already two blocks from the customer!",
              ) +
              rpCard(
                "what",
                "Offloading top prefixes to a CDN (Content Delivery Network)",
                "Short prefixes like <code>a</code>, <code>s</code>, or <code>we</code> receive millions of identical requests every hour and change slowly. Setting <code>Cache-Control: public, max-age=3600</code> (1-hour <b>TTL (Time To Live)</b>) lets the <b>CDN (Content Delivery Network)</b> answer them ~10 <b>ms (milliseconds)</b> from the nearest city without touching your origin servers.",
              ) +
              rpCard(
                "why",
                "Why it pairs cleanly with Trie servers",
                "Origin servers now only handle deeper, more specific prefixes (3+ characters) — slashing both compute cost and tail latency.",
              ),
          },
          {
            label: "3 · Trie Servers",
            html: true,
            text:
              rpPill("Layer 3 · Read-only in-memory replicas", "ok") +
              rpFlow("App → Trie Server (RAM top-5)", "1–2 ms lookup · < 50 ms end-to-end p99", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring <b>ten librarians who each hold an identical pocket index card box</b> — ten visitors ask at the exact same second and nobody ever waits in line!",
              ) +
              rpCard(
                "what",
                "Horizontal scaling with read-only Trie replicas",
                "Because live queries never mutate the <b>Trie</b>, we can clone the exact same read-only Trie snapshot across dozens of stateless <b>Trie Servers</b> behind the <b>Load Balancer</b>. Every lookup walks at most 50 nodes in <b>RAM (Random Access Memory)</b> and returns the precomputed top-5 <b>JSON (JavaScript Object Notation)</b> payload in ~1–2 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Zero lock contention",
                "No read/write locks means predictable <b>p99 (99th percentile)</b> latency even during traffic spikes.",
              ),
          },
          {
            label: "4 · Sampled Logs",
            html: true,
            text:
              rpPill("Layer 4 · Async 1% query logging", "info") +
              rpFlow("100M daily searches → 1% sample (1M/day)", "Buffered in Kafka · 100× cheaper", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Tasting one spoonful from a well-stirred pot of soup</b> instead of drinking the whole cauldron — one spoonful tells you the exact flavor with a fraction of the effort!",
              ) +
              rpCard(
                "what",
                "Why we sample 1-in-100 completed searches",
                "Writing 2 billion keystrokes/day to disk would create a massive write bottleneck. Instead, App Servers log only <b>submitted searches</b> asynchronously to <b>Kafka</b> at a <b>1% sampling rate</b> (1 in 100). At 100 million daily searches, 1 million sampled rows/day still capture the top popular queries with high statistical accuracy.",
              ) +
              rpCard(
                "why",
                "Never block the user",
                "Logs are flushed in background batches, so even if <b>Kafka</b> slows down, live autocomplete latency never budges.",
              ),
          },
          {
            label: "5 · Weekly Rebuild",
            html: true,
            text:
              rpPill("Layer 5 · Zero-downtime snapshot swap", "ok") +
              rpFlow("Spark Aggregator → Trie DB (v42)", "Trie Server loads v42 → atomic pointer swap", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Building a brand-new stage set backstage</b> and sliding it out between scenes in half a second — the audience never sees carpenters hammering in the middle of the play!",
              ) +
              rpCard(
                "what",
                "How Trie updates happen with zero read downtime",
                "Updating individual Trie nodes in place while serving 50K <b>QPS (Queries Per Second)</b> would require locks and risk half-updated top-5 lists. Instead, offline <b>Aggregator</b> workers build a complete new <b>Trie</b> snapshot, save it to the <b>Trie DB (Database)</b>, and each Trie Server loads it into spare <b>RAM (Random Access Memory)</b> and atomically swaps its root pointer!",
              ) +
              rpCard(
                "good",
                "Instant safety net",
                "If snapshot <code>v42</code> contains a bug, flipping the pointer back to <code>v41</code> rolls back the entire fleet in seconds.",
              ),
          },
          {
            label: "6 · Trie Sharding",
            html: true,
            text:
              rpPill("Layer 6 · Scale past one machine's RAM", "warn") +
              rpFlow("Shard Map: ['s'] → Shard 1 · ['u'–'z'] → Shard 4", "Balanced RAM & QPS · Zero hot shards", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dividing a <b>26-letter encyclopedia into equal-weight volumes</b>: letter <code>S</code> gets its own thick book while tiny letters <code>U–Z</code> share one volume so no shelf collapses!",
              ) +
              rpCard(
                "what",
                "Frequency-balanced range sharding (not naive A–Z)",
                "If the Trie grows to 50–100 <b>GB (gigabytes)</b> and no longer fits on one server, shard it by prefix range. Never split evenly by alphabet (<code>a–m</code> vs <code>n–z</code>) because letters like <code>s</code> and <code>c</code> have 10× more queries than <code>x</code> and <code>z</code>. Use a lightweight <b>Shard Map Manager</b> based on historical prefix volume so every shard holds equal memory and traffic.",
              ) +
              rpCard(
                "good",
                "Single-shard lookup preserved",
                "App Servers check the cached Shard Map in <b>RAM (Random Access Memory)</b> and send each prefix to <b>exactly 1 Trie shard</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Six-layer production autocomplete architecture",
        subtitle: "How client debouncing, CDN edge caching, Trie replicas, async logs, and balanced sharding work together",
        chain: [
          "Browser Debounce (150 ms)",
          "CDN Edge (1–2 Chars)",
          "App + Shard Map",
          "Trie RAM Replicas (< 50 ms)",
          "1% Logs → Kafka → Spark",
          "DB Snapshot → Atomic Swap",
        ],
        items: [
          {
            badge: "Client",
            label: "150 ms Debounce + Local Cache",
            detail: "Cuts wasted mid-word requests by ~50–60% and serves Backspace edits with zero network calls.",
            tone: "ok",
          },
          {
            badge: "Edge",
            label: "CDN (Content Delivery Network) for 1–2 Chars",
            detail: "Serves the hottest 26–676 short prefixes globally in ~10 ms with a 1-hour TTL (Time To Live).",
            tone: "ok",
          },
          {
            badge: "Serve",
            label: "Sharded Read-Only Trie Replicas",
            detail: "Balanced prefix shards (e.g., 's' vs 'u–z') serve precomputed top-5 arrays in ~1–2 ms from RAM.",
            tone: "info",
          },
          {
            badge: "Update",
            label: "1% Sampled Logs → Offline Rebuild → Atomic Swap",
            detail: "Zero-lock Trie refreshes persisted as versioned snapshots in DB with instant rollback.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to layer browser debouncing, CDN edge caching, Trie replicas, 1% sampled logs, atomic rebuilds, and balanced sharding."],
      learned: 3,
    }),

    base({
      short: "Freshness & Scale",
      tag: "TECHNIQUE",
      title: "Four deep trade-offs interviewers probe on freshness, sharding, and safety",
      scene: {
        kind: "auto-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Freshness & Scale",
        moments: [
          {
            label: "1/4 · Batch vs Live",
            html: true,
            text:
              rpPill("Freshness vs simplicity trade-off", "warn") +
              rpFlow("Weekly batch (simple, cheap)", "Hybrid + streaming delta (breaking news in ~60 s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>city newspaper plus a breaking-news ticker</b>: the main paper prints cleanly once a day, while a tiny ticker strip at the bottom flashes sudden headlines in 60 seconds!",
              ) +
              rpCard(
                "what",
                "Weekly batch rebuilds vs real-time streaming updates",
                "• <b>Weekly batch rebuild:</b> cheapest and simplest — perfect for timeless queries like “weather” or “python list”.<br/>• <b>Real-time streaming (Kafka + Flink/Spark Streaming):</b> counts queries in sliding 5-minute windows so breaking news (like a sudden earthquake or sports final) surfaces in under a minute.<br/>• <b>Best hybrid:</b> keep the big stable Trie rebuilt weekly, and merge a tiny real-time trending Trie at query time!",
              ) +
              rpCard(
                "why",
                "Why the hybrid wins interviews",
                "You avoid mutating a 10 <b>GB (gigabytes)</b> Trie on every click while still catching viral events within seconds.",
              ),
          },
          {
            label: "2/4 · Range Sharding",
            html: true,
            text:
              rpPill("Preventing hot shards", "info") +
              rpFlow("Naive 'a–z' → 's' shard melts down", "Historical range map → balanced RAM & QPS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Assigning <b>wedding check-in tables by actual guest count</b> instead of A–M and N–Z — if half the family has last name Smith, table S gets three clerks while U–Z share one!",
              ) +
              rpCard(
                "what",
                "Why naive alphabetical sharding fails at scale",
                "English queries are wildly skewed: prefixes starting with <code>s</code>, <code>c</code>, or <code>p</code> carry far more entries and traffic than <code>q</code>, <code>x</code>, or <code>z</code>. A <b>Shard Map Manager</b> analyzes historical query logs and assigns variable-width ranges (e.g., <code>sa–sk</code>, <code>sl–sz</code>, and <code>u–z</code>) so every shard holds balanced <b>RAM (Random Access Memory)</b> and <b>QPS (Queries Per Second)</b>.",
              ) +
              rpCard(
                "good",
                "Bonus operational benefit",
                "When a shard gets hot over time, the Shard Manager splits just that single prefix range during the next offline rebuild — zero live migration!",
              ),
          },
          {
            label: "3/4 · Eviction & Filter",
            html: true,
            text:
              rpPill("Memory hygiene & content safety", "bad") +
              rpFlow("LRU pruning for cold queries", "Filter layer strips hate speech / PII instantly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>radio station with a 7-second bleep button plus a playlist trim</b>: old songs nobody requests get rotated off the shelf (<b>LRU</b>), and banned words get muted instantly before hitting the air!",
              ) +
              rpCard(
                "what",
                "LRU (Least Recently Used) pruning + live safety filtering",
                "• <b>Memory bounds:</b> apply <b>LRU (Least Recently Used)</b> eviction and minimum-frequency cutoffs during aggregation so one-off typos never bloat <b>RAM (Random Access Memory)</b>.<br/>• <b>Content filter layer:</b> place a fast blocklist filter between the <b>API (Application Programming Interface)</b> and <b>Trie</b> to strip hate speech, illegal content, or leaked <b>PII (Personally Identifiable Information)</b> immediately — then also scrub them from the next Trie snapshot asynchronously.",
              ) +
              rpCard(
                "why",
                "Why filter on the read path AND offline",
                "Waiting a week for the next batch rebuild to remove a harmful suggestion is unacceptable — the live filter blocks it in seconds!",
              ),
          },
          {
            label: "4/4 · Multi-Language",
            html: true,
            text:
              rpPill("Global localization & Unicode", "info") +
              rpFlow("UTF-8 Trie nodes + Country/Locale Tries", "Tokyo sees Japanese · London sees UK English", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stocking <b>separate local phrasebooks in Tokyo, Paris, and New York airports</b> instead of cramming every language on Earth into one giant unreadable binder!",
              ) +
              rpCard(
                "what",
                "Scaling autocomplete across languages and regions",
                "• <b>Unicode support:</b> store <b>UTF-8 (Unicode Transformation Format 8-bit)</b> characters (not just 26 ASCII letters) in Trie node hash maps so accented and non-Latin scripts work cleanly.<br/>• <b>Geo-partitioned Tries:</b> build separate Tries per <code>(language, country)</code> pair and host them on regional clusters near users — improving both relevance (local holidays, teams) and network latency!",
              ) +
              rpCard(
                "good",
                "Extra win for CDN",
                "Varying the <b>CDN (Content Delivery Network)</b> cache key by <code>(locale, prefix)</code> keeps regional 1–2 character hits ultra-fast.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four senior trade-offs: freshness, balanced sharding, safety, and i18n (internationalization)",
        subtitle: "How to handle breaking trends, skewed letters, harmful terms, and global users",
        chain: [
          "Batch + Live Trending Merge",
          "Balanced Range Shard Map",
          "LRU Prune + Live Filter",
          "UTF-8 + Regional Tries",
        ],
        items: [
          {
            badge: "Fresh",
            label: "Weekly Batch + Streaming Trending Delta",
            detail: "Keeps the main Trie lock-free while surfacing breaking news in under 60 seconds via a tiny live overlay.",
            tone: "warn",
          },
          {
            badge: "Shard",
            label: "Historical Frequency Range Sharding",
            detail: "Splits heavy prefixes like 'sa–sk' and 'sl–sz' while grouping 'u–z' so no single shard overloads.",
            tone: "info",
          },
          {
            badge: "Safety",
            label: "LRU (Least Recently Used) + Live Blocklist Filter",
            detail: "Drops stale long-tail noise and removes harmful or PII terms instantly before the next rebuild.",
            tone: "bad",
          },
          {
            badge: "Global",
            label: "UTF-8 Nodes + Per-Locale Regional Tries",
            detail: "Serves culturally relevant suggestions from the nearest region with fast CDN edge hits.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to weigh batch vs streaming freshness, balanced range sharding, LRU + safety filters, and multi-language Tries."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right autocomplete architecture for 4 real-world products",
      scene: {
        kind: "auto-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Global Web Search",
            html: true,
            text:
              rpPill("Best fit: CDN + Sharded Trie + Live Filter", "ok") +
              rpFlow("Debounce → CDN (1–2 chars) → Sharded RAM Trie", "< 50 ms p99 · Regional & filtered", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global airline departure board</b> updated per city, cached at every gate, and filtered by air-traffic control so millions of travelers see accurate flights in a blink!",
              ) +
              rpCard(
                "what",
                "Why Global Web Search needs the full stack",
                "At tens of thousands of <b>QPS (Queries Per Second)</b> across dozens of languages, combine browser debouncing, <b>CDN (Content Delivery Network)</b> edge caching for 1–2 character prefixes, frequency-balanced <b>Trie</b> shards in <b>RAM (Random Access Memory)</b> per locale, a live safety blocklist filter, and a weekly batch + streaming trending overlay.",
              ) +
              rpCard(
                "good",
                "Why it scales cleanly",
                "Every hot prefix is served in ~1–15 <b>ms (milliseconds)</b> with zero disk seeks and zero read/write locks.",
              ),
          },
          {
            label: "E-Commerce Store",
            html: true,
            text:
              rpPill("Best fit: Product Trie / Elasticsearch + Stock Boost", "info") +
              rpFlow("Prefix 'runn…' → rank by purchases & in-stock", "Higher conversion · No dead-end items", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>shoe-store clerk who only suggests sneakers actually in your size on the back rack</b> — never teasing you with a sold-out pair!",
              ) +
              rpCard(
                "what",
                "How E-Commerce autocomplete differs from web search",
                "A store's catalog is smaller (millions of SKUs (Stock Keeping Units), not billions of web queries), but <b>ranking by purchase conversion, category, and live inventory</b> matters more than raw search count. Use an in-memory <b>Trie</b> or Elasticsearch edge-ngram (prefix-sliced) index refreshed from catalog/inventory events so out-of-stock products drop out automatically.",
              ) +
              rpCard(
                "why",
                "When to switch from Trie to Elasticsearch",
                "Choose Elasticsearch when shoppers need <b>typo tolerance (fuzzy matching)</b> and multi-word middle-of-title matching (“wireless noise headphones”).",
              ),
          },
          {
            label: "Breaking News / Social",
            html: true,
            text:
              rpPill("Best fit: Streaming Aggregator + Decay Weights", "warn") +
              rpFlow("Kafka → Flink 5-min window → Trending Overlay", "Viral topics appear in < 60 seconds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live stadium scoreboard</b> that prioritizes points scored in the last 2 minutes over last season's averages!",
              ) +
              rpCard(
                "what",
                "Why social & news apps cannot wait for weekly batches",
                "On X, Reddit, or news portals, a breaking event can go from 0 to 100,000 searches in two minutes. Pair a stable base <b>Trie</b> with a real-time streaming pipeline (<b>Kafka</b> + Flink/Spark Streaming) using <b>exponential time-decay weights</b> so fresh spikes outrank stale historical counts within 60 seconds.",
              ) +
              rpCard(
                "bad",
                "Watch out for spam attacks",
                "Add per-user/IP deduplication in the streaming window so a botnet cannot hijack trending suggestions by spamming one phrase.",
              ),
          },
          {
            label: "IDE / Code Search",
            html: true,
            text:
              rpPill("Best fit: Local In-Memory Trie + Fuzzy Match", "ok") +
              rpFlow("Keystroke → Local RAM index (0 ms network)", "Sub-10 ms offline · Context-aware", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your <b>own handwritten cheat sheet right beside your keyboard</b> — you do not call a remote call center to check the name of a variable in the file you are already editing!",
              ) +
              rpCard(
                "what",
                "Why IDE (Integrated Development Environment) autocomplete runs locally",
                "Codebases have thousands to millions of symbols (not billions of global users), and developers expect <b>sub-10 ms (milliseconds)</b> feedback even on an airplane with no Wi-Fi. Keep a lightweight in-memory <b>Trie</b> + subsequence fuzzy matcher right inside the local language server — zero <b>CDN (Content Delivery Network)</b>, zero <b>Load Balancer</b>, zero network hop!",
              ) +
              rpCard(
                "good",
                "Senior signal in interviews",
                "Recognizing when a problem does <i>not</i> need a distributed cluster shows real engineering judgment.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how Search Autocomplete adapts across Global Web Search, E-Commerce, Breaking News, and Local IDEs."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "auto-interview",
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
              rpFlow("50K peak QPS · < 50 ms p99 · < 10 GB Hot Trie", "Debounce + CDN + Top-5 Trie RAM + Async Rebuild", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining a busy bookstore in four sentences</b>: wait a beat before asking (debounce), grab 1–2 letter bestsellers at the door (CDN), read a laminated Top-5 cheat sheet at the desk (Trie in RAM), and reprint it overnight from sampled receipts!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Search Autocomplete is ultra read-heavy — around 24K average and 50K peak <b>QPS (Queries Per Second)</b> with a strict sub-50 <b>ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>. I split it into two isolated paths. On the live Query path, browser debouncing cuts wasted keystrokes, a <b>CDN (Content Delivery Network)</b> caches ultra-hot 1–2 character prefixes, and stateless <b>API (Application Programming Interface)</b> servers query read-only in-memory <b>Trie</b> replicas where every node caches its top-5 queries (capped at 50 characters for O(1) lookups in <b>RAM (Random Access Memory)</b>). On the async Gather path, we log a 1% sample of completed searches to Kafka, aggregate frequencies offline, store versioned Trie snapshots in the <b>DB (Database)</b>, and atomically swap them into RAM with zero read locks.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Every layer maps cleanly to latency, throughput, or freshness without over-engineering.",
              ),
          },
          {
            label: "Q1 · Sub-50 ms",
            html: true,
            text:
              rpPill("Follow-up 1 · Latency budget", "ok") +
              rpFlow("Debounce + CDN + O(1) Top-5 Trie in RAM", "Zero disk DB reads · ~1–2 ms server time", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pre-packing the 5 most popular snacks in grab-and-go bags</b> right on the counter — nobody ever walks to the warehouse or sorts through crates while the customer waits!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To stay under 50 <b>ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, I eliminate every slow operation from the typing path: first, debounce ~150 ms and cache recent prefixes in the browser; second, serve 1–2 character prefixes from a <b>CDN (Content Delivery Network)</b> close to the user; third, keep the <b>Trie</b> entirely in <b>RAM (Random Access Memory)</b> with precomputed top-5 lists stored directly on every node and cap prefixes at 50 chars so lookups take O(1) (~1–2 ms) with zero subtree scans and zero disk <b>DB (Database)</b> hits.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Running <code>SELECT ... WHERE query LIKE 'sys%' ORDER BY count DESC LIMIT 5</code> directly against a relational database on every keystroke.",
              ),
          },
          {
            label: "Q2 · Hot Updates",
            html: true,
            text:
              rpPill("Follow-up 2 · Zero-lock Trie refresh", "info") +
              rpFlow("Offline rebuild → DB Snapshot → Atomic pointer swap", "Zero read locks · Instant rollback", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sliding a freshly printed menu underneath the glass tabletop</b> in one quick motion — diners keep reading without ever seeing a half-erased page!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I never mutate the live <b>Trie</b> in place on every search — updating a leaf requires recalculating top-5 lists all the way up to the root, which would lock out reads. Instead, we log 1% of completed searches asynchronously to Kafka, rebuild a brand-new immutable Trie snapshot offline, persist it in the <b>DB (Database)</b>, and have each Trie server download it into spare <b>RAM (Random Access Memory)</b> and perform an atomic root-pointer swap. Reads never block, and rollback is instant.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand why read-heavy in-memory structures favor immutable snapshots over fine-grained write locks.",
              ),
          },
          {
            label: "Q3 · Hot Prefix",
            html: true,
            text:
              rpPill("Follow-up 3 · Scaling Trie RAM horizontally", "warn") +
              rpFlow("Skewed 's' vs 'z' → Historical Shard Map", "Balanced RAM & QPS · 1 shard per lookup", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Splitting a library's card catalog by actual drawer weight</b> rather than equal letter counts — letter S gets two dedicated cabinets while U through Z share one!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When the <b>Trie</b> outgrows a single machine's <b>RAM (Random Access Memory)</b>, naive A–Z sharding fails because prefixes like <code>s</code> and <code>c</code> are 10× heavier than <code>x</code> and <code>z</code>. Instead, I use a <b>Shard Map Manager</b> driven by historical prefix distribution — for example, splitting <code>sa–sk</code> and <code>sl–sz</code> across separate shards while grouping <code>u–z</code> onto one shard. App servers cache this tiny map in RAM so every lookup still hits exactly one shard, and we apply <b>LRU (Least Recently Used)</b> pruning to keep cold long-tail noise out of memory.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Proposing 26 fixed shards (one per letter A–Z) without noticing severe hot-shard skew.",
              ),
          },
          {
            label: "Q4 · Bad Words",
            html: true,
            text:
              rpPill("Follow-up 4 · Two-layer safety & privacy", "bad") +
              rpFlow("Offline filter + Real-time blocklist", "Safe suggestions · Instant legal takedowns", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Proofreading a menu before printing it</b> (offline filter) <i>plus</i> keeping a <b>black marker at the host stand</b> to cross out an item instantly if something goes wrong today!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I use a two-layer safety defense. First, during the offline batch <b>Trie</b> build, we enforce k-anonymity (only include queries typed by many distinct users so private names or emails never leak) and strip known profanity or <b>PII (Personally Identifiable Information)</b>. Second, we run a lightweight real-time <b>Filter Layer</b> right in front of the Trie serving path so legal or trust-and-safety teams can suppress a newly harmful term immediately without waiting for the next hourly rebuild.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus senior signal",
                "Also mention regional/language blocklists and audit logging for urgent takedown requests.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Search Autocomplete pitch and all 4 interview follow-up questions on sub-50 ms speed, zero-lock updates, breaking news, and hot shards."],
      learned: 5,
    }),
  ],
};
