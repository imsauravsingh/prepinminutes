import { clamp, inOut, ramp, SIM } from "./timing";
import type { WorkflowEvent, WorkflowLesson } from "./types";

export const WORKERS = 3;
const GATE_ROOM = 3;
const IN_QUEUE = 4;

/** Everything that happens to one task, as times in seconds. */
export type Trip = {
  id: string;
  topic: string;
  alert: boolean;
  worker: number;
  queued: number;
  pick: number;
  start: number;
  /** Share of the work already done when it starts, thanks to what was saved before. */
  head: number;
  passes: { start: number; end: number; ok: boolean }[];
  done: number;
  leave: number;
  arrive: number;
  review: number;
  approved: number;
  shipped: number;
  saved: number;
};
export type Said = {
  t: number;
  text: string;
  worker?: number;
  urgent?: boolean;
  /** Happens inside the loop, so it belongs to the close-up story. */ inLoop?: boolean;
};
export type Run = {
  trips: Trip[];
  gate: Trip[];
  alerts: { raised: number; queued: number; fixed: number }[];
  said: Said[];
  end: number;
};

/** The whole run, worked out in advance. The same lesson always gives the same run, so any moment can be drawn directly. */
export function buildRun(spec: WorkflowLesson): Run {
  const trips: Trip[] = [];
  const gate: Trip[] = [];
  const said: Said[] = [{ t: 0, text: spec.say.begin }];
  const alerts: (Run["alerts"][number] & { name: string; trip?: Trip })[] = [];
  const say = (t: number, event: WorkflowEvent, trip?: Trip) =>
    said.push({
      t,
      text: spec.say[event].replace("{task}", trip?.id ?? ""),
      worker: trip?.worker,
      urgent: event === "alert" || event === "alertQueued",
      inLoop: ["pick", "headStart", "retry", "pass"].includes(event),
    });

  const todo = [...spec.tasks];
  const queue: { name: string; queued: number; alert: boolean }[] = [];
  const busy: (Trip | undefined)[] = Array(WORKERS).fill(undefined);
  const ready = [0.5, 0.1, 0.9];
  let gateFree = 0;
  const total = spec.tasks.length + spec.alerts.length;

  for (let tick = 0; tick < 20000; tick++) {
    const t = Math.round(tick * 5) / 100;
    while (todo.length && queue.filter((q) => !q.alert).length < IN_QUEUE)
      queue.push({ name: todo.shift()!, queued: tick ? t : -1, alert: false });

    const shipped = trips.filter((x) => x.shipped <= t).length;
    const next = alerts.length;
    if (next < spec.alerts.length && shipped >= 5 + next * 9) {
      alerts.push({ name: spec.alerts[next], raised: t, queued: t + SIM.alert, fixed: Infinity });
      say(t, "alert");
    }
    for (const a of alerts)
      if (a.queued <= t && a.queued > t - 0.05) {
        queue.unshift({ name: a.name, queued: t, alert: true });
        say(t, "alertQueued");
      }

    for (let k = 0; k < WORKERS; k++) {
      const trip = busy[k];
      if (trip && trip.done <= t && gate.filter((g) => g.approved > t).length < GATE_ROOM) {
        trip.leave = t;
        trip.arrive = t + SIM.toGate;
        gate.push(trip);
        busy[k] = undefined;
        ready[k] = t + SIM.shift;
      } else if (!trip && ready[k] <= t && queue.length) {
        const { name, queued, alert } = queue.shift()!;
        const [id, topic = ""] = name.split(" · ");
        const known = trips.filter((x) => x.saved <= t).length;
        const n = trips.length;
        const count = alert ? 2 : known < 2 ? 3 : known < 7 ? 2 : [1, 2, 1, 1][n % 4];
        const start = t + SIM.pick;
        const head = Math.min(0.6, known * 0.05);
        const length = SIM.pass * (1 - 0.35 * head) * [1, 1.08, 0.94, 1.03, 0.97][n % 5];
        const passes = Array.from({ length: count }, (_, i) => ({
          start: start + i * length,
          end: start + (i + 1) * length,
          ok: i === count - 1,
        }));
        const later = Infinity;
        const made: Trip = {
          id,
          topic,
          alert,
          worker: k,
          queued,
          pick: t,
          start,
          head,
          passes,
          done: start + count * length,
          leave: later,
          arrive: later,
          review: later,
          approved: later,
          shipped: later,
          saved: later,
        };
        trips.push(made);
        busy[k] = made;
        say(start, head >= 0.1 ? "headStart" : "pick", made);
        for (const p of passes) say(p.end, p.ok ? "pass" : "retry", made);
      }
    }

    const waiting = gate.find((g) => g.approved > t);
    if (waiting && waiting.review === Infinity && waiting.arrive <= t && gateFree <= t) {
      waiting.review = t;
      waiting.approved = t + SIM.review;
      waiting.shipped = waiting.approved + SIM.ship;
      waiting.saved = waiting.approved + SIM.save;
      gateFree = waiting.approved + 0.15;
      say(t, "review", waiting);
      say(waiting.approved, "approve", waiting);
      say(waiting.shipped, "live", waiting);
      say(waiting.saved, "save", waiting);
      if (waiting.alert) alerts.find((a) => a.fixed === Infinity)!.fixed = waiting.shipped;
    }
    if (trips.length === total && trips.every((x) => x.saved <= t)) break;
  }
  said.sort((a, b) => a.t - b.t);
  return {
    trips,
    gate,
    alerts: alerts.map(({ raised, queued, fixed }) => ({ raised, queued, fixed })),
    said,
    end: Math.max(...trips.map((x) => x.saved)) + 3,
  };
}

