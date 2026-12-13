import type { DatabaseFrame, DatabaseLesson, DatabaseScenario, DatabaseTable } from "@/components/database/types";
import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";
import { requirementsView } from "@/components/lessons/rules/requirements";

export { NINES, downtime } from "@/components/lessons/rules/requirements";

/*
 * Functional & Non-Functional Requirements (FND002). One example all the way through: a URL shortener.
 * The first step is a "Start here" overview page; the step numbers below count from the one after it.
 * Engines per step (see the engine rule): 1 columns · 2 comparison · 3 sort · 4–5 columns · 6 flip
 * · 7–8 diagram + Try It (rules: requirements) · 9 comparison · 10 diagram with tap targets · 11 columns.
 * Coverage: FR vs NFR · actors · scope must/later/out · NFR checklist as numbers · availability nines
 * · read/write ratio · NFR trade-offs · NFRs shape the design · 5-minute interview script and mistakes.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 2: statements to sort. Exported for the checks. */
export const SORT_CARDS: BoardCard[] = [
  {
    id: "create",
    text: "Turn a long URL into a short link",
    col: "fr",
    why: "It's something a user does: a feature. Functional.",
  },
  {
    id: "redirect",
    text: "Opening the short link goes to the long URL",
    col: "fr",
    why: "A behaviour the system must have. Functional.",
  },
  {
    id: "fast",
    text: "The redirect feels instant",
    col: "nfr",
    why: "It says how well, not what. Non-functional: latency.",
  },
  {
    id: "expire",
    text: "Links can expire after a date",
    col: "fr",
    why: "A feature with a clear input and result. Functional (a small one).",
  },
  {
    id: "lose",
    text: "A link, once made, is never lost",
    col: "nfr",
    why: "A quality of the system. Non-functional: durability.",
  },
  {
    id: "analytics",
    text: "Click analytics dashboard",
    col: "out",
    why: "A whole second product. Say it's out of scope and move on.",
  },
  {
    id: "down",
    text: "Keeps working when a server dies",
    col: "nfr",
    why: "A quality, not a feature. Non-functional: availability.",
  },
  {
    id: "guess",
    text: "Short links can't be guessed",
    col: "nfr",
    why: "A quality the design must keep. Non-functional: security.",
  },
  {
    id: "domains",
    text: "Custom branded domains",
    col: "out",
    why: "Nice, but not core. Out of scope for a 45-minute round.",
  },
  {
    id: "scale",
    text: "Handles 100M new links a month",
    col: "nfr",
    why: "A size target, not a feature. Non-functional: scale.",
  },
];

/*
 * The "Start here" drill-down (PrepDB with a chain of plain tables): what the client asks → functional requirements →
 * one of them in detail → non-functional requirements, drawn from the same asks → one of those in detail.
 */
export interface Requirement {
  name: string;
  /** Which client ask it came from: an id in CLIENT_ASKS. */
  ask: string;
  why: string;
  /** Non-functional only: the number to hit. */
  target?: string;
  /** The full sentence under the table. */
  note: string;
  examples: string[];
}

export const CLIENT_ASKS = [
  { id: "A1", says: "Help find good food" },
  { id: "A2", says: "Let us order and pay" },
  { id: "A3", says: "Show where food is" },
  { id: "A4", says: "Do not make us wait" },
  { id: "A5", says: "Work at dinner time" },
  { id: "A6", says: "We want to grow" },
  { id: "A7", says: "Keep money safe" },
  { id: "A8", says: "Never lose an order" },
];

export const FUNCTIONAL: Requirement[] = [
  {
    name: "Search",
    ask: "A1",
    why: "Cannot order unseen",
    note: "A user can find food by the name of a dish or a restaurant.",
    examples: ["Search “paneer”", "Search “Green Bowl”", "Filter: veg only"],
  },
  {
    name: "Add to cart",
    ask: "A2",
    why: "A meal is many items",
    note: "A user can collect items and change them before buying.",
    examples: ["Add 2 pizzas", "Change 2 to 1", "Remove the drink"],
  },
  {
    name: "Place order",
    ask: "A2",
    why: "Kitchen must know",
    note: "A user can turn the cart into an order.",
    examples: ["Choose home address", "Tap “Place order”", "Get order no. 1042"],
  },
  {
    name: "Pay",
    ask: "A2",
    why: "Shop must be paid",
    note: "A user can pay for the order in more than one way.",
    examples: ["Pay by card", "Pay by UPI", "Cash on delivery"],
  },
  {
    name: "Track order",
    ask: "A3",
    why: "People want to know",
    note: "A user can see the order status until the food arrives.",
    examples: ["“Being cooked”", "“Rider has it”", "Rider on a map"],
  },
];

