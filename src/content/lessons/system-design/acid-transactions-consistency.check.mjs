// Checks for the upgraded ACID & Transactions lesson (6-step gold standard + preserved PrepDB sims).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/acid-transactions-consistency.check.mjs
import assert from "node:assert/strict";
import { acidLesson as L, READ_ANOMALY_DB, WRITE_ANOMALY_DB, RACE_SIM } from "./acid-transactions-consistency.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const nodes = new Set(L.nodes.map((x) => x.id));

ok("6 distinct steps, ACID first, Interview answer last", () => {
  assert.equal(L.steps.length, 6);
  assert.equal(L.steps[0].short, "ACID");
  assert.equal(L.steps[0].scene?.kind, "acid-pillars");
  assert.equal(L.steps[1].short, "How TX works");
  assert.equal(L.steps[1].scene?.kind, "acid-transfer");
  assert.equal(L.steps[2].short, "Anomalies");
  assert.equal(L.steps[2].scene?.kind, "acid-anomalies");
  assert.equal(L.steps[2].scene?.chapters?.length, 2);
  assert.equal(L.steps[2].scene?.moments.length, 21);
  assert.equal(L.steps[3].short, "MVCC & Levels");
  assert.equal(L.steps[3].scene?.kind, "acid-mvcc");
  assert.equal(L.steps[4].short, "Choose");
  assert.equal(L.steps[4].scene?.kind, "acid-choose");
  assert.equal(L.steps[5].tag, "RECAP");
  assert.equal(L.steps[5].scene?.kind, "acid-interview");
});

ok("all preserved engine exports stay intact for prepdb.tsx", () => {
  assert.equal(READ_ANOMALY_DB.kind, "database");
  assert.equal(READ_ANOMALY_DB.scenarios.length, 3);
  assert.equal(WRITE_ANOMALY_DB.kind, "database");
  assert.equal(WRITE_ANOMALY_DB.scenarios.length, 2);
  assert.equal(RACE_SIM.kind, "live");
});

ok("all shown nodes exist, no stray top-left metrics, no '3D' jargon", () => {
  for (const s of L.steps) {
    assert.ok(!/\b3D\b/.test(s.title), s.title);
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.equal(Object.keys(s.metrics ?? {}).length, 0, s.short);
  }
});

ok("flowOverview modals include chain strips on Steps 2 and 3", () => {
  for (const idx of [1, 2]) {
    const ov = L.steps[idx].flowOverview;
    assert.ok(ov && ov.chain && ov.chain.length >= 4 && ov.items.length >= 4, `Step ${idx}`);
  }
});

ok("Step 6 has 1-to-1 synced 5 moments (Full flow + Q1..Q4)", () => {
  const moments = L.steps[5].scene?.moments ?? [];
  assert.equal(moments.length, 5);
  assert.match(moments[0].label, /Full Flow/i);
  assert.match(moments[0].text, /WAL/);
  assert.match(moments[1].label, /Q1.*Crash safe/i);
  assert.match(moments[1].text, /ROLLBACK/);
  assert.match(moments[1].text, /fsync/);
  assert.match(moments[2].label, /Q2.*Double-spend/i);
  assert.match(moments[2].text, /WHERE .*qty &gt; 0/);
  assert.match(moments[2].text, /FOR UPDATE/);
  assert.match(moments[2].text, /version/);
  assert.match(moments[3].label, /Q3.*Write skew/i);
  assert.match(moments[3].text, /SERIALIZABLE/);
  assert.match(moments[3].text, /40001/);
  assert.match(moments[3].text, /shift/);
  assert.match(moments[4].label, /Q4.*Cross-service/i);
  assert.match(moments[4].text, /Outbox/);
  assert.match(moments[4].text, /Saga/);
  assert.match(moments[4].text, /2PC/);
});

ok("fresher-first glosses present on Steps 1, 4, and 5 (no '3D' jargon, valid pill tones)", () => {
  const joinText = (idx) => (L.steps[idx].scene?.moments ?? []).map((m) => m.text).join("\n");
  const s1 = joinText(0);
  for (const term of ["Undo log", "Saga", "foreign keys", "Lost Updates", "Write Skew"]) {
    assert.ok(s1.includes(term), `Step 1 missing ${term}`);
  }
  const s4 = joinText(3);
  for (const term of ["VACUUM", "InnoDB", "aborts", "concurrency", "throughput"]) {
    assert.ok(s4.includes(term), `Step 4 missing ${term}`);
  }
  const s5 = joinText(4);
  for (const term of ["version column", "read replica", "Outbox", "2PC"]) {
    assert.ok(s5.includes(term), `Step 5 missing ${term}`);
  }
  for (const idx of [0, 3, 4, 5]) {
    const html = joinText(idx);
    assert.ok(!/\b3D\b/.test(html), `Step ${idx + 1} has 3D jargon`);
    for (const m of html.matchAll(/data-tone="([^"]+)"/g)) {
      assert.ok(["ok", "bad", "warn", "info"].includes(m[1]), `Invalid pill tone: ${m[1]}`);
    }
  }
});

console.log(`${n} checks passed`);
