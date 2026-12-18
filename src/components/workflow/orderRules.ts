/*
 * One order, or one minute of orders, through App → Order Service (workers) → Payment Service. The same kitchen behind both:
 * a worker is busy for the whole order, payment included. Orders arrive evenly. Plain numbers in, a timeline out.
 * OrderWatch.tsx and OrderCount.tsx draw it.
 */
import type { Beat, Said, SceneRun, Span } from "./sceneTypes";

export type Kitchen = {
  /** Seconds a worker spends before it calls Payment. */
  own: number;
  /** Orders arriving each minute: in a quiet time and at the lunch rush. */
  quiet: number;
  rush: number;
};

/** The kitchen after one minute of `arrive` orders a minute. `busy` is Little's law: done each minute × minutes each. */
export function kitchen(own: number, pay: number, workers: number, arrive: number) {
  const work = own + pay;
  const capacity = (workers * 60) / work;
  const done = Math.min(arrive, capacity);
  const ahead = arrive - done;
  const wait = (ahead / capacity) * 60;
  return { work, capacity, done, ahead, wait, total: wait + work, busy: (done * work) / 60 };
}

export type OrderWatchSpec = {
  kind: "order-watch";
  title: string;
  heading: string;
  kitchen: Kitchen;
  idle: Said;
  about: Said;
  tools: string[];
};
export type WatchChoices = { rush: boolean; workers: number; pay: number };

export function runWatch(spec: OrderWatchSpec, c: WatchChoices) {
  const { own, quiet, rush } = spec.kitchen;
  const k = kitchen(own, c.pay, c.workers, c.rush ? rush : quiet);
  const { wait, total, ahead } = k;
  const spans: Span[] = [];
  const beats: Beat[] = [];
  const say = (t: number, title: string, text: string) => beats.push({ t, title, text, line: title });
  if (wait) spans.push({ row: 0, from: 0, to: wait, kind: "wait", bad: true });
  spans.push({ row: 1, from: wait, to: wait + own, kind: "work" });
  spans.push({ row: 1, from: wait + own, to: total, kind: "wait" });
  spans.push({ row: 2, from: wait + own, to: total, kind: "work" });
  say(0, "The stopwatch starts", "You tap Place order. We follow only your order.");
  if (wait) say(0.1, `${ahead} orders are ahead of you`, "All workers are busy. You wait, and nothing is being done for you.");
  say(wait || 0.1, "A worker takes your order", `It spends ${own} s on it.`);
  say(wait + own, "Payment Service charges you", `The worker waits ${c.pay} s for the answer.`);
  say(total, `Stopwatch stops: ${total} s`, `Latency is this whole time: ${wait} s in line + ${k.work} s of work.`);
  beats.sort((a, b) => a.t - b.t);
  const run: SceneRun = { messages: [], spans, beats, end: total + 0.4 };
  return { ...k, run };
}

export type OrderCountSpec = {
  kind: "order-count";
  title: string;
  heading: string;
  kitchen: Kitchen;
  pay: number;
  arrivals: number[];
  workers: number[];
  idle: Said;
  about: Said;
  tools: string[];
};
export type CountChoices = { arrive: number; workers: number };

/** One minute of a kitchen that is already working. */
export function runCount(spec: OrderCountSpec, c: CountChoices) {
  const k = kitchen(spec.kitchen.own, spec.pay, c.workers, c.arrive);
  const spans: Span[] = [{ row: 0, from: 0, to: 60, kind: "work" }];
  if (k.ahead) spans.push({ row: 1, from: 60 / k.ahead, to: 60, kind: "wait", bad: true });
  const beats: Beat[] = [];
  const say = (t: number, title: string, text: string) => beats.push({ t, title, text, line: title });
  say(0, "The minute starts", `${c.arrive} orders will arrive, ${c.workers} workers take them. Watch the counter.`);
  say(
    20,
    k.ahead ? "A line is building" : "The workers keep up",
    k.ahead ? `Orders arrive faster than ${k.done} a minute can leave.` : "Each order finds a free worker. Nothing piles up.",
  );
  say(40, "Count, do not time", "Throughput is how many finish, not how long each one took.");
  say(
    60,
    `${k.done} orders finished`,
    k.ahead
      ? `That is the limit: ${c.workers} workers × ${60 / k.work} a minute. ${k.ahead} are still in line.`
      : k.capacity > k.done
        ? `All that arrived. The kitchen could do ${k.capacity}, but only ${c.arrive} came.`
        : "All that arrived, with every worker busy.",
  );
  const run: SceneRun = { messages: [], spans, beats, end: 60 };
  /** What has happened by second `t` of the minute. */
  const at = (t: number) => {
    const finished = Math.floor((k.done * t) / 60 + 1e-9);
    return { finished, line: Math.floor((c.arrive * t) / 60 + 1e-9) - finished };
  };
  return { ...k, run, at };
}
