import type { ExchangeDiagram, Lesson, LessonBoard, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Message Queues & Asynchronous Processing (CMP019). The candidate leaves able to say why work goes on a queue and how workers share it,
 * follow one message through deliver, hide, crash, timeout and redelivery, explain at-least-once plus idempotency, retry with
 * backoff and a dead-letter queue, read queue depth and age as the scaling signal, and decide when a queue fits.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (competing workers is the lesson) · 3 simChapters (trace, trace) ·
 * 4 exchanges + columns · 5 simChapters (live, live) · 6 PrepCompare · 7 exchanges + explain recap.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 1 numbers: arrival and per-worker rate in messages per second, inline job and reply times. The check recomputes the drain. */
export const QUEUE_MODEL = { inlineSec: 3, replyMs: 20, arrivalPerSec: 20, perWorkerPerSec: 10, workers: 3 } as const;

/** Step 2: one message, one crash. The check asserts the stage order, the hidden frame and the final delete. */
export const LIFECYCLE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One message, one crash (illustrative 30 s timeout)",
  pace: 2.6,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "msg", label: "Message msg-42", text: true },
    { id: "worker", label: "Worker", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Enqueue", msg: "visible, waiting", worker: "A and B idle" },
      hot: "msg",
      note: "<b>Enqueue</b>: the app adds <code>msg-42</code> to the queue. Status: <b>visible</b>, so any idle worker may take it.",
    },
    {
      vars: { stage: "2 Deliver and hide", msg: "hidden, in flight", worker: "A holds it" },
      hot: "msg",
      note: "<b>Deliver and hide</b>: worker A receives it and the queue hides it for the <b>visibility timeout</b> (illustrative: 30 s). Worker B cannot see it, so nobody else takes it.",
      tone: "good",
    },
    {
      vars: { stage: "3 Processing", msg: "hidden, in flight", worker: "A processing" },
      hot: "worker",
      note: "<b>Processing</b>: A works on the job. The message is still hidden and not yet deleted. <b>The visibility timeout must be longer than the job</b>, or it reappears while A is still working.",
    },
    {
      vars: { stage: "4 Worker crashes", msg: "hidden, timer running", worker: "A crashed, no ack" },
      hot: "worker",
      note: "<b>Worker crashes</b> before sending an ack. The queue sees no ack, so the message is not deleted. The work is not lost.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Timeout expires", msg: "visible again", worker: "A gone, B idle" },
      hot: "msg",
      note: "<b>Timeout expires</b> (30 s, illustrative): the message becomes <b>visible again</b>. This is how a dead worker's job comes back.",
      tone: "warn",
    },
    {
      vars: { stage: "6 Redelivered", msg: "hidden, delivery 2", worker: "B holds it" },
      hot: "msg",
      note: "<b>Redelivered</b> to worker B and hidden again. This was delivery 2. For a long job, extend or heartbeat the timeout.",
    },
    {
      vars: { stage: "7 Acked and deleted", msg: "deleted", worker: "B acked" },
      hot: "stage",
      note: "<b>Acked and deleted</b>: B finishes and acks <i>after</i> success, so the queue deletes it. Acking on receipt would lose the job in a crash.",
      tone: "good",
    },
  ],
};

/** Step 3: lost ack, duplicate, naive double charge, idempotent skip. The check asserts the charge counts. */
export const DUPLICATE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "A duplicate delivery of pay-9 (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "worker", label: "Worker", text: true },
    { id: "store", label: "Processed keys", text: true },
    { id: "charges", label: "Card charges", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Job done", worker: "A charges, ok", store: "empty", charges: "1 charge" },
      hot: "charges",
      note: "<b>Job done</b>: worker A charges the card for <code>pay-9</code>. One charge so far.",
    },
    {
      vars: { stage: "2 Ack lost", worker: "A: ack lost", store: "empty", charges: "1 charge" },
      hot: "worker",
      note: "<b>Risk: ack lost</b> on the network. The queue cannot tell success from a crash, so it keeps the message. This is <b>at-least-once</b> delivery.",
      tone: "warn",
    },
    {
      vars: { stage: "3 Redelivered", worker: "B gets pay-9 again", store: "empty", charges: "1 charge" },
      hot: "worker",
      note: "<b>Redelivered</b> after the timeout: worker B receives <code>pay-9</code> a second time.",
      tone: "warn",
    },
    {
      vars: { stage: "4 Naive worker", worker: "B charges again", store: "empty", charges: "2 charges, bad" },
      hot: "charges",
      note: "<b>Risk: naive worker</b> does the job again. The customer is charged <b>twice</b>.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Replay: idempotent worker", worker: "B checks the key", store: "pay-9 found", charges: "1 charge" },
      hot: "store",
      note: "<b>Replay with the fix</b>: the same redelivery, now with an idempotent worker. It looks up the message or idempotency key <code>pay-9</code> in a processed-keys store. It is already there.",
      tone: "good",
    },
    {
      vars: { stage: "6 Skip and ack", worker: "B skips, acks", store: "pay-9 found", charges: "1 charge" },
      hot: "charges",
      note: "<b>Skip and ack</b>: B does no work and acks, so the queue deletes it. <b>Exactly-once effect is at-least-once plus idempotency</b>, not a default. How events dedupe is in event-driven-pub-sub.",
      tone: "good",
    },
  ],
};

