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
    { id: "pay", label: "Pay svc", shape: "hex", color: "server", icon: "server", u: 14, v: 10, size: 1.0 },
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
        moments: [
          {
            label: "Forward proxy",
            html: true,
            text:
              "<p>A <b>forward proxy</b> sits beside the <b>client</b>, before the open internet. Websites see the proxy's IP address, not the real user's device.</p>" +
              "<p><b>Main job:</b> protect, filter, or anonymize outbound client traffic (e.g. corporate firewalls, office web filters, VPN gateways).</p>" +
              "<p><b>What it knows:</b> which websites users try to visit and company access rules—nothing about your backend services.</p>",
          },
          {
            label: "Reverse proxy",
            html: true,
            text:
              "<p>A <b>reverse proxy</b> sits in front of <b>your servers</b>, facing the internet. Clients talk to one public address and never see your private server IPs.</p>" +
              "<p><b>Main job:</b> terminate HTTPS (TLS), compress responses, cache static pages, and shield app servers from raw internet traffic.</p>" +
              "<p><b>Real examples:</b> NGINX, HAProxy, Caddy, or Cloudflare sitting in front of an app server.</p>",
          },
          {
            label: "Load balancer",
            html: true,
            text:
              "<p>A <b>load balancer</b> spreads incoming requests across <b>identical copies</b> of the same service (e.g. 4 Orders servers) so no single machine gets overwhelmed.</p>" +
              "<p><b>Main job:</b> track server health checks and balance load (round robin, least connections). Dead instances are skipped automatically.</p>" +
              "<p><b>Key limit:</b> it does not understand API meanings like tokens, user quotas, or version routing.</p>",
          },
          {
            label: "API gateway",
            html: true,
            text:
              "<p>An <b>API gateway</b> is an API-aware front door for <b>many microservices</b> (Users, Orders, Payments). One public domain routes each path to its owning team.</p>" +
              "<p><b>Main job:</b> run shared edge checks once—TLS, path routing, coarse token verification, rate limits, logging, and clean 401/429/504 errors.</p>" +
              "<p><b>Real examples:</b> Kong, Envoy Gateway, AWS API Gateway, Apigee. <i>Tip: keep business logic out!</i></p>",
          },
          {
            label: "BFF (Backend for Frontend)",
            html: true,
            text:
              "<p>A <b>BFF</b> is a slim gateway built for <b>one client type</b> (Mobile BFF vs Web BFF), sitting directly behind the shared API gateway.</p>" +
              "<p><b>Main job:</b> shape responses to each screen—small, fast payloads for phones; richer payloads for desktop—so client teams ship independently.</p>" +
              "<p><b>Cost:</b> one extra service to operate and a bit of duplicated code, worth it when teams start blocking each other.</p>",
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
        "<b>1 · Direct calls:</b> clients must know all three service addresses, and Users, Orders, and Payments each repeat TLS and authentication.",
        "<b>2 · Via the gateway:</b> clients talk to one front door, so TLS, auth, and rate limiting run once before traffic reaches your services.",
        "<b>3 · Two replicas:</b> a single gateway is a single point of failure, so run two or more stateless replicas to stay online during crashes.",
        "Load balancing itself is covered in <b>Load Balancers</b>.",
      ],
      learned: 2,
      focus: [
        {
          id: "direct",
          label: "1 · Direct calls",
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
          text: "Three addresses, and the same edge work copied into every service.",
        },
        {
          id: "gateway",
          label: "2 · Via the gateway",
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
          text: "One address for clients. Routing and shared edge work live in one place. The answer to give: one front door for routing and shared edge concerns.",
        },
        {
          id: "replicated",
          label: "3 · Two replicas",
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
          text: "A single gateway is a single point of failure. Running 2+ stateless replicas keeps every API alive if one crashes.",
        },
      ],
    }),
    base({
      short: "Pipeline",
      tag: "TECHNIQUE",
      title: "One request through the 3D edge pipeline",
      scene: {
        kind: "gateway-pipeline",
        fill: true,
        expand: true,
        moments: [
          // 200 OK · Happy path (6 frames)
          { label: "200 OK · Client", text: "Mobile sends HTTPS GET /orders/42 with a valid bearer token to the single gateway address." },
          { label: "200 OK · 1 · TLS", text: "The gateway terminates TLS so Users, Orders, and Payments speak plain HTTP inside the private network." },
          { label: "200 OK · 2 · Route", text: "Matches /orders/* to the Orders service. No client needs to know internal service hosts." },
          { label: "200 OK · 3 · Auth", text: "Verifies the token signature (coarse check). Orders still verifies whether this user owns order 42." },
          { label: "200 OK · 4 · Rate limit", text: "Token bucket drops from 3 to 2. Under limit, so the request is allowed forward." },
          { label: "200 OK · 5 · Forward", text: "Calls a healthy Orders instance with a 3 s timeout (illustrative) and returns 200 OK." },
          // 401 · No token (4 frames)
          { label: "401 · Client", text: "A script sends GET /orders/42 with no Authorization token." },
          { label: "401 · 1 · TLS", text: "HTTPS still decrypts cleanly at the gateway so headers can be checked." },
          { label: "401 · 2 · Route", text: "Matches /orders/* — a route that requires authentication." },
          { label: "401 · 3 · Auth blocked", text: "Missing token! Gateway returns 401 Unauthorized immediately. Rate limiter and Orders service are never touched." },
          // 429 · Rate limited (3 frames)
          { label: "429 · Burst", text: "A partner already spent all 3 tokens and fires a 4th request right away." },
          { label: "429 · Auth passed", text: "TLS, route matching, and token signature all pass — the caller is valid, just too noisy." },
          { label: "429 · Limit shed", text: "Bucket is 0 / 3! Gateway rejects with 429 Too Many Requests before the spike hits Orders service." },
          // 504 · Slow service (4 frames)
          { label: "504 · Client", text: "A valid checkout call arrives during a Payments service database stall." },
          { label: "504 · Edge checks OK", text: "TLS, route, token, and rate limit all pass cleanly." },
          { label: "504 · Waiting", text: "Gateway forwards to Payments service with a 3 s timeout (illustrative). Payments hangs without replying." },
          { label: "504 · Timeout returned", text: "Timer expires! Gateway cuts the call and returns a clean 504 Gateway Timeout so the client can recover." },
        ],
      },
      text: [
        "Every request walks the same edge pipeline: <b>TLS → Route → Auth → Rate limit → Forward</b>. Press <b>Next</b> to walk <b>all 4 scenarios</b> start to end.",
        "Watch bad traffic bounce back at the door in <b>401 · No token</b> and <b>429 · Rate limited</b>, and see how a 3 s timeout protects clients in <b>504 · Slow service</b>.",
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
      title: "Thin gateway vs God gateway",
      scene: {
        kind: "gateway-boundary",
        fill: true,
        expand: true,
        moments: [
          {
            label: "Thin gateway (edge only)",
            text: "Keep shared edge concerns in the gateway: TLS, path routing, coarse token checks, rate limits and logs. Pricing and per-record permissions stay inside Orders and Payments.",
          },
          {
            label: "God gateway (logic creep)",
            text: "Cramming pricing, coupons, validation or DB rules into the gateway creates a god gateway: one deploy breaks all teams and everyone waits on the gateway team. Remember aggregation waits on the slowest backend call.",
          },
        ],
      },
      text: [
        "Rule: <b>edge concerns yes, business logic no</b>. Click either 3D card to compare a sleek, decoupled gateway against an overloaded <b>god gateway</b>.",
        "Per-record ownership (can user 7 view order 42?) and pricing rules belong in the owning service.",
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
        "Use the controls under the 3D diagram: press <b>Crash Gateway 1</b> with <b>1 replica</b> (0% success, 3,000 ms timeout), then switch to <b>2 replicas</b> (98% success) and toggle <b>Heavy aggregation</b> (40–150 ms).",
      ],
      learned: 5,
      metrics: { addr: ["1/1 GW up", "good"], edge: ["5 ms", "good"], risk: ["100% OK", "good"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Reverse proxy, gateway or gateway plus BFF?",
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
