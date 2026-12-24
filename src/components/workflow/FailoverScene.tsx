"use client";

/*
 * Bespoke white-stage visual scenes for Fault Tolerance & Failover:
 *   1. FailoverPillarsScene    (Step 1, moments: 3) — 3 pillars + dynamic At a glance 4-pointer card
 *   2. FailoverStandbyScene    (Step 2, moments: 4) — Cold/Warm/Hot, Active-Active, RTO Clock, RPO & Replication
 *   3. FailoverCapacityScene   (Step 3, moments: 4) — 2-Zone (50%), 3-Zone (67%), Zone A Fails, Planned Failback
 *   4. FailoverSplitBrainScene (Step 4, moments: 4) — Network Partition, Quorum (2 of 3), Fencing Tokens, Zones to Regions
 *   5. FailoverChooseScene     (Step 5, moments: 4) — 4 real-world tiers + animated winning pattern
 *   6. FailoverInterviewScene  (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s pitch
 */

import { useState } from "react";
import s from "./FailoverScene.module.css";

/* ============================================================================
 * 1. STEP 1 — FAULT TOLERANCE & FAILOVER PILLARS (moments: 3)
 * ========================================================================== */

const FAILOVER_PILLARS = [
  {
    id: "client" as const,
    title: "1 · High Availability (HA) vs Fault Tolerance (FT)",
    icon: "/icons/failover/heartbeat-pulse.jpg",
    badge: "1 of 3",
    meta: "Recover in seconds (High Availability) vs zero user-visible drop (Fault Tolerance)",
    heading: "High Availability (HA) vs Fault Tolerance (FT) — At a glance",
    tag: "RTO · RPO · Nines",
    pointers: [
      { label: "Everyday analogy", text: "High Availability (HA) is a spare tire you swap in minutes; Fault Tolerance (FT) is twin jet engines that keep flying." },
      { label: "High Availability (HA)", text: "Accepts a brief blip (seconds) while a standby promotes and traffic shifts." },
      { label: "Fault Tolerance (FT)", text: "Zero dropped requests when a node dies — needs active replicas and higher cost." },
      { label: "Two key numbers", text: "RTO (Recovery Time Objective) = how fast service returns; RPO (Recovery Point Objective) = how much recent data you can lose." },
    ],
    pro: "Matching each tier to real RTO (Recovery Time Objective) and RPO (Recovery Point Objective) targets avoids overpaying for extra nines you do not need.",
    con: "Calling a hot standby 'fault tolerant' fails interviews — promotion still causes a short outage (High Availability, not Fault Tolerance).",
  },
  {
    id: "warn" as const,
    title: "2 · Standby & Failover",
    icon: "/icons/failover/standby-pair.jpg",
    badge: "2 of 3",
    meta: "Cold/Warm/Hot tiers, 4-stage RTO (Recovery Time Objective) clock, and replication lag",
    heading: "Standby & Failover — At a glance",
    tag: "Detect · Decide · Promote · Redirect",
    pointers: [
      { label: "Standby tiers", text: "Cold (hours), Warm (minutes), Hot (seconds), or Active-Active (no promotion)." },
      { label: "4-stage RTO (Recovery Time)", text: "Detect (6s) + Decide (2s) + Promote (5s) = 13s before clients even redirect." },
      { label: "DNS vs Virtual IP (VIP)", text: "30s DNS (Domain Name System) TTL (Time To Live) lands at 43s total; a floating Virtual IP (VIP, shared address) adds 3s to hit 16s total." },
      { label: "RPO (Recovery Point) & lag", text: "Async (200ms lag) loses 8 orders at 40 orders/second; semi-sync (+2ms) drops loss to 0." },
    ],
    pro: "Adding up all 4 failover stages turns a vague 'auto-failover' claim into a real RTO (Recovery Time Objective) budget.",
    con: "DNS (Domain Name System) caches can outlive TTL (Time To Live) limits, and semi-sync can silently fall back to async if a replica stalls.",
  },
  {
    id: "db" as const,
    title: "3 · Split-Brain & Disaster Recovery (DR)",
    icon: "/icons/failover/split-brain.jpg",
    badge: "3 of 3",
    meta: "Stop two primaries with quorum + fencing, then prove Disaster Recovery (DR) with drills",
    heading: "Split-Brain & Disaster Recovery (DR) — At a glance",
    tag: "Quorum · Fencing · Game Day",
    pointers: [
      { label: "Quorum vote", text: "Need a majority (2 of 3 nodes) to elect a primary — lone minority steps down." },
      { label: "Fencing tokens", text: "Storage tracks the highest epoch (42) and rejects stale writes from token 41." },
      { label: "Zones vs Regions", text: "Multi-AZ (Availability Zone) survives a datacenter power cut fast; multi-region covers whole-region loss." },
      { label: "Game Day drills", text: "Kill the primary on purpose and time recovery (e.g., 41s vs 60s target)." },
    ],
    pro: "Quorum + fencing (or STONITH — Shoot The Other Node In The Head) guarantees one writer at a time, and Game Days prove your RTO (Recovery Time Objective) is real.",
    con: "An untested failover runbook or 2-node cluster without a witness is a split-brain waiting to happen.",
  },
] as const;

