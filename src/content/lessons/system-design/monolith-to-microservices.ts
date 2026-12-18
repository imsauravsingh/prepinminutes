import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Monolith to microservices. The candidate leaves able to say what splitting buys and costs, where to cut, how to migrate
 * with a strangler, and when to stay monolith.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (one DB vs DB per service is the lesson) · 3 exchanges + columns ·
 * 4 PrepSim live · 5 exchanges + explain · 6 PrepSim trace · 7 PrepCompare · 8 exchanges + explain recap.
 * All simulated numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

export const SPLIT_COST_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "What a split changes at run time (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 checkouts",
  nodes: [
    { id: "client", label: "Checkout", color: "client" },
    { id: "orders", label: "Orders", sub: "calls inventory", color: "server" },
    { id: "inventory", label: "Inventory", sub: "own service in network mode", color: "db" },
  ],
  paths: [
    { id: "inproc", label: "In-process call", weight: 100, hops: ["client", "orders"], ms: 25, tone: "good" },
    { id: "inprocSlow", label: "In-process, slow code", weight: 0, hops: ["client", "orders"], ms: 60, tone: "warn" },
    { id: "net", label: "Network call, healthy", weight: 0, hops: ["client", "orders", "inventory"], ms: 90, tone: "good" },
    {
      id: "netSlow",
      label: "Network, slow, no timeout",
      weight: 0,
      hops: ["client", "orders", "inventory"],
      ms: 2500,
      tone: "warn",
    },
    {
      id: "netFail",
      label: "Network, stuck then error",
      weight: 0,
      hops: ["client", "orders", "inventory"],
      ms: 5000,
      tone: "bad",
    },
    { id: "netFb", label: "Timeout, fallback answer", weight: 0, hops: ["client", "orders", "inventory"], ms: 520, tone: "warn" },
    {
      id: "netFbFail",
      label: "Timeout, fallback also fails",
      weight: 0,
      hops: ["client", "orders", "inventory"],
      ms: 520,
      tone: "bad",
    },
  ],
  counters: [
    { label: "Request latency (avg ms)", value: "avg", warnAbove: 300 },
    { label: "Error rate", value: { path: ["netFail", "netFbFail"], as: "pct" }, warnAbove: 5 },
    {
      label: "Checkouts that cross the network",
      value: { path: ["net", "netSlow", "netFail", "netFb", "netFbFail"], as: "pct" },
    },
  ],
  switches: [
    {
      id: "inproc",
      label: "In-process call, healthy",
      weights: { inproc: 100, inprocSlow: 0, net: 0, netSlow: 0, netFail: 0, netFb: 0, netFbFail: 0 },
      note: "Orders calls inventory as a function call: about <b>25 ms</b> in total, <b>0%</b> errors, <b>0%</b> network calls.",
    },
    {
      id: "inprocSlow",
      label: "In-process, slow inventory code",
      weights: { inproc: 0, inprocSlow: 100, net: 0, netSlow: 0, netFail: 0, netFb: 0, netFbFail: 0 },
      note: "Slow code adds latency (about <b>60 ms</b>) but there is no network to fail: errors stay <b>0%</b>. The cost is elsewhere: one shared deploy.",
    },
    {
      id: "net",
      label: "Network call, healthy",
      weights: { inproc: 0, inprocSlow: 0, net: 100, netSlow: 0, netFail: 0, netFb: 0, netFbFail: 0 },
      note: "Same logic, now a call over the network: about <b>90 ms</b> and every checkout depends on a second service being reachable.",
    },
    {
      id: "netSlow",
      label: "Network, slow inventory, no timeout",
      weights: { inproc: 0, inprocSlow: 0, net: 0, netSlow: 60, netFail: 40, netFb: 0, netFbFail: 0 },
      note: "Orders waits on inventory with no limit. Latency climbs past <b>3,000 ms</b> and <b>40%</b> of checkouts end in errors as waiting requests pile up. This is the cascade.",
    },
    {
      id: "netSlowFb",
      label: "Network, slow inventory, timeout and fallback",
      weights: { inproc: 0, inprocSlow: 0, net: 0, netSlow: 0, netFail: 0, netFb: 90, netFbFail: 10 },
      note: "Orders gives up after <b>500 ms</b> and answers with a fallback (for example, assume in stock). Latency drops to about <b>520 ms</b> and errors fall to <b>10%</b>. Mechanics: see resilience topics.",
    },
  ],
};

