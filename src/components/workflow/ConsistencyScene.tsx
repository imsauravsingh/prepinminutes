"use client";

/*
 * Bespoke white-stage visual scenes for Consistency Models:
 *   1. ConsistencyPillarsScene   (Step 1, moments: 3) — Strong vs Causal vs Eventual + animated mini overview SVG + At a glance 4-pointer card
 *   2. ConsistencySpectrumScene  (Step 2, moments: 8) — What, Why & Where, Stale Read + 5-step Guarantees sub-strip (Linearizable → Eventual)
 *   3. ConsistencySessionScene   (Step 3, moments: 6) — Session guarantees: Read-Your-Writes, Monotonic Reads, Monotonic Writes, Writes-Follow-Reads, Real Patterns
 *   4. ConsistencySystemsScene   (Step 4, moments: 4) — 2x2 spotlight grid of real system categories with top/bottom outer-rim anchors
 *   5. ConsistencyChooseScene    (Step 5, moments: 4) — 4 real-world scenarios + animated winning architecture lane + Why pick / When to switch
 *   6. ConsistencyInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s pitch + Copy button
 */

import { useState } from "react";
import s from "./ConsistencyScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE CONSISTENCY PILLARS (moments: 3)
 * ========================================================================== */

const PILLARS = [
  {
    id: "db" as const,
    title: "1 · Strong",
    icon: "/icons/consistency/strong-lock.jpg",
    badge: "1 of 3",
    meta: "Every reader sees the latest write immediately — behaves like one single copy",
    heading: "Strong Consistency (Linearizability) — At a glance",
    tag: "Real-Time Lock · ~80–150 ms",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A live stock ticker on one central board: the moment a price changes, every trader in the room sees the exact new number.",
      },
      {
        label: "Core guarantee",
        text: "Once write(x = 2) finishes, every subsequent read on any replica MUST return x = 2 — never stale x = 1.",
      },
      {
        label: "How it works",
        text: "Replicas coordinate via synchronous quorum (Paxos or Raft) before confirming the write back to the client.",
      },
      {
        label: "Best fit",
        text: "Bank balances, double-spend checks, concert seat locks, and distributed leader election.",
      },
    ],
    pro: "Zero stale reads and effortless mental model — your application behaves as if only one database machine existed.",
    con: "Higher write latency (~80–150 ms cross-region) and reduced availability whenever a network partition splits quorum.",
  },
  {
    id: "client" as const,
    title: "2 · Causal",
    icon: "/icons/consistency/causal-chain.jpg",
    badge: "2 of 3",
    meta: "Cause always appears before effect everywhere, while unrelated events run freely",
    heading: "Causal Consistency — At a glance",
    tag: "Cause → Effect · ~10–30 ms",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A comment thread: nobody ever sees Reply B ('I agree!') before seeing Post A ('Launch at 5 PM'), even if an unrelated Post C arrives anytime.",
      },
      {
        label: "Core guarantee",
        text: "If operation B depends on operation A (A → B), every replica applies A before B. Concurrent unrelated writes can reorder.",
      },
      {
        label: "How it works",
        text: "Clients and replicas attach logical metadata — Vector Clocks or Lamport Timestamps — to track causal dependencies.",
      },
      {
        label: "Best fit",
        text: "Social comment threads, team chat apps, collaborative documents, and multi-region user sessions.",
      },
    ],
    pro: "Strongest model that stays highly available during network partitions while preventing confusing out-of-order replies.",
    con: "Requires tracking dependency metadata (vector clocks or session tokens) and still needs conflict handling for concurrent writes.",
  },
  {
    id: "server" as const,
    title: "3 · Eventual",
    icon: "/icons/consistency/eventual-clock.jpg",
    badge: "3 of 3",
    meta: "Replies locally in ~5 ms; replicas briefly differ and converge once writes pause",
    heading: "Eventual Consistency — At a glance",
    tag: "Fast & Available · ~5 ms",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Updating your phone number across DNS (Domain Name System) or telling friends one by one — everyone hears the new number soon, just not at the exact same millisecond.",
      },
      {
        label: "Core guarantee",
        text: "If no new writes occur to key x, all healthy replicas will eventually converge to the exact same value x = 2.",
      },
      {
        label: "How it works",
        text: "Writes commit locally and spread asynchronously via background gossip, anti-entropy Merkle trees, or read repair.",
      },
      {
        label: "Best fit",
        text: "Video view counters, product catalogs, social likes, shopping carts, and global DNS (Domain Name System).",
      },
    ],
    pro: "Blazing local speed (~5 ms) and maximum uptime even when trans-oceanic network links drop.",
    con: "Readers can observe stale data briefly, and concurrent edits require LWW (Last-Write-Wins) or CRDT (Conflict-free Replicated Data Type) merges.",
  },
] as const;