export const NON_FUNCTIONAL: Requirement[] = [
  {
    name: "Speed",
    ask: "A4",
    why: "Slow loses orders",
    target: "Menu in under 2 s",
    note: "The user should not wait. A number makes speed testable.",
    examples: ["Menu on mobile data", "Fast search results"],
  },
  {
    name: "Availability",
    ask: "A5",
    why: "Closed sells nothing",
    target: "99.9% up a month",
    note: "The app must be up, most of all at meal times.",
    examples: ["Open at 2 a.m.", "Up at dinner rush"],
  },
  {
    name: "Scale",
    ask: "A6",
    why: "Growth must not slow",
    target: "10,000 orders/hour",
    note: "Growth in users and orders must not break the app.",
    examples: ["5× match night rush", "A new city joins"],
  },
  {
    name: "Security",
    ask: "A7",
    why: "Money is at risk",
    target: "No plain card data",
    note: "Only the right person can see an account or spend money.",
    examples: ["Cards are encrypted", "Code on a new phone", "See only your orders"],
  },
  {
    name: "Durability",
    ask: "A8",
    why: "Lost order, no trust",
    target: "0 paid orders lost",
    note: "Once the app says yes, the record must survive a crash.",
    examples: ["Order survives crash", "Keep receipts 1 year"],
  },
];

const ASKS = "Client asks";

function chain(): DatabaseScenario {
  const table = (name: string, columns: string[], rows: DatabaseTable["rows"], more: Partial<DatabaseTable> = {}) => ({
    name,
    zoneLabel: name,
    role: "result" as const,
    columns,
    rows,
    ...more,
  });
  const asks = (dim: boolean, hot: string[] = []) =>
    table(
      ASKS,
      ["#", "The client says"],
      CLIENT_ASKS.map((ask) => ({ id: ask.id, cells: [ask.id, ask.says] })),
      { zoneLabel: "Food delivery app: the client", dim, highlighted: hot },
    );
  const sources = (items: Requirement[]) => [...new Set(items.map((item) => `${ASKS}/${item.ask}`))];

  /* One side (functional or not): the frames of its list and of each item opened beside it. */
  function side(kind: "Functional" | "Non-functional", means: string, note: string, items: Requirement[], start: number) {
    const key = kind.toLowerCase();
    const list = (all: boolean, more: Partial<DatabaseTable>) =>
      table(
        kind,
        ["#", "Requirement"],
        [
          { id: `${key}-means`, cells: ["Is", means] },
          ...(all
            ? items.map((item, i) => ({ id: `${key}-${i}`, cells: [String(i + 1), item.name], opens: start + 2 + i }))
            : []),
        ],
        { zoneLabel: `${kind} requirements`, linkFrom: sources(items), ...more },
      );
    const detail = (item: Requirement, i: number) =>
      table(
        `${kind} detail`,
        ["", item.name],
        [
          { id: `${key}-${i}-why`, cells: ["Why", item.why] },
          { id: `${key}-${i}-ask`, cells: ["Ask", `${item.ask}, from the client`] },
          ...(item.target ? [{ id: `${key}-${i}-target`, cells: ["Target", item.target] }] : []),
          ...item.examples.map((example, e) => ({ id: `${key}-${i}-${e}`, cells: ["e.g.", example] })),
        ],
        { zoneLabel: `${kind} detail`, linkFrom: [`${kind}/${key}-${i}`] },
      );
    return { list, detail, note };
  }

  const functional = side(
    "Functional",
    "What the app does",
    "A functional requirement is something a user can do. We pull these out of the asks.",
    FUNCTIONAL,
    1,
  );
  const nonFunctionalStart = 3 + FUNCTIONAL.length;
  const nonFunctional = side(
    "Non-functional",
    "How well it does it",
    "A non-functional requirement is a quality with a target. The same client asks for these too. Numbers are examples.",
    NON_FUNCTIONAL,
    nonFunctionalStart,
  );
  const frame = (label: string, note: string, tables: DatabaseTable[]): DatabaseFrame => ({ label, sql: "", note, tables });
  return {
    title: "Food delivery app",
    frames: [
      frame("Client asks", "This is how a client talks: plain wishes, not requirements yet.", [asks(false)]),
      frame("Functional", functional.note, [asks(true), functional.list(false, {})]),
      frame("All 5", "Five things a user can do. Press Next, or tap one to open it.", [asks(true), functional.list(true, {})]),
      ...FUNCTIONAL.map((item, i) =>
        frame(item.name, item.note, [
          asks(true, [item.ask]),
          functional.list(true, { dim: true, highlighted: [`functional-${i}`] }),
          functional.detail(item, i),
        ]),
      ),
      frame("Non-functional", nonFunctional.note, [asks(true), nonFunctional.list(false, {})]),
      frame("All 5 qualities", "Five qualities, each needs a number. Press Next, or tap one.", [
        asks(true),
        nonFunctional.list(true, {}),
      ]),
      ...NON_FUNCTIONAL.map((item, i) =>
        frame(item.name, item.note, [
          asks(true, [item.ask]),
          nonFunctional.list(true, { dim: true, highlighted: [`non-functional-${i}`] }),
          nonFunctional.detail(item, i),
        ]),
      ),
    ],
  };
}

