import type { LessonLink, LessonNode, LessonStep } from "./types";

/**
 * Layout rules the scene and the layout lint share, so that what the lint checks is what the reader sees.
 */

type View = Pick<LessonStep, "show" | "state" | "flows" | "badges">;

/**
 * Nodes on screen in a view. A ghost is there only while it says something: traffic reaches it, or it has a badge
 * ("starting…", "replaced"). A ghost with neither is a thing the view does not need, so it is left out.
 */
export function visibleNodes(view: View): string[] {
  const busy = new Set((view.flows ?? []).flatMap((f) => [f.from, f.to]));
  return (view.show ?? []).filter((id) => view.state?.[id] !== "ghost" || busy.has(id) || !!view.badges?.[id]);
}

/** How far a shared line runs before its links branch off, in grid units: just clear of the block. */
const BRANCH_AFTER = 3.5;

/** Grid points of a link from `a` to `b`, ends included. */
export function linkGrid(link: LessonLink, nodes: LessonNode[], links: LessonLink[]): [number, number][] {
  const at = (id: string) => nodes.find((n) => n.id === id)!;
  const A = at(link.a);
  const B = at(link.b);
  const start: [number, number] = [A.u, A.v];
  const end: [number, number] = [B.u, B.v];
  if (link.via) return [start, ...link.via, end];
  if (A.u === B.u || A.v === B.v) return [start, end];
  if (link.branch) {
    // Every branching link of this block turns at the same point, halfway to the nearest of them at most.
    const gaps = links.filter((l) => l.a === link.a && l.branch).map((l) => at(l.b).u - A.u);
    const near = Math.min(...gaps.map(Math.abs));
    const turn = A.u + Math.sign(B.u - A.u) * Math.min(BRANCH_AFTER, near / 2);
    return [start, [turn, A.v], [turn, B.v], end];
  }
  return [start, [B.u, A.v], end];
}

/** Length of a link in grid units. */
export function linkLength(link: LessonLink, nodes: LessonNode[], links: LessonLink[]): number {
  const p = linkGrid(link, nodes, links);
  return p.slice(1).reduce((sum, [u, v], i) => sum + Math.abs(u - p[i][0]) + Math.abs(v - p[i][1]), 0);
}
