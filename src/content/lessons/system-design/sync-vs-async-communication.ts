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

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;

const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${tone !== "info" ? ` class="rp-out-${tone}"` : ""}>${right}</code></div>`;

const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;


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
      "Sync (Synchronous): ask, then wait",
      "Paying for your food order. Tap any chip.",
      {
        words: ["ask", "wait", "answer"],
        chips: [
          [
            "Sends a request",
            "Order service sends an HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call) request asking Payment to charge ₹300.",
          ],
          ["Waits", "Nothing moves on until Payment answers or a timeout fires."],
          ["Returns the result", "Paid or declined comes straight back to the caller through the API (Application Programming Interface)."],
        ],
      },
      {
        words: ["simple", "tied"],
        chips: [
          ["Easy to follow", "One request, one answer, and one stack trace to see the error."],
          ["Both must be up", "If Payment is down, this order cannot finish right now."],
          ["Waits add up", "Every downstream call adds to your caller wait and p99 (99th percentile latency)."],
          ["Needs a timeout", "Without a timeout, one hung service freezes every caller waiting on it."],
        ],
      },
    ),
    lists(
      "pink",
      "ASYNC",
      "Async (Asynchronous): hand over, move on",
      "The confirmation email and the kitchen ticket.",
      {
        words: ["send", "queue", "work"],
        chips: [
          ["Sends a message", "Order service writes “order 7 paid” to a FIFO (First In, First Out) message queue."],
          ["Replies early", "The broker sends an ACK (Acknowledge) right away, so the app shows Order placed immediately."],
          ["Works later", "A background worker picks up the job to send the email and the kitchen ticket."],
        ],
      },
      {
        words: ["fast", "loose", "later"],
        chips: [
          ["Survives outages", "Messages wait safely in the queue while the worker is down."],
          ["Absorbs spikes", "A dinner rush fills the queue instead of overwhelming your API (Application Programming Interface)."],
          ["Delay", "For a few seconds, the confirmation email is not sent yet."],
          ["Repeats", "A message can arrive twice, so the worker must be idempotent (safe to repeat)."],
          ["More to run", "You operate a queue, retries, a DLQ (Dead-Letter Queue), and alerts."],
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
            { place: "Paying for the order", pick: "Sync (Synchronous)", why: "You need yes or no before the food is made." },
            { place: "Login or search", pick: "Sync (Synchronous)", why: "The screen is waiting for the answer." },
            { place: "Email and kitchen ticket", pick: "Async (Asynchronous)", why: "They can follow a few seconds later." },
            { place: "Video processing, reports", pick: "Async (Asynchronous)", why: "Too slow to keep an HTTP (Hypertext Transfer Protocol) request open." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "A long chain of calls", pick: "Not all Sync (Synchronous)", why: "One slow service stalls every caller and spikes p99 (99th percentile latency)." },
            { place: "A result needed now", pick: "Not a queue alone", why: "The caller still needs a way to get the answer." },
            { place: "A call that may hang", pick: "Sync (Synchronous) needs a timeout", why: "A timeout stops waiting, but does not say if the work happened." },
            { place: "A charge sent twice", pick: "Retry is not enough", why: "Use one idempotency order identifier so the charge happens only once." },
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
    "Explain Sync (Synchronous) vs Async (Asynchronous) in one sentence: who waits for the answer",
    "Describe how a message queue decouples two services and absorbs traffic spikes",
    "Compare waiting time, coupling, failures, consistency, and p99 (99th percentile latency)",
    "Name the real costs of Async (Asynchronous) systems and why consumers must be idempotent",
  ],
  steps: [
    base({
      short: "Watch all",
      tag: "PROBLEM",
      title: "Watch Sync (Synchronous) and Async (Asynchronous) work",
      text: [
        rpPill("CORE RULE · WHO WAITS?", "info"),
        rpFlow("Sync (Synchronous): Call and wait", "Answer now", "warn"),
        rpFlow("Async (Asynchronous): Queue and ACK (Acknowledge)", "Work runs later", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "A <b>phone call</b> vs a <b>text message</b>. On a phone call — Sync (Synchronous) — you stay on the line doing nothing else until the other person answers. With a text message — Async (Asynchronous) — you hit send, get a delivered checkmark, and move on with your day.",
        ),
        rpCard(
          "what",
          "What you are watching here",
          "You order food on an app. Charging your card uses a Sync (Synchronous) HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call) API (Application Programming Interface) call because the app must know yes or no right now. Sending the email and kitchen ticket uses an Async (Asynchronous) FIFO (First In, First Out) queue so your screen does not freeze.",
        ),
        rpCard(
          "why",
          "Try breaking Payment in the stage",
          "Switch between <b>Compare</b>, <b>Synchronous</b>, and <b>Asynchronous</b> on the left. Make Payment slow or down to see how Sync (Synchronous) stalls the caller while Async (Asynchronous) returns an ACK (Acknowledge) right away and parks failed jobs in a DLQ (Dead-Letter Queue).",
        ),
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Food order: Sync (Synchronous) pay vs Async (Asynchronous) follow-up",
        subtitle: "How one user tap combines both patterns safely.",
        chain: ["App", "Sync Pay API", "Queue (ACK)", "Worker", "DLQ"],
        items: [
          {
            badge: "1",
            label: "Sync (Synchronous) payment call",
            detail: "Order service calls Payment over HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call) and waits for paid or declined.",
            tone: "warn",
          },
          {
            badge: "2",
            label: "Timeout protects the caller",
            detail: "If Payment hangs, a strict timeout stops your API (Application Programming Interface) threads from piling up and wrecking p99 (99th percentile latency).",
            tone: "bad",
          },
          {
            badge: "3",
            label: "Async (Asynchronous) handoff",
            detail: "Once paid, Order service pushes the job to a FIFO (First In, First Out) queue and receives an instant ACK (Acknowledge).",
            tone: "ok",
          },
          {
            badge: "4",
            label: "Background worker + DLQ (Dead-Letter Queue)",
            detail: "Workers send the receipt email and kitchen ticket later. Repeated failures move to a DLQ (Dead-Letter Queue) for safe replay.",
            tone: "info",
          },
        ],
      },
      overview: {
        tone: "light",
        title: "Sync (Synchronous) or Async (Asynchronous): do you wait for the answer?",
        context:
          "You order food. You must know if the payment worked, so you wait on a Sync (Synchronous) call. The email and kitchen ticket can follow seconds later, so they go on an Async (Asynchronous) queue.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Both side by side, at once.", map: syncCompareWorkflow },
          { name: "Synchronous", what: "Call and wait: tap Pay, then break Payment.", scene: syncCallWorkflow },
          { name: "Asynchronous", what: "Send and move on: queue, retry, DLQ (Dead-Letter Queue).", scene: syncQueueScene },
        ],
        infographic: SYNC_ASYNC_INFOGRAPHIC,
      },
      learned: 2,
    }),
    base({
      short: "Compare",
      tag: "TECHNIQUE",
      title: "Sync (Synchronous) vs Async (Asynchronous), side by side",
      text: [
        rpPill("TRADE-OFF MATRIX · 6 AXES", "info"),
        rpFlow("Sync (Synchronous)", "Simple code · tighter coupling", "warn"),
        rpFlow("Async (Asynchronous)", "Fast ACK (Acknowledge) · higher ops cost", "ok"),
        rpCard(
          "tip",
          "Think of it like…",
          "Waiting at the <b>coffee counter</b> vs taking a <b>table buzzer</b>. Waiting at the counter is simple — you know right away if the espresso machine broke. A table buzzer frees you immediately, but now the cafe needs a ticket rack, buzzers, and a way to handle lost orders.",
        ),
        rpCard(
          "good",
          "What Async (Asynchronous) buys you",
          "Lower caller wait time, smoother p99 (99th percentile latency), and loose coupling so a slow worker does not break your user-facing SLA (Service Level Agreement).",
        ),
        rpCard(
          "bad",
          "What Async (Asynchronous) costs you",
          "Eventual consistency, duplicate deliveries, harder tracing across services, and extra moving parts: a broker, retries, and a DLQ (Dead-Letter Queue).",
        ),
        rpCard(
          "what",
          "How to use this table",
          "Press <b>Next point</b> above the stage to reveal one comparison row at a time and read the interviewer note beneath it.",
        ),
      ],
      flowOverview: {
        buttonLabel: "Decision checklist",
        title: "How to choose Sync (Synchronous) vs Async (Asynchronous)",
        subtitle: "Ask these four questions in a system design interview.",
        chain: ["Need answer now?", "Timeout budget", "Spike risk", "Idempotency"],
        items: [
          {
            badge: "1",
            label: "Does the screen need the result right now?",
            detail: "Login, search, and payment confirmation need an immediate answer — pick Sync (Synchronous) HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call).",
            tone: "warn",
          },
          {
            badge: "2",
            label: "Can the job finish a few seconds later?",
            detail: "Emails, kitchen tickets, thumbnails, and reports can run in the background — pick Async (Asynchronous) with a fast ACK (Acknowledge).",
            tone: "ok",
          },
          {
            badge: "3",
            label: "Could traffic spikes overwhelm a downstream service?",
            detail: "A FIFO (First In, First Out) queue absorbs bursts so downstream workers process at a steady pace without breaking your SLA (Service Level Agreement).",
            tone: "info",
          },
          {
            badge: "4",
            label: "What happens when a request times out or retries?",
            detail: "Always pair Sync (Synchronous) retries with an idempotency key, and pair Async (Asynchronous) consumers with a DLQ (Dead-Letter Queue).",
            tone: "bad",
          },
        ],
      },
      board: {
        mode: "columns",
        prompt: "Synchronous vs asynchronous",
        compare: {
          rows: ["Caller's wait", "Coupling", "When a part fails", "Consistency", "Debugging", "Complexity"],
          reveal: true,
          guided: true,
          notes: [
            "Sync (Synchronous): the caller waits for the whole chain, so slow dependencies hurt p99 (99th percentile latency). Async (Asynchronous): the caller waits only for the broker ACK (Acknowledge).",
            "Sync (Synchronous): both sides must be up right now. Async (Asynchronous): the producer only needs the broker; the worker can be down or restarting.",
            "Sync (Synchronous): the error comes straight back to the caller. Async (Asynchronous): failures happen later away from the user, so you need retries, a DLQ (Dead-Letter Queue), and alerts.",
            "Sync (Synchronous): when the API (Application Programming Interface) returns, the work is done. Async (Asynchronous): for a brief window the system is behind; data becomes right eventually.",
            "Sync (Synchronous): one request, one stack trace. Async (Asynchronous): work spreads across time and services, so you pass correlation identifiers and use distributed tracing.",
            "Sync (Synchronous): simple to build and reason about. Async (Asynchronous): needs a broker, retries, duplicate handling, a DLQ (Dead-Letter Queue), and a way to show progress.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Sync (Synchronous)</b>: simple and immediate; the caller waits and failures spread up the chain.",
              "<b>Async (Asynchronous)</b>: fast ACK (Acknowledge) and loose coupling; costs eventual consistency, harder debugging, and duplicate handling.",
              "<b>Choose</b> by what the caller needs: the answer right now to meet your SLA (Service Level Agreement), or just confirmation that the work was accepted.",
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
          { id: "s6", text: "Simple to build and run", col: "sync", tone: "good" },
          { id: "a1", text: "Waits for ACK (Acknowledge) only", col: "async", tone: "good" },
          { id: "a2", text: "Loose: the broker sits between", col: "async", tone: "good" },
          { id: "a3", text: "Hidden: retries, DLQ (Dead-Letter Queue), alerts", col: "async", tone: "warn" },
          { id: "a4", text: "Eventual: briefly behind", col: "async", tone: "warn" },
          { id: "a5", text: "Hard: trace an identifier across services", col: "async", tone: "warn" },
          { id: "a6", text: "Higher: broker, retries, duplicates", col: "async", tone: "warn" },
        ],
      },
      learned: 3,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Costs of Async (Asynchronous), and the interview answer",
      text: [
        rpPill("INTERVIEW READY · 7 CARDS", "ok"),
        rpFlow("At-least-once delivery", "Make every consumer idempotent", "warn"),
        rpCard(
          "tip",
          "Think of it like…",
          "Mailing a <b>bank cheque</b> twice by mistake. If the bank checks the cheque number first, the second copy is safely ignored. That is <b>idempotency</b> — processing the same message twice produces the exact same result.",
        ),
        rpCard(
          "bad",
          "Top trap freshers fall into",
          "Saying <b>“Async (Asynchronous) is always faster.”</b> It is not! Total work takes the same time — only the caller’s wait shrinks because the API (Application Programming Interface) replies right after the queue ACK (Acknowledge).",
        ),
        rpCard(
          "good",
          "60-second interview script",
          "<b>1.</b> Pick Sync (Synchronous) with a strict timeout when the user needs the answer now. <b>2.</b> Pick Async (Asynchronous) when work is slow or bursty: queue it, return pending, and notify later. <b>3.</b> Call out trade-offs proactively: duplicates (idempotency), ordering, eventual consistency, correlation identifiers, and a DLQ (Dead-Letter Queue).",
        ),
        rpCard(
          "what",
          "Practice before flipping",
          "Tap each card on the left and say your answer out loud before turning it over.",
        ),
      ],
      flowOverview: {
        buttonLabel: "60-sec answer guide",
        title: "Interview answer blueprint: Sync (Synchronous) vs Async (Asynchronous)",
        subtitle: "Four beats that cover both the happy path and production failures.",
        chain: ["Define", "Pick rule", "Name costs", "Safeguards"],
        items: [
          {
            badge: "1",
            label: "Define by who waits",
            detail: "Sync (Synchronous) blocks the caller until the work finishes; Async (Asynchronous) hands the job to a queue, gets an ACK (Acknowledge), and moves on.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Give the concrete split",
            detail: "Keep payment, login, and search Sync (Synchronous) over HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call); move emails, analytics, and video jobs Async (Asynchronous).",
            tone: "ok",
          },
          {
            badge: "3",
            label: "Call out the real costs",
            detail: "Sync (Synchronous) risks cascading failures and worse p99 (99th percentile latency); Async (Asynchronous) adds eventual consistency, out-of-order messages, and harder debugging.",
            tone: "warn",
          },
          {
            badge: "4",
            label: "Close with production safeguards",
            detail: "Use strict timeouts + idempotency keys on Sync (Synchronous) retries, and idempotent consumers + retries + a DLQ (Dead-Letter Queue) on Async (Asynchronous) workers.",
            tone: "bad",
          },
        ],
      },
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "dup",
            text: "A message is delivered twice",
            sub: "duplicates",
            back: "Queue delivery is usually at-least-once, so duplicates happen. Consumers must be idempotent: handling the same message twice gives the same result, for example by checking an order identifier before charging.",
          },
          {
            id: "order",
            text: "Messages arrive out of order",
            sub: "ordering",
            back: "Retries and parallel workers can reorder jobs even with a FIFO (First In, First Out) queue. Design so order does not matter, or carry a sequence number per entity.",
          },
          {
            id: "eventual",
            text: "The data is briefly behind",
            sub: "eventual consistency",
            back: "Right after the broker ACK (Acknowledge), the background work is not finished yet. Other readers may see older data for a short window.",
          },
          {
            id: "debug",
            text: "A job fails far from the user",
            sub: "debugging",
            back: "There is no single stack trace. Pass a correlation identifier through every message, log it across workers, and route repeated failures to a DLQ (Dead-Letter Queue).",
          },
          {
            id: "user",
            text: "What does the user see?",
            sub: "feedback",
            back: "Tell the user the work is in progress: show “processing”, return a job identifier, and use polling, a webhook callback, or a push notification when it finishes.",
          },
          {
            id: "myth",
            text: "Is Async (Asynchronous) always faster?",
            sub: "misconception",
            back: "No. The caller waits less and p99 (99th percentile latency) drops, but total work is the same. Use it when the caller does not need the final result right now.",
          },
          {
            id: "say",
            text: "The 60-second answer",
            sub: "say it",
            back: "Use Sync (Synchronous) over HTTP (Hypertext Transfer Protocol) or RPC (Remote Procedure Call) when the user needs the result now, always with a timeout. Use Async (Asynchronous) when work is slow or bursty: queue it, return pending after ACK (Acknowledge), and notify later. Name the costs: duplicates, ordering, eventual consistency, harder debugging, and a DLQ (Dead-Letter Queue) — and make consumers idempotent.",
          },
        ],
      },
      learned: 4,
    }),
  ],
};
