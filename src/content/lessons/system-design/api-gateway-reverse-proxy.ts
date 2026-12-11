import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * API Gateway & Reverse Proxy Architecture (CMP002). The candidate leaves able to say why one front door exists, tell reverse proxy,
 * load balancer, gateway and BFF apart, walk a request through the gateway pipeline, say what belongs in the gateway, state its costs
 * and what mitigates each, and choose proxy only, gateway or gateway plus BFF for a scenario.
 * Engines per step: 1 diagram + focus · 2 Board columns · 3 PrepSim trace · 4 Board sort · 5 PrepSim live · 6 Board pick · 7 Board flip.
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

export const apiGatewayLesson: Lesson = {
  slug: "api-gateway-reverse-proxy",
  title: "API Gateway & Reverse Proxy Architecture",
  subtitle: "One front door for many services: what it does, what stays out, and what it costs.",
  level: "Intermediate",
  minutes: 11,
  nodes: [
    { id: "client", label: "Clients", sub: "web + mobile", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "gw", label: "API gateway", shape: "hex", color: "lb", icon: "server", u: 4, v: 4, size: 1.0 },
    { id: "users", label: "Users service", shape: "hex", color: "server", icon: "server", u: 8, v: 1, size: 0.9 },
    { id: "orders", label: "Orders service", shape: "hex", color: "server", icon: "server", u: 8, v: 4, size: 0.9 },
    { id: "pay", label: "Payments service", shape: "hex", color: "server", icon: "server", u: 8, v: 7, size: 0.9 },
  ],
  links: [
    { a: "client", b: "gw" },
    { a: "client", b: "users", via: [[0, 1]] },
    { a: "client", b: "pay", via: [[0, 7]] },
    { a: "gw", b: "users", via: [[4, 1]] },
    { a: "gw", b: "orders" },
    { a: "gw", b: "pay", via: [[4, 7]] },
  ],
  metricsSpec: [{ id: "addr", label: "Addresses clients know", icon: "server" }],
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
      short: "Front door",
      tag: "PROBLEM",
      title: "Why one entry point?",
      show: ["client", "gw", "users", "orders", "pay"],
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
      state: { gw: "ghost" },
      metrics: { addr: ["3", "bad"] },
      text: [
        "Without a front door, web and mobile clients must know <b>every service address</b>. Each service repeats the same work: TLS, an auth check, logging, rate limits. Move a service and every client breaks.",
        "An <b>API gateway</b> is the one front door: a <b>reverse proxy</b> that also understands your APIs. Clients know <b>one address</b>. The gateway routes and does the shared edge work once. Real examples: Kong, Envoy-based gateways and cloud API gateways.",
        "Tap the two stages. Load balancing itself is in load-balancers-traffic.",
      ],
      learned: 1,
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
            state: { gw: "ghost" },
            metrics: { addr: ["3", "bad"] },
          },
          text: "Three addresses, and the same edge work copied into every service.",
        },
        {
          id: "gateway",
          label: "2 · Via the gateway",
          view: {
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
            metrics: { addr: ["1", "good"] },
          },
          text: "One address for clients. Routing and shared edge work live in one place. The answer to give: one front door for routing and shared edge concerns.",
        },
      ],
    }),
    base({
      short: "Four roles",
      tag: "TECHNIQUE",
      title: "Proxy, load balancer or gateway?",
      text: [
        "The names overlap, so say what each is <b>for</b>. A forward proxy hides clients. A reverse proxy hides servers. A load balancer spreads traffic over identical instances. A gateway routes by API and applies edge policy for many different services.",
        "<b>One product can play several roles.</b> NGINX or Envoy can be a reverse proxy, a load balancer and a gateway at once. The role is the job, not the box.",
        "A BFF (backend for frontend) is a gateway built for one client type, such as one for mobile and one for web.",
      ],
      learned: 2,
      board: {
        mode: "columns",
        prompt: "Five roles: where it sits, main job, what it knows about",
        columns: [
          { id: "where", label: "Sits where" },
          { id: "job", label: "Main job" },
          { id: "knows", label: "Knows about" },
        ],
        cards: [
          { id: "w1", text: "Client side, before the internet", col: "where" },
          { id: "w2", text: "In front of servers", col: "where" },
          { id: "w3", text: "In front of one server pool", col: "where" },
          { id: "w4", text: "Edge, in front of many services", col: "where" },
          { id: "w5", text: "Edge, one per client type", col: "where" },
          { id: "j1", text: "Hides clients from servers", col: "job" },
          { id: "j2", text: "Hides servers, ends TLS, caches", col: "job" },
          { id: "j3", text: "Spreads load over identical instances", col: "job" },
          { id: "j4", text: "Routes by API, applies edge policy", col: "job" },
          { id: "j5", text: "Shapes payloads for one client", col: "job" },
          { id: "k1", text: "Which sites clients visit", col: "knows" },
          { id: "k2", text: "Hosts and paths, not meaning", col: "knows" },
          { id: "k3", text: "Instance health and load", col: "knows" },
          { id: "k4", text: "Routes, clients, API policies", col: "knows" },
          { id: "k5", text: "That client's screens and needs", col: "knows" },
        ],
        compare: {
          rows: ["Forward proxy", "Reverse proxy", "Load balancer", "API gateway", "BFF"],
          reveal: true,
          guided: true,
          notes: [
            "Company or VPN proxy. Servers see the proxy, not the client.",
            "Clients see one address, not your servers. NGINX is a common one.",
            "Same code on every instance, so it only needs health and load.",
            "Adds API-aware routing, edge checks and optional aggregation. Kong and cloud gateways are examples.",
            "One gateway per client type, so mobile and web get different payloads.",
          ],
          summary: {
            title: "Overlap, not rivalry",
            points: [
              "One product (NGINX, Envoy) can be proxy, load balancer and gateway.",
              "Gateway = reverse proxy + API awareness. Load balancer = spreading load.",
              "Typical edge order: CDN, then load balancer, then gateway, then services.",
            ],
          },
        },
      },
    }),
    base({
      short: "Pipeline",
      tag: "TECHNIQUE",
      title: "What happens to one request?",
      sim: PIPELINE_SIM,
      text: [
        "The gateway runs a fixed pipeline: <b>TLS, route, edge checks, forward, response, error path</b>. There are <b>7 frames</b>. Press the arrow to step through them.",
        "Watch the <b>Service reached?</b> row. At frame 4 the gateway rejects with <b>401</b> and the service is never touched. That is the point of edge checks: bad traffic dies early.",
        "At the end a backend times out and the gateway returns <b>504</b>. Auth, rate limiting and service discovery are only named stages here, each with its own topic.",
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
      text: [
        "Rule: <b>edge concerns yes, business logic no</b>. If every request needs it and it does not depend on what the business means, it can live at the gateway.",
        "Tap a card, then a column. Merging three service calls into one response (<b>aggregation</b>) is allowed, but it is the grey zone: add pricing or validation rules and you have a <b>god gateway</b> that every team must change. A merged response is only as fast as its slowest backend, so set timeouts.",
        "The gateway also does only a <b>coarse</b> auth check. Services still decide per-record permissions.",
      ],
      learned: 4,
      board: {
        mode: "sort",
        prompt: "Tap a responsibility, then say where it lives.",
        columns: [
          { id: "gateway", label: "Gateway", help: "Edge, same for every request", tone: "good" },
          { id: "service", label: "Service", help: "Business meaning", tone: "bad" },
        ],
        cards: [
          {
            id: "tls",
            text: "TLS termination",
            col: "gateway",
            why: "Every request needs it and it knows nothing about the business.",
          },
          {
            id: "route",
            text: "Routing by path",
            col: "gateway",
            why: "Choosing a target from the URL is the gateway's core job.",
          },
          { id: "log", text: "Request logging", col: "gateway", why: "One place sees every request, so one place can log it." },
          {
            id: "proto",
            text: "Protocol translation (REST to gRPC)",
            col: "gateway",
            why: "Clients and services can differ without either changing.",
          },
          {
            id: "auth",
            text: "Coarse auth check (valid token?)",
            col: "gateway",
            why: "Reject bad tokens early. Services still check what the user may see.",
          },
          {
            id: "rate",
            text: "Rate limit per client",
            col: "gateway",
            why: "It protects every service at once, before they spend work.",
          },
          {
            id: "agg",
            text: "Merge 3 calls into one response",
            col: "gateway",
            why: "Allowed, but it waits for the slowest call. Keep it to merging, or logic creeps in.",
          },
          {
            id: "price",
            text: "Pricing rules",
            col: "service",
            why: "Business logic. A gateway holding it becomes a team bottleneck.",
          },
          {
            id: "valid",
            text: "Order validation",
            col: "service",
            why: "Depends on order data and rules that the owning team changes.",
          },
          { id: "perm", text: "Per-record permissions", col: "service", why: "Only the service knows who owns record 42." },
          { id: "join", text: "Database joins", col: "service", why: "Data access belongs with the service that owns the data." },
        ],
      },
    }),
    base({
      short: "Cost",
      tag: "TECHNIQUE",
      title: "What does the gateway cost?",
      sim: GATEWAY_COST_SIM,
      text: [
        "Four costs: an <b>extra hop</b> of latency, a <b>single point of failure</b> unless replicated, a <b>team bottleneck</b>, and <b>logic creep</b>. Every number here is <b>illustrative</b>.",
        "Start with no switch on (2 replicas, light routing). Flip <b>1 replica, gateway fails</b>: compare <b>Success rate</b> (falls to 0%) with <b>2 replicas, one fails</b> (stays near 98%).",
        "Then flip <b>1 replica, heavy work on</b> and <b>2 replicas, heavy work on</b>. Compare <b>Added latency</b> and <b>Gateway load: heavy work</b>. Fixes: run 2+ replicas behind a load balancer, keep the gateway thin, and one gateway per client type (BFF) if one team blocks the rest.",
      ],
      learned: 5,
    }),
    base({
      short: "Decide",
      tag: "SOLUTION",
      title: "Reverse proxy, gateway or gateway plus BFF?",
      text: [
        "Choose by what you need, then say the <b>cost accepted</b>. Start with the simplest piece that does the job.",
        "Before you open a scenario, say your choice and the cost aloud. Then compare with the tempting answer, the better one and the price.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "monolith",
            label: "One monolith needs TLS and caching",
            rows: [
              ["Tempting", "A full API gateway with routing rules", "bad"],
              ["Better", "A plain reverse proxy (NGINX) for TLS, caching, compression", "good"],
              ["Cost accepted", "Still an extra hop, and no API-aware policies yet"],
            ],
            verdict:
              "There is one backend and nothing to route between, so a gateway adds moving parts for no gain. Upgrade when services multiply.",
          },
          {
            id: "public",
            label: "Public API, many teams and services",
            rows: [
              ["Tempting", "Each team adds its own auth and limits", "bad"],
              ["Better", "One API gateway: routing, coarse auth, rate limits, logging", "good"],
              ["Cost accepted", "An extra hop, and you must replicate it and keep logic out"],
            ],
            verdict:
              "Shared edge rules in one place, one address for partners. Run 2+ replicas so it is not a single point of failure.",
          },
          {
            id: "bff",
            label: "Mobile and web need different payloads",
            rows: [
              ["Tempting", "One shared gateway with if-mobile branches", "bad"],
              ["Better", "A gateway at the edge, plus one BFF per client type", "good"],
              ["Cost accepted", "More services to run, and some duplicated code"],
            ],
            verdict:
              "Each client team shapes its own responses without blocking the other. The shared gateway keeps TLS and limits.",
          },
          {
            id: "internal",
            label: "Internal service-to-service traffic",
            rows: [
              ["Tempting", "Route every internal call via the gateway", "bad"],
              ["Better", "Direct calls, or a service mesh for retries and mTLS", "good"],
              ["Cost accepted", "Each service handles its own discovery and timeouts"],
            ],
            verdict:
              "The gateway is for edge (north-south) traffic. Sending internal calls through it adds a hop and a bottleneck for nothing.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        'Tap each card to turn it. The 30-second answer: <b>"An API gateway is a reverse proxy that is API-aware. It gives clients one front door, ends TLS, routes by path, runs coarse edge checks like auth and rate limits, and returns clean errors. It costs an extra hop, so I run 2+ replicas behind a load balancer and keep business logic in services."</b>',
        "Next topics: rate limiting, authentication and service discovery.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Three roles",
            sub: "proxy, LB, gateway",
            back: "Reverse proxy hides servers. Load balancer spreads load. Gateway adds API routing and edge policy. One product can be all three.",
          },
          {
            id: "f2",
            text: "2. Pipeline order",
            sub: "per request",
            back: "TLS, route, edge checks (auth, rate limit), forward to a healthy instance, response, error mapping (401, 429, 504).",
          },
          {
            id: "f3",
            text: "3. The four costs",
            sub: "and fixes",
            back: "Extra hop (keep it thin), single point of failure (2+ replicas), bottleneck (BFF per client), logic creep (no business rules).",
          },
          {
            id: "f4",
            text: "4. The rule",
            sub: "what goes in",
            back: "Edge concerns yes, business logic no. Aggregation is allowed, pricing and validation are not.",
          },
          {
            id: "f5",
            text: "5. Where it sits",
            sub: "north-south",
            back: "CDN, then load balancer, then gateway, then services. Service-to-service calls usually skip it.",
          },
          {
            id: "f6",
            text: "6. Go deeper",
            sub: "own topics",
            back: "Rate limiting, authentication and service discovery are only named stages here. Each has its own topic.",
          },
        ],
      },
    }),
  ],
};
