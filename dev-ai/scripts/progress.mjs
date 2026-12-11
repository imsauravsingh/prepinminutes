#!/usr/bin/env node
// Progress board for the lesson factory: where every topic of the active domain is, what the agents are doing now,
// what is next and what is stuck. Read-only over state; writes dev-ai/state/progress.html and progress.md.
// Usage: node dev-ai/scripts/progress.mjs [domain]
// Live notes (running agents, stuck items, next steps) come from dev-ai/state/activity.json, kept by the orchestrator.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const S = join(ROOT, "dev-ai/state");
const read = (p, d = null) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : d);
const config = read(join(ROOT, "dev-ai/config.json"));
const domains = read(join(S, "domains.json"), {});
const domain = process.argv[2] ?? (Object.entries(domains.domains ?? domains).find(([, v]) => v?.active)?.[0] || "system-design");
const curriculum = read(join(S, "curriculum", `${domain}.json`), []);
const session = read(join(S, "session.json"), {});
const activity = read(join(S, "activity.json"), { now: [], stuck: [], next: [] });
const lessonFile = (slug) => existsSync(join(ROOT, "src/content/lessons", domain, `${slug}.ts`));

// The phases every topic walks through, in order.
const PHASES = ["Plan", "Build", "Checks", "Review", "Fix", "Done"];
const REVIEWERS = ["technical-reviewer", "candidate-reviewer", "ux-interaction-reviewer"];

function phaseOf(slug) {
  const t = read(join(S, "topics", `${slug}.json`));
  if (!t)
    return lessonFile(slug)
      ? { phase: "Done", detail: "Built earlier (before the factory); kept as is", legacy: true }
      : { phase: "Todo", detail: "" };
  const rev = t.revision;
  const checks = config.checks.map((c) => [c, t.checks?.[c]]);
  const reviews = REVIEWERS.map((r) => [r, t.results?.[r]]);
  const openHigh = Object.values(t.findings ?? {}).filter(
    (f) => ["CRITICAL", "HIGH"].includes(f.severity) && f.status !== "RESOLVED",
  );
  const round = t.counters?.refinement ?? 0;
  const base = {
    inv: `${t.counters?.invocations ?? 0}/${config.types[t.type]?.maxInvocations ?? "?"}`,
    round: `${round}/2`,
    type: t.type,
    rev,
  };
  if (t.status === "COMPLETED_STATIC") return { ...base, phase: "Done", detail: "All gates passed" };
  if (/STOPPED|BLOCKED|NEEDS_APPROVAL/.test(t.status)) return { ...base, phase: "Stuck", detail: t.status };
  if (!t.contract) return { ...base, phase: "Plan", detail: "Learning architect writing the contract" };
  if (!rev) return { ...base, phase: "Build", detail: "Lesson engineer building" };
  const curChecks = checks.filter(([, c]) => c?.revision === rev);
  if (curChecks.length < checks.length || curChecks.some(([, c]) => c.status !== "PASS")) {
    const failed = curChecks.filter(([, c]) => c.status !== "PASS").map(([n]) => n);
    return {
      ...base,
      phase: round ? "Fix" : "Checks",
      detail: failed.length ? `Failing: ${failed.join(", ")}` : "Types, lesson checks, desktop + phone screenshots",
    };
  }
  const contentRev = t.contentRevision;
  const fresh = ([r, x]) =>
    x && (x.revision === rev || (config.contentReviewers.includes(r) && x.contentRevision === contentRev));
  const pending = reviews.filter((x) => !fresh(x)).map(([r]) => r.replace("-reviewer", "").replace("-interaction", ""));
  const failing = reviews
    .filter((x) => fresh(x) && x[1].status !== "PASS")
    .map(([r]) => r.replace("-reviewer", "").replace("-interaction", ""));
  if (failing.length || openHigh.length)
    return {
      ...base,
      phase: "Fix",
      detail:
        `${failing.length ? "Review FAIL: " + failing.join(", ") : ""}${openHigh.length ? ` ${openHigh.length} open HIGH` : ""}`.trim(),
    };
  if (pending.length) return { ...base, phase: "Review", detail: `Waiting: ${pending.join(", ")}` };
  return { ...base, phase: "Review", detail: "All reviews in; gates next" };
}

