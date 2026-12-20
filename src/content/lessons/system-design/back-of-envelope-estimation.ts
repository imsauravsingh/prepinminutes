import type { InfographicSpec } from "@/components/infographic/types";
import { side } from "./requirements-engineering";
import type { DatabaseFrame, DatabaseLesson, DatabaseTable } from "@/components/database/types";
import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";
import { estimationView } from "@/components/lessons/rules/estimation";

/*
 * Back-of-the-Envelope Estimation (FND). Same URL shortener as the Requirements lesson:
 * 100M new links a month, 100 reads per write, links kept 5 years, ~500 B per link.
 * Engines per step: 1 overview + PrepDB drill-down · 2 flip · 3 comparison · 4–6 diagram + Try It (rules: estimation)
 * · 7 comparison · 8 sort · 9 columns · 10 columns.
 * Coverage: numbers to remember · rounding · users → req/s → servers · storage with copies
 * · bandwidth and cache (80/20) · the full worked answer · sanity checks · how to say it.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Defaults every Try It step starts from (the URL shortener's numbers). */
const URL_SHORTENER = { links: 1e8, ratio: 100, size: 500, years: 5, hot: 0.2 };

/** Step 8: estimates to sort. Exported for the checks. */
export const SANITY_CARDS: BoardCard[] = [
  { id: "w", text: "40 new links per second", col: "ok", why: "100M ÷ 2.5M seconds in a month = 40. Sensible." },
  { id: "r", text: "4,000 redirects per second on average", col: "ok", why: "40 writes × 100 reads each. Sensible." },
  { id: "s", text: "3 TB of links after 5 years", col: "ok", why: "6B links × 500 B = 3 TB. Sensible, before copies." },
  {
    id: "pb",
    text: "50 PB of storage",
    col: "off",
    why: "That's 8 MB per link. A link is a short code and a URL: ~500 B. Off by about 10,000×.",
  },
  {
    id: "one",
    text: "One app server is enough at peak",
    col: "off",
    why: "Peak is ~10K req/s and one server takes ~5K. You need at least 2, plus a spare.",
  },
  { id: "c", text: "The cache needs about 40 GB", col: "ok", why: "400M reads a day × 20% hot × 500 B. Fits on one machine." },
  {
    id: "bw",
    text: "5 GB/s of traffic out at peak",
    col: "off",
    why: "10K redirects × 500 B = 5 MB/s, not GB. Someone used 500 KB per response.",
  },
  { id: "d", text: "400 million redirects a day", col: "ok", why: "4,000 a second × 100K seconds in a day. Sensible." },
  {
    id: "y",
    text: "Writes: 10 per day",
    col: "off",
    why: "100M a month is about 3M a day. Off by 300,000×: check the unit (per second, per day, per month).",
  },
];

/*
 * The "Start here" drill-down (PrepDB with a chain of plain tables): what we assume → each number worked out from the
 * rows above it, as a tree: traffic, then storage, then bandwidth, cache and servers. Every row is one sum and its answer.
 */
type Row = [id: string, sum: string, answer: string, at: number];

const INPUTS = "Assumptions";
export const ASSUMPTIONS: [id: string, what: string, value: string][] = [
  ["users", "Daily users", "10M"],
  ["opens", "Opens each", "40 a day"],
  ["links", "New links", "100M/month"],
  ["size", "One link", "500 B"],
  ["keep", "Keep links", "5 years"],
];

/** The five things to work out. A click on one opens the frame with the same name. */
const PLAN = "To work out";
const QUESTIONS = ["Peak load", "Storage", "Bandwidth", "Cache", "Servers"];

/** Derived tables, left to right. `at` is the frame where the row first appears. */
export const SUMS: Record<string, Row[]> = {
  "Per day": [["reads-day", "10M users × 40", "400M opens", 2]],
  "Per second": [
    ["reads", "400M ÷ 100K", "4,000 reads/s", 3],
    ["writes", "100M ÷ 2.5M", "40 writes/s", 4],
  ],
  Load: [
    ["average", "4,000 + 40", "4,040/s avg", 5],
    ["peak", "4,040 × 2.5", "10K/s peak", 5],
  ],
  "Stored data": [
    ["month", "100M × 500 B", "50 GB/month", 6],
    ["total", "100M × 60 months", "6B links", 7],
    ["one-copy", "6B × 500 B", "3 TB", 7],
    ["copies", "3 TB × 3 copies", "9 TB", 8],
  ],
  Network: [
    ["out", "10K × 500 B", "5 MB/s out", 9],
    ["in", "40 × 2.5 × 500 B", "50 KB/s in", 9],
  ],
  "Hot cache": [
    ["hot", "400M × 20%", "80M reads", 10],
    ["memory", "80M × 500 B", "40 GB", 10],
  ],
  Machines: [
    ["needed", "10K ÷ 5K each", "2 servers", 11],
    ["app", "2 + 1 spare", "3 app servers", 11],
    ["db", "9 TB ÷ 4 TB each", "3 DB machines", 12],
  ],
};

interface Calc {
  label: string;
  note: string;
  /** Tables on screen, left to right. The last one is the one being worked out. */
  show: string[];
  /** Rows ("table/rowId") the newest numbers are computed from. */
  from?: string[];
  explain: string[];
}

