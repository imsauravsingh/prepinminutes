import type { QueueWaitSpec } from "@/components/workflow/queueRules";

/*
 * Asynchronous as a live scene: tap Pay, get "pending" at once, then watch the queue hold, retry and park messages while the
 * learner makes Payment Service healthy, slow or down. All timings are illustrative.
 */
export const syncQueueScene: QueueWaitSpec = {
  kind: "queue-wait",
  title: "Asynchronous work: paying through a queue",
  heading: "Asynchronous",
  actors: [
    { name: "Your App" },
    { name: "Order Service", does: "queues the job" },
    { name: "Payment Service", does: "takes oldest first" },
  ],
  queues: { jobs: "Payment Queue", results: "Result Queue", dead: "Dead-Letter Queue" },
  pay: "₹300",
  ids: ["#7", "#8", "#9"],
  times: { hop: 0.3, gap: 1, charge: 1, slow: 4, fail: 0.5, pauses: [1, 1.5] },
  backAt: 3,
  choices: {
    health: { ok: "OK", slow: "Slow", down: "Down" },
    healthLabel: "Payment Service is",
    outageLabel: "Outage lasts",
    short: "Short",
    long: "Long",
  },
  then: ["email", "kitchen"],
  idle: {
    title: "Tap Pay and watch the queue",
    text: "First choose how Payment Service behaves. Then tap Pay in the app.",
  },
  say: {
    send: { title: "Your App sends Pay", text: "Order Service will not call Payment. It will leave a message." },
    queued: { title: "The message is queued", text: "Order #7 waits safely in Payment Queue until a worker takes it." },
    pending: { title: "Pending, at once", text: "Your app is free now. The payment happens later." },
    more: { title: "More orders arrive", text: "Other customers are not blocked. Their messages line up behind yours." },
    take: { title: "A worker takes #7", text: "Payment Service takes the oldest message and charges the card." },
    slow: { title: "Payment is slow", text: "Only the queue gets longer. Nobody is stuck on a spinner." },
    fail: { title: "The charge failed", text: "The bank link is down. The worker sends no ack, so the message is not lost." },
    retry: { title: "Retry from the queue", text: "After a pause the same message is delivered again." },
    dead: { title: "Moved to Dead-Letter", text: "Three tries failed. The message is set aside and the team gets an alert." },
    paid: { title: "Paid: result queued", text: "Payment puts a paid event on Result Queue." },
    told: { title: "The result arrives later", text: "Order Service reads the event and pushes it to your app." },
  },
  outcomes: {
    paid: {
      screen: "Order confirmed",
      order: "Paid",
      title: "Pending, then confirmed",
      why: [
        "The answer came a little later, and you did not have to wait for it.",
        "A queue adds steps. If the user needs the answer now, a sync call is simpler.",
      ],
    },
    paidLate: {
      screen: "Order confirmed",
      order: "Paid",
      title: "Slow worker, long queue",
      why: [
        "All orders were paid, only later. The queue absorbed the delay.",
        "If the queue keeps growing, add more workers. Alert on its length.",
      ],
    },
    recovered: {
      screen: "Order confirmed",
      order: "Paid",
      title: "The retry fixed it",
      why: [
        "The outage ended before the last try. No order was lost.",
        "A message can be delivered twice, so charge with an idempotency key.",
      ],
    },
    dead: {
      screen: "Payment delayed",
      order: "In dead-letter",
      title: "Parked, not lost",
      why: [
        "After repeated failures the messages wait in the dead-letter queue. No card was charged.",
        "Someone must replay or cancel them, and tell the user. Nothing does that by itself.",
      ],
    },
  },
  about: {
    title: "Asynchronous means",
    text: "The caller hands over a message and carries on. The work is done later.",
  },
  tools: ["Queue: RabbitMQ, Kafka, SQS", "Dead-letter: SQS DLQ, RabbitMQ DLX", "Key: Idempotency-Key header"],
};