/** Step 5: failure handling. Weights are percent of messages, illustrative. The check recomputes every counter. */
export const FAILURE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Failures, retries and the dead-letter queue (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 messages",
  nodes: [
    { id: "app", label: "Producer", color: "client" },
    { id: "queue", label: "Queue", color: "lb" },
    { id: "worker", label: "Worker", color: "server" },
    { id: "dlq", label: "Dead-letter queue", color: "db" },
  ],
  paths: [
    { id: "ok", label: "Processed ok", weight: 100, hops: ["app", "queue", "worker"], ms: 50, tone: "good" },
    { id: "retry", label: "Retry sent back to the queue", weight: 0, hops: ["queue", "worker", "queue"], ms: 50, tone: "warn" },
    { id: "stuck", label: "Poison message retried again and again", weight: 0, hops: ["queue", "worker"], ms: 1000, tone: "bad" },
    { id: "waiting", label: "Messages stuck waiting behind it", weight: 0, hops: ["app", "queue"], ms: 1000, tone: "warn" },
    { id: "dlq", label: "Parked in the DLQ after 3 attempts", weight: 0, hops: ["queue", "worker", "dlq"], ms: 50, tone: "warn" },
  ],
  counters: [
    { label: "Successful (%)", value: { path: "ok", as: "pct" } },
    { label: "Retries sent (%)", value: { path: ["retry", "stuck"], as: "pct" }, warnAbove: 30 },
    { label: "Queue depth (% waiting)", value: { path: "waiting", as: "pct" }, warnAbove: 20 },
    { label: "DLQ count (%)", value: { path: "dlq", as: "pct" } },
  ],
  switches: [
    {
      id: "healthy",
      label: "Healthy",
      weights: { ok: 100, retry: 0, stuck: 0, waiting: 0, dlq: 0 },
      note: "No failures. <b>100%</b> successful, no retries, queue depth <b>0%</b>.",
    },
    {
      id: "poisonNoCap",
      label: "Poison, no cap, no DLQ",
      weights: { ok: 10, retry: 0, stuck: 50, waiting: 40, dlq: 0 },
      note: "Poison messages never succeed and are retried forever. They eat worker capacity (and block a FIFO queue). Retries <b>50%</b>, queue depth <b>40%</b>, only <b>10%</b> successful.",
    },
    {
      id: "poisonDlq",
      label: "Poison, cap 3, DLQ on",
      weights: { ok: 88, retry: 8, stuck: 0, waiting: 0, dlq: 4 },
      note: "After 3 attempts the bad message is parked. DLQ count <b>4%</b>, retries only <b>8%</b>, queue depth <b>0%</b>, <b>88%</b> successful. Alert, inspect, then redrive after a fix.",
    },
    {
      id: "outageImmediate",
      label: "Outage, immediate retry",
      weights: { ok: 20, retry: 70, stuck: 0, waiting: 10, dlq: 0 },
      note: "A transient outage and instant retries: retries <b>70%</b>. The retry storm hammers the struggling dependency. Only <b>20%</b> successful.",
    },
    {
      id: "outageBackoff",
      label: "Outage, backoff + jitter",
      weights: { ok: 60, retry: 25, stuck: 0, waiting: 15, dlq: 0 },
      note: "Same outage with exponential backoff and jitter: retries <b>25%</b>, <b>60%</b> successful. The dependency gets room to recover.",
    },
  ],
};

