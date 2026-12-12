import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { TraceSim } from "@/components/sim/types";

/*
 * Auto Scaling & Elasticity. The candidate leaves able to say elastic is more than scalable, compute desired = ceil(current x metric / target),
 * pick the metric per tier, explain scale-up lag and headroom, stop flapping, name what does not scale (database connections), scale in
 * safely, and choose reactive, scheduled or predictive scaling.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 exchanges + explain · 4 simChapters (2 traces) ·
 * 5 PrepSim trace · 6 exchanges + explain · 7 compare · 8 exchanges + explain recap.
 * All numbers are illustrative. The formula, the 0.1 tolerance and the 5 min scale-in window are typical Kubernetes HPA defaults.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 2: the shop web tier. 4 instances normally, 20 during a 2 h flash sale. */
export const COST = { normal: 4, peak: 20, peakHours: 2, hours: 24 };
/** Step 3: worked formula cases. desired = ceil(current x metric / target), inside a 0.1 tolerance nothing changes. */
export const FORMULA = {
  tolerance: 0.1,
  cpu: { current: 10, metric: 90, target: 60 },
  near: { current: 10, metric: 63, target: 60 },
  rps: { current: 10, metric: 120, target: 100 },
  backlog: { current: 4, metric: 300, target: 100 },
};
/** Step 4: instance max 100 req/s, load 240 -> 480 req/s, lag = 60 + 15 + 90 + 45 = 210 s. */
export const LAG = { cap: 100, before: 240, after: 480, metric: 60, decision: 15, boot: 90, warm: 45 };
/** Step 5: total load in CPU-% summed over pods, alternating; target 60% per pod; 5 min scale-in window. */
export const FLAP = { loads: [700, 500], target: 60, windowMin: 5, stepMin: 2 };
/** Step 6: connections. */
export const CONN = { pool: 10, limit: 150, maxes: [20, 15, 14] };

export const NO_HEADROOM_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "No headroom: target 60%, 4 instances (illustrative)",
  pace: 3,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "load", label: "Load req/s" },
    { id: "inst", label: "Serving", text: true },
    { id: "lost", label: "Unserved", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Steady", load: "240", inst: "4", lost: "0" },
      hot: "load",
      note: "<b>Steady</b>: each instance serves 100 req/s, so 4 instances give 400. At 240 req/s they run at 60% CPU, exactly the target.",
    },
    {
      vars: { stage: "2 Load doubles", load: "480", inst: "4", lost: "80 (16.7%)" },
      hot: "lost",
      note: "<b>Load doubles</b> to 480 req/s. Capacity is 400, so <b>80 req/s (16.7%)</b> cannot be served. CPU reads 100%, not 120%: it is capped.",
      tone: "bad",
    },
    {
      vars: { stage: "3 Metric delay", load: "480", inst: "4", lost: "80 (16.7%)" },
      hot: "stage",
      note: "<b>60 s metric delay</b>: the autoscaler only sees the new CPU value a minute later. Nothing has changed for users yet.",
      tone: "bad",
    },
    {
      vars: { stage: "4 Decision", load: "480", inst: "4", lost: "80 (16.7%)" },
      hot: "stage",
      note: "<b>15 s decision</b> (t = 75 s): desired = ceil(4 x 100 / 60) = ceil(6.67) = <b>7</b>. The 100% reading is capped, so it undershoots the 8 really needed.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Boot", load: "480", inst: "4 (+3 booting)", lost: "80 (16.7%)" },
      hot: "inst",
      note: "<b>90 s boot</b> (t = 165 s): the 3 new instances start, but they cannot take traffic yet.",
      tone: "bad",
    },
    {
      vars: { stage: "6 Warm-up done", load: "480", inst: "7", lost: "0 now" },
      hot: "lost",
      note: "<b>45 s warm-up</b> ends at t = 210 s. Total lag 60 + 15 + 90 + 45 = <b>210 s</b>. Users lost 80 x 210 = <b>16,800 requests</b>.",
    },
    {
      vars: { stage: "7 Second round", load: "480", inst: "7 then 8", lost: "0" },
      hot: "inst",
      note: "<b>Second round</b>: 7 instances run at 480 / 700 = 68.6%, which is above the 0.1 tolerance of the 60% target (ratio 1.14). desired = ceil(7 x 68.57 / 60) = ceil(8.0) = 8. Another 210 s of lag, but nothing is lost because 7 instances already give 700 req/s.",
      tone: "good",
    },
  ],
};

