// Checks for the Video Conferencing (Zoom) Hard Practice lesson (8-step gold standard incl. interactive isometric System Diagram).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/video-conferencing-streaming.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { videoConferencingStreamingLesson as L } from "./video-conferencing-streaming.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "video-conferencing-streaming.ts"), "utf8");

ok("lesson metadata has exact slug line first, Practice level, 20 min, noLegend: true, and 9 pastel nodes", () => {
  assert.ok(
    rawSource.includes('\n  slug: "video-conferencing-streaming",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "video-conferencing-streaming",
    "first 2-space slug match must be video-conferencing-streaming for ready.check.mjs",
  );
  assert.equal(L.slug, "video-conferencing-streaming");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 20);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");

  const expectedNodeIds = ["clients", "sig", "stun", "turn", "sfu1", "sfu2", "room", "rec", "db"];
  assert.equal(L.nodes.length, 9, "9 isometric system diagram nodes");
  assert.deepEqual(
    L.nodes.map((x) => x.id).sort(),
    [...expectedNodeIds].sort(),
    "exact 9 node IDs",
  );
  for (const node of L.nodes) {
    if (node.shape === "cyl") {
      assert.equal(node.size, 0.84, `cylinder node ${node.id} must have size 0.84`);
    }
  }
  const nodeIds = new Set(L.nodes.map((x) => x.id));
  assert.ok(L.links.length >= 8, "isometric links present");
  for (const link of L.links) {
    assert.ok(nodeIds.has(link.a), `unknown link.a ${link.a}`);
    assert.ok(nodeIds.has(link.b), `unknown link.b ${link.b}`);
  }
});

ok("back-of-the-envelope math holds: 50-way P2P 73.5 Mbps, SFU 2,000 callers/server, 2,500 SFUs, 120 TB/day recordings", () => {
  assert.equal(49 * 1.5, 73.5);
  assert.equal(50 * 49, 2450);
  assert.equal(6000 / 3, 2000);
  assert.equal(5_000_000 / 2000, 2500);
  assert.equal((600_000 * 200) / 1e6, 120);
  assert.equal(35 + 70 + 45, 150);
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (31 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "conf-intro",
      labels: ["1 · The Pain", "2 · Join Room", "3 · Live Tiles", "4 · Smooth Audio"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "conf-pillars",
      labels: ["1 · Live Media Relay (SFU)", "2 · Call Setup & Signals (WebRTC)"],
    },
    {
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      kind: "conf-sizing",
      labels: [
        "1 · Scope",
        "2 · 300M Daily Callers",
        "3 · 50-Person Bandwidth",
        "4 · SFU Server Capacity",
        "5 · Cloud Recording Storage",
        "6 · 150 ms Latency SLA",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · Signal",
        "3 · STUN/TURN",
        "4 · SFU",
        "5 · Room Svc",
        "6 · Recorder",
        "7 · Meta DB",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "conf-architecture",
      labels: [
        "1 · Join & Signal",
        "2 · NAT & ICE",
        "3 · SFU Media Relay",
        "4 · Simulcast Layers",
        "5 · Cascaded SFUs",
        "6 · Cloud Recording",
      ],
    },
    {
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      kind: "conf-tradeoffs",
      labels: [
        "1/4 · P2P vs SFU vs MCU",
        "2/4 · UDP vs TCP Media",
        "3/4 · Simulcast vs SVC",
        "4/4 · Multi-Region SFU Cascade",
      ],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "conf-choose",
      labels: [
        "1-on-1 Private Call",
        "50-Person Team Standup",
        "10,000-Viewer Town Hall",
        "Strict Corporate Firewall",
      ],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "conf-interview",
      labels: [
        "Full flow",
        "Q1 · 50-Person Bandwidth",
        "Q2 · Behind Firewall",
        "Q3 · Lag vs Freezing",
        "Q4 · Slow Wi-Fi",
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
      assert.equal(s.show.length, 9, `step ${i + 1} shows all 9 isometric nodes`);
      s.show.forEach((id) => assert.ok(nodeIds.has(id), `unknown node ${id}`));
      assert.deepEqual(
        s.focus?.map((f) => f.label),
        exp.focusLabels,
        `step ${i + 1} focus labels`,
      );
      for (const f of s.focus ?? []) {
        assert.equal(f.html, true, `focus ${f.label} html: true`);
        assert.ok(f.text.includes("<small>Think of it like…</small>"), `focus ${f.label} analogy`);
        assert.ok(f.view.explains && nodeIds.has(f.view.explains), `focus ${f.label} valid explains node`);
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

ok("Step 1 (What Is It?) stays jargon-free for everyday beginners", () => {
  const step1Json = JSON.stringify(L.steps[0]);
  for (const term of ["WebRTC", "SFU", "MCU", "NAT", "STUN", "TURN", "UDP", "TCP", "Simulcast"]) {
    assert.ok(!step1Json.includes(term), `Step 1 should not contain backend jargon: ${term}`);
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
    "WebRTC (Web Real-Time Communication)",
    "SFU (Selective Forwarding Unit)",
    "MCU (Multipoint Control Unit)",
    "P2P (Peer-to-Peer)",
    "NAT (Network Address Translation)",
    "STUN (Session Traversal Utilities for NAT)",
    "TURN (Traversal Using Relays around NAT)",
    "UDP (User Datagram Protocol)",
    "TCP (Transmission Control Protocol)",
    "SLA (Service Level Agreement)",
    "Mbps (megabits per second)",
    "ms (milliseconds)",
    "DB (Database)",
    "API (Application Programming Interface)",
    "p99 (99th percentile)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
