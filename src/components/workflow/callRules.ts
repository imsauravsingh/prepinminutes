/*
 * CallWait: one blocking call chain (caller → middle → callee) that the learner runs with a button, choosing what happens to the
 * callee. This file is the rules: plain numbers in, a timeline out. All times are illustrative seconds. CallWait.tsx draws it.
 */
import type { Beat, Health, Message, Said, Span } from "./sceneTypes";

export type { Health };
export type Choices = { health: Health; timeout: boolean; retry: boolean; key: boolean };
export type Outcome = "paid" | "recovered" | "paidLate" | "failed" | "checking" | "checkingKey" | "twice";
export type Line =
  | "send"
  | "work"
  | "call"
  | "charge"
  | "slow"
  | "refused"
  | "timeout"
  | "pause"
  | "retry"
  | "sameKey"
  | "noKey"
  | "reply"
  | "lateCharge"
  | "secondCharge";

export type CallWaitSpec = {
  kind: "call-wait";
  title: string;
  heading: string;
  /** The three services, caller first. */
  actors: [{ name: string }, { name: string; does: string }, { name: string; does: string }];
  /** The button in the caller's screen, and the money on it. */
  pay: string;
  times: { hop: number; before: number; after: number; charge: number; slow: number; timeout: number; pause: number };
  /** `down` callee is back after this many seconds. */
  backAt: number;
  choices: { health: Record<Health, string> };
  /** Names of the choice controls, the card's three answers, and the extra row for a second charge. */
  labels: {
    health: string;
    timeout: string;
    retry: string;
    key: string;
    charged: string;
    card: [string, string, string];
    second: string;
  };
  about: Said;
  idle: Said;
  say: Record<Line, Said>;
  /** What the learner sees at the end: the caller's screen, the card, the order, and why. */
  outcomes: Record<Outcome, { screen: string; order: string; title: string; why: string[] }>;
  tools: string[];
};

export type CallRun = {
  messages: Message[];
  spans: Span[];
  beats: Beat[];
  /** Each attempt of the middle service: sent, and when its answer or timeout came. */
  attempts: { from: number; to: number; timedOut: boolean }[];
  charges: number[];
  /** When the caller gets its answer, and what it is. */
  answered: number;
  outcome: Outcome;
  end: number;
};

const r = (n: number) => Math.round(n * 100) / 100;

export function runCall(spec: CallWaitSpec, c: Choices): CallRun {
  const { hop, before, after, charge, slow, timeout, pause } = spec.times;
  const messages: Message[] = [];
  const spans: Span[] = [];
  const beats: Beat[] = [];
  const attempts: CallRun["attempts"] = [];
  const charges: number[] = [];
  const say = (t: number, line: Line) => beats.push({ t: r(t), line, ...spec.say[line] });
  const send = (from: 0 | 1 | 2, to: 0 | 1 | 2, start: number, label: string, bad?: boolean) =>
    messages.push({ from, to, start: r(start), end: r(start + hop), label, bad });
  const span = (row: Span["row"], from: number, to: number, kind: Span["kind"], bad?: boolean) =>
    spans.push({ row, from: r(from), to: r(to), kind, bad });

  say(0, "send");
  send(0, 1, 0, "pay");
  span(1, hop, hop + before, "work");
  say(hop, "work");

  let sent = r(hop + before);
  let result: "ok" | "refused" | "timeout" | "busy" = "ok";
  let got = 0;
  for (let n = 0; n < 2; n++) {
    const arrive = r(sent + hop);
    const refused = c.health === "down" && arrive < spec.backAt;
    // A second call with the same key is recognised while the first one still runs: no second charge.
    const known = n === 1 && c.key && c.health === "slow";
    send(1, 2, sent, n ? "retry" : "charge");
    say(sent, n ? "retry" : "call");
    const takes = refused || known ? 0 : c.health === "slow" ? slow : charge;
    const answer = r(arrive + takes + hop);
    const timedOut = c.timeout && answer > sent + timeout;
    got = timedOut ? r(sent + timeout) : answer;
    result = timedOut ? "timeout" : refused ? "refused" : known ? "busy" : "ok";

    if (refused) say(arrive, "refused");
    else if (known) say(arrive, "sameKey");
    else {
      span(n ? 3 : 2, arrive, arrive + takes, "work", c.health === "slow");
      charges.push(r(arrive + takes));
      say(arrive, n && c.health === "slow" ? "noKey" : c.health === "slow" ? "slow" : "charge");
    }
    if (!timedOut) send(2, 1, arrive + takes, refused ? "error" : known ? "in progress" : "paid", result !== "ok");
    span(1, sent, got, "wait", result !== "ok");
    attempts.push({ from: sent, to: got, timedOut });
    if (timedOut) say(got, "timeout");
    if (n === 1 || !c.retry || result === "ok") break;
    say(got + 0.3, "pause");
    span(1, got, got + pause, "pause");
    sent = r(got + pause);
  }

  span(1, got, got + after, "work");
  send(1, 0, got + after, result === "ok" ? "paid" : result === "refused" ? "failed" : "not sure", result !== "ok");
  if (result === "ok") say(got, "reply");
  const answered = r(got + after + hop);
  span(0, 0, answered, "wait", result !== "ok");

  // Money that moves after the caller stopped listening.
  charges.sort((a, b) => a - b);
  charges.forEach((t, i) => {
    if (i > 0) say(t, "secondCharge");
    else if (t > got) say(t, "lateCharge");
  });

  const outcome: Outcome =
    charges.length > 1
      ? "twice"
      : result === "ok"
        ? c.health === "slow"
          ? "paidLate"
          : attempts.length > 1
            ? "recovered"
            : "paid"
        : result === "refused"
          ? "failed"
          : result === "busy" || (c.retry && c.key && c.health === "slow")
            ? "checkingKey"
            : "checking";
  const end = r(Math.max(answered, ...charges) + 0.4);
  beats.push({ t: answered, line: "end", title: spec.outcomes[outcome].screen, text: spec.outcomes[outcome].why[0] });
  beats.sort((a, b) => a.t - b.t);
  return { messages, spans, beats, attempts, charges, answered, outcome, end };
}