/** The status lines to show, spaced so each can be read. With a worker, only that worker's story is told. */
export function storyOf(run: Run, worker?: number): Said[] {
  const out: Said[] = [];
  // A worker picks up its next task about a second after the last one passed, and both lines matter up close.
  const gap = worker === undefined ? SIM.say : 0.9;
  for (const s of run.said) {
    if (worker !== undefined && s.t > 0 && !(s.inLoop && s.worker === worker)) continue;
    const last = out.at(-1);
    if (!last || s.t - last.t >= gap) out.push(s);
    else if (s.urgent && !last.urgent && out.length > 1) out[out.length - 1] = s;
  }
  return out;
}

const inside = (t: number, from: number, to: number) => ramp(t, from, SIM.shift) * (1 - ramp(t, to, SIM.shift));

/** Place in the queue. It slides between whole numbers while cards ahead come and go. */
export function queueRank(run: Run, trip: Trip, t: number): number {
  let rank = 0;
  for (const x of run.trips) {
    if (x === trip) break;
    if (x.pick > t - SIM.shift && x.queued <= t) rank += inside(t, x.queued, x.pick);
  }
  return rank;
}

export function gateRank(run: Run, trip: Trip, t: number): number {
  let rank = 0;
  for (const x of run.gate) {
    if (x === trip) break;
    rank += 1 - ramp(t, x.approved, SIM.shift);
  }
  return rank;
}

export type Mark = "wait" | "ok" | "bad";
export type WorkerState = {
  trip?: Trip;
  state: "idle" | "working" | "waiting";
  step: number;
  /** Place on the loop in turns: 0 is the first step, 1/3 the second, 2/3 the third. */
  turn: number;
  pass: number;
  progress: number;
  marks: [Mark, Mark, Mark];
  /** 1 right after a check fails or passes, fading to 0. */
  failed: number;
  passed: number;
};

export function workerAt(run: Run, k: number, t: number): WorkerState {
  const trip = run.trips.find((x) => x.worker === k && x.pick <= t && x.leave > t);
  const idle: WorkerState = {
    state: "idle",
    step: -1,
    turn: 0,
    pass: 0,
    progress: 0,
    marks: ["wait", "wait", "wait"],
    failed: 0,
    passed: 0,
  };
  // Until it arrives, the task is still a card on its way here.
  if (!trip || t < trip.start) return idle;
  if (t >= trip.done)
    return {
      ...idle,
      trip,
      state: "waiting",
      turn: 2 / 3,
      pass: trip.passes.length - 1,
      progress: 1,
      marks: ["ok", "ok", "ok"],
      passed: clamp(1 - (t - trip.done) / 0.9),
    };

  const pass = trip.passes.findIndex((p) => t < p.end);
  const { start, end } = trip.passes[pass];
  const along = clamp((t - start) / (end - start)) * 3;
  const step = Math.min(2, Math.floor(along));
  const part = along - step;
  const last = pass === trip.passes.length - 1;
  // The token rests at its step, then runs to the next one. After the last passing check it stays.
  const move = last && step === 2 ? 0 : inOut(clamp((part - SIM.rest) / (1 - SIM.rest)));
  const left = trip.passes.length - 1 - pass;
  const bad = [left >= 2, left >= 2, left >= 1];
  const verdict = (i: number): Mark => (bad[i] ? "bad" : "ok");
  const before: Mark[] = pass > 0 ? [left >= 1 ? "bad" : "ok", left >= 1 ? "bad" : "ok", "bad"] : ["wait", "wait", "wait"];
  const marks = [0, 1, 2].map((i) => (step < 2 ? before[i] : part > 0.14 * (i + 1) ? verdict(i) : "wait")) as [Mark, Mark, Mark];
  const since = pass > 0 ? t - start : Infinity;
  const known = !last && step === 2 && part > 0.46;
  return {
    trip,
    state: "working",
    step,
    turn: (step + move) / 3,
    pass,
    progress: trip.head + (1 - trip.head) * clamp((t - trip.start) / (trip.done - trip.start)),
    marks,
    failed: known ? 1 : clamp(1 - since / 0.5),
    passed: 0,
  };
}
