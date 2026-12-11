import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Message Queues & Asynchronous Processing (CMP019). The candidate leaves able to say why work goes on a queue and how workers share it,
 * follow one message through deliver, hide, crash, timeout and redelivery, explain at-least-once plus idempotency, retry with
 * backoff and a dead-letter queue, read queue depth and age as the scaling signal, and decide when a queue fits.
 * Engines per step: 1 diagram + focus · 2 PrepSim trace · 3 PrepSim trace · 4 Board columns · 5 PrepSim live · 6 PrepSim live · 7 Board pick · 8 Board flip.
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

export const messageQueuesLesson: Lesson = {
  slug: "message-queues-async-processing",
  title: "Message Queues & Asynchronous Processing",
  subtitle:
    "Reply now, finish later: how workers share jobs, survive crashes and duplicates, and when a queue is the right call.",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "user", label: "User", shape: "laptop", color: "client", u: 0, v: 9 },
    { id: "app", label: "Web app", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    {
      id: "job",
      label: "Slow job",
      sub: "3 s, illustrative",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 4,
      v: 0,
      size: 1.0,
    },
    { id: "queue", label: "Queue", sub: "messages", shape: "queue", color: "lb", u: 4, v: 4, size: 1.0 },
    { id: "w1", label: "Worker 1", shape: "hex", color: "server", icon: "server", u: 11.75, v: 4.25, size: 0.85 },
    { id: "w2", label: "Worker 2", shape: "hex", color: "server", icon: "server", u: 9.25, v: 6.75, size: 0.85 },
    { id: "w3", label: "Worker 3", shape: "hex", color: "server", icon: "server", u: 6.75, v: 9.25, size: 0.85 },
  ],
  links: [
    { a: "user", b: "app" },
    { a: "app", b: "job" },
    { a: "app", b: "queue" },
    { a: "queue", b: "w1", via: [[4, 1]] },
    { a: "queue", b: "w2", via: [[4, 3]] },
    { a: "queue", b: "w3", via: [[4, 5]] },
  ],
  metricsSpec: [{ id: "wait", label: "User waits", icon: "timer" }],
  learn: [
    "Say why work goes on a queue and how competing workers share it",
    "Follow one message: deliver, hide, crash, timeout, redelivery, ack",
    "Explain at-least-once delivery and the idempotent consumer that fixes duplicates",
    "Retry with backoff and jitter, cap attempts, and dead-letter poison messages",
    "Use queue depth and message age to scale workers, and name the limits",
    "Decide when a queue fits and name the cost you accept",
  ],
  steps: [
    base({
      short: "Why queue",
      tag: "PROBLEM",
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
        "Tap the four stages. Real brokers: SQS, RabbitMQ, Redis job queues; Kafka as a log is a separate topic.",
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
            badges: { w1: { text: "10/s max", tone: "bad" }, queue: { text: "backlog keeps growing", tone: "bad" } },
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
              { from: "queue", to: "w1", kind: "request", count: 1, speed: 0.4 },
              { from: "queue", to: "w2", kind: "request", count: 1, speed: 0.4 },
              { from: "queue", to: "w3", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { queue: { text: "backlog drains, one worker per message", tone: "good" } },
            metrics: { wait: ["drains", "good"] },
          },
          text: "Three workers handle 30/s against 20/s arriving. Each message goes to one worker, and the backlog drains.",
        },
      ],
    }),
    base({
      short: "Lifecycle",
      tag: "TECHNIQUE",
      title: "What if a worker dies mid-message?",
      text: [
        "Follow <code>msg-42</code> through <b>7 frames</b>. Press the arrow to step. The queue does not delete a message when it hands it out. It <b>hides</b> it for a visibility timeout and waits for an <b>ack</b>.",
        "If the worker crashes, no ack arrives. When the timeout expires (illustrative 30 s) the message becomes visible again and another worker gets it.",
        "Set the timeout <b>longer than the job</b>, and ack only after success.",
      ],
      learned: 2,
      sim: LIFECYCLE_SIM,
    }),
    base({
      short: "Duplicates",
      tag: "TECHNIQUE",
      title: "Delivered twice, charged twice?",
      text: [
        "<b>6 frames</b>, press the arrow. Redelivery means a queue gives <b>at-least-once</b> delivery: a message may arrive twice. The risk is a naive worker that repeats the effect.",
        "The fix is an <b>idempotent consumer</b>. It keeps a store of processed message or idempotency keys and skips a key it has seen.",
        "<b>Exactly-once</b> is not a default. It is at-least-once plus idempotency.",
      ],
      learned: 3,
      sim: DUPLICATE_SIM,
    }),
    base({
      short: "Retries",
      tag: "TECHNIQUE",
      title: "Retry how, and when to give up?",
      text: [
        "Retry only <b>transient</b> errors, such as a timeout. A <b>poison message</b>, such as bad data, never succeeds, so retrying forever only blocks capacity.",
        "Reveal each row and say it out loud. A DLQ only <b>parks</b> the failure. Someone must alert, inspect, fix and redrive it.",
      ],
      learned: 4,
      board: {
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
      },
    }),
    base({
      short: "Failure sim",
      tag: "SOLUTION",
      title: "Watch a poison message and a retry storm",
      text: [
        "Live sim, all numbers illustrative. Try the switches: <b>Healthy</b>, <b>Poison, no cap, no DLQ</b>, <b>Poison, cap 3, DLQ on</b>, <b>Outage, immediate retry</b>, <b>Outage, backoff + jitter</b>.",
        "Read the counters: <b>Successful</b>, <b>Retries sent</b>, <b>Queue depth</b> and <b>DLQ count</b>. With no cap, one bad message blocks the queue. The DLQ isolates it. Backoff cuts retry load during an outage.",
      ],
      learned: 4,
      sim: FAILURE_SIM,
    }),
    base({
      short: "Scale signal",
      tag: "SOLUTION",
      title: "When to add workers, and when not to",
      text: [
        "Live sim, all numbers illustrative. Each worker does 10/s. Try <b>15/s, 2 workers</b>, <b>40/s spike, 2 workers</b>, <b>40/s, autoscale (3 workers yet)</b>, <b>40/s, 6 workers</b> and <b>40/s, 6 workers, DB limit 30/s</b>.",
        "Read <b>Queue depth</b>, <b>Message age</b> and <b>Processed on time</b>. Rising depth and age mean add workers. Autoscale reacts after a delay.",
        "Limits: more workers do <b>not preserve ordering</b> (kafka-event-streaming covers ordered logs) and can overload a downstream database (backpressure-load-shedding, later).",
      ],
      learned: 5,
      sim: SCALE_SIM,
    }),
    base({
      short: "Decide",
      tag: "TECHNIQUE",
      title: "Queue, call or pub/sub?",
      text: [
        "Pick a scenario, choose, then read the cost. A queue fits work that is <b>slow, retryable or bursty</b> and where the user needs accepted, not done.",
        "Every choice has a price: later completion, duplicates to handle and one more system to run.",
      ],
      learned: 5,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "resize",
            label: "Image resize after upload",
            rows: [
              ["Tempting", "Resize inside the upload request", "bad"],
              ["Better", "Enqueue a resize job, reply at once", "good"],
              ["Cost accepted", "The thumbnail appears later, and the job may run twice"],
            ],
            verdict:
              "Slow, retryable work should not block the user. A queue absorbs bursts. Cost: eventual completion and duplicates.",
          },
          {
            id: "price",
            label: "User needs a price check now",
            rows: [
              ["Tempting", "Enqueue a price job and poll", "bad"],
              ["Better", "A direct synchronous call", "good"],
              ["Cost accepted", "The caller fails if pricing is down"],
            ],
            verdict: "The user needs an answer in this request. A queue adds delay. A direct call costs coupling to pricing.",
          },
          {
            id: "fanout",
            label: "Order fans out to email, analytics, inventory",
            rows: [
              ["Tempting", "One shared queue, workers compete", "bad"],
              ["Better", "Pub/sub: a copy for every subscriber", "good"],
              ["Cost accepted", "Eventual consistency and duplicates in each consumer"],
            ],
            verdict: "Each consumer needs every order. A queue gives each message to one worker only. See event-driven-pub-sub.",
          },
          {
            id: "report",
            label: "Nightly report job",
            rows: [
              ["Tempting", "Run it in a user's request", "bad"],
              ["Better", "Scheduler enqueues jobs, workers run them", "good"],
              ["Cost accepted", "Results land later, and failures need alerts and retries"],
            ],
            verdict:
              "Slow work with no user waiting suits workers. Retries and a DLQ handle failures, at the cost of operating them.",
          },
          {
            id: "payment",
            label: "Payment that must not run twice",
            rows: [
              ["Tempting", "Trust the queue to deliver exactly once", "bad"],
              ["Better", "Queue plus an idempotency key per payment", "good"],
              ["Cost accepted", "A processed-keys store and extra lookups per message"],
            ],
            verdict: "Delivery is at-least-once, so duplicates happen. The consumer must skip a seen key.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        'Tap each card to turn it. The 30-second answer: <b>"A queue lets the app reply at once while workers do slow, retryable work. Each message goes to one worker, and more workers drain it faster. It is at-least-once, so consumers are idempotent. I retry transient errors with backoff and jitter, cap attempts and dead-letter poison messages. I scale on queue depth and age. The cost: the user is accepted, not done."</b>',
        "Next topics: kafka-event-streaming and backpressure-load-shedding.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Message lifecycle",
            sub: "deliver to ack",
            back: "Deliver and hide, process, ack after success, delete. A crash means no ack, so it reappears after the visibility timeout.",
          },
          {
            id: "f2",
            text: "2. At-least-once",
            sub: "duplicates",
            back: "A lost ack means redelivery. Make consumers idempotent with a message key. Exactly-once is at-least-once plus idempotency.",
          },
          {
            id: "f3",
            text: "3. Retries",
            sub: "backoff and cap",
            back: "Retry transient errors only. Use exponential backoff with jitter and a maximum attempts cap. Immediate retry amplifies load.",
          },
          {
            id: "f4",
            text: "4. Dead-letter queue",
            sub: "poison messages",
            back: "After max attempts, park the message. A DLQ only parks: alert on it, inspect, fix, then redrive.",
          },
          {
            id: "f5",
            text: "5. Depth and age",
            sub: "scaling signal",
            back: "Rising queue depth and oldest message age mean add workers. Limits: no ordering and the downstream database.",
          },
          {
            id: "f6",
            text: "6. Queue vs pub/sub",
            sub: "share or copy",
            back: "A queue gives each message to one worker. Pub/sub gives every subscriber a copy. The cost: accepted, not done.",
          },
        ],
      },
    }),
  ],
};
