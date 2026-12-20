import type { DatabaseFrame, DatabaseLesson, DatabaseScenario, DatabaseTable } from "@/components/database/types";
import type { InfographicSpec } from "@/components/infographic/types";
import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Functional & Non-Functional Requirements (FND002). One example all the way through: a URL shortener.
 * The first step is a "Start here" overview page; the step numbers below count from the one after it.
 * Engines per step (see the engine rule): 1 comparison · 2 sort · 3–4 columns · 5 flip · 6 comparison · 7 columns.
 * Coverage: FR vs NFR · actors · scope must/later/out · NFR checklist as numbers
 * · NFR trade-offs · 5-minute interview script and mistakes.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** A small drawing: a row of labelled boxes joined by arrows. */
export const pic = (label: string, fill: string, words: string[]) =>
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
export const side = (
  label: string,
  title: string,
  sub: string,
  tint: "blue" | "pink",
  fill: string,
  words: string[],
  chips: Chips,
) => ({
  label,
  title,
  sub,
  tint,
  svg: pic(words.join(", "), fill, words),
  chips: chips.map(([c, tip]) => ({ label: c, tip })),
});

/** The numbered points shown first on the "Start here" page, before the client example. */
export const REQUIREMENTS_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "requirements-engineering",
  title: "Functional & Non-Functional Requirements",
  panels: [
    {
      kind: "split",
      tint: "blue",
      kicker: "FUNCTIONAL IN TWO LISTS",
      title: "Functional: what the app does",
      lead: "<b>Definition:</b> a functional requirement is something the app <b>does</b>: an action a user can take, or a feature it must have. Tap any chip.",
      sides: [
        side("THE IDEA", "Something a user can do", "A button or a screen.", "blue", "#cfe0f5", ["user", "action", "result"], [
          ["“A user can…”", "If you can finish this sentence, it is functional."],
          ["A feature", "You can point at it: a button, a screen, a step."],
          ["Works or not", "It either does the job or it does not."],
        ]),
                side("EXAMPLES", "What counts as functional", "High-level examples, in any app.", "blue", "#cfe0f5", ["login", "search", "pay"], [
          ["Sign up, log in", "Create an account, sign in, reset a password."],
          ["Search and browse", "Find items, filter them, sort them, open one."],
          ["Create, edit, delete", "Add an item to a cart, change an address, remove a post."],
          ["Orders and payments", "Place an order, pay by card or UPI, get a receipt."],
          ["Notifications", "Send an email or SMS when the order status changes."],
          ["Admin and reports", "A manager can add a restaurant or export sales."],
        ]),
      ],
    },
    {
      kind: "split",
      tint: "pink",
      kicker: "NON-FUNCTIONAL IN TWO LISTS",
      title: "Non-functional: how well it does it",
      lead: "<b>Definition:</b> a non-functional requirement is <b>how well</b> the app does its job: a quality, with a number you can test. Same app: the buttons work, but is it good enough? Tap any chip.",
      sides: [
        side("THE IDEA", "A quality with a number", "Not a new button.", "pink", "#f5d3e1", ["app", "quality", "number"], [
          ["A quality", "Fast, always open, safe. It covers the whole app."],
          ["Needs a number", "“Fast” means different things. “Under 2 seconds” can be tested."],
          ["Pass or fail", "You measure it and say if the target is met."],
        ]),
                side("EXAMPLES", "What counts as non-functional", "High-level examples, in any app.", "pink", "#f5d3e1", ["speed", "uptime", "safe"], [
          ["Performance", "Speed: the menu opens in under 2 seconds."],
          ["Scalability", "Growth: it handles 10,000 orders an hour, and more later."],
          ["Availability", "Uptime: it is up 99.9% of the month, most of all at dinner."],
          ["Durability", "Saved data stays saved: a paid order survives a crash."],
          ["Security", "Only the right person sees an account; card data is never plain text."],
          ["Accessibility", "People using a screen reader or large text can use every screen."],
          ["Usability", "A new user can place a first order without help."],
          ["Maintainability", "The team can fix a bug or add a feature quickly and safely."],
        ]),
      ],
    },
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN EACH ONE MATTERS",
      title: "Which one, where?",
      columns: [
        {
          title: "Functional matters when",
          tint: "blue",
          items: [
            { place: "Deciding what to build", pick: "Functional", why: "The team needs the list of features first." },
            { place: "Designing screens and APIs", pick: "Functional", why: "Each action becomes a screen or an API." },
            { place: "Testing", pick: "Functional", why: "Each feature gets a pass or fail check." },
          ],
        },
        {
          title: "Non-functional matters when",
          tint: "pink",
          items: [
            { place: "A dinner-time rush", pick: "Non-functional", why: "Many users at once decide how big to build." },
            { place: "A server crashes", pick: "Non-functional", why: "Availability and durability decide what survives." },
            { place: "Choosing the architecture", pick: "Non-functional", why: "Targets lead to a cache, replicas or more servers." },
          ],
        },
      ],
    },
  ],
};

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
  const asks = (hot: string[] = []) =>
    table(
      ASKS,
      ["#", "The client says"],
      CLIENT_ASKS.map((ask) => ({ id: ask.id, cells: [ask.id, ask.says] })),
      { zoneLabel: "Food delivery app: the client", highlighted: hot },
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
  const explain = [
    [
      "A client is the person who wants the app built. Here it is someone who runs a food delivery business. They do not talk like an engineer. They say what they wish for, in everyday words.",
      "On the screen are 8 such wishes, A1 to A8. Some are about things people can do, like “let us order and pay”. Others are about how good the app must be, like “do not make us wait”.",
      "Your first job is only to listen and write them down. Every requirement you make later must come from one of these wishes.",
    ].join("\n\n"),
    [
      "A functional requirement is something a person can do in the app. Think of it as a button or a screen: search, order, pay.",
      "A second table has opened next to the client’s wishes. We will put only actions in it. The dotted lines show which wish each action comes from.",
      "Quick test: can you finish the sentence “A user can …”? If yes, it is functional.",
    ].join("\n\n"),
    [
      "Three of the 8 wishes turned into 5 actions: search, add to cart, place order, pay and track the order.",
      "This list is what the team will build. If an action is missing here, nobody builds it, and the customer cannot do it.",
      "In an interview, say this short list out loud first and ask the interviewer if it is enough.",
    ].join("\n\n"),
    [
      "The client said “help people find good food”. That is a wish. “Search” is the action that makes the wish come true.",
      "The new table shows why we need it, which wish it came from, and examples: searching for paneer, for a restaurant name, or showing only veg food.",
      "Examples make the idea clear. If you cannot give one, ask the client again what they mean.",
    ].join("\n\n"),
    [
      "The client said “let us order and pay”. It sounds like one thing, but it hides several actions. The first is adding food to a cart.",
      "A cart lets a person collect many items and change them before paying: add 2 pizzas, change to 1, remove a drink.",
      "Breaking one big wish into small actions helps the team build and test each one.",
    ].join("\n\n"),
    [
      "This comes from the same wish, “order and pay”. Placing the order means the customer says yes to what is in the cart.",
      "From this moment the restaurant must know about it. So the app needs a delivery address, a confirm button and an order number.",
      "One wish can give you more than one requirement.",
    ].join("\n\n"),
    [
      "Paying also comes from the same wish. We keep it apart from ordering because payment can fail on its own, for example when a card is declined.",
      "If it is a separate requirement, the team has to decide what happens then: try again, or pick cash.",
      "Examples: pay by card, by UPI, or cash when the food arrives.",
    ].join("\n\n"),
    [
      "The client said “show them where the food is”. The action is tracking the order.",
      "The customer can see: being cooked, picked up by the rider, and the rider on a map.",
      "Now we have all 5 actions. We know what the app does. We still do not know how fast or how safe it must be. That comes next.",
    ].join("\n\n"),
    [
      "A non-functional requirement says how well the app must work. It is not a new button. It is a quality of the whole app: fast, always open, safe.",
      "Five of the client’s wishes are still unused. They are about waiting, dinner time, growing, money and lost orders.",
      "Quick test: if the app can do the job but you are still unhappy, because it is slow or it loses data, that is non-functional.",
    ].join("\n\n"),
    [
      "The five remaining wishes become five qualities: speed, availability, scale, security and durability.",
      "Words like “fast” or “safe” are not enough, because everyone understands them differently. So each quality gets a number or a clear rule.",
      "These numbers decide how big and how careful your design has to be.",
    ].join("\n\n"),
    [
      "The client said “do not make us wait”. Speed means how long a person waits after tapping.",
      "We turn it into a limit, for example the menu opens in under 2 seconds. Now the team can measure it: pass or fail.",
      "If it is slow, people close the app and order somewhere else.",
    ].join("\n\n"),
    [
      "The client said “work at dinner time”. Availability means the app is open and working when people need it.",
      "99.9% sounds like always, but it still allows about 43 minutes of failure in a 30-day month.",
      "A higher number costs more, so agree on it with the client before you design.",
    ].join("\n\n"),
    [
      "The client said “we want to grow”. Scale means the app keeps working well when many more people use it.",
      "For example 10,000 orders an hour, which is about 3 orders every second.",
      "This number helps you decide how many servers and how large a database you need.",
    ].join("\n\n"),
    [
      "The client said “keep money safe”. Security means only the right person can see an account or spend money.",
      "Not every target is a speed. Here it is a rule you can check with yes or no, such as: card numbers are never stored as plain text.",
      "One leak can break the trust of all customers.",
    ].join("\n\n"),
    [
      "The client said “never lose an order”. Durability means saved data stays saved, even if a server crashes.",
      "So the app writes the paid order safely, with a second copy, before it says “done”.",
      "You now have 5 actions (functional) and 5 qualities (non-functional). That is your requirement sheet.",
    ].join("\n\n"),
  ];
  /** One speech bubble per frame: the client (or the engineer) says in plain words what the tables mean. */
  const bubbles = [
    "Hi! I run a food delivery business. These 8 lines are my wishes. I am not an engineer, so I say them in plain words.",
    "Some of my wishes are things a person can DO in the app: order, pay, search. Engineers call these functional requirements.",
    "Here are the 5 actions we pulled out of my wishes. This is the list the team will build.",
    "I said “help find good food” (A1). So a user must be able to search by dish or restaurant.",
    "“Let us order and pay” (A2) hides a few actions. First one: put items in a cart and change them.",
    "Same wish (A2). Placing the order is the user saying yes to the cart. The restaurant now gets told.",
    "Same wish again. Paying can fail on its own, so it is its own requirement.",
    "I said “show where food is” (A3). So the user can follow the order until it arrives.",
    "My other wishes are not buttons. They say HOW WELL the app must work: fast, always open, safe. These are non-functional.",
    "Five qualities came from my other wishes. Each one needs a number, so we can test it.",
    "“Do not make us wait” (A4). So the menu must open in under 2 seconds. A slow app loses orders.",
    "“Work at dinner time” (A5). The app must be up 99.9% of the month. That still allows about 43 minutes down.",
    "“We want to grow” (A6). It must handle 10,000 orders an hour without slowing down.",
    "“Keep money safe” (A7). Only the right person sees an account. Card numbers are never plain text.",
    "“Never lose an order” (A8). Once the app says yes, the order must survive a crash.",
  ];
  const story: DatabaseScenario = {
    title: "Food delivery app",
    frames: [
      frame("Client asks", "This is how a client talks: plain wishes, not requirements yet.", [asks()]),
      frame("Functional", functional.note, [asks(), functional.list(false, {})]),
      frame("All 5", "Five things a user can do. Press Next, or tap one to open it.", [asks(), functional.list(true, {})]),
      ...FUNCTIONAL.map((item, i) =>
        frame(item.name, item.note, [
          asks([item.ask]),
          functional.list(true, { highlighted: [`functional-${i}`] }),
          functional.detail(item, i),
        ]),
      ),
      frame("Non-functional", nonFunctional.note, [asks(), nonFunctional.list(false, {})]),
      frame("All 5 qualities", "Five qualities, each needs a number. Press Next, or tap one.", [
        asks(),
        nonFunctional.list(true, {}),
      ]),
      ...NON_FUNCTIONAL.map((item, i) =>
        frame(item.name, item.note, [
          asks([item.ask]),
          nonFunctional.list(true, { highlighted: [`non-functional-${i}`] }),
          nonFunctional.detail(item, i),
        ]),
      ),
    ],
  };
  story.frames.forEach((f, i) => {
    f.explain = explain[i];
    f.bubble = bubbles[i];
  });
  return story;
}

