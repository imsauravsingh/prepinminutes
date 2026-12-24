// Checks for the URL Shortener (TinyURL) Practice lesson (7-step gold standard incl. interactive isometric System Diagram) and its PrepSim specs.
// Run: node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/url-shortener.check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  urlShortenerLesson as L,
  URL_SHORTENER_DEMO as DEMO,
  BASE62_SIM,
  CACHE_SIM,
  WHATIF_SIM,
} from "./url-shortener.ts";
import { validateSim } from "../../../components/sim/validate.ts";

let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(join(__dirname, "url-shortener.ts"), "utf8");

const A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const b62 = (x) => {
  let s = "";
  do {
    s = A[x % 62] + s;
    x = Math.floor(x / 62);
  } while (x > 0);
  return s;
};

/* ---------- Preserved PrepSim & math assertions ---------- */

ok("every PrepSim spec in the lesson and demo is valid", () => {
  for (const s of [BASE62_SIM, CACHE_SIM, WHATIF_SIM]) assert.deepEqual(validateSim(s), [], s.title);
  for (const st of [...L.steps, ...DEMO.steps]) if (st.sim) assert.deepEqual(validateSim(st.sim), []);
});

ok("base62 frames match real encoding", () => {
  assert.equal(b62(11157), "2TX");
  assert.equal(b62(11158), "2TY");
  assert.equal(BASE62_SIM.frames[4].tape.join(""), "2TX");
  assert.equal(BASE62_SIM.frames[5].tape.join(""), "2TY");
  for (const f of BASE62_SIM.frames.slice(1, 4)) {
    const n0 = Number(f.vars.n);
    assert.equal(Number(f.vars.q), Math.floor(n0 / 62));
    assert.equal(Number(f.vars.r), n0 % 62);
    assert.equal(f.vars.c, A[n0 % 62]);
  }
});

ok("62^7 is about 3.5 trillion and lasts ~2,900 years at 100M/month", () => {
  assert.ok(Math.abs(62 ** 7 / 1e12 - 3.5) < 0.05);
  assert.ok(Math.abs(62 ** 7 / 1.2e9 - 2900) < 100);
});

ok("cache sim averages under 10 ms; cache down goes over", () => {
  const avg = (paths) => {
    const w = paths.reduce((a, p) => a + p.weight, 0);
    return paths.reduce((a, p) => a + (p.weight * p.ms) / w, 0);
  };
  assert.ok(avg(CACHE_SIM.paths) < 10);
  const down = WHATIF_SIM.switches.find((s) => s.id === "down");
  assert.ok(
    avg(WHATIF_SIM.paths.map((p) => ({ ...p, weight: down.weights[p.id] ?? p.weight, ms: down.ms?.[p.id] ?? p.ms }))) > 10,
  );
});

ok("URL_SHORTENER_DEMO preserves legacy nodes, links, and 3 engine demo steps (brief, trace, live)", () => {
  assert.equal(DEMO.nodes.length, 8);
  assert.equal(DEMO.links.length, 7);
  assert.equal(DEMO.steps.length, 3);
  assert.equal(DEMO.steps[0].board?.mode, "brief");
  assert.equal(DEMO.steps[1].sim, BASE62_SIM);
  assert.equal(DEMO.steps[2].sim, CACHE_SIM);
  const ids = new Set(DEMO.nodes.map((x) => x.id));
  for (const st of DEMO.steps) {
    st.show.forEach((id) => assert.ok(ids.has(id), id));
    assert.ok([!!st.board, !!st.sim].filter(Boolean).length <= 1);
  }
});

ok("a broken spec is refused", () => {
  assert.ok(validateSim({ ...CACHE_SIM, paths: [{ ...CACHE_SIM.paths[0], hops: ["user", "nope"] }] }).length > 0);
  assert.ok(validateSim({ v: 2 }).length > 0);
});

/* ---------- Gold-standard 6-step / 29-moment Practice lesson assertions ---------- */