export function ConsistencyPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Compare the three foundational consistency families — Strong, Causal, and Eventual — and see how each trades read freshness against latency and uptime across replicas.
        </span>
      </div>

      <div className={s.grid3}>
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
        <div className={s.miniSvgFrame}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 120" role="img" aria-label="Strong consistency timeline lock: write x=2 locks across Node A and Node B so every reader immediately sees x=2">
              {/* Wires */}
              <path d="M 154 60 L 246 60" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 386 60 L 452 34" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 386 60 L 452 86" stroke="#4f3285" strokeWidth="2.1" fill="none" />

              {/* Animated packets painted BEFORE boxes */}
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 154 60 L 246 60" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 386 60 L 452 34" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 386 60 L 452 86" />
              </circle>

              {/* Writer */}
              <rect x="16" y="24" width="138" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="85" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Write x = 2</text>
              <text x="85" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">t = 1 → t = 2</text>
              <text x="85" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f3285">Sync commit</text>

              {/* Global timeline lock */}
              <rect x="246" y="22" width="140" height="76" rx="12" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
              <text x="316" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Global Lock</text>
              <text x="316" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Quorum agrees</text>
              <text x="316" y="81" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">1 linear timeline</text>

              {/* Node A & Node B */}
              <rect x="452" y="12" width="212" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="466" y="31" fontSize="10.8" fontWeight="800" fill="#244019">Node A Read → x = 2 ✓</text>
              <text x="466" y="46" fontSize="9" fontWeight="700" fill="#4f473f">Fresh immediately at t = 2</text>

              <rect x="452" y="64" width="212" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="466" y="83" fontSize="10.8" fontWeight="800" fill="#244019">Node B Read → x = 2 ✓</text>
              <text x="466" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Never returns stale x = 1</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 120" role="img" aria-label="Causal consistency arrows showing Post A causes Reply B across all replicas while unrelated Post C can arrive independently">
              {/* Wires */}
              <path d="M 164 40 L 258 40" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 404 40 L 466 40" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 164 90 L 466 90" stroke="#b7852b" strokeWidth="1.8" strokeDasharray="5 4" fill="none" />

              {/* Animated packets painted BEFORE boxes */}
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 164 40 L 258 40" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 404 40 L 466 40" />
              </circle>
              <circle r="3.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.6s" path="M 164 90 L 466 90" />
              </circle>

              {/* Cause A */}
              <rect x="16" y="14" width="148" height="50" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="90" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Cause · Post A</text>
              <text x="90" y="51" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Clock [1, 0]</text>

              {/* Arrow badge */}
              <rect x="182" y="27" width="58" height="24" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
              <text x="211" y="43" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">A → B</text>

              {/* Effect B */}
              <rect x="258" y="14" width="146" height="50" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="331" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Effect · Reply B</text>
              <text x="331" y="51" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Depends on A [2, 0]</text>

              {/* All Replicas */}
              <rect x="466" y="14" width="198" height="50" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="565" y="35" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Every Replica: A then B ✓</text>
              <text x="565" y="51" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Never shows Reply B alone</text>

              {/* Unrelated C */}
              <rect x="16" y="72" width="148" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="90" y="94" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Unrelated · Post C</text>

              <rect x="466" y="72" width="198" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="565" y="94" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">C can arrive in any order</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 120" role="img" aria-label="Eventual consistency diagram showing Node A at x=2 and Node B briefly at x=1 before async gossip converges both to x=2">
              {/* Diverge then converge wires */}
              <path d="M 148 60 L 222 32 L 420 32 L 486 60" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 148 60 L 222 88 L 420 88 L 486 60" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />

              {/* Animated packets painted BEFORE boxes */}
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.2s" path="M 148 60 L 222 32 L 420 32 L 486 60" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.5s" repeatCount="indefinite" begin="-1.1s" path="M 148 60 L 222 88 L 420 88 L 486 60" />
              </circle>

              {/* Local Write */}
              <rect x="16" y="26" width="132" height="68" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="82" y="52" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Write x = 2</text>
              <text x="82" y="69" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Local OK (~5 ms)</text>
              <text x="82" y="83" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">Async gossip →</text>

              {/* Diverged middle */}
              <rect x="222" y="12" width="198" height="40" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="321" y="30" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Node A · x = 2 (fresh)</text>
              <text x="321" y="44" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Updated locally right away</text>

              <rect x="222" y="68" width="198" height="40" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="321" y="86" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">Node B · x = 1 (stale window)</text>
              <text x="321" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Gossip packet still in flight</text>

              {/* Converged */}
              <rect x="486" y="24" width="178" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="575" y="51" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Converged ✓</text>
              <text x="575" y="68" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Node A = 2 · Node B = 2</text>
              <text x="575" y="83" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">Once writes stop, all match</text>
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
 * 2. STEP 2 — CONSISTENCY SPECTRUM (moments: 8)
 * ========================================================================== */

const SPECTRUM_STEPS = [
  {
    pill: "1 · What",
    state: "Contract for reads",
    tone: "info" as const,
    note: "A Consistency Model is the exact promise a distributed database makes about what value a read can return after a write (x = 1 → x = 2) when multiple replicas exist.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "1 box vs 2+ replicas",
    tone: "warn" as const,
    note: "On 1 single machine, every read hits the same disk — no lag exists. Once you replicate across zones or continents for uptime and low latency, replication delay creates the consistency spectrum.",
    anchor: { x: 506, y: 18 },
  },
  {
    pill: "3 · Stale Read",
    state: "Lag window exposed",
    tone: "bad" as const,
    note: "Writer updates x = 1 → x = 2 on Node A at t = 1. While the replication message is still crossing the network, Reader 2 queries Node B and receives stale x = 1!",
    anchor: { x: 472, y: 248 },
  },
  {
    pill: "1/5 · Linearizable",
    state: "Real-time wall clock",
    tone: "db" as const,
    note: "Linearizability (Strong Consistency): once write(x = 2) returns at t = 2, EVERY subsequent read on Node A or Node B MUST return x = 2. Zero stale window — highest latency (~80–150 ms).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2/5 · Sequential",
    state: "Same global order",
    tone: "info" as const,
    note: "Sequential Consistency: every node sees all writes in the exact same order (x = 1 then x = 2), without a strict wall-clock lock — Node B may briefly return x = 1 as long as it never reorders writes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3/5 · Causal",
    state: "Cause before effect",
    tone: "info" as const,
    note: "Causal Consistency: if write(x = 2) causally follows x = 1 (like Reply B following Post A), every replica shows x = 1 before x = 2. Unrelated concurrent writes may appear in different orders.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4/5 · Read-Your-Writes",
    state: "Sticky writer freshness",
    tone: "ok" as const,
    note: "Read-Your-Writes (Session Guarantee): the writer who updated x = 2 is routed to Node A (or tracks a write token) so they immediately see x = 2, while other users may briefly see x = 1 on Node B.",
    anchor: { x: 226, y: 18 },
  },
  {
    pill: "5/5 · Eventual",
    state: "Converges asynchronously",
    tone: "warn" as const,
    note: "Eventual Consistency: Node B answers locally in ~5 ms with x = 1 while background gossip runs. Once writes stop, Node B converges to x = 2 — fastest reads, widest staleness window.",
    anchor: { x: 472, y: 248 },
  },
] as const;

const SPECTRUM_MAIN_PILLS = [
  { label: "1 · What", target: 0 },
  { label: "2 · Why & Where", target: 1 },
  { label: "3 · Stale Read", target: 2 },
  { label: "4 · Guarantees", target: 3 },
] as const;

const SPECTRUM_SUB_PILLS = [
  { label: "1/5 · Linearizable", target: 3 },
  { label: "2/5 · Sequential", target: 4 },
  { label: "3/5 · Causal", target: 5 },
  { label: "4/5 · Read-Your-Writes", target: 6 },
  { label: "5/5 · Eventual", target: 7 },
] as const;

