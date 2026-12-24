"use client";

/*
 * Bespoke white-stage visual scenes for Backpressure & Load Shedding:
 *   1. BackpressurePillarsScene   (Step 1, moments: 3) — 3 pillars + dynamic At a glance 4-pointer card
 *   2. BackpressureQueuesScene    (Step 2, moments: 4) — Unbounded flood, Bounded cap=200, Drop policies, LIFO
 *   3. BackpressureSignalScene    (Step 3, moments: 4) — Bounded buffer, Pull/Credits, TCP Window, Controlled vs Public
 *   4. BackpressureShedScene      (Step 4, moments: 4) — Priority tiers, Kill switch, Stale fallback, Retry storm fix
 *   5. BackpressureChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning pattern
 *   6. BackpressureInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s pitch
 */

import { useState } from "react";
import s from "./BackpressureScene.module.css";

/* ============================================================================
 * 1. STEP 1 — BACKPRESSURE & LOAD SHEDDING PILLARS (moments: 3)
 * ========================================================================== */

const BACKPRESSURE_PILLARS = [
  {
    id: "warn" as const,
    title: "1 · Bounded Queues",
    icon: "/icons/backpressure/queue-tray.jpg",
    badge: "1 of 3",
    meta: "Cap waiting work so slow queues never swallow RAM (server memory) or expire every request",
    heading: "Bounded Queues — At a glance",
    tag: "Cap = 200 · Max Wait 2.0s",
    pointers: [
      { label: "Everyday analogy", text: "A café counter with 10 hooks for order tickets — once full, stop taking new orders." },
      { label: "Why unbounded fails", text: "150 requests per second (150/s) in vs 100/s out builds a 450-item backlog by 9s — every request misses its 3s timeout." },
      { label: "Bounded math", text: "Cap at 200 items: max wait stays 2.0s (under 3s timeout) while 50 requests per second get a fast HTTP 503 (Service Unavailable)." },
      { label: "Fresh-first trick", text: "Under overload, LIFO (Last In, First Out) serves the newest request first so completed work is still useful." },
    ],
    pro: "Keeps goodput at 100 requests per second instead of collapsing to 0/s, and protects server RAM (memory) from OOM (Out Of Memory) crashes.",
    con: "Setting the cap too high still causes timeouts; setting it too low rejects brief harmless bursts.",
  },
  {
    id: "client" as const,
    title: "2 · Backpressure",
    icon: "/icons/backpressure/pressure-valve.jpg",
    badge: "2 of 3",
    meta: "Tell upstream producers to slow down when downstream consumers fall behind",
    heading: "Backpressure — At a glance",
    tag: "Pull · Credits · TCP Window",
    pointers: [
      { label: "Everyday analogy", text: "A dishwasher raising a hand to tell the waiter: hold new plates until I clear this rack." },
      { label: "Pull / Credits", text: "Consumer grants 10 credits (or broker prefetch=10) so the producer never floods it." },
      { label: "Network layer", text: "TCP (Transmission Control Protocol) receive window shrinks to rwnd=0 (receive window = 0) when kernel buffers fill, pausing the sender automatically." },
      { label: "Where it works", text: "Best for controlled internal pipelines (database exports, batch jobs, queues) that can safely pause." },
    ],
    pro: "Zero dropped data in internal pipelines — producers match the exact speed of the slowest consumer.",
    con: "Never rely on backpressure alone for public internet users — they will not slow down nicely.",
  },
  {
    id: "cache" as const,
    title: "3 · Load Shedding",
    icon: "/icons/backpressure/priority-gate.jpg",
    badge: "3 of 3",
    meta: "Drop low-priority traffic fast at the edge so checkout & core flows stay fast",
    heading: "Load Shedding — At a glance",
    tag: "Priority Tiers · HTTP 503",
    pointers: [
      { label: "Everyday analogy", text: "Hospital Emergency Room (ER) triage: treat heart attacks first and ask minor sprains to come back later." },
      { label: "Priority tiers", text: "Keep Checkout (Priority 0 — critical) and Browse (Priority 1) alive while shedding Recommendations (Priority 2 — optional) in 20 ms." },
      { label: "Graceful degrade", text: "Flip a kill switch (0% Recommendations) or serve stale cached catalog (60 ms) to save 40% headroom." },
      { label: "Stop retry storms", text: "Return HTTP 503 (Service Unavailable) + Retry-After + jitter so 80 requests per second of retries do not double load to 160/s." },
    ],
    pro: "Protects revenue-critical endpoints and keeps tail latency calm even at 1.5× peak traffic.",
    con: "Shedding the wrong tier (or forgetting Retry-After) triggers blind client retry storms.",
  },
] as const;

