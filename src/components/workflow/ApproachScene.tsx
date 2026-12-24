"use client";

/*
 * Bespoke white-stage visual scenes for System Design Interview Approach:
 *   1. ApproachPillarsScene   (Step 1, moments: 2) — Requirements First vs Draw & Scale + synced 45-min timeline + At a glance
 *   2. ApproachMinutesScene   (Step 2, moments: 7) — 45-minute horizontal time-block bar (Scope -> Math -> API -> HLD -> Deep Dive -> Wrap)
 *   3. ApproachSizingScene    (Step 3, moments: 6) — Back-of-the-envelope math cheat-sheet (QPS, Storage, 80/20 Cache, Latencies, Rounding)
 *   4. ApproachSignalsScene   (Step 4, moments: 4) — 2x2 Next-synced interviewer rubric spotlight grid + 1-line top strip
 *   5. ApproachChooseScene    (Step 5, moments: 4) — 4 classic interview traps + animated winning-habit lanes
 *   6. ApproachInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./ApproachScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS OVERVIEW (moments: 2)
 * ========================================================================== */

const APPROACH_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Requirements First",
    icon: "/icons/approach/blueprint-map.jpg",
    badge: "Min 0–15",
    meta: "Lock down features, scale targets, quick math, and API (Application Programming Interface) contracts before drawing boxes",
    heading: "Requirements First (Minutes 0–15) — At a glance",
    tag: "Scope · Math · API",
    pointers: [
      {
        label: "Everyday analogy",
        text: "An architect asks how many floors and people a building must hold before sketching a single wall or elevator shaft.",
      },
      {
        label: "Functional vs Non-Functional",
        text: "List 3 core user actions (Functional), then lock latency, availability, and consistency goals (Non-Functional).",
      },
      {
        label: "3-minute sizing math",
        text: "Estimate QPS (Queries Per Second), storage growth, and hot cache RAM (Random Access Memory) using rounded numbers.",
      },
      {
        label: "Clean API contract",
        text: "Write 2–3 REST (Representational State Transfer) or RPC (Remote Procedure Call) endpoints so both sides agree on inputs.",
      },
    ],
    pro: "Prevents building the wrong product and immediately shows senior-level structure in the first 10 minutes.",
    con: "Spending 25 minutes on requirements leaves no time for the High-Level Design (HLD) or scaling deep dives.",
  },
  {
    id: "db" as const,
    title: "2 · Draw & Scale",
    icon: "/icons/approach/stopwatch-plan.jpg",
    badge: "Min 15–45",
    meta: "Sketch a working MVP (Minimum Viable Product) first, then deep-dive 2 real bottlenecks and close with honest trade-offs",
    heading: "Draw & Scale (Minutes 15–45) — At a glance",
    tag: "HLD · Deep Dive · Wrap",
    pointers: [
      {
        label: "MVP before scale",
        text: "Trace 1 write path and 1 read path end-to-end on a simple client-server-database diagram before adding shards or queues.",
      },
      {
        label: "Pick 2 deep dives",
        text: "Ask the interviewer which 2 bottlenecks matter most — such as fan-out, hot keys, sharding, or rate limiting.",
      },
      {
        label: "Name every trade-off",
        text: "Every box you add has a cost: caches add stale-data risk, queues add eventual consistency, shards break cross-shard joins.",
      },
      {
        label: "Strong 5-minute wrap",
        text: "Audit Single Points of Failure (SPOFs), monitoring metrics, P99 (99th Percentile) latency alerts, and graceful degradation.",
      },
    ],
    pro: "Proves you can ship a clean baseline first and systematically evolve it under real production load.",
    con: "Dumping Kafka, Redis, and 12 microservices on minute 5 without proving a bottleneck looks like buzzword bingo.",
  },
] as const;

