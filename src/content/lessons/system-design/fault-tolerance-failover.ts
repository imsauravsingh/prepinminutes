import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Fault Tolerance, High Availability & Failover. The candidate leaves able to tell HA from fault tolerance, place the standby
 * levels, add the four failover stages into an RTO, relate replication mode to RPO and commit latency, size headroom for a zone
 * loss, stop split brain with a quorum and fencing, pick a DR tier, and prove it with a game day.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 PrepSim trace · 4 simChapters (trace + live) ·
 * 5 exchanges + explain · 6 exchanges + columns · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3 numbers (seconds). The check recomputes every stage total and verdict from these. */
export const FAILOVER_MODEL = { probeS: 2, misses: 3, decideS: 2, promoteS: 5, dnsS: 30, vipS: 3, targets: [60, 20] };

/** Step 4, chapter 1 numbers. Orders lost = rate x lag. */
export const ORDERS_MODEL = { rate: 40, lagMs: 200, semiMs: 2 };

/** Step 4, chapter 2 numbers. Busy % = load / capacity per zone. */
export const CAPACITY_MODEL = {
  peak: 1200,
  layouts: [
    { zones: 2, cap: 1200 },
    { zones: 3, cap: 600 },
  ],
};

export const FAILOVER_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Orders database failover, stage by stage (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "time", label: "This stage", text: true },
    { id: "dns", label: "Total, DNS redirect", text: true },
    { id: "vip", label: "Total, VIP redirect", text: true },
    { id: "verdict", label: "Meets RTO target?", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Detect", time: "6 s", dns: "6 s", vip: "6 s", verdict: "—" },
      hot: "time",
      note: "<b>Detect</b>: the monitor probes the primary every <b>2 s</b> and needs <b>3 misses</b> in a row. 2 s x 3 = <b>6 s</b>. Fewer misses detect sooner but raise false alarms. All numbers are illustrative.",
    },
    {
      vars: { stage: "2 Decide", time: "2 s", dns: "8 s", vip: "8 s", verdict: "—" },
      hot: "time",
      note: "<b>Decide</b>: confirm the primary is really gone (the replica cannot reach it either) and that this node may take over. <b>2 s</b>. Running total: 6 + 2 = <b>8 s</b>.",
    },
    {
      vars: { stage: "3 Promote", time: "5 s", dns: "13 s", vip: "13 s", verdict: "—" },
      hot: "time",
      note: "<b>Promote</b>: the replica stops replaying the log, finishes recovery and becomes writable. <b>5 s</b>. Running total: 8 + 5 = <b>13 s</b>. The database is ready, but nobody is talking to it yet.",
    },
    {
      vars: { stage: "4 Redirect", time: "30 s DNS · 3 s VIP", dns: "43 s", vip: "16 s", verdict: "60 s: both · 20 s: only VIP" },
      hot: "verdict",
      tone: "good",
      note: "<b>Redirect</b>: clients must reach the new primary. A DNS name with a <b>30 s TTL</b> adds <b>30 s</b>: 13 + 30 = <b>43 s</b>. A <b>virtual IP</b> that moves to the new node adds <b>3 s</b>: 13 + 3 = <b>16 s</b>. Against an RTO target of <b>60 s</b> both pass; against <b>20 s</b> only the VIP does. Caches can also outlive a TTL, so DNS can be slower still.",
    },
  ],
};

