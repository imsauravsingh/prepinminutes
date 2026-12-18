// Structure checks for the owner-authored tradeoffs-technology-selection lesson (develop). Content is the owner's; these only guard the shape.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/tradeoffs-technology-selection.check.mjs
import assert from "node:assert/strict";
import { tradeoffsTechnologySelectionLesson as L } from "./tradeoffs-technology-selection.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
ok("starts with an overview, ends with a RECAP", () => {
  assert.ok(L.steps[0].overview);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("every step has a stage and text", () => {
  for (const s of L.steps) {
    assert.ok(s.overview || s.exchanges || s.explain || s.compare || s.simChapters || s.board || s.sim, s.short);
    assert.ok(s.text.length >= 1, s.short);
  }
});
ok("every simulation is valid", () => {
  for (const s of L.steps)
    for (const sim of [s.sim, ...(s.simChapters ?? []).map((c) => c.sim)].filter(Boolean)) assert.deepEqual(validateSim(sim), []);
});
console.log(`${n} checks passed`);
