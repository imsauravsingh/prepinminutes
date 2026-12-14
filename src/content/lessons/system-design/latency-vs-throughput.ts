import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { latencyCompareScene } from "./workflows/latency-compare";
import { latencyWatchScene } from "./workflows/latency-watch";
import { throughputCountScene } from "./workflows/throughput-count";

/*
 * Latency vs Throughput. Two measures of "fast", how they link (Little's Law) and how load bends them.
 * Engines per step: 1 overview (compare + two live scenes + infographic) · 2 diagram + tap targets
 * · 3 Try It (Little's Law) · 4 Try It (utilisation knee) · 5 PrepSim trace (mean vs p50 vs p95)
 * · 6 Board columns (latency numbers) · 7 PrepSim live (batching) · 8 Board pick · 9 Board flip.
 * Rules module: latency (src/components/lessons/rules/latency.ts), a simplified single-queue model.
 * All numbers are illustrative orders of magnitude, not measurements.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 4: 20 request times in ms, sorted. Exported for the checks. 18 normal ones plus two slow ones (400 and 900). */
export const REQUEST_TIMES: number[] = [22, 25, 28, 30, 32, 34, 35, 36, 38, 40, 41, 43, 45, 48, 50, 52, 55, 60, 400, 900];
const cells = (xs: number[]) => xs.map(String);

/** Step 4: why not the average. Exported for the checks. */
export const PERCENTILE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "20 request times, fastest to slowest (ms)",
  tapeLabel: "Request times in ms (illustrative)",
  pace: 3.4,
  vars: [
    { id: "n", label: "Requests" },
    { id: "mean", label: "Average" },
    { id: "p50", label: "p50" },
    { id: "p95", label: "p95" },
  ],
  frames: [
    {
      vars: { n: "20", mean: "?", p50: "?", p95: "?" },
      tape: cells(REQUEST_TIMES),
      note: "Twenty requests, sorted from fastest to slowest. Most are between <b>22 and 60 ms</b>. Two are slow: <b>400 ms</b> and <b>900 ms</b>.",
    },
    {
      vars: { n: "20", mean: "101 ms", p50: "?", p95: "?" },
      tape: cells(REQUEST_TIMES),
      hot: "mean",
      tone: "warn",
      note: "<b>Average</b>: add them up and divide. 2,014 ms ÷ 20 = <b>101 ms</b>. But 18 of the 20 requests were faster than that. Nobody had a 101 ms request. The two slow ones dragged the average up.",
    },
    {
      vars: { n: "20", mean: "101 ms", p50: "40 ms", p95: "?" },
      tape: cells(REQUEST_TIMES),
      tapeHot: 9,
      hot: "p50",
      tone: "good",
      note: "<b>p50</b> (the median): half the requests are faster, half slower. Here the 10th of 20 is about <b>40 ms</b>. This is the typical request, and it ignores the outliers.",
    },
    {
      vars: { n: "20", mean: "101 ms", p50: "40 ms", p95: "400 ms" },
      tape: cells(REQUEST_TIMES),
      tapeHot: 18,
      hot: "p95",
      tone: "bad",
      note: "<b>p95</b>: 19 of 20 requests are at or under it, so <b>1 in 20 is slower</b>. Here it is <b>400 ms</b>. That is the slow tail users complain about, and the average (101 ms) hides it.",
    },
    {
      vars: { n: "19", mean: "59 ms", p50: "40 ms", p95: "400 ms" },
      tape: cells(REQUEST_TIMES.slice(0, 19)),
      hot: "mean",
      tone: "warn",
      note: "Drop the 900 ms request. The average falls from 101 to <b>59 ms</b> because one request moved it. The p50 stays at about <b>40 ms</b>. The average is easy to bend; the median is not.",
    },
    {
      vars: { n: "20", mean: "101 ms", p50: "40 ms", p95: "400 ms" },
      tape: cells(REQUEST_TIMES),
      hot: "p95",
      tone: "good",
      note: "Report <b>p50 and p95</b> next to the average. <b>p99</b> is the same idea for 1 request in 100 and needs hundreds of samples. Turning these into promises (SLOs) is a later topic.",
    },
  ],
};

