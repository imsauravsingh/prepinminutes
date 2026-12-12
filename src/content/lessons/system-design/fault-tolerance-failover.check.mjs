// Checks for the fault tolerance lesson: engines, RTO stage maths, RPO maths, capacity maths, quorum and fencing text, DR tiers.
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

ok("8 steps in the owner's engine pattern, RECAP last, no sceneTab", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "prepsim:trace",
    "chapters",
    "exchanges+explain",
    "exchanges+board:columns",
    "compare",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.level, "Intermediate");
  for (const s of L.steps) {
    assert.ok(!s.sceneTab);
    assert.ok(s.text.length >= 1 && s.text.length <= 4);
    assert.ok(plain(s.text.join(" ")).length <= 1100, `${s.title} ${plain(s.text.join(" ")).length}`);
  }
  assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(L)));
});
const t = (x) => x.vars;
ok("failover trace: 4 frames, stage times from the model, running totals for DNS and VIP, verdicts", () => {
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
  // 60 s: both pass; 20 s: only the VIP
  assert.ok(dns <= FM.targets[0] && vip <= FM.targets[0]);
  assert.ok(dns > FM.targets[1] && vip <= FM.targets[1]);
  assert.match(t(F.frames[3]).verdict, /60 s: both/);
  assert.match(t(F.frames[3]).verdict, /20 s: only VIP/);
  const txt = F.frames.map((f) => f.note).join(" ");
  for (const k of ["6 s", "8 s", "13 s", "43 s", "16 s", "30 s TTL", "illustrative"]) assert.ok(txt.includes(k), k);
  const step = plain(L.steps[2].text.join(" "));
  assert.ok(/4 frames/.test(step) && /press the arrow/i.test(step) && /RTO/.test(step));
});
ok("orders trace: lost = rate x lag, semi-sync 0 and +ms, fallback reopens the window", () => {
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
  assert.match(O.frames[1].note, /40 orders\/s x 0\.2 s = <b>8 orders/);
  assert.match(O.frames[1].note, /RPO of 200 ms/);
  const ch = L.steps[3].simChapters;
  assert.ok(/5 frames/.test(ch[0].instruction) && /press the arrow/i.test(ch[0].instruction));
});
const pathsOf = (sw) => {
  const w = Object.fromEntries(C.paths.map((p) => [p.id, p.weight]));
  return { ...w, ...(sw?.weights ?? {}) };
};
ok("capacity sim: every switch matches peak and capacity, busy % and totals", () => {
  const [two, three] = CM.layouts;
  const sw = Object.fromEntries(C.switches.map((s) => [s.id, s]));
  const load = (id) => Object.values(pathsOf(sw[id])).reduce((a, b) => a + b, 0);
  for (const id of Object.keys(sw)) assert.equal(load(id), CM.peak, id);
  assert.equal(load("two-up"), CM.peak);
  // per-zone busy
  const busy = (id, cap) => Math.max(...Object.values(pathsOf(sw[id]))) / cap;
  assert.equal(busy("two-up", two.cap), 0.5);
  assert.equal(busy("two-off", two.cap), 1);
  assert.equal(Math.round(busy("three-up", three.cap) * 100), 67);
  assert.equal(busy("three-off", three.cap), 1);
  assert.deepEqual(pathsOf(sw["two-up"]), { toA: 600, toB: 600, toC: 0 });
  assert.deepEqual(pathsOf(sw["three-up"]), { toA: 400, toB: 400, toC: 400 });
  // (N-1)/N ceiling and the sizing rule cap = peak / (N-1)
  for (const l of CM.layouts) assert.equal(l.cap, CM.peak / (l.zones - 1));
  assert.equal(two.zones * two.cap, 2400);
  assert.equal(three.zones * three.cap, 1800);
  assert.ok(three.zones * three.cap < two.zones * two.cap);
  assert.deepEqual(sw["two-off"].down, ["zoneA"]);
  assert.deepEqual(sw["three-off"].down, ["zoneA"]);
  // notes and text carry the numbers
  assert.ok(sw["two-up"].note.includes("50%") && sw["two-up"].note.includes("2,400"));
  assert.ok(sw["two-off"].note.includes("1,200") && sw["two-off"].note.includes("100%"));
  assert.ok(sw["three-up"].note.includes("67%") && sw["three-up"].note.includes("1,800"));
  assert.ok(sw["three-off"].note.includes("600") && sw["three-off"].note.includes("100%"));
  const txt = plain(L.steps[3].text.join(" "));
  for (const k of ["(N-1)/N", "50%", "67%", "1,800", "2,400", "ceiling, not a target", "fall back to async", "alert"])
    assert.ok(txt.includes(k), k);
  const ins = L.steps[3].simChapters[1].instruction;
  for (const s of C.switches) assert.ok(ins.includes(s.label), s.label);
  for (const c of C.counters) assert.ok(c.label.includes("Zone"), c.label);
  assert.ok(/illustrative/i.test(C.title));
});
ok("sim specs pass validateSim", () => {
  for (const s of [F, O, C]) assert.deepEqual(validateSim(s), []);
});
ok("HA vs FT columns: 6 rows x 4 columns, short cells, hot is not fault tolerant, shop uses named", () => {
  const b = L.steps[1].board;
  assert.deepEqual(
    b.columns.map((c) => c.label),
    ["Outage", "Cost", "Spare state", "Shop use"],
  );
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 6);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.equal(b.compare.rows.length, 6);
  assert.ok(b.compare.reveal);
  const all = JSON.stringify(L.steps[1]);
  for (const k of ["Orders", "checkout", "not fault tolerant", "high availability"])
    assert.ok(all.toLowerCase().includes(k.toLowerCase()), k);
  assert.equal(L.steps[1].exchanges.length, 2);
});
ok("split brain cards: quorum 2 of 3, fencing 41 vs 42, STONITH, VIP/DNS TTL/proxy, failback planned", () => {
  const e = L.steps[4].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Partition", "Stale primary", "Redirect", "Failback"],
  );
  assert.match(e[0].reasoning, /2 of 3/);
  assert.match(e[0].reasoning, /step down/);
  assert.match(e[1].example, /41/);
  assert.match(e[1].example, /42/);
  assert.match(e[1].reasoning, /STONITH/);
  for (const k of ["virtual IP", "DNS", "TTL", "proxy"]) assert.ok(e[2].reasoning.includes(k), k);
  assert.match(e[3].reasoning, /planned/);
  assert.match(e[3].reasoning, /off-peak/);
  assert.match(JSON.stringify(L.steps[4].exchanges), /token 41/);
  assert.match(JSON.stringify(L.steps[4].exchanges), /current token is 42/);
  const txt = plain(L.steps[4].text.join(" "));
  assert.ok(txt.includes("Message diagram") && txt.includes("Worked example"));
});
ok("DR tiers: 4 rows x 3 columns, game day and zone vs region in step 6", () => {
  const b = L.steps[5].board;
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.deepEqual(b.compare.rows, ["Backup and restore", "Pilot light", "Warm standby", "Active-active"]);
  const all = JSON.stringify(L.steps[5]);
  for (const k of ["game day", "zone", "region", "Replication is not backup", "measured RTO"]) assert.ok(all.includes(k), k);
});
ok("choose: 4 shop scenarios, reporting DB not active-active, no empty fields", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  assert.equal(new Set(c.map((x) => x.title)).size, 4);
  for (const x of c) assert.ok(x.signal && x.bestFit && x.situation && x.rationale && x.reconsider && !x.exchange);
  const rep = c.find((x) => /Reporting/.test(x.title));
  assert.ok(/Backup-restore|pilot light/.test(rep.bestFit) && !/Active-active/.test(rep.bestFit));
  assert.deepEqual(
    c.map((x) => x.title),
    ["Checkout web tier", "Orders database", "Product image store", "Reporting database"],
  );
});
ok("overview: 4 options, 4 stages, one comparison with an exercise", () => {
  const o = L.steps[0].overview;
  assert.equal(o.options.length, 4);
  assert.deepEqual(
    o.stages.map((s) => s.label),
    ["Detect", "Decide", "Promote", "Redirect"],
  );
  assert.equal(o.comparisons.length, 1);
  assert.equal(o.comparisons[0].cases.length, 2);
  assert.ok(o.comparisons[0].exercise.choices.length >= 2);
  for (const op of o.options) for (const k of Object.keys(op)) assert.ok(op[k], k);
});
ok("pictures: boxes inside canvas and 4 recap cards, interview answer and pointers", () => {
  const e = L.steps[7].explain;
  assert.deepEqual(
    e.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  const d = L.steps[7].exchanges;
  assert.equal(d.length, 3);
  assert.ok(d[0].wide && d[0].topology.width === 600);
  const all = (JSON.stringify(e) + L.steps[7].text.join(" ")).toLowerCase();
  for (const k of [
    "43 s",
    "16 s",
    "8 orders",
    "semi-sync",
    "game day",
    "(n-1)/n",
    "circuit breakers, retries, jitter & bulkheads",
    "leader election & consensus (raft / paxos)",
    "fencing",
  ])
    assert.ok(all.includes(k), k);
  assert.ok(!/fault-tolerance-failover/.test(all));
  assert.match(d[1].takeaway, /6 \+ 2 \+ 5 \+ 3 = 16 s/);
});
console.log(`${n} checks passed`);
