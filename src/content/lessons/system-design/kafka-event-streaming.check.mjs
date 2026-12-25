// Checks for the core-concepts-first Kafka & Event Streaming lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/kafka-event-streaming.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { kafkaStreamingLesson as L } from "./kafka-event-streaming.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "kafka-event-streaming.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "kafka-event-streaming",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "kafka-event-streaming");
  assert.equal(L.title, "Kafka & Event Streaming");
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
      short: "Core Concepts",
      tag: "PROBLEM",
      kind: "kafka-pillars",
      labels: ["1 · Topics & Partitions", "2 · Consumer Groups", "3 · Brokers & Replication"],
    },
    {
      short: "Append-Only Log",
      tag: "TECHNIQUE",
      kind: "kafka-log",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · Partitions",
        "4 · Offset Pointer",
        "5 · Retention & Replay",
        "6 · Key Ordering",
        "7 · Hot Partition",
      ],
    },
    {
      short: "Consumer Groups",
      tag: "TECHNIQUE",
      kind: "kafka-consumers",
      labels: [
        "1 · What & Why",
        "2 · 1-to-1 Partition Rule",
        "3 · Parallel Scaling",
        "4 · Idle Consumer Trap",
        "5 · Rebalance Storm",
        "6 · Offset Commit",
      ],
    },
    {
      short: "Replication & Acks",
      tag: "TECHNIQUE",
      kind: "kafka-durability",
      labels: [
        "1/4 · acks=0 (Fire & Forget)",
        "2/4 · acks=1 (Leader Only)",
        "3/4 · acks=all + ISR",
        "4/4 · KRaft & Zero-Copy",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "kafka-choose",
      labels: [
        "Clickstream Analytics",
        "Order Event Bus",
        "Simple Background Email",
        "Live Replay / Audit",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "kafka-interview",
      labels: [
        "Full flow",
        "Q1 · vs RabbitMQ",
        "Q2 · Scale Consumers",
        "Q3 · Zero Data Loss",
        "Q4 · Message Ordering",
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

ok("required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "ISR (In-Sync Replicas)",
    "KRaft (Kafka Raft Metadata Mode)",
    "OS (Operating System)",
    "DMA (Direct Memory Access)",
    "DLQ (Dead Letter Queue)",
    "FIFO (First In, First Out)",
    "MB (megabytes)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "DB (database)",
    "CPU (Central Processing Unit)",
    "RAM (Random Access Memory)",
    "NIC (Network Interface Card)",
    "API (Application Programming Interface)",
    "acks=0",
    "acks=1",
    "acks=all",
    "min.insync.replicas=2",
    "RF=3",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or term: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
