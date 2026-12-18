// PrepFlow with Configuration: checks for the Scaling rules.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/scaling.check.mjs
import assert from "node:assert/strict";
import { scalingRules as R, model, challenge, SIZES } from "./scaling.ts";

const base = { traffic: 3600, size: "s", servers: 1, crashed: "", budget: 0 };
const step = {
  short: "t",
  tag: "PROBLEM",
  title: "t",
  text: [],
  learned: 0,
  metrics: {},
  show: ["users", "s1", "db"],
  flows: [{ from: "s2", to: "db", kind: "request" }],
};
const rt0 = (v) => R.initRuntime(v);
const run = (v, rt = rt0(v)) => R.resolve(step, v, rt);
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const pctLoad = (v, id = "s1") => Math.round(model(v, rt0(v)).load[id] * 100);

ok("S1: capacity 1k/2k/4k and cost 1x/2.5x/6x", () => {
  assert.deepEqual(
    ["s", "m", "l"].map((k) => SIZES[k].cap),
    [1000, 2000, 4000],
  );
  assert.deepEqual(
    ["s", "m", "l"].map((k) => SIZES[k].cost),
    [1, 2.5, 6],
  );
  const caps = ["s", "m", "l"].map((size) => run({ ...base, size }).view.metrics.cap[0]);
  assert.deepEqual(caps, ["1,000", "2,000", "4,000"]);
});
ok("S1: load falls with size, cost rises faster than capacity, no balancer", () => {
  const loads = ["s", "m", "l"].map((size) => pctLoad({ ...base, size }));
  assert.deepEqual(loads, [360, 180, 90]);
  const costPerK = ["s", "m", "l"].map((k) => SIZES[k].cost / (SIZES[k].cap / 1000));
  assert.ok(costPerK[0] < costPerK[1] && costPerK[1] < costPerK[2]);
  const errs = ["s", "m", "l"].map((size) => model({ ...base, size }, rt0(base)).errRate);
  assert.ok(errs[0] > errs[1] && errs[1] > errs[2]);
  const p = ["s", "m", "l"].map((size) => model({ ...base, size }, rt0(base)).p95);
  assert.ok(p[0] >= p[1] && p[1] > p[2]);
  for (const size of ["s", "m", "l"]) assert.ok(!run({ ...base, size }).view.show.includes("lb"));
});
ok("S2: one large machine at 7,200 is still overloaded, summary says vertical limit", () => {
  const v = { ...base, size: "l", traffic: 7200 };
  const r = run(v);
  assert.ok(model(v, rt0(v)).load.s1 > 1);
  assert.equal(r.view.metrics.err[1], "bad");
  assert.equal(r.view.metrics.p95[1], "bad");
  assert.match(r.summary, /vertical limit reached/);
});
ok("S3: crashing the only server takes the service down", () => {
  const rt = R.onEvent("crash", base, rt0(base), 0).rt;
  const r = run(base, rt);
  assert.equal(r.view.metrics.err[0], "100%");
  assert.equal(r.view.metrics.healthy[0], "0/1");
  assert.equal(r.view.state.s1, "down");
  assert.ok(r.view.flows.some((f) => f.kind === "fail" && f.to === "s1"));
  assert.equal(R.eventLabel("crash", base, rt0(base)), "Crash the server");
  assert.equal(R.eventLabel("crash", base, rt), "Restore App 1");
});
ok("S4: 1 -> 3 servers: balancer, even split, 3k capacity, 3x cost, 3 s start delay", () => {
  const one = { ...base, traffic: 3000 };
  const three = { ...one, servers: 3 };
  let rt = R.onChange("servers", one, three, rt0(one), 0).rt;
  let m = model(three, rt);
  assert.equal(m.alive.length, 1); // still starting
  assert.ok(run(three, rt).view.show.includes("lb"));
  assert.equal(R.tick(three, rt, 2), null);
  rt = R.tick(three, rt, 3).rt;
  m = model(three, rt);
  assert.equal(m.alive.length, 3);
  for (const id of ["s1", "s2", "s3"]) assert.equal(Math.round((m.share[id] / three.traffic) * 100), 33);
  assert.equal(m.capacity, 3000);
  assert.equal(m.cost, 3);
  assert.equal(run(three, rt).view.metrics.cost[0], "3x");
});
ok("S5: crashing one of 3 keeps the service up; shortfall shows errors", () => {
  const v = { ...base, servers: 3, size: "m", traffic: 3600 };
  let rt = R.onEvent("crash", v, rt0(v), 0).rt;
  let m = model(v, rt);
  assert.equal(m.alive.length, 2);
  assert.ok(m.errRate < 0.01);
  assert.ok(m.load[m.alive[0]] > 0.8);
  assert.match(run(v, rt).summary, /headroom/);
  const w = { ...v, size: "s", traffic: 3000 }; // 2 left = 2000 < 3000
  rt = R.onEvent("crash", w, rt0(w), 0).rt;
  m = model(w, rt);
  assert.ok(m.errRate > 0.3);
  assert.match(run(w, rt).summary, /do not fit/);
});
ok("S6: traffic past capacity drops requests and degrades p95 and errors", () => {
  for (const v of [base, { ...base, servers: 3, traffic: 9000 }, { ...base, size: "l", servers: 2, traffic: 12000 }]) {
    const m = model(v, rt0(v));
    assert.ok(m.dropped.s1 > 0);
    assert.ok(m.p95 > 900);
    assert.ok(m.errRate > 0.05);
    assert.match(run(v).view.badges.s1.text, /dropped/);
  }
});
ok("S7: the challenge is solvable two ways, and a single large machine fails", () => {
  const goal = { traffic: 5000, budget: 20 };
  const passing = [];
  const failing = [];
  for (const size of ["s", "m", "l"])
    for (const servers of [1, 2, 3, 4])
      (challenge({ ...goal, size, servers }).met ? passing : failing).push(`${size}x${servers}`);
  assert.deepEqual([...passing].sort(), ["lx3", "mx4"]);
  assert.ok(passing.length >= 2);
  assert.ok(failing.includes("lx1"));
  assert.ok(!challenge({ ...goal, size: "l", servers: 4 }).met, "four large machines are over budget");
  assert.ok(!challenge({ ...goal, size: "l", servers: 2 }).met, "two large machines do not survive a crash");
  // a passing setup really does survive a crash with no errors
  for (const [size, servers] of [
    ["m", 4],
    ["l", 3],
  ]) {
    const v = { ...base, ...goal, size, servers };
    const rt = R.onEvent("crash", v, rt0(v), 0).rt;
    assert.ok(model(v, rt).errRate < 0.01, `${size}x${servers} survives a crash`);
    assert.match(run(v).summary, /^Target met/);
  }
  const bad = { ...base, ...goal, size: "l", servers: 1 };
  assert.match(run(bad).summary, /^Not met/);
});
ok("crash option is disabled only when nothing runs; removing the crashed server clears it", () => {
  const v = { ...base, servers: 3 };
  let rt = R.onEvent("crash", v, rt0(v), 0).rt;
  assert.equal(rt.crashed, "s3");
  rt = R.onChange("servers", v, { ...v, servers: 2 }, rt, 1).rt;
  assert.equal(rt.crashed, null);
  assert.deepEqual(R.disabled(v, rt0(v)), {});
});

