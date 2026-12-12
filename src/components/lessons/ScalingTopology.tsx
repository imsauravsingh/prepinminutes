import { useId } from "react";
import type { ExchangeDiagram, TopologyLayout } from "./types";

type Kind = Exclude<NonNullable<ExchangeDiagram["topology"]>, TopologyLayout>;

const layouts: Record<Kind, TopologyLayout> = {
  cache: {
    nodes: [[56, 42, "App"], [282, 42, "Cache"], [282, 134, "Database"]],
    edges: [[0, 1, "lookup / hit"], [1, 2, "miss only", true]],
    description: "A hit returns the saved description. Only a miss needs a database fetch.",
  },
  replica: {
    nodes: [[56, 38, "Writer"], [282, 38, "Primary"], [56, 134, "Reader"], [282, 134, "Replica"]],
    edges: [[0, 1, "commit"], [1, 3, "async copy", true], [2, 3, "browse"]],
    description: "Writes commit on the primary. A browsing read on the replica can see an older value until replication catches up.",
  },
  queue: {
    nodes: [[55, 38, "Report API"], [282, 38, "Queue"], [282, 135, "Worker"], [55, 135, "Result"]],
    edges: [[0, 1, "enqueue job"], [1, 2, "deliver later"], [2, 3, "save report"]],
    description: "The API can return a job ID after durable enqueue. The worker produces a result later.",
  },
  shard: {
    nodes: [[55, 83, "Router"], [282, 38, "Shard A"], [282, 135, "Shard B"]],
    edges: [[0, 1, "order 82"], [0, 2, "order 83"]],
    description: "In this example even and odd IDs have different owners. Each order write goes to one shard.",
  },
};

/** Built-in pictures keep their fixed 88 x 30 boxes; custom layouts size each box to its label. */
const boxOf = (custom: boolean, label: string, sub?: string) => ({
  hw: custom ? Math.max(44, Math.max(label.length * 7.6, (sub?.length ?? 0) * 6.2) / 2 + 10) : 44,
  hh: sub ? 21 : 15,
});

/** Built-ins keep their label spot. On a custom diagonal, the label moves off the line to the side it is heading towards. */
function labelAt(custom: boolean, x: number, y: number, u: number, v: number) {
  const vertical = x === u;
  if (!custom || vertical || y === v) {
    return { x: (x + u) / 2 - (vertical ? 8 : 0), y: (y + v) / 2 - 6, textAnchor: vertical ? "end" : "middle" } as const;
  }
  const len = Math.hypot(u - x, v - y);
  const [ux, uy] = [(u - x) / len, (v - y) / len];
  // a normal to the line, flipped so it points the same way (up or down) as the arrow
  const flip = Math.sign(ux) === Math.sign(uy) ? 1 : -1;
  const [ox, oy] = [-uy * flip * 9, ux * flip * 9];
  return { x: (x + u) / 2 + ox, y: (y + v) / 2 + oy + 4, textAnchor: ox > 2 ? "start" : ox < -2 ? "end" : "middle" } as const;
}

export function ScalingTopology({ kind }: { kind: NonNullable<ExchangeDiagram["topology"]> }) {
  const marker = useId();
  const custom = typeof kind !== "string";
  const { nodes, edges, description, width = 345, height = 172 } = custom ? kind : layouts[kind];
  const boxes = nodes.map(([, , label, sub]) => boxOf(custom, label, sub));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={description} style={{ width: "100%", display: "block" }}>
      <title>{description}</title>
      <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="var(--green-ink)" /></marker></defs>
      {edges.map(([from, to, label, dashed], index) => {
        const [x, y] = nodes[from];
        const [u, v] = nodes[to];
        const vertical = x === u;
        let dx: number, dy: number, ex: number, ey: number;
        if (custom) {
          // clip the line to each box edge, so diagonal arrows also start and end at the boxes
          const len = Math.hypot(u - x, v - y) || 1;
          const [ux, uy] = [(u - x) / len, (v - y) / len];
          const clip = (b: { hw: number; hh: number }) => Math.min(ux ? b.hw / Math.abs(ux) : Infinity, uy ? b.hh / Math.abs(uy) : Infinity) + 2;
          [dx, dy] = [ux * clip(boxes[from]), uy * clip(boxes[from])];
          [ex, ey] = [ux * clip(boxes[to]), uy * clip(boxes[to])];
        } else {
          dx = ex = vertical ? 0 : Math.sign(u - x) * 45;
          dy = ey = vertical ? Math.sign(v - y) * 16 : 0;
        }
        return <g key={`${index}-${label ?? ""}`}>
          <line x1={x + dx} y1={y + dy} x2={u - ex} y2={v - ey} stroke="var(--green-ink)" strokeWidth="2" strokeDasharray={dashed ? "5 3" : undefined} markerEnd={`url(#${marker})`} />
          {label && <text {...labelAt(custom, x, y, u, v)} fontSize="12">{label}</text>}
        </g>;
      })}
      {nodes.map(([x, y, label, sub], index) => {
        const { hw, hh } = boxes[index];
        return <g key={`${index}-${label}`}>
          <rect x={x - hw} y={y - hh} width={hw * 2} height={hh * 2} rx="7" fill="var(--green)" stroke="var(--green-ink)" />
          <text x={x} y={sub ? y - 2 : y + 5} textAnchor="middle" fontSize="14">{label}</text>
          {sub && <text x={x} y={y + 13} textAnchor="middle" fontSize="11" fill="var(--ink-2, currentColor)">{sub}</text>}
        </g>;
      })}
    </svg>
  );
}
