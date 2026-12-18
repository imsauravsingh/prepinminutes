// Checks for the ACID lesson: engines, nodes, label limits, traces, live-sim direction (illustrative numbers), boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/acid-transactions-consistency.check.mjs
import assert from "node:assert/strict";
import {
  acidLesson as L,
  READ_ANOMALY_DB as RA,
  WRITE_ANOMALY_DB as WA,
  RACE_SIM as R,
} from "./acid-transactions-consistency.ts";
import { validateSim } from "../../../components/sim/validate.ts";

const ok = (name, fn) => {
  fn();
  console.log("ok -", name);
};
const nodes = new Set(L.nodes.map((x) => x.id));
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
const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;
const plain = (t) => t.replace(/<[^>]+>/g, "");
const words = (t) => t.trim().split(/\s+/).length;

ok("8 steps in the owner's engine pattern, MVCC diagram kept, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+board:columns",
    "chapters",
    "diagram",
    "exchanges+board:columns",
    "prepsim:live",
    "compare",
    "exchanges+explain",
  ]);
  assert.deepEqual(
    L.steps[2].simChapters.map((c) => c.sim),
    [RA, WA],
  );
  assert.equal(L.steps.at(-1).tag, "RECAP");
});
ok("text length and no AI content", () => {
  for (const s of L.steps) {
    assert.ok(s.text.join("").length <= 900, s.short);
    assert.ok(!/\b(AI|LLM)\b/.test(JSON.stringify(s)));
  }
});
ok("diagram: <=5 nodes, nodes exist, <=3 labels per view, 4 stages", () => {
  const s = L.steps[3];
  assert.ok(s.show.length <= 5 && s.show.every((n) => nodes.has(n)));
  assert.equal(s.focus.length, 4);
  for (const f of s.focus) {
    assert.ok(labels(f.view) <= 3, f.id);
    for (const k of Object.keys({ ...f.view.badges, ...f.view.state })) assert.ok(nodes.has(k), k);
  }
  assert.ok(/v1/.test(s.focus[2].view.flows[0].label) && /cleaned later/.test(JSON.stringify(s.focus[3].view)));
  assert.ok(/Postgres and InnoDB/.test(s.text.join("")));
});
ok("sim specs pass validateSim", () => {
  assert.deepEqual(validateSim(R), []);
});
const cell = (frame, table, row, col = 1) =>
  frame.tables.find((t) => t.name === table).rows.find((r) => r.id === row)?.cells[col];
