"use client";

/*
 * Bespoke white-stage visual scenes for Leader Election & Raft:
 *   1. RaftPillarsScene     (Step 1, moments: 2) — Leader Election vs Log Replication + dynamic At a glance 4-pointer card
 *   2. RaftElectionScene    (Step 2, moments: 7) — 5-node cluster, 3 roles, randomized timeout, Term++ RequestVote, 3/5 quorum, split vote fix
 *   3. RaftReplicationScene (Step 3, moments: 7) — Horizontal replicated log slots, AppendEntries, 3/5 ACK, Commit Index, Apply & Reply, Partition safety
 *   4. RaftSystemsScene     (Step 4, moments: 4) — 2x2 Next-synced spotlight grid: etcd, Consul/Kafka KRaft, CockroachDB/TiKV, Raft vs Paxos
 *   5. RaftChooseScene      (Step 5, moments: 4) — 4 real-world cases + winning consensus lane
 *   6. RaftInterviewScene   (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./RaftScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS OF RAFT: LEADER ELECTION & LOG REPLICATION (moments: 2)
 * ========================================================================== */

const RAFT_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Leader Election",
    icon: "/icons/raft/raft-leader.jpg",
    badge: "1 of 2",
    meta: "Pick one single Leader per Term using randomized timeouts and a strict majority vote (3 of 5)",
    heading: "Leader Election — At a glance",
    tag: "One Boss Per Term",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Five chefs in a kitchen pick one Head Chef so two cooks never edit the same order slip at once. If the Head Chef walks out, the first chef whose egg timer rings calls a quick vote.",
      },
      {
        label: "Three node roles",
        text: "Every server is a Follower (listens to heartbeats), a Candidate (asks for votes), or the single Leader (accepts all client writes).",
      },
      {
        label: "Terms (logical clock)",
        text: "Time is sliced into numbered Terms (Term 1, Term 2, Term 3). Each Term can have at most one Leader — an old Term number is instantly rejected.",
      },
      {
        label: "Randomized timers",
        text: "Each Follower picks a random wait between 150 ms and 300 ms (milliseconds), so one node wakes up first and avoids endless tied elections.",
      },
    ],
    pro: "Elects a fresh Leader in under a second when a machine crashes, with zero manual operator intervention.",
    con: "If a cluster drops below a strict majority (fewer than 3 of 5 healthy nodes), no Leader can be elected until nodes return.",
  },
  {
    id: "db" as const,
    title: "2 · Log Replication",
    icon: "/icons/raft/quorum-ballot.jpg",
    badge: "2 of 2",
    meta: "Copy every client write as an ordered log entry to a majority of nodes before committing and replying",
    heading: "Log Replication — At a glance",
    tag: "Majority Commit Safety",
    pointers: [
      {
        label: "Everyday analogy",
        text: "The Head Chef writes Order #4 on a numbered pad and waits until at least 3 of 5 chefs copy line #4 onto their pads before telling the waiter the order is confirmed.",
      },
      {
        label: "AppendEntries RPC (Remote Procedure Call)",
        text: "The Leader sends every new command with its Term and Log Index to all Followers, and uses empty AppendEntries packets as regular heartbeats.",
      },
      {
        label: "Majority ACK (Acknowledgment)",
        text: "Once a majority (3 of 5 nodes) saves the entry to disk, the Leader advances its Commit Index, applies it to its FSM (Finite State Machine), and replies OK.",
      },
      {
        label: "Partition safety",
        text: "An isolated old Leader trapped with only 2 of 5 nodes can never gather 3 ACKs (Acknowledgments), so split-brain commits are impossible.",
      },
    ],
    pro: "Guarantees every healthy node executes the exact same commands in the exact same order, even across crashes and network cuts.",
    con: "Every write pays one network round-trip to a majority of nodes, so consensus is built for metadata and shards — not 50-node global clusters.",
  },
] as const;

