// PrepFlow with Configuration: checks for the Availability rules.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/availability.check.mjs
import assert from "node:assert/strict";
import { availabilityRules as R, model, fmtDur, fmtPct, YEAR_S } from "./availability.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const step = { short: "t", tag: "PROBLEM", title: "t", text: [], learned: 0, metrics: {}, show: ["user", "app"] };
const v = (o) => ({ mode: "single", target: 99.9, part: 99.9, count: 1, shared: false, ...o });
const run = (o) => R.resolve(step, v(o), {});

ok("S1: nines to downtime per year, month and day", () => {
  const want = [
    [99, "3.65 days", "7.3 h", "14.4 min"],
    [99.9, "8.76 h", "43.8 min", "1.44 min"],
    [99.99, "52.6 min", "4.38 min", "8.64 s"],
    [99.999, "5.26 min", "26.3 s", "864 ms"],
  ];
  for (const [t, y, m, d] of want) {
    const x = model(v({ target: t }));
    assert.equal(fmtDur(x.year), y, `${t} year`);
    assert.equal(fmtDur(x.month), m, `${t} month`);
    assert.equal(fmtDur(x.day), d, `${t} day`);
  }
});
ok("each extra nine is 10x less downtime", () => {
  const y = [99, 99.9, 99.99, 99.999].map((t) => model(v({ target: t })).year);
  for (let i = 1; i < y.length; i++) near(y[i - 1] / y[i], 10, 1e-6);
  near(model(v({ target: 99 })).year / 86400, 3.65, 1e-9);
});
ok("S2: three 99.9% in series = 99.7%, about 26 h a year, worse than one part", () => {
  const x = model(v({ mode: "serial", count: 3 }));
  assert.equal(fmtPct(x.u), "99.7%");
  assert.equal(fmtDur(x.year), "26.3 h");
  assert.ok(x.u > model(v({ mode: "serial", count: 1 })).u);
  near(1 - x.u, 0.999 ** 3, 1e-12);
});
ok("S3: two 99% in parallel = 99.99%, 52.6 min a year", () => {
  const x = model(v({ mode: "parallel", part: 99, count: 2 }));
  assert.equal(fmtPct(x.u), "99.99%");
  assert.equal(fmtDur(x.year), "52.6 min");
});
ok("two 99.9% in parallel = 99.9999%", () => {
  assert.equal(fmtPct(model(v({ mode: "parallel", count: 2 })).u), "99.9999%");
});
ok("S4: a shared 99.9% balancer caps the pool at about 99.9%", () => {
  const x = model(v({ mode: "parallel", part: 99, count: 2, shared: true }));
  assert.equal(fmtPct(x.u), "99.9%");
  assert.ok(x.u > 0.001);
  const four = model(v({ mode: "parallel", part: 99.99, count: 4, shared: true }));
  assert.ok(four.u > 0.001 && four.u < 0.00101);
});
ok("a pool of one part is the part; serial of one is the part", () => {
  near(model(v({ mode: "parallel", part: 99, count: 1 })).u, 0.01, 1e-12);
  near(model(v({ mode: "serial", part: 99, count: 1 })).u, 0.01, 1e-12);
});
ok("shared toggle has no effect in serial mode and is disabled there", () => {
  assert.equal(model(v({ mode: "serial", count: 3, shared: true })).u, model(v({ mode: "serial", count: 3 })).u);
  assert.ok(R.disabled(v({ mode: "serial" }), {}).shared);
  assert.deepEqual(R.disabled(v({ mode: "parallel" }), {}), {});
});
ok("view: shown parts follow the count; at most 3 floating labels; flows only between shown nodes", () => {
  for (const mode of ["single", "serial", "parallel"])
    for (const count of [1, 2, 3, 4])
      for (const shared of [false, true]) {
        const { view } = run({ mode, count, shared });
        const shown = new Set(view.show);
        for (const f of view.flows) assert.ok(shown.has(f.from) && shown.has(f.to), `${mode}${count} ${f.from}>${f.to}`);
        for (const id of [...Object.keys(view.badges), ...Object.keys(view.state)]) assert.ok(shown.has(id), id);
        const labels = Object.keys(view.badges).length + Object.keys(view.captions ?? {}).length;
        assert.ok(labels <= 3, `${mode}${count}: ${labels} labels`);
      }
  assert.deepEqual(run({ mode: "serial", count: 2 }).view.show, ["user", "s1", "s2"]);
  assert.deepEqual(run({ mode: "parallel", count: 3 }).view.show, ["user", "lb", "r1", "r2", "r3"]);
});
ok("summary names the independence assumption and the shared cap", () => {
  assert.match(run({ mode: "parallel", part: 99, count: 2 }).summary, /independently/);
  assert.match(run({ mode: "parallel", part: 99, count: 2, shared: true }).summary, /caps it/);
  assert.match(run({ mode: "serial", count: 3 }).summary, /worse than any single part/);
});
ok("fmtPct shows just enough nines", () => {
  assert.equal(fmtPct(0.01), "99%");
  assert.equal(fmtPct(0.001), "99.9%");
  assert.equal(fmtPct(0.0001), "99.99%");
  assert.equal(fmtPct(0.00001), "99.999%");
  assert.equal(YEAR_S, 31536000);
});
console.log(`${n} checks passed`);
