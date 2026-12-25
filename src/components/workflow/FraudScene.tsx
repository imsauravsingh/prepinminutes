"use client";

/*
 * Bespoke white-stage visual scenes for Design a Fraud Detection System:
 *   1. FraudIntroScene     (frd-intro, moments: 4)        — End-user Purchase Simulator (shield.pay) + Buyer's Bank Phone
 *   2. FraudPillarsScene   (frd-pillars, moments: 2)      — Live Rules & Signals (Fast) vs ML Risk Score & Review (Smart)
 *   3. FraudSizingScene    (frd-sizing, moments: 6)       — Scope, 50K Swipes/s, < 50 ms SLA, Feature Velocity, False-Positive Cost, Model Drift
 *   4. FraudArchScene      (frd-architecture, moments: 6) — Basic Rules, Velocity Counters, Feature Store, ML Scoring, Allow/Review/Block, Feedback Loop
 *   5. FraudTradeoffsScene (frd-tradeoffs, moments: 4)    — Precision vs Recall, Sync vs Async, Rules vs ML, Fail-Open vs Fail-Closed
 *   6. FraudChooseScene    (frd-choose, moments: 4)       — Card Checkout, Fake Signups, Account Takeover, Promo Abuse
 *   7. FraudInterviewScene (frd-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + copyable 30s pitch
 */

import { useState } from "react";
import s from "./FraudScene.module.css";

/* ============================================================================
 * 1. STEP 1 — WHAT IS FRAUD DETECTION? (Smartphone Swipe ↔ Risk Bridge ↔ Bank Radar Console)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Card Swipe", "3 · Instant Check", "4 · Safe or Blocked"] as const;

type IntroBand = "safe" | "otp" | "block";

interface IntroTx {
  chip: string;
  merchant: string;
  city: string;
  amount: string;
  score: number;
  band: IntroBand;
  bandLabel: string;
  verdict: string;
  phoneVerdict: string;
  clues: readonly { text: string; alert: "ok" | "warn" | "bad" }[];
  signals: readonly { name: string; value: string; status: "ok" | "warn" | "bad" }[];
  blips: readonly { x: number; y: number; tone: "ok" | "warn" | "bad" }[];
  guardNote: string;
  phoneNote: string;
}

const INTRO_TXS: readonly IntroTx[] = [
  {
    chip: "☕ $5 Coffee",
    merchant: "Corner Cafe",
    city: "Chicago · Home",
    amount: "$5.00",
    score: 8,
    band: "safe",
    bandLabel: "Low Risk",
    verdict: "Approved ✓",
    phoneVerdict: "✓ Paid $5.00 at Corner Cafe",
    clues: [
      { text: "Chicago · Usual spot", alert: "ok" },
      { text: "Normal spend ($5)", alert: "ok" },
      { text: "Your regular phone", alert: "ok" },
    ],
    signals: [
      { name: "City", value: "Home", status: "ok" },
      { name: "Spend", value: "Normal", status: "ok" },
      { name: "Speed", value: "1 swipe", status: "ok" },
    ],
    blips: [
      { x: 64, y: 58, tone: "ok" },
      { x: 85, y: 74, tone: "ok" },
    ],
    guardNote: "Matches your everyday Chicago morning coffee habit. Approved in a blink with zero popups!",
    phoneNote: "Smooth tap-to-pay! No text codes, no waiting at the counter.",
  },
  {
    chip: "✈ $620 Flight",
    merchant: "SkyLine Air",
    city: "Overseas · New Site",
    amount: "$620.00",
    score: 58,
    band: "otp",
    bandLabel: "Borderline",
    verdict: "Verify with OTP",
    phoneVerdict: "🔐 Enter 6-Digit Code",
    clues: [
      { text: "New overseas airline", alert: "warn" },
      { text: "Bigger spend ($620)", alert: "warn" },
      { text: "1st time on laptop", alert: "warn" },
    ],
    signals: [
      { name: "City", value: "Abroad", status: "warn" },
      { name: "Spend", value: "Medium", status: "warn" },
      { name: "Speed", value: "1 swipe", status: "ok" },
    ],
    blips: [
      { x: 102, y: 46, tone: "warn" },
      { x: 54, y: 84, tone: "ok" },
    ],
    guardNote: "Could be a real trip or a scam! Sending a quick 6-digit phone text check so real travelers are never stranded.",
    phoneNote: "Quick check: tap Confirm Code (482910) below to approve your flight.",
  },
  {
    chip: "💻 $1,800 Laptop",
    merchant: "London Tech",
    city: "London · 5 Taps/10s",
    amount: "$1,800.00",
    score: 94,
    band: "block",
    bandLabel: "High Risk",
    verdict: "Card Blocked!",
    phoneVerdict: "⛔ Blocked · $0 Lost",
    clues: [
      { text: "London · 2m after Chicago", alert: "bad" },
      { text: "$1,800 (360× coffee)", alert: "bad" },
      { text: "5 rapid card tries", alert: "bad" },
    ],
    signals: [
      { name: "City", value: "4,000 mi!", status: "bad" },
      { name: "Spend", value: "360× usual", status: "bad" },
      { name: "Speed", value: "5 in 10s!", status: "bad" },
    ],
    blips: [
      { x: 112, y: 38, tone: "bad" },
      { x: 42, y: 42, tone: "bad" },
      { x: 108, y: 92, tone: "bad" },
    ],
    guardNote: "Impossible travel from Chicago to London in 2 minutes + rapid swipes! Charge stopped before $1 leaves.",
    phoneNote: "Thief blocked at checkout! Tap Freeze Card or confirm if it was you.",
  },
];

function RiskGaugeSvg({ score, active, band }: { score: number; active: boolean; band: IntroBand }) {
  const shown = active ? score : 0;
  // Semi-circle arc from (10, 44) to (62, 44), radius 26 => circumference half ≈ 81.68
  const arcLen = 81.7;
  const dashOffset = arcLen - (arcLen * Math.min(100, Math.max(0, shown))) / 100;
  const strokeColor = !active
    ? "#c96f62"
    : band === "safe"
      ? "#3f7d2b"
      : band === "otp"
        ? "#c98a1c"
        : "#c9402d";

  return (
    <svg width="72" height="52" viewBox="0 0 72 52" aria-hidden="true">
      {/* Background track */}
      <path
        d="M 10 44 A 26 26 0 0 1 62 44"
        fill="none"
        stroke="#e6ddd0"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Active filled arc */}
      <path
        d="M 10 44 A 26 26 0 0 1 62 44"
        fill="none"
        stroke={strokeColor}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray={arcLen}
        strokeDashoffset={dashOffset}
        style={{ transition: "stroke-dashoffset 280ms ease, stroke 220ms ease" }}
      />
      <text x="36" y="38" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#2a2622">
        {active ? shown : "—"}
      </text>
      <text x="36" y="48.5" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#6f665c">
        {active ? "/ 100" : "OFF"}
      </text>
    </svg>
  );
}

