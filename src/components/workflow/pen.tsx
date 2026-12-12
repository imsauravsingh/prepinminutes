import type { ReactNode } from "react";
import type { Anchor, Box } from "./layout";

/** Shared drawing for PrepWorkflow scenes. `u` is world units per screen pixel, so labels keep their size while zooming. */
export function pen(u: number) {
  const text = (
    at: Anchor,
    value: ReactNode,
    o: number,
    { size = 12, line = 0, kind = "name" }: { size?: number; line?: number; kind?: string } = {},
  ) =>
    o > 0.01 && (
      <text x={at.x} y={at.y + line * u} textAnchor={at.a} fontSize={size * u} opacity={o} data-text={kind} strokeWidth={4 * u}>
        {value}
      </text>
    );
  const named = (at: Anchor, label: { name: string; note: string }, o: number, size = 12) => (
    <>
      {text(at, label.name, o, { size })}
      {text(at, label.note, o, { size: size - 0.5, line: size + 2, kind: "note" })}
    </>
  );
  const rect = ({ x, y, w, h }: Box, kind: string, r = 6, o = 1) => (
    <rect x={x} y={y} width={w} height={h} rx={r} data-box={kind} opacity={o} />
  );
  /** A card with the app's hard shadow. */
  const panel = (b: Box, o: number, kind = "panel") =>
    o > 0.01 && (
      <g opacity={o}>
        {rect({ ...b, x: b.x + 2.5 * u, y: b.y + 2.5 * u }, `${kind}-shadow`)}
        {rect(b, kind)}
      </g>
    );
  return { text, named, rect, panel };
}
