"use client";

/*
 * Bespoke white-stage visual scenes for Quorum Reads & Writes:
 *   1. QuorumPillarsScene   (Step 1, moments: 2) — 2 pillars (Quorum Rule vs Sloppy & Repair) + At a glance + mini SVG
 *   2. QuorumVotingScene    (Step 2, moments: 7) — 3 replica cylinders (N1, N2, N3), W/R voting, overlap, edge cases
 *   3. QuorumRepairScene    (Step 3, moments: 6) — Read Repair, Anti-Entropy Merkle Tree, Sloppy Quorum, Hint Handoff
 *   4. QuorumConfigsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (3/2/2, 3/3/1, 3/1/3, Real DBs)
 *   5. QuorumChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning lane
 *   6. QuorumInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./QuorumScene.module.css";

/* Reusable crisp SVG replica cylinder helper (top ellipse + body + version badge) */
function ReplicaCylinder({
  x,
  y,
  label,
  version,
  fill,
  stroke,
  textFill,
  badgeFill,
  badgeStroke,
  badgeText,
  highlight = false,
  down = false,
}: {
  x: number;
  y: number;
  label: string;
  version: string;
  fill: string;
  stroke: string;
  textFill: string;
  badgeFill: string;
  badgeStroke: string;
  badgeText: string;
  highlight?: boolean;
  down?: boolean;
}) {
  const cx = x + 46;
  return (
    <g opacity={down ? 0.55 : 1}>
      {/* Cylinder body */}
      <path
        d={`M ${x} ${y + 14} L ${x} ${y + 76} A 46 13 0 0 0 ${x + 92} ${y + 76} L ${x + 92} ${y + 14} Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={highlight ? "2.4" : "1.8"}
      />
      {/* Top cap */}
      <ellipse
        cx={cx}
        cy={y + 14}
        rx="46"
        ry="13"
        fill="#fff"
        stroke={stroke}
        strokeWidth={highlight ? "2.4" : "1.8"}
      />
      <ellipse cx={cx} cy={y + 14} rx="38" ry="8.5" fill={fill} opacity="0.65" />
      {/* Node name */}
      <text x={cx} y={y + 44} textAnchor="middle" fontSize="12" fontWeight="800" fill={textFill}>
        {label}
      </text>
      {/* Version pill */}
      <rect
        x={x + 12}
        y={y + 52}
        width="68"
        height="21"
        rx="10"
        fill={badgeFill}
        stroke={badgeStroke}
        strokeWidth="1.3"
      />
      <text x={cx} y={y + 66} textAnchor="middle" fontSize="9.8" fontWeight="800" fill={badgeText}>
        {version}
      </text>
    </g>
  );
}

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS OVERVIEW: QUORUM RULE vs SLOPPY & REPAIR (moments: 2)
 * ========================================================================== */

const QUORUM_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Quorum Rule",
    icon: "/icons/quorum/quorum-votes.jpg",
    badge: "1 of 2",
    meta: "Use W + R > N across replicas so every read overlaps at least one up-to-date write copy",
    heading: "Quorum Voting Rule (W + R > N) — At a glance",
    tag: "Overlap Guarantee",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Three judges keep score: if at least 2 write down the new score (W = 2) and you ask any 2 judges (R = 2), at least 1 judge knows the latest score.",
      },
      {
        label: "The 3 knobs (N, W, R)",
        text: "N is total replicas storing a key, W is write acknowledgments required, and R is read responses required before answering.",
      },
      {
        label: "Overlap math (W + R > N)",
        text: "By the Pigeonhole Principle, when W + R exceeds N, the write set and read set share at least 1 replica holding the newest version.",
      },
      {
        label: "No single leader bottleneck",
        text: "Leaderless databases like Amazon Dynamo, Apache Cassandra, and Riak KV let any healthy coordinator node accept writes.",
      },
    ],
    pro: "Tolerates node crashes without pausing writes or electing a new leader — with N = 3, W = 2, R = 2, any 1 replica can fail safely.",
    con: "A strict quorum still needs W or R home replicas online; if too many home nodes fail, requests fail unless you allow Sloppy Quorum.",
  },
  {
    id: "warn" as const,
    title: "2 · Sloppy & Repair",
    icon: "/icons/quorum/sloppy-hint.jpg",
    badge: "2 of 2",
    meta: "Keep writes alive on stand-in nodes during outages, then heal stale replicas automatically",
    heading: "Sloppy Quorum, Hinted Handoff & Background Repair — At a glance",
    tag: "Self-Healing Cluster",
    pointers: [
      {
        label: "Read Repair (on the fly)",
        text: "When a read spots a stale replica (v1 vs v2), the coordinator returns v2 to the user and asynchronously patches the stale node.",
      },
      {
        label: "Anti-Entropy (Merkle Trees)",
        text: "Background jobs compare hash trees across replicas to find and sync missing keys that nobody has read recently.",
      },
      {
        label: "Sloppy Quorum (stand-in)",
        text: "If a home replica is unreachable, a healthy temporary neighbor accepts the write so checkout or ingest never goes down.",
      },
      {
        label: "Hinted Handoff (delivery)",
        text: "The stand-in stores a hint envelope and hands the write back as soon as the home replica recovers.",
      },
    ],
    pro: "Delivers ultra-high write availability during network splits while automatically converging every replica to the latest version.",
    con: "While writes sit on a stand-in node, a strict read on home replicas may temporarily see stale data until Hinted Handoff finishes.",
  },
] as const;

export function QuorumPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), QUORUM_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = QUORUM_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master Quorum Reads &amp; Writes (W + R &gt; N) for leaderless databases, plus Sloppy Quorum, Hinted Handoff, Read Repair, and Anti-Entropy (Merkle Trees) that keep replicas healed.
        </span>
      </div>

      <div className={s.grid2}>
        {QUORUM_PILLARS.map((item, i) => {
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
                <span className={s.shapeBadge} data-tone={item.id}>{item.badge}</span>
              </div>
              <img src={item.icon} alt={item.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{item.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        {/* Synced animated mini overview SVG — clean horizontal routing, zero dashed lines crossing labels */}
        <div className={s.miniSvgFrame}>
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 120"
              role="img"
              aria-label="Quorum overlap overview showing Write W equals 2 on N1 and N2, Read R equals 2 on N2 and N3, and guaranteed overlap on N2 with version 2"
            >
              {/* Clean horizontal wires painted BEFORE boxes */}
              <path d="M 134 38 L 204 38" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 134 84 L 332 84" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 134 38 L 204 38" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 134 84 L 332 84" />
              </circle>

              {/* Left badges: Write W=2 and Read R=2 */}
              <rect x="14" y="18" width="120" height="40" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="74" y="36" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Write W = 2</text>
              <text x="74" y="50" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">N1 + N2 get v2</text>

              <rect x="14" y="64" width="120" height="40" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="74" y="82" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Read R = 2</text>
              <text x="74" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Asks N2 + N3</text>

              {/* 3 Replica nodes */}
              <rect x="204" y="20" width="96" height="80" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="252" y="45" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">N1</text>
              <rect x="220" y="55" width="64" height="22" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
              <text x="252" y="70" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">v2 ✓</text>
              <text x="252" y="92" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">Write set</text>

              <rect x="316" y="14" width="112" height="92" rx="13" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.1" />
              <text x="372" y="38" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2a2622">N2 · Overlap</text>
              <rect x="336" y="48" width="72" height="24" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
              <text x="372" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">v2 Fresh ✓</text>
              <text x="372" y="92" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">In BOTH W &amp; R!</text>

              <rect x="444" y="20" width="96" height="80" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="492" y="45" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">N3</text>
              <rect x="460" y="55" width="64" height="22" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
              <text x="492" y="70" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">v1 (old)</text>
              <text x="492" y="92" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">Read set</text>

              {/* Formula pill on right */}
              <rect x="556" y="24" width="110" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="611" y="49" textAnchor="middle" fontSize="12" fontWeight="900" fill="#244019">W + R &gt; N</text>
              <text x="611" y="67" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">2 + 2 &gt; 3</text>
              <text x="611" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Fresh read ✓</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 120"
              role="img"
              aria-label="Sloppy Quorum and Hinted Handoff overview showing a write detouring to Stand-in node N4 with a yellow hint card and handing back when N3 recovers"
            >
              {/* Clean outer routing paths painted BEFORE boxes (never cross labels) */}
              <path d="M 140 60 L 214 60" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 358 60 L 434 60" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 140 60 L 214 60" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 358 60 L 434 60" />
              </circle>

              {/* Coordinator */}
              <rect x="14" y="24" width="126" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="77" y="52" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Coordinator</text>
              <text x="77" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">N3 unreachable</text>
              <text x="77" y="84" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#b7852b">Detour write →</text>

              {/* Stand-in Node N4 with Yellow Hint Card */}
              <rect x="214" y="16" width="144" height="88" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
              <text x="286" y="38" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">N4 (Stand-in)</text>
              <rect x="228" y="47" width="116" height="24" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
              <text x="286" y="63" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Hint: v2 → N3</text>
              <text x="286" y="90" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Accepts write (200 OK)</text>

              {/* Handoff label positioned cleanly above wire */}
              <text x="396" y="49" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Handoff</text>

              {/* Home Node N3 Recovering */}
              <rect x="434" y="20" width="114" height="80" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="491" y="46" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">N3 (Home)</text>
              <rect x="450" y="56" width="82" height="22" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
              <text x="491" y="71" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Healed v2 ✓</text>
              <text x="491" y="92" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#244019">Back online</text>

              {/* Repair summary card */}
              <rect x="562" y="24" width="104" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="614" y="48" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Also Heals:</text>
              <text x="614" y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Read Repair</text>
              <text x="614" y="81" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Merkle Sync</text>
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
 * 2. STEP 2 — QUORUM VOTING IN ACTION: N1, N2, N3 (moments: 7)
 * ========================================================================== */

const VOTING_STEPS = [
  {
    pill: "1 · What",
    state: "3 knobs decoded",
    tone: "info" as const,
    note: "A Quorum is a minimum number of votes needed across replicas before a database says OK. With N total replicas, W write confirmations, and R read responses, setting W + R > N guarantees the read set and write set overlap on at least one fresh replica!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "No single leader",
    tone: "db" as const,
    note: "In a single-leader database, if the primary crashes, writes pause during failover. Leaderless databases (Amazon Dynamo, Apache Cassandra, Riak KV) send requests to any coordinator node and rely on Quorum voting so writes keep flowing even when a node crashes.",
    anchor: { x: 470, y: 18 },
  },
  {
    pill: "3 · Write W=2",
    state: "2 of 3 acks → OK",
    tone: "ok" as const,
    note: "Client writes Price = $50 (v2) with W = 2 across N = 3 replicas (N1, N2, N3). The coordinator sends v2 to all three; as soon as N1 and N2 acknowledge v2, the coordinator returns HTTP 200 (OK) without waiting for slow N3 (still on v1).",
    anchor: { x: 340, y: 26 },
  },
  {
    pill: "4 · Read R=2",
    state: "Compare v2 vs v1",
    tone: "info" as const,
    note: "Next, a client reads with R = 2. The coordinator queries N2 (returns v2) and N3 (returns stale v1). By comparing version numbers or timestamps, it picks the higher version (v2 > v1) and returns fresh $50 to the client!",
    anchor: { x: 454, y: 26 },
  },
  {
    pill: "5 · W+R>N",
    state: "Guaranteed overlap ✓",
    tone: "ok" as const,
    note: "Strict Quorum (W + R > N): With N = 3, W = 2, R = 2, we get 2 + 2 = 4 > 3. By the Pigeonhole Principle, Write set (N1, N2) and Read set (N2, N3) MUST overlap on at least one replica (N2), guaranteeing a fresh version is always seen.",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "6 · W+R<=N",
    state: "Stale read risk ⚠",
    tone: "warn" as const,
    note: "Weak / Eventual Quorum (W + R <= N): With N = 3, W = 1, R = 1, Write hits N1 (v2) in ~3 ms (milliseconds), while Read hits N3 (v1) in ~3 ms (milliseconds). Zero overlap means the client sees stale v1 until background sync catches up.",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "7 · Edge Cases",
    state: "3 subtle traps",
    tone: "bad" as const,
    note: "Even with W + R > N, strong linearizability is not automatic! Watch out for 3 edge cases: (1) Concurrent writes racing on different nodes need LWW (Last Write Wins) or Vector Clocks, (2) Partial failed writes (only 1 of 2 succeeded) are not rolled back, and (3) Sloppy Quorum writes sit outside home nodes.",
    anchor: { x: 340, y: 18 },
  },
];

export function QuorumVotingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), VOTING_STEPS.length - 1);
  const step = VOTING_STEPS[idx];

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
      ? "Quorum Voting: Decoding N, W, and R"
      : idx === 1
        ? "Why Leaderless DBs Use Quorums"
        : idx === 6
          ? "3 Real-World Edge Cases Even When W + R > N"
          : "3-Replica Cluster: N1 · N2 · N3";

  const stageBadge =
    idx === 0
      ? "W + R > N"
      : idx === 1
        ? "Leaderless"
        : idx === 2
          ? "Write W = 2"
          : idx === 3
            ? "Read R = 2"
            : idx === 4
              ? "Overlap ✓"
              : idx === 5
                ? "W + R <= N"
                : "Edge Cases";

  const stageTone =
    idx === 0 || idx === 3
      ? "client"
      : idx === 1
        ? "db"
        : idx === 2 || idx === 4
          ? "server"
          : idx === 5
            ? "warn"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch how 3 replica cylinders (N1, N2, N3) vote on writes (W) and reads (R), why W + R &gt; N forces an overlap, what happens when W + R &lt;= N, and 3 senior-level edge cases.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageTone}>{stageBadge}</span>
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
            <svg
              className={s.svg}
              viewBox="0 0 680 270"
              role="img"
              aria-label="Interactive Quorum voting walkthrough across 3 replicas N1, N2, and N3 showing writes, reads, overlap guarantee, stale reads, and edge cases"
            >
              {/* Outer-rim zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS A QUORUM? */}
              {idx === 0 && (
                <>
                  {/* Top formula banner */}
                  <rect x="130" y="18" width="420" height="44" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.9" />
                  <text x="340" y="39" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#2a2622">
                    Quorum Rule: W + R &gt; N
                  </text>
                  <text x="340" y="54" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#6b4910">
                    Write votes + Read votes must exceed total replicas
                  </text>

                  {/* 3 Letter cards */}
                  <rect x="20" y="80" width="202" height="114" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="121" y="114" textAnchor="middle" fontSize="24" fontWeight="900" fill="#1e3568">N</text>
                  <text x="121" y="135" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Total Replicas</text>
                  <text x="121" y="154" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f473f">Copies storing each key</text>
                  <text x="121" y="176" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Typical: N = 3 or 5</text>

                  <rect x="239" y="80" width="202" height="114" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="340" y="114" textAnchor="middle" fontSize="24" fontWeight="900" fill="#4f3285">W</text>
                  <text x="340" y="135" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Write Quorum</text>
                  <text x="340" y="154" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f473f">Nodes that must confirm write</text>
                  <text x="340" y="176" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">Typical: W = 2 of 3</text>

                  <rect x="458" y="80" width="202" height="114" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="559" y="114" textAnchor="middle" fontSize="24" fontWeight="900" fill="#244019">R</text>
                  <text x="559" y="135" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Read Quorum</text>
                  <text x="559" y="154" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f473f">Nodes queried on every read</text>
                  <text x="559" y="176" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Typical: R = 2 of 3</text>

                  {/* Bottom analogy bar */}
                  <rect x="20" y="210" width="640" height="44" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="229" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    3-Judge Analogy: If 2 judges write the new score (W=2) and you ask any 2 judges (R=2),
                  </text>
                  <text x="340" y="244" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">
                    at least 1 judge is in BOTH groups and tells you the latest score ✓
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  {/* Left: Single Leader Bottleneck */}
                  <rect x="20" y="20" width="268" height="164" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="154" y="44" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Single-Leader Database</text>
                  <rect x="86" y="58" width="136" height="36" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="154" y="75" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">Leader Crashes ✕</text>
                  <text x="154" y="88" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#5b534a">Writes pause for election</text>

                  <rect x="40" y="114" width="102" height="28" rx="9" fill="#fff" stroke="#cdbfab" strokeWidth="1.2" />
                  <text x="91" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Follower 1 (wait)</text>
                  <rect x="166" y="114" width="102" height="28" rx="9" fill="#fff" stroke="#cdbfab" strokeWidth="1.2" />
                  <text x="217" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Follower 2 (wait)</text>
                  <text x="154" y="168" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">Failover downtime during outage</text>

                  {/* Connector arrow */}
                  <path d="M 288 102 L 336 102" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 288 102 L 336 102" />
                  </circle>

                  {/* Right: Leaderless Quorum Cluster */}
                  <rect x="336" y="20" width="324" height="164" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="498" y="44" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Leaderless Quorum Cluster ✓</text>
                  <text x="498" y="61" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Any node coordinates — zero failover pause!</text>

                  <rect x="356" y="76" width="84" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="398" y="96" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">N1 · Up</text>
                  <text x="398" y="111" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#244019">Vote 1 ✓</text>

                  <rect x="456" y="76" width="84" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="498" y="96" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">N2 · Up</text>
                  <text x="498" y="111" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#244019">Vote 2 ✓</text>

                  <rect x="556" y="76" width="84" height="44" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="598" y="96" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">N3 · Down</text>
                  <text x="598" y="111" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#a8402f">Skipped</text>

                  <rect x="366" y="136" width="264" height="32" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="498" y="156" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    2 of 3 votes reached → Write succeeds immediately ✓
                  </text>

                  {/* Bottom Real DBs strip */}
                  <rect x="20" y="198" width="640" height="56" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="38" y="220" fontSize="9.6" fontWeight="800" fill="#6f665c">WHERE QUORUMS RUN IN PRODUCTION:</text>
                  {[
                    { name: "Apache Cassandra", x: 38, w: 140 },
                    { name: "Amazon DynamoDB", x: 188, w: 146 },
                    { name: "Riak KV", x: 344, w: 88 },
                    { name: "ScyllaDB", x: 442, w: 94 },
                    { name: "Voldemort", x: 546, w: 98 },
                  ].map((db) => (
                    <g key={db.name}>
                      <rect x={db.x} y="226" width={db.w} height="22" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                      <text x={db.x + db.w / 2} y="241" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">
                        {db.name}
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* STEPS 3–6: 3 REPLICA CYLINDERS (N1, N2, N3) WITH ANIMATED WRITE/READ DOTS */}
              {idx >= 2 && idx <= 5 && (
                <>
                  {/* Coordinator box on left */}
                  <rect x="18" y="68" width="128" height="106" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="52" y="76" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="82" y="146" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Coordinator</text>
                  <text x="82" y="162" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    {idx === 2 ? "Write W = 2" : idx === 3 ? "Read R = 2" : idx === 4 ? "W=2 · R=2" : "W=1 · R=1"}
                  </text>

                  {/* Wires from Coordinator to N1, N2, N3 painted BEFORE cylinders */}
                  {idx === 2 && (
                    <>
                      <path d="M 146 96 L 234 78" stroke="#4f3285" strokeWidth="2.5" fill="none" />
                      <path d="M 146 122 L 388 78" stroke="#4f3285" strokeWidth="2.5" fill="none" />
                      <path d="M 146 146 L 544 78" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="5 4" fill="none" />
                      <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 146 96 L 234 78" />
                      </circle>
                      <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 146 122 L 388 78" />
                      </circle>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <path d="M 146 112 L 388 78" stroke="#244019" strokeWidth="2.5" fill="none" />
                      <path d="M 146 138 L 544 78" stroke="#244019" strokeWidth="2.5" fill="none" />
                      <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 388 78 L 146 112" />
                      </circle>
                      <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 544 78 L 146 138" />
                      </circle>
                    </>
                  )}
                  {idx === 4 && (
                    <>
                      {/* Write W=2 and Read R=2 overlapping set capsules behind cylinders */}
                      <rect x="200" y="34" width="268" height="128" rx="22" fill="#f2eaf9" fillOpacity="0.55" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="5 4" />
                      <rect x="354" y="34" width="298" height="128" rx="22" fill="#e2f2d7" fillOpacity="0.55" stroke="#244019" strokeWidth="1.8" strokeDasharray="5 4" />
                      <text x="276" y="51" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">WRITE SET (W = 2)</text>
                      <text x="580" y="51" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">READ SET (R = 2)</text>
                    </>
                  )}
                  {idx === 5 && (
                    <>
                      <path d="M 146 100 L 234 86" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                      <path d="M 146 142 L 544 86" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                      <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 146 100 L 234 86" />
                      </circle>
                      <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 544 86 L 146 142" />
                      </circle>
                    </>
                  )}

                  {/* 3 Replica Cylinders: N1, N2, N3 */}
                  <ReplicaCylinder
                    x={216}
                    y={60}
                    label="N1"
                    version={idx === 2 || idx === 3 || idx === 4 || idx === 5 ? "v2 ($50)" : "v1"}
                    fill={idx === 5 ? "#f2eaf9" : idx === 3 ? "#fbfaf7" : "#f2eaf9"}
                    stroke={idx === 3 ? "#cdbfab" : "#4f3285"}
                    textFill={idx === 3 ? "#6f665c" : "#4f3285"}
                    badgeFill="#fff"
                    badgeStroke="#4f3285"
                    badgeText="#4f3285"
                    highlight={idx === 2 || idx === 5}
                  />

                  <ReplicaCylinder
                    x={368}
                    y={60}
                    label="N2"
                    version={idx === 5 ? "v1 ($40)" : "v2 ($50)"}
                    fill={idx === 4 ? "#fff3d6" : idx === 5 ? "#fbfaf7" : "#e2f2d7"}
                    stroke={idx === 4 ? "#2a2622" : idx === 5 ? "#cdbfab" : "#244019"}
                    textFill={idx === 4 ? "#2a2622" : idx === 5 ? "#6f665c" : "#244019"}
                    badgeFill={idx === 4 ? "#e2f2d7" : "#fff"}
                    badgeStroke={idx === 5 ? "#cdbfab" : "#244019"}
                    badgeText={idx === 5 ? "#6f665c" : "#244019"}
                    highlight={idx === 2 || idx === 3 || idx === 4}
                  />

                  <ReplicaCylinder
                    x={520}
                    y={60}
                    label="N3"
                    version="v1 ($40)"
                    fill={idx === 5 ? "#fce0dc" : "#fff3d6"}
                    stroke={idx === 5 ? "#a8402f" : "#b7852b"}
                    textFill={idx === 5 ? "#7c271b" : "#6b4910"}
                    badgeFill="#fff"
                    badgeStroke={idx === 5 ? "#a8402f" : "#b7852b"}
                    badgeText={idx === 5 ? "#a8402f" : "#6b4910"}
                    highlight={idx === 3 || idx === 5}
                  />

                  {/* Bottom result banner */}
                  {idx === 2 && (
                    <>
                      <rect x="130" y="196" width="470" height="54" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                      <text x="365" y="218" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">
                        N1 &amp; N2 acknowledged v2 → Write Quorum W = 2 Met! (HTTP 200 OK ✓)
                      </text>
                      <text x="365" y="237" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                        N3 is slow and still holds v1 — client does NOT have to wait for N3!
                      </text>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <rect x="130" y="196" width="470" height="54" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                      <text x="365" y="218" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">
                        Read R = 2 collects N2 (v2) + N3 (v1) → Winner is v2 ($50) ✓
                      </text>
                      <text x="365" y="237" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                        Coordinator compares version numbers (v2 &gt; v1) and discards stale v1
                      </text>
                    </>
                  )}
                  {idx === 4 && (
                    <>
                      <rect x="110" y="192" width="510" height="58" rx="13" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                      <text x="365" y="215" textAnchor="middle" fontSize="11.2" fontWeight="900" fill="#2a2622">
                        Overlap Guaranteed: W + R &gt; N (2 + 2 &gt; 3) → N2 Is In Both Sets ✓
                      </text>
                      <text x="365" y="235" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">
                        No matter which 2 replicas you read, at least 1 replica has the latest v2!
                      </text>
                    </>
                  )}
                  {idx === 5 && (
                    <>
                      <rect x="110" y="192" width="510" height="58" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                      <text x="365" y="215" textAnchor="middle" fontSize="11.2" fontWeight="900" fill="#7c271b">
                        Zero Overlap: W + R &lt;= N (1 + 1 &lt;= 3) → Stale Read Returned! ⚠
                      </text>
                      <text x="365" y="235" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">
                        Write went to N1 (v2), Read hit N3 (v1) — blazing fast (~3 ms), eventual consistency
                      </text>
                    </>
                  )}
                </>
              )}

              {/* STEP 7: 3 EDGE CASES EVEN WHEN W + R > N */}
              {idx === 6 && (
                <>
                  <rect x="18" y="20" width="206" height="228" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="121" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">1 · Concurrent Writes</text>
                  <rect x="34" y="58" width="174" height="54" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="121" y="79" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">Client A writes X=10</text>
                  <text x="121" y="96" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Client B writes X=20</text>
                  <text x="121" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Both arrive simultaneously</text>
                  <text x="121" y="152" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">on different replicas!</text>
                  <rect x="32" y="174" width="178" height="58" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="121" y="195" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Fix: LWW (Last Write Wins)</text>
                  <text x="121" y="211" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">or Vector Clocks / CRDTs</text>

                  <rect x="237" y="20" width="206" height="228" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="340" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">2 · Partial Failed Write</text>
                  <rect x="253" y="58" width="174" height="54" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="79" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">N1 saved v2 ✓</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">N2 &amp; N3 timed out ✕</text>
                  <text x="340" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Client got an error, yet</text>
                  <text x="340" y="152" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">N1 did NOT roll back v2!</text>
                  <rect x="251" y="174" width="178" height="58" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="195" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">Impact: Next reader may</text>
                  <text x="340" y="211" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">see the &ldquo;failed&rdquo; write v2</text>

                  <rect x="456" y="20" width="206" height="228" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="559" y="45" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">3 · Sloppy / Recovery</text>
                  <rect x="472" y="58" width="174" height="54" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="559" y="79" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Write went to Stand-in N4</text>
                  <text x="559" y="96" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Read checks home N1..N3</text>
                  <text x="559" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Or a rebooted node drops</text>
                  <text x="559" y="152" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">the fresh replica count &lt; W</text>
                  <rect x="470" y="174" width="178" height="58" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="559" y="195" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Fix: Strict Quorum +</text>
                  <text x="559" y="211" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Read Repair / Consensus</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Quorum voting steps">
                {VOTING_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Write Quorum (W)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Read Quorum (R)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Overlap / Stale</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Failure / Stale Risk</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {VOTING_STEPS.map((st, i) => (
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
 * 3. STEP 3 — REPAIR & SLOPPY QUORUM MECHANISMS (moments: 6)
 * ========================================================================== */

const REPAIR_STEPS = [
  {
    pill: "1 · Why Repair",
    state: "Stale copies drift",
    tone: "warn" as const,
    note: "Because writes return as soon as W replicas confirm, any temporarily slow or rebooting replica (like N3) misses updates and drifts to old versions (v1). Without repair, a second node crash later could permanently lose v2!",
    anchor: { x: 566, y: 34 },
  },
  {
    pill: "2 · Read Repair",
    state: "Heal on hot reads",
    tone: "ok" as const,
    note: "Read Repair heals stale replicas on the fly: when a read gathers N2 (v2) and N3 (v1), the coordinator immediately returns v2 to the user and fires a background PUT v2 to patch N3. Great for frequently read keys, silent for cold keys.",
    anchor: { x: 340, y: 248 },
  },
  {
    pill: "3 · Anti-Entropy",
    state: "Merkle Tree sync",
    tone: "db" as const,
    note: "Anti-Entropy heals cold keys that nobody reads! Replicas build a Merkle Tree (a tree of cryptographic hashes over key ranges). Comparing the root hash instantly detects drift, and nodes sync ONLY the single mismatched leaf range.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Sloppy Quorum",
    state: "Stand-in keeps writes up",
    tone: "warn" as const,
    note: "What if home replica N3 is down and you still want W = 2 writes to succeed? Sloppy Quorum writes v2 to a healthy temporary stand-in node (N4) outside the home ring, attaching a yellow Hint card labeled For: N3.",
    anchor: { x: 566, y: 24 },
  },
  {
    pill: "5 · Hint Handoff",
    state: "Deliver back to home",
    tone: "ok" as const,
    note: "Hinted Handoff completes the loop: once home replica N3 comes back online, Stand-in N4 detects N3's heartbeat, streams the stored yellow Hint card (v2) back to N3, and deletes the local hint after N3 confirms v2!",
    anchor: { x: 400, y: 252 },
  },
  {
    pill: "6 · Failures",
    state: "Strict vs Sloppy",
    tone: "bad" as const,
    note: "Strict Quorum vs Sloppy Quorum is a classic CAP (Consistency, Availability, Partition Tolerance) trade-off: Strict Quorum refuses writes (HTTP 503 — Service Unavailable) if fewer than W home nodes are up (CP), while Sloppy Quorum stays writable via stand-ins (AP) at the cost of temporary stale reads.",
    anchor: { x: 340, y: 20 },
  },
];

export function QuorumRepairScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), REPAIR_STEPS.length - 1);
  const step = REPAIR_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 || idx === 3 ? "warn" : idx === 1 || idx === 4 ? "server" : idx === 2 ? "db" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how leaderless clusters heal stale replicas using Read Repair and Anti-Entropy (Merkle Trees), and survive outages with Sloppy Quorum + Hinted Handoff.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Replica Healing &amp; Sloppy Quorum</span>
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
              viewBox="0 0 680 268"
              role="img"
              aria-label="Animated diagrams for stale replica drift, Read Repair, Anti-Entropy Merkle Tree sync, Sloppy Quorum stand-in node with yellow hint card, Hinted Handoff, and failure comparison"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHY REPAIR? */}
              {idx === 0 && (
                <>
                  <path d="M 150 100 L 222 100" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 314 100 L 372 100" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 464 100 L 520 100" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <rect x="20" y="64" width="130" height="72" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="85" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Write v2</text>
                  <text x="85" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">W = 2 confirmed</text>

                  <ReplicaCylinder
                    x={222}
                    y={56}
                    label="N1"
                    version="v2 ✓"
                    fill="#e2f2d7"
                    stroke="#244019"
                    textFill="#244019"
                    badgeFill="#fff"
                    badgeStroke="#244019"
                    badgeText="#244019"
                  />
                  <ReplicaCylinder
                    x={372}
                    y={56}
                    label="N2"
                    version="v2 ✓"
                    fill="#e2f2d7"
                    stroke="#244019"
                    textFill="#244019"
                    badgeFill="#fff"
                    badgeStroke="#244019"
                    badgeText="#244019"
                  />
                  <ReplicaCylinder
                    x={520}
                    y={56}
                    label="N3 (Glitch)"
                    version="v1 STALE"
                    fill="#fce0dc"
                    stroke="#a8402f"
                    textFill="#7c271b"
                    badgeFill="#fff"
                    badgeStroke="#a8402f"
                    badgeText="#a8402f"
                    highlight
                  />

                  <rect x="76" y="182" width="528" height="62" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="340" y="206" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">
                    Why We Need Repair: Stale Replicas Shrink Your Safety Margin!
                  </text>
                  <text x="340" y="226" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b534a">
                    N3 missed v2 during a brief GC pause — heal it via Read Repair (hot keys) + Anti-Entropy (cold keys)
                  </text>
                </>
              )}

              {/* STEP 2: READ REPAIR */}
              {idx === 1 && (
                <>
                  {/* Read wires */}
                  <path d="M 156 96 L 264 78" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 156 124 L 486 78" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                  {/* Async Read Repair wire along bottom */}
                  <path d="M 90 164 L 90 218 L 532 218 L 532 152" stroke="#4f3285" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />

                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 264 78 L 156 96" />
                  </circle>
                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.6s" path="M 90 164 L 90 218 L 532 218 L 532 152" />
                  </circle>

                  {/* Coordinator */}
                  <rect x="20" y="64" width="136" height="100" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="88" y="94" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Coordinator</text>
                  <text x="88" y="113" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Returns v2 to user</text>
                  <rect x="34" y="126" width="108" height="24" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="88" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Spots N3 is stale!</text>

                  {/* N2 (fresh) & N3 (stale being healed) */}
                  <ReplicaCylinder
                    x={264}
                    y={54}
                    label="N2 (Fresh)"
                    version="v2 ✓"
                    fill="#e2f2d7"
                    stroke="#244019"
                    textFill="#244019"
                    badgeFill="#fff"
                    badgeStroke="#244019"
                    badgeText="#244019"
                  />

                  <ReplicaCylinder
                    x={486}
                    y={54}
                    label="N3 (Healing)"
                    version="v1 → v2 ✓"
                    fill="#f2eaf9"
                    stroke="#4f3285"
                    textFill="#4f3285"
                    badgeFill="#e2f2d7"
                    badgeStroke="#244019"
                    badgeText="#244019"
                    highlight
                  />

                  {/* Repair pill on bottom wire */}
                  <rect x="210" y="200" width="248" height="34" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="334" y="221" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">
                    Async Read Repair: PUT v2 → N3 ✓
                  </text>
                </>
              )}

              {/* STEP 3: ANTI-ENTROPY (MERKLE TREE) */}
              {idx === 2 && (
                <>
                  {/* Left: N1 Merkle Tree */}
                  <rect x="20" y="20" width="270" height="190" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="155" y="42" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">N1 Merkle Tree (Fresh)</text>
                  {/* Tree edges */}
                  <path d="M 155 82 L 96 112 M 155 82 L 214 112 M 96 138 L 62 164 M 96 138 L 130 164 M 214 138 L 180 164 M 214 138 L 248 164" stroke="#244019" strokeWidth="1.5" fill="none" />
                  {/* Root */}
                  <rect x="115" y="54" width="80" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="155" y="72" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Root: #A9</text>
                  {/* Mid nodes */}
                  <rect x="64" y="112" width="64" height="26" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="96" y="129" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">H1: #11 ✓</text>
                  <rect x="182" y="112" width="64" height="26" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="214" y="129" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">H2: #8F</text>
                  {/* Leaves */}
                  <rect x="38" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="62" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K1</text>
                  <rect x="106" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="130" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K2</text>
                  <rect x="156" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="180" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K3</text>
                  <rect x="224" y="164" width="48" height="24" rx="7" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="248" y="180" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#6b4910">K4 v2</text>

                  {/* Center sync wire between K4 leaves */}
                  <path d="M 290 176 L 390 176" stroke="#4f3285" strokeWidth="2.6" fill="none" />
                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 290 176 L 390 176" />
                  </circle>
                  <rect x="300" y="138" width="80" height="28" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="340" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Sync K4 only</text>

                  {/* Right: N3 Merkle Tree */}
                  <rect x="390" y="20" width="270" height="190" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="525" y="42" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">N3 Merkle Tree (Drifted)</text>
                  <path d="M 525 82 L 466 112 M 525 82 L 584 112 M 466 138 L 432 164 M 466 138 L 500 164 M 584 138 L 550 164 M 584 138 L 618 164" stroke="#1e3568" strokeWidth="1.5" fill="none" />
                  {/* Root */}
                  <rect x="485" y="54" width="80" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="525" y="72" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Root: #C2</text>
                  {/* Mid nodes */}
                  <rect x="434" y="112" width="64" height="26" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="466" y="129" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">H1: #11 ✓</text>
                  <rect x="552" y="112" width="64" height="26" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="584" y="129" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">H2: #4D</text>
                  {/* Leaves */}
                  <rect x="408" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="432" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K1</text>
                  <rect x="476" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="500" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K2</text>
                  <rect x="526" y="164" width="48" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="550" y="180" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">K3</text>
                  <rect x="594" y="164" width="48" height="24" rx="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="618" y="180" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#a8402f">K4 v1</text>

                  {/* Bottom summary */}
                  <rect x="64" y="222" width="552" height="32" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="340" y="242" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">
                    H1 matches (skip K1 &amp; K2) · H2 differs → Streams ONLY K4 v2 across the network ✓
                  </text>
                </>
              )}

              {/* STEP 4: SLOPPY QUORUM (TEMPORARY STAND-IN + YELLOW HINT CARD) */}
              {idx === 3 && (
                <>
                  {/* Wires painted BEFORE nodes */}
                  <path d="M 142 96 L 204 82" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 142 120 L 344 82" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <path d="M 142 144 L 498 118" stroke="#b7852b" strokeWidth="2.6" fill="none" />

                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 142 96 L 204 82" />
                  </circle>
                  <circle r="4.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.6s" path="M 142 144 L 498 118" />
                  </circle>

                  {/* Coordinator */}
                  <rect x="18" y="64" width="124" height="104" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="80" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Coordinator</text>
                  <text x="80" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Needs W = 2</text>
                  <text x="80" y="132" textAnchor="middle" fontSize="9" fontWeight="800" fill="#b7852b">Detours to N4!</text>

                  {/* Home N1 (Up) */}
                  <ReplicaCylinder
                    x={204}
                    y={48}
                    label="N1 (Home)"
                    version="v2 ✓"
                    fill="#e2f2d7"
                    stroke="#244019"
                    textFill="#244019"
                    badgeFill="#fff"
                    badgeStroke="#244019"
                    badgeText="#244019"
                  />

                  {/* Home N3 (Down) */}
                  <ReplicaCylinder
                    x={344}
                    y={48}
                    label="N3 (Down)"
                    version="Offline ✕"
                    fill="#fce0dc"
                    stroke="#a8402f"
                    textFill="#7c271b"
                    badgeFill="#fff"
                    badgeStroke="#a8402f"
                    badgeText="#a8402f"
                    down
                  />

                  {/* Stand-in Node N4 + Yellow Hint Card */}
                  <rect x="498" y="34" width="164" height="148" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="2.1" />
                  <text x="580" y="58" textAnchor="middle" fontSize="11.6" fontWeight="900" fill="#6b4910">N4 · Stand-in Node</text>
                  <text x="580" y="75" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Outside home ring</text>

                  {/* Yellow Hint Card */}
                  <rect x="512" y="88" width="136" height="58" rx="10" fill="#ffe7a8" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="580" y="108" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6b4910">YELLOW HINT CARD</text>
                  <text x="580" y="124" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">Deliver to: N3</text>
                  <text x="580" y="138" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Payload: v2 ($50)</text>

                  <text x="580" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Vote 2 of 2 ✓</text>

                  {/* Bottom banner */}
                  <rect x="64" y="202" width="552" height="48" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="223" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6b4910">
                    Sloppy Quorum Keeps Writes 100% Online (HTTP 200 OK ✓)
                  </text>
                  <text x="340" y="240" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Write succeeded on N1 + Stand-in N4 — temporary stale reads possible until N3 gets the hint
                  </text>
                </>
              )}

              {/* STEP 5: HINTED HANDOFF */}
              {idx === 4 && (
                <>
                  {/* Handoff wire */}
                  <path d="M 224 106 L 444 106" stroke="#244019" strokeWidth="2.8" fill="none" />
                  <circle r="5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 224 106 L 444 106" />
                  </circle>

                  {/* Moving Hint badge above wire */}
                  <rect x="266" y="48" width="136" height="44" rx="11" fill="#ffe7a8" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="334" y="67" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6b4910">Hint Handoff →</text>
                  <text x="334" y="82" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#2a2622">Streams v2 to N3</text>

                  {/* Stand-in Node N4 */}
                  <rect x="34" y="42" width="190" height="130" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="129" y="68" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">N4 (Stand-in)</text>
                  <rect x="52" y="82" width="154" height="44" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="129" y="101" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Detects N3 heartbeat</text>
                  <text x="129" y="116" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Flushes &amp; deletes hint</text>
                  <text x="129" y="152" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Hint queue cleared ✓</text>

                  {/* Home Node N3 Recovering */}
                  <rect x="444" y="42" width="202" height="130" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="545" y="68" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">N3 (Home Restored)</text>
                  <rect x="464" y="82" width="162" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="545" y="101" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#244019">Applies v2 ($50) ✓</text>
                  <text x="545" y="116" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Back in home quorum</text>
                  <text x="545" y="152" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Full durability restored ✓</text>

                  {/* Bottom note */}
                  <rect x="76" y="196" width="528" height="48" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">
                    Hinted Handoff Heals Outages Automatically Without Manual Ops ✓
                  </text>
                  <text x="340" y="234" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Guardrail: Cap hint retention (e.g. 3 hours) so a dead node does not fill N4&apos;s disk!
                  </text>
                </>
              )}

              {/* STEP 6: STRICT VS SLOPPY ON FAILURES */}
              {idx === 5 && (
                <>
                  {/* Left: Strict Quorum */}
                  <rect x="20" y="22" width="308" height="224" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="174" y="48" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">Strict Quorum (CP-Leaning)</text>
                  <text x="174" y="66" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Only home replicas N1, N2, N3 may vote</text>

                  <rect x="38" y="82" width="272" height="42" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="174" y="100" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">If 2 of 3 home nodes fail:</text>
                  <text x="174" y="115" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Write fails with HTTP 503 (Service Unavailable)</text>

                  <rect x="38" y="136" width="272" height="42" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="174" y="154" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">✓ Guarantee: Freshness stays intact</text>
                  <text x="174" y="169" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">W + R &gt; N overlap never broken</text>

                  <rect x="38" y="190" width="272" height="38" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="174" y="213" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Best for: Balances, Locks, Inventory</text>

                  {/* Right: Sloppy Quorum */}
                  <rect x="352" y="22" width="308" height="224" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="506" y="48" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">Sloppy Quorum (AP-Leaning)</text>
                  <text x="506" y="66" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">Stand-in nodes accept writes + hints</text>

                  <rect x="370" y="82" width="272" height="42" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="506" y="100" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">If 2 of 3 home nodes fail:</text>
                  <text x="506" y="115" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Writes STILL succeed on stand-ins (200 OK)</text>

                  <rect x="370" y="136" width="272" height="42" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="506" y="154" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">⚠ Trade-off: Temporary stale reads</text>
                  <text x="506" y="169" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Until Hinted Handoff delivers to home</text>

                  <rect x="370" y="190" width="272" height="38" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="506" y="213" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Best for: Shopping Carts, Sensor Ingest</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Quorum repair steps">
                {REPAIR_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Fresh / Healed</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Read Repair / Merkle</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Stand-in / Hint</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Stale / Outage</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {REPAIR_STEPS.map((st, i) => (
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
 * 4. STEP 4 — QUORUM CONFIGURATIONS 2x2 SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const CONFIG_STEPS = [
  {
    pill: "1/4 · Balanced (3/2/2)",
    state: "W=2 · R=2 · Best default",
    tone: "ok" as const,
    x: 18,
    y: 18,
    fill: "#e2f2d7",
    stroke: "#244019",
    title: "1/4 · Balanced (N=3, W=2, R=2)",
    sub: "Overlap guaranteed (2+2 > 3) · 1 node can fail",
    chips: [
      "Write & Read both tolerate 1 dead node ✓",
      "Latency: 2nd fastest replica (~15–30 ms)",
      "Default for orders, profiles & ledgers",
    ],
    note: "Balanced Quorum (N = 3, W = 2, R = 2) is the gold-standard default: both writes and reads survive 1 replica outage, W + R > N guarantees overlap, and latency tracks the 2nd-fastest node instead of the slowest straggler.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Fast Reads (3/3/1)",
    state: "W=3 · R=1 · Read-heavy",
    tone: "info" as const,
    x: 348,
    y: 18,
    fill: "#dfebf9",
    stroke: "#1e3568",
    title: "2/4 · Fast Reads (N=3, W=3, R=1)",
    sub: "Reads hit 1 local node (~3 ms) · Writes wait for all 3",
    chips: [
      "Reads survive 2 node crashes (ultra fast ✓)",
      "Watch out: 1 dead node BLOCKS all writes ✕",
      "Best for read-heavy catalogs & config tables",
    ],
    note: "Fast Reads (N = 3, W = 3, R = 1) still satisfies W + R > N (4 > 3) so every 1-hop read (~3 ms / milliseconds) is fresh — but writes must wait for all 3 replicas, so even 1 offline node blocks writes!",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Fast Writes (3/1/3)",
    state: "W=1 · R=3 · Write-heavy",
    tone: "warn" as const,
    x: 18,
    y: 142,
    fill: "#fff3d6",
    stroke: "#b7852b",
    title: "3/4 · Fast Writes (N=3, W=1, R=3)",
    sub: "Writes finish in 1 hop (~3 ms) · Reads ask all 3",
    chips: [
      "Writes survive 2 node crashes (blazing fast ✓)",
      "Watch out: 1 dead node BLOCKS all reads ✕",
      "Best for IoT sensor ingest & append logs",
    ],
    note: "Fast Writes (N = 3, W = 1, R = 3) lets IoT (Internet of Things) sensors and telemetry ingest at ~3 ms (milliseconds) in 1 hop, while reads query all 3 replicas to find the latest value — but 1 dead node blocks reads!",
    anchor: { x: 175, y: 258 },
  },
  {
    pill: "4/4 · Real DBs",
    state: "Cassandra · DynamoDB · Riak",
    tone: "db" as const,
    x: 348,
    y: 142,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    title: "4/4 · Real Production Databases",
    sub: "Per-query tunable quorum levels in the wild",
    chips: [
      "Cassandra / ScyllaDB: ONE · QUORUM · LOCAL_QUORUM",
      "DynamoDB: Eventual (R=1) vs Strong (R=2 of 3)",
      "Riak KV: N, W, R + Sloppy Quorum by default",
    ],
    note: "Production leaderless databases let you tune W and R per query! Apache Cassandra and ScyllaDB expose ONE, QUORUM, LOCAL_QUORUM, and ALL; Amazon DynamoDB toggles Eventual vs Strongly Consistent reads per API call.",
    anchor: { x: 505, y: 258 },
  },
] as const;

export function QuorumConfigsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CONFIG_STEPS.length - 1);
  const step = CONFIG_STEPS[idx];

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
          Compare the 3 classic N = 3 quorum configurations (Balanced 3/2/2, Fast Reads 3/3/1, Fast Writes 3/1/3) and see how Apache Cassandra, Amazon DynamoDB, and Riak KV tune them per query.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Quorum Tuning Matrix (N = 3 Replicas)</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 0 ? "server" : idx === 1 ? "client" : idx === 2 ? "warn" : "db"}
            >
              {step.state}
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

        {/* 1-line top sub-step strip */}
        <div className={s.pillRowSingle} role="group" aria-label="Quorum configuration spotlight">
          {CONFIG_STEPS.map((cfg, i) => (
            <button
              key={cfg.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => jumpToStep(i)}
            >
              {cfg.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 274"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Balanced 3/2/2, Fast Reads 3/3/1, Fast Writes 3/1/3, and Real Production Databases"
            >
              {/* Outer-rim PanelLink anchor: top rim for top 2 cards, bottom rim for bottom 2 cards */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {CONFIG_STEPS.map((q, i) => {
                const active = idx === i;
                return (
                  <g
                    key={q.title}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={q.x}
                      y={q.y}
                      width="314"
                      height="116"
                      rx="14"
                      fill={q.fill}
                      stroke={active ? "#2a2622" : q.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={q.x + 14} y={q.y + 23} fontSize="11.2" fontWeight="800" fill={q.stroke}>
                      {q.title}
                    </text>
                    <text x={q.x + 14} y={q.y + 38} fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {q.sub}
                    </text>
                    {q.chips.map((chip, ci) => (
                      <g key={chip}>
                        <rect
                          x={q.x + 14}
                          y={q.y + 47 + ci * 21}
                          width="286"
                          height="18"
                          rx="7"
                          fill="#fff"
                          stroke={q.stroke}
                          strokeWidth="1.1"
                          opacity="0.96"
                        />
                        <text
                          x={q.x + 157}
                          y={q.y + 59.5 + ci * 21}
                          textAnchor="middle"
                          fontSize="8.9"
                          fontWeight="800"
                          fill="#2a2622"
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
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Balanced 3/2/2</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Fast Reads 3/3/1</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Fast Writes 3/1/3</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Real DBs</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CONFIG_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Spotlight →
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
 * 5. STEP 5 — CHOOSE THE RIGHT QUORUM SETUP (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "bank",
    title: "1 · Bank Balance",
    signal: "Account transfers & live balances — must read latest write & survive 1 node crash",
    winner: "balanced" as const,
    winnerTone: "server" as const,
    winnerLabel: "Balanced 3/2/2",
    winnerTools: "N=3 · W=2 · R=2 · Strict Quorum",
    why: "Balanced Quorum (N = 3, W = 2, R = 2) enforces W + R > N so reads always see the latest committed balance while tolerating 1 replica outage for both reads and writes.",
    switchLater: "Switch to consensus (Raft / Paxos) or linearizable leader transactions if you also need multi-key atomic transfers and strict serializability.",
    balancedNote: "Winner! Fresh reads + 1-node fault tolerance ✓",
    fastReadNote: "Risky: 1 down node blocks all account writes!",
    fastWriteNote: "Risky: 1 down node blocks all balance reads!",
    sloppyNote: "Avoid: stand-in writes risk stale balance reads",
  },
  {
    id: "catalog",
    title: "2 · Product Catalog",
    signal: "99% reads, rare price updates — shoppers expect instant ~3 ms page loads",
    winner: "fastRead" as const,
    winnerTone: "client" as const,
    winnerLabel: "Fast Reads 3/3/1",
    winnerTools: "N=3 · W=3 · R=1 (or W=2, R=1)",
    why: "Setting R = 1 lets every shopper read from the closest replica in 1 hop (~3 ms / milliseconds), while W = 3 keeps all replicas updated during infrequent merchant edits.",
    switchLater: "If merchant write availability matters during node maintenance, relax to W = 2, R = 1 (eventual) and rely on Read Repair + CDN caching.",
    balancedNote: "Works, but pays extra hop on every single browse",
    fastReadNote: "Winner! 1-hop ~3 ms local reads scale globally ✓",
    fastWriteNote: "Backwards: slows down the 99% read path!",
    sloppyNote: "Unnecessary unless writes spike during outages",
  },
  {
    id: "sensor",
    title: "3 · Sensor Ingest",
    signal: "Millions of IoT (Internet of Things) telemetry writes/sec — rare analytics reads",
    winner: "fastWrite" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Fast Writes 3/1/3",
    winnerTools: "N=3 · W=1 · R=3 (or W=1, R=1)",
    why: "Setting W = 1 acknowledges sensor packets in 1 hop (~3 ms / milliseconds) and keeps ingesting even if 2 replicas are rebooting; occasional dashboards read R = 3 (or R = 2).",
    switchLater: "If durability against a sudden single-node disk crash becomes critical, bump writes to W = 2 (Balanced 3/2/2) for the highest-value streams.",
    balancedNote: "Extra write hop cuts peak sensor throughput",
    fastReadNote: "Disaster: 1 rebooting node halts all sensors!",
    fastWriteNote: "Winner! 1-hop writes absorb massive ingest ✓",
    sloppyNote: "Great backup if you later raise W = 2 on outages",
  },
  {
    id: "outage",
    title: "4 · Node Outage",
    signal: "A datacenter rack drops during Black Friday — Add-to-Cart must never fail",
    winner: "sloppy" as const,
    winnerTone: "db" as const,
    winnerLabel: "Sloppy + Hints",
    winnerTools: "Sloppy Quorum · Hinted Handoff",
    why: "Sloppy Quorum routes writes to healthy stand-in nodes with yellow Hint cards so shoppers never see HTTP 503 (Service Unavailable), then Hinted Handoff heals home nodes automatically.",
    switchLater: "Switch back to Strict Quorum (LOCAL_QUORUM) for final payment authorization where double-charging hurts more than a brief retry.",
    balancedNote: "Fails writes if 2 of 3 home replicas go down!",
    fastReadNote: "Fails immediately when even 1 home node drops!",
    fastWriteNote: "Reads fail as soon as 1 home node is offline!",
    sloppyNote: "Winner! Stand-in nodes keep writes 100% up ✓",
  },
] as const;

export function QuorumChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "balanced",
      label: "Balanced (N=3, W=2, R=2)",
      y: 12,
      note: c.balancedNote,
      path: "M 164 106 L 236 106 L 236 33 L 292 33",
      isWin: c.winner === "balanced",
    },
    {
      key: "fastRead",
      label: "Fast Reads (N=3, W=3, R=1)",
      y: 62,
      note: c.fastReadNote,
      path: "M 164 106 L 236 106 L 236 83 L 292 83",
      isWin: c.winner === "fastRead",
    },
    {
      key: "fastWrite",
      label: "Fast Writes (N=3, W=1, R=3)",
      y: 112,
      note: c.fastWriteNote,
      path: "M 164 106 L 236 106 L 236 133 L 292 133",
      isWin: c.winner === "fastWrite",
    },
    {
      key: "sloppy",
      label: "Sloppy Quorum + Hinted Handoff",
      y: 162,
      note: c.sloppyNote,
      path: "M 164 106 L 236 106 L 236 183 L 292 183",
      isWin: c.winner === "sloppy",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world workloads (Bank Balance, Product Catalog, Sensor Ingest, Node Outage) to the winning Quorum configuration in seconds.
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

        <svg
          className={s.svg}
          viewBox="0 0 680 216"
          role="img"
          aria-label={`Comparing Quorum configurations for ${c.title}, highlighting ${c.winnerLabel} as the winning pick`}
        >
          {/* Left workload box */}
          <rect x="16" y="66" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="99" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="118" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes — clean wide gap before PICK ✓ badge (x=596) */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="292"
                y={lane.y}
                width="372"
                height="42"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <text x="306" y={lane.y + 18} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="306" y={lane.y + 33} fontSize="9" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="596" y={lane.y + 10} width="58" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="625" y={lane.y + 24.5} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Coordinator Hub: In leaderless databases like Apache Cassandra or Amazon DynamoDB, any node coordinates writes (W) and reads (R) across N replicas. Setting W + R > N guarantees overlap for fresh reads, Sloppy Quorum + Hinted Handoff keep writes online during outages, and Read Repair + Merkle Trees heal drifted nodes.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · W+R>N?",
    say: "Point at Branch 1 (Quorum Math): W + R > N guarantees overlap between write and read sets (e.g. N=3, W=2, R=2), NOT strict linearizability! Concurrent writes still need LWW (Last Write Wins) or Vector Clocks, and partial failed writes are not rolled back.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Sloppy Risk",
    say: "Point at Branch 2 (Sloppy Quorum & Hints): Sloppy Quorum boosts write availability by storing writes on a temporary stand-in node with a Hint card, but it temporarily breaks the W + R > N overlap — a reader hitting home replicas can see stale data until Hinted Handoff delivers the write back.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Repair Types",
    say: "Point at Branch 3 (Repair & Tail Latency): Use BOTH repair mechanisms together — Read Repair patches stale replicas on the fly for hot keys, while Anti-Entropy compares Merkle Trees (hash trees) in the background to heal cold keys nobody reads.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Tail Latency",
    say: "Point at Branch 3 wire (Tail Latency): A quorum waits for the W-th or R-th fastest replica, so N=3, W=2, R=2 automatically ignores the single slowest straggler! For multi-region clusters, use LOCAL_QUORUM or hedged reads to keep p99 (99th percentile) latency low.",
    anchor: { x: 268, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Does W + R > N guarantee strict linearizability?",
    a: "No! It guarantees overlap, but concurrent writes, partial failed writes, and Sloppy Quorum can still produce stale reads without consensus or conflict resolution.",
  },
  {
    tab: 2,
    q: "Q2 · What is the trade-off of Sloppy Quorum + Hinted Handoff?",
    a: "Writes stay available during home-node outages via stand-in nodes, at the cost of temporary stale reads until Hinted Handoff finishes.",
  },
  {
    tab: 3,
    q: "Q3 · Why run BOTH Read Repair and Anti-Entropy (Merkle Trees)?",
    a: "Read Repair heals hot keys quickly on every read; Anti-Entropy uses Merkle Trees in the background to heal cold keys that are rarely read.",
  },
  {
    tab: 4,
    q: "Q4 · How do quorums affect p99 (99th percentile) tail latency?",
    a: "With W = 2 of 3, you only wait for the 2nd-fastest node, masking 1 slow straggler. Use LOCAL_QUORUM to avoid cross-region round trips.",
  },
] as const;

const PITCH_30S =
  "In leaderless distributed databases like Apache Cassandra and Amazon DynamoDB, every key is replicated across N nodes, and we tune write quorum W and read quorum R per query. Setting W + R > N — most commonly N = 3, W = 2, R = 2 — guarantees at least one overlapping replica holds the latest version while tolerating 1 node failure and masking 1 slow straggler for better p99 (99th percentile) latency. To keep replicas healed, I pair Read Repair for hot keys with background Anti-Entropy using Merkle Trees for cold keys. During outages, Sloppy Quorum and Hinted Handoff keep writes available on stand-in nodes, though I always note to interviewers that W + R > N alone is not strict linearizability because of concurrent writes, partial failed writes, and sloppy stand-ins.";

const MEMORY_PILLS = [
  "W + R > N = Guaranteed Overlap",
  "Balanced Default: N=3, W=2, R=2",
  "Fast Reads 3/3/1 · Fast Writes 3/1/3",
  "Read Repair (Hot) + Merkle Tree (Cold)",
  "Sloppy Quorum + Hinted Handoff = Write Uptime",
  "W + R > N ≠ Strict Linearizability",
];

export function QuorumInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showMath = idx === 0 || idx === 1;
  const showSloppy = idx === 0 || idx === 2;
  const showRepair = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Coordinator to Quorum Math (W + R &gt; N), Sloppy Quorum &amp; Hinted Handoff, and Repair (Read Repair + Merkle Trees) &amp; Tail Latency.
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
          aria-label="Interview whiteboard connecting Coordinator to Quorum Math, Sloppy Quorum and Hints, and Repair with Tail Latency"
        >
          {/* Dynamic outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Coordinator Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Coordinator</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Leaderless N Replicas</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showMath ? "#4f3285" : "#d6cfc4"} strokeWidth={showMath ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showSloppy ? "#b7852b" : "#d6cfc4"} strokeWidth={showSloppy ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#1e3568" : showRepair ? "#244019" : "#d6cfc4"}
            strokeWidth={showRepair ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE badges */}
          {showMath && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showSloppy && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showRepair && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Tail Latency pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="192" y="202" width="152" height="24" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="268" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#1e3568">
                2nd-Fastest · LOCAL_QUORUM
              </text>
            </g>
          )}

          {/* Branch 1: Quorum Math */}
          <g opacity={showMath ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/quorum/quorum-votes.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · Quorum Math (W + R &gt; N)</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">3/2/2 Balanced · Overlap ≠ Linearizable</text>
          </g>

          {/* Branch 2: Sloppy Quorum & Hints */}
          <g opacity={showSloppy ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/quorum/sloppy-hint.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#6b4910">2 · Sloppy Quorum &amp; Hints</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Stand-in writes → Hinted Handoff</text>
          </g>

          {/* Branch 3: Repair & Tail Latency */}
          <g opacity={showRepair ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Repair &amp; Tail Latency</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Read Repair · Merkle Tree · p99</text>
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
          <small>Step 1 · Pick N, W, R</small>
          <span>Start with N=3, W=2, R=2 (W + R &gt; N), or tune 3/3/1 (reads) vs 3/1/3 (writes).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Add Healing</small>
          <span>Combine Read Repair (hot keys) + Anti-Entropy Merkle Trees (cold keys).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Call Out Edge Cases</small>
          <span>Mention Sloppy Quorum stale windows, concurrent writes, and LOCAL_QUORUM p99 speed.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;With N = 3, W = 2, R = 2, W + R &gt; N guarantees read-write overlap and masks 1 slow or failed replica. I pair Read Repair with Merkle Tree Anti-Entropy, and only enable Sloppy Quorum when write uptime beats temporary stale reads.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Setting W + R &gt; N makes our leaderless database 100% strongly linearizable in every failure mode, so we never need Read Repair or conflict resolution.&rdquo;
        </div>
      </div>
    </div>
  );
}
