import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Event-Driven Architecture & Pub/Sub Brokers (CMP010). The candidate leaves able to say why a producer announces facts and does not know
 * its consumers, tell command, event and query apart, follow an event to independent subscriptions (one down), state the trade
 * (flat producer latency, lag, eventual consistency), name the delivery risks and fixes, and decide when events fit.
 * Engines per step (owner's pattern): 1 overview · 2 diagram + focus (fan-out topology is the lesson) · 3 exchanges + columns ·
 * 4 exchanges + explain · 5 simChapters (trace, live, trace) · 6 PrepCompare · 7 exchanges + explain recap.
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

/** Message diagrams reused across steps: the shop's Order service and the services that react to an order. */
const exchanges = {
  command: {
    name: "Command",
    caller: "Checkout",
    service: "Payments",
    messages: [
      { direction: "send", label: "ChargeCard · order 42, ₹1,200" },
      { direction: "receive", label: "Charged, or Declined: card expired" },
    ],
    takeaway: "The sender names the handler and wants a result. A command can be refused.",
  },
  event: {
    name: "Event",
    caller: "Payments",
    service: "Broker topic payments",
    messages: [
      { direction: "send", label: "PaymentCharged · order 42, event id e-981" },
      { direction: "receive", label: "Stored · subscribers get their own copies later" },
    ],
    takeaway: "Past tense, and no reply. Payments does not know who listens, and nobody can un-happen it.",
  },
  query: {
    name: "Query",
    caller: "Product page",
    service: "Inventory",
    messages: [
      { direction: "send", label: "GetStock · sku 42" },
      { direction: "receive", label: "7 in stock" },
    ],
    takeaway: "The caller waits for data and nothing changes. If you need the answer now, keep it a call.",
  },
  thin: {
    name: "Thin event",
    caller: "Order service",
    service: "Email subscriber",
    messages: [
      { direction: "send", label: "OrderUpdated · id 42 only" },
      { direction: "receive", label: "Email calls GET /orders/42 to find out what changed" },
    ],
    takeaway: "Small and always current, but every consumer calls back, and the producer is coupled again.",
  },
  fat: {
    name: "Fat event",
    caller: "Order service",
    service: "Email subscriber",
    messages: [
      { direction: "send", label: "OrderShipped · id 42, carrier, tracking number, items" },
      { direction: "receive", label: "Email sends the shipping notice with no call back" },
    ],
    takeaway: "Consumers have what they need. The event shape is now a contract you must evolve carefully.",
  },
  fanout: {
    name: "Fan-out",
    caller: "Order service",
    service: "Broker → Email, Inventory, Analytics",
    messages: [
      { direction: "send", label: "OrderPlaced · order 42 · publish takes about 5 ms" },
      { direction: "receive", label: "Each subscription gets a copy and acks on its own" },
    ],
    takeaway: "The producer is done after the publish. A slow subscriber builds its own backlog without slowing anyone else.",
  },
  work: {
    name: "Work queue",
    caller: "Upload service",
    service: "Image queue → 3 workers",
    messages: [
      { direction: "send", label: "ResizeImage · job 77" },
      { direction: "receive", label: "Exactly one worker takes job 77" },
    ],
    takeaway: "Workers share the jobs. Pub/sub would resize the image once per subscriber.",
  },
  log: {
    name: "Retained log",
    caller: "New audit service",
    service: "orders log",
    messages: [
      { direction: "send", label: "Read from offset 0" },
      { direction: "receive", label: "Every OrderPlaced since the log began, in order per key" },
    ],
    takeaway: "Retention lets a reader that joins today replay history. Storage and old schemas are the price.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: publish once, subscribers decide",
    wide: true,
    topology: {
      width: 600,
      height: 240,
      nodes: [
        [75, 120, "Order service"],
        [290, 120, "Broker", "OrderPlaced topic"],
        [510, 30, "Email"],
        [510, 90, "Inventory"],
        [510, 150, "Analytics"],
        [510, 210, "Fraud", "joins later"],
      ],
      edges: [
        [0, 1, "publish once"],
        [1, 2],
        [1, 3],
        [1, 4],
        [1, 5, "new subscription", true],
      ],
      description:
        "The order service publishes OrderPlaced once to a broker topic. Email, Inventory and Analytics each get their own copy, and Fraud subscribes later without any change to the producer.",
    },
    takeaway:
      "The producer knows one address. Each subscription lags on its own; consumers are idempotent and keyed by order id.",
  },
  {
    name: "Command, then event",
    topology: {
      nodes: [
        [65, 40, "Checkout"],
        [282, 40, "Payments"],
        [282, 135, "Topic"],
      ],
      edges: [
        [0, 1, "ChargeCard"],
        [1, 2, "PaymentCharged"],
      ],
      description: "Checkout sends the ChargeCard command to Payments, which then publishes the PaymentCharged event.",
    },
    takeaway: "A command names one handler and can be refused. The event that follows is a fact anyone may react to.",
  },
  {
    name: "Duplicate delivery",
    topology: {
      nodes: [
        [65, 40, "Broker"],
        [282, 40, "Email"],
        [282, 135, "Processed ids"],
      ],
      edges: [
        [0, 1, "e-981 twice"],
        [1, 2, "seen → skip"],
      ],
      description: "The broker delivers event e-981 twice; Email checks its processed ids and skips the repeat.",
    },
    takeaway: "Delivery is at least once. Storing processed event ids sends one receipt, not two.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Call every service, or announce one fact?",
  overview: {
    title: "How should the shop react when an order is placed?",
    context:
      "When order 42 is placed, Email sends a receipt, Inventory reserves stock and Analytics records the sale. Next month Fraud wants to check orders too. Ask who needs an answer right now, how many services react, and whether anyone will need the history later.",
    options: [
      {
        name: "Direct call",
        interaction: "The caller names the service and waits for its answer.",
        useWhen: "The caller needs the answer in this request, such as a price check.",
        poorFit: "Many services react to one fact and nobody needs to reply.",
        example: "Checkout calls Pricing and shows the total as soon as the reply arrives.",
        benefit: "Simple, immediate, and easy to trace.",
        cost: "The caller knows every address and fails when one of them is down.",
        limitation: "Each new consumer means changing and redeploying the caller.",
      },
      {
        name: "Pub/sub topic",
        interaction: "The producer publishes a fact; every subscription gets its own copy.",
        useWhen: "Several services react to one fact and none needs to reply.",
        poorFit: "The caller needs an answer before it can continue.",
        example: "Order publishes OrderPlaced once. Email, Inventory and Analytics each get a copy.",
        benefit: "The producer stays fast and new subscribers join without changing it.",
        cost: "Eventual consistency, duplicates to handle and a flow that is harder to trace.",
        limitation: "No immediate answer, and order holds only per key.",
      },
      {
        name: "Work queue",
        interaction: "Workers share messages; each is handled once.",
        useWhen: "A pool of workers shares jobs, such as resizing images.",
        poorFit: "Several different services each need the same fact.",
        example: "Three resize workers pull from one queue; job 77 goes to exactly one of them.",
        benefit: "Spreads work and absorbs bursts.",
        cost: "Retries, a backlog to watch and safe redelivery.",
        limitation: "Once a job is handled, no other reader sees it.",
      },
      {
        name: "Retained log",
        interaction: "Events kept in order so readers can replay.",
        useWhen: "Audits, rebuilding state or new consumers reading old events.",
        poorFit: "Short-lived notifications nobody will read again.",
        example: "A new audit service reads every OrderPlaced from the start of the log.",
        benefit: "History and replay for any reader that joins later.",
        cost: "Storage for retained events and schema discipline for old ones.",
        limitation: "Order is per partition or key, not across the whole log.",
      },
    ],
    stages: [
      { label: "Announce", summary: "Publish one fact; the producer does not know its consumers." },
      { label: "Message types", summary: "Command asks, event states a fact, query asks for data." },
      { label: "One event", summary: "Each subscription gets a copy; a down one only delays itself." },
      { label: "Choose", summary: "Events when many react and nobody needs an answer now." },
    ],
    comparisons: [
      {
        label: "Answer now or later",
        question: "Does anyone need a reply in this request?",
        cases: [
          {
            situation: "A shopper opens a cart and must see the current price before paying.",
            choice: "Direct call",
            path: ["Cart", "GetPrice", "Price in the reply"],
            benefit: "The shopper sees the price in the same request.",
            cost: "Cart fails or slows down when Pricing is down or slow.",
          },
          {
            situation: "After order 42 is placed, three services react and none of them replies to Order.",
            choice: "Publish OrderPlaced",
            path: ["Order", "Topic", "One copy per subscription"],
            benefit: "Order is done in a few milliseconds and Fraud can subscribe next month with no change.",
            cost: "Inventory may lag for seconds, and consumers must handle duplicates.",
          },
        ],
        exercise: {
          prompt:
            "Support wants to rebuild a customer’s order history from every event since launch. Plain pub/sub drops events after delivery. What would you change?",
          choices: [
            {
              label: "Publish to a retained log",
              consequence:
                "Readers can replay from the beginning. You pay for storage and must still read events written with old schemas.",
            },
            {
              label: "Have support query each service",
              consequence: "Works for current state, but the history of what happened and when is lost.",
            },
            {
              label: "Add a support subscriber now",
              consequence: "It sees events from today on. Everything published before it subscribed is already gone.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "<b>Direct calls</b> make the order service know and wait for every consumer. <b>Event-driven</b> means it publishes one fact, <code>OrderPlaced</code>, and lets consumers decide.",
    "Compare the four delivery styles, then try the scenario. Real brokers: Kafka, RabbitMQ, SNS/SQS, Google Pub/Sub, NATS. Event-driven is a style, not a product.",
  ],
  metrics: { addr: ["One per consumer", "bad"], lag: ["—"], risk: ["Who needs an answer?"] },
  learned: 0,
});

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
  metricsSpec: [
    { id: "addr", label: "Addresses producer knows", icon: "server" },
    { id: "lag", label: "Consumer lag", icon: "activity" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Say why a producer announces facts and does not know its consumers",
    "Tell command, event and query apart, and pub/sub from a queue and a log",
    "Follow one event to three subscriptions, with one down, then catching up",
    "State the trade: flat producer latency, consumer lag, eventual consistency",
    "Name the delivery risks and fixes: duplicates, ordering, schema changes",
    "Decide when events fit and name the cost you accept",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Announce",
      tag: "TECHNIQUE",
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
        "Tap the three stages, and watch the producer stay unchanged when a fourth subscriber joins.",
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
        "Open <b>Comparison table</b>, reveal each row and say it out loud. Also called choreography (services react to events) versus orchestration (a coordinator sends commands); the saga topic goes deeper.",
      ],
      learned: 2,
      exchanges: [exchanges.command, exchanges.event, exchanges.query],
      metrics: { addr: ["1"], lag: ["—"], risk: ["Calling an event a command"] },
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
      exchanges: [exchanges.thin, exchanges.fat],
      explain: [
        {
          label: "Ask or fact",
          question: "ChargeCard or PaymentCharged: which one can fail?",
          example: "Checkout sends ChargeCard to Payments. Payments charges the card, then publishes PaymentCharged.",
          reasoning:
            "ChargeCard is a command: one handler, and it may refuse. PaymentCharged is the event that follows: a fact anyone may react to, and it cannot be un-happened.",
        },
        {
          label: "Refusable",
          question: "Is CancelOrder an event?",
          example: "Support asks to cancel order 42, but the parcel already left the warehouse.",
          reasoning: "No. It is a request Orders can reject. If Orders accepts it, it publishes OrderCancelled, the event.",
        },
        {
          label: "Vague names",
          question: "What is wrong with OrderUpdated?",
          example:
            "Email receives OrderUpdated for order 42 and cannot tell whether the address, the items or the status changed.",
          reasoning: "It is an event, but a weak one. Name the business fact instead: OrderShipped, AddressChanged.",
        },
        {
          label: "Thin or fat",
          question: "Should the event carry the data?",
          example: "A thin event carries only id 42. A fat event carries the carrier, tracking number and items.",
          reasoning:
            "Thin events make every consumer call back. Fat events (event-carried state transfer) avoid that, at the cost of a bigger contract. Both are events.",
        },
      ],
      text: [
        "Naming shows whether you understand the style. A <b>command</b> is a verb and can be refused. An <b>event</b> is past tense and states a fact.",
        "Open <b>Worked example</b> and decide four names. Then compare a thin event with a fat one.",
      ],
      learned: 2,
      metrics: { addr: ["1"], lag: ["—"], risk: ["Vague event names"] },
    }),
    base({
      short: "Work through it",
      tag: "TECHNIQUE",
      title: "One order, three subscribers, one of them in trouble",
      simChapters: [
        {
          label: "Follow one event",
          instruction:
            "Step through 8 frames: publish, store, deliver to A, B and C, B down, catch-up. Watch each subscriber ack on its own, and B’s copy wait while the others finish.",
          sim: FANOUT_SIM,
        },
        {
          label: "Compare with calls",
          instruction:
            "Try the event switches first, then the sync ones. Compare Producer latency, B’s backlog and Copies delivered on time. Events keep latency flat; sync calls climb and fail when B is slow or down.",
          sim: EVENT_TRADE_SIM,
        },
        {
          label: "Delivery risks",
          instruction:
            "Step through 6 frames, two per risk: duplicates, ordering and a schema change. Read the fix in each second frame.",
          sim: RISK_SIM,
        },
      ],
      text: [
        "Follow <code>OrderPlaced</code> to three subscribers while Inventory (B) goes down, then compare the same flow built with direct calls. Every number is <b>illustrative</b>; the backlog bar is a snapshot of a queue that keeps growing while B is slow.",
        "The price of events is lag and eventual consistency, plus three delivery risks: <b>duplicates</b> (make consumers idempotent), <b>order only per key</b>, and the <b>schema contract</b>. Writing the event and the database safely is the dual-write problem (transactional-outbox-cdc).",
      ],
      note: {
        type: "tip",
        title: "Say it",
        text: "A down consumer delays only itself. The broker keeps its copy until it returns.",
      },
      learned: 5,
      metrics: { addr: ["1"], lag: ["B lags alone"], risk: ["Duplicates, order, schema"] },
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Would you make this event-driven?",
      compare: {
        subject: "The shop",
        question: "Who needs the message, and do they need an answer?",
        cases: [
          {
            title: "Price check right now",
            signal: "Caller needs an answer",
            bestFit: "Direct call",
            situation: "The cart must show the current price before the shopper pays.",
            rationale:
              "Events give no immediate reply. A query call is simpler; accept that the cart depends on Pricing being up.",
            reconsider: "If the price can be a few seconds old, cache it from PriceChanged events instead.",
            exchange: exchanges.query,
          },
          {
            title: "Order placed",
            signal: "Many react, nobody replies",
            bestFit: "Pub/sub topic",
            situation: "Email, Inventory and Analytics react to every order, and Fraud joins next month.",
            rationale:
              "One publish keeps Order fast and open to new subscribers. Accept lag, duplicates and harder tracing; add a correlation id.",
            reconsider: "If Order must know that stock was reserved before confirming, that step needs a command or a saga.",
            exchange: exchanges.fanout,
          },
          {
            title: "Image jobs",
            signal: "Workers share the work",
            bestFit: "Work queue",
            situation: "Three workers resize uploaded images; each image must be resized once.",
            rationale:
              "A queue hands each job to one worker. Pub/sub would resize it once per subscriber. See message-queues-async-processing.",
            reconsider: "If other services also need to know an image was uploaded, publish ImageUploaded as well.",
            exchange: exchanges.work,
          },
          {
            title: "Audit that needs replay",
            signal: "New readers need history",
            bestFit: "Retained log",
            situation: "Auditors and a future service must read every order event since launch.",
            rationale:
              "A log with retention keeps history for replay. Accept the storage and the old schemas. See kafka-event-streaming.",
            reconsider: "If nobody reads old events, retention is cost without benefit.",
            exchange: exchanges.log,
          },
        ],
      },
      text: [
        "Events fit when many consumers react to one fact and nobody needs an answer now. A call fits when the caller needs the answer. A queue fits when workers share jobs.",
        "Select each situation and say the cost you accept: that is what interviewers listen for.",
      ],
      learned: 6,
      metrics: { addr: ["Match the need"], lag: ["Accept or avoid"], risk: ["Name the cost"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "A short answer that shows your reasoning",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "What happened when Inventory went down?",
          example:
            "With events, Order kept publishing in about 5 ms and Inventory’s copies waited in the broker. With sync calls, checkout slowed and then failed (illustrative).",
          reasoning:
            "Events isolate a slow consumer from the producer. The cost is lag: Inventory catches up later, so stock is eventually consistent.",
        },
        {
          label: "Decision",
          question: "Which messages become events?",
          example: "OrderPlaced feeds Email, Inventory, Analytics and later Fraud. The cart’s price check needs an answer now.",
          reasoning: "Publish OrderPlaced to a topic with one subscription per service. Keep the price check a direct call.",
        },
        {
          label: "Change the choice",
          question: "What if Email sends two receipts?",
          example: "Email processed order 42 but its ack was lost, so the broker delivered the event again.",
          reasoning:
            "Delivery is at least once. Make consumers idempotent: store processed event ids and drop repeats. Key events by order id so one order stays in sequence.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Events let a producer announce a fact without knowing its consumers, so new ones join without changing it. Each subscription gets its own copy, and a slow consumer only lags itself.”",
          reasoning:
            "Add the cost: “I accept eventual consistency, duplicates handled by idempotent consumers, order only per key, and a schema contract. If the caller needs an answer now, I use a call.” Next: message-queues-async-processing, kafka-event-streaming, transactional-outbox-cdc, saga-pattern-cqrs.",
        },
      ],
      text: [
        "“Events let a producer announce a fact without knowing its consumers, so new ones join without changing it. Each subscription gets its own copy and a slow consumer only lags itself.”",
        "“The cost is eventual consistency, duplicates I handle with idempotent consumers, order only per key, and a schema contract. If the caller needs an answer now, I use a call.”",
      ],
      learned: 6,
      metrics: { addr: ["1"], lag: ["Accepted"], risk: ["Idempotent consumers"] },
    }),
  ],
};
