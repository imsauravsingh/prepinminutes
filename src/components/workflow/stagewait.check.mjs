// Checks every StageWait and RaceWait scene written as data: each choice combination has a case, every stage and result has words.
import assert from "node:assert/strict";

import * as balancer from "../../content/lessons/system-design/workflows/balancer.ts";
import * as dbmodel from "../../content/lessons/system-design/workflows/dbmodel.ts";
import * as caching from "../../content/lessons/system-design/workflows/caching.ts";
import * as cdn from "../../content/lessons/system-design/workflows/cdn.ts";
import { caseKey } from "./stageRules.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const all = Object.values({ ...balancer, ...dbmodel, ...caching, ...cdn });
const combos = (spec) => spec.choices.reduce((acc, ch) => acc.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);

ok("every StageWait case exists for every choice, with 2+ stages, words and a result", () => {
  const stage = all.filter((s) => s.kind === "stage-wait");
  assert.ok(stage.length >= 5);
  for (const spec of stage) {
    for (const ch of spec.choices) assert.ok(ch.options.some(([v]) => v === ch.start), `${spec.heading}: start`);
    for (const pick of combos(spec)) {
      const run = spec.cases[caseKey(spec, pick)];
      assert.ok(run, `${spec.heading}: ${JSON.stringify(pick)}`);
      assert.ok(run.stages.length >= 2 && run.stages.length <= 5);
      for (const st of run.stages) {
        assert.ok(st.title && st.text && st.cols.length && st.facts.length >= 2 && st.facts.length <= 4, `${spec.heading}: ${st.title}`);
        if (st.wires) assert.equal(st.wires.length, st.cols.length - 1);
        for (const f of st.facts) assert.ok(f.name && f.value);
      }
      assert.ok(run.out.title && run.out.cost && run.out.why.length);
    }
  }
});
ok("every Compare scene has 2 or 3 lanes, 4 moments, one lane cell each, a differs mark and sections", () => {
  for (const spec of all.filter((s) => s.kind === "race-wait")) {
    assert.ok(spec.lanes.length >= 2 && spec.lanes.length <= 3);
    assert.equal(spec.steps.length, 4, spec.title);
    for (const m of spec.steps) assert.equal(m.lanes.length, spec.lanes.length, `${spec.title}: ${m.name}`);
    assert.ok(spec.steps.some((m) => m.differs), spec.title);
    assert.ok(spec.sections.length >= 3);
  }
});
const { runBalance, balanceFacts } = await import("./balanceRules.ts");
ok("every BalanceWait scene: each choice combination has stages with words, 3 facts and a result", () => {
  const specs = all.filter((s) => s.kind === "balance-wait");
  assert.ok(specs.length >= 4);
  for (const spec of specs)
    for (const pick of combos(spec)) {
      const run = runBalance(spec, pick);
      assert.ok(run.stages.length >= 3 && run.stages.length <= 4, spec.heading);
      for (const st of run.stages) {
        assert.ok(spec.say[st]?.title && spec.say[st].text, `${spec.heading}: ${st}`);
        const f = balanceFacts(spec, pick, st);
        assert.equal(f.length, 3, `${spec.heading}: ${st}`);
        for (const x of f) assert.ok(x.name && x.value);
      }
      const out = spec.out[run.outcome];
      assert.ok(out?.title && out.cost && out.why.length, `${spec.heading}: ${run.outcome}`);
    }
});
console.log(`${n} checks passed`);