export function ApproachPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), APPROACH_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = APPROACH_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Run any 45-minute System Design interview with a calm two-half rhythm: nail Requirements, Math, and API (Application Programming Interface) in Minutes 0–15, then Draw an MVP (Minimum Viable Product) and Scale bottlenecks in Minutes 15–45.
        </span>
      </div>

      <div className={s.grid2}>
        {APPROACH_PILLARS.map((t, i) => {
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

        {/* Synced animated mini 45-minute overview timeline */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          <svg
            className={s.svg}
            viewBox="0 0 680 108"
            role="img"
            aria-label="45-minute interview timeline showing 0-5 Scope, 5-15 Math and API, 15-35 High-Level Design and Deep Dive, and 35-45 Bottlenecks and Wrap"
          >
            {/* Base timeline rail */}
            <path d="M 90 54 L 590 54" stroke="#d6cfc4" strokeWidth="2.4" fill="none" />

            {/* Active half connector + animated pulse painted BEFORE cards */}
            {idx === 0 ? (
              <>
                <path d="M 90 54 L 254 54" stroke="#1e3568" strokeWidth="3" fill="none" />
                <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 90 54 L 254 54" />
                </circle>
              </>
            ) : (
              <>
                <path d="M 422 54 L 590 54" stroke="#4f3285" strokeWidth="3" fill="none" />
                <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 422 54 L 590 54" />
                </circle>
              </>
            )}

            {/* Block 1: 0-5 min */}
            <g opacity={idx === 0 ? 1 : 0.42}>
              <rect
                x="16"
                y="20"
                width="148"
                height="68"
                rx="12"
                fill="#dfebf9"
                stroke={idx === 0 ? "#1e3568" : "#9bbbe8"}
                strokeWidth={idx === 0 ? "2" : "1.4"}
              />
              <text x="90" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">0–5 min</text>
              <text x="90" y="59" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Scope &amp; Goals</text>
              <text x="90" y="75" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">3 features + SLA</text>
            </g>

            {/* Block 2: 5-15 min */}
            <g opacity={idx === 0 ? 1 : 0.42}>
              <rect
                x="180"
                y="20"
                width="148"
                height="68"
                rx="12"
                fill="#fff3d6"
                stroke={idx === 0 ? "#6b4910" : "#e2c179"}
                strokeWidth={idx === 0 ? "2" : "1.4"}
              />
              <text x="254" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">5–15 min</text>
              <text x="254" y="59" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Math &amp; API</text>
              <text x="254" y="75" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">QPS + endpoints</text>
            </g>

            {/* Block 3: 15-35 min */}
            <g opacity={idx === 1 ? 1 : 0.42}>
              <rect
                x="344"
                y="20"
                width="156"
                height="68"
                rx="12"
                fill="#f2eaf9"
                stroke={idx === 1 ? "#4f3285" : "#c5afe8"}
                strokeWidth={idx === 1 ? "2" : "1.4"}
              />
              <text x="422" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">15–35 min</text>
              <text x="422" y="59" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">HLD &amp; Deep Dive</text>
              <text x="422" y="75" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">MVP + 2 bottlenecks</text>
            </g>

            {/* Block 4: 35-45 min */}
            <g opacity={idx === 1 ? 1 : 0.42}>
              <rect
                x="516"
                y="20"
                width="148"
                height="68"
                rx="12"
                fill="#e2f2d7"
                stroke={idx === 1 ? "#244019" : "#9ec57f"}
                strokeWidth={idx === 1 ? "2" : "1.4"}
              />
              <text x="590" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">35–45 min</text>
              <text x="590" y="59" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Wrap &amp; Risks</text>
              <text x="590" y="75" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">SPOFs + metrics</text>
            </g>
          </svg>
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
 * 2. STEP 2 — 45-MINUTE TIME-BLOCK PLAYBOOK (moments: 7)
 * ========================================================================== */

const MINUTE_PHASES = [
  { key: "scope", mins: "0–5m", label: "Scope", x: 18, w: 88, cx: 62, fill: "#dfebf9", stroke: "#1e3568" },
  { key: "math", mins: "5–10m", label: "Math", x: 112, w: 88, cx: 156, fill: "#fff3d6", stroke: "#6b4910" },
  { key: "api", mins: "10–15m", label: "API", x: 206, w: 88, cx: 250, fill: "#fde9ef", stroke: "#7b2541" },
  { key: "hld", mins: "15–30m", label: "HLD", x: 300, w: 138, cx: 369, fill: "#f2eaf9", stroke: "#4f3285" },
  { key: "deep", mins: "30–40m", label: "Deep Dive", x: 444, w: 122, cx: 505, fill: "#fce0dc", stroke: "#a8402f" },
  { key: "wrap", mins: "40–45m", label: "Wrap", x: 572, w: 90, cx: 617, fill: "#e2f2d7", stroke: "#244019" },
] as const;

const MINUTE_STEPS = [
  {
    pill: "1 · What",
    state: "6-phase 45m map",
    tone: "info" as const,
    badge: "45-Min Map",
    badgeTone: "client" as const,
    title: "45-Minute Time-Block Bar: Scope → Wrap",
    note: "A 45-minute System Design round is a timed relay: Scope (0–5m) → Math (5–10m) → API (10–15m) → High-Level Design / HLD (15–30m) → Deep Dive (30–40m) → Wrap (40–45m). Each block produces one concrete artifact on the board.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Min 0–5",
    state: "Lock 3 features",
    tone: "info" as const,
    badge: "Min 0–5 · Scope",
    badgeTone: "client" as const,
    title: "Minutes 0–5: Functional & Non-Functional Scope",
    note: "Ask 4–5 sharp clarifying questions to cut a huge vague prompt down to 3 core features, user scale, read/write ratio, and SLA (Service Level Agreement) targets like latency under 200 ms (milliseconds) and 99.99% availability.",
    anchor: { x: 62, y: 18 },
  },
  {
    pill: "3 · Min 5–10",
    state: "QPS & storage",
    tone: "warn" as const,
    badge: "Min 5–10 · Math",
    badgeTone: "warn" as const,
    title: "Minutes 5–10: Back-of-the-Envelope Sizing",
    note: "Spend 3–5 minutes estimating DAU (Daily Active Users), average and peak QPS (Queries Per Second), 5-year storage in TB (Terabytes), and 20% hot-data cache RAM (Random Access Memory). Round aggressively so math never stalls.",
    anchor: { x: 156, y: 18 },
  },
  {
    pill: "4 · Min 10–15",
    state: "API & data model",
    tone: "db" as const,
    badge: "Min 10–15 · API",
    badgeTone: "cache" as const,
    title: "Minutes 10–15: API Contract & Core Tables",
    note: "Define 2–3 crisp REST (Representational State Transfer) or RPC (Remote Procedure Call) endpoints with request/response fields and pick your primary Database (DB) tables plus keys before drawing servers.",
    anchor: { x: 250, y: 18 },
  },
  {
    pill: "5 · Min 15–30",
    state: "MVP → Scaled HLD",
    tone: "db" as const,
    badge: "Min 15–30 · HLD",
    badgeTone: "db" as const,
    title: "Minutes 15–30: High-Level Design (HLD)",
    note: "Draw a clean MVP (Minimum Viable Product) first: Client → LB (Load Balancer) → Stateless API → Cache & DB (Database). Walk through 1 write request and 1 read request out loud so the interviewer can verify correctness.",
    anchor: { x: 369, y: 18 },
  },
  {
    pill: "6 · Min 30–40",
    state: "2 real bottlenecks",
    tone: "bad" as const,
    badge: "Min 30–40 · Deep Dive",
    badgeTone: "bad" as const,
    title: "Minutes 30–40: Deep-Dive 2 Bottlenecks",
    note: "Zoom into the 2 hardest scaling points — for example sharding a hot partition, async queues for spike buffering, or cache invalidation. Always state the trade-off of every component you introduce.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "7 · Min 40–45",
    state: "SPOFs & metrics",
    tone: "ok" as const,
    badge: "Min 40–45 · Wrap",
    badgeTone: "server" as const,
    title: "Minutes 40–45: Failure Modes, Metrics & Wrap",
    note: "Finish like a production owner: eliminate SPOFs (Single Points of Failure), call out P99 (99th Percentile) latency, error-rate alerts, multi-region failover, and one future improvement you would tackle next.",
    anchor: { x: 617, y: 18 },
  },
] as const;

export function ApproachMinutesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), MINUTE_STEPS.length - 1);
  const step = MINUTE_STEPS[idx];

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
          Divide your 45-minute whiteboard into 6 crisp time blocks — Scope → Math → API (Application Programming Interface) → HLD (High-Level Design) → Deep Dive → Wrap — so you never run out of time before scaling.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.badge}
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
              aria-label="45-minute horizontal time-block bar highlighting the active interview phase and its concrete whiteboard outputs"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Top 45-Minute Horizontal Time-Block Bar (always visible & clickable) */}
              {MINUTE_PHASES.map((p, pi) => {
                const isAll = idx === 0;
                const isActive = idx === pi + 1;
                const isDone = idx > pi + 1;
                return (
                  <g
                    key={p.key}
                    opacity={isAll || isActive ? 1 : isDone ? 0.68 : 0.38}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(pi + 1)}
                  >
                    <rect
                      x={p.x}
                      y="18"
                      width={p.w}
                      height="54"
                      rx="11"
                      fill={p.fill}
                      stroke={isActive ? "#2a2622" : p.stroke}
                      strokeWidth={isActive ? "2.4" : "1.5"}
                    />
                    <text x={p.cx} y="40" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={p.stroke}>
                      {p.mins}
                    </text>
                    <text x={p.cx} y="57" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                      {p.label}
                    </text>
                  </g>
                );
              })}

              {/* Progress arrow line connecting bar to lower concrete-output panel */}
              {idx > 0 && (
                <>
                  <path
                    d={`M ${MINUTE_PHASES[idx - 1].cx} 72 L ${MINUTE_PHASES[idx - 1].cx} 92`}
                    stroke="#2a2622"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                    fill="none"
                  />
                  <circle r="3.6" fill={MINUTE_PHASES[idx - 1].stroke} stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion
                      dur="1.2s"
                      repeatCount="indefinite"
                      path={`M ${MINUTE_PHASES[idx - 1].cx} 72 L ${MINUTE_PHASES[idx - 1].cx} 92`}
                    />
                  </circle>
                </>
              )}

              {/* STEP 1 (idx=0): FULL 6-PHASE OUTPUT OVERVIEW */}
              {idx === 0 && (
                <>
                  <path d="M 54 114 L 626 114" stroke="#cdbfab" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="3.6s" repeatCount="indefinite" path="M 54 114 L 626 114" />
                  </circle>

                  <rect x="18" y="96" width="644" height="156" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="34" y="119" fontSize="11.5" fontWeight="800" fill="#2a2622">
                    Concrete Output of Each Time Block (Click any block above to zoom in)
                  </text>

                  {[
                    { x: 32, y: 132, tag: "0–5m · Scope", out: "3 core features + SLA", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 238, y: 132, tag: "5–10m · Math", out: "QPS, TB & RAM cache", fill: "#fff3d6", stroke: "#6b4910" },
                    { x: 444, y: 132, tag: "10–15m · API", out: "3 endpoints + DB schema", fill: "#fde9ef", stroke: "#7b2541" },
                    { x: 32, y: 190, tag: "15–30m · HLD", out: "MVP box flow → scale", fill: "#f2eaf9", stroke: "#4f3285" },
                    { x: 238, y: 190, tag: "30–40m · Deep", out: "2 bottleneck deep dives", fill: "#fce0dc", stroke: "#a8402f" },
                    { x: 444, y: 190, tag: "40–45m · Wrap", out: "SPOFs, P99 & trade-offs", fill: "#e2f2d7", stroke: "#244019" },
                  ].map((c) => (
                    <g key={c.tag}>
                      <rect x={c.x} y={c.y} width="198" height="48" rx="10" fill={c.fill} stroke={c.stroke} strokeWidth="1.4" />
                      <text x={c.x + 12} y={c.y + 20} fontSize="10.2" fontWeight="800" fill={c.stroke}>{c.tag}</text>
                      <text x={c.x + 12} y={c.y + 37} fontSize="9.6" fontWeight="700" fill="#2a2622">{c.out}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2 (idx=1): MIN 0-5 SCOPE */}
              {idx === 1 && (
                <>
                  <rect x="18" y="92" width="314" height="160" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="12" fontWeight="800" fill="#1e3568">Functional Requirements (What it does)</text>
                  <rect x="34" y="130" width="282" height="32" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="46" y="150" fontSize="10" fontWeight="700" fill="#2a2622">1. Pick top 3 user actions (e.g., Post, Feed, Like)</text>
                  <rect x="34" y="168" width="282" height="32" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="46" y="188" fontSize="10" fontWeight="700" fill="#2a2622">2. Ask who uses it: mobile, web, or global users?</text>
                  <rect x="34" y="206" width="282" height="32" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="46" y="226" fontSize="10" fontWeight="700" fill="#2a2622">3. Explicitly mark Out of Scope (e.g., Ads, Billing)</text>

                  <rect x="348" y="92" width="314" height="160" rx="14" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.8" />
                  <text x="366" y="118" fontSize="12" fontWeight="800" fill="#6b4910">Non-Functional Goals (How well)</text>
                  <rect x="364" y="130" width="282" height="32" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                  <text x="376" y="150" fontSize="10" fontWeight="700" fill="#2a2622">Latency target: P99 read &lt; 200 ms</text>
                  <rect x="364" y="168" width="282" height="32" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                  <text x="376" y="188" fontSize="10" fontWeight="700" fill="#2a2622">Consistency vs Availability (Strong vs Eventual)</text>
                  <rect x="364" y="206" width="282" height="32" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                  <text x="376" y="226" fontSize="10" fontWeight="700" fill="#2a2622">Read-heavy (100:1) or Write-heavy (1:1)?</text>
                </>
              )}

              {/* STEP 3 (idx=2): MIN 5-10 MATH */}
              {idx === 2 && (
                <>
                  <rect x="18" y="92" width="644" height="160" rx="14" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="12" fontWeight="800" fill="#6b4910">
                    3-Minute Sizing Sheet (Proves Whether You Need Shards, Cache, or CDN)
                  </text>
                  {[
                    { x: 34, title: "Traffic (QPS)", line1: "10M DAU × 10 reads", line2: "÷ 100k s = 1,000 QPS", line3: "Peak (3×) = 3,000 QPS", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 242, title: "5-Year Storage", line1: "10M writes/day × 1 KB", line2: "= 10 GB/day × 365", line3: "× 5 yrs ≈ 18 TB total", fill: "#f2eaf9", stroke: "#4f3285" },
                    { x: 450, title: "Cache RAM (20%)", line1: "Daily reads = 100 GB", line2: "80/20 hot rule × 0.20", line3: "≈ 20 GB Redis RAM ✓", fill: "#e2f2d7", stroke: "#244019" },
                  ].map((b) => (
                    <g key={b.title}>
                      <rect x={b.x} y="132" width="194" height="104" rx="11" fill="#fff" stroke={b.stroke} strokeWidth="1.5" />
                      <rect x={b.x + 10} y="142" width="174" height="22" rx="8" fill={b.fill} />
                      <text x={b.x + 97} y="157" textAnchor="middle" fontSize="10.2" fontWeight="800" fill={b.stroke}>{b.title}</text>
                      <text x={b.x + 14} y="182" fontSize="9.6" fontWeight="700" fill="#4f473f">{b.line1}</text>
                      <text x={b.x + 14} y="200" fontSize="9.6" fontWeight="700" fill="#4f473f">{b.line2}</text>
                      <text x={b.x + 14} y="220" fontSize="10" fontWeight="800" fill="#2a2622">{b.line3}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4 (idx=3): MIN 10-15 API & DATA MODEL */}
              {idx === 3 && (
                <>
                  <rect x="18" y="92" width="336" height="160" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="11.8" fontWeight="800" fill="#7b2541">API Contract (Write &amp; Read Endpoints)</text>
                  <rect x="34" y="130" width="304" height="50" rx="10" fill="#fff" stroke="#e3a8bc" strokeWidth="1.3" />
                  <text x="46" y="149" fontSize="10.2" fontWeight="800" fill="#7b2541">POST /v1/items  (Create · Idempotency-Key)</text>
                  <text x="46" y="167" fontSize="9.4" fontWeight="600" fill="#4f473f">Body: userId, payload → Returns: 201 + itemId</text>
                  <rect x="34" y="188" width="304" height="50" rx="10" fill="#fff" stroke="#e3a8bc" strokeWidth="1.3" />
                  <text x="46" y="207" fontSize="10.2" fontWeight="800" fill="#1e3568">GET /v1/feed?cursor=abc&amp;limit=20</text>
                  <text x="46" y="225" fontSize="9.4" fontWeight="600" fill="#4f473f">Cursor pagination avoids slow OFFSET scans!</text>

                  <rect x="368" y="92" width="294" height="160" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="386" y="118" fontSize="11.8" fontWeight="800" fill="#4f3285">Core Data Model (Schema)</text>
                  <rect x="384" y="130" width="262" height="50" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="396" y="149" fontSize="10.2" fontWeight="800" fill="#4f3285">Table: items (PK: item_id)</text>
                  <text x="396" y="167" fontSize="9.4" fontWeight="600" fill="#4f473f">user_id, created_at, content_url, status</text>
                  <rect x="384" y="188" width="262" height="50" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="396" y="207" fontSize="10.2" fontWeight="800" fill="#244019">Storage pick: SQL vs NoSQL + Blob</text>
                  <text x="396" y="225" fontSize="9.4" fontWeight="600" fill="#4f473f">State WHY: ACID joins vs high-write KV</text>
                </>
              )}

              {/* STEP 5 (idx=4): MIN 15-30 HLD */}
              {idx === 4 && (
                <>
                  <rect x="18" y="92" width="644" height="160" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="11.8" fontWeight="800" fill="#4f3285">
                    Draw Working MVP End-to-End First (Trace 1 Write + 1 Read)
                  </text>

                  {/* Flow wires + animated packet */}
                  <path d="M 122 172 L 166 172 M 266 172 L 310 172 M 418 154 L 468 154 M 418 192 L 468 192" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2s" repeatCount="indefinite" path="M 122 172 L 310 172" />
                  </circle>

                  {/* Boxes */}
                  <rect x="34" y="144" width="88" height="56" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="78" y="169" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">Client</text>
                  <text x="78" y="185" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Web / App</text>

                  <rect x="166" y="144" width="100" height="56" rx="11" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.6" />
                  <text x="216" y="169" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6b4910">Load Balancer</text>
                  <text x="216" y="185" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">TLS + Routing</text>

                  <rect x="310" y="144" width="108" height="56" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="364" y="169" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#4f3285">API Servers</text>
                  <text x="364" y="185" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Stateless Pool</text>

                  <rect x="468" y="130" width="176" height="40" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="556" y="154" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Redis Cache (Hot Reads)</text>

                  <rect x="468" y="176" width="176" height="40" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="556" y="200" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Primary DB + Read Replicas</text>

                  <text x="340" y="238" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Check-in prompt: &ldquo;Does this baseline cover our core path before we scale bottlenecks?&rdquo;
                  </text>
                </>
              )}

              {/* STEP 6 (idx=5): MIN 30-40 DEEP DIVE */}
              {idx === 5 && (
                <>
                  <rect x="18" y="92" width="314" height="160" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="11.8" fontWeight="800" fill="#7c271b">Deep Dive #1: Scale Bottleneck</text>
                  <rect x="34" y="130" width="282" height="48" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="46" y="149" fontSize="10" fontWeight="800" fill="#2a2622">Spot the hotspot from your math:</text>
                  <text x="46" y="166" fontSize="9.3" fontWeight="600" fill="#4f473f">Celebrity fan-out · Hot shard key · Burst writes</text>
                  <rect x="34" y="186" width="282" height="50" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="46" y="206" fontSize="10" fontWeight="800" fill="#244019">Compare 2 options + pick 1:</text>
                  <text x="46" y="223" fontSize="9.3" fontWeight="700" fill="#2a2622">e.g., Hybrid push/pull or Kafka async workers</text>

                  <rect x="348" y="92" width="314" height="160" rx="14" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.8" />
                  <text x="366" y="118" fontSize="11.8" fontWeight="800" fill="#6b4910">Deep Dive #2: Data &amp; Reliability</text>
                  <rect x="364" y="130" width="282" height="48" rx="10" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                  <text x="376" y="149" fontSize="10" fontWeight="800" fill="#2a2622">Prevent duplicates &amp; stale reads:</text>
                  <text x="376" y="166" fontSize="9.3" fontWeight="600" fill="#4f473f">Idempotency keys · Cache TTL · Quorum reads</text>
                  <rect x="364" y="186" width="282" height="50" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="376" y="206" fontSize="10" fontWeight="800" fill="#1e3568">Name the exact trade-off:</text>
                  <text x="376" y="223" fontSize="9.3" fontWeight="700" fill="#2a2622">Lower P99 latency in exchange for ~2s lag</text>
                </>
              )}

              {/* STEP 7 (idx=6): MIN 40-45 WRAP */}
              {idx === 6 && (
                <>
                  <rect x="18" y="92" width="644" height="160" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="36" y="118" fontSize="11.8" fontWeight="800" fill="#244019">
                    Final 5-Minute Production Checklist (Closes the Round Like a Senior Engineer)
                  </text>
                  {[
                    { x: 34, tag: "1 · Remove SPOFs", body: "Active-active LB, multi-AZ DB failover, redundant cache", fill: "#fff" },
                    { x: 242, tag: "2 · Observability", body: "Track P99 latency, 5xx rate, queue lag, cache hit ratio", fill: "#fff" },
                    { x: 450, tag: "3 · Graceful Degrade", body: "Rate limits, circuit breakers, serve cached fallback", fill: "#fff" },
                  ].map((c) => (
                    <g key={c.tag}>
                      <rect x={c.x} y="132" width="194" height="74" rx="11" fill={c.fill} stroke="#244019" strokeWidth="1.4" />
                      <text x={c.x + 12} y="154" fontSize="10.4" fontWeight="800" fill="#244019">{c.tag}</text>
                      <text x={c.x + 12} y="173" fontSize="9.1" fontWeight="600" fill="#4f473f">{c.body.slice(0, 29)}</text>
                      <text x={c.x + 12} y="188" fontSize="9.1" fontWeight="600" fill="#4f473f">{c.body.slice(29).trim()}</text>
                    </g>
                  ))}
                  <rect x="34" y="216" width="610" height="24" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="339" y="232" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    Closing line: &ldquo;With extra time, I would add multi-region read replicas and chaos failover drills.&rdquo;
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="45-minute timeline steps">
                {MINUTE_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Math</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />API</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HLD</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Deep Dive</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Wrap</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {MINUTE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — BACK-OF-THE-ENVELOPE SIZING CHEAT-SHEET (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Why Math",
    state: "Guides architecture",
    tone: "info" as const,
    badge: "Why Size?",
    badgeTone: "client" as const,
    title: "Why Back-of-the-Envelope Math Matters",
    note: "Sizing math is NOT an arithmetic exam — it tells you whether 1 PostgreSQL box handles the load (500 QPS — Queries Per Second) or whether you truly need sharding, a Redis cache, and a CDN (Content Delivery Network).",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "2 · QPS Formula",
    state: "86,400 ≈ 100k s/day",
    tone: "warn" as const,
    badge: "QPS Math",
    badgeTone: "warn" as const,
    title: "QPS (Queries Per Second) & Peak Multiplier",
    note: "Memorize 1 day = 86,400 seconds ≈ 100,000 (100k) seconds. Divide daily requests by 100k for Average QPS, then multiply by 2×–3× for Peak QPS so your servers survive evening traffic spikes.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "3 · Storage",
    state: "2.6M s/month",
    tone: "db" as const,
    badge: "Storage Math",
    badgeTone: "db" as const,
    title: "5-Year Storage & Unit Ladder (KB → PB)",
    note: "Multiply daily writes × average payload size × 365 × 5 years (or use 1 month ≈ 2.6M seconds). Text rows take GB–TB in a database; photos and videos quickly reach PB (Petabytes) and belong in Object Storage like S3.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · 80/20 Cache",
    state: "20% hot = 80% reads",
    tone: "ok" as const,
    badge: "Cache Sizing",
    badgeTone: "server" as const,
    title: "80/20 Cache Rule: Size Hot RAM",
    note: "By the Pareto 80/20 rule, ~20% of hot keys serve ~80% of daily reads. Multiply daily read data volume by 0.20 to size your Redis RAM (Random Access Memory) cluster and set a sensible TTL (Time To Live).",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "5 · Latencies",
    state: "100ns vs 100us vs 120ms",
    tone: "bad" as const,
    badge: "Speed Ladder",
    badgeTone: "bad" as const,
    title: "Latency Numbers Every Engineer Knows",
    note: "RAM (Random Access Memory) takes ~100 ns (nanoseconds), SSD (Solid State Drive) takes ~100 us (microseconds — 1,000× slower), same-datacenter network takes ~0.5 ms (milliseconds), and crossing an ocean takes ~120 ms.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Round Easy",
    state: "1–2 sig digits",
    tone: "warn" as const,
    badge: "Mental Shortcuts",
    badgeTone: "warn" as const,
    title: "Rounding Cheat-Sheet (Never Stall on Arithmetic)",
    note: "Interviewers care about the right order of magnitude (10 TB vs 10 PB), not exact decimals. Round 86,400 → 100k, 365 → 400 (or 30 days = 2.6M s), and convert powers of 10 cleanly: 10^3 KB, 10^6 MB, 10^9 GB, 10^12 TB.",
    anchor: { x: 340, y: 20 },
  },
] as const;

export function ApproachSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SIZING_STEPS.length - 1);
  const step = SIZING_STEPS[idx];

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
          Master 5 tiny cheat-sheet numbers — 86,400 ≈ 100k s/day, 2.6M s/month, 20% hot = 80% reads, and RAM ~100ns vs SSD ~100us vs Ocean ~120ms — to size any system in under 3 minutes.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.badge}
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
            <svg
              className={s.svg}
              viewBox="0 0 680 264"
              role="img"
              aria-label="Back-of-the-envelope math cheat-sheet cards covering QPS, Storage, 80/20 Cache, Latency numbers, and Easy Rounding"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHY MATH */}
              {idx === 0 && (
                <>
                  <path d="M 196 132 L 246 132 M 434 132 L 484 132" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path="M 196 132 L 484 132" />
                  </circle>

                  <rect x="20" y="48" width="176" height="168" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="108" y="80" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Vague Prompt</text>
                  <text x="108" y="106" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">&ldquo;Design URL Shortener&rdquo;</text>
                  <rect x="34" y="124" width="148" height="74" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="108" y="148" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">100 QPS or 100k QPS?</text>
                  <text x="108" y="168" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">10 GB or 100 TB?</text>
                  <text x="108" y="186" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Guessing = Wrong DB!</text>

                  <rect x="246" y="34" width="188" height="196" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
                  <text x="340" y="66" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">3-Min Sizing Math</text>
                  <rect x="262" y="82" width="156" height="36" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                  <text x="340" y="104" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">1. Avg &amp; Peak QPS</text>
                  <rect x="262" y="126" width="156" height="36" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                  <text x="340" y="148" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">2. 5-Year Storage</text>
                  <rect x="262" y="170" width="156" height="36" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                  <text x="340" y="192" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">3. 20% Hot Cache RAM</text>

                  <rect x="484" y="48" width="176" height="168" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="572" y="80" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Concrete Design ✓</text>
                  <rect x="498" y="96" width="148" height="32" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="572" y="116" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">1 DB vs Sharded DB</text>
                  <rect x="498" y="136" width="148" height="32" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="572" y="156" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Exact Redis RAM Size</text>
                  <rect x="498" y="176" width="148" height="32" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="572" y="196" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">CDN for Heavy Media</text>
                </>
              )}

              {/* STEP 2: QPS FORMULA */}
              {idx === 1 && (
                <>
                  <rect x="20" y="20" width="640" height="50" rx="12" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.8" />
                  <text x="340" y="42" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">
                    Golden Shortcut: 86,400 seconds/day ≈ 100,000 (100k) s/day
                  </text>
                  <text x="340" y="60" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Just drop 5 zeros from daily requests to get Average QPS (Queries Per Second)!
                  </text>

                  {/* Pipeline wires + animated dot */}
                  <path d="M 192 146 L 236 146 M 424 146 L 468 146" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path="M 192 146 L 468 146" />
                  </circle>

                  <rect x="20" y="92" width="172" height="108" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="106" y="118" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1 · Daily Volume</text>
                  <text x="106" y="142" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">10M DAU × 5 reqs</text>
                  <rect x="36" y="156" width="140" height="28" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="106" y="174" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">= 50,000,000 / day</text>

                  <rect x="236" y="92" width="188" height="108" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="330" y="118" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">2 · Average QPS</text>
                  <text x="330" y="142" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">50,000,000 ÷ 100,000</text>
                  <rect x="256" y="156" width="148" height="28" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="330" y="174" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">= 500 Avg QPS</text>

                  <rect x="468" y="92" width="192" height="108" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="564" y="118" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">3 · Peak QPS (3×)</text>
                  <text x="564" y="142" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">500 Avg QPS × 3</text>
                  <rect x="486" y="156" width="156" height="28" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="564" y="174" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">= 1,500 Peak QPS ✓</text>

                  <rect x="116" y="216" width="448" height="32" rx="10" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="236" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                    Always separate Read QPS from Write QPS — e.g., 100:1 read-heavy means cache wins!
                  </text>
                </>
              )}

              {/* STEP 3: STORAGE */}
              {idx === 2 && (
                <>
                  <rect x="20" y="20" width="640" height="50" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="340" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">
                    Month Anchor: 30 days ≈ 2.6M s/month  ·  Year Anchor: 365 days ≈ 30M s/year
                  </text>
                  <text x="340" y="60" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Formula: Writes/day × Avg Payload Size × 365 days × 5 years = Total 5-Year Storage
                  </text>

                  {/* Left: Text vs Media example */}
                  <rect x="20" y="84" width="320" height="164" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="38" y="110" fontSize="11.4" fontWeight="800" fill="#1e3568">Worked Example (10M Writes/Day)</text>
                  <rect x="36" y="122" width="288" height="52" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="48" y="142" fontSize="10" fontWeight="800" fill="#1e3568">Text Row (1 KB each) → Database</text>
                  <text x="48" y="160" fontSize="9.4" fontWeight="700" fill="#4f473f">10M × 1 KB = 10 GB/day → 5 yrs ≈ 18 TB</text>
                  <rect x="36" y="182" width="288" height="52" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="48" y="202" fontSize="10" fontWeight="800" fill="#6b4910">Photo (500 KB each) → Object Storage (S3)</text>
                  <text x="48" y="220" fontSize="9.4" fontWeight="700" fill="#4f473f">10M × 500 KB = 5 TB/day → 5 yrs ≈ 9 PB!</text>

                  {/* Right: Byte Ladder */}
                  <rect x="356" y="84" width="304" height="164" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="374" y="110" fontSize="11.4" fontWeight="800" fill="#2a2622">Data Size Ladder (× 1,000 each step)</text>
                  {[
                    { y: 120, unit: "1 KB", pow: "10^3 bytes", ex: "1 JSON row / tweet", fill: "#e2f2d7" },
                    { y: 145, unit: "1 MB", pow: "10^6 bytes", ex: "1 high-res photo", fill: "#dfebf9" },
                    { y: 170, unit: "1 GB", pow: "10^9 bytes", ex: "1M text rows", fill: "#fff3d6" },
                    { y: 195, unit: "1 TB", pow: "10^12 bytes", ex: "1 single SSD server", fill: "#f2eaf9" },
                    { y: 220, unit: "1 PB", pow: "10^15 bytes", ex: "1,000 TB (S3 / HDFS)", fill: "#fce0dc" },
                  ].map((r) => (
                    <g key={r.unit}>
                      <rect x="372" y={r.y} width="272" height="21" rx="6" fill={r.fill} stroke="#d6cfc4" strokeWidth="1" />
                      <text x="382" y={r.y + 14} fontSize="9.4" fontWeight="800" fill="#2a2622">{r.unit}</text>
                      <text x="430" y={r.y + 14} fontSize="9" fontWeight="700" fill="#4f473f">{r.pow}</text>
                      <text x="514" y={r.y + 14} fontSize="9" fontWeight="700" fill="#2a2622">{r.ex}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: 80/20 CACHE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="20" width="640" height="104" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="38" y="46" fontSize="12" fontWeight="800" fill="#244019">
                    Pareto 80/20 Rule: 20% Hot Data Generates 80% of All Reads
                  </text>
                  {/* Visual 20% / 80% split bar */}
                  <rect x="38" y="60" width="136" height="44" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="106" y="79" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6b4910">20% Hot Keys</text>
                  <text x="106" y="95" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">80% of reads ✓</text>

                  <rect x="182" y="60" width="460" height="44" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="412" y="79" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#5b534a">80% Cold Long-Tail Data (Stays on Disk / Database)</text>
                  <text x="412" y="95" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#6f665c">Only 20% of reads — no need to waste expensive RAM here</text>

                  {/* Cache sizing formula card */}
                  <rect x="20" y="138" width="314" height="110" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="38" y="164" fontSize="11.4" fontWeight="800" fill="#1e3568">Cache RAM Sizing Formula</text>
                  <text x="38" y="186" fontSize="10" fontWeight="800" fill="#2a2622">Daily Read Data = 100M reads × 1 KB = 100 GB</text>
                  <text x="38" y="206" fontSize="10" fontWeight="800" fill="#244019">Cache RAM = 20% × 100 GB = 20 GB Redis ✓</text>
                  <text x="38" y="228" fontSize="9.2" fontWeight="700" fill="#4f473f">Fits easily on 1–2 standard 32 GB RAM cache nodes!</text>

                  <rect x="346" y="138" width="314" height="110" rx="14" fill="#fff3d6" stroke="#6b4910" strokeWidth="1.7" />
                  <text x="364" y="164" fontSize="11.4" fontWeight="800" fill="#6b4910">Eviction &amp; Freshness Policy</text>
                  <text x="364" y="186" fontSize="9.8" fontWeight="700" fill="#2a2622">• Policy: LRU (Least Recently Used) evicts cold keys</text>
                  <text x="364" y="206" fontSize="9.8" fontWeight="700" fill="#2a2622">• TTL (Time To Live): 5–60 min bounds staleness</text>
                  <text x="364" y="226" fontSize="9.8" fontWeight="700" fill="#2a2622">• Replicate primary cache to survive node reboot</text>
                </>
              )}

              {/* STEP 5: LATENCIES */}
              {idx === 4 && (
                <>
                  <rect x="20" y="20" width="640" height="228" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="38" y="46" fontSize="11.8" fontWeight="800" fill="#2a2622">
                    Latency Numbers Every Engineer Knows (RAM ~100ns vs SSD ~100us vs Ocean ~120ms)
                  </text>

                  {[
                    { y: 62, label: "RAM (Main Memory)", time: "~100 ns", w: 56, note: "Redis / in-process cache", fill: "#e2f2d7", stroke: "#244019" },
                    { y: 106, label: "SSD (NVMe Random Read)", time: "~100 us", w: 150, note: "1,000× slower than RAM", fill: "#dfebf9", stroke: "#1e3568" },
                    { y: 150, label: "Same-DC Network Hop", time: "~0.5 ms", w: 245, note: "API → DB in same zone", fill: "#fff3d6", stroke: "#6b4910" },
                    { y: 194, label: "Cross-Ocean Packet (US↔EU)", time: "~120 ms", w: 396, note: "Why CDN & local replicas win!", fill: "#fce0dc", stroke: "#a8402f" },
                  ].map((bar) => (
                    <g key={bar.label}>
                      <text x="38" y={bar.y + 15} fontSize="10.2" fontWeight="800" fill="#2a2622">{bar.label}</text>
                      <text x="38" y={bar.y + 30} fontSize="9" fontWeight="700" fill="#6f665c">{bar.note}</text>
                      <rect x="224" y={bar.y + 2} width={bar.w} height="28" rx="8" fill={bar.fill} stroke={bar.stroke} strokeWidth="1.6" />
                      <text x={224 + bar.w + 8} y={bar.y + 20} fontSize="10.4" fontWeight="800" fill={bar.stroke}>{bar.time}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 6: ROUND EASY */}
              {idx === 5 && (
                <>
                  {[
                    {
                      x: 20, y: 20, w: 312, h: 106, fill: "#dfebf9", stroke: "#1e3568",
                      title: "1 · Time Shortcuts",
                      l1: "1 day = 86,400 s → round to 100,000 (100k)",
                      l2: "1 month = 30 days → 2.6M seconds",
                      l3: "1 year = 365 days → ~30M seconds (or 400d)",
                    },
                    {
                      x: 348, y: 20, w: 312, h: 106, fill: "#fff3d6", stroke: "#6b4910",
                      title: "2 · Powers of 10 (Skip 1024)",
                      l1: "Thousand (K) = 10^3   ·   Million (M) = 10^6",
                      l2: "Billion (G) = 10^9    ·   Trillion (T) = 10^12",
                      l3: "1M × 1 KB = 1 GB   ·   1B × 1 KB = 1 TB",
                    },
                    {
                      x: 20, y: 140, w: 312, h: 106, fill: "#e2f2d7", stroke: "#244019",
                      title: "3 · Server Ballparks",
                      l1: "1 Stateless API box ≈ 1,000–5,000 QPS",
                      l2: "1 Redis cache box ≈ 50k–100k QPS",
                      l3: "1 SQL Primary DB ≈ 1k–5k write QPS",
                    },
                    {
                      x: 348, y: 140, w: 312, h: 106, fill: "#f2eaf9", stroke: "#4f3285",
                      title: "4 · Narrate Your Rounding",
                      l1: "Say: &ldquo;I will round 86,400 to 100k for speed.&rdquo;",
                      l2: "Keep only 1–2 significant digits (18 TB → ~20 TB)",
                      l3: "Tie every number to a real box on the board!",
                    },
                  ].map((c) => (
                    <g key={c.title}>
                      <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="13" fill={c.fill} stroke={c.stroke} strokeWidth="1.7" />
                      <text x={c.x + 14} y={c.y + 24} fontSize="11.2" fontWeight="800" fill={c.stroke}>{c.title}</text>
                      <rect x={c.x + 12} y={c.y + 34} width={c.w - 24} height="60" rx="9" fill="#fff" stroke={c.stroke} strokeWidth="1" strokeOpacity="0.4" />
                      <text x={c.x + 22} y={c.y + 52} fontSize="9.3" fontWeight="700" fill="#2a2622">{c.l1.replace(/&ldquo;|&rdquo;/g, '"')}</text>
                      <text x={c.x + 22} y={c.y + 69} fontSize="9.3" fontWeight="700" fill="#4f473f">{c.l2}</text>
                      <text x={c.x + 22} y={c.y + 86} fontSize="9.3" fontWeight="800" fill={c.stroke}>{c.l3}</text>
                    </g>
                  ))}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing math cheat-sheet steps">
                {SIZING_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />100k s/day</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />2.6M s/month</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />80/20 Cache</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Latency Ladder</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SIZING_STEPS.map((st, i) => (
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
 * 4. STEP 4 — INTERVIEWER RUBRIC SIGNALS: 2x2 SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const SIGNAL_STEPS = [
  {
    pill: "1/4 · Requirements",
    short: "1/4 · Requirements",
    state: "Clarity & scope",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    x: 18,
    y: 18,
    anchor: { x: 175, y: 18 },
    strong: "Asks targeted scale, latency, and consistency questions; trims scope to 3 core features.",
    weak: "Starts drawing boxes immediately without confirming users, traffic, or out-of-scope items.",
    note: "Signal 1/4 — Requirements & Scope: Strong candidates drive ambiguity down in 5 minutes by separating Functional features from Non-Functional SLA (Service Level Agreement) targets before touching the whiteboard.",
  },
  {
    pill: "2/4 · High-Level Design",
    short: "2/4 · High-Level Design",
    state: "Clean MVP flow",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    x: 348,
    y: 18,
    anchor: { x: 505, y: 18 },
    strong: "Draws a clean end-to-end MVP (Minimum Viable Product) and traces 1 write + 1 read path.",
    weak: "Draws disconnected boxes with no API contract, no data flow arrows, or missing storage schema.",
    note: "Signal 2/4 — High-Level Design (HLD): Interviewers check whether your architecture actually works end-to-end. Always define clean API (Application Programming Interface) endpoints, tables, and a traceable happy path.",
  },
  {
    pill: "3/4 · Deep Dives",
    short: "3/4 · Deep Dives",
    state: "Real bottlenecks",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#6b4910",
    x: 18,
    y: 142,
    anchor: { x: 175, y: 252 },
    strong: "Proactively spots 2 real hotspots (sharding, hot keys, fan-out) and solves them step by step.",
    weak: "Waits for hints on every scaling problem or stays surface-level on database and cache design.",
    note: "Signal 3/4 — Deep Dives: Senior engineers proactively find the tightest bottleneck from their math (e.g., celebrity fan-out or hot shard keys) and go deep on data structures, partitioning, and failure recovery.",
  },
  {
    pill: "4/4 · Trade-Offs",
    short: "4/4 · Trade-Offs",
    state: "Why X over Y",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    x: 348,
    y: 142,
    anchor: { x: 505, y: 252 },
    strong: "Explains WHY each choice beats alternatives (SQL vs NoSQL, push vs pull, CP vs AP).",
    weak: "Picks trendy tools without naming downsides, operational cost, or failure modes.",
    note: "Signal 4/4 — Trade-Offs & Communication: There is no single perfect architecture. Explaining what you gain and what you sacrifice — plus thinking out loud as a collaborator — is what earns a Strong Hire.",
  },
] as const;

export function ApproachSignalsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
        <span className={s.goalTag}>Big picture</span>
        <span>
          See the exact 4-box scorecard your interviewer grades you on — Requirements, High-Level Design (HLD), Deep Dives, and Trade-Offs — synced live with each step.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Interviewer Rubric: 4 Hire Signals</span>
            <span className={s.stageBadge} data-tone={step.tone === "ok" ? "server" : step.tone === "info" ? "client" : step.tone}>
              {step.pill}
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
        <div className={s.pillRowSingle} role="group" aria-label="Interviewer signal rubric strip">
          {SIGNAL_STEPS.map((st, i) => (
            <button
              key={st.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {st.short}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 270"
              role="img"
              aria-label="2 by 2 spotlight grid showing the 4 interviewer evaluation signals: Requirements, High-Level Design, Deep Dives, and Trade-Offs"
            >
              {/* Top-rim / Bottom-rim PanelLink anchor (zero overlap!) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {SIGNAL_STEPS.map((card, ci) => {
                const active = idx === ci;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.48}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(ci)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="314"
                      height="110"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.5"}
                    />
                    <text x={card.x + 14} y={card.y + 24} fontSize="11.6" fontWeight="800" fill={card.stroke}>
                      {card.pill}
                    </text>
                    {active && (
                      <>
                        <rect x={card.x + 230} y={card.y + 9} width="72" height="20" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                        <text x={card.x + 266} y={card.y + 22} textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#2a2622">
                          ACTIVE ✓
                        </text>
                      </>
                    )}

                    {/* Strong signal line */}
                    <rect x={card.x + 12} y={card.y + 34} width="290" height="32" rx="8" fill="#fff" stroke="#9ec57f" strokeWidth="1.1" />
                    <text x={card.x + 20} y={card.y + 48} fontSize="8.8" fontWeight="800" fill="#244019">✓ Strong:</text>
                    <text x={card.x + 68} y={card.y + 48} fontSize="8.7" fontWeight="700" fill="#2a2622">
                      {card.strong.slice(0, 44)}
                    </text>
                    <text x={card.x + 20} y={card.y + 60} fontSize="8.7" fontWeight="700" fill="#2a2622">
                      {card.strong.slice(44).trim()}
                    </text>

                    {/* Weak signal line */}
                    <rect x={card.x + 12} y={card.y + 71} width="290" height="30" rx="8" fill="#fdf3f1" stroke="#e09a8e" strokeWidth="1.1" />
                    <text x={card.x + 20} y={card.y + 84} fontSize="8.8" fontWeight="800" fill="#a8402f">✕ Red flag:</text>
                    <text x={card.x + 76} y={card.y + 84} fontSize="8.6" fontWeight="600" fill="#7c271b">
                      {card.weak.slice(0, 42)}
                    </text>
                    <text x={card.x + 20} y={card.y + 95} fontSize="8.6" fontWeight="600" fill="#7c271b">
                      {card.weak.slice(42).trim()}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />1/4 Requirements</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />2/4 HLD</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />3/4 Deep Dives</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />4/4 Trade-Offs</span>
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
 * 5. STEP 5 — COMMON INTERVIEW TRAPS -> WINNING HABITS (moments: 4)
 * ========================================================================== */

const TRAP_CASES = [
  {
    id: "boxes",
    title: "1 · Jumping to Boxes",
    signal: "Drawing Load Balancers and Kafka in minute 1 without asking a single question",
    winner: "clarify" as const,
    winnerTone: "client" as const,
    winnerLabel: "Scope First",
    winnerTools: "3 Features · SLA · 3-Min Math",
    whyFails: "You solve the wrong problem — e.g., designing global video streaming when the interviewer only wanted a 1-region text feed.",
    betterHabit: "Spend Minutes 0–5 confirming 3 core features, read/write ratio, and latency targets before drawing a single box.",
    clarifyNote: "Lock 3 features + SLA before drawing ✓",
    tradeoffNote: "Helps later, after scope is clear",
    narrateNote: "Good habit, but still need scope first",
  },
  {
    id: "tradeoffs",
    title: "2 · Skipping Trade-Offs",
    signal: "Declaring 'Use Cassandra and Redis' without explaining why or what breaks",
    winner: "tradeoff" as const,
    winnerTone: "db" as const,
    winnerLabel: "Name Trade-Offs",
    winnerTools: "Option A vs B · Gain vs Cost",
    whyFails: "Interviewers cannot tell if you truly understand the tool or just memorized a diagram from a blog post.",
    betterHabit: "Compare 2 real options out loud and state the exact downside of your pick — e.g., 'Redis cuts latency to ~1 ms, but we must handle cache invalidation.'",
    clarifyNote: "Scope is set — now justify each box",
    tradeoffNote: "Compare A vs B + name the cost ✓",
    narrateNote: "Speaking helps only if you weigh costs",
  },
  {
    id: "overeng",
    title: "3 · Over-Engineering",
    signal: "Adding 12 microservices, sharding, and multi-region active-active for 500 QPS",
    winner: "clarify" as const,
    winnerTone: "warn" as const,
    winnerLabel: "MVP → Scale",
    winnerTools: "Simple Baseline · Scale on Proof",
    whyFails: "Premature complexity wastes 20 minutes, creates unnecessary failure modes, and shows poor engineering judgment.",
    betterHabit: "Start with a clean MVP (Minimum Viable Product) first, then add caches, queues, or shards ONLY when your math proves a real bottleneck.",
    clarifyNote: "Prove load first, start with clean MVP ✓",
    tradeoffNote: "Compare simple vs complex costs",
    narrateNote: "Explain why simple wins at 500 QPS",
  },
  {
    id: "silent",
    title: "4 · Silent Thinking",
    signal: "Staring silently at the whiteboard for 3 minutes while trying to plan everything in your head",
    winner: "narrate" as const,
    winnerTone: "server" as const,
    winnerLabel: "Think Out Loud",
    winnerTools: "Narrate · Check In · Collaborate",
    whyFails: "The interviewer gets zero signal while you are silent and cannot steer you back if you drift down a dead end.",
    betterHabit: "Narrate your thought process in short bursts ('I am weighing push vs pull here...') and check in every 5–7 minutes so it feels like a real team design session.",
    clarifyNote: "Good start, keep talking as you draw",
    tradeoffNote: "Voice your trade-offs out loud",
    narrateNote: "Narrate thoughts + check in every 5m ✓",
  },
] as const;

export function ApproachChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRAP_CASES.length - 1);
  const c = TRAP_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "clarify",
      label: "Scope & MVP First",
      y: 18,
      note: c.clarifyNote,
      path: "M 170 91 L 252 91 L 252 44 L 316 44",
      isWin: c.winner === "clarify",
    },
    {
      key: "tradeoff",
      label: "Compare & Name Trade-Offs",
      y: 74,
      note: c.tradeoffNote,
      path: "M 170 91 L 316 91",
      isWin: c.winner === "tradeoff",
    },
    {
      key: "narrate",
      label: "Think Out Loud & Check In",
      y: 130,
      note: c.narrateNote,
      path: "M 170 91 L 252 91 L 252 154 L 316 154",
      isWin: c.winner === "narrate",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Spot the 4 fastest ways candidates lose a System Design round — Jumping to Boxes, Skipping Trade-Offs, Over-Engineering, and Silent Thinking — and swap each for the winning habit.
        </span>
      </div>

      <div className={s.grid4}>
        {TRAP_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Replacing ${c.title} with the winning interview habit ${c.winnerLabel}`}>
          {/* Left trap box */}
          <rect x="16" y="52" width="154" height="78" rx="14" fill="#fce0dc" stroke="#2a2622" strokeWidth="1.8" />
          <text x="93" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">{c.title}</text>
          <text x="93" y="103" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#a8402f">Swap with habit →</text>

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

          {/* Right habit lanes (clean gap before PICK ✓ at x=596) */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="316"
                y={lane.y}
                width="348"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <text x="332" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="332" y={lane.y + 37} fontSize="9.3" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="596" y={lane.y + 13} width="58" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="625" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.conBox}><b>✕ Why this fails:</b> {c.whyFails}</div>
          <div className={s.proBox}><b>✓ Better habit:</b> {c.betterHabit}</div>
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
    say: "Point at the 45-Min Playbook Hub: I structure every System Design round in 3 calm stages — Clarify & Size (Minutes 0–15), MVP (Minimum Viable Product) → Scale HLD (High-Level Design, Minutes 15–30), and 2 Deep Dives + Wrap (Minutes 30–45) — checking in with the interviewer at each transition.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Ask First",
    say: "Point at Branch 1 (Clarify & Size): Before drawing boxes, I ask 4–5 sharp questions to narrow to 3 core features, confirm read/write ratio and SLA (Service Level Agreement) latency, and run 3-minute QPS (Queries Per Second) and storage math using 86,400 ≈ 100k s/day.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · MVP → Scale",
    say: "Point at Branch 2 (MVP → Scale HLD): I define 2–3 REST (Representational State Transfer) API endpoints, sketch a working Client → LB (Load Balancer) → API → DB (Database) baseline, trace 1 write and 1 read path, and only add Redis caches or queues where the math proves a bottleneck.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Pick 2 Deep",
    say: "Point at Branch 3 (Deep Dive & Recover): In Minutes 30–40, I ask which 2 hotspots the interviewer wants to explore — such as sharding hot keys, async fan-out, or cache invalidation — compare 2 options for each, and close Minutes 40–45 with SPOFs (Single Points of Failure) and P99 (99th Percentile) metrics.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Handle Stuck",
    say: "Point at the Branch 3 wire pill (Pause · Name Gap ✓): If I get stuck, I never freeze in silence. I name the exact unknown out loud, state my best first-principles hypothesis, and ask a crisp calibration question to turn the round back into a team design session.",
    anchor: { x: 270, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What should I ask in the first 5 minutes?",
    a: "Lock 3 core features, out-of-scope items, user scale, read/write ratio, and SLA (Service Level Agreement) targets like P99 latency and consistency.",
  },
  {
    tab: 2,
    q: "Q2 · Why draw an MVP before scaling?",
    a: "A simple end-to-end MVP (Minimum Viable Product) proves correctness early and lets you justify every cache, queue, or shard with real math.",
  },
  {
    tab: 3,
    q: "Q3 · How many deep dives should I aim for?",
    a: "Pick 2 high-impact bottlenecks with your interviewer (Minutes 30–40) instead of rushing shallowly through 6 topics.",
  },
  {
    tab: 4,
    q: "Q4 · What if I get stuck mid-interview?",
    a: "Pause calmly, narrate the exact constraint you are weighing, propose a reasonable baseline, and ask the interviewer if they want to optimize that area.",
  },
] as const;

const PITCH_30S =
  "I run every 45-minute System Design interview in 3 structured phases so we never run out of time. In Minutes 0–15, I ask clarifying questions to lock 3 core features, Non-Functional SLA (Service Level Agreement) targets, 3-minute QPS (Queries Per Second) and storage math using 86,400 ≈ 100k seconds/day, and a crisp API (Application Programming Interface) contract. In Minutes 15–30, I draw a working MVP (Minimum Viable Product) High-Level Design (HLD), trace 1 write and 1 read end-to-end, and only introduce caches, queues, or shards where the numbers justify them. Finally, in Minutes 30–45, I align with the interviewer on 2 bottleneck deep dives, compare explicit trade-offs, and wrap up with Single Points of Failure (SPOFs) and P99 (99th Percentile) observability metrics.";

const MEMORY_PILLS = [
  "Min 0–5: 3 Features + SLA",
  "Min 5–10: 100k s/day QPS Math",
  "Min 10–15: 3 APIs + Schema",
  "Min 15–30: MVP First, Then Scale",
  "Min 30–40: Pick 2 Real Deep Dives",
  "Min 40–45: SPOFs + P99 Metrics",
];

export function ApproachInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showClarify = idx === 0 || idx === 1;
  const showMvp = idx === 0 || idx === 2;
  const showDeep = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Keep one 3-branch mental map in every System Design interview: connect your 45-Min Playbook to Clarify &amp; Size, MVP (Minimum Viable Product) → Scale HLD (High-Level Design), and Deep Dive &amp; Calm Recovery.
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
          aria-label="Interview whiteboard connecting 45-Min Playbook to Clarify and Size, MVP to Scale HLD, and Deep Dive and Recovery"
        >
          {/* Outer-rim PanelLink anchor (flush on top/bottom rims, never inside pill text!) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: 45-Min Playbook Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/approach/stopwatch-plan.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">45-Min Playbook</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Calm Timed Rhythm</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showClarify ? "#1e3568" : "#d6cfc4"} strokeWidth={showClarify ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showMvp ? "#4f3285" : "#d6cfc4"} strokeWidth={showMvp ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showDeep ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showDeep ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showClarify && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showMvp && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showDeep && idx !== 4 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Recovery pill on Branch 3 wire (anchor sits flush on bottom rim y=226) */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="148" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="270" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                Pause · Name Gap ✓
              </text>
            </g>
          )}

          {/* Branch 1: Clarify & Size */}
          <g opacity={showClarify ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/approach/blueprint-map.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Clarify &amp; Size (0–15m)</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">3 features · QPS math · 3 APIs</text>
          </g>

          {/* Branch 2: MVP -> Scale HLD */}
          <g opacity={showMvp ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/approach/stopwatch-plan.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#4f3285">2 · MVP → Scale HLD (15–30m)</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Trace 1 write + 1 read · prove load</text>
          </g>

          {/* Branch 3: Deep Dive & Recover */}
          <g opacity={showDeep ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/approach/blueprint-map.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Deep Dive &amp; Wrap (30–45m)</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">2 bottlenecks · trade-offs · SPOFs</text>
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
          <small>Step 1 · Clarify &amp; Size</small>
          <span>Lock 3 features, SLA targets, 100k s/day QPS math, and 3 API endpoints.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · MVP → Scale</small>
          <span>Draw a simple working baseline first, then scale only proven bottlenecks.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Deep Dive &amp; Wrap</small>
          <span>Pick 2 hotspots with trade-offs and close with SPOFs and P99 alerts.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Before drawing boxes, let us align on the top 3 features, read/write ratio, and latency SLA (Service Level Agreement). I will spend 3 minutes on QPS (Queries Per Second) math, sketch a clean MVP (Minimum Viable Product), and then deep-dive the 2 biggest bottlenecks together.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Let me immediately draw Kafka, Redis, 10 microservices, and multi-region sharding on minute 1 without asking about scale or explaining trade-offs.&rdquo;
        </div>
      </div>
    </div>
  );
}
