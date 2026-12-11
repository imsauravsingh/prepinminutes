import { useId } from "react";
import type { ExchangeDiagram } from "./types";

type Node = [number, number, string];
type Edge = [number, number, string?, boolean?];
type Layout = { nodes: Node[]; edges: Edge[]; description: string };

const layouts: Record<NonNullable<ExchangeDiagram["topology"]>, Layout> = {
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

export function ScalingTopology({ kind }: { kind: NonNullable<ExchangeDiagram["topology"]> }) {
  const marker = useId();
  const { nodes, edges, description } = layouts[kind];
  return (
    <svg viewBox="0 0 345 172" role="img" aria-label={description} style={{ width: "100%", display: "block" }}>
      <title>{description}</title>
      <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="var(--green-ink)" /></marker></defs>
      {edges.map(([from, to, label, dashed]) => {
        const [x, y] = nodes[from];
        const [u, v] = nodes[to];
        const vertical = x === u;
        const dx = vertical ? 0 : Math.sign(u - x) * 45;
        const dy = vertical ? Math.sign(v - y) * 16 : 0;
        return <g key={label}>
          <line x1={x + dx} y1={y + dy} x2={u - dx} y2={v - dy} stroke="var(--green-ink)" strokeWidth="2" strokeDasharray={dashed ? "5 3" : undefined} markerEnd={`url(#${marker})`} />
          <text x={(x + u) / 2 - (vertical ? 8 : 0)} y={(y + v) / 2 - 6} textAnchor={vertical ? "end" : "middle"} fontSize="12">{label}</text>
        </g>;
      })}
      {nodes.map(([x, y, label]) => <g key={label}>
        <rect x={x - 44} y={y - 15} width="88" height="30" rx="7" fill="var(--green)" stroke="var(--green-ink)" />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14">{label}</text>
      </g>)}
    </svg>
  );
}
