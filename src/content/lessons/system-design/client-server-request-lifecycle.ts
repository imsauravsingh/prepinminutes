import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Client–Server & the Request Lifecycle — Fundamentals System Design Lesson.
 * Core-concepts-first 7-step fresher-friendly blueprint:
 *   1 Client vs Server  · Two sides of every web app: Client (browser/app) vs Server (rules, secrets, DB)
 *   2 System Diagram    · Interactive isometric diagram (Browser, DNS, Web Server, Cache, Database) — Full Diagram first, then step-by-step
 *   3 Request Lifecycle · Type URL → Find IP (DNS) → Connect (TCP+TLS) → Send Request (HTTP) → Build Reply → Draw Page
 *   4 Where Time Goes   · Illustrative timing breakdown: Nearby (95 ms), Far Away (485 ms), Reuse Pipe (165 ms), Cached (86 ms)
 *   5 Client & Push     · Thin Client (SSR) vs Thick Client (CSR) and Pull (Polling) vs Push (SSE & WebSocket)
 *   6 Choose            · Simple Blog, Live Chat, Offline Maps, and Bank Ledger
 *   7 Interview         · Interactive whiteboard Q&As (Full flow, Q1 Lifecycle, Q2 Latency, Q3 Thin vs Thick, Q4 Pull vs Push)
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

/** Preserved export: work to place on the client or the server. Verified by checks. */
export const WHERE_CARDS: BoardCard[] = [
  {
    id: "ui",
    text: "Open and close a dropdown menu",
    col: "client",
    why: "Pure UI state. A round trip would make it feel slow.",
  },
  {
    id: "fmt",
    text: "Check an email address looks valid while typing",
    col: "client",
    why: "Instant feedback on the client. The server must still check again before saving.",
  },
  {
    id: "price",
    text: "Work out the price at checkout",
    col: "server",
    why: "Anything on the client can be edited. A price from the browser can't be trusted.",
  },
  {
    id: "auth",
    text: "Decide if this user may delete the post",
    col: "server",
    why: "Permission checks must run where the user can't change the code.",
  },
  {
    id: "sort",
    text: "Re-sort 20 rows already on screen",
    col: "client",
    why: "The data is already there. Sorting it locally saves a request.",
  },
  {
    id: "save",
    text: "Save the order to the database",
    col: "server",
    why: "Only the server talks to the database. Clients never get database credentials.",
  },
  {
    id: "secret",
    text: "Call a payment API with a secret key",
    col: "server",
    why: "A key shipped to the browser is a key anyone can read.",
  },
  {
    id: "anim",
    text: "Animate a chart",
    col: "client",
    why: "Drawing happens on the user's device. The server only sends the numbers.",
  },
];

