import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";
import { syncCallWorkflow } from "./workflows/sync-call";
import { syncCompareWorkflow } from "./workflows/sync-compare";
import { syncQueueScene } from "./workflows/sync-queue";

/*
 * Synchronous vs Asynchronous Communication (FND026). Who waits, and what that does to a system.
 * Steps: 1 overview (compare + two live scenes + infographic) · 2 columns comparison · 3 flip recap.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});


/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="86" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 47}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1
          ? `<path d="M${i * 115 + 93} 34h20m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>`
          : ""),
    )
    .join("")}</svg>`;

type Chips = [label: string, tip: string][];
/** "What it does" and "how well" for one of the two. */
const lists = (
  tint: "blue" | "pink",
  name: string,
  title: string,
  lead: string,
  does: { words: string[]; chips: Chips },
  well: { words: string[]; chips: Chips },
): InfographicSpec["panels"][number] => ({
  kind: "split",
  tint,
  kicker: `${name} IN TWO LISTS`,
  title,
  lead,
  sides: [
    {
      label: "FUNCTIONAL",
      title: `What ${name} does`,
      sub: "The jobs it takes on.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "NON-FUNCTIONAL",
      title: "How well it does it",
      sub: "The quality you get, and what it costs.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const SYNC_ASYNC_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "sync-vs-async-communication",
  title: "Synchronous vs Asynchronous Communication",
  panels: [
    lists(
      "blue",
      "SYNC",
      "Synchronous: ask, then wait",
      "Paying for your food order. Tap any chip.",
      {
        words: ["ask", "wait", "answer"],
        chips: [
          ["Sends a request", "Order service asks Payment to charge ₹300."],
          ["Waits", "Nothing moves on until Payment answers or a timeout fires."],
          ["Returns the result", "Paid or declined, straight back to the caller."],
        ],
      },
      {
        words: ["simple", "tied"],
        chips: [
          ["Easy to follow", "One request, one answer, one place to see the error."],
          ["Both must be up", "If Payment is down, this order cannot finish now."],
          ["Waits add up", "Your wait includes every service behind the call."],
          ["Needs a timeout", "Without one, a hung service holds its callers."],
        ],
      },
    ),
    lists(
      "pink",
      "ASYNC",
      "Asynchronous: hand over, move on",
      "The confirmation email and the kitchen ticket.",
      {
        words: ["send", "queue", "work"],
        chips: [
          ["Sends a message", "Order service writes “order 7 paid” to a queue."],
          ["Replies early", "The app shows Order placed once the queue has the message."],
          ["Works later", "A worker sends the email and the kitchen ticket."],
        ],
      },
      {
        words: ["fast", "loose", "later"],
        chips: [
          ["Survives outages", "Messages wait while the worker is down."],
          ["Absorbs spikes", "A dinner rush fills the queue, not your screen."],
          ["Delay", "For a while the email is not sent yet."],
          ["Repeats", "A message can arrive twice, so the job must be safe to repeat."],
          ["More to run", "A queue, retries, a dead-letter queue and alerts."],
        ],
      },
    ),
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN TO USE, WHEN NOT",
      title: "Which one, where?",
      columns: [
        {
          title: "Use it",
          tint: "blue",
          items: [
            { place: "Paying for the order", pick: "Sync", why: "You need yes or no before the food is made." },
            { place: "Login or search", pick: "Sync", why: "The screen is waiting for the answer." },
            { place: "Email and kitchen ticket", pick: "Async", why: "They can follow a few seconds later." },
            { place: "Video processing, reports", pick: "Async", why: "Too slow to keep a request open." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "A long chain of calls", pick: "Not all sync", why: "One slow service stalls every caller." },
            { place: "A result needed now", pick: "Not a queue alone", why: "The caller still needs a way to get the answer." },
            { place: "A call that may hang", pick: "Sync needs a timeout", why: "A timeout does not say if the work happened." },
            { place: "A charge sent twice", pick: "Retry is not enough", why: "Use one order id so it happens only once." },
          ],
        },
      ],
    },
  ],
};

export const syncAsyncLesson: Lesson = {
  slug: "sync-vs-async-communication",
  title: "Synchronous vs Asynchronous Communication",
  subtitle: "Who waits for the answer, and what that does to speed, failures and design.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Say the difference in one sentence: who waits",
    "Explain what a queue buys between two services",
    "Compare the two: waiting, coupling, failures and consistency",
    "Name the costs of async and why consumers must be idempotent",
  ],
  steps: [
    base({
      short: "Watch all",
      tag: "PROBLEM",
      title: "Watch sync and async work",
      text: ["Order food. Payment makes you wait. The email and kitchen ticket go on a queue. Watch each one."],
      overview: {
        tone: "light",
        title: "Sync or async: do you wait for the answer?",
        context:
          "You order food. You must know if the payment worked, so you wait. The email and kitchen ticket can follow, so they go on a queue.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", map: syncCompareWorkflow },
          { name: "Synchronous", what: "Call and wait: tap Pay, then break Payment.", scene: syncCallWorkflow },
          { name: "Asynchronous", what: "Send and move on: queue, retry, dead-letter.", scene: syncQueueScene },
        ],
        infographic: SYNC_ASYNC_INFOGRAPHIC,
      },
      learned: 2,
    }),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "Sync vs async, side by side",
      text: [
        "Async buys a short wait and loose coupling. It pays for them in complexity.",
        "Press <b>Next</b> to compare them one row at a time.",
      ],
      board: {
        mode: "columns",
        prompt: "Synchronous vs asynchronous",
        compare: {
          rows: ["Caller's wait", "Coupling", "When a part fails", "Consistency", "Debugging", "Complexity"],
          reveal: true,
          guided: true,
          notes: [
            "Sync: the caller waits for the whole chain. Async: the caller waits only for the acknowledgement.",
            "Sync: both sides must be up now. Async: the producer only needs the broker; the worker can be down.",
            "Sync: the error comes straight back to the caller. Async: the failure happens later, away from the user, so you need retries and alerts.",
            "Sync: when the call returns, the work is done. Async: for a while the system is behind; the data becomes right eventually.",
            "Sync: one request, one stack trace. Async: the work is spread over time and services, so you need ids and tracing to follow it.",
            "Sync: simple to build and reason about. Async: needs a broker, retries, duplicate handling and a way to show progress.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Sync</b>: simple and immediate; the caller waits and failures spread up the chain.",
              "<b>Async</b>: fast reply and loose coupling; costs eventual consistency, harder debugging and duplicate handling.",
              "<b>Choose</b> by what the caller needs: the answer now, or just to know the work was accepted.",
            ],
          },
        },
        columns: [
          { id: "sync", label: "Synchronous" },
          { id: "async", label: "Asynchronous" },
        ],
        cards: [
          { id: "s1", text: "Waits for the whole chain", col: "sync", tone: "warn" },
          { id: "s2", text: "Tight: both up at once", col: "sync", tone: "warn" },
          { id: "s3", text: "Error returns at once, but spreads", col: "sync" },
          { id: "s4", text: "Immediate: done on return", col: "sync", tone: "good" },
          { id: "s5", text: "Easy: one request, one trace", col: "sync", tone: "good" },
          { id: "s6", text: "Simple", col: "sync", tone: "good" },
          { id: "a1", text: "Waits for the ack only", col: "async", tone: "good" },
          { id: "a2", text: "Loose: the broker sits between", col: "async", tone: "good" },
          { id: "a3", text: "Hidden: retries and alerts needed", col: "async", tone: "warn" },
          { id: "a4", text: "Eventual: briefly behind", col: "async", tone: "warn" },
          { id: "a5", text: "Hard: follow an id across services", col: "async", tone: "warn" },
          { id: "a6", text: "Higher: broker, retries, duplicates", col: "async", tone: "warn" },
        ],
      },
      learned: 3,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Costs of async, and the answer",
      text: ["Async is not free. Say the costs before the interviewer asks.", "Try to answer each card before you turn it."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "dup",
            text: "A message is delivered twice",
            sub: "duplicates",
            back: "Delivery is at-least-once, so it happens. Consumers must be idempotent: handling a message twice gives the same result, for example by checking an id before charging.",
          },
          {
            id: "order",
            text: "Messages arrive out of order",
            sub: "ordering",
            back: "Retries and parallel workers can reorder work. Design so order does not matter, or carry a sequence number.",
          },
          {
            id: "eventual",
            text: "The data is briefly behind",
            sub: "eventual consistency",
            back: "Right after the ack the work is not done yet. Other readers may see old data for a while.",
          },
          {
            id: "debug",
            text: "A job fails far from the user",
            sub: "debugging",
            back: "There is no single stack trace. Pass a correlation id through every message and log it.",
          },
          {
            id: "user",
            text: "What does the user see?",
            sub: "feedback",
            back: "Say the work is in progress: show “processing”, give a job id, and offer polling, a callback or a push when it finishes.",
          },
          {
            id: "myth",
            text: "Is async always faster?",
            sub: "misconception",
            back: "No. The caller waits less; the total work is the same. Use it when the caller does not need the result now.",
          },
          {
            id: "say",
            text: "The 60-second answer",
            sub: "say it",
            back: "Sync when the user needs the result now, with a timeout. Async when the work is slow or can wait: queue it, show pending, tell the user later. Costs: duplicates, ordering and harder debugging, so make consumers idempotent.",
          },
        ],
      },
      learned: 4,
    }),
  ],
};
