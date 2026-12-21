import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Proxies & API Gateway (CMP002): Forward proxy, Reverse proxy, Load balancer, API gateway, and BFF.
 * Clean 7-step flow with distinct 3D-isometric visuals on a pure white stage, comic-bubble right panel,
 * and PanelLink dotted connector, paused by default:
 *   1 Five roles        · 3D network-edge lineup (Forward → Reverse → LB → API GW → BFF)
 *   2 Front door        · 3D isometric PrepFlow with 3 focus views (Direct → Single GW → Replicated GW)
 *   3 Pipeline          · 3D isometric 6-gate animated highway (200 / 401 / 429 / 504 scenarios)
 *   4 Boundary          · 3D isometric Thin Gateway vs God Gateway side-by-side contrast
 *   5 Cost              · 3D isometric PrepFlow + Try It simulator (1 vs 2 replicas, Light vs Heavy, Crash GW 1)
 *   6 Choose            · PrepCompare decision branches
 *   7 Interview answer  · Whiteboard sketch, 30s elevator pitch, rapid-fire follow-ups, say/avoid checklist
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3: one request through the pipeline. The check asserts stage labels, codes and where the service is touched. */
export const PIPELINE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One request through the gateway (all numbers illustrative)",
  pace: 2.6,
  vars: [
    { id: "stage", label: "Stage" },
    { id: "status", label: "Status" },
    { id: "svc", label: "Service reached?" },
  ],
  frames: [
    {
      vars: { stage: "1 TLS", status: "—", svc: "No" },
      hot: "stage",
      note: "<b>TLS</b>: the client opens HTTPS to <code>api.shop.com</code>. The gateway ends TLS here, so services behind it can speak plain HTTP inside the network.",
    },
    {
      vars: { stage: "2 Route", status: "—", svc: "No" },
      hot: "stage",
      note: "<b>Route match</b>: <code>GET /orders/42</code> matches the rule <code>/orders/*</code>, so the target is the Orders service. A header or path such as <code>/v2</code> can pick a version or a canary.",
    },
    {
      vars: { stage: "3 Edge checks", status: "—", svc: "No" },
      hot: "stage",
      note: "<b>Edge checks</b>: a coarse auth check, a rate limit, logging and CORS. Each is a named stage here. How they work is in the auth and rate-limiting topics.",
    },
    {
      vars: { stage: "3 Edge checks", status: "401", svc: "No" },
      hot: "status",
      note: "<b>Rejected</b>: the token is missing, so the gateway answers <b>401</b> itself. A client over its limit would get <b>429</b>. The Orders service never saw the request.",
      tone: "warn",
    },
    {
      vars: { stage: "4 Forward", status: "—", svc: "Yes" },
      hot: "svc",
      note: "<b>Forward</b>: back on a valid request, the gateway picks a healthy Orders instance (found through service discovery, its own topic) and sends the call with a timeout.",
    },
    {
      vars: { stage: "5 Response", status: "200", svc: "Yes" },
      hot: "status",
      note: "<b>Response</b>: the service replies and the gateway adds headers, compresses and maps the reply, then returns <b>200</b> to the client.",
      tone: "good",
    },
    {
      vars: { stage: "6 Error path", status: "504", svc: "Yes" },
      hot: "status",
      note: "<b>Error path</b>: another call, but the Orders instance does not answer within the 3 s timeout (illustrative). The gateway returns a clean <b>504</b> (or a cached fallback) instead of leaving the client hanging.",
      tone: "bad",
    },
  ],
};

/** Step 5: the cost of the gateway. Per-request added latency in ms, illustrative. The check recomputes every counter. */
export const COST_MODEL = { lightMs: 5, heavyMs: 40, queuedMs: 150, timeoutMs: 3000, twoReplicaFailPct: 2 } as const;

export const GATEWAY_COST_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "What the gateway costs (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "client", label: "Clients", color: "client" },
    { id: "gw", label: "Gateway", sub: "1 or 2 replicas", color: "lb" },
    { id: "svc", label: "Services", color: "server" },
  ],
  paths: [
    {
      id: "light",
      label: "Routed, light work",
      weight: 100,
      hops: ["client", "gw", "svc"],
      ms: COST_MODEL.lightMs,
      tone: "good",
    },
    {
      id: "heavy",
      label: "Heavy work, replicas share it",
      weight: 0,
      hops: ["client", "gw", "svc"],
      ms: COST_MODEL.heavyMs,
      tone: "warn",
    },
    {
      id: "queued",
      label: "Heavy work, one replica queues",
      weight: 0,
      hops: ["client", "gw", "svc"],
      ms: COST_MODEL.queuedMs,
      tone: "bad",
    },
    { id: "fail", label: "Gateway down, no answer", weight: 0, hops: ["client", "gw"], ms: COST_MODEL.timeoutMs, tone: "bad" },
  ],
  counters: [
    { label: "Success rate", value: { path: ["light", "heavy", "queued"], as: "pct" } },
    { label: "Added latency (avg ms)", value: "avg", warnAbove: 100 },
    { label: "Gateway load: heavy work", value: { path: ["heavy", "queued"], as: "pct" }, warnAbove: 50 },
  ],
  switches: [
    {
      id: "one",
      label: "1 replica, healthy",
      weights: { light: 100, heavy: 0, queued: 0, fail: 0 },
      note: "Every request pays the extra hop, about <b>5 ms</b> here. It works, but nothing backs it up.",
    },
    {
      id: "oneFail",
      label: "1 replica, gateway fails",
      weights: { light: 0, heavy: 0, queued: 0, fail: 100 },
      down: ["gw"],
      note: "The only replica is gone. Success rate <b>0%</b>, and clients wait for the <b>3,000 ms</b> timeout. Every service is healthy and still unreachable.",
    },
    {
      id: "twoFail",
      label: "2 replicas, one fails",
      weights: { light: 98, heavy: 0, queued: 0, fail: 2 },
      note: "The other replica takes over. Only the <b>2%</b> of requests in flight on the dead one fail. Success stays near <b>98%</b>.",
    },
    {
      id: "oneHeavy",
      label: "1 replica, heavy work on",
      weights: { light: 0, heavy: 0, queued: 100, fail: 0 },
      note: "Aggregation and transforms pile on one replica. Requests queue: about <b>150 ms</b> added and the gateway is the busiest part.",
    },
    {
      id: "twoHeavy",
      label: "2 replicas, heavy work on",
      weights: { light: 0, heavy: 100, queued: 0, fail: 0 },
      note: "Two replicas share the load: about <b>40 ms</b> added. Better than one, but still much more than light routing. Heavy work is the bottleneck risk.",
    },
  ],
};

