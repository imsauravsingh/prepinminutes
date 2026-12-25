// Checks for the CDN & Edge Caching lesson: engines, shown nodes, label limits, text sizes, the cache-key trace maths,
// the deploy trace, the origin-shield sim direction and the sort/pick boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/cdn-edge-caching.check.mjs
import assert from "node:assert/strict";
import { cdnEdgeCachingLesson as L } from "./cdn-edge-caching.ts";
import * as W from "./workflows/cdn.ts";
import { runCdn, cdnScene, cdnFacts } from "../../../components/workflow/cdnRules.ts";
import { validateDecide } from "../../../components/decide/decideRules.ts";
import { keyState, ttlState } from "../../../components/workflow/cdnExplainRules.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const words = (t) => t.split(/\s+/).length;

ok("5 steps: workflow box, two explainer steps, pick board, flip board", () => {
  assert.equal(L.steps.length, 5);
  assert.equal(L.steps[0].overview.workflow.length, 5);
  assert.ok(L.steps[0].overview.workflow.every((w) => w.scene.kind === "cdn-wait"));
  assert.equal(L.steps[1].scene.kind, "cdn-key");
  assert.equal(L.steps[2].scene.kind, "cdn-ttl");
  for (const s of [L.steps[1], L.steps[2]]) {
    assert.ok(s.scene.moments.length >= 5 && s.scene.moments.length <= 7);
    assert.ok(s.scene.moments.every((m) => m.label && m.text));
  }
  assert.equal(L.steps[3].scene.kind, "decide");
  assert.deepEqual(validateDecide(L.steps[3].scene.cases), []);
  assert.equal(L.steps[3].scene.cases.length, 4);
  assert.equal(L.steps[3].scene.moments.length, 12);
  assert.equal(engine(L.steps[4]), "board:flip");
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("key scene: tag in the key gives 3 copies and 0%, path only gives 1 copy and 67%, cookie splits it again", () => {
  const whole = keyState({ utm: true, cookie: false }, 3);
  assert.deepEqual([whole.slots.length, whole.ratio, whole.asks], [3, 0, 3]);
  const path = keyState({ utm: false, cookie: false }, 3);
  assert.deepEqual([path.slots.length, path.ratio, path.asks, path.slots[0].count], [1, 67, 1, 3]);
  assert.equal(keyState({ utm: false, cookie: false }, 1).ratio, 0);
  assert.equal(keyState({ utm: false, cookie: true }, 3).slots.length, 3);
  const [m1, m2, m3] = L.steps[1].scene.moments.slice(0, 3);
  assert.ok([m1, m2, m3].every((m, i) => m.utm && m.n === i + 1));
});
ok("Cache-Control scene: who keeps it and who answers a reload", () => {
  const from = (h, s) => ttlState(h, s).from;
  assert.deepEqual(["maxage", "smaxage", "private", "nostore"].map((h) => from(h, "again")), ["browser", "edge", "browser", "origin"]);
  assert.ok(["maxage", "smaxage", "private", "nostore"].every((h) => from(h, "first") === "origin" && from(h, "after") === "origin"));
  assert.equal(ttlState("smaxage", "again").b, "blocked");
  assert.equal(ttlState("smaxage", "after").e, "expired");
  assert.equal(ttlState("private", "again").e, "blocked");
  assert.equal(ttlState("smaxage", "again").ms, 5);
});
ok("shown nodes exist, at most 3 labels per view, 1-4 rich right-panel blocks under 900 visible chars", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) assert.ok(labels(v) <= 3, s.short);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    const visible = s.text.join("").replace(/<[^>]+>/g, "");
    assert.ok(visible.length <= 900, `${s.short}: ${visible.length}`);
    assert.ok(s.learned >= 1 && s.learned <= L.learn.length);
  }
});
ok("right-panel HTML: valid rp-pill/rp-card/rp-flow markup, html:true on explainer moments, zero backticks", () => {
  const allowedTags = new Set(["div", "span", "small", "b", "strong", "i", "em", "code", "br", "p", "ul", "ol", "li"]);
  const allowedClasses = new Set(["rp-pill", "rp-flow", "rp-card", "rp-out-ok", "rp-out-bad", "rp-out-warn"]);
  const chunks = [];
  for (const s of L.steps) {
    for (const t of s.text) {
      assert.ok(t.includes("rp-pill") && t.includes("rp-flow") && t.includes("rp-card"), `${s.short} step text`);
      chunks.push(t);
    }
    if (s.scene && (s.scene.kind === "cdn-key" || s.scene.kind === "cdn-ttl")) {
      for (const m of s.scene.moments) {
        assert.equal(m.html, true, `${s.short}:${m.label} html:true`);
        assert.ok(m.text.includes("rp-pill") && m.text.includes("rp-flow") && m.text.includes("rp-card"), `${s.short}:${m.label}`);
        chunks.push(m.text);
      }
    }
  }
  const all = chunks.join("\n");
  assert.ok(!all.includes("`"), "found raw backtick in rendered copy");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(all), "invalid rpPill tone");
  assert.ok(!/class="rp-card" data-kind="(?!what|why|good|bad|tip)/.test(all), "invalid rpCard kind");
  for (const [, tag] of all.matchAll(/<\/?\s*([a-zA-Z0-9-]+)/g)) {
    assert.ok(allowedTags.has(tag.toLowerCase()), `disallowed tag: ${tag}`);
  }
  for (const [, cls] of all.matchAll(/class="([^"]+)"/g)) {
    for (const c of cls.split(/\s+/)) assert.ok(allowedClasses.has(c), `disallowed class: ${c}`);
  }
});
ok("CDN scenes: every choice combination has stages, words, a result, a picture and 3 facts", () => {
  const specs = Object.values(W).filter((s) => s.kind === "cdn-wait");
  assert.equal(specs.length, 5);
  const combos = (spec) => spec.choices.reduce((acc, ch) => acc.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);
  for (const spec of specs) {
    for (const ch of spec.choices) assert.ok(ch.options.some(([v]) => v === ch.start), `${spec.heading}: start`);
    for (const pick of combos(spec)) {
      const run = runCdn(spec, pick);
      assert.ok(run.stages.length >= 2 && run.stages.length <= 5);
      assert.ok(spec.out[run.outcome], `${spec.heading}: ${run.outcome}`);
      for (const st of run.stages) {
        assert.ok(spec.say[st]?.title && spec.say[st]?.text, `${spec.heading}: ${st}`);
        assert.equal(cdnFacts(spec, pick, st).length, 3);
        for (const lane of ["none", "cdn"]) assert.ok(cdnScene(spec, pick, st, lane).note.length > 5);
      }
    }
  }
  assert.deepEqual(W.cdnCompareScene.key, ["again", "change"]);
});
console.log(`${n} checks passed`);
