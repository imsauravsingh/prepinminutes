import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a News Feed (Twitter/X), SYS004 — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Post Update, Timeline Updates, Scroll & Like (no jargon!)
 *   2 Core Design         · Fan-Out on Write (Push) vs Fan-Out on Read (Pull) side by side
 *   3 Scope & Sizing      · Scope, 500M DAU & 6K W/s, 300K Peak R/s, 40 TB / Year, 5 TB Inbox RAM, 100M Celebrity
 *   4 System Diagram      · Interactive isometric flow — why each component exists & its trade-off / drawback
 *   5 Full Architecture   · Basic SQL Join, Push Inbox Cache, Celebrity Bottleneck, Hybrid Push + Pull, Hydrate & Rank, Shards & Failover
 *   6 Trade-offs & Scale  · Hybrid Threshold, Cursor Pagination, Media & CDN, Ranking & Latency
 *   7 Scenarios           · Friends-Only App, Celebrity / Global News, Brand-New Startup, Algorithmic For-You
 *   8 Interview           · Full flow, Q1 · Celebrity Problem, Q2 · Push vs Pull, Q3 · Pagination, Q4 · Ranking Latency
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

export const socialNewsFeedLesson: Lesson = {
  slug: "social-news-feed",
  title: "Design a News Feed (Twitter/X)",
  subtitle:
    "Design a high-scale social News Feed like Twitter/X: size 500M DAU (Daily Active Users) and 300K peak QPS (Queries Per Second), combine Fan-Out on Write (Push) and Fan-Out on Read (Pull) to defeat the Celebrity Problem, cache timelines in Redis RAM (Random Access Memory), and serve ranked feeds under 200 ms (milliseconds) p99 (99th percentile).",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "users", label: "Users", caption: "300K reads/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "lb", label: "Load\nBalancer", sub: "API gateway", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "post", label: "Post\nAPI", sub: "publish writes", shape: "hex", color: "server", icon: "server", u: 11, v: -1.5, size: 0.94 },
    { id: "feed", label: "Feed\nService", sub: "merge & rank", shape: "hex", color: "server", icon: "layers", u: 11, v: 9.5, size: 0.94 },
    { id: "queue", label: "Fan-Out\nQueue", sub: "async events", shape: "hex", color: "dns", icon: "layers", u: 16.5, v: -3.5, size: 0.88 },
    { id: "fanout", label: "Fan-Out\nWorkers", sub: "push IDs", shape: "hex", color: "cdn", icon: "split", u: 16.5, v: 2.5, size: 0.9 },
    { id: "inbox", label: "Redis\nInbox", sub: "500 IDs / user", shape: "hex", color: "cache", icon: "key", u: 16.5, v: 9.5, size: 0.9 },
    { id: "graph", label: "Graph\nDB", sub: "follow edges", shape: "cyl", color: "db", icon: "users", u: 22, v: 2.5, size: 0.84 },
    { id: "db", label: "Post\nDB", sub: "text & media", shape: "cyl", color: "db", icon: "db", u: 22, v: 9.5, size: 0.84 },
  ],
  links: [
    { a: "users", b: "lb" },
    { a: "lb", b: "post", via: [[8.2, 4], [8.2, -1.5]] },
    { a: "lb", b: "feed", via: [[8.2, 4], [8.2, 9.5]] },
    { a: "post", b: "queue", via: [[13.8, -1.5], [13.8, -3.5]] },
    { a: "queue", b: "fanout" },
    { a: "fanout", b: "graph" },
    { a: "fanout", b: "inbox" },
    { a: "feed", b: "inbox" },
    { a: "inbox", b: "db" },
    { a: "post", b: "db", dash: true, via: [[13.8, -1.5], [13.8, 5.5], [19.2, 5.5], [19.2, 9.5]] },
    { a: "feed", b: "graph", dash: true, via: [[13.8, 9.5], [13.8, 6], [19.2, 6], [19.2, 2.5]] },
  ],
  metricsSpec: [],
  learn: [
    "Compare Fan-Out on Write (Push) vs Fan-Out on Read (Pull) and combine them into a Hybrid architecture that handles 100M-follower celebrities",
    "Size 500M DAU (Daily Active Users), 6K peak write QPS (Queries Per Second), 300K peak read QPS, 40 TB (terabytes)/year storage, and 5 TB Redis inbox RAM (Random Access Memory)",
    "Keep timeline loads under 200 ms (milliseconds) p99 (99th percentile) using precomputed Redis Sorted Sets, async fan-out queues, and post hydration with CDN (Content Delivery Network) media",
    "Use cursor-based Snowflake ID pagination instead of SQL (Structured Query Language) OFFSET so live scrolling never skips or duplicates posts",
    "Answer senior interview follow-ups on the Celebrity Problem, Push vs Pull trade-offs, pagination, and ranking latency budgets cleanly",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a News Feed does for everyday people",
      scene: {
        kind: "feed-intro",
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
              rpFlow("Follow 200 friends & creators", "Visiting 200 profiles manually is impossible", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having to <b>walk to 200 different neighborhood houses every morning</b> just to check if anyone pinned a new note on their front door!",
              ) +
              rpCard(
                "what",
                "Why people need a News Feed",
                "Look at your phone on the right: without a feed, pulling to refresh gets stuck checking 200 friends one by one — your screen stays stale and you miss updates from Maya, Sam, and Priya. Press <b>Next</b> to see Maya share a photo!",
              ),
          },
          {
            label: "2 · Post Update",
            html: true,
            text:
              rpPill("Creator action · One tap", "info") +
              rpFlow("Maya picks a photo → Tap Post Now", "Saved & ready for 1,800 followers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping a <b>single postcard at the local post office</b> — Maya writes it once, and the mail service takes care of copying and delivering it to everyone on her list!",
              ) +
              rpCard(
                "what",
                "What happens when Maya shares a photo",
                "Look at Maya&apos;s phone on the left: she picks a photo, adds a caption, and taps <b>Post Now</b>. She does not need to message 1,800 followers individually — the app accepts the post once and immediately starts delivering it behind the scenes.",
              ),
          },
          {
            label: "3 · Timeline Updates",
            html: true,
            text:
              rpPill("Issue resolved · One unified stream", "ok") +
              rpFlow("200 followed accounts", "Merged into Your Scrolling Feed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening your <b>personalized morning newspaper</b> that already gathered stories from all 200 people you care about and placed Maya&apos;s freshest photo right on page one!",
              ) +
              rpCard(
                "what",
                "How the Home Timeline solves the pain",
                "Look at your scrolling feed on the right: the moment you open the app, Maya&apos;s new photo sits cleanly at the top alongside updates from Sam and Priya — switch between <b>Latest</b> and <b>For You</b> to re-sort instantly.",
              ),
          },
          {
            label: "4 · Scroll & Like",
            html: true,
            text:
              rpPill("End payoff · Instant scroll + reactions", "warn") +
              rpFlow("Scroll pastel cards · Tap Like ❤", "Live counter syncs back to Maya", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Flipping through a <b>never-ending magazine</b> where tapping a heart instantly lets Maya know you smiled, and new pages glide in before you even reach the bottom!",
              ) +
              rpCard(
                "what",
                "Why this feels magical at global scale",
                "Whether you follow 50 friends or 1,000 creators, your feed opens in the blink of an eye, scrolls smoothly without repeating posts, and syncs live likes back to creators. Real apps like <b>X (Twitter)</b>, <b>Instagram</b>, <b>LinkedIn</b>, and <b>Threads</b> all solve this exact problem.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see what a News Feed does for everyday users before diving into backend architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two ways to build a News Feed: Push (Fan-Out on Write) vs Pull (Fan-Out on Read)",
      scene: {
        kind: "feed-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Fan-Out on Write (Push)",
            html: true,
            text:
              rpPill("Precomputed inbox · Ultra-fast reads", "ok") +
              rpFlow("User posts → Push post ID to every follower's Redis inbox", "Read feed = 1 fast RAM lookup (~20 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Delivering a printed newspaper to every subscriber's doorstep at 5 AM</b>: the delivery truck does extra work upfront, so when you wake up, your paper is already sitting right outside your door!",
              ) +
              rpCard(
                "what",
                "How Fan-Out on Write (Push) works",
                "The moment Alice publishes a post, background workers look up all of Alice's followers in the <b>Graph DB (Database)</b> and push Alice's tiny 8-byte <code>post_id</code> into each follower's precomputed timeline list in <b>Redis RAM (Random Access Memory)</b>. When Bob opens the app, the Feed Service simply reads Bob's ready-made inbox in <b>~20 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "bad",
                "Where pure Push breaks: the Celebrity Problem",
                "If a regular user has 200 followers, 200 tiny pushes finish in milliseconds. But if a celebrity has <b>100 million followers</b>, pushing 100 million copies on a single post clogs queues for minutes and melts write capacity — plus you waste <b>RAM (Random Access Memory)</b> pushing to inactive users who never log in!",
              ),
          },
          {
            label: "2 · Fan-Out on Read (Pull)",
            html: true,
            text:
              rpPill("On-demand merge · Zero write amplification", "info") +
              rpFlow("User opens feed → Fetch followees' latest posts & merge", "Fast writes · Slow reads at scale", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Walking into a library and pulling the newest issue from 500 different magazine racks yourself</b> every time you want to read the news — publishers do zero delivery work, but you wait while everything is gathered!",
              ) +
              rpCard(
                "what",
                "How Fan-Out on Read (Pull) works",
                "When a celebrity posts, the server writes the post <b>once</b> to the <b>Post DB (Database)</b> and stops — zero fan-out! Later, when Bob opens his home timeline, the Feed Service fetches the list of accounts Bob follows, pulls their recent posts, merges them by timestamp, and returns the top 20.",
              ) +
              rpCard(
                "why",
                "Why production feeds use Hybrid (Push + Pull)",
                "Pull handles 100M-follower celebrities effortlessly, but pulling 500 regular friends on every single scroll at <b>300,000 QPS (Queries Per Second)</b> is far too slow. The winning architecture combines both: <b>Push for regular users</b>, <b>Pull &amp; merge at read time for celebrities</b>!",
              ),
          },
        ],
      },
      text: ["Compare Fan-Out on Write (Push) and Fan-Out on Read (Pull) to see why real social feeds combine both into a Hybrid design."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size the traffic, storage, inbox RAM, and celebrity spike before drawing boxes",
      scene: {
        kind: "feed-sizing",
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
              rpFlow("In scope: Post + Follow + Home Feed", "Target: < 200 ms p99 · High Availability", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>how many lanes a bridge needs and its speed limit</b> before pouring concrete — five minutes of scoping keeps your design focused on the real bottlenecks!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> publish text/photo posts, follow/unfollow users, and load a fast Home Timeline.<br/><b>Out of scope for initial pass:</b> direct messaging, full-text search, and ad bidding auctions.<br/><b>Non-functional SLA (Service Level Agreement):</b> load home feed under <b>200 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, <b>HA (High Availability)</b> over strict consistency (a 1–2 second delay before a new post appears is totally acceptable!).",
              ) +
              rpCard(
                "why",
                "Why eventual consistency is your superpower here",
                "Unlike a bank transfer, nobody notices if a friend's tweet appears 2 seconds later — that lets us push fan-out work off the critical write path into async queues.",
              ),
          },
          {
            label: "2 · 500M DAU · 6K W/s",
            html: true,
            text:
              rpPill("Write traffic math · Publish QPS", "info") +
              rpFlow("100M posts/day ÷ 86,400 s ≈ 1.2K avg", "5× peak burst ≈ 6,000 writes/s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting <b>how many authors drop letters into mailboxes each second</b> — modest compared to readers, until a big live event like the World Cup sends everyone posting at once!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope write QPS (Queries Per Second)",
                "Assume <b>500M DAU (Daily Active Users)</b> where ~20% post once per day = <b>100M new posts/day</b>.<br/>• <b>Average writes:</b> 100M ÷ 86,400 seconds ≈ <b>~1,200 QPS (Queries Per Second)</b>.<br/>• <b>Peak writes (5×):</b> breaking news or live sports can spike publishing to <b>~6,000 writes/s</b>.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "6,000 raw post writes/s is easy for a sharded <b>DB (Database)</b> — the hidden write explosion only happens when those posts <b>fan out</b> to millions of followers!",
              ),
          },
          {
            label: "3 · 300K Peak R/s",
            html: true,
            text:
              rpPill("Read traffic math · ~50:1 read-heavy", "warn") +
              rpFlow("5B feed loads/day ≈ 60K avg R/s", "5× peak burst ≈ 300,000 reads/s", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium scoreboard</b>: one operator updates the score once a minute, while 50,000 fans glance up at it every few seconds!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope read QPS (Queries Per Second)",
                "If <b>500M DAU (Daily Active Users)</b> open or refresh their Home Timeline ~10 times per day:<br/>• <b>Daily reads:</b> 500M × 10 = <b>5 billion feed loads/day</b>.<br/>• <b>Average reads:</b> 5B ÷ 86,400 s ≈ <b>~60,000 QPS (Queries Per Second)</b>.<br/>• <b>Peak reads (5×):</b> plan for <b>~300,000 reads/s</b> under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b>.",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "You can <b>never</b> run a live multi-table <b>SQL (Structured Query Language)</b> join across 300,000 requests/second — reads must be served straight from precomputed in-memory caches!",
              ),
          },
          {
            label: "4 · 40 TB / Year",
            html: true,
            text:
              rpPill("Storage sizing · Text vs Media", "info") +
              rpFlow("100M posts/day × 1 KB ≈ 100 GB/day", "≈ 36.5–40 TB/yr raw (media on CDN)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>tiny index cards (post text) inside the office filing cabinet</b> while storing bulky framed photo albums in a separate warehouse!",
              ) +
              rpCard(
                "what",
                "Splitting lightweight post rows from heavy media",
                "• <b>Post text + metadata:</b> ~1 KB per post × 100M/day ≈ <b>100 GB (gigabytes)/day</b> ≈ <b>~36.5–40 TB (terabytes)/year</b> raw (~110–120 <b>TB (terabytes)</b>/year with 3× replication).<br/>• <b>Photos &amp; videos:</b> if 20% of posts include a 1 MB image/video, that is ~20 <b>TB (terabytes)/day</b> (~7 <b>PB (petabytes)</b>/year) — way too big for the Post <b>DB (Database)</b>! Store blobs in <b>Object Storage (S3)</b> and serve them via a <b>CDN (Content Delivery Network)</b>.",
              ) +
              rpCard(
                "good",
                "Why this split is mandatory",
                "Keeping only tiny text + <b>CDN (Content Delivery Network)</b> links in the Post <b>DB (Database)</b> keeps shards fast, cacheable, and affordable.",
              ),
          },
          {
            label: "5 · 5 TB Inbox RAM",
            html: true,
            text:
              rpPill("Redis inbox sizing · IDs only!", "ok") +
              rpFlow("500M users × 500 post IDs × 8 B = 2 TB raw", "With Redis overhead + replicas ≈ 4–5 TB RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting only <b>tiny numbered coat-check tickets</b> inside each user's mailbox instead of stuffing 500 bulky winter coats into every single mailbox!",
              ) +
              rpCard(
                "what",
                "Why timelines store post IDs — never full post text",
                "If we cached full 1 KB posts in every follower's inbox, memory would explode by 100×. Instead, each user's Redis Sorted Set holds only the latest <b>500 8-byte post IDs</b> (4 KB per user):<br/>• <b>Raw IDs:</b> 500M × 4 KB = <b>2 TB (terabytes)</b>.<br/>• <b>With Redis metadata + replicas:</b> <b>~4–5 TB (terabytes) of RAM (Random Access Memory)</b> spread across a sharded Redis cluster (~80 servers with 64 <b>GB (gigabytes)</b> each).",
              ) +
              rpCard(
                "good",
                "Smart optimization",
                "Evict inactive users (no login in 30 days) using a <b>TTL (Time To Live)</b> to cut <b>RAM (Random Access Memory)</b> cost even further — rebuild their inbox lazily if they return!",
              ),
          },
          {
            label: "6 · 100M Celebrity",
            html: true,
            text:
              rpPill("The signature bottleneck · Hot key", "bad") +
              rpFlow("Regular: 200 followers → 200 pushes (< 5 ms)", "Celebrity: 100M followers → 100M pushes (minutes!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking one mailroom clerk to <b>photocopy and hand-deliver 100 million flyers</b> the instant a pop star says “Hello!” — every normal letter in the building gets stuck behind that single job!",
              ) +
              rpCard(
                "what",
                "Why one celebrity post breaks pure Push",
                "At 100,000 Redis writes/second per shard, fanning out a single post to <b>100 million followers</b> takes <b>1,000 seconds (~16 minutes)</b> of total write work and floods every Redis shard at once — starving regular users' posts.",
              ) +
              rpCard(
                "good",
                "How this math locks in the Hybrid design",
                "Set a follower threshold (e.g., <b>10,000 followers</b>): <b>Push</b> posts from regular users (< 10K) into Redis inboxes, and <b>Pull</b> posts from celebrities (≥ 10K) on read to merge into the feed!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From back-of-the-envelope numbers to Hybrid News Feed architecture",
        subtitle: "How 500M DAU, 300K peak read QPS, 5 TB Redis RAM, and 100M-follower celebrities shape every design decision",
        chain: [
          "500M DAU (6K Peak W/s)",
          "300K Peak R/s (< 200 ms)",
          "40 TB/yr DB + CDN Media",
          "5 TB Redis Inbox (IDs Only)",
          "Hybrid Push + Pull",
        ],
        items: [
          {
            badge: "Reads",
            label: "300,000 peak reads/s (~50:1 read-heavy)",
            detail: "Rules out live SQL joins on every scroll; demands precomputed in-memory timeline caches.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "40 TB/yr text DB + Object Storage / CDN for media",
            detail: "Separates small 1 KB post rows from heavy photos/videos so DB shards stay fast.",
            tone: "info",
          },
          {
            badge: "RAM",
            label: "~5 TB sharded Redis Cluster (post IDs only)",
            detail: "Caching 500 8-byte post IDs per active user avoids duplicating post bodies and cuts RAM 100×.",
            tone: "ok",
          },
          {
            badge: "Hot Key",
            label: "100M-follower Celebrity Spike → Hybrid Model",
            detail: "Push for regular users (< 10K followers), Pull & merge at read time for celebrities.",
            tone: "bad",
          },
        ],
      },
      text: ["Step through 1→6 to size DAU, write/read QPS, storage, Redis inbox RAM, and the 100M-follower celebrity spike."],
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
      show: ["users", "lb", "post", "feed", "queue", "fanout", "inbox", "graph", "db"],
      flows: [
        { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "POST / GET" },
        { from: "lb", to: "post", kind: "request", count: 1, speed: 0.45, label: "6K W/s" },
        { from: "lb", to: "feed", kind: "lookup", count: 3, speed: 0.58, label: "300K R/s" },
        { from: "post", to: "queue", kind: "health", count: 2, speed: 0.44, label: "event" },
        { from: "queue", to: "fanout", kind: "health", count: 2, speed: 0.44 },
        { from: "fanout", to: "graph", kind: "lookup", count: 1, speed: 0.4, label: "followers" },
        { from: "fanout", to: "inbox", kind: "request", count: 2, speed: 0.5, label: "push IDs" },
        { from: "feed", to: "inbox", kind: "lookup", count: 3, speed: 0.6, label: "read IDs" },
        { from: "inbox", to: "db", kind: "request", count: 1, speed: 0.4, label: "hydrate" },
      ],
      captions: {
        inbox: "500 IDs / user · ~20 ms",
        db: "sharded by post_id",
      },
      explains: "db",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Hybrid News Feed Architecture — End to End",
          html: true,
          view: {
            explains: "db",
            show: ["users", "lb", "post", "feed", "queue", "fanout", "inbox", "graph", "db"],
            flows: [
              { from: "users", to: "lb", kind: "request", count: 3, speed: 0.55, label: "POST / GET" },
              { from: "lb", to: "post", kind: "request", count: 1, speed: 0.45, label: "6K W/s" },
              { from: "lb", to: "feed", kind: "lookup", count: 3, speed: 0.58, label: "300K R/s" },
              { from: "post", to: "queue", kind: "health", count: 2, speed: 0.44, label: "event" },
              { from: "queue", to: "fanout", kind: "health", count: 2, speed: 0.44 },
              { from: "fanout", to: "graph", kind: "lookup", count: 1, speed: 0.4, label: "followers" },
              { from: "fanout", to: "inbox", kind: "request", count: 2, speed: 0.5, label: "push IDs" },
              { from: "feed", to: "inbox", kind: "lookup", count: 3, speed: 0.6, label: "read IDs" },
              { from: "inbox", to: "db", kind: "request", count: 1, speed: 0.4, label: "hydrate" },
            ],
            captions: {
              inbox: "500 IDs / user · ~20 ms",
              db: "sharded by post_id",
            },
          },
          text:
            rpPill("Live Blueprint · 300K peak reads/sec", "info") +
            rpFlow("Write: Post API → Queue → Fan-Out → Inbox", "Read: Feed Svc → Inbox + Celebrity Pull → Post DB", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A giant <b>city newspaper network</b>: reporters file stories at the front desk (<b>Post API</b>), conveyor belts (<b>Fan-Out Queue</b>) hand them to mail sorters (<b>Fan-Out Workers</b>) who check the subscriber book (<b>Graph DB</b>) and drop tiny tickets into home mailboxes (<b>Redis Inbox</b>), while a fast concierge (<b>Feed Service</b>) grabs your tickets, mixes in breaking celebrity headlines, and fetches the full articles (<b>Post DB</b>)!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to inspect each component one by one: <b>why we added it</b> and <b>what trade-off or drawback</b> it introduces.",
            ),
        },
        {
          id: "post",
          label: "2 · Post API",
          title: "Post API (Write Service) — Fast Publish & Decoupled Fan-Out",
          html: true,
          view: {
            explains: "post",
            show: ["users", "lb", "post", "queue", "db"],
            flows: [
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.5, label: "POST /posts" },
              { from: "lb", to: "post", kind: "request", count: 2, speed: 0.5, label: "6K W/s" },
              { from: "post", to: "db", kind: "request", count: 2, speed: 0.45, label: "save post" },
              { from: "post", to: "queue", kind: "health", count: 2, speed: 0.48, label: "enqueue" },
            ],
            captions: {
              post: "returns 201 fast",
              queue: "async fan-out",
            },
          },
          text:
            rpPill("Write Path · ~6K peak writes/sec", "info") +
            rpFlow("POST /posts → Save to Post DB + Enqueue", "HTTP 201 Created in < 50 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>post office drop counter</b> that stamps your parcel, hands you a receipt immediately, and tosses the parcel onto a back conveyor belt instead of making you wait while trucks drive to every house!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Post API (Application Programming Interface)",
              "Separating writes from the 300K/s read fleet lets the <b>Post API</b> validate payloads, generate a time-sortable <b>Snowflake ID</b>, persist the post to the <b>Post DB (Database)</b>, drop a lightweight <b>JSON (JavaScript Object Notation)</b> event onto the <b>Fan-Out Queue</b>, and return <b>HTTP (Hypertext Transfer Protocol)</b> <code>201 Created</code> immediately.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Because fan-out happens asynchronously after <code>201 Created</code>, followers see the post <b>1–2 seconds later</b> (eventual consistency). Also, the Load Balancer must run in redundant active-active pairs so the entry point never becomes a <b>SPOF (Single Point of Failure)</b>.",
            ),
        },
        {
          id: "fanout",
          label: "3 · Fan-Out",
          title: "Fan-Out Queue & Workers — Async Delivery Without Blocking Users",
          html: true,
          view: {
            explains: "fanout",
            show: ["post", "queue", "fanout", "graph", "inbox"],
            flows: [
              { from: "post", to: "queue", kind: "health", count: 2, speed: 0.45, label: "post_id" },
              { from: "queue", to: "fanout", kind: "health", count: 2, speed: 0.48 },
              { from: "fanout", to: "graph", kind: "lookup", count: 2, speed: 0.44, label: "get followers" },
              { from: "fanout", to: "inbox", kind: "request", count: 3, speed: 0.54, label: "ZADD IDs" },
            ],
            captions: {
              queue: "Kafka / SQS buffer",
              fanout: "skips celebrities",
            },
          },
          text:
            rpPill("Async Pipeline · Decoupled Push", "ok") +
            rpFlow("Queue → Workers → Graph DB → Redis Inboxes", "Smooths write bursts · Skips celebrities", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fleet of mail-sorting workers behind a conveyor belt</b>: if 10,000 letters arrive at once during a holiday rush, the belt buffers them safely while workers sort them into mailboxes at steady speed!",
            ) +
            rpCard(
              "what",
              "Why we use an async Queue + Fan-Out Workers",
              "When a regular user (< 10K followers) posts, workers pull the event from Kafka, query active follower IDs from the <b>Graph DB (Database)</b>, and pipeline <code>ZADD</code> writes into each follower's <b>Redis Inbox</b>. If the author is a celebrity (≥ 10K followers), workers simply <b>skip fan-out</b> so the queue never backs up!",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Adds operational complexity (consumer lag monitoring, dead-letter queues, and idempotent retries so duplicate queue deliveries never insert the same post twice).",
            ),
        },
        {
          id: "inbox",
          label: "4 · Inbox RAM",
          title: "Redis Inbox Cache — Precomputed Timelines in RAM",
          html: true,
          view: {
            explains: "inbox",
            show: ["fanout", "feed", "inbox"],
            flows: [
              { from: "fanout", to: "inbox", kind: "request", count: 2, speed: 0.5, label: "push post_id" },
              { from: "feed", to: "inbox", kind: "lookup", count: 3, speed: 0.62, label: "top 20 IDs" },
            ],
            captions: {
              inbox: "5 TB RAM · IDs only",
            },
          },
          text:
            rpPill("Speed Layer · ~20 ms Timeline Reads", "ok") +
            rpFlow("Redis Sorted Set (user_id → 500 post_ids)", "O(1) page fetch · ~5 TB sharded RAM", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Giving every active member a <b>personal front-desk cubby holding only 500 tiny claim tickets</b> — grabbing the top 20 tickets takes a split second!",
            ) +
            rpCard(
              "what",
              "Why we cache precomputed timelines in Redis RAM (Random Access Memory)",
              "Each active user gets a Redis Sorted Set keyed by <code>user_id</code>, scored by timestamp/Snowflake ID, capped at <b>500 post IDs</b>. Serving 300,000 peak reads/sec from <b>RAM (Random Access Memory)</b> keeps feed retrieval around <b>~10–20 ms (milliseconds)</b> instead of melting disk databases.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>RAM (Random Access Memory)</b> is expensive (~5 <b>TB (terabytes)</b> total) and volatile. We shard by <code>user_id</code>, replicate across zones for <b>HA (High Availability)</b>, apply a 30-day <b>TTL (Time To Live)</b> to evict inactive users, and rebuild cold inboxes lazily from the <b>Post DB (Database)</b> on cache miss.",
            ),
        },
        {
          id: "graph",
          label: "5 · Graph DB",
          title: "Social Graph DB — Fast Follower & Following Lookups",
          html: true,
          view: {
            explains: "graph",
            show: ["fanout", "feed", "graph"],
            flows: [
              { from: "fanout", to: "graph", kind: "lookup", count: 2, speed: 0.45, label: "followers(author)" },
              { from: "feed", to: "graph", kind: "lookup", count: 2, speed: 0.45, label: "celebs(user)" },
            ],
            captions: {
              graph: "edges + celeb flag",
            },
          },
          text:
            rpPill("Relationship Layer · Who Follows Whom", "info") +
            rpFlow("Adjacency list: user_id ↔ follower_id", "Powers both Push & Celebrity Pull", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>two-way club directory</b>: open to Page A to see everyone who subscribed to Alice (for Push), or open to Page B to see which celebrities Bob follows (for Pull)!",
            ) +
            rpCard(
              "what",
              "Why the Social Graph lives in its own store",
              "Follow relationships are queried on <b>both</b> sides: Fan-Out Workers ask “who follows Alice?” and the Feed Service asks “which celebrities does Bob follow?”. Storing edges in a dedicated graph store (like Meta's TAO or sharded adjacency tables + Redis cache) keeps edge lookups under <b>5 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "When a user unfollows someone or a mute/block happens, old post IDs may still linger in the precomputed Redis Inbox until filtered out at read time or evicted.",
            ),
        },
        {
          id: "feed",
          label: "6 · Feed Svc",
          title: "Feed Service — Hybrid Merge, Hydrate & Rank Under 200 ms",
          html: true,
          view: {
            explains: "feed",
            show: ["users", "lb", "feed", "inbox", "graph", "db"],
            flows: [
              { from: "users", to: "lb", kind: "lookup", count: 2, speed: 0.55, label: "GET /feed" },
              { from: "lb", to: "feed", kind: "lookup", count: 2, speed: 0.55 },
              { from: "feed", to: "inbox", kind: "lookup", count: 2, speed: 0.58, label: "regular IDs" },
              { from: "feed", to: "graph", kind: "lookup", count: 1, speed: 0.42, label: "celeb IDs" },
              { from: "inbox", to: "db", kind: "request", count: 2, speed: 0.45, label: "hydrate posts" },
            ],
            captions: {
              feed: "merge + rank < 200 ms",
            },
          },
          text:
            rpPill("Read Orchestrator · Hybrid Merge", "ok") +
            rpFlow("Redis Inbox + Celebrity Pull → Hydrate → Rank", "Returns 20 rich posts < 200 ms p99", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>head chef plating a dish in 30 seconds</b>: grab the prepped base from the warm tray (Redis Inbox), toss in fresh celebrity specials (Pull), add the full garnishes (Hydrate), and arrange the best bites on top (Rank)!",
            ) +
            rpCard(
              "what",
              "What the Feed Service does on every GET /feed",
              "1) Fetch precomputed regular post IDs from the user's <b>Redis Inbox</b>.<br/>2) Pull recent post IDs from the few celebrities this user follows and merge them.<br/>3) Batch-hydrate full text, author names, and <b>CDN (Content Delivery Network)</b> media links from the Post Cache/<b>Post DB (Database)</b>.<br/>4) Run lightweight ranking and return a crisp <b>JSON (JavaScript Object Notation)</b> page.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Pulling celebrity posts and calling a ranking model adds tail latency. We enforce a strict timeout (e.g., 80 <b>ms (milliseconds)</b>) on the ranker and fall back cleanly to chronological order so <b>p99 (99th percentile)</b> stays under <b>200 ms (milliseconds)</b>.",
            ),
        },
        {
          id: "db",
          label: "7 · Post DB",
          title: "Sharded Post DB — Durable Source of Truth for All Posts",
          html: true,
          view: {
            explains: "db",
            show: ["post", "inbox", "db"],
            flows: [
              { from: "post", to: "db", kind: "request", count: 2, speed: 0.45, label: "write post" },
              { from: "inbox", to: "db", kind: "lookup", count: 2, speed: 0.45, label: "hydrate misses" },
            ],
            captions: {
              db: "40 TB/yr · 3× replicas",
            },
          },
          text:
            rpPill("Durable Storage · Sharded by Post ID", "info") +
            rpFlow("Post text + metadata + CDN URLs", "40 TB/yr raw · Sharded + Post Cache", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>fireproof master library vault</b> where every single article is filed safely once by its unique serial number — while everyone's personal mailboxes only store tiny index numbers pointing back here!",
            ) +
            rpCard(
              "what",
              "Why the Post DB (Database) stores every post once",
              "Storing each post body once (sharded by <code>post_id</code>, with a hot Post Cache in front for viral posts) handles <b>~40 TB (terabytes)/year</b> cleanly. If an author edits or deletes a post, updating <b>one single row</b> immediately updates what every follower sees on hydration!",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Hydrating 20 post IDs per feed load means multi-get batch queries across shards — which is why we place a hot <b>Post Object Cache</b> in front of the <b>Post DB (Database)</b> so viral celebrity posts never hammer disk.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Hybrid News Feed system diagram",
        subtitle: "Every component on the write path and read path — why it exists and what trade-off it introduces",
        chain: [
          "Users (300K R/s)",
          "Load Balancer",
          "Post API → Fan-Out Queue",
          "Fan-Out Workers + Graph DB",
          "Redis Inbox + Feed Svc",
          "Sharded Post DB + CDN",
        ],
        items: [
          {
            badge: "Write",
            label: "Post API + Fan-Out Queue",
            detail: "Persists the post once and enqueues an async fan-out event so publishing returns HTTP 201 in under 50 ms.",
            tone: "info",
          },
          {
            badge: "Push",
            label: "Fan-Out Workers + Graph DB",
            detail: "Pushes tiny 8-byte post IDs into active followers' Redis Inboxes for regular users while skipping celebrities.",
            tone: "ok",
          },
          {
            badge: "Cache",
            label: "Sharded Redis Inbox (~5 TB RAM)",
            detail: "Holds 500 precomputed post IDs per active user so feed reads take ~20 ms instead of live DB joins.",
            tone: "ok",
          },
          {
            badge: "Read",
            label: "Feed Service (Hybrid Merge + Rank)",
            detail: "Merges Redis Inbox IDs with on-demand celebrity pulls, hydrates post bodies, and ranks under 200 ms p99.",
            tone: "warn",
          },
          {
            badge: "Data",
            label: "Sharded Post DB + Object Storage / CDN",
            detail: "Stores 40 TB/yr of post text once by post_id and offloads heavy photos/videos to CDN edge servers.",
            tone: "info",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Evolve from a slow SQL join to a resilient Hybrid Push + Pull architecture",
      scene: {
        kind: "feed-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Basic SQL Join",
            html: true,
            text:
              rpPill("Stage 1 · Naive MVP (Minimum Viable Product)", "bad") +
              rpFlow("SELECT * FROM posts JOIN follows ORDER BY created_at", "Collapses under 300K peak R/s", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking one librarian to <b>re-scan 500 people's diaries and hand-sort every page by date</b> every single time someone asks “what's new?”!",
              ) +
              rpCard(
                "what",
                "Stage 1: Single DB (Database) with live SQL (Structured Query Language) joins",
                "On day one, a single relational <b>DB (Database)</b> with <code>posts</code> and <code>follows</code> tables works for a few hundred users. Every <code>GET /feed</code> runs a live <code>JOIN</code> + <code>ORDER BY created_at DESC LIMIT 20</code>.",
              ) +
              rpCard(
                "bad",
                "Where Stage 1 collapses",
                "If a user follows 500 accounts, one feed load scans hundreds of timelines and sorts on the fly. Multiply that by <b>300,000 peak QPS (Queries Per Second)</b> and the database <b>CPU (Central Processing Unit)</b> hits 100% instantly, blowing way past our <b>200 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>.",
              ),
          },
          {
            label: "2 · Push Inbox Cache",
            html: true,
            text:
              rpPill("Stage 2 · Precomputed Redis Inboxes", "ok") +
              rpFlow("Post → Queue → Workers → Redis Sorted Set", "GET /feed reads 20 IDs in ~20 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pre-packing every subscriber's morning lunchbox overnight</b> so when 300,000 commuters arrive at 8 AM, they just grab their box and walk out in 2 seconds!",
              ) +
              rpCard(
                "what",
                "How Fan-Out on Write fixes read latency",
                "Move the expensive work from read time to write time! When Alice posts, the <b>Post API (Application Programming Interface)</b> drops an event on Kafka. <b>Fan-Out Workers</b> look up Alice's followers and push Alice's 8-byte <code>post_id</code> into each follower's <b>Redis</b> Sorted Set in <b>RAM (Random Access Memory)</b>.",
              ) +
              rpCard(
                "good",
                "Massive read win",
                "<code>GET /feed</code> drops from a multi-second <b>SQL (Structured Query Language)</b> join down to a single O(1) Redis range query (~10–20 <b>ms (milliseconds)</b>).",
              ),
          },
          {
            label: "3 · Celebrity Bottleneck",
            html: true,
            text:
              rpPill("Stage 3 · The Hot-Key Disaster", "bad") +
              rpFlow("1 Celebrity post (100M followers)", "100M Redis writes → Queue lag & write storm!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A single <b>mega-concert letting 100 million fans rush one tiny subway escalator at once</b> — normal commuters across the whole city get stranded behind the jam!",
              ) +
              rpCard(
                "what",
                "What breaks when pure Push meets a celebrity",
                "A normal user's post triggers ~200 Redis writes. A celebrity with <b>100 million followers</b> triggers <b>100 million writes</b> from a single tap! Fan-out queues back up for minutes, Redis clusters spike on write CPU, and friends' normal posts arrive late.",
              ) +
              rpCard(
                "why",
                "Also wastes memory on ghost followers",
                "Millions of those 100M accounts have not opened the app in months — pushing IDs into inactive inboxes burns <b>RAM (Random Access Memory)</b> for zero readers.",
              ),
          },
          {
            label: "4 · Hybrid Push + Pull",
            html: true,
            text:
              rpPill("Stage 4 · Production Gold Standard", "ok") +
              rpFlow("Regular (< 10K) → Push to Redis", "Celebrity (≥ 10K) → Pull & merge on read", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Home delivery for local neighborhood newsletters, plus picking up the national front-page paper at the corner stand</b> — no truck ever tries to deliver 100 million copies at once!",
              ) +
              rpCard(
                "what",
                "How Hybrid Fan-Out solves both halves",
                "• <b>Regular accounts (< 10,000 followers):</b> keep <b>Fan-Out on Write (Push)</b> into active followers' Redis Inboxes.<br/>• <b>Celebrities (≥ 10,000 followers):</b> <b>skip fan-out</b>! Store their recent posts in a tiny celebrity timeline cache. When Bob opens his feed, the Feed Service merges Bob's Redis Inbox with the 5–10 celebrities Bob follows in memory.",
              ) +
              rpCard(
                "good",
                "Best of both worlds",
                "Write queues stay smooth even when a 100M-follower star posts, and read latency stays well under <b>200 ms (milliseconds)</b> because most users follow only a handful of celebrities.",
              ),
          },
          {
            label: "5 · Hydrate & Rank",
            html: true,
            text:
              rpPill("Stage 5 · Turn IDs into Rich Posts", "info") +
              rpFlow("Merged post_ids → Post Cache / DB + CDN URLs", "Filter mutes + Score top 20 posts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Taking <b>20 coat-check numbers to the counter</b> to fetch the actual coats, checking that none were recalled, and handing you your favorite jacket first!",
              ) +
              rpCard(
                "what",
                "Hydration, filtering, and ranking",
                "Because Redis Inboxes store only 8-byte <code>post_id</code>s, the Feed Service runs a batched <code>MGET</code> against a hot <b>Post Object Cache</b> (falling back to the <b>Post DB (Database)</b> on misses) to attach text, author info, like counts, and <b>CDN (Content Delivery Network)</b> image links. It filters deleted/blocked authors and scores the candidates before returning the top 20.",
              ) +
              rpCard(
                "good",
                "Bonus win on edits & deletes",
                "Because post text is hydrated fresh from one source of truth, deleting a toxic post removes it from every feed immediately without hunting through 100M Redis inboxes!",
              ),
          },
          {
            label: "6 · Shards & Failover",
            html: true,
            text:
              rpPill("Stage 6 · Sharding & Graceful Degradation", "ok") +
              rpFlow("Shard Inboxes by user_id · Posts by post_id", "Ranker timeout → Chronological fallback", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>multiple regional power grids and an emergency backup mode</b> — if the fancy lighting dimmer fails, the regular ceiling lights stay on so nobody is left in the dark!",
              ) +
              rpCard(
                "what",
                "How the system survives traffic spikes and outages",
                "• <b>Sharding:</b> shard Redis Inboxes by <code>user_id</code> (1 shard per feed read) and the <b>Post DB (Database)</b> by <code>post_id</code> (Snowflake ID).<br/>• <b>Viral hot-key defense:</b> replicate hot celebrity post objects across multiple cache nodes or local app-server memory.<br/>• <b>Graceful degradation:</b> if the <b>ML (Machine Learning)</b> ranker times out (> 80 <b>ms (milliseconds)</b>), return reverse-chronological posts; if a user's Redis Inbox misses, rebuild it lazily from recent followees.",
              ) +
              rpCard(
                "good",
                "High Availability preserved",
                "Users always get a fast, working feed even when a secondary subsystem degrades.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Evolving the News Feed architecture to 300K peak QPS",
        subtitle: "From naive SQL joins to Hybrid Push + Pull, batched hydration, sharding, and graceful failover",
        chain: [
          "Basic SQL (Too Slow)",
          "Push to Redis Inbox",
          "Skip 100M Celebrities",
          "Hybrid Merge on Read",
          "Hydrate + Rank (< 200 ms)",
          "Shard & Fallback",
        ],
        items: [
          {
            badge: "Push",
            label: "Async Fan-Out for Regular Users",
            detail: "Precomputes 500 post IDs per active user in Redis Sorted Sets for ~20 ms reads.",
            tone: "ok",
          },
          {
            badge: "Hybrid",
            label: "On-Demand Pull for Celebrities",
            detail: "Eliminates 100M-write storms by merging celebrity posts at read time.",
            tone: "ok",
          },
          {
            badge: "Hydrate",
            label: "Batched Post Cache + CDN Media",
            detail: "Turns 8-byte IDs into full posts while making edits and deletes instantaneous.",
            tone: "info",
          },
          {
            badge: "HA",
            label: "Sharding + Chronological Fallback",
            detail: "Shards by user_id and post_id, degrading gracefully if ranking or cache slows down.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to evolve from a naive SQL join to Hybrid Push + Pull, hydration, sharding, and failover."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four critical News Feed trade-offs interviewers always probe",
      scene: {
        kind: "feed-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Hybrid Threshold",
            html: true,
            text:
              rpPill("Tuning Push vs Pull", "ok") +
              rpFlow("Followers < 10K → Push · ≥ 10K → Pull", "Skip inactive users (30-day TTL)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>cafe deciding when to deliver orders to tables versus calling names at the pickup counter</b>: small groups get table service, while a 500-person tour bus picks up at the express counter!",
              ) +
              rpCard(
                "what",
                "How to pick and tune the celebrity cutoff",
                "There is no single magic number — teams tune the threshold (commonly <b>5K–50K followers</b>, e.g., <b>10,000</b>) based on write queue capacity and read latency budgets. Pair it with <b>active-user filtering</b>: only push to followers who logged in within the last 30 days (evict dormant inboxes via Redis <b>TTL (Time To Live)</b>).",
              ) +
              rpCard(
                "why",
                "What if someone crosses the threshold overnight?",
                "Store a simple <code>is_celebrity</code> flag on the user profile (updated asynchronously when follower count crosses 10K) so Fan-Out Workers and the Feed Service switch strategies seamlessly.",
              ),
          },
          {
            label: "2/4 · Cursor Pagination",
            html: true,
            text:
              rpPill("Infinite scroll accuracy", "warn") +
              rpFlow("OFFSET 20 → Drifts & duplicates posts!", "Cursor (before_id = last Snowflake ID) → Exact!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Bookmarking the exact sentence you finished reading</b> instead of saying “give me line 21 from the top” while someone keeps inserting new paragraphs at the top of the page!",
              ) +
              rpCard(
                "what",
                "Why SQL (Structured Query Language) OFFSET breaks live feeds",
                "If you request <code>OFFSET 20 LIMIT 20</code> while 3 new posts arrive at the top, every row shifts down by 3 — so page 2 shows <b>3 duplicate posts</b> you already saw! Worse, deep <code>OFFSET 10000</code> forces the database to scan and discard 10,000 rows.",
              ) +
              rpCard(
                "good",
                "How Snowflake cursor pagination fixes both",
                "Pass the last seen time-ordered <b>Snowflake ID</b> as a cursor: <code>GET /feed?cursor=984210&amp;limit=20</code>. The query runs <code>WHERE post_id &lt; 984210 LIMIT 20</code> in O(log N) with <b>zero duplicates and zero skipped posts</b>!",
              ),
          },
          {
            label: "3/4 · Media & CDN",
            html: true,
            text:
              rpPill("Offload heavy bytes", "info") +
              rpFlow("Client → Presigned URL → Object Storage → CDN", "Post DB stores only tiny CDN link", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing guests a <b>tiny coat-check tag pointing to a local cloakroom near their exit</b> instead of mailing a 10-pound suitcase inside every postcard!",
              ) +
              rpCard(
                "what",
                "Keeping photos and videos out of the Post DB (Database)",
                "Never stream multi-megabyte videos through your <b>Post API (Application Programming Interface)</b> or store blobs in the <b>Post DB (Database)</b>. Instead, the client requests a presigned upload URL, uploads directly to <b>Object Storage (S3)</b>, triggers async transcoding/thumbnails, and saves only the short <b>CDN (Content Delivery Network)</b> URL in the post row.",
              ) +
              rpCard(
                "good",
                "Huge latency & cost win",
                "Viewers download images from a nearby <b>CDN (Content Delivery Network)</b> edge server in ~20 <b>ms (milliseconds)</b> instead of crossing the ocean to your origin database.",
              ),
          },
          {
            label: "4/4 · Ranking & Latency",
            html: true,
            text:
              rpPill("Budgeting < 200 ms p99", "warn") +
              rpFlow("500 Candidates → Fast Filter → ML Scorer → Top 20", "Hard 80 ms timeout → Chronological fallback", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>talent show using two rounds</b>: a 5-second quick screen narrows 500 applicants to 50 finalists, and only those 50 perform for the judges — keeping the whole show on schedule!",
              ) +
              rpCard(
                "what",
                "Staying inside the 200 ms (milliseconds) p99 (99th percentile) budget",
                "Break down the 200 <b>ms (milliseconds)</b> budget: ~20 ms Redis Inbox + Celebrity Pull, ~30 ms batch Hydration, ~80 ms two-stage ranking (lightweight filter → ML scorer using recency, affinity, and engagement), and ~70 ms network/serialization headroom.",
              ) +
              rpCard(
                "bad",
                "Avoid this common trap",
                "Never run a heavy ML model over 10,000 raw posts synchronously — cap candidate retrieval to ~200–500 posts and always wire a <b>chronological fallback</b> if the ranker times out!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four deep-dive trade-offs in News Feed design",
        subtitle: "Hybrid cutoffs, cursor pagination, CDN media offloading, and strict p99 ranking budgets",
        chain: [
          "10K Hybrid Cutoff + TTL",
          "Snowflake Cursor Paging",
          "Presigned S3 + CDN Edge",
          "2-Stage Ranking + Fallback",
        ],
        items: [
          {
            badge: "Cutoff",
            label: "10K Follower Threshold + Active-User TTL",
            detail: "Balances write amplification against read merges and stops wasting RAM on dormant accounts.",
            tone: "ok",
          },
          {
            badge: "Paging",
            label: "Cursor Pagination over SQL OFFSET",
            detail: "Uses time-sortable Snowflake IDs so live posts arriving at the top never cause duplicate scroll items.",
            tone: "warn",
          },
          {
            badge: "Media",
            label: "Direct Object Storage Upload + CDN Delivery",
            detail: "Keeps heavy photos/videos off Post API and Post DB while serving users from nearby edge nodes.",
            tone: "info",
          },
          {
            badge: "Rank",
            label: "Bounded 80 ms Scorer + Chronological Fallback",
            detail: "Protects the 200 ms p99 SLA even if the ML ranking service slows down during traffic spikes.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to master Hybrid thresholds, cursor pagination, CDN media offloading, and ranking latency budgets."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right News Feed architecture for 4 real-world apps",
      scene: {
        kind: "feed-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Friends-Only App",
            html: true,
            text:
              rpPill("Best fit: Pure Fan-Out on Write (Push)", "ok") +
              rpFlow("Max ~500 friends per user", "Precomputed Redis Inbox → ~15 ms reads", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>private family group chat</b> where nobody has more than 50 relatives — sending a copy directly to every member's inbox is effortless and instant!",
              ) +
              rpCard(
                "what",
                "Why closed-friend networks (e.g., BeReal, private family apps) pick Pure Push",
                "When the product caps friends at ~500–5,000, the <b>Celebrity Problem does not exist</b>! Pure Fan-Out on Write into <b>Redis</b> Sorted Sets gives ultra-fast ~15 <b>ms (milliseconds)</b> reads with a super simple Feed Service (zero read-time celebrity merge logic).",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Upgrade to <b>Hybrid Push + Pull</b> only if the product introduces public creator accounts with uncapped follower counts.",
              ),
          },
          {
            label: "Celebrity / Global News",
            html: true,
            text:
              rpPill("Best fit: Hybrid Push + Pull + Hot Post Cache", "ok") +
              rpFlow("Regular → Push · Celebrities (≥ 10K) → Pull & Merge", "Zero write storms · < 200 ms p99", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Delivering local club flyers door-to-door while posting national breaking headlines on giant highway billboards</b> everyone glances at as they drive by!",
              ) +
              rpCard(
                "what",
                "Why Twitter/X and Instagram rely on Hybrid Push + Pull",
                "Public social networks have an extreme power-law graph: 99% of users have < 1,000 followers, while 0.01% have 10M–100M followers. Hybrid keeps regular feeds precomputed in <b>Redis RAM (Random Access Memory)</b> while pulling celebrity timelines on read — paired with a replicated <b>Post Object Cache</b> so viral tweets never melt a single shard.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never treat a 50M-follower account like a regular push user — one breaking tweet will stall your entire fan-out queue!",
              ),
          },
          {
            label: "Brand-New Startup",
            html: true,
            text:
              rpPill("Best fit: Fan-Out on Read (Pull) + Indexed DB", "info") +
              rpFlow("Indexed SQL / Short Read Cache", "Ship in days · Zero fan-out infra", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a <b>neighborhood coffee cart before buying a fleet of refrigerated delivery trucks</b> — serve your first 10,000 customers cleanly and add heavy logistics once demand proves it!",
              ) +
              rpCard(
                "what",
                "Why early-stage apps start with Fan-Out on Read (Pull)",
                "At 50K <b>DAU (Daily Active Users)</b> (~50–200 <b>QPS (Queries Per Second)</b>), a well-indexed relational <b>DB (Database)</b> plus a short 30-second Redis page cache handles Pull feeds easily — with zero Kafka queues, zero fan-out workers, and zero stale-inbox bugs.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Introduce async Fan-Out on Write (and Hybrid) once read latency climbs past 150 <b>ms (milliseconds)</b> or read traffic passes ~5K–10K <b>QPS (Queries Per Second)</b>.",
              ),
          },
          {
            label: "Algorithmic For-You",
            html: true,
            text:
              rpPill("Best fit: Candidate Retrieval + ML Ranker + Fallback", "warn") +
              rpFlow("In-Network + Out-of-Network Candidates → 2-Stage Rank", "Personalized discovery < 200 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smart DJ mixing songs from your own playlist plus trending tracks people like you loved tonight</b> — with a backup playlist ready if the recommender lags!",
              ) +
              rpCard(
                "what",
                "Going beyond strict follow graphs (TikTok / X For-You)",
                "When feeds mix posts from accounts you follow (<b>in-network</b> via Hybrid Push + Pull) with recommended posts from strangers (<b>out-of-network</b> via topic/embedding indexes), gather ~500 candidates in parallel, run a fast two-stage ML ranker within an 80 <b>ms (milliseconds)</b> budget, and fall back to the chronological Redis Inbox if the ranker degrades.",
              ) +
              rpCard(
                "why",
                "Why interviewers love hearing this distinction",
                "Shows you understand the difference between a <b>Following feed</b> (graph-driven) and a <b>For-You discovery feed</b> (candidate retrieval + ranking).",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see when Pure Push, Hybrid Push + Pull, Pure Pull, or Algorithmic For-You wins."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "feed-interview",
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
              rpFlow("500M DAU · 6K W/s · 300K R/s · 5 TB Redis", "Hybrid Push + Pull · Cursor Paging · < 200 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining a whole newspaper empire in four beats</b>: fast drop-off (Post API + Queue), pre-packed mailboxes for friends (Push), corner newsstands for superstars (Pull), and instant article lookup (Post Cache + CDN)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A News Feed like Twitter/X is ~50:1 read-heavy — around 500M <b>DAU (Daily Active Users)</b>, 6K peak write <b>QPS (Queries Per Second)</b>, and 300K peak read <b>QPS</b> with a 200 <b>ms (milliseconds)</b> <b>p99 (99th percentile)</b> target. Because live <b>SQL (Structured Query Language)</b> joins collapse at 300K reads/s and pure Push melts on 100M-follower celebrities, I use a <b>Hybrid Push + Pull</b> architecture. Regular users' posts fan out asynchronously via Kafka into active followers' <b>Redis</b> Sorted Sets (~5 <b>TB (terabytes)</b> of <b>RAM (Random Access Memory)</b> storing 500 post IDs per user), while celebrity posts are pulled and merged at read time. We batch-hydrate post text from a sharded <b>Post DB (Database)</b> + cache, serve heavy media from a <b>CDN (Content Delivery Network)</b>, and paginate with Snowflake cursors.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects read/write sizing directly to Hybrid Push + Pull, memory efficiency, and sub-200 ms p99 latency in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Celebrity Problem",
            html: true,
            text:
              rpPill("Follow-up 1 · 100M-Follower Hot Key", "bad") +
              rpFlow("Skip fan-out for ≥ 10K followers", "Pull & merge on read + Replicated Post Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Refusing to mail 100 million paper flyers</b> and instead pinning the celebrity's announcement on a replicated front-window board everyone glances at when they walk in!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If a celebrity with 100 million followers posts under pure Push, fanning out 100 million writes clogs the async queue for minutes and wastes <b>RAM (Random Access Memory)</b> on inactive followers. I solve this with a <b>Hybrid</b> threshold (e.g., 10K followers): Fan-Out Workers skip celebrity posts completely, and the Feed Service pulls recent posts from the few celebrities a user follows and merges them in memory with their Redis Inbox. To stop viral reads from melting one shard, I replicate hot celebrity post objects across multiple cache nodes.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “just add more Fan-Out Workers” — that still slams the Redis cluster with 100 million writes for one post!",
              ),
          },
          {
            label: "Q2 · Push vs Pull",
            html: true,
            text:
              rpPill("Follow-up 2 · Trade-off Mastery", "info") +
              rpFlow("Push = Fast reads, heavy fan-out writes", "Pull = Fast writes, slow read merges → Hybrid", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pre-cooking popular dishes before the dinner rush (Push) versus cooking rare specials to order (Pull)</b> — great kitchens do both!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>Fan-Out on Write (Push)</b> precomputes each user's timeline in <b>Redis</b> so reads take ~20 <b>ms (milliseconds)</b>, but suffers from write amplification on celebrities and wasted memory for dormant users. <b>Fan-Out on Read (Pull)</b> has zero write amplification and handles celebrities effortlessly, but merging 500 friends on every scroll blows past 200 <b>ms (milliseconds)</b> at 300K <b>QPS (Queries Per Second)</b>. Combining Push for regular active users with Pull for celebrities gives us fast reads and safe writes.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning a 30-day <b>TTL (Time To Live)</b> to skip pushing to inactive accounts shows real production cost awareness.",
              ),
          },
          {
            label: "Q3 · Pagination",
            html: true,
            text:
              rpPill("Follow-up 3 · Infinite Scroll Bugs", "warn") +
              rpFlow("OFFSET shifts on live writes", "Snowflake ID cursor (WHERE id < cursor LIMIT 20)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Placing a sticky note on the exact post you just read</b> rather than counting “20 down from the top” while new posts keep stacking on top!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In a live News Feed, <b>SQL (Structured Query Language)</b> <code>OFFSET</code> pagination breaks because new posts arriving at the top shift every row down, causing users to see duplicate posts on the next page — and deep offsets scan and discard thousands of rows. Instead, I use <b>cursor-based pagination</b> with time-sortable 64-bit <b>Snowflake IDs</b>: the client sends the last seen <code>post_id</code> as a cursor, and we fetch <code>post_id &lt; cursor LIMIT 20</code> in O(log N) with zero duplicates.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Using raw wall-clock timestamps alone as cursors — two posts created in the same millisecond can tie and get skipped unless you include a unique ID tie-breaker like Snowflake!",
              ),
          },
          {
            label: "Q4 · Ranking Latency",
            html: true,
            text:
              rpPill("Follow-up 4 · Staying Under 200 ms p99", "ok") +
              rpFlow("Cap 500 candidates → 2-stage scorer (80 ms max)", "Timeout → Chronological fallback", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Setting a strict kitchen timer on plating garnishes</b> — if the fancy sauce takes too long, serve the hot meal right away so no diner ever waits hungry!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To keep ranked feeds under our <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>, I budget latency strictly: ~20 ms for Redis Inbox + Celebrity Pull, ~30 ms for batched Post Cache hydration, and a hard ~80 ms cap for two-stage ranking (fast heuristic filter down to ~100 candidates, then a lightweight ML scorer). If the ranking service times out or degrades, the Feed Service degrades gracefully to reverse-chronological order so <b>HA (High Availability)</b> is never compromised.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you design for tail latency and graceful degradation instead of assuming every ML service always replies instantly.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second News Feed pitch and all 4 interview follow-up questions on celebrities, Push vs Pull, pagination, and ranking latency."],
      learned: 5,
    }),
  ],
};
