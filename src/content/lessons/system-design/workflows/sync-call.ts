import { at, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * Synchronous at four levels: paying for a food order. A normal payment, a slow one that hits the timeout while other orders
 * pile up, and a crashed one that is retried with the same order id. All timings are illustrative.
 */
const HOP = { travel: 0.6 };
const HOLD = { travel: 0 };
const busy = (n: number): Step[3] => ({ ...HOP, add: { order: { count: n } } });
const wait = (s: number): Step[3] => ({ ...HOLD, set: { wait: { count: s } } });

/** Another order that arrives while Payment is slow, and waits for it too. */
const queued = (start: number, label: string, stay: number): MapTrip =>
  trip(
    start,
    label,
    "another order",
    [
      ["app", 0.1],
      ["order", 0.3, undefined, busy(1)],
      ["pay", stay, undefined, HOP],
      ["order", 0.3, undefined, { ...busy(-1), tone: "bad" }],
      ["app", 0.5, undefined, HOP],
    ],
    [0, 3],
  );

const trips: MapTrip[] = [
  trip(0.4, "₹300", "normal payment", [
    ["app", 0.1],
    ["order", 0.9, "Order 1: you tap Pay. The app now waits.", busy(1)],
    ["pay", 1.4, "Order service calls Payment and waits for the answer.", { ...HOP, set: { wait: { count: 1 } } }],
    ["order", 0.8, "After 1 s Payment says: paid.", { ...busy(-1), label: "paid", tone: "ok" }],
    ["app", 1, "Only now does the app show: order placed.", { ...HOP, mark: "ok" }],
  ]),
  trip(7, "₹450", "slow payment", [
    ["app", 0.1],
    ["order", 0.8, "Order 2: Payment has become slow today.", { ...busy(1), set: { wait: { count: 0 } } }],
    [
      "pay",
      1.3,
      "You wait. The app can do nothing else.",
      { ...HOP, set: { pay: { status: "slow", text: "slow" }, wait: { count: 1 } } },
    ],
    ["pay", 1.3, "2 s. Still waiting.", wait(2)],
    ["pay", 1.3, "3 s: the timeout. Order service stops waiting.", wait(3)],
    [
      "order",
      1.6,
      "A timeout does not prove the payment failed. Check before charging.",
      { ...busy(-1), tone: "bad", label: "timeout", mark: "bad" },
    ],
    ["app", 1.4, "You see: we are still checking your payment.", HOP],
  ]),
  queued(8.6, "#3", 3.4),
  queued(9.6, "#4", 3.4),
  trip(18, "₹200", "crashed payment", [
    ["app", 0.1],
    [
      "order",
      0.9,
      "Order 5: Payment has crashed.",
      { ...busy(1), set: { wait: { count: 0 }, pay: { status: "down", text: "down" } } },
    ],
    ["pay", 1.3, "The call fails at once: nothing answers.", { ...HOP, mark: "bad" }],
    [
      "order",
      1.6,
      "Wait a moment, then retry with the same order id.",
      { ...HOP, tone: "bad", label: "retry", set: { retry: { note: "attempt 2" } } },
    ],
    [
      "pay",
      1.4,
      "Payment is back. The same id stops a double charge.",
      { ...HOP, set: { pay: { status: "up", text: "" } }, mark: "ok" },
    ],
    ["order", 0.8, undefined, { ...busy(-1), tone: "ok", label: "paid" }],
    ["app", 1, "Order placed. You waited for every step.", { ...HOP, mark: "ok" }],
  ]),
];

export const syncCallWorkflow = makeMap({
  title: "A synchronous call: paying for a food order",
  heading: "Synchronous",
  begin: "You tap Pay. Someone has to wait for the answer.",
  nodes: {
    app: { title: "Your App", icon: "phone", body: { type: "fact", text: "the caller" }, show: [0, 3] },
    order: { title: "Order Service", icon: "service", body: { type: "pool", size: 3 }, show: [0, 3] },
    pay: { title: "Payment Service", icon: "service", body: { type: "fact", text: "charges card" }, show: [0, 3] },
    wait: { title: "You wait", icon: "timer", body: { type: "gauge", max: 4, unit: "s", warn: 2 }, show: [1, 3] },
    limit: { title: "Timeout", icon: "timer", body: { type: "fact", text: "stop at 3 s" }, show: [2, 3] },
    retry: { title: "Retry", icon: "route", body: { type: "fact", text: "same order id" }, show: [3, 3] },
  },
  wide: ["app|wait", "order|limit", "pay|retry"],
  tall: ["app wait", "order limit", "pay retry"],
  gaps: [90, 50],
  links: ["app>order", "order>pay", "wait~app", "limit~order", "retry~pay"],
  trips,
  events: [
    at(14, "", { set: { pay: { status: "up", text: "" } } }),
    at(28, "Done: a sync call gives an answer now, but it ties you to the other service."),
  ],
  levels: [
    {
      name: "Call and wait",
      short: "Call",
      text: "The caller sends a request and waits until the answer comes back.",
      parts: [
        { at: "app", name: "Your App", text: "Sends Pay, then waits.", down: "You cannot order.", tool: "Mobile or web app." },
        {
          at: "order",
          name: "Order Service",
          text: "Calls Payment and waits.",
          down: "No new orders.",
          tool: "Spring Boot, Node.js.",
        },
        {
          at: "pay",
          name: "Payment Service",
          text: "Charges you. Says paid or declined.",
          down: "The caller is stuck too.",
          tool: "Razorpay or Stripe behind it.",
        },
      ],
    },
    {
      name: "Waiting time",
      short: "Wait",
      adds: "Time the wait",
      text: "Your wait includes every service behind the call. A slow one makes you slow.",
      parts: [
        {
          at: "wait",
          name: "You wait",
          text: "Time from tap to answer.",
          down: "Grows with each slow service.",
          tool: "Prometheus, Datadog.",
        },
        {
          at: "order",
          name: "Held threads",
          text: "One per waiting order.",
          down: "All busy: new orders queue.",
          tool: "Thread or connection pool.",
        },
      ],
    },
    {
      name: "Slow service",
      short: "Slow",
      adds: "Add a timeout",
      text: "Always set a timeout. It turns a long hang into a quick, clear failure.",
      parts: [
        {
          at: "limit",
          name: "Timeout",
          text: "Stop waiting after 3 s.",
          down: "Without it, calls hang.",
          tool: "HTTP timeout, gRPC deadline.",
        },
        {
          at: "pay",
          name: "Slow Payment Service",
          text: "Answers too late.",
          down: "It may still charge you.",
          tool: "Circuit breaker: Resilience4j.",
        },
      ],
    },
    {
      name: "Down and retry",
      short: "Retry",
      adds: "Add a retry",
      text: "A short outage can be retried. Send the same order id so the card is charged only once.",
      parts: [
        {
          at: "retry",
          name: "Retry",
          text: "Try again after a pause.",
          down: "Too many retries add load.",
          tool: "Resilience4j, gRPC retry.",
        },
        {
          at: "pay",
          name: "Idempotency key",
          text: "Same order id, one charge.",
          down: "Without it: double charge.",
          tool: "Idempotency-Key header.",
        },
        {
          at: "order",
          name: "Give up",
          text: "Retries failed: stay unpaid.",
          down: "You try again later.",
          tool: "Order status in PostgreSQL.",
        },
      ],
    },
  ],
});
