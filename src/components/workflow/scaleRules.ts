/*
 * ScaleWait: the rules. Plain data in, the stages and the strip facts out. Two scenes: "up" (one machine, made bigger) and
 * "out" (more small servers behind a load balancer). Sizes and costs match the Try It steps of the lesson: Small 1,000 orders/min
 * at 1x, Large 4,000 orders/min at 6x. All numbers are illustrative. ScaleWait.tsx draws them.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type ScaleOut = { title: string; why: string[]; cost: string };
export type ScaleWaitSpec = {
  kind: "scale-wait";
  topic: "up" | "out" | "both";
  heading: string;
  choices: PromiseChoice[];
  /** What is said at each stage; the keys are the stage names the rules below use. */
  say: Record<string, Said>;
  /** One result for each outcome key. */
  out: Record<string, ScaleOut>;
  tools: string[];
};
export type ScaleFact = { name: string; value: string; bad?: boolean };
export type ScaleRun = { stages: string[]; outcome: string; caseLine: string; peak: number; boxes: number };

export const SMALL = 100;
export const LARGE = 400;
export const NORMAL = 80;
const fmt = (n: number) => n.toLocaleString("en-US");

export function runScale(spec: ScaleWaitSpec, pick: Record<string, string>): ScaleRun {
  const peak = Number(pick.peak) || 500;
  const crash = pick.crash !== "no";
  const caseLine = spec.choices
    .map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id])
    .join(" · ");
  if (spec.topic === "both")
    return { stages: ["start", "busy", "limit", "break"], outcome: "both", caseLine, peak: 500, boxes: 6 };
  // Scale out keeps one spare machine, so one crash leaves enough room.
  const boxes = Math.ceil(peak / SMALL) + 1;
  if (spec.topic === "up") {
    const stages = ["start", "grow", "bigger", ...(crash ? ["crash"] : [])];
    return { stages, outcome: crash ? "up-crash" : peak > LARGE ? "up-limit" : "up-ok", caseLine, peak, boxes: 1 };
  }
  const stages = ["start", "grow", ...(crash ? ["crash"] : [])];
  return { stages, outcome: crash ? "out-crash" : "out-ok", caseLine, peak, boxes };
}

/** The strip under the picture: what is true at this stage. */
export function scaleFacts(spec: ScaleWaitSpec, pick: Record<string, string>, stage: string): ScaleFact[] {
  if (spec.topic === "both") {
    const f: Record<string, [string, string, boolean, boolean, string]> = {
      start: ["Fast", "Fast", false, false, "1x · 1x"],
      busy: ["Slow, with errors", "Slow, with errors", true, true, "1x · 1x"],
      limit: ["Still errors: 100 orders/min lost", "Fast, no errors", true, false, "6x · 6x"],
      break: ["Nothing: the site is down", "Nothing: the site still works", true, false, "6x · 6x"],
    };
    const [a, b, abad, bbad, cost] = f[stage];
    return [
      { name: "Vertical: users see", value: a, bad: abad },
      { name: "Horizontal: users see", value: b, bad: bbad },
      { name: "Cost, vertical · horizontal", value: cost },
    ];
  }
  const { peak, boxes } = runScale(spec, pick);
  if (spec.topic === "up") {
    if (stage === "start") return [
      { name: "Traffic, capacity", value: `${fmt(NORMAL)} of ${fmt(SMALL)} orders/min` },
      { name: "Users see", value: "Fast" },
      { name: "Cost", value: "1x" },
    ];
    if (stage === "grow") return [
      { name: "Traffic, capacity", value: `${fmt(peak)} of ${fmt(SMALL)} orders/min`, bad: true },
      { name: "Users see", value: "Slow, with errors", bad: true },
      { name: "Cost", value: "1x" },
    ];
    if (stage === "bigger") {
      const over = peak > LARGE;
      return [
        { name: "Traffic, capacity", value: `${fmt(peak)} of ${fmt(LARGE)} orders/min`, bad: over },
        { name: "Users see", value: over ? `Errors: ${fmt(peak - LARGE)} orders/min dropped` : "It works again", bad: over },
        { name: "Cost", value: "6x for 4x the room" },
      ];
    }
    return [
      { name: "Traffic, capacity", value: `${fmt(peak)} of 0 orders/min`, bad: true },
      { name: "Users see", value: "Nothing: the site is down", bad: true },
      { name: "Servers left", value: "0 of 1", bad: true },
    ];
  }
  if (stage === "start") return [
    { name: "Traffic, capacity", value: `${fmt(NORMAL)} of ${fmt(SMALL)} orders/min` },
    { name: "Users see", value: "Fast" },
    { name: "Cost", value: "1x" },
  ];
  if (stage === "grow") return [
    { name: "Traffic, capacity", value: `${fmt(peak)} of ${fmt(boxes * SMALL)} orders/min` },
    { name: "Users see", value: "Fast, no errors" },
    { name: "Cost", value: `${boxes}x for ${boxes} servers` },
  ];
  return [
    { name: "Traffic, capacity", value: `${fmt(peak)} of ${fmt((boxes - 1) * SMALL)} orders/min` },
    { name: "Users see", value: "Nothing: the site still works" },
    { name: "Servers left", value: `${boxes - 1} of ${boxes}` },
  ];
}
