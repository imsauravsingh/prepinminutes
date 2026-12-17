import type { Lesson } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { statefulCompareScene, statefulScene, statelessScene } from "./workflows/stateful";

/*
 * Stateful vs Stateless Architecture (FND012).
 * Engines per step: 1 diagram (focus: 3 moments) · 2 sort · 3 diagram (focus: any server, crash, add) · 4 columns ·
 * 5 PrepSim live · 6 diagram (focus: owner, replica, partitioned) · 7 PrepSim trace · 8 flip. No rules module.
 * All sim numbers are illustrative (see stateful-vs-stateless.check.mjs).
 */

/**
 * Step 5: three app servers, 100 requests after login. Switches are exclusive, so crash cases are their own switches.
 * Round robin + memory sessions (nothing on): each request lands on a server at random-ish, so only 1 in 3 finds its session.
 * Sticky: App 1 holds 50% of users, App 2 and 3 hold 25% each. Shared store: even 33%, one extra hop (+2 ms).
 */
export const SESSION_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Three app servers, logged-in users (illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 1,000 requests",
  nodes: [
    { id: "user", label: "Users", color: "client" },
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "a1", label: "App 1", color: "server" },
    { id: "a2", label: "App 2", color: "server" },
    { id: "a3", label: "App 3", color: "server" },
    { id: "store", label: "Session store", color: "cache" },
  ],
  paths: [
    { id: "ok1", label: "App 1: session found", weight: 1, hops: ["user", "lb", "a1"], ms: 40, tone: "good" },
    { id: "ok2", label: "App 2: session found", weight: 1, hops: ["user", "lb", "a2"], ms: 40, tone: "good" },
    { id: "ok3", label: "App 3: session found", weight: 1, hops: ["user", "lb", "a3"], ms: 40, tone: "good" },
    { id: "rl1", label: "App 1: forced re-login", weight: 2, hops: ["user", "lb", "a1"], ms: 130, tone: "bad" },
    { id: "rl2", label: "App 2: forced re-login", weight: 2, hops: ["user", "lb", "a2"], ms: 130, tone: "bad" },
    { id: "rl3", label: "App 3: forced re-login", weight: 2, hops: ["user", "lb", "a3"], ms: 130, tone: "bad" },
    { id: "st1", label: "App 1: session from store", weight: 0, hops: ["user", "lb", "a1", "store"], ms: 42, tone: "good" },
    { id: "st2", label: "App 2: session from store", weight: 0, hops: ["user", "lb", "a2", "store"], ms: 42, tone: "good" },
    { id: "st3", label: "App 3: session from store", weight: 0, hops: ["user", "lb", "a3", "store"], ms: 42, tone: "good" },
  ],
  counters: [
    { label: "Requests", value: "total" },
    { label: "Forced re-logins", value: { path: ["rl1", "rl2", "rl3"], as: "pct" }, warnAbove: 5 },
    { label: "Busiest server share", value: { path: ["ok1", "rl1", "st1"], as: "pct" } },
    { label: "Avg latency", value: "avg", warnAbove: 80 },
  ],
  switches: [
    {
      id: "sticky",
      label: "Sticky sessions",
      help: "Everything off: round robin, sessions in each server's memory. This is the worst case, requests right after login, before the user has a session on every server: a request finds its session only if it lands on the server that holds it, about 1 in 3, so about 2 in 3 force a re-login. Press play or a switch to fill the counters, then compare.",
      weights: { ok1: 50, ok2: 25, ok3: 25, rl1: 0, rl2: 0, rl3: 0 },
      note: "Each user is pinned to one server, so re-logins fall to about <b>0%</b>. But pinning is uneven: here App 1 holds 50% of users and the others 25% each, so the busiest server carries <b>50%</b> against an even 33%. That happens because some users are far heavier than others. Removing a server in scale-in or a deploy also logs out its pinned users, and moving users to rebalance load drops their sessions.",
    },
    {
      id: "stickycrash",
      label: "Sticky + crash App 3",
      weights: { ok1: 50, ok2: 25, ok3: 0, rl1: 13, rl2: 12, rl3: 0 },
      down: ["a3"],
      note: "App 3 crashes and takes its sessions with it. Its <b>25%</b> of users are forced to log in again on App 1 and App 2, and those two are now busier (App 1 about 63%). Sticky does not survive losing the server.",
    },
    {
      id: "store",
      label: "Shared session store",
      weights: { ok1: 0, ok2: 0, ok3: 0, rl1: 0, rl2: 0, rl3: 0, st1: 1, st2: 1, st3: 1 },
      note: "Any server finds the session in the store: re-logins about <b>0%</b> and an even split, 33% each. The price is one extra hop, <b>+2 ms</b> a request (42 ms against 40 ms).",
    },
    {
      id: "storecrash",
      label: "Store + crash App 3",
      weights: { ok1: 0, ok2: 0, ok3: 0, rl1: 0, rl2: 0, rl3: 0, st1: 1, st2: 1, st3: 0 },
      down: ["a3"],
      note: "App 3 crashes and re-logins stay about <b>0%</b>: the sessions were never on it. The two survivors split the load 50/50. Notice the new weak spot: the <b>store</b> is now the dependency, so it must be replicated too.",
    },
  ],
};

