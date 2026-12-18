#!/usr/bin/env node
// PrepInMinutes dev-ai control layer.
// The orchestrator (the main Claude session) calls this for every state change. It owns the rules
// the AI must not decide alone: budgets, revisions, stale evidence, gates, blockers, no-progress stops.
// State is plain JSON under dev-ai/state (override with DEV_AI_STATE for tests). No npm dependencies.
//
//   node dev-ai/scripts/orch.mjs <command> [args]   — run with no command for help.
//
// Exit codes: 0 ok · 1 gates not passed · 2 bad input · 3 budget exhausted · 4 stale or refused · 5 blocker retry refused
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync, readdirSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DEV = join(ROOT, "dev-ai");
const STATE = process.env.DEV_AI_STATE ? resolve(process.env.DEV_AI_STATE) : join(DEV, "state");
const CONFIG = JSON.parse(readFileSync(process.env.DEV_AI_CONFIG ?? join(DEV, "config.json"), "utf8"));
const L = CONFIG.limits;

const TERMINAL = new Set(["COMPLETED_STATIC", "DEFERRED", "STOPPED_BUDGET", "STOPPED_NO_PROGRESS"]);
const RESULT_STATUS = new Set([
  "SUCCESS",
  "PASS",
  "FAIL",
  "NEEDS_EVIDENCE",
  "BLOCKED",
  "NEEDS_APPROVAL",
  "NOT_APPLICABLE",
  "TIMEOUT",
  "BUDGET_EXHAUSTED",
]);
const SEVERITY = new Set(["CRITICAL", "HIGH", "MEDIUM", "LOW", "SUGGESTION"]);
const ROUNDS = ["planningCorrection", "research", "alternatives", "approaches", "refinement", "arbitration"];

