import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Functional & Non-Functional Requirements rules (PrepFlow with Configuration).
 * Two Try It steps share this module; the hidden value `mode` says which one:
 *  - "nines": slider `nines` (99 … 99.999). The diagram grows the parts that availability target needs.
 *  - "ratio": slider `ratio` (reads per write) and toggle `cache`. Database load shows whether a cache pays off.
 * No timers or events: every view is a pure function of the values.
 */

export const NINES = [99, 99.9, 99.99, 99.999];
export const RATIOS = [1, 10, 100, 1000];
/** Peak requests per second used on the ratio step. */
export const TRAFFIC = 10_000;
/** Queries per second the database handles at 100%. */
export const DB_CAP = 4_000;
/** Share of reads the cache answers. */
export const HIT = 0.95;

const HOURS_YEAR = 365 * 24;
export function downtime(pct: number) {
  const hYear = (HOURS_YEAR * (100 - pct)) / 100;
  const t = (h: number) =>
    h >= 48
      ? `${(h / 24).toFixed(2)} days`
      : h >= 1
        ? `${h.toFixed(1)} h`
        : h * 60 >= 1
          ? `${(h * 60).toFixed(1)} min`
          : `${Math.round(h * 3600)} s`;
  return { year: t(hYear), month: t(hYear / 12), hYear };
}

/** What each availability target needs, in the order the parts appear. */
export const NINES_PLAN: Record<number, { adds: string[]; how: string; cost: string; tone: Tone }> = {
  99: { adds: ["users", "app", "db"], how: "one server and a nightly backup", cost: "$", tone: "bad" },
  99.9: { adds: ["lb", "app2"], how: "a load balancer over two app servers", cost: "$$", tone: "warn" },
  99.99: { adds: ["replica"], how: "a database replica with automatic failover", cost: "$$$", tone: "good" },
  99.999: { adds: ["region2"], how: "a second region on standby, failover tested", cost: "$$$$$", tone: "warn" },
};
const PART: Record<string, string> = {
  lb: "Load balancer",
  app2: "App 2",
  replica: "Database replica",
  region2: "Region 2",
};

const num = (v: ConfigValues[string] | undefined, d: number) => (typeof v === "number" ? v : d);
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
const ratioLabel = (r: number) => `${fmt(r)} : 1`;

/** Parts shown for an availability target (cumulative). */
export function ninesParts(target: number) {
  return NINES.filter((p) => p <= target).flatMap((p) => NINES_PLAN[p].adds);
}

/** The numbers behind the ratio step. */
export function ratioModel(ratio: number, cache: boolean) {
  const writes = TRAFFIC / (ratio + 1);
  const reads = TRAFFIC - writes;
  const fromCache = cache ? reads * HIT : 0;
  const dbQps = writes + reads - fromCache;
  return { reads, writes, fromCache, dbQps, dbLoad: dbQps / DB_CAP };
}

function ninesView(step: LessonStep, target: number) {
  const view: LessonStep = structuredClone(step);
  const parts = ninesParts(target);
  const plan = NINES_PLAN[target];
  const d = downtime(target);
  view.show = parts;
  const state: Record<string, NodeState> = {};
  const badges: NonNullable<LessonStep["badges"]> = {};
  NINES_PLAN[target].adds.forEach((id) => id !== "users" && (state[id] = "ok"));
  if (target === 99) badges.app = { text: "dies → site down", tone: "bad", icon: "warn" };
  if (target >= 99.9) badges.lb = { text: "server dies → route around", tone: "good", icon: "heart" };
  if (target === 99.9) badges.db = { text: "dies → site down", tone: "bad", icon: "warn" };
  if (target >= 99.99) badges.replica = { text: "takes over in seconds", tone: "good" };
  if (target >= 99.999) badges.region2 = { text: "whole region fails → switch", tone: "good", icon: "heart" };
  view.state = state;
  view.badges = badges;
  view.captions = { ...step.captions, users: `down ${d.year} a year` };
  const flows: LessonFlow[] = [{ from: "users", to: target >= 99.9 ? "lb" : "app", kind: "request", count: 3, speed: 0.4 }];
  if (target >= 99.9) {
    flows.push({ from: "lb", to: "app", kind: "request", count: 2, speed: 0.45 });
    flows.push({ from: "lb", to: "app2", kind: "request", count: 2, speed: 0.45 });
  }
  flows.push({ from: "app", to: "db", kind: "request", count: 1, speed: 0.35 });
  if (target >= 99.9) flows.push({ from: "app2", to: "db", kind: "request", count: 1, speed: 0.35 });
  if (target >= 99.99) flows.push({ from: "db", to: "replica", kind: "response", count: 1, speed: 0.3, label: "copy" });
  if (target >= 99.999) flows.push({ from: "db", to: "region2", kind: "response", count: 1, speed: 0.25 });
  view.flows = flows;
  view.metrics = { ...step.metrics, avail: [`${target}%`, plan.tone] };
  return { view, summary: `down ${d.year} a year · needs ${plan.how} · cost ${plan.cost}` };
}

