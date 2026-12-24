// Checks for the Chat (WhatsApp / Slack) Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/realtime-chat-messaging.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { realtimeChatMessagingLesson as L } from "./realtime-chat-messaging.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "realtime-chat-messaging.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 18 min, noLegend: true, and 9 isometric nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "realtime-chat-messaging",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "realtime-chat-messaging",
    "first 2-space slug match must be realtime-chat-messaging",
  );
  assert.equal(L.slug, "realtime-chat-messaging");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["users", "lb", "ws1", "ws2", "chat", "presence", "db", "queue", "push"];
  assert.deepEqual(
    L.nodes.map((x) => x.id),
    expectedNodeIds,
    "exact 9 isometric system diagram nodes",
  );
  const validColors = new Set(["crowd", "lb", "server", "cache", "db", "dns", "cdn"]);
  const validIcons = new Set(["users", "route", "server", "key", "db", "layers", "globe"]);
  for (const node of L.nodes) {
    assert.ok(validColors.has(node.color), `valid color token on ${node.id}: ${node.color}`);
    if (node.icon) assert.ok(validIcons.has(node.icon), `valid icon on ${node.id}: ${node.icon}`);
    if (node.captionIcon) assert.ok(validIcons.has(node.captionIcon), `valid captionIcon on ${node.id}: ${node.captionIcon}`);
    if (node.shape === "cyl") assert.equal(node.size, 0.84, `cylinder ${node.id} must have size 0.84`);
  }
  const idSet = new Set(expectedNodeIds);
  assert.ok(L.links.length >= 8, "links connect the diagram");
  for (const link of L.links) {
    assert.ok(idSet.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(idSet.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "chat-intro",
      labels: ["1 · The Pain", "2 · Type & Send", "3 · Live Delivery", "4 · Read Receipts"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "chat-pillars",
      labels: ["1 · Live Socket (Online)", "2 · Inbox Store (Offline)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "chat-sizing",
      labels: [
        "1 · Scope & SLAs",
        "2 · 50M DAU · 10M Live",
        "3 · 58K Msg/s · 200K Peak",
        "4 · 180 TB Storage",
        "5 · Gateway RAM Math",
        "6 · Ordering IDs",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: ["1 · Map", "2 · Gateway", "3 · Chat Svc", "4 · Presence", "5 · Msg DB", "6 · Queue", "7 · Push"],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "chat-architecture",
      labels: [
        "1 · HTTP Polling",
        "2 · WebSocket Gateways",
        "3 · Session Routing",
        "4 · Durable Msg DB",
        "5 · Offline & Push",
        "6 · Presence & Heartbeat",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "chat-tradeoffs",
      labels: [
        "1/4 · WebSocket vs SSE",
        "2/4 · Message Ordering",
        "3/4 · Group Fan-Out",
        "4/4 · Presence & Receipts",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "chat-choose",
      labels: ["1:1 Private Chat", "Small Team Group", "Mega Channel (100K)", "Flaky Mobile Network"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "chat-interview",
      labels: ["Full flow", "Q1 · Offline Users", "Q2 · Message Order", "Q3 · 10M Sockets", "Q4 · Group Fan-Out"],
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
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.text.includes('data-kind="bad"'), `focus ${f.label} includes Drawback / Trade-off`);
        assert.equal(f.view.badges, undefined, `focus ${f.label} uses captions instead of overlapping badges`);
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

ok("back-of-the-envelope sizing math is accurate", () => {
  const dailyMsgs = 50e6 * 100; // 5B msgs/day
  const avgQps = dailyMsgs / 86400; // ~57,870 QPS
  assert.ok(Math.abs(avgQps - 58000) < 500, `avg QPS ~58K (got ${avgQps})`);
  const yearlyTb = (dailyMsgs * 100 * 365) / 1e12; // 182.5 TB
  assert.ok(Math.abs(yearlyTb - 180) < 5, `yearly raw storage ~180 TB (got ${yearlyTb})`);
  const socketRamGb = (10e6 * 20e3) / 1e9; // 200 GB
  assert.equal(socketRamGb, 200, "10M sockets × 20 KB = 200 GB RAM");
  assert.equal(10e6 / 50e3, 200, "10M sockets / 50K per box = 200 gateways");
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
    "DAU (Daily Active Users)",
    "QPS (Queries Per Second)",
    "TCP (Transmission Control Protocol)",
    "TLS (Transport Layer Security)",
    "HTTP (Hypertext Transfer Protocol)",
    "JSON (JavaScript Object Notation)",
    "RAM (Random Access Memory)",
    "DB (Database)",
    "SLA (Service Level Agreement)",
    "TTL (Time To Live)",
    "APNs (Apple Push Notification service)",
    "FCM (Firebase Cloud Messaging)",
    "SPOF (Single Point of Failure)",
    "HA (High Availability)",
    "p99 (99th percentile)",
    "GB (gigabytes)",
    "TB (terabytes)",
    "ms (milliseconds)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
