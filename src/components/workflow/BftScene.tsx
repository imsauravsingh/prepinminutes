"use client";

/*
 * Bespoke white-stage visual scenes for Byzantine Fault Tolerance:
 *   1. BftPillarsScene   (Step 1, moments: 2) — Crash vs Byzantine & 3f+1 Quorum + dynamic At a glance 4-pointer card
 *   2. BftGeneralsScene  (Step 2, moments: 7) — Byzantine Generals animated dilemma (n=3 fails vs n=4 passes + 3f+1)
 *   3. BftPbftScene      (Step 3, moments: 7) — 4-replica PBFT phase diagram + O(n²) message-bar explosion
 *   4. BftSystemsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (PBFT/Tendermint, HotStuff, PoW, Raft vs BFT)
 *   5. BftChooseScene    (Step 5, moments: 4) — 4 real-world cases + winning lane + Why pick / When to switch
 *   6. BftInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./BftScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO CORE PILLARS: CRASH VS BYZANTINE & 3f+1 QUORUM (moments: 2)
 * ========================================================================== */

const BFT_PILLARS = [
  {
    id: "bad" as const,
    title: "1 · Crash vs Byzantine",
    icon: "/icons/bft/byzantine-shield.jpg",
    badge: "1 of 2",
    meta: "Crash nodes go silent; Byzantine nodes stay online and actively lie, forge, or contradict",
    heading: "Crash Fault vs Byzantine Fault — At a glance",
    tag: "Silent Stop vs Active Lie",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A crash fault is a teammate whose phone dies. A Byzantine fault is a double agent texting one teammate YES and another teammate NO.",
      },
      {
        label: "CFT (Crash Fault Tolerance)",
        text: "Protocols like Raft and Paxos assume surviving servers are honest — they only need 2f + 1 nodes to survive f silent crashes.",
      },
      {
        label: "BFT (Byzantine Fault Tolerance)",
        text: "Survives hacked machines, corrupt memory, cosmic-ray bit flips, or malicious operators who send conflicting messages on purpose.",
      },
      {
        label: "Why trust boundaries matter",
        text: "Inside one company's private cloud, CFT (Crash Fault Tolerance) is enough. Across competing banks or open networks, you need BFT (Byzantine Fault Tolerance).",
      },
    ],
    pro: "Protects consensus safety even when up to f nodes are actively hijacked, buggy, or sending forged conflicting votes.",
    con: "Requires extra nodes (3f + 1 instead of 2f + 1) and extra verification rounds, adding latency and network overhead.",
  },
  {
    id: "db" as const,
    title: "2 · 3f+1 Quorum",
    icon: "/icons/bft/general-nodes.jpg",
    badge: "2 of 2",
    meta: "To outvote f lying nodes while f others may lag, a cluster needs at least 3f + 1 replicas",
    heading: "The 3f + 1 Quorum Rule — At a glance",
    tag: "Safety + Liveness Math",
    pointers: [
      {
        label: "The three buckets of f",
        text: "Reserve f nodes that may be silent/slow, f nodes that may actively lie, and f + 1 honest nodes left over to form a clean majority.",
      },
      {
        label: "Minimum cluster sizes",
        text: "f = 1 liar needs 4 nodes (quorum 3). f = 2 liars need 7 nodes (quorum 5). f = 3 liars need 10 nodes (quorum 7).",
      },
      {
        label: "Quorum overlap guarantee",
        text: "Any two quorums of size 2f + 1 inside 3f + 1 nodes overlap in at least f + 1 nodes — guaranteeing at least 1 honest node saw both!",
      },
      {
        label: "Why 3 nodes fail for f = 1",
        text: "With 3 nodes and 1 traitor, the two loyal nodes hear opposite orders (1 ATTACK, 1 RETREAT) and cannot tell who lied.",
      },
    ],
    pro: "Mathematically guarantees zero conflicting commits as long as fewer than one-third (f < n / 3) of nodes are Byzantine.",
    con: "Adding more validators multiplies cross-node message chatter unless you use leader-pipelined protocols like HotStuff.",
  },
] as const;

