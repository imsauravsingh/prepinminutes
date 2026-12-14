import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { asyncQueueWorkflow } from "./workflows/async-queue";
import { syncCallWorkflow } from "./workflows/sync-call";
import { syncCompareWorkflow } from "./workflows/sync-compare";

/*
 * Synchronous vs Asynchronous Communication (FND026). Who waits, and what that does to a system.
 * Engines per step: 1 overview (compare + two workflows + infographic) · 2 diagram + tap targets (sync / async) · 3 diagram
 * · 4 PrepSim live + switches (C slow, C down) · 5 PrepSim trace (queue absorbs a spike and an outage) · 6 columns comparison
 * · 7 diagram (202 + job id) · 8 pick · 9 flip.
 * Numbers: chain of 3 services at 99.9% each = 0.999^3 = 99.7% (independent failures); latency 20 + 30 + 100 ms work + 3 x 10 ms hops = 180 ms.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const UNKNOWN: LessonStep["metrics"] = { wait: ["?", "warn"], total: ["?", "warn"], avail: ["?", "warn"] };
const SYNC: LessonStep["metrics"] = { wait: ["300 ms", "warn"], total: ["300 ms"], avail: ["99.9%", "good"] };
const ASYNC: LessonStep["metrics"] = { wait: ["5 ms", "good"], total: ["300 ms"], avail: ["99.9%", "good"] };
const CHAIN: LessonStep["metrics"] = { wait: ["180 ms", "warn"], total: ["180 ms", "warn"], avail: ["99.7%", "warn"] };
const BUFFERED: LessonStep["metrics"] = { wait: ["5 ms", "good"], total: ["later", "good"], avail: ["99.9%", "good"] };

/** Step 3: A calls B calls C. Exported for the checks. Illustrative numbers. */
export const CHAIN_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Live orders through A → B → C (timeout 3 s)",
  rate: 2.2,
  scale: "1 dot ≈ 100 orders",
  nodes: [
    { id: "user", label: "User", sub: "places order", color: "client" },
    { id: "a", label: "Service A", sub: "orders", color: "server" },
    { id: "b", label: "Service B", sub: "payments", color: "server" },
    { id: "c", label: "Service C", sub: "bank API", color: "db" },
  ],
  paths: [
    { id: "ok", label: "All healthy", weight: 1, hops: ["user", "a", "b", "c"], ms: 180, tone: "good" },
    { id: "slow", label: "C is slow (+2 s)", weight: 0, hops: ["user", "a", "b", "c"], ms: 2180, tone: "warn" },
    { id: "fail", label: "C is down: wait, then time out", weight: 0, hops: ["user", "a", "b", "c"], ms: 3000, tone: "bad" },
  ],
  counters: [
    { label: "Orders answered", value: "total" },
    { label: "Succeeded", value: { path: ["ok", "slow"], as: "pct" } },
    { label: "Failed (timeout)", value: { path: "fail", as: "pct" } },
    { label: "Avg wait", value: "avg", warnAbove: 500 },
  ],
  switches: [
    {
      id: "slow",
      label: "C slow",
      help: "Turn on a problem and watch the counters.",
      weights: { ok: 0, slow: 1, fail: 0 },
      note: "C now takes 2 s longer. Every order still succeeds, but each user waits ~2.2 s, and A and B hold a connection open the whole time. Add traffic and they run out of connections.",
    },
    {
      id: "down",
      label: "C down",
      help: "Turn on a problem and watch the counters.",
      weights: { ok: 0, slow: 0, fail: 1 },
      down: ["c"],
      note: "C does not answer. A and B wait until the 3 s timeout, then the user gets an error. Without a timeout they would wait for ever.",
    },
  ],
};

