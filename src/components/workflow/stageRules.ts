/*
 * StageWait: the data. A live scene made only of data: a row of named boxes that change from stage to stage, a strip of
 * figures, and one written result. The learner picks a few choices (the case) and steps through the stages of that case.
 * No rules code per topic. All numbers in the scenes are illustrative. StageWait.tsx draws it.
 */
import type { PromiseChoice } from "./promiseRules";

export type StageBox = {
  name: string;
  note?: string;
  s: "ok" | "down" | "idle" | "wait" | "plain";
  /** A small label on the top edge, such as "SPOF" or "new". */
  tag?: string;
  tone?: "bad" | "good";
  /** A bar under the note, 0 to 100. */
  fill?: number;
  hot?: boolean;
};
export type StageFact = { name: string; value: string; bad?: boolean };
export type StageFrame = {
  title: string;
  text: string;
  /** Columns from left to right. A column with more than one box stacks them. */
  cols: StageBox[][];
  /** The wire between each pair of columns: carries, is cut, or is not used. Default: carries. */
  wires?: ("go" | "stop" | "off")[];
  facts: StageFact[];
};
export type StageOut = { title: string; why: string[]; cost: string };
export type StageCase = { stages: StageFrame[]; out: StageOut };
export type StageWaitSpec = {
  kind: "stage-wait";
  heading: string;
  choices: PromiseChoice[];
  /** The choice ids that name the case, in order. The case key is their values joined with "-"; with none it is "all". */
  key: string[];
  cases: Record<string, StageCase>;
  tools: string[];
};

export const caseKey = (spec: StageWaitSpec, pick: Record<string, string>) =>
  spec.key.map((id) => pick[id]).join("-") || "all";

export function caseLine(spec: StageWaitSpec, pick: Record<string, string>) {
  return spec.choices
    .filter((c) => !c.off || pick[c.off.id] !== c.off.is)
    .map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id])
    .join(" · ");
}
