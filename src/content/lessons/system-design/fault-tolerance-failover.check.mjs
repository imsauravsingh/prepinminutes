// Checks for the core-concepts-first Fault Tolerance, High Availability & Failover lesson (6-step gold standard) + all preserved exports & sims.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/fault-tolerance-failover.check.mjs
import assert from "node:assert/strict";
import {
  faultToleranceLesson as L,
  FAILOVER_SIM as F,
  FAILOVER_MODEL as FM,
  ORDERS_SIM as O,
  ORDERS_MODEL as OM,
  CAPACITY_SIM as C,
  CAPACITY_MODEL as CM,
} from "./fault-tolerance-failover.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("lesson metadata preserves slug, title, level, minutes, and sets noLegend: true", () => {
  assert.equal(L.slug, "fault-tolerance-failover");
  assert.equal(L.title, "Fault Tolerance, High Availability & Failover");
  assert.equal(L.level, "Intermediate");
  assert.equal(L.minutes, 14);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and moment counts", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    { short: "3 Pillars", tag: "PROBLEM", kind: "failover-pillars", moments: 3 },
    { short: "Standby & RTO", tag: "TECHNIQUE", kind: "failover-standby", moments: 4 },
    { short: "Headroom", tag: "TECHNIQUE", kind: "failover-capacity", moments: 4 },
    { short: "Split-Brain", tag: "TECHNIQUE", kind: "failover-splitbrain", moments: 4 },
    { short: "Choose", tag: "SOLUTION", kind: "failover-choose", moments: 4 },
    { short: "Interview", tag: "RECAP", kind: "failover-interview", moments: 5 },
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
    ["1 · HA vs FT", "2 · Standby & Failover", "3 · Split-Brain & DR"],
  );
  assert.deepEqual(
    L.steps[1].scene.moments.map((m) => m.label),
    ["1 · Cold / Warm / Hot", "2 · Active-Active", "3 · RTO Clock (DNS vs VIP)", "4 · RPO & Replication"],
  );
  assert.deepEqual(
    L.steps[2].scene.moments.map((m) => m.label),
    ["1 · 2-Zone Rule (50%)", "2 · 3-Zone Rule (67%)", "3 · Zone A Fails", "4 · Planned Failback"],
  );
  assert.deepEqual(
    L.steps[3].scene.moments.map((m) => m.label),
    ["1 · Network Partition", "2 · Quorum (2 of 3)", "3 · Fencing Tokens", "4 · Zones to Regions"],
  );
  assert.deepEqual(
    L.steps[4].scene.moments.map((m) => m.label),
    ["1 · Checkout web", "2 · Orders DB", "3 · Product images", "4 · Reporting DB"],
  );
  assert.deepEqual(
    L.steps[5].scene.moments.map((m) => m.label),
    ["Full flow", "Q1 · HA vs FT", "Q2 · RPO & RTO", "Q3 · Split-Brain", "Q4 · Game Day & DR"],
  );
});

ok("Steps 2–4 include flowOverview with exact chain strips", () => {
  assert.deepEqual(L.steps[1].flowOverview?.chain, ["Detect fail (6s)", "Decide (2s)", "Promote (5s)", "Redirect (VIP / DNS)"]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, ["Keep headroom", "Zone A fails", "Survivors take load", "Re-sync & failback"]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, ["Partition hits", "Quorum 2 of 3", "Fence old leader", "Verify via Game Day"]);
  for (const idx of [1, 2, 3]) {
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("clean copy hygiene: no '3D' jargon, no backticks in HTML, valid rpPill tones, Think of it like analogies, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/\b(AI|LLM)\b/.test(fullJson), "found AI/LLM meta-word");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(m.html, `${s.short} -> ${m.label} html should be true`);
      assert.ok(!m.text.includes("`"), `literal backtick in ${s.short} -> ${m.label}`);
      assert.ok(m.text.includes("Think of it like…"), `missing analogy in ${s.short} -> ${m.label}`);
    }
  }
});

ok("key domain numbers & concepts preserved in lesson copy", () => {
  const full = JSON.stringify(L.steps);
  for (const needle of [
    "13s",
    "43s",
    "16s",
    "60s",
    "20s",
    "40 orders/s",
    "200ms",
    "8 orders",
    "+2ms",
    "1,200 req/s",
    "50%",
    "2,400",
    "67%",
    "1,800",
    "(N-1)/N",
    "token 41",
    "token 42",
    "STONITH",
    "41s",
    "Replication is not backup",
    "semi-sync",
    "quorum",
    "fencing",
    "VIP",
    "TTL",
    "Availability Zone (AZ)",
  ]) {
    assert.ok(full.includes(needle), `missing key number/term in lesson copy: ${needle}`);
  }
});

