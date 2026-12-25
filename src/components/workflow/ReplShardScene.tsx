"use client";

/*
 * Bespoke white-stage visual scenes for Replication & Sharding:
 *   1. ReplShardPillarsScene      (Step 1, moments: 2) — Replication vs Sharding + dynamic At a glance 4-pointer card & mini SVG
 *   2. ReplShardReplicationScene  (Step 2, moments: 8) — What, Why & Where, Sync Write, Async Write, Read Lag, Topologies (3 sub-steps)
 *   3. ReplShardShardingScene     (Step 3, moments: 8) — What, Why & Where, Range Shard, Hash Shard, Hot Shard, Strategies (3 sub-steps)
 *   4. ReplShardTogetherScene     (Step 4, moments: 3) — Combining Both, Cross-Shard Joins, Rebalancing
 *   5. ReplShardChooseScene       (Step 5, moments: 4) — 4 real-world scenarios + animated winning architecture lane
 *   6. ReplShardInterviewScene    (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./ReplShardScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS OVERVIEW: REPLICATION vs SHARDING (moments: 2)
 * ========================================================================== */

const PILLARS = [
  {
    id: "client" as const,
    title: "1 · Replication",
    icon: "/icons/replication/leader-crown.jpg",
    badge: "1 of 2",
    meta: "Copy the SAME dataset across multiple machines for read scaling, backups, and high availability",
    heading: "Replication (Copying Full Data Across Nodes) — At a glance",
    tag: "Scale Reads · Survive Crashes",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Photocopying one master menu and handing identical copies to 3 waiters so diners can read faster and no single lost menu stops service.",
      },
      {
        label: "What it scales",
        text: "Read QPS (Queries Per Second) and failover uptime — every replica holds 100% of the data and can answer reads locally.",
      },
      {
        label: "How writes flow",
        text: "Writes land on the Primary (Leader), get recorded in the WAL (Write-Ahead Log), and stream synchronously or asynchronously to Replicas.",
      },
      {
        label: "Core limit",
        text: "Every node still stores the full database, so Replication alone cannot scale past one machine's disk size or write ceiling.",
      },
    ],
    pro: "Fast read scaling, zero-downtime failover, and low-latency local reads across regions.",
    con: "Async replicas introduce Replication Lag (stale reads) and single-leader writes still bottleneck on one primary.",
  },
  {
    id: "db" as const,
    title: "2 · Sharding",
    icon: "/icons/replication/shard-buckets.jpg",
    badge: "2 of 2",
    meta: "Split a huge dataset horizontally into smaller disjoint partitions so each machine holds a slice",
    heading: "Sharding (Horizontal Partitioning Across Nodes) — At a glance",
    tag: "Scale Writes · Scale Storage",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Splitting a 10,000-page phonebook into three binders (A–H, I–P, Q–Z) so three librarians can shelve and update names in parallel.",
      },
      {
        label: "What it scales",
        text: "Write throughput and total storage capacity — 4 shards mean 4 independent disks and 4 independent write leaders.",
      },
      {
        label: "How queries route",
        text: "A Router inspects the Shard Key (like user_id or tenant_id) and sends the request directly to the owning shard.",
      },
      {
        label: "Core limit",
        text: "Cross-shard JOINs and distributed transactions become slow, and a poor Shard Key creates a single overloaded Hot Shard.",
      },
    ],
    pro: "Breaks single-machine disk and write limits — scales to tens of terabytes and millions of writes per second.",
    con: "Adds routing complexity, expensive scatter-gather queries, and careful rebalancing when adding new shards.",
  },
] as const;

