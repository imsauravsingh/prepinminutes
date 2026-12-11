import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Event-Driven Architecture & Pub/Sub Brokers (CMP010). The candidate leaves able to say why a producer announces facts and does not know
 * its consumers, tell command, event and query apart, follow an event to independent subscriptions (one down), state the trade
 * (flat producer latency, lag, eventual consistency), name the delivery risks and fixes, and decide when events fit.
 * Engines per step: 1 diagram + focus · 2 Board columns · 3 Board sort · 4 PrepSim trace · 5 PrepSim live · 6 PrepSim trace · 7 Board pick · 8 Board flip.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 4: one event, three subscriptions, B down then catching up. The check asserts stages, statuses and isolation. */
export const FANOUT_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One OrderPlaced event, three subscriptions (illustrative)",
  pace: 2.6,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "a", label: "A: Email", text: true },
    { id: "b", label: "B: Inventory", text: true },
    { id: "c", label: "C: Analytics", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Publish", a: "—", b: "—", c: "—" },
      hot: "stage",
      note: "<b>Publish</b>: the order service sends <code>OrderPlaced</code> to the broker and gets an ok. It does not know who listens.",
    },
    {
      vars: { stage: "2 Broker stores", a: "waiting", b: "waiting", c: "waiting" },
      hot: "stage",
      note: "<b>Broker stores</b> the event, then gives each subscription its own copy. A, B and C progress independently.",
    },
    {
      vars: { stage: "3 Deliver to A", a: "acked", b: "waiting", c: "waiting" },
      hot: "a",
      note: "<b>Deliver to A</b>: Email gets the event, sends the mail and acks. The ack is per subscriber.",
      tone: "good",
    },
    {
      vars: { stage: "4 Deliver to B", a: "acked", b: "down, no ack", c: "waiting" },
      hot: "b",
      note: "<b>Deliver to B</b>: Inventory is down. No ack, so the broker keeps B's copy. Retries and the dead-letter queue are named stages here, covered in message-queues-async-processing.",
      tone: "bad",
    },
    {
      vars: { stage: "5 Deliver to C", a: "acked", b: "down, held", c: "acked" },
      hot: "c",
      note: "<b>Deliver to C</b>: Analytics acks. A and C are finished while B is still down. <b>One down subscriber blocks nobody else.</b>",
      tone: "good",
    },
    {
      vars: { stage: "6 B is down", a: "acked", b: "down, held", c: "acked" },
      hot: "b",
      note: "<b>Subscriber down</b>: the event stays stored for B only. The order service never noticed, and nobody was told to wait.",
      tone: "warn",
    },
    {
      vars: { stage: "7 Catch-up", a: "acked", b: "receiving", c: "acked" },
      hot: "b",
      note: "<b>Catch-up</b>: Inventory restarts and the broker hands it the stored event. This is why a broker stores events, not just forwards them.",
    },
    {
      vars: { stage: "8 All done", a: "acked", b: "acked", c: "acked" },
      hot: "stage",
      note: "<b>All three acked.</b> Inventory is late, so the system was briefly inconsistent: <b>eventual consistency</b>. A brand-new subscriber can also replay stored events if retention allows.",
      tone: "good",
    },
  ],
};

/** Step 5: the trade. Producer-visible latency in ms, illustrative. The check recomputes every counter. */
export const EVENT_MODEL = { publishMs: 5, callMs: 15, syncSlowMs: 150, timeoutMs: 3000, lagPct: 33 } as const;

