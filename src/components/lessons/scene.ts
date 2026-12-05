/* Scene engine: draws isometric blocks, grid-routed links and flowing dots.
   A lesson is plain data (see types.ts); this file never changes per lesson. */
import type { FlowKind, Lesson, LessonBadge, LessonLink, LessonNode, NodeState } from "./types";

const NS = "http://www.w3.org/2000/svg";
const GW = 26; // half-width of one grid unit on screen
const GH = 15; // half-height of one grid unit on screen

type Pt = [number, number];
type Attrs = Record<string, string | number>;
const iso = (u: number, v: number): Pt => [(u - v) * GW, (u + v) * GH];
function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}
function mix(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f));
  return `rgb(${c.join(",")})`;
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;

const INK = "#2a2622";
const COLORS: Record<string, string> = {
  client: "#b9cdf7",
  dns: "#f3d48a",
  server: "#a6c0f0",
  db: "#d3c3f0",
  cdn: "#bfe2a8",
  crowd: "#efe4d4",
  lb: "#f2b27e",
  cache: "#f1b5c6",
  busy: "#e8aab0",
  down: "#c9c4bd",
};
const FLOW: Record<FlowKind, string> = {
  request: "#efa45f",
  response: "#76c070",
  lookup: "#e6bf4f",
  slow: "#e0674f",
  heavy: "#e8804a",
  health: "#4f9b48",
  fail: "#dd4f44",
};
/** 24×24 line icons. */
export const ICONS: Record<string, string[]> = {
  browser: ["M3 5h18v14H3z", "M3 9h18", "M6 7h.01M8.5 7h.01"],
  book: ["M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z", "M5 17a3 3 0 0 1 3-3h11", "M9 8h6"],
  server: ["M4 4h16v6H4zM4 14h16v6H4z", "M7.5 7h.01M7.5 17h.01", "M11 7h6M11 17h6"],
  db: [
    "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z",
    "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
    "M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  ],
  globe: ["M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z", "M3 12h18", "M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"],
  split: [
    "M3 12h5",
    "M10 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0z",
    "M10 12c3 0 3-6 7-6h3M10 12c3 0 3 6 7 6h3M10 12h10",
    "M18 4l2 2-2 2M18 16l2 2-2 2",
  ],
  key: ["M8 15a4 4 0 1 1 0-8 4 4 0 0 1 0 8z", "M12 11h9M18 11v3M15 11v2"],
  users: ["M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6", "M16 5a3 3 0 0 1 0 6M18 14c1.9.8 3 2.9 3 6"],
  cloud: ["M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z"],
  rotate: ["M20 12a8 8 0 1 1-2.3-5.7", "M20 4v5h-5"],
  gauge: ["M4 16a8 8 0 1 1 16 0", "M12 16l4-5"],
  warn: ["M12 3l10 18H2z", "M12 10v5M12 18h.01"],
  cpu: ["M7 7h10v10H7z", "M10 10h4v4h-4z", "M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"],
  heart: ["M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10z", "M7 12h3l1.5-2 2 4 1.5-2H17"],
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z", "M12 7v5l3 2"],
  layers: ["M12 3l9 5-9 5-9-5z", "M3 13l9 5 9-5"],
  route: ["M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M8 17h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"],
};

interface Face {
  el: SVGElement;
  kind: "top" | "side";
}
interface Shape {
  faces: Face[];
  cx: number;
  cy: number; // centre of the top face
  topY: number; // highest point of the shape
  halfW: number; // half the width on screen
  bottomY: number; // lowest point of the shape
}
interface NodeEl {
  n: LessonNode;
  g: SVGGElement;
  shadow: SVGElement;
  glow: SVGElement;
  faces: Face[];
  xmark: SVGGElement;
  chips: SVGGElement;
  name: SVGTextElement | null;
  x: number;
  y: number;
  topY: number;
  r: number;
  state?: NodeState;
  visible: boolean;
}
interface RunningFlow {
  path: SVGPathElement;
  len: number;
  to: string;
  speed: number;
  dots: { d: SVGGElement; t: number }[];
}

/** Closed polygon path with rounded corners. */
function roundedPath(pts: Pt[], r: number) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const r1 = Math.min(r, dist(p, a) / 2);
    const r2 = Math.min(r, dist(p, b) / 2);
    const s1: Pt = [p[0] + ((a[0] - p[0]) / dist(p, a)) * r1, p[1] + ((a[1] - p[1]) / dist(p, a)) * r1];
    const e1: Pt = [p[0] + ((b[0] - p[0]) / dist(p, b)) * r2, p[1] + ((b[1] - p[1]) / dist(p, b)) * r2];
    d += `${i ? "L" : "M"}${s1[0].toFixed(1)},${s1[1].toFixed(1)} Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${e1[0].toFixed(1)},${e1[1].toFixed(1)} `;
  }
  return d + "Z";
}

