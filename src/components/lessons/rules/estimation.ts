import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Back-of-the-Envelope Estimation rules (PrepFlow with Configuration). URL shortener, same numbers as
 * the Requirements lesson. Three Try It steps share this module; the hidden value `mode` picks one:
 *  - "traffic": links per month + reads per write → average and peak req/s → app servers.
 *  - "storage": record size + years kept → raw TB → ×3 copies → database machines.
 *  - "cache":   hot share (80/20) + links per month → cache memory, bandwidth, cache machines.
 * All numbers use the rounded constants the lesson teaches (a day ≈ 100K s, a month ≈ 2.5M s).
 */

export const DAY_S = 100_000;
export const MONTH_S = 2_500_000;
export const PEAK = 2.5; // peak hour vs average
export const APP_CAP = 5_000; // req/s one app server handles
export const COPIES = 3;
export const DISK = 4e12; // bytes one database machine stores
export const CACHE_BOX = 64e9; // bytes of memory on one cache machine
export const APPS = ["a1", "a2", "a3", "a4"];

const num = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
const sig = (x: number) =>
  x >= 100
    ? Math.round(x).toLocaleString("en-US")
    : x >= 10
      ? x.toFixed(0)
      : x >= 1
        ? x.toFixed(1).replace(/\.0$/, "")
        : x.toFixed(2);
export const count = (x: number) =>
  x >= 1e9 ? `${sig(x / 1e9)}B` : x >= 1e6 ? `${sig(x / 1e6)}M` : x >= 1e4 ? `${sig(x / 1e3)}K` : sig(x);
export const bytes = (b: number) =>
  b >= 1e15
    ? `${sig(b / 1e15)} PB`
    : b >= 1e12
      ? `${sig(b / 1e12)} TB`
      : b >= 1e9
        ? `${sig(b / 1e9)} GB`
        : b >= 1e6
          ? `${sig(b / 1e6)} MB`
          : b >= 1e3
            ? `${sig(b / 1e3)} KB`
            : `${sig(b)} B`;

export interface EstModel {
  writes: number;
  reads: number;
  peak: number;
  servers: number;
  raw: number;
  stored: number;
  dbBoxes: number;
  cacheMem: number;
  cacheBoxes: number;
  bwOut: number;
  bwIn: number;
}

/** Every number behind the lesson, from the values. */
export function estimate(v: ConfigValues): EstModel {
  const links = num(v.links, 1e8);
  const ratio = num(v.ratio, 100);
  const size = num(v.size, 500);
  const years = num(v.years, 5);
  const hot = num(v.hot, 0.2);
  const writes = links / MONTH_S;
  const reads = writes * ratio;
  const peak = (writes + reads) * PEAK;
  const raw = links * 12 * years * size;
  const stored = raw * COPIES;
  const cacheMem = reads * DAY_S * hot * size;
  return {
    writes,
    reads,
    peak,
    // round the peak to 2 significant figures first, as you would on a whiteboard (10,100 → 10K)
    servers: Math.ceil(Number(peak.toPrecision(2)) / APP_CAP) + 1,
    raw,
    stored,
    dbBoxes: Math.max(COPIES, Math.ceil(stored / DISK)),
    cacheMem,
    cacheBoxes: Math.max(1, Math.ceil(cacheMem / CACHE_BOX)),
    bwOut: reads * PEAK * size,
    bwIn: writes * PEAK * size,
  };
}

const tone = (good: boolean, warn: boolean): Tone => (good ? "good" : warn ? "warn" : "bad");

function trafficView(step: LessonStep, v: ConfigValues) {
  const m = estimate(v);
  const view: LessonStep = structuredClone(step);
  const apps = APPS.slice(0, Math.min(4, m.servers));
  view.show = ["users", "lb", ...apps, "db"];
  const state: Record<string, NodeState> = {};
  apps.forEach((id) => (state[id] = "ok"));
  view.state = state;
  const load = Math.min(100, Math.round((m.peak / m.servers / APP_CAP) * 100)); // spread over every server, spare included
  view.meters = Object.fromEntries(apps.map((id) => [id, load]));
  view.captions = { ...step.captions, users: `${count(m.reads)} reads/s · ${count(m.writes)} writes/s` };
  const badges: NonNullable<LessonStep["badges"]> = {
    lb: { text: `peak ${count(m.peak)} req/s`, tone: "warn", icon: "gauge" },
  };
  if (m.servers > 4) badges.a4 = { text: `+${m.servers - 4} more servers`, tone: "warn", icon: "server" };
  else badges[apps[apps.length - 1]] = { text: "spare", icon: "heart" };
  view.badges = badges;
  const dots = Math.min(6, Math.max(2, Math.round(Math.log10(m.peak))));
  const flows: LessonFlow[] = [{ from: "users", to: "lb", kind: "request", count: dots, speed: 0.4 }];
  apps.forEach((id) => flows.push({ from: "lb", to: id, kind: "request", count: 2, speed: 0.45 }));
  flows.push({ from: "a2", to: "db", kind: "request", count: 1, speed: 0.35 });
  view.flows = flows;
  view.metrics = { ...step.metrics, rps: [count(m.peak)], servers: [String(m.servers), tone(m.servers <= 4, m.servers <= 20)] };
  return {
    view,
    summary: `${count(m.writes)} writes/s, ${count(m.reads)} reads/s, peak ${count(m.peak)} → ${m.servers} app servers`,
  };
}

