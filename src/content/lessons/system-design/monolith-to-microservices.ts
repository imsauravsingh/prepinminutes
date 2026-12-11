import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Monolith to microservices. The candidate leaves able to say what splitting buys and costs, where to cut, how to migrate
 * with a strangler, and when to stay monolith.
 * Engines per step: 1 diagram + focus · 2 Board columns · 3 PrepSim live · 4 Board sort · 5 PrepSim trace · 6 Board pick · 7 Board flip.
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

export const monolithToMicroservicesLesson: Lesson = {
  slug: "monolith-to-microservices",
  title: "Architecture Styles: Monolith to Microservices",
  subtitle: "What splitting buys, what it costs, where to cut, and how to migrate without a rewrite.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "orders", label: "Orders", shape: "hex", color: "server", icon: "server", u: 2.5, v: 2.5, size: 0.9 },
    { id: "pay", label: "Payments", shape: "hex", color: "server", icon: "server", u: 5, v: 0, size: 0.9 },
    { id: "cat", label: "Catalog", shape: "hex", color: "server", icon: "server", u: 0, v: 5, size: 0.9 },
    { id: "odb", label: "DB", sub: "orders", shape: "cyl", color: "db", u: 6.2, v: 6.2, size: 0.9 },
    { id: "pdb", label: "DB", sub: "payments", shape: "cyl", color: "db", u: 8.7, v: 3.7, size: 0.9 },
    { id: "cdb", label: "DB", sub: "catalog", shape: "cyl", color: "db", u: 3.7, v: 8.7, size: 0.9 },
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
    base({
      short: "Two shapes",
      tag: "PROBLEM",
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
              { from: "pay", to: "pdb", kind: "lookup", count: 1, speed: 0.4 },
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
        "Press next to reveal one quality at a time. Microservices win on independent deploys, scaling and fault isolation. The monolith wins on data changes, debugging, call cost and operations.",
        'Say both sides. The honest answer to "what are the downsides?" is network calls, partial failure, no cross-service transaction, harder debugging and more to operate.',
      ],
      learned: 2,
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
      tag: "PROBLEM",
      title: "Make the call cross the network",
      text: [
        "Try the five switches in order and compare <b>Request latency</b>, <b>Error rate</b> and <b>Checkouts that cross the network</b>. Every number is illustrative.",
        "Start with <b>In-process call, healthy</b>, then <b>Network call, healthy</b>: same logic, more latency and a new way to fail. Then <b>Network, slow inventory, no timeout</b>: latency and errors jump. Then <b>Network, slow inventory, timeout and fallback</b>: errors fall.",
        "<b>In-process, slow inventory code</b> shows the contrast: slow, but no network failure. Retries and circuit breakers are named here only.",
      ],
      learned: 2,
      sim: SPLIT_COST_SIM,
    }),
    base({
      short: "Where to cut",
      tag: "TECHNIQUE",
      title: "Good boundary or bad boundary?",
      text: [
        "Cut along <b>business capabilities</b> (bounded contexts) and let each service <b>own its data</b>. Do not cut along technical layers.",
        "Sort all 8 designs. Bad cuts give a <b>distributed monolith</b>: the pain of network calls with none of the independence, because services share a database or must deploy together.",
      ],
      learned: 3,
      board: {
        mode: "sort",
        prompt: "Sort each proposed split.",
        columns: [
          { id: "good", label: "Good boundary", tone: "good" },
          { id: "bad", label: "Bad boundary", tone: "bad" },
        ],
        cards: [
          {
            id: "c1",
            text: "Payments service that owns its payment data",
            col: "good",
            why: "A business capability with its own data. Others call its API.",
          },
          {
            id: "c2",
            text: "A UI service, a logic service and a DB service",
            col: "bad",
            why: "Layer split. Every feature needs all three, so they deploy together.",
          },
          {
            id: "c3",
            text: "Orders and Payments sharing one database",
            col: "bad",
            why: "A shared DB couples releases and schemas: a distributed monolith.",
          },
          {
            id: "c4",
            text: "Catalog service owning product data and search",
            col: "good",
            why: "One capability, one owner, one reason to change.",
          },
          {
            id: "c5",
            text: "One service per function, 5 calls per request",
            col: "bad",
            why: "Nano-services are chatty: latency and failures multiply.",
          },
          {
            id: "c6",
            text: "Shipping service with its own store, events out",
            col: "good",
            why: "Own data, loose coupling, teams can ship alone.",
          },
          {
            id: "c7",
            text: "Split day one, before the domain is understood",
            col: "bad",
            why: "Wrong cuts are costly to move across network and data.",
          },
          {
            id: "c8",
            text: "Reviews service, few dependencies, own table",
            col: "good",
            why: "Low coupling and clear ownership make a safe first extraction.",
          },
        ],
      },
    }),
    base({
      short: "Strangler",
      tag: "TECHNIQUE",
      title: "Migrate one piece at a time",
      text: [
        "The <b>strangler</b> approach grows the new system around the old one, capability by capability, until the old code can be removed. This sim has 7 frames: press the arrow to advance.",
        "Watch the stage label, the traffic split and the data row. The data move is the risky bit, so it comes last and its cost is stated. A modular monolith first is also a fine place to stop.",
      ],
      learned: 4,
      sim: MIGRATION_SIM,
    }),
    base({
      short: "Decide",
      tag: "SOLUTION",
      title: "Stay, go modular, or split?",
      text: ["Pick a scenario, then read the signal and the cost you accept. The wrong answers are the tempting ones."],
      learned: 4,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "mvp",
            label: "3-person startup building an MVP",
            rows: [
              ["Tempting", "Microservices from day one", "bad"],
              ["Better", "A modular monolith, one deploy", "good"],
              ["Cost accepted", "One release for all, and a shared scale limit later"],
            ],
            verdict:
              "No team or scale pressure, and the domain is still unclear. Splitting now adds network and ops cost for nothing. Keep module boundaries so you can split later.",
          },
          {
            id: "hot",
            label: "One component needs 10x the capacity of the rest",
            rows: [
              ["Tempting", "Rewrite everything as services", "bad"],
              ["Better", "Extract only the hot component", "good"],
              ["Cost accepted", "One network hop and one more thing to run"],
            ],
            verdict:
              "The signal is different scaling needs for one part. Extract that capability and leave the rest alone. You accept a network call and its failure modes.",
          },
          {
            id: "teams",
            label: "200 engineers block each other's releases",
            rows: [
              ["Tempting", "More release meetings on the monolith", "bad"],
              ["Better", "Split by business capability, one team each", "good"],
              ["Cost accepted", "Distributed data, tracing and platform work"],
            ],
            verdict:
              "The signal is team coordination, not load. Independent deploys fix it. You accept saga-style data work and a platform team (see saga-pattern-cqrs).",
          },
          {
            id: "ops",
            label: "Team with no monitoring or on-call maturity",
            rows: [
              ["Tempting", "Split now to look modern", "bad"],
              ["Better", "Delay the split, build observability first", "good"],
              ["Cost accepted", "Living with the shared release a while longer"],
            ],
            verdict:
              "Without tracing, logs and alerts, a failure across services cannot be found. The missing signal is ops maturity. Delay the split and accept the slower release.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        '<b>Say it:</b> "I would start as a modular monolith. I would split a capability only when team coordination or different scaling needs justify it, along business capabilities with each service owning its data. I accept network failure, no cross-service transactions and more ops. I would migrate with a strangler, one piece at a time, and revisit if calls per request or deploy coupling grow."',
        "Next: api-gateway-reverse-proxy, event-driven-pub-sub, service-discovery-health, saga-pattern-cqrs.",
      ],
      learned: 4,
      board: {
        mode: "flip",
        prompt: "Flip each card to check yourself.",
        cards: [
          {
            id: "ftx",
            text: "Transaction across two services?",
            back: "No shared ACID. Use a saga (steps with compensations) or keep the data in one service.",
          },
          {
            id: "f1",
            text: "Signals to split?",
            back: "Teams blocking each other's releases, or one part with very different scaling needs.",
          },
          {
            id: "f2",
            text: "Costs of splitting?",
            back: "Network latency and partial failure, no cross-service ACID, harder debugging, more ops.",
          },
          { id: "f3", text: "Boundary rule?", back: "By business capability, each service owning its data. No shared DB." },
          {
            id: "f4",
            text: "Distributed monolith?",
            back: "Services that share a DB or must deploy together: all the cost, none of the independence.",
          },
          {
            id: "f5",
            text: "Migration steps?",
            back: "Modular monolith, router, extract one, route a slice, move data, retire old code.",
          },
          { id: "f6", text: "Cost of moving data?", back: "A dual-write or sync period, with drift risk. Do it last." },
          {
            id: "f7",
            text: "Rollback or revisit trigger?",
            back: "Errors or latency worse than baseline, or calls per request keep growing.",
          },
          { id: "f8", text: "Answer template?", back: "Choice, reason, cost accepted, revisit trigger." },
        ],
      },
    }),
  ],
};