/**
 * Rounded prism: `top` is the top face, listed from its rightmost corner going
 * down (clockwise on screen). The lower chain is extruded by D to make the sides.
 */
function shapePrism(g: Element, x: number, top: Pt[], D: number, round: number): Shape {
  let L = 0;
  top.forEach((q, i) => {
    if (q[0] < top[L][0] - 0.01) L = i;
  });
  const lower = top.slice(0, L + 1).map((q) => [q[0], q[1] + D] as Pt);
  const sil: Pt[] = [top[0], ...lower, ...top.slice(L)];
  const side = el("path", { d: roundedPath(sil, round) }, g);
  // soft vertical creases at the front corners
  top
    .slice(1, L)
    .forEach((q) =>
      el(
        "line",
        {
          x1: q[0],
          y1: q[1] + 5,
          x2: q[0],
          y2: q[1] + D - 5,
          stroke: "rgba(255,255,255,.35)",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
        },
        g,
      ),
    );
  const t = el("path", { d: roundedPath(top, round) }, g);
  // glossy sheen on the back half of the top face
  const cy = top.reduce((m, q) => m + q[1], 0) / top.length;
  const back = top.filter((q) => q[1] <= cy + 0.01);
  const inner = top.map((q) => [x + (q[0] - x) * 0.88, cy + (q[1] - cy) * 0.84] as Pt);
  el("path", { d: roundedPath(inner, round * 0.8), fill: "none", stroke: "rgba(255,255,255,.7)", "stroke-width": 1.6 }, g);
  if (back.length >= 2) {
    const minX = Math.min(...back.map((q) => q[0]));
    const maxX = Math.max(...back.map((q) => q[0]));
    el(
      "path",
      {
        d: `M${minX * 0.75 + x * 0.25},${cy - 2} Q${x},${Math.min(...back.map((q) => q[1])) + 4} ${maxX * 0.75 + x * 0.25},${cy - 2}`,
        fill: "none",
        stroke: "rgba(255,255,255,.55)",
        "stroke-width": 3,
        "stroke-linecap": "round",
      },
      g,
    );
  }
  const xs = top.map((q) => q[0]);
  return {
    faces: [
      { el: side, kind: "side" },
      { el: t, kind: "top" },
    ],
    cx: x,
    cy,
    topY: Math.min(...top.map((q) => q[1])),
    halfW: (Math.max(...xs) - Math.min(...xs)) / 2,
    bottomY: Math.max(...top.map((q) => q[1])) + D,
  };
}
function hexTop(x: number, yTop: number, R: number): Pt[] {
  return [0, 1, 2, 3, 4, 5].map((i) => [x + R * Math.cos((i * Math.PI) / 3), yTop + R * 0.56 * Math.sin((i * Math.PI) / 3)]);
}
function boxTop(x: number, yTop: number, W: number, H: number): Pt[] {
  return [
    [x + W, yTop],
    [x, yTop + H],
    [x - W, yTop],
    [x, yTop - H],
  ];
}
function shapeCyl(g: Element, x: number, y: number, R: number, D: number): Shape {
  const ry = R * 0.42;
  const yT = y - D;
  const body = el("path", { d: `M${x - R},${yT} L${x - R},${y} A${R},${ry} 0 0 0 ${x + R},${y} L${x + R},${yT} Z` }, g);
  el(
    "path",
    {
      d: `M${x - R * 0.55},${yT + 8} L${x - R * 0.55},${y + ry * 0.55}`,
      stroke: "rgba(255,255,255,.4)",
      "stroke-width": 6,
      "stroke-linecap": "round",
      fill: "none",
    },
    g,
  );
  [0.4, 0.72].forEach((k) =>
    el(
      "path",
      {
        d: `M${x - R},${yT + D * k} A${R},${ry} 0 0 0 ${x + R},${yT + D * k}`,
        fill: "none",
        stroke: "rgba(42,38,34,.22)",
        "stroke-width": 1.3,
      },
      g,
    ),
  );
  const top = el("ellipse", { cx: x, cy: yT, rx: R, ry }, g);
  el("ellipse", { cx: x, cy: yT, rx: R - 7, ry: ry - 4, fill: "none", stroke: "rgba(255,255,255,.7)", "stroke-width": 1.6 }, g);
  return {
    faces: [
      { el: body, kind: "side" },
      { el: top, kind: "top" },
    ],
    cx: x,
    cy: yT,
    topY: yT - ry,
    halfW: R,
    bottomY: y + ry,
  };
}
function shapeCrowd(g: Element, x: number, y: number, s: number): Shape {
  const W = 84 * s;
  const H = 48 * s;
  const base = shapePrism(g, x, boxTop(x, y - 12 * s, W, H), 12 * s, 12 * s);
  base.faces.forEach((f) => f.el.setAttribute("data-plat", "1"));
  const cols = ["#a6c0f0", "#f2b27e", "#b9dea0", "#d3c3f0", "#f3d48a"];
  const people = el("g", {}, g);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const u = -0.62 + i * 0.4;
      const w = -0.62 + j * 0.4;
      const px = x + (u * W) / 2 - (w * W) / 2;
      const py = y - 12 * s + (u * H) / 2 + (w * H) / 2;
      const k = 1.15 * s;
      el(
        "rect",
        {
          x: px - 5 * k,
          y: py - 16 * k,
          width: 10 * k,
          height: 16 * k,
          rx: 5 * k,
          fill: cols[(i * 3 + j) % cols.length],
          stroke: INK,
          "stroke-width": 1.4,
        },
        people,
      );
      el("circle", { cx: px, cy: py - 21 * k, r: 5 * k, fill: "#fff8ee", stroke: INK, "stroke-width": 1.4 }, people);
    }
  base.topY -= 34 * s;
  return base;
}
function shapeLaptop(g: Element, x: number, y: number, s: number): Shape {
  const plat = shapePrism(g, x, boxTop(x, y - 12 * s, 88 * s, 50 * s), 14 * s, 14 * s);
  plat.faces.forEach((f) => f.el.setAttribute("data-plat", "1"));
  const W = 56 * s;
  const H = 32 * s;
  const yb = y - 18 * s;
  const base = shapePrism(g, x, boxTop(x, yb, W, H), 7 * s, 6 * s);
  const S = 70 * s;
  const a: Pt = [x - W, yb];
  const b: Pt = [x, yb - H];
  const screen = el("path", { d: roundedPath([a, b, [b[0], b[1] - S], [a[0], a[1] - S]], 6 * s) }, g);
  const ins = 7 * s;
  el(
    "path",
    {
      d: roundedPath(
        [
          [a[0] + ins, a[1] - ins],
          [b[0] - ins, b[1] - ins + 3],
          [b[0] - ins, b[1] - S + ins + 3],
          [a[0] + ins, a[1] - S + ins],
        ],
        3,
      ),
      class: "glass",
    },
    g,
  );
  return { ...base, faces: [...base.faces, { el: screen, kind: "side" }], topY: b[1] - S, halfW: 88 * s, bottomY: plat.bottomY };
}

