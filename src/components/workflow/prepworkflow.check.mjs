// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/workflow/prepworkflow.check.mjs
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { buildRun, gateRank, queueRank, storyOf, workerAt, WORKERS } from "./run.ts";
import { LAYOUTS, viewAt } from "./layout.ts";
import { releaseWorkflow as spec } from "./releaseWorkflow.ts";
import { buildMap, cardAt, MapPlan, mapStory, stateOf } from "./map.ts";
import { apiGatewayWorkflow, DOWN } from "../../content/lessons/system-design/workflows/api-gateway.ts";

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

// ---- component maps: every file in the lessons' workflows folders ----
const folder = new URL("../../content/lessons/system-design/workflows/", import.meta.url);
const maps = [];
for (const file of readdirSync(folder).filter((f) => f.endsWith(".ts") && f !== "stageKit.ts" && f !== "cdn-decide.ts" && (!process.env.ONLY || f.includes(process.env.ONLY)))) {
  const exported = Object.values(await import(new URL(file, folder)));
  if (exported.some((x) => /-wait$|^order-/.test(x?.kind))) continue; // a live scene, checked with its lesson
  const found = exported.find((x) => x?.kind === "workflow-map");
  assert(found, `${file} exports a map`);
  maps.push([file, found]);
}
/** Size in pixels of the smallest title on a 292 px wide phone stage, and on a 640 px wide desktop one. */
const titleSize = (node, box, view, stage, tall) => {
  const u = Math.max(view.w, (view.h * stage.w) / stage.h) / stage.w;
  const pad = 9 * Math.min(1, u);
  const room = node.body?.type === "stages" && tall ? box.w - 108 - 10 * u - pad : box.w - pad * 2;
  return room / (((tall && node.short) || node.title).length * 0.56 * u);
};
for (const [file, map] of maps) {
  const errors = [];
  const assert = (ok, text) => ok || errors.push(text);
  const made = buildMap(map);
  const has = (at) => {
    const [id, port] = at.split(".");
    const node = map.nodes[id];
    if (!node || port === undefined) return Boolean(node);
    if (node.body?.type === "stages") return port === "back" || port === "reply" || Number(port) < node.body.items.length;
    const cells = { rows: node.body?.rows, blocks: node.body?.cells, tree: node.body?.levels?.flat(), states: node.body?.items };
    return Number(port) < (cells[node.body?.type]?.length ?? 0);
  };
  const joined = (a, b) => map.links.some((l) => !l.quiet && ((l.from === a && l.to === b) || (l.from === b && l.to === a)));
  for (const l of map.links) assert(has(l.from) && has(l.to), `link ${l.from} > ${l.to}`);
  for (const { trip } of made.journeys)
    for (const s of trip.stops) for (const at of [s.at, ...(s.lights ?? [])]) assert(has(at), `${trip.id} goes to ${at}`);
  for (const { trip } of made.journeys)
    trip.stops.forEach((s, i) => {
      const [a, b] = [trip.stops[i - 1]?.at.split(".")[0], s.at.split(".")[0]];
      if (a && a !== b && !s.jump) assert(joined(a, b), `${trip.label}: no road ${a} > ${b}`);
      for (const line of [s.say ?? []].flat()) assert(line.text.length < 92, `too long: ${line.text}`);
    });
  for (const { state } of made.states)
    for (const [id, cells] of Object.entries(state)) {
      const { body } = map.nodes[id] ?? {};
      assert(body || "status" in cells, `state for ${id}`);
      const n = cells.count?.value ?? 0;
      assert(n >= 0, `${id} count is ${n}`);
      if (body?.type === "pool" || body?.type === "tokens") assert(n <= body.size, `${id} holds ${n}`);
      if (body?.type === "slots" || body?.type === "pipe") assert((cells.items?.value.split(" ").filter(Boolean).length ?? 0) <= body.size, `${id}: ${cells.items?.value}`);
    }
  for (const tall of [false, true]) {
    const plan = new MapPlan(map, tall);
    // Every line is drawn by the engine, so each one must work out: a line to a stage needs its number, not "back" or "reply".
    for (const l of map.links) {
      let ok = false;
      try {
        const path = plan.link(l.from, l.to);
        ok = [0, 0.5, 1].every((t) => path.at(t).every(Number.isFinite));
      } catch {}
      assert(ok, `line ${l.from} > ${l.to} cannot be drawn, ${tall ? "tall" : "wide"}`);
    }
    map.levels.forEach((level, i) => {
      const view = plan.views()[i];
      const inside = (id) => {
        const b = plan.box(id);
        return b.x >= view.x && b.y >= view.y && b.x + b.w <= view.x + view.w && b.y + b.h <= view.y + view.h;
      };
      const here = Object.keys(map.nodes).filter((id) => map.nodes[id].show[0] <= i && map.nodes[id].show[1] >= i);
      const stage = tall ? { w: 292, h: 486 } : { w: 640, h: 398 };
      for (const id of here) {
        const px = titleSize(map.nodes[id], plan.box(id), view, stage, tall);
        if (plan.box(id).w >= 60)
          assert(px >= 8.8, `${id} title is ${px.toFixed(1)} px at level ${i + 1}, ${tall ? "tall" : "wide"}`);
      }
      for (const id of here) assert(inside(id), `${id} is in view at level ${i + 1}, ${tall ? "tall" : "wide"}`);
      for (const a of here)
        for (const b of here) {
          if (a >= b || [a, b].some((id) => map.nodes[id].body?.type === "group")) continue;
          const [p, q] = [plan.box(a), plan.box(b)];
          const apart = p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y;
          assert(apart, `${a} and ${b} do not overlap, ${tall ? "tall" : "wide"}`);
        }
      for (const part of level.parts)
        for (const at of [part.at].flat()) {
          const [from, to] = at.split(">");
          if (to) assert(plan.link(from, to), at);
          else assert(has(at) && here.includes(at.split(".")[0]), `${at} is on screen at level ${i + 1}`);
        }
    });
    for (const j of made.journeys)
      for (let t = j.trip.start; t < j.end; t += 0.05) assert(cardAt(plan, j, t, 30).at.every(Number.isFinite), j.trip.id);
  }
  for (let level = 0; level < (map.views ?? 4); level++) {
    const story = mapStory(made, level);
    assert(story.length > 4, `level ${level + 1} has a story`);
    for (let i = 2; i < story.length; i++) assert(story[i].t - story[i - 1].t > 0.4, `level ${level + 1}: lines can be read`);
  }
  if (process.env.ONLY)
    for (let k = 0; k < 4; k++)
      console.log(
        `L${k + 1}`,
        mapStory(made, k)
          .map((s) => `${s.t.toFixed(1)} ${s.text}`)
          .join("\n   "),
      );
  if (errors.length) console.log(file, [...new Set(errors)]);
  if (errors.length) process.exitCode = 1;
}