export const EVENT_TRADE_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "What events gain and cost (all numbers illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 events",
  nodes: [
    { id: "orders", label: "Order service", color: "server" },
    { id: "broker", label: "Broker", color: "lb" },
    { id: "fast", label: "Subscribers A, C", color: "server" },
    { id: "slow", label: "Subscriber B", color: "server" },
  ],
  paths: [
    {
      id: "evOk",
      label: "Event published, copy delivered",
      weight: 100,
      hops: ["orders", "broker", "fast"],
      ms: EVENT_MODEL.publishMs,
      tone: "good",
    },
    {
      id: "evLag",
      label: "Event published, B's copy queued (lag)",
      weight: 0,
      hops: ["orders", "broker", "slow"],
      ms: EVENT_MODEL.publishMs,
      tone: "warn",
    },
    {
      id: "evHeld",
      label: "Event published, B's copy kept (B down)",
      weight: 0,
      hops: ["orders", "broker", "slow"],
      ms: EVENT_MODEL.publishMs,
      tone: "warn",
    },
    { id: "syncOne", label: "Sync: 1 call", weight: 0, hops: ["orders", "fast"], ms: EVENT_MODEL.callMs, tone: "good" },
    {
      id: "syncOk",
      label: "Sync: 3 calls in a row",
      weight: 0,
      hops: ["orders", "fast", "slow"],
      ms: EVENT_MODEL.callMs * 3,
      tone: "good",
    },
    {
      id: "syncSlow",
      label: "Sync: B is slow, caller waits",
      weight: 0,
      hops: ["orders", "fast", "slow"],
      ms: EVENT_MODEL.syncSlowMs,
      tone: "warn",
    },
    {
      id: "syncFail",
      label: "Sync: B is down, request fails",
      weight: 0,
      hops: ["orders", "slow"],
      ms: EVENT_MODEL.timeoutMs,
      tone: "bad",
    },
  ],
  counters: [
    { label: "Producer latency (avg ms)", value: "avg", warnAbove: 100 },
    { label: "B's backlog (% of B's copies)", value: { path: ["evLag", "evHeld"], as: "pct" }, warnAbove: 20 },
    { label: "Copies delivered on time (%)", value: { path: ["evOk", "syncOne", "syncOk", "syncSlow"], as: "pct" } },
  ],
  switches: [
    {
      id: "ev1",
      label: "Events, 1 subscriber",
      weights: { evOk: 100, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 0 },
      note: "The producer publishes and returns: about <b>5 ms</b>. Delivered <b>100%</b>.",
    },
    {
      id: "ev3",
      label: "Events, 3 subscribers",
      weights: { evOk: 100, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 0 },
      note: "Three subscribers, same <b>5 ms</b> for the producer. The producer's cost does not grow with subscribers.",
    },
    {
      id: "ev3slow",
      label: "Events, 3 subs, B slow",
      weights: { evOk: 67, evLag: 33, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 0 },
      note: "B falls behind. Producer still <b>5 ms</b>, but about <b>33%</b> of events sit in B's backlog. B is behind: eventual consistency.",
    },
    {
      id: "ev3down",
      label: "Events, 3 subs, B down",
      weights: { evOk: 67, evLag: 0, evHeld: 33, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 0 },
      down: ["slow"],
      note: "B is down. Producer still <b>5 ms</b> and A and C are unaffected. B's copies are kept (<b>33%</b>) until it returns.",
    },
    {
      id: "ev3back",
      label: "Events, 3 subs, B recovered",
      weights: { evOk: 100, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 0 },
      note: "B is back and drains its backlog to <b>0%</b>. Nothing was lost. Everything is consistent again.",
    },
    {
      id: "sync1",
      label: "Sync calls, 1 subscriber",
      weights: { evOk: 0, evLag: 0, evHeld: 0, syncOne: 100, syncOk: 0, syncSlow: 0, syncFail: 0 },
      note: "The producer makes one call and waits: about <b>15 ms</b>. Fine for one consumer.",
    },
    {
      id: "sync3",
      label: "Sync calls, 3 subscribers",
      weights: { evOk: 0, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 100, syncSlow: 0, syncFail: 0 },
      note: "Three calls in a row: about <b>45 ms</b>. Latency grows with every consumer added.",
    },
    {
      id: "sync3slow",
      label: "Sync calls, 3 subs, B slow",
      weights: { evOk: 0, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 100, syncFail: 0 },
      note: "The caller waits on slow B: about <b>150 ms</b> for every request. The slow consumer slows the producer.",
    },
    {
      id: "sync3down",
      label: "Sync calls, 3 subs, B down",
      weights: { evOk: 0, evLag: 0, evHeld: 0, syncOne: 0, syncOk: 0, syncSlow: 0, syncFail: 100 },
      down: ["slow"],
      note: "B is down. Requests wait the <b>3,000 ms</b> timeout and fail. Delivered <b>0%</b>: one dead consumer breaks the producer.",
    },
  ],
};

