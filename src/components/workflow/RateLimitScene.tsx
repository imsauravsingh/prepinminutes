"use client";

/*
 * Bespoke white-stage visual scenes for Rate Limiting & Admission Control:
 *   1. RateLimitPillarsScene     (Step 1, moments: 3) — Why Limit, Rate Limiter, Admission Control + At a glance
 *   2. RateLimitAlgosScene       (Step 2, moments: 4) — Fixed Window, Sliding Window, Token Bucket, Leaky Bucket + See all 4 steps
 *   3. RateLimitDistributedScene (Step 3, moments: 4) — Local RAM fails, Shared Redis, Atomic Lua, Fail-Open vs Closed + See all 4 steps
 *   4. RateLimitAdmissionScene   (Step 4, moments: 4) — No cap meltdown, In-flight cap, Priority shedding, 429 + Retry-After + See all 4 steps
 *   5. RateLimitChooseScene      (Step 5, moments: 4) — 4 real-world cases + animated winning pattern SVG
 *   6. RateLimitInterviewScene   (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./RateLimitScene.module.css";

/* ============================================================================
 * 1. STEP 1 — RATE LIMITING PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const PILLARS = [
  {
    id: "why",
    tone: "warn" as const,
    title: "1 · Why Limit Traffic",
    icon: "/icons/ratelimit/shield-gate.jpg",
    badge: "1 of 3",
    meta: "Stop bots, noisy neighbors, and sudden spikes from crashing your app",
    heading: "Why Limit Traffic — At a glance",
    tag: "Fairness · Survival",
    pointers: [
      { label: "Core problem", text: "One buggy script or bot flood can hog 100% of CPU and crash every user." },
      { label: "Cost shield", text: "Stops runaway cloud bills and expensive downstream API charges." },
      { label: "Security wall", text: "Slows down password guessing, credential stuffing, and scraping." },
      { label: "Golden rule", text: "Rejecting 10% of excess requests beats crashing 100% of users!" },
    ],
    pro: "Keeps your app fast, fair, and predictable even during viral spikes or attacks.",
    con: "Limits set too low frustrate real paying users with false 429 errors.",
  },
  {
    id: "limiter",
    tone: "client" as const,
    title: "2 · Rate Limiter (Per-User)",
    icon: "/icons/ratelimit/token-bucket.jpg",
    badge: "2 of 3",
    meta: "Count requests per user, IP, or API key — reject extras with 429",
    heading: "Rate Limiter (Per-User) — At a glance",
    tag: "Quota · HTTP 429",
    pointers: [
      { label: "What it watches", text: "How many requests ONE caller (user ID, API key, or IP) sent recently." },
      { label: "Where it sits", text: "Usually at the API Gateway or edge proxy backed by fast Redis." },
      { label: "Status code", text: "Returns HTTP 429 Too Many Requests + Retry-After header." },
      { label: "Everyday analogy", text: "A theme park ticket punch card: max 100 rides per hour per guest." },
    ],
    pro: "Fair per-tenant quotas — one loud customer cannot starve everyone else.",
    con: "Cannot save a dying database when 10,000 polite users stay under their personal cap.",
  },
  {
    id: "admission",
    tone: "ok" as const,
    title: "3 · Admission Control (Load)",
    icon: "/icons/storage/server-node.jpg",
    badge: "3 of 3",
    meta: "Watch live server health & in-flight work — shed excess with 503",
    heading: "Admission Control (Load) — At a glance",
    tag: "Health · HTTP 503",
    pointers: [
      { label: "What it watches", text: "Live server stress: active in-flight requests, queue depth, and CPU." },
      { label: "How it protects", text: "Caps active work and drops low-priority traffic before meltdown." },
      { label: "Status code", text: "Returns HTTP 503 Service Unavailable when the server itself is full." },
      { label: "Everyday analogy", text: "A restaurant bouncer holding the line when all 50 tables are full." },
    ],
    pro: "Protects checkout and critical flows even when the database slows down.",
    con: "Needs clear priority tiers (P0 checkout vs P2 analytics) so you drop the right work.",
  },
] as const;

export function RateLimitPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          One runaway script, bot attack, or viral spike can crash your servers for everyone — see how per-user Rate Limiting and server-wide Admission Control work together.
        </span>
      </div>

      <div className={s.grid3}>
        {PILLARS.map((item, i) => {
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
                <span className={s.shapeBadge} data-tone={item.tone}>{item.badge}</span>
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
          <span className={s.detailPill} data-tone={current.tone}>{current.tag}</span>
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
 * 2. STEP 2 — RATE LIMITING ALGORITHMS (moments: 4)
 * ========================================================================== */

const ALGO_STEPS = [
  {
    pill: "1 · Fixed Window",
    badge: "Edge Spike Risk",
    badgeTone: "bad" as const,
    state: "2x boundary spike",
    tone: "bad" as const,
    note: "Fixed Window resets a counter every minute (0:00, 1:00). A user can send 100 requests at 0:59 and 100 more at 1:01 — sneaking 200 requests through in 2 seconds!",
    anchor: { x: 343, y: 24 },
  },
  {
    pill: "2 · Sliding Window",
    badge: "Smooth Rolling",
    badgeTone: "warn" as const,
    state: "Stops edge spikes",
    tone: "warn" as const,
    note: "Sliding Window looks back over the last rolling 60 seconds (blending previous + current window counts). No minute-boundary loophole — great for strict login limits!",
    anchor: { x: 335, y: 88 },
  },
  {
    pill: "3 · Token Bucket",
    badge: "Bursts Allowed",
    badgeTone: "ok" as const,
    state: "Bursts OK + refill",
    tone: "ok" as const,
    note: "Tokens drip into a bucket at a steady rate up to a max capacity. Each request spends 1 token: short user bursts pass right away while empty buckets return 429.",
    anchor: { x: 343, y: 98 },
  },
  {
    pill: "4 · Leaky Bucket",
    badge: "Constant Drip",
    badgeTone: "db" as const,
    state: "Strict smooth out",
    tone: "info" as const,
    note: "Incoming bursts sit in a fixed-size queue and drip out at one strict steady speed (like 10 req/sec). If the queue fills up, extra requests overflow and get rejected.",
    anchor: { x: 458, y: 84 },
  },
] as const;

