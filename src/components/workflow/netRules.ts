/*
 * WebWait (HTTP, HTTPS) and TlsWait (TLS): the rules. Plain data in, a timeline out. All times are illustrative seconds.
 * WebWait.tsx and TlsWait.tsx draw them.
 */
import type { Beat, Message, Said, SceneRun, Span } from "./sceneTypes";

export type Path = "none" | "snoop" | "change";
export type Cert = "valid" | "expired" | "fake";
export type WebOutcome = "open" | "stolen" | "changed" | "safe" | "unread" | "caught" | "expired" | "fake";
export type WebLine =
  | "send"
  | "passes"
  | "stolen"
  | "readable"
  | "server"
  | "reply"
  | "swap"
  | "hello"
  | "certificate"
  | "checked"
  | "expired"
  | "fakeServer"
  | "fakeMiddle"
  | "locked"
  | "junk"
  | "unlocked"
  | "tamper"
  | "lockedReply";

export type WebWaitSpec = {
  kind: "web-wait";
  title: string;
  heading: string;
  /** true: HTTPS. TLS wraps the same HTTP, and the certificate can be chosen. */
  secure: boolean;
  /** Real names of the browser, the hop in the middle and the server. */
  actors: [string, string, string];
  url: string;
  user: string;
  /** The login as HTTP writes it, and as it looks once TLS has locked it. */
  request: string[];
  locked: string[];
  choices: { path: Record<Path, string>; cert?: Record<Cert, string> };
  /** The panel before the end, for the chosen path or (for a bad one) the chosen certificate. */
  about: Record<Path, Said> & { expired?: Said; fake?: Said };
  idle: Said;
  say: Partial<Record<WebLine, Said>>;
  outcomes: Partial<
    Record<WebOutcome, { screen: string; attacker: string; server: string; title: string; why: string[]; next: string }>
  >;
  tools: string[];
};

export type WebRun = SceneRun & {
  outcome: WebOutcome;
  /** When the browser shows the end, when the middle first sees something, and when the server has the request. */
  answered: number;
  seen: number;
  got: number | null;
};

const r = (n: number) => Math.round(n * 100) / 100;
const HOP = 0.6;
const REST = 0.5;

function recorder(say: Partial<Record<string, Said>>) {
  const messages: Message[] = [];
  const spans: Span[] = [];
  const beats: Beat[] = [];
  return {
    messages,
    spans,
    beats,
    say: (t: number, line: string) => beats.push({ t: r(t), line, ...say[line]! }),
    send: (from: number, to: number, start: number, label: string, bad?: boolean) =>
      messages.push({ from, to, start: r(start), end: r(start + HOP), label, bad }),
    span: (row: number, from: number, to: number, kind: Span["kind"], bad?: boolean) =>
      spans.push({ row, from: r(from), to: r(to), kind, bad }),
  };
}

export function webOutcome(secure: boolean, path: Path, cert: Cert): WebOutcome {
  if (!secure) return path === "none" ? "open" : path === "snoop" ? "stolen" : "changed";
  if (cert !== "valid") return cert;
  return path === "none" ? "safe" : path === "snoop" ? "unread" : "caught";
}

export function runWeb(spec: WebWaitSpec, path: Path, certChoice: Cert): WebRun {
  const cert = spec.secure ? certChoice : "valid";
  const { messages, spans, beats, say, send, span } = recorder(spec.say);
  const outcome = webOutcome(spec.secure, path, cert);
  let t = 0;
  let seen = 0;
  let got: number | null = null;
  let bad = false;

  if (spec.secure) {
    // A fake certificate on a path with someone on it comes from that someone: the real server is never reached.
    const middle = cert === "fake" && path !== "none";
    say(0, "hello");
    send(0, 1, 0, "hello");
    seen = HOP;
    let back = HOP + REST;
    if (!middle) {
      send(1, 2, back, "hello");
      back = r(back + HOP);
      span(2, back, back + 0.5, "work");
      say(back, "certificate");
      back = r(back + 0.5);
      send(2, 1, back, "cert");
      back = r(back + HOP);
    }
    span(1, back, back + REST, "work", middle);
    send(1, 0, back + REST, "cert", cert !== "valid");
    const arrived = r(back + REST + HOP);
    span(0, 0, arrived, "wait", cert !== "valid");
    t = r(arrived + 0.7);
    span(0, arrived, t, "work", cert !== "valid");
    if (cert !== "valid") {
      say(arrived, cert === "expired" ? "expired" : middle ? "fakeMiddle" : "fakeServer");
      bad = true;
    } else say(arrived, "checked");
  }

  if (!bad) {
    const start = t;
    say(start, spec.secure ? "locked" : "send");
    send(0, 1, start, spec.secure ? "locked" : "login");
    const atWifi = r(start + HOP);
    if (!spec.secure) seen = atWifi;
    say(atWifi, spec.secure ? "junk" : path === "none" ? "passes" : path === "snoop" ? "stolen" : "readable");
    span(1, atWifi, atWifi + REST, "work", !spec.secure && path !== "none");
    send(1, 2, atWifi + REST, spec.secure ? "locked" : "login");
    got = r(atWifi + REST + HOP);
    say(got, spec.secure ? "unlocked" : "server");
    span(2, got, got + 0.7, "work");
    send(2, 1, got + 0.7, spec.secure ? "locked" : "page");
    const back = r(got + 0.7 + HOP);
    const changed = path === "change";
    if (changed) say(back, spec.secure ? "tamper" : "swap");
    else if (spec.secure) say(back, "lockedReply");
    else say(back, "reply");
    span(1, back, back + REST, "work", changed);
    send(1, 0, back + REST, changed ? "changed" : spec.secure ? "locked" : "page", changed);
    t = r(back + REST + HOP);
    span(0, start, t, "wait", changed);
  }

  const end = r(t + 0.4);
  beats.push({ t, line: "end", title: spec.outcomes[outcome]!.title, text: spec.outcomes[outcome]!.why[0] });
  beats.sort((a, b) => a.t - b.t);
  return { messages, spans, beats, end, outcome, answered: t, seen: r(seen), got };
}

