/*
 * SpofWait: the rules. Plain data in, the stages and the strip facts out. Two scenes: "path" (one request path, one box fails,
 * a copy is added, the next single box is found) and "modes" (active-active or active-passive, with a tested or untested
 * standby). All numbers are illustrative. SpofWait.tsx draws them.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type SpofOut = { title: string; why: string[]; cost: string };
export type SpofWaitSpec = {
  kind: "spof-wait";
  topic: "path" | "modes";
  heading: string;
  choices: PromiseChoice[];
  /** What is said at each stage; the keys are the stage names the rules below use. */
  say: Record<string, Said>;
  /** One result for each outcome key. */
  out: Record<string, SpofOut>;
  tools: string[];
};
export type SpofFact = { name: string; value: string; bad?: boolean };
export type SpofRun = { stages: string[]; outcome: string; caseLine: string };

export function runSpof(spec: SpofWaitSpec, pick: Record<string, string>): SpofRun {
  const caseLine = spec.choices
    .filter((c) => !c.off || pick[c.off.id] !== c.off.is)
    .map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id])
    .join(" · ");
  if (spec.topic === "path") return { stages: ["normal", "fail", "add", "again", "next"], outcome: "path", caseLine };
  if (pick.mode === "aa") return { stages: ["normal", "fail", "shift"], outcome: "aa", caseLine };
  const tested = pick.tested === "yes";
  return { stages: ["normal", "fail", "detect", tested ? "switch" : "stuck"], outcome: tested ? "ap-yes" : "ap-no", caseLine };
}

/** The strip under the picture: what is true at this stage. */
export function factsAt(spec: SpofWaitSpec, pick: Record<string, string>, stage: string): SpofFact[] {
  if (spec.topic === "path") {
    const f: Record<string, SpofFact[]> = {
      normal: [
        { name: "Copies of App", value: "1" },
        { name: "Users see", value: "The site works" },
        { name: "Boxes with one copy", value: "3 of 3" },
      ],
      fail: [
        { name: "Copies of App", value: "0 left of 1", bad: true },
        { name: "Users see", value: "Errors: the whole site is down", bad: true },
        { name: "Boxes with one copy", value: "3 of 3", bad: true },
      ],
      add: [
        { name: "Copies of App", value: "2" },
        { name: "Users see", value: "The site works" },
        { name: "Boxes with one copy", value: "2 of 3: balancer, database" },
      ],
      again: [
        { name: "Copies of App", value: "1 left of 2" },
        { name: "Users see", value: "Nothing: the site still works" },
        { name: "Boxes with one copy", value: "2 of 3: balancer, database" },
      ],
      next: [
        { name: "Copies of App", value: "2, both fine" },
        { name: "Users see", value: "Errors: nothing reaches the apps", bad: true },
        { name: "Boxes with one copy", value: "2 of 3: this is one", bad: true },
      ],
    };
    return f[stage];
  }
  const aa = pick.mode === "aa";
  const doing: Record<string, string> = aa
    ? { normal: "A 50% · B 50%", fail: "A is down · B is 50%", shift: "B takes 100%" }
    : {
        normal: "A 100% · B waits",
        fail: "A is down · B waits",
        detect: "A is down · B waits",
        switch: "B takes 100%",
        stuck: "Nobody",
      };
  const sees: Record<string, string> = aa
    ? { normal: "It works", fail: "A few errors for a moment", shift: "It works" }
    : {
        normal: "It works",
        fail: "Errors",
        detect: "Errors",
        switch: "It works again, after a pause",
        stuck: "Errors, with no end",
      };
  const bad = stage === "stuck" || stage === "fail" || stage === "detect";
  return [
    { name: "Doing the work", value: doing[stage] },
    { name: "Users see", value: sees[stage], bad },
    {
      name: "What this design costs",
      value: aa ? "Both servers used, but each needs spare room" : "A second server that mostly sits idle",
    },
  ];
}
