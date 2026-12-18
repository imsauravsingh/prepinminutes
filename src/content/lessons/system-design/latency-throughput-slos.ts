import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * SLA, SLO, SLI, Tail Latency & Error Budgets. The candidate leaves able to separate SLI, SLO and SLA, pick SLIs users feel and say
 * where to measure them, explain why the mean hides the tail and why percentiles cannot be averaged, compute fan-out tail
 * amplification and the cost of hedging, do error budget maths, alert on burn rate over two windows, and state the policy at zero budget.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 exchanges + explain · 4 PrepSim trace ·
 * 5 simChapters (trace, live) · 6 PrepSim trace · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 4. 100 checkout requests: 98 at 100 ms, 2 at 3,000 ms. Two hosts with the histograms below. Percentiles use nearest rank. */
export const REQUESTS = { fast: { ms: 100, n: 98 }, slow: { ms: 3000, n: 2 } };
/** Each host as [latency in ms, request count] buckets. Host A has 900 requests (p99 400 ms), host B 100 (p99 2,000 ms). */
export const HOST_A: [number, number][] = [
  [100, 800],
  [400, 91],
  [600, 9],
];
export const HOST_B: [number, number][] = [
  [200, 90],
  [2000, 9],
  [2500, 1],
];

export const PERCENTILE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Checkout latency: mean against percentiles (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "mean", label: "Mean", text: true },
    { id: "p95", label: "p95", text: true },
    { id: "p99", label: "p99", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 100 requests", mean: "—", p95: "—", p99: "—" },
      note: "<b>100 checkout requests</b>: 98 take <b>100 ms</b> and 2 take <b>3,000 ms</b>. Sort them from fastest to slowest and read the answers off the list.",
    },
    {
      vars: { stage: "2 Mean", mean: "158 ms", p95: "—", p99: "—" },
      hot: "mean",
      note: "<b>Mean</b>: (98 × 100 + 2 × 3,000) ÷ 100 = <b>158 ms</b>. The dashboard looks healthy, and nobody actually waited 158 ms.",
      tone: "good",
    },
    {
      vars: { stage: "3 p50 and p95", mean: "158 ms", p95: "100 ms", p99: "—" },
      hot: "p95",
      note: "<b>p50</b> is the 50th request in the sorted list: <b>100 ms</b>. <b>p95</b> is the 95th: also <b>100 ms</b>. Both still miss the slow ones.",
      tone: "good",
    },
    {
      vars: { stage: "4 p99", mean: "158 ms", p95: "100 ms", p99: "3,000 ms" },
      hot: "p99",
      note: "<b>p99</b> is the 99th request: <b>3,000 ms</b>. Replace the mean with p99 and 158 ms becomes 3,000 ms. That is what the unhappy users felt.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Two hosts", mean: "—", p95: "—", p99: "A 400, B 2,000" },
      hot: "p99",
      note: "<b>Two hosts</b>. Host A served <b>900</b> requests with p99 <b>400 ms</b>. Host B served <b>100</b> with p99 <b>2,000 ms</b>. What is the p99 of all 1,000?",
    },
    {
      vars: { stage: "6 Average them", mean: "—", p95: "—", p99: "1,200 ms" },
      hot: "p99",
      note: "<b>Wrong</b>: (400 + 2,000) ÷ 2 = 1,200 ms. Weighting by traffic also fails: (900 × 400 + 100 × 2,000) ÷ 1,000 = 560 ms. A percentile is a position in a sorted list, not a quantity you can average.",
      tone: "bad",
    },
    {
      vars: { stage: "7 Merge counts", mean: "—", p95: "—", p99: "600 ms" },
      hot: "p99",
      note: "<b>Merge the counts</b>: put both hosts' histograms in one list of 1,000. The 990th request is <b>600 ms</b>. Neither average was close to the real p99.",
      tone: "good",
    },
    {
      vars: { stage: "8 What to store", mean: "—", p95: "—", p99: "600 ms" },
      hot: "stage",
      note: "<b>Store histogram buckets</b> (count of requests per latency range) on every host and add them up. Fleet percentiles come from the merged histogram, never from per-host percentiles.",
      tone: "good",
    },
  ],
};

