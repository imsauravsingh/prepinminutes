"use client";

/*
 * Bespoke white-stage visual scenes for Design a Distributed Rate Limiter:
 *   0. DistRateIntroScene     (drl-intro, moments: 4)        — Caller Burst Card (Normal User + Spam Bot) ↔ Request Stream Bridge ↔ Live Toll Gate & Token Bucket Meter SVG
 *   1. DistRatePillarsScene   (drl-pillars, moments: 2)      — Counting Algorithm (Tokens) vs Edge Gate & Cluster Sync + At a glance 4-pointer card
 *   2. DistRateSizingScene    (drl-sizing, moments: 6)       — Scope, 1M RPS Edge, < 2 ms Overhead, Key Cardinality, Redis Memory, Fail-Open Math
 *   3. DistRateArchScene      (drl-architecture, moments: 6) — Single Box, Edge Gateway, Redis Lua Atomic, Sliding Log vs Counter, Multi-Region Sync, Response Headers
 *   4. DistRateTradeoffsScene (drl-tradeoffs, moments: 4)    — 2×2 spotlight: Token Bucket vs Leaky, Fixed vs Sliding Window, Fail-Open vs Closed, Local vs Global Sync
 *   5. DistRateChooseScene    (drl-choose, moments: 4)       — Public REST API, Login Brute Force, Multi-Region SaaS, Payment Webhook Cap
 *   6. DistRateInterviewScene (drl-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DistRateScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A RATE LIMITER? (4-Step Next-Synced Interactive Gate Demo)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Send Requests", "3 · Limit Kicks In", "4 · Smooth Reset"] as const;

export function DistRateIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [override, setOverride] = useState<{
    at: number;
    tokens: number;
    blocked: boolean;
    refilled: boolean;
    sent: number;
    allowed: number;
    blockedCount: number;
    gateActive: boolean;
  } | null>(null);

  const defaultTokens = step === 0 ? 5 : step === 1 ? 4 : step === 2 ? 0 : 2;
  const defaultBlocked = step === 2;
  const defaultRefilled = step === 3;
  const defaultSent = step === 0 ? 12 : step === 1 ? 1 : step === 2 ? 6 : 6;
  const defaultAllowed = step === 0 ? 12 : step === 1 ? 1 : step === 2 ? 5 : 5;
  const defaultBlockedCount = step === 0 ? 0 : step === 1 ? 0 : step === 2 ? 1 : 1;
  const defaultGateActive = step > 0;

  const cur = override && override.at === step ? override : null;
  const tokens = cur ? cur.tokens : defaultTokens;
  const blocked = cur ? cur.blocked : defaultBlocked;
  const refilled = cur ? cur.refilled : defaultRefilled;
  const sent = cur ? cur.sent : defaultSent;
  const allowed = cur ? cur.allowed : defaultAllowed;
  const blockedCount = cur ? cur.blockedCount : defaultBlockedCount;
  const gateActive = cur ? cur.gateActive : defaultGateActive;

  const handleSendOne = () => {
    const nextStep = step === 0 ? 1 : step;
    if (!gateActive) {
      setOverride({
        at: nextStep,
        tokens: 4,
        blocked: false,
        refilled: false,
        sent: 1,
        allowed: 1,
        blockedCount: 0,
        gateActive: true,
      });
      if (step === 0) onPick?.(1);
      return;
    }
    if (tokens > 0) {
      const next = tokens - 1;
      setOverride({
        at: nextStep,
        tokens: next,
        blocked: false,
        refilled: false,
        sent: sent + 1,
        allowed: allowed + 1,
        blockedCount,
        gateActive: true,
      });
    } else {
      const targetStep = step < 2 ? 2 : step;
      setOverride({
        at: targetStep,
        tokens: 0,
        blocked: true,
        refilled: false,
        sent: sent + 1,
        allowed,
        blockedCount: blockedCount + 1,
        gateActive: true,
      });
      if (step < 2) onPick?.(2);
    }
  };

  const handleBurstFive = () => {
    const targetStep = step < 2 ? 2 : step;
    const baseTokens = gateActive ? tokens : 5;
    const passCount = Math.min(baseTokens, 5);
    const dropCount = Math.max(1, 5 - baseTokens);
    const baseSent = gateActive ? sent : 0;
    const baseAllowed = gateActive ? allowed : 0;
    const baseBlocked = gateActive ? blockedCount : 0;
    setOverride({
      at: targetStep,
      tokens: 0,
      blocked: true,
      refilled: false,
      sent: baseSent + 5,
      allowed: baseAllowed + passCount,
      blockedCount: baseBlocked + dropCount,
      gateActive: true,
    });
    if (step < 2) onPick?.(2);
  };

  const handleRefill = () => {
    const next = Math.min(5, (gateActive ? tokens : 0) + 2);
    setOverride({
      at: 3,
      tokens: next,
      blocked: false,
      refilled: true,
      sent: gateActive ? sent : 6,
      allowed: gateActive ? allowed : 5,
      blockedCount: gateActive ? blockedCount : 1,
      gateActive: true,
    });
    onPick?.(3);
  };

  const focusGate = step >= 2;
  const statusTone = !gateActive ? "bad" : blocked ? "bad" : refilled ? "ok" : "ok";
  const barrierState = !gateActive ? "off" : blocked ? "down" : "up";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Everyday view</span>
        <span>
          See how a <b>Rate Limiter</b> works like a friendly front-door toll gate: each caller gets <b>5 free passes</b>, normal taps glide right through, runaway spam bursts hit a red barrier arm, and fresh passes refill automatically — try <b>Send 1</b>, <b>Burst ×5</b>, or <b>Refill +2</b> below!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user story steps">
            {INTRO_STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={s.pillCompact}
                aria-pressed={step === i}
                onClick={() => {
                  setOverride(null);
                  onPick?.(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.rateDemoGrid}>
          {/* LEFT: CALLER BURST CARD (Normal User Phone + Spam Bot) */}
          <div
            className={s.callerCard}
            data-focus={!focusGate}
            data-point-now={!focusGate ? "" : undefined}
            data-point-under={!focusGate ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            <div className={s.cardTopBar}>
              <span className={s.cardTopTitle}>Incoming Callers</span>
              <span
                className={s.cardTopPill}
                data-tone={!gateActive ? "bad" : blocked ? "warn" : "ok"}
              >
                {!gateActive
                  ? "Bot Flooding!"
                  : blocked
                    ? "Bot Paused"
                    : refilled
                      ? "Smooth Flow"
                      : "Calm Traffic"}
              </span>
            </div>

            <div className={s.callerBody}>
              {/* Normal User Phone Row */}
              <div className={s.callerRow} data-kind="normal" data-active={step === 1 || step === 3}>
                <div className={s.callerHead}>
                  <div className={s.callerId}>
                    <span className={s.callerIcon} data-kind="normal" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 20 20">
                        <rect x="4.5" y="1.8" width="11" height="16.4" rx="2.6" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                        <line x1="8" y1="4.4" x2="12" y2="4.4" stroke="#1e3568" strokeWidth="1.3" strokeLinecap="round" />
                        <circle cx="10" cy="15.2" r="1.1" fill="#1e3568" />
                      </svg>
                    </span>
                    <div className={s.callerMeta}>
                      <b>Normal User</b>
                      <small>{!gateActive ? "Maya's phone · stuck loading!" : "Maya's phone · 1 tap at a time"}</small>
                    </div>
                  </div>
                  <span className={s.callerSpeedPill} data-tone={!gateActive ? "bad" : "ok"}>
                    {!gateActive ? "4.8 s Frozen" : "42 ms Fast"}
                  </span>
                </div>
                <div className={s.callerControlRow}>
                  <span className={s.callerHint}>
                    {!gateActive
                      ? "Waiting behind spam flood…"
                      : "Uses 1 pass → instant green entry"}
                  </span>
                  <button
                    type="button"
                    className={s.sendOneBtn}
                    data-hot={step === 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSendOne();
                    }}
                  >
                    Send 1 →
                  </button>
                </div>
              </div>

              {/* Spam Bot Row */}
              <div className={s.callerRow} data-kind="bot" data-active={step === 0 || step === 2}>
                <div className={s.callerHead}>
                  <div className={s.callerId}>
                    <span className={s.callerIcon} data-kind="bot" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 20 20">
                        <line x1="10" y1="2" x2="10" y2="5.2" stroke="#a8402f" strokeWidth="1.5" strokeLinecap="round" />
                        <circle cx="10" cy="2" r="1.2" fill="#a8402f" />
                        <rect x="3" y="5.5" width="14" height="11.5" rx="3" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                        <circle cx="7.4" cy="10.4" r="1.4" fill="#a8402f" />
                        <circle cx="12.6" cy="10.4" r="1.4" fill="#a8402f" />
                        <line x1="7.2" y1="14" x2="12.8" y2="14" stroke="#a8402f" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                    </span>
                    <div className={s.callerMeta}>
                      <b>Spam Bot</b>
                      <small>Runaway script · hammers refresh</small>
                    </div>
                  </div>
                  <span
                    className={s.callerSpeedPill}
                    data-tone={!gateActive ? "bad" : blocked ? "bad" : refilled ? "warn" : "idle"}
                  >
                    {!gateActive
                      ? "Flooding!"
                      : blocked
                        ? "429 Blocked"
                        : refilled
                          ? "Cooled Down"
                          : "Idle"}
                  </span>
                </div>
                <div className={s.callerControlRow}>
                  <span className={s.callerHint}>
                    {!gateActive
                      ? "Fires 500 taps/sec with no stop"
                      : blocked
                        ? "Paused at gate · Retry in 4s"
                        : "Empties all 5 passes at once"}
                  </span>
                  <button
                    type="button"
                    className={s.burstFiveBtn}
                    data-hot={step === 2}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBurstFive();
                    }}
                  >
                    Burst ×5 ⚡
                  </button>
                </div>
              </div>

              {/* Compact live counters */}
              <div className={s.callerStats}>
                <span className={s.statChip}>Sent: {sent}</span>
                <span className={s.statChip} data-tone="ok">Allowed: {allowed}</span>
                <span className={s.statChip} data-tone={blockedCount > 0 ? "bad" : undefined}>
                  Blocked: {blockedCount}
                </span>
              </div>
            </div>
          </div>

          {/* MIDDLE: ANIMATED REQUEST STREAM BRIDGE */}
          <div className={s.streamBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={!gateActive ? "bad" : blocked ? "bad" : "ok"}
            >
              {!gateActive ? "No Gate" : blocked ? "5× Burst" : refilled ? "Refilled" : "1 Tap →"}
            </span>

            <svg width="58" height="62" viewBox="0 0 58 62">
              {/* Upper lane: Normal User */}
              <path
                d="M 2 18 L 56 18"
                stroke={!gateActive ? "#c96f62" : "#3d6b26"}
                strokeWidth="2"
                strokeDasharray="4 3"
                fill="none"
              />
              <circle
                r="3.8"
                fill={!gateActive ? "#b7852b" : "#3d6b26"}
                stroke="#2a2622"
                strokeWidth="1"
              >
                <animateMotion
                  dur={!gateActive ? "3.2s" : "1.5s"}
                  repeatCount="indefinite"
                  path="M 4 18 L 54 18"
                />
              </circle>

              {/* Lower lane: Spam Bot */}
              <path
                d={!gateActive ? "M 2 44 L 56 44" : blocked ? "M 2 44 L 32 44" : "M 2 44 L 56 44"}
                stroke={!gateActive || blocked ? "#a8402f" : "#cfc4b4"}
                strokeWidth={!gateActive || blocked ? "2.2" : "1.5"}
                strokeDasharray={!gateActive ? undefined : "4 3"}
                fill="none"
              />
              {!gateActive && (
                <>
                  <circle r="3.6" fill="#d9534f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="0.75s" repeatCount="indefinite" begin="0s" path="M 4 44 L 54 44" />
                  </circle>
                  <circle r="3.6" fill="#d9534f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="0.75s" repeatCount="indefinite" begin="-0.25s" path="M 4 44 L 54 44" />
                  </circle>
                  <circle r="3.6" fill="#d9534f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="0.75s" repeatCount="indefinite" begin="-0.5s" path="M 4 44 L 54 44" />
                  </circle>
                </>
              )}
              {gateActive && blocked && (
                <>
                  <circle cx="36" cy="44" r="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="36" y="47.2" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#a8402f">✕</text>
                  <circle r="3.5" fill="#d9534f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 4 44 L 26 44 L 4 44" />
                  </circle>
                </>
              )}
            </svg>

            <span
              className={s.bridgePill}
              data-tone={!gateActive ? "bad" : blocked ? "bad" : "ok"}
            >
              {!gateActive ? "Flooding" : blocked ? "429 Stop" : "200 OK"}
            </span>
          </div>

          {/* RIGHT: LIVE TOLL GATE & TOKEN BUCKET METER */}
          <div
            className={s.gateCard}
            data-focus={focusGate}
            data-tone={blocked || !gateActive ? "bad" : "ok"}
            data-point-now={focusGate ? "" : undefined}
            data-point-under={focusGate ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : step)}
          >
            <div className={s.cardTopBar}>
              <span className={s.cardTopTitle}>Front-Door Toll Gate</span>
              <span
                className={s.cardTopPill}
                data-tone={!gateActive ? "bad" : blocked ? "bad" : "ok"}
              >
                {!gateActive
                  ? "No Gate!"
                  : blocked
                    ? "429 Blocked"
                    : "200 OK · Open"}
              </span>
            </div>

            <div className={s.gateBody}>
              {/* Bespoke Interactive SVG: Token Bucket Meter + Animated Toll Gate Barrier Arm */}
              <svg
                className={s.gateSvg}
                viewBox="0 0 288 178"
                role="img"
                aria-label={`Token bucket with ${tokens} of 5 passes left and toll gate barrier arm ${
                  barrierState === "up" ? "open green 200 OK" : barrierState === "down" ? "closed red 429 Blocked" : "inactive"
                }`}
              >
                {/* Soft canvas */}
                <rect x="0" y="0" width="288" height="178" rx="12" fill="#faf7f2" />

                {/* ---- LEFT: TOKEN BUCKET METER ---- */}
                {/* Refill Spout at top */}
                <path d="M 52 5 L 66 5 L 66 17 L 70 21 L 48 21 L 52 17 Z" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                {refilled && (
                  <>
                    <circle cx="56" cy="24" r="3" fill="#3d6b26" stroke="#244019" strokeWidth="0.9">
                      <animate attributeName="cy" values="23;58" dur="1.1s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="1;0.1" dur="1.1s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="63" cy="24" r="2.6" fill="#529136" stroke="#244019" strokeWidth="0.9">
                      <animate attributeName="cy" values="23;62" dur="1.1s" begin="-0.55s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="1;0.1" dur="1.1s" begin="-0.55s" repeatCount="indefinite" />
                    </circle>
                  </>
                )}

                {/* Bucket Tank */}
                <rect
                  x="16"
                  y="26"
                  width="86"
                  height="116"
                  rx="12"
                  fill="#fff"
                  stroke={tokens === 0 && gateActive ? "#a8402f" : "#2a2622"}
                  strokeWidth="1.8"
                />
                <text x="59" y="40" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6f665c">
                  PASS BUCKET
                </text>

                {/* 5 Stacked Token Slots (bottom to top) */}
                {[0, 1, 2, 3, 4].map((slot) => {
                  const y = 119 - slot * 18;
                  const filled = slot < tokens;
                  const isFresh = refilled && filled;
                  return (
                    <g key={slot}>
                      <rect
                        x="25"
                        y={y}
                        width="68"
                        height="14"
                        rx="7"
                        fill={
                          !filled
                            ? "#f3efe8"
                            : isFresh
                              ? "#e2f2d7"
                              : "#fff3d6"
                        }
                        stroke={
                          !filled
                            ? "#d4c9b8"
                            : isFresh
                              ? "#244019"
                              : "#b7852b"
                        }
                        strokeWidth={filled ? "1.5" : "1.2"}
                        strokeDasharray={filled ? undefined : "3 2"}
                        style={{ transition: "fill 0.22s ease, stroke 0.22s ease" }}
                      />
                      <text
                        x="59"
                        y={y + 10}
                        textAnchor="middle"
                        fontSize="8.2"
                        fontWeight="800"
                        fill={!filled ? "#b3a89a" : isFresh ? "#244019" : "#6b4910"}
                      >
                        {filled ? (isFresh ? "+1 fresh pass" : "● 1 pass") : "empty"}
                      </text>
                    </g>
                  );
                })}

                {/* Bucket Counter Pill */}
                <rect
                  x="16"
                  y="148"
                  width="86"
                  height="20"
                  rx="10"
                  fill={tokens === 0 && gateActive ? "#fce0dc" : refilled ? "#e2f2d7" : "#fff3d6"}
                  stroke={tokens === 0 && gateActive ? "#a8402f" : "#2a2622"}
                  strokeWidth="1.3"
                />
                <text
                  x="59"
                  y="161"
                  textAnchor="middle"
                  fontSize="9.2"
                  fontWeight="800"
                  fill={tokens === 0 && gateActive ? "#7c271b" : refilled ? "#244019" : "#6b4910"}
                >
                  {tokens} / 5 left
                </text>

                {/* Dotted check line from Bucket to Toll Booth */}
                <path d="M 103 98 L 132 98" stroke="#8a7f72" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />

                {/* ---- RIGHT: TOLL GATE BARRIER ARM + APP SERVER ---- */}
                {/* Top Status Pill above Gate */}
                <rect
                  x="126"
                  y="14"
                  width="92"
                  height="22"
                  rx="11"
                  fill={!gateActive || blocked ? "#fce0dc" : "#e2f2d7"}
                  stroke={!gateActive || blocked ? "#a8402f" : "#244019"}
                  strokeWidth="1.4"
                />
                <text
                  x="172"
                  y="28.5"
                  textAnchor="middle"
                  fontSize="9.2"
                  fontWeight="800"
                  fill={!gateActive || blocked ? "#7c271b" : "#244019"}
                >
                  {!gateActive ? "⚠ NO LIMIT" : blocked ? "✕ 429 BLOCKED" : "✓ 200 OK"}
                </text>

                {/* Road Lane */}
                <rect x="116" y="108" width="108" height="28" rx="6" fill="#ece5d8" stroke="#d5cab9" strokeWidth="1.2" />
                <line x1="124" y1="122" x2="216" y2="122" stroke="#fff" strokeWidth="1.8" strokeDasharray="6 5" />

                {/* App Server Building */}
                <rect
                  x="222"
                  y="60"
                  width="56"
                  height="82"
                  rx="10"
                  fill={!gateActive ? "#fce0dc" : "#e2f2d7"}
                  stroke={!gateActive ? "#a8402f" : "#244019"}
                  strokeWidth="1.8"
                />
                <text
                  x="250"
                  y="81"
                  textAnchor="middle"
                  fontSize="9.6"
                  fontWeight="800"
                  fill={!gateActive ? "#7c271b" : "#244019"}
                >
                  App
                </text>
                <rect x="231" y="88" width="38" height="10" rx="3" fill="#fff" stroke={!gateActive ? "#e09a8e" : "#9ec57f"} strokeWidth="1" />
                <rect x="231" y="102" width="38" height="10" rx="3" fill="#fff" stroke={!gateActive ? "#e09a8e" : "#9ec57f"} strokeWidth="1" />
                <text
                  x="250"
                  y="128"
                  textAnchor="middle"
                  fontSize="8.2"
                  fontWeight="800"
                  fill={!gateActive ? "#a8402f" : "#244019"}
                >
                  {!gateActive ? "99% SLOW" : "42ms OK"}
                </text>

                {/* Toll Booth Post */}
                <rect
                  x="134"
                  y="74"
                  width="18"
                  height="64"
                  rx="5"
                  fill="#fff"
                  stroke="#2a2622"
                  strokeWidth="1.6"
                />
                {/* Signal Light on Booth */}
                <circle
                  cx="143"
                  cy="86"
                  r="5.2"
                  fill={!gateActive ? "#f9db97" : blocked ? "#d9534f" : "#3d8b37"}
                  stroke="#2a2622"
                  strokeWidth="1.3"
                />
                {/* Pivot Hinge */}
                <circle cx="149" cy="106" r="4" fill="#2a2622" />

                {/* Animated Barrier Arm (rotates UP green vs DOWN red!) */}
                <g className={s.barrierArm} data-state={barrierState}>
                  <rect
                    x="149"
                    y="102"
                    width="58"
                    height="8"
                    rx="4"
                    fill={!gateActive ? "#e5ddd0" : blocked ? "#fce0dc" : "#e2f2d7"}
                    stroke={!gateActive ? "#9e9386" : blocked ? "#a8402f" : "#244019"}
                    strokeWidth="1.5"
                    strokeDasharray={!gateActive ? "3 2" : undefined}
                  />
                  {gateActive && (
                    <>
                      <rect x="160" y="103" width="8" height="6" fill={blocked ? "#d9534f" : "#3d8b37"} />
                      <rect x="176" y="103" width="8" height="6" fill={blocked ? "#d9534f" : "#3d8b37"} />
                      <rect x="192" y="103" width="8" height="6" fill={blocked ? "#d9534f" : "#3d8b37"} />
                    </>
                  )}
                </g>

                {/* Live Moving Packet on Road */}
                {!gateActive && (
                  <>
                    <circle r="4.2" fill="#d9534f" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="0.9s" repeatCount="indefinite" begin="0s" path="M 118 122 L 218 122" />
                    </circle>
                    <circle r="4.2" fill="#d9534f" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.45s" path="M 118 122 L 218 122" />
                    </circle>
                  </>
                )}
                {gateActive && !blocked && (
                  <circle r="4.4" fill="#3d8b37" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 118 122 L 218 122" />
                  </circle>
                )}
                {gateActive && blocked && (
                  <circle r="4.4" fill="#d9534f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.15s" repeatCount="indefinite" path="M 118 122 L 144 122 L 118 122" />
                  </circle>
                )}

                {/* Caption under road */}
                <text x="196" y="161" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#5b534a">
                  {!gateActive
                    ? "Spam floods straight into the app"
                    : blocked
                      ? "Arm drops · only spammer paused"
                      : "Arm lifts · real users glide in"}
                </text>
              </svg>

              {/* Status Banner + Refill Action */}
              <div className={s.gateStatusBox} data-tone={statusTone}>
                <span>
                  {!gateActive
                    ? "⚠ No limit active — 1 spam bot floods checkout and freezes every real shopper!"
                    : blocked
                      ? "429 Blocked · Bucket empty (0/5). Retry in 4s — real shoppers stay fast!"
                      : refilled
                        ? "✓ +2 fresh passes refilled — barrier opens cleanly and traffic resumes!"
                        : `200 OK · 1 pass used (${tokens}/5 left) — instant green entry!`}
                </span>
              </div>

              <div className={s.gateActions}>
                <button
                  type="button"
                  className={s.refillBtn}
                  data-hot={step === 3}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRefill();
                  }}
                >
                  Refill +2 Passes ↻
                </button>
                <span className={s.healthPill} data-tone={!gateActive ? "bad" : "ok"}>
                  {!gateActive ? "Real Users: 4.8 s ⚠" : "Real Users: 42 ms ✓"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Stops bots</span>
              <span className={s.introBenefitPill}>Protects servers</span>
              <span className={s.introBenefitPill}>Fair for all users</span>
              <span className={s.introBenefitPill}>Saves cloud bill</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Cloudflare</span>
              <span className={s.introAppPill}>Stripe</span>
              <span className={s.introAppPill}>GitHub</span>
              <span className={s.introAppPill}>Twitter / X</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full everyday story! Ready to see how engineers build this for millions of users?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: COUNTING ALGORITHM vs EDGE GATE (moments: 2)
 * ========================================================================== */

const DRL_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Counting Algorithm (Tokens)",
    icon: "/icons/drl/bucket-tokens.jpg",
    badge: "Token Bucket",
    meta: "Track remaining coins & refill rate in tiny RAM (Random Access Memory) state per caller key",
    heading: "Counting Algorithm (Tokens) — At a glance",
    tag: "O(1) Math · Burst-Friendly",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an arcade token cup: it holds up to 10 tokens for quick bursts, and a dispenser drops 2 fresh tokens in every second.",
      },
      {
        label: "What happens",
        text: "Store just two numbers per key (tokens, last_refill_ts). On each request, compute elapsed time, add refilled tokens up to capacity, and deduct 1 if available.",
      },
      {
        label: "Atomic safety",
        text: "Run read-refill-deduct inside a single Redis Lua script so two concurrent requests never read the same token count and double-spend.",
      },
      {
        label: "Memory efficiency",
        text: "Only ~64–120 bytes per active user or API (Application Programming Interface) key — millions of keys fit cleanly in a small Redis cluster.",
      },
    ],
    pro: "Allows short legitimate bursts (like loading a dashboard) while enforcing a steady long-term average rate with tiny memory.",
    con: "Requires tuning two knobs (burst capacity and refill rate) per API endpoint tier.",
  },
  {
    id: "server" as const,
    title: "2 · Edge Gate & Cluster Sync",
    icon: "/icons/drl/traffic-gate.jpg",
    badge: "API Gateway",
    meta: "Enforce limits at the edge in < 2 ms (milliseconds) and keep counters synchronized across servers",
    heading: "Edge Gate & Cluster Sync — At a glance",
    tag: "< 2 ms Overhead · 1M RPS",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like stadium turnstiles linked to one shared ticket ledger — entering Gate A updates Gate B immediately so one ticket cannot enter twice.",
      },
      {
        label: "What happens",
        text: "Every incoming HTTP (Hypertext Transfer Protocol) request hits the API Gateway middleware first; blocked calls return HTTP 429 before touching backend services.",
      },
      {
        label: "Cluster synchronization",
        text: "Stateless gateway nodes share counters in a sharded Redis cluster (single region) or local in-memory quotas synced asynchronously (multi-region).",
      },
      {
        label: "Graceful degradation",
        text: "If Redis times out (> 5 ms), public APIs fail-open (allow + alert) so a limiter outage never takes down the entire product.",
      },
    ],
    pro: "Drops abusive traffic at the outer edge before it wastes database connections, CPU (Central Processing Unit), or downstream microservice threads.",
    con: "Cross-region strong consistency adds 80–150 ms RTT (Round-Trip Time), forcing a trade-off between strict global counts and edge latency.",
  },
] as const;