export function RateLimitAlgosScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ALGO_STEPS.length - 1);
  const step = ALGO_STEPS[idx];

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
          Compare the 4 classic rate-limiting algorithms side by side — see why Fixed Window leaks 2x bursts at minute edges and how Token Bucket handles real traffic smoothly.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Rate Limit Algorithms</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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
            <svg className={s.svg} viewBox="0 0 680 258" role="img" aria-label={`Visualizing ${step.pill} rate limiting algorithm`}>
              {/* Dynamic PanelLink anchor (2x2 invisible rect, cleared 6px from labels) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left: Incoming Caller */}
              <rect x="16" y="72" width="124" height="114" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <text x="78" y="108" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">API Traffic</text>
              <text x="78" y="126" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#4f473f">Limit: 100 / min</text>
              <rect x="30" y="140" width="96" height="24" rx="12" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
              <text x="78" y="155" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">
                {idx === 0 ? "Burst at 0:59!" : idx === 1 ? "Rolling check" : idx === 2 ? "Short burst" : "Spiky input"}
              </text>

              {/* Input and Output Wires */}
              <path d="M 140 129 L 194 129" stroke="#2a2622" strokeWidth="2.2" fill="none" />
              <path
                d="M 492 129 L 542 129"
                stroke={idx === 0 ? "#a8402f" : "#244019"}
                strokeWidth="2.4"
                strokeDasharray={idx === 0 ? "5 4" : undefined}
                fill="none"
              />

              {/* Animated packet dots painted BEFORE labels/pills */}
              <circle r="4.4" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 140 129 L 194 129" />
              </circle>
              <circle r="4.4" fill={idx === 0 ? "#a8402f" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur={idx === 3 ? "2.1s" : "1.3s"} repeatCount="indefinite" begin="-0.8s" path="M 492 129 L 542 129" />
              </circle>
              {idx === 0 && (
                <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.2s" path="M 492 129 L 542 129" />
                </circle>
              )}

              {/* Center Algorithm Box */}
              <rect x="194" y="34" width="298" height="190" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />

              {idx === 0 && (
                <g>
                  <text x="343" y="57" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a2622">Fixed Window (Hard Reset)</text>
                  {/* Window 1 */}
                  <rect x="210" y="72" width="128" height="84" rx="10" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.4" />
                  <text x="274" y="88" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">0:00 – 1:00</text>
                  <rect x="292" y="96" width="40" height="52" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="312" y="119" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">100</text>
                  <text x="312" y="134" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7c271b">at 0:59</text>

                  {/* Window 2 */}
                  <rect x="348" y="72" width="128" height="84" rx="10" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.4" />
                  <text x="412" y="88" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">1:00 – 2:00</text>
                  <rect x="354" y="96" width="40" height="52" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="374" y="119" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">100</text>
                  <text x="374" y="134" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7c271b">at 1:01</text>

                  {/* Hard reset dashed line */}
                  <line x1="343" y1="66" x2="343" y2="162" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" />

                  {/* Warning pill */}
                  <rect x="234" y="174" width="218" height="32" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="343" y="194" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">
                    200 reqs in 2 sec! (2x spike) ✕
                  </text>
                </g>
              )}

              {idx === 1 && (
                <g>
                  <image href="/icons/ratelimit/sliding-window.jpg" x="208" y="44" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                  <text x="260" y="62" fontSize="12" fontWeight="800" fill="#2a2622">Sliding Window Counter</text>
                  <text x="260" y="78" fontSize="9.6" fontWeight="600" fill="#6f665c">Rolling 60s lookback · no edge hack</text>

                  {/* Timeline bar */}
                  <rect x="212" y="100" width="262" height="44" rx="10" fill="#f7f4ee" stroke="#d6cfc4" strokeWidth="1.3" />
                  {/* Rolling highlight bracket */}
                  <rect x="264" y="96" width="142" height="52" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="335" y="117" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Rolling 60s Window</text>
                  <text x="335" y="134" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6b4910">Prev 50% + Curr = 110 &gt; 100</text>

                  {/* Bottom result pill */}
                  <rect x="228" y="170" width="230" height="34" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="343" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Boundary spike blocked (429) ✓
                  </text>
                </g>
              )}

              {idx === 2 && (
                <g>
                  <image href="/icons/ratelimit/token-bucket.jpg" x="208" y="44" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <text x="270" y="63" fontSize="12" fontWeight="800" fill="#2a2622">Token Bucket</text>
                  <text x="270" y="79" fontSize="9.6" fontWeight="600" fill="#6f665c">Refill +10/s · Max burst cap: 20</text>

                  {/* Token slots */}
                  <rect x="212" y="106" width="262" height="52" rx="12" fill="#fbfdf9" stroke="#9ec57f" strokeWidth="1.6" />
                  {[0, 1, 2, 3, 4].map((t) => (
                    <g key={t}>
                      <circle cx={240 + t * 48} cy="132" r="14" fill={t < 4 ? "#e2f2d7" : "#fff3d6"} stroke="#2a2622" strokeWidth="1.5" />
                      <text x={240 + t * 48} y="136" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                        {t < 4 ? "T" : "+1"}
                      </text>
                    </g>
                  ))}

                  {/* Bottom result pill */}
                  <rect x="228" y="174" width="230" height="32" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="343" y="194" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Bursts OK while tokens last ✓
                  </text>
                </g>
              )}

              {idx === 3 && (
                <g>
                  <text x="343" y="57" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a2622">Leaky Bucket (Fixed Queue)</text>
                  <text x="343" y="73" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#6f665c">Constant drain rate: 1 req / 100 ms</text>

                  {/* Queue slots */}
                  <rect x="212" y="90" width="214" height="52" rx="12" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.6" />
                  {["R1", "R2", "R3", "R4"].map((r, ri) => (
                    <g key={r}>
                      <rect x={222 + ri * 49} y="100" width="40" height="32" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                      <text x={242 + ri * 49} y="120" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">{r}</text>
                    </g>
                  ))}

                  {/* Overflow badge */}
                  <rect x="434" y="94" width="48" height="44" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="458" y="114" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">R5</text>
                  <text x="458" y="128" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#a8402f">429 ✕</text>

                  {/* Bottom result pill */}
                  <rect x="228" y="170" width="230" height="34" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="343" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">
                    Smooth steady output (no bursts) ✓
                  </text>
                </g>
              )}

              {/* Right: Backend Server */}
              <rect
                x="542"
                y="68"
                width="122"
                height="122"
                rx="14"
                fill={idx === 0 ? "#fce0dc" : "#e2f2d7"}
                stroke={idx === 0 ? "#a8402f" : "#244019"}
                strokeWidth="1.8"
              />
              <image href="/icons/storage/server-node.jpg" x="572" y="76" width="62" height="62" style={{ mixBlendMode: "multiply" }} />
              <text x="603" y="154" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 0 ? "#7c271b" : "#244019"}>
                Backend API
              </text>
              <text x="603" y="172" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={idx === 0 ? "#a8402f" : "#244019"}>
                {idx === 0 ? "2x Spike Hit ✕" : idx === 1 ? "Protected ✓" : idx === 2 ? "Bursts Safe ✓" : "Steady 10/s ✓"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Rate limiting algorithms">
                {ALGO_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Spike / 429 reject</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Sliding window</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Token pass</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Leaky queue</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ALGO_STEPS.map((st, i) => (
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
 * 3. STEP 3 — DISTRIBUTED RATE LIMITING WITH REDIS & LUA (moments: 4)
 * ========================================================================== */

const DIST_STEPS = [
  {
    pill: "1 · Local memory fails",
    badge: "3x Over-Limit",
    badgeTone: "bad" as const,
    state: "180 / 100 sneaks by",
    tone: "bad" as const,
    note: "If API 1, API 2, and API 3 each keep their own counter in local RAM, a user sends 60 requests to each server (180 total!) and slips right past a 100-request limit.",
    anchor: { x: 256, y: 24 },
  },
  {
    pill: "2 · Shared Redis counter",
    badge: "Race Condition",
    badgeTone: "warn" as const,
    state: "GET then INCR race",
    tone: "warn" as const,
    note: "Moving the counter into shared Redis fixes local drift — but if two servers run GET (both see 99) and then INCR separately, both requests sneak through at once!",
    anchor: { x: 528, y: 40 },
  },
  {
    pill: "3 · Atomic Lua script",
    badge: "1 Atomic Step",
    badgeTone: "ok" as const,
    state: "Zero race condition",
    tone: "ok" as const,
    note: "Running a tiny Lua script inside Redis executes check + increment + TTL as ONE indivisible step. API 1 gets 100 (OK) and API 2 gets 101 (429) — zero race!",
    anchor: { x: 528, y: 110 },
  },
  {
    pill: "4 · Redis down: open vs closed",
    badge: "Failure Policy",
    badgeTone: "lb" as const,
    state: "Open vs Closed",
    tone: "info" as const,
    note: "What if Redis goes down? Fail-Open lets traffic through (with a local fallback cap) for public feeds, while Fail-Closed blocks requests on sensitive login or payment endpoints.",
    anchor: { x: 584, y: 26 },
  },
] as const;

export function RateLimitDistributedScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DIST_STEPS.length - 1);
  const step = DIST_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const apiY = [40, 108, 176];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See why local in-memory counters break across multiple API servers — and how a shared Redis cluster + atomic Lua script enforces one exact global limit.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Distributed Rate Limiting</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label={`Distributed rate limiting: ${step.pill}`}>
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left: User A + Load Balancer */}
              <rect x="14" y="84" width="116" height="96" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <text x="72" y="116" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">User A</text>
              <text x="72" y="134" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Limit: 100 / min</text>
              <rect x="28" y="146" width="88" height="22" rx="11" fill="#fee6cc" stroke="#7a4010" strokeWidth="1.2" />
              <text x="72" y="160" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7a4010">via Load Bal</text>

              {/* Wires from LB to 3 API servers */}
              {apiY.map((y, i) => (
                <path
                  key={y}
                  d={`M 130 132 L 164 132 L 164 ${y + 24} L 190 ${y + 24}`}
                  stroke="#2a2622"
                  strokeWidth="1.8"
                  fill="none"
                />
              ))}

              {/* Wires from 3 API servers to Redis (Steps 2, 3, 4) */}
              {idx > 0 && apiY.map((y) => (
                <path
                  key={`r-${y}`}
                  d={`M 332 ${y + 24} L 366 ${y + 24} L 366 132 L 392 132`}
                  stroke={idx === 3 ? "#a8402f" : idx === 2 ? "#244019" : "#b7852b"}
                  strokeWidth="2"
                  strokeDasharray={idx === 3 ? "5 4" : undefined}
                  fill="none"
                />
              ))}

              {/* Animated packets painted BEFORE status pills */}
              <circle r="4.2" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 130 132 L 164 132 L 164 64 L 190 64" />
              </circle>
              <circle r="4.2" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 130 132 L 190 132" />
              </circle>
              {idx === 1 && (
                <>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 332 64 L 366 64 L 366 132 L 392 132" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.25s" path="M 332 132 L 392 132" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 332 64 L 366 64 L 366 132 L 392 132" />
                </circle>
              )}

              {/* 3 API Servers */}
              {[1, 2, 3].map((num, i) => {
                const y = apiY[i];
                const isLocalFail = idx === 0;
                const isLuaDeny = idx === 2 && num === 2;
                return (
                  <g key={num}>
                    <rect
                      x="190"
                      y={y}
                      width="142"
                      height="48"
                      rx="12"
                      fill={isLocalFail ? "#fce0dc" : isLuaDeny ? "#fff3d6" : "#fff"}
                      stroke={isLocalFail ? "#a8402f" : "#2a2622"}
                      strokeWidth="1.6"
                    />
                    <text x="204" y={y + 20} fontSize="11" fontWeight="800" fill="#2a2622">API Server {num}</text>
                    <text x="204" y={y + 36} fontSize="9.4" fontWeight="700" fill={isLocalFail ? "#a8402f" : "#5b534a"}>
                      {idx === 0
                        ? "Local RAM: 60 / 100"
                        : idx === 1
                          ? num <= 2 ? "GET→99 · INCR?" : "Waiting..."
                          : idx === 2
                            ? num === 1 ? "Lua → 100 OK ✓" : num === 2 ? "Lua → 101 (429) ✕" : "Idle"
                            : "Redis timeout!"}
                    </text>
                  </g>
                );
              })}

              {/* Right Panel: changes cleanly per step */}
              {idx === 0 && (
                <g>
                  <rect x="392" y="60" width="272" height="144" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="528" y="92" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7c271b">No Shared Counter!</text>
                  <text x="528" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#a8402f">
                    60 + 60 + 60 = 180 reqs allowed
                  </text>
                  <text x="528" y="134" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#5b534a">
                    Each server thinks User A is under 100.
                  </text>
                  <rect x="434" y="154" width="188" height="28" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="528" y="172" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">
                    Limit broken by 3x ✕
                  </text>
                </g>
              )}

              {idx === 1 && (
                <g>
                  <rect x="392" y="48" width="272" height="168" rx="16" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/caching/redis-ram.jpg" x="406" y="58" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="468" y="79" fontSize="12" fontWeight="800" fill="#7b2442">Shared Redis</text>
                  <text x="468" y="96" fontSize="9.8" fontWeight="700" fill="#4f473f">user:A = 99 / 100</text>

                  <rect x="410" y="120" width="236" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="528" y="136" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    API 1 &amp; API 2 both read 99 at t=0
                  </text>
                  <text x="528" y="150" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b4910">
                    Both think &ldquo;99 &lt; 100&rdquo; → both pass!
                  </text>

                  <rect x="436" y="170" width="184" height="28" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="528" y="188" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">
                    Race condition at edge ⚠
                  </text>
                </g>
              )}

              {idx === 2 && (
                <g>
                  <rect x="392" y="48" width="272" height="168" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/caching/redis-ram.jpg" x="406" y="58" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="468" y="79" fontSize="12" fontWeight="800" fill="#244019">Redis + Atomic Lua</text>
                  <text x="468" y="96" fontSize="9.8" fontWeight="700" fill="#244019">Single-threaded · 1 trip</text>

                  <rect x="410" y="118" width="236" height="44" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="528" y="135" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    1. Check count · 2. INCR + TTL
                  </text>
                  <text x="528" y="151" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    No other server can cut in line!
                  </text>

                  <rect x="436" y="174" width="184" height="26" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="528" y="191" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Exact global limit ✓
                  </text>
                </g>
              )}

              {idx === 3 && (
                <g>
                  {/* Redis Down badge */}
                  <rect x="392" y="96" width="84" height="72" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="434" y="128" textAnchor="middle" fontSize="11" fontWeight="800" fill="#a8402f">Redis</text>
                  <text x="434" y="146" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Down ✕</text>

                  {/* Branch wires to Fail-Open / Fail-Closed */}
                  <path d="M 476 116 L 502 74" stroke="#b7852b" strokeWidth="2" fill="none" />
                  <path d="M 476 148 L 502 186" stroke="#a8402f" strokeWidth="2" fill="none" />

                  {/* Fail-Open */}
                  <rect x="502" y="34" width="164" height="84" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="584" y="57" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Fail-Open (Allow)</text>
                  <text x="584" y="75" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Public feeds / search</text>
                  <rect x="518" y="86" width="132" height="20" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="584" y="99" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">App stays up + local cap</text>

                  {/* Fail-Closed */}
                  <rect x="502" y="144" width="164" height="84" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="584" y="167" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7c271b">Fail-Closed (Block)</text>
                  <text x="584" y="185" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">Login / password / pay</text>
                  <rect x="518" y="196" width="132" height="20" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="584" y="209" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Safety over uptime</text>
                </g>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Distributed rate limiting steps">
                {DIST_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Broken / Fail-closed</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Shared Redis</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Atomic Lua</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Fail-open / Warn</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {DIST_STEPS.map((st, i) => (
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
 * 4. STEP 4 — ADMISSION CONTROL & LOAD SHEDDING (moments: 4)
 * ========================================================================== */

const ADMISSION_STEPS = [
  {
    pill: "1 · No cap (meltdown)",
    badge: "Server Meltdown",
    badgeTone: "bad" as const,
    state: "500 piled up → 504",
    tone: "bad" as const,
    note: "When the database slows down, requests keep piling up inside the server (500 in flight). CPU hits 100%, queues jam, and EVERY user times out — even though nobody broke a rate limit!",
    anchor: { x: 544, y: 34 },
  },
  {
    pill: "2 · In-flight cap",
    badge: "Concurrency Cap",
    badgeTone: "ok" as const,
    state: "Max 50 active slots",
    tone: "ok" as const,
    note: "Admission Control puts a strict cap on active work (e.g., max 50 in-flight requests). Request #51 gets a fast 503 at the door so the first 50 finish quickly at 65% CPU.",
    anchor: { x: 284, y: 34 },
  },
  {
    pill: "3 · Shed low-priority",
    badge: "Priority Shedding",
    badgeTone: "warn" as const,
    state: "Keep P0 · Drop P2",
    tone: "warn" as const,
    note: "Under heavy stress, shed cheap optional traffic first (analytics, recommendations = P2) while reserving every server slot for revenue-critical Checkout and Payments (P0).",
    anchor: { x: 84, y: 136 },
  },
  {
    pill: "4 · 429 + Retry-After",
    badge: "Polite Backoff",
    badgeTone: "client" as const,
    state: "Backoff + jitter",
    tone: "info" as const,
    note: "Always return clear headers: HTTP 429 (user quota) or 503 (server busy) with Retry-After: 5s and X-RateLimit-Remaining: 0. Smart clients wait + add random jitter to avoid retry storms!",
    anchor: { x: 534, y: 34 },
  },
] as const;

export function RateLimitAdmissionScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ADMISSION_STEPS.length - 1);
  const step = ADMISSION_STEPS[idx];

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
          Even polite users can melt a slow backend — see how Admission Control caps in-flight work, sheds low-priority traffic first, and guides clients with Retry-After headers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Admission Control &amp; Load Shedding</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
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
            <svg className={s.svg} viewBox="0 0 680 262" role="img" aria-label={`Admission control stage: ${step.pill}`}>
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left Traffic Sources */}
              {idx === 2 ? (
                <g>
                  <rect x="16" y="42" width="136" height="72" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="84" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">P0 · Checkout</text>
                  <text x="84" y="90" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Must succeed ✓</text>

                  <rect x="16" y="144" width="136" height="72" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="84" y="174" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">P2 · Analytics</text>
                  <text x="84" y="192" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#6b4910">Can wait / drop</text>
                </g>
              ) : (
                <g>
                  <rect x="16" y="72" width="136" height="114" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="84" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    {idx === 3 ? "Smart Client" : "500 Requests"}
                  </text>
                  <text x="84" y="126" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    {idx === 3 ? "Reads headers" : "Polite users surge"}
                  </text>
                  <rect x="28" y="142" width="112" height="24" rx="12" fill="#fff" stroke={idx === 3 ? "#244019" : "#9bbbe8"} strokeWidth="1.2" />
                  <text x="84" y="157" textAnchor="middle" fontSize="9" fontWeight="800" fill={idx === 3 ? "#244019" : "#1e3568"}>
                    {idx === 3 ? "Wait 5s + jitter ✓" : "DB slowed down!"}
                  </text>
                </g>
              )}

              {/* Wires */}
              {idx === 2 ? (
                <>
                  <path d="M 152 78 L 210 92" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 152 180 L 210 166" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 358 100 L 424 100" stroke="#244019" strokeWidth="2.4" fill="none" />
                </>
              ) : idx === 3 ? (
                <>
                  <path d="M 152 114 L 210 114" stroke="#2a2622" strokeWidth="2" fill="none" />
                  <path d="M 210 152 L 152 152" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                </>
              ) : (
                <>
                  <path d="M 152 129 L 210 129" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <path d="M 358 129 L 424 129" stroke={idx === 0 ? "#a8402f" : "#244019"} strokeWidth="2.4" fill="none" />
                </>
              )}

              {/* Animated dots BEFORE pills */}
              {idx === 0 && (
                <>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.2s" path="M 152 129 L 424 129" />
                  </circle>
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.6s" path="M 152 129 L 424 129" />
                  </circle>
                </>
              )}
              {idx === 1 && (
                <>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 358 129 L 424 129" />
                  </circle>
                  <circle r="4.2" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.7s" path="M 152 129 L 210 129" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 152 78 L 210 92 L 358 100 L 424 100" />
                </circle>
              )}
              {idx === 3 && (
                <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 210 152 L 152 152" />
                </circle>
              )}

              {/* Center: Admission Gate */}
              <rect
                x="210"
                y="42"
                width="148"
                height="174"
                rx="16"
                fill={idx === 0 ? "#f7f4ee" : "#fff"}
                stroke={idx === 0 ? "#cdbfab" : "#2a2622"}
                strokeWidth="1.8"
                strokeDasharray={idx === 0 ? "5 4" : undefined}
              />
              <image href="/icons/ratelimit/shield-gate.jpg" x="252" y="52" width="64" height="64" style={{ mixBlendMode: "multiply" }} opacity={idx === 0 ? 0.35 : 1} />
              <text x="284" y="132" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
                {idx === 0 ? "No Gate!" : "Admission Gate"}
              </text>
              <text x="284" y="149" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#5b534a">
                {idx === 0
                  ? "All 500 rush inside"
                  : idx === 1
                    ? "Active: 50 / 50 slots"
                    : idx === 2
                      ? "P0 pass · P2 shed"
                      : "Returns 429 / 503"}
              </text>

              {/* Gate Status Pill */}
              <rect
                x="224"
                y="164"
                width="120"
                height="34"
                rx="11"
                fill={idx === 0 ? "#fce0dc" : idx === 1 ? "#e2f2d7" : idx === 2 ? "#fff3d6" : "#dfebf9"}
                stroke={idx === 0 ? "#a8402f" : idx === 1 ? "#244019" : idx === 2 ? "#b7852b" : "#1e3568"}
                strokeWidth="1.4"
              />
              <text
                x="284"
                y="185"
                textAnchor="middle"
                fontSize="9.4"
                fontWeight="800"
                fill={idx === 0 ? "#a8402f" : idx === 1 ? "#244019" : idx === 2 ? "#6b4910" : "#1e3568"}
              >
                {idx === 0 ? "Unbounded ✕" : idx === 1 ? "#51 → 503 Fast!" : idx === 2 ? "Shed P2 → 503" : "Retry-After: 5s"}
              </text>

              {/* Right: Backend Server OR HTTP Response Headers Card on Step 4 */}
              {idx === 3 ? (
                <g>
                  <rect x="404" y="42" width="260" height="174" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <rect x="404" y="42" width="260" height="32" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="534" y="62" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">
                    HTTP/1.1 429 Too Many Requests
                  </text>

                  <rect x="420" y="88" width="228" height="28" rx="8" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="432" y="106" fontSize="10" fontWeight="800" fill="#1e3568">Retry-After: 5</text>

                  <rect x="420" y="124" width="228" height="28" rx="8" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="432" y="142" fontSize="10" fontWeight="800" fill="#4f3285">X-RateLimit-Remaining: 0</text>

                  <rect x="420" y="160" width="228" height="36" rx="10" fill="#e2f2d7" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="534" y="176" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    Client backs off 5s + random jitter
                  </text>
                  <text x="534" y="190" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">
                    Zero thundering-herd retry storm ✓
                  </text>
                </g>
              ) : (
                <g>
                  <rect
                    x="424"
                    y="42"
                    width="240"
                    height="174"
                    rx="16"
                    fill={idx === 0 ? "#fce0dc" : "#e2f2d7"}
                    stroke={idx === 0 ? "#a8402f" : "#244019"}
                    strokeWidth="1.8"
                  />
                  <image href="/icons/storage/server-node.jpg" x="440" y="54" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="508" y="76" fontSize="12" fontWeight="800" fill={idx === 0 ? "#7c271b" : "#244019"}>
                    App Server + DB
                  </text>
                  <text x="508" y="94" fontSize="9.8" fontWeight="700" fill={idx === 0 ? "#a8402f" : "#244019"}>
                    {idx === 0 ? "In-flight: 500 · CPU 100%" : idx === 1 ? "In-flight: 50 · CPU 65%" : "Checkout 99.9% OK"}
                  </text>

                  {/* Load meter bar */}
                  <rect x="444" y="124" width="200" height="22" rx="11" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
                  <rect
                    x="446"
                    y="126"
                    width={idx === 0 ? "196" : "124"}
                    height="18"
                    rx="9"
                    fill={idx === 0 ? "#a8402f" : "#9ec57f"}
                  />
                  <text x="544" y="139" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#fff" : "#244019"}>
                    {idx === 0 ? "OVERLOADED 100%" : "Healthy Load 65%"}
                  </text>

                  {/* Outcome pill */}
                  <rect x="444" y="162" width="200" height="34" rx="12" fill="#fff" stroke={idx === 0 ? "#a8402f" : "#244019"} strokeWidth="1.4" />
                  <text x="544" y="183" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#244019"}>
                    {idx === 0 ? "All 500 users time out ✕" : idx === 1 ? "50 served fast · 0 crashes ✓" : "Revenue flows stay green ✓"}
                  </text>
                </g>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Admission control steps">
                {ADMISSION_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Meltdown / Shed</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Admitted / Healthy</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Low-priority / Retry</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Client headers</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ADMISSION_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT PROTECTION PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "public-api",
    title: "Public API bursts",
    signal: "Users click fast in short bursts, then stay quiet for a minute",
    winner: "token",
    winnerLabel: "Token Bucket",
    winnerTone: "client" as const,
    winnerTools: "Stripe · AWS API Gateway",
    notes: {
      token: "Best fit — absorbs short bursts cleanly while enforcing steady average",
      sliding: "Works, but stricter against legitimate short UI bursts",
      leaky: "Queues bursts — adds extra delay users can feel",
      admission: "Protects server health, not per-user API quotas",
    },
    why: "Token Bucket lets real users burst through a page load instantly using saved tokens, then smoothly refills at the average quota.",
    watchOut: "Set max bucket size carefully so a giant burst cannot still overwhelm a fragile downstream service.",
  },
  {
    id: "login",
    title: "Login brute-force",
    signal: "Block password guessing strictly — zero edge-of-minute loophole",
    winner: "sliding",
    winnerLabel: "Sliding Window",
    winnerTone: "warn" as const,
    winnerTools: "Redis Sorted Set / Weighted Counter",
    notes: {
      token: "Allows short bursts — attackers can try extra passwords at once",
      sliding: "Best fit — exact rolling cap (e.g., 5 tries / 15 min) with no edge spike",
      leaky: "Delaying login guesses is worse than rejecting immediately",
      admission: "Does not track per-account or per-IP failed login attempts",
    },
    why: "Sliding Window prevents attackers from firing 5 guesses at 0:59 and 5 more at 1:01 — and fails closed if Redis drops.",
    watchOut: "Limit by BOTH username and IP so attackers cannot rotate IPs to brute-force one account.",
  },
  {
    id: "egress",
    title: "Strict smooth egress",
    signal: "Downstream partner API breaks if you send over 10 req/sec",
    winner: "leaky",
    winnerLabel: "Leaky Bucket",
    winnerTone: "db" as const,
    winnerTools: "NGINX limit_req · Queue Shaper",
    notes: {
      token: "Allows bursts that will immediately trip the partner API limit",
      sliding: "Still permits uneven micro-bursts inside the window",
      leaky: "Best fit — flattens spiky traffic into one exact 10 req/sec drip",
      admission: "Caps concurrency, not strict outgoing requests per second",
    },
    why: "Leaky Bucket smooths chaotic bursts into a metronome-steady drip that fragile legacy partners and webhooks can always digest.",
    watchOut: "Queued requests wait longer during spikes — drop overflow cleanly once the queue hits max depth.",
  },
  {
    id: "overload",
    title: "Overloaded backend",
    signal: "DB slowed down; normal polite traffic is piling up in flight",
    winner: "admission",
    winnerLabel: "Admission Control",
    winnerTone: "ok" as const,
    winnerTools: "Concurrency Cap + Priority Shedding",
    notes: {
      token: "Polite users are still under quota, so traffic keeps flooding in",
      sliding: "Static per-user rules cannot sense a slow database",
      leaky: "Fixed drain rate is still too fast when DB latency triples",
      admission: "Best fit — caps live in-flight work & sheds P2 analytics first",
    },
    why: "Admission Control reacts to real server health (in-flight count and latency), shedding low-priority traffic with 503 so Checkout stays fast.",
    watchOut: "Always tag requests with priority tiers (P0 Checkout vs P2 Analytics) before enabling load shedding.",
  },
] as const;

export function RateLimitChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    { key: "token" as const, label: "Token Bucket", icon: "/icons/ratelimit/token-bucket.jpg", y: 12, path: "M 164 119 L 250 119 L 250 36 L 316 36" },
    { key: "sliding" as const, label: "Sliding Window", icon: "/icons/ratelimit/sliding-window.jpg", y: 68, path: "M 164 119 L 250 119 L 250 92 L 316 92" },
    { key: "leaky" as const, label: "Leaky Bucket", icon: "/icons/ratelimit/token-bucket.jpg", y: 124, path: "M 164 119 L 250 119 L 250 148 L 316 148" },
    { key: "admission" as const, label: "Admission Control", icon: "/icons/ratelimit/shield-gate.jpg", y: 180, path: "M 164 119 L 250 119 L 250 204 L 316 204" },
  ];

  const activeLane = lanes.find((l) => l.key === c.winner) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Practice matching real-world traffic problems to Token Bucket, Sliding Window, Leaky Bucket, or Admission Control in 5 seconds.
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

        <svg className={s.svg} viewBox="0 0 680 240" role="img" aria-label={`Choosing ${c.winnerLabel} for ${c.title}`}>
          {/* Left Workload Card */}
          <rect x="16" y="76" width="148" height="86" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="112" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="132" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pattern →</text>

          {/* Connecting Wires */}
          {lanes.map((lane) => {
            const win = lane.key === c.winner;
            return (
              <path
                key={lane.key}
                d={lane.path}
                stroke={win ? "#244019" : "#d6cfc4"}
                strokeWidth={win ? "2.6" : "1.5"}
                strokeDasharray={win ? undefined : "4 4"}
                fill="none"
              />
            );
          })}

          {/* Animated dot painted BEFORE lane cards */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* 4 Right Pattern Lanes */}
          {lanes.map((lane) => {
            const win = lane.key === c.winner;
            return (
              <g key={lane.key} opacity={win ? 1 : 0.44}>
                <rect
                  x="316"
                  y={lane.y}
                  width="348"
                  height="48"
                  rx="12"
                  fill={win ? "#e2f2d7" : "#f7f4ee"}
                  stroke={win ? "#244019" : "#cdbfab"}
                  strokeWidth={win ? "2" : "1.4"}
                />
                <image href={lane.icon} x="326" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
                <text x="372" y={lane.y + 21} fontSize="11.2" fontWeight="800" fill={win ? "#244019" : "#5b534a"}>
                  {lane.label}
                </text>
                <text x="372" y={lane.y + 37} fontSize="9.3" fontWeight="700" fill={win ? "#244019" : "#6f665c"}>
                  {c.notes[lane.key]}
                </text>
                {win && (
                  <>
                    <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                    <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                      PICK ✓
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick it:</b> {c.why}</div>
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
    say: "I protect APIs in 3 layers: pick Token Bucket or Sliding Window for per-user quotas, enforce globally in Redis with an atomic Lua script, and add Admission Control to shed load when servers get busy.",
    anchor: { x: 146, y: 26 },
  },
  {
    label: "Q1 · Algorithm?",
    say: "Point at Branch 1: Default to Token Bucket for public APIs because it allows short user bursts cleanly. Switch to Sliding Window for strict login limits with zero boundary spikes.",
    anchor: { x: 506, y: 12 },
  },
  {
    label: "Q2 · Race cond",
    say: "Point at Branch 2: Separate GET then INCR calls across API servers let two concurrent requests sneak past the limit. Run a single-threaded Redis Lua script so check + increment is 1 atomic step.",
    anchor: { x: 506, y: 92 },
  },
  {
    label: "Q3 · Redis down?",
    say: "Point at the Redis branch: Choose by endpoint risk! Fail-Open (allow with a local fallback cap) for public feeds so users stay online, and Fail-Closed (block) for login and payments.",
    anchor: { x: 264, y: 112 },
  },
  {
    label: "Q4 · 429 vs 503",
    say: "Point at Branch 3: Return 429 Too Many Requests when ONE user exceeded their personal quota. Return 503 Service Unavailable when the SERVER is overloaded and shedding load — always include Retry-After.",
    anchor: { x: 506, y: 172 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Which algorithm do you pick?", a: "Token Bucket for bursty public APIs; Sliding Window for strict login caps." },
  { tab: 2, q: "Q2 · How do you fix Redis races?", a: "Run check + increment + TTL inside 1 atomic Redis Lua script." },
  { tab: 3, q: "Q3 · What if Redis goes down?", a: "Fail-Open (+ local fallback) for public feeds; Fail-Closed for auth & pay." },
  { tab: 4, q: "Q4 · When 429 vs 503?", a: "429 = caller broke their quota; 503 = server overloaded (Admission Control)." },
] as const;

const PITCH_30S =
  "I protect APIs at two levels. First, per-user Rate Limiting at the gateway using Token Bucket for bursty public APIs or Sliding Window for strict login security, stored centrally in Redis with an atomic Lua script so multiple servers never race. Second, server-wide Admission Control that caps live in-flight requests and sheds low-priority traffic like analytics first when the database slows down. We return HTTP 429 for user quotas and 503 for server overload, always with a Retry-After header so clients back off cleanly with jitter.";

const MEMORY_PILLS = [
  "Token Bucket = Bursts OK",
  "Sliding Window = No Edge Spike",
  "Leaky Bucket = Smooth Drip",
  "Redis + Lua = Atomic Global Count",
  "429 = User Quota · 503 = Server Full",
  "Retry-After + Jitter = No Storm",
];

export function RateLimitInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showAlgo = idx === 0 || idx === 1;
  const showRedis = idx === 0 || idx === 2 || idx === 3;
  const showAdmission = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one clean 3-branch whiteboard in your interview: show how a Traffic Spike passes through Algorithms, Distributed Redis + Lua, and Admission Control.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillGroup} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard showing Algorithms, Distributed Redis + Lua, and Admission Control">
          {/* Dynamic PanelLink anchor (5 unique coordinates, cleared 6px from labels) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Traffic Spike Hub */}
          <rect x="18" y="64" width="150" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/ratelimit/shield-gate.jpg" x="58" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="93" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Traffic Spike</text>
          <text x="93" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Users · Bots · Retries</text>

          {/* Branch Wires */}
          <path
            d="M 168 102 L 244 102 L 244 54 L 348 54"
            stroke={showAlgo ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showAlgo ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 168 132 L 348 132"
            stroke={idx === 3 ? "#a8402f" : showRedis ? "#7b2442" : "#d6cfc4"}
            strokeWidth={showRedis ? "2.4" : "1.5"}
            strokeDasharray={idx === 3 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 168 162 L 244 162 L 244 214 L 348 214"
            stroke={showAdmission ? "#244019" : "#d6cfc4"}
            strokeWidth={showAdmission ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packet dots painted BEFORE status pills */}
          {showAlgo && (
            <circle r="4.3" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 168 102 L 244 102 L 244 54 L 348 54" />
            </circle>
          )}
          {showRedis && idx !== 3 && (
            <circle r="4.3" fill="#7b2442" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 168 132 L 348 132" />
            </circle>
          )}
          {showAdmission && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 168 162 L 244 162 L 244 214 L 348 214" />
            </circle>
          )}

          {/* Contextual wire pill on Q3 (Redis Down) */}
          {idx === 3 && (
            <g>
              <rect x="190" y="118" width="144" height="26" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="262" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                Open (feeds) / Closed (auth)
              </text>
            </g>
          )}

          {/* Branch 1: Algorithms */}
          <g opacity={showAlgo ? 1 : 0.34}>
            <rect x="348" y="20" width="314" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/ratelimit/token-bucket.jpg" x="360" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="418" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Algorithms (Bucket / Window)</text>
            <text x="418" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">Token Bucket (bursts) · Sliding Window (strict)</text>
          </g>

          {/* Branch 2: Distributed Redis + Lua */}
          <g opacity={showRedis ? 1 : 0.34}>
            <rect x="348" y="100" width="314" height="68" rx="14" fill="#fde9ef" stroke={idx === 2 || idx === 3 ? "#7b2442" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/caching/redis-ram.jpg" x="360" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="418" y="128" fontSize="12" fontWeight="800" fill="#7b2442">2 · Distributed Redis + Lua</text>
            <text x="418" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Shared counter · Atomic Lua · Fail-open/closed</text>
          </g>

          {/* Branch 3: Admission Control */}
          <g opacity={showAdmission ? 1 : 0.34}>
            <rect x="348" y="180" width="314" height="68" rx="14" fill="#e2f2d7" stroke={idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="360" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="418" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Admission Ctrl (429 / 503)</text>
            <text x="418" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">In-flight cap · Shed P2 · Retry-After + jitter</text>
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
          <span>Ask: per-user quota (429) or server overload (503)?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick</small>
          <span>Token Bucket / Sliding Window + Redis atomic Lua.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Protect</small>
          <span>Cap in-flight work, shed P2 first, send Retry-After.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Use Token Bucket in Redis with an atomic Lua script for per-user 429 limits, plus Admission Control to cap in-flight work and return 503 before meltdown.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We can just keep a fixed-window counter in each API server&rsquo;s memory and return 500 when traffic spikes.&rdquo;
        </div>
      </div>
    </div>
  );
}
