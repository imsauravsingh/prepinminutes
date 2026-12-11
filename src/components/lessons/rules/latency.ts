import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Latency vs Throughput rules (PrepFlow with Configuration).
 * Values: traffic (req/s arriving), serviceMs (time one worker spends on one request), workers (1-8),
 * mode (hidden): "little" = step 2, latency is the time per request and in flight = rate x latency;
 * "queue" = step 3, a simplified single-queue model where waiting time grows with utilisation.
 *
 * SIMPLIFIED, ILLUSTRATIVE MODEL (one aggregate queue, M/M/1-style approximation, not a measurement):
 *   capacity = workers x 1000 / serviceMs, utilisation = traffic / capacity,
 *   average time in system W = serviceMs / (1 - utilisation),
 *   p50 = 0.69 x W and p95 = 3.0 x W (response time roughly exponential).
 * From 99% utilisation, or above capacity, the service is "overloaded": throughput is capped at capacity,
 * the queue keeps growing and latency is drawn at a ceiling (CEILING_MS).
 */

export const OVERLOAD_AT = 0.99;
export const CEILING_MS = 5000;
export const P50_FACTOR = 0.69;
export const P95_FACTOR = 3.0;

/** A number, or a numeric string (choice controls hold their option value as text). */
const n = (v: ConfigValues[string] | undefined, d: number) => {
  const x = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof x === "number" && Number.isFinite(x) ? x : d;
};
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
const metric = (text: string, t?: Tone): [string, Tone?] => (t ? [text, t] : [text]);
const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${Math.round(x)} ms`);

export interface LatencyModel {
  mode: "little" | "queue";
  traffic: number;
  serviceMs: number;
  workers: number;
  /** Requests per second the workers can finish. */
  capacity: number;
  utilisation: number;
  overloaded: boolean;
  /** Requests finished per second. */
  throughput: number;
  /** Average time in system (ms). */
  avg: number;
  p50: number;
  p95: number;
  /** Requests being worked on or waiting (Little's Law: throughput x avg time). */
  inFlight: number;
  /** Little mode: workers needed to hold the in-flight requests. */
  needed: number;
}

export function model(values: ConfigValues): LatencyModel {
  const mode = values.mode === "little" ? "little" : "queue";
  const traffic = Math.max(0, n(values.traffic, 100));
  const serviceMs = Math.max(1, n(values.serviceMs, 20));
  const workers = Math.max(1, Math.min(8, Math.round(n(values.workers, 4))));
  const capacity = (workers * 1000) / serviceMs;
  const utilisation = traffic / capacity;
  if (mode === "little") {
    const inFlight = (traffic * serviceMs) / 1000;
    return {
      mode,
      traffic,
      serviceMs,
      workers,
      capacity,
      utilisation,
      overloaded: false,
      throughput: Math.min(traffic, capacity),
      avg: serviceMs,
      p50: serviceMs,
      p95: serviceMs,
      inFlight,
      needed: Math.max(1, Math.ceil(inFlight - 1e-9)),
    };
  }
  const overloaded = utilisation >= OVERLOAD_AT;
  const throughput = overloaded ? capacity : traffic;
  const avg = overloaded ? CEILING_MS : Math.min(CEILING_MS, serviceMs / (1 - utilisation));
  return {
    mode,
    traffic,
    serviceMs,
    workers,
    capacity,
    utilisation,
    overloaded,
    throughput,
    avg,
    p50: Math.min(CEILING_MS, P50_FACTOR * avg),
    p95: Math.min(CEILING_MS, P95_FACTOR * avg),
    inFlight: (throughput * avg) / 1000,
    needed: workers,
  };
}

const pct = (u: number) => `${Math.round(u * 1000) / 10}%`.replace(".0%", "%");
const flightText = (x: number) => (Number.isInteger(Math.round(x * 10) / 10) ? `${Math.round(x)}.0` : x.toFixed(1));
/** Tone of latency relative to the time one request takes alone. */
const latencyTone = (m: LatencyModel): Tone =>
  m.overloaded ? "bad" : m.avg <= 1.5 * m.serviceMs ? "good" : m.avg <= 3 * m.serviceMs ? "warn" : "bad";

function summary(m: LatencyModel): string {
  if (m.mode === "little") {
    const calc = `${fmt(m.traffic)} req/s × ${m.serviceMs} ms = ${flightText(m.inFlight)} in flight`;
    if (m.workers < m.inFlight - 1e-9)
      return `${calc} · ${m.workers} workers: not enough, need ${m.needed}. Requests will queue.`;
    if (Math.abs(m.workers - m.inFlight) < 1e-9) return `${calc} · ${m.workers} workers: just enough, no spare room.`;
    return `${calc} · ${m.workers} workers: enough, with spare room.`;
  }
  const head = `utilisation ${pct(Math.min(1, m.utilisation))}`;
  if (m.overloaded)
    return `OVERLOADED: ${fmt(m.traffic)} req/s arrive but only ${fmt(m.capacity)} can finish. Throughput is capped at ${fmt(m.capacity)}, the queue keeps growing and latency climbs without limit (shown at ${ms(CEILING_MS)}+).`;
  const rule =
    m.utilisation > 0.9
      ? "far too hot"
      : m.utilisation > 0.7
        ? "above the 60-70% target"
        : m.utilisation <= 0.5
          ? "plenty of headroom"
          : "still some headroom";
  return `${head} (${rule}) · throughput ${fmt(m.throughput)} req/s · avg ${ms(m.avg)} · p50 ${ms(m.p50)} · p95 ${ms(m.p95)}`;
}

export const latencyRules: RulesModule<Record<string, never>> = {
  initRuntime() {
    return {};
  },

  isIdle() {
    return true;
  },

  resolve(step, values) {
    const m = model(values);
    const view: LessonStep = structuredClone(step);
    const little = m.mode === "little";

    const state: Record<string, NodeState> = { users: "ok" };
    state.server = m.overloaded || m.utilisation > 0.9 ? "busy" : "ok";
    view.state = state;
    view.meters = { server: Math.min(100, Math.round(m.utilisation * 100)) };
    view.captions = {
      users: `${fmt(m.traffic)} req/s`,
      server: little ? `${m.workers} workers` : `${m.workers} workers × ${m.serviceMs} ms`,
    };
    view.badges = m.overloaded ? { server: { text: "overloaded: queue growing", tone: "bad", icon: "warn" } } : {};
    const depth = m.overloaded
      ? 8
      : m.utilisation < 0.05
        ? 0
        : Math.min(8, Math.ceil((m.utilisation * m.utilisation) / (1 - m.utilisation)));
    view.queues = { queue: depth };

    const slow = m.overloaded || m.utilisation > 0.9;
    const dots = Math.min(6, Math.max(1, Math.ceil(m.traffic / 40)));
    const flows: LessonFlow[] = little
      ? [{ from: "users", to: "server", kind: m.workers < m.inFlight ? "slow" : "request", count: dots, speed: 0.4 }]
      : [
          { from: "users", to: "queue", kind: slow ? "slow" : "request", count: dots, speed: slow ? 0.25 : 0.4 },
          {
            from: "queue",
            to: "server",
            kind: slow ? "slow" : "request",
            count: Math.max(1, Math.min(4, Math.round(dots / 2))),
            speed: 0.4,
          },
        ];
    view.flows = flows;

    view.metrics = {
      thr: metric(fmt(m.throughput), m.overloaded ? "bad" : undefined),
      flight: little
        ? metric(flightText(m.inFlight), m.workers >= m.inFlight - 1e-9 ? "good" : "bad")
        : m.overloaded
          ? metric("growing", "bad")
          : metric(flightText(m.inFlight)),
      avg: [m.overloaded ? `${ms(CEILING_MS)}+` : ms(m.avg), little && m.workers < m.inFlight - 1e-9 ? "warn" : latencyTone(m)],
      p95: little ? ["n/a"] : [m.overloaded ? `${ms(CEILING_MS)}+` : ms(m.p95), latencyTone(m)],
    };
    return { view, summary: summary(m) };
  },

  disabled() {
    return {};
  },

  onChange(id, prev, next) {
    const a = model(prev);
    const b = model(next);
    const log: LogLine[] = [];
    if (b.mode === "little") {
      log.push({ kind: "mod", text: `In flight = ${fmt(b.traffic)} req/s × ${b.serviceMs} ms = ${flightText(b.inFlight)}` });
    } else if (id === "workers") {
      log.push({
        kind: "mod",
        text: `Capacity ${fmt(a.capacity)} → ${fmt(b.capacity)} req/s; utilisation ${pct(Math.min(1, a.utilisation))} → ${pct(Math.min(1, b.utilisation))}. One request still takes ${b.serviceMs} ms alone.`,
      });
    } else if (id === "serviceMs") {
      log.push({
        kind: "mod",
        text: `Each request now takes ${b.serviceMs} ms: capacity ${fmt(a.capacity)} → ${fmt(b.capacity)} req/s`,
      });
    } else {
      log.push({
        kind: "mod",
        text: b.overloaded
          ? `${fmt(b.traffic)} req/s is above what ${fmt(b.capacity)} req/s of capacity can finish: overloaded`
          : `Utilisation ${pct(a.utilisation)} → ${pct(b.utilisation)}: average latency ${ms(a.avg)} → ${ms(b.avg)}`,
        tone: b.overloaded ? "bad" : b.utilisation > 0.8 ? "warn" : undefined,
      });
    }
    return { rt: {}, log };
  },

  onEvent(_id, _values, rt) {
    return { rt, log: [] };
  },

  tick() {
    return null;
  },

  format(id, v) {
    if (id === "traffic") return `${fmt(Number(v))} req/s`;
    if (id === "serviceMs") return `${v} ms`;
    if (id === "workers") return `${v} ${Number(v) === 1 ? "worker" : "workers"}`;
    return String(v);
  },
};
