// PrepFlow with Configuration: checks for the Cache rules (illustrative hit-ratio model).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/cache.check.mjs
import assert from "node:assert/strict";
import { cacheRules as R, model, fmtMs, CACHE_MS, DB_MS, DB_CAPACITY } from "./cache.ts";

const step = {
  short: "t",
  tag: "TECHNIQUE",
  title: "t",
  text: [],
  learned: 0,
  metrics: {},
  show: ["users", "app", "cache", "db"],
};
const run = (v) => R.resolve(step, v, R.initRuntime(v));
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const v = (hitRatio, traffic = 10000) => ({ hitRatio, traffic });

ok("fixed numbers: cache 1 ms, database 20 ms, capacity 2,000/s", () => {
  assert.deepEqual([CACHE_MS, DB_MS, DB_CAPACITY], [1, 20, 2000]);
});
ok("S2: 10,000 req/s at 0/50/80/90/99%: avg 21/11/5/3/1.2 ms, database 10,000/5,000/2,000/1,000/100", () => {
  const rows = [0, 50, 80, 90, 99].map((h) => model(v(h)));
  [21, 11, 5, 3, 1.2].forEach((x, i) => near(rows[i].avgMs, x, 1e-9));
  [10000, 5000, 2000, 1000, 100].forEach((x, i) => near(rows[i].dbQps, x, 1e-9));
  assert.deepEqual(
    rows.map((m) => fmtMs(m.avgMs)),
    ["21 ms", "11 ms", "5 ms", "3 ms", "1.2 ms"],
  );
});
ok("S2: capacity 2,000/s: overloaded at 0% and 50%, at limit at 80%, healthy at 90% and 99%", () => {
  assert.deepEqual(
    [0, 50, 80, 90, 99].map((h) => model(v(h)).status),
    ["over", "over", "limit", "ok", "ok"],
  );
  const r = run(v(0));
  assert.equal(r.view.state.db, "busy");
  assert.equal(r.view.badges.db.tone, "bad");
  assert.equal(r.view.metrics.db[1], "bad");
  assert.equal(r.view.meters.db, 100);
  assert.match(r.summary, /overloaded/);
  assert.equal(run(v(80)).view.badges.db, undefined);
  assert.match(run(v(80)).summary, /at its limit/);
  assert.equal(run(v(90)).view.metrics.db[1], "good");
  assert.equal(run(v(90)).view.state.db, "ok");
});
ok("a useless cache is slower than no cache; a good one is much faster", () => {
  assert.ok(model(v(0)).speedup < 1);
  assert.match(run(v(0)).summary, /slower than no cache \(20 ms\)/);
  assert.equal(run(v(0)).view.metrics.avg[1], "bad");
  near(model(v(90)).speedup, 20 / 3);
  assert.match(run(v(90)).summary, /avg 3 ms vs 20 ms with no cache/);
});
ok("S3: traffic 5,000 to 10,000 at 90%: database 500 to 1,000, average unchanged at 3 ms", () => {
  const a = model(v(90, 5000));
  const b = model(v(90, 10000));
  assert.equal(a.dbQps, 500);
  assert.equal(b.dbQps, 1000);
  assert.equal(a.avgMs, b.avgMs);
  const log = R.onChange("traffic", v(90, 5000), v(90, 10000), {}, 0).log[0].text;
  assert.match(log, /500 → 1,000/);
  assert.match(log, /3 ms/);
  assert.match(log, /absorbs load/);
});
ok("traffic 1,000: even a 0% hit ratio fits the database (50% busy)", () => {
  assert.equal(model(v(0, 1000)).status, "ok");
});
ok("90% to 99% cuts database load 10x; 0% to 50% only 2x", () => {
  near(model(v(90)).dbQps / model(v(99)).dbQps, 10);
  near(model(v(0)).dbQps / model(v(50)).dbQps, 2);
});
ok("hit ratio change log names both ends", () => {
  const t = R.onChange("hitRatio", v(80), v(90), {}, 0).log[0].text;
  assert.match(t, /80% → 90%/);
  assert.match(t, /5 ms → 3 ms/);
  assert.match(t, /2,000 → 1,000/);
});
ok("flows use only the four shown nodes and tiles are filled", () => {
  const ids = new Set(step.show);
  for (const h of [0, 50, 99]) {
    const r = run(v(h));
    for (const f of r.view.flows) assert.ok(ids.has(f.from) && ids.has(f.to));
    assert.deepEqual(Object.keys(r.view.metrics).sort(), ["avg", "db", "hit"]);
  }
  // at most 3 floating labels: two captions and the overload badge
  const r = run(v(0));
  assert.ok(Object.keys(r.view.captions).length + Object.keys(r.view.badges).length <= 3);
});
ok("text values arrive as strings; out-of-range clamps; pure; format", () => {
  assert.equal(model({ hitRatio: "90", traffic: "5000" }).dbQps, 500);
  assert.equal(model(v(150)).hitRatio, 99);
  assert.deepEqual(run(v(90)), run(v(90)));
  assert.equal(R.format("traffic", 10000), "10,000 req/s");
  assert.equal(R.format("hitRatio", 90), "90%");
  assert.deepEqual(R.disabled(v(1), {}), {});
  assert.ok(R.isIdle({}, v(1)));
});
console.log(`${n} checks passed`);
