// PrepFlow with Configuration: checks for the Intro to System Design rules.
// Run: node src/components/lessons/rules/intro-system-design.check.mjs
import assert from "node:assert/strict";
import { introRules as R, model, peakRps, FAILOVER } from "./intro-system-design.ts";

const step = { short: "t", tag: "PROBLEM", title: "t", text: [], learned: 0, metrics: {}, show: ["users"] };
const rt0 = (v) => R.initRuntime(v);
const view = (v, rt = rt0(v)) => R.resolve(step, v, rt).view;
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("estimate: 2M users ≈ 1,852 req/s at peak", () => assert.equal(Math.round(peakRps(2)), 1852));
ok("one machine copes at 0.5M users", () => {
  const v = { users: 0.5, servers: 1 };
  const m = model(v, rt0(v));
  assert.ok(m.appLoad < 0.5 && m.errRate < 0.01);
});
ok("one app server is short at 2M users, the database is not yet", () => {
  const v = { users: 2, servers: 1 };
  const m = model(v, rt0(v));
  assert.ok(m.appLoad > 1 && m.dbLoad < 0.95 && m.errRate > 0.1);
});
ok("three app servers move the bottleneck to the database", () => {
  const v = { users: 2, servers: 3 };
  const m = model(v, rt0(v));
  assert.ok(m.appLoad < 0.5 && m.dbLoad > 1);
});
ok("cache brings the database under 50%", () => {
  const v = { users: 2, servers: 3, cache: true };
  const m = model(v, rt0(v));
  assert.ok(m.dbLoad < 0.5 && m.errRate < 0.01);
});
ok("queue takes the email off the p95", () => {
  const a = { users: 2, servers: 3, cache: true };
  const b = { ...a, queue: true };
  assert.ok(model(a, rt0(a)).p95 > 400 && model(b, rt0(b)).p95 < 100);
});
ok("database down without a replica fails about 1 in 3", () => {
  const v = { users: 2, servers: 3, cache: true, queue: true, dbdown: true };
  assert.ok(Math.abs(model(v, rt0(v)).errRate - 0.32) < 0.01);
});
ok(`replica takes over after ${FAILOVER} s`, () => {
  const v = { users: 2, servers: 3, cache: true, queue: true, replica: true };
  let rt = R.onEvent("dbcrash", v, rt0(v), 0).rt;
  assert.ok(model(v, rt).errRate > 0.3);
  assert.equal(R.tick(v, rt, FAILOVER - 1), null);
  rt = R.tick(v, rt, FAILOVER).rt;
  assert.ok(rt.promoted && model(v, rt).errRate < 0.01);
});
ok("spike ×5 then back to normal", () => {
  const v = { users: 2, servers: 3, cache: true, queue: true };
  let rt = R.onEvent("spike", v, rt0(v), 0).rt;
  assert.ok(model(v, rt).traffic > 9000);
  assert.ok(R.disabled(v, rt).spike);
  rt = R.tick(v, rt, 10).rt;
  assert.equal(rt.spikeUntil, 0);
});

ok("every combination: picture, numbers and badges agree", () => {
  let combos = 0;
  for (const users of [0.5, 1, 2, 4, 8])
    for (const servers of [1, 2, 3])
      for (const cache of [false, true])
        for (const queue of [false, true])
          for (const replica of [false, true])
            for (const dbdown of [false, true]) {
              const v = { users, servers, cache, queue, replica, dbdown };
              const s = view(v);
              const m = model(v, rt0(v));
              const shown = new Set(s.show);
              combos++;
              const where = JSON.stringify(v);
              assert.equal(shown.has("lb"), servers > 1, where);
              assert.equal(shown.has("app"), servers === 1, where);
              assert.equal(shown.has("cache"), cache, where);
              assert.equal(shown.has("queue") && shown.has("worker"), queue, where);
              assert.equal(shown.has("replica"), replica, where);
              for (const f of s.flows) assert.ok(shown.has(f.from) && shown.has(f.to), `flow ${f.from}→${f.to} ${where}`);
              for (const id of Object.keys(s.badges)) assert.ok(shown.has(id), `badge on hidden ${id} ${where}`);
              for (const id of Object.keys(s.meters)) assert.ok(shown.has(id), `meter on hidden ${id} ${where}`);
              assert.ok(m.p95 >= Math.max(m.readMs, m.writeMs), where);
              // a dead database with no replica always shows errors and a red database
              if (dbdown && !replica) assert.ok(m.errRate > 0.3 && s.state.db === "down", where);
              if (dbdown && replica) assert.ok(s.badges.replica.text.startsWith("promoted"), where);
              // single points of failure listed match the parts on screen
              const spof = s.metrics.spof[0];
              assert.equal(spof.includes("load balancer"), servers > 1, where);
              assert.equal(spof.includes("app server"), servers === 1, where);
              assert.equal(spof.includes("database"), !replica || dbdown, where);
              // nothing overloaded shows no drop badges
              if (m.appLoad <= 1) for (const id of ["app", "app1"]) assert.ok(!s.badges[id]?.text.includes("dropped"), where);
              if (m.errRate < 0.01) assert.equal(s.metrics.err[1], "good", where);
            }
  assert.equal(combos, 240);
});

console.log(`${n} checks passed`);
