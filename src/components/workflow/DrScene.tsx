"use client";

/*
 * Bespoke white-stage visual scenes for Disaster Recovery (RPO & RTO):
 *   1. DrPillarsScene   (Step 1, moments: 2) — 2 core DR metrics (RPO vs RTO) + synced timeline SVG + At a glance 4-pointer card
 *   2. DrMetricsScene   (Step 2, moments: 7) — What, Why, RPO Timeline, RTO Timeline, PITR WAL Logs, 3-2-1 Backups, Cost Curve
 *   3. DrTiersScene     (Step 3, moments: 7) — 4 DR Tiers ladder, Backup/Restore, Pilot Light, Warm Standby, Multi-Site, Ransomware, Restore Test
 *   4. DrDrillsScene    (Step 4, moments: 4) — 2x2 Next-synced spotlight grid for all 4 DR tiers + top/bottom rim anchors
 *   5. DrChooseScene    (Step 5, moments: 4) — 4 real-world workloads + animated winning DR tier lane
 *   6. DrInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DrScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO CORE METRICS: RPO vs RTO (moments: 2)
 * ========================================================================== */

const DR_PILLARS = [
  {
    id: "client" as const,
    title: "1 · RPO (Data Loss)",
    icon: "/icons/dr/backup-vault.jpg",
    badge: "1 of 2",
    meta: "Looks backward from a crash: the maximum age of lost data your business can survive",
    heading: "RPO (Recovery Point Objective) — At a glance",
    tag: "Backward Window · Data Loss",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Autosave in a document editor: if your laptop dies and autosave runs every 5 minutes, you lose at most 5 minutes of typing.",
      },
      {
        label: "What it measures",
        text: "Time gap between the last safe backup or replicated write and the exact moment the crash strikes.",
      },
      {
        label: "How to shrink RPO",
        text: "Move from nightly snapshots (24 hr) to continuous WAL (Write-Ahead Log) shipping (minutes) or synchronous cross-region replication (~0 s).",
      },
      {
        label: "Business cost",
        text: "Lower RPO (Recovery Point Objective) requires faster replication links and adds write latency when waiting for remote disk confirmation.",
      },
    ],
    pro: "Sets a clear, testable ceiling on how many orders, messages, or transactions can ever vanish in a regional outage.",
    con: "Promising zero data loss (RPO = 0) across distant regions forces synchronous writes that slow down every everyday user click.",
  },
  {
    id: "server" as const,
    title: "2 · RTO (Downtime)",
    icon: "/icons/dr/failover-switch.jpg",
    badge: "2 of 2",
    meta: "Looks forward from a crash: the maximum outage clock before users are back online",
    heading: "RTO (Recovery Time Objective) — At a glance",
    tag: "Forward Window · Downtime",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A hospital backup generator: when city power cuts, lights must flip back on within 10 seconds — not 4 hours.",
      },
      {
        label: "What it measures",
        text: "Total elapsed minutes from failure detection through database promotion, app boot, DNS (Domain Name System) switch, and healthy traffic.",
      },
      {
        label: "How to shrink RTO",
        text: "Keep standby servers pre-warmed (Pilot Light, Warm Standby, or Multi-Site Active-Active) and automate failover scripts.",
      },
      {
        label: "Business cost",
        text: "Lower RTO (Recovery Time Objective) means paying for idle backup compute in a second region 24/7 before any disaster happens.",
      },
    ],
    pro: "Aligns engineering runbooks with SLA (Service Level Agreement) promises so teams know whether manual restore or instant failover is required.",
    con: "Teams often underestimate real RTO because they forget DNS (Domain Name System) TTL (Time To Live) caching, cold caches, and human approval delays.",
  },
] as const;

