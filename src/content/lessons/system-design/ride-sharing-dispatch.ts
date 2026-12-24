import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Ride-Sharing App (Uber) — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Set Pickup, Match Nearby, Live Tracking (no jargon!)
 *   2 Core Design         · Live Driver Location (Geo Index) vs Trip Dispatch & Match (State)
 *   3 Scope & Sizing      · Scope, 250K Pings/s, 30M Trips/day, Geo RAM, Trip Storage, Latency SLA
 *   4 System Diagram      · Interactive isometric flow (9 pastel nodes) — why each box exists & its drawback
 *   5 Full Architecture   · Live Pings, Nearby Search, ETA & Rank, Atomic Lock, Live Trip, Surge & Shards
 *   6 Trade-offs & Scale  · Geohash vs H3 vs Quadtree, Pull vs Push (WebSockets), Single-Offer vs Broadcast, City Sharding & Failover
 *   7 Scenarios           · Airport Queue, Concert Surge, Shared Pool Ride, Spotty Tunnel GPS
 *   8 Interview           · Full flow, Q1 · Find Nearest, Q2 · Double Dispatch, Q3 · 250K Pings/s, Q4 · Surge Fairness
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

export const rideSharingDispatchLesson: Lesson = {
  slug: "ride-sharing-dispatch",
  title: "Design a Ride-Sharing App (Uber)",
  subtitle:
    "Design a real-time ride-sharing dispatch platform like Uber: ingest 250K GPS (Global Positioning System) pings/sec into an in-memory Geo Index, rank nearby drivers by road ETA (Estimated Time of Arrival), prevent double-dispatch with ACID (Atomicity, Consistency, Isolation, Durability) locks, and price fair city surge.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "drivers", label: "Drivers", caption: "250K GPS pings/s", captionIcon: "users", shape: "crowd", color: "client", u: 0, v: -1, size: 0.92 },
    { id: "riders", label: "Riders", caption: "1.5K trips/s peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 9, size: 0.92 },
    { id: "lb", label: "API Gateway\n& LB", sub: "TLS + WebSockets", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "loc", label: "Location\nService", sub: "250K pings/s", shape: "hex", color: "server", icon: "server", u: 11, v: -1, size: 0.92 },
    { id: "geo", label: "Geo Index", sub: "H3 hex RAM", shape: "cyl", color: "cache", icon: "globe", u: 17, v: -1, size: 0.84 },
    { id: "dispatch", label: "Dispatch\nService", sub: "match & lock", shape: "hex", color: "server", icon: "split", u: 11, v: 6, size: 0.96 },
    { id: "eta", label: "ETA &\nRouting", sub: "road graph", shape: "hex", color: "dns", icon: "clock", u: 11, v: 12, size: 0.88 },
    { id: "db", label: "Trip DB", sub: "ACID SQL", shape: "cyl", color: "db", icon: "db", u: 17, v: 6, size: 0.84 },
    { id: "surge", label: "Surge\nPricing", sub: "hex supply/demand", shape: "hex", color: "cdn", icon: "gauge", u: 17, v: 12, size: 0.88 },
  ],
  links: [
    { a: "drivers", b: "lb", via: [[5.5, -1]] },
    { a: "riders", b: "lb", via: [[5.5, 9]] },
    { a: "lb", b: "loc", via: [[8.2, 4], [8.2, -1]] },
    { a: "lb", b: "dispatch", via: [[8.2, 4], [8.2, 6]] },
    { a: "loc", b: "geo" },
    { a: "dispatch", b: "geo", via: [[14, 6], [14, -1]] },
    { a: "dispatch", b: "eta" },
    { a: "dispatch", b: "db" },
    { a: "dispatch", b: "surge", dash: true, via: [[14, 6], [14, 12]] },
  ],
  metricsSpec: [],
  learn: [
    "Separate the ultra-high-write Live Driver Location pipeline (~250K GPS pings/s in RAM) from the strongly consistent Trip Dispatch & State pipeline (~1,500 peak trips/s)",
    "Index moving drivers with H3 hexagonal cells or Quadtrees in memory so nearby searches finish under 50 ms (milliseconds) p99 (99th percentile) without scanning a database",
    "Rank candidates by real road-network ETA (Estimated Time of Arrival) instead of straight-line distance, and prevent double-dispatch with atomic locks and ACID (Atomicity, Consistency, Isolation, Durability) transactions",
    "Shard independently by city/region to eliminate global bottlenecks, stream live trip coordinates over persistent WebSockets, and compute fair sliding-window surge multipliers per hex cell",
    "Nail senior interview follow-ups on spatial indexing, double-booking race conditions, 250K pings/s ingestion, and surge fairness",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a ride-sharing app does for everyday riders",
      scene: {
        kind: "ride-intro",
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
              rpFlow("Standing in the rain waving at taxis", "No idea who is free · No idea on price or wait", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Standing on a dark street corner <b>shouting into the wind hoping an empty cab drives past</b> — while two empty cars sit just one block away around the corner and never see you!",
              ) +
              rpCard(
                "what",
                "Why a rider opens a Ride-Sharing app",
                "Before apps like Uber or Lyft, getting a ride meant calling a busy phone dispatcher or waving on the curb with zero clue when a car would show up or what the fare would cost. Press <b>Next</b> to book a ride in seconds!",
              ),
          },
          {
            label: "2 · Set Pickup",
            html: true,
            text:
              rpPill("User action · One tap", "info") +
              rpFlow("Drop pickup pin + destination", "Upfront fare ($24) + 2 min pickup estimate", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dropping a <b>glowing lighthouse beacon on a city map</b> so every nearby driver instantly sees exactly where you are standing and where you want to go!",
              ) +
              rpCard(
                "what",
                "What the app shows before you confirm",
                "Your phone reads your location, lets you pick a destination like <b>Airport Terminal 2</b>, and immediately shows nearby cars gliding on the map alongside an upfront fare and estimated wait time.",
              ),
          },
          {
            label: "3 · Match Nearby",
            html: true,
            text:
              rpPill("Issue resolved · Instant match", "ok") +
              rpFlow("Tap Confirm Ride", "Closest available driver accepts in ~4 seconds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>super-fast air-traffic controller</b> who spots the closest free car on the same side of the road, sends them a quick ring, and locks in your ride before anyone else can grab that driver!",
              ) +
              rpCard(
                "what",
                "How the problem is now solved",
                "Instead of waiting 20 minutes on hold, the app offers the trip to the best nearby driver. Once they tap <b>Accept</b>, you immediately see their name, car model, license plate, and 2-minute arrival countdown.",
              ),
          },
          {
            label: "4 · Live Tracking",
            html: true,
            text:
              rpPill("End payoff · Door-to-door peace of mind", "warn") +
              rpFlow("Car moves every few seconds on your map", "Smooth pickup · Auto-pay at drop-off", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Watching a <b>live pizza-delivery tracker</b> glide turn-by-turn down your street so you walk outside right as the car pulls up to the curb!",
              ) +
              rpCard(
                "what",
                "What happens during the ride",
                "You watch the car turn every corner in real time, share your live trip link with family for safety, and step out at the destination while payment settles automatically. Real apps like <b>Uber</b>, <b>Lyft</b>, <b>Grab</b>, and <b>Ola</b> all run this exact loop.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to experience ride-sharing as an everyday passenger before looking under the hood."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two very different jobs: Live Driver Location vs Trip Dispatch",
      scene: {
        kind: "ride-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Live Driver Location (Geo Index)",
            html: true,
            text:
              rpPill("Write-heavy firehose · ~250K QPS", "warn") +
              rpFlow("1M active drivers × 1 ping / 4 s", "250K GPS writes/s → In-memory Geo Index", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>giant radar screen in a control tower</b> where a million tiny blinking dots move every few seconds — you only care where each plane is <i>right now</i>, not where it was 10 minutes ago!",
              ) +
              rpCard(
                "what",
                "What the Live Driver Location pipeline does",
                "Every online driver's phone sends its <b>GPS (Global Positioning System)</b> latitude and longitude every <b>4 seconds</b>. That produces <b>~250,000 QPS (Queries Per Second)</b> of tiny location updates. Writing 250K updates/sec to a traditional disk <b>DB (Database)</b> would melt it — so we overwrite each driver's latest coordinate in an in-memory <b>Geo Index</b> (using <b>RAM (Random Access Memory)</b>) with a short <b>TTL (Time To Live)</b>.",
              ) +
              rpCard(
                "good",
                "Why ephemeral memory fits perfectly",
                "If one 4-second ping drops in a tunnel, the next ping 4 seconds later replaces it anyway! Speed and freshness beat permanent disk writes here.",
              ),
          },
          {
            label: "2 · Trip Dispatch & Match (State)",
            html: true,
            text:
              rpPill("Strongly consistent · ~1.5K peak QPS", "info") +
              rpFlow("Rider requests trip → Match + Lock", "ACID SQL Trip DB (Zero double-booking)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank vault ledger for wedding reservations</b>: traffic is much smaller than the radar screen, yet two couples must <i>never</i> be booked into the same hall at the same time!",
              ) +
              rpCard(
                "what",
                "What the Trip Dispatch & Match pipeline does",
                "Ride requests happen far less often (~350/s average, ~1,500/s peak), but every single transition (<code>REQUESTED → MATCHED → IN_PROGRESS → COMPLETED</code>) involves real money and physical cars. Dispatch queries the <b>Geo Index</b> for nearby free drivers, ranks them by road <b>ETA (Estimated Time of Arrival)</b>, acquires an atomic lock so no two riders grab the same driver, and saves the trip in an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>.",
              ) +
              rpCard(
                "why",
                "The #1 architectural insight",
                "Never cram 250K/s ephemeral radar pings and 1.5K/s money-critical trip transactions into the same database — split them into two purpose-built engines!",
              ),
          },
        ],
      },
      text: ["Compare the two halves of Uber: a 250K/s in-memory Geo Index for moving drivers and a strongly consistent Trip Dispatch engine."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size the numbers first: 250K pings/s, 30M trips/day, and sub-50 ms geo lookups",
      scene: {
        kind: "ride-sizing",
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
              rpFlow("In scope: Pings + Match + ETA + Live Track + Surge", "Target: < 50 ms geo · Zero double-dispatch", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Confirming <b>which rooms to build first</b> before pouring concrete — focusing the 45-minute interview on real-time matching rather than driver background-check forms!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> ingest live driver <b>GPS (Global Positioning System)</b> pings, match riders to the nearest driver by road <b>ETA (Estimated Time of Arrival)</b>, stream live trip tracking, and calculate surge pricing.<br/><b>Out of scope for MVP:</b> driver onboarding, Stripe billing ledgers, Uber Eats food delivery, and chat.<br/><b>Non-functional SLA (Service Level Agreement):</b> nearby driver lookup under <b>50 ms (milliseconds)</b> <b>p99 (99th percentile)</b>, end-to-end match under 2–3 seconds, and <b>zero double-dispatch</b>.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Calling out <i>zero double-dispatch</i> and <i>sub-50 ms spatial search</i> immediately tells the interviewer you know where the real distributed-systems pain lives.",
              ),
          },
          {
            label: "2 · 250K Pings/s",
            html: true,
            text:
              rpPill("Location write firehose", "warn") +
              rpFlow("1M active drivers ÷ 4 s ping interval", "250,000 GPS writes/sec (100M DAU)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>stadium of one million fans tapping a button every 4 seconds</b> — each tap is tiny, yet the sheer flood of taps would drown a normal receptionist!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope location QPS (Queries Per Second)",
                "Assume <b>100 million DAU (Daily Active Users)</b> (riders) and <b>5 million total drivers</b>, with <b>~1 million drivers online concurrently</b> at peak.<br/>• Each driver's phone sends <code>{ driver_id, lat, lng, ts }</code> every <b>4 seconds</b>.<br/>• <b>Location write QPS (Queries Per Second):</b> <code>1,000,000 ÷ 4 s = 250,000 writes/sec</code>.<br/>• Each compact payload is ~64 <b>B (bytes)</b> → ~16 <b>MB (megabytes)</b>/s of raw coordinate traffic globally.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "250,000 writes/sec rules out updating a single relational <b>DB (Database)</b> on disk — location state <b>must</b> live in partitioned in-memory <b>RAM (Random Access Memory)</b>.",
              ),
          },
          {
            label: "3 · 30M Trips/day",
            html: true,
            text:
              rpPill("Dispatch & trip traffic", "info") +
              rpFlow("30M trips/day ÷ 86,400 s ≈ 350/s avg", "Peak rush hour (4–5×) ≈ 1,500 trips/s", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Checking out at a supermarket</b>: hundreds of shoppers browse the aisles every second (pings), while only a handful reach the cash register each second (trips)!",
              ) +
              rpCard(
                "what",
                "Sizing trip creation and state updates",
                "• <b>Daily volume:</b> ~<b>30 million completed trips per day</b> worldwide.<br/>• <b>Average rate:</b> <code>30,000,000 ÷ 86,400 s ≈ 350 trips/sec</code>.<br/>• <b>Peak rate (Friday evening rain / concerts):</b> plan for <b>~1,500 trip requests/sec</b> (~4–5× average).<br/>• Each trip triggers ~5 state transitions (<code>REQUESTED → MATCHED → ARRIVING → IN_PROGRESS → COMPLETED</code>) → ~7,500 state writes/sec at peak.",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "1,500 peak trips/sec is tiny compared to 250K pings/sec — so we can afford strong <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> transactions sharded by city!",
              ),
          },
          {
            label: "4 · Geo RAM (~2 GB)",
            html: true,
            text:
              rpPill("In-memory spatial footprint", "ok") +
              rpFlow("1M online drivers × ~200 B in Geo Index", "≈ 200 MB raw (~2 GB w/ index & replicas)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Fitting an <b>entire country's live taxi map onto a single USB thumb drive</b> — even with millions of drivers, storing only their <i>current</i> position is shockingly small!",
              ) +
              rpCard(
                "what",
                "Why all live drivers fit easily in RAM (Random Access Memory)",
                "• Each active driver record holds <code>driver_id</code> (8 B), <code>lat/lng</code> (16 B), <code>h3_cell</code> (8 B), <code>status</code> (1 B), <code>timestamp</code> (8 B), plus hash-table/Redis overhead ≈ <b>~200 B (bytes)</b>.<br/>• <b>1 million online drivers × 200 B ≈ 200 MB (megabytes)</b> globally!<br/>• With spatial index structures, metadata, and 3× replication across regional clusters, the entire world's live driver map needs only <b>~2 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>.",
              ) +
              rpCard(
                "why",
                "Then why do we shard the Geo Index?",
                "Not for memory size — we shard by <b>city/region</b> for <b>CPU (Central Processing Unit)</b> write throughput (250K updates/sec) and low network latency!",
              ),
          },
          {
            label: "5 · Trip Storage (~5.5 TB/yr)",
            html: true,
            text:
              rpPill("Durable SQL trip history", "info") +
              rpFlow("30M trips/day × 500 B = 15 GB/day", "≈ 5.5 TB/yr raw (~16.5 TB w/ 3 replicas)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saving every <b>printed paper receipt for taxes and customer support</b> — individual receipts are tiny, yet 30 million receipts a day fill a warehouse over a year!",
              ) +
              rpCard(
                "what",
                "Sizing durable Trip DB (Database) storage",
                "• <b>Per trip row:</b> trip ID, rider ID, driver ID, pickup/dropoff coordinates, fare, status timestamps ≈ <b>500 B (bytes)</b>.<br/>• <b>Daily growth:</b> 30M trips × 500 B = <b>15 GB (gigabytes)/day</b>.<br/>• <b>Yearly raw data:</b> <code>15 GB × 365 ≈ 5.5 TB (terabytes)/year</code>.<br/>• <b>With 3× replication:</b> ~<b>16.5 TB (terabytes)/year</b> — archived to cold object storage after 90 days while hot trips stay on fast city-sharded <b>SQL (Structured Query Language)</b> disks.",
              ) +
              rpCard(
                "good",
                "Keep GPS breadcrumb history separate",
                "Never store raw 4-second <b>GPS (Global Positioning System)</b> breadcrumbs inside the transactional Trip DB — stream them asynchronously to a cheap time-series/object store for safety audits and route replay.",
              ),
          },
          {
            label: "6 · Latency SLA",
            html: true,
            text:
              rpPill("End-to-end latency budget", "ok") +
              rpFlow("Geo lookup (< 50 ms) + ETA (< 100 ms) + Lock (< 50 ms)", "Offer sent in < 250 ms · Driver accepts in 3–10 s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay race where the computer runs its legs in a quarter of a second</b> so the human driver has a calm 10 seconds to glance at the screen and tap Accept!",
              ) +
              rpCard(
                "what",
                "Strict SLA (Service Level Agreement) targets per stage",
                "• <b>Geo Index nearby search:</b> under <b>50 ms (milliseconds)</b> at <b>p99 (99th percentile)</b> (in-memory H3 cell lookup).<br/>• <b>ETA (Estimated Time of Arrival) batch calculation:</b> under <b>100 ms (milliseconds)</b> for top ~15 candidate drivers.<br/>• <b>Atomic dispatch lock + DB write:</b> under <b>50 ms (milliseconds)</b>.<br/>• <b>Live tracking relay:</b> driver ping appears on rider's phone within <b>1–2 seconds</b>.",
              ) +
              rpCard(
                "why",
                "Why every millisecond matters before the human step",
                "If the backend burns 3 seconds just picking a driver, the driver has already driven past the pickup intersection by the time the offer rings!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From back-of-the-envelope numbers to a split real-time architecture",
        subtitle: "How 250K GPS pings/s, 30M trips/day, 2 GB geo RAM, and 5.5 TB/yr storage shape every component",
        chain: [
          "1M Drivers (250K Pings/s)",
          "~2 GB Geo RAM (City Shards)",
          "30M Trips/day (1.5K Peak/s)",
          "5.5 TB/yr ACID Trip DB",
          "< 50 ms Geo · < 100 ms ETA",
        ],
        items: [
          {
            badge: "Pings",
            label: "250,000 GPS writes/sec",
            detail: "1M active drivers pinging every 4 seconds demands partitioned in-memory storage, never disk SQL.",
            tone: "warn",
          },
          {
            badge: "Geo RAM",
            label: "~2 GB (gigabytes) globally",
            detail: "Live driver coordinates fit easily in RAM; city sharding scales CPU write throughput and cuts latency.",
            tone: "ok",
          },
          {
            badge: "Trips",
            label: "1,500 peak trip requests/sec",
            detail: "Low enough to enforce strict ACID locks in city-sharded SQL so double-dispatch is impossible.",
            tone: "info",
          },
          {
            badge: "SLA",
            label: "< 50 ms geo · < 100 ms ETA",
            detail: "Fast backend matching (< 250 ms) ensures drivers receive offers before passing the rider's block.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size Uber's 250K/s ping firehose, 30M daily trips, 2 GB Geo RAM, 5.5 TB/yr storage, and strict latency SLA."],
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
      show: ["drivers", "riders", "lb", "loc", "geo", "dispatch", "eta", "db", "surge"],
      flows: [
        { from: "drivers", to: "lb", kind: "health", count: 3, speed: 0.58, label: "GPS / 4s" },
        { from: "lb", to: "loc", kind: "health", count: 3, speed: 0.58 },
        { from: "loc", to: "geo", kind: "lookup", count: 3, speed: 0.6, label: "update cell" },
        { from: "riders", to: "lb", kind: "request", count: 2, speed: 0.5, label: "book ride" },
        { from: "lb", to: "dispatch", kind: "request", count: 2, speed: 0.5 },
        { from: "dispatch", to: "geo", kind: "lookup", count: 2, speed: 0.52, label: "nearby?" },
        { from: "dispatch", to: "eta", kind: "lookup", count: 1, speed: 0.45, label: "rank ETA" },
        { from: "dispatch", to: "db", kind: "request", count: 2, speed: 0.46, label: "ACID lock" },
        { from: "dispatch", to: "surge", kind: "health", count: 1, speed: 0.36, label: "1.4x?" },
      ],
      captions: {
        geo: "< 50 ms RAM",
        db: "zero double-book",
      },
      explains: "db",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Ride-Sharing Architecture — End to End",
          html: true,
          view: {
            explains: "db",
            show: ["drivers", "riders", "lb", "loc", "geo", "dispatch", "eta", "db", "surge"],
            flows: [
              { from: "drivers", to: "lb", kind: "health", count: 3, speed: 0.58, label: "GPS / 4s" },
              { from: "lb", to: "loc", kind: "health", count: 3, speed: 0.58 },
              { from: "loc", to: "geo", kind: "lookup", count: 3, speed: 0.6, label: "update cell" },
              { from: "riders", to: "lb", kind: "request", count: 2, speed: 0.5, label: "book ride" },
              { from: "lb", to: "dispatch", kind: "request", count: 2, speed: 0.5 },
              { from: "dispatch", to: "geo", kind: "lookup", count: 2, speed: 0.52, label: "nearby?" },
              { from: "dispatch", to: "eta", kind: "lookup", count: 1, speed: 0.45, label: "rank ETA" },
              { from: "dispatch", to: "db", kind: "request", count: 2, speed: 0.46, label: "ACID lock" },
              { from: "dispatch", to: "surge", kind: "health", count: 1, speed: 0.36, label: "1.4x?" },
            ],
            captions: {
              geo: "< 50 ms RAM",
              db: "zero double-book",
            },
          },
          text:
            rpPill("Live Blueprint · Split Fast & Safe Paths", "info") +
            rpFlow("Drivers → Loc Svc → Geo Index", "Riders → Dispatch → ETA + Surge + Trip DB", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>city taxi headquarters with two connected rooms</b>: the top room (<b>Location Service + Geo Index</b>) tracks every moving cab on a live radar wall, while the bottom room (<b>Dispatch + ETA + Surge + Trip DB</b>) matches passengers, checks traffic, sets fair fares, and writes binding trip contracts!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each service one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it introduces.",
            ),
        },
        {
          id: "loc",
          label: "2 · Loc Svc",
          title: "Location Service — Absorbing 250K GPS Pings/sec",
          html: true,
          view: {
            explains: "loc",
            show: ["drivers", "lb", "loc", "geo"],
            flows: [
              { from: "drivers", to: "lb", kind: "health", count: 3, speed: 0.6, label: "WS ping / 4s" },
              { from: "lb", to: "loc", kind: "health", count: 3, speed: 0.6, label: "250K/s" },
              { from: "loc", to: "geo", kind: "lookup", count: 3, speed: 0.6, label: "upsert H3" },
            ],
            captions: {
              loc: "validate + filter",
              geo: "RAM upsert",
            },
          },
          text:
            rpPill("Ingestion Layer · 250K Pings/sec", "warn") +
            rpFlow("Driver Phone (WebSocket) → LB → Location Svc", "Sanitize GPS → Upsert Geo Index", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>radio operator filtering static</b> from a thousand cabbies reporting their street corner every 4 seconds before pinning each clean dot onto the wall map!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Location Service",
              "Drivers stream <b>250,000 QPS (Queries Per Second)</b> of <b>GPS (Global Positioning System)</b> coordinates over persistent WebSockets through the <b>API (Application Programming Interface)</b> Gateway & Load Balancer. The stateless <b>Location Service</b> validates coordinates, smooths noisy GPS jumps (map matching), computes the driver's hexagonal cell ID, updates the <b>Geo Index</b>, and forwards live coordinates to the matched rider if a trip is active.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without separating Location Service from Dispatch, a burst of driver pings (e.g., after a cell-tower reconnect) could starve CPU threads needed for rider bookings. Drawback: keeping 1 million open WebSocket connections requires stateful gateway servers and careful connection draining during deploys.",
            ),
        },
        {
          id: "geo",
          label: "3 · Geo Index",
          title: "In-Memory Geo Index — Finding Nearby Drivers in < 50 ms",
          html: true,
          view: {
            explains: "geo",
            show: ["loc", "geo", "dispatch"],
            flows: [
              { from: "loc", to: "geo", kind: "health", count: 3, speed: 0.6, label: "write cell" },
              { from: "dispatch", to: "geo", kind: "lookup", count: 2, speed: 0.55, label: "k-ring search" },
            ],
            captions: {
              geo: "H3 hex · 15s TTL",
            },
          },
          text:
            rpPill("Spatial Layer · Sub-50 ms Nearby Search", "ok") +
            rpFlow("H3 Hex Cell + 6 Neighbors (k-ring)", "Returns ~20 nearest free drivers in ~10 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Dividing the city into a <b>honeycomb of numbered hexagon tiles</b>: to find drivers near your corner, you only peek inside your tile and its 6 touching neighbors instead of checking every car in the country!",
            ) +
            rpCard(
              "what",
              "Why we use an in-memory H3 / Quadtree Geo Index",
              "Running <code>SELECT * FROM drivers WHERE distance(lat, lng) &lt; 3km</code> on a disk <b>DB (Database)</b> at 1,500 lookups/s plus 250K writes/s would collapse under lock and index-rebalance overhead. Storing driver IDs grouped by <b>H3 hexagonal cell</b> in <b>RAM (Random Access Memory)</b> (e.g., Redis or custom city-sharded memory stores) with a 15-second <b>TTL (Time To Live)</b> makes updates O(1) and nearby queries under <b>50 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>RAM (Random Access Memory)</b> is volatile — if a regional Geo Index node crashes, its map empties until drivers send their next 4-second ping (recovery takes ~4–8 seconds automatically, or instant failover with an in-memory replica). Also, straight-line cell proximity ignores rivers and one-way highways, which is why we need the <b>ETA (Estimated Time of Arrival)</b> service next!",
            ),
        },
        {
          id: "dispatch",
          label: "4 · Dispatch",
          title: "Trip Dispatch Service — Matching & Preventing Double-Booking",
          html: true,
          view: {
            explains: "dispatch",
            show: ["riders", "lb", "dispatch", "geo", "db"],
            flows: [
              { from: "riders", to: "lb", kind: "request", count: 2, speed: 0.52, label: "POST /trips" },
              { from: "lb", to: "dispatch", kind: "request", count: 2, speed: 0.52 },
              { from: "dispatch", to: "geo", kind: "lookup", count: 2, speed: 0.54, label: "candidates" },
              { from: "dispatch", to: "db", kind: "request", count: 2, speed: 0.48, label: "lock driver" },
            ],
            captions: {
              dispatch: "1 driver → 1 rider",
            },
          },
          text:
            rpPill("Orchestration Layer · Zero Double-Dispatch", "info") +
            rpFlow("Query Geo → Rank ETA → Atomic Lock", "Offer 10s TTL → Accepted or Re-offer next", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>restaurant host holding a table clip</b>: while they walk one family over to Table 7, the clip marks Table 7 as <i>reserved</i> so no other host seats a second family there at the exact same second!",
            ) +
            rpCard(
              "what",
              "Why Dispatch is the brain of ride-sharing",
              "When a rider taps <b>Confirm Ride</b> (<code>POST /trips</code>), Dispatch fetches ~20 nearby available drivers from the <b>Geo Index</b>, gets real driving times from the <b>ETA (Estimated Time of Arrival)</b> service, acquires a short <b>10-second distributed lock</b> on the top driver, and sends a push offer. If the driver declines or times out, Dispatch releases the lock and instantly offers the next-best driver.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Holding a lock while waiting 10 seconds for a human driver to tap Accept temporarily hides that driver from other nearby riders. If the offer timeout is too long (e.g., 30 s), rider wait times spike; too short (e.g., 3 s), drivers miss offers while driving safely.",
            ),
        },
        {
          id: "eta",
          label: "5 · ETA",
          title: "ETA & Routing Engine — Real Road Time Beats Straight-Line Distance",
          html: true,
          view: {
            explains: "eta",
            show: ["dispatch", "eta"],
            flows: [
              { from: "dispatch", to: "eta", kind: "lookup", count: 2, speed: 0.52, label: "15 drivers" },
              { from: "eta", to: "dispatch", kind: "response", count: 2, speed: 0.52, label: "road mins" },
            ],
            captions: {
              eta: "traffic + bridges",
            },
          },
          text:
            rpPill("Routing Layer · Traffic-Aware Ranking", "warn") +
            rpFlow("15 straight-line candidates → Road Graph", "Sorted by real drive time (< 100 ms)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Checking a <b>real street map instead of a ruler</b>: a driver 200 meters away across a river with no bridge takes 12 minutes to reach you, while a driver 600 meters away on your avenue arrives in 2 minutes!",
            ) +
            rpCard(
              "what",
              "Why we need a dedicated ETA (Estimated Time of Arrival) service",
              "The <b>Geo Index</b> only narrows the search to ~15–20 nearby candidates using straight-line geometry. The <b>ETA (Estimated Time of Arrival)</b> engine runs fast shortest-path lookups (using Contraction Hierarchies on a road graph weighted by live traffic speeds from other drivers' pings) to compute accurate pickup minutes and fare estimates in under <b>100 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Road-graph routing is <b>CPU-heavy</b> — you can never run it against all 50,000 drivers in a city! That is why we always use the cheap <b>Geo Index</b> as a coarse filter first, and only ask ETA to score the top ~15 candidates.",
            ),
        },
        {
          id: "surge",
          label: "6 · Surge",
          title: "Surge Pricing Engine — Balancing Supply & Demand Per Hex Cell",
          html: true,
          view: {
            explains: "surge",
            show: ["dispatch", "surge"],
            flows: [
              { from: "dispatch", to: "surge", kind: "health", count: 2, speed: 0.44, label: "hex demand" },
              { from: "surge", to: "dispatch", kind: "response", count: 2, speed: 0.44, label: "1.4× quote" },
            ],
            captions: {
              surge: "5-min sliding window",
            },
          },
          text:
            rpPill("Marketplace Layer · Dynamic Equilibrium", "ok") +
            rpFlow("Hex Cell (Open Requests ÷ Free Drivers)", "Smoothed multiplier (e.g. 1.4×) locked for 2 min", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>smart thermostat for city rides</b>: when a stadium lets out and 500 fans open the app while only 40 cars are nearby, a temporary price boost encourages extra drivers from quiet neighborhoods to head over!",
            ) +
            rpCard(
              "what",
              "Why Surge Pricing is a separate streaming service",
              "A stream processor (e.g., Kafka + Flink) counts recent ride-estimate opens (demand) and idle drivers (supply) inside each <b>H3 hexagon</b> over a <b>sliding 3–5 minute window</b>. Dispatch reads the pre-computed multiplier in ~1 <b>ms (milliseconds)</b> from cache and locks that quote for the rider for 2 minutes so the price never jumps mid-booking.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Hard cell boundaries can create unfair “cliff effects” where walking 10 meters across a street drops the price from 2.0× to 1.1×. Fix: apply <b>spatial smoothing</b> across neighboring hex cells and cap sudden minute-to-minute jumps.",
            ),
        },
        {
          id: "db",
          label: "7 · Trip DB",
          title: "City-Sharded ACID SQL Trip DB — Source of Truth for Rides",
          html: true,
          view: {
            explains: "db",
            show: ["dispatch", "db"],
            flows: [
              { from: "dispatch", to: "db", kind: "request", count: 2, speed: 0.48, label: "state write" },
              { from: "db", to: "dispatch", kind: "response", count: 2, speed: 0.48, label: "committed" },
            ],
            captions: {
              db: "ACID SQL · city shards",
            },
          },
          text:
            rpPill("Storage Layer · Strong Consistency", "info") +
            rpFlow("BEGIN → UPDATE driver + INSERT trip → COMMIT", "Zero double-booking · Durable receipts", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>notarized contract book</b> kept separately for each city: New York's ledger never waits in line behind Tokyo's ledger, and every signed ride contract is written safely to disk!",
            ) +
            rpCard(
              "what",
              "Why trips live in a city-sharded ACID SQL Database",
              "Unlike ephemeral 4-second pings, a trip record drives driver payouts, rider receipts, and safety audits (~<b>5.5 TB (terabytes)/year</b> raw). An <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> (e.g., PostgreSQL or MySQL sharded by <code>city_id</code> / <code>trip_id</code>) guarantees that a driver transitions from <code>AVAILABLE</code> to <code>ASSIGNED</code> atomically with <b>zero double-dispatch</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Relational <b>SQL (Structured Query Language)</b> tables do not scale writes infinitely on one machine and cross-city queries are harder once sharded. Luckily, 99.9% of rides start and end in the same metro region, making <b>city sharding</b> a natural fit!",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Ride-Sharing system diagram",
        subtitle: "Every component from driver GPS ping to atomic trip match — why it exists and what trade-off it introduces",
        chain: [
          "Drivers (250K Pings/s)",
          "API Gateway & LB",
          "Location Svc → Geo Index",
          "Dispatch + ETA + Surge",
          "City-Sharded ACID Trip DB",
        ],
        items: [
          {
            badge: "Ingest",
            label: "Location Service (250K GPS Pings/s)",
            detail: "Sanitizes live driver coordinates over persistent WebSockets and upserts H3 cells without touching disk SQL.",
            tone: "warn",
          },
          {
            badge: "Geo",
            label: "In-Memory H3 Geo Index (< 50 ms)",
            detail: "Groups online drivers into hexagonal tiles in RAM so k-ring neighbor lookups finish in milliseconds.",
            tone: "ok",
          },
          {
            badge: "Match",
            label: "Dispatch + ETA Routing + Surge Pricing",
            detail: "Scores top ~15 candidates by real road drive time, applies smoothed hex surge, and acquires a 10s offer lock.",
            tone: "info",
          },
          {
            badge: "Truth",
            label: "City-Sharded ACID SQL Trip DB",
            detail: "Enforces atomic AVAILABLE → ASSIGNED transitions and stores durable receipts (~5.5 TB/yr raw).",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Trace the 6 live pipelines that turn a tap into a car at your curb",
      scene: {
        kind: "ride-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Live Pings",
            html: true,
            text:
              rpPill("Stage 1 · Continuous driver heartbeat", "warn") +
              rpFlow("Driver GPS (4 s) → WebSocket → Location Svc", "H3 Cell Upsert in RAM + 15 s TTL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Every free taxi tapping a <b>glowing magnet onto its current neighborhood tile</b> every 4 seconds — and if a driver turns off their phone, their magnet fades off the board automatically after 15 seconds!",
              ) +
              rpCard(
                "what",
                "How 250K pings/sec stay fast and self-cleaning",
                "Drivers send tiny <b>JSON (JavaScript Object Notation)</b> or Protobuf frames (<code>driver_id, lat, lng, status</code>) over persistent WebSockets every 4 seconds. The Location Service maps <code>(lat, lng)</code> to an <b>H3 hexagon ID</b> (e.g., resolution 8, ~0.7 km²), removes the driver from their old cell if they crossed a border, and inserts them into the new cell in <b>RAM (Random Access Memory)</b> with a <b>15-second TTL (Time To Live)</b>.",
              ) +
              rpCard(
                "good",
                "Why a 15-second TTL (Time To Live) is gold",
                "If a driver's battery dies or they lose cell signal, their entry expires automatically — so Dispatch never wastes time offering trips to ghost cars!",
              ),
          },
          {
            label: "2 · Nearby Search",
            html: true,
            text:
              rpPill("Stage 2 · Hexagonal k-ring lookup", "ok") +
              rpFlow("Rider Pickup → H3 Cell + 6 Neighbors", "Fetch ~20 free drivers in ~10 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>your apartment building and the 6 buildings right around it</b> first — and only expanding out another block if nobody nearby is free!",
              ) +
              rpCard(
                "what",
                "How H3 k-ring search avoids edge bugs",
                "When a rider requests pickup, Dispatch converts the pickup pin into its <b>H3 cell</b> and queries that cell plus its <b>6 immediate neighbor hexagons</b> (<code>k = 1</code> ring, 7 cells total). If fewer than 10 available drivers are found (e.g., suburbs at 3 AM), it widens to <code>k = 2</code> (19 cells). Because every hexagon's 6 neighbors are equidistant, there are no awkward diagonal corners like square grids.",
              ) +
              rpCard(
                "good",
                "Blazing fast in-memory read",
                "Reading 7 hash-set keys from local city <b>RAM (Random Access Memory)</b> finishes in <b>~5–15 ms (milliseconds)</b> — well under our 50 ms <b>p99 (99th percentile)</b> budget.",
              ),
          },
          {
            label: "3 · ETA & Rank",
            html: true,
            text:
              rpPill("Stage 3 · Road-graph scoring", "info") +
              rpFlow("20 nearby drivers → ETA Routing Engine", "Rank by real drive time + direction (< 100 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking the <b>delivery scooter already heading down your one-way street</b> instead of the scooter physically closer on the highway heading in the opposite direction!",
              ) +
              rpCard(
                "what",
                "Why straight-line distance picks the wrong driver",
                "A driver 300 meters away across a divided highway or river might need 9 minutes of U-turns, while a driver 700 meters behind you arrives in 2 minutes. Dispatch sends the ~15–20 filtered drivers in one batch call to the <b>ETA (Estimated Time of Arrival)</b> service, which computes actual road-network drive time using live traffic speeds and returns a ranked shortlist.",
              ) +
              rpCard(
                "why",
                "Global batch matching (bonus optimization)",
                "In busy downtowns, instead of greedily matching each rider one-by-one, modern dispatchers batch requests for <b>1–2 seconds</b> and solve a tiny bipartite matching graph to minimize <i>total</i> wait time across all riders!",
              ),
          },
          {
            label: "4 · Atomic Lock",
            html: true,
            text:
              rpPill("Stage 4 · Zero double-dispatch", "bad") +
              rpFlow("SET lock:driver_42 trip_99 NX PX 12000", "Only 1 rider wins · Runner-up tries next driver", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two shoppers reaching for the <b>last concert ticket on the counter</b> — the cashier stamps one person's name onto it atomically so two people never walk away holding the same seat!",
              ) +
              rpCard(
                "what",
                "How we prevent two riders booking the same driver",
                "Two riders standing outside the same airport gate might both pick <b>Driver #42</b> at the exact same millisecond. Before ringing Driver #42's phone, Dispatch runs an atomic <b>Redis distributed lock</b> (<code>SET lock:driver_42 trip_99 NX PX 12000</code> — set only if not exists, 12-second <b>TTL (Time To Live)</b>). Only one request succeeds! When Driver #42 taps <b>Accept</b>, Dispatch verifies the lock token and runs an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> update (<code>WHERE status = 'AVAILABLE'</code>) to finalize the trip.",
              ) +
              rpCard(
                "good",
                "Self-healing on crash or timeout",
                "If Driver #42 ignores the offer or a Dispatch server crashes mid-offer, the 12-second lock expires automatically and the rider is seamlessly offered to Driver #2 on the shortlist.",
              ),
          },
          {
            label: "5 · Live Trip",
            html: true,
            text:
              rpPill("Stage 5 · Real-time trip state & tracking", "ok") +
              rpFlow("Driver ping → Location Svc → Pub/Sub → Rider", "Smooth map car icon every 4 s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>private walkie-talkie channel just for your trip</b>: every time the driver reports a new street corner, your phone hears it immediately and glides the car icon smoothly along the road!",
              ) +
              rpCard(
                "what",
                "Managing the trip lifecycle and live map",
                "Every ride follows a strict state machine in the <b>Trip DB (Database)</b>: <code>REQUESTED → MATCHED → ARRIVING → IN_PROGRESS → COMPLETED</code> (or <code>CANCELED</code>). While matched, the Location Service publishes the driver's 4-second <b>GPS (Global Positioning System)</b> pings to a lightweight pub/sub topic (<code>trip:99</code>) so the rider's WebSocket gateway pushes live updates without polling, while an async consumer archives breadcrumbs to object storage.",
              ) +
              rpCard(
                "why",
                "Idempotent state transitions",
                "Mobile networks drop and retry requests constantly. Attaching a unique <code>idempotency_key</code> to every <b>HTTP (Hypertext Transfer Protocol)</b> <code>POST /trips</code> and state update guarantees a flaky elevator signal never books two rides or charges twice.",
              ),
          },
          {
            label: "6 · Surge & Shards",
            html: true,
            text:
              rpPill("Stage 6 · City isolation & dynamic pricing", "info") +
              rpFlow("Shard by City/Region (NYC · LDN · BLR)", "No global SPOF · Hex surge smoothed per cell", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running <b>independent fire stations for every city</b>: a massive New Year's Eve crowd in New York never slows down a single cab in London or Bengaluru!",
              ) +
              rpCard(
                "what",
                "Why city/region sharding unlocks massive scale",
                "Rides are <b>100% geographically local</b> — a rider in San Francisco will never match a driver in Chicago. By partitioning Location Services, Geo Indexes, Dispatch workers, Surge streams, and Trip DB shards by <b>city/region</b>, each cluster handles a fraction of the 250K pings/s, stays physically close to local riders, and eliminates any global <b>SPOF (Single Point of Failure)</b>.",
              ) +
              rpCard(
                "good",
                "Consistent surge quotes",
                "Each city's Surge engine aggregates supply and demand per H3 hex cell over a sliding window, applies neighbor smoothing to prevent harsh street-crossing cliffs, and caches a signed 2-minute quote token so the fare shown is the fare charged.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Ride-Sharing architecture from GPS ping to drop-off",
        subtitle: "How all 6 real-time pipelines coordinate with zero double-booking and sub-50 ms geo lookups",
        chain: [
          "1 · Live Pings (250K/s)",
          "2 · H3 k-Ring Search",
          "3 · Road ETA Rank",
          "4 · Atomic Lock + ACID DB",
          "5 · Live WS Trip Relay",
          "6 · City Shards & Surge",
        ],
        items: [
          {
            badge: "Pings",
            label: "WebSocket Ingestion + 15s TTL",
            detail: "Upserts driver H3 hex cells in RAM at 250K/s; offline cars auto-expire without manual cleanup.",
            tone: "warn",
          },
          {
            badge: "Match",
            label: "H3 k-Ring + Road-Graph ETA",
            detail: "Narrows to ~20 drivers in ~10 ms, then ranks by true driving time across rivers and one-way roads.",
            tone: "ok",
          },
          {
            badge: "Safety",
            label: "Redis NX Lock + ACID SQL State",
            detail: "Eliminates double-dispatch races; idempotency keys protect against flaky mobile retries.",
            tone: "bad",
          },
          {
            badge: "Scale",
            label: "City-Sharded Clusters + Smoothed Surge",
            detail: "Isolates blast radius per metro area and balances sudden local demand spikes fairly.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→6 to trace live GPS pings, H3 nearby search, ETA ranking, atomic locks, live tracking, and city sharding."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four critical architecture trade-offs interviewers always probe",
      scene: {
        kind: "ride-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Geohash vs H3 vs Quadtree",
            html: true,
            text:
              rpPill("Spatial indexing trade-off", "ok") +
              rpFlow("Geohash (edge cliffs) · Quadtree (rebalance)", "H3 Hexagons → Uniform 6 neighbors + smooth surge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Cutting a city map into <b>squares versus a honeycomb</b>: squares have awkward diagonal corners that are farther away than side edges, while every hexagon touches 6 neighbors at the exact same distance!",
              ) +
              rpCard(
                "what",
                "Comparing the three spatial indexes",
                "• <b>Geohash (string prefix grid):</b> super simple in Redis <code>GEOADD</code>, but rectangular cells distort near poles and suffer edge jumps (two points 10 m apart can share zero prefix!).<br/>• <b>Quadtree (adaptive 4-way tree):</b> adapts cleanly to dense downtowns vs sparse suburbs, yet rebalancing trees at <b>250K writes/s</b> creates lock contention.<br/>• <b>Uber H3 (hexagonal grid):</b> fixed O(1) cell updates, 6 uniform neighbors, and ideal shapes for both <code>k-ring</code> nearby search and smooth surge-pricing heatmaps.",
              ) +
              rpCard(
                "good",
                "Interview rule of thumb",
                "Pick <b>H3 Hexagons</b> (or <b>Redis Geohash + neighbor lookup</b> for a fast MVP) and explain <i>why</i> uniform neighbors beat raw squares for dispatch and surge.",
              ),
          },
          {
            label: "2/4 · Pull vs Push (WebSockets)",
            html: true,
            text:
              rpPill("Real-time transport trade-off", "info") +
              rpFlow("HTTP Polling (wasted headers + lag)", "Persistent WebSockets → Low battery + instant offers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling a friend every 2 seconds asking “Are you here yet?”</b> (HTTP polling) versus keeping an <b>open walkie-talkie</b> where they simply speak the moment they turn the corner (WebSockets)!",
              ) +
              rpCard(
                "what",
                "Why persistent WebSockets beat HTTP (Hypertext Transfer Protocol) polling",
                "With <b>HTTP (Hypertext Transfer Protocol)</b> short polling, 1M drivers + millions of riders re-open <b>TLS (Transport Layer Security)</b> handshakes and send bulky headers constantly, draining phone batteries and adding 2–4 seconds of offer delay. Persistent <b>WebSockets</b> keep one lightweight two-way <b>TCP (Transmission Control Protocol)</b> pipe open: drivers push 4-second pings up, and Dispatch pushes trip offers and live car coordinates down in milliseconds.",
              ) +
              rpCard(
                "bad",
                "The catch with WebSockets",
                "Gateway servers become <b>stateful</b> (each holds ~50K–100K open sockets), so you need a small session registry (<code>user_id → gateway_host</code>) and graceful connection draining during deploys — plus an <b>HTTP (Hypertext Transfer Protocol)</b> fallback when mobile networks block long-lived sockets.",
              ),
          },
          {
            label: "3/4 · Single-Offer vs Broadcast",
            html: true,
            text:
              rpPill("Dispatch strategy trade-off", "warn") +
              rpFlow("Broadcast to 5 drivers (fast, chaotic races)", "Sequential / Batch Single-Offer → Fair & calm", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Tossing one microphone into a crowd of 5 drivers</b> (broadcast — 4 drivers feel frustrated when it vanishes!) versus <b>calling the #1 closest driver first for 10 seconds</b> (single-offer — calm and predictable)!",
              ) +
              rpCard(
                "what",
                "Single-offer lock vs broadcasting to multiple drivers",
                "• <b>Broadcast (ring top 3–5 drivers at once):</b> slightly faster accept time, but causes heavy lock contention and terrible driver experience (“Ride no longer available!” right as they tap while driving).<br/>• <b>Sequential Single-Offer (with 10 s lock):</b> rings the #1 driver cleanly; if declined, rolls to #2. Modern systems pair this with <b>1–2 second batch matching</b> so multiple riders and drivers in a busy area are paired globally with minimum total wait.",
              ) +
              rpCard(
                "good",
                "When to blend both",
                "Use <b>Sequential Single-Offer</b> by default; only widen to a small 2–3 driver fallback wave in low-acceptance rural areas after the first offer times out.",
              ),
          },
          {
            label: "4/4 · City Sharding & Failover",
            html: true,
            text:
              rpPill("High availability & blast-radius isolation", "ok") +
              rpFlow("Shard by City + Multi-AZ Replicas", "Geo self-heals in 4 s · Trip DB fails over cleanly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Building a ship with <b>watertight compartments</b>: even if a storm floods one city's data center, every other city keeps sailing smoothly, and the flooded city switches to its backup compartment in seconds!",
              ) +
              rpCard(
                "what",
                "Surviving regional outages without losing active rides",
                "• <b>City Sharding:</b> route every <b>API (Application Programming Interface)</b> call by metro region (<code>region_id</code>) so mega-events in one city never starve another.<br/>• <b>Geo Index failover:</b> keep hot standby replicas in a second Availability Zone — and even in a worst-case total memory wipe, live driver pings rebuild the entire city map automatically within <b>4–8 seconds</b>!<br/>• <b>Trip DB failover:</b> synchronous replication across Availability Zones ensures zero lost active rides or payment records.",
              ) +
              rpCard(
                "bad",
                "Watch out for border cities",
                "For trips crossing metro shard boundaries (e.g., New Jersey to Manhattan), keep the trip pinned to the <b>pickup city's shard</b> for its entire lifecycle so state updates never split across two databases.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four core trade-offs that separate a junior sketch from a senior Uber design",
        subtitle: "Spatial indexing, real-time transport, offer strategy, and city-level resilience",
        chain: [
          "H3 Hexagons (Uniform 6)",
          "WebSockets (+ HTTP Fallback)",
          "Single-Offer + Batch Match",
          "City Shards + Multi-AZ",
        ],
        items: [
          {
            badge: "Geo",
            label: "H3 Hexagons over Geohash / Quadtree",
            detail: "O(1) updates at 250K/s, zero diagonal corner distortion, and natural tiles for surge heatmaps.",
            tone: "ok",
          },
          {
            badge: "Push",
            label: "WebSockets over HTTP Polling",
            detail: "Cuts battery drain and delivers ride offers + live car icons in milliseconds.",
            tone: "info",
          },
          {
            badge: "Offer",
            label: "Single-Offer Lock + Short Batching",
            detail: "Prevents frustrating driver race conditions while minimizing city-wide average pickup time.",
            tone: "warn",
          },
          {
            badge: "Scale",
            label: "City Sharding + 4s Geo Self-Heal",
            detail: "Contains blast radius per metro area; active trips stay safe on replicated ACID SQL.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare H3 vs Geohash/Quadtree, WebSockets vs polling, single-offer vs broadcast, and city sharding failover."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Adapt the ride-sharing architecture to 4 tricky real-world scenarios",
      scene: {
        kind: "ride-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Airport Queue",
            html: true,
            text:
              rpPill("Best fit: Geofence + FIFO Virtual Queue", "ok") +
              rpFlow("Driver enters airport geofence", "Redis FIFO Queue (First-in, first-out) beats proximity", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>deli take-a-number dispenser</b> at the airport waiting lot: instead of 200 cars dangerously racing to park closest to Terminal 1, whoever arrived first gets the next passenger!",
              ) +
              rpCard(
                "what",
                "Why normal nearest-driver matching breaks at airports",
                "At busy airports, hundreds of drivers sit in the exact same staging lot — straight-line distance and <b>ETA (Estimated Time of Arrival)</b> are identical for all 200 cars! Replace spatial ranking inside the airport <b>geofence</b> with a <b>FIFO (First In, First Out)</b> virtual queue (backed by Redis sorted sets by entry timestamp) that checks driver liveness and dispatches the longest-waiting driver first.",
              ) +
              rpCard(
                "good",
                "Smart extra touch",
                "Rematch drivers who just dropped off a passenger at Departures straight to an Arrivals pickup to cut deadhead traffic!",
              ),
          },
          {
            label: "Concert Surge",
            html: true,
            text:
              rpPill("Best fit: Smoothed Hex Surge + Rate Shedding", "warn") +
              rpFlow("20K fans open app at 10:30 PM", "Smoothed H3 surge + 2-min locked quote + shed retries", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening <b>extra shuttle lanes and posting clear signs</b> when a stadium empties — guiding drivers toward the crowd while keeping ticket booths from crashing under the rush!",
              ) +
              rpCard(
                "what",
                "Surviving a 10× local spike in one neighborhood",
                "When a stadium concert ends, 20,000 riders hit <code>GET /estimate</code> inside 3 H3 hex cells at once. Cache the hex surge multiplier in <b>RAM (Random Access Memory)</b> (recomputed every 15–30 s) so 20K price checks never recompute demand live, apply <b>neighbor smoothing</b> so prices do not cliff across one street, and return <b>HTTP (Hypertext Transfer Protocol)</b> <code>429</code> / graceful retry jitter on aggressive client refreshes.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never calculate surge synchronously by running <code>COUNT(*)</code> against the primary <b>Trip DB (Database)</b> — that turns a concert rush into a full city outage!",
              ),
          },
          {
            label: "Shared Pool Ride",
            html: true,
            text:
              rpPill("Best fit: Route-Overlap Graph + Detour Cap", "info") +
              rpFlow("Rider A + Rider B heading same corridor", "Match only if detour <= 5 min & seat capacity fits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Carpooling with a neighbor headed down the same highway</b>: you only pick them up if their stop is along your way and adds less than 5 minutes to your commute!",
              ) +
              rpCard(
                "what",
                "How UberPool / shared rides extend Dispatch",
                "Normal rides match a rider to an <i>empty</i> car; shared rides also search <b>in-progress pool cars</b> whose remaining route polygon overlaps the new rider's pickup and drop-off corridor. The <b>ETA (Estimated Time of Arrival)</b> engine checks every candidate insertion order and only accepts a match if seat capacity allows and neither rider's detour exceeds a strict cap (e.g., +5 minutes).",
              ) +
              rpCard(
                "why",
                "Why a short 5–10 s matching window helps",
                "Waiting a few extra seconds to batch incoming pool requests dramatically raises the odds of finding a near-zero-detour match.",
              ),
          },
          {
            label: "Spotty Tunnel GPS",
            html: true,
            text:
              rpPill("Best fit: Map Matching + Local Buffer + Grace TTL", "ok") +
              rpFlow("Noisy / dropped pings in tunnel", "Snap to road + buffer on phone + 30s trip grace", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Knowing a <b>train entering a 1-kilometer tunnel will exit on the same track</b> — you do not assume it teleported into the river just because the radio went quiet for 15 seconds!",
              ) +
              rpCard(
                "what",
                "Handling real-world mobile & GPS (Global Positioning System) glitches",
                "Downtown skyscrapers bounce <b>GPS (Global Positioning System)</b> signals onto parallel streets, and tunnels cut cellular data completely. Three fixes keep the map rock-solid:<br/>1) <b>Map matching (Kalman filter / HMM):</b> snap noisy coordinates onto the most likely road segment.<br/>2) <b>On-device buffering:</b> the driver's phone queues trip breadcrumbs locally and uploads them on reconnect for accurate distance billing.<br/>3) <b>Active-trip grace period:</b> expire idle drivers after 15 s, but never cancel an active trip just because signal dropped for 20 s!",
              ) +
              rpCard(
                "good",
                "Why interviewers love this scenario",
                "It shows you design for messy physical reality — tunnels, dead zones, and phone retries — not just clean textbook boxes.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how airport queues, stadium surge, carpooling, and tunnel GPS shape the design."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "ride-interview",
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
              rpFlow("250K GPS pings/s → H3 RAM Geo Index", "1.5K trips/s → ETA + Atomic Lock + City ACID SQL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing Uber in two clear halves</b>: a fast in-memory radar wall for 250K/s moving cars, and a rock-solid contract desk that matches riders by real road time with zero double-booking!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Ride-sharing splits into two very different workloads: 1 million online drivers sending <b>GPS (Global Positioning System)</b> pings every 4 seconds — about <b>250K writes/sec</b> — versus ~30M daily trips (~1,500 peak requests/sec). Because pings are ephemeral, our Location Service ingests them over persistent WebSockets into a city-sharded, in-memory <b>H3 hexagonal Geo Index</b> (~2 <b>GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> globally) with a 15-second <b>TTL (Time To Live)</b>. When a rider requests a trip, Dispatch queries the pickup hexagon and its 6 neighbors in under 50 <b>ms (milliseconds)</b>, ranks the top ~15 drivers by real road <b>ETA (Estimated Time of Arrival)</b>, acquires a 10-second Redis lock so two riders never double-book the same driver, and commits the trip in a city-sharded <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "In 30 seconds you justify the fast/safe split, spatial index choice, ETA ranking, double-dispatch prevention, and city sharding from real numbers.",
              ),
          },
          {
            label: "Q1 · Find Nearest",
            html: true,
            text:
              rpPill("Follow-up 1 · Spatial indexing & ETA", "ok") +
              rpFlow("H3 k-ring in RAM (< 50 ms) → Top 15", "Road-graph ETA ranking (< 100 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Zooming into your honeycomb tile and its 6 neighbors first</b>, then checking real street traffic so you do not pick a cab stuck on the wrong side of a river!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I never scan a database with latitude/longitude ranges. Instead, I map every driver's coordinates to an <b>H3 hexagonal cell</b> in <b>RAM (Random Access Memory)</b>. On a ride request, I read the rider's cell plus its 6 immediate neighbor hexagons (a <code>k=1</code> ring) in ~10 <b>ms (milliseconds)</b> — widening to <code>k=2</code> if supply is sparse. Because hexagons have 6 equidistant neighbors, we avoid square-grid corner distortion. Finally, I pass those ~15–20 candidates to the <b>ETA (Estimated Time of Arrival)</b> routing engine so we pick the driver with the shortest real driving time, not shortest straight-line distance.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “just sort all drivers by Euclidean distance in SQL” — that ignores both 250K/s write locks and physical barriers like highways and rivers.",
              ),
          },
          {
            label: "Q2 · Double Dispatch",
            html: true,
            text:
              rpPill("Follow-up 2 · Concurrency & locking", "bad") +
              rpFlow("Redis NX lock (12s TTL) before ringing", "ACID SQL WHERE status='AVAILABLE' on accept", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Putting a 12-second hold clip on a driver's card before dialing them</b>, and double-checking the master ledger when they say yes — so two riders never get assigned the same car!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To guarantee zero double-dispatch when two riders request at the same millisecond, I use two layers of protection. First, before sending an offer, Dispatch acquires an atomic distributed lock in Redis (<code>SET lock:driver_id trip_id NX PX 12000</code>). Only one rider's workflow wins the lock; the loser immediately moves to its #2 driver. Second, when the driver taps Accept, we verify the lock token and execute an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> conditional update (<code>WHERE status = 'AVAILABLE'</code>) inside the Trip <b>DB (Database)</b>. If the driver declines or the server crashes, the 12-second <b>TTL (Time To Live)</b> automatically frees the driver.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning both the short Redis offer lock AND the final ACID SQL conditional update shows you understand that cache locks alone are not durable state.",
              ),
          },
          {
            label: "Q3 · 250K Pings/s",
            html: true,
            text:
              rpPill("Follow-up 3 · High-write location ingestion", "warn") +
              rpFlow("WebSockets + City Shards + In-Memory H3", "Zero disk writes on hot path · Async archive", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Splitting one giant funnel into 50 city-sized funnels</b> that only keep each car's latest sticky note on a whiteboard instead of filing paper forms in a basement cabinet!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“1 million online drivers pinging every 4 seconds generates <b>250K QPS (Queries Per Second)</b>. We handle that cleanly in four ways: first, persistent <b>WebSockets</b> avoid 250K <b>HTTP (Hypertext Transfer Protocol)</b> handshakes per second; second, we shard Location Services and Geo Indexes by <b>city/region</b> so each metro cluster handles only its own local drivers; third, we only overwrite the driver's latest H3 cell in <b>RAM (Random Access Memory)</b> (~2 <b>GB (gigabytes)</b> globally) with a 15-second <b>TTL (Time To Live)</b> — zero disk writes on the hot path; and fourth, we adapt ping frequency (every 4 s while moving, every 15–30 s while parked) and archive breadcrumbs asynchronously.”</i>",
              ) +
              rpCard(
                "good",
                "Why adaptive pinging impresses interviewers",
                "Slowing down pings for stationary drivers can cut ingestion load and phone battery drain by 30–50% with zero impact on match quality!",
              ),
          },
          {
            label: "Q4 · Surge Fairness",
            html: true,
            text:
              rpPill("Follow-up 4 · Marketplace pricing & stability", "info") +
              rpFlow("Sliding-window H3 supply/demand", "Spatial smoothing + 2-min locked quote", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Blending paint gently between neighboring tiles</b> and handing the rider a <b>2-minute price guarantee slip</b> so prices never jump wildly across the street or while they tap Confirm!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Surge pricing must balance local supply and demand without feeling erratic or unfair. A streaming pipeline aggregates open ride requests versus free drivers per <b>H3 hexagon</b> over a <b>sliding 3–5 minute window</b> and caches the multiplier in <b>RAM (Random Access Memory)</b>. To prevent harsh 'cliff effects' where walking 10 meters across a cell boundary halves the fare, we apply <b>spatial smoothing</b> across neighboring hexagons and cap minute-to-minute rate jumps. Finally, once a rider sees an upfront quote, we issue a signed <b>2-minute locked quote token</b> so the price never changes mid-checkout.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Computing surge from instantaneous 1-second counts without smoothing — a single group of 5 friends opening the app would spike a quiet block to 3.0×!",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Uber pitch and all 4 senior follow-up questions on nearby search, double-dispatch, 250K pings/s, and surge fairness."],
      learned: 5,
    }),
  ],
};