/** Step 6: three delivery risks, each with its fix. The check asserts the dedupe, the key ordering and the schema verdicts. */
export const RISK_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Delivery risks and fixes (illustrative)",
  pace: 2.8,
  vars: [
    { id: "risk", label: "Risk", text: true },
    { id: "seen", label: "Consumer sees", text: true },
    { id: "result", label: "Result", text: true },
  ],
  frames: [
    {
      vars: { risk: "1 Duplicate", seen: "evt-7 OrderPlaced", result: "Processed, ack lost" },
      hot: "seen",
      note: "<b>Duplicate, setup</b>: the consumer handles <code>evt-7</code> but its ack is lost on the way. The broker cannot tell, so it sends again. This is <b>at-least-once</b> delivery.",
      tone: "warn",
    },
    {
      vars: { risk: "1 Duplicate", seen: "evt-7 again", result: "Seen evt-7, dropped" },
      hot: "result",
      note: "<b>Fix: idempotent consumer</b>. It stores processed event ids. <code>evt-7</code> is already there, so it is dropped and nothing is charged twice. Publishing the event and the database change together safely is the transactional-outbox-cdc topic.",
      tone: "good",
    },
    {
      vars: { risk: "2 Ordering", seen: "o2 Placed, o1 Placed", result: "Across keys: no order promised" },
      hot: "result",
      note: "<b>Out of order, risk</b>: events for different orders can arrive in any order. Without a key, even one order's events can swap. Brokers promise no global order.",
      tone: "bad",
    },
    {
      vars: { risk: "2 Ordering", seen: "key o1: Placed then Paid", result: "Same key: kept in order" },
      hot: "result",
      note: "<b>Fix: key by order id</b>. All events with key <code>o1</code> go the same lane, so they stay in order. Order holds only within a key or partition (Kafka internals are in kafka-event-streaming).",
      tone: "good",
    },
    {
      vars: { risk: "3 Schema", seen: "v2 removes field total", result: "Old consumer breaks" },
      hot: "result",
      note: "<b>Breaking change, risk</b>: the producer drops <code>total</code>. The old consumer reads it and fails. Decoupled does not mean independent of the shape: the schema is a contract.",
      tone: "bad",
    },
    {
      vars: { risk: "3 Schema", seen: "v2 adds field coupon", result: "Old consumer ignores it, ok" },
      hot: "result",
      note: "<b>Fix: additive change</b>. A new optional field is ignored by old consumers. A truly breaking change gets a new version or topic. Formats are in data-serialization-schema.",
      tone: "good",
    },
  ],
};