export const HEADROOM_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "With headroom: target 50%, 5 instances (illustrative)",
  pace: 3,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "load", label: "Load req/s" },
    { id: "inst", label: "Serving", text: true },
    { id: "lost", label: "Unserved", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Steady", load: "240", inst: "5", lost: "0" },
      hot: "load",
      note: "<b>Steady</b>: 5 instances give 500 req/s of capacity. At 240 req/s they run at 48%, below the 50% target.",
    },
    {
      vars: { stage: "2 Load doubles", load: "480", inst: "5", lost: "0" },
      hot: "lost",
      note: "<b>Load doubles</b> to 480 req/s. Capacity is 500, so everything is served at <b>96%</b> load. Latency is high, but nothing is lost.",
      tone: "good",
    },
    {
      vars: { stage: "3 Decision", load: "480", inst: "5", lost: "0" },
      hot: "stage",
      note: "<b>Decision</b> (after the 60 s delay): desired = ceil(5 x 96 / 50) = ceil(9.6) = <b>10</b>. The same 210 s of lag follows.",
    },
    {
      vars: { stage: "4 After 210 s", load: "480", inst: "10", lost: "0" },
      hot: "inst",
      note: "<b>After 210 s</b>: 10 instances run at 48%. The price of headroom is 1 extra instance all day (5 instead of 4), paid so the spike hurts nobody.",
      tone: "good",
    },
  ],
};

/** Step 5: the same swings, without and with a 5 min scale-in window. 12 = ceil(700 / 60), 9 = ceil(500 / 60). */
export const FLAP_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Load swings between 700 and 500 CPU-% (illustrative)",
  pace: 3,
  vars: [
    { id: "time", label: "Time", text: true },
    { id: "load", label: "Total load" },
    { id: "rec", label: "Recommends" },
    { id: "pods", label: "Pods", text: true },
  ],
  frames: [
    {
      vars: { time: "0 min", load: "700", rec: "12", pods: "12" },
      hot: "pods",
      note: "<b>Replay without stabilisation</b>. Total load 700 CPU-%, target 60% per pod: ceil(700 / 60) = ceil(11.67) = <b>12 pods</b>.",
    },
    {
      vars: { time: "2 min", load: "500", rec: "9", pods: "9" },
      hot: "pods",
      note: "Load drops to 500: ceil(500 / 60) = ceil(8.33) = 9. The autoscaler removes 3 pods at once.",
      tone: "bad",
    },
    {
      vars: { time: "4 min", load: "700", rec: "12", pods: "9 (+3 booting)" },
      hot: "pods",
      note: "Load returns. 9 pods run at 78% while 3 new pods boot for 135 s (90 s boot + 45 s warm-up). Every return pays a boot.",
      tone: "bad",
    },
    {
      vars: { time: "6 min", load: "500", rec: "9", pods: "9" },
      hot: "pods",
      note: "<b>Flapping</b>: 12, 9, 12, 9. Three pods boot and die every cycle, and users feel the warm-up each time.",
      tone: "bad",
    },
    {
      vars: { time: "0 min", load: "700", rec: "12", pods: "12" },
      hot: "pods",
      note: "<b>Replay with a 5 min scale-in window</b> (a typical default). Same start: 700 CPU-%, 12 pods.",
    },
    {
      vars: { time: "2 min", load: "500", rec: "9", pods: "12" },
      hot: "pods",
      note: "The recommendation drops to 9, but scale-in uses the <b>highest recommendation of the last 5 min</b>, which is 12. Pods hold at 12.",
      tone: "good",
    },
    {
      vars: { time: "4 min", load: "700", rec: "12", pods: "12" },
      hot: "pods",
      note: "Load returns and 12 pods are already there. No boot, no lag.",
      tone: "good",
    },
    {
      vars: { time: "6 min", load: "500", rec: "9", pods: "12" },
      hot: "pods",
      note: "Load drops again. The last 5 min still contain a 12, so pods stay at 12. The swings never cause a change.",
      tone: "good",
    },
    {
      vars: { time: "12 min", load: "500", rec: "9", pods: "9" },
      hot: "pods",
      note: "Load stays at 500 for over 5 min, so the highest recent recommendation is now 9 and the pods drop to 9. <b>Scale out fast, scale in slowly.</b>",
      tone: "good",
    },
    {
      vars: { time: "Limits", load: "—", rec: "—", pods: "min 4, max 14" },
      hot: "pods",
      note: "<b>Limits</b>: a <b>min</b> keeps the service available when load is near zero. A <b>max</b> caps cost and protects the database (next step).",
    },
  ],
};

