"use client";

/*
 * Bespoke white-stage visual scenes for Distributed SQL (NewSQL):
 *   1. NewSqlPillarsScene      (Step 1, moments: 3) — 3 pillars side-by-side + dynamic At a glance 4-pointer card & mini SVG
 *   2. NewSqlArchitectureScene (Step 2, moments: 8) — Client → SQL proxy → Range splits → Raft writes → 3-step Cross-Node 2PC
 *   3. NewSqlClocksScene       (Step 3, moments: 6) — Clock drift, TrueTime, HLC, Follower reads, Geo-partition, Isolation
 *   4. NewSqlDbsScene          (Step 4, moments: 4) — 2x2 Next-synced spotlight grid: Spanner, CockroachDB, TiDB, YugabyteDB
 *   5. NewSqlChooseScene       (Step 5, moments: 4) — 4 real-world scenarios + animated winning architecture lane
 *   6. NewSqlInterviewScene    (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch + memory pills
 */

import { useState } from "react";
import s from "./NewSqlScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE PILLARS OF DISTRIBUTED SQL (moments: 3)
 * ========================================================================== */

const NEWSQL_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Sharded SQL",
    icon: "/icons/newsql/sql-globe.jpg",
    badge: "1 of 3",
    meta: "Auto-splits tables into sorted key ranges across servers while keeping standard SQL joins & indexes",
    heading: "Sharded SQL (Structured Query Language) — At a glance",
    tag: "Horizontal Scale · Auto-Split",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A giant encyclopedia split into A-F, G-M, and N-Z volumes on separate desks — the librarian routes your question automatically.",
      },
      {
        label: "How it scales",
        text: "Tables divide into 64 MB (megabyte) sorted key ranges (tablets) that split and rebalance automatically as traffic grows.",
      },
      {
        label: "Developer experience",
        text: "Your app speaks normal PostgreSQL or MySQL queries — no hand-coded shard routing or manual re-sharding scripts.",
      },
      {
        label: "Under the hood",
        text: "A stateless SQL (Structured Query Language) layer parses queries and fans out key-value reads/writes to the exact range owners.",
      },
    ],
    pro: "Grow from 3 nodes to 300 nodes by adding commodity servers — zero manual shard math in application code.",
    con: "Cross-shard joins and scatter-gather scans still cost network hops, so schema design and primary keys still matter.",
  },
  {
    id: "server" as const,
    title: "2 · Consensus Replication",
    icon: "/icons/newsql/raft-vote.jpg",
    badge: "2 of 3",
    meta: "Each range replicates via Raft or Paxos majority quorum so a dead node never loses committed data",
    heading: "Consensus Replication (Raft / Paxos) — At a glance",
    tag: "Zero Data Loss · Auto-Failover",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A 3-judge panel votes on every write: once 2 of 3 sign the ledger, the decision is final even if the 3rd judge leaves.",
      },
      {
        label: "Majority quorum",
        text: "Every range has 3 or 5 replicas in a Raft or Paxos group; a write commits only after a majority (2 of 3) persists it.",
      },
      {
        label: "Self-healing failover",
        text: "If the range leader crashes, followers elect a new leader in ~1-3 seconds with RPO (Recovery Point Objective) = 0.",
      },
      {
        label: "Split-brain safety",
        text: "An isolated minority cannot form a majority quorum, preventing two leaders from accepting conflicting writes.",
      },
    ],
    pro: "Survives single-node, rack, or full Availability Zone outages automatically with zero lost committed transactions.",
    con: "Every write pays at least one consensus RTT (Round-Trip Time) to a majority of replicas before replying to the client.",
  },
  {
    id: "db" as const,
    title: "3 · Global Transactions",
    icon: "/icons/newsql/hybrid-clock.jpg",
    badge: "3 of 3",
    meta: "Combines 2PC (Two-Phase Commit) with synchronized clocks to keep multi-shard ACID transactions atomic",
    heading: "Global ACID Transactions — At a glance",
    tag: "Strict ACID · Multi-Shard",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Two bank tellers in different cities stamp transfers with synced atomic watches so money never vanishes or duplicates mid-flight.",
      },
      {
        label: "Atomic across shards",
        text: "Uses 2PC (Two-Phase Commit) layered over Raft groups so debiting Shard A and crediting Shard B either both commit or both abort.",
      },
      {
        label: "Global ordering",
        text: "TrueTime (GPS + atomic clocks) or HLC (Hybrid Logical Clock) assigns timestamps so readers always see a consistent global snapshot.",
      },
      {
        label: "Strong isolation",
        text: "Provides Serializable or External Consistency using MVCC (Multi-Version Concurrency Control) without manual app-level locks.",
      },
    ],
    pro: "Full ACID (Atomicity, Consistency, Isolation, Durability) across rows, tables, and continents — just like one giant PostgreSQL box.",
    con: "Cross-region multi-shard writes wait on both Raft quorum and 2PC coordination (~50-150 ms / milliseconds).",
  },
] as const;

