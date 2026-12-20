import { makeMap, trip } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * Sync and async in one picture, on one food order. Both lanes charge through the same Payment Service: the top lane waits
 * for it, the bottom lane puts a message on a queue. Both stories play at the same time. All timings are illustrative.
 */
const HOP = { travel: 0.6 };
type Stops = Parameters<typeof trip>[3];
const async = (start: number, label: string, steps: Stops): MapTrip => trip(start, label, "async", steps);
/** A service takes the oldest message of its queue. */
const take = (start: number, queue: "eq" | "kq", service: "es" | "ks", id: string, say?: string): MapTrip =>
  async(start, id, [
    [queue, 0.2, undefined, { pull: { [queue]: id } }],
    [service, 1, say, { ...HOP, mark: "ok" }],
  ]);

const trips: MapTrip[] = [
  // ---- a normal order, both ways at once ----
  trip(0.4, "pay ₹300", "payment", [
    ["s0", 0.1],
    ["s1", 0.8, "Sync: you tap Pay. Your app now waits.", HOP],
    ["s2", 4.4, undefined, HOP],
    ["s1", 0.6, undefined, { ...HOP, label: "paid", tone: "ok" }],
    ["s0", 1.2, "Sync: paid. Only now does your app move on.", { ...HOP, mark: "ok" }],
  ]),
  async(1.4, "#7", [
    ["a0", 0.1],
    ["a1", 0.6, undefined, HOP],
    ["pq", 0.6, undefined, { ...HOP, push: { pq: "#7" } }],
  ]),
  async(2.6, "pending", [
    ["a1", 0.1],
    ["a0", 1, "Async: at once you see: order received, payment pending.", HOP],
  ]),
  async(4.6, "#7", [
    ["pq", 0.2, undefined, { pull: { pq: "#7" } }],
    ["p1", 1.6, "Async: Payment Service takes the message and charges you.", HOP],
    ["rq", 0.8, undefined, { ...HOP, push: { rq: "#7" }, label: "paid", tone: "ok" }],
    ["a1", 0.6, undefined, { ...HOP, pull: { rq: "#7" } }],
    ["a0", 1, "Async: a push tells your app: order confirmed.", { ...HOP, mark: "ok" }],
  ]),
  async(11.4, "#7", [
    ["a1", 0.1],
    ["eq", 0.5, undefined, { ...HOP, push: { eq: "#7" } }],
  ]),
  async(11.6, "#7", [
    ["a1", 0.1],
    ["kq", 0.5, undefined, { ...HOP, push: { kq: "#7" } }],
  ]),
  take(13, "eq", "es", "#7", "Async: now Email and Kitchen get the paid order."),
  take(13, "kq", "ks", "#7"),

  // ---- Payment Service is slow, in both lanes at once ----
  trip(16, "pay ₹450", "payment, slow", [
    ["s0", 0.1],
    ["s1", 0.8, "Now Payment Service is slow, in both lanes.", { ...HOP, set: { p1: { status: "slow", text: "slow" } } }],
    ["s2", 6.4, undefined, { ...HOP, set: { s2: { status: "slow", text: "slow" } } }],
    ["s1", 1.6, "Sync: after 3 s the timeout fires.", { ...HOP, tone: "bad", label: "timeout" }],
    ["s0", 2, "Sync: you see an error. The failure reached you.", { ...HOP, mark: "bad" }],
  ]),
  async(16.8, "#8", [
    ["a0", 0.1],
    ["a1", 0.6, undefined, HOP],
    ["pq", 0.6, undefined, { ...HOP, push: { pq: "#8" } }],
  ]),
  async(18.6, "pending", [
    ["a1", 0.1],
    ["a0", 1, "Async: you still see payment pending at once.", HOP],
  ]),
  async(29.4, "#8", [
    [
      "pq",
      0.2,
      "Async: Payment Service recovers. The message waited.",
      { set: { p1: { status: "up", text: "" }, s2: { status: "up", text: "" } }, pull: { pq: "#8" } },
    ],
    ["p1", 1.2, undefined, HOP],
    ["rq", 0.5, undefined, { ...HOP, push: { rq: "#8" }, label: "paid", tone: "ok" }],
    ["a1", 0.4, undefined, { ...HOP, pull: { rq: "#8" } }],
    ["a0", 1, "Async: order confirmed by push. Late, not lost.", { ...HOP, mark: "ok" }],
  ]),
];

