"use client";

/*
 * Bespoke white-stage visual scenes for Distributed Caching (Redis):
 *   1. CachingPillarsScene   (Step 1, moments: 3) — 3 pillars + dynamic At a glance 4-pointer card
 *   2. CachingPatternsScene  (Step 2, moments: 4) — App → Redis ↔ DB patterns + See all 4 steps
 *   3. CachingEvictionScene  (Step 3, moments: 4) — TTL, LRU/LFU, Stampede, Penetration & Avalanche
 *   4. CachingClusterScene   (Step 4, moments: 4) — Single limit, Sentinel HA, Cluster 16,384 slots, Outage plan
 *   5. CachingChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning pattern
 *   6. CachingInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./CachingScene.module.css";

/* ============================================================================
 * 1. STEP 1 — CACHING PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const CACHING_PILLARS = [
  {
    id: "cache" as const,
    title: "1 · Caching Patterns",
    icon: "/icons/caching/redis-ram.jpg",
    badge: "1 of 3",
    meta: "How App servers read & write Redis + Postgres without stale data",
    heading: "Caching Patterns — At a glance",
    tag: "RAM Speed · <1 ms",
    pointers: [
      { label: "Everyday analogy", text: "Sticky note on your monitor so you stop walking to the filing cabinet." },
      { label: "Default pattern", text: "Cache-Aside: check Redis first, hit DB on miss, then save a copy." },
      { label: "Write choices", text: "Write-Through keeps data fresh; Write-Behind batches heavy writes." },
      { label: "Key rule", text: "Update DB first, then delete the cache key — plus add a safety TTL." },
    ],
    pro: "Cuts database load by 80–95% and drops read latency from 50 ms down to under 1 ms.",
    con: "Cache and DB hold two copies of data — sloppy updates can serve stale values.",
  },
  {
    id: "warn" as const,
    title: "2 · Failures & Fixes",
    icon: "/icons/caching/ttl-clock.jpg",
    badge: "2 of 3",
    meta: "Keep RAM fresh with TTL & LRU, and stop traffic spikes from melting DB",
    heading: "Failures & Fixes — At a glance",
    tag: "TTL · LRU · Stampede",
    pointers: [
      { label: "TTL + Jitter", text: "Every key gets an expiry timer plus random seconds so keys stagger." },
      { label: "Memory full?", text: "LRU drops least-recently-used keys; LFU drops least-frequently-used." },
      { label: "Cache Stampede", text: "Hot key expires → 500 users miss at once → fix with a single-flight lock." },
      { label: "Bad IDs / Storms", text: "Cache null hits or use a Bloom filter to stop fake-ID penetration." },
    ],
    pro: "Simple guardrails (jitter, locks, null-caching) keep your database calm at peak traffic.",
    con: "Forgetting TTL jitter or locks turns a single expired hot key into a full DB outage.",
  },
  {
    id: "db" as const,
    title: "3 · Redis Scale (HA)",
    icon: "/icons/caching/stampede.jpg",
    badge: "3 of 3",
    meta: "Survive node crashes with Sentinel and shard past 100 GB with Cluster",
    heading: "Redis Scale (HA) — At a glance",
    tag: "Sentinel · 16,384 Slots",
    pointers: [
      { label: "Single box cap", text: "1 Redis node caps at ~64 GB RAM and ~100K ops/s — and is a single point of failure." },
      { label: "Redis Sentinel", text: "Watches Primary + Replicas and auto-promotes a replica in seconds." },
      { label: "Redis Cluster", text: "Splits 16,384 hash slots across shards using CRC16(key) mod 16384." },
      { label: "If Redis dies", text: "Use circuit breakers + rate limits so the DB survives without melting." },
    ],
    pro: "Scales horizontally to terabytes of RAM and millions of reads per second with failover.",
    con: "Multi-key ops across shards fail unless keys share a hash tag like {user:42}.",
  },
] as const;

export function CachingPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CACHING_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CACHING_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Databases read from slow disk (~20–50 ms), while Redis keeps hot answers in RAM (&lt;1 ms) — master the 3 pillars: patterns, failure fixes, and scaling!
        </span>
      </div>

      <div className={s.grid3}>
        {CACHING_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — CACHING PATTERNS (moments: 4)
 * ========================================================================== */