export function ReplShardPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two ways distributed DBs (Databases) outgrow a single box: Replication copies the same data for reads and fault tolerance, while Sharding splits data into slices for write and storage scale.
        </span>
      </div>

      <div className={s.grid2}>
        {PILLARS.map((p, i) => {
          const active = idx === i;
          return (
            <button
              key={p.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{p.title}</b>
                <span className={s.shapeBadge} data-tone={p.id}>{p.badge}</span>
              </div>
              <img src={p.icon} alt={p.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{p.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        {/* Animated high-level mini overview SVG synced to active pillar */}
        <div className={s.miniVisualBox}>
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Replication diagram showing Primary syncing WAL logs to two Read Replicas">
              {/* Wires */}
              <path d="M 140 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 380 48 L 460 32" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 380 70 L 460 86" stroke="#244019" strokeWidth="2.1" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 140 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.5s" path="M 380 48 L 460 32" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 380 70 L 460 86" />
              </circle>

              {/* App Write */}
              <rect x="16" y="28" width="124" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="78" y="54" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">App Writes</text>
              <text x="78" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">INSERT / UPDATE</text>

              {/* Primary */}
              <rect x="210" y="22" width="170" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="295" y="48" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Primary (Leader)</text>
              <text x="295" y="66" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">100% Data + WAL Stream</text>
              <text x="295" y="82" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6b4910">Write-Ahead Log</text>

              {/* Replica 1 */}
              <rect x="460" y="10" width="204" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="562" y="29" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Replica 1 · 100% Copy</text>
              <text x="562" y="44" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Answers local reads fast ✓</text>

              {/* Replica 2 */}
              <rect x="460" y="64" width="204" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="562" y="83" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Replica 2 · 100% Copy</text>
              <text x="562" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Hot standby failover ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Sharding diagram showing Router splitting keys across Shard A, Shard B, and Shard C">
              {/* Wires */}
              <path d="M 140 59 L 204 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 374 44 L 456 24" stroke="#1e3568" strokeWidth="2" fill="none" />
              <path d="M 374 59 L 456 59" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 374 74 L 456 94" stroke="#7c3f11" strokeWidth="2" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 140 59 L 204 59" />
              </circle>
              <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 374 44 L 456 24" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 374 59 L 456 59" />
              </circle>
              <circle r="3.6" fill="#7c3f11" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.3s" path="M 374 74 L 456 94" />
              </circle>

              {/* App Query */}
              <rect x="16" y="28" width="124" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="78" y="54" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">App Traffic</text>
              <text x="78" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Key = user_id</text>

              {/* Router */}
              <rect x="204" y="24" width="170" height="70" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
              <text x="289" y="52" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7b2541">Shard Router</text>
              <text x="289" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">hash(key) % 3 → Shard</text>

              {/* 3 Shards */}
              <rect x="456" y="8" width="208" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="560" y="27" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Shard A · 33% of keys (0–333k)</text>

              <rect x="456" y="44" width="208" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="560" y="63" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Shard B · 33% of keys (334–666k)</text>

              <rect x="456" y="80" width="208" height="30" rx="9" fill="#fee6cc" stroke="#7c3f11" strokeWidth="1.5" />
              <text x="560" y="99" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c3f11">Shard C · 33% of keys (667k–1M)</text>
            </svg>
          )}
        </div>

        <div className={s.pointerGrid}>
          {current.pointers.map((pt) => (
            <div key={pt.label} className={s.pointerItem}>
              <small>{pt.label}</small>
              <span>{pt.text}</span>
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
 * 2. STEP 2 — REPLICATION DEEP DIVE (moments: 8)
 * ========================================================================== */

const REPL_STEPS = [
  {
    pill: "1 · What",
    state: "WAL log copy",
    tone: "info" as const,
    note: "Replication copies every committed write from a Primary (Leader) to one or more Replicas via the WAL (Write-Ahead Log) or CDC (Change Data Capture) stream. Every node keeps 100% of the data so reads fan out and crashes do not lose your database.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "2 · Why & Where",
    state: "Reads & Failover",
    tone: "warn" as const,
    note: "A single DB (Database) crashes if its disk dies and chokes at high read QPS (Queries Per Second). Add Read Replicas to serve 90% read-heavy apps (blogs, feeds, catalogs), cut global latency by placing replicas near users, and keep hot standbys ready for automatic failover.",
    anchor: { x: 472, y: 20 },
  },
  {
    pill: "3 · Sync Write",
    state: "RPO = 0 · Slower",
    tone: "info" as const,
    note: "Synchronous Replication: the Primary waits for at least one Replica to flush the WAL (Write-Ahead Log) before replying OK to the client. RPO (Recovery Point Objective) is 0 (zero data loss on primary crash), at the cost of higher write latency (~20–80 ms).",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "4 · Async Write",
    state: "Fast · RPO > 0",
    tone: "ok" as const,
    note: "Asynchronous Replication: the Primary replies OK immediately (~2 ms) and ships the WAL (Write-Ahead Log) in the background. Writes stay blazingly fast even if a replica slows down, but if the Primary dies mid-flight, unshipped writes are lost (RPO > 0).",
    anchor: { x: 108, y: 40 },
  },
  {
    pill: "5 · Read Lag",
    state: "Stale read fix",
    tone: "bad" as const,
    note: "Replication Lag happens when an async Replica trails the Primary by 50–500 ms. A user updates their profile and refreshes, hitting a lagging Replica that shows the old bio! Fix with Read-Your-Own-Writes routing (send author reads to Primary for ~5 seconds) or session LSN (Log Sequence Number) tokens.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Topologies",
    state: "1/3 · Single-Leader",
    tone: "info" as const,
    note: "1/3 · Single-Leader (Primary-Replica): one Leader accepts all writes and streams WAL (Write-Ahead Log) to Followers. Zero write conflicts, simple mental model — default in PostgreSQL, MySQL, and MongoDB.",
    anchor: { x: 121, y: 20 },
  },
  {
    pill: "6 · Topologies · Multi",
    state: "2/3 · Multi-Leader",
    tone: "warn" as const,
    note: "2/3 · Multi-Leader (Active-Active): two or more regions accept local writes fast (~5 ms), then sync asynchronously across WAN (Wide Area Network). Concurrent edits to the same row collide and need LWW (Last-Write-Wins) or CRDT (Conflict-free Replicated Data Type) merges.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Topologies · Leaderless",
    state: "3/3 · Leaderless",
    tone: "db" as const,
    note: "3/3 · Leaderless (Quorum): clients write to W nodes and read from R nodes out of N replicas (DynamoDB, Cassandra). Setting W + R > N guarantees overlap with the latest write, while Read Repair and Anti-Entropy heal lagging nodes.",
    anchor: { x: 559, y: 20 },
  },
] as const;

export function ReplShardReplicationScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), REPL_STEPS.length - 1);
  const step = REPL_STEPS[idx];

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
      ? "Replication: Copying Full Data via WAL"
      : idx === 1
        ? "Why Replicate & Where It Wins"
        : idx >= 2 && idx <= 4
          ? "Primary ↔ Replica Write & Read Path"
          : "3 Replication Topologies Compared";

  const stageBadgeText =
    idx === 0
      ? "WAL Stream"
      : idx === 1
        ? "Read Scale + HA"
        : idx === 2
          ? "Sync (RPO = 0)"
          : idx === 3
            ? "Async (Fast)"
            : idx === 4
              ? "Replication Lag"
              : idx === 5
                ? "Single-Leader"
                : idx === 6
                  ? "Multi-Leader"
                  : "Leaderless";

  const stageBadgeTone =
    idx === 0 || idx === 2 || idx === 5
      ? "client"
      : idx === 1 || idx === 6
        ? "warn"
        : idx === 3
          ? "server"
          : idx === 4
            ? "bad"
            : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          See how Replication streams WAL (Write-Ahead Log) entries from Primary to Replicas, why Sync vs Async trades RPO (Recovery Point Objective) against latency, how Read Lag happens, and when to pick Single-Leader, Multi-Leader, or Leaderless topologies.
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
              See all 8 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Replication walkthrough covering WAL log streaming, Sync vs Async writes, Read Lag mitigation, and 3 replication topologies">
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: WHAT IS REPLICATION */}
              {idx === 0 && (
                <>
                  <path d="M 152 104 L 228 104" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 426 84 L 502 64" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 426 124 L 502 146" stroke="#244019" strokeWidth="2.3" fill="none" />
                  {/* Animated packets BEFORE nodes */}
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 104 L 228 104" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.4s" path="M 426 84 L 502 64" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 426 124 L 502 146" />
                  </circle>

                  {/* App */}
                  <rect x="20" y="58" width="132" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="86" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">App Server</text>
                  <text x="86" y="110" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Writes → Leader</text>
                  <text x="86" y="126" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Reads → Replicas</text>

                  {/* Primary + WAL */}
                  <rect x="228" y="20" width="198" height="168" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.9" />
                  <image href="/icons/replication/leader-crown.jpg" x="297" y="28" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="327" y="104" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">Primary (Leader)</text>
                  <rect x="244" y="116" width="166" height="28" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="327" y="134" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">WAL (Write-Ahead Log)</text>
                  <text x="327" y="162" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Streams CDC / WAL events →</text>

                  {/* Replica 1 */}
                  <rect x="502" y="24" width="158" height="74" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/replication/replica-sync.jpg" x="512" y="34" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                  <text x="606" y="54" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Replica A</text>
                  <text x="606" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">100% Data Copy</text>

                  {/* Replica 2 */}
                  <rect x="502" y="112" width="158" height="74" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/replication/replica-sync.jpg" x="512" y="122" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                  <text x="606" y="142" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Replica B</text>
                  <text x="606" y="160" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">100% Data Copy</text>

                  {/* Bottom rule strip */}
                  <rect x="86" y="212" width="508" height="36" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="234" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Same data on every node → Faster reads + instant failover if Primary dies ✓
                  </text>
                </>
              )}

              {/* STEP 1: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 92 L 284 92" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 92 L 284 92" />
                  </circle>
                  <text x="255" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Add Copies →</text>

                  {/* Left: Single Box Risk */}
                  <rect x="20" y="20" width="206" height="148" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="95" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="102" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">1 Database Box</text>
                  <text x="123" y="119" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">SPOF (Single Point of Failure)</text>
                  <rect x="38" y="132" width="170" height="24" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="123" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Disk dies = Total outage ✕</text>

                  {/* Right: 3 Wins of Replication */}
                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="472" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    Why Teams Replicate (3 Core Wins)
                  </text>

                  <rect x="302" y="54" width="340" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="472" y="74" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    1 · Scale Reads: 10×–50× Read QPS (Blogs, Feeds, Catalogs)
                  </text>

                  <rect x="302" y="92" width="340" height="32" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="472" y="112" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    2 · High Availability: Auto-promote standby in seconds
                  </text>

                  <rect x="302" y="130" width="340" height="28" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="472" y="148" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">
                    3 · Geo-Proximity: Place read replicas close to EU / Asia users
                  </text>

                  {/* Bottom Warning */}
                  <rect x="20" y="184" width="640" height="66" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="196" width="142" height="22" rx="10" fill="#fee6cc" stroke="#7c3f11" strokeWidth="1.3" />
                  <text x="105" y="211" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c3f11">WHEN IT STOPS HELPING</text>
                  <text x="190" y="211" fontSize="10" fontWeight="800" fill="#2a2622">
                    Replication does NOT scale writes or single-machine disk size!
                  </text>
                  <text x="34" y="236" fontSize="9.4" fontWeight="700" fill="#5b534a">
                    Every replica still applies 100% of writes and stores 100% of rows → once disk &gt; 2–4 TB or writes saturate CPU, add Sharding.
                  </text>
                </>
              )}

              {/* STEPS 2–4: SYNC WRITE, ASYNC WRITE, READ LAG */}
              {idx >= 2 && idx <= 4 && (
                <>
                  {/* Wire between Primary and Replica */}
                  <path
                    d="M 192 104 L 488 104"
                    stroke={idx === 2 ? "#1e3568" : idx === 3 ? "#244019" : "#a8402f"}
                    strokeWidth="2.6"
                    strokeDasharray={idx === 3 || idx === 4 ? "6 4" : undefined}
                    fill="none"
                  />
                  {/* Return ACK wire for Sync */}
                  {idx === 2 && (
                    <path d="M 488 134 L 192 134" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  )}

                  {/* Animated packets BEFORE nodes */}
                  {idx === 2 && (
                    <>
                      <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 192 104 L 488 104" />
                      </circle>
                      <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 488 134 L 192 134" />
                      </circle>
                    </>
                  )}
                  {idx === 3 && (
                    <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.3s" path="M 192 104 L 488 104" />
                    </circle>
                  )}
                  {idx === 4 && (
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="3.4s" repeatCount="indefinite" begin="-0.6s" path="M 192 104 L 488 104" />
                    </circle>
                  )}

                  {/* Primary Box */}
                  <rect x="24" y="40" width="168" height="132" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/replication/leader-crown.jpg" x="78" y="48" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="108" y="122" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Primary (Leader)</text>
                  <rect x="40" y="132" width="136" height="26" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="108" y="149" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    {idx === 2 ? "Wait for ACK…" : idx === 3 ? "ACK in ~2 ms ✓" : "bio = New Bio ✓"}
                  </text>

                  {/* Replica Box */}
                  <rect
                    x="488"
                    y="40"
                    width="168"
                    height="132"
                    rx="15"
                    fill={idx === 4 ? "#fce0dc" : "#e2f2d7"}
                    stroke={idx === 4 ? "#a8402f" : "#2a2622"}
                    strokeWidth={idx === 4 ? "2.1" : "1.8"}
                  />
                  <image href="/icons/replication/replica-sync.jpg" x="542" y="48" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="572" y="122" textAnchor="middle" fontSize="11.8" fontWeight="800" fill={idx === 4 ? "#7c271b" : "#244019"}>
                    Read Replica
                  </text>
                  <rect x="502" y="132" width="140" height="26" rx="10" fill="#fff" stroke={idx === 4 ? "#a8402f" : "#244019"} strokeWidth="1.3" />
                  <text x="572" y="149" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={idx === 4 ? "#a8402f" : "#244019"}>
                    {idx === 2 ? "WAL Flushed ✓" : idx === 3 ? "Catches up async" : "Stale: Old Bio! ✕"}
                  </text>

                  {/* Center Status Badge */}
                  {idx === 2 && (
                    <>
                      <rect x="234" y="40" width="212" height="36" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                      <text x="340" y="62" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">
                        Synchronous · RPO = 0 ✓
                      </text>
                      <rect x="134" y="196" width="412" height="48" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                      <text x="340" y="216" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">
                        Zero data loss (RPO = Recovery Point Objective = 0)
                      </text>
                      <text x="340" y="233" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                        Trade-off: Write waits ~20–80 ms for Replica WAL flush; slow Replica stalls writes
                      </text>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <rect x="234" y="40" width="212" height="36" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                      <text x="340" y="62" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                        Async · Fast ~2 ms ACK ✓
                      </text>
                      <rect x="134" y="196" width="412" height="48" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="340" y="216" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                        Primary replies immediately · WAL ships in background
                      </text>
                      <text x="340" y="233" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                        Trade-off: Primary crash before shipping loses last ~50 ms of writes (RPO &gt; 0)
                      </text>
                    </>
                  )}
                  {idx === 4 && (
                    <>
                      <rect x="236" y="40" width="208" height="36" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                      <text x="340" y="62" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">
                        Lag: 250 ms behind ⚠
                      </text>
                      <rect x="64" y="192" width="552" height="62" rx="13" fill="#f5fbf0" stroke="#244019" strokeWidth="1.6" />
                      <text x="340" y="213" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                        How to Fix Read-After-Write Stale Reads:
                      </text>
                      <text x="340" y="230" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">
                        1. Route user&apos;s own reads to Primary for ~5 s after a write (Read-Your-Own-Writes)
                      </text>
                      <text x="340" y="245" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                        2. Pass LSN (Log Sequence Number) token — Replica waits until caught up to that LSN
                      </text>
                    </>
                  )}
                </>
              )}

              {/* STEPS 5–7: 3 REPLICATION TOPOLOGIES (Single-Leader, Multi-Leader, Leaderless) */}
              {idx >= 5 && (
                <>
                  {/* Card 1: Single-Leader */}
                  <g
                    opacity={idx === 5 ? 1 : 0.38}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(5)}
                  >
                    <rect x="18" y="20" width="206" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 5 ? "2.6" : "1.7"} />
                    <text x="121" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">1/3 · Single-Leader</text>
                    <text x="121" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">1 Writer · Many Read Followers</text>
                    {[
                      "Zero write conflicts ✓",
                      "WAL streams to followers",
                      "Simple failover promotion",
                      "Write ceiling = 1 Primary",
                      "Postgres · MySQL · Mongo",
                      "Best default for 90% apps",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="30" y={72 + ri * 28} width="182" height="22" rx="8" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                        <text x="121" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">{row}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 2: Multi-Leader */}
                  <g
                    opacity={idx === 6 ? 1 : 0.38}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(6)}
                  >
                    <rect x="237" y="20" width="206" height="232" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 6 ? "2.6" : "1.7"} />
                    <text x="340" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">2/3 · Multi-Leader</text>
                    <text x="340" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Active-Active Across Regions</text>
                    {[
                      "Local writes in US & EU ✓",
                      "Offline / mobile sync ready",
                      "Async cross-WAN sync",
                      "⚠ Write conflicts happen!",
                      "Needs LWW or CRDT merge",
                      "CouchDB · Galera · Docs",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="249" y={72 + ri * 28} width="182" height="22" rx="8" fill={row.startsWith("⚠") ? "#fce0dc" : "#fff"} stroke={row.startsWith("⚠") ? "#e09a8e" : "#e2c179"} strokeWidth="1.2" />
                        <text x="340" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={row.startsWith("⚠") ? "#a8402f" : "#6b4910"}>{row}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 3: Leaderless */}
                  <g
                    opacity={idx === 7 ? 1 : 0.38}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(7)}
                  >
                    <rect x="456" y="20" width="206" height="232" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 7 ? "2.6" : "1.7"} />
                    <text x="559" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">3/3 · Leaderless</text>
                    <text x="559" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Quorum Peer-to-Peer (W+R&gt;N)</text>
                    {[
                      "No leader failover pause ✓",
                      "Client writes W of N nodes",
                      "Client reads R of N nodes",
                      "W + R > N = fresh overlap",
                      "Read Repair + Anti-Entropy",
                      "Cassandra · DynamoDB · Riak",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="468" y={72 + ri * 28} width="182" height="22" rx="8" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                        <text x="559" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">{row}</text>
                      </g>
                    ))}
                  </g>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Replication steps">
                {REPL_STEPS.slice(0, 6).map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={i === 5 ? idx >= 5 : idx === i}
                    onClick={() => pick(i)}
                  >
                    {i === 5 ? "6 · Topologies" : st.pill}
                  </button>
                ))}
              </div>
              {idx >= 5 && (
                <div className={s.pillRowSingle} role="group" aria-label="Replication topology variants" style={{ marginTop: 2 }}>
                  {[
                    { i: 5, label: "1/3 · Single-Leader" },
                    { i: 6, label: "2/3 · Multi-Leader" },
                    { i: 7, label: "3/3 · Leaderless" },
                  ].map((sub) => (
                    <button
                      key={sub.i}
                      type="button"
                      className={s.pillCompact}
                      aria-pressed={idx === sub.i}
                      onClick={() => pick(sub.i)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Primary / WAL</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Replica / Fast Async</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Sync / Single-Leader</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Read Lag / Conflict</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {REPL_STEPS.map((st, i) => (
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
 * 3. STEP 3 — SHARDING DEEP DIVE (moments: 8)
 * ========================================================================== */

const SHARD_STEPS = [
  {
    pill: "1 · What",
    state: "Horizontal split",
    tone: "db" as const,
    note: "Sharding (Horizontal Partitioning) splits rows of one massive table across multiple independent DB (Database) machines. Each shard owns a unique subset of rows decided by a Shard Key (like user_id or order_id) so no single machine holds everything.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "2 · Why & Where",
    state: "Write & TB scale",
    tone: "warn" as const,
    note: "Vertical scaling (buying a bigger box) hits a hardware wall around a few TB (Terabytes) of RAM/SSD and one CPU's write limit. Sharding multiplies both storage and write QPS (Queries Per Second) linearly — essential for global orders, chat history, and IoT logs.",
    anchor: { x: 472, y: 20 },
  },
  {
    pill: "3 · Range Shard",
    state: "Ordered slices",
    tone: "info" as const,
    note: "Range Sharding assigns contiguous key ranges (e.g., A–H, I–P, Q–Z or Jan, Feb, Mar) to shards. Range scans like WHERE created_at BETWEEN Jan 1 AND Jan 7 hit only 1 shard, but sequential timestamps overload the newest shard!",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "4 · Hash Shard",
    state: "Even spread",
    tone: "ok" as const,
    note: "Hash Sharding runs hash(shard_key) through a Consistent Hashing ring to scatter rows evenly across shards. Writes spread smoothly with no sequential hot-spot, but range queries must scatter-gather across every shard.",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "5 · Hot Shard",
    state: "Celebrity skew",
    tone: "bad" as const,
    note: "A Hot Shard (Data Skew) happens when one celebrity user or giant enterprise tenant receives 60% of traffic on a single shard while other shards sit idle. Fix by Key Salting (append random suffix _0.._9) or isolating VIP tenants onto dedicated shards.",
    anchor: { x: 546, y: 254 },
  },
  {
    pill: "6 · Strategies",
    state: "1/3 · Range-Based",
    tone: "info" as const,
    note: "1/3 · Range-Based Sharding: keeps sorted keys together for fast range scans and time-series retention drops (drop last year's shard). Watch out for write hotspots on the latest range.",
    anchor: { x: 121, y: 20 },
  },
  {
    pill: "6 · Strategies · Hash",
    state: "2/3 · Hash-Based",
    tone: "ok" as const,
    note: "2/3 · Hash-Based (Consistent Hashing): hashes high-cardinality keys like user_id onto a virtual-node ring. Even write distribution and minimal key movement (~1/N) when adding a new shard.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Strategies · Geo",
    state: "3/3 · Geo / Directory",
    tone: "warn" as const,
    note: "3/3 · Geo / Directory Lookup: stores an explicit mapping table (tenant_id or country → shard_id) cached in Redis/Memory. Enables GDPR (General Data Protection Regulation) data residency and moving giant tenants without rehashing everyone.",
    anchor: { x: 559, y: 20 },
  },
] as const;

export function ReplShardShardingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHARD_STEPS.length - 1);
  const step = SHARD_STEPS[idx];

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
      ? "Sharding: Splitting One Giant Table Horizontally"
      : idx === 1
        ? "Why Shard: Breaking the Single-Box Ceiling"
        : idx === 2
          ? "Range Sharding: Contiguous Slices"
          : idx === 3
            ? "Hash Sharding: Uniform Key Spread"
            : idx === 4
              ? "Hot Shard Problem & Key Salting Fix"
              : "3 Sharding Strategies Compared";

  const stageBadgeText =
    idx === 0
      ? "Horizontal Split"
      : idx === 1
        ? "Write + TB Scale"
        : idx === 2
          ? "Range Scans ✓"
          : idx === 3
            ? "Balanced ✓"
            : idx === 4
              ? "Celebrity Skew ⚠"
              : idx === 5
                ? "Range-Based"
                : idx === 6
                  ? "Hash-Based"
                  : "Geo / Directory";

  const stageBadgeTone =
    idx === 0
      ? "db"
      : idx === 1 || idx === 7
        ? "warn"
        : idx === 2 || idx === 5
          ? "client"
          : idx === 3 || idx === 6
            ? "server"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch how a Shard Router splits keys across independent machines, compare Range vs Hash sharding, see how a celebrity key creates a Hot Shard, and pick between Range, Consistent Hash, and Geo/Directory strategies.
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
              See all 8 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Sharding walkthrough covering horizontal partitioning, Range vs Hash sharding, Hot Shard skew, and 3 sharding strategies">
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: WHAT IS SHARDING */}
              {idx === 0 && (
                <>
                  <path d="M 152 104 L 220 104" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 404 78 L 486 46" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 404 104 L 486 104" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 404 130 L 486 162" stroke="#7c3f11" strokeWidth="2.2" fill="none" />

                  {/* Animated packets BEFORE nodes */}
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 152 104 L 220 104" />
                  </circle>
                  <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 404 78 L 486 46" />
                  </circle>
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 404 104 L 486 104" />
                  </circle>
                  <circle r="4.1" fill="#7c3f11" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.3s" path="M 404 130 L 486 162" />
                  </circle>

                  {/* 10M Rows App */}
                  <rect x="20" y="54" width="132" height="100" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="86" y="88" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">10 TB Table</text>
                  <text x="86" y="108" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Too big for 1 disk!</text>
                  <text x="86" y="126" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">Key: user_id</text>

                  {/* Shard Router */}
                  <rect x="220" y="20" width="184" height="168" rx="16" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.9" />
                  <image href="/icons/replication/shard-buckets.jpg" x="282" y="28" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="312" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">Shard Router</text>
                  <rect x="236" y="118" width="152" height="26" rx="9" fill="#fff" stroke="#e3a8bc" strokeWidth="1.3" />
                  <text x="312" y="135" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">Reads Shard Key →</text>
                  <text x="312" y="162" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Routes directly to 1 shard</text>

                  {/* 3 Shards */}
                  <rect x="486" y="22" width="174" height="48" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="573" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Shard 1 · 3.3 TB</text>
                  <text x="573" y="58" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Users 1 – 3.3M</text>

                  <rect x="486" y="80" width="174" height="48" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="573" y="100" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Shard 2 · 3.3 TB</text>
                  <text x="573" y="116" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Users 3.3M – 6.6M</text>

                  <rect x="486" y="138" width="174" height="48" rx="12" fill="#fee6cc" stroke="#7c3f11" strokeWidth="1.7" />
                  <text x="573" y="158" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c3f11">Shard 3 · 3.3 TB</text>
                  <text x="573" y="174" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Users 6.6M – 10M</text>

                  <rect x="86" y="212" width="508" height="36" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="234" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Disjoint rows per machine → 3× write capacity + 3× storage capacity ✓
                  </text>
                </>
              )}

              {/* STEP 1: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 92 L 284 92" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 92 L 284 92" />
                  </circle>
                  <text x="255" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Split →</text>

                  {/* Left: Vertical Wall */}
                  <rect x="20" y="20" width="206" height="148" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="95" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="102" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">1 Giant Primary</text>
                  <text x="123" y="119" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">Vertical scaling hits wall</text>
                  <rect x="36" y="132" width="174" height="24" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="123" y="148" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">CPU 100% · Disk 10 TB ✕</text>

                  {/* Right: Sharded Cluster */}
                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="472" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">
                    Where Sharding Unlocks Scale
                  </text>

                  <rect x="302" y="54" width="164" height="44" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="384" y="72" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">10 TB Orders</text>
                  <text x="384" y="88" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Shard by customer_id</text>

                  <rect x="478" y="54" width="164" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="72" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Chat Messages</text>
                  <text x="560" y="88" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Shard by channel_id</text>

                  <rect x="302" y="108" width="164" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="384" y="126" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Multi-Tenant SaaS</text>
                  <text x="384" y="142" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Shard by tenant_id</text>

                  <rect x="478" y="108" width="164" height="44" rx="10" fill="#fee6cc" stroke="#7c3f11" strokeWidth="1.4" />
                  <text x="560" y="126" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c3f11">IoT / Telemetry</text>
                  <text x="560" y="142" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Shard by device + day</text>

                  {/* Bottom Tip */}
                  <rect x="20" y="184" width="640" height="66" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="196" width="136" height="22" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="102" y="211" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">GOLDEN RULE</text>
                  <text x="184" y="211" fontSize="10" fontWeight="800" fill="#2a2622">
                    Shard LAST — after indexing, caching, and Read Replicas are exhausted!
                  </text>
                  <text x="34" y="236" fontSize="9.4" fontWeight="700" fill="#5b534a">
                    Once you shard, cross-shard JOINs and multi-row ACID (Atomicity, Consistency, Isolation, Durability) transactions get much harder.
                  </text>
                </>
              )}

              {/* STEP 2: RANGE SHARD */}
              {idx === 2 && (
                <>
                  <path d="M 186 110 L 250 110" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 380 86 L 444 58" stroke="#1e3568" strokeWidth="2" fill="none" />
                  <path d="M 380 110 L 444 110" stroke="#1e3568" strokeWidth="2" fill="none" />
                  <path d="M 380 134 L 444 162" stroke="#a8402f" strokeWidth="2.6" fill="none" />

                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 186 110 L 250 110" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.4s" path="M 380 134 L 444 162" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.9s" path="M 380 134 L 444 162" />
                  </circle>

                  <rect x="20" y="64" width="166" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="103" y="96" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Time-Ordered Writes</text>
                  <text x="103" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Key = created_at</text>
                  <text x="103" y="132" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">All new writes = Mar!</text>

                  <rect x="250" y="40" width="130" height="140" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="315" y="88" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#2a2622">Range Map</text>
                  <text x="315" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e3568">Jan → Shard 1</text>
                  <text x="315" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e3568">Feb → Shard 2</text>
                  <text x="315" y="140" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Mar → Shard 3</text>

                  <rect x="444" y="34" width="216" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="552" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Shard 1 (Jan) · Idle</text>
                  <text x="552" y="68" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Range scan Jan 1–7 hits 1 shard ✓</text>

                  <rect x="444" y="88" width="216" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="552" y="107" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Shard 2 (Feb) · Idle</text>
                  <text x="552" y="122" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Historical reads only</text>

                  <rect x="444" y="142" width="216" height="46" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.1" />
                  <text x="552" y="161" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">Shard 3 (Mar) · 100% Writes! 🔥</text>
                  <text x="552" y="177" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Sequential key creates write hotspot</text>

                  <rect x="64" y="206" width="552" height="42" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="224" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                    Range Sharding: Fast ordered range scans ✓ · Watch out for append-only hotspots ⚠
                  </text>
                  <text x="340" y="239" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">
                    Fix time hotspots with compound key: (device_id, created_at) or Hash Sharding
                  </text>
                </>
              )}

              {/* STEP 3: HASH SHARD */}
              {idx === 3 && (
                <>
                  <path d="M 186 110 L 246 110" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 384 86 L 444 56" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 384 110 L 444 110" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 384 134 L 444 164" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 186 110 L 246 110" />
                  </circle>
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 384 86 L 444 56" />
                  </circle>
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 384 110 L 444 110" />
                  </circle>
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.2s" path="M 384 134 L 444 164" />
                  </circle>

                  <rect x="20" y="64" width="166" height="92" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="103" y="96" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">High-Cardinality Keys</text>
                  <text x="103" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">user_101, user_102, …</text>
                  <text x="103" y="132" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Hashed uniformly ✓</text>

                  <rect x="246" y="40" width="138" height="140" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="315" y="88" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Consistent Hash</text>
                  <text x="315" y="108" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">hash(user_id)</text>
                  <text x="315" y="126" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Virtual-node ring</text>
                  <text x="315" y="144" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">33% / 33% / 33% ✓</text>

                  <rect x="444" y="34" width="216" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="552" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Shard 1 · 33% Load ✓</text>
                  <text x="552" y="68" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">u_101, u_409, u_882…</text>

                  <rect x="444" y="88" width="216" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="552" y="107" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Shard 2 · 33% Load ✓</text>
                  <text x="552" y="122" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">u_102, u_517, u_910…</text>

                  <rect x="444" y="142" width="216" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="552" y="161" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Shard 3 · 33% Load ✓</text>
                  <text x="552" y="176" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">u_103, u_624, u_775…</text>

                  <rect x="64" y="206" width="552" height="42" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="340" y="224" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">
                    Hash Sharding: Smooth write spread ✓ · Point lookups hit 1 shard in O(1)
                  </text>
                  <text x="340" y="239" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Trade-off: Range queries (WHERE age BETWEEN 20 AND 30) must scatter-gather all shards
                  </text>
                </>
              )}

              {/* STEP 4: HOT SHARD */}
              {idx === 4 && (
                <>
                  <path d="M 186 100 L 254 54" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 4" fill="none" />
                  <path d="M 186 100 L 254 146" stroke="#a8402f" strokeWidth="3.2" fill="none" />

                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 186 100 L 254 146" />
                  </circle>
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.55s" path="M 186 100 L 254 146" />
                  </circle>

                  {/* Celebrity Traffic */}
                  <rect x="20" y="44" width="166" height="114" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="103" y="76" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Celebrity Spike</text>
                  <text x="103" y="96" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">user_id = @taylor</text>
                  <text x="103" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">500k likes/sec on 1 key!</text>
                  <text x="103" y="136" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Even Hash sends all to 1 shard</text>

                  {/* Shard 1 Calm */}
                  <rect x="254" y="26" width="166" height="58" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="337" y="50" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Shard 1 · CPU 12%</text>
                  <text x="337" y="68" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Normal users · Calm ✓</text>

                  {/* Shard 2 Overloaded */}
                  <rect x="254" y="102" width="166" height="72" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <text x="337" y="128" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#a8402f">Shard 2 · CPU 99% 🔥</text>
                  <text x="337" y="146" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">All @taylor traffic lands here</text>
                  <text x="337" y="162" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Timeouts &amp; P99 spikes!</text>

                  {/* Right: Key Salting Fix */}
                  <rect x="440" y="26" width="220" height="148" rx="14" fill="#f5fbf0" stroke="#244019" strokeWidth="1.8" />
                  <text x="550" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Fix: Key Salting ✓</text>
                  <text x="550" y="68" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Append random suffix _0.._9:</text>
                  <rect x="456" y="78" width="188" height="24" rx="8" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="550" y="94" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">@taylor_0 → Shard 1</text>
                  <rect x="456" y="108" width="188" height="24" rx="8" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="550" y="124" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">@taylor_1 → Shard 2</text>
                  <rect x="456" y="138" width="188" height="24" rx="8" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="550" y="154" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">@taylor_2 → Shard 3</text>

                  <rect x="64" y="196" width="552" height="58" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Salting spreads hot writes across 10 shards — reads merge the 10 buckets + cache!
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">
                    Alternative for B2B SaaS: isolate giant enterprise tenants onto dedicated shards via Directory Lookup
                  </text>
                </>
              )}

              {/* STEPS 5–7: 3 SHARDING STRATEGIES */}
              {idx >= 5 && (
                <>
                  {/* Card 1: Range-Based */}
                  <g opacity={idx === 5 ? 1 : 0.38} style={{ cursor: "pointer" }} onClick={() => pick(5)}>
                    <rect x="18" y="20" width="206" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 5 ? "2.6" : "1.7"} />
                    <text x="121" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">1/3 · Range-Based</text>
                    <text x="121" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">A–H · I–P · Q–Z or Dates</text>
                    {[
                      "Fast range scans ✓",
                      "Easy archive/drop old",
                      "Dynamic split on growth",
                      "⚠ Latest range hotspot",
                      "HBase · CockroachDB",
                      "Great for time-series",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="30" y={72 + ri * 28} width="182" height="22" rx="8" fill={row.startsWith("⚠") ? "#fce0dc" : "#fff"} stroke={row.startsWith("⚠") ? "#e09a8e" : "#9bbbe8"} strokeWidth="1.2" />
                        <text x="121" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={row.startsWith("⚠") ? "#a8402f" : "#1e3568"}>{row}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 2: Hash-Based */}
                  <g opacity={idx === 6 ? 1 : 0.38} style={{ cursor: "pointer" }} onClick={() => pick(6)}>
                    <rect x="237" y="20" width="206" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 6 ? "2.6" : "1.7"} />
                    <text x="340" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">2/3 · Hash-Based</text>
                    <text x="340" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Consistent Hashing Ring</text>
                    {[
                      "Uniform write spread ✓",
                      "Virtual nodes balance",
                      "Add shard moves ~1/N",
                      "⚠ Slow range queries",
                      "Cassandra · DynamoDB",
                      "Best for user_id lookups",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="249" y={72 + ri * 28} width="182" height="22" rx="8" fill={row.startsWith("⚠") ? "#fff3d6" : "#fff"} stroke={row.startsWith("⚠") ? "#e2c179" : "#9ec57f"} strokeWidth="1.2" />
                        <text x="340" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={row.startsWith("⚠") ? "#6b4910" : "#244019"}>{row}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 3: Geo / Directory */}
                  <g opacity={idx === 7 ? 1 : 0.38} style={{ cursor: "pointer" }} onClick={() => pick(7)}>
                    <rect x="456" y="20" width="206" height="232" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 7 ? "2.6" : "1.7"} />
                    <text x="559" y="44" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">3/3 · Geo / Directory</text>
                    <text x="559" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Lookup Table (Key → Shard)</text>
                    {[
                      "Pin EU data in EU (GDPR)",
                      "Move VIP tenant anytime",
                      "Flexible custom rules ✓",
                      "⚠ Cache lookup service",
                      "Vitess · Citus · Slack",
                      "Best for B2B SaaS / Geo",
                    ].map((row, ri) => (
                      <g key={row}>
                        <rect x="468" y={72 + ri * 28} width="182" height="22" rx="8" fill={row.startsWith("⚠") ? "#fde9ef" : "#fff"} stroke={row.startsWith("⚠") ? "#e3a8bc" : "#e2c179"} strokeWidth="1.2" />
                        <text x="559" y={87 + ri * 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={row.startsWith("⚠") ? "#7b2541" : "#6b4910"}>{row}</text>
                      </g>
                    ))}
                  </g>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sharding steps">
                {SHARD_STEPS.slice(0, 6).map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={i === 5 ? idx >= 5 : idx === i}
                    onClick={() => pick(i)}
                  >
                    {i === 5 ? "6 · Strategies" : st.pill}
                  </button>
                ))}
              </div>
              {idx >= 5 && (
                <div className={s.pillRowSingle} role="group" aria-label="Sharding strategy variants" style={{ marginTop: 2 }}>
                  {[
                    { i: 5, label: "1/3 · Range-Based" },
                    { i: 6, label: "2/3 · Hash-Based" },
                    { i: 7, label: "3/3 · Geo / Directory" },
                  ].map((sub) => (
                    <button
                      key={sub.i}
                      type="button"
                      className={s.pillCompact}
                      aria-pressed={idx === sub.i}
                      onClick={() => pick(sub.i)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Shard Router / Hash</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Range Shards</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Balanced / Salted</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Hot Shard Skew</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SHARD_STEPS.map((st, i) => (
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
 * 4. STEP 4 — PUTTING BOTH TOGETHER & REAL-WORLD GOTCHAS (moments: 3)
 * ========================================================================== */

const TOGETHER_STEPS = [
  {
    pill: "1 · Combining Both",
    state: "Shard + Replica",
    tone: "ok" as const,
    note: "Production clusters combine BOTH: Sharding splits data into N independent slices for write and disk scale, and each Shard runs its own Primary + Read Replicas (replica set) so losing any single machine never loses that shard's data.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "2 · Cross-Shard Joins",
    state: "Scatter-Gather ⚠",
    tone: "bad" as const,
    note: "Joining tables across shards forces a Scatter-Gather fan-out: the Router queries every shard in parallel and merges results in memory (slow P99 tail latency!). Avoid by co-locating child rows under the same Shard Key (e.g., orders + order_items both sharded by user_id) or denormalizing.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "3 · Rebalancing",
    state: "Consistent Hash",
    tone: "info" as const,
    note: "Naive modulo (hash(key) % N) breaks when N changes from 3 to 4 — nearly 75% of keys must migrate! Use Consistent Hashing with virtual nodes or fixed logical shards (e.g., 1,024 virtual shards mapped to physical nodes) so adding a node moves only ~1/N of data with zero downtime.",
    anchor: { x: 340, y: 20 },
  },
] as const;

export function ReplShardTogetherScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TOGETHER_STEPS.length - 1);
  const step = TOGETHER_STEPS[idx];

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
      ? "Production Gold Standard: Sharded + Replicated"
      : idx === 1
        ? "Cross-Shard JOINs: Scatter-Gather Cost"
        : "Online Rebalancing Without Downtime";

  const stageBadgeText =
    idx === 0 ? "Each Shard = Leader + Replicas" : idx === 1 ? "Avoid Fan-Out" : "Move ~1/N Keys";

  const stageBadgeTone = idx === 0 ? "server" : idx === 1 ? "bad" : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Real large-scale DBs (Databases) run Sharding and Replication together — learn how each shard gets its own replicas, why cross-shard JOINs hurt P99 latency, and how Consistent Hashing rebalances clusters safely.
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
              See all 3 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Combining Sharding and Replication, cross-shard join scatter-gather cost, and consistent hashing rebalancing">
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: COMBINING BOTH */}
              {idx === 0 && (
                <>
                  {/* Router wires to 3 Shard Replica Sets */}
                  <path d="M 340 62 L 122 96" stroke="#1e3568" strokeWidth="2.1" fill="none" />
                  <path d="M 340 62 L 340 96" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 340 62 L 558 96" stroke="#7c3f11" strokeWidth="2.1" fill="none" />

                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 340 62 L 122 96" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 340 62 L 340 96" />
                  </circle>
                  <circle r="4" fill="#7c3f11" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.2s" path="M 340 62 L 558 96" />
                  </circle>

                  {/* Top Router */}
                  <rect x="200" y="20" width="280" height="42" rx="13" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7b2541">
                    Query Router (Shard Key → Replica Set)
                  </text>

                  {/* 3 Shard Replica Sets */}
                  {[
                    { x: 20, title: "Shard A (0–33%)", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 238, title: "Shard B (34–66%)", fill: "#e2f2d7", stroke: "#244019" },
                    { x: 456, title: "Shard C (67–100%)", fill: "#fee6cc", stroke: "#7c3f11" },
                  ].map((sh) => (
                    <g key={sh.title}>
                      <rect x={sh.x} y="96" width="204" height="154" rx="15" fill={sh.fill} stroke={sh.stroke} strokeWidth="1.8" />
                      <text x={sh.x + 102} y="118" textAnchor="middle" fontSize="11" fontWeight="800" fill={sh.stroke}>{sh.title}</text>
                      {/* Primary */}
                      <rect x={sh.x + 16} y="128" width="172" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                      <text x={sh.x + 102} y="146" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Primary (Leader)</text>
                      <text x={sh.x + 102} y="159" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">Handles shard writes</text>
                      {/* WAL arrow */}
                      <text x={sh.x + 102} y="177" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={sh.stroke}>↓ WAL Sync ↓</text>
                      {/* Replicas */}
                      <rect x={sh.x + 16} y="184" width="82" height="50" rx="9" fill="#fff" stroke={sh.stroke} strokeWidth="1.3" />
                      <text x={sh.x + 57} y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={sh.stroke}>Replica 1</text>
                      <text x={sh.x + 57} y="222" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">Reads ✓</text>

                      <rect x={sh.x + 106} y="184" width="82" height="50" rx="9" fill="#fff" stroke={sh.stroke} strokeWidth="1.3" />
                      <text x={sh.x + 147} y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={sh.stroke}>Replica 2</text>
                      <text x={sh.x + 147} y="222" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">Failover ✓</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 1: CROSS-SHARD JOINS */}
              {idx === 1 && (
                <>
                  {/* Fan-out wires */}
                  <path d="M 192 98 L 284 48" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 192 98 L 284 98" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 192 98 L 284 148" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 434 48 L 494 98" stroke="#a8402f" strokeWidth="2" fill="none" />
                  <path d="M 434 98 L 494 98" stroke="#a8402f" strokeWidth="2" fill="none" />
                  <path d="M 434 148 L 494 98" stroke="#a8402f" strokeWidth="2" fill="none" />

                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 192 98 L 284 48" />
                  </circle>
                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 192 98 L 284 98" />
                  </circle>
                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 192 98 L 284 148" />
                  </circle>

                  {/* Query Box */}
                  <rect x="20" y="48" width="172" height="100" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="106" y="78" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Cross-Shard JOIN</text>
                  <text x="106" y="98" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">SELECT * FROM orders</text>
                  <text x="106" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">JOIN users ON …</text>
                  <text x="106" y="134" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#a8402f">Must hit ALL shards!</text>

                  {/* 3 Shards */}
                  <rect x="284" y="28" width="150" height="38" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="359" y="51" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Shard 1 · 12 ms</text>

                  <rect x="284" y="79" width="150" height="38" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="359" y="102" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Shard 2 · 15 ms</text>

                  <rect x="284" y="130" width="150" height="38" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="359" y="153" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Shard 3 · 180 ms 🐢</text>

                  {/* Coordinator Merge */}
                  <rect x="494" y="52" width="166" height="92" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="577" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">App / Proxy Merge</text>
                  <text x="577" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Waits for slowest shard</text>
                  <text x="577" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Total = 180 ms+ ✕</text>

                  {/* Bottom Fix Strip */}
                  <rect x="20" y="186" width="640" height="68" rx="14" fill="#f5fbf0" stroke="#244019" strokeWidth="1.7" />
                  <text x="340" y="208" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">
                    3 Proven Fixes for Cross-Shard JOINs:
                  </text>
                  <text x="340" y="227" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">
                    1. Co-locate related tables by the SAME Shard Key (orders + items both sharded by user_id)
                  </text>
                  <text x="340" y="244" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    2. Denormalize read snapshots (store user_name on order row) · 3. Use CDC to an OLAP warehouse for analytics
                  </text>
                </>
              )}

              {/* STEP 2: REBALANCING */}
              {idx === 2 && (
                <>
                  {/* Left: Naive Modulo Bad */}
                  <rect x="20" y="20" width="298" height="156" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="169" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">✕ Naive Modulo: hash(k) % N</text>
                  <text x="169" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Scale from 3 shards → 4 shards:</text>
                  <rect x="40" y="78" width="258" height="32" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="169" y="98" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">~75% of all keys change shard! 🔥</text>
                  <text x="169" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Massive data copy storm saturates</text>
                  <text x="169" y="148" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">network &amp; disk during peak traffic</text>

                  {/* Right: Consistent Hashing / Virtual Shards Good */}
                  <rect x="342" y="20" width="318" height="156" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="501" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">✓ Consistent Hashing / Virtual Shards</text>
                  <text x="501" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Add 4th node to 3-node cluster:</text>
                  <rect x="362" y="78" width="278" height="32" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="501" y="98" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Only ~25% (1/N) of keys move ✓</text>
                  <text x="501" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Or pre-create 1,024 logical shards &amp;</text>
                  <text x="501" y="148" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">reassign buckets online with zero downtime</text>

                  {/* Bottom zero-downtime migration pipeline */}
                  <rect x="20" y="192" width="640" height="58" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="340" y="213" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">
                    Zero-Downtime Shard Split Flow:
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">
                    1. Dual-Write / CDC copy to new shard → 2. Verify checksum → 3. Atomic Router cutover → 4. Drop old slice
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Combining and gotchas steps">
                {TOGETHER_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Shard Primary</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Replicas / Consistent Hash</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Scatter-Gather / Modulo Storm</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TOGETHER_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT ARCHITECTURE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "blog",
    title: "1 · Read-Heavy Blog",
    signal: "98% reads, 2% writes, 150 GB total data — needs fast global page loads",
    winner: "repl" as const,
    winnerTone: "client" as const,
    winnerLabel: "Replication Only",
    winnerTools: "1 Primary + 3 Async Read Replicas",
    why: "At 150 GB and 2% writes, one Primary easily handles every write while 3 Read Replicas + a CDN (Content Delivery Network) absorb 98% of reads with zero sharding complexity.",
    switchLater: "Switch to Sharding only if total dataset grows past ~3–4 TB or write CPU stays above 70% after caching and indexing.",
    replNote: "Winner! Simple SQL JOINs + 10× read scale ✓",
    shardNote: "Overkill: breaks simple JOINs for tiny 150 GB data",
    bothNote: "Unnecessary ops overhead at this size",
  },
  {
    id: "orders",
    title: "2 · 10 TB Orders Table",
    signal: "Massive write volume + 10 TB history — single disk and Primary CPU maxed out",
    winner: "both" as const,
    winnerTone: "db" as const,
    winnerLabel: "Hash Shard + Replicas",
    winnerTools: "Sharded by customer_id · Leader + 2 Replicas/Shard",
    why: "10 TB exceeds one comfortable box. Hash-sharding by customer_id keeps each customer's order history on 1 shard (no scatter-gather!) while each shard's replica set guarantees zero data loss.",
    switchLater: "Add Range sub-partitioning by year inside each shard so old 5-year archives can be dropped cleanly to cold storage.",
    replNote: "Fails: every replica still holds 10 TB + 100% writes!",
    shardNote: "Risky alone: losing 1 shard loses 1/N of all orders",
    bothNote: "Winner! Scales 10 TB writes + survives node crashes ✓",
  },
  {
    id: "social",
    title: "3 · Global Social App",
    signal: "Billions of posts, celebrity traffic spikes, low-latency feeds in US, EU & Asia",
    winner: "both" as const,
    winnerTone: "server" as const,
    winnerLabel: "Sharded + Multi-Region",
    winnerTools: "Consistent Hash + Key Salting + Regional Replicas",
    why: "Needs Sharding for massive write throughput, Key Salting to prevent celebrity Hot Shards, and multi-region Replicas (or Multi-Leader/Leaderless) so global users get sub-20 ms feed loads.",
    switchLater: "Introduce a dedicated Fan-Out cache (Redis) for celebrity accounts so hot reads never even touch the sharded database.",
    replNote: "Cannot absorb millions of global writes/sec",
    shardNote: "Single-region shards feel slow across oceans",
    bothNote: "Winner! Global speed + salted hot-key protection ✓",
  },
  {
    id: "saas",
    title: "4 · Multi-Tenant SaaS",
    signal: "5,000 small startups + 10 giant Fortune-500 enterprises + EU GDPR residency",
    winner: "dir" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Directory / Geo Shard",
    winnerTools: "tenant_id Lookup Map + Dedicated VIP Shards",
    why: "A Directory (Lookup) shard map packs 5,000 small tenants onto shared shards, isolates noisy Fortune-500 tenants onto dedicated shards, and pins EU tenants to Frankfurt shards for GDPR compliance.",
    switchLater: "Cache the tenant_id → shard_id directory in memory at every API gateway so routing adds <1 ms with zero database hops.",
    replNote: "Noisy enterprise tenant slows down all 5,000 startups",
    shardNote: "Pure Hash mixes EU & US data and cannot isolate VIPs",
    bothNote: "Winner! Directory map + replica sets per shard ✓",
  },
] as const;

export function ReplShardChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "repl",
      label: "Replication Only (Primary + Replicas)",
      icon: "/icons/replication/leader-crown.jpg",
      y: 18,
      note: c.replNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "repl",
    },
    {
      key: "shard",
      label: "Pure Sharding (No Replicas)",
      icon: "/icons/replication/shard-buckets.jpg",
      y: 74,
      note: c.shardNote,
      path: "M 164 91 L 326 91",
      isWin: false,
    },
    {
      key: "both",
      label: c.winner === "dir" ? "Directory / Geo Shards + Replicas" : "Sharding + Replication Together",
      icon: "/icons/replication/replica-sync.jpg",
      y: 130,
      note: c.bothNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "both" || c.winner === "dir",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world interview workloads to the right scaling strategy — know when Replication alone is enough, when to add Hash Sharding, and when to use Directory/Geo sharding.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning Replication and Sharding architecture for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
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

          {/* Right comparison lanes */}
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
              <text x="382" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>→ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the Scaling DB Hub: Start with a single Primary + Read Replicas (Replication) to scale reads and survive crashes via WAL (Write-Ahead Log) streaming; add Sharding only when disk or write QPS outgrows one box — and give every shard its own replica set.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Lag Fix",
    say: "Point at Branch 1 (Replication & Lag): To stop users from seeing stale data right after editing, use Read-Your-Own-Writes routing (pin the author's reads to Primary for ~5 seconds) or pass an LSN (Log Sequence Number) watermark token so the Replica waits until caught up.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Hot Shard",
    say: "Point at Branch 2 (Sharding & Hot Keys): Even Hash Sharding fails when one celebrity key receives 60% of writes. Fix by Key Salting (append random suffix _0.._9 to spread writes across 10 shards), caching hot reads in Redis, or isolating giant B2B tenants on dedicated shards.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Shard Key",
    say: "Point at Branch 2 (Shard Key Choice): Pick a Shard Key with high cardinality, even access distribution, and alignment with your top query pattern (e.g., user_id for orders, tenant_id for B2B SaaS) so 95% of queries hit 1 shard instead of scatter-gather.",
    anchor: { x: 506, y: 168 },
  },
  {
    label: "Q4 · Cross-Shard TX",
    say: "Point at Branch 3 (Production Gotchas): Cross-shard ACID transactions require slow 2PC (Two-Phase Commit) locks. First co-locate related rows under the same Shard Key; when true cross-shard workflows are unavoidable, use the Saga pattern with compensating actions and an Outbox table.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you fix Replication Lag after a user writes?",
    a: "Route the user's own reads to the Primary for ~5 seconds (Read-Your-Own-Writes) or pass an LSN (Log Sequence Number) token to the Replica.",
  },
  {
    tab: 2,
    q: "Q2 · What if one celebrity key creates a Hot Shard?",
    a: "Use Key Salting (append _0.._9) to split hot writes across multiple shards, cache hot reads in Redis, or isolate VIP tenants via Directory sharding.",
  },
  {
    tab: 3,
    q: "Q3 · How do you choose a good Shard Key?",
    a: "Look for high cardinality, uniform write spread, and query locality — e.g., user_id or tenant_id — so queries hit 1 shard with zero scatter-gather.",
  },
  {
    tab: 4,
    q: "Q4 · How do you handle Cross-Shard Transactions?",
    a: "Avoid them by co-locating parent/child rows on the same Shard Key; if required, prefer asynchronous Sagas + Outbox over blocking 2PC (Two-Phase Commit).",
  },
] as const;

const PITCH_30S =
  "When scaling a database, I separate read/availability scaling from write/storage scaling. First, I add Replication: a Primary streams its WAL (Write-Ahead Log) to Read Replicas — synchronous for zero data loss (RPO = 0) or asynchronous for ~2 ms writes, fixing stale reads with Read-Your-Own-Writes routing or LSN (Log Sequence Number) tokens. Once storage or write throughput outgrows one machine, I add Sharding with a high-cardinality, query-aligned Shard Key like user_id or tenant_id on a Consistent Hashing ring (or Directory map for GDPR/B2B isolation), while keeping a Primary + Replicas inside every shard. Finally, I mitigate celebrity Hot Shards with Key Salting and avoid cross-shard scatter-gather JOINs or 2PC (Two-Phase Commit) by co-locating related data or using Sagas.";

const MEMORY_PILLS = [
  "Replication = Scale Reads + Failover",
  "Sharding = Scale Writes + Storage",
  "Sync (RPO=0) vs Async (~2 ms + Lag)",
  "Fix Lag = Read-Your-Own-Writes / LSN",
  "Fix Hot Shard = Key Salting (_0.._9)",
  "Production = Shards × Replica Sets",
];

export function ReplShardInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showRepl = idx === 0 || idx === 1;
  const showShard = idx === 0 || idx === 2 || idx === 3;
  const showTogether = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Scaling DB (Database) to Replication &amp; Lag, Sharding &amp; Hot Keys, and Production Combo (Replica Sets + Sagas).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Scaling DB to Replication and Lag, Sharding and Hot Keys, and Cross-Shard Production Patterns">
          {/* Outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Scaling DB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Scaling DB</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Reads + Writes + TB</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showRepl ? "#1e3568" : "#d6cfc4"} strokeWidth={showRepl ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showShard ? "#4f3285" : "#d6cfc4"} strokeWidth={showShard ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showTogether ? "#244019" : "#d6cfc4"} strokeWidth={showTogether ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets BEFORE boxes */}
          {showRepl && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showShard && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showTogether && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Branch 1: Replication & Lag */}
          <g opacity={showRepl ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/replication/leader-crown.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Replication &amp; Lag</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">WAL Sync/Async · Read-Your-Writes</text>
          </g>

          {/* Branch 2: Sharding & Hot Keys */}
          <g opacity={showShard ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 2 || idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/replication/shard-buckets.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#4f3285">2 · Sharding &amp; Hot Keys</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Consistent Hash · Key Salting (_0.._9)</text>
          </g>

          {/* Branch 3: Production Combo & Sagas */}
          <g opacity={showTogether ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/replication/replica-sync.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#244019">3 · Combo &amp; Cross-Shard TX</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">Shard × Replica Set · Co-locate / Saga</text>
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
          <small>Step 1 · Replicate First</small>
          <span>Add Read Replicas for read QPS and failover before touching sharding.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick Shard Key</small>
          <span>Shard on high-cardinality user_id or tenant_id using Consistent Hashing or Directory.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Guard Edge Cases</small>
          <span>Salt hot celebrity keys, co-locate JOINs, and replicate every shard.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I scale reads and failover first with Primary-Replica Replication and Read-Your-Own-Writes routing. When writes or storage outgrow one node, I shard by a query-aligned key using Consistent Hashing, keep a replica set per shard, and salt any hot celebrity keys.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will shard on day one using hash(id) % 4 and run cross-shard SQL JOINs with 2PC on every request.&rdquo;
        </div>
      </div>
    </div>
  );
}
