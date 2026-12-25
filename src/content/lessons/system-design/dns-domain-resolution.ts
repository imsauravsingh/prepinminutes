import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * DNS & Domain Resolution (Fundamentals · White-Stage Comic-Bubble Gold Standard).
 * 6 steps (24 moments):
 *   1. Two Ideas          (PROBLEM,   dns-pillars,   2 moments)
 *   2. The Lookup         (TECHNIQUE, dns-lookup,    5 moments + flowOverview)
 *   3. Caching & TTL      (TECHNIQUE, dns-ttl,       4 moments + flowOverview)
 *   4. Records & Failover (TECHNIQUE, dns-records,   4 moments + flowOverview)
 *   5. Choose             (SOLUTION,  dns-choose,    4 moments)
 *   6. Interview          (RECAP,     dns-interview, 5 moments)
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

/** Preserved export: problems to place on DNS or the load balancer (verified by check tests). */
export const FIX_CARDS: BoardCard[] = [
  {
    id: "geo",
    text: "Send Indian users to the Mumbai region",
    col: "dns",
    why: "GeoDNS answers with the nearest region's IP. Picking a region is a DNS job.",
  },
  {
    id: "dead",
    text: "Stop sending traffic to a server that died 2 seconds ago",
    col: "lb",
    why: "Health checks act in seconds. DNS caches keep old answers until the TTL ends.",
  },
  {
    id: "region",
    text: "Fail over when a whole region goes down",
    col: "dns",
    why: "Point the name at the other region. Keep the TTL short so it takes effect fast.",
  },
  {
    id: "even",
    text: "Spread requests evenly across 10 app servers",
    col: "lb",
    why: "Clients cache one IP, so DNS spreads load unevenly. A load balancer sees every request.",
  },
  {
    id: "canary",
    text: "Move 5% of users to a new data centre",
    col: "dns",
    why: "Weighted records return the new IP for a share of lookups.",
  },
  {
    id: "sticky",
    text: "Keep a user's WebSocket on the same server",
    col: "lb",
    why: "Per-connection routing needs to see the connection: that's the load balancer.",
  },
  {
    id: "mail",
    text: "Tell the world which server receives email",
    col: "dns",
    why: "MX records say where mail for the domain goes.",
  },
];

