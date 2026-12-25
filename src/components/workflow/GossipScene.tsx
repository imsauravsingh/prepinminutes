"use client";

/*
 * Bespoke white-stage visual scenes for Gossip & Membership:
 *   1. GossipPillarsScene   (Step 1, moments: 2) — Gossip Protocol vs SWIM Membership + dynamic At a glance 4-pointer card
 *   2. GossipEpidemicScene  (Step 2, moments: 7) — 8-node exponential mesh (1 -> 2 -> 4 -> 8), Push vs Pull, O(log N) speed
 *   3. GossipSwimScene      (Step 3, moments: 7) — SWIM failure detector: Direct Ping, Ping-Req helpers, Suspect, Dead, Incarnation
 *   4. GossipSystemsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid: Cassandra/Scylla, Consul (Serf), Dynamo Ring, Gossip vs Raft
 *   5. GossipChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning lane
 *   6. GossipInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./GossipScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO CORE PILLARS: GOSSIP PROTOCOL vs SWIM MEMBERSHIP (moments: 2)
 * ========================================================================== */

const GOSSIP_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Gossip Protocol",
    icon: "/icons/gossip/gossip-wave.jpg",
    badge: "1 of 2",
    meta: "Decentralized peer-to-peer rumor spreading that reaches every server in O(log N) rounds",
    heading: "Gossip Protocol (Epidemic Dissemination) — At a glance",
    tag: "Spread State · O(log N)",
    pointers: [
      {
        label: "Everyday analogy",
        text: "One student tells 2 friends a snow-day rumor, each tells 2 more — 1,000 students hear it in ~10 rounds without a school loudspeaker.",
      },
      {
        label: "Constant per-node load",
        text: "Every second, each node picks a tiny fixed fanout (for example, k = 3 random peers), keeping bandwidth O(1) per machine.",
      },
      {
        label: "Zero single leader",
        text: "No central coordinator can melt down or become a bottleneck; any surviving peer keeps spreading cluster metadata.",
      },
      {
        label: "Eventual convergence",
        text: "Every healthy node learns the same membership list and schema state within a few seconds under eventual consistency.",
      },
    ],
    pro: "Scales effortlessly to thousands of nodes with fixed per-node network traffic and no single point of failure.",
    con: "Eventually consistent — two servers may disagree for a few hundred milliseconds, so never use Gossip for strict locks or money transfers.",
  },
  {
    id: "server" as const,
    title: "2 · SWIM Membership",
    icon: "/icons/gossip/heartbeat-node.jpg",
    badge: "2 of 2",
    meta: "Failure detector + piggybacked membership updates using Indirect Ping-Req and Suspect grace windows",
    heading: "SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) — At a glance",
    tag: "Detect Failures · Alive → Dead",
    pointers: [
      {
        label: "Everyday analogy",
        text: "If your friend misses your call, you ask 2 mutual friends to text them before assuming their phone died — preventing false alarms.",
      },
      {
        label: "Direct + Indirect Ping",
        text: "Node A pings Node B directly; if B does not return an ACK (Acknowledgement), A asks k helper nodes to send PING-REQ around a flaky link.",
      },
      {
        label: "Suspect grace state",
        text: "Unreachable nodes enter SUSPECT before DEAD, giving a paused server time to refute with a higher incarnation number.",
      },
      {
        label: "Piggybacked gossip",
        text: "Membership join, suspect, and dead events ride inside normal PING and ACK packets — zero separate broadcast storm.",
      },
    ],
    pro: "Cuts false-positive node evictions dramatically while keeping failure detection time constant regardless of cluster size.",
    con: "Tuning probe intervals and suspect timeouts is a trade-off: too short triggers false alarms during GC (Garbage Collection) pauses; too long slows failover.",
  },
] as const;

