// Checks for the Relational vs NoSQL lesson: engines per step, shown nodes, label limits, sim specs, and every number the
// step text and switch notes state, recomputed from the specs.
import assert from "node:assert/strict";
import { sqlNosqlLesson as L, TRANSFER_SIM, PARTITION_SIM } from "./sql-vs-nosql-modeling.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : "diagram");
const views = (s) => [s, ...(s.focus ?? []).map((f) => f.view)];

ok("8 steps with the planned engines", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "prepsim:trace",
    "board:columns",
    "diagram",
    "prepsim:live",
    "diagram",
    "board:pick",
    "board:flip",
  ]);
});
ok("every shown node, flow end, badge, caption, state and link end exists and is shown", () => {
  for (const s of L.steps) {
    for (const id of s.show) assert.ok(nodes.has(id), id);
    for (const v of views(s)) {
      for (const f of v.flows ?? []) assert.ok(s.show.includes(f.from) && s.show.includes(f.to), `${s.short}: ${f.from}>${f.to}`);
      for (const id of [...Object.keys(v.badges ?? {}), ...Object.keys(v.state ?? {}), ...Object.keys(v.captions ?? {})])
        assert.ok(s.show.includes(id), `${s.short}: ${id}`);
    }
  }
  for (const l of L.links) assert.ok(nodes.has(l.a) && nodes.has(l.b));
});
ok("diagram steps: at most 5 nodes and at most 3 floating labels per view; no callouts", () => {
  for (const s of L.steps.filter((x) => engine(x) === "diagram")) {
    assert.ok(s.show.length <= 5, `${s.short}: nodes`);
    assert.equal(s.callout, undefined);
    for (const v of views(s)) {
      const labels = (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length;
      assert.ok(labels <= 3, `${s.short}: ${labels} labels`);
    }
  }
});
ok("step base view equals its first focus view; every focus view sets all three tiles", () => {
  for (const s of L.steps.filter((x) => x.focus)) {
    const f = s.focus[0].view;
    assert.deepEqual(s.flows, f.flows, s.short);
    assert.deepEqual(s.badges, f.badges, s.short);
    assert.deepEqual(s.captions, f.captions, s.short);
    assert.deepEqual(s.metrics, f.metrics, s.short);
    for (const x of s.focus) assert.deepEqual(Object.keys(x.view.metrics).sort(), ["copies", "newq", "together"].sort());
  }
});
ok("tiles show — for concepts not yet taught", () => {
  const m = (i, k) => L.steps[i].focus[k].view.metrics;
  assert.deepEqual(m(0, 0).newq, ["—"]);
  assert.deepEqual(m(0, 2).newq, ["Flexible", "good"]);
  assert.deepEqual(m(0, 0).together, ["—"]);
  assert.deepEqual(m(3, 0).newq, ["—"]);
  assert.deepEqual(m(3, 0).copies, ["1", "good"]);
  assert.deepEqual(m(3, 2).copies, ["2", "warn"]);
});
ok("O1 step 1: 4 blocks, 3 sample rows, foreign key labels, join flows, three stages", () => {
  const s = L.steps[0];
  assert.deepEqual([...s.show].sort(), ["app", "items", "orders", "users"]);
  assert.equal(s.focus.length, 3);
  assert.equal(Object.keys(s.captions).filter((k) => k !== "app").length, 3);
  assert.equal(s.captions.app, "illustrative shop data");
  assert.match(s.focus[1].view.badges.orders.text, /foreign key: user_id/);
  assert.match(s.focus[1].view.badges.items.text, /foreign key: order_id/);
  assert.ok(s.focus[2].view.flows.some((f) => f.label === "join"));
  const t = s.text.join(" ").toLowerCase();
  for (const w of ["one copy of each fact", "flexible queries", "transactions across several rows"]) assert.ok(t.includes(w), w);
});
ok("sim specs are valid", () => {
  assert.deepEqual(validateSim(TRANSFER_SIM), []);
  assert.deepEqual(validateSim(PARTITION_SIM), []);
});
ok("O1 transfer: A + B + in flight is 150 in every frame, never committed with money in flight, ends rolled back", () => {
  const num = (x) => Number(x);
  TRANSFER_SIM.frames.forEach((f, i) => assert.equal(num(f.vars.a) + num(f.vars.b) + num(f.vars.fly), 150, `frame ${i + 1}`));
  const F = TRANSFER_SIM.frames;
  assert.equal(F.length, 9);
  assert.match(L.steps[1].text.join(" "), /9 frames/);
  assert.match(L.steps[1].text.join(" "), /press the arrow/);
  assert.match(L.steps[1].text.join(" "), /150/);
  for (const f of F) if (f.vars.state === "committed" || f.vars.state === "rolled back") assert.equal(f.vars.fly, "0");
  assert.equal(F[0].vars.state, "not started");
  assert.equal(F[4].vars.state, "committed");
  assert.equal(F[8].vars.state, "rolled back");
  // failure frame: credit fails with money still in flight and B unchanged
  assert.equal(F[7].tone, "bad");
  assert.equal(F[7].vars.b, F[6].vars.b);
  assert.equal(F[7].vars.fly, "30");
  // rollback restores the pre-debit balances of run 2 (frame 6)
  assert.equal(F[8].vars.a, F[5].vars.a);
  assert.equal(F[8].vars.b, F[5].vars.b);
  // the debit is 30 in both runs
  assert.equal(Number(F[1].vars.a) - Number(F[2].vars.a), 30);
  assert.equal(Number(F[5].vars.a) - Number(F[6].vars.a), 30);
  assert.match(TRANSFER_SIM.title, /30/);
  assert.match(L.steps[1].note.text, /ACID/);
});
ok("O2 step 3: 4 families x 4 rows, cells under 8 words, products named, notes for every row", () => {
  const b = L.steps[2].board;
  assert.equal(b.columns.length, 4);
  assert.equal(b.compare.rows.length, 4);
  assert.equal(b.compare.notes.length, 4);
  for (const c of b.columns) {
    const cards = b.cards.filter((x) => x.col === c.id);
    assert.equal(cards.length, 4, c.id);
    for (const x of cards) assert.ok(x.text.split(/\s+/).length <= 8, x.text);
  }
  const ex = (id) => b.cards.find((c) => c.id === id).text;
  assert.equal(ex("kv2"), "Redis, DynamoDB");
  assert.equal(ex("d2"), "MongoDB");
  assert.equal(ex("w2"), "Cassandra");
  assert.equal(ex("g2"), "Neo4j");
  assert.match(b.compare.notes[2], /sessions by id/i);
  assert.match(b.compare.notes[2], /friends of friends/i);
});
ok("O3 step 4: 3 queries, key paths, a copy label, order of work and both costs in the text", () => {
  const s = L.steps[3];
  assert.equal(s.focus[0].view.flows.filter((f) => f.label).length, 3);
  assert.deepEqual(
    s.focus[0].view.flows.map((f) => f.label),
    ["order by id", "user's orders", "by status"],
  );
  assert.equal(s.focus[1].view.badges.byid.text, "key: order_id");
  assert.equal(s.focus[1].view.badges.byuser.text, "key: user_id + time");
  assert.match(s.focus[1].view.badges.bystatus.text, /scan/);
  assert.equal(s.focus[2].view.badges.byuser.text, "copy");
  const t = s.text.join(" ").toLowerCase();
  assert.ok(t.indexOf("queries") < t.indexOf("keys") && t.indexOf("keys") < t.indexOf("tables"));
  for (const w of ["scan", "denormalisation", "one read", "more writes", "in sync", "written 2 times"])
    assert.ok(t.includes(w), w);
  // the stated "2 times" is the number of write flows in stage 3
  assert.equal(s.focus[2].view.flows.filter((f) => /^write/.test(f.label)).length, 2);
  assert.equal(s.focus[2].view.metrics.copies[0], "2");
});

// expected counters for the baseline and each switch (weights replace the defaults)
const sim = PARTITION_SIM;
const stats = (sw) => {
  const w = sim.paths.map((p) => ({ ...p, weight: sw?.weights?.[p.id] ?? p.weight }));
  const sum = w.reduce((a, p) => a + p.weight, 0);
  const pct = (ids) => (w.filter((p) => ids.includes(p.id)).reduce((a, p) => a + p.weight, 0) / sum) * 100;
  return {
    sum,
    busiest: Math.max(pct(["ok1", "hot1"]), pct(["ok2"]), pct(["ok3"]), pct(["ok4"])),
    p1: pct(["ok1", "hot1"]),
    throttled: pct(["hot1"]),
    avg: w.reduce((a, p) => a + p.weight * p.ms, 0) / sum,
  };
};
const sw = Object.fromEntries(sim.switches.map((s) => [s.id, s]));
const LIMIT = 40;
ok(
  "O4 partition sim: counter tracks partition 1, which is the busiest in every case; throttling starts above the 40% limit",
  () => {
    for (const s of [null, ...sim.switches]) {
      const x = stats(s);
      assert.equal(x.sum, 100);
      assert.equal(x.busiest, x.p1);
      // served on partition 1 never exceeds the limit; the rest of its share is throttled
      assert.equal(x.throttled, Math.max(0, x.p1 - LIMIT));
    }
    assert.match(L.steps[4].text.join(" "), /40%/);
    assert.match(L.steps[4].text.join(" "), /25%/);
    assert.match(L.steps[4].text.join(" "), /illustrative/);
  },
);
ok("O4 order_id baseline: even 25%, throttled 0, 40 ms; help names the 25%", () => {
  const x = stats(null);
  assert.equal(x.busiest, 25);
  assert.equal(x.throttled, 0);
  assert.equal(x.avg, 40);
  assert.match(sw.country.help, /order_id/);
  assert.match(sw.country.help, /25%/);
});
ok("O4 country: busiest 60%, throttled 20%, avg 92 ms; note states all three and low cardinality", () => {
  const x = stats(sw.country);
  assert.equal(x.busiest, 60);
  assert.equal(x.throttled, 20);
  assert.equal(x.avg, 92);
  for (const w of ["60%", "20%", "92 ms", "low-cardinality", "not a bigger box"]) assert.ok(sw.country.note.includes(w), w);
});
ok("O4 product_id on a normal day: busiest 35% under the limit, nothing throttles", () => {
  const x = stats(sw.product);
  assert.equal(x.busiest, 35);
  assert.equal(x.throttled, 0);
  assert.equal(x.avg, 40);
  assert.ok(sw.product.note.includes("35%"));
});
ok("O4 flash sale + product_id: one partition takes 75%, throttled 35%, avg 131 ms; fix is the key, not a bigger box", () => {
  const x = stats(sw.flashproduct);
  assert.equal(x.busiest, 75);
  assert.equal(x.throttled, 35);
  assert.equal(x.avg, 131);
  for (const w of ["75%", "35%", "131 ms", "bigger box", "higher-cardinality key", "suffix"])
    assert.ok(sw.flashproduct.note.includes(w), w);
  assert.ok(x.busiest > stats(sw.country).busiest && x.avg > stats(sw.country).avg);
});
ok("O4 flash sale + order_id: stays even at 25%, nothing throttles", () => {
  const x = stats(sw.flashorder);
  assert.equal(x.busiest, 25);
  assert.equal(x.throttled, 0);
  assert.ok(sw.flashorder.note.includes("25%"));
});
ok("O5 step 6: 3 blocks, four stages; relational undoes both, denormalised shows 'stale copy', fixes named", () => {
  const s = L.steps[5];
  assert.equal(s.show.length, 3);
  assert.equal(s.focus.length, 4);
  assert.equal(s.focus[0].view.badges.wapp.text, "one transaction");
  assert.equal(s.focus[1].view.badges.wapp.text, "both undone");
  assert.equal(s.focus[1].view.flows.find((f) => f.kind === "fail").to, "wlist");
  assert.equal(s.focus[2].view.badges.wlist.text, "stale copy");
  assert.equal(s.focus[2].view.flows.find((f) => f.to === "word").label, "write 1 ok");
  assert.equal(s.focus[3].view.badges.wapp.text, "retry or queue");
  const t = s.text.join(" ").toLowerCase();
  for (const w of ["retry", "queue", "brief lag", "many stores limit transactions", "isolation levels", "replication lag", "cap"])
    assert.ok(t.includes(w), w);
  assert.doesNotMatch(
    JSON.stringify(L).toLowerCase(),
    /nosql (has|have) no transactions|sql does not scale|sql cannot scale"?[^']/,
  );
});
ok(
  "O6 step 7: pick board, start null, 4 cases each with a pick and at least 2 reasoned wrong choices, no verdict before choosing",
  () => {
    const b = L.steps[6].board;
    assert.equal(b.start, null);
    assert.equal(b.options.length, 4);
    for (const o of b.options) {
      assert.ok(o.verdict, o.id);
      assert.equal(new Set(o.rows.map((r) => r[0])).size, o.rows.length, `${o.id}: duplicate row labels`);
      assert.equal(o.rows.filter((r) => r[0] === "Pick" && r[2] === "good").length, 1, o.id);
      assert.ok(o.rows.filter((r) => /^Not /.test(r[0]) && r[1].length > 10).length >= 2, o.id);
    }
    assert.deepEqual(
      b.options.map((o) => o.rows.find((r) => r[0] === "Pick")[1]),
      ["Relational", "Key-value", "Wide-column", "Graph"],
    );
    assert.ok(b.options[0].rows.some((r) => r[0] === "Not NoSQL for scale"));
    assert.match(L.steps[6].text.join(" "), /illustrative/);
  },
);
ok("O6 step 8: 6 tree cards, 3 mistakes, a 4-sentence Say it in the text, and mention-next cards", () => {
  const cards = L.steps[7].board.cards;
  assert.equal(cards.filter((c) => /^t\d$/.test(c.id)).length, 6);
  assert.equal(cards.filter((c) => /^m\d$/.test(c.id)).length, 3);
  assert.equal(cards.filter((c) => /^n\d$/.test(c.id)).length, 3);
  const mist = cards.filter((c) => /^m\d$/.test(c.id)).map((c) => c.text.toLowerCase());
  assert.ok(
    mist[0].includes("nosql because scale") && mist[1].includes("sql cannot scale") && mist[2].includes("before listing queries"),
  );
  const say = L.steps[7].text[0].replace(/^Say it:\s*/, "");
  assert.equal(say.split(/(?<=\.)\s+/).length, 4);
  const card = cards.find((c) => c.id === "s1").back;
  assert.equal(card.split(/(?<=\.)\s+/).length, 4);
  const names = cards.map((c) => c.text.toLowerCase()).join(" ");
  assert.ok(names.includes("caching") && names.includes("replication") && names.includes("indexes"));
});
ok("no AI topics; products only as examples; learned counters are monotonic and end at the last learn item", () => {
  let prev = 0;
  for (const s of L.steps) {
    assert.ok(s.learned >= prev && s.learned <= L.learn.length);
    prev = s.learned;
  }
  assert.equal(prev, L.learn.length);
  assert.doesNotMatch(JSON.stringify([L, TRANSFER_SIM, PARTITION_SIM]).toLowerCase(), /\b(llm|rag|gpt|embedding|vector)\b/);
});
console.log(`${n} checks passed`);
