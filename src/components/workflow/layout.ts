import { clamp, mix } from "./timing";

export type Pt = [x: number, y: number];
export type Box = { x: number; y: number; w: number; h: number };

/** A line kept as points, so it can be drawn part-way and something can travel along it. */
export class Path {
  private lengths: number[] = [0];
  private points: Pt[];
  constructor(points: Pt[]) {
    this.points = points;
    for (let i = 1; i < points.length; i++)
      this.lengths.push(this.lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  at(p: number): Pt {
    const want = clamp(p) * this.lengths.at(-1)!;
    const i = Math.max(
      1,
      this.lengths.findIndex((l) => l >= want),
    );
    const span = this.lengths[i] - this.lengths[i - 1] || 1;
    const f = (want - this.lengths[i - 1]) / span;
    return [mix(this.points[i - 1][0], this.points[i][0], f), mix(this.points[i - 1][1], this.points[i][1], f)];
  }
  d(from = 0, to = 1): string {
    if (to <= from) return "";
    const all = this.lengths.at(-1)!;
    const mid = this.points.filter((_, i) => this.lengths[i] > from * all && this.lengths[i] < to * all);
    return "M" + [this.at(from), ...mid, this.at(to)].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L");
  }
}

const curve = (a: Pt, b: Pt, c: Pt, d: Pt) =>
  Array.from({ length: 25 }, (_, i): Pt => {
    const p = i / 24;
    const q = 1 - p;
    const f = (n: 0 | 1) => q ** 3 * a[n] + 3 * q * q * p * b[n] + 3 * q * p * p * c[n] + p ** 3 * d[n];
    return [f(0), f(1)];
  });
/** Straight lines with rounded corners. */
const bend = (points: Pt[], r = 22): Pt[] =>
  points.flatMap((b, i): Pt[] => {
    const a = points[i - 1];
    const c = points[i + 1];
    if (!a || !c) return [b];
    const cut = (to: Pt): Pt => {
      const l = Math.hypot(to[0] - b[0], to[1] - b[1]);
      const k = Math.min(r, l / 2) / l;
      return [mix(b[0], to[0], k), mix(b[1], to[1], k)];
    };
    const s = cut(a);
    const e = cut(c);
    return Array.from({ length: 9 }, (_, j): Pt => {
      const p = j / 8;
      const f = (n: 0 | 1) => (1 - p) ** 2 * s[n] + 2 * p * (1 - p) * b[n] + p * p * e[n];
      return [f(0), f(1)];
    });
  });

export type Anchor = { x: number; y: number; a: "start" | "middle" | "end" };
const put = (x: number, y: number, a: Anchor["a"] = "start"): Anchor => ({ x, y, a });

export type WorkerGeo = {
  box: Box;
  wall: Path;
  loop: { x: number; y: number; r: number };
  tools: Pt[];
  memory: Pt;
  check: Pt;
  track: { x: number; y: number; w: number };
  /** Close-up labels. Each has its name on the line and its note below. */
  name: Anchor;
  list: Pt;
  boxLabel: Anchor;
  toolsLabel: Anchor;
  memoryLabel: Anchor;
  checkLabel: Anchor;
  /** Labels from a distance. */
  farName: Anchor;
  farStep: Anchor;
};
export type Layout = {
  tall: boolean;
  workers: WorkerGeo[];
  floor: Box;
  queue: Box;
  queueLabel: Anchor;
  shown: number;
  slot: (rank: number) => Pt;
  workersLabel: Anchor;
  gate: { x: number; y: number; r: number };
  gateLabel: Anchor;
  wait: (rank: number) => Pt;
  out: Box;
  store: Box;
  feed: Path[];
  exit: Path[];
  ship: Path;
  save: Path;
  heal: Path;
  next: Path;
  bracket: Path;
  ticks: Pt[];
  owner: Pt;
  ownerLabel: Anchor;
  saveLabel: Anchor;
  nextLabel: Anchor;
  healLabel: Anchor;
  pills: [Pt, Pt, Pt, Pt];
  views: (worker: number) => [Box, Box, Box, Box];
};

/** Starts at the done check and runs round the box, so the wall grows out of the loop's exit. */
const wall = ({ x, y, w, h }: Box, from: Pt) => {
  const corners: Pt[] = [
    [x + w, y + h],
    [x, y + h],
    [x, y],
    [x + w, y],
  ];
  // From the right side it meets all four corners in turn; from the bottom it starts one corner later.
  const order = from[1] === y + h ? [...corners.slice(1), corners[0]] : corners;
  return new Path(bend([from, ...order, from], 8));
};

const wide = (): Layout => {
  const workers = [175, 283, 391].map((cy): WorkerGeo => {
    const box = { x: 200, y: cy - 46, w: 300, h: 92 };
    return {
      box,
      wall: wall(box, [500, cy]),
      loop: { x: 264, y: cy, r: 30 },
      tools: [350, 372, 394].map((x): Pt => [x, cy - 46]),
      memory: [372, cy + 46],
      check: [500, cy],
      track: { x: 322, y: cy + 16, w: 150 },
      name: put(322, cy - 20),
      list: [434, cy - 22],
      boxLabel: put(202, cy + 58),
      toolsLabel: put(372, cy - 63, "middle"),
      memoryLabel: put(372, cy + 63, "middle"),
      checkLabel: put(514, cy - 1),
      farName: put(322, cy - 17),
      farStep: put(322, cy + 4),
    };
  });
  const out = { x: 724, y: 192, w: 208, h: 172 };
  const store = { x: 384, y: 526, w: 132, h: 68 };
  return {
    tall: false,
    workers,
    floor: { x: 16, y: 96, w: 932, h: 372 },
    queue: { x: 36, y: 180, w: 118, h: 168 },
    queueLabel: put(95, 198, "middle"),
    shown: 4,
    slot: (rank) => [95, 219 + rank * 31],
    workersLabel: put(200, 116),
    gate: { x: 668, y: 283, r: 28 },
    gateLabel: put(652, 336, "middle"),
    wait: (rank) => [586, 283 - rank * 30],
    out,
    store,
    feed: workers.map(({ loop: { y } }) => new Path(curve([154, 283], [178, 283], [174, y], [200, y]))),
    exit: workers.map(({ loop: { y } }) => new Path([...curve([507, y], [535, y], [508, 283], [540, 283]), [640, 283]])),
    ship: new Path([
      [696, 283],
      [724, 283],
    ]),
    save: new Path([
      [668, 354],
      [668, 538],
      [516, 538],
    ]),
    heal: new Path(
      bend([
        [828, 364],
        [828, 572],
        [516, 572],
      ]),
    ),
    next: new Path(
      bend([
        [384, 560],
        [95, 560],
        [95, 348],
      ]),
    ),
    bracket: new Path([
      [40, 72],
      [40, 64],
      [920, 64],
      [920, 72],
    ]),
    ticks: [95, 350, 668, 828].map((x): Pt => [x, 64]),
    owner: [928, 38],
    ownerLabel: put(904, 34, "end"),
    saveLabel: put(656, 486, "end"),
    nextLabel: put(110, 520),
    healLabel: put(532, 592),
    pills: [
      [95, 82],
      [350, 82],
      [668, 82],
      [450, 614],
    ],
    views: (k) => {
      const { x, y } = workers[k].loop;
      return [
        { x: x - 93, y: y - 58, w: 186, h: 116 },
        { x: 160, y: y - 92, w: 470, h: 186 },
        { x: 4, y: 12, w: 956, h: 470 },
        { x: 4, y: 12, w: 956, h: 622 },
      ];
    },
  };
};

const tall = (): Layout => {
  const workers = [18, 149, 280].map((x): WorkerGeo => {
    const box = { x, y: 172, w: 122, h: 176 };
    const cx = x + 61;
    return {
      box,
      wall: wall(box, [cx, 348]),
      loop: { x: cx, y: 222, r: 30 },
      tools: [-20, 0, 20].map((d): Pt => [cx + d, 172]),
      memory: [x + 24, 348],
      check: [cx, 348],
      track: { x: x + 12, y: 308, w: 98 },
      name: put(cx, 286, "middle"),
      list: [x + 14, 320],
      boxLabel: put(x, 158),
      toolsLabel: put(x + 122, 158, "end"),
      memoryLabel: put(x - 2, 366),
      checkLabel: put(x + 124, 366, "end"),
      farName: put(cx, 276, "middle"),
      farStep: put(cx, 292, "middle"),
    };
  });
  const store = { x: 132, y: 620, w: 156, h: 64 };
  return {
    tall: true,
    workers,
    floor: { x: 8, y: 74, w: 404, h: 494 },
    queue: { x: 18, y: 84, w: 384, h: 54 },
    queueLabel: put(26, 99),
    shown: 4,
    slot: (rank) => [66 + rank * 96, 120],
    workersLabel: put(18, 160),
    gate: { x: 210, y: 426, r: 24 },
    gateLabel: put(246, 424),
    // Beside the gate: middle, left, then right.
    wait: (rank) => [rank <= 1 ? 210 - rank * 100 : mix(110, 310, rank - 1), 388],
    out: { x: 18, y: 466, w: 384, h: 94 },
    store,
    feed: workers.map(({ loop: { x } }) => new Path(curve([210, 138], [210, 156], [x, 150], [x, 172]))),
    exit: workers.map(({ loop: { x } }) => new Path([...curve([x, 355], [x, 378], [210, 358], [210, 380]), [210, 402]])),
    ship: new Path([
      [210, 450],
      [210, 466],
    ]),
    save: new Path(
      bend(
        [
          [186, 426],
          [12, 426],
          [12, 640],
          [132, 640],
        ],
        14,
      ),
    ),
    heal: new Path([
      [400, 560],
      [400, 652],
      [288, 652],
    ]),
    next: new Path(
      bend(
        [
          [132, 664],
          [2, 664],
          [2, 111],
          [18, 111],
        ],
        14,
      ),
    ),
    bracket: new Path([
      [18, 64],
      [18, 58],
      [402, 58],
      [402, 64],
    ]),
    ticks: [210].map((x): Pt => [x, 58]),
    owner: [62, 34],
    ownerLabel: put(84, 30),
    saveLabel: put(24, 584),
    nextLabel: put(8, 704),
    healLabel: put(392, 584, "end"),
    pills: [
      [360, 84],
      [210, 160],
      [96, 426],
      [210, 696],
    ],
    views: (k) => {
      const { x, y } = workers[k].loop;
      return [
        { x: x - 66, y: y - 60, w: 132, h: 130 },
        { x: x - 69, y: 140, w: 138, h: 244 },
        { x: -4, y: 14, w: 428, h: 560 },
        { x: -8, y: 14, w: 436, h: 712 },
      ];
    },
  };
};

export const LAYOUTS = { wide: wide(), tall: tall() };

/** The part of the world on screen at zoom z (0 to 3), grown to the shape of the stage. */
export function cameraAt(boxes: Box[], z: number, aspect: number): Box {
  const fit = (b: Box): Box => {
    const w = Math.max(b.w, b.h * aspect);
    const h = w / aspect;
    return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
  };
  const views = boxes.map(fit);
  const i = Math.min(2, Math.floor(z));
  const p = z - i;
  const [a, b] = [views[i], views[i + 1]];
  // Zooming by ratio feels even; the centre follows the size so the target never slides off.
  const w = a.w * (b.w / a.w) ** p;
  const f = Math.abs(b.w - a.w) < 1 ? p : (w - a.w) / (b.w - a.w);
  const h = w / aspect;
  return { x: mix(a.x + a.w / 2, b.x + b.w / 2, f) - w / 2, y: mix(a.y + a.h / 2, b.y + b.h / 2, f) - h / 2, w, h };
}
export const viewAt = (layout: Layout, worker: number, z: number, aspect: number) => cameraAt(layout.views(worker), z, aspect);

/** Point on a loop. Turns run clockwise from the top. */
export const onLoop = ({ x, y, r }: { x: number; y: number; r: number }, turn: number, grow = 0): Pt => {
  const a = turn * Math.PI * 2;
  return [x + (r + grow) * Math.sin(a), y - (r + grow) * Math.cos(a)];
};
export const arc = (loop: { x: number; y: number; r: number }, from: number, to: number) => {
  if (to - from < 0.001) return "";
  const end = Math.min(to, from + 0.9999);
  const [a, b] = [onLoop(loop, from), onLoop(loop, end)];
  return `M${a[0].toFixed(2)},${a[1].toFixed(2)}A${loop.r},${loop.r} 0 ${end - from > 0.5 ? 1 : 0} 1 ${b[0].toFixed(2)},${b[1].toFixed(2)}`;
};