const rows = curriculum.map((c, i) => ({ n: i + 1, ...c, ...phaseOf(c.slug) }));
const sections = [...new Set(rows.map((r) => r.section))];
const count = (p) => rows.filter((r) => r.phase === p).length;
const done = count("Done");
const active = rows.filter((r) => ["Plan", "Build", "Checks", "Review", "Fix", "Stuck"].includes(r.phase));
const at = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
// ---------- token usage (from Claude Code transcripts of sessions that worked on this repo) ----------
// Each assistant message carries its token usage; subagent transcripts sit in <session>/subagents/.
// "Fresh" = input + cache writes + output (what really costs); cache reads are cheap re-reads of context.
function sumUsage(file) {
  const seen = new Set();
  const u = { fresh: 0, cacheRead: 0, output: 0, calls: 0, first: null, last: null };
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.includes('"assistant"')) continue;
    let d;
    try {
      d = JSON.parse(line);
    } catch {
      continue;
    }
    if (d.type !== "assistant" || !d.message?.usage) continue;
    const id = d.message.id ?? d.uuid;
    if (seen.has(id)) continue;
    seen.add(id);
    const x = d.message.usage;
    u.fresh += (x.input_tokens ?? 0) + (x.cache_creation_input_tokens ?? 0) + (x.output_tokens ?? 0);
    u.cacheRead += x.cache_read_input_tokens ?? 0;
    u.output += x.output_tokens ?? 0;
    u.calls++;
    u.first ??= d.timestamp;
    u.last = d.timestamp;
  }
  return u;
}
function firstPrompt(file) {
  const line = readFileSync(file, "utf8").split("\n", 1)[0];
  try {
    const c = JSON.parse(line).message?.content;
    return typeof c === "string" ? c : (c?.[0]?.text ?? "");
  } catch {
    return "";
  }
}
const ROLES = [
  "learning-architect",
  "lesson-engineer",
  "technical-reviewer",
  "candidate-reviewer",
  "ux-interaction-reviewer",
  "blocker-resolver",
];
const slugs = curriculum.map((c) => c.slug).sort((a, b) => b.length - a.length);
function collectUsage() {
  const base = join(homedir(), ".claude/projects");
  if (!existsSync(base)) return null;
  const runs = [];
  const mains = [];
  for (const proj of readdirSync(base)) {
    const pdir = join(base, proj);
    if (!statSync(pdir).isDirectory()) continue;
    for (const sess of readdirSync(pdir)) {
      const sub = join(pdir, sess, "subagents");
      if (!existsSync(sub)) continue;
      let mine = 0;
      for (const f of readdirSync(sub).filter((x) => x.endsWith(".jsonl"))) {
        const file = join(sub, f);
        const p = firstPrompt(file);
        if (!p.includes("prepinminutes")) continue;
        mine++;
        const meta = read(file.replace(/\.jsonl$/, ".meta.json"), {});
        const roles = ROLES.filter((r) => p.includes(r));
        // the topic a run worked on is the first curriculum slug named in its prompt (later ones are references)
        const hits = slugs.map((sl) => [sl, p.search(new RegExp("[`\\s]" + sl + "[`\\s.,]"))]).filter(([, i]) => i >= 0);
        const slug = hits.sort((a, b) => a[1] - b[1] || b[0].length - a[0].length)[0]?.[0] ?? "(other)";
        runs.push({ slug, role: roles.length ? roles.join(" + ") : "other", task: meta.description ?? "", ...sumUsage(file) });
      }
      const mainFile = join(pdir, sess + ".jsonl");
      if (mine && existsSync(mainFile)) mains.push({ session: sess.slice(0, 8), ...sumUsage(mainFile) });
    }
  }
  return { runs, mains };
}
const usage = collectUsage();
const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n));
let usageHtml = "<p>No transcripts found.</p>";
let usageMd = "No transcripts found.\n";
if (usage) {
  const group = (key) => {
    const m = new Map();
    for (const r of usage.runs) {
      const k = key(r);
      const g = m.get(k) ?? { k, runs: 0, fresh: 0, cacheRead: 0 };
      g.runs++;
      g.fresh += r.fresh;
      g.cacheRead += r.cacheRead;
      m.set(k, g);
    }
    return [...m.values()].sort((a, b) => b.fresh - a.fresh);
  };
  const byRole = group((r) => r.role);
  const byTopic = group((r) => r.slug);
  const subFresh = usage.runs.reduce((a, r) => a + r.fresh, 0);
  const mainFresh = usage.mains.reduce((a, r) => a + r.fresh, 0);
  const total = subFresh + mainFresh || 1;
  const top = [...usage.runs].sort((a, b) => b.fresh - a.fresh).slice(0, 8);
  const titleOf = Object.fromEntries(curriculum.map((c) => [c.slug, c.title]));
  const doneCount = (slug) => (read(join(S, "topics", `${slug}.json`))?.status === "COMPLETED_STATIC" ? 1 : 0);
  const perDone = byTopic.filter((g) => doneCount(g.k)).map((g) => g.fresh);
  const avgDone = perDone.length ? perDone.reduce((a, b) => a + b, 0) / perDone.length : 0;
  const tbl = (rows, cols) =>
    `<table><tr>${cols.map((c) => `<th>${c[0]}</th>`).join("")}</tr>${rows.map((r) => `<tr>${cols.map((c) => `<td>${c[1](r)}</td>`).join("")}</tr>`).join("")}</table>`;
  const pctBar = (v) => `<span class="mini"><i style="width:${Math.max(2, (100 * v) / total)}%"></i></span>`;
  // where it burns: the plain reasons, computed from the numbers above
  const insights = [];
  insights.push(
    `Orchestrator (this main chat) used ${fmt(mainFresh)} fresh tokens = ${Math.round((100 * mainFresh) / total)}% of all; subagents ${fmt(subFresh)}.`,
  );
  if (byRole[0])
    insights.push(
      `Biggest role: ${byRole[0].k} — ${fmt(byRole[0].fresh)} over ${byRole[0].runs} runs (${fmt(byRole[0].fresh / byRole[0].runs)} per run).`,
    );
  if (avgDone)
    insights.push(
      `A finished topic costs about ${fmt(avgDone)} fresh subagent tokens on average (${perDone.length} topics); ${rows.filter((r) => r.phase === "Todo").length} topics left → rough remaining ${fmt(avgDone * rows.filter((r) => r.phase === "Todo").length)}.`,
    );
  const rereviews = usage.runs.filter((r) => /re-review|Re-review|re-shoot|final/i.test(r.task));
  if (rereviews.length)
    insights.push(
      `Re-reviews after fixes: ${rereviews.length} runs, ${fmt(rereviews.reduce((a, r) => a + r.fresh, 0))} — every fix round re-runs reviewers.`,
    );
  usageHtml = `<div class="box"><ul>${insights.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>
<h3>By role</h3>${tbl(byRole, [
    ["Role", (g) => esc(g.k)],
    ["Runs", (g) => g.runs],
    ["Fresh tokens", (g) => fmt(g.fresh) + pctBar(g.fresh)],
    ["Per run", (g) => fmt(g.fresh / g.runs)],
  ])}
<h3>By topic</h3>${tbl(byTopic, [
    ["Topic", (g) => esc(titleOf[g.k] ?? g.k)],
    ["Runs", (g) => g.runs],
    ["Fresh tokens", (g) => fmt(g.fresh) + pctBar(g.fresh)],
  ])}
<h3>Most expensive single runs</h3>${tbl(top, [
    ["Run", (r) => esc(r.task || r.role)],
    ["Topic", (r) => esc(titleOf[r.slug] ?? r.slug)],
    ["Fresh", (r) => fmt(r.fresh)],
    ["Model calls", (r) => r.calls],
  ])}
<h3>Main chat (orchestrator)</h3>${tbl(usage.mains, [
    ["Session", (m) => m.session],
    ["Model calls", (m) => m.calls],
    ["Fresh tokens", (m) => fmt(m.fresh) + pctBar(m.fresh)],
    ["Cache reads", (m) => fmt(m.cacheRead)],
  ])}
<p class="legend">Fresh = new input + cache writes + output (the part that really costs). Cache reads re-use context and are much cheaper; shown for the main chat only.</p>`;
  usageMd =
    insights.map((i) => `- ${i}`).join("\n") +
    "\n\n| Role | Runs | Fresh tokens |\n|---|---|---|\n" +
    byRole.map((g) => `| ${g.k} | ${g.runs} | ${fmt(g.fresh)} |`).join("\n") +
    "\n";
}

