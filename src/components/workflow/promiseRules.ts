/*
 * PromiseWait: the rules. Plain data in, the stages and the result strip out. One scene for each of the three promises a system
 * makes: availability (it is up), reliability (it does the work right), durability (the data is still there). All numbers are
 * illustrative. PromiseWait.tsx draws them.
 */
import type { Said } from "./sceneTypes";

export type Topic = "availability" | "reliability" | "durability";
export type PromiseChoice = {
  id: string;
  label: string;
  options: [value: string, name: string][];
  /** The option that is selected when the scene opens: the most revealing one. */
  start: string;
  /** The choice is off while another choice has this value. */
  off?: { id: string; is: string };
};
/** What the learner takes away for one result: the heading and the lines in the panel, and the strip words. */
export type PromiseOut = { title: string; sees: string; cost: string; why: string[]; bad?: boolean };

export type PromiseWaitSpec = {
  kind: "promise-wait";
  topic: Topic;
  heading: string;
  choices: PromiseChoice[];
  /** What is said at each stage; the keys are the stage names the rules below use. */
  say: Record<string, Said>;
  /** One result for each outcome key. */
  out: Record<string, PromiseOut>;
  tools: string[];
};

export type Pick = Record<string, string>;
export type Fact = { name: string; value: string; bad?: boolean };
export type PromiseRun = { stages: string[]; outcome: string; facts: Fact[]; caseLine: string };

const YEAR_MIN = 365 * 24 * 60;
/** Illustrative outage lengths, in minutes: a person restarts the only server, or a standby takes over. */
export const OUTAGE = { one: 30, standby: 0.5 };

/** Minutes as the lesson says them: days, hours or minutes. */
export function span(min: number): string {
  if (min < 1) return `${Math.round(min * 60)} seconds`;
  if (min >= 1440) return `${(min / 1440).toFixed(2)} days`;
  if (min >= 120) return `${(min / 60).toFixed(2)} hours`;
  return `${min >= 10 ? min.toFixed(1).replace(/\.0$/, "") : min.toFixed(2)} minutes`;
}
/** Downtime a year allows at this availability, in minutes. */
export const allowed = (percent: number) => ((100 - percent) / 100) * YEAR_MIN;
const percentOf = (x: number) => (x >= 10 ? `${Math.round(x)}%` : `${x.toFixed(1)}%`);

/** Charges on the receipt once each stage of the payment story is reached. */
export const CHARGES: Record<string, number> = { tap: 0, charge: 1, answer: 1, lost: 1, retry: 1, twice: 2, ignored: 1 };
/** Copies that are left after the break, for each way it breaks. */
/** The kind of a stage: "saved3" is "saved", "read-1-disk" is "read". */
export const kind = (stage: string) => stage.replace(/[-\d].*$/, "");
export const copiesAfter = (copies: number, fail: string) => (fail === "delete" ? 0 : copies - 1);

export function runPromise(spec: PromiseWaitSpec, pick: Pick): PromiseRun {
  const name = (id: string) => {
    const c = spec.choices.find((x) => x.id === id);
    return c?.options.find(([v]) => v === pick[id])?.[1] ?? pick[id];
  };
  const caseLine = spec.choices
    .filter((c) => !c.off || pick[c.off.id] !== c.off.is)
    .map((c) => name(c.id))
    .join(" · ");
  const get = (key: string) => spec.out[key];

  if (spec.topic === "availability") {
    const standby = pick.servers === "standby";
    const down = standby ? OUTAGE.standby : OUTAGE.one;
    const allow = allowed(Number(pick.nines));
    const used = (down / allow) * 100;
    const out = get(standby ? "standby" : "one");
    return {
      stages: standby ? ["up", "kill", "notice", "switch"] : ["up", "kill", "wait", "back"],
      outcome: standby ? "standby" : "one",
      caseLine,
      facts: [
        { name: "The customer sees", value: out.sees, bad: !standby },
        { name: "Down this time", value: span(down), bad: !standby },
        { name: `Allowed a year at ${pick.nines}%`, value: span(allow) },
        { name: "This one outage used", value: `${percentOf(used)} of it${used > 100 ? ": over the limit" : ""}`, bad: used > 100 },
      ],
    };
  }

  if (spec.topic === "reliability") {
    const lost = pick.net === "lost";
    const key = pick.key === "key";
    const outcome = !lost ? "normal" : key ? "once" : "twice";
    const out = get(outcome);
    return {
      stages: !lost ? ["tap", "charge", "answer"] : ["tap", "charge", "lost", "retry", key ? "ignored" : "twice"],
      outcome,
      caseLine,
      facts: [
        { name: "Times the card was charged", value: outcome === "twice" ? "2 times" : "1 time", bad: outcome === "twice" },
        { name: "The customer sees", value: out.sees, bad: outcome === "twice" },
        { name: "What it costs to prevent", value: out.cost },
      ],
    };
  }

  const copies = Number(pick.copies);
  const out = get(`${copies}-${pick.fail}`);
  const left = copiesAfter(copies, pick.fail);
  const rebuilt = copies > 1 && pick.fail !== "delete";
  return {
    stages: [`saved${copies}`, `break-${pick.fail}`, `read-${copies}-${pick.fail}`, ...(rebuilt ? ["rebuild"] : [])],
    outcome: `${copies}-${pick.fail}`,
    caseLine,
    facts: [
      { name: "Copies left after the break", value: String(left), bad: left === 0 },
      { name: "The order history is", value: left > 0 ? "Safe" : "Gone", bad: left === 0 },
      { name: "What it costs", value: out.cost },
    ],
  };
}