export const DRILL: DatabaseLesson = {
  kind: "database",
  title: "Food delivery app: from client asks to requirements",
  plain: {
    picker: "Story",
    events: "Story so far",
    stages: [
      { label: "1 · Client asks", from: 0 },
      { label: "2 · Functional", from: 1 },
      { label: "3 · Non-functional", from: 3 + FUNCTIONAL.length },
    ],
  },
  scenarios: [chain()],
};

export const requirementsLesson: Lesson = {
  slug: "requirements-engineering",
  title: "Functional & Non-Functional Requirements",
  subtitle: "Turn “design a URL shortener” into a short list of features and a few numbers that decide the design.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "users", label: "Visitors", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 6, v: 4, size: 0.95 },
    { id: "app", label: "App", sub: "redirect", shape: "hex", color: "server", icon: "server", u: 12, v: 4, size: 1.0 },
    { id: "app2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 12, v: 10, size: 1.0 },
    { id: "cache", label: "Cache", sub: "Redis", shape: "hex", color: "cache", icon: "key", u: 12, v: -2, size: 0.9 },
    { id: "db", label: "Database", caption: "short → long", shape: "cyl", color: "db", icon: "db", u: 19, v: 4, size: 1.0 },
    { id: "replica", label: "Replica", shape: "cyl", color: "db", icon: "db", u: 19, v: 12, size: 0.85 },
    { id: "region2", label: "Region 2", sub: "standby", shape: "box", color: "db", icon: "db", u: 26, v: 4, size: 0.85 },
  ],
  links: [
    { a: "users", b: "lb" },
    { a: "lb", b: "app" },
    { a: "app", b: "cache" },
    { a: "app", b: "db" },
    { a: "db", b: "replica", dash: true },
    { a: "users", b: "app" },
    { a: "lb", b: "app2", via: [[6, 10]] },
    {
      a: "app2",
      b: "db",
      via: [
        [16, 10],
        [16, 4],
      ],
    },
    { a: "db", b: "region2", dash: true },
  ],
  config: {
    rules: "requirements",
    controls: [
      {
        id: "nines",
        kind: "slider",
        label: "Availability target",
        help: "Each extra 9 allows 10× less downtime.",
        values: [99, 99.9, 99.99, 99.999],
        unit: "%",
      },
      {
        id: "ratio",
        kind: "slider",
        label: "Reads per write",
        help: "How often a link is opened compared with created.",
        values: [1, 10, 100, 1000],
      },
      { id: "cache", kind: "toggle", label: "Cache", help: "Keep popular links in memory in front of the database." },
    ],
  },
  metricsSpec: [
    { id: "fr", label: "Features in scope", icon: "server" },
    { id: "nfr", label: "Targets with numbers", icon: "gauge" },
    { id: "avail", label: "Availability", icon: "heart" },
    { id: "ratio", label: "Reads : writes", icon: "activity" },
  ],
  learn: [
    "Tell a functional requirement from a non-functional one",
    "Name who uses the system and what each needs",
    "Say what's in, what's later and what's out",
    "Turn “fast” and “always up” into numbers",
    "Use read/write ratio and trade-offs to pick a direction",
    "Run the first 5 minutes of an interview",
  ],
  steps: [
    base({
      short: "Start here",
      tag: "PROBLEM",
      title: "What are functional and non-functional requirements?",
      text: [
        "A <b>functional</b> requirement says what the system does. A <b>non-functional</b> requirement says how well it does it.",
        "Read the two everyday examples first. Then see where each is needed and how each is used.",
      ],
      overview: {
        tone: "light",
        drill: DRILL,
        title: "What is a functional requirement, and what is a non-functional one?",
        context:
          "A functional requirement is something the system must do: “a user can place an order”. A non-functional requirement is how well it must do it: “the menu loads in under 2 seconds”, “the service is available 24/7”.",
        comparisons: [
          {
            label: "Food delivery",
            question: "You order dinner on a phone. What must the app do, and how well?",
            cases: [
              {
                situation: "Functional: an action you can name. A user can place an order.",
                choice: "What it does",
                path: ["Pick a dish", "Place order", "Order received"],
                benefit: "Everyone agrees which features to build.",
                cost: "Each new feature is more to build and test.",
              },
              {
                situation: "Non-functional: a quality you can measure. The menu loads in under 2 seconds.",
                choice: "How well it does it",
                path: ["Open menu", "Under 2 seconds", "Menu shown"],
                benefit: "Everyone agrees what “fast” means.",
                cost: "A tighter target usually needs more work and money.",
              },
            ],
          },
          {
            label: "ATM",
            question: "You stand at a cash machine. Which is the action, and which is the quality?",
            cases: [
              {
                situation: "Functional: a customer can withdraw cash.",
                choice: "What it does",
                path: ["Insert card", "Enter PIN", "Get cash"],
                benefit: "The customer can finish the job.",
                cost: "Each action needs its own rules, such as a wrong PIN.",
              },
              {
                situation: "Non-functional: the machine is available 24/7.",
                choice: "How well it does it",
                path: ["2 a.m. visit", "Machine is on", "Get cash"],
                benefit: "The customer can rely on it at any hour.",
                cost: "You need backups, monitoring and repair staff.",
              },
            ],
          },
          {
            label: "Where needed",
            question: "Where is each one needed?",
            cases: [
              {
                situation: "Functional: wherever you decide what to build, such as planning, screen design and testing.",
                choice: "Deciding the features",
                path: ["User need", "Feature list", "Feature tests"],
                benefit: "The team builds the right thing.",
                cost: "Features left unsaid get missed.",
              },
              {
                situation: "Non-functional: wherever size, speed or failure matters, such as a dinner rush or a bank outage.",
                choice: "Deciding the targets",
                path: ["Expected load", "Targets with numbers", "Load tests"],
                benefit: "The system holds up when many people use it.",
                cost: "Someone has to agree the numbers early.",
              },
            ],
          },
          {
            label: "How used",
            question: "Once written down, what does each one change?",
            cases: [
              {
                situation: "Functional requirements shape the features and the APIs.",
                choice: "Shapes features and APIs",
                path: ["Place an order", "Order screen", "POST /orders"],
                benefit: "Each API has a clear job.",
                cost: "A changed feature can change the API.",
              },
              {
                situation: "Non-functional requirements shape the design behind those APIs.",
                choice: "Shapes the design",
                path: ["Menu under 2 seconds", "Slow reads found", "Add a cache"],
                benefit: "Each added part has a reason.",
                cost: "A cache is one more part to run, and its data can be old.",
              },
            ],
          },
          {
            label: "In system design",
            question: "A URL shortener: how do the two work together?",
            cases: [
              {
                situation: "Functional: opening a short link goes to the long URL.",
                choice: "Build the redirect",
                path: ["Short link", "Redirect API", "Long URL"],
                benefit: "You know which request the system must serve.",
                cost: "You must store every short and long pair.",
              },
              {
                situation: "Non-functional: the redirect feels instant, even for a popular link.",
                choice: "Design for speed",
                path: ["Fast redirect", "Popular links", "Cache them"],
                benefit: "Repeat clicks can skip the database.",
                cost: "A changed link may stay old in the cache for a while.",
              },
            ],
          },
        ],
        stages: [
          { label: "What it is", summary: "Functional: what the system does. Non-functional: how well it does it." },
          { label: "Where needed", summary: "Functional: choosing and testing features. Non-functional: speed, size and failure." },
          { label: "How it is used", summary: "Functional → features and APIs. Non-functional → design choices." },
          { label: "Small example", summary: "Redirect a short link (functional) → make it feel instant (non-functional) → cache popular links." },
        ],
      },
      learned: 0,
    }),
    base({
      short: "Vague ask",
      tag: "PROBLEM",
      title: "“Design a URL shortener.” Now what?",
      text: [
        "The interviewer gives one line and waits. Candidates who start drawing boxes now design the wrong thing.",
        "On the board is everything people <b>might</b> mean by “URL shortener”. Some are features, some are qualities, and some don't belong in this interview at all.",
      ],
      board: {
        mode: "columns",
        prompt: "Ten things someone could mean. Which ones matter?",
        columns: [{ id: "all", label: "Everything on the table" }],
        cards: SORT_CARDS.map((c) => ({ id: c.id, text: c.text, col: "all" })),
      },
      metrics: { fr: ["?", "warn"], nfr: ["0", "bad"], avail: ["?", "warn"], ratio: ["?", "warn"] },
      note: {
        type: "warn",
        title: "Common mistake",
        text: "Drawing a load balancer in minute one. You can't size anything until you know what it must do and how well.",
      },
      learned: 0,
    }),
    base({
      short: "FR vs NFR",
      tag: "TECHNIQUE",
      title: "What it does vs how well it does it",
      text: [
        "<b>Functional</b> requirements are the features: what a user can do. <b>Non-functional</b> requirements are the qualities: how fast, how often up, how safe, how big.",
        "Go through the differences one at a time. The last row is the quick test you'll use on every card next.",
      ],
      board: {
        mode: "columns",
        prompt: "Two kinds of requirement",
        compare: {
          rows: ["Answers", "Example", "Written as", "Checked by", "If you skip it", "Quick test"],
          reveal: true,
          guided: true,
          notes: [
            "Functional answers <i>what can a user do</i>. Non-functional answers <i>how fast, how big, how reliable</i> it must be.",
            "Same URL shortener, two kinds of need: opening a link is a feature; opening it in under 50 ms is a quality target.",
            "Functional is written as a feature (“the user can…”). Non-functional is written as a target with a number.",
            "A feature either works or it doesn't. A quality target is measured: p99 latency, uptime %, load tests.",
            "Miss a functional one and you build the wrong thing. Miss a non-functional one and the right thing falls over under load.",
            "Quick sort: a verb (create, open, delete) is functional. A number or an “-ility” (latency, availability) is non-functional.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Functional</b>: what the system does; it shapes the API.",
              "<b>Non-functional</b>: how well it does it, with numbers; it shapes the architecture (cache, replicas, regions).",
              "Ask for both in the first minutes, and write the numbers down before you design.",
            ],
          },
        },
        columns: [
          { id: "fr", label: "Functional", help: "What it does", tone: "good" },
          { id: "nfr", label: "Non-functional", help: "How well it does it", tone: "warn" },
        ],
        cards: [
          { id: "f1", text: "What can a user do?", col: "fr" },
          { id: "f2", text: "Open a short link and land on the long URL", col: "fr" },
          { id: "f3", text: "A feature: “the user can …”", col: "fr" },
          { id: "f4", text: "A test: does it work, yes or no", col: "fr" },
          { id: "f5", text: "You build the wrong product", col: "fr" },
          { id: "f6", text: "Starts with a verb", sub: "create, open, delete", col: "fr" },
          { id: "n1", text: "How fast, how big, how often up?", col: "nfr" },
          { id: "n2", text: "The redirect takes under 50 ms", col: "nfr" },
          { id: "n3", text: "A target with a number", col: "nfr" },
          { id: "n4", text: "Measuring: p99, uptime %, load tests", col: "nfr" },
          { id: "n5", text: "You build it, and it falls over", col: "nfr" },
          { id: "n6", text: "Has a number or ends in “-ility”", sub: "latency, availability", col: "nfr" },
        ],
      },
      metrics: { fr: ["?", "warn"], nfr: ["0", "bad"], avail: ["?", "warn"], ratio: ["?", "warn"] },
      note: {
        type: "insight",
        title: "Why both",
        text: "Functional requirements decide the API. Non-functional ones decide the architecture: the cache, the replicas, the regions.",
      },
      learned: 1,
    }),
    base({
      short: "Sort them",
      tag: "TECHNIQUE",
      title: "Your turn: sort the ten asks",
      text: [
        "Use the quick test: a verb means functional, a number or an “-ility” means non-functional.",
        "There's a third column. <b>Out of scope</b> = real wants you choose not to design today. Saying this out loud is a skill, not a gap.",
        "Tap a card, then a column.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a card, then tap the column it belongs in.",
        columns: [
          { id: "fr", label: "Functional", help: "What it does", tone: "good" },
          { id: "nfr", label: "Non-functional", help: "How well it does it", tone: "warn" },
          { id: "out", label: "Out of scope", help: "Not today", tone: "bad" },
        ],
        cards: SORT_CARDS,
      },
      metrics: { fr: ["3"], nfr: ["0", "bad"], avail: ["?", "warn"], ratio: ["?", "warn"] },
      note: {
        type: "tip",
        title: "Quick test",
        text: "If you can write it as “the user can …”, it's functional. If it ends in a number or “-ility”, it's non-functional.",
      },
      learned: 1,
    }),
    base({
      short: "Who uses it",
      tag: "TECHNIQUE",
      title: "Name the users, then their features",
      text: [
        "Features come from people. A URL shortener has three kinds of users, and they want different things.",
        "Visitors are by far the biggest group, and they only ever do one thing: open a link. Remember that; it decides the design later.",
      ],
      board: {
        mode: "columns",
        prompt: "Three kinds of users, and what each one needs",
        columns: [
          { id: "creator", label: "Creator", help: "Makes links" },
          { id: "visitor", label: "Visitor", help: "Clicks links: millions of them", tone: "good" },
          { id: "admin", label: "Admin", help: "Keeps it safe" },
        ],
        cards: [
          { id: "c1", text: "Make a short link", col: "creator" },
          { id: "c2", text: "Set an expiry date", col: "creator" },
          { id: "c3", text: "Delete my link", col: "creator" },
          { id: "v1", text: "Open a short link → long URL", col: "visitor", tone: "good" },
          { id: "v2", text: "See a clear page if it expired", col: "visitor" },
          { id: "a1", text: "Block a link that spreads malware", col: "admin" },
        ],
      },
      metrics: { fr: ["6"], nfr: ["0", "bad"], avail: ["?", "warn"], ratio: ["?", "warn"] },
      note: {
        type: "insight",
        title: "Why ask “who”",
        text: "It finds features nobody said out loud, like the admin's block button, and shows which user dominates the traffic.",
      },
      learned: 2,
    }),
    base({
      short: "Must / later",
      tag: "TECHNIQUE",
      title: "Cut it down to what you'll actually design",
      text: [
        "You have about 35 minutes of design time. Pick 2–3 core features and design them well.",
        "Say the cut out loud: “I'll focus on create and redirect. Expiry and delete are small; I'll mention them. Analytics and custom domains are out.”",
      ],
      board: {
        mode: "columns",
        prompt: "What you'll design now, mention, or skip",
        columns: [
          { id: "must", label: "Must: design these", tone: "good" },
          { id: "later", label: "Later: mention only", tone: "warn" },
          { id: "out", label: "Out of scope", tone: "bad" },
        ],
        cards: [
          { id: "m1", text: "Create a short link", col: "must" },
          { id: "m2", text: "Redirect to the long URL", col: "must" },
          { id: "l1", text: "Expiry date", col: "later" },
          { id: "l2", text: "Delete a link", col: "later" },
          { id: "l3", text: "Block malware links", col: "later" },
          { id: "o1", text: "Click analytics", col: "out" },
          { id: "o2", text: "Custom domains", col: "out" },
          { id: "o3", text: "QR codes", col: "out" },
        ],
      },
      metrics: { fr: ["2 core", "good"], nfr: ["0", "bad"], avail: ["?", "warn"], ratio: ["?", "warn"] },
      note: {
        type: "tip",
        title: "Say it, then check",
        text: "End with “Does that match what you had in mind?” The interviewer may add one thing back; that's fine.",
      },
      learned: 3,
    }),
    base({
      short: "NFR checklist",
      tag: "TECHNIQUE",
      title: "Seven qualities, each with a number",
      text: [
        "Go through the same checklist every time so you never forget one. Tap each card to see the target for a URL shortener.",
        "A non-functional requirement without a number can't be checked. “Fast” is a wish; “p99 under 50 ms” is a requirement.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each quality to turn it into a number",
        cards: [
          { id: "scale", text: "Scale", sub: "How much?", back: "100M new links a month; 10B redirects a month" },
          { id: "lat", text: "Latency", sub: "How fast?", back: "Redirect p99 < 50 ms. Create < 500 ms is fine." },
          { id: "avail", text: "Availability", sub: "How often up?", back: "99.99% for redirects (≈ 53 min down a year)" },
          { id: "dur", text: "Durability", sub: "Can data be lost?", back: "A created link is never lost: at least 2 copies" },
          {
            id: "cons",
            text: "Consistency",
            sub: "How fresh?",
            back: "A new link works everywhere within 1 s; eventual is fine",
          },
          {
            id: "sec",
            text: "Security",
            sub: "What must be safe?",
            back: "Codes can't be guessed in order; rate-limit creation",
          },
          { id: "cost", text: "Cost", sub: "What can we spend?", back: "Store 6B links for 5 years: ~3 TB, so cheap storage" },
        ],
      },
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%"], ratio: ["?", "warn"] },
      note: {
        type: "insight",
        title: "p99, not average",
        text: "An average of 20 ms can hide 1 in 100 users waiting 2 s. Targets are written as p95 or p99.",
      },
      learned: 4,
    }),
    requirementsView(
      base({
        short: "Nines",
        tag: "TECHNIQUE",
        title: "What “always up” costs",
        text: [
          "Availability is a percentage of the year the system works. Each extra 9 allows <b>10× less downtime</b>, and needs more of the design.",
          "Slide the target up and watch what you'd have to build: a second server, then a replica, then a whole second region.",
        ],
        config: {
          set: {},
          hide: ["ratio", "cache"],
          try: { control: "nines", text: "Slide to 99.999% and count the parts it takes." },
        },
        metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["?"], ratio: ["?", "warn"] },
        note: {
          type: "tip",
          title: "Different parts, different targets",
          text: "Redirects need 99.99%. The create page can live with 99.9%: a creator can retry, a visitor just sees a broken link.",
        },
        learned: 4,
      }),
      { mode: "nines", nines: 99 },
    ),
    requirementsView(
      base({
        short: "Reads vs writes",
        tag: "TECHNIQUE",
        title: "One number that points the design",
        text: [
          "Ask how often data is read compared with written. A link is made once and opened again and again: about <b>100 reads per write</b>.",
          "Turn the cache on and off at different ratios. A cache only pays off when reads win by a lot.",
        ],
        config: {
          set: {},
          hide: ["nines"],
          try: { control: "cache", text: "Turn the cache on at 100 : 1, then slide down to 1 : 1. Does it still help?" },
        },
        metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"], ratio: ["?"] },
        note: {
          type: "insight",
          title: "Why the ratio matters",
          text: "Every write must reach the database. A cache can only take reads, so at 1 : 1 half the traffic still hits the database.",
        },
        learned: 5,
      }),
      { mode: "ratio", ratio: 100, cache: false },
    ),
    base({
      short: "Trade-offs",
      tag: "TECHNIQUE",
      title: "Qualities pull against each other",
      text: [
        "You can't max out every quality. Strong interviews name the conflict and pick a side for <b>this</b> product.",
        "Go through the conflicts one at a time. The last column is the choice a URL shortener makes.",
      ],
      board: {
        mode: "columns",
        prompt: "Pick a side, for this product",
        compare: {
          rows: ["Network split", "Cache size", "Saving a link", "Code length"],
          reveal: true,
          guided: true,
          notes: [
            "When the network splits you must choose: refuse answers until copies agree, or keep answering. A shortener keeps answering; a link appearing a second late hurts nobody.",
            "Caching everything is fast but costly. About 20% of links get most clicks, so caching only those gives speed cheaply.",
            "New links are rare and must never be lost, so waiting ~50 ms for a second copy is worth it.",
            "6 characters are short but easy to guess. 7 random characters give 3.5 trillion codes: still short, hard to guess.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "Every quality costs another one; name the trade-off out loud.",
              "For a URL shortener: <b>availability</b> over strict consistency, <b>cache hot links</b> only, <b>durable writes</b>, <b>7-character</b> random codes.",
              "Always give the reason from the product (“a late new link hurts nobody”).",
            ],
          },
        },
        columns: [
          { id: "a", label: "Option A" },
          { id: "b", label: "Option B" },
          { id: "pick", label: "URL shortener picks", tone: "good" },
        ],
        cards: [
          { id: "a1", text: "Consistency", sub: "every copy agrees first", col: "a" },
          { id: "a2", text: "Lower latency", sub: "cache more links", col: "a" },
          { id: "a3", text: "Durability", sub: "wait for 2 copies", col: "a" },
          { id: "a4", text: "Short codes", sub: "6 characters", col: "a" },
          { id: "b1", text: "Availability", sub: "always answer", col: "b" },
          { id: "b2", text: "Lower cost", sub: "cache less", col: "b" },
          { id: "b3", text: "Faster writes", sub: "reply before copying", col: "b" },
          { id: "b4", text: "Hard to guess", sub: "longer codes", col: "b" },
          { id: "p1", text: "Availability", sub: "a new link appearing 1 s late hurts nobody", col: "pick", tone: "good" },
          { id: "p2", text: "Latency, cheaply", sub: "cache only hot links (~20% get most clicks)", col: "pick", tone: "good" },
          { id: "p3", text: "Durability", sub: "creates are rare; 50 ms more is fine", col: "pick", tone: "good" },
          { id: "p4", text: "7 random characters", sub: "3.5 trillion codes: short and unguessable", col: "pick", tone: "good" },
        ],
      },
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"], ratio: ["100 : 1", "good"] },
      note: {
        type: "tip",
        title: "Say it like this",
        text: "“I'll favour availability over strict consistency for redirects, because a slightly late new link hurts nobody.”",
      },
      learned: 5,
    }),
    base({
      short: "Shape design",
      tag: "SOLUTION",
      title: "Each number becomes a part of the design",
      text: [
        "Now the boxes make sense: every part is there because a requirement asked for it.",
        "Tap a requirement above the diagram to see which part it puts there.",
      ],
      show: ["users", "lb", "app", "cache", "db", "replica"],
      flows: [
        { from: "users", to: "lb", kind: "request", count: 3 },
        { from: "lb", to: "app", kind: "request", count: 3 },
        { from: "app", to: "cache", kind: "lookup", count: 2 },
        { from: "app", to: "db", kind: "request", count: 1 },
        { from: "db", to: "replica", kind: "response", count: 1 },
      ],
      focus: [
        {
          id: "lat",
          label: "Redirect < 50 ms",
          text: "100 reads per write, so a cache answers most redirects from memory in about 1 ms.",
          view: {
            state: { cache: "ok" },
            badges: { cache: { text: "≈ 95% of redirects", tone: "good", icon: "gauge" } },
          },
        },
        {
          id: "avail",
          label: "99.99% up",
          text: "No single point of failure: a load balancer over several app servers, and a replica ready to take over.",
          view: {
            state: { lb: "ok", replica: "ok" },
            badges: {
              lb: { text: "server dies → route around", tone: "good", icon: "heart" },
              replica: { text: "takes over in seconds", tone: "good" },
            },
          },
        },
        {
          id: "dur",
          label: "Never lose a link",
          text: "Every new link is written to the database and copied to the replica before the creator sees “done”.",
          view: {
            state: { db: "ok", replica: "ok" },
            badges: { db: { text: "write → 2 copies", tone: "good", icon: "db" } },
            flows: [
              { from: "app", to: "db", kind: "request", count: 2, label: "new link" },
              { from: "db", to: "replica", kind: "response", count: 2 },
            ],
          },
        },
        {
          id: "scale",
          label: "10B redirects / month",
          text: "App servers keep no state, so you add more behind the load balancer as traffic grows.",
          view: {
            state: { app: "ok" },
            badges: { app: { text: "stateless: add more", tone: "good", icon: "server" } },
          },
        },
        {
          id: "cons",
          label: "Fresh within 1 s",
          text: "Eventual consistency is allowed, so the cache and replica can lag a moment behind the database.",
          view: {
            badges: {
              cache: { text: "may lag ≤ 1 s", tone: "warn" },
              replica: { text: "may lag ≤ 1 s", tone: "warn" },
            },
          },
        },
      ],
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"], ratio: ["100 : 1", "good"] },
      note: {
        type: "insight",
        title: "Requirements → design",
        text: "If you can't say which requirement a box serves, you probably don't need that box.",
      },
      learned: 5,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Your requirements sheet, and the 5-minute script",
      text: [
        "<b>Minute 1:</b> who uses it and the core features. <b>Minute 2:</b> say what's out. <b>Minutes 3–4:</b> the NFR checklist, each with a number. <b>Minute 5:</b> read/write ratio and the one trade-off that matters, then check with the interviewer.",
        "Mistakes to avoid: drawing before scoping, NFRs without numbers, designing every feature, and promising 99.999% without asking.",
      ],
      board: {
        mode: "columns",
        prompt: "URL shortener: the sheet you'd write on the whiteboard",
        columns: [
          { id: "fr", label: "Functional", tone: "good" },
          { id: "nfr", label: "Non-functional", tone: "warn" },
          { id: "out", label: "Out of scope", tone: "bad" },
        ],
        cards: [
          { id: "f1", text: "Create a short link", col: "fr" },
          { id: "f2", text: "Redirect to the long URL", col: "fr" },
          { id: "f3", text: "Expiry, delete (mention)", col: "fr" },
          { id: "n1", text: "Redirect p99 < 50 ms", col: "nfr" },
          { id: "n2", text: "99.99% for redirects", col: "nfr" },
          { id: "n3", text: "No link ever lost", col: "nfr" },
          { id: "n4", text: "100M links / month, 100:1 reads", col: "nfr" },
          { id: "n5", text: "New links live within 1 s", col: "nfr" },
          { id: "o1", text: "Analytics", col: "out" },
          { id: "o2", text: "Custom domains", col: "out" },
          { id: "o3", text: "QR codes", col: "out" },
        ],
      },
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"], ratio: ["100 : 1", "good"] },
      note: {
        type: "next",
        title: "Up next",
        text: "Back-of-the-Envelope: turn 100M links a month into requests per second, storage and servers.",
      },
      learned: 6,
    }),
  ],
};