/** Step 5, chapter 1. Share of pages that hit at least one slow call: 1 - 0.99^N. */
export const TAIL_TRACE: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Slow pages as the fan-out grows (each call 1% slow, illustrative)",
  pace: 2.8,
  vars: [
    { id: "calls", label: "Calls per page", text: true },
    { id: "slow", label: "Slow pages", text: true },
  ],
  frames: [
    {
      vars: { calls: "N = 1", slow: "1%" },
      hot: "slow",
      note: "<b>One call</b> per page, 99% fast: the page is slow <b>1%</b> of the time, which is 1 − 0.99¹.",
      tone: "good",
    },
    {
      vars: { calls: "N = 10", slow: "9.6%" },
      hot: "slow",
      note: "<b>10 calls</b>: a page is fast only if all 10 are fast. 1 − 0.99¹⁰ = <b>9.6%</b> slow pages.",
      tone: "warn",
    },
    {
      vars: { calls: "N = 100", slow: "63.4%" },
      hot: "slow",
      note: "<b>100 calls</b>: 1 − 0.99¹⁰⁰ = <b>63.4%</b>. Each service meets its 99% target, yet most pages are slow.",
      tone: "bad",
    },
    {
      vars: { calls: "N = 100, hedged", slow: "1%" },
      hot: "slow",
      note: "<b>Hedged at p95</b>: a call is slow only if both copies are slow, 0.01 × 0.01 = 0.01%. Over 100 calls, 1 − 0.9999¹⁰⁰ is about <b>1%</b> slow pages. Next chapter: the price.",
      tone: "good",
    },
  ],
};

