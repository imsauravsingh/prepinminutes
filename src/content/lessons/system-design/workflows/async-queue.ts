import { at, makeMap, trip } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * Asynchronous at four levels: payment goes through a queue and its result comes back later, then email and kitchen get their
 * own messages. A service outage, a retry, a repeat delivery and a dead-letter queue. All timings are illustrative.
 * The lesson now shows sync-queue.ts instead; this map stays as the engine demo of queue pipes.
 */
const HOP = { travel: 0.6 };

type Q = "eq" | "kq";
type Service = "es" | "ks";

/** A paid order puts one message in each consumer's queue. */
const fan = (start: number, id: string, say: string[] = [], down?: Service): MapTrip[] => [
  trip(
    start,
    id,
    "new message",
    [
      ["order", 0.1],
      ["eq", 0.5, say, { ...HOP, push: { eq: id }, set: down ? { [down]: { status: "down", text: "down" } } : undefined }],
    ],
    [1, 3],
  ),
  trip(
    start + 0.2,
    id,
    "new message",
    [
      ["order", 0.1],
      ["kq", 0.5, undefined, { ...HOP, push: { kq: id } }],
    ],
    [1, 3],
  ),
];

/** A service takes the oldest message of its own queue. */
const work = (start: number, queue: Q, service: Service, id: string, say: string[] = []): MapTrip =>
  trip(
    start,
    id,
    "work",
    [
      [queue, 0.2, undefined, { pull: { [queue]: id } }],
      [service, 0.8, say, { ...HOP, mark: "ok" }],
    ],
    [1, 3],
  );

const trips: MapTrip[] = [
  trip(0.9, "#7", "payment message", [
    ["app", 0.1],
    ["order", 0.6, "You tap Pay. Order Service puts a message on the queue.", HOP],
    ["pq", 0.6, undefined, { ...HOP, push: { pq: "#7" } }],
  ]),
  trip(2.2, "pending", "quick reply", [
    ["order", 0.1],
    ["app", 1, "At once your app shows: order received, payment pending.", HOP],
  ]),
  trip(4.4, "#7", "payment result", [
    ["pq", 0.2, undefined, { pull: { pq: "#7" } }],
    ["pay", 1.4, "Later, Payment Service takes it and charges you.", HOP],
    ["rq", 0.8, "It puts a paid event on the Result Queue.", { ...HOP, push: { rq: "#7" }, label: "paid", tone: "ok" }],
    ["order", 0.6, "Order Service reads the event.", { ...HOP, pull: { rq: "#7" } }],
    ["app", 1, "Your app gets a push: order confirmed.", { ...HOP, mark: "ok" }],
  ]),
  ...fan(11.6, "#7", ["Paid, so Email and Kitchen each get their own message."]),
  work(14, "eq", "es", "#7", ["Email Service takes its message and sends the receipt."]),
  work(16, "kq", "ks", "#7", ["Kitchen Service takes its copy and starts cooking."]),
  ...fan(18.5, "#8", ["Email Service goes down. Paid order 8 still goes in."], "es"),
  work(20.3, "kq", "ks", "#8", ["Kitchen Service is not affected. It keeps cooking."]),
  ...fan(22.2, "#9", ["Email messages wait safely in line. Nothing is lost."]),
  work(24, "kq", "ks", "#9"),
  ...fan(24.6, "#10"),
  work(26.4, "kq", "ks", "#10"),
  trip(
    27.6,
    "restart",
    "service is back",
    [["es", 1.4, "Email Service is back. It takes the oldest message first.", { set: { es: { status: "up", text: "" } } }]],
    [1, 3],
  ),
  work(29.2, "eq", "es", "#8"),
  work(30.6, "eq", "es", "#9"),
  work(32, "eq", "es", "#10"),
  ...fan(34, "#11", ["Order 11 is queued."]),
  work(35.8, "kq", "ks", "#11"),
  trip(
    37,
    "#11",
    "failed send",
    [
      ["eq", 0.2, undefined, { pull: { eq: "#11" } }],
      [
        "es",
        1.6,
        "The email provider fails this time.",
        { ...HOP, mark: "bad", set: { es: { status: "slow", text: "send failed" } } },
      ],
      [
        "eq",
        1.6,
        "No ack, so the queue delivers the message again.",
        { ...HOP, push: { eq: "#11" }, tone: "bad", label: "retry" },
      ],
      [
        "es",
        1.4,
        "The retry works. The order was never at risk.",
        { ...HOP, mark: "ok", tone: "ok", pull: { eq: "#11" }, set: { es: { status: "up", text: "" } } },
      ],
    ],
    [3, 3],
  ),
  trip(
    44,
    "#11",
    "duplicate",
    [
      ["eq", 0.6, "l: A lost ack can deliver message 11 again.", { push: { eq: "#11" } }],
      ["es", 1.6, "l: Email Service sees id 11 was sent and skips it.", { ...HOP, mark: "ok", pull: { eq: "#11" } }],
    ],
    [3, 3],
  ),
  trip(
    47.6,
    "#12",
    "bad message",
    [
      ["eq", 1, "l: Message 12 has a broken email address.", { push: { eq: "#12" } }],
      ["es", 1.8, "l: It fails 3 times.", { ...HOP, mark: "bad", pull: { eq: "#12" } }],
      ["dead", 2, "l: It moves to the Dead-Letter Queue for a person to check.", { ...HOP, push: { dead: "#12" } }],
    ],
    [3, 3],
    "bad",
  ),
];