const PATTERN_STEPS = [
  {
    pill: "1 · Cache-Aside",
    state: "Read miss → fill RAM",
    tone: "ok" as const,
    note: "App checks Redis first. On a miss, App reads Postgres, writes the copy into Redis with a TTL, and returns fast. Only requested hot keys take up RAM!",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "2 · Write-Through",
    state: "Sync write both",
    tone: "info" as const,
    note: "Every write goes to Redis first, and Redis writes straight to Postgres before replying OK. Cache is always fresh, at the cost of a slightly slower write.",
    anchor: { x: 591, y: 40 },
  },
  {
    pill: "3 · Write-Behind",
    state: "Instant OK · Async flush",
    tone: "warn" as const,
    note: "App writes to Redis and gets an instant OK (<1 ms). Redis batches writes to Postgres in the background — blazing fast for view counters, but risks loss if Redis crashes before flush.",
    anchor: { x: 469, y: 74 },
  },
  {
    pill: "4 · Update race bug",
    state: "Stale overwrite fix!",
    tone: "bad" as const,
    note: "Danger: Req A reads old DB value, Req B updates DB + deletes cache, then slow Req A writes the stale value back! Fix: update DB first, delete cache, and keep a short TTL.",
    anchor: { x: 340, y: 40 },
  },
];