/** Step 5, chapter 2. Per 100 calls: hedging off = 99 fast + 1 slow. On = 95 fast, 4.99 hedged (fast copy wins), 0.01 both copies slow. */
export const HEDGE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Hedge one checkout call (all numbers illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 calls",
  nodes: [
    { id: "checkout", label: "Checkout", color: "client" },
    { id: "ok", label: "Fast backend", color: "server" },
    { id: "slowb", label: "Slow backend", color: "server" },
    { id: "copy", label: "Duplicate backend", color: "server" },
  ],
  paths: [
    { id: "fast", label: "Call answered in 100 ms", weight: 99, hops: ["checkout", "ok"], ms: 100, tone: "good" },
    { id: "slow", label: "Call stuck for 3,000 ms", weight: 1, hops: ["checkout", "slowb"], ms: 3000, tone: "bad" },
    {
      id: "hedged",
      label: "Duplicate sent after 100 ms, fast copy wins",
      weight: 0,
      hops: ["checkout", "slowb", "copy"],
      ms: 200,
      tone: "warn",
    },
    { id: "both", label: "Both copies slow", weight: 0, hops: ["checkout", "slowb", "copy"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Slow calls (%)", value: { path: ["slow", "both"], as: "pct" }, warnAbove: 0 },
    { label: "Calls sent a duplicate: extra load (%)", value: { path: ["hedged", "both"], as: "pct" }, warnAbove: 10 },
    { label: "Calls done", value: "total" },
  ],
  switches: [
    {
      id: "hedge",
      label: "Hedge after p95",
      help: "Send a duplicate when a call is still waiting at the p95 time.",
      weights: { fast: 95, slow: 0, hedged: 4.99, both: 0.01 },
      ms: { hedged: 200 },
      note: "About <b>5%</b> of calls get a duplicate, so about <b>5% extra load</b>. A call is slow only if both copies are slow: 0.01 × 0.01 = <b>0.01%</b>, which the counter rounds to 0%. Hedge only reads that are safe to repeat.",
    },
  ],
};

/** Step 6. 30 days = 720 h, 10,000,000 requests. Budget = (1 - SLO) × requests. */
export const BUDGET = { requests: 10_000_000, days: 30 };

export const BUDGET_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One month of error budget (10,000,000 requests, illustrative)",
  pace: 3,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "allowed", label: "Allowed failures", text: true },
    { id: "burn", label: "Burn rate", text: true },
    { id: "left", label: "Budget left", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 SLO 99.9%", allowed: "10,000 = 43.2 min", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>Budget = 1 − SLO</b>. A 99.9% SLO over 30 days allows 0.1%: <b>10,000</b> of 10,000,000 requests, or <b>43.2 min</b> of full outage (30 × 24 × 60 × 0.001).",
    },
    {
      vars: { stage: "2 SLO 99.99%", allowed: "1,000 = 4.32 min", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>99.99%</b> allows <b>1,000</b> failures, or <b>4.32 min</b>. One more nine means 10 times less allowed failure.",
      tone: "warn",
    },
    {
      vars: { stage: "3 SLO 99.999%", allowed: "100 = about 26 s", burn: "—", left: "100%" },
      hot: "allowed",
      note: "<b>99.999%</b> allows <b>100</b> failures, about <b>26 s</b>. Each nine costs redundancy, automation and on-call, so ask whether users would notice.",
      tone: "bad",
    },
    {
      vars: { stage: "4 Replay: 14.4x, 1 h", allowed: "10,000 = 43.2 min", burn: "14.4x for 1 h", left: "98%" },
      hot: "left",
      note: "<b>Replay at 99.9%</b>: burn rate 1x spends the budget in exactly 30 days. At <b>14.4x for 1 h</b>, 14.4 × 1 ÷ 720 = <b>2%</b> of the budget (200 failures) is gone. <b>Page</b>, but only if the 5-minute window also shows 14.4x.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Replay: 6x, 6 h", allowed: "10,000 = 43.2 min", burn: "6x for 6 h", left: "95%" },
      hot: "left",
      note: "<b>Replay, fresh month</b>: <b>6x for 6 h</b> burns 6 × 6 ÷ 720 = <b>5%</b> (500 failures). <b>Page</b>, but only if the 30-minute window also shows 6x. Two rules catch both fast and medium burns.",
      tone: "bad",
    },
    {
      vars: { stage: "6 Replay: 5 min blip", allowed: "10,000 = 43.2 min", burn: "14.4x for 5 min", left: "99.8%" },
      hot: "burn",
      note: "<b>Replay: a 5-minute blip</b> at 14.4x burns 14.4 × (5 ÷ 60) ÷ 720 = 0.17%. Over the 1-hour window that is only 1.2x, well under 14.4x, so <b>no page</b>.",
      tone: "good",
    },
    {
      vars: { stage: "7 Fix lands", allowed: "10,000 = 43.2 min", burn: "back to 0x", left: "98%" },
      hot: "burn",
      note: "<b>Replay of the 14.4x incident</b>. Why two windows: the long window decides if the burn matters; the short one confirms it is still happening. When the fix lands, the 5-minute window drops first and the alert <b>clears within minutes</b>, not an hour later.",
      tone: "good",
    },
    {
      vars: { stage: "8 Budget at 0", allowed: "10,000 used", burn: "—", left: "0%" },
      hot: "left",
      note: "<b>0% left</b>: the policy applies. <b>Freeze risky releases</b>, fix reliability first, and ship only fixes, until the window rolls and budget returns.",
      tone: "bad",
    },
  ],
};

