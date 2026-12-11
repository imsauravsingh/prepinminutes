import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * REST, GraphQL, gRPC, WebSockets & API Protocols (FND005). The candidate leaves able to explain REST semantics, retry safely with
 * idempotency keys, paginate and version, compare GraphQL and gRPC with their costs, choose a real-time delivery style and pick a
 * protocol for a scenario with a reason.
 * Engines per step: 1 diagram + focus · 2 Board sort · 3 PrepSim trace · 4 diagram + focus · 5 PrepSim live · 6 Board columns ·
 * 7 Board pick · 8 Board flip.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3: one screen, REST vs GraphQL. Vars per frame are exported so the check can recompute the direction of each counter. */
export const SCREEN_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Loading one order screen (all numbers illustrative)",
  pace: 2.6,
  vars: [
    { id: "trips", label: "Round trips" },
    { id: "kb", label: "Data (KB)" },
    { id: "work", label: "Server lookups" },
  ],
  frames: [
    {
      vars: { trips: "3", kb: "14", work: "3" },
      hot: "trips",
      note: "<b>REST x3</b>: /orders/42, /users/7, /alerts. Three round trips, 14 KB, and most fields are never shown.",
      tone: "warn",
    },
    {
      vars: { trips: "1", kb: "4", work: "3" },
      hot: "kb",
      note: "<b>GraphQL x1</b>: one query names the 6 fields the screen needs. One round trip, 4 KB.",
      tone: "good",
    },
    {
      vars: { trips: "1", kb: "4", work: "21" },
      hot: "work",
      note: "<b>N+1</b>: 20 orders, each author fetched alone. 1 list lookup + 20 author lookups = 21.",
      tone: "bad",
    },
    {
      vars: { trips: "1", kb: "4", work: "2" },
      hot: "work",
      note: "<b>Batching</b> (a loader groups the 20 author ids): 1 list lookup + 1 batched author lookup = 2.",
      tone: "good",
    },
    {
      vars: { trips: "1", kb: "0", work: "0" },
      hot: "trips",
      note: "<b>Deep query</b>: orders, items, products, reviews, authors. Cost 4,800 is over the limit of 1,000, so it is rejected.",
      tone: "warn",
    },
  ],
};

/** Step 5: delivery styles. The model drives the numbers in the notes; the check recomputes them. */
export const REALTIME_MODEL = {
  pollIntervalS: 10,
  newsEveryS: 30,
  modes: {
    poll: { reqPerClientS: 1 / 10, delayMs: 5000, holds: false },
    longpoll: { reqPerClientS: 1 / 30, delayMs: 200, holds: true },
    sse: { reqPerClientS: 0, delayMs: 50, holds: true },
    ws: { reqPerClientS: 0, delayMs: 40, holds: true },
  },
} as const;

