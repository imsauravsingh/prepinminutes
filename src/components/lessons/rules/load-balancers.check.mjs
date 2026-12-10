// PrepFlow with Configuration: checks for the Load Balancers rules.
// Run: node src/components/lessons/rules/load-balancers.check.mjs
import assert from "node:assert/strict";
import { loadBalancerRules as R, model } from "./load-balancers.ts";

const base = { traffic: 3600, servers: 3, algo: "rr", hc: false, slow: false, crashed: "" };
const step = {
  short: "t",
  tag: "PROBLEM",
  title: "t",
  text: [],
  learned: 0,
  metrics: {},
  show: ["users", "lb", "s1", "s2", "s3", "db"],
  flows: [{ from: "s2", to: "db", kind: "request" }],
};
const rt0 = (v) => R.initRuntime(v);
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("even split at 60%", () => {
  const m = model(base, rt0(base));
  for (const id of ["s1", "s2", "s3"]) assert.equal(Math.round(m.load[id] * 100), 60);
  assert.equal(m.p95, 120);
});
ok("round robin overloads slow App 2, least connections fixes it", () => {
  const v = { ...base, slow: true };
  assert.ok(model(v, rt0(v)).load.s2 >= 1);
  const w = { ...v, algo: "least" };
  assert.ok(model(w, rt0(w)).load.s2 < 0.8);
});
ok("crash without health checks loses 1/3", () => {
  const v = { ...base, crashed: "s3" };
  const m = model(v, rt0(v));
  assert.ok(Math.abs(m.errRate - 0.334) < 0.01);
});
ok("crash with health checks: detected at entry, no errors", () => {
  const v = { ...base, crashed: "s3", hc: true };
  const m = model(v, rt0(v));
  assert.ok(m.errRate < 0.01);
  assert.equal(m.alive.length, 2);
});
ok("health check notices a new crash after 5 s, not before", () => {
  const v = { ...base, hc: true };
  let rt = R.onEvent("crash", v, rt0(v), 10).rt;
  assert.equal(R.tick(v, rt, 14), null);
  rt = R.tick(v, rt, 15).rt;
  assert.equal(rt.detected, true);
});
ok("adding a server boots for 3 s with no traffic", () => {
  const v = { ...base, servers: 4 };
  let rt = R.onChange("servers", base, v, rt0(base), 0).rt;
  assert.equal(model(v, rt).share.s4, undefined);
  rt = R.tick(v, rt, 3).rt;
  assert.ok(model(v, rt).share.s4 > 0);
});
ok("spike triples traffic for 10 s", () => {
  let rt = R.onEvent("spike", base, rt0(base), 0).rt;
  assert.equal(model(base, rt).traffic, 10800);
  rt = R.tick(base, rt, 10).rt;
  assert.equal(model(base, rt).traffic, 3600);
});
ok("removing the crashed server clears the crash", () => {
  const v = { ...base, servers: 4 };
  let rt = R.onEvent("crash", v, rt0(v), 0).rt;
  assert.equal(rt.crashed, "s4");
  rt = R.onChange("servers", v, base, rt, 1).rt;
  assert.equal(rt.crashed, null);
});
ok("after a crash the button restores it", () => {
  const v = { ...base, servers: 2 };
  let rt = R.onEvent("crash", v, rt0(v), 0).rt;
  assert.equal(R.eventLabel("crash", v, rt), "Restore App 2");
  rt = R.onEvent("crash", v, rt, 1).rt;
  assert.equal(rt.crashed, null);
});
ok("spike button is disabled while a spike runs", () => {
  const rt = R.onEvent("spike", base, rt0(base), 0).rt;
  assert.ok(R.disabled(base, rt).spike);
});

// every combination: no contradictory views
let combos = 0;
for (const traffic of [1200, 3600, 7200])
  for (const servers of [2, 3, 4])
    for (const algo of ["rr", "least"])
      for (const hc of [false, true])
        for (const crashed of ["", "s2"])
          for (const slow of [false, true]) {
            const v = { traffic, servers, algo, hc, slow, crashed };
            const { view } = R.resolve(step, v, rt0(v));
            const st = view.state || {};
            const down = Object.keys(st).filter((k) => st[k] === "down");
            const alive = view.show.filter((id) => /^s\d$/.test(id) && st[id] !== "down" && st[id] !== "ghost");
            assert.equal(view.metrics.healthy[0], `${alive.length}/${servers}`);
            for (const f of view.flows) {
              assert.ok(view.show.includes(f.from) && view.show.includes(f.to), "flow to hidden node");
              if (f.kind === "fail") assert.ok(down.includes(f.to), "fail dots only into a dead server");
              if (down.includes(f.from)) assert.fail("dead server sends traffic");
            }
            if (hc && crashed) assert.ok(!view.flows.some((f) => f.kind === "fail"), "detected server still fails");
            combos++;
          }
console.log(`ok - ${combos} combinations without contradictions`);
console.log(`${n + 1} checks passed`);
