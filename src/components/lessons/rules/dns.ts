import type { ConfigValues, LessonFlow, LessonStep, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * DNS & Domain Resolution rules (PrepFlow with Configuration). One Try It step.
 * Toggles: `browser` (answer cached in the browser/OS), `resolver` (cached at the ISP resolver).
 * Slider: `ttl` in seconds: how long caches keep the answer. Every view is a pure function of the values.
 */

export const TTLS = [60, 300, 3600, 86400];
export const TO_RESOLVER = 10; // ms browser → resolver and back
export const HOP = 30; // ms resolver → root / TLD / authoritative and back

export interface Lookup {
  ms: number;
  queries: number;
  path: "browser" | "resolver" | "full";
  /** Queries a day one resolver sends to the authoritative server for this name. */
  authPerDay: number;
  ttl: number;
}

export function lookup(v: ConfigValues): Lookup {
  const ttl = typeof v.ttl === "number" ? v.ttl : 3600;
  const authPerDay = Math.ceil(86400 / ttl);
  if (v.browser === true) return { ms: 0, queries: 0, path: "browser", authPerDay, ttl };
  if (v.resolver === true) return { ms: TO_RESOLVER, queries: 1, path: "resolver", authPerDay, ttl };
  return { ms: TO_RESOLVER + 3 * HOP, queries: 4, path: "full", authPerDay, ttl };
}

export const ttlLabel = (s: number) =>
  s >= 86400 ? `${s / 86400} day` : s >= 3600 ? `${s / 3600} h` : s >= 60 ? `${s / 60} min` : `${s} s`;

function view(step: LessonStep, v: ConfigValues) {
  const L = lookup(v);
  const out: LessonStep = structuredClone(step);
  const full = L.path === "full";
  out.show = ["browser", "resolver", "server", ...(full ? ["root", "tld", "auth"] : [])];
  out.state = full ? {} : { [L.path === "browser" ? "browser" : "resolver"]: "ok" };
  const badges: NonNullable<LessonStep["badges"]> = {
    browser:
      L.path === "browser"
        ? { text: "in my cache: 0 ms", tone: "good", icon: "clock" }
        : { text: `lookup ${L.ms} ms`, tone: full ? "warn" : "good", icon: "clock" },
  };
  if (L.path === "resolver") badges.resolver = { text: "cached answer", tone: "good", icon: "key" };
  if (full) {
    badges.root = { text: "ask .com", icon: "globe" };
    badges.tld = { text: "ask ns1.example", icon: "globe" };
    badges.auth = { text: "93.184.216.34", tone: "good", icon: "key" };
  }
  out.badges = badges;
  const flows: LessonFlow[] = [];
  if (L.path !== "browser")
    flows.push({ from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" });
  if (full)
    for (const id of ["root", "tld", "auth"]) flows.push({ from: "resolver", to: id, kind: "lookup", count: 1, speed: 0.4 });
  flows.push({ from: "browser", to: "server", kind: "request", count: 2, speed: 0.45, label: "connect to IP" });
  out.flows = flows;
  const spreadTone: Tone = L.ttl <= 300 ? "good" : L.ttl <= 3600 ? "warn" : "bad";
  out.metrics = {
    ...step.metrics,
    lookup: [`${L.ms} ms`, L.ms === 0 ? "good" : full ? "warn" : "good"],
    queries: [String(L.queries), L.queries > 1 ? "warn" : "good"],
    spread: [ttlLabel(L.ttl), spreadTone],
    auth: [`${L.authPerDay.toLocaleString("en-US")}/day`, L.authPerDay > 100 ? "warn" : "good"],
  };
  const where = L.path === "browser" ? "browser cache" : L.path === "resolver" ? "resolver cache" : "root → TLD → authoritative";
  return {
    view: out,
    summary: `${where}: ${L.ms} ms, ${L.queries} quer${L.queries === 1 ? "y" : "ies"} · a change takes up to ${ttlLabel(L.ttl)} to spread`,
  };
}

export const dnsRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,
  resolve: (step, values) => view(step, values),
  disabled: () => ({}),
  onChange(id, prev, next) {
    const log: LogLine[] = [];
    const a = lookup(prev);
    const b = lookup(next);
    if (id === "ttl")
      log.push({
        kind: "mod",
        text: `TTL ${ttlLabel(a.ttl)} → ${ttlLabel(b.ttl)}: authoritative gets ${b.authPerDay.toLocaleString("en-US")} queries a day per resolver`,
      });
    else if (a.ms !== b.ms)
      log.push({ kind: b.ms > a.ms ? "add" : "del", text: `Lookup: ${a.ms} ms → ${b.ms} ms (${b.queries} queries)` });
    return { rt: null, log };
  },
  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,
  format: (id, v) => (id === "ttl" ? ttlLabel(Number(v)) : v === true ? "on" : v === false ? "off" : String(v)),
};

export function dnsView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...dnsRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
