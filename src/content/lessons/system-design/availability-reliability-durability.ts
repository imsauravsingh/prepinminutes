import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { TraceSim } from "@/components/sim/types";
import { availabilityScene, durabilityScene, promiseCompareScene, reliabilityScene } from "./workflows/promises";

/*
 * Availability, Reliability & Durability (FND028).
 * Engines per step: 1 overview (Compare + three live scenes + infographic) · 2 diagram (focus: 3 failures) · 3 columns compare · 4 Try It (nines) · 5 Try It (series/parallel)
 * · 6 PrepSim trace (MTBF/MTTR year) · 7 diagram (focus: durability) · 8 sort · 9 flip.
 * Rules module: availability (src/components/lessons/rules/availability.ts). A year is 365 days (8,760 h).
 * PrepSim numbers are illustrative and recomputed in availability-reliability-durability.check.mjs.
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

/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="96" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 52}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1
          ? `<path d="M${i * 115 + 103} 34h10m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>`
          : ""),
    )
    .join("")}</svg>`;

type Chips = [label: string, tip: string][];
/** "What it does" and "how well" for one of the three promises. */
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
      title: `What ${name.toLowerCase()} covers`,
      sub: "The job it protects.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "NON-FUNCTIONAL",
      title: "How well, and what it costs",
      sub: "The number you aim for, and the price.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const AVAILABILITY_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "availability-reliability-durability",
  title: "Availability, Reliability & Durability",
  panels: [
    lists(
      "blue",
      "AVAILABILITY",
      "Availability: is it up?",
      "Order Service must answer. Tap any chip.",
      {
        words: ["ask", "server", "answer"],
        chips: [
          ["Answers requests", "Order Service takes the order when the customer taps Place order."],
          ["Notices a failure", "A health check sees that a server stopped answering."],
          ["Takes over", "A standby server starts answering in its place."],
        ],
      },
      {
        words: ["nines", "downtime"],
        chips: [
          ["Counted in nines", "99.9% uptime allows 8.76 hours of downtime in a year."],
          ["Each nine is 10x less", "99.99% allows about 52.6 minutes. 99.999% allows about 5.26 minutes."],
          ["Costs extra servers", "Each extra nine usually costs much more than 10 times as much."],
          ["Up is not right", "A service can be up and still give wrong answers."],
        ],
      },
    ),
    lists(
      "pink",
      "RELIABILITY",
      "Reliability: is the work right?",
      "Payment Service must charge once.",
      {
        words: ["request", "work", "result"],
        chips: [
          ["Does the job right", "The card is charged the right amount, once."],
          ["Repeats safely", "A retry or a repeated message gives the same result."],
          ["Handles bad input", "A strange order does not crash the service."],
        ],
      },
      {
        words: ["rarely", "wrong"],
        chips: [
          ["Failure rate", "How often it fails or gives a wrong result. MTBF (Mean Time Between Failures) is the average uptime between failures."],
          ["Wrong can hide", "The page loads, but the number is wrong. Nobody sees it at once."],
          ["Costs care", "Testing, safe releases, retries and an idempotency key."],
        ],
      },
    ),
    lists(
      "blue",
      "DURABILITY",
      "Durability: is the data still there?",
      "Orders Database must keep the order history.",
      {
        words: ["write", "copies", "keep"],
        chips: [
          ["Stores the data", "Each write is saved before it counts as done."],
          ["Keeps copies", "Copies sit in different zones, so one failure hits one copy."],
          ["Rebuilds a lost copy", "The service copies the data from a survivor onto new hardware."],
        ],
      },
      {
        words: ["nines", "lost"],
        chips: [
          ["Eleven nines", "A design target: about 1 object in 10 million lost every 10,000 years."],
          ["Costs more storage", "Three copies use three times the space."],
          ["Not a backup", "A wrong delete is copied to every copy. Add backups and versioning."],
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
            { place: "Checkout API at a sale", pick: "Availability", why: "Every minute down loses orders." },
            { place: "Payments and totals", pick: "Reliability", why: "A wrong charge hurts more than a slow one." },
            { place: "Bank ledger, photo archive", pick: "Durability", why: "A lost record cannot be made again." },
            { place: "Search box", pick: "Availability", why: "Slightly stale is fine. Down is not." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "A site that is up", pick: "Not enough alone", why: "It can still return wrong results." },
            { place: "Three copies of the data", pick: "Not a backup", why: "A wrong delete reaches every copy." },
            { place: "A retry on a payment", pick: "Not enough alone", why: "Add an idempotency key so it happens once." },
            { place: "Five nines for everything", pick: "Too costly", why: "Pick the target from what an hour down costs." },
          ],
        },
      ],
    },
  ],
};

const MONTHS = 12;
const row = (cell: string, n = MONTHS) => Array.from({ length: n }, () => cell);