/** Message diagrams reused across steps: the same shop, web and mobile clients, Users, Orders and Payments services. */
const exchanges = {
  proxy: {
    name: "Reverse proxy",
    caller: "Shopper’s browser",
    service: "NGINX → app server",
    messages: [
      { direction: "send", label: "HTTPS GET /checkout" },
      { direction: "receive", label: "200 OK · page from the one app server, TLS ended at NGINX" },
    ],
    takeaway: "The proxy hides the server and ends TLS. It routes by host and path, not by what the API means.",
  },
  gateway: {
    name: "API gateway",
    caller: "Mobile app",
    service: "Gateway → Orders service",
    messages: [
      { direction: "send", label: "GET /orders/42 · bearer token" },
      { direction: "receive", label: "200 OK · order 42, after token check and rate limit" },
    ],
    takeaway: "One address for every service. Token checks, rate limits and logging run once, before Orders does any work.",
  },
  rejected: {
    name: "Rejected at the edge",
    caller: "Script with no token",
    service: "API gateway",
    messages: [
      { direction: "send", label: "GET /orders/42 · no token" },
      { direction: "receive", label: "401 Unauthorized · Orders never sees it" },
    ],
    takeaway: "Bad traffic dies at the gateway. A client over its limit would get 429 the same way.",
  },
  aggregate: {
    name: "Aggregation",
    caller: "Mobile order screen",
    service: "Gateway → Users, Orders, Payments",
    messages: [
      { direction: "send", label: "GET /screens/order/42" },
      { direction: "receive", label: "One response: buyer + order + payment status, after the slowest of 3 calls" },
    ],
    takeaway:
      "Merging is allowed, but the reply waits for the slowest backend. Add pricing rules here and the gateway owns business logic.",
  },
  bff: {
    name: "Gateway + BFF",
    caller: "Mobile app",
    service: "Gateway → Mobile BFF",
    messages: [
      { direction: "send", label: "GET /m/home · token checked at the gateway" },
      { direction: "receive", label: "Small payload shaped for the phone by the mobile team" },
    ],
    takeaway:
      "The shared gateway keeps TLS and limits. Each client team owns its own BFF and ships without waiting for the others.",
  },
  internal: {
    name: "Service to service",
    caller: "Orders service",
    service: "Payments service",
    messages: [
      { direction: "send", label: "Charge order 42 · direct call or through a mesh sidecar" },
      { direction: "receive", label: "Charged · mTLS and retries from the mesh, no gateway hop" },
    ],
    takeaway: "East-west calls skip the edge gateway. Discovery, timeouts and mTLS come from the services or a service mesh.",
  },
} satisfies Record<string, ExchangeDiagram>;

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