export const MIGRATION_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Strangler migration of one capability (Reviews)",
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "traffic", label: "Traffic", text: true },
    { id: "data", label: "Reviews data", text: true },
    { id: "code", label: "Old code", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 of 6: modular monolith", traffic: "100% monolith", data: "one shared DB", code: "Reviews is a module" },
      hot: "stage",
      note: "Start by enforcing module boundaries inside the one deployable. Reviews may only talk to others through a small interface. This alone is often enough.",
    },
    {
      vars: {
        stage: "2 of 6: add routing layer",
        traffic: "100% via router to monolith",
        data: "one shared DB",
        code: "Reviews is a module",
      },
      hot: "traffic",
      note: "Put a router in front (a box here; see api-gateway-reverse-proxy). Nothing changes for users yet, but now traffic can be steered per capability.",
    },
    {
      vars: {
        stage: "3 of 6: extract one service",
        traffic: "100% via router to monolith",
        data: "service reads the shared DB",
        code: "Reviews is a module",
      },
      hot: "stage",
      note: "Extract one low-coupling capability first: Reviews. The new service runs next to the monolith, unused. The monolith stays as the fallback.",
    },
    {
      vars: {
        stage: "4 of 6: route a slice",
        traffic: "5% to Reviews, 95% monolith",
        data: "service reads the shared DB",
        code: "Reviews is a module",
      },
      hot: "traffic",
      note: "Send 5% of traffic to the new service and watch errors and latency. If they worsen, the router sends it back. Raise the share step by step.",
    },
    {
      vars: {
        stage: "5 of 6: move its data",
        traffic: "100% to Reviews",
        data: "copy, dual write, verify, cut over",
        code: "Reviews is a module",
      },
      hot: "data",
      tone: "warn",
      note: "Data moves last and carefully. Cost: for a sync period every write goes to both stores, they can drift, and you must verify them before the old copy is dropped.",
    },
    {
      vars: {
        stage: "6 of 6: retire old code",
        traffic: "100% to Reviews",
        data: "owned by Reviews only",
        code: "deleted after a stable period",
      },
      hot: "code",
      tone: "good",
      note: "Only after the piece is proven do you delete the module. Then pick the next capability and repeat. Never a big-bang rewrite.",
    },
    {
      vars: { stage: "Done, keep watching", traffic: "100% to Reviews", data: "owned by Reviews only", code: "deleted" },
      hot: "stage",
      tone: "warn",
      note: "<b>Rollback trigger:</b> error rate or latency worse than the old baseline, so the router flips back. <b>Revisit trigger:</b> calls per request keep growing, or the team now deploys together anyway.",
    },
  ],
};

