// PrepFlow with Configuration: checks for the Latency rules (simplified single-queue model).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/lessons/rules/latency.check.mjs
import assert from "node:assert/strict";
import { latencyRules as R, model, CEILING_MS } from "./latency.ts";

const step = { short: "t", tag: "PROBLEM", title: "t", text: [], learned: 0, metrics: {}, show: ["users", "queue", "server"] };
const run = (v) => R.resolve(step, v, R.initRuntime(v));
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const q = (traffic, workers = 4, serviceMs = 20) => ({ traffic, workers, serviceMs, mode: "queue" });
const little = (traffic, workers, serviceMs) => ({ traffic, workers, serviceMs, mode: "little" });

ok("S1: 100 req/s x 40 ms = 4 in flight = 4 workers, just enough", () => {
  const m = model(little(100, 4, 40));
  assert.equal(m.inFlight, 4);
  assert.equal(m.needed, 4);
  const r = run(little(100, 4, 40));
  assert.equal(r.view.metrics.flight[0], "4.0");
  assert.match(r.summary, /100 req\/s × 40 ms = 4\.0 in flight/);
  assert.match(r.summary, /just enough, no spare/);
});
ok("S1: 200 req/s x 40 ms = 8 in flight, 4 workers: need 8; 8 workers: just enough; 240 needs 10", () => {
  assert.match(run(little(200, 4, 40)).summary, /8\.0 in flight · 4 workers: not enough, need 8/);
  assert.match(run(little(200, 8, 40)).summary, /just enough/);
  assert.equal(model(little(240, 8, 40)).needed, 10);
  assert.match(run(little(60, 8, 40)).summary, /enough, with spare/);
  assert.equal(run(little(200, 4, 40)).view.metrics.flight[1], "bad");
});
ok("interview example: 2,000 req/s x 50 ms = 100 in flight", () => {
  assert.equal(model({ traffic: 2000, serviceMs: 50, workers: 8, mode: "little" }).inFlight, 100);
});
ok("S2: capacity 200; utilisation 10/50/80/90/97.5; avg ~22/40/100/200/800; p95 about 3x avg", () => {
  const rows = [20, 100, 160, 180, 195].map((t) => model(q(t)));
  assert.equal(rows[0].capacity, 200);
  [10, 50, 80, 90, 97.5].forEach((u, i) => near(rows[i].utilisation * 100, u, 0.01));
  [22.2, 40, 100, 200, 800].forEach((w, i) => near(rows[i].avg, w, 0.5));
  rows.forEach((m) => {
    near(m.p95 / m.avg, 3, 0.001);
    near(m.p50 / m.avg, 0.69, 0.001);
    assert.ok(!m.overloaded);
  });
  rows.forEach((m, i) => near(m.throughput, [20, 100, 160, 180, 195][i], 1e-9));
});
ok("S2: latency near service time to 50%, clearly bigger at 80%, shoots up past 90%", () => {
  const w = (t) => model(q(t)).avg;
  assert.ok(w(100) <= 2 * 20);
  assert.ok(w(160) >= 4 * 20);
  assert.ok(w(180) > 2 * w(160) - 1 && w(195) > 3 * w(180));
  const avgs = [20, 60, 100, 140, 160, 180, 195].map(w);
  avgs.forEach((x, i) => i && assert.ok(x > avgs[i - 1]));
});
ok("S3: 240 req/s is above capacity 200: throughput capped, overloaded, red, queue full", () => {
  const m = model(q(240));
  assert.ok(m.overloaded);
  assert.equal(m.throughput, 200);
  assert.equal(m.avg, CEILING_MS);
  const r = run(q(240));
  assert.match(r.summary, /OVERLOADED/);
  assert.equal(r.view.metrics.avg[1], "bad");
  assert.equal(r.view.metrics.p95[1], "bad");
  assert.equal(r.view.metrics.thr[0], "200");
  assert.equal(r.view.metrics.flight[0], "growing");
  assert.equal(r.view.queues.queue, 8);
  assert.equal(r.view.badges.server.tone, "bad");
  assert.equal(r.view.meters.server, 100);
});
ok("S4: 8 workers at 160 req/s: utilisation 40%, latency falls toward service time, service time field unchanged", () => {
  const a = model(q(160, 4));
  const b = model(q(160, 8));
  near(b.utilisation, 0.4, 1e-9);
  assert.equal(b.capacity, 400);
  assert.equal(b.serviceMs, 20);
  near(b.avg, 33.3, 0.1);
  assert.ok(b.avg < a.avg / 2);
  assert.ok(b.avg >= b.serviceMs);
  const r = R.onChange("workers", q(160, 4), q(160, 8), {}, 0);
  assert.match(r.log[0].text, /One request still takes 20 ms alone/);
});
ok("little's law holds in the queue model: in flight = throughput x avg", () => {
  const m = model(q(160));
  near(m.inFlight, (160 * 100) / 1000, 1e-9);
});
ok("nothing overloaded below 99%; exactly 99% is overloaded", () => {
  assert.ok(!model(q(195)).overloaded);
  assert.ok(model(q(198)).overloaded);
  assert.ok(model(q(200)).overloaded);
});
ok("every shown node exists in the scene it draws", () => {
  const f = run(q(100)).view.flows.map((x) => [x.from, x.to]);
  assert.deepEqual(f, [
    ["users", "queue"],
    ["queue", "server"],
  ]);
  assert.deepEqual(
    run(little(100, 4, 40)).view.flows.map((x) => [x.from, x.to]),
    [["users", "server"]],
  );
});
ok("choice control values arrive as text and still count", () => {
  assert.equal(model({ traffic: 100, workers: 4, serviceMs: "40", mode: "little" }).inFlight, 4);
  assert.equal(model({ traffic: 100, workers: 4, serviceMs: "10", mode: "queue" }).capacity, 400);
});
ok("module is pure: same values, same view; format and disabled behave", () => {
  assert.deepEqual(run(q(100)), run(q(100)));
  assert.equal(R.format("traffic", 1000), "1,000 req/s");
  assert.equal(R.format("workers", 1), "1 worker");
  assert.deepEqual(R.disabled(q(1), {}), {});
  assert.ok(R.isIdle({}, q(1)));
});
console.log(`${n} checks passed`);