const CALCS: Calc[] = [
  {
    label: "Assumptions",
    note: "Start with a few round inputs and say them out loud.",
    show: [INPUTS],
    explain: [
      "Our app is a URL shortener. People make short links, and other people open them.",
      "In an interview, say: “Let me assume 10M daily users, each opening 40 links a day.” Then ask if that sounds fair.",
      "Every later number comes from these five rows. If one changes, you redo only the sums below it.",
    ],
  },
  {
    label: "The plan",
    note: "Five questions to answer. Press Next, or tap one to jump to it.",
    show: [INPUTS, PLAN],
    from: ASSUMPTIONS.map(([id]) => `${INPUTS}/${id}`),
    explain: [
      "Tell the interviewer what you will work out before you start. It shows you have a plan.",
      "Requests come first, because the server, cache and network sums all use them. Storage mostly needs the link count and size.",
      "Each answer points to one part of the design: how many servers, how big a database, how much cache.",
    ],
  },
  {
    label: "Reads a day",
    note: "Daily users × actions each = requests a day.",
    show: [INPUTS, "Per day"],
    from: [`${INPUTS}/users`, `${INPUTS}/opens`],
    explain: [
      "Say: “10M users open 40 links each, so that is 400M opens a day.”",
      "An open is a read: the app looks up the long address and sends the user there.",
      "Start per day because it is easy to picture. A server, though, is measured per second, so we convert next.",
    ],
  },
  {
    label: "Reads a second",
    note: "Per day ÷ 100K = per second.",
    show: [INPUTS, "Per day", "Per second"],
    from: ["Per day/reads-day"],
    explain: [
      "A day has 24 × 60 × 60 = 86,400 seconds. Call it 100K, so you only have to drop five zeros.",
      "Say: “400M a day is about 4,000 reads a second.” The exact figure is about 4,600, close enough to pick a design.",
      "Requests a second is often called QPS, short for queries per second.",
    ],
  },
  {
    label: "Writes a second",
    note: "New links a month ÷ 2.5M seconds in a month.",
    show: [INPUTS, "Per second"],
    from: [`${INPUTS}/links`],
    explain: [
      "A write saves a new link. A month is about 2.6M seconds, so call it 2.5M.",
      "Say: “100M new links a month is about 40 writes a second.”",
      "Now compare: 4,000 reads to 40 writes is 100 to 1. This app mostly reads, so a cache will help a lot.",
    ],
  },
  {
    label: "Peak load",
    note: "Add reads and writes, then multiply for the busy hour.",
    show: ["Per second", "Load"],
    from: ["Per second/reads", "Per second/writes"],
    explain: [
      "The average is 4,000 + 40 = 4,040 requests a second. But people are not spread evenly over the day.",
      "Say: “I will assume the peak is 2.5 times the average.” 4,040 × 2.5 = 10,100, so call it 10K.",
      "Size servers for the peak. A system sized for the average fails at the busiest moment.",
    ],
  },
  {
    label: "Data a month",
    note: "New items × size of one item.",
    show: [INPUTS, "Stored data"],
    from: [`${INPUTS}/links`, `${INPUTS}/size`],
    explain: [
      "One link is a short code, a long address and some dates. 500 bytes (500 B) is a fair round size.",
      "Say: “100M links × 500 B is 50 GB of new data a month.” That is under 2 GB a day.",
      "Only writes add data. Opening a link stores nothing new in this simple design.",
    ],
  },
  {
    label: "Storage",
    note: "Count every link you keep, then × size.",
    show: [INPUTS, "Stored data"],
    from: [`${INPUTS}/links`, `${INPUTS}/size`, `${INPUTS}/keep`],
    explain: [
      "Five years is 60 months. 100M links × 60 = 6B links kept.",
      "6B × 500 B = 3 TB. Say: “About 3 TB after five years, for one copy.”",
      "This tells the interviewer the data is small. You do not need a huge database cluster just to hold it.",
    ],
  },
  {
    label: "3 copies",
    note: "Real storage = one copy × number of copies.",
    show: [INPUTS, "Stored data"],
    from: [`${INPUTS}/links`, `${INPUTS}/size`, `${INPUTS}/keep`],
    explain: [
      "One copy is risky: if that disk dies, the links are gone. So databases usually keep 3 copies.",
      "Say: “3 TB × 3 copies is 9 TB.”",
      "Forgetting copies is a very common mistake. Indexes and free space add more, which you can mention in one line.",
    ],
  },
  {
    label: "Bandwidth",
    note: "Requests a second × size of one reply.",
    show: [INPUTS, "Load", "Network"],
    from: ["Load/peak", `${INPUTS}/size`],
    explain: [
      "Bandwidth is how much data moves each second. Out: 10K replies × 500 B = 5 MB a second.",
      "In is tiny: peak writes are 40 × 2.5 = 100 a second, and 100 × 500 B = 50 KB a second.",
      "Say: “The network is not a problem here.” For photos or video it often is, so always check.",
    ],
  },
  {
    label: "Cache",
    note: "Keep the hot 20% of a day’s reads in memory.",
    show: [INPUTS, "Per day", "Hot cache"],
    from: ["Per day/reads-day", `${INPUTS}/size`],
    explain: [
      "A few links get most of the clicks. A common guess is to cache 20% of a day’s reads.",
      "400M × 20% = 80M, and 80M × 500 B = 40 GB. This is a high guess, because popular links repeat.",
      "Say: “40 GB fits in one 64 GB cache machine.” A cache means most reads never reach the database.",
    ],
  },
  {
    label: "Servers",
    note: "Peak load ÷ what one server can do, plus a spare.",
    show: ["Load", "Machines"],
    from: ["Load/peak"],
    explain: [
      "Assume one app server handles 5K simple requests a second. Say this is an assumption you would test.",
      "10K ÷ 5K = 2 servers. Add 1 spare, so 3.",
      "The spare matters: if one server dies or is being updated, the other two can still carry the peak.",
    ],
  },
  {
    label: "DB machines",
    note: "Total storage ÷ what one machine holds.",
    show: ["Stored data", "Machines"],
    from: ["Stored data/copies"],
    explain: [
      "Assume one database machine holds 4 TB. 9 TB ÷ 4 TB = 2.25, so round up to 3.",
      "Round up, because you cannot buy a quarter of a machine. 3 also lets each copy sit on its own machine.",
      "Disks fill up and links may grow, so say you would add machines before they are full.",
    ],
  },
  {
    label: "The answer",
    note: "Say the result in three lines. Tap a number to see it again.",
    show: ["Load", "Stored data", "Machines"],
    from: ["Load/peak", "Stored data/copies"],
    explain: [
      "Say: “About 10K requests a second at peak, 9 TB of data, 40 GB of cache, 3 app servers and 3 database machines.”",
      "Then say what it means: the data is small and reads are heavy, so the design is built around a cache.",
      "That last line is what the interviewer wants: numbers that lead to a decision.",
    ],
  },
];

