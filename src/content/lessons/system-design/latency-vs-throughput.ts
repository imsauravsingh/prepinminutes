import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim } from "@/components/sim/types";
import { latencyCompareScene } from "./workflows/latency-compare";
import { latencyWatchScene } from "./workflows/latency-watch";
import { throughputCountScene } from "./workflows/throughput-count";

/*
 * Latency vs Throughput. Two measures of "fast", and how to trade one for the other.
 * Engines per step: 1 overview (compare + two live scenes + infographic) · 2 Board columns (latency numbers)
 * · 3 PrepSim live (batching) · 4 Board flip.
 * All numbers are illustrative orders of magnitude, not measurements.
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

/**
 * Step 3: batching. Illustrative: items arrive every 10 ms (100 per second); each call costs 5 ms of fixed overhead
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
  nodes: [],
  links: [],
  metricsSpec: [
    { id: "thr", label: "Throughput (RPS — Requests Per Second)", icon: "activity" },
    { id: "avg", label: "Average latency", icon: "timer" },
  ],
  learn: [
    "Tell latency and throughput apart with their units and Little's Law",
    "Quote the latency numbers and p50/p95/p99 tail latency that judge a design",
    "Trade latency for throughput on purpose with batching",
  ],
  steps: [
    base({
      short: "Watch both",
      tag: "PROBLEM",
      title: "Watch latency and throughput",
      text: [
        rpPill("Two different kinds of fast", "info") +
          rpFlow("Latency = time for 1 request", "Throughput = Requests Per Second (RPS)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A <b>highway toll plaza</b> — <b>latency</b> is how many seconds one car takes to pay and pass the gate, while <b>throughput</b> is how many cars clear all lanes every minute. Opening more lanes raises throughput, even if one car still takes 6 seconds to pay.",
          ) +
          rpCard(
            "what",
            "Latency vs Throughput in plain English",
            "<b>Latency</b> is the stopwatch for one single request (measured in milliseconds or seconds, including any time spent waiting in line). <b>Throughput</b> is the counter for the whole system: <b>RPS (Requests Per Second)</b> for web servers, <b>QPS (Queries Per Second)</b> for databases, or <b>IOPS (Input/Output Operations Per Second)</b> for storage drives.",
          ) +
          rpCard(
            "why",
            "Little's Law: how they connect",
            "<b>Little's Law</b> states: <b>Requests in flight = Throughput × Latency</b>. If 100 <b>RPS (Requests Per Second)</b> arrive and each request takes 0.5 seconds, then <b>50 requests</b> are inside your system at the same instant. When latency spikes, requests pile up fast.",
          ),
      ],
      overview: {
        tone: "light",
        title: "One order fast, or many orders done?",
        context:
          "Your order goes App → Order Service → Payment Service. A stopwatch times your one order (latency). A counter counts orders finished each minute (throughput).",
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
      short: "The numbers",
      tag: "TECHNIQUE",
      title: "Latency numbers to know",
      text: [
        rpPill("Orders of magnitude matter most", "info") +
          rpFlow("Memory (100 ns) → SSD (0.1 ms)", "Cross-region RTT (100 ms) = 1,000,000× slower", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "Grabbing a book: picking it off your <b>desk</b> (memory) takes 1 second, walking to a <b>bookshelf</b> (<b>SSD — Solid-State Drive</b>) takes 15 minutes, and flying it across an ocean (cross-region network <b>RTT — Round-Trip Time</b>) takes weeks.",
          ) +
          rpCard(
            "what",
            "Step through the table",
            "Press <b>Next</b> to walk row by row across six <b>orders of magnitude</b>, from nanoseconds to ~100 milliseconds. Real hardware varies, so focus on the huge jumps: a same-datacentre network <b>RTT (Round-Trip Time)</b> is ~5,000× slower than memory, and a cross-region call hits ~100 milliseconds because light has a speed limit.",
          ) +
          rpCard(
            "bad",
            "Why tail latency (p50, p95, p99) beats averages",
            "Averages hide pain! Engineers measure percentiles: <b>p50 (50th percentile — median)</b> is a typical user, <b>p95 (95th percentile)</b> is the slowest 1 in 20, and <b>p99 (99th percentile)</b> is the slowest 1 in 100. When one screen fires 10 backend calls, the slowest call sets the wait — so <b>p99</b> tail latency is what users actually feel.",
          ) +
          rpCard(
            "good",
            "Quick design rule",
            "Count every network hop and disk read on the user's path. Cache hot data in memory to move up the table, and keep heavy <b>CPU (Central Processing Unit)</b> or cross-region work out of live requests.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Rough time per operation (orders of magnitude)",
        compare: {
          rows: [
            "Memory read",
            "SSD (Solid-State Drive) random read",
            "Same-datacentre RTT (Round-Trip Time)",
            "Cache read over the network",
            "Database query (indexed)",
            "Disk seek (spinning disk)",
            "Cross-region RTT (Round-Trip Time)",
          ],
          reveal: true,
          guided: true,
          notes: [
            "The baseline: data already in memory. It costs about 100 nanoseconds (0.0001 milliseconds).",
            "SSD (Solid-State Drive) storage: about 1,000 times slower than memory, but still far under a millisecond and capable of high IOPS (Input/Output Operations Per Second).",
            "A call to another machine in the same datacentre. With these figures a memory read is thousands of times faster (about 5,000 times) than a same-datacentre RTT (Round-Trip Time). Every extra network call costs.",
            "A cache like Redis over the network is fast, but its cost is mostly the network RTT (Round-Trip Time), not the memory read.",
            "A simple query by index: a few milliseconds. A bad query or a missing index can be 100 times worse and wreck your p95/p99 tail latency.",
            "Moving a mechanical disk head. Rare now, but it explains why old designs avoid random reads and low IOPS (Input/Output Operations Per Second).",
            "Across an ocean or continent: light itself takes tens of milliseconds for a single RTT (Round-Trip Time). You cannot optimise physics away, only cache or replicate nearby.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Memory</b> is nanoseconds, <b>SSD (Solid-State Drive)</b> is microseconds, <b>a same-datacentre RTT (Round-Trip Time)</b> is under a millisecond, and <b>a cross-region call</b> is about 100 milliseconds.",
              "<b>Count the network calls</b> in a request: each hop adds latency and worsens <b>p95/p99</b> tail latency.",
              "<b>Cache</b> to move work up the table; replicate data near the user to avoid the bottom row.",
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
          { id: "w2", text: "1,000× slower than memory, still fast", col: "w" },
          { id: "w3", text: "Thousands of times slower than memory", col: "w", tone: "warn" },
          { id: "w4", text: "Cost is the network RTT, not memory", col: "w" },
          { id: "w5", text: "Fine once; painful ten times per request", col: "w", tone: "warn" },
          { id: "w6", text: "Avoid random reads on spinning disks", col: "w", tone: "warn" },
          { id: "w7", text: "Physics: cache or replicate nearby", col: "w", tone: "bad" },
        ],
      },
      metrics: { thr: ["—"], avg: ["—"] },
      note: {
        type: "tip",
        title: "FIGURES ARE ORDERS OF MAGNITUDE",
        text: "Real values vary by hardware and network. Use them to compare designs (one network RTT or ten?), not to quote exact times.",
      },
      learned: 2,
    }),
    base({
      short: "The trade",
      tag: "TECHNIQUE",
      title: "Trade one for the other: batching",
      text: [
        rpPill("Throughput up, latency up", "warn") +
          rpFlow("Batch 1 → Batch 10 → Batch 100", "167 → 667 → 952 items/s (6 → 600 ms)", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "A <b>taxi vs a city bus</b> — a taxi leaves the moment you sit down (<b>low latency</b>, 6 ms), while a bus waits at the stop until 100 passengers board (<b>high throughput</b>, 952 items/s, but every rider waits much longer: 600 ms).",
          ) +
          rpCard(
            "what",
            "How the batching trade-off works",
            "Sending items one by one pays a fixed 5 ms setup overhead every time. <b>Batching</b> groups 10 or 100 items into one call so they share that cost. Toggle the switches to see max throughput jump from <b>167 to 952 items/s</b> — needed once load passes 167 items/s — while per-item latency climbs 100× because each item waits for its batch to fill.",
          ) +
          rpCard(
            "why",
            "Where to use batching",
            "Use batching for background logs, analytics, or bulk database writes where nobody is waiting on one single item. Keep live user-facing paths unbatched (or tiny batches) so clicks stay snappy.",
          ) +
          rpCard(
            "good",
            "How to improve both at once",
            "Batching trades latency for throughput, but adding <b>parallelism</b> (more workers and <b>CPU — Central Processing Unit</b> cores) or <b>caching</b> hot reads can improve both measures together.",
          ),
      ],
      sim: BATCH_SIM,
      metrics: { thr: ["max 167 to 952", "good"], avg: ["6 to 600 ms", "warn"] },
      note: {
        type: "insight",
        title: "No free lunch from batching",
        text: "Batching buys throughput by spending latency. Use it where nobody is waiting on a single item.",
      },
      learned: 3,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        rpPill("Interview-ready answer", "ok") +
          rpFlow("Units + p50/p95/p99 + Little's Law", "Low latency for UI, batching for bulk", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A <b>restaurant delivery guarantee</b> — your <b>SLO (Service Level Objective)</b> is the kitchen's internal goal (for example, <b>p99</b> under 300 milliseconds), while your <b>SLA (Service Level Agreement)</b> is the formal customer contract with refunds if you miss it.",
          ) +
          rpCard(
            "what",
            "Practice your 30-second answer",
            "Tap each card to check yourself. State both units clearly (milliseconds for latency, <b>RPS — Requests Per Second</b> or <b>QPS — Queries Per Second</b> for throughput), explain why <b>p95/p99</b> tail latency beats averages, and quote rough numbers to show you did the math.",
          ) +
          rpCard(
            "good",
            "What interviewers love to hear",
            "Connect traffic and wait time using <b>Little's Law</b> (<b>In-flight = Throughput × Latency</b>), use <b>batching</b> only for background jobs, and protect user-facing paths with caching and clear <b>SLO (Service Level Objective)</b> targets.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. Define them",
            sub: "the two measures",
            back: "Latency is how long one request takes, in milliseconds. Throughput is how many requests finish per second — RPS (Requests Per Second) or QPS (Queries Per Second). Low latency does not guarantee high throughput, or the reverse.",
          },
          {
            id: "a4",
            text: "2. The trade",
            sub: "what I choose",
            back: "Batching raises throughput and latency together, so I use it for background work and keep user-facing paths short.",
          },
          {
            id: "n1",
            text: "Mention next: SLOs & SLAs",
            sub: "turning a speed target into a promise",
            back: "An SLO (Service Level Objective) is an internal target such as p99 under 300 milliseconds with an error budget; an SLA (Service Level Agreement) is the external customer contract.",
          },
          {
            id: "n2",
            text: "Mention next: tail latency",
            sub: "p50, p95, and p99 slowest requests",
            back: "A request that calls many services is slow if any one is slow, so p95 (95th percentile) and p99 (99th percentile) tail latency matter far more than the p50 (50th percentile) median as the chain grows.",
          },
          {
            id: "n3",
            text: "Mention next: auto-scaling",
            sub: "adding workers on demand",
            back: "Add workers and CPU (Central Processing Unit) capacity when traffic rises so a queue does not form (Little's Law: in-flight = throughput × latency), and remove them when traffic falls.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Two units (ms & RPS/QPS) · latency numbers · p50/p95/p99 tail latency · Little's Law · batching trade · SLO/SLA.",
      },
      learned: 3,
    }),
  ],
};