export function DistRatePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DRL_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DRL_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Distributed Rate Limiter into its two core halves: the <b>Counting Algorithm</b> (how each caller&apos;s quota is calculated atomically) and the <b>Edge Gate &amp; Cluster Sync</b> (where limits are enforced in under 2 ms).
        </span>
      </div>

      <div className={s.grid2}>
        {DRL_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Token Bucket algorithm flow: incoming request checks atomic Lua script in Redis, deducts 1 token, and returns 200 OK or 429 Too Many Requests">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 384 44 L 444 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 384 76 L 444 86" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 384 44 L 444 34" />
              </circle>

              {/* Caller */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Caller Key</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">user_42 : /orders</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">1 request arrives</text>

              {/* Atomic Token Bucket */}
              <rect x="210" y="16" width="174" height="86" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="297" y="39" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Atomic Token Bucket</text>
              <text x="297" y="57" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">refill = Δt × rate</text>
              <text x="297" y="74" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">if tokens ≥ 1 → tokens - 1</text>
              <text x="297" y="91" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">1 Redis Lua step · Zero race ✓</text>

              {/* Allowed */}
              <rect x="444" y="10" width="222" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="458" y="29" fontSize="10.4" fontWeight="800" fill="#244019">Tokens ≥ 1 → 200 OK ✓</text>
              <text x="458" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Forward + X-RateLimit-Remaining</text>

              {/* Blocked */}
              <rect x="444" y="64" width="222" height="44" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="458" y="83" fontSize="10.4" fontWeight="800" fill="#a8402f">Tokens == 0 → HTTP 429 ✕</text>
              <text x="458" y="98" fontSize="9" fontWeight="700" fill="#7c271b">Reject at edge + Retry-After: 2</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Edge Gate and Cluster Sync flow: Edge Gateways check sharded Redis in under 2 milliseconds and protect backend microservices">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.4s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.7s" path="M 358 76 L 414 86" />
              </circle>

              {/* Global Traffic */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">1M RPS Traffic</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Users + Bots</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Hits Edge First</text>

              {/* Edge API Gateway */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Edge Gateways</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Stateless Fleet</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">&lt; 2 ms budget</text>

              {/* Sharded Redis */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.4" fontWeight="800" fill="#7b2541">Redis Cluster (Sharded Counters)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Shared atomic quota · ~0.8 ms p99</text>

              {/* Protected Backends */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="428" y="83" fontSize="10.4" fontWeight="800" fill="#4f3285">Clean Traffic → Backend Services</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Spam dropped early · Zero DB overload ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Distributed Rate Limiter interview with scope: throttle by User ID, IP (Internet Protocol) address, or API (Application Programming Interface) key; add < 2 ms (milliseconds) p99 latency; survive 1M RPS (Requests Per Second); return HTTP 429 + Retry-After headers; and never become a single point of failure.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1M RPS Edge",
    state: "Peak Throughput",
    tone: "ok" as const,
    note: "At 1,000,000 RPS (Requests Per Second) across your edge gateways, a single Redis node handles ~100,000 atomic Lua ops/sec. That means you need at least 10–16 Redis shards (with headroom for 2×–3× DDoS spikes) sharded by hash(caller_key).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · < 2 ms Overhead",
    state: "Latency Budget",
    tone: "warn" as const,
    note: "Rate limiting sits on the critical path of EVERY API call! Keep p99 overhead under 2 ms (milliseconds): 0.3 ms gateway rule lookup + 0.8 ms in-region Redis Lua round-trip + 0.2 ms header injection = ~1.3 ms total. Never call a disk database on the hot path!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Key Cardinality",
    state: "10M Active Keys",
    tone: "db" as const,
    note: "Suppose 10 million active users/IPs hit 3 rate-limited rule buckets (auth, read, write) in a sliding window = ~30 million concurrent keys. Every key must carry a short TTL (Time To Live) (e.g., 2× window size) so idle users auto-expire without manual cleanup.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Redis Memory",
    state: "~4–6 GB RAM",
    tone: "cache" as const,
    note: "Token Bucket / Sliding Window Counter stores ~120 bytes per key (key string + 2 numbers + Redis hash/TTL overhead). 30 million keys × 120 bytes ≈ 3.6 GB — with replication and fragmentation headroom, ~6 GB of RAM (Random Access Memory) easily fits in memory!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Fail-Open Math",
    state: "5 ms Timeout Cap",
    tone: "bad" as const,
    note: "What if a Redis shard stalls? Cap gateway-to-Redis timeout at 5 ms with a circuit breaker. For public consumer APIs, fail-open (allow traffic + fall back to coarse local in-memory cap) so 99.99% uptime survives; for login/payments, fail-closed or tighten local caps.",
    anchor: { x: 340, y: 254 },
  },
];

export function DistRateSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const badgeTone =
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : idx === 3 ? "db" : idx === 4 ? "cache" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second sizing math: 1M RPS (Requests Per Second) across 16 Redis shards, &lt; 2 ms (milliseconds) latency budget, 30M active keys taking only ~6 GB of RAM (Random Access Memory), and a 5 ms fail-open timeout cap.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Latency Budget &amp; Redis Memory</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Distributed rate limiter capacity sizing diagrams covering 1M RPS sharding, under 2 millisecond latency budget, 30M key cardinality, 6 GB Redis memory, and fail-open timeout math">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Multi-Key Limits", d: "Throttle by User ID, API Key, IP, or Route" },
                    { t: "2. Clear HTTP 429", d: "Return Retry-After & X-RateLimit-* headers" },
                    { t: "3. Dynamic Rules", d: "Update quotas per tier without redeploying" },
                    { t: "4. Distributed Accuracy", d: "Consistent limits across stateless gateways" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="36" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#1e3568">{row.t}</text>
                      <text x="48" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}

                  <rect x="350" y="18" width="310" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="505" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#244019">Non-Functional Goals (SLOs)</text>
                  {[
                    { t: "Ultra-Low Overhead", d: "< 2 ms p99 added latency on every call" },
                    { t: "Massive Scale", d: "1,000,000 RPS (Requests Per Second) peak" },
                    { t: "High Availability", d: "99.99% — fail-open if limiter store stalls" },
                    { t: "Low Memory Footprint", d: "~120 bytes/key — fits in ~6 GB Redis RAM" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1M RPS EDGE SHARDING */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">1,000,000 RPS Edge Load → Sharded Redis Cluster</text>

                  {/* Single Redis vs 16 Shards bars */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#a8402f">1 Redis Node</text>
                  <rect x="176" y="66" width="460" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="66" width="52" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="238" y="84" fontSize="10" fontWeight="800" fill="#a8402f">~100K ops/sec max → melts at 1M RPS!</text>

                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#244019">16 Redis Shards</text>
                  <rect x="176" y="118" width="460" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="406" y="136" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">
                    1.6M ops/sec capacity · 60% headroom for spikes ✓
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 186 132 L 624 132" />
                  </circle>

                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.5" fontWeight="800" fill="#1e3568">Consistent Hashing by Key</text>
                  <text x="54" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">hash(user_id + route) → single Redis shard</text>

                  <rect x="350" y="172" width="286" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="364" y="194" fontSize="10.5" fontWeight="800" fill="#6b4910">Zero Cross-Shard Joins</text>
                  <text x="364" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">1 Lua call per check · linear horizontal scale</text>
                </>
              )}

              {/* STEP 3: < 2 MS OVERHEAD */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Critical-Path Latency Budget: Stay Under 2.0 ms p99</text>

                  {/* Stacked budget bar */}
                  <rect x="40" y="68" width="600" height="36" rx="10" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.4" />
                  <rect x="40" y="68" width="90" height="36" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="85" y="90" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">0.3 ms Rule</text>

                  <rect x="134" y="68" width="240" height="36" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="254" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7b2541">0.8 ms In-Region Redis Lua</text>

                  <rect x="378" y="68" width="76" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="416" y="90" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">0.2 ms Hdr</text>

                  <text x="546" y="90" textAnchor="middle" fontSize="10.4" fontWeight="900" fill="#244019">Total ~1.3 ms ✓</text>

                  {/* Comparison cards */}
                  <rect x="40" y="132" width="290" height="96" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="56" y="156" fontSize="11" fontWeight="800" fill="#244019">✓ Why It Stays Fast</text>
                  <text x="56" y="176" fontSize="9.4" fontWeight="700" fill="#2a2622">• Rules cached locally in Gateway RAM</text>
                  <text x="56" y="194" fontSize="9.4" fontWeight="700" fill="#2a2622">• 1 Redis round-trip (Lua script, no GET+SET)</text>
                  <text x="56" y="212" fontSize="9.4" fontWeight="700" fill="#2a2622">• Co-locate Redis in same AZ (Availability Zone)</text>

                  <rect x="350" y="132" width="290" height="96" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="366" y="156" fontSize="11" fontWeight="800" fill="#7c271b">✕ What Blows the Budget</text>
                  <text x="366" y="176" fontSize="9.4" fontWeight="700" fill="#7c271b">• Querying Postgres/MySQL (~15–30 ms)</text>
                  <text x="366" y="194" fontSize="9.4" fontWeight="700" fill="#7c271b">• Cross-region synchronous lock (~120 ms)</text>
                  <text x="366" y="212" fontSize="9.4" fontWeight="700" fill="#7c271b">• Unbounded retries when Redis lags</text>
                </>
              )}

              {/* STEP 4: KEY CARDINALITY */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Key Cardinality Math: 10M Active Callers × 3 Rules = 30M Keys</text>

                  <rect x="40" y="66" width="174" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="127" y="92" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">10M Callers</text>
                  <text x="127" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Active Users / IPs</text>

                  <text x="234" y="102" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="254" y="66" width="174" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="341" y="92" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">3 Rule Tiers</text>
                  <text x="341" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">auth · read · write</text>

                  <text x="448" y="102" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="468" y="66" width="172" height="62" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="554" y="92" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#4f3285">30M Hot Keys</text>
                  <text x="554" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">Auto-expire via TTL ✓</text>

                  <rect x="40" y="152" width="600" height="78" rx="12" fill="#fbfaf7" stroke="#c5afe8" strokeWidth="1.5" />
                  <text x="56" y="175" fontSize="10.6" fontWeight="800" fill="#4f3285">Key Format + Automatic Expiry Rule:</text>
                  <text x="56" y="196" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    rl:&lt;rule_id&gt;:&lt;user_or_ip&gt;  →  EXPIRE key (2 × window_seconds)
                  </text>
                  <text x="56" y="216" fontSize="9.3" fontWeight="700" fill="#5b534a">
                    Idle users vanish automatically from RAM — memory never grows unbounded over months!
                  </text>
                </>
              )}

              {/* STEP 5: REDIS MEMORY */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Redis RAM Sizing: Token Bucket (~6 GB) vs Sliding Log (~45 GB!)</text>

                  {/* Token Bucket bar */}
                  <text x="40" y="84" fontSize="10.4" fontWeight="800" fill="#244019">Token Bucket</text>
                  <rect x="176" y="66" width="460" height="26" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="66" width="84" height="26" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="218" y="83" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">~6 GB</text>
                  <text x="272" y="83" fontSize="9.5" fontWeight="800" fill="#244019">30M keys × ~120 B + replica headroom ✓</text>

                  {/* Sliding Window Log bar */}
                  <text x="40" y="128" fontSize="10.4" fontWeight="800" fill="#a8402f">Sliding Log</text>
                  <rect x="176" y="110" width="460" height="26" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="406" y="127" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">
                    ~45+ GB RAM — stores EVERY request timestamp in a Sorted Set!
                  </text>

                  <rect x="40" y="160" width="290" height="70" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="182" fontSize="10.6" fontWeight="800" fill="#7b2541">Per-Key Token Bucket Payload</text>
                  <text x="56" y="200" fontSize="9.2" fontWeight="700" fill="#4f473f">tokens (8 B) + last_ts (8 B) + key &amp; TTL</text>
                  <text x="56" y="216" fontSize="9.2" fontWeight="800" fill="#7b2541">≈ 120 bytes total — O(1) fixed size!</text>

                  <rect x="350" y="160" width="290" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="182" fontSize="10.6" fontWeight="800" fill="#244019">Why 16 Shards Still Needed</text>
                  <text x="366" y="200" fontSize="9.2" fontWeight="700" fill="#4f473f">Not for RAM (only 6 GB!), but for CPU</text>
                  <text x="366" y="216" fontSize="9.2" fontWeight="800" fill="#244019">throughput at 1M RPS (~65K ops/shard) ✓</text>
                </>
              )}

              {/* STEP 6: FAIL-OPEN MATH */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 164 106 L 230 106" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 450 78 L 516 64" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 450 134 L 516 148" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 164 106 L 230 106" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 450 78 L 516 64" />
                  </circle>

                  {/* Redis Stall */}
                  <rect x="20" y="42" width="144" height="128" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="92" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Redis Stalls ⚠</text>
                  <text x="92" y="94" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Network blip or</text>
                  <text x="92" y="110" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">shard failover</text>
                  <rect x="34" y="126" width="116" height="26" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="92" y="143" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Timeout &gt; 5 ms</text>

                  {/* Circuit Breaker */}
                  <rect x="230" y="34" width="220" height="144" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="64" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Gateway Circuit Breaker</text>
                  <text x="340" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Stop waiting after 5 ms cap</text>
                  <rect x="252" y="98" width="176" height="30" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="117" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Route Policy: Open vs Closed</text>
                  <text x="340" y="154" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">Emit P1 alert + local emergency cap</text>

                  {/* Fail-Open */}
                  <rect x="516" y="28" width="144" height="68" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="588" y="54" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Fail-Open ✓</text>
                  <text x="588" y="72" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Public APIs stay up</text>
                  <text x="588" y="85" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">+ local RAM fallback</text>

                  {/* Fail-Closed */}
                  <rect x="516" y="112" width="144" height="68" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="588" y="138" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">Fail-Closed</text>
                  <text x="588" y="156" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Login / Payments</text>
                  <text x="588" y="169" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a8402f">Block brute-force</text>

                  <rect x="96" y="198" width="488" height="44" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">
                    Golden Rule: Never let a rate-limiter glitch take down your whole site!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Default to fail-open + local in-memory cap; reserve fail-closed strictly for auth &amp; billing
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />1M RPS / 16 Shards</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />&lt; 2 ms Budget</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />~6 GB Redis RAM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />5 ms Circuit Breaker</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Single Box",
    state: "In-Memory · Breaks at 2+",
    tone: "info" as const,
    latency: "~0.1 ms",
    latencyTone: "client" as const,
    note: "Starting with an in-memory map inside one API server is blazingly fast (~0.1 ms), but the moment you scale to 2+ servers behind a Load Balancer, each box tracks its own isolated counter — a caller gets N× the allowed quota!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Edge Gateway",
    state: "Central Gate · Clean",
    tone: "ok" as const,
    latency: "~1.5 ms ✓",
    latencyTone: "server" as const,
    note: "Move rate limiting out of business microservices and into a stateless API (Application Programming Interface) Gateway fleet at the edge (Envoy, NGINX, Kong, Cloudflare). Blocked requests get HTTP 429 before ever touching downstream services!",
    anchor: { x: 96, y: 20 },
  },
  {
    pill: "3 · Redis Lua Atomic",
    state: "Zero Race · ~0.8 ms",
    tone: "cache" as const,
    latency: "~1.3 ms ✓",
    latencyTone: "cache" as const,
    note: "Point all gateway nodes to a sharded Redis cluster running a single atomic Lua script (or GCRA — Generic Cell Rate Algorithm). Because Redis executes Lua scripts single-threaded, read → refill → deduct is 100% atomic with zero race conditions!",
    anchor: { x: 520, y: 18 },
  },
  {
    pill: "4 · Sliding Log vs Counter",
    state: "Stop Boundary Spike",
    tone: "warn" as const,
    latency: "~1.4 ms ✓",
    latencyTone: "warn" as const,
    note: "Fixed windows allow 2× bursts at minute edges (00:59 + 01:01). Sliding Window Log fixes this but stores every timestamp (huge RAM). Sliding Window Counter blends previous + current counts in O(1) memory (~120 B/key) with ~99.9% accuracy!",
    anchor: { x: 520, y: 100 },
  },
  {
    pill: "5 · Multi-Region Sync",
    state: "Local + Async Gossip",
    tone: "db" as const,
    latency: "~1.6 ms ✓",
    latencyTone: "db" as const,
    note: "Never synchronously call Redis across oceans (~120 ms RTT!). Instead, run a regional Redis cluster in US-East and EU-West, route users to their nearest PoP (Point of Presence), and async-sync counter deltas every 200–500 ms (or split global quota per region).",
    anchor: { x: 520, y: 254 },
  },
  {
    pill: "6 · Response Headers",
    state: "Polite HTTP 429",
    tone: "ok" as const,
    latency: "~1.3 ms ✓",
    latencyTone: "server" as const,
    note: "Always return standard headers on every response: X-RateLimit-Limit (max quota), X-RateLimit-Remaining (tokens left), X-RateLimit-Reset (epoch seconds), and Retry-After on HTTP 429 so polite SDKs back off with jitter instead of hammering you!",
    anchor: { x: 96, y: 20 },
  },
];

export function DistRateArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const hasGateway = idx >= 1;
  const hasRedisLua = idx >= 2;
  const hasSliding = idx >= 3;
  const hasMultiRegion = idx >= 4;
  const hasHeaders = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Distributed Rate Limiter step by step: Single Box → Edge API Gateway → Atomic Redis Lua Shards → Sliding Window Counter → Multi-Region Async Sync → Standard HTTP 429 Response Headers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Client → Edge Gateway → Sharded Redis Lua</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Overhead: {step.latency}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated distributed rate limiter architecture showing Clients, Edge API Gateways, Sharded Redis Lua, Rule Config Cache, and Multi-Region Sync">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE nodes */}
              <path d="M 142 132 L 194 132" stroke={hasHeaders ? "#244019" : "#1e3568"} strokeWidth="2.4" fill="none" />
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasRedisLua ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasRedisLua ? "2.4" : "1.5"}
                strokeDasharray={hasRedisLua ? undefined : "5 4"}
                fill="none"
              />
              <path
                d="M 326 132 L 404 132"
                stroke={hasSliding ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasSliding ? "2.2" : "1.5"}
                strokeDasharray={hasSliding ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={hasMultiRegion ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasMultiRegion ? "2.4" : "1.5"}
                strokeDasharray={hasMultiRegion ? "5 3" : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={hasHeaders ? "#3d6b26" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasRedisLua && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasSliding && (
                <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasMultiRegion && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Clients / HTTP Headers */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasHeaders ? "#e2f2d7" : "#dfebf9"}
                stroke={hasHeaders ? "#244019" : "#2a2622"}
                strokeWidth={hasHeaders ? "2.2" : "1.8"}
              />
              <image href="/icons/drl/traffic-gate.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasHeaders ? "#244019" : "#1e3568"}>
                {hasHeaders ? "429 + Headers" : "Clients / Bots"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={hasHeaders ? "#244019" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={hasHeaders ? "#244019" : "#4f473f"}>
                {hasHeaders ? "Retry-After: 2s" : "1M RPS Traffic"}
              </text>

              {/* Center: Single Box -> Edge API Gateways */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                {hasGateway ? "Edge Gateways" : "Single App Box"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={hasGateway ? "#e2f2d7" : "#fff3d6"} stroke={hasGateway ? "#244019" : "#b7852b"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={hasGateway ? "#244019" : "#6b4910"}>
                {hasGateway ? step.latency : "Local RAM only"}
              </text>

              {/* Top-Right: Redis Cluster + Lua Atomic */}
              <g opacity={hasRedisLua ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#7b2541">
                  Redis Cluster (16 Shards · Lua Atomic)
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  1 single-threaded EVALSHA · Zero race ✓
                </text>
              </g>

              {/* Middle-Right: Sliding Counter + Rule Cache */}
              <g opacity={hasSliding ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 3 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#6b4910">
                  Sliding Window Counter (O(1) RAM)
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Weighted prev + curr · Stops 2× edge burst
                </text>
              </g>

              {/* Bottom-Right: Multi-Region Async Sync */}
              <g opacity={hasMultiRegion ? 1 : 0.36}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="200" fontSize="11.2" fontWeight="800" fill="#4f3285">
                  Multi-Region Sync (US ↔ EU ↔ AP)
                </text>
                {["US Redis", "EU Redis", "AP Redis"].map((reg, ri) => (
                  <g key={reg}>
                    <rect x={420 + ri * 78} y="212" width="70" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                    <text x={455 + ri * 78} y="230" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">{reg}</text>
                  </g>
                ))}
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Architecture evolution steps">
                {ARCH_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Lua (~0.8 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Sliding Counter</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Multi-Region Sync</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />HTTP 429 Headers</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ARCH_STEPS.map((st, i) => (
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
 * 4. STEP 5 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Token vs Leaky",
    state: "Burst vs Smooth",
    tone: "info" as const,
    title: "1/4 · Token Bucket vs Leaky Bucket",
    sub: "Allow short bursts vs strict constant drip",
    points: [
      "Token Bucket: absorbs short traffic bursts cleanly",
      "Leaky Bucket: queues & drips at a fixed rate",
      "Default for APIs: Token Bucket (Stripe, AWS)",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Token Bucket lets legitimate users burst (e.g., 10 calls on page load) while capping the long-term average — ideal for public APIs. Leaky Bucket enforces a rigid constant outflow rate — better for smoothing webhook deliveries to fragile downstream partners.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Fixed vs Sliding",
    state: "Stop 2× Edge Burst",
    tone: "ok" as const,
    title: "2/4 · Fixed vs Sliding Window",
    sub: "Simple counter vs smooth boundary protection",
    points: [
      "Fixed Window: 2× burst at 00:59 + 01:01 edge",
      "Sliding Log: 100% exact, but huge Redis RAM",
      "Sliding Counter: O(1) RAM + ~99.9% accuracy ✓",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Fixed Windows are trivial (INCR + EXPIRE) but let attackers fire 100 calls at 00:59 and 100 at 01:01 (200 in 2 seconds!). Sliding Window Counter weights the previous and current window in O(1) memory, killing the 2× boundary spike without storing every timestamp.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Open vs Closed",
    state: "Outage Policy",
    tone: "warn" as const,
    title: "3/4 · Fail-Open vs Fail-Closed",
    sub: "What happens when Redis times out (> 5 ms)?",
    points: [
      "Fail-Open: allow requests + local RAM fallback",
      "Fail-Closed: reject all requests until Redis heals",
      "Public APIs = Open · Login/Payments = Closed",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "If Redis lags past 5 ms, Fail-Open keeps your product online (falling back to a coarse local in-memory limit per gateway). Reserve Fail-Closed strictly for high-risk endpoints like password login, OTP (One-Time Password) verification, or card-testing endpoints.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Local vs Global",
    state: "Speed vs Strictness",
    tone: "db" as const,
    title: "4/4 · Local vs Global Sync",
    sub: "Sub-ms edge speed vs strict worldwide count",
    points: [
      "Global sync per call adds ~120 ms cross-ocean RTT",
      "Local batching: flush deltas every 200–500 ms",
      "Accept ~5% temporary overshoot for < 2 ms speed",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Synchronizing counters across continents on every request destroys latency. Instead, keep a regional Redis cluster plus sticky geo-routing and asynchronously sync deltas every 200–500 ms — trading ~5% brief overshoot for < 2 ms global latency!",
    anchor: { x: 505, y: 256 },
  },
];

export function DistRateTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const coords = [
    { x: 20, y: 18 },
    { x: 350, y: 18 },
    { x: 20, y: 144 },
    { x: 350, y: 144 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 4 classic Distributed Rate Limiter trade-offs interviewers probe: Token vs Leaky Bucket, Fixed vs Sliding Window, Fail-Open vs Fail-Closed, and Local vs Global Sync.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Distributed Rate Limiter Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "db"}>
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

        {view === "step" ? (
          <>
            <div className={s.pillRowSingle} role="group" aria-label="Trade-off spotlight">
              {TRADEOFF_STEPS.map((st, i) => (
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Token versus Leaky Bucket, Fixed versus Sliding Window, Fail-Open versus Fail-Closed, and Local versus Global Sync">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {TRADEOFF_STEPS.map((card, i) => {
                const active = idx === i;
                const pos = coords[i];
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width="310"
                      height="112"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={pos.x + 16} y={pos.y + 24} fontSize="11.2" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <text x={pos.x + 16} y={pos.y + 40} fontSize="9.1" fontWeight="700" fill="#4f473f">
                      {card.sub}
                    </text>
                    {card.points.map((pt, pi) => (
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.1" fontWeight="700" fill="#2a2622">
                        • {pt}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TRADEOFF_STEPS.map((st, i) => (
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
 * 5. STEP 6 — CHOOSE THE RIGHT RATE LIMITER PROFILE (moments: 4)
 * ========================================================================== */

const DRL_CHOOSE_CASES = [
  {
    id: "public-api",
    title: "1 · Public REST API",
    signal: "Developer API with bursty page loads & tiered paid plans",
    winner: "token" as const,
    winnerTone: "server" as const,
    winnerLabel: "Token Bucket + Open",
    winnerTools: "Redis Lua · Fail-Open · 429 Headers",
    why: "Token Bucket lets legitimate apps fire a quick burst when a user opens a dashboard, enforces per-tier quotas in ~1.3 ms via Redis Lua, and fails open with a local cap so a Redis blip never breaks customers.",
    switchLater: "Add per-tenant concurrency limits if a few expensive endpoints hold connections open for seconds.",
    tokenNote: "Winner! Burst-friendly + tiny RAM + Fail-Open",
    slidingNote: "Works well, but less natural for burst credits",
    leakyNote: "Queues bursts — adds unwanted API latency",
  },
  {
    id: "login-brute",
    title: "2 · Login Brute Force",
    signal: "Block password stuffing & OTP (One-Time Password) guessing",
    winner: "sliding" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Sliding + Fail-Closed",
    winnerTools: "Sliding Counter · IP+Account · Strict",
    why: "Attackers exploit Fixed Window 2× boundary spikes! Use a strict Sliding Window Counter keyed by both IP and account email, plus Fail-Closed (or CAPTCHA challenge) if Redis is unreachable so credentials stay protected.",
    switchLater: "Layer exponential lockout delays and device fingerprinting on top of the rate limiter.",
    tokenNote: "Burst tokens let bots test extra passwords fast",
    slidingNote: "Winner! Zero boundary spike + Fail-Closed",
    leakyNote: "Queuing bad logins wastes auth worker slots",
  },
  {
    id: "multi-region",
    title: "3 · Multi-Region SaaS",
    signal: "Global users across US, EU, and Asia needing < 2 ms overhead",
    winner: "token" as const,
    winnerTone: "client" as const,
    winnerLabel: "Regional + Async Sync",
    winnerTools: "Local Redis · Gossip 300 ms · Sticky PoP",
    why: "Keep a local Redis Token Bucket cluster in each region so every check finishes in ~1.3 ms, route users to their nearest PoP (Point of Presence), and async-sync counter deltas every 300 ms for soft global accuracy.",
    switchLater: "For strict global billing quotas, pre-allocate regional quota slices and rebalance asynchronously.",
    tokenNote: "Winner! Local < 2 ms checks + async delta sync",
    slidingNote: "Needs regional sync too; harder to merge windows",
    leakyNote: "Cross-region central queue adds 120+ ms RTT",
  },
  {
    id: "payment-webhook",
    title: "4 · Payment Webhook Cap",
    signal: "Deliver outbound payment events without flooding partner servers",
    winner: "leaky" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Leaky Bucket Queue",
    winnerTools: "Fixed Outflow · Smooth Drip · Backoff",
    why: "Partner merchant servers crash if you blast 500 webhooks in 1 second! A Leaky Bucket buffers spikes in a queue and drips events out at a steady, predictable rate (e.g., 20/sec per merchant).",
    switchLater: "Add per-merchant circuit breakers and dead-letter queues when a partner returns 5xx errors.",
    tokenNote: "Bursts can still overwhelm fragile partner APIs",
    slidingNote: "Rejects events instead of smoothing delivery",
    leakyNote: "Winner! Smooth constant outflow rate ✓",
  },
] as const;

export function DistRateChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DRL_CHOOSE_CASES.length - 1);
  const c = DRL_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "token",
      label: "Token Bucket + Regional Redis Lua",
      icon: "/icons/drl/bucket-tokens.jpg",
      y: 18,
      note: c.tokenNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "token",
    },
    {
      key: "sliding",
      label: "Sliding Window Counter + Strict Policy",
      icon: "/icons/drl/traffic-gate.jpg",
      y: 74,
      note: c.slidingNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "sliding",
    },
    {
      key: "leaky",
      label: "Leaky Bucket (Smoothed Outflow Queue)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.leakyNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "leaky",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Distributed Rate Limiter scenarios to the winning algorithm, sync model, and failure policy in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {DRL_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning distributed rate limiter pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">{c.title}</text>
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

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="310"
                y={lane.y}
                width="354"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="319" y={lane.y + 6} width="34" height="34" style={{ mixBlendMode: "multiply" }} />
              <text x="360" y={lane.y + 20} fontSize="10.4" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="360" y={lane.y + 36} fontSize="8.8" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="602" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="629" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Rate Limiter Hub: Start with sizing (1M RPS across 16 Redis shards, < 2 ms overhead, ~6 GB RAM for 30M keys), then walk the 3 branches — Atomic Algorithm (Token Bucket / Sliding Counter in Redis Lua), Multi-Region Edge Sync, and Resilience (Fail-Open + HTTP 429 headers).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Race Condition",
    say: "Point at Branch 1 (Atomic Algorithm): If two gateways run separate GET then SET calls against Redis, both read 1 token left and both allow the request! Fix it by running read → refill → decrement inside a single atomic Redis Lua script (EVALSHA) — single-threaded execution guarantees zero race conditions in 1 round-trip.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Redis Dies",
    say: "Point at Branch 3 (Resilience & Headers): Cap the gateway-to-Redis timeout at 5 ms with a circuit breaker. For public APIs, fail-open and fall back to a coarse local in-memory limiter so the site stays up; for login or payment routes, fail-closed so attackers cannot brute-force credentials.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · Boundary Burst",
    say: "Point above Branch 1 wire: A naive Fixed Window lets a caller send 100 requests at 00:59 and 100 at 01:01 (2× the limit in 2 seconds!). Switch to Token Bucket or Sliding Window Counter (weighted previous + current window) — kills the 2× spike in O(1) memory (~120 bytes/key).",
    anchor: { x: 266, y: 42 },
  },
  {
    label: "Q4 · Multi-Region",
    say: "Point at Branch 2 (Multi-Region Edge): Never synchronously lock Redis across oceans (~120 ms RTT). Keep a regional Redis cluster in US/EU/AP with sticky geo-routing so checks stay under 2 ms, and asynchronously sync counter deltas every 200–500 ms (accepting ~5% brief overshoot).",
    anchor: { x: 506, y: 100 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you prevent race conditions under concurrent requests?",
    a: "Execute read-refill-decrement inside a single atomic Redis Lua script (EVALSHA) so Redis runs the entire check without interleaving.",
  },
  {
    tab: 2,
    q: "Q2 · What happens if the Redis cluster slows down or dies?",
    a: "Trip a 5 ms circuit breaker: fail-open with a local in-memory cap for public APIs, and fail-closed for login or payment endpoints.",
  },
  {
    tab: 3,
    q: "Q3 · How do you stop the 2× Fixed Window boundary burst?",
    a: "Use Token Bucket or Sliding Window Counter (weighted prev + curr window) — eliminates edge spikes in O(1) RAM (~120 bytes/key).",
  },
  {
    tab: 4,
    q: "Q4 · How do you rate-limit globally across US, EU, and Asia?",
    a: "Run regional Redis clusters (< 2 ms local checks) with sticky geo-routing and async delta gossip every 200–500 ms.",
  },
] as const;

const PITCH_30S =
  "A Distributed Rate Limiter sits at the Edge API (Application Programming Interface) Gateway to protect backends at 1M RPS (Requests Per Second) with under 2 ms (milliseconds) overhead. Each gateway hashes the caller key (User ID, API key, or IP) to 1 of 16 Redis shards holding ~30 million active keys (~6 GB of RAM). To avoid read-modify-write race conditions and Fixed Window 2× boundary bursts, we run a Token Bucket or Sliding Window Counter inside a single atomic Redis Lua script (~0.8 ms p99) and attach X-RateLimit-* and Retry-After headers on HTTP 429 responses. Across regions, we keep local Redis clusters with sticky geo-routing and async 300 ms delta sync instead of slow cross-ocean locks. Finally, a 5 ms circuit breaker fails open with a coarse local fallback for public APIs, while failing closed on login and payment endpoints.";

const MEMORY_PILLS = [
  "1M RPS → 16 Redis Shards (~6 GB RAM)",
  "< 2 ms Budget · Never Hit Disk DB",
  "1 Atomic Redis Lua Script = Zero Race",
  "Token Bucket / Sliding Counter Stops 2× Burst",
  "Multi-Region: Local Redis + 300 ms Async Sync",
  "5 ms Breaker: Fail-Open (API) · Fail-Closed (Auth)",
];

export function DistRateInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showAlgo = idx === 0 || idx === 1 || idx === 3;
  const showMulti = idx === 0 || idx === 4;
  const showResilience = idx === 0 || idx === 2;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Distributed Rate Limiter whiteboard: connect the Edge Rate Limiter hub to Atomic Redis Lua, Multi-Region Sync, and Fail-Open / HTTP 429 Resilience.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Distributed Rate Limiter hub to Atomic Algorithm, Multi-Region Edge Sync, and Resilience with Fail-Open and HTTP 429 headers">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Rate Limiter Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/drl/traffic-gate.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Rate Limiter</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">1M RPS · &lt; 2 ms</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showAlgo ? "#b7852b" : "#d6cfc4"} strokeWidth={showAlgo ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showMulti ? "#244019" : "#d6cfc4"} strokeWidth={showMulti ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResilience ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showResilience ? "2.4" : "1.5"}
            strokeDasharray={idx === 2 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showAlgo && idx !== 3 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showMulti && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResilience && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Boundary Burst badge on Branch 1 wire */}
          {idx === 3 && (
            <g>
              <rect x="194" y="44" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="59" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                Sliding Counter: No 2×
              </text>
            </g>
          )}

          {/* Branch 1: Atomic Algorithm */}
          <g opacity={showAlgo ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 || idx === 3 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/drl/bucket-tokens.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Atomic Algorithm</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Token Bucket / Sliding · Redis Lua</text>
          </g>

          {/* Branch 2: Multi-Region Edge */}
          <g opacity={showMulti ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/drl/traffic-gate.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Multi-Region Edge</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">16 Shards · Local Redis + Async Sync</text>
          </g>

          {/* Branch 3: Resilience & Headers */}
          <g opacity={showResilience ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 2 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Resilience &amp; Headers</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">5 ms Breaker · Fail-Open · HTTP 429</text>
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
          <small>Step 1 · Size &amp; Budget</small>
          <span>State 1M RPS → 16 Redis shards, &lt; 2 ms overhead, and ~6 GB RAM for 30M active keys.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Atomic &amp; Edge</small>
          <span>Enforce at Edge Gateway via 1 atomic Redis Lua script (Token Bucket / Sliding Counter).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Survive Failures</small>
          <span>5 ms breaker (fail-open for APIs, fail-closed for auth), async multi-region sync, and HTTP 429 headers.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I place the rate limiter at the Edge API Gateway backed by 16 Redis shards running a single atomic Lua Token Bucket script in under 2 ms, use local Redis + async delta sync across regions, and fail open with a local cap if Redis times out past 5 ms.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store counters in PostgreSQL with a Fixed Window and do a synchronous cross-region lock on every API request so counts are 100% globally exact.&rdquo;
        </div>
      </div>
    </div>
  );
}
