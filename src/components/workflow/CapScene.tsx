"use client";

/*
 * Bespoke white-stage visual scenes for CAP & PACELC Theorems:
 *   1. CapPillarsScene   (Step 1, moments: 2) — 2 theorems side-by-side (CAP vs PACELC) + dynamic At a glance 4-pointer card
 *   2. CapTheoremScene   (Step 2, moments: 6) — CAP triangle, why & where + DB picker, 2-node sync, partition cut, CP vs AP
 *   3. CapPacelcScene    (Step 3, moments: 5) — PACELC timeline & decoder, normal-day latency vs consistency, PC/EC, PA/EL, hybrids
 *   4. CapNuanceScene    (Step 4, moments: 4) — Why CA is a myth, CAP C vs ACID C, per-op mix, DB matrix
 *   5. CapChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning pattern
 *   6. CapInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./CapScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO THEOREMS OVERVIEW: CAP vs PACELC (moments: 2)
 * ========================================================================== */

const CAP_PILLARS = [
  {
    id: "client" as const,
    title: "1 · CAP Theorem",
    icon: "/icons/cap/cap-triangle.jpg",
    badge: "1 of 2",
    meta: "During a network split (cable cut), a distributed database picks Consistency or Availability",
    heading: "CAP (Consistency, Availability, Partition Tolerance) — At a glance",
    tag: "During Splits · CP vs AP",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Two store cashiers lose phone service: either pause one register (Consistency) or sell anyway and fix stock later (Availability).",
      },
      {
        label: "Consistency (C)",
        text: "Every read returns the most recent write or an error — never stale data from an out-of-date replica.",
      },
      {
        label: "Availability (A)",
        text: "Every healthy node answers every request with a non-error response, even if it has not seen the latest write yet.",
      },
      {
        label: "Partition Tolerance (P)",
        text: "Built-in real-world condition (not a separate theorem!): the system keeps running when packets drop or cables break.",
      },
    ],
    pro: "Forces an explicit, honest decision between CP (Consistency + Partition Tolerance) and AP (Availability + Partition Tolerance) before an outage hits.",
    con: "CAP (Consistency, Availability, Partition Tolerance) only describes behavior during a partition — it stays silent about everyday normal-mode speed.",
  },
  {
    id: "db" as const,
    title: "2 · PACELC Theorem",
    icon: "/icons/cap/pacelc-scale.jpg",
    badge: "2 of 2",
    meta: "Extends CAP for normal healthy days: even with zero outage, trade Latency against Consistency",
    heading: "PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) — At a glance",
    tag: "Normal Days · L vs C",
    pointers: [
      {
        label: "The PAC half (same as CAP)",
        text: "If there is a Partition (P), choose Availability (A) or Consistency (C) — the exact same fork as CAP.",
      },
      {
        label: "The ELC half (normal mode)",
        text: "Else (E), when the network is healthy, choose low Latency (L) or strong Consistency (C) across replicas.",
      },
      {
        label: "Speed vs freshness",
        text: "Replying from a local replica takes ~5 ms (milliseconds), while waiting for cross-region quorum takes ~120 ms (milliseconds).",
      },
      {
        label: "Real DB (Database) picks",
        text: "Spanner & CockroachDB default to PC/EC (Partition→Consistency / Else→Consistency); DynamoDB & Cassandra default to PA/EL (Partition→Availability / Else→Latency).",
      },
    ],
    pro: "Explains the 99.9% of the time when your network is healthy and latency budgets actually drive database design.",
    con: "Teams that only memorize CAP miss why cross-region strongly consistent databases feel slow even with zero network failures.",
  },
] as const;

