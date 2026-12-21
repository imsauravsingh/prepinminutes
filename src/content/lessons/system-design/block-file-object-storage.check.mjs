// Checks for the upgraded Block, File & Object Storage lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/block-file-object-storage.check.mjs
import assert from "node:assert/strict";
import { blockFileObjectLesson as L } from "./block-file-object-storage.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const nodes = new Set(L.nodes.map((x) => x.id));

ok("6 distinct steps, Three storages first, Interview answer last", () => {
  assert.equal(L.steps.length, 6);
  assert.equal(L.steps[0].scene?.kind, "storage-types");
  assert.equal(L.steps[1].short, "Presigned Upload");
  assert.equal(L.steps[2].scene?.kind, "storage-multipart");
  assert.equal(L.steps[3].scene?.kind, "storage-durability");
  assert.equal(L.steps[4].scene?.kind, "storage-choose");
  assert.equal(L.steps[5].scene?.kind, "interview-answer");
});

ok("all shown nodes exist, no '3D' jargon in titles", () => {
  for (const s of L.steps) {
    assert.ok(!/\b3D\b/.test(s.title), s.title);
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const fl of s.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    for (const f of s.focus ?? []) {
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
  }
});

ok("autoPlay only on Step 2; no stray top-left metrics", () => {
  assert.equal(L.steps[1].autoPlay, true);
  assert.equal(L.steps[0].autoPlay, undefined);
  for (const s of L.steps) assert.equal(Object.keys(s.metrics ?? {}).length, 0, s.short);
});

ok("Interview answer covers presigned URL, multipart, cleanup, and erasure coding", () => {
  const blob = JSON.stringify(L.steps[5].scene.answer).toLowerCase();
  for (const k of ["presigned", "multipart", "erasure coding", "abortincompletemultipartupload"]) {
    assert.ok(blob.includes(k), k);
  }
});

console.log(`${n} checks passed`);
