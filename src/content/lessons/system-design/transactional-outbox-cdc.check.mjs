// Checks for the core-concepts-first Delivery Guarantees (Transactional Outbox & CDC) lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/transactional-outbox-cdc.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { deliveryGuaranteesLesson as L } from "./transactional-outbox-cdc.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "transactional-outbox-cdc.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "transactional-outbox-cdc",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "transactional-outbox-cdc");
  assert.equal(L.title, "Delivery Guarantees");
  assert.equal(L.level, "Advanced");
  assert.equal(L.minutes, 17);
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
      short: "Three Guarantees",
      tag: "PROBLEM",
      kind: "delivery-pillars",
      labels: ["1 · At-Most-Once", "2 · At-Least-Once", "3 · Exactly-Once"],
    },
    {
      short: "Dual-Write Problem",
      tag: "TECHNIQUE",
      kind: "delivery-dualwrite",
      labels: [
        "1 · What",
        "2 · Why & Where",
        "3 · DB OK / Kafka Fail",
        "4 · Kafka OK / DB Fail",
        "5 · Outbox Fix",
        "6 · Relay Flow",
      ],
    },
    {
      short: "Outbox & CDC",
      tag: "TECHNIQUE",
      kind: "delivery-cdc",
      labels: [
        "1 · What & Why",
        "2 · Same ACID TX",
        "3 · Polling Publisher",
        "4 · WAL Tail (CDC)",
        "5 · Debezium Relay",
        "6 · Idempotent Consumer",
        "7 · Dedup Table",
      ],
    },
    {
      short: "Real Patterns",
      tag: "TECHNIQUE",
      kind: "delivery-patterns",
      labels: [
        "1/4 · Outbox + Polling",
        "2/4 · Outbox + CDC",
        "3/4 · Kafka Transactions",
        "4/4 · Idempotency Keys",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "delivery-choose",
      labels: ["Payment Charge", "Analytics Metrics", "Order Confirmation", "Bank Transfer Stream"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "delivery-interview",
      labels: [
        "Full flow",
        "Q1 · Dual-Write Bug",
        "Q2 · Exactly-Once Myth",
        "Q3 · Polling vs CDC",
        "Q4 · Idempotency Key",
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

ok("all required acronyms and full forms are spelled out clearly", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "CDC (Change Data Capture)",
    "WAL (Write-Ahead Log)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "EOS (Exactly-Once Semantics)",
    "2PC (Two-Phase Commit)",
    "TTL (Time To Live)",
    "DB (Database)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "ms (milliseconds)",
    "At-Most-Once",
    "At-Least-Once",
    "Effectively-Once",
    "Debezium",
    "processed_events",
    "Idempotency-Key",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or term: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
