import type { RulesModule } from "./types";
import { loadBalancerRules } from "./load-balancers";

/** Rules modules by id (a lesson's `config.rules`). */
const RULES: Record<string, RulesModule<unknown>> = {
  "load-balancers": loadBalancerRules as unknown as RulesModule<unknown>,
};

export function getRules(id: string | undefined): RulesModule<unknown> | null {
  return (id && RULES[id]) || null;
}

export type { LogLine, RulesModule } from "./types";