function calcTables(calc: Calc, at: number): DatabaseTable[] {
  const table = (name: string, columns: string[], rows: DatabaseTable["rows"]): DatabaseTable => {
    const used = (calc.from ?? []).filter((key) => key.startsWith(`${name}/`)).map((key) => key.split("/")[1]);
    return {
      name,
      zoneLabel: name,
      role: "result",
      columns,
      rows,
      highlighted: used,
      ...(calc.from && name === calc.show.at(-1) ? { linkFrom: calc.from.filter((key) => !key.startsWith(`${name}/`)) } : {}),
    };
  };
  return calc.show.map((name) => {
    if (name === INPUTS) {
      return table(
        name,
        ["What", "We assume"],
        ASSUMPTIONS.map(([id, what, value]) => ({ id, cells: [what, value] })),
      );
    }
    if (name === PLAN) {
      return table(
        name,
        ["#", "Question"],
        QUESTIONS.map((question, i) => ({
          id: `q${i}`,
          cells: [String(i + 1), question],
          opens: CALCS.findIndex((c) => c.label === question),
        })),
      );
    }
    return table(
      name,
      ["Sum", "Answer"],
      SUMS[name].filter((row) => row[3] <= at).map(([id, sum, answer, opens]) => ({ id, cells: [sum, answer], opens })),
    );
  });
}

/** One speech bubble per frame: the line you would say out loud in the interview. */
const BUBBLES = [
  "“Let me assume 10M daily users, 40 opens each, 100M new links a month, 500 B a link, kept 5 years. Does that sound fair?”",
  "“I will work out five things: peak load, storage, bandwidth, cache and servers.” Saying the plan first shows you have one.",
  "“10M users × 40 opens is 400M reads a day.” Easy to picture. Next I turn it into a per-second number.",
  "“A day is about 100K seconds, so 400M ÷ 100K is about 4,000 reads a second.”",
  "“100M new links a month ÷ 2.5M seconds is about 40 writes a second.” Reads to writes is 100 to 1, so a cache will help.",
  "“Average is 4,040 a second. Peak is about 2.5 times that: 10K a second.” I size for the peak, not the average.",
  "“100M links × 500 B is 50 GB of new data a month.” Only writes add data.",
  "“Five years is 60 months, so 6B links × 500 B is about 3 TB for one copy.” The data is small.",
  "“Keep 3 copies so one dead disk loses nothing: 9 TB.” Forgetting copies is the most common mistake.",
  "“10K replies × 500 B is only 5 MB a second out.” The network is not a problem here. For video it would be.",
  "“Cache the hot 20% of a day’s reads: 80M × 500 B is 40 GB.” It fits on one machine.",
  "“One server takes about 5K a second, so 10K needs 2. Add a spare: 3 app servers.”",
  "“9 TB ÷ 4 TB per machine is 2.25, so 3 database machines.” Always round up.",
  "“About 10K requests a second, 9 TB, a 40 GB cache, 3 app servers and 3 database machines.” Numbers that lead to a decision.",
];

