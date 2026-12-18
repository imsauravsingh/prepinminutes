// PrepMotion browser validation.
// Bundles the motion lab, opens it and the reference app in headless Chrome, triggers the same
// interactions in both, and reports PASS / PARTIAL / FAIL from measured Animation objects.
//
// Run: npm run validate:motion            (lab + live reference)
//      npm run validate:motion -- --offline  (lab only; reference values from the analysis)
//
// Needs Google Chrome installed. No new npm dependencies: esbuild ships with Next, CDP is spoken
// over Node's built-in WebSocket.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const OFFLINE = process.argv.includes("--offline");
const REF_URL = "https://well-structured-queries.vercel.app/app-db/3";
const CHROME =
  process.env.CHROME_PATH ??
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(
    existsSync,
  );
if (!CHROME) throw new Error("Chrome not found; set CHROME_PATH");

// ---------- 1. bundle the lab ----------
const out = mkdtempSync(join(tmpdir(), "prepmotion-"));
await build({
  entryPoints: [join(here, "harness.tsx")],
  bundle: true,
  outdir: out,
  entryNames: "app",
  format: "esm",
  jsx: "automatic",
  loader: { ".module.css": "local-css" },
  define: { "process.env.NODE_ENV": '"development"' },
  logLevel: "error",
  tsconfig: join(here, "../../../../../tsconfig.json"),
});
writeFileSync(
  join(out, "index.html"),
  `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/app.css"></head><body style="margin:0"><div id="root"></div><script type="module" src="/app.js"></script></body></html>`,
);
const server = createServer((req, res) => {
  const f = join(out, req.url === "/" ? "index.html" : req.url.slice(1));
  if (!existsSync(f)) return res.writeHead(404).end();
  const type = f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html";
  res.writeHead(200, { "content-type": type }).end(readFileSync(f));
}).listen(0);
const LAB_URL = `http://127.0.0.1:${server.address().port}/`;

// ---------- 2. headless Chrome over CDP ----------
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), "prepmotion-chrome-"))}`,
    "--no-first-run",
    "--window-size=1440,900",
  ],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let version;
for (let i = 0; i < 50 && !version; i++) {
  await sleep(200);
  version = await fetch(`http://127.0.0.1:${port}/json/version`).then(
    (r) => r.json(),
    () => null,
  );
}

