"use client";

/*
 * Bespoke white-stage visual scenes for Time & Ordering (Distributed Clocks):
 *   1. ClocksPillarsScene   (Step 1, moments: 3) — Wall Clock Drift vs Lamport Clock vs Vector Clocks + At a glance
 *   2. ClocksLamportScene   (Step 2, moments: 7) — 3 node timelines, local tick, send, receive max+1, happens-before, concurrent gap
 *   3. ClocksVectorScene    (Step 3, moments: 7) — Array [A,B,C], causal order, conflict detection [2,1,0] vs [1,2,0], merge max, HLC bar
 *   4. ClocksSystemsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (NTP, Lamport/Raft, Vector Clocks, TrueTime & HLC)
 *   5. ClocksChooseScene    (Step 5, moments: 4) — 4 real-world cases + winning lane + Why pick / When to switch later
 *   6. ClocksInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./ClocksScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE CLOCK PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const CLOCK_PILLARS = [
  {
    id: "bad" as const,
    title: "1 · Wall Clock Drift",
    icon: null,
    badge: "1 of 3",
    meta: "Physical quartz clocks drift apart by milliseconds and can jump backward during NTP sync",
    heading: "Wall Clock Drift & NTP (Network Time Protocol) — At a glance",
    tag: "Physical Time · Unsafe Order",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Two friends wear slightly different wristwatches: one says 12:00:01 and the other says 11:59:58, so receipts look out of order.",
      },
      {
        label: "Why quartz drifts",
        text: "Heat and crystal wear make every server clock tick at a slightly different rate — drifting several ms (milliseconds) per day.",
      },
      {
        label: "NTP (Network Time Protocol) jumps",
        text: "When NTP corrects a fast clock, time can jump backward! Last Write Wins (LWW) silently drops the newer update.",
      },
      {
        label: "Where it still works",
        text: "Great for human-readable timestamps, cron schedules, and cache TTL (Time To Live) — never for ordering writes across nodes.",
      },
    ],
    pro: "Zero coordination needed to read local system time in nanoseconds for logs, billing dates, and dashboards.",
    con: "Cannot prove Event A happened before Event B across two servers — clock skew breaks Last Write Wins (LWW).",
  },
  {
    id: "client" as const,
    title: "2 · Lamport Clock",
    icon: "/icons/clocks/lamport-clock.jpg",
    badge: "2 of 3",
    meta: "One simple integer counter per node that jumps to max(local, received) + 1 on every message",
    heading: "Lamport Logical Clock — At a glance",
    tag: "Single Integer · O(1) Size",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Passing a shared notebook page number: every time you hand off a note, the receiver writes on the next higher page.",
      },
      {
        label: "How it ticks",
        text: "Increment counter by 1 on local events; attach counter to sent messages; on receive, set counter to max(local, msg) + 1.",
      },
      {
        label: "Happens-Before guarantee",
        text: "If Event A causally caused Event B (A → B), then Lamport timestamp L(A) is guaranteed to be strictly less than L(B).",
      },
      {
        label: "Real-world use",
        text: "Powers Raft leader election terms, Paxos ballot numbers, and lightweight distributed log sequence numbers.",
      },
    ],
    pro: "Tiny O(1) fixed storage (just one integer) and zero reliance on synchronized physical wall clocks.",
    con: "One-way implication only: seeing L(A) < L(B) cannot tell whether A caused B or both happened concurrently.",
  },
  {
    id: "db" as const,
    title: "3 · Vector Clocks",
    icon: "/icons/clocks/vector-clocks.jpg",
    badge: "3 of 3",
    meta: "An array [A, B, C] tracking every node's counter so you can spot concurrent write conflicts",
    heading: "Vector Clocks — At a glance",
    tag: "Array [A,B,C] · Detects Conflicts",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A group checklist with one column per teammate: you instantly see if two people edited offline without seeing each other's work.",
      },
      {
        label: "Causal vs Concurrent",
        text: "If every slot in V1 <= V2 (and one is strictly smaller), V1 happened before V2. If slots cross ([2,1,0] vs [1,2,0]), they conflict!",
      },
      {
        label: "Exact conflict detection",
        text: "Unlike Lamport clocks, Vector Clocks prove both directions: causal history AND exact concurrent sibling writes.",
      },
      {
        label: "Real-world use",
        text: "Used by Amazon Dynamo shopping carts and Riak KV to preserve both concurrent edits and merge them safely.",
      },
    ],
    pro: "Detects every concurrent conflict cleanly so shopping carts and multi-leader stores never silently lose writes.",
    con: "Array grows O(N) with the number of writers — needs pruning or HLC (Hybrid Logical Clock) at large scale.",
  },
] as const;

export function ClocksPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CLOCK_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CLOCK_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Understand why physical NTP (Network Time Protocol) wall clocks drift across servers, and how Lamport Clocks and Vector Clocks establish reliable causal order without trusting wall time.
        </span>
      </div>

      <div className={s.grid3}>
        {CLOCK_PILLARS.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.title}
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
              {item.icon ? (
                <img src={item.icon} alt={item.title} className={s.clayIcon} />
              ) : (
                <svg
                  className={s.inlineBadgeIcon}
                  viewBox="0 0 70 70"
                  role="img"
                  aria-label="Wall clock drift illustration showing skewed clock face"
                >
                  <circle cx="35" cy="36" r="25" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <circle cx="35" cy="36" r="19" fill="#fff" stroke="#e09a8e" strokeWidth="1.4" />
                  <line x1="35" y1="36" x2="35" y2="23" stroke="#2a2622" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="35" y1="36" x2="46" y2="41" stroke="#a8402f" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="35" cy="36" r="2.6" fill="#2a2622" />
                  <rect x="42" y="8" width="24" height="15" rx="7" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="54" y="18.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b4910">-35ms</text>
                </svg>
              )}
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

        <div className={s.miniOverviewBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Wall clock drift showing Server A at 12:00:00.050 and Server B lagging by 35 milliseconds">
              {/* Curved sync path routed ABOVE boxes so it never touches inner labels */}
              <path d="M 164 34 Q 254 8 344 34" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />
              <path d="M 412 62 L 468 62" stroke="#a8402f" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2s" repeatCount="indefinite" begin="-0.3s" path="M 164 34 Q 254 8 344 34" />
              </circle>
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 412 62 L 468 62" />
              </circle>

              <rect x="16" y="34" width="166" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="99" y="59" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Server A (Fast)</text>
              <text x="99" y="77" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">12:00:00.050</text>
              <text x="99" y="92" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Write 1 stamped first</text>

              <rect x="208" y="42" width="106" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="261" y="62" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">-35 ms Skew</text>
              <text x="261" y="77" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">NTP drift</text>

              <rect x="336" y="34" width="132" height="68" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="402" y="59" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Server B (Slow)</text>
              <text x="402" y="77" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">12:00:00.015</text>
              <text x="402" y="92" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Write 2 looks older!</text>

              <rect x="490" y="24" width="174" height="78" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
              <text x="577" y="49" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">LWW Drops Write 2 ✕</text>
              <text x="577" y="67" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">.050 &gt; .015 looks newer</text>
              <text x="577" y="84" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Wall time cannot order</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Lamport clock counter passing from Node A [1] to Node B [2] to Node C [3]">
              {/* Wires painted BEFORE boxes */}
              <path d="M 184 59 L 252 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 426 59 L 494 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 184 59 L 252 59" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 426 59 L 494 59" />
              </circle>

              <rect x="18" y="22" width="166" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="101" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Node A · [1]</text>
              <text x="101" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Local tick: 0 → 1</text>
              <text x="101" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Sends msg(t = 1)</text>

              <rect x="252" y="22" width="174" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="339" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Node B · [2]</text>
              <text x="339" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">max(0, 1) + 1 = 2</text>
              <text x="339" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Sends msg(t = 2)</text>

              <rect x="494" y="22" width="168" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="578" y="47" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Node C · [3]</text>
              <text x="578" y="65" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">max(1, 2) + 1 = 3</text>
              <text x="578" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Order: 1 &lt; 2 &lt; 3 ✓</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Vector clocks comparing [2,1,0] and [1,2,0] to detect a concurrent conflict">
              {/* Wires painted BEFORE boxes */}
              <path d="M 218 33 L 284 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 218 85 L 284 59" stroke="#b7852b" strokeWidth="2.1" fill="none" />
              <path d="M 462 59 L 504 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 218 33 L 284 59" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 218 85 L 284 59" />
              </circle>

              <rect x="18" y="11" width="200" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="118" y="30" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Node A: [2, 1, 0]</text>
              <text x="118" y="45" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Added Milk (A slot higher)</text>

              <rect x="18" y="63" width="200" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="118" y="82" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Node B: [1, 2, 0]</text>
              <text x="118" y="97" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Added Eggs (B slot higher)</text>

              <rect x="284" y="24" width="178" height="70" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
              <text x="373" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Conflict Detected ∥</text>
              <text x="373" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">2 &gt; 1 AND 1 &lt; 2</text>
              <text x="373" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Neither vector dominates</text>

              <rect x="504" y="24" width="158" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="583" y="51" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Safe Merge ✓</text>
              <text x="583" y="69" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">[2, 2, 0]</text>
              <text x="583" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Keep Milk + Eggs</text>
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
 * 2. STEP 2 — LAMPORT CLOCK TIMELINE (moments: 7)
 * ========================================================================== */

