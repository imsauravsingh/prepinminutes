// Checks for the upgraded Client–Server & the Request Lifecycle lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/client-server-request-lifecycle.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { clientServerLesson as L, WHERE_CARDS } from "./client-server-request-lifecycle.ts";
import { timing } from "../../../components/lessons/rules/client-server.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "client-server-request-lifecycle.ts"), "utf8");
const sceneSource = readFileSync(join(__dirname, "../../../components/workflow/ClientServerScene.tsx"), "utf8");

const combos = [];
for (const far of [false, true])
  for (const reuse of [false, true]) for (const cache of [false, true]) combos.push({ far, reuse, cache });

ok("preserved timing() math matches lesson scenarios (95 ms, 485 ms, 165 ms, 86 ms)", () => {
  assert.equal(timing({}).total, 95);
  assert.equal(timing({ far: true }).total, 485);
  assert.equal(timing({ far: true, reuse: true }).total, 165);
  assert.equal(timing({ cache: true }).total, 86);
});

ok("distance never helps; reuse and cache never hurt", () => {
  for (const v of combos) {
    assert.ok(timing({ ...v, far: true }).total >= timing({ ...v, far: false }).total);
    assert.ok(timing({ ...v, reuse: true }).total <= timing({ ...v, reuse: false }).total);
    assert.ok(timing({ ...v, cache: true }).total <= timing({ ...v, cache: false }).total);
  }
});

ok("preserved WHERE_CARDS export stays intact with reasons", () => {
  assert.equal(WHERE_CARDS.length, 8);
  for (const c of WHERE_CARDS) {
    assert.ok(c.col === "client" || c.col === "server", c.id);
    assert.ok(c.why && c.why.length > 10, c.id);
  }
});

ok("lesson metadata has exact slug line, title, Beginner level, 15 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "client-server-request-lifecycle",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "client-server-request-lifecycle");
  assert.equal(L.title, "Client–Server & the Request Lifecycle");
  assert.equal(L.level, "Beginner");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.equal(L.nodes.length, 5);
  assert.equal(L.links.length, 4);
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("7 core-concepts-first steps with restored Step 2 isometric System Diagram + 25 scene moments + 6 focus views", () => {
  assert.equal(L.steps.length, 7);
  // Verify Step 2 restored isometric System Diagram
  const diag = L.steps[1];
  assert.equal(diag.short, "System Diagram");
  assert.equal(diag.tag, "TECHNIQUE");
  assert.equal(diag.promoteFocus, true);
  assert.deepEqual(diag.show, ["client", "dns", "server", "cache", "db"]);
  assert.equal(diag.focus?.length, 6);
  assert.equal(diag.focus?.[0].label, "1 · Full Diagram");
  assert.ok(diag.flowOverview, "step 2 flowOverview present");
  for (const [fi, f] of (diag.focus ?? []).entries()) {
    assert.equal(f.html, true, `step 2 focus ${fi + 1} html: true`);
    assert.ok(f.view.explains, `step 2 focus ${fi + 1} explains target`);
    assert.ok(f.text.includes("<small>Think of it like…</small>"), `step 2 focus ${fi + 1} analogy`);
    assert.ok(!f.text.includes("`"), `step 2 focus ${fi + 1} no backticks`);
  }

  const expected = [
    {
      idx: 0,
      short: "Client vs Server",
      tag: "PROBLEM",
      kind: "cs-pillars",
      labels: ["1 · Client", "2 · Server"],
    },
    {
      idx: 2,
      short: "Request Lifecycle",
      tag: "TECHNIQUE",
      kind: "cs-lifecycle",
      labels: ["1 · Type URL", "2 · Find IP", "3 · Connect", "4 · Send Request", "5 · Build Reply", "6 · Draw Page"],
    },
    {
      idx: 3,
      short: "Where Time Goes",
      tag: "TECHNIQUE",
      kind: "cs-latency",
      labels: ["1 · Nearby (95 ms)", "2 · Far Away (485 ms)", "3 · Reuse Pipe (165 ms)", "4 · Cached (86 ms)"],
    },
    {
      idx: 4,
      short: "Client & Push",
      tag: "TECHNIQUE",
      kind: "cs-thin-thick",
      labels: ["1 · Thin Client", "2 · Thick Client", "3 · Pull", "4 · Push"],
    },
    {
      idx: 5,
      short: "Choose",
      tag: "SOLUTION",
      kind: "cs-choose",
      labels: ["1 · Simple Blog", "2 · Live Chat", "3 · Offline Maps", "4 · Bank Ledger"],
    },
    {
      idx: 6,
      short: "Interview",
      tag: "RECAP",
      kind: "cs-interview",
      labels: ["Full flow", "Q1 · Lifecycle", "Q2 · Latency", "Q3 · Thin vs Thick", "Q4 · Pull vs Push"],
    },
  ];

  let totalMoments = 0;
  for (const exp of expected) {
    const s = L.steps[exp.idx];
    assert.equal(s.short, exp.short, `step ${exp.idx + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${exp.idx + 1} tag`);
    assert.deepEqual(s.show, [], `step ${exp.idx + 1} show`);
    assert.deepEqual(s.metrics, {}, `step ${exp.idx + 1} metrics`);
    assert.equal(s.scene?.kind, exp.kind, `step ${exp.idx + 1} scene.kind`);
    assert.equal(s.scene?.fill, true, `step ${exp.idx + 1} fill`);
    assert.equal(s.scene?.expand, true, `step ${exp.idx + 1} expand`);
    assert.equal(s.scene?.promoteMoment, true, `step ${exp.idx + 1} promoteMoment`);
    const labels = s.scene?.moments?.map((m) => m.label) ?? [];
    assert.deepEqual(labels, exp.labels, `step ${exp.idx + 1} moment labels`);
    totalMoments += labels.length;
  }
  assert.equal(totalMoments, 25);
});

ok("Steps 2–5 include flowOverview with chain strips and >= 4 items", () => {
  for (const idx of [1, 2, 3, 4]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo, `step ${idx + 1} flowOverview present`);
    assert.ok(Array.isArray(fo.chain) && fo.chain.length >= 4, `step ${idx + 1} chain >= 4`);
    assert.ok(Array.isArray(fo.items) && fo.items.length >= 4, `step ${idx + 1} items >= 4`);
  }
});

