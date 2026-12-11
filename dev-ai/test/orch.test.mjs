// Control-layer tests: the failure paths the orchestrator must not be able to skip.
// Run: node --test dev-ai/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "../guards/guard.mjs";

const ORCH = join(dirname(fileURLToPath(import.meta.url)), "../scripts/orch.mjs");

function env(opts = {}) {
  const dir = mkdtempSync(join(tmpdir(), "devai-"));
  const state = join(dir, "state");
  const lesson = join(dir, "lesson.ts");
  writeFileSync(lesson, "export const lesson = { v: 1 };\n");
  const topics = join(dir, "topics.json");
  writeFileSync(topics, JSON.stringify([{ slug: "fx", title: "Fixture", section: "Test" }]));
  const engine = join(dir, "engine.tsx");
  writeFileSync(engine, "export const v = 1;\n");
  const cfg = JSON.parse(readFileSync(join(dirname(ORCH), "../config.json"), "utf8"));
  cfg.sharedFiles = [engine];
  const config = join(dir, "config.json");
  writeFileSync(config, JSON.stringify(cfg));
  const run = (...args) => {
    const r = spawnSync("node", [ORCH, ...args], {
      env: { ...process.env, DEV_AI_STATE: state, DEV_AI_CONFIG: config },
      encoding: "utf8",
    });
    return {
      code: r.status,
      out: r.stdout + r.stderr,
      json: (() => {
        try {
          return JSON.parse(r.stdout);
        } catch {
          return null;
        }
      })(),
    };
  };
  const file = (name, v) => {
    const p = join(dir, name);
    writeFileSync(p, typeof v === "string" ? v : JSON.stringify(v));
    return p;
  };
  const contract = file("contract.json", {
    topic: "fx",
    objectives: [{ id: "O1", text: "Explain X", acceptance: "Candidate can say what X is" }],
    mandatoryConcepts: ["X"],
    engines: ["diagram"],
    outOfScope: [],
    files: opts.contractFilesExtra ? [lesson, engine] : [lesson],
  });
  return { dir, run, file, lesson, engine, contract, topics };
}

function ready(e, type = "A") {
  assert.equal(e.run("domain:add", "sd", "System Design", e.topics).code, 0);
  assert.equal(e.run("domain:select", "sd", "--owner-approved").code, 0);
  assert.equal(e.run("topic:start", "fx", "--type", type, "--domain", "sd").code, 0);
  assert.equal(e.run("contract", "fx", e.contract).code, 0);
  return e.run("revision", "fx").json.revision;
}

const pass = (rev, extra = {}) => ({ status: "PASS", revision: rev, findings: [], ...extra });
const COMPONENTS = ["header", "metric-tiles", "stage-controls", "step-panel", "learn-list", "stepper"];
const inspected = (status = "PASS") =>
  Object.fromEntries(COMPONENTS.map((c) => [c, { status, evidence: `desktop-full.jpg (${c})` }]));
const high = (rev) => ({
  status: "FAIL",
  revision: rev,
  findings: [
    {
      severity: "HIGH",
      category: "accuracy",
      objective: "O1",
      expected: "correct number",
      actual: "wrong number",
      fix: "fix it",
    },
  ],
});

function allGreen(e, rev) {
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    assert.equal(e.run("check", "fx", c, "PASS", "--evidence", "x.log").code, 0);
  e.run("invoke", "fx", "technical-reviewer");
  assert.equal(e.run("result", "fx", "technical-reviewer", e.file("t.json", pass(rev))).code, 0);
  e.run("invoke", "fx", "ux-interaction-reviewer");
  assert.equal(e.run("result", "fx", "ux-interaction-reviewer", e.file("u.json", pass(rev, { inspected: inspected() }))).code, 0);
  e.run("invoke", "fx", "candidate-reviewer");
  assert.equal(e.run("result", "fx", "candidate-reviewer", e.file("c.json", pass(rev, { objectives: { O1: "MET" } }))).code, 0);
}

test("domain must be chosen by the owner before any topic starts", () => {
  const e = env();
  e.run("domain:add", "sd", "System Design", e.topics);
  assert.equal(e.run("topic:start", "fx", "--type", "A", "--domain", "sd").code, 4);
  assert.equal(e.run("domain:select", "sd").code, 4);
});