export function FailoverPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FAILOVER_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = FAILOVER_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          When the orders primary dies at peak, master the 3 pillars: High Availability (HA) vs Fault Tolerance (FT), standby + Recovery Time / Point Objective (RTO / RPO) math, and split-brain + Disaster Recovery (DR) protection.
        </span>
      </div>

      <div className={s.grid3}>
        {FAILOVER_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — STANDBY TIERS, RTO CLOCK & RPO MATH (moments: 4)
 * ========================================================================== */

const STANDBY_STEPS = [
  {
    pill: "1 · Cold / Warm / Hot",
    state: "Hours → mins → secs",
    tone: "info" as const,
    note: "Cold standby is powered off (hours of Recovery Time Objective / RTO, cheapest). Warm runs small and scales up (minutes). Hot runs full-size in sync so promotion takes seconds — High Availability (HA), not zero-blip Fault Tolerance (FT).",
    anchor: { x: 556, y: 38 },
  },
  {
    pill: "2 · Active-Active",
    state: "Both zones serve live",
    tone: "ok" as const,
    note: "A load balancer splits live checkout traffic across Availability Zone A and Availability Zone B simultaneously. If Zone A dies, traffic drains to Zone B with no promotion wait — ideal for stateless services.",
    anchor: { x: 498, y: 30 },
  },
  {
    pill: "3 · RTO Clock (DNS vs VIP)",
    state: "DNS 43s vs VIP 16s",
    tone: "warn" as const,
    note: "Detect (2s × 3 = 6s) + Decide (2s) + Promote (5s) = 13s. Adding a 30s DNS (Domain Name System) TTL (Time To Live) hits 43s (passes 60s target, misses 20s). A floating Virtual IP (VIP, shared address) adds 3s → 16s total (passes both!).",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "4 · RPO & Replication",
    state: "8 lost vs 0 lost",
    tone: "bad" as const,
    note: "At 40 orders/second, async replication with 200ms lag loses 40 × 0.2 = 8 orders when the primary dies (Recovery Point Objective / RPO = 200ms). Semi-sync waits for 1 replica acknowledgment (+2ms commit) → 0 orders lost! Alert if it falls back to async.",
    anchor: { x: 456, y: 246 },
  },
];

export function FailoverStandbyScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), STANDBY_STEPS.length - 1);
  const step = STANDBY_STEPS[idx];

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
          Compare Cold, Warm, Hot, and Active-Active setups — then add up the 4 failover stages (RTO: Recovery Time Objective) and replication lag (RPO: Recovery Point Objective) with real numbers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Standby Tiers, RTO Clock &amp; RPO Math</span>
            <span className={s.stageBadge} data-tone="warn">16s VIP · 0 RPO</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Standby tiers, Active-Active routing, RTO breakdown for DNS vs VIP, and RPO math for async vs semi-sync">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: COLD / WARM / HOT */}
              {idx === 0 && (
                <>
                  {/* Connecting progression wire */}
                  <path d="M 224 140 L 240 140" stroke="#9c9184" strokeWidth="2" fill="none" />
                  <path d="M 440 140 L 456 140" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 224 140 L 456 140" />
                  </circle>

                  {/* Cold */}
                  <rect x="24" y="38" width="200" height="196" rx="15" fill="#f7f4ee" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="124" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f473f">Cold Standby</text>
                  <image href="/icons/acid/ledger.jpg" x="92" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="124" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5b534a">Powered off / backups</text>
                  <rect x="44" y="170" width="160" height="22" rx="11" fill="#fff" stroke="#cdbfab" strokeWidth="1.2" />
                  <text x="124" y="184" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#4f473f">RTO: Hours · Cost: $</text>
                  <text x="124" y="214" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#6f665c">Stale data until restored</text>

                  {/* Warm */}
                  <rect x="240" y="38" width="200" height="196" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Warm Standby</text>
                  <image href="/icons/storage/server-node.jpg" x="308" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6b4910">Small replica running</text>
                  <rect x="260" y="170" width="160" height="22" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="340" y="184" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">RTO: Minutes · Cost: $$</text>
                  <text x="340" y="214" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Scale up &amp; catch up log</text>

                  {/* Hot */}
                  <rect x="456" y="38" width="200" height="196" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="556" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Hot Standby ✓</text>
                  <image href="/icons/failover/standby-pair.jpg" x="524" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="556" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#244019">Full-size, synced live</text>
                  <rect x="476" y="170" width="160" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="556" y="184" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">RTO: Seconds · Cost: $$$</text>
                  <text x="556" y="214" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Ready, promoted on crash</text>
                </>
              )}

              {/* STEP 2: ACTIVE-ACTIVE */}
              {idx === 1 && (
                <>
                  {/* Wires from LB to Zone A & Zone B */}
                  <path d="M 186 112 L 266 112 L 266 78 L 340 78" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 186 156 L 266 156 L 266 194 L 340 194" stroke="#1e3568" strokeWidth="2.4" fill="none" />

                  {/* Animated packets painted BEFORE pills */}
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 186 112 L 266 112 L 266 78 L 340 78" />
                  </circle>
                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 186 156 L 266 156 L 266 194 L 340 194" />
                  </circle>

                  {/* Left: Load Balancer */}
                  <rect x="24" y="64" width="162" height="140" rx="15" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/failover/heartbeat-pulse.jpg" x="73" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="105" y="156" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7a4414">Load Balancer</text>
                  <text x="105" y="174" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Health checks + split</text>
                  <text x="105" y="191" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7a4414">No promotion wait!</text>

                  {/* Wire pills */}
                  <rect x="208" y="48" width="114" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="265" y="62" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">50% live traffic</text>

                  <rect x="208" y="206" width="114" height="22" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="265" y="220" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">50% live traffic</text>

                  {/* Right Top: Zone A */}
                  <rect x="340" y="30" width="316" height="94" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="356" y="46" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="428" y="66" fontSize="12.2" fontWeight="800" fill="#244019">Zone A · Active &amp; Serving ✓</text>
                  <text x="428" y="85" fontSize="9.8" fontWeight="600" fill="#244019">Handles live checkout requests</text>
                  <text x="428" y="103" fontSize="9.3" fontWeight="700" fill="#4f473f">Loss removes capacity, not service</text>

                  {/* Right Bottom: Zone B */}
                  <rect x="340" y="146" width="316" height="94" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="356" y="162" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="428" y="182" fontSize="12.2" fontWeight="800" fill="#1e3568">Zone B · Active &amp; Serving ✓</text>
                  <text x="428" y="201" fontSize="9.8" fontWeight="600" fill="#1e3568">Absorbs traffic immediately on drop</text>
                  <text x="428" y="219" fontSize="9.3" fontWeight="700" fill="#4f473f">Needs shared or mergeable state</text>
                </>
              )}

              {/* STEP 3: RTO CLOCK (DNS vs VIP) */}
              {idx === 2 && (
                <>
                  {/* Top shared 13s bar */}
                  <rect x="20" y="24" width="640" height="78" rx="15" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="38" y="46" fontSize="11.6" fontWeight="800" fill="#2a2622">
                    Stages 1–3 (Before Clients Redirect): 6s + 2s + 5s = 13s
                  </text>
                  {/* 3 segments */}
                  <rect x="38" y="58" width="220" height="30" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="148" y="77" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">1. Detect: 2s × 3 = 6s</text>

                  <rect x="266" y="58" width="118" height="30" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="325" y="77" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">2. Decide: 2s</text>

                  <rect x="392" y="58" width="160" height="30" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="472" y="77" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">3. Promote: 5s</text>

                  <rect x="560" y="58" width="82" height="30" rx="9" fill="#2a2622" />
                  <text x="601" y="77" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#fff">= 13s</text>

                  {/* Middle lane: DNS Redirect (43s) */}
                  <rect x="20" y="116" width="640" height="62" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="38" y="138" fontSize="11.2" fontWeight="800" fill="#7c271b">4a. DNS (Domain Name System) Redirect (+30s TTL / Time To Live) → 43s total</text>
                  <rect x="38" y="148" width="110" height="20" rx="8" fill="#2a2622" />
                  <text x="93" y="161" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#fff">13s base</text>
                  <rect x="152" y="148" width="268" height="20" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="286" y="161" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">+30s DNS TTL wait (caches can linger)</text>
                  <rect x="432" y="146" width="210" height="24" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="537" y="161" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#7c271b">60s target ✓ · 20s target ✕</text>

                  {/* Bottom lane: VIP Redirect (16s) */}
                  <rect x="20" y="190" width="640" height="62" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="38" y="212" fontSize="11.2" fontWeight="800" fill="#244019">4b. Floating Virtual IP (VIP, shared address) (+3s move) → 16s total ✓</text>
                  <rect x="38" y="222" width="110" height="20" rx="8" fill="#2a2622" />
                  <text x="93" y="235" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#fff">13s base</text>
                  <rect x="152" y="222" width="76" height="20" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="190" y="235" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">+3s VIP</text>
                  <rect x="432" y="220" width="210" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="537" y="235" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">60s target ✓ · 20s target ✓</text>
                </>
              )}

              {/* STEP 4: RPO & REPLICATION */}
              {idx === 3 && (
                <>
                  {/* Top lane: Async */}
                  <rect x="20" y="24" width="640" height="104" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="38" y="48" fontSize="11.8" fontWeight="800" fill="#7c271b">
                    Async Replication (40 orders/s · 200ms replica lag)
                  </text>

                  <rect x="38" y="60" width="154" height="54" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="115" y="82" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">Primary Dies ✕</text>
                  <text x="115" y="100" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">+0ms commit penalty</text>

                  <path d="M 192 87 L 274 87" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.4s" path="M 192 87 L 274 87" />
                  </circle>

                  <rect x="274" y="60" width="368" height="54" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="458" y="82" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#a8402f">
                    40 orders/s × 0.2s lag = 8 orders LOST!
                  </text>
                  <text x="458" y="100" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#5b534a">
                    RPO = 200ms · confirmed on primary, never reached replica
                  </text>

                  {/* Bottom lane: Semi-sync */}
                  <rect x="20" y="142" width="640" height="104" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="38" y="166" fontSize="11.8" fontWeight="800" fill="#244019">
                    Semi-Sync Replication (Wait for 1 Replica Acknowledgment · +2ms commit)
                  </text>

                  <rect x="38" y="178" width="154" height="54" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="115" y="200" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Primary + Replica</text>
                  <text x="115" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">+2ms per commit</text>

                  <path d="M 192 205 L 274 205" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 192 205 L 274 205" />
                  </circle>

                  <rect x="274" y="178" width="368" height="54" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="458" y="200" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    0 orders LOST on crash ✓ (RPO = 0)
                  </text>
                  <text x="458" y="218" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#6b4910">
                    ⚠ Watch out: alert if silent replica triggers fallback to async!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Standby and failover steps">
                {STANDBY_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Hot / Virtual IP (VIP) / Semi-sync</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Active zone / Detect</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Warm / Decide</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />DNS (Domain Name System) lag / Async loss</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {STANDBY_STEPS.map((st, i) => (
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
 * 3. STEP 3 — ZONE CAPACITY HEADROOM & PLANNED FAILBACK (moments: 4)
 * ========================================================================== */

const CAPACITY_STEPS = [
  {
    pill: "1 · 2-Zone Rule (50%)",
    state: "2,400 total capacity",
    tone: "info" as const,
    note: "With 2 Availability Zones (AZs) carrying a 1,200 requests/second (req/s) peak, each zone must be sized for 1,200 req/s (50% busy normally) so one survivor can take everything. Total capacity = 2,400 req/s.",
    anchor: { x: 492, y: 30 },
  },
  {
    pill: "2 · 3-Zone Rule (67%)",
    state: "1,800 total capacity",
    tone: "ok" as const,
    note: "Spread the same 1,200 requests/second (req/s) peak across 3 Availability Zones (AZs) sized at 600 req/s each (400/600 = 67% busy normally). Total capacity drops to 1,800 req/s — saving 600 req/s of spare hardware!",
    anchor: { x: 492, y: 20 },
  },
  {
    pill: "3 · Zone A Fails",
    state: "Survivors hit 100%",
    tone: "bad" as const,
    note: "Availability Zone A goes dark! In 3 zones, B and C jump from 400 to 600 requests/second (req/s) (100% busy). In 2 zones, B jumps from 600 to 1,200 req/s (100% busy). Both survive, with zero margin left.",
    anchor: { x: 492, y: 20 },
  },
  {
    pill: "4 · Planned Failback",
    state: "Catch up → warm → flip",
    tone: "warn" as const,
    note: "Never blindly flip traffic back when Availability Zone A recovers! Rejoin it as a replica first, drain replication lag to zero, warm its caches, then move the Virtual IP (VIP, shared address) in a controlled switchover.",
    anchor: { x: 340, y: 42 },
  },
];

export function FailoverCapacityScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CAPACITY_STEPS.length - 1);
  const step = CAPACITY_STEPS[idx];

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
          Size spare capacity across Availability Zones (AZs) so surviving zones absorb a 1,200 requests/second (req/s) peak without melting — and learn why 3 zones cost less headroom than 2.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Multi-Zone Headroom &amp; Safe Failback</span>
            <span className={s.stageBadge} data-tone="server">N+1 Capacity</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2-zone 50 percent rule, 3-zone 67 percent rule, Zone A failure hitting 100 percent on survivors, and planned failback">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: 2-ZONE RULE (50%) */}
              {idx === 0 && (
                <>
                  <path d="M 184 114 L 258 114 L 258 78 L 328 78" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 184 152 L 258 152 L 258 188 L 328 188" stroke="#1e3568" strokeWidth="2.4" fill="none" />

                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 184 114 L 258 114 L 258 78 L 328 78" />
                  </circle>
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 184 152 L 258 152 L 258 188 L 328 188" />
                  </circle>

                  {/* Left LB */}
                  <rect x="22" y="64" width="162" height="138" rx="15" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="71" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="103" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7a4414">Checkout Peak</text>
                  <text x="103" y="174" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">1,200 req/s</text>
                  <text x="103" y="191" textAnchor="middle" fontSize="9.1" fontWeight="600" fill="#5b534a">Total capacity: 2,400</text>

                  {/* Zone A */}
                  <rect x="328" y="30" width="328" height="92" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="348" y="54" fontSize="12" fontWeight="800" fill="#1e3568">Zone A · 600 / 1,200 req/s (50%)</text>
                  <rect x="348" y="68" width="288" height="22" rx="11" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <rect x="348" y="68" width="144" height="22" rx="11" fill="#9bbbe8" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="420" y="83" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">50% busy</text>
                  <text x="564" y="83" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6f665c">50% spare</text>
                  <text x="348" y="109" fontSize="9.3" fontWeight="600" fill="#4f473f">Sized for full 1,200 peak alone</text>

                  {/* Zone B */}
                  <rect x="328" y="140" width="328" height="92" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="348" y="164" fontSize="12" fontWeight="800" fill="#1e3568">Zone B · 600 / 1,200 req/s (50%)</text>
                  <rect x="348" y="178" width="288" height="22" rx="11" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <rect x="348" y="178" width="144" height="22" rx="11" fill="#9bbbe8" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="420" y="193" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">50% busy</text>
                  <text x="564" y="193" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6f665c">50% spare</text>
                  <text x="348" y="219" fontSize="9.3" fontWeight="600" fill="#4f473f">2× hardware cost (100% overhead)</text>
                </>
              )}

              {/* STEP 2: 3-ZONE RULE (67%) */}
              {idx === 1 && (
                <>
                  <path d="M 184 106 L 254 106 L 254 56 L 328 56" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 184 134 L 328 134" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 184 162 L 254 162 L 254 212 L 328 212" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 184 106 L 254 106 L 254 56 L 328 56" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 184 134 L 328 134" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.2s" path="M 184 162 L 254 162 L 254 212 L 328 212" />
                  </circle>

                  {/* Left LB */}
                  <rect x="22" y="60" width="162" height="148" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <image href="/icons/storage/server-node.jpg" x="71" y="70" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="103" y="152" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Checkout Peak</text>
                  <text x="103" y="170" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">1,200 req/s</text>
                  <rect x="36" y="180" width="134" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="103" y="193" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Total capacity: 1,800 ✓</text>

                  {/* 3 Zones */}
                  {[
                    { name: "Zone A", y: 20 },
                    { name: "Zone B", y: 98 },
                    { name: "Zone C", y: 176 },
                  ].map((z) => (
                    <g key={z.name}>
                      <rect x="328" y={z.y} width="328" height="68" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                      <text x="346" y={z.y + 23} fontSize="11.4" fontWeight="800" fill="#244019">
                        {z.name} · 400 / 600 req/s (67%)
                      </text>
                      <rect x="346" y={z.y + 34} width="292" height="20" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                      <rect x="346" y={z.y + 34} width="196" height="20" rx="10" fill="#9ec57f" stroke="#244019" strokeWidth="1.2" />
                      <text x="444" y={z.y + 47} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">67% busy</text>
                      <text x="590" y={z.y + 47} textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">33% spare</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 3: ZONE A FAILS -> SURVIVORS HIT 100% */}
              {idx === 2 && (
                <>
                  {/* Failed wire to Zone A */}
                  <path d="M 184 102 L 254 102 L 254 56 L 328 56" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  {/* Live heavy wires to Zone B & Zone C */}
                  <path d="M 184 134 L 328 134" stroke="#b7852b" strokeWidth="2.8" fill="none" />
                  <path d="M 184 166 L 254 166 L 254 212 L 328 212" stroke="#b7852b" strokeWidth="2.8" fill="none" />

                  <circle r="4.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.3s" path="M 184 134 L 328 134" />
                  </circle>
                  <circle r="4.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.8s" path="M 184 166 L 254 166 L 254 212 L 328 212" />
                  </circle>

                  {/* Left LB */}
                  <rect x="22" y="60" width="162" height="148" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <image href="/icons/failover/heartbeat-pulse.jpg" x="71" y="70" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="103" y="152" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Zone A Lost!</text>
                  <text x="103" y="170" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">1,200 → B + C</text>
                  <text x="103" y="189" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7c271b">Zero margin left</text>

                  {/* Zone A Down */}
                  <rect x="328" y="20" width="328" height="68" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="5 3" />
                  <text x="346" y="45" fontSize="11.5" fontWeight="800" fill="#7c271b">Zone A · DOWN ✕ (0 req/s)</text>
                  <text x="346" y="66" fontSize="9.5" fontWeight="700" fill="#a8402f">Health checks failed — drained from balancer</text>

                  {/* Zone B 100% */}
                  <rect x="328" y="102" width="328" height="68" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="346" y="125" fontSize="11.4" fontWeight="800" fill="#6b4910">Zone B · 600 / 600 req/s (100%)</text>
                  <rect x="346" y="136" width="292" height="20" rx="10" fill="#e2c179" stroke="#6b4910" strokeWidth="1.3" />
                  <text x="492" y="149" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">100% FULL — survives, no headroom left!</text>

                  {/* Zone C 100% */}
                  <rect x="328" y="180" width="328" height="68" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="346" y="203" fontSize="11.4" fontWeight="800" fill="#6b4910">Zone C · 600 / 600 req/s (100%)</text>
                  <rect x="346" y="214" width="292" height="20" rx="10" fill="#e2c179" stroke="#6b4910" strokeWidth="1.3" />
                  <text x="492" y="227" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">100% FULL — same survival as 2-zone on 600 less capacity</text>
                </>
              )}

              {/* STEP 4: PLANNED FAILBACK */}
              {idx === 3 && (
                <>
                  {/* Main pipeline wire */}
                  <path d="M 176 118 L 504 118" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.4s" path="M 176 118 L 504 118" />
                  </circle>

                  {[
                    { x: 24, n: "1. Rejoin", title: "Join as Replica", sub: "Never flip cold!", fill: "#dfebf9", stroke: "#1e3568" },
                    { x: 186, n: "2. Catch Up", title: "Drain Log Lag", sub: "Sync to 0 ms behind", fill: "#fff3d6", stroke: "#6b4910" },
                    { x: 348, n: "3. Warm Up", title: "Prime Caches", sub: "Avoid cold-start spike", fill: "#f2eaf9", stroke: "#4f3285" },
                    { x: 510, n: "4. Switch", title: "Controlled Flip", sub: "Move Virtual IP (VIP) ✓", fill: "#e2f2d7", stroke: "#244019" },
                  ].map((st) => (
                    <g key={st.n}>
                      <rect x={st.x} y="42" width="146" height="152" rx="15" fill={st.fill} stroke={st.stroke} strokeWidth="1.8" />
                      <rect x={st.x + 28} y="56" width="90" height="22" rx="11" fill="#fff" stroke={st.stroke} strokeWidth="1.2" />
                      <text x={st.x + 73} y="70" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={st.stroke}>{st.n}</text>
                      <text x={st.x + 73} y="114" textAnchor="middle" fontSize="11.6" fontWeight="800" fill={st.stroke}>{st.title}</text>
                      <text x={st.x + 73} y="136" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">{st.sub}</text>
                    </g>
                  ))}

                  <rect x="136" y="214" width="408" height="28" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Pro tip: Flipping back to a cold zone often causes a second outage!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Capacity and failback steps">
                {CAPACITY_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />2-zone (50%)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />3-zone (67%)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />100% survivor load</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Zone down</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CAPACITY_STEPS.map((st, i) => (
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
 * 4. STEP 4 — SPLIT-BRAIN, QUORUM, FENCING & DR DRILLS (moments: 4)
 * ========================================================================== */

const SPLIT_STEPS = [
  {
    pill: "1 · Network Partition",
    state: "Two primaries = danger!",
    tone: "bad" as const,
    note: "A network cut isolates Node A from Nodes B and C. Node A is still alive! If B promotes without a quorum (majority) check, both A and B accept writes and orders diverge.",
    anchor: { x: 340, y: 26 },
  },
  {
    pill: "2 · Quorum (2 of 3)",
    state: "Majority elects leader",
    tone: "ok" as const,
    note: "Add a lightweight Witness in Availability Zone C so the cluster has 3 voters. Only the side with a majority (2 of 3: B + C) may promote; lone Node A (1 of 3) must step down.",
    anchor: { x: 492, y: 26 },
  },
  {
    pill: "3 · Fencing Tokens",
    state: "Token 41 ✕ vs 42 ✓",
    tone: "db" as const,
    note: "What if old Primary A wakes up from a Garbage Collection (GC) pause still thinking it leads? Storage remembers the highest fencing token (42) and rejects stale token 41 — or STONITH (Shoot The Other Node In The Head) powers it off first.",
    anchor: { x: 344, y: 44 },
  },
  {
    pill: "4 · Zones to Regions",
    state: "Game Day: 41s vs 60s",
    tone: "warn" as const,
    note: "Availability Zones handle local crashes with near-zero RPO (Recovery Point Objective); an async warm standby in Region B + off-site backups cover regional Disaster Recovery (DR). Prove it with a Game Day: 10:00:00 kill → 10:00:41 back (41s vs 60s target ✓).",
    anchor: { x: 340, y: 250 },
  },
];

export function FailoverSplitBrainScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SPLIT_STEPS.length - 1);
  const step = SPLIT_STEPS[idx];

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
          Prevent two nodes from writing at once during a network split using Quorum + Fencing Tokens (or STONITH: Shoot The Other Node In The Head) — then extend to multi-region Disaster Recovery (DR) and Game Day drills.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Split-Brain Defense, DR &amp; Game Days</span>
            <span className={s.stageBadge} data-tone="db">Quorum · Fence</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Network partition split-brain, 2-of-3 quorum election, fencing token 41 rejected vs 42 accepted, and multi-region DR with Game Day timing">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: NETWORK PARTITION */}
              {idx === 0 && (
                <>
                  {/* Partition wall */}
                  <line x1="340" y1="26" x2="340" y2="246" stroke="#a8402f" strokeWidth="3" strokeDasharray="7 5" />

                  {/* Left: Node A (Isolated Primary) */}
                  <rect x="28" y="48" width="246" height="174" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/failover/split-brain.jpg" x="117" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="151" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Node A (Old Primary)</text>
                  <text x="151" y="162" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">Still alive — cut off!</text>
                  <rect x="58" y="176" width="186" height="28" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="151" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7c271b">Writes Order #9001 (A)</text>

                  {/* Right: Node B + Node C */}
                  <rect x="406" y="48" width="246" height="174" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/failover/standby-pair.jpg" x="495" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="529" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Node B (Promoted!)</text>
                  <text x="529" y="162" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">Cannot hear A → takes over</text>
                  <rect x="436" y="176" width="186" height="28" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="529" y="194" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7c271b">Writes Order #9001 (B)</text>

                  {/* Center badge on partition wall */}
                  <rect x="276" y="114" width="128" height="36" rx="12" fill="#a8402f" />
                  <text x="340" y="130" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#fff">NETWORK CUT</text>
                  <text x="340" y="143" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#fce0dc">Split-brain danger!</text>
                </>
              )}

              {/* STEP 2: QUORUM (2 OF 3) */}
              {idx === 1 && (
                <>
                  {/* Partition wall */}
                  <line x1="278" y1="26" x2="278" y2="246" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" />

                  {/* Minority side: 1 of 3 */}
                  <rect x="24" y="48" width="222" height="174" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="135" y="74" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Minority: 1 of 3 ✕</text>
                  <image href="/icons/storage/server-node.jpg" x="103" y="84" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="135" y="166" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Node A (Zone A)</text>
                  <rect x="48" y="178" width="174" height="28" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="135" y="196" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">No quorum → steps down</text>

                  {/* Majority side: 2 of 3 */}
                  <rect x="310" y="26" width="346" height="218" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="483" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Majority Quorum: 2 of 3 Votes ✓
                  </text>

                  {/* Vote wire between B and Witness C */}
                  <path d="M 483 136 L 483 162" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.3s" path="M 483 162 L 483 136" />
                  </circle>

                  {/* Node B */}
                  <rect x="334" y="66" width="298" height="70" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="483" y="92" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Node B (Zone B) → NEW Primary ✓</text>
                  <text x="483" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">Vote 1 of 3 · full semi-sync replica</text>

                  {/* Witness C */}
                  <rect x="334" y="162" width="298" height="64" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="483" y="188" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Witness (Zone C) · Vote 2 of 3 ✓</text>
                  <text x="483" y="208" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#5b534a">Tiny tie-breaker node — stores no database data</text>
                </>
              )}

              {/* STEP 3: FENCING TOKENS */}
              {idx === 2 && (
                <>
                  {/* Wires to Storage */}
                  <path d="M 218 88 L 430 124" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 218 188 L 430 150" stroke="#244019" strokeWidth="2.6" fill="none" />

                  {/* Animated packets painted BEFORE pills */}
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 218 88 L 430 124" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 218 188 L 430 150" />
                  </circle>

                  {/* Old Primary (Token 41) */}
                  <rect x="22" y="42" width="196" height="90" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="120" y="70" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Old Primary (Zombie)</text>
                  <text x="120" y="90" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#a8402f">Write Order 9001</text>
                  <rect x="58" y="100" width="124" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="120" y="114" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Token 41 (STALE)</text>

                  {/* New Primary (Token 42) */}
                  <rect x="22" y="148" width="196" height="90" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="120" y="176" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">New Primary ✓</text>
                  <text x="120" y="196" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#244019">Write Order 9002</text>
                  <rect x="58" y="206" width="124" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="120" y="220" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Token 42 (CURRENT)</text>

                  {/* Status pills on wires */}
                  <rect x="244" y="64" width="154" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="321" y="79" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">41 &lt; 42 → REJECTED ✕</text>

                  <rect x="244" y="182" width="154" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="321" y="197" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">42 ≥ 42 → ACCEPTED ✓</text>

                  {/* Right: Storage Gatekeeper */}
                  <rect x="430" y="54" width="228" height="168" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <image href="/icons/acid/ledger.jpg" x="510" y="66" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="544" y="152" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Storage / Ledger</text>
                  <rect x="456" y="164" width="176" height="24" rx="12" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="544" y="179" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">Highest token seen: 42</text>
                  <text x="544" y="206" textAnchor="middle" fontSize="9.1" fontWeight="600" fill="#5b534a">Blocks stale writers atomically</text>
                </>
              )}

              {/* STEP 4: ZONES TO REGIONS + GAME DAY */}
              {idx === 3 && (
                <>
                  {/* Top lane: Multi-Region DR */}
                  <rect x="20" y="22" width="640" height="110" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="38" y="44" fontSize="11.5" fontWeight="800" fill="#1e3568">
                    1. Multi-Region Disaster Recovery (DR) (Zones = fast HA · Region B = disaster)
                  </text>

                  <rect x="38" y="56" width="186" height="62" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="131" y="80" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Region A (3 Zones)</text>
                  <text x="131" y="99" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Primary + Semi-sync + Witness</text>

                  <path d="M 224 87 L 310 87" stroke="#1e3568" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 224 87 L 310 87" />
                  </circle>

                  <rect x="232" y="61" width="70" height="18" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.1" />
                  <text x="267" y="73" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">async DR</text>

                  <rect x="310" y="56" width="166" height="62" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="393" y="80" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6b4910">Region B (Warm DR)</text>
                  <text x="393" y="99" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Mins RTO · async RPO</text>

                  <rect x="492" y="56" width="150" height="62" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="567" y="80" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">Off-site Backups</text>
                  <text x="567" y="99" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Stops bad deletes!</text>

                  {/* Bottom lane: Game Day Proof */}
                  <rect x="20" y="146" width="640" height="104" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="38" y="170" fontSize="11.5" fontWeight="800" fill="#244019">
                    2. Game Day Drill (An untested failover is just a guess!)
                  </text>

                  <rect x="38" y="182" width="186" height="52" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="131" y="204" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">10:00:00 · Kill Primary</text>
                  <text x="131" y="221" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#a8402f">Start stopwatch in staging</text>

                  <path d="M 224 208 L 304 208" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 224 208 L 304 208" />
                  </circle>

                  <rect x="304" y="182" width="338" height="52" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="473" y="204" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    10:00:41 · Orders Work Again! (41s vs 60s target ✓)
                  </text>
                  <text x="473" y="221" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f473f">
                    Measured RTO (Recovery Time Objective) proves runbooks, alerts, and Virtual IP (VIP) work
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Split-brain and DR steps">
                {SPLIT_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Partition / stale 41</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Quorum / token 42</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Witness / Warm Disaster Recovery (DR)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Storage / Backups</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SPLIT_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT FAILOVER SETUP (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "checkout",
    title: "1 · Checkout web",
    signal: "Stateless web servers at 1,200 requests/second (req/s) peak — zero blip allowed",
    winner: "active" as const,
    winnerTone: "server" as const,
    winnerLabel: "Active-Active (3 Zones)",
    winnerTools: "Load Balancer + 67% Rule",
    why: "Checkout web servers hold no local state. Running Active-Active across 3 Availability Zones (AZs) sized at 600 req/s capacity each removes promotion delay completely and uses 1,800 total capacity instead of 2,400.",
    watchOut: "Never let an Availability Zone exceed 67% utilization at peak, or losing one zone will push survivors past 100%.",
    activeNote: "Winner! Zero promotion wait + 3-zone savings",
    hotNote: "Wastes seconds promoting a standby for stateless apps",
    warmNote: "Minutes of downtime loses checkout revenue",
  },
  {
    id: "orders",
    title: "2 · Orders Database (DB)",
    signal: "40 orders/second — strict RPO=0 (zero data loss) and RTO (recovery time) < 20s",
    winner: "hot" as const,
    winnerTone: "db" as const,
    winnerLabel: "Hot Standby + VIP",
    winnerTools: "Semi-Sync + Witness + Fencing",
    why: "A single writable primary with a semi-sync hot standby (+2ms commit, 0 orders lost), a Zone C witness for 2-of-3 quorum, fencing tokens, and a floating Virtual IP (VIP, shared address) hits 16s RTO (Recovery Time Objective).",
    watchOut: "Alert immediately if a slow replica causes semi-sync to fall back to async replication.",
    activeNote: "Multi-master writes risk conflicts on inventory/orders",
    hotNote: "Winner! 16s Virtual IP failover + 0 RPO + quorum fence",
    warmNote: "Too slow and loses recent orders on crash",
  },
  {
    id: "images",
    title: "3 · Product images",
    signal: "Immutable catalog photos served globally",
    winner: "active" as const,
    winnerTone: "client" as const,
    winnerLabel: "Multi-Region + CDN",
    winnerTools: "Replicated Object Store + Edge",
    why: "Static product photos rarely change and never have write conflicts. Replicate object buckets across regions and serve from Content Delivery Network (CDN) edges for effortless Fault Tolerance (FT).",
    watchOut: "Keep bucket versioning or off-site backups enabled so an accidental bulk delete does not replicate everywhere.",
    activeNote: "Winner! Edge-cached + cross-region object copies",
    hotNote: "Over-engineered database failover for static blobs",
    warmNote: "Unnecessary delay when Content Delivery Network (CDN) handles it",
  },
  {
    id: "reporting",
    title: "4 · Reporting Database (DB)",
    signal: "Internal analytics — 30 min RTO (recovery time) & 1 hr RPO (data loss) is fine",
    winner: "warm" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Warm / Cold Standby",
    winnerTools: "Async Replica + Scheduled Backups",
    why: "Internal dashboards do not justify paying double for hot standbys or semi-sync latency. A small warm standby or automated backup restore meets the 30-minute RTO (Recovery Time Objective) at a fraction of the cost.",
    watchOut: "Still run periodic restore drills so you know your backup actually loads within 30 minutes.",
    activeNote: "Way too expensive for internal dashboards",
    hotNote: "Pays for 24/7 full-size idle hardware unnecessarily",
    warmNote: "Winner! Matches relaxed RTO / RPO targets at low cost",
  },
] as const;

export function FailoverChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "active",
      label: c.id === "images" ? "Multi-Region Object + CDN" : "Active-Active (3 Zones)",
      icon: "/icons/failover/heartbeat-pulse.jpg",
      y: 18,
      note: c.activeNote,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "active",
    },
    {
      key: "hot",
      label: "Hot Standby + Semi-Sync + VIP",
      icon: "/icons/failover/standby-pair.jpg",
      y: 74,
      note: c.hotNote,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "hot",
    },
    {
      key: "warm",
      label: "Warm / Cold Standby + Backups",
      icon: "/icons/acid/ledger.jpg",
      y: 130,
      note: c.warmNote,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "warm",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world shop workloads to the right failover tier in 5 seconds — paying for extra nines only where the business needs them.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={"Comparing failover patterns for " + c.title}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning tier →</text>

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
    say: "I start by clarifying RTO (Recovery Time Objective) and RPO (Recovery Point Objective), run Active-Active across 3 Availability Zones for stateless web, use a semi-sync hot standby + floating Virtual IP (VIP, shared address) + 2-of-3 quorum with fencing for the orders database, and prove it with Game Days.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · HA vs FT",
    say: "Point at Branch 1: High Availability (HA) tolerates a brief recovery blip (seconds to promote a hot standby); Fault Tolerance (FT) means zero dropped requests (active-active) and costs far more.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · RPO & RTO",
    say: "Point at Branch 2: Add all 4 stages for RTO (Recovery Time Objective) — detect 6s + decide 2s + promote 5s = 13s, plus 3s Virtual IP (VIP) = 16s (vs 43s with Domain Name System / DNS). For RPO (Recovery Point Objective), use semi-sync (+2ms) for 0 lost orders instead of async's 8-order loss.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Split-Brain",
    say: "Point at Branch 3 wire: Add an Availability Zone C witness so promotion requires a 2-of-3 majority, and enforce monotonic fencing tokens at storage (or STONITH — Shoot The Other Node In The Head) so a stale token 41 is rejected once token 42 leads.",
    anchor: { x: 271, y: 212 },
  },
  {
    label: "Q4 · Game Day & DR",
    say: "Point at Branch 3: Availability Zones give fast near-zero-loss failover; an async warm standby in Region B + off-site backups cover Disaster Recovery (DR). Prove real RTO (Recovery Time Objective) with a Game Day (41s vs 60s target).",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · How is High Availability (HA) different from Fault Tolerance (FT)?", a: "High Availability (HA) recovers in seconds via failover; Fault Tolerance (FT) absorbs a failure with zero user-visible drop." },
  { tab: 2, q: "Q2 · How do you hit <20s RTO (recovery time) and RPO=0 (zero data loss)?", a: "6+2+5s + 3s Virtual IP (VIP) = 16s RTO (avoid 30s DNS / Domain Name System); semi-sync (+2ms) eliminates the 8-order async loss." },
  { tab: 3, q: "Q3 · How do you prevent split-brain writes?", a: "Require a 2-of-3 quorum vote to promote, plus fencing tokens (42 > 41) rejected at storage or STONITH (Shoot The Other Node In The Head)." },
  { tab: 4, q: "Q4 · How do you handle a whole-region outage (Disaster Recovery / DR)?", a: "Async warm standby in Region B + separate off-site backups, verified by regular Game Day drills." },
] as const;

const PITCH_30S =
  "I start by pinning down RTO (Recovery Time Objective) and RPO (Recovery Point Objective) per tier. For stateless checkout web, I run Active-Active across 3 Availability Zones (AZs) at 67% peak load so losing a zone needs no promotion and saves headroom over 2 zones. For the orders database, I use a hot standby with semi-sync replication (+2 ms commit for zero lost orders), a Zone C witness for 2-of-3 quorum, fencing tokens (or STONITH — Shoot The Other Node In The Head) so a stale primary cannot write, and a floating Virtual IP (VIP, shared address) to recover in ~16 seconds instead of waiting on DNS (Domain Name System) TTL (Time To Live) caches. Finally, I add an async warm standby in a second region plus off-site backups for Disaster Recovery (DR), and prove the real RTO with quarterly Game Day drills.";

const MEMORY_PILLS = [
  "High Availability (HA) = Secs · Fault Tolerance (FT) = Zero Drop",
  "RTO (Recovery Time) = 6+2+5+3s (Virtual IP 16s)",
  "RPO (Data Loss) = Semi-Sync +2ms · 0 Lost",
  "3 Availability Zones (67%) Beats 2 (50%)",
  "Quorum 2/3 + Fence 42 > 41 (or STONITH)",
  "Game Day Proves Real Disaster Recovery (DR)",
];

export function FailoverInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showHaFt = idx === 0 || idx === 1;
  const showRtoRpo = idx === 0 || idx === 2;
  const showSplitDr = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Traffic / Virtual IP (VIP) to High Availability (HA) vs Fault Tolerance (FT), Recovery Time / Point Objective (RTO / RPO) &amp; Headroom, and Split-Brain &amp; Disaster Recovery (DR).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Traffic VIP to HA vs FT, RTO and RPO with Headroom, and Split-Brain with DR and Game Days">
          {/* Flush top-rim PanelLink anchor (5 unique coordinates) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Traffic / VIP Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Traffic / VIP</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Failover Entrypoint</text>

          {/* Wires from Traffic / VIP to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showHaFt ? "#1e3568" : "#d6cfc4"} strokeWidth={showHaFt ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showRtoRpo ? "#6b4910" : "#d6cfc4"} strokeWidth={showRtoRpo ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={idx === 3 ? "#a8402f" : showSplitDr ? "#4f3285" : "#d6cfc4"} strokeWidth={showSplitDr ? "2.4" : "1.5"} strokeDasharray={idx === 3 ? "5 4" : undefined} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showHaFt && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showRtoRpo && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showSplitDr && idx !== 3 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Fencing pill on Branch 3 wire */}
          {idx === 3 && (
            <g>
              <rect x="196" y="188" width="150" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="271" y="203" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                2/3 Vote + Fence 42 ✓
              </text>
            </g>
          )}

          {/* Branch 1: HA vs FT & Standby */}
          <g opacity={showHaFt ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/failover/heartbeat-pulse.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · HA vs FT &amp; Standby</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">Cold · Warm · Hot · Active-Active</text>
          </g>

          {/* Branch 2: RTO, RPO & Headroom */}
          <g opacity={showRtoRpo ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/failover/standby-pair.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · RTO, RPO &amp; Headroom</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">VIP 16s · Semi-Sync 0 · 3-Zone 67%</text>
          </g>

          {/* Branch 3: Split-Brain, DR & Drills */}
          <g opacity={showSplitDr ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 || idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/failover/split-brain.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Split-Brain, DR &amp; Drills</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">Quorum 2/3 · Fence · Game Day 41s</text>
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
          <span>Ask RTO (Recovery Time), RPO (Data Loss), and peak requests/second (req/s) for each tier first.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Budget</small>
          <span>Sum 4 RTO stages (Virtual IP 16s) + size 3 Availability Zones at 67%.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Prove</small>
          <span>Add 2/3 quorum + fencing tokens + Game Day Disaster Recovery (DR) drills.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Use Active-Active in 3 Availability Zones for web, a semi-sync hot standby with a floating Virtual IP (VIP, shared address), 2-of-3 quorum, and fencing tokens for the orders database, and verify RTO (Recovery Time Objective) with Game Days.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Just add a second database box with DNS (Domain Name System) failover — it gives us zero downtime and zero data loss automatically.&rdquo;
        </div>
      </div>
    </div>
  );
}