ok("every flight starts and lands on a row that exists", () => {
  for (const { frames } of [...RA.scenarios, ...WA.scenarios])
    frames.forEach((f, i) => {
      for (const { from, to } of f.flights ?? []) {
        const has = (frame, key) => cell(frame, ...key.split("/"), 0) !== undefined;
        assert.ok(has(f, to), to);
        assert.ok(has(f, from) || has(frames[i - 1], from), from);
      }
    });
});
ok("read bugs: 3 scenarios of 3 steps, each ends with a wrong value in red", () => {
  assert.deepEqual(
    RA.scenarios.map((s) => [s.title, s.frames.length]),
    [
      ["Dirty read", 3],
      ["Non-repeatable read", 3],
      ["Phantom", 3],
    ],
  );
  for (const s of RA.scenarios)
    assert.ok(
      s.frames.at(-1).tables.some((t) => t.wrong?.length),
      s.title,
    );
  const [dirty, repeat, phantom] = RA.scenarios.map((s) => s.frames);
  assert.ok(dirty.every((f) => cell(f, "accounts", "a") === 100) && cell(dirty[1], "T2", "r") === 50);
  assert.deepEqual([cell(repeat[2], "T1", "r1"), cell(repeat[2], "T1", "r2")], [10, 20]);
  for (const [f, id] of [
    [phantom[0], "c1"],
    [phantom[2], "c2"],
  ])
    assert.equal(cell(f, "T1", id), f.tables[1].rows.length, "the count matches the rows on screen");
});
ok("write bugs: lost update 100 + 10 + 20 -> 120 not 130; write skew 2 -> 0", () => {
  const [lost, skew] = WA.scenarios.map((s) => s.frames);
  assert.deepEqual(
    lost.map((f) => cell(f, "accounts", "a")),
    [100, 100, 100, 110, 120, 120],
  );
  assert.match(lost[5].callouts[0].text, /130/);
  const onCall = (f) => f.tables[1].rows.filter((r) => r.cells[1] === "yes").length;
  assert.deepEqual(skew.map(onCall), [2, 2, 2, 1, 0, 0]);
  assert.equal(cell(skew[1], "T1", "c"), onCall(skew[1]));
});
const stats = (sw) => {
  const w = { ...Object.fromEntries(R.paths.map((p) => [p.id, p.weight])), ...(sw.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const avg = R.paths.reduce((a, p) => a + w[p.id] * p.ms, 0) / tot;
  return { tot, anom: w.anom, retry: w.retry, wait: w.wait, avg };
};
const S = Object.fromEntries(R.switches.map((s) => [s.id, stats(s)]));
ok("race sim: weights sum to 100, direction as taught", () => {
  for (const s of Object.values(S)) assert.equal(s.tot, 100);
  assert.ok(S.rcNoneHigh.anom > 0 && S.rcLockHigh.anom === 0 && S.rcVersionHigh.anom === 0 && S.serHigh.anom === 0);
  assert.ok(S.rcLockHigh.wait > S.rcLockLow.wait && S.rcVersionHigh.retry > S.rcVersionLow.retry);
  assert.ok(S.serHigh.retry > S.rcVersionHigh.retry && S.serHigh.retry > S.rrNoneHigh.retry);
  assert.ok(S.rrNoneHigh.anom > 0, "RR keeps write skew");
  assert.ok(S.rcNoneHigh.avg < S.rcLockHigh.avg && S.rcNoneHigh.avg < S.serHigh.avg);
});
ok("race sim: notes carry the numbers; text names switches and counters", () => {
  const note = (id) => plain(R.switches.find((s) => s.id === id).note);
  assert.ok(note("rcNoneHigh").includes("55%") && note("rcNoneHigh").includes("10 ms"));
  assert.ok(note("rcLockHigh").includes("50%") && note("rcLockHigh").includes(`${S.rcLockHigh.avg} ms`));
  assert.ok(note("rcVersionHigh").includes("60%") && note("rcVersionHigh").includes(`${S.rcVersionHigh.avg} ms`));
  assert.ok(note("rrNoneHigh").includes("45%") && note("rrNoneHigh").includes("15%") && note("rrNoneHigh").includes("24 ms"));
  assert.ok(note("serHigh").includes("70%") && note("serHigh").includes(`${S.serHigh.avg} ms`));
  assert.ok(note("rcLockLow").includes("8%") && note("rcLockLow").includes("14 ms"));
  assert.ok(note("rcVersionLow").includes("7%") && note("rcVersionLow").includes("12 ms"));
  assert.ok(note("serLow").includes("10%") && note("serLow").includes("13 ms"));
  const t = plain(L.steps[5].text.join(" "));
  for (const w of R.switches) assert.ok(t.includes(w.label), w.label);
  for (const c of R.counters) assert.ok(t.includes(c.label.split(" (")[0]), c.label);
  assert.ok(/illustrative/.test(t));
});
ok("ACID board: 4 columns x 4 rows, pointer present, C is not CAP C", () => {
  const b = L.steps[1].board;
  assert.equal(b.columns.length, 4);
  assert.equal(b.compare.rows.length, 4);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 4);
  assert.ok(L.steps[1].text.join("").includes("sql-vs-nosql-modeling"));
  assert.ok(/CAP/.test(JSON.stringify(b)));
});
ok("levels board: 3 columns x 8 rows, cells <= 8 words, defaults marked, facts", () => {
  const b = L.steps[4].board;
  assert.equal(b.columns.length, 3);
  assert.equal(b.compare.rows.length, 8);
  for (const c of b.columns) assert.equal(b.cards.filter((x) => x.col === c.id).length, 8);
  for (const c of b.cards) assert.ok(words(c.text) <= 8, c.text);
  assert.ok(b.columns[0].label.includes("PG default") && b.columns[1].label.includes("MySQL default"));
  const col = (id) => b.cards.filter((x) => x.col === id).map((x) => x.text);
  assert.ok(col("rc")[4].includes("allowed") && col("rr")[4].includes("still allowed") && col("se")[4].includes("blocked"));
  assert.ok(col("rc")[5].includes("Read Uncommitted") && col("se")[5].includes("40001"));
  assert.ok(!/MySQL[^"]*lost update/i.test(JSON.stringify(b)));
  assert.ok(/SQL standard/.test(L.steps[4].text.join("")));
});
ok("choose: atomic update, snapshot, serializable, saga; cross-service names saga and two-phase commit", () => {
  const c = L.steps[6].compare.cases;
  assert.equal(c.length, 4);
  for (const x of c) assert.ok(x.rationale && x.reconsider);
  assert.ok(/Saga/.test(c[3].bestFit) && /two-phase/.test(c[3].bestFit));
});
ok("recap: evidence, decision, change, interview answer; 30-second answer text", () => {
  assert.deepEqual(
    L.steps[7].explain.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.match(JSON.stringify(L.steps[7].explain), /40001/);
});
console.log("all checks passed");
