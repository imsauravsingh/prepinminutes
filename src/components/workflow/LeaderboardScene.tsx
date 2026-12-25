"use client";

/*
 * Bespoke white-stage visual scenes for Design a Gaming Leaderboard:
 *   0. LeaderboardIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Win a Match, Live Jump, Rival Alert
 *   1. LeaderboardPillarsScene   (Step 2, moments: 2) — Score Update (Write) vs Rank Lookup (Read) + At a glance 4-pointer card + animated mini overview SVG
 *   2. LeaderboardSizingScene    (Step 3, moments: 6) — Scope, 50K Updates/s, Why SQL Hurts, Skip List Core, O(log N) Ops, Monthly Reset
 *   3. LeaderboardArchScene      (Step 5, moments: 6) — Basic, Sorted Set, Read Replicas, Top-10 Cache, Shard by Bucket, Tie-Break
 *   4. LeaderboardTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: Bucket vs Hash Shard, Friends Board, Tie-Breaking, Anti-Cheat
 *   5. LeaderboardChooseScene    (Step 7, moments: 4) — Global Top-100, Nearby Rank ±5, Friends Only, Seasonal Cups
 *   6. LeaderboardInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./LeaderboardScene.module.css";

export type LeaderboardSceneProps = {
  at?: number;
  frame?: number;
  onPick?: (idx: number) => void;
  reveal?: { opened: string[]; setOpened: (ids: string[]) => void };
};

/* ============================================================================
 * 0. STEP 1 — WHAT IS A GAMING LEADERBOARD? (Dual Gaming Phone Live Demo)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Win a Match", "3 · Live Jump", "4 · Rival Alert"] as const;

const GAME_PRESETS = [
  { label: "Racing", mode: "Turbo Cup · Lap 3", arenaBg: "#faf4e8", accent: "#b7852b" },
  { label: "Trivia", mode: "Daily Quiz · Round 5", arenaBg: "#f2effb", accent: "#4f3285" },
  { label: "Battle", mode: "Arena Squad · Match 8", arenaBg: "#edf6ec", accent: "#244019" },
] as const;

const FRIENDS_RIVALS = [
  { name: "Maya", score: 1920, avatar: "M" },
  { name: "Leo", score: 1720, avatar: "L" },
  { name: "Sam", score: 1580, avatar: "S" },
  { name: "Zoe", score: 1510, avatar: "Z" },
] as const;

const GLOBAL_RIVALS = [
  { name: "Nova", score: 4920, avatar: "N" },
  { name: "Pixel", score: 4680, avatar: "P" },
  { name: "Apex", score: 4510, avatar: "A" },
  { name: "Maya", score: 1920, avatar: "M" },
] as const;

function CrownGlyph({ x, y, fill = "#f6c95b" }: { x: number; y: number; fill?: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d="M-9,4 L-11,-5 L-4,0 L0,-7 L4,0 L11,-5 L9,4 Z"
        fill={fill}
        stroke="#2a2622"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="-11" cy="-6" r="1.4" fill="#fff3d6" stroke="#2a2622" strokeWidth="0.8" />
      <circle cx="0" cy="-8.2" r="1.6" fill="#fff3d6" stroke="#2a2622" strokeWidth="0.8" />
      <circle cx="11" cy="-6" r="1.4" fill="#fff3d6" stroke="#2a2622" strokeWidth="0.8" />
    </g>
  );
}

export function LeaderboardIntroScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const step = Math.min(Math.max(0, stepAt), INTRO_STEPS.length - 1);
  const [presetIdx, setPresetIdx] = useState(0);
  const [boardScope, setBoardScope] = useState<"friends" | "global">("friends");
  const [bonusState, setBonusState] = useState<{
    at: number;
    pts: number;
    lastDelta: number;
    burstId: number;
  } | null>(null);

  const curBonus = bonusState && bonusState.at === step ? bonusState.pts : 0;
  const baseBonus = step >= 1 ? 250 : 0;
  const totalAdded = baseBonus + curBonus;
  const score = 1420 + totalAdded;
  const hasWon = totalAdded > 0;
  const lastDelta = bonusState && bonusState.at === step ? bonusState.lastDelta : step >= 1 ? 250 : 0;
  const burstKey = bonusState && bonusState.at === step ? bonusState.burstId : step;

  const activePreset = GAME_PRESETS[presetIdx];
  const focusBoard = step === 0 || step === 2;

  const rawPool = boardScope === "friends" ? FRIENDS_RIVALS : GLOBAL_RIVALS;
  const rankedList = [
    ...rawPool.map((p) => ({ name: p.name, score: p.score, avatar: p.avatar, isYou: false })),
    { name: "You", score, avatar: "Y", isYou: true },
  ].sort((a, b) => b.score - a.score || (a.isYou ? -1 : 1));

  const friendsRank =
    [
      ...FRIENDS_RIVALS.map((p) => ({ score: p.score, isYou: false })),
      { score, isYou: true },
    ]
      .sort((a, b) => b.score - a.score || (a.isYou ? -1 : 1))
      .findIndex((p) => p.isYou) + 1;

  const displayRank = !hasWon
    ? 42
    : boardScope === "friends"
      ? friendsRank
      : Math.max(4, 1840 - Math.floor((score - 1420) * 1.4));

  const yourIndex = rankedList.findIndex((p) => p.isYou);
  const nextRival = yourIndex > 0 ? rankedList[yourIndex - 1] : null;
  const rivalGap = nextRival ? Math.max(0, nextRival.score - score) : 0;

  const podiumTop3 = rankedList.slice(0, 3);
  const visibleRows =
    boardScope === "friends"
      ? rankedList.slice(0, 4)
      : [rankedList[0], rankedList[1], rankedList[2], rankedList.find((r) => r.isYou)!];

  const handlePreset = (i: number) => {
    setPresetIdx(i);
    setBonusState({ at: step, pts: 0, lastDelta: 0, burstId: burstKey + 1 });
  };

  const handleAddPoints = (delta: 100 | 250) => {
    if (step === 0) {
      setBonusState({ at: 1, pts: delta - 250, lastDelta: delta, burstId: burstKey + 1 });
      onPick?.(1);
      return;
    }
    setBonusState({
      at: step,
      pts: curBonus + delta,
      lastDelta: delta,
      burstId: burstKey + 1,
    });
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how a live gaming leaderboard works across <b>two real phones</b> — your <b>Match Result &amp; Score Controller</b> on the left and the <b>Live Trophy Podium &amp; Ranking Board</b> on the right. Tap <b>+100 pts Win</b> or <b>+250 pts Combo</b> to watch your rank climb!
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
                onClick={() => onPick?.(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.dualPhoneGrid}>
          {/* LEFT SMARTPHONE: MATCH RESULT & SCORE CONTROLLER */}
          <div
            className={s.mobileDevice}
            data-focus={!focusBoard}
            data-point-now={!focusBoard ? "" : undefined}
            data-point-under={!focusBoard ? "" : undefined}
            onClick={() => onPick?.(step === 3 ? 3 : 1)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Match Arena</span>
                <span className={s.rolePill} data-tone={hasWon ? (step >= 2 ? "online" : "ping") : "pain"}>
                  {!hasWon ? "Unranked" : step === 3 ? "Rival mode" : `+${lastDelta} pts!`}
                </span>
              </div>

              {/* LIVE ANIMATED MATCH ARENA + STAR BURST SVG */}
              <svg
                key={`arena-${burstKey}-${presetIdx}`}
                className={s.arenaCanvas}
                viewBox="0 0 264 134"
                role="img"
                aria-label="SkyQuest match result screen showing player score and live star burst celebration"
              >
                <rect x="0" y="0" width="264" height="134" fill={activePreset.arenaBg} />
                {/* subtle pastel arena lanes */}
                <path d="M0 104 Q132 82 264 104 L264 134 L0 134 Z" fill="#efe6d6" />
                <path d="M22 108 L242 108" stroke="#fff" strokeWidth="3" strokeDasharray="7 6" opacity="0.8" />
                <circle cx="34" cy="28" r="14" fill="#dfebf9" opacity="0.6" />
                <circle cx="232" cy="30" r="16" fill="#e2f2d7" opacity="0.65" />

                {/* Top-left game mode tag */}
                <rect x="10" y="9" width="112" height="19" rx="9.5" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
                <text x="66" y="21.5" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#2a2622">
                  {activePreset.mode}
                </text>

                {/* Top-right live points pill */}
                <rect x="176" y="9" width="78" height="19" rx="9.5" fill={hasWon ? "#e2f2d7" : "#fce0dc"} stroke="#2a2622" strokeWidth="1.2" />
                <text x="215" y="21.5" textAnchor="middle" fontSize="8.6" fontWeight="900" fill={hasWon ? "#244019" : "#7c271b"}>
                  {score.toLocaleString()} pts
                </text>

                {/* Animated Star Burst when won */}
                {hasWon ? (
                  <g transform="translate(132, 68)">
                    {/* Pulsing golden aura ring */}
                    <circle r="24" fill="rgba(246, 201, 91, 0.25)">
                      <animate attributeName="r" values="18;38;24" dur="1.6s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.85;0.1;0.6" dur="1.6s" repeatCount="indefinite" />
                    </circle>
                    {/* Radiating burst rays */}
                    <g stroke="#b7852b" strokeWidth="1.8" strokeLinecap="round">
                      <line x1="0" y1="-31" x2="0" y2="-40">
                        <animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" repeatCount="indefinite" />
                      </line>
                      <line x1="28" y1="-19" x2="36" y2="-24">
                        <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
                      </line>
                      <line x1="-28" y1="-19" x2="-36" y2="-24">
                        <animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" repeatCount="indefinite" />
                      </line>
                      <line x1="33" y1="7" x2="42" y2="9">
                        <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
                      </line>
                      <line x1="-33" y1="7" x2="-42" y2="9">
                        <animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" repeatCount="indefinite" />
                      </line>
                    </g>
                    {/* Floating 4-point star sparkles */}
                    <g fill="#f6c95b" stroke="#2a2622" strokeWidth="0.9">
                      <polygon points="-44,-26 -42,-20 -36,-18 -42,-16 -44,-10 -46,-16 -52,-18 -46,-20">
                        <animateTransform attributeName="transform" type="scale" values="0.85;1.12;0.85" dur="1.5s" repeatCount="indefinite" />
                      </polygon>
                      <polygon points="44,-26 46,-20 52,-18 46,-16 44,-10 42,-16 36,-18 42,-20">
                        <animateTransform attributeName="transform" type="scale" values="1.1;0.85;1.1" dur="1.5s" repeatCount="indefinite" />
                      </polygon>
                    </g>
                    {/* Center Victory Medal */}
                    <circle r="21" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
                    <circle r="15.5" fill="#f6c95b" stroke="#2a2622" strokeWidth="1.2" />
                    <text x="0" y="4.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#2a2622">
                      ★
                    </text>
                    {/* Floating +PTS badge */}
                    <g>
                      <rect x="-34" y="24" width="68" height="18" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                      <text x="0" y="36" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#244019">
                        +{totalAdded} PTS!
                      </text>
                    </g>
                  </g>
                ) : (
                  <g transform="translate(132, 68)">
                    <circle r="22" fill="#fff" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" />
                    <text x="0" y="5" textAnchor="middle" fontSize="16" fontWeight="900" fill="#a8402f">
                      ?
                    </text>
                    <rect x="-64" y="26" width="128" height="18" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                    <text x="0" y="38" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7c271b">
                      Match done · Rank unknown
                    </text>
                  </g>
                )}
              </svg>

              {/* SCORE CONTROLLER BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                <div className={s.destChips} role="group" aria-label="Game mode">
                  {GAME_PRESETS.map((g, i) => (
                    <button
                      key={g.label}
                      type="button"
                      className={s.destChip}
                      aria-pressed={presetIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreset(i);
                      }}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>

                <div className={s.controllerPlayerStrip}>
                  <div className={s.playerIdentity}>
                    <span className={s.playerAvatar} aria-hidden="true">Y</span>
                    <div className={s.playerMeta}>
                      <span className={s.playerName}>You · {score.toLocaleString()} pts</span>
                      <span className={s.playerSub}>
                        {!hasWon ? "Start score · #42" : `Earned +${totalAdded} pts this session`}
                      </span>
                    </div>
                  </div>
                  <span className={s.liveRankChip} data-won={hasWon}>
                    {hasWon ? `#${displayRank}` : "#?"}
                  </span>
                </div>

                <div className={s.scoreActionRow}>
                  <button
                    type="button"
                    className={s.scoreBtn}
                    data-kind="win"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddPoints(100);
                    }}
                  >
                    +100 pts Win
                  </button>
                  <button
                    type="button"
                    className={s.scoreBtn}
                    data-kind="combo"
                    data-hot={step === 0 || step === 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddPoints(250);
                    }}
                  >
                    +250 pts Combo ★
                  </button>
                </div>

                {step === 3 ? (
                  <div className={s.scopeBar} role="group" aria-label="Leaderboard scope">
                    <button
                      type="button"
                      className={s.scopeChip}
                      aria-pressed={boardScope === "friends"}
                      onClick={(e) => {
                        e.stopPropagation();
                        setBoardScope("friends");
                      }}
                    >
                      Friends Only
                    </button>
                    <button
                      type="button"
                      className={s.scopeChip}
                      aria-pressed={boardScope === "global"}
                      onClick={(e) => {
                        e.stopPropagation();
                        setBoardScope("global");
                      }}
                    >
                      Global Top
                    </button>
                  </div>
                ) : (
                  <div className={s.controllerHint} data-empty={!hasWon}>
                    {!hasWon
                      ? "⚠ Tap +100 Win or +250 Combo to post your score!"
                      : `✓ Score synced live — watch your rank jump!`}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE: LIVE RANK SYNC BRIDGE */}
          <div className={s.signalBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={!hasWon ? "pain" : step === 1 ? "ping" : "ok"}
            >
              {!hasWon ? "No sync" : step === 1 ? `+${lastDelta} →` : `← #${displayRank}`}
            </span>
            <svg width="48" height="24" viewBox="0 0 48 24">
              <path
                d="M 4 12 L 44 12"
                stroke={!hasWon ? "#c96f62" : step === 1 ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {hasWon && (
                <circle
                  r="3.8"
                  fill={step === 1 ? "#f6c95b" : "#7ea863"}
                  stroke="#2a2622"
                  strokeWidth="1.1"
                >
                  <animateMotion
                    dur="1.3s"
                    repeatCount="indefinite"
                    path={step === 1 ? "M 4 12 L 44 12" : "M 44 12 L 4 12"}
                  />
                </circle>
              )}
            </svg>
            <span className={s.signalLabel}>
              {!hasWon ? "Blind" : step === 1 ? "Instant" : step === 2 ? "#42 → #" + displayRank : rivalGap > 0 ? `-${rivalGap} pts` : "#1 Crown"}
            </span>
          </div>

          {/* RIGHT SMARTPHONE: LIVE TROPHY PODIUM & RANKING BOARD */}
          <div
            className={s.mobileDevice}
            data-board="true"
            data-focus={focusBoard}
            data-point-now={focusBoard ? "" : undefined}
            data-point-under={focusBoard ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 0 : 2)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Live Board</span>
                <span className={s.rolePill} data-tone={!hasWon ? "pain" : "online"}>
                  {!hasWon ? "No Ranks" : boardScope === "friends" ? "Friends" : "Global"}
                </span>
              </div>

              {/* LIVE TROPHY PODIUM SVG (GOLD / SILVER / BRONZE CROWN) */}
              <svg
                className={s.podiumCanvas}
                viewBox="0 0 264 134"
                role="img"
                aria-label="Live trophy podium showing gold, silver, and bronze top 3 players"
              >
                <rect x="0" y="0" width="264" height="134" fill="#f3f7fc" />
                <circle cx="132" cy="18" r="56" fill="#fff3d6" opacity="0.35" />

                {/* Top jump banner inside podium */}
                {hasWon ? (
                  <g>
                    <rect x="52" y="7" width="160" height="18" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                    <text x="132" y="19" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#244019">
                      {boardScope === "friends"
                        ? `▲ Rank jumped #42 → #${displayRank}!`
                        : `▲ Climbing Global · #${displayRank.toLocaleString()}`}
                    </text>
                  </g>
                ) : (
                  <g>
                    <rect x="46" y="7" width="172" height="18" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                    <text x="132" y="19" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7c271b">
                      ⚠ Podium locked · No live ranks
                    </text>
                  </g>
                )}

                {/* #2 SILVER PEDESTAL (Left) */}
                {(() => {
                  const p2 = podiumTop3[1];
                  const isYou2 = hasWon && p2?.isYou;
                  return (
                    <g transform="translate(22, 58)">
                      <circle cx="34" cy="6" r="13" fill={isYou2 ? "#e2f2d7" : "#dfebf9"} stroke="#2a2622" strokeWidth="1.5" />
                      <text x="34" y="10" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3568">
                        {hasWon ? p2?.avatar : "?"}
                      </text>
                      <rect
                        x="2"
                        y="22"
                        width="64"
                        height="54"
                        rx="8"
                        fill={isYou2 ? "#e2f2d7" : "#dfebf9"}
                        stroke={isYou2 ? "#244019" : "#2a2622"}
                        strokeWidth={isYou2 ? "2" : "1.5"}
                      />
                      <text x="34" y="37" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1e3568">
                        #2
                      </text>
                      <text x="34" y="50" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#2a2622">
                        {hasWon ? p2?.name : "???"}
                      </text>
                      <text x="34" y="63" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#4f473f">
                        {hasWon ? `${p2?.score.toLocaleString()}` : "---"}
                      </text>
                    </g>
                  );
                })()}

                {/* #1 GOLD CROWN PEDESTAL (Center) */}
                {(() => {
                  const p1 = podiumTop3[0];
                  const isYou1 = hasWon && p1?.isYou;
                  return (
                    <g transform="translate(96, 44)">
                      <CrownGlyph x={36} y={-5} fill={hasWon ? "#f6c95b" : "#e2d6c6"} />
                      <circle cx="36" cy="12" r="14" fill={isYou1 ? "#e2f2d7" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.6" />
                      <text x="36" y="16" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#6b4910">
                        {hasWon ? p1?.avatar : "?"}
                      </text>
                      <rect
                        x="0"
                        y="29"
                        width="72"
                        height="61"
                        rx="9"
                        fill={isYou1 ? "#e2f2d7" : "#fff3d6"}
                        stroke={isYou1 ? "#244019" : "#2a2622"}
                        strokeWidth={isYou1 ? "2.1" : "1.6"}
                      />
                      <text x="36" y="45" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#6b4910">
                        #1
                      </text>
                      <text x="36" y="59" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#2a2622">
                        {hasWon ? p1?.name : "???"}
                      </text>
                      <text x="36" y="73" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b4910">
                        {hasWon ? `${p1?.score.toLocaleString()} pts` : "---"}
                      </text>
                    </g>
                  );
                })()}

                {/* #3 BRONZE PEDESTAL (Right) */}
                {(() => {
                  const p3 = podiumTop3[2];
                  const isYou3 = hasWon && p3?.isYou;
                  return (
                    <g transform="translate(176, 66)">
                      {isYou3 && (
                        <circle cx="34" cy="4" r="17" fill="rgba(126, 168, 99, 0.28)">
                          <animate attributeName="r" values="14;21;14" dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.8;0.1;0.8" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle cx="34" cy="4" r="12.5" fill={isYou3 ? "#e2f2d7" : "#fde9ef"} stroke={isYou3 ? "#244019" : "#2a2622"} strokeWidth="1.6" />
                      <text x="34" y="8" textAnchor="middle" fontSize="9.8" fontWeight="900" fill={isYou3 ? "#244019" : "#7b2541"}>
                        {hasWon ? p3?.avatar : "?"}
                      </text>
                      <rect
                        x="2"
                        y="20"
                        width="64"
                        height="48"
                        rx="8"
                        fill={isYou3 ? "#e2f2d7" : "#fde9ef"}
                        stroke={isYou3 ? "#244019" : "#2a2622"}
                        strokeWidth={isYou3 ? "2" : "1.5"}
                      />
                      <text x="34" y="34" textAnchor="middle" fontSize="10.2" fontWeight="900" fill={isYou3 ? "#244019" : "#7b2541"}>
                        #3
                      </text>
                      <text x="34" y="46" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#2a2622">
                        {hasWon ? p3?.name : "???"}
                      </text>
                      <text x="34" y="58" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#4f473f">
                        {hasWon ? `${p3?.score.toLocaleString()}` : "---"}
                      </text>
                    </g>
                  );
                })()}
              </svg>

              {/* RANKING BOARD BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                {!hasWon ? (
                  <>
                    <div className={s.boardRow} data-unranked="true">
                      <span className={s.boardLeft}>
                        <span className={s.rankPill}>#42</span>
                        <span>You (Unranked)</span>
                      </span>
                      <span className={s.boardScore}>1,420 pts</span>
                    </div>
                    <div className={s.boardRow}>
                      <span className={s.boardLeft}>
                        <span className={s.rankPill}>?</span>
                        <span>Maya · Leo · Sam</span>
                      </span>
                      <span className={s.boardScore}>??? pts</span>
                    </div>
                    <span className={s.painBadge}>
                      ⚠ Who is #1? No idea if I beat friends!
                    </span>
                  </>
                ) : (
                  <>
                    <div className={s.boardList}>
                      {visibleRows.map((row) => {
                        const listRank =
                          rankedList.findIndex((p) => p.name === row.name && p.isYou === row.isYou) + 1;
                        const shownRank = row.isYou && boardScope === "global" ? displayRank : listRank;
                        const isRival = step === 3 && !row.isYou && nextRival?.name === row.name;
                        const medal = shownRank === 1 ? "👑" : shownRank === 2 ? "🥈" : shownRank === 3 ? "🥉" : "";
                        return (
                          <div
                            key={`${row.name}-${row.isYou ? "you" : "other"}`}
                            className={s.boardRow}
                            data-you={row.isYou}
                            data-rival={isRival}
                          >
                            <span className={s.boardLeft}>
                              <span className={s.rankPill}>#{shownRank}</span>
                              <span>
                                {row.name} {medal}
                              </span>
                              {row.isYou && <span className={s.youTag}>YOU</span>}
                            </span>
                            <span className={s.boardScore}>{row.score.toLocaleString()} pts</span>
                          </div>
                        );
                      })}
                    </div>

                    {step === 1 && (
                      <span className={s.solvedBadge}>✓ +{totalAdded} pts saved — climbing live!</span>
                    )}
                    {step === 2 && (
                      <span className={s.solvedBadge}>
                        ✓ Jumped #42 → #{displayRank} onto the podium!
                      </span>
                    )}
                    {step === 3 && (
                      <div className={s.rivalAlertCard} role="status">
                        {nextRival && rivalGap > 0
                          ? `⚡ Beat ${nextRival.name} by ${rivalGap} pts to climb!`
                          : "👑 You claimed #1! Tap +250 to extend your lead!"}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why it helps + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant ranks</span>
              <span className={s.introBenefitPill}>Friendly competition</span>
              <span className={s.introBenefitPill}>See nearby rivals</span>
              <span className={s.introBenefitPill}>Weekly rewards</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Fortnite</span>
              <span className={s.introAppPill}>Clash Royale</span>
              <span className={s.introAppPill}>Duolingo</span>
              <span className={s.introAppPill}>Strava</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full player story! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 1 — TWO CORE PATHS: SCORE UPDATE (WRITE) vs RANK LOOKUP (READ)
 * ========================================================================== */

const LB_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Score Update (Write)",
    icon: "/icons/leaderboard/trophy-podium.jpg",
    badge: "ZINCRBY",
    meta: "Record a player's match points in memory and shift their live rank in under 1 ms",
    heading: "Score Update (Write) — At a glance",
    tag: "50,000 updates/sec · Real-Time",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an airport flight board that magnetically slides a flight up three rows the instant its gate time changes — no reprinting the whole board.",
      },
      {
        label: "What happens",
        text: "Game Server validates the match, sends HTTP (Hypertext Transfer Protocol) POST /scores to the Leaderboard API (Application Programming Interface), and runs Redis ZINCRBY in RAM (Random Access Memory).",
      },
      {
        label: "Traffic & budget",
        text: "5M DAU (Daily Active Users) finishing matches generate ~50,000 score updates/sec at peak — each ZINCRBY finishes in O(log N) (~26 hops = ~0.5 ms).",
      },
      {
        label: "Durability & fairness",
        text: "An asynchronous event stream persists every match score to SQL (Structured Query Language) for audits, anti-cheat replay, and Redis disaster recovery.",
      },
    ],
    pro: "Redis Sorted Sets keep 50M players continuously sorted on every write with zero full-table re-sorting.",
    con: "Never accept raw scores directly from the player's phone — always validate match results on the authoritative Game Server first.",
  },
  {
    id: "server" as const,
    title: "2 · Rank Lookup (Read)",
    icon: "/icons/leaderboard/rank-ladder.jpg",
    badge: "ZREVRANK",
    meta: "Fetch Global Top-100, a player's exact rank, and ±5 nearby rivals in ~1–2 ms",
    heading: "Rank Lookup (Read) — At a glance",
    tag: "250,000 reads/sec · Sub-10 ms",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Glancing at a race leaderboard to see the Top 10 podium plus the 5 runners right ahead of you and 5 right behind you.",
      },
      {
        label: "What happens",
        text: "Client calls HTTP GET /ranks; Leaderboard Service runs ZREVRANK (exact rank) and ZREVRANGE (Top-100 or ±5 neighbors) directly from Redis Read Replicas.",
      },
      {
        label: "Hot-spot protection",
        text: "Millions of players open the Global Top-100 screen at once — caching that Top-100 JSON (JavaScript Object Notation) + avatars for 2 seconds absorbs 95%+ of podium traffic.",
      },
      {
        label: "Latency target",
        text: "~1 ms (millisecond) for Top-100 from edge cache; ~2 ms for personalized ±5 rank lookups from a Redis Read Replica.",
      },
    ],
    pro: "Skip List span counters let Redis compute rank #4,218,901 out of 50 million players in ~26 pointer hops without scanning everyone above.",
    con: "Hydrating player names and avatars from the User Profile database on every read will melt SQL unless profiles are cached separately.",
  },
] as const;

export function LeaderboardPillarsScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), LB_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
    onPick?.(i);
  };
  const current = LB_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Real-Time Gaming Leaderboard into its two ultra-fast paths: continuous Score Updates (ZINCRBY at 50K/sec) and instant Rank Lookups (ZREVRANK &amp; ZREVRANGE at 250K/sec) powered by Redis Sorted Sets in RAM (Random Access Memory).
        </span>
      </div>

      <div className={s.grid2}>
        {LB_PILLARS.map((p, i) => {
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
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="Score update write path: Game Server posts validated match points to Leaderboard API which runs Redis ZINCRBY in O(log N) and asynchronously logs to SQL"
            >
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#7b2541" strokeWidth="2.4" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.0s" repeatCount="indefinite" begin="-1.1s" path="M 358 76 L 414 86" />
              </circle>

              {/* Game Server */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Game Server</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">POST /scores (+250)</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Signed · 50K/sec</text>

              {/* Leaderboard Service */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Leaderboard API</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Validate + Tie-Break</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Anti-cheat guard ✓</text>

              {/* Redis ZSET */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.6" fontWeight="800" fill="#7b2541">Redis Sorted Set (ZINCRBY · ~0.5 ms)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Auto-sorted in RAM · O(log N) update ✓</text>

              {/* Async SQL Audit */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#4f3285">Async Score Log (SQL / History)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Durable backup for Redis rebuild &amp; audits</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="Rank lookup read path: Player requests Top-100 from 2-second edge cache or exact rank and nearby rivals from Redis Read Replicas in 2 milliseconds"
            >
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.55s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 358 76 L 414 86" />
              </circle>

              {/* Player Client */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">GET /ranks</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">250,000 reads/sec</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Top-100 &amp; My ±5</text>

              {/* Leaderboard API */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Leaderboard API</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Route global vs user</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">+ Profile Cache</text>

              {/* Top-100 Short Cache */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.6" fontWeight="800" fill="#244019">Top-100 Cache (2s TTL · ~1 ms ✓)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Shared podium JSON + cached avatars</text>

              {/* Redis Read Replicas */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#7b2541">Redis Read Replicas (~2 ms ✓)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">ZREVRANK + ZREVRANGE (r−5 .. r+5)</text>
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
 * 2. STEP 2 — SIZING, WHY SQL HURTS, SKIP LIST & O(log N) OPS (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Gaming Leaderboard interview by scoping: update a player's score in real time, show Global Top-100, show a player's exact rank plus ±5 nearby rivals, support Friends leaderboards, and reset cleanly each monthly season — all under 10 ms (milliseconds).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 50K Updates/s",
    state: "3.2 GB RAM Fits!",
    tone: "ok" as const,
    note: "With 50M MAU (Monthly Active Users) and 5M DAU (Daily Active Users), peak tournament bursts hit ~50,000 score updates/sec and ~250,000 rank reads/sec. Memory surprise: 50M players × ~64 bytes per Sorted Set entry is only ~3.2 GB (Gigabytes) of RAM (Random Access Memory)!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Why SQL Hurts",
    state: "O(N log N) Stall",
    tone: "bad" as const,
    note: "Why not use a relational SQL (Structured Query Language) database? Computing rank #4,218,901 via SELECT COUNT(*) WHERE score > X or ORDER BY score DESC scans millions of rows (seconds of latency!), and 50K writes/sec thrash B-Tree index pages and locks.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Skip List Core",
    state: "Hash + Express Lanes",
    tone: "cache" as const,
    note: "A Redis Sorted Set (ZSET) pairs two structures in RAM: a Hash Table for O(1) player→score lookup, and a multi-level Skip List with span counts on each express lane so jumping across millions of players takes only ~26 hops!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · O(log N) Ops",
    state: "26 Hops < 1 ms",
    tone: "warn" as const,
    note: "Because log₂(50,000,000) ≈ 26, every core leaderboard command stays blazing fast: ZINCRBY updates score in O(log N), ZREVRANK returns exact global rank in O(log N), and ZREVRANGE 0 99 fetches Top-100 in O(log N + K) — all under 1 ms!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Monthly Reset",
    state: "Zero-Downtime Key",
    tone: "db" as const,
    note: "Never run a massive DELETE across 50M keys at midnight! Include the season in the Redis key (lb:2026-04 → lb:2026-05). At month rollover, traffic writes to the fresh empty Sorted Set immediately while an async job archives last month's final standings to cold storage.",
    anchor: { x: 340, y: 254 },
  },
];

export function LeaderboardSizingScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), SIZING_STEPS.length - 1);
  const step = SIZING_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "bad" : idx === 3 ? "cache" : idx === 4 ? "warn" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second interview math: 50K updates/sec, 50M players fitting in ~3.2 GB (Gigabytes) of Redis RAM, why SQL (Structured Query Language) melts on live rank queries, and how a Redis Skip List answers every rank in ~26 hops.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, SQL Bottleneck &amp; Skip List Internals</span>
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
              aria-label="Gaming leaderboard sizing, SQL versus Redis Sorted Set comparison, Skip List express lanes, O(log N) commands, and monthly key rotation"
            >
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Update Score", d: "POST /scores → add points after match" },
                    { t: "2. Global Top-100", d: "Instant podium with player names & avatars" },
                    { t: "3. Exact Rank ±5", d: "Show my rank + 5 players above & below" },
                    { t: "4. Friends & Seasons", d: "Friends board + clean monthly cup resets" },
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
                    { t: "Real-Time Ranks", d: "Score updates visible in < 100 ms" },
                    { t: "Ultra-Fast Reads", d: "< 10 ms P99 (~1–2 ms from Redis)" },
                    { t: "Massive Scale", d: "50M MAU · 50K writes/s · 250K reads/s" },
                    { t: "Fair & Cheat-Proof", d: "Server-signed scores + deterministic ties" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 50K UPDATES/S & 3.2 GB RAM */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Throughput &amp; RAM Sizing: 50M Players Fit in ~3.2 GB!</text>

                  {/* Writes bar */}
                  <text x="40" y="82" fontSize="10.8" fontWeight="800" fill="#1e3568">Score Writes</text>
                  <rect x="176" y="64" width="460" height="26" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="64" width="128" height="26" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="240" y="81" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">50K updates/sec</text>
                  <text x="316" y="81" fontSize="9.3" fontWeight="700" fill="#4f473f">Peak tournament burst (5M DAU)</text>

                  {/* Reads bar */}
                  <text x="40" y="124" fontSize="10.8" fontWeight="800" fill="#244019">Rank Reads</text>
                  <rect x="176" y="106" width="460" height="26" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 188 119 L 624 119" />
                  </circle>
                  <text x="406" y="123" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    250,000 rank lookups/sec (Top-100 + ±5 neighbors)
                  </text>

                  {/* Memory Formula Boxes */}
                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <text x="56" y="179" fontSize="10.8" fontWeight="800" fill="#7b2541">Memory Math (Redis ZSET)</text>
                  <text x="56" y="198" fontSize="9.4" fontWeight="700" fill="#4f473f">50M players × ~64 bytes (ID + score + ptrs)</text>
                  <text x="56" y="216" fontSize="9.6" fontWeight="800" fill="#7b2541">= ~3.2 GB RAM → fits on 1 Redis node ✓</text>

                  <rect x="348" y="156" width="290" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="364" y="179" fontSize="10.8" fontWeight="800" fill="#6b4910">Keep Profiles Out of ZSET!</text>
                  <text x="364" y="198" fontSize="9.4" fontWeight="700" fill="#4f473f">Store only (user_id, score) in Sorted Set</text>
                  <text x="364" y="216" fontSize="9.6" fontWeight="800" fill="#6b4910">Fetch avatars/names from Profile Cache ✓</text>
                </>
              )}

              {/* STEP 3: WHY SQL HURTS */}
              {idx === 2 && (
                <>
                  {/* Left: SQL melts */}
                  <rect x="20" y="18" width="308" height="232" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="174" y="45" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#7c271b">✕ Relational SQL (50M Rows)</text>
                  <rect x="36" y="60" width="276" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="174" y="79" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">SELECT COUNT(*) FROM scores</text>
                  <text x="174" y="95" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">WHERE score &gt; 8420  -- Full Scan!</text>

                  <rect x="36" y="116" width="276" height="52" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="48" y="136" fontSize="9.8" fontWeight="800" fill="#a8402f">• O(N) / O(N log N) per rank query</text>
                  <text x="48" y="155" fontSize="9.4" fontWeight="700" fill="#4f473f">• 50K score writes/s thrash B-Tree locks</text>

                  <rect x="36" y="180" width="276" height="52" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="174" y="203" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#a8402f">Latency: 2,000–8,000 ms ✕</text>
                  <text x="174" y="220" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b4910">CPU spikes to 100% during live tournaments</text>

                  {/* Right: Redis Sorted Set wins */}
                  <rect x="352" y="18" width="308" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="506" y="45" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">✓ Redis Sorted Set (ZSET)</text>
                  <rect x="368" y="60" width="276" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="506" y="79" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">ZREVRANK lb:2026-04 player_42</text>
                  <text x="506" y="95" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Walks Skip List spans in RAM!</text>

                  <rect x="368" y="116" width="276" height="52" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="380" y="136" fontSize="9.8" fontWeight="800" fill="#244019">• O(log N) inserts &amp; exact rank</text>
                  <text x="380" y="155" fontSize="9.4" fontWeight="700" fill="#4f473f">• Single-threaded RAM = zero lock waits</text>

                  <rect x="368" y="180" width="276" height="52" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="506" y="203" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#244019">Latency: ~0.5 – 2 ms ✓</text>
                  <text x="506" y="220" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">1,000× faster than SQL ORDER BY</text>
                </>
              )}

              {/* STEP 4: SKIP LIST CORE (HASH + MULTI-LEVEL EXPRESS LANES) */}
              {idx === 3 && (
                <>
                  {/* Top Express Lane wire painted BEFORE nodes */}
                  <path d="M 110 74 L 580 74" stroke="#7b2541" strokeWidth="2.4" fill="none" />
                  <path d="M 110 130 L 580 130" stroke="#b7852b" strokeWidth="2" fill="none" />
                  <path d="M 110 184 L 580 184" stroke="#1e3568" strokeWidth="1.8" fill="none" />
                  {/* Animated skip-list search dot */}
                  <circle r="4.5" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 110 74 L 340 74 L 340 130 L 460 130 L 460 184 L 580 184" />
                  </circle>

                  {/* Title pill */}
                  <rect x="20" y="16" width="640" height="30" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="35" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#2a2622">
                    Inside Redis ZSET = Hash Table (O(1) score) + Skip List with Span Counts (O(log N) rank)
                  </text>

                  {/* Level Labels */}
                  <text x="26" y="78" fontSize="9.8" fontWeight="800" fill="#7b2541">L2 Express</text>
                  <text x="26" y="134" fontSize="9.8" fontWeight="800" fill="#6b4910">L1 Fast</text>
                  <text x="26" y="188" fontSize="9.8" fontWeight="800" fill="#1e3568">L0 Sorted</text>

                  {/* L2 Nodes */}
                  <rect x="100" y="58" width="90" height="32" rx="9" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="145" y="78" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7b2541">9,950 (#1)</text>
                  <rect x="220" y="54" width="84" height="18" rx="9" fill="#fff" stroke="#7b2541" strokeWidth="1.2" />
                  <text x="262" y="66" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#7b2541">span: +3M →</text>

                  <rect x="316" y="58" width="98" height="32" rx="9" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="365" y="78" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7b2541">6,400 (#3M)</text>

                  <rect x="530" y="58" width="128" height="32" rx="9" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="594" y="78" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7b2541">1,100 (#48M)</text>

                  {/* L1 Nodes */}
                  {[
                    { x: 100, t: "9,950" },
                    { x: 210, t: "8,200" },
                    { x: 316, t: "6,400" },
                    { x: 426, t: "4,850" },
                    { x: 530, t: "1,100" },
                  ].map((n) => (
                    <g key={n.t}>
                      <rect x={n.x} y="114" width="82" height="30" rx="8" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x={n.x + 41} y="133" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">{n.t}</text>
                    </g>
                  ))}

                  {/* L0 Sorted Nodes */}
                  {[
                    { x: 100, t: "9,950", hi: false },
                    { x: 186, t: "8,910", hi: false },
                    { x: 272, t: "6,400", hi: false },
                    { x: 358, t: "5,120", hi: false },
                    { x: 444, t: "4,850", hi: false },
                    { x: 530, t: "4,810 ★", hi: true },
                  ].map((n) => (
                    <g key={n.t}>
                      <rect
                        x={n.x}
                        y="168"
                        width="78"
                        height="30"
                        rx="8"
                        fill={n.hi ? "#e2f2d7" : "#dfebf9"}
                        stroke={n.hi ? "#244019" : "#1e3568"}
                        strokeWidth={n.hi ? "2" : "1.4"}
                      />
                      <text x={n.x + 39} y="187" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={n.hi ? "#244019" : "#1e3568"}>
                        {n.t}
                      </text>
                    </g>
                  ))}

                  {/* Bottom Hash Table strip */}
                  <rect x="20" y="212" width="640" height="40" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="340" y="230" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Companion Hash Table: dict[&quot;player_42&quot;] → 4,810 in O(1) · Sum Skip-List Spans → Exact Rank in ~26 hops ✓
                  </text>
                  <text x="340" y="244" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                    No tree rebalancing rotations needed — probabilistic levels stay balanced automatically
                  </text>
                </>
              )}

              {/* STEP 5: O(log N) COMMAND TAPE */}
              {idx === 4 && (
                <>
                  {/* Connecting guide wire painted BEFORE cards */}
                  <path d="M 110 112 L 570 112" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 110 112 L 570 112" />
                  </circle>

                  <rect x="20" y="16" width="640" height="30" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="35" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#2a2622">
                    3 Core Redis Sorted Set Commands — For N = 50,000,000 Players, log₂(N) ≈ 26 Hops!
                  </text>

                  {/* Command 1 */}
                  <rect x="20" y="58" width="202" height="108" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="121" y="81" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1 · ZINCRBY</text>
                  <text x="121" y="100" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ZINCRBY lb 250 u_42</text>
                  <rect x="44" y="114" width="154" height="36" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="121" y="130" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#1e3568">O(log N) · ~0.5 ms</text>
                  <text x="121" y="144" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Add points &amp; move rank</text>

                  {/* Command 2 */}
                  <rect x="239" y="58" width="202" height="108" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="81" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">2 · ZREVRANK</text>
                  <text x="340" y="100" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ZREVRANK lb u_42</text>
                  <rect x="263" y="114" width="154" height="36" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="130" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#244019">O(log N) · ~0.5 ms</text>
                  <text x="340" y="144" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Exact rank (#14,209)</text>

                  {/* Command 3 */}
                  <rect x="458" y="58" width="202" height="108" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="559" y="81" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">3 · ZREVRANGE</text>
                  <text x="559" y="100" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ZREVRANGE lb 0 99</text>
                  <rect x="482" y="114" width="154" height="36" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="559" y="130" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#6b4910">O(log N + K) · ~1 ms</text>
                  <text x="559" y="144" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">Top-100 or ±5 slice</text>

                  {/* Bottom summary bar */}
                  <rect x="20" y="182" width="640" height="68" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <text x="340" y="207" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">
                    Nearby Rivals (±5) Trick: 2 Fast Calls = Complete Screen!
                  </text>
                  <text x="340" y="228" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Step A: r = ZREVRANK lb u_42  →  Step B: ZREVRANGE lb (r − 5) (r + 5) WITHSCORES  ✓
                  </text>
                </>
              )}

              {/* STEP 6: MONTHLY RESET */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 218 110 L 274 110" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 464 110 L 520 110" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" path="M 218 110 L 274 110" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 464 110 L 520 110" />
                  </circle>

                  {/* Old Season */}
                  <rect x="20" y="38" width="198" height="142" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="119" y="66" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">lb:2026-04 (Closed)</text>
                  <rect x="36" y="80" width="166" height="30" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="119" y="99" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">Read-only snapshot</text>
                  <rect x="36" y="120" width="166" height="44" rx="8" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="119" y="139" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Archive to S3 / SQL</text>
                  <text x="119" y="154" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Expire via TTL (7 days)</text>

                  {/* Clock Cutover */}
                  <rect x="274" y="48" width="190" height="122" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="369" y="78" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Midnight Cutover</text>
                  <text x="369" y="100" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Key = lb:YYYY-MM</text>
                  <rect x="292" y="114" width="154" height="36" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="369" y="136" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Zero DELETE Locks ✓</text>

                  {/* New Season */}
                  <rect x="520" y="38" width="140" height="142" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="590" y="66" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">lb:2026-05</text>
                  <rect x="534" y="82" width="112" height="34" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="590" y="103" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Fresh 0 B RAM</text>
                  <text x="590" y="140" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Live writes</text>
                  <text x="590" y="156" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">immediately ✓</text>

                  {/* Bottom strip */}
                  <rect x="80" y="198" width="520" height="44" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">
                    Senior Bonus: Key-by-Season keeps RAM bounded (~3.2 GB) &amp; avoids midnight downtime!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Award season trophies asynchronously from the frozen lb:2026-04 snapshot
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and Skip List steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Writes</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />SQL Bottleneck</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Skip List</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />O(log N) &amp; Reset</span>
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
 * 3. STEP 3 — ARCHITECTURE EVOLUTION: BASIC → SHARDED TIE-BREAK (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic",
    state: "~800 ms · SQL Only",
    tone: "bad" as const,
    latency: "~800 ms ⚠",
    latencyTone: "bad" as const,
    note: "Start simple: Game Server → Leaderboard Service → Single SQL (Structured Query Language) Database. Fine for 10K players, but at 50M rows ORDER BY score DESC stalls at ~800+ ms and 50K updates/sec lock the index.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Sorted Set",
    state: "~1 ms · Redis ZSET",
    tone: "ok" as const,
    latency: "~1 ms ✓",
    latencyTone: "server" as const,
    note: "Introduce a Redis Sorted Set (ZSET) in RAM (Random Access Memory) for live ranking! ZINCRBY and ZREVRANK drop from ~800 ms to ~1 ms, while an async write-behind log persists every match score to SQL for disaster recovery.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "3 · Read Replicas",
    state: "250K R/s Scaled",
    tone: "cache" as const,
    latency: "~2 ms ✓",
    latencyTone: "cache" as const,
    note: "One Redis primary handles 50K writes/sec cleanly, but 250K rank lookups/sec will saturate its single thread. Add 3–4 Redis Read Replicas so all ZREVRANK and ±5 neighbor reads scale horizontally!",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "4 · Top-10 Cache",
    state: "Hot-Key Shield",
    tone: "warn" as const,
    latency: "~1 ms ✓",
    latencyTone: "warn" as const,
    note: "Everyone opens the Global Top-10 / Top-100 podium at once! Cache the rendered Top-100 JSON (JavaScript Object Notation) + hydrated user profiles in a 2-second edge/app cache so millions of viewers never hammer Redis or the User Profile DB.",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "5 · Shard by Bucket",
    state: "50M+ Score Ranges",
    tone: "db" as const,
    latency: "~2 ms ✓",
    latencyTone: "db" as const,
    note: "Need to scale past 1 Redis node's CPU (Central Processing Unit) or RAM? Partition into fixed score-range buckets (e.g., 0–999, 1000–4999, 5000+). Global rank = player's rank inside their bucket + ZCARD of all higher buckets — zero scatter-gather!",
    anchor: { x: 468, y: 254 },
  },
  {
    pill: "6 · Tie-Break",
    state: "Earlier Wins #1",
    tone: "info" as const,
    latency: "~2 ms ✓",
    latencyTone: "client" as const,
    note: "What if two players both have 9,500 points? Encode composite_score = score + (1 − timestamp / MAX_TS) so the player who reached 9,500 earlier gets a slightly larger float and ranks #1 deterministically!",
    anchor: { x: 256, y: 20 },
  },
];

export function LeaderboardArchScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const hasRedis = idx >= 1;
  const hasReplicas = idx >= 2;
  const hasTopCache = idx >= 3;
  const hasBuckets = idx >= 4;
  const hasTieBreak = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Gaming Leaderboard step by step: SQL MVP (~800 ms) → Redis Sorted Set (~1 ms) → Read Replicas → Top-10 Profile Cache → Score-Range Bucket Shards → Deterministic Timestamp Tie-Breaking.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Game Server → Leaderboard API → Redis / Cache / Buckets</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Latency: {step.latency}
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
              viewBox="0 0 680 268"
              role="img"
              aria-label="Animated gaming leaderboard architecture showing Game Server, Leaderboard Service, Redis Sorted Set with Read Replicas, Top-10 Cache, and Score-Range Buckets"
            >
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 142 132 L 194 132" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasRedis ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasRedis ? "2.4" : "1.5"}
                strokeDasharray={hasRedis ? undefined : "5 4"}
                fill="none"
              />
              <path
                d="M 326 132 L 404 132"
                stroke={hasTopCache ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasTopCache ? "2.3" : "1.5"}
                strokeDasharray={hasTopCache ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 || hasBuckets ? "2.4" : "1.7"}
                strokeDasharray={idx >= 1 && !hasBuckets ? "4 3" : undefined}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasRedis && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasTopCache && (
                <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 326 132 L 404 132" />
                </circle>
              )}
              <circle r="4.2" fill={idx === 0 ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur={idx === 0 ? "1.1s" : "2.0s"} repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
              </circle>

              {/* Left: Game Server & Players */}
              <rect x="18" y="62" width="124" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/leaderboard/trophy-podium.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Game &amp; Players</text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f473f">50K W/s · 250K R/s</text>

              {/* Center: Leaderboard Service */}
              <rect
                x="194"
                y="62"
                width="132"
                height="140"
                rx="15"
                fill={hasTieBreak ? "#dfebf9" : "#fff"}
                stroke={hasTieBreak ? "#1e3568" : "#2a2622"}
                strokeWidth={hasTieBreak ? "2.2" : "1.9"}
              />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">Leaderboard API</text>
              <rect
                x="204"
                y="160"
                width="112"
                height="30"
                rx="9"
                fill={idx === 0 ? "#fce0dc" : hasTieBreak ? "#fff3d6" : "#e2f2d7"}
                stroke={idx === 0 ? "#a8402f" : hasTieBreak ? "#b7852b" : "#244019"}
                strokeWidth="1.3"
              />
              <text
                x="260"
                y="179"
                textAnchor="middle"
                fontSize="8.9"
                fontWeight="800"
                fill={idx === 0 ? "#a8402f" : hasTieBreak ? "#6b4910" : "#244019"}
              >
                {hasTieBreak ? "score+(1−ts/MAX)" : step.latency}
              </text>

              {/* Top-Right: Redis Sorted Set + Read Replicas */}
              <g opacity={hasRedis ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 1 || idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#7b2541">
                  {hasReplicas ? "Redis ZSET Primary + 3 Replicas" : "Redis Sorted Set (ZSET · 3.2 GB)"}
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  {hasReplicas
                    ? "Primary: 50K ZINCRBY · Replicas: 250K ZREVRANK ✓"
                    : "ZINCRBY / ZREVRANK in O(log N) (~1 ms ✓)"}
                </text>
              </g>

              {/* Middle-Right: Top-10 / Top-100 Edge + Profile Cache */}
              <g opacity={hasTopCache ? 1 : 0.36}>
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
                  Top-10 / Top-100 + Profile Cache
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  2s TTL podium JSON + avatars → stops hot-key load
                </text>
              </g>

              {/* Bottom-Right: SQL Durable Log or Score-Range Bucket Shards */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={idx === 0 ? "#fce0dc" : "#f2eaf9"}
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 || hasBuckets ? "2.2" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.1" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                {hasBuckets
                  ? "Score-Range Buckets + SQL Backup"
                  : idx === 0
                    ? "Single SQL DB (ORDER BY Stall ✕)"
                    : "Async SQL Score Log (Recovery)"}
              </text>
              {hasBuckets ? (
                <>
                  {["0–999", "1K–4.9K", "5,000+"].map((bk, bi) => (
                    <g key={bk}>
                      <rect x={420 + bi * 78} y="212" width="70" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                      <text x={455 + bi * 78} y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">{bk}</text>
                    </g>
                  ))}
                </>
              ) : (
                <>
                  <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke={idx === 0 ? "#a8402f" : "#4f3285"} strokeWidth="1.3" />
                  <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                    {idx === 0 ? "50M rows scan → ~800 ms latency" : "Durable match_scores (rebuild ZSET)"}
                  </text>
                </>
              )}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis ZSET (~1 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Top-10 Cache</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Bucket Shards &amp; SQL</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Tie-Break Formula</span>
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
 * 4. STEP 4 — 4 KEY TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Bucket vs Hash Shard",
    state: "Score buckets win",
    tone: "info" as const,
    title: "1/4 · Bucket vs Hash Shard",
    sub: "Range partitions beat scatter-gather",
    points: [
      "Hash(user_id) scatters Top-100 across every shard",
      "Score buckets keep Top-100 inside the top shard!",
      "Global rank = bucket rank + ZCARD(higher buckets)",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "If you shard by hash(user_id), every Top-100 or rank query must scatter-gather across all shards. Fixed score-range buckets (e.g., 0–999, 1000–4999, 5000+) answer Top-100 from the highest bucket alone and compute exact rank by adding ZCARD of higher buckets!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Friends Board",
    state: "ZMSCORE + App Sort",
    tone: "ok" as const,
    title: "2/4 · Friends Leaderboard",
    sub: "Zero per-user ZSET explosion",
    points: [
      "50M per-user Sorted Sets would waste terabytes",
      "Fetch 100–200 friend IDs from Social Graph",
      "Run 1 batch ZMSCORE + sort 200 items in < 1 ms",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Never maintain 50 million separate Redis Sorted Sets for every player's friend list! Instead, fetch the player's ~50–200 friend IDs, call Redis ZMSCORE in one pipelined request against the global Sorted Set, and sort 200 numbers in app memory in microseconds.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Tie-Breaking",
    state: "Earlier wins rank #1",
    tone: "warn" as const,
    title: "3/4 · Equal Score Tie-Breaking",
    sub: "Deterministic composite score",
    points: [
      "Default Redis ZSET breaks ties alphabetically by ID",
      "Pack score + (1 − timestamp / MAX_TS) into float",
      "Watch IEEE-754 53-bit precision limit (~9×10¹⁵)",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "By default, Redis breaks tied scores lexicographically by member ID (unfair!). Instead, encode score + (1 − timestamp / MAX_TS) or bit-pack score and inverted seconds within the 53-bit IEEE-754 mantissa so whoever hit the score first ranks higher.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Anti-Cheat",
    state: "Server-signed scores",
    tone: "bad" as const,
    title: "4/4 · Anti-Cheat & Abuse",
    sub: "Never trust the game client",
    points: [
      "Game Server signs match deltas — reject client POSTs",
      "Cap max points/match + Token Bucket rate limit",
      "Async anomaly detector bans impossible score spikes",
    ],
    fill: "#fce0dc",
    stroke: "#a8402f",
    note: "If a mobile client can POST { score: 999999 }, cheaters ruin the podium in 5 seconds. Require authoritative Game Servers to submit signed match deltas, enforce per-match score ceilings, and stream suspicious velocity spikes to an async fraud-review queue.",
    anchor: { x: 505, y: 256 },
  },
];

export function LeaderboardTradeoffsScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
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
          Master the 4 follow-up trade-offs interviewers always ask: Score-Range Buckets vs Hash Sharding, Friends Leaderboards via ZMSCORE, Timestamp Tie-Breaking, and Server-Signed Anti-Cheat.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Gaming Leaderboard Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "bad"}>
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
            <div className={s.pillRowSingle} role="group" aria-label="Leaderboard trade-off spotlight">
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

            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Bucket versus Hash Sharding, Friends Board, Tie-Breaking, and Anti-Cheat"
            >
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
                    <text x={pos.x + 16} y={pos.y + 24} fontSize="11.4" fontWeight="800" fill={card.stroke}>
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
 * 5. STEP 5 — CHOOSE THE RIGHT LEADERBOARD PATTERN (moments: 4)
 * ========================================================================== */

const LB_CHOOSE_CASES = [
  {
    id: "top100",
    title: "1 · Global Top-100",
    signal: "Millions open the same global podium screen at once",
    winner: "cache" as const,
    winnerTone: "warn" as const,
    winnerLabel: "ZSET + 2s Cache",
    winnerTools: "ZREVRANGE 0 99 · Edge JSON Cache",
    why: "Everyone sees the exact same Top-100 list! Reading ZREVRANGE 0 99 once every 2 seconds and caching the hydrated JSON (JavaScript Object Notation) + avatars absorbs 99% of podium traffic at ~1 ms.",
    switchLater: "Drop TTL (Time To Live) to 500 ms during esports finals when live broadcast viewers expect instant rank flips.",
    cacheNote: "Winner! 1 query/2s serves millions in ~1 ms",
    zsetNote: "Direct Redis reads waste CPU on identical podiums",
    friendNote: "Not needed — global board is shared by all",
  },
  {
    id: "nearby",
    title: "2 · Nearby Rank ±5",
    signal: "Every player wants their exact rank + 5 rivals above & below",
    winner: "zset" as const,
    winnerTone: "server" as const,
    winnerLabel: "Redis Read Replicas",
    winnerTools: "ZREVRANK + ZREVRANGE (r−5 .. r+5)",
    why: "Every player's neighborhood is unique, so edge caching won't hit. Redis Read Replicas execute ZREVRANK (O(log N)) followed by ZREVRANGE r−5 r+5 in ~2 ms total!",
    switchLater: "Add Score-Range Bucket Shards once a single Redis primary approaches 80K+ writes/sec or 20+ GB RAM.",
    cacheNote: "Low hit rate — every user has a unique slice",
    zsetNote: "Winner! ~2 ms personalized ±5 slice on replicas",
    friendNote: "Only covers friends, misses global neighbors",
  },
  {
    id: "friends",
    title: "3 · Friends Only",
    signal: "Compare my score against my 120 in-game friends",
    winner: "friend" as const,
    winnerTone: "client" as const,
    winnerLabel: "ZMSCORE + App Sort",
    winnerTools: "Social Graph IDs · Pipelined ZMSCORE",
    why: "Storing a separate Sorted Set per user explodes memory by 100×. Instead, fetch the player's friend IDs, batch-read their scores from the global ZSET with ZMSCORE, and sort 120 items in memory in < 1 ms!",
    switchLater: "If a guild/clan has 5,000+ members, create one dedicated ZSET per guild (guild:99) instead of calling ZMSCORE on 5,000 IDs.",
    cacheNote: "Cannot share across users — unique friend lists",
    zsetNote: "Per-user ZSET wastes terabytes on duplicate writes",
    friendNote: "Winner! Zero extra RAM · < 1 ms in-app sort",
  },
  {
    id: "seasonal",
    title: "4 · Seasonal Cups",
    signal: "Monthly ranked seasons with clean resets & trophy history",
    winner: "cache" as const,
    winnerTone: "db" as const,
    winnerLabel: "Key-Rotated ZSET",
    winnerTools: "lb:YYYY-MM · Cold SQL Archive",
    why: "Include the season in the Redis key (lb:2026-05). Midnight rollover needs zero blocking deletes — new matches write to the empty ZSET while last month's frozen key archives asynchronously to SQL/object storage.",
    switchLater: "Keep an all-time lifetime board in a separate key (lb:all-time) if players also want career cumulative rankings.",
    cacheNote: "Winner! Instant key rotation + cached final podium",
    zsetNote: "Single un-versioned key forces risky bulk DELETE",
    friendNote: "Pass season key into ZMSCORE for seasonal friends",
  },
] as const;

export function LeaderboardChooseScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), LB_CHOOSE_CASES.length - 1);
  const c = LB_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "cache",
      label: "ZSET + Short Podium Cache / Key Rotation",
      icon: "/icons/leaderboard/trophy-podium.jpg",
      y: 18,
      note: c.cacheNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "cache",
    },
    {
      key: "zset",
      label: "Redis Read Replicas (ZREVRANK + ZREVRANGE)",
      icon: "/icons/leaderboard/rank-ladder.jpg",
      y: 74,
      note: c.zsetNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "zset",
    },
    {
      key: "friend",
      label: "Batch ZMSCORE + In-Memory App Sort",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.friendNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "friend",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Gaming Leaderboard features to the exact Redis Sorted Set, caching, and key-rotation pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {LB_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning gaming leaderboard pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires painted BEFORE animated dot and lanes */}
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
              <text x="360" y={lane.y + 20} fontSize="10.2" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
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
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Gaming Leaderboard Hub: Start with sizing (50M players ≈ 3.2 GB RAM, 50K updates/sec, 250K reads/sec), then walk the 3 branches — Redis Sorted Set core, Scaling to 50M+ with Read Replicas, Top-10 Cache & Score Buckets, and Resilience + Tie-Breaking.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Why Not SQL",
    say: "Point at Branch 1 (Redis Sorted Set): SQL ORDER BY or COUNT(*) WHERE score > X scans millions of rows in O(N) — stalling at seconds under 50K writes/sec. A Redis Sorted Set pairs a Hash Table with a Skip List so ZINCRBY and ZREVRANK finish in O(log N) (~26 hops = < 1 ms)!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · 50M Players",
    say: "Point at Branch 2 (Scale to 50M+): 50M entries take only ~3.2 GB of RAM! Add Redis Read Replicas for 250K reads/sec, cache Global Top-100 + avatars for 2 seconds, and if writes outgrow one node, shard by fixed score-range buckets (rank = bucket rank + ZCARD of higher buckets).",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Redis Dies",
    say: "Point at Branch 3 (Resilience & Fair Play): Never treat Redis RAM as your only source of truth! Enable AOF (Append-Only File) / RDB snapshots + automatic replica failover, and stream every validated match score to a durable SQL/NoSQL score log so you can rebuild the Sorted Set cleanly from scratch.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Equal Scores",
    say: "Point above Branch 2 wire: Default Redis breaks tied scores alphabetically by user ID. Encode a composite score like score + (1 − timestamp / MAX_TS) within the 53-bit float mantissa so whoever reached the score first wins rank #1 deterministically!",
    anchor: { x: 266, y: 112 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why not just use a SQL database with an index on score?",
    a: "Computing rank #4,218,901 needs COUNT(*) over millions of rows (O(N) seconds) and 50K writes/s lock B-Tree pages; Redis Skip List does it in ~26 hops (< 1 ms).",
  },
  {
    tab: 2,
    q: "Q2 · How do you scale this to 50M players and 250K reads/sec?",
    a: "50M players fit in ~3.2 GB RAM. Add Read Replicas, a 2-second Top-100 + profile cache, and fixed score-range buckets if write CPU outgrows one node.",
  },
  {
    tab: 3,
    q: "Q3 · What happens if the Redis primary crashes and loses memory?",
    a: "Fail over to a warm replica in seconds, enable AOF/RDB persistence, and replay the durable async SQL match-score log to rebuild the Sorted Set cleanly.",
  },
  {
    tab: 4,
    q: "Q4 · How do you break ties when two players have the exact same score?",
    a: "Encode composite_score = score + (1 − timestamp / MAX_TS) so earlier achievers get a slightly higher float and win rank #1 deterministically.",
  },
] as const;

const PITCH_30S =
  "A real-time Gaming Leaderboard for 50 million players handles about 50,000 score updates/sec and 250,000 rank reads/sec — yet storing (user_id, score) in a Redis Sorted Set takes only ~3.2 GB (Gigabytes) of RAM (Random Access Memory). Unlike SQL (Structured Query Language) ORDER BY or COUNT(*) scans that stall at seconds, Redis pairs a Hash Table with a multi-level Skip List so ZINCRBY, ZREVRANK, and ZREVRANGE finish in O(log N) (~26 hops, under 1 ms). To scale reads, I add Redis Read Replicas, cache the Global Top-100 JSON (JavaScript Object Notation) + user avatars for 2 seconds, and serve Friends boards via a single batched ZMSCORE plus in-app sort. If traffic outgrows one primary, I shard by fixed score-range buckets so global rank is just bucket rank plus ZCARD of higher buckets. Finally, server-signed match scores stop cheating, timestamp tie-breaking ranks earlier achievers first, seasonal keys (lb:YYYY-MM) reset cleanly with zero downtime, and an async SQL score log guarantees full recovery if Redis fails.";

const MEMORY_PILLS = [
  "50M Players ≈ 3.2 GB Redis RAM",
  "50K ZINCRBY/s · 250K ZREVRANK/s",
  "Skip List = O(log N) (~26 Hops < 1 ms)",
  "Top-100 = 2s Cache · Friends = ZMSCORE",
  "Shard by Score Bucket (No Scatter-Gather)",
  "Tie-Break: score + (1 − ts / MAX_TS)",
];

export function LeaderboardInterviewScene({ at, frame, onPick }: LeaderboardSceneProps) {
  const stepAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === stepAt ? manual.idx : stepAt), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at: stepAt, idx: i });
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

  const showZset = idx === 0 || idx === 1;
  const showScale = idx === 0 || idx === 2 || idx === 4;
  const showResilience = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Gaming Leaderboard whiteboard: connect the core hub to Redis Sorted Set (Why Not SQL), Scale to 50M+ (Replicas, Top-10 Cache, Score Buckets &amp; Tie-Break), and Resilience (SQL Rebuild &amp; Anti-Cheat).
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
          aria-label="Interview whiteboard connecting Gaming Leaderboard hub to Redis Sorted Set, Scaling to 50 Million Players with Tie-Breaking, and Resilience with SQL Recovery"
        >
          {/* Dynamic outer-rim anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Gaming Leaderboard Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/leaderboard/trophy-podium.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Leaderboard</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">50K W/s · 250K R/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showZset ? "#7b2541" : "#d6cfc4"} strokeWidth={showZset ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showScale ? "#244019" : "#d6cfc4"} strokeWidth={showScale ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResilience ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showResilience ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showZset && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showScale && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResilience && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Equal Scores badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 4 && (
            <g>
              <rect x="190" y="120" width="152" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                score + (1 − ts/MAX)
              </text>
            </g>
          )}

          {/* Branch 1: Redis Sorted Set */}
          <g opacity={showZset ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/leaderboard/rank-ladder.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7b2541">1 · Redis Sorted Set</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Skip List O(log N) · Beats SQL Scan</text>
          </g>

          {/* Branch 2: Scale to 50M+ */}
          <g opacity={showScale ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/leaderboard/trophy-podium.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Scale to 50M Players</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">Replicas · Top-10 Cache · Score Buckets</text>
          </g>

          {/* Branch 3: Resilience & Fair Play */}
          <g opacity={showResilience ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Resilience &amp; Fair Play</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">SQL Score Log · AOF · Anti-Cheat</text>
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
          <small>Step 1 · Size &amp; Pick ZSET</small>
          <span>50M players fit in ~3.2 GB RAM; Redis Skip List beats SQL O(N) scans at &lt; 1 ms.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Scale Reads &amp; Shards</small>
          <span>Add Read Replicas, 2s Top-100 cache, ZMSCORE for Friends, and Score-Range Buckets.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Fairness</small>
          <span>Timestamp tie-breaks, server-signed anti-cheat, seasonal keys, and async SQL rebuild.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;50M players take only ~3.2 GB in a Redis Sorted Set, giving O(log N) updates and exact ranks in ~1 ms. I scale 250K reads/sec with Read Replicas + a 2-second Top-100 cache, serve Friends via ZMSCORE, shard by score-range buckets when writes outgrow one node, and persist scores asynchronously to SQL for disaster recovery.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store scores in MySQL with an index and run SELECT COUNT(*) WHERE score &gt; X on every screen refresh — and trust the score sent directly from the mobile app.&rdquo;
        </div>
      </div>
    </div>
  );
}