export const apiGatewayLesson: Lesson = {
  slug: "api-gateway-reverse-proxy",
  title: "Proxies & API Gateway",
  subtitle: "Forward proxy, reverse proxy, load balancer, API gateway, and BFF — where each sits, how requests flow, and what breaks.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "client", label: "Clients", sub: "web + mobile", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "gw", label: "Gateway 1", sub: "primary", shape: "hex", color: "lb", icon: "server", u: 7, v: 2, size: 1.0 },
    { id: "gw2", label: "Gateway 2", sub: "replica", shape: "hex", color: "lb", icon: "server", u: 7, v: 8, size: 1.0 },
    { id: "users", label: "Users svc", shape: "hex", color: "server", icon: "server", u: 14, v: -2, size: 1.0 },
    { id: "orders", label: "Orders svc", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
    { id: "pay", label: "Payment svc", shape: "hex", color: "server", icon: "server", u: 14, v: 10, size: 1.0 },
  ],
  links: [
    { a: "client", b: "gw" },
    { a: "client", b: "gw2" },
    // All three direct calls leave the clients on one line, then branch off.
    { a: "client", b: "users", branch: true },
    { a: "client", b: "orders" },
    { a: "client", b: "pay", branch: true },
    { a: "gw", b: "users", via: [[7, -2]] },
    { a: "gw", b: "orders" },
    { a: "gw", b: "pay", via: [[7, 10]] },
    { a: "gw2", b: "users", via: [[10.5, -2]] },
    { a: "gw2", b: "orders" },
    { a: "gw2", b: "pay", via: [[7, 10]] },
  ],
  config: {
    rules: "api-gateway",
    controls: [
      {
        id: "replicas",
        kind: "choice",
        label: "Gateway replicas",
        help: "Run 1 copy (SPOF) or 2 active copies behind a load balancer.",
        options: [
          { value: "1", label: "1 replica" },
          { value: "2", label: "2 replicas" },
        ],
      },
      {
        id: "work",
        kind: "choice",
        label: "Gateway work",
        help: "Keep it thin (routing + auth) or pile on heavy aggregation.",
        options: [
          { value: "light", label: "Light routing" },
          { value: "heavy", label: "Heavy aggregation" },
        ],
      },
      {
        id: "kill",
        kind: "event",
        label: "Crash Gateway 1",
        help: "Take down the primary copy and watch traffic and success rate.",
        icon: "warn",
      },
    ],
  },
  metricsSpec: [
    { id: "addr", label: "Replicas up", icon: "server" },
    { id: "edge", label: "Added latency", icon: "timer" },
    { id: "risk", label: "Success rate", icon: "activity" },
  ],
  learn: [
    "Say why one entry point beats clients calling every service",
    "Tell forward proxy, reverse proxy, load balancer, gateway and BFF apart, and where they overlap",
    "Walk a request through the gateway pipeline, including a 401 and a 504",
    "Say what belongs in the gateway and what does not",
    "State the costs: extra hop, single point of failure, bottleneck, logic creep, and the fix for each",
    "Choose proxy only, gateway or gateway plus BFF for a scenario",
  ],
  steps: [
    base({
      short: "Five roles",
      tag: "PROBLEM",
      title: "Where each proxy role sits",
      scene: {
        kind: "gateway-roles",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Proxy & edge roles",
        moments: [
          {
            label: "Forward proxy",
            html: true,
            text:
              rpPill("Client side · Outbound") +
              rpFlow("Your laptop", "Website sees proxy IP") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking a <b>friend</b> to buy a book for you online. The bookstore only sees your friend's name and address—never yours.",
              ) +
              rpCard(
                "what",
                "What it does",
                "Sits on the <b>user's side</b> (before the open internet). Every website you visit sees the proxy's <b>IP address</b> (your computer's internet street address) instead of your real device.",
              ) +
              rpCard(
                "why",
                "Why companies use it",
                "Protects user privacy, blocks risky websites at school or work, and checks outgoing traffic before it leaves the office network.",
              ) +
              rpCard("good", "Real examples", "VPN apps, college/office Wi-Fi web filters, and corporate firewalls."),
          },
          {
            label: "Reverse proxy",
            html: true,
            text:
              rpPill("Server side · Inbound", "warn") +
              rpFlow("Any user", "Front desk → hidden app server") +
              rpCard(
                "tip",
                "Think of it like…",
                "A building's <b>front reception desk</b>. Visitors talk to the desk in the lobby instead of walking straight into private office rooms.",
              ) +
              rpCard(
                "what",
                "What it does",
                "Sits in front of <b>your servers</b>. It handles <b>HTTPS / TLS</b> (the browser padlock that scrambles data so hackers cannot read it on the wire), shrinks big files (compression), and saves repeat pages (caching).",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Attackers never see your real server's private IP address, and your app server stays focused on running your code instead of doing security lock math.",
              ) +
              rpCard("good", "Real examples", "NGINX, HAProxy, Caddy, or Cloudflare sitting in front of a website."),
          },
          {
            label: "Load balancer",
            html: true,
            text:
              rpPill("Pool spreader · Scaling", "ok") +
              rpFlow("1,000 shoppers", "Split across Server 1, 2, 3") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant host</b> who watches which tables and waiters are free and seats the next guest there so no single waiter gets overwhelmed.",
              ) +
              rpCard(
                "what",
                "What it does",
                "Spreads incoming requests across <b>identical copies</b> of the same app (for example, 3 copies of the Orders server). Common rules: take turns (<i>round robin</i>) or pick the least busy one.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "It runs periodic <b>health checks</b> (tiny 'are you alive?' pings). If Server 2 crashes, new users are quietly sent to Servers 1 and 3—zero downtime.",
              ) +
              rpCard("bad", "What it does NOT know", "User login tokens, per-customer speed limits, or which API path belongs to which team."),
          },
          {
            label: "API gateway",
            html: true,
            text:
              rpPill("Edge front door · Microservices", "ok") +
              rpFlow("api.shop.com", "Check ID → Route to right service") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport entrance</b>. Every traveler goes through one door where security checks your passport, checks bag limits, and points you to Gate A, B, or C.",
              ) +
              rpCard(
                "what",
                "What it does",
                "A smart reverse proxy for apps split into <b>many small services</b> (Users, Orders, Payments). It handles <b>TLS</b> (HTTPS lock), reads the URL path to pick the right service, checks login <b>tokens</b> (digital ID cards), applies <b>rate limits</b> (speed caps), and logs every call in one place.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Fake or spammy requests get turned away right at the door—returning <b>401</b> (not logged in) or <b>429</b> (too many requests)—before your databases waste any energy.",
              ) +
              rpCard("good", "Real examples", "Kong, Envoy Gateway, AWS API Gateway. Keep business logic (like prices) out of it!"),
          },
          {
            label: "BFF (Backend for Frontend)",
            html: true,
            text:
              rpPill("Per client team · Shaping") +
              rpFlow("Mobile app", "Small reply from Mobile BFF") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>two concierges</b>: one gives fast, short directions to callers in a hurry (phones), and the other hands a full map and brochure to lobby guests (desktop web).",
              ) +
              rpCard(
                "what",
                "What it does",
                "A small helper gateway built for <b>one screen type</b>—a <i>Mobile BFF</i> and a <i>Web BFF</i>—sitting behind the shared API gateway.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Phones have smaller screens and slower networks, so they get smaller JSON responses and ship updates weekly without waiting on the web team.",
              ) +
              rpCard("tip", "Trade-off to mention", "You run one extra small service per client type, which adds slight maintenance—only add a BFF once client teams start slowing each other down."),
          },
        ],
      },
      text: [
        "Candidates mix up <b>forward proxy</b>, <b>reverse proxy</b>, <b>load balancer</b>, <b>API gateway</b>, and <b>BFF</b>. Click any 3D block or press <b>Next</b> to explore each role.",
      ],
      learned: 1,
    }),
    base({
      short: "Front door",
      tag: "TECHNIQUE",
      title: "One front door instead of three addresses",
      // The gateway appears only in the view that has one.
      show: ["client", "users", "orders", "pay"],
      flows: [
        { from: "client", to: "users", kind: "request", count: 1, speed: 0.4 },
        { from: "client", to: "orders", kind: "request", count: 1, speed: 0.4 },
        { from: "client", to: "pay", kind: "request", count: 1, speed: 0.4 },
      ],
      badges: {
        client: { text: "3 addresses to know", tone: "bad" },
        users: { text: "own TLS + auth", tone: "bad" },
        pay: { text: "own TLS + auth", tone: "bad" },
      },
      text: [
        "Compare direct calls, a single gateway front door, and two replicated gateways.",
      ],
      learned: 2,
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Front door architecture",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Front Door Journey",
        subtitle: "How apps evolve from calling every server directly to a fault-tolerant gateway pair.",
        items: [
          {
            badge: "Direct calls",
            label: "Clients know every service address",
            detail: "Web and mobile apps talk separately to Users, Orders, and Payments. Each team repeats HTTPS locks, login checks, and spam limits.",
            tone: "bad",
          },
          {
            badge: "1 gateway",
            label: "One public front door (api.shop.com)",
            detail: "Apps call one address. The gateway handles HTTPS/TLS, login tokens, rate limits, and logs once—then routes traffic to the right service.",
            tone: "ok",
          },
          {
            badge: "The catch",
            label: "A single gateway is a single point of failure",
            detail: "If that one machine crashes or restarts, shoppers cannot reach ANY service—even while Users, Orders, and Payments are healthy.",
            tone: "warn",
          },
          {
            badge: "2+ replicas",
            label: "Two stateless copies for high availability",
            detail: "Running 2+ identical gateways in separate power zones means if Gateway 1 dies, traffic drains smoothly to Gateway 2 with no full outage.",
            tone: "ok",
          },
        ],
      },
      focus: [
        {
          id: "direct",
          label: "1 · Direct calls",
          title: "Direct Calls (No Front Door)",
          html: true,
          view: {
            flows: [
              { from: "client", to: "users", kind: "request", count: 1, speed: 0.4 },
              { from: "client", to: "orders", kind: "request", count: 1, speed: 0.4 },
              { from: "client", to: "pay", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              client: { text: "3 addresses to know", tone: "bad" },
              users: { text: "own TLS + auth", tone: "bad" },
              pay: { text: "own TLS + auth", tone: "bad" },
            },
          },
          text:
            rpPill("Anti-pattern at scale", "bad") +
            rpFlow("Clients", "3 separate service hosts", "bad") +
            rpCard(
              "bad",
              "What happens",
              "Your mobile app and website have to memorize <b>3 different addresses</b> (one each for Users, Orders, and Payments).",
            ) +
            rpCard(
              "why",
              "Why it hurts as you grow",
              "Every single team has to copy-paste the same HTTPS lock (<b>TLS</b>), login checks (<b>auth</b>), and spam limits. Worse, moving one server breaks old mobile apps.",
            ) +
            rpCard("tip", "When it is fine", "Only for small learning projects or prototypes with 1–2 services."),
        },
        {
          id: "gateway",
          label: "2 · Via the gateway",
          title: "One Gateway Front Door",
          html: true,
          view: {
            show: ["client", "gw", "users", "orders", "pay"],
            flows: [
              { from: "client", to: "gw", kind: "request", count: 1, speed: 0.4, label: "one address" },
              { from: "gw", to: "users", kind: "request", count: 1, speed: 0.4 },
              { from: "gw", to: "orders", kind: "request", count: 1, speed: 0.4 },
              { from: "gw", to: "pay", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              gw: { text: "TLS, auth, limits once", tone: "good" },
              orders: { text: "business logic only", tone: "good" },
            },
            state: { gw: "ok" },
          },
          text:
            rpPill("Recommended front door", "ok") +
            rpFlow("api.shop.com", "Users · Orders · Payments", "ok") +
            rpCard(
              "good",
              "What happens",
              "Apps only call <b>one public address</b> (<code>api.shop.com</code>). The gateway checks security (HTTPS lock, login token, speed limit) <b>once</b>, then passes the request on.",
            ) +
            rpCard(
              "why",
              "Why it matters",
              "Users, Orders, and Payments teams can focus purely on their features—and rename or split internal servers without breaking the app.",
            ) +
            rpCard(
              "tip",
              "Watch the catch",
              "If this single gateway crashes, nobody can reach any service. That is called a <b>single point of failure</b> (fixed next!).",
            ),
        },
        {
          id: "replicated",
          label: "3 · Two replicas",
          title: "Two Active Gateway Replicas",
          html: true,
          view: {
            show: ["client", "gw", "gw2", "users", "orders", "pay"],
            flows: [
              { from: "client", to: "gw", kind: "request", count: 1, speed: 0.45 },
              { from: "client", to: "gw2", kind: "request", count: 1, speed: 0.45 },
              { from: "gw", to: "users", kind: "request", count: 1, speed: 0.45 },
              { from: "gw", to: "orders", kind: "request", count: 1, speed: 0.45 },
              { from: "gw2", to: "pay", kind: "request", count: 1, speed: 0.45 },
            ],
            badges: {
              gw: { text: "active replica 1", tone: "good" },
              gw2: { text: "active replica 2", tone: "good" },
            },
            state: { gw: "ok", gw2: "ok" },
          },
          text:
            rpPill("Production ready · HA", "ok") +
            rpFlow("Traffic", "Gateway 1 + Gateway 2", "ok") +
            rpCard(
              "good",
              "What happens",
              "You run <b>2 or more identical copies</b> (replicas) in separate buildings/power zones (<i>availability zones</i>). They are <b>stateless</b>—they save no user data inside them, so either copy can serve anyone.",
            ) +
            rpCard(
              "why",
              "Why it matters",
              "If Gateway 1 crashes or restarts during an update, traffic automatically flows through Gateway 2 so shoppers never notice an outage.",
            ) +
            rpCard(
              "tip",
              "Say in an interview",
              "Always pair 'API gateway' with '<b>2+ stateless replicas</b>'. Load balancing details are covered in <b>Load Balancers</b>.",
            ),
        },
      ],
    }),
    base({
      short: "Pipeline",
      tag: "TECHNIQUE",
      title: "How a request moves through the gateway",
      scene: {
        kind: "gateway-pipeline",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Request flow",
        moments: [
          // 200 OK · Happy path (6 frames)
          {
            label: "Client Sends Request",
            html: true,
            text:
              rpPill("200 OK · Happy path", "ok") +
              rpFlow("GET /orders/42", "Digital ID token attached") +
              rpCard(
                "what",
                "What happens",
                "A shopper opens Order #42 on their phone. The app sends a request to <b>one public web address</b> along with a login <b>token</b> (a signed digital ID card proving they logged in).",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "The phone never needs to know which internal server runs Users, Orders, or Payments—only the front door.",
              ),
          },
          {
            label: "TLS Termination (Unlock HTTPS)",
            html: true,
            text:
              rpPill("200 OK · Step 1 of 5", "ok") +
              rpFlow("HTTPS (locked)", "Plain HTTP inside cloud") +
              rpCard(
                "what",
                "What happens",
                "Data travels across the public internet scrambled inside <b>HTTPS / TLS</b> (the browser padlock). Here, the gateway unlocks it using your SSL certificate so it can read the URL and headers.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Think of opening a sealed envelope at the mailroom instead of making every desk carry its own safe key. Certificates renew in <b>one place</b>.",
              ),
          },
          {
            label: "Route Matching",
            html: true,
            text:
              rpPill("200 OK · Step 2 of 5", "ok") +
              rpFlow("/orders/*", "Orders service", "ok") +
              rpCard(
                "what",
                "What happens",
                "The gateway reads the path <code>/orders/42</code> and looks up a small routing table: anything starting with <code>/orders</code> goes to the <b>Orders service</b>.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Like a mall directory board—you can even send 5% of visitors to a new <i>v2</i> Orders server to test it safely (canary release).",
              ),
          },
          {
            label: "Token Check (Auth)",
            html: true,
            text:
              rpPill("200 OK · Step 3 of 5", "ok") +
              rpFlow("Valid JWT", "Identity confirmed", "ok") +
              rpCard(
                "what",
                "What happens",
                "The gateway verifies the caller's <b>JWT</b> (a tamper-proof digital ID pass signed by your login server) has not expired or been forged.",
              ) +
              rpCard(
                "tip",
                "Beginner rule to remember",
                "The gateway checks <b>who you are</b> (logged in). Orders service still checks <b>what you own</b>—can User #7 really view Order #42?",
              ),
          },
          {
            label: "Rate Limiting (Speed Cap)",
            html: true,
            text:
              rpPill("200 OK · Step 4 of 5", "ok") +
              rpFlow("Bucket: 3 → 2 tokens", "Under limit", "ok") +
              rpCard(
                "what",
                "What happens",
                "Imagine every caller gets a small bucket of <b>3 coins (tokens)</b> that slowly refills. Each request drops 1 coin. With 2 left, this shopper passes right through.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Stops a buggy script or angry bot from firing 10,000 requests/second and slowing down the site for real shoppers.",
              ),
          },
          {
            label: "Forward & 200 OK",
            html: true,
            text:
              rpPill("200 OK · Complete", "ok") +
              rpFlow("Orders service", "200 OK (~28 ms)", "ok") +
              rpCard(
                "good",
                "Result",
                "The gateway passes the request to a healthy Orders server with a <b>3-second timer (timeout)</b>, shrinks the reply for faster mobile downloads, and sends <b>200 OK</b> (success!) back to the phone.",
              ) +
              rpCard(
                "tip",
                "Outside vs inside traffic",
                "Outside-to-inside calls (<i>north-south</i>) use this gateway. Internal service-to-service calls (<i>east-west</i>) usually talk directly without it.",
              ),
          },
          // 401 · No token (4 frames)
          {
            label: "Anonymous Request Arrives",
            html: true,
            text:
              rpPill("401 · No token", "bad") +
              rpFlow("GET /orders/42", "No ID token", "warn") +
              rpCard(
                "what",
                "What happens",
                "Someone (or a script) asks for a private order <b>without logging in</b>—there is no digital ID token in the request header.",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Watch how early the gateway stops this bad request before it wastes backend database work.",
              ),
          },
          {
            label: "TLS Still Decrypts First",
            html: true,
            text:
              rpPill("401 · Step 1 of 3", "warn") +
              rpFlow("HTTPS unlocked", "Headers now readable") +
              rpCard(
                "what",
                "What happens",
                "Even bad requests arrive inside HTTPS encryption. The gateway has to unlock the envelope first before it can see that the ID token is missing.",
              ) +
              rpCard("why", "Order always matters", "TLS decryption always runs before route and auth checks."),
          },
          {
            label: "Protected Route Matched",
            html: true,
            text:
              rpPill("401 · Step 2 of 3", "warn") +
              rpFlow("/orders/*", "Login required", "warn") +
              rpCard(
                "what",
                "What happens",
                "The routing table sees <code>/orders/*</code> is marked <b>private</b>, meaning visitors must show a valid login pass.",
              ) +
              rpCard(
                "why",
                "Not every URL is locked",
                "Public pages like <code>/login</code>, <code>/signup</code>, or <code>/health</code> skip the auth check on purpose.",
              ),
          },
          {
            label: "401 · Blocked at the Door",
            html: true,
            text:
              rpPill("401 Unauthorized · Blocked", "bad") +
              rpFlow("Missing token", "401 (Orders skipped)", "bad") +
              rpCard(
                "bad",
                "Stopped immediately",
                "<b>401</b> means <i>'Who are you? Please log in first.'</i> The gateway answers in ~4 ms (illustrative). The rate limiter and Orders service are <b>never even woken up</b>.",
              ) +
              rpCard(
                "good",
                "Why this is huge",
                "If bots flood your login-only URLs, your database stays calm and fast for real paying customers.",
              ),
          },
          // 429 · Rate limited (3 frames)
          {
            label: "Partner Sends a Burst",
            html: true,
            text:
              rpPill("429 · Rate limited", "warn") +
              rpFlow("4th rapid call", "0 / 3 tokens left", "warn") +
              rpCard(
                "what",
                "What happens",
                "A real partner app already used all <b>3 coins (tokens)</b> in its burst bucket and immediately sends a 4th request before the bucket refills.",
              ) +
              rpCard(
                "why",
                "Not just hackers!",
                "Even friendly customer apps can accidentally cause outages if a bug triggers an endless retry loop.",
              ),
          },
          {
            label: "Auth Passes (Valid Caller)",
            html: true,
            text:
              rpPill("429 · Valid ID card", "warn") +
              rpFlow("Token valid", "Still checked for speed") +
              rpCard(
                "what",
                "What happens",
                "HTTPS unlock, route match, and ID token check all succeed—we <b>know</b> who this caller is.",
              ) +
              rpCard(
                "why",
                "401 vs 429 made simple",
                "<b>401</b> = <i>'I don't know who you are.'</i><br/><b>429</b> = <i>'I know you, please slow down!'</i>",
              ),
          },
          {
            label: "429 · Request Shed",
            html: true,
            text:
              rpPill("429 Too Many Requests", "bad") +
              rpFlow("Bucket 0 / 3", "429 + Retry-After", "bad") +
              rpCard(
                "bad",
                "Asked to wait",
                "The gateway rejects the extra call with <b>429</b> and a polite <code>Retry-After</code> note telling the app how many seconds to wait before trying again.",
              ) +
              rpCard(
                "good",
                "Backend stays healthy",
                "Orders service keeps answering normal shoppers smoothly instead of crashing under one noisy partner.",
              ),
          },
          // 504 · Slow service (4 frames)
          {
            label: "Valid Checkout During a Stall",
            html: true,
            text:
              rpPill("504 · Slow service", "bad") +
              rpFlow("POST /payments", "Payments DB frozen", "warn") +
              rpCard(
                "what",
                "What happens",
                "A real logged-in customer clicks <b>Pay Now</b> at the exact moment the Payments database freezes or runs super slowly.",
              ) +
              rpCard(
                "why",
                "Why waiting forever breaks apps",
                "If the gateway waits endlessly for Payments, every open connection fills up like a traffic jam—freezing the rest of your website too!",
              ),
          },
          {
            label: "All Edge Checks Pass",
            html: true,
            text:
              rpPill("504 · Edge OK", "warn") +
              rpFlow("TLS · Route · Auth · Limit", "All passed") +
              rpCard(
                "what",
                "What happens",
                "This customer did nothing wrong—every security and speed check passed, so the gateway forwards the payment call.",
              ) +
              rpCard(
                "why",
                "Containment matters",
                "A gateway cannot fix a broken database, but it <b>can</b> keep one slow service from sinking the entire site.",
              ),
          },
          {
            label: "Waiting on a 3 s Timer",
            html: true,
            text:
              rpPill("504 · Timer running", "warn") +
              rpFlow("Payments hanging…", "Deadline: 3,000 ms", "warn") +
              rpCard(
                "why",
                "Why every call needs a timeout",
                "Like hanging up if nobody answers the phone after 3 rings. A strict deadline frees the gateway worker to serve other shoppers.",
              ) +
              rpCard(
                "tip",
                "What teams add next",
                "<b>Circuit breakers</b> (covered later): if Payments stalls repeatedly, fail fast immediately instead of waiting 3 s each time.",
              ),
          },
          {
            label: "504 · Upstream Timeout",
            html: true,
            text:
              rpPill("504 Gateway Timeout", "bad") +
              rpFlow("3 s expired", "Clean 504 sent back", "bad") +
              rpCard(
                "bad",
                "Cut off cleanly",
                "The timer hits zero, so the gateway stops waiting and sends <b>504 Gateway Timeout</b> so the app can say <i>'Payment took too long, please try again.'</i>",
              ) +
              rpCard(
                "good",
                "502 vs 504 made simple",
                "<b>502</b> = server crashed or could not be reached.<br/><b>504</b> = server was alive, just too slow to reply in time.",
              ),
          },
        ],
      },
      text: [
        "Walk every request scenario from <b>200 OK</b> to <b>401</b>, <b>429</b>, and <b>504</b>.",
      ],
      learned: 3,
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Request Journey: Phone → Gateway → Service → Phone",
        subtitle: "Follow one real tap ('View Order #42') from start to finish so every piece connects cleanly.",
        chain: ["Client", "TLS", "Route", "Auth", "Rate Limit", "Orders Service", "Client"],
        items: [
          {
            badge: "Start · Client",
            label: "You tap 'View Order #42' on your phone",
            detail: "Your app sends one encrypted HTTPS request (GET /orders/42) along with your digital login pass (JWT token) to api.shop.com. The phone only knows this one public address.",
            tone: "info",
          },
          {
            badge: "Gateway · 1",
            label: "TLS Termination (Unlock the HTTPS Envelope)",
            detail: "Data travels safely scrambled across the internet. The gateway unlocks it once at the front door so it can read the URL and headers—just like opening mail at a building's mailroom.",
            tone: "info",
          },
          {
            badge: "Gateway · 2",
            label: "Route Matching (Find the Right Team)",
            detail: "The gateway checks its directory table: '/orders/*' belongs to the Orders service (not Users or Payments). Clients never need internal server names.",
            tone: "info",
          },
          {
            badge: "Gateway · 3",
            label: "Login Check (Auth) — or 401 Stop",
            detail: "Verifies your digital login pass (JWT) is real and not expired. Missing or fake? The gateway immediately replies 401 Unauthorized ('Who are you?') and Orders service is never woken up.",
            tone: "warn",
          },
          {
            badge: "Gateway · 4",
            label: "Speed Limit (Rate Limit) — or 429 Stop",
            detail: "Drops 1 coin (token) from this caller's bucket. Still have coins? Keep going. Bucket empty? The gateway replies 429 Too Many Requests ('Slow down!') so your database stays calm.",
            tone: "warn",
          },
          {
            badge: "Service",
            label: "Orders Service Runs — or 504 Timeout",
            detail: "Now the safe request reaches a healthy Orders server. It checks 'Does User #7 own Order #42?', reads the database, and replies. If it hangs past 3 seconds, the gateway cancels waiting and returns 504 Gateway Timeout.",
            tone: "info",
          },
          {
            badge: "Finish · Client",
            label: "Back to Your Phone (200 OK)",
            detail: "The gateway shrinks the reply (compression) for faster mobile loading, adds response headers, and sends 200 OK straight back so Order #42 appears on your screen!",
            tone: "ok",
          },
        ],
      },
      note: {
        type: "tip",
        title: "Edge, not everywhere",
        text: "The gateway handles north-south traffic from outside. Calls between services (east-west) usually go direct or through a service mesh.",
      },
    }),
    base({
      short: "Boundary",
      tag: "TECHNIQUE",
      title: "What belongs in the gateway?",
      scene: {
        kind: "gateway-boundary",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Where to draw the line",
        moments: [
          {
            label: "Thin Gateway (Edge Only)",
            html: true,
            text:
              rpPill("Recommended pattern", "ok") +
              rpFlow("Gateway", "Security & traffic only") +
              rpCard(
                "good",
                "Keep in the gateway (same for every request)",
                "HTTPS lock (<b>TLS</b>), steering URLs to services (<i>routing</i>), checking if a user is logged in, capping request speed (<i>rate limiting</i>), and saving request logs.",
              ) +
              rpCard(
                "why",
                "Keep inside each service (business rules)",
                "Discounts, taxes, coupon math, and data ownership checks—for example, <i>'Does Order #42 actually belong to User #7?'</i>",
              ) +
              rpCard(
                "tip",
                "Why teams love this",
                "The Orders team can change a Friday sale price without touching the gateway or risking the Payments API.",
              ),
          },
          {
            label: "God Gateway (Anti-Pattern)",
            html: true,
            text:
              rpPill("Avoid in interviews", "bad") +
              rpFlow("All teams", "Stuck behind 1 giant gateway", "bad") +
              rpCard(
                "bad",
                "What goes wrong",
                "Putting pricing, tax rules, coupon validation, or database queries directly into the gateway turns it into an overloaded <b>'god gateway'</b>.",
              ) +
              rpCard(
                "why",
                "Real-world impact",
                "Every team waits in line for one gateway team to deploy changes—and <b>one tiny bug breaks every API at once</b>. Also, if the gateway merges 3 slow calls, everyone waits for the slowest one.",
              ) +
              rpCard(
                "tip",
                "Clean escape hatch",
                "If mobile and web teams need different shapes of data, add a dedicated <b>BFF</b> behind the thin gateway instead of bloating it.",
              ),
          },
        ],
      },
      text: [
        "Rule: <b>edge concerns yes, business logic no</b>.",
      ],
      learned: 4,
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Thin Gateway vs God Gateway",
        subtitle: "How to decide in 5 seconds whether a feature belongs in the gateway or inside a service.",
        items: [
          {
            badge: "YES · Edge",
            label: "Shared by every API, no business rules",
            detail: "HTTPS locks (TLS), URL routing, coarse login checks, rate limits, request logging, and clean 401/429/504 errors belong at the gateway.",
            tone: "ok",
          },
          {
            badge: "NO · Service",
            label: "Rules that change every sprint or read DB data",
            detail: "Prices, discounts, coupons, taxes, and ownership ('Does Order #42 belong to User #7?') stay inside the owning service.",
            tone: "info",
          },
          {
            badge: "MAYBE · BFF",
            label: "Shaping payloads per screen type",
            detail: "If Mobile needs small replies and Web needs rich ones, put a slim Backend-for-Frontend behind the thin gateway instead of bloating it.",
            tone: "warn",
          },
          {
            badge: "Avoid",
            label: "The 'God Gateway' trap",
            detail: "Putting business code in the gateway forces every team to wait on one deployment pipeline—and one tiny bug breaks every API at once.",
            tone: "bad",
          },
        ],
      },
    }),
    base({
      short: "Cost",
      tag: "TECHNIQUE",
      title: "Break the gateway: replicas & heavy work",
      show: ["client", "gw", "users", "orders", "pay"],
      flows: [
        { from: "client", to: "gw", kind: "request", count: 3, speed: 0.45 },
        { from: "gw", to: "users", kind: "request", count: 1, speed: 0.45 },
        { from: "gw", to: "orders", kind: "request", count: 2, speed: 0.45 },
        { from: "gw", to: "pay", kind: "request", count: 1, speed: 0.45 },
      ],
      state: { gw: "ok", users: "ok", orders: "ok", pay: "ok" },
      badges: { gw: { text: "thin · 5 ms", tone: "good" } },
      meters: { gw: 32 },
      config: {
        set: { replicas: "1", work: "light" },
        try: {
          control: "kill",
          text: "Crash Gateway 1 with 1 replica, then switch to 2 replicas and watch traffic fail over.",
        },
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Four Real Costs of an API Gateway",
        subtitle: "Whenever you recommend a gateway in an interview, volunteer its costs and fixes right away.",
        items: [
          {
            badge: "Cost 1",
            label: "One extra network hop (~5 ms)",
            detail: "Every request stops at the gateway before reaching the app. Keep the gateway close to services and lightweight so overhead stays tiny.",
            tone: "info",
          },
          {
            badge: "Cost 2",
            label: "Single point of failure (SPOF)",
            detail: "One gateway crashing drops success to 0% even if every service is alive. Fix: run 2+ stateless copies across separate power zones.",
            tone: "bad",
          },
          {
            badge: "Cost 3",
            label: "Bottleneck under heavy work",
            detail: "Doing big JSON merges or slow lookups inside the gateway spikes latency (40–150 ms illustrative). Fix: keep it thin and scale horizontally.",
            tone: "warn",
          },
          {
            badge: "Cost 4",
            label: "Logic creep (God gateway)",
            detail: "Teams slowly sneak business rules into the gateway until deploys slow down. Fix: enforce edge-only ownership and add BFFs when needed.",
            tone: "bad",
          },
        ],
      },
      text: [
        "Every tool has trade-offs! Four things an API gateway costs (all numbers <b>illustrative</b>):",
        "<b>1 · Extra hop (~5 ms):</b> every call pauses briefly at the gateway before reaching your app.",
        "<b>2 · Single point of failure:</b> press <b>Crash Gateway 1</b> with <b>1 replica</b>—success drops to <b>0%</b> while services stay healthy.",
        "<b>3 · Heavy work bottleneck &amp; fix:</b> toggle <b>Heavy aggregation</b> (40–150 ms), then switch to <b>2 replicas</b> (98% survive a crash) and keep the gateway thin.",
      ],
      learned: 5,
      metrics: { addr: ["1/1 GW up", "good"], edge: ["5 ms", "good"], risk: ["100% OK", "good"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Reverse proxy, gateway or gateway plus BFF?",
      promoteCompare: true,
      sectionLabel: "Pick the right front door",
      compare: {
        subject: "The shop",
        question: "What does this traffic need at the front door?",
        cases: [
          {
            title: "One monolith needs HTTPS",
            signal: "One backend, nothing to route",
            bestFit: "Reverse proxy",
            situation: "The shop runs as one single app (a monolith). It only needs HTTPS locks, cached images, and file compression.",
            rationale:
              "A plain reverse proxy (like NGINX) does all three quickly. A full API gateway would add extra complexity with nothing to route between.",
            reconsider: "Once the app splits into separate services owned by different teams, upgrade to an API gateway.",
            exchange: exchanges.proxy,
          },
          {
            title: "Public API, many services",
            signal: "Shared edge rules for many teams",
            bestFit: "API gateway",
            situation: "Outside partners call twelve different services using API keys (secret caller IDs) and per-key speed limits.",
            rationale: "Token checks, rate limits, and logging happen once at one address, protecting every service. Run 2+ copies for safety.",
            reconsider: "If mobile and web start needing completely different response shapes, add a BFF behind the gateway.",
            exchange: exchanges.gateway,
          },
          {
            title: "Mobile and web differ",
            signal: "Different payloads and release speeds",
            bestFit: "Gateway + BFF",
            situation: "The mobile team ships weekly and wants tiny, fast responses; the web team wants big, detailed desktop data.",
            rationale:
              "Each team owns its own small BFF (helper gateway), while the shared API gateway still handles HTTPS locks and rate limits.",
            reconsider: "If both apps end up needing the exact same data shape, merge the BFFs back into one API to reduce upkeep.",
            exchange: exchanges.bff,
          },
          {
            title: "Orders calls Payments",
            signal: "Internal east-west traffic",
            bestFit: "Direct or mesh",
            situation: "Inside your private cloud, the Orders service calls the Payments service to charge a shopper's card.",
            rationale:
              "Sending internal (east-west) calls out through the public edge gateway adds a pointless hop and bottleneck. Let services talk directly—or via a service mesh (invisible sidecar helpers for encrypted mTLS and retries).",
            reconsider: "If an internal service is ever exposed to outside customers, route it through the public API gateway.",
            exchange: exchanges.internal,
          },
        ],
      },
      text: [
        "Start with the simplest piece that does the job, then say the <b>cost accepted</b>.",
        "Select each kind of traffic to see what fits and what would change the answer.",
      ],
      learned: 6,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Follow-up 1: Roles",
            text: "Forward proxy hides clients. Reverse proxy hides servers and ends TLS. Load balancer spreads identical copies. API gateway adds API routing, auth and limits. BFF shapes payloads per client.",
          },
          {
            label: "Follow-up 2: Single point of failure",
            text: "A single gateway takes every API offline when it crashes. Always run 2+ stateless replicas across availability zones behind a load balancer with health checks.",
          },
          {
            label: "Follow-up 3: Business logic",
            text: "Never put pricing, coupons, or per-record ownership in the gateway. That creates a god gateway that blocks every team and breaks all APIs on one bad deploy.",
          },
          {
            label: "Follow-up 4: East-west calls",
            text: "Do not route service-to-service traffic through the edge gateway. Use direct internal calls or a service mesh for mTLS, retries, and discovery.",
          },
        ],
        answer: {
          sketchTitle: "Sketch this flow first (north-south edge order)",
          sketch: [
            { label: "Clients", sub: "web · mobile", tone: "client" },
            { label: "CDN / LB", sub: "health · scale", tone: "edge" },
            { label: "2+ Gateways", sub: "TLS · auth · limit", tone: "gw" },
            { label: "BFF (optional)", sub: "per client", tone: "edge" },
            { label: "Services", sub: "Orders · Pay", tone: "svc" },
          ],
          pitch:
            "A forward proxy hides clients, a reverse proxy hides servers and ends TLS, and an API gateway is an API-aware reverse proxy that gives clients one front door to many services. It handles shared edge concerns—TLS, path routing, coarse token checks, rate limits, logging, and clean 401/429/504 errors—once, before services spend work. Because it adds one hop and can become a single point of failure, I run 2+ stateless replicas behind a load balancer and keep business logic and per-record permissions inside the owning services.",
          keywords: ["one front door", "edge concerns only", "401 / 429 / 504", "2+ replicas", "no god gateway", "north-south vs east-west"],
          followUps: [
            {
              tag: "Distinction",
              q: "What is the difference between a forward proxy, reverse proxy, load balancer, and API gateway?",
              a: "Forward proxy sits beside the client (hides users). Reverse proxy sits in front of servers (hides IPs, ends TLS). Load balancer spreads load across identical copies. API gateway adds API-aware routing, auth, and quotas across multiple services. One tool like NGINX or Envoy can play several roles.",
            },
            {
              tag: "Reliability",
              q: "What happens if your API gateway crashes?",
              a: "With 1 replica, every API goes dark (0% success, 3 s timeouts) even while all backend services stay healthy. Run 2+ stateless replicas across availability zones behind a load balancer so traffic drains automatically.",
            },
            {
              tag: "Boundary",
              q: "Should pricing or 'can user 7 view order 42?' live in the gateway?",
              a: "No. The gateway checks only whether the token is valid (coarse auth). Pricing and per-record ownership depend on domain data and change every sprint—putting them in the gateway creates a coupled 'god gateway' bottleneck.",
            },
            {
              tag: "Traffic shape",
              q: "Should Orders call Payments through the API gateway?",
              a: "No. The edge gateway is for external north-south traffic. Internal east-west calls go directly via service discovery or a service mesh (mTLS, retries, timeouts) so you avoid an extra edge hop and blast radius.",
            },
          ],
          sayThis: [
            "Name the exact job first (TLS, auth, rate limit, routing), not just the vendor name.",
            "Always pair the gateway with its cost: +1 hop, SPOF unless 2+ replicas, logic creep.",
            "Call out BFF when mobile and web teams need different payloads and release speeds.",
          ],
          avoidThis: [
            "Saying 'we only need one API gateway' without mentioning replication or failover.",
            "Putting business validation, pricing, or DB lookups inside the gateway.",
            "Routing internal service-to-service calls back out through the public edge gateway.",
          ],
        },
      },
      text: [
        "Lead with the <b>30-second pitch</b>, sketch the north-south edge order, and volunteer the <b>trade-offs</b> before the interviewer has to ask.",
        "Step through the <b>4 follow-up questions</b> on the left—these are the exact probes interviewers use to separate memorized definitions from production experience.",
      ],
      learned: 6,
    }),
  ],
};
