import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Intro to System Design rules (PrepFlow with Configuration).
 * Values: users (million daily users), servers (1–3), cache, queue, replica (on/off),
 * dbdown (hidden: database already down at step entry).
 */

export interface IntroRuntime {
  dbDown: boolean;
  /** Time the database went down (seconds). */
  downAt: number;
  /** Replica has taken over as the primary. */
  promoted: boolean;
  /** Spike ends at this time; 0 = no spike. */
  spikeUntil: number;
}

export const REQ_PER_USER = 20; // requests per user per day
export const PEAK = 4; // peak hour vs daily average
export const APP_CAP = 1500; // req/s one app server handles at 100%
export const DB_CAP = 1600; // queries/s the database handles at 100%
export const READS = 0.8; // share of requests that only read
export const HIT = 0.85; // cache hit ratio for reads
export const FAILOVER = 8; // seconds to detect the crash and promote the replica
const SPIKE = 10; // seconds a spike lasts
const SPIKE_X = 5;

const APPS = ["app1", "app2", "app3"];
const MANAGED = ["app", ...APPS, "lb", "db", "cache", "queue", "worker", "replica"];

const num = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
const on = (v: ConfigValues[string] | undefined) => v === true;
export const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
export const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${Math.round(x)} ms`);
export const pct = (x: number) => (x < 0.01 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);

/** Peak requests per second for a number of daily users (in millions). */
export const peakRps = (millions: number) => (millions * 1e6 * REQ_PER_USER * PEAK) / 86400;

export interface IntroModel {
  servers: number;
  traffic: number;
  appLoad: number;
  dbQueries: number;
  dbLoad: number;
  dbDown: boolean;
  promoted: boolean;
  readMs: number;
  writeMs: number;
  p95: number;
  errRate: number;
  spof: string[];
}

/** The numbers behind the picture. */
export function model(values: ConfigValues, rt: IntroRuntime): IntroModel {
  const servers = Math.max(1, Math.min(3, num(values.servers, 1)));
  const traffic = peakRps(num(values.users, 0.5)) * (rt.spikeUntil > 0 ? SPIKE_X : 1);
  const cache = on(values.cache);
  const queue = on(values.queue);
  const replica = on(values.replica);
  const appLoad = traffic / (servers * APP_CAP);
  const needDb = READS * (cache ? 1 - HIT : 1) + (1 - READS); // share of requests that touch the database
  // requests the app servers drop never reach the database
  const dbQueries = Math.min(traffic, servers * APP_CAP) * needDb;
  const dbLoad = dbQueries / DB_CAP;
  const dbDown = rt.dbDown && !rt.promoted;
  // latency: reads 110 ms (40 ms from cache); writes 80 ms, plus 350 ms if the order email is sent inline
  const readMs = cache ? 40 : 110;
  const writeMs = 80 + (queue ? 0 : 350);
  // writes are 20% of requests, so the p95 lands on the slower of the two paths
  let p95 = Math.max(readMs, writeMs);
  const maxLoad = Math.max(appLoad, dbDown ? 0 : dbLoad);
  if (maxLoad > 0.8) p95 += 800 * ((Math.min(maxLoad, 1) - 0.8) / 0.2) ** 2;
  if (maxLoad > 1) p95 += (maxLoad - 1) * 3000;
  p95 = Math.min(3000, p95);
  const appDrop = Math.max(0, 1 - 1 / appLoad);
  const dbDrop = dbDown ? 1 : Math.max(0, 1 - 1 / dbLoad);
  const errRate = Math.min(1, 1 - (1 - appDrop) * (1 - dbDrop * needDb) + 0.001);
  const spof: string[] = [];
  if (servers > 1) spof.push("load balancer");
  else spof.push("app server");
  if (!replica || rt.promoted) spof.push("database");
  return {
    servers,
    traffic,
    appLoad,
    dbQueries,
    dbLoad,
    dbDown,
    promoted: rt.promoted,
    readMs,
    writeMs,
    p95,
    errRate,
    spof,
  };
}

function summary(m: IntroModel) {
  const parts = [`app ${Math.round(m.appLoad * 100)}%`];
  parts.push(m.dbDown ? "database down" : `database ${Math.round(m.dbLoad * 100)}%`);
  parts.push(`p95 ${ms(m.p95)}`, `errors ${pct(m.errRate)}`);
  return parts.join(" · ");
}

const tone = (good: boolean, warn: boolean): Tone => (good ? "good" : warn ? "warn" : "bad");

export const introRules: RulesModule<IntroRuntime> = {
  initRuntime(values) {
    const down = on(values.dbdown);
    return { dbDown: down, downAt: -1e9, promoted: down && on(values.replica), spikeUntil: 0 };
  },

  isIdle(rt, values) {
    const s = this.initRuntime(values);
    return rt.spikeUntil === 0 && rt.dbDown === s.dbDown && rt.promoted === s.promoted;
  },

  resolve(step, values, rt) {
    const m = model(values, rt);
    const cache = on(values.cache);
    const queue = on(values.queue);
    const replica = on(values.replica);
    const apps = m.servers === 1 ? ["app"] : APPS.slice(0, m.servers);
    const view: LessonStep = structuredClone(step);
    view.show = [
      ...step.show.filter((id) => !MANAGED.includes(id)),
      ...(m.servers > 1 ? ["lb"] : []),
      ...apps,
      "db",
      ...(cache ? ["cache"] : []),
      ...(queue ? ["queue", "worker"] : []),
      ...(replica ? ["replica"] : []),
    ];

    const state: Record<string, NodeState> = {};
    const meters: Record<string, number> = {};
    const badges: NonNullable<LessonStep["badges"]> = {};
    Object.entries(step.badges || {}).forEach(([id, b]) => !MANAGED.includes(id) && (badges[id] = b));
    apps.forEach((id) => {
      state[id] = m.appLoad > 0.95 ? "busy" : "ok";
      meters[id] = Math.min(100, Math.round(m.appLoad * 100));
    });
    if (m.appLoad > 1)
      badges[apps[0]] = { text: `${fmt((m.traffic - m.servers * APP_CAP) / m.servers)}/s dropped`, tone: "bad", icon: "warn" };
    if (rt.dbDown) {
      state.db = "down";
      badges.db = rt.promoted ? { text: "replaced", tone: "warn", icon: "warn" } : { text: "down", tone: "bad", icon: "warn" };
    } else {
      state.db = m.dbLoad > 0.95 ? "busy" : "ok";
      meters.db = Math.min(100, Math.round(m.dbLoad * 100));
      if (m.dbLoad > 1) badges.db = { text: `${fmt(m.dbQueries - DB_CAP)} queries/s dropped`, tone: "bad", icon: "warn" };
    }
    if (cache) badges.cache = { text: `${Math.round(HIT * 100)}% of reads hit`, tone: "good" };
    if (replica) {
      if (rt.promoted) {
        state.replica = "ok";
        badges.replica = { text: "promoted to primary", tone: "good", icon: "heart" };
      } else if (rt.dbDown) badges.replica = { text: `taking over in ${FAILOVER} s`, tone: "warn", icon: "clock" };
      else badges.replica = { text: "copy, ~1 s behind" };
    }
    if (m.servers > 1) badges.lb = { text: `1 address → ${m.servers} servers`, tone: "good" };
    view.state = state;
    view.meters = meters;
    view.badges = badges;
    view.queues = queue ? { queue: Math.min(6, Math.max(1, Math.round((m.traffic * (1 - READS)) / 150))) } : {};
    view.captions = { ...step.captions, users: `${fmt(m.traffic)} req/s at peak${rt.spikeUntil > 0 ? " (spike)" : ""}` };

    // traffic
    const count = (rps: number, per: number) => Math.min(5, Math.max(1, Math.round(rps / per)));
    const slow = m.appLoad > 1;
    const flows: LessonFlow[] = [];
    const entry = m.servers > 1 ? "lb" : "app";
    flows.push({
      from: "users",
      to: entry,
      kind: slow ? "slow" : "request",
      count: count(m.traffic, 400),
      speed: slow ? 0.25 : 0.4,
    });
    if (m.servers > 1)
      apps.forEach((id) =>
        flows.push({
          from: "lb",
          to: id,
          kind: slow ? "slow" : "request",
          count: count(m.traffic / m.servers, 500),
          speed: 0.45,
        }),
      );
    // the database path: from the middle server (or the only one)
    const dbFrom = m.servers === 1 ? ["app"] : apps.filter((id) => id !== "app1" || m.servers === 2);
    const dbBusy = m.dbLoad > 1;
    dbFrom.forEach((id) => {
      if (rt.dbDown && !rt.promoted) {
        flows.push({
          from: id,
          to: "db",
          kind: "fail",
          count: 2,
          speed: 0.3,
          ...(id === dbFrom[0] ? { label: "no database", labelIcon: "warn" } : {}),
        });
      } else if (rt.promoted) {
        if (id === "app" || id === "app2")
          flows.push({ from: id, to: "replica", kind: "request", count: 2, speed: 0.45, label: "new primary", labelIcon: "db" });
      } else
        flows.push({
          from: id,
          to: "db",
          kind: dbBusy ? "slow" : "lookup",
          count: count(m.dbQueries / dbFrom.length, 400),
          speed: dbBusy ? 0.25 : 0.45,
        });
    });
    const cacheFrom = m.servers === 1 ? "app" : "app1";
    if (cache)
      flows.push({
        from: cacheFrom,
        to: "cache",
        kind: "lookup",
        count: 2,
        speed: 0.55,
        label: "read: cache first",
        labelIcon: "key",
      });
    const queueFrom = m.servers === 1 ? "app" : "app1";
    if (queue) {
      flows.push({
        from: queueFrom,
        to: "queue",
        kind: "heavy",
        count: 1,
        speed: 0.35,
        label: "order email",
        labelIcon: "clock",
      });
      flows.push({ from: "queue", to: "worker", kind: "heavy", count: 1, speed: 0.3 });
    }
    if (replica && !rt.dbDown) flows.push({ from: "db", to: "replica", kind: "response", count: 1, speed: 0.3 });
    view.flows = flows;

    view.metrics = {
      rps: [fmt(m.traffic), rt.spikeUntil > 0 ? "warn" : undefined],
      p95: [ms(m.p95), tone(m.p95 <= 200, m.p95 <= 500)],
      err: [pct(m.errRate), tone(m.errRate < 0.01, m.errRate < 0.05)],
      spof: [m.spof.length ? m.spof.join(" · ") : "none", m.spof.length ? "warn" : "good"],
    };
    return { view, summary: summary(m) };
  },

  disabled(values, rt) {
    const out: Record<string, string> = {};
    if (rt.spikeUntil > 0) out.spike = "Spike already running";
    if (rt.dbDown) out.replica = "Add the replica before the crash: a new one starts empty";
    return out;
  },

  eventLabel(id, _values, rt) {
    if (id === "dbcrash") return rt.dbDown ? "Restore database" : "Crash the database";
    if (id === "spike") return rt.spikeUntil > 0 ? "Spike running…" : `Traffic spike ×${SPIKE_X}`;
    return null;
  },

  onChange(id, prev, next, rt) {
    const log: LogLine[] = [];
    if (id === "cache")
      log.push(
        on(next.cache)
          ? { kind: "add", text: "Cache added: hot reads skip the database" }
          : { kind: "del", text: "Cache removed: every read goes to the database" },
      );
    if (id === "queue")
      log.push(
        on(next.queue)
          ? { kind: "add", text: "Queue added: order emails sent later by a worker" }
          : { kind: "del", text: "Queue removed: each order waits for its email" },
      );
    if (id === "replica")
      log.push(
        on(next.replica)
          ? { kind: "add", text: "Replica added: a live copy of the database" }
          : { kind: "del", text: "Replica removed: one copy of the data again" },
      );
    if (id === "servers") {
      const a = num(prev.servers, 1);
      const b = num(next.servers, 1);
      if (a === 1 && b > 1) log.push({ kind: "add", text: "Load balancer added in front of the app servers" });
      if (b === 1) log.push({ kind: "del", text: "Back to one app server: no load balancer needed" });
    }
    return { rt, log };
  },

  onEvent(id, values, rt, t) {
    if (id === "dbcrash") {
      if (rt.dbDown)
        return { rt: { ...rt, dbDown: false, promoted: false }, log: [{ kind: "add", text: "Database restored", tone: "good" }] };
      const text = on(values.replica)
        ? `Database crashed: orders and cache misses fail until the replica takes over (${FAILOVER} s)`
        : "Database crashed: no copy to switch to, so every request that needs data fails";
      return { rt: { ...rt, dbDown: true, downAt: t, promoted: false }, log: [{ kind: "del", text, tone: "bad" }] };
    }
    if (id === "spike")
      return {
        rt: { ...rt, spikeUntil: t + SPIKE },
        log: [{ kind: "mod", text: `Traffic ×${SPIKE_X} for ${SPIKE} s`, tone: "warn" }],
      };
    return { rt, log: [] };
  },

  tick(values, rt, t) {
    const log: LogLine[] = [];
    const out = { ...rt };
    if (out.spikeUntil > 0 && t >= out.spikeUntil) {
      out.spikeUntil = 0;
      log.push({ kind: "mod", text: "Spike over: traffic back to normal" });
    }
    if (out.dbDown && !out.promoted && on(values.replica) && t - out.downAt >= FAILOVER) {
      out.promoted = true;
      log.push({ kind: "add", text: "Failover: the replica is now the primary", tone: "good" });
    }
    return log.length ? { rt: out, log } : null;
  },

  format(id, v) {
    if (id === "users") return `${Number(v)}M users/day`;
    if (id === "servers") return String(v);
    if (["cache", "queue", "replica"].includes(id)) return v ? "on" : "off";
    return String(v);
  },
};

/** Build a step's picture straight from the rules, so authored steps and "Try it" always agree. */
export function introView(step: LessonStep, values: ConfigValues): LessonStep {
  return introRules.resolve(step, values, introRules.initRuntime(values)).view;
}