export function NewSqlPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), NEWSQL_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = NEWSQL_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how Distributed SQL (Structured Query Language) combines horizontal auto-sharding, Raft/Paxos consensus replication, and global ACID (Atomicity, Consistency, Isolation, Durability) transactions into one logical database.
        </span>
      </div>

      <div className={s.grid3}>
        {NEWSQL_PILLARS.map((p, i) => {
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

        {/* High-level animated overview SVG synced to active pillar */}
        <div className={s.miniSvgFrame}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="High-level Sharded SQL diagram routing a SQL query into three sorted key ranges">
              {/* Wires painted BEFORE dots and boxes */}
              <path d="M 142 58 L 210 58" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 58 L 430 24" stroke="#1e3568" strokeWidth="2" fill="none" />
              <path d="M 358 58 L 430 58" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 358 58 L 430 92" stroke="#4f3285" strokeWidth="2" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle className={s.motionDot} r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 142 58 L 210 58" />
              </circle>
              <circle className={s.motionDot} r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.5s" path="M 358 58 L 430 24" />
              </circle>
              <circle className={s.motionDot} r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 358 58 L 430 58" />
              </circle>
              <circle className={s.motionDot} r="3.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.4s" path="M 358 58 L 430 92" />
              </circle>

              <rect x="16" y="26" width="126" height="64" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="79" y="54" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">SQL Client</text>
              <text x="79" y="71" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">SELECT * WHERE id</text>

              <rect x="210" y="26" width="148" height="64" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
              <text x="284" y="53" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2622">Stateless SQL</text>
              <text x="284" y="70" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Auto-routes ranges</text>

              <rect x="430" y="8" width="234" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
              <text x="547" y="27" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">Range 1 · Keys A-F (Node 1)</text>

              <rect x="430" y="43" width="234" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
              <text x="547" y="62" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Range 2 · Keys G-M (Node 2)</text>

              <rect x="430" y="78" width="234" height="30" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
              <text x="547" y="97" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">Range 3 · Keys N-Z (Node 3)</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="High-level Consensus Replication diagram showing a Raft Leader replicating to 2 of 3 voters for majority quorum">
              <path d="M 192 58 L 284 28" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 192 58 L 284 88" stroke="#b7852b" strokeWidth="1.9" strokeDasharray="5 4" fill="none" />
              <path d="M 454 28 L 510 58" stroke="#244019" strokeWidth="2.1" fill="none" />

              <circle className={s.motionDot} r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 192 58 L 284 28" />
              </circle>
              <circle className={s.motionDot} r="3.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.8s" path="M 192 58 L 284 88" />
              </circle>
              <circle className={s.motionDot} r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 454 28 L 510 58" />
              </circle>

              <rect x="16" y="24" width="176" height="68" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="104" y="53" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Raft Leader (US-E)</text>
              <text x="104" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Appends log entry #42</text>

              <rect x="284" y="10" width="170" height="38" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="369" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Follower 1 (US-W) ✓</text>
              <text x="369" y="42" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">ACK → 2 of 3 Quorum!</text>

              <rect x="284" y="66" width="170" height="38" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
              <text x="369" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Follower 2 (EU-W)</text>
              <text x="369" y="98" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Catches up async</text>

              <rect x="510" y="24" width="154" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="587" y="53" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Committed ✓</text>
              <text x="587" y="71" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">RPO = 0 · Survives crash</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="High-level Global Transactions diagram coordinating Two-Phase Commit across Shard A and Shard B with synchronized timestamps">
              <path d="M 192 58 L 284 28" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 192 58 L 284 88" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 454 28 L 510 58" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 454 88 L 510 58" stroke="#244019" strokeWidth="2" fill="none" />

              <circle className={s.motionDot} r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 192 58 L 284 28" />
              </circle>
              <circle className={s.motionDot} r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 192 58 L 284 88" />
              </circle>
              <circle className={s.motionDot} r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 454 28 L 510 58" />
              </circle>

              <rect x="16" y="22" width="176" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="104" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">TX Coordinator</text>
              <text x="104" y="65" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">2PC + Synced Clock</text>
              <text x="104" y="81" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#4f3285">ts = 10:00:01.042</text>

              <rect x="284" y="10" width="170" height="38" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="369" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Shard A · Alice -$50</text>
              <text x="369" y="42" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Prepared via Raft ✓</text>

              <rect x="284" y="66" width="170" height="38" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="369" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Shard B · Bob +$50</text>
              <text x="369" y="98" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Prepared via Raft ✓</text>

              <rect x="510" y="22" width="154" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="587" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Atomic Commit ✓</text>
              <text x="587" y="68" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Both shards flip</text>
              <text x="587" y="82" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">at one global timestamp</text>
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
 * 2. STEP 2 — DISTRIBUTED SQL ARCHITECTURE & CROSS-NODE TX (moments: 8)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · What",
    state: "SQL + NoSQL scale",
    tone: "info" as const,
    note: "Distributed SQL (NewSQL) bridges two worlds: it gives you full SQL (Structured Query Language) schemas, joins, and ACID (Atomicity, Consistency, Isolation, Durability) transactions while automatically sharding and replicating across many commodity servers like NoSQL.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Outgrowing 1 box",
    tone: "warn" as const,
    note: "A single PostgreSQL server hits CPU, disk, and write-throughput ceilings — and manual sharding breaks cross-shard joins and ACID transactions. Distributed SQL shines when you need global writes, automatic failover, and strict financial or SaaS correctness.",
    anchor: { x: 470, y: 18 },
  },
  {
    pill: "3 · SQL Layer",
    state: "Stateless query proxy",
    tone: "info" as const,
    note: "Clients connect to any stateless SQL (Structured Query Language) gateway node. It parses SQL, optimizes the query plan, and translates rows into sorted key-value operations — if one gateway dies, traffic shifts to another instantly.",
    anchor: { x: 256, y: 28 },
  },
  {
    pill: "4 · Range Split",
    state: "64 MB sorted shards",
    tone: "db" as const,
    note: "Data lives in sorted key ranges (often 64 MB / megabyte chunks). When Range 1 (A-M) grows too large or gets hot, the cluster splits it automatically into A-F and G-M and moves the new half to a quieter node.",
    anchor: { x: 520, y: 28 },
  },
  {
    pill: "5 · Raft Write",
    state: "2-of-3 quorum log",
    tone: "ok" as const,
    note: "Every range is backed by its own Raft (or Paxos) replication group spread across 3 Availability Zones. A write hits the Range Leader, replicates to followers, and commits as soon as 2 of 3 persist the log entry.",
    anchor: { x: 520, y: 254 },
  },
  {
    pill: "6 · Cross-Node TX",
    state: "1/3 · 2PC Prepare",
    tone: "db" as const,
    note: "Cross-Node Transaction (1/3 · 2PC Prepare): To transfer $50 from Alice (Range 1) to Bob (Range 2), the Transaction Coordinator writes a PENDING transaction record and stages write intents on both Range 1 and Range 2 via Raft quorum.",
    anchor: { x: 256, y: 28 },
  },
  {
    pill: "6 · Cross-Node TX · Commit",
    state: "2/3 · Atomic Commit",
    tone: "ok" as const,
    note: "Cross-Node Transaction (2/3 · Atomic Commit): Once both shards report Prepared, the Coordinator flips the single transaction record from PENDING to COMMITTED via Raft. That single atomic flip makes both Alice's debit and Bob's credit final!",
    anchor: { x: 520, y: 28 },
  },
  {
    pill: "6 · Cross-Node TX · Read TS",
    state: "3/3 · Read Timestamp",
    tone: "info" as const,
    note: "Cross-Node Transaction (3/3 · Read Timestamp): After committing, the Coordinator asynchronously resolves intents. Any concurrent reader with a timestamp after commit sees both Alice -$50 and Bob +$50 together — never half a transfer!",
    anchor: { x: 340, y: 254 },
  },
] as const;

export function NewSqlArchitectureScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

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
      ? "Distributed SQL: Bridging SQL + NoSQL Scale"
      : idx === 1
        ? "Why Teams Adopt Distributed SQL"
        : idx <= 4
          ? "Client → SQL Proxy → Raft Range Shards"
          : "Cross-Node Transaction: 2PC Over Raft";

  const stageBadgeTone =
    idx === 0 || idx === 2 || idx === 7
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 3 || idx === 5
          ? "db"
          : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow a query end-to-end: from a stateless SQL (Structured Query Language) proxy, down to auto-splitting Raft range shards, all the way through a 3-phase cross-node 2PC (Two-Phase Commit) transaction.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {step.state}
            </span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Distributed SQL architecture diagram showing SQL proxy layer, automatic range splitting, Raft quorum replication, and 3-step cross-node Two-Phase Commit">
              {/* Dynamic outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: WHAT IS DISTRIBUTED SQL? */}
              {idx === 0 && (
                <>
                  {/* Connecting arrows painted BEFORE dots and boxes */}
                  <path d="M 218 96 L 266 96" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 462 96 L 414 96" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 340 156 L 340 198" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle className={s.motionDot} r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 218 96 L 266 96" />
                  </circle>
                  <circle className={s.motionDot} r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 462 96 L 414 96" />
                  </circle>
                  <circle className={s.motionDot} r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 340 156 L 340 198" />
                  </circle>

                  {/* Traditional SQL */}
                  <rect x="20" y="34" width="198" height="122" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="119" y="60" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Traditional SQL</text>
                  <text x="119" y="80" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">✓ Full ACID &amp; Joins</text>
                  <text x="119" y="98" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">✓ Foreign keys &amp; Indexes</text>
                  <rect x="36" y="114" width="166" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="119" y="132" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">✕ Vertical scale ceiling</text>

                  {/* Center Plus Bridge */}
                  <rect x="266" y="42" width="148" height="114" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <image href="/icons/newsql/sql-globe.jpg" x="312" y="49" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="122" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Distributed SQL</text>
                  <text x="340" y="139" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Best of both worlds ✓</text>

                  {/* Classic NoSQL */}
                  <rect x="462" y="34" width="198" height="122" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="561" y="60" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Classic NoSQL</text>
                  <text x="561" y="80" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">✓ Auto-sharded nodes</text>
                  <text x="561" y="98" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">✓ Multi-region uptime</text>
                  <rect x="478" y="114" width="166" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="561" y="132" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">✕ Eventual / no joins</text>

                  {/* Bottom result strip */}
                  <rect x="82" y="198" width="516" height="50" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="340" y="219" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    1 Logical SQL Database = Auto-Shards + Raft Quorum + Global ACID
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Looks like single-node PostgreSQL/MySQL · Scales horizontally like a cloud cluster
                  </text>
                </>
              )}

              {/* STEP 1: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 96 L 284 96" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <circle className={s.motionDot} r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 226 96 L 284 96" />
                  </circle>
                  <text x="255" y="84" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Outgrow</text>

                  {/* Left: Manual Sharding Pain */}
                  <rect x="20" y="24" width="206" height="148" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="123" y="49" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Manual Sharding Pain</text>
                  <rect x="36" y="62" width="174" height="26" rx="8" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="123" y="79" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7c271b">✕ Cross-shard JOINs break</text>
                  <rect x="36" y="96" width="174" height="26" rx="8" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="123" y="113" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7c271b">✕ Hand-rolled 2PC bugs</text>
                  <rect x="36" y="130" width="174" height="26" rx="8" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="123" y="147" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7c271b">✕ Painful resharding ops</text>

                  {/* Right: Where Distributed SQL Wins */}
                  <rect x="284" y="24" width="376" height="148" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="472" y="47" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">
                    Where Distributed SQL Shines ✓
                  </text>

                  <rect x="302" y="60" width="164" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="384" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Global FinTech</text>
                  <text x="384" y="94" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">Zero double-spend ledgers</text>

                  <rect x="478" y="60" width="164" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="560" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Multi-Region SaaS</text>
                  <text x="560" y="94" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">GDPR EU/US row pinning</text>

                  <rect x="302" y="114" width="164" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="384" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Inventory &amp; Orders</text>
                  <text x="384" y="148" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">High-write flash sales</text>

                  <rect x="478" y="114" width="164" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="560" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Zero-Downtime Core</text>
                  <text x="560" y="148" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">Survives full AZ outage</text>

                  {/* Bottom rule strip */}
                  <rect x="20" y="186" width="640" height="64" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="211" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">
                    Golden Rule: Start with 1 Managed PostgreSQL box until you hit write-scale or multi-region limits!
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">
                    Move to Distributed SQL when 1 primary cannot handle writes, failover must be automatic, or data spans continents.
                  </text>
                </>
              )}

              {/* STEPS 2..7: CLIENT → SQL PROXY → DISTRIBUTED RAFT RANGE SHARDS */}
              {idx >= 2 && (
                <>
                  {/* Wires painted BEFORE animated dots & boxes */}
                  <path d="M 128 124 L 182 124" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 332 104 L 392 70" stroke={idx === 4 ? "#cdbfab" : "#1e3568"} strokeWidth="2.3" fill="none" />
                  <path d="M 332 144 L 392 184" stroke={idx === 2 ? "#cdbfab" : "#4f3285"} strokeWidth="2.3" fill="none" />
                  {/* Raft replication wire inside Range 1 / Range 2 */}
                  {idx >= 4 && (
                    <>
                      <path d="M 526 70 L 570 70" stroke="#244019" strokeWidth="2.2" fill="none" />
                      <path d="M 526 184 L 570 184" stroke="#244019" strokeWidth="2.2" fill="none" />
                    </>
                  )}
                  {/* Range split indicator wire in step 3 */}
                  {idx === 3 && (
                    <path d="M 524 114 L 524 140" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  )}

                  {/* Animated packet dots painted BEFORE boxes & status pills */}
                  <circle className={s.motionDot} r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 128 124 L 182 124" />
                  </circle>
                  {(idx === 2 || idx === 3 || idx === 5 || idx === 6 || idx === 7) && (
                    <circle className={s.motionDot} r="4.1" fill={idx >= 5 ? "#4f3285" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 332 104 L 392 70" />
                    </circle>
                  )}
                  {(idx === 3 || idx >= 5) && (
                    <circle className={s.motionDot} r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 332 144 L 392 184" />
                    </circle>
                  )}
                  {idx >= 4 && (
                    <>
                      <circle className={s.motionDot} r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 526 70 L 570 70" />
                      </circle>
                      <circle className={s.motionDot} r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.9s" path="M 526 184 L 570 184" />
                      </circle>
                    </>
                  )}

                  {/* Column 1: Client App */}
                  <rect x="18" y="72" width="110" height="104" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <image href="/icons/newsql/sql-globe.jpg" x="45" y="80" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="73" y="150" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">App Client</text>
                  <text x="73" y="165" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">
                    {idx >= 5 ? "BEGIN; Transfer" : "SQL Query"}
                  </text>

                  {/* Column 2: Stateless SQL Proxy / TX Coordinator */}
                  <rect
                    x="182"
                    y="46"
                    width="150"
                    height="156"
                    rx="15"
                    fill={idx === 2 ? "#dfebf9" : idx >= 5 ? "#f2eaf9" : "#fff"}
                    stroke={idx === 2 ? "#1e3568" : idx >= 5 ? "#4f3285" : "#2a2622"}
                    strokeWidth={idx === 2 || idx === 5 ? "2.4" : "1.8"}
                  />
                  <text x="257" y="70" textAnchor="middle" fontSize="11.4" fontWeight="800" fill={idx >= 5 ? "#4f3285" : "#1e3568"}>
                    {idx >= 5 ? "SQL + TX Coord" : "SQL Proxy Layer"}
                  </text>
                  <text x="257" y="87" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                    {idx >= 5 ? "2PC + Synced Clock" : "Stateless · Any Node"}
                  </text>

                  {/* Internal box inside SQL Proxy */}
                  <rect x="196" y="98" width="122" height="44" rx="10" fill="#fff" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="257" y="116" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">
                    {idx === 2 ? "Parse & Plan SQL" : idx === 3 ? "Lookup Range Map" : idx === 4 ? "Route to Leader" : idx === 5 ? "TX Record: PENDING" : idx === 6 ? "TX Record: COMMIT ✓" : "Snapshot ts = 1042"}
                  </text>
                  <text x="257" y="132" textAnchor="middle" fontSize="8.3" fontWeight="700" fill={idx === 6 ? "#244019" : "#5b534a"}>
                    {idx === 5 ? "Stage write intents" : idx === 6 ? "Single atomic flip!" : idx === 7 ? "Consistent read view" : "SQL → Key-Value"}
                  </text>

                  <rect x="196" y="152" width="122" height="36" rx="10" fill={idx === 6 ? "#e2f2d7" : "#fff3d6"} stroke={idx === 6 ? "#244019" : "#b7852b"} strokeWidth="1.2" />
                  <text x="257" y="174" textAnchor="middle" fontSize="8.9" fontWeight="800" fill={idx === 6 ? "#244019" : "#6b4910"}>
                    {idx === 2 ? "No shard logic in app" : idx === 3 ? "64 MB auto-splits" : idx === 4 ? "Leader per range" : idx === 5 ? "Phase 1: Prepare" : idx === 6 ? "Phase 2: Committed" : "Resolve intents async"}
                  </text>

                  {/* Column 3: Top Range Shard (Range 1: A-M / Alice) */}
                  <rect
                    x="392"
                    y="24"
                    width="270"
                    height="94"
                    rx="14"
                    fill={idx === 3 || idx === 6 ? "#e2f2d7" : "#dfebf9"}
                    stroke={idx === 3 || idx === 4 || idx === 6 ? "#244019" : "#1e3568"}
                    strokeWidth={idx === 3 || idx === 6 ? "2.3" : "1.7"}
                  />
                  <text x="408" y="45" fontSize="10.8" fontWeight="800" fill="#1e3568">
                    Range 1 · Keys A-F (Alice)
                  </text>

                  <rect x="406" y="54" width="120" height="50" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="466" y="74" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Leader (AZ-1)</text>
                  <text x="466" y="91" textAnchor="middle" fontSize="8.6" fontWeight="700" fill={idx === 5 ? "#6b4910" : "#244019"}>
                    {idx === 5 ? "Intent: -$50 (lock)" : idx === 6 ? "Alice -$50 COMMIT ✓" : idx === 7 ? "Visible at ts=1042" : "Raft Group #1"}
                  </text>

                  <rect x="570" y="54" width="80" height="50" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="610" y="74" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Followers</text>
                  <text x="610" y="91" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">2/3 ACK ✓</text>

                  {/* Column 3: Bottom Range Shard (Range 2: G-Z / Bob) */}
                  <rect
                    x="392"
                    y="138"
                    width="270"
                    height="94"
                    rx="14"
                    fill={idx === 3 ? "#fff3d6" : idx >= 5 ? "#f2eaf9" : "#e2f2d7"}
                    stroke={idx === 3 ? "#b7852b" : idx >= 5 ? "#4f3285" : "#244019"}
                    strokeWidth={idx === 4 || idx === 7 ? "2.3" : "1.7"}
                  />
                  <text x="408" y="159" fontSize="10.8" fontWeight="800" fill={idx === 3 ? "#6b4910" : "#4f3285"}>
                    {idx === 3 ? "Range 2 · Split G-M (Auto-Moved!)" : "Range 2 · Keys G-M (Bob)"}
                  </text>

                  <rect x="406" y="168" width="120" height="50" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="466" y="188" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Leader (AZ-2)</text>
                  <text x="466" y="205" textAnchor="middle" fontSize="8.6" fontWeight="700" fill={idx === 5 ? "#6b4910" : "#244019"}>
                    {idx === 5 ? "Intent: +$50 (lock)" : idx === 6 ? "Bob +$50 COMMIT ✓" : idx === 7 ? "Visible at ts=1042" : "Raft Group #2"}
                  </text>

                  <rect x="570" y="168" width="80" height="50" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="610" y="188" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Followers</text>
                  <text x="610" y="205" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">2/3 ACK ✓</text>

                  {/* Bottom status bar */}
                  <rect x="18" y="238" width="644" height="22" rx="10" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.2" />
                  <text x="340" y="253" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#2a2622">
                    {idx === 2 && "Stateless SQL layer converts SQL into range lookups — zero shard logic in app code"}
                    {idx === 3 && "When a range hits 64 MB, it splits automatically and rebalances across nodes"}
                    {idx === 4 && "Each range replicates via Raft majority (2 of 3) — zero data loss on node crash"}
                    {idx === 5 && "2PC Phase 1: Coordinator stages locked write intents on both Range 1 and Range 2"}
                    {idx === 6 && "2PC Phase 2: One atomic commit flip makes both Alice -$50 and Bob +$50 durable ✓"}
                    {idx === 7 && "Read Timestamp: Readers at ts >= 1042 see both updates atomically — never half a transfer ✓"}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Distributed SQL architecture steps">
                {ARCH_STEPS.slice(0, 6).map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={i === 5 ? idx >= 5 : idx === i}
                    onClick={() => pick(i)}
                  >
                    {i === 5 ? "6 · Cross-Node TX" : st.pill}
                  </button>
                ))}
              </div>
              {idx >= 5 && (
                <div className={s.subStrip} role="group" aria-label="Cross-node transaction sub-steps">
                  <span className={s.subStripLabel}>Cross-Node TX:</span>
                  {[
                    { i: 5, label: "1/3 · 2PC Prepare" },
                    { i: 6, label: "2/3 · Atomic Commit" },
                    { i: 7, label: "3/3 · Read Timestamp" },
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />SQL Proxy / Range 1</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Raft Quorum / Commit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />2PC Coordinator / Range 2</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Auto-Split / Write Intent</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ARCH_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CLOCKS, FOLLOWER READS, GEO-PARTITIONING & ISOLATION (moments: 6)
 * ========================================================================== */

const CLOCK_STEPS = [
  {
    pill: "1 · Clock Drift",
    state: "NTP skew ±100 ms",
    tone: "bad" as const,
    note: "Physical server clocks synced via NTP (Network Time Protocol) drift by 50-250 ms (milliseconds). If Server B's clock runs slow, Transaction 2 can get an earlier timestamp than Transaction 1 — breaking real-world ordering!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · TrueTime",
    state: "GPS + Atomic · [e, l]",
    tone: "db" as const,
    note: "Google Spanner uses GPS (Global Positioning System) receivers and atomic clocks so TrueTime returns a tiny uncertainty interval [earliest, latest] (~1-7 ms). Before replying, Spanner runs Commit-Wait until real time passes latest — guaranteeing External Consistency!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Hybrid Clock",
    state: "HLC · Commodity HW",
    tone: "info" as const,
    note: "Without atomic clocks, CockroachDB and YugabyteDB use an HLC (Hybrid Logical Clock) combining (physical_time, logical_counter). If a reader spots a write inside the uncertainty window, it safely bumps its read timestamp (read restart) instead of returning stale data.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Follower Reads",
    state: "Local ~5 ms reads",
    tone: "ok" as const,
    note: "Cross-region leader reads cost ~100 ms (milliseconds). Follower Reads (AS OF SYSTEM TIME -4.8s) let nearby replicas serve slightly historical snapshots locally in ~5 ms — huge speedup for dashboards, catalogs, and analytics!",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "5 · Geo-Partition",
    state: "Pin EU & US rows",
    tone: "warn" as const,
    note: "Geo-Partitioning pins table rows to specific regions by key (e.g., country = EU lives on Frankfurt leaders; country = US lives on Virginia leaders). Users get ~15 ms local writes AND strict GDPR (General Data Protection Regulation) residency.",
    anchor: { x: 184, y: 18 },
  },
  {
    pill: "6 · Isolation",
    state: "Serializable vs SI",
    tone: "db" as const,
    note: "Distributed SQL protects against write skew (two doctors both going off-call simultaneously). Serializable isolation (CockroachDB default) aborts the conflicting second transaction; Snapshot Isolation (SI) is faster unless you explicitly lock rows with SELECT FOR UPDATE.",
    anchor: { x: 506, y: 254 },
  },
] as const;

export function NewSqlClocksScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CLOCK_STEPS.length - 1);
  const step = CLOCK_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "bad" : idx === 1 || idx === 5 ? "db" : idx === 2 ? "client" : idx === 3 ? "server" : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the hard distributed systems mechanics behind Distributed SQL: TrueTime uncertainty intervals, HLC (Hybrid Logical Clock) read restarts, fast local Follower Reads, Geo-Partitioning, and Serializable isolation.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Clocks, Global Reads &amp; Isolation Mechanics</span>
            <span className={s.stageBadge} data-tone={badgeTone}>
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Distributed SQL clocks and reads visualization covering clock drift, TrueTime commit-wait, Hybrid Logical Clock, Follower Reads, Geo-Partitioning, and Serializable Isolation">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: CLOCK DRIFT */}
              {idx === 0 && (
                <>
                  <path d="M 226 98 L 454 98" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle className={s.motionDot} r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 226 98 L 454 98" />
                  </circle>

                  <rect x="20" y="28" width="206" height="140" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="123" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Node A (Clock Fast)</text>
                  <rect x="42" y="68" width="162" height="34" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="123" y="89" textAnchor="middle" fontSize="11.4" fontWeight="900" fill="#1e3568">10:00:00.120</text>
                  <text x="123" y="122" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">TX 1 happens FIRST</text>
                  <text x="123" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Stamped ts = .120</text>

                  <rect x="266" y="66" width="148" height="64" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="340" y="92" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#a8402f">NTP Skew ±100 ms</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Timestamps invert!</text>

                  <rect x="454" y="28" width="206" height="140" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="557" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Node B (Clock Slow)</text>
                  <rect x="476" y="68" width="162" height="34" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="557" y="89" textAnchor="middle" fontSize="11.4" fontWeight="900" fill="#a8402f">10:00:00.045</text>
                  <text x="557" y="122" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">TX 2 happens LATER</text>
                  <text x="557" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Stamped ts = .045 (older!)</text>

                  <rect x="50" y="188" width="580" height="58" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="213" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">
                    Danger: Naive LWW (Last Write Wins) overwrites TX 2 with older TX 1!
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">
                    Distributed SQL cannot trust raw wall clocks — it needs TrueTime or HLC (Hybrid Logical Clock).
                  </text>
                </>
              )}

              {/* STEP 1: TRUETIME UNCERTAINTY INTERVAL & COMMIT-WAIT */}
              {idx === 1 && (
                <>
                  {/* Timeline axis painted BEFORE dots and boxes */}
                  <path d="M 52 134 L 628 134" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <circle className={s.motionDot} r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.3s" path="M 190 134 L 460 134" />
                  </circle>

                  {/* Top hardware header */}
                  <rect x="20" y="18" width="640" height="54" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <image href="/icons/newsql/hybrid-clock.jpg" x="34" y="23" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="42" fontSize="11.6" fontWeight="800" fill="#4f3285">
                    Google TrueTime: GPS (Global Positioning System) + Atomic Clocks
                  </text>
                  <text x="90" y="59" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Bounds global clock uncertainty ε (epsilon) to just ~1-7 ms across datacenters!
                  </text>

                  {/* Uncertainty bracket [earliest, latest] */}
                  <rect x="190" y="96" width="136" height="76" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="258" y="118" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">TT.now() = [e, l]</text>
                  <text x="258" y="138" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">±7 ms Window</text>
                  <text x="258" y="156" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6b4910">Pick commit s = l</text>

                  {/* Commit-wait window */}
                  <rect x="336" y="96" width="144" height="76" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" strokeDasharray="5 3" />
                  <text x="408" y="118" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Commit-Wait</text>
                  <text x="408" y="138" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Sleep ~7 ms</text>
                  <text x="408" y="156" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Wait until now &gt; s</text>

                  {/* Safe to reply */}
                  <rect x="492" y="96" width="164" height="76" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="574" y="118" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Reply to Client ✓</text>
                  <text x="574" y="138" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">External Consistency</text>
                  <text x="574" y="156" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Any later TX gets s2 &gt; s</text>

                  <rect x="20" y="194" width="640" height="54" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    Why Commit-Wait works: waiting out the ~7 ms uncertainty guarantees real-time order!
                  </text>
                  <text x="340" y="235" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">
                    If TX 2 starts anywhere on Earth after TX 1 replies, TX 2 is guaranteed to get a strictly larger timestamp ✓
                  </text>
                </>
              )}

              {/* STEP 2: HYBRID LOGICAL CLOCK (HLC) */}
              {idx === 2 && (
                <>
                  <path d="M 308 106 L 372 106" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <circle className={s.motionDot} r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 308 106 L 372 106" />
                  </circle>

                  {/* Left: HLC Tuple */}
                  <rect x="20" y="26" width="288" height="156" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="164" y="52" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    HLC (Hybrid Logical Clock)
                  </text>
                  <text x="164" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Works on standard cloud VMs (no atomic hardware)
                  </text>

                  <rect x="38" y="84" width="118" height="52" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="97" y="106" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Physical (pt)</text>
                  <text x="97" y="123" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">10:00:01.200</text>

                  <rect x="172" y="84" width="118" height="52" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="231" y="106" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Logical (lc)</text>
                  <text x="231" y="123" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">counter = +1</text>

                  <text x="164" y="164" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">
                    Tracks causality on every RPC message ✓
                  </text>

                  {/* Right: Read Restart Window */}
                  <rect x="372" y="26" width="288" height="156" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="516" y="52" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">
                    Read Uncertainty Window
                  </text>
                  <text x="516" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">
                    Max clock offset ~250-500 ms on commodity servers
                  </text>

                  <rect x="390" y="86" width="252" height="36" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="516" y="108" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                    Reader hits value inside [read_ts, read_ts + offset]?
                  </text>

                  <rect x="390" y="132" width="252" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="516" y="154" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Bump read_ts &amp; retry (Read Restart) ✓
                  </text>

                  {/* Bottom comparison */}
                  <rect x="20" y="198" width="640" height="50" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="219" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Trade-off: Spanner pays ~7 ms Commit-Wait on writes · CockroachDB pays occasional Read Restarts!
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Used by CockroachDB and YugabyteDB to run anywhere on AWS, GCP, Azure, or bare metal.
                  </text>
                </>
              )}

              {/* STEP 3: FOLLOWER READS */}
              {idx === 3 && (
                <>
                  {/* Wires painted BEFORE dots & boxes */}
                  <path d="M 150 72 L 456 72" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
                  <path d="M 150 184 L 254 184" stroke="#244019" strokeWidth="2.8" fill="none" />

                  <circle className={s.motionDot} r="4.1" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.5s" repeatCount="indefinite" begin="-0.3s" path="M 150 72 L 456 72" />
                  </circle>
                  <circle className={s.motionDot} r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.2s" path="M 150 184 L 254 184" />
                  </circle>

                  {/* Top lane: Slow Cross-Region Leader Read */}
                  <rect x="20" y="24" width="640" height="94" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="38" y="45" fontSize="10.8" fontWeight="800" fill="#7c271b">
                    Standard Strong Read → Cross-Ocean Leader Hop (~110 ms)
                  </text>
                  <rect x="38" y="54" width="112" height="48" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="94" y="76" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Tokyo User</text>
                  <text x="94" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#a8402f">SELECT * live</text>

                  <rect x="234" y="58" width="162" height="28" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="315" y="76" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Pacific Fiber · 110 ms</text>

                  <rect x="456" y="54" width="186" height="48" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="549" y="76" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">US-East Leader</text>
                  <text x="549" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Latest live row</text>

                  {/* Bottom lane: Fast Local Follower Read */}
                  <rect x="20" y="136" width="640" height="106" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="38" y="158" fontSize="11.2" fontWeight="800" fill="#244019">
                    Follower Read (AS OF SYSTEM TIME -4.8s) → Local Replica (~5 ms ⚡)
                  </text>
                  <rect x="38" y="166" width="112" height="54" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="94" y="189" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Tokyo User</text>
                  <text x="94" y="206" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">Historical read</text>

                  <rect x="254" y="166" width="194" height="54" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.7" />
                  <text x="351" y="189" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Tokyo Follower ✓</text>
                  <text x="351" y="206" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Closed timestamp proven safe</text>

                  <rect x="466" y="166" width="176" height="54" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="554" y="189" textAnchor="middle" fontSize="12" fontWeight="900" fill="#244019">~5 ms ⚡</text>
                  <text x="554" y="206" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">20x faster · Consistent!</text>
                </>
              )}

              {/* STEP 4: GEO-PARTITIONING */}
              {idx === 4 && (
                <>
                  {/* Wires BEFORE dots & boxes */}
                  <path d="M 184 96 L 184 134" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 496 96 L 496 134" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <circle className={s.motionDot} r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 184 96 L 184 134" />
                  </circle>
                  <circle className={s.motionDot} r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.8s" path="M 496 96 L 496 134" />
                  </circle>

                  {/* Left Region: EU (Frankfurt) */}
                  <rect x="20" y="20" width="312" height="228" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="176" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    EU Region (Frankfurt)
                  </text>
                  <rect x="48" y="58" width="256" height="38" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="176" y="81" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    Berlin User → Local Write (~15 ms ✓)
                  </text>

                  <rect x="48" y="134" width="256" height="96" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="176" y="156" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">
                    Pinned Range: region = EU
                  </text>
                  <text x="176" y="176" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">
                    Users: Hans, Sophie, Lukas
                  </text>
                  <rect x="74" y="190" width="204" height="26" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="176" y="207" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">
                    GDPR Residency Guaranteed ✓
                  </text>

                  {/* Right Region: US (Virginia) */}
                  <rect x="348" y="20" width="312" height="228" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="504" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    US Region (Virginia)
                  </text>
                  <rect x="376" y="58" width="256" height="38" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="504" y="81" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    NYC User → Local Write (~15 ms ✓)
                  </text>

                  <rect x="376" y="134" width="256" height="96" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="504" y="156" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Pinned Range: region = US
                  </text>
                  <text x="504" y="176" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">
                    Users: Maya, Alex, Priya
                  </text>
                  <rect x="402" y="190" width="204" height="26" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="504" y="207" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">
                    Same SQL Table · Local Quorum ✓
                  </text>
                </>
              )}

              {/* STEP 5: SERIALIZABLE VS SNAPSHOT ISOLATION */}
              {idx === 5 && (
                <>
                  {/* Left: Snapshot Isolation (Write Skew Risk) */}
                  <rect x="20" y="22" width="308" height="226" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="174" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">
                    Snapshot Isolation (MVCC)
                  </text>
                  <text x="174" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Fast · Prevents dirty &amp; non-repeatable reads
                  </text>

                  <rect x="38" y="80" width="272" height="46" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="174" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                    Dr. Alice &amp; Dr. Bob both see 2 on-call
                  </text>
                  <text x="174" y="115" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">
                    Both update their own row to OFF-CALL
                  </text>

                  <rect x="38" y="138" width="272" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="174" y="158" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">
                    Write Skew Bug! 0 Doctors On-Call ✕
                  </text>
                  <text x="174" y="174" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">
                    Disjoint rows updated → SI misses conflict
                  </text>

                  <text x="174" y="216" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">
                    Fix in SI: SELECT FOR UPDATE locks
                  </text>

                  {/* Right: Serializable Isolation (Winner) */}
                  <rect x="352" y="22" width="308" height="226" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="506" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">
                    Serializable Isolation ✓
                  </text>
                  <text x="506" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">
                    Default in CockroachDB &amp; Spanner
                  </text>

                  <rect x="370" y="80" width="272" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="506" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                    Tracks read predicates &amp; timestamps
                  </text>
                  <text x="506" y="115" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">
                    Dr. Alice commits → Dr. Bob conflicts!
                  </text>

                  <rect x="370" y="138" width="272" height="46" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="506" y="158" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                    Dr. Bob Retries → Sees 1 Left ✓
                  </text>
                  <text x="506" y="174" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">
                    Acts as if TXs ran strictly one-by-one
                  </text>

                  <text x="506" y="216" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">
                    Zero write skew · Always handle retry loops!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Clocks and isolation steps">
                {CLOCK_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Clock drift / Cross-region cost</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />TrueTime / Serializable</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />HLC / EU Pin</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Follower Reads (~5 ms)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CLOCK_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REAL DISTRIBUTED SQL DATABASES (moments: 4, Next-synced spotlight)
 * ========================================================================== */

const REAL_DBS = [
  {
    stepIdx: 0,
    pill: "1/4 · Google Spanner",
    title: "1/4 · Google Spanner",
    sub: "External Consistency · Cloud-Managed",
    state: "TrueTime + Paxos",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    x: 18,
    y: 18,
    anchor: { x: 175, y: 18 }, // Top row: TOP center rim
    chips: [
      "TrueTime: GPS + atomic clocks (~7 ms wait)",
      "Paxos groups + 2PC (Two-Phase Commit)",
      "External Consistency · Global OLTP",
    ],
    note: "Google Spanner pioneered global Distributed SQL using TrueTime with GPS (Global Positioning System) and atomic clocks, Paxos consensus, and 2PC (Two-Phase Commit) to deliver External Consistency and multi-region OLTP (Online Transaction Processing).",
  },
  {
    stepIdx: 1,
    pill: "2/4 · CockroachDB",
    title: "2/4 · CockroachDB",
    sub: "PostgreSQL Wire-Compatible · Multi-Cloud",
    state: "HLC + Raft + MVCC",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    x: 348,
    y: 18,
    anchor: { x: 505, y: 18 }, // Top row: TOP center rim
    chips: [
      "HLC (Hybrid Logical Clock) · No special HW",
      "Raft consensus + Parallel 2PC commits",
      "Serializable MVCC · Survives region loss",
    ],
    note: "CockroachDB brings Spanner-style architecture to any cloud using HLC (Hybrid Logical Clock), Raft consensus, parallel 2PC (Two-Phase Commit), and Serializable MVCC (Multi-Version Concurrency Control) with PostgreSQL wire compatibility.",
  },
  {
    stepIdx: 2,
    pill: "3/4 · TiDB",
    title: "3/4 · TiDB",
    sub: "MySQL-Compatible · HTAP (OLTP + OLAP)",
    state: "TiKV + TiFlash",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    x: 18,
    y: 144,
    anchor: { x: 175, y: 262 }, // Bottom row: BOTTOM center rim
    chips: [
      "TiKV (Raft row store) + TiFlash (columnar)",
      "Percolator 2PC + Placement Driver TSO",
      "Real-time OLTP + OLAP (HTAP) on 1 cluster",
    ],
    note: "TiDB is MySQL-compatible and pairs TiKV (Raft row store) with TiFlash (columnar replicas) using Percolator-style 2PC (Two-Phase Commit), running both OLTP (Online Transaction Processing) and OLAP (Online Analytical Processing) side by side.",
  },
  {
    stepIdx: 3,
    pill: "4/4 · YugabyteDB",
    title: "4/4 · YugabyteDB",
    sub: "PostgreSQL Codebase + Cassandra API",
    state: "DocDB + Raft + HLC",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    x: 348,
    y: 144,
    anchor: { x: 505, y: 262 }, // Bottom row: BOTTOM center rim
    chips: [
      "Reuses PostgreSQL query layer (YSQL)",
      "DocDB: Raft + RocksDB + MVCC storage",
      "HLC (Hybrid Logical Clock) · Geo-OLTP",
    ],
    note: "YugabyteDB reuses the actual PostgreSQL query engine on top of DocDB (Raft + RocksDB + MVCC (Multi-Version Concurrency Control)) with HLC (Hybrid Logical Clock) for high-performance geo-distributed OLTP (Online Transaction Processing).",
  },
] as const;

export function NewSqlDbsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), REAL_DBS.length - 1);
  const current = REAL_DBS[idx];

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
          Compare the 4 flagship Distributed SQL databases — how each combines clocks (GPS / HLC (Hybrid Logical Clock)), consensus (Paxos / Raft), 2PC (Two-Phase Commit), MVCC (Multi-Version Concurrency Control), and OLTP (Online Transaction Processing) / OLAP (Online Analytical Processing).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Real Distributed SQL Databases</span>
            <span className={s.stageBadge} data-tone={current.tone === "ok" ? "server" : current.tone === "info" ? "client" : current.tone}>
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

        {/* 1-line spotlight sub-step strip at top */}
        <div className={s.pillRowSingle} role="group" aria-label="Distributed SQL database spotlight">
          {REAL_DBS.map((db, i) => (
            <button
              key={db.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {db.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 278" role="img" aria-label="2 by 2 spotlight grid comparing Google Spanner, CockroachDB, TiDB, and YugabyteDB">
              {/* Outer-rim PanelLink anchor: top row on TOP center rim, bottom row on BOTTOM center rim */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {REAL_DBS.map((db) => {
                const active = idx === db.stepIdx;
                return (
                  <g
                    key={db.title}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(db.stepIdx)}
                  >
                    <rect
                      x={db.x}
                      y={db.y}
                      width="314"
                      height="118"
                      rx="14"
                      fill={db.fill}
                      stroke={active ? "#2a2622" : db.stroke}
                      strokeWidth={active ? "2.6" : "1.6"}
                    />
                    <text x={db.x + 14} y={db.y + 23} fontSize="11.4" fontWeight="800" fill={db.stroke}>
                      {db.title}
                    </text>
                    <text x={db.x + 14} y={db.y + 38} fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {db.sub}
                    </text>
                    {db.chips.map((chip, ci) => (
                      <g key={chip}>
                        <rect
                          x={db.x + 14}
                          y={db.y + 47 + ci * 22}
                          width="286"
                          height="18"
                          rx="7"
                          fill="#fff"
                          stroke={db.stroke}
                          strokeWidth="1.1"
                          opacity="0.96"
                        />
                        <text
                          x={db.x + 157}
                          y={db.y + 59 + ci * 22}
                          textAnchor="middle"
                          fontSize="8.9"
                          fontWeight="800"
                          fill={db.stroke}
                        >
                          {chip}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Spanner (TrueTime + Paxos)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />CockroachDB (HLC + Raft)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />TiDB (MySQL + HTAP)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />YugabyteDB (PG + DocDB)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {REAL_DBS.map((db, i) => (
              <div key={db.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{db.title}</b>
                  <span className={s.storyState} data-tone={db.tone}>{db.state}</span>
                </div>
                <p className={s.storyText}>{db.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Spotlight DB →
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
 * 5. STEP 5 — WHEN TO CHOOSE DISTRIBUTED SQL (moments: 4)
 * ========================================================================== */

const CHOOSE_SCENARIOS = [
  {
    id: "payments",
    title: "1 · Global Payments",
    signal: "Multi-continent bank transfers & wallets — zero double-spend, 99.999% uptime",
    winner: "newsql" as const,
    winnerTone: "db" as const,
    winnerLabel: "Distributed SQL",
    winnerTools: "Spanner · CockroachDB · Global ACID",
    why: "Global payments require strict ACID (Atomicity, Consistency, Isolation, Durability) across shards and automatic failover across regions. Distributed SQL gives you global linearizability without brittle custom sharding.",
    switchLater: "Keep hot settlement tables compact and colocate related accounts on the same range to minimize cross-shard 2PC latency.",
    newsqlNote: "Winner! Global ACID + automatic multi-region failover ✓",
    singlePgNote: "Single primary hits write ceiling & regional failover risk",
    nosqlNote: "Eventual consistency risks double-spends on balances!",
  },
  {
    id: "saas",
    title: "2 · Multi-Region SaaS",
    signal: "B2B SaaS (Software as a Service) with EU GDPR residency + US enterprise tenants",
    winner: "newsql" as const,
    winnerTone: "db" as const,
    winnerLabel: "Geo-Partitioned SQL",
    winnerTools: "CockroachDB · YugabyteDB · Pin Rows",
    why: "Geo-Partitioned Distributed SQL lets one unified SQL schema pin EU tenant rows in Frankfurt and US tenant rows in Virginia — giving every tenant ~15 ms local writes and legal compliance.",
    switchLater: "Use Follower Reads for global admin reporting dashboards so cross-region analytics never stall local writes.",
    newsqlNote: "Winner! 1 schema + EU/US row pinning + local speed ✓",
    singlePgNote: "EU users suffer ~120 ms ocean RTT to a US primary",
    nosqlNote: "Lacks complex relational joins & billing ACID rules",
  },
  {
    id: "startup",
    title: "3 · Simple Startup App",
    signal: "Early-stage app with 50k users, 1 region, and a 4-engineer team",
    winner: "singlepg" as const,
    winnerTone: "server" as const,
    winnerLabel: "Single-Node Postgres",
    winnerTools: "Managed RDS / Cloud SQL · Read Replica",
    why: "Do not over-engineer on day one! One managed PostgreSQL server handles 10k+ queries/sec with sub-millisecond local transactions, zero consensus overhead, and far lower cloud cost.",
    switchLater: "Switch to Distributed SQL only when write throughput outgrows vertical scaling or you expand to active-active multi-region.",
    newsqlNote: "Overkill: pays extra Raft/clock latency & ops complexity",
    singlePgNote: "Winner! Sub-ms local ACID, lowest cost, simplest ops ✓",
    nosqlNote: "Unnecessary schema sacrifices for relational app data",
  },
  {
    id: "iot",
    title: "4 · High-Churn IoT Logs",
    signal: "10M sensor pings/sec from IoT (Internet of Things) devices — append-only telemetry",
    winner: "nosql" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Wide-Column / TSDB",
    winnerTools: "Cassandra · ScyllaDB · ClickHouse",
    why: "High-churn append-only telemetry does not need cross-shard Serializable ACID transactions. Wide-column NoSQL or time-series stores ingest millions of writes/sec cheaply with zero 2PC coordination.",
    switchLater: "Keep device metadata and billing accounts in SQL, while streaming raw sensor events into Cassandra or ClickHouse.",
    newsqlNote: "Too expensive: Raft + 2PC overhead hurts raw ingest",
    singlePgNote: "Disk & write IOPS saturate quickly at 10M pings/sec",
    nosqlNote: "Winner! Massive cheap append throughput (~5 ms) ✓",
  },
] as const;

export function NewSqlChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_SCENARIOS.length - 1);
  const c = CHOOSE_SCENARIOS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "newsql",
      label: "Distributed SQL (Spanner / CockroachDB)",
      icon: "/icons/newsql/sql-globe.jpg",
      y: 18,
      note: c.newsqlNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "newsql",
    },
    {
      key: "singlepg",
      label: "Single-Node PostgreSQL (Managed RDS)",
      icon: "/icons/newsql/raft-vote.jpg",
      y: 74,
      note: c.singlePgNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "singlepg",
    },
    {
      key: "nosql",
      label: "Wide-Column NoSQL / Time-Series",
      icon: "/icons/newsql/hybrid-clock.jpg",
      y: 130,
      note: c.nosqlNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "nosql",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Know both when Distributed SQL is the slam-dunk winner (Global Payments, Multi-Region SaaS) and when Single-Node Postgres or NoSQL beats it (Simple Startup, High-Churn IoT).
        </span>
      </div>

      <div className={s.grid4}>
        {CHOOSE_SCENARIOS.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Distributed SQL, Single-Node PostgreSQL, and NoSQL for ${c.title}`}>
          {/* Connecting wires painted BEFORE dots and boxes */}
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

          {/* Animated packet on winning wire painted BEFORE boxes */}
          <circle className={s.motionDot} r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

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
              <text x="382" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="602" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="629" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Distributed SQL Hub: Distributed SQL gives us one logical PostgreSQL/MySQL interface backed by auto-sharded 64 MB key ranges, Raft/Paxos majority replication per range, and synchronized clocks plus 2PC (Two-Phase Commit) for global ACID (Atomicity, Consistency, Isolation, Durability).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · vs Sharded PG",
    say: "Point at Branch 1 (SQL + Auto-Sharding): Manually sharding PostgreSQL forces application code to route queries, breaks cross-shard joins and ACID transactions, and makes resharding painful. Distributed SQL automates range splitting, rebalancing, and distributed queries behind a stateless SQL proxy.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Why Raft?",
    say: "Point at Branch 2 (Raft / Paxos + 2PC): Async replication risks losing committed writes during a failover. Raft or Paxos requires a majority quorum (2 of 3) before acknowledging a write, guaranteeing RPO = 0 and automatic leader election in seconds, while 2PC coordinates atomicity across shards.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · TrueTime vs HLC",
    say: "Point at Branch 3 (Clocks + Geo-Reads): Google Spanner uses TrueTime (GPS + atomic clocks) to bound drift to ~7 ms and runs Commit-Wait for External Consistency. CockroachDB and YugabyteDB run on commodity hardware using an HLC (Hybrid Logical Clock) and handle clock uncertainty via read restarts.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Latency Cost",
    say: "Point at Branch 3 wire (Geo-Pin + Follower Reads): Cross-region Raft quorum adds ~50-150 ms per write. I tame latency with Geo-Partitioning (pinning EU rows in Frankfurt and US rows in Virginia for ~15 ms local writes) and Follower Reads (AS OF SYSTEM TIME) for ~5 ms local historical reads.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why Distributed SQL instead of manually sharded PostgreSQL?",
    a: "Manual sharding leaks shard keys into app code and breaks cross-shard ACID & joins; Distributed SQL auto-splits 64 MB ranges and preserves full SQL.",
  },
  {
    tab: 2,
    q: "Q2 · Why does every range use Raft or Paxos instead of async replication?",
    a: "Majority quorum (2 of 3) prevents split-brain and guarantees zero lost committed writes (RPO = 0) with automatic failover when a node or AZ dies.",
  },
  {
    tab: 3,
    q: "Q3 · How does Google Spanner TrueTime differ from CockroachDB HLC?",
    a: "TrueTime uses GPS (Global Positioning System) + atomic clocks with ~7 ms Commit-Wait; HLC (Hybrid Logical Clock) runs on standard servers using read restarts.",
  },
  {
    tab: 4,
    q: "Q4 · How do you keep Distributed SQL fast across continents?",
    a: "Geo-Partition rows by user region (~15 ms local quorum) and serve read-heavy dashboards via local Follower Reads (~5 ms).",
  },
] as const;

const PITCH_30S =
  "Distributed SQL combines the developer experience and strict ACID (Atomicity, Consistency, Isolation, Durability) of relational SQL with the horizontal scale of NoSQL. Under the hood, a stateless SQL (Structured Query Language) layer maps tables onto 64 MB sorted key ranges that split and rebalance automatically. Each range replicates via Raft or Paxos majority quorum so a node or Availability Zone crash never loses committed data, and multi-shard writes stay atomic using 2PC (Two-Phase Commit) layered on Raft. To order global transactions safely, Spanner uses TrueTime (GPS + atomic clocks) with Commit-Wait, while CockroachDB and YugabyteDB use an HLC (Hybrid Logical Clock) on commodity hardware. Finally, I only adopt it when outgrowing single-node PostgreSQL, and I control cross-region latency using Geo-Partitioning and local Follower Reads.";

const MEMORY_PILLS = [
  "Stateless SQL Layer + 64 MB Auto-Ranges",
  "Raft / Paxos Majority Quorum (RPO = 0)",
  "2PC Layered Over Raft = Atomic Multi-Shard",
  "TrueTime (GPS + Atomic) vs HLC (Commodity)",
  "Geo-Partition (~15 ms) + Follower Reads (~5 ms)",
  "Start With Single Postgres · Scale When Needed",
];

export function NewSqlInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showShard = idx === 0 || idx === 1;
  const showRaft = idx === 0 || idx === 2;
  const showClocks = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Distributed SQL to Auto-Sharded SQL Ranges, Raft/Paxos + 2PC (Two-Phase Commit), and Clocks (TrueTime / HLC) + Geo-Partitioned Reads.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Distributed SQL to Auto-Sharded SQL, Raft and 2PC, and Clocks with Geo-Reads">
          {/* Dynamic outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Wires from Hub to 3 Branches painted BEFORE dots and boxes */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showShard ? "#1e3568" : "#d6cfc4"} strokeWidth={showShard ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showRaft ? "#244019" : "#d6cfc4"} strokeWidth={showRaft ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#b7852b" : showClocks ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showClocks ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills & boxes */}
          {showShard && (
            <circle className={s.motionDot} r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showRaft && (
            <circle className={s.motionDot} r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showClocks && idx !== 4 && (
            <circle className={s.motionDot} r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Left: Distributed SQL Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/newsql/sql-globe.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Distributed SQL</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Global ACID Cluster</text>

          {/* Q4 Latency pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="150" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="271" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                Geo-Pin + Follower 5 ms ✓
              </text>
            </g>
          )}

          {/* Branch 1: SQL + Auto-Sharding */}
          <g opacity={showShard ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/newsql/sql-globe.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · SQL + Auto-Sharding</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Stateless proxy · 64 MB range splits</text>
          </g>

          {/* Branch 2: Raft / Paxos + 2PC */}
          <g opacity={showRaft ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/newsql/raft-vote.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Raft / Paxos + 2PC</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">2-of-3 quorum (RPO=0) · Atomic TX</text>
          </g>

          {/* Branch 3: Clocks + Geo-Reads */}
          <g opacity={showClocks ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/newsql/hybrid-clock.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Clocks + Geo-Reads</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">TrueTime vs HLC · Pin rows · 5 ms reads</text>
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
          <small>Step 1 · Justify Need</small>
          <span>Confirm you outgrew 1 Postgres box (write scale, multi-region, or GDPR pinning).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Explain Engine</small>
          <span>Connect auto-sharded ranges → Raft quorum → 2PC + TrueTime/HLC clocks.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Tame Latency</small>
          <span>Add Geo-Partitioning (~15 ms writes) and Follower Reads (~5 ms local reads).</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I start with managed PostgreSQL until write scale or multi-region ACID demands Distributed SQL. Then I use CockroachDB or Spanner with Geo-Partitioning for local ~15 ms writes and Follower Reads for ~5 ms dashboards.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Distributed SQL gives us global ACID transactions with zero latency cost, so we should replace every single-node Postgres and IoT log store with it on day one.&rdquo;
        </div>
      </div>
    </div>
  );
}
