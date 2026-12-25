// Checks for the core-concepts-first Disaster Recovery (RPO, RTO & DR Tiers) lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/disaster-recovery-rpo-rto.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { disasterRecoveryLesson as L } from "./disaster-recovery-rpo-rto.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "disaster-recovery-rpo-rto.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 16 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "disaster-recovery-rpo-rto",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "disaster-recovery-rpo-rto");
  assert.equal(L.title, "Disaster Recovery");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 16);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.nodes, []);
  assert.deepEqual(L.links, []);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("6 core-concepts-first steps with exact shorts, tags, scene kinds, and 29 moment labels", () => {
  assert.equal(L.steps.length, 6);
  const expected = [
    {
      short: "RPO vs RTO",
      tag: "PROBLEM",
      kind: "dr-pillars",
      labels: ["1 · RPO (Data Loss)", "2 · RTO (Downtime)"],
    },
    {
      short: "Timelines & PITR",
      tag: "TECHNIQUE",
      kind: "dr-metrics",
      labels: [
        "1 · What",
        "2 · Why",
        "3 · RPO Timeline",
        "4 · RTO Timeline",
        "5 · PITR Logs",
        "6 · 3-2-1 Backups",
        "7 · Cost Curve",
      ],
    },
    {
      short: "4 DR Tiers",
      tag: "TECHNIQUE",
      kind: "dr-tiers",
      labels: [
        "1 · 4 DR Tiers",
        "2 · Backup/Restore",
        "3 · Pilot Light",
        "4 · Warm Standby",
        "5 · Multi-Site",
        "6 · Ransomware",
        "7 · Restore Test",
      ],
    },
    {
      short: "Tier Matrix",
      tag: "TECHNIQUE",
      kind: "dr-drills",
      labels: [
        "1/4 · Backup/Restore",
        "2/4 · Pilot Light",
        "3/4 · Warm Standby",
        "4/4 · Multi-Site Active",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "dr-choose",
      labels: ["Internal Wiki", "E-Commerce Store", "Global Payments", "Medical Records"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "dr-interview",
      labels: ["Full flow", "Q1 · RPO vs RTO", "Q2 · Backup Untested", "Q3 · Ransomware", "Q4 · Game Day"],
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    assert.equal(s.scene?.kind, exp.kind, `step ${i + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${i + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${i + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${i + 1} promoteMoment`);
    assert.deepEqual(
      s.scene?.moments?.map((m) => m.label),
      exp.labels,
      `step ${i + 1} moment labels`,
    );
  });
});

ok("Steps 2–4 include flowOverview with chain strips and >=4 items", () => {
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
    assert.ok((L.steps[idx].flowOverview?.chain?.length ?? 0) >= 4, `step ${idx + 1} flowOverview chain`);
    assert.ok((L.steps[idx].flowOverview?.items?.length ?? 0) >= 4, `step ${idx + 1} flowOverview items`);
  }
});

ok("all 29 moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 29, "total moment count across 6 steps");
});

ok("clean copy hygiene: no '3D' jargon, no literal backticks in HTML, valid rpPill tones only, empty show/metrics", () => {
  const fullJson = JSON.stringify(L);
  assert.ok(!/\b3D\b/.test(fullJson), "found '3D' meta-jargon");
  assert.ok(!/class="rp-pill" data-tone="(?!ok|bad|warn|info)/.test(fullJson), "found invalid rpPill tone");
  for (const s of L.steps) {
    assert.deepEqual(s.show, [], `${s.short} show should be []`);
    assert.deepEqual(s.metrics, {}, `${s.short} metrics should be {}`);
    assert.ok(s.text.length >= 1 && s.text.length <= 4, s.short);
    for (const m of s.scene?.moments ?? []) {
      assert.ok(!m.text.includes("`"), `literal backtick found in ${s.short} / ${m.label}`);
    }
  }
});

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "DR (Disaster Recovery)",
    "RPO (Recovery Point Objective)",
    "RTO (Recovery Time Objective)",
    "PITR (Point-In-Time Recovery)",
    "WAL (Write-Ahead Log)",
    "WORM (Write Once, Read Many)",
    "SLA (Service Level Agreement)",
    "DNS (Domain Name System)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "IaC (Infrastructure as Code)",
    "HA (High Availability)",
    "3-2-1",
    "Game Day",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or concept: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