function drawIcon(parent: Element, name: string, x: number, y: number, size: number, color = INK, width = 1.9) {
  const paths = ICONS[name];
  if (!paths) return;
  const k = size / 24;
  const ig = el(
    "g",
    {
      transform: `translate(${x},${y}) scale(${k})`,
      fill: "none",
      stroke: color,
      "stroke-width": width / k > 0 ? width / Math.max(k, 0.5) : width,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    parent,
  );
  paths.forEach((d) => el("path", { d }, ig));
}

/** Icon and name printed upright on a block's top face. */
function drawTopLabel(
  g: Element,
  cx: number,
  cy: number,
  icon: string | undefined,
  label: string,
  sub: string | undefined,
  s: number,
) {
  const lines = label ? label.split("\n") : [];
  const iconSize = (lines.length ? 21 : 24) * s;
  const nameSize = 13.5 * s;
  const subSize = 10 * s;
  const textH = lines.length * (nameSize + 1) + (sub ? subSize + 2 : 0);
  let y = cy - ((icon ? iconSize + 3 * s : 0) + textH) / 2;
  if (icon && ICONS[icon]) {
    drawIcon(g, icon, cx - iconSize / 2, y, iconSize, INK, 1.8);
    y += iconSize + 3 * s;
  }
  lines.forEach((ln) => {
    y += nameSize - 1;
    el("text", { x: cx, y, class: "top-name", "font-size": nameSize * Math.min(1, 9 / Math.max(9, ln.length)) }, g).textContent =
      ln;
    y += 2;
  });
  if (sub) {
    y += subSize;
    el("text", { x: cx, y, class: "top-sub", "font-size": subSize }, g).textContent = sub;
  }
}

/** Pill with optional icon and text, centred on (x, y). Returns its width. */
function pill(
  parent: Element,
  x: number,
  y: number,
  text: string,
  cls: string,
  opts: { fill?: string; color?: string; icon?: string } = {},
) {
  const g = el("g", { class: cls }, parent);
  const tw = text.length * 7.1;
  const iw = opts.icon ? 16 : 0;
  const w = tw + iw + 20;
  el("rect", { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 8, fill: opts.fill || "#fff" }, g);
  if (opts.icon) drawIcon(g, opts.icon, x - w / 2 + 9, y - 6.5, 13, opts.color || INK, 2.1);
  el("text", { x: x + iw / 2, y: y + 4, fill: opts.color || INK }, g).textContent = text;
  return w;
}

/** Rounded orthogonal path through screen points, trimmed at both ends. */
function buildPath(pts: Pt[], trimA: number, trimB: number) {
  const p = pts.map((q) => [...q] as Pt);
  const cut = (i: number, j: number, amt: number) => {
    const dx = p[j][0] - p[i][0];
    const dy = p[j][1] - p[i][1];
    const L = Math.hypot(dx, dy) || 1;
    const k = Math.min(amt, L * 0.45) / L;
    p[i] = [p[i][0] + dx * k, p[i][1] + dy * k];
  };
  cut(0, 1, trimA);
  cut(p.length - 1, p.length - 2, trimB);
  let d = `M${p[0][0]},${p[0][1]}`;
  const R = 14;
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i - 1];
    const [cx, cy] = p[i];
    const [nx, ny] = p[i + 1];
    const l1 = Math.hypot(cx - px, cy - py) || 1;
    const l2 = Math.hypot(nx - cx, ny - cy) || 1;
    const r = Math.min(R, l1 / 2, l2 / 2);
    d += ` L${cx - ((cx - px) / l1) * r},${cy - ((cy - py) / l1) * r} Q${cx},${cy} ${cx + ((nx - cx) / l2) * r},${cy + ((ny - cy) / l2) * r}`;
  }
  const e = p[p.length - 1];
  return d + ` L${e[0]},${e[1]}`;
}