/** Step 4: a queue between the order service and a worker. Exported for the checks. */
export const QUEUE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "A queue between the order service and the email worker",
  tapeLabel: "Queue (each cell ≈ 500 messages)",
  pace: 3.4,
  vars: [
    { id: "in", label: "Orders in" },
    { id: "ack", label: "Caller waits" },
    { id: "worker", label: "Worker" },
    { id: "depth", label: "Queue depth" },
  ],
  frames: [
    {
      vars: { in: "80 / s", ack: "5 ms", worker: "100 / s", depth: "0" },
      tape: ["", "", "", "", "", "", "", "", "", ""],
      hot: "depth",
      tone: "good",
      note: "Normal day. The order service puts a message on the queue and answers <b>in 5 ms</b>. The worker takes 100 a second and keeps up with 80, so the queue is empty.",
    },
    {
      vars: { in: "400 / s", ack: "5 ms", worker: "100 / s", depth: "3,000" },
      tape: ["m", "m", "m", "m", "m", "m", "", "", "", ""],
      hot: "depth",
      tone: "warn",
      note: "A sale starts: <b>400 orders a second for 10 s</b>. The worker still does 100, so 300 a second pile up: <b>3,000</b> waiting. The caller still waits <b>5 ms</b>: the spike is absorbed.",
    },
    {
      vars: { in: "80 / s", ack: "5 ms", worker: "100 / s", depth: "1,800" },
      tape: ["m", "m", "m", "m", "", "", "", "", "", ""],
      hot: "depth",
      note: "The spike is over. The worker has 20 a second to spare (100 − 80), so the backlog shrinks slowly: <b>1,800</b> left after a minute. Work is done later, not lost.",
    },
    {
      vars: { in: "80 / s", ack: "5 ms", worker: "down", depth: "4,200" },
      tape: ["m", "m", "m", "m", "m", "m", "m", "m", "", ""],
      hot: "worker",
      tone: "bad",
      note: "The worker <b>crashes for 30 s</b>. Orders keep arriving (+2,400) and are still acknowledged in <b>5 ms</b>. The queue holds <b>4,200</b> messages. In a sync call every one of those would have failed.",
    },
    {
      vars: { in: "80 / s", ack: "5 ms", worker: "2 × 100 / s", depth: "0" },
      tape: ["", "", "", "", "", "", "", "", "", ""],
      hot: "depth",
      tone: "good",
      note: "A second worker starts. 200 − 80 = 120 a second drain the backlog: 4,200 ÷ 120 ≈ <b>35 s</b>. Nothing was lost. The queue bought <b>time</b>: it lets caller and worker run at different speeds.",
    },
  ],
};

