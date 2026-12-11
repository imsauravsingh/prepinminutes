import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Availability rules (PrepFlow with Configuration).
 * Values:
 *   mode   "single" (one service with a target) | "serial" (chain) | "parallel" (replicas behind one balancer)
 *   target availability % of the single service (99, 99.9, 99.99, 99.999)
 *   part   availability % of each part in a chain or pool
 *   count  parts (1-4)
 *   shared parallel only: the one load balancer in front (99.9%) can fail too
 * Year = 365 days. Parts are assumed to fail independently. Nothing here is a measured number.
 */

export type AvailMode = "single" | "serial" | "parallel";
export type AvailRuntime = Record<string, never>;

export const YEAR_S = 365 * 86400;
export const MONTH_S = YEAR_S / 12;
export const DAY_S = 86400;
/** Availability of the shared load balancer, in %. */
export const SHARED_PCT = 99.9;

const SERIAL = ["s1", "s2", "s3", "s4"];
const POOL = ["r1", "r2", "r3", "r4"];

const num = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
export const modeOf = (v: ConfigValues): AvailMode => (v.mode === "serial" || v.mode === "parallel" ? v.mode : "single");
export const countOf = (v: ConfigValues) => Math.max(1, Math.min(4, Math.round(num(v.count, 1))));
/** Unavailability (0-1) of a part at p percent, rounded to cut float noise. */
export const unavail = (p: number) => Math.round((100 - p) * 1e6) / 1e8;

const sig3 = (x: number) => String(Number(x.toPrecision(3)));

/** "3.65 days", "8.76 h", "52.6 min", "26.3 s", "86 ms". */
export function fmtDur(sec: number): string {
  if (sec < 1) return `${sig3(sec * 1000)} ms`;
  if (sec < 60) return `${sig3(sec)} s`;
  if (sec < 3600) return `${sig3(sec / 60)} min`;
  if (sec < 2 * DAY_S) return `${sig3(sec / 3600)} h`;
  return `${sig3(sec / DAY_S)} days`;
}

/** Availability from unavailability, with just enough decimals to show the nines ("99.7%", "99.99%", "99.9999%"). */
export function fmtPct(u: number): string {
  const pctU = u * 100;
  const d = pctU <= 0 ? 6 : Math.min(8, Math.max(1, Math.ceil(-Math.log10(pctU) - 1e-9)));
  return `${String(Number((100 - pctU).toFixed(d)))}%`;
}

export interface AvailModel {
  mode: AvailMode;
  count: number;
  /** Unavailability of one part (single: of the service). */
  part: number;
  /** Unavailability of the redundant pool alone (parallel). */
  pool: number;
  shared: boolean;
  /** Unavailability of the whole system, 0-1. */
  u: number;
  year: number;
  month: number;
  day: number;
}

export function model(values: ConfigValues): AvailModel {
  const mode = modeOf(values);
  const count = mode === "single" ? 1 : countOf(values);
  const part = unavail(mode === "single" ? num(values.target, 99.9) : num(values.part, 99.9));
  const shared = mode === "parallel" && values.shared === true;
  const pool = part ** count;
  let u = part;
  if (mode === "serial") u = 1 - (1 - part) ** count;
  if (mode === "parallel") {
    const lb = shared ? unavail(SHARED_PCT) : 0;
    u = pool + lb - pool * lb;
  }
  return { mode, count, part, pool, shared, u, year: u * YEAR_S, month: u * MONTH_S, day: u * DAY_S };
}

const availTone = (u: number): Tone => (u <= 0.001 + 1e-12 ? "good" : u <= 0.01 + 1e-12 ? "warn" : "bad");

function summary(m: AvailModel, values: ConfigValues): string {
  const down = `${fmtDur(m.year)} down a year · ${fmtDur(m.month)} a month · ${fmtDur(m.day)} a day`;
  if (m.mode === "single") return `${fmtPct(m.u)} available: ${down}. Each extra nine is 10x less downtime`;
  const p = `${String(num(values.part, 99.9))}%`;
  if (m.mode === "serial") {
    return m.count === 1
      ? `One part at ${p} = ${fmtPct(m.u)} · ${down}`
      : `${m.count} in series at ${p} = ${fmtPct(m.u)}, worse than any single part · ${down}`;
  }
  if (m.count === 1) return `One part at ${p}: no redundancy yet, ${fmtPct(m.u)} · ${down}`;
  if (m.shared)
    return `${m.count} in parallel at ${p} behind one shared balancer (${SHARED_PCT}%) = ${fmtPct(m.u)}: the balancer caps it · ${down}`;
  return `${m.count} in parallel at ${p} = ${fmtPct(m.u)} if they fail independently · ${down}`;
}