/** Step 6: the scaling signal. Weights are percent of messages, illustrative. The check recomputes depth and age from the model. */
export const SCALE_MODEL = { perWorkerPerSec: 10, lowRate: 15, spikeRate: 40, autoscaleWorkers: 3, dbLimitPerSec: 30 } as const;

export const SCALE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Queue depth and message age as the scaling signal (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 messages",
  nodes: [
    { id: "app", label: "Producer", color: "client" },
    { id: "queue", label: "Queue", color: "lb" },
    { id: "workers", label: "Workers", color: "server" },
    { id: "db", label: "Database", color: "db" },
  ],
  paths: [
    { id: "served", label: "Processed on time", weight: 100, hops: ["queue", "workers", "db"], ms: 100, tone: "good" },
    { id: "waiting", label: "Waiting in the queue", weight: 0, hops: ["app", "queue"], ms: 8000, tone: "warn" },
    { id: "dbSlow", label: "Database overloaded, writes time out", weight: 0, hops: ["workers", "db"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Queue depth (% waiting)", value: { path: "waiting", as: "pct" }, warnAbove: 20 },
    { label: "Message age (avg ms)", value: "avg", warnAbove: 1000 },
    { label: "Processed on time (%)", value: { path: "served", as: "pct" } },
  ],
  switches: [
    {
      id: "low2",
      label: "15/s, 2 workers",
      weights: { served: 100, waiting: 0, dbSlow: 0 },
      note: "Arrivals <b>15/s</b> are under capacity (<b>20/s</b>). Depth <b>0%</b>, age <b>100 ms</b>.",
    },
    {
      id: "spike2",
      label: "40/s spike, 2 workers",
      weights: { served: 50, waiting: 50, dbSlow: 0 },
      note: "Arrivals <b>40/s</b> against <b>20/s</b> of capacity. Depth <b>50%</b> and message age <b>4,050 ms</b> keep rising. Add workers.",
    },
    {
      id: "autoscale",
      label: "40/s, autoscale (3 workers yet)",
      weights: { served: 75, waiting: 25, dbSlow: 0 },
      note: "Autoscale reacts after a delay: only <b>3 workers</b> are up (<b>30/s</b>). Depth <b>25%</b>, age <b>2,075 ms</b>, still rising until more workers start.",
    },
    {
      id: "spike6",
      label: "40/s, 6 workers",
      weights: { served: 100, waiting: 0, dbSlow: 0 },
      note: "Capacity <b>60/s</b> beats <b>40/s</b>. Depth <b>0%</b>, age back to <b>100 ms</b>. The backlog drains.",
    },
    {
      id: "dbLimit",
      label: "40/s, 6 workers, DB limit 30/s",
      weights: { served: 75, waiting: 0, dbSlow: 25 },
      note: "The queue is empty but the database only takes <b>30/s</b>. <b>25%</b> of writes time out, age <b>825 ms</b>. More workers can overload it.",
    },
  ],
};

/** Message diagrams reused across steps: the shop's upload and payment jobs. */
const exchanges = {
  enqueue: {
    name: "Enqueue and reply",
    caller: "Web app",
    service: "Queue",
    messages: [
      { direction: "send", label: "ResizeImage · photo 42" },
      { direction: "receive", label: "Stored · app replies 202 Accepted with job id in about 20 ms" },
    ],
    takeaway: "The user hears “accepted”, not “done”. A worker resizes the photo later and the client polls or is notified.",
  },
  ack: {
    name: "Deliver and ack",
    caller: "Queue",
    service: "Worker 2",
    messages: [
      { direction: "send", label: "msg-42 · hidden for 30 s while Worker 2 works" },
      { direction: "receive", label: "Ack after success · queue deletes msg-42" },
    ],
    takeaway: "No ack before the timeout means the message reappears for another worker. That is why delivery is at least once.",
  },
  backoff: {
    name: "Retry with backoff",
    caller: "Worker",
    service: "Payments API (down)",
    messages: [
      { direction: "send", label: "Attempt 1 fails · wait 1 s ± jitter" },
      { direction: "send", label: "Attempt 2 fails · wait 2 s ± jitter" },
      { direction: "receive", label: "Attempt 3 succeeds after the outage clears" },
    ],
    takeaway: "Waiting longer each time, with randomness, gives the dependency room to recover instead of a retry storm.",
  },
  dlq: {
    name: "Dead-letter",
    caller: "Worker",
    service: "Dead-letter queue",
    messages: [
      { direction: "send", label: "msg-77 failed 3 times · bad image data" },
      { direction: "receive", label: "Parked · alert fires, someone inspects, fixes and redrives" },
    ],
    takeaway: "A poison message never succeeds. Cap attempts and park it so it stops eating worker capacity.",
  },
  idem: {
    name: "Idempotent worker",
    caller: "Queue (redelivery)",
    service: "Payment worker",
    messages: [
      { direction: "send", label: "Charge pay-9 · second delivery" },
      { direction: "receive", label: "pay-9 already processed · skip, ack, one charge only" },
    ],
    takeaway: "Exactly-once is not a default. It is at-least-once delivery plus a consumer that skips keys it has seen.",
  },
  call: {
    name: "Direct call",
    caller: "Cart",
    service: "Pricing",
    messages: [
      { direction: "send", label: "GetPrice · sku 42" },
      { direction: "receive", label: "₹1,200 · shown in the same request" },
    ],
    takeaway: "The user needs this answer now. A queue would only add delay.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: reply now, workers finish later",
    wide: true,
    topology: {
      width: 660,
      height: 220,
      nodes: [
        [55, 55, "User"],
        [205, 55, "Web app", "202 in 20 ms"],
        [385, 55, "Queue", "depth + age"],
        [570, 55, "Workers ×3", "idempotent"],
        [385, 170, "Dead-letter", "alert + redrive"],
        [570, 170, "Database", "limit 30/s"],
      ],
      edges: [
        [0, 1, "upload"],
        [1, 2, "enqueue"],
        [2, 3, "deliver"],
        [3, 5, "write"],
        [2, 4, "after 3 tries", true],
      ],
      description:
        "The web app enqueues the job and replies 202 at once. Three idempotent workers take messages from the queue and write to the database. Messages that fail three times go to a dead-letter queue that alerts someone.",
    },
    takeaway: "Scale workers on queue depth and age, up to the database's limit. The user is accepted, not done.",
  },
  {
    name: "Worker crash",
    topology: {
      nodes: [
        [65, 40, "Queue"],
        [282, 40, "Worker 2", "crashes"],
        [282, 135, "Worker 3", "gets it again"],
      ],
      edges: [
        [0, 1, "msg-42, hidden"],
        [0, 2, "no ack → redeliver", true],
      ],
      description:
        "The queue hides msg-42 while Worker 2 works. Worker 2 crashes before acking, so after the timeout the message goes to Worker 3.",
    },
    takeaway: "Ack only after success, with a visibility timeout longer than the job.",
  },
  {
    name: "Idempotent payment",
    topology: {
      nodes: [
        [65, 40, "Queue"],
        [282, 40, "Pay worker"],
        [282, 135, "Processed keys"],
      ],
      edges: [
        [0, 1, "pay-9 twice"],
        [1, 2, "seen → skip"],
      ],
      description: "The queue delivers pay-9 twice; the payment worker finds the key already processed and skips it.",
    },
    takeaway: "Exactly-once is at-least-once delivery plus a consumer that skips keys it has seen.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Make the user wait, or reply now?",
  overview: {
    title: "Which work should leave the request?",
    context:
      "A shopper uploads a product photo. Resizing takes about three seconds, sale traffic arrives in bursts, and the payment step must never run twice. Ask whether the user needs the result now, whether the work can be retried, and how many services need to hear about it.",
    options: [
      {
        name: "Inline",
        interaction: "The web app does the work before replying.",
        useWhen: "The work is fast and the user needs the result now.",
        poorFit: "Slow, bursty or retryable work.",
        example: "The upload request resizes the photo, so the shopper waits about 3 seconds (illustrative).",
        benefit: "Simple, and the result is ready when the reply arrives.",
        cost: "The user waits, and a burst ties up web servers.",
        limitation: "If the work fails, the whole request fails.",
      },
      {
        name: "Work queue",
        interaction: "Enqueue a job; competing workers each take one message.",
        useWhen: "Slow, retryable or bursty work where “accepted” is enough.",
        poorFit: "The caller needs the answer before continuing.",
        example: "The app enqueues ResizeImage and replies in about 20 ms; one of three workers resizes it.",
        benefit: "Fast replies, bursts absorbed, and workers scale on their own.",
        cost: "Eventual completion, duplicates to handle and a queue to operate.",
        limitation: "Adding workers does not keep messages in order.",
      },
      {
        name: "Pub/sub topic",
        interaction: "Every subscriber gets its own copy.",
        useWhen: "Several different services react to one fact.",
        poorFit: "One pool of workers sharing jobs.",
        example: "OrderPlaced goes to Email, Inventory and Analytics, one copy each.",
        benefit: "The producer does not know its consumers.",
        cost: "Each consumer handles its own lag and duplicates.",
        limitation: "Workers in one pool would each do the same job.",
      },
    ],
    stages: [
      { label: "Why queue", summary: "Reply now; workers do slow work later." },
      { label: "Delivery", summary: "Hide, ack, redeliver: at least once." },
      { label: "Failures", summary: "Backoff for blips, DLQ for poison." },
      { label: "Scaling", summary: "Depth and age say when to add workers." },
    ],
    comparisons: [
      {
        label: "Does the user need it now?",
        question: "Is “accepted” good enough for this work?",
        cases: [
          {
            situation: "A shopper uploads a photo; the thumbnail can appear a few seconds later.",
            choice: "Enqueue a resize job",
            path: ["Upload", "Queue", "One of 3 workers"],
            benefit: "The upload returns in about 20 ms and bursts wait in the queue.",
            cost: "The thumbnail appears later, and the job may run twice.",
          },
          {
            situation: "The cart must show the price before the shopper pays.",
            choice: "Direct call",
            path: ["Cart", "Pricing", "Price in the reply"],
            benefit: "The answer arrives in the same request.",
            cost: "The cart fails or slows when Pricing does.",
          },
        ],
        exercise: {
          prompt:
            "Charging the card moves to a queue so checkout can reply fast. A worker crashes after charging but before its ack. What do you need?",
          choices: [
            {
              label: "An idempotency key per payment",
              consequence:
                "The redelivered message finds pay-9 already processed and is skipped. One charge, at the cost of a processed-keys store.",
            },
            {
              label: "Trust the queue’s delivery",
              consequence: "The message reappears after the timeout and another worker charges the card again.",
            },
            { label: "Never retry payments", consequence: "No double charge, but a payment lost to a crash is never completed." },
          ],
        },
      },
    ],
  },
  text: [
    "<b>Inline</b>, the web app does the slow job before it replies. A <b>queue</b> lets it enqueue the job and reply at once while <b>workers</b> do the work later.",
    "Compare the three options, then decide what a payment queue needs. Real brokers: SQS, RabbitMQ, Redis job queues.",
  ],
  metrics: { wait: ["3 s or 20 ms"], depth: ["—"], risk: ["Who needs it now?"] },
  learned: 0,
});

const RETRY_BOARD: LessonBoard = {
  mode: "columns",
  prompt: "Three ways to handle a failure, four questions",
  columns: [
    { id: "imm", label: "Immediate retry" },
    { id: "back", label: "Backoff + jitter" },
    { id: "dlq", label: "DLQ after max attempts" },
  ],
  cards: [
    { id: "i1", text: "Retry again straight away", col: "imm" },
    { id: "i2", text: "A blip that clears instantly", col: "imm" },
    { id: "i3", text: "Retry storm on a weak dependency", col: "imm" },
    { id: "i4", text: "Needs a cap on attempts", col: "imm" },
    { id: "b1", text: "Wait longer each time, add randomness", col: "back" },
    { id: "b2", text: "Outages that need time to recover", col: "back" },
    { id: "b3", text: "Slower to finish, still capped", col: "back" },
    { id: "b4", text: "Pair with max attempts and a DLQ", col: "back" },
    { id: "d1", text: "Park the message after N attempts", col: "dlq" },
    { id: "d2", text: "Poison messages that never succeed", col: "dlq" },
    { id: "d3", text: "Parked work waits for a human", col: "dlq" },
    { id: "d4", text: "Alert, inspect, redrive after a fix", col: "dlq" },
  ],
  compare: {
    rows: ["What it does", "When it helps", "Risk", "Pair it with"],
    reveal: true,
    guided: true,
    notes: [
      "Immediate retries at once. Backoff waits longer each time, with jitter so workers do not retry together. The DLQ stops retrying.",
      "Immediate suits instant blips, backoff suits outages, the DLQ suits permanent failures.",
      "Immediate amplifies load. Backoff delays completion. A DLQ parks work nobody may look at.",
      "Always cap attempts. Alert on DLQ depth, inspect, fix, then redrive.",
    ],
    summary: {
      title: "Say which one",
      points: [
        "Transient error: backoff with jitter, capped.",
        "Poison message: cap, then dead-letter. Never retry forever.",
        "A DLQ needs an alert and a redrive plan, or it is a graveyard.",
      ],
    },
  },
};

export const messageQueuesLesson: Lesson = {
  slug: "message-queues-async-processing",
  title: "Message Queues & Asynchronous Processing",
  subtitle:
    "Reply now, finish later: how workers share jobs, survive crashes and duplicates, and when a queue is the right call.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "user", label: "User", shape: "laptop", color: "client", u: -7, v: 4 },
    { id: "app", label: "Web app", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    {
      id: "job",
      label: "Slow job",
      sub: "3 s, illustrative",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 7,
      v: 4,
      size: 1.0,
    },
    { id: "queue", label: "Queue", sub: "messages", shape: "queue", color: "lb", u: 7, v: 4, size: 1.0 },
    { id: "w1", label: "Worker 1", shape: "hex", color: "server", icon: "server", u: 17, v: 4, size: 0.85 },
    { id: "w2", label: "Worker 2", shape: "hex", color: "server", icon: "server", u: 17, v: -2, size: 0.85 },
    { id: "w3", label: "Worker 3", shape: "hex", color: "server", icon: "server", u: 17, v: 10, size: 0.85 },
  ],
  links: [
    { a: "user", b: "app" },
    { a: "app", b: "job" },
    { a: "app", b: "queue" },
    { a: "queue", b: "w1" },
    { a: "queue", b: "w2", branch: true },
    { a: "queue", b: "w3", branch: true },
  ],
  metricsSpec: [
    { id: "wait", label: "User waits", icon: "timer" },
    { id: "depth", label: "Queue", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Say why work goes on a queue and how competing workers share it",
    "Follow one message: deliver, hide, crash, timeout, redelivery, ack",
    "Explain at-least-once delivery and the idempotent consumer that fixes duplicates",
    "Retry with backoff and jitter, cap attempts, and dead-letter poison messages",
    "Use queue depth and message age to scale workers, and name the limits",
    "Decide when a queue fits and name the cost you accept",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Why queue",
      tag: "TECHNIQUE",
      title: "Make the user wait, or reply now?",
      show: ["user", "app", "job", "queue", "w1", "w2", "w3"],
      state: { queue: "ghost", w1: "ghost", w2: "ghost", w3: "ghost" },
      flows: [
        { from: "user", to: "app", kind: "request", count: 1, speed: 0.4 },
        { from: "app", to: "job", kind: "slow", count: 1, speed: 0.4 },
      ],
      badges: { user: { text: "waits 3 s", tone: "bad" }, job: { text: "3 s inline", tone: "warn" } },
      metrics: { wait: ["3 s", "bad"] },
      text: [
        "<b>Inline</b>: the web app does the slow job (illustrative 3 s) before it replies, so the user waits. A <b>queue</b> lets the app enqueue and reply in about 20 ms (illustrative).",
        "<b>Competing consumers</b>: workers pull from the queue and each message goes to <b>exactly one worker</b>. With 20 messages/s arriving and 10/s per worker (illustrative), one worker falls behind. Three workers handle 30/s and drain it.",
        "Tap the four stages and watch one worker fall behind while three drain the queue.",
      ],
      learned: 1,
      focus: [
        {
          id: "inline",
          label: "1 · Inline",
          view: {
            flows: [
              { from: "user", to: "app", kind: "request", count: 1, speed: 0.4 },
              { from: "app", to: "job", kind: "slow", count: 1, speed: 0.4 },
            ],
            badges: { user: { text: "waits 3 s", tone: "bad" }, job: { text: "3 s inline", tone: "warn" } },
            state: { queue: "ghost", w1: "ghost", w2: "ghost", w3: "ghost" },
            metrics: { wait: ["3 s", "bad"] },
          },
          text: "The slow job runs inside the request. The user is stuck for its whole duration.",
        },
        {
          id: "enqueue",
          label: "2 · Enqueue, reply",
          view: {
            state: { job: "ghost", queue: "ok", w1: "ghost", w2: "ghost", w3: "ghost" },
            flows: [
              { from: "user", to: "app", kind: "request", count: 1, speed: 0.4 },
              { from: "app", to: "queue", kind: "request", count: 1, speed: 0.4, label: "enqueue" },
              { from: "app", to: "user", kind: "response", count: 1, speed: 0.4, label: "reply at once" },
            ],
            badges: { app: { text: "20 ms, illustrative", tone: "good" } },
            metrics: { wait: ["20 ms", "good"] },
          },
          text: "The app adds a message and returns. The user is accepted, but the work is not done yet.",
        },
        {
          id: "one",
          label: "3 · One worker",
          view: {
            state: { user: "ghost", job: "ghost", queue: "ok", w1: "ok", w2: "ghost", w3: "ghost" },
            flows: [
              { from: "app", to: "queue", kind: "request", count: 3, speed: 0.4, label: "20/s in" },
              { from: "queue", to: "w1", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { w1: { text: "10/s max", tone: "bad" }, queue: { text: "backlog grows", tone: "bad" } },
            metrics: { wait: ["grows", "bad"] },
          },
          text: "20 in, 10 out per second (illustrative). The backlog grows by 10 every second.",
        },
        {
          id: "three",
          label: "4 · Three workers",
          view: {
            state: { user: "ghost", job: "ghost", queue: "ok", w1: "ok", w2: "ok", w3: "ok" },
            flows: [
              { from: "app", to: "queue", kind: "request", count: 2, speed: 0.4 },
              { from: "queue", to: "w1", kind: "request", count: 1, speed: 0.4 },
              { from: "queue", to: "w2", kind: "request", count: 1, speed: 0.4 },
              { from: "queue", to: "w3", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { queue: { text: "backlog drains", tone: "good" } },
            metrics: { wait: ["drains", "good"] },
          },
          text: "Three workers handle 30/s against 20/s arriving. Each message goes to one worker, and the backlog drains.",
        },
      ],
    }),
    base({
      short: "Delivery",
      tag: "TECHNIQUE",
      title: "A worker dies mid-message, then the message arrives twice",
      simChapters: [
        {
          label: "Worker crashes",
          instruction:
            "Step through 7 frames. The queue hides msg-42 instead of deleting it. Watch what happens when the worker crashes before its ack and the 30 s timeout runs out.",
          sim: LIFECYCLE_SIM,
        },
        {
          label: "Delivered twice",
          instruction:
            "Step through 6 frames. A redelivered payment reaches a naive worker, then the same replay reaches an idempotent worker. Watch the card charges.",
          sim: DUPLICATE_SIM,
        },
      ],
      text: [
        "The queue does not delete a message when it hands it out. It <b>hides</b> it for a visibility timeout and waits for an <b>ack</b>. No ack means redelivery, so delivery is <b>at least once</b>.",
        "Set the timeout longer than the job and ack only after success. Fix duplicates with an <b>idempotent consumer</b> that skips keys it has seen. <b>Exactly-once</b> is at-least-once plus idempotency.",
      ],
      learned: 3,
      metrics: { wait: ["20 ms"], depth: ["Hidden, not deleted"], risk: ["Duplicates"] },
    }),
    base({
      short: "Retries",
      tag: "TECHNIQUE",
      title: "Retry how, and when to give up?",
      exchanges: [exchanges.backoff, exchanges.dlq],
      text: [
        "Retry only <b>transient</b> errors, such as a timeout. A <b>poison message</b>, such as bad data, never succeeds, so retrying forever only blocks capacity.",
        "Open <b>Comparison table</b> and reveal each row. A DLQ only <b>parks</b> the failure: someone must alert, inspect, fix and redrive it.",
      ],
      learned: 4,
      metrics: { wait: ["—"], depth: ["Grows with retries"], risk: ["Retry storms"] },
      board: RETRY_BOARD,
    }),
    base({
      short: "Under load",
      tag: "SOLUTION",
      title: "Poison messages, retry storms and a traffic spike",
      simChapters: [
        {
          label: "Failures",
          instruction:
            "Try Healthy, then Poison, no cap, no DLQ, then Poison, cap 3, DLQ on. Then compare Outage, immediate retry with Outage, backoff + jitter. Watch Successful, Retries sent, Queue depth and DLQ count.",
          sim: FAILURE_SIM,
        },
        {
          label: "Scale signal",
          instruction:
            "Each worker does 10/s. Try in order: 15/s, 2 workers; 40/s spike, 2 workers; 40/s, autoscale (3 workers yet); 40/s, 6 workers; 40/s, 6 workers, DB limit 30/s. Watch Queue depth, Message age and Processed on time.",
          sim: SCALE_SIM,
        },
      ],
      text: [
        "All numbers are <b>illustrative</b>. With no cap, one poison message blocks the queue; a DLQ isolates it. Backoff cuts retry load during an outage.",
        "Rising <b>depth</b> and <b>age</b> mean add workers, and autoscale reacts after a delay. Limits: more workers do <b>not preserve ordering</b> (kafka-event-streaming) and can overload the database (backpressure-load-shedding).",
      ],
      learned: 5,
      metrics: { wait: ["20 ms"], depth: ["The scaling signal"], risk: ["Downstream limits"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Queue, call or pub/sub?",
      compare: {
        subject: "The shop",
        question: "Does anyone need the result now, and who should do the work?",
        cases: [
          {
            title: "Image resize after upload",
            signal: "Slow, retryable, bursty",
            bestFit: "Work queue",
            situation: "Shoppers upload photos in bursts during a sale; thumbnails can appear later.",
            rationale: "Enqueue and reply at once; workers absorb the burst. Accept eventual completion and duplicate jobs.",
            reconsider: "If resizing becomes instant, do it inline and drop the queue.",
            exchange: exchanges.enqueue,
          },
          {
            title: "Price check now",
            signal: "Caller needs the answer",
            bestFit: "Direct call",
            situation: "The cart must show the current price before payment.",
            rationale: "A queue adds delay to an answer the user is waiting for. Accept coupling to Pricing.",
            reconsider: "If Pricing is slow, cache prices instead of queueing the request.",
            exchange: exchanges.call,
          },
          {
            title: "Order fans out",
            signal: "Every consumer needs every order",
            bestFit: "Pub/sub topic",
            situation: "Email, Analytics and Inventory each need every OrderPlaced.",
            rationale:
              "A queue gives each message to one worker only. Pub/sub gives each subscriber a copy. See event-driven-pub-sub.",
            reconsider: "Inside one consumer, a queue can still share that consumer’s work among its workers.",
          },
          {
            title: "Payment must not run twice",
            signal: "Duplicates are costly",
            bestFit: "Queue + idempotency key",
            situation: "Checkout queues the charge so it can reply fast.",
            rationale:
              "Delivery is at least once, so the worker must skip a seen key. Accept a processed-keys store and a lookup per message.",
            reconsider: "If the payment provider dedupes by key itself, pass the key through and rely on it.",
            exchange: exchanges.idem,
          },
        ],
      },
      text: [
        "A queue fits work that is <b>slow, retryable or bursty</b> where the user needs “accepted”, not “done”. Select each situation and say the cost.",
        "Every choice has a price: later completion, duplicates to handle and one more system to run.",
      ],
      learned: 6,
      metrics: { wait: ["Fit the need"], depth: ["—"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What did the queue change for the shopper?",
          example:
            "Inline, the upload took about 3 s. With a queue, the app replied in about 20 ms and three workers shared 20 jobs a second (illustrative).",
          reasoning: "The user gets “accepted” at once. The work still has to finish, so watch queue depth and message age.",
        },
        {
          label: "Decision",
          question: "How do you keep it correct?",
          example: "A worker crashed after charging pay-9 but before its ack, and the message came back.",
          reasoning:
            "Ack only after success, set the visibility timeout longer than the job, and make consumers idempotent with a key per message.",
        },
        {
          label: "Change the choice",
          question: "What if a bad message fails forever, or traffic spikes to 40/s?",
          example:
            "With no cap, one poison message took half the retries. With 2 workers at 10/s each, depth and age climbed during the spike.",
          reasoning:
            "Retry transient errors with backoff and jitter, cap attempts, dead-letter poison messages, alert on the DLQ and redrive after a fix. Scale workers on depth and age, up to the database’s limit.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“A queue lets the app reply at once while workers do slow, retryable work. Each message goes to one worker, and more workers drain it faster.”",
          reasoning:
            "Add the costs: “It is at least once, so consumers are idempotent. I use backoff and a DLQ, and scale on depth and age. The user is accepted, not done.” Next: kafka-event-streaming, backpressure-load-shedding.",
        },
      ],
      text: [
        "“A queue lets the app reply at once while workers do slow, retryable work. Each message goes to one worker, and more workers drain it faster. It is at least once, so consumers are idempotent.”",
        "“I retry transient errors with backoff and jitter, cap attempts and dead-letter poison messages. I scale on queue depth and age. The cost: the user is accepted, not done.”",
      ],
      learned: 6,
      metrics: { wait: ["20 ms"], depth: ["Watched"], risk: ["Idempotent consumers"] },
    }),
  ],
};
