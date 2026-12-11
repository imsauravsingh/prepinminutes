import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";
import { p95 } from "./load-balancers";

/**
 * Horizontal vs Vertical Scaling rules (PrepFlow with Configuration).
 * Values: traffic (req/s), size ("s" | "m" | "l"), servers (1–4),
 * crashed (hidden: server down at step entry), budget (hidden: cost limit of the capacity challenge, 0 = none).
 * Every number is illustrative and in relative units (cost "1x" = one small machine); none are real prices.
 */

export interface ScalingRuntime {
  crashed: string | null;
  /** Server id → time it finishes starting. */
  booting: Record<string, number>;
}

export type Size = "s" | "m" | "l";

/** Capacity (req/s) and relative cost of one machine. Cost grows faster than capacity at the top end. */
export const SIZES: Record<Size, { name: string; cap: number; cost: number }> = {
  s: { name: "Small", cap: 1000, cost: 1 },
  m: { name: "Medium", cap: 2000, cost: 2.5 },
  l: { name: "Large", cap: 4000, cost: 6 },
};

const SERVERS = ["s1", "s2", "s3", "s4"];
const NAME: Record<string, string> = { s1: "App 1", s2: "App 2", s3: "App 3", s4: "App 4" };
const BOOT = 3; // seconds for a new server to start

const n = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
const isServer = (id: string) => SERVERS.includes(id);
export const sizeOf = (v: ConfigValues): Size => (v.size === "m" || v.size === "l" ? v.size : "s");
export const countOf = (v: ConfigValues) => Math.max(1, Math.min(4, n(v.servers, 1)));
export const costOf = (v: ConfigValues) => countOf(v) * SIZES[sizeOf(v)].cost;

export interface ScalingModel {
  ids: string[];
  traffic: number;
  size: Size;
  cap: number;
  share: Record<string, number>;
  load: Record<string, number>;
  dropped: Record<string, number>;
  dead: string | null;
  alive: string[];
  booting: string[];
  /** Capacity of the servers that are running right now. */
  capacity: number;
  errRate: number;
  p95: number;
  busiest: string | null;
  cost: number;
}

/** The numbers behind the picture. */
export function model(values: ConfigValues, rt: ScalingRuntime): ScalingModel {
  const ids = SERVERS.slice(0, countOf(values));
  const size = sizeOf(values);
  const cap = SIZES[size].cap;
  const traffic = n(values.traffic, 3600);
  const booting = ids.filter((id) => rt.booting[id] !== undefined);
  const dead = rt.crashed && ids.includes(rt.crashed) ? rt.crashed : null;
  const alive = ids.filter((id) => id !== dead && !booting.includes(id));
  const share: Record<string, number> = {};
  const load: Record<string, number> = {};
  const dropped: Record<string, number> = {};
  alive.forEach((id) => {
    share[id] = traffic / alive.length;
    load[id] = share[id] / cap;
    dropped[id] = Math.max(0, share[id] - cap);
  });
  const failed = alive.length ? Object.values(dropped).reduce((s, x) => s + x, 0) : traffic;
  const errRate = traffic ? Math.min(1, failed / traffic + 0.001) : 0;
  const busiest = alive.reduce<string | null>((b, id) => (b === null || load[id] > load[b] ? id : b), null);
  const maxLoad = busiest ? load[busiest] : 0;
  return {
    ids,
    traffic,
    size,
    cap,
    share,
    load,
    dropped,
    dead,
    alive,
    booting,
    capacity: alive.length * cap,
    errRate: alive.length ? errRate : 1,
    p95: alive.length ? p95(maxLoad) : 2400,
    busiest,
    cost: costOf(values),
  };
}

/**
 * The capacity challenge: reach the traffic, survive losing one server, stay inside the budget.
 * Judged on the setup, not on what happens to be running this second.
 */
export function challenge(values: ConfigValues) {
  const traffic = n(values.traffic, 0);
  const budget = n(values.budget, 0);
  const cap = SIZES[sizeOf(values)].cap;
  const count = countOf(values);
  const reaches = count * cap >= traffic;
  const survives = count >= 2 && (count - 1) * cap >= traffic;
  const cost = costOf(values);
  const inBudget = cost <= budget;
  return { traffic, budget, cost, reaches, survives, inBudget, met: reaches && survives && inBudget };
}

