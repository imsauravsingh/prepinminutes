// Checks for the Relational vs NoSQL lesson: engines per step, shown nodes, label limits, sim specs, and every number the
// step text and switch notes state, recomputed from the specs.
import assert from "node:assert/strict";
import { sqlNosqlLesson as L, JOIN_DB, TRANSFER_DB, PARTITION_SIM } from "./sql-vs-nosql-modeling.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
const engine = (s) => (s.board ? `board:${s.board.mode}` : s.database ? "prepdb" : s.sim ? `prepsim:${s.sim.kind}` : "diagram");
const views = (s) => [s, ...(s.focus ?? []).map((f) => f.view)];

ok("9 steps with the planned engines", () => {
  assert.deepEqual(L.steps.map(engine), [
    "diagram",
    "prepdb",
    "prepdb",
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
  assert.deepEqual(L.steps[1].metrics.newq, ["Flexible", "good"]);
  assert.deepEqual(L.steps[1].metrics.together, ["—"]);
  assert.deepEqual(m(4, 0).newq, ["—"]);
  assert.deepEqual(m(4, 0).copies, ["1", "good"]);
  assert.deepEqual(m(4, 2).copies, ["2", "warn"]);
});
ok("O1 step 1: the answer on screen is the real join of the three tables, which never change", () => {
  const s = L.steps[1];
  const { frames } = JOIN_DB.scenarios[0];
  const [users, orders, items] = frames[0].tables.map((t) => t.rows.map((r) => r.cells));
  for (const f of frames)
    assert.deepEqual(
      f.tables.slice(0, 3).map((t) => t.rows.map((r) => r.cells)),
      [users, orders, items],
      f.label,
    );
  const join = users
    .filter(([, name]) => name === "Ana")
    .flatMap(([id, name]) =>
      orders
        .filter((o) => o[1] === id)
        .flatMap(([order]) => items.filter((i) => i[0] === order).map(([, item]) => [name, order, item])),
    );
  assert.deepEqual(
    frames.at(-1).tables[3].rows.map((r) => r.cells),
    join,
  );
  assert.deepEqual(
    frames[1].callouts.map((c) => c.text),
    ["foreign key: user_id", "foreign key: order_id"],
  );
  for (const f of frames)
    for (const { from, to } of f.flights ?? [])
      for (const key of [from, to]) {
        const [table, row] = key.split("/");
        assert.ok(
          f.tables.find((t) => t.name === table).rows.some((r) => r.id === row),
          key,
        );
      }
  const t = s.text.join(" ").toLowerCase();
  for (const w of ["one copy of each fact", "flexible queries", "transactions across several rows"]) assert.ok(t.includes(w), w);
});
ok("sim specs are valid", () => {
  assert.deepEqual(validateSim(PARTITION_SIM), []);
});
ok("O1 transfer: the stored table totals 150 at every step; commit applies both changes, rollback applies none", () => {
  const value = (f, t, id) => f.tables[t].rows.find((r) => r.id === id)?.cells[1];
  const [good, bad] = TRANSFER_DB.scenarios.map((s) => s.frames);
  for (const f of [...good, ...bad]) assert.equal(value(f, 1, "a") + value(f, 1, "b"), 150, f.label);
  assert.equal(value(good[0], 1, "a") - value(good[2], 0, "a"), 30);
  assert.equal(value(good[3], 0, "a") + value(good[3], 0, "b"), 150);
  assert.deepEqual([value(good[4], 1, "a"), value(good[4], 1, "b")], [70, 80]);
  assert.equal(good[4].flights.length, 2);
  assert.ok(bad[2].tables[0].wrong.includes("a") && value(bad[2], 0, "b") === undefined);
  assert.deepEqual(bad.at(-1).tables[1].rows, bad[0].tables[1].rows);
  assert.match(L.steps[2].text.join(" "), /150/);
  assert.match(L.steps[2].note.text, /ACID/);
});
ok("O2 step 3: 4 families x 4 rows, cells under 8 words, products named, notes for every row", () => {
  const b = L.steps[3].board;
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
  const s = L.steps[4];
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
    assert.match(L.steps[5].text.join(" "), /40%/);
    assert.match(L.steps[5].text.join(" "), /25%/);
    assert.match(L.steps[5].text.join(" "), /illustrative/);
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
  const s = L.steps[6];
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
    const b = L.steps[7].board;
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
    assert.match(L.steps[7].text.join(" "), /illustrative/);
  },
);
ok("O6 step 8: 6 tree cards, 3 mistakes, a 4-sentence Say it in the text, and mention-next cards", () => {
  const cards = L.steps[8].board.cards;
  assert.equal(cards.filter((c) => /^t\d$/.test(c.id)).length, 6);
  assert.equal(cards.filter((c) => /^m\d$/.test(c.id)).length, 3);
  assert.equal(cards.filter((c) => /^n\d$/.test(c.id)).length, 3);
  const mist = cards.filter((c) => /^m\d$/.test(c.id)).map((c) => c.text.toLowerCase());
  assert.ok(
    mist[0].includes("nosql because scale") && mist[1].includes("sql cannot scale") && mist[2].includes("before listing queries"),
  );
  const say = L.steps[8].text[0].replace(/^Say it:\s*/, "");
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
  assert.doesNotMatch(
    JSON.stringify([L, JOIN_DB, TRANSFER_DB, PARTITION_SIM]).toLowerCase(),
    /\b(llm|rag|gpt|embedding|vector)\b/,
  );
});
console.log(`${n} checks passed`);
