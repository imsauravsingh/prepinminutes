#!/usr/bin/env node
// MVP tracker: one page with every MVP domain (dev-ai/state/mvp.json), its topic count, lessons ready and status.
// A domain is Done only when every topic in its curriculum has a lesson listed in src/content/lessons/ready.ts.
// Read-only over state; writes dev-ai/state/mvp-progress.html. orch.mjs runs it after every state change.
// Usage: node dev-ai/scripts/mvp-progress.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const S = join(ROOT, "dev-ai/state");
const read = (p, d = null) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : d);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const mvp = read(join(S, "mvp.json"), { domains: [] }).domains;
const readySrc = readFileSync(join(ROOT, "src/content/lessons/ready.ts"), "utf8");
const ready = new Set([...readySrc.matchAll(/^ {2}"([^"]+)",$/gm)].map(([, s]) => s));
const names = Object.fromEntries(
  [...readFileSync(join(ROOT, "src/lib/areaNames.ts"), "utf8").matchAll(/^\s+"?([\w-]+)"?: "([^"]+)",$/gm)].map((m) => [m[1], m[2]]),
);

const rows = mvp.map((slug) => {
  const topics = read(join(S, "curriculum", `${slug}.json`), []);
  const has = (t) => ready.has(t.slug) && existsSync(join(ROOT, "src/content/lessons", slug, `${t.slug}.ts`));
  const done = topics.filter(has).length;
  const status = topics.length && done === topics.length ? "Done" : done ? "In progress" : "Not started";
  const sections = [...new Set(topics.map((t) => t.section))].map((s) => {
    const ts = topics.filter((t) => t.section === s);
    return { name: s, total: ts.length, done: ts.filter(has).length };
  });
  return { slug, name: names[slug] ?? slug, total: topics.length, done, status, sections };
});

const doneDomains = rows.filter((r) => r.status === "Done").length;
const totalTopics = rows.reduce((a, r) => a + r.total, 0);
const doneTopics = rows.reduce((a, r) => a + r.done, 0);
const pct = (d, t) => (t ? Math.round((100 * d) / t) : 0);
const at = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

const row = (r, i) => `<tr class="${r.status.replace(" ", "")}">
<td class="n">${i + 1}</td>
<td><b>${esc(r.name)}</b><small>${esc(r.slug)}</small>
<div class="secs">${r.sections.map((s) => `<span>${esc(s.name)} ${s.done}/${s.total}</span>`).join("")}</div></td>
<td class="num">${r.done}/${r.total}</td>
<td><div class="bar"><i style="width:${pct(r.done, r.total)}%"></i></div><small>${pct(r.done, r.total)}%</small></td>
<td><span class="tag">${r.status}</span></td></tr>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="60">
<title>MVP domains · progress</title><style>
body{font:14px/1.45 system-ui,-apple-system,sans-serif;margin:0;background:#f7efe4;color:#2b2118}
main{max-width:860px;margin:auto;padding:20px 16px 48px}h1{font-size:22px;margin:4px 0}.sub{color:#7a6a5a;font-size:12px}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.kpi{background:#fff;border-radius:10px;padding:10px 12px;border-left:4px solid #3e9b5f}.kpi b{display:block;font-size:22px}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden}th,td{text-align:left;padding:10px;border-bottom:1px solid #f0e6da;vertical-align:top}
th{font-size:12px;color:#7a6a5a;font-weight:600}.n{color:#9a8a7a;width:24px}.num{font-variant-numeric:tabular-nums;white-space:nowrap}
small{display:block;color:#7a6a5a;font-size:11px}.secs{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px}.secs span{font-size:11px;background:#f3ece2;border-radius:10px;padding:1px 7px;color:#5f5244}
.bar{width:120px;height:8px;background:#e6dccf;border-radius:5px;overflow:hidden}.bar i{display:block;height:100%;background:#3b6fd1}
.Done .bar i{background:#3e9b5f}.tag{font-size:12px;border-radius:20px;padding:2px 9px;background:#eee;white-space:nowrap}
.Done .tag{background:#dff1e5;color:#1f6b3a}.Inprogress .tag{background:#dfe8fb;color:#244f9e}.Notstarted{opacity:.7}
@media(max-width:560px){.kpis{grid-template-columns:1fr}.bar{width:70px}}
</style></head><body><main>
<h1>MVP domains · progress</h1>
<div class="sub">Updated ${at}. A domain is Done when every topic has a finished lesson (listed in ready.ts). Domain list: dev-ai/state/mvp.json.</div>
<div class="kpis"><div class="kpi"><b>${doneDomains}/${rows.length}</b>domains done</div><div class="kpi"><b>${doneTopics}/${totalTopics}</b>topics with a lesson</div><div class="kpi"><b>${pct(doneTopics, totalTopics)}%</b>of MVP content</div></div>
<table><thead><tr><th>#</th><th>Domain</th><th>Lessons</th><th>Progress</th><th>Status</th></tr></thead><tbody>
${rows.map(row).join("")}
</tbody></table></main></body></html>`;

writeFileSync(join(S, "mvp-progress.html"), html);
console.log(`mvp: ${doneDomains}/${rows.length} domains done, ${doneTopics}/${totalTopics} topics → dev-ai/state/mvp-progress.html`);
