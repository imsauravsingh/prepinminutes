// Checks for the upgraded 6-step Monolith vs Microservices lesson.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/monolith-to-microservices.check.mjs
import assert from "node:assert/strict";
import { monolithToMicroservicesLesson as L } from "./monolith-to-microservices.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) =>
  [
    s.overview && "overview",
    s.exchanges && "exchanges",
    s.explain && "explain",
    s.compare && "compare",
    s.scene && `scene:${s.scene.kind}`,
    s.config && "tryit",
  ]
    .filter(Boolean)
    .join("+") || "diagram";
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("6 distinct steps, Three shapes first, Interview answer last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "scene:monolith-shapes",
    "diagram",
    "scene:monolith-strangler",
    "diagram",
    "compare",
    "scene:interview-answer",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});

ok("shown nodes and links exist, no '3D' jargon in titles, <= 4 paragraphs", () => {
  for (const s of L.steps) {
    assert.ok(!/\b3D\b/i.test(s.title), s.title);
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(plain(s.text.join(" ")).length <= 900, s.short);
    for (const f of s.focus ?? []) {
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});

ok("autoPlay only on Step 2 (1 DB vs 3 DBs); metrics only on Step 4 (Split cost)", () => {
  L.steps.forEach((s, i) => {
    if (i === 1) assert.equal(s.autoPlay, true);
    else assert.ok(!s.autoPlay, `Step ${i + 1} should stay paused`);
    const mc = Object.keys(s.metrics ?? {}).length;
    if (i === 3) assert.ok(mc > 0);
    else assert.equal(mc, 0, `Step ${i + 1} should not show metrics`);
  });
});

ok("flowOverview modals include chain strips on Steps 2, 3, and 4", () => {
  for (const idx of [1, 2, 3]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo && fo.chain.length >= 4 && fo.items.length >= 4, `Step ${idx + 1}`);
  }
});

ok("Step 2 shows Monolith, Modular Monolith, Microservices with clear prefixes", () => {
  const titles = L.steps[1].focus.map((f) => f.title);
  assert.equal(titles.length, 3);
  assert.match(titles[0], /^Monolith:/);
  assert.match(titles[1], /^Modular Monolith:/);
  assert.match(titles[2], /^Microservices:/);
});

ok("Step 4 walks through all 5 cost configurations on Next", () => {
  const focus = L.steps[3].focus;
  assert.equal(focus.length, 5);
  assert.deepEqual(
    focus.map((f) => f.id),
    ["mono-ok", "mono-slow", "modular-slow", "micro-notimeout", "micro-fallback"],
  );
});

ok("Step 3 Strangler has 6 Migration stages moving DB last; Step 6 covers Saga + distributed monolith", () => {
  assert.equal(L.steps[2].scene.moments.length, 6);
  for (const m of L.steps[2].scene.moments) assert.match(m.label, /^Migration \d+:/);
  assert.match(L.steps[2].scene.moments[4].label, /Database Last/i);
  const ans = L.steps[5].scene.answer;
  assert.equal(ans.followUps.length, 4);
  assert.match(JSON.stringify(ans), /distributed monolith/i);
  assert.match(JSON.stringify(ans), /Saga/i);
});

console.log(`${n} checks passed`);
