// Checks for the Functional & Non-Functional Requirements infographic.
// Run: node src/content/infographics/system-design/requirements-engineering.check.mjs
import assert from "node:assert/strict";
import spec from "./requirements-engineering.ts";
import { posterSvg } from "../../../components/infographic/poster.ts";

const TINTS = new Set(["amber", "blue", "pink", "green", "teal", "purple", "red", "hero"]);
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
  console.log("ok -", name);
};
const P = (kind) => spec.panels.find((p) => p.kind === kind);

ok("panels follow the learning order", () => {
  const order = ["sort", "split", "quiz", "flip", "ladder", "tradeoff", "steps", "transfer", "image"];
  assert.deepEqual(
    spec.panels.map((p) => p.kind),
    order,
  );
});
ok("every tint is from the palette", () => {
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        if (k === "tint") assert.ok(TINTS.has(x), `bad tint ${x}`);
        else walk(x);
      }
  };
  walk(spec);
});
ok("rich text uses <b> only, and SVG drawings are plain <svg>", () => {
  const RICH = ["lead", "done", "bridge", "say"];
  const walk = (v, key) => {
    if (typeof v === "string") {
      if (key === "svg") {
        assert.ok(v.trim().startsWith("<svg") && v.trim().endsWith("</svg>"));
        assert.ok(!/<script|on\w+=|href=["']?javascript/i.test(v), "unsafe svg");
      } else if (RICH.includes(key)) {
        const tags = v.match(/<\/?[a-z]+[^>]*>/gi) ?? [];
        for (const t of tags) assert.match(t, /^<\/?b>$/, `tag ${t} in ${key}`);
      } else assert.ok(!/<[a-z/]/i.test(v), `markup in ${key}: ${v}`);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k === "poster" ? "" : k);
  };
  walk(spec, "");
});
ok("sort: every card lands in a real bin, and every bin gets a card", () => {
  const p = P("sort");
  const bins = new Set(p.bins.map((b) => b.id));
  for (const c of p.cards) assert.ok(bins.has(c.bin) && c.why.length > 10, c.text);
  for (const b of bins)
    assert.ok(
      p.cards.some((c) => c.bin === b),
      `empty bin ${b}`,
    );
});
ok("quiz: every answer is one of the options, every option is used", () => {
  const p = P("quiz");
  const ids = new Set(p.options.map((o) => o.id));
  for (const it of p.items) assert.ok(ids.has(it.answer) && it.why, it.text);
  for (const id of ids)
    assert.ok(
      p.items.some((it) => it.answer === id),
      `unused option ${id}`,
    );
});
ok("ladder: downtime matches the percentages and bars shrink", () => {
  const p = P("ladder");
  const minutes = (v) => {
    const [x, u] = v.split(" ");
    return +x * ({ days: 1440, hours: 60, minutes: 1 }[u] ?? NaN);
  };
  for (const l of p.levels) {
    const real = (1 - parseFloat(l.label) / 100) * 365 * 24 * 60;
    assert.ok(Math.abs(minutes(l.value) - real) / real < 0.06, `${l.label}: ${l.value}`);
    assert.ok(l.cost >= 1 && l.cost <= 5 && l.bar > 0 && l.bar <= 100);
  }
  for (let i = 1; i < p.levels.length; i++)
    assert.ok(p.levels[i].bar < p.levels[i - 1].bar && p.levels[i].cost >= p.levels[i - 1].cost);
  assert.ok(p.start >= 0 && p.start < p.levels.length);
});
ok("trade-offs and checks have a valid answer", () => {
  for (const t of P("tradeoff").items) assert.ok(["left", "right"].includes(t.win) && t.yes && t.no);
  const tr = P("transfer");
  for (const c of tr.check) assert.ok(c.answer >= 0 && c.answer < c.options.length, c.q);
  assert.ok(tr.examples.some((e) => e.name === tr.start));
});
ok("flip numbers and poster numbers agree", () => {
  const flips = P("flip").cards.map((c) => c.front);
  const nums = P("image").poster.numbers.map((x) => x.from);
  assert.deepEqual(nums, flips);
  assert.equal(P("image").poster.steps.length, P("steps").steps.length);
});
ok("poster renders in both sizes and escapes text", () => {
  for (const size of ["phone", "wide"]) {
    const svg = posterSvg(P("image").poster, size);
    assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
    assert.ok(svg.includes("p99 &lt; 50 ms"));
    assert.ok(!/<(?!\/?(svg|rect|text|path|circle)\b)/.test(svg), "unexpected element");
  }
});

console.log(`\n${n} checks passed`);
