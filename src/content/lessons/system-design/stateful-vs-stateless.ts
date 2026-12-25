import type { Lesson } from "@/components/lessons/types";
import type { TraceSim } from "@/components/sim/types";
import { statefulCompareScene, statefulScene, statelessScene } from "./workflows/stateful";

/*
 * Stateful vs Stateless Architecture (FND012).
 * Engines per step: 1 diagram (focus: 3 moments) · 2 sort · 3 diagram (focus: any server, crash, add) · 4 columns ·
 * 5 diagram (focus: owner, replica, partitioned) · 6 drain picture (scene) · 7 flip. No rules module.
 * All sim numbers are illustrative (see stateful-vs-stateless.check.mjs).
 */

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const rpMoment = (label: string, text: string) => ({ label, text, html: true as const });

/** Draining a websocket node before a rolling deploy. Two nodes, 2,000 connections in all, always. */
export const DRAIN_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Rolling deploy of node A: connection counts (illustrative)",
  pace: 3.4,
  vars: [
    { id: "a", label: "Node A connections" },
    { id: "b", label: "Node B connections" },
    { id: "state", label: "Node A state" },
  ],
  frames: [
    {
      vars: { a: "1,000", b: "1,000", state: "accepting" },
      hot: "state",
      note: "Two WebSocket nodes share <b>2,000</b> long-lived TCP (Transmission Control Protocol) connections. Node A must be replaced by a new version, and each connection holds state on A.",
    },
    {
      vars: { a: "1,000", b: "1,000", state: "draining" },
      hot: "state",
      tone: "warn",
      note: "<b>Step 1:</b> the LB (Load Balancer) stops sending new connections to A. Existing ones keep working. A is now <b>draining</b>.",
    },
    {
      vars: { a: "700", b: "1,300", state: "draining" },
      hot: "a",
      tone: "warn",
      note: "<b>Step 2:</b> A tells clients to reconnect. They reconnect with a short random delay, so B is not hit all at once, and the router sends them to B.",
    },
    {
      vars: { a: "200", b: "1,800", state: "draining" },
      hot: "b",
      tone: "warn",
      note: "Most clients have moved. If the server keeps a short message history, each client resumes from its last seen message identifier, so nothing is lost. A still has <b>200</b> connections, so it is not safe to stop.",
    },
    {
      vars: { a: "0", b: "2,000", state: "draining" },
      hot: "a",
      tone: "good",
      note: "A has <b>0</b> connections. B carries all 2,000 and must have spare room for it.",
    },
    {
      vars: { a: "0", b: "2,000", state: "stopped" },
      hot: "state",
      tone: "good",
      note: "<b>Step 3:</b> only now is A <b>stopped</b>. No client was cut off. Deploy the new version, then repeat for B.",
    },
    {
      vars: { a: "600", b: "1,400", state: "accepting (new version)" },
      hot: "state",
      tone: "good",
      note: "The new A takes connections again and the load evens out over time. A rolling deploy moves one node at a time, so the service never goes down.",
    },
  ],
};