export function BackpressurePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BACKPRESSURE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = BACKPRESSURE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          When traffic outruns capacity (150 requests per second vs 100/s), unbounded queues turn a spike into a total outage — master the 3 defenses: bounded queues, backpressure, and load shedding!
        </span>
      </div>

      <div className={s.grid3}>
        {BACKPRESSURE_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — BOUNDED QUEUES & LIFO (moments: 4)
 * ========================================================================== */

const QUEUE_STEPS = [
  {
    pill: "1 · Unbounded Flood",
    state: "0/s goodput at 9s!",
    tone: "bad" as const,
    note: "150 requests per second arrive while workers finish 100 requests per second (+50/s backlog). By 9 seconds, 450 requests wait 4.5s — past the 3s client timeout. Workers stay 100% busy doing dead work: 0/s goodput!",
    anchor: { x: 340, y: 44 },
  },
  {
    pill: "2 · Bounded (Cap 200)",
    state: "2.0s max wait · 50/s fast 503",
    tone: "ok" as const,
    note: "Cap the queue at 200 items (200 ÷ 100 requests per second = 2.0s max wait, safely under the 3s timeout). The 100/s admitted requests succeed cleanly while the extra 50/s get a fast HTTP 503 (Service Unavailable) rejection.",
    anchor: { x: 585, y: 44 },
  },
  {
    pill: "3 · Drop Policies",
    state: "Tail · Head · Block",
    tone: "info" as const,
    note: "When a bounded queue is full, pick a drop rule: Drop Tail rejects the newest caller with HTTP 503 (Service Unavailable); Drop Head evicts the oldest stale item (great for live metrics); Block pauses internal producers.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "4 · LIFO (Fresh First)",
    state: "Serve newest · drop expired",
    tone: "warn" as const,
    note: "Under heavy overload, FIFO (First In, First Out) serves the oldest request first — which is already closest to timing out! LIFO (Last In, First Out — stack order) pops the freshest request first so workers spend CPU (processor) time on live users.",
    anchor: { x: 340, y: 44 },
  },
];

export function BackpressureQueuesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), QUEUE_STEPS.length - 1);
  const step = QUEUE_STEPS[idx];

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
          See how an unbounded queue turns a 150 vs 100 requests per second spike into 0/s goodput in 9 seconds — and how capping at 200 + LIFO (Last In, First Out) saves the system.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Queue Math: Unbounded vs Bounded Cap 200</span>
            <span className={s.stageBadge} data-tone="warn">150/s vs 100/s</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Bounded queue math comparing unbounded flood, cap 200, drop policies, and LIFO fresh-first ordering">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: UNBOUNDED FLOOD */}
              {idx === 0 && (
                <>
                  <path d="M 164 122 L 230 122" stroke="#a8402f" strokeWidth="2.8" fill="none" />
                  <path d="M 450 122 L 516 122" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 164 122 L 230 122" />
                  </circle>
                  <circle r="4.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.75s" path="M 164 122 L 230 122" />
                  </circle>
                  <circle r="4.3" fill="#6f665c" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.6s" path="M 450 122 L 516 122" />
                  </circle>

                  {/* Left: Incoming 150/s */}
                  <rect x="20" y="46" width="144" height="152" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Traffic Spike</text>
                  <text x="92" y="156" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">150 req/s IN</text>
                  <text x="92" y="174" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">3s client timeout</text>

                  {/* Middle: Unbounded Queue */}
                  <rect x="230" y="46" width="220" height="152" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="340" y="70" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Unbounded Queue (∞)</text>
                  <image href="/icons/backpressure/queue-tray.jpg" x="246" y="80" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <rect x="308" y="82" width="128" height="24" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="372" y="98" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">+50/s backlog growth</text>
                  <rect x="308" y="112" width="128" height="24" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="372" y="128" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">At 9s: 450 queued</text>
                  <rect x="246" y="150" width="188" height="32" rx="10" fill="#a8402f" />
                  <text x="340" y="170" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">Wait = 4.5s &gt; 3s timeout ✕</text>

                  {/* Right: Workers */}
                  <rect x="516" y="46" width="144" height="152" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="588" y="86" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Workers</text>
                  <text x="588" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4f473f">100 req/s capacity</text>
                  <rect x="532" y="124" width="112" height="52" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="588" y="146" textAnchor="middle" fontSize="11" fontWeight="800" fill="#a8402f">0/s Goodput!</text>
                  <text x="588" y="164" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">100% wasted CPU</text>

                  {/* Bottom summary pill */}
                  <rect x="136" y="218" width="408" height="28" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">
                    Every finished response is already timed out — total collapse at t = 9s!
                  </text>
                </>
              )}

              {/* STEP 2: BOUNDED CAP 200 */}
              {idx === 1 && (
                <>
                  <path d="M 164 118 L 230 118" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 450 118 L 516 118" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 278 194 L 278 232 L 456 232" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 118 L 230 118" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 450 118 L 516 118" />
                  </circle>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 278 194 L 278 232 L 456 232" />
                  </circle>

                  {/* Left: Incoming 150/s */}
                  <rect x="20" y="46" width="144" height="148" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Traffic Spike</text>
                  <text x="92" y="156" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">150 req/s IN</text>
                  <text x="92" y="174" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">3s client timeout</text>

                  {/* Middle: Bounded Queue Cap 200 */}
                  <rect x="230" y="46" width="220" height="148" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="70" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Bounded Queue (Cap 200)</text>
                  <image href="/icons/backpressure/queue-tray.jpg" x="246" y="80" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <rect x="308" y="82" width="128" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="372" y="98" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">200 / 100/s = 2.0s</text>
                  <rect x="308" y="112" width="128" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="372" y="128" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Stays under 3s ✓</text>
                  <rect x="246" y="148" width="188" height="30" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="167" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Full? Reject excess fast!</text>

                  {/* Right: Workers */}
                  <rect x="516" y="46" width="144" height="148" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="588" y="86" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Workers ✓</text>
                  <text x="588" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#244019">100 req/s goodput</text>
                  <rect x="532" y="124" width="112" height="50" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="588" y="145" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">200 OK in 2.0s</text>
                  <text x="588" y="162" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Zero wasted work</text>

                  {/* Overflow fast 503 pill */}
                  <rect x="318" y="216" width="338" height="30" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="487" y="235" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7c271b">
                    Extra 50/s rejected fast: HTTP 503 (Service Unavailable) in &lt;5 ms
                  </text>
                </>
              )}

              {/* STEP 3: DROP POLICIES */}
              {idx === 2 && (
                <>
                  {[
                    {
                      y: 26,
                      title: "1. Drop Tail (Reject Newest) — Default for Web APIs",
                      desc: "Queue full? Immediately return HTTP 503 (Service Unavailable) to the new arrival.",
                      badge: "Fast 503 ✓",
                      fill: "#e2f2d7",
                      stroke: "#244019",
                      pillBg: "#fff",
                    },
                    {
                      y: 104,
                      title: "2. Drop Head (Evict Oldest) — Best for Live Telemetry",
                      desc: "Queue full? Evict the stale oldest item so fresh sensor readings or stock ticks get processed.",
                      badge: "Fresh Metrics",
                      fill: "#dfebf9",
                      stroke: "#1e3568",
                      pillBg: "#fff",
                    },
                    {
                      y: 182,
                      title: "3. Block Producer (With Timeout) — Internal Pipelines Only",
                      desc: "Pause the producer thread until a slot frees up. Never use on public HTTP threads!",
                      badge: "Internal Only",
                      fill: "#fff3d6",
                      stroke: "#6b4910",
                      pillBg: "#fff",
                    },
                  ].map((pol) => (
                    <g key={pol.title}>
                      <rect x="24" y={pol.y} width="632" height="66" rx="14" fill={pol.fill} stroke={pol.stroke} strokeWidth="1.7" />
                      <text x="44" y={pol.y + 26} fontSize="11.8" fontWeight="800" fill={pol.stroke}>{pol.title}</text>
                      <text x="44" y={pol.y + 48} fontSize="9.8" fontWeight="600" fill="#4f473f">{pol.desc}</text>
                      <rect x="526" y={pol.y + 18} width="112" height="28" rx="14" fill={pol.pillBg} stroke={pol.stroke} strokeWidth="1.3" />
                      <text x="582" y={pol.y + 36} textAnchor="middle" fontSize="9.6" fontWeight="800" fill={pol.stroke}>{pol.badge}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: LIFO (FRESH FIRST) */}
              {idx === 3 && (
                <>
                  <path d="M 164 102 L 230 102" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <path d="M 450 102 L 516 102" stroke="#244019" strokeWidth="2.5" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 102 L 230 102" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 450 102 L 516 102" />
                  </circle>

                  {/* Left: Fresh arrival */}
                  <rect x="20" y="54" width="144" height="148" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="64" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="146" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Fresh Arrival</text>
                  <text x="92" y="164" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Req #200 (0.1s)</text>
                  <text x="92" y="182" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">2.9s budget left</text>

                  {/* Middle: LIFO Stack */}
                  <rect x="230" y="46" width="220" height="174" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="69" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">LIFO (Last In, First Out)</text>
                  <rect x="246" y="82" width="188" height="32" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="258" y="102" fontSize="10" fontWeight="800" fill="#244019">TOP: Req #200 (0.1s)</text>
                  <text x="424" y="102" textAnchor="end" fontSize="9.2" fontWeight="800" fill="#244019">POP ✓</text>

                  <rect x="246" y="122" width="188" height="28" rx="9" fill="#fff" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="258" y="140" fontSize="9.8" fontWeight="700" fill="#5b534a">Req #150 (1.4s wait)</text>

                  <rect x="246" y="158" width="188" height="48" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="178" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">BOTTOM: Req #1 (3.2s)</text>
                  <text x="340" y="195" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">Already expired → Drop ✕</text>

                  {/* Right: Worker */}
                  <rect x="516" y="54" width="144" height="148" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="588" y="96" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Worker Pool</text>
                  <text x="588" y="116" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#244019">Serves live users ✓</text>
                  <rect x="532" y="134" width="112" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="588" y="154" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">High Goodput</text>
                  <text x="588" y="170" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Fresh-first win</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Bounded queue steps">
                {QUEUE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Incoming load</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Healthy goodput</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Queue / LIFO (Last In, First Out)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Timeout / HTTP 503 drop</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {QUEUE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — BACKPRESSURE SIGNALS (moments: 4)
 * ========================================================================== */

const SIGNAL_STEPS = [
  {
    pill: "1 · Bounded Buffer",
    state: "1,000 rows · 100-row batch",
    tone: "ok" as const,
    note: "An export job streams 1,000 rows into a bounded 100-row buffer. When the buffer fills, the producer pauses until the database (DB) writer drains a batch — zero OOM (Out Of Memory) crashes and zero lost rows.",
    anchor: { x: 340, y: 44 },
  },
  {
    pill: "2 · Pull / Credits",
    state: "10 credits · prefetch=10",
    tone: "info" as const,
    note: "Instead of pushing blindly, the consumer grants 10 credits (or sets broker prefetch=10). The producer only sends when it holds a credit, automatically matching consumer speed.",
    anchor: { x: 584, y: 44 },
  },
  {
    pill: "3 · TCP Window",
    state: "receive window = 0 pauses sender",
    tone: "warn" as const,
    note: "Even at the operating system (OS) socket layer, TCP (Transmission Control Protocol) uses flow control: when the receiver kernel buffer fills, it advertises rwnd=0 (receive window = 0) so the sender stops transmitting until space opens.",
    anchor: { x: 340, y: 54 },
  },
  {
    pill: "4 · Controlled vs Public",
    state: "HTTP 503 + Retry-After at edge",
    tone: "bad" as const,
    note: "Backpressure works inside controlled internal pipelines (exports, Kafka, internal streams). On the public internet, millions of browsers will not politely pause — shed excess fast with HTTP 503 (Service Unavailable) + Retry-After!",
    anchor: { x: 340, y: 26 },
  },
];

export function BackpressureSignalScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SIGNAL_STEPS.length - 1);
  const step = SIGNAL_STEPS[idx];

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
          See how downstream consumers signal upstream producers to slow down — using bounded buffers, pull credits, TCP (Transmission Control Protocol) receive window (rwnd=0), and knowing when to switch to HTTP 503 (Service Unavailable) at the public edge.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Backpressure Signals: Internal vs Public</span>
            <span className={s.stageBadge} data-tone="client">Credits · TCP · 503</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Backpressure mechanisms: bounded buffer, pull credits, TCP receive window, and controlled versus public edge">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: BOUNDED BUFFER (1,000 rows / 100-row batch) */}
              {idx === 0 && (
                <>
                  <path d="M 164 114 L 230 114" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 450 114 L 516 114" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 284 196 L 284 228 L 92 228 L 92 196" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 164 114 L 230 114" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 450 114 L 516 114" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.5s" path="M 284 196 L 284 228 L 92 228 L 92 196" />
                  </circle>

                  {/* Producer */}
                  <rect x="20" y="46" width="144" height="150" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Export Job</text>
                  <text x="92" y="156" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">1,000 rows total</text>
                  <text x="92" y="174" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Pauses if full</text>

                  {/* Bounded Buffer */}
                  <rect x="230" y="46" width="220" height="150" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="70" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Bounded Buffer</text>
                  <image href="/icons/backpressure/pressure-valve.jpg" x="248" y="82" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <rect x="310" y="84" width="126" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="373" y="100" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">100-row batch cap</text>
                  <rect x="310" y="114" width="126" height="24" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="373" y="130" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Memory stays flat ✓</text>
                  <rect x="246" y="150" width="188" height="30" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                  <text x="340" y="169" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Full → signal PAUSE upstream</text>

                  {/* DB Writer */}
                  <rect x="516" y="46" width="144" height="150" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="556" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="588" y="138" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Database Writer</text>
                  <text x="588" y="156" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Drains 100/batch</text>
                  <text x="588" y="174" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Zero Out Of Memory ✓</text>

                  {/* Bottom status pill */}
                  <rect x="130" y="216" width="234" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="247" y="232" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">← Backpressure: pause until drained</text>
                </>
              )}

              {/* STEP 2: PULL / CREDITS */}
              {idx === 1 && (
                <>
                  {/* Forward data wire */}
                  <path d="M 170 96 L 510 96" stroke="#244019" strokeWidth="2.5" fill="none" />
                  {/* Reverse credit grant wire */}
                  <path d="M 510 154 L 170 154" stroke="#1e3568" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 170 96 L 510 96" />
                  </circle>
                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.8s" path="M 510 154 L 170 154" />
                  </circle>

                  {/* Producer */}
                  <rect x="20" y="46" width="150" height="156" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="63" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Producer / Broker</text>
                  <text x="95" y="156" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">Sends ≤ 10 items</text>
                  <text x="95" y="174" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Stops at 0 credits</text>

                  {/* Middle pills over wires */}
                  <rect x="242" y="74" width="196" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="90" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">10 items pushed →</text>

                  <rect x="234" y="142" width="212" height="24" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="158" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">← GRANT +10 credits (pull)</text>

                  {/* Consumer */}
                  <rect x="510" y="46" width="150" height="156" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/backpressure/pressure-valve.jpg" x="553" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="585" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Consumer</text>
                  <text x="585" y="156" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Prefetch = 10</text>
                  <text x="585" y="174" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Pulls at own pace ✓</text>

                  <rect x="132" y="218" width="416" height="28" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Reactive Streams, Kafka poll(), &amp; RabbitMQ prefetch=10 all use pull credits!
                  </text>
                </>
              )}

              {/* STEP 3: TCP WINDOW */}
              {idx === 2 && (
                <>
                  <path d="M 170 112 L 244 112" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 436 112 L 510 112" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <path d="M 510 166 L 170 166" stroke="#b7852b" strokeWidth="2.4" fill="none" />

                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.4s" path="M 510 166 L 170 166" />
                  </circle>

                  {/* Sender */}
                  <rect x="20" y="56" width="150" height="146" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="63" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="148" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">TCP Sender</text>
                  <text x="95" y="166" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Halts writes!</text>
                  <text x="95" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Send buffer fills up</text>

                  {/* Middle TCP rwnd=0 Box */}
                  <rect x="244" y="56" width="192" height="92" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="340" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">TCP Flow Control</text>
                  <rect x="266" y="96" width="148" height="34" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="117" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">receive window = 0</text>

                  {/* Receiver */}
                  <rect x="510" y="56" width="150" height="146" rx="15" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/backpressure/pressure-valve.jpg" x="553" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="585" y="148" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7b2541">TCP Receiver</text>
                  <text x="585" y="166" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Buffer 100% full</text>
                  <text x="585" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">App reads too slowly</text>

                  {/* Reverse ACK pill */}
                  <rect x="228" y="154" width="224" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="170" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">← Ack: Receive Window = 0 (wait)</text>

                  <rect x="130" y="218" width="420" height="28" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    Kernel-level backpressure propagates upstream — watch for blocked socket pools!
                  </text>
                </>
              )}

              {/* STEP 4: CONTROLLED VS PUBLIC */}
              {idx === 3 && (
                <>
                  {/* Top lane: Controlled Internal */}
                  <rect x="20" y="28" width="640" height="98" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="38" y="52" fontSize="11.8" fontWeight="800" fill="#244019">1. Controlled Internal Pipeline (Database Export, Kafka, Workers)</text>
                  <rect x="38" y="64" width="176" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="126" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Producer obeys pause</text>
                  <text x="126" y="100" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Can slow down safely</text>

                  <path d="M 214 87 L 278 87" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 214 87 L 278 87" />
                  </circle>

                  <rect x="278" y="64" width="364" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="460" y="84" textAnchor="middle" fontSize="10.3" fontWeight="800" fill="#244019">
                    Use Backpressure: Bounded buffer + Pull credits (prefetch=10)
                  </text>
                  <text x="460" y="100" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#244019">
                    Zero dropped rows — smooth end-to-end pace!
                  </text>

                  {/* Bottom lane: Public Internet */}
                  <rect x="20" y="142" width="640" height="98" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="38" y="166" fontSize="11.8" fontWeight="800" fill="#7c271b">2. Public Web Services (Browsers, Mobile Apps, Webhooks)</text>
                  <rect x="38" y="178" width="176" height="46" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="126" y="198" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Uncontrolled callers</text>
                  <text x="126" y="214" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#7c271b">Out Of Memory crash!</text>

                  <path d="M 214 201 L 278 201" stroke="#a8402f" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 214 201 L 278 201" />
                  </circle>

                  <rect x="278" y="178" width="364" height="46" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="460" y="198" textAnchor="middle" fontSize="9.9" fontWeight="800" fill="#7c271b">
                    Use Load Shedding: HTTP 503 (Service Unavailable) + Retry-After
                  </text>
                  <text x="460" y="214" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#a8402f">
                    Reject excess in milliseconds to protect core users!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Backpressure signal steps">
                {SIGNAL_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Producer / credits</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Buffer / TCP receive window</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Safe internal flow</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Public HTTP 503 edge</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SIGNAL_STEPS.map((st, i) => (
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
 * 4. STEP 4 — LOAD SHEDDING, DEGRADATION & RETRY STORMS (moments: 4)
 * ========================================================================== */

const SHED_STEPS = [
  {
    pill: "1 · Priority Tiers",
    state: "Recs 50/s shed (33.3% at 20ms)",
    tone: "ok" as const,
    note: "Classify traffic at the gateway: Checkout (Priority 0 — critical, 50 requests per second) and Browse (Priority 1, 50/s) pass through while Recommendations (Priority 2 — optional, 50/s — 33.3% of traffic) shed fast in 20 ms with HTTP 503 (Service Unavailable).",
    anchor: { x: 318, y: 40 },
  },
  {
    pill: "2 · Kill Switch",
    state: "Recs 0% · Core 100%",
    tone: "warn" as const,
    note: "When a dependency slows down, flip a feature-flag kill switch to drop Recommendations to 0% instantly — freeing worker threads and database (DB) connections for Checkout.",
    anchor: { x: 334, y: 46 },
  },
  {
    pill: "3 · Stale Fallback",
    state: "60ms cache · 40% headroom",
    tone: "info" as const,
    note: "For Browse (Priority 1), serve a slightly stale cached catalog in 60 ms instead of hitting a struggling database (DB) — keeping shoppers happy while leaving 40% CPU (processor) headroom.",
    anchor: { x: 336, y: 46 },
  },
  {
    pill: "4 · Retry Storm Fix",
    state: "80+80=160/s → 1.5× load test",
    tone: "bad" as const,
    note: "Danger: 80 requests per second fresh + 80/s blind retries = 160/s storm! Fix with HTTP 503 (Service Unavailable) + Retry-After + jitter + 10% client retry budget, and prove it in a 1.5× overload test.",
    anchor: { x: 340, y: 26 },
  },
];

export function BackpressureShedScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHED_STEPS.length - 1);
  const step = SHED_STEPS[idx];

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
          Protect revenue during a spike: shed Priority 2 (optional) Recommendations (33.3% at 20 ms), flip kill switches to 0%, serve 60 ms stale Browse cache (40% headroom), and stop 80+80=160 requests per second retry storms.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Load Shedding &amp; Graceful Degradation</span>
            <span className={s.stageBadge} data-tone="cache">P0 / P1 / P2 · Kill Switch</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Priority tier load shedding, kill switch, stale cache fallback, and retry storm prevention">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: PRIORITY TIERS */}
              {idx === 0 && (
                <>
                  <path d="M 160 132 L 222 132" stroke="#2a2622" strokeWidth="2.5" fill="none" />
                  <path d="M 414 82 L 474 56" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <path d="M 414 132 L 474 132" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 414 182 L 474 208" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#2a2622" stroke="#fff" strokeWidth="1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 160 132 L 222 132" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 414 82 L 474 56" />
                  </circle>
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 414 132 L 474 132" />
                  </circle>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 414 182 L 474 208" />
                  </circle>

                  {/* Left: Mixed 150/s */}
                  <rect x="20" y="56" width="140" height="152" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="58" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="148" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Mixed Load</text>
                  <text x="90" y="166" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">150 req/s IN</text>
                  <text x="90" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Capacity = 100/s</text>

                  {/* Middle: Priority Gate */}
                  <rect x="222" y="42" width="192" height="180" rx="16" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.9" />
                  <text x="318" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">Priority Gate</text>
                  <image href="/icons/backpressure/priority-gate.jpg" x="284" y="76" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <rect x="238" y="154" width="160" height="50" rx="10" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                  <text x="318" y="174" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7b2541">Drop Priority 2 first!</text>
                  <text x="318" y="191" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Sheds 33.3% at 20 ms</text>

                  {/* Right: 3 Tiers */}
                  <rect x="474" y="24" width="186" height="62" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="488" y="48" fontSize="10.4" fontWeight="800" fill="#244019">Priority 0 · Checkout (50/s)</text>
                  <text x="488" y="68" fontSize="9.4" fontWeight="700" fill="#244019">100% admitted · fast ✓</text>

                  <rect x="474" y="100" width="186" height="62" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="488" y="124" fontSize="10.4" fontWeight="800" fill="#1e3568">Priority 1 · Browse (50/s)</text>
                  <text x="488" y="144" fontSize="9.4" fontWeight="700" fill="#1e3568">100% admitted ✓</text>

                  <rect x="474" y="176" width="186" height="66" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="488" y="200" fontSize="10.4" fontWeight="800" fill="#7c271b">Priority 2 · Recs (SHED)</text>
                  <text x="488" y="220" fontSize="9.3" fontWeight="800" fill="#a8402f">HTTP 503 in 20 ms (33.3%)</text>
                </>
              )}

              {/* STEP 2: KILL SWITCH */}
              {idx === 1 && (
                <>
                  <path d="M 164 132 L 226 132" stroke="#b7852b" strokeWidth="2.5" fill="none" />
                  <path d="M 442 132 L 504 132" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 132 L 226 132" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 442 132 L 504 132" />
                  </circle>

                  {/* Left: Recs Slow */}
                  <rect x="20" y="56" width="144" height="152" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="92" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Recommendations</text>
                  <text x="92" y="116" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Latency spikes 10×</text>
                  <rect x="36" y="134" width="112" height="52" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="92" y="156" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Threads filling!</text>
                  <text x="92" y="172" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Threatens Checkout</text>

                  {/* Middle: Kill Switch */}
                  <rect x="226" y="48" width="216" height="168" rx="16" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="334" y="74" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Feature Kill Switch</text>
                  <image href="/icons/backpressure/priority-gate.jpg" x="302" y="84" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <rect x="246" y="158" width="176" height="42" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="334" y="176" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">Recs Traffic = 0% (OFF)</text>
                  <text x="334" y="191" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">Zero deploy needed ✓</text>

                  {/* Right: Core Protected */}
                  <rect x="504" y="56" width="156" height="152" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="550" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="582" y="148" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Core API Fleet</text>
                  <text x="582" y="166" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">100% for Priority 0 &amp; 1</text>
                  <text x="582" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#244019">Checkout stays green ✓</text>
                </>
              )}

              {/* STEP 3: STALE FALLBACK */}
              {idx === 2 && (
                <>
                  <path d="M 164 132 L 226 132" stroke="#1e3568" strokeWidth="2.5" fill="none" />
                  <path d="M 446 132 L 508 132" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 164 132 L 226 132" />
                  </circle>

                  {/* Left: Browse P1 */}
                  <rect x="20" y="56" width="144" height="152" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Browse (Priority 1)</text>
                  <text x="92" y="166" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1e3568">Database too slow</text>
                  <text x="92" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Needs fast page</text>

                  {/* Middle: Stale Cache */}
                  <rect x="226" y="48" width="220" height="168" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="336" y="74" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Stale Cache Fallback</text>
                  <rect x="244" y="88" width="184" height="50" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="336" y="109" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Serve cached catalog</text>
                  <text x="336" y="126" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Fast 60 ms response ✓</text>
                  <rect x="244" y="150" width="184" height="48" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="336" y="170" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Saves 40% headroom</text>
                  <text x="336" y="186" textAnchor="middle" fontSize="9.1" fontWeight="600" fill="#5b534a">Users see products, not errors</text>

                  {/* Right: DB Shielded */}
                  <rect x="508" y="56" width="152" height="152" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="552" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="584" y="148" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">Primary Database</text>
                  <text x="584" y="166" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">40% headroom ✓</text>
                  <text x="584" y="184" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Recovers cleanly</text>
                </>
              )}

              {/* STEP 4: RETRY STORM FIX */}
              {idx === 3 && (
                <>
                  {/* Top lane: Retry Storm Trap */}
                  <rect x="20" y="28" width="640" height="98" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="38" y="52" fontSize="11.8" fontWeight="800" fill="#7c271b">1. Retry Storm Trap (Blind Instant Retries)</text>
                  <rect x="38" y="64" width="194" height="46" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="135" y="84" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">80/s fresh + 80/s retries</text>
                  <text x="135" y="100" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">= 160/s total flood!</text>

                  <path d="M 232 87 L 288 87" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.3s" path="M 232 87 L 288 87" />
                  </circle>

                  <rect x="288" y="64" width="354" height="46" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="465" y="84" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">
                    Even after spike ends, retries keep load above 100/s!
                  </text>
                  <text x="465" y="100" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#a8402f">
                    Self-inflicted flood (DDoS) keeps the service locked in overload
                  </text>

                  {/* Bottom lane: Retry Storm Fix */}
                  <rect x="20" y="142" width="640" height="98" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="38" y="166" fontSize="11.8" fontWeight="800" fill="#244019">2. Fix: Retry-After + Jitter + Retry Budget + 1.5× Load Test</text>
                  <rect x="38" y="178" width="194" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="135" y="198" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">503 + Retry-After: 5s</text>
                  <text x="135" y="214" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">+ cap retries at 10%</text>

                  <path d="M 232 201 L 288 201" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 232 201 L 288 201" />
                  </circle>

                  <rect x="288" y="178" width="354" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="465" y="198" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Verify in staging with a 1.5× overload load test!
                  </text>
                  <text x="465" y="214" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#244019">
                    Proves Checkout stays fast &amp; recovery is instant ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Load shedding steps">
                {SHED_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Protected Priority 0 &amp; 1</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Kill switch / cache</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Priority gate</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Shed Priority 2 / retry storm</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SHED_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT OVERLOAD DEFENSE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "checkout",
    title: "1 · Checkout overload",
    signal: "Flash sale hits 150 requests per second on a 100/s fleet — payments must never fail",
    winner: "shed" as const,
    winnerTone: "cache" as const,
    winnerLabel: "Priority Load Shedding",
    winnerTools: "Priority 0 Checkout · Shed Priority 2 (20 ms)",
    why: "Classify traffic at the gateway so Priority 0 (critical) Checkout gets full capacity while Priority 2 (optional) Recommendations (33.3%) shed fast in 20 ms with HTTP 503 (Service Unavailable) — keeping revenue flowing with calm tail latency.",
    watchOut: "Never drop traffic randomly without priority tags, or you will shed paying checkouts alongside background widgets.",
    queueNote: "Helps latency, but drops Priority 0 & 2 equally",
    valveNote: "Shoppers on mobile cannot be paused",
    gateNote: "Winner! Keeps Priority 0 Checkout 100% green",
  },
  {
    id: "recs",
    title: "2 · Recs slow",
    signal: "Recommendation machine-learning (ML) service spikes 10× and ties up web threads",
    winner: "degrade" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Kill Switch + Stale Cache",
    winnerTools: "Recommendations 0% · Browse 60 ms Cache",
    why: "Flip the feature-flag kill switch to drop Recommendations to 0% immediately and serve stale cached Browse items in 60 ms — leaving 40% CPU (processor) headroom without a deploy.",
    watchOut: "Always test your kill switch and stale fallback in staging so turning off Recommendations never crashes the page layout.",
    queueNote: "Queue still fills with slow model calls",
    valveNote: "Backpressure stalls the whole storefront",
    gateNote: "Winner! Recs 0% + 60 ms stale cache",
  },
  {
    id: "export",
    title: "3 · Export batch flood",
    signal: "Nightly 1,000-row CSV (spreadsheet) export outruns the analytics database writer",
    winner: "backpressure" as const,
    winnerTone: "client" as const,
    winnerLabel: "Pull / Credit Backpressure",
    winnerTools: "100-Row Buffer · 10 Credits",
    why: "Internal batch jobs can safely pause! Use a bounded 100-row buffer or pull credits (prefetch=10) so the exporter matches the database (DB) writer with zero dropped rows.",
    watchOut: "Do not shed rows with HTTP 503 (Service Unavailable) on a financial export — you want zero data loss, just slower pacing.",
    queueNote: "Dropping rows corrupts the export",
    valveNote: "Winner! Zero loss + flat memory",
    gateNote: "Shedding loses required report data",
  },
  {
    id: "public",
    title: "4 · Public API spike",
    signal: "Viral surge floods a public REST API (web service) — clients blindly retry timeouts",
    winner: "bounded" as const,
    winnerTone: "server" as const,
    winnerLabel: "Bounded Queue + HTTP 503",
    winnerTools: "Cap 200 · LIFO · Retry-After",
    why: "Cap the queue at 200 (2.0s max wait), serve freshest requests first with LIFO (Last In, First Out), and reject excess with HTTP 503 (Service Unavailable) + Retry-After + jitter so 80+80=160 requests per second retry storms never start.",
    watchOut: "Never let an unbounded queue grow past the client timeout — workers will burn 100% CPU (processor) producing 0 requests per second goodput.",
    queueNote: "Winner! Cap 200 + LIFO + HTTP 503 Retry-After",
    valveNote: "Public internet callers will not pause",
    gateNote: "Add priority tiers too if endpoints vary",
  },
] as const;

export function BackpressureChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "queue",
      label: "Bounded Queue + LIFO + 503",
      icon: "/icons/backpressure/queue-tray.jpg",
      y: 18,
      note: c.queueNote,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "bounded",
    },
    {
      key: "valve",
      label: "Pull / Credit Backpressure",
      icon: "/icons/backpressure/pressure-valve.jpg",
      y: 74,
      note: c.valveNote,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "backpressure",
    },
    {
      key: "gate",
      label: c.winner === "degrade" ? "Kill Switch + Stale Fallback" : "Priority Load Shedding",
      icon: "/icons/backpressure/priority-gate.jpg",
      y: 130,
      note: c.gateNote,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "shed" || c.winner === "degrade",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world overload incidents to the right defense in 5 seconds — and see why the other tools fall short.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing overload defenses for ${c.title}`}>
          {/* Left scenario box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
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

          {/* Animated packet painted BEFORE cards/pills */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="330"
                y={lane.y}
                width="334"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="340" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              <text x="386" y={lane.y + 21} fontSize="11.2" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="386" y={lane.y + 37} fontSize="9.4" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="594" y={lane.y + 13} width="58" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="623" y={lane.y + 27} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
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
    say: "I protect services under overload with three layers: bound every queue so wait time stays below client timeouts, apply backpressure on internal pipelines, and shed low-priority public load fast with HTTP 503 (Service Unavailable) + Retry-After.",
    anchor: { x: 97, y: 62 },
  },
  {
    label: "Q1 · Backpressure vs Shed",
    say: "Point at Backpressure: Backpressure slows down controlled internal producers using pull credits or TCP (Transmission Control Protocol) receive window (rwnd=0) with zero data loss; Load Shedding rejects uncontrolled public traffic fast with HTTP 503 (Service Unavailable).",
    anchor: { x: 506, y: 98 },
  },
  {
    label: "Q2 · Why Bound Queues",
    say: "Point at Bounded Queues: At 150 vs 100 requests per second, an unbounded queue grows to 450 items in 9s — exceeding a 3s timeout and dropping goodput to 0/s. Capping at 200 holds wait at 2.0s and keeps 100/s healthy.",
    anchor: { x: 506, y: 18 },
  },
  {
    label: "Q3 · Retry Storms",
    say: "Point at the Retry-After pill: Blind retries turn 80 requests per second into 80+80=160/s! Return HTTP 503 (Service Unavailable) with Retry-After, add exponential backoff with jitter, enforce a 10% client retry budget, and verify with a 1.5× load test.",
    anchor: { x: 272, y: 32 },
  },
  {
    label: "Q4 · Graceful Degrade",
    say: "Point at Load Shedding: Shed Priority 2 (optional) Recommendations (33.3% at 20 ms) or flip a kill switch to 0%, and serve stale cached Browse pages in 60 ms to preserve 40% headroom for Priority 0 (critical) Checkout.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Backpressure vs Load Shedding?", a: "Backpressure slows internal producers (pull credits); Load Shedding drops public excess fast with HTTP 503 (Service Unavailable)." },
  { tab: 2, q: "Q2 · Why must every queue be bounded?", a: "Unbounded queues blow past client timeouts (0 requests per second goodput at 9s) and trigger OOM (Out Of Memory) crashes." },
  { tab: 3, q: "Q3 · How do you stop retry storms?", a: "HTTP 503 (Service Unavailable) + Retry-After + jitter + 10% client retry budget, verified via 1.5× load test." },
  { tab: 4, q: "Q4 · How do you degrade gracefully?", a: "Priority tiers (keep Priority 0 Checkout), kill switch Recommendations to 0%, and serve 60 ms stale Browse cache." },
] as const;

const PITCH_30S =
  "To keep a service alive under overload, I bound every queue so wait time stays below the client timeout — for example, capping at 200 items for a 100 requests per second worker keeps wait at 2.0 seconds instead of collapsing to 0/s goodput — and use LIFO (Last In, First Out) to serve fresh requests first. For controlled internal pipelines like batch exports or brokers, I use pull-based backpressure with credits or prefetch limits. For public internet traffic, I shed low-priority tiers like Recommendations fast with HTTP 503 (Service Unavailable) and Retry-After, flip kill switches or serve stale cache for Browse, and cap retries with jitter so 80+80=160 requests per second retry storms never happen.";

const MEMORY_PILLS = [
  "Cap 200 = 2.0s Max Wait",
  "Unbounded = 0/s Goodput",
  "LIFO (Last In, First Out) = Fresh First",
  "Internal = Pull Credits",
  "Public = HTTP 503 (Service Unavailable) + Retry-After",
  "Shed Priority 2 · Protect Priority 0",
];

export function BackpressureInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showQueues = idx === 0 || idx === 2 || idx === 3;
  const showBackpressure = idx === 0 || idx === 1;
  const showShedding = idx === 0 || idx === 1 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect your API (Application Programming Interface) Gateway to Bounded Queues, Backpressure, and Load Shedding.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              className={`${s.pill} ${s.pillCompact}`}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting API Gateway to Bounded Queues, Backpressure, and Load Shedding">
          {/* Flush top-rim PanelLink anchor (5 unique coordinates) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: API Gateway Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">API Gateway</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Overload Shield</text>

          {/* Wires from API Gateway to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={idx === 3 ? "#a8402f" : showQueues ? "#6b4910" : "#d6cfc4"}
            strokeWidth={showQueues ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showBackpressure ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showBackpressure ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={showShedding ? "#7b2541" : "#d6cfc4"}
            strokeWidth={showShedding ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showQueues && idx !== 3 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showBackpressure && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showShedding && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Retry-After pill on Branch 1 wire */}
          {idx === 3 && (
            <g>
              <rect x="192" y="34" width="156" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="270" y="49" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                503 + Retry-After + Jitter ✓
              </text>
            </g>
          )}

          {/* Branch 1: Bounded Queues */}
          <g opacity={showQueues ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fff3d6"
              stroke={idx === 2 || idx === 3 ? "#6b4910" : "#2a2622"}
              strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"}
            />
            <image href="/icons/backpressure/queue-tray.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#6b4910">1 · Bounded Queues</text>
            <text x="422" y="65" fontSize="9.4" fontWeight="700" fill="#4f473f">Cap 200 · 2.0s Wait · LIFO (Last In, First Out)</text>
          </g>

          {/* Branch 2: Backpressure */}
          <g opacity={showBackpressure ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#dfebf9"
              stroke={idx === 1 ? "#1e3568" : "#2a2622"}
              strokeWidth={idx === 1 ? "2.3" : "1.6"}
            />
            <image href="/icons/backpressure/pressure-valve.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#1e3568">2 · Backpressure</text>
            <text x="422" y="145" fontSize="9.4" fontWeight="700" fill="#4f473f">Pull Credits · Prefetch 10 · TCP Receive Window</text>
          </g>

          {/* Branch 3: Load Shedding */}
          <g opacity={showShedding ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#fde9ef"
              stroke={idx === 4 ? "#7b2541" : "#2a2622"}
              strokeWidth={idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/backpressure/priority-gate.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#7b2541">3 · Load Shedding</text>
            <text x="422" y="225" fontSize="9.4" fontWeight="700" fill="#4f473f">Priority 0/1/2 · Kill Switch · 60ms Stale Cache</text>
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
          <small>Step 1 · Bound</small>
          <span>Cap every queue below client timeout + LIFO (Last In, First Out).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Signal</small>
          <span>Pull credits internally · HTTP 503 (Service Unavailable) + Retry-After publicly.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Degrade</small>
          <span>Shed Priority 2 (optional) Recs, flip kill switches, test at 1.5×.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Bound queues below the timeout, use pull credits for internal pipelines, shed Priority 2 (optional) traffic fast with HTTP 503 (Service Unavailable) + Retry-After + jitter, and prove it with a 1.5× overload test.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Add a giant unbounded queue so we never drop a request — and let clients immediately retry any HTTP 503 (Service Unavailable).&rdquo;
        </div>
      </div>
    </div>
  );
}