export function CachingPatternsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PATTERN_STEPS.length - 1);
  const step = PATTERN_STEPS[idx];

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
          Trace how requests move between App, Redis, and Postgres in each pattern — and see how to prevent two concurrent requests from caching stale data.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>App → Redis ↔ Postgres Patterns</span>
            <span className={s.stageBadge} data-tone="cache">Read &amp; Write Flows</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Caching patterns between App server, Redis RAM cache, and Postgres database">
              {/* Dynamic PanelLink anchor (2x2 invisible rect, cleared 6px from labels) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires */}
              {/* App <-> Redis wire */}
              <path d="M 158 106 L 266 106" stroke={idx === 3 ? "#a8402f" : "#2a2622"} strokeWidth="2.4" fill="none" />
              {/* Redis <-> DB wire (Write-Through & Write-Behind) */}
              <path
                d="M 416 106 L 524 106"
                stroke={idx === 1 ? "#1e3568" : idx === 2 ? "#b7852b" : "#cdbfab"}
                strokeWidth={idx === 1 || idx === 2 ? "2.4" : "1.5"}
                strokeDasharray={idx === 2 ? "6 4" : undefined}
                fill="none"
              />
              {/* App -> DB bypass wire (Cache-Aside & Race bug) */}
              <path
                d="M 90 176 L 90 218 L 592 218 L 592 176"
                stroke={idx === 0 ? "#3d6b26" : idx === 3 ? "#a8402f" : "#d6cfc4"}
                strokeWidth={idx === 0 || idx === 3 ? "2.4" : "1.5"}
                strokeDasharray={idx === 0 || idx === 3 ? "5 4" : "4 4"}
                fill="none"
              />

              {/* Animated packets BEFORE status pills */}
              {idx === 0 && (
                <>
                  <circle r="4.5" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 158 106 L 266 106" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.4s" repeatCount="indefinite" begin="-1.1s" path="M 90 176 L 90 218 L 592 218 L 592 176" />
                  </circle>
                </>
              )}
              {idx === 1 && (
                <>
                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 158 106 L 266 106" />
                  </circle>
                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 416 106 L 524 106" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <>
                  <circle r="4.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.3s" path="M 158 106 L 266 106" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="-1.4s" path="M 416 106 L 524 106" />
                  </circle>
                </>
              )}
              {idx === 3 && (
                <>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.5s" path="M 592 176 L 592 218 L 90 218 L 90 176" />
                  </circle>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 158 106 L 266 106" />
                  </circle>
                </>
              )}

              {/* Node 1: App Server */}
              <rect x="22" y="42" width="136" height="134" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/server-node.jpg" x="56" y="52" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="90" y="138" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">App Server</text>
              <text x="90" y="156" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">
                {idx === 0 ? "1. Check cache" : idx === 1 ? "Write via cache" : idx === 2 ? "Fast write OK!" : "Req A vs Req B"}
              </text>

              {/* Node 2: Redis RAM */}
              <rect x="266" y="42" width="150" height="134" rx="15" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/caching/redis-ram.jpg" x="307" y="52" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="341" y="138" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">Redis (RAM)</text>
              <text x="341" y="156" textAnchor="middle" fontSize="9.8" fontWeight="700" fill={idx === 3 ? "#a8402f" : "#5b534a"}>
                {idx === 0 ? "Miss → fill copy" : idx === 1 ? "Fresh copy ✓" : idx === 2 ? "Queue batch…" : "Stale value risk!"}
              </text>

              {/* Node 3: Postgres DB */}
              <rect x="524" y="42" width="136" height="134" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/acid/ledger.jpg" x="558" y="52" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="592" y="138" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Postgres DB</text>
              <text x="592" y="156" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Source of truth</text>

              {/* Step-specific status pills */}
              {idx === 0 && (
                <>
                  <rect x="166" y="76" width="92" height="20" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.2" />
                  <text x="212" y="89" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7b2541">1. GET → miss</text>
                  <rect x="214" y="206" width="252" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="221" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    2. Read DB (~30 ms) → 3. SET in Redis + TTL
                  </text>
                </>
              )}

              {idx === 1 && (
                <>
                  <rect x="166" y="76" width="92" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="212" y="89" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">1. Write RAM</text>
                  <rect x="422" y="76" width="96" height="20" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="470" y="89" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">2. Sync DB ✓</text>
                  <rect x="220" y="206" width="240" height="24" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="221" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">
                    Always fresh — waits for DB on every write
                  </text>
                </>
              )}

              {idx === 2 && (
                <>
                  <rect x="164" y="76" width="96" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="212" y="89" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">1. OK &lt;1 ms ✓</text>
                  <rect x="422" y="76" width="96" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="470" y="89" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Async batch →</text>
                  <rect x="184" y="206" width="312" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="221" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Ultra-fast writes — risk: crash before flush loses queue
                  </text>
                </>
              )}

              {idx === 3 && (
                <>
                  <rect x="160" y="74" width="104" height="22" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="212" y="88" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">A writes old $10!</text>
                  <rect x="164" y="204" width="352" height="26" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="340" y="220" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">
                    Fix: Update DB ($15) first → DEL cache key → short TTL safety net
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Caching pattern steps">
                {PATTERN_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />App server</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis RAM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Postgres DB</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Stale race risk</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {PATTERN_STEPS.map((st, i) => (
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
 * 3. STEP 3 — EVICTION, TTL & FAILURE MODES (moments: 4)
 * ========================================================================== */

const EVICTION_STEPS = [
  {
    pill: "1 · TTL countdown",
    state: "300s + random jitter",
    tone: "ok" as const,
    note: "Every cached key gets a Time-To-Live timer (like 300s). Add random jitter (+0–45s) so thousands of keys never expire at the exact same second!",
    anchor: { x: 186, y: 34 },
  },
  {
    pill: "2 · LRU / LFU eviction",
    state: "Drop cold keys first",
    tone: "info" as const,
    note: "RAM is finite! When Redis hits maxmemory, LRU evicts the oldest-touched key (or LFU evicts the least-frequently-used key) so hot items stay fast.",
    anchor: { x: 468, y: 120 },
  },
  {
    pill: "3 · Cache Stampede",
    state: "500 miss → 1 lock",
    tone: "bad" as const,
    note: "When 1 super-hot key expires, 500 users miss at once and slam Postgres! Fix: single-flight mutex lock lets 1 request rebuild the cache while 499 wait.",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "4 · Penetration & Avalanche",
    state: "Bloom + jitter guard",
    tone: "warn" as const,
    note: "Penetration: fake missing IDs bypass cache → block with Bloom filter or short null-key cache. Avalanche: mass expiry storm → fix with TTL jitter + circuit breaker.",
    anchor: { x: 540, y: 204 },
  },
];

export function CachingEvictionScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), EVICTION_STEPS.length - 1);
  const step = EVICTION_STEPS[idx];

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
          See how Redis manages limited RAM with TTL timers and LRU/LFU eviction — and how to stop Stampede, Penetration, and Avalanche storms before they crash Postgres.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Eviction &amp; Cache Failure Defense</span>
            <span className={s.stageBadge} data-tone="warn">TTL · LRU · Locks</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Redis TTL countdown, LRU eviction, cache stampede single-flight lock, and penetration defense">
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: TTL COUNTDOWN + JITTER */}
              {idx === 0 && (
                <>
                  <rect x="22" y="48" width="164" height="172" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/caching/ttl-clock.jpg" x="66" y="60" width="76" height="76" style={{ mixBlendMode: "multiply" }} />
                  <text x="104" y="156" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">TTL + Jitter</text>
                  <text x="104" y="174" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Staggered expiry</text>
                  <rect x="42" y="186" width="124" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="104" y="200" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">No mass cliff ✓</text>

                  <path d="M 186 134 L 252 134" stroke="#6b4910" strokeWidth="2.2" fill="none" />
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 186 134 L 252 134" />
                  </circle>

                  <rect x="252" y="48" width="406" height="172" rx="16" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="272" y="74" fontSize="12" fontWeight="800" fill="#7b2541">Redis Keys with Random Jitter</text>
                  {[
                    { key: "item:101", ttl: "300s + 12s = 312s", barW: 210, fill: "#e2f2d7", stroke: "#244019" },
                    { key: "item:102", ttl: "300s + 39s = 339s", barW: 248, fill: "#dfebf9", stroke: "#1e3568" },
                    { key: "item:103", ttl: "300s + 5s  = 305s", barW: 176, fill: "#fff3d6", stroke: "#6b4910" },
                  ].map((row, ri) => (
                    <g key={row.key}>
                      <rect x="272" y={90 + ri * 40} width="366" height="30" rx="9" fill="#fff" stroke="#d6cfc4" strokeWidth="1.3" />
                      <text x="284" y={109 + ri * 40} fontSize="10.2" fontWeight="800" fill="#2a2622">{row.key}</text>
                      <rect x="356" y={97 + ri * 40} width={row.barW} height="16" rx="8" fill={row.fill} stroke={row.stroke} strokeWidth="1.2" />
                      <text x="366" y={109 + ri * 40} fontSize="9.2" fontWeight="800" fill={row.stroke}>{row.ttl}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: LRU / LFU EVICTION */}
              {idx === 1 && (
                <>
                  <rect x="22" y="64" width="144" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/caching/redis-ram.jpg" x="62" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="94" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">New Hot Key</text>
                  <text x="94" y="174" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">item:999 (IN)</text>

                  <path d="M 166 134 L 228 134" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 484 186 L 542 186" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 166 134 L 228 134" />
                  </circle>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 484 186 L 542 186" />
                  </circle>

                  <rect x="228" y="42" width="256" height="184" rx="16" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="246" y="66" fontSize="12" fontWeight="800" fill="#7b2541">Redis RAM (100% Full!)</text>
                  {[
                    { k: "item:999", tag: "Just added ✓", fill: "#e2f2d7", stroke: "#244019" },
                    { k: "item:101", tag: "Used 2s ago", fill: "#dfebf9", stroke: "#1e3568" },
                    { k: "item:204", tag: "Used 1m ago", fill: "#fff3d6", stroke: "#6b4910" },
                    { k: "item:007", tag: "Cold (4h ago) ✕", fill: "#fce0dc", stroke: "#a8402f" },
                  ].map((slot, si) => (
                    <g key={slot.k}>
                      <rect x="244" y={78 + si * 35} width="224" height="28" rx="8" fill={slot.fill} stroke={slot.stroke} strokeWidth="1.4" />
                      <text x="256" y={96 + si * 35} fontSize="10.2" fontWeight="800" fill={slot.stroke}>{slot.k}</text>
                      <text x="456" y={96 + si * 35} textAnchor="end" fontSize="9.3" fontWeight="700" fill={slot.stroke}>{slot.tag}</text>
                    </g>
                  ))}

                  <rect x="542" y="138" width="118" height="90" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="601" y="168" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7c271b">Evicted!</text>
                  <text x="601" y="188" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">item:007 dropped</text>
                  <text x="601" y="207" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">LRU / LFU policy</text>
                </>
              )}

              {/* STEP 3: CACHE STAMPEDE + SINGLE-FLIGHT LOCK */}
              {idx === 2 && (
                <>
                  <rect x="20" y="48" width="152" height="172" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/caching/stampede.jpg" x="62" y="58" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="96" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">500 Users</text>
                  <text x="96" y="162" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">Hot key expired!</text>
                  <rect x="34" y="176" width="124" height="28" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="96" y="193" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">All miss at 00:00</text>

                  {/* 3 wires into Mutex Lock, 1 wire to DB */}
                  <path d="M 172 98 L 254 126" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <path d="M 172 134 L 254 134" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 172 170 L 254 142" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <path d="M 434 134 L 516 134" stroke="#244019" strokeWidth="2.6" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 172 134 L 254 134" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.0s" path="M 434 134 L 516 134" />
                  </circle>

                  {/* Single-flight mutex box */}
                  <rect x="254" y="54" width="180" height="160" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="344" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Single-Flight Lock</text>
                  <rect x="270" y="94" width="148" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="344" y="113" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">1 Req grabs lock ✓</text>
                  <text x="344" y="129" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Fetches DB &amp; refills</text>
                  <rect x="270" y="150" width="148" height="46" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="344" y="170" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">499 Reqs wait briefly</text>
                  <text x="344" y="186" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Then read fresh RAM!</text>

                  {/* Safe DB */}
                  <rect x="516" y="64" width="144" height="140" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="556" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="588" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Postgres DB</text>
                  <text x="588" y="175" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">Only 1 query! ✓</text>
                </>
              )}

              {/* STEP 4: PENETRATION & AVALANCHE */}
              {idx === 3 && (
                <>
                  {/* Top lane: Cache Penetration */}
                  <rect x="20" y="28" width="640" height="98" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="38" y="52" fontSize="11.8" fontWeight="800" fill="#6b4910">1. Cache Penetration (Fake / Missing IDs)</text>
                  <rect x="38" y="64" width="164" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="120" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">GET user:-99999</text>
                  <text x="120" y="100" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#a8402f">Never exists in DB!</text>

                  <path d="M 202 87 L 270 87" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 202 87 L 270 87" />
                  </circle>

                  <rect x="270" y="64" width="372" height="46" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="456" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Fix: Bloom Filter rejects fake IDs + Cache &quot;NULL&quot; for 60s
                  </text>
                  <text x="456" y="100" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#244019">
                    Zero wasted Postgres lookups!
                  </text>

                  {/* Bottom lane: Cache Avalanche */}
                  <rect x="20" y="142" width="640" height="98" rx="15" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="38" y="166" fontSize="11.8" fontWeight="800" fill="#7b2541">2. Cache Avalanche (10,000 Keys Expire Together)</text>
                  <rect x="38" y="178" width="164" height="46" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="120" y="198" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">All TTL = 12:00:00</text>
                  <text x="120" y="214" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#a8402f">Traffic tsunami hits DB</text>

                  <path d="M 202 201 L 270 201" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 202 201 L 270 201" />
                  </circle>

                  <rect x="270" y="178" width="372" height="46" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="456" y="198" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">
                    Fix: Random TTL Jitter + Circuit Breaker + Stale Fallback
                  </text>
                  <text x="456" y="214" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#4f3285">
                    Expiry spreads smoothly over minutes!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Eviction and failure steps">
                {EVICTION_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />TTL + jitter</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis RAM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Lock / guard</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Spike / evicted</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {EVICTION_STEPS.map((st, i) => (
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
 * 4. STEP 4 — REDIS HIGH AVAILABILITY & CLUSTER (moments: 4)
 * ========================================================================== */

const CLUSTER_STEPS = [
  {
    pill: "1 · Single Redis limit",
    state: "~64 GB · Single point of failure",
    tone: "bad" as const,
    note: "One Redis server tops out at ~64 GB RAM and ~100K ops/s. Worse: if that single machine reboots, 100% of traffic crashes straight into Postgres!",
    anchor: { x: 340, y: 34 },
  },
  {
    pill: "2 · Sentinel (failover)",
    state: "Auto-promote Replica",
    tone: "ok" as const,
    note: "Redis Sentinel runs 3 watcher nodes. If the Primary dies, Sentinels vote in seconds and promote Replica 1 to Primary automatically — zero manual wake-up calls!",
    anchor: { x: 526, y: 122 },
  },
  {
    pill: "3 · Cluster (16,384 slots)",
    state: "CRC16(key) mod 16384",
    tone: "db" as const,
    note: "Need 200 GB+ RAM? Redis Cluster splits 16,384 hash slots across multiple Primary shards (0–5460, 5461–10922, 10923–16383), each with its own backup replica.",
    anchor: { x: 340, y: 196 },
  },
  {
    pill: "4 · Cache outage plan",
    state: "Circuit breaker + DB shield",
    tone: "warn" as const,
    note: "Redis is a speed layer, never your only database! If the whole cache tier goes down: trip a circuit breaker, rate-limit heavy queries, and serve degraded/DB responses safely.",
    anchor: { x: 340, y: 108 },
  },
];

export function CachingClusterScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CLUSTER_STEPS.length - 1);
  const step = CLUSTER_STEPS[idx];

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
          Scale Redis from 1 fragile box to High Availability (Sentinel), horizontal sharding (Cluster 16,384 slots), and a safe fallback plan if Redis ever goes dark.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Redis Scale &amp; High Availability</span>
            <span className={s.stageBadge} data-tone="db">Sentinel · Cluster</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Redis scaling from single node to Sentinel failover, Cluster 16,384 hash slots, and outage circuit breaker">
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SINGLE REDIS LIMIT */}
              {idx === 0 && (
                <>
                  <rect x="24" y="64" width="144" height="136" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="64" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="96" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">App Fleet</text>
                  <text x="96" y="174" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">200K req/s</text>

                  <path d="M 168 132 L 260 132" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <path d="M 424 132 L 516 132" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 168 132 L 260 132" />
                  </circle>
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 424 132 L 516 132" />
                  </circle>

                  <rect x="260" y="54" width="164" height="156" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/caching/redis-ram.jpg" x="310" y="64" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="342" y="146" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">1 Redis Box ✕</text>
                  <text x="342" y="164" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">RAM full (~64 GB)</text>
                  <rect x="276" y="176" width="132" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="342" y="190" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Single point of failure</text>

                  <rect x="516" y="64" width="144" height="136" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="556" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="588" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Postgres DB</text>
                  <text x="588" y="174" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">Overloaded if down!</text>
                </>
              )}

              {/* STEP 2: REDIS SENTINEL FAILOVER */}
              {idx === 1 && (
                <>
                  {/* Top: 3 Sentinels */}
                  <rect x="136" y="18" width="408" height="66" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">
                    3 Redis Sentinel Watchers (Quorum Vote)
                  </text>
                  {["Sentinel 1 ✓", "Sentinel 2 ✓", "Sentinel 3 ✓"].map((sn, si) => (
                    <g key={sn}>
                      <rect x={164 + si * 124} y="50" width="104" height="24" rx="12" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                      <text x={216 + si * 124} y="65" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#6b4910">{sn}</text>
                    </g>
                  ))}

                  {/* Wires from Sentinels down to Primary & Replica */}
                  <path d="M 240 84 L 180 132" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <path d="M 440 84 L 500 132" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 276 186 L 404 186" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 440 84 L 500 132" />
                  </circle>

                  {/* Old Primary (Down) */}
                  <rect x="64" y="132" width="212" height="106" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="170" y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Old Primary (Down ✕)</text>
                  <text x="170" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#a8402f">Heartbeat lost for 5s</text>
                  <rect x="96" y="198" width="148" height="24" rx="12" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="170" y="213" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Taken offline safely</text>

                  {/* Promoted Replica */}
                  <rect x="404" y="132" width="212" height="106" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="510" y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Replica 1 → NEW Primary ✓</text>
                  <text x="510" y="182" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">Auto-promoted in seconds</text>
                  <rect x="434" y="198" width="152" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="510" y="213" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Apps reconnect smoothly</text>
                </>
              )}

              {/* STEP 3: REDIS CLUSTER (16,384 SLOTS) */}
              {idx === 2 && (
                <>
                  {/* Top Hash Router */}
                  <rect x="172" y="16" width="336" height="58" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="39" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    Smart Client Hash: CRC16(key) mod 16,384
                  </text>
                  <text x="340" y="57" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    key &quot;user:42&quot; → Slot 7,210 → Shard 2
                  </text>

                  {/* 3 Shard wires */}
                  <path d="M 248 74 L 124 114" stroke="#9c9184" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />
                  <path d="M 340 74 L 340 114" stroke="#4f3285" strokeWidth="2.6" fill="none" />
                  <path d="M 432 74 L 556 114" stroke="#9c9184" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />

                  <circle r="4.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 340 74 L 340 114" />
                  </circle>

                  {[
                    { x: 24, name: "Shard 1", slots: "Slots 0 – 5,460", rep: "+ Replica 1", active: false },
                    { x: 240, name: "Shard 2 ✓", slots: "Slots 5,461 – 10,922", rep: "+ Replica 2", active: true },
                    { x: 456, name: "Shard 3", slots: "Slots 10,923 – 16,383", rep: "+ Replica 3", active: false },
                  ].map((sh) => (
                    <g key={sh.name}>
                      <rect
                        x={sh.x}
                        y="114"
                        width="200"
                        height="128"
                        rx="15"
                        fill={sh.active ? "#f2eaf9" : "#fde9ef"}
                        stroke={sh.active ? "#4f3285" : "#2a2622"}
                        strokeWidth={sh.active ? "2.2" : "1.6"}
                      />
                      <text x={sh.x + 100} y="140" textAnchor="middle" fontSize="12" fontWeight="800" fill={sh.active ? "#4f3285" : "#7b2541"}>
                        {sh.name}
                      </text>
                      <rect x={sh.x + 16} y="152" width="168" height="28" rx="9" fill="#fff" stroke={sh.active ? "#4f3285" : "#d6cfc4"} strokeWidth="1.3" />
                      <text x={sh.x + 100} y="170" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">{sh.slots}</text>
                      <rect x={sh.x + 36} y="192" width="128" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                      <text x={sh.x + 100} y="210" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">{sh.rep}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: CACHE OUTAGE PLAN */}
              {idx === 3 && (
                <>
                  <rect x="20" y="64" width="140" height="136" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="58" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">App Server</text>
                  <text x="90" y="174" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Redis timed out!</text>

                  {/* Failed wire to Redis */}
                  <path d="M 160 96 L 266 64" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                  {/* Fallback wire through Circuit Breaker to DB */}
                  <path d="M 160 162 L 266 174 L 516 174" stroke="#244019" strokeWidth="2.5" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.5s" path="M 160 162 L 266 174 L 516 174" />
                  </circle>

                  {/* Top: Redis Down */}
                  <rect x="266" y="28" width="184" height="72" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="358" y="58" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Redis Down ✕</text>
                  <text x="358" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">Skip fast (10 ms timeout)</text>

                  {/* Bottom: Circuit Breaker + Rate Limit */}
                  <rect x="266" y="128" width="184" height="96" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="358" y="154" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Circuit Breaker</text>
                  <text x="358" y="173" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">Rate-limit DB calls</text>
                  <rect x="284" y="186" width="148" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="358" y="201" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Serve degraded / stale ✓</text>

                  {/* Right: Protected Postgres */}
                  <rect x="516" y="64" width="144" height="136" rx="15" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="556" y="74" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="588" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Postgres DB</text>
                  <text x="588" y="174" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Protected &amp; alive ✓</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Redis scaling steps">
                {CLUSTER_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Sentinel / breaker</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Promoted / safe</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Cluster shard / DB</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Node failure</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CLUSTER_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT CACHING SETUP (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "products",
    title: "Hot product pages",
    signal: "95% reads, 5% price edits — millions of shoppers",
    winner: "aside" as const,
    winnerTone: "cache" as const,
    winnerLabel: "Cache-Aside + TTL",
    winnerTools: "Redis + Single-Flight Lock",
    why: "Only popular products fill RAM automatically. Update Postgres first, delete the Redis key, and add a 5-min TTL + jitter so prices stay fresh and stampedes never hit DB.",
    watchOut: "Add a single-flight lock on flash-sale SKUs so 500 users missing at once trigger only 1 DB query.",
    asideNote: "Winner! Only hot SKUs cached + fast",
    writeBehindNote: "Overkill for read-heavy pages",
    clusterNote: "Not needed until RAM exceeds ~50 GB",
  },
  {
    id: "sessions",
    title: "User sessions",
    signal: "Fast login checks on every API call — must stay up",
    winner: "sentinel" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Redis + Sentinel",
    winnerTools: "Primary + Replicas + Auto-Failover",
    why: "Session tokens are tiny (<1 KB) and checked on every request. Redis + Sentinel gives sub-millisecond reads, automatic TTL logout, and failover so users stay logged in if a node crashes.",
    watchOut: "Turn on AOF persistence or replicas so a single reboot does not log everyone out at once.",
    asideNote: "Fine, but single box logs everyone out",
    writeBehindNote: "Winner! Sentinel HA + auto TTL expiry",
    clusterNote: "Wait until session RAM outgrows 1 box",
  },
  {
    id: "counters",
    title: "Write-heavy counters",
    signal: "100K likes/views per second — Postgres would choke",
    winner: "behind" as const,
    winnerTone: "lb" as const,
    winnerLabel: "Write-Behind",
    winnerTools: "Redis INCR + Async DB Batch",
    why: "Redis increments counters in RAM in under 1 ms and flushes one batched UPDATE to Postgres every few seconds — slashing database write IOPS by 100×!",
    watchOut: "Never use Write-Behind for bank balances or payments — a crash before flush can lose the last few seconds of counts.",
    asideNote: "Still slams Postgres on every single click",
    writeBehindNote: "Winner! Instant RAM INCR + batched DB flush",
    clusterNote: "Add sharding only if counter keys exceed 1 node",
  },
  {
    id: "bigscale",
    title: "Big scale (100 GB+)",
    signal: "Billions of social feed entries & 500K ops/s",
    winner: "cluster" as const,
    winnerTone: "db" as const,
    winnerLabel: "Redis Cluster",
    winnerTools: "16,384 Hash Slots + Shard Replicas",
    why: "A single Redis machine caps around 64 GB RAM. Redis Cluster spreads 16,384 slots across multiple Primary shards so both RAM and throughput scale horizontally.",
    watchOut: "Use hash tags like {user:42}:feed and {user:42}:profile if you need multi-key commands on the same shard.",
    asideNote: "1 box runs out of RAM & CPU fast",
    writeBehindNote: "Sentinel alone cannot split 100 GB RAM",
    clusterNote: "Winner! Shards RAM & ops across nodes",
  },
] as const;

export function CachingChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "aside",
      label: "Cache-Aside + TTL",
      icon: "/icons/caching/redis-ram.jpg",
      y: 18,
      note: c.asideNote,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "aside",
    },
    {
      key: "middle",
      label: c.winner === "sentinel" ? "Redis + Sentinel (HA)" : "Write-Behind Batch",
      icon: "/icons/caching/ttl-clock.jpg",
      y: 74,
      note: c.writeBehindNote,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "sentinel" || c.winner === "behind",
    },
    {
      key: "cluster",
      label: "Redis Cluster (Sharded)",
      icon: "/icons/caching/stampede.jpg",
      y: 130,
      note: c.clusterNote,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "cluster",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world traffic patterns to the right Redis setup in 5 seconds — and see why the other choices fall short.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Redis caching architectures for ${c.title}`}>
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
              <text x="386" y={lane.y + 21} fontSize="11.5" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="386" y={lane.y + 37} fontSize="9.6" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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
    say: "I put Redis in front of Postgres to serve hot reads in under 1 ms, protect the DB with TTL jitter + single-flight locks, and scale with Sentinel or Cluster.",
    anchor: { x: 148, y: 26 },
  },
  {
    label: "Q1 · Cache-Aside",
    say: "Point at Caching Patterns: Start with Cache-Aside — check Redis first, read Postgres on a miss, then fill Redis with a TTL so only hot keys use RAM.",
    anchor: { x: 506, y: 22 },
  },
  {
    label: "Q2 · Stampede",
    say: "Point at Failures & Fixes: When a hot key expires under heavy load, use a single-flight mutex lock so 1 request rebuilds Redis while the other 499 wait — plus add random TTL jitter.",
    anchor: { x: 506, y: 104 },
  },
  {
    label: "Q3 · Stale data",
    say: "Point at the Patterns wire: Update Postgres FIRST, then delete (invalidate) the Redis key instead of overwriting it, and always keep a short TTL as a safety net.",
    anchor: { x: 278, y: 54 },
  },
  {
    label: "Q4 · Redis down?",
    say: "Point at Redis Scale (HA): Run Sentinel or Cluster replicas for failover. If the whole cache tier dies, trip a circuit breaker + rate limit DB reads so Postgres stays alive.",
    anchor: { x: 506, y: 186 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Why start with Cache-Aside?", a: "Lazy loads only hot keys into RAM and keeps Redis decoupled from Postgres." },
  { tab: 2, q: "Q2 · How do you stop a Cache Stampede?", a: "Single-flight mutex lock (1 DB fetch rebuilds) + random TTL jitter." },
  { tab: 3, q: "Q3 · How do you avoid stale cache data?", a: "Update Postgres first, delete the cache key, and keep a short TTL fallback." },
  { tab: 4, q: "Q4 · What if Redis goes completely down?", a: "Sentinel/Cluster failover first; circuit breaker + rate limits protect Postgres." },
] as const;

const PITCH_30S =
  "I put Redis in front of Postgres using Cache-Aside so hot reads return from RAM in under 1 millisecond. On writes, I update Postgres first and delete the cache key, backed by a short TTL with random jitter so keys never expire together. To protect the database from a cache stampede, I use a single-flight lock so only one request rebuilds an expired hot key. For availability and scale, I use Redis Sentinel for automatic failover or Redis Cluster with 16,384 hash slots once data outgrows one machine — plus circuit breakers if the cache tier ever fails.";

const MEMORY_PILLS = [
  "Cache-Aside = Default Read",
  "Update DB → Delete Key",
  "TTL + Jitter = No Avalanche",
  "Single-Flight = No Stampede",
  "Sentinel = Auto Failover",
  "Cluster = 16,384 Hash Slots",
];

export function CachingInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showPatterns = idx === 0 || idx === 1 || idx === 3;
  const showFailures = idx === 0 || idx === 2;
  const showScale = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect App / API to Caching Patterns, Failures &amp; Fixes, and Redis Scale (HA).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting App API to Caching Patterns, Failures and Fixes, and Redis Scale HA">
          {/* Dynamic PanelLink anchor (5 unique coordinates, cleared 6px from labels) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: App / API Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">App / API</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">Read &amp; Write Layer</text>

          {/* Wires from App / API to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={idx === 3 ? "#a8402f" : showPatterns ? "#7b2541" : "#d6cfc4"} strokeWidth={showPatterns ? "2.4" : "1.5"} strokeDasharray={idx === 3 ? "5 4" : undefined} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showFailures ? "#6b4910" : "#d6cfc4"} strokeWidth={showFailures ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showScale ? "#4f3285" : "#d6cfc4"} strokeWidth={showScale ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showPatterns && idx !== 3 && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showFailures && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showScale && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Stale data fix pill on Branch 1 wire */}
          {idx === 3 && (
            <g>
              <rect x="200" y="34" width="144" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="272" y="49" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">
                Update DB → DEL key ✓
              </text>
            </g>
          )}

          {/* Branch 1: Caching Patterns */}
          <g opacity={showPatterns ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 || idx === 3 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/caching/redis-ram.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#7b2541">1 · Caching Patterns</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">Cache-Aside · Write-Through · Behind</text>
          </g>

          {/* Branch 2: Failures & Fixes */}
          <g opacity={showFailures ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/caching/ttl-clock.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · Failures &amp; Fixes</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">TTL + Jitter · LRU · Single-Flight Lock</text>
          </g>

          {/* Branch 3: Redis Scale (HA) */}
          <g opacity={showScale ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/caching/stampede.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Redis Scale (HA)</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">Sentinel · 16,384 Slots · Breaker</text>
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
          <span>Ask: read-heavy, write-heavy, or 100 GB+ RAM?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick</small>
          <span>Cache-Aside default · Write-Behind for counters.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Safeguard</small>
          <span>Add TTL jitter, single-flight lock, Sentinel/Cluster.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Use Cache-Aside with TTL jitter and a single-flight lock, update Postgres before deleting the key, and add a circuit breaker if Redis goes down.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Put everything in one Redis box with no TTL — it is super fast so we do not need Postgres or failover.&rdquo;
        </div>
      </div>
    </div>
  );
}