export function GossipPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), GOSSIP_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = GOSSIP_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Understand how decentralized clusters share state in O(log N) rounds via Gossip Protocols and detect crashed servers safely with SWIM (Scalable Weakly-consistent Infection-style Process Group Membership).
        </span>
      </div>

      <div className={s.grid2}>
        {GOSSIP_PILLARS.map((t, i) => {
          const active = idx === i;
          return (
            <button
              key={t.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{t.title}</b>
                <span className={s.shapeBadge} data-tone={t.id}>{t.badge}</span>
              </div>
              <img src={t.icon} alt={t.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{t.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Gossip Protocol diagram showing exponential epidemic spread from 1 node to 2, 4, and 8 nodes in O(log N) rounds">
              {/* Wires */}
              <path d="M 140 59 L 204 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 304 59 L 368 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 468 59 L 530 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              {/* Animated dots BEFORE cards */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 140 59 L 204 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 304 59 L 368 59" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.2s" path="M 468 59 L 530 59" />
              </circle>

              {/* Round 0 */}
              <rect x="16" y="22" width="124" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="78" y="48" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Round 0</text>
              <text x="78" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">1 Node Knows</text>
              <text x="78" y="82" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">New peer joins</text>

              {/* Round 1 */}
              <rect x="204" y="22" width="100" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="254" y="48" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Round 1</text>
              <text x="254" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">2 Nodes</text>
              <text x="254" y="82" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Doubles fast</text>

              {/* Round 2 */}
              <rect x="368" y="22" width="100" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="418" y="48" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Round 2</text>
              <text x="418" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">4 Nodes</text>
              <text x="418" y="82" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">50% reached</text>

              {/* Round 3 */}
              <rect x="530" y="22" width="134" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="597" y="48" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Round 3</text>
              <text x="597" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">All 8 Nodes ✓</text>
              <text x="597" y="82" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f3285">O(log N) spread</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level SWIM Membership diagram showing Alive to Suspect via indirect helper probes to Dead state">
              {/* Wires */}
              <path d="M 164 59 L 236 59" stroke="#b7852b" strokeWidth="2.1" fill="none" />
              <path d="M 386 59 L 460 59" stroke="#a8402f" strokeWidth="2.1" fill="none" />
              <path d="M 311 94 L 311 110 L 90 110 L 90 94" stroke="#244019" strokeWidth="1.7" strokeDasharray="4 3" fill="none" />
              {/* Animated dots BEFORE cards */}
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 164 59 L 236 59" />
              </circle>
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 386 59 L 460 59" />
              </circle>
              <circle r="3.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.5s" path="M 311 94 L 311 110 L 90 110 L 90 94" />
              </circle>

              {/* ALIVE */}
              <rect x="16" y="20" width="148" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="90" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">ALIVE ✓</text>
              <text x="90" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Answers Direct Ping</text>
              <text x="90" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Healthy cluster peer</text>

              {/* SUSPECT */}
              <rect x="236" y="20" width="150" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="311" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">SUSPECT ?</text>
              <text x="311" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Ping + Helpers Failed</text>
              <text x="311" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6b4910">Grace timer · Can refute</text>

              {/* DEAD */}
              <rect x="460" y="20" width="204" height="74" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="562" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">DEAD ✕</text>
              <text x="562" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Timer Expired · Evicted</text>
              <text x="562" y="80" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#a8402f">Piggybacked via Gossip</text>

              {/* Refute label */}
              <rect x="150" y="99" width="104" height="16" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.1" />
              <text x="202" y="110" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">Refute (inc + 1)</text>
            </svg>
          )}
        </div>

        <div className={s.pointerGrid}>
          {current.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {current.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {current.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — EPIDEMIC GOSSIP SPREAD (moments: 7)
 * ========================================================================== */

const EPIDEMIC_STEPS = [
  {
    pill: "1 · What",
    state: "Peer rumor wave",
    tone: "info" as const,
    note: "A Gossip Protocol (also called an Epidemic Protocol) spreads cluster updates like a rumor: every fixed interval (for example, 1 second), each node picks a few random peers (fanout k) and exchanges its state table — zero central coordinator needed.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Beat O(N²) heartbeats",
    tone: "warn" as const,
    note: "All-to-all heartbeats send N × (N - 1) packets every tick — at 1,000 servers, that is ~1,000,000 messages per second! Gossip keeps traffic O(1) per node, powering Apache Cassandra, ScyllaDB, HashiCorp Consul (Serf), Amazon Dynamo, and Redis Cluster.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · R1 (1→2)",
    state: "2 of 8 informed",
    tone: "ok" as const,
    note: "Round 1: Node 1 learns a new cluster update (for example, Node 9 joined) and gossips to 1 random peer, Node 2. Now 2 of 8 nodes hold the update (25% of the cluster).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · R2 (2→4)",
    state: "4 of 8 informed",
    tone: "ok" as const,
    note: "Round 2: Both informed nodes (Node 1 and Node 2) independently pick fresh random peers (Node 5 and Node 3). Informed nodes double from 2 to 4 (50% of the cluster) in parallel!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · R3 (4→8)",
    state: "8 of 8 converged ✓",
    tone: "ok" as const,
    note: "Round 3: All 4 informed nodes gossip in parallel (N1 → N8, N2 → N4, N3 → N6, N5 → N7). All 8 nodes converge in just 3 rounds — exact log₂(8) = 3 exponential spread!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Push/Pull",
    state: "Push-Pull wins",
    tone: "db" as const,
    note: "Push gossip spreads fast at the start but wastes messages at the tail; Pull gossip finishes the last few uninformed nodes rapidly (O(log log N) tail). Production clusters combine both into Push-Pull Gossip!",
    anchor: { x: 545, y: 18 },
  },
  {
    pill: "7 · Log(N)",
    state: "1M nodes in ~20 rounds",
    tone: "info" as const,
    note: "Because informed nodes double every round, convergence grows logarithmically: 8 nodes take 3 rounds, 1,000 nodes take ~10 rounds, and 1,000,000 nodes take only ~20 rounds — while each server still talks to only k peers per tick.",
    anchor: { x: 340, y: 18 },
  },
];

// 8-node circular mesh coordinates inside viewBox 0 0 680 268
const MESH_NODES = [
  { id: 1, label: "N1", x: 170, y: 54 },
  { id: 2, label: "N2", x: 274, y: 54 },
  { id: 3, label: "N3", x: 342, y: 112 },
  { id: 4, label: "N4", x: 342, y: 184 },
  { id: 5, label: "N5", x: 274, y: 232 },
  { id: 6, label: "N6", x: 170, y: 232 },
  { id: 7, label: "N7", x: 102, y: 184 },
  { id: 8, label: "N8", x: 102, y: 112 },
] as const;

export function GossipEpidemicScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), EPIDEMIC_STEPS.length - 1);
  const step = EPIDEMIC_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Gossip Protocol: Peer-to-Peer Rumor Spreading"
      : idx === 1
        ? "Why Gossip? Avoiding O(N²) Heartbeat Storms"
        : idx <= 4
          ? "8-Node Cluster Mesh: Exponential 1 → 2 → 4 → 8"
          : idx === 5
            ? "Push vs Pull vs Push-Pull Gossip"
            : "O(log N) Convergence Speed at Massive Scale";

  const stageBadgeText =
    idx === 0
      ? "Epidemic Model"
      : idx === 1
        ? "O(1) per Node"
        : idx === 2
          ? "Round 1 · 2/8"
          : idx === 3
            ? "Round 2 · 4/8"
            : idx === 4
              ? "Round 3 · 8/8 ✓"
              : idx === 5
                ? "Push-Pull Wins"
                : "log₂(N) Rounds";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx <= 4
          ? "server"
          : idx === 5
            ? "db"
            : "client";

  // Which nodes are informed in Rounds 1..3 (idx 2, 3, 4)
  const informedSet =
    idx === 2
      ? new Set([1, 2])
      : idx === 3
        ? new Set([1, 2, 3, 5])
        : idx === 4
          ? new Set([1, 2, 3, 4, 5, 6, 7, 8])
          : new Set([1]);

  // Active edges for the current round
  const activeEdges: Array<[number, number]> =
    idx === 2
      ? [[1, 2]]
      : idx === 3
        ? [[1, 5], [2, 3]]
        : idx === 4
          ? [[1, 8], [2, 4], [3, 6], [5, 7]]
          : [];

  const nodeById = (id: number) => MESH_NODES.find((n) => n.id === id) ?? MESH_NODES[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch an 8-node peer mesh converge exponentially from 1 node to 2, 4, and all 8 nodes in just 3 rounds — then compare Push, Pull, and Push-Pull Gossip.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{stageBadgeText}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Epidemic Gossip visual showing rumor spreading, heartbeat storm comparison, 8-node exponential mesh, Push vs Pull comparison, and logarithmic convergence speed">
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS GOSSIP? */}
              {idx === 0 && (
                <>
                  {/* Wires painted BEFORE cards */}
                  <path d="M 196 112 L 266 72" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 196 132 L 266 172" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 416 72 L 484 72" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 416 172 L 484 172" stroke="#b7852b" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 196 112 L 266 72" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 196 132 L 266 172" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 416 72 L 484 72" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.4s" path="M 416 172 L 484 172" />
                  </circle>

                  {/* Seed Node */}
                  <rect x="20" y="64" width="176" height="116" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <image href="/icons/gossip/gossip-wave.jpg" x="78" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="108" y="148" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Any Node (No Boss)</text>
                  <text x="108" y="165" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Picks k random peers / sec</text>

                  {/* Middle peers */}
                  <rect x="266" y="34" width="150" height="76" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="341" y="62" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Random Peer A</text>
                  <text x="341" y="79" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Merges version table</text>
                  <text x="341" y="95" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Spreads next tick</text>

                  <rect x="266" y="134" width="150" height="76" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="341" y="162" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Random Peer B</text>
                  <text x="341" y="179" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Merges version table</text>
                  <text x="341" y="195" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Spreads next tick</text>

                  {/* Next wave */}
                  <rect x="484" y="34" width="176" height="76" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="572" y="62" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">More Random Peers</text>
                  <text x="572" y="79" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Doubles every round</text>
                  <text x="572" y="95" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f3285">Zero central coordinator</text>

                  <rect x="484" y="134" width="176" height="76" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="572" y="162" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Full Cluster Sync ✓</text>
                  <text x="572" y="179" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Everyone matches soon</text>
                  <text x="572" y="195" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Eventual consistency</text>

                  {/* Bottom rule pill */}
                  <rect x="116" y="226" width="448" height="28" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="244" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                    Fixed fanout k per tick → O(1) bandwidth per node, O(log N) total rounds!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  {/* Left: All-to-All Heartbeats (Bad) */}
                  <rect x="20" y="22" width="290" height="154" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="165" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">All-to-All Heartbeats ✕</text>
                  <text x="165" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">Every node pings every other node</text>
                  <rect x="42" y="76" width="246" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="165" y="95" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">1,000 nodes → ~1,000,000 msgs/sec</text>
                  <text x="165" y="111" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">O(N²) network storm melts NICs!</text>
                  <rect x="64" y="132" width="202" height="28" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="165" y="150" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Breaks above ~50–100 servers</text>

                  {/* Right: Gossip Protocol (Good) */}
                  <rect x="334" y="22" width="326" height="154" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="497" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Gossip Protocol (Fanout k = 3) ✓</text>
                  <text x="497" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Each node talks to only 3 random peers / sec</text>
                  <rect x="356" y="76" width="282" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="497" y="95" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">1,000 nodes → 3,000 msgs/sec total</text>
                  <text x="497" y="111" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Constant O(1) traffic per server!</text>
                  <rect x="380" y="132" width="234" height="28" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="497" y="150" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Scales cleanly to 10,000+ nodes</text>

                  {/* Bottom strip: Where used in real systems */}
                  <rect x="20" y="190" width="640" height="64" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="36" y="212" fontSize="9.6" fontWeight="800" fill="#6f665c">USED IN PRODUCTION:</text>
                  {[
                    { label: "Apache Cassandra", x: 36, w: 142, fill: "#dfebf9", stroke: "#1e3568" },
                    { label: "HashiCorp Consul", x: 188, w: 146, fill: "#f2eaf9", stroke: "#4f3285" },
                    { label: "Amazon Dynamo", x: 344, w: 142, fill: "#fff3d6", stroke: "#6b4910" },
                    { label: "Redis Cluster", x: 496, w: 144, fill: "#e2f2d7", stroke: "#244019" },
                  ].map((chip) => (
                    <g key={chip.label}>
                      <rect x={chip.x} y="220" width={chip.w} height="24" rx="10" fill={chip.fill} stroke={chip.stroke} strokeWidth="1.3" />
                      <text x={chip.x + chip.w / 2} y="236" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={chip.stroke}>
                        {chip.label}
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* STEPS 3–5: 8-NODE EXPONENTIAL MESH (1 -> 2 -> 4 -> 8) */}
              {idx >= 2 && idx <= 4 && (
                <>
                  {/* Background mesh ring (subtle) */}
                  <circle cx="222" cy="143" r="106" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.5" strokeDasharray="5 4" />

                  {/* Faint peer links */}
                  {[
                    [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1],
                    [1, 5], [2, 4], [3, 6], [5, 7],
                  ].map(([a, b]) => {
                    const na = nodeById(a);
                    const nb = nodeById(b);
                    return (
                      <line
                        key={`${a}-${b}`}
                        x1={na.x}
                        y1={na.y}
                        x2={nb.x}
                        y2={nb.y}
                        stroke="#e6dfd3"
                        strokeWidth="1.3"
                      />
                    );
                  })}

                  {/* Active gossip edges + animated packets painted BEFORE node circles */}
                  {activeEdges.map(([fromId, toId], ei) => {
                    const from = nodeById(fromId);
                    const to = nodeById(toId);
                    const path = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
                    return (
                      <g key={`${fromId}-${toId}`}>
                        <path d={path} stroke="#244019" strokeWidth="2.8" fill="none" />
                        <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin={`${-0.3 * ei}s`} path={path} />
                        </circle>
                      </g>
                    );
                  })}

                  {/* 8 Node circles */}
                  {MESH_NODES.map((n) => {
                    const informed = informedSet.has(n.id);
                    return (
                      <g key={n.id}>
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r="22"
                          fill={informed ? "#e2f2d7" : "#fff"}
                          stroke={informed ? "#244019" : "#b8ada0"}
                          strokeWidth={informed ? "2.2" : "1.5"}
                        />
                        <text
                          x={n.x}
                          y={n.y - 1}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="800"
                          fill={informed ? "#244019" : "#5b534a"}
                        >
                          {n.label}
                        </text>
                        <text
                          x={n.x}
                          y={n.y + 11}
                          textAnchor="middle"
                          fontSize="8.2"
                          fontWeight="800"
                          fill={informed ? "#244019" : "#8b8176"}
                        >
                          {informed ? "v2 ✓" : "v1"}
                        </text>
                      </g>
                    );
                  })}

                  {/* Right side scoreboard */}
                  <rect x="404" y="24" width="256" height="222" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="532" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a2622">
                    Epidemic Spread Tracker
                  </text>
                  <text x="532" y="65" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">
                    Fanout k = 1 random peer per round
                  </text>

                  {/* 3 Round Progress Bars */}
                  {[
                    { r: "Round 1", count: "2 / 8 (25%)", pct: 0.25, active: idx === 2, done: idx > 2, y: 82 },
                    { r: "Round 2", count: "4 / 8 (50%)", pct: 0.5, active: idx === 3, done: idx > 3, y: 128 },
                    { r: "Round 3", count: "8 / 8 (100%)", pct: 1.0, active: idx === 4, done: false, y: 174 },
                  ].map((row) => (
                    <g key={row.r} opacity={row.active || row.done ? 1 : 0.42}>
                      <rect
                        x="420"
                        y={row.y}
                        width="224"
                        height="38"
                        rx="10"
                        fill={row.active ? "#e2f2d7" : "#fbfaf7"}
                        stroke={row.active ? "#244019" : "#d6cfc4"}
                        strokeWidth={row.active ? "1.8" : "1.2"}
                      />
                      <text x="432" y={row.y + 15} fontSize="9.8" fontWeight="800" fill={row.active ? "#244019" : "#2a2622"}>
                        {row.r}
                      </text>
                      <text x="632" y={row.y + 15} textAnchor="end" fontSize="9.6" fontWeight="800" fill={row.active ? "#244019" : "#5b534a"}>
                        {row.count}
                      </text>
                      <rect x="432" y={row.y + 23} width="200" height="7" rx="3.5" fill="#e6dfd3" />
                      <rect x="432" y={row.y + 23} width={200 * row.pct} height="7" rx="3.5" fill={row.active ? "#3d6b26" : "#8fb872"} />
                    </g>
                  ))}

                  <text x="532" y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    {idx === 2
                      ? "N1 sends v2 → N2"
                      : idx === 3
                        ? "N1 → N5 & N2 → N3 in parallel"
                        : "4 peers finish all 8 nodes (log₂ 8 = 3) ✓"}
                  </text>
                </>
              )}

              {/* STEP 6: PUSH vs PULL vs PUSH-PULL */}
              {idx === 5 && (
                <>
                  {/* Card 1: Push */}
                  <rect x="18" y="24" width="204" height="222" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="120" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">1 · Push Gossip</text>
                  <text x="120" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">&ldquo;Here is what I know →&rdquo;</text>
                  <rect x="34" y="84" width="172" height="50" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="120" y="105" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Fast start ✓</text>
                  <text x="120" y="121" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Doubles rapidly early on</text>
                  <rect x="34" y="146" width="172" height="50" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="120" y="167" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">Slow tail ✕</text>
                  <text x="120" y="183" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Hard to hit last few nodes</text>
                  <text x="120" y="226" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">O(log N) total rounds</text>

                  {/* Card 2: Pull */}
                  <rect x="238" y="24" width="204" height="222" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="340" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">2 · Pull Gossip</text>
                  <text x="340" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">&ldquo;Got anything new? ←&rdquo;</text>
                  <rect x="254" y="84" width="172" height="50" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="105" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">Slow start ✕</text>
                  <text x="340" y="121" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Must randomly ask seed</text>
                  <rect x="254" y="146" width="172" height="50" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="167" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Blazing tail ✓</text>
                  <text x="340" y="183" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Uninformed nodes ask peers</text>
                  <text x="340" y="226" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">O(log log N) tail speed</text>

                  {/* Card 3: Push-Pull (Winner) */}
                  <rect x="458" y="24" width="204" height="222" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.4" />
                  <text x="560" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">3 · Push-Pull ✓</text>
                  <text x="560" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">&ldquo;Swap diffs both ways ↔&rdquo;</text>
                  <rect x="474" y="84" width="172" height="50" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="105" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Best of Both Worlds</text>
                  <text x="560" y="121" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Fast start + blazing tail</text>
                  <rect x="474" y="146" width="172" height="50" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="560" y="167" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">3-Step Handshake</text>
                  <text x="560" y="183" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">SYN → ACK → ACK2 diffs</text>
                  <rect x="492" y="210" width="136" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="560" y="226" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Production Default ✓</text>
                </>
              )}

              {/* STEP 7: LOG(N) CONVERGENCE SPEED */}
              {idx === 6 && (
                <>
                  <rect x="20" y="20" width="640" height="232" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="46" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">
                    Why O(log N) Scales to Huge Clusters
                  </text>
                  <text x="340" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b534a">
                    1,000× more servers adds only ~10 extra gossip rounds!
                  </text>

                  {[
                    { nodes: "8 Nodes", rounds: "3 rounds", barW: 72, fill: "#dfebf9", stroke: "#1e3568", note: "Tiny dev cluster", y: 82 },
                    { nodes: "1,000 Nodes", rounds: "~10 rounds", barW: 210, fill: "#e2f2d7", stroke: "#244019", note: "Large production ring", y: 126 },
                    { nodes: "1,000,000 Nodes", rounds: "~20 rounds", barW: 370, fill: "#f2eaf9", stroke: "#4f3285", note: "Global edge fleet", y: 170 },
                  ].map((row) => (
                    <g key={row.nodes}>
                      <text x="40" y={row.y + 22} fontSize="11" fontWeight="800" fill="#2a2622">{row.nodes}</text>
                      <rect x="176" y={row.y + 4} width={row.barW} height="28" rx="9" fill={row.fill} stroke={row.stroke} strokeWidth="1.6" />
                      <text x={188 + row.barW} y={row.y + 22} fontSize="10.2" fontWeight="800" fill={row.stroke}>
                        {row.rounds} · {row.note}
                      </text>
                    </g>
                  ))}

                  <rect x="40" y="214" width="600" height="26" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="231" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Rule of thumb: Rounds ≈ log₂(N) · Per-node network cost stays flat O(1) at every scale!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Gossip epidemic steps">
                {EPIDEMIC_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Informed node (v2)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff" }} />Waiting node (v1)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Push gossip</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />O(log N) convergence</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {EPIDEMIC_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. STEP 3 — SWIM MEMBERSHIP & FAILURE DETECTION (moments: 7)
 * ========================================================================== */

const SWIM_STEPS = [
  {
    pill: "1 · What",
    state: "Detect + Piggyback",
    tone: "info" as const,
    note: "SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) splits membership into two clean jobs: (1) lightweight randomized Failure Detection and (2) Infection-style Dissemination piggybacked on existing probe packets.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Stop false evictions",
    tone: "warn" as const,
    note: "A single flaky switch or brief GC (Garbage Collection) pause makes naive heartbeats kick healthy servers out, triggering huge shard rebalances. SWIM uses Indirect Probes + a Suspect grace period — powering HashiCorp Consul (Serf), Memberlist, and Uber Ringpop.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Direct",
    state: "A → B timeout",
    tone: "warn" as const,
    note: "Every protocol period T, Node A picks one random peer (Node B) and sends a direct PING. If the link between A and B is flaky, no ACK (Acknowledgement) arrives before timeout — but Node A does NOT declare B dead yet!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Indirect",
    state: "Helpers C & D probe",
    tone: "info" as const,
    note: "Node A immediately picks k = 2 random helper nodes (Node C and Node D) and sends PING-REQ(B). Helpers probe Node B over independent network paths — if either helper gets an ACK (Acknowledgement), B stays ALIVE!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Suspect",
    state: "Grace timer starts",
    tone: "warn" as const,
    note: "If neither Node A nor the helpers receive an ACK (Acknowledgement), Node B is marked SUSPECT (not Dead!). A Suspect grace timer starts, and the SUSPECT update is piggybacked onto gossip packets so Node B gets a chance to refute.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Dead",
    state: "Suspect → Dead ✕",
    tone: "bad" as const,
    note: "If the Suspect grace timer expires with zero refutation from Node B, Node B transitions from SUSPECT to DEAD. The DEAD event is piggybacked onto normal PING and ACK messages, reaching the whole cluster in O(log N) rounds.",
    anchor: { x: 540, y: 18 },
  },
  {
    pill: "7 · Incarnation",
    state: "inc: 4 → 5 refutes ✓",
    tone: "ok" as const,
    note: "What if Node B only had a 3-second GC (Garbage Collection) pause? When B wakes up and hears SUSPECT (inc=4), it increments its own Incarnation Number to 5 and broadcasts ALIVE (inc=5) — higher incarnation beats stale Suspect rumors!",
    anchor: { x: 340, y: 256 },
  },
];

export function GossipSwimScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SWIM_STEPS.length - 1);
  const step = SWIM_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "SWIM Architecture: Two Decoupled Components"
      : idx === 1
        ? "Why SWIM? Stopping False-Positive Evictions"
        : idx <= 3
          ? "SWIM Probing: Direct Ping & Indirect Ping-Req"
          : "SWIM State Machine: Alive → Suspect → Dead";

  const stageBadgeText =
    idx === 0
      ? "SWIM Protocol"
      : idx === 1
        ? "Zero False Kicks"
        : idx === 2
          ? "Direct Ping"
          : idx === 3
            ? "Indirect Helpers"
            : idx === 4
              ? "SUSPECT ?"
              : idx === 5
                ? "DEAD ✕"
                : "Refuted (inc + 1) ✓";

  const stageBadgeTone =
    idx === 0 || idx === 3
      ? "client"
      : idx === 1 || idx === 2 || idx === 4
        ? "warn"
        : idx === 5
          ? "bad"
          : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Walk through the SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) state machine: Direct Ping, Indirect Ping-Req helpers across a flaky link, Suspect grace window, Dead broadcast, and Incarnation refutation.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{stageBadgeText}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="SWIM membership state machine showing direct ping, indirect helper probes across a flaky link, suspect state, dead broadcast, and incarnation number refutation">
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS SWIM? */}
              {idx === 0 && (
                <>
                  {/* Connecting wire */}
                  <path d="M 326 112 L 354 112" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 326 112 L 354 112" />
                  </circle>

                  {/* Component 1 */}
                  <rect x="20" y="24" width="306" height="176" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="173" y="52" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    1 · Failure Detector
                  </text>
                  <text x="173" y="70" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Checks 1 random peer every period T
                  </text>
                  <rect x="40" y="84" width="266" height="44" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="173" y="103" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">Direct PING + Indirect PING-REQ</text>
                  <text x="173" y="119" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Helpers route around one-way flaky links</text>
                  <rect x="40" y="138" width="266" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="173" y="157" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">Alive → Suspect → Dead</text>
                  <text x="173" y="173" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Constant detection time at any N</text>

                  {/* Component 2 */}
                  <rect x="354" y="24" width="306" height="176" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="507" y="52" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    2 · Piggybacked Dissemination
                  </text>
                  <text x="507" y="70" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Zero extra broadcast packets!
                  </text>
                  <rect x="374" y="84" width="266" height="44" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="507" y="103" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Events Ride Inside PING &amp; ACK</text>
                  <text x="507" y="119" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Join · Suspect · Dead · Alive(inc)</text>
                  <rect x="374" y="138" width="266" height="44" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="507" y="157" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">Infection-Style O(log N) Spread</text>
                  <text x="507" y="173" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Retransmits λ × log(N) times then drops</text>

                  {/* Bottom strip */}
                  <rect x="96" y="218" width="488" height="30" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="237" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                    SWIM = Fast Randomized Failure Probing + Piggybacked Gossip Updates ✓
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  {/* Left: Naive Timeout */}
                  <rect x="20" y="24" width="306" height="162" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="173" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Naive Heartbeat Timeout ✕</text>
                  <rect x="38" y="64" width="270" height="48" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="173" y="84" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">1 dropped packet or GC pause</text>
                  <text x="173" y="100" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Immediately marks healthy node DEAD!</text>
                  <rect x="38" y="122" width="270" height="48" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="173" y="142" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">Cascading Rebalance Storm</text>
                  <text x="173" y="158" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">GBs of shards move unnecessarily</text>

                  {/* Right: SWIM Safety Net */}
                  <rect x="354" y="24" width="306" height="162" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="507" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">SWIM Double-Check Safety ✓</text>
                  <rect x="372" y="64" width="270" height="48" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="507" y="84" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">1. Helpers Probe Around Flaky Link</text>
                  <text x="507" y="100" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">PING-REQ via k independent peers</text>
                  <rect x="372" y="122" width="270" height="48" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="507" y="142" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">2. Suspect Grace + Incarnation Refute</text>
                  <text x="507" y="158" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Paused node wakes up &amp; says I am ALIVE!</text>

                  {/* Production chips */}
                  <rect x="20" y="202" width="640" height="52" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="36" y="232" fontSize="9.6" fontWeight="800" fill="#6f665c">BUILT ON SWIM:</text>
                  {[
                    { label: "HashiCorp Serf / Consul", x: 144, w: 174, fill: "#f2eaf9", stroke: "#4f3285" },
                    { label: "Go Memberlist", x: 328, w: 130, fill: "#dfebf9", stroke: "#1e3568" },
                    { label: "Uber Ringpop", x: 468, w: 172, fill: "#e2f2d7", stroke: "#244019" },
                  ].map((c) => (
                    <g key={c.label}>
                      <rect x={c.x} y="216" width={c.w} height="24" rx="10" fill={c.fill} stroke={c.stroke} strokeWidth="1.3" />
                      <text x={c.x + c.w / 2} y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={c.stroke}>{c.label}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEPS 3 & 4: DIRECT PING & INDIRECT PING-REQ WITH HELPERS */}
              {(idx === 2 || idx === 3) && (
                <>
                  {/* Direct flaky link A -> B */}
                  <path d="M 164 134 L 516 134" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />

                  {/* Helper wires for Step 4 (idx === 3) */}
                  {idx === 3 && (
                    <>
                      <path d="M 140 94 L 274 52" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                      <path d="M 406 52 L 540 94" stroke="#244019" strokeWidth="2.3" fill="none" />
                      <path d="M 140 174 L 274 216" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                      <path d="M 406 216 L 540 174" stroke="#244019" strokeWidth="2.3" fill="none" />
                    </>
                  )}

                  {/* Animated packets BEFORE boxes */}
                  {idx === 2 && (
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 134 L 312 134" />
                    </circle>
                  )}
                  {idx === 3 && (
                    <>
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 140 94 L 274 52" />
                      </circle>
                      <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 406 52 L 540 94" />
                      </circle>
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 140 174 L 274 216" />
                      </circle>
                      <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.1s" path="M 406 216 L 540 174" />
                      </circle>
                    </>
                  )}

                  {/* Node A (Prober) */}
                  <rect x="24" y="88" width="140" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="94" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Node A</text>
                  <text x="94" y="136" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Random Prober</text>
                  <rect x="42" y="148" width="104" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="94" y="162" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">
                    {idx === 2 ? "Sends PING" : "Sends PING-REQ"}
                  </text>

                  {/* Node B (Target) */}
                  <rect
                    x="516"
                    y="88"
                    width="140"
                    height="92"
                    rx="14"
                    fill={idx === 2 ? "#fff3d6" : "#e2f2d7"}
                    stroke={idx === 2 ? "#b7852b" : "#244019"}
                    strokeWidth="1.9"
                  />
                  <text x="586" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#244019"}>Node B</text>
                  <text x="586" y="136" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Target Peer</text>
                  <rect x="530" y="148" width="112" height="22" rx="9" fill="#fff" stroke={idx === 2 ? "#b7852b" : "#244019"} strokeWidth="1.2" />
                  <text x="586" y="162" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#244019"}>
                    {idx === 2 ? "No direct ACK" : "Answers Helpers ✓"}
                  </text>

                  {/* Flaky link pill in center */}
                  <rect x="278" y="116" width="124" height="36" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="132" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">⚡ Flaky Link</text>
                  <text x="340" y="145" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#7c271b">Direct PING dropped</text>

                  {/* Helper Nodes C & D */}
                  {idx === 3 ? (
                    <>
                      <rect x="274" y="24" width="132" height="54" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                      <text x="340" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Helper Node C</text>
                      <text x="340" y="64" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Indirect PING → ACK ✓</text>

                      <rect x="274" y="190" width="132" height="54" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                      <text x="340" y="212" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Helper Node D</text>
                      <text x="340" y="230" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Indirect PING → ACK ✓</text>
                    </>
                  ) : (
                    <g>
                      <rect x="172" y="206" width="336" height="34" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="340" y="227" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                        Direct timeout ≠ Dead! Next, Node A asks helpers to double-check.
                      </text>
                    </g>
                  )}
                </>
              )}

              {/* STEPS 5, 6, 7: SWIM STATE MACHINE (Alive -> Suspect -> Dead + Incarnation Refute) */}
              {idx >= 4 && (
                <>
                  {/* State transition wires */}
                  <path d="M 196 106 L 254 106" stroke="#b7852b" strokeWidth="2.5" fill="none" />
                  <path d="M 426 106 L 484 106" stroke={idx === 5 ? "#a8402f" : "#d6cfc4"} strokeWidth={idx === 5 ? "2.6" : "1.8"} fill="none" />

                  {/* Incarnation Refute Loop (Step 7) */}
                  <path
                    d="M 340 162 L 340 212 L 112 212 L 112 162"
                    stroke={idx === 6 ? "#244019" : "#d6cfc4"}
                    strokeWidth={idx === 6 ? "2.6" : "1.5"}
                    strokeDasharray={idx === 6 ? undefined : "5 4"}
                    fill="none"
                  />

                  {/* Animated packets BEFORE boxes */}
                  {idx === 4 && (
                    <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 196 106 L 254 106" />
                    </circle>
                  )}
                  {idx === 5 && (
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 426 106 L 484 106" />
                    </circle>
                  )}
                  {idx === 6 && (
                    <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.4s" path="M 340 162 L 340 212 L 112 212 L 112 162" />
                    </circle>
                  )}

                  {/* State 1: ALIVE */}
                  <g opacity={idx === 6 ? 1 : 0.72}>
                    <rect
                      x="28"
                      y="50"
                      width="168"
                      height="112"
                      rx="15"
                      fill="#e2f2d7"
                      stroke="#244019"
                      strokeWidth={idx === 6 ? "2.6" : "1.7"}
                    />
                    <text x="112" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#244019">ALIVE ✓</text>
                    <text x="112" y="102" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                      {idx === 6 ? "Refuted! inc = 5" : "Normal healthy peer"}
                    </text>
                    <rect x="46" y="116" width="132" height="28" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                    <text x="112" y="134" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                      {idx === 6 ? "ALIVE (inc=5) wins ✓" : "inc = 4 · Serving"}
                    </text>
                  </g>

                  {/* State 2: SUSPECT */}
                  <g opacity={idx === 4 ? 1 : 0.78}>
                    <rect
                      x="254"
                      y="50"
                      width="172"
                      height="112"
                      rx="15"
                      fill="#fff3d6"
                      stroke="#b7852b"
                      strokeWidth={idx === 4 ? "2.6" : "1.7"}
                    />
                    <text x="340" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6b4910">SUSPECT ?</text>
                    <text x="340" y="102" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                      Ping + Helpers timed out
                    </text>
                    <rect x="272" y="116" width="136" height="28" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                    <text x="340" y="134" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                      Grace timer · inc = 4
                    </text>
                  </g>

                  {/* State 3: DEAD */}
                  <g opacity={idx === 5 ? 1 : 0.42}>
                    <rect
                      x="484"
                      y="50"
                      width="168"
                      height="112"
                      rx="15"
                      fill="#fce0dc"
                      stroke="#a8402f"
                      strokeWidth={idx === 5 ? "2.6" : "1.7"}
                    />
                    <text x="568" y="82" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7c271b">DEAD ✕</text>
                    <text x="568" y="102" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                      Timer expired · Evicted
                    </text>
                    <rect x="500" y="116" width="136" height="28" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                    <text x="568" y="134" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                      Piggybacked to cluster
                    </text>
                  </g>

                  {/* Bottom explanation pill */}
                  <rect
                    x="130"
                    y="196"
                    width="420"
                    height="32"
                    rx="12"
                    fill={idx === 6 ? "#e2f2d7" : idx === 5 ? "#fce0dc" : "#fff3d6"}
                    stroke={idx === 6 ? "#244019" : idx === 5 ? "#a8402f" : "#b7852b"}
                    strokeWidth="1.6"
                  />
                  <text
                    x="340"
                    y="216"
                    textAnchor="middle"
                    fontSize="9.8"
                    fontWeight="800"
                    fill={idx === 6 ? "#244019" : idx === 5 ? "#7c271b" : "#6b4910"}
                  >
                    {idx === 4
                      ? "SUSPECT pauses eviction so transient GC pauses do not kick healthy nodes"
                      : idx === 5
                        ? "No refutation before timer ends → DEAD piggybacks in O(log N) rounds"
                        : "Node B hears SUSPECT(4) → increments inc to 5 → ALIVE(5) overrides! ✓"}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="SWIM membership steps">
                {SWIM_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />ALIVE / Refuted</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />SUSPECT grace window</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Flaky link / DEAD</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Direct / Indirect probe</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SWIM_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. STEP 4 — REAL SYSTEMS & GOSSIP vs RAFT (moments: 4, 2x2 spotlight grid)
 * ========================================================================== */

const SYSTEM_CARDS = [
  {
    pill: "1/4 · Cassandra / Scylla",
    state: "Ring + Phi Accrual",
    tone: "info" as const,
    title: "1/4 · Apache Cassandra & ScyllaDB",
    subtitle: "Push-Pull SYN/ACK/ACK2 every 1 second",
    bullets: [
      "Spreads token ring ownership & schema version",
      "Uses Phi Accrual Failure Detector (suspicion score)",
      "Seed nodes bootstrap newcomers — never a leader",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Apache Cassandra and ScyllaDB run Push-Pull Gossip every second to share token ranges, schema versions, and node health via a Phi Accrual Failure Detector — zero single master in the ring.",
    anchor: { x: 175, y: 16 },
    x: 18,
    y: 16,
  },
  {
    pill: "2/4 · Consul (Serf)",
    state: "SWIM + Lifeguard",
    tone: "db" as const,
    title: "2/4 · HashiCorp Consul (Serf)",
    subtitle: "SWIM mesh for 10,000+ service agents",
    bullets: [
      "SWIM + Lifeguard tracks node liveness on LAN & WAN",
      "Piggybacks service health & node joins in O(log N)",
      "Pairs Gossip agents with a small 3–5 node Raft core",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "HashiCorp Consul uses Serf (SWIM + Lifeguard) to monitor thousands of agent nodes with low overhead, while delegating strongly consistent KV (Key-Value) config and leader locks to a tiny 3–5 node Raft quorum.",
    anchor: { x: 505, y: 16 },
    x: 348,
    y: 16,
  },
  {
    pill: "3/4 · Dynamo Ring",
    state: "Seeded Peer Mesh",
    tone: "warn" as const,
    title: "3/4 · Amazon Dynamo Ring",
    subtitle: "Decentralized consistent-hash membership",
    bullets: [
      "Every node gossips virtual-node (vnode) token maps",
      "Reconciles ring changes after splits with vector clocks",
      "Any node can route client requests in 1 hop",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Amazon's classic Dynamo paper uses peer-to-peer Gossip to propagate consistent-hash virtual node (vnode) assignments across every server so any node can route requests directly without a central directory.",
    anchor: { x: 175, y: 260 },
    x: 18,
    y: 146,
  },
  {
    pill: "4/4 · Gossip vs Raft",
    state: "AP Mesh vs CP Quorum",
    tone: "ok" as const,
    title: "4/4 · Gossip vs Raft Consensus",
    subtitle: "Complementary tools — not competitors",
    bullets: [
      "Gossip: 10,000+ nodes, AP (Available), eventual state",
      "Raft: 3–7 nodes, CP (Consistent), strict leader log",
      "Best pattern: Gossip for fleet + Raft for tiny control plane",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Gossip scales to thousands of nodes with eventual consistency (AP — Availability + Partition Tolerance), whereas Raft Consensus stays small (3–7 nodes) for strict linearizable locks (CP — Consistency + Partition Tolerance). Senior designs pair both!",
    anchor: { x: 505, y: 260 },
    x: 348,
    y: 146,
  },
] as const;

export function GossipSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SYSTEM_CARDS.length - 1);
  const current = SYSTEM_CARDS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how production systems combine Gossip and SWIM in the wild — Cassandra/Scylla, Consul (Serf), Dynamo Ring — and know exactly when to use Gossip vs Raft Consensus.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Production Gossip Systems &amp; Raft Comparison</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "db" : idx === 2 ? "warn" : "server"}>
              {current.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {/* 1-line top strip synced with Next */}
        <div className={s.pillRowSingle} role="group" aria-label="Production Gossip systems">
          {SYSTEM_CARDS.map((card, i) => (
            <button key={card.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {card.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 274" role="img" aria-label="2 by 2 spotlight grid comparing Apache Cassandra and ScyllaDB, HashiCorp Consul Serf, Amazon Dynamo Ring, and Gossip versus Raft Consensus">
              {/* Outer-rim top/bottom PanelLink anchor */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {SYSTEM_CARDS.map((card, i) => {
                const active = idx === i;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="314"
                      height="114"
                      rx="15"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.5"}
                    />
                    <text x={card.x + 14} y={card.y + 24} fontSize="11.5" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <text x={card.x + 14} y={card.y + 40} fontSize="9.1" fontWeight="700" fill="#4f473f">
                      {card.subtitle}
                    </text>
                    {card.bullets.map((b, bi) => (
                      <g key={b}>
                        <rect
                          x={card.x + 12}
                          y={card.y + 49 + bi * 20}
                          width="290"
                          height="17"
                          rx="6"
                          fill="#fff"
                          stroke={card.stroke}
                          strokeWidth="0.9"
                        />
                        <text x={card.x + 20} y={card.y + 60.5 + bi * 20} fontSize="8.8" fontWeight="700" fill="#2a2622">
                          • {b}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{current.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Cassandra / Scylla</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Consul (Serf SWIM)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Dynamo Ring</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Gossip + Raft Hybrid</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SYSTEM_CARDS.map((card, i) => (
              <div key={card.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{card.pill}</b>
                  <span className={s.storyState} data-tone={card.tone}>{card.state}</span>
                </div>
                <p className={s.storyText}>{card.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT MEMBERSHIP PROTOCOL (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "mesh",
    title: "1 · 1,000-Node Mesh",
    signal: "Large distributed storage ring tracking node liveness & token ownership",
    winner: "gossip" as const,
    winnerTone: "server" as const,
    winnerLabel: "Gossip + SWIM",
    winnerTools: "SWIM · Push-Pull · O(log N)",
    why: "With 1,000 servers, Raft Consensus would choke on leader heartbeats and quorum writes. Gossip + SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) keeps per-node traffic flat O(1) and converges in ~10 rounds.",
    switchLater: "Keep Gossip for the 1,000-node data plane, and add a tiny 3–5 node Raft quorum only if you later need strict global schema locks.",
    gossipNote: "Winner! O(1) per node, converges fast ✓",
    raftNote: "Too heavy: 1 leader cannot manage 1,000 peers",
    hybridNote: "Overkill if no strict global lock is needed",
  },
  {
    id: "lock",
    title: "2 · Strong Config Lock",
    signal: "Leader election & cluster-wide distributed lock — zero split-brain allowed",
    winner: "raft" as const,
    winnerTone: "db" as const,
    winnerLabel: "Raft / Paxos",
    winnerTools: "etcd · ZooKeeper · 3–5 Nodes",
    why: "Distributed locks and primary election demand linearizability (CP — Consistency + Partition Tolerance). A 3-node or 5-node Raft quorum guarantees at most one leader holds the lease at any moment.",
    switchLater: "Never grow Raft past 5–7 voting nodes; if thousands of clients need to read config, fan it out via watch caches or Gossip.",
    gossipNote: "Unsafe: eventual state allows 2 leaders!",
    raftNote: "Winner! Strict quorum prevents split-brain ✓",
    hybridNote: "Only if 1,000+ agents also need health mesh",
  },
  {
    id: "discovery",
    title: "3 · Service Discovery",
    signal: "5,000 microservice instances joining/leaving + strongly consistent service config",
    winner: "hybrid" as const,
    winnerTone: "client" as const,
    winnerLabel: "SWIM + Raft",
    winnerTools: "Consul Pattern · Mesh + Core",
    why: "This is the HashiCorp Consul architecture: SWIM Gossip monitors 5,000 live service agents cheaply, while a 3–5 node Raft control plane stores authoritative service catalogs and Access Control Lists.",
    switchLater: "If your cluster shrinks to under 20 services, Kubernetes DNS (Domain Name System) + etcd alone is simpler than running a separate SWIM layer.",
    gossipNote: "Great health mesh, weak for strict config",
    raftNote: "5,000 direct heartbeats overload Raft",
    hybridNote: "Winner! SWIM fleet + Raft control core ✓",
  },
  {
    id: "ledger",
    title: "4 · Bank Ledger",
    signal: "Account transfers & atomic balance updates — zero stale reads or double-spend",
    winner: "raft" as const,
    winnerTone: "db" as const,
    winnerLabel: "Raft / Consensus",
    winnerTools: "Spanner · CockroachDB · CP Quorum",
    why: "Money requires strict serializable transactions and majority quorum commits (CP — Consistency + Partition Tolerance). Eventual Gossip propagation could let two branches spend the same balance during a partition.",
    switchLater: "Use Gossip only underneath for node health & cluster metadata (like CockroachDB does), never for committing account balances.",
    gossipNote: "Dangerous: eventual reads risk double-spend!",
    raftNote: "Winner! Quorum commit ensures exact ledger ✓",
    hybridNote: "Gossip for node health, Raft for all writes",
  },
] as const;

export function GossipChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "gossip",
      label: "Gossip + SWIM (Decentralized)",
      icon: "/icons/gossip/gossip-wave.jpg",
      y: 18,
      note: c.gossipNote,
      path: "M 164 91 L 256 91 L 256 42 L 326 42",
      isWin: c.winner === "gossip",
    },
    {
      key: "raft",
      label: "Raft / Paxos (Strong Consensus)",
      icon: "/icons/storage/server-node.jpg",
      y: 74,
      note: c.raftNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "raft",
    },
    {
      key: "hybrid",
      label: "Hybrid (SWIM Mesh + Raft Core)",
      icon: "/icons/gossip/heartbeat-node.jpg",
      y: 130,
      note: c.hybridNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "hybrid",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Pick the right coordination layer in 5 seconds: decentralized Gossip + SWIM, strict Raft Consensus, or the Hybrid Consul pattern.
        </span>
      </div>

      <div className={s.grid4}>
        {CHOOSE_CASES.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{item.title}</b>
                <span className={s.shapeBadge} data-tone={item.winnerTone}>{item.winnerLabel}</span>
              </div>
              <span className={s.shapeMeta}>{item.signal}</span>
            </button>
          );
        })}
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{c.title} → {c.winnerLabel}</span>
            <span className={s.stageBadge} data-tone={c.winnerTone}>{c.winnerTools}</span>
          </div>
        </div>

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Gossip plus SWIM, Raft Consensus, and Hybrid architecture for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires */}
          {lanes.map((lane) => (
            <path
              key={lane.key}
              d={lane.path}
              stroke={lane.isWin ? "#244019" : "#d6cfc4"}
              strokeWidth={lane.isWin ? "2.6" : "1.5"}
              strokeDasharray={lane.isWin ? undefined : "4 4"}
              fill="none"
            />
          ))}

          {/* Animated packet on winning wire */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes with clean gap before PICK badge */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="326"
                y={lane.y}
                width="338"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="336" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              <text x="382" y={lane.y + 20} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 36} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="628" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ When to switch later:</b> {c.switchLater}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Cluster Mesh Hub: For large decentralized clusters, Gossip spreads membership in O(log N) rounds with O(1) per-node traffic, SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) prevents false evictions with indirect probes and Suspect states, and we pair Gossip with Raft Consensus whenever strict locks are needed.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Convergence",
    say: "Point at Branch 1 (Epidemic Gossip): Informed nodes double each round with fixed fanout k, so convergence is O(log N) — 1,000 nodes converge in ~10 rounds and 1,000,000 nodes in ~20 rounds without any central bottleneck.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Suspect State",
    say: "Point at Branch 2 (SWIM Detection): When Direct Ping fails, SWIM asks k random helpers to send Indirect PING-REQ. If all fail, the node enters SUSPECT instead of DEAD so a brief GC (Garbage Collection) pause can refute with a higher incarnation number.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · vs Heartbeats",
    say: "Point at Branch 3 (Trade-offs & Fit): All-to-all heartbeats send O(N²) messages per tick (~1M/sec at 1,000 nodes). Gossip sends O(1) messages per node, and SWIM piggybacks membership changes onto existing PING/ACK packets.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Push vs Pull",
    say: "Point at Branch 1 wire (Push-Pull): Push starts exponentially fast but has a slow tail; Pull finishes the last few nodes in O(log log N) rounds. Production systems like Cassandra combine both into Push-Pull Gossip.",
    anchor: { x: 272, y: 42 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How fast does Gossip converge across 1,000+ nodes?",
    a: "In O(log N) rounds — doubling every tick means 1,000 nodes converge in ~10 rounds while each server sends only O(1) messages.",
  },
  {
    tab: 2,
    q: "Q2 · Why does SWIM need Indirect Ping-Req and a Suspect state?",
    a: "Indirect helpers route around flaky links, and the Suspect grace timer lets paused nodes refute with a higher incarnation number instead of triggering false evictions.",
  },
  {
    tab: 3,
    q: "Q3 · Why not use all-to-all heartbeats or Raft for 1,000 nodes?",
    a: "All-to-all heartbeats create an O(N²) network storm, and Raft leaders saturate past ~5–7 voting nodes; Gossip handles huge meshes effortlessly.",
  },
  {
    tab: 4,
    q: "Q4 · Should you use Push, Pull, or Push-Pull Gossip?",
    a: "Use Push-Pull Gossip: Push drives rapid initial spread while Pull closes the tail in O(log log N) rounds.",
  },
] as const;

const PITCH_30S =
  "When tracking membership across hundreds or thousands of servers, all-to-all heartbeats fail because O(N²) traffic melts the network, and a central Raft leader bottlenecks past 5 to 7 voting nodes. Instead, I use a decentralized Push-Pull Gossip protocol where each node exchanges state with a fixed fanout of k random peers per tick — keeping per-node bandwidth constant O(1) and converging cluster-wide in O(log N) rounds (~10 rounds for 1,000 nodes). For failure detection, I use SWIM (Scalable Weakly-consistent Infection-style Process Group Membership): if a direct PING times out, the prober asks k helpers to send indirect PING-REQ around flaky links; if all fail, the peer enters a SUSPECT grace state where a paused node can refute with a higher incarnation number before being marked DEAD and piggybacked via gossip. Finally, if the system also needs strict locks or leader election, I pair SWIM for fleet membership with a small 3-to-5 node Raft core — the exact HashiCorp Consul pattern.";

const MEMORY_PILLS = [
  "O(log N) Rounds · O(1) Per Node",
  "Beat O(N²) Heartbeat Storms",
  "Push-Pull = Fast Start + O(log log N) Tail",
  "SWIM: Direct Ping → Indirect Ping-Req",
  "Suspect State + Incarnation Refute",
  "Hybrid: SWIM Fleet + 3–5 Node Raft Core",
];

export function GossipInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const copyPitch = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(PITCH_30S).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  const showEpidemic = idx === 0 || idx === 1 || idx === 4;
  const showSwim = idx === 0 || idx === 2;
  const showTradeoffs = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Cluster Mesh to Epidemic Gossip (O(log N) Push-Pull), SWIM Failure Detection (Ping-Req + Suspect), and Trade-offs (SWIM Fleet + Raft Core).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Cluster Mesh to Epidemic Gossip, SWIM Failure Detection, and Trade-offs with Raft Consensus">
          {/* Zero-overlap PanelLink outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Cluster Mesh Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/gossip/gossip-wave.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Cluster Mesh</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">1,000+ Peer Nodes</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={idx === 4 ? "#244019" : showEpidemic ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showEpidemic ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />
          <path d="M 174 132 L 352 132" stroke={showSwim ? "#b7852b" : "#d6cfc4"} strokeWidth={showSwim ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showTradeoffs ? "#4f3285" : "#d6cfc4"} strokeWidth={showTradeoffs ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showEpidemic && idx !== 4 && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showSwim && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showTradeoffs && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Push-Pull pill on Branch 1 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="42" width="144" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="272" y="57" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                Push-Pull O(log log N) ✓
              </text>
            </g>
          )}

          {/* Branch 1: Epidemic Gossip */}
          <g opacity={showEpidemic ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 || idx === 4 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/gossip/gossip-wave.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Epidemic Gossip</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">O(log N) rounds · Push-Pull Fanout</text>
          </g>

          {/* Branch 2: SWIM Detection */}
          <g opacity={showSwim ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/gossip/heartbeat-node.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · SWIM Detection</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Ping → Ping-Req → Suspect → Dead</text>
          </g>

          {/* Branch 3: Trade-offs & Fit */}
          <g opacity={showTradeoffs ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Trade-offs &amp; Fit</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">Beat O(N²) · Pair SWIM + Raft Core</text>
          </g>
        </svg>

        <div className={s.sayBar}>
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{tab.say}</span>
        </div>
      </div>

      {/* Clickable Q&A cards */}
      <div className={s.qaGrid}>
        {QA_CARDS.map((card) => (
          <button
            key={card.q}
            type="button"
            className={s.qaCard}
            data-active={idx === card.tab}
            onClick={() => pick(card.tab)}
          >
            <b>{card.q}</b>
            <span>{card.a}</span>
          </button>
        ))}
      </div>

      {/* Speakable 30-second pitch */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <b>30-second interview answer</b>
          <button type="button" className={s.copyBtn} data-copied={copied} onClick={copyPitch}>
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>{PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>{m}</span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Scale the Mesh</small>
          <span>Replace O(N²) heartbeats with Push-Pull Gossip: O(1) per node, O(log N) convergence.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Guard False Alarms</small>
          <span>Use SWIM indirect PING-REQ helpers + Suspect state + Incarnation refutation.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Pair with Raft</small>
          <span>Run SWIM for 1,000+ node health and a 3–5 node Raft core for strict locks.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I use Push-Pull Gossip with SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) to track 1,000+ nodes in O(log N) rounds with indirect probes and Suspect refutation, and pair it with a small 3–5 node Raft core whenever strict locks are required.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Every server will ping every other server every second, and we will use Gossip to elect a strict single leader for bank transactions.&rdquo;
        </div>
      </div>
    </div>
  );
}
