import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { StageFrame, StageWaitSpec } from "@/components/workflow/stageRules";
import { down, fact, idle, ok, plain, wait } from "./stageKit";

/* Stateful vs stateless. One job in every scene: a user logs in to the food app, then keeps using it across two App servers. */
export const statefulCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "One user logs in, then keeps ordering",
  lanes: [
    { name: "Stateful", what: "The server remembers you" },
    { name: "Stateless", what: "The request carries what is needed" },
  ],
  steps: [
    {
      name: "Log in",
      lanes: [
        {
          lines: [],
          facts: [{ head: "App 1 keeps the session", text: "You log in. App 1 writes “this user is logged in” in its own memory." }],
          say: "Only App 1 knows you.",
        },
        {
          lines: [],
          facts: [{ head: "A signed token", text: "You log in. App 1 gives you a signed token. It keeps nothing." }],
          say: "You hold the proof. No server does.",
        },
      ],
    },
    {
      name: "Next request, other server",
      differs: "They split here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "App 2 does not know you", text: "The balancer sends you to App 2. It has no session for you.", tone: "bad" }],
          say: "You are logged out.",
        },
        {
          lines: [],
          facts: [{ head: "App 2 checks the token", text: "You send the token. Any server can check it.", tone: "ok" }],
          say: "It works on any server.",
        },
      ],
    },
    {
      name: "A server crashes",
      lanes: [
        {
          lines: [],
          facts: [{ head: "App 1 restarts", text: "Its memory is gone, with every session in it.", tone: "bad" }],
          say: "Everyone on App 1 is logged out.",
        },
        {
          lines: [],
          facts: [{ head: "App 1 restarts", text: "It held nothing. The balancer uses App 2.", tone: "ok" }],
          say: "Nobody notices.",
        },
      ],
    },
    {
      name: "Traffic grows",
      lanes: [
        {
          lines: [],
          facts: [{ head: "New App 3 is empty", text: "It has no sessions. Users must stay on their own server (sticky sessions).", tone: "bad" }],
          say: "Cost: scaling is hard.",
        },
        {
          lines: [],
          facts: [{ head: "Add App 3", text: "It works from the first request. Add as many as you need.", tone: "ok" }],
          say: "Cost: each request carries more, and the state needs a home.",
        },
      ],
    },
  ],
  sections: [
    { title: "Stateful", lines: ["The server keeps data about you between requests.", "Food app: App 1 remembers your login."] },
    {
      title: "Stateless",
      lines: ["The server keeps nothing. State is in the request or in a shared store.", "Food app: a token, or a session in Redis."],
    },
    {
      title: "How they differ",
      lines: ["Stateful: simple, but tied to one server.", "Stateless: any server will do, so you can add, lose or replace servers freely."],
    },
  ],
};

const login = (): StageFrame => ({
  title: "Log in",
  text: "You log in. The balancer picks App 1. App 1 keeps your session in its own memory.",
  cols: [[plain("User", "Logs in")], [ok("Load balancer")], [ok("App 1", "Has your session", { tag: "session" }), idle("App 2", "Empty")]],
  facts: [fact("Session lives in", "App 1 memory"), fact("App 2 knows you", "No"), fact("Users see", "Logged in")],
});

export const statefulScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Stateful: the server remembers",
  choices: [
    {
      id: "next",
      label: "The next request goes to",
      options: [
        ["app1", "App 1"],
        ["app2", "App 2"],
      ],
      start: "app2",
    },
  ],
  key: ["next"],
  cases: {
    app1: {
      stages: [
        login(),
        {
          title: "Same server again",
          text: "The balancer sends you to App 1 again. It finds your session. You stay logged in. Stateful works while you hit the same server.",
          cols: [[plain("User", "Next request")], [ok("Load balancer")], [ok("App 1", "Finds your session", { tag: "session" }), idle("App 2")]],
          facts: [fact("Session found", "Yes"), fact("Users see", "Still logged in"), fact("Depends on", "Same server every time")],
        },
        {
          title: "App 1 restarts",
          text: "App 1 crashes and restarts. Its memory is empty. Your session is gone.",
          cols: [[plain("User", "Next request")], [ok("Load balancer")], [wait("App 1", "Restarted. Memory empty"), ok("App 2")]],
          facts: [fact("Session found", "No", true), fact("Users see", "Logged out", true), fact("Lost", "Every session on App 1", true)],
        },
      ],
      out: {
        title: "Works only on the same server",
        why: ["Your session lives in one machine's memory.", "If that machine restarts, the session is lost."],
        cost: "Simple code, but every user is tied to one server",
      },
    },
    app2: {
      stages: [
        login(),
        {
          title: "Other server",
          text: "The balancer sends your next request to App 2. App 2 has no session for you. It asks you to log in again.",
          cols: [[plain("User", "Next request")], [ok("Load balancer", "Picked App 2")], [ok("App 1", "Has the session", { tag: "session" }), down("App 2", "Does not know you")]],
          wires: ["go", "go"],
          facts: [fact("Session found", "No", true), fact("Users see", "Logged out", true), fact("Cart", "Empty", true)],
        },
        {
          title: "Sticky sessions: a patch",
          text: "The balancer is told to always send you to App 1. This works, but now one server holds you. If it crashes, you are logged out.",
          cols: [[plain("User", "Always App 1")], [ok("Load balancer", "Sticky")], [ok("App 1", "Has the session", { tag: "pinned" }), idle("App 2", "Gets nobody you know")]],
          facts: [fact("Users see", "Logged in"), fact("Load", "Uneven", true), fact("If App 1 crashes", "You are logged out", true)],
        },
      ],
      out: {
        title: "Stateful makes the balancer's job hard",
        why: ["The balancer cannot send a request to just any server.", "Sticky sessions help, but you lose spreading and recovery."],
        cost: "A request must find its own server, so scaling out and replacing servers hurt",
      },
    },
  },
  tools: [
    "Sticky sessions (a cookie, or IP hash on the load balancer) pin a user to one server.",
    "In-memory sessions in a framework by default are stateful.",
    "Chat and game servers are often stateful on purpose, as they hold a live connection.",
  ],
};

