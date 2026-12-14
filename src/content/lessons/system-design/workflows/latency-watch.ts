import type { OrderWatchSpec } from "@/components/workflow/orderRules";

/* Latency as a live scene: a stopwatch follows one order. All numbers are illustrative. */
export const latencyWatchScene: OrderWatchSpec = {
  kind: "order-watch",
  title: "Time one food order",
  heading: "Latency",
  kitchen: { own: 2, quiet: 10, rush: 30 },
  idle: { title: "Tap Place order", text: "The stopwatch times your order only. It is lunch rush with 2 workers." },
  about: { title: "Latency means", text: "The time one request takes, from start to answer. Waiting in line counts." },
  tools: ["Measure it as p50 and p95, not only the average", "Tracing shows where the time went: OpenTelemetry"],
};