const exchanges = {
  fixed: {
    name: "Fixed peak",
    caller: "Shop web tier",
    service: "20 instances, all day",
    messages: [
      { direction: "send", label: "Normal hours: 4 busy, 16 idle · sale 2 h: all 20 busy" },
      { direction: "receive", label: "20 x 24 h = 480 instance-hours a day" },
    ],
    takeaway: "Safe, but you pay for 16 idle instances 22 hours a day.",
  },
  elastic: {
    name: "Elastic",
    caller: "Shop web tier",
    service: "4 to 20 instances, by load",
    messages: [
      { direction: "send", label: "Normal hours: 4 · sale 2 h: 20 · then back to 4" },
      { direction: "receive", label: "4 x 22 + 20 x 2 = 128 instance-hours, 73% less" },
    ],
    takeaway: "It grows and shrinks on its own. The cost is lag on the way up and more to get right.",
  },
  loop: {
    name: "The control loop",
    topology: {
      nodes: [
        [65, 40, "Metrics", "avg CPU"],
        [282, 40, "Autoscaler"],
        [282, 135, "Web tier", "10 pods"],
      ],
      edges: [
        [0, 1, "90% CPU"],
        [1, 2, "set to 15"],
      ],
      description:
        "Metrics report 90% average CPU. The autoscaler compares it with the 60% target and sets the web tier to 15 pods.",
    },
    takeaway: "Measure, compare with the target, set the count, repeat. Each lap takes time.",
  },
  backlog: {
    name: "Worker backlog",
    caller: "Autoscaler",
    service: "Order workers",
    messages: [
      { direction: "send", label: "Backlog per worker is 300, target is 100 · 4 workers" },
      { direction: "receive", label: "ceil(4 x 300 / 100) = 12 workers" },
    ],
    takeaway: "Workers do not serve users directly, so scale them on how much work is waiting.",
  },
  conn: {
    name: "Database connections",
    topology: {
      nodes: [
        [65, 40, "Web tier", "20 x pool 10"],
        [282, 40, "Database", "limit 150"],
        [65, 135, "Cap max 14", "14 x 10 = 140"],
      ],
      edges: [
        [0, 1, "200 wanted", true],
        [0, 2, "fix"],
      ],
      description:
        "20 web instances with a pool of 10 want 200 connections, but the database allows 150. Cap the web tier at 14 instances (140) or add a pooler.",
    },
    takeaway: "The tier you scale is rarely the limit. The database is.",
  },
  drain: {
    name: "Graceful scale-in",
    caller: "Autoscaler",
    service: "Instance being removed",
    messages: [
      { direction: "send", label: "Stop new work: leave the load balancer, stop taking jobs" },
      { direction: "receive", label: "Finish in-flight work, then exit · a worker acks or the job is redelivered" },
    ],
    takeaway: "Scaling in is not free. Drain first, or in-flight requests and jobs are dropped.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: web, workers, capped database",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [60, 60, "Shoppers"],
        [230, 60, "Web tier", "4 to 14 pods"],
        [520, 60, "Database", "limit 150"],
        [230, 170, "Order queue"],
        [520, 170, "Workers", "scale on backlog"],
      ],
      edges: [
        [0, 1, "request"],
        [1, 2, "140 max"],
        [1, 3, "enqueue"],
        [3, 4, "jobs"],
        [4, 2],
      ],
      description:
        "Shoppers hit the web tier, which scales on CPU between 4 and 14 pods so its connections stay at 140 or fewer. Orders go to a queue; workers scale on backlog per worker. Both tiers share the database, so the cap protects it.",
    },
    takeaway: "Scale each tier on its own signal, and cap it by what sits behind it.",
  },
  exchanges.loop,
  exchanges.conn,
];