/** Step 5: one year of a service that fails about monthly. MTBF 720 h; MTTR 1 h, then 6 min; then MTBF 7,200 h instead. */
export const MTBF_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One year, month by month: failures and repairs (illustrative)",
  tapeLabel: "Jan to Dec: ✕ = a failure, with how long the repair took",
  pace: 3.4,
  tapeWide: true,
  vars: [
    { id: "mtbf", label: "MTBF (Mean Time Between Failures)" },
    { id: "mttr", label: "MTTR (Mean Time To Recovery)" },
    { id: "avail", label: "MTBF ÷ (MTBF + MTTR)" },
    { id: "down", label: "Downtime in the year" },
  ],
  frames: [
    {
      vars: { mtbf: "720 h", mttr: "—", avail: "—", down: "—" },
      tape: row(""),
      hot: "mtbf",
      note: "A service runs about <b>720 hours</b> (30 days) between failures. That average uptime is <b>MTBF (Mean Time Between Failures)</b>—about one failure a month.",
    },
    {
      vars: { mtbf: "720 h", mttr: "1 h", avail: "—", down: "—" },
      tape: ["✕1h", "✕1h", ...row("", 10)],
      tapeHot: 1,
      hot: "mttr",
      note: "Each failure takes about <b>1 hour</b> to detect, fix, and recover. That average is <b>MTTR (Mean Time To Recovery)</b>. Down for 1 hour, up for 719.",
    },
    {
      vars: { mtbf: "720 h", mttr: "1 h", avail: "720 ÷ 721 = 99.86%", down: "about 12 h" },
      tape: row("✕1h"),
      hot: "avail",
      tone: "warn",
      note: "Twelve failures of 1 hour is <b>about 12 hours</b> down in the year. Uptime ÷ (uptime + downtime) = 720 ÷ 721 = <b>99.86%</b>. That is not even three nines.",
    },
    {
      vars: { mtbf: "720 h", mttr: "6 min", avail: "720 ÷ 720.1 = 99.99%", down: "about 1.2 h" },
      tape: row("✕6m"),
      tapeHot: 11,
      hot: "mttr",
      tone: "good",
      note: "Now the failures still happen, but each one is fixed in <b>6 minutes</b> (0.1 h). 720 ÷ 720.1 = <b>99.99%</b>, about 1.2 hours down in the year. Ten times faster recovery gave about one more nine.",
    },
    {
      vars: { mtbf: "7,200 h", mttr: "1 h", avail: "7,200 ÷ 7,201 = 99.99%", down: "about 1.2 h" },
      tape: ["", "", "", "", "", "✕1h", "", "", "", "", "", ""],
      tapeHot: 5,
      hot: "mtbf",
      tone: "good",
      note: "The other way to the same number: make failures <b>10 times rarer</b> (MTBF 7,200 h) and keep 1 hour repairs. Same 99.99%. But rarer failures mean better hardware and far more testing, which costs much more.",
    },
    {
      vars: { mtbf: "720 h", mttr: "6 min", avail: "720 ÷ 720.1 = 99.99%", down: "about 1.2 h" },
      tape: row("✕6m"),
      hot: "mttr",
      tone: "good",
      note: "So lower the MTTR first. Two levers: <b>detect fast</b> (health checks and alerts instead of a customer's email) and <b>recover automatically</b> (restart, failover to a spare, roll back the release).",
    },
  ],
};

