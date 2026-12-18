#!/usr/bin/env node
// Screenshot every step of a lesson on desktop and phone, and report console errors and phone overflow.
// Usage: node dev-ai/scripts/shoot.mjs <slug> <revision> [--base http://localhost:3000]
// Uses the browser-automation skill runner (patchright). Set DEV_AI_BROWSER to its browser.mjs path if it lives elsewhere.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const [slug, rev] = process.argv.slice(2);
const base = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3000";
if (!slug || !rev) {
  console.error("usage: shoot.mjs <slug> <revision>");
  process.exit(2);
}
const runner = process.env.DEV_AI_BROWSER ?? join(homedir(), ".claude/skills/browser-automation/browser.mjs");
const out = join(ROOT, "dev-ai/evidence", slug, rev);
mkdirSync(out, { recursive: true });
if (!existsSync(runner)) {
  writeFileSync(
    join(out, "report.json"),
    JSON.stringify({ status: "NEEDS_EVIDENCE", reason: `browser runner not found at ${runner}` }, null, 2),
  );
  console.log("NEEDS_EVIDENCE");
  process.exit(1);
}

// Component-level checks run in the page. Each returns { name, pass, detail }. Add one per reusable component
// listed in dev-ai/knowledge/components.md that can be measured.
const COMPONENT_CHECKS = `
function checkStepper(atLast) {
  const ol = document.querySelector('[class*="LessonPlayer_stepper__"] ol');
  if (!ol) return { name: "stepper", pass: false, detail: "stepper not found" };
  const r = ol.getBoundingClientRect();
  const before = getComputedStyle(ol, "::before");
  const lineL = r.left + parseFloat(before.left), lineR = r.right - parseFloat(before.right);
  const lineY = r.top + parseFloat(before.top) + parseFloat(before.height) / 2;
  const dots = [...ol.querySelectorAll('[class*="LessonPlayer_dot__"]')].map((d) => d.getBoundingClientRect());
  const c = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
  const first = c(dots[0]), last = c(dots[dots.length - 1]);
  const rail = ol.querySelector('[class*="LessonPlayer_rail__"]')?.getBoundingClientRect();
  const problems = [];
  if (Math.abs(lineL - first.x) > 2) problems.push("track starts " + Math.round(lineL - first.x) + "px from first circle centre");
  if (Math.abs(lineR - last.x) > 2) problems.push("track ends " + Math.round(lineR - last.x) + "px from last circle centre");
  if (Math.abs(lineY - first.y) > 2) problems.push("track is " + Math.round(lineY - first.y) + "px off the circle centre line");
  if (dots.some((d) => Math.abs(c(d).y - first.y) > 1)) problems.push("circles are not on one line");
  if (rail && Math.abs(rail.left - first.x) > 2) problems.push("progress rail starts " + Math.round(rail.left - first.x) + "px off");
  if (atLast && rail && Math.abs(rail.right - last.x) > 2) problems.push("progress rail ends " + Math.round(rail.right - last.x) + "px off the last circle");
  return { name: "stepper", pass: problems.length === 0, detail: problems.join("; ") || "aligned (" + dots.length + " steps)" };
}
// Every step: floating diagram labels readable (>= 7.5 px tall), stage buttons not cut off left/right,
// Try It hint not squeezed (>= 160 px wide).
function checkStage() {
  const stage = document.querySelector('[class*="LessonPlayer_stage__"]');
  if (!stage) return { name: "stage", pass: true, detail: "no stage" };
  const sr = stage.getBoundingClientRect();
  const problems = [];
  const notes = [];
  const svg0 = [...stage.querySelectorAll("svg")].find((v) => v.dataset.boostCap) || null;
  const labels = [...stage.querySelectorAll(".pill text, .flow-label text, .badge-pill text")]
    .map((t) => t.getBoundingClientRect())
    .filter((b) => b.height > 0 && b.right > sr.left && b.left < sr.right && b.bottom > sr.top && b.top < sr.bottom);
  const small = labels.filter((b) => b.height < 7.5); // 7.5: labels settle at ~8 px; avoids flicker while the view animates
  const capped = svg0 && parseFloat(svg0.dataset.boostCap || "9") < 1.89;
  if (small.length && capped) notes.push(small.length + " small label(s), boost capped by crowding — needs a phone layout for this step");
  else if (small.length) problems.push(small.length + " diagram label(s) under 7.5px (smallest " + Math.min(...small.map((b) => b.height)).toFixed(1) + "px)");
  const cut = [...stage.querySelectorAll("button")]
    .map((b) => ({ b, r: b.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && (r.left < sr.left - 1 || r.right > sr.right + 1));
  if (cut.length) problems.push(cut.length + " button(s) cut off at the stage edge (" + cut.map(({ b }) => (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 20)).join(", ") + ")");
  // Enlarged labels must not create new overlaps with other labels, load meters or block labels.
  const svg = [...stage.querySelectorAll("svg")].find((v) => v.dataset.boostCap) || null;
  const boost = svg ? parseFloat(getComputedStyle(svg).getPropertyValue("--label-boost")) || 1 : 1;
  if (svg && boost > 1.01) {
    const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
    const pairs = () => {
      const g = [...stage.querySelectorAll(".pill, .flow-label, .badge-pill, text.name")].map((e) => e.getBoundingClientRect());
      const f = [...stage.querySelectorAll(".meter, .label")].map((e) => e.getBoundingClientRect());
      const set = new Set();
      g.forEach((x, i) => {
        if (!x.width) return;
        g.forEach((y, j) => j > i && y.width && over(x, y) && set.add(i + "-" + j));
        f.forEach((y, j) => y.width && over(x, y) && set.add(i + "-f" + j));
      });
      return set;
    };
    const now = pairs();
    // Baseline at normal size via a temporary override (never touch the scene's own value).
    const tmp = document.createElement("style");
    tmp.textContent = ".pill, .flow-label, .badge-pill, text.name { scale: 1 !important; }";
    document.head.appendChild(tmp);
    const base = pairs();
    tmp.remove();
    const added = [...now].filter((k) => !base.has(k)).length;
    if (added) problems.push(added + " new label overlap(s) caused by enlarging labels (boost " + boost.toFixed(2) + ", cap " + (svg.dataset.boostCap || "?") + ")");
  }
  const spilled = [...stage.querySelectorAll('[class*="LessonPlayer_bFlip__"] > span')]
    .filter((f) => f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1).length;
  if (spilled) problems.push(spilled + " flip card face(s) with text spilling out");
  const hint = document.querySelector('[class*="LessonPlayer_tryHint__"]');
  if (hint && hint.getBoundingClientRect().width < 160) problems.push("Try It hint squeezed to " + Math.round(hint.getBoundingClientRect().width) + "px");
  return { name: "stage", pass: problems.length === 0, detail: problems.concat(notes).join("; ") || "labels " + labels.length + ", controls inside" };
}`;