ok("fresher-first copy hygiene: rpPill + rpFlow + Think of it like..., full forms, valid tones, zero 3D jargon or backticks", () => {
  const validTones = new Set(["ok", "bad", "warn", "info"]);
  let allHtml = "";

  for (const [si, st] of L.steps.entries()) {
    for (const [mi, m] of (st.scene?.moments ?? []).entries()) {
      assert.equal(m.html, true, `step ${si + 1} moment ${mi + 1} html: true`);
      assert.ok(m.text.startsWith('<span class="rp-pill"'), `step ${si + 1} moment ${mi + 1} starts with rpPill`);
      assert.ok(m.text.includes('class="rp-flow"'), `step ${si + 1} moment ${mi + 1} has rpFlow`);
      assert.ok(m.text.includes("<small>Think of it like…</small>"), `step ${si + 1} moment ${mi + 1} has Think of it like…`);
      assert.ok(!m.text.includes("`"), `step ${si + 1} moment ${mi + 1} has no literal backticks`);
      assert.ok(!/\b3D\b/.test(m.text), `step ${si + 1} moment ${mi + 1} has no 3D jargon`);

      for (const match of m.text.matchAll(/class="rp-pill" data-tone="([^"]+)"/g)) {
        assert.ok(validTones.has(match[1]), `step ${si + 1} moment ${mi + 1} invalid rpPill tone: ${match[1]}`);
      }
      allHtml += "\n" + m.text;
    }
  }

  for (const fullForm of [
    "URL (Uniform Resource Locator)",
    "IP (Internet Protocol)",
    "DNS (Domain Name System)",
    "TLS (Transport Layer Security)",
    "HTTP (Hypertext Transfer Protocol)",
    "TCP (Transmission Control Protocol)",
    "CDN (Content Delivery Network)",
  ]) {
    assert.ok(allHtml.includes(fullForm), `lesson HTML includes full form: ${fullForm}`);
    assert.ok(sceneSource.includes(fullForm), `scene TSX includes full form: ${fullForm}`);
  }
  assert.ok(!/\b3D\b/.test(sceneSource), "scene TSX has zero 3D jargon");
});

ok("all 6 scene components are exported and learned only grows to the end", () => {
  for (const comp of [
    "CsPillarsScene",
    "CsLifecycleScene",
    "CsLatencyScene",
    "CsThinThickScene",
    "CsChooseScene",
    "CsInterviewScene",
  ]) {
    assert.ok(sceneSource.includes(`export function ${comp}`), `exports ${comp}`);
  }

  let last = 0;
  for (const st of L.steps) {
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});

console.log(`${n} checks passed`);