function storageView(step: LessonStep, v: ConfigValues) {
  const m = estimate(v);
  const view: LessonStep = structuredClone(step);
  view.show = ["users", "lb", "a1", "a2", "db", "db2", "db3"];
  view.state = { db: "ok", db2: "ok", db3: "ok" };
  view.meters = { db: Math.min(100, Math.round((m.stored / m.dbBoxes / DISK) * 100)) };
  view.captions = { ...step.captions, users: `${count(num(v.links, 1e8))} new links / month` };
  view.badges = {
    db: { text: `${bytes(m.raw)} × ${COPIES} copies = ${bytes(m.stored)}`, tone: "warn", icon: "db" },
    db3: {
      text: m.dbBoxes > COPIES ? `${m.dbBoxes} machines of 4 TB` : "3 machines: one per copy",
      tone: m.dbBoxes > 12 ? "bad" : m.dbBoxes > COPIES ? "warn" : "good",
    },
  };
  view.flows = [
    { from: "users", to: "lb", kind: "request", count: 2, speed: 0.4 },
    { from: "lb", to: "a2", kind: "request", count: 2, speed: 0.45 },
    { from: "a2", to: "db", kind: "request", count: 2, speed: 0.4, label: "new links" },
    { from: "db", to: "db2", kind: "response", count: 1, speed: 0.3, label: "copy" },
    { from: "db", to: "db3", kind: "response", count: 1, speed: 0.3 },
  ];
  view.metrics = { ...step.metrics, storage: [bytes(m.stored), tone(m.stored <= 20e12, m.stored <= 200e12)] };
  return { view, summary: `${bytes(m.raw)} of links × ${COPIES} copies = ${bytes(m.stored)} on ${m.dbBoxes} machines` };
}

function cacheView(step: LessonStep, v: ConfigValues) {
  const m = estimate(v);
  const view: LessonStep = structuredClone(step);
  view.show = ["users", "lb", "a1", "a2", "cache", "db"];
  view.state = { cache: m.cacheBoxes > 1 ? "busy" : "ok" };
  view.meters = { cache: Math.min(100, Math.round((m.cacheMem / m.cacheBoxes / CACHE_BOX) * 100)) };
  view.captions = { ...step.captions, users: `${bytes(m.bwOut)}/s out at peak` };
  view.badges = {
    cache: {
      text: m.cacheBoxes > 1 ? `${bytes(m.cacheMem)}: ${m.cacheBoxes} machines` : `${bytes(m.cacheMem)} fits on one`,
      tone: m.cacheBoxes > 1 ? "warn" : "good",
      icon: "key",
    },
    db: { text: `${bytes(m.bwIn)}/s in`, icon: "db" },
  };
  view.flows = [
    { from: "users", to: "lb", kind: "request", count: 3, speed: 0.4 },
    { from: "lb", to: "a1", kind: "request", count: 2, speed: 0.45 },
    { from: "lb", to: "a2", kind: "request", count: 2, speed: 0.45 },
    {
      from: "a2",
      to: "cache",
      kind: "lookup",
      count: 3,
      speed: 0.5,
      label: `hot ${Math.round(num(v.hot, 0.2) * 100)}%`,
      labelIcon: "key",
    },
    { from: "a2", to: "db", kind: "request", count: 1, speed: 0.35, label: "misses" },
  ];
  view.metrics = { ...step.metrics, cache: [bytes(m.cacheMem), m.cacheBoxes > 1 ? "warn" : "good"] };
  return {
    view,
    summary: `${count(m.reads * DAY_S)} reads a day × ${Math.round(num(v.hot, 0.2) * 100)}% hot × ${bytes(num(v.size, 500))} = ${bytes(m.cacheMem)}`,
  };
}

export const estimationRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,
  resolve(step, values) {
    if (values.mode === "storage") return storageView(step, values);
    if (values.mode === "cache") return cacheView(step, values);
    return trafficView(step, values);
  },
  disabled: () => ({}),
  onChange(id, prev, next) {
    const log: LogLine[] = [];
    if (next.mode === "traffic" && (id === "links" || id === "ratio")) {
      const a = estimate(prev).servers;
      const b = estimate(next).servers;
      if (b > a) log.push({ kind: "add", text: `${b - a} more app server${b - a > 1 ? "s" : ""} needed (now ${b})` });
      if (b < a) log.push({ kind: "del", text: `${a - b} app server${a - b > 1 ? "s" : ""} no longer needed (now ${b})` });
    }
    if (next.mode === "storage") {
      const a = estimate(prev).dbBoxes;
      const b = estimate(next).dbBoxes;
      if (a !== b) log.push({ kind: b > a ? "add" : "del", text: `Database machines: ${a} → ${b}` });
    }
    if (next.mode === "cache") {
      const a = estimate(prev).cacheBoxes;
      const b = estimate(next).cacheBoxes;
      if (a !== b) log.push({ kind: b > a ? "add" : "del", text: `Cache machines: ${a} → ${b}` });
    }
    return { rt: null, log };
  },
  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,
  format(id, v) {
    const x = Number(v);
    if (id === "links") return `${count(x)} / month`;
    if (id === "ratio") return `${count(x)} : 1`;
    if (id === "size") return bytes(x);
    if (id === "years") return `${x} year${x > 1 ? "s" : ""}`;
    if (id === "hot") return `${Math.round(x * 100)}%`;
    return String(v);
  },
};

/** The authored picture for a Try It step: exactly what the rules draw for the starting values. */
export function estimationView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...estimationRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
