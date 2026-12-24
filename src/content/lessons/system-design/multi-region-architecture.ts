import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Multi-Region Design — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Topologies       · Active-Passive, Active-Active, and Cell / Geo-Pin side by side
 *   2 Traffic & Flow   · What, Why, Geo DNS, Anycast Edge, Write Home, Cross-Region, and Failover
 *   3 Data & Conflicts · Replication, Async Conflicts, CRDT / LWW, Geo-Pinning, GDPR Rules, and Spanner/HLC
 *   4 Real Patterns    · Active-Passive, Follow-the-Sun, Active-Active, and Cell Architecture
 *   5 Choose           · Global Social Feed, EU Banking SaaS, Regional E-Commerce, and Global Chat App
 *   6 Interview        · Interactive whiteboard Q&As (Full flow, Active-Active, Write Conflict, Data Residency, Speed of Light)
 *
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

export const multiRegionLesson: Lesson = {
  slug: "multi-region-architecture",
  title: "Multi-Region Design",
  subtitle:
    "Design global systems across continents using Active-Passive, Active-Active, and Cell / Geo-Pinning — mastering Geo DNS (Domain Name System), Anycast Edge, conflict resolution, GDPR (General Data Protection Regulation) residency, and speed-of-light physics.",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Compare Active-Passive, Active-Active, and Cell / Geo-Pin multi-region topologies by latency, blast radius, and complexity",
    "Route global users cleanly with Geo DNS (Domain Name System), Anycast BGP (Border Gateway Protocol) edge, and write-home forwarding",
    "Handle cross-region data replication, async write conflicts, CRDT (Conflict-free Replicated Data Type) vs LWW (Last-Write-Wins), and Spanner / HLC (Hybrid Logical Clock) ordering",
    "Enforce GDPR (General Data Protection Regulation) data residency with strict regional geo-pinning and isolated cell boundaries",
    "Defend multi-region trade-offs in system design interviews, including speed-of-light RTT (Round-Trip Time) limits and regional failover",
  ],
  steps: [
    base({
      short: "Topologies",
      tag: "PROBLEM",
      title: "Three multi-region topologies every global architect compares",
      scene: {
        kind: "mr-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Multi-region topologies",
        moments: [
          {
            label: "1 · Active-Passive",
            html: true,
            text:
              rpPill("Primary + standby backup", "info") +
              rpFlow("All live traffic → US Primary", "Async copy → EU Standby (disaster backup)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>main restaurant kitchen with a spare backup kitchen</b> across town: every diner eats from the main kitchen today, while the backup stays stocked and ready in case a fire shuts the main building down!",
              ) +
              rpCard(
                "what",
                "How Active-Passive works",
                "One <b>Primary Region</b> serves 100% of live reads and writes, while a <b>Standby Region</b> receives continuous background copies of the <b>DB (database)</b>. If the primary fails, <b>DNS (Domain Name System)</b> flips traffic to the standby. Because only one region accepts writes, you get <b>zero write conflicts</b> and simple operations.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Far-away users in <b>APAC (Asia-Pacific)</b> or the <b>EU (European Union)</b> still pay a long cross-ocean <b>RTT (Round-Trip Time)</b> of ~<b>180 ms (milliseconds)</b>, and failover takes minutes — giving a higher <b>RTO (Recovery Time Objective)</b> and potential <b>RPO (Recovery Point Objective)</b> data loss if async lag was not flushed.",
              ),
          },
          {
            label: "2 · Active-Active",
            html: true,
            text:
              rpPill("All regions live at once", "ok") +
              rpFlow("US + EU + APAC serve locally (~25 ms)", "Bi-directional sync across oceans", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Three <b>busy coffee shops in New York, London, and Tokyo all taking orders at the same time</b> — every customer gets a 25-second latte locally, and the shops continuously text each other their updated loyalty-point totals!",
              ) +
              rpCard(
                "what",
                "How Active-Active works",
                "Every region handles live reads <i>and</i> writes for nearby users, cutting local response time down to ~<b>25 ms (milliseconds)</b> and surviving an entire regional outage with near-zero <b>RTO (Recovery Time Objective)</b>. However, two users on different continents can edit the same record at the same time, forcing you to solve <b>async write conflicts</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never jump to Active-Active by default: bi-directional replication is hard, clock skew breaks naive <b>LWW (Last-Write-Wins)</b>, and a global bug can still cascade across all regions if not isolated.",
              ),
          },
          {
            label: "3 · Cell / Geo-Pin",
            html: true,
            text:
              rpPill("Isolated home-region pods", "ok") +
              rpFlow("EU user → EU Cell · US user → US Cell", "Zero cross-region write conflicts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>cruise ship built with watertight bulkheads</b>: each passenger stays in their own home cabin section, so even if one section floods, the rest of the ship stays dry and sailing!",
              ) +
              rpCard(
                "what",
                "How Cell / Geo-Pinning works",
                "Instead of copying every user's data everywhere, each user or tenant is <b>pinned to one home region or self-contained Cell</b> (its own app servers, cache, and <b>DB (database)</b>). Users get fast ~<b>20 ms (milliseconds)</b> local reads and writes, strict <b>GDPR (General Data Protection Regulation)</b> residency compliance, and a tiny failure <b>blast radius</b>.",
              ) +
              rpCard(
                "good",
                "Why senior architects love it",
                "Gives you Active-Active speed for 99% of requests while keeping single-writer simplicity — used by Slack, Shopify, and Amazon's cell-based architecture.",
              ),
          },
        ],
      },
      text: ["Click each topology to compare Active-Passive, Active-Active, and Cell / Geo-Pin on latency, conflicts, and blast radius."],
      learned: 1,
    }),

    base({
      short: "Traffic & Flow",
      tag: "TECHNIQUE",
      title: "How global traffic enters, routes, writes, and fails over across regions",
      scene: {
        kind: "mr-active",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Global traffic & failover",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Multi-region vs Multi-AZ", "info") +
              rpFlow("Multi-AZ (~2 ms, same metro)", "Multi-Region (~80–250 ms, across continents)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>two backup generators in the same city</b> (Multi-AZ) versus <b>opening whole separate offices in New York, Frankfurt, and Tokyo</b> (Multi-Region) so a regional blackout or ocean distance never stops you!",
              ) +
              rpCard(
                "what",
                "What Multi-Region Architecture actually is",
                "A single region already spans multiple <b>AZs (Availability Zones)</b> — separate nearby data centers ~<b>2 ms (milliseconds)</b> apart. <b>Multi-Region Design</b> deploys full application stacks and data stores across geographically distant continents (e.g., <b>US (United States)</b>, <b>EU (European Union)</b>, and <b>APAC (Asia-Pacific)</b>) separated by ~<b>80–250 ms (milliseconds)</b> of fiber-optic travel.",
              ) +
              rpCard(
                "why",
                "Start simple first",
                "Most startups only need 1 region with 3 <b>AZs (Availability Zones)</b> plus a <b>CDN (Content Delivery Network)</b>. You graduate to Multi-Region only when latency, uptime, or privacy laws demand it.",
              ),
          },
          {
            label: "2 · Why",
            html: true,
            text:
              rpPill("3 real business drivers", "ok") +
              rpFlow("Speed + Survival + Law", "Latency · Disaster Recovery · GDPR Residency", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Why a global pizza chain opens local kitchens in Paris and Tokyo instead of shipping pies from New York: <b>hotter food (speed)</b>, <b>open during a local storm (survival)</b>, and <b>local food-safety rules (compliance)</b>!",
              ) +
              rpCard(
                "what",
                "The 3 reasons to go Multi-Region",
                "1. <b>Speed (Physics)</b>: Light in fiber travels at ~200 km per <b>ms (millisecond)</b>, so New York ↔ Tokyo takes ~<b>160 ms (milliseconds)</b> round-trip at best — putting servers near users cuts wait time dramatically.<br/>2. <b>Survival (Disaster Recovery)</b>: Survive a complete regional cloud outage, power grid loss, or undersea cable cut.<br/>3. <b>Law (Data Residency)</b>: Laws like <b>GDPR (General Data Protection Regulation)</b> require citizen personal data to stay inside regional borders.",
              ) +
              rpCard(
                "good",
                "Interview rule",
                "Always state <i>which</i> of these 3 drivers you are optimizing for before drawing a single box — each driver points to a different topology!",
              ),
          },
          {
            label: "3 · Geo DNS",
            html: true,
            text:
              rpPill("Location-aware DNS lookup", "info") +
              rpFlow("Tokyo user asks DNS", "Returns APAC IP · Cached by TTL (60 s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a <b>national 1-800 directory</b> that looks at your area code and hands you the phone number of the closest branch — fast and simple, though if you wrote that number on a sticky note, you won't notice for 60 seconds if the branch closes!",
              ) +
              rpCard(
                "what",
                "How Geo DNS (Domain Name System) routing works",
                "<b>Geo DNS (Domain Name System)</b> (or latency-based routing) inspects the user's location and returns the <b>IP (Internet Protocol)</b> address of the nearest healthy region. Every record carries a <b>TTL (Time to Live)</b> — typically <b>30–60 seconds</b> — telling resolvers how long to cache that answer.",
              ) +
              rpCard(
                "bad",
                "Watch out: Sticky DNS caches",
                "Even if you flip <b>DNS (Domain Name System)</b> during an outage, stubborn corporate and <b>ISP (Internet Service Provider)</b> resolvers often ignore short <b>TTL (Time to Live)</b> values and keep sending users to the dead region for minutes.",
              ),
          },
          {
            label: "4 · Anycast Edge",
            html: true,
            text:
              rpPill("One IP · Instant BGP edge", "ok") +
              rpFlow("1 Global Anycast IP", "BGP routes to nearest CDN PoP (~12 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dialing <b>911 from anywhere in the country</b>: everyone dials the exact same 3-digit number, and the phone network automatically connects you to the closest dispatch center with zero address book caching!",
              ) +
              rpCard(
                "what",
                "How Anycast + BGP (Border Gateway Protocol) works",
                "With <b>Anycast</b>, dozens of global <b>CDN (Content Delivery Network)</b> edge locations — called <b>PoPs (Points of Presence)</b> — advertise the <i>exact same</i> <b>IP (Internet Protocol)</b> address using <b>BGP (Border Gateway Protocol)</b>, the internet's highway routing protocol. Packets land at the closest edge in ~<b>12 ms (milliseconds)</b>, terminate encryption locally, and ride fast private backbone fiber to the origin.",
              ) +
              rpCard(
                "good",
                "Why it beats Geo DNS on failover",
                "If an edge or region dies, <b>BGP (Border Gateway Protocol)</b> withdraws that route in seconds — no waiting for stale <b>DNS (Domain Name System)</b> caches to expire!",
              ),
          },
          {
            label: "5 · Write Home",
            html: true,
            text:
              rpPill("Local reads · Home-region writes", "warn") +
              rpFlow("EU Read → Local (15 ms)", "EU Write → Forward to US Primary (110 ms)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a <b>printed store catalog in London</b> (instant) while mailing your <b>official contract signature to headquarters in New York</b> so there is only ever one master copy of the agreement!",
              ) +
              rpCard(
                "what",
                "How Read-Local / Write-Home works",
                "In a single-primary multi-region setup, nearby read replicas answer 95% of read traffic locally in ~<b>15 ms (milliseconds)</b>. When a user performs a write, the local app server forwards it over private backbone fiber to the <b>Home Primary Region</b> (~<b>110 ms (milliseconds)</b> <b>RTT (Round-Trip Time)</b>), which commits cleanly and streams the change back.",
              ) +
              rpCard(
                "bad",
                "Watch out: Read-your-own-writes lag",
                "If a user saves their profile and immediately reloads from their local replica before replication finishes (~<b>200 ms (milliseconds)</b> lag), they might see their old name! Fix this by routing that user's reads to Primary for a few seconds via a session token.",
              ),
          },
          {
            label: "6 · Cross-Region",
            html: true,
            text:
              rpPill("Speed-of-light physics", "warn") +
              rpFlow("US ↔ EU (~85 ms RTT)", "US ↔ APAC (~180 ms RTT · 3 hops = 540 ms)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Playing <b>chess by airmail across the Pacific Ocean</b>: if your app chats back and forth 5 times to load one page, 5 round trips turn a quick move into a painful 1-second freeze!",
              ) +
              rpCard(
                "what",
                "Why chatty cross-region calls kill latency",
                "Even on premium private fiber, the speed of light caps cross-ocean <b>RTT (Round-Trip Time)</b>: ~<b>85 ms (milliseconds)</b> between <b>US (United States)</b> and <b>EU (European Union)</b>, and ~<b>180 ms (milliseconds)</b> to <b>APAC (Asia-Pacific)</b>. A chatty microservice making 4 sequential cross-region <b>API (Application Programming Interface)</b> calls burns over <b>700 ms (milliseconds)</b> doing nothing but waiting on light!",
              ) +
              rpCard(
                "good",
                "Golden rule for global backends",
                "Keep every microservice call <i>inside</i> the same region, batch cross-region sync asynchronously, and only cross an ocean once per request when strictly required.",
              ),
          },
          {
            label: "7 · Failover",
            html: true,
            text:
              rpPill("Regional evacuation & fencing", "bad") +
              rpFlow("US Region Down ✕", "Fence old Primary → Promote EU → Shift Edge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Changing the locks on a lost master key</b> before handing a spare key to the new manager — if you forget to lock out the old primary, both managers might accidentally unlock the safe and corrupt the ledger!",
              ) +
              rpCard(
                "what",
                "Safe regional failover without split-brain",
                "When a region fails health checks from multiple outside observers, traffic drains via <b>Anycast / BGP (Border Gateway Protocol)</b> and <b>Geo DNS (Domain Name System)</b>. Before promoting the standby <b>DB (database)</b>, you must <b>fence</b> (shut down or block) the old primary so it cannot wake up and accept conflicting writes (<i>split-brain</i>). Track two goals: <b>RTO (Recovery Time Objective)</b> (how fast you recover) and <b>RPO (Recovery Point Objective)</b> (how much recent data you can afford to lose).",
              ) +
              rpCard(
                "why",
                "Why capacity planning matters",
                "Always keep standby regions pre-warmed (<i>N+1</i> headroom) — shifting 100% of <b>US (United States)</b> traffic onto an under-sized <b>EU (European Union)</b> cluster will knock over the survivor too!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Global Traffic & Failover Flow",
        chain: ["User Request", "Geo DNS / Anycast Edge", "Local Read or Home Write", "Cross-Region Sync", "Safe Failover"],
        items: [
          {
            badge: "Entry",
            label: "Nearest edge pickup via Geo DNS or Anycast",
            detail: "Geo DNS (Domain Name System) or Anycast BGP (Border Gateway Protocol) lands the user at the closest CDN (Content Delivery Network) PoP (Point of Presence) in ~12–25 ms (milliseconds).",
            tone: "ok",
          },
          {
            badge: "Reads",
            label: "Serve 95% of reads locally",
            detail: "Local caches and read replicas answer browsing and profile reads without crossing an ocean.",
            tone: "ok",
          },
          {
            badge: "Writes",
            label: "Route writes to Home Primary or Local Active",
            detail: "Forward writes over private backbone fiber to the home region (zero conflicts) or accept locally in Active-Active (requires conflict resolution).",
            tone: "warn",
          },
          {
            badge: "Sync",
            label: "Replicate asynchronously across regions",
            detail: "Stream WAL (Write-Ahead Log) changes across oceans in the background to keep cross-region latency off the user's critical path.",
            tone: "info",
          },
          {
            badge: "Failover",
            label: "Fence old primary and drain traffic safely",
            detail: "Withdraw BGP (Border Gateway Protocol) routes, fence the failing primary to prevent split-brain, and promote the pre-warmed standby within RTO (Recovery Time Objective) and RPO (Recovery Point Objective) targets.",
            tone: "bad",
          },
        ],
      },
      text: ["Step 1→7 through global entry routing, local reads vs home writes, speed-of-light physics, and safe regional failover."],
      learned: 2,
    }),

    base({
      short: "Data & Conflicts",
      tag: "TECHNIQUE",
      title: "Replication, async conflicts, data residency, and global clocks",
      scene: {
        kind: "mr-data",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Data consistency across oceans",
        moments: [
          {
            label: "1 · Replication",
            html: true,
            text:
              rpPill("Sync vs Async across oceans", "info") +
              rpFlow("Sync: 0 RPO (~180 ms write)", "Async: ~15 ms write (~200 ms lag)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a <b>registered letter that waits for a signed receipt from Europe</b> before you leave the post office (Synchronous) versus <b>dropping a postcard in the mailbox and walking away</b> (Asynchronous)!",
              ) +
              rpCard(
                "what",
                "Synchronous vs Asynchronous Cross-Region Replication",
                "<b>Synchronous replication</b> waits for a remote continent to write the change to disk before saying “OK” — giving <b>RPO (Recovery Point Objective) = 0</b> (zero data loss) at the cost of ~<b>100–200 ms (milliseconds)</b> per write. <b>Asynchronous replication</b> answers locally in ~<b>15 ms (milliseconds)</b> and ships the <b>WAL (Write-Ahead Log)</b> later, risking a few hundred milliseconds of uncopied writes (<b>RPO > 0</b>) if the primary vanishes.",
              ) +
              rpCard(
                "why",
                "The universal trade-off",
                "Every multi-region database sits on this exact seesaw: pay the ocean <b>RTT (Round-Trip Time)</b> on every write for zero loss, or go fast locally and accept replication lag.",
              ),
          },
          {
            label: "2 · Async Conflicts",
            html: true,
            text:
              rpPill("Concurrent writes collide!", "bad") +
              rpFlow("US writes Bio = A (t=10:00.1)", "EU writes Bio = B (t=10:00.2) → Conflict!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>teammates editing the same offline Word document on separate airplanes</b>: both hit Save locally, and when the planes land, you suddenly have two different versions of Paragraph 3!",
              ) +
              rpCard(
                "what",
                "Why Active-Active creates write conflicts",
                "Because ocean replication takes ~<b>85–200 ms (milliseconds)</b>, two regions in an <b>Active-Active</b> setup can both accept a write to the exact same key before hearing about each other. When the replication streams cross in mid-air, both replicas discover conflicting values — and if the data is a bank balance or seat lock, naive merging causes double-spending!",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never use async Active-Active for unique constraints (like usernames, ticket seats, or account balances) without a stronger lock or home-region owner.",
              ),
          },
          {
            label: "3 · CRDT / LWW",
            html: true,
            text:
              rpPill("Automatic conflict resolution", "ok") +
              rpFlow("LWW (drops silent edits)", "CRDT (merges math-safely, zero loss)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Combining two <b>grocery lists</b>: <b>LWW (Last-Write-Wins)</b> throws away your partner's entire list because your watch was 2 seconds faster, while a <b>CRDT (Conflict-free Replicated Data Type)</b> simply unions both lists so neither milk nor bread gets lost!",
              ) +
              rpCard(
                "what",
                "Comparing LWW (Last-Write-Wins) vs CRDT (Conflict-free Replicated Data Type)",
                "• <b>LWW (Last-Write-Wins)</b>: Stamp each write with a timestamp and keep the highest one. Simple, but server clocks drift by tens of <b>ms (milliseconds)</b> under <b>NTP (Network Time Protocol)</b>, silently deleting valid concurrent edits.<br/>• <b>CRDT (Conflict-free Replicated Data Type)</b>: Special data structures (like grow-only counters, add-wins sets, or collaborative text trees) mathematically guaranteed to converge to the exact same state in any arrival order — zero lost updates!",
              ) +
              rpCard(
                "good",
                "Where each fits",
                "Use <b>LWW (Last-Write-Wins)</b> only for harmless overwrites (like “last seen” status), and use a <b>CRDT (Conflict-free Replicated Data Type)</b> for shopping carts, like counters, and collaborative docs.",
              ),
          },
          {
            label: "4 · Geo-Pinning",
            html: true,
            text:
              rpPill("1 home region per user", "ok") +
              rpFlow("user_id → Home Region Map", "All writes stay local · Zero conflicts!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your <b>home bank branch holding your physical safety deposit box</b>: you live 5 minutes away so visits are instant, and because there is only one box, two branches can never argue over what is inside!",
              ) +
              rpCard(
                "what",
                "How Geo-Pinning eliminates conflicts altogether",
                "The cleverest way to solve Active-Active write conflicts is to <b>never create them</b>. Assign every user or workspace a single <b>Home Region</b> (stored in a tiny globally replicated routing table). When Maria in Berlin edits her workspace, she hits <b>EU (European Union)</b> directly (~<b>20 ms (milliseconds)</b>). If she travels to New York, her requests temporarily proxy back to her EU home — still 100% consistent with zero conflicts!",
              ) +
              rpCard(
                "good",
                "Big win",
                "Delivers local speed for 99% of users who rarely switch continents, while keeping ordinary <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> single-region databases.",
              ),
          },
          {
            label: "5 · GDPR Rules",
            html: true,
            text:
              rpPill("Legal data residency", "warn") +
              rpFlow("EU Citizen PII (Personal Data)", "Must stay inside EU DB, backups & logs!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>customs border for personal passports</b>: not only must the passport stay inside the country, you also cannot photocopy it and mail the backup folder or receipt log overseas!",
              ) +
              rpCard(
                "what",
                "Enforcing GDPR (General Data Protection Regulation) residency",
                "Privacy laws such as <b>GDPR (General Data Protection Regulation)</b> in the <b>EU (European Union)</b> restrict where citizens' personal data may be stored and processed. A real compliant architecture pins <b>EU (European Union)</b> tables, read replicas, <b>DB (database)</b> backups, search indexes, and even debug logs strictly inside EU regions, using regional encryption keys.",
              ) +
              rpCard(
                "bad",
                "Classic interview trap",
                "Pinning the main <b>DB (database)</b> in Frankfurt but accidentally shipping application logs, analytics events, or nightly snapshots to a central <b>US (United States)</b> bucket breaks compliance immediately!",
              ),
          },
          {
            label: "6 · Spanner/HLC",
            html: true,
            text:
              rpPill("Global ordering & TrueTime", "info") +
              rpFlow("GPS + Atomic Clocks / HLC", "Strict global order across continents", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>Olympic race timers synchronized to satellites</b> (TrueTime) versus <b>passing a numbered baton alongside your wristwatch</b> (<b>HLC (Hybrid Logical Clock)</b>) so every finish line agrees on who crossed first!",
              ) +
              rpCard(
                "what",
                "Global consistency with Google Spanner & HLC (Hybrid Logical Clock)",
                "If you truly need global strong consistency across continents, <b>Google Spanner</b> uses <b>TrueTime</b> (<b>GPS (Global Positioning System)</b> receivers + atomic clocks with <7 <b>ms (milliseconds)</b> uncertainty) plus a brief <i>commit wait</i> so every global transaction gets a strictly ordered timestamp. Commodity clouds without atomic clocks use CockroachDB with an <b>HLC (Hybrid Logical Clock)</b> — combining wall-clock time with a logical counter to preserve cause-and-effect ordering.",
              ) +
              rpCard(
                "why",
                "Know the physics cost",
                "Even with atomic clocks, Spanner cannot beat the speed of light: a cross-continent consensus write still takes ~<b>100–150 ms (milliseconds)</b> <b>RTT (Round-Trip Time)</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Multi-Region Data, Conflicts & Compliance Pipeline",
        chain: ["Sync vs Async", "Conflict Detection", "CRDT or LWW Merge", "Geo-Pinning & GDPR", "Spanner / HLC Order"],
        items: [
          {
            badge: "Copy",
            label: "Choose Sync (0 RPO) or Async (~15 ms writes)",
            detail: "Balance cross-ocean RTT (Round-Trip Time) against RPO (Recovery Point Objective) data loss tolerance.",
            tone: "info",
          },
          {
            badge: "Conflict",
            label: "Prevent or merge concurrent Active-Active writes",
            detail: "Use CRDT (Conflict-free Replicated Data Type) for lossless merges instead of clock-sensitive LWW (Last-Write-Wins).",
            tone: "warn",
          },
          {
            badge: "Pin",
            label: "Geo-Pin users to a Home Region",
            detail: "Eliminate cross-region write conflicts while giving 99% of users local ~20 ms (milliseconds) access.",
            tone: "ok",
          },
          {
            badge: "Law",
            label: "Enforce GDPR (General Data Protection Regulation) everywhere",
            detail: "Keep EU (European Union) primary tables, replicas, backups, and telemetry logs strictly inside EU borders.",
            tone: "bad",
          },
          {
            badge: "Order",
            label: "Use Spanner TrueTime or HLC (Hybrid Logical Clock) for global ACID",
            detail: "When global strong consistency is non-negotiable, pay the consensus RTT (Round-Trip Time) with atomic clocks or HLC (Hybrid Logical Clock).",
            tone: "ok",
          },
        ],
      },
      text: ["Walk 1→6 through replication modes, async write conflicts, CRDT vs LWW, geo-pinning, GDPR rules, and Spanner / HLC."],
      learned: 3,
    }),

    base({
      short: "Real Patterns",
      tag: "TECHNIQUE",
      title: "Four proven multi-region production architectures",
      scene: {
        kind: "mr-patterns",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "4 real-world patterns",
        moments: [
          {
            label: "1/4 · Active-Passive",
            html: true,
            text:
              rpPill("Pattern 1 · Warm Standby", "info") +
              rpFlow("100% traffic → Primary", "Failover in 2–5 min · Zero write conflicts", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>spare tire mounted in your trunk</b>: you drive smoothly on your four regular tires every day, and only pull over to swap when a blowout happens!",
              ) +
              rpCard(
                "what",
                "Warm Standby / Active-Passive in production",
                "Run full compute and primary <b>DB (database)</b> in one region, while a second region runs scaled-down standby services plus a live async read replica. On regional disaster, scale up the standby, fence the dead primary, and promote the replica. Simple, affordable, and zero conflict bugs.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Regional apps, internal enterprise tools, and <b>B2B (Business-to-Business)</b> platforms where a 2–5 minute <b>RTO (Recovery Time Objective)</b> and single-region latency are completely acceptable.",
              ),
          },
          {
            label: "2/4 · Follow-the-Sun",
            html: true,
            text:
              rpPill("Pattern 2 · Shifting Primary", "warn") +
              rpFlow("Morning APAC → EU → US", "Primary migrates as workdays wake up", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global customer-support hotline</b> that hands the main desk from Tokyo to London at 9 AM Europe time, and then to New York at 9 AM Eastern — whoever is awake gets the fastest desk!",
              ) +
              rpCard(
                "what",
                "How Follow-the-Sun routing works",
                "For workloads with strong daytime peaks (like trading desks, global enterprise <b>SaaS (Software as a Service)</b>, or scheduled collaboration tools), the single write primary <b>rotates regionally</b> across <b>APAC (Asia-Pacific)</b>, <b>EU (European Union)</b>, and <b>US (United States)</b> following business hours — keeping active daytime users at ~<b>20 ms (milliseconds)</b> with zero multi-writer conflicts.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Scheduled handoffs require careful draining and automation; if a user works late at night in another timezone, they still pay cross-ocean write latency.",
              ),
          },
          {
            label: "3/4 · Active-Active",
            html: true,
            text:
              rpPill("Pattern 3 · Global Multi-Writer", "ok") +
              rpFlow("US + EU + APAC accept writes", "Sub-30 ms everywhere · CRDT / quorum sync", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global multiplayer whiteboard</b> with local mirrors on every continent: everyone draws smoothly with zero lag, and a smart merge engine stitches strokes together in the background!",
              ) +
              rpCard(
                "what",
                "True Active-Active in production",
                "Every region accepts both reads and writes locally (~<b>25 ms (milliseconds)</b>) and survives a whole continent going dark with near-zero <b>RTO (Recovery Time Objective)</b>. Works brilliantly when data is append-only (logs, telemetry), naturally mergeable via a <b>CRDT (Conflict-free Replicated Data Type)</b> (carts, likes, presence), or backed by globally distributed consensus like Spanner.",
              ) +
              rpCard(
                "bad",
                "Hidden cost",
                "Expect 2–3× infrastructure spend (extra headroom in every region for failover), complex conflict testing, and strict monitoring of cross-region replication lag.",
              ),
          },
          {
            label: "4/4 · Cell Architecture",
            html: true,
            text:
              rpPill("Pattern 4 · Bulkhead Cells", "ok") +
              rpFlow("Thin Router → Cell 1..N", "Each cell caps blast radius to ~5–10%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>apartment complex made of independent townhouses</b> instead of one giant skyscraper: each townhouse has its own plumbing and breaker box, so a pipe burst in Unit 4 never floods Units 1, 2, or 3!",
              ) +
              rpCard(
                "what",
                "How Cell-Based Architecture scales globally",
                "Instead of one giant global cluster, you stamp out identical self-contained <b>Cells</b> (each holding a fixed slice of tenants, e.g., 5% of users, with its own app tier, cache, queue, and <b>DB (database)</b>) placed across <b>US (United States)</b>, <b>EU (European Union)</b>, and <b>APAC (Asia-Pacific)</b>. A ultra-thin cell router maps each tenant to their cell.",
              ) +
              rpCard(
                "good",
                "Why hyperscalers standardize on Cells",
                "Caps worst-case outage blast radius, enables safe canary rollouts one cell at a time, and makes <b>GDPR (General Data Protection Regulation)</b> regional pinning effortless.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Comparing the 4 Production Multi-Region Patterns",
        chain: ["Active-Passive", "Follow-the-Sun", "Active-Active", "Cell Architecture"],
        items: [
          {
            badge: "1/4",
            label: "Active-Passive (Warm Standby)",
            detail: "Simplest operations and zero write conflicts; best when 2–5 min RTO (Recovery Time Objective) and single-region writes are fine.",
            tone: "info",
          },
          {
            badge: "2/4",
            label: "Follow-the-Sun",
            detail: "Rotates the single write primary across APAC (Asia-Pacific), EU (European Union), and US (United States) by business hours.",
            tone: "warn",
          },
          {
            badge: "3/4",
            label: "Active-Active",
            detail: "All regions serve reads and writes locally (~25 ms (milliseconds)); requires CRDT (Conflict-free Replicated Data Type) or global consensus.",
            tone: "ok",
          },
          {
            badge: "4/4",
            label: "Cell Architecture",
            detail: "Partitions tenants into isolated, geo-pinned cells to cap blast radius and satisfy GDPR (General Data Protection Regulation) cleanly.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare Active-Passive, Follow-the-Sun, Active-Active, and Cell Architecture."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the winning multi-region architecture for 4 real apps",
      scene: {
        kind: "mr-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Match topology to workload",
        moments: [
          {
            label: "Global Social Feed",
            html: true,
            text:
              rpPill("Winner: Active-Active + CDN Edge", "ok") +
              rpFlow("Anycast CDN + Local Reads (~20 ms)", "Async fan-out · CRDT counters", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Posting a <b>concert photo to bulletin boards in 3 cities</b>: everyone nearby sees photos instantly, and if Tokyo's like count takes 2 seconds to catch up to New York's, nobody cares!",
              ) +
              rpCard(
                "what",
                "Why Active-Active + CDN (Content Delivery Network) wins",
                "Social feeds are 99% reads, media-heavy, and tolerate a second of eventual consistency. Cache photos/videos at <b>Anycast</b> <b>CDN (Content Delivery Network)</b> edges, serve feeds from local regional stores (~<b>20 ms (milliseconds)</b>), and merge likes or view counts asynchronously with <b>CRDT (Conflict-free Replicated Data Type)</b> counters.",
              ) +
              rpCard(
                "why",
                "When to tighten consistency",
                "Keep feed browsing fast and eventually consistent, while routing account password resets or ad-billing charges to a strongly consistent store.",
              ),
          },
          {
            label: "EU Banking SaaS",
            html: true,
            text:
              rpPill("Winner: Geo-Pinned EU Cells (Sync)", "info") +
              rpFlow("EU Tenant → Frankfurt Cell", "Sync replica in Dublin · 0 RPO · GDPR safe", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>European bank vault with a twin vault inside the EU border</b>: every deposit is locked in both vaults before the receipt prints, and no customer record ever leaves Europe!",
              ) +
              rpCard(
                "what",
                "Why Geo-Pinned EU Cells + Sync Replication wins",
                "A European financial <b>SaaS (Software as a Service)</b> faces two strict rules: <b>zero double-spending</b> and strict <b>GDPR (General Data Protection Regulation)</b> residency. Pin every EU bank tenant to an <b>EU (European Union)</b> cell (e.g., Frankfurt) with synchronous replication to a nearby EU partner region (e.g., Dublin, ~<b>25 ms (milliseconds)</b> <b>RTT (Round-Trip Time)</b>) for <b>RPO (Recovery Point Objective) = 0</b>.",
              ) +
              rpCard(
                "bad",
                "Why global Active-Active fails here",
                "Copying EU customer ledgers asynchronously to the <b>US (United States)</b> violates <b>GDPR (General Data Protection Regulation)</b> and risks conflicting account balances!",
              ),
          },
          {
            label: "Regional E-Commerce",
            html: true,
            text:
              rpPill("Winner: Active-Passive + CDN", "info") +
              rpFlow("95% buyers in 1 continent", "Primary + Warm Standby · CDN for images", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>popular national bookstore with one central warehouse and a backup warehouse</b> — why pay to run three overseas warehouses when 95% of your shoppers live in the same country?",
              ) +
              rpCard(
                "what",
                "Why Active-Passive + CDN (Content Delivery Network) wins",
                "Do not over-engineer! If 95% of shoppers are in North America, run a single Multi-AZ primary region (simple <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> inventory locks, zero write conflicts), put product images on a global <b>CDN (Content Delivery Network)</b>, and maintain an async Warm Standby region for disaster recovery.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Telling an interviewer “I would NOT build Active-Active here because Active-Passive saves 3× cost and avoids conflict bugs” is a classic senior-engineer green flag.",
              ),
          },
          {
            label: "Global Chat App",
            html: true,
            text:
              rpPill("Winner: Geo-Pinned Cells + Anycast", "ok") +
              rpFlow("Anycast Edge → Home Cell (~25 ms)", "HLC message order · Cross-cell relay", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Each <b>chat group having a dedicated home post office</b>: local members pick up messages instantly, and when a friend overseas sends a message, the nearest edge relays it over private express mail!",
              ) +
              rpCard(
                "what",
                "Why Geo-Pinned Cells + Anycast Edge wins",
                "Chat demands instant message delivery (~<b>25 ms (milliseconds)</b>) and clean message ordering. Terminate persistent WebSocket connections at the nearest <b>Anycast</b> edge, pin each workspace or channel to a <b>Home Cell</b> (in <b>US (United States)</b>, <b>EU (European Union)</b>, or <b>APAC (Asia-Pacific)</b>), and stamp messages with an <b>HLC (Hybrid Logical Clock)</b> so replies always appear in causal order.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Combines snappy local connections with zero split-brain message history — and satisfies enterprise data residency per workspace.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see which multi-region architecture wins — and why over-engineering hurts."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Multi-Region Design in a system design interview",
      scene: {
        kind: "mr-interview",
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
              rpFlow("Driver → Topology → Routing → Data", "Pick simplest design that meets SLA (Service Level Agreement) & law", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Planning a <b>global airline network</b>: first ask <i>why</i> you need overseas hubs (speed, storms, or airspace laws), then pick the simplest hub layout that gets passengers there safely!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Before going multi-region, I clarify the driver: lower global latency, regional disaster recovery, or <b>GDPR (General Data Protection Regulation)</b> residency. I default to <b>Active-Passive</b> with a <b>CDN (Content Delivery Network)</b> unless global writes or near-zero <b>RTO (Recovery Time Objective)</b> demand more. When I do need global writes, I prefer <b>Geo-Pinned Cells</b> over full <b>Active-Active</b> to avoid cross-ocean write conflicts, routing users via <b>Anycast</b> <b>BGP (Border Gateway Protocol)</b> and <b>Geo DNS (Domain Name System)</b> while keeping replication asynchronous unless zero <b>RPO (Recovery Point Objective)</b> is required.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows disciplined engineering judgment: starting with drivers, respecting speed-of-light physics, and preferring Geo-Pinned Cells over naive Active-Active.",
              ),
          },
          {
            label: "Q1 · Active-Active",
            html: true,
            text:
              rpPill("When NOT to use Active-Active", "warn") +
              rpFlow("Default to Active-Passive / Cells", "Use Active-Active only when writes must be local", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Not buying a <b>twin-engine jumbo jet to commute 10 miles</b> — Active-Active is powerful, but it doubles your complexity and fuel bill when a simpler setup works better!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I avoid full <b>Active-Active</b> when strong uniqueness or financial invariants matter (like bank ledgers or ticket seats), or when 90% of users live in one region. Instead, I use <b>Active-Passive</b> (or <b>Geo-Pinned Cells</b> for global users) so every record has one authoritative writer and zero conflict bugs. I only pick true Active-Active when sub-50 <b>ms (milliseconds)</b> global writes and instant failover are mandatory AND the data merges cleanly with a <b>CRDT (Conflict-free Replicated Data Type)</b> or global consensus.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Drawing “Active-Active MySQL in 3 regions” on a whiteboard without mentioning write conflicts, replication lag, or failover capacity!",
              ),
          },
          {
            label: "Q2 · Write Conflict",
            html: true,
            text:
              rpPill("Solving concurrent edits", "bad") +
              rpFlow("Prevent (Geo-Pin) > Merge (CRDT)", "Avoid naive clock-based LWW for critical data", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handling two people editing a shared recipe: best is <b>one head chef per dish (Geo-Pin)</b>; second best is a <b>smart merge list (CRDT)</b>; worst is <b>blindly tossing whoever's wall clock looks older (LWW)</b>!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I handle multi-region write conflicts in three tiers. First, <b>prevent them</b> using <b>Geo-Pinning</b> or single-home-region writes so only one region writes a given user's row. Second, if two regions must write concurrently, use a <b>CRDT (Conflict-free Replicated Data Type)</b> (like add-wins sets for carts or counters) instead of <b>LWW (Last-Write-Wins)</b>, because clock drift silently drops edits. Third, if strict ordering is required across continents, use distributed consensus like <b>Google Spanner</b> or CockroachDB with an <b>HLC (Hybrid Logical Clock)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand why timestamps lie across distributed servers and how real systems avoid silent data loss.",
              ),
          },
          {
            label: "Q3 · Data Residency",
            html: true,
            text:
              rpPill("GDPR & regional boundaries", "info") +
              rpFlow("Pin DB + Replicas + Backups + Logs", "Global routing table holds only opaque IDs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global hotel directory</b> that only stores your anonymous booking number and “Check in at Paris,” while your actual passport and billing records stay locked strictly inside France!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To satisfy <b>GDPR (General Data Protection Regulation)</b> and regional residency laws, I deploy <b>Geo-Pinned Cells</b> inside each legal jurisdiction (such as <b>EU (European Union)</b>). Only a tiny global routing table maps an opaque user ID to their home region — zero personal data leaves the region. Crucially, I keep not just the primary <b>DB (database)</b>, but also read replicas, nightly backups, search indexes, and observability logs strictly inside that regional boundary with local encryption keys.”</i>",
              ) +
              rpCard(
                "good",
                "Senior detail that impresses",
                "Calling out <b>backups, analytics pipelines, and debug logs</b> as residency leak vectors proves real production experience.",
              ),
          },
          {
            label: "Q4 · Speed of Light",
            html: true,
            text:
              rpPill("Physics sets the floor", "warn") +
              rpFlow("Fiber ~200 km/ms · US↔APAC ~180 ms", "Move reads to edge · Never chat across oceans", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "You <b>cannot make an airplane fly faster than physics allows</b> — instead of flying across the ocean 5 times for groceries, you stock a local pantry (edge cache) and send one bulk shipment overnight!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“No hardware upgrade can beat the speed of light in fiber (~200 km per <b>ms (millisecond)</b>), so <b>US (United States)</b> to <b>EU (European Union)</b> is always ~<b>85 ms (milliseconds)</b> <b>RTT (Round-Trip Time)</b> and <b>US</b> to <b>APAC (Asia-Pacific)</b> is ~<b>180 ms (milliseconds)</b>. To hide this physics floor, I terminate <b>TLS (Transport Layer Security)</b> encryption at nearby <b>Anycast</b> <b>CDN (Content Delivery Network)</b> edges, serve reads from local replicas or geo-pinned cells, eliminate chatty cross-region microservice hops, and push replication off the critical write path asynchronously whenever the business allows.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Grounds your architecture in concrete <b>RTT (Round-Trip Time)</b> numbers and shows how you design around physical limits instead of ignoring them.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on Active-Active, write conflicts, GDPR residency, and speed-of-light latency."],
      learned: 5,
    }),
  ],
};