test("happy path: all gates pass only with full current evidence", () => {
  const e = env();
  const rev = ready(e);
  assert.equal(e.run("gates", "fx").code, 1, "no evidence yet must not pass");
  allGreen(e, rev);
  const g = e.run("gates", "fx");
  assert.equal(g.code, 0, g.out);
  assert.equal(g.json.status, "VERIFIED");
  assert.equal(e.run("complete", "fx").json.status, "COMPLETED_STATIC");
});

test("missing evidence is not a pass", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  e.run("check", "fx", "browser-phone", "NEEDS_EVIDENCE");
  const g = e.run("gates", "fx");
  assert.equal(g.code, 1);
  assert.match(g.out, /browser-phone=NEEDS_EVIDENCE/);
});

test("a code change makes old reviews and checks stale", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.lesson, "export const lesson = { v: 2 };\n");
  const r2 = e.run("revision", "fx").json;
  assert.equal(r2.changed, true);
  assert.equal(e.run("gates", "fx").code, 1);
  assert.equal(
    e.run("result", "fx", "technical-reviewer", e.file("old.json", pass(rev))).code,
    4,
    "result for old revision is refused",
  );
});

test("PASS with a HIGH finding is rejected, open HIGH blocks completion", () => {
  const e = env();
  const rev = ready(e);
  const bad = high(rev);
  bad.status = "PASS";
  assert.equal(e.run("result", "fx", "technical-reviewer", e.file("b.json", bad)).code, 2);
  allGreen(e, rev);
  e.run("result", "fx", "technical-reviewer", e.file("h.json", high(rev)));
  const g = e.run("gates", "fx");
  assert.equal(g.code, 1);
  assert.match(g.out, /open CRITICAL\/HIGH/);
});

test("topic invocation budget stops the topic and survives a new session", () => {
  const e = env();
  ready(e);
  e.run("session:start");
  for (let i = 0; i < 10; i++) assert.equal(e.run("invoke", "fx", "technical-reviewer").code, 0);
  e.run("session:start"); // a new session must not reset the topic budget
  const r = e.run("invoke", "fx", "technical-reviewer");
  assert.equal(r.code, 3);
  assert.equal(e.run("status", "fx").json.status, "STOPPED_BUDGET");
  assert.equal(e.run("invoke", "fx", "lesson-engineer").code, 4, "stopped topic runs nothing more");
});

test("refinement rounds are capped at 2 in total", () => {
  const e = env();
  ready(e);
  assert.equal(e.run("round", "fx", "refinement").code, 0);
  assert.equal(e.run("round", "fx", "refinement").code, 0);
  assert.equal(e.run("round", "fx", "refinement").code, 3);
});

test("a planning correction is allowed once", () => {
  const e = env();
  ready(e);
  assert.equal(e.run("contract", "fx", e.contract).code, 0);
  assert.equal(e.run("contract", "fx", e.contract).code, 3);
});

test("contract without acceptance criteria is rejected", () => {
  const e = env();
  e.run("domain:add", "sd", "System Design", e.topics);
  e.run("domain:select", "sd", "--owner-approved");
  e.run("topic:start", "fx", "--type", "A", "--domain", "sd");
  const c = e.file("bad.json", {
    topic: "fx",
    objectives: [{ id: "O1", text: "x" }],
    mandatoryConcepts: [],
    engines: [],
    outOfScope: [],
    files: [e.lesson],
  });
  const r = e.run("contract", "fx", c);
  assert.equal(r.code, 2);
  assert.match(r.out, /no acceptance criterion/);
});

test("no recursive delegation: only the orchestrator starts agents", () => {
  const e = env();
  ready(e);
  const r = e.run("invoke", "fx", "technical-reviewer", "--by", "lesson-engineer");
  assert.equal(r.code, 4);
  assert.match(r.out, /no recursive delegation/);
});