/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="86" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 47}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1
          ? `<path d="M${i * 115 + 93} 34h20m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>`
          : ""),
    )
    .join("")}</svg>`;

type Chips = [label: string, tip: string][];
/** "What it does" and "how well" for one of the two. */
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

export const SYNC_ASYNC_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "sync-vs-async-communication",
  title: "Synchronous vs Asynchronous Communication",
  panels: [
    lists(
      "blue",
      "SYNC",
      "Synchronous: ask, then wait",
      "Paying for your food order. Tap any chip.",
      {
        words: ["ask", "wait", "answer"],
        chips: [
          ["Sends a request", "Order service asks Payment to charge ₹300."],
          ["Waits", "Nothing moves on until Payment answers or a timeout fires."],
          ["Returns the result", "Paid or declined, straight back to the caller."],
        ],
      },
      {
        words: ["simple", "tied"],
        chips: [
          ["Easy to follow", "One request, one answer, one place to see the error."],
          ["Both must be up", "If Payment is down, this order cannot finish now."],
          ["Waits add up", "Your wait includes every service behind the call."],
          ["Needs a timeout", "Without one, a hung service holds its callers."],
        ],
      },
    ),
    lists(
      "pink",
      "ASYNC",
      "Asynchronous: hand over, move on",
      "The confirmation email and the kitchen ticket.",
      {
        words: ["send", "queue", "work"],
        chips: [
          ["Sends a message", "Order service writes “order 7 paid” to a queue."],
          ["Replies early", "The app shows Order placed once the queue has the message."],
          ["Works later", "A worker sends the email and the kitchen ticket."],
        ],
      },
      {
        words: ["fast", "loose", "later"],
        chips: [
          ["Survives outages", "Messages wait while the worker is down."],
          ["Absorbs spikes", "A dinner rush fills the queue, not your screen."],
          ["Delay", "For a while the email is not sent yet."],
          ["Repeats", "A message can arrive twice, so the job must be safe to repeat."],
          ["More to run", "A queue, retries, a dead-letter queue and alerts."],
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
            { place: "Paying for the order", pick: "Sync", why: "You need yes or no before the food is made." },
            { place: "Login or search", pick: "Sync", why: "The screen is waiting for the answer." },
            { place: "Email and kitchen ticket", pick: "Async", why: "They can follow a few seconds later." },
            { place: "Video processing, reports", pick: "Async", why: "Too slow to keep a request open." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "A long chain of calls", pick: "Not all sync", why: "One slow service stalls every caller." },
            { place: "A result needed now", pick: "Not a queue alone", why: "The caller still needs a way to get the answer." },
            { place: "A call that may hang", pick: "Sync needs a timeout", why: "A timeout does not say if the work happened." },
            { place: "A charge sent twice", pick: "Retry is not enough", why: "Use one order id so it happens only once." },
          ],
        },
      ],
    },
  ],
};

export const syncAsyncLesson: Lesson = {
  slug: "sync-vs-async-communication",
  title: "Synchronous vs Asynchronous Communication",
  subtitle: "Who waits for the answer, and what that does to speed, failures and design.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "client", label: "Customer", sub: "browser", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "a", label: "Service A", sub: "orders", shape: "hex", color: "server", icon: "server", u: 8, v: 4, size: 1.0 },
    { id: "b", label: "Service B", sub: "payments", shape: "hex", color: "server", icon: "server", u: 16, v: 4, size: 1.0 },
    { id: "c", label: "Service C", sub: "bank API", shape: "hex", color: "db", icon: "server", u: 24, v: 4, size: 1.0 },
    { id: "queue", label: "Queue", shape: "queue", count: 4, u: 8, v: -3 },
    { id: "worker", label: "Worker", sub: "does the job", shape: "hex", color: "server", icon: "clock", u: 16, v: -3, size: 0.9 },
    { id: "status", label: "Job status", sub: "pending · done", shape: "cyl", color: "db", icon: "db", u: 24, v: -3, size: 0.9 },
  ],
  links: [
    { a: "client", b: "a" },
    { a: "a", b: "b" },
    { a: "b", b: "c" },
    { a: "a", b: "queue" },
    { a: "queue", b: "worker" },
    { a: "worker", b: "status" },
  ],
  metricsSpec: [
    { id: "wait", label: "Caller waits", icon: "timer" },
    { id: "total", label: "Total work", icon: "activity" },
    { id: "avail", label: "Availability", icon: "heart" },
  ],
  learn: [
    "Say the difference in one sentence: who waits",
    "Show how a chain of sync calls adds latency and multiplies failures",
    "Explain what a queue buys between two services",
    "Choose sync or async from three questions",
    "Name the costs of async and why consumers must be idempotent",
    "Walk through the hybrid design: 202 Accepted, background work, status",
  ],
  steps: [
    base({
      short: "Watch all",
      tag: "PROBLEM",
      title: "Watch sync and async work",
      text: ["Order food. Payment makes you wait. The email and kitchen ticket go on a queue. Watch each one."],
      overview: {
        tone: "light",
        title: "Sync or async: do you wait for the answer?",
        context:
          "You order food. You must know if the payment worked, so you wait. The email and kitchen ticket can follow, so they go on a queue.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", map: syncCompareWorkflow },
          { name: "Synchronous", what: "Call and wait: payment, timeout, retry.", map: syncCallWorkflow },
          { name: "Asynchronous", what: "Queue and worker: email and kitchen ticket.", map: asyncQueueWorkflow },
        ],
        infographic: SYNC_ASYNC_INFOGRAPHIC,
      },
      learned: 1,
    }),
    base({
      short: "Who waits",
      tag: "PROBLEM",
      title: "A customer places an order",
      text: [
        "<b>Synchronous</b>: the caller sends a request and <b>waits</b> for the reply. It can do nothing else until the answer comes.",
        "<b>Asynchronous</b>: the caller sends the request, gets an <b>acknowledgement at once</b> and carries on. The work finishes later.",
        "Tap each one. The work takes the same time in both; only <b>who waits</b> changes. (This is not <code>async/await</code>, which is code inside one program.)",
      ],
      show: ["client", "a"],
      focus: [
        {
          id: "sync",
          label: "Synchronous",
          view: {
            flows: [
              { from: "client", to: "a", kind: "request", count: 1, speed: 0.45, label: "place order" },
              { from: "a", to: "client", kind: "response", count: 1, speed: 0.3, label: "result" },
            ],
            badges: {
              client: { text: "blocked: waiting", tone: "warn", icon: "clock" },
              a: { text: "working: 300 ms", icon: "cpu" },
            },
            metrics: SYNC,
          },
          text: "The customer's request stays open for the whole 300 ms. The reply carries the final result.",
        },
        {
          id: "async",
          label: "Asynchronous",
          view: {
            flows: [
              { from: "client", to: "a", kind: "request", count: 1, speed: 0.45, label: "place order" },
              { from: "a", to: "client", kind: "response", count: 1, speed: 0.9, label: "got it" },
            ],
            badges: {
              client: { text: "free: moves on", tone: "good", icon: "browser" },
              a: { text: "works on it later", icon: "cpu" },
            },
            metrics: ASYNC,
          },
          text: "A replies in 5 ms with “got it”. The customer carries on; the result arrives later.",
        },
      ],
      metrics: SYNC,
      note: {
        type: "tip",
        title: "Say it in one sentence",
        text: "“Synchronous: the caller waits for the result. Asynchronous: the caller gets an acknowledgement and the result comes later.”",
      },
      learned: 1,
    }),
    base({
      short: "Sync chain",
      tag: "PROBLEM",
      title: "A calls B calls C",
      text: [
        "In real systems one request touches several services. A asks B, B asks C, and each one <b>waits</b> for the next.",
        "Work times add up: 20 + 30 + 100 = 150 ms, plus three network hops of 10 ms = <b>180 ms</b>. The customer waits for all of it, and A, B and C each hold the connection open until the answer comes back.",
        "Both sides must be up <b>at the same time</b>. That is called temporal coupling.",
      ],
      show: ["client", "a", "b", "c"],
      flows: [
        { from: "client", to: "a", kind: "request", count: 1, speed: 0.45, label: "order" },
        { from: "a", to: "b", kind: "request", count: 1, speed: 0.45, label: "charge" },
        { from: "b", to: "c", kind: "request", count: 1, speed: 0.45, label: "authorise" },
        { from: "c", to: "b", kind: "response", count: 1, speed: 0.4 },
        { from: "b", to: "a", kind: "response", count: 1, speed: 0.4 },
        { from: "a", to: "client", kind: "response", count: 1, speed: 0.4 },
      ],
      badges: {
        client: { text: "waits 180 ms", tone: "warn", icon: "clock" },
        a: { text: "20 ms work", icon: "cpu" },
        b: { text: "30 ms work", icon: "cpu" },
        c: { text: "100 ms work", icon: "cpu" },
      },
      metrics: CHAIN,
      note: {
        type: "insight",
        title: "Latency adds up",
        text: "The slowest service sets the floor, and every extra hop adds to it. The user feels the sum.",
      },
      learned: 2,
    }),
    base({
      short: "What if C fails?",
      tag: "PROBLEM",
      title: "What happens when C is slow or down?",
      text: [
        "Turn on a problem under the diagram and watch the counters. Numbers are illustrative.",
        "<b>Availability multiplies down.</b> If A, B and C are each up 99.9% of the time and fail independently, a request needs all three: 0.999 × 0.999 × 0.999 = <b>99.7%</b>. The chain is less reliable than any one part: about 26 hours of trouble a year instead of 9.",
        "A <b>timeout</b> (here 3 s) stops the wait from lasting for ever. It turns “stuck” into “failed fast”.",
      ],
      sim: CHAIN_SIM,
      metrics: CHAIN,
      note: {
        type: "warn",
        title: "One slow service stalls its callers",
        text: "While C is slow, A and B keep every connection busy. New orders queue up behind them and the failure spreads upstream. Always set timeouts on sync calls.",
      },
      learned: 2,
    }),
    base({
      short: "Add a buffer",
      tag: "TECHNIQUE",
      title: "Put a queue in the middle",
      text: [
        "Instead of calling the worker and waiting, the order service drops a <b>message on a queue</b> and answers right away. The worker takes messages at its own pace.",
        "Step through the frames: a spike, then a worker crash. The caller's wait never changes. What does the queue buy? <b>Time</b>: it absorbs bursts, survives outages and lets each side run at its own speed.",
      ],
      sim: QUEUE_SIM,
      metrics: BUFFERED,
      note: {
        type: "insight",
        title: "Async does not do less work",
        text: "The same messages still get processed. The caller just stops waiting for them. How queues deliver messages is a topic of its own.",
      },
      learned: 3,
    }),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "Sync vs async, side by side",
      text: [
        "Async buys a short wait and loose coupling. It pays for them in complexity.",
        "Press <b>Next</b> to compare them one row at a time.",
      ],
      board: {
        mode: "columns",
        prompt: "Synchronous vs asynchronous",
        compare: {
          rows: ["Caller's wait", "Coupling", "When a part fails", "Consistency", "Debugging", "Complexity"],
          reveal: true,
          guided: true,
          notes: [
            "Sync: the caller waits for the whole chain. Async: the caller waits only for the acknowledgement.",
            "Sync: both sides must be up now. Async: the producer only needs the broker; the worker can be down.",
            "Sync: the error comes straight back to the caller. Async: the failure happens later, away from the user, so you need retries and alerts.",
            "Sync: when the call returns, the work is done. Async: for a while the system is behind; the data becomes right eventually.",
            "Sync: one request, one stack trace. Async: the work is spread over time and services, so you need ids and tracing to follow it.",
            "Sync: simple to build and reason about. Async: needs a broker, retries, duplicate handling and a way to show progress.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Sync</b>: simple and immediate; the caller waits and failures spread up the chain.",
              "<b>Async</b>: fast reply and loose coupling; costs eventual consistency, harder debugging and duplicate handling.",
              "<b>Choose</b> by what the caller needs: the answer now, or just to know the work was accepted.",
            ],
          },
        },
        columns: [
          { id: "sync", label: "Synchronous" },
          { id: "async", label: "Asynchronous" },
        ],
        cards: [
          { id: "s1", text: "Waits for the whole chain", col: "sync", tone: "warn" },
          { id: "s2", text: "Tight: both up at once", col: "sync", tone: "warn" },
          { id: "s3", text: "Error returns at once, but spreads", col: "sync" },
          { id: "s4", text: "Immediate: done on return", col: "sync", tone: "good" },
          { id: "s5", text: "Easy: one request, one trace", col: "sync", tone: "good" },
          { id: "s6", text: "Simple", col: "sync", tone: "good" },
          { id: "a1", text: "Waits for the ack only", col: "async", tone: "good" },
          { id: "a2", text: "Loose: the broker sits between", col: "async", tone: "good" },
          { id: "a3", text: "Hidden: retries and alerts needed", col: "async", tone: "warn" },
          { id: "a4", text: "Eventual: briefly behind", col: "async", tone: "warn" },
          { id: "a5", text: "Hard: follow an id across services", col: "async", tone: "warn" },
          { id: "a6", text: "Higher: broker, retries, duplicates", col: "async", tone: "warn" },
        ],
      },
      metrics: UNKNOWN,
      learned: 5,
    }),
    base({
      short: "Hybrid",
      tag: "SOLUTION",
      title: "Fast front door, slow back end",
      text: [
        "Most real systems mix both. Say a user uploads a video, or places an order that needs slow work.",
        "<b>1.</b> The front door validates the request and returns <code>202 Accepted</code> with a <b>job id</b> in a few milliseconds. <b>2.</b> It puts the job on a queue. <b>3.</b> A worker does the slow work and records the result. <b>4.</b> The client learns the result by <b>polling</b> the status, a <b>callback</b> (webhook) or a <b>push</b> notification.",
        "Tap each target to see one part.",
      ],
      show: ["client", "a", "queue", "worker", "status"],
      focus: [
        {
          id: "accept",
          label: "1 · Accept",
          view: {
            flows: [
              { from: "client", to: "a", kind: "request", count: 1, speed: 0.45, label: "POST /orders" },
              { from: "a", to: "client", kind: "response", count: 1, speed: 0.8, label: "202 + job id" },
            ],
            badges: {
              a: { text: "validate, then reply fast", tone: "good", icon: "gauge" },
              client: { text: "has job id 42", icon: "key" },
            },
          },
          text: "The front door is synchronous but quick: check the input, save the job, answer 202 Accepted with a job id.",
        },
        {
          id: "work",
          label: "2 · Work",
          view: {
            flows: [
              { from: "a", to: "queue", kind: "request", count: 2, speed: 0.4, label: "job 42" },
              { from: "queue", to: "worker", kind: "heavy", count: 1, speed: 0.35 },
              { from: "worker", to: "status", kind: "request", count: 1, speed: 0.4, label: "done" },
            ],
            badges: {
              worker: { text: "slow work: seconds to minutes", icon: "clock" },
              status: { text: "job 42: done", tone: "good", icon: "db" },
            },
          },
          text: "The queue holds the job until a worker is free. The worker does the slow work and writes the outcome to a status record.",
        },
        {
          id: "tell",
          label: "3 · Tell",
          view: {
            flows: [
              { from: "client", to: "a", kind: "request", count: 1, speed: 0.45, label: "GET /jobs/42" },
              { from: "a", to: "client", kind: "response", count: 1, speed: 0.45, label: "done" },
            ],
            badges: {
              client: { text: "poll, callback or push", icon: "route" },
              status: { text: "job 42: done", tone: "good", icon: "db" },
            },
          },
          text: "Polling is the simplest: the client asks “is job 42 done?” every few seconds. A webhook or a push notification saves the empty polls.",
        },
      ],
      metrics: BUFFERED,
      note: {
        type: "tip",
        title: "An interview answer",
        text: "“Accept and validate synchronously, return 202 with a job id, process in the background, and let the client poll or be notified.”",
      },
      learned: 6,
    }),
    base({
      short: "Choose",
      tag: "TECHNIQUE",
      title: "Sync or async?",
      text: [
        "Ask three questions. <b>Does the caller need the result now?</b> <b>How long does the work take?</b> <b>What happens if it fails?</b>",
        "Tap each scenario and see the answer and the reason.",
      ],
      board: {
        mode: "pick",
        prompt: "Which would you choose?",
        start: "login",
        options: [
          {
            id: "login",
            label: "Login",
            rows: [
              ["Result needed now?", "Yes: the page waits on it", "bad"],
              ["Work takes", "~50 ms", "good"],
              ["If it fails", "User retries at once"],
            ],
            verdict: "Sync. The user can do nothing until they know the answer, and it is fast.",
          },
          {
            id: "pay",
            label: "Payment authorisation",
            rows: [
              ["Result needed now?", "Yes: ship or not?", "bad"],
              ["Work takes", "~1 s", "warn"],
              ["If it fails", "Must show it now", "bad"],
            ],
            verdict: "Sync. The user needs approved or declined before the order can go on. Set a timeout.",
          },
          {
            id: "search",
            label: "Search query",
            rows: [
              ["Result needed now?", "Yes: results are the point", "bad"],
              ["Work takes", "~100 ms", "good"],
              ["If it fails", "Show an error, retry"],
            ],
            verdict: "Sync. The user is staring at the screen waiting for results.",
          },
          {
            id: "email",
            label: "Send receipt email",
            rows: [
              ["Result needed now?", "No", "good"],
              ["Work takes", "Seconds", "warn"],
              ["If it fails", "Retry later; order is safe", "good"],
            ],
            verdict: "Async. The order is already done. Retry the email in the background instead of slowing checkout.",
          },
          {
            id: "video",
            label: "Video transcoding",
            rows: [
              ["Result needed now?", "No", "good"],
              ["Work takes", "Minutes", "bad"],
              ["If it fails", "Retry the job", "good"],
            ],
            verdict: "Async. Minutes is too long to hold a request open. Return 202, then show progress.",
          },
          {
            id: "report",
            label: "Nightly report",
            rows: [
              ["Result needed now?", "No: read it in the morning", "good"],
              ["Work takes", "Hours", "bad"],
              ["If it fails", "Rerun; nobody is waiting", "good"],
            ],
            verdict: "Async. Nobody waits for it, so run it as a background job when load is low.",
          },
        ],
      },
      metrics: UNKNOWN,
      note: {
        type: "tip",
        title: "Say the reason",
        text: "“The user needs it now, so sync.” or “The user only needs to know it was accepted, so async.” The reason matters more than the label.",
      },
      learned: 4,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Costs of async, and the answer",
      text: ["Async is not free. Say the costs before the interviewer asks.", "Try to answer each card before you turn it."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "dup",
            text: "A message is delivered twice",
            sub: "duplicates",
            back: "Delivery is at-least-once, so it happens. Consumers must be idempotent: handling a message twice gives the same result, for example by checking an id before charging.",
          },
          {
            id: "order",
            text: "Messages arrive out of order",
            sub: "ordering",
            back: "Retries and parallel workers can reorder work. Design so order does not matter, or carry a sequence number.",
          },
          {
            id: "eventual",
            text: "The data is briefly behind",
            sub: "eventual consistency",
            back: "Right after the ack the work is not done yet. Other readers may see old data for a while.",
          },
          {
            id: "debug",
            text: "A job fails far from the user",
            sub: "debugging",
            back: "There is no single stack trace. Pass a correlation id through every message and log it.",
          },
          {
            id: "user",
            text: "What does the user see?",
            sub: "feedback",
            back: "Say the work is in progress: show “processing”, give a job id, and offer polling, a callback or a push when it finishes.",
          },
          {
            id: "myth",
            text: "Is async always faster?",
            sub: "misconception",
            back: "No. The caller waits less; the total work is the same. Use it when the caller does not need the result now.",
          },
          {
            id: "say",
            text: "The 60-second answer",
            sub: "say it",
            back: "Sync when the user needs the result now. Async when the work is slow or can wait. Hybrid: 202 + job id, queue, worker, status. Costs: duplicates, ordering, debugging; so idempotent consumers and timeouts.",
          },
        ],
      },
      metrics: UNKNOWN,
      learned: 6,
    }),
  ],
};
