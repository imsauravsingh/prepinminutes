/* Scene engine: draws isometric blocks, grid-routed links and flowing dots.
   A lesson is plain data (see types.ts); this file never changes per lesson. */
import { linkGrid, visibleNodes } from "./layout";
import { ringArcAngles, ringKey, type RingArcSpec, type RingOverride } from "./ring";
import type { FlowKind, Lesson, LessonBadge, LessonLink, LessonNode, LessonStep, NodeState, PanelContent } from "./types";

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
/** Face colours per block colour: [light, dark] for the top and for the sides. */
const PALETTE: Record<string, { top: [string, string]; side: [string, string] }> = {
  "#a6c0f0": { top: ["#dfebf9", "#cde0f5"], side: ["#bcd3ef", "#a9c5e8"] }, // server: blue
  "#b9cdf7": { top: ["#dfebf9", "#cde0f5"], side: ["#bcd3ef", "#a9c5e8"] }, // client: blue
  "#f2b27e": { top: ["#fee6cc", "#fcd4ad"], side: ["#f9c697", "#f3b47f"] }, // lb: orange
  "#bfe2a8": { top: ["#e2f2d7", "#d1e9c2"], side: ["#c3e1b2", "#b3d79f"] }, // cdn: green
  "#f3d48a": { top: ["#fff3d6", "#fee7b8"], side: ["#fcdb9c", "#f6cd82"] }, // dns: yellow
  "#d3c3f0": { top: ["#f2eaf9", "#e6dbf4"], side: ["#d9cbef", "#cbbae6"] }, // db: purple
  "#f1b5c6": { top: ["#fde9ef", "#f9d7e1"], side: ["#f4c3d1", "#eab0c1"] }, // cache: pink
  "#e8aab0": { top: ["#fbe0e0", "#f6cccd"], side: ["#efb6b8", "#e4a0a4"] }, // busy: red
  "#c9c4bd": { top: ["#ebe8e3", "#dedad4"], side: ["#cfcac3", "#bfb9b1"] }, // down: grey
  slab: { top: ["#f7f0e7", "#f0e7dc"], side: ["#ece2d5", "#e3d7c8"] },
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
    "M6.5 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0z",
    "M6.5 12h4.5M11 12l3-6h6M11 12l3 6h6M11 12h9",
    "M18 4l2 2-2 2M18 16l2 2-2 2M18 10l2 2-2 2",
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
  car: [
    "M5 11l1.6-4.5A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.5L19 11",
    "M3 11h18v6H3z",
    "M6.5 17a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17.5 17a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z",
  ],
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
  /** Redraws the caption pill under the block. */
  setCaption?: (text?: string) => void;
  /** Redraws step-dependent content (panel rows, queue length). */
  update?: (s: LessonStep) => void;
}
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

