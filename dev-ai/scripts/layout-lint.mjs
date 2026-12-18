// Layout lint: the layout rules past UX reviews kept raising, checked from the lesson data — no browser, no screenshots.
// Builders run this instead of taking screenshots; the orchestrator's checks.sh runs it as part of lesson-check.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs dev-ai/scripts/layout-lint.mjs <slug>
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { linkLength, visibleNodes } from "../../src/components/lessons/layout.ts";

const MAX_LABELS = 3; // floating labels per diagram view (flow labels + badges + captions)
const MAX_NODES = 5; // blocks shown in one diagram stage or sim (phone legibility)
const MIN_ARROW = 5; // grid units from block to block: less hides the arrow and what moves along it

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
    const isDiagram = !s.board && !s.sim && !s.exchanges && !s.overview && !s.compare && !s.simChapters;
    const views = [["", s], ...(s.focus ?? []).map((f) => [` focus "${f.label}"`, { ...s, ...f.view }])];
    if (isDiagram)
      for (const [k, v] of views) {
        const seen = new Set(visibleNodes(v));
        for (const f of v.flows ?? []) {
          // the scene draws an arrow only along a link between two blocks on screen, and says nothing when there is none
          const link = L.links.find((l) => (l.a === f.from && l.b === f.to) || (l.a === f.to && l.b === f.from));
          if (!link) p.push(`${at}${k}: no link between "${f.from}" and "${f.to}", so the arrow is not drawn`);
          else if (!seen.has(f.from) || !seen.has(f.to))
            p.push(
              `${at}${k}: "${seen.has(f.from) ? f.to : f.from}" is not shown, so the arrow ${f.from} to ${f.to} is not drawn`,
            );
          else if (linkLength(link, L.nodes, L.links) < MIN_ARROW)
            look.add(`${at}${k}: little room for the arrow ${f.from} to ${f.to} (keep 6 units or more between the blocks)`);
        }
      }
    // isometric blocks of one stage: same row needs >= 5 in (u-v), the row below >= 7 in (u+v) — reported, not failed
    for (const [k, v] of isDiagram ? views : []) {
      const seen = visibleNodes(v);
      const shown = L.nodes.filter((n) => seen.includes(n.id) && !["zone", "ring"].includes(n.shape));
      shown.forEach((a, x) =>
        shown.slice(x + 1).forEach((b) => {
          if (Math.abs(a.u - a.v - (b.u - b.v)) < 5 && Math.abs(a.u + a.v - (b.u + b.v)) < 7)
            look.add(`${at}${k}: blocks "${a.id}" and "${b.id}" are close enough to overlap`);
        }),
      );
    }
    // custom topology pictures: box sizes as in ScalingTopology.tsx
    for (const d of s.exchanges ?? []) {
      const t = d.topology;
      if (!t || typeof t === "string") continue;
      const box = t.nodes.map(([x, y, l, sub]) => {
        const hw = Math.max(44, Math.max(l.length * 7.6, (sub?.length ?? 0) * 6.2) / 2 + 10);
        return { x, y, l, hw, hh: sub ? 21 : 15 };
      });
      for (const b of box)
        if (b.x - b.hw < 0 || b.x + b.hw > (t.width ?? 345) || b.y - b.hh < 0 || b.y + b.hh > (t.height ?? 172))
          look.add(`${at} "${d.name}": box "${b.l}" leaves the canvas`);
      box.forEach((a, x) =>
        box.slice(x + 1).forEach((b) => {
          if (Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh)
            look.add(`${at} "${d.name}": boxes "${a.l}" and "${b.l}" overlap`);
        }),
      );
      // boxes are painted over edge labels, so a label wider than its gap is cut off; same spots as labelAt()
      for (const [f, g, label] of t.edges) {
        const [a, b] = [box[f], box[g]];
        if (!a || !b) continue;
        box.forEach((c, k) => {
          if (k === f || k === g) return;
          for (let q = 0.02; q < 1; q += 0.02)
            if (Math.abs(a.x + (b.x - a.x) * q - c.x) < c.hw && Math.abs(a.y + (b.y - a.y) * q - c.y) < c.hh)
              return look.add(`${at} "${d.name}": the line ${a.l} to ${b.l} runs through "${c.l}"`);
        });
        if (!label) continue;
        const w = label.length * 6;
        let [lx, ly, anchor] = [(a.x + b.x) / 2, (a.y + b.y) / 2 - 6, "middle"];
        if (a.x === b.x) [lx, anchor] = [lx - 8, "end"];
        else if (a.y !== b.y) {
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const [ux, uy] = [(b.x - a.x) / len, (b.y - a.y) / len];
          const flip = Math.sign(ux) === Math.sign(uy) ? 1 : -1;
          const ox = -uy * flip * 9;
          [lx, ly, anchor] = [lx + ox, ly + 10 + ux * flip * 9, ox > 2 ? "start" : ox < -2 ? "end" : "middle"];
        }
        const left = anchor === "middle" ? lx - w / 2 : anchor === "end" ? lx - w : lx;
        const hit = box.find(
          (c) => left < c.x + c.hw - 2 && left + w > c.x - c.hw + 2 && ly - 9 < c.y + c.hh && ly + 2 > c.y - c.hh,
        );
        if (hit) look.add(`${at} "${d.name}": label "${label}" is hidden behind "${hit.l}"`);
        if (left < 0 || left + w > (t.width ?? 345)) look.add(`${at} "${d.name}": label "${label}" leaves the canvas`);
      }
      for (const [f, g] of t.edges) if (!t.nodes[f] || !t.nodes[g]) p.push(`${at} "${d.name}": edge [${f},${g}] has no node`);
    }
    for (const sim of [s.sim, ...(s.simChapters ?? []).map((c) => c.sim)].filter((x) => x?.kind === "trace")) {
      // tape cells are 46px slots (≤3 chars) unless tapeWide; a big mono var value overflows its phone tile when one word is over 10 chars
      if (!sim.tapeWide && sim.frames.some((f) => (f.tape ?? []).some((c) => c.length > 3)))
        p.push(`${at}: trace tape holds words; set tapeWide: true (cells are single-character slots)`);
      for (const v of sim.vars)
        if (!v.text && sim.frames.some((f) => (f.vars[v.id] ?? "").split(/\s+/).some((w) => w.length > 10)))
          p.push(`${at}: trace var "${v.id}" has a word over 10 chars (overflows on phone); set text: true on the var`);
    }
    // an explain card holds about 24 characters per line on a phone; a longer unbroken word runs off the card
    for (const c of s.explain ?? [])
      for (const w of `${c.question ?? ""} ${c.example ?? ""}`.replace(/<[^>]+>/g, " ").split(/[\s\u200b-]+/))
        if (w.length > 24) look.add(`${at}: "${w.slice(0, 30)}" runs off the card on phone (add spaces or a break point)`);
    if (s.sim && (s.sim.nodes?.length ?? 0) > MAX_NODES) look.add(`${at}: sim has ${s.sim.nodes.length} nodes`);
    if (!APPROVED_MODES.has(modeOf(s))) look.add(`${at}: new engine mode ${modeOf(s)}`);
    const b = s.board;
    // guided picks (owner pattern) open on the first option and step with Previous/Next; plain picks start unanswered
    if (b?.mode === "pick" && !b.guided && b.start !== null)
      p.push(`${at}: pick board must start with nothing selected (start: null)`);
    // a 4-column compare table gives about 7 average letters per cell on a phone: a wider word is split mid-word
    const width = (w) => [...w].reduce((t, c) => t + (/[iljtfr.,;'’]/.test(c) ? 0.5 : /[mwMW]/.test(c) ? 1.5 : 1), 0);
    if (b?.mode === "columns" && b.compare && b.columns.length > 3)
      // headings are bold, so they hold a little less
      for (const [c, max] of [...b.cards.map((c) => [c.text, 7.2]), ...b.columns.map((c) => [c.label, 6.6])])
        for (const w of c.split(/[\s-]+/))
          if (width(w) > max)
            look.add(`${at}: "${w}" is split on phone (4 columns hold ~7 letters per word: shorten it or use 3 columns)`);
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
