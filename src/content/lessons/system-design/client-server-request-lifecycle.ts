import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";
import { clientServerView } from "@/components/lessons/rules/client-server";

/*
 * Client–Server & Request Lifecycle (FND). One page request from a browser, end to end.
 * Engines per step: 1 diagram · 2 diagram + tap targets (one phase at a time) · 3 diagram
 * · 4 diagram + Try It (rules: client-server) · 5 comparison · 6 sort · 7 pick · 8 flip · 9 columns · 10 columns.
 * Coverage: client and server roles · DNS, TCP, TLS, HTTP · server work and data · where latency goes
 * · thin vs thick client, SSR vs CSR · what runs where · pull vs push · status codes and methods · the interview answer.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const UNKNOWN: LessonStep["metrics"] = { total: ["?", "warn"], rtt: ["?", "warn"], trips: ["?", "warn"], data: ["?", "warn"] };
const KNOWN: LessonStep["metrics"] = { total: ["95 ms", "good"], rtt: ["20 ms", "good"], trips: ["3", "warn"], data: ["10 ms"] };

/** Step 6: work to place on the client or the server. Exported for the checks. */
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
  subtitle: "What happens between typing a URL and seeing the page, and where the time goes.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "client", label: "Browser", caption: "same country", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "dns", label: "DNS", sub: "resolver", shape: "hex", color: "dns", icon: "globe", u: 0, v: -3, size: 0.9 },
    { id: "server", label: "Web\nServer", shape: "hex", color: "server", icon: "server", u: 10, v: 4, size: 1.0 },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 10, v: -3, size: 0.9 },
    { id: "db", label: "Database", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 1.0 },
  ],
  links: [
    { a: "client", b: "dns" },
    { a: "client", b: "server" },
    { a: "server", b: "cache" },
    { a: "server", b: "db" },
  ],
  metricsSpec: [
    { id: "total", label: "Page time", icon: "timer" },
    { id: "rtt", label: "Round trip", icon: "activity" },
    { id: "trips", label: "Round trips", icon: "gauge" },
    { id: "data", label: "Data fetch", icon: "server" },
  ],
  config: {
    rules: "client-server",
    controls: [
      { id: "far", kind: "toggle", label: "Far away user", help: "User on another continent: 150 ms per round trip, not 20." },
      { id: "reuse", kind: "toggle", label: "Reuse connection", help: "Keep-alive: the second request skips DNS, TCP and TLS." },
      { id: "cache", kind: "toggle", label: "Cache hit", help: "The answer is already in memory." },
    ],
  },
  learn: [
    "Say what a client and a server each do",
    "Walk one request: DNS, TCP, TLS, HTTP",
    "Find where the time goes, and what cuts it",
    "Choose what runs on the client and what on the server",
    "Pick polling, long polling, SSE or WebSocket",
    "Answer “what happens when you type a URL” in 60 seconds",
  ],
  steps: [
    base({
      short: "Roles",
      tag: "PROBLEM",
      title: "Two sides of every request",
      text: [
        "The <b>client</b> (a browser or an app) asks. The <b>server</b> answers. The client never touches the database: it only talks to the server.",
        "Every system you design is this picture, stretched: more servers, more data stores, more hops in between.",
      ],
      show: ["client", "server", "db"],
      flows: [
        { from: "client", to: "server", kind: "request", count: 2, speed: 0.4, label: "request" },
        { from: "server", to: "db", kind: "request", count: 1, speed: 0.4 },
        { from: "server", to: "client", kind: "response", count: 1, speed: 0.4 },
      ],
      badges: {
        client: { text: "shows the page", icon: "browser" },
        server: { text: "rules + data", icon: "server" },
      },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "Why the split",
        text: "The server is the one place you control. Secrets, permissions and shared data live there; the client can be edited by anyone.",
      },
      learned: 1,
    }),
    base({
      short: "Lifecycle",
      tag: "TECHNIQUE",
      title: "Before a single byte of the page",
      text: [
        "Typing a URL starts four phases. Three of them happen before the browser even asks for the page.",
        "Tap each phase to see what crosses the wire.",
      ],
      show: ["client", "dns", "server"],
      flows: [{ from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "where is it?", labelIcon: "globe" }],
      badges: { dns: { text: "name → IP address", icon: "globe" } },
      focus: [
        {
          id: "dns",
          label: "1 · DNS",
          view: {
            flows: [
              { from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "where is it?", labelIcon: "globe" },
            ],
            badges: { dns: { text: "name → IP address", icon: "globe" } },
          },
          text: "The browser asks a DNS resolver for the server's IP address. Usually cached, so often 0–20 ms.",
        },
        {
          id: "tcp",
          label: "2 · TCP",
          view: {
            flows: [
              { from: "client", to: "server", kind: "request", count: 1, speed: 0.45, label: "SYN" },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.45 },
            ],
            badges: { server: { text: "1 round trip", tone: "warn", icon: "route" } },
          },
          text: "A handshake opens a reliable connection: SYN, SYN-ACK, ACK. One full round trip before any data.",
        },
        {
          id: "tls",
          label: "3 · TLS",
          view: {
            flows: [
              { from: "client", to: "server", kind: "request", count: 1, speed: 0.45, label: "hello + keys" },
              { from: "server", to: "client", kind: "response", count: 1, speed: 0.45 },
            ],
            badges: { server: { text: "1 more round trip", tone: "warn", icon: "key" } },
          },
          text: "For HTTPS, client and server agree on keys and the server proves who it is. TLS 1.3 needs one round trip.",
        },
        {
          id: "http",
          label: "4 · HTTP",
          view: {
            flows: [
              { from: "client", to: "server", kind: "request", count: 1, speed: 0.45, label: "GET /" },
              { from: "server", to: "client", kind: "response", count: 2, speed: 0.45 },
            ],
            badges: { server: { text: "200 OK + HTML", tone: "good", icon: "browser" } },
          },
          text: "Only now the browser sends GET / and the server replies with a status code, headers and the HTML.",
        },
      ],
      metrics: UNKNOWN,
      note: {
        type: "tip",
        title: "Count round trips",
        text: "DNS, TCP and TLS are mostly waiting for the network. That's why the distance to the user matters so much.",
      },
      learned: 2,
    }),
    base({
      short: "Server side",
      tag: "TECHNIQUE",
      title: "Inside the server: a few milliseconds",
      text: [
        "The request arrives. The server parses it, checks who the user is, runs the logic and asks the database for data.",
        "Then it builds the response and sends it back. The browser renders the HTML and fetches the CSS, JS and images it lists.",
      ],
      show: ["client", "server", "db"],
      flows: [
        { from: "client", to: "server", kind: "request", count: 1, speed: 0.45, label: "GET /orders" },
        { from: "server", to: "db", kind: "request", count: 2, speed: 0.4, label: "SELECT" },
        { from: "server", to: "client", kind: "response", count: 2, speed: 0.4 },
      ],
      badges: {
        server: { text: "parse · auth · logic: 5 ms", icon: "cpu" },
        db: { text: "query: 10 ms", icon: "db" },
        client: { text: "render + fetch assets", icon: "browser" },
      },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "The network is usually the cost",
        text: "15 ms of server work vs 60 ms of round trips. Most of a page's time is spent travelling, not computing.",
      },
      learned: 2,
    }),
    clientServerView(
      base({
        short: "Where time goes",
        tag: "TECHNIQUE",
        title: "Where the time goes",
        text: [
          "Near the user: DNS 20 + TCP 20 + TLS 20 + request 20 + server 5 + database 10 = <b>95 ms</b>.",
          "Flip the switches. Distance multiplies every round trip; reusing the connection removes three of them; a cache shaves the data fetch.",
        ],
        config: { set: {}, try: { control: "far", text: "Move the user to another continent. Then reuse the connection." } },
        metrics: UNKNOWN,
        note: {
          type: "tip",
          title: "The three big levers",
          text: "Be closer (CDN, more regions), make fewer round trips (keep-alive, HTTP/2, TLS 1.3), and fetch less (cache).",
        },
        learned: 3,
      }),
      { far: false, reuse: false, cache: false },
    ),
    base({
      short: "Thin vs thick",
      tag: "TECHNIQUE",
      title: "How much work does the client do?",
      text: [
        "A <b>thin</b> client shows what the server sends. A <b>thick</b> client runs the app itself and only asks the server for data.",
        "On the web this is <b>server-rendered</b> (HTML from the server) vs <b>client-rendered</b> (JavaScript builds the page).",
        "Tap <b>Next point</b> above the table to compare them one difference at a time.",
      ],
      board: {
        mode: "columns",
        prompt: "Server-rendered vs client-rendered",
        compare: {
          rows: ["First page", "Next clicks", "SEO", "Server load", "Works on slow phones", "Good for"],
          reveal: true,
          guided: true,
          notes: [
            "The server sends a finished page, so the user sees it at once. A client-rendered app first downloads its JavaScript, then fetches the data, then draws the page.",
            "Server-rendered: every click asks the server for a whole new page. Client-rendered: the app is already loaded, so a click only fetches a little data.",
            "Search engines read HTML. A server-rendered page is ready to read; a client-rendered one needs extra work (pre-rendering) before crawlers see the content.",
            "Server-rendered means the server builds HTML for every visit, which costs CPU. Client-rendered servers only send JSON; the browser does the drawing.",
            "Building the page on the server spares weak phones. Client-rendered apps make the phone run a lot of JavaScript, which can feel slow.",
            "Pages people find and read (shops, news, blogs) favour the server. Apps people stay in and click around (dashboards, editors, chat) favour the client.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Server-rendered</b>: fast first page, good SEO, works on slow phones; costs server CPU and a round trip per click. Pick it for content sites.",
              "<b>Client-rendered</b>: slower first load, then instant clicks and a light server; needs extra work for SEO. Pick it for apps users stay in.",
              "<b>Best of both</b>: render the first page on the server, then let the client take over (hydration). That is what most modern apps do.",
            ],
          },
        },
        columns: [
          { id: "ssr", label: "Server-rendered" },
          { id: "csr", label: "Client-rendered" },
        ],
        cards: [
          { id: "s1", text: "Fast: HTML arrives ready", col: "ssr", tone: "good" },
          { id: "s2", text: "A full round trip each time", col: "ssr", tone: "warn" },
          { id: "s3", text: "Easy: crawlers see the HTML", col: "ssr", tone: "good" },
          { id: "s4", text: "Higher: it builds every page", col: "ssr", tone: "warn" },
          { id: "s5", text: "Yes", col: "ssr", tone: "good" },
          { id: "s6", text: "Shops, news, blogs", col: "ssr" },
          { id: "c1", text: "Slower: download JS, then data", col: "csr", tone: "warn" },
          { id: "c2", text: "Instant: only data moves", col: "csr", tone: "good" },
          { id: "c3", text: "Harder: needs extra work", col: "csr", tone: "warn" },
          { id: "c4", text: "Lower: it only sends JSON", col: "csr", tone: "good" },
          { id: "c5", text: "Can be heavy", col: "csr", tone: "warn" },
          { id: "c6", text: "Dashboards, editors, chat", col: "csr" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "insight",
        title: "Most apps mix both",
        text: "Render the first page on the server for speed and SEO, then let the client take over for later clicks.",
      },
      learned: 3,
    }),
    base({
      short: "What runs where",
      tag: "TECHNIQUE",
      title: "Client or server?",
      text: [
        "The rule: anything about <b>trust</b> or <b>shared data</b> runs on the server. Anything about <b>feel</b> can run on the client.",
        "Sort each job.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a job, then tap where it runs",
        columns: [
          { id: "client", label: "Client", tone: "good" },
          { id: "server", label: "Server", tone: "warn" },
        ],
        cards: WHERE_CARDS,
      },
      metrics: KNOWN,
      note: {
        type: "warn",
        title: "Never trust the client",
        text: "Validate on the client for speed, and again on the server for safety. Anyone can send any request.",
      },
      learned: 4,
    }),
    base({
      short: "Pull or push",
      tag: "TECHNIQUE",
      title: "When the server has news",
      text: [
        "HTTP is request–response: the server can only answer. For live updates (chat, prices, notifications) you need another pattern.",
        "Pick one to see what it costs.",
      ],
      board: {
        mode: "pick",
        prompt: "How does the client hear about new messages?",
        start: "poll",
        options: [
          {
            id: "poll",
            label: "Polling",
            rows: [
              ["How", "Ask every few seconds"],
              ["Delay", "Up to the interval", "warn"],
              ["Server cost", "Many empty requests", "bad"],
              ["Fits", "Reports, slow-changing data", "good"],
            ],
            verdict: "Simplest. Fine when a few seconds' delay is okay.",
          },
          {
            id: "long",
            label: "Long polling",
            rows: [
              ["How", "Ask, server holds until news"],
              ["Delay", "Low", "good"],
              ["Server cost", "One open request per user", "warn"],
              ["Fits", "Notifications, fallback", "good"],
            ],
            verdict: "Near real time with plain HTTP. Reconnects after every message.",
          },
          {
            id: "sse",
            label: "Server-Sent Events",
            rows: [
              ["How", "One open stream, server → client"],
              ["Delay", "Low", "good"],
              ["Server cost", "One open connection per user", "warn"],
              ["Fits", "Live scores, prices, feeds", "good"],
            ],
            verdict: "Best when only the server talks. Reconnects on its own.",
          },
          {
            id: "ws",
            label: "WebSocket",
            rows: [
              ["How", "One open two-way connection"],
              ["Delay", "Lowest", "good"],
              ["Server cost", "Stateful: harder to scale", "warn"],
              ["Fits", "Chat, games, collaboration", "good"],
            ],
            verdict: "Both sides talk freely. Needs sticky routing or a pub/sub layer behind it.",
          },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Say the trade-off",
        text: "“Chat needs two-way, so WebSocket; a stock ticker is one-way, so SSE; a nightly report just polls.”",
      },
      learned: 5,
    }),
    base({
      short: "Facts",
      tag: "TECHNIQUE",
      title: "Facts interviewers expect",
      text: ["Short answers you should have ready.", "Tap each card to check yourself."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          { id: "2xx", text: "2xx", sub: "status codes", back: "Success. 200 OK, 201 Created, 204 No Content." },
          {
            id: "3xx",
            text: "3xx",
            sub: "status codes",
            back: "Go elsewhere. 301 moved for good, 302 for now, 304 use your copy.",
          },
          {
            id: "4xx",
            text: "4xx",
            sub: "status codes",
            back: "Client's fault. 400 bad request, 401 who are you, 403 not allowed, 404, 429 too many.",
          },
          {
            id: "5xx",
            text: "5xx",
            sub: "status codes",
            back: "Server's fault. 500 bug, 502/504 upstream failed or timed out, 503 overloaded.",
          },
          {
            id: "idem",
            text: "Idempotent methods",
            sub: "safe to retry?",
            back: "GET, PUT, DELETE: repeating gives the same result. POST is not: retry may duplicate.",
          },
          {
            id: "ka",
            text: "Keep-alive",
            sub: "what does it save?",
            back: "Reuses the TCP + TLS connection: later requests skip 2–3 round trips.",
          },
          {
            id: "rtt",
            text: "Round trip",
            sub: "near vs far",
            back: "Same region ≈ 1–20 ms. Across a continent ≈ 50–100 ms. Across the world ≈ 150–300 ms.",
          },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "insight",
        title: "Why idempotency matters",
        text: "Networks fail mid-request. If the client retries, an idempotent call is harmless; a POST might charge a card twice.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "SOLUTION",
      title: "“What happens when you type a URL?” in 60 seconds",
      text: [
        "Walk the path in order, one sentence per hop, and name a number or an optimisation at each.",
        "Reveal one line at a time and say it before it appears.",
      ],
      board: {
        mode: "columns",
        prompt: "The answer, hop by hop",
        compare: {
          rows: ["DNS", "TCP", "TLS", "HTTP", "Server", "Response"],
          reveal: true,
          guided: true,
          notes: [
            "First the browser turns the name into an IP address. Usually it's already cached in the browser, OS or resolver.",
            "Then a TCP handshake opens a connection: one round trip, which keep-alive lets you reuse.",
            "Next TLS agrees keys and checks the certificate; TLS 1.3 needs one round trip.",
            "Now the GET request goes out with headers and cookies; HTTP/2 can carry many requests on one connection.",
            "The load balancer passes it to an app server, which reads from a cache (~1 ms) or the database (~10 ms).",
            "The server returns a status and HTML; the browser draws it and fetches images and scripts, often from a CDN.",
          ],
          summary: {
            title: "The full 60-second answer",
            points: [
              "DNS → TCP → TLS → HTTP request → load balancer → app → cache or DB → response → render.",
              "Each network step is a round trip, so distance and the number of trips decide the speed.",
              "Speed-ups to mention: DNS caching, keep-alive, TLS 1.3, HTTP/2, caches and a CDN.",
              "Then ask which part they want in detail.",
            ],
          },
        },
        columns: [
          { id: "what", label: "What happens" },
          { id: "plus", label: "Bonus point", tone: "good" },
        ],
        cards: [
          { id: "w1", text: "Resolve the name to an IP", col: "what" },
          { id: "w2", text: "Handshake opens a connection", col: "what" },
          { id: "w3", text: "Agree keys, check the certificate", col: "what" },
          { id: "w4", text: "Send GET with headers and cookies", col: "what" },
          { id: "w5", text: "Load balancer → app → cache or DB", col: "what" },
          { id: "w6", text: "Status + HTML; browser renders, fetches assets", col: "what" },
          { id: "p1", text: "Cached at browser, OS, resolver", col: "plus", tone: "good" },
          { id: "p2", text: "One round trip; keep-alive reuses it", col: "plus", tone: "good" },
          { id: "p3", text: "TLS 1.3: one round trip", col: "plus", tone: "good" },
          { id: "p4", text: "HTTP/2 sends many requests on one connection", col: "plus", tone: "good" },
          { id: "p5", text: "Cache hit ≈ 1 ms vs query ≈ 10 ms", col: "plus", tone: "good" },
          { id: "p6", text: "CDN serves static files near the user", col: "plus", tone: "good" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Go deep where they nod",
        text: "Give the whole path in a minute, then ask which part they want in detail. Interviewers often pick DNS or TLS.",
      },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Keep this page",
      text: [
        "<b>Client</b> asks, <b>server</b> decides. A request is DNS → TCP → TLS → HTTP → server → data → response.",
        "Most of the time is round trips, so move closer, make fewer trips and cache. Trust only the server.",
      ],
      board: {
        mode: "columns",
        prompt: "Remember",
        columns: [
          { id: "do", label: "Do", tone: "good" },
          { id: "dont", label: "Mistakes", tone: "bad" },
        ],
        cards: [
          { id: "t1", text: "Count round trips, not just server time", col: "do" },
          { id: "t2", text: "Reuse connections (keep-alive, HTTP/2)", col: "do" },
          { id: "t3", text: "Put static files on a CDN", col: "do" },
          { id: "t4", text: "Check permissions and prices on the server", col: "do" },
          { id: "t5", text: "Match push to the need: SSE one-way, WebSocket two-way", col: "do" },
          { id: "x1", text: "Skipping DNS and TLS in the walkthrough", col: "dont" },
          { id: "x2", text: "Trusting data the browser sends", col: "dont" },
          { id: "x3", text: "Polling every second for chat", col: "dont" },
          { id: "x4", text: "Retrying a POST without an idempotency key", col: "dont" },
        ],
      },
      metrics: KNOWN,
      note: { type: "next", title: "Up next", text: "DNS: how a name becomes an address, and why it's cached everywhere." },
      learned: 6,
    }),
  ],
};