export function DrPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DR_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DR_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate the two clocks of DR (Disaster Recovery): RPO (Recovery Point Objective — how much data you can lose looking backward) and RTO (Recovery Time Objective — how long you can stay offline looking forward).
        </span>
      </div>

      <div className={s.grid2}>
        {DR_PILLARS.map((p, i) => {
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

        {/* Synced animated mini overview SVG: Crash bolt with RPO backward vs RTO forward window */}
        <div className={s.miniVisualBox}>
          <svg
            className={s.svg}
            viewBox="0 0 680 122"
            role="img"
            aria-label="Disaster Recovery timeline comparing the backward RPO data-loss window and forward RTO downtime recovery window around a crash event"
          >
            {/* Base timeline rail */}
            <line x1="60" y1="62" x2="620" y2="62" stroke="#cdbfab" strokeWidth="3" strokeLinecap="round" />

            {/* RPO backward span */}
            <rect
              x="92"
              y="46"
              width="228"
              height="32"
              rx="10"
              fill={idx === 0 ? "#dfebf9" : "#f7f4ee"}
              stroke={idx === 0 ? "#1e3568" : "#cdbfab"}
              strokeWidth={idx === 0 ? "2" : "1.3"}
              opacity={idx === 0 ? 1 : 0.55}
            />
            <text x="206" y="66" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={idx === 0 ? "#1e3568" : "#6f665c"}>
              ← RPO · Max Data Loss →
            </text>

            {/* RTO forward span */}
            <rect
              x="360"
              y="46"
              width="228"
              height="32"
              rx="10"
              fill={idx === 1 ? "#e2f2d7" : "#f7f4ee"}
              stroke={idx === 1 ? "#244019" : "#cdbfab"}
              strokeWidth={idx === 1 ? "2" : "1.3"}
              opacity={idx === 1 ? 1 : 0.55}
            />
            <text x="474" y="66" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={idx === 1 ? "#244019" : "#6f665c"}>
              ← RTO · Max Downtime →
            </text>

            {/* Animated pulse dot on active window BEFORE milestone nodes */}
            {idx === 0 ? (
              <circle className={s.motionDot} r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 320 34 L 92 34" />
              </circle>
            ) : (
              <circle className={s.motionDot} r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 360 34 L 588 34" />
              </circle>
            )}

            {/* Left node: Last Backup */}
            <circle cx="92" cy="62" r="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
            <text x="92" y="66" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3568">B</text>
            <text x="92" y="102" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Last Backup</text>
            <text x="92" y="114" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">11:45 AM</text>

            {/* Center node: Crash Bolt */}
            <circle cx="340" cy="62" r="18" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
            <text x="340" y="67" textAnchor="middle" fontSize="14" fontWeight="900" fill="#a8402f">⚡</text>
            <text x="340" y="20" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">Crash Strikes</text>
            <text x="340" y="102" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">12:00 PM</text>
            <text x="340" y="114" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">Region outage</text>

            {/* Right node: Back Online */}
            <circle cx="588" cy="62" r="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
            <text x="588" y="66" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#244019">✓</text>
            <text x="588" y="102" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Back Online</text>
            <text x="588" y="114" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">12:10 PM</text>

            {/* Active highlight label */}
            {idx === 0 ? (
              <text x="206" y="22" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                15 min of writes at risk (Look Backward)
              </text>
            ) : (
              <text x="474" y="22" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                10 min recovery clock (Look Forward)
              </text>
            )}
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
 * 2. STEP 2 — RPO, RTO, PITR LOGS, 3-2-1 RULE & COST CURVE (moments: 7)
 * ========================================================================== */

const METRICS_STEPS = [
  {
    pill: "1 · What",
    state: "2 clocks · 1 crash",
    tone: "info" as const,
    note: "DR (Disaster Recovery) plans how your app survives a whole data-center fire, cloud region outage, or ransomware attack. RPO (Recovery Point Objective) caps lost data looking backward from the crash; RTO (Recovery Time Objective) caps downtime looking forward until traffic resumes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why",
    state: "HA ≠ DR",
    tone: "warn" as const,
    note: "HA (High Availability) handles a single dead server inside one city, whereas DR (Disaster Recovery) survives an entire region going dark or a bad script deleting every table. Without a DR target, teams either overspend 5x on idle servers or lose days of customer orders.",
    anchor: { x: 500, y: 18 },
  },
  {
    pill: "3 · RPO Timeline",
    state: "Look backward",
    tone: "info" as const,
    note: "RPO (Recovery Point Objective) runs backward from the crash bolt to the last durable copy. If backups run every 15 minutes and the crash hits at 12:00 PM, transactions from 11:45 AM to 12:00 PM are lost — your RPO is 15 minutes.",
    anchor: { x: 206, y: 18 },
  },
  {
    pill: "4 · RTO Timeline",
    state: "Look forward",
    tone: "ok" as const,
    note: "RTO (Recovery Time Objective) runs forward from 12:00 PM until users see healthy responses again. It includes alert detection (2 min), DB (Database) promotion (3 min), app spin-up (3 min), and DNS (Domain Name System) cutover (2 min) = 10 min total RTO.",
    anchor: { x: 474, y: 18 },
  },
  {
    pill: "5 · PITR Logs",
    state: "Replay to 11:59:58",
    tone: "db" as const,
    note: "PITR (Point-In-Time Recovery) combines a base snapshot (00:00 AM) with continuous WAL (Write-Ahead Log) segments. If someone accidentally drops a production table at 12:00:00 PM, you scrub back and replay WAL logs right up to 11:59:58 AM — achieving near-zero RPO!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · 3-2-1 Backups",
    state: "3 copies · 2 media · 1 offsite",
    tone: "ok" as const,
    note: "Follow the golden 3-2-1 Backup Rule: keep 3 total copies of data (1 live + 2 backups), store them on 2 different storage types (e.g., SSD block volumes + cloud object storage), with at least 1 copy offsite in another region and locked with WORM (Write Once Read Many) immutability.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "7 · Cost Curve",
    state: "Exponential near zero",
    tone: "bad" as const,
    note: "Shrinking RPO (Recovery Point Objective) and RTO (Recovery Time Objective) from hours to minutes is affordable, but chasing RPO = 0 and RTO = 0 multiplies infrastructure cost exponentially — requiring active-active multi-region compute, synchronous replication, and constant chaos testing.",
    anchor: { x: 520, y: 18 },
  },
];

export function DrMetricsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), METRICS_STEPS.length - 1);
  const step = METRICS_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx <= 3
      ? "Crash Timeline: RPO (Backward) vs RTO (Forward)"
      : idx === 4
        ? "PITR: Base Snapshot + Continuous WAL Scrubber"
        : idx === 5
          ? "The 3-2-1 Immutable Backup Rule"
          : "DR Cost Curve: Exponential Spike Near Zero";

  const stageBadgeText =
    idx === 0
      ? "RPO & RTO"
      : idx === 1
        ? "HA vs DR"
        : idx === 2
          ? "RPO = 15 min"
          : idx === 3
            ? "RTO = 10 min"
            : idx === 4
              ? "WAL Replay"
              : idx === 5
                ? "3-2-1 Rule"
                : "Cost vs Speed";

  const stageBadgeTone =
    idx === 0 || idx === 2
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 3 || idx === 5
          ? "server"
          : idx === 4
            ? "db"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Walk through the full DR (Disaster Recovery) clock: RPO (Recovery Point Objective), RTO (Recovery Time Objective), WAL (Write-Ahead Log) PITR (Point-In-Time Recovery), the 3-2-1 Backup Rule, and why near-zero targets get expensive fast.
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
              aria-label="Disaster Recovery metrics timeline showing RPO backward data loss window, RTO forward recovery window, PITR WAL scrubber, 3-2-1 backup copies, and exponential cost curve"
            >
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEPS 0, 2, 3: HORIZONTAL CRASH TIMELINE */}
              {(idx === 0 || idx === 2 || idx === 3) && (
                <>
                  {/* Main horizontal axis */}
                  <line x1="56" y1="114" x2="624" y2="114" stroke="#cdbfab" strokeWidth="3.2" strokeLinecap="round" />

                  {/* RPO Window Box */}
                  <rect
                    x="86"
                    y="72"
                    width="230"
                    height="84"
                    rx="14"
                    fill={idx === 3 ? "#f7f4ee" : "#dfebf9"}
                    stroke={idx === 2 ? "#1e3568" : idx === 0 ? "#1e3568" : "#cdbfab"}
                    strokeWidth={idx === 2 ? "2.4" : "1.6"}
                    opacity={idx === 3 ? 0.42 : 1}
                  />
                  <text x="201" y="99" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 3 ? "#6f665c" : "#1e3568"}>
                    ← RPO Window →
                  </text>
                  <text x="201" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">
                    Max acceptable data loss
                  </text>
                  <rect x="132" y="128" width="138" height="20" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="201" y="142" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">
                    Example: 15 min writes
                  </text>

                  {/* RTO Window Box */}
                  <rect
                    x="364"
                    y="72"
                    width="230"
                    height="84"
                    rx="14"
                    fill={idx === 2 ? "#f7f4ee" : "#e2f2d7"}
                    stroke={idx === 3 ? "#244019" : idx === 0 ? "#244019" : "#cdbfab"}
                    strokeWidth={idx === 3 ? "2.4" : "1.6"}
                    opacity={idx === 2 ? 0.42 : 1}
                  />
                  <text x="479" y="99" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 2 ? "#6f665c" : "#244019"}>
                    ← RTO Window →
                  </text>
                  <text x="479" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">
                    Max acceptable downtime
                  </text>
                  <rect x="410" y="128" width="138" height="20" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="479" y="142" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Example: 10 min outage
                  </text>

                  {/* Animated pulses painted BEFORE milestone badges */}
                  {(idx === 0 || idx === 2) && (
                    <circle className={s.motionDot} r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 316 56 L 86 56" />
                    </circle>
                  )}
                  {(idx === 0 || idx === 3) && (
                    <circle className={s.motionDot} r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 364 56 L 594 56" />
                    </circle>
                  )}

                  {/* Left Milestone: Last Backup */}
                  <rect x="20" y="176" width="136" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="88" y="195" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">Last Backup</text>
                  <text x="88" y="210" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">11:45 AM · Safe copy</text>
                  <circle cx="86" cy="114" r="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />

                  {/* Center Milestone: Crash Bolt */}
                  <circle cx="340" cy="114" r="22" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <text x="340" y="121" textAnchor="middle" fontSize="18" fontWeight="900" fill="#a8402f">⚡</text>
                  <rect x="266" y="22" width="148" height="28" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="40" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">
                    Crash Hits · 12:00 PM
                  </text>

                  {/* Right Milestone: Back Online */}
                  <rect x="524" y="176" width="136" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="592" y="195" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Back Online ✓</text>
                  <text x="592" y="210" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">12:10 PM · Traffic live</text>
                  <circle cx="594" cy="114" r="11" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />

                  {/* Bottom breakdown strip tailored to step 0 / 2 / 3 */}
                  {idx === 0 && (
                    <>
                      <rect x="174" y="182" width="332" height="38" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="340" y="205" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                        RPO = &ldquo;How much data can vanish?&rdquo; · RTO = &ldquo;How long offline?&rdquo;
                      </text>
                    </>
                  )}
                  {idx === 2 && (
                    <>
                      <rect x="174" y="178" width="332" height="44" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                      <text x="340" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">
                        Shrink RPO: Nightly (24 hr) → WAL Ship (5 min) → Sync (~0 s)
                      </text>
                      <text x="340" y="212" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                        RPO depends on replication frequency &amp; durability mode
                      </text>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <rect x="174" y="178" width="332" height="44" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                      <text x="340" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                        RTO Clock = Detect (2m) + Promote DB (3m) + Boot (3m) + DNS (2m)
                      </text>
                      <text x="340" y="212" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                        RTO depends on warm standby readiness &amp; automation
                      </text>
                    </>
                  )}

                  {/* Footer takeaway bar */}
                  <rect x="128" y="232" width="424" height="26" rx="12" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="340" y="249" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f473f">
                    Last Backup ← RPO (Data Loss) → Crash ⚡ ← RTO (Downtime) → Back Online
                  </text>
                </>
              )}

              {/* STEP 1: WHY DR? HA (1 AZ) vs DR (CROSS-REGION) */}
              {idx === 1 && (
                <>
                  {/* Left: HA inside 1 region */}
                  <rect x="20" y="28" width="298" height="196" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="169" y="54" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    HA (High Availability)
                  </text>
                  <text x="169" y="71" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Same city / same cloud region
                  </text>
                  <rect x="40" y="84" width="118" height="62" rx="11" fill="#fff" stroke="#9bbbe8" strokeWidth="1.4" />
                  <text x="99" y="109" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">AZ-1 (Primary)</text>
                  <text x="99" y="127" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">1 server dies ✕</text>
                  <rect x="180" y="84" width="118" height="62" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="239" y="109" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">AZ-2 (Replica)</text>
                  <text x="239" y="127" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Takes over ✓</text>
                  <rect x="40" y="160" width="258" height="46" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="169" y="179" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    Fixes: Single disk or rack failure
                  </text>
                  <text x="169" y="195" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">
                    Fails if: Whole region loses power or DROP TABLE
                  </text>

                  {/* Center VS badge */}
                  <circle cx="340" cy="126" r="18" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="131" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#6b4910">VS</text>

                  {/* Right: DR across regions */}
                  <rect x="362" y="28" width="298" height="196" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="511" y="54" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    DR (Disaster Recovery)
                  </text>
                  <text x="511" y="71" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Separate region + isolated vault
                  </text>
                  <rect x="382" y="84" width="118" height="62" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="441" y="109" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">US-East Outage</text>
                  <text x="441" y="127" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">Whole region down</text>
                  <rect x="522" y="84" width="118" height="62" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="581" y="109" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">US-West DR ✓</text>
                  <text x="581" y="127" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Restores cleanly</text>
                  <rect x="382" y="160" width="258" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="511" y="179" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Fixes: Region blackout, hurricane, ransomware
                  </text>
                  <text x="511" y="195" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Governed by explicit RPO &amp; RTO contracts ✓
                  </text>

                  <rect x="150" y="234" width="380" height="24" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="250" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    HA keeps you up during tiny glitches · DR saves the company!
                  </text>
                </>
              )}

              {/* STEP 4: PITR (POINT-IN-TIME RECOVERY) WAL SCRUBBER */}
              {idx === 4 && (
                <>
                  {/* Top WAL stream rail */}
                  <rect x="20" y="24" width="640" height="122" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="340" y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">
                    PITR (Point-In-Time Recovery) = Base Snapshot + WAL (Write-Ahead Log) Replay
                  </text>

                  {/* Replay rail */}
                  <line x1="68" y1="96" x2="612" y2="96" stroke="#c5afe8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="68" y1="96" x2="492" y2="96" stroke="#4f3285" strokeWidth="4.5" strokeLinecap="round" />

                  {/* Animated replay dot */}
                  <circle className={s.motionDot} r="4.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 68 96 L 492 96" />
                  </circle>

                  {/* Base Snapshot node */}
                  <rect x="34" y="68" width="114" height="54" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="91" y="91" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Base Snapshot</text>
                  <text x="91" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">00:00 AM Full DB</text>

                  {/* WAL segments */}
                  {[
                    { x: 168, label: "WAL #1", time: "04:00" },
                    { x: 248, label: "WAL #2", time: "08:00" },
                    { x: 328, label: "WAL #3", time: "11:30" },
                    { x: 408, label: "WAL #4", time: "11:59" },
                  ].map((seg) => (
                    <g key={seg.label}>
                      <rect x={seg.x} y="76" width="68" height="40" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                      <text x={seg.x + 34} y="94" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">{seg.label}</text>
                      <text x={seg.x + 34} y="108" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">{seg.time}</text>
                    </g>
                  ))}

                  {/* Scrubber target marker at 11:59:58 */}
                  <polygon points="492,62 484,74 500,74" fill="#244019" />
                  <rect x="444" y="122" width="104" height="20" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="496" y="135" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">
                    Stop: 11:59:58 ✓
                  </text>

                  {/* Bad Drop Table Event */}
                  <rect x="526" y="68" width="118" height="54" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" />
                  <text x="585" y="91" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">DROP TABLE ⚡</text>
                  <text x="585" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">12:00:00 (Skipped)</text>

                  {/* Bottom explanation cards */}
                  <rect x="20" y="162" width="312" height="90" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="36" y="185" fontSize="11" fontWeight="800" fill="#244019">Why PITR Beats Plain Snapshots</text>
                  <text x="36" y="205" fontSize="9.6" fontWeight="700" fill="#2a2622">• Rewind to the exact second before human error</text>
                  <text x="36" y="222" fontSize="9.6" fontWeight="700" fill="#2a2622">• Replication copies mistakes; PITR undoes them!</text>
                  <text x="36" y="239" fontSize="9.2" fontWeight="700" fill="#244019">• Cuts RPO from 24 hours down to ~seconds ✓</text>

                  <rect x="348" y="162" width="312" height="90" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="364" y="185" fontSize="11" fontWeight="800" fill="#6b4910">Real Production Tools</text>
                  <text x="364" y="205" fontSize="9.6" fontWeight="700" fill="#2a2622">• PostgreSQL WAL archiving (pgBackRest / WAL-G)</text>
                  <text x="364" y="222" fontSize="9.6" fontWeight="700" fill="#2a2622">• MySQL Binary Logs + AWS RDS Automated PITR</text>
                  <text x="364" y="239" fontSize="9.2" fontWeight="700" fill="#6b4910">• Needs regular full snapshots so replay stays fast</text>
                </>
              )}

              {/* STEP 5: 3-2-1 BACKUP RULE */}
              {idx === 5 && (
                <>
                  {/* Card 1: 3 Copies */}
                  <rect x="20" y="28" width="202" height="172" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <circle cx="121" cy="64" r="22" fill="#fff" stroke="#1e3568" strokeWidth="2" />
                  <text x="121" y="72" textAnchor="middle" fontSize="20" fontWeight="900" fill="#1e3568">3</text>
                  <text x="121" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Total Copies</text>
                  <text x="121" y="126" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">1 Primary Live DB</text>
                  <text x="121" y="143" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">+ 2 Independent Backups</text>
                  <rect x="36" y="160" width="170" height="26" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="121" y="177" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Survives 2 simultaneous faults</text>

                  {/* Card 2: 2 Media Types */}
                  <rect x="239" y="28" width="202" height="172" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <circle cx="340" cy="64" r="22" fill="#fff" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="72" textAnchor="middle" fontSize="20" fontWeight="900" fill="#4f3285">2</text>
                  <text x="340" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Different Media</text>
                  <text x="340" y="126" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">NVMe / Block Disk</text>
                  <text x="340" y="143" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">+ Cloud Object Storage</text>
                  <rect x="255" y="160" width="170" height="26" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="340" y="177" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">No single storage firmware bug</text>

                  {/* Card 3: 1 Offsite & Immutable */}
                  <rect x="458" y="28" width="202" height="172" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <circle cx="559" cy="64" r="22" fill="#fff" stroke="#244019" strokeWidth="2" />
                  <text x="559" y="72" textAnchor="middle" fontSize="20" fontWeight="900" fill="#244019">1</text>
                  <text x="559" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Offsite + Locked</text>
                  <text x="559" y="126" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Different Region &amp; Account</text>
                  <text x="559" y="143" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">+ WORM Object Lock</text>
                  <rect x="474" y="160" width="170" height="26" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="559" y="177" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Blocks ransomware deletion ✓</text>

                  {/* Bottom 3-2-1-1-0 bonus callout */}
                  <rect x="86" y="216" width="508" height="36" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="238" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Modern 3-2-1-1-0 Upgrade: Add 1 immutable air-gapped vault &amp; 0 untested restore errors!
                  </text>
                </>
              )}

              {/* STEP 6: EXPONENTIAL COST CURVE */}
              {idx === 6 && (
                <>
                  {/* Chart container */}
                  <rect x="20" y="20" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  {/* Axes */}
                  <line x1="88" y1="208" x2="626" y2="208" stroke="#2a2622" strokeWidth="2" />
                  <line x1="88" y1="42" x2="88" y2="208" stroke="#2a2622" strokeWidth="2" />

                  {/* Axis labels */}
                  <text x="356" y="238" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    Stricter RPO &amp; RTO Targets (Hours → Minutes → Seconds → Near Zero) →
                  </text>
                  <text x="36" y="128" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f" transform="rotate(-90 36 128)">
                    Cloud Cost ($$$)
                  </text>

                  {/* Gridlines */}
                  <line x1="88" y1="164" x2="626" y2="164" stroke="#e2d6c6" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="88" y1="118" x2="626" y2="118" stroke="#e2d6c6" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="88" y1="72" x2="626" y2="72" stroke="#e2d6c6" strokeWidth="1" strokeDasharray="4 4" />

                  {/* Exponential cost curve path */}
                  <path
                    d="M 118 192 C 240 190, 390 176, 480 124 C 535 92, 568 62, 592 44"
                    stroke="#a8402f"
                    strokeWidth="3.2"
                    fill="none"
                    strokeLinecap="round"
                  />

                  {/* Animated dot climbing curve */}
                  <circle className={s.motionDot} r="5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion
                      dur="2.4s"
                      repeatCount="indefinite"
                      begin="-0.4s"
                      path="M 118 192 C 240 190, 390 176, 480 124 C 535 92, 568 62, 592 44"
                    />
                  </circle>

                  {/* 4 Tier points on the curve */}
                  <circle cx="140" cy="191" r="6.5" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <text x="140" y="177" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Backup/Restore</text>
                  <text x="140" y="221" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">Hours · $</text>

                  <circle cx="290" cy="183" r="6.5" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="290" y="168" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Pilot Light</text>
                  <text x="290" y="221" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">10–30 min · $$</text>

                  <circle cx="448" cy="140" r="6.5" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="424" y="124" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Warm Standby</text>
                  <text x="448" y="221" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6f665c">Minutes · $$$</text>

                  <circle cx="586" cy="50" r="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <rect x="410" y="34" width="162" height="36" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="491" y="50" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Multi-Site Active-Active</text>
                  <text x="491" y="63" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">Near-Zero RPO/RTO · $$$$</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="DR metrics steps">
                {METRICS_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />RPO (Data loss)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />RTO (Recovery)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />PITR WAL replay</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Crash / High cost</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {METRICS_STEPS.map((st, i) => (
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
 * 3. STEP 3 — THE 4 CLASSIC DR TIERS + RANSOMWARE & GAME DAYS (moments: 7)
 * ========================================================================== */

const TIER_STEPS = [
  {
    pill: "1 · 4 DR Tiers",
    state: "Cold → Hot ladder",
    tone: "info" as const,
    note: "Every cloud DR (Disaster Recovery) architecture sits on a 4-tier ladder from coldest and cheapest (Backup & Restore) to hottest and costliest (Multi-Site Active-Active). Moving right trades higher monthly standby compute for dramatically lower RPO (Recovery Point Objective) and RTO (Recovery Time Objective).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Backup/Restore",
    state: "0% idle · Hours RTO",
    tone: "info" as const,
    note: "Tier 1 — Backup & Restore: Zero standby servers run in Region B. Backups land in cross-region object storage, and on disaster you run IaC (Infrastructure as Code) to spin up fresh servers and load snapshots. Cheapest tier ($), but RPO and RTO take hours.",
    anchor: { x: 100, y: 18 },
  },
  {
    pill: "3 · Pilot Light",
    state: "~15% idle · 10–30m RTO",
    tone: "warn" as const,
    note: "Tier 2 — Pilot Light: Like a gas stove pilot flame, your core DB (Database) continuously replicates to Region B, while app servers stay turned OFF. When Region A dies, you boot app fleets from pre-baked images and promote the replica — ~10–30 min RTO, low cost ($$).",
    anchor: { x: 260, y: 18 },
  },
  {
    pill: "4 · Warm Standby",
    state: "~40% idle · 1–5m RTO",
    tone: "ok" as const,
    note: "Tier 3 — Warm Standby: A scaled-down but fully live copy of your entire app + DB (Database) runs in Region B 24/7. During a disaster, you simply auto-scale Region B to 100% and shift DNS (Domain Name System) traffic — achieving ~1–5 min RTO and seconds RPO ($$$).",
    anchor: { x: 420, y: 18 },
  },
  {
    pill: "5 · Multi-Site",
    state: "100% live · ~0s RTO",
    tone: "bad" as const,
    note: "Tier 4 — Multi-Site Active-Active: Both Region A and Region B serve real user traffic simultaneously at full capacity. If one region vanishes, global load balancers route 100% to the survivor in seconds (~0 s RTO) — highest reliability, highest cost and conflict-handling complexity ($$$$).",
    anchor: { x: 580, y: 18 },
  },
  {
    pill: "6 · Ransomware",
    state: "Air-gapped WORM vault",
    tone: "bad" as const,
    note: "Ransomware attackers specifically hunt and delete online backups first! Defend with an air-gapped vault in a separate cloud account using WORM (Write Once Read Many) Object Lock — even a stolen root admin key cannot encrypt or erase locked snapshots before their retention timer expires.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "7 · Restore Test",
    state: "Game Day drills",
    tone: "ok" as const,
    note: "An untested backup is a wish, not a DR (Disaster Recovery) plan. Schedule quarterly Chaos Game Days: restore a real backup into an isolated sandbox, time the actual RTO (Recovery Time Objective) with a stopwatch, verify checksums, and fix broken runbooks before a real outage hits.",
    anchor: { x: 340, y: 18 },
  },
];

const TIER_LADDER = [
  {
    key: "backup",
    stepIdx: 1,
    name: "1 · Backup/Restore",
    computePct: 4,
    computeLabel: "0% idle compute",
    rpo: "RPO: Hours",
    rto: "RTO: Hours",
    cost: "$",
    fill: "#dfebf9",
    stroke: "#1e3568",
    barFill: "#9bbbe8",
    note: "Cold snapshots in S3/GCS",
  },
  {
    key: "pilot",
    stepIdx: 2,
    name: "2 · Pilot Light",
    computePct: 22,
    computeLabel: "DB live · Apps OFF",
    rpo: "RPO: Mins",
    rto: "RTO: 10–30m",
    cost: "$$",
    fill: "#fff3d6",
    stroke: "#b7852b",
    barFill: "#e2c179",
    note: "Boot apps on failover",
  },
  {
    key: "warm",
    stepIdx: 3,
    name: "3 · Warm Standby",
    computePct: 48,
    computeLabel: "~40% scaled copy",
    rpo: "RPO: Secs",
    rto: "RTO: 1–5m",
    cost: "$$$",
    fill: "#e2f2d7",
    stroke: "#244019",
    barFill: "#9ec57f",
    note: "Scale up + DNS switch",
  },
  {
    key: "active",
    stepIdx: 4,
    name: "4 · Multi-Site",
    computePct: 100,
    computeLabel: "100% Active-Active",
    rpo: "RPO: ~0 s",
    rto: "RTO: ~0 s",
    cost: "$$$$",
    fill: "#fce0dc",
    stroke: "#a8402f",
    barFill: "#e09a8e",
    note: "Both regions serve live",
  },
];

export function DrTiersScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TIER_STEPS.length - 1);
  const step = TIER_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx <= 4
      ? "The 4 Classic DR Tiers: Idle Compute vs Speed"
      : idx === 5
        ? "Ransomware Defense: Air-Gapped WORM Vault"
        : "Quarterly Game Day: Prove Your Real RTO";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Compare the 4 classic DR (Disaster Recovery) tiers side-by-side by idle compute cost, RPO (Recovery Point Objective), and RTO (Recovery Time Objective), then lock down backups against ransomware and verify restores with Game Days.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={idx === 5 ? "bad" : idx === 6 ? "server" : "client"}>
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
              aria-label="Side-by-side ladder of 4 Disaster Recovery tiers with idle compute bars, RPO and RTO badges, plus ransomware immutable vault and Game Day restore verification"
            >
              {/* Zero-overlap PanelLink outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEPS 0..4: 4-TIER LADDER */}
              {idx <= 4 && (
                <>
                  {/* Top progression arrow */}
                  <line x1="34" y1="242" x2="646" y2="242" stroke="#cdbfab" strokeWidth="2.4" strokeLinecap="round" />
                  <circle className={s.motionDot} r="4.2" fill="#244019" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.3s" repeatCount="indefinite" begin="-0.4s" path="M 34 242 L 646 242" />
                  </circle>
                  <rect x="210" y="230" width="260" height="24" rx="11" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="246" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                    Cold &amp; Cheap ($)  →  Hot &amp; Instant ($$$$)
                  </text>

                  {TIER_LADDER.map((tier, ti) => {
                    const x = 20 + ti * 164;
                    const highlighted = idx === 0 || idx === tier.stepIdx;
                    const barHeight = Math.max(8, Math.round((tier.computePct / 100) * 64));
                    const barY = 148 - barHeight;
                    return (
                      <g
                        key={tier.key}
                        opacity={highlighted ? 1 : 0.36}
                        style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                        onClick={() => pick(tier.stepIdx)}
                      >
                        <rect
                          x={x}
                          y="26"
                          width="152"
                          height="194"
                          rx="14"
                          fill={tier.fill}
                          stroke={idx === tier.stepIdx ? "#2a2622" : tier.stroke}
                          strokeWidth={idx === tier.stepIdx ? "2.4" : "1.6"}
                        />
                        <text x={x + 76} y="47" textAnchor="middle" fontSize="10.8" fontWeight="800" fill={tier.stroke}>
                          {tier.name}
                        </text>
                        <text x={x + 76} y="62" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                          {tier.note}
                        </text>

                        {/* Idle Compute Meter Container */}
                        <rect x={x + 24} y="74" width="104" height="76" rx="9" fill="#fff" stroke={tier.stroke} strokeWidth="1.2" />
                        <rect x={x + 36} y={barY} width="80" height={barHeight} rx="5" fill={tier.barFill} stroke={tier.stroke} strokeWidth="1.2" />
                        <text x={x + 76} y="88" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#6f665c">
                          STANDBY COMPUTE
                        </text>
                        <text x={x + 76} y="164" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#2a2622">
                          {tier.computeLabel}
                        </text>

                        {/* RPO / RTO / Cost badges */}
                        <rect x={x + 12} y="172" width="128" height="19" rx="8" fill="#fff" stroke={tier.stroke} strokeWidth="1.1" />
                        <text x={x + 76} y="185" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={tier.stroke}>
                          {tier.rpo} · {tier.rto}
                        </text>
                        <text x={x + 76} y="209" textAnchor="middle" fontSize="10.2" fontWeight="900" fill={tier.stroke}>
                          Cost: {tier.cost}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 5: RANSOMWARE IMMUTABLE AIR-GAPPED VAULT */}
              {idx === 5 && (
                <>
                  {/* Wire from Prod to Vault */}
                  <path d="M 224 114 L 444 114" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle className={s.motionDot} r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.3s" path="M 224 114 L 444 114" />
                  </circle>

                  {/* Left: Compromised Production Account */}
                  <rect x="20" y="34" width="204" height="164" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="92" y="44" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="122" y="122" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Prod Account (Breached)</text>
                  <text x="122" y="140" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Attacker steals admin keys</text>
                  <rect x="36" y="152" width="172" height="32" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="122" y="172" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                    Encrypts DB + local backups ✕
                  </text>

                  {/* Center Air-Gap Wall */}
                  <rect x="266" y="46" width="136" height="140" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" strokeDasharray="5 3" />
                  <text x="334" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Air-Gap Boundary</text>
                  <text x="334" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Separate AWS/GCP</text>
                  <text x="334" y="111" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">security account</text>
                  <rect x="280" y="126" width="108" height="44" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="334" y="145" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">DELETE API</text>
                  <text x="334" y="160" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">BLOCKED ✕</text>

                  {/* Right: Immutable WORM Vault */}
                  <rect x="444" y="34" width="216" height="164" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <image href="/icons/dr/backup-vault.jpg" x="522" y="44" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="552" y="122" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Immutable WORM Vault</text>
                  <text x="552" y="140" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Write Once Read Many Lock</text>
                  <rect x="462" y="152" width="180" height="32" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="552" y="172" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Clean restore guaranteed ✓
                  </text>

                  <rect x="90" y="216" width="500" height="34" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="237" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                    Write-only push + WORM (Write Once Read Many) lock = ransomware cannot touch backups!
                  </text>
                </>
              )}

              {/* STEP 6: RESTORE TEST & CHAOS GAME DAY */}
              {idx === 6 && (
                <>
                  {/* Connecting arrows */}
                  <path d="M 176 112 L 210 112" stroke="#2a2622" strokeWidth="2" fill="none" />
                  <path d="M 366 112 L 400 112" stroke="#2a2622" strokeWidth="2" fill="none" />
                  <path d="M 556 112 L 590 112" stroke="#244019" strokeWidth="2" fill="none" />
                  <circle className={s.motionDot} r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 98 112 L 590 112" />
                  </circle>

                  {/* 4 Game-Day Stages */}
                  <rect x="20" y="42" width="156" height="140" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="98" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1 · Pull Snapshot</text>
                  <text x="98" y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Fetch encrypted</text>
                  <text x="98" y="107" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">vault copy into</text>
                  <text x="98" y="122" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">isolated sandbox</text>
                  <rect x="36" y="140" width="124" height="24" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="98" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Start stopwatch</text>

                  <rect x="210" y="42" width="156" height="140" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="288" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">2 · Replay WAL</text>
                  <text x="288" y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Decrypt KMS keys,</text>
                  <text x="288" y="107" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">replay logs, check</text>
                  <text x="288" y="122" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">row checksums</text>
                  <rect x="226" y="140" width="124" height="24" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="288" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Catch corrupt files</text>

                  <rect x="400" y="42" width="156" height="140" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="478" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">3 · Failover Drill</text>
                  <text x="478" y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Simulate Region A</text>
                  <text x="478" y="107" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">blackout &amp; switch</text>
                  <text x="478" y="122" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">DNS + app traffic</text>
                  <rect x="416" y="140" width="124" height="24" rx="9" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                  <text x="478" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">Fix stale runbooks</text>

                  <rect x="590" y="42" width="70" height="140" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="625" y="98" textAnchor="middle" fontSize="18" fontWeight="900" fill="#244019">✓</text>
                  <text x="625" y="120" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">RTO</text>
                  <text x="625" y="135" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Proven!</text>

                  <rect x="86" y="206" width="508" height="40" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="230" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Golden Rule: If you have not timed a real restore this quarter, you do NOT have a DR plan!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="DR tier steps">
                {TIER_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Backup/Restore</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Pilot Light</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Warm Standby / Verified</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Multi-Site / Ransomware</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TIER_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 2x2 DR TIER DRILLS SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const DRILL_CARDS = [
  {
    pill: "1/4 · Backup/Restore",
    title: "1/4 · Backup & Restore",
    state: "RPO: Hours · RTO: Hours",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    standby: "0% Idle Compute ($)",
    flow: "Snapshots in Region B → Provision IaC → Restore DB",
    bestFor: "Internal wikis, dev tools, batch analytics",
    note: "Backup & Restore keeps zero standby compute running in Region B. During an outage, IaC (Infrastructure as Code) boots fresh servers and loads snapshots — lowest monthly bill ($), hours of RPO (Recovery Point Objective) and RTO (Recovery Time Objective).",
    x: 20,
    y: 24,
    anchor: { x: 176, y: 18 },
  },
  {
    pill: "2/4 · Pilot Light",
    title: "2/4 · Pilot Light",
    state: "RPO: Mins · RTO: 10–30m",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    standby: "DB Replicating · Apps OFF ($$)",
    flow: "Promote warm DB replica → Boot app fleet → Switch DNS",
    bestFor: "SaaS dashboards, B2B portals, order back-offices",
    note: "Pilot Light keeps your core DB (Database) continuously replicating in Region B while app containers stay off. On failover, promote the replica and spin up stateless app fleets in ~10–30 minutes.",
    x: 350,
    y: 24,
    anchor: { x: 506, y: 18 },
  },
  {
    pill: "3/4 · Warm Standby",
    title: "3/4 · Warm Standby",
    state: "RPO: Secs · RTO: 1–5m",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    standby: "~40% Live Scaled Copy ($$$)",
    flow: "Auto-scale live Region B → Flip DNS health check",
    bestFor: "E-commerce stores, ride-hailing, customer APIs",
    note: "Warm Standby runs a scaled-down but complete copy of your app + DB (Database) in Region B 24/7. Because code and caches are already warm, scaling to 100% and flipping DNS (Domain Name System) finishes in ~1–5 minutes.",
    x: 20,
    y: 146,
    anchor: { x: 176, y: 262 },
  },
  {
    pill: "4/4 · Multi-Site Active",
    title: "4/4 · Multi-Site Active-Active",
    state: "RPO: ~0s · RTO: ~0s",
    tone: "bad" as const,
    fill: "#fce0dc",
    stroke: "#a8402f",
    standby: "100% Both Regions Live ($$$$)",
    flow: "Global load balancer drains dead region in seconds",
    bestFor: "Global payment rails, banking, mission-critical auth",
    note: "Multi-Site Active-Active serves live user traffic from both Region A and Region B simultaneously. If one region fails, global routing shifts 100% to the survivor in seconds — near-zero RPO and RTO, but highest infrastructure and multi-master conflict cost.",
    x: 350,
    y: 146,
    anchor: { x: 506, y: 262 },
  },
] as const;

export function DrDrillsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DRILL_CARDS.length - 1);
  const current = DRILL_CARDS[idx];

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
          Spotlight each of the 4 DR (Disaster Recovery) failover drills in a 2×2 matrix so you can recite standby compute, failover sequence, and RPO / RTO numbers instantly.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Failover Drills: Cold to Active-Active</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "server" : "bad"}>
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

        {/* 1-line top strip synced with Next */}
        <div className={s.pillRowSingle} role="group" aria-label="DR drill selector">
          {DRILL_CARDS.map((card, i) => (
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

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 272"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Backup and Restore, Pilot Light, Warm Standby, and Multi-Site Active-Active failover drills"
            >
              {/* Dynamic top/bottom rim PanelLink anchor */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {DRILL_CARDS.map((card, i) => {
                const active = idx === i;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.38}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="310"
                      height="110"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={card.x + 14} y={card.y + 24} fontSize="11.4" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <rect x={card.x + 178} y={card.y + 10} width="120" height="20" rx="10" fill="#fff" stroke={card.stroke} strokeWidth="1.2" />
                    <text x={card.x + 238} y={card.y + 23} textAnchor="middle" fontSize="8.2" fontWeight="800" fill={card.stroke}>
                      {card.state}
                    </text>

                    <text x={card.x + 14} y={card.y + 47} fontSize="9.6" fontWeight="800" fill="#2a2622">
                      Standby: {card.standby}
                    </text>
                    <rect x={card.x + 12} y={card.y + 56} width="286" height="22" rx="8" fill="#fff" stroke={card.stroke} strokeWidth="1.1" />
                    <text x={card.x + 155} y={card.y + 71} textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#2a2622">
                      {card.flow}
                    </text>
                    <text x={card.x + 14} y={card.y + 97} fontSize="8.8" fontWeight="700" fill="#4f473f">
                      Best for: {card.bestFor}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{current.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {DRILL_CARDS.map((card, i) => (
              <div key={card.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{card.title}</b>
                  <span className={s.storyState} data-tone={card.tone}>{card.state}</span>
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
 * 5. STEP 5 — CHOOSE THE RIGHT DR TIER (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "wiki",
    title: "Internal Wiki",
    signal: "Company docs & onboarding notes — 4 hours downtime is fine, tiny budget",
    winner: "backup" as const,
    winnerTone: "client" as const,
    winnerLabel: "Backup & Restore",
    winnerTools: "Nightly Snapshots · Cross-Region Bucket · IaC",
    why: "An Internal Wiki does not generate per-minute checkout revenue. Backup & Restore costs pennies per gigabyte ($), stores encrypted nightly snapshots in another region, and restores cleanly in ~2–4 hours.",
    switchLater: "Upgrade to Pilot Light if the wiki hosts live on-call incident runbooks that engineers need during a regional outage.",
    backupNote: "Winner! Lowest cost ($) · 4 hr RTO fine ✓",
    pilotNote: "Unnecessary standby DB spend for internal docs",
    warmNote: "Overkill: paying 24/7 warm compute for a wiki",
    activeNote: "Way too costly ($$$$) for low-urgency notes",
  },
  {
    id: "ecommerce",
    title: "E-Commerce Store",
    signal: "Flash sales & checkout — losing 5 min of orders hurts revenue badly",
    winner: "warm" as const,
    winnerTone: "server" as const,
    winnerLabel: "Warm Standby",
    winnerTools: "Scaled-Down Region B · Async DB · Auto-Scale",
    why: "Warm Standby keeps a scaled-down copy of your storefront and replicated DB (Database) running in Region B. When Region A goes down, you scale up and flip DNS (Domain Name System) in ~2–5 minutes without paying double 100% compute all year.",
    switchLater: "Upgrade checkout & cart writes to Multi-Site Active-Active once global revenue exceeds tens of thousands of dollars per minute.",
    backupNote: "Hours offline = massive lost flash-sale revenue",
    pilotNote: "15–30 min boot delay still drops live shoppers",
    warmNote: "Winner! 1–5 min RTO + ~seconds RPO ✓",
    activeNote: "Double cost + inventory split-brain complexity",
  },
  {
    id: "payments",
    title: "Global Payments",
    signal: "Card authorizations & bank rails — zero lost ledger entries, instant failover",
    winner: "active" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Multi-Site Active",
    winnerTools: "Active-Active Regions · Sync Quorum · Global LB",
    why: "Global Payments have strict regulatory SLA (Service Level Agreement) targets where every second of downtime costs millions and zero committed transactions may vanish. Multi-Site Active-Active with synchronous quorum delivers ~0 s RPO and ~0 s RTO.",
    switchLater: "Keep non-critical reporting and monthly PDF statements on cheaper Warm Standby or Backup & Restore tiers so you only pay Active-Active for the payment core.",
    backupNote: "Unacceptable: hours of outage & lost ledger rows",
    pilotNote: "Too slow: 15 min outage breaches payment SLA",
    warmNote: "Async lag risks losing last seconds of debits",
    activeNote: "Winner! Near-zero RPO & RTO globally ✓",
  },
  {
    id: "medical",
    title: "Medical Records",
    signal: "Clinic charts & compliance — strict 15-min RTO + ransomware-proof vault",
    winner: "pilot" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Pilot Light + WORM",
    winnerTools: "Live DB Replica · Off App Fleet · WORM Vault",
    why: "Medical Records need low data loss (continuous DB replication + PITR) and fast ~10–15 min recovery without burning hospital budgets on 100% active-active fleets, paired with an immutable WORM (Write Once Read Many) vault to defeat ransomware.",
    switchLater: "Upgrade Emergency Room intake APIs to Warm Standby if clinicians require sub-minute failover during regional blackouts.",
    backupNote: "Hours of restore delay puts patient care at risk",
    pilotNote: "Winner! Live DB + fast boot + WORM lock ✓",
    warmNote: "Good option, but higher 24/7 idle server bill",
    activeNote: "Multi-master sync overkill for regional clinics",
  },
] as const;

export function DrChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "backup",
      label: "Backup & Restore ($)",
      y: 12,
      note: c.backupNote,
      path: "M 164 106 L 236 106 L 236 34 L 306 34",
      isWin: c.winner === "backup",
    },
    {
      key: "pilot",
      label: "Pilot Light ($$)",
      y: 62,
      note: c.pilotNote,
      path: "M 164 106 L 236 106 L 236 84 L 306 84",
      isWin: c.winner === "pilot",
    },
    {
      key: "warm",
      label: "Warm Standby ($$$)",
      y: 112,
      note: c.warmNote,
      path: "M 164 106 L 236 106 L 236 134 L 306 134",
      isWin: c.winner === "warm",
    },
    {
      key: "active",
      label: "Multi-Site Active ($$$$)",
      y: 162,
      note: c.activeNote,
      path: "M 164 106 L 236 106 L 236 184 L 306 184",
      isWin: c.winner === "active",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world workloads to the exact DR (Disaster Recovery) tier that balances downtime risk, RPO (Recovery Point Objective), RTO (Recovery Time Objective), and monthly cloud cost.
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

        <svg className={s.svg} viewBox="0 0 680 218" role="img" aria-label={`Comparing all 4 Disaster Recovery tiers for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="66" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="99" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="118" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Winning DR tier →</text>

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
          <circle className={s.motionDot} r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes with guaranteed clean gap before PICK ✓ pill */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.44}>
              <rect
                x="306"
                y={lane.y}
                width="358"
                height="44"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <text x="320" y={lane.y + 18} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="320" y={lane.y + 34} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 11} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="627" y={lane.y + 25} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>↗ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the DR (Disaster Recovery) Hub: Start every DR design by clarifying business RPO (Recovery Point Objective) and RTO (Recovery Time Objective) budgets, map them onto the 4-tier ladder (Backup/Restore → Multi-Site), and protect backups with an immutable WORM (Write Once Read Many) vault plus quarterly Game Days.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · RPO vs RTO",
    say: "Point at Branch 1 (RPO & RTO Clocks): RPO (Recovery Point Objective) looks backward from the crash and caps data loss (driven by snapshot/WAL frequency), while RTO (Recovery Time Objective) looks forward and caps downtime (driven by standby warmth and failover automation).",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Backup Untested",
    say: "Point at Branch 2 (4 DR Tiers & Cost): Never claim a tier works on paper alone — an untested backup fails from missing KMS encryption keys, schema drift, or slow terabyte downloads. Pick the cheapest tier that meets SLA (Service Level Agreement), and measure real restore time.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Ransomware",
    say: "Point at Branch 3 (Immutable Vault): Replicas alone do NOT stop ransomware or accidental DROP TABLE because deletions replicate instantly! Keep a 3-2-1 air-gapped vault in a separate account with WORM (Write Once Read Many) Object Lock and WAL (Write-Ahead Log) PITR (Point-In-Time Recovery).",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Game Day",
    say: "Point at Branch 3 bottom rim (Chaos Game Days): Prove your RTO (Recovery Time Objective) every quarter by failing over in a sandbox or staging region with a stopwatch, verifying data checksums, and updating DNS (Domain Name System) TTL (Time To Live) and runbooks before a real disaster hits.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What is the difference between RPO and RTO?",
    a: "RPO (Recovery Point Objective) looks backward to cap max data loss; RTO (Recovery Time Objective) looks forward to cap max outage downtime.",
  },
  {
    tab: 2,
    q: "Q2 · Why do teams fail even when they have nightly backups?",
    a: "Untested backups often have missing encryption keys, corrupted archives, or 8-hour restore times that violate a 30-minute RTO.",
  },
  {
    tab: 3,
    q: "Q3 · How do you protect DR backups against ransomware?",
    a: "Follow the 3-2-1 rule with an air-gapped vault in a separate cloud account locked by WORM (Write Once Read Many) immutability, plus WAL PITR.",
  },
  {
    tab: 4,
    q: "Q4 · How do you prove your DR plan actually works?",
    a: "Run quarterly Chaos Game Days: time a real backup restore and regional failover drill with a stopwatch, check row integrity, and patch runbooks.",
  },
] as const;

const PITCH_30S =
  "I design DR (Disaster Recovery) starting from business numbers, not tools. First, I clarify RPO (Recovery Point Objective — maximum acceptable data loss looking backward from a crash) and RTO (Recovery Time Objective — maximum downtime looking forward). Next, I match those targets to the right tier on the cost curve: Backup & Restore for hours-long tolerances, Pilot Light for 10 to 30 minutes, Warm Standby for 1 to 5 minutes, and Multi-Site Active-Active only when near-zero loss and downtime justify double compute. Because replication copies human errors and ransomware too, I pair continuous WAL (Write-Ahead Log) PITR (Point-In-Time Recovery) with a 3-2-1 air-gapped WORM (Write Once Read Many) immutable vault, and validate our real RTO every quarter with Chaos Game Day restore drills.";

const MEMORY_PILLS = [
  "RPO = Backward (Max Data Loss)",
  "RTO = Forward (Max Downtime)",
  "4 Tiers: Backup → Pilot → Warm → Active",
  "PITR = Snapshot + WAL Scrubber",
  "3-2-1 + Air-Gapped WORM Vault",
  "Untested Backup = Not a DR Plan",
];

export function DrInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showClocks = idx === 0 || idx === 1;
  const showTiers = idx === 0 || idx === 2;
  const showVault = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one clean 3-branch whiteboard in your interview: connect DR (Disaster Recovery) Plan to RPO &amp; RTO Clocks, the 4-Tier Cost Ladder, and Immutable WORM Vault + Quarterly Game Days.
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
          aria-label="Disaster Recovery interview whiteboard connecting DR Plan hub to RPO and RTO clocks, 4 DR tiers, and Immutable WORM Vault plus Game Days"
        >
          {/* Dynamic outer-rim PanelLink anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: DR Plan Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/dr/failover-switch.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">DR Plan Hub</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Primary ↔ Region B</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showClocks ? "#1e3568" : "#d6cfc4"} strokeWidth={showClocks ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showTiers ? "#b7852b" : "#d6cfc4"} strokeWidth={showTiers ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showVault ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showVault ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE branches */}
          {showClocks && (
            <circle className={s.motionDot} r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showTiers && (
            <circle className={s.motionDot} r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showVault && (
            <circle className={s.motionDot} r="4.3" fill={idx === 4 ? "#244019" : "#a8402f"} stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Branch 1: RPO & RTO Clocks */}
          <g opacity={showClocks ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/dr/backup-vault.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · RPO &amp; RTO Clocks</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">RPO (Data Loss) · RTO (Downtime)</text>
          </g>

          {/* Branch 2: 4 DR Tiers & Cost */}
          <g opacity={showTiers ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#6b4910">2 · 4 DR Tiers &amp; Cost</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Backup → Pilot → Warm → Active</text>
          </g>

          {/* Branch 3: Immutable Vault & Game Days */}
          <g opacity={showVault ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill={idx === 4 ? "#e2f2d7" : "#fce0dc"}
              stroke={idx === 4 ? "#244019" : idx === 3 ? "#a8402f" : "#2a2622"}
              strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/storage/object-bucket.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill={idx === 4 ? "#244019" : "#7c271b"}>
              3 · WORM Vault &amp; Game Days
            </text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">
              3-2-1 Air-Gap + WAL PITR + Drills
            </text>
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
          <span>Ask business RPO (max data loss) &amp; RTO (max downtime) first.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick Tier</small>
          <span>Choose Backup, Pilot Light, Warm Standby, or Multi-Site by SLA cost.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Prove It</small>
          <span>Add WORM immutable vault, WAL PITR, and quarterly Game Day drills.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I size DR (Disaster Recovery) from RPO (Recovery Point Objective) and RTO (Recovery Time Objective) budgets, pair WAL (Write-Ahead Log) PITR (Point-In-Time Recovery) with an air-gapped WORM (Write Once Read Many) vault, and verify our real RTO every quarter with Game Days.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We have Multi-AZ replication and nightly backups in the same account, so we automatically have zero data loss and instant disaster recovery.&rdquo;
        </div>
      </div>
    </div>
  );
}
