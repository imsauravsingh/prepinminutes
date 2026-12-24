import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { TraceSim } from "@/components/sim/types";

/*
 * Auto Scaling & Elasticity.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars       · Elastic vs Fixed, Formula & Lag, Limits & Safety
 *   2 Scaling Formula · Fixed vs Elastic, Desired Formula, Pick Right Metric, Scheduled vs Reactive
 *   3 Lag & Flapping  · 210 s Scale-Up Lag, Headroom (50%), Flapping Thrash, Scale In Slowly
 *   4 Limits & Drain  · DB Pool Ceiling, Pooler Fix, Graceful Drain, Pod vs Node Scale
 *   5 Choose          · Flash sale (20:00), Order worker backlog, Random traffic spike, DB-bound API
 *   6 Interview       · Interactive whiteboard Q&As covering Formula & Metric, Why Headroom, Stop Flapping, DB Cap & Drain
 *
 * Preserved exports for engines/src/exchange.tsx and checks:
 *   COST, FORMULA, LAG, FLAP, CONN, NO_HEADROOM_SIM, HEADROOM_SIM, FLAP_SIM, AUTO_SCALING_DEMO, autoScalingLesson.
 * All numbers are illustrative. The formula, 0.1 tolerance, and 5 min scale-in window are typical Kubernetes HPA defaults.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

/** Shop web tier: 4 instances normally, 20 during a 2 h flash sale. */
export const COST = { normal: 4, peak: 20, peakHours: 2, hours: 24 };
/** Worked formula cases: desired = ceil(current x metric / target), inside a 0.1 tolerance nothing changes. */
export const FORMULA = {
  tolerance: 0.1,
  cpu: { current: 10, metric: 90, target: 60 },
  near: { current: 10, metric: 63, target: 60 },
  rps: { current: 10, metric: 120, target: 100 },
  backlog: { current: 4, metric: 300, target: 100 },
};
/** Instance max 100 req/s, load 240 -> 480 req/s, lag = 60 + 15 + 90 + 45 = 210 s. */
export const LAG = { cap: 100, before: 240, after: 480, metric: 60, decision: 15, boot: 90, warm: 45 };
/** Total load in CPU-% summed over pods, alternating; target 60% per pod; 5 min scale-in window. */
export const FLAP = { loads: [700, 500], target: 60, windowMin: 5, stepMin: 2 };
/** Database connection limits and caps. */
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

/** Same swings, without and with a 5 min scale-in window. 12 = ceil(700 / 60), 9 = ceil(500 / 60). */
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

/* ---------- Preserved engine-demo lesson for engines/src/exchange.tsx ---------- */

const demoExchanges = {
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

const demoRecapDiagrams: ExchangeDiagram[] = [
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
  demoExchanges.loop,
  demoExchanges.conn,
];

/** Preserved demo lesson for engines/src/exchange.tsx (keeps layout topology diagrams intact). */
export const AUTO_SCALING_DEMO: Lesson = {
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
      short: "The formula",
      tag: "TECHNIQUE",
      title: "How many instances, and measured by what?",
      exchanges: [demoExchanges.loop, demoExchanges.backlog],
      text: [
        "The loop is simple: <b>measure, compare with the target, set the count</b>. desired = ceil(current x metric / target).",
        "Metrics report 90% CPU against a 60% target, so the autoscaler scales 10 pods to 15.",
      ],
      learned: 2,
      metrics: { cap: ["10 to 15 pods"], lag: ["Tolerance 0.1"], risk: ["Wrong metric"] },
    }),
    base({
      short: "Limits",
      tag: "TECHNIQUE",
      title: "What does not scale with the web tier?",
      exchanges: [demoExchanges.conn, demoExchanges.drain],
      text: [
        "20 web instances with a pool of 10 want 200 connections, against a database limit of 150.",
        "Cap the web tier at max 14 (140 connections) or put a connection pooler in front of the database.",
      ],
      learned: 4,
      metrics: { cap: ["Max 14"], lag: ["—"], risk: ["200 vs 150 limit"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "Final design: web, workers, capped database",
      exchanges: demoRecapDiagrams,
      text: [
        "Scale each tier on its own signal, and cap max instances by the database connection limit.",
      ],
      learned: 5,
      metrics: { cap: ["Right metric per tier"], lag: ["Headroom"], risk: ["Database cap"] },
    }),
  ],
};

/* ---------- Gold-standard 6-step lesson ---------- */

