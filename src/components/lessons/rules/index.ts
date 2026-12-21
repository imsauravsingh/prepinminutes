import type { RulesModule } from "./types";
import { introRules } from "./intro-system-design";
import { loadBalancerRules } from "./load-balancers";
import { requirementsRules } from "./requirements";
import { estimationRules } from "./estimation";
import { clientServerRules } from "./client-server";
import { dnsRules } from "./dns";
import { transportRules } from "./transport";
import { httpRules } from "./http";
import { scalingRules } from "./scaling";
import { availabilityRules } from "./availability";
import { cacheRules } from "./cache";
import { apiGatewayRules } from "./api-gateway";
import { monolithRules } from "./monolith";

/** Rules modules by id (a lesson's `config.rules`). */
const RULES: Record<string, RulesModule<unknown>> = {
  "intro-system-design": introRules as unknown as RulesModule<unknown>,
  "load-balancers": loadBalancerRules as unknown as RulesModule<unknown>,
  requirements: requirementsRules as unknown as RulesModule<unknown>,
  estimation: estimationRules as unknown as RulesModule<unknown>,
  "client-server": clientServerRules as unknown as RulesModule<unknown>,
  dns: dnsRules as unknown as RulesModule<unknown>,
  transport: transportRules as unknown as RulesModule<unknown>,
  http: httpRules as unknown as RulesModule<unknown>,
  scaling: scalingRules as unknown as RulesModule<unknown>,
  availability: availabilityRules as unknown as RulesModule<unknown>,
  cache: cacheRules as unknown as RulesModule<unknown>,
  "api-gateway": apiGatewayRules as unknown as RulesModule<unknown>,
  monolith: monolithRules as unknown as RulesModule<unknown>,
};

export function getRules(id: string | undefined): RulesModule<unknown> | null {
  return (id && RULES[id]) || null;
}

export type { LogLine, RulesModule } from "./types";