// ---------- markdown ----------
let md = `# ${domain} progress — ${at}\n\n`;
md += `Done ${done}/${rows.length} · in progress ${active.length} · legacy ${count("Legacy")} · to do ${count("Todo")} · session agent runs ${session.invocations ?? 0}/${config.limits.sessionInvocations}\n\n`;
md += `## Agents working now\n${(activity.now ?? []).map((a) => `- ${a.topic}: ${a.agent} — ${a.doing}`).join("\n") || "- none"}\n\n`;
md += `## Stuck / needs you\n${(activity.stuck ?? []).map((a) => `- ${a}`).join("\n") || "- nothing"}\n\n`;
md += `## Next\n${(activity.next ?? []).map((a, i) => `${i + 1}. ${a}`).join("\n") || "- -"}\n\n`;
for (const s of sections) {
  md += `## ${s}\n| # | Topic | Phase | Detail | Fix rounds | Agent runs |\n|---|---|---|---|---|---|\n`;
  for (const r of rows.filter((r) => r.section === s))
    md += `| ${r.n} | ${r.title} | ${r.phase} | ${r.detail} | ${r.round ?? ""} | ${r.inv ?? ""} |\n`;
  md += "\n";
}
md += `## Token usage\n${usageMd}\n`;
writeFileSync(join(S, "progress.md"), md);

