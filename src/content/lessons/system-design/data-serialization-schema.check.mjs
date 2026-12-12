// Checks for the Data Serialization lesson: engine pattern, text sizes, the byte counts of the one record,
// the compatibility verdicts, the direction of the fleet counters (illustrative numbers, direction only) and the boards.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/data-serialization-schema.check.mjs
import assert from "node:assert/strict";
import {
  dataSerializationLesson as L,
  BYTES_SIM as B,
  EVOLVE_SIM as E,
  FLEET_SIM as F,
  RECORD,
  JSON_PARTS,
  PROTO_PARTS,
} from "./data-serialization-schema.ts";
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
    .join("+");

ok("8 steps in the owner's engine pattern, RECAP last", () => {
  assert.deepEqual(L.steps.map(engine), [
    "overview",
    "exchanges+explain",
    "prepsim:trace",
    "exchanges+board:columns",
    "chapters",
    "compare",
    "board:pick",
    "exchanges+explain",
  ]);
  assert.equal(L.steps.at(-1).tag, "RECAP");
  assert.equal(L.nodes.length, 0);
});
ok("text sizes and learned indices", () => {
  for (const s of L.steps) {
    assert.ok(s.text.length >= 2 && s.text.length <= 4, s.short);
    assert.ok(s.text.join("").length <= 900, `${s.short}: ${s.text.join("").length}`);
    assert.ok(s.learned >= 0 && s.learned <= L.learn.length);
  }
});
ok("overview: 4 format options with every field, a scenario pair with an exercise", () => {
  const o = L.steps[0].overview;
  assert.deepEqual(
    o.options.map((x) => x.name),
    ["JSON", "Protobuf", "Avro", "MessagePack"],
  );
  for (const x of o.options)
    for (const k of ["interaction", "useWhen", "poorFit", "example", "benefit", "cost", "limitation"]) assert.ok(x[k], k);
  assert.equal(o.comparisons[0].cases.length, 2);
  assert.ok(o.comparisons[0].exercise.choices.length >= 2);
});
ok("chapters reuse the evolution trace and the rollout sim; compare covers 4 readers", () => {
  assert.deepEqual(
    L.steps[4].simChapters.map((c) => c.sim),
    [E, F],
  );
  assert.deepEqual(
    L.steps[5].compare.cases.map((c) => c.bestFit),
    ["JSON", "Protobuf", "Avro + registry", "Parquet"],
  );
  for (const c of L.steps[5].compare.cases) assert.ok(c.reconsider && c.rationale && c.signal);
});
ok("sim specs are valid", () => {
  for (const s of [B, E, F]) assert.deepEqual(validateSim(s), []);
});
// Bytes: recompute from the record itself.
const jsonText = JSON.stringify(RECORD);
const varint = (x) => {
  const out = [];
  while (x > 127) {
    out.push((x & 127) | 128);
    x >>= 7;
  }
  out.push(x);
  return out;
};
const proto = [
  [(1 << 3) | 0, ...varint(RECORD.id)],
  [(2 << 3) | 2, RECORD.name.length, ...Buffer.from(RECORD.name)],
  [(3 << 3) | 0, RECORD.active ? 1 : 0],
];
const hex = (a) => a.map((b) => b.toString(16).toUpperCase().padStart(2, "0"));
ok("record bytes: JSON 37, Protobuf 10, 73% smaller, 150 is 08 96 01", () => {
  assert.equal(jsonText, JSON_PARTS.join(""));
  assert.equal(jsonText.length, 37);
  assert.deepEqual(
    JSON_PARTS.map((p) => p.length),
    [10, 13, 14],
  );
  assert.deepEqual(hex(proto[0]), ["08", "96", "01"]);
  assert.deepEqual(proto.map(hex), PROTO_PARTS);
  const total = proto.flat().length;
  assert.equal(total, 10);
  assert.equal(Math.round(((37 - total) / 37) * 100), 73);
});
ok("bytes trace: 7 frames, running totals match, JSON counter then Protobuf counter, final totals side by side", () => {
  assert.equal(B.frames.length, 7);
  const j = [10, 23, 37];
  const p = [3, 8, 10];
  for (let i = 0; i < 3; i++) {
    assert.equal(B.frames[i].vars.json, `${j[i]} B`);
    assert.equal(B.frames[i + 3].vars.proto, `${p[i]} B`);
    assert.equal(B.frames[i + 3].tape.length, p[i]);
    assert.equal(B.frames[i].tape.join("").length, j[i]);
  }
  const last = B.frames.at(-1).vars;
  assert.equal(last.json, "37 B");
  assert.match(last.proto, /^10 B.*73%/);
  assert.match(B.frames[3].note, /0x08/);
  assert.match(B.frames[3].note, /0x96/);
  assert.match(B.frames[3].note, /0x01/);
  for (let i = 1; i < 7; i++) assert.ok(B.frames[i].tape.length >= B.frames[i - 1].tape.length || i === 3);
});
ok("evolution trace: 6 frames, add/remove safe, reuse/required broken, both directions named", () => {
  assert.equal(E.frames.length, 6);
  const v = E.frames.map((f) => f.vars.verdict);
  assert.deepEqual(
    v.map((x) => /BROKEN/.test(x)),
    [false, false, true, false, true, false],
  );
  const dirs = E.frames.map((f) => f.vars.dir).join(" ");
  assert.match(dirs, /Forward/);
  assert.match(dirs, /Backward/);
  assert.equal(E.frames[0].vars.dir, "Forward");
  assert.equal(E.frames[1].vars.dir, "Backward");
  assert.match(E.frames[3].note, /reserved/);
});