function drawDot(parent: Element, kind: FlowKind) {
  const g = el("g", { class: "flow-dot" }, parent);
  const c = FLOW[kind];
  if (kind === "heavy")
    el("rect", { x: -6.5, y: -6.5, width: 13, height: 13, rx: 2.5, fill: c, stroke: INK, "stroke-width": 1.5 }, g);
  else if (kind === "health") el("circle", { r: 5.5, fill: "#f6fbf1", stroke: c, "stroke-width": 2.4 }, g);
  else if (kind === "fail") {
    el("circle", { r: 7, fill: c, stroke: INK, "stroke-width": 1.4 }, g);
    el("path", { d: "M-3 -3L3 3M3 -3L-3 3", stroke: "#fff", "stroke-width": 1.8, "stroke-linecap": "round" }, g);
  } else el("circle", { r: 6, fill: c, stroke: INK, "stroke-width": 1.5 }, g);
  return g;
}

export class LessonScene {
  private svg: SVGSVGElement;
  private lesson: Lesson;
  private layers: Record<"edges" | "shadows" | "nodes" | "fx" | "dots" | "labels", SVGGElement>;
  private nodes: Record<string, NodeEl> = {};
  private flows: RunningFlow[] = [];
  private gradCache: Record<string, string> = {};
  private defs: SVGDefsElement;
  private view = [-300, -150, 600, 360];
  private target = [-300, -150, 600, 360];
  private raf = 0;
  private last = 0;
  private fitted = false;
  private uid = Math.random().toString(36).slice(2, 7);
  paused = false;

