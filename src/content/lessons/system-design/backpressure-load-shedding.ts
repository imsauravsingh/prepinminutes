import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Backpressure, Load Shedding & Graceful Degradation. The candidate leaves able to work the overload maths (queue, wait, goodput),
 * pick a bounded queue and drop policy, say where backpressure works and where it cannot, shed by priority at the edge,
 * degrade with kill switches, explain retry storms and recovery, and name the load test.
 * Engines per step (owner's pattern): 1 overview · 2 PrepSim chapters (2 traces) · 3 exchanges + columns · 4 exchanges + explain ·
 * 5 PrepSim live · 6 PrepSim trace · 7 PrepCompare · 8 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** The numbers every step uses. The check recomputes the traces and the live sim from these. */
export const MODEL = {
  arrival: 150,
  service: 100,
  timeoutS: 3,
  cap: 200,
  bigCap: 400,
  checkout: 60,
  browse: 40,
  recs: 50,
  freshAfterSale: 80,
  retries: 80,
} as const;

/** Step 2, chapter 1: no limit on the queue. Queue = 50 x t, a new arrival waits queue / 100. */
export const UNBOUNDED_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Flash sale, queue with no limit (illustrative)",
  pace: 2.6,
  vars: [
    { id: "t", label: "Time" },
    { id: "queue", label: "Queue" },
    { id: "wait", label: "Wait if you arrive now" },
    { id: "good", label: "Useful work" },
  ],
  frames: [
    {
      vars: { t: "0 s", queue: "0", wait: "0.0 s", good: "100 /s" },
      hot: "queue",
      note: "<b>Sale starts</b>: 150 requests arrive each second and the workers finish 100. The queue gains <b>50 every second</b>. Clients give up after 3 s.",
    },
    {
      vars: { t: "2 s", queue: "100", wait: "1.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 50 x 2 = 100. A new request waits 100 / 100 = <b>1.0 s</b>. Still fine.",
    },
    {
      vars: { t: "4 s", queue: "200", wait: "2.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 200, wait = <b>2.0 s</b>. Everything is still answered in time, so nothing looks wrong yet.",
    },
    {
      vars: { t: "6 s", queue: "300", wait: "3.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 300, wait = <b>3.0 s</b>. A request arriving after this moment waits over 3 s and will time out. The damage is done, but it does not show yet.",
      tone: "warn",
    },
    {
      vars: { t: "8 s", queue: "400", wait: "4.0 s", good: "100 /s" },
      hot: "wait",
      note: "Queue = 400, wait = 4.0 s. The workers are still serving requests that arrived near 5.3 s and waited about 2.7 s, so goodput holds for now.",
      tone: "warn",
    },
    {
      vars: { t: "9 s", queue: "450", wait: "4.5 s", good: "0 /s" },
      hot: "good",
      note: "The request being served now arrived at 6 s and has waited 3.0 s. Its client gave up. From here <b>every request served is already late</b>: workers are 100% busy and goodput is 0.",
      tone: "bad",
    },
    {
      vars: { t: "10 s", queue: "500", wait: "5.0 s", good: "0 /s" },
      hot: "good",
      note: "Queue = 500, wait = 5.0 s. All 100 /s of work is wasted. <b>Goodput</b> is useful work; busy is not the same as useful.",
      tone: "bad",
    },
  ],
};

/** Step 2, chapter 2: queue capped at 200 (wait 2.0 s), then the same sale with a cap of 400 (wait 4.0 s). */
export const BOUNDED_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Same sale, queue capped at 200 (illustrative)",
  pace: 2.6,
  vars: [
    { id: "t", label: "Time" },
    { id: "queue", label: "Queue" },
    { id: "wait", label: "Wait if you arrive now" },
    { id: "rej", label: "Refused fast" },
    { id: "good", label: "Useful work" },
  ],
  frames: [
    {
      vars: { t: "0 s", queue: "0", wait: "0.0 s", rej: "0 /s", good: "100 /s" },
      hot: "queue",
      note: "Same sale, but the queue holds at most <b>200</b>. The longest wait is 200 / 100 = <b>2.0 s</b>, under the 3 s timeout.",
    },
    {
      vars: { t: "2 s", queue: "100", wait: "1.0 s", rej: "0 /s", good: "100 /s" },
      hot: "queue",
      note: "The queue grows by 50 a second, as before. Nothing is refused yet.",
    },
    {
      vars: { t: "4 s", queue: "200", wait: "2.0 s", rej: "0 /s", good: "100 /s" },
      hot: "wait",
      note: "<b>Full</b> at 200. Wait is 2.0 s. Every queued request will be answered in time.",
    },
    {
      vars: { t: "6 s", queue: "200", wait: "2.0 s", rej: "50 /s", good: "100 /s" },
      hot: "rej",
      note: "150 arrive, 100 are served, <b>50 a second get a fast 503</b>. They know at once and can retry later. The other 100 are served in time.",
      tone: "good",
    },
    {
      vars: { t: "10 s", queue: "200", wait: "2.0 s", rej: "50 /s", good: "100 /s" },
      hot: "good",
      note: "Steady state: wait stays 2.0 s and goodput stays 100 /s. Compare with the first chapter, where goodput fell to 0.",
      tone: "good",
    },
    {
      vars: { t: "10 s", queue: "400", wait: "4.0 s", rej: "50 /s", good: "0 /s" },
      hot: "wait",
      note: "Replay with a cap of <b>400</b>: wait is 400 / 100 = 4.0 s, past the 3 s timeout. The queue is bounded, but too big, so accepted work is wasted again.",
      tone: "bad",
    },
  ],
};

/**
 * Step 5: 150 /s = checkout 60 + browse 40 + recommendations 50 into 100 /s. Switches are exclusive.
 * Off (no switch): all 150 share one queue and answer in 5,000 ms (queue of 500 at 10 s). The check recomputes every counter.
 */
export const SHED_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Flash sale at 150 requests/s into 100/s (illustrative)",
  rate: 2,
  scale: "1 dot ≈ 10 requests",
  nodes: [
    { id: "shop", label: "Shoppers", color: "client" },
    { id: "edge", label: "Edge", sub: "decides first", color: "lb" },
    { id: "app", label: "App", sub: "100/s", color: "server" },
    { id: "cache", label: "Cache", sub: "stale catalogue", color: "cache" },
  ],
  paths: [
    {
      id: "late",
      label: "Any request, queued behind the rest, answered late",
      weight: 150,
      hops: ["shop", "edge", "app"],
      ms: 5000,
      tone: "bad",
    },
    { id: "checkout", label: "Checkout, served in time", weight: 0, hops: ["shop", "edge", "app"], ms: 300, tone: "good" },
    { id: "browse", label: "Browse, served in time", weight: 0, hops: ["shop", "edge", "app"], ms: 300, tone: "good" },
    {
      id: "rejected",
      label: "Recommendations, fast 503 with Retry-After",
      weight: 0,
      hops: ["shop", "edge"],
      ms: 20,
      tone: "warn",
    },
    { id: "stale", label: "Browse from the stale catalogue", weight: 0, hops: ["shop", "edge", "cache"], ms: 60, tone: "warn" },
  ],
  counters: [
    { label: "Average response (ms)", value: "avg", warnAbove: 3000 },
    { label: "Answered too late, past 3 s (%)", value: { path: "late", as: "pct" }, warnAbove: 1 },
    { label: "Rejected fast with 503 (%)", value: { path: "rejected", as: "pct" } },
    { label: "Served from stale cache (%)", value: { path: "stale", as: "pct" } },
  ],
  switches: [
    {
      id: "shed",
      label: "Shed by priority at the edge",
      weights: { late: 0, checkout: 60, browse: 40, rejected: 50, stale: 0 },
      ms: { checkout: 300, browse: 300, rejected: 20 },
      note: "The edge decides <b>before queueing</b>. Checkout <b>60</b> and browse <b>40</b> fill the 100/s. Recommendations <b>50</b> (33.3%) get a fast 503 with Retry-After, or an empty panel.",
    },
    {
      id: "kill",
      label: "Kill switch: recommendations off",
      weights: { late: 0, checkout: 60, browse: 40, rejected: 0, stale: 0 },
      ms: { checkout: 300, browse: 300 },
      note: "Recommendations are switched off at the source, so <b>50/s never arrive</b>. Checkout 60 + browse 40 = 100/s fits. Nothing is rejected.",
    },
    {
      id: "degrade",
      label: "Degrade more: stale catalogue, small pages",
      weights: { late: 0, checkout: 60, browse: 0, rejected: 0, stale: 40 },
      ms: { checkout: 250, stale: 60 },
      note: "Recommendations off, browse served from a <b>stale cache</b>, pages smaller. The app now carries 60/s, so it has <b>40% headroom</b>.",
    },
  ],
};

/** Step 6: load falls to 80 /s, but timed-out requests retry once, so 80 + 80 = 160 /s stays above 100 /s. */
export const STORM_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Why the site stays down after the sale ends (illustrative)",
  pace: 2.8,
  vars: [
    { id: "phase", label: "Moment", text: true },
    { id: "fresh", label: "New requests" },
    { id: "retry", label: "Retries" },
    { id: "total", label: "Total load" },
    { id: "state", label: "System", text: true },
  ],
  frames: [
    {
      vars: { phase: "1 Sale peak", fresh: "150 /s", retry: "0 /s", total: "150 /s", state: "Overloaded" },
      hot: "total",
      note: "<b>Sale peak</b>: 150 /s into 100 /s. Requests are starting to time out, but none has retried yet. Capacity is 100 /s.",
      tone: "bad",
    },
    {
      vars: { phase: "2 Sale ends", fresh: "80 /s", retry: "80 /s", total: "160 /s", state: "Still down" },
      hot: "total",
      note: "<b>Load falls to 80 /s</b>, below capacity. Worst case, the backlog makes every request time out and retry once: 80 + 80 = <b>160 /s</b>, still above 100 /s.",
      tone: "bad",
    },
    {
      vars: { phase: "3 Stuck", fresh: "80 /s", retry: "80 /s", total: "160 /s", state: "Down, queue grows" },
      hot: "state",
      note: "The queue gains 160 - 100 = 60 a second, full of requests whose clients left. Retries make more timeouts, which make more retries. This is <b>metastable failure</b>: the trigger is gone, the failure feeds itself.",
      tone: "bad",
    },
    {
      vars: { phase: "4 Shed retries", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Load below 100" },
      hot: "retry",
      note: "<b>Fix 1</b>: refuse retries at the edge with a 503 and Retry-After, and give clients a retry budget. Load is 80 /s, under capacity. The old queue is still full of dead requests.",
      tone: "good",
    },
    {
      vars: { phase: "5 Backoff", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Load below 100" },
      hot: "retry",
      note: "<b>Fix 2</b>: clients that do retry use exponential backoff with <b>jitter</b>, random waits that stop thousands of clients from returning at the same instant.",
      tone: "good",
    },
    {
      vars: { phase: "6 Drop queue", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Queue empty" },
      hot: "state",
      note: "<b>Fix 3</b>: drop the old queue. Its requests are already past their timeout, so nobody is waiting for them.",
      tone: "good",
    },
    {
      vars: { phase: "7 Restore", fresh: "80 /s", retry: "0 /s", total: "80 /s", state: "Recovered" },
      hot: "state",
      note: "<b>Restore</b>: switch features back on and let traffic in step by step while queue wait stays short. Goodput is back to everything that arrives.",
      tone: "good",
    },
  ],
};

const exchanges = {
  unbounded: {
    name: "Unbounded FIFO",
    caller: "Shopper",
    service: "App, queue with no limit",
    messages: [
      { direction: "send", label: "POST /checkout at 10 s, queue is 500" },
      { direction: "receive", label: "Answer after 5.0 s, but the client gave up at 3 s" },
    ],
    takeaway: "Nothing is refused, so every request is accepted and most are wasted.",
  },
  bounded: {
    name: "Bounded, drop newest",
    caller: "Shopper",
    service: "App, queue cap 200",
    messages: [
      { direction: "send", label: "POST /checkout while the queue is full" },
      { direction: "receive", label: "503 now, Retry-After: 5 · the shopper knows at once" },
    ],
    takeaway: "A fast no is cheaper than a late yes. Wait stays at 2.0 s.",
  },
  deadline: {
    name: "Deadline-aware",
    caller: "Worker",
    service: "Queue with deadlines",
    messages: [
      { direction: "send", label: "Take the next request" },
      { direction: "receive", label: "Skip the ones past 3 s, return the first still wanted" },
    ],
    takeaway: "Spend the 100/s on requests someone is still waiting for.",
  },
  buffer: {
    name: "Bounded buffer",
    caller: "Order-export writer",
    service: "Buffer of 1,000 rows",
    messages: [
      { direction: "send", label: "Write the next 100 rows" },
      { direction: "receive", label: "Buffer full: the write call waits, so the writer slows" },
    ],
    takeaway: "The wait travels back to the producer by itself.",
  },
  credits: {
    name: "Pull or credits",
    caller: "Consumer",
    service: "Producer",
    messages: [
      { direction: "send", label: "I have room for 10 more" },
      { direction: "receive", label: "10 items, then nothing until the next request" },
    ],
    takeaway: "The consumer sets the pace. The producer never sends more than was asked for.",
  },
  edge503: {
    name: "Public API at the edge",
    caller: "Shopper's browser",
    service: "Edge",
    messages: [
      { direction: "send", label: "GET /recommendations during the sale" },
      { direction: "receive", label: "503 Service Unavailable · Retry-After: 30" },
    ],
    takeaway: "Users cannot be told to slow down, so the edge refuses and says when to come back.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: shed at the edge, bounded queue, kill switches",
    wide: true,
    topology: {
      width: 600,
      height: 220,
      nodes: [
        [62, 110, "Shoppers"],
        [220, 110, "Edge", "sheds recs first"],
        [385, 110, "Bounded queue", "cap 200"],
        [550, 110, "App", "100/s"],
        [220, 190, "Kill switches", "recs off"],
      ],
      edges: [
        [0, 1, "150/s"],
        [1, 2, "100/s"],
        [2, 3, "served"],
        [4, 1, "", true],
      ],
      description:
        "The edge decides first: checkout and browse go on to a short, bounded queue, recommendations get a fast 503. Kill switches remove whole features at the source.",
    },
    takeaway: "Shed early by priority, bound every queue, and keep switches ready.",
  },
  {
    name: "Overload with no limit",
    topology: {
      nodes: [
        [65, 40, "Shoppers"],
        [282, 40, "Queue", "no cap"],
        [282, 135, "Workers", "100/s, 100% busy"],
      ],
      edges: [
        [0, 1, "150/s"],
        [1, 2],
      ],
      description:
        "150 requests a second enter a queue that has no limit, and the workers finish 100, so wait grows without bound.",
    },
    takeaway: "Past 3 s of wait, every request served is wasted: goodput 0.",
  },
  {
    name: "Retry budget at the edge",
    topology: {
      nodes: [
        [65, 40, "Clients", "jittered backoff"],
        [282, 40, "Edge", "retry budget"],
        [282, 135, "App", "80/s"],
      ],
      edges: [
        [0, 1, "80/s"],
        [1, 2],
      ],
      description:
        "Clients wait a random time before retrying, and the edge refuses retries over the budget, so the app sees 80 a second.",
    },
    takeaway: "Retries must be capped, or recovery never starts.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "The sale sends 1.5x what the shop can serve",
  overview: {
    title: "Demand is 150 requests a second and capacity is 100. What now?",
    context:
      "A flash sale hits the shop. Checkout, browse and recommendations all share one service that does 100 requests a second. Ask how long clients wait before giving up, which requests earn money, and who is sending the load.",
    options: [
      {
        name: "Queue everything",
        interaction: "Accept every request and let it wait its turn.",
        useWhen: "A short burst that the queue clears in seconds.",
        poorFit: "Overload that lasts longer than the client timeout.",
        example: "At 150/s against 100/s the queue gains 50 a second.",
        benefit: "Nothing is refused.",
        cost: "Wait grows until every answer is late.",
        limitation: "Useful work (goodput) can fall to zero.",
      },
      {
        name: "Scale out",
        interaction: "Add servers to raise capacity.",
        useWhen: "Load is growing and you have minutes.",
        poorFit: "A spike that ends before new servers are ready.",
        example: "New instances need a minute or more to start.",
        benefit: "Raises the real ceiling.",
        cost: "Money, and a lag while it starts.",
        limitation: "Does not help in the first seconds.",
      },
      {
        name: "Slow the producer",
        interaction: "Tell the sender to wait (backpressure).",
        useWhen: "The sender is your own service or a connection you control.",
        poorFit: "Anonymous users on the public internet.",
        example: "A full buffer makes the export writer wait.",
        benefit: "No data is lost.",
        cost: "Producers must understand the signal.",
        limitation: "Shoppers cannot be told to slow down.",
      },
      {
        name: "Shed and degrade",
        interaction: "Refuse low-value work, switch features off.",
        useWhen: "Demand is above capacity and some work matters more.",
        poorFit: "When every request is equally important and capacity is close.",
        example: "Recommendations get a 503 so checkout stays fast.",
        benefit: "Protects the work that earns money.",
        cost: "Some users get less or nothing.",
        limitation: "Needs priorities decided in advance.",
      },
    ],
    stages: [
      { label: "Overload maths", summary: "Queue, wait and goodput at 150/s." },
      { label: "Queue limits", summary: "Cap the queue; choose what to drop." },
      { label: "Signal", summary: "Backpressure where you can, shedding where you cannot." },
      { label: "Shed and degrade", summary: "Drop by priority, switch features off, recover." },
    ],
    comparisons: [
      {
        label: "Who is sending the load",
        question: "Can the sender be told to slow down?",
        cases: [
          {
            situation: "Your own export job writes 100 rows a batch into a shared store.",
            choice: "Backpressure",
            path: ["Buffer fills", "Writer waits", "Load eases"],
            benefit: "Nothing is lost and no extra rules are needed.",
            cost: "The writer is slower.",
          },
          {
            situation: "Shoppers hit the public site during a sale.",
            choice: "Shed at the edge",
            path: ["Edge checks priority", "Low priority gets 503", "Checkout is served"],
            benefit: "Checkout stays fast.",
            cost: "Some shoppers see an empty panel or a retry message.",
          },
        ],
        exercise: {
          prompt: "Wait is 4 s and clients give up at 3 s. A teammate says: make the queue bigger. What happens?",
          choices: [
            {
              label: "Wait grows, more requests time out",
              consequence: "Correct. A bigger queue only turns refusals into timeouts, and the work is wasted.",
            },
            {
              label: "The queue absorbs the spike",
              consequence: "Only for bursts shorter than the timeout. At 150/s against 100/s it fills at 50 a second.",
            },
            {
              label: "Autoscaling fixes it in time",
              consequence: "New servers take a minute or more. The queue is already past the timeout by then.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "Capacity is <b>100 requests a second</b> and the sale sends <b>150</b>. Something must give: wait, refused requests, or features.",
    "Four ways to handle it, then the maths of what happens if you do nothing. All numbers in this lesson are illustrative.",
  ],
  metrics: { load: ["150 /s in"], goodput: ["—"], risk: ["Late answers"] },
  learned: 0,
});

export const backpressureLoadSheddingLesson: Lesson = {
  slug: "backpressure-load-shedding",
  title: "Backpressure, Load Shedding & Graceful Degradation",
  subtitle: "What to slow, refuse or switch off when demand is higher than capacity.",
  level: "Intermediate",
  minutes: 14,
  nodes: [],
  links: [],
  metricsSpec: [
    { id: "load", label: "Load", icon: "activity" },
    { id: "goodput", label: "Useful work", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Work the overload maths: queue, wait and goodput at 1.5x capacity",
    "Choose a bounded queue, a drop policy and a serving order",
    "Say where backpressure works and why a public API must shed",
    "Shed by priority at the edge and degrade with kill switches",
    "Explain retry storms, recovery and the load test",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Overload maths",
      tag: "TECHNIQUE",
      title: "Why 1.5x load makes useful work fall to zero",
      simChapters: [
        {
          label: "No limit",
          instruction:
            "Press the arrow through 7 frames, from 0 s to 10 s. Watch Wait if you arrive now pass 3.0 s, then Useful work drop to 0 /s at 9 s.",
          sim: UNBOUNDED_SIM,
        },
        {
          label: "Cap of 200",
          instruction:
            "Press the arrow through 6 frames. The queue stops at 200, Refused fast shows 50 /s, and the last frame replays the sale with a cap of 400.",
          sim: BOUNDED_SIM,
        },
      ],
      text: [
        "Arrival 150/s, service 100/s, clients wait 3 s. The queue is <b>50 x t</b>, and a new request waits <b>queue / 100</b>. At 6 s the queue is 300 and the wait hits 3.0 s.",
        "Requests that arrive after 6 s wait more than 3 s, so from <b>9 s</b> everything served is already dead. Workers are busy, goodput is 0. A <b>cap of 200</b> keeps the wait at 2.0 s and refuses 50/s; a cap of 400 waits 4.0 s and fails again.",
      ],
      learned: 1,
      metrics: { load: ["150 /s in"], goodput: ["0 from 9 s"], risk: ["Unbounded queue"] },
    }),
    base({
      short: "Queue policy",
      tag: "TECHNIQUE",
      title: "When the queue is full, what do you drop?",
      text: [
        "A cap fixes the wait. You still choose <b>which request loses</b> and <b>what order to serve in</b>. Open <b>Comparison table</b> and reveal each row.",
        "<b>Newest first (LIFO)</b> sounds unfair. In overload the oldest request is the one nearest to timing out, so serving the newest gives someone an answer in time.",
      ],
      learned: 2,
      exchanges: [exchanges.unbounded, exchanges.bounded, exchanges.deadline],
      metrics: { load: ["Cap the queue"], goodput: ["Wait under 3 s"], risk: ["Cap too big"] },
      board: {
        mode: "columns",
        prompt: "Four queue policies, what each helps and costs",
        columns: [
          { id: "policy", label: "Policy" },
          { id: "helps", label: "Helps" },
          { id: "costs", label: "Costs" },
        ],
        cards: [
          { id: "p1", text: "Unbounded FIFO", col: "policy" },
          { id: "p2", text: "Bounded, drop newest", col: "policy" },
          { id: "p3", text: "Drop oldest or expired", col: "policy" },
          { id: "p4", text: "Newest first (LIFO)", col: "policy" },
          { id: "h1", text: "Nothing is refused", col: "helps" },
          { id: "h2", text: "Wait capped at 2.0 s", col: "helps" },
          { id: "h3", text: "Serves requests still wanted", col: "helps" },
          { id: "h4", text: "Fresh requests answered fast", col: "helps" },
          { id: "c1", text: "Every answer ends up late", col: "costs" },
          { id: "c2", text: "50/s refused with a 503", col: "costs" },
          { id: "c3", text: "Each request needs a deadline", col: "costs" },
          { id: "c4", text: "Old requests wait or starve", col: "costs" },
        ],
        compare: {
          rows: ["Unbounded FIFO", "Bounded, drop newest", "Drop oldest or expired", "Newest first"],
          reveal: true,
          guided: true,
          notes: [
            "First come, first served, with no limit. Fair, but at 150/s every wait passes 3 s.",
            "A cap of 200 gives a 2.0 s wait. Arrivals over the cap get a fast 503.",
            "Throw away requests whose client has already left, so workers never serve dead work.",
            "Under overload, serve the newest. The oldest were likely to time out anyway.",
          ],
          summary: {
            title: "Say the difference",
            points: [
              "Cap = wait budget x service rate. 2.0 s x 100/s = 200, so a full queue waits 200 / 100 = 2.0 s.",
              "Drop what nobody is waiting for any more.",
              "A bigger queue converts errors into timeouts.",
            ],
          },
        },
      },
    }),
    base({
      short: "Backpressure",
      tag: "TECHNIQUE",
      title: "Slow the sender, and when you cannot",
      exchanges: [exchanges.buffer, exchanges.credits, exchanges.edge503],
      explain: [
        {
          label: "Bounded buffer",
          question: "The order-export writer floods the store. How does the store push back?",
          example: "The writer sends 100 rows a batch into a buffer that holds 1,000 rows.",
          reasoning:
            "When the buffer is full, the write call blocks. The writer slows down by itself and no row is lost. This is backpressure: the limit travels back to the producer.",
        },
        {
          label: "Pull or credits",
          question: "How can a consumer make sure it is never sent too much?",
          example: "A consumer tells the producer: send me 10 more.",
          reasoning:
            "The consumer asks (pull) or grants credits, and the producer sends only that many. Reactive streams work this way: the demand is explicit.",
        },
        {
          label: "TCP window, prefetch",
          question: "Where is backpressure already built in?",
          example: "A slow reader on a TCP connection; a queue consumer with prefetch 10.",
          reasoning:
            "TCP's receive window tells the sender how many bytes fit; a full window stops it. A broker's consumer prefetch limits unacknowledged messages, so a slow consumer is not flooded.",
        },
        {
          label: "Open internet",
          question: "Shoppers flood the public site. Can you apply backpressure?",
          example: "Thousands of browsers and apps you do not control, all pressing buy.",
          reasoning:
            "No. You cannot ask them to wait, and they may retry harder. The edge must <b>shed</b>: refuse some requests with a 503 and Retry-After. Backpressure slows a sender you control; shedding protects you from one you do not.",
        },
      ],
      text: [
        "<b>Backpressure</b> is a signal from the slow part to the fast part: wait. Open <b>Worked example</b> and read four cases.",
        "It works when the sender is your own code or a connection with a built-in limit. For the public internet there is no one to signal, so the edge sheds instead.",
      ],
      learned: 3,
      metrics: { load: ["Signal the sender"], goodput: ["No loss"], risk: ["Public callers"] },
    }),
    base({
      short: "Shed and degrade",
      tag: "TECHNIQUE",
      title: "Drop recommendations so checkout survives",
      sim: SHED_SIM,
      text: [
        "The sale sends 150/s: <b>checkout 60</b>, <b>browse 40</b>, <b>recommendations 50</b>, into 100/s. With no switch on, all 150 share one queue and answer in about 5,000 ms, too late (illustrative).",
        "Switch on <b>Shed by priority at the edge</b>. It decides before the queue: checkout and browse fill the 100/s, and recommendations get a fast 503 with Retry-After. Shed when <b>queue wait or utilisation</b> climbs, not CPU alone: CPU can look fine while the queue is long.",
        "Then try <b>Kill switch: recommendations off</b> and <b>Degrade more: stale catalogue, small pages</b>. The cost is older prices and plainer pages.",
      ],
      learned: 4,
      metrics: { load: ["150 /s in"], goodput: ["100 /s kept"], risk: ["Wrong priorities"] },
      note: {
        type: "tip",
        title: "Plan headroom",
        text: "Running at 100% leaves no room for a spike. Aim for steady load well below capacity, and let a kill switch give you more.",
      },
    }),
    base({
      short: "Retry storm",
      tag: "TECHNIQUE",
      title: "The sale is over, but the site stays down",
      sim: STORM_SIM,
      text: [
        "Press the arrow through 7 frames. Load falls from 150/s to 80/s, but timed-out requests retry once: <b>80 + 80 = 160/s</b>, above 100/s. The failure feeds itself.",
        "Recover in order: <b>shed retries</b> (503 with Retry-After, a retry budget), use <b>jittered backoff</b>, <b>drop the queue</b> of dead requests, then <b>restore</b> features step by step. Test it before the sale.",
      ],
      learned: 5,
      metrics: { load: ["160 /s total"], goodput: ["Stays low"], risk: ["Retry storm"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "What do you do in each overload?",
      compare: {
        subject: "The shop",
        question: "Who sends the load, and which signal tells you to act?",
        cases: [
          {
            title: "Checkout overload",
            signal: "Queue wait over 1 s",
            bestFit: "Bounded queue + priority shedding at the edge",
            situation: "Sale traffic is 150/s against 100/s and checkout starts to slow.",
            rationale:
              "Refuse recommendations first and keep the queue short. Accept that some shoppers get a 503 or an empty panel.",
            reconsider: "If load stays high for hours, add capacity: the lag of autoscaling is the reason shedding exists.",
            exchange: exchanges.bounded,
          },
          {
            title: "Recommendations slow",
            signal: "Its latency climbs",
            bestFit: "Kill switch, degrade the panel",
            situation: "The recommendations service answers in seconds and drags down the pages that call it.",
            rationale:
              "Turn it off at the source and show a blank or cached panel. Agree in advance who can flip it (the on-call engineer, through a feature flag with no deploy). Accept less personal pages until it recovers.",
            reconsider: "If recommendations drive most of the revenue, protect it and degrade something else.",
          },
          {
            title: "Export batch flooding",
            signal: "Buffer fills, writes wait",
            bestFit: "Backpressure with a bounded buffer",
            situation: "Your own nightly export writes into the order store while the sale runs.",
            rationale: "The sender is your code, so slow it. Accept a slower export; nothing is lost.",
            reconsider: "If the export has a hard deadline, give it a reserved share instead of letting it run free.",
            exchange: exchanges.buffer,
          },
          {
            title: "Public API spike",
            signal: "Utilisation and queue wait at the edge",
            bestFit: "Shed at the edge, 503 + Retry-After",
            situation: "A partner or a crowd sends far more than you planned.",
            rationale:
              "Callers cannot be slowed by a signal, so the edge refuses. Accept lost requests; the Retry-After header tells good clients when to return.",
            reconsider: "If one caller is the problem, apply a per-caller limit before shedding everyone.",
            exchange: exchanges.edge503,
          },
        ],
      },
      text: [
        "Pick by <b>who is sending</b> and <b>what you are willing to lose</b>. Select each situation and say the cost you accept.",
        "Overload is a choice made in advance, so write the priorities down before the sale.",
      ],
      learned: 5,
      metrics: { load: ["Fit the sender"], goodput: ["Protect checkout"], risk: ["Name the cost"] },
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
            "At 150/s into 100/s the queue gained 50 a second, wait passed 3.0 s at 6 s, and goodput hit 0 at 9 s while workers stayed 100% busy (illustrative).",
          reasoning:
            "A bigger queue turns errors into timeouts. A cap of 200 kept the wait at 2.0 s and refused 50/s, so goodput stayed at 100/s.",
        },
        {
          label: "Decision",
          question: "What would you build?",
          example: "A shop with checkout, browse and recommendations on one service.",
          reasoning:
            "Shed at the edge, before queueing, by priority: checkout first, recommendations first to go with a 503 and Retry-After. Bound every queue, drop expired requests, and keep kill switches and a stale-cache fallback ready. Plan headroom below 100%.",
        },
        {
          label: "Change the choice",
          question: "What if load drops but the site stays down?",
          example: "Load falls to 80/s, but timed-out requests retry: 80 + 80 = 160/s (illustrative).",
          reasoning:
            "That is a retry storm and metastable failure. Shed retries, use jittered backoff, drop the queue, then restore. Test it with a load test at 1.5x capacity; the goal is that checkout goodput stays at 100%.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“When arrival is above service rate the queue and wait grow, and past the client timeout goodput falls to zero. So I bound queues, drop what is expired, and shed low-priority work at the edge with a fast 503 and Retry-After, using queue wait or utilisation as the signal.”",
          reasoning:
            "Add: “Backpressure works for senders I control; for the public I shed. Kill switches turn off recommendations, and I cap retries and test at 1.5x capacity.” Next: Auto Scaling & Elasticity, Observability: Logging, Metrics & Distributed Tracing.",
        },
      ],
      text: [
        "“Above capacity the queue grows and wait passes the timeout, so goodput collapses. I bound queues, drop expired requests, and shed low-priority work at the edge with a 503 and Retry-After.”",
        "“Backpressure for senders I control, shedding for the public, kill switches for features. I cap retries and load-test at 1.5x capacity until checkout goodput stays at 100%.”",
      ],
      learned: 5,
      metrics: { load: ["1.5x capacity"], goodput: ["Checkout 100%"], risk: ["Retry storm"] },
    }),
  ],
};