export const REALTIME_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Live updates to 10,000 clients (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 requests or updates",
  nodes: [
    { id: "clients", label: "Clients", sub: "10k or 100k", color: "client" },
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "server", label: "Server", color: "server" },
  ],
  paths: [
    { id: "pollEmpty", label: "Poll, nothing new", weight: 67, hops: ["clients", "lb", "server"], ms: 5000, tone: "bad" },
    { id: "pollHit", label: "Poll, update found", weight: 33, hops: ["clients", "lb", "server"], ms: 5000, tone: "warn" },
    { id: "lp", label: "Long poll answered", weight: 0, hops: ["clients", "lb", "server"], ms: 200, tone: "warn" },
    { id: "sse", label: "Pushed on an open stream", weight: 0, hops: ["clients", "lb", "server"], ms: 50, tone: "good" },
    { id: "ws", label: "Pushed on an open socket", weight: 0, hops: ["clients", "lb", "server"], ms: 40, tone: "good" },
  ],
  counters: [
    { label: "Avg update delay", value: "avg", warnAbove: 1000 },
    { label: "Empty polls", value: { path: "pollEmpty", as: "pct" }, warnAbove: 20 },
    { label: "Holds a connection open", value: { path: ["lp", "sse", "ws"], as: "pct" } },
  ],
  switches: [
    {
      id: "poll100",
      label: "Polling, 100k clients",
      weights: { pollEmpty: 67, pollHit: 33, lp: 0, sse: 0, ws: 0 },
      note: "Every client asks every 10 s: <b>10,000 requests/s</b>, two in three find nothing. Delay is about half the interval, <b>5 s</b>. Almost no connection stays open.",
    },
    {
      id: "lp10",
      label: "Long polling, 10k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 100, sse: 0, ws: 0 },
      note: "The server holds each request until news arrives. About <b>333 requests/s</b>, delay <b>0.2 s</b>, but <b>10,000 connections</b> stay open.",
    },
    {
      id: "lp100",
      label: "Long polling, 100k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 100, sse: 0, ws: 0 },
      note: "About <b>3,333 requests/s</b> and <b>100,000 open connections</b>. Held connections are the new cost, and a balancer needs a sticky or shared-state plan.",
    },
    {
      id: "sse10",
      label: "SSE, 10k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 0, sse: 100, ws: 0 },
      note: "One open one-way stream per client. About <b>0 requests/s</b> after connecting, delay <b>50 ms</b>, <b>10,000 open connections</b>. It reconnects by itself.",
    },
    {
      id: "sse100",
      label: "SSE, 100k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 0, sse: 100, ws: 0 },
      note: "<b>100,000 open streams</b>. Cheap per update, but every stream holds memory and a socket on some server.",
    },
    {
      id: "ws10",
      label: "WebSocket, 10k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 0, sse: 0, ws: 100 },
      note: "Two-way open socket. About <b>0 requests/s</b>, delay <b>40 ms</b>, <b>10,000 open connections</b>. Needed only if clients also send often.",
    },
    {
      id: "ws100",
      label: "WebSocket, 100k clients",
      weights: { pollEmpty: 0, pollHit: 0, lp: 0, sse: 0, ws: 100 },
      note: "<b>100,000 stateful connections</b>. Load balancing is harder: a client stays on one server, so a restart means a reconnect storm.",
    },
  ],
};

