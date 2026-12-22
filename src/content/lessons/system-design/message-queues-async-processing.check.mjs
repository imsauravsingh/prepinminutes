// Checks for the upgraded Message Queues lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/message-queues-async-processing.check.mjs
import assert from "node:assert/strict";
import { messageQueuesLesson as L } from "./message-queues-async-processing.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const nodes = new Set(L.nodes.map((x) => x.id));

ok("6 distinct steps, Queue shapes first, Interview answer last", () => {
  assert.equal(L.steps.length, 6);
  assert.equal(L.steps[0].short, "Queue shapes");
  assert.equal(L.steps[0].scene?.kind, "queue-shapes");
  assert.equal(L.steps[1].short, "Inline vs Queue");
  assert.equal(L.steps[2].short, "Visibility timeout");
  assert.equal(L.steps[2].scene?.kind, "queue-visibility");
  assert.equal(L.steps[3].short, "Retry & DLQ");
  assert.equal(L.steps[3].scene?.kind, "queue-dlq");
  assert.equal(L.steps[4].short, "Choose");
  assert.equal(L.steps[4].scene?.kind, "queue-choose");
  assert.equal(L.steps[5].tag, "RECAP");
  assert.equal(L.steps[5].scene?.kind, "interview-answer");
});

ok("all shown nodes exist, uses 3D cylindrical topic pipe, no '3D' jargon in titles", () => {
  const qNode = L.nodes.find((x) => x.id === "queue");
  assert.equal(qNode.shape, "topic");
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

ok("autoPlay only on Step 2 (Inline vs Queue); no stray top-left metrics", () => {
  assert.equal(L.steps[1].autoPlay, true);
  assert.equal(L.steps[0].autoPlay, undefined);
  assert.equal(L.steps[2].autoPlay, undefined);
  for (const s of L.steps) assert.equal(Object.keys(s.metrics ?? {}).length, 0, s.short);
});

ok("flowOverview modals include chain strips on Steps 2 and 3", () => {
  for (const idx of [1, 2]) {
    const ov = L.steps[idx].flowOverview;
    assert.ok(ov && ov.chain && ov.chain.length >= 4 && ov.items.length >= 3, `Step ${idx}`);
  }
});

ok("Interview answer covers visibility timeout, idempotency, backoff, DLQ, and oldest-message age", () => {
  const ans = L.steps[5].scene.answer;
  const blob = JSON.stringify(ans).toLowerCase();
  for (const k of ["visibility timeout", "idempotent", "backoff", "dlq", "oldest-message age"]) {
    assert.ok(blob.includes(k), k);
  }
  assert.equal(ans.followUps.length, 4);
  assert.ok(ans.sayThis.length >= 3 && ans.avoidThis.length >= 3);
});

console.log(`${n} checks passed`);
