// Checks for the Webhook Delivery Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/design-webhook-delivery.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { webhookDeliveryLesson as L } from "./design-webhook-delivery.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "design-webhook-delivery.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "design-webhook-delivery",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "design-webhook-delivery",
    "first 2-space slug match must be design-webhook-delivery",
  );
  assert.equal(L.slug, "design-webhook-delivery");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 5, "learn bullets present");

  const expectedNodeIds = ["events", "api", "subs", "queue", "worker", "signer", "retry", "dlq", "logs"];
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    expectedNodeIds,
    "exact 9 isometric node ids",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder ${node.id} must have size: 0.84`);
    }
  }
  const nodeIds = new Set(expectedNodeIds);
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "whk-intro",
      labels: ["1 · The Pain", "2 · Payment Happens", "3 · Auto-POST Sent", "4 · Retry & Verify"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "whk-pillars",
      labels: ["1 · Reliable Delivery (Queue & Retry)", "2 · Security & Verify (HMAC + Dedup)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "whk-sizing",
      labels: [
        "1 · Scope",
        "2 · 10K Avg · 50K Peak",
        "3 · 5 TB Logs",
        "4 · Worker Pool",
        "5 · HMAC Signing",
        "6 · Backoff Math",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Event API",
        "3 · Subs DB",
        "4 · Queue",
        "5 · Signer",
        "6 · Retry",
        "7 · DLQ",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "whk-architecture",
      labels: [
        "1 · Direct Call",
        "2 · Durable Queue",
        "3 · HMAC + SSRF",
        "4 · Exp Backoff",
        "5 · Circuit Breaker",
        "6 · DLQ & Replay",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "whk-tradeoffs",
      labels: ["1/4 · At-Least-Once", "2/4 · Per-Tenant Queues", "3/4 · Strict Ordering", "4/4 · Replay & Audit"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "whk-choose",
      labels: ["Payment Alerts", "High-Volume SaaS", "Multi-Tenant Isolation", "Strict Security"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "whk-interview",
      labels: [
        "Full flow",
        "Q1 · Partner Down",
        "Q2 · Duplicate Event",
        "Q3 · Fake Request",
        "Q4 · Slow Endpoint",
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} explains valid node`);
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

ok("all 31 scene moments open with a 'Think of it like…' fresher-first analogy before 'what'", () => {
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
    "HMAC (Hash-based Message Authentication Code)",
    "SHA-256 (Secure Hash Algorithm 256-bit)",
    "SSRF (Server-Side Request Forgery)",
    "DLQ (Dead Letter Queue)",
    "TLS (Transport Layer Security)",
    "API (Application Programming Interface)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "TTL (Time To Live)",
    "QPS (Queries Per Second)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SPOF (Single Point of Failure)",
    "SaaS (Software as a Service)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