const where = (store: string): StageFrame[] => [
  {
    title: "Log in",
    text:
      store === "token"
        ? "You log in. App 1 signs a token that says who you are and gives it to you. App 1 stores nothing."
        : "You log in. App 1 saves the session in a shared store (Redis) and gives you its id.",
    cols: [
      [plain("User", store === "token" ? "Gets a token" : "Gets a session id")],
      [ok("Load balancer")],
      [ok("App 1"), ok("App 2")],
      ...(store === "token" ? [] : [[ok("Redis", "Holds the session", { tag: "shared" })]]),
    ],
    facts: [fact("State lives in", store === "token" ? "The token, in your hand" : "Redis, shared"), fact("App memory used", "None"), fact("Users see", "Logged in")],
  },
  {
    title: "Any server",
    text:
      store === "token"
        ? "App 2 gets your request and token. It checks the signature. No lookup is needed. You stay logged in."
        : "App 2 gets your session id and reads the session from Redis. You stay logged in.",
    cols: [
      [plain("User", "Next request")],
      [ok("Load balancer", "Picked App 2")],
      [ok("App 1"), ok("App 2", store === "token" ? "Checks the token" : "Reads Redis", { tag: "used" })],
      ...(store === "token" ? [] : [[ok("Redis", "Returns the session")]]),
    ],
    facts: [fact("Session found", "Yes"), fact("Users see", "Still logged in"), fact("Server chosen", "Any")],
  },
  {
    title: "App 1 crashes",
    text: "App 1 crashes. It held no state, so nothing is lost. The balancer sends you to App 2.",
    cols: [
      [plain("User", "Next request")],
      [ok("Load balancer", "Skips App 1")],
      [down("App 1", "Crashed"), ok("App 2")],
      ...(store === "token" ? [] : [[ok("Redis", "Still has the session")]]),
    ],
    facts: [fact("Lost on crash", "Nothing"), fact("Users see", "Still logged in"), fact("Servers left", "1, and it is enough")],
  },
  {
    title: "Add App 3",
    text: "Traffic grows. A new App 3 starts empty and works at once. It needs nothing copied.",
    cols: [
      [plain("User")],
      [ok("Load balancer", "Splits across 3")],
      [ok("App 1"), ok("App 2"), ok("App 3", "Works from request 1", { tag: "new", tone: "good" })],
      ...(store === "token" ? [] : [[ok("Redis")]]),
    ],
    facts: [fact("Setup for App 3", "None"), fact("Users see", "It works"), fact("Servers", "Add as many as needed")],
  },
];

export const statelessScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Stateless: the server keeps nothing",
  choices: [
    {
      id: "store",
      label: "Where the state lives",
      options: [
        ["token", "In a signed token"],
        ["redis", "In a shared store (Redis)"],
      ],
      start: "redis",
    },
  ],
  key: ["store"],
  cases: {
    token: {
      stages: where("token"),
      out: {
        title: "Stateless with a token: no lookup",
        why: ["The token carries who you are, and a signature proves it was not changed.", "Any server can check it. Nothing is stored."],
        cost: "Every request is a bit bigger, and a token is hard to cancel before it expires",
      },
    },
    redis: {
      stages: where("redis"),
      out: {
        title: "Stateless with a shared store: one more hop",
        why: ["Servers keep nothing. The state moved to one shared place.", "The servers are now equal and can be replaced at will."],
        cost: "A store to run and keep alive, and one more call for every request. It must not become a single point of failure",
      },
    },
  },
  tools: [
    "JWT is a signed token. The server only checks the signature.",
    "Redis or Memcached hold shared sessions for many app servers.",
    "Twelve-factor apps keep servers stateless so they can be started and stopped freely.",
  ],
};
