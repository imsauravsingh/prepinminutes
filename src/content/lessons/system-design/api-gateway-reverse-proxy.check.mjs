// Checks for the upgraded 7-step Proxies & API Gateway pilot lesson.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/api-gateway-reverse-proxy.check.mjs
import assert from "node:assert/strict";
import { apiGatewayLesson as L } from "./api-gateway-reverse-proxy.ts";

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
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");

ok("7 steps with distinct visual per step, Five roles first, Interview answer last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "scene:gateway-roles",
    "diagram",
    "scene:gateway-pipeline",
    "scene:gateway-boundary",
    "tryit",
    "compare",
    "scene:interview-answer",
  ]);
  assert.equal(L.steps[0].short, "Five roles");
  assert.equal(L.steps.at(-1).tag, "RECAP");
});

ok("shown nodes exist, at most 3 labels per view, text sizes", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    assert.ok(s.show.length <= 6);
    assert.ok(labels(s) <= 3, s.title);
    for (const f of s.focus ?? []) {
      assert.ok(labels(f.view) <= 3, f.id);
      for (const fl of f.view.flows ?? []) assert.ok(nodes.has(fl.from) && nodes.has(fl.to));
    }
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(plain(s.text.join(" ")).length <= 900, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});

ok("step 2: direct, single gateway, and replicated gateway views (autoPlay only here, no redundant top metrics)", () => {
  const [d, g, r] = L.steps[1].focus;
  assert.equal(d.view.flows.filter((f) => f.to !== "gw").length, 3);
  assert.equal(d.view.metrics, undefined);
  assert.ok(g.view.show.includes("gw"));
  assert.ok(r.view.show.includes("gw2"));
  L.steps.forEach((s, i) => {
    if (i === 1) assert.equal(s.autoPlay, true, "Front door should auto-play");
    else assert.ok(!s.autoPlay, `Step ${i + 1} (${s.short}) should stay paused by default`);
  });
});

ok("flowOverview modal exists on Front door, Pipeline, Boundary, and Cost", () => {
  for (const idx of [1, 2, 3, 4]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo && fo.items.length >= 4, `Step ${idx + 1} missing flowOverview`);
  }
});

ok("only step 5 (Cost) displays the top-left metrics strip", () => {
  L.steps.forEach((s, i) => {
    const count = Object.keys(s.metrics ?? {}).length;
    if (i === 4) assert.ok(count > 0, "Cost step should show metrics");
    else assert.equal(count, 0, `Step ${i + 1} (${s.short}) should not show redundant metrics`);
  });
});

ok("steps 1, 3, 4: promote dynamic titles with no '3D' jargon in candidate headings", () => {
  assert.equal(L.steps[0].scene.moments.length, 5);
  assert.equal(L.steps[0].scene.promoteMoment, true);
  assert.equal(L.steps[2].scene.moments.length, 17);
  assert.equal(L.steps[2].scene.promoteMoment, true);
  assert.equal(L.steps[3].scene.moments.length, 2);
  assert.equal(L.steps[3].scene.promoteMoment, true);
  for (const s of L.steps) assert.ok(!/\b3D\b/i.test(s.title), `Remove 3D jargon from title: ${s.title}`);
});

ok("step 5: Try It uses api-gateway rules with replicas, work, and kill controls", () => {
  assert.equal(L.config.rules, "api-gateway");
  assert.deepEqual(
    L.config.controls.map((c) => c.id),
    ["replicas", "work", "kill"],
  );
  assert.equal(L.steps[4].config.try.control, "kill");
});

ok("choose: 4 traffic types with an exchange each, each with a revisit condition", () => {
  const c = L.steps[5].compare;
  assert.deepEqual(
    c.cases.map((x) => x.bestFit),
    ["Reverse proxy", "API gateway", "Gateway + BFF", "Direct or mesh"],
  );
  for (const x of c.cases) assert.ok(x.exchange && x.reconsider && !/\b(AI|LLM)\b/.test(JSON.stringify(x)));
});

ok("interview answer: pitch, sketch, 4 follow-ups, say/avoid lists", () => {
  const ans = L.steps[6].scene.answer;
  assert.ok(ans.pitch.length > 80);
  assert.ok(ans.sketch.length >= 4);
  assert.equal(ans.followUps.length, 4);
  assert.ok(ans.sayThis.length >= 3 && ans.avoidThis.length >= 3);
  assert.equal(L.steps[6].scene.moments.length, 4);
});

console.log(`${n} checks passed`);
