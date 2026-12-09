import type { ConfigValues, LessonFlow, LessonStep, Tone } from "../types";
import type { LogLine, RulesModule } from "./types";

/**
 * HTTP, HTTPS & TLS rules (PrepFlow with Configuration). One Try It step: load a page with 20 files.
 * Choice `version` (h1 | h2 | h3) and toggle `tls13` (off = TLS 1.2). HTTP/3 always uses TLS 1.3 inside QUIC.
 * Every view is a pure function of the values.
 */

export const RTT = 50; // ms
export const FILES = 20;
export const H1_CONNS = 6; // browsers open up to 6 connections per site on HTTP/1.1

export interface PageLoad {
  version: "h1" | "h2" | "h3";
  tls: "1.2" | "1.3";
  setup: number; // round trips before the first request
  fetch: number; // round trips to get the HTML and then all files
  rtts: number;
  ms: number;
  conns: number;
}

export function pageLoad(v: ConfigValues): PageLoad {
  const version = v.version === "h1" || v.version === "h3" ? v.version : "h2";
  const tls = version === "h3" || v.tls13 === true ? "1.3" : "1.2";
  // TCP handshake (1) + TLS (2 on 1.2, 1 on 1.3); QUIC merges both into 1
  const setup = version === "h3" ? 1 : 1 + (tls === "1.3" ? 1 : 2);
  // HTML first, then the files: 6 at a time on HTTP/1.1, all at once when multiplexed
  const fetch = 1 + (version === "h1" ? Math.ceil(FILES / H1_CONNS) : 1);
  const rtts = setup + fetch;
  return { version, tls, setup, fetch, rtts, ms: rtts * RTT, conns: version === "h1" ? H1_CONNS : 1 };
}

const NAME = { h1: "HTTP/1.1", h2: "HTTP/2", h3: "HTTP/3" } as const;
const tone = (ms: number): Tone => (ms <= 200 ? "good" : ms <= 300 ? "warn" : "bad");

function view(step: LessonStep, v: ConfigValues) {
  const p = pageLoad(v);
  const out: LessonStep = structuredClone(step);
  out.show = ["browser", "wifi", "server"];
  out.state = { server: "ok" };
  out.captions = { ...step.captions, wifi: p.version === "h3" ? "QUIC over UDP" : "TCP" };
  out.badges = {
    browser: { text: `page in ${p.ms} ms`, tone: tone(p.ms), icon: "clock" },
    server: {
      text: p.version === "h3" ? "QUIC + TLS 1.3: 1 round trip" : `TCP + TLS ${p.tls}: ${p.setup} round trips`,
      tone: p.setup === 1 ? "good" : p.setup === 2 ? "warn" : "bad",
      icon: "key",
    },
    wifi: { text: p.conns > 1 ? `${p.conns} connections` : "1 connection, many streams", icon: "layers" },
  };
  const flows: LessonFlow[] = [
    { from: "browser", to: "wifi", kind: "request", count: p.conns > 1 ? 6 : 4, speed: 0.45, label: `${FILES} files` },
    {
      from: "wifi",
      to: "server",
      kind: p.version === "h1" ? "slow" : "request",
      count: p.conns > 1 ? 6 : 4,
      speed: p.version === "h1" ? 0.3 : 0.5,
    },
    { from: "server", to: "wifi", kind: "response", count: 3, speed: 0.45 },
    { from: "wifi", to: "browser", kind: "response", count: 3, speed: 0.45, label: "encrypted" },
  ];
  out.flows = flows;
  out.metrics = {
    ...step.metrics,
    time: [`${p.ms} ms`, tone(p.ms)],
    rtts: [String(p.rtts), p.rtts <= 4 ? "good" : p.rtts <= 5 ? "warn" : "bad"],
    conns: [String(p.conns), p.conns === 1 ? "good" : "warn"],
    secure: [`TLS ${p.tls}`, "good"],
  };
  return {
    view: out,
    summary: `${NAME[p.version]} + TLS ${p.tls}: ${p.setup} setup + ${p.fetch} fetch round trips = ${p.ms} ms`,
  };
}

export const httpRules: RulesModule<null> = {
  initRuntime: () => null,
  isIdle: () => true,
  resolve: (step, values) => view(step, values),
  disabled: (values): Record<string, string> => (values.version === "h3" ? { tls13: "HTTP/3 always uses TLS 1.3" } : {}),
  onChange(_id, prev, next) {
    const log: LogLine[] = [];
    const a = pageLoad(prev);
    const b = pageLoad(next);
    if (a.ms !== b.ms)
      log.push({ kind: b.ms > a.ms ? "add" : "del", text: `Page: ${a.ms} → ${b.ms} ms (${b.rtts} round trips)` });
    return { rt: null, log };
  },
  onEvent: () => ({ rt: null, log: [] }),
  tick: () => null,
  format: (id, v) =>
    id === "version" ? (NAME[v as "h1"] ?? String(v)) : id === "tls13" ? (v ? "TLS 1.3" : "TLS 1.2") : String(v),
};

export function httpView(step: LessonStep, values: ConfigValues): LessonStep {
  return { ...httpRules.resolve(step, values, null).view, config: { ...step.config, set: values } };
}
