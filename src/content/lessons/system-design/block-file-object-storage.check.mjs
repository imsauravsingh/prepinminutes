// Checks for the core-concepts-first Block, File & Object Storage lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/block-file-object-storage.check.mjs
import assert from "node:assert/strict";
import { blockFileObjectLesson as L } from "./block-file-object-storage.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("lesson metadata preserves slug and sets noLegend: true", () => {
  assert.equal(L.slug, "block-file-object-storage");
  assert.equal(L.noLegend, true);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, sectionLabels, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Types", tag: "PROBLEM", kind: "storage-types", sectionLabel: "3 storage types", moments: 3 },
    { short: "Block Storage", tag: "TECHNIQUE", kind: "storage-block", sectionLabel: "Block storage", moments: 4 },
    { short: "File Storage", tag: "TECHNIQUE", kind: "storage-file", sectionLabel: "File storage", moments: 4 },
    { short: "Object Storage", tag: "TECHNIQUE", kind: "storage-object", sectionLabel: "Object storage", moments: 5 },
    { short: "Choose", tag: "SOLUTION", kind: "storage-choose", sectionLabel: "When to pick which", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "storage-interview", sectionLabel: "Interview whiteboard", moments: 5 },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.equal(s.scene?.sectionLabel, exp.sectionLabel, `step ${i + 1} sectionLabel`);
    assert.equal(s.scene?.moments?.length, exp.moments, `step ${i + 1} moments.length`);
  });
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["DB write", "Block [B2]", "SSD flush", "Snapshot backup"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["App A/B/C", "Shared folder", "File lock", "Saved PDF"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Browser", "Presigned pass", "Chunk upload", "S3 bucket (3+ copies)"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no invalid rpPill tone='good', empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="good"/.test(fullJson), "found invalid rpPill tone='good'");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
  }
});

ok("Step 6 Interview moments explicitly reference Block, File, and Object storage", () => {
  const moments = L.steps[5].scene?.moments ?? [];
  assert.equal(moments.length, 5);
  for (const m of moments) {
    const combined = `${m.label} ${m.text}`.toLowerCase();
    assert.ok(combined.includes("block"), `missing 'block' in ${m.label}`);
    assert.ok(combined.includes("file"), `missing 'file' in ${m.label}`);
    assert.ok(combined.includes("object"), `missing 'object' in ${m.label}`);
  }
});

console.log(`${n} checks passed`);
