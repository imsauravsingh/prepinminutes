// Checks for the Back-of-the-Envelope Estimation lesson.
// Run: node --import <ts+alias resolver> src/content/lessons/system-design/back-of-envelope-estimation.check.mjs
import assert from "node:assert/strict";
import { buildScene } from "../../../components/database/scene.ts";
import { subStepsOf } from "../../../components/lessons/subSteps.ts";
import { estimationLesson as L, SANITY_CARDS, ASSUMPTIONS, SUMS } from "./back-of-envelope-estimation.ts";
import {
  estimationRules as R,
  estimate,
  count,
  bytes,
  DAY_S,
  MONTH_S,
  PEAK,
  APP_CAP,
  COPIES,
  DISK,
  CACHE_BOX,
} from "../../../components/lessons/rules/estimation.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));
const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const D = { links: 1e8, ratio: 100, size: 500, years: 5, hot: 0.2 };

ok("the URL shortener numbers match what the lesson text says", () => {
  const m = estimate(D);
  assert.equal(m.writes, 40);
  assert.equal(m.reads, 4000);
  assert.equal(count(m.peak), "10K");
  assert.equal(bytes(m.raw), "3 TB");
  assert.equal(bytes(m.stored), "9 TB");
  assert.equal(m.dbBoxes, 3);
  assert.equal(bytes(m.cacheMem), "40 GB");
  assert.equal(m.cacheBoxes, 1);
  assert.equal(m.servers, 3);
  assert.equal(bytes(m.bwOut), "5 MB");
});
ok("more links never need fewer servers, machines or cache", () => {
  const xs = [1e7, 1e8, 1e9, 1e10].map((links) => estimate({ ...D, links }));
  for (let i = 1; i < xs.length; i++)
    for (const k of ["servers", "dbBoxes", "cacheBoxes"]) assert.ok(xs[i][k] >= xs[i - 1][k], k);
});
ok("every board card sits in a column that exists; flip cards have a back; sort cards have a reason", () => {
  for (const [k, st] of L.steps.entries()) {
    const b = st.board;
    if (!b) continue;
    if (b.mode === "sort" || b.mode === "columns") {
      const cols = new Set(b.columns.map((c) => c.id));
      for (const c of b.cards) assert.ok(cols.has(c.col), `step ${k + 1} card ${c.id}`);
      if (b.compare)
        for (const col of cols)
          assert.equal(b.cards.filter((c) => c.col === col).length, b.compare.rows.length, `step ${k + 1} ${col}`);
    }
    if (b.mode === "flip") for (const c of b.cards) assert.ok(c.back, `step ${k + 1} card ${c.id}`);
  }
  for (const c of SANITY_CARDS) assert.ok(c.why && c.why.length > 10, c.id);
});
ok("the first step is the light overview page; every other step is a board or a diagram", () => {
  const o = L.steps[0].overview;
  assert.equal(o.tone, "light");
  assert.equal(L.steps[0].short, "Start here");
  assert.ok(!L.steps[0].show.length && !L.steps[0].board && !L.steps[0].flows);
  for (const pair of o.comparisons) for (const c of pair.cases) assert.equal(new Set(c.path).size, 3, pair.label);
  for (const [k, st] of L.steps.slice(1).entries()) assert.ok(!!st.board !== st.show.length > 0, `step ${k + 2}`);
});
ok("drill-down: rows fit, clicks land, every dotted line has both ends", () => {
  const drill = L.steps[0].overview.drill;
  const [sc] = drill.scenarios;
  assert.equal(drill.panel, "clean");
  assert.equal(sc.frames.length, 14);
  assert.equal(subStepsOf(L.steps[0]).points.length, 14);
  assert.deepEqual(
    drill.plain.stages.map((s) => sc.frames[s.from].label),
    ["Assumptions", "Reads a day", "Data a month", "Bandwidth"],
  );
  sc.frames.forEach((f, i) => {
    assert.equal(f.sql, "");
    const paragraphs = f.explain.split("\n\n").length;
    assert.ok(paragraphs >= 2 && paragraphs <= 3 && f.explain.length <= 500, `${f.label}: ${f.explain.length}`);
    for (const line of f.note.split(/(?<=[.!?])\s+/)) assert.ok(!f.explain.includes(line), f.label);
    for (const stacked of [false, true]) {
      const scene = buildScene(sc.frames, i, stacked);
      const boxes = [...scene.nodes.values()].filter((x) => x.kind === "slab");
      assert.ok(boxes.length === f.tables.length && boxes.length <= 3);
      for (const b of boxes) assert.ok(b.x >= 0 && b.x + b.w <= scene.bounds.w && b.y + b.h <= scene.bounds.h, f.label);
      for (const key of scene.dotted ?? [])
        for (const id of key.split(">")) assert.ok(scene.nodes.has(id), `${f.label}: ${id}`);
      if (i > 0) assert.ok(scene.dotted.length, f.label);
    }
    for (const t of f.tables)
      for (const row of t.rows) {
        for (const cell of row.cells) assert.ok(cell.length <= 20, cell);
        if (row.opens === undefined) continue;
        const target = sc.frames[row.opens];
        if (t.name === "To work out") assert.equal(target.label, row.cells[1]);
        else assert.ok(target.tables.find((x) => x.name === t.name).rows.some((r) => r.id === row.id), row.id);
      }
  });
});
ok("drill-down arithmetic: every sum and answer follows from the assumptions", () => {
  const a = Object.fromEntries(ASSUMPTIONS.map(([id, , value]) => [id, value]));
  const users = 10e6;
  const opens = 40;
  const links = D.links;
  const size = D.size;
  const years = D.years;
  assert.deepEqual(a, {
    users: count(users),
    opens: `${opens} a day`,
    links: `${count(links)}/month`,
    size: bytes(size),
    keep: `${years} years`,
  });
  const readsDay = users * opens;
  const reads = readsDay / DAY_S;
  const writes = links / MONTH_S;
  // the same traffic as the rest of the lesson: 100 reads per write
  assert.equal(reads, estimate(D).reads);
  assert.equal(writes, estimate(D).writes);
  const avg = reads + writes;
  const peak = Number((avg * PEAK).toPrecision(2)); // 10,100 → 10K
  const total = links * 12 * years;
  const raw = total * size;
  const hot = readsDay * D.hot;
  const needed = Math.ceil(peak / APP_CAP);
  const dbBoxes = Math.max(COPIES, Math.ceil((raw * COPIES) / DISK));
  assert.equal(needed + 1, estimate(D).servers);
  assert.equal(dbBoxes, estimate(D).dbBoxes);
  assert.equal(raw * COPIES, estimate(D).stored);
  assert.equal(hot * size, estimate(D).cacheMem);
  assert.ok(estimate(D).cacheMem <= CACHE_BOX);
  const got = Object.fromEntries(Object.values(SUMS).flatMap((rows) => rows.map(([id, sum, answer]) => [id, [sum, answer]])));
  assert.deepEqual(got, {
    "reads-day": [`${count(users)} users × ${opens}`, `${count(readsDay)} opens`],
    reads: [`${count(readsDay)} ÷ 100K`, `${count(reads)} reads/s`],
    writes: [`${count(links)} ÷ 2.5M`, `${count(writes)} writes/s`],
    average: [`${count(reads)} + ${count(writes)}`, `${count(avg)}/s avg`],
    peak: [`${count(avg)} × ${PEAK}`, `${count(peak)}/s peak`],
    month: [`${count(links)} × ${bytes(size)}`, `${bytes(links * size)}/month`],
    total: [`${count(links)} × ${12 * years} months`, `${count(total)} links`],
    "one-copy": [`${count(total)} × ${bytes(size)}`, bytes(raw)],
    copies: [`${bytes(raw)} × ${COPIES} copies`, bytes(raw * COPIES)],
    out: [`${count(peak)} × ${bytes(size)}`, `${bytes(peak * size)}/s out`],
    in: [`${count(writes)} × ${PEAK} × ${bytes(size)}`, `${bytes(writes * PEAK * size)}/s in`],
    hot: [`${count(readsDay)} × ${D.hot * 100}%`, `${count(hot)} reads`],
    memory: [`${count(hot)} × ${bytes(size)}`, bytes(hot * size)],
    needed: [`${count(peak)} ÷ ${APP_CAP / 1000}K each`, `${needed} servers`],
    app: [`${needed} + 1 spare`, `${needed + 1} app servers`],
    db: [`${bytes(raw * COPIES)} ÷ ${bytes(DISK)} each`, `${dbBoxes} DB machines`],
  });
});
ok("diagram steps and every Try It setting only draw linked parts that are on screen", () => {
  const views = L.steps.filter((s) => s.show.length).map((s) => s);
  for (const st of L.steps.filter((s) => s.config)) {
    const ctl = (id) => L.config.controls.find((c) => c.id === id).values;
    const free = L.config.controls.map((c) => c.id).filter((id) => !(st.config.hide || []).includes(id));
    for (const id of free) for (const v of ctl(id)) views.push(R.resolve(st, { ...st.config.set, [id]: v }, null).view);
  }
  for (const v of views) {
    const shown = new Set(v.show);
    for (const id of v.show) assert.ok(ids.has(id), id);
    for (const f of v.flows || []) assert.ok(shown.has(f.from) && shown.has(f.to) && linked(f.from, f.to), `${f.from}→${f.to}`);
    for (const id of [...Object.keys(v.badges || {}), ...Object.keys(v.state || {})]) assert.ok(shown.has(id), id);
  }
});
ok("Try It steps start from exactly what the rules draw", () => {
  for (const st of L.steps.filter((s) => s.config)) {
    const { view } = R.resolve(st, st.config.set, null);
    assert.deepEqual(view.show, st.show);
    assert.deepEqual(view.flows, st.flows);
  }
});
ok("metrics are known and learned only grows to the end", () => {
  const spec = new Set(L.metricsSpec.map((m) => m.id));
  let last = 0;
  for (const st of L.steps) {
    for (const id of Object.keys(st.metrics)) assert.ok(spec.has(id), id);
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});
console.log(`${n} checks passed`);