const LAMPORT_STEPS = [
  {
    pill: "1 · What",
    state: "1 integer per node",
    tone: "info" as const,
    note: "A Lamport Clock replaces unreliable physical wall clocks with a single integer counter C on each node (starting at 0). Nodes update their counter on local events and whenever they exchange messages, creating a consistent logical timeline.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why",
    state: "Zero wall-clock trust",
    tone: "warn" as const,
    note: "Because NTP (Network Time Protocol) can drift by 10–50 ms (milliseconds) or jump backward, distributed databases cannot trust wall time. Lamport counters power Raft leader election terms, Paxos ballot numbers, and event log sequencing.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "3 · Local Tick",
    state: "C = C + 1",
    tone: "ok" as const,
    note: "Rule 1 (Local Event): Before executing any internal work (like writing a row or handling a request), a node increments its own counter by 1. Node A ticks [0] → [1], and Node B independently ticks [0] → [1].",
    anchor: { x: 188, y: 16 },
  },
  {
    pill: "4 · Send Rule",
    state: "Tick + attach t",
    tone: "info" as const,
    note: "Rule 2 (Send Message): Before sending a message across the network, Node A increments its counter again ([1] → [2]) and stamps the packet with t = 2 so the receiver knows how far A has progressed.",
    anchor: { x: 306, y: 16 },
  },
  {
    pill: "5 · Receive",
    state: "max(local, msg) + 1",
    tone: "ok" as const,
    note: "Rule 3 (Receive Message): When Node B (at [1]) receives msg(t = 2), it jumps to max(1, 2) + 1 = [3]. When Node B then sends msg(t = 3) to Node C (at [0]), Node C jumps straight to max(0, 3) + 1 = [4]!",
    anchor: { x: 430, y: 256 },
  },
  {
    pill: "6 · Order",
    state: "a → b ⇒ L(a) < L(b)",
    tone: "ok" as const,
    note: "Because every message strictly increases the receiver's counter, any causal chain A[1] → A[2] → B[3] → C[4] guarantees L(a) < L(b). Adding a deterministic Node ID tie-breaker (e.g., 2.A < 2.B) even gives a Total Order!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "7 · Concurrent",
    state: "L(a) < L(b) ≠ Causal",
    tone: "bad" as const,
    note: "The big catch: the reverse is FALSE! Seeing A[1] < C[4] or B[1] < A[2] does NOT prove causality — B[1] and A[2] never exchanged messages, so they are concurrent (∥). To detect concurrent conflicts, you need Vector Clocks.",
    anchor: { x: 520, y: 256 },
  },
];

