import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Load Balancers rules (PrepFlow with Configuration).
 * Values: traffic (req/s), servers (2–4), algo ("rr" | "least"), hc (health checks on/off),
 * slow (hidden: App 2 busy with slow reports), crashed (hidden: server down at step entry).
 */

export interface LbRuntime {
  crashed: string | null;
  /** When the crash happened, or when health checks were switched on after it (seconds). */
  crashAt: number;
  detected: boolean;
  /** Spike ends at this time; 0 = no spike. */
  spikeUntil: number;
  /** Server id → time it finishes starting. */
  booting: Record<string, number>;
}

const SERVERS = ["s1", "s2", "s3", "s4"];
const NAME: Record<string, string> = { s1: "App 1", s2: "App 2", s3: "App 3", s4: "App 4" };
const CAPACITY = 2000; // req/s one server handles at 100%
const SLOW = 0.6; // App 2 while it is busy with slow reports
const DETECT = 5; // seconds until health checks notice a dead server
const BOOT = 3; // seconds for a new server to start
const SPIKE = 10; // seconds a spike lasts

const n = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");

export function p95(maxLoad: number) {
  if (maxLoad <= 0.8) return 120;
  if (maxLoad <= 1) return Math.round(120 + 780 * ((maxLoad - 0.8) / 0.2) ** 2);
  return Math.min(2400, Math.round(900 + (maxLoad - 1) * 3000));
}

export interface LbModel {
  ids: string[];
  traffic: number;
  share: Record<string, number>;
  load: Record<string, number>;
  dropped: Record<string, number>;
  dead: string | null;
  detected: boolean;
  alive: string[];
  booting: string[];
  errRate: number;
  p95: number;
  busiest: string | null;
}

/** The numbers behind the picture. */
export function model(values: ConfigValues, rt: LbRuntime): LbModel {
  const count = Math.max(2, Math.min(4, n(values.servers, 3)));
  const ids = SERVERS.slice(0, count);
  const traffic = n(values.traffic, 3600) * (rt.spikeUntil > 0 ? 3 : 1);
  const cap = (id: string) => CAPACITY * (id === "s2" && values.slow === true ? SLOW : 1);
  const booting = ids.filter((id) => rt.booting[id] !== undefined);
  const dead = rt.crashed && ids.includes(rt.crashed) ? rt.crashed : null;
  const detected = !!dead && rt.detected;
  const alive = ids.filter((id) => id !== dead && !booting.includes(id));
  const rotation = ids.filter((id) => !booting.includes(id) && !(id === dead && detected));
  const share: Record<string, number> = {};
  const deadShare = dead && !detected && rotation.length ? traffic / rotation.length : 0;
  if (dead && !detected) share[dead] = deadShare;
  const rest = traffic - deadShare;
  if (values.algo === "least") {
    const total = alive.reduce((s, id) => s + cap(id), 0) || 1;
    alive.forEach((id) => (share[id] = (rest * cap(id)) / total));
  } else alive.forEach((id) => (share[id] = rest / Math.max(1, alive.length)));
  const load: Record<string, number> = {};
  const dropped: Record<string, number> = {};
  alive.forEach((id) => {
    load[id] = share[id] / cap(id);
    dropped[id] = Math.max(0, share[id] - cap(id));
  });
  const failed = Object.values(dropped).reduce((s, x) => s + x, 0) + deadShare + (alive.length ? 0 : traffic);
  const errRate = traffic ? Math.min(1, failed / traffic + 0.001) : 0;
  const busiest = alive.reduce<string | null>((b, id) => (b === null || load[id] > load[b] ? id : b), null);
  const maxLoad = busiest ? load[busiest] : 0;
  return { ids, traffic, share, load, dropped, dead, detected, alive, booting, errRate, p95: p95(maxLoad), busiest };
}

