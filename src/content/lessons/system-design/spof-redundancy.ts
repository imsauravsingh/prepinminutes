import type { Lesson } from "@/components/lessons/types";
import type { LiveSim } from "@/components/sim/types";
import { spofModesScene, spofPathScene } from "./workflows/spof";

/*
 * Single Point of Failure & Redundancy (FND029).
 * Engines per step: 1 diagram (tap to crash) · 2 diagram · 3 diagram · 4 columns · 5 PrepSim live · 6 columns · 7 PrepSim live ·
 * 8 pick · 9 diagram (tap through 5 moves) · 10 flip. No rules module. All numbers are illustrative.
 */

/** Step 5: three active-active copies at about 60% busy; lose one, lose two. */
export const SPARE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Three app copies, each about 60% busy (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "user", label: "Users", color: "client" },
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "a1", label: "App 1", sub: "60% busy", color: "server" },
    { id: "a2", label: "App 2", sub: "60% busy", color: "server" },
    { id: "a3", label: "App 3", sub: "60% busy", color: "server" },
  ],
  paths: [
    { id: "p1", label: "Served by app 1", weight: 1, hops: ["user", "lb", "a1"], ms: 40, tone: "good" },
    { id: "p2", label: "Served by app 2", weight: 1, hops: ["user", "lb", "a2"], ms: 40, tone: "good" },
    { id: "p3", label: "Served by app 3", weight: 1, hops: ["user", "lb", "a3"], ms: 40, tone: "good" },
    { id: "over", label: "Overloaded: slow or failed", weight: 0, hops: ["user", "lb", "a3"], ms: 900, tone: "bad" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Fast and ok", value: { path: ["p1", "p2", "p3"], as: "pct" } },
    { label: "Slow or failed", value: { path: "over", as: "pct" }, warnAbove: 5 },
    { label: "Avg latency", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "lose1",
      label: "Lose 1 of 3",
      help: "Start with Lose 1 of 3, then try Lose 2.",
      weights: { p1: 0, p2: 1, p3: 1 },
      ms: { p2: 70, p3: 70 },
      down: ["a1"],
      note: "Two survivors share the work: 3 × 60 = 180 units of load over 2 copies = <b>90% busy each</b>. Still ok, a bit slower. The load needs 2 copies (N=2); the third is the spare, so this is N+1.",
    },
    {
      id: "lose2",
      label: "Lose 2 of 3",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 0.55, over: 0.45 },
      ms: { p3: 120 },
      down: ["a1", "a2"],
      note: "One survivor would need <b>180% busy</b>. It can only do 100%, so about 45% of requests turn slow or fail. With 4 copies (N+2) the two survivors would sit at 90% and cope.",
    },
  ],
};

/** Step 7: correlated failure. Copies sit at about 30% busy so one survivor can cope. */
export const SHARED_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Three copies: two in zone 1, one in zone 2 (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "user", label: "Users", color: "client" },
    { id: "lb", label: "Load balancer", sub: "zone 1 and 2", color: "lb" },
    { id: "a1", label: "App 1", sub: "zone 1 · 30% busy", color: "server" },
    { id: "a2", label: "App 2", sub: "zone 1 · 30% busy", color: "server" },
    { id: "a3", label: "App 3", sub: "zone 2 · 30% busy", color: "server" },
  ],
  paths: [
    { id: "p1", label: "Served by app 1", weight: 1, hops: ["user", "lb", "a1"], ms: 40, tone: "good" },
    { id: "p2", label: "Served by app 2", weight: 1, hops: ["user", "lb", "a2"], ms: 40, tone: "good" },
    { id: "p3", label: "Served by app 3", weight: 1, hops: ["user", "lb", "a3"], ms: 40, tone: "good" },
    { id: "err", label: "Error: every copy is broken", weight: 0, hops: ["user", "lb", "a1"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Ok", value: { path: ["p1", "p2", "p3"], as: "pct" } },
    { label: "Errors", value: { path: "err", as: "pct" }, warnAbove: 1 },
    { label: "Avg latency", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "zone1",
      label: "Zone 1 outage",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 1 },
      ms: { p3: 90 },
      down: ["a1", "a2"],
      note: "Power fails in zone 1: <b>two of three copies</b> go together. The copy in zone 2 keeps serving, slower: each copy was only about 30% busy, so <b>3 × 30% = 90% on one survivor</b> still fits (step 5 had 60%, which would not). Copies must sit in different failure domains.",
    },
    {
      id: "config",
      label: "Bad config push",
      help: "Turn on a problem and watch the counters.",
      weights: { p1: 0, p2: 0, p3: 0, err: 1 },
      down: ["a1", "a2", "a3"],
      note: "A bad change rolled out to every copy at once: <b>all three fail together</b>, so three copies did not help. Roll changes out to one copy first, then the rest.",
    },
  ],
};