export const availabilityRules: RulesModule<AvailRuntime> = {
  initRuntime() {
    return {};
  },

  isIdle() {
    return true;
  },

  resolve(step, values) {
    const m = model(values);
    const view: LessonStep = structuredClone(step);
    const tone = availTone(m.u);
    const result = fmtPct(m.u);
    view.metrics = { avail: [result, tone], year: [fmtDur(m.year)], month: [fmtDur(m.month)] };
    const state: Record<string, NodeState> = {};
    const badges: NonNullable<LessonStep["badges"]> = {};
    const captions: Record<string, string> = { ...step.captions };
    const flows: LessonFlow[] = [];

    if (m.mode === "single") {
      state.app = "ok";
      captions.app = `${String(num(values.target, 99.9))}% available`;
      badges.app = { text: `${fmtDur(m.year)} down / year`, tone, icon: "clock" };
      flows.push({ from: "user", to: "app", kind: "request", count: 3, speed: 0.4 });
      view.show = [...step.show];
    } else if (m.mode === "serial") {
      const ids = SERIAL.slice(0, m.count);
      view.show = ["user", ...ids];
      ids.forEach((id) => (state[id] = "ok"));
      captions.s1 = `each ${String(num(values.part, 99.9))}%`;
      badges[ids[ids.length - 1]] = { text: `chain ${result}`, tone, icon: "gauge" };
      flows.push({ from: "user", to: ids[0], kind: "request", count: 2, speed: 0.4 });
      ids.slice(1).forEach((id, i) => flows.push({ from: ids[i], to: id, kind: "request", count: 1, speed: 0.4 }));
    } else {
      const ids = POOL.slice(0, m.count);
      view.show = ["user", "lb", ...ids];
      ["lb", ...ids].forEach((id) => (state[id] = "ok"));
      captions[ids[0]] = `each ${String(num(values.part, 99.9))}%`;
      badges.lb = m.shared
        ? { text: `one balancer ${SHARED_PCT}%`, tone: "warn", icon: "warn" }
        : { text: "balancer not counted", icon: "split" };
      badges.user = { text: `pool ${result}`, tone, icon: "heart" };
      flows.push({ from: "user", to: "lb", kind: "request", count: 2, speed: 0.4 });
      ids.forEach((id) => flows.push({ from: "lb", to: id, kind: "request", count: 1, speed: 0.45 }));
    }
    view.state = state;
    view.badges = badges;
    view.captions = captions;
    view.flows = flows;
    return { view, summary: summary(m, values) };
  },

  disabled(values) {
    const out: Record<string, string> = {};
    if (modeOf(values) === "serial") out.shared = "Only a redundant pool has a balancer in front";
    return out;
  },

  onChange(id, prev, next) {
    const log: LogLine[] = [];
    const m = model(next);
    if (id === "target")
      log.push({ kind: "mod", text: `Target ${String(num(next.target, 99.9))}%: ${fmtDur(m.year)} of downtime a year` });
    if (id === "mode")
      log.push({
        kind: "mod",
        text:
          modeOf(next) === "serial"
            ? "In series every part must work, so availabilities multiply"
            : "In parallel: any one part is enough, so failure chances multiply",
      });
    if (id === "count") {
      const a = num(prev.count, 1);
      const b = num(next.count, 1);
      log.push(
        b > a
          ? { kind: "add", text: `Part ${b} added: ${fmtPct(m.u)} now` }
          : { kind: "del", text: `Part ${a} removed: ${fmtPct(m.u)} now` },
      );
    }
    if (id === "part") log.push({ kind: "mod", text: `Each part ${String(num(next.part, 99.9))}%: ${fmtPct(m.u)} overall` });
    if (id === "shared")
      log.push(
        next.shared === true
          ? { kind: "add", text: "The one balancer in front can fail too: it caps the whole pool", tone: "warn" }
          : { kind: "del", text: "Balancer not counted: only the pool's own failures matter" },
      );
    return { rt: {}, log };
  },

  onEvent(_id, _values, rt) {
    return { rt, log: [] };
  },

  tick() {
    return null;
  },

  format(id, v) {
    if (id === "target" || id === "part") return `${String(v)}%`;
    if (id === "mode") return v === "serial" ? "In series" : v === "parallel" ? "In parallel" : String(v);
    if (id === "shared") return v === true ? "Counted" : "Not counted";
    return String(v);
  },
};
