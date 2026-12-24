// Checks for the Search Autocomplete (Typeahead) Practice lesson (8-step gold standard incl. interactive Step 1 + isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/search-autocomplete-typeahead.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { searchAutocompleteLesson as L } from "./search-autocomplete-typeahead.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "search-autocomplete-typeahead.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "search-autocomplete-typeahead",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "search-autocomplete-typeahead",
    "first 2-space slug match must be search-autocomplete-typeahead for ready.check.mjs",
  );
  assert.equal(L.slug, "search-autocomplete-typeahead");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  assert.ok(L.links.length >= 9, "isometric system diagram links present");
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("nodes, links, and focus explains IDs use valid tokens, icons, and existing node IDs", () => {
  const validColors = new Set(["crowd", "cdn", "lb", "server", "cache", "dns", "db"]);
  const validIcons = new Set(["users", "globe", "route", "server", "key", "layers", "db"]);
  const expectedIds = ["users", "cdn", "lb", "api", "trie", "logs", "kafka", "agg", "db"];
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    expectedIds,
    "exact 9 expected node IDs",
  );
  const nodeIds = new Set(expectedIds);
  for (const node of L.nodes) {
    assert.ok(validColors.has(node.color), `invalid color token on ${node.id}: ${node.color}`);
    if (node.icon) assert.ok(validIcons.has(node.icon), `invalid icon on ${node.id}: ${node.icon}`);
    if (node.captionIcon) assert.ok(validIcons.has(node.captionIcon), `invalid captionIcon on ${node.id}: ${node.captionIcon}`);
  }
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a: ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b: ${link.b}`);
  }
  const diagramStep = L.steps[3];
  assert.equal(diagramStep.explains, "trie");
  assert.equal(diagramStep.zoom, 0.78);
  assert.equal(diagramStep.autoPlay, true);
  assert.equal(diagramStep.promoteFocus, true);
  assert.deepEqual(diagramStep.badges, { trie: { text: "< 50 ms · RAM", tone: "good", icon: "key" } });
  for (const fl of diagramStep.flows ?? []) {
    assert.ok(nodeIds.has(fl.from), `unknown flow.from: ${fl.from}`);
    assert.ok(nodeIds.has(fl.to), `unknown flow.to: ${fl.to}`);
  }
  for (const f of diagramStep.focus ?? []) {
    assert.ok(nodeIds.has(f.view.explains), `unknown focus explains: ${f.view.explains}`);
    for (const id of f.view.show ?? []) assert.ok(nodeIds.has(id), `unknown focus show node: ${id}`);
    for (const fl of f.view.flows ?? []) {
      assert.ok(nodeIds.has(fl.from), `unknown focus flow.from: ${fl.from}`);
      assert.ok(nodeIds.has(fl.to), `unknown focus flow.to: ${fl.to}`);
    }
    for (const id of Object.keys(f.view.captions ?? {})) {
      assert.ok(nodeIds.has(id), `unknown focus caption node: ${id}`);
    }
  }
});

ok("8 core-concepts-first steps with interactive What Is It? + System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "auto-intro",
      count: 4,
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "auto-pillars",
      count: 2,
    },
    {
      short: "Scope & Trie",
      tag: "TECHNIQUE",
      kind: "auto-sizing",
      count: 6,
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · CDN", "3 · App", "4 · Trie", "5 · Logs", "6 · Aggregator", "7 · DB"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "auto-architecture",
      count: 6,
    },
    {
      short: "Freshness & Scale",
      tag: "TECHNIQUE",
      kind: "auto-tradeoffs",
      count: 4,
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "auto-choose",
      count: 4,
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "auto-interview",
      count: 5,
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.equal(s.promoteFocus, true, `step ${i + 1} promoteFocus`);
      assert.equal(s.show.length, 9, `step ${i + 1} shows all 9 isometric nodes`);
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        const tipIdx = f.text.indexOf("<small>Think of it like…</small>");
        const whatIdx = f.text.indexOf('data-kind="what"');
        assert.ok(whatIdx === -1 || tipIdx < whatIdx, `focus ${f.label} analogy must appear before 'what' card`);
      }
    } else {
      assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
      assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
      assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
      assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
      assert.equal(s.scene?.moments?.length, exp.count, `step ${i + 1} moment count`);
    }
  });
});

ok("Steps 3–6 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [2, 3, 4, 5]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 31 scene moments open with a 'Think of it like…' fresher-first analogy", () => {
  let count = 0;
  for (const s of L.steps) {
    for (const m of s.scene?.moments ?? []) {
      count++;
      assert.equal(m.html, true, `${s.short} / ${m.label} html: true`);
      assert.ok(
        m.text.includes("<small>Think of it like…</small>"),
        `missing Think of it like… analogy in ${s.short} / ${m.label}`,
      );
      const tipIdx = m.text.indexOf("<small>Think of it like…</small>");
      const whatIdx = m.text.indexOf('data-kind="what"');
      assert.ok(whatIdx === -1 || tipIdx < whatIdx, `analogy must appear before 'what' card in ${s.short} / ${m.label}`);
    }
  }
  assert.equal(count, 31, "total scene moment count across 7 bespoke steps");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    if (!s.focus) assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
    for (const f of s.focus ?? []) {
      assert.ok(!f.text.includes("`"), `literal backtick found in focus ${f.label}`);
    }
  }
});

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "QPS (Queries Per Second)",
    "SLA (Service Level Agreement)",
    "CDN (Content Delivery Network)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "p99 (99th percentile)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
    "LRU (Least Recently Used)",
    "SPOF (Single Point of Failure)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