const node = (title: string, icon: "phone" | "service" | "shield" | "database", text: string, from = 0) => ({
  title,
  icon,
  body: { type: "fact" as const, text },
  show: [from, 3] as [number, number],
});
const queue = (title: string, from = 0, back?: boolean) => ({
  title,
  icon: "queue" as const,
  body: { type: "pipe" as const, size: 3, back },
  show: [from, 3] as [number, number],
});
const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

export const asyncQueueWorkflow = makeMap({
  manual: true,
  heading: "Asynchronous",
  title: "Asynchronous work: email and kitchen ticket through a queue",
  begin: "Nothing here makes you wait. Messages carry the work.",
  nodes: {
    orders: { title: "Order Queue · RabbitMQ / Kafka", short: "RabbitMQ / Kafka", body: { type: "group", of: [] }, show: [0, 3] },
    app: node("Your App", "phone", "the caller"),
    order: node("Order Service", "service", "sends messages"),
    pq: queue("Payment Queue"),
    rq: queue("Result Queue", 0, true),
    eq: queue("Email Queue", 1),
    kq: queue("Kitchen Queue", 1),
    pay: node("Payment Service", "shield", "charges you"),
    es: node("Email Service", "service", "receipt", 1),
    ks: node("Kitchen Service", "service", "cook screen", 1),
    wait: { title: "You wait", icon: "timer", body: { type: "gauge", max: 4, unit: "s", warn: 2 }, show: [2, 3] },
    dead: { title: "Dead-Letter Queue", icon: "queue", body: { type: "pipe", size: 3 }, show: [3, 3] },
    sent: node("Sent-ID Store", "database", "skip repeats", 3),
  },
  places: {
    wide: {
      orders: box(212, 0, 262, 406),
      app: box(-180, 70, 150, 76),
      order: box(0, 70, 164, 76),
      wait: box(-180, 190, 150, 76),
      pq: box(230, 28, 230, 88),
      rq: box(230, 122, 230, 88),
      eq: box(230, 216, 230, 88),
      kq: box(230, 310, 230, 88),
      pay: box(520, 36, 180, 76),
      es: box(520, 222, 180, 76),
      ks: box(520, 316, 180, 76),
      sent: box(520, 128, 180, 76),
      dead: box(230, 424, 230, 88),
    },
    tall: {
      orders: box(142, 0, 172, 432),
      app: box(0, 32, 140, 76),
      order: box(0, 198, 140, 76),
      wait: box(0, 320, 140, 76),
      pq: box(146, 28, 164, 94),
      rq: box(146, 128, 164, 94),
      eq: box(146, 228, 164, 94),
      kq: box(146, 328, 164, 94),
      pay: box(316, 28, 168, 76),
      es: box(316, 237, 168, 76),
      ks: box(316, 337, 168, 76),
      dead: box(146, 446, 164, 94),
      sent: box(316, 132, 168, 76),
    },
  },
  links: [
    "app>order",
    "order>pq",
    "pq>pay",
    "pay>rq",
    "rq>order",
    "order>eq",
    "order>kq",
    "eq>es",
    "kq>ks",
    "es>dead",
    "es~sent",
    "wait~app",
  ],
  trips,
  events: [at(0.1, "", { set: { wait: { count: 0.1 } } }), at(53, "Done: the caller was fast. The work was finished later.")],
  levels: [
    {
      name: "Send and move on",
      short: "Send",
      text: "The caller hands over a message and carries on. The work is done later.",
      notes: ["Real apps often keep payment synchronous. Async payment is for slow or pay-later flows."],
      parts: [
        {
          at: "app",
          name: "Your App",
          text: "Shows pending, gets a push later.",
          down: "Check the order again.",
          tool: "Push or status check.",
        },
        {
          at: "order",
          name: "Order Service",
          text: "Sends messages, reads results.",
          down: "No new orders.",
          tool: "Spring Boot, Node.js.",
        },
        {
          at: "pq",
          name: "Payment Queue",
          text: "Holds orders waiting to be charged.",
          down: "Nothing can be sent.",
          tool: "RabbitMQ, Kafka, SQS.",
        },
        {
          at: "pay",
          name: "Payment Service",
          text: "Same service. Works from the queue.",
          down: "Payment stays pending.",
          tool: "Razorpay or Stripe behind it.",
        },
        {
          at: "rq",
          name: "Result Queue",
          text: "Carries paid or declined back.",
          down: "Confirmation is late.",
          tool: "RabbitMQ or Kafka.",
        },
      ],
    },
    {
      name: "After payment",
      short: "After",
      adds: "Email, kitchen",
      text: "Only paid orders go on. Each service has its own queue.",
      parts: [
        {
          at: "eq",
          name: "Email Queue",
          text: "One message per paid order.",
          down: "Receipts are not sent.",
          tool: "RabbitMQ queue or Kafka group.",
        },
        {
          at: "es",
          name: "Email Service",
          text: "Sends the receipt.",
          down: "Messages wait. Email is late.",
          tool: "Amazon SES, SendGrid.",
        },
        {
          at: "kq",
          name: "Kitchen Queue",
          text: "The kitchen's own copy.",
          down: "Tickets are not sent.",
          tool: "RabbitMQ queue or Kafka group.",
        },
        {
          at: "ks",
          name: "Kitchen Service",
          text: "Cooks only paid orders.",
          down: "Food is late.",
          tool: "Kitchen display app.",
        },
      ],
    },
    {
      name: "Service down",
      short: "Down",
      adds: "Break it",
      text: "If Email Service stops, its messages wait. Callers and the kitchen do not notice.",
      parts: [
        {
          at: "wait",
          name: "You wait",
          text: "Tap to pending: tiny.",
          down: "Email down changes nothing.",
          tool: "Prometheus, Datadog.",
        },
        {
          at: "eq",
          name: "Backlog",
          text: "Messages still waiting.",
          down: "Grows, then drains.",
          tool: "Alert on queue depth or lag.",
        },
        { at: "es", name: "Restart", text: "Takes the oldest first.", down: "Add copies to catch up.", tool: "Kubernetes." },
      ],
    },
    {
      name: "Retry and repeats",
      short: "Retry",
      adds: "Add safety",
      text: "A message can come twice. Make the job safe to repeat, and set bad messages aside.",
      notes: [
        "RabbitMQ: a message is removed once acknowledged (drawn here).",
        "Kafka: messages stay for a set time; each service tracks its place. Order holds per partition.",
      ],
      parts: [
        {
          at: "eq",
          name: "Ack and retry",
          text: "No ack: delivered again.",
          down: "Order of messages can change.",
          tool: "Ack, or Kafka offset commit.",
        },
        {
          at: "sent",
          name: "Sent-ID Store",
          text: "Skip ids already sent.",
          down: "Wait and retry later.",
          tool: "Redis or a database.",
        },
        {
          at: "dead",
          name: "Dead-Letter Queue",
          text: "Holds messages that keep failing.",
          down: "Someone must check it.",
          tool: "SQS DLQ, RabbitMQ DLX.",
        },
      ],
    },
  ],
});
