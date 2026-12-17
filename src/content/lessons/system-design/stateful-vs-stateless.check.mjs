// Checks for the Stateful vs Stateless lesson: engines per step, shown nodes, label limits, sim specs and the
// expected direction of every PrepSim counter (computed from the weights, not simulated).
import assert from "node:assert/strict";
import { statefulStatelessLesson as L, SESSION_SIM, DRAIN_SIM } from "./stateful-vs-stateless.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : "diagram");
const text = (s) => [s.title, ...s.text, s.note?.text ?? ""].join(" ").toLowerCase();

ok("9 steps with the planned engines", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "diagram",
    "board:sort",
    "diagram",
    "board:columns",
    "prepsim:live",
    "diagram",
    "prepsim:trace",
    "board:flip",
  ]);
});
ok("every shown node, flow end, badge, caption and link end exists and is shown", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) {
      for (const f of v.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${s.short}: ${f.from}>${f.to}`);
      for (const id of [...Object.keys(v.badges ?? {}), ...Object.keys(v.state ?? {}), ...Object.keys(v.captions ?? {})])
        assert.ok(s.show.includes(id), `${s.short}: ${id}`);
    }
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("diagram steps: at most 5 nodes and at most 3 floating labels (flow labels + badges) per view", () => {
  for (const s of L.steps.filter((x) => engine(x) === "diagram")) {
    assert.ok(s.show.length <= 5, `${s.short}: nodes`);
    for (const v of [s, ...(s.focus ?? []).map((f) => f.view)]) {
      const labels = (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length;
      assert.ok(labels <= 3, `${s.short}: ${labels} labels`);
    }
  }
});
ok("step base view equals its first focus view; tiles show — for concepts not yet taught", () => {
  for (const s of L.steps.filter((x) => x.focus)) {
    const f = s.focus[0].view;
    assert.deepEqual(s.flows, f.flows, s.short);
    assert.deepEqual(s.badges, f.badges, s.short);
    assert.deepEqual(s.captions, f.captions, s.short);
    assert.deepEqual(s.metrics, f.metrics, s.short);
  }
  assert.deepEqual(L.steps[1].metrics.crash, ["—"]);
  assert.deepEqual(L.steps[3].focus[0].view.metrics.scale, ["—"]);
  assert.deepEqual(L.steps[3].focus[2].view.metrics.scale, ["Yes", "good"]);
});
ok(
  "O1: step 1 shows login on App 1, next request on App 2 with no session, and defines state; sort has 6 cards with reasons",
  () => {
    const s = L.steps[1];
    assert.deepEqual(s.show.sort(), ["app1", "app2", "lb", "users"]);
    assert.equal(s.focus.length, 3);
    assert.ok(s.focus[1].view.badges.app2.text === "no session");
    assert.match(text(s), /anything the next request needs that the server remembers/);
    const b = L.steps[2].board;
    assert.equal(b.cards.length, 6);
    for (const c of b.cards) assert.ok(c.why && b.columns.some((x) => x.id === c.col), c.id);
    const col = (id) =>
      b.cards
        .filter((c) => c.col === id)
        .map((c) => c.id)
        .sort();
    assert.deepEqual(col("plan"), ["cache", "session", "socket", "upload"]);
    assert.deepEqual(col("local"), ["body", "config"]);
  },
);
ok("O2/O3: step 3 has 5 blocks, crash and add moments with written server counts, and three wins in the text", () => {
  const s = L.steps[3];
  assert.equal(s.show.length, 5);
  assert.equal(s.focus[0].view.captions.app, "3 identical servers");
  assert.equal(s.focus[1].view.captions.app, "2 of 3 running");
  assert.equal(s.focus[2].view.captions.app, "4 servers");
  assert.equal(s.focus[1].view.badges.store.text, "keep it available");
  const t = s.text.join(" ").toLowerCase();
  assert.match(t, /add or remove servers freely/);
  assert.match(t, /a crash loses nothing/);
  assert.match(t, /auto-scaling are routine/);
});
ok("O3: session comparison has 5 rows, 3 columns of 5 cards, and 5 notes", () => {
  const b = L.steps[4].board;
  assert.equal(b.compare.rows.length, 5);
  assert.equal(b.compare.notes.length, 5);
  assert.equal(b.columns.length, 3);
  for (const c of b.columns) {
    const cards = b.cards.filter((x) => x.col === c.id);
    assert.equal(cards.length, 5, c.id);
    for (const x of cards) assert.ok(x.text.split(/\s+/).length <= 8, x.text);
  }
});
ok("sim specs are valid", () => {
  assert.deepEqual(validateSim(SESSION_SIM), []);
  assert.deepEqual(validateSim(DRAIN_SIM), []);
});

// expected value of each counter for the default weights and for each switch (weights replace the defaults)
const sim = SESSION_SIM;
const stats = (sw) => {
  const w = sim.paths.map((p) => ({ ...p, weight: sw?.weights?.[p.id] ?? p.weight, ms: sw?.ms?.[p.id] ?? p.ms }));
  const sum = w.reduce((a, p) => a + p.weight, 0);
  const pct = (ids) => (w.filter((p) => ids.includes(p.id)).reduce((a, p) => a + p.weight, 0) / sum) * 100;
  return {
    relogin: pct(["rl1", "rl2", "rl3"]),
    busiest: Math.max(pct(["ok1", "rl1", "st1"]), pct(["ok2", "rl2", "st2"]), pct(["ok3", "rl3", "st3"])),
    app3: pct(["ok3", "rl3", "st3"]),
    avg: w.reduce((a, p) => a + p.weight * p.ms, 0) / sum,
  };
};
const sw = Object.fromEntries(sim.switches.map((s) => [s.id, s]));
ok("O4 baseline: round robin with memory sessions forces about 2 of 3 re-logins and an even split", () => {
  const s = stats(null);
  assert.equal(Math.round(s.relogin), 67);
  assert.equal(Math.round(s.busiest), 33);
  assert.equal(Math.round(s.avg), 100);
  assert.match(sw.sticky.help, /2 in 3/);
});
ok("O4 sticky: re-logins about 0, busiest server 50% (above an even 33%), latency down", () => {
  const s = stats(sw.sticky);
  assert.equal(s.relogin, 0);
  assert.equal(s.busiest, 50);
  assert.ok(s.busiest > 100 / 3);
  assert.equal(s.avg, 40);
  assert.match(sw.sticky.note, /50%/);
  assert.match(sw.sticky.note, /33%/);
});
ok("O4 sticky + crash App 3: its 25% of users re-login, App 3 is down and takes no traffic", () => {
  const s = stats(sw.stickycrash);
  assert.equal(Math.round(s.relogin), 25);
  assert.equal(s.app3, 0);
  assert.deepEqual(sw.stickycrash.down, ["a3"]);
  assert.equal(Math.round(s.busiest), 63);
  assert.match(sw.stickycrash.note, /25%/);
  assert.match(sw.stickycrash.note, /63%/);
});
ok("O4 shared store: re-logins 0, even 33% split, +2 ms (42 vs 40)", () => {
  const s = stats(sw.store);
  assert.equal(s.relogin, 0);
  assert.equal(Math.round(s.busiest), 33);
  assert.equal(Math.round(s.avg), 42);
  assert.equal(sim.paths.find((p) => p.id === "ok1").ms + 2, sim.paths.find((p) => p.id === "st1").ms);
  for (const id of ["st1", "st2", "st3"]) assert.ok(sim.paths.find((p) => p.id === id).hops.includes("store"));
  assert.match(sw.store.note, /\+2 ms/);
});
ok("O4 store + crash: re-logins stay 0, survivors split 50/50, store named as the dependency", () => {
  const s = stats(sw.storecrash);
  assert.equal(s.relogin, 0);
  assert.equal(s.busiest, 50);
  assert.equal(s.app3, 0);
  assert.deepEqual(sw.storecrash.down, ["a3"]);
  assert.match(sw.storecrash.note, /dependency/);
});
ok("every path with weight in a crash switch avoids the crashed server", () => {
  for (const id of ["stickycrash", "storecrash"]) {
    for (const p of sim.paths) {
      const w = sw[id].weights[p.id] ?? p.weight;
      if (w > 0) assert.ok(!p.hops.includes("a3"), `${id}: ${p.id}`);
    }
  }
});
ok("O5: step 6 router sends room 7 to Node A with a replica on Node B and 3 owners; labelled partitioned by key", () => {
  const s = L.steps[6];
  assert.equal(s.show.length, 5);
  assert.equal(s.focus[0].view.flows[0].label, "room 7");
  assert.equal(s.focus[0].view.captions.router, "room 7 → Node A");
  assert.equal(s.focus[1].view.badges.ownB.text, "replica");
  assert.equal(s.focus[2].view.captions.router, "partitioned by key");
  // room number mod 3: A = 1, B = 2, C = 0; rooms 1..9
  const rooms = (k) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((r) => r % 3 === k).join(", ");
  assert.equal(s.focus[2].view.captions.ownA, `rooms ${rooms(1)}`);
  assert.equal(s.focus[2].view.captions.ownB, `rooms ${rooms(2)}`);
  assert.equal(s.focus[2].view.captions.ownC, `rooms ${rooms(0)}`);
  assert.match(s.focus[2].text, /consistent hashing/);
});
ok("refinement 1: replica badge kept in stage 3, sticky notes explain skew and scale-in, say-it paragraph present", () => {
  assert.equal(L.steps[6].focus[2].view.badges.ownB.text, "replica");
  assert.match(sw.sticky.note, /far heavier/);
  assert.match(sw.sticky.note, /scale-in/);
  assert.match(sw.sticky.help, /press play/i);
  assert.match(L.steps[8].text.join(" "), /Say it:/);
  assert.match(L.steps[7].text.join(" "), /7 frames/);
});
ok("O5: drain trace keeps 2,000 connections, never stops A with open connections, and ends with A at 0 before stopped", () => {
  const num = (x) => Number(x.replace(/,/g, ""));
  let stopped = -1;
  DRAIN_SIM.frames.forEach((f, i) => {
    assert.equal(num(f.vars.a) + num(f.vars.b), 2000, `frame ${i + 1}`);
    if (f.vars.state === "stopped") {
      assert.equal(num(f.vars.a), 0, `frame ${i + 1}: stopped with connections`);
      if (stopped < 0) stopped = i;
    }
  });
  assert.ok(stopped > 0);
  const states = DRAIN_SIM.frames.map((f) => f.vars.state);
  assert.ok(states.indexOf("accepting") < states.indexOf("draining") && states.indexOf("draining") < states.indexOf("stopped"));
  // A never goes up while draining
  let prev = Infinity;
  for (const f of DRAIN_SIM.frames.filter((x) => x.vars.state === "draining")) {
    assert.ok(num(f.vars.a) <= prev);
    prev = num(f.vars.a);
  }
  assert.equal(prev, 0);
});
ok("O6: flip step has 4 'say it' cards and 3 next-topic cards; the 4 together name kinds, homes, trade-off and stateful", () => {
  const cards = L.steps[8].board.cards;
  assert.equal(cards.filter((c) => /^a\d$/.test(c.id)).length, 4);
  assert.equal(cards.filter((c) => /^n\d$/.test(c.id)).length, 3);
  const all = cards
    .filter((c) => /^a\d$/.test(c.id))
    .map((c) => c.back)
    .join(" ")
    .toLowerCase();
  for (const w of ["sessions", "object storage", "shared store", "signed token", "sticky", "partition", "drain"])
    assert.ok(all.includes(w), w);
});
ok("no AI topics; learned counters are monotonic and end at the last learn item", () => {
  let prev = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= prev && s.learned <= L.learn.length);
    prev = s.learned;
  }
  assert.equal(prev, L.learn.length);
  assert.doesNotMatch(JSON.stringify([L, SESSION_SIM, DRAIN_SIM]).toLowerCase(), /\b(llm|rag|gpt|embedding)\b/);
});
console.log(`${n} checks passed`);
