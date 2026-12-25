"use client";

/*
 * Bespoke white-stage visual scenes for Horizontal vs Vertical Scaling:
 *   1. ScalePillarsScene   (Step 1, moments: 2) — Scale Up vs Scale Out cards + dynamic At a glance 4-pointer card
 *   2. ScaleUpScene        (Step 2, moments: 4) — Small Box → Upgrade RAM/CPU → Hardware Ceiling → Single Failure (SPOF)
 *   3. ScaleOutScene       (Step 3, moments: 5) — Add Copies → Load Balancer → Stateless Rule → One Box Dies → Auto Grow
 *   4. ScalePlanScene      (Step 4, moments: 4) — Interactive 5K RPS Capacity Planner bar chart matching challenge() math
 *   5. ScaleChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning scaling lane
 *   6. ScaleInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + copyable 30s pitch
 */

import { useState } from "react";
import s from "./ScalingScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO SCALING STRATEGIES: SCALE UP vs SCALE OUT (moments: 2)
 * ========================================================================== */

const SCALE_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Scale Up",
    icon: "/icons/scaling/vertical-tower.jpg",
    badge: "Vertical",
    meta: "Make ONE existing server stronger by adding more CPU (Central Processing Unit) and RAM (Random Access Memory)",
    heading: "Vertical Scaling (Scale Up) — At a glance",
    tag: "1 Bigger Box · Simple Start",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Swapping a compact delivery car for a giant cargo truck — still one driver and one vehicle, just way more engine power.",
      },
      {
        label: "What you upgrade",
        text: "More CPU (Central Processing Unit) cores, more RAM (Random Access Memory), and faster disk inside the same single server.",
      },
      {
        label: "Code changes needed",
        text: "Zero code rewrites and no LB (Load Balancer) — your app keeps running on one address, though resizing needs a brief restart.",
      },
      {
        label: "Where it shines",
        text: "Brand-new apps, small internal tools, and primary DB (Database) servers where splitting data across boxes is hard.",
      },
    ],
    pro: "Fastest first move: upgrade the machine size in minutes with zero architecture changes.",
    con: "Hits a hard hardware ceiling, costs more per 1,000 RPS (Requests Per Second) at the top end, and stays a SPOF (Single Point Of Failure).",
  },
  {
    id: "server" as const,
    title: "2 · Scale Out",
    icon: "/icons/scaling/horizontal-fleet.jpg",
    badge: "Horizontal",
    meta: "Add MORE identical servers behind a LB (Load Balancer) so traffic spreads across a fleet",
    heading: "Horizontal Scaling (Scale Out) — At a glance",
    tag: "Many Boxes · Survives Crashes",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Hiring five regular delivery vans instead of one giant truck — if one van gets a flat tire, the other four keep delivering.",
      },
      {
        label: "How traffic spreads",
        text: "A LB (Load Balancer) sits at one public address and routes incoming RPS (Requests Per Second) evenly across healthy app copies.",
      },
      {
        label: "The stateless rule",
        text: "App servers store zero user sessions in local RAM (Random Access Memory) — shared data lives in a central DB (Database) or cache.",
      },
      {
        label: "Built-in resilience",
        text: "Plan N+1 servers (one spare beyond peak) so losing any single server never causes an outage.",
      },
    ],
    pro: "Near-linear cost and capacity growth with zero downtime when adding, removing, or losing a machine.",
    con: "Adds operational pieces: you need a redundant LB (Load Balancer), stateless app code, and shared storage.",
  },
] as const;