// The gateway story has every answer the lesson explains, and the totals agree with the trips.
const gateway = buildMap(apiGatewayWorkflow);
const codes = apiGatewayWorkflow.trips.map((x) => x.stops.findLast((s) => s.label).label);
assert.deepEqual([...new Set(codes)].sort(), ["200", "401", "429", "502", "504"]);
const last = stateOf(gateway, gateway.end);
["2", "4", "5"].forEach((d, i) => assert.equal(last.monitor[i].value, codes.filter((x) => x[0] === d).length, `${d}xx total`));
const served = ["users", "orders", "payments"].reduce((n, id) => n + last[id].count.value, 0);
assert.equal(served, codes.filter((x) => x === "200").length, "services count what they answered");
for (const { state } of gateway.states) assert((state.limit?.count.value ?? 0) >= 0, "the partner never goes below zero calls");
for (const level of [2, 3]) {
  const lines = mapStory(gateway, level)
    .map((s) => s.text)
    .join(" ");
  for (const word of ["401", "429", "504"]) assert(lines.includes(word), `level ${level + 1} explains ${word}`);
}
const failure = mapStory(gateway, 3)
  .map((s) => s.text)
  .join(" ");
for (const word of ["stopped", "502", "health check", "healthy again"]) assert(failure.includes(word), word);
for (const { trip } of gateway.journeys)
  for (const l of gateway.journeys.find((j) => j.trip === trip).legs)
    if (l.stop.at === "copy")
      assert(l.end <= DOWN.from + 0.001 || l.arrive >= DOWN.to, "nothing runs on copy 2 while it is down");
console.log(`${maps.length} component maps`, process.exitCode ? "FAILED" : "ok");
