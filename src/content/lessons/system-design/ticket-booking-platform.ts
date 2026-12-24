import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Ticket Booking Platform (Ticketmaster / BookMyShow) — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke scene moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Pick a Seat, 10-Min Hold, Confirmed Ticket (zero jargon!)
 *   2 Core Design         · Seat Hold Lock (No Double Book) vs Confirm & Queue (High Burst)
 *   3 Scope & Sizing      · Scope, Browse vs Book QPS, Flash Sale Spike, Seat Map Storage, Active Hold RAM, 10-Min Hold Math
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Virtual Waiting Room, Browse Seat Map, Lock Seat (10-Min TTL), Idempotent Payment, ACID DB Commit, Auto-Release & Notify
 *   6 Trade-offs & Scale  · Pessimistic vs Optimistic, Redis Lock vs DB Lock, Waiting Room vs Shed, Sharding by Event ID
 *   7 Scenarios           · Stadium Concert Drop, Movie Theater Bookings, General Admission Festival, High-Value VIP Auction
 *   8 Interview           · Full flow, Q1 · Double Booking, Q2 · Flash Traffic, Q3 · Payment Fails, Q4 · Expired Hold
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

export const ticketBookingPlatformLesson: Lesson = {
  slug: "ticket-booking-platform",
  title: "Design a Ticket Booking Platform (Ticketmaster / BookMyShow)",
  subtitle:
    "Design a flash-sale ticket booking platform: prevent double booking with 10-minute TTL (Time To Live) seat holds and ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) commits, absorb 100K-fan surges with a virtual waiting room, and handle payment failures safely.",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "users", label: "Users", caption: "100K fans peak", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "queue", label: "Waiting\nRoom", sub: "virtual queue", shape: "hex", color: "dns", icon: "clock", u: 4.5, v: 4, size: 0.9 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + limits", shape: "hex", color: "lb", icon: "route", u: 9, v: 4, size: 0.92 },
    { id: "api", label: "API\nGateway", sub: "browse & route", shape: "hex", color: "server", icon: "server", u: 13.5, v: 4, size: 0.96 },
    { id: "hold", label: "Redis\nSeat Lock", sub: "10-min TTL hold", shape: "hex", color: "cache", icon: "key", u: 13.5, v: -2.5, size: 0.9 },
    { id: "booking", label: "Booking\nService", sub: "ACID confirm", shape: "hex", color: "server", icon: "layers", u: 18.5, v: 4, size: 0.96 },
    { id: "pay", label: "Payment\nGateway", sub: "idempotent pay", shape: "hex", color: "cdn", icon: "globe", u: 18.5, v: -2.5, size: 0.88 },
    { id: "db", label: "Seat DB\n(SQL)", sub: "ACID + row lock", shape: "cyl", color: "db", icon: "db", u: 23.5, v: 4, size: 0.84 },
    { id: "notify", label: "Ticket &\nNotify", sub: "QR + email/SMS", shape: "hex", color: "cdn", icon: "heart", u: 18.5, v: 10.5, size: 0.88 },
  ],
  links: [
    { a: "users", b: "queue" },
    { a: "queue", b: "lb" },
    { a: "lb", b: "api" },
    { a: "api", b: "hold" },
    { a: "api", b: "booking" },
    { a: "booking", b: "hold", dash: true, via: [[16, 4], [16, -2.5]] },
    { a: "booking", b: "pay" },
    { a: "booking", b: "db" },
    { a: "booking", b: "notify", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Guarantee zero double-booked seats using two-phase booking: a 10-minute TTL (Time To Live) Redis hold plus an ACID (Atomicity, Consistency, Isolation, Durability) SQL (Structured Query Language) DB (Database) commit",
    "Absorb 100K-user flash-sale traffic bursts safely with a FIFO (First In, First Out) Virtual Waiting Room and Load Balancer rate limits",
    "Size browse vs booking QPS (Queries Per Second), seat-map storage, and active hold RAM (Random Access Memory) under a strict SLA (Service Level Agreement)",
    "Keep checkout safe across flaky networks using idempotent payment keys, automatic hold expiry, and clean async ticket delivery",
    "Choose cleanly between pessimistic locking, optimistic locking, and event-ID sharding — and nail senior interview follow-up questions",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a ticket booking app must solve for everyday fans",
      scene: {
        kind: "tkt-intro",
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
              rpFlow("You & Sam tap Seat B3 at once", "Both pay $48 · Only 1 chair exists!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two concert fans reaching for the <b>exact same last center seat</b> at the box office — if two cashiers sell it at the same second, two angry people show up holding tickets for the same chair!",
              ) +
              rpCard(
                "what",
                "Why ticket booking is trickier than normal shopping",
                "On a normal shopping site, selling 100 pairs of identical sneakers is easy. At a concert or theater, <b>Seat B3 is one-of-a-kind</b> — and both You and Sam tap it at the exact same second when sales open. Press <b>Next</b> to see how the app protects your seat!",
              ),
          },
          {
            label: "2 · Pick a Seat",
            html: true,
            text:
              rpPill("User action · Live seat map", "info") +
              rpFlow("Tap available Seat B3 ($48) on map", "App checks if it is still free", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking into a concert hall with a <b>brightly lit seating chart</b> where green seats are open, amber seats are held by someone deciding, and grey seats are already sold!",
              ) +
              rpCard(
                "what",
                "What the fan sees first",
                "You open the event page, browse the live seat map (rows A through C), and tap an available seat like <b>Seat B3</b>. The moment you tap <b>Reserve Seat</b>, the app claims that single seat for you before Sam or anyone else can grab it.",
              ),
          },
          {
            label: "3 · 10-Min Hold",
            html: true,
            text:
              rpPill("Seat protected · Countdown starts", "warn") +
              rpFlow("Seat B3 turns amber (Held 10:00)", "Only you can pay · Sam sees Held", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Draping your jacket over a concert chair with a <b>10-minute kitchen timer</b>: nobody else can sit there while you pull out your card, and if you walk away, the usher removes the jacket when the timer hits zero!",
              ) +
              rpCard(
                "what",
                "How the double-booking problem is solved",
                "Seat B3 switches to <b>Held</b> for 10 minutes. Sam immediately sees it locked out and picks a different seat while you calmly finish checkout. If you close the app or time runs out, Seat B3 automatically flips back to available for the next fan.",
              ),
          },
          {
            label: "4 · Confirmed Ticket",
            html: true,
            text:
              rpPill("End payoff · Instant pass", "ok") +
              rpFlow("Payment succeeds before 00:00", "Seat B3 booked · Digital pass issued", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Getting your <b>stamped concert stub</b> handed straight to you at the booth — once paid, that chair has your name on it permanently!",
              ) +
              rpCard(
                "what",
                "What happens when checkout finishes",
                "As soon as payment goes through, Seat B3 turns permanently <b>Sold</b> and your phone receives a perforated digital ticket pass right away. Real apps like <b>Ticketmaster</b>, <b>BookMyShow</b>, <b>Fandango</b>, and <b>Eventbrite</b> follow this exact four-step journey.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how a ticket booking app protects one seat for one fan before diving into backend architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two jobs every ticket platform must nail: Zero Double Booking & Flash Bursts",
      scene: {
        kind: "tkt-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Seat Hold Lock (No Double Book)",
            html: true,
            text:
              rpPill("Correctness first · Atomic seat claim", "ok") +
              rpFlow("POST /holds (Seat A12)", "10-min TTL Redis lock + SQL ACID commit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single physical brass key on a hook</b> behind the ticket counter: only the first cashier whose hand grabs that key can sell Seat A12 — every other cashier immediately sees an empty hook!",
              ) +
              rpCard(
                "what",
                "How two-phase seat locking guarantees zero double booking",
                "Booking happens in two clean phases through our <b>API (Application Programming Interface)</b>:<br/>• <b>Phase 1 — Temporary Hold:</b> When a fan clicks Seat A12, we acquire an atomic key in <b>Redis</b> with a 10-minute <b>TTL (Time To Live)</b> (<code>SET seat:ev42:A12 user7 NX EX 600</code>). Only one request can win.<br/>• <b>Phase 2 — Permanent Commit:</b> After payment succeeds, we update the seat row inside an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> transaction from <code>AVAILABLE</code> to <code>BOOKED</code>.",
              ) +
              rpCard(
                "good",
                "Why we never hold a DB lock during checkout",
                "Holding a database row lock for 10 minutes while a user hunts for their credit card would freeze the <b>DB (Database)</b> connection pool. A fast <b>RAM (Random Access Memory)</b> hold + short <b>ms (milliseconds)</b> <b>SQL (Structured Query Language)</b> commit gives both speed and ironclad correctness.",
              ),
          },
          {
            label: "2 · Confirm & Queue (High Burst)",
            html: true,
            text:
              rpPill("Burst survival · 100K fans at 10:00 AM", "warn") +
              rpFlow("100K fans hit drop at once", "Virtual Waiting Room meters 2K/s safely", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>velvet rope outside a popular club</b>: instead of letting 10,000 people smash through the front door at once and crush the lobby, the bouncer hands out numbered passes and waves in 50 people every minute!",
              ) +
              rpCard(
                "what",
                "Why flash sales break normal web servers",
                "Normal ticket traffic might be a calm 500 <b>QPS (Queries Per Second)</b>. Then a stadium concert opens at 10:00 AM and <b>100,000 fans</b> mash refresh simultaneously — a 200× spike! A <b>FIFO (First In, First Out)</b> <b>Virtual Waiting Room</b> parks excess fans on a lightweight static queue page and admits steady batches with signed tokens.",
              ) +
              rpCard(
                "why",
                "Why interviewers treat these two pillars as the entire problem",
                "If you nail <b>strict seat consistency</b> (never oversell) and <b>graceful flash-burst admission</b> (never crash on drop day), every remaining component in the architecture falls neatly into place.",
              ),
          },
        ],
      },
      text: ["Click both pillars to see why ticket booking combines strict seat locking with flash-sale traffic shaping."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size browse traffic, flash spikes, seat-map storage, and 10-minute hold RAM",
      scene: {
        kind: "tkt-sizing",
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
              rpFlow("Browse + 10-Min Hold + Pay + Confirm", "Zero double-books · < 200 ms p99 hold", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>stadium size and ticket rules</b> before pouring concrete — five minutes of scoping keeps your interview focused on seats, locks, and flash traffic instead of movie reviews!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> browse events and live seat maps, hold up to 4 seats for 10 minutes with a <b>TTL (Time To Live)</b>, complete payment, confirm booking with an <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> write, and deliver digital tickets.<br/><b>Out of scope for initial pass:</b> secondary ticket resale, dynamic surge pricing, and social recommendations.<br/><b>Non-functional SLA (Service Level Agreement):</b> <b>zero double bookings</b> (strong consistency on writes), seat-map reads under <b>100 ms (milliseconds)</b> <b>p99 (99th percentile)</b>, hold response under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b>, and <b>HA (High Availability)</b> during flash drops.",
              ) +
              rpCard(
                "why",
                "Why strong consistency wins over pure availability here",
                "Showing a slightly stale seat map for 1 second is fine — selling Seat A12 twice is a disaster. State that trade-off clearly up front!",
              ),
          },
          {
            label: "2 · Browse vs Book QPS",
            html: true,
            text:
              rpPill("Steady traffic · 100:1 browse-to-book", "info") +
              rpFlow("500M daily page views → ~6K browse QPS", "5M daily bookings → ~60 steady book QPS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>window-shopping mall</b>: for every 100 people peeking at showtimes and seat charts, only 1 person actually walks up to the cash register to buy!",
              ) +
              rpCard(
                "what",
                "Steady-state QPS (Queries Per Second) math",
                "One day has <code>86,400 seconds</code>:<br/>• <b>Browse &amp; seat-map reads:</b> 500M views/day ÷ 86,400 s ≈ <b>~6,000 QPS (Queries Per Second)</b> average (read-heavy, very cacheable).<br/>• <b>Steady bookings:</b> 5M tickets/day ÷ 86,400 s ≈ <b>~60 QPS (Queries Per Second)</b> average.<br/>• <b>Takeaway:</b> steady-state writes are tiny — a single <b>SQL (Structured Query Language)</b> primary could handle 60 writes/s easily. The real danger is the next card: flash drops!",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Split read traffic (cached seat maps via <b>CDN (Content Delivery Network)</b> + Redis) from write traffic (strict locking + <b>SQL (Structured Query Language)</b> primary).",
              ),
          },
          {
            label: "3 · Flash Sale Spike",
            html: true,
            text:
              rpPill("Peak burst · 100K fans for 50K seats", "bad") +
              rpFlow("100K fans arrive in 10 seconds", "10K–50K QPS burst on ONE event ID!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Black Friday at one single store door</b>: the whole city's traffic does not spread across 1,000 events — it slams one single stadium event row all at once!",
              ) +
              rpCard(
                "what",
                "Why hot-event spikes break unqueued databases",
                "Suppose a superstar announces a <b>50,000-seat stadium show</b> and <b>100,000 fans</b> click at 10:00:00 AM:<br/>• Uncontrolled peak: <b>50,000+ QPS (Queries Per Second)</b> hitting one event's seat rows and one <b>DB (Database)</b> shard.<br/>• With a <b>Virtual Waiting Room</b> admitting <b>2,000 fans/second</b>, the booking service and <b>DB (Database)</b> stay under a calm, predictable 2,000 <b>QPS (Queries Per Second)</b> and sell out cleanly in ~30–60 seconds!",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "Even with sharding, <b>one hot event lives on one shard</b> — so a Virtual Waiting Room + fast Redis holds are mandatory to protect the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>.",
              ),
          },
          {
            label: "4 · Seat Map Storage",
            html: true,
            text:
              rpPill("Storage sizing · Very compact!", "ok") +
              rpFlow("100K events × 5K avg seats × 100 bytes", "≈ 50 GB active · ~150 GB w/ 3× replicas", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Storing a <b>neat spreadsheet of seat numbers and status flags</b> instead of giant video files — millions of seat rows fit comfortably on modern solid-state drives!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope DB (Database) storage math",
                "• <b>Active seat rows:</b> 100,000 upcoming events × 5,000 average seats = <b>500 million seat rows</b>.<br/>• <b>Row size:</b> <code>event_id, seat_id, status, price, booking_id, version</code> ≈ <b>100 bytes</b>.<br/>• <b>Raw active table:</b> 500M × 100 bytes = <b>50 GB (gigabytes)</b>.<br/>• <b>With indexes + 3× replication + 5-year history:</b> roughly <b>500 GB (gigabytes) to 1.5 TB (terabytes)</b> total — easily manageable in sharded PostgreSQL or MySQL!",
              ) +
              rpCard(
                "good",
                "Key insight",
                "Ticket booking is <b>NOT</b> a petabyte storage problem — it is a <b>high-contention concurrency</b> problem on hot rows.",
              ),
          },
          {
            label: "5 · Active Hold RAM",
            html: true,
            text:
              rpPill("Redis memory sizing · Tiny footprint", "ok") +
              rpFlow("500K concurrent holds × 200 bytes", "≈ 100 MB–1 GB in Redis RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping only the <b>sticky notes for chairs currently being held right now</b> on a small whiteboard — once someone pays or times out, the sticky note disappears!",
              ) +
              rpCard(
                "what",
                "Sizing Redis RAM (Random Access Memory) for seat locks",
                "• <b>Peak concurrent holds:</b> even across 10 simultaneous mega-concerts, assume <b>500,000 seats</b> are held inside a 10-minute window.<br/>• <b>Key + value size:</b> <code>seat:ev42:A12 → user7 + metadata</code> ≈ <b>200 bytes</b> (including Redis overhead).<br/>• <b>Total hold memory:</b> 500K × 200 bytes ≈ <b>100 MB (megabytes)</b>! Even adding cached <b>JSON (JavaScript Object Notation)</b> seat maps for 10,000 hot events (~100 <b>KB (kilobytes)</b> each ≈ <b>1 GB (gigabytes)</b>), the entire hot working set fits inside a modest <b>16–32 GB (gigabytes)</b> <b>RAM (Random Access Memory)</b> Redis cluster.",
              ) +
              rpCard(
                "good",
                "Massive payoff",
                "Because the active hold set fits completely in <b>RAM (Random Access Memory)</b>, lock checks and seat-map reads finish in <b>1–3 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "6 · 10-Min Hold Math",
            html: true,
            text:
              rpPill("UX (User Experience) vs inventory · Why 10 minutes?", "warn") +
              rpFlow("Too short (1m): fans fail checkout", "Too long (30m): seats hoard · 10m sweet spot", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant holding your reserved table for 10 minutes</b>: long enough to park your car and walk in, short enough that no-shows do not leave the dining room empty all night!",
              ) +
              rpCard(
                "what",
                "Why 10 minutes (600 s) with a 30-second grace buffer works",
                "• <b>Fan-facing timer:</b> <b>10 minutes (600 s)</b> gives enough time to verify seats, enter payment details, and pass bank 2-step verification.<br/>• <b>Backend Redis TTL (Time To Live):</b> set slightly longer (e.g., <b>10 min 30 s</b>) so a payment clicked at <code>00:02</code> does not race with an expiring lock mid-flight.<br/>• <b>Abandonment recovery:</b> ~15–25% of holds are abandoned; automatic <b>TTL (Time To Live)</b> expiry returns those seats to the live map with zero manual cleanup.",
              ) +
              rpCard(
                "why",
                "Bonus detail interviewers love",
                "Adding a <b>30-second backend grace window</b> beyond the <b>UI (User Interface)</b> countdown prevents the classic edge case where a fan pays at second 599 and loses their seat while the payment gateway responds!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From interview sizing to concurrency-safe ticket booking",
        subtitle: "How steady QPS, flash-sale spikes, compact storage, and 10-minute hold RAM shape the design",
        chain: [
          "6K Browse vs 60 Book QPS",
          "100K Flash Drop Spike",
          "50 GB Active Seat DB",
          "1–2 GB Redis Hold RAM",
          "10-Min TTL + 30s Grace",
        ],
        items: [
          {
            badge: "QPS",
            label: "100:1 browse-to-book ratio + 200× flash drops",
            detail: "Cache seat maps for 6K browse QPS and meter 100K concert surges through a Virtual Waiting Room.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "50 GB (gigabytes) active seats (~500M rows)",
            detail: "Storage is compact — the true bottleneck is hot-row lock contention on one stadium event.",
            tone: "info",
          },
          {
            badge: "Hold RAM",
            label: "500K live holds fit in ~100 MB Redis RAM",
            detail: "Keeping temporary seat locks in RAM (Random Access Memory) cuts lock latency to ~2 ms (milliseconds).",
            tone: "ok",
          },
          {
            badge: "TTL",
            label: "10-minute fan timer + 30-second grace buffer",
            detail: "Prevents checkout races at 00:01 while automatically reclaiming abandoned seats.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size browse traffic, flash spikes, seat storage, Redis hold RAM, and the 10-minute hold timer."],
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
      show: ["users", "queue", "lb", "api", "hold", "booking", "pay", "db", "notify"],
      flows: [
        { from: "users", to: "queue", kind: "request", count: 3, speed: 0.52, label: "100K fans" },
        { from: "queue", to: "lb", kind: "request", count: 2, speed: 0.55, label: "token" },
        { from: "lb", to: "api", kind: "request", count: 2, speed: 0.55 },
        { from: "api", to: "hold", kind: "lookup", count: 2, speed: 0.6, label: "10m lock" },
        { from: "api", to: "booking", kind: "request", count: 2, speed: 0.5, label: "checkout" },
        { from: "booking", to: "pay", kind: "lookup", count: 1, speed: 0.45, label: "charge" },
        { from: "booking", to: "db", kind: "request", count: 2, speed: 0.48, label: "ACID" },
        { from: "booking", to: "notify", kind: "health", count: 1, speed: 0.35, label: "QR pass" },
      ],
      captions: {
        hold: "10-min TTL · ~2 ms",
        db: "ACID source of truth",
      },
      explains: "db",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Ticket Booking Architecture — End to End",
          html: true,
          view: {
            explains: "db",
            show: ["users", "queue", "lb", "api", "hold", "booking", "pay", "db", "notify"],
            flows: [
              { from: "users", to: "queue", kind: "request", count: 3, speed: 0.52, label: "100K fans" },
              { from: "queue", to: "lb", kind: "request", count: 2, speed: 0.55, label: "token" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.55 },
              { from: "api", to: "hold", kind: "lookup", count: 2, speed: 0.6, label: "10m lock" },
              { from: "api", to: "booking", kind: "request", count: 2, speed: 0.5, label: "checkout" },
              { from: "booking", to: "pay", kind: "lookup", count: 1, speed: 0.45, label: "charge" },
              { from: "booking", to: "db", kind: "request", count: 2, speed: 0.48, label: "ACID" },
              { from: "booking", to: "notify", kind: "health", count: 1, speed: 0.35, label: "QR pass" },
            ],
            captions: {
              hold: "10-min TTL · ~2 ms",
              db: "ACID source of truth",
            },
          },
          text:
            rpPill("Live Blueprint · Zero Double-Book", "info") +
            rpFlow("Fans → Queue → LB → API", "Redis Lock → Booking → Pay → SQL DB → Notify", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A well-run concert box office: a <b>velvet-rope line</b> (Waiting Room) paces the crowd, <b>ticket windows</b> (Load Balancer + API) check who enters, a <b>10-minute sticky-note board</b> (Redis Seat Lock) reserves chairs while you pay, a <b>cash register</b> (Payment Gateway) charges your card once, a <b>locked ledger</b> (Seat DB) seals ownership forever, and a <b>printer</b> (Notify) hands you your pass!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it brings.",
            ),
        },
        {
          id: "queue",
          label: "2 · Queue",
          title: "Virtual Waiting Room & Load Balancer — Taming 100K Flash Drops",
          html: true,
          view: {
            explains: "queue",
            show: ["users", "queue", "lb", "api"],
            flows: [
              { from: "users", to: "queue", kind: "request", count: 3, speed: 0.5, label: "100K surge" },
              { from: "queue", to: "lb", kind: "request", count: 2, speed: 0.55, label: "2K/s admitted" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.55, label: "signed token" },
            ],
            captions: {
              queue: "FIFO · 2K fans/sec",
              lb: "TLS + bot limits",
            },
          },
          text:
            rpPill("Traffic Shaper · Flash-Sale Shield", "warn") +
            rpFlow("100K fans hit drop", "FIFO Waiting Room → 2K/s signed tokens → LB", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>deli ticket dispenser</b> outside a crowded sandwich shop: everyone gets a fair numbered slip in order, and only 10 customers step up to the counter at a time so the kitchen never collapses!",
            ) +
            rpCard(
              "what",
              "Why we added the Virtual Waiting Room & Load Balancer",
              "• <b>Waiting Room</b> absorbs 100K fans on cheap edge servers, assigns <b>FIFO (First In, First Out)</b> queue positions, and issues short-lived signed admission tokens at a safe rate (e.g., 2,000 fans/s).<br/>• <b>Load Balancer</b> terminates <b>TLS (Transport Layer Security)</b>, verifies tokens, blocks bot scalpers, and spreads load across stateless servers.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without a Waiting Room, all 100K fans hammer the <b>DB (Database)</b> at 10:00:00 AM, exhausting connections and causing <b>HTTP (Hypertext Transfer Protocol)</b> 503 outages. Drawback: adds waiting-room latency for users and requires strict token verification so bots cannot skip the line.",
            ),
        },
        {
          id: "api",
          label: "3 · API",
          title: "API Gateway — Fast Seat-Map Browsing & Request Routing",
          html: true,
          view: {
            explains: "api",
            show: ["lb", "api", "hold", "booking"],
            flows: [
              { from: "lb", to: "api", kind: "request", count: 3, speed: 0.55, label: "GET / POST" },
              { from: "api", to: "hold", kind: "lookup", count: 2, speed: 0.6, label: "read map / lock" },
              { from: "api", to: "booking", kind: "request", count: 1, speed: 0.48, label: "confirm" },
            ],
            captions: {
              api: "stateless · auth + route",
            },
          },
          text:
            rpPill("Entry Compute · Read vs Write Split", "info") +
            rpFlow("GET /events/42/seats · POST /holds", "Cached reads vs strict booking writes", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>theater lobby host</b> who points window-shoppers to the quick wall chart on the left, while escorting ready buyers straight to the checkout desk on the right!",
            ) +
            rpCard(
              "what",
              "Why we added the API (Application Programming Interface) Gateway",
              "The stateless <b>API (Application Programming Interface)</b> Gateway authenticates users, enforces per-account ticket caps (e.g., max 4 seats per fan), serves fast <b>JSON (JavaScript Object Notation)</b> seat maps from cache (~6,000 <b>QPS (Queries Per Second)</b>), and routes hold/checkout calls to the Booking Service.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Cached seat maps can be <b>1–2 seconds stale</b> during a crazy rush — so a fan may tap a green seat that was just grabbed 300 <b>ms (milliseconds)</b> ago. The Redis Seat Lock immediately rejects the stale click cleanly with a friendly “seat taken, pick another” prompt.",
            ),
        },
        {
          id: "hold",
          label: "4 · Seat Lock",
          title: "Redis Seat Lock — 10-Minute TTL Holds in RAM",
          html: true,
          view: {
            explains: "hold",
            show: ["api", "hold", "booking"],
            flows: [
              { from: "api", to: "hold", kind: "lookup", count: 3, speed: 0.62, label: "SET NX EX 600" },
              { from: "booking", to: "hold", kind: "health", count: 1, speed: 0.42, label: "verify owner" },
            ],
            captions: {
              hold: "atomic NX · auto-expire",
            },
          },
          text:
            rpPill("Temporary Hold · Fast Atomic Lock", "ok") +
            rpFlow("SET seat:42:A12 user7 NX EX 600", "1 winner (~2 ms) · Auto-expires if unpaid", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Putting a <b>10-minute reservation cone</b> on a parking spot: only the first car gets the cone, everyone else sees it immediately, and if the driver never pays, the cone vanishes automatically!",
            ) +
            rpCard(
              "what",
              "Why we added Redis Seat Lock",
              "Running <code>SET key value NX EX 600</code> in <b>Redis</b> <b>RAM (Random Access Memory)</b> is single-threaded and atomic: out of 500 fans clicking Seat A12 at once, <b>exactly 1 wins</b> in ~2 <b>ms (milliseconds)</b> and 499 fail fast without ever touching the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>. Built-in <b>TTL (Time To Live)</b> cleans up abandoned carts automatically.",
            ) +
            rpCard(
              "bad",
              "Drawback / What goes wrong",
              "Redis is an in-memory speed layer, <b>not</b> our final legal ledger: if a Redis primary fails over mid-hold, a lock could be lost. That is why the <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> always performs the final <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> check before marking a seat booked!",
            ),
        },
        {
          id: "booking",
          label: "5 · Booking",
          title: "Booking Service — Orchestrating Hold, Payment & Final Commit",
          html: true,
          view: {
            explains: "booking",
            show: ["api", "hold", "booking", "pay", "db", "notify"],
            flows: [
              { from: "api", to: "booking", kind: "request", count: 2, speed: 0.52, label: "confirm" },
              { from: "booking", to: "hold", kind: "health", count: 1, speed: 0.42, label: "check hold" },
              { from: "booking", to: "pay", kind: "lookup", count: 2, speed: 0.48, label: "charge" },
              { from: "booking", to: "db", kind: "request", count: 2, speed: 0.5, label: "commit" },
              { from: "booking", to: "notify", kind: "health", count: 1, speed: 0.36, label: "emit event" },
            ],
            captions: {
              booking: "state machine · no SPOF",
            },
          },
          text:
            rpPill("Core Orchestrator · State Machine", "info") +
            rpFlow("PENDING → PAID → CONFIRMED", "Coordinates Lock + Pay + SQL DB + Notify", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>checkout manager</b> following a strict printed checklist: (1) confirm you still own the seat hold, (2) charge the card once, (3) stamp the ledger as sold, and (4) hand the ticket to the delivery desk!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Booking Service",
              "Separating stateless Booking Service workers from the <b>API (Application Programming Interface)</b> Gateway isolates slow payment round-trips (~500 <b>ms (milliseconds)</b>) from fast seat-map reads, tracks every order's state machine cleanly, and avoids any <b>SPOF (Single Point of Failure)</b> by running across multiple availability zones for <b>HA (High Availability)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Distributed steps (Redis + external Payment Gateway + <b>SQL (Structured Query Language)</b> <b>DB (Database)</b>) can fail halfway through — so the Booking Service must use <b>idempotency keys</b> and a background reconciliation job to refund or retry stuck orders.",
            ),
        },
        {
          id: "pay",
          label: "6 · Payment",
          title: "Payment Gateway — Idempotent Charges Without Double Billing",
          html: true,
          view: {
            explains: "pay",
            show: ["booking", "pay"],
            flows: [
              { from: "booking", to: "pay", kind: "lookup", count: 2, speed: 0.46, label: "idempotencyKey" },
              { from: "pay", to: "booking", kind: "response", count: 2, speed: 0.46, label: "200 OK / fail" },
            ],
            captions: {
              pay: "Stripe / Adyen · retry-safe",
            },
          },
          text:
            rpPill("External Money Flow · Retry-Safe", "ok") +
            rpFlow("POST /charge (key: booking_981)", "Charged ONCE even if fan double-clicks", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Writing a <b>unique invoice number on a check</b>: if the bank accidentally receives two photocopies of Invoice #981, it immediately recognizes the number and only deducts the money once!",
            ) +
            rpCard(
              "what",
              "Why we send an idempotency key to the Payment Gateway",
              "External gateways (Stripe, Adyen, Razorpay) take <b>300–1,500 ms (milliseconds)</b> and networks drop responses all the time. Attaching a unique <code>idempotency_key = booking_id</code> guarantees that retries or impatient double-clicks <b>never charge the fan's card twice</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / What goes wrong",
              "If a payment succeeds at the bank right after the fan's 10-minute hold expired (timeout race), we cannot give away an already-reclaimed seat — so our Booking Service immediately triggers an <b>automatic full refund</b> and alerts the fan.",
            ),
        },
        {
          id: "db",
          label: "7 · Seat DB",
          title: "Seat DB (SQL) — ACID Source of Truth & Zero Overselling",
          html: true,
          view: {
            explains: "db",
            show: ["booking", "db", "notify"],
            flows: [
              { from: "booking", to: "db", kind: "request", count: 2, speed: 0.48, label: "UPDATE WHERE free" },
              { from: "booking", to: "notify", kind: "health", count: 1, speed: 0.38, label: "outbox → QR" },
            ],
            captions: {
              db: "ACID + UNIQUE(event, seat)",
              notify: "async QR + email/SMS",
            },
          },
          text:
            rpPill("Permanent Ledger · Strong Consistency", "ok") +
            rpFlow("BEGIN → UPDATE seats WHERE status='FREE'", "1 row updated = SOLD · 0 rows = REJECT", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>notarized property deed book at city hall</b>: sticky notes and verbal promises are helpful, but only the stamped entry in the locked deed book legally transfers ownership of Seat A12!",
            ) +
            rpCard(
              "what",
              "Why we chose an ACID SQL (Structured Query Language) DB (Database)",
              "Even if Redis restarts or two requests somehow slip past the lock, our <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> enforces <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> transactions, row-level locks (<code>SELECT ... FOR UPDATE</code>), and a <code>UNIQUE(event_id, seat_id)</code> booking constraint. In the same transaction, we write an outbox event so <b>Ticket &amp; Notify</b> sends the <b>QR (Quick Response)</b> code via email/<b>SMS (Short Message Service)</b> asynchronously.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Relational row locks serialize writes to the same seat and do not scale writes infinitely on a single machine — which is why we keep transactions tiny (~5 <b>ms (milliseconds)</b>), offload temporary holds to Redis, and shard the <b>DB (Database)</b> by <code>event_id</code>.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end request path through the 9-box ticket booking system",
        subtitle: "How every component protects seat uniqueness and survives 100K-fan drops",
        chain: [
          "Users (100K Surge)",
          "Waiting Room + LB",
          "API + Redis 10m Lock",
          "Booking + Idempotent Pay",
          "ACID Seat DB → Notify",
        ],
        items: [
          {
            badge: "Entry",
            label: "Waiting Room + Load Balancer",
            detail: "Paces 100K flash-sale fans into a safe 2K/s stream with signed tokens and bot rate limits.",
            tone: "warn",
          },
          {
            badge: "Hold",
            label: "API Gateway + Redis Seat Lock",
            detail: "Serves cached JSON seat maps (~6K QPS) and claims 10-minute TTL holds atomically in ~2 ms.",
            tone: "ok",
          },
          {
            badge: "Pay",
            label: "Booking Service + Payment Gateway",
            detail: "Charges the card exactly once using an idempotency key so retries never double-bill.",
            tone: "info",
          },
          {
            badge: "Commit",
            label: "ACID SQL Seat DB + Async Notify",
            detail: "Seals Seat A12 permanently inside an ACID transaction, then dispatches QR tickets asynchronously.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Trace one seat from 100K-fan drop to confirmed QR ticket — step by step",
      scene: {
        kind: "tkt-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Virtual Waiting Room",
            html: true,
            text:
              rpPill("Stage 1 · Surge absorption", "warn") +
              rpFlow("100,000 fans arrive at 10:00 AM", "Queued at edge · 2,000/s admitted w/ token", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport boarding group screen</b>: instead of 500 passengers sprinting down the jet bridge together, everyone waits calmly in Group 1, 2, and 3 until their boarding pass scans green!",
              ) +
              rpCard(
                "what",
                "What happens at the edge before fans touch our servers",
                "When a hot concert drops, our <b>CDN (Content Delivery Network)</b> + <b>Virtual Waiting Room</b> assigns every fan a <b>FIFO (First In, First Out)</b> queue number in Redis sorted sets. Every second, the gatekeeper pops 2,000 fans and mints a cryptographically signed admission token valid for 15 minutes.",
              ) +
              rpCard(
                "good",
                "Why this saves the entire platform",
                "The backend never sees a 100K-request thundering herd — latency stays flat under <b>200 ms (milliseconds)</b> <b>p99 (99th percentile)</b> even during the biggest stadium tour of the year.",
              ),
          },
          {
            label: "2 · Browse Seat Map",
            html: true,
            text:
              rpPill("Stage 2 · Fast cached reads", "info") +
              rpFlow("GET /events/42/seats", "Redis JSON snapshot → 6K QPS in < 20 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Looking at a <b>digital departure board refreshed every second</b>: thousands of travelers can read it at the same time without interrupting the gate agent's computer!",
              ) +
              rpCard(
                "what",
                "Serving live seat maps without crushing the SQL DB",
                "Admitted fans call <code>GET /events/42/seats</code>. Instead of running a heavy <code>SELECT * FROM seats</code> on PostgreSQL 6,000 times a second, our <b>API (Application Programming Interface)</b> returns a compact cached <b>JSON (JavaScript Object Notation)</b> (or bitset) map from <b>Redis</b> combining permanent booked seats + active 10-minute holds.",
              ) +
              rpCard(
                "why",
                "Stale-read safety",
                "Even if a seat flips from green to yellow 500 <b>ms (milliseconds)</b> after the fan loaded the map, the next stage (atomic Redis lock) guarantees only one winner.",
              ),
          },
          {
            label: "3 · Lock Seat (10-Min TTL)",
            html: true,
            text:
              rpPill("Stage 3 · Atomic seat claim", "ok") +
              rpFlow("POST /holds { seat: A12 }", "SET seat:42:A12 user7 NX EX 630 → 201 Held", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling dibs with a digital stopwatch</b>: the first person's name snaps onto the lock instantly, and anyone arriving 1 millisecond later is politely told to pick the seat next door!",
              ) +
              rpCard(
                "what",
                "How atomic holds work for single or multi-seat carts",
                "The fan clicks <b>Seat A12</b> (or 2 adjacent seats A12 + A13). Our Booking Service runs a tiny atomic <b>Redis Lua script</b> that checks <i>all</i> requested seats are free and locks them together with a <b>TTL (Time To Live)</b> of 630 seconds (10-minute user timer + 30-second grace buffer). If even one seat is taken, it locks <b>none</b> and returns <code>HTTP 409 Conflict</code>.",
              ) +
              rpCard(
                "good",
                "Zero partial-cart messes",
                "Atomic multi-seat Lua locking guarantees you never get stuck holding only 1 seat when you tried to buy 2 tickets together for a date!",
              ),
          },
          {
            label: "4 · Idempotent Payment",
            html: true,
            text:
              rpPill("Stage 4 · Exactly-once charge", "info") +
              rpFlow("POST /checkout (booking_981)", "Payment Gateway charges ONCE (retry-safe)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tapping a subway card that <b>ignores an accidental double-tap within 5 seconds</b> so you never pay two fares for walking through one turnstile!",
              ) +
              rpCard(
                "what",
                "Handling slow banks and flaky mobile networks",
                "Before calling Stripe or Adyen, our Booking Service creates a <code>PENDING_PAYMENT</code> order row with a unique <code>booking_id</code> and verifies the user still owns the Redis hold. It passes <code>idempotency_key = booking_981</code> to the Payment Gateway. If the network hiccups and the fan clicks <b>Pay</b> again, the gateway returns the exact same receipt without charging twice.",
              ) +
              rpCard(
                "why",
                "Why we never put payment inside a DB transaction",
                "External card networks take 500–1,500 <b>ms (milliseconds)</b>; keeping a <b>SQL (Structured Query Language)</b> transaction open during an external <b>HTTP (Hypertext Transfer Protocol)</b> call would starve database connections under load.",
              ),
          },
          {
            label: "5 · ACID DB Commit",
            html: true,
            text:
              rpPill("Stage 5 · Permanent ownership", "ok") +
              rpFlow("Payment 200 OK → SQL Transaction", "Seat A12 = BOOKED + Order = CONFIRMED", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Stamping BOTH copies of a receipt in one single motion</b>: either the seat is marked sold AND the order is confirmed together, or neither changes!",
              ) +
              rpCard(
                "what",
                "The 5-millisecond ACID (Atomicity, Consistency, Isolation, Durability) commit",
                "Once payment succeeds, our Booking Service opens a tiny <b>SQL (Structured Query Language)</b> transaction:<br/>1. <code>UPDATE seats SET status='BOOKED', booking_id=981 WHERE event_id=42 AND seat_id='A12' AND status='AVAILABLE'</code>.<br/>2. <code>UPDATE bookings SET status='CONFIRMED' WHERE id=981</code>.<br/>3. Insert a ticket-delivery event into the <code>outbox</code> table.<br/>If <code>rows_affected === 0</code> (e.g., hold expired during a freak timeout), we roll back and auto-refund!",
              ) +
              rpCard(
                "good",
                "Ironclad guarantee",
                "Because the <b>DB (Database)</b> enforces the final conditional update and unique seat constraint, <b>double booking is mathematically impossible</b>.",
              ),
          },
          {
            label: "6 · Auto-Release & Notify",
            html: true,
            text:
              rpPill("Stage 6 · Cleanup & ticket delivery", "ok") +
              rpFlow("Confirmed → Async QR pass", "Unpaid after 10m → TTL auto-releases seat", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having two quiet helpers behind the curtain: one <b>mails out your golden ticket</b> as soon as you pay, while the other <b>returns abandoned seats to the box office</b> the second a timer expires!",
              ) +
              rpCard(
                "what",
                "Two clean background paths after checkout",
                "• <b>Happy path (Paid):</b> An async worker reads the outbox event, generates a signed <b>QR (Quick Response)</b> ticket, emails/<b>SMS (Short Message Service)</b>es it to the fan, and invalidates the seat-map cache.<br/>• <b>Abandoned path (Unpaid):</b> If the fan closes their browser, the Redis <b>TTL (Time To Live)</b> expires automatically at minute 10 and a lightweight sweeper marks any stale <code>PENDING_PAYMENT</code> orders as <code>EXPIRED</code> so the seat immediately turns green again.",
              ) +
              rpCard(
                "good",
                "Fast checkout UX",
                "Because email, <b>SMS (Short Message Service)</b>, and PDF generation run asynchronously off the outbox queue, the fan sees “Booking Confirmed!” in milliseconds even if an email provider is slow.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full 6-stage lifecycle of a single ticket booking",
        subtitle: "From flash-sale entry through 10-minute Redis hold, idempotent payment, ACID commit, and async delivery",
        chain: [
          "1. Waiting Room",
          "2. Cached Seat Map",
          "3. Atomic 10m Lock",
          "4. Idempotent Pay",
          "5. ACID SQL Commit",
          "6. QR Notify / Release",
        ],
        items: [
          {
            badge: "Queue",
            label: "FIFO Virtual Waiting Room",
            detail: "Meters 100K flash-sale fans into 2K/s signed admission batches before hitting the API.",
            tone: "warn",
          },
          {
            badge: "Lock",
            label: "Atomic Redis Lua Hold (10m + 30s grace)",
            detail: "All-or-nothing multi-seat lock in RAM (~2 ms) with automatic TTL expiry on abandonment.",
            tone: "ok",
          },
          {
            badge: "Pay",
            label: "External Idempotent Charge",
            detail: "Runs outside any DB transaction using booking_id as idempotency key so retries never double-charge.",
            tone: "info",
          },
          {
            badge: "Commit",
            label: "Conditional SQL Update + Outbox",
            detail: "Atomically seals seat + order + outbox event; auto-refunds if a late timeout lost the seat.",
            tone: "ok",
          },
        ],
      },
      text: ["Walk through 1→6 to trace how a fan moves from the 100K Waiting Room to a permanently confirmed QR ticket."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four key engineering decisions that separate junior and senior designs",
      scene: {
        kind: "tkt-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · Pessimistic vs Optimistic",
            html: true,
            text:
              rpPill("Decision 1 · Concurrency control", "info") +
              rpFlow("Pessimistic: lock row up front", "Optimistic: check version=v on UPDATE", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Locking a fitting room door</b> before trying on clothes (pessimistic) versus <b>checking a sign-up sheet when you finish</b> and retrying if someone wrote over your slot (optimistic)!",
              ) +
              rpCard(
                "what",
                "When each locking style wins in ticket booking",
                "• <b>Optimistic Locking</b> (<code>UPDATE seats SET status='BOOKED', version=version+1 WHERE id='A12' AND version=3</code>): zero lock wait when contention is low (e.g., weekday movie matinees), but causes heavy retry storms if 500 fans hammer one seat at once.<br/>• <b>Pessimistic Locking</b> (<code>SELECT ... FOR UPDATE</code> or Redis <code>SET NX</code>): blocks/rejects duplicates immediately with zero wasted work — ideal for hot stadium concert drops!",
              ) +
              rpCard(
                "good",
                "Best-of-both hybrid",
                "Use <b>pessimistic Redis <code>SET NX</code></b> for the 10-minute checkout hold, then a <b>fast conditional/optimistic SQL commit</b> at payment time.",
              ),
          },
          {
            label: "2/4 · Redis Lock vs DB Lock",
            html: true,
            text:
              rpPill("Decision 2 · Where holds live", "ok") +
              rpFlow("DB-only hold: simple, heavier writes", "Redis + SQL hybrid: ~2 ms lock + ACID truth", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>quick receptionist desk at the front door</b> (Redis) to turn away duplicate visitors in 2 seconds, while the <b>bank vault</b> (SQL DB) only opens for people who already passed the desk!",
              ) +
              rpCard(
                "what",
                "Comparing pure DB holds vs Redis + SQL hybrid",
                "• <b>DB-only holds</b> (<code>status='HELD', hold_until=NOW()+10m</code>): simpler stack (one data store, zero sync risk), works great for small/medium cinemas, but forces the <b>SQL (Structured Query Language)</b> primary to absorb every failed click during a 50K-fan concert drop and needs a cron sweeper.<br/>• <b>Redis Hold + SQL Commit:</b> rejects 99% of losing clicks in <b>RAM (Random Access Memory)</b> in ~2 <b>ms (milliseconds)</b> and expires abandoned holds automatically via <b>TTL (Time To Live)</b>.",
              ) +
              rpCard(
                "why",
                "Senior nuance to mention",
                "Even with Redis holds, <b>always treat the SQL DB as the final authority</b> — Redis protects throughput, while <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> guarantees correctness.",
              ),
          },
          {
            label: "3/4 · Waiting Room vs Shed",
            html: true,
            text:
              rpPill("Decision 3 · Handling 200× bursts", "warn") +
              rpFlow("Load Shedding: instant HTTP 503 error", "Waiting Room: fair FIFO queue + calm UX", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bouncer handing you a numbered ticket with a 3-minute estimate</b> (Waiting Room) instead of <b>slamming the door in your face</b> and yelling “try again later!” (Load Shedding)!",
              ) +
              rpCard(
                "what",
                "Why ticket platforms prefer a Virtual Waiting Room",
                "• <b>Plain Load Shedding (<code>HTTP 503</code>):</b> protects servers, but furious fans immediately mash F5 refresh — multiplying traffic even more and letting fast bots beat real humans.<br/>• <b>Virtual Waiting Room:</b> holds fans calmly on a static edge page with a live progress bar, enforces <b>FIFO (First In, First Out)</b> fairness, and lets us run bot checks before granting a booking token.",
              ) +
              rpCard(
                "bad",
                "When to still keep Load Shedding underneath",
                "Keep hard rate limits on the Load Balancer as a <b>safety circuit breaker</b> in case an attacker bypasses the Waiting Room and hits the <b>API (Application Programming Interface)</b> directly.",
              ),
          },
          {
            label: "4/4 · Sharding by Event ID",
            html: true,
            text:
              rpPill("Decision 4 · Scaling the Seat DB", "info") +
              rpFlow("Shard key = event_id", "All seats for 1 event live on 1 shard!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>every ticket folder for Friday's stadium concert inside the same filing cabinet</b> so buying 4 seats together never requires locking three different cabinets across the building!",
              ) +
              rpCard(
                "what",
                "Why event_id is the ideal shard key",
                "If you shard by <code>seat_id</code>, buying 4 adjacent seats (A12–A15) requires a slow distributed transaction across 4 shards. Sharding by <code>event_id</code> keeps <b>every seat for an event on one shard</b> — so multi-seat <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> commits stay local and fast (~5 <b>ms (milliseconds)</b>)!",
              ) +
              rpCard(
                "bad",
                "Watch out for the celebrity hot-shard problem",
                "Because one mega-concert lives on one shard, that single shard can get hot. Fix: place mega-events on a <b>dedicated isolated shard</b> (or sub-shard by <code>event_id + section_id</code> for 80K-seat stadiums) while the Waiting Room caps its write <b>QPS (Queries Per Second)</b>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four architecture trade-offs that make ticket booking production-ready",
        subtitle: "How locking strategy, hold storage, burst admission, and event-ID sharding fit together",
        chain: [
          "Pessimistic Hold + ACID Commit",
          "Redis Speed + SQL Truth",
          "FIFO Waiting Room + LB Limits",
          "Shard by event_id",
        ],
        items: [
          {
            badge: "Locking",
            label: "Hybrid Pessimistic Hold + Conditional SQL Commit",
            detail: "Rejects duplicate clicks immediately in RAM without holding long DB row locks.",
            tone: "ok",
          },
          {
            badge: "Stores",
            label: "Redis for 10-Min TTL · SQL for Permanent Ledger",
            detail: "Combines 2 ms lock throughput and auto-expiry with ACID zero-oversell durability.",
            tone: "ok",
          },
          {
            badge: "Bursts",
            label: "Virtual Waiting Room over Raw HTTP 503",
            detail: "Stops F5 refresh storms and keeps fan drops fair with signed FIFO admission tokens.",
            tone: "warn",
          },
          {
            badge: "Sharding",
            label: "Shard by event_id (Dedicated Shard for Mega-Events)",
            detail: "Keeps multi-seat transactions local to a single DB shard with zero cross-shard 2PC (Two-Phase Commit).",
            tone: "info",
          },
        ],
      },
      text: ["Compare the 4 core trade-offs: locking strategies, Redis vs DB holds, Waiting Room vs load shedding, and sharding by event ID."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Match the ticket architecture to four real-world event scenarios",
      scene: {
        kind: "tkt-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real-World Scenarios",
        moments: [
          {
            label: "Stadium Concert Drop",
            html: true,
            text:
              rpPill("Scenario 1 · 100K fans for 50K seats", "bad") +
              rpFlow("Extreme burst + assigned seats", "Waiting Room + Redis Lua Hold + Dedicated Event Shard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening the gates for a <b>world-tour superstar stadium show</b> — you need a velvet-rope queue outside, strict seat locks inside, and a dedicated box office just for that event!",
              ) +
              rpCard(
                "what",
                "Winning architecture for a Stadium Concert Drop",
                "Turn on the <b>FIFO (First In, First Out)</b> <b>Virtual Waiting Room</b> (metering 2K fans/s), use atomic <b>Redis Lua 10-minute TTL (Time To Live)</b> holds to absorb seat-map collisions, and route that single <code>event_id</code> to a <b>dedicated SQL (Structured Query Language) shard</b> with bot/<b>CAPTCHA</b> (bot-verification challenge) checks at the Load Balancer.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Zero crashes at 10:00:00 AM, zero double-booked seats, and fair fan admission.",
              ),
          },
          {
            label: "Movie Theater Bookings",
            html: true,
            text:
              rpPill("Scenario 2 · Steady everyday traffic", "ok") +
              rpFlow("Thousands of small 200-seat halls", "SQL DB Holds + Read Replicas (No Waiting Room!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>neighborhood multiplex on a Friday evening</b>: lots of different movies playing across 12 screens, so traffic spreads out naturally without needing a stadium velvet rope!",
              ) +
              rpCard(
                "what",
                "Winning architecture for Movie Theater Bookings",
                "Skip the Virtual Waiting Room (unnecessary friction for everyday moviegoers!). Use cached seat maps for fast browsing, short <b>5–7 minute holds</b> (in Redis or directly in a sharded <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> with <code>hold_until</code>), and standard <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> commits.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Only flip on the Waiting Room feature flag for blockbuster opening-night drops (like a major superhero premiere).",
              ),
          },
          {
            label: "General Admission Festival",
            html: true,
            text:
              rpPill("Scenario 3 · No assigned chairs!", "info") +
              rpFlow("50,000 identical lawn passes", "Atomic Counter Buckets (No Seat Map!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Selling <b>50,000 identical festival wristbands</b> from 10 separate stacks of 5,000 each — nobody cares which wristband number they get, only that total sales stop at 50,000!",
              ) +
              rpCard(
                "what",
                "Winning architecture for General Admission Festivals",
                "Do <b>NOT</b> create 50,000 individual seat rows or fight over one single counter row! Instead, split inventory into <b>N counter buckets</b> (e.g., 10 Redis/DB shards × 5,000 tickets each) and run atomic <code>DECRBY</code> checks. Each bucket stays 10× less contended while guaranteeing total tickets sold never exceeds 50,000.",
              ) +
              rpCard(
                "good",
                "Huge throughput win",
                "Splitting one hot counter into 10–50 inventory buckets scales write <b>QPS (Queries Per Second)</b> linearly with zero seat-map overhead.",
              ),
          },
          {
            label: "High-Value VIP Auction",
            html: true,
            text:
              rpPill("Scenario 4 · Ultra-low volume, $5,000+ seats", "warn") +
              rpFlow("Strict audit trail + zero lock loss", "Pessimistic SQL Row Lock + Sync Audit Log", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Selling a <b>rare front-row ringside box with a lawyer present</b>: speed is secondary — every single hold, bid, and transfer must be recorded in the permanent vault with zero chance of vanishing!",
              ) +
              rpCard(
                "what",
                "Winning architecture for High-Value VIP Bookings",
                "Traffic is tiny (< 50 <b>QPS (Queries Per Second)</b>), so skip volatile in-memory locks entirely. Store holds and confirmations directly inside a strongly consistent, synchronously replicated <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> with <code>SELECT ... FOR UPDATE</code> row locks and an immutable audit log.",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Zero risk of a Redis failover losing a $5,000 hold, and complete legal auditability for every seat state transition.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how the right ticket architecture adapts to stadium drops, cinemas, festivals, and VIP boxes."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Your 45-minute Ticket Booking whiteboard & top 4 senior follow-ups",
      scene: {
        kind: "tkt-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview Playbook",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch · Whiteboard structure", "ok") +
              rpFlow("Queue → Cached Map → 10m Redis Hold", "Idempotent Pay → ACID SQL Commit → Async QR", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving the interviewer a <b>3-chapter story</b>: (1) how we pace the 100K crowd at the gate, (2) how we lock one seat for 10 minutes without double-booking, and (3) how we seal payment and recover cleanly when anything fails!",
              ) +
              rpCard(
                "what",
                "How to lead the whiteboard smoothly",
                "Start by naming the two core challenges: <b>zero double booking</b> (strong consistency) and <b>200× flash-sale bursts</b>. Draw the three branches cleanly:<br/>1. <b>Admission &amp; Browse:</b> Virtual Waiting Room + Load Balancer + cached <b>JSON (JavaScript Object Notation)</b> seat maps.<br/>2. <b>Two-Phase Booking:</b> 10-minute <b>TTL (Time To Live)</b> Redis hold → idempotent Payment Gateway → <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> commit.<br/>3. <b>Recovery &amp; Delivery:</b> Auto-expiring holds + outbox async <b>QR (Quick Response)</b> ticket delivery.",
              ) +
              rpCard(
                "good",
                "Say this / Avoid this",
                "<b>Say:</b> “We separate fast temporary holds in Redis from the permanent ACID SQL ledger so we never hold a DB lock while a user types their card.”<br/><b>Avoid:</b> “We just lock the database row for 10 minutes while the user pays.”",
              ),
          },
          {
            label: "Q1 · Double Booking",
            html: true,
            text:
              rpPill("Follow-up 1 · Strict consistency", "ok") +
              rpFlow("500 fans click Seat A12 at once", "Redis SET NX (1 winner) + SQL ACID guard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>two locks on the same jewelry case</b>: a fast front latch (Redis) stops 499 extra hands immediately, and the inner steel bolt (SQL ACID constraint) guarantees two people can never walk away with the same ring!",
              ) +
              rpCard(
                "what",
                "How to answer: “How do you guarantee two users NEVER book the same seat?”",
                "Explain <b>defense in depth</b>:<br/>• <b>Layer 1 (Fast Hold):</b> Atomic Redis Lua <code>SET seat:42:A12 user7 NX EX 630</code> lets exactly 1 request win in ~2 <b>ms (milliseconds)</b> and rejects all others immediately.<br/>• <b>Layer 2 (Permanent Truth):</b> At payment commit, a conditional <b>SQL (Structured Query Language)</b> <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> update (<code>WHERE status='AVAILABLE'</code>) plus a <code>UNIQUE(event_id, seat_id)</code> booking constraint makes double booking impossible even if Redis restarts.",
              ) +
              rpCard(
                "good",
                "Bonus point",
                "Mention multi-seat carts: lock all 4 requested seats atomically in one Redis Lua script so you never leave a fan with half their group's seats.",
              ),
          },
          {
            label: "Q2 · Flash Traffic",
            html: true,
            text:
              rpPill("Follow-up 2 · 100K-fan concert drop", "warn") +
              rpFlow("100K fans hit 10:00 AM drop", "Edge Waiting Room + 2K/s Tokens + Dedicated Shard", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>highway ramp meter</b> during rush hour: cars wait smoothly on the on-ramp and merge one by one so the highway itself keeps moving at 60 mph instead of gridlocking!",
              ) +
              rpCard(
                "what",
                "How to answer: “How does your system survive a Taylor Swift-level drop?”",
                "1. <b>Virtual Waiting Room at the edge:</b> parks 100K fans on a static page with <b>FIFO (First In, First Out)</b> queue numbers and admits a steady 2,000 fans/s with signed tokens.<br/>2. <b>Read offloading:</b> serve seat-map snapshots from Redis/<b>CDN (Content Delivery Network)</b> so reads never hit the <b>SQL (Structured Query Language)</b> primary.<br/>3. <b>Hot-event isolation:</b> put mega-concerts on a dedicated <b>DB (Database)</b> shard (or split General Admission into N atomic counter buckets).",
              ) +
              rpCard(
                "good",
                "Bonus point",
                "Call out bot protection at the Waiting Room + Load Balancer (rate limits, device fingerprinting, per-account 4-ticket cap) so scalpers do not sweep the drop.",
              ),
          },
          {
            label: "Q3 · Payment Fails",
            html: true,
            text:
              rpPill("Follow-up 3 · Flaky money flows", "bad") +
              rpFlow("Gateway timeout or retry", "Idempotency Key + Outbox + Auto-Refund", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>numbered bank wire receipt</b>: if the screen freezes, you safely check the receipt number instead of wiring the money a second time — and if the item already sold out, the bank reverses the wire automatically!",
              ) +
              rpCard(
                "what",
                "How to answer: “What if payment fails, times out, or the user clicks Pay twice?”",
                "• <b>User clicks Pay twice / network retry:</b> pass <code>idempotency_key = booking_id</code> to the Payment Gateway so the card is charged at most once.<br/>• <b>Card declined:</b> keep the user's 10-minute hold alive so they can try another card right away (only release the seat if they cancel or the timer hits zero).<br/>• <b>Gateway timeout after charge succeeded:</b> a background reconciliation worker polls the Payment Gateway webhook/status; if the seat was already reclaimed, it triggers an <b>automatic refund</b>.",
              ) +
              rpCard(
                "good",
                "Bonus point",
                "Always state that external payment calls happen <b>outside</b> the <b>SQL (Structured Query Language)</b> transaction so slow banks never lock up your <b>DB (Database)</b> connection pool.",
              ),
          },
          {
            label: "Q4 · Expired Hold",
            html: true,
            text:
              rpPill("Follow-up 4 · Timeout race condition", "warn") +
              rpFlow("Fan pays at 00:01 · Lock expires", "30s Grace Buffer + Conditional SQL + Auto-Refund", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>parking meter with a 30-second grace period</b> before the tow truck arrives — and if someone still gets towed by mistake, the city immediately refunds the meter fee!",
              ) +
              rpCard(
                "what",
                "How to answer: “What happens when a 10-minute hold expires — or expires mid-payment?”",
                "• <b>Normal abandonment:</b> the Redis key's <b>TTL (Time To Live)</b> hits zero and disappears automatically; a lightweight sweeper flips <code>PENDING_PAYMENT</code> orders to <code>EXPIRED</code>, and the seat turns green on the live map.<br/>• <b>Mid-payment expiry race:</b> set the fan-facing timer to <b>10:00</b> but the backend Redis <b>TTL (Time To Live)</b> to <b>10:30</b> (30-second grace buffer). If payment still arrives late after another fan bought the seat, the conditional <b>SQL (Structured Query Language)</b> update affects <code>0</code> rows, we reject the commit, and we automatically refund the late payment.",
              ) +
              rpCard(
                "good",
                "Why interviewers love this answer",
                "Handling the <code>00:01</code> checkout-vs-expiry race cleanly with a grace buffer + conditional SQL guard + auto-refund is a textbook senior-level signal!",
              ),
          },
        ],
      },
      text: ["Switch across Full flow and Q1–Q4 to practice your whiteboard pitch and nail every senior ticket-booking follow-up."],
      learned: 5,
    }),
  ],
};