export const clientServerLesson: Lesson = {
  slug: "client-server-request-lifecycle",
  title: "Client–Server & the Request Lifecycle",
  subtitle:
    "Follow one web request from typing a URL (Uniform Resource Locator) to seeing pixels on screen — and see where every millisecond goes.",
  level: "Beginner",
  minutes: 15,
  noLegend: true,
  nodes: [
    { id: "client", label: "Browser", caption: "same country", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "dns", label: "DNS", sub: "resolver", shape: "hex", color: "dns", icon: "globe", u: 0, v: -3, size: 0.9 },
    { id: "server", label: "Web\nServer", shape: "hex", color: "server", icon: "server", u: 10, v: 4, size: 1.0 },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 10, v: -3, size: 0.9 },
    { id: "db", label: "Database", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 0.88 },
  ],
  links: [
    { a: "client", b: "dns" },
    { a: "client", b: "server" },
    { a: "server", b: "cache" },
    { a: "server", b: "db" },
  ],
  metricsSpec: [],
  learn: [
    "Separate what belongs on the Client (browser or app) from what must stay on the Server (rules, secrets, and Database)",
    "Walk all 6 phases of a web request: URL, DNS (Domain Name System), TCP (Transmission Control Protocol), TLS (Transport Layer Security), HTTP (Hypertext Transfer Protocol), and Rendering",
    "Pinpoint where latency goes and cut load time using a CDN (Content Delivery Network), Keep-Alive connection reuse, and caching",
    "Choose between Thin Client (SSR — Server-Side Rendering) vs Thick Client (CSR — Client-Side Rendering) and Pull vs Push (SSE — Server-Sent Events & WebSocket)",
    "Answer the classic “What happens when you type a URL?” interview question cleanly in 30–60 seconds",
  ],
  steps: [
    base({
      short: "Client vs Server",
      tag: "PROBLEM",
      title: "Two sides of every web request",
      scene: {
        kind: "cs-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Client vs Server",
        moments: [
          {
            label: "1 · Client",
            html: true,
            text:
              rpPill("Asks & draws · Untrusted", "info") +
              rpFlow("User clicks button", "Browser sends HTTP request & draws UI", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant diner reading the menu</b>: you decide what to order and enjoy the meal at your table, but you never walk into the kitchen to change prices or touch the pantry.",
              ) +
              rpCard(
                "what",
                "What the Client does",
                "The <b>Client</b> (a web browser or mobile app) sends <b>HTTP (Hypertext Transfer Protocol)</b> requests and renders <b>HTML (Hypertext Markup Language)</b>, <b>CSS (Cascading Style Sheets)</b>, and <b>JS (JavaScript)</b> into pixels on your screen. Pure <b>UI (User Interface)</b> jobs — like opening dropdowns, animating charts, or sorting 20 rows already on screen — run locally for instant feel.",
              ) +
              rpCard(
                "bad",
                "Golden rule: never trust the client",
                "Anyone can inspect or edit code running on their own laptop. Validate email formats on the client for instant feedback, but <b>never</b> trust client-sent checkout prices, permissions, or secret <b>API (Application Programming Interface)</b> keys.",
              ),
          },
          {
            label: "2 · Server",
            html: true,
            text:
              rpPill("Decides & protects · Trusted", "ok") +
              rpFlow("Request arrives at Server", "Verify auth → Query DB → Safe reply", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>restaurant kitchen and cashier</b>: it checks your order, looks up the real menu price, fetches ingredients from the locked pantry, and hands back the finished plate.",
              ) +
              rpCard(
                "what",
                "What the Server does",
                "The <b>Server</b> is the remote computer you control. It verifies who the user is, enforces permissions, calculates checkout totals, holds secret keys, and is the <b>only</b> layer allowed to talk to the <b>DB (Database)</b> or Cache.",
              ) +
              rpCard(
                "why",
                "Why this split powers every system",
                "Every large system design — from Instagram to Uber — is this exact Client–Server picture stretched out with more servers, caches, and databases behind the server boundary.",
              ),
          },
        ],
      },
      text: ["Click each side to compare what belongs on the Client (browser or phone) versus the trusted Server."],
      learned: 1,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Full Client–Server system diagram — start to finish",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.86,
      show: ["client", "dns", "server", "cache", "db"],
      flows: [
        { from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.48, label: "where is it?", labelIcon: "globe" },
        { from: "client", to: "server", kind: "request", count: 2, speed: 0.42, label: "request" },
        { from: "server", to: "cache", kind: "lookup", count: 1, speed: 0.5 },
        { from: "server", to: "db", kind: "request", count: 1, speed: 0.4 },
        { from: "server", to: "client", kind: "response", count: 1, speed: 0.42 },
      ],
      badges: {
        client: { text: "shows the page", icon: "browser" },
        server: { text: "rules + data", icon: "server" },
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Client–Server Full Cycle — Browser to Database & Back",
        subtitle: "Watch the complete picture first, then inspect each building block one by one",
        chain: ["Browser", "DNS", "Web Server", "Cache (Redis)", "Database", "Reply"],
        items: [
          {
            badge: "1",
            label: "Browser (Client)",
            detail: "Sends requests from the user's device and paints HTML/CSS/JS pixels — never talks straight to the database.",
            tone: "info",
          },
          {
            badge: "2",
            label: "DNS (Domain Name System)",
            detail: "Translates a human name like example.com into the Web Server's IP (Internet Protocol) address.",
            tone: "warn",
          },
          {
            badge: "3",
            label: "Web Server (Rules + Data)",
            detail: "Checks login and permissions, runs business rules, and chooses whether to read Cache or Database.",
            tone: "ok",
          },
          {
            badge: "4",
            label: "Cache & Database",
            detail: "Cache (Redis) returns hot reads in ~1 ms from RAM; Database persists durable rows safely on disk.",
            tone: "info",
          },
        ],
      },
      focus: [
        {
          id: "all",
          label: "1 · Full Diagram",
          html: true,
          view: {
            explains: "server",
            show: ["client", "dns", "server", "cache", "db"],
            flows: [
              { from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.48, label: "where is it?", labelIcon: "globe" },
              { from: "client", to: "server", kind: "request", count: 2, speed: 0.42, label: "request" },
              { from: "server", to: "cache", kind: "lookup", count: 1, speed: 0.5 },
              { from: "server", to: "db", kind: "request", count: 1, speed: 0.4 },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.42 },
            ],
            badges: {
              client: { text: "shows the page", icon: "browser" },
              server: { text: "rules + data", icon: "server" },
            },
          },
          text:
            rpPill("Live blueprint · Full cycle", "ok") +
            rpFlow("Browser → DNS → Web Server", "Cache / DB → Reply back to Browser", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "One complete trip to a <b>restaurant</b>: check the map for the address (<b>DNS</b>), place your order at the counter (<b>Web Server</b>), grab a ready meal (<b>Cache</b>) or cook from the pantry (<b>Database</b>), and serve your table (<b>Browser</b>).",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Click <b>Next point →</b> (or any pill below) to inspect each box one by one — <b>Browser</b>, <b>DNS</b>, <b>Web Server</b>, <b>Cache</b>, and <b>Database</b> — and see exactly why each piece exists.",
            ),
        },
        {
          id: "client",
          label: "2 · Browser",
          html: true,
          view: {
            explains: "client",
            show: ["client", "dns", "server"],
            flows: [
              { from: "client", to: "server", kind: "request", count: 2, speed: 0.42, label: "request" },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.42 },
            ],
            badges: {
              client: { text: "shows the page", icon: "browser" },
            },
          },
          text:
            rpPill("Client · Same country", "info") +
            rpFlow("User taps link", "Browser asks Web Server & paints UI", "info") +
            rpCard(
              "tip",
              "Think of it like…",
              "Your <b>table in the dining room</b>: you read the menu, press the bell, and enjoy the dish — you never step into the kitchen.",
            ) +
            rpCard(
              "why",
              "Why we keep it separate",
              "The browser runs on the user's device and shows <b>rules + data</b> returned by the server. Keeping it separate means anyone can inspect their laptop without leaking database passwords or secrets.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Distance matters: a user in the <b>same country</b> gets fast round trips (~20 ms), while a user on another continent waits much longer unless you add edge servers.",
            ),
        },
        {
          id: "dns",
          label: "3 · DNS",
          html: true,
          view: {
            explains: "dns",
            show: ["client", "dns"],
            flows: [
              { from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "where is it?", labelIcon: "globe" },
            ],
            badges: {
              dns: { text: "name → IP address", icon: "globe" },
            },
          },
          text:
            rpPill("Lookup · Phonebook", "warn") +
            rpFlow("example.com", "93.184.216.34 (IP address)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Your phone's <b>Contacts app</b>: you tap a friendly name instead of memorizing a long number.",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "<b>DNS (Domain Name System)</b> turns readable URLs into the server's <b>IP (Internet Protocol)</b> address so you can swap or move servers behind the scenes without telling users.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Adds a lookup hop on a cold visit — caching answers for a <b>TTL (Time To Live)</b> makes repeat visits nearly instant.",
            ),
        },
        {
          id: "server",
          label: "4 · Web Server",
          html: true,
          view: {
            explains: "server",
            show: ["client", "server", "db"],
            flows: [
              { from: "client", to: "server", kind: "request", count: 1, speed: 0.45, label: "GET /orders" },
              { from: "server", to: "db", kind: "request", count: 1, speed: 0.4 },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.45 },
            ],
            badges: {
              server: { text: "rules + data", icon: "server" },
            },
          },
          text:
            rpPill("Trusted brain · Rules + data", "ok") +
            rpFlow("Check user & rules", "Read/write data → Send 200 OK", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>head chef & cashier</b>: verifies your order, checks permissions, computes the real price, and decides which station to ask.",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "Centralizes all security checks, secret <b>API (Application Programming Interface)</b> keys, and business logic in one trusted place you control.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "A single Web Server hits <b>CPU (Central Processing Unit)</b> and memory limits under heavy traffic — add a Load Balancer and multiple copies to scale out.",
            ),
        },
        {
          id: "cache",
          label: "5 · Cache",
          html: true,
          view: {
            explains: "cache",
            show: ["client", "server", "cache"],
            flows: [
              { from: "client", to: "server", kind: "request", count: 1, speed: 0.45 },
              { from: "server", to: "cache", kind: "lookup", count: 1, speed: 0.55, label: "RAM hit" },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.48 },
            ],
            badges: {
              cache: { text: "~1 ms in RAM", tone: "good", icon: "key" },
            },
          },
          text:
            rpPill("Fast shelf · Redis RAM", "info") +
            rpFlow("Popular data requested", "Served from RAM in ~1 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Keeping the <b>most-ordered drinks right on the front counter</b> so staff don't walk to the back pantry every single time.",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "An in-memory Cache (like <b>Redis</b>) stores hot answers in <b>RAM (Random Access Memory)</b> — dramatically faster than hitting disk and saves the Database from repeating identical queries.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Cached copies can go stale when data updates, so always expire them with a timer or clear them on write.",
            ),
        },
        {
          id: "db",
          label: "6 · Database",
          html: true,
          view: {
            explains: "db",
            show: ["server", "db"],
            flows: [
              { from: "server", to: "db", kind: "request", count: 1, speed: 0.4, label: "save / read" },
            ],
            badges: {
              db: { text: "permanent disk", icon: "db" },
            },
          },
          text:
            rpPill("Source of truth · Durable", "warn") +
            rpFlow("Server writes order", "Saved safely to disk forever", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>locked pantry & ledger book</b>: even if the kitchen lights flicker and restart, every saved record is still safely written inside.",
            ) +
            rpCard(
              "why",
              "Why we added it",
              "The <b>DB (Database)</b> persists accounts, orders, and shared state durably on disk. Only the trusted Web Server connects to it directly.",
            ) +
            rpCard(
              "bad",
              "Drawback / Watch out",
              "Disk reads are slower (~10 ms+) than RAM (~1 ms) and harder to scale than stateless servers — pair it with a Cache and indexes.",
            ),
        },
      ],
      text: ["Start with the full Client–Server picture, then click each component pill to inspect how it fits into every request."],
      learned: 2,
    }),

    base({
      short: "Request Lifecycle",
      tag: "TECHNIQUE",
      title: "Six hops from pressing Enter to seeing the page",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-End Request Lifecycle (URL to Pixels)",
        subtitle: "Every hop a browser takes before and after the server builds your page",
        chain: [
          "1 · Type URL",
          "2 · DNS → IP",
          "3 · TCP + TLS",
          "4 · HTTP GET",
          "5 · Server + DB",
          "6 · Draw Page",
        ],
        items: [
          {
            label: "1 · Type URL (Uniform Resource Locator)",
            detail: "Browser parses protocol (HTTPS), domain (shop.com), and path (/orders).",
            tone: "info",
          },
          {
            label: "2 · Find IP via DNS (Domain Name System)",
            detail: "Translates shop.com into a numeric IP (Internet Protocol) address, usually cached in 0–20 ms.",
            tone: "warn",
          },
          {
            label: "3 · Connect via TCP + TLS Handshakes",
            detail: "TCP (Transmission Control Protocol) opens a reliable pipe (1 trip) and TLS (Transport Layer Security) 1.3 encrypts it (1 trip).",
            tone: "warn",
          },
          {
            label: "4 · Send HTTP (Hypertext Transfer Protocol) Request",
            detail: "Browser sends GET /orders with headers and login cookies over the encrypted pipe.",
            tone: "info",
          },
          {
            label: "5 · Build Reply on Server & DB (Database)",
            detail: "Server checks auth, runs logic (~5 ms), reads Cache (~1 ms) or DB (~10 ms), and returns 200 OK + HTML.",
            tone: "ok",
          },
          {
            label: "6 · Draw Page & Fetch Assets",
            detail: "Browser renders HTML and downloads CSS, JS, and images — often from a nearby CDN (Content Delivery Network).",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "cs-lifecycle",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Request Lifecycle",
        moments: [
          {
            label: "1 · Type URL",
            html: true,
            text:
              rpPill("Phase 1 of 6 · Browser parses address", "info") +
              rpFlow("https://shop.com/orders", "HTTPS + shop.com + /orders", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing a <b>mailing address on an envelope</b>: before the mail carrier even picks it up, you separate the delivery method (registered mail), the building name (shop.com), and the apartment number (/orders).",
              ) +
              rpCard(
                "what",
                "Parsing the URL (Uniform Resource Locator)",
                "When you type a <b>URL (Uniform Resource Locator)</b> like <code>https://shop.com/orders</code>, the browser breaks it into three parts: the secure scheme <b>HTTPS (Hypertext Transfer Protocol Secure)</b>, the domain name (<code>shop.com</code>), and the requested path (<code>/orders</code>).",
              ) +
              rpCard(
                "why",
                "Zero network calls yet",
                "This parsing happens locally in microseconds — the browser has not even left your laptop yet.",
              ),
          },
          {
            label: "2 · Find IP",
            html: true,
            text:
              rpPill("Phase 2 of 6 · Phonebook lookup", "warn") +
              rpFlow("shop.com", "DNS → 93.184.216.34 (0–20 ms)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Looking up a friend's <b>phone number in your contacts</b> before dialing: humans remember names like <code>shop.com</code>, while internet routers only dial numeric addresses.",
              ) +
              rpCard(
                "what",
                "DNS (Domain Name System) to IP (Internet Protocol)",
                "The browser asks a <b>DNS (Domain Name System)</b> resolver for the server's <b>IP (Internet Protocol)</b> address (for example, <code>93.184.216.34</code>). Because DNS answers are cached in your browser, operating system, and local resolver, this step usually takes just <b>0–20 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Interview bonus",
                "Mention that DNS caching at multiple layers is why repeat visits skip a slow worldwide lookup.",
              ),
          },
          {
            label: "3 · Connect",
            html: true,
            text:
              rpPill("Phase 3 of 6 · 2 round trips before data", "warn") +
              rpFlow("TCP (SYN/SYN-ACK/ACK) + TLS 1.3", "Reliable encrypted pipe", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a bank: first you say <b>“Hello, can you hear me?”</b> so the line is confirmed (TCP), then you <b>verify identity and agree on a secret code</b> (TLS) before sharing your account number.",
              ) +
              rpCard(
                "what",
                "TCP (Transmission Control Protocol) + TLS (Transport Layer Security)",
                "First, a <b>TCP (Transmission Control Protocol)</b> 3-way handshake (<code>SYN → SYN-ACK → ACK</code>) opens a reliable connection (<b>1 full round trip</b>). Next, for <b>HTTPS (Hypertext Transfer Protocol Secure)</b>, <b>TLS (Transport Layer Security)</b> 1.3 checks the server's certificate and agrees on encryption keys (<b>1 more round trip</b>).",
              ) +
              rpCard(
                "why",
                "Why distance hurts here",
                "Two full round trips happen before a single byte of your webpage is even requested! That is why keeping connections alive (Keep-Alive) saves huge time.",
              ),
          },
          {
            label: "4 · Send Request",
            html: true,
            text:
              rpPill("Phase 4 of 6 · First real app bytes", "info") +
              rpFlow("GET /orders + Headers + Cookies", "Travels over encrypted pipe", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing your <b>written order slip and membership card</b> across the counter once the cashier is ready to listen.",
              ) +
              rpCard(
                "what",
                "HTTP (Hypertext Transfer Protocol) Request",
                "Only now does the browser send the <b>HTTP (Hypertext Transfer Protocol)</b> request: a method (like <code>GET</code> to read or <code>POST</code> to create), the path (<code>/orders</code>), headers (device &amp; language), and session cookies proving who is logged in.",
              ) +
              rpCard(
                "good",
                "Idempotency quick check",
                "<code>GET</code>, <code>PUT</code>, and <code>DELETE</code> are <b>idempotent</b> (safe to retry if the network blips). <code>POST</code> is not — retrying a payment <code>POST</code> without an idempotency key could charge a card twice!",
              ),
          },
          {
            label: "5 · Build Reply",
            html: true,
            text:
              rpPill("Phase 5 of 6 · Fast server work (~15 ms)", "ok") +
              rpFlow("Server (~5 ms) + DB (~10 ms)", "200 OK + HTML payload", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The kitchen checking your VIP badge, grabbing your saved order from the fridge (cache) or pantry (database), and plating it in seconds.",
              ) +
              rpCard(
                "what",
                "Inside the Server & DB (Database)",
                "The server parses the request, checks auth and permissions (~<b>5 ms</b> illustrative), and fetches data from an in-memory cache (~<b>1 ms</b>) or the <b>DB (Database)</b> (~<b>10 ms</b>). It packs a status code — <code>2xx</code> success (<code>200 OK</code>), <code>3xx</code> redirect, <code>4xx</code> client error, or <code>5xx</code> server error — plus the response body.",
              ) +
              rpCard(
                "why",
                "Surprise for beginners",
                "In an illustrative local request, server + database work takes just <b>15 ms</b>, while network round trips take <b>80 ms</b>. Most latency is travel time, not CPU!",
              ),
          },
          {
            label: "6 · Draw Page",
            html: true,
            text:
              rpPill("Phase 6 of 6 · Pixels on screen", "ok") +
              rpFlow("200 OK + HTML", "Render + fetch CSS, JS, images (CDN)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Receiving the <b>blueprint of a room</b> first, then quickly pulling furniture and paint from the closest neighborhood warehouse instead of shipping them across the ocean.",
              ) +
              rpCard(
                "what",
                "Rendering & CDN (Content Delivery Network) Assets",
                "The browser reads the returned <b>HTML (Hypertext Markup Language)</b>, builds the page structure, and fires parallel requests for <b>CSS (Cascading Style Sheets)</b>, <b>JS (JavaScript)</b>, and images — usually served from a nearby <b>CDN (Content Delivery Network)</b> edge node.",
              ) +
              rpCard(
                "good",
                "HTTP/2 bonus",
                "Modern <b>HTTP/2</b> multiplexes many asset requests at once over the single open connection you already established.",
              ),
          },
        ],
      },
      text: ["Step through all 6 phases of a single web request from URL to rendered pixels."],
      learned: 2,
    }),

    base({
      short: "Where Time Goes",
      tag: "TECHNIQUE",
      title: "Where the time goes — and the 3 levers that cut it",
      flowOverview: {
        buttonLabel: "View latency levers",
        title: "Where Request Time Goes (4 Illustrative Scenarios)",
        subtitle: "Compare how distance, Keep-Alive reuse, and caching change total page time",
        chain: [
          "Nearby (95 ms)",
          "Far Away (485 ms)",
          "Reuse Pipe (165 ms)",
          "Cached (86 ms)",
        ],
        items: [
          {
            label: "1 · Nearby Baseline (95 ms)",
            detail: "Same country (20 ms RTT): DNS 20 + TCP 20 + TLS 20 + HTTP 20 + Server 5 + DB 10 = 95 ms.",
            tone: "ok",
          },
          {
            label: "2 · Far Away User (485 ms)",
            detail: "Cross-continent (150 ms RTT): DNS 20 + TCP 150 + TLS 150 + HTTP 150 + Server 5 + DB 10 = 485 ms.",
            tone: "bad",
          },
          {
            label: "3 · Reuse Pipe via Keep-Alive (165 ms)",
            detail: "Same 150 ms continent, reusing open connection: skips DNS, TCP, and TLS (saves 320 ms!).",
            tone: "warn",
          },
          {
            label: "4 · Cache Hit in RAM (86 ms)",
            detail: "Nearby user with Redis cache hit (1 ms instead of 10 ms DB query): 80 + 5 + 1 = 86 ms.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "cs-latency",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Where Time Goes",
        moments: [
          {
            label: "1 · Nearby (95 ms)",
            html: true,
            text:
              rpPill("Baseline · 95 ms total", "ok") +
              rpFlow("DNS 20 + TCP 20 + TLS 20 + HTTP 20 + App 5 + DB 10", "95 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Driving to a <b>coffee shop two blocks away</b>: walking in, ordering, paying, and grabbing your cup each take a tiny moment — 80% of the trip is walking back and forth, and only 15% is making the coffee.",
              ) +
              rpCard(
                "what",
                "Illustrative nearby breakdown",
                "With a nearby server (illustrative <b>20 ms RTT — Round-Trip Time</b>): <b>DNS (Domain Name System)</b> 20 ms + <b>TCP (Transmission Control Protocol)</b> 20 ms + <b>TLS (Transport Layer Security)</b> 20 ms + <b>HTTP (Hypertext Transfer Protocol)</b> 20 ms + Server work 5 ms + <b>DB (Database)</b> query 10 ms = <b>95 ms</b>.",
              ) +
              rpCard(
                "why",
                "Key insight",
                "Even on a fast local network, <b>80 ms out of 95 ms</b> is spent crossing the wire. Count round trips first!",
              ),
          },
          {
            label: "2 · Far Away (485 ms)",
            html: true,
            text:
              rpPill("Distance penalty · 485 ms total", "bad") +
              rpFlow("3 round trips × 150 ms RTT + DNS 20 + Work 15", "485 ms (5× slower!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>back-and-forth letter exchange across an ocean</b>: every extra “Are you ready?” letter adds another full week of waiting, even if the reply takes 5 minutes to write.",
              ) +
              rpCard(
                "what",
                "How distance multiplies every round trip",
                "Move the user to another continent (illustrative <b>150 ms RTT — Round-Trip Time</b>): local DNS stays 20 ms, server + DB stay 15 ms, but TCP (150) + TLS (150) + HTTP (150) balloon to <b>450 ms</b> — pushing total load from 95 ms to <b>485 ms</b>!",
              ) +
              rpCard(
                "good",
                "Lever 1: Move closer",
                "Serve static files from a nearby <b>CDN (Content Delivery Network)</b> and deploy app servers in multiple regions to cut RTT dramatically.",
              ),
          },
          {
            label: "3 · Reuse Pipe (165 ms)",
            html: true,
            text:
              rpPill("Lever 2 · Keep-Alive saves 320 ms", "warn") +
              rpFlow("Skip DNS + TCP + TLS on open pipe", "485 ms → 165 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Staying on the phone line</b> for your second question instead of hanging up, redialing the number, and re-verifying your security PIN every single time.",
              ) +
              rpCard(
                "what",
                "Connection Reuse (HTTP Keep-Alive & HTTP/2)",
                "For the same far-away user (<b>150 ms RTT</b>), reusing an already-open connection drops DNS, TCP, and TLS to <b>0 ms</b>! Only 1 HTTP round trip (150 ms) + server (5 ms) + DB (10 ms) remain = <b>165 ms</b> — saving <b>320 ms</b> immediately.",
              ) +
              rpCard(
                "why",
                "Why interviews love this",
                "Cutting 2 unnecessary handshakes often beats weeks of backend code micro-optimization.",
              ),
          },
          {
            label: "4 · Cached (86 ms)",
            html: true,
            text:
              rpPill("Lever 3 · Cache hit saves DB disk read", "ok") +
              rpFlow("DB query (10 ms) → RAM Cache hit (1 ms)", "95 ms → 86 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your <b>most-used recipe taped to the fridge door</b> instead of walking down to the basement storage room to look it up every time.",
              ) +
              rpCard(
                "what",
                "In-Memory Caching (Redis / Memcached)",
                "For a nearby user, serving the answer from an in-memory cache takes ~<b>1 ms</b> instead of a <b>10 ms</b> <b>DB (Database)</b> query: 20 + 20 + 20 + 20 + 5 + 1 = <b>86 ms</b>. Even better, caching protects your database from traffic spikes!",
              ) +
              rpCard(
                "good",
                "Remember the 3 speed levers",
                "1. <b>Be closer</b> (CDN &amp; regions) · 2. <b>Make fewer trips</b> (Keep-Alive, TLS 1.3, HTTP/2) · 3. <b>Fetch less</b> (Cache).",
              ),
          },
        ],
      },
      text: ["Compare the 4 illustrative timing waterfalls to see how distance, connection reuse, and caching reshape page load time."],
      learned: 3,
    }),

    base({
      short: "Client & Push",
      tag: "TECHNIQUE",
      title: "How much work runs on the client — and how the server pushes news",
      flowOverview: {
        buttonLabel: "View client & push patterns",
        title: "Client Work (Thin vs Thick) & Live Updates (Pull vs Push)",
        subtitle: "Pick where HTML is built and how live messages reach the browser",
        chain: [
          "Thin Client (SSR)",
          "Thick Client (CSR)",
          "Pull (Polling)",
          "Push (SSE / WS)",
        ],
        items: [
          {
            label: "1 · Thin Client / SSR (Server-Side Rendering)",
            detail: "Server sends ready-to-display HTML: fast first load, strong SEO, easy on slow phones.",
            tone: "ok",
          },
          {
            label: "2 · Thick Client / CSR (Client-Side Rendering)",
            detail: "Browser downloads JS app once, then fetches tiny JSON: instant clicks and offline support.",
            tone: "info",
          },
          {
            label: "3 · Pull (Short & Long Polling)",
            detail: "Client asks repeatedly over standard HTTP; simple, but short polling wastes empty requests.",
            tone: "warn",
          },
          {
            label: "4 · Push (SSE & WebSocket)",
            detail: "One persistent connection: SSE (Server-Sent Events) for 1-way feeds, WebSocket for 2-way chat.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "cs-thin-thick",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Client & Push",
        moments: [
          {
            label: "1 · Thin Client",
            html: true,
            text:
              rpPill("SSR · Server builds ready HTML", "ok") +
              rpFlow("Browser asks GET /blog", "Server sends finished HTML page", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Ordering a <b>ready-to-eat hot meal</b>: you open the box and start eating immediately, though every extra side dish requires another trip to the kitchen.",
              ) +
              rpCard(
                "what",
                "Thin Client & SSR (Server-Side Rendering)",
                "A <b>Thin Client</b> displays what the server sends. On the web, <b>SSR (Server-Side Rendering)</b> builds complete <b>HTML (Hypertext Markup Language)</b> on the server so the first page paints fast, search crawlers read it easily for <b>SEO (Search Engine Optimization)</b>, and weak phones do very little work.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Costs more server CPU and takes a full round trip on every new page click — best for blogs, news, and e-commerce pages.",
              ),
          },
          {
            label: "2 · Thick Client",
            html: true,
            text:
              rpPill("CSR · Browser runs the app", "info") +
              rpFlow("Download JS once", "Clicks fetch tiny JSON → Instant UI", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stocking a <b>mini kitchen in your apartment</b>: setting it up takes a little longer on day one, but after that you can whip up snacks in seconds without calling delivery.",
              ) +
              rpCard(
                "what",
                "Thick Client & CSR (Client-Side Rendering)",
                "A <b>Thick Client</b> runs the app locally using <b>JS (JavaScript)</b> or native mobile code and only asks the server for lightweight <b>JSON (JavaScript Object Notation)</b> data. First load is slower, but follow-up clicks feel instant and servers stay light.",
              ) +
              rpCard(
                "good",
                "Best of both worlds (Hydration)",
                "Most modern web apps render the first page with <b>SSR</b> for speed and SEO, then let the client take over for snappy clicks!",
              ),
          },
          {
            label: "3 · Pull",
            html: true,
            text:
              rpPill("HTTP Polling · Client asks repeatedly", "warn") +
              rpFlow("Client asks every 5s", "Server: No… No… No… Yes!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A kid in the back seat asking <b>“Are we there yet?”</b> every 5 seconds — simple to understand, but exhausting for the driver when the answer is usually “No.”",
              ) +
              rpCard(
                "what",
                "Short Polling vs Long Polling",
                "Standard <b>HTTP (Hypertext Transfer Protocol)</b> is request–response: the server cannot speak first. <b>Short polling</b> asks on a timer (easy, but creates many empty requests). <b>Long polling</b> asks once and the server holds the request open until news arrives, then reconnects.",
              ) +
              rpCard(
                "why",
                "When Pull is totally fine",
                "Nightly reports, weather widgets, or dashboards where a 10–30 second delay is completely acceptable.",
              ),
          },
          {
            label: "4 · Push",
            html: true,
            text:
              rpPill("SSE & WebSocket · Real-time open pipe", "ok") +
              rpFlow("1 persistent connection", "Server pushes instant live events", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Radio broadcast (SSE)</b> where only the station talks to listeners, versus a <b>walkie-talkie / phone call (WebSocket)</b> where both sides talk freely at any moment.",
              ) +
              rpCard(
                "what",
                "SSE (Server-Sent Events) vs WebSocket",
                "<b>SSE (Server-Sent Events)</b> keeps one open HTTP stream from server to client — ideal for one-way live scores, stock tickers, or notifications, and it auto-reconnects. <b>WebSocket</b> opens a two-way full-duplex pipe — ideal for live chat, collaborative docs, and multiplayer games.",
              ) +
              rpCard(
                "bad",
                "Scaling watch-out",
                "Persistent connections are stateful, so scaling WebSockets needs sticky routing or a Pub/Sub (Publish/Subscribe) layer behind your servers.",
              ),
          },
        ],
      },
      text: ["Explore Thin vs Thick Clients and Pull vs Push to see how modern apps balance speed, interactivity, and live updates."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right Client–Server pattern for 4 real apps",
      scene: {
        kind: "cs-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Choose",
        moments: [
          {
            label: "1 · Simple Blog",
            html: true,
            text:
              rpPill("Winner · Thin Client (SSR + CDN)", "ok") +
              rpFlow("Google visitor clicks article", "CDN serves ready HTML (< 90 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing out a <b>printed newspaper at the corner stand</b> — readers start reading in a split second without assembling anything first.",
              ) +
              rpCard(
                "good",
                "Why Thin / SSR + CDN wins",
                "Readers want instant text and search engines need readable <b>HTML (Hypertext Markup Language)</b> for <b>SEO (Search Engine Optimization)</b>. Caching server-rendered pages on a <b>CDN (Content Delivery Network)</b> keeps load times fast worldwide.",
              ) +
              rpCard(
                "bad",
                "When to switch later",
                "If you later add an interactive in-browser code playground inside blog posts, hydrate only that widget on the client.",
              ),
          },
          {
            label: "2 · Live Chat",
            html: true,
            text:
              rpPill("Winner · WebSocket Push", "ok") +
              rpFlow("Alice types → Server → Bob", "Two-way open pipe (instant)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>live two-way phone call</b> instead of mailing postcards back and forth every time someone says “Hey!”",
              ) +
              rpCard(
                "good",
                "Why WebSocket wins",
                "Both sender and receiver push messages constantly. One persistent <b>WebSocket</b> connection delivers messages in milliseconds without thousands of wasteful empty <b>HTTP (Hypertext Transfer Protocol)</b> polling calls.",
              ) +
              rpCard(
                "bad",
                "When to switch later",
                "For one-way read-only announcements or live sports tickers where users do not talk back, simpler <b>SSE (Server-Sent Events)</b> is easier to run.",
              ),
          },
          {
            label: "3 · Offline Maps",
            html: true,
            text:
              rpPill("Winner · Thick Client", "info") +
              rpFlow("Signal drops in tunnel", "Local app & tiles keep routing (0 ms)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Carrying a <b>downloaded road atlas on your dashboard</b> — even when cell towers disappear in a mountain tunnel, you still see every turn immediately.",
              ) +
              rpCard(
                "good",
                "Why Thick Client wins",
                "Downloading map tiles and routing code onto the device lets panning, zooming, and turn-by-turn guidance run with <b>0 ms</b> network latency — even completely offline.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Keep device storage and battery usage lean, and sync saved pins back to the server once connectivity returns.",
              ),
          },
          {
            label: "4 · Bank Ledger",
            html: true,
            text:
              rpPill("Winner · Strict Server-Only Trust", "warn") +
              rpFlow("Transfer $50 request", "HTTPS → Server Auth + DB + Idempotency Key", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a withdrawal slip to a <b>bank teller behind glass</b>: you can write any number you want on the slip, but the teller always checks your ID and real ledger balance before moving cash.",
              ) +
              rpCard(
                "good",
                "Why Server-Only Trust wins",
                "Prices, balances, permissions, and <b>DB (Database)</b> writes must run strictly on the server over <b>HTTPS (Hypertext Transfer Protocol Secure)</b>. Attach an <b>idempotency key</b> to <code>POST</code> transfers so network retries never double-charge.",
              ) +
              rpCard(
                "bad",
                "Never do this",
                "Never compute final checkout totals in browser <b>JS (JavaScript)</b> or ship secret payment <b>API (Application Programming Interface)</b> keys to the client.",
              ),
          },
        ],
      },
      text: ["Click each real-world app to see which Client–Server pattern wins and why."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Ace “What happens when you type a URL?” on the whiteboard",
      scene: {
        kind: "cs-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("3-Branch Whiteboard Strategy", "ok") +
              rpFlow("Client → Server Hub", "Lifecycle + Latency Levers + Client/Push", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving a <b>60-second movie trailer first</b>, then letting the interviewer pick which scene — DNS, TLS, Caching, or WebSockets — they want to zoom into.",
              ) +
              rpCard(
                "what",
                "How to structure your answer",
                "1. Separate <b>Client</b> (asks &amp; draws) from <b>Server</b> (trusted rules &amp; DB).<br/>2. Walk the 6 hops in exact order (URL → DNS → TCP → TLS → HTTP → Render).<br/>3. Name the 3 latency levers (CDN, Keep-Alive, Cache) and ask where they want to go deeper.",
              ) +
              rpCard(
                "good",
                "Up next in Fundamentals",
                "Next lesson: <b>DNS (Domain Name System)</b> — how a domain name becomes an IP address and why it is cached at every layer.",
              ),
          },
          {
            label: "Q1 · Lifecycle",
            html: true,
            text:
              rpPill("Q1 · Hop-by-hop walkthrough", "info") +
              rpFlow("URL → DNS → TCP → TLS → HTTP", "Server/DB → 200 OK → Render", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>6-stop relay race</b>: name each runner in order and drop one concrete optimization (like DNS cache or TLS 1.3) at every handoff.",
              ) +
              rpCard(
                "what",
                "Exact sequence to speak aloud",
                "<b>DNS (Domain Name System)</b> resolves the <b>IP (Internet Protocol)</b> address → <b>TCP (Transmission Control Protocol)</b> handshake opens the pipe → <b>TLS (Transport Layer Security)</b> 1.3 encrypts it → <b>HTTP (Hypertext Transfer Protocol)</b> GET hits the server &amp; <b>DB (Database)</b> → browser renders <b>HTML (Hypertext Markup Language)</b> and fetches assets from a <b>CDN (Content Delivery Network)</b>.",
              ) +
              rpCard(
                "bad",
                "Common mistake",
                "Jumping straight from “browser sends HTTP” to “database replies” while skipping DNS, TCP, and TLS handshakes.",
              ),
          },
          {
            label: "Q2 · Latency",
            html: true,
            text:
              rpPill("Q2 · Where time actually goes", "warn") +
              rpFlow("Network trips > Server CPU", "CDN + Keep-Alive + Cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shipping a package across continents: making the warehouse pack 2 seconds faster barely helps if the ship still makes <b>three ocean crossings</b>.",
              ) +
              rpCard(
                "what",
                "The 3 speed levers to name",
                "Point out that network round trips dominate latency, then list: <b>1) Be closer</b> via a <b>CDN (Content Delivery Network)</b> or regional servers, <b>2) Cut round trips</b> via HTTP Keep-Alive, HTTP/2, and TLS 1.3, and <b>3) Fetch less</b> via in-memory caching (~1 ms vs ~10 ms DB query).",
              ) +
              rpCard(
                "good",
                "Senior signal",
                "Saying “reusing the connection removes DNS, TCP, and TLS round trips” immediately shows practical networking depth.",
              ),
          },
          {
            label: "Q3 · Thin vs Thick",
            html: true,
            text:
              rpPill("Q3 · Where UI work runs", "info") +
              rpFlow("Content site → SSR", "Interactive / offline app → CSR", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing between a <b>ready-made meal (SSR)</b> for instant first bite versus a <b>stocked kitchen (CSR)</b> for fast repeat cooking.",
              ) +
              rpCard(
                "what",
                "Clean trade-off to state",
                "<b>Thin Client / SSR (Server-Side Rendering)</b> gives fast first paint, strong <b>SEO (Search Engine Optimization)</b>, and works well on slow phones. <b>Thick Client / CSR (Client-Side Rendering)</b> gives instant follow-up clicks and offline capability. Many apps combine both via hydration.",
              ) +
              rpCard(
                "bad",
                "Trust reminder",
                "Whether Thin or Thick, never trust client-submitted prices, roles, or permissions — always verify on the server.",
              ),
          },
          {
            label: "Q4 · Pull vs Push",
            html: true,
            text:
              rpPill("Q4 · Real-time updates", "ok") +
              rpFlow("1-way live → SSE", "2-way live → WebSocket", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Matching the tool to the conversation: <b>check mailbox later (Polling)</b>, <b>listen to live radio (SSE)</b>, or <b>open a phone call (WebSocket)</b>.",
              ) +
              rpCard(
                "what",
                "Exact rule to quote",
                "Use <b>Polling</b> when a few seconds of delay is fine (reports), <b>SSE (Server-Sent Events)</b> for one-way server-to-client feeds (live scores, stock tickers), and <b>WebSocket</b> for two-way real-time interaction (chat, multiplayer games).",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Do not suggest 1-second HTTP polling for a million-user chat app — it floods servers with empty requests.",
              ),
          },
        ],
      },
      text: ["Practice the 3-branch whiteboard, click any Q&A tab, and copy the 30-second answer to rehearse aloud."],
      learned: 5,
    }),
  ],
};