export const statefulStatelessLesson: Lesson = {
  slug: "stateful-vs-stateless",
  title: "Stateful vs Stateless Architecture",
  subtitle: "Find the state hiding on your servers, move it where it belongs, and learn when keeping it on purpose is right.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    // Step 1: login lands on one server, the next request on another
    { id: "users", label: "Users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "lb", shape: "hex", label: "Load\nBalancer", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    { id: "app1", label: "App 1", shape: "hex", color: "server", icon: "server", u: 14, v: -1, size: 1.0 },
    { id: "app2", label: "App 2", shape: "hex", color: "server", icon: "server", u: 14, v: 9, size: 1.0 },
    // Step 3: stateless tier over stores
    { id: "app", label: "App\nServers", shape: "hex", color: "server", icon: "server", u: 8, v: 4, size: 1.0 },
    {
      id: "store",
      label: "Shared\nStore",
      caption: "sessions, cache",
      shape: "hex",
      color: "cache",
      icon: "key",
      u: 14,
      v: -4,
      size: 0.95,
    },
    {
      id: "objs",
      label: "Object\nStorage",
      caption: "uploads",
      shape: "cyl",
      color: "cache",
      icon: "layers",
      u: 17,
      v: 2,
      size: 0.95,
    },
    { id: "db", label: "Database", caption: "durable data", shape: "cyl", color: "db", icon: "db", u: 20, v: 8, size: 0.95 },
    // Step 6: state partitioned by key
    { id: "players", label: "Players", shape: "crowd", color: "crowd", u: 0, v: 4, size: 1.0 },
    { id: "router", label: "Router", shape: "hex", color: "lb", icon: "split", u: 7, v: 4, size: 1.0 },
    { id: "ownA", label: "Node A", shape: "hex", color: "server", icon: "server", u: 14, v: -1, size: 1.0 },
    { id: "ownB", label: "Node B", shape: "hex", color: "server", icon: "server", u: 14, v: 4, size: 1.0 },
    { id: "ownC", label: "Node C", shape: "hex", color: "server", icon: "server", u: 14, v: 9, size: 1.0 },
  ],
  links: [
    { a: "users", b: "lb" },
    {
      a: "lb",
      b: "app1",
      via: [
        [10.5, 4],
        [10.5, -1],
      ],
    },
    {
      a: "lb",
      b: "app2",
      via: [
        [10.5, 4],
        [10.5, 9],
      ],
    },
    { a: "users", b: "app" },
    {
      a: "app",
      b: "store",
      via: [[8, -4]],
    },
    {
      a: "app",
      b: "objs",
      via: [[8, 2]],
    },
    {
      a: "app",
      b: "db",
      via: [[8, 8]],
    },
    { a: "players", b: "router" },
    {
      a: "router",
      b: "ownA",
      via: [
        [10.5, 4],
        [10.5, -1],
      ],
    },
    { a: "router", b: "ownB" },
    {
      a: "router",
      b: "ownC",
      via: [
        [10.5, 4],
        [10.5, 9],
      ],
    },
    { a: "ownA", b: "ownB", dash: true },
  ],
  metricsSpec: [
    { id: "home", label: "Session lives in", icon: "server" },
    { id: "crash", label: "Survives a crash", icon: "heart" },
    { id: "scale", label: "Add servers freely", icon: "gauge" },
  ],
  learn: [
    "What state is and where it hides",
    "Why stateless tiers scale and fail over",
    "Where the state goes instead",
    "Sticky sessions, shared store or token",
    "When stateful is the right design",
    "Saying it in an interview",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "Logged in on one server, logged out on the next",
      show: [],
      metrics: {},
      text: [
        `${rpPill("CORE PROBLEM", "warn")} You log into an <b>API (Application Programming Interface)</b> over <b>HTTP (Hypertext Transfer Protocol)</b>, then your very next click hits a second server. Watch how both designs react.`,
        rpFlow("Log in on App 1", "Next request on App 2 → Who are you?", "bad"),
        rpCard(
          "tip",
          "Think of it like…",
          "Walking into a coffee shop where Cashier 1 writes your loyalty stamps inside their own pocket notebook. When you walk up to Cashier 2 for your free coffee, they have no idea who you are.",
        ),
        rpCard(
          "what",
          "Stateful vs Stateless in one line",
          "<b>Stateful</b> servers keep your session inside their own <b>RAM (Random Access Memory)</b>. <b>Stateless</b> servers hold nothing locally and look up your identity in a shared store or a signed token on every request.",
        ),
      ],
      overview: {
        tone: "light",
        title: "Does the server remember you, or does the request carry it?",
        context: "One food app, one user, two App servers. One lane keeps your session in the server. The other keeps nothing.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", scene: statefulCompareScene },
          { name: "Stateful", what: "The server remembers you. Try the other server.", scene: statefulScene },
          { name: "Stateless", what: "Token or shared store. Crash it, add one.", scene: statelessScene },
        ],
      },
      learned: 1,
    },
    {
      short: "Lost login",
      tag: "PROBLEM",
      title: "Logged in, then logged out",
      show: ["users", "lb", "app1", "app2"],
      state: { app1: "ok", app2: "ok" },
      flows: [
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
        { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4, label: "log in" },
      ],
      badges: { app1: { text: "session saved", tone: "good", icon: "key" } },
      focus: [
        {
          id: "login",
          label: "1 · Log in",
          view: {
            state: { app1: "ok", app2: "ok" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
              { from: "lb", to: "app1", kind: "request", count: 2, speed: 0.4, label: "log in" },
            ],
            badges: { app1: { text: "session saved", tone: "good", icon: "key" } },
            metrics: { home: ["App 1 memory", "warn"], crash: ["—"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("STEP 1 · LOG IN", "ok"),
            rpFlow("POST /login → LB (Load Balancer)", "App 1 saves session in RAM", "ok"),
            rpCard(
              "what",
              "What happens",
              "You send your password. The <b>LB (Load Balancer)</b> picks App 1, which checks your credentials and saves your login session inside App 1's own local <b>RAM (Random Access Memory)</b>.",
            ),
            rpCard("why", "The hidden trap", "Only App 1 knows you are signed in. App 2 has zero record of this login."),
          ].join(""),
        },
        {
          id: "next",
          label: "2 · Next request",
          view: {
            state: { app1: "ok", app2: "ok" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 1, speed: 0.4 },
              { from: "lb", to: "app2", kind: "request", count: 2, speed: 0.4, label: "next request" },
            ],
            badges: {
              app1: { text: "has session", tone: "good" },
              app2: { text: "no session", tone: "bad", icon: "warn" },
            },
            metrics: { home: ["App 1 memory", "warn"], crash: ["—"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("STEP 2 · NEXT CLICK", "warn"),
            rpFlow("GET /orders → LB (Load Balancer)", "App 2 checks RAM → empty", "bad"),
            rpCard(
              "what",
              "What happens",
              "Your next <b>API (Application Programming Interface)</b> call arrives. Because <b>HTTP (Hypertext Transfer Protocol)</b> requests are independent, the <b>LB (Load Balancer)</b> is allowed to route it to App 2.",
            ),
            rpCard("bad", "Why it fails", "App 2 searches its own local <b>RAM (Random Access Memory)</b> and has never heard of this user."),
          ].join(""),
        },
        {
          id: "again",
          label: "3 · Log in again",
          view: {
            state: { app1: "ok", app2: "busy" },
            flows: [
              { from: "users", to: "lb", kind: "request", count: 1, speed: 0.4 },
              { from: "lb", to: "app2", kind: "request", count: 1, speed: 0.4 },
              { from: "app2", to: "lb", kind: "fail", count: 2, speed: 0.4, label: "please log in" },
            ],
            badges: {
              app1: { text: "has session", tone: "good" },
              app2: { text: "no session", tone: "bad", icon: "warn" },
            },
            metrics: { home: ["App 1 memory", "bad"], crash: ["—"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("STEP 3 · LOGGED OUT", "bad"),
            rpFlow("App 2 → User", "401 Unauthorized · Please log in", "bad"),
            rpCard(
              "bad",
              "The user is kicked out",
              "App 2 asks you to log in all over again. Your login session was <b>state</b> trapped on one machine that a later request needed.",
            ),
            rpCard(
              "tip",
              "Think of it like…",
              "Showing your movie ticket to Usher 1, then being kicked out by Usher 2 two steps later because Usher 1 never gave you a stub.",
            ),
          ].join(""),
        },
      ],
      metrics: { home: ["App 1 memory", "warn"], crash: ["—"], scale: ["—"] },
      text: [
        `${rpPill("DEFINITION", "info")} <b>State</b> is anything the next request needs that the server remembers from an earlier one. A login session is the classic example.`,
        rpFlow("User → LB (Load Balancer)", "Any server must handle any request", "warn"),
        rpCard(
          "what",
          "Why a stateless tier fixes this",
          "Tap the three moments. Because an <b>LB (Load Balancer)</b> sends each <b>HTTP (Hypertext Transfer Protocol)</b> request to any healthy server, a session trapped in one machine's <b>RAM (Random Access Memory)</b> is invisible on the others. In a <b>stateless</b> service, any server can serve any request.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Leaving your coat-check number inside one clerk's desk drawer. If another clerk greets you when you return, they cannot find your coat.",
        ),
      ],
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "Stateless does not mean zero state anywhere. It means no state that the next request depends on is trapped inside the server that happened to serve the last one.",
      },
      changed: ["Same user, same session, different server: the login is lost"],
      learned: 1,
    },
    {
      short: "Hidden state",
      tag: "TECHNIQUE",
      title: "Where state hides on a server",
      show: [],
      metrics: {},
      text: [
        `${rpPill("SPOT HIDDEN STATE", "info")} Sessions are only the start. Local caches in <b>RAM (Random Access Memory)</b>, files saved to local disk, and open <b>TCP (Transmission Control Protocol)</b> connections all trap state on one machine.`,
        rpFlow("Server crashes or scales in", "Local RAM & disk vanish", "bad"),
        rpCard(
          "tip",
          "Think of it like…",
          "Staying in a hotel where the front desk can move you to a different room at any minute. Anything personal you leave in one room's drawer is gone the moment you switch rooms.",
        ),
        rpCard(
          "what",
          "Sort the 6 items",
          "Tap a card, then tap a column. Ask: if this server vanished right now, would another server miss this data? You will see the reason either way.",
        ),
      ],
      board: {
        mode: "sort",
        prompt: "Tap a card, then say whether it needs a plan.",
        columns: [
          { id: "plan", label: "Needs a plan", help: "Other servers will not have it", tone: "bad" },
          {
            id: "local",
            label: "Safe to keep local",
            help: "Every server has the same copy or it dies with the request",
            tone: "good",
          },
        ],
        cards: [
          {
            id: "session",
            text: "Login session in memory",
            col: "plan",
            why: "The next request may land on a server whose RAM (Random Access Memory) never saw it. Keep sessions in a shared store like Redis.",
          },
          {
            id: "cache",
            text: "Product cache in memory",
            col: "plan",
            why: "Each server has its own RAM (Random Access Memory) copy, so copies drift apart and a new server starts cold. Use a shared cache, or accept stale copies.",
          },
          {
            id: "upload",
            text: "Upload saved to local disk",
            col: "plan",
            why: "Only that server's disk has the file. The next request may hit a server without it. Put uploads in shared object storage.",
          },
          {
            id: "socket",
            text: "Open websocket connection",
            col: "plan",
            why: "The TCP (Transmission Control Protocol) connection lives on one server. If that server stops, the client is cut off, so you need a reconnect and drain plan (step 7).",
          },
          {
            id: "body",
            text: "Parsed request body",
            col: "local",
            why: "It lives only while this single HTTP (Hypertext Transfer Protocol) request runs and is discarded after the response. Nothing later depends on it.",
          },
          {
            id: "config",
            text: "Config read at start",
            col: "local",
            why: "It is read-only and identical on every instance, so any server gives the same answer. Change it by redeploying.",
          },
        ],
      },
      note: {
        type: "insight",
        title: "THE TEST",
        text: "Ask: if this server vanished and a fresh one took the next request, would anything be lost or different? If yes, it needs a plan.",
      },
      learned: 1,
    },
    {
      short: "Move it out",
      tag: "TECHNIQUE",
      title: "Stateless servers over stores built for state",
      show: ["users", "app", "store", "objs", "db"],
      state: { app: "ok" },
      flows: [
        { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
        { from: "app", to: "store", kind: "lookup", count: 1, speed: 0.5, label: "session found" },
        { from: "app", to: "objs", kind: "lookup", count: 1, speed: 0.5 },
        { from: "app", to: "db", kind: "lookup", count: 1, speed: 0.5 },
      ],
      captions: { users: "via load balancer", app: "3 identical servers" },
      badges: { app: { text: "any server", tone: "good" } },
      focus: [
        {
          id: "any",
          label: "1 · Any server",
          view: {
            state: { app: "ok" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "store", kind: "lookup", count: 1, speed: 0.5, label: "session found" },
              { from: "app", to: "objs", kind: "lookup", count: 1, speed: 0.5 },
              { from: "app", to: "db", kind: "lookup", count: 1, speed: 0.5 },
            ],
            captions: { users: "via load balancer", app: "3 identical servers" },
            badges: { app: { text: "any server", tone: "good" } },
            metrics: { home: ["Shared store", "good"], crash: ["—"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("ANY SERVER WORKS", "ok"),
            rpFlow("User → LB (Load Balancer) → Any App", "Reads Redis · Object Storage · DB", "ok"),
            rpCard(
              "what",
              "Externalized state",
              "Three identical <b>API (Application Programming Interface)</b> servers keep nothing in local <b>RAM (Random Access Memory)</b> between requests. Sessions and cache live in Redis (shared store), uploads live in object storage, and durable records live in the <b>DB (Database)</b>.",
            ),
            rpCard("good", "Zero server affinity", "Any server can answer any request with the exact same result."),
          ].join(""),
        },
        {
          id: "crash",
          label: "2 · Crash one",
          view: {
            state: { app: "busy" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "store", kind: "lookup", count: 1, speed: 0.5, label: "no re-login" },
            ],
            captions: { users: "via load balancer", app: "2 of 3 running" },
            badges: {
              app: { text: "1 crashed", tone: "bad", icon: "warn" },
              store: { text: "keep it available", tone: "warn", icon: "warn" },
            },
            metrics: { home: ["Shared store", "good"], crash: ["Yes", "good"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("CRASH RESILIENCE", "ok"),
            rpFlow("App server dies", "Survivor reads Redis → no re-login", "ok"),
            rpCard(
              "good",
              "Crash loses nothing",
              "One app server crashes. The <b>LB (Load Balancer)</b> routes your next request to a healthy server, which finds your session in the shared store — you stay logged in.",
            ),
            rpCard(
              "bad",
              "Protect the shared store",
              "The session store is now a critical dependency: replicate it across nodes so it does not become a <b>SPOF (Single Point of Failure)</b>.",
            ),
          ].join(""),
        },
        {
          id: "add",
          label: "3 · Add one",
          view: {
            state: { app: "ok" },
            flows: [
              { from: "users", to: "app", kind: "request", count: 2, speed: 0.4 },
              { from: "app", to: "store", kind: "lookup", count: 1, speed: 0.5 },
            ],
            captions: { users: "via load balancer", app: "4 servers" },
            badges: { app: { text: "new: nothing to copy", tone: "good", icon: "heart" } },
            metrics: { home: ["Shared store", "good"], crash: ["Yes", "good"], scale: ["Yes", "good"] },
          },
          html: true,
          text: [
            rpPill("HORIZONTAL AUTO-SCALING", "ok"),
            rpFlow("Traffic spikes → +1 App Server", "Joins LB & serves immediately", "ok"),
            rpCard(
              "good",
              "Instant scale-out",
              "Horizontal auto-scaling spins up a 4th server and registers it with the <b>LB (Load Balancer)</b>. It has nothing to copy because all state already lives in the shared stores.",
            ),
            rpCard(
              "tip",
              "Think of it like…",
              "Opening an extra checkout lane during rush hour: the new cashier just signs into the shared company system and starts scanning right away.",
            ),
          ].join(""),
        },
      ],
      metrics: { home: ["Shared store", "good"], crash: ["—"], scale: ["—"] },
      text: [
        `${rpPill("EXTERNALIZE STATE", "ok")} State does not vanish — it <b>moves out</b> of server <b>RAM (Random Access Memory)</b> into stores built to hold it (like Redis, object storage, and your <b>DB (Database)</b>).`,
        rpFlow("Stateless App Tier", "Redis · Object Storage · DB", "ok"),
        rpCard(
          "good",
          "Three wins of a stateless tier",
          "You can <b>add or remove servers freely</b>, <b>a crash loses nothing</b>, and rolling deploys and horizontal <b>auto-scaling are routine</b>. Tap the three moments to see each win.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Moving every cashier's pocket notebook into one shared back-office computer. Now any cashier can help any customer, and adding a new cashier takes seconds.",
        ),
        rpCard(
          "bad",
          "Watch the new dependency",
          "Your shared store (such as Redis) and <b>DB (Database)</b> must be replicated so they never become a <b>SPOF (Single Point of Failure)</b>.",
        ),
      ],
      note: {
        type: "warn",
        title: "THE STATE MOVED",
        text: "You did not delete the session. You moved it to a shared store that survives app server crashes, and that store must be replicated so it is not a SPOF (Single Point of Failure).",
      },
      changed: ["Servers hold nothing between requests", "Sessions, cache, files and data each have a store"],
      learned: 3,
    },
    {
      short: "Session options",
      tag: "TECHNIQUE",
      title: "Sticky, shared store or signed token?",
      show: [],
      metrics: {},
      text: [
        `${rpPill("3 SESSION DESIGNS", "info")} Three ways to keep a user logged in across many servers: <b>sticky sessions</b> on the <b>LB (Load Balancer)</b>, an <b>externalized session store (Redis)</b>, or a stateless <b>JWT (JSON Web Token)</b>.`,
        rpFlow("Sticky (RAM) vs Redis (Shared Store)", "vs JWT (JSON Web Token) on Client", "info"),
        rpCard(
          "tip",
          "Think of it like…",
          "<b>Sticky</b> = only Cashier 1 remembers you. <b>Redis store</b> = you hold a locker key and any cashier checks the shared locker. <b>JWT (JSON Web Token)</b> = you wear a tamper-proof stamped wristband that any cashier can verify on the spot.",
        ),
        rpCard(
          "what",
          "Compare row by row",
          "Press <b>Next</b> to reveal each trade-off: where state lives, crash impact, extra cost per <b>HTTP (Hypertext Transfer Protocol)</b> request, instant logout before <b>TTL (Time To Live)</b> expires, and the main risk.",
        ),
      ],
      board: {
        mode: "columns",
        prompt: "Sticky sessions vs shared store vs signed token (JWT (JSON Web Token))",
        compare: {
          rows: ["State lives", "Server crash", "Cost per request", "Revoking", "Main risk"],
          reveal: true,
          guided: true,
          notes: [
            "Sticky sessions pin a user to one server's RAM (Random Access Memory) via the LB (Load Balancer). A shared store (like Redis) keeps sessions in an external tier with a TTL (Time To Live). A signed JWT (JSON Web Token) keeps user claims with the client, cryptographically signed so nobody can forge them.",
            "With sticky sessions, a server crash logs out every user pinned to that box. Both a shared store and a stateless JWT (JSON Web Token) survive app crashes cleanly, as long as the shared store itself stays up.",
            "Sticky sessions add zero extra hops. A shared store adds one fast network lookup (usually under 1 millisecond in Redis) on every request. A JWT (JSON Web Token) adds extra header bytes to every HTTP (Hypertext Transfer Protocol) request plus signature verification.",
            "With a shared store, deleting the session key logs the user out immediately. A stateless JWT (JSON Web Token) stays valid until its TTL (Time To Live) expires — unless you add a deny list, which brings back the shared lookup.",
            "Sticky sessions cause hot servers and painful deploys. A shared store adds a dependency you must replicate to avoid a SPOF (Single Point of Failure). A JWT (JSON Web Token) risks stale user permissions and no instant revoke.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Sticky sessions</b> on the LB (Load Balancer) are a stopgap: uneven load and lost sessions on a crash or scale-in.",
              "<b>Shared session store (Redis)</b> is the safe default: instant logout and small cookies, at the cost of one extra hop and replicating Redis.",
              "<b>Signed JWT (JSON Web Token)</b> removes the session lookup, but cannot be revoked before its TTL (Time To Live) expires and grows every request header.",
            ],
          },
        },
        columns: [
          { id: "sticky", label: "Sticky sessions" },
          { id: "store", label: "Shared session store" },
          { id: "token", label: "Signed token (JWT)" },
        ],
        cards: [
          { id: "k1", text: "One server's memory", col: "sticky", tone: "bad" },
          { id: "k2", text: "Lost: its users logged out", col: "sticky", tone: "bad" },
          { id: "k3", text: "None", col: "sticky", tone: "good" },
          { id: "k4", text: "Easy, on that one server", col: "sticky", tone: "good" },
          { id: "k5", text: "Hot servers, painful deploys", col: "sticky", tone: "bad" },
          { id: "s1", text: "A separate shared store", col: "store" },
          { id: "s2", text: "Kept, if the store is up", col: "store", tone: "warn" },
          { id: "s3", text: "One extra hop", col: "store", tone: "warn" },
          { id: "s4", text: "Easy: delete the entry", col: "store", tone: "good" },
          { id: "s5", text: "New dependency to keep available", col: "store", tone: "warn" },
          { id: "t1", text: "In the token, with the client", col: "token" },
          { id: "t2", text: "Kept: nothing on servers", col: "token", tone: "good" },
          { id: "t3", text: "Bytes added to every request", col: "token", tone: "warn" },
          { id: "t4", text: "Hard: valid until it expires", col: "token", tone: "bad" },
          { id: "t5", text: "Stale user data in token, no early revoke", col: "token", tone: "bad" },
        ],
      },
      note: {
        type: "tip",
        title: "COOKIES ARE ONLY THE KEY",
        text: "With a shared store like Redis, the browser cookie holds only a random session identifier while the real user data stays safely on the server side.",
      },
      learned: 4,
    },
    {
      short: "Stateful on purpose",
      tag: "TECHNIQUE",
      title: "Some things must be stateful",
      show: ["players", "router", "ownA", "ownB", "ownC"],
      state: { ownA: "ok", ownB: "ok", ownC: "ok" },
      flows: [
        { from: "players", to: "router", kind: "request", count: 2, speed: 0.4, label: "room 7" },
        { from: "router", to: "ownA", kind: "request", count: 2, speed: 0.4 },
      ],
      badges: { ownA: { text: "owns room 7", tone: "good", icon: "key" } },
      captions: { router: "room 7 → Node A" },
      focus: [
        {
          id: "owner",
          label: "1 · One owner",
          view: {
            state: { ownA: "ok", ownB: "ok", ownC: "ok" },
            flows: [
              { from: "players", to: "router", kind: "request", count: 2, speed: 0.4, label: "room 7" },
              { from: "router", to: "ownA", kind: "request", count: 2, speed: 0.4 },
            ],
            badges: { ownA: { text: "owns room 7", tone: "good", icon: "key" } },
            captions: { router: "room 7 → Node A" },
            metrics: { home: ["Owner node", "warn"], crash: ["—"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("SINGLE OWNER", "ok"),
            rpFlow("Room 7 traffic → Router", "Always pinned to Node A", "ok"),
            rpCard(
              "what",
              "In-memory speed",
              "A multiplayer game or live chat server keeps Room 7's active state right inside local <b>RAM (Random Access Memory)</b> for instant updates. The router sends every Room 7 message straight to its owner, Node A.",
            ),
            rpCard("why", "Why not use a DB (Database)?", "Writing every player movement to a remote <b>DB (Database)</b> 60 times a second would be far too slow."),
          ].join(""),
        },
        {
          id: "replica",
          label: "2 · A replica",
          view: {
            state: { ownA: "ok", ownB: "ok", ownC: "ok" },
            flows: [
              { from: "players", to: "router", kind: "request", count: 1, speed: 0.4 },
              { from: "router", to: "ownA", kind: "request", count: 1, speed: 0.4 },
              { from: "ownA", to: "ownB", kind: "lookup", count: 2, speed: 0.5, label: "copy of room 7" },
            ],
            badges: {
              ownA: { text: "owns room 7", tone: "good", icon: "key" },
              ownB: { text: "replica", tone: "warn", icon: "layers" },
            },
            captions: { router: "room 7 → Node A" },
            metrics: { home: ["Owner node", "warn"], crash: ["With a replica", "good"], scale: ["—"] },
          },
          html: true,
          text: [
            rpPill("FAILOVER REPLICA", "warn"),
            rpFlow("Node A (owner) → Node B (replica)", "Room 7 survives a crash", "ok"),
            rpCard(
              "good",
              "No SPOF (Single Point of Failure)",
              "Node A copies Room 7's state to Node B in real time. If Node A crashes, Node B takes over ownership and players reconnect without losing the match.",
            ),
            rpCard("bad", "The cost", "Keeping a live replica adds extra network traffic and careful failover coordination."),
          ].join(""),
        },
        {
          id: "split",
          label: "3 · Split by key",
          view: {
            state: { ownA: "ok", ownB: "ok", ownC: "ok" },
            flows: [
              { from: "players", to: "router", kind: "request", count: 2, speed: 0.4 },
              { from: "router", to: "ownA", kind: "request", count: 1, speed: 0.4 },
              { from: "router", to: "ownB", kind: "request", count: 1, speed: 0.4 },
              { from: "router", to: "ownC", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { ownB: { text: "replica", tone: "warn", icon: "layers" } },
            captions: { router: "partitioned by key", ownA: "rooms 1, 4, 7", ownB: "rooms 2, 5, 8", ownC: "rooms 3, 6, 9" },
            metrics: { home: ["Owner node", "warn"], crash: ["With a replica", "good"], scale: ["Move keys", "warn"] },
          },
          html: true,
          text: [
            rpPill("PARTITIONED BY KEY", "info"),
            rpFlow("Room key → Consistent Hashing", "Rooms split across A, B, C", "info"),
            rpCard(
              "what",
              "Scaling a stateful tier",
              "Three owners divide rooms by key (here room number mod 3, illustrative). To add capacity, you add new owners and move only a small slice of keys — which <b>consistent hashing</b> makes cheap.",
            ),
            rpCard("why", "Why scaling is slower than stateless", "A new stateful node cannot just start taking random traffic; it must take ownership of specific keys first."),
          ].join(""),
        },
      ],
      metrics: { home: ["Owner node", "warn"], crash: ["—"], scale: ["—"] },
      text: [
        `${rpPill("STATEFUL ON PURPOSE", "warn")} Not every tier should be stateless. <b>DB (Database)</b> engines, WebSocket gateways holding long-lived <b>TCP (Transmission Control Protocol)</b> connections, multiplayer game servers, and stream processors keep state in <b>RAM (Random Access Memory)</b> on purpose.`,
        rpFlow("Partition by Key → One Owner", "Replicate + Drain before Deploy", "warn"),
        rpCard(
          "tip",
          "Think of it like…",
          "An air-traffic controller tracking planes in Sector 7. You cannot hand a live plane to a random controller on every radio call — one controller owns Sector 7, a backup shadows them, and shift handoffs happen cleanly.",
        ),
        rpCard(
          "what",
          "How to manage stateful tiers",
          "Give each key <b>one owner</b> (partition by key), <b>replicate</b> it to a backup node, and <b>drain</b> connections before removing a server (next step). Tap the three moments.",
        ),
      ],
      note: {
        type: "insight",
        title: "STATEFUL IS NOT BAD",
        text: "The skill is deciding which tiers must hold state, and giving each one an owner, a replica, and a safe way to drain.",
      },
      changed: ["Each key has one owner", "A replica sits on another node"],
      learned: 5,
    },
    {
      short: "Drain",
      tag: "TECHNIQUE",
      title: "Drain before you remove a stateful node",
      show: [],
      metrics: {},
      text: [
        `${rpPill("GRACEFUL DRAIN", "warn")} You cannot just pull the plug on a stateful server during a deploy — every open <b>TCP (Transmission Control Protocol)</b> or WebSocket connection on it would snap at once. A rolling deploy upgrades one node at a time and <b>drains</b> it first.`,
        rpFlow("Stop new traffic → Move existing", "Count hits 0 → Safe to stop", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Closing a grocery checkout lane at the end of a shift. You switch off the lane light so no new shoppers join, finish ringing up everyone already in line, and only leave once the lane is empty.",
        ),
        rpCard(
          "what",
          "Step through the drain",
          "Press <b>Next</b> to watch Node A drain 1,000 connections safely onto Node B before stopping. All numbers are illustrative.",
        ),
      ],
      scene: {
        kind: "drain",
        moments: [
          rpMoment(
            "Both nodes serve",
            [
              rpPill("STEADY STATE", "info"),
              rpFlow("Node A: 1,000 · Node B: 1,000", "2,000 live WebSockets", "info"),
              rpCard(
                "what",
                "Before the deploy",
                "Two WebSocket nodes share <b>2,000</b> long-lived <b>TCP (Transmission Control Protocol)</b> connections. Node A must be upgraded to a new version, and every connection holds live state on A.",
              ),
            ].join(""),
          ),
          rpMoment(
            "Stop new connections",
            [
              rpPill("STEP 1 · DRAINING", "warn"),
              rpFlow("LB (Load Balancer) → Node A", "No new connections allowed", "warn"),
              rpCard(
                "what",
                "Turn off the lane light",
                "<b>Step 1:</b> the <b>LB (Load Balancer)</b> marks Node A as <b>draining</b> and stops sending new connections there. Existing users on A keep working normally.",
              ),
            ].join(""),
          ),
          rpMoment(
            "Move them over",
            [
              rpPill("STEP 2 · JITTERED RECONNECT", "warn"),
              rpFlow("Node A: 700 · Node B: 1,300", "Clients reconnect with random delay", "warn"),
              rpCard(
                "what",
                "Polite handoff",
                "<b>Step 2:</b> Node A tells clients to reconnect. Each client waits a short random delay (jitter) so Node B is not hit by all 1,000 users at the exact same millisecond.",
              ),
            ].join(""),
          ),
          rpMoment(
            "Almost empty",
            [
              rpPill("RESUMING CLEANLY", "warn"),
              rpFlow("Node A: 200 · Node B: 1,800", "Wait until 0 before stopping", "warn"),
              rpCard(
                "good",
                "Zero lost messages",
                "Most clients have moved. With a short message history buffer, each client resumes from its last seen message identifier so nothing is lost. Node A still holds <b>200</b> connections, so it is not safe to stop yet.",
              ),
            ].join(""),
          ),
          rpMoment(
            "A is empty",
            [
              rpPill("DRAIN COMPLETE", "ok"),
              rpFlow("Node A: 0 · Node B: 2,000", "Node B carries full load", "ok"),
              rpCard(
                "why",
                "Keep spare headroom",
                "Node A finally reaches <b>0</b> connections. Node B now carries all 2,000 users — which is why stateful clusters must always keep spare capacity for rolling deploys.",
              ),
            ].join(""),
          ),
          rpMoment(
            "Stop A",
            [
              rpPill("STEP 3 · SAFE SHUTDOWN", "ok"),
              rpFlow("Node A stopped (0 users)", "Deploy new code safely", "ok"),
              rpCard(
                "good",
                "Zero dropped users",
                "<b>Step 3:</b> only now is Node A <b>stopped</b>. No client was cut off abruptly. Deploy the new version to A, then repeat the exact same drain for Node B.",
              ),
            ].join(""),
          ),
          rpMoment(
            "New A joins",
            [
              rpPill("BACK ONLINE", "ok"),
              rpFlow("Node A: 600 · Node B: 1,400", "Traffic evens out again", "ok"),
              rpCard(
                "what",
                "Rolling deploy finished",
                "The upgraded Node A starts accepting connections from the <b>LB (Load Balancer)</b> again, and load rebalances over time while the service stayed 100% online.",
              ),
            ].join(""),
          ),
        ],
      },
      note: {
        type: "tip",
        title: "RECONNECT POLITELY",
        text: "Clients should reconnect with a random delay (jitter) and resume from their last seen message identifier. Otherwise all 1,000 clients stampede the next node at once.",
      },
      learned: 5,
    },
    {
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      show: [],
      metrics: {},
      text: [
        `${rpPill("INTERVIEW SCRIPT", "ok")} Four crisp sentences cover the whole topic — and always name the trade-off of each choice.`,
        rpCard(
          "what",
          "Say it: 4-sentence answer",
          "State is anything the next request needs that a server remembers. I keep the <b>API (Application Programming Interface)</b> request tier stateless, moving sessions to an externalized shared store like Redis, uploads to object storage, and durable records to the <b>DB (Database)</b>. A shared store gives instant logout at the cost of one network hop, a signed <b>JWT (JSON Web Token)</b> avoids the lookup but cannot be revoked before its <b>TTL (Time To Live)</b> expires, and sticky sessions on the <b>LB (Load Balancer)</b> skew load and lose sessions on a crash. Databases, WebSocket gateways, and game servers stay stateful on purpose: I partition by key, replicate to avoid a <b>SPOF (Single Point of Failure)</b>, and drain before removing a node.",
        ),
        rpFlow("State your choice", "Name its cost & failure mode", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "A pilot's pre-flight checklist: tap each card to test yourself, then flip the follow-up cards to see which topic to bring up next.",
        ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. What is state",
            sub: "define it",
            back: "State is anything the next request needs that a server remembers from an earlier one: login sessions, in-memory caches in RAM (Random Access Memory), files on local disk, and open TCP (Transmission Control Protocol) connections.",
          },
          {
            id: "a2",
            text: "2. Where it goes",
            sub: "keep the tier stateless",
            back: "I keep the API (Application Programming Interface) request tier stateless: sessions in a shared store (Redis), files in object storage, durable data in the DB (Database), and cache in a shared cache. Any server serves any request, horizontal auto-scaling is instant, and a crash loses nothing.",
          },
          {
            id: "a3",
            text: "3. Sessions",
            sub: "the trade-off",
            back: "A shared store (Redis) is easy to revoke but adds a hop and a dependency to replicate against a SPOF (Single Point of Failure). A signed token — JWT (JSON Web Token) — needs no lookup but is hard to revoke before its TTL (Time To Live) expires and grows every request. Sticky sessions on the LB (Load Balancer) skew load and lose sessions on a crash.",
          },
          {
            id: "a4",
            text: "4. Stateful on purpose",
            sub: "where it stays",
            back: "Databases, WebSocket gateways, game servers, and stream processors stay stateful: I partition by key, replicate to another node, and drain connections before removing a node during deploys.",
          },
          {
            id: "n1",
            text: "Mention next: load balancing",
            sub: "affinity and health",
            back: "How the LB (Load Balancer) picks a server, runs health checks, and what sticky routing does to uneven load. See the load balancers lesson.",
          },
          {
            id: "n2",
            text: "Mention next: caching",
            sub: "a shared cache is state",
            back: "A shared cache like Redis is externalized state too: how it fills, expires via TTL (Time To Live), and stays fresh. See the caching fundamentals lesson.",
          },
          {
            id: "n3",
            text: "Mention next: authentication",
            sub: "tokens in depth",
            back: "Short-lived JWT (JSON Web Token) access tokens, refresh token rotation, and revocation lists belong to the authentication topic.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "State kinds · move it to stores · sticky vs shared store (Redis) vs JWT (JSON Web Token) · stateful on purpose · partition, replicate, drain.",
      },
      learned: 6,
    },
  ],
};