export function RaftPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RAFT_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = RAFT_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two halves of Raft (Replicated And Fault Tolerant consensus): electing one undisputed Leader per Term and replicating an ordered log to a majority before committing.
        </span>
      </div>

      <div className={s.grid2}>
        {RAFT_PILLARS.map((t, i) => {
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

        {/* Synced animated mini overview SVG */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="Mini overview of Raft Leader Election showing a Candidate timing out, requesting votes, and winning a 3 of 5 majority"
            >
              {/* Wires painted BEFORE boxes */}
              <path d="M 152 59 L 222 59" stroke="#b7852b" strokeWidth="2.1" fill="none" />
              <path d="M 392 59 L 454 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 152 59 L 222 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 392 59 L 454 59" />
              </circle>

              {/* Step A: Timeout */}
              <rect x="16" y="22" width="136" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="84" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">1. Timeout</text>
              <text x="84" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">150–300 ms</text>
              <text x="84" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Term 1 → Term 2</text>

              {/* Step B: RequestVote */}
              <rect x="222" y="22" width="170" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="307" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">2. RequestVote</text>
              <text x="307" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Candidate asks peers</text>
              <text x="307" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">1 vote per node / Term</text>

              {/* Step C: Majority Leader */}
              <rect x="454" y="22" width="210" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="559" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">3. Leader Crowned ✓</text>
              <text x="559" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Majority reached (3 of 5)</text>
              <text x="559" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Sends heartbeats to hold crown</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="Mini overview of Raft Log Replication showing Leader appending a log slot, waiting for 3 of 5 acknowledgments, and committing to clients"
            >
              {/* Wires painted BEFORE boxes */}
              <path d="M 152 59 L 222 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 412 59 L 466 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 222 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 412 59 L 466 59" />
              </circle>

              {/* Client Write */}
              <rect x="16" y="22" width="136" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="84" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1. Client Write</text>
              <text x="84" y="66" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">SET y = 5</text>
              <text x="84" y="81" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Always goes to Leader</text>

              {/* Log Slot Replication */}
              <rect x="222" y="22" width="190" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="317" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">2. AppendEntries (3/5)</text>
              <rect x="238" y="54" width="74" height="24" rx="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
              <text x="275" y="70" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">T1: x=1</text>
              <rect x="318" y="54" width="78" height="24" rx="7" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
              <text x="357" y="70" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">T2: y=5</text>

              {/* Commit & Reply */}
              <rect x="466" y="22" width="198" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="565" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">3. Commit &amp; Reply ✓</text>
              <text x="565" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Majority ACK → Commit Index++</text>
              <text x="565" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Applied to state machine</text>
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
 * 2. STEP 2 — LEADER ELECTION IN ACTION (moments: 7)
 * ========================================================================== */

const ELECTION_STEPS = [
  {
    pill: "1 · What",
    state: "1 Boss · 5 Nodes",
    tone: "info" as const,
    note: "Leader Election is how a distributed cluster of 5 servers agrees on ONE single Leader at a time. Without a single Leader, two nodes could accept conflicting writes and corrupt cluster state (split-brain).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Avoid split-brain",
    tone: "warn" as const,
    note: "A single server needs no election, but crashes take everything down. Once you run 3 or 5 replicas for Kubernetes (etcd), service discovery (Consul), or Kafka KRaft (Kafka Raft), Raft picks a new Leader automatically in under 1 second.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · 3 Roles",
    state: "Follower · Candidate · Leader",
    tone: "ok" as const,
    note: "Every Raft node sits in one of 3 roles: Follower (passive listener), Candidate (running for office), or Leader (handles all writes and sends periodic AppendEntries heartbeats every ~50 ms / milliseconds).",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Timeout 150ms",
    state: "Leader silent · Timer fires",
    tone: "bad" as const,
    note: "Node N1 (old Leader) crashes! Heartbeats stop. Each Follower counts down its own randomized election timer (150–300 ms / milliseconds). Node N2 drew the shortest timer (152 ms) so it wakes up first!",
    anchor: { x: 206, y: 20 },
  },
  {
    pill: "5 · Term++ Vote",
    state: "Term 2 · RequestVote",
    tone: "info" as const,
    note: "Node N2 increments its clock from Term 1 to Term 2, becomes a Candidate, votes for itself (1/5), and broadcasts RequestVote RPC (Remote Procedure Call) packets to N3, N4, and N5.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Majority 3/5",
    state: "Quorum won · New Leader ✓",
    tone: "ok" as const,
    note: "N3 and N4 have not voted in Term 2 yet and confirm N2's log is up to date, so they reply VoteGranted! With 3 of 5 votes (strict majority), N2 becomes the undisputed Term 2 Leader and starts heartbeats.",
    anchor: { x: 478, y: 20 },
  },
  {
    pill: "7 · Split Vote",
    state: "2 vs 2 tie → Random backoff",
    tone: "warn" as const,
    note: "What if N2 and N4 time out at the exact same millisecond? Votes split 2 vs 2 — nobody reaches 3 of 5! Both nodes wait a fresh random timeout (160 ms vs 275 ms), so N2 wakes up first in Term 3 and wins cleanly.",
    anchor: { x: 340, y: 254 },
  },
] as const;

export function RaftElectionScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ELECTION_STEPS.length - 1);
  const step = ELECTION_STEPS[idx];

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
      ? "Raft Leader Election: One Leader, Zero Split-Brain"
      : idx === 1
        ? "Why & Where Leader Election Matters"
        : idx === 2
          ? "The 3 Raft Node Roles & State Transitions"
          : "5-Node Raft Cluster Election Simulator";

  const stageBadgeText =
    idx === 0
      ? "Term 1 · 1 Boss"
      : idx === 1
        ? "3–5 Node Quorum"
        : idx === 2
          ? "3 Roles"
          : idx === 3
            ? "Term 1 · Timeout"
            : idx === 4
              ? "Term 2 · RequestVote"
              : idx === 5
                ? "Term 2 · 3 of 5 ✓"
                : "Term 2 → Term 3";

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
              : idx === 5
                ? "server"
                : "warn";

  // 5-node cluster coordinates for steps 4..7 (idx 3..6)
  const nodes = [
    { id: "N1", x: 100, y: 122, ms: "DEAD" },
    { id: "N2", x: 230, y: 74, ms: "152 ms" },
    { id: "N3", x: 450, y: 74, ms: "238 ms" },
    { id: "N4", x: 230, y: 186, ms: "274 ms" },
    { id: "N5", x: 450, y: 186, ms: "291 ms" },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch a 5-node Raft (Replicated And Fault Tolerant) cluster detect a crashed Leader via randomized election timers, increment its Term, gather a strict 3-of-5 majority, and break split-vote ties automatically.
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
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="Raft Leader Election steps showing roles, randomized timeouts, RequestVote packets, Term badge, 3 of 5 majority tally, and split-vote recovery"
            >
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS LEADER ELECTION? */}
              {idx === 0 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 340 104 L 116 172" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 340 104 L 266 172" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 340 104 L 414 172" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 340 104 L 564 172" stroke="#244019" strokeWidth="2.1" fill="none" />

                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 340 104 L 116 172" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.6s" path="M 340 104 L 266 172" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 340 104 L 414 172" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.4s" path="M 340 104 L 564 172" />
                  </circle>

                  {/* Top Single Leader */}
                  <rect x="206" y="18" width="268" height="86" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#244019">
                    ★ Node N1 · Single Leader
                  </text>
                  <text x="340" y="63" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">
                    Accepts all writes · Sends heartbeats (50 ms)
                  </text>
                  <rect x="276" y="72" width="128" height="22" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="86" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Term 1 · Quorum 5/5 ✓
                  </text>

                  {/* 4 Followers */}
                  {[
                    { id: "N2 · Follower", x: 46 },
                    { id: "N3 · Follower", x: 196 },
                    { id: "N4 · Follower", x: 344 },
                    { id: "N5 · Follower", x: 494 },
                  ].map((f) => (
                    <g key={f.id}>
                      <rect x={f.x} y="168" width="140" height="50" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                      <text x={f.x + 70} y="190" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{f.id}</text>
                      <text x={f.x + 70} y="207" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Heartbeat OK ✓</text>
                    </g>
                  ))}

                  {/* Bottom rule pill */}
                  <rect x="128" y="232" width="424" height="26" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="249" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                    Rule: At most ONE Leader per Term — zero conflicting bosses!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE LEADER ELECTION MATTERS */}
              {idx === 1 && (
                <>
                  <path d="M 226 96 L 282 96" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 96 L 282 96" />
                  </circle>
                  <text x="254" y="84" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Failover →</text>

                  {/* Left: 1 Server (SPOF) */}
                  <rect x="20" y="20" width="206" height="152" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="95" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="104" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">1 Server Only</text>
                  <text x="123" y="121" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Single Point of Failure</text>
                  <rect x="42" y="134" width="162" height="24" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="123" y="150" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">1 crash = full outage ✕</text>

                  {/* Right: 3–5 Node Raft Quorum */}
                  <rect x="282" y="20" width="378" height="152" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="471" y="43" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    3 or 5 Replicas → Automatic Leader Failover ✓
                  </text>
                  <text x="471" y="60" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Real systems powered by Raft Leader Election:
                  </text>

                  <rect x="300" y="72" width="166" height="38" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="383" y="88" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">etcd (Kubernetes)</text>
                  <text x="383" y="102" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Cluster state &amp; pod specs</text>

                  <rect x="478" y="72" width="166" height="38" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="561" y="88" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Kafka KRaft</text>
                  <text x="561" y="102" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Topic &amp; partition controller</text>

                  <rect x="300" y="120" width="166" height="38" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="383" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">CockroachDB / TiKV</text>
                  <text x="383" y="150" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Per-range SQL shard leaders</text>

                  <rect x="478" y="120" width="166" height="38" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="561" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7b2541">HashiCorp Consul</text>
                  <text x="561" y="150" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Service discovery &amp; locks</text>

                  {/* Bottom Fault Tolerance Formula Strip */}
                  <rect x="20" y="186" width="640" height="68" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="198" width="184" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="126" y="211" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">WHY ODD NODE COUNTS?</text>
                  <text x="230" y="211" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Quorum = floor(N / 2) + 1 · Tolerates F crashes with 2F + 1 nodes:
                  </text>
                  <rect x="34" y="224" width="194" height="22" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="131" y="238" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">3 nodes → survives 1 crash</text>
                  <rect x="242" y="224" width="196" height="22" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="238" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">5 nodes → survives 2 crashes ✓</text>
                  <rect x="452" y="224" width="194" height="22" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="549" y="238" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">4 nodes → still only 1 crash!</text>
                </>
              )}

              {/* STEP 3: THE 3 ROLES & STATE MACHINE */}
              {idx === 2 && (
                <>
                  {/* Transition wires painted BEFORE boxes */}
                  <path d="M 206 108 L 248 108" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <path d="M 432 108 L 474 108" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 564 176 L 564 224 L 116 224 L 116 176" stroke="#1e3568" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />

                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 206 108 L 248 108" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 432 108 L 474 108" />
                  </circle>
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="-1.1s" path="M 564 176 L 564 224 L 116 224 L 116 176" />
                  </circle>

                  {/* Role 1: Follower */}
                  <rect x="24" y="42" width="182" height="134" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="115" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3568">1 · Follower</text>
                  <text x="115" y="90" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Default starting state</text>
                  <text x="115" y="110" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Resets timer on heartbeat</text>
                  <rect x="42" y="128" width="146" height="32" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="115" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">Forwards writes to Leader</text>

                  {/* Role 2: Candidate */}
                  <rect x="248" y="42" width="184" height="134" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="340" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6b4910">2 · Candidate</text>
                  <text x="340" y="90" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Timer expired (150–300 ms)</text>
                  <text x="340" y="110" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Term++ · Votes for self</text>
                  <rect x="266" y="128" width="148" height="32" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="340" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Broadcasts RequestVote</text>

                  {/* Role 3: Leader */}
                  <rect x="474" y="42" width="182" height="134" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="565" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill="#244019">3 · Leader ★</text>
                  <text x="565" y="90" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Won majority (3 of 5)</text>
                  <text x="565" y="110" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Appends all client writes</text>
                  <rect x="492" y="128" width="146" height="32" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="565" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Sends heartbeats (50 ms)</text>

                  {/* Step-down label pill on bottom wire */}
                  <rect x="196" y="210" width="288" height="28" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="340" y="228" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    Sees higher Term number → immediately steps down to Follower
                  </text>
                </>
              )}

              {/* STEPS 4–7: 5-NODE CLUSTER ELECTION SIMULATOR */}
              {idx >= 3 && (
                <>
                  {/* Top Term & Tally Bar */}
                  <rect x="20" y="16" width="142" height="30" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="91" y="35" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">
                    {idx === 3 ? "Term 1 · Silent" : idx === 6 ? "Term 2 → Term 3" : "Term 2 Active"}
                  </text>

                  <rect
                    x="490"
                    y="16"
                    width="170"
                    height="30"
                    rx="12"
                    fill={idx === 5 ? "#e2f2d7" : idx === 6 ? "#fce0dc" : "#fff3d6"}
                    stroke={idx === 5 ? "#244019" : idx === 6 ? "#a8402f" : "#b7852b"}
                    strokeWidth="1.6"
                  />
                  <text
                    x="575"
                    y="35"
                    textAnchor="middle"
                    fontSize="10.2"
                    fontWeight="800"
                    fill={idx === 5 ? "#244019" : idx === 6 ? "#a8402f" : "#6b4910"}
                  >
                    {idx === 3
                      ? "Leader N1 Crashed ✕"
                      : idx === 4
                        ? "Votes: 1 of 5 (asking...)"
                        : idx === 5
                          ? "Votes: 3 of 5 ✓ Elected!"
                          : "Tie: 2 vs 2 · Retry!"}
                  </text>

                  {/* Wires painted BEFORE node cards */}
                  {idx === 4 && (
                    <>
                      <path d="M 284 96 L 396 96" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                      <path d="M 230 128 L 230 162" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                      <path d="M 284 114 L 396 184" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 284 96 L 396 96" />
                      </circle>
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 230 128 L 230 162" />
                      </circle>
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 284 114 L 396 184" />
                      </circle>
                    </>
                  )}

                  {idx === 5 && (
                    <>
                      <path d="M 396 96 L 284 96" stroke="#244019" strokeWidth="2.5" fill="none" />
                      <path d="M 230 162 L 230 128" stroke="#244019" strokeWidth="2.5" fill="none" />
                      <path d="M 284 114 L 396 184" stroke="#244019" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                      <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 396 96 L 284 96" />
                      </circle>
                      <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 230 162 L 230 128" />
                      </circle>
                    </>
                  )}

                  {idx === 6 && (
                    <>
                      <path d="M 284 96 L 396 96" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                      <path d="M 284 202 L 396 202" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                      <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 284 96 L 396 96" />
                      </circle>
                      <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 284 202 L 396 202" />
                      </circle>
                    </>
                  )}

                  {/* Render 5 cluster nodes */}
                  {nodes.map((n) => {
                    const isDead = n.id === "N1";
                    const isN2 = n.id === "N2";
                    const isN3 = n.id === "N3";
                    const isN4 = n.id === "N4";
                    const isN5 = n.id === "N5";

                    let fill = "#dfebf9";
                    let stroke = "#1e3568";
                    let role = "Follower";
                    let sub = `Timer: ${n.ms}`;

                    if (isDead) {
                      fill = "#fce0dc";
                      stroke = "#a8402f";
                      role = "Old Leader ✕";
                      sub = "Crashed / Silent";
                    } else if (idx === 3) {
                      if (isN2) {
                        fill = "#fff3d6";
                        stroke = "#b7852b";
                        role = "Timer Fired!";
                        sub = "152 ms (1st!)";
                      }
                    } else if (idx === 4) {
                      if (isN2) {
                        fill = "#fff3d6";
                        stroke = "#b7852b";
                        role = "Candidate (T2)";
                        sub = "Self-vote (1/5)";
                      } else {
                        sub = "Gets RequestVote";
                      }
                    } else if (idx === 5) {
                      if (isN2) {
                        fill = "#e2f2d7";
                        stroke = "#244019";
                        role = "★ Leader (T2)";
                        sub = "Won 3 of 5 ✓";
                      } else if (isN3 || isN4) {
                        fill = "#e2f2d7";
                        stroke = "#244019";
                        role = "Follower";
                        sub = "Voted for N2 ✓";
                      } else if (isN5) {
                        sub = "Accepts Leader N2";
                      }
                    } else if (idx === 6) {
                      if (isN2) {
                        fill = "#fff3d6";
                        stroke = "#b7852b";
                        role = "Candidate A";
                        sub = "2 votes · Retry 160ms";
                      } else if (isN3) {
                        fill = "#fff3d6";
                        stroke = "#b7852b";
                        role = "Voted A";
                        sub = "N2 + N3 = 2/5";
                      } else if (isN4) {
                        fill = "#fce0dc";
                        stroke = "#a8402f";
                        role = "Candidate B";
                        sub = "2 votes · Retry 275ms";
                      } else if (isN5) {
                        fill = "#fce0dc";
                        stroke = "#a8402f";
                        role = "Voted B";
                        sub = "N4 + N5 = 2/5";
                      }
                    }

                    const boxX = n.x - 56;
                    const boxY = n.y - 28;
                    return (
                      <g key={n.id}>
                        <rect
                          x={boxX}
                          y={boxY}
                          width="112"
                          height="56"
                          rx="13"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isN2 && idx >= 3 ? "2.3" : "1.6"}
                        />
                        <text x={n.x} y={n.y - 8} textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                          {n.id} · {role}
                        </text>
                        <text x={n.x} y={n.y + 8} textAnchor="middle" fontSize="8.8" fontWeight="700" fill={stroke}>
                          {sub}
                        </text>
                        {/* Randomized election timer bar on step 4 */}
                        {idx === 3 && !isDead && (
                          <>
                            <rect x={boxX + 12} y={n.y + 15} width="88" height="6" rx="3" fill="#fff" stroke="#d6cfc4" strokeWidth="1" />
                            <rect
                              x={boxX + 12}
                              y={n.y + 15}
                              width={isN2 ? 88 : isN3 ? 52 : isN4 ? 38 : 26}
                              height="6"
                              rx="3"
                              fill={isN2 ? "#b7852b" : "#9bbbe8"}
                            />
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Right Explanation Card inside SVG */}
                  <rect x="524" y="64" width="138" height="156" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="593" y="88" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    {idx === 3
                      ? "Random Timers"
                      : idx === 4
                        ? "RequestVote RPC"
                        : idx === 5
                          ? "Quorum Reached!"
                          : "Split-Vote Fix"}
                  </text>
                  <text x="593" y="108" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    {idx === 3
                      ? "N2: 152 ms (wins)"
                      : idx === 4
                        ? "Term = 2"
                        : idx === 5
                          ? "N2 + N3 + N4"
                          : "2 vs 2 = no quorum"}
                  </text>
                  <text x="593" y="124" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    {idx === 3
                      ? "N3: 238 ms"
                      : idx === 4
                        ? "Candidate = N2"
                        : idx === 5
                          ? "= 3 of 5 votes ✓"
                          : "Both reset timers:"}
                  </text>
                  <text x="593" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    {idx === 3
                      ? "N4: 274 ms"
                      : idx === 4
                        ? "Log Index check"
                        : idx === 5
                          ? "Heartbeats resume"
                          : "N2 waits 160 ms"}
                  </text>
                  <rect
                    x="536"
                    y="156"
                    width="114"
                    height="50"
                    rx="10"
                    fill={idx === 5 ? "#e2f2d7" : "#fff3d6"}
                    stroke={idx === 5 ? "#244019" : "#b7852b"}
                    strokeWidth="1.3"
                  />
                  <text
                    x="593"
                    y="176"
                    textAnchor="middle"
                    fontSize="8.9"
                    fontWeight="800"
                    fill={idx === 5 ? "#244019" : "#6b4910"}
                  >
                    {idx === 3
                      ? "No tied start!"
                      : idx === 4
                        ? "1 vote per node"
                        : idx === 5
                          ? "1 Leader per Term"
                          : "N2 wins Term 3 ✓"}
                  </text>
                  <text x="593" y="193" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#5b534a">
                    {idx === 3
                      ? "N2 goes Candidate"
                      : idx === 4
                        ? "per Term only"
                        : idx === 5
                          ? "Split-brain = 0"
                          : "Random jitter wins"}
                  </text>

                  {/* Bottom status strip */}
                  <rect x="20" y="232" width="640" height="26" rx="11" fill="#fff" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="340" y="249" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    {idx === 3
                      ? "Randomized election timeouts (150–300 ms) stop every Follower from running at once."
                      : idx === 4
                        ? "Candidate N2 sends RequestVote(term=2, lastLogIndex) to peers — older logs are rejected."
                        : idx === 5
                          ? "Strict majority (3/5) guarantees any two quorums overlap by at least 1 node!"
                          : "Split vote? No problem — fresh random backoff breaks the tie on the very next Term!"}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Leader election steps">
                {ELECTION_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Leader / Elected</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Candidate / Timer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Follower / RequestVote</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Crashed / Split Tie</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ELECTION_STEPS.map((st, i) => (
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
 * 3. STEP 3 — LOG REPLICATION & COMMIT SAFETY (moments: 7)
 * ========================================================================== */

const REPLICATION_STEPS = [
  {
    pill: "1 · What",
    state: "Ordered Replicated Log",
    tone: "info" as const,
    note: "Log Replication turns a 5-node cluster into one identical state machine. Every client write becomes a numbered log entry (Term + Command, like [T1:x=1][T2:y=5]) copied in the exact same order across nodes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Same Order = Same State",
    tone: "warn" as const,
    note: "If Node A runs x=1 then x=5 while Node B runs x=5 then x=1, their databases permanently diverge. By replicating one ordered log first, every node applying that log ends up with the exact same state.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Append Log",
    state: "Uncommitted on Leader",
    tone: "warn" as const,
    note: "A client sends SET y = 5 to Leader N2. N2 appends [T2: y=5] at Index 2 in its own Write-Ahead Log (uncommitted!) and broadcasts AppendEntries RPC (Remote Procedure Call) to all Followers.",
    anchor: { x: 248, y: 20 },
  },
  {
    pill: "4 · Majority Ack",
    state: "3 of 5 Nodes Saved ✓",
    tone: "info" as const,
    note: "Followers N3 and N4 verify their previous log entry matches (Log Matching Property), write [T2: y=5] to disk, and reply ACK (Acknowledgment). Leader N2 + N3 + N4 = 3 of 5 nodes saved!",
    anchor: { x: 460, y: 20 },
  },
  {
    pill: "5 · Commit Index",
    state: "Commit Index 1 → 2",
    tone: "ok" as const,
    note: "Because a strict majority (3 of 5) holds [T2: y=5], Leader N2 advances its Commit Index from 1 to 2. The entry is now durable and permanent — any future Leader is guaranteed to contain it!",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Apply & Reply",
    state: "FSM Applied · OK to Client",
    tone: "ok" as const,
    note: "Leader N2 applies y = 5 to its FSM (Finite State Machine), replies HTTP 200 OK to the client, and sends the new Commit Index = 2 in its next heartbeat so all Followers apply y = 5 too.",
    anchor: { x: 560, y: 20 },
  },
  {
    pill: "7 · Partition Safe",
    state: "Minority (2/5) Cannot Commit",
    tone: "bad" as const,
    note: "Network cut! Old Leader N2 is trapped alone with N1 (2 of 5). A client writes [T2: z=9] to N2, but N2 only gets 2/5 ACKs — NEVER commits! Meanwhile N3, N4, N5 (3/5) elect Term 3 Leader N3 and overwrite N2's uncommitted entry when healed.",
    anchor: { x: 340, y: 254 },
  },
] as const;

export function RaftReplicationScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), REPLICATION_STEPS.length - 1);
  const step = REPLICATION_STEPS[idx];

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
      ? "Raft Log Replication: Ordered Log Slots"
      : idx === 1
        ? "Why Replicated State Machines Need Ordered Logs"
        : idx === 6
          ? "Partition Safety: Why an Old Isolated Leader Cannot Commit"
          : "5-Node Replicated Log & Commit Index Flow";

  const stageBadgeText =
    idx === 0
      ? "[T1:x=1][T2:y=5]"
      : idx === 1
        ? "Deterministic FSM"
        : idx === 2
          ? "Index 2 · Uncommitted"
          : idx === 3
            ? "3 of 5 ACKs ✓"
            : idx === 4
              ? "Commit Index = 2"
              : idx === 5
                ? "Applied · 200 OK"
                : "2/5 Blocked · 3/5 Safe";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2
          ? "warn"
          : idx === 3
            ? "client"
            : idx === 4 || idx === 5
              ? "server"
              : "bad";

  // 5 horizontal node rows for steps 3..6 (idx 2..5)
  const logRows = [
    { name: "N2 (Leader ★)", hasSlot2: true, committed2: idx >= 4, isLeader: true },
    { name: "N3 (Follower)", hasSlot2: idx >= 3, committed2: idx >= 5, isLeader: false },
    { name: "N4 (Follower)", hasSlot2: idx >= 3, committed2: idx >= 5, isLeader: false },
    { name: "N5 (Follower)", hasSlot2: idx >= 5, committed2: idx >= 5, isLeader: false },
    { name: "N1 (Slow/Lag)", hasSlot2: false, committed2: false, isLeader: false },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow a client write through Raft&apos;s horizontal log slots — from Leader append and 3-of-5 majority ACK (Acknowledgment) to Commit Index, FSM (Finite State Machine) apply, and why an isolated minority Leader can never commit.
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
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="Raft Log Replication showing horizontal replicated log slots, majority acknowledgment before commit, and partition safety blocking an isolated minority leader"
            >
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS LOG REPLICATION? */}
              {idx === 0 && (
                <>
                  <path d="M 150 112 L 204 112" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 484 112 L 534 112" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 150 112 L 204 112" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 484 112 L 534 112" />
                  </circle>

                  {/* Client */}
                  <rect x="20" y="64" width="130" height="96" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="102" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Client Write</text>
                  <rect x="38" y="114" width="94" height="26" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="85" y="131" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">SET y = 5</text>

                  {/* Center Ordered Log */}
                  <rect x="204" y="34" width="280" height="156" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="344" y="60" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">
                    Replicated Write-Ahead Log
                  </text>
                  <text x="344" y="77" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Every slot stores (Term, Index, Command)
                  </text>

                  {/* 3 horizontal log slots */}
                  <rect x="220" y="92" width="78" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="259" y="110" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Idx 1 · T1</text>
                  <text x="259" y="126" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">x = 1 ✓</text>

                  <rect x="305" y="92" width="78" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="344" y="110" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Idx 2 · T2</text>
                  <text x="344" y="126" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">y = 5 ✓</text>

                  <rect x="390" y="92" width="78" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="429" y="110" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Idx 3 · T2</text>
                  <text x="429" y="126" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">next...</text>

                  <rect x="234" y="148" width="220" height="26" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="344" y="165" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">
                    Copied to 3/5 nodes before commit ✓
                  </text>

                  {/* Right State Machine */}
                  <rect x="534" y="64" width="126" height="96" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="597" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">State Machine</text>
                  <text x="597" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">(FSM on all 5)</text>
                  <rect x="550" y="124" width="94" height="24" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="597" y="140" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">x=1, y=5 ✓</text>

                  {/* Bottom rule */}
                  <rect x="118" y="218" width="444" height="30" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="237" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Same starting state + same ordered log = 100% identical replicas!
                  </text>
                </>
              )}

              {/* STEP 2: WHY ORDER MATTERS (DIVERGENT VS ORDERED) */}
              {idx === 1 && (
                <>
                  {/* Left: Unordered Chaos */}
                  <rect x="20" y="24" width="308" height="218" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="174" y="50" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#7c271b">
                    Without Ordered Log ✕
                  </text>
                  <text x="174" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">
                    Packets arrive in different orders!
                  </text>

                  <rect x="38" y="84" width="272" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="52" y="103" fontSize="9.6" fontWeight="800" fill="#2a2622">Node A gets: x=1 → x=5</text>
                  <text x="296" y="103" textAnchor="end" fontSize="10" fontWeight="900" fill="#1e3568">Final: x = 5</text>
                  <text x="52" y="119" fontSize="8.8" fontWeight="600" fill="#5b534a">Applied second write last</text>

                  <rect x="38" y="138" width="272" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="52" y="157" fontSize="9.6" fontWeight="800" fill="#2a2622">Node B gets: x=5 → x=1</text>
                  <text x="296" y="157" textAnchor="end" fontSize="10" fontWeight="900" fill="#a8402f">Final: x = 1</text>
                  <text x="52" y="173" fontSize="8.8" fontWeight="600" fill="#5b534a">Network delay flipped order!</text>

                  <rect x="52" y="196" width="244" height="30" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="174" y="215" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">
                    Silent data corruption (5 ≠ 1) ✕
                  </text>

                  {/* Right: Raft Ordered Log */}
                  <rect x="352" y="24" width="308" height="218" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="506" y="50" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    With Raft Replicated Log ✓
                  </text>
                  <text x="506" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">
                    Leader assigns strict Index 1, 2, 3...
                  </text>

                  <rect x="370" y="84" width="272" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="384" y="103" fontSize="9.6" fontWeight="800" fill="#2a2622">Node A: [1: x=1] [2: x=5]</text>
                  <text x="628" y="103" textAnchor="end" fontSize="10" fontWeight="900" fill="#244019">x = 5 ✓</text>
                  <text x="384" y="119" fontSize="8.8" fontWeight="600" fill="#4f473f">Checks prevLogIndex before append</text>

                  <rect x="370" y="138" width="272" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="384" y="157" fontSize="9.6" fontWeight="800" fill="#2a2622">Node B: [1: x=1] [2: x=5]</text>
                  <text x="628" y="157" textAnchor="end" fontSize="10" fontWeight="900" fill="#244019">x = 5 ✓</text>
                  <text x="384" y="173" fontSize="8.8" fontWeight="600" fill="#4f473f">Exact same log slot sequence</text>

                  <rect x="384" y="196" width="244" height="30" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="506" y="215" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    100% identical state on every node ✓
                  </text>
                </>
              )}

              {/* STEPS 3–6: HORIZONTAL REPLICATED LOG SLOTS ACROSS 5 NODES */}
              {idx >= 2 && idx <= 5 && (
                <>
                  {/* Animated RPC arrow on left/right */}
                  {idx === 2 && (
                    <>
                      <path d="M 106 60 L 146 60" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                      <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 106 60 L 146 60" />
                      </circle>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <path d="M 434 102 L 434 60" stroke="#244019" strokeWidth="2.3" fill="none" />
                      <path d="M 454 144 L 454 60" stroke="#244019" strokeWidth="2.3" fill="none" />
                      <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 434 102 L 434 60" />
                      </circle>
                      <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 454 144 L 454 60" />
                      </circle>
                    </>
                  )}
                  {idx === 5 && (
                    <>
                      <path d="M 146 60 L 106 60" stroke="#244019" strokeWidth="2.5" fill="none" />
                      <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 146 60 L 106 60" />
                      </circle>
                    </>
                  )}

                  {/* Left Client Box */}
                  <rect
                    x="16"
                    y="32"
                    width="90"
                    height="62"
                    rx="12"
                    fill={idx === 5 ? "#e2f2d7" : "#dfebf9"}
                    stroke={idx === 5 ? "#244019" : "#1e3568"}
                    strokeWidth="1.7"
                  />
                  <text x="61" y="55" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">Client</text>
                  <text x="61" y="72" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 5 ? "#244019" : "#1e3568"}>
                    {idx === 5 ? "200 OK ✓" : "SET y=5"}
                  </text>
                  <text x="61" y="85" textAnchor="middle" fontSize="8" fontWeight="700" fill="#5b534a">
                    {idx === 5 ? "Durable!" : "Waiting..."}
                  </text>

                  {/* Commit Index Column Header */}
                  <text x="304" y="25" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6f665c">INDEX 1</text>
                  <text x="394" y="25" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6f665c">INDEX 2</text>

                  {/* Vertical Commit Index Dashed Line */}
                  <line
                    x1={idx >= 4 ? 442 : 349}
                    y1="30"
                    x2={idx >= 4 ? 442 : 349}
                    y2="246"
                    stroke="#244019"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <rect
                    x={idx >= 4 ? 392 : 299}
                    y="244"
                    width="102"
                    height="20"
                    rx="9"
                    fill="#e2f2d7"
                    stroke="#244019"
                    strokeWidth="1.3"
                  />
                  <text
                    x={idx >= 4 ? 443 : 350}
                    y="257"
                    textAnchor="middle"
                    fontSize="8.6"
                    fontWeight="800"
                    fill="#244019"
                  >
                    {idx >= 4 ? "Commit Idx = 2 ✓" : "Commit Idx = 1"}
                  </text>

                  {/* 5 Horizontal Node Log Rows */}
                  {logRows.map((row, ri) => {
                    const y = 38 + ri * 40;
                    return (
                      <g key={row.name}>
                        {/* Node label */}
                        <rect
                          x="146"
                          y={y}
                          width="106"
                          height="32"
                          rx="9"
                          fill={row.isLeader ? "#e2f2d7" : "#fbfaf7"}
                          stroke={row.isLeader ? "#244019" : "#cdbfab"}
                          strokeWidth={row.isLeader ? "1.8" : "1.3"}
                        />
                        <text x="199" y={y + 20} textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                          {row.name}
                        </text>

                        {/* Slot 1: [T1: x=1] (Committed on all 5) */}
                        <rect x="262" y={y} width="82" height="32" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                        <text x="303" y={y + 20} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                          [T1: x=1]
                        </text>

                        {/* Slot 2: [T2: y=5] */}
                        {row.hasSlot2 ? (
                          <>
                            <rect
                              x="352"
                              y={y}
                              width="84"
                              height="32"
                              rx="8"
                              fill={row.committed2 ? "#e2f2d7" : "#fff3d6"}
                              stroke={row.committed2 ? "#244019" : "#b7852b"}
                              strokeWidth="1.6"
                            />
                            <text
                              x="394"
                              y={y + 20}
                              textAnchor="middle"
                              fontSize="9.4"
                              fontWeight="800"
                              fill={row.committed2 ? "#244019" : "#6b4910"}
                            >
                              [T2: y=5]
                            </text>
                          </>
                        ) : (
                          <>
                            <rect
                              x="352"
                              y={y}
                              width="84"
                              height="32"
                              rx="8"
                              fill="#fff"
                              stroke="#d6cfc4"
                              strokeWidth="1.2"
                              strokeDasharray="4 3"
                            />
                            <text x="394" y={y + 20} textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#8b8176">
                              empty
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Right Status Panel */}
                  <rect x="480" y="38" width="184" height="192" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="572" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2622">
                    {idx === 2
                      ? "Step 3 · Append"
                      : idx === 3
                        ? "Step 4 · Quorum ACK"
                        : idx === 4
                          ? "Step 5 · Commit"
                          : "Step 6 · Apply & Reply"}
                  </text>
                  <rect
                    x="496"
                    y="78"
                    width="152"
                    height="46"
                    rx="10"
                    fill={idx >= 4 ? "#e2f2d7" : "#fff3d6"}
                    stroke={idx >= 4 ? "#244019" : "#b7852b"}
                    strokeWidth="1.4"
                  />
                  <text x="572" y="98" textAnchor="middle" fontSize="10.2" fontWeight="800" fill={idx >= 4 ? "#244019" : "#6b4910"}>
                    {idx === 2
                      ? "1 of 5 saved"
                      : idx === 3
                        ? "3 of 5 ACKs ✓"
                        : idx === 4
                          ? "Commit Index = 2 ✓"
                          : "FSM: x=1, y=5 ✓"}
                  </text>
                  <text x="572" y="114" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">
                    {idx === 2
                      ? "Not committed yet!"
                      : idx === 3
                        ? "N2 + N3 + N4 match"
                        : idx === 4
                          ? "Durable on majority"
                          : "Client gets 200 OK"}
                  </text>

                  <text x="572" y="148" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f473f">
                    {idx === 2
                      ? "Sending AppendEntries"
                      : idx === 3
                        ? "N1 & N5 can be slow"
                        : idx === 4
                          ? "Any future Leader"
                          : "Next heartbeat syncs"}
                  </text>
                  <text x="572" y="164" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f473f">
                    {idx === 2
                      ? "to N3, N4, N5, N1..."
                      : idx === 3
                        ? "without blocking writes!"
                        : idx === 4
                          ? "MUST have [T2: y=5]"
                          : "Commit Index to peers"}
                  </text>
                  <rect x="496" y="182" width="152" height="32" rx="10" fill="#fff" stroke="#d6cfc4" strokeWidth="1.2" />
                  <text x="572" y="202" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">
                    {idx === 5 ? "Write complete! ✓" : "Waiting for majority"}
                  </text>
                </>
              )}

              {/* STEP 7: PARTITION SAFETY — ISOLATED MINORITY LEADER CANNOT COMMIT */}
              {idx === 6 && (
                <>
                  {/* Partition lightning wall down the center */}
                  <line x1="336" y1="22" x2="336" y2="218" stroke="#a8402f" strokeWidth="2.6" strokeDasharray="6 4" />
                  <rect x="292" y="96" width="88" height="36" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="336" y="113" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">⚡ SPLIT</text>
                  <text x="336" y="125" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7c271b">Network Cut</text>

                  {/* Left Side: Isolated Minority (2 of 5) */}
                  <rect x="18" y="22" width="268" height="196" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="152" y="46" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">
                    Minority Side (2 of 5 Nodes)
                  </text>
                  <text x="152" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">
                    Old Leader N2 (Term 2) is isolated!
                  </text>

                  <rect x="32" y="74" width="240" height="34" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="44" y="95" fontSize="9.4" fontWeight="800" fill="#2a2622">N2 (Old):</text>
                  <rect x="108" y="80" width="70" height="22" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.1" />
                  <text x="143" y="94" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">T2: y=5</text>
                  <rect x="184" y="80" width="78" height="22" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" strokeDasharray="3 2" />
                  <text x="223" y="94" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a8402f">T2: z=9 ✕</text>

                  <rect x="32" y="116" width="240" height="34" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="44" y="137" fontSize="9.4" fontWeight="800" fill="#2a2622">N1 (Fol):</text>
                  <rect x="108" y="122" width="70" height="22" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.1" />
                  <text x="143" y="136" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">T2: y=5</text>
                  <rect x="184" y="122" width="78" height="22" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" strokeDasharray="3 2" />
                  <text x="223" y="136" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a8402f">T2: z=9 ✕</text>

                  <rect x="32" y="164" width="240" height="42" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="152" y="182" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">
                    Only 2/5 ACKs → CANNOT COMMIT!
                  </text>
                  <text x="152" y="197" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#5b534a">
                    z=9 stays uncommitted · discarded on heal
                  </text>

                  {/* Right Side: Healthy Majority (3 of 5) */}
                  <rect x="386" y="22" width="276" height="196" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="524" y="46" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">
                    Majority Side (3 of 5 Nodes) ✓
                  </text>
                  <text x="524" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">
                    Elects New Leader N3 (Term 3)!
                  </text>

                  {["N3 (New ★):", "N4 (Fol):", "N5 (Fol):"].map((label, ri) => (
                    <g key={label}>
                      <rect x="400" y={74 + ri * 34} width="248" height="28" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                      <text x="410" y={92 + ri * 34} fontSize="9" fontWeight="800" fill="#2a2622">{label}</text>
                      <rect x="484" y={78 + ri * 34} width="72" height="20" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.1" />
                      <text x="520" y={91 + ri * 34} textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">T2: y=5</text>
                      <rect x="562" y={78 + ri * 34} width="78" height="20" rx="6" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                      <text x="601" y={91 + ri * 34} textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1e3568">T3: w=8 ✓</text>
                    </g>
                  ))}

                  <rect x="400" y="180" width="248" height="28" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="524" y="198" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                    3/5 Quorum → Commits [T3: w=8] ✓
                  </text>

                  {/* Bottom summary bar */}
                  <rect x="18" y="230" width="644" height="26" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="247" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    When cable heals: N2 sees Term 3 &gt; Term 2, steps down, drops uncommitted z=9, and copies w=8 ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Log replication steps">
                {REPLICATION_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Committed Slot</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Uncommitted Slot</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />New Term Commit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Blocked Minority</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {REPLICATION_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REAL RAFT SYSTEMS & RAFT VS PAXOS (moments: 4)
 * ========================================================================== */

const RAFT_SYSTEMS = [
  {
    pill: "1/4 · etcd (Kubernetes)",
    state: "3–5 Node Metadata Store",
    tone: "info" as const,
    x: 18,
    y: 20,
    fill: "#dfebf9",
    stroke: "#1e3568",
    title: "1/4 · etcd (Kubernetes)",
    sub: "Cluster brain & control plane",
    items: [
      "Stores every Pod, Secret, and Service",
      "Single 3-node or 5-node Raft group",
      "Linearizable reads + MVCC watch API",
    ],
    note: "etcd is the Raft-backed key-value brain behind Kubernetes. A 3-node or 5-node etcd cluster uses Raft so every API server agrees on which Pods should run, with zero split-brain scheduling.",
    anchor: { x: 175, y: 20 },
  },
  {
    pill: "2/4 · Consul / Kafka KRaft",
    state: "Locks & Broker Metadata",
    tone: "ok" as const,
    x: 348,
    y: 20,
    fill: "#e2f2d7",
    stroke: "#244019",
    title: "2/4 · Consul & Kafka KRaft",
    sub: "Discovery, locks & event brokers",
    items: [
      "Consul: Raft for service catalog & locks",
      "Kafka KRaft: Raft replaces ZooKeeper",
      "Fast failover for topic metadata logs",
    ],
    note: "HashiCorp Consul uses Raft for strongly consistent service discovery and distributed locks, while Apache Kafka KRaft (Kafka Raft) embeds Raft directly into brokers — eliminating external ZooKeeper clusters.",
    anchor: { x: 505, y: 20 },
  },
  {
    pill: "3/4 · CockroachDB / TiKV",
    state: "Multi-Raft Sharded SQL",
    tone: "db" as const,
    x: 18,
    y: 140,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    title: "3/4 · CockroachDB & TiKV",
    sub: "Multi-Raft across 1000s of shards",
    items: [
      "Splits SQL data into 64 MB key ranges",
      "Each range runs its own 3-node Raft group",
      "Scales writes horizontally across machines",
    ],
    note: "One Raft group caps out at 1 Leader's write speed. Distributed SQL (Structured Query Language) databases like CockroachDB and TiKV run Multi-Raft — thousands of tiny 3-node Raft groups, one per data range!",
    anchor: { x: 175, y: 254 },
  },
  {
    pill: "4/4 · Raft vs Paxos",
    state: "Understandability vs Flexibility",
    tone: "warn" as const,
    x: 348,
    y: 140,
    fill: "#fff3d6",
    stroke: "#b7852b",
    title: "4/4 · Raft vs Paxos",
    sub: "Same safety · Easier to build",
    items: [
      "Raft: Strong Leader + sequential log only",
      "Paxos: Out-of-order slots, harder to code",
      "Same fault tolerance: 2F + 1 nodes",
    ],
    note: "Raft and Multi-Paxos offer the exact same fault tolerance (2F + 1 nodes) and safety guarantees. Raft was explicitly engineered for understandability by splitting Election and Log Replication with a strong Leader.",
    anchor: { x: 505, y: 254 },
  },
] as const;

export function RaftSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RAFT_SYSTEMS.length - 1);
  const step = RAFT_SYSTEMS[idx];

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
          Map Raft to the real-world systems interviewers ask about — etcd (Kubernetes), Consul &amp; Kafka KRaft (Kafka Raft), Multi-Raft in CockroachDB/TiKV, and how Raft compares to Paxos.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Real-World Raft Systems &amp; Raft vs Paxos</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "db" : "warn"}>
              Production Map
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
        <div className={s.pillRowSingle} role="group" aria-label="Real Raft systems">
          {RAFT_SYSTEMS.map((sys, i) => (
            <button
              key={sys.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {sys.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 272"
              role="img"
              aria-label="2 by 2 spotlight grid comparing etcd, Consul and Kafka KRaft, CockroachDB and TiKV Multi-Raft, and Raft versus Paxos"
            >
              {/* Zero-overlap PanelLink top/bottom outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {RAFT_SYSTEMS.map((q, qi) => {
                const active = idx === qi;
                return (
                  <g
                    key={q.title}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(qi)}
                  >
                    <rect
                      x={q.x}
                      y={q.y}
                      width="314"
                      height="112"
                      rx="14"
                      fill={q.fill}
                      stroke={q.stroke}
                      strokeWidth={active ? "2.6" : "1.6"}
                    />
                    <text x={q.x + 14} y={q.y + 22} fontSize="11.2" fontWeight="800" fill={q.stroke}>
                      {q.title}
                    </text>
                    <text x={q.x + 14} y={q.y + 37} fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {q.sub}
                    </text>
                    {q.items.map((item, di) => (
                      <g key={item}>
                        <rect
                          x={q.x + 14}
                          y={q.y + 46 + di * 20}
                          width="286"
                          height="16.5"
                          rx="7"
                          fill="#fff"
                          stroke={q.stroke}
                          strokeWidth="1.1"
                          opacity="0.96"
                        />
                        <text
                          x={q.x + 157}
                          y={q.y + 57.5 + di * 20}
                          textAnchor="middle"
                          fontSize="8.9"
                          fontWeight="800"
                          fill={q.stroke}
                        >
                          {item}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />etcd (Single Raft)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Consul / KRaft</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Multi-Raft SQL</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Raft vs Paxos</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {RAFT_SYSTEMS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT CONSENSUS PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "config",
    title: "1 · Cluster Config Store",
    signal: "Kubernetes cluster metadata, service locks, and leader leases (3–5 nodes)",
    winner: "singleRaft" as const,
    winnerTone: "client" as const,
    winnerLabel: "Single Raft (3–5)",
    winnerTools: "etcd · Consul · Kafka KRaft",
    why: "A single 3-node or 5-node Raft group gives strict linearizable consistency with automatic sub-second Leader failover — ideal for small, mission-critical metadata.",
    switchLater: "When total data exceeds a few gigabytes or write throughput outgrows one Leader's disk and CPU (Central Processing Unit), shard into Multi-Raft.",
    singleNote: "Winner! 3–5 nodes · linearizable metadata ✓",
    multiNote: "Overkill for small cluster config & locks",
    noRaftNote: "Dangerous: split-brain breaks cluster locks!",
  },
  {
    id: "sql",
    title: "2 · Distributed SQL Shard",
    signal: "Terabytes of strongly consistent bank accounts & orders across dozens of nodes",
    winner: "multiRaft" as const,
    winnerTone: "db" as const,
    winnerLabel: "Multi-Raft",
    winnerTools: "CockroachDB · TiKV · YugabyteDB",
    why: "Splitting tables into 64 MB (megabyte) key ranges — each backed by its own 3-node Raft group — spreads Leader write load across every machine in the cluster.",
    switchLater: "If your workload is tiny (< 50 GB) and fits comfortably on one primary database, a single Raft-backed store or managed primary-replica SQL database is simpler.",
    singleNote: "Bottleneck: 1 single Leader caps write speed!",
    multiNote: "Winner! 1000s of 3-node Raft ranges ✓",
    noRaftNote: "Cannot guarantee strong SQL transactions",
  },
  {
    id: "stateless",
    title: "3 · Stateless Web Fleet",
    signal: "200 web API servers serving product pages & JSON (JavaScript Object Notation) responses",
    winner: "noRaft" as const,
    winnerTone: "server" as const,
    winnerLabel: "Skip Raft (LB)",
    winnerTools: "Load Balancer · Auto-Scaling",
    why: "Stateless servers hold no shared durable state — they never need a Leader or replicated log! A plain Load Balancer + health checks scales to thousands of nodes effortlessly.",
    switchLater: "Only introduce Raft (or a Raft-backed store like etcd) if your fleet needs a single elected cron coordinator or distributed lock.",
    singleNote: "Wrong tool: adds quorum latency for zero gain!",
    multiNote: "Unnecessary complexity for stateless HTTP",
    noRaftNote: "Winner! Plain Load Balancer scales 1000x ✓",
  },
  {
    id: "global50",
    title: "4 · 50-Node Global Sync",
    signal: "50 machines spread across 5 continents that need fast local updates",
    winner: "multiRaft" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Regional / Multi-Raft",
    winnerTools: "3–5 Voters + Read Replicas / Gossip",
    why: "Never put 50 voting nodes in one Raft group — waiting for 26 cross-continent ACKs (Acknowledgments) destroys latency! Keep 3–5 voting nodes per regional Raft group and stream non-voting learner replicas or use Gossip for membership.",
    switchLater: "If eventual consistency is acceptable globally (like caches or feeds), switch to AP (Availability + Partition Tolerance) Gossip or async multi-region replication.",
    singleNote: "Too slow: 26-node global quorum stalls writes!",
    multiNote: "Winner! 3–5 voters + non-voting learners ✓",
    noRaftNote: "Use Gossip only if strong order is not needed",
  },
] as const;

export function RaftChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "singleRaft",
      label: "Single Raft Group (3–5 Nodes)",
      icon: "/icons/raft/raft-leader.jpg",
      y: 18,
      note: c.singleNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "singleRaft",
    },
    {
      key: "multiRaft",
      label: "Multi-Raft / Regional Voters",
      icon: "/icons/raft/quorum-ballot.jpg",
      y: 74,
      note: c.multiNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "multiRaft",
    },
    {
      key: "noRaft",
      label: "No Raft (Load Balancer / Gossip)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.noRaftNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "noRaft",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Know when to pick a single 3–5 node Raft cluster, when to shard into Multi-Raft with non-voting learners, and when to skip consensus completely.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Single Raft, Multi-Raft, and No Raft architectures for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Right comparison lanes (clean horizontal gap before PICK ✓ at x=598) */}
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
              <text x="380" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="380" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the 5-Node Raft Hub: Raft splits distributed consensus into two clean jobs — Leader Election (randomized 150–300 ms / millisecond timers + strict majority vote per Term) and Log Replication (AppendEntries to 3 of 5 nodes before advancing Commit Index and replying to the client).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Split Vote Fix",
    say: "Point at Branch 1 (Leader Election): If two Candidates time out simultaneously and split votes 2 vs 2, neither reaches a 3-of-5 majority. Raft fixes this with randomized election timeouts (150–300 ms / milliseconds) — both reset to fresh random timers, so one node wakes up first in the next Term and wins cleanly.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Why Odd Nodes?",
    say: "Point at Branch 1 wire (Quorum Math): Fault tolerance is floor((N - 1) / 2). Both 3 nodes and 4 nodes tolerate only 1 failure, and both 5 nodes and 6 nodes tolerate 2 failures. Adding a 4th or 6th node increases quorum cost and split-vote risk for zero extra fault tolerance!",
    anchor: { x: 270, y: 40 },
  },
  {
    label: "Q3 · Stale Leader",
    say: "Point at Branch 2 (Log Replication): An isolated old Leader trapped with 2 of 5 nodes can never collect 3 ACKs (Acknowledgments), so it can never commit writes. When the partition heals, it sees the new Leader's higher Term, steps down to Follower, and overwrites its uncommitted entries. For linearizable reads, use ReadIndex or Leader leases.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Raft vs Paxos",
    say: "Point at Branch 3 (Real Systems & Raft vs Paxos): Raft and Multi-Paxos provide the same safety and 2F + 1 fault tolerance. Raft enforces a strong Leader and sequential log filling so it is far easier to implement and debug — powering etcd (Kubernetes), Consul, Kafka KRaft (Kafka Raft), and Multi-Raft in CockroachDB and TiKV.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How does Raft recover from a split vote?",
    a: "Randomized election timeouts (150–300 ms / milliseconds): if a Term ends in a 2 vs 2 tie, Candidates wait fresh random durations so one wakes up first in the next Term.",
  },
  {
    tab: 2,
    q: "Q2 · Why do Raft clusters use odd node counts (3 or 5)?",
    a: "A 4-node cluster still only survives 1 crash (same as 3 nodes) while requiring a larger quorum (3 vs 2) and increasing 2-vs-2 split-vote ties.",
  },
  {
    tab: 3,
    q: "Q3 · How does Raft stop a partitioned stale Leader from committing?",
    a: "Every commit requires a strict majority (3 of 5). The isolated minority (2 of 5) can never reach quorum, and steps down the instant it sees a higher Term.",
  },
  {
    tab: 4,
    q: "Q4 · How does Raft compare to Paxos in real systems?",
    a: "Same safety and 2F + 1 fault tolerance, but Raft's strong Leader and sequential log make it far easier to build — used in etcd, Consul, Kafka KRaft, and CockroachDB.",
  },
] as const;

const PITCH_30S =
  "Raft (Replicated And Fault Tolerant consensus) keeps a cluster of 3 or 5 nodes strongly consistent with zero split-brain by dividing consensus into Leader Election and Log Replication. Time is split into numbered Terms with at most one Leader per Term. If the Leader stops sending heartbeats, Followers wait randomized election timeouts (150 to 300 milliseconds), increment the Term, and broadcast RequestVote RPCs (Remote Procedure Calls) until one Candidate wins a strict majority (3 of 5) — randomized backoff breaks any split-vote tie on the next Term. For writes, the Leader appends each command to its log, sends AppendEntries to Followers, and advances the Commit Index only after a majority acknowledges. An isolated minority Leader can never reach quorum to commit, and steps down once it sees a higher Term. In production, single Raft powers etcd (Kubernetes), Consul, and Kafka KRaft (Kafka Raft), while Multi-Raft scales distributed SQL (Structured Query Language) databases like CockroachDB and TiKV.";

const MEMORY_PILLS = [
  "3 Roles: Follower · Candidate · Leader",
  "1 Leader Max Per Term (Logical Clock)",
  "Random Timeout (150–300 ms) Fixes Split Votes",
  "Odd Nodes (3 or 5) · Majority = floor(N/2) + 1",
  "Commit Only After Majority ACK (3/5)",
  "Single Raft (etcd) vs Multi-Raft (CockroachDB)",
];

export function RaftInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showElection = idx === 0 || idx === 1 || idx === 2;
  const showReplication = idx === 0 || idx === 3;
  const showSystems = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect your 5-Node Raft Cluster to Leader Election, Log Replication &amp; Commit Safety, and Real Systems (etcd, Kafka KRaft, Multi-Raft, Raft vs Paxos).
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
          aria-label="Interview whiteboard connecting 5-Node Raft Cluster to Leader Election, Log Replication, and Real Systems and Raft versus Paxos"
        >
          {/* Zero-overlap PanelLink dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: 5-Node Raft Cluster Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/raft/raft-leader.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Raft Cluster</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">5 Nodes (Quorum 3/5)</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={showElection ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showElection ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showReplication ? "#244019" : "#d6cfc4"}
            strokeWidth={showReplication ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={showSystems ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showSystems ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE pills */}
          {showElection && idx !== 2 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showReplication && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showSystems && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q2 Odd Nodes pill on Branch 1 wire */}
          {idx === 2 && (
            <g>
              <rect x="198" y="42" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="270" y="57" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                2F + 1 Odd Quorum ✓
              </text>
            </g>
          )}

          {/* Branch 1: Leader Election */}
          <g opacity={showElection ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fff3d6"
              stroke={idx === 1 || idx === 2 ? "#b7852b" : "#2a2622"}
              strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/raft/raft-leader.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Leader Election</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">150–300 ms timer · Term++ · 3/5 vote</text>
          </g>

          {/* Branch 2: Log Replication */}
          <g opacity={showReplication ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#e2f2d7"
              stroke={idx === 3 ? "#244019" : "#2a2622"}
              strokeWidth={idx === 3 ? "2.3" : "1.6"}
            />
            <image href="/icons/raft/quorum-ballot.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Log Replication</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">AppendEntries → 3/5 ACK → Commit</text>
          </g>

          {/* Branch 3: Real Systems & Raft vs Paxos */}
          <g opacity={showSystems ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#f2eaf9"
              stroke={idx === 4 ? "#4f3285" : "#2a2622"}
              strokeWidth={idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Systems &amp; Raft vs Paxos</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">etcd · KRaft · Multi-Raft · Strong Leader</text>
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
          <small>Step 1 · Elect 1 Boss</small>
          <span>Randomized timers (150–300 ms) + Term++ + strict majority (3 of 5) elect 1 Leader.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Majority Commit</small>
          <span>Leader appends log slots and commits only after a majority ACKs — blocking stale Leaders.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scope &amp; Scale</small>
          <span>Use 3–5 node Raft for metadata (etcd, KRaft) and Multi-Raft for sharded SQL (CockroachDB).</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Raft guarantees one Leader per Term using randomized election timeouts and strict odd-node quorums (3 or 5). Writes commit only after a majority acknowledges, so an isolated minority Leader can never commit; for large databases, shard into Multi-Raft.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Let&apos;s put all 50 global web servers into one Raft cluster so every node agrees on every HTTP request, and use 4 nodes for extra redundancy.&rdquo;
        </div>
      </div>
    </div>
  );
}