// every combination: no contradictory views
let combos = 0;
for (const traffic of [500, 3000, 7200, 12000])
  for (const servers of [1, 2, 3, 4])
    for (const size of ["s", "m", "l"])
      for (const crashed of ["", "s1", "s2"]) {
        const v = { traffic, servers, size, crashed, budget: 0 };
        const { view } = R.resolve(step, v, rt0(v));
        const st = view.state || {};
        const down = Object.keys(st).filter((k) => st[k] === "down");
        const alive = view.show.filter((id) => /^s\d$/.test(id) && st[id] !== "down" && st[id] !== "ghost");
        assert.equal(view.metrics.healthy[0], `${alive.length}/${servers}`);
        assert.equal(view.show.includes("lb"), servers >= 2, "balancer only with 2+ servers");
        assert.equal(view.show.filter((id) => /^s\d$/.test(id)).length, servers);
        for (const f of view.flows) {
          assert.ok(view.show.includes(f.from) && view.show.includes(f.to), `flow to hidden node ${f.from}>${f.to}`);
          if (f.kind === "fail") assert.ok(down.includes(f.to), "fail dots only into a dead server");
          if (down.includes(f.from)) assert.fail("dead server sends traffic");
        }
        combos++;
      }
console.log(`ok - ${combos} combinations without contradictions`);
console.log(`${n + 1} checks passed`);
