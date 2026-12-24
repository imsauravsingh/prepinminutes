import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Gaming Leaderboard — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · End-user intro: The Pain, Win a Match, Live Jump, Rival Alert
 *   2 Core Design         · Score Update (Write) vs Rank & Top-10 (Read)
 *   3 Scope & Sorted Set  · Scope, 5M DAU · 2.5K QPS, 650 MB RAM, Why SQL Fails, Redis Sorted Set, O(log N) Commands
 *   4 System Diagram      · Interactive isometric flow — why each box exists & its trade-off
 *   5 Full Architecture   · Server-Side Scoring, Redis ZINCRBY, Top-10 & Around Me, Profile Cache, HA & Failover, Rebuild from SQL
 *   6 Scale & Fairness    · Fixed Sharding, Hash Sharding, Tie-Breaking, Anti-Cheat & Seasons
 *   7 Scenarios           · Global Live Board, Friends Leaderboard, Massive 500M Sharded, Monthly Season Reset
 *   8 Interview           · Full flow, Q1 · Why Not SQL, Q2 · 500M Players, Q3 · Redis Crashes, Q4 · Tie-Breaking
 *
 * Sizing numbers: 5M DAU (25M MAU), ~50 writes/s avg (~250 peak), ~500 reads/s avg (~2.5K peak),
 * ~25M monthly players × ~26 B ≈ ~650 MB in Redis RAM (fits comfortably in one 4–8 GB node with replicas).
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