export const dnsLesson: Lesson = {
  slug: "dns-domain-resolution",
  title: "DNS & Domain Resolution",
  subtitle: "How a human domain name becomes a computer IP address, why it is cached everywhere with TTL, and how real architectures layer DNS with Load Balancers.",
  level: "Beginner",
  minutes: 15,
  noLegend: true,
  nodes: [
    { id: "browser", label: "Browser", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "server", label: "example.com", sub: "93.184.216.34", shape: "hex", color: "server", icon: "server", u: 0, v: 11, size: 0.9 },
    { id: "resolver", label: "Resolver", sub: "ISP / 8.8.8.8", shape: "hex", color: "dns", icon: "globe", u: 7, v: 4, size: 1.0 },
    { id: "root", label: "Root", sub: "13 names", shape: "hex", color: "dns", icon: "globe", u: 14, v: -3, size: 0.85 },
    { id: "tld", label: ".com", sub: "TLD", shape: "hex", color: "dns", icon: "globe", u: 14, v: 4, size: 0.85 },
    { id: "auth", label: "Authoritative", sub: "ns1.example", shape: "hex", color: "dns", icon: "key", u: 14, v: 11, size: 0.85 },
  ],
  links: [
    { a: "browser", b: "resolver" },
    { a: "browser", b: "server" },
    {
      a: "resolver",
      b: "root",
      via: [
        [10, 4],
        [10, -3],
      ],
    },
    { a: "resolver", b: "tld" },
    {
      a: "resolver",
      b: "auth",
      via: [
        [10, 4],
        [10, 11],
      ],
    },
  ],
  metricsSpec: [],
  learn: [
    "Explain why DNS (Domain Name System) exists and how it separates names from IP (Internet Protocol) addresses",
    "Walk a cold 4-hop lookup: Browser → Resolver → Root → TLD (Top-Level Domain) → Authoritative (100 ms)",
    "Compare browser cache hits (0 ms), resolver hits (10 ms), and short vs long TTL (Time To Live) trade-offs",
    "Pick the right DNS record: A/AAAA, CNAME (Canonical Name), MX (Mail Exchange), and NS (Name Server)",
    "Layer GeoDNS and DNS failover with a regional LB (Load Balancer) for real-world traffic",
    "Deliver a crisp 30-second interview answer on DNS & Domain Resolution",
  ],
  steps: [
    /* ========================================================================
     * STEP 1 — TWO IDEAS (PROBLEM, dns-pillars, 2 moments)
     * ====================================================================== */
    base({
      short: "Two Ideas",
      tag: "PROBLEM",
      title: "Two ideas power every domain lookup",
      sectionLabel: "Core Concept",
      text: [
        "Every time you open a website, DNS (Domain Name System) turns the name into an IP (Internet Protocol) address and caches it using a TTL (Time To Live) timer.",
      ],
      scene: {
        kind: "dns-pillars",
        promoteMoment: true,
        moments: [
          {
            label: "1 · Name Lookup",
            html: true,
            text:
              rpPill("IDEA 1 OF 2 · PHONEBOOK", "warn") +
              rpFlow("example.com", "93.184.216.34", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "The contacts app on your phone: you tap <b>Mom</b> instead of memorizing a 10-digit number. <b>DNS (Domain Name System)</b> is the internet's phonebook that translates <code>example.com</code> into an <b>IP (Internet Protocol)</b> address like <code>93.184.216.34</code>.",
              ) +
              rpCard(
                "why",
                "Why not type IP addresses directly?",
                "Server IP (Internet Protocol) addresses change whenever you replace hardware, switch cloud regions, or put a <b>CDN (Content Delivery Network)</b> in front. Keeping the domain name constant lets you swap servers behind the scenes without telling users.",
              ) +
              rpCard(
                "bad",
                "What if DNS breaks?",
                "If your authoritative DNS (Domain Name System) servers go down and caches expire, users see a site-unreachable error even when your app servers are 100% healthy — which is why critical apps use two DNS providers.",
              ),
          },
          {
            label: "2 · Caching & TTL",
            html: true,
            text:
              rpPill("IDEA 2 OF 2 · SPEED vs FRESHNESS", "ok") +
              rpFlow("Cache Hit (0–10 ms)", "vs Cold 4-Hop (100 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a friend's phone number on a sticky note with an expiry date. Reading the sticky note is instant, so you avoid calling directory assistance every time — until your friend changes numbers.",
              ) +
              rpCard(
                "what",
                "How TTL (Time To Live) works",
                "Every DNS (Domain Name System) answer ships with a <b>TTL (Time To Live)</b> in seconds. Your browser, OS (Operating System), and <b>ISP (Internet Service Provider)</b> resolver reuse that answer until the timer hits zero.",
              ) +
              rpCard(
                "good",
                "The core trade-off",
                "Long TTL (Time To Live) values mean faster lookups and tiny server load (e.g., 24 authoritative hits/day at <code>TTL = 3,600 s</code>), while short TTL values (like <code>60 s</code>) let IP changes spread in a minute.",
              ),
          },
        ],
      },
      learned: 1,
    }),

    /* ========================================================================
     * STEP 2 — SYSTEM DIAGRAM (TECHNIQUE, restored isometric LessonScene)
     * ====================================================================== */
    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Full DNS system diagram — who asks whom",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.82,
      show: ["browser", "resolver", "root", "tld", "auth", "server"],
      flows: [
        { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.48, label: "example.com?" },
        { from: "resolver", to: "root", kind: "lookup", count: 1, speed: 0.45, label: ".com?" },
        { from: "resolver", to: "tld", kind: "lookup", count: 1, speed: 0.45, label: "example.com?" },
        { from: "resolver", to: "auth", kind: "lookup", count: 1, speed: 0.45, label: "A record?" },
        { from: "browser", to: "server", kind: "request", count: 2, speed: 0.42, label: "connect to IP" },
      ],
      badges: {
        resolver: { text: "→ 93.184.216.34", tone: "good", icon: "globe" },
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full DNS (Domain Name System) Resolution Picture",
        subtitle: "See every server in one view first, then step through each hop one by one",
        chain: ["Browser", "Resolver", "Root (.)", ".com TLD", "Authoritative", "Web Server"],
        items: [
          {
            badge: "1",
            label: "Browser",
            detail: "Checks local cache first, asks the Resolver for the IP address, and then connects directly to example.com.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Recursive Resolver",
            detail: "Your ISP (Internet Service Provider) or 8.8.8.8 helper that walks the 3 hierarchy hops for you and caches the answer.",
            tone: "warn",
          },
          {
            badge: "3",
            label: "Root → .com TLD → Authoritative",
            detail: "Each server only knows who to ask next until Authoritative returns 93.184.216.34 with a TTL timer.",
            tone: "info",
          },
          {
            badge: "4",
            label: "Connect to example.com",
            detail: "With the IP (Internet Protocol) address in hand, the browser opens the real connection straight to the web server.",
            tone: "ok",
          },
        ],
      },
      focus: [
        {
          id: "all",
          label: "1 · Full Diagram",
          html: true,
          view: {
            explains: "resolver",
            show: ["browser", "resolver", "root", "tld", "auth", "server"],
            flows: [
              { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.48, label: "example.com?" },
              { from: "resolver", to: "root", kind: "lookup", count: 1, speed: 0.45, label: ".com?" },
              { from: "resolver", to: "tld", kind: "lookup", count: 1, speed: 0.45, label: "example.com?" },
              { from: "resolver", to: "auth", kind: "lookup", count: 1, speed: 0.45, label: "A record?" },
              { from: "browser", to: "server", kind: "request", count: 2, speed: 0.42, label: "connect to IP" },
            ],
            badges: {
              resolver: { text: "→ 93.184.216.34", tone: "good", icon: "globe" },
            },
          },
          text:
            rpPill("Live blueprint · Full DNS picture", "ok") +
            rpFlow("Browser → Resolver (3 hops)", "IP returned → Connect to example.com", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Asking a <b>helpful librarian (Resolver)</b> to look up a book's exact shelf: they check the floor map (<b>Root</b>), the aisle guide (<b>.com TLD</b>), and the final catalog card (<b>Authoritative</b>), then hand you the room number so you walk straight to the book (<b>example.com</b>)!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Click <b>Next point →</b> (or any pill below) to inspect each server one by one — <b>Resolver</b>, <b>Root</b>, <b>.com TLD</b>, <b>Authoritative</b>, and <b>Web Server</b>.",
            ),
        },
        {
          id: "resolver",
          label: "2 · Resolver",
          html: true,
          view: {
            explains: "resolver",
            show: ["browser", "resolver", "root", "tld", "auth"],
            flows: [{ from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" }],
            badges: { resolver: { text: "not cached: I'll find out", tone: "warn", icon: "globe" } },
          },
          text:
            rpPill("Step 1 · ISP / 8.8.8.8", "warn") +
            rpFlow("Browser asks once", "Resolver does all the legwork", "info") +
            rpCard(
              "tip",
              "Think of it like…",
              "Your <b>hotel concierge</b>: you ask one question and wait while they make all the phone calls for you.",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "Saves millions of browsers from talking to Root servers directly — and shares cached answers across every neighbor on the same <b>ISP (Internet Service Provider)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "If a Resolver has a cold cache, you pay all 4 hops (~100 ms) once before it remembers the answer.",
            ),
        },
        {
          id: "root",
          label: "3 · Root",
          html: true,
          view: {
            explains: "root",
            show: ["browser", "resolver", "root"],
            flows: [
              { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.45 },
              { from: "resolver", to: "root", kind: "lookup", count: 1, speed: 0.48, label: ".com?" },
            ],
            badges: { root: { text: "ask the .com servers", icon: "globe" } },
          },
          text:
            rpPill("Step 2 · 13 Root names", "info") +
            rpFlow("Who runs .com?", "Try the .com TLD servers", "info") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>front-desk sign at a huge library</b>: it doesn't know individual books, only which floor holds fiction (<code>.com</code>), science (<code>.org</code>), or maps (<code>.in</code>).",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "Provides one trusted starting point for the entire internet using anycast replicas across hundreds of cities worldwide.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Root servers only point downward — they never store your website's actual IP address.",
            ),
        },
        {
          id: "tld",
          label: "4 · .com TLD",
          html: true,
          view: {
            explains: "tld",
            show: ["browser", "resolver", "tld"],
            flows: [
              { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.45 },
              { from: "resolver", to: "tld", kind: "lookup", count: 1, speed: 0.48, label: "example.com?" },
            ],
            badges: { tld: { text: "ask ns1.example", icon: "globe" } },
          },
          text:
            rpPill("Step 3 · Top-Level Domain", "info") +
            rpFlow("Who owns example.com?", "Ask ns1.example", "info") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>aisle directory sign</b> for the <code>.com</code> wing: it points you straight to the exact publisher shelf (<code>ns1.example</code>).",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "Splits the global directory by extension (<code>.com</code>, <code>.org</code>, <code>.dev</code>) so no single database holds every domain on Earth.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Changing your registrar's <b>NS (Name Server)</b> delegation at the TLD layer can take hours to propagate globally.",
            ),
        },
        {
          id: "auth",
          label: "5 · Authoritative",
          html: true,
          view: {
            explains: "auth",
            show: ["browser", "resolver", "auth"],
            flows: [
              { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.45 },
              { from: "resolver", to: "auth", kind: "lookup", count: 1, speed: 0.48, label: "A record?" },
            ],
            badges: { auth: { text: "93.184.216.34 · TTL 1h", tone: "good", icon: "key" } },
          },
          text:
            rpPill("Step 4 · Final truth", "ok") +
            rpFlow("A record for example.com?", "93.184.216.34 (TTL 3,600 s)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>company's own reception desk</b>: it holds the official phone directory and tells callers how long they may trust the number (<b>TTL — Time To Live</b>).",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "Gives domain owners full control over their <b>A</b>, <b>CNAME</b>, and <b>MX</b> records — plus geo-routing and failover rules.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "If your authoritative servers go down and caches expire, nobody can find your site even if your web servers are healthy.",
            ),
        },
        {
          id: "server",
          label: "6 · Web Server",
          html: true,
          view: {
            explains: "server",
            show: ["browser", "resolver", "server"],
            flows: [
              { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.45 },
              { from: "browser", to: "server", kind: "request", count: 2, speed: 0.46, label: "connect to IP" },
            ],
            badges: { server: { text: "direct HTTP/HTTPS", tone: "good", icon: "server" } },
          },
          text:
            rpPill("Done · Real connection", "ok") +
            rpFlow("IP 93.184.216.34 saved", "Browser connects straight to server", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Dialing your friend directly after checking their contact card — you don't need to call the phonebook operator again during the conversation.",
            ) +
            rpCard(
              "why",
              "Why DNS steps out of the way",
              "Your actual webpage, images, and API calls flow directly between Browser and <b>example.com</b> — DNS only introduces them once per <b>TTL</b> window.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "If the server crashes mid-TTL, cached browsers keep dialing the dead IP until TTL expires or a Load Balancer swaps healthy targets.",
            ),
        },
      ],
      text: ["View the complete DNS hierarchy first, then click each hop pill to see who asks whom."],
      learned: 1,
    }),

    /* ========================================================================
     * STEP 2 — THE LOOKUP (TECHNIQUE, dns-lookup, 5 moments + flowOverview)
     * ====================================================================== */
    base({
      short: "The Lookup",
      tag: "TECHNIQUE",
      title: "How a cold lookup finds an IP in 4 hops",
      sectionLabel: "Resolution Flow",
      text: [
        "When nothing is cached, your Recursive Resolver walks a 4-hop global hierarchy — Root, TLD (Top-Level Domain), and Authoritative — taking ~100 ms across 4 queries.",
      ],
      flowOverview: {
        buttonLabel: "View full 4-hop lookup",
        title: "End-to-End Cold DNS (Domain Name System) Lookup",
        subtitle: "One recursive query from your browser triggers three iterative hops by the resolver (~100 ms total).",
        chain: ["Browser / OS", "Recursive Resolver", "Root (.)", ".com TLD", "Authoritative", "IP + TTL"],
        items: [
          {
            badge: "0 ms",
            label: "Browser & OS (Operating System) Cache",
            detail: "Checks local memory first; a hit returns immediately with 0 network queries.",
            tone: "ok",
          },
          {
            badge: "Query 1 · +10 ms",
            label: "Recursive Resolver (ISP / 8.8.8.8)",
            detail: "Receives one recursive query over UDP (User Datagram Protocol) port 53 and does the remaining legwork.",
            tone: "info",
          },
          {
            badge: "Query 2 · +30 ms",
            label: "Root Server (13 Anycast Clusters)",
            detail: "Does not know example.com — points the resolver to the .com TLD (Top-Level Domain) servers.",
            tone: "warn",
          },
          {
            badge: "Query 3 · +30 ms",
            label: ".com TLD (Top-Level Domain) Server",
            detail: "Points the resolver to the domain's authoritative NS (Name Server), ns1.example.com.",
            tone: "info",
          },
          {
            badge: "Query 4 · +30 ms",
            label: "Authoritative Name Server (100 ms total)",
            detail: "Returns 93.184.216.34 plus TTL (Time To Live) so every layer can cache it.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "dns-lookup",
        promoteMoment: true,
        moments: [
          {
            label: "1 · Browser Check",
            html: true,
            text:
              rpPill("STEP 1 OF 5 · 0 ms LOCAL", "info") +
              rpFlow("Browser Cache", "Miss → Ask Resolver", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking your own recent-calls list before opening a phonebook. If you just visited <code>example.com</code>, your browser already remembers the IP (Internet Protocol) address.",
              ) +
              rpCard(
                "what",
                "What happens on a local miss",
                "When the entry is missing or its <b>TTL (Time To Live)</b> expired, the browser asks the OS (Operating System) stub resolver, which hands the question off to a configured <b>Recursive Resolver</b>.",
              ),
          },
          {
            label: "2 · Resolver",
            html: true,
            text:
              rpPill("STEP 2 OF 5 · QUERY 1 (+10 ms)", "warn") +
              rpFlow("Browser", "Resolver (UDP port 53)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring a concierge: you ask the concierge once (<b>recursive</b>), and the concierge makes all the follow-up phone calls on your behalf.",
              ) +
              rpCard(
                "what",
                "Recursive vs iterative",
                "Your laptop sends one <b>recursive</b> query over <b>UDP (User Datagram Protocol)</b> port 53 to your <b>ISP (Internet Service Provider)</b> resolver (or public resolvers like <code>8.8.8.8</code> / <code>1.1.1.1</code>). From here, the resolver makes <b>iterative</b> hops.",
              ),
          },
          {
            label: "3 · Root Server",
            html: true,
            text:
              rpPill("STEP 3 OF 5 · QUERY 2 (+30 ms)", "warn") +
              rpFlow("Resolver → Root (.)", "Ask .com TLD", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A mall directory at the front entrance: it does not know what is on shelf 4 of a store, but it points you straight to the right wing of the building.",
              ) +
              rpCard(
                "what",
                "13 Root addresses via Anycast",
                "There are 13 logical Root Server addresses (<code>a.root-servers.net</code> through <code>m</code>), copied to hundreds of global sites via <b>Anycast</b>. Root tells the resolver which <b>TLD (Top-Level Domain)</b> servers manage <code>.com</code>.",
              ),
          },
          {
            label: "4 · TLD Server",
            html: true,
            text:
              rpPill("STEP 4 OF 5 · QUERY 3 (+30 ms)", "info") +
              rpFlow("Resolver → .com TLD", "Ask ns1.example.com", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "The receptionist for the <code>.com</code> floor: they look up who registered <code>example.com</code> and hand you the exact office number of its <b>NS (Name Server)</b>.",
              ) +
              rpCard(
                "good",
                "Cached for days",
                "Because <code>.com</code> TLD (Top-Level Domain) referrals rarely change, resolvers cache them for hours or days — so in practice, Root and TLD hops are skipped on most lookups.",
              ),
          },
          {
            label: "5 · Authoritative (100 ms)",
            html: true,
            text:
              rpPill("STEP 5 OF 5 · QUERY 4 · 100 ms", "ok") +
              rpFlow("Authoritative NS", "93.184.216.34 · TTL 1 h", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Reaching the store manager directly: they hold the official ledger and give you the exact address plus how long you can trust it.",
              ) +
              rpCard(
                "what",
                "Cold lookup math",
                "In our reference model: <code>10 ms</code> (Browser → Resolver) + <code>3 × 30 ms</code> (Root, TLD, Authoritative) = <b>100 ms</b> across <b>4 queries</b>. The resolver caches the answer for its <b>TTL (Time To Live)</b> and hands it back so your browser can open a <b>TCP (Transmission Control Protocol)</b> connection.",
              ),
          },
        ],
      },
      learned: 2,
    }),

    /* ========================================================================
     * STEP 3 — CACHING & TTL (TECHNIQUE, dns-ttl, 4 moments + flowOverview)
     * ====================================================================== */
    base({
      short: "Caching & TTL",
      tag: "TECHNIQUE",
      title: "Caches make DNS fast; TTL decides how stale it gets",
      sectionLabel: "Caching & TTL",
      text: [
        "Every layer caches DNS (Domain Name System) answers for their TTL (Time To Live). Longer TTLs cut load to near zero, while shorter TTLs let IP changes spread fast.",
      ],
      flowOverview: {
        buttonLabel: "View TTL math & cache tiers",
        title: "DNS Cache Tiers & TTL (Time To Live) Math",
        subtitle: "Authoritative queries per day per resolver equal 86,400 ÷ TTL (seconds).",
        chain: ["Browser Hit (0 ms)", "Resolver Hit (10 ms)", "Cold Miss (100 ms)", "TTL = 3,600 s → 24/day"],
        items: [
          {
            badge: "0 ms · 0 queries",
            label: "Browser / OS (Operating System) Cache Hit",
            detail: "Zero network round trips — instant resolution from local memory.",
            tone: "ok",
          },
          {
            badge: "10 ms · 1 query",
            label: "ISP (Internet Service Provider) Resolver Cache Hit",
            detail: "Shared across thousands of users on the same ISP — 10× faster than a cold lookup.",
            tone: "info",
          },
          {
            badge: "TTL = 60 s",
            label: "Short TTL (1,440 auth queries/day per resolver)",
            detail: "IP changes spread in ~1 minute — ideal for migrations and active failover.",
            tone: "warn",
          },
          {
            badge: "TTL = 3,600 s",
            label: "Balanced 1-Hour TTL (24 auth queries/day)",
            detail: "Standard default for everyday web endpoints.",
            tone: "info",
          },
          {
            badge: "TTL = 86,400 s",
            label: "Long 24-Hour TTL (1 auth query/day)",
            detail: "Tiny DNS load for static records like MX (Mail Exchange) and NS (Name Server), but changes take up to a day.",
            tone: "bad",
          },
        ],
      },
      scene: {
        kind: "dns-ttl",
        promoteMoment: true,
        moments: [
          {
            label: "1 · Browser Hit (0 ms)",
            html: true,
            text:
              rpPill("CACHE TIER 1 · INSTANT", "ok") +
              rpFlow("example.com", "0 ms · 0 network queries", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Already knowing your best friend's number by heart — you dial straight away with zero lookup delay.",
              ) +
              rpCard(
                "what",
                "Why repeat clicks feel instant",
                "After your first visit to <code>example.com</code>, your browser and OS (Operating System) store the IP (Internet Protocol) address in RAM until the <b>TTL (Time To Live)</b> counts down to zero.",
              ),
          },
          {
            label: "2 · Resolver Hit (10 ms)",
            html: true,
            text:
              rpPill("CACHE TIER 2 · SHARED CACHE", "info") +
              rpFlow("Browser → Resolver", "10 ms · 1 query", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking your neighbor for the pizza shop's number — they just ordered five minutes ago, so they read it right off their notepad.",
              ) +
              rpCard(
                "good",
                "10× faster than a cold lookup",
                "Even on your first visit, another customer on your <b>ISP (Internet Service Provider)</b> probably resolved <code>example.com</code> recently. One <code>10 ms</code> hop to the resolver skips Root, TLD (Top-Level Domain), and Authoritative completely.",
              ),
          },
          {
            label: "3 · Short TTL (60s)",
            html: true,
            text:
              rpPill("SHORT TTL · FAST SPREAD", "warn") +
              rpFlow("TTL = 60 s", "1,440 auth hits/day · 1 min spread", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a temporary hotel room number on a sticky note that expires every minute — you always check for updates, which costs extra calls.",
              ) +
              rpCard(
                "why",
                "The migration playbook",
                "Planning a server move? Lower the <b>TTL (Time To Live)</b> to <code>60 s</code> a full day <i>before</i> the move so old caches expire cleanly. Compare that to <code>TTL = 3,600 s</code> (1 hour), which sends <b>24 queries/day</b> per resolver.",
              ),
          },
          {
            label: "4 · Long TTL (24h)",
            html: true,
            text:
              rpPill("LONG TTL · TINY LOAD", "bad") +
              rpFlow("TTL = 86,400 s (24 h)", "1 auth hit/day · up to 24 h spread", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing a business address on a laminated card — super durable and cheap, but if the office moves tomorrow, customers keep driving to the old building all day.",
              ) +
              rpCard(
                "bad",
                "Watch out for stubborn caches",
                "With a <code>24 h</code> TTL (Time To Live), authoritative load drops to <b>1 query/day</b> per resolver — great for stable <b>MX (Mail Exchange)</b> and <b>NS (Name Server)</b> records, but dangerous for endpoints that might need fast failover. Also remember: some resolvers ignore short TTLs, so keep old servers running briefly after any switch.",
              ),
          },
        ],
      },
      learned: 3,
    }),

    /* ========================================================================
     * STEP 4 — RECORDS & FAILOVER (TECHNIQUE, dns-records, 4 moments + flowOverview)
     * ====================================================================== */
    base({
      short: "Records & Failover",
      tag: "TECHNIQUE",
      title: "Essential DNS records & why DNS is not a Load Balancer",
      sectionLabel: "Records & Routing",
      text: [
        "A DNS (Domain Name System) zone holds typed records — A/AAAA, CNAME (Canonical Name), MX (Mail Exchange), and NS (Name Server) — and acts as the coarse region-routing layer above your LB (Load Balancer).",
      ],
      flowOverview: {
        buttonLabel: "View record cheat sheet",
        title: "DNS Record Types & Two-Layer Routing",
        subtitle: "Six core record types plus the strict boundary between DNS and Load Balancers.",
        chain: ["A / AAAA (IP)", "CNAME (Alias)", "MX (Mail) & NS (Authority)", "GeoDNS (Region)", "LB (Server)"],
        items: [
          {
            badge: "A / AAAA",
            label: "Direct IPv4 / IPv6 Address",
            detail: "Maps example.com directly to 93.184.216.34 (IPv4) or an IPv6 address — works at the root apex.",
            tone: "info",
          },
          {
            badge: "CNAME",
            label: "CNAME (Canonical Name) Alias",
            detail: "Points www.example.com to example.cdn.net so a CDN (Content Delivery Network) can rotate its own IPs.",
            tone: "warn",
          },
          {
            badge: "MX / NS / TXT",
            label: "Mail, Authority & Verification",
            detail: "MX (Mail Exchange) routes email by priority; NS (Name Server) names authoritative servers; TXT holds ownership/SPF proofs.",
            tone: "info",
          },
          {
            badge: "DNS vs LB",
            label: "Region (Minutes) vs Server (Seconds)",
            detail: "GeoDNS picks the nearest region (bounded by TTL); a regional LB (Load Balancer) health-checks servers in seconds.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "dns-records",
        promoteMoment: true,
        moments: [
          {
            label: "1 · A / AAAA",
            html: true,
            text:
              rpPill("RECORD · DIRECT IP", "info") +
              rpFlow("example.com", "93.184.216.34 (A) / IPv6 (AAAA)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A direct street address on an envelope: no forwarding note, just the exact house number.",
              ) +
              rpCard(
                "what",
                "IPv4 vs IPv6",
                "An <b>A record</b> points to a 32-bit <b>IPv4 (Internet Protocol version 4)</b> address like <code>93.184.216.34</code>. An <b>AAAA record</b> points to a 128-bit <b>IPv6 (Internet Protocol version 6)</b> address. Both work cleanly on the bare root domain (<code>example.com</code>).",
              ),
          },
          {
            label: "2 · CNAME & Alias",
            html: true,
            text:
              rpPill("RECORD · ALIAS", "warn") +
              rpFlow("www.example.com", "example.cdn.net", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A mail-forwarding sticker that says <i>see Acme Delivery Hub</i> — if the hub moves to a new warehouse, your sticker stays valid.",
              ) +
              rpCard(
                "why",
                "Why CDNs love CNAME (Canonical Name)",
                "Pointing <code>www.example.com</code> to a <b>CDN (Content Delivery Network)</b> hostname lets the CDN swap edge IPs anytime. Because standard DNS forbids a CNAME on the bare root domain (<code>example.com</code>), cloud DNS providers offer <b>ALIAS / ANAME</b> records that resolve to an A record at the edge.",
              ),
          },
          {
            label: "3 · MX & NS",
            html: true,
            text:
              rpPill("RECORD · INFRASTRUCTURE", "info") +
              rpFlow("MX → Mail Server", "NS → Authoritative DNS", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A building's mailroom sign (<b>MX</b>) and the deed showing which property manager runs the building (<b>NS</b>).",
              ) +
              rpCard(
                "what",
                "Stable, long-TTL records",
                "<b>MX (Mail Exchange)</b> records list email servers with numeric priorities (lower number = tried first). <b>NS (Name Server)</b> records declare which authoritative servers own the zone, and <b>TXT (Text)</b> records store domain ownership and email security proofs (SPF/DKIM).",
              ),
          },
          {
            label: "4 · DNS vs LB",
            html: true,
            text:
              rpPill("ARCHITECTURE · 2 LAYERS", "ok") +
              rpFlow("GeoDNS (Minutes)", "Regional LB (Seconds)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Highway signs pick which <i>city</i> you drive to (<b>DNS</b>), while the valet at the hotel picks which <i>parking spot</i> is open right now (<b>LB — Load Balancer</b>).",
              ) +
              rpCard(
                "bad",
                "Why DNS round-robin fails as a Load Balancer",
                "Clients cache one IP until the <b>TTL (Time To Live)</b> ends, so traffic spreads unevenly and a dead server keeps getting hits for minutes. A <b>LB (Load Balancer)</b> sees every live request, maintains sticky WebSockets, and drops a crashed server in 2 seconds.",
              ),
          },
        ],
      },
      learned: 4,
    }),

    /* ========================================================================
     * STEP 5 — CHOOSE (SOLUTION, dns-choose, 4 moments)
     * ====================================================================== */
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right DNS setup for 4 real scenarios",
      sectionLabel: "Design Choices",
      text: [
        "Match each production scenario to the right TTL (Time To Live), record type, and routing strategy.",
      ],
      scene: {
        kind: "dns-choose",
        promoteMoment: true,
        moments: [
          {
            label: "1 · Normal Site",
            html: true,
            text:
              rpPill("PICK · LONG TTL + CDN", "ok") +
              rpFlow("Stable Website", "TTL 1 h–24 h · 0–10 ms hits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a permanent store's phone number on a fridge magnet — it never moves, so you want zero lookup delay and minimal directory calls.",
              ) +
              rpCard(
                "good",
                "Why it wins",
                "A <code>3,600 s</code> (1 hour, 24 auth hits/day) to <code>86,400 s</code> (24 hour, 1 auth hit/day) <b>TTL (Time To Live)</b> keeps cache hits near 100%, while a <b>CNAME (Canonical Name)</b> to your <b>CDN (Content Delivery Network)</b> handles edge IP changes automatically.",
              ),
          },
          {
            label: "2 · Server Move",
            html: true,
            text:
              rpPill("PICK · MIGRATION PLAYBOOK", "warn") +
              rpFlow("24h Early: TTL 60 s", "Weighted 5% → 100%", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Telling guests a day ahead to check your live group chat for the new party venue, then inviting 5% first to verify the room is ready.",
              ) +
              rpCard(
                "why",
                "Zero-downtime cutover",
                "Lower the <b>TTL (Time To Live)</b> to <code>60 s</code> 24 hours before switching so old long-TTL caches expire. Shift 5% via <b>Weighted DNS</b>, watch error rates, then move to 100% — keeping the old servers alive briefly for resolvers that ignore short TTLs.",
              ),
          },
          {
            label: "3 · Global Users",
            html: true,
            text:
              rpPill("PICK · MULTI-REGION", "ok") +
              rpFlow("User in Mumbai", "GeoDNS → Mumbai LB IP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a national pizza chain's single number and being routed straight to the kitchen in your own neighborhood.",
              ) +
              rpCard(
                "good",
                "Cut cross-ocean latency",
                "<b>GeoDNS</b> returns the IP (Internet Protocol) address of the nearest region's <b>LB (Load Balancer)</b>, shaving 150+ ms off every round trip. Inside each region, the LB spreads requests evenly across healthy app servers.",
              ),
          },
          {
            label: "4 · Outage Failover",
            html: true,
            text:
              rpPill("PICK · RESILIENT FAILOVER", "bad") +
              rpFlow("Primary Region Down", "Failover → Backup Region", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having both an emergency detour sign for a flooded bridge and a second sign company in case the first one's power goes out.",
              ) +
              rpCard(
                "bad",
                "Know the speed limit",
                "Health-checked DNS failover with a <code>60 s</code> <b>TTL (Time To Live)</b> recovers a dead region in minutes (not seconds). Run two independent DNS (Domain Name System) providers so a single DNS DDoS attack never takes your entire site offline.",
              ),
          },
        ],
      },
      learned: 5,
    }),

    /* ========================================================================
     * STEP 6 — INTERVIEW (RECAP, dns-interview, 5 moments)
     * ====================================================================== */
    base({
      short: "Interview",
      tag: "RECAP",
      title: "Explain DNS & Domain Resolution like a senior engineer",
      sectionLabel: "Interview Whiteboard",
      text: [
        "Walk the interviewer through the 3-branch whiteboard — 4-Hop Resolution, Caching & TTL, and Records/GeoDNS/LB — in 30 crisp seconds.",
      ],
      scene: {
        kind: "dns-interview",
        promoteMoment: true,
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("INTERVIEW · FULL FLOW", "ok") +
              rpFlow("Name → IP (4 Hops)", "Cached for TTL + Regional LB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A three-sentence tour: how we find the address, how we cache it so we rarely ask twice, and how we pair DNS (Domain Name System) with a LB (Load Balancer).",
              ) +
              rpCard(
                "good",
                "End with the handoff",
                "Always finish your URL walkthrough with: <i>“…and once the browser has the IP (Internet Protocol) address, it opens a TCP (Transmission Control Protocol) connection and TLS handshake to that server.”</i>",
              ),
          },
          {
            label: "Q1 · 4 Hops",
            html: true,
            text:
              rpPill("Q1 · RESOLUTION HOPS", "info") +
              rpFlow("Recursive (Browser)", "Iterative (Root → TLD → Auth)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking one concierge (Recursive Resolver) who then asks the mall directory (Root), the floor receptionist (TLD), and the store manager (Authoritative).",
              ) +
              rpCard(
                "what",
                "Bonus details interviewers love",
                "Mention <b>UDP (User Datagram Protocol) port 53</b>, <b>13 Anycast Root clusters</b>, and that Root + <b>TLD (Top-Level Domain)</b> referrals are heavily cached at the <b>ISP (Internet Service Provider)</b> resolver.",
              ),
          },
          {
            label: "Q2 · TTL Trade-off",
            html: true,
            text:
              rpPill("Q2 · TTL TRADE-OFF", "warn") +
              rpFlow("Short TTL (60 s)", "vs Long TTL (24 h)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing between a whiteboard (easy to erase and update) and a bronze plaque (never needs maintenance, slow to change).",
              ) +
              rpCard(
                "good",
                "Say the migration trick",
                "Always mention lowering the <b>TTL (Time To Live)</b> to <code>60 s</code> 24 hours <i>before</i> a migration, keeping old servers online briefly for non-compliant caches, and raising TTL back afterward.",
              ),
          },
          {
            label: "Q3 · A vs CNAME",
            html: true,
            text:
              rpPill("Q3 · RECORD TYPES", "info") +
              rpFlow("A = Direct IP", "CNAME = Alias to CDN", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a direct street number (<b>A</b>) versus writing <i>forward to my CDN's current address</i> (<b>CNAME</b>).",
              ) +
              rpCard(
                "why",
                "Apex domain gotcha",
                "Call out that standard <b>CNAME (Canonical Name)</b> records cannot live on the bare root domain (<code>example.com</code>) because it must also hold <b>NS (Name Server)</b> and SOA records — so use cloud <b>ALIAS / ANAME</b> records there.",
              ),
          },
          {
            label: "Q4 · DNS vs LB",
            html: true,
            text:
              rpPill("Q4 · LAYER IT", "ok") +
              rpFlow("DNS = Region (Minutes)", "LB = Server (Seconds)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Airport routing picks the right city (<b>DNS</b>), while air-traffic control picks the exact open runway second by second (<b>LB — Load Balancer</b>).",
              ) +
              rpCard(
                "good",
                "The punchline",
                "State clearly: <i>“If it must react in seconds or inspect each live request, it is a LB (Load Balancer) job, not a DNS (Domain Name System) job.”</i>",
              ),
          },
        ],
      },
      note: {
        type: "next",
        title: "Up next",
        text: "TCP vs UDP: what carries the bytes once DNS gives your browser the IP address.",
      },
      learned: 6,
    }),
  ],
};