export const apiCommunicationLesson: Lesson = {
  slug: "api-communication-fundamentals",
  title: "REST, GraphQL, gRPC, WebSockets & API Protocols",
  subtitle:
    "Pick how services and clients talk: REST semantics, safe retries, GraphQL and gRPC costs, and polling vs SSE vs WebSockets.",
  level: "Intermediate",
  minutes: 11,
  nodes: [
    { id: "client", label: "Client", shape: "phone", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "api", label: "Orders API", shape: "hex", color: "server", icon: "server", u: 7, v: 4, size: 1.0 },
    { id: "db", label: "Database", shape: "cyl", color: "db", u: 14, v: 4, size: 1.0 },
    { id: "svcA", label: "Orders service", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "svcB", label: "Payments service", shape: "hex", color: "server", icon: "server", u: 10, v: 4, size: 1.0 },
  ],
  links: [
    { a: "client", b: "api" },
    { a: "api", b: "db" },
    { a: "svcA", b: "svcB" },
  ],
  metricsSpec: [{ id: "status", label: "Status", icon: "activity" }],
  learn: [
    "Explain REST: resource, method, status code, stateless",
    "Know which methods are safe to retry, and use idempotency keys, cursors and versions",
    "Say what GraphQL fixes and the N+1 and query-cost problems it brings",
    "Say why gRPC suits internal calls and where it does not fit",
    "Choose polling, long polling, SSE or WebSockets by cost",
    "Pick a protocol for a scenario and justify it in one breath",
  ],
  steps: [
    base({
      short: "REST",
      tag: "PROBLEM",
      title: "REST: nouns, verbs and status codes",
      show: ["client", "api", "db"],
      flows: [
        { from: "client", to: "api", kind: "request", count: 1, speed: 0.4, label: "GET /orders/42" },
        { from: "api", to: "db", kind: "lookup", count: 1, speed: 0.4 },
        { from: "api", to: "client", kind: "response", count: 1, speed: 0.4, label: "200 OK" },
      ],
      badges: { api: { text: "stateless", tone: "good" } },
      metrics: { status: ["200", "good"] },
      text: [
        "REST is a style: the <b>resource</b> is a noun in the URL (<code>/orders/42</code>), the <b>method</b> is the verb (GET, POST, PUT, DELETE) and the <b>status code</b> is the result (200, 201, 404, 429). JSON is only the usual format.",
        "Each request is <b>stateless</b>: it carries everything the server needs, so any server can answer it. The URLs and shapes are the <b>contract</b> clients depend on, so they are the real product.",
        "Request flow was covered in client-server-request-lifecycle. Tap the three stages.",
      ],
      learned: 1,
      focus: [
        {
          id: "get",
          label: "1 · GET 200",
          view: {
            flows: [
              { from: "client", to: "api", kind: "request", count: 1, speed: 0.4, label: "GET /orders/42" },
              { from: "api", to: "db", kind: "lookup", count: 1, speed: 0.4 },
              { from: "api", to: "client", kind: "response", count: 1, speed: 0.4, label: "200 OK" },
            ],
            badges: { api: { text: "stateless", tone: "good" } },
            metrics: { status: ["200", "good"] },
          },
          text: "A read: method GET on a resource. 200 means found. GET changes nothing, so it can be cached (ETag, Cache-Control).",
        },
        {
          id: "post",
          label: "2 · POST 201",
          view: {
            flows: [
              { from: "client", to: "api", kind: "request", count: 1, speed: 0.4, label: "POST /orders" },
              { from: "api", to: "db", kind: "heavy", count: 1, speed: 0.4 },
              { from: "api", to: "client", kind: "response", count: 1, speed: 0.4, label: "201 Created" },
            ],
            badges: { api: { text: "new order 43", tone: "good" } },
            metrics: { status: ["201", "good"] },
          },
          text: "A create: POST to the collection. 201 says a new resource exists, and the reply gives its URL.",
        },
        {
          id: "miss",
          label: "3 · GET 404",
          view: {
            flows: [
              { from: "client", to: "api", kind: "request", count: 1, speed: 0.4, label: "GET /orders/99" },
              { from: "api", to: "db", kind: "lookup", count: 1, speed: 0.4 },
              { from: "api", to: "client", kind: "fail", count: 1, speed: 0.4, label: "404 Not Found" },
            ],
            badges: { api: { text: "no order 99", tone: "bad" } },
            metrics: { status: ["404", "bad"] },
          },
          text: "A missing id gets 404, a client error. 5xx would mean the server failed. Too many calls gets 429 with Retry-After.",
        },
      ],
    }),
    base({
      short: "Safe retries",
      tag: "TECHNIQUE",
      title: "Which calls can you retry after a timeout?",
      text: [
        "<b>Safe</b> means it changes nothing (GET). <b>Idempotent</b> means repeating it leaves the same end state (GET, PUT, DELETE). It does not mean no side effects. POST creates something new each time, so a retry can charge twice.",
        "Fix POST with an <b>idempotency key</b>: the client sends a unique key, the server stores the first result and replays it for the same key (Stripe does this).",
        "Two add-ons. <b>Pagination</b>: offset (<code>?page=500</code>) gets slow when deep and shifts under inserts, so use a <b>cursor</b> (<code>?after=id</code>). <b>Versioning</b>: put it in the path (<code>/v2</code>), add fields never remove them.",
      ],
      learned: 2,
      board: {
        mode: "sort",
        prompt: "Tap a method, then say if a blind retry is safe.",
        columns: [
          { id: "safe", label: "Safe to retry", help: "Same end state when repeated", tone: "good" },
          { id: "key", label: "Retry only with an idempotency key", help: "A repeat can do the work twice", tone: "bad" },
        ],
        cards: [
          { id: "get", text: "GET", col: "safe", why: "A read changes nothing, so repeating it is harmless." },
          { id: "put", text: "PUT", col: "safe", why: "Replaces the whole resource, so the end state is the same each time." },
          {
            id: "delete",
            text: "DELETE",
            col: "safe",
            why: "It changes state, yet idempotent: the second call leaves it gone (a 404 is fine).",
          },
          { id: "post", text: "POST", col: "key", why: "Each call may create another order or charge, so send a key." },
          {
            id: "patch",
            text: "PATCH",
            col: "key",
            why: "Depends: 'set status' repeats fine, 'add 1' does not. Assume it needs a key.",
          },
        ],
      },
      note: {
        type: "tip",
        title: "Interview line",
        text: "A payment times out: retry with the same idempotency key, so the server returns the first result instead of charging twice.",
      },
    }),
    base({
      short: "GraphQL",
      tag: "TECHNIQUE",
      title: "GraphQL: ask for exactly the fields",
      sim: SCREEN_SIM,
      text: [
        "A mobile screen needs an order, its user and alerts. REST makes <b>3 round trips</b> and sends fields the screen ignores. GraphQL has <b>one endpoint</b> and the client names the fields: <b>1 round trip</b>, less data.",
        "The cost moves to the server. A list resolved item by item gives <b>N+1</b> lookups (fix: batch them). A deep query can be huge (fix: a query cost limit). Plain GET caching also weakens.",
        "Five frames: press the arrow and watch the counters. Numbers are illustrative.",
      ],
      learned: 3,
    }),
    base({
      short: "gRPC",
      tag: "TECHNIQUE",
      title: "gRPC: one connection, many binary calls",
      show: ["svcA", "svcB"],
      flows: [
        { from: "svcA", to: "svcB", kind: "request", count: 3, speed: 0.5, label: "3 calls, 1 connection" },
        { from: "svcB", to: "svcA", kind: "response", count: 3, speed: 0.5 },
      ],
      metrics: { status: ["HTTP/2", "good"] },
      text: [
        "gRPC is <b>contract first</b>: you write a <b>protobuf</b> schema, and clients and servers are generated from it. Payloads are binary, so smaller and faster to parse. Compatible changes add fields with new numbers.",
        "It runs on <b>HTTP/2</b>: many calls share one connection (multiplexing). Four call types: unary, server streaming, client streaming and two-way streaming.",
        "It fits <b>internal east-west</b> calls between services. Browsers cannot call it directly, so public APIs need gRPC-Web or a gateway.",
      ],
      learned: 4,
      focus: [
        {
          id: "mux",
          label: "1 · One connection",
          view: {
            flows: [
              { from: "svcA", to: "svcB", kind: "request", count: 3, speed: 0.5, label: "3 calls, 1 connection" },
              { from: "svcB", to: "svcA", kind: "response", count: 3, speed: 0.5 },
            ],
            captions: { svcA: "schema first (.proto)" },
            badges: { svcB: { text: "internal east-west", tone: "good" } },
          },
          text: "Three calls in flight at once on a single HTTP/2 connection, with no new handshake per call.",
        },
        {
          id: "size",
          label: "2 · Payload size",
          view: {
            flows: [
              { from: "svcA", to: "svcB", kind: "heavy", count: 1, speed: 0.5, label: "as JSON: 1 KB (illustr.)" },
              { from: "svcA", to: "svcB", kind: "request", count: 1, speed: 0.5, label: "as protobuf: 0.3 KB" },
            ],
          },
          text: "Same message, two encodings: JSON text versus protobuf binary is roughly a third of the bytes here (illustrative).",
        },
        {
          id: "stream",
          label: "3 · Streaming",
          view: {
            flows: [
              { from: "svcA", to: "svcB", kind: "request", count: 1, speed: 0.5, label: "stream in" },
              { from: "svcB", to: "svcA", kind: "response", count: 4, speed: 0.5, label: "stream out" },
            ],
          },
          text: "One request, many replies on the same call: a feed or progress updates, with no polling.",
        },
      ],
    }),
    base({
      short: "Real-time",
      tag: "TECHNIQUE",
      title: "Polling, long polling, SSE or WebSocket?",
      sim: REALTIME_SIM,
      text: [
        "Default is <b>polling</b> at 10 s: 10,000 clients make <b>1,000 requests/s</b>, most find nothing, and the delay is about half the interval (<b>5 s</b>). Tap a switch for another style and client count.",
        "Pushing styles cut requests and delay but <b>hold connections open</b>: long polling, SSE (one-way) and WebSocket (two-way). Sticky or stateful connections complicate load balancing.",
        "The counters show delay and waste. Requests/s and open connection counts are in the note under each switch: Polling, 100k clients gives 10,000 requests/s; at 10k clients it is 1,000. Numbers are illustrative.",
      ],
      learned: 5,
    }),
    base({
      short: "Compare",
      tag: "SOLUTION",
      title: "Five options side by side",
      text: [
        "Tap <b>Next point</b> to reveal one option at a time. The default is boring on purpose: <b>REST for public APIs</b>, <b>gRPC inside</b>, and a WebSocket <b>only when both sides send often</b>.",
        "Each row names where it fits, what it is good at and what it costs you.",
      ],
      learned: 6,
      board: {
        mode: "columns",
        prompt: "Five options: best fit, strength, main cost",
        columns: [
          { id: "fit", label: "Best fit" },
          { id: "strength", label: "Strength" },
          { id: "cost", label: "Main cost" },
        ],
        cards: [
          { id: "r1", text: "Public APIs, CRUD", col: "fit" },
          { id: "r2", text: "Mobile screens, many clients", col: "fit" },
          { id: "r3", text: "Internal service calls", col: "fit" },
          { id: "r4", text: "Live feeds, one way", col: "fit" },
          { id: "r5", text: "Chat, collaboration, two way", col: "fit" },
          { id: "s1", text: "HTTP caching, simple tooling", col: "strength" },
          { id: "s2", text: "Client picks fields, one trip", col: "strength" },
          { id: "s3", text: "Small, fast, typed contract", col: "strength" },
          { id: "s4", text: "Plain HTTP, auto reconnect", col: "strength" },
          { id: "s5", text: "Lowest delay, both directions", col: "strength" },
          { id: "c1", text: "Over-fetching, many round trips", col: "cost" },
          { id: "c2", text: "N+1, query cost, weak caching", col: "cost" },
          { id: "c3", text: "Browsers need a gateway", col: "cost" },
          { id: "c4", text: "One-way only, open connections", col: "cost" },
          { id: "c5", text: "Stateful, hard to scale", col: "cost" },
        ],
        compare: {
          rows: ["REST", "GraphQL", "gRPC", "SSE", "WebSocket"],
          reveal: true,
          guided: true,
          notes: [
            "The default for public and partner APIs. Version it and paginate with cursors.",
            "Pick it when many clients need different shapes (GitHub offers REST and GraphQL). Add batching and a cost limit.",
            "Pick it between your own services. Use a gateway for browsers.",
            "Enough for notifications and scoreboards. Often better than a WebSocket.",
            "Use it when the client also sends often, as in Slack or trading UIs. It holds a connection per user.",
          ],
          summary: {
            title: "Default and exceptions",
            points: [
              "Public API: REST. Internal chatty calls: gRPC.",
              "Many client shapes: GraphQL. One-way live data: SSE.",
              "Two-way and frequent: WebSocket. Not for a rarely updated dashboard.",
            ],
          },
        },
      },
    }),
    base({
      short: "Decide six",
      tag: "SOLUTION",
      title: "Pick the protocol, say why not the others",
      text: [
        "Six scenarios. Tap one, read the tempting answer, the better one and the cost you accept.",
        "Interviewers want the <b>choice, the reason and why not the others</b>.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "partner",
            label: "A public partner API",
            rows: [
              ["Tempting", "gRPC, because it is faster", "bad"],
              ["Better", "REST, versioned at /v2, cursor pagination", "good"],
              ["Cost accepted", "Some over-fetching; you maintain old versions"],
            ],
            verdict:
              "Partners use browsers and plain HTTP tools, and GET caches. Add fields, never remove them, and version for breaking changes. Paginate with a cursor so rows added mid-scroll do not shift pages.",
          },
          {
            id: "feed",
            label: "A mobile feed with many fields",
            rows: [
              ["Tempting", "REST with one endpoint per widget", "bad"],
              ["Better", "GraphQL with batching and a cost limit", "good"],
              ["Cost accepted", "Weaker HTTP caching; query cost and N+1 to manage"],
            ],
            verdict:
              "Slow networks punish many round trips. One query returns only the needed fields, paged with a cursor. Revisit if the schema stays simple.",
          },
          {
            id: "internal",
            label: "Internal chatty services",
            rows: [
              ["Tempting", "GraphQL between services", "bad"],
              ["Better", "gRPC with protobuf contracts", "good"],
              ["Cost accepted", "Needs tooling, and a gateway for browsers"],
            ],
            verdict:
              "East-west calls are many and small. Binary payloads and one multiplexed HTTP/2 connection cut overhead. Plain REST also works if volume is low.",
          },
          {
            id: "score",
            label: "A live scoreboard",
            rows: [
              ["Tempting", "WebSocket, since it is real time", "bad"],
              ["Better", "SSE, or polling every few seconds", "good"],
              ["Cost accepted", "One way only; open connections per viewer"],
            ],
            verdict:
              "Viewers only receive updates. SSE is plain HTTP and reconnects itself. A WebSocket adds stateful two-way scaling you do not need.",
          },
          {
            id: "editor",
            label: "A collaborative editor",
            rows: [
              ["Tempting", "Polling every second", "bad"],
              ["Better", "WebSocket", "good"],
              ["Cost accepted", "Stateful connections, reconnect handling, harder balancing"],
            ],
            verdict:
              "Both sides send many small edits and need low delay. Polling wastes requests and still lags. Plan sticky routing and reconnects.",
          },
          {
            id: "payment",
            label: "A payment request that may be retried",
            rows: [
              ["Tempting", "Retry the POST until it answers", "bad"],
              ["Better", "POST with an idempotency key", "good"],
              ["Cost accepted", "The server stores keys and first results for a while"],
            ],
            verdict:
              "A timeout does not say if the charge happened. The same key returns the stored result, so the customer is charged once.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        "The 30-second answer: <b>I use REST for public APIs, with idempotency keys on POST, cursor pagination and versioning. GraphQL when clients need different shapes, with batching and a cost limit. gRPC between internal services. SSE for one-way live data, WebSocket only when two-way and frequent.</b>",
        "Tap each card to check yourself. Next: sync-vs-async-communication and cdn-edge-caching.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Idempotent",
            sub: "what does it mean",
            back: "Repeating the call leaves the same end state. GET, PUT and DELETE are. POST is not, so use an idempotency key.",
          },
          {
            id: "f2",
            text: "2. Cursor pagination",
            sub: "vs offset",
            back: "A cursor says 'after this row'. Offset gets slow when deep and shifts when rows are inserted.",
          },
          {
            id: "f3",
            text: "3. Versioning",
            sub: "without breaking clients",
            back: "Version in the path (/v2) for breaking changes. Otherwise add fields and never remove or rename them.",
          },
          {
            id: "f4",
            text: "4. N+1",
            sub: "GraphQL cost",
            back: "One list plus one lookup per item. Fix with batching, and add a query cost limit for deep queries.",
          },
          {
            id: "f5",
            text: "5. protobuf and HTTP/2",
            sub: "why gRPC",
            back: "Schema-first binary payloads and many calls on one connection. Best for internal calls; browsers need a gateway.",
          },
          {
            id: "f6",
            text: "6. SSE vs WebSocket",
            sub: "live updates",
            back: "SSE is one-way over plain HTTP and reconnects itself. WebSocket is two-way but stateful and harder to scale.",
          },
          {
            id: "f7",
            text: "7. Extra points",
            sub: "if time remains",
            back: "GET caches with ETag and Cache-Control. Rate limits return 429 with Retry-After. Webhooks are server-to-server push.",
          },
        ],
      },
    }),
  ],
};