test("same finding returning after a fix twice stops the topic (no progress)", () => {
  const e = env();
  const rev = ready(e);
  const h = e.file("h.json", high(rev));
  const ok = e.file("ok.json", pass(rev));
  e.run("result", "fx", "technical-reviewer", h);
  e.run("result", "fx", "technical-reviewer", ok); // fixed
  e.run("result", "fx", "technical-reviewer", h); // back (1)
  e.run("result", "fx", "technical-reviewer", ok);
  const r = e.run("result", "fx", "technical-reviewer", h); // back (2)
  assert.equal(r.json.status, "STOPPED_NO_PROGRESS");
});

test("blocker gets one recovery cycle per unchanged root cause", () => {
  const e = env();
  ready(e);
  const b = e.run("blocker", "fx", "--root", "PrepSim cannot show two queues");
  assert.equal(b.code, 0);
  e.run("blocker:close", "fx", b.json.id, "DEFERRED");
  assert.equal(e.run("blocker", "fx", "--root", "prepsim cannot show  two queues").code, 5, "same root, reworded, still refused");
  assert.equal(
    e.run("blocker", "fx", "--root", "PrepSim cannot show two queues", "--changed", "PrepSim gained multi-queue").code,
    0,
  );
});

test("an open blocker blocks completion", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  e.run("blocker", "fx", "--root", "x");
  assert.equal(e.run("gates", "fx").code, 1);
});

test("restarting a topic resumes it instead of resetting counters", () => {
  const e = env();
  ready(e);
  e.run("invoke", "fx", "lesson-engineer");
  const r = e.run("topic:start", "fx", "--type", "A", "--domain", "sd");
  assert.equal(r.json.resumed, true);
  assert.equal(r.json.counters.invocations, 1);
});

test("guard blocks database writes and protected pushes, allows the feature branch", () => {
  assert.ok(check("npx tsx scripts/seed-lessons.ts --domain system-design --apply"));
  assert.ok(check("npx prisma migrate deploy"));
  assert.ok(check("git push origin main"));
  assert.ok(check("git push --force origin feature/claude-phase-2"));
  assert.equal(check("npx tsx scripts/seed-lessons.ts --domain system-design"), null, "dry run is fine");
  assert.equal(check("git push origin feature/claude-phase-2"), null);
});

test("state writes leave no lock behind after a refused command", () => {
  const e = env();
  ready(e);
  e.run("round", "fx", "nope");
  assert.equal(e.run("round", "fx", "research").code, 0);
  assert.ok(readFileSync(join(e.dir, "state", "topics", "fx.json"), "utf8").includes('"research": 1'));
});

test("a UX PASS without component evidence does not pass the gate", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  const partial = inspected();
  delete partial.stepper;
  e.run("result", "fx", "ux-interaction-reviewer", e.file("u2.json", pass(rev, { inspected: partial })));
  const g = e.run("gates", "fx");
  assert.equal(g.code, 1);
  assert.match(g.out, /did not show evidence for: stepper/);
});

test("an engine change makes earlier evidence stale", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.engine, "export const v = 2;\n");
  assert.equal(e.run("revision", "fx").json.changed, true);
  assert.equal(e.run("gates", "fx").code, 1);
});

test("reopen needs a reason and uses the shared refinement budget", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  e.run("gates", "fx");
  e.run("complete", "fx");
  assert.equal(e.run("reopen", "fx").code, 2);
  assert.equal(e.run("reopen", "fx", "--reason", "stepper misaligned").json.status, "REFINING");
  e.run("round", "fx", "refinement");
  assert.equal(e.run("round", "fx", "refinement").code, 3, "reopen counted as one of the two rounds");
});

test("engine-only change keeps content reviews but needs a new UX review and checks", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.engine, "export const v = 3;\n");
  const r2 = e.run("revision", "fx").json.revision;
  const g = e.run("gates", "fx");
  assert.equal(g.code, 1);
  assert.match(g.out, /"technical-reviewer": "PASS"/);
  assert.match(g.out, /"candidate-reviewer": "PASS"/);
  assert.match(g.out, /"ux-interaction-reviewer": "FAIL: review is for an older revision"/);
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    e.run("check", "fx", c, "PASS", "--evidence", "x.log");
  e.run("result", "fx", "ux-interaction-reviewer", e.file("u3.json", pass(r2, { inspected: inspected() })));
  assert.equal(e.run("gates", "fx").code, 0);
});

