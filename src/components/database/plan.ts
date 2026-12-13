import type { Rect, Scene, SceneNode } from "./scene";
import { TIME } from "./timing";

/** What is on screen for one node right now. */
export interface Look extends Rect {
  o: number;
  /** Horizontal scale, used only by the cut line as it opens. */
  s: number;
}
export interface Tween {
  id: string;
  from: Look;
  to: Look;
  delay: number;
  duration: number;
  /** "pop" shows at once when the tween starts: a row leaving the table is never see-through. */
  fade: "pop" | "ease";
  move: "inOut" | "out";
}
export interface Plan {
  tweens: Tween[];
  /** When each panel starts to change, in order. The camera follows this. */
  cues: { zone: string; at: number }[];
  /** When rows are highlighted in the source table. */
  scan: number;
  end: number;
}

export const rest = (n: SceneNode): Look => ({ x: n.x, y: n.y, w: n.w, h: n.h, o: 1, s: 1 });
const moved = (a: Look, b: Look) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) > 0.5;

/** Work out every movement from what is on screen now to the next scene. Pure, so it can be tested without a browser. */
export function planMotion(now: Map<string, Look>, next: Scene): Plan {
  const tweens: Tween[] = [];
  const asks = next.nodes.get("packet")?.state === "request" && !!moving(now, next, "packet");
  const lag = asks ? TIME.request : 0;
  // In a chain, a quick second press can stop a fade halfway: finish it, so no table stays see-through.
  const entering = [...next.nodes.values()].filter((n) => {
    const o = now.get(n.id)?.o ?? 0;
    return !(o > 0.01) || (!!next.dotted && o < 1) || moved(now.get(n.id)!, rest(n));
  });
  const resultMoves = entering.some((n) => n.kind === "row" && n.zone === "result");
  const base = (zone: string) =>
    zone === "source"
      ? TIME.source
      : zone === "result"
        ? TIME.result + lag
        : zone === "app"
          ? resultMoves
            ? TIME.result + lag + TIME.app
            : TIME.result
          : TIME.source;
  const turn = new Map<string, number>();
  const cues = new Map<string, number>();
  const cue = (zone: string, at: number) => cues.set(zone, Math.min(cues.get(zone) ?? Infinity, at));
  const late: SceneNode[] = [];

  for (const [id, look] of now) {
    if (next.nodes.has(id) || look.o <= 0.01) continue;
    const quick = id.startsWith("callout/");
    tweens.push({
      id,
      from: look,
      // A copy that has landed covers an identical row, so it fades where it is.
      to: { ...look, y: look.y - (id.startsWith("flight/") ? 0 : 12), o: 0 },
      delay: 0,
      duration: quick ? TIME.calloutOut : TIME.leave,
      fade: "ease",
      move: "inOut",
    });
  }
  // Lists move in the order they will end up in.
  for (const node of entering.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) {
    const to = rest(node);
    const look = now.get(node.id);
    const visible = (look?.o ?? 0) > 0.01;
    if (node.kind === "callout") {
      late.push(node);
      continue;
    }
    if (node.kind === "cut") {
      tweens.push({
        id: node.id,
        from: visible ? look! : { ...to, o: 0, s: 0.86 },
        to,
        delay: TIME.cutDelay,
        duration: TIME.cut,
        fade: "ease",
        move: "inOut",
      });
      continue;
    }
    if (node.kind === "packet") {
      const other = next.zones.get(node.state === "request" ? "app" : "source")!;
      const start = visible ? look! : { ...to, x: other.x + (other.w - to.w) / 2, o: 0 };
      tweens.push({ id: node.id, from: start, to, delay: 0, duration: TIME.move, fade: "pop", move: "inOut" });
      continue;
    }
    if (node.kind !== "row" && node.kind !== "card") {
      tweens.push({
        id: node.id,
        from: visible ? look! : { ...to, o: 0 },
        to,
        delay: 0,
        duration: TIME.calloutIn,
        fade: "ease",
        move: "out",
      });
      continue;
    }
    const i = turn.get(node.zone) ?? 0;
    turn.set(node.zone, i + 1);
    const delay = base(node.zone) + i * TIME.stagger;
    cue(node.zone, delay);
    const origin = node.from ? next.nodes.get(node.from) : undefined;
    const leaving = node.from ? now.get(node.from) : undefined;
    const parent = origin ? rest(origin) : leaving && leaving.o > 0.01 ? leaving : undefined;
    if (!visible && parent && !["result", "app"].includes(node.zone)) cue(node.from!.split("/")[0], 0);
    const from = visible ? look! : parent ? { ...parent, o: 0, s: 1 } : { ...to, y: to.y - 16, o: 0 };
    tweens.push({
      id: node.id,
      from,
      to,
      delay,
      duration: TIME.move,
      fade: node.kind === "row" && parent ? "pop" : "ease",
      move: "inOut",
    });
  }
  if (resultMoves && [...next.nodes.values()].some((n) => n.zone === "source" && n.state === "picked")) cue("source", 0);
  const settled = Math.max(0, ...tweens.map((t) => t.delay + t.duration));
  for (const node of late) {
    const to = rest(node);
    tweens.push({
      id: node.id,
      from: { ...to, y: to.y + 10, o: 0 },
      to,
      delay: Math.max(0, settled - 160),
      duration: TIME.calloutIn,
      fade: "ease",
      move: "out",
    });
    if (!cues.size) cue(node.zone, 0);
  }
  return {
    tweens,
    cues: [...cues].map(([zone, at]) => ({ zone, at })).sort((a, b) => a.at - b.at),
    scan: lag,
    end: Math.max(0, ...tweens.map((t) => t.delay + t.duration)),
  };
}

function moving(now: Map<string, Look>, next: Scene, id: string) {
  const node = next.nodes.get(id);
  const look = now.get(id);
  return node && (!look || look.o <= 0.01 || moved(look, rest(node)));
}
