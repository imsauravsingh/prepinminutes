import type { CallWaitSpec } from "@/components/workflow/callRules";

/*
 * Synchronous as a live scene: tap Pay and watch every caller wait. The learner chooses a healthy, slow or down Payment
 * Service, a timeout, a retry and an idempotency key. All timings are illustrative.
 */
export const syncCallWorkflow: CallWaitSpec = {
  kind: "call-wait",
  title: "A synchronous call: paying for a food order",
  heading: "Synchronous",
  actors: [
    { name: "Your App" },
    { name: "Order Service", does: "takes your order" },
    { name: "Payment Service", does: "charges your card" },
  ],
  pay: "₹300",
  times: { hop: 0.3, before: 0.3, after: 0.2, charge: 1, slow: 8, timeout: 3, pause: 1 },
  backAt: 1.5,
  choices: { health: { ok: "OK", slow: "Slow", down: "Down briefly" } },
  labels: {
    health: "Payment Service is",
    timeout: "Timeout",
    retry: "Retry once",
    key: "Same order key",
    charged: "Card charged",
    card: ["no", "once", "twice"],
    second: "Payment, 2nd charge",
  },
  about: {
    title: "Synchronous means",
    text: "The caller sends a request and waits. It goes on only after the answer, or after it gives up.",
  },
  idle: {
    title: "Tap Pay and watch who waits",
    text: "First choose how Payment Service behaves. Then tap Pay in the app.",
  },
  say: {
    send: { title: "Your App waits", text: "The app sends Pay. It cannot finish the order until an answer comes." },
    work: { title: "Order Service works", text: "It checks your order. You are still waiting." },
    call: { title: "Order Service waits too", text: "It calls Payment and stops here. Now two callers are waiting." },
    charge: { title: "Payment charges the card", text: "Only this service is working. Both callers wait for it." },
    slow: { title: "Payment is very slow", text: "The delay travels back up. A slow Payment makes your app slow." },
    refused: { title: "Payment is down", text: "Nothing is listening, so the call fails fast. No money moved." },
    timeout: {
      title: "Timeout: stop waiting",
      text: "Order Service gives up after 3 s. This does not prove that the payment failed.",
    },
    pause: { title: "Wait, then retry", text: "A short pause gives Payment time to recover." },
    retry: { title: "Second try", text: "Order Service calls again. The user is still waiting." },
    sameKey: {
      title: "Same key: no new charge",
      text: "Payment has seen this order id. It answers: already in progress.",
    },
    noKey: { title: "No key: a second charge starts", text: "Payment thinks this is a new payment. It charges again." },
    reply: { title: "The answer comes back", text: "Each caller unblocks in turn: Order Service first, then your app." },
    lateCharge: { title: "Card charged late", text: "Payment finished after the caller had stopped listening." },
    secondCharge: { title: "Charged twice", text: "The second charge also finished. You paid two times." },
  },
  outcomes: {
    paid: {
      screen: "Order placed",
      order: "Placed",
      title: "Simple and clear",
      why: [
        "The app knows the result at once. That is why payment is often a sync call.",
        "Your wait is the total of every step behind the call.",
      ],
    },
    recovered: {
      screen: "Order placed",
      order: "Placed",
      title: "The retry hid the outage",
      why: [
        "The first call never ran, so one retry worked. You only waited a little longer.",
        "You cannot always know that the first call never ran. So always send the same order key.",
      ],
    },
    paidLate: {
      screen: "Order placed",
      order: "Placed",
      title: "No timeout: a long hang",
      why: [
        "It worked, but you stared at a spinner for many seconds.",
        "Order Service held a worker the whole time. Many slow calls can use up all workers.",
      ],
    },
    failed: {
      screen: "Payment failed",
      order: "Not paid",
      title: "A clear failure",
      why: [
        "No money moved, so the app can safely say: please try again.",
        "Turn Retry on to hide a short outage from the user.",
      ],
    },
    checking: {
      screen: "Checking payment",
      order: "Unknown",
      title: "A timeout means: not sure",
      why: [
        "Do not say it failed. Payment may still charge the card.",
        "Ask Payment for the status of this order, then update the app.",
      ],
    },
    checkingKey: {
      screen: "Checking payment",
      order: "Unknown",
      title: "Retry was safe, not helpful",
      why: [
        "The key stopped a double charge, but you waited even longer.",
        "Retrying a slow service adds load. Retry once or twice, with a pause.",
      ],
    },
    twice: {
      screen: "Checking payment",
      order: "Unknown",
      title: "Double charge",
      why: [
        "A retry without an idempotency key can charge you twice.",
        "Send the same key on every try. Payment then charges only once.",
      ],
    },
  },
  tools: ["Timeout: HTTP timeout, gRPC deadline", "Retry and circuit breaker: Resilience4j", "Key: Idempotency-Key header"],
};