export function FraudIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [txIdx, setTxIdx] = useState(2);
  const [guardAction, setGuardAction] = useState<"confirm" | "block" | null>(null);

  const tx = INTRO_TXS[txIdx];
  const focusConsole = step >= 2;
  const scoreLive = step >= 2;
  const displayScore = step === 0 ? 0 : step === 1 ? Math.round(tx.score * 0.45) : tx.score;

  const pickTx = (i: number) => {
    setTxIdx(i);
    setGuardAction(null);
    if (step === 0) onPick?.(1);
  };

  const radarBg =
    step === 0
      ? "#f6f2ea"
      : step === 1
        ? "#eef5fc"
        : tx.band === "safe"
          ? "#eef8e8"
          : tx.band === "otp"
            ? "#fef8e7"
            : "#fdeee9";

  const radarStroke =
    step === 0
      ? "#c9bfb0"
      : step === 1
        ? "#6d96d1"
        : tx.band === "safe"
          ? "#5c9442"
          : tx.band === "otp"
            ? "#cf9527"
            : "#cf5342";

  const toneForPill =
    step === 0
      ? "bad"
      : step === 1
        ? "scan"
        : tx.band === "safe"
          ? "ok"
          : tx.band === "otp"
            ? "warn"
            : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Tap any purchase on the <b>buyer&apos;s phone</b>, watch the <b>live risk meter &amp; radar sweep</b> score it in a blink, and see the <b>Bank Guard Console</b> decide: <b>Approved ✓</b>, <b>Verify with OTP</b>, or <b>Card Blocked!</b>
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
                  setGuardAction(null);
                  onPick?.(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.fraudDemoGrid}>
          {/* LEFT SMARTPHONE: CARD-SWIPE & PURCHASE ALERT */}
          <div
            className={s.mobileDevice}
            data-focus={!focusConsole}
            data-point-now={!focusConsole ? "" : undefined}
            data-point-under={!focusConsole ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 1 ? 2 : 1)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Pay Wallet</span>
                <span className={s.rolePill} data-tone={step === 0 ? "bad" : step === 3 ? toneForPill : "scan"}>
                  {step === 0 ? "No Guard" : step === 1 ? "Tap to Pay" : step === 2 ? "Checking…" : tx.band === "safe" ? "Paid ✓" : tx.band === "otp" ? "OTP Sent" : "Paused ⛔"}
                </span>
              </div>

              {/* LIVE CONTACTLESS CARD-SWIPE VISUAL */}
              <svg
                className={s.walletCanvas}
                viewBox="0 0 264 126"
                role="img"
                aria-label="Smartphone contactless card swipe showing merchant, amount, and live tap waves"
              >
                <rect x="0" y="0" width="264" height="126" fill="#f6f2ea" />

                {/* Subtle terminal reader pad on right */}
                <rect x="166" y="14" width="84" height="98" rx="11" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
                <rect x="174" y="22" width="68" height="32" rx="6" fill={step === 0 ? "#fce0dc" : step < 3 ? "#dfebf9" : tx.band === "safe" ? "#e2f2d7" : tx.band === "otp" ? "#fff3d6" : "#fce0dc"} stroke="#2a2622" strokeWidth="1.1" />
                <text x="208" y="36" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#2a2622">
                  {tx.amount}
                </text>
                <text x="208" y="47" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#4f473f">
                  {tx.merchant}
                </text>

                {/* Terminal status badge */}
                <rect x="176" y="64" width="64" height="18" rx="9" fill="#2a2622" />
                <text x="208" y="76" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#fff">
                  {step === 0 ? "NO CHECK" : step === 1 ? "SWIPING…" : step === 2 ? `SCORE ${tx.score}` : tx.band === "safe" ? "APPROVED ✓" : tx.band === "otp" ? "VERIFY OTP" : "BLOCKED ⛔"}
                </text>

                {/* Tiny keypad dots */}
                <g fill="#d5cab9">
                  <circle cx="188" cy="94" r="2.2" />
                  <circle cx="201" cy="94" r="2.2" />
                  <circle cx="215" cy="94" r="2.2" />
                  <circle cx="228" cy="94" r="2.2" />
                  <circle cx="188" cy="103" r="2.2" />
                  <circle cx="201" cy="103" r="2.2" />
                  <circle cx="215" cy="103" r="2.2" />
                  <circle cx="228" cy="103" r="2.2" />
                </g>

                {/* Bank Card on left */}
                <g transform="translate(14, 20)">
                  <rect
                    x="0"
                    y="0"
                    width="126"
                    height="82"
                    rx="11"
                    fill={step === 0 ? "#fce0dc" : "#dfebf9"}
                    stroke="#2a2622"
                    strokeWidth="1.6"
                  />
                  {/* Card stripe accent */}
                  <rect x="0" y="12" width="126" height="14" fill="#2a2622" />
                  <text x="10" y="22" fontSize="7.4" fontWeight="800" fill="#fff">
                    SHIELD BANK
                  </text>
                  <text x="116" y="22" textAnchor="end" fontSize="7" fontWeight="800" fill="#fff3d6">
                    DEBIT
                  </text>

                  {/* Gold EMV chip */}
                  <rect x="11" y="35" width="20" height="15" rx="3" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.1" />
                  <path d="M 11 42.5 L 31 42.5 M 21 35 L 21 50" stroke="#b7852b" strokeWidth="0.9" />

                  <text x="11" y="64" fontSize="8.8" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#1e3568">
                    •••• 4829
                  </text>
                  <text x="11" y="75" fontSize="6.9" fontWeight="700" fill="#4f473f">
                    {tx.city}
                  </text>
                </g>

                {/* Animated contactless tap waves between card and terminal */}
                <g transform="translate(146, 61)" fill="none" stroke={step === 0 ? "#c9402d" : "#1e3568"} strokeWidth="1.8" strokeLinecap="round">
                  <path d="M 0 -6 A 8 8 0 0 1 0 6">
                    <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" repeatCount="indefinite" />
                  </path>
                  <path d="M 5 -11 A 14 14 0 0 1 5 11">
                    <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" begin="0.25s" repeatCount="indefinite" />
                  </path>
                  <path d="M 10 -16 A 20 20 0 0 1 10 16">
                    <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" begin="0.5s" repeatCount="indefinite" />
                  </path>
                </g>
              </svg>

              {/* AUTHENTIC WALLET BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                <div className={s.txPickerHeader}>
                  <span>Tap a purchase to test:</span>
                  <b>{tx.amount}</b>
                </div>

                <div className={s.txChips}>
                  {INTRO_TXS.map((item, i) => (
                    <button
                      key={item.chip}
                      type="button"
                      className={s.txChip}
                      aria-pressed={txIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickTx(i);
                      }}
                    >
                      {item.chip}
                    </button>
                  ))}
                </div>

                <div className={s.txCluesRow}>
                  {tx.clues.map((c) => (
                    <span key={c.text} className={s.txClueChip} data-tone={c.alert}>
                      {c.text}
                    </span>
                  ))}
                </div>

                {step === 0 ? (
                  <>
                    <div className={s.walletAlertCard} data-tone="bad">
                      <b>⚠ Stolen card tried in London!</b>
                      <span>
                        2 min after your $5 Chicago coffee, a thief tries $1,800 abroad. With no live check, money vanishes!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.walletBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(1);
                      }}
                    >
                      Turn On Live Guard &amp; Swipe →
                    </button>
                  </>
                ) : step === 1 ? (
                  <>
                    <div className={s.walletAlertCard} data-tone="info">
                      <b>Card swiped at {tx.merchant}</b>
                      <span>
                        Checkout pauses for ~0.05s while your city, spend, and swipe speed fly to the bank&apos;s radar.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.walletBtn}
                      data-tone="warn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(2);
                      }}
                    >
                      Scan on Bank Radar →
                    </button>
                  </>
                ) : step === 2 ? (
                  <>
                    <div className={s.walletAlertCard} data-tone={tx.band === "safe" ? "ok" : tx.band === "otp" ? "warn" : "bad"}>
                      <b>Live Score: {tx.score}/100 ({tx.bandLabel})</b>
                      <span>
                        {tx.band === "safe"
                          ? "All clues look normal — green light ready!"
                          : tx.band === "otp"
                            ? "Borderline clues spotted — preparing quick text code."
                            : "Major red flags spotted — preparing instant block!"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.walletBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(3);
                      }}
                    >
                      See Guard Decision →
                    </button>
                  </>
                ) : (
                  <>
                    <div className={s.walletAlertCard} data-tone={tx.band === "safe" ? "ok" : tx.band === "otp" ? "warn" : "bad"}>
                      <b>{tx.phoneVerdict}</b>
                      <span>{tx.phoneNote}</span>
                    </div>
                    <button
                      type="button"
                      className={s.walletBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGuardAction(null);
                        setTxIdx((prev) => (prev + 1) % INTRO_TXS.length);
                      }}
                    >
                      Try Next Purchase ↺
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE LIVE RISK-SCORE METER BRIDGE */}
          <div className={s.riskBridge} aria-hidden="true">
            <span className={s.signalLabel} data-tone={toneForPill}>
              {step === 0 ? "No Guard" : step === 1 ? "Clues →" : tx.bandLabel}
            </span>

            <div className={s.gaugeCard} data-tone={toneForPill}>
              <RiskGaugeSvg score={displayScore} active={step >= 1} band={step === 1 ? "otp" : tx.band} />
            </div>

            <svg width="64" height="20" viewBox="0 0 64 20">
              <path
                d="M 4 10 L 60 10"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#1e3568" : radarStroke}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {step >= 1 && (
                <circle r="3.5" fill={step === 1 ? "#1e3568" : radarStroke} stroke="#2a2622" strokeWidth="1">
                  <animateMotion
                    dur="1.3s"
                    repeatCount="indefinite"
                    path={step <= 2 ? "M 4 10 L 60 10" : "M 60 10 L 4 10"}
                  />
                </circle>
              )}
            </svg>

            <span className={s.signalLabel}>
              {step === 0 ? "Unchecked" : step === 1 ? "~0.05s" : scoreLive ? `${tx.score}/100` : "Live"}
            </span>
          </div>

          {/* RIGHT CONSOLE: BANK RISK RADAR & GUARD CONSOLE */}
          <div
            className={s.guardConsole}
            data-focus={focusConsole}
            data-point-now={focusConsole ? "" : undefined}
            data-point-under={focusConsole ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.consoleFrameHead}>
              <span className={s.consoleTitle}>
                <i className={s.liveDot} data-tone={toneForPill} aria-hidden="true" />
                Bank Risk Guard
              </span>
              <span className={s.rolePill} data-tone={toneForPill}>
                {step === 0 ? "Offline" : step === 1 ? "Listening" : step === 2 ? "Radar Live" : tx.verdict}
              </span>
            </div>

            <div className={s.consoleScreen}>
              {/* ANIMATED RADAR SWEEP + LIVE SIGNAL CHECKLIST SVG */}
              <svg
                className={s.radarCanvas}
                viewBox="0 0 264 126"
                role="img"
                aria-label="Animated bank risk radar sweep with signal indicators for location, spend, and swipe speed"
              >
                <rect x="0" y="0" width="264" height="126" fill={radarBg} />

                {/* Left half: Concentric Radar */}
                <g>
                  <circle cx="74" cy="63" r="50" fill="#fff" fillOpacity="0.65" stroke={radarStroke} strokeWidth="1.4" />
                  <circle cx="74" cy="63" r="34" fill="none" stroke={radarStroke} strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                  <circle cx="74" cy="63" r="18" fill="none" stroke={radarStroke} strokeWidth="1" opacity="0.6" />
                  <path d="M 24 63 L 124 63 M 74 13 L 74 113" stroke={radarStroke} strokeWidth="0.9" opacity="0.45" />

                  {/* Rotating radar sweep wedge when active */}
                  {step >= 1 && (
                    <g>
                      <path
                        d="M 74 63 L 74 13 A 50 50 0 0 1 117 38 Z"
                        fill={radarStroke}
                        fillOpacity="0.22"
                      />
                      <line x1="74" y1="63" x2="74" y2="13" stroke={radarStroke} strokeWidth="1.8" />
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0 74 63"
                        to="360 74 63"
                        dur="2.4s"
                        repeatCount="indefinite"
                      />
                    </g>
                  )}

                  {/* Center hub */}
                  <circle cx="74" cy="63" r="3.6" fill="#2a2622" />

                  {/* Threat / safe blips */}
                  {step >= 1 &&
                    tx.blips.map((b, idx) => {
                      const fill = b.tone === "ok" ? "#3f7d2b" : b.tone === "warn" ? "#d48d17" : "#d94330";
                      return (
                        <g key={idx} transform={`translate(${b.x}, ${b.y})`}>
                          <circle r="7" fill={fill} opacity="0.25">
                            <animate attributeName="r" values="4;10;4" dur="1.5s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.6;0.05;0.6" dur="1.5s" repeatCount="indefinite" />
                          </circle>
                          <circle r="3.6" fill={fill} stroke="#fff" strokeWidth="1.2" />
                        </g>
                      );
                    })}

                  {step === 0 && (
                    <g>
                      <rect x="44" y="53" width="60" height="20" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                      <text x="74" y="66" textAnchor="middle" fontSize="8" fontWeight="900" fill="#a8402f">
                        RADAR OFF
                      </text>
                    </g>
                  )}
                </g>

                {/* Right half: 3 Live Signal Checks */}
                <g transform="translate(136, 15)">
                  <text x="0" y="8" fontSize="7.8" fontWeight="900" fill="#5c534a">
                    LIVE CLUE CHECKS
                  </text>
                  {tx.signals.map((sig, idx) => {
                    const y = 18 + idx * 27;
                    const bg =
                      step === 0
                        ? "#fff"
                        : sig.status === "ok"
                          ? "#e2f2d7"
                          : sig.status === "warn"
                            ? "#fff3d6"
                            : "#fce0dc";
                    const fg =
                      step === 0
                        ? "#6f665c"
                        : sig.status === "ok"
                          ? "#244019"
                          : sig.status === "warn"
                            ? "#6b4910"
                            : "#a8402f";
                    const mark = step === 0 ? "–" : sig.status === "ok" ? "✓" : sig.status === "warn" ? "?" : "!";
                    return (
                      <g key={sig.name} transform={`translate(0, ${y})`}>
                        <rect x="0" y="0" width="118" height="21" rx="7" fill={bg} stroke="#2a2622" strokeWidth="1.1" />
                        <text x="8" y="13.5" fontSize="8" fontWeight="800" fill="#2a2622">
                          {sig.name}
                        </text>
                        <text x="95" y="13.5" textAnchor="end" fontSize="7.8" fontWeight="800" fill={fg}>
                          {step === 0 ? "Not checked" : sig.value}
                        </text>
                        <circle cx="107" cy="10.5" r="5.5" fill={fg} />
                        <text x="107" y="13.2" textAnchor="middle" fontSize="7.4" fontWeight="900" fill="#fff">
                          {mark}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* GUARD CONSOLE DECISION BODY */}
              <div className={s.consoleBody}>
                {/* 3-Band Threshold Bar */}
                <div className={s.bandStrip}>
                  <span className={s.bandPill} data-kind="safe" data-active={scoreLive && tx.band === "safe"}>
                    0–35 · Approve ✓
                  </span>
                  <span className={s.bandPill} data-kind="otp" data-active={scoreLive && tx.band === "otp"}>
                    36–75 · OTP
                  </span>
                  <span className={s.bandPill} data-kind="block" data-active={scoreLive && tx.band === "block"}>
                    76–100 · Block ⛔
                  </span>
                </div>

                {step === 0 ? (
                  <div className={s.verdictCard} data-tone="bad">
                    <div className={s.verdictTop}>
                      <b>⚠ No Real-Time Guard</b>
                      <span className={s.verdictBadge} data-tone="bad">Delayed</span>
                    </div>
                    <span>
                      Checking bank statements hours later is too late — scammers drain stolen cards in seconds!
                    </span>
                  </div>
                ) : step === 1 ? (
                  <div className={s.verdictCard} data-tone="scan">
                    <div className={s.verdictTop}>
                      <b>Clues Received ({tx.amount})</b>
                      <span className={s.verdictBadge} data-tone="scan">Scoring…</span>
                    </div>
                    <span>
                      Comparing {tx.merchant} against your normal city, spending habits, and recent swipe speed.
                    </span>
                  </div>
                ) : step === 2 ? (
                  <div className={s.verdictCard} data-tone={tx.band === "safe" ? "ok" : tx.band === "otp" ? "warn" : "bad"}>
                    <div className={s.verdictTop}>
                      <b>Risk Score: {tx.score}/100</b>
                      <span className={s.verdictBadge} data-tone={toneForPill}>{tx.bandLabel}</span>
                    </div>
                    <span>{tx.guardNote}</span>
                  </div>
                ) : (
                  <>
                    <div className={s.verdictCard} data-tone={tx.band === "safe" ? "ok" : tx.band === "otp" ? "warn" : "bad"}>
                      <div className={s.verdictTop}>
                        <b>{tx.verdict}</b>
                        <span className={s.verdictBadge} data-tone={toneForPill}>{tx.score}/100</span>
                      </div>
                      <span>{tx.guardNote}</span>

                      {tx.band !== "safe" && (
                        <div className={s.verifyBtnRow}>
                          <button
                            type="button"
                            className={s.verifyYesBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              setGuardAction("confirm");
                            }}
                          >
                            {tx.band === "otp" ? "Confirm 482910" : "It Was Me"}
                          </button>
                          <button
                            type="button"
                            className={s.verifyNoBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              setGuardAction("block");
                            }}
                          >
                            {tx.band === "otp" ? "Not Me · Block" : "Freeze Card"}
                          </button>
                        </div>
                      )}
                    </div>

                    {tx.band === "safe" ? (
                      <span className={s.solvedBadge}>✓ Smooth checkout · Zero friction</span>
                    ) : guardAction === "confirm" ? (
                      <div className={s.replyCard} role="status">
                        <span>✓ Verified! {tx.amount} at {tx.merchant} unlocked right away.</span>
                      </div>
                    ) : guardAction === "block" ? (
                      <div className={s.replyCard} data-locked="true" role="status">
                        <span>⛔ Card frozen &amp; $0 lost! New card on the way.</span>
                      </div>
                    ) : (
                      <span className={s.painBadge}>
                        {tx.band === "otp" ? "Tap Confirm 482910 or Block above!" : "Tap Freeze Card to lock stolen card!"}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant safety</span>
              <span className={s.introBenefitPill}>Fewer false blocks</span>
              <span className={s.introBenefitPill}>Protects money</span>
              <span className={s.introBenefitPill}>Learns new scams</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Stripe Radar</span>
              <span className={s.introAppPill}>Visa</span>
              <span className={s.introAppPill}>PayPal</span>
              <span className={s.introAppPill}>Apple Pay</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday buyer story! Ready to see how engineers catch fraud in milliseconds?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — TWO CORE PILLARS: LIVE RULES vs ML RISK SCORE (moments: 2)
 * ========================================================================== */

const FRAUD_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Live Rules & Signals (Fast)",
    icon: "/icons/fraud/radar-scan.jpg",
    badge: "< 5 ms · First Gate",
    meta: "Instant blocklists, impossible travel checks, and sliding-window velocity counters in RAM (Random Access Memory)",
    heading: "Live Rules & Signals (Fast) — At a glance",
    tag: "Deterministic · < 5 ms",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an airport passport gate: immediately stops stolen passports and impossible flights before anyone enters security.",
      },
      {
        label: "What happens",
        text: "Checks Redis blocklists (stolen cards, bad IPs) and sliding-window velocity counters (e.g., 5 swipes in 10 seconds or 2 countries in 5 minutes).",
      },
      {
        label: "Speed & safety",
        text: "Runs in under 5 ms (milliseconds) with zero model inference cost, instantly dropping obvious bot card-testing storms.",
      },
      {
        label: "Rapid hotfix power",
        text: "Risk ops can deploy a brand-new rule in 60 seconds to stop a brand-new scam pattern long before ML (Machine Learning) models retrain.",
      },
    ],
    pro: "Ultra-fast, crystal clear to explain to regulators, and stops sudden zero-day attack spikes within a minute.",
    con: "Brittle alone: static thresholds (like block > $500 abroad) either miss clever slow scammers or annoy loyal traveling shoppers.",
  },
  {
    id: "server" as const,
    title: "2 · ML Risk Score & Review (Smart)",
    icon: "/icons/fraud/risk-shield.jpg",
    badge: "~20 ms · Risk 0–100",
    meta: "Combine 100+ user, device, and merchant features in a real-time ML (Machine Learning) model to output a 0–100 risk score",
    heading: "ML Risk Score & Review (Smart) — At a glance",
    tag: "Adaptive · Allow / Review / Block",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an experienced bank detective who weighs 100 tiny clues together — usual spend, device age, merchant history, and time of day.",
      },
      {
        label: "What happens",
        text: "Fetches pre-computed features from an Online Feature Store (Redis/DynamoDB) and runs a fast GBDT (Gradient Boosted Decision Tree) model in ~20 ms.",
      },
      {
        label: "3-Way Action Band",
        text: "Score 0–30 → Allow instantly; 31–79 → Step-Up Verification (3DS / SMS OTP) or human queue; 80–100 → Auto-Block.",
      },
      {
        label: "Continuous Learning",
        text: "Every confirmed chargeback and approved verification feeds back via Kafka so models adapt as scammers invent new tricks.",
      },
    ],
    pro: "Catches subtle, multi-signal fraud rings while keeping false blocks super low for good customers.",
    con: "Needs fresh online features and careful monitoring — if feature freshness or labels lag, model accuracy drifts.",
  },
] as const;