// ---------- html ----------
const pipe = (p) => {
  const idx = p === "Done" ? PHASES.length : PHASES.indexOf(p);
  return `<span class="pipe">${PHASES.slice(0, 5)
    .map((x, i) => `<i class="${p === "Stuck" ? "" : i < idx ? "ok" : i === idx ? "on" : ""}" title="${x}"></i>`)
    .join("")}</span>`;
};
const card = (r) =>
  `<div class="row ${r.phase}"><span class="n">${r.n}</span><span class="t">${esc(r.title)}<small>${esc(r.detail)}</small></span>${pipe(r.phase)}<span class="tag">${r.phase}</span></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="30">
<title>${domain} progress</title><style>
body{font:14px/1.4 -apple-system,system-ui,sans-serif;margin:0;background:#f7efe4;color:#2b2118}
main{max-width:760px;margin:auto;padding:16px}
h1{font-size:20px;margin:4px 0}h2{font-size:15px;margin:22px 0 8px}
.sub{color:#7a6a5a;font-size:12px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}
.kpi{background:#fff;border-radius:10px;padding:10px;border-left:4px solid #c9b8a4}.kpi b{display:block;font-size:20px}
.kpi.g{border-color:#3e9b5f}.kpi.b{border-color:#3b6fd1}.kpi.o{border-color:#d08a2b}
.bar{height:10px;background:#e6dccf;border-radius:6px;overflow:hidden;display:flex}.bar i{display:block;height:100%}
.box{background:#fff;border-radius:10px;padding:10px 12px;margin:6px 0}
.box li{margin:4px 0}
.row{display:grid;grid-template-columns:26px 1fr auto 64px;align-items:center;gap:8px;background:#fff;border-radius:8px;padding:7px 10px;margin:4px 0}
.n{color:#9a8a7a;font-size:12px}.t small{display:block;color:#7a6a5a;font-size:11px}
.pipe{display:flex;gap:3px}.pipe i{width:12px;height:12px;border-radius:50%;background:#e6dccf}
.pipe i.ok{background:#3e9b5f}.pipe i.on{background:#3b6fd1;box-shadow:0 0 0 3px #3b6fd133}
.tag{font-size:11px;text-align:center;border-radius:20px;padding:2px 6px;background:#eee}
.Done .tag{background:#dff1e5;color:#1f6b3a}.Stuck .tag{background:#fbe0dc;color:#a3271a}.Fix .tag{background:#fdebd3;color:#8a5410}
.Review .tag,.Checks .tag,.Build .tag,.Plan .tag{background:#dfe8fb;color:#244f9e}.Legacy .tag{background:#efe7f7;color:#5b3a86}
.Todo{opacity:.6}table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;font-size:12px;margin:4px 0 10px}th,td{text-align:left;padding:5px 8px;border-bottom:1px solid #f0e6da}h3{font-size:13px;margin:14px 0 4px}.mini{display:inline-block;width:60px;height:6px;background:#eee;border-radius:3px;margin-left:6px;vertical-align:middle}.mini i{display:block;height:100%;background:#d08a2b;border-radius:3px}.legend{font-size:12px;color:#7a6a5a}
@media(max-width:560px){.kpis{grid-template-columns:repeat(2,1fr)}.row{grid-template-columns:22px 1fr 60px}.pipe{grid-column:2;}}
</style></head><body><main>
<h1>${esc(domain)} — lesson factory progress</h1><div class="sub">Updated ${at} · this page reloads every 30 s; the factory rewrites it on every state change</div>
<div class="kpis"><div class="kpi g"><b>${done}/${rows.length}</b>complete</div><div class="kpi b"><b>${active.length}</b>in progress</div>
<div class="kpi"><b>${rows.filter((r) => r.legacy).length}</b>of the done were built earlier (left as is)</div><div class="kpi o"><b>${session.invocations ?? 0}/${config.limits.sessionInvocations}</b>agent runs this session</div></div>
<div class="bar">${["Done", "Review", "Fix", "Checks", "Build", "Plan", "Legacy"]
  .map(
    (p, i) =>
      `<i style="width:${(100 * count(p)) / rows.length}%;background:${["#3e9b5f", "#3b6fd1", "#d08a2b", "#6d93e0", "#8fb0ec", "#b9cdf3", "#a98bd0"][i]}"></i>`,
  )
  .join("")}</div>
