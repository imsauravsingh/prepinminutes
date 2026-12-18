import type { ConfigValues, LessonFlow, LessonStep, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * TCP vs UDP rules (PrepFlow with Configuration). One Try It step: 100 packets over a lossy network.
 * Toggle `udp` (off = TCP), slider `loss` (% of packets dropped). Every view is a pure function of the values.
 */

export const LOSSES = [0, 1, 5, 10, 20];
export const PACKETS = 100;
export const RTT = 50; // ms
export const BASE_MS = 200; // time to send 100 packets with no loss

export interface Transfer {
  udp: boolean;
  loss: number;
  delivered: number; // % of packets the app receives
  ms: number;
  resent: number;
}

export function transfer(v: ConfigValues): Transfer {
  const udp = v.udp === true;
  const loss = typeof v.loss === "number" ? v.loss : 0;
  if (udp) return { udp, loss, delivered: 100 - loss, ms: BASE_MS, resent: 0 };
  // TCP: handshake, then every lost packet is resent and the sender slows down (congestion control)
  const resent = Math.round((PACKETS * loss) / 100);
  return { udp, loss, delivered: 100, ms: RTT + Math.round(BASE_MS * (1 + 0.2 * loss)), resent };
}

const tone = (good: boolean, warn: boolean): Tone => (good ? "good" : warn ? "warn" : "bad");

function view(step: LessonStep, v: ConfigValues) {
  const t = transfer(v);
  const out: LessonStep = structuredClone(step);
  out.show = ["sender", "net", "receiver"];
  out.state = t.loss >= 10 ? { net: "busy" } : {};
  out.captions = { ...step.captions, net: `${t.loss}% of packets lost` };
  const flows: LessonFlow[] = [
    {
      from: "sender",
      to: "net",
      kind: "request",
      count: 4,
      speed: t.udp ? 0.6 : 0.45,
      label: t.udp ? "datagrams" : "segments 1, 2, 3…",
    },
  ];
  if (t.loss > 0)
    flows.push({
      from: "net",
      to: "receiver",
      kind: "fail",
      count: Math.min(3, Math.ceil(t.loss / 5)),
      speed: 0.4,
      label: "dropped",
    });
  flows.push({
    from: "net",
    to: "receiver",
    kind: t.udp ? "request" : t.loss >= 10 ? "slow" : "request",
    count: 3,
    speed: t.udp ? 0.6 : 0.4,
  });
  if (!t.udp) flows.push({ from: "receiver", to: "sender", kind: "response", count: 2, speed: 0.4, label: "ACK" });
  out.flows = flows;
  out.badges = t.udp
    ? {
        receiver: { text: t.loss ? `${t.loss} packets missing` : "all arrived", tone: t.loss ? "warn" : "good", icon: "warn" },
        sender: { text: "fire and forget", icon: "route" },
      }
    : {
        receiver: { text: "all 100, in order", tone: "good", icon: "heart" },
        sender: {
          text: t.resent ? `resent ${t.resent}, slowed down` : "no resends",
          tone: t.resent ? "warn" : "good",
          icon: "rotate",
        },
      };
  out.metrics = {
    ...step.metrics,
    delivered: [`${t.delivered}%`, tone(t.delivered === 100, t.delivered >= 95)],
    time: [`${t.ms} ms`, tone(t.ms <= 300, t.ms <= 500)],
    order: [t.udp ? "any order" : "in order", t.udp ? "warn" : "good"],
    setup: [t.udp ? "none" : "1 round trip", t.udp ? "good" : "warn"],
  };
  return {
    view: out,
    summary: t.udp
      ? `UDP: ${t.ms} ms, ${t.delivered}% arrived; the app must cope with gaps`
      : `TCP: every packet arrives in order, but ${t.resent} resends stretch it to ${t.ms} ms`,
  };
}

export const transportRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,
  resolve: (step, values) => view(step, values),
  disabled: () => ({}),
  onChange(id, prev, next) {
    const log: LogLine[] = [];
    const a = transfer(prev);
    const b = transfer(next);
    if (id === "udp")
      log.push({
        kind: "mod",
        text: b.udp ? "Switched to UDP: no handshake, no resends" : "Switched to TCP: handshake, ACKs and resends",
      });
    if (a.ms !== b.ms) log.push({ kind: b.ms > a.ms ? "add" : "del", text: `Time: ${a.ms} → ${b.ms} ms` });
    if (a.delivered !== b.delivered)
      log.push({ kind: b.delivered < a.delivered ? "del" : "add", text: `Delivered: ${a.delivered}% → ${b.delivered}%` });
    return { rt: null, log };
  },
  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,
  format: (id, v) => (id === "loss" ? `${v}%` : id === "udp" ? (v ? "UDP" : "TCP") : String(v)),
};

export function transportView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...transportRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
