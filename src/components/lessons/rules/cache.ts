import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Caching Fundamentals rules (PrepFlow with Configuration).
 * Values: hitRatio (percent of reads answered by the cache, 0-99), traffic (reads per second).
 *
 * ILLUSTRATIVE MODEL (fixed numbers, not a measurement):
 *   a cache lookup takes CACHE_MS = 1 ms (it includes the network hop), a database read takes DB_MS = 20 ms,
 *   the database can answer DB_CAPACITY = 2,000 queries per second.
 *   A hit costs 1 ms. A miss pays the lookup and then the database: 1 + 20 = 21 ms.
 *   average latency = CACHE_MS + miss share x DB_MS, database load = traffic x miss share.
 *   With no cache at all a read costs 20 ms and every read reaches the database.
 */

export const CACHE_MS = 1;
export const DB_MS = 20;
export const DB_CAPACITY = 2000;

/** A number, or a numeric string. */
const n = (v: ConfigValues[string] | undefined, d: number) => {
  const x = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof x === "number" && Number.isFinite(x) ? x : d;
};
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
/** Milliseconds with at most one decimal: 21, 11, 5, 3, 1.2. */
export const fmtMs = (x: number) => `${parseFloat((Math.round(x * 10) / 10).toFixed(1))} ms`;

export interface CacheModel {
  hitRatio: number;
  traffic: number;
  missShare: number;
  /** Average time to answer one read (ms). */
  avgMs: number;
  /** Queries per second that reach the database. */
  dbQps: number;
  /** dbQps / DB_CAPACITY */
  utilisation: number;
  /** "over" = above capacity, "limit" = at 95% or more, "warm" = above 70%, else "ok". */
  status: "over" | "limit" | "warm" | "ok";
  /** Average time with no cache (every read goes to the database). */
  noCacheMs: number;
  /** noCacheMs / avgMs: below 1 means the cache made reads slower. */
  speedup: number;
}

export function model(values: ConfigValues): CacheModel {
  const hitRatio = Math.max(0, Math.min(99, Math.round(n(values.hitRatio, 90))));
  const traffic = Math.max(0, n(values.traffic, 10000));
  const missShare = (100 - hitRatio) / 100;
  const avgMs = CACHE_MS + missShare * DB_MS;
  const dbQps = traffic * missShare;
  const utilisation = dbQps / DB_CAPACITY;
  const status = utilisation > 1 + 1e-9 ? "over" : utilisation >= 0.95 ? "limit" : utilisation > 0.7 ? "warm" : "ok";
  return { hitRatio, traffic, missShare, avgMs, dbQps, utilisation, status, noCacheMs: DB_MS, speedup: DB_MS / avgMs };
}

const pct = (u: number) => `${Math.round(u * 100).toLocaleString("en-US")}%`;
const statusTone = (s: CacheModel["status"]): Tone | undefined => (s === "ok" ? "good" : s === "over" ? "bad" : "warn");
const statusWord = (s: CacheModel["status"]) =>
  s === "over" ? "overloaded" : s === "limit" ? "at its limit" : s === "warm" ? "getting hot" : "healthy";

function summary(m: CacheModel): string {
  const lat =
    m.speedup < 1
      ? `avg ${fmtMs(m.avgMs)}, slower than no cache (${fmtMs(m.noCacheMs)})`
      : `avg ${fmtMs(m.avgMs)} vs ${fmtMs(m.noCacheMs)} with no cache`;
  return `hit ratio ${m.hitRatio}% · ${lat} · database ${fmt(m.dbQps)} of ${fmt(DB_CAPACITY)} queries/s (${pct(m.utilisation)}): ${statusWord(m.status)}`;
}

export const cacheRules: RulesModule<Record<string, never>> = {
  initRuntime() {
    return {};
  },

  isIdle() {
    return true;
  },

  resolve(step, values) {
    const m = model(values);
    const view: LessonStep = structuredClone(step);
    const hot = m.status === "over" || m.status === "limit";

    const state: Record<string, NodeState> = { users: "ok", app: "ok", cache: "ok", db: hot ? "busy" : "ok" };
    view.state = state;
    view.meters = { db: Math.min(100, Math.round(m.utilisation * 100)) };
    view.captions = { users: `${fmt(m.traffic)} req/s`, cache: `${m.hitRatio}% hit` };
    view.badges = m.status === "over" ? { db: { text: "overloaded", tone: "bad", icon: "warn" } } : {};

    const dots = Math.min(5, Math.max(1, Math.ceil(m.traffic / 2500)));
    const toDb = m.dbQps <= 0 ? 0 : Math.min(4, Math.max(1, Math.round(dots * m.missShare)));
    const flows: LessonFlow[] = [
      { from: "users", to: "app", kind: "request", count: dots, speed: 0.4 },
      { from: "app", to: "cache", kind: "request", count: dots, speed: 0.4 },
    ];
    if (toDb > 0) flows.push({ from: "cache", to: "db", kind: hot ? "slow" : "request", count: toDb, speed: hot ? 0.25 : 0.4 });
    view.flows = flows;

    view.metrics = {
      hit: [`${m.hitRatio}%`],
      avg: [fmtMs(m.avgMs), m.speedup < 1 ? "bad" : m.avgMs <= 5 ? "good" : "warn"],
      db: [fmt(m.dbQps), statusTone(m.status)],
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
    if (id === "traffic") {
      log.push({
        kind: "mod",
        text: `Traffic ${fmt(a.traffic)} → ${fmt(b.traffic)} req/s: database load ${fmt(a.dbQps)} → ${fmt(b.dbQps)} queries/s. Average latency stays ${fmtMs(b.avgMs)}: the cache absorbs load, not just latency.`,
        tone: statusTone(b.status),
      });
    } else {
      log.push({
        kind: "mod",
        text: `Hit ratio ${a.hitRatio}% → ${b.hitRatio}%: average ${fmtMs(a.avgMs)} → ${fmtMs(b.avgMs)}, database ${fmt(a.dbQps)} → ${fmt(b.dbQps)} queries/s (${statusWord(b.status)})`,
        tone: statusTone(b.status),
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
    if (id === "hitRatio") return `${v}%`;
    return String(v);
  },
};