<p class="legend">Each topic walks: Plan → Build → Checks → Review → Fix (max 2 rounds) → Done. Dots: green = passed, blue ring = current phase.</p>
<h2>Agents working now</h2><div class="box"><ul>${(activity.now ?? []).map((a) => `<li><b>${esc(a.topic)}</b> · ${esc(a.agent)} — ${esc(a.doing)}</li>`).join("") || "<li>none</li>"}</ul></div>
<h2>Stuck / needs you</h2><div class="box"><ul>${(activity.stuck ?? []).map((a) => `<li>${esc(a)}</li>`).join("") || "<li>nothing</li>"}</ul></div>
<h2>Next up</h2><div class="box"><ol>${(activity.next ?? []).map((a) => `<li>${esc(a)}</li>`).join("") || "<li>-</li>"}</ol></div>
${sections
  .map(
    (s) =>
      `<h2>${esc(s)} · ${rows.filter((r) => r.section === s && r.phase === "Done").length}/${rows.filter((r) => r.section === s).length} done</h2>${rows
        .filter((r) => r.section === s)
        .map(card)
        .join("")}`,
  )
  .join("")}
<h2>Where the tokens go</h2>${usageHtml}
</main></body></html>`;
writeFileSync(join(S, "progress.html"), html);
console.log(`progress: ${done}/${rows.length} done, ${active.length} active → dev-ai/state/progress.html, progress.md`);