/** Message diagrams reused across steps. */
const exchanges = {
  sli: {
    name: "Measure one SLI",
    caller: "Monitoring",
    service: "Checkout request log",
    messages: [
      { direction: "send", label: "Count valid POST /checkout: 10,000,000 in 30 days" },
      { direction: "receive", label: "Good = non-5xx in under 300 ms: 9,990,000, so SLI = 99.9%" },
    ],
    takeaway: "An SLI is good events over valid events. The SLO is the target for it; the SLA is the contract behind it.",
  },
  sla: {
    name: "SLO against SLA",
    caller: "Customer contract",
    service: "Checkout team",
    messages: [
      { direction: "send", label: "SLA: 99.5% monthly, credits if missed" },
      { direction: "receive", label: "Internal SLO: 99.9%, so the team reacts before any credit is owed" },
    ],
    takeaway: "Keep the SLO stricter than the SLA. Breach the SLO and you fix things; breach the SLA and you pay.",
  },
  client: {
    name: "Measure at the client",
    caller: "Browser",
    service: "Checkout",
    messages: [
      { direction: "send", label: "POST /checkout, timer starts" },
      { direction: "receive", label: "Reply after network and retries: this is what the user felt" },
    ],
    takeaway: "Closest to the user, so it sees network and retries. Noisier, and needs a client SDK.",
  },
  lb: {
    name: "Measure at the load balancer",
    caller: "Load balancer",
    service: "Checkout",
    messages: [
      { direction: "send", label: "Forward request, timer running" },
      { direction: "receive", label: "Reply or 502 when no server answers" },
    ],
    takeaway: "A good default: it sees every request, including those a server never received.",
  },
  server: {
    name: "Measure at the server",
    caller: "Checkout server",
    service: "Server metrics",
    messages: [
      { direction: "send", label: "Handler finishes, record duration" },
      { direction: "receive", label: "Sees only requests it accepted, not queue time or drops" },
    ],
    takeaway: "Easy and detailed, but it misses queueing before the handler and requests it dropped.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: measure, merge, alert",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [60, 60, "Client"],
        [230, 60, "Load balancer", "measures the SLI"],
        [400, 60, "Checkout"],
        [400, 170, "100 backends", "1% slow each"],
        [230, 170, "SLI pipeline", "histograms"],
      ],
      edges: [
        [0, 1, "checkout"],
        [1, 2, "request"],
        [2, 3, "100 calls"],
        [1, 4, "log", true],
      ],
      description:
        "Checkout calls 100 backends per page. The load balancer logs every request to the SLI pipeline, which merges histograms and computes good over valid events.",
    },
    takeaway: "Measure where every request is seen, merge histograms, and compare the SLI with the SLO.",
  },
  {
    name: "Hedged fan-out",
    topology: {
      nodes: [
        [65, 35, "Checkout"],
        [282, 35, "Backend A", "slow copy"],
        [65, 140, "Backend B", "duplicate"],
      ],
      edges: [
        [0, 1, "call"],
        [0, 2, "hedge"],
      ],
      description:
        "Checkout calls Backend A. If A has not answered by the p95 time, it sends a duplicate to Backend B and takes the first reply.",
    },
    takeaway: "Hedging costs about 5% extra load. Only hedge reads that are safe to repeat.",
  },
  {
    name: "Burn-rate alert",
    topology: {
      nodes: [
        [65, 35, "Error rate"],
        [282, 35, "Alert rule"],
        [282, 140, "Page"],
      ],
      edges: [
        [0, 1, "both windows"],
        [1, 2, "both high"],
      ],
      description:
        "The rule reads the error rate over a long and a short window. It pages only when both show the same high burn rate.",
    },
    takeaway: "Long window for significance, short window to clear fast. 14.4x over 1 h and 6x over 6 h both page.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Checkout feels slow, the dashboard looks fine",
  overview: {
    title: "Which number tells you checkout is hurting users?",
    context:
      "Some customers say checkout hangs, yet the dashboard shows a healthy average. Ask what users feel, what the number hides, and what you will do when it goes wrong. Every number here is illustrative.",
    options: [
      {
        name: "Average latency",
        interaction: "Add up all request times and divide.",
        useWhen: "A rough trend line over time.",
        poorFit: "Judging user pain: a few slow requests barely move it.",
        example: "98 requests at 100 ms and 2 at 3,000 ms average 158 ms.",
        benefit: "Cheap and easy to graph.",
        cost: "It hides the slowest users.",
        limitation: "Cannot show who waited 3,000 ms.",
      },
      {
        name: "Maximum latency",
        interaction: "Take the single slowest request.",
        useWhen: "Hunting one extreme outlier.",
        poorFit: "A target: one freak request ruins it.",
        example: "One request stuck for 30 s sets the max.",
        benefit: "Never misses the worst case.",
        cost: "Dominated by noise.",
        limitation: "Says nothing about how many users suffered.",
      },
      {
        name: "p99 latency",
        interaction: "Sort the requests and read the 99th percentile.",
        useWhen: "Setting a latency target users can feel.",
        poorFit: "Combining hosts by averaging their p99s.",
        example: "In the same 100 requests, p99 is 3,000 ms.",
        benefit: "Shows the slow tail a user can hit.",
        cost: "Needs histograms to merge across hosts.",
        limitation: "Cannot be averaged between hosts.",
      },
      {
        name: "Error rate",
        interaction: "Share of valid requests that fail.",
        useWhen: "Judging availability.",
        poorFit: "Slow but successful requests.",
        example: "10,000 failed of 10,000,000 is 0.1%.",
        benefit: "Simple and maps to a budget.",
        cost: "Blind to slowness.",
        limitation: "A reply after 3,000 ms still counts as success.",
      },
    ],
    stages: [
      { label: "SLI", summary: "Good events over valid events, as users feel them." },
      { label: "SLO", summary: "A target and a window, such as 99.9% over 30 days." },
      { label: "Alert", summary: "Page on burn rate over two windows." },
      { label: "Policy", summary: "What changes when the budget runs out." },
    ],
    comparisons: [
      {
        label: "Mean against tail",
        question: "Does the number show the slowest users?",
        cases: [
          {
            situation: "The dashboard says the mean is 158 ms.",
            choice: "Do not trust it alone",
            path: ["Mean 158 ms", "Look at p99", "p99 is 3,000 ms"],
            benefit: "Shows the tail the mean hid.",
            cost: "Needs percentile or histogram metrics.",
          },
          {
            situation: "Checkout returns 500 for 1 request in 1,000.",
            choice: "Track an error-rate SLI",
            path: ["Count failures", "Divide by valid", "Compare with SLO"],
            benefit: "Maps straight onto an error budget.",
            cost: "Needs a clear rule for what counts as valid.",
          },
        ],
        exercise: {
          prompt: "Average latency is 158 ms, so why are users complaining?",
          choices: [
            {
              label: "A small share of requests take 3,000 ms",
              consequence: "Correct. The mean averages them away. p99 shows 3,000 ms and points at the tail.",
            },
            {
              label: "Their network is slow",
              consequence: "Possible, but that does not explain why the dashboard hides it. Check the percentiles first.",
            },
            {
              label: "The mean must be wrong",
              consequence: "The mean is correct: 158 ms. It simply answers a different question from the one users ask.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "98 requests take 100 ms and 2 take 3,000 ms. The <b>mean is 158 ms</b> and looks fine, but the <b>p99 is 3,000 ms</b>. Choose what you measure first, then a target and an alert.",
    "The path: pick an <b>SLI</b>, set an <b>SLO</b>, alert on <b>burn rate</b>, and agree a <b>policy</b> for when the budget is gone.",
  ],
  metrics: { target: ["—"], tail: ["Mean 158 ms"], budget: ["—"] },
  learned: 0,
});

export const latencyThroughputSlosLesson: Lesson = {
  slug: "latency-throughput-slos",
  title: "SLA, SLO, SLI, Tail Latency & Error Budgets",
  subtitle: "Pick numbers users feel, set a target, read the tail, spend an error budget and alert on how fast it burns.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "checkout", label: "Checkout", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "backends", label: "100 backends", shape: "hex", color: "server", icon: "server", u: 6, v: 5, size: 0.85 },
  ],
  links: [{ a: "checkout", b: "backends" }],
  metricsSpec: [
    { id: "target", label: "Target", icon: "gauge" },
    { id: "tail", label: "Tail", icon: "timer" },
    { id: "budget", label: "Budget", icon: "alert" },
  ],
  learn: [
    "Separate SLI, SLO and SLA and pick SLIs users feel",
    "Say why the mean hides the tail and why percentiles cannot be averaged",
    "Compute tail amplification under fan-out and name the fixes with their cost",
    "Do error budget maths in time and in requests",
    "Alert on burn rate over two windows and state the policy at zero budget",
    "Choose a response for a given budget situation",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "SLI, SLO, SLA",
      tag: "TECHNIQUE",
      title: "Measure it, aim at it, promise it",
      exchanges: [exchanges.sli, exchanges.sla],
      board: {
        mode: "columns",
        prompt: "Three words, four questions each",
        columns: [
          { id: "sli", label: "SLI" },
          { id: "slo", label: "SLO" },
          { id: "sla", label: "SLA" },
        ],
        cards: [
          { id: "sli1", text: "Good events ÷ valid events", col: "sli" },
          { id: "sli2", text: "Engineering measures it", col: "sli" },
          { id: "sli3", text: "Nothing, it is a number", col: "sli" },
          { id: "sli4", text: "A raw measurement, no target", col: "sli" },
          { id: "slo1", text: "Target plus window: 99.9% in 30 days", col: "slo" },
          { id: "slo2", text: "Product and engineering agree it", col: "slo" },
          { id: "slo3", text: "Budget burns, risky releases slow", col: "slo" },
          { id: "slo4", text: "Stricter than the SLA", col: "slo" },
          { id: "sla1", text: "Customer contract: 99.5% plus penalty", col: "sla" },
          { id: "sla2", text: "Business and legal own it", col: "sla" },
          { id: "sla3", text: "Credits or refunds are owed", col: "sla" },
          { id: "sla4", text: "Looser than the SLO", col: "sla" },
        ],
        compare: {
          rows: ["Definition", "Owner", "If missed", "How tight"],
          reveal: true,
          guided: true,
          notes: [
            "Checkout SLI: valid POST /checkout that return non-5xx in under 300 ms, divided by all valid POST /checkout.",
            "Different teams own different parts. Engineers measure, product chooses the target, the business signs the contract.",
            "Missing the SLO is an internal signal. Missing the SLA costs money.",
            "Aim tighter than you promise, so you react before a customer is owed anything.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "SLI: what you measure. SLO: the target for it. SLA: the contract if you miss.",
              "The SLA is looser than the SLO so you have room to react.",
              "Checkout example: SLO 99.9% over 30 days, SLA 99.5% with credits.",
            ],
          },
        },
      },
      text: [
        "An <b>SLI</b> is a measurement: good events divided by valid events. An <b>SLO</b> is a target for it plus a time window. An <b>SLA</b> is the customer contract with a penalty, and it is <b>looser</b> than the SLO.",
        "Open <b>Comparison table</b> and reveal each row. Checkout example: 99.9% of valid POST /checkout return non-5xx in under 300 ms over 30 days; the SLA is 99.5% with credits.",
      ],
      learned: 1,
      metrics: { target: ["99.9% / 30 d"], tail: ["—"], budget: ["—"] },
    }),
    base({
      short: "Pick SLIs",
      tag: "TECHNIQUE",
      title: "What do users feel, and where do you measure it?",
      exchanges: [exchanges.client, exchanges.lb, exchanges.server],
      explain: [
        {
          label: "Availability",
          question: "Which requests count as good for checkout?",
          example: "10,000,000 valid POST /checkout in 30 days; some return 200, some 503, some 400.",
          reasoning:
            "Good = a non-5xx reply. Count 4xx from bad user input as valid but not failures, otherwise a typo burns your budget. 9,990,000 non-5xx of 10,000,000 gives 99.9% availability. Step 2 combined this with the 300 ms rule into one SLI; here they are scored as separate SLIs.",
        },
        {
          label: "Latency",
          question: "How do you turn speed into a good/valid ratio?",
          example: "A reply in 280 ms and one in 3,000 ms are both non-5xx.",
          reasoning:
            "Use a threshold: a request is good if it finishes in under 300 ms. Then the SLI is the share under 300 ms, which is the same shape as availability and works with an error budget.",
        },
        {
          label: "Freshness",
          question: "Is a fast, successful checkout good if the order is missing?",
          example: "The user pays, then opens order history and the order is not there.",
          reasoning:
            "No. Add a freshness SLI: the share of orders visible in history within 5 seconds. Users feel stale data even when every call returned 200.",
        },
        {
          label: "Where to measure",
          question: "Client, load balancer or server?",
          example: "The server sees only requests it accepted. A dropped request never reaches its metrics.",
          reasoning:
            "Open Message diagram for all three. The client sees network time and retries, closest to the user but noisy. The server misses queueing and drops. The load balancer is a practical default: it sees every request, and you add client data for the full picture.",
        },
      ],
      text: [
        "Pick SLIs that <b>users feel</b>: availability, latency under a threshold, and freshness. Each is good events over valid events.",
        "Open <b>Worked example</b> and read the four cards. The <b>measurement point</b> matters because each point misses something.",
      ],
      learned: 1,
      metrics: { target: ["3 SLIs"], tail: ["Under 300 ms"], budget: ["—"] },
    }),
    base({
      short: "Tail",
      tag: "TECHNIQUE",
      title: "Why the mean hides the tail",
      sim: PERCENTILE_SIM,
      text: [
        "Follow one set of checkout requests through <b>8 frames</b>. Press the arrow to step through them. Frames 1 to 4 compare the mean (158 ms) with p50, p95 and p99. Frames 5 to 8 compare two hosts.",
        "Watch frames 6 and 7. Averaging per-host p99 values gives a wrong answer, and so does a traffic-weighted average. You need the <b>histograms</b>, or raw counts, to merge. Numbers are illustrative.",
      ],
      learned: 2,
      metrics: { target: ["p99 3,000 ms"], tail: ["Mean 158 ms"], budget: ["—"] },
      note: {
        type: "warn",
        title: "Do not average percentiles",
        text: "A fleet p99 comes from merged histograms. A mean of per-host p99 values means nothing.",
      },
    }),
    base({
      short: "Fan-out",
      tag: "TECHNIQUE",
      title: "A hundred calls make the tail the common case",
      simChapters: [
        {
          label: "The maths",
          instruction:
            "Step through 4 frames and watch the Slow pages value: 1 call, 10 calls, 100 calls, then 100 hedged calls. Press the arrow.",
          sim: TAIL_TRACE,
        },
        {
          label: "Hedging",
          instruction:
            "Turn on the Hedge after p95 switch. Watch the counters Calls sent a duplicate: extra load (%) and Slow calls (%).",
          sim: HEDGE_SIM,
        },
      ],
      text: [
        "A page that waits on <b>N calls</b> is slow if any one is slow. With each call 99% fast, <b>1 − 0.99^N</b> is 1%, 9.6% and <b>63.4%</b> for 1, 10 and 100 calls.",
        "<b>Hedging</b> sends a duplicate when a call is slow past p95 and keeps the first reply. It costs about <b>5% extra load</b> and cuts slow pages to about 1%. Hedge only idempotent reads, never a payment charge.",
        "Other fixes: set <b>timeouts</b> so one slow call cannot hold the page (the cost is a failed or partial page when the timeout fires), and make <b>fewer calls</b> per page (the cost is redesigning the page or caching). These figures assume each call is slow independently; if slow calls share a cause such as one overloaded backend, the real numbers are worse and a duplicate may be slow too.",
      ],
      learned: 3,
      metrics: { target: ["99% per call"], tail: ["63.4% slow pages"], budget: ["5% extra load"] },
    }),
    base({
      short: "Budget",
      tag: "TECHNIQUE",
      title: "Spend the error budget, and alert on how fast",
      sim: BUDGET_SIM,
      text: [
        "Walk the month in <b>8 frames</b>. Press the arrow. Frames 1 to 3 show the budget at 99.9%, 99.99% and 99.999%. Each extra nine allows 10 times less failure.",
        "Frames 4 to 7 are <b>burn-rate alerts</b>. 14.4x over 1 h burns 2% and 6x over 6 h burns 5%. Each needs a <b>short window</b> too (5 min and 30 min) at the same rate, so the alert fires only while the problem is still happening and clears soon after it ends.",
        "Frame 8: at 0% left, <b>freeze risky releases</b> and fix reliability first. Numbers are illustrative.",
      ],
      learned: 5,
      metrics: { target: ["99.9%"], tail: ["—"], budget: ["10,000 failures"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "What do you do with the budget you have left?",
      compare: {
        subject: "Checkout, SLO 99.9% over 30 days",
        question: "How much budget is left, and how fast is it burning?",
        cases: [
          {
            title: "Launch with budget left",
            signal: "80% of budget left on day 12",
            bestFit: "Ship it behind a canary",
            situation: "A new checkout feature is ready, and 8,000 of the 10,000 failures are still unspent.",
            rationale: "There is room to take risk. Accept some chance of using budget, and use a canary to limit the damage.",
            reconsider: "If the canary burns faster than 6x, roll it back.",
          },
          {
            title: "Budget exhausted",
            signal: "0% left on day 20",
            bestFit: "Freeze risky releases",
            situation: "Incidents used all 10,000 failures with 10 days left.",
            rationale:
              "Further failures breach the SLO. Accept slower features while the team fixes reliability and ships only fixes.",
            reconsider: "If the window rolls and budget returns, resume normal releases.",
          },
          {
            title: "Slow burn",
            signal: "1x for 3 days",
            bestFit: "A ticket, not a page",
            situation: "Errors run at exactly the budget rate: 3 of 30 days is 10% of the budget gone.",
            rationale: "It is not urgent tonight, but at this rate the budget is gone on day 30. Accept a fix in work hours.",
            reconsider: "If the rate rises toward 6x, it becomes a page.",
          },
          {
            title: "Partner wants 99.99%",
            signal: "SLA request: 4.32 min per month",
            bestFit: "Negotiate or price it",
            situation: "A large partner asks for a 99.99% SLA on checkout, ten times less failure than today.",
            rationale:
              "Your SLO must be stricter than any SLA, so the internal target is above 99.99%. Accept the cost of redundancy, or decline.",
            reconsider: "If the partner pays for dedicated capacity and the cost fits, agree with a looser window.",
            exchange: exchanges.sla,
          },
        ],
      },
      text: [
        "The budget turns reliability into a spend decision. Select each situation and say the cost you accept.",
        "The same signal can mean different things: how much is left and how fast it is burning decide the action.",
      ],
      learned: 6,
      metrics: { target: ["Fit the budget"], tail: ["—"], budget: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the numbers show?",
          example:
            "Mean 158 ms but p99 3,000 ms; 100 calls at 99% each gave 63.4% slow pages; 99.9% gave a budget of 10,000 failures (illustrative).",
          reasoning:
            "The mean hides the tail, fan-out multiplies it, and a budget turns the target into something you can spend and alert on.",
        },
        {
          label: "Decision",
          question: "What would you set for checkout?",
          example: "Availability, latency under 300 ms and freshness within 5 s.",
          reasoning:
            "SLO 99.9% over 30 days measured at the load balancer, SLA 99.5%. Alert on 14.4x over 1 h and 6x over 6 h, each with a short window. At 0% budget, freeze risky releases.",
        },
        {
          label: "Change the choice",
          question: "What if the target moves to 99.99%?",
          example: "The budget drops from 10,000 failures (43.2 min) to 1,000 (4.32 min).",
          reasoning:
            "Each extra nine costs redundancy and effort for 10 times less failure. Ask whether users would notice, and keep the SLO stricter than any SLA.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“An SLI is good events over valid events, an SLO is a target and window, and an SLA is a looser contract with a penalty. I use percentiles, not the mean, and merge histograms, not percentiles.”",
          reasoning:
            "Add: “A fan-out of 100 at 99% makes 63.4% of pages slow; I use timeouts, fewer calls and hedge idempotent reads for about 5% extra load. 99.9% gives 43.2 minutes a month; I page on burn rate over two windows and freeze risky releases at zero budget.” Next: Rate Limiter, Throttling & Admission Control, Fault Tolerance, High Availability & Failover.",
        },
      ],
      text: [
        "“An SLI is good events over valid events, an SLO is a target and a window, and an SLA is a looser contract. I look at the p99, not the mean, and I merge histograms rather than averaging percentiles.”",
        "“With 100 calls at 99% each, 63.4% of pages are slow, so I use timeouts, fewer calls and hedging for idempotent reads. 99.9% over 30 days is 43.2 minutes; I alert on burn rate with two windows and freeze risky releases at zero budget.”",
      ],
      learned: 6,
      metrics: { target: ["SLO below SLA"], tail: ["Use p99"], budget: ["Page on burn"] },
    }),
  ],
};