const node = (title: string, icon: "phone" | "service" | "shield", text: string) => ({
  title,
  icon,
  body: { type: "fact" as const, text },
  show: [0, 3] as [number, number],
});
const queue = (title: string, back?: boolean) => ({
  title,
  icon: "queue" as const,
  body: { type: "pipe" as const, size: 3, back },
  show: [0, 3] as [number, number],
});
const lane = (title: string) => ({
  title,
  body: { type: "group" as const, of: [], strong: true },
  show: [0, 3] as [number, number],
});
const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
/** Payment Service is drawn the same way in both lanes. */
const payment = node("Payment Service", "shield", "charges you");

export const syncCompareWorkflow = makeMap({
  manual: true,
  title: "Synchronous and asynchronous on one food order",
  tallBelow: 480,
  begin: "One food order, the same Payment Service, two ways to call it.",
  nodes: {
    sync: lane("Synchronous"),
    async: lane("Asynchronous"),
    broker: { title: "Order Queue · RabbitMQ / Kafka", short: "RabbitMQ / Kafka", body: { type: "group", of: [] }, show: [0, 3] },
    s0: node("Your App", "phone", "you order"),
    s1: node("Order Service", "service", "takes order"),
    s2: payment,
    a0: node("Your App", "phone", "you order"),
    a1: node("Order Service", "service", "takes order"),
    pq: queue("Payment Queue"),
    rq: queue("Result Queue", true),
    eq: queue("Email Queue"),
    kq: queue("Kitchen Queue"),
    p1: payment,
    es: node("Email Service", "service", "sends receipt"),
    ks: node("Kitchen Service", "service", "starts cooking"),
  },
  places: {
    wide: {
      sync: box(-16, 0, 872, 122),
      s0: box(0, 36, 150, 72),
      s1: box(200, 36, 164, 72),
      s2: box(660, 36, 180, 72),
      async: box(-16, 134, 872, 440),
      broker: box(392, 164, 256, 402),
      a0: box(0, 232, 150, 72),
      a1: box(200, 232, 164, 72),
      pq: box(410, 190, 220, 88),
      rq: box(410, 284, 220, 88),
      eq: box(410, 378, 220, 88),
      kq: box(410, 472, 220, 88),
      p1: box(660, 190, 180, 72),
      es: box(660, 386, 180, 72),
      ks: box(660, 480, 180, 72),
    },
    tall: {
      sync: box(-8, 0, 500, 128),
      s0: box(0, 42, 108, 76),
      s1: box(116, 42, 182, 76),
      s2: box(306, 42, 178, 76),
      async: box(-8, 140, 500, 476),
      broker: box(142, 176, 172, 432),
      a0: box(0, 208, 140, 76),
      a1: box(0, 374, 140, 76),
      pq: box(146, 204, 164, 94),
      rq: box(146, 304, 164, 94),
      eq: box(146, 404, 164, 94),
      kq: box(146, 504, 164, 94),
      p1: box(316, 204, 168, 76),
      es: box(316, 413, 168, 76),
      ks: box(316, 513, 168, 76),
    },
  },
  links: ["s0>s1", "s1>s2", "a0>a1", "a1>pq", "pq>p1", "p1>rq", "rq>a1", "a1>eq", "a1>kq", "eq>es", "kq>ks"],
  trips,
  levels: [
    {
      name: "Side by side",
      short: "Both",
      text: "Both lanes play together.",
      parts: [],
      sections: [
        {
          title: "Synchronous",
          lines: [
            "You call, then wait for the answer.",
            "Food order: Order Service asks Payment Service to charge you. Your screen waits for paid or declined.",
          ],
        },
        {
          title: "Asynchronous",
          lines: [
            "You send a message and move on. The result comes later.",
            "Food order: you see payment pending, then get a push. Email and Kitchen follow.",
            "Real apps often keep payment synchronous.",
          ],
        },
        {
          title: "How they differ",
          lines: [
            "Waiting: sync for the result, async for the handover.",
            "Coupling: sync needs both up; async needs the queue.",
            "Failure: sync errors reach you; async retries.",
            "Use: sync for answers now, async if it can wait.",
          ],
        },
      ],
    },
  ],
});
