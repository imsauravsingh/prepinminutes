// Checks every combination of the Monolith vs Microservices Try It rules.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/monolith.check.mjs
import assert from "node:assert/strict";
import { monolithRules, modelSplit } from "./monolith.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("monolith stays 0% errors even when inventory code is slow", () => {
  assert.equal(modelSplit({ arch: "mono", timeout: "none" }, { slowInv: false }).latencyMs, 25);
  assert.equal(modelSplit({ arch: "mono", timeout: "none" }, { slowInv: true }).errorPct, 0);
});

ok("microservices cascade without timeout, recover with 500 ms fallback", () => {
  const healthy = modelSplit({ arch: "micro", timeout: "none" }, { slowInv: false });
  const cascade = modelSplit({ arch: "micro", timeout: "none" }, { slowInv: true });
  const fb = modelSplit({ arch: "micro", timeout: "fb" }, { slowInv: true });
  assert.ok(cascade.latencyMs > healthy.latencyMs && cascade.errorPct === 40);
  assert.ok(fb.latencyMs < cascade.latencyMs && fb.errorPct < cascade.errorPct);
});

ok("every combination resolves cleanly with valid shown nodes", () => {
  const base = { short: "Split cost", tag: "TECHNIQUE", title: "x", show: [], metrics: {}, text: ["x"], learned: 1 };
  for (const arch of ["mono", "micro"]) {
    for (const timeout of ["none", "fb"]) {
      for (const slowInv of [false, true]) {
        const { view } = monolithRules.resolve(base, { arch, timeout }, { slowInv });
        for (const fl of view.flows ?? []) {
          assert.ok(view.show.includes(fl.from), fl.from);
          assert.ok(view.show.includes(fl.to), fl.to);
        }
      }
    }
  }
});

console.log(`${n} checks passed`);