export const availabilityLesson: Lesson = {
  slug: "availability-reliability-durability",
  title: "Availability, Reliability & Durability",
  noLegend: true,
  subtitle: "Three words people use as one. Turn nines into minutes of downtime, and learn what each one protects.",
  level: "Beginner",
  minutes: 9,
  nodes: [
    // Step 1 and 3: one tiny system
    { id: "user", label: "Users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "app", label: "App", shape: "hex", color: "server", icon: "server", u: 8, v: 8, size: 1.0 },
    { id: "db", label: "Data store", shape: "cyl", color: "db", icon: "db", u: 16, v: 12, size: 1.0 },
    // Step 4: a chain (series) of up to four parts
    { id: "s1", label: "Part 1", shape: "hex", color: "server", icon: "server", u: 6, v: 4, size: 0.9 },
    { id: "s2", label: "Part 2", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 0.9 },
    { id: "s3", label: "Part 3", shape: "hex", color: "server", icon: "server", u: 18, v: 4, size: 0.9 },
    { id: "s4", label: "Part 4", shape: "hex", color: "server", icon: "server", u: 24, v: 4, size: 0.9 },
    // Step 4: a pool (parallel) behind one load balancer
    { id: "lb", label: "Load\nBalancer", shape: "hex", color: "lb", icon: "split", u: 6, v: 4, size: 0.9 },
    { id: "r1", label: "Copy 1", shape: "hex", color: "server", icon: "server", u: 12, v: -1, size: 0.9 },
    { id: "r2", label: "Copy 2", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 0.9 },
    { id: "r3", label: "Copy 3", shape: "hex", color: "server", icon: "server", u: 12, v: 9, size: 0.9 },
    { id: "r4", label: "Copy 4", shape: "hex", color: "server", icon: "server", u: 12, v: 14, size: 0.9 },
    // Step 6: three zones
    { id: "za", label: "Zone A", shape: "zone", tone: "green", u: 7, v: -3.2, w: 6, h: 4.6 },
    { id: "zb", label: "Zone B", shape: "zone", tone: "green", u: 7, v: 1.9, w: 6, h: 4.6 },
    { id: "zc", label: "Zone C", shape: "zone", tone: "green", u: 7, v: 7, w: 6, h: 4.6 },
    { id: "svc", label: "Storage\nservice", shape: "hex", color: "server", icon: "server", u: 1, v: 4, size: 1.0 },
    { id: "ra", label: "Copy A", shape: "cyl", color: "db", icon: "db", u: 10, v: -1, size: 0.85 },
    { id: "rb", label: "Copy B", shape: "cyl", color: "db", icon: "db", u: 10, v: 4, size: 0.85 },
    { id: "rc", label: "Copy C", shape: "cyl", color: "db", icon: "db", u: 10, v: 9, size: 0.85 },
    { id: "bk", label: "Backup", sub: "other account", shape: "cyl", color: "cache", icon: "layers", u: 18, v: 4, size: 0.85 },
  ],
  links: [
    { a: "user", b: "app" },
    { a: "app", b: "db" },
    { a: "user", b: "s1" },
    { a: "s1", b: "s2" },
    { a: "s2", b: "s3" },
    { a: "s3", b: "s4" },
    { a: "user", b: "lb" },
    {
      a: "lb",
      b: "r1",
      via: [
        [9, 4],
        [9, -1],
      ],
    },
    { a: "lb", b: "r2" },
    {
      a: "lb",
      b: "r3",
      via: [
        [9, 4],
        [9, 9],
      ],
    },
    {
      a: "lb",
      b: "r4",
      via: [
        [9, 4],
        [9, 14],
      ],
    },
    {
      a: "svc",
      b: "ra",
      via: [
        [4.5, 4],
        [4.5, -1],
      ],
    },
    { a: "svc", b: "rb" },
    {
      a: "svc",
      b: "rc",
      via: [
        [4.5, 4],
        [4.5, 9],
      ],
    },
    { a: "ra", b: "rb" },
    { a: "rb", b: "bk", dash: true },
  ],
  config: {
    rules: "availability",
    controls: [
      {
        id: "target",
        kind: "slider",
        label: "Availability target",
        help: "Pick a target in nines and read the downtime it allows.",
        values: [99, 99.9, 99.99, 99.999],
        unit: "%",
      },
      {
        id: "mode",
        kind: "choice",
        label: "How parts connect",
        help: "In series: every part must work. In parallel: any one part is enough.",
        options: [
          { value: "serial", label: "In series" },
          { value: "parallel", label: "In parallel" },
        ],
      },
      {
        id: "part",
        kind: "slider",
        label: "Each part is",
        help: "Availability of one part.",
        values: [99, 99.9, 99.99],
        unit: "%",
      },
      { id: "count", kind: "stepper", label: "Parts", help: "How many parts in the chain or the pool.", min: 1, max: 4 },
      {
        id: "shared",
        kind: "toggle",
        label: "Count the one load balancer (99.9%)",
        help: "A shared part in front of the pool can fail too. Example: a 99.99% pool behind the 99.9% balancer ≈ 99.89%.",
      },
    ],
  },
  metricsSpec: [
    { id: "avail", label: "Availability", icon: "heart" },
    { id: "year", label: "Downtime / year", icon: "timer" },
    { id: "month", label: "Downtime / month", icon: "timer" },
    { id: "durab", label: "Durability", icon: "gauge" },
  ],
  learn: [
    "Tell availability, reliability and durability apart",
    "Turn nines into minutes of downtime",
    "Combine parts in series and in parallel",
    "Use MTBF and MTTR to improve availability",
    "Explain how copies give durability",
    "Answer with a target and numbers",
  ],
  steps: [
    base({
      short: "Watch all",
      tag: "PROBLEM",
      title: "Watch the three promises",
      text: [
        `${rpPill("3 Separate Promises", "info")} When a food-delivery app breaks, it fails in one of three totally different ways: the app will not open (<b>Availability</b>), it charges the wrong amount (<b>Reliability</b>), or your order history vanishes (<b>Durability</b>).`,
        rpFlow("Up now? → Availability", "Right work? → Reliability · Data safe? → Durability", "info"),
        rpCard(
          "tip",
          "Think of it like…",
          "A neighborhood cash machine. <b>Availability</b> means the screen is turned on when you walk up. <b>Reliability</b> means it hands you the exact cash you asked for. <b>Durability</b> means your bank balance does not vanish overnight.",
        ),
        rpCard(
          "what",
          "What to explore on the left",
          "Switch across <b>Compare</b>, <b>Availability</b>, <b>Reliability</b>, and <b>Durability</b>, then tap the infographic chips below to see what each promise protects and what it costs.",
        ),
      ],
      overview: {
        tone: "light",
        title: "When something breaks, which promise broke?",
        context:
          "One food order, three failures. The app did not open. The work was wrong. The data is gone. Each one is a different promise, with a different cost.",
        stages: [],
        workflow: [
          { name: "Compare", what: "All three side by side, at once.", scene: promiseCompareScene },
          { name: "Availability", what: "Is it up? Kill the server and watch the clock.", scene: availabilityScene },
          { name: "Reliability", what: "Is the work right? Retry with and without a key.", scene: reliabilityScene },
          { name: "Durability", what: "Is the data there? Lose a disk or a zone.", scene: durabilityScene },
        ],
        infographic: AVAILABILITY_INFOGRAPHIC,
      },
      learned: 1,
    }),
    base({
      short: "Three words",
      tag: "PROBLEM",
      title: "Up, right, safe: three different failures",
      show: ["user", "app", "db"],
      state: { app: "ok", db: "ok" },
      flows: [
        { from: "user", to: "app", kind: "request", count: 2, speed: 0.4 },
        { from: "app", to: "db", kind: "request", count: 1, speed: 0.5 },
      ],
      focus: [
        {
          id: "down",
          label: "Not available",
          view: {
            state: { app: "down", db: "ok" },
            flows: [{ from: "user", to: "app", kind: "fail", count: 2, speed: 0.3, label: "no response", labelIcon: "warn" }],
            badges: { app: { text: "down", tone: "bad", icon: "warn" }, db: { text: "data intact", tone: "good", icon: "db" } },
          },
          html: true,
          text: [
            `${rpPill("Availability Failure", "bad")} The app server is offline, so nobody can use it right now—even though every record in the database is completely intact.`,
            rpFlow("User → App (down)", "No response · Data still safe", "bad"),
            rpCard(
              "what",
              "What broke",
              "<b>Availability</b> asks one simple question: <i>is it up and answering right now?</i> Here the doors are locked, so availability failed while durability held.",
            ),
          ].join(""),
        },
        {
          id: "wrong",
          label: "Not reliable",
          view: {
            state: { app: "ok", db: "ok" },
            flows: [
              { from: "user", to: "app", kind: "request", count: 1, speed: 0.4 },
              { from: "app", to: "user", kind: "response", count: 1, speed: 0.4, label: "wrong total", labelIcon: "warn" },
            ],
            badges: { app: { text: "up, but wrong", tone: "warn", icon: "warn" } },
          },
          html: true,
          text: [
            `${rpPill("Reliability Failure", "warn")} The app answers every request quickly, so uptime looks like 100%—yet the order total is wrong.`,
            rpFlow("User → App (up)", "Fast reply, wrong total", "warn"),
            rpCard(
              "bad",
              "Why this failure hides",
              "<b>Reliability</b> asks: <i>does it do the right work accurately over time?</i> Being up and fast is useless if the bill is wrong or a payment charges twice.",
            ),
          ].join(""),
        },
        {
          id: "lost",
          label: "Not durable",
          view: {
            state: { app: "ok", db: "down" },
            flows: [
              { from: "user", to: "app", kind: "request", count: 1, speed: 0.4 },
              { from: "app", to: "db", kind: "fail", count: 1, speed: 0.4 },
            ],
            badges: {
              app: { text: "up and fast", tone: "good", icon: "heart" },
              db: { text: "data lost", tone: "bad", icon: "warn" },
            },
          },
          html: true,
          text: [
            `${rpPill("Durability Failure", "bad")} The app server runs smoothly, but the stored database records are gone.`,
            rpFlow("App (up) → Data store (lost)", "Saved records vanished", "bad"),
            rpCard(
              "bad",
              "What broke",
              "<b>Durability</b> asks: <i>is my saved data still there?</i> Once written data vanishes, even a fast, healthy app cannot bring it back.",
            ),
          ].join(""),
        },
      ],
      text: [
        `${rpPill("Up vs Right vs Safe", "info")} Beginners often say “reliable” for everything. Engineers split that into three separate promises: <b>availability</b> (is it up now?), <b>reliability</b> (does it give correct results over time?), and <b>durability</b> (is saved data still there?).`,
        rpCard(
          "tip",
          "Think of it like…",
          "A restaurant kitchen. <b>Availability</b> is the doors being open. <b>Reliability</b> is getting the exact dish you ordered without mistakes. <b>Durability</b> is the recipe book staying safe even if a stove breaks.",
        ),
        rpCard(
          "what",
          "Tap all 3 states on the diagram",
          "Switch between <b>Not available</b>, <b>Not reliable</b>, and <b>Not durable</b> to see how the exact same system can fail one promise while passing the other two.",
        ),
      ],
      note: {
        type: "tip",
        title: "ONE LINE EACH",
        text: "Availability: up now. Reliability: correct over time. Durability: data still there. A system can fail one and pass the other two.",
      },
      learned: 1,
    }),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "Same system, three different questions",
      text: [
        `${rpPill("Side-by-Side Map", "info")} Interviewers often ask about one of these three words to check whether you mix them up. Walk through the five rows to lock in the question, metric, failure symptom, fix, and real-world example for each.`,
        rpFlow("Question → Metric", "Failure look → Engineering fix", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Three different report cards for the same student: <b>showing up to class</b> (Availability), <b>getting exam answers right</b> (Reliability), and <b>never losing your notebook</b> (Durability).",
        ),
        rpCard(
          "what",
          "Press Next row by row",
          "Notice how <b>HA (High Availability)</b> keeps the doors open, testing and safe releases keep results accurate, and multi-zone copies plus backups keep data alive.",
        ),
      ],
      board: {
        mode: "columns",
        prompt: "Availability vs reliability vs durability",
        compare: {
          rows: ["Question", "Measured as", "Failure looks like", "Improved by", "Example"],
          reveal: true,
          guided: true,
          notes: [
            "Three different questions about the same system. An interviewer who asks for one is not asking for the others.",
            "Availability is a percentage of time (or of requests) that work: the nines. Reliability is how rarely it fails or gives wrong results, tracked with MTBF (Mean Time Between Failures). Durability is the chance a stored object is not lost.",
            "Unavailable is visible at once. Unreliable can hide: the page loads but the number is wrong. Lost data is only noticed when someone asks for it.",
            "Availability: redundancy and fast recovery. Reliability: testing, safe releases, retries. Durability: copies in other zones, plus backups.",
            "One system can be strong in one and weak in another: an object store may be unreachable for minutes yet lose nothing.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Availability</b>: is it up now? Measured in nines.",
              "<b>Reliability</b>: does it stay correct over time?",
              "<b>Durability</b>: is stored data still there years later?",
            ],
          },
        },
        columns: [
          { id: "a", label: "Availability" },
          { id: "r", label: "Reliability" },
          { id: "d", label: "Durability" },
        ],
        cards: [
          { id: "a1", text: "Can I use it right now?", col: "a" },
          { id: "a2", text: "Uptime %: the nines", col: "a" },
          { id: "a3", text: "Timeouts, 503s, a down site", col: "a", tone: "bad" },
          { id: "a4", text: "Redundancy, fast recovery", col: "a", tone: "good" },
          { id: "a5", text: "Checkout API at peak", col: "a" },
          { id: "r1", text: "Is it correct over time?", col: "r" },
          { id: "r2", text: "Failure rate, MTBF", col: "r" },
          { id: "r3", text: "Wrong totals, crashes, flaky errors", col: "r", tone: "bad" },
          { id: "r4", text: "Testing, safe releases, retries", col: "r", tone: "good" },
          { id: "r5", text: "An order total that is always right", col: "r" },
          { id: "d1", text: "Is my data still there?", col: "d" },
          { id: "d2", text: "Chance an object is lost", col: "d" },
          { id: "d3", text: "Missing or corrupted data", col: "d", tone: "bad" },
          { id: "d4", text: "Copies in other zones, backups", col: "d", tone: "good" },
          { id: "d5", text: "A photo archive", col: "d" },
        ],
      },
      note: {
        type: "insight",
        title: "THEY CAN DISAGREE",
        text: "Up and wrong, down and safe, up and losing data. Name the one you mean before you pick a design.",
      },
      learned: 1,
    }),
    base({
      short: "Nines",
      tag: "TECHNIQUE",
      title: "Nines to minutes of downtime",
      show: ["user", "app"],
      state: { app: "ok" },
      captions: { app: "99.9% available" },
      flows: [{ from: "user", to: "app", kind: "request", count: 3, speed: 0.4 }],
      badges: { app: { text: "8.76 h down / year", tone: "good", icon: "clock" } },
      metrics: { avail: ["99.9%", "good"], year: ["8.76 h"], month: ["43.8 min"] },
      text: [
        `${rpPill("Counting in Nines", "info")} <b>Availability</b> = uptime ÷ (uptime + downtime), quoted in “nines.” <b>99.9%</b> sounds almost perfect, yet in a 365-day year it still allows <b>8.76 hours</b> of downtime.`,
        rpFlow("99.9% → 8.76 hours/yr", "99.99% → 52.6 minutes/yr", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "A store's allowed closed time per year. Slide the target on the left: <b>99%</b> is <b>3.65 days</b>, <b>99.9%</b> is <b>8.76 hours</b>, <b>99.99%</b> is <b>52.6 minutes</b>, and <b>99.999%</b> is <b>5.26 minutes</b>.",
        ),
        rpCard(
          "why",
          "Why not chase five nines everywhere?",
          "<b>Each extra nine is 10x less downtime</b>, yet usually costs far more than 10x in extra servers, multi-region setups, and engineering effort. Pick your target from what an hour of downtime actually costs the business.",
        ),
        rpCard(
          "what",
          "SLI, SLO, and SLA in plain English",
          "Teams measure an <b>SLI (Service Level Indicator)</b> like percent of successful requests, set an internal goal called an <b>SLO (Service Level Objective)</b> such as 99.99%, and sign a customer contract called an <b>SLA (Service Level Agreement)</b> with credits if they miss it.",
        ),
      ],
      note: {
        type: "warn",
        title: "WHAT COUNTS AS DOWN",
        text: "Planned maintenance counts unless the SLA (Service Level Agreement) excludes it. Global teams often count failed requests as their SLI (Service Level Indicator) and turn this target into an SLO (Service Level Objective).",
      },
      changed: ["365-day year", "Per month = a year ÷ 12", "Illustrative targets, not a promise from any provider"],
      config: {
        set: { mode: "single", target: 99.9, part: 99.9, count: 1, shared: false },
        hide: ["mode", "part", "count", "shared"],
        try: { control: "target", text: "Go from 99% to 99.999% and watch the downtime shrink 10x each time." },
      },
      learned: 2,
    }),
    base({
      short: "Series, parallel",
      tag: "TECHNIQUE",
      title: "Combine parts: series and parallel",
      show: ["user", "s1", "s2", "s3"],
      state: { s1: "ok", s2: "ok", s3: "ok" },
      captions: { s1: "each 99.9%" },
      flows: [
        { from: "user", to: "s1", kind: "request", count: 2, speed: 0.4 },
        { from: "s1", to: "s2", kind: "request", count: 1, speed: 0.4 },
        { from: "s2", to: "s3", kind: "request", count: 1, speed: 0.4 },
      ],
      badges: { s3: { text: "chain 99.7%", tone: "warn", icon: "gauge" } },
      metrics: { avail: ["99.7%", "warn"], year: ["26.3 h"], month: ["2.19 h"] },
      text: [
        `${rpPill("Series vs Parallel Math", "info")} Real apps chain services together and run spare copies side by side. How you wire parts changes total availability dramatically.`,
        rpFlow("Series: 0.999 × 0.999 × 0.999", "99.7% (~26.3 h/yr down)", "warn"),
        rpFlow("Parallel: 1 − (0.01 × 0.01)", "99.99% (~52.6 min/yr down)", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Airport checkpoints vs. grocery checkout lanes. <b>In series</b> (ID check, bag scan, boarding gate), every part must work—so availabilities multiply and a chain is weaker than its weakest link. <b>In parallel</b> (two lanes side by side), any one part is enough, so failure chances multiply: two 99% parts are both down only 1% × 1% = 0.01% of the time (<b>99.99%</b>).",
        ),
        rpCard(
          "bad",
          "Watch out for the shared SPOF (Single Point of Failure)",
          "Parallel math assumes parts fail <b>independently</b>. Switch to parallel, set 2 parts at 99%, then toggle on the single load balancer: one shared 99.9% balancer is a <b>SPOF (Single Point of Failure)</b> that <b>caps the pool</b> near 99.9%, no matter how many servers sit behind it. Real <b>HA (High Availability)</b> removes every single point of failure.",
        ),
      ],
      note: {
        type: "tip",
        title: "INTERVIEW: A CALLS B AND C",
        text: "All three at 99.9% in series is about 99.7%. Adding a second copy of B in parallel lifts B to 99.9999%, so the chain reaches about 99.8%. Where to place redundancy is the next lesson.",
      },
      changed: ["Parts assumed to fail independently", "Illustrative availabilities"],
      config: {
        set: { mode: "serial", target: 99.9, part: 99.9, count: 3, shared: false },
        hide: ["target"],
        try: {
          control: "mode",
          text: "Try series with 3 parts, then parallel with 2 parts at 99%. Then count the load balancer.",
        },
      },
      learned: 3,
    }),
    base({
      short: "MTBF, MTTR",
      tag: "TECHNIQUE",
      title: "Fail less, or recover faster?",
      text: [
        `${rpPill("Two Levers for Uptime", "info")} Two clocks govern availability: <b>MTBF (Mean Time Between Failures)</b>—how long a service runs before breaking—and <b>MTTR (Mean Time To Recovery)</b>—how long it takes to notice, fix, and restore it.`,
        rpFlow("Availability = MTBF ÷ (MTBF + MTTR)", "720 ÷ 720.1 = 99.99%", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "A flat tire on a highway trip. Engineering an indestructible tire (10x higher MTBF) costs a fortune. Keeping a spare tire and fast jack in the trunk so you swap it in <b>6 minutes</b> instead of <b>1 hour</b> (10x lower MTTR) gets you moving again for far less effort.",
        ),
        rpCard(
          "good",
          "Why shrinking MTTR wins first",
          "Step through the year on the left. Failing monthly with 1-hour repairs gives <b>99.86%</b> (~12 hours down). Cutting recovery to 6 minutes jumps to <b>99.99%</b> (~1.2 hours down)—the same gain as making failures 10x rarer. Fast health checks, alerts, and automatic failover also keep your <b>RTO (Recovery Time Objective)</b> low.",
        ),
      ],
      sim: MTBF_SIM,
      note: {
        type: "insight",
        title: "THE CHEAP LEVER",
        text: "Cut MTTR (Mean Time To Recovery) tenfold and you gain about one nine. Fast detection (health checks, alerts) and automatic recovery (restart, failover, rollback) are the levers.",
      },
      learned: 4,
    }),
    base({
      short: "Durability",
      tag: "TECHNIQUE",
      title: "Durability: copies in different zones",
      show: ["svc", "za", "zb", "zc", "ra", "rb", "rc", "bk"],
      state: { svc: "ok", ra: "ok", rb: "ok", rc: "ok", bk: "ok" },
      focus: [
        {
          id: "write",
          label: "A write",
          view: {
            flows: [
              { from: "svc", to: "ra", kind: "request", count: 1, speed: 0.45 },
              { from: "svc", to: "rb", kind: "request", count: 1, speed: 0.45 },
              { from: "svc", to: "rc", kind: "request", count: 1, speed: 0.45 },
            ],
            badges: { svc: { text: "saved in 3 zones", tone: "good", icon: "layers" } },
          },
          html: true,
          text: [
            `${rpPill("1 · Multi-Zone Write", "ok")} Each write is saved in three separate zones before it counts as done.`,
            rpFlow("Write → Zone A + Zone B + Zone C", "Ack after 3 copies save", "ok"),
            rpCard(
              "why",
              "Why separate zones?",
              "Zones have independent power, cooling, and networks—so a broken disk or building outage only ever hits one copy.",
            ),
          ].join(""),
        },
        {
          id: "lose",
          label: "Lose a copy",
          view: {
            state: { rb: "down" },
            flows: [
              { from: "ra", to: "svc", kind: "response", count: 1, speed: 0.45, label: "read still works", labelIcon: "heart" },
            ],
            badges: { rb: { text: "copy lost", tone: "bad", icon: "warn" } },
          },
          html: true,
          text: [
            `${rpPill("2 · Copy Lost", "warn")} A disk, server, or entire zone fails and one copy disappears.`,
            rpFlow("Zone B fails", "Zone A & C keep serving reads", "ok"),
            rpCard(
              "good",
              "Zero data lost",
              "The two surviving copies still answer every read. Hardware breaks all the time at scale, and users never feel it.",
            ),
          ].join(""),
        },
        {
          id: "rebuild",
          label: "Rebuild",
          view: {
            state: { rb: "ghost" },
            flows: [{ from: "ra", to: "rb", kind: "heavy", count: 1, speed: 0.4, label: "copy again", labelIcon: "rotate" }],
            badges: { rb: { text: "new copy", tone: "warn", icon: "clock" } },
          },
          html: true,
          text: [
            `${rpPill("3 · Auto-Rebuild", "info")} The storage service quietly copies data from a healthy survivor onto a fresh disk.`,
            rpFlow("Survivor copy → New hardware", "Back to 3 copies automatically", "ok"),
            rpCard(
              "why",
              "Beat the next failure",
              "Rebuilding fast gets you back to three copies long before a second simultaneous failure is likely—nobody even noticed.",
            ),
          ].join(""),
        },
        {
          id: "unreach",
          label: "Durable, not available",
          view: {
            state: { svc: "down" },
            badges: {
              svc: { text: "unreachable for 10 min", tone: "bad", icon: "warn" },
              rb: { text: "data safe: 11 nines", tone: "good", icon: "heart" },
            },
          },
          html: true,
          text: [
            `${rpPill("4 · Durable ≠ Available", "warn")} The front door is down for ten minutes, yet every saved byte is completely safe on disk.`,
            rpFlow("Front door down 10 min", "Data still safe (11 nines)", "warn"),
            rpCard(
              "tip",
              "Two numbers for two things",
              "A cloud object store can be <b>99.99% available</b> and <b>11 nines durable</b> at the same time—temporarily unreachable does not mean lost.",
            ),
          ].join(""),
        },
        {
          id: "delete",
          label: "A bad delete",
          view: {
            state: { ra: "down", rb: "down", rc: "down" },
            flows: [
              { from: "svc", to: "ra", kind: "fail", count: 1, speed: 0.4 },
              { from: "svc", to: "rb", kind: "fail", count: 1, speed: 0.4 },
              { from: "svc", to: "rc", kind: "fail", count: 1, speed: 0.4 },
            ],
            badges: {
              svc: { text: "delete sent", tone: "warn", icon: "warn" },
              rb: { text: "deleted in all 3", tone: "bad", icon: "warn" },
              bk: { text: "restore from here", tone: "good", icon: "rotate" },
            },
          },
          html: true,
          text: [
            `${rpPill("5 · Bad Delete", "bad")} Replication copies a mistake just as faithfully as good data.`,
            rpFlow("Wrong delete → All 3 zones", "Restore from isolated backup", "bad"),
            rpCard(
              "bad",
              "Only backups save you from humans",
              "A wrong delete or corrupting bug wipes every live copy at once. Only separate backups, versioning, and a tested <b>DR (Disaster Recovery)</b> plan bring it back.",
            ),
          ].join(""),
        },
      ],
      metrics: { avail: ["99.99%", "good"], year: ["52.6 min"], month: ["4.38 min"], durab: ["11 nines", "good"] },
      text: [
        `${rpPill("11 Nines Durability", "ok")} <b>Durability</b> comes from keeping copies in 3 separate zones and rebuilding fast when hardware dies. Tap all five buttons above the diagram to walk through every failure mode.`,
        rpFlow("11 nines = 99.999999999%", "~1 in 10 million objects every 10,000 years", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Keeping copies of your passport in three different cities instead of three folders on one laptop. If one city has a blackout, the other two copies survive—and you immediately send a fresh copy to a third city.",
        ),
        rpCard(
          "what",
          "Design target, RPO, and erasure coding",
          "<b>Eleven nines</b> (<b>99.999999999%</b>) means about one object lost per <b>10 million objects every 10,000 years</b>—a <b>design target, not a promise</b>. Erasure coding reaches similar durability with less storage space. In <b>DR (Disaster Recovery)</b> planning, pair durability with <b>RPO (Recovery Point Objective)</b>—the maximum recent data you can afford to lose.",
        ),
      ],
      note: {
        type: "warn",
        title: "REPLICATION IS NOT A BACKUP",
        text: "Copies protect against hardware loss. A wrong delete or corruption is copied too. Add isolated backups and versioning against human error.",
      },
      changed: ["Illustrative example: 99.99% available, 11 nines durable", "3 copies in 3 zones, backups kept separately"],
      learned: 5,
    }),
    base({
      short: "Sort them",
      tag: "TECHNIQUE",
      title: "Which word matters here?",
      text: [
        `${rpPill("Quick Practice", "info")} Each card is a real system or failure from an interview. Sort it into the promise that matters most.`,
        rpFlow("Up now? → Availability", "Right? → Reliability · Still there? → Durability", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Diagnosing a customer complaint in one question: <b>cannot reach it</b> (Availability), <b>wrong answer or crash</b> (Reliability), or <b>saved data vanished</b> (Durability). Tap a card, then tap its column.",
        ),
      ],
      board: {
        mode: "sort",
        prompt: "Tap a card, then the word it belongs to.",
        columns: [
          { id: "a", label: "Availability", help: "Is it up?", tone: "good" },
          { id: "r", label: "Reliability", help: "Is it correct?", tone: "warn" },
          { id: "d", label: "Durability", help: "Is it still there?", tone: "bad" },
        ],
        cards: [
          {
            id: "checkout",
            text: "Checkout API at peak sale",
            col: "a",
            why: "Every minute it is unreachable loses orders. What matters is being up: availability.",
          },
          {
            id: "photos",
            text: "Photo archive kept for years",
            col: "d",
            why: "It can be slow or briefly down. It must never lose a photo: durability.",
          },
          {
            id: "ledger",
            text: "Bank ledger: no entry may vanish",
            col: "d",
            why: "A lost entry cannot be recreated. The stored record must survive: durability.",
          },
          {
            id: "search",
            text: "Search box that must always respond",
            col: "a",
            why: "Users just need an answer from it now. Staleness is tolerable, being down is not: availability.",
          },
          {
            id: "total",
            text: "Returns a wrong total",
            col: "r",
            why: "It is up and fast but incorrect. Behaving correctly is reliability.",
          },
          {
            id: "upload",
            text: "Lost the user's upload",
            col: "d",
            why: "The service ran fine but the stored data is gone: durability.",
          },
          {
            id: "503",
            text: "Site shows a 503 page for ten minutes",
            col: "a",
            why: "The service cannot be used for ten minutes: availability.",
          },
          {
            id: "crash",
            text: "Crashes on certain inputs, every week",
            col: "r",
            why: "It works until a certain input breaks it. Failing repeatedly over time is reliability.",
          },
        ],
      },
      note: {
        type: "tip",
        title: "ASK THE QUESTION",
        text: "Is it up, is it right, is it still there? One question per word.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        `${rpPill("Interview Blueprint", "ok")} Four crisp sentences answer “what availability would you target and how?” Name a target, convert it to minutes, and give one concrete move for each of the three promises.`,
        rpFlow("Target & minutes → HA + low MTTR", "Testing & idempotency → Multi-zone durability", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "A 30-second elevator pitch for your architecture: state your <b>SLO (Service Level Objective)</b> in minutes, explain how <b>HA (High Availability)</b> and fast <b>MTTR (Mean Time To Recovery)</b> keep it up, how tests keep it right, and how 3-zone copies plus backups keep data safe.",
        ),
        rpCard(
          "what",
          "Tap every card to check yourself",
          "Flip cards <b>1–4</b> for the spoken answer, then flip the <b>Recall</b> cards to lock in the nines table, series/parallel math, <b>MTBF (Mean Time Between Failures)</b> vs <b>MTTR (Mean Time To Recovery)</b>, and 11-nines durability.",
        ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "s1",
            text: "1. Target",
            sub: "and downtime",
            back: "For checkout I would target 99.99%, about 52 minutes of downtime a year, set by what an hour of outage costs.",
          },
          {
            id: "s2",
            text: "2. Availability",
            sub: "stay up",
            back: "Copies of each part in separate zones, and fast detection and automatic failover so repairs take minutes.",
          },
          {
            id: "s3",
            text: "3. Reliability",
            sub: "stay correct",
            back: "Test and roll out releases gradually with a way back, and watch error rates so up never means wrong.",
          },
          {
            id: "s4",
            text: "4. Durability",
            sub: "keep the data",
            back: "Three copies in different zones, plus backups and versioning for bad deletes.",
          },
          {
            id: "n1",
            text: "Recall: nines",
            sub: "per year",
            back: "99%: 3.65 days · 99.9%: 8.76 h · 99.99%: 52.6 min · 99.999%: 5.26 min. Each nine is 10x less.",
          },
          {
            id: "n2",
            text: "Recall: combining",
            sub: "series, parallel",
            back: "Series multiplies: 3 × 99.9% = 99.7%. Parallel: 1 − (1 − a)ⁿ, so 2 × 99% = 99.99%, if failures are independent.",
          },
          {
            id: "n3",
            text: "Recall: MTBF, MTTR",
            sub: "the formula",
            back: "Availability = MTBF (Mean Time Between Failures) ÷ (MTBF + MTTR (Mean Time To Recovery)). 10x faster recovery gains about one nine.",
          },
          {
            id: "n4",
            text: "Recall: eleven nines",
            sub: "durability",
            back: "99.999999999%: about 1 object in 10 million lost per 10,000 years. A design target, not availability.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Three different words · nines to minutes · series multiplies, parallel redundancy · MTTR (Mean Time To Recovery) before MTBF (Mean Time Between Failures) · replication is not backup.",
      },
      learned: 6,
    }),
  ],
};
