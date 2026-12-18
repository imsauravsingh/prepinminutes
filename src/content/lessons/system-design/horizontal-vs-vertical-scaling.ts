import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson } from "@/components/lessons/types";
import { scaleOutScene, scaleUpScene, scalingCompareScene } from "./workflows/scaling";

/*
 * Horizontal vs Vertical Scaling (FND008).
 * Engines per step: 1 diagram (+ traffic slider) · 2 Try It · 3 Try It · 4 diagram · 5 columns · 6 pick · 7 Try It · 8 flip.
 * Rules module: scaling (src/components/lessons/rules/scaling.ts). All numbers are illustrative, in relative units.
 */


/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="86" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 47}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1 ? `<path d="M${i * 115 + 93} 34h20m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>` : ""),
    )
    .join("")}</svg>`;
type Chips = [label: string, tip: string][];
const lists = (
  tint: "blue" | "pink",
  name: string,
  title: string,
  lead: string,
  does: { words: string[]; chips: Chips },
  well: { words: string[]; chips: Chips },
): InfographicSpec["panels"][number] => ({
  kind: "split",
  tint,
  kicker: `${name} IN TWO LISTS`,
  title,
  lead,
  sides: [
    {
      label: "FUNCTIONAL",
      title: `What ${name} does`,
      sub: "The jobs it takes on.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "NON-FUNCTIONAL",
      title: "How well it does it",
      sub: "The quality you get, and what it costs.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const SCALING_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "horizontal-vs-vertical-scaling",
  title: "Horizontal vs Vertical Scaling",
  panels: [
    lists(
      "blue",
      "SCALE UP",
      "Scale up: a bigger machine",
      "Swapping the shop's Small machine for a Large one. Tap any chip.",
      {
        words: ["more CPU", "more RAM", "same code"],
        chips: [
          ["Adds power to one machine", "More CPU and memory in the same box."],
          ["Keeps the design", "No balancer and no code change."],
          ["Needs a restart", "Resizing a machine usually means a short outage."],
        ],
      },
      {
        words: ["simple", "limited"],
        chips: [
          ["Easy first move", "Nothing else in the system changes."],
          ["Hard ceiling", "The biggest machine is the end of the road."],
          ["Price rises faster", "Large gives 4x the room for 6x the price."],
          ["One failure", "One machine is a single point of failure."],
        ],
      },
    ),
    lists(
      "pink",
      "SCALE OUT",
      "Scale out: more machines",
      "Six Small machines share the load. Tap any chip.",
      {
        words: ["add", "balance", "share"],
        chips: [
          ["Adds machines", "Same size, as many as the traffic needs."],
          ["Spreads the traffic", "A load balancer sends each request to a healthy machine."],
          ["Keeps a spare", "N+1: one more than the peak needs."],
        ],
      },
      {
        words: ["grows", "survives"],
        chips: [
          ["No ceiling", "Add more machines until the database gives out."],
          ["Survives a crash", "Lose one machine, keep serving."],
          ["Needs a balancer", "One more part to run, and it needs a spare too."],
          ["Needs stateless servers", "Keep user data out of one machine's memory."],
        ],
      },
    ),
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN TO USE, WHEN NOT",
      title: "Which one, where?",
      columns: [
        {
          title: "Use it",
          tint: "blue",
          items: [
            { place: "A small new product", pick: "Scale up", why: "Simplest. Nothing else changes yet." },
            { place: "The main database", pick: "Scale up first", why: "Many machines holding one dataset is hard." },
            { place: "Web and app servers", pick: "Scale out", why: "Add machines behind a balancer." },
            { place: "A site that must stay up", pick: "Scale out", why: "One crash must not mean an outage." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "Traffic keeps growing", pick: "Not only scale up", why: "You will hit the biggest machine." },
            { place: "Servers keep user data", pick: "Not out yet", why: "Make them stateless first." },
            { place: "Two machines, one balancer", pick: "Not enough", why: "The balancer is still one box." },
            { place: "A crash at peak", pick: "Plan a spare", why: "Without N+1 a crash leaves too little room." },
          ],
        },
      ],
    },
  ],
};

export const scalingLesson: Lesson = {
  slug: "horizontal-vs-vertical-scaling",
  title: "Horizontal vs Vertical Scaling",
  subtitle: "A bigger machine or more machines? See where each one runs out, then plan capacity that survives a crash.",
  level: "Beginner",
  minutes: 9,
  nodes: [
    {
      id: "users",
      label: "Users",
      caption: "500 req/s",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    { id: "s1", label: "App 1", shape: "hex", color: "server", icon: "server", u: 14, v: -1, size: 1.0 },
    { id: "s2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
    { id: "s3", label: "App 3", shape: "hex", color: "server", icon: "server", u: 14, v: 9, size: 1.0 },
    { id: "s4", label: "App 4", shape: "hex", color: "server", icon: "server", u: 14, v: 14, size: 1.0 },
    { id: "db", label: "Database", caption: "shared data", shape: "cyl", color: "db", icon: "db", u: 21, v: 4, size: 1.0 },
  ],
  links: [
    { a: "users", b: "s1", via: [[0, -1]], until: 1 },
    { a: "users", b: "lb" },
    {
      a: "lb",
      b: "s1",
      via: [
        [10.5, 4],
        [10.5, -1],
      ],
    },
    { a: "lb", b: "s2" },
    {
      a: "lb",
      b: "s3",
      via: [
        [10.5, 4],
        [10.5, 9],
      ],
    },
    {
      a: "lb",
      b: "s4",
      via: [
        [10.5, 4],
        [10.5, 14],
      ],
    },
    {
      a: "s1",
      b: "db",
      via: [
        [17.5, -1],
        [17.5, 4],
      ],
    },
    { a: "s2", b: "db" },
    {
      a: "s3",
      b: "db",
      via: [
        [17.5, 9],
        [17.5, 4],
      ],
    },
    {
      a: "s4",
      b: "db",
      via: [
        [17.5, 14],
        [17.5, 4],
      ],
    },
  ],
  config: {
    rules: "scaling",
    controls: [
      {
        id: "traffic",
        kind: "slider",
        label: "Traffic",
        help: "More users at once. Watch the load meter on each server.",
        values: [500, 800, 1000, 2000, 3000, 3600, 5000, 7200, 9000, 12000],
        unit: "req/s",
      },
      {
        id: "size",
        kind: "choice",
        label: "Machine size",
        help: "Scale up: a bigger machine. Bigger costs more per unit of capacity.",
        options: [
          { value: "s", label: "Small" },
          { value: "m", label: "Medium" },
          { value: "l", label: "Large" },
        ],
      },
      { id: "servers", kind: "stepper", label: "Servers", help: "Scale out: more machines doing the same job.", min: 1, max: 4 },
      { id: "crash", kind: "event", label: "Crash a server", icon: "warn" },
    ],
  },
  metricsSpec: [
    { id: "rps", label: "Requests/s", icon: "activity" },
    { id: "cap", label: "Capacity", icon: "gauge" },
    { id: "p95", label: "p95 latency", icon: "timer" },
    { id: "err", label: "Errors", icon: "alert" },
    { id: "cost", label: "Cost (relative)", icon: "gauge" },
    { id: "healthy", label: "Healthy servers", icon: "heart" },
  ],
  learn: [
    "Why one server stops being enough",
    "Scaling up: the limits of a bigger machine",
    "Scaling out: what it gives and what it needs",
    "Choosing between them",
    "Planning capacity that survives a crash",
    "Saying it in an interview",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "Bigger machine or more machines?",
      show: [],
      metrics: {},
      text: ["Orders grow. Watch both ways to cope, on the same food-order server, and see where each one runs out."],
      overview: {
        tone: "light",
        title: "Scale up or scale out: where does each one run out?",
        context:
          "A food-order website runs on one server, and more orders arrive every day. Vertical scaling (scale up) makes the server bigger. Horizontal scaling (scale out) adds more servers behind a load balancer.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", scene: scalingCompareScene },
          { name: "Vertical (scale up)", what: "One bigger server: pick the peak, then break it.", scene: scaleUpScene },
          { name: "Horizontal (scale out)", what: "More servers behind a balancer: pick the peak, then break one.", scene: scaleOutScene },
        ],
        infographic: SCALING_INFOGRAPHIC,
      },
      learned: 1,
    },
    {
      short: "One server",
      tag: "PROBLEM",
      title: "One server, growing traffic",
      show: ["users", "s1", "db"],
      state: { s1: "ok" },
      captions: { users: "500 req/s", s1: "Small · 1,000 req/s" },
      flows: [
        { from: "users", to: "s1", kind: "request", count: 2, speed: 0.4 },
        { from: "s1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      meters: { s1: 50 },
      metrics: {
        rps: ["500"],
        cap: ["1,000", "good"],
        p95: ["120 ms", "good"],
        err: ["0.1%", "good"],
        cost: ["1x"],
        healthy: ["1/1", "good"],
      },
      text: [
        "One small server handles about <b class='k'>1,000 requests a second</b>. At 500 it is half busy and users are happy.",
        "Drag the traffic up. The load meter climbs to 100%, then p95 latency and errors turn red. There are two ways out. <b class='k'>Scale up</b> (vertical) means a bigger machine. <b class='k'>Scale out</b> (horizontal) means more machines.",
      ],
      note: {
        type: "tip",
        title: "INTERVIEW OPENER",
        text: "Slow at peak? Name both options at once: bigger machine or more machines. Then say which you would try first and why.",
      },
      changed: ["Illustrative numbers in relative units: 1x = one small machine"],
      config: {
        set: { traffic: 500, size: "s", servers: 1, crashed: "", budget: 0 },
        hide: ["size", "servers", "crash"],
        try: { control: "traffic", text: "Raise the traffic past 1,000 and watch the load meter, p95 and errors." },
      },
      learned: 1,
    },
    {
      short: "Scale up",
      tag: "TECHNIQUE",
      title: "Scale up: buy a bigger machine",
      show: ["users", "s1", "db"],
      state: { s1: "busy" },
      captions: { users: "3,600 req/s", s1: "Small · 1,000 req/s" },
      flows: [
        { from: "users", to: "s1", kind: "slow", count: 6, speed: 0.22 },
        { from: "s1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      badges: { s1: { text: "2,600/s dropped", tone: "bad", icon: "warn" } },
      meters: { s1: 100 },
      metrics: {
        rps: ["3,600", "warn"],
        cap: ["1,000", "bad"],
        p95: ["2.4 s", "bad"],
        err: ["72%", "bad"],
        cost: ["1x"],
        healthy: ["1/1", "good"],
      },
      text: [
        "<b class='k'>Scale up</b> (vertical scaling) means a bigger machine: more CPU and memory. No code changes and no balancer, so it is the simplest first move.",
        "Raise the size and the load meter falls. But look at the cost: Medium has 2x the capacity for 2.5x the cost, Large has 4x the capacity for 6x. Per 1,000 req/s that is 1x, 1.25x, then 1.5x, so each step up costs more per request. And Large is the biggest there is. Then crash the server: one machine, so the whole service goes down.",
      ],
      note: {
        type: "warn",
        title: "THREE LIMITS",
        text: "A hard ceiling, a price per request that rises at the top end, and a single point of failure. Resizing one machine also means a restart.",
      },
      changed: [
        "Servers locked at 1",
        "Cost per 1,000 req/s: 1x, 1.25x, 1.5x for Small, Medium, Large",
        "Illustrative numbers, relative units",
      ],
      config: {
        set: { traffic: 3600, size: "s", servers: 1, crashed: "", budget: 0 },
        lock: ["servers"],
        try: { control: "size", text: "Go Small, Medium, Large. Then set traffic to 7,200 and crash the server." },
      },
      learned: 2,
    },
    {
      short: "Scale out",
      tag: "TECHNIQUE",
      title: "Scale out: add more machines",
      show: ["users", "s1", "db"],
      state: { s1: "busy" },
      captions: { users: "3,000 req/s", s1: "Small · 1,000 req/s" },
      flows: [
        { from: "users", to: "s1", kind: "slow", count: 6, speed: 0.22 },
        { from: "s1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      badges: { s1: { text: "2,000/s dropped", tone: "bad", icon: "warn" } },
      meters: { s1: 100 },
      metrics: {
        rps: ["3,000", "warn"],
        cap: ["1,000", "bad"],
        p95: ["2.4 s", "bad"],
        err: ["67%", "bad"],
        cost: ["1x"],
        healthy: ["1/1", "good"],
      },
      text: [
        "<b class='k'>Scale out</b> (horizontal scaling) means more machines doing the same job. Capacity and cost grow in a straight line: 3 small servers is 3,000 req/s for 3x.",
        "From 2 servers up, a <b class='k'>load balancer</b> appears: it is the one address users know. Now crash a server. The others carry on, with less headroom, instead of the whole service going down.",
      ],
      note: {
        type: "insight",
        title: "N+1",
        text: "Plan for the crash: with one server gone, the rest must still cover the traffic. That spare room is called N+1.",
      },
      changed: ["Machine size locked at Small", "New servers need 3 s to start", "Illustrative numbers, relative units"],
      config: {
        set: { traffic: 3000, size: "s", servers: 1, crashed: "", budget: 0 },
        lock: ["size"],
        try: { control: "servers", text: "Add servers up to 3, then crash one and see who takes the load." },
      },
      learned: 3,
    },
    {
      short: "What it needs",
      tag: "TECHNIQUE",
      title: "What scaling out needs",
      show: ["users", "lb", "s1", "s2", "s3", "db"],
      state: { s1: "ok", s2: "ok", s3: "ok" },
      captions: { users: "2,400 req/s", s1: "Small · 1,000 req/s", s2: "Small · 1,000 req/s", s3: "Small · 1,000 req/s" },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 5, speed: 0.4 },
        { from: "lb", to: "s1", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s2", kind: "request", count: 2, speed: 0.45 },
        { from: "lb", to: "s3", kind: "request", count: 2, speed: 0.45 },
        { from: "s1", to: "db", kind: "lookup", count: 1, speed: 0.5 },
        { from: "s2", to: "db", kind: "lookup", count: 1, speed: 0.5 },
        { from: "s3", to: "db", kind: "lookup", count: 1, speed: 0.5, label: "shared data", labelIcon: "db", labelAt: 0.7 },
      ],
      badges: {
        lb: { text: "one address", tone: "good" },
        s1: { text: "stateless" },
        s2: { text: "stateless" },
        s3: { text: "stateless" },
      },
      meters: { s1: 80, s2: 80, s3: 80 },
      metrics: {
        rps: ["2,400"],
        cap: ["3,000", "good"],
        p95: ["120 ms", "good"],
        err: ["0.1%", "good"],
        cost: ["3x"],
        healthy: ["3/3", "good"],
      },
      text: [
        "More machines only help if any of them can serve any request. That needs three things: a <b class='k'>load balancer</b> in front, <b class='k'>stateless</b> servers that keep no user data of their own, and a <b class='k'>shared data store</b> behind them.",
        "Stateless design and auto-scaling each get their own lesson. The balancer itself runs as a redundant pair. For now remember the requirement: keep nothing on the server that the next request will need.",
      ],
      note: {
        type: "warn",
        title: "NOT A MAGIC FIX",
        text: "More servers will not speed up a slow query or a shared database. The shared part is the bottleneck. The balancer is a single point of failure too, so it runs redundantly (see the load-balancers lesson).",
      },
      changed: [
        "+ Load balancer",
        "~ Servers hold no local state",
        "~ Data lives in one shared store",
        "Metrics are a baseline: 2,400 req/s on 3 small servers, 80% busy (illustrative)",
      ],
      learned: 3,
    },
    {
      short: "Compare",
      tag: "TECHNIQUE",
      title: "Scale up vs scale out",
      show: [],
      metrics: {},
      text: ["Same goal, different trade-offs. Go through it one row at a time.", "Press <b>Next</b> to go row by row."],
      board: {
        mode: "columns",
        prompt: "Scale up (vertical) vs scale out (horizontal)",
        compare: {
          rows: ["Capacity ceiling", "Cost curve", "Failure", "Complexity", "Downtime to resize", "Best fit"],
          reveal: true,
          guided: true,
          notes: [
            "The biggest machine you can buy is a hard stop. Adding machines has no such stop until the rest of the system (the database) gives out.",
            "Top-end machines cost disproportionately more per unit of capacity. Adding machines of the same size costs a straight line: twice the machines, twice the cost, with no jump at the top end.",
            "One machine is a single point of failure. Several machines mean losing one costs capacity, not the service.",
            "Scaling up changes nothing in the design. Scaling out adds a balancer, deploys to many machines and state that must be shared.",
            "Resizing one machine usually means a restart. Adding or removing servers behind a balancer does not.",
            "Start small and scale up while it is simple. Scale out for high traffic, growth and availability.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Scale up</b> first while the system is small: simple, but a ceiling and a single point of failure.",
              "<b>Scale out</b> for high traffic or availability: needs a balancer and stateless servers.",
              "<b>Databases and other stateful parts</b> are the hard case: scale them up first, then add read replicas.",
            ],
          },
        },
        columns: [
          { id: "up", label: "Scale up (vertical)" },
          { id: "out", label: "Scale out (horizontal)" },
        ],
        cards: [
          { id: "u1", text: "Hard limit: the biggest machine", col: "up", tone: "bad" },
          { id: "u2", text: "Rises faster than capacity at the top", col: "up", tone: "warn" },
          { id: "u3", text: "Single point of failure", col: "up", tone: "bad" },
          { id: "u4", text: "Simple: nothing changes", col: "up", tone: "good" },
          { id: "u5", text: "Restart: a short outage", col: "up", tone: "warn" },
          { id: "u6", text: "Small systems, databases", col: "up" },
          { id: "o1", text: "Near-linear: keep adding machines", col: "out", tone: "good" },
          { id: "o2", text: "Roughly linear", col: "out", tone: "good" },
          { id: "o3", text: "Lose one, keep serving", col: "out", tone: "good" },
          { id: "o4", text: "Balancer, stateless servers, deploys", col: "out", tone: "warn" },
          { id: "o5", text: "None: add or remove behind the balancer", col: "out", tone: "good" },
          { id: "o6", text: "High traffic, availability, web tiers", col: "out" },
        ],
      },
      note: {
        type: "tip",
        title: "MIXING IS NORMAL",
        text: "Most real systems do both: make each machine a sensible size, then add more of them.",
      },
      learned: 4,
    },
    {
      short: "Which one?",
      tag: "TECHNIQUE",
      title: "Which would you choose?",
      show: [],
      metrics: {},
      text: [
        "The interviewer names a component and asks which way you would scale it.",
        "Tap a case. Decide up or out in your head first, then read the answer.",
      ],
      board: {
        mode: "pick",
        prompt: "Scale up or scale out for this component?",
        start: "crud",
        options: [
          {
            id: "crud",
            label: "Small CRUD app",
            rows: [
              ["Pick", "Scale up first", "good"],
              ["Why", "Low traffic: one bigger machine is cheapest to run and to understand"],
              ["Catch", "Single point of failure: keep backups and a plan to move", "warn"],
            ],
            verdict: "Simple beats clever until the traffic says otherwise.",
          },
          {
            id: "db",
            label: "Primary database",
            rows: [
              ["Pick", "Scale up first, then add read replicas", "good"],
              ["Why", "Writes need one agreed copy of the data, which is hard to spread over machines"],
              ["Catch", "A ceiling exists: later you split the data (sharding)", "warn"],
            ],
            verdict: "Stateful parts are the hard case: scale up, then replicate reads.",
          },
          {
            id: "api",
            label: "Stateless API tier",
            rows: [
              ["Pick", "Scale out", "good"],
              ["Why", "No local state, so any server can take any request"],
              ["Catch", "Needs a load balancer and health checks", "warn"],
            ],
            verdict: "The textbook case for adding machines behind a balancer.",
          },
          {
            id: "spike",
            label: "Global traffic spike",
            rows: [
              ["Pick", "Scale out", "good"],
              ["Why", "Capacity far beyond one machine, and no single failure can take it all down"],
              ["Catch", "Servers need a few seconds to start: plan spare room (N+1)", "warn"],
            ],
            verdict: "Beyond one machine, only more machines help.",
          },
        ],
      },
      learned: 4,
    },
    {
      short: "Capacity plan",
      tag: "SOLUTION",
      title: "Challenge: plan the capacity",
      show: ["users", "s1", "db"],
      state: { s1: "busy" },
      captions: { users: "5,000 req/s", s1: "Small · 1,000 req/s" },
      flows: [
        { from: "users", to: "s1", kind: "slow", count: 6, speed: 0.22 },
        { from: "s1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      badges: { s1: { text: "4,000/s dropped", tone: "bad", icon: "warn" } },
      meters: { s1: 100 },
      metrics: {
        rps: ["5,000", "warn"],
        cap: ["1,000", "bad"],
        p95: ["2.4 s", "bad"],
        err: ["80%", "bad"],
        cost: ["1x", "good"],
        healthy: ["1/1", "good"],
      },
      text: [
        "Peak traffic is <b class='k'>5,000 req/s</b>. The setup must survive losing any one server and cost <b class='k'>20x or less</b>. Combine machine size and server count.",
        "Check the maths with the crash in mind: servers minus one, times the capacity of one, must still cover 5,000. Once you change a control, the summary line says whether the target is met.",
      ],
      note: {
        type: "tip",
        title: "MORE THAN ONE ANSWER",
        text: "A passing setup exists with mid-size machines and another with large ones. Find both, then pick the cheaper.",
      },
      changed: ["Traffic locked at 5,000 req/s", "Budget: 20x (relative units)", "Illustrative numbers"],
      config: {
        set: { traffic: 5000, size: "s", servers: 1, crashed: "", budget: 20 },
        lock: ["traffic"],
        try: { control: "servers", text: "Reach the target within budget, then crash a server to check it holds." },
      },
      learned: 5,
    },
    {
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      show: [],
      metrics: {},
      text: [
        "Four sentences cover the answer. Tap each card to check yourself, then the cards for what to mention next.",
        "Use real numbers: they show you did the maths.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. Why",
            sub: "the problem",
            back: "One machine runs out of room and is a single point of failure, so I plan for the peak plus one spare server.",
          },
          {
            id: "a2",
            text: "2. Scale up",
            sub: "first move",
            back: "I scale up first while it is small, because it is simple, and stop when the biggest size or the cost per request gets in the way.",
          },
          {
            id: "a3",
            text: "3. Scale out",
            sub: "the next move",
            back: "Then I scale out behind a load balancer, with stateless servers so any one can take any request.",
          },
          {
            id: "a4",
            text: "4. The numbers",
            sub: "worked out",
            back: "For 5,000 req/s: four medium servers. After losing one, three still carry it at about 83%, for 10x. Three large servers cost 18x.",
          },
          {
            id: "n1",
            text: "Mention next: stateless",
            sub: "what scale out needs",
            back: "Keep sessions and user data off the app servers, in a shared store.",
          },
          {
            id: "n2",
            text: "Mention next: auto-scaling",
            sub: "adding servers on demand",
            back: "Add servers when load rises and remove them when it falls, so you pay only for what you use.",
          },
          {
            id: "n3",
            text: "Mention next: the database",
            sub: "the hard case",
            back: "Scale the database up first, then add read replicas for reads. Splitting data across machines comes last.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Up vs out · ceiling and cost curve · single point of failure · balancer and stateless · N+1 · databases are the hard case.",
      },
      learned: 6,
    },
  ],
};