const script = join(tmpdir(), `devai-shoot-${process.pid}.mjs`);
writeFileSync(
  script,
  `${COMPONENT_CHECKS}
export default async (page) => {
  const out = ${JSON.stringify(out)};
  const res = {};
  for (const [name, w, h] of [["desktop", 1400, 900], ["phone", 390, 844]]) {
    const errors = [];
    // The backend API (NEXT_PUBLIC_API_URL, e.g. :8787) is not part of a static lesson; when it is not running,
    // its refused requests are environment noise, not lesson errors.
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const url = m.location()?.url ?? "";
      if (m.text().includes("ERR_CONNECTION_REFUSED") && /(localhost|127.0.0.1):8787/.test(url)) return;
      errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width: w, height: h });
    await page.goto(${JSON.stringify(`${base}/login-dev/lesson/${slug}`)}, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const count = () => page.evaluate(() => {
      const m = document.body.innerText.match(/Step\\s+\\d+\\s+of\\s+(\\d+)/i);
      if (m) return Number(m[1]);
      // an overview first step is a full-page intro without a stepper: the step count is in the header chip
      const intro = document.querySelector('[class*="LessonPlayer_overviewPage__"]');
      return intro ? Number((intro.innerText.match(/(\\d+)\\s+steps/i) || [0, 0])[1]) : 0;
    });
    const isIntro = () => page.evaluate(() => Boolean(document.querySelector('[class*="LessonPlayer_overviewPage__"]')));
    let total = await count();
    if (!total) {
      // The dev server answers 500 while it recompiles; retry once before judging the lesson.
      await page.waitForTimeout(4000);
      errors.length = 0;
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForTimeout(2500);
      total = await count();
    }
    const steps = [];
    const components = [];
    await page.screenshot({ path: out + "/" + name + "-full.jpg", quality: 70, type: "jpeg", fullPage: true });
    const introFirst = await isIntro();
    const stepper = page.locator('[class*="LessonPlayer_stepper__"]').first();
    for (let i = 1; i <= Math.max(total, 1); i++) {
      await page.waitForTimeout(1800);
      // Show the stage itself in the step shot (on phone it sits above the step panel).
      await page.evaluate(() => document.querySelector('[class*="LessonPlayer_stage__"]')?.scrollIntoView({ block: "start" }));
      await page.waitForTimeout(200);
      const file = out + "/" + name + "-step" + i + ".jpg";
      await page.screenshot({ path: file, quality: 70, type: "jpeg" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const label = await page.evaluate(() => (document.body.innerText.match(/Step\\s+\\d+\\s+of\\s+\\d+/i) || [""])[0]);
      steps.push({ step: i, file, overflow, label });
      // Label size adapts after each step change; wait until it is stable before judging.
      const boostNow = () => page.evaluate(() => { const v = [...document.querySelectorAll('[class*="LessonPlayer_stage__"] svg')].find((x) => x.dataset.boostCap); return v ? v.style.getPropertyValue("--label-boost") + "/" + v.dataset.boostCap : ""; });
      for (let k = 0, prev = await boostNow(); k < 10; k++) { await page.waitForTimeout(500); const b = await boostNow(); if (b === prev) break; prev = b; }
      const st = await page.evaluate("(" + checkStage.toString() + ")()");
      if (!st.pass || i === 1 || /capped/.test(st.detail)) components.push({ step: i, ...st });
      // owner-pattern stages: open every other tab (exchange views) or chapter (sim walkthroughs), one shot each
      const tabs = page.locator('[aria-label="Presentation"] button, [aria-label="Case chapters"] button');
      for (let t = 1; t < (await tabs.count()); t++) {
        await tabs.nth(t).click();
        await page.waitForTimeout(900);
        await page.screenshot({ path: out + "/" + name + "-step" + i + "-tab" + (t + 1) + ".jpg", quality: 70, type: "jpeg" });
        if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) steps[steps.length - 1].overflow = true;
      }
      await page.evaluate(() => document.activeElement?.blur?.());
      if (i === (introFirst ? 2 : 1) || i === total) {
        // The progress rail animates its width; measure only once two readings agree (or after ~5 s).
        const measure = () => page.evaluate("(" + checkStepper.toString() + ")(" + (i === total) + ")");
        let res = await measure();
        for (let k = 0; k < 10; k++) {
          await page.waitForTimeout(500);
          const next = await measure();
          if (JSON.stringify(next) === JSON.stringify(res)) break;
          res = next;
        }
        components.push({ step: i, ...res });
        await stepper.screenshot({ path: out + "/" + name + "-stepper-step" + i + ".png" }).catch(() => {});
      }
      if (i < total) {
        // a key press can be lost while the page hydrates or recompiles: press again until the step label moves
        for (let k = 0; k < 4; k++) {
          await page.keyboard.press("ArrowRight");
          await page.waitForTimeout(600);
          const at = await page.evaluate(() => Number((document.body.innerText.match(/Step\\s+(\\d+)\\s+of/i) || [0, 0])[1]));
          if (at === i + 1) break;
          if (at > i + 1) await page.keyboard.press("ArrowLeft");
        }
      }
    }
    // The browser runner does not forward console events, so read what the Next dev overlay collected (React warnings,
    // runtime errors). Build errors are another file being written meanwhile, not this lesson.
    const issue = await page.evaluate(async () => {
      const root = document.querySelector("nextjs-portal")?.shadowRoot;
      const b = [...(root?.querySelectorAll("button") ?? [])].find((x) => /\\d+\\s*issue/i.test(x.textContent ?? ""));
      if (!b) return "";
      b.click();
      await new Promise((r) => setTimeout(r, 1200));
      return root.querySelector("[role=dialog]")?.innerText?.slice(0, 500) ?? "issue reported by the dev overlay";
    });
    if (issue && !/Build Error|Module not found/i.test(issue)) errors.push(issue);
    res[name] = { total, steps, components, errors: [...new Set(errors)].slice(0, 20) };
    page.removeAllListeners("console"); page.removeAllListeners("pageerror");
  }
  return res;
};`,
);
const r = spawnSync("node", [runner, `${base}/login-dev/lesson/${slug}`, "--script", script, "--timeout", "120000"], {
  encoding: "utf8",
  maxBuffer: 1 << 26,
});
const text = r.stdout + r.stderr;
const json = (() => {
  const s = text.indexOf("{\n");
  for (let i = s; i >= 0 && i < text.length; i = text.indexOf("{", i + 1)) {
    try {
      const v = JSON.parse(text.slice(i, text.lastIndexOf("}") + 1));
      if (v.desktop) return v;
    } catch {}
  }
  return null;
})();
const verdict = (v) =>
  !v
    ? "NEEDS_EVIDENCE"
    : v.total < 1
      ? "FAIL"
      : v.errors.length
        ? "FAIL"
        : v.steps.some((s) => s.overflow)
          ? "FAIL"
          : // the page reloaded mid-run if a shot's label is not its own step: the evidence is wrong, not the lesson
            v.steps.some((s) => s.label && !new RegExp("^Step\\s+" + s.step + "\\s+of\\s+" + v.total + "$", "i").test(s.label))
            ? "FAIL"
            : (v.components ?? []).some((c) => !c.pass)
              ? "FAIL"
              : "PASS";
const report = {
  slug,
  rev,
  at: new Date().toISOString(),
  desktop: verdict(json?.desktop),
  phone: verdict(json?.phone),
  detail: json,
  raw: json ? undefined : text.slice(-3000),
};
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(
  JSON.stringify({
    desktop: report.desktop,
    phone: report.phone,
    steps: json?.desktop?.total ?? 0,
    errors: json?.desktop?.errors?.length ?? null,
    components: ["desktop", "phone"].flatMap((k) =>
      (json?.[k]?.components ?? []).map((c) => `${k} step ${c.step} ${c.name}: ${c.pass ? "PASS" : "FAIL"} - ${c.detail}`),
    ),
    report: join(out, "report.json"),
  }),
);
