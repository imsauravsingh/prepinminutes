// Layout lint: the layout rules past UX reviews kept raising, checked from the lesson data — no browser, no screenshots.
// Builders run this instead of taking screenshots; the orchestrator's checks.sh runs it as part of lesson-check.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs dev-ai/scripts/layout-lint.mjs <slug>
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const MAX_LABELS = 3; // floating labels per diagram view (flow labels + badges + captions)
const MAX_NODES = 5; // blocks shown in one diagram stage or sim (phone legibility)

const labels = (v) =>
  (v.flows ?? []).filter((f) => f.label).length + Object.keys(v.badges ?? {}).length + Object.keys(v.captions ?? {}).length;

// FAIL = a rule every lesson must meet. LOOK = crowded-risk steps: not a failure, but the UX reviewer must look at
// exactly these steps (phone shot) — so the review covers the risky steps, not every screenshot.
// Engine modes already used in completed, UX-approved lessons. A step using anything else is new: the UX reviewer must see it.
const APPROVED_MODES = new Set([
  "diagram",
  "focus",
  "tryit",
  "board:columns",
  "board:sort",
  "board:pick",
  "board:flip",
  "board:brief",
  "prepsim:trace",
  "prepsim:live",
]);
const modeOf = (s) =>
  s.board ? `board:${s.board.mode}` : s.sim ? `prepsim:${s.sim.kind}` : s.config ? "tryit" : s.focus ? "focus" : "diagram";

export function lintLayout(L) {
  const p = [];
  const look = new Set();
  const ids = new Set(L.nodes.map((n) => n.id));
  L.steps.forEach((s, i) => {
    const at = `step ${i + 1} (${s.short})`;
    if (s.callout) p.push(`${at}: has a callout — callouts cover nodes; put the point in the text or a badge`);
    for (const id of s.show ?? []) if (!ids.has(id)) p.push(`${at}: shows unknown node "${id}"`);
    if (!s.board && !s.sim) {
      if ((s.show ?? []).length > MAX_NODES) look.add(`${at}: ${s.show.length} nodes in one stage`);
      for (const [k, v] of [["step", s], ...(s.focus ?? []).map((f) => [`focus "${f.label}"`, { ...s, ...f.view }])])
        if (labels(v) > MAX_LABELS) look.add(`${at} ${k}: ${labels(v)} labels`);
    }
    // a focus view inherits step-level state: a node ghosted at step level stays ghosted unless the view resets it
    // (a ghost the view sets itself is deliberate, e.g. a copy being rebuilt)
    for (const f of s.focus ?? []) {
      const st = { ...(s.state ?? {}), ...(f.view?.state ?? {}) };
      const used = new Set((f.view?.flows ?? []).flatMap((x) => [x.from, x.to]).concat(Object.keys(f.view?.badges ?? {})));
      for (const id of used)
        if (st[id] === "ghost" && !(id in (f.view?.state ?? {})))
          p.push(`${at} focus "${f.label}": node "${id}" has flows/badges but is ghost (set state.${id} in the view)`);
    }
    if (s.sim?.kind === "trace") {
      // tape cells are 46px slots (≤3 chars) unless tapeWide; a big mono var value overflows its phone tile when one word is over 10 chars
      const sim = s.sim;
      if (!sim.tapeWide && sim.frames.some((f) => (f.tape ?? []).some((c) => c.length > 3)))
        p.push(`${at}: trace tape holds words; set tapeWide: true (cells are single-character slots)`);
      for (const v of sim.vars)
        if (!v.text && sim.frames.some((f) => (f.vars[v.id] ?? "").split(/\s+/).some((w) => w.length > 10)))
          p.push(`${at}: trace var "${v.id}" has a word over 10 chars (overflows on phone); set text: true on the var`);
    }
    if (s.sim && (s.sim.nodes?.length ?? 0) > MAX_NODES) look.add(`${at}: sim has ${s.sim.nodes.length} nodes`);
    if (!APPROVED_MODES.has(modeOf(s))) look.add(`${at}: new engine mode ${modeOf(s)}`);
    const b = s.board;
    // guided picks (owner pattern) open on the first option and step with Previous/Next; plain picks start unanswered
    if (b?.mode === "pick" && !b.guided && b.start !== null) p.push(`${at}: pick board must start with nothing selected (start: null)`);
    if (b?.mode === "sort" && b.cards.some((c) => !c.col)) p.push(`${at}: every sort card needs its right column (col)`);
    if (b?.mode === "sort" && b.cards.some((c) => !c.why)) p.push(`${at}: every sort card needs a reason (why)`);
    if (b?.mode === "flip" && b.cards.some((c) => !c.back)) p.push(`${at}: every flip card needs a back`);
    if (s.text.join(" ").length > 900) look.add(`${at}: ${s.text.join(" ").length} chars of text`);
  });
  return { fail: p, look: [...look] };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  // the lesson file is src/content/lessons/<domain>/<slug>.ts (or its own path); its exported lesson has steps + nodes
  const slug = process.argv[2];
  const root = "src/content/lessons";
  const file = existsSync(slug)
    ? slug
    : readdirSync(root)
        .map((d) => join(root, d, `${slug}.ts`))
        .find(existsSync);
  const mod = file ? await import(pathToFileURL(file).href) : {};
  const L = Object.values(mod).find((v) => v && Array.isArray(v.steps) && Array.isArray(v.nodes));
  if (!L) {
    console.error(`layout-lint: no lesson registered for "${slug}"`);
    process.exit(2);
  }
  const { fail: p, look } = lintLayout(L);
  for (const x of p) console.log("FAIL -", x);
  for (const x of look) console.log("LOOK -", x);
  console.log(p.length ? `layout-lint: ${p.length} problem(s)` : `layout-lint: ok (${L.steps.length} steps)`);
  process.exit(p.length ? 1 : 0);
}