const pct = (x: number) => (x < 0.01 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);
const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${x} ms`);
const cost = (x: number) => `${x}x`;
/** A metric chip: the tone is left out entirely when there is none. */
const metric = (text: string, t?: Tone): [string, Tone?] => (t ? [text, t] : [text]);
const tone = (good: boolean, warn: boolean): Tone => (good ? "good" : warn ? "warn" : "bad");

function summary(m: ScalingModel, values: ConfigValues) {
  const count = m.ids.length;
  const parts: string[] = [];
  if (!m.alive.length && m.dead) parts.push("service down");
  else if (m.busiest) {
    const l = m.load[m.busiest];
    parts.push(
      l > 1
        ? `busiest ${NAME[m.busiest]} over capacity (demand ${Number(l.toFixed(1))}x)`
        : `busiest ${NAME[m.busiest]} at ${Math.round(l * 100)}%`,
    );
  } else parts.push("servers starting");
  parts.push(`p95 ${ms(m.p95)}`, `errors ${pct(m.errRate)}`, `cost ${cost(m.cost)}`);

  const budget = n(values.budget, 0);
  if (budget > 0) {
    const c = challenge(values);
    const why: string[] = [];
    if (!c.reaches) why.push("not enough capacity");
    if (!c.survives) why.push(count < 2 ? "one crash takes everything down" : "one crash leaves too little capacity");
    if (!c.inBudget) why.push(`over budget (${cost(c.cost)} of ${cost(c.budget)})`);
    return c.met
      ? `Target met: ${fmt(c.traffic)} req/s, survives one crash, ${cost(c.cost)} of ${cost(c.budget)} · ${parts.slice(1).join(" · ")}`
      : `Not met: ${why.join(", ")} · ${parts.join(" · ")}`;
  }

  if (count === 1) {
    if (!m.alive.length && m.dead) parts.push("one server is a single point of failure");
    else if (m.size === "l" && m.errRate >= 0.01) parts.push("vertical limit reached: the biggest machine is still overloaded");
    else if (m.errRate >= 0.01) parts.push("overloaded: a bigger machine would help");
  } else if (m.dead && m.alive.length) {
    const left = m.alive.length * m.cap;
    parts.push(
      left >= m.traffic
        ? `still up on ${m.alive.length} of ${count}, headroom ${Math.round((1 - m.traffic / left) * 100)}%`
        : `still up, but ${fmt(m.traffic - left)} req/s do not fit`,
    );
  } else if (m.alive.length === count) {
    parts.push((count - 1) * m.cap >= m.traffic ? "survives losing one server" : "losing one server would overload the rest");
  }
  return parts.join(" · ");
}

export const scalingRules: RulesModule<ScalingRuntime> = {
  initRuntime(values) {
    const crashed = typeof values.crashed === "string" && values.crashed ? values.crashed : null;
    return { crashed, booting: {} };
  },

  isIdle(rt, values) {
    const start = this.initRuntime(values);
    return !Object.keys(rt.booting).length && rt.crashed === start.crashed;
  },

  resolve(step, values, rt) {
    const m = model(values, rt);
    const many = m.ids.length >= 2;
    const view: LessonStep = structuredClone(step);
    view.show = [...step.show.filter((id) => !isServer(id) && id !== "lb"), ...(many ? ["lb"] : []), ...m.ids];

    const state: Record<string, NodeState> = {};
    Object.entries(step.state || {}).forEach(([id, s]) => !isServer(id) && (state[id] = s));
    const meters: Record<string, number> = {};
    const badges: NonNullable<LessonStep["badges"]> = {};
    Object.entries(step.badges || {}).forEach(([id, b]) => !isServer(id) && id !== "lb" && (badges[id] = b));
    const captions: Record<string, string> = { ...step.captions, users: `${fmt(m.traffic)} req/s` };
    m.ids.forEach((id) => {
      captions[id] = `${SIZES[m.size].name} · ${fmt(m.cap)} req/s`;
      if (id === m.dead) {
        state[id] = "down";
        badges[id] = { text: many ? "out of pool" : "crashed", tone: "bad", icon: "warn" };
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
    if (many)
      badges.lb = { text: `${m.alive.length} healthy`, tone: m.alive.length === m.ids.length ? "good" : "warn", icon: "heart" };
    view.captions = captions;
    view.state = state;
    view.meters = meters;
    view.badges = badges;

    const touches = (id: string) => isServer(id) || id === "lb" || id === "users";
    const kept = (step.flows || []).filter((f) => !touches(f.from) && !touches(f.to));
    const dots = Math.min(6, Math.max(2, Math.ceil(m.traffic / 1500)));
    const flows: LessonFlow[] = [];
    if (!many) {
      const id = m.ids[0];
      if (id === m.dead)
        flows.push({ from: "users", to: id, kind: "fail", count: 3, speed: 0.3, label: "no response", labelIcon: "warn" });
      else
        flows.push({
          from: "users",
          to: id,
          kind: m.load[id] > 1 ? "slow" : "request",
          count: dots,
          speed: m.load[id] > 1 ? 0.22 : 0.4,
        });
    } else {
      flows.push({ from: "users", to: "lb", kind: "request", count: dots, speed: 0.4 });
      m.ids.forEach((id) => {
        if (id === m.dead)
          flows.push({ from: "lb", to: id, kind: "health", count: 1, speed: 0.25, label: "GET /health", labelIcon: "heart" });
        else if (!m.booting.includes(id)) {
          const l = m.load[id];
          flows.push({
            from: "lb",
            to: id,
            kind: l > 1 ? "slow" : "request",
            count: Math.min(4, Math.max(1, Math.round(m.share[id] / 900))),
            speed: l > 1 ? 0.22 : 0.45,
          });
        }
      });
    }
    m.alive.forEach((id) => flows.push({ from: id, to: "db", kind: "request", count: 1, speed: 0.5 }));
    view.flows = [...flows, ...kept];

    const budget = n(values.budget, 0);
    view.metrics = {
      rps: metric(fmt(m.traffic), m.traffic > m.capacity ? "warn" : undefined),
      cap: [fmt(m.capacity), m.capacity >= m.traffic ? "good" : "bad"],
      p95: [ms(m.p95), tone(m.p95 <= 200, m.p95 <= 600)],
      err: [pct(m.errRate), tone(m.errRate < 0.01, m.errRate < 0.05)],
      cost: metric(cost(m.cost), budget > 0 ? (m.cost <= budget ? "good" : "bad") : undefined),
      healthy: [`${m.alive.length}/${m.ids.length}`, m.alive.length === m.ids.length ? "good" : m.alive.length ? "warn" : "bad"],
    };
    return { view, summary: summary(m, values) };
  },

  disabled(values, rt) {
    const m = model(values, rt);
    const out: Record<string, string> = {};
    if (!rt.crashed && !m.alive.length) out.crash = "Nothing is running yet";
    return out;
  },

  eventLabel(id, values, rt) {
    if (id === "crash") {
      if (rt.crashed) return `Restore ${NAME[rt.crashed]}`;
      return countOf(values) === 1 ? "Crash the server" : "Crash a server";
    }
    return null;
  },

  onChange(id, prev, next, rt, t) {
    const log: LogLine[] = [];
    const out: ScalingRuntime = { ...rt, booting: { ...rt.booting } };
    if (id === "servers") {
      const a = n(prev.servers, 1);
      const b = n(next.servers, 1);
      SERVERS.slice(a, b).forEach((s) => {
        out.booting[s] = t + BOOT;
        log.push({
          kind: "add",
          text: `Starting ${NAME[s]}: no traffic until it is ready (${BOOT} s)${a === 1 ? "; the load balancer appears" : ""}`,
        });
      });
      SERVERS.slice(b, a).forEach((s) => {
        delete out.booting[s];
        if (out.crashed === s) out.crashed = null;
        log.push({ kind: "del", text: `${NAME[s]} removed${b === 1 ? "; the load balancer is no longer needed" : ""}` });
      });
    }
    if (id === "size") {
      log.push(
        countOf(next) === 1
          ? {
              kind: "mod",
              text: "Resizing the only machine means a restart: in real life that is a short outage",
              tone: "warn",
            }
          : { kind: "mod", text: "Each machine is resized one at a time, so the service stays up" },
      );
    }
    return { rt: out, log };
  },

  onEvent(id, values, rt) {
    const out: ScalingRuntime = { ...rt, booting: { ...rt.booting } };
    if (id === "crash") {
      if (out.crashed) {
        const s = out.crashed;
        out.crashed = null;
        return { rt: out, log: [{ kind: "add", text: `${NAME[s]} restored` }] };
      }
      const m = model(values, rt);
      const victim = m.alive[m.alive.length - 1];
      if (!victim) return { rt, log: [] };
      out.crashed = victim;
      const text =
        m.ids.length === 1
          ? `${NAME[victim]} crashed: it was the only server, so the whole service is down`
          : `${NAME[victim]} crashed: the balancer stops sending it traffic, ${m.alive.length - 1} left to share the load`;
      return { rt: out, log: [{ kind: "del", text, tone: "bad" }] };
    }
    return { rt, log: [] };
  },

  tick(_values, rt, t) {
    const log: LogLine[] = [];
    const out: ScalingRuntime = { ...rt, booting: { ...rt.booting } };
    Object.entries(out.booting).forEach(([s, at]) => {
      if (t >= at) {
        delete out.booting[s];
        log.push({ kind: "add", text: `${NAME[s]} finished starting and joined the pool` });
      }
    });
    return log.length ? { rt: out, log } : null;
  },

  format(id, v) {
    if (id === "traffic") return `${fmt(Number(v))} req/s`;
    if (id === "size") return SIZES[v === "m" || v === "l" ? v : "s"].name;
    return String(v);
  },
};