export const ESTIMATE_DRILL: DatabaseLesson = {
  kind: "database",
  title: "URL shortener: from a few guesses to machines",
  panel: "clean",
  plain: {
    bubbles: true,
    bubbleWho: "You say",
    picker: "Story",
    events: "Story so far",
    stages: [
      { label: "1 · Assumptions", from: 0 },
      { label: "2 · Traffic", from: 2 },
      { label: "3 · Storage", from: 6 },
      { label: "4 · Machines", from: 9 },
    ],
  },
  scenarios: [
    {
      title: "URL shortener",
      frames: CALCS.map((calc, at): DatabaseFrame => ({
        label: calc.label,
        sql: "",
        note: calc.note,
        explain: calc.explain.join("\n\n"),
        bubble: BUBBLES[at],
        tables: calcTables(calc, at),
      })) as [DatabaseFrame, ...DatabaseFrame[]],
    },
  ],
};

/** The numbered points shown first on the "Start here" page, before the URL shortener drill. */
export const ESTIMATION_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "back-of-envelope-estimation",
  title: "Back-of-the-Envelope Estimation",
  panels: [
    {
      kind: "split",
      tint: "blue",
      kicker: "WHAT IT IS",
      title: "Estimation: a rough size, worked out in your head",
      lead: "<b>Definition:</b> a back-of-the-envelope estimate is a quick, rough calculation of how big a system must be. Nobody needs the exact number. They need the right size, and to see how you got it. Tap any chip.",
      sides: [
        side("THE IDEA", "Simple sums, round numbers", "Done in two or three minutes.", "blue", "#cfe0f5", ["assume", "calculate", "size"], [
          ["State your inputs", "Say them out loud: 100M new links a month, 100 reads for each."],
          ["Round on purpose", "Use 100K for the seconds in a day, not 86,400. It is easy and close enough."],
          ["Explain each step", "Each number has a reason the interviewer can check."],
        ]),
        side("WHAT YOU ESTIMATE", "The sizes a design needs", "High-level examples, in any system.", "blue", "#cfe0f5", ["traffic", "storage", "servers"], [
          ["Traffic", "Requests a second: how many users hit the system, and when."],
          ["Storage", "How much data you keep, for how many years, with copies."],
          ["Bandwidth", "Data moving in and out each second."],
          ["Cache size", "How much of the hot data fits in memory (often about 20%)."],
          ["Servers", "How many machines handle the peak, plus a spare."],
        ]),
      ],
    },
    {
      kind: "split",
      tint: "pink",
      kicker: "HOW YOU DO IT",
      title: "Four steps, always in this order",
      lead: "The same method works for any system. Learn the steps once, and the numbers are simple.",
      sides: [
        side("THE STEPS", "Assume, traffic, storage, machines", "From a few guesses to a size.", "pink", "#f5d3e1", ["assume", "traffic", "size"], [
          ["1 Assume", "A few round inputs: users, actions each, size of one item, how long you keep it."],
          ["2 Traffic", "Per day ÷ 100K gives per second. Then multiply by about 2.5 for the peak."],
          ["3 Storage", "Items × size × years × copies."],
          ["4 Machines", "Bandwidth, cache and servers come from the numbers above."],
        ]),
        side("NUMBERS TO KNOW", "A few to keep in your head", "They make the sums easy.", "pink", "#f5d3e1", ["1 day", "100K s", "12 a sec"], [
          ["A day is about 100K seconds", "The exact figure is 86,400. Round it."],
          ["A month is about 2.5M seconds", "30 days × 86,400 seconds."],
          ["1M a day is about 12 a second", "1,000,000 ÷ 86,400 is about 12."],
          ["Peak is about 2.5× the average", "Size for the busy hour, not the quiet one."],
        ]),
      ],
    },
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN TO USE IT",
      title: "Why and when to estimate",
      columns: [
        {
          title: "Estimate when",
          tint: "blue",
          items: [
            { place: "The interviewer asks how many servers", pick: "Estimate", why: "A worked number beats a guess." },
            { place: "Choosing a database or a cache", pick: "Estimate", why: "Storage and traffic decide what fits." },
            { place: "Deciding if you need sharding", pick: "Estimate", why: "One machine may be enough, or it may not." },
          ],
        },
        {
          title: "Do not, or not too far",
          tint: "pink",
          items: [
            { place: "Chasing exact numbers", pick: "Stay rough", why: "Your inputs were guesses anyway." },
            { place: "Silent maths", pick: "Talk aloud", why: "The steps matter more than the answer." },
            { place: "Sizing for the average only", pick: "Use the peak", why: "Users arrive in the busy hour." },
          ],
        },
      ],
    },
  ],
};

