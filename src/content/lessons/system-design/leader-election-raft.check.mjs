// Checks for the core-concepts-first Leader Election & Raft lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/leader-election-raft.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { leaderElectionRaftLesson as L } from "./leader-election-raft.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "leader-election-raft.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "leader-election-raft",\n'), "exact 2-space indent slug line required by ready.check.mjs");
  assert.equal(L.slug, "leader-election-raft");
  assert.equal(L.title, "Leader Election & Raft");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 18);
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
      short: "Two Jobs",
      tag: "PROBLEM",
      kind: "raft-pillars",
      labels: ["1 · Leader Election", "2 · Log Replication"],
    },
    {
      short: "Election Flow",
      tag: "TECHNIQUE",
      kind: "raft-election",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · 3 Roles",
        "4 · Timeout 150ms",
        "5 · Term++ Vote",
        "6 · Majority 3/5",
        "7 · Split Vote",
      ],
    },
    {
      short: "Log Replication",
      tag: "TECHNIQUE",
      kind: "raft-replication",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Append Log",
        "4 · Majority Ack",
        "5 · Commit Index",
        "6 · Apply & Reply",
        "7 · Partition Safe",
      ],
    },
    {
      short: "Real Systems",
      tag: "TECHNIQUE",
      kind: "raft-systems",
      labels: [
        "1/4 · etcd (Kubernetes)",
        "2/4 · Consul / Kafka KRaft",
        "3/4 · CockroachDB / TiKV",
        "4/4 · Raft vs Paxos",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "raft-choose",
      labels: [
        "Cluster Config Store",
        "Distributed SQL Shard",
        "Stateless Web Fleet",
        "50-Node Global Sync",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "raft-interview",
      labels: [
        "Full flow",
        "Q1 · Split Vote Fix",
        "Q2 · Why Odd Nodes?",
        "Q3 · Stale Leader",
        "Q4 · Raft vs Paxos",
      ],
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

ok("every required acronym full form and core Raft concept is spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "RPC (Remote Procedure Call)",
    "KRaft (Kafka Raft Metadata Mode)",
    "WAL (Write-Ahead Log)",
    "FSM (Finite State Machine)",
    "SQL (Structured Query Language)",
    "DB (Database)",
    "KV (Key-Value)",
    "RTT (Round-Trip Time)",
    "ms (milliseconds)",
    "ACK (Acknowledgment)",
    "CP (Consistency + Partition Tolerance)",
    "CAP (Consistency, Availability, Partition Tolerance)",
    "CPU (Central Processing Unit)",
    "HTTP (Hypertext Transfer Protocol)",
    "Multi-Raft",
    "ReadIndex",
    "AppendEntries",
    "RequestVote",
    "150",
    "300",
    "3/5",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or Raft term: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