/** Message diagrams reused across steps: the shop's Orders, Payments, Inventory and Catalog. */
const exchanges = {
  inproc: {
    name: "Monolith: function call",
    caller: "Orders module",
    service: "Inventory module",
    messages: [
      { direction: "send", label: "reserve(sku 42, qty 2) · same process" },
      { direction: "receive", label: "Reserved · same transaction as the order row" },
    ],
    takeaway: "Nanoseconds, no network to fail, and one database transaction covers the order and the stock.",
  },
  net: {
    name: "Microservices: network call",
    caller: "Orders service",
    service: "Inventory service",
    messages: [
      { direction: "send", label: "POST /reservations · sku 42, qty 2, timeout 500 ms" },
      { direction: "receive", label: "201 Created · or a timeout, a 503, or no answer" },
    ],
    takeaway:
      "Milliseconds, and a new way to fail. The order and the reservation now commit in two databases, so no single transaction covers both.",
  },
  capability: {
    name: "Capability boundary",
    caller: "Orders service",
    service: "Payments service",
    messages: [
      { direction: "send", label: "Charge order 42 · one call" },
      { direction: "receive", label: "Charged · Payments wrote its own payments table" },
    ],
    takeaway: "One call per business action. Payments owns its data, so its team changes the schema without asking Orders.",
  },
  chatty: {
    name: "Nano-services",
    caller: "Orders service",
    service: "5 tiny services",
    messages: [
      { direction: "send", label: "getPrice, getTax, getDiscount, getStock, getShipping" },
      { direction: "receive", label: "5 replies · the order waits for the slowest, and fails if any fails" },
    ],
    takeaway: "Latency and failure multiply with every hop. If they always deploy together, they are one service in five pieces.",
  },
  strangler: {
    name: "Strangler router",
    caller: "Router",
    service: "Reviews service / monolith",
    messages: [
      { direction: "send", label: "5% of GET /reviews/* to the new Reviews service" },
      { direction: "receive", label: "Errors above baseline? Route 100% back to the monolith" },
    ],
    takeaway: "The router makes every step reversible. Data moves last, after the new service has proven itself.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: modular monolith, extract only what hurts",
    wide: true,
    topology: {
      width: 660,
      height: 220,
      nodes: [
        [60, 110, "Users"],
        [235, 110, "Router", "strangler facade"],
        [420, 50, "Monolith", "orders · catalog"],
        [420, 170, "Payments", "extracted"],
        [590, 50, "Monolith DB"],
        [590, 170, "Payments DB"],
      ],
      edges: [
        [0, 1, "requests"],
        [1, 2, "most paths"],
        [1, 3, "/payments"],
        [2, 4],
        [3, 5],
        [3, 2, "events", true],
      ],
      description:
        "A router in front sends most paths to the modular monolith and only /payments to the extracted Payments service. Each owns its database, and Payments tells the monolith about changes with events.",
    },
    takeaway: "Start with clear module boundaries. Extract the part that needs its own scaling or release pace, behind a router.",
  },
  {
    name: "Inside the monolith",
    topology: {
      nodes: [
        [72, 86, "Orders module"],
        [266, 86, "Payments module"],
      ],
      edges: [[0, 1, "call · µs"]],
      description: "Inside one process, Orders calls Payments as a function and one transaction covers both.",
    },
    takeaway: "Fast and transactional, but one deploy for everything.",
  },
  {
    name: "After the split",
    topology: {
      nodes: [
        [65, 40, "Orders"],
        [282, 40, "Payments"],
        [65, 135, "Orders DB"],
        [282, 135, "Payments DB"],
      ],
      edges: [
        [0, 1, "HTTP · ms"],
        [0, 2],
        [1, 3],
      ],
      description: "After the split, Orders calls Payments over the network and each has its own database.",
    },
    takeaway: "Independent deploys, paid for with network failures and no shared transaction.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "One deployable or many?",
  overview: {
    title: "How should a growing shop be structured?",
    context:
      "A shop sells products, takes payments and tracks stock. It started with five engineers and now has two hundred. One shape makes calls and transactions easy; the other makes releases and scaling independent. Ask what hurts today: load on one part, teams blocking each other, or neither.",
    options: [
      {
        name: "Monolith",
        interaction: "One codebase, one deployable, usually one database.",
        useWhen: "A small team is still learning the domain.",
        poorFit: "Many teams block each other on one release train.",
        example: "Orders calls inventory as a function, and one transaction writes the order and the stock change.",
        benefit: "Simple calls, one transaction, one log, one thing to run.",
        cost: "Every change ships the whole app, and the whole app scales together.",
        limitation: "Without discipline, modules reach into each other and the code tangles.",
      },
      {
        name: "Modular monolith",
        interaction: "One deployable with enforced module boundaries.",
        useWhen: "You want clean boundaries now and the option to split later.",
        poorFit: "One part needs ten times the capacity or a separate release cadence today.",
        example: "Shopify runs a large modular monolith: modules talk only through small interfaces.",
        benefit: "Most of the clarity of services with none of the network cost.",
        cost: "Boundaries need tooling and review to stay enforced.",
        limitation: "Still one release and one scaling unit.",
      },
      {
        name: "Microservices",
        interaction: "Independent deployables, each owning its data, calling over the network.",
        useWhen: "Teams must ship on their own, or one capability scales very differently.",
        poorFit: "A small team with no tracing, alerts or on-call practice.",
        example: "Payments ships three times a day without waiting for the Catalog team.",
        benefit: "Independent releases, independent scaling, contained failures.",
        cost: "Network calls, partial failure, no cross-service transaction, more to operate.",
        limitation: "A shared database or chatty calls turn it into a distributed monolith.",
      },
    ],
    stages: [
      { label: "Two shapes", summary: "One deployable and one DB, or many deployables each owning data." },
      { label: "Trade-offs", summary: "Independence costs network failure, transactions and operations." },
      { label: "Boundaries", summary: "Cut by business capability; never share a database." },
      { label: "Migration", summary: "Strangle one capability at a time; move data last." },
    ],
    comparisons: [
      {
        label: "What hurts today",
        question: "Is the pain load, teams, or nothing yet?",
        cases: [
          {
            situation: "Three engineers are building an MVP. The domain changes every week.",
            choice: "Modular monolith",
            path: ["One codebase", "Enforced modules", "One deploy"],
            benefit: "Fast changes and one transaction. Boundaries keep a later split possible.",
            cost: "One release for everything, and a shared scaling limit later.",
          },
          {
            situation: "Two hundred engineers wait on one release train every week.",
            choice: "Split by capability",
            path: ["Team per capability", "Own service + data", "Independent deploys"],
            benefit: "Each team ships without waiting for the others.",
            cost: "Sagas instead of transactions, distributed tracing and a platform team.",
          },
        ],
        exercise: {
          prompt:
            "The MVP grows. Image resizing now uses ten times more CPU than everything else, but there are still only six engineers. What would you change?",
          choices: [
            {
              label: "Extract only image resizing",
              consequence:
                "The hot part scales on its own and the rest stays simple. You accept one network hop and one more thing to run.",
            },
            {
              label: "Split everything into services",
              consequence: "Six engineers would run many pipelines and dashboards to solve a problem in one component.",
            },
            {
              label: "Scale the whole monolith up",
              consequence:
                "It works for a while and costs no design effort, but you pay for capacity the other parts do not need.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "A <b>monolith</b> ships as one deployable on one database. <b>Microservices</b> make each capability its own deployable that owns its data.",
    "Neither is the modern default. Segment merged services back, and Amazon Prime Video moved one monitoring service back into a monolith. Compare the shapes, then try the scenario.",
  ],
  metrics: { deploys: ["1 or many"], dbs: ["1 or one each"] },
  learned: 0,
});

const STRANGLER = base({
  short: "Strangler",
  tag: "TECHNIQUE",
  title: "Migrate one piece at a time",
  text: [
    "The <b>strangler</b> approach grows the new system around the old one, capability by capability, until the old code can be removed. This sim has 7 frames: press the arrow to advance.",
    "Watch the stage label, the traffic split and the data row. The data move is the risky bit, so it comes last and its cost is stated. A modular monolith first is also a fine place to stop.",
  ],
  learned: 4,
  sim: MIGRATION_SIM,
  metrics: { deploys: ["1 → 2, one slice at a time"], dbs: ["Data moves last"] },
});

export const monolithToMicroservicesLesson: Lesson = {
  slug: "monolith-to-microservices",
  title: "Architecture Styles: Monolith to Microservices",
  subtitle: "What splitting buys, what it costs, where to cut, and how to migrate without a rewrite.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "orders", label: "Orders", shape: "hex", color: "server", icon: "server", u: 0, v: 0, size: 0.9 },
    { id: "pay", label: "Payments", shape: "hex", color: "server", icon: "server", u: 7, v: 0, size: 0.9 },
    { id: "cat", label: "Catalog", shape: "hex", color: "server", icon: "server", u: 14, v: 0, size: 0.9 },
    { id: "odb", label: "DB", sub: "orders", shape: "cyl", color: "db", u: 0, v: 8, size: 0.9 },
    { id: "pdb", label: "DB", sub: "payments", shape: "cyl", color: "db", u: 7, v: 8, size: 0.9 },
    { id: "cdb", label: "DB", sub: "catalog", shape: "cyl", color: "db", u: 14, v: 8, size: 0.9 },
  ],
  links: [
    { a: "orders", b: "odb" },
    { a: "pay", b: "pdb" },
    { a: "cat", b: "cdb" },
    { a: "orders", b: "pay" },
    { a: "pay", b: "cat" },
  ],
  metricsSpec: [
    { id: "deploys", label: "Deploys", icon: "server" },
    { id: "dbs", label: "Databases", icon: "gauge" },
  ],
  learn: [
    "A monolith is one deployable and usually one database. Microservices are independent deployables that each own their data.",
    "Splitting buys independent deploys and scaling, and costs network failure, no shared transaction and more operations.",
    "Cut by business capability and owned data. A shared database or chatty calls make a distributed monolith.",
    "Migrate one capability at a time behind a router, move data last, and decide with the cost accepted.",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Two shapes",
      tag: "TECHNIQUE",
      title: "Same shop, two shapes",
      show: ["orders", "pay", "cat", "odb", "pdb", "cdb"],
      flows: [
        { from: "orders", to: "pay", kind: "request", count: 1, speed: 0.4, label: "in-process calls" },
        { from: "pay", to: "cat", kind: "request", count: 1, speed: 0.4 },
        { from: "orders", to: "odb", kind: "lookup", count: 1, speed: 0.4 },
      ],
      badges: {
        orders: { text: "all 3: one deploy", tone: "good" },
        odb: { text: "one DB", tone: "good" },
      },
      state: { pdb: "ghost", cdb: "ghost" },
      metrics: { deploys: ["1", "good"], dbs: ["1", "good"] },
      text: [
        "A <b>monolith</b> is one codebase shipped as one deployable, usually on one database. Orders, payments and catalog call each other as plain function calls, and one transaction can touch all three. Simple calls and transactions are what it makes easy.",
        "<b>Microservices</b> make each capability its own deployable that owns its data. Calls between them cross the network. Independent releases and independent scaling are what that makes easy.",
        "Tap the two stages. Neither is the modern default: Shopify runs a large modular monolith, Segment merged services back, and Amazon Prime Video moved one monitoring service back into a monolith.",
      ],
      learned: 1,
      focus: [
        {
          id: "mono",
          label: "1 · Monolith",
          view: {
            flows: [
              { from: "orders", to: "pay", kind: "request", count: 1, speed: 0.4, label: "in-process calls" },
              { from: "pay", to: "cat", kind: "request", count: 1, speed: 0.4 },
              { from: "orders", to: "odb", kind: "lookup", count: 1, speed: 0.4 },
            ],
            badges: {
              orders: { text: "all 3: one deploy", tone: "good" },
              odb: { text: "one DB", tone: "good" },
            },
            state: { pdb: "ghost", cdb: "ghost" },
            metrics: { deploys: ["1", "good"], dbs: ["1", "good"] },
          },
          text: "One deployable holding all three, one database. Calls are function calls and one transaction covers everything.",
        },
        {
          id: "split",
          label: "2 · Microservices",
          view: {
            flows: [
              { from: "orders", to: "pay", kind: "slow", count: 1, speed: 0.4, label: "network call" },
              { from: "pay", to: "cat", kind: "slow", count: 1, speed: 0.4 },
              { from: "orders", to: "odb", kind: "lookup", count: 1, speed: 0.4 },
              { from: "pay", to: "pdb", kind: "lookup", count: 1, speed: 0.4 },
              { from: "cat", to: "cdb", kind: "lookup", count: 1, speed: 0.4 },
            ],
            badges: { orders: { text: "deploy each alone", tone: "good" }, pdb: { text: "own DB each", tone: "good" } },
            state: { pdb: "ok", cdb: "ok" },
            metrics: { deploys: ["3", "warn"], dbs: ["3", "warn"] },
          },
          text: "Three services, three databases. The calls between them now cross the network and can fail.",
        },
      ],
    }),
    base({
      short: "Gain and pay",
      tag: "TECHNIQUE",
      title: "What splitting buys and what it costs",
      text: [
        "Compare the same call in both shapes, then open <b>Comparison table</b> and reveal one quality at a time. Microservices win on independent deploys, scaling and fault isolation. The monolith wins on data changes, debugging, call cost and operations.",
        'Say both sides. The honest answer to "what are the downsides?" is network calls, partial failure, no cross-service transaction, harder debugging and more to operate.',
      ],
      learned: 2,
      exchanges: [exchanges.inproc, exchanges.net],
      metrics: { deploys: ["1 vs many"], dbs: ["1 vs one each"] },
      board: {
        mode: "columns",
        columns: [
          { id: "mono", label: "Monolith" },
          { id: "micro", label: "Microservices" },
          { id: "win", label: "Who wins" },
        ],
        cards: [
          { id: "m1", text: "One release, all or nothing", col: "mono" },
          { id: "s1", text: "Release each service alone", col: "micro" },
          { id: "w1", text: "Microservices", col: "win" },
          { id: "m2", text: "Scale the whole app together", col: "mono" },
          { id: "s2", text: "Scale only the hot service", col: "micro" },
          { id: "w2", text: "Microservices", col: "win" },
          { id: "m3", text: "A bad bug can stop everything", col: "mono" },
          { id: "s3", text: "A failure can stay contained", col: "micro" },
          { id: "w3", text: "Microservices, if designed well", col: "win" },
          { id: "m4", text: "One ACID transaction across data", col: "mono" },
          { id: "s4", text: "No cross-service transaction", col: "micro" },
          { id: "w4", text: "Monolith", col: "win" },
          { id: "m5", text: "One log, one stack trace", col: "mono" },
          { id: "s5", text: "Trace one request across services", col: "micro" },
          { id: "w5", text: "Monolith", col: "win" },
          { id: "m6", text: "Calls are in-process, fast, reliable", col: "mono" },
          { id: "s6", text: "Calls cross a network and can fail", col: "micro" },
          { id: "w6", text: "Monolith", col: "win" },
          { id: "m7", text: "Teams share one release train", col: "mono" },
          { id: "s7", text: "Teams ship on their own", col: "micro" },
          { id: "w7", text: "Microservices, at large scale", col: "win" },
          { id: "m8", text: "One thing to run and watch", col: "mono" },
          { id: "s8", text: "Many pipelines, monitors, on-calls", col: "micro" },
          { id: "w8", text: "Monolith", col: "win" },
        ],
        compare: {
          rows: ["Deploy", "Scaling", "A failure", "A data change", "Debugging", "A call", "Team coordination", "Operations"],
          reveal: true,
          guided: true,
          notes: [
            "A one-line change redeploys everything in a monolith. Small, frequent releases per service are the main draw.",
            "A monolith still scales horizontally behind a load balancer. Services let you scale only the hot part.",
            "Isolation is only real if callers cope with a dead service. Otherwise failure spreads.",
            "Across services you need a saga or a changed design (see saga-pattern-cqrs).",
            "Distributed tracing is a real cost you must build.",
            "A function call costs nanoseconds. A network call adds latency, timeouts and retries.",
            "Conway's law: service boundaries tend to mirror team boundaries. It pays off when many teams block each other. Own stack per service is a plus; versioned APIs between services are a cost.",
            "More services means more deploy pipelines, dashboards and on-call load.",
          ],
          summary: {
            title: "Neither wins everywhere",
            points: [
              "Splitting buys deploy, scaling and team independence.",
              "It costs data consistency, debugging and operations.",
              "Four of eight qualities favour the monolith.",
            ],
          },
        },
      },
    }),
    base({
      short: "Feel the cost",
      tag: "TECHNIQUE",
      title: "Make the call cross the network",
      text: [
        "Try the five switches in order and compare <b>Request latency</b>, <b>Error rate</b> and <b>Checkouts that cross the network</b>. Every number is illustrative.",
        "Start with <b>In-process call, healthy</b>, then <b>Network call, healthy</b>: same logic, more latency and a new way to fail. Then <b>Network, slow inventory, no timeout</b>: latency and errors jump. Then <b>Network, slow inventory, timeout and fallback</b>: errors fall.",
        "<b>In-process, slow inventory code</b> shows the contrast: slow, but no network failure. Retries and circuit breakers are named here only.",
      ],
      learned: 2,
      sim: SPLIT_COST_SIM,
      metrics: { deploys: ["Same logic"], dbs: ["Now a network hop"] },
    }),
    base({
      short: "Where to cut",
      tag: "TECHNIQUE",
      title: "Good boundary or bad boundary?",
      exchanges: [exchanges.capability, exchanges.chatty],
      explain: [
        {
          label: "By capability",
          question: "What makes Payments a good service?",
          example:
            "Payments owns the payments table and exposes one API: charge, refund, status. Orders calls it once per order.",
          reasoning:
            "One business capability, one owner, one reason to change. Its team can change its schema or release without asking anyone.",
        },
        {
          label: "Shared database",
          question: "Orders and Payments are separate services but share one database. Is that a split?",
          example: "Payments renames a column. The Orders release that reads it must ship at the same time.",
          reasoning:
            "No. A shared database couples schemas and releases. You pay for network calls and get none of the independence: a distributed monolith.",
        },
        {
          label: "By layer",
          question: "Why not a UI service, a logic service and a DB service?",
          example:
            "Adding a gift-wrap option changes the screen, the rule and the table, so all three services change and deploy together.",
          reasoning:
            "Every feature crosses every layer. Cut along business capabilities so one feature usually lands in one service.",
        },
        {
          label: "Too small",
          question: "What about one service per function?",
          example: "Placing an order calls price, tax, discount, stock and shipping services: five network hops.",
          reasoning:
            "Latency and failures multiply, and the pieces still deploy together. Start bigger; split later when the domain is clear. Reviews, with few dependencies and its own table, is a safe first extraction.",
        },
      ],
      text: [
        "Cut along <b>business capabilities</b> and let each service <b>own its data</b>. Do not cut along technical layers or into tiny functions.",
        "Open <b>Worked example</b> and walk four proposed cuts. A bad cut gives a <b>distributed monolith</b>: services that share a database or must deploy together.",
      ],
      learned: 3,
      metrics: { deploys: ["One per capability"], dbs: ["Owned, not shared"] },
    }),
    STRANGLER,
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Stay, go modular, or split?",
      compare: {
        subject: "The shop",
        question: "What signal do you actually see?",
        cases: [
          {
            title: "3-person MVP",
            signal: "No load or team pressure",
            bestFit: "Modular monolith",
            situation: "Three engineers ship an MVP and the domain changes every week.",
            rationale:
              "Splitting now adds network and operations cost for nothing. Keep module boundaries so a later split is cheap.",
            reconsider: "When one module needs its own scaling or its own team, extract that one.",
            exchange: exchanges.inproc,
          },
          {
            title: "One hot component",
            signal: "One part needs 10x capacity",
            bestFit: "Extract that part",
            situation: "Image resizing uses ten times more CPU than the rest of the app.",
            rationale: "Extract only that capability and scale it alone. You accept one network call and its failure modes.",
            reconsider: "If the extracted service keeps calling back into the monolith, the cut is in the wrong place.",
            exchange: exchanges.net,
          },
          {
            title: "200 engineers blocked",
            signal: "Teams wait on one release train",
            bestFit: "Split by capability",
            situation: "Every release needs sign-off from eight teams and ships once a week.",
            rationale:
              "Independent deploys fix team coordination. You accept sagas instead of transactions and a platform team (see saga-pattern-cqrs).",
            reconsider: "If calls per request keep growing or teams deploy together anyway, merge services back.",
            exchange: exchanges.strangler,
          },
          {
            title: "No monitoring yet",
            signal: "No tracing, alerts or on-call",
            bestFit: "Delay the split",
            situation: "The team wants services, but a failure today is found by customers.",
            rationale: "Without tracing and alerts, a failure across services cannot be found. Build observability first.",
            reconsider: "Once traces and alerts exist and a real split signal appears, start with one capability.",
          },
        ],
      },
      text: [
        "Choose from the signal, not from fashion. Select each situation to see what fits and the cost you accept.",
        "The tempting answer in every case is a full split. Notice how often it is wrong.",
      ],
      learned: 4,
      metrics: { deploys: ["Match the signal"], dbs: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What changed when the call crossed the network?",
          example:
            "The same reserve call went from about 25 ms in-process to about 90 ms over the network. With a slow inventory and no timeout, latency passed 3,000 ms and 40% of checkouts failed (illustrative).",
          reasoning:
            "A split adds latency and a new failure mode. Timeouts and fallbacks bring errors down, but they are work you now own.",
        },
        {
          label: "Decision",
          question: "Where would you start?",
          example: "A modular monolith with enforced boundaries, one deployable and one database.",
          reasoning:
            "Split a capability only when team coordination or different scaling needs justify it, along business capabilities with each service owning its data.",
        },
        {
          label: "Change the choice",
          question: "What if one checkout must update orders and payments together?",
          example: "Orders and Payments now live in different databases, so no single ACID transaction covers both.",
          reasoning:
            "Use a saga with compensating steps, or keep that data in one service. If the two always change together, they may belong in one service.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“I’d start as a modular monolith. I’d split a capability only when teams block each other or one part scales very differently, cutting by business capability with each service owning its data.”",
          reasoning:
            "Add the cost and the path: “I accept network failure, no cross-service transactions and more operations. I’d migrate with a strangler, move data last, and roll back if errors pass the baseline.” Next: event-driven-pub-sub, service-discovery-health, saga-pattern-cqrs.",
        },
      ],
      text: [
        "“I would start as a modular monolith and split a capability only when team coordination or different scaling needs justify it, along business capabilities with each service owning its data.”",
        "“I accept network failure, no cross-service transactions and more operations. I would migrate with a strangler, one piece at a time, and revisit if calls per request or deploy coupling grow.”",
      ],
      learned: 4,
      metrics: { deploys: ["Signal first"], dbs: ["Owned per service"] },
    }),
  ],
};
