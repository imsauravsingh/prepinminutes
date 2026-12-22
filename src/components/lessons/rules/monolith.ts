import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * Monolith vs Microservices Try It rules.
 * Lets candidates feel the real runtime cost of turning a function call into a network call
 * and watching a slow Inventory service cascade without a timeout.
 *
 * ILLUSTRATIVE MODEL (matches SPLIT_COST_SIM in monolith-to-microservices.ts):
 *   in-process healthy = 25 ms (0% err), slow = 60 ms (0% err)
 *   network healthy    = 90 ms (0% err)
 *   network slow, no timeout   = 3,500 ms (40% err — cascade!)
 *   network slow + 500 ms fb   = 520 ms (10% err)
 */
export type MonolithRuntime = { slowInv: boolean };

export interface SplitModel {
  micro: boolean;
  hasFallback: boolean;
  slowInv: boolean;
  latencyMs: number;
  errorPct: number;
  netCalls: string;
}

export function modelSplit(values: ConfigValues, rt: MonolithRuntime): SplitModel {
  const micro = String(values.arch) === "micro";
  const hasFallback = String(values.timeout) === "fb";
  const slowInv = Boolean(rt.slowInv);

  if (!micro) {
    return {
      micro: false,
      hasFallback,
      slowInv,
      latencyMs: slowInv ? 60 : 25,
      errorPct: 0,
      netCalls: "0 (in-process)",
    };
  }
  if (!slowInv) {
    return { micro: true, hasFallback, slowInv: false, latencyMs: 90, errorPct: 0, netCalls: "1 hop / checkout" };
  }
  if (!hasFallback) {
    return { micro: true, hasFallback: false, slowInv: true, latencyMs: 3500, errorPct: 40, netCalls: "1 hop (hanging)" };
  }
  return { micro: true, hasFallback: true, slowInv: true, latencyMs: 520, errorPct: 10, netCalls: "1 hop (500 ms cap)" };
}

export const monolithRules: RulesModule<MonolithRuntime> = {
  initRuntime() {
    return { slowInv: false };
  },
  isIdle(rt) {
    return !rt.slowInv;
  },
  resolve(step, values, rt) {
    const m = modelSplit(values, rt);
    const view: LessonStep = structuredClone(step);
    view.show = m.micro ? ["client", "orders", "inv", "odb", "idb"] : ["client", "mono", "mdb"];

    const state: Record<string, NodeState> = m.micro
      ? {
          client: "ok",
          orders: m.slowInv && !m.hasFallback ? "busy" : "ok",
          inv: m.slowInv ? "busy" : "ok",
          odb: "ok",
          idb: "ok",
        }
      : { client: "ok", mono: m.slowInv ? "busy" : "ok", mdb: "ok" };
    view.state = state;

    const badges: LessonStep["badges"] = {};
    if (!m.micro) {
      badges.mono = m.slowInv
        ? { text: "slow code · 0% errors", tone: "warn" }
        : { text: "function call · 25 ms", tone: "good" };
    } else if (!m.slowInv) {
      badges.inv = { text: "healthy · 90 ms total", tone: "good" };
    } else if (!m.hasFallback) {
      badges.orders = { text: "cascade! 40% errors", tone: "bad", icon: "warn" };
      badges.inv = { text: "hanging · no cap", tone: "bad", icon: "warn" };
    } else {
      badges.orders = { text: "500 ms cap + fallback", tone: "warn" };
      badges.inv = { text: "slow (contained)", tone: "warn" };
    }
    view.badges = badges;

    const flows: LessonFlow[] = m.micro
      ? [
          { from: "client", to: "orders", kind: m.slowInv && !m.hasFallback ? "fail" : "request", count: 2, speed: 0.45 },
          {
            from: "orders",
            to: "inv",
            kind: m.slowInv && !m.hasFallback ? "fail" : m.slowInv ? "slow" : "lookup",
            count: 2,
            speed: m.slowInv ? 0.25 : 0.45,
            label: m.slowInv && m.hasFallback ? "500 ms timeout" : m.slowInv ? "no timeout!" : "network call",
          },
          { from: "orders", to: "odb", kind: "request", count: 1, speed: 0.45 },
          { from: "inv", to: "idb", kind: m.slowInv ? "slow" : "request", count: 1, speed: 0.35 },
        ]
      : [
          { from: "client", to: "mono", kind: "request", count: 2, speed: 0.45, label: "in-process" },
          { from: "mono", to: "mdb", kind: "request", count: 2, speed: 0.45, label: "1 ACID tx" },
        ];
    view.flows = flows;

    const latTone: Tone = m.latencyMs <= 100 ? "good" : m.latencyMs <= 600 ? "warn" : "bad";
    const errTone: Tone = m.errorPct === 0 ? "good" : m.errorPct <= 15 ? "warn" : "bad";
    view.metrics = {
      lat: [`${m.latencyMs.toLocaleString("en-US")} ms`, latTone],
      err: [`${m.errorPct}%`, errTone],
      hops: [m.netCalls, m.micro ? (m.slowInv && !m.hasFallback ? "bad" : "warn") : "good"],
    };

    const summary = `${m.micro ? "Microservices" : "Monolith"} · ${m.latencyMs} ms · ${m.errorPct}% errors`;
    return { view, summary };
  },
  disabled() {
    return {};
  },
  eventLabel(id, _values, rt) {
    if (id === "slow") return rt.slowInv ? "Fix Inventory speed" : "Slow down Inventory";
    return null;
  },
  onChange(id, _prev, next, rt) {
    const log: LogLine[] = [];
    if (id === "arch") {
      const micro = String(next.arch) === "micro";
      log.push({
        kind: "mod",
        text: micro ? "Split into Orders + Inventory over the network." : "Merged back into one Monolith (in-process).",
        tone: micro ? "warn" : "good",
      });
    } else if (id === "timeout") {
      const fb = String(next.timeout) === "fb";
      log.push({
        kind: "mod",
        text: fb ? "Added 500 ms timeout + fallback." : "Removed timeout (Orders waits forever).",
        tone: fb ? "good" : "bad",
      });
    }
    return { rt, log };
  },
  onEvent(id, _values, rt) {
    if (id !== "slow") return { rt, log: [] };
    const nextRt: MonolithRuntime = { slowInv: !rt.slowInv };
    return {
      rt: nextRt,
      log: [
        nextRt.slowInv
          ? { kind: "del", text: "Inventory slowed down — watch latency & errors!", tone: "bad" }
          : { kind: "add", text: "Inventory healthy again.", tone: "good" },
      ],
    };
  },
  tick() {
    return null;
  },
  format(id, value) {
    if (id === "arch") return String(value) === "micro" ? "Microservices" : "Monolith";
    if (id === "timeout") return String(value) === "fb" ? "500 ms + fallback" : "No timeout";
    return String(value);
  },
};
