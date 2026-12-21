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
              rpFlow("User laptop", "Website sees proxy IP") +
              rpCard("what", "What it does", "Sits beside the <b>client</b> before the open internet to filter, log, or anonymize outbound traffic.") +
              rpCard("why", "Why it matters", "Websites never learn the real user's IP address—great for privacy, egress rules, and blocking risky sites.") +
              rpCard("tip", "Real examples", "Corporate firewalls, office web filters, and VPN gateways."),
          },
          {
            label: "Reverse proxy",
            html: true,
            text:
              rpPill("Server side · Inbound", "warn") +
              rpFlow("Internet", "One door → private app") +
              rpCard("what", "What it does", "Sits in front of <b>your servers</b>. Terminates HTTPS (TLS), compresses replies, and caches static pages.") +
              rpCard("why", "Why it matters", "Hides private server IPs and keeps raw internet traffic off your application server.") +
              rpCard("tip", "Real examples", "NGINX, HAProxy, Caddy, or Cloudflare in front of a web app."),
          },
          {
            label: "Load balancer",
            html: true,
            text:
              rpPill("Pool spreader · Scaling", "ok") +
              rpFlow("Traffic spike", "Healthy copies (1, 2, 3)") +
              rpCard("what", "What it does", "Spreads requests across <b>identical instances</b> of one service using round robin or least connections.") +
              rpCard("why", "Why it matters", "Health checks remove dead machines automatically so one crash never breaks users.") +
              rpCard("tip", "Key boundary", "It knows health and load—not API tokens, user quotas, or version rules."),
          },
          {
            label: "API gateway",
            html: true,
            text:
              rpPill("Edge front door · Microservices", "ok") +
              rpFlow("api.shop.com", "TLS · Auth · Limit → Orders") +
              rpCard("what", "What it does", "One API-aware front door for <b>many services</b>. Runs TLS, path routing, token checks, rate limits, and logging once.") +
              rpCard("why", "Why it matters", "Bad requests stop at the edge (401/429) before backend services waste CPU or database connections.") +
              rpCard("tip", "Real examples", "Kong, Envoy Gateway, AWS API Gateway. Keep business logic out!"),
          },
          {
            label: "BFF (Backend for Frontend)",
            html: true,
            text:
              rpPill("Per client team · Shaping") +
              rpFlow("Mobile app", "Small payload from Mobile BFF") +
              rpCard("what", "What it does", "A slim gateway dedicated to <b>one client type</b> (Mobile BFF vs Web BFF) behind the shared API gateway.") +
              rpCard("why", "Why it matters", "Mobile ships weekly with compact responses while Web stays rich—no team waits on another.") +
              rpCard("tip", "Trade-off", "One extra service to run and slight code duplication, worth it when teams block each other."),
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
      promoteFocus: true,
      sectionLabel: "Front door architecture",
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
            rpCard("bad", "What happens", "Web and mobile apps must know separate URLs for <b>Users service</b>, <b>Orders service</b>, and <b>Payments service</b>.") +
            rpCard("why", "Why it hurts", "Every service duplicates TLS certificates, authentication, rate limiting, and logging. Moving a service breaks clients.") +
            rpCard("tip", "When it is OK", "Only for tiny prototypes with one or two internal services."),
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
            rpCard("good", "What happens", "Clients talk to <b>one public address</b>. TLS, token checks, rate limits, and logging run once at the gateway.") +
            rpCard("why", "Why it matters", "Backend services stay focused on business logic, and teams can rename or split services behind the door safely.") +
            rpCard("tip", "Watch the catch", "A single gateway instance adds one hop and becomes a single point of failure."),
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
            rpCard("good", "What happens", "Two or more <b>stateless</b> gateway copies run side by side across availability zones behind a load balancer.") +
            rpCard("why", "Why it matters", "If Gateway 1 crashes or deploys, health checks drain traffic to Gateway 2 so every API stays online.") +
            rpCard("tip", "Say in an interview", "Load balancing internals are covered in <b>Load Balancers</b>—always mention 2+ replicas!"),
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
              rpFlow("GET /orders/42", "Bearer token attached") +
              rpCard("what", "What happens", "The mobile app calls <b>one public domain</b> instead of knowing separate internal hosts for Users, Orders, or Payments.") +
              rpCard("why", "Why it matters", "Teams can move, rename, or split services behind the gateway without breaking mobile apps."),
          },
          {
            label: "TLS Termination",
            html: true,
            text:
              rpPill("200 OK · Step 1 of 5", "ok") +
              rpFlow("HTTPS (encrypted)", "Plain HTTP inside VPC") +
              rpCard("what", "What happens", "The gateway decrypts HTTPS once using your SSL certificate and inspects headers.") +
              rpCard("why", "Why it matters", "Certificates rotate in one place instead of updating every microservice."),
          },
          {
            label: "Route Matching",
            html: true,
            text:
              rpPill("200 OK · Step 2 of 5", "ok") +
              rpFlow("/orders/*", "Orders service", "ok") +
              rpCard("what", "What happens", "Path rules match <code>/orders/42</code> to the Orders team's service—headers can also steer canary or v2 traffic.") +
              rpCard("why", "Why it matters", "Clients stay decoupled from internal service addresses and deploy versions."),
          },
          {
            label: "Token Check (Auth)",
            html: true,
            text:
              rpPill("200 OK · Step 3 of 5", "ok") +
              rpFlow("Valid JWT", "Allowed forward", "ok") +
              rpCard("what", "What happens", "Verifies the token signature and expiry at the door—this is a <b>coarse</b> identity check.") +
              rpCard("tip", "Interview nuance", "Orders service must still check <i>ownership</i>: can user 7 actually read order 42?"),
          },
          {
            label: "Rate Limiting",
            html: true,
            text:
              rpPill("200 OK · Step 4 of 5", "ok") +
              rpFlow("Tokens: 3 → 2", "Under quota", "ok") +
              rpCard("what", "What happens", "Consumes 1 token from this caller's bucket. Because tokens remain, the request proceeds.") +
              rpCard("why", "Why it matters", "Protects downstream databases from noisy partners and accidental retry storms."),
          },
          {
            label: "Forward & 200 OK",
            html: true,
            text:
              rpPill("200 OK · Complete", "ok") +
              rpFlow("Orders service", "200 OK (~28 ms)", "ok") +
              rpCard("good", "Result", "Calls a healthy Orders instance with a <b>3 s timeout</b> (illustrative), compresses the reply, and returns 200 OK.") +
              rpCard("tip", "Note on internal calls", "External (north-south) traffic uses the gateway. Service-to-service (east-west) calls skip it."),
          },
          // 401 · No token (4 frames)
          {
            label: "Anonymous Request Arrives",
            html: true,
            text:
              rpPill("401 · No token", "bad") +
              rpFlow("GET /orders/42", "No Authorization header", "warn") +
              rpCard("what", "What happens", "An unauthenticated script hits the same public endpoint without a bearer token.") +
              rpCard("why", "Why it matters", "Watch how early the gateway stops it compared to letting it hit the backend."),
          },
          {
            label: "TLS Still Decrypts",
            html: true,
            text:
              rpPill("401 · Step 1 of 3", "warn") +
              rpFlow("HTTPS", "Headers readable") +
              rpCard("what", "What happens", "The gateway completes TLS first—only after decrypting can it read the URL path and headers.") +
              rpCard("why", "Why it matters", "Authentication checks always happen after TLS termination."),
          },
          {
            label: "Protected Route Matched",
            html: true,
            text:
              rpPill("401 · Step 2 of 3", "warn") +
              rpFlow("/orders/*", "Auth required", "warn") +
              rpCard("what", "What happens", "The route rule marks <code>/orders/*</code> as private, so it must pass the token gate.") +
              rpCard("why", "Why it matters", "Public endpoints like <code>/health</code> or <code>/login</code> can bypass auth explicitly."),
          },
          {
            label: "401 · Blocked at the Door",
            html: true,
            text:
              rpPill("401 Unauthorized · Blocked", "bad") +
              rpFlow("Missing token", "401 (Orders skipped)", "bad") +
              rpCard("bad", "Rejected immediately", "The gateway answers <b>401 Unauthorized</b> itself in ~4 ms (illustrative). Rate limiter and Orders service are <b>never touched</b>.") +
              rpCard("good", "Why interviewers love this", "Bad traffic costs almost zero CPU and zero database connections downstream."),
          },
          // 429 · Rate limited (3 frames)
          {
            label: "Partner Sends a Burst",
            html: true,
            text:
              rpPill("429 · Rate limited", "warn") +
              rpFlow("4th rapid call", "0 / 3 tokens left", "warn") +
              rpCard("what", "What happens", "A valid partner already spent its 3-call burst quota and fires another request immediately.") +
              rpCard("why", "Why it matters", "Even legitimate clients can accidentally knock over a service with a tight retry loop."),
          },
          {
            label: "Auth Passes (Valid Caller)",
            html: true,
            text:
              rpPill("429 · Valid token", "warn") +
              rpFlow("JWT verified", "Still faces quota") +
              rpCard("what", "What happens", "TLS, routing, and token check all succeed—this is <b>not</b> an auth failure (401).") +
              rpCard("why", "Why it matters", "401 means 'who are you?'. 429 means 'we know you, slow down'."),
          },
          {
            label: "429 · Request Shed",
            html: true,
            text:
              rpPill("429 Too Many Requests", "bad") +
              rpFlow("Bucket 0 / 3", "429 + Retry-After", "bad") +
              rpCard("bad", "Throttled at the edge", "The gateway rejects with <b>429</b> and a <code>Retry-After</code> hint so well-behaved clients back off.") +
              rpCard("good", "Backend stays calm", "Orders service keeps serving healthy shoppers with normal latency."),
          },
          // 504 · Slow service (4 frames)
          {
            label: "Valid Checkout During a Stall",
            html: true,
            text:
              rpPill("504 · Slow service", "bad") +
              rpFlow("POST /payments", "Payments DB stalled", "warn") +
              rpCard("what", "What happens", "A completely legitimate customer tries to pay while the Payments service is hanging.") +
              rpCard("why", "Why it matters", "Without timeouts, slow backends tie up every open gateway connection and cause a total outage."),
          },
          {
            label: "All Edge Checks Pass",
            html: true,
            text:
              rpPill("504 · Edge OK", "warn") +
              rpFlow("TLS · Route · Auth · Limit", "Passed") +
              rpCard("what", "What happens", "The request is valid and under quota, so the gateway forwards it to Payments.") +
              rpCard("why", "Why it matters", "A gateway cannot prevent a downstream bug—its job is to contain the blast radius."),
          },
          {
            label: "Waiting on a 3 s Timer",
            html: true,
            text:
              rpPill("504 · Timer running", "warn") +
              rpFlow("Payments hanging…", "Timeout at 3,000 ms", "warn") +
              rpCard("why", "Why timeouts matter", "Every upstream call needs a strict deadline so one slow service cannot exhaust gateway threads.") +
              rpCard("tip", "Production tip", "Pair timeouts with circuit breakers so repeated stalls fail fast instead of waiting 3 s every time."),
          },
          {
            label: "504 · Upstream Timeout",
            html: true,
            text:
              rpPill("504 Gateway Timeout", "bad") +
              rpFlow("3 s expired", "Clean 504 returned", "bad") +
              rpCard("bad", "Cut off cleanly", "The gateway cancels waiting and returns <b>504 Gateway Timeout</b> so the client can show a retry message.") +
              rpCard("good", "Key distinction", "502 = upstream crashed/unreachable. <b>504</b> = upstream stayed alive but took too long."),
          },
        ],
      },
      text: [
        "Walk every request scenario from <b>200 OK</b> to <b>401</b>, <b>429</b>, and <b>504</b>.",
      ],
      learned: 3,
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
              rpFlow("Gateway", "TLS · Route · Auth · Limit") +
              rpCard("good", "Keep in the gateway", "Shared jobs that never change with business rules: TLS, path routing, coarse token checks, rate limits, and logging.") +
              rpCard("why", "Keep in each service", "Pricing, coupons, validation, and per-record permissions (e.g. can user 7 view order 42?).") +
              rpCard("tip", "Team speed", "Orders and Payments deploy independently without waiting on a central gateway team."),
          },
          {
            label: "God Gateway (Anti-Pattern)",
            html: true,
            text:
              rpPill("Avoid in interviews", "bad") +
              rpFlow("All teams", "Bottlenecked on 1 deploy", "bad") +
              rpCard("bad", "What goes wrong", "Cramming pricing, tax, validation, or DB calls into the gateway creates a single bloated bottleneck.") +
              rpCard("why", "Blast radius", "One bad gateway deploy breaks <b>every</b> API at once—and heavy aggregation waits on the slowest backend call.") +
              rpCard("tip", "Clean escape hatch", "If client teams need custom payloads, add a <b>BFF</b> per client behind the thin gateway."),
          },
        ],
      },
      text: [
        "Rule: <b>edge concerns yes, business logic no</b>.",
      ],
      learned: 4,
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
      text: [
        "Four costs: an <b>extra hop</b>, a <b>single point of failure</b> unless replicated, a <b>bottleneck</b>, and <b>logic creep</b>. All numbers are <b>illustrative</b>.",
        "Use the controls under the diagram: press <b>Crash Gateway 1</b> with <b>1 replica</b> (0% success, 3,000 ms timeout), then switch to <b>2 replicas</b> (98% success) and toggle <b>Heavy aggregation</b> (40–150 ms).",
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
            situation: "The shop is still one app. It needs TLS, cached images and compression.",
            rationale:
              "A plain reverse proxy does all three. A full gateway would add moving parts with nothing to route between.",
            reconsider: "When the monolith splits into services with different owners, move to a gateway.",
            exchange: exchanges.proxy,
          },
          {
            title: "Public API, many services",
            signal: "Shared edge rules for many teams",
            bestFit: "API gateway",
            situation: "Partners call twelve services with API keys and per-key rate limits.",
            rationale: "Token checks, limits and logging in one place, and partners know one address. Run 2+ replicas.",
            reconsider: "If one client type starts needing its own payloads, add a BFF behind the gateway.",
            exchange: exchanges.gateway,
          },
          {
            title: "Mobile and web differ",
            signal: "Different payloads and release speeds",
            bestFit: "Gateway + BFF",
            situation: "The mobile team ships weekly and needs small responses; the web team needs rich ones.",
            rationale:
              "Each team owns its BFF; the shared gateway keeps TLS and limits. You accept more services and some duplicate code.",
            reconsider: "If both clients converge on the same responses, fold the BFFs back into one API.",
            exchange: exchanges.bff,
          },
          {
            title: "Orders calls Payments",
            signal: "Internal east-west traffic",
            bestFit: "Direct or mesh",
            situation: "Orders charges a payment for every order inside the cluster.",
            rationale:
              "Routing internal calls through the edge gateway adds a hop and a bottleneck. Use direct calls or a mesh for mTLS and retries.",
            reconsider: "If an internal API becomes public, expose it through the gateway.",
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
