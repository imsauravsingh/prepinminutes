// Checks for the core-concepts-first Encryption & Key Management lesson (6-step gold standard).
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/encryption-data-security.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { encryptionLesson as L } from "./encryption-data-security.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "encryption-data-security.ts"), "utf8");

ok("lesson metadata has exact slug line, title, Advanced level, 17 min, and noLegend: true", () => {
  assert.ok(rawSource.includes('\n  slug: "encryption-data-security",\n'), "exact 2-space indent slug line required");
  assert.equal(L.slug, "encryption-data-security");
  assert.equal(L.title, "Encryption & Key Management");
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
      short: "Three Layers",
      tag: "PROBLEM",
      kind: "crypto-pillars",
      labels: ["1 · In Transit (TLS)", "2 · At Rest (AES)", "3 · Key Vault (KMS)"],
    },
    {
      short: "Envelope Enc",
      tag: "TECHNIQUE",
      kind: "crypto-envelope",
      labels: [
        "1 · What",
        "2 · Why",
        "3 · Make DEK",
        "4 · Encrypt Data",
        "5 · Wrap w/ KEK",
        "6 · Store Bundle",
        "7 · Decrypt",
      ],
    },
    {
      short: "Rotation & Hash",
      tag: "TECHNIQUE",
      kind: "crypto-rotation",
      labels: [
        "1 · Why Rotate",
        "2 · KEK Rotate",
        "3 · Re-Wrap DEKs",
        "4 · Key Compromise",
        "5 · Field Encrypt",
        "6 · Hashing vs Enc",
      ],
    },
    {
      short: "Real Tools",
      tag: "TECHNIQUE",
      kind: "crypto-systems",
      labels: [
        "1/4 · Symmetric (AES)",
        "2/4 · Asymmetric (RSA)",
        "3/4 · Cloud KMS / HSM",
        "4/4 · Secrets Manager",
      ],
    },
    {
      short: "Choose",
      tag: "SOLUTION",
      kind: "crypto-choose",
      labels: ["User Passwords", "S3 File Backups", "Card / SSN Column", "API Service Mesh"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "crypto-interview",
      labels: [
        "Full flow",
        "Q1 · Envelope Enc",
        "Q2 · Hash vs Enc",
        "Q3 · Rotate No-Down",
        "Q4 · Zero-Knowledge",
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
    assert.equal(L.steps[idx].flowOverview?.buttonLabel, "View full flow", `step ${idx + 1} buttonLabel`);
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
    "TLS (Transport Layer Security)",
    "AES (Advanced Encryption Standard)",
    "KMS (Key Management Service)",
    "HSM (Hardware Security Module)",
    "DEK (Data Encryption Key)",
    "KEK (Key Encryption Key)",
    "RSA (Rivest–Shamir–Adleman)",
    "mTLS (Mutual Transport Layer Security)",
    "SSN (Social Security Number)",
    "PII (Personally Identifiable Information)",
    "TB (terabytes)",
    "ms (milliseconds)",
    "GCM (Galois/Counter Mode)",
    "IAM (Identity and Access Management)",
    "API (Application Programming Interface)",
    "DB (database)",
    "S3 (Simple Storage Service)",
    "HMAC (Hash-based Message Authentication Code)",
    "Argon2id",
    "bcrypt",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form or term: ${phrase}`);
  }
});

console.log(`\n${n} checks passed.`);
