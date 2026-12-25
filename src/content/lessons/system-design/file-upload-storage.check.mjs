// Checks for the File Upload Service Practice lesson (8-step gold standard incl. Step 1 What Is It? and interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/file-upload-storage.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fileUploadStorageLesson as L } from "./file-upload-storage.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "file-upload-storage.ts"), "utf8");

const VALID_COLORS = new Set(["crowd", "lb", "server", "cache", "db", "dns", "cdn"]);
const VALID_ICONS = new Set(["users", "route", "server", "key", "db", "layers", "globe"]);

ok("lesson metadata has exact slug line first, Practice level, 18 min, noLegend: true, and 9 valid isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "file-upload-storage",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "file-upload-storage",
    "first 2-space slug match must be file-upload-storage",
  );
  assert.equal(L.slug, "file-upload-storage");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["client", "cdn", "api", "meta", "s3", "queue", "scan", "thumb", "notify"];
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  for (const id of expectedNodeIds) {
    assert.ok(nodeIds.has(id), `missing node ${id}`);
  }
  for (const node of L.nodes) {
    assert.ok(VALID_COLORS.has(node.color), `invalid color token on ${node.id}: ${node.color}`);
    if (node.icon) assert.ok(VALID_ICONS.has(node.icon), `invalid icon on ${node.id}: ${node.icon}`);
    if (node.captionIcon) assert.ok(VALID_ICONS.has(node.captionIcon), `invalid captionIcon on ${node.id}: ${node.captionIcon}`);
  }
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("8 core-concepts-first steps with Step 1 What Is It? and interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "upl-intro",
      labels: ["1 · The Pain", "2 · Pick a File", "3 · Smart Upload", "4 · Ready & Share"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "upl-pillars",
      labels: ["1 · Control Plane (Ticket)", "2 · Data Plane (Bytes)"],
    },
    {
      short: "Scope & Chunks",
      tag: "TECHNIQUE",
      kind: "upl-sizing",
      labels: [
        "1 · Scope",
        "2 · Why Skip App",
        "3 · Presigned URL",
        "4 · Multipart Chunks",
        "5 · Resume & Checksum",
        "6 · Async Workers",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Upload API",
        "3 · Meta DB",
        "4 · Object Store",
        "5 · Queue",
        "6 · Scan/Resize",
        "7 · CDN",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "upl-architecture",
      labels: [
        "1 · Naive Proxy",
        "2 · Presigned Pass",
        "3 · Multipart 5 MB",
        "4 · Resume Check",
        "5 · Virus & Thumb",
        "6 · CDN Serve",
      ],
    },
    {
      short: "Safety & Cost",
      tag: "TECHNIQUE",
      kind: "upl-tradeoffs",
      labels: [
        "1 · Small vs Huge",
        "2 · Orphan Cleanup",
        "3 · Security Checks",
        "4 · Storage Tiers",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "upl-choose",
      labels: [
        "1 · Profile Avatar",
        "2 · 10 GB Video",
        "3 · Medical PDF",
        "4 · Mobile Drop-Out",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "upl-interview",
      labels: [
        "Full flow",
        "Q1 · Presigned URL",
        "Q2 · Network Drops",
        "Q3 · Virus Safety",
        "Q4 · Orphan Files",
      ],
    },
  ];

  const nodeIds = new Set(L.nodes.map((x) => x.id));
  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.equal(s.promoteFocus, true, `step ${i + 1} promoteFocus`);
      assert.equal(s.autoPlay, true, `step ${i + 1} autoPlay`);
      assert.equal(s.zoom, 0.78, `step ${i + 1} zoom`);
      assert.ok(s.explains && nodeIds.has(s.explains), `step ${i + 1} valid explains node`);
      assert.ok(s.show.length > 0, `step ${i + 1} shows isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains node`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
        for (const fl of f.view.flows ?? []) {
          assert.ok(nodeIds.has(fl.from), `unknown flow.from ${fl.from} in ${f.label}`);
          assert.ok(nodeIds.has(fl.to), `unknown flow.to ${fl.to} in ${f.label}`);
        }
      }
    } else {
      assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
      assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
      assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
      assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
      assert.deepEqual(
        s.scene?.moments?.map((m) => m.label),
        exp.labels,
        `step ${i + 1} moment labels`,
      );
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
    "URL (Uniform Resource Locator)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "CDN (Content Delivery Network)",
    "DB (Database)",
    "TTL (Time To Live)",
    "SHA (Secure Hash Algorithm)",
    "PDF (Portable Document Format)",
    "MIME (Multipurpose Internet Mail Extensions)",
    "IAM (Identity and Access Management)",
    "SLA (Service Level Agreement)",
    "MB (megabytes)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "p99 (99th percentile)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
