// Unit checks for the ring maths. Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/ring.check.mjs
import assert from "node:assert/strict";
import { ringArcAngles, ringKey } from "./ring.ts";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

const eq = ringArcAngles([{}, {}, {}, {}]);
eq.forEach((a, i) => {
  near(a.t0, i / 4);
  near(a.t1, (i + 1) / 4);
});
console.log("ok - equal arcs without size");

const w = ringArcAngles([{ size: 1 }, { size: 2 }, { size: 1 }]);
near(w[0].t1 - w[0].t0, 0.25);
near(w[1].t1 - w[1].t0, 0.5);
near(w[2].t1 - w[2].t0, 0.25);
near(w[1].t0, 0.25);
near(w[2].t1, 1);
console.log("ok - sizes [1,2,1] give 25/50/25");

assert.deepEqual(ringKey({ at: 0.3, tone: "moved", label: "k" }), { at: 0.3, tone: "moved", label: "k" });
assert.equal(ringKey({ at: 0.7 }).at, 0.7);
assert.deepEqual(ringKey(0.5), { at: 0.5, tone: "default" });
console.log("ok - keys keep at");
