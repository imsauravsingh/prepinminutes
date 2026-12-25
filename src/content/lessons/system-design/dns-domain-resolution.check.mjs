// Checks for the DNS & Domain Resolution lesson (white-stage comic-bubble gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/dns-domain-resolution.check.mjs
import assert from "node:assert/strict";
import { dnsLesson as L, FIX_CARDS } from "./dns-domain-resolution.ts";
import { lookup } from "../../../components/lessons/rules/dns.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

ok("lesson metadata matches contract", () => {
  assert.equal(L.slug, "dns-domain-resolution");
  assert.equal(L.title, "DNS & Domain Resolution");
  assert.equal(L.level, "Beginner");
  assert.equal(L.minutes, 15);
  assert.equal(L.noLegend, true);
  assert.deepEqual(L.metricsSpec, []);
  assert.equal(L.steps.length, 7);
});

ok("lookup() math invariants hold (100ms cold / 4 queries, 10ms resolver, 0ms browser, 24 auth/day at 3600s)", () => {
  assert.equal(lookup({}).ms, 100);
  assert.equal(lookup({}).queries, 4);
  assert.equal(lookup({ resolver: true }).ms, 10);
  assert.equal(lookup({ browser: true }).ms, 0);
  assert.equal(lookup({ ttl: 3600 }).authPerDay, 24);
  const xs = [60, 300, 3600, 86400].map((ttl) => lookup({ ttl }).authPerDay);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] <= xs[i - 1]);
});

ok("preserved FIX_CARDS export stays intact with reasons", () => {
  assert.equal(FIX_CARDS.length, 7);
  for (const c of FIX_CARDS) {
    assert.ok(c.col === "dns" || c.col === "lb", c.id);
    assert.ok(c.why && c.why.length > 10, c.id);
  }
});

ok("7 bespoke white-stage steps with restored Step 2 isometric System Diagram, 24 moments, and 6 focus views", () => {
  assert.equal(L.steps.length, 7);
  assert.equal(L.nodes.length, 6);
  assert.equal(L.links.length, 5);
  const diag = L.steps[1];
  assert.equal(diag.short, "System Diagram");
  assert.equal(diag.tag, "TECHNIQUE");
  assert.equal(diag.promoteFocus, true);
  assert.deepEqual(diag.show, ["browser", "resolver", "root", "tld", "auth", "server"]);
  assert.equal(diag.focus?.length, 6);
  assert.equal(diag.focus?.[0].label, "1 · Full Diagram");
  assert.ok(diag.flowOverview, "step 2 flowOverview present");
  for (const [fi, f] of (diag.focus ?? []).entries()) {
    assert.equal(f.html, true, `step 2 focus ${fi + 1} html: true`);
    assert.ok(f.view.explains, `step 2 focus ${fi + 1} explains target`);
    assert.ok(f.text.includes("Think of it like"), `step 2 focus ${fi + 1} analogy`);
    assert.ok(!f.text.includes("`"), `step 2 focus ${fi + 1} no backticks`);
  }

  const expected = [
    { idx: 0, short: "Two Ideas", tag: "PROBLEM", kind: "dns-pillars", count: 2 },
    { idx: 2, short: "The Lookup", tag: "TECHNIQUE", kind: "dns-lookup", count: 5 },
    { idx: 3, short: "Caching & TTL", tag: "TECHNIQUE", kind: "dns-ttl", count: 4 },
    { idx: 4, short: "Records & Failover", tag: "TECHNIQUE", kind: "dns-records", count: 4 },
    { idx: 5, short: "Choose", tag: "SOLUTION", kind: "dns-choose", count: 4 },
    { idx: 6, short: "Interview", tag: "RECAP", kind: "dns-interview", count: 5 },
  ];
  let totalMoments = 0;
  for (const exp of expected) {
    const st = L.steps[exp.idx];
    assert.equal(st.short, exp.short, `step ${exp.idx + 1} short`);
    assert.equal(st.tag, exp.tag, `step ${exp.idx + 1} tag`);
    assert.deepEqual(st.show, [], `step ${exp.idx + 1} show`);
    assert.deepEqual(st.metrics, {}, `step ${exp.idx + 1} metrics`);
    assert.ok(st.scene, `step ${exp.idx + 1} scene`);
    assert.equal(st.scene.kind, exp.kind, `step ${exp.idx + 1} scene.kind`);
    assert.equal(st.scene.promoteMoment, true, `step ${exp.idx + 1} promoteMoment`);
    assert.equal(st.scene.moments.length, exp.count, `step ${exp.idx + 1} moments.length`);
    totalMoments += st.scene.moments.length;
  }
  assert.equal(totalMoments, 24);
});

ok("Steps 2-5 include flowOverview with chain and >= 4 items", () => {
  for (const idx of [1, 2, 3, 4]) {
    const fo = L.steps[idx].flowOverview;
    assert.ok(fo, `step ${idx + 1} flowOverview`);
    assert.ok(Array.isArray(fo.chain) && fo.chain.length >= 4, `step ${idx + 1} chain`);
    assert.ok(fo.items.length >= 4, `step ${idx + 1} items`);
  }
});

ok("every moment opens with rp-pill, rp-flow, Think of it like..., html: true, valid tones, zero backticks, zero 3D jargon", () => {
  const validTones = new Set(["ok", "bad", "warn", "info"]);
  for (const [si, st] of L.steps.entries()) {
    for (const [mi, m] of (st.scene?.moments ?? []).entries()) {
      const ctx = `step ${si + 1} moment ${mi + 1} (${m.label})`;
      assert.equal(m.html, true, `${ctx} missing html: true`);
      assert.ok(m.text.includes('class="rp-pill"'), `${ctx} missing rp-pill`);
      assert.ok(m.text.includes('class="rp-flow"'), `${ctx} missing rp-flow`);
      assert.ok(m.text.includes("Think of it like"), `${ctx} missing analogy`);
      assert.ok(!m.text.includes("`"), `${ctx} has literal backtick`);
      assert.ok(!/\b3D\b/.test(m.text), `${ctx} has 3D jargon`);
      for (const match of m.text.matchAll(/data-tone="([^"]+)"/g)) {
        assert.ok(validTones.has(match[1]), `${ctx} invalid rp-pill tone "${match[1]}"`);
      }
    }
  }
});

ok("learned grows monotonically to L.learn.length", () => {
  let last = 0;
  for (const st of L.steps) {
    assert.ok(st.learned >= last && st.learned <= L.learn.length);
    last = st.learned;
  }
  assert.equal(last, L.learn.length);
});

console.log(`${n} checks passed`);
