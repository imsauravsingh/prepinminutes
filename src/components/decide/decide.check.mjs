// PIM Decide: run with
// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/decide/decide.check.mjs
import assert from "node:assert/strict";
import { decideMoments, fullStory, validateDecide } from "./decideRules.ts";
import { CDN_DECIDE_CASES } from "../../content/lessons/system-design/workflows/cdn-decide.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n += 1;
  console.log(`ok - ${name}`);
};

const sample = (over = {}) => ({
  id: "x",
  incident: "X",
  icon: "clock",
  tempting: "t",
  better: "b",
  verdict: "v",
  steps: ["a", "b", "c"],
  story: {
    problem: [{ cap: "p", pops: [{ name: "Edge", chips: [{ t: "f", tone: "good" }] }], users: [{ name: "U" }], flow: "edge", origin: { load: 0.1 } }],
    why: [{ cap: "w", pops: [{ name: "Edge", chips: [] }], users: [{ name: "U" }], flow: "none", origin: { load: 0.1 } }],
    fix: [{ cap: "f", pops: [{ name: "Edge", chips: [] }], users: [{ name: "U" }], flow: "none", origin: { load: 0.1 } }],
  },
  ...over,
});

ok("the CDN incidents are valid", () => assert.deepEqual(validateDecide(CDN_DECIDE_CASES), []));
ok("every incident has beats in all three phases, in order problem, why, fix", () => {
  for (const c of CDN_DECIDE_CASES) {
    const phases = fullStory(c.story).map((x) => x.phase);
    assert.ok(["problem", "why", "fix"].every((p) => phases.includes(p)));
    assert.deepEqual(phases, [...phases].sort((a, b) => ["problem", "why", "fix"].indexOf(a) - ["problem", "why", "fix"].indexOf(b)));
  }
});
ok("Back/Next points: three per incident, incident by incident", () => {
  const m = decideMoments(CDN_DECIDE_CASES);
  assert.equal(m.length, CDN_DECIDE_CASES.length * 3);
  assert.match(m[0].label, /Old JS after a deploy: The problem/);
  assert.match(m[1].label, /Why it happens/);
  assert.match(m[3].label, /Viral video overloads the origin: The problem/);
});
ok("the validator catches a mark that points at nothing", () => {
  const c = sample();
  c.story.problem[0].marks = [{ on: "chip", i: 3, text: "x" }];
  c.story.why[0].marks = [{ on: "shield" }];
  c.story.fix[0].marks = [{ on: "badge" }, { on: "user", i: 2 }];
  assert.equal(validateDecide([c]).length, 4);
});
ok("the validator catches empty phases and long labels", () => {
  const c = sample();
  c.story.fix = [];
  c.story.problem[0].marks = [{ on: "origin", text: "a label that is far too long to fit in the picture" }];
  assert.equal(validateDecide([c]).length, 2);
});
console.log(`${n} checks passed`);