/**
 * Step 6: batching. Illustrative: items arrive every 10 ms (100 per second); each call costs 5 ms of fixed overhead
 * plus 1 ms per item. A batch of b waits for the batch to fill (average (b-1)/2 x 10 ms), then one call of 5 + b ms.
 * Per-item time: batch 1 = 6 ms, batch 10 = 45 + 15 = 60 ms, batch 100 = 495 + 105 = 600 ms.
 * Most items one connection can push per second: 1000 x b / (5 + b) = 167, 667, 952.
 * Exported for the checks.
 */
export const BATCH_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Sending 100 items a second, one call per batch",
  rate: 2.2,
  scale: "1 dot ≈ 50 items",
  nodes: [
    { id: "src", label: "Producer", sub: "100 items/s", color: "client" },
    { id: "buf", label: "Batch buffer", sub: "fills, then sends", color: "cache" },
    { id: "db", label: "Database", sub: "5 ms per call + 1 ms per item", color: "db" },
  ],
  paths: [
    { id: "b1", label: "Batch of 1: each item alone", weight: 1, hops: ["src", "buf", "db"], ms: 6, tone: "good" },
    { id: "b10", label: "Batch of 10", weight: 0, hops: ["src", "buf", "db"], ms: 60, tone: "warn" },
    { id: "b100", label: "Batch of 100", weight: 0, hops: ["src", "buf", "db"], ms: 600, tone: "bad" },
  ],
  counters: [
    { label: "Items done", value: "total" },
    { label: "Avg time per item", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "b10",
      label: "Batch of 10",
      help: "Group items into one call.",
      weights: { b1: 0, b10: 1, b100: 0 },
      note: "One call per 10 items shares the 5 ms overhead. One connection can now push up to <b>about 667 items/s</b> (up from 167). But each item waits for its batch to fill (about 45 ms) and then for the call: <b>about 60 ms</b> per item (up from 6).",
    },
    {
      id: "b100",
      label: "Batch of 100",
      help: "Group items into one call.",
      weights: { b1: 0, b10: 0, b100: 1 },
      note: "Overhead is almost gone: up to <b>about 952 items/s</b>. But at 100 items a second a batch takes a full second to fill, so an item waits about 495 ms plus a 105 ms call: <b>about 600 ms</b> per item. Throughput up, latency 100 times worse.",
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
/** "What it tells you" and "what changes it" for one of the two measures. */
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
      label: "MEASURE",
      title: `What ${name.toLowerCase()} tells you`,
      sub: "What you count or time.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "CHANGE",
      title: "What moves it",
      sub: "What helps, what hurts.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const LATENCY_THROUGHPUT_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "latency-vs-throughput",
  title: "Latency vs Throughput",
  panels: [
    lists(
      "blue",
      "LATENCY",
      "Latency: time for one order",
      "You tap Place order and watch the screen. Tap any chip.",
      {
        words: ["start", "wait", "done"],
        chips: [
          ["Unit is time", "Milliseconds or seconds. Here one order takes 6 s."],
          ["Waiting counts", "30 s in line + 6 s of work = 36 s."],
          ["Report p50 and p95", "The typical order and the slow tail, not only the average."],
        ],
      },
      {
        words: ["line", "work", "far"],
        chips: [
          ["A line raises it", "Near full load, the wait grows fast."],
          ["Faster work lowers it", "Payment in 2 s makes an order 4 s."],
          ["Fewer hops lower it", "Each network call adds its time."],
          ["Workers only cut waiting", "With no line, more workers do not help one order."],
        ],
      },
    ),
    lists(
      "pink",
      "THROUGHPUT",
      "Throughput: orders done per minute",
      "The restaurant counts finished orders at lunch.",
      {
        words: ["come", "work", "count"],
        chips: [
          ["Unit is a rate", "Orders a minute, or requests a second."],
          ["Has a ceiling", "1 worker does 10 a minute at 6 s each, so 2 do 20."],
          ["Demand limits it too", "If only 30 come, you finish 30, even with room for 40."],
        ],
      },
      {
        words: ["add", "batch", "limit"],
        chips: [
          ["More workers raise it", "4 workers can do 40 a minute."],
          ["Batching raises it", "Grouping work shares a fixed cost, but each item waits more."],
          ["The slowest part caps it", "If Payment takes only 3 calls at once, extra workers just queue there."],
          ["Costs money", "Every worker must be paid for, even when idle."],
        ],
      },
    ),
    {
      kind: "when",
      tint: "pink",
      kicker: "WHICH ONE FIRST",
      title: "Which one, where?",
      columns: [
        {
          title: "Watch latency",
          tint: "blue",
          items: [
            { place: "Paying for the order", pick: "Latency", why: "A person is waiting on the button." },
            { place: "Search as you type", pick: "Latency", why: "A late answer is useless." },
            { place: "Live order tracking", pick: "Latency", why: "An old position misleads." },
          ],
        },
        {
          title: "Watch throughput",
          tint: "pink",
          items: [
            { place: "Lunch rush capacity", pick: "Throughput", why: "All orders must get through, or a line grows." },
            { place: "Nightly sales report", pick: "Throughput", why: "Only the total time of the job matters." },
            { place: "Offer emails to everyone", pick: "Throughput", why: "Nobody waits for one email." },
          ],
        },
      ],
    },
  ],
};

export const latencyThroughputLesson: Lesson = {
  slug: "latency-vs-throughput",
  title: "Latency vs Throughput",
  subtitle: "How long one request takes, how many finish each second, and why they pull against each other.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    {
      id: "users",
      label: "Users",
      caption: "200 req/s",
      captionIcon: "users",
      shape: "crowd",
      color: "crowd",
      u: 0,
      v: 4,
      size: 1.0,
    },
    { id: "queue", label: "Waiting line", shape: "queue", count: 0, u: 7, v: 4 },
    { id: "server", label: "Server", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
  ],
  links: [
    { a: "users", b: "server" },
    { a: "users", b: "queue" },
    { a: "queue", b: "server" },
  ],
  config: {
    rules: "latency",
    controls: [
      {
        id: "traffic",
        kind: "slider",
        label: "Traffic",
        help: "Requests arriving each second.",
        values: [20, 60, 100, 140, 160, 180, 195, 200, 240],
        unit: "req/s",
      },
      {
        id: "serviceMs",
        kind: "choice",
        label: "Time per request",
        help: "How long one worker takes for one request.",
        options: [
          { value: "10", label: "10 ms" },
          { value: "20", label: "20 ms" },
          { value: "40", label: "40 ms" },
        ],
      },
      {
        id: "workers",
        kind: "stepper",
        label: "Workers",
        help: "Requests the server can handle at the same time.",
        min: 1,
        max: 8,
      },
    ],
  },
  metricsSpec: [
    { id: "thr", label: "Throughput (req/s)", icon: "activity" },
    { id: "flight", label: "In flight", icon: "users" },
    { id: "avg", label: "Average latency", icon: "timer" },
    { id: "p95", label: "p95 latency", icon: "alert" },
  ],
  learn: [
    "Say the two measures apart, with their units",
    "Size concurrency with Little's Law",
    "Explain why latency shoots up near full load",
    "Read p50 and p95 instead of the average",
    "Quote the latency numbers that judge a design",
    "Trade latency for throughput on purpose",
  ],
  steps: [
    base({
      short: "Watch both",
      tag: "PROBLEM",
      title: "Watch latency and throughput",
      text: ["One food delivery kitchen. Time one order, then count all orders."],
      overview: {
        tone: "light",
        title: "One order fast, or many orders done?",
        context:
          "Your order goes App → Order Service → Payment Service. A stopwatch times your one order. A counter counts orders finished each minute.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Stopwatch and counter, at once.", scene: latencyCompareScene },
          { name: "Latency", what: "Time one order: rush, workers, payment.", scene: latencyWatchScene },
          { name: "Throughput", what: "Count a minute: load and workers.", scene: throughputCountScene },
        ],
        infographic: LATENCY_THROUGHPUT_INFOGRAPHIC,
      },
      learned: 1,
    }),
    base({
      short: "Two numbers",
      tag: "PROBLEM",
      title: "Fast can mean two things",
      show: ["users", "server"],
      state: { server: "ok" },
      focus: [
        {
          id: "both",
          label: "The two numbers",
          view: {
            flows: [
              { from: "users", to: "server", kind: "request", count: 3, speed: 0.4, label: "40 ms", labelIcon: "timer" },
              { from: "server", to: "users", kind: "response", count: 3, speed: 0.4 },
            ],
            badges: { server: { text: "200 done / s", tone: "good", icon: "activity" } },
            metrics: { thr: ["200", "good"], flight: ["—"], avg: ["40 ms", "good"], p95: ["—"] },
          },
          text: "Latency: one request takes 40 ms (milliseconds). Throughput: the server finishes 200 requests every second (req/s).",
        },
        {
          id: "fastcap",
          label: "Fast but capped",
          view: {
            flows: [
              { from: "users", to: "server", kind: "request", count: 1, speed: 0.6, label: "10 ms", labelIcon: "timer" },
              { from: "server", to: "users", kind: "response", count: 1, speed: 0.6 },
            ],
            badges: { server: { text: "1 at a time: 100/s max", tone: "warn", icon: "activity" } },
            metrics: { thr: ["100", "warn"], flight: ["—"], avg: ["10 ms", "good"], p95: ["—"] },
          },
          text: "Each request takes only 10 ms, but the server does one at a time, so it finishes at most 1,000 ÷ 10 = 100 per second. Low latency, low throughput.",
        },
        {
          id: "slowwide",
          label: "Slow but wide",
          view: {
            flows: [
              { from: "users", to: "server", kind: "slow", count: 6, speed: 0.25, label: "200 ms", labelIcon: "timer" },
              { from: "server", to: "users", kind: "response", count: 6, speed: 0.25 },
            ],
            badges: { server: { text: "100 at once: 500/s", tone: "good", icon: "activity" } },
            metrics: { thr: ["500", "good"], flight: ["—"], avg: ["200 ms", "warn"], p95: ["—"] },
          },
          text: "Each request takes 200 ms, but the server works on 100 at once: 100 ÷ 0.2 s = 500 per second. High latency, high throughput.",
        },
      ],
      text: [
        "<b class='k'>Latency</b> is how long <b>one request</b> takes, in milliseconds. <b class='k'>Throughput</b> is how many requests <b>finish per second</b>.",
        'People say "fast" for both, but they are different. Tap the three cases to see that a low latency does not give a high throughput, and the reverse.',
      ],
      metrics: { thr: ["200", "good"], flight: ["—"], avg: ["40 ms", "good"], p95: ["—"] },
      note: {
        type: "insight",
        title: "Bandwidth is not throughput",
        text: "Bandwidth is the size of the pipe (what it could carry). Throughput is what actually gets through per second. A wide pipe with a slow server still has low throughput.",
      },
      learned: 1,
    }),
    base({
      short: "Little's Law",
      tag: "TECHNIQUE",
      title: "Little's Law: how many at once?",
      show: ["users", "server"],
      state: { server: "ok" },
      captions: { users: "100 req/s", server: "4 workers" },
      flows: [{ from: "users", to: "server", kind: "request", count: 3, speed: 0.4 }],
      metrics: { thr: ["100"], flight: ["4.0", "good"], avg: ["40 ms", "good"], p95: ["n/a"] },
      text: [
        "<b class='k'>Little's Law</b>: requests in flight = arrival rate × time each one spends in the system. At 100 req/s and 40 ms (0.04 s) that is 100 × 0.04 = <b>4 requests</b> being worked on at any moment.",
        "That number is how many workers, threads or connections you need. Raise the rate to 200 and it doubles to 8. Interview version: 50 ms at 2,000 req/s is 2,000 × 0.05 = <b>100 in flight</b>.",
      ],
      note: {
        type: "tip",
        title: "Check the units",
        text: "Convert to seconds first: 40 ms is 0.04 s. Rate (per second) × time (seconds) leaves a plain count of requests.",
      },
      changed: ["Time per request is the whole time here: no waiting in line yet (next step)"],
      config: {
        set: { traffic: 100, serviceMs: 40, workers: 4, mode: "little" },
        try: { control: "traffic", text: "Raise the traffic to 200. How many workers do you need to keep up?" },
      },
      learned: 2,
    }),
    base({
      short: "The knee",
      tag: "PROBLEM",
      title: "Why 90% busy is a problem",
      show: ["users", "queue", "server"],
      state: { server: "ok" },
      captions: { users: "160 req/s", server: "4 workers × 20 ms" },
      flows: [
        { from: "users", to: "queue", kind: "request", count: 1, speed: 0.4 },
        { from: "queue", to: "server", kind: "request", count: 1, speed: 0.4 },
      ],
      metrics: { thr: ["160"], flight: ["16.0"], avg: ["100 ms", "bad"], p95: ["300 ms", "bad"] },
      text: [
        "Four workers at 20 ms each can finish <b>200 requests a second</b>. That is the capacity. <b class='k'>Utilisation</b> is traffic ÷ capacity. Raise the traffic and watch the average latency.",
        "Average latency here means the average time in the system: waiting plus service. At 10% busy it is 22 ms, at 50% it is 40 ms (twice the time alone), at 80% 100 ms, at 90% 200 ms, and at 97.5% 800 ms. Throughput just tracks the traffic until it hits 200, then it stops: above that the line grows without limit.",
      ],
      note: {
        type: "warn",
        title: "Keep headroom, do not run hot",
        text: "Target roughly 60-70% utilisation. Past that, latency climbs steeply and a small burst of traffic tips you over.",
      },
      changed: [
        "Simplified, illustrative model: average time in the system (waiting plus service) = time per request ÷ (1 − utilisation)",
        "It treats all workers as one queue; a real pool waits less at the same utilisation but bends the same way",
        "More workers cut waiting, not the time one request takes",
        "p50 ≈ 0.69 × average, p95 ≈ 3 × average",
        "Not a measurement of any real system",
      ],
      config: {
        set: { traffic: 160, serviceMs: 20, workers: 4, mode: "queue" },
        try: {
          control: "traffic",
          text: "Start at 160 (80% busy). Try 100, then 180, 195 and 240. Then go back to 160 and add workers.",
        },
      },
      learned: 3,
    }),
    base({
      short: "Percentiles",
      tag: "TECHNIQUE",
      title: "Why not the average?",
      text: [
        "The average sounds fair, but a few slow requests bend it. Step through the frames: average first, then <b>p50</b> and <b>p95</b>.",
        "<b>p50</b> is the typical request. <b>p95</b> is the slow tail: 1 request in 20 is slower.",
      ],
      sim: PERCENTILE_SIM,
      metrics: { thr: ["—"], flight: ["—"], avg: ["101 ms", "warn"], p95: ["400 ms", "bad"] },
      note: {
        type: "tip",
        title: "Say it this way",
        text: '"Median 40 ms, p95 400 ms, so 1 in 20 users waits ten times longer. The average of 101 ms describes nobody."',
      },
      learned: 4,
    }),
    base({
      short: "The numbers",
      tag: "TECHNIQUE",
      title: "Latency numbers to know",
      text: [
        "A few figures let you judge a design in seconds. They are <b>orders of magnitude</b>, not exact measurements: real hardware and networks vary.",
        "Press <b>Next</b> to go row by row. The list spans about six orders of magnitude, from nanoseconds to about 100 ms, with big jumps from memory to SSD and from a same-datacentre hop to a cross-region call.",
      ],
      board: {
        mode: "columns",
        prompt: "Rough time per operation (orders of magnitude)",
        compare: {
          rows: [
            "Memory read",
            "SSD random read",
            "Same-datacentre round trip",
            "Cache read over the network",
            "Database query (indexed)",
            "Disk seek (spinning disk)",
            "Cross-region round trip",
          ],
          reveal: true,
          guided: true,
          notes: [
            "The baseline: data already in memory. It costs about 100 nanoseconds (0.0001 ms).",
            "Solid-state storage: about 1,000 times slower than memory, but still far under a millisecond.",
            "A call to another machine in the same datacentre. With these figures a memory read is thousands of times faster (about 5,000 times) than a hop. Every extra network call costs.",
            "A cache like Redis over the network is fast, but its cost is mostly the network hop, not the memory read.",
            "A simple query by index: a few milliseconds. A bad query or a missing index can be 100 times worse.",
            "Moving a mechanical disk head. Rare now, but it explains why old designs avoid random reads.",
            "Across an ocean or continent: light itself takes tens of milliseconds. You cannot optimise this away, only avoid doing it per request.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Memory</b> is nanoseconds, <b>SSD</b> is microseconds, <b>a network hop</b> is a fraction of a millisecond, <b>a cross-region call</b> is about 100 ms.",
              "<b>Count the network calls</b> in a request: each one adds its time to the latency.",
              "<b>Cache</b> to move work up the table; keep data near the user to avoid the bottom row.",
            ],
          },
        },
        columns: [
          { id: "t", label: "Time (about)" },
          { id: "w", label: "So what" },
        ],
        cards: [
          { id: "t1", text: "100 ns", col: "t", tone: "good" },
          { id: "t2", text: "100 µs (0.1 ms)", col: "t", tone: "good" },
          { id: "t3", text: "0.5 ms", col: "t", tone: "good" },
          { id: "t4", text: "1 ms", col: "t" },
          { id: "t5", text: "5 ms", col: "t", tone: "warn" },
          { id: "t6", text: "10 ms", col: "t", tone: "warn" },
          { id: "t7", text: "100 ms", col: "t", tone: "bad" },
          { id: "w1", text: "The baseline: keep hot data here", col: "w" },
          { id: "w2", text: "1,000x slower than memory, still fast", col: "w" },
          { id: "w3", text: "Thousands of times slower than memory", col: "w", tone: "warn" },
          { id: "w4", text: "Cost is the hop, not the memory", col: "w" },
          { id: "w5", text: "Fine once; painful ten times per request", col: "w", tone: "warn" },
          { id: "w6", text: "Avoid random reads on spinning disks", col: "w", tone: "warn" },
          { id: "w7", text: "Physics: cache or replicate nearby", col: "w", tone: "bad" },
        ],
      },
      metrics: { thr: ["—"], flight: ["—"], avg: ["—"], p95: ["—"] },
      note: {
        type: "tip",
        title: "FIGURES ARE ORDERS OF MAGNITUDE",
        text: "Real values vary by hardware and network. Use them to compare designs (one network call or ten?), not to quote exact times.",
      },
      learned: 5,
    }),
    base({
      short: "The trade",
      tag: "TECHNIQUE",
      title: "Trade one for the other: batching",
      text: [
        "Sending items one by one pays a fixed cost each time (opening, sending, waiting for the reply). <b class='k'>Batching</b> shares that cost: group items into one call. Throughput goes up, but each item now waits for its batch to fill, so its latency goes up too.",
        "Switch between batch of 10 and 100 and watch the average time per item. The most one connection can push per second at each batch size appears in the note when you switch. Batching matters once the load passes 167 items a second, because one-at-a-time calls cannot keep up. Numbers are illustrative.",
        "Batching is not the only lever. <b>Parallelism</b> (more workers) and <b>caching</b> can improve both measures at once.",
      ],
      sim: BATCH_SIM,
      metrics: { thr: ["max 167 to 952", "good"], flight: ["—"], avg: ["6 to 600 ms", "warn"], p95: ["—"] },
      note: {
        type: "insight",
        title: "No free lunch from batching",
        text: "Batching buys throughput by spending latency. Use it where nobody is waiting on a single item.",
      },
      learned: 6,
    }),
    base({
      short: "Which first?",
      tag: "TECHNIQUE",
      title: "Latency first or throughput first?",
      text: [
        "The rule: <b>user-facing</b> work cares about latency; <b>background and bulk</b> work cares about throughput.",
        "Tap a case. Decide in your head first, then read the answer.",
      ],
      board: {
        mode: "pick",
        start: null,
        prompt: "What do you optimise first for this workload?",
        options: [
          {
            id: "checkout",
            label: "Checkout click",
            rows: [
              ["Pick", "Latency first", "good"],
              ["Why", "A person is waiting on the button; extra delay costs sales"],
              ["Nuance", "The receipt email can be batched and sent later", "warn"],
            ],
            verdict: "Latency first. But split the work: answer fast, batch the rest.",
          },
          {
            id: "logs",
            label: "Nightly log load",
            rows: [
              ["Pick", "Throughput first", "good"],
              ["Why", "Nobody waits on one record; only the total time of the job matters"],
              ["How", "Large batches and many workers in parallel", "warn"],
            ],
            verdict: "Throughput first. Batch big: no single row is in a hurry.",
          },
          {
            id: "video",
            label: "Live video call",
            rows: [
              ["Pick", "Latency first", "good"],
              ["Why", "Delay breaks the conversation; late data is useless"],
              ["Catch", "Do not batch: drop a late frame instead of waiting for it", "warn"],
            ],
            verdict: "Latency first. Waiting to fill a batch would ruin the call.",
          },
          {
            id: "email",
            label: "Bulk email send",
            rows: [
              ["Pick", "Throughput first", "good"],
              ["Why", "A newsletter to a million people only needs to finish in a few hours"],
              ["Catch", "Password-reset emails are different: those need low latency", "warn"],
            ],
            verdict: "Throughput first for the campaign; keep a fast lane for urgent emails.",
          },
        ],
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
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
            text: "1. Define them",
            sub: "the two measures",
            back: "Latency is how long one request takes, in milliseconds. Throughput is how many requests finish per second. Low latency does not guarantee high throughput, or the reverse.",
          },
          {
            id: "a2",
            text: "2. Little's Law",
            sub: "sizing",
            back: "Requests in flight = arrival rate × time each takes. 2,000 req/s at 50 ms is 100 in flight, so I need about 100 connections or threads, plus spare.",
          },
          {
            id: "a3",
            text: "3. Headroom",
            sub: "why not run hot",
            back: "Latency climbs steeply as utilisation nears 100% while throughput flattens at capacity. I keep around 60-70% so bursts do not tip the system over.",
          },
          {
            id: "a4",
            text: "4. Percentiles and the trade",
            sub: "what I report, what I choose",
            back: "I report p50 and p95, not the average, because the slow tail hides in it. Batching raises throughput and latency together, so I use it for background work and keep user-facing paths short.",
          },
          {
            id: "n1",
            text: "Mention next: SLOs",
            sub: "turning a percentile into a promise",
            back: "A target such as p99 under 300 ms, with an error budget. A topic of its own.",
          },
          {
            id: "n2",
            text: "Mention next: tail latency",
            sub: "the slow 1%",
            back: "A request that calls many services is slow if any one is slow, so the tail matters more as the chain grows.",
          },
          {
            id: "n3",
            text: "Mention next: auto-scaling",
            sub: "keeping headroom",
            back: "Add workers when utilisation rises so queueing stays low, and remove them when it falls.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Two units · Little's Law · utilisation and headroom · p50 and p95 · latency numbers · batching trade · user-facing or bulk.",
      },
      learned: 6,
    }),
  ],
};
