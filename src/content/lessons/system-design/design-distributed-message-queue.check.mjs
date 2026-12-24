// Checks for the Distributed Message Queue Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/design-distributed-message-queue.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { distributedMessageQueueLesson as L } from "./design-distributed-message-queue.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "design-distributed-message-queue.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "design-distributed-message-queue",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "design-distributed-message-queue",
    "first 2-space slug match must be design-distributed-message-queue for ready.check.mjs",
  );
  assert.equal(L.slug, "design-distributed-message-queue");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    ["producers", "lb", "coord", "broker1", "broker2", "disk", "group", "dlq", "metrics"],
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size: 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 9, "system diagram links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link source ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link target ${link.b}`);
  }
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "dmq-intro",
      labels: ["1 · The Pain", "2 · Drop Order In", "3 · Wait Safely", "4 · Worker Finishes"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "dmq-pillars",
      labels: ["1 · Append-Only Log (Brokers)", "2 · Consumer Groups (Partitions)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "dmq-sizing",
      labels: [
        "1 · Scope & API",
        "2 · 1M Msgs/s Traffic",
        "3 · 600 TB Log Storage",
        "4 · Partition & Broker Count",
        "5 · Page Cache & Zero-Copy",
        "6 · Latency & Durability SLA",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · Leader", "3 · Follower", "4 · Coord", "5 · Log Disk", "6 · Consumers", "7 · DLQ"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "dmq-architecture",
      labels: [
        "1 · Partitioning & Key Routing",
        "2 · Append-Only WAL Segments",
        "3 · Leader & ISR Replication",
        "4 · Pull Consumers & Offsets",
        "5 · Retries & Dead-Letter Queue",
        "6 · Backpressure & Retention TTL",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "dmq-tradeoffs",
      labels: [
        "1/4 · Push vs Pull Delivery",
        "2/4 · At-Least-Once vs Exactly-Once",
        "3/4 · acks=1 vs acks=all (ISR)",
        "4/4 · Kafka Log vs RabbitMQ Queue",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "dmq-choose",
      labels: [
        "E-Commerce Order Pipeline",
        "Clickstream & Log Analytics",
        "Payment Ledger & Transfers",
        "Background Email & Webhooks",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "dmq-interview",
      labels: ["Full flow", "Q1 · Broker Crashes", "Q2 · Slow Consumer", "Q3 · Keep Order", "Q4 · Duplicate Msg"],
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
      assert.equal(s.show.length, 9, `step ${i + 1} shows all 9 isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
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
    "DLQ (Dead-Letter Queue)",
    "RPC (Remote Procedure Call)",
    "ISR (In-Sync Replicas)",
    "WAL (Write-Ahead Log)",
    "TTL (Time To Live)",
    "QPS (Queries Per Second)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "PB (petabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

ok("sizing math invariants hold (1M msgs/s = 1 GB/s, 7d raw ~605 TB, 3x ~1.8 PB, 60 brokers)", () => {
  const bytesPerSec = 1_000_000 * 1_000;
  assert.equal(bytesPerSec / 1e9, 1, "1M msgs/s × 1 KB = 1 GB/s");
  const tbPerDay = (bytesPerSec * 86_400) / 1e12;
  assert.ok(Math.abs(tbPerDay - 86.4) < 0.01, "86.4 TB/day");
  const tb7dRaw = tbPerDay * 7;
  assert.ok(Math.abs(tb7dRaw - 604.8) < 0.1, "~605 TB raw over 7 days");
  const pb3x = (tb7dRaw * 3) / 1000;
  assert.ok(Math.abs(pb3x - 1.8144) < 0.01, "~1.8 PB with 3x replication");
  assert.equal(Math.round((pb3x * 1000) / 30), 60, "~60 brokers at 30 TB each");
});

console.log(`${n} checks passed`);