export const ORDERS_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Orders lost when the primary dies (illustrative, 40 orders/s)",
  pace: 2.8,
  vars: [
    { id: "mode", label: "Replication", text: true },
    { id: "lag", label: "Replica behind", text: true },
    { id: "commit", label: "Commit latency", text: true },
    { id: "lost", label: "Orders lost", text: true },
  ],
  frames: [
    {
      vars: { mode: "Async", lag: "200 ms", commit: "+0 ms", lost: "—" },
      hot: "lag",
      note: "<b>Async</b>: the primary confirms each order as soon as it writes it. The replica copies the log about <b>200 ms</b> behind. Commits pay nothing extra. 40 orders arrive every second (illustrative).",
    },
    {
      vars: { mode: "Async", lag: "200 ms", commit: "+0 ms", lost: "8 orders" },
      hot: "lost",
      tone: "bad",
      note: "<b>The primary dies.</b> Orders confirmed in the last 200 ms never reached the replica: 40 orders/s x 0.2 s = <b>8 orders</b> lost. That is an <b>RPO of 200 ms</b>: how much data you can lose.",
    },
    {
      vars: { mode: "Semi-sync", lag: "0 ms", commit: "+2 ms", lost: "—" },
      hot: "commit",
      note: "<b>Semi-sync</b>: the primary confirms an order only after one replica has received its log record. Each commit waits about <b>2 ms</b> longer (illustrative).",
    },
    {
      vars: { mode: "Semi-sync", lag: "0 ms", commit: "+2 ms", lost: "0 orders" },
      hot: "lost",
      tone: "good",
      note: "<b>The primary dies.</b> Every confirmed order is already on the replica: <b>0 orders</b> lost. The price is <b>+2 ms</b> on every commit, and if the replica is slow, commits slow too.",
    },
    {
      vars: { mode: "Semi-sync, replica silent", lag: "Growing", commit: "+0 ms", lost: "Up to 8 again" },
      hot: "mode",
      tone: "warn",
      note: "<b>Slow replica</b>: if no replica answers within the timeout, some databases (MySQL semi-sync does) <b>fall back to async</b> so writes keep flowing. The window reopens: with 200 ms of lag it is 8 orders again. <b>Alert on the fallback.</b>",
    },
  ],
};

export const CAPACITY_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Checkout at a 1,200 req/s peak, with and without a zone (illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 req/s",
  nodes: [
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "zoneA", label: "Zone A", color: "server" },
    { id: "zoneB", label: "Zone B", color: "server" },
    { id: "zoneC", label: "Zone C (3-zone layout)", color: "server" },
  ],
  paths: [
    { id: "toA", label: "Requests served by Zone A", weight: 600, hops: ["lb", "zoneA"], ms: 20, tone: "good" },
    { id: "toB", label: "Requests served by Zone B", weight: 600, hops: ["lb", "zoneB"], ms: 20, tone: "good" },
    { id: "toC", label: "Requests served by Zone C", weight: 0, hops: ["lb", "zoneC"], ms: 20, tone: "good" },
  ],
  counters: [
    { label: "Zone A share of traffic (%)", value: { path: "toA", as: "pct" } },
    { label: "Zone B share of traffic (%)", value: { path: "toB", as: "pct" } },
    { label: "Zone C share of traffic (%)", value: { path: "toC", as: "pct" } },
  ],
  switches: [
    {
      id: "two-up",
      label: "2 zones, all up",
      weights: { toA: 600, toB: 600, toC: 0 },
      note: "2 zones, each sized for <b>1,200 req/s</b>. The peak splits 600 and 600, so each zone is <b>50%</b> busy. Total capacity: <b>2,400 req/s</b>.",
    },
    {
      id: "two-off",
      label: "2 zones, Zone A lost",
      weights: { toA: 0, toB: 1200, toC: 0 },
      down: ["zoneA"],
      note: "Zone B now carries all <b>1,200 req/s</b> of its 1,200: <b>100%</b> busy. It survives, with no margin left.",
    },
    {
      id: "three-up",
      label: "3 zones, all up",
      weights: { toA: 400, toB: 400, toC: 400 },
      note: "3 zones, each sized for <b>600 req/s</b>. The peak splits 400, 400, 400, so each zone is <b>67%</b> busy. Total capacity: <b>1,800 req/s</b>, less than the 2-zone layout.",
    },
    {
      id: "three-off",
      label: "3 zones, Zone A lost",
      weights: { toA: 0, toB: 600, toC: 600 },
      down: ["zoneA"],
      note: "Zones B and C take <b>600 req/s</b> each of their 600: <b>100%</b> busy. Same survival as 2 zones, on 600 less total capacity.",
    },
  ],
};