export function CapPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CAP_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CAP_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master CAP (Consistency, Availability, Partition Tolerance) during network splits and PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) during healthy everyday traffic.
        </span>
      </div>

      <div className={s.grid2}>
        {CAP_PILLARS.map((t, i) => {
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

        {/* High-level visual overview matching the selected theorem */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level CAP Theorem diagram showing Node A and Node B split by a network partition, forcing a choice between CP and AP">
              {/* Wires */}
              <path d="M 150 59 L 256 59" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
              <path d="M 390 59 L 444 33" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 390 59 L 444 85" stroke="#244019" strokeWidth="2.1" fill="none" />
              {/* Animated dots BEFORE pills */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 390 59 L 444 33" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 390 59 L 444 85" />
              </circle>

              {/* Node A */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Node A</text>
              <text x="83" y="72" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Balance = $40</text>

              {/* Partition lightning badge */}
              <rect x="168" y="34" width="76" height="50" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="206" y="56" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#a8402f">⚡ P</text>
              <text x="206" y="72" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">Link cut</text>

              {/* Node B */}
              <rect x="256" y="24" width="134" height="70" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="323" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Node B</text>
              <text x="323" y="72" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Must choose!</text>

              {/* Branch 1: CP */}
              <rect x="444" y="10" width="220" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="458" y="29" fontSize="10.8" fontWeight="800" fill="#1e3568">CP · Consistency wins</text>
              <text x="458" y="44" fontSize="9.1" fontWeight="700" fill="#4f473f">Pause minority (HTTP 503) · exact data</text>

              {/* Branch 2: AP */}
              <rect x="444" y="64" width="220" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="458" y="83" fontSize="10.8" fontWeight="800" fill="#244019">AP · Availability wins</text>
              <text x="458" y="98" fontSize="9.1" fontWeight="700" fill="#4f473f">Keep answering · merge later</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level PACELC Theorem diagram showing the if-Partition fork and the Else-normal Latency vs Consistency fork">
              {/* Wires */}
              <path d="M 150 59 L 210 32" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              <path d="M 150 59 L 210 86" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 380 32 L 430 32" stroke="#a8402f" strokeWidth="2" fill="none" />
              <path d="M 380 86 L 430 86" stroke="#244019" strokeWidth="2" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.4s" path="M 150 59 L 210 32" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 150 59 L 210 86" />
              </circle>

              {/* Entry box */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">DB Request</text>
              <text x="83" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">2+ Replicas</text>

              {/* IF P */}
              <rect x="210" y="10" width="170" height="44" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="295" y="29" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">IF Partition (P · ~0.1%)</text>
              <text x="295" y="44" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Same emergency fork as CAP</text>

              <rect x="430" y="10" width="234" height="44" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
              <text x="547" y="29" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">Pick A (Available) or C (Consistent)</text>
              <text x="547" y="44" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">PA vs PC · during a cable cut</text>

              {/* ELSE E */}
              <rect x="210" y="64" width="170" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="295" y="83" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">ELSE Normal (E · ~99.9%)</text>
              <text x="295" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Healthy network everyday mode</text>

              <rect x="430" y="64" width="234" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="547" y="83" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">Pick L (~5 ms) or C (~120 ms)</text>
              <text x="547" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">EL (fast local) vs EC (sync quorum)</text>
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
 * 2. STEP 2 — CAP THEOREM IN ACTION (moments: 6)
 * ========================================================================== */

const CAP_STEPS = [
  {
    pill: "1 · What",
    state: "3 letters decoded",
    tone: "info" as const,
    note: "CAP (Consistency, Availability, Partition Tolerance) is the core rule for distributed DBs (Databases): Consistency (C) means every reader sees the same latest value, Availability (A) means every working node replies, and Partition Tolerance (P) means the cluster keeps running if cables break. During a break, pick C or A!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "1 box vs 2+ cities",
    tone: "warn" as const,
    note: "A single-machine DB (Database) has no network cables between copies, so CAP (Consistency, Availability, Partition Tolerance) does not apply. Once you copy data across 2+ machines or cities for Banking, Shopping Carts, Seat Booking, or Chat, CAP applies — if a wrong answer hurts pick CP (Consistency + Partition Tolerance), if downtime hurts pick AP (Availability + Partition Tolerance).",
    anchor: { x: 472, y: 20 },
  },
  {
    pill: "3 · Healthy",
    state: "Both nodes in sync",
    tone: "ok" as const,
    note: "When the network link between Node A and Node B is healthy, a write (Balance = $90) replicates cleanly across both replicas — you get both Consistency (C) and Availability (A) at the same time.",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "4 · Partition",
    state: "Link cut · Packets drop",
    tone: "bad" as const,
    note: "A Partition (P) snaps the link between Node A and Node B. Client 1 writes Balance = $40 to Node A, while Client 2 asks Node B for the balance — Node B cannot verify Node A's latest value, so you MUST pick CP or AP!",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "5 · Choose CP",
    state: "Reject minority · HTTP 503",
    tone: "info" as const,
    note: "CP (Consistency + Partition Tolerance): Node B realizes it lost quorum with Node A and refuses the request with HTTP 503 (Service Unavailable). Zero stale reads and zero double-spends — used by real DBs (Databases) like Spanner, CockroachDB, ZooKeeper, and etcd.",
    anchor: { x: 573, y: 40 },
  },
  {
    pill: "6 · Choose AP",
    state: "Accept both · Reconcile later",
    tone: "warn" as const,
    note: "AP (Availability + Partition Tolerance): Both Node A and Node B stay online and answer clients under BASE (Basically Available, Soft state, Eventual consistency). Node B may serve stale $90 briefly, then heals via conflict resolution once the link returns — used by real DBs (Databases) like Cassandra, DynamoDB, and CouchDB.",
    anchor: { x: 340, y: 258 },
  },
  {
    pill: "7 · CAP DBs",
    state: "1/3 · CP Databases",
    tone: "info" as const,
    note: "CP (Consistency + Partition Tolerance) databases stop minority writes with HTTP 503 (Service Unavailable) so balances, seats, and cluster locks never split. Examples: Google Spanner, CockroachDB, Apache ZooKeeper, etcd, Apache HBase, and MongoDB (majority writes).",
    anchor: { x: 121, y: 20 },
  },
  {
    pill: "7 · CAP DBs · AP",
    state: "2/3 · AP Databases",
    tone: "ok" as const,
    note: "AP (Availability + Partition Tolerance) databases keep answering from every healthy node even during a cut, then reconcile later with LWW (Last Write Wins) or CRDT (Conflict-free Replicated Data Type). Examples: Apache Cassandra, Amazon DynamoDB (default), Apache CouchDB, ScyllaDB, Riak KV, and DNS.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "7 · CAP DBs · 1-Node",
    state: "3/3 · 1-Node / Tunable",
    tone: "warn" as const,
    note: "Single-node PostgreSQL or MySQL on 1 box is not distributed — once replicated across zones, sync/semi-sync acts like CP (Consistency + Partition Tolerance) and async replicas act like AP (Availability + Partition Tolerance). Redis and Azure Cosmos DB let you tune behavior per cluster or query.",
    anchor: { x: 559, y: 20 },
  },
];

export function CapTheoremScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CAP_STEPS.length - 1);
  const step = CAP_STEPS[idx];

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
      ? "CAP Theorem: The 3 Core Guarantees"
      : idx === 1
        ? "Why CAP Applies & How to Choose a DB"
        : "2-Node Replica Cluster: Node A ↔ Node B";

  const stageBadgeText =
    idx === 0
      ? "C · A · P"
      : idx === 1
        ? "Where & How"
        : idx === 2
          ? "Healthy Link"
          : idx === 3
            ? "Partition (P)"
            : idx === 4
              ? "CP Mode"
              : "AP Mode";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2
          ? "server"
          : idx === 3
            ? "bad"
            : idx === 4
              ? "client"
              : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          What is CAP (Consistency, Availability, Partition Tolerance), where it applies, and how you pick a DB (Database) — watch a 2-node cluster split into CP (Consistency + Partition Tolerance) vs AP (Availability + Partition Tolerance).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {stageBadgeText}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 9 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="CAP Theorem explained from 3-corner triangle and real-world database choices through healthy sync, network partition, CP rejection, and AP eventual reconciliation">
              {/* Zero-overlap PanelLink anchor (top-half on top rim, bottom-half on bottom rim) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS CAP? — 3-CORNER TRIANGLE */}
              {idx === 0 && (
                <>
                  {/* Connecting triangle behind cards */}
                  <polygon
                    points="340,76 144,176 536,176"
                    fill="#fbfaf7"
                    stroke="#cdbfab"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />

                  {/* Animated pulses painted BEFORE cards */}
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 340 76 L 144 176" />
                  </circle>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.1s" path="M 340 76 L 536 176" />
                  </circle>

                  {/* Center badge */}
                  <rect x="276" y="122" width="128" height="44" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="141" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">CAP Rule</text>
                  <text x="340" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">If P hits → C or A</text>

                  {/* Top Corner: C (Consistency) */}
                  <rect x="196" y="18" width="288" height="66" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="340" y="42" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">
                    C · Consistency
                  </text>
                  <text x="340" y="59" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">
                    Every reader sees the same latest value
                  </text>
                  <text x="340" y="74" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    Never returns an old stale copy
                  </text>

                  {/* Bottom-Left Corner: A (Availability) */}
                  <rect x="20" y="140" width="246" height="72" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="143" y="165" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    A · Availability
                  </text>
                  <text x="143" y="183" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    Every working node replies
                  </text>
                  <text x="143" y="199" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    No error screen — stays online
                  </text>

                  {/* Bottom-Right Corner: P (Partition Tolerance) */}
                  <rect x="414" y="140" width="246" height="72" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="537" y="165" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#7c271b">
                    P · Partition Tolerance
                  </text>
                  <text x="537" y="183" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    Keeps running if cables break
                  </text>
                  <text x="537" y="199" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">
                    Mandatory on real cloud networks
                  </text>

                  {/* Bottom rule note */}
                  <rect x="144" y="226" width="392" height="28" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="244" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    During a network break, pick C (fresh) or A (always replies)!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE + HOW TO CHOOSE A DB */}
              {idx === 1 && (
                <>
                  {/* Connector wire painted BEFORE boxes */}
                  <path d="M 226 92 L 284 92" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 92 L 284 92" />
                  </circle>
                  <text x="255" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Scale →</text>

                  {/* Left: 1 Machine (No CAP Needed) */}
                  <rect x="20" y="20" width="206" height="148" rx="14" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="95" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="103" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#2a2622">1 Machine Only</text>
                  <text x="123" y="120" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#5b534a">No network between copies</text>
                  <rect x="42" y="132" width="162" height="24" rx="10" fill="#fff" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="123" y="148" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6f665c">No CAP needed yet</text>

                  {/* Right: 2+ Machines / Cities (CAP Applies!) */}
                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="472" y="43" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    2+ Machines / Cities → CAP Applies!
                  </text>
                  <text x="472" y="60" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Real apps copy data across regions for speed &amp; backup:
                  </text>

                  {/* 4 Real Use Chips */}
                  <rect x="302" y="72" width="164" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="384" y="88" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Banking</text>
                  <text x="384" y="101" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">No double-spend → CP</text>

                  <rect x="478" y="72" width="164" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="88" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Shopping Cart</text>
                  <text x="560" y="101" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Never block buyers → AP</text>

                  <rect x="302" y="118" width="164" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="384" y="134" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Seat Booking</text>
                  <text x="384" y="147" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">1 seat = 1 person → CP</text>

                  <rect x="478" y="118" width="164" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="134" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Chat &amp; Feeds</text>
                  <text x="560" y="147" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Always online → AP</text>

                  {/* Bottom Strip: How to Choose a DB */}
                  <rect x="20" y="182" width="640" height="74" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="32" y="192" width="144" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="104" y="205" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">HOW TO CHOOSE A DB</text>
                  <text x="188" y="205" fontSize="9.4" fontWeight="700" fill="#5b534a">Ask one question before picking a database:</text>

                  <rect x="32" y="218" width="298" height="28" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="181" y="236" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">
                    Wrong answer hurts → Pick CP ✓
                  </text>

                  <rect x="346" y="218" width="302" height="28" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="497" y="236" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Downtime hurts → Pick AP ✓
                  </text>
                </>
              )}

              {/* STEPS 3–6: 2-NODE REPLICA CLUSTER (Healthy, Partition, CP, AP) */}
              {idx >= 2 && idx <= 5 && (
                <>
                  {/* Replication wire between Node A and Node B */}
                  {idx === 2 ? (
                    <path d="M 190 106 L 490 106" stroke="#244019" strokeWidth="2.8" fill="none" />
                  ) : (
                    <>
                      <path d="M 190 106 L 316 106" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
                      <path d="M 364 106 L 490 106" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
                    </>
                  )}

                  {/* AP reconciliation loop path */}
                  {idx === 5 && (
                    <path
                      d="M 107 174 L 107 206 L 573 206 L 573 174"
                      stroke="#b7852b"
                      strokeWidth="2.2"
                      strokeDasharray="5 4"
                      fill="none"
                    />
                  )}

                  {/* Animated packets painted BEFORE status pills and nodes */}
                  {idx === 2 && (
                    <>
                      <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 190 106 L 490 106" />
                      </circle>
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 490 106 L 190 106" />
                      </circle>
                    </>
                  )}
                  {idx === 3 && (
                    <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 190 106 L 316 106" />
                    </circle>
                  )}
                  {idx === 5 && (
                    <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="2.6s" repeatCount="indefinite" begin="-0.6s" path="M 107 174 L 107 206 L 573 206 L 573 174" />
                    </circle>
                  )}

                  {/* Node A (Left Replica) */}
                  <rect x="24" y="40" width="166" height="134" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="75" y="48" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="107" y="128" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Node A (US-East)</text>
                  <rect x="44" y="138" width="126" height="24" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="107" y="154" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    {idx === 2 ? "Balance = $90 ✓" : "Write: $40 ✓"}
                  </text>

                  {/* Node B (Right Replica) */}
                  <rect
                    x="490"
                    y="40"
                    width="166"
                    height="134"
                    rx="15"
                    fill={idx === 4 ? "#fce0dc" : idx === 5 ? "#fff3d6" : "#dfebf9"}
                    stroke={idx === 4 ? "#a8402f" : "#2a2622"}
                    strokeWidth={idx === 4 ? "2.1" : "1.8"}
                  />
                  <image href="/icons/storage/server-node.jpg" x="541" y="48" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="573" y="128" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 4 ? "#7c271b" : "#1e3568"}>
                    Node B (EU-West)
                  </text>
                  <rect
                    x="506"
                    y="138"
                    width="134"
                    height="24"
                    rx="10"
                    fill="#fff"
                    stroke={idx === 4 ? "#a8402f" : idx === 5 ? "#b7852b" : "#1e3568"}
                    strokeWidth="1.3"
                  />
                  <text
                    x="573"
                    y="154"
                    textAnchor="middle"
                    fontSize="9.8"
                    fontWeight="800"
                    fill={idx === 4 ? "#a8402f" : idx === 5 ? "#6b4910" : "#244019"}
                  >
                    {idx === 2 ? "Balance = $90 ✓" : idx === 3 ? "Still has $90 ?" : idx === 4 ? "HTTP 503 Blocked ✕" : "Serves $90 (stale)"}
                  </text>

                  {/* Center Status / Lightning Cut */}
                  {idx === 2 ? (
                    <>
                      <rect x="236" y="40" width="208" height="34" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                      <text x="340" y="61" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                        Sync OK · C + A Both Work ✓
                      </text>
                      <rect x="210" y="198" width="260" height="28" rx="12" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                      <text x="340" y="216" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#4f473f">
                        No partition → no CAP trade-off forced yet
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Lightning bolt partition cut */}
                      <polygon
                        points="344,80 326,108 339,108 333,134 356,102 342,102"
                        fill="#fce0dc"
                        stroke="#a8402f"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <rect x="252" y="40" width="176" height="34" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                      <text x="340" y="61" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">
                        Network Partition (P) ⚡
                      </text>
                    </>
                  )}

                  {/* Bottom summary pills & real DB chips for steps 4, 5, 6 */}
                  {idx === 3 && (
                    <>
                      <rect x="170" y="198" width="340" height="32" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="340" y="218" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                        Node B cannot reach Node A — reject request (CP) or answer stale (AP)?
                      </text>
                    </>
                  )}
                  {idx === 4 && (
                    <>
                      <rect x="144" y="188" width="392" height="32" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                      <text x="340" y="208" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                        CP Winner: Minority rejects with HTTP 503 → Zero conflicting balances ✓
                      </text>
                      {/* Real CP DB chips */}
                      <text x="128" y="246" textAnchor="end" fontSize="9.4" fontWeight="800" fill="#6f665c">REAL CP DBs:</text>
                      <rect x="138" y="231" width="90" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                      <text x="183" y="247" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Spanner</text>
                      <rect x="236" y="231" width="108" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                      <text x="290" y="247" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">CockroachDB</text>
                      <rect x="352" y="231" width="98" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                      <text x="401" y="247" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">ZooKeeper</text>
                      <rect x="458" y="231" width="68" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                      <text x="492" y="247" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">etcd</text>
                    </>
                  )}
                  {idx === 5 && (
                    <>
                      <rect x="146" y="188" width="388" height="34" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                      <text x="340" y="204" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                        AP Winner: Both stay up → Reconcile later (LWW / CRDT / vector clock)
                      </text>
                      <text x="340" y="217" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                        Eventual consistency heals once partition closes
                      </text>
                      {/* Real AP DB chips */}
                      <text x="184" y="248" textAnchor="end" fontSize="9.4" fontWeight="800" fill="#6f665c">REAL AP DBs:</text>
                      <rect x="194" y="233" width="96" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                      <text x="242" y="249" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Cassandra</text>
                      <rect x="298" y="233" width="98" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                      <text x="347" y="249" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">DynamoDB</text>
                      <rect x="404" y="233" width="92" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                      <text x="450" y="249" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">CouchDB</text>
                    </>
                  )}
                </>
              )}

              {/* STEP 7 (idx 6..8): DATABASES SUPPORTING CAP THEOREM (3 Next-synced sub-steps) */}
              {idx >= 6 && (
                <>
                  {/* Card 1: CP Databases */}
                  <g
                    opacity={idx === 6 ? 1 : 0.38}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(6)}
                  >
                    <rect x="18" y="20" width="206" height="228" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 6 ? "2.6" : "1.7"} />
                    <text x="121" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">1/3 · CP Databases</text>
                    <text x="121" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Exact data · HTTP 503 on split</text>
                    {["Google Spanner", "CockroachDB", "Apache ZooKeeper", "etcd (Kubernetes)", "Apache HBase", "MongoDB (majority)"].map((db, di) => (
                      <g key={db}>
                        <rect x="30" y={72 + di * 27} width="182" height="22" rx="8" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                        <text x="121" y={87 + di * 27} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">{db}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 2: AP Databases */}
                  <g
                    opacity={idx === 7 ? 1 : 0.38}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(7)}
                  >
                    <rect x="237" y="20" width="206" height="228" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 7 ? "2.6" : "1.7"} />
                    <text x="340" y="44" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">2/3 · AP Databases</text>
                    <text x="340" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Always replies · merge later</text>
                    {["Apache Cassandra", "DynamoDB (default)", "Apache CouchDB", "ScyllaDB", "Riak KV", "DNS (global cache)"].map((db, di) => (
                      <g key={db}>
                        <rect x="249" y={72 + di * 27} width="182" height="22" rx="8" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                        <text x="340" y={87 + di * 27} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">{db}</text>
                      </g>
                    ))}
                  </g>

                  {/* Card 3: Single-Node / Tunable */}
                  <g
                    opacity={idx === 8 ? 1 : 0.38}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(8)}
                  >
                    <rect x="456" y="20" width="206" height="228" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth={idx === 8 ? "2.6" : "1.7"} />
                    <text x="559" y="44" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">3/3 · 1-Node / Tunable</text>
                    <text x="559" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Depends on replication mode</text>
                    {[
                      "PostgreSQL (1 node)",
                      "MySQL (1 node)",
                      "→ Sync / Semi-sync = CP",
                      "→ Async replica = AP",
                      "Redis (single vs cluster)",
                      "Cosmos DB (per query)",
                    ].map((db, di) => (
                      <g key={db}>
                        <rect x="468" y={72 + di * 27} width="182" height="22" rx="8" fill={db.startsWith("→") ? "#fde9ef" : "#fff"} stroke={db.startsWith("→") ? "#e3a8bc" : "#e2c179"} strokeWidth="1.2" />
                        <text x="559" y={87 + di * 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={db.startsWith("→") ? "#7b2541" : "#6b4910"}>{db}</text>
                      </g>
                    ))}
                  </g>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="CAP Theorem steps">
                {CAP_STEPS.slice(0, 7).map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={i === 6 ? idx >= 6 : idx === i}
                    onClick={() => pick(i)}
                  >
                    {i === 6 ? "7 · CAP DBs" : st.pill}
                  </button>
                ))}
              </div>
              {idx >= 6 && (
                <div className={s.pillRowSingle} role="group" aria-label="CAP database categories" style={{ marginTop: 2 }}>
                  {[
                    { i: 6, label: "1/3 · CP Databases" },
                    { i: 7, label: "2/3 · AP Databases" },
                    { i: 8, label: "3/3 · 1-Node / Tunable" },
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Consistency / CP</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Availability / Healthy</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Partition / HTTP 503</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />AP / reconcile later</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CAP_STEPS.map((st, i) => (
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
 * 3. STEP 3 — PACELC THEOREM & REAL DATABASES (moments: 5)
 * ========================================================================== */

const PACELC_STEPS = [
  {
    pill: "1 · What & Why",
    state: "99.9% normal · Decoded",
    tone: "info" as const,
    note: "CAP (Consistency, Availability, Partition Tolerance) only fires during rare ~0.1% cable-cut splits. PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) covers the other 99.9% of normal healthy days too: IF P (Partition) → pick A or C; ELSE E (Normal) → pick L (Latency) or C (Consistency).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Trade-off",
    state: "~5 ms vs ~120 ms",
    tone: "warn" as const,
    note: "Even when the network is 100% healthy, copying writes across continents takes time. Between Node A and Node B, a fast local reply takes ~5 ms (milliseconds) for low Latency (EL), while waiting for the distant copy takes ~120 ms (milliseconds) for strong Consistency (EC).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · PC / EC",
    state: "~120 ms · Always fresh",
    tone: "db" as const,
    note: "PC/EC (Partition→Consistency / Else→Consistency) always picks Consistency first — during a partition AND during normal traffic. Real DBs (Databases) like Google Spanner, CockroachDB, and ZooKeeper pay ~120 ms (milliseconds) for cross-region quorum so every read sees the latest committed truth.",
    anchor: { x: 508, y: 40 },
  },
  {
    pill: "4 · PA / EL",
    state: "~5 ms · Local speed",
    tone: "ok" as const,
    note: "PA/EL (Partition→Availability / Else→Latency) always picks speed and uptime first. Real DBs (Databases) like Amazon DynamoDB (default eventual reads) and Apache Cassandra reply from the nearest replica in ~5 ms (milliseconds) and replicate asynchronously in the background.",
    anchor: { x: 172, y: 40 },
  },
  {
    pill: "5 · Hybrids",
    state: "Tunable DB behavior",
    tone: "warn" as const,
    note: "Real DBs (Databases) also mix halves! MongoDB default (primary writes + optional secondary reads) acts like PA/EC (Partition→Availability / Else→Consistency) or PC/EC depending on write concern, Yahoo PNUTS acts like PC/EL (Partition→Consistency / Else→Latency), and Azure Cosmos DB lets you tune across 5 consistency levels.",
    anchor: { x: 340, y: 250 },
  },
  {
    pill: "6 · PACELC DBs",
    state: "1/4 · PC / EC (Strong)",
    tone: "db" as const,
    note: "PC/EC (Partition→Consistency / Else→Consistency) puts correctness first during both cable cuts AND normal days (~120 ms cross-region quorum). Databases: Google Spanner, CockroachDB, Apache ZooKeeper, Apache HBase, and VoltDB.",
    anchor: { x: 175, y: 20 },
  },
  {
    pill: "6 · PACELC DBs · PA/EL",
    state: "2/4 · PA / EL (Fast)",
    tone: "ok" as const,
    note: "PA/EL (Partition→Availability / Else→Latency) puts speed and uptime first (~5 ms local replica replies, background sync). Databases: Amazon DynamoDB (default), Apache Cassandra (default), ScyllaDB, and Riak KV.",
    anchor: { x: 505, y: 20 },
  },
  {
    pill: "6 · PACELC DBs · PC/EL",
    state: "3/4 · PC / EL (Hybrid)",
    tone: "info" as const,
    note: "PC/EL (Partition→Consistency / Else→Latency) serves fast local reads on healthy days (~5 ms) while refusing conflicting minority writes during a split. Examples: Yahoo! PNUTS (timeline consistency) and leader DBs with async read replicas.",
    anchor: { x: 175, y: 252 },
  },
  {
    pill: "6 · PACELC DBs · PA/EC",
    state: "4/4 · PA / EC (Tunable)",
    tone: "warn" as const,
    note: "PA/EC (Partition→Availability / Else→Consistency) keeps reads strong normally yet lets clusters stay available during a split via tunable knobs. Examples: MongoDB (configurable read/write concern) and Azure Cosmos DB (5 consistency levels).",
    anchor: { x: 505, y: 252 },
  },
];

export function CapPacelcScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PACELC_STEPS.length - 1);
  const step = PACELC_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const pacelcBadgeTone =
    idx === 2 ? "db" : idx === 3 ? "server" : idx === 1 || idx === 4 ? "warn" : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Decode PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency), see why healthy networks still trade ~5 ms (milliseconds) speed vs ~120 ms (milliseconds) freshness, and map real DBs (Databases) like Spanner, CockroachDB, DynamoDB, Cassandra, MongoDB, and Cosmos DB.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>PACELC Decoder &amp; Latency vs Freshness</span>
            <span className={s.stageBadge} data-tone={pacelcBadgeTone}>
              If P → A/C · Else E → L/C
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 9 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="PACELC timeline and letter decoder, healthy-day latency versus consistency comparison, PC/EC strong consistency, PA/EL low latency, and hybrid databases">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT & WHY? — 99.9% NORMAL VS 0.1% CABLE CUT + P·A·C·E·L·C DECODER */}
              {idx === 0 && (
                <>
                  {/* Subtle connectors from timeline to decoder halves (painted BEFORE cards) */}
                  <path d="M 594 96 L 594 106 L 174 106 L 174 114" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                  <path d="M 288 96 L 288 106 L 506 106 L 506 114" stroke="#244019" strokeWidth="1.8" fill="none" />

                  <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 288 96 L 288 106 L 506 106 L 506 114" />
                  </circle>

                  {/* Top timeline: 99.9% Normal Day vs 0.1% Cable Cut */}
                  <rect x="20" y="18" width="640" height="78" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="36" y="40" fontSize="11.2" fontWeight="800" fill="#2a2622">
                    Your Database&apos;s Real Year: 99.9% Normal Day vs 0.1% Cable Cut
                  </text>
                  <rect x="36" y="50" width="498" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="285" y="70" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    99.9% Normal Healthy Day (Else = E) — CAP is silent here!
                  </text>
                  <rect x="540" y="50" width="104" height="32" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="592" y="70" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">
                    0.1% Cut (P)
                  </text>

                  {/* Left Half: IF P → A or C */}
                  <rect x="20" y="114" width="308" height="142" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="174" y="137" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">
                    IF P (Partition) → Pick A or C
                  </text>

                  <rect x="34" y="148" width="84" height="68" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="76" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#a8402f">P</text>
                  <text x="76" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Partition</text>
                  <text x="76" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Cable cut</text>

                  <rect x="132" y="148" width="84" height="68" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="174" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#244019">A</text>
                  <text x="174" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Availability</text>
                  <text x="174" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Stay online</text>

                  <rect x="230" y="148" width="84" height="68" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="272" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#4f3285">C</text>
                  <text x="272" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Consistency</text>
                  <text x="272" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Fresh only</text>

                  <text x="174" y="241" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">
                    Same rule as CAP during an outage
                  </text>

                  {/* Right Half: ELSE E → L or C */}
                  <rect x="352" y="114" width="308" height="142" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="506" y="137" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">
                    ELSE E (Normal) → Pick L or C
                  </text>

                  <rect x="366" y="148" width="84" height="68" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="408" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#244019">E</text>
                  <text x="408" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Else</text>
                  <text x="408" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Normal day</text>

                  <rect x="464" y="148" width="84" height="68" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="506" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#6b4910">L</text>
                  <text x="506" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Latency</text>
                  <text x="506" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Fast ~5 ms</text>

                  <rect x="562" y="148" width="84" height="68" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="604" y="176" textAnchor="middle" fontSize="20" fontWeight="900" fill="#4f3285">C</text>
                  <text x="604" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Consistency</text>
                  <text x="604" y="207" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#5b534a">Sync ~120 ms</text>

                  <text x="506" y="241" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">
                    Everyday speed vs freshness trade-off ✓
                  </text>
                </>
              )}

              {/* STEP 2: NORMAL TRADE-OFF — 5 MS FAST LOCAL VS 120 MS WAIT FOR DISTANT COPY */}
              {idx === 1 && (
                <>
                  {/* Top healthy banner */}
                  <rect x="160" y="18" width="360" height="30" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="37" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Network 100% Healthy ✓ — Trade-off Still Exists!
                  </text>

                  {/* TOP LANE: EL (Latency) — 5 ms Fast Local Reply */}
                  <rect x="20" y="60" width="640" height="92" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="38" y="83" fontSize="11.4" fontWeight="800" fill="#244019">
                    Option 1 · EL (Latency): Fast Local Reply (~5 ms)
                  </text>

                  {/* Wires & dots painted BEFORE boxes */}
                  <path d="M 110 116 L 178 116" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 288 116 L 368 116" stroke="#b7852b" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.0s" repeatCount="indefinite" begin="-0.2s" path="M 110 116 L 178 116" />
                  </circle>
                  <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.5s" repeatCount="indefinite" begin="-0.7s" path="M 288 116 L 368 116" />
                  </circle>

                  <rect x="38" y="96" width="72" height="40" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="74" y="120" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Client</text>

                  <rect x="178" y="96" width="110" height="40" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="233" y="114" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Node A (Near)</text>
                  <text x="233" y="128" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">Replies now ✓</text>

                  <rect x="368" y="96" width="110" height="40" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="423" y="114" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Node B (Far)</text>
                  <text x="423" y="128" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6b4910">Async copy later</text>

                  <rect x="496" y="94" width="146" height="44" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="569" y="114" textAnchor="middle" fontSize="12" fontWeight="900" fill="#244019">5 ms ⚡</text>
                  <text x="569" y="129" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Fast, briefly stale</text>

                  {/* BOTTOM LANE: EC (Consistency) — 120 ms Wait for Distant Copy */}
                  <rect x="20" y="166" width="640" height="92" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="38" y="189" fontSize="11.4" fontWeight="800" fill="#4f3285">
                    Option 2 · EC (Consistency): Wait for Distant Copy (~120 ms)
                  </text>

                  {/* Wires & dots painted BEFORE boxes */}
                  <path d="M 110 222 L 178 222" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 288 222 L 368 222" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.3s" path="M 110 222 L 368 222" />
                  </circle>
                  <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-1.4s" path="M 368 222 L 110 222" />
                  </circle>

                  <rect x="38" y="202" width="72" height="40" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="74" y="226" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">Client</text>

                  <rect x="178" y="202" width="110" height="40" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="233" y="220" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">Node A (Near)</text>
                  <text x="233" y="234" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f3285">Waits for ACK</text>

                  <rect x="368" y="202" width="110" height="40" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="423" y="220" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">Node B (Far)</text>
                  <text x="423" y="234" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">Synced ✓</text>

                  <rect x="496" y="200" width="146" height="44" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="569" y="220" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4f3285">120 ms</text>
                  <text x="569" y="235" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">100% same value ✓</text>
                </>
              )}

              {/* STEP 3: PC / EC (STRONG CONSISTENCY) */}
              {idx === 2 && (
                <>
                  {/* Left: Cross-region quorum flow */}
                  <rect x="20" y="40" width="296" height="184" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <image href="/icons/cap/pacelc-scale.jpg" x="34" y="52" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="74" fontSize="12.5" fontWeight="800" fill="#4f3285">PC / EC Profile</text>
                  <text x="102" y="92" fontSize="9.6" fontWeight="700" fill="#4f473f">Consistency wins every time</text>

                  {/* Quorum path */}
                  <path d="M 46 144 L 286 144" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.3s" repeatCount="indefinite" begin="-0.4s" path="M 46 144 L 286 144" />
                  </circle>

                  <rect x="34" y="126" width="66" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="67" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">US-East</text>

                  <rect x="132" y="126" width="68" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="166" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">EU-West</text>

                  <rect x="232" y="126" width="68" height="36" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="266" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">AP-South</text>

                  <rect x="34" y="176" width="266" height="34" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="167" y="197" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">
                    Waits for 2-of-3 quorum before ACK (~120 ms)
                  </text>

                  {/* Right: Latency & Freshness Meters + DB Badges */}
                  <rect x="356" y="40" width="304" height="184" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="376" y="66" fontSize="12" fontWeight="800" fill="#2a2622">Latency vs Freshness Meters</text>

                  <text x="376" y="92" fontSize="9.6" fontWeight="800" fill="#6b4910">Write / Read Latency: ~120 ms (Slower)</text>
                  <rect x="376" y="100" width="264" height="14" rx="7" fill="#f7f4ee" stroke="#d6cfc4" strokeWidth="1.2" />
                  <rect x="376" y="100" width="206" height="14" rx="7" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />

                  <text x="376" y="138" fontSize="9.6" fontWeight="800" fill="#244019">Data Freshness: 100% Linearizable ✓</text>
                  <rect x="376" y="146" width="264" height="14" rx="7" fill="#f7f4ee" stroke="#d6cfc4" strokeWidth="1.2" />
                  <rect x="376" y="146" width="264" height="14" rx="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />

                  {/* Real DB badges */}
                  <text x="376" y="182" fontSize="9.5" fontWeight="800" fill="#6f665c">REAL DATABASES:</text>
                  <rect x="376" y="190" width="76" height="22" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="414" y="204" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">Spanner</text>
                  <rect x="458" y="190" width="96" height="22" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="506" y="204" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">CockroachDB</text>
                  <rect x="560" y="190" width="84" height="22" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="602" y="204" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">ZooKeeper</text>
                </>
              )}

              {/* STEP 4: PA / EL (FAST LOCAL) */}
              {idx === 3 && (
                <>
                  {/* Left: Local instant reply */}
                  <rect x="20" y="40" width="304" height="184" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <image href="/icons/cap/pacelc-scale.jpg" x="34" y="52" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="74" fontSize="12.5" fontWeight="800" fill="#244019">PA / EL Profile</text>
                  <text x="102" y="92" fontSize="9.6" fontWeight="700" fill="#4f473f">Speed &amp; uptime win every time</text>

                  <path d="M 46 144 L 154 144" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 154 144 L 296 144" stroke="#b7852b" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 46 144 L 154 144" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.5s" repeatCount="indefinite" begin="-0.8s" path="M 154 144 L 296 144" />
                  </circle>

                  <rect x="34" y="126" width="66" height="36" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="67" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Client</text>

                  <rect x="132" y="126" width="76" height="36" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="170" y="148" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Local Node</text>

                  <rect x="234" y="126" width="76" height="36" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="272" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Async Copy</text>

                  <rect x="34" y="176" width="276" height="34" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="172" y="197" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Instant local reply (~5 ms) · Async sync later ✓
                  </text>

                  {/* Right: Meters + DB Badges */}
                  <rect x="356" y="40" width="304" height="184" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="376" y="66" fontSize="12" fontWeight="800" fill="#2a2622">Latency vs Freshness Meters</text>

                  <text x="376" y="92" fontSize="9.6" fontWeight="800" fill="#244019">Write / Read Latency: ~5 ms (Blazing Fast ✓)</text>
                  <rect x="376" y="100" width="264" height="14" rx="7" fill="#f7f4ee" stroke="#d6cfc4" strokeWidth="1.2" />
                  <rect x="376" y="100" width="44" height="14" rx="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />

                  <text x="376" y="138" fontSize="9.6" fontWeight="800" fill="#6b4910">Data Freshness: Eventual (brief stale window)</text>
                  <rect x="376" y="146" width="264" height="14" rx="7" fill="#f7f4ee" stroke="#d6cfc4" strokeWidth="1.2" />
                  <rect x="376" y="146" width="160" height="14" rx="7" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />

                  <text x="376" y="182" fontSize="9.5" fontWeight="800" fill="#6f665c">REAL DATABASES:</text>
                  <rect x="376" y="190" width="90" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="421" y="204" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">DynamoDB</text>
                  <rect x="474" y="190" width="88" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="518" y="204" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Cassandra</text>
                  <rect x="570" y="190" width="70" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="605" y="204" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Riak</text>
                </>
              )}

              {/* STEP 5: HYBRIDS (PC/EL & PA/EC) */}
              {idx === 4 && (
                <>
                  {/* Top hybrid: PC / EL */}
                  <rect x="20" y="22" width="640" height="106" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="40" y="48" fontSize="12" fontWeight="800" fill="#1e3568">
                    Hybrid 1 · PC / EL (Partition → Consistency · Else → Latency)
                  </text>
                  <text x="40" y="68" fontSize="9.8" fontWeight="600" fill="#4f473f">
                    Strict during a split so data never diverges, yet serves fast local reads (~5–10 ms) in normal mode.
                  </text>
                  <rect x="40" y="82" width="124" height="28" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="102" y="100" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Yahoo PNUTS</text>
                  <rect x="174" y="82" width="212" height="28" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="280" y="100" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Cosmos DB (Session / Bounded)</text>
                  <rect x="396" y="82" width="244" height="28" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="518" y="100" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Fast normal reads + safe partition guard</text>

                  {/* Bottom hybrid: PA / EC & Tunable */}
                  <rect x="20" y="144" width="640" height="106" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="40" y="170" fontSize="12" fontWeight="800" fill="#6b4910">
                    Hybrid 2 · PA / EC &amp; Tunable Per-Request Knobs
                  </text>
                  <text x="40" y="190" fontSize="9.8" fontWeight="600" fill="#4f473f">
                    Modern DBs let you flip flags per query: strong quorum for checkout, fast eventual for views!
                  </text>
                  <rect x="40" y="204" width="144" height="28" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="112" y="222" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">MongoDB (w:majority)</text>
                  <rect x="194" y="204" width="186" height="28" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="287" y="222" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">DynamoDB (ConsistentRead)</text>
                  <rect x="390" y="204" width="250" height="28" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="515" y="222" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">Cosmos DB (5 Tunable Levels ✓)</text>
                </>
              )}

              {/* STEP 6 (idx 5..8): ALL 4 PACELC DATABASE CLASSES (4 Next-synced sub-steps) */}
              {idx >= 5 && (
                <>
                  {[
                    {
                      stepIdx: 5,
                      x: 18,
                      y: 20,
                      fill: "#f2eaf9",
                      stroke: "#4f3285",
                      title: "1/4 · PC / EC · Strong Always",
                      sub: "Fresh on splits AND normal (~120 ms)",
                      dbs: ["Google Spanner", "CockroachDB", "ZooKeeper · HBase · VoltDB"],
                    },
                    {
                      stepIdx: 6,
                      x: 348,
                      y: 20,
                      fill: "#e2f2d7",
                      stroke: "#244019",
                      title: "2/4 · PA / EL · Fast Always",
                      sub: "Available & low-latency (~5 ms)",
                      dbs: ["DynamoDB (default)", "Cassandra (default) · ScyllaDB · Riak"],
                    },
                    {
                      stepIdx: 7,
                      x: 18,
                      y: 140,
                      fill: "#dfebf9",
                      stroke: "#1e3568",
                      title: "3/4 · PC / EL · Split-Safe, Fast Normal",
                      sub: "Strong on split, fast local reads",
                      dbs: ["Yahoo! PNUTS (timeline)", "Leader DB + async read replicas"],
                    },
                    {
                      stepIdx: 8,
                      x: 348,
                      y: 140,
                      fill: "#fff3d6",
                      stroke: "#b7852b",
                      title: "4/4 · PA / EC · Tunable Hybrids",
                      sub: "Consistent normally, stays up on split",
                      dbs: ["MongoDB (read/write concern)", "Azure Cosmos DB (5 levels)"],
                    },
                  ].map((q) => {
                    const active = idx === q.stepIdx;
                    return (
                      <g
                        key={q.title}
                        opacity={active ? 1 : 0.36}
                        style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                        onClick={() => pick(q.stepIdx)}
                      >
                        <rect x={q.x} y={q.y} width="314" height="112" rx="14" fill={q.fill} stroke={q.stroke} strokeWidth={active ? "2.6" : "1.6"} />
                        <text x={q.x + 14} y={q.y + 22} fontSize="11" fontWeight="800" fill={q.stroke}>{q.title}</text>
                        <text x={q.x + 14} y={q.y + 37} fontSize="8.8" fontWeight="700" fill="#5b534a">{q.sub}</text>
                        {q.dbs.map((db, di) => (
                          <g key={db}>
                            <rect x={q.x + 14} y={q.y + 46 + di * 21} width="286" height="17" rx="7" fill="#fff" stroke={q.stroke} strokeWidth="1.1" opacity="0.95" />
                            <text x={q.x + 157} y={q.y + 58 + di * 21} textAnchor="middle" fontSize="9.1" fontWeight="800" fill={q.stroke}>{db}</text>
                          </g>
                        ))}
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="PACELC theorem steps">
                {PACELC_STEPS.slice(0, 6).map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={i === 5 ? idx >= 5 : idx === i}
                    onClick={() => pick(i)}
                  >
                    {i === 5 ? "6 · PACELC DBs" : st.pill}
                  </button>
                ))}
              </div>
              {idx >= 5 && (
                <div className={s.pillRowSingle} role="group" aria-label="PACELC database classes" style={{ marginTop: 2 }}>
                  {[
                    { i: 5, label: "1/4 · PC / EC" },
                    { i: 6, label: "2/4 · PA / EL" },
                    { i: 7, label: "3/4 · PC / EL" },
                    { i: 8, label: "4/4 · PA / EC" },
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />PC/EC (Strong)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />PA/EL (Fast)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />PC/EL Hybrid</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Latency / Tunable</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {PACELC_STEPS.map((st, i) => (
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
 * 4. STEP 4 — CRITICAL INTERVIEW NUANCES & DB MATRIX (moments: 4)
 * ========================================================================== */

const NUANCE_STEPS = [
  {
    pill: '1 · Why "CA" Doesn\'t Exist',
    state: "Networks always fail",
    tone: "bad" as const,
    note: 'A distributed database cannot choose "CA" (Consistency + Availability without Partition Tolerance). Real cables, routers, and cloud Availability Zones will drop packets — so Partition Tolerance (P) is mandatory, leaving only CP (Consistency + Partition Tolerance) or AP (Availability + Partition Tolerance). Only a single-node database avoids network partitions!',
    anchor: { x: 340, y: 34 },
  },
  {
    pill: "2 · CAP C ≠ ACID C",
    state: "Linearizable ≠ Schema rules",
    tone: "info" as const,
    note: "Classic interview trap! CAP (Consistency, Availability, Partition Tolerance) Consistency means Linearizability — every replica shows the same latest value. ACID (Atomicity, Consistency, Isolation, Durability) Consistency means database invariants — like balance >= 0, unique emails, and foreign keys!",
    anchor: { x: 507, y: 34 },
  },
  {
    pill: "3 · Per-Operation Tuning",
    state: "Mix CP & AP + Quorum",
    tone: "ok" as const,
    note: "You do not pick one CAP label for your entire company! One e-commerce app runs CP (Consistency + Partition Tolerance) for Checkout & Inventory right next to AP (Availability + Partition Tolerance) for Likes (~5 ms / milliseconds). With N = 3 replicas, setting Write W = 2 and Read R = 2 guarantees W + R > N so the overlapping replica always holds the latest write!",
    anchor: { x: 436, y: 18 },
  },
  {
    pill: "4 · Real DB Matrix",
    state: "6 DBs compared",
    tone: "db" as const,
    note: "Keep this 6-database cheat sheet in your head: Spanner & CockroachDB default to PC/EC (Partition→Consistency / Else→Consistency); DynamoDB & Cassandra default to PA/EL (Partition→Availability / Else→Latency); MongoDB defaults to CP writes with tunable reads; Cosmos DB offers 5 tunable consistency levels.",
    anchor: { x: 340, y: 18 },
  },
];

const DB_MATRIX_ROWS = [
  { db: "Google Spanner", cap: "CP", pacelc: "PC / EC", latency: "~100–150 ms", best: "Global bank ledgers & billing", fill: "#f2eaf9", stroke: "#4f3285" },
  { db: "CockroachDB", cap: "CP", pacelc: "PC / EC", latency: "~50–120 ms", best: "Multi-region SQL & bookings", fill: "#f2eaf9", stroke: "#4f3285" },
  { db: "MongoDB (default)", cap: "CP", pacelc: "PA/EC · Tunable", latency: "~10–40 ms", best: "Primary-written docs + tunable reads", fill: "#dfebf9", stroke: "#1e3568" },
  { db: "Amazon DynamoDB", cap: "AP*", pacelc: "PA / EL*", latency: "~5 ms (local)", best: "Carts, sessions (*strong read flag)", fill: "#e2f2d7", stroke: "#244019" },
  { db: "Apache Cassandra", cap: "AP*", pacelc: "PA / EL*", latency: "~3–8 ms", best: "Feeds, IoT (*tunable QUORUM)", fill: "#e2f2d7", stroke: "#244019" },
  { db: "Azure Cosmos DB", cap: "Tunable", pacelc: "PC/EC → PA/EL", latency: "5–100 ms", best: "5 selectable consistency levels", fill: "#fff3d6", stroke: "#6b4910" },
];

export function CapNuanceScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), NUANCE_STEPS.length - 1);
  const step = NUANCE_STEPS[idx];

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
          Dodge the 4 biggest CAP (Consistency, Availability, Partition Tolerance) interview traps: why distributed CA is a myth, CAP C vs ACID (Atomicity, Consistency, Isolation, Durability) C, mixing CP &amp; AP in one app, and real DB (Database) defaults.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>CAP Myths, ACID C &amp; Real DB Matrix</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "bad" : idx === 1 ? "client" : idx === 2 ? "server" : "db"}>
              Senior Interview Edge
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

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 276" role="img" aria-label="CAP nuances: why CA does not exist in distributed systems, CAP C versus ACID C, per-operation CP and AP mixing, and a real database matrix">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHY "CA" DOESN'T EXIST */}
              {idx === 0 && (
                <>
                  {/* Left: Single Node (Not Distributed) */}
                  <rect x="20" y="54" width="168" height="156" rx="15" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.6" />
                  <image href="/icons/acid/ledger.jpg" x="74" y="64" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="104" y="142" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f473f">1 Single Machine</text>
                  <text x="104" y="160" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#6f665c">No network = no P</text>
                  <rect x="38" y="172" width="132" height="24" rx="10" fill="#fff" stroke="#cdbfab" strokeWidth="1.2" />
                  <text x="104" y="187" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6f665c">Dies if 1 box crashes</text>

                  {/* Center: Myth-buster for Distributed CA */}
                  <rect x="216" y="34" width="248" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/cap/cap-triangle.jpg" x="306" y="46" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="132" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7c271b">
                    Distributed &quot;CA&quot; = MYTH ✕
                  </text>
                  <text x="340" y="152" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">
                    You cannot opt out of network failures!
                  </text>
                  <rect x="236" y="166" width="208" height="46" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="185" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    Any multi-node cluster MUST handle P
                  </text>
                  <text x="340" y="201" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">
                    Real choice is only CP or AP ✓
                  </text>

                  {/* Right: Real Distributed Choices */}
                  <rect x="492" y="54" width="168" height="156" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="576" y="82" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Real Choices ✓</text>
                  <rect x="510" y="96" width="132" height="44" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="576" y="115" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">CP (Consistent)</text>
                  <text x="576" y="130" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Reject minority</text>

                  <rect x="510" y="150" width="132" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="576" y="169" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">AP (Available)</text>
                  <text x="576" y="184" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Answer + heal later</text>
                </>
              )}

              {/* STEP 2: CAP C ≠ ACID C */}
              {idx === 1 && (
                <>
                  {/* Left: CAP C */}
                  <rect x="20" y="34" width="306" height="202" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="173" y="62" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">
                    CAP Consistency (C)
                  </text>
                  <rect x="64" y="72" width="218" height="24" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="173" y="88" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                    = Linearizability across Replicas
                  </text>

                  <rect x="38" y="110" width="270" height="46" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="173" y="129" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Write $40 to Node A → Read Node B
                  </text>
                  <text x="173" y="145" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#1e3568">
                    Node B MUST return $40 (never stale $90!)
                  </text>

                  <rect x="38" y="168" width="270" height="50" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="173" y="188" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    About: Multiple machines agreeing on
                  </text>
                  <text x="173" y="204" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    the exact same latest value in time
                  </text>

                  {/* Center ≠ badge */}
                  <circle cx="340" cy="135" r="18" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="340" y="141" textAnchor="middle" fontSize="16" fontWeight="900" fill="#a8402f">≠</text>

                  {/* Right: ACID C */}
                  <rect x="354" y="34" width="306" height="202" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="507" y="62" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4f3285">
                    ACID Consistency (C)
                  </text>
                  <rect x="398" y="72" width="218" height="24" rx="12" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="507" y="88" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">
                    = Schema &amp; Business Invariants
                  </text>

                  <rect x="372" y="110" width="270" height="46" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="507" y="129" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Rules: balance &gt;= 0 · UNIQUE email · FK
                  </text>
                  <text x="507" y="145" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f3285">
                    Invalid transaction rolls back cleanly!
                  </text>

                  <rect x="372" y="168" width="270" height="50" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="507" y="188" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    About: Keeping database rows valid
                  </text>
                  <text x="507" y="204" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    from one valid state to the next
                  </text>
                </>
              )}

              {/* STEP 3: PER-OPERATION TUNING IN 1 APP + N=3, W=2, R=2 QUORUM OVERLAP */}
              {idx === 2 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 162 66 L 210 55" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 162 122 L 210 137" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 162 66 L 210 55" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 162 122 L 210 137" />
                  </circle>

                  {/* Left: Single E-Commerce App */}
                  <rect x="18" y="20" width="144" height="154" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="30" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="110" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1 E-Commerce</text>
                  <text x="90" y="128" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Mixes CP + AP!</text>
                  <rect x="34" y="140" width="112" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="90" y="154" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Per-query knobs</text>

                  {/* Top lane: Checkout & Inventory (CP / EC) */}
                  <rect x="210" y="18" width="452" height="74" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="228" y="40" fontSize="11.4" fontWeight="800" fill="#4f3285">
                    Checkout &amp; Last-Item Inventory → CP / EC
                  </text>
                  <text x="228" y="57" fontSize="9.2" fontWeight="600" fill="#4f473f">
                    Never double-charge or oversell the final sneaker in stock!
                  </text>
                  <rect x="228" y="64" width="194" height="20" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="325" y="77" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#4f3285">Strong Quorum (~80–120 ms)</text>
                  <rect x="432" y="64" width="214" height="20" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="539" y="77" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#a8402f">Pause checkout if split</text>

                  {/* Bottom lane: Likes, Views & Wishlist (AP / EL) */}
                  <rect x="210" y="100" width="452" height="74" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="228" y="122" fontSize="11.4" fontWeight="800" fill="#244019">
                    Product Likes, Views &amp; Wishlist → AP / EL
                  </text>
                  <text x="228" y="139" fontSize="9.2" fontWeight="600" fill="#4f473f">
                    Seeing 1,204 vs 1,205 likes for 2 seconds is totally fine!
                  </text>
                  <rect x="228" y="146" width="194" height="20" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="325" y="159" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#244019">Local Replica (~5 ms ✓)</text>
                  <rect x="432" y="146" width="214" height="20" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="539" y="159" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#6b4910">Always up · Async merge</text>

                  {/* Miniature 3-Replica Quorum Overlap Visual (N=3, W=2, R=2 -> W + R > N) */}
                  <rect x="18" y="184" width="644" height="82" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="34" y="206" fontSize="11" fontWeight="800" fill="#2a2622">
                    Quorum Overlap (N = 3 Replicas)
                  </text>
                  <text x="34" y="224" fontSize="9.8" fontWeight="800" fill="#4f3285">
                    Write W = 2 · Read R = 2 → W + R &gt; N (4 &gt; 3)
                  </text>
                  <text x="34" y="242" fontSize="9.2" fontWeight="700" fill="#244019">
                    Overlap replica R2 always holds latest write ✓
                  </text>

                  {/* Write W=2 and Read R=2 overlapping ovals */}
                  <rect x="324" y="196" width="142" height="58" rx="29" fill="#f2eaf9" fillOpacity="0.65" stroke="#4f3285" strokeWidth="1.7" strokeDasharray="4 3" />
                  <rect x="398" y="196" width="142" height="58" rx="29" fill="#e2f2d7" fillOpacity="0.65" stroke="#244019" strokeWidth="1.7" strokeDasharray="4 3" />

                  {/* 3 Replica circles: R1 (Write only), R2 (Overlap!), R3 (Read only) */}
                  <circle cx="362" cy="225" r="18" fill="#fff" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="362" y="229" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">R1</text>

                  <circle cx="432" cy="225" r="19" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.1" />
                  <text x="432" y="224" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2a2622">R2</text>
                  <text x="432" y="235" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#6b4910">v2 ✓</text>

                  <circle cx="502" cy="225" r="18" fill="#fff" stroke="#244019" strokeWidth="1.7" />
                  <text x="502" y="229" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">R3</text>

                  {/* Mini legend on right of quorum diagram */}
                  <text x="556" y="211" fontSize="9.2" fontWeight="800" fill="#4f3285">W = 2 (R1, R2)</text>
                  <text x="556" y="228" fontSize="9.2" fontWeight="800" fill="#244019">R = 2 (R2, R3)</text>
                  <rect x="554" y="235" width="96" height="19" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="602" y="248" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">R2 overlaps ✓</text>
                </>
              )}

              {/* STEP 4: REAL DB COMPARISON MATRIX */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="240" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  {/* Header row */}
                  <rect x="20" y="18" width="640" height="32" rx="14" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.2" />
                  <text x="36" y="38" fontSize="10" fontWeight="800" fill="#6f665c">DATABASE</text>
                  <text x="184" y="38" fontSize="10" fontWeight="800" fill="#6f665c">CAP</text>
                  <text x="248" y="38" fontSize="10" fontWeight="800" fill="#6f665c">PACELC DEFAULT</text>
                  <text x="380" y="38" fontSize="10" fontWeight="800" fill="#6f665c">TYPICAL SPEED</text>
                  <text x="486" y="38" fontSize="10" fontWeight="800" fill="#6f665c">BEST FIT</text>

                  {DB_MATRIX_ROWS.map((row, ri) => {
                    const y = 58 + ri * 32;
                    return (
                      <g key={row.db}>
                        <rect x="30" y={y} width="620" height="26" rx="8" fill={row.fill} stroke={row.stroke} strokeWidth="1.1" />
                        <text x="40" y={y + 17} fontSize="10.2" fontWeight="800" fill="#2a2622">{row.db}</text>
                        <text x="184" y={y + 17} fontSize="10" fontWeight="800" fill={row.stroke}>{row.cap}</text>
                        <text x="248" y={y + 17} fontSize="9.8" fontWeight="800" fill={row.stroke}>{row.pacelc}</text>
                        <text x="380" y={y + 17} fontSize="9.6" fontWeight="700" fill="#4f473f">{row.latency}</text>
                        <text x="486" y={y + 17} fontSize="9.4" fontWeight="700" fill="#2a2622">{row.best}</text>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="CAP nuance steps">
                {NUANCE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />CA myth</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />CAP C (Linearizable)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />ACID C / CP</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />AP / EL fast path</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {NUANCE_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT CAP / PACELC PROFILE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "bank",
    title: "1 · Bank Ledger",
    signal: "Money transfers & ATM withdrawals — zero double-spend allowed",
    winner: "pcec" as const,
    winnerTone: "db" as const,
    winnerLabel: "CP / PC-EC",
    winnerTools: "Spanner · CockroachDB · Sync Quorum",
    why: "Under CP (Consistency + Partition Tolerance) and PC/EC (Partition→Consistency / Else→Consistency), an isolated branch pauses with HTTP 503 (Service Unavailable) instead of letting someone withdraw the same $500 twice.",
    watchOut: "Cross-region quorum adds ~100–120 ms (milliseconds) per write — keep primary regions close to users to stay snappy.",
    pcecNote: "Winner! Zero double-spend, always linearizable ✓",
    paelNote: "Dangerous: split nodes could let $500 withdraw twice!",
    hybridNote: "Only if every debit still hits strong quorum",
  },
  {
    id: "cart",
    title: "2 · Shopping Cart",
    signal: "Global shoppers adding items — never block a customer from buying",
    winner: "pael" as const,
    winnerTone: "server" as const,
    winnerLabel: "AP / PA-EL",
    winnerTools: "DynamoDB · Cassandra · CRDT Merge",
    why: "Amazon's classic Dynamo paper chose AP (Availability + Partition Tolerance) and PA/EL (Partition→Availability / Else→Latency): keep the Add-to-Cart button working in ~5 ms (milliseconds) and merge any duplicate items cleanly later.",
    watchOut: "Use CRDTs (Conflict-free Replicated Data Types) or set-union merges so removed items do not mysteriously reappear; switch to CP at final checkout.",
    pcecNote: "Too brittle: a brief region hiccup blocks shoppers!",
    paelNote: "Winner! Always-on cart (~5 ms) + union merge ✓",
    hybridNote: "Switch to CP only on the final Pay button",
  },
  {
    id: "catalog",
    title: "3 · Product Catalog",
    signal: "Millions of reads per second — 2-second stale description is harmless",
    winner: "pael" as const,
    winnerTone: "server" as const,
    winnerLabel: "AP / PA-EL",
    winnerTools: "Read Replicas · CDN · DynamoDB",
    why: "A Product Catalog is 99% reads. PA/EL (Partition→Availability / Else→Latency) serves product titles and images locally in ~5 ms (milliseconds) under BASE (Basically Available, Soft state, Eventual consistency) without cross-region quorum stalls.",
    watchOut: "Re-verify the live price and stock count with a strong CP check when the shopper enters Checkout.",
    pcecNote: "Wastes ~120 ms on every browse for zero user gain",
    paelNote: "Winner! Local ~5 ms reads scale globally ✓",
    hybridNote: "Great pair: AP catalog + CP checkout price check",
  },
  {
    id: "seats",
    title: "4 · Seat Booking",
    signal: "Concert tickets & airline seat 14A — cannot sell 1 seat to 2 people",
    winner: "pcec" as const,
    winnerTone: "db" as const,
    winnerLabel: "CP / PC-EC",
    winnerTools: "CockroachDB · Postgres Quorum · Locks",
    why: "Seat inventory is strictly scarce. CP (Consistency + Partition Tolerance) and PC/EC (Partition→Consistency / Else→Consistency) guarantee only one buyer claims Seat 14A; everyone else gets a clean retry or sold-out message.",
    watchOut: "Use AP / cached read replicas for browsing the seat map, and reserve CP strictly for the 10-minute seat-hold lock.",
    pcecNote: "Winner! Guarantees 1 seat = 1 buyer, zero double-book ✓",
    paelNote: "Disaster: two fans show up with tickets for Seat 14A!",
    hybridNote: "Browse map via AP, lock seat via CP/EC",
  },
] as const;

export function CapChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "pcec",
      label: "CP / PC-EC (Strong Consistency)",
      icon: "/icons/cap/cap-triangle.jpg",
      y: 18,
      note: c.pcecNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "pcec",
    },
    {
      key: "pael",
      label: "AP / PA-EL (Fast & Always On)",
      icon: "/icons/cap/pacelc-scale.jpg",
      y: 74,
      note: c.paelNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "pael",
    },
    {
      key: "hybrid",
      label: "Hybrid Split (AP Browse + CP Pay)",
      icon: "/icons/cap/partition-split.jpg",
      y: 130,
      note: c.hybridNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: false,
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic interview workloads to CP / PC-EC (Consistency + Partition Tolerance / Partition→Consistency, Else→Consistency) or AP / PA-EL (Availability + Partition Tolerance / Partition→Availability, Else→Latency) in 5 seconds.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing CP/EC versus PA/EL database architectures for ${c.title}`}>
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
              <text x="382" y={lane.y + 21} fontSize="11.2" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.4" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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
          <div className={s.proBox}><b>✓ Why pick?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {c.watchOut}</div>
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
    say: "Point at the Distributed DB (Database) Hub: Every multi-node system must tolerate Network Partitions (P), so we choose CP (Consistency + Partition Tolerance) or AP (Availability + Partition Tolerance) during splits, and use PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) to trade latency (~5 ms / milliseconds) vs consistency (~120 ms / milliseconds) in normal traffic.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Why Not CA?",
    say: "Point at Branch 1 (CAP & Partitions): You cannot build a distributed CA (Consistency + Availability) database because cables, switches, and cloud zones inevitably drop packets. Partition Tolerance (P) is mandatory — only a single-node database avoids network splits.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · CAP C vs ACID C",
    say: "Point at Branch 2 (CAP C vs ACID C): CAP (Consistency, Availability, Partition Tolerance) Consistency means Linearizability across replicas (every node returns the latest write). ACID (Atomicity, Consistency, Isolation, Durability) Consistency means database invariants like balance >= 0 and unique keys.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Why PACELC?",
    say: "Point at Branch 3 (PACELC & Hybrids): CAP only applies during rare network partitions. PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) explains the other 99.9% of healthy traffic — Spanner & CockroachDB choose PC/EC (Partition→Consistency / Else→Consistency) at ~120 ms (milliseconds), while DynamoDB & Cassandra choose PA/EL (Partition→Availability / Else→Latency) at ~5 ms (milliseconds).",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Mix CP & AP",
    say: "Point at Branch 3 wire (Per-Op Mix): Real apps never pick one CAP label globally. In one e-commerce system, run CP (Consistency + Partition Tolerance) for Checkout & Seat Booking (rejecting minority writes with HTTP 503 — Service Unavailable) and AP (Availability + Partition Tolerance) under BASE (Basically Available, Soft state, Eventual consistency) for Carts, Likes, and Catalog browsing.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: 'Q1 · Why can\'t a distributed DB (Database) be "CA"?',
    a: "Real networks always experience partitions, so Partition Tolerance (P) is mandatory — leaving only CP (Consistency + Partition Tolerance) or AP (Availability + Partition Tolerance).",
  },
  {
    tab: 2,
    q: "Q2 · How is CAP C different from ACID C?",
    a: "CAP (Consistency, Availability, Partition Tolerance) C means Linearizability across replicas; ACID (Atomicity, Consistency, Isolation, Durability) C means schema and business invariants.",
  },
  {
    tab: 3,
    q: "Q3 · Why do senior engineers bring up PACELC?",
    a: "PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) captures the healthy-network Latency (~5 ms / milliseconds) vs Consistency (~120 ms / milliseconds) trade-off.",
  },
  {
    tab: 4,
    q: "Q4 · Can one application use both CP and AP?",
    a: "Yes — use CP / PC-EC for Checkout, Bank Ledgers, and Seat Booking, and AP / PA-EL for Shopping Carts, Product Catalogs, and Likes.",
  },
] as const;

const PITCH_30S =
  "In any distributed DB (Database), network failures are unavoidable, so Partition Tolerance (P) is mandatory — distributed CA does not exist. Under CAP (Consistency, Availability, Partition Tolerance), a partition forces a choice between CP (Consistency + Partition Tolerance), where the minority side rejects writes with HTTP 503 (Service Unavailable) to prevent stale reads or double-spends, and AP (Availability + Partition Tolerance), which stays online under BASE (Basically Available, Soft state, Eventual consistency) and reconciles later. Because partitions are rare, I also apply PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency): in healthy traffic, PC/EC (Partition→Consistency / Else→Consistency) stores like Spanner and CockroachDB pay ~120 ms (milliseconds) for cross-region quorum, while PA/EL (Partition→Availability / Else→Latency) stores like DynamoDB and Cassandra reply locally in ~5 ms (milliseconds). Finally, I separate CAP Consistency (linearizability) from ACID (Atomicity, Consistency, Isolation, Durability) Consistency (schema rules) and tune per feature — CP for checkout and ledgers, AP for catalogs and carts.";

const MEMORY_PILLS = [
  "Distributed CA = Myth (P Is Mandatory)",
  "CP = Reject Minority (HTTP 503)",
  "AP = Stay Online (BASE + Reconcile)",
  "PACELC = Else Trade Latency (~5 ms) vs C (~120 ms)",
  "CAP C (Linearizable) ≠ ACID C (Schema Rules)",
  "Mix Per Feature: CP Checkout + AP Catalog",
];

export function CapInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showCap = idx === 0 || idx === 1;
  const showAcid = idx === 0 || idx === 2;
  const showPacelc = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Distributed DB (Database) to CAP (Consistency, Availability, Partition Tolerance) &amp; Partitions, CAP C vs ACID (Atomicity, Consistency, Isolation, Durability) C, and PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) &amp; Per-Operation Mix.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Distributed DB to CAP and Partitions, CAP C versus ACID C, and PACELC with Hybrid App choices">
          {/* Zero-overlap PanelLink anchor (top-half on top rim, bottom-half on bottom rim) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Distributed DB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Distributed DB</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Multi-Node Cluster</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showCap ? "#a8402f" : "#d6cfc4"} strokeWidth={showCap ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showAcid ? "#1e3568" : "#d6cfc4"} strokeWidth={showAcid ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showPacelc ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showPacelc ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showCap && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showAcid && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showPacelc && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Per-Op Mix pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="202" width="144" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                CP Pay + AP Browse ✓
              </text>
            </g>
          )}

          {/* Branch 1: CAP & Partitions */}
          <g opacity={showCap ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 1 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/cap/partition-split.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#7c271b">1 · CAP &amp; Partitions</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">No CA · CP (503) vs AP (BASE)</text>
          </g>

          {/* Branch 2: CAP C vs ACID C */}
          <g opacity={showAcid ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 2 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/cap/cap-triangle.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#1e3568">2 · CAP C ≠ ACID C</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Linearizable ≠ Schema Invariants</text>
          </g>

          {/* Branch 3: PACELC & Per-Op Mix */}
          <g opacity={showPacelc ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/cap/pacelc-scale.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · PACELC &amp; Hybrids</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">PC/EC (120 ms) vs PA/EL (5 ms)</text>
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
          <small>Step 1 · Clarify</small>
          <span>Ask: can this feature tolerate stale reads or brief downtime?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Apply PACELC</small>
          <span>State both partition behavior (CP/AP) and healthy latency (~5 ms vs ~120 ms).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Mix Per Feature</small>
          <span>Pair CP/EC checkout &amp; ledgers with AP/EL catalogs &amp; carts.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Partition Tolerance (P) is mandatory in distributed DBs (Databases). I apply PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) per operation: PC/EC (Spanner/CockroachDB) for checkout and ledgers, and PA/EL (DynamoDB/Cassandra) for fast catalogs and carts.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will pick a CA database so we get both Consistency and Availability, and CAP C is the same thing as ACID C.&rdquo;
        </div>
      </div>
    </div>
  );
}