export function ClocksLamportScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LAMPORT_STEPS.length - 1);
  const step = LAMPORT_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const showLocal = idx >= 2;
  const showSendAB = idx >= 3;
  const showRecvBC = idx >= 4;
  const isCausal = idx === 5;
  const isConcurrent = idx === 6;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch 3 distributed nodes (A, B, C) maintain a single integer Lamport Clock across local events and diagonal network messages using the rule max(local, received) + 1.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Lamport Clock: 3-Node Logical Timeline</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 6 ? "bad" : idx === 1 ? "warn" : idx === 4 || idx === 5 ? "server" : "client"}
            >
              {step.state}
            </span>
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
              aria-label="Lamport logical clock across Node A, Node B, and Node C showing counter increments from 1 to 4 via diagonal message arrows"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Top rule banner inside stage */}
              <rect
                x="114"
                y="14"
                width="452"
                height="28"
                rx="14"
                fill={idx === 6 ? "#fce0dc" : idx === 5 ? "#e2f2d7" : idx === 1 ? "#fff3d6" : "#dfebf9"}
                stroke={idx === 6 ? "#a8402f" : idx === 5 ? "#244019" : idx === 1 ? "#b7852b" : "#1e3568"}
                strokeWidth="1.5"
              />
              <text
                x="340"
                y="32"
                textAnchor="middle"
                fontSize="10.2"
                fontWeight="800"
                fill={idx === 6 ? "#7c271b" : idx === 5 ? "#244019" : idx === 1 ? "#6b4910" : "#1e3568"}
              >
                {idx === 0 && "Lamport Rule: Every node keeps 1 integer counter (no wall clock needed)"}
                {idx === 1 && "Used in Raft Election Terms · Paxos Ballots · Event Log Ordering"}
                {idx === 2 && "Rule 1 (Local Event): Increment your own counter → C = C + 1"}
                {idx === 3 && "Rule 2 (Send): Increment C, then attach timestamp t = 2 to the packet"}
                {idx === 4 && "Rule 3 (Receive): Jump to max(local, received) + 1 → [3] then [4]"}
                {idx === 5 && "Causal Chain: A[1] → A[2] → B[3] → C[4] guarantees L(a) < L(b) ✓"}
                {idx === 6 && "Limitation: B[1] < A[2] does NOT mean B caused A (Concurrent ∥)"}
              </text>

              {/* 3 Horizontal Node Timelines */}
              {/* Node A line (y=80) */}
              <rect x="18" y="64" width="84" height="32" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="60" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Node A</text>
              <line x1="102" y1="80" x2="646" y2="80" stroke="#9bbbe8" strokeWidth="2.4" strokeLinecap="round" />

              {/* Node B line (y=146) */}
              <rect x="18" y="130" width="84" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="60" y="150" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Node B</text>
              <line x1="102" y1="146" x2="646" y2="146" stroke="#9ec57f" strokeWidth="2.4" strokeLinecap="round" />

              {/* Node C line (y=212) */}
              <rect x="18" y="196" width="84" height="32" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="60" y="216" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Node C</text>
              <line x1="102" y1="212" x2="646" y2="212" stroke="#c5afe8" strokeWidth="2.4" strokeLinecap="round" />

              {/* Diagonal message arrows painted BEFORE event nodes & badges */}
              {(showSendAB || idx <= 1) && (
                <>
                  <path
                    d="M 294 80 L 404 146"
                    stroke={isCausal ? "#244019" : "#1e3568"}
                    strokeWidth={idx === 3 || isCausal ? "2.8" : "2.1"}
                    fill="none"
                  />
                  <circle r="4.4" fill={isCausal ? "#3d6b26" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 294 80 L 404 146" />
                  </circle>
                </>
              )}

              {(showRecvBC || idx <= 1) && (
                <>
                  <path
                    d="M 468 146 L 568 212"
                    stroke={isCausal ? "#244019" : "#4f3285"}
                    strokeWidth={idx === 4 || isCausal ? "2.8" : "2.1"}
                    fill="none"
                  />
                  <circle r="4.4" fill={isCausal ? "#3d6b26" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 468 146 L 568 212" />
                  </circle>
                </>
              )}

              {/* Concurrent comparison dashed arc for Step 7 */}
              {isConcurrent && (
                <path
                  d="M 188 146 Q 240 112 294 80"
                  stroke="#a8402f"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  fill="none"
                />
              )}

              {/* Causal highlight along Node A [1]->[2] and Node B [3]->send */}
              {isCausal && (
                <>
                  <line x1="188" y1="80" x2="294" y2="80" stroke="#244019" strokeWidth="3.4" />
                  <line x1="404" y1="146" x2="468" y2="146" stroke="#244019" strokeWidth="3.4" />
                </>
              )}

              {/* Initial [0] markers */}
              <g opacity={0.75}>
                <circle cx="126" cy="80" r="11" fill="#fff" stroke="#9bbbe8" strokeWidth="1.5" />
                <text x="126" y="83.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#5b534a">0</text>
                <circle cx="126" cy="146" r="11" fill="#fff" stroke="#9ec57f" strokeWidth="1.5" />
                <text x="126" y="149.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#5b534a">0</text>
                <circle cx="126" cy="212" r="11" fill="#fff" stroke="#c5afe8" strokeWidth="1.5" />
                <text x="126" y="215.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#5b534a">0</text>
              </g>

              {/* Event A1: Local Tick [1] */}
              <g opacity={showLocal || idx <= 1 ? 1 : 0.25}>
                <rect
                  x="166"
                  y="64"
                  width="44"
                  height="32"
                  rx="10"
                  fill={idx === 2 || isCausal ? "#e2f2d7" : "#dfebf9"}
                  stroke={idx === 2 || isCausal ? "#244019" : "#1e3568"}
                  strokeWidth={idx === 2 || isCausal ? "2.2" : "1.7"}
                />
                <text x="188" y="84" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">[1]</text>
                <text x="188" y="57" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Local write</text>
              </g>

              {/* Event B1: Independent Local Tick [1] */}
              <g opacity={showLocal || idx <= 1 ? 1 : 0.25}>
                <rect
                  x="166"
                  y="130"
                  width="44"
                  height="32"
                  rx="10"
                  fill={isConcurrent ? "#fce0dc" : idx === 2 ? "#fff3d6" : "#e2f2d7"}
                  stroke={isConcurrent ? "#a8402f" : idx === 2 ? "#b7852b" : "#244019"}
                  strokeWidth={isConcurrent || idx === 2 ? "2.2" : "1.7"}
                />
                <text x="188" y="150" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">[1]</text>
                <text x="188" y="174" textAnchor="middle" fontSize="8.6" fontWeight="700" fill={isConcurrent ? "#a8402f" : "#4f473f"}>
                  {isConcurrent ? "No msg to A!" : "Local work"}
                </text>
              </g>

              {/* Event A2: Send [2] */}
              <g opacity={showSendAB || idx <= 1 ? 1 : 0.25}>
                <rect
                  x="272"
                  y="64"
                  width="44"
                  height="32"
                  rx="10"
                  fill={isConcurrent ? "#fce0dc" : idx === 3 || isCausal ? "#dfebf9" : "#fff"}
                  stroke={isConcurrent ? "#a8402f" : "#1e3568"}
                  strokeWidth={idx === 3 || isCausal || isConcurrent ? "2.2" : "1.7"}
                />
                <text x="294" y="84" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">[2]</text>
                <text x="294" y="57" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">Send t=2</text>
              </g>

              {/* Packet label for A -> B */}
              {(showSendAB || idx <= 1) && (
                <g>
                  <rect x="330" y="92" width="66" height="20" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="363" y="105" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">msg(t=2)</text>
                </g>
              )}

              {/* Event B2: Receive max(1, 2) + 1 = [3] */}
              <g opacity={showRecvBC || idx <= 1 ? 1 : 0.25}>
                <rect
                  x="382"
                  y="130"
                  width="44"
                  height="32"
                  rx="10"
                  fill={idx === 4 || isCausal ? "#e2f2d7" : "#fff"}
                  stroke="#244019"
                  strokeWidth={idx === 4 || isCausal ? "2.3" : "1.7"}
                />
                <text x="404" y="150" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">[3]</text>
                <text x="404" y="175" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">max(1,2)+1</text>
              </g>

              {/* Event B3: Send [3] -> C */}
              <g opacity={showRecvBC || idx <= 1 ? 1 : 0.25}>
                <circle cx="468" cy="146" r="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                <text x="468" y="150" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">[3]</text>
                <text x="468" y="126" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#6b4910">Send t=3</text>
              </g>

              {/* Packet label for B -> C */}
              {(showRecvBC || idx <= 1) && (
                <g>
                  <rect x="502" y="160" width="66" height="20" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="535" y="173" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">msg(t=3)</text>
                </g>
              )}

              {/* Event C1: Receive max(0, 3) + 1 = [4] */}
              <g opacity={showRecvBC || idx <= 1 ? 1 : 0.25}>
                <rect
                  x="546"
                  y="196"
                  width="44"
                  height="32"
                  rx="10"
                  fill={idx === 4 || isCausal ? "#f2eaf9" : "#fff"}
                  stroke="#4f3285"
                  strokeWidth={idx === 4 || isCausal ? "2.3" : "1.7"}
                />
                <text x="568" y="216" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">[4]</text>
                <text x="568" y="241" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#4f3285">max(0,3)+1</text>
              </g>

              {/* Concurrent callout pill in Step 7 */}
              {isConcurrent && (
                <g>
                  <rect x="200" y="232" width="286" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="343" y="247.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">
                    B[1] &lt; A[2] yet NO causal path → Concurrent (∥)!
                  </text>
                </g>
              )}

              {/* Causal summary pill in Step 6 */}
              {isCausal && (
                <g>
                  <rect x="198" y="234" width="288" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="342" y="248.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Causal Order: [1] → [2] → [3] → [4] strictly increases ✓
                  </text>
                </g>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Lamport clock steps">
                {LAMPORT_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Node A</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Node B / Causal</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Node C</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Concurrent gap</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LAMPORT_STEPS.map((st, i) => (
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
 * 3. STEP 3 — VECTOR CLOCKS & HYBRID LOGICAL CLOCKS (moments: 7)
 * ========================================================================== */

const VECTOR_STEPS = [
  {
    pill: "1 · What",
    state: "Array [A, B, C]",
    tone: "db" as const,
    note: "A Vector Clock replaces a single Lamport integer with an array of N integers — one slot per node ([A, B, C]). Every message carries the sender's full array so receivers know exactly which events every other node has seen.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why",
    state: "Catch silent conflicts",
    tone: "warn" as const,
    note: "Multi-leader databases (like Amazon Dynamo and Riak KV) accept writes on multiple replicas during splits. Vector Clocks detect when two writes happened concurrently so the app can merge siblings instead of silently losing data.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "3 · Array [A,B,C]",
    state: "Tick own slot",
    tone: "info" as const,
    note: "Each node only increments its OWN index! Node A starts at [0,0,0] and writes → [1,0,0]. Node A sends [1,0,0] to Node B, which takes element-wise max and increments slot B → [1,1,0]. Node C works alone → [0,0,1].",
    anchor: { x: 256, y: 16 },
  },
  {
    pill: "4 · Causal Arrow",
    state: "[1,0,0] < [2,1,0]",
    tone: "ok" as const,
    note: "How to prove Causal Order: compare slot-by-slot. For [1,0,0] vs [2,1,0], every slot in the first is <= the second (1<=2, 0<=1, 0<=0) and at least one is strictly smaller. Result: [1,0,0] → [2,1,0] — safe to overwrite!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "5 · Conflict Detect",
    state: "[2,1,0] ∥ [1,2,0]",
    tone: "bad" as const,
    note: "Now compare [2,1,0] (Node A added Milk) vs [1,2,0] (Node B added Eggs). Slot A says 2 > 1, but Slot B says 1 < 2! Neither vector dominates the other — Vector Clocks immediately flag a Concurrent Conflict (∥).",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Merge Max",
    state: "Union → [3,2,0]",
    tone: "ok" as const,
    note: "To resolve the conflict, the client reads both siblings, merges the cart to {Milk, Eggs}, takes the element-wise maximum max([2,1,0], [1,2,0]) = [2,2,0], and Node A increments its slot to write [3,2,0] ✓.",
    anchor: { x: 520, y: 256 },
  },
  {
    pill: "7 · HLC Hybrid",
    state: "Wall + Logical · O(1)",
    tone: "db" as const,
    note: "Vector Clocks grow O(N) with node count. CockroachDB & YugabyteDB solve this with HLC (Hybrid Logical Clock): a fixed 64-bit timestamp combining physical wall time + a small logical counter (wall + logical) for O(1) causal order!",
    anchor: { x: 340, y: 256 },
  },
];

export function ClocksVectorScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), VECTOR_STEPS.length - 1);
  const step = VECTOR_STEPS[idx];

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
        <span className={s.goalTag}>Big picture</span>
        <span>
          See how Vector Clock arrays [A, B, C] separate true causal order ([1,0,0] → [2,1,0]) from concurrent write conflicts ([2,1,0] ∥ [1,2,0]), and how HLC (Hybrid Logical Clock) shrinks timestamps back to O(1).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Vector Clocks &amp; HLC (Hybrid Logical Clock)</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 4 ? "bad" : idx === 3 || idx === 5 ? "server" : idx === 1 ? "warn" : "db"}
            >
              {step.state}
            </span>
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
              aria-label="Vector clocks showing [A,B,C] tuples, causal comparison [1,0,0] less than [2,1,0], concurrent conflict [2,1,0] versus [1,2,0], sibling merge, and HLC wall plus logical bar"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEPS 1 & 2: WHAT & WHY */}
              {idx <= 1 && (
                <>
                  <path d="M 278 112 L 348 112" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 278 112 L 348 112" />
                  </circle>

                  {/* Left: Lamport 1-integer box */}
                  <rect x="20" y="34" width="258" height="156" rx="15" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.8" />
                  <text x="149" y="60" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f473f">Lamport Clock (1 Slot)</text>
                  <rect x="86" y="76" width="126" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="149" y="103" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e3568">[ 2 ]</text>
                  <text x="149" y="144" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Knows A &lt; B if causal,</text>
                  <text x="149" y="160" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Cannot spot conflicts ✕</text>

                  {/* Right: Vector Clock 3-slot array */}
                  <rect x="348" y="34" width="312" height="156" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="504" y="60" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Vector Clock (N Slots: A, B, C)</text>

                  {/* 3 Slots */}
                  <rect x="376" y="76" width="76" height="48" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="414" y="95" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Slot A</text>
                  <text x="414" y="114" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2a2622">2</text>

                  <rect x="466" y="76" width="76" height="48" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="504" y="95" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Slot B</text>
                  <text x="504" y="114" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2a2622">1</text>

                  <rect x="556" y="76" width="76" height="48" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="594" y="95" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Slot C</text>
                  <text x="594" y="114" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2a2622">0</text>

                  <text x="504" y="148" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Tracks every node&apos;s knowledge</text>
                  <text x="504" y="164" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Exact causal + conflict check ✓</text>

                  {/* Bottom summary bar */}
                  <rect x="20" y="208" width="640" height="42" rx="12" fill={idx === 1 ? "#fff3d6" : "#e2f2d7"} stroke={idx === 1 ? "#b7852b" : "#244019"} strokeWidth="1.5" />
                  <text x="340" y="233" textAnchor="middle" fontSize="10.2" fontWeight="800" fill={idx === 1 ? "#6b4910" : "#244019"}>
                    {idx === 0
                      ? "Each node owns 1 slot in the array — merge via element-wise max on receive!"
                      : "Where used: Amazon Dynamo Carts · Riak KV Siblings · Multi-Leader Replication"}
                  </text>
                </>
              )}

              {/* STEP 3: ARRAY [A,B,C] PROPAGATION */}
              {idx === 2 && (
                <>
                  {/* Diagonal arrow painted BEFORE boxes */}
                  <path d="M 272 72 L 386 138" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 272 72 L 386 138" />
                  </circle>

                  {/* Node timelines */}
                  <rect x="18" y="56" width="80" height="32" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="58" y="76" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Node A</text>
                  <line x1="98" y1="72" x2="648" y2="72" stroke="#9bbbe8" strokeWidth="2.2" />

                  <rect x="18" y="122" width="80" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="58" y="142" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Node B</text>
                  <line x1="98" y1="138" x2="648" y2="138" stroke="#9ec57f" strokeWidth="2.2" />

                  <rect x="18" y="188" width="80" height="32" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="58" y="208" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Node C</text>
                  <line x1="98" y1="204" x2="648" y2="204" stroke="#e2c179" strokeWidth="2.2" />

                  {/* Tuples */}
                  <rect x="122" y="57" width="76" height="30" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.4" />
                  <text x="160" y="76" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#5b534a">[0, 0, 0]</text>

                  <rect x="230" y="57" width="84" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="272" y="76" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">[1, 0, 0]</text>
                  <text x="272" y="49" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">A ticks slot 0</text>

                  <rect x="344" y="123" width="88" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="388" y="142" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">[1, 1, 0]</text>
                  <text x="388" y="167" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">max + tick B</text>

                  <rect x="498" y="57" width="88" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="542" y="76" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">[2, 0, 0]</text>
                  <text x="542" y="49" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">A ticks again</text>

                  <rect x="230" y="189" width="84" height="30" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="272" y="208" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6b4910">[0, 0, 1]</text>
                  <text x="272" y="232" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#6b4910">C ticks slot 2</text>

                  <rect x="130" y="242" width="420" height="20" rx="10" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.2" />
                  <text x="340" y="255.5" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">
                    Rule: On receive, take element-wise max(local, msg) and increment own slot!
                  </text>
                </>
              )}

              {/* STEP 4: CAUSAL ARROW [1,0,0] < [2,1,0] */}
              {idx === 3 && (
                <>
                  <path d="M 254 114 L 426 114" stroke="#244019" strokeWidth="2.8" fill="none" />
                  <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 254 114 L 426 114" />
                  </circle>

                  {/* Left Vector [1, 0, 0] */}
                  <rect x="24" y="48" width="230" height="128" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="139" y="74" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Version V1 (Older)</text>
                  <rect x="52" y="90" width="174" height="44" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="139" y="118" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3568">[ 1, 0, 0 ]</text>
                  <text x="139" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Cart: Milk</text>

                  {/* Center causal badge */}
                  <rect x="278" y="86" width="124" height="54" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="109" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">V1 → V2 ✓</text>
                  <text x="340" y="126" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">All slots &lt;=</text>

                  {/* Right Vector [2, 1, 0] */}
                  <rect x="426" y="48" width="230" height="128" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="541" y="74" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Version V2 (Newer)</text>
                  <rect x="454" y="90" width="174" height="44" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="541" y="118" textAnchor="middle" fontSize="16" fontWeight="800" fill="#244019">[ 2, 1, 0 ]</text>
                  <text x="541" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Cart: Milk + Bread</text>

                  {/* Slot-by-slot check strip */}
                  <rect x="84" y="198" width="512" height="44" rx="12" fill="#f5fbf0" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Slot A: 1 &lt; 2 ✓   ·   Slot B: 0 &lt; 1 ✓   ·   Slot C: 0 &lt;= 0 ✓
                  </text>
                  <text x="340" y="234" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    V2 causally supersedes V1 — safe to overwrite with zero conflict!
                  </text>
                </>
              )}

              {/* STEP 5: CONFLICT DETECT [2,1,0] vs [1,2,0] */}
              {idx === 4 && (
                <>
                  {/* Left Vector [2, 1, 0] */}
                  <rect x="24" y="34" width="236" height="142" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="142" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Replica A Write</text>
                  <rect x="52" y="74" width="180" height="46" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="142" y="103" textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#4f3285">[ 2, 1, 0 ]</text>
                  <rect x="70" y="132" width="144" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="142" y="150" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Cart: +Milk (A=2 wins)</text>

                  {/* Center Conflict Badge */}
                  <rect x="278" y="66" width="124" height="78" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <text x="340" y="94" textAnchor="middle" fontSize="15" fontWeight="900" fill="#a8402f">∥</text>
                  <text x="340" y="114" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">CONFLICT!</text>
                  <text x="340" y="131" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Concurrent writes</text>

                  {/* Right Vector [1, 2, 0] */}
                  <rect x="420" y="34" width="236" height="142" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="538" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Replica B Write</text>
                  <rect x="448" y="74" width="180" height="46" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="538" y="103" textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#6b4910">[ 1, 2, 0 ]</text>
                  <rect x="466" y="132" width="144" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="538" y="150" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Cart: +Eggs (B=2 wins)</text>

                  {/* Bottom proof strip */}
                  <rect x="72" y="196" width="536" height="48" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">
                    Slot A: 2 &gt; 1 (Left ahead)   BUT   Slot B: 1 &lt; 2 (Right ahead)
                  </text>
                  <text x="340" y="234" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Neither vector is smaller in all slots → Keep BOTH siblings for merge!
                  </text>
                </>
              )}

              {/* STEP 6: MERGE MAX */}
              {idx === 5 && (
                <>
                  <path d="M 216 74 L 288 122" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 216 172 L 288 122" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 468 122 L 508 122" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 216 74 L 288 122" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 216 172 L 288 122" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 468 122 L 508 122" />
                  </circle>

                  {/* Sibling 1 */}
                  <rect x="20" y="42" width="196" height="64" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="118" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Sibling 1 · [2, 1, 0]</text>
                  <text x="118" y="88" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Items: Milk</text>

                  {/* Sibling 2 */}
                  <rect x="20" y="140" width="196" height="64" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="118" y="166" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Sibling 2 · [1, 2, 0]</text>
                  <text x="118" y="186" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Items: Eggs</text>

                  {/* Merge Box */}
                  <rect x="288" y="76" width="180" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="378" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Element-wise Max</text>
                  <text x="378" y="124" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">max → [2, 2, 0]</text>
                  <text x="378" y="146" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Union: Milk + Eggs</text>

                  {/* Merged Winner */}
                  <rect x="508" y="76" width="154" height="92" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="585" y="102" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Saved ✓</text>
                  <text x="585" y="126" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">[ 3, 2, 0 ]</text>
                  <text x="585" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Zero lost items</text>

                  <rect x="116" y="224" width="448" height="26" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="241" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    [3, 2, 0] strictly dominates both [2, 1, 0] and [1, 2, 0] — conflict resolved ✓
                  </text>
                </>
              )}

              {/* STEP 7: HLC (HYBRID LOGICAL CLOCK) COMPACT BAR */}
              {idx === 6 && (
                <>
                  <rect x="24" y="24" width="632" height="114" rx="16" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a2622">
                    HLC (Hybrid Logical Clock) — Fixed 64-Bit Timestamp (O(1) Size)
                  </text>

                  {/* 48-bit Wall Time bar */}
                  <rect x="44" y="64" width="410" height="54" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="249" y="88" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    Wall Time (Physical ms · 48 bits)
                  </text>
                  <text x="249" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                    2026-12-24 14:20:05.120 · Stays close to NTP (Network Time Protocol)
                  </text>

                  {/* + Badge */}
                  <circle cx="468" cy="91" r="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="468" y="95.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6b4910">+</text>

                  {/* 16-bit Logical Counter bar */}
                  <rect x="482" y="64" width="154" height="54" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="559" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">
                    Logical (16 bits)
                  </text>
                  <text x="559" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f3285">
                    Counter: 0, 1, 2…
                  </text>

                  {/* 2 Comparison Cards underneath */}
                  <rect x="24" y="156" width="308" height="90" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="178" y="180" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">
                    Why HLC Beats Vector Clocks at Scale
                  </text>
                  <text x="178" y="200" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    Always 64 bits — never grows with 1,000+ nodes!
                  </text>
                  <text x="178" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Supports snapshot reads by real wall time ✓
                  </text>

                  <rect x="348" y="156" width="308" height="90" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="502" y="180" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">
                    How HLC Handles Clock Skew
                  </text>
                  <text x="502" y="200" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    If physical wall time ties → bump logical counter!
                  </text>
                  <text x="502" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Powers CockroachDB, YugabyteDB &amp; MongoDB
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Vector clock steps">
                {VECTOR_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Causal order</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Concurrent conflict (∥)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Merged max</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HLC (wall + logical)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {VECTOR_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REAL SYSTEMS 2×2 SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const SYSTEM_CARDS = [
  {
    pill: "1/4 · NTP Wall Clocks",
    title: "1/4 · NTP Wall Clocks",
    badge: "Physical Time",
    tone: "bad" as const,
    fill: "#fce0dc",
    stroke: "#a8402f",
    x: 18,
    y: 18,
    anchor: { x: 174, y: 18 },
    line1: "Syncs over internet (~1–50 ms skew)",
    line2: "Can jump backward on leap seconds",
    chip: "Use: Logs, Cron, Cache TTL (never LWW!)",
    note: "NTP (Network Time Protocol) keeps servers within ~1–50 ms (milliseconds) of UTC (Coordinated Universal Time), which is plenty for logs, metrics, and TTLs — but backward clock steps make physical timestamps unsafe for ordering concurrent database writes.",
  },
  {
    pill: "2/4 · Lamport / Raft Term",
    title: "2/4 · Lamport / Raft Term",
    badge: "Single Integer",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    x: 350,
    y: 18,
    anchor: { x: 506, y: 18 },
    line1: "O(1) integer counter · max(a, b) + 1",
    line2: "Stale leaders rejected by higher term",
    chip: "Use: Raft Terms, Paxos Ballots, Kafka Offsets",
    note: "Lamport Clocks and Raft Election Terms use a single monotonic integer to fence off stale leaders and order causal events with O(1) overhead — zero atomic hardware needed, though they cannot distinguish concurrent writes.",
  },
  {
    pill: "3/4 · Vector Clocks",
    title: "3/4 · Vector Clocks",
    badge: "Array [A,B,C]",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    x: 18,
    y: 142,
    anchor: { x: 174, y: 254 },
    line1: "O(N) array tracks every replica's writes",
    line2: "Spots [2,1,0] ∥ [1,2,0] conflicts cleanly",
    chip: "Use: Amazon Dynamo Carts, Riak KV Siblings",
    note: "Vector Clocks (and dotted version vectors) track one counter per replica so AP (Availability + Partition Tolerance) databases like Amazon Dynamo and Riak KV detect concurrent edits and let the app merge siblings safely.",
  },
  {
    pill: "4/4 · TrueTime & HLC",
    title: "4/4 · TrueTime & HLC",
    badge: "Global Transactions",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    x: 350,
    y: 142,
    anchor: { x: 506, y: 254 },
    line1: "Spanner TrueTime: GPS + atomic (~7 ms wait)",
    line2: "CockroachDB HLC: 64-bit wall + logical",
    chip: "Use: Global Bank Ledgers & Multi-Region SQL",
    note: "Google Spanner uses TrueTime (GPS — Global Positioning System — plus atomic clocks) to bound uncertainty to ~7 ms (milliseconds) and commit-wait for external consistency. CockroachDB uses HLC (Hybrid Logical Clock) on standard cloud servers to achieve O(1) causal ordering without special hardware.",
  },
] as const;

export function ClocksSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Compare the 4 real-world distributed time engines — from commodity NTP (Network Time Protocol) and Raft terms to Dynamo Vector Clocks, Google Spanner TrueTime, and CockroachDB HLC (Hybrid Logical Clock).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Production Clock Engines Compared</span>
            <span
              className={s.stageBadge}
              data-tone={current.tone === "info" ? "client" : current.tone}
            >
              {current.badge}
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
            {/* 1-line top selector strip synced with Next */}
            <div className={s.pillRowSingle} role="group" aria-label="Clock system spotlight">
              {SYSTEM_CARDS.map((card, i) => (
                <button
                  key={card.pill}
                  type="button"
                  className={s.pillCompact}
                  aria-pressed={idx === i}
                  onClick={() => pick(i)}
                >
                  {card.pill}
                </button>
              ))}
            </div>

            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="2 by 2 spotlight grid comparing NTP Wall Clocks, Lamport and Raft Term, Vector Clocks, and TrueTime with Hybrid Logical Clocks"
            >
              {/* Dynamic top/bottom rim PanelLink anchor */}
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
                      width="312"
                      height="112"
                      rx="15"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={card.x + 16} y={card.y + 28} fontSize="12" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <rect x={card.x + 216} y={card.y + 12} width="82" height="20" rx="10" fill="#fff" stroke={card.stroke} strokeWidth="1.2" />
                    <text x={card.x + 257} y={card.y + 25.5} textAnchor="middle" fontSize="8.6" fontWeight="800" fill={card.stroke}>
                      {active ? "FOCUS ✓" : card.badge.split(" ")[0]}
                    </text>

                    <text x={card.x + 16} y={card.y + 52} fontSize="9.8" fontWeight="700" fill="#2a2622">
                      • {card.line1}
                    </text>
                    <text x={card.x + 16} y={card.y + 70} fontSize="9.8" fontWeight="700" fill="#4f473f">
                      • {card.line2}
                    </text>

                    <rect x={card.x + 14} y={card.y + 80} width="284" height="22" rx="9" fill="#fff" stroke={card.stroke} strokeWidth="1.2" />
                    <text x={card.x + 156} y={card.y + 94.5} textAnchor="middle" fontSize="9" fontWeight="800" fill={card.stroke}>
                      {card.chip}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{current.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Physical (NTP)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Lamport / Raft</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Vector Clocks</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />TrueTime &amp; HLC</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SYSTEM_CARDS.map((card, i) => (
              <div key={card.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{card.title}</b>
                  <span className={s.storyState} data-tone={card.tone}>{card.badge}</span>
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
 * 5. STEP 5 — CHOOSE THE RIGHT CLOCK STRATEGY (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "cart",
    title: "Shopping Cart Merge",
    signal: "Offline & multi-region shoppers editing the same cart concurrently",
    winner: "vector" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Vector Clocks",
    winnerTools: "Dynamo · Riak KV · CRDT Union",
    why: "Vector Clocks detect concurrent cart edits ([2,1,0] ∥ [1,2,0]) so neither Milk nor Eggs is silently overwritten — the app merges both siblings cleanly.",
    switchLater: "If client count grows to millions, move from client-keyed Vector Clocks to server-keyed Dotted Version Vectors or CRDTs (Conflict-free Replicated Data Types).",
    vectorNote: "Winner! Detects sibling edits & merges cart ✓",
    lamportNote: "Misses concurrent edits — drops one item!",
    hlcNote: "Orders writes, but does not preserve siblings",
    ntpNote: "Clock skew silently overwrites newer items ✕",
  },
  {
    id: "logs",
    title: "Log Event Ordering",
    signal: "Lightweight causal ordering across microservices & Raft leader terms",
    winner: "lamport" as const,
    winnerTone: "client" as const,
    winnerLabel: "Lamport Clock",
    winnerTools: "Single Integer · Raft Term · O(1)",
    why: "A single integer Lamport counter costs O(1) memory per message and guarantees causal events (Request → DB Write → Reply) always appear in strict increasing order.",
    switchLater: "If you later need to query logs by real human wall-clock timestamps as well as causal order, upgrade to an HLC (Hybrid Logical Clock).",
    vectorNote: "Overkill: O(N) array bloats every log line",
    lamportNote: "Winner! Tiny O(1) causal counter + tie-break ✓",
    hlcNote: "Good option if wall-time range queries matter",
    ntpNote: "Skew makes child spans appear before parents ✕",
  },
  {
    id: "ledger",
    title: "Global Bank Ledger",
    signal: "Multi-region SQL transactions needing strict global commit order",
    winner: "hlc" as const,
    winnerTone: "db" as const,
    winnerLabel: "TrueTime / HLC",
    winnerTools: "Spanner TrueTime · CockroachDB HLC",
    why: "TrueTime (GPS — Global Positioning System — plus atomic clocks with ~7 ms commit-wait) and HLC (Hybrid Logical Clock) provide strict serializable transaction timestamps across continents.",
    switchLater: "Start with CockroachDB HLC on standard cloud VMs; only pay for Spanner TrueTime if you require hard external consistency across global regions.",
    vectorNote: "Too large & cannot enforce strict bank balance",
    lamportNote: "No real-time bound for cross-region reads",
    hlcNote: "Winner! Global external / causal order ✓",
    ntpNote: "Dangerous: skew causes stale balance reads ✕",
  },
  {
    id: "cron",
    title: "Simple Cron Job",
    signal: "Nightly billing report at 02:00 UTC (Coordinated Universal Time) & cache expiry",
    winner: "ntp" as const,
    winnerTone: "server" as const,
    winnerLabel: "NTP Wall Clock",
    winnerTools: "OS Wall Time · Chrony · Cron",
    why: "Human schedules, daily emails, and 5-minute cache TTLs (Time To Live) do not care about 20 ms (milliseconds) of skew — standard NTP (Network Time Protocol) is simple and free.",
    switchLater: "If two cron workers might run the same billing job twice, add a distributed lock with a monotonic fencing token (Lamport/Raft term) — never trust wall time alone.",
    vectorNote: "Unnecessary complexity for scheduled jobs",
    lamportNote: "Logical counters do not know what 2:00 AM is",
    hlcNote: "Unneeded overhead for simple human schedules",
    ntpNote: "Winner! Simple human time, ~20 ms skew fine ✓",
  },
] as const;

export function ClocksChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "vector",
      label: "Vector Clocks · [A, B, C]",
      y: 12,
      note: c.vectorNote,
      path: "M 164 108 L 244 108 L 244 34 L 310 34",
      isWin: c.winner === "vector",
    },
    {
      key: "lamport",
      label: "Lamport Clock · O(1) Int",
      y: 62,
      note: c.lamportNote,
      path: "M 164 108 L 244 108 L 244 84 L 310 84",
      isWin: c.winner === "lamport",
    },
    {
      key: "hlc",
      label: "TrueTime / HLC · Global SQL",
      y: 112,
      note: c.hlcNote,
      path: "M 164 108 L 244 108 L 244 134 L 310 134",
      isWin: c.winner === "hlc",
    },
    {
      key: "ntp",
      label: "NTP Wall Clock · Human Time",
      y: 162,
      note: c.ntpNote,
      path: "M 164 108 L 244 108 L 244 184 L 310 184",
      isWin: c.winner === "ntp",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic system design workloads to Vector Clocks, Lamport Clocks, TrueTime / HLC (Hybrid Logical Clock), or NTP (Network Time Protocol) in seconds.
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
          aria-label={"Comparing distributed clock strategies for " + c.title}
        >
          {/* Left workload box */}
          <rect x="16" y="68" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="102" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="121" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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
          <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes with clean gap before PICK ✓ */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="310"
                y={lane.y}
                width="354"
                height="44"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <text x="324" y={lane.y + 18} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="324" y={lane.y + 34} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 11} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 25.5} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Distributed Time Hub: Never trust raw NTP (Network Time Protocol) wall clocks to order writes across servers. Use Lamport Clocks for lightweight O(1) causal ordering, Vector Clocks when you must detect concurrent conflicts, and HLC (Hybrid Logical Clock) or TrueTime for globally ordered SQL transactions.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Why Not NTP?",
    say: "Point at Branch 1 (Wall Clock Pitfalls): Quartz crystals drift by milliseconds and NTP (Network Time Protocol) corrections can jump time backward. Using wall timestamps for Last Write Wins (LWW) silently drops newer updates!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Lamport Limit",
    say: "Point at Branch 2 (Logical Clocks): Lamport Clocks guarantee that if A caused B, then L(A) < L(B) with just 1 integer. However, the reverse is false — seeing L(A) < L(B) cannot tell whether A caused B or both writes were concurrent.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Vector Size",
    say: "Point at Branch 2 (Vector Clocks): Vector Clocks solve conflict detection ([2,1,0] ∥ [1,2,0]), but the array grows O(N) with the number of writers. In production, cap size by keying slots to server replicas (not clients), pruning old entries, or switching to HLC (Hybrid Logical Clock).",
    anchor: { x: 506, y: 168 },
  },
  {
    label: "Q4 · TrueTime vs HLC",
    say: "Point at Branch 3 (TrueTime & HLC): Google Spanner TrueTime uses GPS (Global Positioning System) + atomic clocks to bound skew to ~7 ms (milliseconds) and commit-waits for external consistency. CockroachDB uses HLC (Hybrid Logical Clock: wall + logical) on commodity cloud servers for O(1) causal ordering without special hardware.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why can't we just use NTP wall clocks for Last Write Wins?",
    a: "NTP (Network Time Protocol) has 1–50 ms (milliseconds) of skew and can step backward, so a newer write on a slower server gets stamped earlier and silently dropped.",
  },
  {
    tab: 2,
    q: "Q2 · What is the main limitation of a Lamport Clock?",
    a: "One-way causality: A → B implies L(A) < L(B), but L(A) < L(B) does not prove causality — Lamport Clocks cannot detect concurrent conflicts.",
  },
  {
    tab: 3,
    q: "Q3 · How do you stop Vector Clocks from growing forever?",
    a: "Key vectors by server replica IDs instead of millions of client IDs, prune inactive entries, or switch to a fixed 64-bit HLC (Hybrid Logical Clock).",
  },
  {
    tab: 4,
    q: "Q4 · How does Spanner TrueTime differ from CockroachDB HLC?",
    a: "TrueTime uses GPS (Global Positioning System) + atomic clocks + ~7 ms commit-wait; HLC (Hybrid Logical Clock) combines commodity wall time + a logical counter with zero special hardware.",
  },
] as const;

const PITCH_30S =
  "In distributed systems, physical wall clocks synced via NTP (Network Time Protocol) drift by milliseconds and can jump backward, making Last Write Wins (LWW) unsafe. Instead, I pick a logical ordering tool based on the workload: Lamport Clocks give O(1) causal order via max(local, received) + 1 for Raft election terms and log sequencing, though they cannot spot concurrent edits. When multi-leader stores like Dynamo shopping carts must detect concurrent conflicts ([2,1,0] versus [1,2,0]) and merge siblings, I use Vector Clocks keyed by server replicas. Finally, for global multi-region SQL transactions, I contrast Google Spanner TrueTime (GPS and atomic clocks with a ~7 ms commit-wait) against CockroachDB HLC (Hybrid Logical Clock: 64-bit wall time plus logical counter) which achieves O(1) causal order on standard cloud servers.";

const MEMORY_PILLS = [
  "NTP Skew = Unsafe for LWW",
  "Lamport = max(local, msg) + 1 (O(1))",
  "Lamport: a → b ⇒ L(a) < L(b) (1-Way)",
  "Vector [2,1,0] ∥ [1,2,0] = Conflict",
  "HLC = Wall Time + Logical Counter (64-bit)",
  "TrueTime = GPS + Atomic + Commit-Wait",
];

export function ClocksInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showNtp = idx === 0 || idx === 1;
  const showLogical = idx === 0 || idx === 2 || idx === 3;
  const showHybrid = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Distributed Time to Wall Clock Pitfalls (NTP — Network Time Protocol), Logical Clocks (Lamport &amp; Vector), and Production Hybrids (TrueTime &amp; HLC — Hybrid Logical Clock).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 680 264"
          role="img"
          aria-label="Interview whiteboard connecting Distributed Time to Wall Clock Pitfalls, Logical Clocks, and TrueTime with Hybrid Logical Clocks"
        >
          {/* Dynamic outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Distributed Time Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Distributed Time</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Order Without Skew</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showNtp ? "#a8402f" : "#d6cfc4"} strokeWidth={showNtp ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showLogical ? "#1e3568" : "#d6cfc4"} strokeWidth={showLogical ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showHybrid ? "#4f3285" : "#d6cfc4"} strokeWidth={showHybrid ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE branch boxes */}
          {showNtp && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showLogical && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showHybrid && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Branch 1: Wall Clock Pitfalls (inline pastel clock icon) */}
          <g opacity={showNtp ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 1 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <circle cx="388" cy="54" r="20" fill="#fff" stroke="#a8402f" strokeWidth="1.8" />
            <line x1="388" y1="54" x2="388" y2="43" stroke="#2a2622" strokeWidth="2.1" strokeLinecap="round" />
            <line x1="388" y1="54" x2="397" y2="58" stroke="#a8402f" strokeWidth="2" strokeLinecap="round" />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7c271b">1 · Wall Clock Pitfalls</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">NTP drift · Backward jumps · No LWW</text>
          </g>

          {/* Branch 2: Logical Clocks */}
          <g opacity={showLogical ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 2 || idx === 3 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/clocks/lamport-clock.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#1e3568">2 · Lamport &amp; Vector Clocks</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Lamport O(1) vs Vector [A,B,C] conflicts</text>
          </g>

          {/* Branch 3: TrueTime & HLC */}
          <g opacity={showHybrid ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/clocks/vector-clocks.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · TrueTime &amp; HLC</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Spanner GPS+Atomic vs Wall+Logical</text>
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
          <small>Step 1 · Rule Out Wall Time</small>
          <span>Call out NTP skew &amp; backward jumps before anyone suggests LWW timestamps.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick Logical Tool</small>
          <span>Lamport O(1) for causal sequence/terms; Vector Clocks when sibling merges matter.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scale Globally</small>
          <span>Compare Spanner TrueTime (~7 ms wait) vs CockroachDB HLC (64-bit wall + logical).</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Physical NTP (Network Time Protocol) clocks drift and jump backward, so I never use raw wall time for Last Write Wins. I use Lamport counters for Raft terms, server-keyed Vector Clocks for multi-leader sibling merges, and HLC (Hybrid Logical Clock) or TrueTime for global SQL transactions.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will just sync every server with NTP and use created_at timestamps to order all writes, or store a Vector Clock entry for every mobile user.&rdquo;
        </div>
      </div>
    </div>
  );
}