export function FraudPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FRAUD_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = FRAUD_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Combine two complementary defense layers inside a 50 ms (millisecond) budget: ultra-fast <b>Live Rules &amp; Velocity Signals</b> (&lt; 5 ms) followed by an adaptive <b>ML (Machine Learning) Risk Scorer</b> (~20 ms).
        </span>
      </div>

      <div className={s.grid2}>
        {FRAUD_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Live Rules and Signals flow: Card swipe checked against blocklists and Redis velocity counters in under 5 milliseconds">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 550 59 L 584 59" stroke="#a8402f" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.7s" path="M 358 59 L 414 59" />
              </circle>

              {/* Swipe Event */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">POST /score</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Card · IP · Geo</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">50,000 swipes/s</text>

              {/* Velocity & Blocklist */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Rules + Redis</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">5 swipes / 10s?</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">&lt; 5 ms in RAM ✓</text>

              {/* Hard Rule Match */}
              <rect x="414" y="22" width="136" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="482" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Rule Engine</text>
              <text x="482" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Blocklist / Geo-jump</text>
              <text x="482" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">60s hotfix deploy</text>

              {/* Result */}
              <rect x="584" y="24" width="84" height="70" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="626" y="52" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">BLOCK</text>
              <text x="626" y="70" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">or pass → ML</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="ML Risk Score flow: Online Feature Store feeds GBDT model in 20 milliseconds to route into Allow, Step-Up Review, or Auto-Block">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 358 42 L 414 32" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 88" stroke="#a8402f" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 358 42 L 414 32" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 414 59" />
              </circle>

              {/* Feature Store */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Feature Store</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">100+ live signals</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">~8 ms lookup</text>

              {/* ML Model */}
              <rect x="210" y="20" width="148" height="78" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="45" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">GBDT ML Scorer</text>
              <text x="284" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Score 0 → 100</text>
              <text x="284" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">~20 ms inference</text>

              {/* 3 Action Bands */}
              <rect x="414" y="10" width="252" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="428" y="28" fontSize="9.8" fontWeight="800" fill="#244019">0–30 · Auto-Allow (~95% of swipes ✓)</text>

              <rect x="414" y="45" width="252" height="28" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="428" y="63" fontSize="9.8" fontWeight="800" fill="#6b4910">31–79 · Step-Up SMS OTP / Review (~4%)</text>

              <rect x="414" y="80" width="252" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="428" y="98" fontSize="9.8" fontWeight="800" fill="#a8402f">80–100 · Auto-Block (~1% · Stop theft!)</text>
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
 * 3. STEP 3 — SIZING, LATENCY BUDGET & DRIFT MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Fraud Detection interview with scope: score every card swipe synchronously in under 50 ms (milliseconds), return Allow / Step-Up Review / Block, support 60-second rule updates, and continuously learn from delayed chargeback labels.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 50K Swipes/s",
    state: "150K Peak QPS",
    tone: "ok" as const,
    note: "A major payment network handles ~50,000 card swipes/sec (Queries Per Second) on average, spiking 3× to ~150,000 swipes/sec on Black Friday! Only ~0.2%–0.5% are actual fraud — extreme class imbalance.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · < 50 ms SLA",
    state: "Strict Budget",
    tone: "cache" as const,
    note: "Checkout cannot stall! Split the 50 ms SLA (Service Level Agreement) tightly: 5 ms Gateway + Rules, 10 ms Online Feature Store lookup, 20 ms GBDT (Gradient Boosted Decision Tree) inference, 5 ms Decision + Async Kafka log = 40 ms p99 (10 ms headroom).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Feature Velocity",
    state: "Sliding Windows",
    tone: "warn" as const,
    note: "You cannot run SQL (Structured Query Language) GROUP BY queries at 50K/sec! Pre-aggregate sliding-window velocity features in Flink + Redis (swipes in 1 min, spend in 1 hr, unique cards per device in 24 hrs) so lookups finish in ~3 ms.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · False-Positive Cost",
    state: "Insult Rate!",
    tone: "bad" as const,
    note: "Blocking a real buyer (false positive) hurts 10× more than you think: 30%+ of wrongly declined shoppers abandon their cart and switch cards permanently! Use Step-Up 3DS / SMS OTP (One-Time Password) in the gray zone instead of blind auto-blocks.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Model Drift",
    state: "30–90 Day Lag",
    tone: "db" as const,
    note: "Fraud is adversarial: scammers adapt weekly, while bank chargeback labels arrive 30–90 days late! Track feature PSI (Population Stability Index), shadow-test weekly retrains, and pair fast human-written rules with ML (Machine Learning).",
    anchor: { x: 340, y: 254 },
  },
];

export function FraudSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "cache" : idx === 3 ? "warn" : idx === 4 ? "bad" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Master the 6 numbers that drive a real-time Fraud Detection design: 50,000 swipes/sec (150K peak), strict &lt; 50 ms SLA (Service Level Agreement), sliding-window velocity features, false-positive insult cost, and 30–90 day chargeback drift.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Scale, 50 ms Latency Budget &amp; Fraud Economics</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Fraud detection sizing charts showing 50K swipes per second, 50 millisecond latency budget, velocity windows, false positive cost, and model drift">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Real-Time Risk Score", d: "POST /score → 0–100 risk score per swipe" },
                    { t: "2. 3-Way Action Policy", d: "Allow, Step-Up (SMS/3DS), or Auto-Block" },
                    { t: "3. Live Rule Hot-Deploy", d: "Risk ops ship new rules in < 60 seconds" },
                    { t: "4. Analyst Queue & Labels", d: "Human review + chargeback feedback loop" },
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
                    { t: "Strict Latency (< 50 ms)", d: "p99 under 50 ms so checkout never stalls" },
                    { t: "High Availability (99.99%)", d: "Graceful fallback if ML scorer is down" },
                    { t: "Low False Positives", d: "Keep good-buyer insult rate < 0.1%" },
                    { t: "Auditability", d: "Log exact features & score for every swipe" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 50K SWIPES/S */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Throughput &amp; Needle-in-a-Haystack Class Imbalance</text>

                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Steady Traffic</text>
                  <rect x="180" y="66" width="450" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="66" width="175" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="267" y="84" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">50,000 swipes/sec</text>

                  <text x="40" y="134" fontSize="10.8" fontWeight="800" fill="#244019">Black Friday (3×)</text>
                  <rect x="180" y="116" width="450" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="405" y="134" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    150,000 swipes/sec peak (~4.3B tx/day!)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 190 130 L 620 130" />
                  </circle>

                  <rect x="40" y="170" width="286" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="54" y="193" fontSize="10.6" fontWeight="800" fill="#7c271b">Extreme Class Imbalance</text>
                  <text x="54" y="212" fontSize="9.3" fontWeight="700" fill="#4f473f">Only ~0.3% are fraud (99.7% legit buyers!)</text>

                  <rect x="344" y="170" width="296" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="358" y="193" fontSize="10.6" fontWeight="800" fill="#6b4910">Why Accuracy Lies</text>
                  <text x="358" y="212" fontSize="9.3" fontWeight="700" fill="#4f473f">Approving 100% gets 99.7% accuracy — use PR-AUC!</text>
                </>
              )}

              {/* STEP 3: < 50 MS SLA BUDGET */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">50 ms (Millisecond) Synchronous Checkout Latency Budget</text>

                  {/* Stacked waterfall bar */}
                  <rect x="40" y="64" width="72" height="44" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="76" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Rules</text>
                  <text x="76" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">5 ms</text>

                  <rect x="118" y="64" width="128" height="44" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="182" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Feature Store</text>
                  <text x="182" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">10 ms (Redis)</text>

                  <rect x="252" y="64" width="218" height="44" rx="9" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="361" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7b2541">GBDT ML Inference</text>
                  <text x="361" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">20 ms (CPU parallel)</text>

                  <rect x="476" y="64" width="76" height="44" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="514" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Decide</text>
                  <text x="514" y="99" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">5 ms</text>

                  <rect x="558" y="64" width="82" height="44" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="599" y="84" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Buffer</text>
                  <text x="599" y="99" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">10 ms</text>

                  {/* Animated dot across timeline */}
                  <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 48 126 L 552 126" />
                  </circle>
                  <path d="M 40 126 L 640 126" stroke="#2a2622" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
                  <text x="40" y="144" fontSize="9.4" fontWeight="800" fill="#4f473f">0 ms</text>
                  <text x="546" y="144" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">40 ms p99 ✓</text>
                  <text x="640" y="144" textAnchor="end" fontSize="9.6" fontWeight="800" fill="#a8402f">50 ms Hard SLA</text>

                  <rect x="40" y="164" width="600" height="68" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.4" />
                  <text x="56" y="187" fontSize="10.6" fontWeight="800" fill="#2a2622">Why GBDT (XGBoost / LightGBM) Beats Heavy Deep Learning on the Hot Path:</text>
                  <text x="56" y="206" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Tabular tree models score 100+ features in ~15–20 ms on cheap CPUs with zero GPU (Graphics Processing Unit) queueing!
                  </text>
                  <text x="56" y="221" fontSize="9.2" fontWeight="700" fill="#244019">
                    Save heavy Graph Neural Networks (fraud rings) for async post-auth analysis!
                  </text>
                </>
              )}

              {/* STEP 4: FEATURE VELOCITY */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Pre-Computed Sliding-Window Velocity Features (Flink + Redis)</text>

                  {[
                    { win: "1-Min Window", metric: "swipes_per_card_1m = 5", flag: "Card testing burst!", fill: "#fce0dc", stroke: "#a8402f" },
                    { win: "1-Hr Window", metric: "spend_sum_1h = $3,100", flag: "8× normal hourly spend", fill: "#fff3d6", stroke: "#b7852b" },
                    { win: "24-Hr Window", metric: "unique_cards_per_device = 7", flag: "Stolen-card farm!", fill: "#f2eaf9", stroke: "#4f3285" },
                    { win: "30-Day Baseline", metric: "avg_ticket_30d = $42", flag: "Batch-loaded nightly", fill: "#e2f2d7", stroke: "#244019" },
                  ].map((item, wi) => {
                    const col = wi % 2;
                    const row = Math.floor(wi / 2);
                    const x = 40 + col * 308;
                    const y = 62 + row * 74;
                    return (
                      <g key={item.win}>
                        <rect x={x} y={y} width="292" height="62" rx="12" fill={item.fill} stroke={item.stroke} strokeWidth="1.6" />
                        <text x={x + 14} y={y + 22} fontSize="10.4" fontWeight="800" fill={item.stroke}>{item.win}</text>
                        <text x={x + 14} y={y + 39} fontSize="9.4" fontWeight="800" fill="#2a2622">{item.metric}</text>
                        <text x={x + 14} y={y + 53} fontSize="8.8" fontWeight="700" fill="#4f473f">{item.flag}</text>
                      </g>
                    );
                  })}

                  <rect x="40" y="212" width="600" height="26" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="229" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">
                    Zero live SQL joins! Kafka → Flink updates Redis counters continuously → ~3 ms O(1) read ✓
                  </text>
                </>
              )}

              {/* STEP 5: FALSE-POSITIVE COST */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">False-Positive Insult Cost vs Missed Fraud</text>

                  <rect x="40" y="64" width="286" height="106" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="56" y="88" fontSize="11.2" fontWeight="800" fill="#7c271b">False Positive (Block Good User)</text>
                  <text x="56" y="108" fontSize="9.4" fontWeight="700" fill="#2a2622">• Lost sale immediately ($150 cart)</text>
                  <text x="56" y="126" fontSize="9.4" fontWeight="700" fill="#2a2622">• 30%+ permanently ditch your card</text>
                  <text x="56" y="144" fontSize="9.4" fontWeight="700" fill="#7c271b">• Lifetime loss: $500–$2,000+ per user!</text>

                  <rect x="354" y="64" width="286" height="106" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="370" y="88" fontSize="11.2" fontWeight="800" fill="#6b4910">False Negative (Miss Fraudster)</text>
                  <text x="370" y="108" fontSize="9.4" fontWeight="700" fill="#2a2622">• Chargeback refund + $25 network fee</text>
                  <text x="370" y="126" fontSize="9.4" fontWeight="700" fill="#2a2622">• Card network fine if ratio &gt; 0.9%</text>
                  <text x="370" y="144" fontSize="9.4" fontWeight="700" fill="#6b4910">• Direct dollar loss + trust hit</text>

                  <rect x="40" y="186" width="600" height="48" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="207" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Smart Fix: Don&apos;t Use a Binary Cut! Add a Middle Step-Up Zone (31–79)
                  </text>
                  <text x="340" y="224" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Real buyers tap &quot;YES&quot; on SMS/3DS in 5 seconds; scammers fail instantly → saves sales AND stops theft!
                  </text>
                </>
              )}

              {/* STEP 6: MODEL DRIFT */}
              {idx === 5 && (
                <>
                  <path d="M 180 116 L 244 116" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 436 116 L 500 116" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" path="M 180 116 L 244 116" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 436 116 L 500 116" />
                  </circle>

                  <rect x="20" y="42" width="160" height="142" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="100" y="70" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Adversarial Drift</text>
                  <text x="100" y="92" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Scammers pivot daily</text>
                  <text x="100" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Chargebacks arrive</text>
                  <rect x="38" y="128" width="124" height="36" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="100" y="150" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">30–90 Days Late!</text>

                  <rect x="244" y="34" width="192" height="158" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="64" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Drift Defenses</text>
                  <rect x="260" y="78" width="160" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="340" y="96" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">1. PSI Feature Monitors</text>
                  <rect x="260" y="114" width="160" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="340" y="132" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">2. Shadow-Mode Retrains</text>
                  <rect x="260" y="150" width="160" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="340" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">3. Analyst Labels (24 hr)</text>

                  <rect x="500" y="42" width="160" height="142" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="580" y="70" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Fast + Smart Loop</text>
                  <text x="580" y="94" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Rules stop new scam</text>
                  <text x="580" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">in 60 seconds ✓</text>
                  <text x="580" y="138" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">ML absorbs pattern</text>
                  <text x="580" y="156" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">next weekly train ✓</text>

                  <rect x="110" y="208" width="460" height="38" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="231" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Never train on delayed unmatured windows without censoring — or fraud looks &quot;legit&quot;!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Fraud sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope &amp; Rules</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />50 ms SLA</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Velocity Windows</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />False-Positive Cost</span>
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
 * 4. STEP 4 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic Rules",
    state: "~4 ms · MVP",
    tone: "info" as const,
    latency: "~4 ms",
    latencyTone: "client" as const,
    note: "Start with a deterministic Rule Engine at the Payment Gateway: blocklists (known stolen cards, Tor exit IPs) and hard spend caps. Ultra-fast (~4 ms), but easy for clever scammers to bypass with fresh cards.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Velocity Counters",
    state: "~7 ms · Redis",
    tone: "warn" as const,
    latency: "~7 ms ✓",
    latencyTone: "warn" as const,
    note: "Add Redis sliding-window counters fed by Flink! In ~3 ms, check swipes_1m, spend_1h, and unique_cards_per_device_24h — immediately catching bot card-testing bursts and impossible geo-travel.",
    anchor: { x: 470, y: 18 },
  },
  {
    pill: "3 · Feature Store",
    state: "~15 ms · 100+ Signals",
    tone: "db" as const,
    latency: "~15 ms ✓",
    latencyTone: "db" as const,
    note: "Add an Online Feature Store (Redis / DynamoDB) that merges real-time Flink aggregates with nightly batch profiles (account age, 30-day average ticket, merchant chargeback rate) — zero live database joins!",
    anchor: { x: 470, y: 98 },
  },
  {
    pill: "4 · ML Scoring",
    state: "~35 ms · GBDT",
    tone: "cache" as const,
    latency: "~35 ms ✓",
    latencyTone: "cache" as const,
    note: "Feed the feature vector into a stateless GBDT (Gradient Boosted Decision Tree) Model Server cluster. Outputs a calibrated 0–100 risk score in ~20 ms — well inside our 50 ms p99 checkout SLA!",
    anchor: { x: 470, y: 178 },
  },
  {
    pill: "5 · Allow/Review/Block",
    state: "3-Band Action",
    tone: "ok" as const,
    latency: "~40 ms ✓",
    latencyTone: "server" as const,
    note: "Route the score through a Policy Engine: 0–30 Auto-Allow (~95%), 31–79 Step-Up SMS/3DS or Human Review Queue (~4%), and 80–100 Auto-Block (~1%). Protects money without insulting good shoppers!",
    anchor: { x: 80, y: 20 },
  },
  {
    pill: "6 · Feedback Loop",
    state: "Async Kafka",
    tone: "ok" as const,
    latency: "~40 ms ✓",
    latencyTone: "server" as const,
    note: "Emit every decision + feature snapshot asynchronously to Apache Kafka! Analyst verdicts, SMS confirmations, and 30–90 day bank chargebacks land in the Offline Store to retrain & shadow-test fresh ML models.",
    anchor: { x: 340, y: 254 },
  },
];