interface RunningFlow {
  path: SVGPathElement;
  len: number;
  to: string;
  kind: FlowKind;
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
let clipSeq = 0;
/** Shared blur used for the soft top sheen; set by the scene so ids stay unique per diagram. */
let SHEEN_FILTER = "";
let CYL_SHEEN = "none";

/**
 * Rounded prism: `top` is the top face, listed from its rightmost corner going
 * down (clockwise on screen). The lower chain is extruded by D to make the sides.
 * Draw order: side fill, right-half shade, top fill, soft sheen, seam highlight + shadow,
 * then ONE dark outline around the silhouette (no dark line between top and sides).
 */
function shapePrism(g: Element, x: number, top: Pt[], D: number, round: number): Shape {
  let L = 0;
  top.forEach((q, i) => {
    if (q[0] < top[L][0] - 0.01) L = i;
  });
  const lower = top.slice(0, L + 1).map((q) => [q[0], q[1] + D] as Pt);
  const sil: Pt[] = [top[0], ...lower, ...top.slice(L)];
  const silD = roundedPath(sil, round);
  const side = el("path", { d: silD }, g);
  // the right half of the sides is a touch darker
  const clipId = `pc${++clipSeq}-${Math.random().toString(36).slice(2, 6)}`;
  const clip = el("clipPath", { id: clipId }, g);
  el("path", { d: silD }, clip);
  const xs = top.map((q) => q[0]);
  const yMax = Math.max(...top.map((q) => q[1])) + D;
  el(
    "rect",
    {
      x,
      y: Math.min(...top.map((q) => q[1])),
      width: Math.max(...xs) - x + 2,
      height: yMax - Math.min(...top.map((q) => q[1])),
      fill: "#3a2a14",
      opacity: 0.05,
      "clip-path": `url(#${clipId})`,
    },
    g,
  );
  const t = el("path", { d: roundedPath(top, round) }, g);
  const cy = top.reduce((m, q) => m + q[1], 0) / top.length;
  // soft sheen: a smaller, blurred copy of the top
  const inner = top.map((q) => [x + (q[0] - x) * 0.9, cy - 3 + (q[1] - cy) * 0.72] as Pt);
  el("path", { d: roundedPath(inner, round * 0.8), fill: "#fff", opacity: 0.22, filter: SHEEN_FILTER }, g);
  // seam where the top meets the sides: a soft white line with a faint shadow under it
  const seam = top.slice(0, L + 1);
  const seamD = `M${seam.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L")}`;
  el(
    "path",
    {
      d: seamD,
      transform: "translate(0 1.4)",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": 0.75,
      "stroke-width": 1.6,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    g,
  );
  el(
    "path",
    {
      d: seamD,
      transform: "translate(0 3.4)",
      fill: "none",
      stroke: "#5a4123",
      "stroke-opacity": 0.07,
      "stroke-width": 2.4,
      "stroke-linecap": "round",
    },
    g,
  );
  el("path", { d: silD, class: "silhouette" }, g);
  return {
    faces: [
      { el: side, kind: "side" },
      { el: t, kind: "top" },
    ],
    cx: x,
    cy,
    topY: Math.min(...top.map((q) => q[1])),
    halfW: (Math.max(...xs) - Math.min(...xs)) / 2,
    bottomY: yMax,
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
  const bodyD = `M${x - R},${yT} L${x - R},${y} A${R},${ry} 0 0 0 ${x + R},${y} L${x + R},${yT} Z`;
  const body = el("path", { d: bodyD }, g);
  el("path", { d: bodyD, fill: CYL_SHEEN }, g);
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
  // thin white arc along the front of the lid
  el(
    "path",
    {
      d: `M${x - R + 3},${yT + 2.5} A${R - 3},${ry - 2} 0 0 0 ${x + R - 3},${yT + 2.5}`,
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": 0.7,
      "stroke-width": 1.4,
    },
    g,
  );
  el("path", { d: bodyD, class: "silhouette" }, g);
  el("ellipse", { cx: x, cy: yT, rx: R, ry, class: "silhouette" }, g);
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
function shapePeople(g: Element, x: number, y: number, s: number): Shape {
  const W = 86 * s;
  const H = 50 * s;
  const base = shapePrism(g, x, boxTop(x, y - 12 * s, W, H), 12 * s, 12 * s);
  base.faces.forEach((f) => f.el.setAttribute("data-plat", "1"));
  const people = el("g", {}, g);
  // 5 neatly spaced isometric riders (back 2 + front 3) so they read clearly instead of a noisy 16-dot clump.
  const spots: Array<[number, number, string]> = [
    [-0.28, -0.34, "#d3c3f0"],
    [0.24, -0.32, "#f3d48a"],
    [-0.44, 0.14, "#a6c0f0"],
    [0.02, 0.2, "#b9dea0"],
    [0.44, 0.08, "#f2b27e"],
  ];
  for (const [u, w, fill] of spots) {
    const px = x + (u * W) / 2 - (w * W) / 2;
    const py = y - 12 * s + (u * H) / 2 + (w * H) / 2;
    const k = 1.45 * s;
    el(
      "rect",
      {
        x: px - 5.5 * k,
        y: py - 16 * k,
        width: 11 * k,
        height: 16 * k,
        rx: 5.5 * k,
        fill,
        stroke: INK,
        "stroke-width": 1.5,
      },
      people,
    );
    el("circle", { cx: px, cy: py - 21.5 * k, r: 5.4 * k, fill: "#fff8ee", stroke: INK, "stroke-width": 1.5 }, people);
  }
  base.topY -= 36 * s;
  return base;
}
function shapeCars(g: Element, x: number, y: number, s: number): Shape {
  const W = 94 * s;
  const H = 54 * s;
  const base = shapePrism(g, x, boxTop(x, y - 12 * s, W, H), 12 * s, 12 * s);
  base.faces.forEach((f) => f.el.setAttribute("data-plat", "1"));
  const fleet = el("g", {}, g);
  // 3 crisp isometric pastel cabs arranged cleanly on the platform (back-center + front-left + front-right).
  const spots: Array<[number, number, string]> = [
    [-0.1, -0.44, "#fff3d6"],
    [-0.44, 0.14, "#dfebf9"],
    [0.36, 0.06, "#e2f2d7"],
  ];
  for (const [u, w, bodyFill] of spots) {
    const cx = x + (u * W) / 2 - (w * W) / 2;
    const cy = y - 12 * s + (u * H) / 2 + (w * H) / 2;
    const car = el("g", { transform: `translate(${cx},${cy}) scale(${s})` }, fleet);
    // ground contact shadow
    el("ellipse", { cx: 0, cy: 3, rx: 16, ry: 6, fill: "rgba(42,38,34,0.16)" }, car);
    // chassis
    el("rect", { x: -15, y: -10, width: 30, height: 12, rx: 4.5, fill: bodyFill, stroke: INK, "stroke-width": 1.6 }, car);
    // cabin roof
    el("path", { d: "M-9.5,-10 L-6.2,-17.5 Q-5.5,-19 -3.5,-19 L4.5,-19 Q6.5,-19 7.2,-17.5 L10,-10 Z", fill: bodyFill, stroke: INK, "stroke-width": 1.5, "stroke-linejoin": "round" }, car);
    // windshield
    el("path", { d: "M-6.8,-10.8 L-4.5,-16 L4.8,-16 L7,-10.8 Z", fill: "#b9cdf7", stroke: INK, "stroke-width": 1 }, car);
    // subtle taxi/cab roof beacon
    el("rect", { x: -2.5, y: -21.5, width: 5, height: 2.8, rx: 1.2, fill: "#f2b27e", stroke: INK, "stroke-width": 1 }, car);
    // headlights
    el("circle", { cx: 12.2, cy: -5, r: 1.6, fill: "#fff8ee", stroke: INK, "stroke-width": 0.9 }, car);
    // wheels
    el("circle", { cx: -8.5, cy: 2.2, r: 3.6, fill: "#3c3732", stroke: INK, "stroke-width": 1 }, car);
    el("circle", { cx: -8.5, cy: 2.2, r: 1.3, fill: "#e6dfd5" }, car);
    el("circle", { cx: 8.5, cy: 2.2, r: 3.6, fill: "#3c3732", stroke: INK, "stroke-width": 1 }, car);
    el("circle", { cx: 8.5, cy: 2.2, r: 1.3, fill: "#e6dfd5" }, car);
  }
  base.topY -= 26 * s;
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
  const screenD = roundedPath([a, b, [b[0], b[1] - S], [a[0], a[1] - S]], 6 * s);
  const screen = el("path", { d: screenD }, g);
  el("path", { d: screenD, class: "silhouette" }, g);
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

function shapePhone(g: Element, x: number, y: number, s: number): Shape {
  const plat = shapePrism(g, x, boxTop(x, y - 10 * s, 60 * s, 34 * s), 12 * s, 12 * s);
  plat.faces.forEach((f) => f.el.setAttribute("data-plat", "1"));
  // the phone stands upright, facing down-left like the laptop screen
  const W = 26 * s;
  const S = 64 * s;
  const a: Pt = [x - W * 0.95, y - 20 * s];
  const b: Pt = [x + W * 0.25, y - 20 * s - W * 0.69];
  const quad = (o: number): Pt[] => [
    [a[0] + o, a[1] - o * 0.6],
    [b[0] + o, b[1] - o * 0.6],
    [b[0] + o, b[1] - S - o * 0.6],
    [a[0] + o, a[1] - S - o * 0.6],
  ];
  const back = roundedPath(quad(5 * s), 7 * s);
  const backEl = el("path", { d: back }, g);
  const front = roundedPath(quad(0), 7 * s);
  const frontEl = el("path", { d: front }, g);
  el("path", { d: back, class: "silhouette" }, g);
  el("path", { d: front, class: "silhouette" }, g);
  const ins = 4 * s;
  const q = quad(0);
  el(
    "path",
    {
      d: roundedPath(
        [
          [q[0][0] + ins, q[0][1] - ins],
          [q[1][0] - ins, q[1][1] - ins + 2],
          [q[2][0] - ins, q[2][1] + ins * 2 + 2],
          [q[3][0] + ins, q[3][1] + ins * 2],
        ],
        3,
      ),
      class: "glass",
    },
    g,
  );
  return {
    faces: [...plat.faces, { el: backEl, kind: "side" }, { el: frontEl, kind: "top" }],
    cx: x,
    cy: y - 20 * s,
    topY: b[1] - S - 5 * s,
    halfW: 60 * s,
    bottomY: plat.bottomY,
  };
}

const ZONE_TONES = {
  green: { fill: "#e3f0d6", stroke: "#6fa85a", text: "#3d6b26" },
  neutral: { fill: "#f3ebdf", stroke: "#b5a184", text: "#6f5f48" },
  red: { fill: "#f8e1dc", stroke: "#c9604f", text: "#a8402f" },
};

/** Dashed floor region with its label printed along the lower-left edge. */
function shapeZone(g: Element, n: LessonNode): Shape {
  const w = n.w || 6;
  const h = n.h || 4;
  const t = ZONE_TONES[n.tone || "neutral"];
  const pts = [iso(n.u, n.v), iso(n.u + w, n.v), iso(n.u + w, n.v + h), iso(n.u, n.v + h)];
  el("path", { d: roundedPath(pts, 10), fill: t.fill, "fill-opacity": 0.75, stroke: t.stroke, class: "zone-floor" }, g);
  if (n.label) {
    const [x0, y0] = iso(n.u + 0.5, n.v + h - 0.35);
    const ang = (Math.atan2(GH, GW) * 180) / Math.PI;
    const txt = el(
      "text",
      { x: 0, y: 0, class: "zone-label", fill: t.text, transform: `translate(${x0},${y0}) rotate(${ang})` },
      g,
    );
    txt.textContent = n.label.replace("\n", " ").toUpperCase();
  }
  const [cx, cy] = iso(n.u + w / 2, n.v + h / 2);
  return { faces: [], cx, cy, topY: pts[0][1], halfW: (pts[1][0] - pts[3][0]) / 2, bottomY: pts[2][1] };
}

/** Floating card with a title row and mono rows. */
function drawPanel(g: Element, x: number, y: number, n: LessonNode, c: PanelContent) {
  g.innerHTML = "";
  const rows = c.rows;
  const title = (n.label || "").replace("\n", " ");
  const longest = Math.max(title.length * 7.4 + (n.icon ? 22 : 0), ...rows.map((t) => t.length * 6.7));
  const W = Math.max(150, longest + 28);
  const H = 38 + rows.length * 22 + 8;
  const x0 = x - W / 2;
  const y0 = y - H / 2;
  el("rect", { x: x0 + 3, y: y0 + 5, width: W, height: H, rx: 12, class: "panel-shadow" }, g);
  el("rect", { x: x0, y: y0, width: W, height: H, rx: 12, class: "panel-card" }, g);
  if (n.icon) drawIcon(g, n.icon, x0 + 12, y0 + 10, 15, INK, 2);
  el("text", { x: x0 + (n.icon ? 33 : 14), y: y0 + 22, class: "panel-title" }, g).textContent = title;
  el("line", { x1: x0, x2: x0 + W, y1: y0 + 34, y2: y0 + 34, class: "panel-rule" }, g);
  rows.forEach((t, k) => {
    const ry = y0 + 40 + k * 22;
    const cls = k === c.hot ? "hot" : k === c.good ? "good" : "";
    if (cls) el("rect", { x: x0 + 6, y: ry, width: W - 12, height: 20, rx: 6, class: "panel-row-bg " + cls }, g);
    el("text", { x: x0 + 14, y: ry + 14, class: "panel-row " + cls }, g).textContent = t;
  });
  el("rect", { x: x0, y: y0, width: W, height: H, rx: 12, class: "silhouette" }, g);
  return { W, H };
}

/** Horizontal 3D transparent cylindrical Topic pipe with message dots flowing inside. */
function shapeTopic(g: Element, x: number, y: number, s: number): Shape {
  const hw = 58 * s; // half length
  const ry = 23 * s; // tube radius
  const rx = 10 * s; // end-cap horizontal radius
  const leftX = x - hw;
  const rightX = x + hw;

  // Soft ground shadow underneath
  el("ellipse", { cx: x, cy: y + ry + 11 * s, rx: hw + 4 * s, ry: 9 * s, fill: "rgba(42,38,34,0.10)" }, g);

  // Inner back cylinder body (warm pastel orange-cream)
  const bodyD = `M ${leftX} ${y - ry} H ${rightX} A ${rx} ${ry} 0 0 1 ${rightX} ${y + ry} H ${leftX} A ${rx} ${ry} 0 0 1 ${leftX} ${y - ry} Z`;
  el("path", { d: bodyD, fill: "#fde7c9", stroke: INK, "stroke-width": 2, "stroke-linejoin": "round" }, g);

  // Subtle internal vertical lane ribs for depth
  [-24, 0, 24].forEach((dx) => {
    const lx = x + dx * s;
    el(
      "path",
      {
        d: `M ${lx} ${y - ry + 2} A ${rx * 0.72} ${ry - 2} 0 0 1 ${lx} ${y + ry - 2}`,
        fill: "none",
        stroke: "rgba(180,126,64,0.28)",
        "stroke-width": 1.3,
        "stroke-dasharray": "3 3",
      },
      g,
    );
  });

  // Left open mouth dark cavity
  el("ellipse", { cx: leftX, cy: y, rx, ry, fill: "#f4c892", stroke: INK, "stroke-width": 2 }, g);
  el("ellipse", { cx: leftX, cy: y, rx: rx * 0.62, ry: ry * 0.68, fill: "#d99d5d" }, g);

  // Glowing message dots traveling INSIDE the cylinder
  const dots = [
    { dy: -7 * s, delay: "0s", fill: "#efa45f" },
    { dy: 5 * s, delay: "-0.7s", fill: "#76c070" },
    { dy: -2 * s, delay: "-1.4s", fill: "#5c86d6" },
    { dy: 7 * s, delay: "-2.1s", fill: "#e89b8e" },
  ];
  dots.forEach((d) => {
    el(
      "circle",
      {
        cx: x,
        cy: y + d.dy,
        r: 5.5 * s,
        fill: d.fill,
        stroke: INK,
        "stroke-width": 1.4,
        class: "topic-dot",
        style: `animation-delay:${d.delay}`,
      },
      g,
    );
  });

  // Semi-transparent glossy glass front sheen + top highlight bar
  const glassD = `M ${leftX} ${y - ry} H ${rightX} A ${rx} ${ry} 0 0 1 ${rightX} ${y + ry} H ${leftX} A ${rx} ${ry} 0 0 0 ${leftX} ${y - ry} Z`;
  el("path", { d: glassD, fill: "rgba(255,248,236,0.30)", stroke: "none", "pointer-events": "none" }, g);
  el(
    "line",
    {
      x1: leftX + 6 * s,
      y1: y - ry + 6.5 * s,
      x2: rightX - 6 * s,
      y2: y - ry + 6.5 * s,
      stroke: "rgba(255,255,255,0.85)",
      "stroke-width": 3.5 * s,
      "stroke-linecap": "round",
      "pointer-events": "none",
    },
    g,
  );
  // Crisp outer rim stroke & right exit mouth ring
  el("path", { d: bodyD, fill: "none", stroke: INK, "stroke-width": 2.1, "stroke-linejoin": "round", "pointer-events": "none" }, g);
  el("ellipse", { cx: rightX, cy: y, rx, ry, fill: "rgba(252,216,170,0.45)", stroke: INK, "stroke-width": 2, "pointer-events": "none" }, g);

  return {
    faces: [],
    cx: x,
    cy: y,
    topY: y - ry,
    halfW: hw + rx,
    bottomY: y + ry,
  };
}

/** Row of waiting messages along the u axis on a flat tray. */
function drawQueue(g: Element, n: LessonNode, count: number) {
  g.innerHTML = "";
  const slots = Math.max(count, n.w || 6);
  const step = 0.55;
  const a = iso(n.u - 0.5, n.v - 0.5);
  const b = iso(n.u + slots * step, n.v - 0.5);
  const c = iso(n.u + slots * step, n.v + 0.5);
  const d = iso(n.u - 0.5, n.v + 0.5);
  el("path", { d: roundedPath([a, b, c, d], 8), class: "queue-tray" }, g);
  for (let k = 0; k < count; k++) {
    const [px, py] = iso(n.u + k * step + 0.1, n.v);
    const m = el("g", { class: "queue-msg", style: `animation-delay:${(k * 0.12).toFixed(2)}s` }, g);
    el("circle", { cx: px, cy: py - 4, r: 4.6, fill: "#efa45f", stroke: INK, "stroke-width": 1.3 }, m);
    el("circle", { cx: px, cy: py - 4, r: 8, class: "held" }, m);
  }
}

/** Consistent-hashing ring: an iso ellipse split into arcs, one per owner, with key dots. */
function shapeRing(g: Element, n: LessonNode, s: number, ov?: RingOverride): Shape {
  const [x, y] = iso(n.u, n.v);
  const R = 92 * s;
  const ry = R * (GH / GW);
  const arcs = (ov?.arcs?.length ? ov.arcs : n.arcs?.length ? n.arcs : [{ label: "A" }]) as RingArcSpec[];
  const angles = ringArcAngles(arcs);
  const cols = ["#a6c0f0", "#f2b27e", "#b9dea0", "#d3c3f0", "#f1b5c6", "#f3d48a"];
  const at = (t: number): Pt => [
    x + Math.cos(t * 2 * Math.PI - Math.PI / 2) * R,
    y + Math.sin(t * 2 * Math.PI - Math.PI / 2) * ry,
  ];
  el("ellipse", { cx: x, cy: y + 7, rx: R, ry, class: "ring-depth" }, g);
  arcs.forEach((arc, k) => {
    const { t0, t1 } = angles[k];
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) pts.push(at(t0 + ((t1 - t0) * i) / 24));
    el(
      "path",
      {
        d: "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L"),
        stroke: arc.color || cols[k % cols.length],
        class: "ring-arc",
      },
      g,
    );
    const [mx, my] = at((t0 + t1) / 2);
    const out = 1.22;
    pill(g, x + (mx - x) * out, y + (my - y) * out, arc.label, "pill ring-owner");
  });
  el("ellipse", { cx: x, cy: y, rx: R + 7, ry: ry + 7, class: "silhouette" }, g);
  el("ellipse", { cx: x, cy: y, rx: R - 7, ry: ry - 7, class: "silhouette" }, g);
  (ov?.keys || n.keys || []).forEach((raw, i) => {
    const key = ringKey(raw);
    const [kx, ky] = at(key.at);
    if (ov?.focus === i) el("circle", { cx: kx, cy: ky, r: 10, class: "ring-key-halo" }, g);
    if (key.tone === "default") {
      el("circle", { cx: kx, cy: ky, r: 4.6, fill: "#fff8ee", stroke: INK, "stroke-width": 1.5 }, g);
    } else {
      el("circle", { cx: kx, cy: ky, r: 5.4, class: "ring-key ring-key-" + key.tone }, g);
    }
    if (key.label) pill(g, x + (kx - x) * 0.74, y + (ky - y) * 0.74, key.label, "pill ring-keylabel");
  });
  if (n.label) pill(g, x, y, n.label.replace("\n", " "), "pill ring-title");
  return { faces: [], cx: x, cy: y, topY: y - ry - 20, halfW: R, bottomY: y + ry + 20 };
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

/** Shrink a block's label around (cx, cy) until all of its text sits inside the top face. */
function fitInside(lab: SVGGElement, top: SVGGeometryElement, cx: number, cy: number) {
  const texts = [...lab.querySelectorAll("text")] as SVGTextElement[];
  if (!texts.length || !top.isPointInFill) return;
  for (let k = 1; k >= 0.6; k -= 0.04) {
    const inside = texts.every((t) => {
      const b = t.getBBox();
      return [
        [b.x + 1, b.y + 2],
        [b.x + b.width - 1, b.y + 2],
        [b.x + 1, b.y + b.height - 2],
        [b.x + b.width - 1, b.y + b.height - 2],
      ].every(([x, y]) => top.isPointInFill(new DOMPoint(cx + (x - cx) * k, cy + (y - cy) * k)));
    });
    if (inside) {
      if (k < 1) lab.setAttribute("transform", `translate(${cx * (1 - k)} ${cy * (1 - k)}) scale(${k})`);
      return;
    }
  }
}

const LABEL_MIN_PX = 9;
/** Diagrams are drawn 10% smaller than the stage allows. Narrow (phone) stages use all of it: they are small already. */
const DEFAULT_ZOOM = 0.9;
const NARROW_STAGE_PX = 600;
const LABEL_MAX_BOOST = 1.9;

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
  private layers: Record<"zones" | "edges" | "shadows" | "nodes" | "fx" | "dots" | "labels", SVGGElement>;
  private nodes: Record<string, NodeEl> = {};
  private flows: RunningFlow[] = [];
  private gradCache: Record<string, string> = {};
  private defs: SVGDefsElement;
  private gridRect!: SVGRectElement;
  private view = [-300, -150, 600, 360];
  private target = [-300, -150, 600, 360];
  private raf = 0;
  private last = 0;
  private fitted = false;
  private seenEdges = new Set<string>();
  private curStep = -1;
  /** Second framing pass once blocks, chips and labels have finished animating in. */
  private refit = 0;
  private override: LessonStep | undefined;
  /** Set when the reader zooms or pans; cleared by fitView() and on every step. */
  private userView: number[] | null = null;
  private drag: { x: number; y: number; view: number[] } | null = null;
  private uid = Math.random().toString(36).slice(2, 7);
  /** Starts paused: the reader presses Play (or steps with Next). Dots show one still frame meanwhile. */
  paused = true;

  constructor(svg: SVGSVGElement, lesson: Lesson) {
    this.svg = svg;
    this.lesson = lesson;
    svg.innerHTML = "";
    this.defs = el("defs", {}, svg);
    const id = (s: string) => `${s}-${this.uid}`;
    [
      ["soft", 7],
      ["glow", 5],
      ["sheen", 2.2],
    ].forEach(([n, d]) => {
      const f = el("filter", { id: id(String(n)), x: "-50%", y: "-50%", width: "200%", height: "200%" }, this.defs);
      el("feGaussianBlur", { stdDeviation: d }, f);
    });
    SHEEN_FILTER = `url(#${id("sheen")})`;
    const cyl = el("linearGradient", { id: id("cyl"), x1: 0, y1: 0, x2: 1, y2: 0 }, this.defs);
    [
      [0, "#fff", 0],
      [0.3, "#fff", 0.35],
      [0.55, "#fff", 0.05],
      [1, "#4b2f6b", 0.08],
    ].forEach(([o, col, a]) => el("stop", { offset: o, "stop-color": col, "stop-opacity": a }, cyl));
    CYL_SHEEN = `url(#${id("cyl")})`;
    // 28×14 isometric grid that fades out toward the stage edges
    const pat = el("pattern", { id: id("grid"), width: 28, height: 14, patternUnits: "userSpaceOnUse", x: 0, y: -7 }, this.defs);
    el(
      "path",
      { d: "M0 7 L14 0 L28 7 L14 14 Z", fill: "none", stroke: "#a8916f", "stroke-opacity": 0.3, "stroke-width": 0.8 },
      pat,
    );
    const fade = el("radialGradient", { id: id("fade"), cx: 0.5, cy: 0.5, r: 0.5 }, this.defs);
    [
      [0, 1],
      [0.42, 0.92],
      [0.78, 0.35],
      [1, 0],
    ].forEach(([o, a]) => el("stop", { offset: o, "stop-color": "#fff", "stop-opacity": a }, fade));
    const mask = el("mask", { id: id("gmask"), maskContentUnits: "objectBoundingBox" }, this.defs);
    el("rect", { x: 0, y: 0, width: 1, height: 1, fill: `url(#${id("fade")})` }, mask);
    ["arrow", "arrowOn"].forEach((m) => {
      const mk = el(
        "marker",
        { id: id(m), viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" },
        this.defs,
      );
      el("path", { d: "M0.5 0.5 L9.5 5 L0.5 9.5 z", fill: m === "arrowOn" ? INK : "#c3b49f", "stroke-linejoin": "round" }, mk);
    });
    const bg = el("g", {}, svg);
    this.gridRect = el(
      "rect",
      { x: -400, y: -300, width: 800, height: 600, fill: `url(#${id("grid")})`, mask: `url(#${id("gmask")})` },
      bg,
    );
    this.layers = {
      zones: el("g", {}, svg),
      edges: el("g", {}, svg),
      shadows: el("g", {}, svg),
      fx: el("g", {}, svg),
      nodes: el("g", {}, svg),
      dots: el("g", {}, svg),
      labels: el("g", {}, svg),
    };
    lesson.nodes.forEach((n) => this.drawNode(n));
    svg.addEventListener("wheel", this.onWheel, { passive: false });
    svg.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    this.raf = requestAnimationFrame(this.tick);
  }

  private ref(s: string) {
    return `url(#${s}-${this.uid})`;
  }

  /** Two-stop face gradients, about 5% apart, like soft clay. Platforms use the neutral slab colours. */
  private grad(color: string, kind: string, plat = false) {
    const pal = plat ? PALETTE.slab : PALETTE[color];
    const stopsFor = (): [string, string] => {
      if (pal) return kind === "top" ? pal.top : pal.side;
      return kind === "top" ? [mix(color, 1.55), mix(color, 1.42)] : [mix(color, 1.14), mix(color, 1.0)];
    };
    const [a, b] = stopsFor();
    const key = a + b + kind;
    if (this.gradCache[key]) return `url(#${this.gradCache[key]})`;
    const id = `g${Object.keys(this.gradCache).length}-${this.uid}`;
    const g = el(
      "linearGradient",
      kind === "top" ? { id, x1: 0, y1: 0, x2: 0.35, y2: 1 } : { id, x1: 0, y1: 0, x2: 0, y2: 1 },
      this.defs,
    );
    el("stop", { offset: 0, "stop-color": a }, g);
    el("stop", { offset: 1, "stop-color": b }, g);
    this.gradCache[key] = id;
    return `url(#${id})`;
  }

  private drawNode(n: LessonNode) {
    const [x, y] = iso(n.u, n.v);
    const s = n.size || 1;
    const flat = n.shape === "zone" || n.shape === "panel" || n.shape === "queue" || n.shape === "ring";
    const g = el(
      "g",
      { class: "node hidden" + (flat ? " flat " + n.shape : ""), "data-lesson-node": n.id },
      n.shape === "zone" ? this.layers.zones : this.layers.nodes,
    );
    const body = el("g", { class: "body" }, g);
    let shp: Shape;
    let onTop = true;
    let r: number;
    let update: NodeEl["update"];
    let ringOverridden = false;
    if (n.shape === "zone") {
      shp = shapeZone(body, n);
      onTop = false;
      r = 20;
    } else if (n.shape === "panel") {
      const first = n.panel || { rows: [] };
      const { W, H } = drawPanel(body, x, y, n, first);
      shp = { faces: [], cx: x, cy: y, topY: y - H / 2, halfW: W / 2, bottomY: y + H / 2 };
      onTop = false;
      r = Math.min(W, H) / 2 + 6;
      update = (st) => drawPanel(body, x, y, n, st.panels?.[n.id] || first);
    } else if (n.shape === "queue") {
      drawQueue(body, n, n.count ?? 4);
      const slots = Math.max(n.count ?? 4, n.w || 6);
      const [ex] = iso(n.u + slots * 0.55, n.v + 0.5);
      shp = {
        faces: [],
        cx: x,
        cy: y,
        topY: y - 26,
        halfW: Math.abs(ex - x) + 20,
        bottomY: iso(n.u + slots * 0.55, n.v + 0.5)[1],
      };
      onTop = false;
      r = 30;
      update = (st) => drawQueue(body, n, st.queues?.[n.id] ?? n.count ?? 4);
    } else if (n.shape === "ring") {
      shp = shapeRing(body, n, s);
      onTop = false;
      r = 92 * s;
      update = (st) => {
        const ov = st.rings?.[n.id];
        if (!ov && !ringOverridden) return;
        ringOverridden = !!ov;
        body.innerHTML = "";
        shapeRing(body, n, s, ov);
      };
    } else if (n.shape === "phone") {
      shp = shapePhone(body, x, y, s);
      onTop = false;
      r = 56 * s;
    } else if (n.shape === "hex") {
      shp = shapePrism(body, x, hexTop(x, y - 32 * s, 60 * s), 32 * s, 11 * s);
      r = 62 * s;
    } else if (n.shape === "cyl") {
      shp = shapeCyl(body, x, y, 48 * s, 56 * s);
      r = 54 * s;
    } else if (n.shape === "topic") {
      shp = shapeTopic(body, x, y, s);
      onTop = false;
      r = 58 * s;
    } else if (n.shape === "crowd") {
      shp = shapeCrowd(body, x, y, s);
      onTop = false;
      r = 72 * s;
    } else if (n.shape === "people") {
      shp = shapePeople(body, x, y, s);
      onTop = false;
      r = 70 * s;
    } else if (n.shape === "cars") {
      shp = shapeCars(body, x, y, s);
      onTop = false;
      r = 74 * s;
    } else if (n.shape === "laptop") {
      shp = shapeLaptop(body, x, y, s);
      onTop = false;
      r = 80 * s;
    } else {
      shp = shapePrism(body, x, boxTop(x, y - 32 * s, 58 * s, 33 * s), 32 * s, 12 * s);
      r = 56 * s;
    }
    shp.faces.forEach((f) => f.el.classList.add("face"));
    if (onTop && n.shape !== "cyl") {
      const lab = el("g", { class: "label" }, body);
      drawTopLabel(lab, shp.cx, shp.cy, n.icon, n.label || "", n.sub, s);
      fitInside(lab, shp.faces[1].el as SVGGeometryElement, shp.cx, shp.cy);
    } else if (n.shape === "cyl" && n.icon) drawTopLabel(body, shp.cx, shp.cy, n.icon, "", undefined, s * 1.05);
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
        class: "shadow hidden" + (flat ? " none" : ""),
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
        class: "glow" + (flat ? " none" : ""),
      },
      this.layers.shadows,
    );
    // blocks without a printed top (people, laptop, cylinder) show their name above
    // people and laptops show their name above; a cylinder gets a name pill beside it
    const name =
      !onTop && (!flat || n.shape === "queue") && n.shape !== "topic" && n.label
        ? el("text", { x, y: shp.topY - 12, class: "name" }, g)
        : null;
    if (name) name.textContent = (n.label || "").replace("\n", " ");
    if (n.shape === "cyl" && n.label) {
      const text = n.label.replace("\n", " ");
      const w = text.length * 7.1 + 20;
      pill(g, x + shp.halfW + 12 + w / 2, shp.cy + 6, text, "pill name-pill");
    }
    if (n.shape === "topic" && n.label) {
      const subY = shp.bottomY + 19;
      const gLab = el("g", { class: "label" }, body);
      const t = el("text", { x: shp.cx, y: subY, class: "name", "text-anchor": "middle" }, gLab);
      t.textContent = n.label.replace("\n", " ");
      if (n.sub) {
        const sub = el("text", { x: shp.cx, y: subY + 13, class: "sub", "text-anchor": "middle" }, gLab);
        sub.textContent = n.sub;
      }
    }
    const capY = shp.bottomY + 22;
    const setCaption = (text?: string) => {
      g.querySelector(":scope > .pill.caption")?.remove();
      if (text) pill(g, x, capY, text, "pill caption", { icon: n.captionIcon });
    };
    setCaption(n.caption);
    const chips = el("g", { class: "chips" }, g);
    this.nodes[n.id] = {
      n,
      g,
      shadow,
      glow,
      faces: shp.faces,
      xmark,
      chips,
      name,
      x,
      y,
      topY: shp.topY,
      r,
      visible: false,
      update,
      setCaption,
    };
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
    N.g.classList.toggle("ghost", state === "ghost");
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
    let grid: Pt[] = linkGrid(link, this.lesson.nodes, this.lesson.links);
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
  /**
   * Show step i. `view` (from PrepFlow with Configuration rules) replaces the authored step;
   * when it is given for the step already on screen, only what changed is redrawn.
   */
  go(i: number, view?: LessonStep) {
    if (i !== this.curStep) this.userView = null;
    this.curStep = i;
    this.override = view;
    const L = this.lesson;
    const s = view || L.steps[i];
    const shown = new Set(visibleNodes(s));
    L.nodes.forEach((n) => {
      const N = this.nodes[n.id];
      const vis = shown.has(n.id);
      if (vis && !N.visible) this.ripple(N);
      N.visible = vis;
      N.g.classList.toggle("hidden", !vis);
      N.shadow.classList.toggle("hidden", !vis);
      this.paint(n.id, s.state?.[n.id]);
      this.setChips(n.id, s.badges?.[n.id], s.meters?.[n.id]);
      N.update?.(s);
      N.setCaption?.(s.captions?.[n.id] ?? n.caption);
    });

    // connections: links used before stay as faint lines; current ones are dark with arrows;
    // links into a dead block turn grey and dashed
    this.layers.edges.innerHTML = "";
    this.layers.dots.innerHTML = "";
    this.layers.labels.innerHTML = "";
    const active = new Set((s.flows || []).map((f) => f.from + ">" + f.to));
    const used = new Map<LessonLink, { dirs: Set<string>; on: boolean }>();
    [...L.steps.slice(0, i), s].forEach((st, k) =>
      (st.flows || []).forEach((f) => {
        const hit = this.linkFor(f.from, f.to);
        if (!hit) return;
        const u = used.get(hit.link) || { dirs: new Set<string>(), on: false };
        u.dirs.add(hit.reversed ? "ba" : "ab");
        if (k === i && active.has(f.from + ">" + f.to)) u.on = true;
        used.set(hit.link, u);
      }),
    );
    const seen = new Set<string>();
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
      // a line that was not on screen in the last step draws itself in
      const key = link.a + "-" + link.b;
      seen.add(key);
      if (!this.seenEdges.has(key) && !reduceMotion()) {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;
        void path.getBoundingClientRect();
        path.style.transition = "stroke-dashoffset .5s cubic-bezier(.2,.7,.2,1)";
        path.style.strokeDashoffset = "0";
        window.setTimeout(() => path.removeAttribute("style"), 600);
      }
    });
    this.seenEdges = seen;

    // things a line label must not cover: every visible block with its chips and caption
    const obstacles: DOMRect[] = [];
    Object.values(this.nodes).forEach((N) => {
      if (!N.visible || N.n.shape === "zone") return;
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
      const dots = Array.from({ length: count }, (_, k) => ({ d: drawDot(this.layers.dots, f.kind), t: this.paused ? 0.2 + (0.6 * k) / Math.max(1, count) : k / count }));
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
            [m.x, m.y - 50],
            [m.x, m.y + 50],
            [m.x, m.y - 72],
            [m.x, m.y + 72],
          );
        });
        // first free spot; if none is free, the one that covers the least
        const cover = ([x, y]: Pt) =>
          obstacles.reduce(
            (sum, o) =>
              sum +
              Math.max(0, Math.min(x + w / 2, o.x + o.width) - Math.max(x - w / 2, o.x)) *
                Math.max(0, Math.min(y + 12, o.y + o.height) - Math.max(y - 12, o.y)),
            0,
          );
        const spot = spots.find(([x, y]) => !clash(x, y, w)) || [...spots].sort((p, q) => cover(p) - cover(q))[0];
        pill(this.layers.labels, spot[0], spot[1], f.label, "flow-label", { icon: f.labelIcon });
        obstacles.push(new DOMRect(spot[0] - w / 2, spot[1] - 12, w, 24));
      }
      return [{ path, len, dots, to: f.to, kind: f.kind, speed: f.speed || 0.35 }];
    });

    this.fit();
    window.clearTimeout(this.refit);
    this.refit = window.setTimeout(() => this.fit(), 800);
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
    const fw = w + pad * 2;
    const fh = h + pad * 2;
    const zoom = this.lesson.steps[this.curStep]?.zoom ?? (this.svg.clientWidth < NARROW_STAGE_PX ? 1 : DEFAULT_ZOOM);
    const out = 1 / zoom; // a wider frame draws everything smaller
    this.target = [x0 - pad - (fw * (out - 1)) / 2, y0 - pad - (fh * (out - 1)) / 2, fw * out, fh * out];
    // grid covers the framed area plus a margin, so its fade sits at the stage edges
    const [tx, ty, tw, th] = this.target;
    Object.entries({ x: tx - tw * 0.1, y: ty - th * 0.1, width: tw * 1.2, height: th * 1.2 }).forEach(([k, v]) =>
      this.gridRect.setAttribute(k, String(v)),
    );
    if (!this.fitted || document.hidden) {
      this.view = [...this.target];
      this.svg.setAttribute("viewBox", this.view.join(" "));
    }
    this.fitted = true;
  }

  /** Return to the automatic framing. */
  fitView() {
    this.userView = null;
  }

  /**
   * On a small stage the whole diagram is scaled down to fit, and its 11-unit pill text can drop to 5 px.
   * Floating labels (pills, flow labels, badges, names) are enlarged around their own centre so they
   * stay at least LABEL_MIN_PX on screen, capped at LABEL_MAX_BOOST. Large stages keep boost 1.
   */
  private labelBoost = 1;
  private boostCap = LABEL_MAX_BOOST;
  private boostFrame = 0;
  private updateLabelBoost() {
    const w = this.svg.clientWidth;
    if (!w) return;
    // Re-measure collisions a few times a second (labels change per step; cheap: ~20 rects).
    if (this.boostFrame++ % 30 === 0) {
      this.boostCap = this.collisionFreeBoost();
      this.svg.dataset.boostCap = this.boostCap.toFixed(2);
    }
    const px = (11 * w) / this.view[2];
    const boost = Math.min(this.boostCap, LABEL_MAX_BOOST, Math.max(1, LABEL_MIN_PX / px));
    // Compare with the value actually on the element, so nothing else can leave a stale size behind.
    const onPage = parseFloat(this.svg.style.getPropertyValue("--label-boost")) || 1;
    this.labelBoost = onPage;
    if (Math.abs(boost - onPage) < 0.02) return;
    this.labelBoost = boost;
    this.svg.style.setProperty("--label-boost", boost.toFixed(2));
  }

  /**
   * Largest boost (1..LABEL_MAX_BOOST) at which enlarging the labels creates no new overlap with another label,
   * a load meter or a block's own label. Measured for real: each candidate size is applied, the rendered boxes
   * are compared with the boxes at normal size, then the current size is put back (all within one frame).
   * A busy diagram therefore stays at its original size instead of piling labels on top of each other.
   */
  private collisionFreeBoost() {
    const grow = [...this.svg.querySelectorAll(".pill, .flow-label, .badge-pill, text.name")];
    if (!grow.length) return LABEL_MAX_BOOST;
    const fixed = [...this.svg.querySelectorAll(".meter, .label")];
    const style = this.svg.style;
    const before = style.getPropertyValue("--label-boost");
    const PAD = 3; // keep a little clearance: labels move slightly with the animation
    const over = (a: DOMRect, b: DOMRect, pad: number) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > -pad &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > -pad;
    const pairs = (k: number, pad: number) => {
      style.setProperty("--label-boost", String(k));
      const g = grow.map((e) => e.getBoundingClientRect());
      const f = fixed.map((e) => e.getBoundingClientRect());
      const set = new Set<string>();
      g.forEach((x, i) => {
        if (!x.width) return;
        g.forEach((y, j) => j > i && y.width && over(x, y, pad) && set.add(i + "-" + j));
        f.forEach((y, j) => y.width && over(x, y, pad) && set.add(i + "-f" + j));
      });
      return set;
    };
    const base = pairs(1, 0);
    const ok = (k: number) => [...pairs(k, PAD)].every((key) => base.has(key));
    let lo = 1;
    let hi = LABEL_MAX_BOOST;
    if (ok(hi)) lo = hi;
    else
      for (let n = 0; n < 5; n++) {
        const mid = (lo + hi) / 2;
        if (ok(mid)) lo = mid;
        else hi = mid;
      }
    if (before) style.setProperty("--label-boost", before);
    else style.removeProperty("--label-boost");
    return Math.floor(lo * 20) / 20;
  }

  /** Screen pixel → diagram units. */
  private scale() {
    const r = this.svg.getBoundingClientRect();
    return Math.max(this.view[2] / (r.width || 1), this.view[3] / (r.height || 1));
  }

  private onWheel = (e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return; // plain scrolling keeps scrolling the page
    e.preventDefault();
    const base = this.userView || [...this.view];
    const k = Math.min(1.6, Math.max(0.6, Math.exp(e.deltaY * 0.01)));
    const r = this.svg.getBoundingClientRect();
    const fx = (e.clientX - r.left) / (r.width || 1);
    const fy = (e.clientY - r.top) / (r.height || 1);
    const w = Math.min(this.target[2] * 2, Math.max(this.target[2] * 0.3, base[2] * k));
    const h = (base[3] * w) / base[2];
    this.userView = [base[0] + (base[2] - w) * fx, base[1] + (base[3] - h) * fy, w, h];
  };

  private onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    this.drag = { x: e.clientX, y: e.clientY, view: this.userView || [...this.view] };
  };

  private onMove = (e: PointerEvent) => {
    if (!this.drag) return;
    const k = this.scale();
    const { x, y, view } = this.drag;
    if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) < 3) return;
    this.svg.classList.add("panning");
    this.userView = [view[0] - (e.clientX - x) * k, view[1] - (e.clientY - y) * k, view[2], view[3]];
  };

  private onUp = () => {
    this.drag = null;
    this.svg.classList.remove("panning");
  };

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    const goal = this.userView || this.target;
    this.view = this.view.map((v, k) => v + (goal[k] - v) * (this.userView ? 0.3 : 0.09));
    this.svg.setAttribute("viewBox", this.view.map((v) => v.toFixed(1)).join(" "));
    this.updateLabelBoost();
    for (const f of this.flows)
      for (const p of f.dots) {
        if (!this.paused) {
          const nt = p.t + dt * f.speed;
          if (nt >= 1) {
            this.pulse(f.to);
            this.arrive(f);
          }
          p.t = nt % 1;
        }
        const pt = f.path.getPointAtLength(p.t * f.len);
        p.d.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
        p.d.setAttribute("opacity", String(Math.min(1, Math.sin(p.t * Math.PI) * 3)));
      }
    this.raf = requestAnimationFrame(this.tick);
  };

  /** Pop where a dot lands; a failed request bursts red with a ✕. */
  private arrive(f: RunningFlow) {
    if (reduceMotion() || document.hidden) return;
    const pt = f.path.getPointAtLength(f.len);
    const fail = f.kind === "fail";
    const g = el(
      "g",
      { class: "fx " + (fail ? "fx-fail" : "fx-ok"), transform: `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})` },
      this.layers.fx,
    );
    el("circle", { r: fail ? 9 : 7, class: "fx-ring" }, g);
    if (fail) el("path", { d: "M-4 -4L4 4M4 -4L-4 4", class: "fx-x" }, g);
    window.setTimeout(() => g.remove(), fail ? 700 : 500);
  }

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
    this.seenEdges = new Set();
    this.layers.edges.innerHTML = "";
    this.layers.dots.innerHTML = "";
    this.layers.labels.innerHTML = "";
    setTimeout(() => this.go(i, this.override), 350);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.refit);
    this.svg.removeEventListener("wheel", this.onWheel);
    this.svg.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    this.svg.innerHTML = "";
  }
}
