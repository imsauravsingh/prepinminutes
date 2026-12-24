"use client";

/*
 * Bespoke white-stage visual scenes for Circuit Breakers & Retries (circuit-breaker-bulkhead):
 *   1. ResiliencePillarsScene   (Step 1, moments: 3) — 3 pillars + dynamic At a glance 4-pointer card
 *   2. ResilienceBreakerScene   (Step 2, moments: 4) — Animated breaker lever + 20-call sliding window
 *   3. ResilienceRetriesScene   (Step 3, moments: 4) — 503 vs 400, jitter ranges, idempotency, 27x storm vs 10% budget
 *   4. ResilienceBulkheadScene  (Step 4, moments: 4) — Little's Law pool, 50 vs 20 pools, 2,000 ms deadline, honest fallbacks
 *   5. ResilienceChooseScene    (Step 5, moments: 4) — 4 real-world cases + winning pattern + outside-in order strip
 *   6. ResilienceInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./ResilienceScene.module.css";

/* ============================================================================
 * 1. STEP 1 — RESILIENCE PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const RESILIENCE_PILLARS = [
  {
    id: "pink" as const,
    title: "1 · Circuit Breaker",
    icon: "/icons/resilience/breaker-switch.jpg",
    badge: "1 of 3",
    meta: "Stop calling a sick dependency and fail fast in under 1 ms while it recovers",
    heading: "Circuit Breaker — At a glance",
    tag: "Closed · Open · Half-Open",
    pointers: [
      { label: "Everyday analogy", text: "Home electrical breaker trips when a toaster shorts so the whole house stays safe." },
      { label: "3 live states", text: "Closed flows normally; Open fails fast for 30 s; Half-Open tests 3 probes." },
      { label: "Trip rule", text: "Watch a 20-call sliding window — if 50% fail or time out, trip Open." },
      { label: "Why it saves you", text: "Stops threads from hanging on a dead service and gives it room to heal." },
    ],
    pro: "Turns a 3-second hanging dependency into a sub-millisecond fast fail so your API (Application Programming Interface) stays responsive.",
    con: "Too sensitive a threshold trips on tiny blips; too loose lets thread pools fill before tripping.",
  },
  {
    id: "warn" as const,
    title: "2 · Safe Retries",
    icon: "/icons/resilience/retry-loop.jpg",
    badge: "2 of 3",
    meta: "Heal brief 503 (Service Unavailable) blips with exponential backoff, jitter, idempotency, and a retry budget",
    heading: "Safe Retries — At a glance",
    tag: "Backoff · Jitter · Budget",
    pointers: [
      { label: "Retryable only", text: "Retry 503 (Service Unavailable), 504 (Gateway Timeout), and timeouts — never retry 400 (Bad Request), 401 (Unauthorized), or 422 (Unprocessable Entity) validation errors." },
      { label: "Backoff + Jitter", text: "Double the cap (100, 200, 400, 800 ms) and pick a random wait to spread storms." },
      { label: "Idempotency key", text: "Attach Idempotency-Key: k-91 so retrying a payment never charges the card twice." },
      { label: "Retry budget", text: "Cap retries at 10% of traffic and retry at the edge to avoid a 27x cascade." },
    ],
    pro: "Hides transient network hiccups from users so 99.9% of requests succeed without manual refresh.",
    con: "Blind retries across 3 hops multiply traffic 3x3x3 = 27x and turn a small blip into an outage.",
  },
  {
    id: "db" as const,
    title: "3 · Bulkheads",
    icon: "/icons/resilience/bulkhead-wall.jpg",
    badge: "3 of 3",
    meta: "Isolate thread pools, enforce end-to-end deadlines, and degrade optional features cleanly",
    heading: "Bulkheads & Deadlines — At a glance",
    tag: "Isolated Pools · Deadlines",
    pointers: [
      { label: "Everyday analogy", text: "Watertight ship hull walls — flooding one cabin never sinks the whole vessel." },
      { label: "Separate pools", text: "Give Payments 50 threads and Recommendations 20 threads so slow Recommendations cannot starve checkout." },
      { label: "End-to-end deadline", text: "Carry a 2,000 ms budget; skip a retry if only 400 ms remain on the clock." },
      { label: "Honest fallbacks", text: "Degrade Recommendations to popular items, but return 503 (Service Unavailable) or PENDING (verifying payment status) for payments — never fake paid." },
    ],
    pro: "One slow non-critical dependency caps its own blast radius while ~97% of orders finish in 100 ms.",
    con: "Splitting pools leaves some idle threads unused during calm hours — small price for isolation.",
  },
] as const;

export function ResiliencePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RESILIENCE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = RESILIENCE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          One slow downstream service can freeze your entire fleet in seconds — master the 3 resilience pillars: Circuit Breakers, Safe Retries, and Bulkheads.
        </span>
      </div>

      <div className={s.grid3}>
        {RESILIENCE_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — CIRCUIT BREAKER STATE MACHINE (moments: 4)
 * ========================================================================== */

const BREAKER_STEPS = [
  {
    pill: "1 · Closed (Normal)",
    state: "10% fail · Traffic flows",
    tone: "ok" as const,
    note: "Breaker lever is down (Closed). Requests flow straight to Payments API (Application Programming Interface). The 20-call window sees only 2 failures (10% < 50% threshold), so traffic stays green.",
    anchor: { x: 586, y: 34 },
  },
  {
    pill: "2 · Open (Fail Fast)",
    state: "50% fail → 30 s open",
    tone: "bad" as const,
    note: "10 of the last 20 calls failed (50% threshold hit!). The lever flips Open: new calls fail fast in <1 ms with zero network wait while Payments cools down for 30 s.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "3 · Half-Open (Probe)",
    state: "3/3 probes → Close",
    tone: "warn" as const,
    note: "After 30 s, the lever shifts to Half-Open and lets 3 test probes through. If 3/3 succeed, it snaps Closed; if even 1 fails, it snaps right back Open for another 30 s.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "4 · Thresholds & State",
    state: "20-call window · Per-instance",
    tone: "db" as const,
    note: "Never trip on 1 stray error! Require a minimum 20-call window, 50% error or slow-call rate, 30 s open timer, and 3/3 probes. Keep breaker state local per instance — no shared Redis hop.",
    anchor: { x: 340, y: 252 },
  },
];

