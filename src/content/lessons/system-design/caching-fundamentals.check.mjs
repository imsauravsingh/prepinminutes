// Checks for the Caching Fundamentals lesson: the opening cache box (five scenes written as data, with the maths behind each number),
// the diagram nodes, the Board steps, and the objectives. Run:
// node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/caching-fundamentals.check.mjs
import assert from "node:assert/strict";
import { cachingFundamentalsLesson as L } from "./caching-fundamentals.ts";
import * as W from "./workflows/caching.ts";
import { runCache, cacheScene, cacheFacts, ratioMath } from "../../../components/workflow/cacheRules.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const combos = (spec) => spec.choices.reduce((acc, ch) => acc.flatMap((p) => ch.options.map(([v]) => ({ ...p, [ch.id]: v }))), [{}]);
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : s.overview ? "workflow" : "diagram");

ok("5 steps; the first is the cache box with five scenes", () => {
  assert.deepEqual(L.steps.map(engine), ["workflow", "board:columns", "board:columns", "board:sort", "board:flip"]);
  assert.deepEqual(L.steps[0].overview.workflow.map((p) => p.name), ["Compare", "Hit ratio", "Stale data", "Who fills it", "Full cache"]);
  let last = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= last && s.learned <= L.learn.length);
    last = s.learned;
  }
});
ok("every cache scene: words for each stage and outcome, a picture and facts for every choice, short labels", () => {
  const specs = Object.values(W).filter((s) => s.kind === "cache-wait");
  assert.equal(specs.length, 5);
  for (const spec of specs) {
    for (const ch of spec.choices) assert.ok(ch.options.some(([v]) => v === ch.start), `${spec.topic}: start`);
    for (const pick of combos(spec)) {
      const run = runCache(spec, pick);
      assert.ok(spec.out[run.outcome], `${spec.topic}: ${run.outcome}`);
      for (const st of run.stages) {
        assert.ok(spec.say[st]?.title && spec.say[st]?.text, `${spec.topic}: ${st}`);
        for (const lane of ["none", "cache"]) {
          const sc = cacheScene(spec, pick, st, lane);
          assert.ok(sc.note, `${spec.topic}/${st}: note`);
          assert.ok(sc.cells.length <= 3);
          for (const c of sc.cells) assert.ok(c.k.length <= 6 && (c.v ?? "").length <= 8 && (c.use ?? "").length <= 8 && (c.ago ?? "").length <= 10);
          assert.ok((sc.usersLabel ?? "").length <= 16 && (sc.cacheMs ?? "").length <= 8 && (sc.dbMs ?? "").length <= 8);
        }
        const f = cacheFacts(spec, pick, st);
        assert.equal(f.length, 3);
        for (const x of f) assert.ok(x.name && x.value);
      }
    }
  }
});
ok("hit ratio maths: 50% overloads a database that answers 300 a second; 90% and 99% do not", () => {
  assert.equal(ratioMath(0.5, 1000).dbq, 500);
  assert.ok(ratioMath(0.5, 1000).load > 100);
  assert.equal(ratioMath(0.9, 1000).dbq, 100);
  assert.equal(ratioMath(0.99, 1000).dbq, 10);
  assert.ok(Math.abs(ratioMath(0.9, 1000).avg - 11.8) < 1e-9);
  assert.ok(Math.abs(ratioMath(0.99, 1000).avg - 2.98) < 1e-9);
});
ok("TTL: wait shows the old price on ask, delete shows the new one; stale only when waiting", () => {
  const t = W.cachingTtlScene;
  assert.equal(cacheScene(t, { ttl: "1h", change: "wait" }, "ask").cells[0].s, "stale");
  assert.equal(cacheScene(t, { ttl: "1h", change: "delete" }, "ask").cells[0].v, "₹250");
  assert.equal(cacheScene(t, { ttl: "1h", change: "delete" }, "change").cells[0].s, "out");
});
ok("eviction: LRU removes Pizza, LFU removes Pasta; Pizza is a hit only with LFU", () => {
  const e = W.cachingEvictScene;
  assert.equal(cacheScene(e, { rule: "lru" }, "new").cells.find((c) => c.s === "out").k, "Pizza");
  assert.equal(cacheScene(e, { rule: "lfu" }, "new").cells.find((c) => c.s === "out").k, "Pasta");
  assert.equal(cacheScene(e, { rule: "lru" }, "ask").d, "go");
  assert.equal(cacheScene(e, { rule: "lfu" }, "ask").d, "idle");
});
ok("the compare scene: stale copy on the price change, overload with no cache and with an empty cache", () => {
  const c = W.cachingCompareScene;
  assert.equal(cacheScene(c, {}, "change", "cache").cells[0].s, "stale");
  assert.equal(cacheScene(c, {}, "change", "none").cells.length, 0);
  assert.equal(cacheScene(c, {}, "rush", "none").dbSt, "down");
  assert.equal(cacheScene(c, {}, "rush", "cache").dbSt, "ok");
  assert.equal(cacheScene(c, {}, "empty", "cache").dbSt, "down");
  assert.deepEqual(c.key, ["change"]);
});
ok("Where caches live: five layers, four columns, five cells each under 8 words", () => {
  const b = L.steps[1].board;
  assert.deepEqual(b.compare.rows, ["Browser", "CDN", "App in-process", "Shared cache", "Database buffer"]);
  assert.equal(b.columns.length, 4);
  for (const c of b.columns) {
    const cells = b.cards.filter((x) => x.col === c.id);
    assert.equal(cells.length, 5, c.id);
    for (const x of cells) assert.ok(x.text.split(/\s+/).length < 8, x.text);
  }
});
ok("What not to cache: six items sorted with a reason each, a nuance on the cart, nothing pre-answered", () => {
  const b = L.steps[3].board;
  assert.equal(b.mode, "sort");
  assert.equal(b.cards.length, 6);
  assert.ok(b.cards.every((c) => c.why && c.why.length > 30));
  const col = Object.fromEntries(b.cards.map((c) => [c.id, c.col]));
  assert.deepEqual(col, { product: "yes", cart: "yes", balance: "no", terms: "yes", report: "no", asset: "yes" });
  assert.match(b.cards.find((c) => c.id === "cart").why, /per user.*short TTL/);
  assert.ok(!("start" in b));
});
ok("Say it: the answer cards cover the key numbers; pointers to the two next topics", () => {
  const back = L.steps[4].board.cards.map((x) => x.back).join(" ");
  for (const re of [/2 ms/, /100 ms/, /10 times/, /Cache-aside/, /TTL/, /LRU/, /LFU/, /expires/, /distributed-caching-redis/, /cdn-edge-caching/])
    assert.match(back, re);
});
ok("every objective is on screen; no AI/LLM caching", () => {
  const all = JSON.stringify(L);
  for (const re of [/hit ratio/i, /cache-aside/i, /write-through/i, /write-back/i, /TTL/, /LRU/, /LFU/, /CDN/])
    assert.match(all, re);
  assert.doesNotMatch(all, /\bLLM\b|semantic cach/i);
  assert.equal(L.minutes, 10);
  assert.equal(L.learn.length, 6);
});
console.log(`${n} checks passed`);
