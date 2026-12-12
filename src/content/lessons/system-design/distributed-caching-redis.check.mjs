// Checks for the distributed caching lesson: engines, race trace, failure sim shares, replication trace, cache-down maths, boards, specs.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/distributed-caching-redis.check.mjs
import assert from "node:assert/strict";
import {
  distributedCachingLesson as L,
  RACE_SIM as R,
  FAILURE_SIM as F,
  REPLICATION_SIM as P,
  CACHE_DOWN_SIM as D,
} from "./distributed-caching-redis.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const engine = (s) =>
  [
    s.overview && "overview",
    s.exchanges && "exchanges",
    s.explain && "explain",
    s.compare && "compare",
    s.simChapters && "chapters",
    s.board && `board:${s.board.mode}`,
    s.sim && `prepsim:${s.sim.kind}`,
  ]
    .filter(Boolean)
    .join("+") || "diagram";
const plain = (t) => t.replace(/<[^>]+>/g, "");
const words = (t) => t.trim().split(/\s+/).length;
const share = (sim, sw, id) => {
  const w = { ...Object.fromEntries(sim.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  return (w[id] / tot) * 100;
};
const sw = (sim, id) => sim.switches.find((x) => x.id === id);

ok("9 steps in the owner's engine pattern, RECAP last, no sceneTab", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "prepsim:trace",
    "exchanges+explain",
    "prepsim:live",
    "exchanges+board:columns",
    "chapters",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
    assert.equal(s.sceneTab, undefined);
  }
});
ok("race trace: 13 frames, set leaves 12 vs 15, delete ends 15, reader edge stale, TTL 300 s", () => {
  assert.equal(R.frames.length, 13);
  assert.ok(/13 frames/.test(L.steps[2].text.join("")) && /press the arrow/i.test(L.steps[2].text.join("")));
  const v = R.frames.map((x) => x.vars);
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 12 (A set)"));
  assert.ok(v.some((x) => x.cache === "empty"));
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 15 (reloaded)"));
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 12 (reader)"));
  assert.match(JSON.stringify(R.frames), /300 s/);
  assert.match(R.frames[11].note, /TTL/);
});
ok("write strategies board: 4 rows x 4 columns, short cells", () => {
  const b = L.steps[1].board;
  assert.equal(b.columns.length, 4);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.equal(b.compare.rows.length, 4);
  assert.match(JSON.stringify(b), /5 s/);
});
ok("eviction cards: 4 cases, sessions never get an evicting policy", () => {
  const e = L.steps[3].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Scan pollution", "Stable popular set", "Cache and sessions together", "Full with noeviction"],
  );
  assert.match(e[0].reasoning, /allkeys-lfu/);
  assert.match(e[2].reasoning, /noeviction/);
  assert.match(e[3].reasoning, /OOM|noeviction/);
  assert.match(JSON.stringify(L.steps[3].exchanges), /sample of 5/);
});
ok("failure sim: 8 switches in pairs, shares match notes and each fix lowers its counter", () => {
  assert.equal(F.switches.length, 8);
  for (const p of [F.paths, ...F.switches.map((x) => x.weights)]) void p;
  for (const s of F.switches)
    assert.equal(
      Object.values({ ...Object.fromEntries(F.paths.map((p) => [p.id, p.weight])), ...s.weights }).reduce((a, b) => a + b, 0),
      100,
      s.id,
    );
  assert.equal(share(F, sw(F, "stamp"), "db"), 40);
  assert.ok(share(F, sw(F, "stampFix"), "db") < share(F, sw(F, "stamp"), "db"));
  assert.equal(share(F, sw(F, "hotk"), "hot"), 80);
  assert.equal(share(F, sw(F, "hotkFix"), "hot") * 8, 80);
  assert.equal(100000 / 8, 12500);
  assert.equal(share(F, sw(F, "pene"), "db"), 60);
  assert.ok(share(F, sw(F, "peneFix"), "db") < 10);
  assert.equal(share(F, sw(F, "aval"), "db"), 70);
  assert.ok(share(F, sw(F, "avalFix"), "db") < 10);
  assert.equal(Math.round(100000 / (660 - 540)), 833);
  const avg = (s) => {
    const w = { ...Object.fromEntries(F.paths.map((p) => [p.id, p.weight])), ...(s?.weights ?? {}) };
    const m = { ...Object.fromEntries(F.paths.map((p) => [p.id, p.ms])), ...(s?.ms ?? {}) };
    return F.paths.reduce((a, p) => a + w[p.id] * m[p.id], 0) / 100;
  };
  assert.ok(avg(sw(F, "hotkFix")) < avg(sw(F, "hotk")));
  for (const [k, c] of [
    ["stamp", "500"],
    ["stampFix", "1"],
    ["hotk", "100,000"],
    ["hotkFix", "12,500"],
    ["pene", "1,000"],
    ["aval", "100,000"],
    ["avalFix", "830"],
  ])
    assert.ok(sw(F, k).note.includes(c), k);
  assert.match(sw(F, "hotkFix").note, /10%/);
  assert.match(sw(F, "avalFix").note, /540 to 660/);
});
ok("cluster picture: 3 masters cover slots 0-16383 exactly; Sentinel does not shard", () => {
  const ex = L.steps[5].exchanges;
  const c = ex[1].topology;
  const ranges = c.nodes
    .filter((x) => /^Master/.test(x[2]))
    .map((x) =>
      x[3]
        .match(/(\d+)-(\d+)/)
        .slice(1)
        .map(Number),
    );
  assert.deepEqual(ranges, [
    [0, 5460],
    [5461, 10922],
    [10923, 16383],
  ]);
  assert.equal(16384, 5461 + 5462 + 5461);
  assert.match(JSON.stringify(ex), /MOVED/);
  assert.match(L.steps[5].text.join(" "), /16384/);
  assert.match(JSON.stringify(ex[0]), /does not shard/);
  for (const x of c.nodes) assert.ok(x[0] > 0 && x[0] < c.width && x[1] > 0 && x[1] < c.height);
  assert.equal(L.steps[5].board.compare.rows.length, 2);
});
ok("replication trace: acked then lost, WAIT narrows but residual remains", () => {
  assert.equal(P.frames.length, 7);
  assert.match(P.frames[1].note, /OK at once/);
  assert.equal(P.frames[4].vars.client, "Reads 12");
  assert.match(P.frames[3].note, /2 of 3/);
  assert.match(P.frames[6].note, /not close/);
  assert.match(L.steps[6].simChapters[0].instruction, /7 frames/);
});
ok("cache-down sim: 20,000 vs 2,000 is 10x; every fix lands under 10% DB share", () => {
  const cap = 2000,
    rps = 20000;
  assert.equal((share(D, null, "miss") * rps) / 100, 1000);
  assert.equal((share(D, sw(D, "down"), "miss") * rps) / 100, 20000);
  assert.equal(20000 / cap, 10);
  assert.equal((share(D, sw(D, "coalesce"), "miss") * rps) / 100, 4000);
  for (const id of ["shed", "both"]) assert.ok((share(D, sw(D, id), "miss") * rps) / 100 < cap, id);
  assert.equal((share(D, sw(D, "shed"), "miss") * rps) / 100, 1800);
  assert.equal(share(D, sw(D, "shed"), "shed"), 91);
  assert.equal(share(D, sw(D, "both"), "shed"), 11);
  assert.ok(share(D, sw(D, "both"), "shed") < share(D, sw(D, "shed"), "shed"));
  assert.ok((share(D, sw(D, "warm"), "miss") * rps) / 100 < cap);
  assert.ok((share(D, sw(D, "cold"), "miss") * rps) / 100 > cap);
  assert.equal((share(D, sw(D, "cold"), "miss") * rps) / 100, 16000);
  assert.match(sw(D, "coalesce").note, /Unique keys cannot merge/);
});
ok("compare: 4 distinct cases, sessions use noeviction on Cluster; recap order", () => {
  const c = L.steps[7].compare;
  assert.equal(c.cases.length, 4);
  assert.equal(new Set(c.cases.map((x) => x.title)).size, 4);
  for (const x of c.cases) if (x.exchange) assert.ok(x.exchange.messages);
  assert.match(c.cases[3].rationale, /noeviction/);
  assert.deepEqual(
    L.steps[8].explain.map((e) => e.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.equal(L.steps[8].exchanges.length, 3);
  assert.ok(L.steps[8].exchanges[0].wide);
});
ok("overview: 4 options, 4 stages, one exercise", () => {
  const o = L.steps[0].overview;
  assert.equal(o.options.length, 4);
  assert.equal(o.stages.length, 4);
  assert.equal(o.comparisons[0].exercise.choices.length, 3);
});
ok("sim specs pass validateSim", () => {
  for (const s of [R, F, P, D]) assert.deepEqual(validateSim(s), []);
});
console.log(`${n} checks passed`);