export function FraudArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasVelocity = idx >= 1;
  const hasFeatures = idx >= 2;
  const hasMl = idx >= 3;
  const hasPolicy = idx >= 4;
  const hasFeedback = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Build the Fraud Detection pipeline piece by piece: Basic Rules → Redis Velocity Counters → Online Feature Store → GBDT ML (Machine Learning) Scorer → 3-Band Policy Engine → Async Kafka Feedback Loop.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Swipe → Decision Engine → Signals / ML / Loop</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated fraud detection architecture showing Checkout Gateway, Decision Engine, Redis Velocity Counters, Online Feature Store, ML GBDT Scorer, and Async Kafka Feedback Loop">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 142 118 L 194 118" stroke={hasPolicy ? "#244019" : "#1e3568"} strokeWidth="2.4" fill="none" />
              <path
                d="M 326 92 L 368 92 L 368 46 L 404 46"
                stroke={hasVelocity ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasVelocity ? "2.4" : "1.5"}
                strokeDasharray={hasVelocity ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 118 L 404 118"
                stroke={hasFeatures ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasFeatures ? "2.4" : "1.5"}
                strokeDasharray={hasFeatures ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 144 L 368 144 L 368 190 L 404 190"
                stroke={hasMl ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasMl ? "2.4" : "1.5"}
                strokeDasharray={hasMl ? undefined : "4 4"}
                fill="none"
              />
              {/* Async Feedback Loop wire along bottom */}
              <path
                d="M 260 186 L 260 236 L 610 236 L 610 218"
                stroke={hasFeedback ? "#244019" : "#d6cfc4"}
                strokeWidth={hasFeedback ? "2.2" : "1.4"}
                strokeDasharray="5 4"
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={hasPolicy ? "#3d6b26" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 142 118 L 194 118" />
              </circle>
              {hasVelocity && (
                <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 326 92 L 368 92 L 368 46 L 404 46" />
                </circle>
              )}
              {hasFeatures && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 326 118 L 404 118" />
                </circle>
              )}
              {hasMl && (
                <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.0s" path="M 326 144 L 368 144 L 368 190 L 404 190" />
                </circle>
              )}
              {hasFeedback && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2.1s" repeatCount="indefinite" path="M 260 186 L 260 236 L 610 236 L 610 218" />
                </circle>
              )}

              {/* Left: Checkout / Policy Gate */}
              <rect
                x="18"
                y="50"
                width="124"
                height="136"
                rx="15"
                fill={hasPolicy ? "#e2f2d7" : "#dfebf9"}
                stroke={hasPolicy ? "#244019" : "#2a2622"}
                strokeWidth={idx === 4 ? "2.3" : "1.8"}
              />
              <image href="/icons/fraud/risk-shield.jpg" x="50" y="60" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="134" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasPolicy ? "#244019" : "#1e3568"}>
                {hasPolicy ? "Policy Gate" : "Checkout API"}
              </text>
              <rect x="26" y="146" width="108" height="30" rx="9" fill="#fff" stroke={hasPolicy ? "#244019" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="165" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={hasPolicy ? "#244019" : "#4f473f"}>
                {hasPolicy ? "Allow / 3DS / Block" : "50K swipes/sec"}
              </text>

              {/* Center: Decision & Rules Orchestrator */}
              <rect x="194" y="50" width="132" height="136" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/fraud/radar-scan.jpg" x="230" y="60" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="134" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">Decision Engine</text>
              <rect x="206" y="146" width="108" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
              <text x="260" y="165" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                Rules + {step.latency}
              </text>

              {/* Top-Right: Redis Velocity Counters */}
              <g opacity={hasVelocity ? 1 : 0.36}>
                <rect
                  x="404"
                  y="16"
                  width="258"
                  height="60"
                  rx="13"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 1 ? "2.3" : "1.6"}
                />
                <text x="420" y="38" fontSize="11.2" fontWeight="800" fill="#6b4910">Redis Velocity Counters (~3 ms)</text>
                <text x="420" y="56" fontSize="9.1" fontWeight="700" fill="#4f473f">Flink sliding windows: 1m / 1h / 24h bursts</text>
              </g>

              {/* Middle-Right: Online Feature Store */}
              <g opacity={hasFeatures ? 1 : 0.36}>
                <rect
                  x="404"
                  y="88"
                  width="258"
                  height="60"
                  rx="13"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 2 ? "2.3" : "1.6"}
                />
                <text x="420" y="110" fontSize="11.2" fontWeight="800" fill="#4f3285">Online Feature Store (~8 ms)</text>
                <text x="420" y="128" fontSize="9.1" fontWeight="700" fill="#4f473f">100+ real-time + batch user &amp; device profiles</text>
              </g>

              {/* Bottom-Right: ML GBDT Scorer */}
              <g opacity={hasMl ? 1 : 0.36}>
                <rect
                  x="404"
                  y="160"
                  width="258"
                  height="60"
                  rx="13"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 3 ? "2.3" : "1.6"}
                />
                <text x="420" y="182" fontSize="11.2" fontWeight="800" fill="#7b2541">GBDT ML Model Server (~20 ms)</text>
                <text x="420" y="200" fontSize="9.1" fontWeight="700" fill="#4f473f">XGBoost / LightGBM → calibrated 0–100 score</text>
              </g>

              {/* Bottom Strip: Async Feedback Loop */}
              <g opacity={hasFeedback ? 1 : 0.36}>
                <rect
                  x="278"
                  y="224"
                  width="318"
                  height="28"
                  rx="11"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 5 ? "2" : "1.4"}
                />
                <text x="437" y="242" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                  Async Kafka → Analyst Labels + Chargebacks → Weekly Retrain ✓
                </text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Redis Velocity</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Feature Store</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />ML GBDT (~20 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Feedback Loop</span>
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
 * 5. STEP 5 — 4 KEY FRAUD TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Precision vs Recall",
    state: "Tune by dollar risk",
    tone: "info" as const,
    title: "1/4 · Precision vs Recall",
    sub: "Fewer false blocks vs catching more theft",
    points: [
      "High recall catches more fraud, raises false blocks",
      "High precision protects good buyers, misses edge theft",
      "Use Step-Up SMS/3DS in the middle band (31–79)",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Every threshold moves Precision (how many blocked swipes were truly fraud) against Recall (how much total fraud you caught). Instead of one brutal cutoff, add a Step-Up Verification band (31–79) so legitimate buyers self-unblock in 5 seconds!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Sync vs Async",
    state: "< 50 ms vs deep graph",
    tone: "ok" as const,
    title: "2/4 · Sync vs Async Checks",
    sub: "Fast inline gate + deep offline hunt",
    points: [
      "Sync (< 50 ms): rules, Redis velocity, GBDT score",
      "Async (Kafka): fraud-ring graphs & heavy NLP/LLM",
      "Async flags freeze accounts before payout settles",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Keep the synchronous checkout path lean (< 50 ms): rules + Online Feature Store + GBDT. Push heavy multi-hop Graph Neural Networks and device-ring clustering to asynchronous Kafka workers that freeze payouts before funds settle!",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Rules vs ML",
    state: "Hybrid wins always",
    tone: "warn" as const,
    title: "3/4 · Rules vs ML (Machine Learning)",
    sub: "60-second hotfix vs multi-signal smarts",
    points: [
      "Rules ship in 60s for brand-new zero-day scams",
      "ML weighs 100+ subtle features without brittle cuts",
      "Run Rules first (fast), then ML for nuanced risk",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Never choose Rules OR ML — production systems (like Stripe Radar) always layer both! Rules stop obvious stolen cards and fresh attacks within 60 seconds; ML scores the remaining 98% of traffic using 100+ subtle behavioral signals.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Fail-Open vs Fail-Closed",
    state: "Tiered by amount!",
    tone: "bad" as const,
    title: "4/4 · Fail-Open vs Fail-Closed",
    sub: "What if the ML scorer times out?",
    points: [
      "Fail-Closed blocks 100% of checkout → total outage",
      "Fail-Open lets scammers drain high-ticket items",
      "Tiered fallback: small = Rules + Allow; large = 3DS",
    ],
    fill: "#fce0dc",
    stroke: "#a8402f",
    note: "If the ML scorer times out at 30 ms, never fail blindly open OR closed! Fall back to fast local Rules + Tiered Policy: allow low-value trusted swipes (< $50), require 3DS/SMS on medium/high amounts, and block obvious velocity bursts.",
    anchor: { x: 505, y: 256 },
  },
];

export function FraudTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Ace the 4 high-signal trade-offs interviewers probe in Fraud Detection: Precision vs Recall, Sync vs Async checks, Rules vs ML (Machine Learning), and Fail-Open vs Fail-Closed outages.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Fraud Detection Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Fraud trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Precision versus Recall, Sync versus Async, Rules versus ML, and Fail-Open versus Fail-Closed">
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
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.2" fontWeight="700" fill="#2a2622">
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
 * 6. STEP 6 — CHOOSE THE RIGHT FRAUD PATTERN (moments: 4)
 * ========================================================================== */

const FRAUD_CHOOSE_CASES = [
  {
    id: "checkout",
    title: "1 · Card Checkout",
    signal: "Real-time payment swipe — strict < 50 ms budget & low false blocks",
    winner: "syncMl" as const,
    winnerTone: "server" as const,
    winnerLabel: "Sync Rules + GBDT",
    winnerTools: "Redis Velocity · Feature Store · 3DS",
    why: "Card checkout must decide before the terminal approves (~40 ms): run fast Redis velocity rules + GBDT (Gradient Boosted Decision Tree) risk score, and route gray-zone scores (31–79) to 3DS / SMS Step-Up.",
    switchLater: "Add async post-auth Graph Neural Networks once you onboard thousands of merchants and need to catch organized collusion rings.",
    syncMlNote: "Winner! < 50 ms inline score + 3DS Step-Up",
    velocityNote: "Too coarse alone: misses slow stolen-card spend",
    graphNote: "Too slow (~300 ms) for live checkout terminal",
  },
  {
    id: "signups",
    title: "2 · Fake Signups",
    signal: "Bot farms creating 10,000 disposable accounts per minute",
    winner: "velocity" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Velocity + Device Gate",
    winnerTools: "IP/ASN Rate Limit · Device Fingerprint",
    why: "New signups have zero purchase history, so heavy behavioral ML has little data! Fast Redis IP/device velocity limits + disposable-email checks + invisible bot challenges block 95%+ of fake signups at the edge.",
    switchLater: "Pair with async graph clustering to detect low-and-slow bot farms rotating residential proxies over weeks.",
    syncMlNote: "Cold-start problem: new accounts lack history",
    velocityNote: "Winner! Instant IP/device burst & bot gate",
    graphNote: "Great companion async, not first signup gate",
  },
  {
    id: "ato",
    title: "3 · Account Takeover",
    signal: "Credential stuffing & hijacked logins draining saved wallets",
    winner: "syncMl" as const,
    winnerTone: "client" as const,
    winnerLabel: "Session ML + Step-Up",
    winnerTools: "Geo-Jump · New Device · MFA Challenge",
    why: "Account Takeover (ATO) looks like a valid password from an unusual device, city, or typing pattern. Score login + password-change events in real time and trigger MFA (Multi-Factor Authentication) before funds move.",
    switchLater: "Add continuous session risk scoring if attackers hijack active browser cookies after login.",
    syncMlNote: "Winner! Spots geo-jump + new device → MFA",
    velocityNote: "Misses slow credential stuffing on 1 account",
    graphNote: "Helpful after login, too late for instant lock",
  },
  {
    id: "promo",
    title: "4 · Promo Abuse",
    signal: "Same person claiming '$20 off first order' across 50 accounts",
    winner: "graph" as const,
    winnerTone: "db" as const,
    winnerLabel: "Async Entity Graph",
    winnerTools: "Shared Device · Card Hash · Address Graph",
    why: "Each fake account looks clean in isolation! An async Entity Graph links accounts sharing a device ID, card fingerprint, phone, or delivery address — revoking promo credits before payout or shipment.",
    switchLater: "Promote the top graph cluster features (e.g., cluster_size_7d) into the Online Feature Store for live checkout blocking.",
    syncMlNote: "Single-account view misses multi-account rings",
    velocityNote: "Spread over days so 1-min counters stay quiet",
    graphNote: "Winner! Links shared device, card & address",
  },
] as const;

export function FraudChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FRAUD_CHOOSE_CASES.length - 1);
  const c = FRAUD_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "syncMl",
      label: "Sync Rules + GBDT ML + Step-Up",
      icon: "/icons/fraud/risk-shield.jpg",
      y: 18,
      note: c.syncMlNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "syncMl",
    },
    {
      key: "velocity",
      label: "Edge Velocity + Device Fingerprint",
      icon: "/icons/fraud/radar-scan.jpg",
      y: 74,
      note: c.velocityNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "velocity",
    },
    {
      key: "graph",
      label: "Async Entity Graph Clustering",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.graphNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "graph",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world abuse scenarios (Card Checkout, Fake Signups, Account Takeover, and Promo Abuse) to the winning Fraud Detection architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {FRAUD_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning fraud detection pattern comparison for ${c.title}`}>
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
 * 7. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Fraud Detection Hub: Start with scale (50,000 swipes/sec, < 50 ms p99 SLA, 0.3% fraud imbalance), then walk the 3 branches — Fast Signals & Feature Store (< 50 ms), ML Risk Score & Step-Up (low false blocks), and Drift + Outage Resilience.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Under 50 ms",
    say: "Point at Branch 1 (Fast Signals): We never run live SQL joins at checkout! Flink pre-computes sliding-window velocity counters (1m, 1h, 24h) into Redis (~3 ms), the Online Feature Store fetches 100+ features (~10 ms), and a CPU GBDT (XGBoost/LightGBM) scores in ~20 ms — 40 ms p99 total!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · False Blocks",
    say: "Point at Branch 2 (ML Score & Step-Up): Blocking a good buyer loses their lifetime value! Instead of a binary Allow/Block cutoff, we route gray-zone scores (31–79) to Step-Up 3DS / SMS OTP verification so real shoppers tap YES in 5 seconds while scammers get stopped.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · New Scam",
    say: "Point above Branch 3 wire: Because chargebacks arrive 30–90 days late, ML alone lags new scams! Risk ops hot-deploy a deterministic Rule in 60 seconds to stop the bleeding, while Kafka streams analyst labels into weekly shadow-tested model retrains.",
    anchor: { x: 266, y: 186 },
  },
  {
    label: "Q4 · Scorer Down",
    say: "Point at Branch 3 (Drift & Outage): If the ML scorer times out past 30 ms, we never fail blindly open or closed! A circuit breaker falls back to local Rules + Tiered Policy: allow small trusted swipes (< $50), step-up medium/large amounts with 3DS/SMS, and block velocity bursts.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you score 50,000 swipes/sec in under 50 ms?",
    a: "Pre-compute Flink sliding-window velocity features in Redis (~3 ms), read 100+ features from the Online Feature Store (~10 ms), and run CPU GBDT inference (~20 ms).",
  },
  {
    tab: 2,
    q: "Q2 · How do you catch fraud without insulting good shoppers?",
    a: "Use a 3-band policy: 0–30 Auto-Allow, 31–79 Step-Up SMS/3DS verification (real buyers confirm in 5s), and 80–100 Auto-Block.",
  },
  {
    tab: 3,
    q: "Q3 · A brand-new scam starts today — how do you stop it fast?",
    a: "Hot-deploy a deterministic Rule in 60 seconds for immediate protection, then feed analyst labels & chargebacks via Kafka to retrain ML models weekly.",
  },
  {
    tab: 4,
    q: "Q4 · What if the ML Model Server crashes or slows down?",
    a: "Trip a 30 ms circuit breaker to Tiered Fallback: local rules + allow small trusted charges, step-up high-value swipes with 3DS/SMS, and block velocity spikes.",
  },
] as const;

const PITCH_30S =
  "A real-time Fraud Detection system must score 50,000 card swipes/sec (spiking to 150,000/sec) inside a strict 50 ms (millisecond) SLA (Service Level Agreement) despite extreme 0.3% class imbalance. I split it into a fast synchronous hot path and an asynchronous learning loop. Synchronously, deterministic rules and Flink-fed Redis velocity counters run in under 5 ms to drop obvious stolen cards and bot bursts; next, an Online Feature Store fetches 100+ real-time and batch features in ~10 ms for a CPU GBDT (Gradient Boosted Decision Tree) scorer (~20 ms). To avoid insulting real shoppers with false positives, we map the 0–100 score to three bands: Auto-Allow (0–30), Step-Up SMS/3DS Verification (31–79), and Auto-Block (80–100). Asynchronously, Kafka streams decisions, analyst reviews, and 30–90 day chargebacks into offline retraining and entity-graph ring detection — while a 30 ms circuit breaker falls back to tiered rules if the ML scorer ever degrades.";

const MEMORY_PILLS = [
  "50K Swipes/s · 150K Peak · < 50 ms SLA",
  "Rules (< 5 ms) + GBDT ML (~20 ms) Hybrid",
  "Flink → Redis Sliding-Window Velocity",
  "3-Band Policy: Allow · Step-Up 3DS · Block",
  "Async Kafka → 30–90d Chargeback Drift Loop",
  "Scorer Timeout → Tiered Fail-Safe Fallback",
];

export function FraudInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showFast = idx === 0 || idx === 1;
  const showScore = idx === 0 || idx === 2;
  const showResilience = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Fraud Detection whiteboard: connect the core Decision Hub to Fast Signals (&lt; 50 ms), ML Risk Score &amp; Step-Up, and Drift &amp; Outage Safety.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Fraud Detection hub to Fast Signals under 50 ms, ML Risk Score and Step-Up, and Drift and Outage Safety">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Fraud Detection Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/fraud/risk-shield.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Fraud Detection</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">50K/s · &lt; 50 ms SLA</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showFast ? "#b7852b" : "#d6cfc4"} strokeWidth={showFast ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showScore ? "#244019" : "#d6cfc4"} strokeWidth={showScore ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResilience ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showResilience ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showFast && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showScore && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResilience && idx !== 3 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.0s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 New Scam badge on Branch 3 wire (anchor sits cleanly ABOVE pill at y=186) */}
          {idx === 3 && (
            <g>
              <rect x="196" y="196" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="211" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                60s Rule → Weekly ML
              </text>
            </g>
          )}

          {/* Branch 1: Fast Signals (< 50 ms) */}
          <g opacity={showFast ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/fraud/radar-scan.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#6b4910">1 · Fast Signals (&lt; 50 ms)</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Flink → Redis Velocity + Feature Store</text>
          </g>

          {/* Branch 2: ML Score & Step-Up */}
          <g opacity={showScore ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/fraud/risk-shield.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#244019">2 · ML Score &amp; Step-Up</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">GBDT (~20 ms) · Allow / 3DS / Block</text>
          </g>

          {/* Branch 3: Drift & Outage Safety */}
          <g opacity={showResilience ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#7c271b">3 · Drift &amp; Outage Safety</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">60s Rules · Kafka Loop · Tiered Fallback</text>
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
          <span>State 50K swipes/sec (150K peak), &lt; 50 ms p99 SLA, 0.3% fraud imbalance, and false-positive insult cost.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Hybrid Hot Path</small>
          <span>Run Redis velocity rules (&lt; 5 ms) + Online Feature Store (~10 ms) + CPU GBDT (~20 ms) → 3-band Allow / 3DS / Block.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Drift &amp; Outages</small>
          <span>Async Kafka chargeback loop + weekly shadow retrains, 60s emergency rules, and 30 ms tiered circuit-breaker fallback.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I keep checkout under 50 ms by pre-computing Flink velocity features in Redis, layering 60-second hot-deploy rules ahead of a ~20 ms CPU GBDT scorer, using a 3DS/SMS Step-Up band to avoid false-positive churn, and falling back to tiered rules if the ML service times out.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will query the SQL database for the user&apos;s last 30 days of transactions at checkout and auto-block anything above a 0.5 deep-learning score.&rdquo;
        </div>
      </div>
    </div>
  );
}