class Stop extends Error {
  constructor(code, msg) {
    super(msg);
    this.code = code;
  }
}
const fail = (code, msg) => {
  throw new Stop(code, msg);
};
const now = () => new Date().toISOString();
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);
const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// ---------- storage: atomic writes under one lock ----------
function readJson(p, fallback) {
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : fallback;
}
function writeJson(p, v) {
  mkdirSync(dirname(p), { recursive: true });
  const tmp = `${p}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(v, null, 2) + "\n");
  renameSync(tmp, p);
}
function withLock(fn) {
  mkdirSync(STATE, { recursive: true });
  const lock = join(STATE, ".lock");
  try {
    mkdirSync(lock);
  } catch {
    fail(4, "State is locked by another writer (dev-ai/state/.lock). Only one writer at a time.");
  }
  try {
    return fn();
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}
const topicPath = (slug) => join(STATE, "topics", `${slug}.json`);
function loadTopic(slug) {
  const t = readJson(topicPath(slug), null);
  if (!t) fail(2, `Unknown topic "${slug}". Start it with topic:start.`);
  return t;
}
const saveTopic = (t) => writeJson(topicPath(t.slug), t);
const log = (t, event, data = {}) => t.history.push({ at: now(), event, ...data });
const session = () => readJson(join(STATE, "session.json"), { id: null, invocations: 0, startedAt: null });

// ---------- args ----------
function parse(argv) {
  const pos = [];
  const opt = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      opt[k] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else pos.push(argv[i]);
  }
  return { pos, opt };
}

// ---------- commands ----------
const cmd = {};

cmd["session:start"] = () =>
  withLock(() => {
    const s = { id: `s-${Date.now()}`, invocations: 0, startedAt: now() };
    writeJson(join(STATE, "session.json"), s);
    return s;
  });

cmd["domain:add"] = ({ pos }) =>
  withLock(() => {
    const [id, name, file] = pos;
    if (!id || !name || !file) fail(2, "domain:add <id> <name> <topics.json>");
    const topics = JSON.parse(readFileSync(file, "utf8"));
    if (!Array.isArray(topics) || !topics.every((x) => x.slug && x.section))
      fail(2, "topics.json must be [{slug,title,section}]");
    const reg = readJson(join(STATE, "domains.json"), { domains: {} });
    if (reg.domains[id]) fail(4, `Domain "${id}" already registered.`);
    reg.domains[id] = {
      id,
      name,
      status: "NOT_STARTED",
      approved: false,
      dbIntegration: "NOT_STARTED",
      topics,
      updatedAt: now(),
    };
    writeJson(join(STATE, "domains.json"), reg);
    return { id, topics: topics.length };
  });

cmd["domain:select"] = ({ pos, opt }) =>
  withLock(() => {
    // Selecting a domain is the owner's decision; the flag records that it came from them.
    if (!opt["owner-approved"])
      fail(4, "Selecting a domain needs the owner's decision: pass --owner-approved after they choose.");
    const reg = readJson(join(STATE, "domains.json"), { domains: {} });
    const d = reg.domains[pos[0]];
    if (!d) fail(2, `Unknown domain "${pos[0]}".`);
    for (const x of Object.values(reg.domains)) if (x.active) x.active = false;
    d.active = true;
    d.status = d.status === "NOT_STARTED" ? "IN_PROGRESS" : d.status;
    d.updatedAt = now();
    writeJson(join(STATE, "domains.json"), reg);
    return { active: d.id };
  });

cmd["topic:start"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug] = pos;
    const type = opt.type;
    if (!slug || !CONFIG.types[type]) fail(2, `topic:start <slug> --type ${Object.keys(CONFIG.types).join("|")} --domain <id>`);
    const reg = readJson(join(STATE, "domains.json"), { domains: {} });
    const dom = reg.domains[opt.domain];
    if (!dom?.active) fail(4, `Domain "${opt.domain}" is not the active, owner-selected domain.`);
    if (!dom.topics.some((x) => x.slug === slug) && !opt.fixture) fail(2, `"${slug}" is not in domain "${dom.id}".`);
    const existing = readJson(topicPath(slug), null);
    if (existing) return { resumed: true, status: existing.status, counters: existing.counters };
    const t = {
      slug,
      domain: dom.id,
      type,
      status: "PLANNING",
      contract: null,
      revision: null,
      files: [],
      counters: { invocations: 0, planning: 1, ...Object.fromEntries(ROUNDS.map((r) => [r, 0])) },
      invocations: [],
      results: {},
      checks: {},
      findings: {},
      blockers: {},
      history: [],
    };
    log(t, "started", { type });
    saveTopic(t);
    return { slug, type, maxInvocations: CONFIG.types[type].maxInvocations, reviewers: CONFIG.types[type].reviewers };
  });

function validateContract(c) {
  const p = [];
  for (const k of ["topic", "objectives", "mandatoryConcepts", "engines", "outOfScope", "files"])
    if (!(k in c)) p.push(`missing ${k}`);
  if (!Array.isArray(c.objectives) || c.objectives.length === 0) p.push("objectives must be a non-empty list");
  else
    c.objectives.forEach((o, i) => {
      if (!o.id || !o.text) p.push(`objectives[${i}] needs id and text`);
      if (!o.acceptance) p.push(`objectives[${i}] (${o.id}) has no acceptance criterion`);
    });
  if (!Array.isArray(c.files) || c.files.length === 0) p.push("files must list the lesson files this topic owns");
  return p;
}

cmd["contract"] = ({ pos }) =>
  withLock(() => {
    const [slug, file] = pos;
    const t = loadTopic(slug);
    if (TERMINAL.has(t.status)) fail(4, `Topic is ${t.status}.`);
    const c = JSON.parse(readFileSync(file, "utf8"));
    const problems = validateContract(c);
    if (c.topic !== slug) problems.push(`contract.topic is "${c.topic}", expected "${slug}"`);
    if (problems.length) fail(2, `Contract rejected:\n- ${problems.join("\n- ")}`);
    if (t.contract) {
      // A second freeze is a planning correction and uses the shared budget.
      if (t.counters.planningCorrection >= L.planningCorrection)
        fail(3, "Planning correction budget used: the contract stays at its current version.");
      t.counters.planningCorrection++;
    }
    const version = (t.contract?.version ?? 0) + 1;
    const dest = join(DEV, "contracts", `${slug}.v${version}.json`);
    if (!process.env.DEV_AI_STATE) copyFileSync(file, dest);
    t.contract = { version, path: process.env.DEV_AI_STATE ? file : dest, objectives: c.objectives.map((o) => o.id) };
    t.files = c.files;
    t.status = "CONTRACT_READY";
    log(t, "contract", { version });
    saveTopic(t);
    return { version, objectives: t.contract.objectives };
  });

cmd["revision"] = ({ pos }) =>
  withLock(() => {
    const t = loadTopic(pos[0]);
    if (!t.contract) fail(4, "No learning contract yet: freeze one before implementing.");
    const h = createHash("sha256");
    // Content revision: the topic's own files only. Shared engine files never count as content, even when a
    // contract lists them, so a presentation-only engine change keeps technical/candidate reviews valid.
    const shared = new Set(CONFIG.sharedFiles ?? []);
    const hc = createHash("sha256");
    for (const f of t.files) {
      const p = resolve(ROOT, f);
      if (!existsSync(p)) fail(2, `Contract file missing: ${f}`);
      h.update(f).update(readFileSync(p));
      if (!shared.has(f)) hc.update(f).update(readFileSync(p));
    }
    const contentHash = hc.digest("hex").slice(0, 10);
    // Shared engine files are part of every revision: an engine change makes all earlier visual evidence stale.
    for (const f of CONFIG.sharedFiles ?? []) {
      const p = resolve(ROOT, f);
      if (existsSync(p) && !t.files.includes(f)) h.update(f).update(readFileSync(p));
    }
    const rev = h.digest("hex").slice(0, 10);
    const changed = rev !== t.revision;
    t.revision = rev;
    t.contentRevision = contentHash;
    if (["CONTRACT_READY", "PLANNING"].includes(t.status)) t.status = "IMPLEMENTING";
    if (changed) log(t, "revision", { rev });
    saveTopic(t);
    return { revision: rev, changed };
  });

cmd["invoke"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug, agent] = pos;
    const t = loadTopic(slug);
    if (opt.by && opt.by !== "orchestrator")
      fail(4, `Refused: "${opt.by}" asked to start "${agent}". Only the orchestrator starts agents (no recursive delegation).`);
    if (!CONFIG.agents[agent] || CONFIG.agents[agent].kind !== "subagent") fail(2, `Unknown subagent "${agent}".`);
    if (TERMINAL.has(t.status)) fail(4, `Topic is ${t.status}; nothing more runs on it.`);
    const rule = CONFIG.types[t.type];
    if (CONFIG.agents[agent].reviewer && !t.revision) fail(4, "Reviewers need an implementation revision: run revision first.");
    if (agent === "lesson-engineer" && !t.contract) fail(4, "No learning contract yet.");
    const s = session();
    if (s.id && s.invocations >= L.sessionInvocations)
      fail(3, `Session budget used (${L.sessionInvocations} invocations). Write a handoff and stop.`);
    if (t.counters.invocations >= rule.maxInvocations) {
      t.status = "STOPPED_BUDGET";
      log(t, "budget-exhausted", { agent });
      saveTopic(t);
      fail(3, `Topic budget used (${rule.maxInvocations} invocations). Topic stopped; best valid revision is kept.`);
    }
    t.counters.invocations++;
    t.invocations.push({ at: now(), agent, task: opt.task ?? "", revision: t.revision });
    if (s.id) writeJson(join(STATE, "session.json"), { ...s, invocations: s.invocations + 1 });
    if (CONFIG.agents[agent].reviewer && t.status === "IMPLEMENTING") t.status = "REVIEWING";
    saveTopic(t);
    return { ok: true, used: t.counters.invocations, left: rule.maxInvocations - t.counters.invocations, revision: t.revision };
  });

cmd["round"] = ({ pos }) =>
  withLock(() => {
    const [slug, kind] = pos;
    const t = loadTopic(slug);
    if (!ROUNDS.includes(kind)) fail(2, `round <slug> ${ROUNDS.join("|")}`);
    if (TERMINAL.has(t.status)) fail(4, `Topic is ${t.status}.`);
    if (t.counters[kind] >= L[kind]) fail(3, `No ${kind} rounds left (limit ${L[kind]}).`);
    t.counters[kind]++;
    if (kind === "refinement") t.status = "REFINING";
    log(t, "round", { kind, n: t.counters[kind] });
    saveTopic(t);
    return { kind, used: t.counters[kind], left: L[kind] - t.counters[kind] };
  });

cmd["check"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug, name, status] = pos;
    const t = loadTopic(slug);
    if (!CONFIG.checks.includes(name)) fail(2, `Unknown check "${name}".`);
    if (!["PASS", "FAIL", "NEEDS_EVIDENCE"].includes(status)) fail(2, "status must be PASS|FAIL|NEEDS_EVIDENCE");
    if (!t.revision) fail(4, "No revision yet.");
    if (status === "PASS" && !opt.evidence) fail(2, "A PASS needs --evidence <path or command output file>.");
    t.checks[name] = { status, revision: t.revision, evidence: opt.evidence ?? null, at: now() };
    saveTopic(t);
    return t.checks[name];
  });

cmd["result"] = ({ pos }) =>
  withLock(() => {
    const [slug, agent, file] = pos;
    const t = loadTopic(slug);
    const r = JSON.parse(readFileSync(file, "utf8"));
    const p = [];
    if (!RESULT_STATUS.has(r.status)) p.push(`status "${r.status}" not allowed`);
    if (!r.revision) p.push("missing revision");
    if (!Array.isArray(r.findings)) p.push("findings must be a list");
    else
      r.findings.forEach((f, i) => {
        if (!SEVERITY.has(f.severity)) p.push(`findings[${i}] bad severity`);
        for (const k of ["category", "expected", "actual", "fix"]) if (!f[k]) p.push(`findings[${i}] missing ${k}`);
      });
    if (r.status === "PASS" && r.findings?.some((f) => CONFIG.blockingSeverities.includes(f.severity)))
      p.push("PASS with a CRITICAL/HIGH finding is contradictory");
    if (r.status === "NOT_APPLICABLE" && !r.reason) p.push("NOT_APPLICABLE needs a reason");
    if (p.length) fail(2, `Result rejected:\n- ${p.join("\n- ")}`);
    if (r.revision !== t.revision)
      fail(4, `Stale result: reviewed revision ${r.revision}, current is ${t.revision}. Review the current revision.`);

    const repeated = [];
    for (const f of r.findings) {
      const fp = hash([agent, norm(f.category), norm(f.objective), norm(f.expected)].join("|"));
      const prev = t.findings[fp];
      if (prev) {
        if (prev.status === "RESOLVED") {
          prev.status = "OPEN";
          prev.repeats = (prev.repeats ?? 0) + 1;
          repeated.push(fp);
        }
        Object.assign(prev, { severity: f.severity, actual: f.actual, revision: t.revision });
      } else t.findings[fp] = { id: fp, reviewer: agent, ...f, status: "OPEN", repeats: 0, revision: t.revision };
    }
    // Findings this reviewer raised before but not now are fixed at this revision.
    const now_ = new Set(r.findings.map((f) => hash([agent, norm(f.category), norm(f.objective), norm(f.expected)].join("|"))));
    for (const f of Object.values(t.findings))
      if (f.reviewer === agent && f.status === "OPEN" && !now_.has(f.id)) f.status = "RESOLVED";

    t.results[agent] = {
      status: r.status,
      revision: r.revision,
      contentRevision: t.contentRevision ?? null,
      objectives: r.objectives ?? {},
      inspected: r.inspected ?? null,
      reason: r.reason ?? null,
      at: now(),
    };
    const stuck = Object.values(t.findings).filter((f) => f.repeats >= L.repeatedFindingStop);
    if (stuck.length) {
      t.status = "STOPPED_NO_PROGRESS";
      log(t, "no-progress", { findings: stuck.map((f) => f.id) });
    }
    saveTopic(t);
    return { stored: true, findings: r.findings.length, repeated, status: t.status };
  });

// After a fix round, a reviewer whose last review PASSED and who has no open blocking finding does not need to run
// again just because other reviewers' findings changed the files: its PASS carries to the new revision. Saves a full
// reviewer run per fix round. Only allowed when every automated check (types, lesson check + layout lint, browser
// desktop/phone) already PASSES at the new revision, and it needs a reason naming what changed.
cmd["carry"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug, agent] = pos;
    const t = loadTopic(slug);
    if (!opt.reason) fail(2, 'carry <slug> <reviewer> --reason "<what changed and why this review still holds>"');
    if (!CONFIG.types[t.type].reviewers.includes(agent)) fail(2, `${agent} is not a reviewer for type ${t.type}.`);
    if (TERMINAL.has(t.status)) fail(4, `Topic is ${t.status}.`);
    if ((t.counters.refinement ?? 0) < 1) fail(4, "Carry is only for re-reviews after a fix round.");
    const r = t.results[agent];
    if (!r || r.status !== "PASS") fail(4, `${agent} has no PASS to carry; it must review this revision.`);
    if (r.revision === t.revision) fail(4, `${agent} already reviewed this revision.`);
    const open = Object.values(t.findings).filter(
      (f) => f.reviewer === agent && f.status === "OPEN" && CONFIG.blockingSeverities.includes(f.severity),
    );
    if (open.length) fail(4, `${agent} has open blocking findings (${open.map((f) => f.id).join(", ")}); it must re-review.`);
    const notGreen = CONFIG.checks.filter((c) => t.checks[c]?.revision !== t.revision || t.checks[c]?.status !== "PASS");
    if (notGreen.length) fail(4, `Automated checks must PASS at this revision first: ${notGreen.join(", ")}.`);
    t.results[agent] = {
      ...r,
      revision: t.revision,
      contentRevision: t.contentRevision ?? null,
      carried: { from: r.revision, reason: opt.reason, at: now() },
    };
    log(t, "carry", { agent, from: r.revision, to: t.revision, reason: opt.reason });
    saveTopic(t);
    return { carried: agent, from: r.revision, to: t.revision };
  });

// Automated UX pass: when a lesson only reuses approved layouts (layout lint has no LOOK lines: no crowded views, no new
// engine modes) and every automated check passed, the UX reviewer agent is not run. The measured browser checks
// (every step renders, no console errors, no phone overflow, stage and stepper measurements) stand in for it.
cmd["ux:auto"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug] = pos;
    const t = loadTopic(slug);
    const rv = "ux-interaction-reviewer";
    if (!opt.report || !opt.look) fail(2, "ux:auto <slug> --report <report.json> --look <look.txt>");
    if (TERMINAL.has(t.status)) fail(4, `Topic is ${t.status}.`);
    const notGreen = CONFIG.checks.filter((c) => t.checks[c]?.revision !== t.revision || t.checks[c]?.status !== "PASS");
    if (notGreen.length) fail(4, `Automated checks must PASS at this revision first: ${notGreen.join(", ")}.`);
    if (!existsSync(opt.look) || readFileSync(opt.look, "utf8").trim())
      fail(4, "Layout lint flagged steps (look.txt is not empty): run the UX reviewer on those steps.");
    const rep = JSON.parse(readFileSync(opt.report, "utf8"));
    if (rep.rev !== t.revision) fail(4, `report.json is for ${rep.rev}, current revision is ${t.revision}.`);
    const comps = ["desktop", "phone"].flatMap((v) => rep.detail?.[v]?.components ?? []);
    if (rep.desktop !== "PASS" || rep.phone !== "PASS" || !comps.length || comps.some((c) => !c.pass))
      fail(4, "Browser report is not a clean PASS with measured component checks.");
    const ev = `${opt.report} (automated: all steps render, no errors, no overflow, measured checks PASS, no LOOK steps)`;
    t.results[rv] = {
      status: "PASS",
      revision: t.revision,
      contentRevision: t.contentRevision ?? null,
      objectives: {},
      inspected: Object.fromEntries((CONFIG.uxRequiredComponents ?? []).map((c) => [c, { status: "PASS", evidence: ev }])),
      reason: null,
      auto: true,
      at: now(),
    };
    log(t, "ux-auto", { revision: t.revision });
    saveTopic(t);
    return { uxAuto: true, revision: t.revision };
  });

cmd["blocker"] = ({ pos, opt }) =>
  withLock(() => {
    const [slug] = pos;
    const t = loadTopic(slug);
    if (!opt.root) fail(2, 'blocker <slug> --root "<root cause>" [--changed "<what changed>"]');
    const fp = hash(norm(opt.root));
    const b = t.blockers[fp];
    if (b && b.cycles >= L.blockerCyclesPerRootCause && !opt.changed)
      fail(
        5,
        `Blocker ${fp} already had its recovery cycle. Retry only when a dependency, evidence or approval changes (--changed).`,
      );
    t.blockers[fp] = {
      id: fp,
      root: opt.root,
      cycles: (b?.cycles ?? 0) + 1,
      status: "OPEN",
      changed: opt.changed ?? null,
      at: now(),
    };
    t.status = "RESOLVING_BLOCKER";
    log(t, "blocker", { id: fp });
    saveTopic(t);
    return t.blockers[fp];
  });

cmd["blocker:close"] = ({ pos }) =>
  withLock(() => {
    const [slug, id, outcome] = pos;
    const t = loadTopic(slug);
    const ok = ["RESOLVED", "ALTERNATIVE_ACCEPTED", "WAITING_DEPENDENCY", "NEEDS_APPROVAL", "DEFERRED"];
    if (!t.blockers[id] || !ok.includes(outcome)) fail(2, `blocker:close <slug> <id> ${ok.join("|")}`);
    t.blockers[id].status = outcome;
    if (outcome === "DEFERRED" || outcome === "WAITING_DEPENDENCY") t.status = "DEFERRED";
    else if (outcome === "NEEDS_APPROVAL") t.status = "NEEDS_APPROVAL";
    else t.status = "IMPLEMENTING";
    log(t, "blocker-closed", { id, outcome });
    saveTopic(t);
    return t.blockers[id];
  });

// A UX PASS counts only if it lists every required component as inspected, each with evidence.
function uxCoverage(rv, r) {
  if (rv !== "ux-interaction-reviewer") return "PASS";
  const need = CONFIG.uxRequiredComponents ?? [];
  const got = r.inspected ?? {};
  const missing = need.filter((c) => !got[c] || !got[c].evidence || !["PASS", "FAIL"].includes(got[c].status));
  if (missing.length) return `FAIL: UX review did not show evidence for: ${missing.join(", ")}`;
  const failed = need.filter((c) => got[c].status === "FAIL");
  return failed.length ? `FAIL: components failing: ${failed.join(", ")}` : "PASS";
}

function evaluate(t) {
  const rule = CONFIG.types[t.type];
  const g = {};
  const cur = (x) => x && x.revision === t.revision;
  // Content reviews (facts, learning) stay valid across engine-only changes; UX and browser checks never do.
  const curContent = (x) => cur(x) || (x && x.contentRevision && x.contentRevision === t.contentRevision);
  const fresh = (rv, x) => ((CONFIG.contentReviewers ?? []).includes(rv) ? curContent(x) : cur(x));
  g.contract = t.contract ? "PASS" : "FAIL: no learning contract";
  const missingChecks = CONFIG.checks.filter((c) => !cur(t.checks[c]) || t.checks[c].status !== "PASS");
  g.automated = missingChecks.length
    ? `FAIL: ${missingChecks.map((c) => `${c}=${t.checks[c] ? (cur(t.checks[c]) ? t.checks[c].status : "STALE") : "MISSING"}`).join(", ")}`
    : "PASS";
  for (const rv of rule.reviewers) {
    const r = t.results[rv];
    g[rv] = !r
      ? "FAIL: no review (missing evidence is not a pass)"
      : !fresh(rv, r)
        ? "FAIL: review is for an older revision"
        : r.status === "PASS" || (r.status === "NOT_APPLICABLE" && r.reason)
          ? uxCoverage(rv, r)
          : `FAIL: ${r.status}`;
  }
  const cand = t.results["candidate-reviewer"];
  const unmet = (t.contract?.objectives ?? []).filter(
    (id) => !fresh("candidate-reviewer", cand) || cand.objectives?.[id] !== "MET",
  );
  g.coverage = unmet.length ? `FAIL: objectives not confirmed MET: ${unmet.join(", ")}` : "PASS";
  const open = Object.values(t.findings).filter((f) => f.status === "OPEN" && CONFIG.blockingSeverities.includes(f.severity));
  g.defects = open.length ? `FAIL: ${open.length} open CRITICAL/HIGH finding(s): ${open.map((f) => f.id).join(", ")}` : "PASS";
  const openBlockers = Object.values(t.blockers).filter((b) => b.status === "OPEN");
  g.blockers = openBlockers.length ? `FAIL: open blocker ${openBlockers.map((b) => b.id).join(", ")}` : "PASS";
  const passed = Object.values(g).every((v) => v === "PASS");
  return { passed, gates: g };
}

cmd["gates"] = ({ pos }) =>
  withLock(() => {
    const t = loadTopic(pos[0]);
    const e = evaluate(t);
    if (e.passed && !TERMINAL.has(t.status)) {
      t.status = "VERIFIED";
      log(t, "verified", { revision: t.revision });
    }
    saveTopic(t);
    if (!e.passed) throw Object.assign(new Stop(1, JSON.stringify({ status: t.status, ...e }, null, 2)), { quiet: true });
    return { status: t.status, ...e };
  });

cmd["complete"] = ({ pos }) =>
  withLock(() => {
    const t = loadTopic(pos[0]);
    const e = evaluate(t);
    if (t.status !== "VERIFIED" || !e.passed) fail(4, "Only a VERIFIED topic whose gates still pass can be completed.");
    t.status = "COMPLETED_STATIC";
    log(t, "completed", { revision: t.revision });
    saveTopic(t);
    return { slug: t.slug, status: t.status, revision: t.revision };
  });

cmd["reopen"] = ({ pos, opt }) =>
  withLock(() => {
    const t = loadTopic(pos[0]);
    if (!opt.reason) fail(2, "reopen <slug> --reason <defect found after completion>");
    if (!["COMPLETED_STATIC", "VERIFIED"].includes(t.status))
      fail(4, `Only completed or verified topics can be reopened (topic is ${t.status}).`);
    // Reopening uses the topic's shared refinement budget; it never gets a fresh one.
    if (t.counters.refinement >= L.refinement)
      fail(3, "No refinement rounds left to reopen this topic; record it in the backlog and ask the owner.");
    t.counters.refinement++;
    t.status = "REFINING";
    log(t, "reopened", { reason: opt.reason });
    saveTopic(t);
    return { status: t.status, refinementUsed: t.counters.refinement };
  });

cmd["defer"] = ({ pos, opt }) =>
  withLock(() => {
    const t = loadTopic(pos[0]);
    if (!opt.reason) fail(2, "defer <slug> --reason <why>");
    t.status = "DEFERRED";
    log(t, "deferred", { reason: opt.reason });
    saveTopic(t);
    return { status: t.status };
  });

function allTopics() {
  const dir = join(STATE, "topics");
  return existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => readJson(join(dir, f)))
    : [];
}

cmd["status"] = ({ pos }) => {
  if (pos[0]) {
    const t = loadTopic(pos[0]);
    return {
      slug: t.slug,
      type: t.type,
      status: t.status,
      revision: t.revision,
      counters: t.counters,
      budget: CONFIG.types[t.type].maxInvocations,
      gates: evaluate(t).gates,
    };
  }
  const reg = readJson(join(STATE, "domains.json"), { domains: {} });
  const topics = allTopics();
  return Object.values(reg.domains).map((d) => {
    const mine = topics.filter((t) => t.domain === d.id);
    const by = (s) => mine.filter((t) => t.status === s).length;
    return {
      domain: d.id,
      active: !!d.active,
      status: d.status,
      total: d.topics.length,
      started: mine.length,
      completed: by("COMPLETED_STATIC"),
      verified: by("VERIFIED"),
      deferred: by("DEFERRED"),
      stopped: mine.filter((t) => t.status.startsWith("STOPPED")).length,
    };
  });
};

cmd["handoff"] = () =>
  withLock(() => {
    const topics = allTopics();
    const s = session();
    const lines = [
      `# Session handoff`,
      ``,
      `Written ${now()} · session ${s.id ?? "-"} · ${s.invocations} invocations used`,
      ``,
      `| Topic | Type | Status | Revision | Invocations | Refinement | Open HIGH+ | Open blockers |`,
      `|---|---|---|---|---|---|---|---|`,
    ];
    for (const t of topics) {
      const high = Object.values(t.findings).filter(
        (f) => f.status === "OPEN" && CONFIG.blockingSeverities.includes(f.severity),
      ).length;
      const bl = Object.values(t.blockers).filter((b) => b.status === "OPEN").length;
      lines.push(
        `| ${t.slug} | ${t.type} | ${t.status} | ${t.revision ?? "-"} | ${t.counters.invocations}/${CONFIG.types[t.type].maxInvocations} | ${t.counters.refinement}/${L.refinement} | ${high} | ${bl} |`,
      );
    }
    lines.push("", "Resume: run `node dev-ai/scripts/orch.mjs status <slug>` for each unfinished topic; budgets carry over.");
    writeFileSync(join(STATE, "handoff.md"), lines.join("\n") + "\n");
    return { written: join(STATE, "handoff.md"), topics: topics.length };
  });

// Keep the progress board (dev-ai/state/progress.html) in sync with every state change. Never fails the command.
function refreshProgress() {
  if (process.env.DEV_AI_NO_PROGRESS) return;
  const dir = dirname(fileURLToPath(import.meta.url));
  spawnSync(process.execPath, [join(dir, "progress.mjs")], { stdio: "ignore" });
  spawnSync(process.execPath, [join(dir, "mvp-progress.mjs")], { stdio: "ignore" });
}

// ---------- main ----------
const [name, ...rest] = process.argv.slice(2);
if (!name || !cmd[name]) {
  console.log(`commands: ${Object.keys(cmd).join(", ")}`);
  process.exit(name ? 2 : 0);
}
try {
  const out = cmd[name](parse(rest));
  console.log(JSON.stringify(out, null, 2));
  refreshProgress();
} catch (e) {
  if (!(e instanceof Stop)) throw e;
  (e.quiet ? console.log : console.error)(e.message);
  process.exit(e.code);
}