export const eventDrivenLesson: Lesson = {
  slug: "event-driven-pub-sub",
  title: "Event-Driven Architecture & Pub/Sub Brokers",
  subtitle: "Announce facts, let consumers decide: what you gain, what it costs, and when to use it.",
  level: "Intermediate",
  minutes: 12,
  nodes: [
    { id: "order", label: "Order service", shape: "hex", color: "server", icon: "server", u: 0, v: 4, size: 1.0 },
    { id: "broker", label: "Broker", sub: "topic", shape: "queue", color: "lb", u: 4, v: 4, size: 1.0 },
    { id: "email", label: "Email", shape: "hex", color: "server", icon: "server", u: 11.75, v: 4.25, size: 0.85 },
    { id: "inv", label: "Inventory", shape: "hex", color: "server", icon: "server", u: 9.25, v: 6.75, size: 0.85 },
    { id: "ana", label: "Analytics", shape: "hex", color: "server", icon: "server", u: 6.75, v: 9.25, size: 0.85 },
    { id: "fraud", label: "Fraud check", shape: "hex", color: "server", icon: "server", u: 4.25, v: 11.75, size: 0.85 },
  ],
  links: [
    { a: "order", b: "email", via: [[0, 1]] },
    { a: "order", b: "inv", via: [[0, 3]] },
    { a: "order", b: "ana", via: [[0, 5]] },
    { a: "broker", b: "order" },
    { a: "broker", b: "email", via: [[4, 1]] },
    { a: "broker", b: "inv", via: [[4, 3]] },
    { a: "broker", b: "ana", via: [[4, 5]] },
    { a: "broker", b: "fraud", via: [[4, 7]] },
  ],
  metricsSpec: [{ id: "addr", label: "Addresses producer knows", icon: "server" }],
  learn: [
    "Say why a producer announces facts and does not know its consumers",
    "Tell command, event and query apart, and pub/sub from a queue and a log",
    "Follow one event to three subscriptions, with one down, then catching up",
    "State the trade: flat producer latency, consumer lag, eventual consistency",
    "Name the delivery risks and fixes: duplicates, ordering, schema changes",
    "Decide when events fit and name the cost you accept",
  ],
  steps: [
    base({
      short: "Announce",
      tag: "PROBLEM",
      title: "Call them, or announce it?",
      show: ["order", "broker", "email", "inv", "ana", "fraud"],
      flows: [
        { from: "order", to: "email", kind: "request", count: 1, speed: 0.4 },
        { from: "order", to: "inv", kind: "request", count: 1, speed: 0.4 },
        { from: "order", to: "ana", kind: "request", count: 1, speed: 0.4 },
      ],
      badges: { order: { text: "knows 3 addresses, waits on all", tone: "bad" } },
      state: { broker: "ghost", fraud: "ghost" },
      metrics: { addr: ["3", "bad"] },
      text: [
        "<b>Direct calls</b>: the order service calls Email, Inventory and Analytics. It knows three addresses and waits on all of them. A fourth consumer means changing and redeploying the producer.",
        "<b>Event-driven</b>: the order service publishes one fact, <code>OrderPlaced</code>, to a broker. It does not know who listens or wait for them. <b>The producer announces, the consumers decide.</b>",
        "Tap the three stages. Real brokers: Kafka, RabbitMQ, SNS/SQS, Google Pub/Sub, NATS. Event-driven is a style, not a product.",
      ],
      learned: 1,
      focus: [
        {
          id: "direct",
          label: "1 · Direct calls",
          view: {
            flows: [
              { from: "order", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "order", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "order", to: "ana", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: { order: { text: "knows 3 addresses, waits on all", tone: "bad" } },
            state: { broker: "ghost", fraud: "ghost" },
            metrics: { addr: ["3", "bad"] },
          },
          text: "Three addresses and three waits. Every new consumer changes the producer.",
        },
        {
          id: "publish",
          label: "2 · Publish one event",
          view: {
            flows: [
              { from: "order", to: "broker", kind: "request", count: 1, speed: 0.4, label: "OrderPlaced" },
              { from: "broker", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "ana", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              order: { text: "knows only the broker", tone: "good" },
              broker: { text: "3 subscriptions", tone: "good" },
            },
            state: { broker: "ok", fraud: "ghost" },
            metrics: { addr: ["1", "good"] },
          },
          text: "One publish. The broker fans it out to three subscriptions. The producer does not wait for them.",
        },
        {
          id: "fourth",
          label: "3 · Add a fourth",
          view: {
            flows: [
              { from: "order", to: "broker", kind: "request", count: 1, speed: 0.4, label: "OrderPlaced" },
              { from: "broker", to: "email", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "inv", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "ana", kind: "request", count: 1, speed: 0.4 },
              { from: "broker", to: "fraud", kind: "request", count: 1, speed: 0.4 },
            ],
            badges: {
              order: { text: "unchanged", tone: "good" },
              fraud: { text: "new subscriber", tone: "good" },
            },
            state: { broker: "ok", fraud: "ok" },
            metrics: { addr: ["1", "good"] },
          },
          text: "Fraud check subscribes. Nothing changes on the producer side. That is the point of the style.",
        },
      ],
    }),
    base({
      short: "Message types",
      tag: "TECHNIQUE",
      title: "Command, event or query?",
      text: [
        "Three kinds of message. A <b>command</b> asks one handler to do something and may fail. An <b>event</b> states a fact that already happened, and anyone may react. A <b>query</b> asks for data and needs an answer.",
        "Three delivery shapes, in one line each. <b>Pub/sub topic</b>: every subscription gets its own copy. <b>Queue</b>: workers share the messages, each handled once (message-queues-async-processing). <b>Log</b>: events kept in order so readers can replay (kafka-event-streaming).",
        "Reveal each row and say it out loud. Also called choreography (services react to events) versus orchestration (a coordinator sends commands); the saga topic goes deeper.",
      ],
      learned: 2,
      board: {
        mode: "columns",
        prompt: "Three message kinds, four questions",
        columns: [
          { id: "cmd", label: "Command" },
          { id: "evt", label: "Event" },
          { id: "qry", label: "Query" },
        ],
        cards: [
          { id: "c1", text: "Imperative: ChargeCard", col: "cmd" },
          { id: "c2", text: "Sender knows the handler", col: "cmd" },
          { id: "c3", text: "Usually expects a result or error", col: "cmd" },
          { id: "c4", text: "Handler may reject it", col: "cmd" },
          { id: "e1", text: "Past tense: PaymentCharged", col: "evt" },
          { id: "e2", text: "Producer knows no one", col: "evt" },
          { id: "e3", text: "No reply expected", col: "evt" },
          { id: "e4", text: "A fact, cannot be rejected", col: "evt" },
          { id: "q1", text: "A question: GetStock", col: "qry" },
          { id: "q2", text: "Caller knows the answerer", col: "qry" },
          { id: "q3", text: "Waits for the data", col: "qry" },
          { id: "q4", text: "Changes nothing", col: "qry" },
        ],
        compare: {
          rows: ["Name sounds like", "Who knows whom", "Reply expected", "What it means"],
          reveal: true,
          guided: true,
          notes: [
            "Verb for a command, past tense for an event, a question for a query.",
            "Command and query name their target. An event names no one.",
            "Events never expect a reply, which lets the producer move on. A command usually wants a result or error, though some are fire-and-forget.",
            "Commands can fail. Events are facts. Queries leave state alone.",
          ],
          summary: {
            title: "Say which one it is",
            points: [
              "Pub/sub: each subscriber gets a copy. Queue: workers share. Log: kept and replayable.",
              "Choreography: services react to events. Orchestration: a coordinator sends commands.",
              "Need an answer now? That is a query, so keep it a call.",
            ],
          },
        },
      },
    }),
    base({
      short: "Name it",
      tag: "TECHNIQUE",
      title: "Is this message a command or an event?",
      text: [
        "Naming shows if you understand the style. <b>ChargeCard</b> is a command. <b>PaymentCharged</b> is the event that follows. The first can be refused. The second cannot be un-happened.",
        "Sort all ten messages. A vague name like <b>OrderUpdated</b> is a grey case: it is an event, but a weak one, because consumers cannot tell what changed.",
        "Thin events carry only an id (notification). Fat events carry the data (event-carried state transfer). Both are events.",
      ],
      learned: 2,
      board: {
        mode: "sort",
        prompt: "Tap a message, then say what kind it is.",
        columns: [
          { id: "cmd", label: "Command", help: "Asks for something", tone: "bad" },
          { id: "evt", label: "Event", help: "States a fact", tone: "good" },
          { id: "qry", label: "Query", help: "Asks for data" },
        ],
        cards: [
          { id: "charge", text: "ChargeCard", col: "cmd", why: "An instruction to one handler, and it can fail." },
          { id: "placed", text: "OrderPlaced", col: "evt", why: "Past tense. It already happened and anyone may react." },
          { id: "stock", text: "GetStock", col: "qry", why: "Asks for data and needs the answer back." },
          { id: "email", text: "SendEmail", col: "cmd", why: "Imperative aimed at the email service." },
          { id: "failed", text: "PaymentFailed", col: "evt", why: "A fact. Others decide what to do, such as retry or cancel." },
          { id: "reserve", text: "ReserveStock", col: "cmd", why: "Asks Inventory to act, and it may say no." },
          { id: "signup", text: "UserSignedUp", col: "evt", why: "Past fact, with no idea who reacts." },
          {
            id: "cancel",
            text: "CancelOrder",
            col: "cmd",
            why: "A request that can be rejected, for example if already shipped.",
          },
          {
            id: "delay",
            text: "ShipmentDelayed",
            col: "evt",
            why: "A fact announced for whoever cares, such as support or email.",
          },
          {
            id: "updated",
            text: "OrderUpdated (id only)",
            col: "evt",
            why: "Grey: past tense, so an event, but vague. A thin event makes consumers call back for details; a fat one carries them.",
          },
        ],
      },
    }),
    base({
      short: "One event",
      tag: "TECHNIQUE",
      title: "What happens to one event?",
      sim: FANOUT_SIM,
      text: [
        "Follow <code>OrderPlaced</code> from publish to three subscribers: <b>publish, store, deliver to A, B and C, subscriber down, catch-up</b>. There are <b>8 frames</b>. Press the arrow to step through them.",
        "Watch two things. Each subscriber acks on its own. And when Inventory (B) is down, the others still finish and B's copy waits.",
      ],
      learned: 3,
      note: {
        type: "tip",
        title: "Say it",
        text: "A down consumer delays only itself. The broker keeps its copy until it returns.",
      },
    }),
    base({
      short: "The trade",
      tag: "TECHNIQUE",
      title: "What do you gain, and give up?",
      sim: EVENT_TRADE_SIM,
      text: [
        "Every number here is <b>illustrative</b>. Compare three counters: <b>Producer latency</b>, <b>B's backlog</b> and <b>Copies delivered on time</b>. In a real system the backlog keeps growing while B is slow; the bar is a snapshot.",
        "Start with <b>Events, 3 subscribers</b>: latency stays flat. Then <b>Events, 3 subs, B slow</b> and <b>Events, 3 subs, B down</b>: backlog grows but the producer does not care. <b>Events, 3 subs, B recovered</b> drains it.",
        "Now <b>Sync calls, 1 subscriber</b>, <b>Sync calls, 3 subscribers</b>, <b>Sync calls, 3 subs, B slow</b> and <b>Sync calls, 3 subs, B down</b>: latency climbs and requests fail. The price of events is lag and eventual consistency.",
      ],
      learned: 4,
    }),
    base({
      short: "Risks",
      tag: "TECHNIQUE",
      title: "Duplicates, order and schema",
      sim: RISK_SIM,
      text: [
        "Three risks, each with a fix. <b>At-least-once</b> means duplicates, so make consumers idempotent with the event id. <b>Order</b> holds only within a key. The <b>schema</b> is a contract: add fields, do not remove them.",
        "There are <b>6 frames</b>, two per risk. Press the arrow to step through them. Writing the event and the database change safely is the dual-write problem, in transactional-outbox-cdc.",
      ],
      learned: 5,
    }),
    base({
      short: "Decide",
      tag: "SOLUTION",
      title: "Would you make this event-driven?",
      text: [
        "Events fit when many consumers react to one fact and nobody needs an answer now. A call fits when the caller needs the answer. A queue fits when workers share jobs.",
        "Every pick has a cost. Say it: that is what interviewers listen for. Tracing a flow across services is also harder, so add a correlation id to every event.",
      ],
      learned: 5,
      board: {
        mode: "pick",
        prompt: "Which scenario do you want to decide?",
        start: null,
        options: [
          {
            id: "price",
            label: "User needs a price check right now",
            rows: [
              ["Tempting", "Publish PriceRequested and wait for the reply event", "bad"],
              ["Better", "A direct synchronous call (a query) to the pricing service", "good"],
              ["Cost accepted", "The caller is coupled to pricing and fails if it is down"],
            ],
            verdict:
              "The user needs an answer in this request, and events give no immediate reply. Use a call and accept the coupling and its failure mode.",
          },
          {
            id: "fanout",
            label: "Order placed: email, analytics, inventory",
            rows: [
              ["Tempting", "The order service calls all three in turn", "bad"],
              ["Better", "Publish OrderPlaced to a topic, one subscription each", "good"],
              ["Cost accepted", "Eventual consistency, duplicates to handle, a harder-to-trace flow"],
            ],
            verdict:
              "Many consumers react to one fact and none needs an answer. Events keep the producer fast and open to new subscribers, at the cost of lag and debugging effort.",
          },
          {
            id: "jobs",
            label: "One worker pool processes image jobs",
            rows: [
              ["Tempting", "Pub/sub: every worker gets every job", "bad"],
              ["Better", "A point-to-point queue where workers share jobs", "good"],
              ["Cost accepted", "A job is handled by one worker only, with no other readers"],
            ],
            verdict:
              "Each job should run once, not once per subscriber. A queue shares work. Pub/sub would do the job on every worker. Details in message-queues-async-processing.",
          },
          {
            id: "audit",
            label: "Audit trail that needs replay",
            rows: [
              ["Tempting", "Plain pub/sub that drops events after delivery", "bad"],
              ["Better", "Events on a log with retention, so new readers replay", "good"],
              ["Cost accepted", "Storage for retained events and schema discipline for old events"],
            ],
            verdict:
              "Replay needs stored history, so delivery-and-forget loses the record. A retained log serves audits and new consumers. Internals are in kafka-event-streaming.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in the interview",
      text: [
        'Tap each card to turn it. The 30-second answer: <b>"Events let a producer announce a fact without knowing its consumers, so new ones join without changing it. Each subscription gets its own copy and a slow consumer only lags itself. The cost is eventual consistency, duplicates I handle with idempotent consumers, order only per key, and a schema contract. If the caller needs an answer now, I use a call."</b>',
        "Next topics: message-queues-async-processing, kafka-event-streaming, transactional-outbox-cdc and saga-pattern-cqrs.",
      ],
      learned: 6,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Event vs command",
            sub: "fact or ask",
            back: "A command asks one handler to act and may fail. An event states a fact in past tense and anyone may react. A query asks for data.",
          },
          {
            id: "f2",
            text: "2. Pub/sub vs queue",
            sub: "copy or share",
            back: "Pub/sub gives each subscription its own copy. A queue shares work so each message is handled once. A log keeps events for replay.",
          },
          {
            id: "f3",
            text: "3. Slow or down consumer",
            sub: "isolation",
            back: "The broker keeps that subscriber's copy and the others finish. The producer is not blocked. The slow one builds lag and catches up.",
          },
          {
            id: "f4",
            text: "4. At-least-once",
            sub: "duplicates",
            back: "A lost ack means redelivery. Make consumers idempotent: store processed event ids and drop repeats.",
          },
          {
            id: "f5",
            text: "5. Ordering",
            sub: "per key only",
            back: "Order holds within a key or partition, not globally. Key by order id so one order's events stay in sequence.",
          },
          {
            id: "f6",
            text: "6. Schema contract",
            sub: "add, do not remove",
            back: "Decoupled still depends on the event shape. Add optional fields. A breaking change needs a new version.",
          },
          {
            id: "f7",
            text: "7. The cost list",
            sub: "what you accept",
            back: "Eventual consistency, duplicates, no immediate answer, harder tracing and debugging (use a correlation id), and schema coupling.",
          },
        ],
      },
    }),
  ],
};