export const autoScalingLesson: Lesson = {
  slug: "auto-scaling-elasticity",
  title: "Auto Scaling & Elasticity",
  subtitle: "Grow and shrink capacity automatically with load — while handling 210 s lag, flapping, and database limits.",
  level: "Intermediate",
  minutes: 12,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain elasticity vs scalability: elastic systems grow and shrink automatically (128 vs 480 instance-hours, 73% less)",
    "Compute desired = ceil(current × metric / target) with a 0.1 tolerance and pick the right metric per tier",
    "Absorb 210 s scale-up lag with 50% headroom and stop flapping with a 5 min scale-in window",
    "Cap max pods by database connections (max 14, pool 7, or a connection pooler) and drain gracefully on scale-in",
    "Choose scheduled + reactive, worker backlog, headroom, or Database (DB)-capped scaling by how predictable the load is",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "Why fixed fleets waste money or crash — and the 3 pillars of auto scaling",
      scene: {
        kind: "scale-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Auto scaling pillars",
        moments: [
          {
            label: "1 · Elastic vs Fixed",
            html: true,
            text:
              rpPill("Grow and shrink automatically", "ok") +
              rpFlow("Fixed 20 all day (480 h)", "Elastic 4→20→4 (128 h · 73% less)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A grocery store opening 16 extra checkout lanes for the evening rush and closing them at night</b> — you would never pay 20 cashiers to stand around at 3 AM!",
              ) +
              rpCard(
                "what",
                "Elasticity vs scalability",
                "<b>Scalable</b> only means a system <i>can</i> grow when you add machines. <b>Elasticity</b> (automatic two-way scaling) means capacity grows <b>and shrinks on its own</b> to follow traffic. Running 4 <b>pods</b> (containers running copies of your app) normally and 20 during a 2-hour flash sale uses <code>128 instance-hours</code> instead of <code>480 instance-hours</code> — <b>73% less</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Turns 16 idle servers sitting around for 22 hours a day directly into saved cloud bill.",
              ),
          },
          {
            label: "2 · Formula & Lag",
            html: true,
            text:
              rpPill("The loop is never instant", "warn") +
              rpFlow("ceil(current × metric / target)", "210 s lag → Keep 50% headroom", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Turning up a room heater when you already feel freezing</b> — the thermostat notices late, the furnace takes 3.5 minutes to warm up, and you shiver the whole time unless you keep a little warmth in reserve!",
              ) +
              rpCard(
                "what",
                "Formula, lag, and stability",
                "An autoscaler runs a simple loop: <code>desired = ceil(current × metric / target)</code> — where <code>ceil(...)</code> means <b>round up</b> to a whole pod — skipping changes inside a <b>0.1 tolerance</b> (skip changes under ±10%). Because new pods take <b>210 s</b> to report, decide, boot, and warm up, you keep <b>headroom</b> (deliberate spare capacity) and use <b>hysteresis</b> (a memory window so small dips do not bounce pod counts up and down).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Without headroom, a sudden 2× spike drops <code>16,800</code> requests before the new pods even finish booting!",
              ),
          },
          {
            label: "3 · Limits & Safety",
            html: true,
            text:
              rpPill("Protect what sits behind it", "bad") +
              rpFlow("20 pods × 10 = 200 > 150 Database cap", "Cap max 14 or add pooler + drain", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Widening a highway from 4 lanes to 20 lanes right before a tiny tollbooth</b> — adding more lanes just jams the tollbooth faster unless you cap traffic or add an express lane!",
              ) +
              rpCard(
                "what",
                "Downstream caps & safe scale-in",
                "Adding web pods only works if your Database (DB) can take the extra connections. If 20 pods × <b>pool 10</b> (10 open Database connections per pod) ask for <code>200</code> connections against a <code>150</code> limit, you must cap at minimum 4, maximum 14 (<code>min 4, max 14</code>) or add a <b>connection pooler</b> (a lightweight multiplexer sharing a small pool of real Database connections). When shrinking, always use <b>graceful drain</b> (stop new traffic, finish in-flight calls, then exit).",
              ) +
              rpCard(
                "good",
                "Big win",
                "Prevents your autoscaler from accidentally <b>DDoS-ing</b> (Distributed Denial of Service — flooding) your own Database or dropping live customer checkouts during scale-in.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how elasticity saves money, why the scaling loop needs headroom, and why downstream limits set the real ceiling."],
      learned: 1,
    }),

    base({
      short: "Scaling Formula",
      tag: "TECHNIQUE",
      title: "Scaling Formula: compute desired pods, pick the right metric, and schedule known peaks",
      scene: {
        kind: "scale-formula",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scaling formula & metrics",
        moments: [
          {
            label: "1 · Fixed vs Elastic",
            html: true,
            text:
              rpPill("480 vs 128 instance-hours", "ok") +
              rpFlow("Fixed: 20 × 24 h = 480", "Elastic: 4×22 + 20×2 = 128 (73% less)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Renting extra delivery vans only for the 2-hour dinner rush</b> instead of leasing 20 vans all day while 16 sit parked in the lot!",
              ) +
              rpCard(
                "what",
                "The bill math",
                "A shop needs <b>4 instances</b> for 22 normal hours and <b>20 instances</b> during a 2-hour flash sale. A fixed peak fleet burns <code>20 × 24 = 480 instance-hours</code> a day. An elastic fleet burns <code>4 × 22 + 20 × 2 = 128 instance-hours</code> — <b>73% less</b> for the exact same shoppers.",
              ) +
              rpCard(
                "why",
                "When fixed is still fine",
                "If traffic is flat all week or servers are dirt cheap, a fixed fleet is simpler — zero autoscaler lag or tuning to maintain.",
              ),
          },
          {
            label: "2 · Desired Formula",
            html: true,
            text:
              rpPill("ceil(current × metric / target)", "info") +
              rpFlow("10 pods @ 90% / 60% target", "ceil(15.0) = 15 pods · 0.1 tolerance", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Splitting pizzas across 10 boxes</b> — if 10 boxes are 90% full and you want each box around 60% busy, you round up to 15 boxes, but if they are at 63% you do not bother adding more!",
              ) +
              rpCard(
                "what",
                "Worked examples & tolerance",
                "The standard loop (used by <b>Kubernetes Horizontal Pod Autoscaler — HPA</b>) computes <code>desired = ceil(current × metric / target)</code> — where <code>ceil</code> means <b>round up</b> to a whole pod:<ul><li><b>Web Central Processing Unit (CPU, processor usage):</b> 10 pods at 90% CPU, target 60% → <code>ceil(10 × 90 / 60) = 15</code> pods.</li><li><b>Inside tolerance:</b> 10 pods at 63% CPU → ratio <code>63 / 60 = 1.05</code>, inside the <b>0.1 tolerance</b> (skip changes under ±10%), so nothing changes!</li><li><b>Requests Per Second (RPS):</b> 10 pods at 120 requests per second, target 100 → <code>ceil(10 × 120 / 100) = 12</code> pods.</li></ul>",
              ) +
              rpCard(
                "good",
                "Why the 0.1 tolerance matters",
                "Stops the autoscaler from churning pods over tiny 3%–5% metric wiggles.",
              ),
          },
          {
            label: "3 · Pick Right Metric",
            html: true,
            text:
              rpPill("Match signal to tier", "ok") +
              rpFlow("Web → CPU / RPS · Workers → Backlog", "ceil(4 × 300 / 100) = 12 workers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Judging a bakery by the line out the door, not how warm the oven is</b> — for background order workers, the queue length tells the truth even when Central Processing Unit (CPU, processor usage) looks sleepy!",
              ) +
              rpCard(
                "what",
                "Good metrics vs trap metrics",
                "Pick a signal that rises <i>before</i> users hurt and falls when load drops:<ul><li><b>Web tier:</b> Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS) per pod (<code>12</code> pods at 120/100 req/s).</li><li><b>Order workers:</b> <b>backlog per worker</b> (often wired via <b>Kubernetes Event-driven Autoscaling — KEDA</b>) — 4 workers with 300 queued jobs each, target 100 → <code>ceil(4 × 300 / 100) = 12</code> workers.</li></ul>",
              ) +
              rpCard(
                "bad",
                "Avoid Random Access Memory (RAM) & latency",
                "<b>Random Access Memory (RAM / memory)</b> — especially in Java/Go — is often held and never returned, so the tier never scales back in. <b>Latency</b> only spikes <i>after</i> pods are already saturated — by then it is too late!",
              ),
          },
          {
            label: "4 · Scheduled vs Reactive",
            html: true,
            text:
              rpPill("Pre-warm known peaks", "warn") +
              rpFlow("19:50 raise min 12", "20:00 sale starts warm + reactive loop", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Staffing up 10 minutes before Black Friday doors open</b> — you already know the crowd is coming at 20:00, so why wait until the lobby is overflowing?",
              ) +
              rpCard(
                "what",
                "Three modes working together",
                "<b>Scheduled scaling</b> raises the minimum (e.g., <code>min 12</code> at 19:50 for a 20:00 flash sale) so pods are warm before the first shopper arrives. <b>Predictive scaling</b> forecasts repeating daily curves (08:00–18:00). <b>Reactive autoscaling</b> runs on top of both to catch surprises.",
              ) +
              rpCard(
                "why",
                "The accepted cost",
                "You pay for 10 extra minutes of warm pods before the sale — pennies compared to losing the first 3.5 minutes of peak orders.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Auto Scaling Control Loop Flow",
        subtitle: "How the autoscaler measures load, computes desired pods, filters tiny noise, and pairs with scheduled peaks.",
        chain: ["Measure load", "Compute desired pods", "Check 0.1 tolerance", "Schedule known peaks"],
        items: [
          { badge: "Measure", label: "Read the right metric per tier", detail: "Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS) for web pods; queue backlog per worker for async order workers.", tone: "info" },
          { badge: "Compute", label: "desired = ceil(current × metric / target)", detail: "10 pods at 90% / 60% → 15 pods; 4 workers at 300 / 100 backlog → 12 workers.", tone: "ok" },
          { badge: "Filter", label: "Ignore moves inside 0.1 tolerance", detail: "63% / 60% = 1.05 is within ±10%, so the loop stays calm instead of churning.", tone: "warn" },
          { badge: "Pre-warm", label: "Schedule known peaks ahead of time", detail: "Raise minimum (min) at 19:50 for a 20:00 sale, then let reactive scaling handle any extra surge.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to compare fixed vs elastic bills, work the scaling formula, pick the right metric per tier, and pair scheduled with reactive scaling."],
      learned: 2,
    }),

    base({
      short: "Lag & Flapping",
      tag: "TECHNIQUE",
      title: "Lag & Flapping: why new pods take 210 s, why headroom saves sales, and how to scale in slowly",
      scene: {
        kind: "scale-lag",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scale-up lag & flapping",
        moments: [
          {
            label: "1 · 210 s Scale-Up Lag",
            html: true,
            text:
              rpPill("16,800 requests lost", "bad") +
              rpFlow("60 + 15 + 90 + 45 = 210 s lag", "80 req/s (16.7%) unserved × 210 s", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling in backup chefs only after the dining room is full</b> — reading the ticket, calling them, driving in, and heating the grill takes 3.5 minutes while hungry diners walk out!",
              ) +
              rpCard(
                "what",
                "Where the 210 seconds go",
                "Each pod serves 100 Requests Per Second (req/s). At 60% target, 4 pods hold 400 req/s (serving 240 steady). When traffic doubles to <b>480 req/s</b>, <b>80 req/s (16.7%)</b> are unserved for <code>60 s metric delay + 15 s decision + 90 s boot + 45 s warm-up = 210 s</code> — losing <b>16,800 requests</b>!",
              ) +
              rpCard(
                "bad",
                "The 100% Central Processing Unit (CPU) cap trap",
                "Central Processing Unit (CPU, processor usage) reads 100% (never 120%), so round 1 computes <code>ceil(4 × 100 / 60) = 7</code> pods (rounding up) — undershooting the 8 needed! Round 2 sees 68.6% and finally bumps <code>7 → 8</code>.",
              ),
          },
          {
            label: "2 · Headroom (50%)",
            html: true,
            text:
              rpPill("0 requests lost", "ok") +
              rpFlow("5 pods @ 50% target (500 cap)", "480 req/s → 96% load · 0 lost!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Keeping one extra spare lane open on a bridge</b> — when rush hour hits suddenly, traffic slows down a bit, but nobody gets turned away while new lanes open!",
              ) +
              rpCard(
                "what",
                "Paying for headroom",
                "Lower the Central Processing Unit (CPU, processor usage) target from 60% to <b>50%</b> so you run <b>5 pods</b> (500 Requests Per Second capacity) at 48% steady. When load doubles to 480 req/s, all 480 fit at <b>96%</b> load with <b>0 lost</b>! The loop computes <code>ceil(5 × 96 / 50) = 10</code> pods, and after 210 s all 10 cruise at 48%.",
              ) +
              rpCard(
                "good",
                "Why it is worth it",
                "The entire price of headroom is <b>1 extra pod all day</b> (5 instead of 4) — far cheaper than dropping 16,800 flash-sale requests.",
              ),
          },
          {
            label: "3 · Flapping Thrash",
            html: true,
            text:
              rpPill("12 ↔ 9 pods thrashing", "bad") +
              rpFlow("Load swings 700 / 500 CPU-%", "12 → 9 → 12 → 9 · 135 s boot each time", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sending waiters home the instant one table clears, then frantically calling them back 2 minutes later</b> — you spend all night paying taxi fares while tables wait!",
              ) +
              rpCard(
                "what",
                "How flapping hurts users",
                "Suppose total load bounces between <b>700</b> and <b>500</b> Central Processing Unit percentage (CPU-% — the <b>total summed processor usage across all pods</b>, e.g., 7 full pods' worth of work vs 5) every 2 minutes at a 60% target. Without stabilization, the loop recommends <code>ceil(700 / 60) = 12</code> pods, then <code>ceil(500 / 60) = 9</code> pods, bouncing <b>12 ↔ 9</b>. Every jump back up forces 9 pods to run hot at 78% for <b>135 s</b> (90 s boot + 45 s warm-up).",
              ) +
              rpCard(
                "bad",
                "Hidden cost",
                "Flapping wastes cloud startup minutes, fills logs with churn, and hits users with cold caches on every bounce.",
              ),
          },
          {
            label: "4 · Scale In Slowly",
            html: true,
            text:
              rpPill("5 min stabilization window", "ok") +
              rpFlow("Scale out fast · Scale in slowly", "Hold 12 pods across swings · min 4, max 14", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Waiting 5 calm minutes after the rain stops before folding your umbrella</b> — you pop it open the second drops fall, and put it away only when the sky is truly clear!",
              ) +
              rpCard(
                "what",
                "Hysteresis, cooldown & bounds",
                "Apply <b>hysteresis</b> (resisting rapid back-and-forth changes): add pods immediately, but use a <b>5 min scale-in window</b> that picks the <i>highest</i> recommendation from the last 5 minutes. Across 700/500 swings, pods stay steady at <b>12</b> and drop to <b>9</b> only after load stays at 500 for over 5 min. Pair with a <b>cooldown</b> (pause timer after a scale event), the <b>0.1 tolerance</b>, and hard minimum/maximum bounds <code>min 4, max 14</code>.",
              ) +
              rpCard(
                "good",
                "Why minimum (min) & maximum (max) bounds matter",
                "<b>min 4 (minimum 4)</b> keeps the app alive during quiet hours (and covers <b>Availability Zone (AZ) failover</b> — another datacenter zone taking over); <b>max 14 (maximum 14)</b> caps your cloud bill and protects the Database.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Handling Scale-Up Lag & Stopping Flapping",
        subtitle: "How headroom absorbs the 210 s boot gap while asymmetric scale-in stops 12 ↔ 9 pod thrashing.",
        chain: ["Keep 50% headroom", "Absorb 210 s lag", "Scale out fast", "5 min window scale-in"],
        items: [
          { badge: "Headroom", label: "Target 50% (5 pods = 500 req/s)", detail: "1 extra pod all day keeps spare capacity ready for sudden traffic jumps.", tone: "ok" },
          { badge: "Absorb", label: "Survive 210 s boot & warm-up lag", detail: "Doubling 240→480 req/s runs at 96% with 0 lost instead of losing 16,800 requests.", tone: "warn" },
          { badge: "Scale out", label: "Add pods immediately on spikes", detail: "Scale out fast from 5→10 pods without waiting on long timers.", tone: "ok" },
          { badge: "Scale in", label: "Hold max recommendation for 5 min", detail: "Eliminates 12 ↔ 9 flapping on 700/500 swings; only shrink after 5 calm minutes.", tone: "info" },
        ],
      },
      text: ["Step through 1→4 to see why 210 s scale-up lag drops 16,800 requests, how 50% headroom cuts losses to 0, and how a 5 min scale-in window stops flapping."],
      learned: 3,
    }),

    base({
      short: "Limits & Drain",
      tag: "TECHNIQUE",
      title: "Limits & Drain: database connection caps, poolers, graceful drain, and pod vs node scaling",
      scene: {
        kind: "scale-limits",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Limits, poolers & drain",
        moments: [
          {
            label: "1 · DB Pool Ceiling",
            html: true,
            text:
              rpPill("200 wanted > 150 Database limit", "bad") +
              rpFlow("20 pods × pool 10 = 200", "Database allows 150 → Connection errors!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Opening 20 cash registers that all share 1 tiny card-reader cable</b> — the extra registers do not make checkout faster, they just jam the single cable!",
              ) +
              rpCard(
                "what",
                "What does not scale with web pods",
                "If your web tier scales to 20 pods and each pod holds a Database (DB) connection pool of 10, they demand <code>20 × 10 = 200</code> connections — crushing a Database capped at <b>150</b>. Even <code>15 × 10 = 150</code> leaves zero slots for workers or admin tools. Downstream rate-limited Application Programming Interfaces (APIs, e.g., Payments at 100 Requests Per Second) and single-node session stores fail the same way.",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Raising web maximum (<code>max</code>) from 14 to 40 without checking Database connections — the extra pods just move the crash straight to Postgres!",
              ),
          },
          {
            label: "2 · Pooler Fix",
            html: true,
            text:
              rpPill("Three clean fixes", "ok") +
              rpFlow("max 14 (140) · pool 7 (140)", "Or Pooler · DB 300 ÷ pool 10 → max 29", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A smart receptionist forwarding 200 office phones over 25 shared trunk lines</b> — most phones are idle between sentences, so everyone talks without buying 200 lines!",
              ) +
              rpCard(
                "what",
                "Cap, shrink pool, or add a pooler",
                "Three proven ways to stay safely under the 150 Database (DB) ceiling:<ul><li><b>Cap maximum at 14 (max 14):</b> <code>14 × 10 = 140</code> connections (leaves 10 for admin/workers).</li><li><b>Shrink per-pod pool to 7:</b> <code>20 × 7 = 140</code> connections so all 20 flash-sale pods fit.</li><li><b>Add a connection pooler</b> (like PgBouncer): shares a small pool of real Database connections across hundreds of app pods. And if the Database limit grows to <b>300</b>, maximum rises to <b>29</b> (<code>290</code> connections).</li></ul>",
              ) +
              rpCard(
                "good",
                "Interview bonus",
                "Naming exact math (<code>max 14</code>, <code>pool 7</code>, or <code>300 → 29</code>) proves you think end-to-end across tiers.",
              ),
          },
          {
            label: "3 · Graceful Drain",
            html: true,
            text:
              rpPill("Never kill mid-request", "warn") +
              rpFlow("Leave Load Balancer → Finish in-flight", "Acknowledge job / Exit · 0 dropped", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Putting a “Lane Closed” sign behind the last shopper in line</b> — you finish ringing up the people already in line before turning off the register!",
              ) +
              rpCard(
                "what",
                "How graceful drain works",
                "<b>Graceful drain</b> makes scale-in invisible to users: (1) remove the pod from the Load Balancer so it stops getting new HTTP (web) calls — or tell a worker to stop pulling new queue jobs, (2) let all in-flight requests finish and let workers <b>acknowledge (ack — confirm done)</b> finished jobs or allow redelivery, (3) exit cleanly only when empty.",
              ) +
              rpCard(
                "bad",
                "Without draining",
                "Killing a pod immediately snaps live web connections (<b>HTTP 502 Bad Gateway errors</b> — dropped backend responses) and abandons half-finished checkout jobs.",
              ),
          },
          {
            label: "4 · Pod vs Node Scale",
            html: true,
            text:
              rpPill("2 layers + cold starts", "info") +
              rpFlow("Horizontal Pod Autoscaler asks 20 pods · 14 fit", "6 Pending → Node autoscaler adds Virtual Machine", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Hiring 6 more chefs when the kitchen only has 14 stove burners</b> — the extra chefs stand in the hallway until you rent a second kitchen!",
              ) +
              rpCard(
                "what",
                "Pod scaling vs node scaling & scale-to-zero",
                "A <b>pod autoscaler</b> (Horizontal Pod Autoscaler — HPA) adds app containers; a <b>node autoscaler</b> provisions new cloud Virtual Machines (VMs) when existing machines are full. If 20 pods are requested but only 14 fit, 6 sit <i>Pending</i> (waiting for server room) while a new Virtual Machine (VM) boots — adding minutes of extra lag. <b>Scale-to-zero</b> saves money on idle batch/dev apps, but the first user pays a <b>cold start</b> (waiting for a fresh container to boot and warm up from scratch).",
              ) +
              rpCard(
                "why",
                "Production tip",
                "Keep a small minimum (<code>min</code>, like 4 pods) or warm placeholder nodes on customer-facing Application Programming Interfaces (APIs) so real shoppers never hit a cold start.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Safe Scaling Limits & Graceful Scale-In Flow",
        subtitle: "How to keep downstream databases safe, drain pods cleanly, and coordinate pod and node autoscalers.",
        chain: ["Check DB conn cap", "Add pooler / max cap", "Drain in-flight calls", "Scale nodes if full"],
        items: [
          { badge: "Check cap", label: "Count total Database (DB) connections first", detail: "20 pods × pool 10 = 200 wanted exceeds a 150 Database connection limit.", tone: "bad" },
          { badge: "Protect DB", label: "Cap maximum 14, pool 7, or add pooler", detail: "Keep connections ≤ 140 (or 290 on a 300-limit Database) so Postgres stays healthy.", tone: "ok" },
          { badge: "Drain", label: "Gracefully drain before killing pods", detail: "Leave Load Balancer, finish in-flight HTTP calls or acknowledge (ack) worker jobs, then exit.", tone: "warn" },
          { badge: "Nodes", label: "Scale cluster Virtual Machines (VMs) when pods go Pending", detail: "Node autoscaler adds machines when pods run out of room; keep minimum (min) > 0 to avoid cold starts.", tone: "info" },
        ],
      },
      text: ["Step through 1→4 to see why the database caps your web tier, how poolers and caps fix it, how graceful drain protects live requests, and how pod vs node scaling interact."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right scaling strategy for each real traffic pattern",
      scene: {
        kind: "scale-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right strategy",
        moments: [
          {
            label: "1 · Flash sale (20:00)",
            html: true,
            text:
              rpPill("Scheduled + Reactive", "ok") +
              rpFlow("19:50 raise min 12", "20:00 warm start + reactive on top", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Turning on all stadium floodlights 10 minutes before kickoff</b> — you know the exact start time, so you never wait for the crowd to sit in the dark!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "A Friday 20:00 flash sale jumps within a minute — faster than any 210 s reactive loop. Raising minimum (<code>min</code>) to 12 at 19:50 warms pods ahead of time, while reactive autoscaling handles any surge beyond 12.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "You pay for 10 extra minutes of warm pods and maintain a schedule. If sale times stop being predictable, rely on reactive scaling with 50% headroom.",
              ),
          },
          {
            label: "2 · Order worker backlog",
            html: true,
            text:
              rpPill("Reactive on Backlog", "info") +
              rpFlow("300 jobs / worker · target 100", "ceil(4 × 300 / 100) = 12 workers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling in extra package sorters when the conveyor belt piles up</b> — the pile of boxes is the real signal, not how loud the building's AC is running!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Workers pull from a queue and often wait on slow network calls, so Central Processing Unit (CPU, processor usage) looks low even while orders pile up. Scaling on <b>backlog per worker</b> (for example with <b>Kubernetes Event-driven Autoscaling — KEDA</b>) tracks true work directly (<code>4 → 12</code> workers).",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Jobs wait briefly while new workers boot, and workers must drain and acknowledge (ack) cleanly on scale-in. If a strict <b>Service Level Agreement (SLA — speed/uptime promise)</b> deadline exists, keep a warm minimum of workers.",
              ),
          },
          {
            label: "3 · Random traffic spike",
            html: true,
            text:
              rpPill("Reactive + 50% Headroom", "warn") +
              rpFlow("240 → 480 req/s surprise", "5 pods (500 cap) → 0 lost · scale to 10", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Keeping a spare tire in your trunk</b> — you cannot schedule a flat tire, so carrying a little extra capacity all day is what saves the trip!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "No schedule can predict a viral post. Running at a <b>50% target</b> (5 pods instead of 4) absorbs a sudden 2× jump at 96% load with <b>0 requests lost</b> while new pods boot over 210 s.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "You pay for 1 extra idle pod all day and accept higher latency for 3.5 minutes. If spikes start repeating at the same time daily (e.g. 08:00 commute), add predictive or scheduled scaling.",
              ),
          },
          {
            label: "4 · DB-bound API",
            html: true,
            text:
              rpPill("Cap Max + Pooler", "bad") +
              rpFlow("20 × 10 = 200 > 150 DB limit", "max 14 / pool 7 / pooler (300 → 29)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Putting a turnstile before a small elevator</b> — letting 200 people rush into a 15-person elevator just breaks the elevator for everyone!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Stateless web pods scale easily, but the Database (DB) does not. Capping at maximum 14 (<code>max 14</code>, 140 connections), shrinking to <code>pool 7</code> (20 × 7 = 140 connections), or adding a <b>connection pooler</b> (scaling to <code>max 29</code> if Database allows 300) keeps Postgres alive.",
              ) +
              rpCard(
                "what",
                "Accepted cost & when to switch",
                "Caps peak web concurrency until you add read replicas, caching, or a pooler. Pair with <b>backpressure / load shedding</b> (slowing senders or rejecting excess work) when traffic exceeds the cap.",
              ),
          },
        ],
      },
      text: ["Click each real traffic scenario to see which scaling strategy wins and what cost you consciously accept."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Auto Scaling & Elasticity in an interview",
      scene: {
        kind: "scale-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Elastic loop + Headroom + 5 min window", "DB cap (max 14 / pooler) + Drain", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Running a smart restaurant that opens extra tables automatically for dinner rush, keeps 1 spare table ready for walk-ins, waits 5 calm minutes before closing tables, and never seats more guests than the kitchen can cook for!</b>",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>Elasticity</b> means capacity grows and shrinks automatically (saving <b>73%</b>: 128 vs 480 instance-hours). The loop sets <code>desired = ceil(current × metric / target)</code> (rounding up) with a <b>0.1 tolerance</b> — Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS) for web, backlog per worker for queues. Because scale-up takes <b>210 s</b> (60+15+90+45), I keep <b>50% headroom</b> and pre-warm known 20:00 peaks with a schedule. I scale out fast and scale in slowly using a <b>5 min window</b> to stop flapping, cap minimum 4, maximum 14 (<code>min 4, max 14</code>) or add a pooler for the 150 Database (DB) connection limit, and <b>gracefully drain</b> pods before removing them.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Covers the formula, exact lag math, anti-flapping hysteresis, database ceiling, and safe scale-in in one crisp 30-second story.",
              ),
          },
          {
            label: "Q1 · Formula & Metric",
            html: true,
            text:
              rpPill("Right signal per tier", "info") +
              rpFlow("ceil(current × metric / target)", "Web: 15 or 12 · Workers: 12 · 0.1 tolerance", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Measuring checkout lines for cashiers and kitchen tickets for cooks</b> — each team scales on the number that actually predicts its workload!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“The autoscaler computes <code>desired = ceil(current × metric / target)</code> (rounding up): 10 web pods at 90% Central Processing Unit (CPU, processor usage) with a 60% target scale to <b>15 pods</b>, and 10 pods at 120 Requests Per Second (req/s, target 100) scale to <b>12</b>. At 63% CPU (ratio 1.05), it stays put because it is inside the <b>0.1 tolerance</b>. For async workers, I scale on <b>backlog per worker</b> (4 workers × 300 / 100 = <b>12 workers</b>) — never Random Access Memory (RAM, rarely released) or latency (rises only after saturation).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Checks whether you know the real Horizontal Pod Autoscaler (HPA) math and avoid the classic trap of scaling workers on Central Processing Unit (CPU) or web pods on Random Access Memory (RAM).",
              ),
          },
          {
            label: "Q2 · Why Headroom",
            html: true,
            text:
              rpPill("Beat 210 s scale-up lag", "warn") +
              rpFlow("60+15+90+45 = 210 s lag", "60% → 16,800 lost vs 50% → 0 lost", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Keeping a few spare seats on a shuttle bus</b> — when a tour group arrives unexpectedly, everyone still gets aboard while the second bus drives over!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Scale-up is never instant: <code>60 s metric delay + 15 s decision + 90 s boot + 45 s warm-up = 210 s</code>. At a 60% target (4 pods = 400 Requests Per Second), doubling load from 240 to 480 req/s drops 80 req/s (16.7%) for 210 s — <b>16,800 lost requests</b>, and capped 100% Central Processing Unit (CPU) even undershoots to 7 pods before a second round reaches 8. Setting a <b>50% target</b> keeps 5 pods (500 req/s) running so the spike hits 96% with <b>0 lost</b> while scaling to 10. For known 20:00 sales, I also pre-warm with a schedule.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Targeting 85%–90% Central Processing Unit (CPU, processor usage) to save money — that leaves zero cushion for a sudden spike during the 210 s boot window!",
              ),
          },
          {
            label: "Q3 · Stop Flapping",
            html: true,
            text:
              rpPill("Scale out fast, in slowly", "ok") +
              rpFlow("700 / 500 swings → 12 ↔ 9 pods", "5 min scale-in window holds 12", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A thermostat with a 5-minute patience rule</b> — it turns the AC on right away when it gets hot, and waits until the room stays cool for 5 minutes before shutting off!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“When load oscillates between 700 and 500 Central Processing Unit percentage (CPU-%) every 2 minutes, an unstabilized loop bounces <b>12 ↔ 9 pods</b>, paying a 135 s boot + warm-up penalty on every jump back up. I stop flapping with <b>hysteresis</b>: scale out fast, scale in slowly using a <b>5 min scale-in window</b> (picking the highest recommendation of the last 5 min, so pods hold at 12 until load truly stays low), plus a <b>cooldown</b> timer, <b>0.1 tolerance</b>, and minimum/maximum bounds <code>min 4, max 14</code>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand control-loop stability and why asymmetric scale-out vs scale-in is standard in production.",
              ),
          },
          {
            label: "Q4 · DB Cap & Drain",
            html: true,
            text:
              rpPill("Database ceiling + Graceful drain", "bad") +
              rpFlow("20 × 10 = 200 > 150 Database limit", "max 14 / pool 7 / pooler (300→29) + drain", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Counting kitchen stoves before adding tables, and letting diners finish their meal before clearing the table</b> — protect the bottleneck and never kick out active work!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“20 web pods × pool 10 ask for 200 connections, which breaks a 150-limit Database (DB). I either cap at maximum 14 (<b>max 14</b> = 140 connections, leaving room for workers/admin), shrink each pod to <b>pool 7</b> (20 × 7 = 140 connections), or put a <b>connection pooler</b> in front (if the Database allows 300, maximum rises <b>300 → 29</b> = 290). Quick rule: <b>max 14</b> = fast safety cap, <b>pool 7</b> = shrink per-pod usage, <b>connection pooler</b> = real long-term scale past 150. On scale-in, I <b>gracefully drain</b> — remove from Load Balancer, finish in-flight calls or acknowledge (ack) worker jobs, then exit with zero HTTP 502 Bad Gateway errors. And if pods go Pending, a node autoscaler adds Virtual Machines (VMs) — keeping minimum (min) > 0 avoids <b>cold starts</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Forgetting to drain on scale-in or forgetting that pods cannot schedule when cluster nodes are full.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions covering the scaling formula, 210 s lag + headroom, anti-flapping, and Database (DB) caps + graceful drain."],
      learned: 5,
    }),
  ],
};