// ---- TLS ----

export type Use = "web" | "db" | "mail" | "mtls";
export type TlsStep = "hello" | "keys" | "cert" | "data";
export const TLS_STEPS: TlsStep[] = ["hello", "keys", "cert", "data"];

export type TlsUse = {
  name: string;
  client: { name: string; does: string };
  server: { name: string; does: string };
  port: string;
  /** A protocol that starts in plain text asks for TLS first. */
  upgrade?: { ask: string; answer: string; said: Said };
  /** The name in the server's certificate, and who signed it. */
  cert: { name: string; signer: string };
  data: { send: string; back: string };
  certSaid: Said;
  dataSaid: Said;
  about: Said;
  done: { title: string; lines: string[] }[];
};

export type TlsWaitSpec = {
  kind: "tls-wait";
  title: string;
  heading: string;
  choice: string;
  steps: Record<TlsStep, string>;
  uses: Record<Use, TlsUse>;
  idle: Said;
  say: { hello: Said; keys: Said; mine: Said };
  /** What someone listening can see. */
  listener: { plain: string; hello: string; data: string };
  tools: string[];
};

export type TlsRun = SceneRun & {
  /** When each step starts. */
  steps: Record<TlsStep, number>;
  /** When the client has checked the server, when the server has checked the client, and when the answer arrives. */
  trusted: number;
  clientProved: number | null;
  answered: number;
  helloAt: number;
};

export function runTls(spec: TlsWaitSpec, use: Use): TlsRun {
  const u = spec.uses[use];
  const { messages, spans, beats, say, send, span } = recorder({
    ...spec.say,
    cert: u.certSaid,
    data: u.dataSaid,
    upgrade: u.upgrade?.said,
  });
  let t = 0;
  if (u.upgrade) {
    say(0, "upgrade");
    send(0, 1, 0, u.upgrade.ask);
    send(1, 0, HOP + 0.3, u.upgrade.answer);
    t = r(HOP * 2 + 0.3);
    span(0, 0, t, "wait");
  }
  const helloAt = t;
  say(helloAt, "hello");
  send(0, 1, helloAt, "hello");
  const atServer = r(helloAt + HOP);
  span(1, atServer, atServer + 0.5, "work");
  send(1, 0, atServer + 0.5, "hello+cert");
  const back = r(atServer + 0.5 + HOP);
  span(0, helloAt, back, "wait");
  say(back, "keys");
  span(0, back, back + 1.6, "work");
  const certAt = r(back + 0.8);
  say(certAt, "cert");
  const trusted = r(back + 1.6);
  let dataAt = trusted;
  let clientProved: number | null = null;
  if (use === "mtls") {
    say(trusted, "mine");
    send(0, 1, trusted, "my cert");
    clientProved = r(trusted + HOP + 0.4);
    span(1, trusted + HOP, clientProved, "work");
    dataAt = r(clientProved + 0.3);
  }
  say(dataAt, "data");
  send(0, 1, dataAt, "locked");
  const got = r(dataAt + HOP);
  span(1, got, got + 0.6, "work");
  send(1, 0, got + 0.6, "locked");
  const answered = r(got + 0.6 + HOP);
  span(0, dataAt, answered, "wait");
  beats.push({ t: answered, line: "end", title: u.done[0].title, text: u.done[0].lines[0] });
  beats.sort((a, b) => a.t - b.t);
  return {
    messages,
    spans,
    beats,
    end: r(answered + 0.4),
    steps: { hello: helloAt, keys: back, cert: certAt, data: dataAt },
    trusted,
    clientProved,
    answered,
    helloAt,
  };
}
