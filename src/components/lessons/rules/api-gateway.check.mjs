// Checks every control combination of the API Gateway Try It rules for consistency.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/api-gateway.check.mjs
import assert from "node:assert/strict";
import { apiGatewayRules, modelGateway, GW_COST } from "./api-gateway.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("1 replica down = 0% success and 3,000 ms timeout", () => {
  const m = modelGateway({ replicas: 1, work: "light" }, { downGw1: true });
  assert.equal(m.successPct, 0);
  assert.equal(m.addedMs, GW_COST.timeoutMs);
  assert.equal(m.healthy, 0);
});

ok("2 replicas with 1 down = 98% success and failover healthy", () => {
  const m = modelGateway({ replicas: 2, work: "light" }, { downGw1: true });
  assert.equal(m.successPct, 98);
  assert.equal(m.healthy, 1);
});

ok("heavy work raises latency; 2 replicas share load vs 1 replica", () => {
  const one = modelGateway({ replicas: 1, work: "heavy" }, { downGw1: false });
  const two = modelGateway({ replicas: 2, work: "heavy" }, { downGw1: false });
  const light = modelGateway({ replicas: 1, work: "light" }, { downGw1: false });
  assert.equal(light.addedMs, GW_COST.lightMs);
  assert.equal(two.addedMs, GW_COST.heavyMs);
  assert.equal(one.addedMs, GW_COST.queuedMs);
  assert.ok(one.addedMs > two.addedMs && two.addedMs > light.addedMs);
});

ok("every combination resolves cleanly without missing nodes", () => {
  const base = {
    short: "Cost",
    tag: "TECHNIQUE",
    title: "Cost",
    show: ["client", "gw", "users", "orders", "pay"],
    metrics: {},
    text: ["x"],
    learned: 1,
  };
  for (const replicas of [1, 2]) {
    for (const work of ["light", "heavy"]) {
      for (const downGw1 of [false, true]) {
        const { view, summary } = apiGatewayRules.resolve(base, { replicas, work }, { downGw1 });
        assert.ok(summary.includes("%"));
        for (const fl of view.flows ?? []) {
          assert.ok(view.show.includes(fl.from), `missing ${fl.from}`);
          assert.ok(view.show.includes(fl.to), `missing ${fl.to}`);
        }
      }
    }
  }
});

console.log(`${n} checks passed`);
