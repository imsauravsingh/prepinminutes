// Checks for the core-concepts-first Distributed Caching (Redis) lesson (6-step gold standard) + all 4 preserved simulation exports.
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

const share = (sim, sw, id) => {
  const w = { ...Object.fromEntries(sim.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  return (w[id] / tot) * 100;
};
const sw = (sim, id) => sim.switches.find((x) => x.id === id);

ok("lesson metadata preserves slug, level, and sets noLegend: true", () => {
  assert.equal(L.slug, "distributed-caching-redis");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Pillars", tag: "PROBLEM", kind: "caching-pillars", moments: 3 },
    { short: "Write Patterns", tag: "TECHNIQUE", kind: "caching-patterns", moments: 4 },
    { short: "TTL & Eviction", tag: "TECHNIQUE", kind: "caching-eviction", moments: 4 },
    { short: "Redis Cluster", tag: "TECHNIQUE", kind: "caching-cluster", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "caching-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "caching-interview", moments: 5 },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.equal(s.scene?.moments?.length, exp.moments, `step ${i + 1} moments.length`);
  });

  assert.deepEqual(
    L.steps[0].scene.moments.map((m) => m.label),
    ["1 · Caching Patterns", "2 · Failures & Fixes", "3 · Redis Scale (HA)"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · Cache-Aside", "Q2 · Stampede", "Q3 · Stale data", "Q4 · Redis down?"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["App", "Check Redis", "DB fallback", "Populate + TTL"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Key expires", "100 requests rush DB", "Single-flight lock", "Safe refill"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["App", "Hash slot", "Redis Shard", "Replica failover"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, valid rpPill tones only, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
  }
});

ok("Step 6 Interview moments clearly cover Caching Patterns, Failures/Stampede/TTL, and Sentinel/Cluster", () => {
  const moments = L.steps[5].scene?.moments ?? [];
  assert.equal(moments.length, 5);
  for (const m of moments) {
    const combined = `${m.label} ${m.text}`.toLowerCase();
    assert.ok(/cache-aside|caching patterns|write-behind|write-through/.test(combined), `missing caching pattern in ${m.label}`);
    assert.ok(/stampede|ttl|jitter|eviction|race/.test(combined), `missing failure/TTL concept in ${m.label}`);
    assert.ok(/sentinel|cluster/.test(combined), `missing Sentinel/Cluster in ${m.label}`);
  }
});

ok("preserved RACE_SIM: 13 frames, set leaves 12 vs 15, delete ends 15, TTL 300 s", () => {
  assert.equal(R.frames.length, 13);
  const v = R.frames.map((x) => x.vars);
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 12 (A set)"));
  assert.ok(v.some((x) => x.cache === "empty"));
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 15 (reloaded)"));
  assert.ok(v.some((x) => x.db === "price 15" && x.cache === "price 12 (reader)"));
  assert.match(JSON.stringify(R.frames), /300 s/);
  assert.match(R.frames[11].note, /TTL/);
});

ok("preserved FAILURE_SIM: 8 switches in pairs, weights total 100, each fix lowers its counter", () => {
  assert.equal(F.switches.length, 8);
  for (const s of F.switches) {
    const total = Object.values({ ...Object.fromEntries(F.paths.map((p) => [p.id, p.weight])), ...s.weights }).reduce((a, b) => a + b, 0);
    assert.equal(total, 100, s.id);
  }
  assert.equal(share(F, sw(F, "stamp"), "db"), 40);
  assert.ok(share(F, sw(F, "stampFix"), "db") < share(F, sw(F, "stamp"), "db"));
  assert.equal(share(F, sw(F, "hotk"), "hot"), 80);
  assert.equal(share(F, sw(F, "hotkFix"), "hot") * 8, 80);
  assert.equal(share(F, sw(F, "pene"), "db"), 60);
  assert.ok(share(F, sw(F, "peneFix"), "db") < 10);
  assert.equal(share(F, sw(F, "aval"), "db"), 70);
  assert.ok(share(F, sw(F, "avalFix"), "db") < 10);
});

ok("preserved REPLICATION_SIM: 7 frames, acked then lost, WAIT narrows but residual remains", () => {
  assert.equal(P.frames.length, 7);
  assert.match(P.frames[1].note, /OK at once/);
  assert.equal(P.frames[4].vars.client, "Reads 12");
  assert.match(P.frames[3].note, /2 of 3/);
  assert.match(P.frames[6].note, /not close/);
});

ok("preserved CACHE_DOWN_SIM: 20,000 vs 2,000 is 10x; shed and both stay under 10% DB share", () => {
  const cap = 2000;
  const rps = 20000;
  assert.equal((share(D, null, "miss") * rps) / 100, 1000);
  assert.equal((share(D, sw(D, "down"), "miss") * rps) / 100, 20000);
  assert.equal((share(D, sw(D, "coalesce"), "miss") * rps) / 100, 4000);
  for (const id of ["shed", "both"]) assert.ok((share(D, sw(D, id), "miss") * rps) / 100 < cap, id);
  assert.equal(share(D, sw(D, "shed"), "shed"), 91);
  assert.equal(share(D, sw(D, "both"), "shed"), 11);
  assert.ok((share(D, sw(D, "warm"), "miss") * rps) / 100 < cap);
  assert.ok((share(D, sw(D, "cold"), "miss") * rps) / 100 > cap);
});

ok("all 4 preserved sim specs pass validateSim", () => {
  for (const s of [R, F, P, D]) assert.deepEqual(validateSim(s), []);
});

console.log(`${n} checks passed`);