export const autoScalingLesson: Lesson = {
  slug: "auto-scaling-elasticity",
  title: "Auto Scaling & Elasticity",
  subtitle: "Grow and shrink with load, and know what the loop cannot fix",
  level: "Intermediate",
  minutes: 12,
  nodes: [],
  links: [],
  metricsSpec: [
    { id: "cap", label: "Capacity", icon: "server" },
    { id: "lag", label: "Reaction", icon: "timer" },
    { id: "risk", label: "Main risk", icon: "alert" },
  ],
  learn: [
    "Elastic means capacity grows and shrinks on its own; scalable only means it can grow",
    "desired = ceil(current x metric / target), with the right metric for each tier",
    "Scale-up lag is real: pay for headroom, scale out fast and in slowly",
    "The database and downstream limits cap the tier; scale in by draining",
    "Choose reactive, scheduled or predictive scaling by how predictable the load is",
  ],
  steps: [
    base({
      short: "Start here",
      tag: "PROBLEM",
      title: "A normal day and a flash sale",
      overview: {
        title: "How many web instances should the shop run?",
        context:
          "The shop needs 4 web instances on a normal day and 20 during a 2 h flash sale. Ask how predictable the load is, how fast it can jump, and what extra instances cost. All numbers here are illustrative.",
        options: [
          {
            name: "Fixed peak",
            interaction: "Always run 20 instances.",
            useWhen: "Load is flat and capacity is cheap.",
            poorFit: "A big gap between normal and peak load.",
            example: "20 instances all day, 16 of them idle outside the sale.",
            benefit: "Simple, and the sale is always covered.",
            cost: "480 instance-hours a day for work that needs 128.",
            limitation: "A sale bigger than 20 still breaks it.",
          },
          {
            name: "Manual scaling",
            interaction: "A person adds and removes instances.",
            useWhen: "Rare, announced events with a team on call.",
            poorFit: "Spikes at night or with no warning.",
            example: "An engineer scales to 20 at 19:45 and back at 22:15.",
            benefit: "Cheap to build.",
            cost: "People are late, or forget to scale back.",
            limitation: "Cannot react to an unplanned spike.",
          },
          {
            name: "Reactive autoscaling",
            interaction: "A loop watches a metric and sets the count.",
            useWhen: "Load changes in ways you cannot predict.",
            poorFit: "Spikes faster than the instances can boot.",
            example: "CPU passes 60%, so the loop adds instances.",
            benefit: "Follows load with no one watching.",
            cost: "Lag, tuning, and a loop to monitor.",
            limitation: "Always behind a sudden spike by about 3.5 min.",
          },
          {
            name: "Scheduled + reactive",
            interaction: "Raise the minimum before a known event, let the loop handle the rest.",
            useWhen: "Some peaks are known and some are not.",
            poorFit: "Fully random load with no pattern.",
            example: "Min 12 at 19:50 for the 20:00 sale, reactive on top.",
            benefit: "No lag at the known peak.",
            cost: "A schedule to keep up to date.",
            limitation: "A wrong schedule wastes money or misses the peak.",
          },
        ],
        stages: [
          { label: "Elastic", summary: "Capacity follows load by itself." },
          { label: "Decide", summary: "Metric, target and the formula." },
          { label: "Lag", summary: "Scale-up takes time; stop flapping." },
          { label: "Limits", summary: "Database caps, safe scale-in, schedules." },
        ],
        comparisons: [
          {
            label: "How predictable is the load?",
            question: "Do you know when the peak comes?",
            cases: [
              {
                situation: "The flash sale starts at 20:00 every Friday.",
                choice: "Scheduled, plus reactive on top",
                path: ["Raise min at 19:50", "Sale starts warm", "Loop adds more"],
                benefit: "Capacity is ready before the first shopper.",
                cost: "Pays for the warm-up minutes, and the schedule needs care.",
              },
              {
                situation: "A post goes viral and traffic triples in 2 minutes.",
                choice: "Reactive with headroom",
                path: ["CPU rises", "Loop adds pods", "Headroom covers the lag"],
                benefit: "Works for events nobody planned.",
                cost: "Some instances sit idle, and the first minutes are tight.",
              },
            ],
            exercise: {
              prompt: "Traffic doubles in one minute and boots take 90 s. What protects users in that gap?",
              choices: [
                {
                  label: "Run below the target so spare capacity exists",
                  consequence: "Right. Headroom covers the lag. You pay for the idle capacity, and that is the price.",
                },
                {
                  label: "Wait for the autoscaler to react",
                  consequence: "Users feel it for the whole lag: metric delay, decision, boot and warm-up add up to minutes.",
                },
                {
                  label: "Set a very low max to be safe",
                  consequence: "A low max caps cost, but it makes the overload last longer. It does not cover the gap.",
                },
              ],
            },
          },
        ],
      },
      text: [
        "Capacity is a bill. Fixed for the peak, the shop pays for idle machines. Fixed for the average, it breaks in the sale.",
        "Compare four ways to choose the instance count, then decide what protects users while new instances boot.",
      ],
      metrics: { cap: ["4 to 20"], lag: ["—"], risk: ["Idle cost or overload"] },
      learned: 0,
    }),
    base({
      short: "Elastic",
      tag: "TECHNIQUE",
      title: "Scalable is not the same as elastic",
      exchanges: [exchanges.fixed, exchanges.elastic],
      text: [
        "<b>Scalable</b> means the system <b>can</b> grow. <b>Elastic</b> means it grows <b>and shrinks on its own</b> to follow load.",
        "Open <b>Comparison table</b> and reveal each row. Fixed peak: 20 x 24 = 480 instance-hours a day. Elastic: 4 x 22 + 20 x 2 = 128, which is 73% less (illustrative).",
      ],
      learned: 1,
      metrics: { cap: ["480 vs 128 h"], lag: ["—"], risk: ["Paying for idle"] },
      board: {
        mode: "columns",
        prompt: "Three ways to hold capacity for the sale",
        columns: [
          { id: "fixed", label: "Fixed peak" },
          { id: "manual", label: "Manual" },
          { id: "elastic", label: "Elastic" },
        ],
        cards: [
          { id: "f1", text: "20 always on", col: "fixed" },
          { id: "f2", text: "480 instance-hours a day", col: "fixed" },
          { id: "f3", text: "Pays for 16 idle instances", col: "fixed" },
          { id: "m1", text: "A person adds and removes", col: "manual" },
          { id: "m2", text: "Up to 128 if on time", col: "manual" },
          { id: "m3", text: "Late or forgotten changes", col: "manual" },
          { id: "e1", text: "4 normally, 20 in the sale", col: "elastic" },
          { id: "e2", text: "128 instance-hours, 73% less", col: "elastic" },
          { id: "e3", text: "Scale-up lag, flapping", col: "elastic" },
        ],
        compare: {
          rows: ["Capacity", "Cost a day", "Main risk"],
          reveal: true,
          guided: true,
          notes: [
            "Fixed holds the peak all day. Manual depends on people. Elastic follows the load.",
            "Same work, very different bills: 480 against about 128 instance-hours.",
            "Fixed risks waste. Manual risks mistakes. Elastic risks lag and mis-tuning.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Scalable: can grow. Elastic: grows and shrinks on its own.",
              "Elastic turns idle capacity into saved money, but adds a control loop to get right.",
              "Fixed peak is still fine when load is flat or capacity is cheap.",
            ],
          },
        },
      },
    }),
    base({
      short: "The formula",
      tag: "TECHNIQUE",
      title: "How many instances, and measured by what?",
      exchanges: [exchanges.loop, exchanges.backlog],
      explain: [
        {
          label: "Web CPU",
          question: "10 pods run at 90% CPU and the target is 60%. How many pods?",
          example: "desired = ceil(current x metric / target).",
          reasoning:
            "ceil(10 x 90 / 60) = ceil(15.0) = 15 pods. Now 10 pods at 63%: 63 / 60 = 1.05, inside the 0.1 tolerance (a typical default), so nothing changes. The tolerance stops tiny moves.",
        },
        {
          label: "Requests per instance",
          question: "10 instances each get 120 req/s and the target is 100. How many?",
          example: "Each instance is built to handle about 100 req/s (illustrative).",
          reasoning:
            "ceil(10 x 120 / 100) = 12 instances. Requests per instance matches web load directly, and it also works when CPU is cheap but waiting is not.",
        },
        {
          label: "Worker backlog",
          question: "4 workers each have 300 jobs waiting and the target is 100. What metric and what count?",
          example: "Workers pull jobs from a queue. They do not serve users directly.",
          reasoning:
            "Scale on backlog per worker: ceil(4 x 300 / 100) = 12 workers. CPU would miss a queue that grows while workers wait on slow calls.",
        },
        {
          label: "Poor metrics",
          question: "Why not scale on memory or latency?",
          example: "A Java service holds memory it never gives back. Latency rises only when the tier is already full.",
          reasoning:
            "Memory is often not released, so it never says scale in. Latency rises only after saturation, so you scale too late. Pick a metric that moves with load before the damage.",
        },
      ],
      text: [
        "The loop is simple: <b>measure, compare with the target, set the count</b>. desired = ceil(current x metric / target).",
        "Open <b>Message diagram</b> to see the loop and the worker case, then <b>Worked example</b> to work four cases. Pick the metric that rises with load and falls when load falls.",
      ],
      learned: 2,
      metrics: { cap: ["10 to 15 pods"], lag: ["Tolerance 0.1"], risk: ["Wrong metric"] },
    }),
    base({
      short: "Scale-up lag",
      tag: "TECHNIQUE",
      title: "New instances take 210 seconds",
      simChapters: [
        {
          label: "No headroom",
          instruction:
            "Step through 7 frames and watch the Unserved value: it appears when load doubles and lasts 210 s. Press the arrow.",
          sim: NO_HEADROOM_SIM,
        },
        {
          label: "With headroom",
          instruction: "Step through 4 frames. Watch Unserved stay at 0 while Serving grows from 5 to 10. Press the arrow.",
          sim: HEADROOM_SIM,
        },
      ],
      text: [
        "Lag is <b>60 s metric delay + 15 s decision + 90 s boot + 45 s warm-up = 210 s</b> (illustrative). Load jumps from 240 to 480 req/s; each instance serves 100.",
        "At a 60% target, 4 instances leave 80 req/s (16.7%) unserved for 210 s. At a 50% target, 5 instances serve all 480 at 96% load. <b>Headroom is paid for</b>, and it is cheaper than a lost sale.",
      ],
      learned: 3,
      metrics: { cap: ["4 vs 5 instances"], lag: ["210 s"], risk: ["80 req/s unserved"] },
    }),
    base({
      short: "Flapping",
      tag: "TECHNIQUE",
      title: "Scale out fast, scale in slowly",
      sim: FLAP_SIM,
      text: [
        "Press the arrow through 10 frames. Load swings between 700 and 500 CPU-%. Without stabilisation, pods go 12, 9, 12, 9 and every return pays a boot.",
        "A <b>5 min scale-in window</b> (a typical default) uses the highest recent recommendation, so pods hold at 12. A <b>cooldown</b> is a similar pause after each change; the 0.1 <b>tolerance</b> from step 3 ignores tiny moves. Scale out fast, scale in slowly. A <b>min</b> keeps the service available; a <b>max</b> caps cost.",
      ],
      learned: 4,
      metrics: { cap: ["12 pods"], lag: ["Window 5 min"], risk: ["Flapping"] },
    }),
    base({
      short: "Limits",
      tag: "TECHNIQUE",
      title: "What does not scale with the web tier?",
      exchanges: [exchanges.conn, exchanges.drain],
      explain: [
        {
          label: "Connections",
          question: "Web max is 20 and each instance holds a pool of 10. The database allows 150 connections. Is that fine?",
          example: "20 x 10 = 200 connections wanted.",
          reasoning:
            "No: 200 is over 150. Max 15 gives exactly 150, with none left for admin or workers. Max 14 gives 140 and leaves room. Or add a connection pooler.",
        },
        {
          label: "Downstream and state",
          question: "What else fails when the web tier is 5 times bigger?",
          example: "Payments allows 100 calls a second. The session store is one node.",
          reasoning:
            "Rate-limited partners and stateful tiers do not grow with the web tier. Check each dependency's limit before raising max, or the extra instances only move the overload.",
        },
        {
          label: "Scale-in",
          question: "The autoscaler removes an instance mid-request. What happens?",
          example: "It holds 5 requests, and a worker holds a job.",
          reasoning:
            "Drain it: stop new work, finish in-flight work, then exit. A worker acks the job when done, or leaves it to be redelivered. Without draining, users see errors.",
        },
        {
          label: "Pods and nodes",
          question: "The pod autoscaler asks for 20 pods but only 14 fit. Why?",
          example: "The cluster has no spare machines.",
          reasoning:
            "A pod autoscaler adds pods; a node autoscaler adds machines. Pods stay pending until a node arrives, which adds minutes of lag. Scale to zero saves money, but the first request pays a cold start.",
        },
      ],
      text: [
        "More instances only help if what they call can take it. Open <b>Message diagram</b> for the connection limit and the drain, then <b>Worked example</b> for four cases.",
        "20 x 10 = 200 wanted against a database limit of 150. Cap the web tier at 14 (140) so connections stay under the limit. If the sale truly needs 20 instances, shrink each pool to 7 (20 x 7 = 140) or put a pooler in front of the database.",
      ],
      learned: 4,
      metrics: { cap: ["Max 14"], lag: ["—"], risk: ["200 vs 150 limit"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Reactive, scheduled or predictive?",
      compare: {
        subject: "The shop",
        question: "Do you know when the load comes, and how fast does it jump?",
        cases: [
          {
            title: "Flash sale at 20:00",
            signal: "Known start time",
            bestFit: "Scheduled, plus reactive",
            situation: "A sale starts at 20:00 every Friday and traffic jumps within a minute.",
            rationale: "Raise the minimum at 19:50 so capacity is warm. Accept paying for 10 extra minutes of warm instances.",
            reconsider: "If start times change often, rely on reactive with headroom.",
          },
          {
            title: "Unpredictable viral spike",
            signal: "No warning, fast jump",
            bestFit: "Reactive with headroom",
            situation: "A post goes viral and traffic triples in two minutes.",
            rationale:
              "No schedule can know this. Run below the target and keep a few warm spares. Accept idle capacity and a rough first minute.",
            reconsider: "If it keeps happening at a pattern, add a prediction or a schedule.",
          },
          {
            title: "Daily commute pattern",
            signal: "Same curve every day",
            bestFit: "Predictive or scheduled",
            situation: "Traffic rises at 08:00 and falls at 18:00 every weekday.",
            rationale:
              "A forecast or schedule scales ahead of the curve. Accept that it needs history and a review when behaviour changes.",
            reconsider: "If the pattern breaks, such as a holiday, reactive covers the miss.",
          },
          {
            title: "Order worker backlog",
            signal: "Queue grows",
            bestFit: "Reactive on backlog",
            situation: "Orders arrive in bursts and workers drain them from a queue.",
            rationale: "Backlog per worker is the true load signal. Accept that jobs wait a little while workers start.",
            reconsider: "If a deadline is strict, keep a minimum of warm workers.",
            exchange: exchanges.backlog,
          },
        ],
      },
      text: [
        "The answer depends on how predictable the load is. Select each situation and say the cost you accept.",
        "Many real systems mix them: a schedule for the known peak, reactive for the surprises.",
      ],
      learned: 5,
      metrics: { cap: ["Fit the signal"], lag: ["Tolerate it"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the traces show?",
          example:
            "At a 60% target, doubling load left 80 req/s (16.7%) unserved for 210 s. At 50% with 5 instances, nothing was lost (illustrative).",
          reasoning:
            "Scale-up lag is real. Headroom is how you pay to cover it. Flapping went away once scale-in used a 5 min window.",
        },
        {
          label: "Decision",
          question: "How would the shop scale?",
          example: "Web on CPU, workers on backlog, a schedule for the 20:00 sale.",
          reasoning:
            "Web: target 50% CPU, min 4, max 14 so connections stay at 140. Workers: backlog per worker 100. Raise the minimum before the known sale. Drain on scale-in.",
        },
        {
          label: "Change the choice",
          question: "What if the database allows 300 connections?",
          example: "Or the load is flat all week.",
          reasoning:
            "Then max could go to 29 (290). If load is flat, skip autoscaling and run a fixed fleet: less to tune. Change the choice when a limit or the pattern changes.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Elastic means capacity grows and shrinks on its own. The loop sets desired = ceil(current x metric / target) on a metric that tracks load: CPU for web, backlog for workers.”",
          reasoning:
            "Add the limits: “New instances take minutes, so I keep headroom and a schedule for known peaks, scale out fast and in slowly, and cap max by the database connection limit. Scale-in drains first.” Next: Backpressure, Load Shedding & Graceful Degradation.",
        },
      ],
      text: [
        "“Elastic means capacity grows and shrinks on its own. The autoscaler sets desired = ceil(current x metric / target) on a metric that tracks load: CPU for web, backlog for workers.”",
        "“New instances take minutes, so I keep headroom, schedule known peaks, scale out fast and in slowly, and cap max by the database connection limit. Scale-in drains first.”",
      ],
      learned: 5,
      metrics: { cap: ["Right metric per tier"], lag: ["Headroom"], risk: ["Database cap"] },
    }),
  ],
};