const t = (x) => x.vars;
ok("preserved FAILOVER_MODEL & FAILOVER_SIM: 4 frames, stage times, running totals for DNS and VIP, verdicts", () => {
  const det = FM.probeS * FM.misses;
  const base = [det, det + FM.decideS, det + FM.decideS + FM.promoteS];
  assert.equal(F.frames.length, 4);
  const sec = (s) => Number(s.match(/^(\d+) s$/)[1]);
  F.frames.slice(0, 3).forEach((f, i) => {
    assert.equal(sec(t(f).dns), base[i]);
    assert.equal(sec(t(f).vip), base[i]);
  });
  assert.equal(sec(t(F.frames[0]).time), 6);
  assert.equal(sec(t(F.frames[1]).time), FM.decideS);
  assert.equal(sec(t(F.frames[2]).time), FM.promoteS);
  const dns = base[2] + FM.dnsS;
  const vip = base[2] + FM.vipS;
  assert.equal([dns, vip].join(), "43,16");
  assert.equal(t(F.frames[3]).dns, `${dns} s`);
  assert.equal(t(F.frames[3]).vip, `${vip} s`);
  assert.ok(dns <= FM.targets[0] && vip <= FM.targets[0]);
  assert.ok(dns > FM.targets[1] && vip <= FM.targets[1]);
  assert.match(t(F.frames[3]).verdict, /60 s: both/);
  assert.match(t(F.frames[3]).verdict, /20 s: only VIP/);
});

ok("preserved ORDERS_MODEL & ORDERS_SIM: lost = rate x lag, semi-sync 0 and +ms, fallback reopens the window", () => {
  const lost = (OM.rate * OM.lagMs) / 1000;
  assert.equal(lost, 8);
  assert.equal(O.frames.length, 5);
  assert.equal(t(O.frames[0]).lag, `${OM.lagMs} ms`);
  assert.equal(t(O.frames[1]).lost, `${lost} orders`);
  assert.equal(t(O.frames[2]).commit, `+${OM.semiMs} ms`);
  assert.equal(t(O.frames[3]).lost, "0 orders");
  assert.equal(t(O.frames[3]).commit, `+${OM.semiMs} ms`);
  assert.match(O.frames[4].note, /fall back to async/);
  assert.match(O.frames[4].note, /MySQL/);
  assert.match(O.frames[4].note, /Alert/i);
  assert.match(t(O.frames[4]).lost, new RegExp(String(lost)));
});

const pathsOf = (sw) => {
  const w = Object.fromEntries(C.paths.map((p) => [p.id, p.weight]));
  return { ...w, ...(sw?.weights ?? {}) };
};
ok("preserved CAPACITY_MODEL & CAPACITY_SIM: every switch matches peak and capacity, busy % and totals", () => {
  const [two, three] = CM.layouts;
  const sw = Object.fromEntries(C.switches.map((s) => [s.id, s]));
  const load = (id) => Object.values(pathsOf(sw[id])).reduce((a, b) => a + b, 0);
  for (const id of Object.keys(sw)) assert.equal(load(id), CM.peak, id);
  const busy = (id, cap) => Math.max(...Object.values(pathsOf(sw[id]))) / cap;
  assert.equal(busy("two-up", two.cap), 0.5);
  assert.equal(busy("two-off", two.cap), 1);
  assert.equal(Math.round(busy("three-up", three.cap) * 100), 67);
  assert.equal(busy("three-off", three.cap), 1);
  assert.deepEqual(pathsOf(sw["two-up"]), { toA: 600, toB: 600, toC: 0 });
  assert.deepEqual(pathsOf(sw["three-up"]), { toA: 400, toB: 400, toC: 400 });
  for (const l of CM.layouts) assert.equal(l.cap, CM.peak / (l.zones - 1));
  assert.equal(two.zones * two.cap, 2400);
  assert.equal(three.zones * three.cap, 1800);
  assert.deepEqual(sw["two-off"].down, ["zoneA"]);
  assert.deepEqual(sw["three-off"].down, ["zoneA"]);
});

ok("all 3 preserved sim specs pass validateSim", () => {
  for (const s of [F, O, C]) assert.deepEqual(validateSim(s), []);
});

console.log(`${n} checks passed`);