export const estimationLesson: Lesson = {
  slug: "back-of-envelope-estimation",
  title: "Back-of-the-Envelope Estimation",
  subtitle: "Turn “100M links a month” into requests per second, storage, cache and servers, in two minutes.",
  level: "Beginner",
  minutes: 12,
  noLegend: true,
  nodes: [
    { id: "users", label: "Visitors", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 6, v: 4, size: 0.95 },
    { id: "a1", label: "App 1", shape: "hex", color: "server", icon: "server", u: 12, v: -1, size: 0.9 },
    { id: "a2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 0.9 },
    { id: "a3", label: "App 3", shape: "hex", color: "server", icon: "server", u: 12, v: 9, size: 0.9 },
    { id: "a4", label: "App 4", shape: "hex", color: "server", icon: "server", u: 12, v: 14, size: 0.9 },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 19, v: -3, size: 0.9 },
    { id: "db", label: "Database", caption: "short → long", shape: "cyl", color: "db", icon: "db", u: 19, v: 4, size: 1.0 },
    { id: "db2", label: "Copy 2", shape: "cyl", color: "db", icon: "db", u: 19, v: 10, size: 0.8 },
    { id: "db3", label: "Copy 3", shape: "cyl", color: "db", icon: "db", u: 25, v: 4, size: 0.8 },
  ],
  links: [
    { a: "users", b: "lb" },
    {
      a: "lb",
      b: "a1",
      via: [
        [9, 4],
        [9, -1],
      ],
    },
    { a: "lb", b: "a2" },
    {
      a: "lb",
      b: "a3",
      via: [
        [9, 4],
        [9, 9],
      ],
    },
    {
      a: "lb",
      b: "a4",
      via: [
        [9, 4],
        [9, 14],
      ],
    },
    { a: "a2", b: "db" },
    {
      a: "a2",
      b: "cache",
      via: [
        [15, 4],
        [15, -3],
      ],
    },
    { a: "db", b: "db2", dash: true },
    { a: "db", b: "db3", dash: true },
  ],
  metricsSpec: [
    { id: "rps", label: "Peak req/s", icon: "activity" },
    { id: "storage", label: "Storage (5 yrs)", icon: "server" },
    { id: "cache", label: "Cache memory", icon: "gauge" },
    { id: "servers", label: "App servers", icon: "users" },
  ],
  config: {
    rules: "estimation",
    controls: [
      {
        id: "links",
        kind: "slider",
        label: "New links a month",
        help: "How many links creators make.",
        values: [1e7, 1e8, 1e9, 1e10],
      },
      { id: "ratio", kind: "slider", label: "Reads per write", help: "How often each link is opened.", values: [10, 100, 1000] },
      {
        id: "size",
        kind: "slider",
        label: "Size of one link",
        help: "Code + long URL + dates.",
        values: [100, 500, 1000, 10000],
        unit: "B",
      },
      { id: "years", kind: "slider", label: "Keep links for", help: "How long until a link is deleted.", values: [1, 5, 10] },
      { id: "hot", kind: "slider", label: "Hot share", help: "Share of the day's reads worth caching.", values: [0.1, 0.2, 0.5] },
    ],
  },
  learn: [
    "Remember the handful of numbers estimates are built from",
    "Round on purpose, and say so",
    "Go from users to requests per second to servers",
    "Size storage, bandwidth and cache",
    "Spot an estimate that's off by 1000×",
    "Say the whole estimate out loud in two minutes",
  ],
  steps: [
    base({
      short: "Start here",
      tag: "PROBLEM",
      title: "“How many servers do you need?”",
      text: [
        "You've agreed the requirements: <b>100M new links a month, about 100 reads per link</b>, kept for 5 years.",
        "Now the interviewer asks how big each part must be. Walk through the estimate one number at a time.",
      ],
      overview: {
        tone: "light",
        drill: ESTIMATE_DRILL,
        infographic: ESTIMATION_INFOGRAPHIC,
        title: "What is a back-of-the-envelope estimate?",
        context:
          "A quick, rough calculation of how big a system must be: requests a second, storage, cache and servers. Nobody wants the exact number. They want the right size and to see how you got it.",
        comparisons: [
          {
            label: "Why estimate",
            question: "The interviewer asks how many servers you need. What do you do?",
            cases: [
              {
                situation: "You guess a number: “maybe 50 servers?”",
                choice: "Guess",
                path: ["Question", "Gut feeling", "50 servers"],
                benefit: "It is fast.",
                cost: "You cannot explain it, so every later choice is a guess too.",
              },
              {
                situation: "You state your inputs and work it out: 10K requests a second ÷ 5K per server, plus a spare.",
                choice: "Estimate",
                path: ["Assumptions", "Simple sums", "3 servers"],
                benefit: "Each number has a reason the interviewer can check.",
                cost: "It takes two or three minutes.",
              },
            ],
          },
          {
            label: "Rounding",
            question: "A day has 86,400 seconds. Which number do you divide by?",
            cases: [
              {
                situation: "Exact: 400M ÷ 86,400 is about 4,630 reads a second.",
                choice: "Exact maths",
                path: ["400M a day", "÷ 86,400", "4,630 a second"],
                benefit: "The answer is precise.",
                cost: "It is slow, easy to get wrong, and your inputs were guesses anyway.",
              },
              {
                situation: "Rounded: 400M ÷ 100K is 4,000 reads a second.",
                choice: "Round it",
                path: ["400M a day", "÷ 100K", "4,000 a second"],
                benefit: "You can do it in your head.",
                cost: "It is a little low, so leave room to spare.",
              },
            ],
          },
          {
            label: "Peak",
            question: "Do you size the servers for the average or for the busy hour?",
            cases: [
              {
                situation: "Average: 4,040 requests a second.",
                choice: "Size for average",
                path: ["4,040 a second", "1 server", "Busy hour fails"],
                benefit: "It costs less.",
                cost: "Users see errors exactly when most of them arrive.",
              },
              {
                situation: "Peak: 4,040 × 2.5 is about 10K requests a second.",
                choice: "Size for peak",
                path: ["10K a second", "3 servers", "Busy hour works"],
                benefit: "The system holds up at its busiest.",
                cost: "Some servers sit idle at night.",
              },
            ],
          },
        ],
        stages: [
          { label: "Assume", summary: "Say a few round inputs: users, actions each, size of one item, how long you keep it." },
          { label: "Traffic", summary: "Per day ÷ 100K = per second. Then multiply for the peak." },
          { label: "Storage", summary: "Items × size × time × copies." },
          { label: "Machines", summary: "Bandwidth, cache and servers come from the numbers above." },
        ],
      },
      learned: 0,
    }),
    base({
      short: "Numbers",
      tag: "TECHNIQUE",
      title: "Seven numbers to know by heart",
      text: [
        "Every estimate is built from a few facts. Learn these and the rest is multiplication.",
        "Tap each card to check yourself.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          { id: "day", text: "Seconds in a day", sub: "86,400", back: "≈ 100K. Per day ÷ 100K = per second." },
          { id: "month", text: "Seconds in a month", sub: "2.6M", back: "≈ 2.5M. Per month ÷ 2.5M = per second." },
          { id: "units", text: "1 million × 1 KB", sub: "how much?", back: "1 GB. Then ×1,000 for TB, ×1,000 again for PB." },
          {
            id: "mem",
            text: "Read from memory",
            sub: "how long?",
            back: "≈ 100 ns. A cache hit is about 1 ms over the network.",
          },
          { id: "ssd", text: "Read from SSD", sub: "how long?", back: "≈ 100 µs. 1,000× slower than memory." },
          { id: "region", text: "Round trip to another region", sub: "how long?", back: "≈ 100 ms. Why far users feel slow." },
          { id: "box", text: "One app server", sub: "how many req/s?", back: "≈ 1K–10K simple req/s. Use 5K for a redirect." },
        ],
      },
      metrics: { rps: ["?", "warn"], storage: ["?", "warn"], cache: ["?", "warn"], servers: ["?", "warn"] },
      note: {
        type: "insight",
        title: "Powers of ten",
        text: "Thousand, million, billion, trillion = K, M, B, T = KB, MB, GB, TB. Keep everything in these steps of 1,000.",
      },
      learned: 1,
    }),
    base({
      short: "Round",
      tag: "TECHNIQUE",
      title: "Round on purpose, and say it",
      text: [
        "Exact numbers slow you down and invite arithmetic mistakes. Round to something easy and say you did.",
        "Go row by row: how much each rounding costs you.",
      ],
      board: {
        mode: "columns",
        prompt: "Exact vs what you write down",
        compare: {
          rows: ["Seconds a day", "Seconds a month", "One link", "Links in 5 years", "Peak vs average"],
          reveal: true,
          guided: true,
          notes: [
            "A day is 86,400 seconds; call it 100K. It's 16% high, which is fine for an estimate and makes division easy.",
            "A month is about 2.6M seconds; 2.5M is only 4% off and divides cleanly.",
            "A link is a 7-byte code, a ~400-byte URL and some dates; 500 bytes is close enough.",
            "100M new links a month for 60 months is exactly 6B: nothing to round.",
            "Peak traffic depends on time zones, so it's a guess. Say ×2.5 out loud; 2–3× is common.",
          ],
          summary: {
            title: "In short: what to remember",
            points: [
              "1 day ≈ 100K s, 1 month ≈ 2.5M s, one link ≈ 500 B.",
              "Rounding within ~20% never changes a design decision.",
              "Always say your rounding out loud, so it's clearly a choice, not a mistake.",
            ],
          },
        },
        columns: [
          { id: "exact", label: "Exact" },
          { id: "round", label: "Write down", tone: "good" },
          { id: "cost", label: "How far off" },
        ],
        cards: [
          { id: "e1", text: "86,400", col: "exact" },
          { id: "e2", text: "2,592,000", col: "exact" },
          { id: "e3", text: "7 B code + ~400 B URL + dates", col: "exact" },
          { id: "e4", text: "100M × 60 months", col: "exact" },
          { id: "e5", text: "depends on time zones", col: "exact" },
          { id: "r1", text: "100K", col: "round", tone: "good" },
          { id: "r2", text: "2.5M", col: "round", tone: "good" },
          { id: "r3", text: "500 B", col: "round", tone: "good" },
          { id: "r4", text: "6B", col: "round", tone: "good" },
          { id: "r5", text: "× 2.5", col: "round", tone: "good" },
          { id: "c1", text: "16% high", sub: "fine", col: "cost" },
          { id: "c2", text: "4% low", sub: "fine", col: "cost" },
          { id: "c3", text: "within ~20%", sub: "fine", col: "cost" },
          { id: "c4", text: "exact", col: "cost" },
          { id: "c5", text: "a guess: say it out loud", sub: "2–3× is common", col: "cost" },
        ],
      },
      metrics: { rps: ["?", "warn"], storage: ["?", "warn"], cache: ["?", "warn"], servers: ["?", "warn"] },
      note: {
        type: "tip",
        title: "Say it like this",
        text: "“I'll call a day 100K seconds to keep the maths easy.” The interviewer now knows it's a choice, not a mistake.",
      },
      learned: 2,
    }),
    estimationView(
      base({
        short: "Requests/s",
        tag: "TECHNIQUE",
        title: "From links a month to servers",
        text: [
          "<b>Writes:</b> 100M a month ÷ 2.5M seconds = <b>40 per second</b>. <b>Reads:</b> 40 × 100 = <b>4,000 per second</b>.",
          "Traffic isn't flat, so plan for the peak: about 2.5× the average, ~10K req/s. At 5K per server that's 2 servers, plus 1 spare.",
        ],
        config: {
          set: {},
          hide: ["size", "years", "hot"],
          try: { control: "links", text: "Slide to 1B links a month. How many servers now?" },
        },
        metrics: { rps: ["?"], storage: ["?", "warn"], cache: ["?", "warn"], servers: ["?"] },
        note: {
          type: "insight",
          title: "Always add a spare",
          text: "If you need exactly 2, run 3. When one dies or is being deployed, the other two still carry the peak.",
        },
        learned: 3,
      }),
      { mode: "traffic", ...URL_SHORTENER },
    ),
    estimationView(
      base({
        short: "Storage",
        tag: "TECHNIQUE",
        title: "How much data, and on how many machines",
        text: [
          "100M links a month × 12 months × 5 years = <b>6B links</b>. At 500 B each that's <b>3 TB</b>.",
          "Keep 3 copies so no link is ever lost: <b>9 TB</b>. At 4 TB a machine, 3 machines, one per copy.",
        ],
        config: {
          set: {},
          hide: ["ratio", "hot"],
          try: { control: "size", text: "Set a link to 10 KB (say, with a preview image). What happens to the machines?" },
        },
        metrics: { rps: ["10K"], storage: ["?"], cache: ["?", "warn"], servers: ["3", "good"] },
        note: {
          type: "tip",
          title: "Don't forget the copies",
          text: "The most common storage mistake: sizing one copy. Replication usually means ×3.",
        },
        learned: 4,
      }),
      { mode: "storage", ...URL_SHORTENER },
    ),
    estimationView(
      base({
        short: "Cache",
        tag: "TECHNIQUE",
        title: "Bandwidth and the 80/20 cache",
        text: [
          "4,000 reads a second × 100K seconds = <b>400M reads a day</b>. Most clicks go to a few popular links: cache the hot 20%.",
          "400M × 20% × 500 B = <b>40 GB</b>, which fits on one cache machine. Bandwidth out at peak: 10K × 500 B = only <b>5 MB/s</b>.",
        ],
        config: {
          set: {},
          hide: ["ratio", "size", "years"],
          try: { control: "links", text: "Slide to 10B links a month. Does the cache still fit on one machine?" },
        },
        metrics: { rps: ["10K"], storage: ["9 TB", "good"], cache: ["?"], servers: ["3", "good"] },
        note: {
          type: "insight",
          title: "Why 20%",
          text: "Popularity is lopsided: roughly 20% of items get 80% of the reads. Caching that 20% answers most requests.",
        },
        learned: 4,
      }),
      { mode: "cache", ...URL_SHORTENER },
    ),
    base({
      short: "Full answer",
      tag: "SOLUTION",
      title: "The whole estimate, line by line",
      text: [
        "This is what goes on the whiteboard. Six lines, each one a multiplication you can check.",
        "Reveal one line at a time and try to say the answer before it appears.",
      ],
      board: {
        mode: "columns",
        prompt: "URL shortener: the estimate",
        compare: {
          rows: ["Writes", "Reads", "Peak", "Storage", "Cache", "Servers"],
          reveal: true,
          guided: true,
          notes: [
            "100M new links a month ÷ 2.5M seconds = 40 writes a second.",
            "Each link is read about 100 times, so 40 × 100 = 4,000 reads a second.",
            "Add writes and reads, then ×2.5 for the busiest hour: about 10K requests a second.",
            "6B links × 500 B × 3 copies ≈ 9 TB: fits on 3 machines.",
            "Cache the hottest 20% of a day's reads: 400M × 20% × 500 B ≈ 40 GB, one cache machine.",
            "10K requests ÷ 5K per server = 2, plus one spare: 3 app servers.",
          ],
          summary: {
            title: "The whole estimate",
            points: [
              "40 writes/s, 4,000 reads/s, ~10K/s at peak.",
              "9 TB of storage, a 40 GB cache, 3 app servers.",
              "Conclusion: small data, heavy reads: design around a read cache.",
            ],
          },
        },
        columns: [
          { id: "math", label: "Maths" },
          { id: "ans", label: "Answer", tone: "good" },
        ],
        cards: [
          { id: "m1", text: "100M ÷ 2.5M s", col: "math" },
          { id: "m2", text: "40 × 100 reads each", col: "math" },
          { id: "m3", text: "(40 + 4,000) × 2.5", col: "math" },
          { id: "m4", text: "6B links × 500 B × 3 copies", col: "math" },
          { id: "m5", text: "400M reads/day × 20% × 500 B", col: "math" },
          { id: "m6", text: "10K ÷ 5K per server, + 1 spare", col: "math" },
          { id: "a1", text: "40 / s", col: "ans", tone: "good" },
          { id: "a2", text: "4,000 / s", col: "ans", tone: "good" },
          { id: "a3", text: "≈ 10K / s", col: "ans", tone: "good" },
          { id: "a4", text: "9 TB on 3 machines", col: "ans", tone: "good" },
          { id: "a5", text: "40 GB, one machine", col: "ans", tone: "good" },
          { id: "a6", text: "3 app servers", col: "ans", tone: "good" },
        ],
      },
      metrics: { rps: ["10K"], storage: ["9 TB", "good"], cache: ["40 GB", "good"], servers: ["3", "good"] },
      note: {
        type: "insight",
        title: "What the numbers tell you",
        text: "Small storage, heavy reads, tiny bandwidth: this is a read-caching problem, not a big-data problem. That shapes the whole design.",
      },
      learned: 4,
    }),
    base({
      short: "Sanity check",
      tag: "TECHNIQUE",
      title: "Catch the estimate that's off by 1000×",
      text: [
        "The most useful habit: after each number, ask “does that sound real?” Most mistakes are a wrong unit, not wrong maths.",
        "Sort each estimate: does it make sense for a URL shortener, or is it way off?",
      ],
      board: {
        mode: "sort",
        prompt: "Tap an estimate, then tap where it goes",
        columns: [
          { id: "ok", label: "Makes sense", tone: "good" },
          { id: "off", label: "Way off", tone: "bad" },
        ],
        cards: SANITY_CARDS,
      },
      metrics: { rps: ["10K"], storage: ["9 TB", "good"], cache: ["40 GB", "good"], servers: ["3", "good"] },
      note: {
        type: "tip",
        title: "Check the units",
        text: "Write the unit next to every number: per second, per day, bytes or KB. Most 1000× slips are a dropped unit.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "TECHNIQUE",
      title: "Talk while you calculate",
      text: [
        "The interviewer grades how you reason, not just the answer. Say every assumption before you use it.",
        "Every estimate follows the same three moves.",
      ],
      board: {
        mode: "columns",
        prompt: "Three moves, out loud",
        columns: [
          { id: "assume", label: "1. Assume", help: "State the input", tone: "warn" },
          { id: "calc", label: "2. Calculate", help: "Round, multiply" },
          { id: "check", label: "3. Check", help: "Does it sound real?", tone: "good" },
        ],
        cards: [
          { id: "s1", text: "“Let's say 100M new links a month.”", col: "assume" },
          { id: "s2", text: "“I'll assume 100 reads per link.”", col: "assume" },
          { id: "s3", text: "“100M over 2.5M seconds is 40 a second.”", col: "calc" },
          { id: "s4", text: "“Times 100 is 4,000 reads, so ~10K at peak.”", col: "calc" },
          { id: "s5", text: "“10K a second is busy but normal: a few servers.”", col: "check" },
          { id: "s6", text: "“Does 9 TB sound right? 500 B × 6B, yes.”", col: "check" },
        ],
      },
      metrics: { rps: ["10K"], storage: ["9 TB", "good"], cache: ["40 GB", "good"], servers: ["3", "good"] },
      note: {
        type: "tip",
        title: "Keep it short",
        text: "Two to three minutes for the whole estimate. If it takes longer, round harder.",
      },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "A template for any system",
      text: [
        "<b>1.</b> Users or items a day → per second (÷ 100K). <b>2.</b> Reads vs writes. <b>3.</b> Peak (× 2–3). <b>4.</b> Storage = items × size × time × copies. <b>5.</b> Cache = hot 20% of daily reads.",
        "Then let the numbers pick the design: heavy reads → cache; huge storage → sharding; high peak → more servers behind a load balancer.",
      ],
      board: {
        mode: "columns",
        prompt: "Keep this page",
        columns: [
          { id: "do", label: "Template", tone: "good" },
          { id: "dont", label: "Mistakes", tone: "bad" },
        ],
        cards: [
          { id: "t1", text: "Per day ÷ 100K = per second", col: "do" },
          { id: "t2", text: "Reads = writes × ratio", col: "do" },
          { id: "t3", text: "Peak = average × 2–3", col: "do" },
          { id: "t4", text: "Storage = items × size × time × 3", col: "do" },
          { id: "t5", text: "Cache = 20% of daily reads × size", col: "do" },
          { id: "x1", text: "Exact maths instead of rounding", col: "dont" },
          { id: "x2", text: "Sizing one copy, not three", col: "dont" },
          { id: "x3", text: "Average only, no peak", col: "dont" },
          { id: "x4", text: "Numbers with no unit", col: "dont" },
          { id: "x5", text: "Never checking if it sounds real", col: "dont" },
        ],
      },
      metrics: { rps: ["10K"], storage: ["9 TB", "good"], cache: ["40 GB", "good"], servers: ["3", "good"] },
      note: {
        type: "next",
        title: "Up next",
        text: "Client–Server & the Request Lifecycle: what actually happens in those 10K requests a second.",
      },
      learned: 6,
    }),
  ],
};