function ratioView(step: LessonStep, ratio: number, cache: boolean) {
  const view: LessonStep = structuredClone(step);
  const m = ratioModel(ratio, cache);
  const load = Math.round(m.dbLoad * 100);
  view.show = ["users", "lb", "app", "db", ...(cache ? ["cache"] : [])];
  const state: Record<string, NodeState> = { db: m.dbLoad > 1 ? "busy" : "ok" };
  if (cache) state.cache = "ok";
  view.state = state;
  view.meters = { db: Math.min(100, load) };
  const badges: NonNullable<LessonStep["badges"]> = {
    db: { text: `${fmt(m.dbQps)} queries/s`, tone: m.dbLoad > 1 ? "bad" : m.dbLoad > 0.7 ? "warn" : "good", icon: "db" },
  };
  if (cache)
    badges.cache = { text: `answers ${fmt(m.fromCache)}/s`, tone: m.fromCache > m.dbQps ? "good" : "warn", icon: "gauge" };
  view.badges = badges;
  view.captions = { ...step.captions, users: `${fmt(TRAFFIC)} req/s` };
  const dots = (x: number) => Math.min(4, Math.max(1, Math.round((x / TRAFFIC) * 5)));
  const flows: LessonFlow[] = [
    { from: "users", to: "lb", kind: "request", count: 4, speed: 0.4 },
    { from: "lb", to: "app", kind: "request", count: 4, speed: 0.45 },
  ];
  if (cache)
    flows.push({
      from: "app",
      to: "cache",
      kind: "lookup",
      count: dots(m.fromCache),
      speed: 0.5,
      label: "reads",
      labelIcon: "key",
    });
  flows.push({
    from: "app",
    to: "db",
    kind: m.dbLoad > 1 ? "slow" : "request",
    count: dots(m.dbQps),
    speed: m.dbLoad > 1 ? 0.22 : 0.4,
    label: cache ? "writes + misses" : "reads + writes",
  });
  view.flows = flows;
  view.metrics = { ...step.metrics, ratio: [ratioLabel(ratio), ratio >= 100 ? "good" : undefined] };
  const verdict =
    m.dbLoad > 1
      ? cache
        ? "still overloaded: too many writes for a cache to help"
        : "database overloaded"
      : cache
        ? "cache takes the load"
        : "database copes";
  return { view, summary: `database at ${load}% · ${verdict}` };
}

export const requirementsRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,

  resolve(step, values) {
    return values.mode === "ratio"
      ? ratioView(step, num(values.ratio, 100), values.cache === true)
      : ninesView(step, num(values.nines, 99.99));
  },

  disabled: () => ({}),

  onChange(id, prev, next) {
    const log: LogLine[] = [];
    if (id === "nines") {
      const a = num(prev.nines, 99);
      const b = num(next.nines, 99);
      NINES.filter((p) => p > Math.min(a, b) && p <= Math.max(a, b)).forEach((p) =>
        NINES_PLAN[p].adds.forEach((part) =>
          log.push(
            b > a ? { kind: "add", text: `${PART[part]} added for ${p}%` } : { kind: "del", text: `${PART[part]} removed` },
          ),
        ),
      );
    }
    if (id === "cache") {
      log.push(
        next.cache === true
          ? { kind: "add", text: `Cache added: ${Math.round(HIT * 100)}% of reads never reach the database` }
          : { kind: "del", text: "Cache removed: every read goes to the database" },
      );
    }
    return { rt: null, log };
  },

  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,

  format(id, v) {
    if (id === "nines") return `${v}%`;
    if (id === "ratio") return ratioLabel(Number(v));
    if (id === "cache") return v ? "on" : "off";
    return String(v);
  },
};

/** The authored picture for a Try It step: exactly what the rules draw for the starting values. */
export function requirementsView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...requirementsRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