/** Step 7: draining a websocket node before a rolling deploy. Two nodes, 2,000 connections in all, always. */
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
      note: "Two websocket nodes share <b>2,000</b> long-lived connections. Node A must be replaced by a new version, and each connection holds state on A.",
    },
    {
      vars: { a: "1,000", b: "1,000", state: "draining" },
      hot: "state",
      tone: "warn",
      note: "<b>Step 1:</b> the router stops sending new connections to A. Existing ones keep working. A is now <b>draining</b>.",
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
      note: "Most clients have moved. If the server keeps a short message history, each client resumes from its last seen id, so nothing is lost. A still has <b>200</b> connections, so it is not safe to stop.",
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
      text: ["A user logs in, then the next request lands on another server. Watch what each design does."],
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
          text: "The user logs in. The balancer picks App 1, which checks the password and keeps the session in its own memory.",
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
          text: "The next request goes to App 2. The balancer is allowed to pick any server. App 2 has never heard of this user.",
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
          text: "The user is asked to log in again. The session was state: something one server remembered that a later request needed.",
        },
      ],
      metrics: { home: ["App 1 memory", "warn"], crash: ["—"], scale: ["—"] },
      text: [
        "<b class='k'>State</b> is anything the next request needs that the server remembers from an earlier one. A login session is the classic case.",
        "Tap the three moments. The balancer sends each request to any server, so a session kept in one server's memory is simply missing on the others. A <b class='k'>stateless</b> service is one where any instance can serve any request.",
      ],
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "Stateless does not mean no state. It means no state that the next request depends on is kept on the server that happened to serve the last one.",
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
        "State hides in more places than sessions. Six things an app server often holds: put each one in a column.",
        "Tap a card, then a column. You will see the reason either way.",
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
            why: "The next request may land on a server that never saw it. Keep sessions in a shared store.",
          },
          {
            id: "cache",
            text: "Product cache in memory",
            col: "plan",
            why: "Each server has its own copy, so copies drift apart and a new server starts empty. Use a shared cache, or accept stale and cold copies.",
          },
          {
            id: "upload",
            text: "Upload saved to local disk",
            col: "plan",
            why: "Only that server has the file. The next request may hit a server without it. Put files in object storage.",
          },
          {
            id: "socket",
            text: "Open websocket connection",
            col: "plan",
            why: "The connection lives on one server. If that server stops, the client is cut off, so you need a reconnect and drain plan (step 7).",
          },
          {
            id: "body",
            text: "Parsed request body",
            col: "local",
            why: "It lives only while this one request runs and is gone after the response. Nothing later depends on it.",
          },
          {
            id: "config",
            text: "Config read at start",
            col: "local",
            why: "It is read-only and the same on every instance, so any server gives the same answer. Change it by redeploying.",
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
          text: "Three identical servers keep nothing between requests. Sessions and cache go to a shared store, uploads to object storage, durable data to the database.",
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
          text: "One server dies. The user's next request goes to another one, which finds the session in the store, so there is no new login. The store is now a dependency: it must stay up.",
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
          text: "A new server joins and takes traffic at once. It has nothing to copy: everything it needs is already in the stores.",
        },
      ],
      metrics: { home: ["Shared store", "good"], crash: ["—"], scale: ["—"] },
      text: [
        "State does not vanish. It <b class='k'>moves out</b> to stores designed to hold it. A stateless app tier then gives three wins: <b class='k'>add or remove servers freely</b>, <b class='k'>a crash loses nothing</b>, and <b class='k'>deploys and auto-scaling are routine</b>.",
        "Tap the three moments. A shared cache (Redis is one example) is state in a store too. The stores need their own redundancy, covered in the single point of failure lesson.",
      ],
      note: {
        type: "warn",
        title: "THE STATE MOVED",
        text: "You did not remove the session. You gave it a home that survives the app server, and a new dependency to keep highly available.",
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
        "Three ways to keep a user logged in across many servers. Compare them one row at a time.",
        "Press <b>Next</b> to go row by row.",
      ],
      board: {
        mode: "columns",
        prompt: "Sticky sessions vs shared store vs signed token (JWT)",
        compare: {
          rows: ["State lives", "Server crash", "Cost per request", "Revoking", "Main risk"],
          reveal: true,
          guided: true,
          notes: [
            "Sticky keeps the session in one server's memory. A shared store keeps it in its own tier. A signed token keeps it with the client, signed so it cannot be forged. Its claims are the user data inside the token.",
            "Sticky loses every session on that server. The store and the token both carry on, as long as the store itself is up.",
            "Sticky costs nothing extra. The store adds one network hop to look up the session. A token adds its size to every request, plus a signature check.",
            "With a store you delete the entry and the user is out at once. A token stays valid until it expires, unless you add a deny list, which brings the lookup back.",
            "Sticky: hot servers and painful deploys. Store: a new dependency with its own redundancy. Token: stale user data in it and no early revoke. A stolen session id also works until it is deleted.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Sticky</b> is a stopgap: uneven load and lost sessions on a crash or scale-in.",
              "<b>Shared store</b> is the safe default: easy to revoke, but one more hop and a dependency to replicate.",
              "<b>Signed token</b> removes the lookup, but is hard to revoke and grows every request.",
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
        text: "With a store, the cookie holds just a session id and the data stays on the server side. Token details (refresh, rotation) belong to the authentication topic.",
      },
      learned: 4,
    },
    {
      short: "Sticky cost",
      tag: "PROBLEM",
      title: "What sticky sessions cost",
      show: [],
      metrics: {},
      text: [
        "Three app servers, logged-in users. With everything off, requests are spread evenly but each session sits in one server's memory: about 2 in 3 requests force a login. All numbers are illustrative.",
        "Turn on <b>Sticky sessions</b> and then <b>Sticky + crash App 3</b>. Then try the <b>Shared session store</b>, with and without the crash. Watch re-logins, the busiest server and latency.",
      ],
      sim: SESSION_SIM,
      note: {
        type: "insight",
        title: "THE TRADE",
        text: "Sticky fixes re-logins but gives up even load and survival of a crash. The store keeps both, for one extra hop and a dependency.",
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
          text: "A game or chat server keeps each room's live state in memory for speed. The router always sends room 7 to its owner, Node A.",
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
          text: "Node A copies room 7 to Node B. If A dies, B takes over the room and its players reconnect to it.",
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
          text: "Three owners share the rooms by key (here room number mod 3, illustrative). To add capacity you add owners and move some keys, which is what consistent hashing makes cheap.",
        },
      ],
      metrics: { home: ["Owner node", "warn"], crash: ["—"], scale: ["—"] },
      text: [
        "Not everything can be stateless. <b class='k'>Databases, websocket and game servers, and stream processors</b> keep state on purpose: it is their job, and it is faster in memory.",
        "They are managed, not avoided: <b class='k'>partition by key</b> so each key has one owner, <b class='k'>replicate</b> it, and drain before removal (next step). Tap the three moments.",
      ],
      note: {
        type: "insight",
        title: "STATEFUL IS NOT BAD",
        text: "The skill is deciding which parts must hold state, and giving each one an owner, a replica and a safe way to leave.",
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
        "A stateful node cannot just be switched off: every connection on it would drop. A rolling deploy removes one node at a time, and <b class='k'>drains</b> it first.",
        "The trace has 7 frames: press the arrow to step through it. Stop new connections, move the existing ones, and stop the node only when its count is 0. Numbers are illustrative.",
      ],
      sim: DRAIN_SIM,
      note: {
        type: "tip",
        title: "RECONNECT POLITELY",
        text: "Clients should reconnect with a random delay and, if the server keeps a short history, resume from their last seen id. Otherwise they all hit the next node at once.",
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
        "Four sentences cover the answer. Say it: State is anything the next request needs that a server remembers. I keep the request tier stateless, with sessions in a shared store, files in object storage and data in the database. A shared store is easy to revoke but adds a hop, a signed token needs no lookup but is hard to revoke, and sticky sessions skew load and lose sessions on a crash. Databases, websocket and game servers stay stateful: I partition by key, replicate, and drain before removing a node.",
        "Tap each card to check yourself, then the cards for what to mention next.",
        "Name the cost of each choice. That is what the interviewer listens for.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. What is state",
            sub: "define it",
            back: "State is anything the next request needs that a server remembers from an earlier one: sessions, in-memory caches, files on local disk and open connections.",
          },
          {
            id: "a2",
            text: "2. Where it goes",
            sub: "keep the tier stateless",
            back: "I keep the request tier stateless: sessions in a shared store, files in object storage, data in the database, cache in a shared cache. Any server serves any request and a crash loses nothing.",
          },
          {
            id: "a3",
            text: "3. Sessions",
            sub: "the trade-off",
            back: "A shared store is easy to revoke but adds a hop and a dependency. A signed token needs no lookup but is hard to revoke and grows every request. Sticky sessions skew load and lose sessions on a crash.",
          },
          {
            id: "a4",
            text: "4. Stateful on purpose",
            sub: "where it stays",
            back: "Databases, websocket and game servers and stream processors stay stateful: I partition by key, replicate, and drain before removing a node.",
          },
          {
            id: "n1",
            text: "Mention next: load balancing",
            sub: "affinity and health",
            back: "How the balancer picks a server, and what sticky routing does to it. See the load balancers lesson.",
          },
          {
            id: "n2",
            text: "Mention next: caching",
            sub: "a shared cache is state",
            back: "A shared cache is state in a store: how it fills, expires and stays correct. See the caching fundamentals lesson.",
          },
          {
            id: "n3",
            text: "Mention next: authentication",
            sub: "tokens in depth",
            back: "Refresh tokens, rotation and revocation lists belong to the authentication topic.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "State kinds · move it to stores · sticky vs store vs token · stateful on purpose · partition, replicate, drain.",
      },
      learned: 6,
    },
  ],
};
