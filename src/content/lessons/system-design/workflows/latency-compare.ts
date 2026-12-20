import type { RaceWaitSpec } from "@/components/workflow/mapTypes";

/*
 * Latency and throughput side by side: one food delivery kitchen through the same four moments. Top lane times ONE order,
 * bottom lane counts ALL orders. A worker spends 6 s on an order (2 s own work + 4 s payment). All numbers are illustrative.
 */
export const latencyCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  manual: true,
  title: "One food delivery kitchen, measured two ways",
  lanes: [
    { name: "Latency", what: "Stopwatch: how long ONE order takes" },
    { name: "Throughput", what: "Counter: how many orders finish a minute" },
  ],
  steps: [
    {
      name: "One order",
      bubble: { title: "One order, calm kitchen", parts: [{ label: "Latency", text: "No line. The order goes straight through." }, { label: "Throughput", text: "10 orders come, 10 get done." }] },
      lanes: [
        {
          lines: [],
          meter: { kind: "watch", value: 6, unit: "seconds", share: 6 / 60, note: "2 s order + 4 s payment" },
          say: "No line. The order goes straight through.",
        },
        {
          lines: [],
          meter: { kind: "count", value: 10, unit: "a minute", share: 10 / 40, note: "2 workers, can do 20" },
          say: "10 orders come, 10 get done.",
        },
      ],
    },
    {
      name: "More load",
      bubble: { title: "When more orders come", parts: [{ label: "Latency", text: "A line builds, so your wait grows." }, { label: "Throughput", text: "Stuck at 20. That is all 2 workers can do." }] },
      lanes: [
        {
          lines: [],
          meter: { kind: "watch", value: 36, unit: "seconds", share: 36 / 60, note: "30 s in line + 6 s work" },
          say: "A line builds, so your wait grows.",
        },
        {
          lines: [],
          meter: { kind: "count", value: 20, unit: "a minute", share: 20 / 40, note: "30 come, 10 left in line" },
          say: "Stuck at 20. That is all 2 workers can do.",
        },
      ],
    },
    {
      name: "Add workers",
      bubble: { title: "What more workers change", parts: [{ label: "Latency", text: "The wait is gone. The work still takes 6 s." }, { label: "Throughput", text: "Up from 20. All 30 get done." }] },
      differs: "They split here",
      lanes: [
        {
          lines: [],
          meter: { kind: "watch", value: 6, unit: "seconds", share: 6 / 60, note: "4 workers, no line" },
          say: "The wait is gone. The work still takes 6 s.",
        },
        {
          lines: [],
          meter: { kind: "count", value: 30, unit: "a minute", share: 30 / 40, note: "4 workers, can do 40" },
          say: "Up from 20. All 30 get done.",
        },
      ],
    },
    {
      name: "Result",
      bubble: { title: "What each one costs", parts: [{ label: "Latency", text: "Cost: to go below 6 s, make the work faster." }, { label: "Throughput", text: "Cost: 2 more workers to pay for." }] },
      lanes: [
        {
          lines: [],
          meter: { kind: "watch", value: 6, unit: "seconds", share: 6 / 60, note: "best with this work" },
          say: "Cost: to go below 6 s, make the work faster.",
        },
        {
          lines: [],
          meter: { kind: "count", value: 30, unit: "a minute", share: 30 / 40, note: "room for 40" },
          say: "Cost: 2 more workers to pay for.",
        },
      ],
    },
  ],
  sections: [
    {
      title: "Latency",
      lines: ["Time for ONE order, start to end.", "Food app: you tap Place order, and 6 s later it is paid."],
    },
    {
      title: "Throughput",
      lines: ["How many orders finish in a given time.", "Food app: Order Service finishes 30 orders a minute."],
    },
    {
      title: "How they differ",
      lines: [
        "Unit: seconds, against orders a minute.",
        "More workers raise throughput. They do not make one order faster.",
        "Too much load: a line forms and latency rises.",
      ],
    },
  ],
};
