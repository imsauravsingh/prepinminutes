// Checks for the Notification System Practice lesson (8-step gold standard incl. What Is It? + interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/notification-platform.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { notificationPlatformLesson as L } from "./notification-platform.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "notification-platform.ts"), "utf8");

const VALID_COLORS = new Set(["crowd", "lb", "server", "cache", "db", "dns", "cdn"]);
const VALID_ICONS = new Set(["users", "route", "server", "key", "db", "layers", "globe"]);

ok("lesson metadata has exact 2-space slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "notification-platform",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "notification-platform",
    "first 2-space slug match must be notification-platform",
  );
  assert.equal(L.slug, "notification-platform");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("isometric System Diagram nodes, links, tokens, icons, and explains IDs are valid", () => {
  const expectedIds = ["services", "api", "prefs", "db", "qpush", "qsms", "qemail", "wpush", "wsms", "wemail"];
  assert.deepEqual(
    L.nodes.map((node) => node.id),
    expectedIds,
    "10 isometric notification system nodes in expected order",
  );
  const nodeIds = new Set(expectedIds);
  for (const node of L.nodes) {
    assert.ok(VALID_COLORS.has(node.color), `invalid color token "${node.color}" on ${node.id}`);
    if (node.icon) assert.ok(VALID_ICONS.has(node.icon), `invalid icon "${node.icon}" on ${node.id}`);
    if (node.captionIcon) assert.ok(VALID_ICONS.has(node.captionIcon), `invalid captionIcon "${node.captionIcon}" on ${node.id}`);
  }
  assert.ok(L.links.length >= 9, "expected at least 9 isometric links");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a "${link.a}"`);
    assert.ok(nodeIds.has(link.b), `unknown link.b "${link.b}"`);
  }

  const diagramStep = L.steps[3];
  assert.equal(diagramStep.short, "System Diagram");
  assert.equal(diagramStep.zoom, 0.78);
  assert.equal(diagramStep.autoPlay, true);
  assert.equal(diagramStep.promoteFocus, true);
  assert.ok(nodeIds.has(diagramStep.explains), `invalid step explains "${diagramStep.explains}"`);
  for (const f of diagramStep.focus ?? []) {
    assert.ok(nodeIds.has(f.view.explains), `invalid focus explains "${f.view.explains}" on ${f.label}`);
    for (const id of f.view.show ?? []) {
      assert.ok(nodeIds.has(id), `unknown focus node "${id}" on ${f.label}`);
    }
    for (const flow of f.view.flows ?? []) {
      assert.ok(nodeIds.has(flow.from), `unknown flow.from "${flow.from}" on ${f.label}`);
      assert.ok(nodeIds.has(flow.to), `unknown flow.to "${flow.to}" on ${f.label}`);
    }
  }
});

ok("8 core-concepts-first steps with 31 scene moments + 7 System Diagram focus views", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "notif-intro",
      labels: ["1 · The Pain", "2 · Pick Event", "3 · Right Alert", "4 · Tap & Act"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "notif-pillars",
      labels: ["1 · Ingest & Fan-Out", "2 · Multi-Channel Delivery"],
    },
    {
      short: "Scope & Channels",
      tag: "TECHNIQUE",
      kind: "notif-sizing",
      labels: [
        "1 · Scope & SLAs",
        "2 · 10M Push/day",
        "3 · 1M SMS · 5M Email",
        "4 · Peak Bursts",
        "5 · Priority Tiers",
        "6 · Opt-Out & Prefs",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · API", "3 · Prefs", "4 · Queues", "5 · Workers", "6 · Log DB", "7 · Retry"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "notif-architecture",
      labels: [
        "1 · Direct Call",
        "2 · Prefs & Dedup",
        "3 · Channel Queues",
        "4 · Worker Pools",
        "5 · Retries & DLQ",
        "6 · Log & Receipts",
      ],
    },
    {
      short: "Reliability & Spam",
      tag: "TECHNIQUE",
      kind: "notif-tradeoffs",
      labels: ["1/4 · Exactly-Once Myth", "2/4 · Priority Isolation", "3/4 · Rate Limits & Caps", "4/4 · Failover & DLQ"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "notif-choose",
      labels: ["OTP / Login Code", "Flash Sale Promo", "Order & Shipping", "Urgent Fraud Alert"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "notif-interview",
      labels: ["Full flow", "Q1 · No Duplicates", "Q2 · Provider Down", "Q3 · OTP First", "Q4 · Stop Spam"],
    },
  ];

  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.text.includes('data-kind="bad"'), `focus ${f.label} includes Drawback / Trade-off card`);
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
    "API (Application Programming Interface)",
    "SMS (Short Message Service)",
    "OTP (One-Time Password)",
    "DLQ (Dead Letter Queue)",
    "TTL (Time To Live)",
    "QPS (Queries Per Second)",
    "SLA (Service Level Agreement)",
    "DB (Database)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "APNs (Apple Push Notification service)",
    "FCM (Firebase Cloud Messaging)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
    "p99 (99th percentile)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
