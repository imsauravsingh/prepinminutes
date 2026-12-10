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

const script = join(tmpdir(), `devai-shoot-${process.pid}.mjs`);
writeFileSync(
  script,
  `export default async (page) => {
  const out = ${JSON.stringify(out)};
  const res = {};
  for (const [name, w, h] of [["desktop", 1400, 900], ["phone", 390, 844]]) {
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width: w, height: h });
    await page.goto(${JSON.stringify(`${base}/login-dev/lesson/${slug}`)}, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const total = await page.evaluate(() => {
      const m = document.body.innerText.match(/Step\\s+\\d+\\s+of\\s+(\\d+)/i);
      return m ? Number(m[1]) : 0;
    });
    const steps = [];
    for (let i = 1; i <= Math.max(total, 1); i++) {
      await page.waitForTimeout(1800);
      const file = out + "/" + name + "-step" + i + ".jpg";
      await page.screenshot({ path: file, quality: 70, type: "jpeg" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const label = await page.evaluate(() => (document.body.innerText.match(/Step\\s+\\d+\\s+of\\s+\\d+/i) || [""])[0]);
      steps.push({ step: i, file, overflow, label });
      if (i < total) { await page.keyboard.press("ArrowRight"); }
    }
    res[name] = { total, steps, errors: [...new Set(errors)].slice(0, 20) };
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
  !v ? "NEEDS_EVIDENCE" : v.total < 1 ? "FAIL" : v.errors.length ? "FAIL" : v.steps.some((s) => s.overflow) ? "FAIL" : "PASS";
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
    report: join(out, "report.json"),
  }),
);