test("a lesson content change makes content reviews stale too", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.lesson, "export const lesson = { v: 9 };\n");
  e.run("revision", "fx");
  assert.match(e.run("gates", "fx").out, /"technical-reviewer": "FAIL: review is for an older revision"/);
});

test("a shared engine file listed in a topic's contract does not invalidate content reviews", () => {
  const e = env({ contractFilesExtra: true });
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.engine, "export const v = 4;\n");
  e.run("revision", "fx");
  const g = e.run("gates", "fx").out;
  assert.match(g, /"technical-reviewer": "PASS"/);
  assert.match(g, /"ux-interaction-reviewer": "FAIL: review is for an older revision"/);
});

test("carry: a passing reviewer skips the re-run after a fix round, only with green checks and no open findings", () => {
  const e = env();
  const rev = ready(e);
  allGreen(e, rev);
  writeFileSync(e.lesson, "export const lesson = { v: 2 };\n");
  e.run("revision", "fx");
  assert.equal(e.run("carry", "fx", "technical-reviewer", "--reason", "x").code, 4, "no fix round yet");
  e.run("round", "fx", "refinement");
  assert.equal(e.run("carry", "fx", "technical-reviewer").code, 2, "reason required");
  assert.equal(e.run("carry", "fx", "technical-reviewer", "--reason", "x").code, 4, "checks not green yet");
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    e.run("check", "fx", c, "PASS", "--evidence", "x.log");
  for (const rv of ["technical-reviewer", "candidate-reviewer", "ux-interaction-reviewer"])
    assert.equal(e.run("carry", "fx", rv, "--reason", "only copy changed").code, 0);
  const g = e.run("gates", "fx");
  assert.equal(g.code, 0, g.out);
});

test("carry is refused for a reviewer with an open HIGH finding", () => {
  const e = env();
  const rev = ready(e);
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    e.run("check", "fx", c, "PASS", "--evidence", "x.log");
  e.run("invoke", "fx", "technical-reviewer");
  e.run("result", "fx", "technical-reviewer", e.file("h.json", high(rev)));
  writeFileSync(e.lesson, "export const lesson = { v: 2 };\n");
  e.run("revision", "fx");
  e.run("round", "fx", "refinement");
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    e.run("check", "fx", c, "PASS", "--evidence", "x.log");
  assert.equal(e.run("carry", "fx", "technical-reviewer", "--reason", "x").code, 4);
});

test("ux:auto passes UX only with green checks, an empty look list and a clean report for this revision", () => {
  const e = env();
  const rev = ready(e);
  const report = (r, comp = true) =>
    e.file("report.json", {
      rev: r,
      desktop: "PASS",
      phone: "PASS",
      detail: { phone: { components: [{ name: "stepper", pass: comp }] } },
    });
  assert.equal(e.run("ux:auto", "fx", "--report", report(rev), "--look", e.file("look.txt", "")).code, 4, "checks not green");
  for (const c of ["types", "lesson-check", "browser-desktop", "browser-phone"])
    e.run("check", "fx", c, "PASS", "--evidence", "x.log");
  assert.equal(e.run("ux:auto", "fx", "--report", report(rev), "--look", e.file("look2.txt", "LOOK - step 1\n")).code, 4);
  assert.equal(e.run("ux:auto", "fx", "--report", report("old"), "--look", e.file("look3.txt", "")).code, 4);
  assert.equal(e.run("ux:auto", "fx", "--report", report(rev, false), "--look", e.file("look4.txt", "")).code, 4);
  assert.equal(e.run("ux:auto", "fx", "--report", report(rev), "--look", e.file("look5.txt", "")).code, 0);
  e.run("invoke", "fx", "technical-reviewer");
  e.run("result", "fx", "technical-reviewer", e.file("t.json", pass(rev)));
  e.run("invoke", "fx", "candidate-reviewer");
  e.run("result", "fx", "candidate-reviewer", e.file("c.json", pass(rev, { objectives: { O1: "MET" } })));
  const g = e.run("gates", "fx");
  assert.equal(g.code, 0, g.out);
});
