// Checks for the database indexing lesson. Run:
// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/database-indexing-optimization.check.mjs
import assert from "node:assert/strict";
import {
  databaseIndexingLesson as L,
  INDEX_LAB_SIM as LAB,
  EXPLAIN_SIM as EX,
  ORDER_PAGE_SIM as PAGE,
  PAGING_SIM as PG,
  POOL_SIM as POOL,
  POOL_DEMAND as D,
} from "./database-indexing-optimization.ts";
import { validateSim } from "../../../components/sim/validate.ts";

const ok = (name, fn) => {
  fn();
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) =>
  [
    s.overview && "overview",
    s.exchanges && "exchanges",
    s.explain && "explain",
    s.compare && "compare",
    s.simChapters && "chapters",
    s.board && `board:${s.board.mode}`,
    s.sim && `prepsim:${s.sim.kind}`,
  ]
    .filter(Boolean)
    .join("+") || "diagram";
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const num = (t) => Number(t.replace(/,/g, ""));

ok("8 steps in the owner's engine pattern, B-tree diagram kept, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "diagram",
    "prepsim:trace",
    "exchanges+board:columns",
    "chapters",
    "prepsim:live",
    "compare",
    "exchanges+explain",
  ]);
  assert.deepEqual(
    L.steps[4].simChapters.map((c) => c.sim),
    [EX, PG, PAGE],
  );
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("text length, no AI content", () => {
  for (const s of L.steps) {
    assert.ok(s.text.join("").length <= 900, `${s.short} ${s.text.join("").length}`);
    assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(s)));
  }
});
ok("step 1 nodes exist, <=5 nodes, <=3 labels per view", () => {
  const s = L.steps[1];
  assert.ok(s.show.length <= 5);
  for (const id of s.show) assert.ok(nodes.has(id));
  assert.equal(s.focus.length, 3);
  for (const f of s.focus) {
    assert.ok(labels(f.view) <= 3, f.id);
    for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
  }
});
ok("log vs linear: 1M rows ~3 levels, 1000x rows adds ~2", () => {
  const lv = (n) => Math.ceil(Math.log(n) / Math.log(100));
  assert.equal(lv(1e6), 3);
  assert.equal(lv(1e9) - lv(1e6), 2);
});
ok("index lab: leftmost prefix, range last, covering", () => {
  const f = LAB.frames.map((x) => x.vars);
  assert.equal(f.length, 9);
  assert.equal(num(f[0].exam), 1_000_000);
  assert.ok(num(f[4].exam) >= 100 * num(f[2].exam)); // (a,b) on b alone ~ full scan
  assert.ok(num(f[5].exam) < num(f[4].exam)); // (b,a) serves b
  assert.ok(num(f[6].exam) < num(f[7].exam)); // range last narrows more than range first
  assert.equal(f[8].heap, "0");
  assert.ok(num(f[2].heap) > 0);
});
ok("explain: Seq Scan, Index Scan, Index Only Scan, correct seq scan, ANALYZE warning", () => {
  const nodesSeen = EX.frames.map((x) => x.vars.node);
  for (const n of ["Seq Scan", "Index Scan", "Index Only Scan", "Bitmap Scan"]) assert.ok(nodesSeen.includes(n), n);
  assert.ok(nodesSeen.filter((n) => n === "Seq Scan (correct)").length >= 1);
  assert.ok(EX.frames.some((x) => /executes|runs/i.test(x.note + x.vars.meaning)));
  for (const v of EX.vars) assert.ok(v.text);
});
ok("paging: N+1 reaches 51 then 2; offset 200,000 read; keyset 20", () => {
  const f = PG.frames.map((x) => x.vars);
  assert.equal(f[3].queries, String(1 + 50));
  assert.equal(f[4].queries, "2");
  assert.equal(num(f[5].rows), (10_000 - 1) * 20 + 20);
  assert.equal(f[6].rows, "20");
  assert.ok(
    /api-communication-fundamentals/.test(L.steps[4].text.join("")) &&
      /EXPLAIN ANALYZE runs the query/.test(L.steps[4].text.join("")),
  );
});
ok("pool: maths per switch", () => {
  const need = (ms) => (D.reqPerSecPerPod * ms) / 1000;
  const sw = Object.fromEntries(POOL.switches.map((s) => [s.id, s.weights]));
  assert.equal(need(D.queryMs), 10);
  assert.equal(sw.tiny.ok, (5 / need(D.queryMs)) * 100); // pool 5 of 10
  assert.equal(sw.huge.ok, Math.round((D.dbMax / (3 * 200)) * 100)); // 600 wanted
  assert.equal(sw.scale.ok, (D.dbMax / (50 * 20)) * 100); // 1000 wanted
  assert.equal(sw.slow.ok, (20 / need(D.slowMs)) * 100);
  assert.equal(sw.slowbig.ok, 33);
  // pooler: 40 server connections serve 40 / 0.02 = 2,000 req/s vs 50 pods x 500 = 25,000 demand: queueing, not 100% served
  const cap = 40 / (D.queryMs / 1000);
  assert.equal(cap, 2000);
  assert.equal(sw.pooler.ok, Math.round((cap / (50 * D.reqPerSecPerPod)) * 100));
  assert.ok(sw.pooler.wait > 50 && sw.pooler.err === 0);
  assert.ok(3 * 33 <= D.dbMax);
  for (const s of Object.values(sw)) assert.equal(s.ok + s.wait + s.err, 100);
  assert.ok(sw.tiny.wait > 0 && sw.huge.err > 50 && sw.slowbig.wait > 50);
});
ok("sims validate", () => {
  for (const s of [LAB, EX, PG, POOL]) assert.deepEqual(validateSim(s).filter?.((x) => x) ?? [], [], s.title);
});
ok("choose: 4 cases with exchanges, replica and shard pointers; recap names EXPLAIN ANALYZE; columns 3x4", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  for (const x of c) assert.ok(x.exchange && x.reconsider);
  const all = JSON.stringify(L.steps[6]);
  assert.ok(/replica/.test(all) && /sharding/.test(all));
  assert.deepEqual(
    L.steps[7].explain.map((x) => x.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.match(JSON.stringify(L.steps[7].explain), /EXPLAIN ANALYZE runs the query/);
  const b = L.steps[3].board;
  assert.equal(b.cards.length, 12);
  assert.ok(/low-selectivity/.test(L.steps[3].text.join("")) && /tiny/.test(L.steps[3].text.join("")));
});
