import type { ConfigValues, LessonFlow, LessonStep, NodeState, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * API Gateway & Reverse Proxy rules (PrepFlow with Configuration).
 * Lets candidates toggle replica count (1 vs 2), work weight (light vs heavy),
 * and crash Gateway 1 to feel SPOF vs redundancy and bottlenecks in 3D isometric PrepFlow.
 *
 * ILLUSTRATIVE MODEL (matches COST_MODEL in api-gateway-reverse-proxy.ts):
 *   lightMs = 5, heavyMs = 40, queuedMs = 150, timeoutMs = 3000, twoReplicaFailPct = 2.
 */
export const GW_COST = {
  lightMs: 5,
  heavyMs: 40,
  queuedMs: 150,
  timeoutMs: 3000,
  twoReplicaFailPct: 2,
} as const;

export type GatewayRuntime = { downGw1: boolean };

export interface GatewayModel {
  replicas: 1 | 2;
  heavy: boolean;
  downGw1: boolean;
  successPct: number;
  addedMs: number;
  loadPct: number;
  healthy: number;
}

export function modelGateway(values: ConfigValues, rt: GatewayRuntime): GatewayModel {
  const replicas: 1 | 2 = Number(values.replicas) === 2 ? 2 : 1;
  const heavy = String(values.work) === "heavy";
  const downGw1 = Boolean(rt.downGw1);

  if (downGw1 && replicas === 1) {
    return { replicas, heavy, downGw1, successPct: 0, addedMs: GW_COST.timeoutMs, loadPct: 0, healthy: 0 };
  }
  if (downGw1 && replicas === 2) {
    return {
      replicas,
      heavy,
      downGw1,
      successPct: 100 - GW_COST.twoReplicaFailPct,
      addedMs: heavy ? GW_COST.queuedMs : GW_COST.lightMs + 12,
      loadPct: heavy ? 98 : 68,
      healthy: 1,
    };
  }
  return {
    replicas,
    heavy,
    downGw1,
    successPct: 100,
    addedMs: heavy ? (replicas === 1 ? GW_COST.queuedMs : GW_COST.heavyMs) : GW_COST.lightMs,
    loadPct: heavy ? (replicas === 1 ? 96 : 64) : replicas === 1 ? 32 : 18,
    healthy: replicas,
  };
}

const msLabel = (ms: number) => `${ms.toLocaleString("en-US")} ms`;

export const apiGatewayRules: RulesModule<GatewayRuntime> = {
  initRuntime() {
    return { downGw1: false };
  },

  isIdle(rt) {
    return !rt.downGw1;
  },

  resolve(step, values, rt) {
    const m = modelGateway(values, rt);
    const view: LessonStep = structuredClone(step);
    const showGw2 = m.replicas === 2;
    view.show = showGw2
      ? ["client", "gw", "gw2", "users", "orders", "pay"]
      : ["client", "gw", "users", "orders", "pay"];

    const state: Record<string, NodeState> = {
      client: "ok",
      gw: m.downGw1 ? "down" : m.heavy && (m.replicas === 1 || m.downGw1) ? "busy" : "ok",
      users: "ok",
      orders: "ok",
      pay: "ok",
    };
    if (showGw2) state.gw2 = m.downGw1 && m.heavy ? "busy" : "ok";
    view.state = state;

    view.meters = {
      gw: m.downGw1 ? 0 : m.loadPct,
      ...(showGw2 ? { gw2: m.downGw1 ? Math.min(100, m.loadPct) : Math.round(m.loadPct * 0.95) } : {}),
    };

    const badges: LessonStep["badges"] = {};
    if (m.downGw1 && m.replicas === 1) {
      badges.gw = { text: "down · 0% success", tone: "bad", icon: "warn" };
      badges.orders = { text: "healthy, unreachable", tone: "warn" };
    } else if (m.downGw1 && m.replicas === 2) {
      badges.gw = { text: "down (2% lost)", tone: "bad", icon: "warn" };
      badges.gw2 = { text: m.heavy ? "heavy failover" : "failover up", tone: m.heavy ? "warn" : "good" };
    } else if (m.heavy) {
      badges.gw = { text: m.replicas === 1 ? "queued 150 ms" : "shared 40 ms", tone: m.replicas === 1 ? "bad" : "warn" };
    } else {
      badges.gw = { text: "thin · 5 ms", tone: "good" };
    }
    view.badges = badges;

    const flows: LessonFlow[] = [];
    if (m.downGw1 && m.replicas === 1) {
      flows.push({ from: "client", to: "gw", kind: "fail", count: 3, speed: 0.45, label: "3,000 ms timeout" });
    } else if (m.downGw1 && m.replicas === 2) {
      flows.push({ from: "client", to: "gw", kind: "fail", count: 1, speed: 0.4 });
      flows.push({ from: "client", to: "gw2", kind: m.heavy ? "heavy" : "request", count: 3, speed: m.heavy ? 0.25 : 0.45 });
      flows.push({ from: "gw2", to: "users", kind: "request", count: 1, speed: 0.45 });
      flows.push({ from: "gw2", to: "orders", kind: "request", count: 2, speed: 0.45 });
      flows.push({ from: "gw2", to: "pay", kind: "request", count: 1, speed: 0.45 });
    } else if (showGw2) {
      flows.push({ from: "client", to: "gw", kind: m.heavy ? "heavy" : "request", count: 2, speed: m.heavy ? 0.3 : 0.45 });
      flows.push({ from: "client", to: "gw2", kind: m.heavy ? "heavy" : "request", count: 2, speed: m.heavy ? 0.3 : 0.45 });
      flows.push({ from: "gw", to: "users", kind: "request", count: 1, speed: 0.45 });
      flows.push({ from: "gw", to: "orders", kind: "request", count: 1, speed: 0.45 });
      flows.push({ from: "gw2", to: "orders", kind: "request", count: 1, speed: 0.45 });
      flows.push({ from: "gw2", to: "pay", kind: "request", count: 1, speed: 0.45 });
    } else {
      flows.push({ from: "client", to: "gw", kind: m.heavy ? "heavy" : "request", count: 3, speed: m.heavy ? 0.25 : 0.45 });
      flows.push({ from: "gw", to: "users", kind: "request", count: 1, speed: 0.45 });
      flows.push({ from: "gw", to: "orders", kind: "request", count: 2, speed: 0.45 });
      flows.push({ from: "gw", to: "pay", kind: "request", count: 1, speed: 0.45 });
    }
    view.flows = flows;

    const succTone: Tone = m.successPct === 100 ? "good" : m.successPct >= 95 ? "warn" : "bad";
    const latTone: Tone = m.addedMs <= 10 ? "good" : m.addedMs <= 60 ? "warn" : "bad";

    view.metrics = {
      addr: [`${m.healthy}/${m.replicas} GW up`, m.healthy === 0 ? "bad" : m.healthy === m.replicas ? "good" : "warn"],
      edge: [msLabel(m.addedMs), latTone],
      risk: [`${m.successPct}% OK`, succTone],
    };

    const summary = `Replicas ${m.healthy}/${m.replicas} up · success ${m.successPct}% · added latency ${msLabel(m.addedMs)}`;
    return { view, summary };
  },

  disabled() {
    return {};
  },

  eventLabel(id, _values, rt) {
    if (id === "kill") return rt.downGw1 ? "Restore Gateway 1" : "Crash Gateway 1";
    return null;
  },

  onChange(id, _prev, next, rt) {
    const log: LogLine[] = [];
    if (id === "replicas") {
      const two = Number(next.replicas) === 2;
      log.push({
        kind: two ? "add" : "del",
        text: two ? "Added Gateway 2 (active-active pair)." : "Scaled down to 1 gateway replica.",
        tone: two ? "good" : "warn",
      });
    } else if (id === "work") {
      const heavy = String(next.work) === "heavy";
      log.push({
        kind: "mod",
        text: heavy ? "Moved heavy aggregation onto the gateway." : "Kept gateway thin (routing + auth only).",
        tone: heavy ? "warn" : "good",
      });
    }
    return { rt, log };
  },

  onEvent(id, _values, rt) {
    if (id !== "kill") return { rt, log: [] };
    const nextRt: GatewayRuntime = { downGw1: !rt.downGw1 };
    const log: LogLine[] = [
      nextRt.downGw1
        ? { kind: "del", text: "Gateway 1 crashed — watch Success rate and failover.", tone: "bad" }
        : { kind: "add", text: "Gateway 1 restored — both gateways healthy.", tone: "good" },
    ];
    return { rt: nextRt, log };
  },

  tick() {
    return null;
  },

  format(id, value) {
    if (id === "replicas") return `${value} ${Number(value) === 1 ? "replica" : "replicas"}`;
    if (id === "work") return String(value) === "heavy" ? "Heavy aggregation" : "Light routing";
    return String(value);
  },
};