export function ConsistencySpectrumScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SPECTRUM_STEPS.length - 1);
  const step = SPECTRUM_STEPS[idx];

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
      ? "What Is a Consistency Model?"
      : idx === 1
        ? "Why Replication Creates a Spectrum"
        : idx === 2
          ? "The Stale Read Problem (x = 1 → x = 2)"
          : `Spectrum · ${step.pill}`;

  const stageBadgeTone =
    idx === 2 ? "bad" : idx === 3 ? "db" : idx === 6 ? "server" : idx === 1 || idx === 7 ? "warn" : "client";

  const guaranteeMeta =
    idx === 3
      ? {
          nodeA: "x = 2 ✓",
          nodeB: "x = 2 ✓ (waits for sync)",
          nodeBFill: "#e2f2d7",
          nodeBStroke: "#244019",
          rule: "Wall-clock order: once write(x = 2) ends at t = 2, EVERY read sees x = 2",
          cost: "Strictest · ~80–150 ms cross-region",
        }
      : idx === 4
        ? {
            nodeA: "x = 1 → x = 2 ✓",
            nodeB: "x = 1 then x = 2 (same order)",
            nodeBFill: "#dfebf9",
            nodeBStroke: "#1e3568",
            rule: "Global order without wall-clock lock: Node B can trail slightly, never reverse",
            cost: "Ordered log · ~20–60 ms",
          }
        : idx === 5
          ? {
              nodeA: "x = 1 → x = 2 ✓",
              nodeB: "Cause x = 1 → Effect x = 2 ✓",
              nodeBFill: "#dfebf9",
              nodeBStroke: "#1e3568",
              rule: "Causal order preserved everywhere; unrelated key y can reorder freely",
              cost: "Available + Ordered · ~10–30 ms",
            }
          : idx === 6
            ? {
                nodeA: "Writer sees x = 2 ✓ (sticky)",
                nodeB: "Other user sees x = 1 (briefly)",
                nodeBFill: "#fff3d6",
                nodeBStroke: "#b7852b",
                rule: "Writer pinned to Leader / LSN (Log Sequence Number) token; others catch up soon",
                cost: "Great UX · ~5–20 ms",
              }
            : {
                nodeA: "x = 2 ✓ (local)",
                nodeB: "x = 1 → converges to x = 2",
                nodeBFill: "#fff3d6",
                nodeBStroke: "#b7852b",
                rule: "Async gossip: local reads answer in ~5 ms; replicas match once writes pause",
                cost: "Fastest & Always On · ~5 ms",
              };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow one write (x = 1 → x = 2) across Node A and Node B to see why stale reads happen and how the 5 guarantees step down from Linearizable to Eventual.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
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

        {/* 1-line sub-step strip visible whenever idx >= 3 */}
        {view === "step" && idx >= 3 && (
          <div className={s.subStepStrip} role="group" aria-label="Consistency guarantee sub-steps">
            <span className={s.subStepLabel}>Guarantees:</span>
            {SPECTRUM_SUB_PILLS.map((sp) => (
              <button
                key={sp.label}
                type="button"
                className={s.subPill}
                aria-pressed={idx === sp.target}
                onClick={() => pick(sp.target)}
              >
                {sp.label}
              </button>
            ))}
          </div>
        )}

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 266"
              role="img"
              aria-label="Consistency spectrum diagram showing write x=1 to x=2 on Node A and what readers see on Node A versus Node B"
            >
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 0: WHAT IS A CONSISTENCY MODEL? */}
              {idx === 0 && (
                <>
                  {/* Wires */}
                  <path d="M 164 88 L 244 88" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 436 88 L 516 58" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 436 88 L 516 122" stroke="#1e3568" strokeWidth="2.1" fill="none" />

                  {/* Animated packets BEFORE boxes */}
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 164 88 L 244 88" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 436 88 L 516 58" />
                  </circle>
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.3s" path="M 436 88 L 516 122" />
                  </circle>

                  {/* Top contract header */}
                  <rect x="196" y="18" width="288" height="32" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="38" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    The Read-After-Write Contract
                  </text>

                  {/* Writer */}
                  <rect x="20" y="54" width="144" height="68" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="92" y="82" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Writer</text>
                  <text x="92" y="100" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">write(x = 1 → 2)</text>

                  {/* Replicated Cluster */}
                  <rect x="244" y="56" width="192" height="68" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="340" y="83" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Replicated Store</text>
                  <text x="340" y="101" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Node A (US) ↔ Node B (EU)</text>

                  {/* Reader 1 & Reader 2 */}
                  <rect x="516" y="34" width="144" height="48" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="588" y="55" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Reader 1 (Node A)</text>
                  <text x="588" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Sees x = 2</text>

                  <rect x="516" y="96" width="144" height="48" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="588" y="117" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6b4910">Reader 2 (Node B)</text>
                  <text x="588" y="133" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Sees x = 1 or x = 2?</text>

                  {/* Bottom spectrum bar */}
                  <rect x="20" y="168" width="640" height="80" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="340" y="191" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2622">
                    The Consistency Spectrum (Stronger Guarantee ←→ Lower Latency)
                  </text>
                  <rect x="34" y="203" width="118" height="32" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="93" y="223" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">Linearizable</text>

                  <rect x="160" y="203" width="112" height="32" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="216" y="223" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">Sequential</text>

                  <rect x="280" y="203" width="104" height="32" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="332" y="223" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">Causal</text>

                  <rect x="392" y="203" width="136" height="32" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="460" y="223" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Read-Your-Writes</text>

                  <rect x="536" y="203" width="110" height="32" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="591" y="223" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Eventual</text>
                </>
              )}

              {/* STEP 1: WHY & WHERE */}
              {idx === 1 && (
                <>
                  {/* Left box: Single Machine */}
                  <rect x="20" y="18" width="292" height="172" rx="15" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.7" />
                  <text x="166" y="44" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#5b534a">
                    1 Single Database Box
                  </text>
                  <rect x="78" y="60" width="176" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="166" y="86" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Single Disk · x = 2</text>
                  <text x="166" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Zero replication lag</text>
                  <text x="166" y="148" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#5b534a">
                    Always fresh, but 1 crash = full outage
                  </text>
                  <text x="166" y="168" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">
                    Slow for users on another continent
                  </text>

                  {/* Right box: Multi-Region Replicas */}
                  <rect x="336" y="18" width="324" height="172" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="498" y="44" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    2+ Replicas Across Cities
                  </text>

                  {/* Replication wire + animated dot BEFORE node boxes */}
                  <path d="M 454 96 L 542 96" stroke="#1e3568" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 454 96 L 542 96" />
                  </circle>

                  <rect x="352" y="64" width="102" height="64" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="403" y="90" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Node A</text>
                  <text x="403" y="108" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">x = 2</text>

                  <rect x="542" y="64" width="102" height="64" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="593" y="90" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Node B</text>
                  <text x="593" y="108" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">x = 1 (lag)</text>

                  <text x="498" y="152" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">
                    Speed of light (~70 ms US ↔ EU) creates lag
                  </text>
                  <text x="498" y="170" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Wait for Node B (Strong) or reply fast (Eventual)?
                  </text>

                  {/* Bottom takeaway */}
                  <rect x="20" y="206" width="640" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="232" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    Rule: Physics prevents instant global copying — consistency models choose how to handle the gap!
                  </text>
                </>
              )}

              {/* STEP 2: STALE READ IN ACTION */}
              {idx === 2 && (
                <>
                  {/* Timeline axis */}
                  <line x1="60" y1="36" x2="640" y2="36" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="4 4" />
                  <text x="90" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6f665c">t = 0</text>
                  <text x="230" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6f665c">t = 1 (Write)</text>
                  <text x="430" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">t = 2 (Lag window!)</text>
                  <text x="600" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">t = 3 (Synced)</text>

                  {/* Lanes */}
                  <line x1="120" y1="90" x2="640" y2="90" stroke="#1e3568" strokeWidth="2.2" />
                  <line x1="120" y1="184" x2="640" y2="184" stroke="#b7852b" strokeWidth="2.2" />

                  {/* Async replication diagonal wire */}
                  <path d="M 274 114 L 548 160" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 274 114 L 548 160" />
                  </circle>

                  {/* Lane Labels */}
                  <rect x="18" y="66" width="96" height="48" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="66" y="88" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Node A</text>
                  <text x="66" y="104" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Leader</text>

                  <rect x="18" y="160" width="96" height="48" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="66" y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Node B</text>
                  <text x="66" y="198" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Follower</text>

                  {/* Node A events */}
                  <rect x="174" y="64" width="132" height="50" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="240" y="85" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">write(x = 1 → 2)</text>
                  <text x="240" y="102" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">Committed ✓</text>

                  <rect x="364" y="66" width="136" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="432" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Reader 1 → x = 2</text>
                  <text x="432" y="102" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Fresh read ✓</text>

                  {/* Node B events */}
                  <rect x="356" y="158" width="158" height="52" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="435" y="180" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#a8402f">Reader 2 → x = 1 !</text>
                  <text x="435" y="197" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Stale read during lag</text>

                  <rect x="536" y="160" width="120" height="48" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="596" y="181" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Applies x = 2</text>
                  <text x="596" y="197" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Now caught up ✓</text>

                  {/* Bottom warning pill */}
                  <rect x="132" y="222" width="468" height="28" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="366" y="240" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">
                    Replication packet still in flight → Reader 2 sees old x = 1 after x = 2 committed!
                  </text>
                </>
              )}

              {/* STEPS 3..7: THE 5 GUARANTEES */}
              {idx >= 3 && (
                <>
                  {/* Top timeline header */}
                  <rect x="148" y="18" width="384" height="32" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="38" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#2a2622">
                    {step.pill} · {guaranteeMeta.cost}
                  </text>

                  {/* Horizontal timeline lines */}
                  <line x1="126" y1="96" x2="648" y2="96" stroke="#1e3568" strokeWidth="2.2" />
                  <line x1="126" y1="176" x2="648" y2="176" stroke={guaranteeMeta.nodeBStroke} strokeWidth="2.2" />

                  {/* Sync / replication wire */}
                  <path
                    d={idx === 3 ? "M 262 120 L 262 152" : "M 262 120 L 420 152"}
                    stroke={idx === 3 ? "#4f3285" : "#244019"}
                    strokeWidth="2.2"
                    strokeDasharray={idx === 3 ? undefined : "5 4"}
                    fill="none"
                  />
                  {/* Animated dot painted BEFORE boxes */}
                  <circle r="4.1" fill={idx === 3 ? "#4f3285" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion
                      dur={idx === 3 ? "1.3s" : "2.0s"}
                      repeatCount="indefinite"
                      begin="-0.3s"
                      path={idx === 3 ? "M 262 120 L 262 152" : "M 262 120 L 420 152"}
                    />
                  </circle>

                  {/* Node labels */}
                  <rect x="18" y="72" width="102" height="48" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="69" y="94" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Node A</text>
                  <text x="69" y="110" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Write target</text>

                  <rect x="18" y="152" width="102" height="48" rx="11" fill={guaranteeMeta.nodeBFill} stroke={guaranteeMeta.nodeBStroke} strokeWidth="1.7" />
                  <text x="69" y="174" textAnchor="middle" fontSize="11" fontWeight="800" fill={guaranteeMeta.nodeBStroke}>Node B</text>
                  <text x="69" y="190" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Replica</text>

                  {/* Write box on Node A */}
                  <rect x="158" y="70" width="166" height="52" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="241" y="92" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">write(x = 1 → 2)</text>
                  <text x="241" y="109" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    {idx === 3 ? "Waits for Node B sync" : "Commits on Node A"}
                  </text>

                  {/* Reader on Node A */}
                  <rect x="378" y="70" width="262" height="52" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="509" y="92" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Read on Node A
                  </text>
                  <text x="509" y="109" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    {guaranteeMeta.nodeA}
                  </text>

                  {/* Reader on Node B */}
                  <rect x="378" y="150" width="262" height="52" rx="11" fill={guaranteeMeta.nodeBFill} stroke={guaranteeMeta.nodeBStroke} strokeWidth="1.8" />
                  <text x="509" y="172" textAnchor="middle" fontSize="10.4" fontWeight="800" fill={guaranteeMeta.nodeBStroke}>
                    Read on Node B
                  </text>
                  <text x="509" y="189" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    {guaranteeMeta.nodeB}
                  </text>

                  {/* Bottom rule pill */}
                  <rect x="28" y="220" width="624" height="30" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="239" textAnchor="middle" fontSize="9.7" fontWeight="800" fill="#6b4910">
                    {guaranteeMeta.rule}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Consistency spectrum steps">
                {SPECTRUM_MAIN_PILLS.map((mp) => {
                  const pressed = mp.target === 3 ? idx >= 3 : idx === mp.target;
                  return (
                    <button
                      key={mp.label}
                      type="button"
                      className={s.pillCompact}
                      aria-pressed={pressed}
                      onClick={() => pick(mp.target)}
                    >
                      {mp.label}
                    </button>
                  );
                })}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Linearizable / Write</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Sequential / Causal</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Fresh read</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Stale window</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SPECTRUM_STEPS.map((st, i) => (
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
 * 3. STEP 3 — SESSION GUARANTEES (moments: 6)
 * ========================================================================== */

const SESSION_STEPS = [
  {
    pill: "1 · What & Why",
    state: "User-centric sanity",
    tone: "info" as const,
    note: "Even when a database is eventually consistent globally, one single user should never feel like the app is broken — Session Guarantees protect a user's own timeline across page reloads.",
    anchor: { x: 340, y: 18 },
    badTitle: "Without Session Guarantees",
    badText: "Edit bio → refresh → old bio returns! Or refresh feed → time jumps backwards!",
    goodTitle: "With Session Guarantees",
    goodText: "Client carries a session token (version / timestamp) so reads never go backwards.",
  },
  {
    pill: "2 · Own Writes",
    state: "Own edit stays visible",
    tone: "ok" as const,
    note: "Read-Your-Writes: after Maya saves her new profile photo on Primary, her very next reload MUST show the new photo — never an older replica that has not caught up yet.",
    anchor: { x: 472, y: 18 },
    badTitle: "Broken UX",
    badText: "Maya saves 'Bio v2' → hits lagging Follower → sees 'Bio v1' and thinks save failed.",
    goodTitle: "Read-Your-Writes ✓",
    goodText: "Route Maya to Primary or wait until Follower LSN (Log Sequence Number) >= v2.",
  },
  {
    pill: "3 · Mono Reads",
    state: "Never jump backwards",
    tone: "info" as const,
    note: "Monotonic Reads: once Maya reads version v2 of a feed, her next refresh MUST return v2 or newer (v3) — never jump backwards to an older replica still holding v1.",
    anchor: { x: 472, y: 18 },
    badTitle: "Time-Travel Bug",
    badText: "Refresh 1 hits Fresh Replica (3 comments) → Refresh 2 hits Slow Replica (1 comment)!",
    goodTitle: "Monotonic Reads ✓",
    goodText: "Pin Maya's session to the same replica or enforce min_version >= 2 on every read.",
  },
  {
    pill: "4 · Mono Writes",
    state: "Writes stay in order",
    tone: "db" as const,
    note: "Monotonic Writes: if Maya edits a doc to v1 and then v2, every replica MUST apply v1 before v2 — otherwise a delayed v1 packet could overwrite newer v2!",
    anchor: { x: 472, y: 246 },
    badTitle: "Lost Newer Edit",
    badText: "Replica B applies v2 first, then delayed v1 arrives and silently reverts Maya's doc!",
    goodTitle: "Monotonic Writes ✓",
    goodText: "Sequence numbers per user session ensure every replica applies v1 → v2 in order.",
  },
  {
    pill: "5 · Follow Reads",
    state: "Reply stays after Post",
    tone: "warn" as const,
    note: "Writes-Follow-Reads: if Leo reads Maya's Post A and then writes Reply B, every replica must store Post A before Reply B so other readers never see an orphaned reply.",
    anchor: { x: 472, y: 246 },
    badTitle: "Orphaned Reply",
    badText: "Leo reads Post A on Node A, writes Reply B to Node B — others see Reply B with no Post A!",
    goodTitle: "Writes-Follow-Reads ✓",
    goodText: "Reply B carries dependency token [Post A] so Node B waits for Post A before showing B.",
  },
  {
    pill: "6 · Patterns",
    state: "How teams build it",
    tone: "ok" as const,
    note: "Production teams implement session guarantees without paying global linearizability cost: sticky leader routing for 5 seconds after a write, or passing a read-your-writes LSN (Log Sequence Number) cookie.",
    anchor: { x: 340, y: 246 },
    badTitle: "Expensive Way",
    badText: "Force global synchronous quorum on every single read (~120 ms everywhere).",
    goodTitle: "Smart Production Patterns ✓",
    goodText: "1) Sticky Leader window (5s) · 2) Session LSN / Version Cookie · 3) Consistent-Hash Pinning.",
  },
] as const;

export function ConsistencySessionScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SESSION_STEPS.length - 1);
  const step = SESSION_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 1 || idx === 5 ? "server" : idx === 3 ? "db" : idx === 4 ? "warn" : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 4 user-centric Session Guarantees — so a user never sees their own edit vanish or watches their feed jump backwards in time.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Session Guarantees · {step.pill}</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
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
            <svg
              className={s.svg}
              viewBox="0 0 680 264"
              role="img"
              aria-label={`User-centric session guarantee timeline for ${step.pill}`}
            >
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left User Session Box */}
              <rect x="18" y="48" width="136" height="164" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <text x="86" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">User Session</text>
              <text x="86" y="104" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Maya&apos;s Browser</text>
              <rect x="32" y="120" width="108" height="32" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
              <text x="86" y="140" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">
                {idx === 0
                  ? "token: v2"
                  : idx === 1
                    ? "write(bio = v2)"
                    : idx === 2
                      ? "seen >= v2"
                      : idx === 3
                        ? "w1 → w2"
                        : idx === 4
                          ? "read A → write B"
                          : "LSN cookie"}
              </text>
              <text x="86" y="182" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">
                Single client view
              </text>

              {/* Wires from User Session to Top (Good) and Bottom (Bad) timelines */}
              <path d="M 154 96 L 236 66 L 288 66" stroke="#244019" strokeWidth="2.3" fill="none" />
              <path d="M 154 164 L 236 194 L 288 194" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="5 4" fill="none" />

              {/* Animated client dots painted BEFORE boxes */}
              <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 154 96 L 236 66 L 288 66" />
              </circle>
              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin="-1.0s" path="M 154 164 L 236 194 L 288 194" />
              </circle>

              {/* Top Card: Guaranteed Timeline (Good) */}
              <rect x="288" y="18" width="372" height="106" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
              <text x="306" y="42" fontSize="11.6" fontWeight="800" fill="#244019">{step.goodTitle}</text>
              <text x="306" y="61" fontSize="9.6" fontWeight="700" fill="#2a2622">{step.goodText}</text>

              {/* Mini timeline pills inside Good box */}
              <rect x="306" y="76" width="104" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
              <text x="358" y="96" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                {idx === 1
                  ? "1. Save v2"
                  : idx === 2
                    ? "1. Read v2"
                    : idx === 3
                      ? "1. Apply v1"
                      : idx === 4
                        ? "1. Store Post A"
                        : idx === 5
                          ? "Sticky 5s"
                          : "1. Write v2"}
              </text>
              <text x="424" y="96" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">→</text>
              <rect x="438" y="76" width="104" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
              <text x="490" y="96" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                {idx === 1
                  ? "2. Read v2 ✓"
                  : idx === 2
                    ? "2. Read v2/v3 ✓"
                    : idx === 3
                      ? "2. Apply v2 ✓"
                      : idx === 4
                        ? "2. Show Reply B ✓"
                        : idx === 5
                          ? "LSN Token ✓"
                          : "2. Always >= v2 ✓"}
              </text>
              <rect x="554" y="76" width="92" height="32" rx="9" fill="#244019" />
              <text x="600" y="96" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#fff">
                Safe UX ✓
              </text>

              {/* Bottom Card: Broken Without Guarantee (Bad) */}
              <rect x="288" y="140" width="372" height="106" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
              <text x="306" y="164" fontSize="11.6" fontWeight="800" fill="#7c271b">{step.badTitle}</text>
              <text x="306" y="183" fontSize="9.5" fontWeight="700" fill="#2a2622">{step.badText}</text>

              <rect x="306" y="198" width="112" height="32" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
              <text x="362" y="218" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">
                {idx === 1
                  ? "1. Save v2"
                  : idx === 2
                    ? "1. Read v2"
                    : idx === 3
                      ? "1. Apply v2"
                      : idx === 4
                        ? "1. Show Reply B"
                        : idx === 5
                          ? "Global Lock"
                          : "1. Save v2"}
              </text>
              <text x="432" y="218" textAnchor="middle" fontSize="12" fontWeight="800" fill="#a8402f">→</text>
              <rect x="446" y="198" width="114" height="32" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
              <text x="503" y="218" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                {idx === 1
                  ? "2. Sees v1 ✕"
                  : idx === 2
                    ? "2. Back to v1 ✕"
                    : idx === 3
                      ? "2. Overwrite v1 ✕"
                      : idx === 4
                        ? "2. Missing Post A ✕"
                        : idx === 5
                          ? "120 ms reads ✕"
                          : "2. Jumps back ✕"}
              </text>
              <rect x="572" y="198" width="74" height="32" rx="9" fill="#a8402f" />
              <text x="609" y="218" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#fff">
                Bug! ✕
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Session guarantee steps">
                {SESSION_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Client session token</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Guaranteed timeline</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Broken anomaly</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SESSION_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REAL SYSTEMS SPOTLIGHT (moments: 4, 2x2 grid)
 * ========================================================================== */

const SYSTEM_CARDS = [
  {
    id: "linearizable",
    subLabel: "1/4 · Linearizable DBs",
    title: "Linearizable Databases",
    tone: "db" as const,
    badge: "Strong · Real-Time",
    systems: ["Google Spanner", "CockroachDB", "etcd", "Apache ZooKeeper"],
    mechanism: "Paxos / Raft quorum + TrueTime or leader leases",
    desc: "Every read returns the latest committed write across all nodes. Used for money ledgers, unique usernames, and cluster leader locks.",
    latency: "~80–150 ms cross-region",
    tradeoff: "Pauses minority on split",
    note: "Linearizable DBs (Databases) like Google Spanner, CockroachDB, and etcd coordinate via Paxos or Raft quorum so every client sees one real-time timeline.",
  },
  {
    id: "sequential",
    subLabel: "2/4 · Sequential / Log",
    title: "Sequential & Log Systems",
    tone: "client" as const,
    badge: "Global Order",
    systems: ["Apache Kafka ISR", "Primary-Replica WAL", "ZooKeeper Reads"],
    mechanism: "ISR (In-Sync Replicas) + ordered commit log offsets",
    desc: "All consumers read events in the exact same append order via ISR (In-Sync Replicas) and WAL (Write-Ahead Log), even if a follower lags by a few milliseconds.",
    latency: "~15–50 ms",
    tradeoff: "Same order, slight lag",
    note: "Sequential / Log stores like Apache Kafka with ISR (In-Sync Replicas) guarantee every reader observes writes in the exact same order without a global wall-clock lock.",
  },
  {
    id: "causal",
    subLabel: "3/4 · Causal Systems",
    title: "Causal & Session Systems",
    tone: "server" as const,
    badge: "Cause → Effect",
    systems: ["MongoDB Causal", "Azure Cosmos DB", "COPS"],
    mechanism: "Logical clocks, session tokens & bounded staleness",
    desc: "MongoDB Causal Sessions and Azure Cosmos DB Session level guarantee Read-Your-Writes and Monotonic Reads while keeping reads fast locally.",
    latency: "~10–30 ms",
    tradeoff: "Concurrent writes merge",
    note: "Causal Systems like MongoDB Causal Sessions and Azure Cosmos DB (Session mode) pass logical clock tokens so cause always precedes effect with low latency.",
  },
  {
    id: "eventual",
    subLabel: "4/4 · Eventual Systems",
    title: "Eventual Systems",
    tone: "warn" as const,
    badge: "Fast & Always On",
    systems: ["DynamoDB (default)", "Apache Cassandra", "DNS", "Redis CRDTs"],
    mechanism: "Async gossip + LWW (Last-Write-Wins) or CRDT",
    desc: "Global stores like DNS (Domain Name System), Cassandra, and DynamoDB default reads answer locally in ~5 ms and converge using LWW (Last-Write-Wins) or CRDT (Conflict-free Replicated Data Type).",
    latency: "~3–8 ms local",
    tradeoff: "Brief stale read window",
    note: "Eventual Systems like Amazon DynamoDB (default), Apache Cassandra, and DNS (Domain Name System) maximize speed and uptime, healing conflicts via LWW (Last-Write-Wins) or CRDT (Conflict-free Replicated Data Type).",
  },
] as const;

export function ConsistencySystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SYSTEM_CARDS.length - 1);
  const activeSys = SYSTEM_CARDS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Map real production databases to the consistency spectrum — step through all 4 categories to see their exact mechanisms, latency, and trade-offs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Real Systems by Consistency Model</span>
            <span className={s.stageBadge} data-tone={activeSys.tone}>{activeSys.subLabel}</span>
          </div>
        </div>

        {/* 1-line sub-step strip at top */}
        <div className={s.subStepStrip} role="group" aria-label="Real system categories">
          <span className={s.subStepLabel}>Spotlight:</span>
          {SYSTEM_CARDS.map((card, i) => (
            <button
              key={card.id}
              type="button"
              className={s.subPill}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {card.subLabel}
            </button>
          ))}
        </div>

        {/* 2x2 spotlight grid with top-rim anchors on row 1 (0, 1) and bottom-rim anchors on row 2 (2, 3) */}
        <div className={s.spotlightGrid}>
          {SYSTEM_CARDS.map((card, i) => {
            const isActive = idx === i;
            const isTopRow = i < 2;
            return (
              <button
                key={card.id}
                type="button"
                className={s.spotlightCard}
                data-active={isActive}
                data-dimmed={!isActive}
                onClick={() => pick(i)}
              >
                {isActive && (
                  <span
                    className={isTopRow ? s.rimAnchorTop : s.rimAnchorBottom}
                    data-point-now=""
                    aria-hidden="true"
                  />
                )}
                <div className={s.sysHead}>
                  <span className={s.sysTitle}>{card.title}</span>
                  <span className={s.shapeBadge} data-tone={card.tone}>{card.badge}</span>
                </div>
                <div className={s.sysPillRow}>
                  {card.systems.map((sys) => (
                    <span key={sys} className={s.sysChip}>{sys}</span>
                  ))}
                </div>
                <p className={s.sysDesc}>{card.desc}</p>
                <div className={s.sysMetaRow}>
                  <span>{card.mechanism}</span>
                  <span>{card.latency}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className={s.stepNote}>{activeSys.note}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT CONSISTENCY MODEL (moments: 4)
 * ========================================================================== */

const CHOOSE_SCENARIOS = [
  {
    id: "bank",
    title: "1 · Bank Balance",
    signal: "ATM withdrawal & wire transfer — never allow a double-spend",
    winner: "strong" as const,
    winnerTone: "db" as const,
    winnerLabel: "Strong / Linearizable",
    winnerTools: "Spanner · CockroachDB · Sync Quorum",
    why: "A stale balance read lets a customer withdraw the same $500 from two ATMs at once. Strong (Linearizable) consistency ensures every debit sees the exact latest committed balance.",
    whenSwitch: "Keep Strong for ledger debits forever; only offload read-only monthly PDF statements to async read replicas.",
    strongNote: "Winner! Exact balance, zero double-spend ✓",
    causalNote: "Too weak: concurrent ATM debits could conflict",
    eventualNote: "Dangerous: stale balance enables overdraft!",
  },
  {
    id: "profile",
    title: "2 · User Profile Edit",
    signal: "User updates avatar or bio — must see own edit right after saving",
    winner: "causal" as const,
    winnerTone: "client" as const,
    winnerLabel: "Read-Your-Writes",
    winnerTools: "Sticky Leader (5s) · Session LSN Cookie",
    why: "If Maya updates her bio and reloads, seeing her old bio feels broken. Read-Your-Writes routes Maya's own reads to the primary (or tracks her write version) while other users can read fast replicas.",
    whenSwitch: "Upgrade to Strong only if the field requires global uniqueness (like claiming a handle or email address).",
    strongNote: "Overkill: slows down every global profile view",
    causalNote: "Winner! Own edit instant + cheap global reads ✓",
    eventualNote: "Bad UX: user thinks their save button broke!",
  },
  {
    id: "comments",
    title: "3 · Comment Reply Thread",
    signal: "Replies to posts — nobody should see a reply before the original post",
    winner: "causal" as const,
    winnerTone: "client" as const,
    winnerLabel: "Causal Consistency",
    winnerTools: "Vector Clocks · Writes-Follow-Reads",
    why: "Causal Consistency preserves cause before effect (Post A → Reply B) on every replica, while letting unrelated threads in different regions commit locally with low latency.",
    whenSwitch: "Stay Causal for chat and threads; only add Strong ordering if you need strict global message numbering for legal audit logs.",
    strongNote: "Slow cross-region writes for casual social chat",
    causalNote: "Winner! Preserves Post → Reply order fast ✓",
    eventualNote: "Confusing: readers see replies to missing posts!",
  },
  {
    id: "views",
    title: "4 · View Counter",
    signal: "Viral video counter — millions of increments per second globally",
    winner: "eventual" as const,
    winnerTone: "server" as const,
    winnerLabel: "Eventual + CRDT",
    winnerTools: "PN-Counter CRDT · Local Batching",
    why: "Nobody cares if a video shows 1,402,110 vs 1,402,118 views for two seconds. Eventual consistency with a CRDT (Conflict-free Replicated Data Type) counter absorbs millions of writes locally in ~5 ms.",
    whenSwitch: "Switch to Strong only when counting scarce, billable, or hard-capped quotas (like API rate-limit billing or limited flash-sale coupons).",
    strongNote: "Bottleneck: global lock melts under viral traffic",
    causalNote: "Unnecessary clock metadata for simple increments",
    eventualNote: "Winner! ~5 ms local writes + exact CRDT sum ✓",
  },
] as const;

export function ConsistencyChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_SCENARIOS.length - 1);
  const c = CHOOSE_SCENARIOS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "strong",
      label: "Strong / Linearizable (Global Lock)",
      icon: "/icons/consistency/strong-lock.jpg",
      y: 18,
      note: c.strongNote,
      path: "M 164 94 L 252 94 L 252 44 L 322 44",
      isWin: c.winner === "strong",
    },
    {
      key: "causal",
      label: "Causal / Session (Read-Your-Writes)",
      icon: "/icons/consistency/causal-chain.jpg",
      y: 74,
      note: c.causalNote,
      path: "M 164 94 L 322 94",
      isWin: c.winner === "causal",
    },
    {
      key: "eventual",
      label: "Eventual + CRDT (Local & Fast)",
      icon: "/icons/consistency/eventual-clock.jpg",
      y: 130,
      note: c.eventualNote,
      path: "M 164 94 L 252 94 L 252 154 L 322 154",
      isWin: c.winner === "eventual",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Pick the lightest consistency model that still protects correctness — match 4 classic interview workloads to Strong, Causal/Session, or Eventual.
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

        <svg
          className={s.svg}
          viewBox="0 0 680 194"
          role="img"
          aria-label={`Comparing Strong, Causal, and Eventual consistency architectures for ${c.title}`}
        >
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

          {/* Animated packet painted BEFORE boxes */}
          <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Left workload box */}
          <rect x="16" y="54" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="86" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="105" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="322"
                y={lane.y}
                width="342"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="332" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              <text x="378" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="378" y={lane.y + 37} fontSize="9.3" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ When to switch later:</b> {c.whenSwitch}</div>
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
    say: "Point at the Replicated DB (Database) Hub: Consistency is not binary — it is a spectrum from Linearizable (real-time lock) to Causal & Session guarantees (order + own writes) down to Eventual (~5 ms local reads + CRDT merge). Pick the weakest model that protects correctness.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Strong vs Seq",
    say: "Point at Branch 1 (Strong & Sequential): Linearizability enforces real-time wall-clock order — once write(x = 2) returns, every read sees x = 2. Sequential consistency only guarantees every node sees the same global order (x = 1 then x = 2) without a strict wall-clock lock.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Own Writes",
    say: "Point at Branch 2 (Causal & Session): To guarantee Read-Your-Writes without paying global quorum on every read, route the writer to the Primary for a short 5-second window or attach a session LSN (Log Sequence Number) cookie so followers wait until they catch up.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Why Eventual",
    say: "Point at Branch 3 (Eventual & CRDTs): For view counters, catalogs, and DNS (Domain Name System), a 2-second stale read is harmless. Eventual consistency gives ~5 ms local reads, high availability during partitions, and conflict-free merges via CRDT (Conflict-free Replicated Data Type) or LWW (Last-Write-Wins).",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Strong Cost",
    say: "Point at Branch 1 wire (Quorum Cost): Strong consistency is not free — cross-region Paxos or Raft quorum adds ~80–150 ms per write and blocks minority partitions. Reserve it for bank ledgers, seat locks, and unique constraints.",
    anchor: { x: 264, y: 40 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Linearizable vs Sequential consistency?",
    a: "Linearizable adds a real-time wall-clock guarantee (every read after a completed write sees the new value); Sequential only guarantees one shared order across nodes.",
  },
  {
    tab: 2,
    q: "Q2 · How do you guarantee Read-Your-Writes?",
    a: "Pin the writer to the primary for ~5 seconds after a write, or pass a session LSN (Log Sequence Number) / version token so replicas serve only data >= that version.",
  },
  {
    tab: 3,
    q: "Q3 · When should you choose Eventual consistency?",
    a: "When ~5 ms local latency and 100% uptime beat immediate freshness — such as view counters, likes, product catalogs, and DNS (Domain Name System).",
  },
  {
    tab: 4,
    q: "Q4 · Why not make every table Strongly consistent?",
    a: "Cross-region quorum adds ~80–150 ms write latency, caps throughput, and reduces availability during network partitions — tune per feature instead.",
  },
] as const;

const PITCH_30S =
  "Consistency in distributed databases is a spectrum, not a binary switch. At the strongest end, Linearizability gives a real-time guarantee — once a write finishes, every node returns the new value via Paxos or Raft quorum, which I use for bank balances and seat locks despite ~80–150 ms cross-region latency. In the middle, Causal Consistency and Session Guarantees like Read-Your-Writes and Monotonic Reads keep user timelines sane — for example, pinning a user's profile edit via a session LSN (Log Sequence Number) token or preserving Post → Reply order in comments. At the fastest end, Eventual Consistency replies locally in ~5 ms and converges asynchronously using LWW (Last-Write-Wins) or CRDT (Conflict-free Replicated Data Type) merges for view counters, catalogs, and DNS (Domain Name System). In production, I always pick the lightest consistency model per feature that still protects business correctness.";

const MEMORY_PILLS = [
  "Linearizable = Real-Time Wall Clock",
  "Sequential = Same Order, No Wall Clock",
  "Causal = Cause Before Effect (A → B)",
  "Read-Your-Writes = Sticky Primary or LSN Token",
  "Monotonic Reads = Never Jump Backwards",
  "Eventual = ~5 ms Local + CRDT / LWW Merge",
];

export function ConsistencyInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
      navigator.clipboard
        .writeText(PITCH_30S)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => {});
    }
  };

  const showStrong = idx === 0 || idx === 1 || idx === 4;
  const showCausal = idx === 0 || idx === 2;
  const showEventual = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Replicated DB (Database) to Strong &amp; Sequential, Causal &amp; Session Guarantees, and Eventual &amp; CRDTs (Conflict-free Replicated Data Types).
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

        <svg
          className={s.svg}
          viewBox="0 0 680 264"
          role="img"
          aria-label="Interview whiteboard connecting Replicated DB to Strong and Sequential, Causal and Session Guarantees, and Eventual with CRDTs"
        >
          {/* Zero-overlap outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={idx === 4 ? "#a8402f" : showStrong ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showStrong ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showCausal ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showCausal ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={showEventual ? "#244019" : "#d6cfc4"}
            strokeWidth={showEventual ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills & boxes */}
          {showStrong && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showCausal && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showEventual && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Left: Replicated DB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Replicated DB</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Choose Per Feature</text>

          {/* Q4 Cost pill on Branch 1 wire */}
          {idx === 4 && (
            <g>
              <rect x="192" y="42" width="144" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="264" y="57" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">
                Quorum ~80–150 ms
              </text>
            </g>
          )}

          {/* Branch 1: Strong & Sequential */}
          <g opacity={showStrong ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#f2eaf9"
              stroke={idx === 1 || idx === 4 ? "#4f3285" : "#2a2622"}
              strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/consistency/strong-lock.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · Strong &amp; Sequential</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Linearizable (clock) vs Ordered Log</text>
          </g>

          {/* Branch 2: Causal & Session */}
          <g opacity={showCausal ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#dfebf9"
              stroke={idx === 2 ? "#1e3568" : "#2a2622"}
              strokeWidth={idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/consistency/causal-chain.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#1e3568">2 · Causal &amp; Session</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Read-Your-Writes · Monotonic · A → B</text>
          </g>

          {/* Branch 3: Eventual & CRDTs */}
          <g opacity={showEventual ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#e2f2d7"
              stroke={idx === 3 ? "#244019" : "#2a2622"}
              strokeWidth={idx === 3 ? "2.3" : "1.6"}
            />
            <image href="/icons/consistency/eventual-clock.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Eventual &amp; CRDTs</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">~5 ms local · Async gossip &amp; merge</text>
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
          <small>Step 1 · Define Stale Risk</small>
          <span>Ask: does a 2-second stale read lose money, break UX, or not matter?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick Minimum Model</small>
          <span>Linearizable for money, Session/Causal for profiles &amp; chat, Eventual for counters.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Name the Mechanism</small>
          <span>Cite Quorum/Raft, Sticky Leader / LSN tokens, or CRDT / LWW conflict merge.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I pick consistency per feature: Linearizable quorum for ledgers and seat locks, Read-Your-Writes or Causal for profiles and comment threads, and Eventual with CRDT (Conflict-free Replicated Data Type) merges for high-volume counters.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We should make the entire system strongly consistent everywhere so we never have to worry about stale data.&rdquo;
        </div>
      </div>
    </div>
  );
}
