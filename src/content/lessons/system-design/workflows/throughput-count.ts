import type { OrderCountSpec } from "@/components/workflow/orderRules";

/* Throughput as a live scene: count the orders that finish in one minute. All numbers are illustrative. */
export const throughputCountScene: OrderCountSpec = {
  kind: "order-count",
  title: "Count one minute of food orders",
  heading: "Throughput",
  kitchen: { own: 2, quiet: 10, rush: 30 },
  pay: 4,
  arrivals: [10, 30, 60],
  workers: [2, 4, 8],
  idle: { title: "Tap Start the minute", text: "30 orders will arrive. 2 workers, 6 s for each order." },
  about: { title: "Throughput means", text: "How many requests finish in a given time, such as orders a minute." },
  tools: ["Add workers, or instances behind a load balancer", "Payment Service must take that many calls at once"],
};