export function BftPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BFT_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = BFT_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate CFT (Crash Fault Tolerance) from BFT (Byzantine Fault Tolerance) and understand why surviving f lying nodes mathematically requires at least 3f + 1 nodes.
        </span>
      </div>

      <div className={s.grid2}>
        {BFT_PILLARS.map((t, i) => {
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

        <div className={s.miniOverviewBox}>
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Comparing a silent Crash Fault node against an actively lying Byzantine Fault node">
              {/* Wires painted BEFORE dots and boxes */}
              <path d="M 162 59 L 288 59" stroke="#9bbbe8" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              <path d="M 484 44 L 548 30" stroke="#a8402f" strokeWidth="2.1" fill="none" />
              <path d="M 484 74 L 548 88" stroke="#a8402f" strokeWidth="2.1" fill="none" />
              {/* Animated dots BEFORE cards */}
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 484 44 L 548 30" />
              </circle>
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 484 74 L 548 88" />
              </circle>

              {/* Left: Crash Fault */}
              <rect x="16" y="18" width="146" height="82" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="89" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Crash Node</text>
              <text x="89" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Power off / silent</text>
              <rect x="34" y="72" width="110" height="20" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.1" />
              <text x="89" y="85" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">No reply (timeout)</text>

              <rect x="206" y="34" width="114" height="50" rx="10" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.4" />
              <text x="263" y="55" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">CFT (2f + 1)</text>
              <text x="263" y="71" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Raft · Paxos ✓</text>

              {/* Right: Byzantine Fault */}
              <rect x="352" y="18" width="132" height="82" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
              <text x="418" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Byzantine Node</text>
              <text x="418" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Online &amp; lying!</text>
              <rect x="366" y="72" width="104" height="20" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.1" />
              <text x="418" y="85" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Needs BFT (3f+1)</text>

              <rect x="548" y="12" width="116" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
              <text x="606" y="29" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Peer A hears:</text>
              <text x="606" y="42" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">&quot;ATTACK!&quot;</text>

              <rect x="548" y="70" width="116" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
              <text x="606" y="87" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Peer B hears:</text>
              <text x="606" y="100" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">&quot;RETREAT!&quot;</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="3f plus 1 quorum diagram showing 3 loyal nodes outvoting 1 traitor node">
              {/* Wires */}
              <path d="M 122 59 L 434 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 326 88 L 434 59" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              {/* Animated dot */}
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 122 59 L 434 59" />
              </circle>

              {/* 3 Loyal Nodes */}
              <rect x="18" y="16" width="96" height="86" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="66" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Loyal 1</text>
              <text x="66" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Honest ✓</text>
              <text x="66" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Vote: YES</text>

              <rect x="128" y="16" width="96" height="86" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="176" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Loyal 2</text>
              <text x="176" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Honest ✓</text>
              <text x="176" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Vote: YES</text>

              <rect x="238" y="16" width="96" height="86" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="286" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Loyal 3</text>
              <text x="286" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Honest ✓</text>
              <text x="286" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Vote: YES</text>

              {/* 1 Traitor */}
              <rect x="348" y="16" width="84" height="86" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" strokeDasharray="4 3" />
              <text x="390" y="42" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#a8402f">Traitor</text>
              <text x="390" y="60" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">f = 1 liar</text>
              <text x="390" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Lies: NO</text>

              {/* Result Box */}
              <rect x="448" y="16" width="216" height="86" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
              <text x="556" y="41" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">n = 3f + 1 = 4 Nodes</text>
              <text x="556" y="60" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Quorum = 2f + 1 = 3 votes</text>
              <rect x="470" y="70" width="172" height="22" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
              <text x="556" y="84" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">3 Honest outvote 1 Liar ✓</text>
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
 * 2. STEP 2 — BYZANTINE GENERALS PROBLEM (moments: 7)
 * ========================================================================== */

const GENERALS_STEPS = [
  {
    pill: "1 · What",
    state: "The core dilemma",
    tone: "info" as const,
    note: "The Byzantine Generals Problem asks: how can independent generals surrounding a city agree on one plan (ATTACK or RETREAT) using only messengers when some generals may be traitors sending fake or conflicting orders?",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Untrusted boundaries",
    tone: "warn" as const,
    note: "Inside one private data center, Raft or Paxos handles crash faults cleanly. BFT (Byzantine Fault Tolerance) is required where nodes do not fully trust each other — cross-bank settlement ledgers, public blockchains, and aerospace flight computers.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Loyal Agree",
    state: "All honest · Unified",
    tone: "ok" as const,
    note: "When all generals are loyal, the Commander sends ATTACK to every Lieutenant. Everyone relays ATTACK, every tally matches unanimously, and the whole army moves together safely.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Traitor Lies",
    state: "Equivocation split",
    tone: "bad" as const,
    note: "A Byzantine traitor commits equivocation — telling Lieutenant 1 ATTACK while simultaneously telling Lieutenant 2 RETREAT. Neither loyal general can tell at a glance whether the Commander or the peer is lying!",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "5 · 3 Nodes Fail",
    state: "n = 3 broken for f = 1",
    tone: "bad" as const,
    note: "With n = 3 generals and f = 1 traitor, Loyal Lieutenant 1 receives 1 ATTACK and 1 RETREAT — a 1-to-1 deadlock! Lamport, Shostak, and Pease proved in 1982 that 3 generals can NEVER solve 1 traitor with unsigned messages.",
    anchor: { x: 340, y: 248 },
  },
  {
    pill: "6 · 4 Nodes Pass",
    state: "n = 4 outvotes f = 1",
    tone: "ok" as const,
    note: "Add a 4th general (n = 3f + 1 = 4). Even if the Traitor lies to one peer, the 3 loyal generals cross-check their notes: each loyal node sees 2 ATTACK vs 1 RETREAT, takes the majority, and agrees cleanly!",
    anchor: { x: 340, y: 248 },
  },
  {
    pill: "7 · 3f+1 Formula",
    state: "Safety + Liveness math",
    tone: "db" as const,
    note: "Why exactly 3f + 1? Suppose f nodes are silent right now, so you must decide with n − f nodes. Up to f of those responding nodes could be liars — so you still need f + 1 honest responders to outvote them: (n − f) − f >= f + 1 → n >= 3f + 1!",
    anchor: { x: 340, y: 18 },
  },
] as const;

export function BftGeneralsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), GENERALS_STEPS.length - 1);
  const step = GENERALS_STEPS[idx];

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
      ? "Byzantine Generals: Agreeing Despite Traitors"
      : idx === 1
        ? "Where BFT Applies vs Where CFT Is Enough"
        : idx === 2
          ? "All Loyal Generals (Easy Consensus)"
          : idx === 3
            ? "Equivocation: 1 Traitor Sends Two Stories"
            : idx === 4
              ? "Why n = 3 Fails Against f = 1 Traitor"
              : idx === 5
                ? "Why n = 4 (3f + 1) Defeats f = 1 Traitor"
                : "Deriving the 3f + 1 Quorum Formula";

  const stageBadgeText =
    idx === 0
      ? "Core Problem"
      : idx === 1
        ? "Trust Boundary"
        : idx === 2
          ? "0 Traitors"
          : idx === 3
            ? "Split Orders"
            : idx === 4
              ? "n = 3 Fails"
              : idx === 5
                ? "n = 4 Passes ✓"
                : "3f + 1 Proof";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2 || idx === 5
          ? "server"
          : idx === 3 || idx === 4
            ? "bad"
            : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch how 1 lying traitor breaks a 3-node cluster with conflicting ATTACK and RETREAT orders — and why 4 nodes (3f + 1) let loyal generals outvote the lie.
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Byzantine Generals problem showing conflicting orders breaking 3 nodes and 4 nodes outvoting 1 traitor">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS THE BYZANTINE GENERALS PROBLEM */}
              {idx === 0 && (
                <>
                  <path d="M 192 98 L 284 98" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 488 98 L 396 98" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 192 98 L 284 98" />
                  </circle>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 488 98 L 396 98" />
                  </circle>

                  {/* Left: Loyal Army */}
                  <rect x="20" y="34" width="172" height="128" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/bft/general-nodes.jpg" x="76" y="42" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="106" y="119" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Loyal Generals</text>
                  <text x="106" y="137" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Follow honest protocol</text>
                  <text x="106" y="152" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Need 1 unified plan</text>

                  {/* Center: Target City / Shared State */}
                  <rect x="284" y="46" width="112" height="104" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="340" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Shared Plan</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">ALL ATTACK</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">or</text>
                  <text x="340" y="128" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">ALL RETREAT</text>

                  {/* Right: Traitors */}
                  <rect x="488" y="34" width="172" height="128" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/bft/byzantine-shield.jpg" x="544" y="42" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="574" y="119" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Traitor Nodes</text>
                  <text x="574" y="137" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Lie, forge, or stall</text>
                  <text x="574" y="152" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">Try to split the army!</text>

                  {/* Bottom rule strip */}
                  <rect x="52" y="184" width="576" height="58" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="340" y="206" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">
                    Two BFT (Byzantine Fault Tolerance) Requirements:
                  </text>
                  <text x="340" y="226" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    1) Agreement: All loyal nodes pick the same value  ·  2) Validity: Honest commander&apos;s order wins
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 314 106 L 366 106" stroke="#2a2622" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  {/* Left: Private Cloud -> CFT */}
                  <rect x="20" y="22" width="294" height="168" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="167" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">1 Company · Private Cloud</text>
                  <text x="167" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Nodes are trusted — only crashes happen</text>
                  <rect x="40" y="78" width="254" height="44" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="167" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Use CFT (Crash Fault Tolerance)</text>
                  <text x="167" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Raft · Paxos · etcd · ZooKeeper (2f + 1)</text>
                  <rect x="66" y="134" width="202" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="167" y="156" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Fast · Low O(n) messages ✓</text>

                  {/* Right: Multi-Org / Untrusted -> BFT */}
                  <rect x="366" y="22" width="294" height="168" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="513" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Multi-Org · Adversarial / Safety</text>
                  <text x="513" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Nodes may cheat, be hacked, or flip bits</text>
                  <rect x="386" y="78" width="254" height="44" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="513" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Use BFT (Byzantine Fault Tolerance)</text>
                  <text x="513" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">PBFT · Tendermint · HotStuff (3f + 1)</text>
                  <rect x="394" y="134" width="238" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="513" y="156" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Cross-Bank · Blockchains · Space Flight</text>

                  {/* Bottom rule */}
                  <rect x="20" y="206" width="640" height="42" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="231" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Rule of thumb: Never pay the BFT (3f + 1) tax unless you cross a trust boundary or need radiation-safe avionics!
                  </text>
                </>
              )}

              {/* STEPS 3–5: 3-NODE TRIANGLE (Loyal Agree, Traitor Lies, 3 Nodes Fail) */}
              {idx >= 2 && idx <= 4 && (
                <>
                  {/* Wires painted BEFORE animated dots and nodes */}
                  <path d="M 340 88 L 154 164" stroke={idx === 2 ? "#244019" : "#244019"} strokeWidth="2.4" fill="none" />
                  <path d="M 340 88 L 526 164" stroke={idx === 2 ? "#244019" : "#a8402f"} strokeWidth="2.4" strokeDasharray={idx >= 3 ? "5 4" : undefined} fill="none" />
                  <path d="M 218 188 L 462 188" stroke={idx === 2 ? "#244019" : "#b7852b"} strokeWidth="2.2" strokeDasharray={idx === 4 ? "4 3" : undefined} fill="none" />

                  {/* Animated packets BEFORE nodes and labels */}
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 340 88 L 154 164" />
                  </circle>
                  <circle r="4.3" fill={idx === 2 ? "#3d6b26" : "#a8402f"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 340 88 L 526 164" />
                  </circle>
                  {idx >= 2 && (
                    <circle r="4" fill={idx === 2 ? "#1e3568" : "#b7852b"} stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 218 188 L 462 188" />
                    </circle>
                  )}

                  {/* Top Commander Node */}
                  <rect
                    x="246"
                    y="20"
                    width="188"
                    height="68"
                    rx="14"
                    fill={idx === 2 ? "#e2f2d7" : "#fce0dc"}
                    stroke={idx === 2 ? "#244019" : "#a8402f"}
                    strokeWidth="2"
                  />
                  <text x="340" y="45" textAnchor="middle" fontSize="11.8" fontWeight="800" fill={idx === 2 ? "#244019" : "#7c271b"}>
                    {idx === 2 ? "Commander (Loyal ✓)" : "Commander (TRAITOR ✕)"}
                  </text>
                  <text x="340" y="65" textAnchor="middle" fontSize="9.4" fontWeight="700" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2 ? "Sends ATTACK to both" : "Sends opposite orders!"}
                  </text>

                  {/* Left message pill */}
                  <rect x="136" y="104" width="114" height="24" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="193" y="119" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">&quot;ATTACK&quot;</text>

                  {/* Right message pill */}
                  <rect
                    x="430"
                    y="104"
                    width="114"
                    height="24"
                    rx="11"
                    fill={idx === 2 ? "#e2f2d7" : "#fce0dc"}
                    stroke={idx === 2 ? "#244019" : "#a8402f"}
                    strokeWidth="1.3"
                  />
                  <text x="487" y="119" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2 ? "\"ATTACK\"" : "\"RETREAT\""}
                  </text>

                  {/* Lieutenant 1 (Left) */}
                  <rect x="52" y="150" width="166" height="72" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="135" y="174" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Lieutenant 1 (Loyal)</text>
                  <text x="135" y="192" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {idx === 2 ? "Hears: ATTACK, ATTACK" : "Hears: ATTACK + RETREAT"}
                  </text>
                  <text x="135" y="210" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2 ? "Decision: ATTACK ✓" : "1 vs 1 TIE — Stuck! ✕"}
                  </text>

                  {/* Lieutenant 2 (Right) */}
                  <rect x="462" y="150" width="166" height="72" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="545" y="174" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Lieutenant 2 (Loyal)</text>
                  <text x="545" y="192" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {idx === 2 ? "Hears: ATTACK, ATTACK" : "Hears: RETREAT + ATTACK"}
                  </text>
                  <text x="545" y="210" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2 ? "Decision: ATTACK ✓" : "1 vs 1 TIE — Stuck! ✕"}
                  </text>

                  {/* Center relay pill */}
                  <rect x="268" y="174" width="144" height="26" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="190" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                    {idx === 2 ? "Peer check: Match ✓" : "Peer relay: Conflict!"}
                  </text>

                  {/* Bottom verdict bar */}
                  <rect
                    x="114"
                    y="230"
                    width="452"
                    height="26"
                    rx="12"
                    fill={idx === 2 ? "#e2f2d7" : "#fce0dc"}
                    stroke={idx === 2 ? "#244019" : "#a8402f"}
                    strokeWidth="1.5"
                  />
                  <text x="340" y="247" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2
                      ? "n = 3 works ONLY when f = 0 (zero traitors)"
                      : idx === 3
                        ? "Equivocation: 1 traitor splits 2 loyal nodes into opposing camps!"
                        : "n = 3 FAILS for f = 1: loyal nodes see a 1-to-1 tie and cannot spot the liar ✕"}
                  </text>
                </>
              )}

              {/* STEP 6: 4 NODES PASS (n = 3f + 1 = 4) */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE animated dots and nodes */}
                  <path d="M 340 82 L 106 144" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 340 82 L 340 144" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 340 82 L 574 144" stroke="#244019" strokeWidth="2.3" fill="none" />
                  {/* Cross-check wires among the 3 lieutenants */}
                  <path d="M 182 178 L 264 178" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 416 178 L 498 178" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />

                  {/* Animated packets BEFORE boxes */}
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 340 82 L 106 144" />
                  </circle>
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.6s" path="M 340 82 L 340 144" />
                  </circle>
                  <circle r="4.1" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 498 178 L 416 178" />
                  </circle>

                  {/* Commander (Loyal) */}
                  <rect x="234" y="18" width="212" height="64" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="42" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Commander (Loyal ✓)</text>
                  <text x="340" y="61" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Sends &quot;ATTACK&quot; to all 3 peers</text>

                  {/* Lt 1 (Loyal) */}
                  <rect x="28" y="144" width="154" height="72" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="105" y="166" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Lt 1 (Loyal ✓)</text>
                  <text x="105" y="183" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Votes: 2 ATTACK, 1 LIE</text>
                  <text x="105" y="202" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Majority: ATTACK ✓</text>

                  {/* Lt 2 (Loyal) */}
                  <rect x="264" y="144" width="152" height="72" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="340" y="166" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Lt 2 (Loyal ✓)</text>
                  <text x="340" y="183" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Votes: 2 ATTACK, 1 LIE</text>
                  <text x="340" y="202" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Majority: ATTACK ✓</text>

                  {/* Lt 3 (TRAITOR) */}
                  <rect x="498" y="144" width="154" height="72" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="5 3" />
                  <text x="575" y="166" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#a8402f">Lt 3 (TRAITOR ✕)</text>
                  <text x="575" y="183" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#7c271b">Relays fake &quot;RETREAT&quot;</text>
                  <text x="575" y="202" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Outvoted 3 to 1!</text>

                  {/* Bottom verdict */}
                  <rect x="92" y="228" width="496" height="28" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="246" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    n = 4 (3f + 1 for f = 1) PASSES: every loyal general sees 2-vs-1 majority and agrees ✓
                  </text>
                </>
              )}

              {/* STEP 7: 3f + 1 FORMULA BREAKDOWN */}
              {idx === 6 && (
                <>
                  {/* Three bucket cards */}
                  <rect x="20" y="24" width="194" height="122" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="117" y="52" textAnchor="middle" fontSize="18" fontWeight="900" fill="#6b4910">f</text>
                  <text x="117" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Slow / Silent Nodes</text>
                  <text x="117" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">May be offline or delayed.</text>
                  <text x="117" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Cluster must proceed</text>
                  <text x="117" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">using the other n − f.</text>

                  <text x="229" y="92" textAnchor="middle" fontSize="18" fontWeight="900" fill="#2a2622">+</text>

                  <rect x="243" y="24" width="194" height="122" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="340" y="52" textAnchor="middle" fontSize="18" fontWeight="900" fill="#a8402f">f</text>
                  <text x="340" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Active Lying Nodes</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">Inside the n − f replies,</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">up to f nodes could be</text>
                  <text x="340" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">traitors sending lies!</text>

                  <text x="452" y="92" textAnchor="middle" fontSize="18" fontWeight="900" fill="#2a2622">+</text>

                  <rect x="466" y="24" width="194" height="122" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="563" y="52" textAnchor="middle" fontSize="18" fontWeight="900" fill="#244019">f + 1</text>
                  <text x="563" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Honest Majority</text>
                  <text x="563" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Strictly outvotes the f</text>
                  <text x="563" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">liars inside every quorum</text>
                  <text x="563" y="128" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">of size 2f + 1 ✓</text>

                  {/* Total summary bar */}
                  <rect x="20" y="166" width="640" height="82" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="340" y="191" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#4f3285">
                    Total Required: n = f + f + (f + 1) = 3f + 1  ·  Quorum = 2f + 1
                  </text>
                  <rect x="42" y="206" width="184" height="28" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="134" y="224" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">f = 1 → 4 nodes (quorum 3)</text>
                  <rect x="248" y="206" width="184" height="28" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="340" y="224" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">f = 2 → 7 nodes (quorum 5)</text>
                  <rect x="454" y="206" width="184" height="28" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="546" y="224" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">f = 3 → 10 nodes (quorum 7)</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Byzantine Generals steps">
                {GENERALS_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Loyal node</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Byzantine traitor</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Peer cross-check</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />3f + 1 math</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {GENERALS_STEPS.map((st, i) => (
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
 * 3. STEP 3 — PBFT PHASES & O(n²) MESSAGE EXPLOSION (moments: 7)
 * ========================================================================== */

const PBFT_STEPS = [
  {
    pill: "1 · What",
    state: "Practical BFT",
    tone: "info" as const,
    note: "PBFT (Practical Byzantine Fault Tolerance, Castro & Liskov 1999) turned BFT from theory into a real-world protocol for asynchronous networks using 3 voting phases (Pre-Prepare, Prepare, Commit) plus signed digests.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Fast finality",
    tone: "warn" as const,
    note: "PBFT (Practical Byzantine Fault Tolerance) gives instant, deterministic finality in milliseconds with zero mining — ideal for permissioned consortia (4 to ~100 known validators) like cross-bank clearing and Tendermint chains.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Pre-Prepare",
    state: "Primary proposes · O(n)",
    tone: "info" as const,
    note: "Phase 1 (Pre-Prepare): The Client sends a signed request to the Primary (Replica 0). The Primary assigns sequence number seq = 42 and broadcasts a Pre-Prepare message to all backup replicas — O(n) messages.",
    anchor: { x: 188, y: 20 },
  },
  {
    pill: "4 · Prepare (2f+1)",
    state: "All-to-all check · O(n²)",
    tone: "warn" as const,
    note: "Phase 2 (Prepare): Every honest backup broadcasts a Prepare vote to EVERY other replica to prove the Primary did not equivocate! Once a node collects 2f matching Prepares (+ Pre-Prepare = 2f + 1), it enters Prepared state.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "5 · Commit (2f+1)",
    state: "Lock across views · O(n²)",
    tone: "db" as const,
    note: "Phase 3 (Commit): Each Prepared replica broadcasts a Commit vote to ALL peers. Collecting 2f + 1 Commits guarantees the transaction survives even if the Primary crashes or gets replaced by a View Change!",
    anchor: { x: 486, y: 20 },
  },
  {
    pill: "6 · Reply (f+1)",
    state: "Client confirms",
    tone: "ok" as const,
    note: "Reply Phase: Replicas execute seq = 42 and send signed Replies directly to the Client. The Client only waits for f + 1 identical Replies (2 out of 4 for f = 1), because at least one of those f + 1 replies MUST be honest!",
    anchor: { x: 604, y: 20 },
  },
  {
    pill: "7 · O(n²) Cost",
    state: "Quadratic wall",
    tone: "bad" as const,
    note: "The PBFT (Practical Byzantine Fault Tolerance) bottleneck: Prepare and Commit are all-to-all broadcasts, creating O(n²) messages per round — 16 at n = 4, 100 at n = 10, 2,500 at n = 50, and 10,000 at n = 100!",
    anchor: { x: 340, y: 248 },
  },
] as const;

const PBFT_SCALE_BARS = [
  { n: "n = 4", msgs: "16 msgs", width: 28, fill: "#e2f2d7", stroke: "#244019", note: "Snappy (<10 ms)" },
  { n: "n = 10", msgs: "100 msgs", width: 76, fill: "#dfebf9", stroke: "#1e3568", note: "Healthy consortium" },
  { n: "n = 50", msgs: "2,500 msgs", width: 224, fill: "#fff3d6", stroke: "#b7852b", note: "Heavy network chatter" },
  { n: "n = 100", msgs: "10,000 msgs", width: 396, fill: "#fce0dc", stroke: "#a8402f", note: "Bandwidth wall hit!" },
] as const;

export function BftPbftScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PBFT_STEPS.length - 1);
  const step = PBFT_STEPS[idx];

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
      ? "PBFT (Practical Byzantine Fault Tolerance) Overview"
      : idx === 1
        ? "Why PBFT Matters: Instant Finality Without Mining"
        : idx === 6
          ? "The O(n²) All-to-All Message Explosion"
          : "4-Replica PBFT Protocol (n = 4, f = 1 Traitor)";

  const stageBadgeText =
    idx === 0
      ? "3-Phase Vote"
      : idx === 1
        ? "Consortium Fit"
        : idx === 2
          ? "1 · Pre-Prepare"
          : idx === 3
            ? "2 · Prepare (2f+1)"
            : idx === 4
              ? "3 · Commit (2f+1)"
              : idx === 5
                ? "4 · Reply (f+1)"
                : "O(n²) Bottleneck";

  const stageBadgeTone =
    idx === 0 || idx === 2
      ? "client"
      : idx === 1 || idx === 3
        ? "warn"
        : idx === 4
          ? "db"
          : idx === 5
            ? "server"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Trace a transaction through all 4 stages of PBFT (Practical Byzantine Fault Tolerance) — Pre-Prepare, Prepare (2f + 1), Commit (2f + 1), and Reply (f + 1) — and see why O(n²) caps cluster size.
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="PBFT 4-replica phase diagram and quadratic message growth chart">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS PBFT */}
              {idx === 0 && (
                <>
                  <path d="M 164 102 L 194 102" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 316 102 L 346 102" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 468 102 L 498 102" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 164 102 L 194 102" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 316 102 L 346 102" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.0s" path="M 468 102 L 498 102" />
                  </circle>

                  {/* 4 Pipeline boxes */}
                  <rect x="20" y="42" width="144" height="120" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="92" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1 · Pre-Prepare</text>
                  <text x="92" y="94" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Primary assigns</text>
                  <text x="92" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">sequence number</text>
                  <rect x="46" y="124" width="92" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">O(n) msgs</text>

                  <rect x="194" y="42" width="122" height="120" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="255" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">2 · Prepare</text>
                  <text x="255" y="94" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">All peers verify</text>
                  <text x="255" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">same seq order</text>
                  <rect x="212" y="124" width="86" height="22" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="255" y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">2f+1 · O(n²)</text>

                  <rect x="346" y="42" width="122" height="120" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="407" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">3 · Commit</text>
                  <text x="407" y="94" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Lock across any</text>
                  <text x="407" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">View Change</text>
                  <rect x="364" y="124" width="86" height="22" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="407" y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">2f+1 · O(n²)</text>

                  <rect x="498" y="42" width="162" height="120" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="579" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">4 · Reply</text>
                  <text x="579" y="94" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Client accepts once</text>
                  <text x="579" y="109" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">f + 1 results match</text>
                  <rect x="526" y="124" width="106" height="22" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="579" y="138" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">1 honest sure ✓</text>

                  <rect x="48" y="186" width="584" height="54" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="208" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#2a2622">
                    Why TWO all-to-all rounds (Prepare + Commit)?
                  </text>
                  <text x="340" y="226" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Prepare stops a lying Primary inside 1 view; Commit locks the decision permanently if the Primary is replaced!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE PBFT */}
              {idx === 1 && (
                <>
                  <rect x="20" y="22" width="308" height="170" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="174" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Where PBFT Shines ✓</text>
                  <rect x="38" y="64" width="272" height="34" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="174" y="85" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">4 to ~100 Known Validators (Consortia)</text>
                  <rect x="38" y="106" width="272" height="34" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="174" y="127" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Instant Finality (Zero Mining Energy)</text>
                  <rect x="38" y="148" width="272" height="32" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="174" y="168" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Inter-Bank Clearing · Tendermint · Supply Chain</text>

                  <rect x="352" y="22" width="308" height="170" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="506" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Where PBFT Struggles ✕</text>
                  <rect x="370" y="64" width="272" height="34" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="506" y="85" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">10,000+ Anonymous Open-Internet Nodes</text>
                  <rect x="370" y="106" width="272" height="34" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="506" y="127" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Sybil Attacks (Needs Known Validator List)</text>
                  <rect x="370" y="148" width="272" height="32" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="506" y="168" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Switch to HotStuff O(n) or PoW / PoS!</text>

                  <rect x="20" y="206" width="640" height="42" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="340" y="231" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Key trade-off: PBFT (Practical Byzantine Fault Tolerance) trades validator count for instant finality and zero forks.
                  </text>
                </>
              )}

              {/* STEPS 3–6: 4-REPLICA PBFT SEQUENCE DIAGRAM */}
              {idx >= 2 && idx <= 5 && (
                <>
                  {/* Horizontal timelines for Client + 4 Replicas */}
                  {[
                    { y: 46, label: "Client", sub: "Signed tx", fill: "#dfebf9", stroke: "#1e3568", text: "#1e3568" },
                    { y: 94, label: "Primary R0", sub: "Leader", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                    { y: 142, label: "Replica R1", sub: "Honest", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                    { y: 190, label: "Replica R2", sub: "Honest", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                    { y: 238, label: "Replica R3", sub: "Byzantine ✕", fill: "#fce0dc", stroke: "#a8402f", text: "#a8402f" },
                  ].map((row) => (
                    <g key={row.label}>
                      <line x1="122" y1={row.y} x2="660" y2={row.y} stroke={row.stroke} strokeWidth="1.5" strokeDasharray={row.label === "Replica R3" ? "4 4" : undefined} opacity="0.55" />
                      <rect x="14" y={row.y - 18} width="104" height="36" rx="10" fill={row.fill} stroke={row.stroke} strokeWidth="1.6" />
                      <text x="66" y={row.y - 2} textAnchor="middle" fontSize="10" fontWeight="800" fill={row.text}>{row.label}</text>
                      <text x="66" y={row.y + 11} textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">{row.sub}</text>
                    </g>
                  ))}

                  {/* Column phase headers */}
                  <rect x="142" y="6" width="102" height="20" rx="9" fill={idx === 2 ? "#dfebf9" : "#fbfaf7"} stroke={idx === 2 ? "#1e3568" : "#d6cfc4"} strokeWidth="1.3" />
                  <text x="193" y="19" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 2 ? "#1e3568" : "#6f665c"}>1 · Pre-Prepare</text>

                  <rect x="274" y="6" width="114" height="20" rx="9" fill={idx === 3 ? "#fff3d6" : "#fbfaf7"} stroke={idx === 3 ? "#b7852b" : "#d6cfc4"} strokeWidth="1.3" />
                  <text x="331" y="19" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 3 ? "#6b4910" : "#6f665c"}>2 · Prepare (2f+1)</text>

                  <rect x="418" y="6" width="114" height="20" rx="9" fill={idx === 4 ? "#f2eaf9" : "#fbfaf7"} stroke={idx === 4 ? "#4f3285" : "#d6cfc4"} strokeWidth="1.3" />
                  <text x="475" y="19" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 4 ? "#4f3285" : "#6f665c"}>3 · Commit (2f+1)</text>

                  <rect x="560" y="6" width="100" height="20" rx="9" fill={idx === 5 ? "#e2f2d7" : "#fbfaf7"} stroke={idx === 5 ? "#244019" : "#d6cfc4"} strokeWidth="1.3" />
                  <text x="610" y="19" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 5 ? "#244019" : "#6f665c"}>4 · Reply (f+1)</text>

                  {/* Phase 1: Request + Pre-Prepare */}
                  <g opacity={idx === 2 ? 1 : 0.35}>
                    <path d="M 142 46 L 166 94" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                    <path d="M 180 94 L 222 142" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                    <path d="M 180 94 L 222 190" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                    <path d="M 180 94 L 222 238" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                    {idx === 2 && (
                      <>
                        <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 142 46 L 166 94" />
                        </circle>
                        <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 180 94 L 222 142" />
                        </circle>
                        <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 180 94 L 222 190" />
                        </circle>
                      </>
                    )}
                  </g>

                  {/* Phase 2: Prepare all-to-all mesh */}
                  <g opacity={idx === 3 ? 1 : idx > 3 ? 0.32 : 0.14}>
                    <path d="M 294 142 L 368 94" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                    <path d="M 294 142 L 368 190" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                    <path d="M 294 190 L 368 94" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                    <path d="M 294 190 L 368 142" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                    {idx === 3 && (
                      <>
                        <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 294 142 L 368 94" />
                        </circle>
                        <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 294 190 L 368 142" />
                        </circle>
                      </>
                    )}
                    <rect x="292" y="218" width="90" height="20" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.1" />
                    <text x="337" y="231" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#a8402f">R3 silent/lies</text>
                  </g>

                  {/* Phase 3: Commit all-to-all mesh */}
                  <g opacity={idx === 4 ? 1 : idx > 4 ? 0.32 : 0.14}>
                    <path d="M 438 94 L 512 142" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    <path d="M 438 94 L 512 190" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    <path d="M 438 142 L 512 94" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    <path d="M 438 142 L 512 190" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    <path d="M 438 190 L 512 94" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    <path d="M 438 190 L 512 142" stroke="#4f3285" strokeWidth="2.1" fill="none" />
                    {idx === 4 && (
                      <>
                        <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 438 94 L 512 190" />
                        </circle>
                        <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 438 190 L 512 94" />
                        </circle>
                      </>
                    )}
                    <rect x="430" y="218" width="96" height="20" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.1" />
                    <text x="478" y="231" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#4f3285">3/4 Commit ✓</text>
                  </g>

                  {/* Phase 4: Reply to Client */}
                  <g opacity={idx === 5 ? 1 : 0.16}>
                    <path d="M 578 94 L 626 46" stroke="#244019" strokeWidth="2.3" fill="none" />
                    <path d="M 578 142 L 626 46" stroke="#244019" strokeWidth="2.3" fill="none" />
                    <path d="M 578 190 L 626 46" stroke="#244019" strokeWidth="2.3" fill="none" />
                    {idx === 5 && (
                      <>
                        <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 578 94 L 626 46" />
                        </circle>
                        <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 578 142 L 626 46" />
                        </circle>
                      </>
                    )}
                    <rect x="556" y="212" width="106" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                    <text x="609" y="226" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">f + 1 = 2 Replies</text>
                    <text x="609" y="238" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#244019">Client commits ✓</text>
                  </g>
                </>
              )}

              {/* STEP 7: O(n²) MESSAGE EXPLOSION BAR CHART */}
              {idx === 6 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="11.8" fontWeight="800" fill="#2a2622">
                    PBFT All-to-All Messages Per Consensus Round — O(n²) Growth
                  </text>
                  <text x="40" y="61" fontSize="9.4" fontWeight="700" fill="#5b534a">
                    Every Prepare &amp; Commit vote is broadcast to every peer: doubling nodes quadruples network traffic!
                  </text>

                  {PBFT_SCALE_BARS.map((bar, bi) => {
                    const y = 78 + bi * 38;
                    return (
                      <g key={bar.n}>
                        <rect x="40" y={y} width="66" height="26" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.2" />
                        <text x="73" y={y + 17} textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">{bar.n}</text>

                        <rect x="118" y={y} width={bar.width} height="26" rx="8" fill={bar.fill} stroke={bar.stroke} strokeWidth="1.7" />
                        <text x={118 + bar.width + 10} y={y + 17} fontSize="10" fontWeight="800" fill={bar.stroke}>
                          {bar.msgs} · {bar.note}
                        </text>
                      </g>
                    );
                  })}

                  <rect x="40" y="226" width="600" height="16" rx="8" fill="#f2eaf9" />
                  <text x="340" y="237.5" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#4f3285">
                    Modern fix: HotStuff routes votes through the Leader using threshold signatures → O(n) linear scaling!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="PBFT protocol steps">
                {PBFT_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Pre-Prepare O(n)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Prepare 2f+1 O(n²)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Commit 2f+1 O(n²)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Reply f+1</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {PBFT_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REAL-WORLD BFT FAMILIES 2×2 SPOTLIGHT (moments: 4)
 * ========================================================================== */

const BFT_SYSTEMS = [
  {
    pill: "1/4 · PBFT / Tendermint",
    title: "1/4 · PBFT / Tendermint",
    tag: "3f + 1 · O(n²) · Instant Finality",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    strip: "PBFT / Tendermint — Best for 4 to ~100 known validators needing zero-fork instant finality",
    bullets: [
      "All-to-all Prevote + Precommit rounds",
      "Sub-second to few-second deterministic finality",
      "Used by Cosmos (Tendermint / CometBFT) & Hyperledger",
    ],
    note: "PBFT (Practical Byzantine Fault Tolerance) and Tendermint give instant finality with zero mining — once 2f + 1 validators sign a block, it never forks. Ideal up to ~100 validators before O(n²) chatter slows down.",
    anchor: { x: 175, y: 16 },
  },
  {
    pill: "2/4 · HotStuff O(n)",
    title: "2/4 · HotStuff O(n)",
    tag: "3f + 1 · O(n) Linear · Pipelined",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    strip: "HotStuff — Star-topology leader + threshold signatures cut O(n²) down to O(n) linear!",
    bullets: [
      "Replicas send votes to Leader, not all-to-all",
      "Threshold signatures compress 2f + 1 votes into 1 QC",
      "Powers Diem / Aptos, Sui, and Ethereum Gasper ideas",
    ],
    note: "HotStuff breaks the O(n²) wall: replicas send signed votes to the Leader, who combines 2f + 1 votes into one compact Quorum Certificate and broadcasts it back — O(n) messages even during view changes!",
    anchor: { x: 505, y: 16 },
  },
  {
    pill: "3/4 · Nakamoto (PoW)",
    title: "3/4 · Nakamoto (PoW)",
    tag: "51% Hashpower · Permissionless",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    strip: "Nakamoto PoW (Proof of Work) — Scales to 10,000+ anonymous nodes with probabilistic finality",
    bullets: [
      "Anyone can join/leave — no fixed validator list",
      "CPU / ASIC puzzle prevents Sybil fake-identity spam",
      "Probabilistic finality (~60 min Bitcoin) · high energy",
    ],
    note: "Nakamoto Consensus (Bitcoin PoW — Proof of Work) removes the known-validator requirement entirely. Anyone can join anonymously, trading sub-second finality and energy efficiency for massive open-internet decentralization.",
    anchor: { x: 175, y: 248 },
  },
  {
    pill: "4/4 · Raft vs BFT",
    title: "4/4 · Raft vs BFT",
    tag: "2f + 1 CFT vs 3f + 1 BFT",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    strip: "Raft (CFT 2f + 1) vs BFT (3f + 1) — Pick the lightest trust model that matches your threat!",
    bullets: [
      "Raft: 3 nodes survive 1 crash · 1 RTT · private cloud",
      "BFT: 4 nodes survive 1 liar · 2–3 RTT · multi-org",
      "Never run BFT inside one trusted microservice cluster",
    ],
    note: "Raft / Paxos (CFT — Crash Fault Tolerance) need 2f + 1 nodes and 1 round-trip because servers do not lie. BFT (Byzantine Fault Tolerance) needs 3f + 1 nodes, digital signatures, and extra rounds — use it only across trust boundaries.",
    anchor: { x: 505, y: 248 },
  },
] as const;

export function BftSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BFT_SYSTEMS.length - 1);
  const current = BFT_SYSTEMS[idx];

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
          Compare the 4 consensus families side by side: classic PBFT / Tendermint, linear HotStuff, permissionless Nakamoto PoW (Proof of Work), and crash-only Raft.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Real-World BFT &amp; CFT Protocol Families</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "db" : idx === 2 ? "warn" : "server"}>
              {current.tag}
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

        <div className={s.topStrip}>
          <span>{current.strip}</span>
          <span className={s.topStripMeta}>{idx + 1} / 4</span>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="2 by 2 spotlight grid comparing PBFT/Tendermint, HotStuff, Nakamoto Proof of Work, and Raft vs BFT">
              {/* Outer-rim anchor: top-half cards anchor on top rim, bottom-half cards anchor on bottom rim */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {BFT_SYSTEMS.map((sys, i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = col === 0 ? 18 : 348;
                const y = row === 0 ? 18 : 140;
                const active = idx === i;
                return (
                  <g
                    key={sys.pill}
                    opacity={active ? 1 : 0.38}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={x}
                      y={y}
                      width="314"
                      height="108"
                      rx="14"
                      fill={sys.fill}
                      stroke={active ? "#2a2622" : sys.stroke}
                      strokeWidth={active ? "2.6" : "1.6"}
                    />
                    <text x={x + 14} y={y + 24} fontSize="11.8" fontWeight="800" fill={sys.stroke}>
                      {sys.title}
                    </text>
                    <rect x={x + 14} y={y + 32} width="214" height="19" rx="9" fill="#fff" stroke={sys.stroke} strokeWidth="1.1" />
                    <text x={x + 22} y={y + 44.5} fontSize="8.8" fontWeight="800" fill={sys.stroke}>
                      {sys.tag}
                    </text>
                    {sys.bullets.map((b, bi) => (
                      <text key={b} x={x + 14} y={y + 66 + bi * 15} fontSize="9.1" fontWeight="700" fill="#2a2622">
                        • {b}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="BFT system families">
                {BFT_SYSTEMS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{current.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />PBFT / Tendermint</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HotStuff O(n)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Nakamoto PoW</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Raft vs BFT</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BFT_SYSTEMS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.title}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.tag}</span>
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
 * 5. STEP 5 — CHOOSE THE RIGHT FAULT MODEL (moments: 4)
 * ========================================================================== */

const BFT_CHOOSE_CASES = [
  {
    id: "micro",
    title: "1 · Private Microservices",
    signal: "Internal order DB (Database) & config store inside one company's cloud VPC",
    winner: "cft" as const,
    winnerTone: "server" as const,
    winnerLabel: "Raft / CFT (2f+1)",
    winnerTools: "Raft · etcd · CockroachDB",
    why: "All servers are owned and secured by your own company. CFT (Crash Fault Tolerance) needs only 3 nodes (2f + 1) and 1 RTT (Round-Trip Time), delivering high TPS (Transactions Per Second) without BFT signature overhead.",
    switchLater: "Switch to BFT (Byzantine Fault Tolerance) only if external partner companies start running their own independent validator nodes on the same ledger.",
    cftNote: "Winner! 3 nodes, 1 RTT, zero BFT tax ✓",
    bftNote: "Overkill: wastes extra node & 3x latency",
    powNote: "Way too slow & expensive for private cloud",
  },
  {
    id: "bank",
    title: "2 · Cross-Bank Settlement",
    signal: "20 competing banks settling wire transfers on a shared consortium ledger",
    winner: "bft" as const,
    winnerTone: "db" as const,
    winnerLabel: "PBFT / HotStuff",
    winnerTools: "HotStuff · Tendermint · PBFT",
    why: "No single bank should be able to forge or reverse a settlement, yet all 20 participants are legally known. Permissioned BFT (Byzantine Fault Tolerance) gives sub-second deterministic finality with 3f + 1 safety.",
    switchLater: "Upgrade from classic O(n²) PBFT to linear O(n) HotStuff if the consortium expands beyond ~80–100 validator banks.",
    cftNote: "Unsafe: 1 compromised bank could corrupt state!",
    bftNote: "Winner! Instant finality across 20 banks ✓",
    powNote: "Mining wastes power & lacks instant finality",
  },
  {
    id: "public",
    title: "3 · Open Public Ledger",
    signal: "10,000+ anonymous internet validators joining and leaving freely",
    winner: "pow" as const,
    winnerTone: "warn" as const,
    winnerLabel: "PoW / PoS BFT",
    winnerTools: "Nakamoto PoW · Staked PoS",
    why: "Classic PBFT requires a fixed list of known validators and collapses under O(n²) at 10,000 nodes. Open networks use PoW (Proof of Work) or staked PoS (Proof of Stake) with committee sampling to block Sybil attacks.",
    switchLater: "Pair with Layer-2 rollups or HotStuff-style PoS finality gadgets when you need higher TPS (Transactions Per Second) and faster confirmation.",
    cftNote: "Broken: anonymous attackers forge votes",
    bftNote: "O(n²) explodes at 10,000 open nodes!",
    powNote: "Winner! Sybil-resistant open participation ✓",
  },
  {
    id: "avionics",
    title: "4 · Avionics / Space Flight",
    signal: "4 redundant flight computers on a spacecraft exposed to cosmic-ray bit flips",
    winner: "bft" as const,
    winnerTone: "client" as const,
    winnerLabel: "Hardware BFT (3f+1)",
    winnerTools: "Quad-Modular Redundancy · 3f+1",
    why: "Radiation can flip a CPU (Central Processing Unit) bit so a flight computer outputs plausible-looking garbage instead of crashing cleanly. Four independent computers (3f + 1 for f = 1) vote and mask the corrupted output in real time.",
    switchLater: "Scale to 7 independent computers (3f + 1 for f = 2) on deep-space missions that must survive two simultaneous hardware faults.",
    cftNote: "Dangerous: silent bit-flip is not a crash!",
    bftNote: "Winner! 4-node vote masks bit-flip lies ✓",
    powNote: "Impossible: real-time flight needs <1 ms",
  },
] as const;

export function BftChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BFT_CHOOSE_CASES.length - 1);
  const c = BFT_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "cft",
      label: "Raft / Paxos (CFT · 2f + 1)",
      icon: "/icons/bft/general-nodes.jpg",
      y: 18,
      note: c.cftNote,
      path: "M 170 91 L 246 91 L 246 42 L 308 42",
      isWin: c.winner === "cft",
    },
    {
      key: "bft",
      label: "PBFT / HotStuff (BFT · 3f + 1)",
      icon: "/icons/bft/byzantine-shield.jpg",
      y: 74,
      note: c.bftNote,
      path: "M 170 91 L 308 91",
      isWin: c.winner === "bft",
    },
    {
      key: "pow",
      label: "Nakamoto PoW / PoS (Open)",
      icon: "/icons/bft/general-nodes.jpg",
      y: 130,
      note: c.powNote,
      path: "M 170 91 L 246 91 L 246 154 L 308 154",
      isWin: c.winner === "pow",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world systems to CFT (Crash Fault Tolerance), Permissioned BFT (Byzantine Fault Tolerance), or Open PoW / PoS (Proof of Work / Proof of Stake) in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {BFT_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Choosing the right fault tolerance model for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="154" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="93" y="83" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="93" y="102" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f473f">Best fault model →</text>

          {/* Connecting wires painted BEFORE dots */}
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

          {/* Right comparison lanes — generous gap before PICK ✓ pill at x=598 */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="308"
                y={lane.y}
                width="356"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="318" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              <text x="362" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="362" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>↻ When to switch later:</b> {c.switchLater}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const BFT_INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the BFT Consensus Hub: Start by asking about the trust boundary — CFT (Crash Fault Tolerance) like Raft needs 2f + 1 nodes for silent crashes, whereas BFT (Byzantine Fault Tolerance) needs 3f + 1 nodes to outvote active liars, runs 3-phase PBFT or linear HotStuff, and is reserved for cross-org ledgers, public blockchains, or flight avionics.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Why 3f+1?",
    say: "Point at Branch 1 (3f + 1 Quorum): You must make progress even if f nodes are silent, so you decide with n − f nodes. Up to f of those responders could be lying, so you still need f + 1 honest nodes to outvote them: f + f + (f + 1) = 3f + 1!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · vs Raft 2f+1",
    say: "Point at Branch 3 (Raft vs BFT): Raft assumes nodes crash silently and never lie, so 2f + 1 nodes and 1 RTT (Round-Trip Time) are enough. BFT (Byzantine Fault Tolerance) adds a 3rd bucket of f nodes, digital signatures, and extra voting rounds to block equivocation.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · O(n²) Wall",
    say: "Point at Branch 2 (PBFT & O(n²) Wall): Classic PBFT (Practical Byzantine Fault Tolerance) uses all-to-all Prepare and Commit broadcasts — 100 nodes produce 10,000 messages per round. Modern HotStuff routes votes through the Leader with threshold signatures to reach O(n) linear scaling.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Real App Use",
    say: "Point at Branch 3 wire (Trust Boundary): Never use BFT (Byzantine Fault Tolerance) inside one company's private microservices — use Raft. Use PBFT / HotStuff for multi-bank settlement or avionics, and PoW / PoS (Proof of Work / Proof of Stake) for open public ledgers.",
    anchor: { x: 266, y: 226 },
  },
] as const;

const BFT_QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why does BFT need 3f + 1 nodes instead of 2f + 1?",
    a: "Reserve f silent nodes + f lying nodes + (f + 1) honest nodes to guarantee a clean majority inside every quorum of 2f + 1.",
  },
  {
    tab: 2,
    q: "Q2 · How does BFT differ from Raft or Paxos?",
    a: "Raft handles CFT (Crash Fault Tolerance) in 2f + 1 nodes with 1 round-trip; BFT handles active lies and equivocation in 3f + 1 nodes.",
  },
  {
    tab: 3,
    q: "Q3 · Why doesn't classic PBFT scale to 10,000 nodes?",
    a: "All-to-all Prepare and Commit phases generate O(n²) messages per round — HotStuff fixes this to O(n) using leader aggregation.",
  },
  {
    tab: 4,
    q: "Q4 · When should you actually pick BFT in a system design?",
    a: "Only across untrusted organizations (cross-bank settlement, blockchains) or radiation-exposed safety hardware (avionics, space flight).",
  },
] as const;

const BFT_PITCH_30S =
  "BFT (Byzantine Fault Tolerance) lets a distributed system reach consensus even when up to f nodes are hacked, buggy, or actively lying by sending conflicting messages (equivocation). Unlike CFT (Crash Fault Tolerance) protocols like Raft or Paxos that only need 2f + 1 nodes for silent crashes, BFT requires 3f + 1 nodes — f that may be silent, f that may lie, and f + 1 honest nodes to outvote them, with any two 2f + 1 quorums overlapping in at least one honest node. Classic PBFT (Practical Byzantine Fault Tolerance) achieves instant finality in three phases — Pre-Prepare, Prepare, and Commit — but hits an O(n²) all-to-all message wall beyond ~100 validators, which modern HotStuff reduces to O(n) using threshold signatures. In practice, I use Raft inside one trusted company cloud, permissioned PBFT or HotStuff for cross-bank consortia and flight avionics, and PoW / PoS (Proof of Work / Proof of Stake) for open public ledgers.";

const BFT_MEMORY_PILLS = [
  "Crash = Silent Stop · Byzantine = Active Lie",
  "CFT (Raft) = 2f + 1 · BFT = 3f + 1",
  "3 Nodes Fail for f = 1 · 4 Nodes Pass",
  "PBFT = Pre-Prepare → Prepare → Commit → Reply",
  "PBFT O(n²) Wall → HotStuff O(n) Linear",
  "Private Cloud = Raft · Multi-Org = BFT",
];

export function BftInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BFT_INTERVIEW_TABS.length - 1);
  const tab = BFT_INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const copyPitch = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(BFT_PITCH_30S).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  const showQuorum = idx === 0 || idx === 1;
  const showPbft = idx === 0 || idx === 3;
  const showReal = idx === 0 || idx === 2 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect BFT (Byzantine Fault Tolerance) to 3f + 1 Quorum Math, PBFT Phases &amp; O(n²) Wall, and Raft vs BFT Real-World Choices.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {BFT_INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting BFT Consensus to 3f+1 Quorum, PBFT and O(n^2) scaling, and Raft vs BFT real-world use">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: BFT Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/bft/byzantine-shield.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">BFT Consensus</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Untrusted Nodes</text>

          {/* Wires from Hub to 3 Branches painted BEFORE dots */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showQuorum ? "#4f3285" : "#d6cfc4"} strokeWidth={showQuorum ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showPbft ? "#a8402f" : "#d6cfc4"} strokeWidth={showPbft ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showReal ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showReal ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets BEFORE pills */}
          {showQuorum && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showPbft && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showReal && idx !== 4 && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.2s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Trust Boundary pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="194" y="202" width="146" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="267" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">
                Check Trust First ✓
              </text>
            </g>
          )}

          {/* Branch 1: 3f + 1 Quorum & Generals */}
          <g opacity={showQuorum ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/bft/general-nodes.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · 3f + 1 Quorum Math</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">f silent + f liars + (f+1) honest</text>
          </g>

          {/* Branch 2: PBFT Phases & O(n²) Wall */}
          <g opacity={showPbft ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/bft/byzantine-shield.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#7c271b">2 · PBFT &amp; O(n²) Wall</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Prepare/Commit O(n²) → HotStuff O(n)</text>
          </g>

          {/* Branch 3: Raft vs BFT & Real Apps */}
          <g opacity={showReal ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/bft/general-nodes.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Raft vs BFT &amp; Apps</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Private = Raft · Multi-Org = BFT</text>
          </g>
        </svg>

        <div className={s.sayBar}>
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{tab.say}</span>
        </div>
      </div>

      {/* Clickable Q&A cards */}
      <div className={s.qaGrid}>
        {BFT_QA_CARDS.map((card) => (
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
        <p className={s.pitchText}>{BFT_PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {BFT_MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>{m}</span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Trust Boundary</small>
          <span>Ask: do we own all servers (CFT Raft 2f + 1), or do untrusted parties run nodes (BFT 3f + 1)?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Quorum &amp; Cost</small>
          <span>Explain 3f + 1 math and call out PBFT&apos;s O(n²) message wall versus HotStuff&apos;s O(n) scaling.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Pick the Protocol</small>
          <span>Raft for internal cloud, HotStuff / PBFT for bank consortia or avionics, PoW / PoS for open chains.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;BFT (Byzantine Fault Tolerance) requires 3f + 1 nodes to outvote active liars and handle equivocation. I keep Raft (2f + 1) inside our private cloud, and reserve PBFT / HotStuff for multi-organization ledgers or safety-critical avionics.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Let&apos;s put PBFT on our internal microservice database for extra security, and 3 nodes are enough to survive 1 malicious server.&rdquo;
        </div>
      </div>
    </div>
  );
}