/** Message and picture diagrams reused across steps. */
const exchanges = {
  hot: {
    name: "Hot standby (active-passive)",
    topology: {
      nodes: [
        [65, 40, "Clients"],
        [282, 40, "Primary", "serves all"],
        [282, 135, "Standby", "hot, in sync"],
      ],
      edges: [
        [0, 1, "all traffic"],
        [1, 2],
      ],
      description:
        "Clients talk only to the primary. The standby is running and copies every change, but takes no traffic until it is promoted.",
    },
    takeaway:
      "A hot standby is ready, not serving. Promotion and redirect still take seconds, so this is HA, not fault tolerance.",
  } satisfies ExchangeDiagram,
  active: {
    name: "Active-active",
    topology: {
      nodes: [
        [65, 86, "Balancer"],
        [282, 40, "Zone A", "serving"],
        [282, 135, "Zone B", "serving"],
      ],
      edges: [
        [0, 1, "half"],
        [0, 2, "half"],
      ],
      description:
        "A balancer spreads checkout traffic over two zones, and both serve it. If one zone fails, the balancer stops sending to it.",
    },
    takeaway: "Every copy works, so a failure removes capacity, not service. Needs state that is shared or easy to merge.",
  } satisfies ExchangeDiagram,
  partition: {
    name: "Partition: 2 of 3 nodes",
    topology: {
      nodes: [
        [65, 40, "Node A", "alone"],
        [282, 40, "Node B", "majority"],
        [282, 135, "Node C", "majority"],
      ],
      edges: [
        [0, 1, "cut", true],
        [1, 2],
      ],
      description:
        "A network partition cuts Node A off from Nodes B and C. B and C can still talk, and together they are 2 of 3 nodes, a majority.",
    },
    takeaway: "Only the side with a majority may promote. The lone node must step down, so there is never a second primary.",
  } satisfies ExchangeDiagram,
  fence: {
    name: "Fencing: stale token rejected",
    caller: "Old primary (token 41)",
    service: "Storage",
    messages: [
      { direction: "send", label: "Write order 9001 · token 41" },
      { direction: "receive", label: "Rejected · current token is 42, held by the new primary" },
    ],
    takeaway: "Storage remembers the highest token. A returning old primary cannot write, even if it still thinks it leads.",
  } satisfies ExchangeDiagram,
  region: {
    name: "Region A to Region B",
    topology: {
      nodes: [
        [65, 40, "Region A", "primary"],
        [282, 40, "Region B", "standby"],
        [65, 135, "Backups", "off-site"],
      ],
      edges: [
        [0, 1, "async copy"],
        [0, 2],
      ],
      description:
        "Region A serves traffic and copies changes to Region B asynchronously. Backups are kept separately, so a bad delete cannot spread.",
    },
    takeaway: "Across regions, latency is tens of milliseconds, so copies are usually async and some recent data is at risk.",
  } satisfies ExchangeDiagram,
  gameDay: {
    name: "Game day",
    caller: "Team on a game day",
    service: "Orders primary (staging of the real setup)",
    messages: [
      { direction: "send", label: "Kill the primary at 10:00:00 and start the clock" },
      { direction: "receive", label: "Orders work again at 10:00:41 · measured RTO 41 s against a 60 s target (example)" },
    ],
    takeaway: "Kill a primary on purpose and measure. An untested failover is a guess.",
  } satisfies ExchangeDiagram,
};

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: three zones, one standby region",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [55, 110, "Clients"],
        [200, 110, "VIP", "virtual IP"],
        [370, 110, "Primary", "zone A"],
        [370, 35, "Witness", "zone C"],
        [370, 185, "Replica", "zone B · semi-sync"],
        [540, 110, "Standby", "region 2, warm"],
      ],
      edges: [
        [0, 1],
        [1, 2, "writes"],
        [2, 3, "vote", true],
        [4, 2],
        [2, 5, "async"],
      ],
      description:
        "Clients reach the orders database through a virtual IP (in a cloud, a floating endpoint that can move between zones). The primary in zone A has a semi-sync replica in zone B and a vote-only witness in zone C, so any two of three can form a majority. A warm standby in a second region gets an async copy.",
    },
    takeaway: "Zones give fast, near-zero-loss failover. The region copy covers a whole-region loss at the price of some data.",
  },
  {
    name: "Failover path",
    topology: {
      nodes: [
        [65, 40, "Monitor", "3 misses"],
        [282, 40, "Replica", "promoted"],
        [282, 135, "VIP", "moves over"],
        [65, 135, "Clients"],
      ],
      edges: [
        [0, 1, "promote"],
        [1, 2],
        [3, 2, "orders"],
      ],
      description:
        "After three missed probes the monitor promotes the replica, the virtual IP moves to it, and clients reach it at the same address.",
    },
    takeaway: "Detect, decide, promote, redirect: 6 + 2 + 5 + 3 = 16 s with a VIP (illustrative).",
  },
  {
    name: "Split brain fence",
    topology: {
      nodes: [
        [65, 40, "Old primary", "token 41"],
        [282, 40, "Storage", "accepts 42+"],
        [282, 135, "New primary", "token 42"],
      ],
      edges: [
        [0, 1, "rejected", true],
        [2, 1],
      ],
      description:
        "The old primary returns holding token 41. Storage has already seen token 42 from the new primary and rejects the old one.",
    },
    takeaway: "A majority vote picks one primary. A fencing token stops the loser from writing.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "The orders primary dies at peak",
  overview: {
    title: "The orders database dies at peak. How fast is checkout back, and what is lost?",
    context:
      "The shop's orders database has one primary. If its host dies during a sale, checkout stops. Ask what downtime the business accepts (RTO), how much data it can lose (RPO), and what each extra nine costs.",
    options: [
      {
        name: "Restore from backup",
        interaction: "Build a new server and load the latest backup.",
        useWhen: "The data matters but hours of downtime are acceptable.",
        poorFit: "Checkout, where every minute loses sales.",
        example: "Last night's backup is loaded on a new server after the crash.",
        benefit: "Cheapest, and also protects against deletes.",
        cost: "Hours of downtime.",
        limitation: "Everything since the last backup is lost.",
      },
      {
        name: "Cold or warm standby",
        interaction: "A spare is off (cold) or small (warm) and is started on demand.",
        useWhen: "Minutes (warm) to hours (cold) of downtime are fine and cost matters.",
        poorFit: "Systems that need to be back in seconds.",
        example: "A stopped replica is started and caught up.",
        benefit: "Low running cost.",
        cost: "Minutes to hours to start and catch up.",
        limitation: "A cold spare has stale data.",
      },
      {
        name: "Hot standby, promoted",
        interaction: "A running replica takes over when the primary fails.",
        useWhen: "Seconds of downtime are acceptable and writes must continue.",
        poorFit: "Teams that cannot afford a second full server.",
        example: "The replica becomes the primary after 16 s.",
        benefit: "Short outage, little data lost.",
        cost: "A second server running all the time.",
        limitation: "Promotion and redirect still take seconds.",
      },
      {
        name: "Active-active",
        interaction: "Every copy serves traffic at once.",
        useWhen: "Users must not notice a failure and state is shared or mergeable.",
        poorFit: "A single writable database that cannot merge writes.",
        example: "Stateless checkout runs in 3 zones behind a balancer.",
        benefit: "No promotion step.",
        cost: "Highest cost and complexity.",
        limitation: "Conflicting writes need a plan.",
      },
    ],
    stages: [
      { label: "Detect", summary: "Probes miss the primary several times." },
      { label: "Decide", summary: "Confirm it is gone and who takes over." },
      { label: "Promote", summary: "The replica becomes writable." },
      { label: "Redirect", summary: "Clients move to the new primary." },
    ],
    comparisons: [
      {
        label: "Promote at once or confirm first",
        question: "Is the primary really dead, or just unreachable?",
        cases: [
          {
            situation: "The host is gone: probes fail and the cloud reports it terminated.",
            choice: "Promote at once",
            path: ["Probes fail", "Host confirmed gone", "Promote"],
            benefit: "Saves the confirmation seconds.",
            cost: "None, if the evidence is solid.",
          },
          {
            situation: "Probes fail for 4 s but the replica still hears the primary.",
            choice: "Wait for confirmation",
            path: ["Probes fail", "Replica still sees it", "Wait, then recheck"],
            benefit: "Avoids two primaries.",
            cost: "A few more seconds of downtime.",
          },
        ],
        exercise: {
          prompt: "Probes to the primary fail, but you cannot tell if it crashed or the network broke. What do you do?",
          choices: [
            {
              label: "Promote the replica at once",
              consequence:
                "If only the network broke, the old primary is still alive and you now have two. Both accept writes and the data diverges.",
            },
            {
              label: "Confirm with a second path or a vote first",
              consequence: "A couple of seconds slower, but only one node ends up leading. This is the safe default.",
            },
            {
              label: "Wait for a human to decide",
              consequence: "Safe, but checkout stays down for minutes. Use it for rare, risky cases, not every failure.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "A failover has four stages: <b>detect, decide, promote, redirect</b>. Their times add up to the <b>RTO</b>, the time until orders work again.",
    "Compare four ways to survive the loss, then decide whether to promote at once or confirm first. Every number in this lesson is illustrative.",
  ],
  metrics: { rto: ["Sum of 4 stages"], rpo: ["—"], spare: ["—"] },
  learned: 0,
});

export const faultToleranceLesson: Lesson = {
  slug: "fault-tolerance-failover",
  title: "Fault Tolerance, High Availability & Failover",
  subtitle: "What happens in the seconds after a primary dies, how much data you lose, and what spare capacity pays for it.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "primary", label: "Primary", sub: "orders DB", shape: "cyl", color: "db", u: 3, v: 5, size: 1.0 },
    { id: "replica", label: "Replica", sub: "standby", shape: "cyl", color: "db", u: 10, v: 5, size: 1.0 },
  ],
  links: [{ a: "primary", b: "replica" }],
  metricsSpec: [
    { id: "rto", label: "Time to recover", icon: "timer" },
    { id: "rpo", label: "Data at risk", icon: "alert" },
    { id: "spare", label: "Spare capacity", icon: "gauge" },
  ],
  learn: [
    "Tell high availability from fault tolerance and place the standby levels",
    "Add detect, decide, promote and redirect into an RTO",
    "Relate replication mode to RPO and to commit latency",
    "Size headroom so the surviving zones carry the load",
    "Stop split brain with a majority and fencing, then redirect and fail back",
    "Pick a DR tier by RTO, RPO and cost, and prove it with a game day",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "HA vs FT",
      tag: "TECHNIQUE",
      title: "Short interruption, or none?",
      exchanges: [exchanges.hot, exchanges.active],
      text: [
        "<b>High availability</b> means a short interruption, then recovery. <b>Fault tolerance</b> means users see no interruption at all. Standby levels sit along that line: cold, warm, hot, then active-active.",
        "Open <b>Comparison table</b> and reveal each row. A <b>hot standby</b> is not fault tolerant: promotion and redirect still take seconds. The orders database is a hot standby; stateless checkout is active-active.",
      ],
      learned: 1,
      metrics: { rto: ["Seconds to none"], rpo: ["—"], spare: ["Cost rises"] },
      board: {
        mode: "columns",
        prompt: "Six rows, four questions",
        columns: [
          { id: "gap", label: "Outage" },
          { id: "cost", label: "Cost" },
          { id: "state", label: "Spare state" },
          { id: "use", label: "Shop use" },
        ],
        cards: [
          { id: "g1", text: "Short, then recovery", col: "gap" },
          { id: "g2", text: "None visible to users", col: "gap" },
          { id: "g3", text: "Hours", col: "gap" },
          { id: "g4", text: "Minutes", col: "gap" },
          { id: "g5", text: "Seconds", col: "gap" },
          { id: "g6", text: "None, capacity drops", col: "gap" },
          { id: "c1", text: "Medium", col: "cost" },
          { id: "c2", text: "High", col: "cost" },
          { id: "c3", text: "Lowest", col: "cost" },
          { id: "c4", text: "Low to medium", col: "cost" },
          { id: "c5", text: "Roughly double", col: "cost" },
          { id: "c6", text: "Highest, plus spare", col: "cost" },
          { id: "s1", text: "Spare takes over", col: "state" },
          { id: "s2", text: "All copies serving", col: "state" },
          { id: "s3", text: "Off or empty", col: "state" },
          { id: "s4", text: "Running small, behind", col: "state" },
          { id: "s5", text: "Running, in sync", col: "state" },
          { id: "s6", text: "All serving", col: "state" },
          { id: "u1", text: "Orders DB", col: "use" },
          { id: "u2", text: "Card pay", col: "use" },
          { id: "u3", text: "Internal reporting tool", col: "use" },
          { id: "u4", text: "Admin tool", col: "use" },
          { id: "u5", text: "Orders DB primary and replica", col: "use" },
          { id: "u6", text: "Web tier", col: "use" },
        ],
        compare: {
          rows: ["High availability", "Fault tolerance", "Cold standby", "Warm standby", "Hot standby", "Active-active"],
          reveal: true,
          guided: true,
          notes: [
            "A goal: failure causes a short gap, then recovery. Most systems aim here.",
            "A stronger goal: users never notice. It needs every copy working, which costs more.",
            "A spare that is off, restored from backup when needed.",
            "A reduced copy runs and is scaled up on failure.",
            "A full copy runs and stays in sync. The orders database uses this.",
            "Every copy serves, so a loss only removes capacity. Stateless checkout uses this.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "HA: back quickly. Fault tolerance: never gone. Active-active comes closest.",
              "Hot standby is HA, not fault tolerant: promotion and redirect still take seconds.",
              "Cost rises with each step: cold is lowest, hot roughly doubles what you run, active-active adds spare capacity on top.",
            ],
          },
        },
      },
    }),
    base({
      short: "RTO clock",
      tag: "TECHNIQUE",
      title: "Where do the seconds go in a failover?",
      sim: FAILOVER_SIM,
      text: [
        "Step through <b>4 frames</b> and press the arrow. Each one adds a stage to a running total, for a DNS redirect and for a virtual IP (VIP) redirect.",
        "The total is the <b>RTO</b>. It is time, not data. A short DNS TTL does not guarantee instant redirect, because clients and resolvers can ignore it. A VIP moves the address itself.",
      ],
      learned: 2,
      metrics: { rto: ["43 s DNS · 16 s VIP"], rpo: ["Next step"], spare: ["—"] },
      note: {
        type: "tip",
        title: "Check against the target",
        text: "With an RTO target of 60 s both pass. With 20 s only the VIP does.",
      },
    }),
    base({
      short: "Data and capacity",
      tag: "TECHNIQUE",
      title: "What does surviving the failure cost?",
      simChapters: [
        {
          label: "Data at risk",
          instruction:
            "Step through 5 frames and press the arrow. Frames 1 and 2 are async: 8 orders lost. Frames 3 and 4 are semi-sync: 0 lost, +2 ms per commit. Frame 5 shows what happens when the replica goes silent.",
          sim: ORDERS_SIM,
        },
        {
          label: "Spare capacity",
          instruction:
            "Press the switches in order: 2 zones, all up, then 2 zones, Zone A lost; then 3 zones, all up, then 3 zones, Zone A lost. Watch the zone share counters and read the busy percentage in the note.",
          sim: CAPACITY_SIM,
        },
      ],
      text: [
        "The first sim is <b>RPO</b>, the data you can lose: 40 orders/s x 0.2 s of lag = 8 orders. <b>Semi-sync</b> waits for one replica, so a confirmed order is on a second machine and survives losing the primary (not both machines at once), at +2 ms per commit. It can fall back to async on a timeout, so alert on that.",
        "The second sim is headroom. With N zones, each may be at most <b>(N-1)/N</b> busy: 50% for 2 zones, 67% for 3. That is a <b>ceiling, not a target</b>; plan below it. Two zones at 80% each look redundant, but one loss puts 160% on the survivor, so it overloads and the second zone fails too. Three zones need 1,800 req/s in total, two need 2,400.",
      ],
      learned: 4,
      metrics: { rto: ["—"], rpo: ["200 ms async · 0 semi-sync"], spare: ["50% for 2 · 67% for 3"] },
    }),
    base({
      short: "Split brain",
      tag: "TECHNIQUE",
      title: "What stops two nodes both leading?",
      exchanges: [exchanges.partition, exchanges.fence],
      explain: [
        {
          label: "Partition",
          question: "The network splits and Node A cannot see B or C. Who may be primary?",
          example: "Three nodes. A is alone on one side. B and C can still talk.",
          reasoning:
            "B and C hold 2 of 3, a majority, so they may promote one of themselves. Lone Node A has no majority and must step down. Two sides can never both have a majority.",
        },
        {
          label: "Stale primary",
          question: "Node A comes back and still believes it is primary. What stops its writes?",
          example: "A last held fencing token 41. The new primary was given token 42.",
          reasoning:
            "Fencing. Storage rejects any write with a token below 42, so A is shut out even though it thinks it leads. STONITH ('shoot the other node') does the same by powering the old node off.",
        },
        {
          label: "Redirect",
          question: "How do clients find the new primary?",
          example: "Orders were at one address and now live on the promoted replica.",
          reasoning:
            "Three ways. A <b>virtual IP</b> (or floating address) moves to the new node: fast, but it usually needs both nodes on one network, so across zones use a managed endpoint or a proxy. <b>DNS</b> updates the name, but caches hold the old answer until the TTL, and some ignore it. A <b>proxy</b> forwards to whichever node is primary and switches at once.",
        },
        {
          label: "Failback",
          question: "The old primary is repaired. Should it take over again automatically?",
          example: "It missed everything written since it died.",
          reasoning:
            "No. Re-sync it as a replica first, then switch back in a planned, off-peak step. Automatic failback can bounce traffic twice and risk a second outage.",
        },
      ],
      text: [
        "Open <b>Message diagram</b> to see a partition and a rejected stale write, then open <b>Worked example</b> and read four cases.",
        "Split brain is two primaries accepting writes. A <b>majority quorum</b> picks one side, and <b>fencing</b> keeps the loser out. How nodes reach agreement (Raft, Paxos) is a later topic.",
      ],
      learned: 5,
      metrics: { rto: ["Redirect time"], rpo: ["One writer only"], spare: ["Majority: 2 of 3"] },
    }),
    base({
      short: "Zones to regions",
      tag: "TECHNIQUE",
      title: "How far apart should the copies be?",
      exchanges: [exchanges.region, exchanges.gameDay],
      text: [
        "A <b>zone</b> failure is common and cheap to cover: zones are about 1 ms apart, so sync or semi-sync is affordable. A <b>region</b> failure is rare and costly to cover: tens of ms apart means async copies and some data at risk. Data residency rules can limit where copies may live.",
        "Open <b>Comparison table</b> for four DR tiers (typical, illustrative). <b>Replication is not backup</b>: it copies deletes and corruption too. Prove any tier with a <b>game day</b>: kill a primary on purpose and check the measured RTO against the target.",
      ],
      learned: 6,
      metrics: { rto: ["Hours to near zero"], rpo: ["Hours to near zero"], spare: ["Cost rises"] },
      board: {
        mode: "columns",
        prompt: "Four DR tiers, three questions",
        columns: [
          { id: "cost", label: "Cost" },
          { id: "rto", label: "Typical RTO" },
          { id: "rpo", label: "Typical RPO" },
        ],
        cards: [
          { id: "c1", text: "Lowest: backups only", col: "cost" },
          { id: "c2", text: "Low: core pieces running", col: "cost" },
          { id: "c3", text: "Medium: scaled-down copy", col: "cost" },
          { id: "c4", text: "Highest: full copy serving", col: "cost" },
          { id: "t1", text: "Hours", col: "rto" },
          { id: "t2", text: "Tens of minutes", col: "rto" },
          { id: "t3", text: "Minutes", col: "rto" },
          { id: "t4", text: "Seconds to a minute", col: "rto" },
          { id: "p1", text: "Hours, since last backup", col: "rpo" },
          { id: "p2", text: "Minutes of replication lag", col: "rpo" },
          { id: "p3", text: "Seconds of replication lag", col: "rpo" },
          { id: "p4", text: "Near zero", col: "rpo" },
        ],
        compare: {
          rows: ["Backup and restore", "Pilot light", "Warm standby", "Active-active"],
          reveal: true,
          guided: true,
          notes: [
            "Back up to another region and rebuild when needed. Backups cost little and are what protect against deletes and corruption, so keep them in every tier, because replication copies the damage.",
            "Data is replicated and a minimal core runs. Everything else is started on failure.",
            "A smaller full copy runs and is scaled up on failover.",
            "Both regions serve live traffic. Highest cost, and writes need a conflict plan.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Each tier down the list buys a shorter RTO and RPO at higher cost.",
              "Pick the cheapest tier that meets the business RTO and RPO.",
              "Test it: an untested failover is a guess.",
            ],
          },
        },
      },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which protection for which part of the shop?",
      compare: {
        subject: "The shop",
        question: "How much downtime and data loss can each part accept?",
        cases: [
          {
            title: "Checkout web tier",
            signal: "Stateless, must not blink",
            bestFit: "Active-active across 3 zones",
            situation: "Checkout servers hold no data and take the full sale peak.",
            rationale:
              "No state to promote, so losing a zone only removes capacity. Accept running spare capacity: 67% busy at most.",
            reconsider: "If it grows sticky local state, move that state to a shared store first.",
          },
          {
            title: "Orders database",
            signal: "No lost orders, seconds of downtime",
            bestFit: "Hot standby, semi-sync, VIP",
            situation: "Every confirmed order must survive a primary failure.",
            rationale:
              "Semi-sync gives zero loss for confirmed orders. Accept +2 ms per commit and a second server. Add a warm standby in another region for a region loss.",
            reconsider: "If commits get too slow or the replica keeps timing out, review the fallback to async and alert on it.",
          },
          {
            title: "Product image store",
            signal: "Large, rarely changing files",
            bestFit: "Replicated copy plus CDN",
            situation: "Product photos are read often and change rarely.",
            rationale:
              "A second-region copy and a CDN cover a loss cheaply. Accept that a new upload may be missing for a short time.",
            reconsider: "If images become part of order records, treat them like the orders data.",
          },
          {
            title: "Reporting database",
            signal: "Hours of downtime are fine",
            bestFit: "Backup-restore or pilot light",
            situation: "Analysts run reports; nothing customer-facing depends on it.",
            rationale: "Active-active would cost far more than a late report. Accept hours to rebuild from backup.",
            reconsider:
              "If finance needs reports back within the hour, choose pilot light, not backup-restore; if it must be minutes, warm standby.",
          },
        ],
      },
      text: [
        "Each part has its own RTO and RPO, so each gets its own tier. Select each situation and say the cost you accept.",
        "Pay for protection only where the business loses more than it costs.",
      ],
      learned: 6,
      metrics: { rto: ["Per component"], rpo: ["Per component"], spare: ["Pay where it counts"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the failover trace show?",
          example:
            "Detect 6 s, decide 2 s, promote 5 s, redirect 30 s with DNS or 3 s with a VIP: 43 s or 16 s total (illustrative).",
          reasoning:
            "RTO is the sum of four stages, and redirect is the stage you can change most. Async lost 8 orders at 40 orders/s and 200 ms lag; semi-sync lost 0 for +2 ms per commit, unless it falls back to async.",
        },
        {
          label: "Decision",
          question: "What would you build for the shop?",
          example: "Orders need no lost orders and seconds of downtime. Checkout must not blink.",
          reasoning:
            "Checkout active-active over 3 zones. Orders on a primary with a semi-sync hot replica, a witness for majority, fencing, and a VIP. A warm standby in a second region.",
        },
        {
          label: "Change the choice",
          question: "What if the CTO wants RPO near zero and RTO under a minute across regions?",
          example: "Cross-region latency is tens of ms, so sync would slow every commit.",
          reasoning:
            "Take zero loss within a region and accept async between regions. Do not pay for active-active databases across regions unless the business needs it. Prove the RTO with a game day. Never trust replication as backup.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Failover is detect, decide, promote, redirect; their times add up to the RTO, and replication mode sets the RPO.”",
          reasoning:
            "Add the rest: “Semi-sync loses no confirmed orders but can fall back to async, so I alert on it. With N zones each runs at most (N-1)/N busy, and I plan below that. A majority quorum and fencing tokens prevent split brain, and I fail back in a planned step. I pick the DR tier by RTO, RPO and cost, and prove it with a game day.” Next: Circuit Breakers, Retries, Jitter & Bulkheads, and Leader Election & Consensus (Raft / Paxos).",
        },
      ],
      text: [
        "“Failover is detect, decide, promote, redirect, and those times add up to the RTO. Replication mode sets the RPO: async can lose a few orders, semi-sync loses none but costs latency and can fall back to async.”",
        "“With N zones each runs at most (N-1)/N busy. A majority and fencing tokens prevent split brain. I choose the DR tier by RTO, RPO and cost, and prove it with a game day.”",
      ],
      learned: 6,
      metrics: { rto: ["Sum of stages"], rpo: ["Set by replication"], spare: ["Below (N-1)/N"] },
    }),
  ],
};
