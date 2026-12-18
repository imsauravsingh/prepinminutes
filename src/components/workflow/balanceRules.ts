/*
 * BalanceWait: the rules. One food app: orders, a load balancer, App 1/2/3. Six orders; 1 and 4 may be heavy (slow).
 * "both": round robin and least connections side by side. "rr" / "lc": one rule, order 4 heavy or light.
 * "health": App 3 crashes, with health checks off or on. Plain data in, stages and strip facts out.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type BalanceOut = { title: string; why: string[]; cost: string };
export type BalanceWaitSpec = {
  kind: "balance-wait";
  topic: "both" | "rr" | "lc" | "health";
  heading: string;
  choices: PromiseChoice[];
  say: Record<string, Said>;
  out: Record<string, BalanceOut>;
  tools: string[];
};
export type BalanceFact = { name: string; value: string; bad?: boolean };
export type BalanceRun = { stages: string[]; outcome: string; caseLine: string; heavy: boolean; checks: boolean };

export function runBalance(spec: BalanceWaitSpec, pick: Record<string, string>): BalanceRun {
  const heavy = pick.four !== "light";
  const checks = pick.hc === "on";
  const caseLine = spec.choices.map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id]).join(" · ");
  if (spec.topic === "both")
    return { stages: ["start", "one", "four", "load"], outcome: "both", caseLine, heavy: true, checks: false };
  if (spec.topic === "health")
    return {
      stages: checks ? ["ok", "crash", "out", "back"] : ["ok", "crash", "errors"],
      outcome: checks ? "hc-on" : "hc-off",
      caseLine,
      heavy,
      checks,
    };
  return {
    stages: ["start", "one", "four", "load"],
    outcome: `${spec.topic}-${heavy ? "heavy" : "light"}`,
    caseLine,
    heavy,
    checks,
  };
}

/** The strip under the picture: what is true at this stage. */
export function balanceFacts(spec: BalanceWaitSpec, pick: Record<string, string>, stage: string): BalanceFact[] {
  if (spec.topic === "both") {
    const f: Record<string, [string, string, boolean, string]> = {
      start: ["Fast", "Fast", false, "No counting · counts per server"],
      one: ["Fast", "Fast", false, "Next turn: App 1 · Next: fewest open"],
      four: ["Order 4 waits behind order 1", "Order 4 goes to a free server", true, "Blind to load · Must track load"],
      load: ["Users on App 1 wait", "Waits are even", true, "Simple, fast · A count per server"],
    };
    const [a, b, bad, cost] = f[stage];
    return [
      { name: "Round robin: user sees", value: a, bad },
      { name: "Least connections: user sees", value: b },
      { name: "Cost, round robin · least conn.", value: cost },
    ];
  }
  const { heavy, checks } = runBalance(spec, pick);
  if (spec.topic === "health") {
    const t: Record<string, BalanceFact[]> = {
      ok: [
        { name: "Servers up", value: "3 of 3" },
        { name: "User sees", value: "It works" },
        { name: "Cost", value: checks ? "A health call every 5 s" : "Nothing to run" },
      ],
      crash: [
        { name: "Servers up", value: "2 of 3", bad: true },
        { name: "User sees", value: checks ? "A short blip" : "Errors on 1 in 3", bad: !checks },
        { name: "Balancer knows", value: checks ? "Soon" : "No", bad: !checks },
      ],
      errors: [
        { name: "Failed orders", value: "1 in 3, no end", bad: true },
        { name: "Who knows", value: "Only the users", bad: true },
        { name: "Fixed by", value: "A person", bad: true },
      ],
      out: [
        { name: "Servers in the list", value: "2" },
        { name: "Failed orders", value: "0" },
        { name: "User sees", value: "It works" },
      ],
      back: [
        { name: "Servers in the list", value: "3" },
        { name: "People needed", value: "None" },
        { name: "User sees", value: "It works" },
      ],
    };
    return t[stage];
  }
  const rr = spec.topic === "rr";
  const t: Record<string, BalanceFact[]> = {
    start: [
      { name: "Rule", value: rr ? "Take turns" : "Fewest open jobs" },
      { name: "User sees", value: "Fast" },
      { name: "Cost", value: rr ? "Nothing to track" : "A count per server" },
    ],
    one: [
      { name: "Open jobs", value: "App 1: 1 (heavy)" },
      { name: "User sees", value: "Fast" },
      { name: "Next order goes to", value: rr ? "App 1, its turn" : "App 2 or 3, fewest" },
    ],
    four:
      rr && heavy
        ? [
            { name: "Open jobs", value: "App 1: 2 (both heavy)", bad: true },
            { name: "Idle servers", value: "2", bad: true },
            { name: "Order 4 waits", value: "Behind order 1", bad: true },
          ]
        : rr
          ? [
              { name: "Open jobs", value: "App 1: 2 (1 heavy)" },
              { name: "Idle servers", value: "2" },
              { name: "Order 4 waits", value: "A little" },
            ]
          : [
              { name: "Open jobs", value: heavy ? "App 1: 1 · App 2: 1" : "App 1: 1 · App 2: 1 (light)" },
              { name: "Idle servers", value: "1" },
              { name: "Order 4 waits", value: "No" },
            ],
    load: rr
      ? [
          { name: "Busiest server", value: heavy ? "App 1, 2 heavy jobs" : "App 1, 1 heavy job", bad: heavy },
          { name: "Users on App 1 see", value: heavy ? "Slow" : "Fine", bad: heavy },
          { name: "Cost", value: "Fair on paper, blind to load" },
        ]
      : [
          { name: "Busiest server", value: heavy ? "App 1 and 2, 1 heavy job each" : "App 1, 1 heavy job" },
          { name: "Users see", value: "Even waits" },
          { name: "Cost", value: "A count per server" },
        ],
  };
  return t[stage];
}
