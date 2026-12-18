import type { ConfigValues, LessonFlow, LessonStep, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Client–Server & Request Lifecycle rules (PrepFlow with Configuration).
 * One Try It step: where the time of one page request goes.
 * Toggles: `far` (user on another continent), `reuse` (connection kept open from an earlier request),
 * `cache` (the answer is already in the cache). Every view is a pure function of the values.
 */

export const RTT_NEAR = 20; // ms round trip to a nearby data centre
export const RTT_FAR = 150; // ms round trip across continents
export const DNS_MS = 20; // resolver lookup (the resolver is near the user)
export const WORK_MS = 5; // the server's own work
export const DB_MS = 10;
export const CACHE_MS = 1;

export interface Timing {
  rtt: number;
  dns: number;
  tcp: number;
  tls: number;
  http: number;
  server: number;
  data: number;
  total: number;
  trips: number;
}

/** The time of each phase in ms, from the values. */
export function timing(v: ConfigValues): Timing {
  const rtt = v.far === true ? RTT_FAR : RTT_NEAR;
  const reuse = v.reuse === true;
  const dns = reuse ? 0 : DNS_MS;
  const tcp = reuse ? 0 : rtt;
  const tls = reuse ? 0 : rtt;
  const http = rtt;
  const data = v.cache === true ? CACHE_MS : DB_MS;
  const total = dns + tcp + tls + http + WORK_MS + data;
  return { rtt, dns, tcp, tls, http, server: WORK_MS, data, total, trips: reuse ? 1 : 3 };
}

const ms = (x: number) => `${Math.round(x)} ms`;
const totalTone = (t: number): Tone => (t <= 100 ? "good" : t <= 300 ? "warn" : "bad");

function lifecycleView(step: LessonStep, v: ConfigValues) {
  const t = timing(v);
  const cache = v.cache === true;
  const view: LessonStep = structuredClone(step);
  view.show = ["client", "dns", "server", "db", ...(cache ? ["cache"] : [])];
  view.state = { server: "ok" };
  view.captions = { ...step.captions, client: v.far === true ? "another continent" : "same country" };
  const badges: NonNullable<LessonStep["badges"]> = {
    client: { text: `total ${ms(t.total)}`, tone: totalTone(t.total), icon: "clock" },
    server: {
      text: t.tcp ? `connect + TLS ${ms(t.tcp + t.tls)}` : "connection reused: 0 ms",
      tone: t.tcp ? "warn" : "good",
      icon: "route",
    },
  };
  badges.dns = t.dns ? { text: `lookup ${ms(t.dns)}`, icon: "globe" } : { text: "already known", tone: "good", icon: "globe" };
  if (cache) badges.cache = { text: `hit ${ms(t.data)}`, tone: "good", icon: "key" };
  else badges.db = { text: `query ${ms(t.data)}`, icon: "db" };
  view.badges = badges;
  const flows: LessonFlow[] = [];
  if (t.dns)
    flows.push({ from: "client", to: "dns", kind: "lookup", count: 1, speed: 0.5, label: "where is it?", labelIcon: "globe" });
  flows.push({
    from: "client",
    to: "server",
    kind: v.far === true ? "slow" : "request",
    count: t.trips,
    speed: v.far === true ? 0.25 : 0.45,
    label: `${t.trips} round trip${t.trips > 1 ? "s" : ""} × ${ms(t.rtt)}`,
  });
  flows.push(
    cache
      ? { from: "server", to: "cache", kind: "lookup", count: 2, speed: 0.6 }
      : { from: "server", to: "db", kind: "request", count: 1, speed: 0.4 },
  );
  flows.push({ from: "server", to: "client", kind: "response", count: 1, speed: 0.4 });
  view.flows = flows;
  view.metrics = {
    ...step.metrics,
    total: [ms(t.total), totalTone(t.total)],
    rtt: [ms(t.rtt), t.rtt > RTT_NEAR ? "warn" : "good"],
    trips: [String(t.trips), t.trips > 1 ? "warn" : "good"],
    data: [ms(t.data), cache ? "good" : undefined],
  };
  const parts = [
    t.dns && `DNS ${t.dns}`,
    t.tcp && `TCP ${t.tcp}`,
    t.tls && `TLS ${t.tls}`,
    `request ${t.http}`,
    `server ${t.server}`,
    `${cache ? "cache" : "database"} ${t.data}`,
  ]
    .filter(Boolean)
    .join(" + ");
  return { view, summary: `${parts} = ${ms(t.total)}` };
}

const NAMES: Record<string, [string, string]> = {
  far: ["User moved to another continent", "User back in the same country"],
  reuse: ["Connection reused: no DNS, TCP or TLS", "New connection: DNS, TCP and TLS again"],
  cache: ["Answer served from the cache", "Answer read from the database"],
};

export const clientServerRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,
  resolve: (step, values) => lifecycleView(step, values),
  disabled: () => ({}),
  onChange(id, prev, next) {
    const log: LogLine[] = [];
    const a = timing(prev).total;
    const b = timing(next).total;
    if (NAMES[id]) log.push({ kind: next[id] === true ? "add" : "del", text: NAMES[id][next[id] === true ? 0 : 1] });
    if (a !== b) log.push({ kind: b > a ? "add" : "del", text: `Total: ${ms(a)} → ${ms(b)}` });
    return { rt: null, log };
  },
  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,
  format: (_id, v) => (v === true ? "on" : v === false ? "off" : String(v)),
};

/** The authored picture for a Try It step: exactly what the rules draw for the starting values. */
export function clientServerView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...clientServerRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
