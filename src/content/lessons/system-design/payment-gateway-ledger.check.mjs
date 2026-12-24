// Checks for the Payment Gateway & Double-Entry Ledger (Stripe / PayPal) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/payment-gateway-ledger.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { paymentGatewayLedgerLesson as L } from "./payment-gateway-ledger.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "payment-gateway-ledger.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "payment-gateway-ledger",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "payment-gateway-ledger",
    "first 2-space slug match must be payment-gateway-ledger for ready.check.mjs",
  );
  assert.equal(L.slug, "payment-gateway-ledger");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    ["buyer", "lb", "api", "idem", "psp", "bank", "ledger", "queue", "recon"],
    "exact 9 isometric system diagram nodes",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size: 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 8, "system diagram links present");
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
      kind: "pay-intro",
      labels: ["1 · The Pain", "2 · Click Pay", "3 · Double-Check Safe", "4 · Balanced Receipt"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "pay-pillars",
      labels: ["1 · Safe Charge (Idempotency)", "2 · Double-Entry Ledger (Audit)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "pay-sizing",
      labels: [
        "1 · Scope & SLA",
        "2 · Payment QPS",
        "3 · Peak Holiday Burst",
        "4 · Ledger Storage (TB)",
        "5 · Idempotency Store (GB)",
        "6 · Reconciliation Math",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Pay API",
        "3 · Idempotency",
        "4 · PSP",
        "5 · Ledger DB",
        "6 · Queue",
        "7 · Reconcile",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "pay-architecture",
      labels: [
        "1 · PCI Tokenize",
        "2 · Idempotency Key",
        "3 · Call PSP & Bank",
        "4 · Double-Entry Commit",
        "5 · Outbox & Webhooks",
        "6 · Nightly Reconcile",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "pay-tradeoffs",
      labels: [
        "1/4 · Sync vs Async Pay",
        "2/4 · SQL vs NoSQL Ledger",
        "3/4 · Single vs Multi-PSP",
        "4/4 · Ledger Sharding",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "pay-choose",
      labels: [
        "E-Commerce Checkout",
        "Marketplace Split Payout",
        "SaaS Recurring Billing",
        "Global Multi-Currency",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "pay-interview",
      labels: [
        "Full flow",
        "Q1 · Double Charge",
        "Q2 · Crash Mid-Pay",
        "Q3 · Money Doesn't Match",
        "Q4 · Bank Timeout",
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
      assert.ok(s.explains && nodeIds.has(s.explains), `step ${i + 1} explains valid node`);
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains`);
        f.view.show?.forEach((id) => assert.ok(nodeIds.has(id), `unknown focus node ${id}`));
        for (const fl of f.view.flows ?? []) {
          assert.ok(nodeIds.has(fl.from), `unknown flow from ${fl.from} in ${f.label}`);
          assert.ok(nodeIds.has(fl.to), `unknown flow to ${fl.to} in ${f.label}`);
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
    "PSP (Payment Service Provider)",
    "PCI (Payment Card Industry)",
    "DSS (Data Security Standard)",
    "ACID (Atomicity, Consistency, Isolation, Durability)",
    "SQL (Structured Query Language)",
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
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