// 20-call sliding window dot patterns per step
const WINDOW_DOTS: Record<number, Array<"ok" | "fail" | "probe" | "idle">> = {
  0: ["ok", "ok", "ok", "ok", "fail", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "ok", "fail", "ok", "ok", "ok", "ok", "ok", "ok"],
  1: ["ok", "ok", "fail", "ok", "fail", "fail", "ok", "fail", "ok", "fail", "fail", "ok", "fail", "fail", "ok", "fail", "ok", "ok", "fail", "ok"],
  2: ["probe", "probe", "probe", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle", "idle"],
  3: ["ok", "ok", "fail", "fail", "ok", "fail", "fail", "ok", "fail", "fail", "ok", "fail", "fail", "ok", "fail", "fail", "probe", "probe", "probe", "ok"],
};

export function ResilienceBreakerScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BREAKER_STEPS.length - 1);
  const step = BREAKER_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  // Lever rotation angle: 0deg Closed, -42deg Open, -18deg Half-Open, -42deg Thresholds view
  const leverAngle = idx === 0 ? 0 : idx === 2 ? -18 : -42;
  const breakerFill = idx === 0 ? "#e2f2d7" : idx === 1 ? "#fce0dc" : idx === 2 ? "#fff3d6" : "#f2eaf9";
  const breakerStroke = idx === 0 ? "#244019" : idx === 1 ? "#a8402f" : idx === 2 ? "#b7852b" : "#4f3285";
  const leverColor = idx === 0 ? "#244019" : idx === 1 ? "#a8402f" : idx === 2 ? "#b7852b" : "#4f3285";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Watch the physical breaker lever flip across Closed, Open, and Half-Open as the 20-call sliding window crosses 50% failures and recovers with 3/3 probes.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Circuit Breaker State Machine</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "server" : idx === 1 ? "bad" : idx === 2 ? "warn" : "db"}>
              {step.state}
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Circuit breaker lever toggling between Closed, Open, Half-Open, and 20-call sliding window thresholds">
              {/* Dynamic PanelLink anchor flush on top center rim of active node */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Main wires: Order API -> Breaker -> Payments API */}
              <path d="M 164 94 L 242 94" stroke="#2a2622" strokeWidth="2.4" fill="none" />
              <path
                d="M 438 94 L 516 94"
                stroke={idx === 0 ? "#244019" : idx === 2 ? "#b7852b" : "#d6cfc4"}
                strokeWidth={idx === 0 || idx === 2 ? "2.4" : "1.8"}
                strokeDasharray={idx === 1 || idx === 3 ? "5 4" : undefined}
                fill="none"
              />

              {/* Fast-fail return loop when Open */}
              {idx === 1 && (
                <path d="M 242 114 Q 204 146 164 118" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
              )}

              {/* Animated packets painted BEFORE status pills */}
              {idx === 0 && (
                <>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 94 L 242 94" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 438 94 L 516 94" />
                  </circle>
                </>
              )}
              {idx === 1 && (
                <>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.3s" path="M 164 94 L 242 94" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.8s" path="M 242 114 Q 204 146 164 118" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <>
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.4s" path="M 164 94 L 242 94" />
                  </circle>
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 438 94 L 516 94" />
                  </circle>
                </>
              )}

              {/* Left Node: Order API */}
              <rect x="24" y="34" width="140" height="118" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/server-node.jpg" x="62" y="42" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
              <text x="94" y="122" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Order API</text>
              <text x="94" y="139" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">
                {idx === 1 ? "Fast fail <1 ms" : idx === 2 ? "3 test probes" : "Caller service"}
              </text>

              {/* Center Node: Physical Circuit Breaker Lever Box */}
              <rect x="242" y="24" width="196" height="132" rx="16" fill={breakerFill} stroke={breakerStroke} strokeWidth="2.1" />
              <text x="340" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill={breakerStroke}>
                {idx === 0 ? "CLOSED (Normal)" : idx === 1 ? "OPEN (Tripped!)" : idx === 2 ? "HALF-OPEN (Probe)" : "Breaker Tuning"}
              </text>

              {/* Switch housing */}
              <rect x="262" y="56" width="156" height="62" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
              {/* Left & right brass contact terminals */}
              <line x1="274" y1="96" x2="296" y2="96" stroke="#2a2622" strokeWidth="3" strokeLinecap="round" />
              <line x1="384" y1="96" x2="406" y2="96" stroke="#2a2622" strokeWidth="3" strokeLinecap="round" />
              <circle cx="298" cy="96" r="5.5" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
              <circle cx="382" cy="96" r="5.5" fill={idx === 0 ? "#e2f2d7" : "#fce0dc"} stroke="#2a2622" strokeWidth="1.8" />

              {/* Smoothly rotating physical lever arm pivoted at left terminal (298, 96) */}
              <g
                style={{
                  transformOrigin: "298px 96px",
                  transform: `rotate(${leverAngle}deg)`,
                  transition: "transform 360ms cubic-bezier(0.34, 1.35, 0.64, 1)",
                }}
              >
                <line x1="298" y1="96" x2="380" y2="96" stroke={leverColor} strokeWidth="5" strokeLinecap="round" />
                <circle cx="378" cy="96" r="6.5" fill={leverColor} stroke="#2a2622" strokeWidth="1.5" />
              </g>

              {/* Breaker footer status pill */}
              <rect x="268" y="126" width="144" height="22" rx="11" fill="#fff" stroke={breakerStroke} strokeWidth="1.3" />
              <text x="340" y="140" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={breakerStroke}>
                {idx === 0
                  ? "Contacts sealed ✓"
                  : idx === 1
                    ? "Open timer: 30 s"
                    : idx === 2
                      ? "Probe 3/3 passing"
                      : "Local per-instance"}
              </text>

              {/* Right Node: Payments API */}
              <rect
                x="516"
                y="34"
                width="140"
                height="118"
                rx="15"
                fill={idx === 1 ? "#fce0dc" : "#fde9ef"}
                stroke={idx === 1 ? "#a8402f" : "#2a2622"}
                strokeWidth="1.8"
              />
              <image href="/icons/resilience/breaker-switch.jpg" x="554" y="42" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
              <text x="586" y="122" textAnchor="middle" fontSize="11.8" fontWeight="800" fill={idx === 1 ? "#7c271b" : "#7b2541"}>
                Payments API
              </text>
              <text x="586" y="139" textAnchor="middle" fontSize="9.4" fontWeight="700" fill={idx === 1 ? "#a8402f" : "#4f473f"}>
                {idx === 0 ? "Healthy (80 ms)" : idx === 1 ? "Protected (0 calls)" : idx === 2 ? "Testing recovery" : "Downstream target"}
              </text>

              {/* Wire status pill when Open */}
              {idx === 1 && (
                <g>
                  <rect x="172" y="132" width="66" height="19" rx="9.5" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="205" y="144.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">503 Fast</text>
                </g>
              )}

              {/* Bottom Panel: 20-Call Sliding Window & Threshold Rules */}
              <rect
                x="24"
                y="170"
                width="632"
                height="82"
                rx="14"
                fill={idx === 3 ? "#f2eaf9" : "#fbfaf7"}
                stroke={idx === 3 ? "#4f3285" : "#2a2622"}
                strokeWidth={idx === 3 ? "2" : "1.5"}
              />
              <text x="40" y="191" fontSize="11" fontWeight="800" fill="#2a2622">
                {idx === 2
                  ? "Half-Open Probe Gate (3/3 needed to close)"
                  : idx === 3
                    ? "Production Thresholds: 20-Call Minimum Window · 50% Fail Trips · 30 s Open · 3/3 Probes"
                    : "Sliding Window (Last 20 Calls)"}
              </text>
              <text x="640" y="191" textAnchor="end" fontSize="10" fontWeight="800" fill={breakerStroke}>
                {idx === 0 ? "2 / 20 failed (10%)" : idx === 1 ? "10 / 20 failed (50% TRIP!)" : idx === 2 ? "3 / 3 probes OK ✓" : "Zero Redis hop"}
              </text>

              {/* 20 sliding window dots */}
              {WINDOW_DOTS[idx].map((dot, di) => {
                const cx = 48 + di * 30.6;
                const fill =
                  dot === "ok" ? "#e2f2d7" : dot === "fail" ? "#fce0dc" : dot === "probe" ? "#fff3d6" : "#f1ece3";
                const stroke =
                  dot === "ok" ? "#244019" : dot === "fail" ? "#a8402f" : dot === "probe" ? "#b7852b" : "#cdbfab";
                const glyph = dot === "ok" ? "✓" : dot === "fail" ? "✕" : dot === "probe" ? "?" : "·";
                return (
                  <g key={di}>
                    <circle cx={cx} cy="222" r="11" fill={fill} stroke={stroke} strokeWidth="1.5" />
                    <text x={cx} y="226" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={stroke}>
                      {glyph}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Circuit breaker steps">
                {BREAKER_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Closed / OK call</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Open / Failed call</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Half-Open probe</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Threshold tuning</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BREAKER_STEPS.map((st, i) => (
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
 * 3. STEP 3 — SAFE RETRIES, JITTER, IDEMPOTENCY & AMPLIFICATION (moments: 4)
 * ========================================================================== */

const RETRY_STEPS = [
  {
    pill: "1 · Retryable Errors",
    state: "503 yes · 400 never",
    tone: "ok" as const,
    note: "Only retry transient errors like 503 (Service Unavailable), 504 (Gateway Timeout), or dropped TCP (Transmission Control Protocol) sockets. Never retry 400 (Bad Request), 401 (Unauthorized), or 422 (Unprocessable Entity) — they will fail identically every time.",
    anchor: { x: 468, y: 30 },
  },
  {
    pill: "2 · Backoff + Jitter",
    state: "100/200/400/800 ms",
    tone: "warn" as const,
    note: "Exponential backoff doubles the cap each attempt (100, 200, 400, 800 ms). Full jitter picks a random delay from 0 to cap (averages 50, 100, 200, 400 ms) so 1,000 clients never hammer the server at the exact same millisecond.",
    anchor: { x: 454, y: 28 },
  },
  {
    pill: "3 · Idempotency Key",
    state: "Idempotency-Key: k-91",
    tone: "db" as const,
    note: "What if the charge succeeded but the response timed out? Sending Idempotency-Key: k-91 lets the Payments deduplication table recognize the retry and return the saved 200 OK — zero double-charges!",
    anchor: { x: 344, y: 40 },
  },
  {
    pill: "4 · Retry Amplification",
    state: "27x storm vs 10% budget",
    tone: "bad" as const,
    note: "If 3 hops each retry 3 times, 200 req/s (requests per second) explodes by 3x3x3 = 27x into 5,400 req/s! Fix: retry at one layer only (the edge) and enforce a 10% retry budget so peak load stays at 220 req/s.",
    anchor: { x: 340, y: 246 },
  },
];

export function ResilienceRetriesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RETRY_STEPS.length - 1);
  const step = RETRY_STEPS[idx];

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
          Make retries safe and polite: retry only transient 503 (Service Unavailable) errors, spread attempts with full jitter, guard writes with an idempotency key, and cap storms with a 10% retry budget.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Safe Retries &amp; Storm Prevention</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "server" : idx === 1 ? "warn" : idx === 2 ? "db" : "bad"}>
              {step.state}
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Retryable 503 vs 400 errors, exponential backoff with full jitter, idempotency key k-91 deduplication, and 27x retry storm vs 10% budget">
              {/* Dynamic PanelLink anchor flush on top center rim */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: RETRYABLE ERRORS (503 vs 400) */}
              {idx === 0 && (
                <>
                  <rect x="22" y="64" width="146" height="136" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/resilience/retry-loop.jpg" x="63" y="72" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="154" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Retry Gate</text>
                  <text x="95" y="172" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Inspect HTTP code</text>

                  {/* Wires */}
                  <path d="M 168 102 L 280 78" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 168 162 L 280 186" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 168 102 L 280 78" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 168 162 L 280 186" />
                  </circle>

                  {/* Top Card: Retryable 503 */}
                  <rect x="280" y="30" width="376" height="94" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="300" y="55" fontSize="12" fontWeight="800" fill="#244019">✓ Retryable (Transient Blips)</text>
                  <rect x="298" y="68" width="104" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="350" y="83" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">503 Unavailable</text>
                  <rect x="410" y="68" width="104" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="462" y="83" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">504 Timeout</text>
                  <rect x="522" y="68" width="122" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="583" y="83" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">429 + Retry-After</text>
                  <text x="300" y="112" fontSize="9.8" fontWeight="700" fill="#244019">Safe to retry with backoff + jitter!</text>

                  {/* Bottom Card: Non-Retryable 400 */}
                  <rect x="280" y="140" width="376" height="94" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="300" y="165" fontSize="12" fontWeight="800" fill="#7c271b">✕ Never Retry (Permanent Client Errors)</text>
                  <rect x="298" y="178" width="110" height="24" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="353" y="193" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">400 Bad Request</text>
                  <rect x="416" y="178" width="114" height="24" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="473" y="193" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">401 Unauthorized</text>
                  <rect x="538" y="178" width="106" height="24" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="591" y="193" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">422 Invalid</text>
                  <text x="300" y="222" fontSize="9.8" fontWeight="700" fill="#7c271b">Return immediately — retrying wastes CPU!</text>
                </>
              )}

              {/* STEP 2: EXPONENTIAL BACKOFF + FULL JITTER */}
              {idx === 1 && (
                <>
                  <rect x="20" y="42" width="164" height="184" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/resilience/retry-loop.jpg" x="68" y="54" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="142" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Full Jitter</text>
                  <text x="102" y="160" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">wait = rand(0, cap)</text>
                  <rect x="34" y="174" width="136" height="34" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="102" y="190" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Spreads 1,000 retries</text>
                  <text x="102" y="202" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">No thundering herd ✓</text>

                  <path d="M 184 134 L 248 134" stroke="#b7852b" strokeWidth="2.3" fill="none" />
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 184 134 L 248 134" />
                  </circle>

                  <rect x="248" y="28" width="412" height="210" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="268" y="52" fontSize="11.8" fontWeight="800" fill="#1e3568">Full Jitter Range (0 → cap) &amp; Average Wait</text>
                  {[
                    { tryLabel: "Try 1", range: "0–100 ms", avg: "avg 50 ms", barW: 52, dotX: 356, fill: "#e2f2d7", stroke: "#244019" },
                    { tryLabel: "Try 2", range: "0–200 ms", avg: "avg 100 ms", barW: 104, dotX: 392, fill: "#dfebf9", stroke: "#1e3568" },
                    { tryLabel: "Try 3", range: "0–400 ms", avg: "avg 200 ms", barW: 196, dotX: 438, fill: "#fff3d6", stroke: "#6b4910" },
                    { tryLabel: "Try 4", range: "0–800 ms", avg: "avg 400 ms", barW: 296, dotX: 504, fill: "#fde9ef", stroke: "#7b2541" },
                  ].map((row, ri) => (
                    <g key={row.tryLabel}>
                      <rect x="266" y={66 + ri * 41} width="376" height="32" rx="9" fill="#fff" stroke="#d6cfc4" strokeWidth="1.2" />
                      <text x="278" y={86 + ri * 41} fontSize="10" fontWeight="800" fill="#2a2622">{row.tryLabel}</text>
                      {/* Full jitter bar */}
                      <rect x="330" y={73 + ri * 41} width={row.barW} height="18" rx="9" fill={row.fill} stroke={row.stroke} strokeWidth="1.3" />
                      {/* Random chosen sample dot */}
                      <circle cx={row.dotX} cy={82 + ri * 41} r="4.5" fill={row.stroke} />
                      <text x="632" y={86 + ri * 41} textAnchor="end" fontSize="9.2" fontWeight="800" fill={row.stroke}>
                        {row.range} ({row.avg})
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 3: IDEMPOTENCY KEY DEDUPE GATE */}
              {idx === 2 && (
                <>
                  {/* Left: Client sending Try 1 & Try 2 */}
                  <rect x="20" y="50" width="154" height="164" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="65" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="97" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Checkout App</text>
                  <rect x="34" y="148" width="126" height="22" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="97" y="162" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#1e3568">Try 1: reply lost</text>
                  <rect x="34" y="176" width="126" height="22" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="97" y="190" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">Try 2: same k-91</text>

                  {/* Wires */}
                  <path d="M 174 132 L 246 132" stroke="#4f3285" strokeWidth="2.5" fill="none" />
                  <path d="M 442 132 L 516 132" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 174 132 L 246 132" />
                  </circle>

                  {/* Center: Idempotency Dedupe Gate */}
                  <rect x="246" y="40" width="196" height="184" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2.1" />
                  <text x="344" y="64" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Idempotency Gate</text>
                  <rect x="262" y="76" width="164" height="28" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="344" y="94" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Idempotency-Key: k-91</text>
                  <rect x="262" y="114" width="164" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="344" y="133" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Key k-91 already seen! ✓</text>
                  <text x="344" y="149" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Replay saved 200 OK</text>
                  <rect x="262" y="168" width="164" height="40" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="344" y="185" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">Skip 2nd card charge</text>
                  <text x="344" y="199" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Store key + result 24 h</text>

                  {/* Right: Payments Ledger */}
                  <rect x="516" y="54" width="144" height="156" rx="15" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="556" y="64" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="588" y="146" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Payments Database</text>
                  <rect x="530" y="158" width="116" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="588" y="174" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Charged 1x ($49)</text>
                  <text x="588" y="188" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">No double debit ✓</text>
                </>
              )}

              {/* STEP 4: RETRY AMPLIFICATION (27x STORM vs 10% BUDGET) */}
              {idx === 3 && (
                <>
                  {/* Top Lane: Bad 3x3x3 = 27x Storm */}
                  <rect x="20" y="22" width="640" height="106" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="36" y="44" fontSize="11.5" fontWeight="800" fill="#7c271b">✕ Nested Retries: 3 × 3 × 3 = 27× Amplification Storm</text>

                  <path d="M 142 84 L 210 84" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 322 84 L 390 84" stroke="#a8402f" strokeWidth="2.6" fill="none" />
                  <path d="M 502 84 L 548 84" stroke="#a8402f" strokeWidth="3.2" fill="none" />

                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 142 84 L 210 84" />
                  </circle>
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.5s" path="M 322 84 L 390 84" />
                  </circle>

                  <rect x="36" y="58" width="106" height="52" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="89" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Edge (×3)</text>
                  <text x="89" y="96" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">200 → 600</text>

                  <rect x="210" y="58" width="112" height="52" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="266" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Order (×3)</text>
                  <text x="266" y="96" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">600 → 1,800</text>

                  <rect x="390" y="58" width="112" height="52" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="446" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Pay (×3)</text>
                  <text x="446" y="96" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">5,400 req/s!</text>

                  <rect x="548" y="58" width="96" height="52" rx="10" fill="#a8402f" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="596" y="80" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff">Database Melts</text>
                  <text x="596" y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fce0dc">27× overload</text>

                  {/* Bottom Lane: Good 10% Retry Budget at Edge */}
                  <rect x="20" y="146" width="640" height="100" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="36" y="168" fontSize="11.5" fontWeight="800" fill="#244019">✓ Fix: Retry at Edge Only + 10% Retry Budget</text>

                  <path d="M 218 206 L 316 206" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 480 206 L 548 206" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 218 206 L 316 206" />
                  </circle>
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 480 206 L 548 206" />
                  </circle>

                  <rect x="36" y="182" width="182" height="48" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="127" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Edge: 10% Budget</text>
                  <text x="127" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">200 + max 20 retries</text>

                  <rect x="316" y="182" width="164" height="48" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="398" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Inner Hops: 0 Retries</text>
                  <text x="398" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">No cascade multiplier</text>

                  <rect x="548" y="182" width="96" height="48" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="596" y="202" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">220 req/s</text>
                  <text x="596" y="218" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Database Safe ✓</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Safe retry steps">
                {RETRY_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Safe / 10% budget</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Full jitter backoff</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Idempotency gate</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />400 (Bad Request) / 27x storm</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {RETRY_STEPS.map((st, i) => (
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
 * 4. STEP 4 — BULKHEADS, DEADLINES & HONEST FALLBACKS (moments: 4)
 * ========================================================================== */

const BULKHEAD_STEPS = [
  {
    pill: "1 · Slow Kills Pool",
    state: "threads = rate × latency",
    tone: "bad" as const,
    note: "By Little's Law (threads = rate × latency), slow Recommendations at 200 req/s (requests per second) × 3 s needs 600 threads! In one shared 100-thread pool, Recommendations grabs all 100 slots and starves fast Payments to 0%.",
    anchor: { x: 374, y: 34 },
  },
  {
    pill: "2 · Separate Pools",
    state: "50 Payments · 20 Recs",
    tone: "ok" as const,
    note: "Watertight bulkhead pools: Payments gets 50 threads (~97% of orders finish in 100 ms!). Recommendations gets 20 threads (20 / 3 s = 6.7 req/s, requests per second); the other 193.3 req/s shed instantly to popular-items fallback.",
    anchor: { x: 468, y: 26 },
  },
  {
    pill: "3 · Deadlines",
    state: "2,000 ms budget",
    tone: "warn" as const,
    note: "Carry one end-to-end 2,000 ms deadline header. After Try 1 (800 ms) and Try 2 (800 ms) time out, only 400 ms remain — not enough for an 800 ms call, so skip Try 3 immediately instead of doing zombie work.",
    anchor: { x: 340, y: 34 },
  },
  {
    pill: "4 · Honest Fallbacks",
    state: "503/PENDING vs fake paid",
    tone: "db" as const,
    note: "Match fallback honesty to criticality: optional Recommendations can safely show cached popular items, but Payments must return 503 (Service Unavailable) or PENDING (verifying payment status) — never fake a paid receipt!",
    anchor: { x: 468, y: 242 },
  },
];

export function ResilienceBulkheadScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BULKHEAD_STEPS.length - 1);
  const step = BULKHEAD_STEPS[idx];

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
          See how one slow service drains a shared thread pool — and how watertight bulkheads, 2,000 ms deadlines, and honest fallbacks protect core checkout.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Bulkheads, Deadlines &amp; Honest Fallbacks</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "bad" : idx === 1 ? "server" : idx === 2 ? "warn" : "db"}>
              {step.state}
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Shared thread pool exhaustion, watertight 50 Payments vs 20 Recs bulkhead pools, 2000 ms deadline budget, and honest fallbacks">
              {/* Dynamic PanelLink anchor flush on top center rim */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SLOW KILLS SHARED POOL (Little's Law) */}
              {idx === 0 && (
                <>
                  <rect x="20" y="42" width="150" height="178" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="63" y="50" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="95" y="132" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Order API</text>
                  <text x="95" y="150" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">200 req/s Recs</text>
                  <text x="95" y="166" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">200 req/s Pay</text>
                  <rect x="34" y="178" width="122" height="28" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="95" y="196" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#6b4910">threads = rate × latency</text>

                  <path d="M 170 132 L 234 132" stroke="#a8402f" strokeWidth="2.5" fill="none" />
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 170 132 L 234 132" />
                  </circle>

                  {/* Shared 100-thread pool completely jammed by slow Recs */}
                  <rect x="234" y="34" width="280" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="374" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Shared Pool (100 Threads — FULL!)</text>
                  <text x="374" y="76" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">Recs: 200 req/s × 3 s = 600 needed</text>

                  {/* Grid of 20 blocks representing 100 threads (all red/blocked) */}
                  {Array.from({ length: 20 }).map((_, bi) => {
                    const col = bi % 5;
                    const row = Math.floor(bi / 5);
                    return (
                      <rect
                        key={bi}
                        x={254 + col * 49}
                        y={88 + row * 24}
                        width="42"
                        height="18"
                        rx="5"
                        fill="#fff"
                        stroke="#a8402f"
                        strokeWidth="1.3"
                      />
                    );
                  })}
                  <rect x="254" y="190" width="240" height="26" rx="11" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2" />
                  <text x="374" y="206" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
                    All 100 threads stuck on Recs → Payments starved!
                  </text>

                  {/* Right: Starved Payments */}
                  <rect x="540" y="66" width="120" height="132" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="600" y="100" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Payments</text>
                  <text x="600" y="120" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Fast (100 ms)</text>
                  <text x="600" y="140" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">0 threads free!</text>
                  <rect x="554" y="156" width="92" height="26" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="600" y="172" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Checkout dead</text>
                </>
              )}

              {/* STEP 2: SEPARATE BULKHEAD POOLS (50 Pay vs 20 Recs) */}
              {idx === 1 && (
                <>
                  <rect x="20" y="54" width="144" height="154" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/resilience/bulkhead-wall.jpg" x="58" y="64" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="150" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Bulkhead Wall</text>
                  <text x="92" y="168" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Watertight pools</text>
                  <text x="92" y="184" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">No shared fate ✓</text>

                  {/* Split wires */}
                  <path d="M 164 102 L 274 74" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 164 162 L 274 190" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 164 102 L 274 74" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 164 162 L 274 190" />
                  </circle>

                  {/* Top Compartment: 50 Payments Threads */}
                  <rect x="274" y="26" width="386" height="98" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="292" y="50" fontSize="12" fontWeight="800" fill="#244019">Compartment A · Payments Pool (50 Threads)</text>
                  <rect x="292" y="62" width="166" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="375" y="81" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">~97% orders in 100 ms</text>
                  <text x="375" y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Capacity: 50 / 0.1 s = 500/s</text>
                  <rect x="470" y="62" width="174" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="557" y="81" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Completely Isolated ✓</text>
                  <text x="557" y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Recs slowdown ignored</text>

                  {/* Bottom Compartment: 20 Recs Threads */}
                  <rect x="274" y="140" width="386" height="102" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="292" y="164" fontSize="12" fontWeight="800" fill="#6b4910">Compartment B · Recommendations Pool (20 Threads)</text>
                  <rect x="292" y="176" width="166" height="50" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="375" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">20 / 3 s = 6.7 req/s</text>
                  <text x="375" y="213" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Pool capped safely</text>
                  <rect x="470" y="176" width="174" height="50" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="557" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">193.3 req/s → Fallback</text>
                  <text x="557" y="213" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Instant popular items ✓</text>
                </>
              )}

              {/* STEP 3: END-TO-END DEADLINE BUDGET (2,000 ms) */}
              {idx === 2 && (
                <>
                  <rect x="24" y="34" width="632" height="202" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="44" y="60" fontSize="12.2" fontWeight="800" fill="#6b4910">
                    End-to-End Request Deadline Budget: 2,000 ms Total
                  </text>
                  <text x="636" y="60" textAnchor="end" fontSize="10.2" fontWeight="800" fill="#a8402f">
                    Remaining: 400 ms &lt; 800 ms needed!
                  </text>

                  {/* Timeline Track */}
                  <rect x="44" y="84" width="592" height="54" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  {/* Try 1: 0..800 ms (40% = 236px) */}
                  <rect x="48" y="88" width="232" height="46" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="164" y="108" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">Try 1 · 800 ms</text>
                  <text x="164" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Timed out ✕</text>

                  {/* Try 2: 800..1600 ms (40% = 232px) */}
                  <rect x="284" y="88" width="232" height="46" rx="9" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="400" y="108" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7b2541">Try 2 · 800 ms</text>
                  <text x="400" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">Timed out ✕</text>

                  {/* Leftover 400 ms: Skip Try 3 */}
                  <rect x="520" y="88" width="112" height="46" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" strokeDasharray="4 3" />
                  <text x="576" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">400 ms left</text>
                  <text x="576" y="124" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">SKIP Try 3!</text>

                  {/* Animated clock cursor along 0..1600 ms */}
                  <circle r="5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.3">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.3s" path="M 52 152 L 516 152" />
                  </circle>
                  <line x1="48" y1="152" x2="632" y2="152" stroke="#cdbfab" strokeWidth="2" />
                  <text x="48" y="170" fontSize="9.5" fontWeight="800" fill="#5b534a">0 ms</text>
                  <text x="282" y="170" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#5b534a">800 ms</text>
                  <text x="518" y="170" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">1,600 ms (STOP)</text>
                  <text x="632" y="170" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#5b534a">2,000 ms</text>

                  {/* Bottom callout */}
                  <rect x="44" y="184" width="592" height="38" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="207" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Propagate grpc-timeout / deadline header downstream so inner services cancel zombie work!
                  </text>
                </>
              )}

              {/* STEP 4: HONEST FALLBACKS (Optional vs Critical) */}
              {idx === 3 && (
                <>
                  <rect x="20" y="62" width="144" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="60" y="72" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="154" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Fallback Rule</text>
                  <text x="92" y="172" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Optional vs Critical</text>

                  <path d="M 164 102 L 274 76" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 164 162 L 274 190" stroke="#4f3285" strokeWidth="2.4" fill="none" />

                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 164 102 L 274 76" />
                  </circle>
                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 164 162 L 274 190" />
                  </circle>

                  {/* Top: Optional Recs Fallback */}
                  <rect x="274" y="26" width="386" height="98" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="292" y="50" fontSize="12" fontWeight="800" fill="#244019">Optional Feature · Recommendations Down</text>
                  <rect x="292" y="64" width="350" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="467" y="83" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    ✓ Serve cached Popular Items list (or hide widget)
                  </text>
                  <text x="467" y="99" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">
                    Shopper checks out smoothly — zero lost revenue!
                  </text>

                  {/* Bottom: Critical Payments Honest Error */}
                  <rect x="274" y="142" width="386" height="100" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2.1" />
                  <text x="292" y="166" fontSize="12" fontWeight="800" fill="#4f3285">Critical Path · Payments Down</text>
                  <rect x="292" y="180" width="182" height="46" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="383" y="199" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">✓ Return 503 / PENDING</text>
                  <text x="383" y="215" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Honest retryable status</text>
                  <rect x="486" y="180" width="156" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="564" y="199" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">✕ Never fake &quot;paid&quot;</text>
                  <text x="564" y="215" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">Corrupts ledger!</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Bulkhead and deadline steps">
                {BULKHEAD_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Pool starved / skip</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Isolated pool / safe fallback</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Deadline / capped pool</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Honest 503 (Service Unavailable) / PENDING</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BULKHEAD_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT RESILIENCE PATTERN (moments: 4)
 * ========================================================================== */

const OUTSIDE_IN_ORDER = ["fallback", "deadline", "retry", "breaker", "bulkhead", "timeout"] as const;

const CHOOSE_CASES = [
  {
    id: "payments-slow",
    title: "1 · Payments slow",
    signal: "Latency jumps from 80 ms to 3 s and 60% of calls time out",
    winner: "breaker" as const,
    winnerTone: "pink" as const,
    winnerLabel: "Circuit Breaker",
    winnerTools: "Fail Fast <1 ms + 30 s Open",
    hotSteps: ["breaker", "timeout"] as readonly string[],
    why: "Retrying a slow, overloaded service only pours gasoline on the fire. Trip the Circuit Breaker at 50% failures so callers fail fast in under 1 ms while Payments recovers.",
    watchOut: "Never let a breaker open on 1–2 stray errors — require at least a 20-call sliding window.",
    breakerNote: "Winner! Trips Open & saves caller threads",
    retryNote: "Makes overload worse without a breaker",
    bulkheadNote: "Helps isolate, but still waits 3 s per call",
  },
  {
    id: "flaky-503",
    title: "2 · Flaky 503s",
    signal: "2% of network calls drop briefly with 503 (Service Unavailable) during a deploy",
    winner: "retry" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Backoff + Jitter",
    winnerTools: "Idempotency-Key + 10% Budget",
    hotSteps: ["retry", "deadline"] as readonly string[],
    why: "Brief transient 503 (Service Unavailable) errors heal on the very next attempt. Retry with exponential backoff + full jitter and attach an Idempotency-Key so writes stay exactly-once.",
    watchOut: "Never retry 400 (Bad Request), 401 (Unauthorized), or 422 (Unprocessable Entity) errors, and keep a 10% retry budget so a real outage never cascades.",
    breakerNote: "2% error rate is too low to trip a breaker",
    retryNote: "Winner! Heals transient 503s transparently",
    bulkheadNote: "Pool is healthy — issue is brief packet drops",
  },
  {
    id: "recs-down",
    title: "3 · Optional recs down",
    signal: "Recommendations hangs at 3 s while Checkout must stay up",
    winner: "bulkhead" as const,
    winnerTone: "db" as const,
    winnerLabel: "Bulkhead + Fallback",
    winnerTools: "20-Thread Cap + Popular Items",
    hotSteps: ["bulkhead", "fallback"] as readonly string[],
    why: "Give Recommendations its own 20-thread bulkhead so it can never starve the 50-thread Payments pool, and shed excess Recommendations calls straight to a cached popular-items fallback.",
    watchOut: "Only degrade optional widgets — for Payments, return an honest 503 (Service Unavailable) or PENDING (verifying payment status), never fake paid.",
    breakerNote: "Good companion, but bulkhead isolates pools first",
    retryNote: "Retrying a hung optional widget wastes latency",
    bulkheadNote: "Winner! Isolates pool + instant fallback",
  },
  {
    id: "rate-limit-429",
    title: "4 · 429 rate-limit",
    signal: "Partner API (Application Programming Interface) returns HTTP 429 (Too Many Requests) with Retry-After: 2s header",
    winner: "retry" as const,
    winnerTone: "client" as const,
    winnerLabel: "Retry-After + Budget",
    winnerTools: "Respect Header + Jitter + Queue",
    hotSteps: ["retry", "deadline", "fallback"] as readonly string[],
    why: "A 429 (Too Many Requests) explicitly tells you to slow down. Honor the Retry-After header plus small jitter, cap retries under a 10% budget, and abort if the end-to-end deadline would be exceeded.",
    watchOut: "Tight-loop retrying a 429 (Too Many Requests) can get your API key auto-banned by the partner gateway.",
    breakerNote: "Opens only if 429s persist past window",
    retryNote: "Winner! Honors Retry-After + jitter smoothly",
    bulkheadNote: "Still need polite pacing so partner unblocks you",
  },
] as const;

export function ResilienceChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "breaker",
      label: "Circuit Breaker (Fail Fast)",
      icon: "/icons/resilience/breaker-switch.jpg",
      y: 18,
      note: c.breakerNote,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "breaker",
    },
    {
      key: "retry",
      label: c.id === "rate-limit-429" ? "Respect Retry-After + Budget" : "Backoff + Jitter + Idempotency",
      icon: "/icons/resilience/retry-loop.jpg",
      y: 74,
      note: c.retryNote,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "retry",
    },
    {
      key: "bulkhead",
      label: "Bulkhead Pool + Fallback",
      icon: "/icons/resilience/bulkhead-wall.jpg",
      y: 130,
      note: c.bulkheadNote,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "bulkhead",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real production failure modes to the winning resilience pattern — and memorize the exact outside-in wrapper order.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing resilience patterns for ${c.title}`}>
          {/* Left incident box */}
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

          {/* Animated packet painted BEFORE status pills */}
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
              <text x="386" y={lane.y + 21} fontSize="11.4" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="386" y={lane.y + 37} fontSize="9.5" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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

        {/* Outside-in wrapper order pill strip */}
        <div className={s.orderStrip} aria-label="Outside-in resilience wrapper order">
          <span className={s.orderLabel}>Outside-in order:</span>
          {OUTSIDE_IN_ORDER.map((stepName, si) => (
            <span key={stepName} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span className={s.orderPill} data-hot={c.hotSteps.includes(stepName)}>
                {stepName}
              </span>
              {si < OUTSIDE_IN_ORDER.length - 1 && <span className={s.orderArrow}>→</span>}
            </span>
          ))}
        </div>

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
    say: "I layer resilience outside-in: fallback, deadline, bounded retries with jitter, circuit breaker, isolated bulkhead pools, and per-call timeouts so one slow dependency never sinks checkout.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Breaker vs Retry",
    say: "Point at Circuit Breaker: Retries heal brief 503 (Service Unavailable) blips; Circuit Breakers stop calling a sick service altogether after 50% failures in a 20-call window so it can recover.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Why Jitter",
    say: "Point at Safe Retries: Without full jitter, 1,000 clients back off in lockstep and slam the recovering server together. Randomizing 0 to cap spreads the wave smoothly.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Slow vs Down",
    say: "Point at the Breaker wire: A slow dependency is worse than a crashed one! By Little's Law (threads = rate x latency), 3-second calls jam every thread unless timeouts + breakers trip fast.",
    anchor: { x: 272, y: 34 },
  },
  {
    label: "Q4 · Bulkhead + Fallback",
    say: "Point at Bulkheads: Put Payments in 50 threads and Recommendations in 20 threads. Shed excess Recommendations to cached popular items, while Payments returns an honest 503 (Service Unavailable) or PENDING (verifying payment status) — never fake paid.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · When do you use a Breaker vs Retries?", a: "Retries fix rare transient 503 (Service Unavailable) errors; Breakers fail fast during sustained outages." },
  { tab: 2, q: "Q2 · Why add jitter to exponential backoff?", a: "Breaks synchronized retry waves so recovering servers are not DDoSed (Distributed Denial of Service)." },
  { tab: 3, q: "Q3 · Why is a slow service worse than a down one?", a: "Slow calls hold threads open (rate x latency) and freeze the whole pool." },
  { tab: 4, q: "Q4 · How do Bulkheads and Fallbacks work together?", a: "Separate thread pools cap blast radius; optional features degrade, critical paths stay honest." },
] as const;

const PITCH_30S =
  "To stop one slow dependency from cascading across the fleet, I wrap outbound calls outside-in: fallback, end-to-end deadline, retries, circuit breaker, bulkhead, and timeout. For brief 503 (Service Unavailable) blips, I retry at the edge only with exponential backoff, full jitter, an Idempotency-Key for writes, and a 10% retry budget so 3 hops never amplify 27x. If a 20-call sliding window hits 50% failures or timeouts, a local circuit breaker trips Open for 30 seconds and tests recovery with 3 Half-Open probes. Finally, I isolate Payments and Recommendations into separate thread-pool bulkheads so slow Recommendations degrades to popular items while Payments stays fast — or returns an honest 503 (Service Unavailable) or PENDING (verifying status).";

const MEMORY_PILLS = [
  "Breaker: 20 calls · 50% · 30 s · 3/3",
  "Retry 503 (Unavailable) · Never 400 (Bad Request)",
  "Full Jitter = No Retry Storm",
  "Idempotency-Key = No Double Charge",
  "10% Budget Beats 27x Cascade",
  "Threads = Rate × Latency",
];

export function ResilienceInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showBreaker = idx === 0 || idx === 1 || idx === 3;
  const showRetries = idx === 0 || idx === 2;
  const showBulkhead = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Order API (Application Programming Interface) to Circuit Breaker, Safe Retries, and Bulkheads &amp; Fallbacks.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Order API to Circuit Breaker, Safe Retries, and Bulkheads and Fallbacks">
          {/* Dynamic PanelLink anchor flush on top center rim of active target */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Order API Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Order API</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Outside-in Wrapper</text>

          {/* Wires from Order API to 3 Branches */}
          <path
            d="M 174 102 L 252 102 L 252 54 L 352 54"
            stroke={idx === 3 ? "#a8402f" : showBreaker ? "#7b2541" : "#d6cfc4"}
            strokeWidth={showBreaker ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showRetries ? "#6b4910" : "#d6cfc4"}
            strokeWidth={showRetries ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={showBulkhead ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showBulkhead ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showBreaker && idx !== 3 && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showRetries && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showBulkhead && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Slow vs Down pill on Branch 1 wire */}
          {idx === 3 && (
            <g>
              <rect x="196" y="34" width="152" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="272" y="49" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">
                Slow = pool drain → trip!
              </text>
            </g>
          )}

          {/* Branch 1: Circuit Breaker */}
          <g opacity={showBreaker ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 || idx === 3 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/resilience/breaker-switch.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#7b2541">1 · Circuit Breaker</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">20 calls · 50% trip · 30 s · 3/3 probes</text>
          </g>

          {/* Branch 2: Safe Retries */}
          <g opacity={showRetries ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/resilience/retry-loop.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · Safe Retries</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Full Jitter · Idempotency · 10% Budget</text>
          </g>

          {/* Branch 3: Bulkheads & Fallbacks */}
          <g opacity={showBulkhead ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/resilience/bulkhead-wall.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Bulkheads &amp; Fallbacks</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">50 Pay vs 20 Recs · 2,000 ms Deadline</text>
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
          <span>Separate critical paths (Payments) from optional ones (Recommendations).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Layer</small>
          <span>Fallback → Deadline → Retry → Breaker → Bulkhead → Timeout.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Guard</small>
          <span>Add full jitter, Idempotency-Key, 10% budget, honest errors.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Retry only transient 503 (Service Unavailable) errors at the edge with full jitter, an Idempotency-Key, and a 10% budget; trip a local breaker on 50% failures and isolate slow services in separate bulkheads.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Retry every error 3 times at every microservice hop with no timeout, and return a fake paid status if Payments is down.&rdquo;
        </div>
      </div>
    </div>
  );
}
