// Checks for the core-concepts-first Gossip & Membership lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/gossip-protocols-membership.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { gossipMembershipLesson as L } from "./gossip-protocols-membership.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "gossip-protocols-membership.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 16 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "gossip-protocols-membership",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "gossip-protocols-membership");
  assert.equal(L.title, "Gossip & Membership");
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
      short: "Core Idea",
      tag: "PROBLEM",
      kind: "gossip-pillars",
      labels: ["1 · Gossip Protocol", "2 · SWIM Membership"],
    },
    {
      short: "Gossip Spread",
      tag: "TECHNIQUE",
      kind: "gossip-epidemic",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Round 1 (1→2)",
        "4 · Round 2 (2→4)",
        "5 · Round 3 (4→8)",
        "6 · Push vs Pull",
        "7 · Log(N) Speed",
      ],
    },
    {
      short: "SWIM Detection",
      tag: "TECHNIQUE",
      kind: "gossip-swim",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Direct Ping",
        "4 · Indirect Ping-Req",
        "5 · Suspect State",
        "6 · Dead Broadcast",
        "7 · Incarnation Fix",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "gossip-systems",
      labels: [
        "1/4 · Cassandra / Scylla",
        "2/4 · Consul (Serf)",
        "3/4 · Dynamo Ring",
        "4/4 · Gossip vs Raft",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "gossip-choose",
      labels: ["1,000-Node Mesh", "Strong Config Lock", "Service Discovery", "Bank Ledger"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "gossip-interview",
      labels: ["Full flow", "Q1 · Convergence", "Q2 · Suspect State", "Q3 · vs Heartbeats", "Q4 · Push vs Pull"],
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

ok("all 29 moments open with a 'Think of it like…' fresher-first analogy before 'what'", () => {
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

ok("required acronyms and illustrative numbers are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "SWIM (Scalable Weakly-consistent Infection-style Process Group Membership)",
    "UDP (User Datagram Protocol)",
    "TCP (Transmission Control Protocol)",
    "ACK (Acknowledgment)",
    "GC (Garbage Collection)",
    "KB (kilobytes)",
    "ms (milliseconds)",
    "CPU (Central Processing Unit)",
    "DNS (Domain Name System)",
    "LAN (Local Area Network)",
    "WAN (Wide Area Network)",
    "AP (Availability + Partition Tolerance)",
    "CP (Consistency + Partition Tolerance)",
    "O(log N)",
    "O(1)",
    "O(N²)",
    "1,000",
    "200 ms",
    "500 ms",
    "k = 3",
    "Push-Pull",
    "Suspect",
    "incarnation",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or illustrative number: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
