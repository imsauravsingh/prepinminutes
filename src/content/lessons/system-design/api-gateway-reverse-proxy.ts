import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { apiGatewayWorkflow } from "./workflows/api-gateway";
import { reverseProxyWorkflow } from "./workflows/reverse-proxy";

/*
 * API Gateway & Reverse Proxy Architecture (CMP002). The candidate leaves able to say why one front door exists, tell reverse proxy,
 * load balancer, gateway and BFF apart, walk a request through the gateway pipeline, say what belongs in the gateway, state its costs
 * and what mitigates each, and choose proxy only, gateway or gateway plus BFF for a scenario.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (topology is the lesson) · 3 exchanges + columns · 4 PrepSim trace ·
 * 5 exchanges + explain · 6 PrepSim live · 7 PrepCompare · 8 exchanges + explain recap.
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

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: one front door, logic stays in services",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [70, 60, "Web app"],
        [70, 160, "Mobile app"],
        [270, 110, "API gateway", "TLS · auth · limits · 2+"],
        [500, 40, "Orders"],
        [500, 110, "Payments"],
        [500, 180, "Catalog"],
      ],
      edges: [
        [0, 2, "HTTPS"],
        [1, 2, "HTTPS"],
        [2, 3, "/orders"],
        [2, 4, "/pay"],
        [2, 5, "/catalog"],
      ],
      description:
        "Web and mobile clients call one API gateway, run as at least two replicas. It does TLS, coarse auth and rate limits, then routes by path to the Orders, Payments and Catalog services.",
    },
    takeaway: "Clients know one address. Edge work happens once; pricing and per-record permissions stay in the services.",
  },
  {
    name: "Rejected at the edge",
    topology: {
      nodes: [
        [65, 40, "Client"],
        [282, 40, "Gateway", "checks token"],
        [282, 135, "Orders", "never called"],
      ],
      edges: [
        [0, 1, "no token → 401"],
        [1, 2, "not forwarded", true],
      ],
      description: "A request without a token is answered 401 by the gateway and never reaches the Orders service.",
    },
    takeaway: "Bad requests stop at the door, so services spend nothing on them.",
  },
  {
    name: "Mobile BFF aggregates",
    topology: {
      nodes: [
        [52, 86, "Mobile"],
        [172, 86, "Mobile BFF"],
        [292, 30, "Orders"],
        [292, 86, "Profile"],
        [292, 142, "Stock"],
      ],
      edges: [
        [0, 1, "1 call"],
        [1, 2],
        [1, 3],
        [1, 4],
      ],
      description:
        "The phone makes one call to its backend-for-frontend, which calls Orders, Profile and Stock and returns one shaped response.",
    },
    takeaway: "One round trip over the mobile network; the fan-out happens inside the data centre.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Clients should not know every service",
  overview: {
    title: "What should sit in front of your services?",
    context:
      "A shop has a website, a mobile app and partners calling its API. Behind them run Users, Orders and Payments, each owned by a different team. Each piece in front of them does a different job. Ask how many backends there are, who calls them, and whether different clients need different responses.",
    workflow: [
      {
        name: "API gateway",
        what: "One front door for many services. It knows the APIs, so it checks tokens and limits.",
        map: apiGatewayWorkflow,
      },
      {
        name: "Reverse proxy",
        what: "One front door for one app. It hides the server, opens HTTPS and saves pages.",
        map: reverseProxyWorkflow,
      },
    ],
    options: [
      {
        name: "Reverse proxy",
        interaction: "Hides servers behind one address; ends TLS, caches, compresses.",
        useWhen: "One backend, or a few, needs TLS, caching and compression.",
        poorFit: "Many services need per-API rules such as rate limits per client.",
        example: "NGINX in front of the shop’s one app server serves cached pages and ends HTTPS.",
        benefit: "Simple, fast and well understood.",
        cost: "Knows hosts and paths, not API meaning, so policy per API is manual.",
        limitation: "Adds a hop and needs its own redundancy.",
      },
      {
        name: "Load balancer",
        interaction: "Spreads requests over identical instances of one service.",
        useWhen: "One service runs on several identical instances.",
        poorFit: "Requests must go to different services based on the API path.",
        example: "Four Orders instances share traffic; one fails its health check and stops receiving requests.",
        benefit: "More capacity and survives an instance failure.",
        cost: "Health checks and capacity to run.",
        limitation: "It does not know about tokens, quotas or API versions.",
      },
      {
        name: "API gateway",
        interaction: "Routes by API and applies edge policy for many services.",
        useWhen: "Many services and many clients share TLS, auth checks, rate limits and logging.",
        poorFit: "A single monolith with nothing to route between.",
        example: "GET /orders/42 goes to Orders after the gateway checks the token and the caller’s rate limit.",
        benefit: "One front door; shared edge work done once.",
        cost: "Every request pays an extra hop, and it must run as 2+ replicas.",
        limitation: "Business rules creep in unless the team keeps it thin.",
      },
      {
        name: "BFF",
        interaction: "A gateway built for one client type.",
        useWhen: "Mobile and web need different payloads and different release speeds.",
        poorFit: "All clients want the same responses.",
        example: "The mobile BFF returns a small home screen; the web BFF returns a richer one.",
        benefit: "Each client team shapes its responses without blocking others.",
        cost: "More services to run, and some duplicated code.",
        limitation: "Still sits behind the shared gateway for TLS and limits.",
      },
    ],
    stages: [
      { label: "Front door", summary: "One address for clients instead of one per service." },
      { label: "Roles", summary: "Proxy, load balancer, gateway and BFF overlap; name the job." },
      { label: "Pipeline", summary: "TLS, route, edge checks, forward, response, error mapping." },
      { label: "Boundary", summary: "Edge concerns in, business logic out." },
      { label: "Cost", summary: "Extra hop, single point of failure, bottleneck, logic creep." },
    ],
    comparisons: [
      {
        label: "One backend or many",
        question: "How much does the front door need to understand?",
        cases: [
          {
            situation: "A shop runs one monolith. It needs HTTPS, cached images and compression.",
            choice: "Reverse proxy",
            path: ["Browser", "NGINX", "Monolith"],
            benefit: "TLS, caching and compression with very little to operate.",
            cost: "No per-API policy. When services multiply, routing rules grow by hand.",
          },
          {
            situation: "Twelve services, three client types and partners with rate limits per API key.",
            choice: "API gateway",
            path: ["Client", "Gateway checks", "Owning service"],
            benefit: "Token checks, limits and logs in one place, and clients know one address.",
            cost: "An extra hop and a component that must never go down. Run 2+ replicas.",
          },
        ],
        exercise: {
          prompt:
            "The mobile team now ships weekly and needs smaller responses than the website. The gateway team reviews every change. What would you change?",
          choices: [
            {
              label: "Add a mobile BFF",
              consequence:
                "The mobile team owns its payloads and ships on its own schedule. You run one more service and some code is duplicated between BFFs.",
            },
            {
              label: "Add if-mobile rules in the gateway",
              consequence:
                "It works today, but the gateway now holds client logic and every mobile change waits for the gateway team.",
            },
            {
              label: "Let mobile call services directly",
              consequence:
                "The app needs every service address again and each service repeats token checks and limits. You lose the front door.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "Without a front door, web and mobile clients must know <b>every service address</b>, and each service repeats TLS, auth checks, logging and rate limits.",
    "Compare the four pieces that can sit in front of services, then try the scenario. Real examples: NGINX, Envoy, Kong and cloud API gateways.",
  ],
  metrics: { addr: ["One per service", "bad"], edge: ["Copied per service"], risk: ["Moved service breaks clients"] },
  learned: 0,
});

export const apiGatewayLesson: Lesson = {
  slug: "api-gateway-reverse-proxy",
  title: "API Gateway & Reverse Proxy Architecture",
  subtitle: "One front door for many services: what it does, what stays out, and what it costs.",
  level: "Intermediate",
  minutes: 11,
  nodes: [
    { id: "client", label: "Clients", sub: "web + mobile", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "gw", label: "API gateway", shape: "hex", color: "lb", icon: "server", u: 7, v: 4, size: 1.0 },
    { id: "users", label: "Users service", shape: "hex", color: "server", icon: "server", u: 14, v: -2, size: 0.9 },
    { id: "orders", label: "Orders service", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 0.9 },
    { id: "pay", label: "Payments service", shape: "hex", color: "server", icon: "server", u: 14, v: 10, size: 0.9 },
  ],
  links: [
    { a: "client", b: "gw" },
    // All three direct calls leave the clients on one line, then branch off.
    {
      a: "client",
      b: "users",
      via: [
        [3.5, 4],
        [3.5, -2],
      ],
    },
    { a: "client", b: "orders" },
    {
      a: "client",
      b: "pay",
      via: [
        [3.5, 4],
        [3.5, 10],
      ],
    },
    { a: "gw", b: "users", via: [[7, -2]] },
    { a: "gw", b: "orders" },
    { a: "gw", b: "pay", via: [[7, 10]] },
  ],
  metricsSpec: [
    { id: "addr", label: "Addresses clients know", icon: "server" },
    { id: "edge", label: "Edge work", icon: "activity" },
    { id: "risk", label: "Watch for", icon: "alert" },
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
    OVERVIEW,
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
      metrics: { addr: ["3", "bad"], edge: ["Copied per service"], risk: ["Moved service breaks clients"] },
      text: [
        "Tap <b>1 · Direct calls</b>: three addresses, and every service repeats TLS and auth. Tap <b>2 · Via the gateway</b>: one address, and the edge work happens once.",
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
            metrics: { addr: ["3", "bad"], edge: ["Copied per service"], risk: ["Moved service breaks clients"] },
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
            metrics: { addr: ["1", "good"], edge: ["Done once"], risk: ["Extra hop"] },
          },
          text: "One address for clients. Routing and shared edge work live in one place. The answer to give: one front door for routing and shared edge concerns.",
        },
      ],
    }),
    base({
      short: "Four roles",
      tag: "TECHNIQUE",
      title: "Proxy, load balancer or gateway?",
      exchanges: [exchanges.proxy, exchanges.gateway],
      text: [
        "The names overlap, so say what each is <b>for</b>. A reverse proxy hides servers. A load balancer spreads traffic over identical instances. A gateway routes by API and applies edge policy for many services. A BFF is a gateway for one client type.",
        "<b>One product can play several roles.</b> NGINX or Envoy can be a reverse proxy, a load balancer and a gateway at once. Open <b>Comparison table</b> and reveal one role at a time.",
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
      metrics: { addr: ["1"], edge: ["Name the job"], risk: ["Confusing the roles"] },
    }),
    base({
      short: "Pipeline",
      tag: "TECHNIQUE",
      title: "What happens to one request?",
      sim: PIPELINE_SIM,
      text: [
        "The gateway runs a fixed pipeline: <b>TLS, route, edge checks, forward, response, error path</b>. Press the arrow to step through <b>7 frames</b>.",
        "Watch <b>Service reached?</b>. At frame 4 the gateway answers <b>401</b> and Orders is never touched: bad traffic dies early. At the end a backend times out and the gateway returns a clean <b>504</b>.",
      ],
      learned: 3,
      note: {
        type: "tip",
        title: "Edge, not everywhere",
        text: "The gateway handles north-south traffic from outside. Calls between services (east-west) usually go direct or through a service mesh.",
      },
      metrics: { addr: ["1"], edge: ["TLS → route → checks"], risk: ["Timeouts"] },
    }),
    base({
      short: "Boundary",
      tag: "TECHNIQUE",
      title: "What belongs in the gateway?",
      exchanges: [exchanges.rejected, exchanges.aggregate],
      explain: [
        {
          label: "Edge work",
          question: "Which jobs are the same for every request?",
          example:
            "TLS, routing by path, request logging, a coarse token check, rate limits per client and REST-to-gRPC translation.",
          reasoning:
            "None of them depends on what an order or a payment means, and doing them once protects every service before it spends work. They belong at the gateway.",
        },
        {
          label: "Aggregation",
          question: "Can the gateway merge three calls into one screen?",
          example: "The mobile order screen needs the buyer from Users, the order from Orders and the status from Payments.",
          reasoning:
            "Allowed, but the reply is only as fast as the slowest call, so set timeouts. Keep it to merging. If shaping grows per client, move it to a BFF.",
        },
        {
          label: "Business rules",
          question: "Why not put pricing or order validation there too?",
          example: "Pricing changes every sprint and validation depends on order data owned by the Orders team.",
          reasoning:
            "Every team would then wait on the gateway team, and one deploy could break all APIs. That is a god gateway. Keep business rules in the owning service.",
        },
        {
          label: "Permissions",
          question: "If the gateway checked the token, is the user allowed to see order 42?",
          example: "A valid token belongs to user 7. Order 42 belongs to user 9.",
          reasoning:
            "The gateway only knows the token is valid. Only the Orders service knows who owns order 42, so it still checks per-record access.",
        },
      ],
      text: [
        "Rule: <b>edge concerns yes, business logic no</b>. If every request needs it and it does not depend on what the business means, it can live at the gateway.",
        "Open <b>Worked example</b> and walk the four cases. Aggregation is the grey zone that turns into logic creep.",
      ],
      learned: 4,
      metrics: { addr: ["1"], edge: ["Edge only"], risk: ["Logic creep"] },
    }),
    base({
      short: "Cost",
      tag: "TECHNIQUE",
      title: "What does the gateway cost?",
      sim: GATEWAY_COST_SIM,
      text: [
        "Four costs: an <b>extra hop</b>, a <b>single point of failure</b> unless replicated, a <b>bottleneck</b>, and <b>logic creep</b>. Every number is <b>illustrative</b>.",
        "Flip <b>1 replica, gateway fails</b> and compare <b>Success rate</b> with <b>2 replicas, one fails</b>. Then compare <b>Added latency</b> for heavy work on one and two replicas. Fixes: 2+ replicas behind a load balancer, keep it thin, and a BFF if one team blocks the rest.",
      ],
      learned: 5,
      metrics: { addr: ["1"], edge: ["Keep it thin"], risk: ["SPOF + extra hop"] },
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
      metrics: { addr: ["Fit the traffic"], edge: ["Simplest that works"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What problem did the front door solve?",
          example:
            "Web and mobile clients knew three service addresses, and each service repeated TLS, token checks and rate limits.",
          reasoning: "One address for clients and edge work done once. Moving a service no longer breaks any client.",
        },
        {
          label: "Decision",
          question: "What goes in the gateway?",
          example: "TLS, routing by path, coarse auth, rate limits, logging and clean errors such as 401, 429 and 504.",
          reasoning: "Edge concerns only. Pricing, validation and per-record permissions stay in the owning services.",
        },
        {
          label: "Change the choice",
          question: "What if the gateway goes down, or one team blocks the rest?",
          example: "With one replica, a crash takes every API offline even though every service is healthy.",
          reasoning:
            "Run 2+ replicas behind a load balancer and keep the gateway thin. If client teams wait on each other, add a BFF per client type.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“An API gateway is a reverse proxy that is API-aware. It gives clients one front door, ends TLS, routes by path, runs coarse auth and rate limits, and returns clean errors.”",
          reasoning:
            "Add the cost: “It is an extra hop and a possible single point of failure, so I run 2+ replicas and keep business logic in services.” Next topics: rate limiting, authentication and service discovery.",
        },
      ],
      text: [
        "“An API gateway is a reverse proxy that is API-aware: one front door that ends TLS, routes by path, runs coarse edge checks and returns clean errors.”",
        "“It costs an extra hop, so I run 2+ replicas behind a load balancer, keep business logic in services, and add a BFF per client type if teams block each other.”",
      ],
      learned: 6,
      metrics: { addr: ["1"], edge: ["Edge only"], risk: ["Replicas + thin"] },
    }),
  ],
};