export const DRILL: DatabaseLesson = {
  kind: "database",
  title: "Food delivery app: from client asks to requirements",
  panel: "clean",
  plain: {
    bubbles: true,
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
  minutes: 7,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [
    { id: "fr", label: "Features in scope", icon: "server" },
    { id: "nfr", label: "Targets with numbers", icon: "gauge" },
    { id: "avail", label: "Availability", icon: "heart" },
  ],
  learn: [
    "Tell a functional requirement from a non-functional one",
    "Name who uses the system and what each needs",
    "Say what's in, what's later and what's out",
    "Turn “fast” and “always up” into numbers",
    "Use trade-offs to pick a direction",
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
        infographic: REQUIREMENTS_INFOGRAPHIC,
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
      metrics: { fr: ["?", "warn"], nfr: ["0", "bad"], avail: ["?", "warn"] },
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
      metrics: { fr: ["3"], nfr: ["0", "bad"], avail: ["?", "warn"] },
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
      metrics: { fr: ["6"], nfr: ["0", "bad"], avail: ["?", "warn"] },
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
      metrics: { fr: ["2 core", "good"], nfr: ["0", "bad"], avail: ["?", "warn"] },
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
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%"] },
      note: {
        type: "insight",
        title: "p99, not average",
        text: "An average of 20 ms can hide 1 in 100 users waiting 2 s. Targets are written as p95 or p99.",
      },
      learned: 4,
    }),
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
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"] },
      note: {
        type: "tip",
        title: "Say it like this",
        text: "“I'll favour availability over strict consistency for redirects, because a slightly late new link hurts nobody.”",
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
      metrics: { fr: ["2 core", "good"], nfr: ["7", "good"], avail: ["99.99%", "good"] },
      note: {
        type: "next",
        title: "Up next",
        text: "Back-of-the-Envelope: turn 100M links a month into requests per second, storage and servers.",
      },
      learned: 6,
    }),
  ],
};
