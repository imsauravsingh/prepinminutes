// Checks for the Functional & Non-Functional Requirements lesson (PrepFlow Board).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/requirements-engineering.check.mjs
import assert from "node:assert/strict";
import { buildScene } from "../../../components/database/scene.ts";
import { subStepsOf } from "../../../components/lessons/subSteps.ts";
import { requirementsLesson as L, SORT_CARDS, NINES, downtime } from "./requirements-engineering.ts";
import { requirementsRules as R, ratioModel, ninesParts, RATIOS } from "../../../components/lessons/rules/requirements.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const ids = new Set(L.nodes.map((x) => x.id));

ok("downtime per year matches the nines", () => {
  assert.equal(downtime(99).year, "3.65 days");
  assert.equal(downtime(99.9).year, "8.8 h");
  assert.equal(downtime(99.99).year, "52.6 min");
  assert.equal(downtime(99.999).year, "5.3 min");
  for (let i = 1; i < NINES.length; i++) assert.ok(Math.abs(downtime(NINES[i - 1]).hYear / downtime(NINES[i]).hYear - 10) < 1e-6);
});
ok("every sort card has one right column and a reason", () => {
  const cols = new Set(L.steps.find((st) => st.board?.mode === "sort").board.columns.map((c) => c.id));
  for (const c of SORT_CARDS) assert.ok(cols.has(c.col) && c.why && c.why.length > 10, c.id);
  for (const col of cols)
    assert.ok(
      SORT_CARDS.some((c) => c.col === col),
      `empty column ${col}`,
    );
  assert.equal(new Set(SORT_CARDS.map((c) => c.id)).size, SORT_CARDS.length);
});
ok("every board card sits in a column that exists; flip cards have a back", () => {
  for (const [k, st] of L.steps.entries()) {
    const b = st.board;
    if (!b) continue;
    if (b.mode === "sort" || b.mode === "columns") {
      const cols = new Set(b.columns.map((c) => c.id));
      for (const c of b.cards) assert.ok(cols.has(c.col), `step ${k + 1} card ${c.id}`);
    }
    if (b.mode === "flip") for (const c of b.cards) assert.ok(c.back, `step ${k + 1} card ${c.id}`);
    if (b.mode === "pick") assert.ok(!b.start || b.options.some((o) => o.id === b.start), `step ${k + 1} start`);
  }
});
ok("the first step is the light overview page", () => {
  const o = L.steps[0].overview;
  assert.equal(o.tone, "light");
  assert.equal(L.steps[0].short, "Start here");
  for (const pair of o.comparisons) for (const c of pair.cases) assert.equal(new Set(c.path).size, 3, pair.label);
});
ok("drill-down: asks, functional, non-functional; rows fit, clicks land, every dotted line has both ends", () => {
  const drill = L.steps[0].overview.drill;
  const [sc] = drill.scenarios;
  assert.equal(sc.frames.length, 15);
  assert.equal(subStepsOf(L.steps[0]).points.length, 15);
  assert.deepEqual(
    drill.plain.stages.map((s) => sc.frames[s.from].label),
    ["Client asks", "Functional", "Non-functional"],
  );
  sc.frames.forEach((f, i) => {
    assert.equal(f.sql, "");
    for (const stacked of [false, true]) {
      const scene = buildScene(sc.frames, i, stacked);
      // Every table on screen is inside what the camera fits, three at most.
      const boxes = [...scene.nodes.values()].filter((x) => x.kind === "slab");
      assert.ok(boxes.length === f.tables.length && boxes.length <= 3);
      for (const b of boxes) assert.ok(b.x >= 0 && b.x + b.w <= scene.bounds.w && b.y + b.h <= scene.bounds.h, f.label);
      for (const key of scene.dotted)
        for (const id of key.split(">")) assert.ok(scene.nodes.has(id), `${f.label}: ${id}`);
    }
    for (const t of f.tables)
      for (const row of t.rows) {
        for (const cell of row.cells) assert.ok(cell.length <= 20, cell);
        if (row.opens !== undefined) assert.equal(sc.frames[row.opens].label, row.cells[1]);
      }
    assert.equal(f.tables.filter((t) => !t.dim).length, 1, f.label);
  });
  for (const i of [3, 4, 5, 6, 7, 10, 11, 12, 13, 14]) {
    const rows = sc.frames[i].tables.at(-1).rows;
    const examples = rows.filter((r) => r.cells[0] === "e.g.").length;
    assert.ok(examples >= 2 && examples <= 3, sc.frames[i].label);
    assert.ok(rows.some((r) => r.cells[0] === "Why") && rows.some((r) => r.cells[0] === "Ask"));
    assert.equal(rows.some((r) => r.cells[0] === "Target"), i >= 10);
  }
});
ok("every later step is either a board or a diagram, never both or neither", () => {
  for (const [k, st] of L.steps.entries()) if (k > 0) assert.ok(!!st.board !== st.show.length > 0, `step ${k + 1}`);
});
ok("diagram step: flows, badges and states only use parts on screen", () => {
  for (const st of L.steps.filter((s) => s.show.length)) {
    const shown = new Set(st.show);
    for (const id of st.show) assert.ok(ids.has(id), id);
    const views = [st, ...(st.focus || []).map((f) => f.view)];
    for (const v of views) {
      for (const f of v.flows || []) assert.ok(shown.has(f.from) && shown.has(f.to), `${f.from}→${f.to}`);
      for (const id of Object.keys(v.badges || {})) assert.ok(shown.has(id), `badge ${id}`);
      for (const id of Object.keys(v.state || {})) assert.ok(shown.has(id), `state ${id}`);
      for (const f of v.flows || [])
        assert.ok(
          L.links.some((l) => (l.a === f.from && l.b === f.to) || (l.a === f.to && l.b === f.from)),
          `flow without a link ${f.from}→${f.to}`,
        );
    }
  }
});
ok("metrics and learned only grow", () => {
  const spec = new Set(L.metricsSpec.map((m) => m.id));
  let last = 0;
  for (const st of L.steps) {
    for (const id of Object.keys(st.metrics)) assert.ok(spec.has(id), id);
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});
ok("numbers in the text agree: 100M links/month × 100 reads = 10B redirects; 7 chars ≈ 3.5 trillion", () => {
  assert.equal(100e6 * 100, 10e9);
  assert.ok(Math.abs(62 ** 7 / 1e12 - 3.52) < 0.01);
  assert.ok(Math.abs((100e6 * 12 * 5 * 500) / 1e12 - 3) < 0.01); // 6B links × ~500 bytes ≈ 3 TB
});
ok("Try It steps: every setting draws only linked parts that are on screen", () => {
  const linked = (a, b) => L.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  const tries = L.steps.filter((st) => st.config);
  assert.equal(tries.length, 2);
  for (const st of tries) {
    const settings =
      st.config.set.mode === "ratio"
        ? RATIOS.flatMap((ratio) => [true, false].map((cache) => ({ ...st.config.set, ratio, cache })))
        : NINES.map((nines) => ({ ...st.config.set, nines }));
    for (const v of settings) {
      const { view, summary } = R.resolve(st, v, null);
      const shown = new Set(view.show);
      assert.ok(summary.length > 10);
      for (const id of view.show) assert.ok(ids.has(id), id);
      for (const f of view.flows) assert.ok(shown.has(f.from) && shown.has(f.to) && linked(f.from, f.to), `${f.from}→${f.to}`);
      for (const id of [...Object.keys(view.badges), ...Object.keys(view.state)]) assert.ok(shown.has(id), id);
    }
  }
});
ok("Try It steps: the authored picture is exactly what the rules draw at the start", () => {
  for (const st of L.steps.filter((s) => s.config)) {
    const { view } = R.resolve(st, st.config.set, null);
    assert.deepEqual(view.show, st.show);
    assert.deepEqual(view.flows, st.flows);
  }
});
ok("nines: each extra 9 adds parts; ratio: a cache helps little at 1:1 and a lot at 100:1", () => {
  for (let i = 1; i < NINES.length; i++) assert.ok(ninesParts(NINES[i]).length > ninesParts(NINES[i - 1]).length);
  assert.ok(ratioModel(1, true).dbLoad > 1, "1:1 with cache is still overloaded");
  assert.ok(ratioModel(100, false).dbLoad > 1, "100:1 without cache is overloaded");
  assert.ok(ratioModel(100, true).dbLoad < 0.3, "100:1 with cache is light");
});
console.log(`${n} checks passed`);
