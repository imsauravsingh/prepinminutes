// Checks for the core-concepts-first Threat Modeling lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/threat-modeling-defense.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { threatModelingLesson as L } from "./threat-modeling-defense.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "threat-modeling-defense.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "threat-modeling-defense",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(L.slug, "threat-modeling-defense");
  assert.equal(L.title, "Threat Modeling");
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
      short: "Core Approach",
      tag: "PROBLEM",
      kind: "threat-pillars",
      labels: ["1 · STRIDE Threats", "2 · Defense in Depth"],
    },
    {
      short: "STRIDE Model",
      tag: "TECHNIQUE",
      kind: "threat-stride",
      labels: [
        "1 · What",
        "2 · Spoofing",
        "3 · Tampering",
        "4 · Repudiation",
        "5 · Info Leak",
        "6 · Denial (DoS)",
        "7 · Priv Escalate",
      ],
    },
    {
      short: "Defense Layers",
      tag: "TECHNIQUE",
      kind: "threat-layers",
      labels: [
        "1 · Why Layers",
        "2 · Edge WAF/DDoS",
        "3 · Gateway Auth",
        "4 · Input & SQLi",
        "5 · Least Priv",
        "6 · SSRF Egress",
        "7 · Audit & Alert",
      ],
    },
    {
      short: "Top Attacks",
      tag: "TECHNIQUE",
      kind: "threat-systems",
      labels: ["1/4 · SQLi / XSS", "2/4 · SSRF / IDOR", "3/4 · CSRF / Replay", "4/4 · Supply Chain"],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "threat-choose",
      labels: ["Public Signup API", "Webhook Fetcher", "Admin Billing Tool", "Partner File Upload"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "threat-interview",
      labels: ["Full flow", "Q1 · STRIDE DFD", "Q2 · Stop SSRF", "Q3 · Zero Trust", "Q4 · Blast Radius"],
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
  assert.deepEqual(L.steps[1].flowOverview?.chain, [
    "Draw DFD",
    "Mark trust boundaries",
    "Walk S-T-R-I-D-E",
    "Rank risk & impact",
    "Map concrete controls",
  ]);
  assert.deepEqual(L.steps[2].flowOverview?.chain, [
    "Edge WAF/DDoS",
    "Gateway Auth",
    "Input & SQLi",
    "Least Priv IAM",
    "SSRF Egress",
    "Audit & Alert",
  ]);
  assert.deepEqual(L.steps[3].flowOverview?.chain, [
    "Stop SQLi / XSS",
    "Stop SSRF / IDOR",
    "Stop CSRF / Replay",
    "Lock Supply Chain",
  ]);
  for (const idx of [1, 2, 3]) {
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow");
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

ok("all required security acronyms are spelled out in full", () => {
  const fullJson = JSON.stringify(L);
  const requiredPhrases = [
    "STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)",
    "DFD (Data Flow Diagram)",
    "WAF (Web Application Firewall)",
    "DDoS (Distributed Denial of Service)",
    "SQLi (SQL Injection)",
    "XSS (Cross-Site Scripting)",
    "SSRF (Server-Side Request Forgery)",
    "IDOR (Insecure Direct Object Reference)",
    "CSRF (Cross-Site Request Forgery)",
    "RBAC (Role-Based Access Control)",
    "IAM (Identity and Access Management)",
    "TLS (Transport Layer Security)",
    "mTLS (Mutual Transport Layer Security)",
    "JWT (JSON Web Token)",
    "MFA (Multi-Factor Authentication)",
    "HMAC (Hash-based Message Authentication Code)",
    "CSP (Content Security Policy)",
    "SBOM (Software Bill of Materials)",
    "SIEM (Security Information and Event Management)",
    "IMDS (Instance Metadata Service)",
    "CIDR (Classless Inter-Domain Routing)",
    "VPC (Virtual Private Cloud)",
    "169.254.169.254",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or detail: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
