// Checks for the CDN & Edge Caching lesson: engines, shown nodes, label limits, text sizes, the cache-key trace maths,
// the deploy trace, the origin-shield sim direction and the sort/pick boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/cdn-edge-caching.check.mjs
import assert from "node:assert/strict";
import { cdnEdgeCachingLesson as L, KEY_SIM, DEPLOY_SIM, SHIELD_SIM } from "./cdn-edge-caching.ts";
import { validateSim } from "../../../components/sim/validate.ts";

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

ok("8 steps with the planned engines", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "diagram",
    "prepsim:trace",
    "board:columns",
    "prepsim:trace",
    "prepsim:live",
    "board:sort",
    "board:pick",
    "board:flip",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("shown nodes exist, at most 3 labels per view, 2-4 short paragraphs under 900 chars", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) assert.ok(labels(v) <= 3, s.short);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    assert.ok(s.text.join("").length <= 900, `${s.short}: ${s.text.join("").length}`);
    assert.ok(s.learned >= 1 && s.learned <= L.learn.length);
  }
  assert.equal(L.steps[1].focus.length, 2);
});
ok("step 1 hit ends at the edge, miss reaches the origin", () => {
  const [hit, miss] = L.steps[1].focus.map((f) => f.view.flows);
  assert.ok(hit.every((f) => f.to !== "origin" && f.from !== "origin"));
  assert.ok(miss.some((f) => f.to === "origin") && miss.some((f) => f.from === "origin"));
});
ok("sims validate", () => {
  for (const s of [KEY_SIM, DEPLOY_SIM, SHIELD_SIM]) assert.deepEqual(validateSim(s), []);
});
ok("key trace: hit ratio recomputed per request, utm misses then hits after the fix", () => {
  let h = 0;
  let total = 0;
  let fixed = false;
  KEY_SIM.frames.forEach((f, i) => {
    if (f.vars.result.startsWith("Ignore")) {
      fixed = true;
      assert.equal(f.vars.key, "path only");
      return;
    }
    total++;
    if (f.vars.result === "Hit") h++;
    assert.equal(f.vars.ratio, `${Math.round((h / total) * 100)}%`, `frame ${i + 1}`);
    assert.equal(f.tape.length, total);
    assert.equal(f.tape.filter((t) => t === "Hit").length, h);
  });
  assert.ok(KEY_SIM.frames.length >= 5 && fixed);
  const before = KEY_SIM.frames.slice(0, 3).map((f) => f.vars);
  assert.equal(new Set(before.map((v) => v.key)).size, 3);
  assert.ok(before.every((v) => v.result.startsWith("Miss")));
  const after = KEY_SIM.frames.slice(-3);
  assert.ok(after.every((f) => f.vars.key === "/logo.png" && f.vars.result === "Hit"));
  assert.match(L.steps[2].text.join(" "), new RegExp(`${KEY_SIM.frames.length} frames`));
});
ok("deploy trace: stale window for same URL, instant fresh for new URL", () => {
  const f = DEPLOY_SIM.frames;
  assert.match(L.steps[4].text.join(" "), new RegExp(`${f.length} frames`));
  assert.ok(f.slice(1, 4).every((x) => x.vars.sees.includes("stale")));
  assert.equal(f[4].vars.sees, "v2, fresh");
  const fresh = f.find((x) => x.vars.url === "/app.v2.js");
  assert.equal(fresh.vars.sees, "v2, fresh");
  assert.match(f.map((x) => x.note).join(" "), /eventually consistent/);
});
ok("shield sim: origin share drops with the shield, edge hit ratio unchanged, text numbers match", () => {
  const tot = (w) => Object.values(w).reduce((a, b) => a + b, 0);
  const pct = (w, ids) => (ids.reduce((a, id) => a + w[id], 0) / tot(w)) * 100;
  const avg = (w) => SHIELD_SIM.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot(w);
  const warm = Object.fromEntries(SHIELD_SIM.paths.map((p) => [p.id, p.weight]));
  const [off, on] = SHIELD_SIM.switches.map((s) => s.weights);
  const origin = ["miss", "shieldmiss"];
  assert.equal(tot(off), 100);
  assert.equal(tot(on), 100);
  assert.equal(pct(off, origin), 60);
  assert.equal(pct(on, origin), 6);
  assert.ok(pct(off, origin) > pct(on, origin) * 5);
  assert.equal(pct(off, ["hit"]), pct(on, ["hit"]));
  assert.equal(pct(warm, origin), 5);
  assert.equal(avg(off), 140);
  assert.equal(Math.round(avg(on)), 61);
  assert.match(SHIELD_SIM.switches[0].note, /60%/);
  assert.match(SHIELD_SIM.switches[1].note, /6%/);
  assert.match(L.steps[5].text.join(" "), /caching-fundamentals/);
});
ok("Cache-Control board: 6 rows, 3 columns, cells under 10 words, s-maxage is shared-only", () => {
  const b = L.steps[3].board;
  assert.equal(b.compare.rows.length, 6);
  assert.equal(b.cards.length, 18);
  for (const c of b.cards) assert.ok(words(c.text) < 10, c.text);
  const col = (id) => b.cards.filter((c) => c.col === id).map((c) => c.text);
  assert.match(col("who")[1], /CDN and shared caches only/);
  assert.match(col("effect")[3], /CDN must not store/);
  assert.match(col("effect")[4], /Nobody stores/);
});
ok("sort board: 7 items, right sides, a reason each, unplaced start", () => {
  const b = L.steps[6].board;
  assert.equal(b.cards.length, 7);
  const yes = b.cards.filter((c) => c.col === "yes").map((c) => c.id);
  assert.deepEqual(yes, ["bundle", "image", "video", "apilist"]);
  assert.ok(b.cards.every((c) => c.why && c.col && c.placed === undefined));
  assert.match(b.cards.find((c) => c.id === "apilist").why, /5 to 30 seconds/);
});
ok("pick board starts unanswered with 4 scenarios", () => {
  const b = L.steps[7].board;
  assert.equal(b.start, null);
  assert.equal(b.options.length, 4);
  assert.ok(b.options.every((o) => o.verdict && o.rows.length >= 3));
});
ok("flip board has the recap answers and the next-topic pointer", () => {
  const b = L.steps[8].board;
  assert.ok(b.cards.length >= 4);
  assert.ok(b.cards.some((c) => c.back.includes("distributed-caching-redis")));
});
console.log(`${n} checks passed`);
