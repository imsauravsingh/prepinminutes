// Checks for the database indexing lesson. Run:
// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/database-indexing-optimization.check.mjs
import assert from "node:assert/strict";
import {
  databaseIndexingLesson as L,
  TABLE_ROWS,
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
const num = (t) => Number(t.replace(/,/g, ""));

ok("6 core-concepts-first steps with exact scene kinds, tags, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  assert.deepEqual(
    L.steps.map((s) => ({
      short: s.short,
      tag: s.tag,
      kind: s.scene?.kind,
      moments: s.scene?.moments?.length,
    })),
    [
      { short: "3 Pillars", tag: "PROBLEM", kind: "indexing-causes", moments: 3 },
      { short: "Indexing", tag: "TECHNIQUE", kind: "indexing-btree", moments: 5 },
      { short: "EXPLAIN & N+1", tag: "TECHNIQUE", kind: "indexing-nplus1", moments: 4 },
      { short: "Sort & Page", tag: "TECHNIQUE", kind: "indexing-paging", moments: 4 },
      { short: "Conn Pooling", tag: "TECHNIQUE", kind: "indexing-pool", moments: 4 },
      { short: "Interview", tag: "RECAP", kind: "indexing-interview", moments: 5 },
    ],
  );
  assert.equal(L.steps[3].scene.orderPageDb, PAGE);
  for (const s of L.steps) {
    assert.deepEqual(s.show, []);
    assert.deepEqual(s.metrics, {});
    assert.equal(s.scene.fill, true);
    assert.equal(s.scene.expand, true);
    assert.equal(s.scene.promoteMoment, true);
  }
});

ok("flowOverview chain strips on Steps 2 & 4", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["User query", "Root", "Branch", "Leaf", "Table row"]);
  assert.equal(L.steps[1].flowOverview?.items?.length, 5);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Orders list", "ORDER BY", "LIMIT/OFFSET", "Keyset fix"]);
  assert.equal(L.steps[3].flowOverview?.items?.length, 4);
});

ok("copy quality: length, valid rpPill tones, no 3D jargon or AI words", () => {
  for (const s of L.steps) {
    assert.ok(s.text.join("").length <= 900, `${s.short} ${s.text.join("").length}`);
    assert.ok(!/\b3D\b/i.test(s.title), `3D jargon in title: ${s.title}`);
    assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(s)));
    for (const m of s.scene.moments) {
      assert.equal(m.html, true, `${s.short}: ${m.label}`);
      assert.ok(!/data-tone="good"/.test(m.text), `invalid rpPill tone "good" in ${s.short}: ${m.label}`);
    }
  }
});

ok("all 8 preserved exports intact", () => {
  assert.equal(TABLE_ROWS, 1_000_000);
  assert.equal(PAGE.kind, "database");
  assert.equal(LAB.kind, "trace");
  assert.equal(EX.kind, "trace");
  assert.equal(PG.kind, "trace");
  assert.equal(POOL.kind, "live");
  assert.equal(D.dbMax, 100);
  assert.equal(L.slug, "database-indexing-optimization");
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
  assert.ok(num(f[4].exam) >= 100 * num(f[2].exam));
  assert.ok(num(f[5].exam) < num(f[4].exam));
  assert.ok(num(f[6].exam) < num(f[7].exam));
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
});

ok("pool: maths per switch", () => {
  const need = (ms) => (D.reqPerSecPerPod * ms) / 1000;
  const sw = Object.fromEntries(POOL.switches.map((s) => [s.id, s.weights]));
  assert.equal(need(D.queryMs), 10);
  assert.equal(sw.tiny.ok, (5 / need(D.queryMs)) * 100);
  assert.equal(sw.huge.ok, Math.round((D.dbMax / (3 * 200)) * 100));
  assert.equal(sw.scale.ok, (D.dbMax / (50 * 20)) * 100);
  assert.equal(sw.slow.ok, (20 / need(D.slowMs)) * 100);
  assert.equal(sw.slowbig.ok, 33);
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
