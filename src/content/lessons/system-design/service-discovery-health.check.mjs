// Checks for the upgraded Service Discovery lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/service-discovery-health.check.mjs
import assert from "node:assert/strict";
import { serviceDiscoveryLesson as L } from "./service-discovery-health.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const nodes = new Set(L.nodes.map((x) => x.id));

ok("6 distinct steps, Three styles first, Interview answer last", () => {
  assert.equal(L.steps.length, 6);
  assert.equal(L.steps[0].short, "Three styles");
  assert.equal(L.steps[0].scene?.kind, "discovery-styles");
  assert.equal(L.steps[1].short, "Why discovery");
  assert.equal(L.steps[2].short, "Heartbeat & TTL");
  assert.equal(L.steps[2].scene?.kind, "discovery-lifecycle");
  assert.equal(L.steps[3].short, "Probes");
  assert.equal(L.steps[3].scene?.kind, "discovery-probes");
  assert.equal(L.steps[4].short, "Choose");
  assert.equal(L.steps[4].scene?.kind, "discovery-choose");
  assert.equal(L.steps[5].tag, "RECAP");
  assert.equal(L.steps[5].scene?.kind, "discovery-interview");
});

ok("all shown nodes and flow endpoints exist, no '3D' jargon", () => {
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

ok("Step 2 uses interactive 6-step DiscoveryJourneyScene; no stray top-left metrics", () => {
  assert.equal(L.steps[1].scene?.kind, "discovery-journey");
  assert.equal(L.steps[1].scene.moments.length, 6);
  assert.equal(L.steps[0].autoPlay, undefined);
  assert.equal(L.steps[1].autoPlay, undefined);
  assert.equal(L.steps[2].autoPlay, undefined);
  for (const s of L.steps) assert.equal(Object.keys(s.metrics ?? {}).length, 0, s.short);
});

ok("flowOverview modals include chain strips on Steps 2 and 3", () => {
  for (const idx of [1, 2]) {
    const ov = L.steps[idx].flowOverview;
    assert.ok(ov && ov.chain && ov.chain.length >= 4 && ov.items.length >= 3, `Step ${idx}`);
  }
});

ok("Step 5 & 6 use bespoke DiscoveryChooseScene and DiscoveryInterviewScene", () => {
  assert.equal(L.steps[4].scene?.kind, "discovery-choose");
  assert.equal(L.steps[4].scene.moments.length, 4);
  assert.equal(L.steps[5].scene?.kind, "discovery-interview");
  assert.equal(L.steps[5].scene.moments.length, 5);
});

console.log(`${n} checks passed`);
