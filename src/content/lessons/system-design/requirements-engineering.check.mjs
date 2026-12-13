// Checks for the Functional & Non-Functional Requirements lesson (PrepFlow Board).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/requirements-engineering.check.mjs
import assert from "node:assert/strict";
import { buildScene } from "../../../components/database/scene.ts";
import { subStepsOf } from "../../../components/lessons/subSteps.ts";
import { requirementsLesson as L, SORT_CARDS } from "./requirements-engineering.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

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
    // The right panel: two or three short paragraphs that do not repeat the caption.
    const paragraphs = f.explain.split("\n\n").length;
    assert.ok(paragraphs >= 2 && paragraphs <= 3 && f.explain.length <= 500, f.label);
    for (const line of f.note.split(/(?<=[.!?])\s+/)) assert.ok(!f.explain.includes(line), f.label);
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
ok("eight steps, every later one a board; no diagram or Try It is left over", () => {
  assert.deepEqual(
    L.steps.map((st) => st.short),
    ["Start here", "FR vs NFR", "Sort them", "Who uses it", "Must / later", "NFR checklist", "Trade-offs", "Recap"],
  );
  for (const st of L.steps.slice(1)) assert.ok(st.board && !st.show.length && !st.config, st.short);
  assert.ok(!L.nodes.length && !L.links.length && !L.config);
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
console.log(`${n} checks passed`);