  constructor(svg: SVGSVGElement, lesson: Lesson) {
    this.svg = svg;
    this.lesson = lesson;
    svg.innerHTML = "";
    this.defs = el("defs", {}, svg);
    const id = (s: string) => `${s}-${this.uid}`;
    [
      ["soft", 7],
      ["glow", 5],
    ].forEach(([n, d]) => {
      const f = el("filter", { id: id(String(n)), x: "-50%", y: "-50%", width: "200%", height: "200%" }, this.defs);
      el("feGaussianBlur", { stdDeviation: d }, f);
    });
    const pat = el(
      "pattern",
      { id: id("grid"), width: GW * 2, height: GH * 2, patternUnits: "userSpaceOnUse", x: 0, y: 0 },
      this.defs,
    );
    el(
      "path",
      {
        d: `M0 ${GH} L${GW} 0 L${GW * 2} ${GH} L${GW} ${GH * 2} Z`,
        fill: "none",
        stroke: "rgba(140,110,70,.11)",
        "stroke-width": 1,
      },
      pat,
    );
    ["arrow", "arrowOn"].forEach((m) => {
      const mk = el(
        "marker",
        { id: id(m), viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" },
        this.defs,
      );
      el("path", { d: "M0.5 0.5 L9.5 5 L0.5 9.5 z", fill: m === "arrowOn" ? INK : "#c3b49f", "stroke-linejoin": "round" }, mk);
    });
    const bg = el("g", {}, svg);
    el("rect", { x: -4000, y: -4000, width: 8000, height: 8000, fill: `url(#${id("grid")})` }, bg);
    this.layers = {
      edges: el("g", {}, svg),
      shadows: el("g", {}, svg),
      fx: el("g", {}, svg),
      nodes: el("g", {}, svg),
      dots: el("g", {}, svg),
      labels: el("g", {}, svg),
    };
    lesson.nodes.forEach((n) => this.drawNode(n));
    this.raf = requestAnimationFrame(this.tick);
  }

  private ref(s: string) {
    return `url(#${s}-${this.uid})`;
  }

  private grad(color: string, kind: string, plat = false) {
    const key = color + kind + plat;
    if (this.gradCache[key]) return `url(#${this.gradCache[key]})`;
    const id = `g${Object.keys(this.gradCache).length}-${this.uid}`;
    const side = kind !== "top";
    const g = el("linearGradient", side ? { id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id, x1: 0.2, y1: 0, x2: 0.6, y2: 1 }, this.defs);
    const stops = side
      ? [
          [0, 1.02],
          [0.5, 0.9],
          [0.5, 0.84],
          [1, 0.72],
        ]
      : [
          [0, 1.42],
          [0.45, 1.18],
          [1, 1.02],
        ];
    stops.forEach(([o, f]) => el("stop", { offset: o, "stop-color": mix(color, plat ? 1 + (f - 1) * 0.5 : f) }, g));
    this.gradCache[key] = id;
    return `url(#${id})`;
  }

  private drawNode(n: LessonNode) {
    const [x, y] = iso(n.u, n.v);
    const s = n.size || 1;
    const g = el("g", { class: "node hidden" }, this.layers.nodes);
    const body = el("g", { class: "body" }, g);
    let shp: Shape;
    let onTop = true;
    let r: number;
    if (n.shape === "hex") {
      shp = shapePrism(body, x, hexTop(x, y - 32 * s, 60 * s), 32 * s, 11 * s);
      r = 62 * s;
    } else if (n.shape === "cyl") {
      shp = shapeCyl(body, x, y, 48 * s, 56 * s);
      r = 54 * s;
    } else if (n.shape === "crowd") {
      shp = shapeCrowd(body, x, y, s);
      onTop = false;
      r = 72 * s;
    } else if (n.shape === "laptop") {
      shp = shapeLaptop(body, x, y, s);
      onTop = false;
      r = 80 * s;
    } else {
      shp = shapePrism(body, x, boxTop(x, y - 32 * s, 58 * s, 33 * s), 32 * s, 12 * s);
      r = 56 * s;
    }
    shp.faces.forEach((f) => f.el.classList.add("face"));
    if (onTop && n.shape !== "cyl") drawTopLabel(body, shp.cx, shp.cy, n.icon, n.label || "", n.sub, s);
    else if (n.shape === "cyl" && n.icon) drawTopLabel(body, shp.cx, shp.cy, n.icon, "", undefined, s * 0.9);
    const xmark = el("g", { opacity: 0 }, body);
    el(
      "path",
      {
        d: `M${shp.cx - 13},${shp.cy - 22} L${shp.cx + 13},${shp.cy + 4} M${shp.cx + 13},${shp.cy - 22} L${shp.cx - 13},${shp.cy + 4}`,
        class: "x-mark",
      },
      xmark,
    );
    const shadow = el(
      "ellipse",
      {
        cx: x,
        cy: shp.bottomY - 8 * s,
        rx: shp.halfW * 1.02,
        ry: 22 * s,
        fill: "rgba(80,60,30,.22)",
        filter: this.ref("soft"),
        class: "shadow hidden",
      },
      this.layers.shadows,
    );
    const glow = el(
      "ellipse",
      {
        cx: x,
        cy: shp.bottomY - 10 * s,
        rx: shp.halfW * 1.08,
        ry: 26 * s,
        fill: "none",
        stroke: "#86c96f",
        "stroke-width": 5,
        filter: this.ref("glow"),
        class: "glow",
      },
      this.layers.shadows,
    );
    // blocks without a printed top (people, laptop, cylinder) show their name above
    const name = !onTop || n.shape === "cyl" ? el("text", { x, y: shp.topY - 12, class: "name" }, g) : null;
    if (name) name.textContent = (n.label || "").replace("\n", " ");
    if (n.caption) {
      const w = n.caption.length * 7.1 + (n.captionIcon ? 16 : 0) + 20;
      if (n.shape === "cyl")
        pill(g, x + shp.halfW + 14 + w / 2, (shp.topY + shp.bottomY) / 2, n.caption, "pill", { icon: n.captionIcon });
      else pill(g, x, shp.bottomY + 22, n.caption, "pill", { icon: n.captionIcon });
    }
    const chips = el("g", { class: "chips" }, g);
    this.nodes[n.id] = { n, g, shadow, glow, faces: shp.faces, xmark, chips, name, x, y, topY: shp.topY, r, visible: false };
    this.paint(n.id);
  }

  private paint(id: string, state?: NodeState) {
    const N = this.nodes[id];
    N.state = state;
    const base = N.n.color || "server";
    const c = state === "busy" || state === "down" ? COLORS[state] : COLORS[base] || base;
    N.faces.forEach((f) => f.el.setAttribute("fill", this.grad(c, f.kind, f.el.hasAttribute("data-plat"))));
    N.xmark.setAttribute("opacity", state === "down" ? "1" : "0");
    N.g.classList.toggle("busy", state === "busy");
    N.g.classList.toggle("down", state === "down");
    N.glow.classList.toggle("on", state === "ok" && N.visible);
  }

  /** CPU meter chip and/or status pill above a block. */
  private setChips(id: string, badge?: LessonBadge, meter?: number) {
    const N = this.nodes[id];
    N.chips.innerHTML = "";
    if (N.name) N.name.setAttribute("opacity", badge || meter !== undefined ? "0" : "1");
    let y = N.topY - 18;
    if (meter !== undefined) {
      const w = 78;
      const g = el("g", { class: "meter" }, N.chips);
      el("rect", { x: N.x - w / 2, y: y - 11, width: w, height: 22, rx: 8, fill: "#fff" }, g);
      drawIcon(g, "cpu", N.x - w / 2 + 6, y - 6, 12, "#6f665c", 2.2);
      el("rect", { x: N.x - w / 2 + 22, y: y - 3, width: 26, height: 6, rx: 3, fill: "#e8e1d6", stroke: "none" }, g);
      const col = meter >= 85 ? "#d9534a" : meter >= 70 ? "#e0a03a" : "#69b45e";
      el(
        "rect",
        { x: N.x - w / 2 + 22, y: y - 3, width: Math.max(3, (26 * meter) / 100), height: 6, rx: 3, fill: col, stroke: "none" },
        g,
      );
      el("text", { x: N.x + w / 2 - 15, y: y + 4 }, g).textContent = `${meter}%`;
      y -= 28;
    }
    if (badge) {
      const fill =
        badge.tone === "bad" ? "#f8d3cb" : badge.tone === "good" ? "#d9eec9" : badge.tone === "warn" ? "#f8e6c2" : "#fff";
      const color = badge.tone === "bad" ? "#a8402f" : badge.tone === "warn" ? "#8a5a12" : INK;
      pill(N.chips, N.x, y, badge.text, "badge-pill", { fill, color, icon: badge.icon });
    }
  }

  private linkFor(a: string, b: string): { link: LessonLink; reversed: boolean } | null {
    for (const l of this.lesson.links) {
      if (l.a === a && l.b === b) return { link: l, reversed: false };
      if (l.a === b && l.b === a) return { link: l, reversed: true };
    }
    return null;
  }

  private route(link: LessonLink, reversed: boolean) {
    const A = this.nodes[link.a].n;
    const B = this.nodes[link.b].n;
    let grid: Pt[] = [[A.u, A.v], ...(link.via || []), [B.u, B.v]];
    if (!link.via && A.u !== B.u && A.v !== B.v)
      grid = [
        [A.u, A.v],
        [B.u, A.v],
        [B.u, B.v],
      ];
    if (reversed) grid = grid.reverse();
    const from = reversed ? link.b : link.a;
    const to = reversed ? link.a : link.b;
    return buildPath(
      grid.map(([u, v]) => iso(u, v)),
      this.nodes[from].r,
      this.nodes[to].r + 4,
    );
  }

  /** Show step i. */
  go(i: number) {
    const L = this.lesson;
    const s = L.steps[i];
    const shown = new Set(s.show);
    L.nodes.forEach((n) => {
      const N = this.nodes[n.id];
      const vis = shown.has(n.id);
      if (vis && !N.visible) this.ripple(N);
      N.visible = vis;
      N.g.classList.toggle("hidden", !vis);
      N.shadow.classList.toggle("hidden", !vis);
      this.paint(n.id, s.state?.[n.id]);
      this.setChips(n.id, s.badges?.[n.id], s.meters?.[n.id]);
    });

    // connections: links used before stay as faint lines; current ones are dark with arrows;
    // links into a dead block turn grey and dashed
    this.layers.edges.innerHTML = "";
    this.layers.dots.innerHTML = "";
    this.layers.labels.innerHTML = "";
    const active = new Set((s.flows || []).map((f) => f.from + ">" + f.to));
    const used = new Map<LessonLink, { dirs: Set<string>; on: boolean }>();
    L.steps.slice(0, i + 1).forEach((st, k) =>
      (st.flows || []).forEach((f) => {
        const hit = this.linkFor(f.from, f.to);
        if (!hit) return;
        const u = used.get(hit.link) || { dirs: new Set<string>(), on: false };
        u.dirs.add(hit.reversed ? "ba" : "ab");
        if (k === i && active.has(f.from + ">" + f.to)) u.on = true;
        used.set(hit.link, u);
      }),
    );
    used.forEach((u, link) => {
      if (!shown.has(link.a) || !shown.has(link.b)) return;
      if (link.until !== undefined && i > link.until && !u.on) return;
      const dead = this.nodes[link.a].state === "down" || this.nodes[link.b].state === "down";
      const on = u.on && !dead;
      const m = this.ref(on ? "arrowOn" : "arrow");
      const rev = !u.dirs.has("ab");
      const path = el(
        "path",
        { d: this.route(link, rev), class: "edge" + (on ? " on" : "") + (link.dash || dead ? " dash" : ""), "marker-end": m },
        this.layers.edges,
      );
      if (u.dirs.size === 2) path.setAttribute("marker-start", m);
    });

    // things a line label must not cover: every visible block with its chips and caption
    const obstacles: DOMRect[] = [];
    Object.values(this.nodes).forEach((N) => {
      if (!N.visible) return;
      obstacles.push((N.g.querySelector(".body") as SVGGElement).getBBox());
      N.g
        .querySelectorAll(":scope > .pill, :scope > .chips > g, :scope > text.name")
        .forEach((e) => obstacles.push((e as SVGGraphicsElement).getBBox()));
    });
    const clash = (x: number, y: number, w: number) =>
      obstacles.some(
        (b) => x - w / 2 < b.x + b.width + 6 && x + w / 2 > b.x - 6 && y - 12 < b.y + b.height + 6 && y + 12 > b.y - 6,
      );

    this.flows = (s.flows || []).flatMap((f) => {
      const hit = this.linkFor(f.from, f.to);
      if (!hit || !shown.has(f.from) || !shown.has(f.to)) return [];
      const path = el("path", { d: this.route(hit.link, hit.reversed), fill: "none", stroke: "none" }, this.layers.dots);
      const len = path.getTotalLength();
      const count = f.count || 3;
      const dots = Array.from({ length: count }, (_, k) => ({ d: drawDot(this.layers.dots, f.kind), t: k / count }));
      if (f.label) {
        const w = f.label.length * 7.1 + (f.labelIcon ? 16 : 0) + 20;
        const base = f.labelAt ?? 0.5;
        const spots: Pt[] = [];
        [base, 0.5, 0.35, 0.65, 0.25, 0.75].forEach((t) => {
          const m = path.getPointAtLength(len * t);
          spots.push(
            [m.x, m.y + 26],
            [m.x, m.y - 26],
            [m.x + w / 2 + 12, m.y - 14],
            [m.x - w / 2 - 12, m.y + 14],
            [m.x + w / 2 + 12, m.y + 14],
            [m.x - w / 2 - 12, m.y - 14],
          );
        });
        const spot = spots.find(([x, y]) => !clash(x, y, w)) || spots[0];
        pill(this.layers.labels, spot[0], spot[1], f.label, "flow-label", { icon: f.labelIcon });
        obstacles.push(new DOMRect(spot[0] - w / 2, spot[1] - 12, w, 24));
      }
      return [{ path, len, dots, to: f.to, speed: f.speed || 0.35 }];
    });

    this.fit();
  }

  private ripple(N: NodeEl) {
    const c = COLORS[N.n.color || "server"] || N.n.color || "#a6c0f0";
    const r = el(
      "ellipse",
      { cx: N.x, cy: N.y, rx: N.r, ry: N.r * 0.58, fill: "none", stroke: c, "stroke-width": 3, class: "ripple" },
      this.layers.fx,
    );
    setTimeout(() => r.remove(), 1100);
  }

  /** Camera: frame whatever is visible (blocks, chips, captions, line labels). */
  private fit() {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const add = (b: DOMRect) => {
      if (!b.width && !b.height) return;
      x0 = Math.min(x0, b.x);
      y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width);
      y1 = Math.max(y1, b.y + b.height);
    };
    Object.values(this.nodes).forEach((N) => {
      if (N.visible) add(N.g.getBBox());
    });
    this.layers.labels.querySelectorAll(":scope > g").forEach((g) => add((g as SVGGElement).getBBox()));
    if (!isFinite(x0)) return;
    const minW = 560;
    const minH = 340;
    let w = x1 - x0;
    let h = y1 - y0;
    if (w < minW) {
      x0 -= (minW - w) / 2;
      w = minW;
    }
    if (h < minH) {
      y0 -= (minH - h) / 2;
      h = minH;
    }
    const pad = 24;
    this.target = [x0 - pad, y0 - pad, w + pad * 2, h + pad * 2];
    if (!this.fitted || document.hidden) {
      this.view = [...this.target];
      this.svg.setAttribute("viewBox", this.view.join(" "));
    }
    this.fitted = true;
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    this.view = this.view.map((v, k) => v + (this.target[k] - v) * 0.09);
    this.svg.setAttribute("viewBox", this.view.map((v) => v.toFixed(1)).join(" "));
    for (const f of this.flows)
      for (const p of f.dots) {
        if (!this.paused) {
          const nt = p.t + dt * f.speed;
          if (nt >= 1) this.pulse(f.to);
          p.t = nt % 1;
        }
        const pt = f.path.getPointAtLength(p.t * f.len);
        p.d.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
        p.d.setAttribute("opacity", String(Math.min(1, Math.sin(p.t * Math.PI) * 3)));
      }
    this.raf = requestAnimationFrame(this.tick);
  };

  private pulse(id: string) {
    const g = this.nodes[id]?.g;
    if (!g) return;
    g.classList.remove("pulse");
    void g.getBoundingClientRect();
    g.classList.add("pulse");
  }

  /** Hide everything, then replay step i. */
  replay(i: number) {
    Object.values(this.nodes).forEach((N) => {
      N.g.classList.add("hidden");
      N.shadow.classList.add("hidden");
      N.glow.classList.remove("on");
      N.visible = false;
    });
    this.flows = [];
    this.layers.edges.innerHTML = "";
    this.layers.dots.innerHTML = "";
    this.layers.labels.innerHTML = "";
    setTimeout(() => this.go(i), 350);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.svg.innerHTML = "";
  }
}
