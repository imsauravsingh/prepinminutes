// Checks for the Caching Fundamentals lesson: engines, shown nodes, label limits, the maths behind every number in the
// text (recomputed from the cache rules), the eviction trace (simulated), the stale-data trace and the stampede sim.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/caching-fundamentals.check.mjs
import assert from "node:assert/strict";
import { cachingFundamentalsLesson as L, STALE_SIM, EVICT_SIM, ACCESS, STAMPEDE_SIM } from "./caching-fundamentals.ts";
import { validateSim } from "../../../components/sim/validate.ts";
import { cacheRules as R, model, fmtMs, DB_MS, DB_CAPACITY } from "../../../components/lessons/rules/cache.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : "diagram");
const text = (s) => [s.title, ...s.text, s.note?.text ?? "", ...(s.changed ?? [])].join(" ");
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;

ok("9 steps with the planned engines; at most one of board/sim/focus per step", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "diagram",
    "board:columns",
    "tryit",
    "board:columns",
    "prepsim:trace",
    "prepsim:trace",
    "prepsim:live",
    "board:sort",
    "board:flip",
  ]);
  for (const s of L.steps) assert.ok([!!s.board, !!s.sim, !!s.focus].filter(Boolean).length <= 1);
  assert.equal(L.config.rules, "cache");
});
ok("every shown node, flow end, badge, caption and link end exists and is shown; at most 4 nodes", () => {
  for (const s of L.steps) {
    assert.ok(s.show.length <= 4);
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) {
      for (const f of v.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${s.short}: ${f.from}>${f.to}`);
      for (const id of [...Object.keys(v.badges ?? {}), ...Object.keys(v.state ?? {}), ...Object.keys(v.captions ?? {})])
        assert.ok(s.show.includes(id), `${s.short}: ${id}`);
    }
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
  assert.ok(L.steps.every((s) => !s.callout));
});
ok("at most 3 floating labels per diagram view; learned never goes down", () => {
  for (const s of L.steps.filter((x) => x.show.length && !x.config)) {
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) assert.ok(labels(v) <= 3, s.short);
  }
  let last = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= last && s.learned <= L.learn.length);
    last = s.learned;
  }
});
ok("step 1: hit is 1 ms and ends at the cache; miss goes to the database (20 ms) and fills the cache; same key hits", () => {
  const [hit, miss, again] = L.steps[1].focus.map((f) => f.view);
  assert.ok(!hit.flows.some((f) => f.to === "db" || f.from === "db"));
  assert.match(hit.flows.find((f) => f.label).label, /hit · 1 ms/);
  assert.ok(miss.flows.some((f) => f.from === "cache" && f.to === "db" && /20 ms/.test(f.label)));
  assert.ok(miss.flows.some((f) => f.from === "db" && f.to === "cache" && f.label === "fills cache"));
  assert.ok(!again.flows.some((f) => f.to === "db"));
  assert.equal(again.badges.cache.text, "key now cached");
  // metrics: hit 1 ms; miss = 1 + 20 = 21 ms
  assert.equal(hit.metrics.avg[0], "1 ms");
  assert.equal(miss.metrics.avg[0], fmtMs(1 + DB_MS));
  assert.deepEqual(L.steps[1].metrics, L.steps[1].focus[0].view.metrics);
  assert.deepEqual(L.steps[1].flows, L.steps[1].focus[0].view.flows);
  assert.match(text(L.steps[1]), /read far more often than it changes/);
  assert.match(text(L.steps[1]), /illustrative/);
});
ok("tiles show — for concepts not yet taught (steps without hit-ratio maths)", () => {
  for (const i of [2, 4, 5, 6, 7, 8, 9])
    assert.deepEqual(L.steps[i].metrics, { hit: ["—"], avg: ["—"], db: ["—"] }, `step ${i + 1}`);
  assert.deepEqual(L.steps[1].metrics.hit, ["—"]);
  assert.deepEqual(L.steps[1].metrics.db, ["—"]);
});
ok("step 2: five layers, four columns, five cells each under 8 words, 5 notes; CDN is a pointer", () => {
  const b = L.steps[2].board;
  assert.deepEqual(b.compare.rows, ["Browser", "CDN", "App in-process", "Shared cache", "Database buffer"]);
  assert.equal(b.columns.length, 4);
  for (const c of b.columns) {
    const cells = b.cards.filter((x) => x.col === c.id);
    assert.equal(cells.length, 5, c.id);
    for (const x of cells) assert.ok(x.text.split(/\s+/).length < 8, x.text);
  }
  assert.equal(b.compare.notes.length, 5);
  assert.match(b.compare.notes[1], /next topics/);
  assert.match(b.compare.notes[2], /own copy/);
  assert.match(b.compare.notes[3], /1 ms of network/);
});
ok("step 3: the text numbers equal the rules model at 10,000 req/s; tiles equal the starting view", () => {
  const t = text(L.steps[3]).replace(/<[^>]+>/g, "");
  const rows = [
    [0, "21 ms", "10,000"],
    [50, "11 ms", "5,000"],
    [80, "5 ms", "2,000"],
    [90, "3 ms", "1,000"],
    [99, "1.2 ms", "100"],
  ];
  for (const [h, ms, qps] of rows) {
    const m = model({ hitRatio: h, traffic: 10000 });
    assert.equal(fmtMs(m.avgMs), ms);
    assert.equal(m.dbQps.toLocaleString("en-US"), qps);
    assert.ok(t.includes(`${h}% hit → ${ms} and ${qps}`) || t.includes(`${h}% → ${ms} and ${qps}`), `${h}%`);
  }
  assert.match(t, /With no cache a read takes 20 ms/);
  assert.match(t, /database can answer 2,000 queries\/s/);
  assert.equal(DB_CAPACITY, 2000);
  assert.match(t, /Illustrative/);
  const s = L.steps[3].config.set;
  assert.deepEqual(s, { hitRatio: 90, traffic: 10000 });
  const v = R.resolve(L.steps[3], s, R.initRuntime(s));
  assert.deepEqual(v.view.metrics, L.steps[3].metrics);
  assert.deepEqual(v.view.captions, L.steps[3].captions);
  assert.equal(L.steps[3].meters.db, v.view.meters.db);
  assert.deepEqual(v.view.flows, L.steps[3].flows);
  assert.ok(labels(v.view) <= 3);
  // controls offer every hit ratio and traffic the text uses
  const c = Object.fromEntries(L.config.controls.map((x) => [x.id, x.values]));
  for (const h of [0, 50, 80, 90, 99]) assert.ok(c.hitRatio.includes(h));
  assert.deepEqual(c.traffic, [1000, 5000, 10000]);
  assert.match(L.steps[3].note.text, /21 ms, slower than having no cache \(20 ms\)/);
  assert.equal(model({ hitRatio: 0, traffic: 10000 }).avgMs, 21);
});
ok(
  "step 4: four patterns, four columns, cells under 8 words; cache-aside default, write-through slow writes, write-back loss",
  () => {
    const b = L.steps[4].board;
    assert.equal(b.compare.rows.length, 4);
    assert.match(b.compare.rows[0], /Cache-aside.*default/);
    for (const c of b.columns) {
      const cells = b.cards.filter((x) => x.col === c.id);
      assert.equal(cells.length, 4, c.id);
      for (const x of cells) assert.ok(x.text.split(/\s+/).length < 8, x.text);
    }
    assert.equal(b.compare.notes.length, 4);
    const risk = b.cards.filter((x) => x.col === "risk").map((x) => x.text);
    assert.match(risk[2], /Slower writes/);
    assert.match(risk[3], /lost/);
    assert.match(b.compare.notes[3], /lost/);
  },
);
ok("step 5: stale trace matches its story and the text states the frame count and the TTL rule", () => {
  assert.deepEqual(validateSim(STALE_SIM), []);
  const f = STALE_SIM.frames;
  assert.equal(f.length, 10);
  assert.match(text(L.steps[5]), /10 frames: press the arrow/);
  // after the update the cache keeps the old value while the TTL counts down
  assert.deepEqual([f[1].vars.db, f[1].vars.cache, f[1].vars.sees], ["$12", "$10", "$10, stale"]);
  const ttl = [f[0], f[1], f[2]].map((x) => parseInt(x.vars.ttl));
  assert.ok(ttl[0] > ttl[1] && ttl[1] > ttl[2] && ttl[0] === 60);
  assert.match(f[2].note, /A TTL is the maximum staleness you accept/);
  assert.equal(f[3].vars.cache, "$12");
  // delete on write: next read is fresh
  assert.equal(f[4].vars.cache, "deleted");
  assert.deepEqual([f[5].vars.db, f[5].vars.cache, f[5].vars.sees], ["$15", "$15", "$15, fresh"]);
  // the race ends with the old value cached
  assert.deepEqual([f[8].vars.db, f[8].vars.cache], ["$18", "$15"]);
  assert.match(f[8].note, /why invalidation is hard/);
  assert.match(f.at(-1).note, /bounded by the TTL, or by your invalidation being right/);
});
ok("step 6: LRU and LFU simulated on the access list equal the frames; they evict different keys on the 4th distinct key", () => {
  assert.deepEqual(validateSim(EVICT_SIM), []);
  const SIZE = 3;
  const simulate = (policy) => {
    const slots = Array(SIZE).fill(null);
    const last = {};
    const freq = {};
    let hits = 0;
    const out = [];
    const evicted = [];
    ACCESS.forEach((k, t) => {
      const i = slots.indexOf(k);
      if (i >= 0) hits++;
      else {
        let at = slots.indexOf(null);
        if (at < 0) {
          const cand = slots.map((key, j) => ({ key, j }));
          cand.sort((a, b) =>
            policy === "lru" ? last[a.key] - last[b.key] : freq[a.key] - freq[b.key] || last[a.key] - last[b.key],
          );
          at = cand[0].j;
          evicted.push([t, slots[at]]);
        }
        slots[at] = k;
      }
      last[k] = t;
      freq[k] = (freq[k] ?? 0) + 1;
      out.push({ slots: slots.map((x) => x ?? "–").join(" | "), hits });
    });
    return { out, evicted };
  };
  const lru = simulate("lru");
  const lfu = simulate("lfu");
  const fr = EVICT_SIM.frames;
  assert.equal(fr.length, ACCESS.length + 1);
  assert.deepEqual(fr[0].tape, ACCESS);
  ACCESS.forEach((_, t) => {
    const f = fr[t + 1];
    assert.equal(f.tapeHot, t);
    assert.equal(f.vars.lru, lru.out[t].slots, `frame ${t + 2} lru`);
    assert.equal(f.vars.lfu, lfu.out[t].slots, `frame ${t + 2} lfu`);
    assert.equal(f.vars.score, `${lru.out[t].hits} / ${lfu.out[t].hits}`, `frame ${t + 2} score`);
  });
  // the cache is full when the 4th distinct key (D, index 5) arrives; LRU evicts A, LFU evicts B
  assert.equal(new Set(ACCESS.slice(0, 6)).size, 4);
  assert.deepEqual(lru.evicted[0], [5, "A"]);
  assert.deepEqual(lfu.evicted[0], [5, "B"]);
  assert.match(fr[6].note, /LRU<\/b> evicts <b>A<\/b>/);
  assert.match(fr[6].note, /LFU<\/b> evicts <b>B<\/b>/);
  assert.equal(fr.at(-1).vars.score, "2 / 3");
  assert.match(text(L.steps[6]), /9 frames: press the arrow/);
  assert.match(text(L.steps[6]), /same 8 keys/);
  assert.match(text(L.steps[6]), /frame 7/);
  assert.match(text(L.steps[6]), /frame 8/);
});
ok("step 7: stampede sim is valid; counters move in the stated direction; derived latencies match the notes", () => {
  assert.deepEqual(validateSim(STAMPEDE_SIM), []);
  const S = STAMPEDE_SIM;
  const paths = (sw) => S.paths.map((p) => ({ ...p, weight: sw?.weights?.[p.id] ?? p.weight, ms: sw?.ms?.[p.id] ?? p.ms }));
  const stats = (sw) => {
    const ps = paths(sw);
    const total = ps.reduce((a, p) => a + p.weight, 0);
    const share = (ids) => (ps.filter((p) => ids.includes(p.id)).reduce((a, p) => a + p.weight, 0) / total) * 100;
    return { db: share(["miss", "herd"]), wait: share(["wait"]), avg: ps.reduce((a, p) => a + p.weight * p.ms, 0) / total };
  };
  const sw = Object.fromEntries(S.switches.map((x) => [x.id, x]));
  const base = stats(null);
  const expire = stats(sw.expire);
  const single = stats(sw.single);
  const spread = stats(sw.spread);
  const dbWarn = S.counters[0].warnAbove;
  const avgWarn = S.counters[2].warnAbove;
  // normal: 98% hits, healthy
  assert.equal(base.db, 2);
  assert.ok(base.db <= dbWarn && base.avg < avgWarn);
  // expiry: everything reaches the database, latency far above the limit
  assert.equal(expire.db, 100);
  assert.ok(expire.db > dbWarn && expire.avg > avgWarn);
  // single rebuild: under 1% reach the database, most wait, latency near one rebuild
  assert.ok(single.db < 1 && single.wait > 99 && single.avg < avgWarn);
  // spread: much lower than the spike, still under the warn lines
  assert.ok(spread.db < expire.db && spread.db <= dbWarn && spread.avg < expire.avg / 10 && spread.avg < avgWarn);
  // derived numbers: 5,000 req/s x 0.1 s window = 500 requests; queue drain at 2,000/s
  assert.equal(5000 * 0.1, 500);
  const waitMs = (queries) => DB_MS + ((queries / DB_CAPACITY) * 1000) / 2;
  assert.equal(waitMs(500), 145);
  assert.equal(S.paths.find((p) => p.id === "herd").ms, 145);
  assert.equal(Math.round(waitMs(50)), 33); // 32.5
  assert.equal(sw.spread.ms.herd, 33);
  assert.equal(S.paths.find((p) => p.id === "miss").ms, 1 + DB_MS);
  assert.equal(S.paths.find((p) => p.id === "wait").ms, 1 + DB_MS);
  assert.equal(sw.single.weights.miss + sw.single.weights.wait, 500);
  assert.equal(sw.spread.weights.herd / (sw.spread.weights.herd + sw.spread.weights.hit), 0.1);
  assert.equal(Math.round(spread.avg), 4);
  // notes quote these numbers
  assert.match(sw.expire.note, /500/);
  assert.match(sw.expire.note, /145 ms/);
  assert.match(sw.expire.note, /2,000 a second/);
  assert.match(sw.single.note, /1 query/);
  assert.match(sw.spread.note, /1 in 10/);
  assert.match(sw.spread.note, /4 ms/);
  assert.match(text(L.steps[7]), /5,000 req\/s against a database that answers 2,000 queries\/s. Illustrative/);
  assert.equal(S.nodes.length, 4);
  // the base case needs no switch: counters, switches and path labels carry the lesson on a phone
  assert.equal(S.counters.length, 3);
  assert.equal(S.switches.length, 3);
  assert.ok(S.switches[0].help);
});
ok("step 8: six items sorted with a reason each, a nuance on the cart, nothing pre-answered", () => {
  const b = L.steps[8].board;
  assert.equal(b.mode, "sort");
  assert.equal(b.cards.length, 6);
  assert.ok(b.cards.every((c) => c.why && c.why.length > 30));
  const col = Object.fromEntries(b.cards.map((c) => [c.id, c.col]));
  assert.deepEqual(col, { product: "yes", cart: "yes", balance: "no", terms: "yes", report: "no", asset: "yes" });
  assert.match(b.cards.find((c) => c.id === "cart").why, /per user.*short TTL/);
  assert.ok(!("start" in b));
});
ok("step 9: four answer cards cover the key numbers; pointers to the two next topics", () => {
  const c = L.steps[9].board.cards;
  const back = c.map((x) => x.back).join(" ");
  for (const re of [
    /1 ms/,
    /3 ms and 1,000 queries\/s/,
    /10 times/,
    /Cache-aside/,
    /TTL/,
    /LRU/,
    /LFU/,
    /stampede|expires/,
    /distributed-caching-redis/,
    /cdn-edge-caching/,
  ])
    assert.match(back, re);
  // 90% -> 99% cuts database load 10 times
  assert.equal(model({ hitRatio: 90, traffic: 10000 }).dbQps / model({ hitRatio: 99, traffic: 10000 }).dbQps, 10);
  assert.equal(model({ hitRatio: 90, traffic: 10000 }).dbQps, 1000);
  assert.equal(fmtMs(model({ hitRatio: 90 }).avgMs), "3 ms");
});
ok("every objective is on screen; no AI/LLM caching", () => {
  const all = JSON.stringify(L);
  for (const re of [
    /hit ratio/i,
    /cache-aside/i,
    /write-through/i,
    /write-back/i,
    /TTL/,
    /LRU/,
    /LFU/,
    /stampede/i,
    /thundering herd/,
    /warm/i,
    /CDN/,
  ])
    assert.match(all, re);
  assert.doesNotMatch(all, /\bLLM\b|semantic cach/i);
  assert.equal(L.minutes, 10);
  assert.equal(L.learn.length, 6);
});
console.log(`${n} checks passed`);