async function openPage(url) {
  const t = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  const listeners = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) {
      const { res, rej } = waiting.get(d.id);
      waiting.delete(d.id);
      if (d.error) rej(new Error(d.error.message));
      else res(d.result);
    } else if (d.method) listeners.forEach((l) => l(d));
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id;
      waiting.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const consoleErrors = [];
  listeners.push((d) => {
    if (d.method === "Runtime.exceptionThrown") consoleErrors.push(d.params.exceptionDetails.text);
    if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error")
      consoleErrors.push(d.params.args.map((a) => a.value ?? a.description).join(" "));
  });
  await send("Page.enable");
  await send("Runtime.enable");
  const loaded = new Promise((r) =>
    listeners.push((d) => {
      if (d.method === "Page.loadEventFired") r();
    }),
  );
  await send("Page.navigate", { url });
  await loaded;
  await sleep(1200);
  const evaluate = async (fn, ...args) => {
    // a background tab does not run animations, so the page under test must be in front
    await send("Page.bringToFront");
    const r = await send("Runtime.evaluate", {
      expression: `(${fn})(...${JSON.stringify(args)})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  return { send, evaluate, consoleErrors, close: () => ws.close() };
}

// ---------- 3. what we measure (runs inside the page) ----------
// Each site gets an adapter: how to press Next/Back and which element plays which role.
const ADAPTERS = {
  lab: {
    next: `document.querySelector('[data-testid=next]')`,
    back: `document.querySelector('[data-testid=back]')`,
    role: `(el) => el.querySelector?.('[data-testid=step-text]') ? 'panel' : (el.closest('[data-testid]')?.dataset.testid ?? '')`,
    panelCount: `document.querySelectorAll('[data-testid=step-text]').length`,
    title: `[...document.querySelectorAll('[data-testid=step-text]')].pop()?.querySelector('h2')?.textContent`,
  },
  ref: {
    next: `[...document.querySelectorAll('button')].find(b => /^Next/.test(b.textContent.trim()))`,
    back: `[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Back')`,
    role: `(el) => el.classList?.contains('sc-slide') ? 'panel' : el.classList?.contains('lines') ? 'code' : el.closest('.sc-num') ? 'num' : el.closest('.sc-tag') ? 'tag' : el.closest('.sc-next') ? 'nextlbl' : ''`,
    panelCount: `document.querySelectorAll('.sc-stage .sc-slide:not(.sc-measure)').length`,
    title: `location.pathname`,
  },
};

function pageFns(a) {
  return `({
    btn: (k) => (k === 'next' ? ${a.next} : ${a.back}),
    role: ${a.role},
    panels: () => ${a.panelCount},
    title: () => ${a.title},
  })`;
}

/** Press a button and record every animation that starts, grouped by role and phase. */
const measureStep = async (fnsSrc, which) => {
  const f = eval(fnsSrc);
  f.btn(which).click();
  await new Promise((r) => setTimeout(r, 30));
  const rows = [];
  for (const a of document.getAnimations()) {
    if (a.constructor.name !== "Animation" || a.playState === "finished") continue;
    const role = f.role(a.effect.target);
    if (!role) continue;
    const t = a.effect.getTiming();
    const kf = a.effect.getKeyframes();
    const tf = kf.map((k) => k.transform ?? "");
    const sign = (s) => (/\(-/.test(s) ? -1 : /\(\d/.test(s) && !/\(0/.test(s) ? 1 : 0);
    const phase = t.fill === "forwards" ? "exit" : "enter";
    rows.push({
      role,
      phase,
      delay: Math.round(t.delay),
      duration: Math.round(t.duration),
      easing: t.easing,
      move: phase === "exit" ? sign(tf[tf.length - 1]) : sign(tf[0]),
      axis: /translateY/.test(tf.join()) ? "y" : /translateX/.test(tf.join()) ? "x" : "none",
    });
  }
  await new Promise((r) => setTimeout(r, 1200));
  return rows;
};

/** Click Next 4 times, 40 ms apart, then check the end state and that nothing jumped. */
const rapid = async (fnsSrc) => {
  const f = eval(fnsSrc);
  const before = f.title();
  const counts = [];
  let maxStacked = 0;
  for (let i = 0; i < 4; i++) {
    f.btn("next").click();
    await new Promise((r) => setTimeout(r, 40));
    counts.push(f.panels());
    maxStacked = Math.max(
      maxStacked,
      document
        .getAnimations()
        .filter(
          (a) => a.playState === "running" && a.effect.getTiming().fill === "forwards" && f.role(a.effect.target) === "panel",
        ).length,
    );
  }
  await new Promise((r) => setTimeout(r, 1500));
  return { before, after: f.title(), counts, maxStacked, settledPanels: f.panels() };
};

// ---------- 4. compare ----------
const results = [];
const report = (area, behaviour, status, detail) => results.push({ area, behaviour, status, detail });

function compareSteps(name, lab, ref) {
  for (const role of ["panel", "num", "tag", "nextlbl", "code"]) {
    for (const phase of ["exit", "enter"]) {
      const a = lab.find((r) => r.role === role && r.phase === phase);
      const b = ref.find((r) => r.role === role && r.phase === phase);
      const label = `${name}: ${role} ${phase}`;
      if (!a) {
        report("Step navigation", label, "FAIL", "no animation in PrepMotion");
        continue;
      }
      if (!b) {
        report("Step navigation", label, "PARTIAL", `ours ${a.delay}+${a.duration}ms ${a.easing}; reference not captured`);
        continue;
      }
      const issues = [];
      if (Math.abs(a.duration - b.duration) > 5) issues.push(`duration ${a.duration} vs ${b.duration}`);
      if (Math.abs(a.delay - b.delay) > 5) issues.push(`delay ${a.delay} vs ${b.delay}`);
      if (a.easing !== b.easing) issues.push(`easing ${a.easing} vs ${b.easing}`);
      if (a.move !== b.move || a.axis !== b.axis) issues.push(`direction ${a.axis}${a.move} vs ${b.axis}${b.move}`);
      report(
        "Step navigation",
        label,
        issues.length ? "FAIL" : "PASS",
        issues.length ? issues.join("; ") : `${a.delay ? a.delay + "+" : ""}${a.duration}ms ${a.easing} ${a.axis}${a.move || ""}`,
      );
    }
  }
}

// Reference values measured in the analysis, used with --offline.
const REF_OFFLINE = (dir) => [
  { role: "panel", phase: "exit", delay: 0, duration: 170, easing: "cubic-bezier(0.4, 0, 1, 1)", move: -dir, axis: "x" },
  { role: "panel", phase: "enter", delay: 120, duration: 380, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", move: dir, axis: "x" },
  { role: "num", phase: "exit", delay: 0, duration: 272, easing: "cubic-bezier(0.4, 0, 1, 1)", move: -dir, axis: "y" },
  { role: "num", phase: "enter", delay: 51, duration: 340, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", move: dir, axis: "y" },
  { role: "tag", phase: "exit", delay: 0, duration: 224, easing: "cubic-bezier(0.4, 0, 1, 1)", move: 0, axis: "none" },
  { role: "tag", phase: "enter", delay: 42, duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", move: 0, axis: "none" },
  { role: "nextlbl", phase: "exit", delay: 0, duration: 272, easing: "cubic-bezier(0.4, 0, 1, 1)", move: -dir, axis: "x" },
  { role: "nextlbl", phase: "enter", delay: 51, duration: 340, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", move: dir, axis: "x" },
  { role: "code", phase: "exit", delay: 0, duration: 110, easing: "cubic-bezier(0.4, 0, 1, 1)", move: 0, axis: "none" },
];

try {
  const lab = await openPage(LAB_URL);
  const labFns = pageFns(ADAPTERS.lab);
  const ref = OFFLINE ? null : await openPage(REF_URL).catch(() => null);
  const refFns = pageFns(ADAPTERS.ref);

  // Next and Back
  const labNext = await lab.evaluate(measureStep, labFns, "next");
  const refNext = ref ? await ref.evaluate(measureStep, refFns, "next") : REF_OFFLINE(1);
  compareSteps("Next", labNext, refNext);
  const labBack = await lab.evaluate(measureStep, labFns, "back");
  const refBack = ref ? await ref.evaluate(measureStep, refFns, "back") : REF_OFFLINE(-1);
  compareSteps("Back", labBack, refBack);

  // Rapid clicks
  const r1 = await lab.evaluate(rapid, labFns);
  const r2 = ref ? await ref.evaluate(rapid, refFns) : null;
  const noLock = r1.before !== r1.after;
  report(
    "Rapid clicks",
    "4 clicks at 40 ms: every click moves (no lock)",
    noLock ? "PASS" : "FAIL",
    `panels during: ${r1.counts.join(",")}${r2 ? ` (reference ${r2.counts.join(",")})` : ""}`,
  );
  report(
    "Rapid clicks",
    "outgoing panels animate at the same time",
    r1.maxStacked >= 2 ? "PASS" : "FAIL",
    `max ${r1.maxStacked} exits at once${r2 ? ` (reference ${r2.maxStacked})` : ""}`,
  );
  report(
    "Rapid clicks",
    "all outgoing copies removed after settling",
    r1.settledPanels === 1 ? "PASS" : "FAIL",
    `${r1.settledPanels} panel(s) left${r2 ? ` (reference ${r2.settledPanels})` : ""}`,
  );

  // Continuity: sample the leaving panel every frame while it is interrupted by a second click
  const jump = await lab.evaluate(async () => {
    const next = document.querySelector("[data-testid=next]"),
      back = document.querySelector("[data-testid=back]");
    back.click();
    back.click();
    back.click();
    back.click();
    await new Promise((r) => setTimeout(r, 900));
    next.click();
    await new Promise((r) => setTimeout(r, 200)); // the new panel is mid-enter
    const el = [...document.querySelectorAll("[data-testid=step-text]")].pop().parentElement;
    const xs = [];
    let run = true;
    const f = () => {
      // once the finished copy is removed from the page there is nothing left to see
      if (el.isConnected) {
        const cs = getComputedStyle(el);
        xs.push({ x: new DOMMatrix(cs.transform).e, o: +cs.opacity });
      }
      if (run) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    await new Promise((r) => setTimeout(r, 50));
    back.click(); // interrupt: the same element must now leave from where it is
    await new Promise((r) => setTimeout(r, 30));
    const sameElement = el.isConnected && el.getAttribute("aria-hidden") === "true";
    await new Promise((r) => setTimeout(r, 300));
    run = false;
    let maxStep = 0,
      maxFade = 0,
      travel = 0;
    for (let i = 1; i < xs.length; i++) {
      maxStep = Math.max(maxStep, Math.abs(xs[i].x - xs[i - 1].x));
      maxFade = Math.max(maxFade, Math.abs(xs[i].o - xs[i - 1].o));
      travel += Math.abs(xs[i].x - xs[i - 1].x);
    }
    return {
      series: xs.map((p) => Math.round(p.x) + "/" + p.o.toFixed(2)).join(" "),
      frames: xs.length,
      sameElement,
      travel: Math.round(travel),
      maxStep: Math.round(maxStep * 10) / 10,
      maxFade: Math.round(maxFade * 100) / 100,
    };
  });
  report(
    "Rapid clicks",
    "interrupting a moving panel does not jump",
    jump.sameElement && jump.travel > 10 && jump.maxStep < 20 && jump.maxFade < 0.35 ? "PASS" : "FAIL",
    `${process.env.PM_DEBUG ? jump.series + " " : ""}same element kept: ${jump.sameElement}; moved ${jump.travel}px over ${jump.frames} frames, largest step ${jump.maxStep}px, largest opacity step ${jump.maxFade}`,
  );

  // Keyboard
  const keys = await lab.evaluate(async () => {
    const h = () => document.querySelector("[data-testid=num]").textContent;
    const a = h();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await new Promise((r) => setTimeout(r, 700));
    const b = h();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    await new Promise((r) => setTimeout(r, 700));
    return { a, b, c: h() };
  });
  report("Keyboard", "→ next, ← back", keys.a !== keys.b && keys.c === keys.a ? "PASS" : "FAIL", JSON.stringify(keys));

  // Overlays
  const overlays = await lab.evaluate(async () => {
    const t = (sel) =>
      document
        .getAnimations()
        .filter((a) => a.effect.target.matches?.(sel) && a.playState !== "finished")
        .map((a) => `${a.effect.getTiming().duration}ms ${a.effect.getTiming().easing}`);
    const out = {};
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));
    out.paletteIn = t("[data-testid=palette]");
    out.focused = document.activeElement?.tagName;
    await new Promise((r) => setTimeout(r, 500));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));
    out.paletteOut = t("[data-testid=palette]");
    await new Promise((r) => setTimeout(r, 500));
    out.paletteGone = !document.querySelector("[data-testid=palette]");
    document.body.focus();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "[", bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));
    out.drawerIn = t("[data-testid=drawer]");
    await new Promise((r) => setTimeout(r, 500));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "[", bubbles: true }));
    await new Promise((r) => setTimeout(r, 600));
    out.drawerGone = !document.querySelector("[data-testid=drawer]");
    document.querySelector("[data-testid=menu-btn]").click();
    await new Promise((r) => setTimeout(r, 30));
    out.menuIn = t("[data-testid=menu]");
    await new Promise((r) => setTimeout(r, 400));
    document.querySelector("[data-testid=menu-btn]").click();
    await new Promise((r) => setTimeout(r, 30));
    out.menuOut = t("[data-testid=menu]");
    await new Promise((r) => setTimeout(r, 400));
    document.querySelector("[data-testid=toast-btn]").click();
    await new Promise((r) => setTimeout(r, 30));
    out.toastIn = t("[data-testid=toast]");
    await new Promise((r) => setTimeout(r, 2600));
    out.toastGone = !document.querySelector("[data-testid=toast]");
    return out;
  });
  const has = (arr, ms) => arr.some((x) => x.startsWith(`${ms}ms`));
  report(
    "Overlays",
    "search palette opens (320ms, eases out) and focuses input",
    has(overlays.paletteIn, 320) && overlays.focused === "INPUT" ? "PASS" : "FAIL",
    overlays.paletteIn.join(", "),
  );
  report(
    "Overlays",
    "search palette closes on Esc and unmounts",
    has(overlays.paletteOut, 180) && overlays.paletteGone ? "PASS" : "FAIL",
    overlays.paletteOut.join(", "),
  );
  report(
    "Overlays",
    "course drawer slides in (320ms) and unmounts after closing",
    has(overlays.drawerIn, 320) && overlays.drawerGone ? "PASS" : "FAIL",
    overlays.drawerIn.join(", "),
  );
  report(
    "Overlays",
    "dropdown 280ms in / 160ms out",
    has(overlays.menuIn, 280) && has(overlays.menuOut, 160) ? "PASS" : "FAIL",
    `${overlays.menuIn} / ${overlays.menuOut}`,
  );
  report(
    "Overlays",
    "toast enters (320ms) and removes itself",
    has(overlays.toastIn, 320) && overlays.toastGone ? "PASS" : "FAIL",
    overlays.toastIn.join(", "),
  );

  // Accordion
  const acc = await lab.evaluate(async () => {
    const btn = document.querySelector('[data-testid="chap-Scaling"]');
    btn.click();
    await new Promise((r) => setTimeout(r, 30));
    const body = btn.nextElementSibling;
    const tr = document.getAnimations().filter((a) => a.effect.target === body || a.effect.target === body.firstElementChild);
    const out = tr.map(
      (a) => `${a.transitionProperty} ${Math.round(a.effect.getTiming().duration)}ms+${Math.round(a.effect.getTiming().delay)}`,
    );
    await new Promise((r) => setTimeout(r, 500));
    return { out, h: body.getBoundingClientRect().height };
  });
  report(
    "Accordion",
    "opens with grid-rows 320ms and content fade 300ms after 60ms",
    acc.out.some((x) => x.startsWith("grid-template-rows 320ms")) && acc.out.some((x) => x.startsWith("opacity 300ms+60"))
      ? "PASS"
      : "FAIL",
    acc.out.join(", ") + ` → ${Math.round(acc.h)}px`,
  );

  // FLIP list
  const flip = await lab.evaluate(async () => {
    document.querySelector("[data-testid=sort]").click();
    await new Promise((r) => setTimeout(r, 30));
    const items = [...document.querySelectorAll("[data-testid=flip-list] [data-flip]")];
    const moving = document.getAnimations().filter((a) => items.includes(a.effect.target));
    return moving.map((a) => `${a.effect.getTiming().duration} ${a.effect.getTiming().easing}`);
  });
  report(
    "List",
    "reordered rows glide to new places (600ms ease-in-out)",
    flip.length >= 2 && flip.every((x) => x === "600 cubic-bezier(0.65, 0, 0.35, 1)") ? "PASS" : "FAIL",
    `${flip.length} rows moved`,
  );

  // Effects
  const fx = await lab.evaluate(async () => {
    const out = {};
    for (const k of ["shake", "tug", "pop", "grow"]) {
      document.querySelector(`[data-testid=fx-${k}]`).click();
      await new Promise((r) => setTimeout(r, 20));
      const a = document.querySelector("[data-testid=fx-target]").getAnimations().pop();
      out[k] = a ? `${a.effect.getTiming().delay}+${a.effect.getTiming().duration}` : "none";
      await new Promise((r) => setTimeout(r, 900));
    }
    return out;
  });
  report(
    "Effects",
    "shake 500, tug 150+700, pop 350, grow 600",
    fx.shake === "0+500" && fx.tug === "150+700" && fx.pop === "0+350" && fx.grow === "0+600" ? "PASS" : "FAIL",
    JSON.stringify(fx),
  );

  // Reduced motion
  await lab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await lab.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  const red = await lab.evaluate(measureStep, labFns, "next");
  const moves = red.filter((r) => r.axis !== "none");
  const long = red.filter((r) => r.duration > 120);
  report(
    "Reduced motion",
    "no sliding or rolling; fades ≤120ms",
    !moves.length && !long.length && red.length ? "PASS" : "FAIL",
    `${red.length} animations, ${moves.length} moving, ${long.length} longer than 120ms`,
  );
  const redShake = await lab.evaluate(async () => {
    document.querySelector("[data-testid=fx-shake]").click();
    await new Promise((r) => setTimeout(r, 20));
    return document.querySelector("[data-testid=fx-target]").getAnimations().length;
  });
  report("Reduced motion", "shake is skipped", redShake === 0 ? "PASS" : "FAIL", `${redShake} animations`);
  await lab.send("Emulation.setEmulatedMedia", { features: [] });

  // Mobile + resize
  await lab.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  const mob = await lab.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 400));
    document.querySelector("[data-testid=next]").click();
    await new Promise((r) => setTimeout(r, 100));
    const midScroll = document.documentElement.scrollWidth;
    await new Promise((r) => setTimeout(r, 800));
    return {
      midScroll,
      scroll: document.documentElement.scrollWidth,
      card: Math.round(document.querySelector("[data-testid=step-card]").getBoundingClientRect().width),
    };
  });
  report(
    "Responsive",
    "375px: no sideways scroll, even mid-animation",
    mob.scroll <= 375 && mob.midScroll <= 375 ? "PASS" : "FAIL",
    `page ${mob.scroll}px (mid ${mob.midScroll}px), card ${mob.card}px`,
  );
  const morph = await lab.evaluate(async () => {
    const stage = document.querySelector("[data-testid=step-text]").closest("[data-testid=step-card] > div:not([data-testid])") ??
      document.querySelector("[data-testid=step-text]").parentElement.parentElement;
    const seen = [];
    for (let i = 0; i < 4; i++) {
      const h0 = stage.getBoundingClientRect().height;
      document.querySelector("[data-testid=next]").click();
      await new Promise((r) => setTimeout(r, 40));
      const anim = stage.getAnimations().find((a) => a.effect.getKeyframes().some((k) => k.height));
      await new Promise((r) => setTimeout(r, 700));
      const h1 = stage.getBoundingClientRect().height;
      seen.push({ h0: Math.round(h0), h1: Math.round(h1), anim: anim ? Math.round(anim.effect.getTiming().duration) : 0 });
    }
    return seen;
  });
  const changed = morph.filter((m) => m.h0 !== m.h1);
  report(
    "Responsive",
    "step box resizes smoothly when the new text is taller/shorter (350ms)",
    changed.length && changed.every((m) => m.anim === 350) ? "PASS" : changed.length ? "FAIL" : "PARTIAL",
    morph.map((m) => `${m.h0}→${m.h1}${m.anim ? ` (${m.anim}ms)` : ""}`).join(", "),
  );
  const rs = await lab.evaluate(async () => {
    document.querySelector("[data-testid=next]").click();
    await new Promise((r) => setTimeout(r, 60));
    return document.querySelectorAll("[data-testid=step-text]").length;
  });
  await lab.send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
  const rs2 = await lab.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 900));
    return { panels: document.querySelectorAll("[data-testid=step-text]").length, errors: window.__errors.length };
  });
  report(
    "Responsive",
    "resize during a transition settles cleanly",
    rs >= 1 && rs2.panels === 1 && !rs2.errors ? "PASS" : "FAIL",
    JSON.stringify(rs2),
  );

  // Performance: what properties do we animate?
  const perf = await lab.evaluate(async () => {
    const props = new Set();
    const seen = new Set();
    const orig = Element.prototype.animate;
    Element.prototype.animate = function (frames, opts) {
      for (const f of frames) for (const k of Object.keys(f)) if (!["offset", "easing", "composite"].includes(k)) props.add(k);
      seen.add(this);
      return orig.call(this, frames, opts);
    };
    let longTasks = 0;
    try {
      new PerformanceObserver((l) => (longTasks += l.getEntries().length)).observe({ type: "longtask", buffered: false });
    } catch {}
    for (let i = 0; i < 6; i++) {
      document.querySelector(i % 2 ? "[data-testid=back]" : "[data-testid=next]").click();
      await new Promise((r) => setTimeout(r, 120));
    }
    await new Promise((r) => setTimeout(r, 800));
    Element.prototype.animate = orig;
    return { props: [...props], longTasks };
  });
  const layoutProps = perf.props.filter((p) => !["opacity", "transform"].includes(p));
  report(
    "Performance",
    "only transform/opacity animated (height only on Swap container)",
    layoutProps.every((p) => p === "height") ? "PASS" : "FAIL",
    `animated: ${perf.props.join(", ")}`,
  );
  report(
    "Performance",
    "no long tasks during rapid stepping",
    perf.longTasks === 0 ? "PASS" : "PARTIAL",
    `${perf.longTasks} long task(s)`,
  );

  report(
    "Errors",
    "no console errors or exceptions",
    lab.consoleErrors.length ? "FAIL" : "PASS",
    lab.consoleErrors.slice(0, 3).join(" | ") || "none",
  );
  report(
    "Reference",
    ref ? "measured live" : "values from the analysis (offline)",
    ref ? "PASS" : "PARTIAL",
    ref ? REF_URL : "--offline",
  );

  lab.close();
  ref?.close();
} finally {
  chrome.kill();
  server.close();
}

// ---------- 5. print ----------
const w = (s, n) => String(s).padEnd(n).slice(0, n);
console.log(`\n${w("AREA", 16)} ${w("STATUS", 8)} ${w("BEHAVIOUR", 62)} DETAIL`);
for (const r of results) console.log(`${w(r.area, 16)} ${w(r.status, 8)} ${w(r.behaviour, 62)} ${r.detail}`);
const count = (s) => results.filter((r) => r.status === s).length;
console.log(`\n${count("PASS")} PASS · ${count("PARTIAL")} PARTIAL · ${count("FAIL")} FAIL`);
if (process.argv.includes("--json"))
  writeFileSync(process.argv[process.argv.indexOf("--json") + 1], JSON.stringify(results, null, 2));
process.exit(count("FAIL") ? 1 : 0);