ok("lesson metadata has exact slug line first, Practice level, 18 min, and noLegend: true", () => {
  assert.ok(
    rawSource.includes('\n  slug: "url-shortener",\n'),
    "exact 2-space indent slug line required by ready.check.mjs",
  );
  assert.equal(
    rawSource.match(/^ {2}slug: "([^"]+)"/m)?.[1],
    "url-shortener",
    "first 2-space slug match must be url-shortener for ready.check.mjs",
  );
  assert.equal(L.slug, "url-shortener");
  assert.equal(L.level, "Practice");
  assert.equal(L.minutes, 18);
  assert.equal(L.noLegend, true);
  assert.equal(L.nodes.length, 10, "10 isometric system diagram nodes");
  assert.equal(L.links.length, 9, "9 isometric system diagram links");
  assert.deepEqual(L.metricsSpec, []);
  assert.ok(L.learn.length >= 4, "learn bullets present");
});

ok("8 core-concepts-first steps with end-user intro + interactive System Diagram before Full Architecture (33 scene moments + 7 focus views)", () => {
  assert.equal(L.steps.length, 8);
  const expected = [
    {
      short: "What Is It?",
      tag: "PROBLEM",
      kind: "url-intro",
      labels: ["1 · The Pain", "2 · Paste & Shorten", "3 · Share Cleanly", "4 · Tap & Track"],
    },
    {
      short: "Core Design",
      tag: "PROBLEM",
      kind: "url-pillars",
      labels: ["1 · Create (Write)", "2 · Redirect (Read)"],
    },
    {
      short: "Scope & Base62",
      tag: "TECHNIQUE",
      kind: "url-sizing",
      labels: [
        "1 · Scope",
        "2 · 40 W/s · 10K R/s",
        "3 · 9 TB Data",
        "4 · 40 GB Cache",
        "5 · Base62 (11157)",
        "6 · 3.5T Codes",
        "7 · Shuffle Tip",
      ],
    },
    {
      short: "System Diagram",
      tag: "TECHNIQUE",
      focusLabels: [
        "1 · Map",
        "2 · DNS & LB",
        "3 · App",
        "4 · Redis",
        "5 · IDs",
        "6 · Shards",
        "7 · Queue",
      ],
    },
    {
      short: "Full Architecture",
      tag: "TECHNIQUE",
      kind: "url-architecture",
      labels: [
        "1 · Basic",
        "2 · Redis (90%)",
        "3 · ID Ranges",
        "4 · 3 Shards",
        "5 · Cache Down",
        "6 · Cold Cache",
        "7 · Rate Limit",
      ],
    },
    {
      short: "301 vs 302 & Scale",
      tag: "TECHNIQUE",
      kind: "url-decisions",
      labels: ["1/4 · 301 Permanent", "2/4 · 302 Temporary", "3/4 · Hash vs Base62", "4/4 · Expiry / TTL"],
    },
    {
      short: "Scenarios",
      tag: "SOLUTION",
      kind: "url-choose",
      labels: ["Marketing Analytics", "Pure Cheap Redirect", "Private / Expiring", "Custom Vanity Alias"],
    },
    {
      short: "Interview",
      tag: "RECAP",
      kind: "url-interview",
      labels: ["Full flow", "Q1 · No Collision", "Q2 · Scale 10K/s", "Q3 · 301 vs 302", "Q4 · Cache Dies"],
    },
  ];

  const nodeIds = new Set(L.nodes.map((x) => x.id));
  expected.forEach((exp, i) => {
    const s = L.steps[i];
    assert.equal(s.short, exp.short, `step ${i + 1} short`);
    assert.equal(s.tag, exp.tag, `step ${i + 1} tag`);
    if (exp.focusLabels) {
      assert.equal(s.promoteFocus, true, `step ${i + 1} promoteFocus`);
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

ok("all 33 scene moments open with a 'Think of it like…' fresher-first analogy", () => {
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
  assert.equal(count, 33, "total scene moment count across 7 bespoke steps");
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
    "URL (Uniform Resource Locator)",
    "HTTP (Hypertext Transfer Protocol)",
    "QPS (Queries Per Second)",
    "TTL (Time To Live)",
    "DB (Database)",
    "RAM (Random Access Memory)",
    "TB (terabytes)",
    "GB (gigabytes)",
    "B (bytes)",
    "ms (milliseconds)",
    "p99 (99th percentile)",
    "SLA (Service Level Agreement)",
    "IDOR (Insecure Direct Object Reference)",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(fullJson.includes(phrase), `missing required full form: ${phrase}`);
  }
});

console.log(`${n} checks passed`);