const pct = (x: number) => (x < 0.01 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);
const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${x} ms`);
const isServer = (id: string) => SERVERS.includes(id);

function summary(m: LbModel) {
  const parts: string[] = [];
  if (m.busiest) parts.push(`busiest ${NAME[m.busiest]} at ${Math.round(m.load[m.busiest] * 100)}%`);
  parts.push(`p95 ${ms(m.p95)}`, `errors ${pct(m.errRate)}`);
  return parts.join(" · ");
}

export const loadBalancerRules: RulesModule<LbRuntime> = {
  initRuntime(values) {
    const crashed = typeof values.crashed === "string" && values.crashed ? values.crashed : null;
    return { crashed, crashAt: -1e9, detected: !!crashed && values.hc === true, spikeUntil: 0, booting: {} };
  },

  isIdle(rt, values) {
    const start = this.initRuntime(values);
    return (
      rt.spikeUntil === 0 && !Object.keys(rt.booting).length && rt.crashed === start.crashed && rt.detected === start.detected
    );
  },

  resolve(step, values, rt) {
    const m = model(values, rt);
    const view: LessonStep = structuredClone(step);
    view.show = [...step.show.filter((id) => !isServer(id)), ...m.ids];

    const state: Record<string, NodeState> = {};
    Object.entries(step.state || {}).forEach(([id, s]) => !isServer(id) && (state[id] = s));
    const meters: Record<string, number> = {};
    const badges: NonNullable<LessonStep["badges"]> = {};
    Object.entries(step.badges || {}).forEach(([id, b]) => !isServer(id) && id !== "lb" && (badges[id] = b));
    m.ids.forEach((id) => {
      if (id === m.dead) {
        state[id] = "down";
        badges[id] = m.detected
          ? { text: "out of pool", tone: "bad", icon: "warn" }
          : { text: "no response", tone: "bad", icon: "warn" };
      } else if (m.booting.includes(id)) {
        state[id] = "ghost";
        badges[id] = { text: "starting…", tone: "warn", icon: "clock" };
      } else {
        const l = m.load[id];
        state[id] = l > 0.95 ? "busy" : "ok";
        meters[id] = Math.min(100, Math.round(l * 100));
        if (m.dropped[id] > 0) badges[id] = { text: `${fmt(m.dropped[id])}/s dropped`, tone: "bad", icon: "warn" };
      }
    });
    // what the balancer believes: a crash it hasn't noticed yet still counts as healthy
    const believed = m.alive.length + (m.dead && !m.detected ? 1 : 0);
    if (values.hc === true)
      badges.lb = { text: `${believed} healthy`, tone: believed > m.alive.length ? "warn" : "good", icon: "heart" };
    view.captions = {
      ...step.captions,
      users: `${fmt(m.traffic)} req/s${m.traffic > n(values.traffic, 3600) ? " (spike)" : ""}`,
    };
    view.state = state;
    view.meters = meters;
    view.badges = badges;

    // traffic: users → LB → servers; servers only talk to the DB / session store while alive
    const touchesServer = (f: LessonFlow) => (f.from === "lb" && isServer(f.to)) || (f.from === "users" && f.to === "lb");
    const kept = (step.flows || []).filter((f) => !touchesServer(f) && (!isServer(f.from) || m.alive.includes(f.from)));
    const flows: LessonFlow[] = [
      {
        from: "users",
        to: "lb",
        kind: "request",
        count: Math.min(6, Math.max(2, Math.ceil(m.traffic / 1200))),
        speed: 0.4,
      },
    ];
    let algoLabel = false;
    m.ids.forEach((id) => {
      if (id === m.dead) {
        if (!m.detected)
          flows.push({ from: "lb", to: id, kind: "fail", count: 2, speed: 0.3, label: "502 error", labelIcon: "warn" });
        else if (values.hc === true)
          flows.push({ from: "lb", to: id, kind: "health", count: 1, speed: 0.25, label: "GET /health", labelIcon: "heart" });
        return;
      }
      if (m.booting.includes(id)) return;
      const l = m.load[id];
      const f: LessonFlow = {
        from: "lb",
        to: id,
        kind: l > 1 ? "slow" : id === "s2" && values.slow === true ? "heavy" : "request",
        count: Math.min(4, Math.max(1, Math.round(m.share[id] / 700))),
        speed: l > 1 ? 0.22 : 0.45,
      };
      if (!algoLabel && id === "s2") {
        algoLabel = true;
        f.label = values.algo === "least" ? "least connections" : "round robin";
        f.labelIcon = values.algo === "least" ? "gauge" : "rotate";
      }
      flows.push(f);
    });
    view.flows = [...flows, ...kept];

    const tone = (good: boolean, warn: boolean): Tone => (good ? "good" : warn ? "warn" : "bad");
    view.metrics = {
      rps: [fmt(m.traffic), m.traffic > n(values.traffic, 3600) ? "warn" : undefined],
      p95: [ms(m.p95), tone(m.p95 <= 200, m.p95 <= 600)],
      err: [pct(m.errRate), tone(m.errRate < 0.01, m.errRate < 0.05)],
      healthy: [`${m.alive.length}/${m.ids.length}`, m.alive.length === m.ids.length ? "good" : "warn"],
    };
    return { view, summary: summary(m) };
  },

  disabled(values, rt) {
    const m = model(values, rt);
    const out: Record<string, string> = {};
    if (!rt.crashed && m.alive.length < 2) out.crash = "Needs at least two running servers";
    if (rt.spikeUntil > 0) out.spike = "Spike already running";
    return out;
  },

  eventLabel(id, _values, rt) {
    if (id === "crash") return rt.crashed ? `Restore ${NAME[rt.crashed]}` : "Crash a server";
    if (id === "spike") return rt.spikeUntil > 0 ? "Spike running…" : "Traffic spike ×3";
    return null;
  },

  onChange(id, prev, next, rt, t) {
    const log: LogLine[] = [];
    const out: LbRuntime = { ...rt, booting: { ...rt.booting } };
    if (id === "servers") {
      const a = n(prev.servers, 3);
      const b = n(next.servers, 3);
      SERVERS.slice(a, b).forEach((s) => {
        out.booting[s] = t + BOOT;
        log.push({ kind: "add", text: `Starting ${NAME[s]}: no traffic until it is ready (${BOOT} s)` });
      });
      SERVERS.slice(b, a).forEach((s) => {
        delete out.booting[s];
        if (out.crashed === s) out.crashed = null;
        log.push({ kind: "del", text: `${NAME[s]} removed from the pool` });
      });
    }
    if (id === "hc") {
      if (next.hc === true && out.crashed && !out.detected) {
        out.crashAt = t;
        log.push({ kind: "add", text: `Health checks on: ${NAME[out.crashed]} will be noticed within ${DETECT} s` });
      }
      if (next.hc !== true && out.crashed && out.detected) {
        out.detected = false;
        log.push({ kind: "del", text: `Health checks off: ${NAME[out.crashed]} is back in rotation and gets traffic again` });
      }
    }
    return { rt: out, log };
  },

  onEvent(id, values, rt, t) {
    const out: LbRuntime = { ...rt, booting: { ...rt.booting } };
    if (id === "crash") {
      if (out.crashed) {
        const s = out.crashed;
        out.crashed = null;
        out.detected = false;
        return { rt: out, log: [{ kind: "add", text: `${NAME[s]} restored and back in rotation` }] };
      }
      const m = model(values, rt);
      const victim = m.alive[m.alive.length - 1];
      if (!victim || m.alive.length < 2) return { rt, log: [] };
      out.crashed = victim;
      out.crashAt = t;
      out.detected = false;
      const why =
        values.hc === true
          ? `requests sent to it fail until the next health check (${DETECT} s)`
          : "nothing removes it from rotation (no health checks)";
      return { rt: out, log: [{ kind: "del", text: `${NAME[victim]} crashed: ${why}`, tone: "bad" }] };
    }
    if (id === "spike") {
      out.spikeUntil = t + SPIKE;
      return { rt: out, log: [{ kind: "mod", text: `Traffic spike: ×3 for ${SPIKE} s`, tone: "warn" }] };
    }
    return { rt, log: [] };
  },

  tick(values, rt, t) {
    const log: LogLine[] = [];
    const out: LbRuntime = { ...rt, booting: { ...rt.booting } };
    Object.entries(out.booting).forEach(([s, at]) => {
      if (t >= at) {
        delete out.booting[s];
        log.push({ kind: "add", text: `${NAME[s]} finished starting and joined the pool` });
      }
    });
    if (out.spikeUntil > 0 && t >= out.spikeUntil) {
      out.spikeUntil = 0;
      log.push({ kind: "mod", text: "Spike over: traffic back to normal" });
    }
    if (values.hc === true && out.crashed && !out.detected && t - out.crashAt >= DETECT) {
      out.detected = true;
      log.push({ kind: "add", text: `Health check removed ${NAME[out.crashed]} from rotation`, tone: "good" });
    }
    return log.length ? { rt: out, log } : null;
  },

  format(id, v) {
    if (id === "traffic") return `${fmt(Number(v))} req/s`;
    if (id === "algo") return v === "least" ? "Least connections" : "Round robin";
    if (id === "hc") return v ? "on" : "off";
    return String(v);
  },
};