// Live sim: direction only. Outcome shares per switch.
const share = (sw) => {
  const w = { ...Object.fromEntries(F.paths.map((p) => [p.id, p.weight])), ...(sw?.weights ?? {}) };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  return { ok: w.ok / tot, misread: w.misread / tot, err: w.err / tot };
};
const sw = Object.fromEntries(F.switches.map((x) => [x.id, x]));
ok("additive change: 0 errors and 0 misreads in either order; breaking changes fail in both orders", () => {
  for (const id of ["add-cons", "add-prod"]) {
    assert.equal(share(sw[id]).err, 0);
    assert.equal(share(sw[id]).misread, 0);
    assert.equal(share(sw[id]).ok, 1);
  }
  assert.equal(share(null).err, 0);
  for (const id of ["type-cons", "type-prod"]) assert.ok(share(sw[id]).err > 0 && share(sw[id]).ok < 1);
  for (const id of ["renum-cons", "renum-prod"]) assert.ok(share(sw[id]).misread > 0 && share(sw[id]).err === 0);
  assert.equal(share(sw["type-cons"]).err, 0.5);
  assert.match(sw["type-cons"].note, /50%/);
});
ok("columns board: 4 formats x 4 columns, cells under 10 words, Protobuf and Avro rows say their key fact", () => {
  const b = L.steps[3].board;
  assert.equal(b.compare.rows.length, 4);
  assert.equal(b.columns.length, 4);
  assert.equal(b.cards.length, 16);
  for (const c of b.cards) assert.ok(c.text.split(/\s+/).length < 10, c.text);
  assert.match(b.cards.find((c) => c.id === "e2").text, /field number/i);
  assert.match(b.cards.find((c) => c.id === "s3").text, /travels|registry/i);
  assert.equal(b.compare.notes.length, 4);
});
ok("guided pick with 4 changes, each naming its cost; recap cards in evidence → answer order", () => {
  const p = L.steps[6].board;
  assert.equal(p.guided, true);
  assert.equal(p.options.length, 4);
  for (const o of p.options) assert.ok(o.rows.some((r) => r[0] === "Cost accepted"));
  assert.deepEqual(
    L.steps[7].explain.map((c) => c.label),
    ["Evidence", "Decision", "Change the choice", "Interview answer"],
  );
  assert.match(JSON.stringify(L.steps[7].explain), /event-driven-pub-sub/);
});
console.log(`${n} checks passed`);
