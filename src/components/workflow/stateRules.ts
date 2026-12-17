/*
 * StateWait: the rules. One shopper with a cart, a load balancer, App 1/2/3 and (for the shared design) Redis.
 * Stateful: the cart lives inside one App server. Stateless: the cart lives outside the servers (Redis or a signed token).
 * Plain data in, the stages and the strip facts out. StateWait.tsx draws them; StateArt.tsx draws the pictures.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type StateOut = { title: string; why: string[]; cost: string };
export type StateWaitSpec = {
  kind: "state-wait";
  topic: "both" | "stateful" | "stateless";
  heading: string;
  choices: PromiseChoice[];
  say: Record<string, Said>;
  out: Record<string, StateOut>;
  tools: string[];
};
export type StateFact = { name: string; value: string; bad?: boolean };
export type StateRun = { stages: string[]; outcome: string; caseLine: string; next: "app1" | "app2"; crash: boolean; where: "redis" | "token" };

export function runState(spec: StateWaitSpec, pick: Record<string, string>): StateRun {
  const next = pick.next === "app1" ? "app1" : "app2";
  const crash = pick.crash !== "no";
  const where = pick.where === "token" ? "token" : "redis";
  const caseLine = spec.choices.map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id]).join(" · ");
  if (spec.topic === "both") return { stages: ["add", "next", "crash", "grow"], outcome: "both", caseLine, next: "app2", crash: true, where: "redis" };
  const stages = ["add", "next", ...(crash ? ["crash"] : []), "grow"];
  const outcome = spec.topic === "stateful" ? (crash ? "sf-crash" : next === "app2" ? "sf-split" : "sf-ok") : `sl-${where}`;
  return { stages, outcome, caseLine, next, crash, where };
}

/** The strip under the picture: what is true at this stage. */
export function stateFacts(spec: StateWaitSpec, pick: Record<string, string>, stage: string): StateFact[] {
  if (spec.topic === "both") {
    const f: Record<string, [string, string, boolean, string]> = {
      add: ["Cart saved", "Cart saved", false, "Simple · a Redis to run"],
      next: ["Empty cart", "Cart is there", true, "Local memory · one more hop"],
      crash: ["Cart lost", "Cart is there", true, "Cart on one server · cart safe"],
      grow: ["Works, load is uneven", "Works, load is even", false, "Hard to scale · add any server"],
    };
    const [a, b, bad, cost] = f[stage];
    return [
      { name: "Stateful: user sees", value: a, bad },
      { name: "Stateless: user sees", value: b },
      { name: "Cost, stateful · stateless", value: cost },
    ];
  }
  const { next, where } = runState(spec, pick);
  if (spec.topic === "stateful") {
    const t: Record<string, StateFact[]> = {
      add: [
        { name: "Cart lives in", value: "App 1 memory" },
        { name: "User sees", value: "Cart saved" },
        { name: "Cost", value: "Simple and fast" },
      ],
      next:
        next === "app2"
          ? [
              { name: "Cart lives in", value: "App 1, not App 2", bad: true },
              { name: "User sees", value: "Empty cart", bad: true },
              { name: "Cost", value: "Must pin users to App 1" },
            ]
          : [
              { name: "Cart lives in", value: "App 1 memory" },
              { name: "User sees", value: "Cart is there" },
              { name: "Works only if", value: "Same server every time" },
            ],
      crash: [
        { name: "Cart lives in", value: "Gone with App 1", bad: true },
        { name: "User sees", value: "Cart lost", bad: true },
        { name: "Lost", value: "Every cart on App 1", bad: true },
      ],
      grow: [
        { name: "New App 3 holds", value: "No carts" },
        { name: "Load", value: "Uneven: App 1 is full", bad: true },
        { name: "Cost", value: "Scaling out helps little" },
      ],
    };
    return t[stage];
  }
  const home = where === "token" ? "The token, with the user" : "Redis, shared";
  const t: Record<string, StateFact[]> = {
    add: [
      { name: "Cart lives in", value: home },
      { name: "User sees", value: "Cart saved" },
      { name: "App memory used", value: "None" },
    ],
    next: [
      { name: "Cart lives in", value: home },
      { name: "User sees", value: "Cart is there" },
      { name: "Server chosen", value: "Any" },
    ],
    crash: [
      { name: "Lost on crash", value: "Nothing" },
      { name: "User sees", value: "Cart is there" },
      { name: "Servers left", value: "1, and it is enough" },
    ],
    grow: [
      { name: "Setup for App 3", value: "None" },
      { name: "Load", value: "Even over 3 servers" },
      { name: "Cost", value: where === "token" ? "Bigger requests" : "Redis to run, +1 hop" },
    ],
  };
  return t[stage];
}
