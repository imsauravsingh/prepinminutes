// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/workflow/prepworkflow.check.mjs
import assert from "node:assert/strict";
import { buildRun, gateRank, queueRank, storyOf, workerAt, WORKERS } from "./run.ts";
import { LAYOUTS, viewAt } from "./layout.ts";
import { releaseWorkflow as spec } from "./releaseWorkflow.ts";

const run = buildRun(spec);
assert.deepEqual(buildRun(spec), run, "the same lesson gives the same run");
assert.equal(run.trips.length, spec.tasks.length + spec.alerts.length, "everything gets through");
assert.equal(new Set(run.trips.map((x) => x.id)).size, run.trips.length, "task ids are unique");

for (const x of run.trips) {
  const times = [x.pick, x.start, x.done, x.leave, x.arrive, x.review, x.approved, x.shipped, x.saved];
  assert(times.every(Number.isFinite), x.id);
  assert.deepEqual(
    [...times].sort((a, b) => a - b),
    times,
    `${x.id} goes through every stage in order`,
  );
  assert.deepEqual(
    x.passes.map((p) => p.ok),
    x.passes.map((_, i) => i === x.passes.length - 1),
    `${x.id} leaves only after a pass`,
  );
}
for (let k = 0; k < WORKERS; k++) {
  const own = run.trips.filter((x) => x.worker === k);
  for (let i = 1; i < own.length; i++) assert(own[i].pick >= own[i - 1].leave, "one task at a time in a worker");
}
for (let i = 1; i < run.gate.length; i++) assert(run.gate[i].review >= run.gate[i - 1].approved, "one review at a time");
for (const a of run.alerts) assert(a.raised < a.queued && a.queued < a.fixed && a.fixed < run.end, "every alert gets fixed");
for (const a of run.trips.filter((x) => x.alert))
  assert(!run.trips.some((x) => x.pick > a.queued && x.pick < a.pick), "an alert is the next task picked");

const mean = (list) => list.reduce((n, x) => n + x.done - x.start, 0) / list.length;
const normal = run.trips.filter((x) => !x.alert);
assert(mean(normal.slice(-8)) < mean(normal.slice(0, 8)) * 0.6, "later changes need less work");

for (let t = 0; t < run.end; t += 0.1) {
  const queue = run.trips.filter((x) => x.queued <= t && x.pick > t).map((x) => queueRank(run, x, t));
  for (const r of queue) assert(r >= 0 && r <= 6);
  assert(
    run.gate.filter((x) => x.arrive <= t && x.approved > t).every((x) => gateRank(run, x, t) < 3),
    "the gate line fits",
  );
  for (let k = 0; k < WORKERS; k++) {
    const w = workerAt(run, k, t);
    if (w.trip) assert(t >= w.trip.start && t < w.trip.leave, "a task is never in two places");
    assert(w.progress >= 0 && w.progress <= 1 && w.turn >= 0 && w.turn <= 1);
  }
}

for (const worker of [undefined, 0, 1, 2]) {
  const story = storyOf(run, worker);
  assert(story.length > 10);
  for (let i = 1; i < story.length; i++) assert(story[i].t > story[i - 1].t, "Step always moves forward");
}
for (const s of run.said) assert(s.text && !s.text.includes("{"), s.text);

const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (const [name, L] of Object.entries(LAYOUTS)) {
  const boxes = [L.queue, ...L.workers.map((w) => w.box), L.out, L.store];
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert(!touch(a, b), `${name}: boxes overlap`)));
  for (const { box, wall } of L.workers)
    for (let p = 0; p <= 1; p += 0.02) {
      const [x, y] = wall.at(p);
      const edge = Math.min(Math.abs(x - box.x), Math.abs(x - box.x - box.w), Math.abs(y - box.y), Math.abs(y - box.y - box.h));
      assert(edge < 2.5, `${name}: the wall follows its box`);
    }
  const aspect = L.tall ? 0.6 : 1.6;
  const whole = viewAt(L, 1, 3, aspect);
  for (const b of boxes)
    assert(
      b.x >= whole.x && b.y >= whole.y && b.x + b.w <= whole.x + whole.w && b.y + b.h <= whole.y + whole.h,
      `${name}: all in view`,
    );
  for (let z = 0.05; z <= 3; z += 0.05)
    assert(viewAt(L, 1, z, aspect).w >= viewAt(L, 1, z - 0.05, aspect).w - 0.01, `${name}: zooming out never turns back`);
}
for (const level of spec.levels) assert(level.parts.length >= 3 && level.parts.every((p) => p.text && p.watch));
console.log("prepworkflow ok");