export const gamingLeaderboardLesson: Lesson = {
  slug: "gaming-leaderboard",
  title: "Design a Gaming Leaderboard",
  subtitle:
    "Design a real-time gaming leaderboard for 5M DAU (Daily Active Users): handle 2,500 peak QPS (Queries Per Second), rank millions of players in O(log N) using Redis Sorted Sets in RAM (Random Access Memory), shard to 500M players, and survive failover.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    {
      id: "players",
      label: "Players",
      caption: "5M DAU · 2.5K/s",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 0.94,
    },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + routing", shape: "hex", color: "lb", icon: "route", u: 4.8, v: 4, size: 0.92 },
    { id: "game", label: "Game\nService", sub: "verify wins", shape: "hex", color: "server", icon: "server", u: 9.8, v: 0.2, size: 0.94 },
    { id: "board", label: "Leaderboard\nService", sub: "rank & top-10", shape: "hex", color: "server", icon: "server", u: 9.8, v: 7.8, size: 0.96 },
    { id: "redis", label: "Redis\nPrimary", sub: "Sorted Set", shape: "hex", color: "cache", icon: "key", u: 15.2, v: 3.4, size: 0.94 },
    { id: "replica", label: "Read\nReplicas", sub: "top-10 reads", shape: "hex", color: "cache", icon: "layers", u: 15.2, v: -2.2, size: 0.88 },
    { id: "cache", label: "Profile\nCache", sub: "names & avatars", shape: "hex", color: "dns", icon: "globe", u: 15.2, v: 9.4, size: 0.88 },
    { id: "db", label: "SQL\nDatabase", sub: "users + scores", shape: "cyl", color: "db", icon: "db", u: 20.6, v: 3.4, size: 0.9 },
    { id: "archive", label: "Season\nArchive", sub: "monthly history", shape: "cyl", color: "cdn", icon: "db", u: 20.6, v: 9.4, size: 0.86 },
  ],
  links: [
    { a: "players", b: "lb" },
    { a: "lb", b: "game", via: [[7.3, 4], [7.3, 0.2]] },
    { a: "lb", b: "board", via: [[7.3, 4], [7.3, 7.8]] },
    { a: "game", b: "board" },
    { a: "board", b: "redis", via: [[12.6, 7.8], [12.6, 3.4]] },
    { a: "board", b: "replica", via: [[12.6, 7.8], [12.6, -2.2]] },
    { a: "redis", b: "replica", dash: true },
    { a: "board", b: "cache", via: [[12.6, 7.8], [12.6, 9.4]] },
    { a: "game", b: "db", via: [[18.0, 0.2], [18.0, 3.4]] },
    { a: "redis", b: "db", dash: true },
    { a: "db", b: "archive", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Separate real-time Score Updates (Writes) from Top-10 and Player Rank (Reads) and size 5M DAU (Daily Active Users) into ~650 MB of Redis RAM",
    "Understand why relational SQL (Structured Query Language) ORDER BY slows down at millions of rows while Redis Sorted Sets run in O(log N)",
    "Design server-side score validation, read replicas, profile caching, HA (High Availability) failover, and full leaderboard rebuilds from SQL",
    "Scale past a single Redis node using fixed score-range sharding vs hash sharding, composite tie-breaking, and monthly season resets",
    "Deliver a crisp 30-second leaderboard pitch and ace senior interview follow-ups on SQL limits, 500M-player scale, Redis crashes, and ties",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a live gaming leaderboard does for everyday players",
      scene: {
        kind: "lb-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · Player view", "bad") +
              rpFlow("Your score: 1,420 pts (#42)", "No live podium · No idea who is #1", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a 5K race alone with a stopwatch — you see your time, but you have <b>no clue if you finished 2nd or 200th</b> compared to your friends!",
              ) +
              rpCard(
                "what",
                "Why games need a live leaderboard",
                "Look at the phone on the right: seeing only your own raw points (<b>1,420 pts</b>) feels flat and lonely. Players want to know where they stand, who holds the #1 crown, and whether they just beat their friends. Press <b>Next</b> or tap <b>+250 pts Combo ★</b>!",
              ),
          },
          {
            label: "2 · Win a Match",
            html: true,
            text:
              rpPill("Player action · Match finished", "info") +
              rpFlow("Win a match (+250 pts Combo)", "Score jumps 1,420 → 1,670 pts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Scoring a strike at a bowling alley — the overhead screen lights up with stars and adds your new points before you even sit back down!",
              ) +
              rpCard(
                "what",
                "What happens the moment you win",
                "You finish a match on the left phone and trigger a <b>+250 pts Combo</b> star burst. Your total climbs from <b>1,420</b> to <b>1,670 pts</b> right away — try switching between <b>Racing</b>, <b>Trivia</b>, and <b>Battle</b>, or tap <b>+100 pts Win</b> and <b>+250 pts Combo ★</b>!",
              ),
          },
          {
            label: "3 · Live Jump",
            html: true,
            text:
              rpPill("Instant payoff · Rank updated", "ok") +
              rpFlow("1,670 pts synced live", "Rank jumped #42 → #3 onto the podium!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>magnetic scoreboard on a wall</b> where your nameplate rockets straight up onto the bronze trophy podium the second your match ends!",
              ) +
              rpCard(
                "what",
                "Why instant ranking feels so addictive",
                "Look at the leaderboard phone on the right: you didn't have to wait until midnight for a daily refresh. Your <b>YOU</b> card immediately jumps <b>#42 → #3 🥉</b> onto the trophy podium — that instant feedback keeps players coming back for one more round.",
              ),
          },
          {
            label: "4 · Rival Alert",
            html: true,
            text:
              rpPill("Friendly competition · Nearby rivals", "warn") +
              rpFlow("#2 Leo (1,720) vs #3 You (1,670)", "Only 50 pts to pass Leo for #2!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Seeing the runner <b>just two steps ahead of you</b> near the finish line — you don't care about the world record, you just want to pass your friend!",
              ) +
              rpCard(
                "what",
                "Friends Only vs Global Top",
                "Toggle <b>Friends Only</b> and <b>Global Top</b> on the left phone, or tap <b>+100 pts Win</b> and <b>+250 pts Combo ★</b> to pass Leo and overtake Maya for the <b>#1 👑 Crown</b>! Apps like <code>Fortnite</code>, <code>Clash Royale</code>, <code>Duolingo</code>, and <code>Strava</code> use this exact loop.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see what a live gaming leaderboard does for everyday players before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two jobs every real-time gaming leaderboard must nail: Score Updates vs Rank Reads",
      scene: {
        kind: "lb-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Score Update (Write)",
            html: true,
            text:
              rpPill("Trusted write path · ~250 peak QPS", "info") +
              rpFlow("POST /v1/scores (server-verified win)", "ZINCRBY + SQL audit row (< 10 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>official tournament referee</b> walking over to the scoreboard after every match to add 1 point — players never touch the chalk themselves, so nobody can secretly write 999,999!",
              ) +
              rpCard(
                "what",
                "What the Score Update (Write) path does",
                "When a player wins a match, the <b>Game Service</b> (not the player's phone!) verifies the win and calls our internal <b>API (Application Programming Interface)</b> <code>POST /v1/scores</code>. We update the live score in <b>Redis</b> and record a durable row in the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> so points are never lost.",
              ) +
              rpCard(
                "good",
                "Why writes must be both fast and tamper-proof",
                "At 5M <b>DAU (Daily Active Users)</b> playing ~2 matches/day with a 50% win rate (~1 winning match/day), writes average ~50 <b>QPS (Queries Per Second)</b> and peak around <b>~250 QPS</b>. The real challenge is keeping ranks sorted instantly after every single update while blocking cheaters.",
              ),
          },
          {
            label: "2 · Rank & Top-10 (Read)",
            html: true,
            text:
              rpPill("Hot read path · 10:1 read-heavy", "warn") +
              rpFlow("GET /v1/scores & GET /v1/scores/{user}", "Top-10 + player rank + ±4 neighbors (< 50 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Glancing at a <b>giant stadium jumbotron</b> right after crossing the finish line: you immediately see the top 10 champions AND your own exact place with the four runners right ahead and behind you!",
              ) +
              rpCard(
                "what",
                "What the Rank & Top-10 (Read) path does",
                "Players open the leaderboard screen constantly — after matches, on app launch, and during tournaments. Our <b>HTTP (Hypertext Transfer Protocol)</b> <b>API (Application Programming Interface)</b> answers two queries: <b>Top-10 Global</b> (<code>GET /v1/scores</code>) and <b>My Rank ± 4 Neighbors</b> (<code>GET /v1/scores/{user_id}</code>), returning clean <b>JSON (JavaScript Object Notation)</b> with display names and avatars.",
              ) +
              rpCard(
                "why",
                "Why real-time rank reads drive the data structure",
                "Reads average ~500 <b>QPS (Queries Per Second)</b> and spike to <b>~2,500 QPS</b> during peak evenings. Meeting a <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b> under <b>50 ms (milliseconds)</b> requires an in-memory structure that stays sorted at all times.",
              ),
          },
        ],
      },
      text: ["Click Score Update (Write) and Rank & Top-10 (Read) to see why a real-time leaderboard needs an always-sorted in-memory engine."],
      learned: 1,
    }),

    base({
      short: "Scope & Sorted Set",
      tag: "TECHNIQUE",
      title: "Size 5M DAU first, see why SQL stalls, and unlock Redis Sorted Sets",
      scene: {
        kind: "lb-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope, Sizing & Sorted Set",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("Top-10 + User Rank + ±4 Neighbors", "Real-time · < 50 ms p99 · Monthly reset", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on the <b>rules of a league before kickoff</b>: how many players compete, whether standings reset every month, and how fast the scoreboard must refresh!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> display Top-10 players, show a specific player's exact rank and ±4 surrounding players, update scores in real time when a player wins (+1 point), and start a fresh leaderboard each month.<br/><b>Non-functional SLA (Service Level Agreement):</b> real-time updates visible in under <b>1 second</b>, read latency under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, and <b>HA (High Availability)</b>.",
              ) +
              rpCard(
                "why",
                "Why clarifying scope wins interviews",
                "Asking about monthly resets and real-time rank expectations immediately tells you the exact memory ceiling and why batch cron jobs will not cut it.",
              ),
          },
          {
            label: "2 · 5M DAU · 2.5K QPS",
            html: true,
            text:
              rpPill("Traffic math · 10:1 read ratio", "warn") +
              rpFlow("5M DAU × ~1 win/day → ~50 W/s (250 peak)", "Reads (10×) → ~500 avg · 2,500 peak R/s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live race results tent</b>: one runner crosses the finish line every few milliseconds, while ten spectators check the standings board for every single finish!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "Assume <b>5M DAU (Daily Active Users)</b> and <b>25M monthly active players</b>:<br/>• <b>Score writes:</b> if each daily player averages ~1–5 winning matches/day, 5M ÷ 86,400 s ≈ <b>~50 QPS (Queries Per Second)</b> average, and <b>~250 QPS</b> at 5× evening peak.<br/>• <b>Leaderboard reads:</b> players check standings ~10× more often than they win → <b>~500 QPS</b> average and <b>~2,500 QPS</b> at peak.",
              ) +
              rpCard(
                "good",
                "What these numbers decide",
                "2,500 peak <b>QPS (Queries Per Second)</b> is very friendly for an in-memory store like <b>Redis</b> (which handles 50,000+ ops/s per node), so our bottleneck is not raw traffic — it is <b>O(N log N) sorting cost</b> if we pick the wrong database!",
              ),
          },
          {
            label: "3 · 650 MB RAM",
            html: true,
            text:
              rpPill("Memory sizing · Fits on 1 node", "ok") +
              rpFlow("25M monthly players × ~26 B", "≈ 650 MB raw · ~1.3 GB with overhead", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Realizing that the entire phonebook of a giant city <b>fits comfortably on a single pocket flash drive</b> — you do not need a warehouse of servers just to hold IDs and scores!",
              ) +
              rpCard(
                "what",
                "Why 25M players easily fit in Redis RAM (Random Access Memory)",
                "• <b>Per-entry size:</b> <code>user_id</code> (24-char string ≈ 24 <b>B (bytes)</b>) + 16-bit/64-bit score (2–8 <b>B (bytes)</b>) ≈ <b>26–32 B (bytes)</b>.<br/>• <b>Raw data:</b> 25M monthly players × 26 <b>B (bytes)</b> ≈ <b>650 MB (megabytes)</b>.<br/>• <b>Skip-list &amp; hash overhead (~2×):</b> ~<b>1.3 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> — easily fits on a single modest 8 <b>GB (gigabytes)</b> Redis primary with read replicas!",
              ) +
              rpCard(
                "why",
                "Key design insight",
                "Store <b>only</b> <code>user_id</code> and <code>score</code> inside the Sorted Set — never bulky avatars or bios — so memory stays tiny and fast.",
              ),
          },
          {
            label: "4 · Why SQL Fails",
            html: true,
            text:
              rpPill("Bottleneck · Full-table rank scan", "bad") +
              rpFlow("SELECT COUNT(*) WHERE score > my_score", "Scans millions of rows → 10+ seconds!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking a school principal to <b>count every single student with a higher grade than yours across 5 million report cards</b> every time someone asks “What is my rank?”!",
              ) +
              rpCard(
                "what",
                "Why a relational SQL (Structured Query Language) DB (Database) stalls",
                "Running <code>SELECT user_id, score FROM scores ORDER BY score DESC LIMIT 10</code> with an index can fetch Top-10 reasonably fast, <b>but finding a random player's rank</b> (<code>RANK() OVER (ORDER BY score DESC)</code> or <code>COUNT(*) WHERE score &gt; X</code>) forces the <b>DB (Database)</b> to scan millions of rows on every query — taking <b>seconds</b> when scores update 250 times/sec!",
              ) +
              rpCard(
                "bad",
                "Why SQL still stays in the architecture",
                "Relational <b>SQL (Structured Query Language)</b> is slow for live ranking, but it is <b>great for durability</b> (storing user profiles and permanent match history). We pair SQL for truth with Redis for real-time speed.",
              ),
          },
          {
            label: "5 · Redis Sorted Set",
            html: true,
            text:
              rpPill("Hero data structure · ZSET", "ok") +
              rpFlow("Hash Table (user → score) + Skip List (sorted)", "O(1) score lookup + O(log N) rank!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>express subway map paired with an alphabetical index</b>: the index jumps straight to your name in 1 step, and express skip-stops leap across millions of sorted scores in ~25 hops!",
              ) +
              rpCard(
                "what",
                "How a Redis Sorted Set works under the hood",
                "A <b>Redis Sorted Set (ZSET)</b> combines <b>two structures in RAM (Random Access Memory)</b>:<br/>• <b>Hash Table:</b> maps <code>user_id → score</code> in <b>O(1)</b>.<br/>• <b>Skip List:</b> a multi-level sorted linked list with span counts on every level so inserting, updating, or finding a player's exact rank among 25 million entries takes only <b>O(log N)</b> (~25 pointer hops, under <b>1 ms (millisecond)</b>!).",
              ) +
              rpCard(
                "good",
                "Why it beats plain trees and arrays",
                "Skip lists are simpler to rebalance than red-black trees, keep range scans (<code>Top-10</code> and <code>±4 neighbors</code>) contiguous and blazing fast, and run natively inside Redis.",
              ),
          },
          {
            label: "6 · O(log N) Commands",
            html: true,
            text:
              rpPill("4 commands power the whole app", "ok") +
              rpFlow("ZINCRBY · ZREVRANGE · ZREVRANK", "All under ~1–2 ms at 25M players", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>four magic buttons on a scoreboard remote</b>: add points, show top 10, find my exact rank, and peek at the four players right above and below me!",
              ) +
              rpCard(
                "what",
                "The exact Redis commands our Leaderboard Service runs",
                "• <b>Update score:</b> <code>ZINCRBY board:2026-03 1 user_42</code> → O(log N).<br/>• <b>Top-10 players:</b> <code>ZREVRANGE board:2026-03 0 9 WITHSCORES</code> → O(log N + 10).<br/>• <b>My exact rank:</b> <code>ZREVRANK board:2026-03 user_42</code> → O(log N) (0-indexed).<br/>• <b>±4 neighbors:</b> <code>ZREVRANGE board:2026-03 (rank-4) (rank+4) WITHSCORES</code> → O(log N + 9).",
              ) +
              rpCard(
                "good",
                "Zero full-table scans ever",
                "Even with 25 million players in the monthly set, every single command finishes in roughly <b>1–2 ms (milliseconds)</b>!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 5M DAU sizing to O(log N) Redis Sorted Set commands",
        subtitle: "How traffic, memory math, and skip-list mechanics lock in the core data structure",
        chain: [
          "5M DAU (25M Monthly)",
          "250 Peak W/s · 2.5K R/s",
          "~650 MB in Redis RAM",
          "SQL Rank Scans Stall",
          "Redis ZSET O(log N)",
        ],
        items: [
          {
            badge: "QPS",
            label: "250 peak writes/s vs 2,500 peak reads/s",
            detail: "10:1 read-heavy live scoreboard where every write must immediately update global rankings.",
            tone: "warn",
          },
          {
            badge: "RAM",
            label: "~650 MB raw (~1.3 GB with overhead)",
            detail: "25M monthly user_id + score pairs fit effortlessly inside a single Redis primary node.",
            tone: "ok",
          },
          {
            badge: "SQL",
            label: "Why relational ORDER BY / RANK() fails",
            detail: "Counting higher-scoring rows across millions of records causes multi-second table scans.",
            tone: "bad",
          },
          {
            badge: "ZSET",
            label: "Hash Table + Skip List in O(log N)",
            detail: "ZINCRBY, ZREVRANGE, and ZREVRANK answer every leaderboard query in ~1–2 ms.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 5M DAU, prove why SQL rank queries stall, and see how Redis Sorted Sets run in O(log N)."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every component exists & what trade-off it brings",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["players", "lb", "game", "board", "redis", "replica", "cache", "db", "archive"],
      flows: [
        { from: "players", to: "lb", kind: "request", count: 3, speed: 0.55, label: "HTTPS" },
        { from: "lb", to: "game", kind: "request", count: 1, speed: 0.48, label: "win event" },
        { from: "lb", to: "board", kind: "lookup", count: 3, speed: 0.55, label: "GET top-10" },
        { from: "game", to: "board", kind: "request", count: 1, speed: 0.45, label: "+1 pt" },
        { from: "board", to: "redis", kind: "request", count: 1, speed: 0.5, label: "ZINCRBY" },
        { from: "board", to: "replica", kind: "lookup", count: 3, speed: 0.58, label: "ZREVRANGE" },
        { from: "board", to: "cache", kind: "lookup", count: 2, speed: 0.52, label: "profiles" },
        { from: "game", to: "db", kind: "health", count: 1, speed: 0.36, label: "audit row" },
        { from: "db", to: "archive", kind: "health", count: 1, speed: 0.28, label: "monthly" },
      ],
      captions: {
        redis: "Sorted Set · ~1 ms",
        archive: "past seasons",
      },
      explains: "db",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Gaming Leaderboard Architecture — End to End",
          html: true,
          view: {
            explains: "db",
            show: ["players", "lb", "game", "board", "redis", "replica", "cache", "db", "archive"],
            flows: [
              { from: "players", to: "lb", kind: "request", count: 3, speed: 0.55, label: "HTTPS" },
              { from: "lb", to: "game", kind: "request", count: 1, speed: 0.48, label: "win event" },
              { from: "lb", to: "board", kind: "lookup", count: 3, speed: 0.55, label: "GET top-10" },
              { from: "game", to: "board", kind: "request", count: 1, speed: 0.45, label: "+1 pt" },
              { from: "board", to: "redis", kind: "request", count: 1, speed: 0.5, label: "ZINCRBY" },
              { from: "board", to: "replica", kind: "lookup", count: 3, speed: 0.58, label: "ZREVRANGE" },
              { from: "board", to: "cache", kind: "lookup", count: 2, speed: 0.52, label: "profiles" },
              { from: "game", to: "db", kind: "health", count: 1, speed: 0.36, label: "audit row" },
              { from: "db", to: "archive", kind: "health", count: 1, speed: 0.28, label: "monthly" },
            ],
            captions: {
              redis: "Sorted Set · ~1 ms",
              archive: "past seasons",
            },
          },
          text:
            rpPill("Live Blueprint · 2.5K peak reads/sec", "info") +
            rpFlow("Players → LB → Game / Board Svc", "Redis + Replicas + Profile Cache + SQL + Archive", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>esports arena</b>: fans enter through the main gate (<b>Load Balancer</b>), referees (<b>Game Service</b>) verify match wins, scoreboard operators (<b>Leaderboard Service</b>) update the master board (<b>Redis Primary</b>) and broadcast mirrors (<b>Read Replicas</b>), a roster desk (<b>Profile Cache</b>) attaches player photos, a permanent ledger (<b>SQL DB</b>) logs every match, and a trophy room (<b>Season Archive</b>) stores past months!",
            ) +
            rpCard(
              "what",
              "Why we added every layer in this diagram",
              "Press <b>Next point →</b> (or click any pill below) to inspect each component one by one: <b>why we added it</b> and <b>what drawback or trade-off</b> it brings.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off of the full stack",
              "Splitting live ranks (<b>Redis</b>) from durable records (<b>SQL DB</b>) adds synchronization and cache-invalidation work — you must design clean recovery so Redis can always be rebuilt from SQL.",
            ),
        },
        {
          id: "game",
          label: "2 · Game API",
          title: "Game Service — Server-Side Win Verification & Anti-Cheat",
          html: true,
          view: {
            explains: "game",
            show: ["players", "lb", "game", "board", "db"],
            flows: [
              { from: "players", to: "lb", kind: "request", count: 2, speed: 0.52, label: "match end" },
              { from: "lb", to: "game", kind: "request", count: 2, speed: 0.52, label: "verify" },
              { from: "game", to: "board", kind: "request", count: 2, speed: 0.48, label: "POST /scores" },
              { from: "game", to: "db", kind: "health", count: 1, speed: 0.4, label: "save match" },
            ],
            captions: {
              game: "trusted authority",
            },
          },
          text:
            rpPill("Security Gate · Never Trust the Client", "warn") +
            rpFlow("Client finishes match → Game Service verifies", "Internal POST /v1/scores (+1 pt)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bowling alley computer</b> that counts fallen pins itself instead of letting bowlers type their own score on a keypad!",
            ) +
            rpCard(
              "what",
              "Why we added the Game Service on the write path",
              "Players' phones and browsers can be hacked with proxy tools to send fake <b>HTTP (Hypertext Transfer Protocol)</b> requests. Routing match completion through the <b>Game Service</b> ensures only server-verified wins trigger <code>POST /v1/scores</code> and write an immutable audit row to the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds one extra internal network hop (~2–5 <b>ms (milliseconds)</b>) on score updates and requires idempotency keys (e.g., <code>match_id</code>) so retried requests never award +1 point twice.",
            ),
        },
        {
          id: "board",
          label: "3 · Board Svc",
          title: "Leaderboard Service — Stateless Rank & Profile Aggregator",
          html: true,
          view: {
            explains: "board",
            show: ["lb", "board", "redis", "cache"],
            flows: [
              { from: "lb", to: "board", kind: "lookup", count: 3, speed: 0.55, label: "GET /scores" },
              { from: "board", to: "redis", kind: "lookup", count: 2, speed: 0.58, label: "top-10 IDs" },
              { from: "board", to: "cache", kind: "lookup", count: 2, speed: 0.52, label: "MGET profiles" },
            ],
            captions: {
              board: "stateless · autoscale",
              cache: "names & avatars",
            },
          },
          text:
            rpPill("Compute Layer · Stateless Orchestrator", "ok") +
            rpFlow("GET /v1/scores → Top-10 IDs + Profile Cache", "Clean JSON response (< 20 ms)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>TV sports producer</b> who grabs the top-10 jersey numbers from the timer booth and pairs each number with the player's name and headshot before putting it on screen!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Leaderboard Service",
              "Stateless <b>Leaderboard Service</b> nodes separate ranking logic from game physics so we can auto-scale reads independently during tournament spikes. It fetches ranked <code>user_id</code>s from Redis, enriches them with display names and avatars from the <b>Profile Cache</b> (batch <code>MGET</code>), and returns <b>JSON (JavaScript Object Notation)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Two-step enrichment (IDs from Redis + names from Profile Cache) adds a second fast hop — if the Profile Cache misses on a brand-new player, it must fall back to the <b>SQL DB</b> without stalling the whole Top-10 response.",
            ),
        },
        {
          id: "redis",
          label: "4 · Redis",
          title: "Redis Primary — In-Memory Sorted Set (ZSET)",
          html: true,
          view: {
            explains: "redis",
            show: ["board", "redis", "replica"],
            flows: [
              { from: "board", to: "redis", kind: "request", count: 2, speed: 0.55, label: "ZINCRBY" },
              { from: "redis", to: "replica", kind: "health", count: 2, speed: 0.44, label: "async sync" },
            ],
            captions: {
              redis: "~650 MB · O(log N)",
            },
          },
          text:
            rpPill("Core Engine · Real-Time Sorting", "ok") +
            rpFlow("ZINCRBY / ZREVRANK in RAM", "25M players ranked in ~1–2 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>magnetic leaderboard wall</b> where moving a player's magnet automatically shifts everyone else into the right slot in a split second!",
            ) +
            rpCard(
              "what",
              "Why we added Redis Primary with Sorted Sets",
              "A <b>Redis Sorted Set</b> holds all 25M monthly <code>user_id → score</code> entries in ~<b>650 MB (megabytes)</b> of <b>RAM (Random Access Memory)</b> (~1.3 <b>GB (gigabytes)</b> with skip-list pointers). Both score increments (<code>ZINCRBY</code>) and rank lookups (<code>ZREVRANK</code>) run in <b>O(log N)</b> with zero disk scans.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>RAM (Random Access Memory)</b> is volatile and single-node capacity tops out around tens of millions of users. A single Redis node without replication is a <b>SPOF (Single Point of Failure)</b> — so we pair it with Read Replicas and SQL backups.",
            ),
        },
        {
          id: "replica",
          label: "5 · Replicas",
          title: "Redis Read Replicas — Scaling Reads & HA Failover",
          html: true,
          view: {
            explains: "replica",
            show: ["board", "redis", "replica"],
            flows: [
              { from: "board", to: "redis", kind: "request", count: 1, speed: 0.45, label: "writes" },
              { from: "redis", to: "replica", kind: "health", count: 2, speed: 0.42, label: "replication" },
              { from: "board", to: "replica", kind: "lookup", count: 3, speed: 0.6, label: "2.5K reads/s" },
            ],
            captions: {
              replica: "HA failover + reads",
            },
          },
          text:
            rpPill("Scale & HA (High Availability)", "ok") +
            rpFlow("Primary handles writes → Replicas serve reads", "Automatic promotion if Primary dies", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Putting <b>three synchronized TV monitors around a stadium</b> that mirror the master scoreboard — fans read the monitors while the referee updates the master, and if the master breaks, a monitor takes over!",
            ) +
            rpCard(
              "what",
              "Why we added Redis Read Replicas",
              "Offloading <code>ZREVRANGE</code> and <code>ZREVRANK</code> reads to replicas protects the primary's single-threaded event loop during viral tournament spikes and provides <b>HA (High Availability)</b> via Redis Sentinel or Cluster auto-failover if the primary crashes.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Redis replication is <b>asynchronous</b> by default: a player checking their rank 10 <b>ms (milliseconds)</b> after winning might briefly see their old score (replication lag), and an abrupt primary crash can lose a few milliseconds of un-replicated writes.",
            ),
        },
        {
          id: "db",
          label: "6 · SQL DB",
          title: "SQL Database — Durable Source of Truth & Profile Store",
          html: true,
          view: {
            explains: "db",
            show: ["game", "redis", "db"],
            flows: [
              { from: "game", to: "db", kind: "request", count: 2, speed: 0.45, label: "match history" },
              { from: "redis", to: "db", kind: "health", count: 1, speed: 0.34, label: "rebuild source" },
            ],
            captions: {
              db: "durable truth · WAL",
            },
          },
          text:
            rpPill("Durability Layer · Source of Truth", "info") +
            rpFlow("Match wins logged in SQL (WAL)", "Rebuilds Redis from scratch if wiped", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fireproof bank ledger</b> kept behind the counter: even if the dry-erase scoreboard on the wall gets accidentally wiped clean, you can redraw every player's exact total from the ledger!",
            ) +
            rpCard(
              "what",
              "Why we added a SQL (Structured Query Language) DB (Database)",
              "Stores two durable tables protected by a <b>WAL (Write-Ahead Log)</b>: <code>users</code> (display name, avatar, region) and <code>score_events</code> (<code>user_id, match_id, points, created_at</code>). If Redis ever loses memory completely, a batch job replays the current month's points from SQL to rebuild the Sorted Set accurately.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Every score update now writes to both Redis and SQL (or via an async queue into SQL). If the SQL write is synchronous, a slow disk commit can raise write latency; if asynchronous, you must handle queue retries cleanly.",
            ),
        },
        {
          id: "archive",
          label: "7 · Archive",
          title: "Season Archive — Monthly Rollover & Historical Standings",
          html: true,
          view: {
            explains: "archive",
            show: ["db", "archive"],
            flows: [{ from: "db", to: "archive", kind: "health", count: 2, speed: 0.36, label: "snapshot + TTL" }],
            captions: {
              archive: "cold storage · past months",
            },
          },
          text:
            rpPill("Lifecycle Layer · Clean Monthly Resets", "info") +
            rpFlow("New key board:2026-04 + expire old key", "Archive final top standings to cold storage", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "<b>Framing last season's final league table in the hallway trophy case</b> and hanging up a crisp blank poster for the new month!",
            ) +
            rpCard(
              "what",
              "Why we added a Season Archive",
              "At midnight on the 1st of each month, the Leaderboard Service switches writes to a fresh Redis key (e.g., <code>board:2026-04</code>) and sets a <b>TTL (Time To Live)</b> on last month's key after snapshotting final ranks and prizes into cheap cold storage / archive tables.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Timezone boundaries can confuse players if not standardized to <b>UTC (Coordinated Universal Time)</b>, and matches finishing right across midnight need clear season-ID tagging so points land in the intended month.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Gaming Leaderboard system diagram",
        subtitle: "Every component from player match win to Redis Sorted Sets, Read Replicas, SQL truth, and Season Archive",
        chain: [
          "Players (5M DAU)",
          "Load Balancer",
          "Game + Board Services",
          "Redis ZSET + Replicas",
          "Profile Cache",
          "SQL DB + Season Archive",
        ],
        items: [
          {
            badge: "Game API",
            label: "Server-Side Win Verification",
            detail: "Validates match wins before calling POST /v1/scores so hacked clients cannot forge points.",
            tone: "warn",
          },
          {
            badge: "Board Svc",
            label: "Stateless Leaderboard Service",
            detail: "Orchestrates ZINCRBY writes, ZREVRANGE/ZREVRANK reads, and profile enrichment via batch MGET.",
            tone: "ok",
          },
          {
            badge: "Redis",
            label: "Sorted Set Primary + Read Replicas",
            detail: "Ranks 25M players in ~650 MB RAM in O(log N) while replicas absorb 2.5K peak reads/s and enable HA failover.",
            tone: "ok",
          },
          {
            badge: "SQL & Archive",
            label: "Durable SQL DB + Monthly Season Archive",
            detail: "Stores user profiles and match history with WAL durability to rebuild Redis and archive past seasons.",
            tone: "info",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk through writes, reads, profile enrichment, HA failover, and Redis recovery",
      scene: {
        kind: "lb-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Server-Side Scoring",
            html: true,
            text:
              rpPill("Write step 1 · Anti-cheat boundary", "warn") +
              rpFlow("Client plays → Game Server validates", "Signed internal POST /v1/scores (+1)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>chess arbiter recording the result slip</b> after checking the board — players never email the tournament website themselves to claim they won!",
              ) +
              rpCard(
                "what",
                "Why clients must never call POST /v1/scores directly",
                "If a mobile app calls <code>POST /v1/scores { points: 100 }</code> over the public internet, any cheater can inspect the <b>HTTP (Hypertext Transfer Protocol)</b> traffic and replay fake wins. Instead, the authoritative <b>Game Service</b> verifies the match outcome and calls the Leaderboard <b>API (Application Programming Interface)</b> over an internal network with a unique <code>match_id</code>.",
              ) +
              rpCard(
                "good",
                "Bonus win: idempotency",
                "Attaching <code>match_id</code> prevents network retries from awarding double points for the same victory.",
              ),
          },
          {
            label: "2 · Redis ZINCRBY",
            html: true,
            text:
              rpPill("Write step 2 · Atomic O(log N) update", "ok") +
              rpFlow("ZINCRBY board:2026-03 1 user_42", "Score incremented + skip-list re-ranked (~1 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping a <b>numbered marble into a self-sorting chute</b> — in one atomic motion, your score goes up by 1 and you glide past everyone you just beat!",
              ) +
              rpCard(
                "what",
                "How atomic score increments prevent race conditions",
                "Because <b>Redis</b> executes commands atomically on its event loop, <code>ZINCRBY</code> never suffers from lost updates even if two bonus events arrive for the same player at the exact same millisecond. At the same time, we persist the point event to the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> for permanent history.",
              ) +
              rpCard(
                "why",
                "Why ZINCRBY beats read-modify-write",
                "Reading a score, adding 1 in app code, and calling <code>ZADD</code> would overwrite concurrent wins — <code>ZINCRBY</code> does the increment atomically inside Redis.",
              ),
          },
          {
            label: "3 · Top-10 & Around Me",
            html: true,
            text:
              rpPill("Read path · Sub-50 ms p99 SLA", "ok") +
              rpFlow("ZREVRANGE 0 9 + ZREVRANK user + ±4 slice", "Exact rank & nearby rivals in ~2 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Flipping open a <b>bookmarked leaderboard page</b>: tab 1 always shows the Top 10 podium, and tab 2 opens right to your bookmark plus the four names above and below you!",
              ) +
              rpCard(
                "what",
                "Serving both global leaders and personal motivation",
                "• <b>Global Top-10:</b> <code>ZREVRANGE board:2026-03 0 9 WITHSCORES</code> returns the top 10 IDs and scores in one call.<br/>• <b>Around Me (±4 players):</b> first call <code>ZREVRANK board:2026-03 user_42</code> to get index <code>r</code>, then call <code>ZREVRANGE board:2026-03 max(0, r-4) (r+4) WITHSCORES</code>. Both run on <b>Read Replicas</b> to keep <b>p99 (99th percentile)</b> latency well under our <b>50 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>.",
              ) +
              rpCard(
                "good",
                "Why showing ±4 neighbors boosts engagement",
                "Rank #412,890 feels hopeless against #1, but seeing you are only 2 points behind #412,888 keeps players queuing for one more match!",
              ),
          },
          {
            label: "4 · Profile Cache",
            html: true,
            text:
              rpPill("Read enrichment · Fast MGET", "info") +
              rpFlow("10 user_ids → Redis/Memcached MGET", "Attach display names + avatars (0 SQL joins)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>laminated player ID cards right next to the scoreboard</b> so you never have to run to the registration office every time someone asks who player #42 is!",
              ) +
              rpCard(
                "what",
                "Why we separate profiles from the Sorted Set",
                "Sorted Sets store only <code>user_id</code> and <code>score</code> so memory stays lean (~650 <b>MB (megabytes)</b>). To render names, flags, and avatar icons in <b>JSON (JavaScript Object Notation)</b>, the Leaderboard Service sends one batched <code>MGET</code> to a <b>Profile Cache</b> (keyed by <code>user_id</code> with a <b>TTL (Time To Live)</b>), falling back to the <b>SQL DB</b> only on cache misses.",
              ) +
              rpCard(
                "good",
                "Extra win: Top-10 is ultra-hot",
                "The same 10 champions are viewed by millions of players, so their profiles stay 100% warm in cache and even the full Top-10 <b>JSON (JavaScript Object Notation)</b> payload can be edge-cached for 1–2 seconds!",
              ),
          },
          {
            label: "5 · HA & Failover",
            html: true,
            text:
              rpPill("Resilience · Zero SPOF", "warn") +
              rpFlow("Primary dies → Sentinel promotes Replica", "Traffic shifts in seconds · RDB/AOF on disk", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>co-pilot with identical flight controls</b> — if the captain's screen goes dark, the co-pilot takes over in seconds while the flight continues smoothly!",
              ) +
              rpCard(
                "what",
                "Eliminating SPOF (Single Point of Failure) in Redis",
                "Never run a lone Redis node in production. Deploy <b>1 Primary + 2 Read Replicas</b> across availability zones with <b>HA (High Availability)</b> auto-failover (Redis Sentinel or Managed Cluster). Enable <b>AOF (Append-Only File)</b> + periodic <b>RDB (Redis Database)</b> snapshots on replicas so restarts reload memory quickly without stalling the primary.",
              ) +
              rpCard(
                "bad",
                "What still needs a safety net",
                "Even with replicas, a region-wide outage or accidental key deletion (<code>FLUSHALL</code>) can wipe Redis — that is why our durable <b>SQL DB</b> rebuild path is essential.",
              ),
          },
          {
            label: "6 · Rebuild from SQL",
            html: true,
            text:
              rpPill("Disaster Recovery · Replay Truth", "info") +
              rpFlow("SQL monthly score_events → Batch ZADD", "Fresh Redis Sorted Set restored cleanly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Reprinting a lost scoreboard from the official match receipts</b> — every point ever earned is safely written in ink, so you sum each player's receipts and hang the board back up!",
              ) +
              rpCard(
                "what",
                "How to rebuild a wiped leaderboard without panic",
                "Because every verified win was saved in the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> with <b>WAL (Write-Ahead Log)</b> durability, a recovery worker runs a paginated aggregation (<code>SELECT user_id, SUM(points) FROM score_events WHERE month = '2026-03' GROUP BY user_id</code>) and pipelines batched <code>ZADD</code> commands into a fresh Redis cluster, then catches up recent events from the queue.",
              ) +
              rpCard(
                "good",
                "Why interviewers love hearing this",
                "Treating Redis as a <b>rebuildable fast index</b> backed by durable SQL proves you design for real-world operational disasters, not just happy-path diagrams.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Gaming Leaderboard Architecture — Write, Read & Recovery",
        subtitle: "Six production layers from server-side anti-cheat to Redis HA failover and SQL rebuilds",
        chain: [
          "Game Svc Anti-Cheat",
          "Atomic ZINCRBY",
          "Top-10 & ±4 Reads",
          "Profile MGET Cache",
          "HA Replica Failover",
          "SQL Disaster Rebuild",
        ],
        items: [
          {
            badge: "Writes",
            label: "Server-Verified Scoring + Atomic ZINCRBY",
            detail: "Game Service verifies wins with match_id idempotency; Redis increments and re-ranks in O(log N).",
            tone: "ok",
          },
          {
            badge: "Reads",
            label: "Top-10 + Around-Me (±4) + Profile MGET",
            detail: "Replicas serve ZREVRANGE/ZREVRANK in ~2 ms; Profile Cache attaches names/avatars with zero SQL joins.",
            tone: "ok",
          },
          {
            badge: "HA",
            label: "Primary + Replicas + AOF/RDB Persistence",
            detail: "Eliminates SPOF with automatic failover across availability zones if the primary node fails.",
            tone: "warn",
          },
          {
            badge: "Recovery",
            label: "Rebuild Sorted Set from SQL Truth",
            detail: "Replaying monthly score_events from WAL-backed SQL restores the entire board even after total cache loss.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to trace server-side scoring, ZINCRBY, Top-10/Around-Me reads, profile caching, HA failover, and SQL rebuilds."],
      learned: 3,
    }),

    base({
      short: "Scale & Fairness",
      tag: "TECHNIQUE",
      title: "Scale to 500M players with sharding, break ties fairly, and stop cheaters",
      scene: {
        kind: "lb-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scale, Sharding & Fairness",
        moments: [
          {
            label: "1/4 · Fixed Sharding",
            html: true,
            text:
              rpPill("Sharding Option A · Partition by Score Range", "ok") +
              rpFlow("Shard 1 (0–100) · Shard 2 (101–500) · Shard 3 (501+)", "Top-10 hits ONLY top shard!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dividing a giant league into <b>Bronze, Silver, and Gold divisions</b>: to see the top 10 champions in the world, you only walk into the Gold room — never Bronze or Silver!",
              ) +
              rpCard(
                "what",
                "How Fixed Score-Range Sharding scales to 500M players",
                "At 500M players (~25+ <b>GB (gigabytes)</b> RAM and 25,000+ writes/s), one Redis primary is not enough. With <b>Fixed Partitioning</b>, each shard owns a score bracket (e.g., <code>0–100</code>, <code>101–500</code>, <code>501+</code>). <b>Top-10</b> reads only the highest shard! To find a player's global rank, add their local rank to the <code>ZCARD</code> (total count) of higher shards.",
              ) +
              rpCard(
                "bad",
                "Watch out: hot shards & cross-shard moves",
                "If 80% of beginners sit in <code>0–100</code>, that shard gets hot (fix: tune uneven score ranges). When a player crosses from 100 → 101, you must move them from Shard 1 to Shard 2.",
              ),
          },
          {
            label: "2/4 · Hash Sharding",
            html: true,
            text:
              rpPill("Sharding Option B · Partition by hash(user_id)", "warn") +
              rpFlow("hash(user_id) % K → Even writes", "Top-10 requires scatter-gather across all K shards", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sorting players into <b>16 rooms by the last digit of their player ID</b>: every room stays equally full, but to find the overall Top 10, you must ask all 16 rooms for their Top 10 and merge them!",
              ) +
              rpCard(
                "what",
                "How Hash Partitioning works (e.g., Redis Cluster)",
                "Every player stays permanently on shard <code>hash(user_id) % K</code> — zero cross-shard moves when scores grow, and writes distribute evenly across all shards. However, <b>Top-10</b> requires querying all <code>K</code> shards and merging their top 10 (scatter-gather), and computing an <b>exact global rank</b> across all shards is expensive!",
              ) +
              rpCard(
                "why",
                "Fixed vs Hash — the clear interview verdict",
                "Pick <b>Fixed Score-Range Sharding</b> when exact global rank and ultra-fast Top-10 matter most; pick <b>Hash Sharding</b> only if approximate percentile ranks (e.g., “Top 5%”) are acceptable.",
              ),
          },
          {
            label: "3/4 · Tie-Breaking",
            html: true,
            text:
              rpPill("Fairness · First to reach the score wins", "info") +
              rpFlow("composite = score + (MAX_TS - timestamp) / 1e10", "Earlier achiever ranks higher automatically!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>photo finish in a tie score</b>: if Alice and Bob both reach 500 points, whoever reached 500 points <i>first</i> gets the higher trophy slot!",
              ) +
              rpCard(
                "what",
                "Breaking score ties cleanly inside a Redis Sorted Set",
                "By default, Redis breaks equal scores alphabetically by <code>user_id</code> — which is unfair to players whose ID starts with <code>z</code>! Instead, pack the timestamp into the fractional part of the 64-bit float score: <code>score + (MAX_TIMESTAMP - achieved_at) / 10^10</code>. Because earlier timestamps produce a slightly larger fraction, Redis automatically ranks the earlier achiever higher in <b>O(log N)</b>!",
              ) +
              rpCard(
                "bad",
                "Precision watch-out",
                "Standard 64-bit floating-point numbers (IEEE-754) have <b>53 bits of integer precision</b> (~9 × 10¹⁵). Keep the score and timestamp digits within 15 total decimal digits (for example, seconds since season start) so rounding never loses tie order.",
              ),
          },
          {
            label: "4/4 · Anti-Cheat & Seasons",
            html: true,
            text:
              rpPill("Integrity · Clean boards every month", "ok") +
              rpFlow("Rate limits + anomaly flags + key board:YYYY-MM", "Fair play + instant O(1) monthly reset", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>finish times for impossible speeds</b> (nobody runs a marathon in 2 minutes!) and starting a brand-new clean scorecard on the 1st of every month!",
              ) +
              rpCard(
                "what",
                "Protecting leaderboard integrity & rolling seasons",
                "• <b>Anti-cheat:</b> enforce server-side win verification, per-user rate limits, and an async anomaly detector that flags impossible win streaks for shadow-banning (<code>ZREM</code> from the live set).<br/>• <b>Monthly seasons:</b> name each Sorted Set by month (<code>board:2026-03</code>, <code>board:2026-04</code>). At midnight UTC, traffic switches immediately to the new key — zero downtime, zero giant <code>DEL</code> stalls — while the old key expires via <b>TTL (Time To Live)</b> after archiving.",
              ) +
              rpCard(
                "good",
                "Why key-per-season is so clean",
                "No lock, no bulk wipe: players seamlessly enter the fresh season while yesterday's final Top-10 remains safely readable for prize payouts.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Scaling past 1 node, tie-breaking, anti-cheat, and monthly seasons",
        subtitle: "Four senior-level design decisions that make a leaderboard production-ready",
        chain: [
          "Fixed Score-Range Shards",
          "Hash Sharding Trade-off",
          "Composite Tie-Breaking",
          "Anti-Cheat & Key-Per-Season",
        ],
        items: [
          {
            badge: "Fixed",
            label: "Score-Range Sharding (Best for Exact Rank)",
            detail: "Top-10 hits only the top shard; global rank sums local rank + ZCARD of higher shards.",
            tone: "ok",
          },
          {
            badge: "Hash",
            label: "Hash Sharding (Even Writes, Scatter-Gather Reads)",
            detail: "Spreads writes evenly with zero cross-shard moves, but exact global rank is costly.",
            tone: "warn",
          },
          {
            badge: "Ties",
            label: "Composite Score + Inverted Timestamp",
            detail: "Ranks whoever reached the tied score first without alphabetical user_id bias.",
            tone: "info",
          },
          {
            badge: "Seasons",
            label: "Server Anti-Cheat + board:YYYY-MM Keys",
            detail: "Instant zero-downtime monthly rollover with TTL expiry and cold archiving.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare Fixed vs Hash sharding, composite tie-breaking, and anti-cheat + monthly season rollovers."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right leaderboard architecture for 4 real-world gaming workloads",
      scene: {
        kind: "lb-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Global Live Board",
            html: true,
            text:
              rpPill("Best fit: Single Redis ZSET + Read Replicas", "ok") +
              rpFlow("5M DAU · 25M monthly (~650 MB RAM)", "1 Primary + 2 Replicas + Profile Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>fast sports car instead of a 10-truck convoy</b> when your whole team fits in one vehicle — simpler, cheaper, and faster to maintain!",
              ) +
              rpCard(
                "what",
                "Why a single Redis ZSET + replicas wins up to ~50M players",
                "At 5M <b>DAU (Daily Active Users)</b> (~650 <b>MB (megabytes)</b> raw, ~2,500 peak reads/s), sharding adds unnecessary complexity. One <b>Redis</b> primary for <code>ZINCRBY</code> writes, 2 Read Replicas for <code>ZREVRANGE</code>/<code>ZREVRANK</code> reads, a Profile Cache, and a durable <b>SQL DB</b> deliver ~2 <b>ms (milliseconds)</b> latency with clean <b>HA (High Availability)</b>.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Only introduce Fixed Score-Range Sharding once memory exceeds ~25–50 <b>GB (gigabytes)</b> or single-node write throughput passes ~50,000 <b>QPS (Queries Per Second)</b>.",
              ),
          },
          {
            label: "Friends Leaderboard",
            html: true,
            text:
              rpPill("Best fit: Friend IDs + Batch ZMSCORE", "info") +
              rpFlow("Fetch ~200 friend IDs → ZMSCORE in Redis", "Sort 200 scores in app RAM (< 5 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pulling your 50 classmates' scores off the main bulletin board</b> and sorting just those 50 cards on your desk — way faster than maintaining a separate wall for every student!",
              ) +
              rpCard(
                "what",
                "How to build a Friends-Only Leaderboard without duplicating ZSETs",
                "Creating one Sorted Set per user would explode memory (25M users × 200 friends = 5 billion entries!). Instead, fetch the player's friend list (~50–500 IDs) from the social graph cache, call Redis <code>ZMSCORE board:2026-03 f1 f2 ... fN</code> in one round trip, and sort those few hundred numbers in <b>Leaderboard Service</b> <b>RAM (Random Access Memory)</b> in under 1 <b>ms (millisecond)</b>.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never store a separate Redis Sorted Set for every user's friend group unless friend lists are tiny and writes are super rare — fan-out writes would hammer Redis!",
              ),
          },
          {
            label: "Massive 500M Sharded",
            html: true,
            text:
              rpPill("Best fit: Fixed Score-Range Sharding", "warn") +
              rpFlow("500M players → Score-bracket Redis shards", "Top-10 on top shard · Rank via local + ZCARD", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Splitting a <b>worldwide chess federation into rating tiers</b> (0–1200, 1200–1800, 1800–2400, 2400+) so grandmaster rankings stay instant no matter how many beginners join!",
              ) +
              rpCard(
                "what",
                "Scaling to 500M+ global players without losing exact ranks",
                "When a hit mobile game reaches 500M players (~25+ <b>GB (gigabytes)</b> RAM, tens of thousands of writes/s), partition Sorted Sets by <b>fixed score ranges</b> tuned to the score histogram. Top-10 queries hit only the highest shard, and global rank sums a player's local <code>ZREVRANK</code> with the cached <code>ZCARD</code> counts of every higher bracket.",
              ) +
              rpCard(
                "good",
                "Operational pro tip",
                "Keep a tiny routing table of score brackets in memory and split any hot bracket dynamically if player scores cluster.",
              ),
          },
          {
            label: "Monthly Season Reset",
            html: true,
            text:
              rpPill("Best fit: Key-Per-Season + Async Archive", "info") +
              rpFlow("board:2026-03 → board:2026-04 at 00:00 UTC", "Zero downtime · Snapshot prizes · TTL cleanup", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Flipping a wall calendar to a brand-new month</b> while keeping last month's page tucked in a binder until all end-of-month trophies are mailed out!",
              ) +
              rpCard(
                "what",
                "Executing zero-downtime monthly rollovers cleanly",
                "Include the season tag right in the Redis key (<code>board:2026-03</code>). At <code>00:00 UTC</code> on the 1st, all new match wins route to <code>board:2026-04</code> immediately. A background job reads final winners from <code>board:2026-03</code>, writes them to the <b>Season Archive</b>, awards badges, and lets a 7-day <b>TTL (Time To Live)</b> reclaim the old Redis memory safely.",
              ) +
              rpCard(
                "why",
                "Why never run DEL on a 25M-entry key at midnight",
                "Synchronous <code>DEL</code> on a massive Sorted Set can block Redis's main thread for hundreds of milliseconds — use <code>UNLINK</code> or a <b>TTL (Time To Live)</b> to free memory asynchronously!",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see when to keep one Redis ZSET, use ZMSCORE for friends, shard by score range, or roll seasons."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "lb-interview",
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
              rpFlow("5M DAU · 2.5K peak R/s · ~650 MB RAM", "Game Svc → Redis ZSET + Replicas + Profile Cache + SQL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining a stadium scoreboard in four quick landmarks</b>: referees verify wins (Game Service), a magnetic board sorts millions instantly (Redis ZSET + Replicas), a roster tray adds photos (Profile Cache), and a ledger backs it all up (SQL DB)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For a real-time gaming leaderboard at 5M <b>DAU (Daily Active Users)</b> (~250 peak writes/s, ~2,500 peak reads/s), relational <b>SQL (Structured Query Language)</b> rank queries scan millions of rows and stall. Instead, I use a <b>Redis Sorted Set (ZSET)</b> in <b>RAM (Random Access Memory)</b> — 25M monthly players take only ~650 <b>MB (megabytes)</b>, and <code>ZINCRBY</code>, <code>ZREVRANGE</code>, and <code>ZREVRANK</code> all run in <b>O(log N)</b> under 2 <b>ms (milliseconds)</b>. The authoritative <b>Game Service</b> validates wins to stop cheaters, <b>Read Replicas</b> scale reads and remove <b>SPOF (Single Point of Failure)</b>, a <b>Profile Cache</b> enriches names via <code>MGET</code>, and a <b>WAL (Write-Ahead Log)</b>-backed <b>SQL DB</b> stores durable truth to rebuild Redis or archive monthly seasons.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this pitch",
                "It ties sizing math, data-structure choice, security, failover, and disaster recovery together in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Why Not SQL",
            html: true,
            text:
              rpPill("Follow-up 1 · Data structure justification", "bad") +
              rpFlow("SQL RANK() / COUNT(*) = O(N) scan", "Redis Skip List + Hash Table = O(log N)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Counting everyone taller than you in a 5-million-person crowd</b> versus checking your exact numbered spot on a pre-sorted line!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Even with a B-Tree index on <code>score</code>, <b>SQL (Structured Query Language)</b> can fetch Top-10 reasonably fast, but finding an arbitrary player's rank requires counting every row with a higher score — an <b>O(N)</b> scan across millions of rows that takes seconds under live writes. A <b>Redis Sorted Set</b> maintains skip-list span counts in <b>RAM (Random Access Memory)</b>, giving <b>O(log N)</b> updates and rank lookups in ~1–2 <b>ms (milliseconds)</b>. We still keep SQL as our durable source of truth for profiles and match history.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Claiming “SQL cannot sort at all” — be precise: SQL handles Top-10 with an index, it specifically struggles with live arbitrary-user <code>RANK()</code> and high-frequency updates.",
              ),
          },
          {
            label: "Q2 · 500M Players",
            html: true,
            text:
              rpPill("Follow-up 2 · Horizontal sharding", "warn") +
              rpFlow("Fixed Score-Range Shards (exact rank)", "vs Hash Sharding (even writes, scatter-gather)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Bronze, Silver, and Gold league rooms</b>: Top-10 only checks the Gold room, and a Silver player's global rank is simply their spot in Silver plus the headcount of Gold!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Once we outgrow a single Redis node at ~500M players, I compare two sharding strategies. <b>Hash sharding</b> by <code>user_id</code> spreads writes evenly with no cross-shard moves, but Top-10 requires scatter-gather across all shards and exact global rank is expensive. <b>Fixed score-range sharding</b> assigns score brackets to shards: Top-10 hits only the top shard, and exact global rank is the player's local <code>ZREVRANK</code> plus the <code>ZCARD</code> of higher shards. I tune uneven score brackets to avoid hot beginner shards.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning cross-shard player migration when a score crosses a bracket boundary shows deep systems thinking.",
              ),
          },
          {
            label: "Q3 · Redis Crashes",
            html: true,
            text:
              rpPill("Follow-up 3 · HA & disaster recovery", "info") +
              rpFlow("Sentinel/Cluster failover in seconds", "Total loss → Rebuild ZSET from SQL score_events", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A backup scoreboard ready to plug in immediately</b>, plus the official paper scorebook locked in a safe in case the entire stadium loses power!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I protect against Redis crashes in two tiers. First, for normal node failures, we run <b>1 Primary + 2 Read Replicas</b> across zones with <b>HA (High Availability)</b> automatic failover (Sentinel/Cluster) and <b>AOF (Append-Only File)</b> + <b>RDB (Redis Database)</b> persistence on replicas. Second, for worst-case total cache loss, we treat Redis as a rebuildable index: every verified match win is durably stored in our <b>WAL (Write-Ahead Log)</b>-backed <b>SQL DB</b>, so a batch job aggregates the current month's points and reloads Redis via pipelined <code>ZADD</code>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “Redis never loses data because AOF is on” — async replication and disk loss can still happen, so always explain the SQL rebuild path.",
              ),
          },
          {
            label: "Q4 · Tie-Breaking",
            html: true,
            text:
              rpPill("Follow-up 4 · Composite score encoding", "ok") +
              rpFlow("score + (MAX_TS - achieved_at) / 1e10", "Earlier achiever ranks higher in O(log N)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Awarding the tie-breaker to whoever crossed the finish line earlier</b> by tucking a tiny inverted stopwatch reading behind the decimal point!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“By default, Redis breaks equal scores lexicographically by <code>user_id</code>, which is unfair. To rank whoever reached the score first higher without extra queries, I encode an inverted timestamp into the fractional part of the Redis score: <code>composite = points + (MAX_SEASON_TS - achieved_at) / 10^10</code>. Earlier timestamps yield a slightly larger decimal, so Redis sorts ties fairly in <b>O(log N)</b> while staying safely inside 53-bit double precision.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this detail",
                "Calling out the 53-bit IEEE-754 (64-bit floating-point) precision limit proves you know how Redis stores Sorted Set scores under the hood.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Gaming Leaderboard pitch and all 4 follow-up questions on SQL limits, 500M sharding, Redis crashes, and ties."],
      learned: 5,
    }),
  ],
};