export function ScalePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SCALE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SCALE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare Vertical Scaling (Scale Up — one bigger server) and Horizontal Scaling (Scale Out — many servers behind a LB (Load Balancer)) so you know which move to pick first and when to combine both.
        </span>
      </div>

      <div className={s.grid2}>
        {SCALE_PILLARS.map((item, i) => {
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

        {/* High-level animated overview synced to the selected strategy */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Vertical Scaling diagram showing a Small box upgraded into a Large box until hitting the hardware ceiling">
              {/* Wires */}
              <path d="M 134 59 L 210 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 390 59 L 456 59" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 134 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 390 59 L 456 59" />
              </circle>

              {/* Users */}
              <rect x="16" y="26" width="118" height="66" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="75" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
              <text x="75" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Growing RPS</text>

              {/* Upgraded Giant Box */}
              <rect x="210" y="14" width="180" height="90" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="300" y="38" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">1 Bigger Server</text>
              <text x="300" y="56" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Small → Medium → Large</text>
              <rect x="228" y="68" width="144" height="24" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
              <text x="300" y="84" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">+CPU · +RAM · Same Code</text>

              {/* Hard Limit & SPOF */}
              <rect x="456" y="18" width="208" height="82" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="560" y="43" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Hard Limits Ahead</text>
              <text x="560" y="62" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Ceiling at 4,000 RPS (Large)</text>
              <text x="560" y="80" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">1 crash = 100% outage (SPOF)</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Horizontal Scaling diagram showing a Load Balancer spreading traffic across three app servers connected to a shared database">
              {/* Wires */}
              <path d="M 116 59 L 170 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 284 59 L 348 26" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 284 59 L 348 59" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 284 59 L 348 92" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 476 26 L 538 59" stroke="#4f3285" strokeWidth="1.8" fill="none" />
              <path d="M 476 59 L 538 59" stroke="#4f3285" strokeWidth="1.8" fill="none" />
              <path d="M 476 92 L 538 59" stroke="#4f3285" strokeWidth="1.8" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 116 59 L 170 59" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 284 59 L 348 26" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 284 59 L 348 92" />
              </circle>

              {/* Users */}
              <rect x="14" y="28" width="102" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="65" y="55" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Users</text>
              <text x="65" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">5,000 RPS</text>

              {/* LB */}
              <rect x="170" y="24" width="114" height="70" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.7" />
              <text x="227" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7a4414">Load Balancer</text>
              <text x="227" y="72" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Splits traffic</text>

              {/* 3 App Servers */}
              {[
                { label: "App 1 · Stateless", y: 12 },
                { label: "App 2 · Stateless", y: 45 },
                { label: "App 3 · Stateless", y: 78 },
              ].map((srv) => (
                <g key={srv.label}>
                  <rect x="348" y={srv.y} width="128" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="412" y={srv.y + 18} textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">{srv.label}</text>
                </g>
              ))}

              {/* Shared DB */}
              <rect x="538" y="24" width="128" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="602" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Shared DB</text>
              <text x="602" y="72" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Sessions + Data</text>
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
 * 2. STEP 2 — SCALE UP (VERTICAL SCALING) (moments: 4)
 * ========================================================================== */

const SCALE_UP_STEPS = [
  {
    pill: "1 · Small Box",
    state: "50% busy · 1× cost",
    tone: "ok" as const,
    note: "Start simple: one Small server (1,000 RPS — Requests Per Second capacity, 1× relative cost) handles 500 RPS easily at 50% CPU (Central Processing Unit) load with ~120 ms latency.",
    anchor: { x: 340, y: 28 },
  },
  {
    pill: "2 · Upgrade RAM/CPU",
    state: "Medium 2.5× → Large 6×",
    tone: "info" as const,
    note: "Traffic jumps to 3,600 RPS. Upgrading to Medium (2,000 RPS for 2.5× cost) then Large (4,000 RPS for 6× cost) restores speed with zero code changes — but cost per 1,000 RPS rises from 1× → 1.25× → 1.5×.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "3 · Hardware Ceiling",
    state: "7,200 RPS > 4,000 cap",
    tone: "warn" as const,
    note: "At 7,200 RPS, even the largest machine you can buy (Large · 4,000 RPS) hits 100% CPU (Central Processing Unit) and drops 3,200 RPS! You cannot keep making one box infinitely bigger.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Single Failure",
    state: "SPOF · 100% Down",
    tone: "bad" as const,
    note: "One server is a SPOF (Single Point Of Failure): if that Large box crashes, needs a hardware swap, or restarts for an OS patch, 100% of users see errors until it boots back up.",
    anchor: { x: 340, y: 244 },
  },
] as const;

export function ScaleUpScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SCALE_UP_STEPS.length - 1);
  const step = SCALE_UP_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeMap = [
    { text: "Small · 1K RPS", tone: "server" },
    { text: "Large · 4K RPS", tone: "client" },
    { text: "Ceiling Hit!", tone: "warn" },
    { text: "SPOF Outage", tone: "bad" },
  ] as const;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Follow one server from a comfortable Small box through CPU (Central Processing Unit) and RAM (Random Access Memory) upgrades until it hits the hardware ceiling and fails as a SPOF (Single Point Of Failure).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Vertical Scaling: Growing One Server</span>
            <span className={s.stageBadge} data-tone={badgeMap[idx].tone}>{badgeMap[idx].text}</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Vertical scaling progression from Small server to upgraded Large server, hitting the hardware ceiling and single point of failure">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left Users -> Center Server -> Right Shared DB wires */}
              <path
                d="M 146 116 L 236 116"
                stroke={idx === 3 ? "#a8402f" : idx === 2 ? "#b7852b" : "#1e3568"}
                strokeWidth="2.6"
                strokeDasharray={idx === 3 ? "6 4" : undefined}
                fill="none"
              />
              <path
                d="M 444 116 L 534 116"
                stroke={idx === 3 ? "#d6cfc4" : "#4f3285"}
                strokeWidth="2.2"
                strokeDasharray={idx === 3 ? "5 4" : undefined}
                fill="none"
              />

              {/* Animated packets BEFORE boxes */}
              {idx < 3 && (
                <>
                  <circle r="4.5" fill={idx === 2 ? "#b7852b" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur={idx === 0 ? "1.8s" : "1.1s"} repeatCount="indefinite" begin="-0.3s" path="M 146 116 L 236 116" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 444 116 L 534 116" />
                  </circle>
                </>
              )}

              {/* Left: Users */}
              <rect x="20" y="62" width="126" height="108" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <text x="83" y="96" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Users</text>
              <rect x="34" y="108" width="98" height="26" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
              <text x="83" y="125" textAnchor="middle" fontSize="10.2" fontWeight="800" fill={idx >= 2 ? "#a8402f" : "#1e3568"}>
                {idx === 0 ? "500 RPS" : idx === 1 ? "3,600 RPS" : idx === 2 ? "7,200 RPS" : "3,600 RPS"}
              </text>
              <text x="83" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                {idx === 0 ? "Calm traffic" : idx === 1 ? "Busy evening" : idx === 2 ? "Viral surge!" : "All blocked!"}
              </text>

              {/* Center: Single Server Box (grows visually across steps) */}
              {idx === 0 && (
                <>
                  <rect x="256" y="42" width="168" height="146" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/scaling/vertical-tower.jpg" x="308" y="50" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="130" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Small Server (1×)</text>
                  <text x="340" y="147" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Cap: 1,000 RPS · 50% load</text>
                  <rect x="278" y="156" width="124" height="22" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="171" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">p95 120 ms · 0.1% err ✓</text>
                </>
              )}

              {idx === 1 && (
                <>
                  <rect x="236" y="20" width="208" height="184" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.1" />
                  <image href="/icons/scaling/vertical-tower.jpg" x="304" y="28" width="72" height="72" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="114" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">Large Server (6× cost)</text>
                  <text x="340" y="131" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">4× Cap (4,000 RPS) · 90% load</text>
                  <rect x="254" y="142" width="172" height="22" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="157" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">Cost/1K RPS: 1× → 1.25× → 1.5×</text>
                  <rect x="266" y="170" width="148" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="340" y="185" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Zero code change ✓</text>
                </>
              )}

              {idx === 2 && (
                <>
                  {/* Red Hardware Ceiling Bar */}
                  <rect x="226" y="20" width="228" height="26" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="340" y="37" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7c271b">HARD CEILING: 4,000 RPS MAX</text>

                  <rect x="236" y="54" width="208" height="150" rx="16" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.1" />
                  <image href="/icons/scaling/vertical-tower.jpg" x="306" y="60" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="143" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Large Box Overloaded</text>
                  <text x="340" y="160" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">100% CPU · 3,200 RPS dropped!</text>
                  <rect x="258" y="170" width="164" height="22" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="185" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7c271b">No XL box left to buy ✕</text>
                </>
              )}

              {idx === 3 && (
                <>
                  <rect x="236" y="34" width="208" height="162" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="6 4" />
                  <image href="/icons/scaling/vertical-tower.jpg" x="306" y="42" width="68" height="68" opacity="0.4" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="128" textAnchor="middle" fontSize="12.2" fontWeight="900" fill="#7c271b">CRASHED (SPOF) ✕</text>
                  <text x="340" y="146" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">0 / 1 healthy servers</text>
                  <rect x="258" y="158" width="164" height="24" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="174" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#7c271b">100% Errors · Total Outage</text>
                </>
              )}

              {/* Right: Database */}
              <rect x="534" y="62" width="126" height="108" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="597" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Database</text>
              <text x="597" y="122" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Orders &amp; Users</text>
              <rect x="550" y="134" width="94" height="22" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
              <text x="597" y="149" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">
                {idx === 3 ? "Idle (no app)" : "Connected ✓"}
              </text>

              {/* Bottom Summary Strip */}
              <rect
                x="110"
                y="214"
                width="460"
                height="30"
                rx="12"
                fill={idx === 3 ? "#fce0dc" : idx === 2 ? "#fff3d6" : "#fbfaf7"}
                stroke={idx === 3 ? "#a8402f" : idx === 2 ? "#b7852b" : "#d6cfc4"}
                strokeWidth="1.4"
              />
              <text
                x="340"
                y="233"
                textAnchor="middle"
                fontSize="9.8"
                fontWeight="800"
                fill={idx === 3 ? "#7c271b" : idx === 2 ? "#6b4910" : "#2a2622"}
              >
                {idx === 0 && "Small (1×): 1,000 RPS cap · simplest possible starting architecture"}
                {idx === 1 && "Medium (2× cap / 2.5× cost) → Large (4× cap / 6× cost): price rises faster than power"}
                {idx === 2 && "Vertical scaling stops at the biggest hardware SKU — resize also triggers a restart"}
                {idx === 3 && "Single Point Of Failure (SPOF): one hardware fault takes down the entire product"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Scale up steps">
                {SCALE_UP_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Healthy load</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Upgraded SKU</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Cost / ceiling warning</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />SPOF outage</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SCALE_UP_STEPS.map((st, i) => (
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
 * 3. STEP 3 — SCALE OUT (HORIZONTAL SCALING) (moments: 5)
 * ========================================================================== */

const SCALE_OUT_STEPS = [
  {
    pill: "1 · Add Copies",
    state: "3× Small = 3K RPS",
    tone: "ok" as const,
    note: "Instead of buying one expensive giant box, run 3 identical Small servers. Capacity and cost scale in a straight line: 3 × 1,000 = 3,000 RPS (Requests Per Second) for 3× cost.",
    anchor: { x: 404, y: 20 },
  },
  {
    pill: "2 · Load Balancer",
    state: "One public address",
    tone: "info" as const,
    note: "A LB (Load Balancer) sits in front as the single address users call, splitting 2,400 RPS evenly (800 RPS each). In production, run the LB as a redundant pair so it is not a SPOF (Single Point Of Failure).",
    anchor: { x: 214, y: 52 },
  },
  {
    pill: "3 · Stateless Rule",
    state: "Shared DB & Cache",
    tone: "warn" as const,
    note: "Because any server can get the next request, app servers must stay stateless — store zero user sessions in local RAM (Random Access Memory). Keep shared state in a central DB (Database) or Redis cache.",
    anchor: { x: 598, y: 52 },
  },
  {
    pill: "4 · One Box Dies",
    state: "App 2 out · Still UP!",
    tone: "ok" as const,
    note: "App 2 crashes! The LB (Load Balancer) health check detects it within seconds and routes traffic only to App 1 and App 3. With N+1 spare room, users notice zero downtime.",
    anchor: { x: 404, y: 248 },
  },
  {
    pill: "5 · Auto Grow",
    state: "Elastic fleet (3 → 5)",
    tone: "ok" as const,
    note: "When a flash sale hits, auto-scaling spins up App 4 and App 5 behind the LB (Load Balancer) with zero restarts — then removes them at night so you only pay for what you use.",
    anchor: { x: 404, y: 248 },
  },
] as const;

export function ScaleOutScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SCALE_OUT_STEPS.length - 1);
  const step = SCALE_OUT_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeMap = [
    { text: "Linear 3× Cost", tone: "server" },
    { text: "LB Front Door", tone: "lb" },
    { text: "Stateless Fleet", tone: "db" },
    { text: "Survives Crash ✓", tone: "server" },
    { text: "Auto-Scale +2", tone: "client" },
  ] as const;

  const servers =
    idx === 4
      ? [
          { name: "App 1", y: 18, h: 34, dead: false, fresh: false, load: "70%" },
          { name: "App 2", y: 58, h: 34, dead: false, fresh: false, load: "70%" },
          { name: "App 3", y: 98, h: 34, dead: false, fresh: false, load: "70%" },
          { name: "App 4 (new)", y: 138, h: 34, dead: false, fresh: true, load: "70%" },
          { name: "App 5 (new)", y: 178, h: 34, dead: false, fresh: true, load: "70%" },
        ]
      : [
          { name: "App 1 · Small", y: 20, h: 52, dead: false, fresh: false, load: idx === 3 ? "95%" : "80%" },
          { name: "App 2 · Small", y: 86, h: 52, dead: idx === 3, fresh: false, load: idx === 3 ? "DOWN" : "80%" },
          { name: "App 3 · Small", y: 152, h: 52, dead: false, fresh: false, load: idx === 3 ? "95%" : "80%" },
        ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how Horizontal Scaling (Scale Out) pairs a LB (Load Balancer), stateless app servers, and shared storage so your fleet grows linearly and survives crashes without downtime.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Horizontal Scaling: Fleet Behind a Load Balancer</span>
            <span className={s.stageBadge} data-tone={badgeMap[idx].tone}>{badgeMap[idx].text}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Horizontal scaling architecture with Users, Load Balancer, stateless App Servers, and Shared Database">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Users -> LB wire */}
              <path d="M 116 112 L 158 112" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 116 112 L 158 112" />
              </circle>

              {/* LB -> Servers -> DB wires */}
              {servers.map((srv, si) => {
                const midY = srv.y + srv.h / 2;
                const pIn = `M 270 112 L 302 112 L 302 ${midY} L 332 ${midY}`;
                const pOut = `M 476 ${midY} L 506 ${midY} L 506 112 L 538 112`;
                return (
                  <g key={srv.name}>
                    <path
                      d={pIn}
                      stroke={srv.dead ? "#e09a8e" : srv.fresh ? "#1e3568" : "#244019"}
                      strokeWidth={srv.dead ? "1.5" : "2.1"}
                      strokeDasharray={srv.dead ? "4 4" : undefined}
                      fill="none"
                    />
                    <path
                      d={pOut}
                      stroke={srv.dead ? "#e09a8e" : idx === 2 ? "#4f3285" : "#8c7a6b"}
                      strokeWidth={srv.dead ? "1.4" : idx === 2 ? "2.3" : "1.7"}
                      strokeDasharray={srv.dead ? "4 4" : undefined}
                      fill="none"
                    />
                    {!srv.dead && (
                      <circle r="3.8" fill={srv.fresh ? "#1e3568" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin={`${-0.3 * (si + 1)}s`} path={pIn} />
                      </circle>
                    )}
                    {!srv.dead && idx === 2 && (
                      <circle r="3.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin={`${-0.4 * (si + 1)}s`} path={pOut} />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Left: Users */}
              <rect x="16" y="62" width="100" height="100" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
              <text x="66" y="100" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
              <text x="66" y="120" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                {idx === 4 ? "3,500 RPS" : idx === 3 ? "1,900 RPS" : "2,400 RPS"}
              </text>
              <text x="66" y="138" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#5b534a">1 URL</text>

              {/* Load Balancer */}
              <rect
                x="158"
                y="52"
                width="112"
                height="120"
                rx="14"
                fill="#fee6cc"
                stroke={idx === 1 ? "#7a4414" : "#2a2622"}
                strokeWidth={idx === 1 ? "2.4" : "1.8"}
              />
              <text x="214" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">Load</text>
              <text x="214" y="99" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">Balancer</text>
              <rect x="168" y="110" width="92" height="22" rx="9" fill="#fff" stroke="#7a4414" strokeWidth="1.2" />
              <text x="214" y="125" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7a4414">
                {idx === 3 ? "Skips App 2 ✓" : idx === 1 ? "HA Pair ✓" : "Splits evenly"}
              </text>
              <text x="214" y="152" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">Health checks</text>

              {/* App Server Fleet */}
              {servers.map((srv) => (
                <g key={srv.name}>
                  <rect
                    x="332"
                    y={srv.y}
                    width="144"
                    height={srv.h}
                    rx="11"
                    fill={srv.dead ? "#fce0dc" : srv.fresh ? "#dfebf9" : "#e2f2d7"}
                    stroke={srv.dead ? "#a8402f" : srv.fresh ? "#1e3568" : "#244019"}
                    strokeWidth={srv.dead ? "1.9" : "1.6"}
                    strokeDasharray={srv.dead ? "5 3" : undefined}
                  />
                  <text
                    x="346"
                    y={srv.y + (srv.h > 40 ? 22 : 21)}
                    fontSize={srv.h > 40 ? "10.6" : "9.8"}
                    fontWeight="800"
                    fill={srv.dead ? "#7c271b" : srv.fresh ? "#1e3568" : "#244019"}
                  >
                    {srv.name}
                  </text>
                  {srv.h > 40 && (
                    <text x="346" y={srv.y + 39} fontSize="8.8" fontWeight="700" fill={srv.dead ? "#a8402f" : "#4f473f"}>
                      {srv.dead ? "Crashed · Out of pool" : idx === 2 ? "Stateless · No local session" : `Load: ${srv.load}`}
                    </text>
                  )}
                  <rect
                    x="426"
                    y={srv.y + (srv.h - 20) / 2}
                    width="42"
                    height="20"
                    rx="9"
                    fill="#fff"
                    stroke={srv.dead ? "#a8402f" : "#244019"}
                    strokeWidth="1.2"
                  />
                  <text
                    x="447"
                    y={srv.y + (srv.h - 20) / 2 + 13}
                    textAnchor="middle"
                    fontSize="8.4"
                    fontWeight="800"
                    fill={srv.dead ? "#a8402f" : "#244019"}
                  >
                    {srv.dead ? "✕" : srv.load}
                  </text>
                </g>
              ))}

              {/* Right: Shared DB / Cache */}
              <rect
                x="538"
                y="52"
                width="122"
                height="120"
                rx="14"
                fill="#f2eaf9"
                stroke={idx === 2 ? "#4f3285" : "#2a2622"}
                strokeWidth={idx === 2 ? "2.4" : "1.8"}
              />
              <text x="599" y="86" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Shared Store</text>
              <text x="599" y="103" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">DB + Redis Cache</text>
              <rect x="550" y="114" width="98" height="22" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
              <text x="599" y="129" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">
                {idx === 2 ? "All sessions here" : "Shared truth"}
              </text>
              <text x="599" y="154" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">Any app can read</text>

              {/* Bottom Summary Strip */}
              <rect
                x="84"
                y="222"
                width="512"
                height="26"
                rx="11"
                fill={idx === 3 ? "#e2f2d7" : "#fbfaf7"}
                stroke={idx === 3 ? "#244019" : "#d6cfc4"}
                strokeWidth="1.4"
              />
              <text x="340" y="239" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={idx === 3 ? "#244019" : "#2a2622"}>
                {idx === 0 && "3 × Small = 3,000 RPS for 3× cost — linear capacity and linear price"}
                {idx === 1 && "Load Balancer (LB) hides server IPs behind one stable domain and runs as an active/standby pair"}
                {idx === 2 && "Stateless rule: never keep user cart or login state on one app server's local memory"}
                {idx === 3 && "N+1 survival: App 2 crashes, App 1 & App 3 keep serving 100% of users with zero outage ✓"}
                {idx === 4 && "Elastic fleet: add boxes in seconds for peaks and scale back down at night to save money"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Scale out steps">
                {SCALE_OUT_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fee6cc" }} />Load Balancer (LB)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Healthy App Server</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Crashed (removed)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Shared DB / Cache</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SCALE_OUT_STEPS.map((st, i) => (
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
 * 4. STEP 4 — INTERACTIVE CAPACITY PLAN CALCULATOR (moments: 4)
 *    Exact challenge() math:
 *      Small: 1,000 RPS, cost 1×
 *      Medium: 2,000 RPS, cost 2.5×
 *      Large: 4,000 RPS, cost 6×
 *      Target: 5,000 RPS, Budget: 20×, Must survive losing 1 server (N+1)
 *      Winners: 4× Medium (cost 10×, after 1 crash = 3 × 2,000 = 6,000 RPS → 83% load)
 *               3× Large  (cost 18×, after 1 crash = 2 × 4,000 = 8,000 RPS → 63% load)
 * ========================================================================== */

type MachineSize = "s" | "m" | "l";

const MACHINE_SPECS: Record<MachineSize, { label: string; cap: number; cost: number }> = {
  s: { label: "Small", cap: 1000, cost: 1 },
  m: { label: "Medium", cap: 2000, cost: 2.5 },
  l: { label: "Large", cap: 4000, cost: 6 },
};

const TARGET_RPS = 5000;
const BUDGET_MAX = 20;

const PLAN_PRESETS: ReadonlyArray<{
  pill: string;
  state: string;
  tone: "bad" | "ok" | "warn" | "info";
  size: MachineSize;
  count: number;
  crashed: boolean;
  note: string;
  anchor: { x: number; y: number };
}> = [
  {
    pill: "1 · 5K RPS Goal",
    state: "1× Small · FAILS",
    tone: "bad",
    size: "s",
    count: 1,
    crashed: false,
    note: "Challenge: serve 5,000 RPS (Requests Per Second), survive losing any 1 server (N+1), and stay at or under 20× relative cost. One Small box only holds 1,000 RPS — 4,000 RPS are dropped!",
    anchor: { x: 196, y: 20 },
  },
  {
    pill: "2 · 4× Medium (10×)",
    state: "8K Cap · 10× Cost ✓",
    tone: "ok",
    size: "m",
    count: 4,
    crashed: false,
    note: "Hybrid sweet spot: 4× Medium servers give 4 × 2,000 = 8,000 RPS capacity for 4 × 2.5 = 10× cost (half the 20× budget!). Normal load is a relaxed 63% per box.",
    anchor: { x: 430, y: 20 },
  },
  {
    pill: "3 · Lose One (83%)",
    state: "3 left · 83% Load ✓",
    tone: "warn",
    size: "m",
    count: 4,
    crashed: true,
    note: "Crash test! Lose 1 Medium server and 3 remain: 3 × 2,000 = 6,000 RPS surviving capacity. 5,000 / 6,000 = 83% load — every single request still succeeds with zero downtime!",
    anchor: { x: 430, y: 244 },
  },
  {
    pill: "4 · 3× Large (18×)",
    state: "12K Cap · 18× Cost ✓",
    tone: "info",
    size: "l",
    count: 3,
    crashed: false,
    note: "Second passing answer: 3× Large servers (12,000 RPS total, 8,000 RPS after 1 crash) also pass N+1 and budget — but cost 3 × 6 = 18× vs 10× for 4× Medium! Always pick the cheaper passing plan.",
    anchor: { x: 562, y: 244 },
  },
];

export function ScalePlanScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PLAN_PRESETS.length - 1);
  const preset = PLAN_PRESETS[idx];

  // Interactive override state (resets whenever guided moment changes)
  const [custom, setCustom] = useState<{ forIdx: number; size: MachineSize; count: number; crashed: boolean } | null>(null);

  const activeSize = custom && custom.forIdx === idx ? custom.size : preset.size;
  const activeCount = custom && custom.forIdx === idx ? custom.count : preset.count;
  const activeCrashed = custom && custom.forIdx === idx ? custom.crashed : preset.crashed;

  const pick = (i: number) => {
    setManual({ at, idx: i });
    setCustom(null);
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const updateCustom = (patch: Partial<{ size: MachineSize; count: number; crashed: boolean }>) => {
    setCustom({
      forIdx: idx,
      size: patch.size ?? activeSize,
      count: patch.count ?? activeCount,
      crashed: patch.crashed ?? activeCrashed,
    });
  };

  // Exact challenge() math
  const spec = MACHINE_SPECS[activeSize];
  const aliveCount = Math.max(0, activeCount - (activeCrashed ? 1 : 0));
  const totalCap = activeCount * spec.cap;
  const liveCap = aliveCount * spec.cap;
  const nMinus1Cap = Math.max(0, activeCount - 1) * spec.cap;
  const totalCost = activeCount * spec.cost;
  const survivesN1 = activeCount >= 2 && nMinus1Cap >= TARGET_RPS;
  const inBudget = totalCost <= BUDGET_MAX;
  const reaches = totalCap >= TARGET_RPS;
  const met = reaches && survivesN1 && inBudget;
  const liveLoadPct = liveCap > 0 ? Math.round((TARGET_RPS / liveCap) * 100) : 999;

  // Bar scaling (max 12,000 RPS -> 160px tall)
  const maxBarRps = 12000;
  const chartBottom = 204;
  const chartHeight = 148;
  const barH = (rps: number) => Math.max(8, Math.min(chartHeight, Math.round((rps / maxBarRps) * chartHeight)));
  const targetY = chartBottom - barH(TARGET_RPS);

  const bars = [
    { label: "Total Cap", rps: totalCap, sub: `${activeCount}× ${spec.label}`, fill: reaches ? "#dfebf9" : "#fce0dc", stroke: reaches ? "#1e3568" : "#a8402f", x: 120 },
    { label: "Live Cap", rps: liveCap, sub: activeCrashed ? `${aliveCount} alive (1 dead)` : `${aliveCount} alive`, fill: liveCap >= TARGET_RPS ? "#e2f2d7" : "#fce0dc", stroke: liveCap >= TARGET_RPS ? "#244019" : "#a8402f", x: 256 },
    { label: "N-1 Cap", rps: nMinus1Cap, sub: "Survives 1 crash", fill: survivesN1 ? "#e2f2d7" : "#fff3d6", stroke: survivesN1 ? "#244019" : "#b7852b", x: 392 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Size a hybrid fleet for 5,000 RPS (Requests Per Second) that survives losing any 1 server (N+1) inside a 20× budget — compare 4× Medium (10× cost, 83% load after crash) vs 3× Large (18× cost).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Planner: 5,000 RPS + N+1 + 20× Budget</span>
            <span className={s.stageBadge} data-tone={met ? "server" : "bad"}>
              {met ? `PASS · ${totalCost}×` : `FAIL · ${totalCost}×`}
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
            {/* Interactive white-stage controls */}
            <div className={s.calcBar}>
              <div className={s.calcGroup} role="group" aria-label="Machine size">
                <span className={s.calcLabel}>Size:</span>
                {(["s", "m", "l"] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={s.calcBtn}
                    aria-pressed={activeSize === sz}
                    onClick={() => updateCustom({ size: sz })}
                  >
                    {MACHINE_SPECS[sz].label} ({MACHINE_SPECS[sz].cap / 1000}K / {MACHINE_SPECS[sz].cost}×)
                  </button>
                ))}
              </div>
              <div className={s.calcGroup} role="group" aria-label="Server count">
                <span className={s.calcLabel}>Boxes:</span>
                {[1, 2, 3, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    className={s.calcBtn}
                    aria-pressed={activeCount === cnt}
                    onClick={() => updateCustom({ count: cnt })}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={s.calcCrashBtn}
                aria-pressed={activeCrashed}
                onClick={() => updateCustom({ crashed: !activeCrashed })}
              >
                {activeCrashed ? "1 Box Crashed ⚡" : "Crash 1 Box"}
              </button>
            </div>

            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interactive capacity bar chart comparing total capacity, live capacity, N-1 survival capacity, and cost against the 5,000 RPS target">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={preset.anchor.x} y={preset.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left Chart Frame */}
              <rect x="18" y="20" width="496" height="224" rx="14" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.5" />
              <text x="34" y="42" fontSize="10.4" fontWeight="800" fill="#6f665c">CAPACITY vs 5,000 RPS GOAL</text>

              {/* Y-axis baseline */}
              <line x1="68" y1={chartBottom} x2="496" y2={chartBottom} stroke="#2a2622" strokeWidth="1.6" />

              {/* 5,000 RPS dashed goal line */}
              <line x1="68" y1={targetY} x2="496" y2={targetY} stroke="#a8402f" strokeWidth="1.8" strokeDasharray="6 4" />
              <rect x="26" y={targetY - 10} width="54" height="20" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
              <text x="53" y={targetY + 3} textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">5K Goal</text>

              {/* Bars */}
              {bars.map((b) => {
                const h = barH(b.rps);
                const y = chartBottom - h;
                return (
                  <g key={b.label}>
                    <rect x={b.x} y={y} width="84" height={h} rx="10" fill={b.fill} stroke={b.stroke} strokeWidth="1.8" />
                    <text x={b.x + 42} y={y - 7} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={b.stroke}>
                      {b.rps.toLocaleString("en-US")}
                    </text>
                    <text x={b.x + 42} y={chartBottom + 16} textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                      {b.label}
                    </text>
                    <text x={b.x + 42} y={chartBottom + 30} textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">
                      {b.sub}
                    </text>
                  </g>
                );
              })}

              {/* Right Scorecard */}
              <rect x="526" y="20" width="136" height="224" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
              <text x="594" y="42" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6f665c">SCORECARD</text>

              {/* Live Load */}
              <rect x="538" y="54" width="112" height="44" rx="10" fill={liveLoadPct <= 100 ? "#e2f2d7" : "#fce0dc"} stroke={liveLoadPct <= 100 ? "#244019" : "#a8402f"} strokeWidth="1.3" />
              <text x="594" y="71" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#5b534a">LIVE LOAD</text>
              <text x="594" y="89" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={liveLoadPct <= 100 ? "#244019" : "#7c271b"}>
                {liveCap === 0 ? "DOWN" : `${liveLoadPct}%`}
              </text>

              {/* Cost vs Budget */}
              <rect x="538" y="106" width="112" height="44" rx="10" fill={inBudget ? "#dfebf9" : "#fce0dc"} stroke={inBudget ? "#1e3568" : "#a8402f"} strokeWidth="1.3" />
              <text x="594" y="123" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#5b534a">COST (MAX 20×)</text>
              <text x="594" y="141" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={inBudget ? "#1e3568" : "#7c271b"}>
                {totalCost}×
              </text>

              {/* N+1 Check */}
              <rect x="538" y="158" width="112" height="36" rx="10" fill={survivesN1 ? "#e2f2d7" : "#fff3d6"} stroke={survivesN1 ? "#244019" : "#b7852b"} strokeWidth="1.3" />
              <text x="594" y="180" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={survivesN1 ? "#244019" : "#6b4910"}>
                {survivesN1 ? "N+1 Safe ✓" : "N+1 Fails ✕"}
              </text>

              {/* Final Verdict */}
              <rect x="538" y="202" width="112" height="30" rx="10" fill={met ? "#244019" : "#a8402f"} />
              <text x="594" y="221" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
                {met ? "TARGET MET ✓" : "NOT MET ✕"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Capacity plan guided steps">
                {PLAN_PRESETS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{preset.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Total fleet capacity</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Surviving N+1 capacity</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Under 5,000 RPS goal</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {PLAN_PRESETS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT SCALING STRATEGY (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "db",
    title: "1 · Early DB",
    signal: "Primary relational DB (Database) holding orders and user accounts",
    winner: "up" as const,
    winnerTone: "client" as const,
    winnerLabel: "Scale Up First",
    winnerTools: "Bigger CPU/RAM · Read Replicas Next",
    why: "Writes need one consistent source of truth. Scaling a primary DB (Database) up avoids complex sharding until you truly outgrow one machine — then add read replicas for read-heavy traffic.",
    watchOut: "Always pair a single primary DB with an automatic standby replica so hardware failure never becomes a long SPOF (Single Point Of Failure) outage.",
    upNote: "Winner! Simple ACID writes, zero sharding pain ✓",
    outNote: "Overkill early: sharding breaks joins & transactions",
    hybridNote: "Next step later: big primary + read replicas",
  },
  {
    id: "flash",
    title: "2 · Flash Sale",
    signal: "E-commerce checkout surging 10× for 2 hours during a drop",
    winner: "out" as const,
    winnerTone: "server" as const,
    winnerLabel: "Scale Out",
    winnerTools: "LB + Auto-Scaling Stateless Fleet",
    why: "A 10× spike blows past any single box ceiling and disappears two hours later. Horizontal scaling adds stateless servers behind a LB (Load Balancer) on demand and shuts them down afterward.",
    watchOut: "New servers take seconds to boot — pre-warm N+1 headroom before the sale countdown hits zero.",
    upNote: "Hits hardware ceiling and forces a restart!",
    outNote: "Winner! Elastic fleet absorbs 10× surge ✓",
    hybridNote: "Good when combined with Medium-sized nodes",
  },
  {
    id: "nightly",
    title: "3 · Nightly Job",
    signal: "Internal billing script running once at 2 AM for 15 minutes",
    winner: "up" as const,
    winnerTone: "client" as const,
    winnerLabel: "Scale Up",
    winnerTools: "1 Bigger Worker · Zero LB Needed",
    why: "A batch job with no live users does not need 99.99% uptime or a LB (Load Balancer). Giving one worker more RAM (Random Access Memory) and CPU (Central Processing Unit) is cheapest and simplest.",
    watchOut: "If the dataset grows past one machine's memory, switch to a partitioned worker queue so jobs split horizontally.",
    upNote: "Winner! Simplest & cheapest for offline batch ✓",
    outNote: "Extra LB & orchestration overhead not worth it",
    hybridNote: "Only needed once data exceeds one box RAM",
  },
  {
    id: "global",
    title: "4 · Global API",
    signal: "Always-on public API (Application Programming Interface) serving 5,000+ RPS",
    winner: "hybrid" as const,
    winnerTone: "db" as const,
    winnerLabel: "Hybrid (Up + Out)",
    winnerTools: "4× Medium Stateless Fleet + LB",
    why: "Real production systems combine both: scale each node up to an efficient sweet spot (like Medium), then scale out behind a redundant LB (Load Balancer) with N+1 spare capacity.",
    watchOut: "Keep app nodes strictly stateless (sessions in Redis/DB) and watch the shared DB (Database) so it does not become the hidden bottleneck.",
    upNote: "Single box cannot hold 5K+ RPS or survive a crash",
    outNote: "Tiny boxes waste overhead per node",
    hybridNote: "Winner! Medium nodes × 4 = 10× cost + N+1 ✓",
  },
] as const;

export function ScaleChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "up",
      label: "Scale Up (Vertical — 1 Bigger Box)",
      icon: "/icons/scaling/vertical-tower.jpg",
      y: 18,
      note: c.upNote,
      path: "M 164 91 L 256 91 L 256 42 L 326 42",
      isWin: c.winner === "up",
    },
    {
      key: "out",
      label: "Scale Out (Horizontal — LB + Fleet)",
      icon: "/icons/scaling/horizontal-fleet.jpg",
      y: 74,
      note: c.outNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "out",
    },
    {
      key: "hybrid",
      label: "Hybrid (Right-Sized Boxes × N+1)",
      icon: "/icons/scaling/horizontal-fleet.jpg",
      y: 130,
      note: c.hybridNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "hybrid",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real engineering workloads to Vertical Scaling (Scale Up), Horizontal Scaling (Scale Out), or a Hybrid fleet in seconds.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Vertical, Horizontal, and Hybrid scaling choices for ${c.title}`}>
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
              <text x="382" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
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
    say: "Point at the Scaling Hub: When traffic outgrows one server, I compare Vertical Scaling (Scale Up — bigger CPU/RAM, simple start) vs Horizontal Scaling (Scale Out — stateless fleet behind a LB (Load Balancer) with N+1 crash headroom), and usually combine both in a hybrid plan.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Difference",
    say: "Point at Branch 1 (Scale Up vs Scale Out): Vertical scaling adds more CPU (Central Processing Unit) and RAM (Random Access Memory) to one box — zero code change, but a hard ceiling and SPOF (Single Point Of Failure). Horizontal scaling adds more boxes behind a LB (Load Balancer) for linear growth and crash survival.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Stateless",
    say: "Point at Branch 2 (Stateless Fleet): Scaling out only works if any server can handle any request. Keep user sessions and uploads out of local RAM (Random Access Memory) — store them in a shared DB (Database), Redis cache, or object storage.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Limits",
    say: "Point at Branch 3 (Limits & Bottlenecks): Vertical scaling hits a hardware ceiling and non-linear top-end pricing. Horizontal scaling removes the app-tier ceiling, but the shared DB (Database) and LB (Load Balancer) still need redundancy, read replicas, or sharding.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Hybrid Plan",
    say: "Point at Branch 3 wire (N+1 Hybrid): In production, I right-size each box vertically first, then scale out horizontally with N+1 spares. For an example 5,000 RPS (Requests Per Second) target, 4 Medium servers survive losing 1 box at 83% load for 10× cost — far cheaper than 3 Large boxes at 18×.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What is the difference between vertical and horizontal scaling?",
    a: "Vertical (Scale Up) upgrades one box with more CPU/RAM; Horizontal (Scale Out) adds more identical boxes behind a LB (Load Balancer).",
  },
  {
    tab: 2,
    q: "Q2 · Why must horizontally scaled servers be stateless?",
    a: "Because the LB (Load Balancer) can route consecutive requests to different boxes — shared sessions belong in Redis or a DB (Database).",
  },
  {
    tab: 3,
    q: "Q3 · What stops vertical scaling, and what limits horizontal scaling?",
    a: "Vertical hits a hardware ceiling, steep cost curve, and SPOF (Single Point Of Failure); horizontal hits the shared DB (Database) bottleneck.",
  },
  {
    tab: 4,
    q: "Q4 · How do real teams combine both with N+1 capacity planning?",
    a: "Pick a cost-efficient node size (Medium), run enough copies so N-1 boxes still cover peak traffic, and auto-scale for spikes.",
  },
] as const;

const PITCH_30S =
  "When traffic outgrows one machine, we have two levers: Vertical Scaling (Scale Up) adds more CPU (Central Processing Unit) and RAM (Random Access Memory) to one box, while Horizontal Scaling (Scale Out) adds more identical servers behind a LB (Load Balancer). I start by scaling up while traffic is small because it requires zero code changes, especially for a primary DB (Database). Once we need high availability or outgrow one box's hardware ceiling and rising cost curve, I scale out horizontally with stateless app servers storing sessions in a shared store, plus N+1 spare capacity so losing any single server never causes an outage. In production, a hybrid fleet of right-sized nodes gives the best cost and resilience.";

const MEMORY_PILLS = [
  "Scale Up = Bigger Box (Simple, SPOF)",
  "Scale Out = More Boxes + LB (Resilient)",
  "Stateless App Tier → Shared DB/Cache",
  "Plan N+1 Spare for Crash Survival",
  "Primary DB: Scale Up First, Then Replicas",
  "Hybrid Fleet = Right-Sized Nodes × N+1",
];

export function ScaleInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showDiff = idx === 0 || idx === 1;
  const showStateless = idx === 0 || idx === 2;
  const showHybrid = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Growing Traffic to Scale Up vs Scale Out, Stateless Fleet + Shared DB (Database), and Limits + N+1 Hybrid Capacity Planning.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Scaling Hub to Scale Up vs Out, Stateless Fleet, and Limits plus Hybrid N+1 Plan">
          {/* Zero-overlap PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Scaling Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/scaling/horizontal-fleet.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Scaling Plan</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Peak RPS + Uptime</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showDiff ? "#1e3568" : "#d6cfc4"} strokeWidth={showDiff ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showStateless ? "#244019" : "#d6cfc4"} strokeWidth={showStateless ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showHybrid ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showHybrid ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showDiff && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showStateless && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showHybrid && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Hybrid Pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="150" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="271" y="217" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                4× Med (10×) · N+1 ✓
              </text>
            </g>
          )}

          {/* Branch 1: Scale Up vs Scale Out */}
          <g opacity={showDiff ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/scaling/vertical-tower.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Scale Up vs Scale Out</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">1 Bigger Box vs Many Behind LB</text>
          </g>

          {/* Branch 2: Stateless Fleet */}
          <g opacity={showStateless ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/scaling/horizontal-fleet.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Stateless + Shared Store</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Zero Local Sessions · Any Box Serves</text>
          </g>

          {/* Branch 3: Limits & Hybrid N+1 */}
          <g opacity={showHybrid ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/scaling/vertical-tower.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Limits &amp; Hybrid N+1</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Ceiling · DB Bottleneck · N-1 Safe</text>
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
          <small>Step 1 · Start Simple</small>
          <span>Scale up vertically while small or for the primary DB (Database).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Remove SPOF</small>
          <span>Make app servers stateless and scale out behind a redundant LB (Load Balancer).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Size N+1</small>
          <span>Pick cost-efficient nodes with one spare so a crash never drops traffic.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I scale up first for simplicity on small services and primary databases, then scale out stateless app tiers behind a redundant LB (Load Balancer) with N+1 headroom so a single server failure never causes downtime.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will just keep buying a bigger server forever, or add more app servers without making them stateless or checking the shared database.&rdquo;
        </div>
      </div>
    </div>
  );
}
