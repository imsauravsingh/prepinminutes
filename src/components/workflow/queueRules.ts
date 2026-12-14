/*
 * QueueWait: a producer hands a message to a queue and answers at once; one worker takes messages oldest first, retries a
 * failed one and parks it in a dead-letter queue after the last try. Plain numbers in, a timeline out. QueueWait.tsx draws it.
 */
import type { Beat, Health, Message, Said, Span } from "./sceneTypes";

export type QueueChoices = { health: Health; long: boolean };
export type QueueOutcome = "paid" | "paidLate" | "recovered" | "dead";
export type QueueLine = "send" | "queued" | "pending" | "more" | "take" | "slow" | "fail" | "retry" | "dead" | "paid" | "told";

export type QueueWaitSpec = {
  kind: "queue-wait";
  title: string;
  heading: string;
  /** Caller, producer, worker. */
  actors: [{ name: string }, { name: string; does: string }, { name: string; does: string }];
  queues: { jobs: string; results: string; dead: string };
  pay: string;
  /** The learner's message first; the others are other customers. */
  ids: string[];
  /** `pauses` sit between tries, so there are `pauses.length + 1` tries. */
  times: { hop: number; gap: number; charge: number; slow: number; fail: number; pauses: number[] };
  /** A short outage ends at this time. */
  backAt: number;
  choices: { health: Record<Health, string>; healthLabel: string; outageLabel: string; short: string; long: string };
  /** Jobs the producer hands on once a message is done. */
  then: string[];
  idle: Said;
  say: Record<QueueLine, Said>;
  outcomes: Record<QueueOutcome, { screen: string; order: string; title: string; why: string[] }>;
  about: Said;
  tools: string[];
};

/** When a message sits in one of the three queues. */
export type Held = { box: "jobs" | "results" | "dead"; id: string; from: number; to: number };
export type QueueRun = {
  messages: Message[];
  spans: Span[];
  beats: Beat[];
  held: Held[];
  /** Every time the worker tries a message. */
  tries: { id: string; n: number; from: number; to: number; ok: boolean }[];
  /** When the caller hears "pending", and when the learner's message is finished or parked. */
  pending: number;
  settled: number;
  outcome: QueueOutcome;
  end: number;
};

const r = (n: number) => Math.round(n * 100) / 100;
/** Chain places: caller 0, producer 1, queues 2, worker 3. */
export function runQueue(spec: QueueWaitSpec, c: QueueChoices): QueueRun {
  const { hop, gap, charge, slow, fail, pauses } = spec.times;
  const messages: Message[] = [];
  const spans: Span[] = [];
  const beats: Beat[] = [];
  const held: Held[] = [];
  const tries: QueueRun["tries"] = [];
  const say = (t: number, line: QueueLine) => beats.push({ t: r(t), line, ...spec.say[line] });
  const send = (from: number, to: number, start: number, label: string, bad?: boolean) =>
    messages.push({ from, to, start: r(start), end: r(start + hop), label, bad });
  const span = (row: number, from: number, to: number, kind: Span["kind"], bad?: boolean) =>
    spans.push({ row, from: r(from), to: r(to), kind, bad });

  // The learner's order: in, onto the queue, and "pending" back at once.
  const [mine] = spec.ids;
  const queued = r(2 * hop + 0.1);
  const pending = r(queued + hop);
  say(0, "send");
  send(0, 1, 0, "pay");
  span(1, hop, hop + 0.1, "work");
  send(1, 2, hop + 0.1, mine);
  say(queued, "queued");
  send(1, 0, queued, "pending");
  say(pending, "pending");
  span(0, 0, pending, "wait");

  const arrivals = spec.ids.map((id, i) => ({ id, at: i ? r(i * gap + hop) : queued }));
  arrivals.slice(1).forEach((a) => {
    send(1, 2, a.at - hop, a.id);
    span(1, a.at - hop - 0.1, a.at - hop, "work");
  });
  say(arrivals[1].at, "more");

  let free = 0;
  let settled = 0;
  let outcome: QueueOutcome = "paid";
  arrivals.forEach(({ id, at }, i) => {
    let waiting = at;
    let start = Math.max(free, at);
    for (let n = 1; ; n++) {
      held.push({ box: "jobs", id, from: waiting, to: r(start) });
      if (i === 0) span(2, waiting, start, "wait");
      send(2, 3, start, id);
      const arrive = start + hop;
      const failing = c.health === "down" && (c.long || arrive < spec.backAt);
      const takes = failing ? fail : c.health === "slow" ? slow : charge;
      const done = r(arrive + takes);
      span(3, arrive, done, "work", failing);
      tries.push({ id, n, from: r(arrive), to: done, ok: !failing });
      if (i === 0) say(arrive, n > 1 ? "retry" : c.health === "slow" ? "slow" : "take");
      if (!failing) {
        send(3, 2, done, "paid");
        held.push({ box: "results", id, from: r(done + hop), to: r(done + 2 * hop) });
        send(2, 1, done + 2 * hop, "paid");
        span(1, done + 3 * hop, done + 3 * hop + 0.1, "work");
        if (i === 0) {
          say(done, "paid");
          settled = r(done + 4 * hop);
          send(1, 0, done + 3 * hop, "paid");
          say(settled, "told");
          outcome = c.health === "slow" ? "paidLate" : n > 1 ? "recovered" : "paid";
        }
        free = done;
        return;
      }
      if (i === 0) say(done, "fail");
      if (n > pauses.length) {
        send(3, 2, done, id, true);
        held.push({ box: "dead", id, from: r(done + hop), to: Infinity });
        if (i === 0) {
          settled = r(done + hop);
          say(settled, "dead");
          outcome = "dead";
        }
        free = done;
        return;
      }
      // no ack: the message goes back and waits out the pause
      send(3, 2, done, "no ack", true);
      span(3, done, done + pauses[n - 1], "pause");
      waiting = r(done + hop);
      start = r(done + pauses[n - 1]);
    }
  });
  // What the caller does after "pending": free to use the app until the answer comes.
  const last = Math.max(free + 4 * hop, ...held.map((h) => (h.box === "dead" ? h.from : h.to)));
  span(0, pending, (outcome as QueueOutcome) === "dead" ? last : settled, "pause");
  const end = r(last + 0.4);
  beats.push({ t: r(last), line: "end", title: spec.outcomes[outcome].screen, text: spec.outcomes[outcome].why[0] });
  beats.sort((a, b) => a.t - b.t);
  return { messages, spans, beats, held, tries, pending, settled, outcome, end };
}