/** Requests flowing through the finished design (step 9). */
const FLOW9 = [
  { from: "users", to: "dns", kind: "lookup", count: 1, speed: 0.5 },
  { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
  { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4 },
  { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
] as const;
const SPOF = { text: "SPOF", tone: "bad", icon: "warn" } as const;

export const spofRedundancyLesson: Lesson = {
  slug: "spof-redundancy",
  title: "Single Point of Failure & Redundancy",
  subtitle: "Find every box with one copy, fix them in the right order, and learn why three servers can still go down together.",
  level: "Beginner",
  minutes: 11,
  nodes: [
    { id: "users", label: "Users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "dns", label: "DNS", shape: "hex", color: "dns", icon: "globe", u: 7, v: -3, size: 0.9 },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    { id: "lb2", shape: "hex", label: "Second\nBalancer", color: "lb", icon: "split", u: 7, v: 10, size: 0.9 },
    { id: "app1", label: "App", shape: "hex", color: "server", icon: "server", u: 14, v: 1, size: 1.0 },
    { id: "app2", label: "App copy", shape: "hex", color: "server", icon: "server", u: 14, v: 7, size: 1.0 },
    { id: "db", label: "Database", shape: "cyl", color: "db", icon: "db", u: 21, v: 4, size: 1.0 },
  ],
  links: [
    { a: "users", b: "app1", via: [[0, 1]], until: 0 },
    { a: "users", b: "lb" },
    { a: "users", b: "dns", via: [[0, -3]] },
    { a: "users", b: "lb2", branch: true },
    {
      a: "lb",
      b: "app1",
      via: [
        [10.5, 4],
        [10.5, 1],
      ],
    },
    {
      a: "lb",
      b: "app2",
      via: [
        [10.5, 4],
        [10.5, 7],
      ],
    },
    {
      a: "lb2",
      b: "app1",
      via: [
        [10.5, 10],
        [10.5, 1],
      ],
    },
    { a: "lb", b: "lb2", dash: true },
    {
      a: "app1",
      b: "db",
      via: [
        [17.5, 1],
        [17.5, 4],
      ],
    },
    {
      a: "app2",
      b: "db",
      via: [
        [17.5, 7],
        [17.5, 4],
      ],
    },
  ],
  metricsSpec: [
    { id: "spofs", label: "Single-copy layers", icon: "alert" },
    { id: "survive", label: "Survives any one crash", icon: "heart" },
    { id: "boxes", label: "Machines (excl. DNS)", icon: "server" },
  ],
  learn: [
    "What a single point of failure is",
    "Why one fix just moves the problem",
    "Hunting SPOFs layer by layer",
    "Spare capacity: N+1, N+2, active-active",
    "Copies that fail together",
    "What is worth it, and the interview answer",
  ],
  steps: [
    {
      short: "Watch it",
      tag: "PROBLEM",
      title: "One box fails, the whole path fails",
      show: [],
      metrics: {},
      text: ["A request passes through several boxes. Watch what one box with a single copy does to all of them."],
      overview: {
        tone: "light",
        title: "What is a single point of failure, and how does a spare remove it?",
        context:
          "One request path: users, a load balancer, an App and a Database. See one box fail, add a spare, and find the next weak spot.",
        stages: [],
        workflow: [
          { name: "Watch", what: "One path. One box fails. A spare saves it.", scene: spofPathScene },
          { name: "Redundancy", what: "Active-active or active-passive, tested or not.", scene: spofModesScene },
        ],
      },
      learned: 1,
    },
    {
      short: "One of each",
      tag: "PROBLEM",
      title: "One app, one database: crash either",
      show: ["users", "app1", "db"],
      state: { app1: "ok", db: "ok" },
      flows: [
        { from: "users", to: "app1", kind: "request", count: 2, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "app",
          label: "Crash the app",
          view: {
            state: { app1: "down", db: "ok" },
            flows: [{ from: "users", to: "app1", kind: "fail", count: 2, speed: 0.4 }],
            badges: { app1: SPOF },
            captions: { users: "Every request fails" },
          },
          text: "The app is down, so every request fails. One copy and nothing to replace it: a single point of failure.",
        },
        {
          id: "db",
          label: "Crash the database",
          view: {
            state: { app1: "ok", db: "down" },
            flows: [
              { from: "users", to: "app1", kind: "request", count: 1, speed: 0.4 },
              { from: "app1", to: "db", kind: "fail", count: 2, speed: 0.5 },
            ],
            badges: { db: SPOF },
            captions: { users: "Every request fails" },
          },
          text: "The app is fine but cannot read any data, so users still get errors. The database is a second single point of failure.",
        },
      ],
      metrics: { spofs: ["2", "bad"], survive: ["No", "bad"], boxes: ["2"] },
      text: [
        "A <b class='k'>single point of failure (SPOF)</b> is a component with one copy whose loss stops the whole service.",
        "Tap a crash under the diagram. Either box going down turns the service red. The test is simple: <b class='k'>one copy and no automatic replacement</b> means SPOF.",
      ],
      note: {
        type: "tip",
        title: "INTERVIEW OPENER",
        text: "Start by saying what you would draw: every box, then mark the ones that exist only once.",
      },
      changed: ["Illustrative: two machines, both with one copy"],
      learned: 1,
    },
    {
      short: "Move the SPOF",
      tag: "PROBLEM",
      title: "Add an app copy: the SPOF moves",
      show: ["users", "lb", "app1", "app2", "db"],
      state: { lb: "ok", app1: "ok", app2: "ok", db: "ok" },
      badges: { lb: SPOF },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
        { from: "lb", to: "app1", kind: "request", count: 1, speed: 0.4 },
        { from: "lb", to: "app2", kind: "request", count: 1, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
        { from: "app2", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "app",
          label: "Crash an app",
          view: {
            state: { lb: "ok", app1: "down", app2: "ok", db: "ok" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
              { from: "lb", to: "app1", kind: "fail", count: 1, speed: 0.4 },
              { from: "lb", to: "app2", kind: "request", count: 2, speed: 0.4 },
              { from: "app2", to: "db", kind: "request", count: 1, speed: 0.5 },
            ],
            badges: { lb: { text: "Still serving", tone: "good", icon: "heart" } },
          },
          text: "One app copy is gone, the other takes the traffic. The app tier is no longer a single point of failure.",
        },
        {
          id: "lb",
          label: "Crash the balancer",
          view: {
            state: { lb: "down", app1: "ok", app2: "ok", db: "ok" },
            flows: [{ from: "users", to: "lb", kind: "fail", count: 2, speed: 0.4 }],
            badges: { lb: SPOF },
            captions: { users: "Every request fails" },
          },
          text: "Two apps need something to split the traffic, and that is one box. The SPOF just moved up to the load balancer.",
        },
      ],
      metrics: { spofs: ["2", "warn"], survive: ["Only apps", "warn"], boxes: ["4"] },
      text: [
        "Add a second app copy. Users now need a <b class='k'>load balancer</b> to share the traffic, and the balancer exists once.",
        "Fixing one layer rarely removes the SPOF. It <b class='k'>moves up the stack</b> to the next box.",
      ],
      note: {
        type: "warn",
        title: "TWO SERVERS IS NOT ENOUGH",
        text: "The common mistake: draw two app servers and say there is no SPOF. Look at what sits in front of and behind them.",
      },
      changed: ["+ Second app copy", "+ Load balancer (one copy)"],
      learned: 2,
    },
    {
      short: "Pair the LB",
      tag: "TECHNIQUE",
      title: "Pair the balancer: the database is next",
      show: ["users", "lb", "lb2", "app1", "db"],
      state: { lb: "ok", lb2: "ok", app1: "ok", db: "ok" },
      captions: { app1: "2 copies", lb2: "takes over" },
      badges: { db: SPOF },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
        { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4 },
        { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "lb",
          label: "Crash a balancer",
          view: {
            state: { lb: "down", lb2: "ok", app1: "ok", db: "ok" },
            captions: { app1: "2 copies", lb2: "took over" },
            flows: [
              { from: "users", to: "lb2", kind: "request", count: 2, speed: 0.4 },
              { from: "lb2", to: "app1", kind: "request", count: 2, speed: 0.4 },
              { from: "app1", to: "db", kind: "request", count: 1, speed: 0.5 },
            ],
            badges: { lb2: { text: "Still serving", tone: "good", icon: "heart" } },
          },
          text: "The first balancer is gone, the second one takes over, and users notice nothing. The balancer is no longer a SPOF.",
        },
        {
          id: "db",
          label: "Crash the database",
          view: {
            state: { lb: "ok", lb2: "ok", app1: "ok", db: "down" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 1, speed: 0.4 },
              { from: "lb", to: "app1", kind: "request", count: 1, speed: 0.4 },
              { from: "app1", to: "db", kind: "fail", count: 2, speed: 0.5 },
            ],
            badges: { db: SPOF },
            captions: { users: "Every request fails" },
          },
          text: "Everything in front is doubled, but all of it reads from one database. Still a SPOF.",
        },
      ],
      metrics: { spofs: ["1", "warn"], survive: ["Not yet", "warn"], boxes: ["5"] },
      text: [
        "Pair the load balancer, so a second one takes over when the first fails. The flagged box is now the database.",
        "The rule for being done: <b class='k'>no single box failure stops the service</b>. A stateful store like a database needs more than a copy: it needs a replica that can be promoted. The next steps list every layer first.",
      ],
      note: {
        type: "insight",
        title: "STATELESS VS STATEFUL",
        text: "Stateless app copies are easy to add. A database holds data, so copies must be kept in sync and one must take over.",
      },
      changed: ["+ Second balancer (takes over)", "App tier shown as 2 copies to keep the diagram small"],
      learned: 2,
    },
    {
      short: "Every layer",
      tag: "TECHNIQUE",
      title: "Walk the layers: one failure, one fix",
      show: [],
      metrics: {},
      text: [
        "Interviewers want a method, not a guess. Go from the user inward and ask at each layer: <i>what if this one box dies?</i>",
        "Press <b>Next</b> to reveal one layer at a time. The last row is the one people forget: it is not hardware.",
      ],
      board: {
        mode: "columns",
        prompt: "Layer by layer: what one failure does, and the usual fix",
        compare: {
          rows: ["DNS", "Load balancer", "App tier", "Cache", "Database", "Zone or region", "Config, certificate, people"],
          reveal: true,
          guided: true,
          notes: [
            "If the name does not resolve, nobody finds you, even if every server is healthy. Use a second DNS provider (anycast helps within one provider, not across). Cached answers hide only short outages.",
            "Everything enters through the balancer, so it is the next SPOF after you add app copies. Pair it, or use a managed balancer spread over zones.",
            "Stateless copies are the cheapest layer to fix. Keep spare room so the survivors can carry the load.",
            "A cache that disappears sends every read to the database. Replicate it, and make sure the database can live through a cold cache for a while.",
            "The hardest layer: it holds the data. A replica with automatic promotion is the standard answer, with a few last writes possibly lost.",
            "Copies in one building share power and network. Spread across zones; go to a second region only where the downtime cost justifies it.",
            "A bad config push, an expired certificate or the one person who knows the system can all stop everything. Stagger changes, alert on expiry, write runbooks.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Walk the path</b> user to data: DNS, balancer, app, cache, database, zone.",
              "<b>Name a fix</b> for each one-copy layer, and say which is stateful and harder.",
              "<b>Finish with the non-hardware ones</b>: config, certificates, deploys and people.",
            ],
          },
        },
        columns: [
          { id: "fail", label: "One failure does" },
          { id: "fix", label: "The usual fix" },
        ],
        cards: [
          { id: "f1", text: "Site unreachable", col: "fail", tone: "bad" },
          { id: "f2", text: "All traffic stops", col: "fail", tone: "bad" },
          { id: "f3", text: "Less capacity, no outage", col: "fail", tone: "warn" },
          { id: "f4", text: "Every read hits the database", col: "fail", tone: "warn" },
          { id: "f5", text: "Reads and writes stop", col: "fail", tone: "bad" },
          { id: "f6", text: "Whole site loses power", col: "fail", tone: "bad" },
          { id: "f7", text: "Bad push, expired cert, one expert", col: "fail", tone: "bad" },
          { id: "x1", text: "Second DNS provider", col: "fix", tone: "good" },
          { id: "x2", text: "Paired or managed balancer", col: "fix", tone: "good" },
          { id: "x3", text: "2+ copies, spare room", col: "fix", tone: "good" },
          { id: "x4", text: "Replicated cache", col: "fix", tone: "good" },
          { id: "x5", text: "Replica with promotion", col: "fix", tone: "good" },
          { id: "x6", text: "Copies in 2+ zones", col: "fix", tone: "good" },
          { id: "x7", text: "Staged rollouts, alerts, runbooks", col: "fix", tone: "good" },
        ],
      },
      note: {
        type: "tip",
        title: "TWO NON-HARDWARE EXAMPLES",
        text: "Name at least two: an expired certificate and a bad config push. Interviewers love them.",
      },
      learned: 3,
    },
    {
      short: "N+1 and N+2",
      tag: "TECHNIQUE",
      title: "How much spare room do the survivors need?",
      show: [],
      metrics: {},
      text: [
        "Three app copies share the traffic, each about 60% busy. This is <b class='k'>active-active</b>: every copy serves requests all the time.",
        "Turn on <b>Lose 1</b>, then <b>Lose 2</b>. Survivors must carry the lost copy's share, so spare capacity is a number, not a hope. Numbers are illustrative.",
      ],
      sim: SPARE_SIM,
      note: {
        type: "insight",
        title: "N+1 IS THE DEFAULT",
        text: "N copies carry the load, plus 1 spare. Use N+2 only when losing two at once is likely or very costly, for example a big maintenance window.",
      },
      learned: 4,
    },
    {
      short: "Active vs passive",
      tag: "TECHNIQUE",
      title: "Active-active or active-passive?",
      show: [],
      metrics: {},
      text: ["Two ways to run the spare. Compare them one row at a time.", "Press <b>Next</b> to go row by row."],
      board: {
        mode: "columns",
        prompt: "Active-active vs active-passive",
        compare: {
          rows: ["Spare capacity", "Failover", "Cost", "State", "Typical use"],
          reveal: true,
          guided: true,
          notes: [
            "Active-active uses every copy all the time, so none sit idle. Active-passive keeps a standby doing nothing until needed.",
            "With active-active, losing one copy is nearly instant: the others already serve. A passive standby must be noticed, promoted and warmed up, and that step is where failovers go wrong.",
            "A standby you pay for but do not use costs the same as an active copy. Active-active gets more from each machine, but needs spare room on each node (N+1).",
            "Active-active needs shared or replicated state, or stateless nodes. Active-passive can copy data one way to the standby, which is simpler to reason about.",
            "Stateless app tiers are usually active-active. Balancer pairs can be either: a floating-IP pair is active-passive, managed or DNS-spread balancers are active-active. Databases and legacy systems with one writer are often active-passive.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Active-active</b> for stateless tiers: all capacity used, fast loss of a node.",
              "<b>Active-passive</b> for single-writer state: simpler, but failover is slower and must be tested.",
              "<b>Either way</b> the survivors must have room to carry the load.",
            ],
          },
        },
        columns: [
          { id: "aa", label: "Active-active" },
          { id: "ap", label: "Active-passive" },
        ],
        cards: [
          { id: "a1", text: "All copies used", col: "aa", tone: "good" },
          { id: "a2", text: "Near instant", col: "aa", tone: "good" },
          { id: "a3", text: "Each node needs spare room", col: "aa", tone: "warn" },
          { id: "a4", text: "Shared or replicated state", col: "aa", tone: "warn" },
          { id: "a5", text: "App tier, stateless services", col: "aa" },
          { id: "b1", text: "Standby sits idle", col: "ap", tone: "warn" },
          { id: "b2", text: "Slower, riskier switch", col: "ap", tone: "bad" },
          { id: "b3", text: "Pays for unused machine", col: "ap", tone: "warn" },
          { id: "b4", text: "One-way copy, simpler", col: "ap", tone: "good" },
          { id: "b5", text: "Single-writer databases", col: "ap" },
        ],
      },
      note: {
        type: "warn",
        title: "UNTESTED STANDBY",
        text: "A standby that was never switched to may not work. Test failover on purpose.",
      },
      learned: 4,
    },
    {
      short: "Shared fate",
      tag: "PROBLEM",
      title: "Three copies, one site down",
      show: [],
      metrics: {},
      text: [
        "Copies only help if they fail <b class='k'>independently</b>. Two of these sit in zone 1, one in zone 2, and all share one config.",
        "Each copy is about 30% busy, so one can carry everything (3 × 30% = 90%). Turn on <b>Zone 1 outage</b>, then <b>Bad config push</b>. Numbers are illustrative.",
      ],
      sim: SHARED_SIM,
      note: {
        type: "tip",
        title: "THE RULE",
        text: "Spread copies across failure domains (rack, zone, provider) and stagger changes. Other shared things: one certificate, one DNS provider, one database behind many apps.",
      },
      learned: 5,
    },
    {
      short: "Worth it?",
      tag: "TECHNIQUE",
      title: "How much redundancy is worth paying for?",
      show: [],
      metrics: {},
      text: [
        "Every extra layer of redundancy costs money, adds failure modes of its own (failover bugs, split brain, lag) and needs testing.",
        "Tap a case. Decide in your head first: what does downtime cost, and what does protection cost?",
      ],
      board: {
        mode: "pick",
        prompt: "How much redundancy for this one?",
        start: "admin",
        options: [
          {
            id: "admin",
            label: "Internal admin tool",
            rows: [
              ["Pick", "One copy plus backups", "good"],
              ["Why", "A few staff wait an hour: downtime is cheap. Redundancy would cost more than it saves."],
              ["Catch", "Test the restore, and know who rebuilds it", "warn"],
            ],
            verdict: "When downtime is cheap, spend nothing on failover.",
          },
          {
            id: "checkout",
            label: "Checkout database",
            rows: [
              ["Pick", "Replica with automatic promotion", "good"],
              ["Why", "Every minute down is lost orders, far more than a second machine costs"],
              ["Catch", "A failover can lose the last few writes; rehearse it", "warn"],
            ],
            verdict: "Cost of downtime is high and the fix is standard, so pay for it.",
          },
          {
            id: "dns",
            label: "Marketing site DNS",
            rows: [
              ["Pick", "Add a second DNS provider", "good"],
              ["Why", "One lookup failure takes the whole site off the internet, and a second provider is cheap"],
              ["Catch", "Keep records in sync between providers", "warn"],
            ],
            verdict: "Cheap fix for a total outage: worth it.",
          },
          {
            id: "batch",
            label: "Nightly batch job",
            rows: [
              ["Pick", "No redundancy: retry the job", "good"],
              ["Why", "Nobody waits on it. If it fails, run it again in the morning."],
              ["Catch", "Make the job safe to run twice (idempotent)", "warn"],
            ],
            verdict: "Retries beat redundancy when nobody is waiting.",
          },
          {
            id: "region",
            label: "Payments API, cross-region",
            rows: [
              ["Pick", "Only if the downtime cost is stated", "warn"],
              ["Why", "A second region is the most expensive layer: data copies, traffic routing, double the testing"],
              ["Catch", "Without a figure for lost revenue, two zones are usually enough", "bad"],
            ],
            verdict: "Multi-region is a business decision: justify it with the cost of an outage.",
          },
        ],
      },
      learned: 6,
    },
    {
      short: "Walkthrough",
      tag: "SOLUTION",
      title: "Interview: make this app highly available",
      show: ["users", "dns", "lb", "app1", "db"],
      state: { dns: "ok", lb: "ok", app1: "ok", db: "ok" },
      flows: [...FLOW9],
      focus: [
        {
          id: "m1",
          label: "1 · App copy",
          view: {
            captions: { app1: "2 copies" },
            badges: { lb: SPOF },
            flows: [...FLOW9],
            metrics: { spofs: ["4", "warn"], survive: ["Only apps", "warn"], boxes: ["4"] },
          },
          text: "Move 1, cheapest and quick: a second stateless app copy. Now the balancer, database, zone and DNS are still single.",
        },
        {
          id: "m2",
          label: "2 · Pair the LB",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers" },
            badges: { lb: { text: "Paired", tone: "good", icon: "heart" }, db: SPOF },
            flows: [...FLOW9],
            metrics: { spofs: ["3", "warn"], survive: ["Not yet", "warn"], boxes: ["5"] },
          },
          text: "Move 2: two balancers with a floating address or a managed one. Everything enters here, so this comes before the database.",
        },
        {
          id: "m3",
          label: "3 · DB replica",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica" },
            badges: { db: { text: "Promotes on failure", tone: "good", icon: "heart" } },
            flows: [...FLOW9],
            metrics: { spofs: ["2", "warn"], survive: ["Mostly", "warn"], boxes: ["6"] },
          },
          text: "Move 3: a replica that takes over automatically. It is the hardest and most important move, because it holds the data.",
        },
        {
          id: "m4",
          label: "4 · Second zone",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica" },
            badges: { app1: { text: "Zone A + Zone B", tone: "good", icon: "layers" } },
            flows: [...FLOW9],
            metrics: { spofs: ["1", "warn"], survive: ["Zone loss too", "good"], boxes: ["6"] },
          },
          text: "Move 4: put each pair in different zones, so one power or network failure cannot take both copies.",
        },
        {
          id: "m5",
          label: "5 · Second DNS",
          view: {
            captions: { app1: "2 copies", lb: "2 balancers", db: "primary + replica", dns: "2 providers" },
            badges: { dns: { text: "Redundant", tone: "good", icon: "heart" } },
            flows: [...FLOW9],
            metrics: { spofs: ["0 listed", "good"], survive: ["Yes, mostly", "good"], boxes: ["6+"] },
          },
          text: "Move 5: a second DNS provider. Of the 5 listed layers none is single-copy now. <b>Still at risk</b>: shared config, a whole-region outage and human error.",
        },
      ],
      metrics: { spofs: ["5", "bad"], survive: ["No", "bad"], boxes: ["3"] },
      text: [
        "The interviewer gives you one app and one database. Say the order out loud: <b class='k'>cheapest and biggest risk first</b>.",
        "Tap the five moves. Each one removes one single-copy risk. Then say what is left: that is what separates a good answer from a great one.",
      ],
      note: {
        type: "tip",
        title: "END WITH WHAT IS LEFT",
        text: "Never say 'no single point of failure'. Say what is still shared: config, region, people.",
      },
      changed: ["Each tap adds one move; the counts below the diagram update"],
      learned: 6,
    },
    {
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      show: [],
      metrics: {},
      text: [
        "Four sentences cover the answer. Tap each card to check yourself, then the cards for what to mention next.",
        "Name the layers in order. It shows you have a method.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "s1",
            text: "1. Find them",
            sub: "layer by layer",
            back: "I list every layer and mark the boxes with one copy: DNS, balancer, app, cache, database, zone, and config, certificates and people.",
          },
          {
            id: "s2",
            text: "2. Fix in order",
            sub: "risk and cost",
            back: "I add copies cheapest and riskiest first: app copy, paired balancer, database replica with promotion, second zone, second DNS.",
          },
          {
            id: "s3",
            text: "3. Spread them",
            sub: "failure domains",
            back: "I put copies in different zones and providers and stagger changes, so one cause cannot take them all.",
          },
          {
            id: "s4",
            text: "4. Size and weigh",
            sub: "N+1 and cost",
            back: "I keep N+1 spare room so survivors carry the load, and go further only where downtime costs more than the money, complexity and failover risk. I test failover, because an untested standby may not work.",
          },
          {
            id: "n1",
            text: "Mention next: backups",
            sub: "not the same thing",
            back: "Redundancy keeps serving during a failure. Backups restore data after loss. You need both.",
          },
          {
            id: "n2",
            text: "Mention next: dependencies",
            sub: "not yours",
            back: "A third-party API or payment provider is a SPOF of your service too. Plan a fallback.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "One copy plus no replacement is a SPOF · layers · N+1 · active-active vs passive · failure domains · cost vs downtime · test failover.",
      },
      learned: 6,
    },
  ],
};
