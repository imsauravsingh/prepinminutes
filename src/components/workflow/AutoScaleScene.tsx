"use client";

/*
 * Bespoke white-stage visual scenes for Auto Scaling & Elasticity:
 *   1. AutoScalePillarsScene   (Step 1, moments: 3) — 3 pillars + dynamic At a glance 4-pointer card
 *   2. AutoScaleFormulaScene   (Step 2, moments: 4) — Fixed vs Elastic, Formula, Right Metric, Scheduled vs Reactive
 *   3. AutoScaleLagScene       (Step 3, moments: 4) — 210s Lag, Headroom 50%, Flapping Thrash, Scale In Slowly
 *   4. AutoScaleLimitsScene    (Step 4, moments: 4) — DB Pool Ceiling, Pooler Fix, Graceful Drain, Pod vs Node Scale
 *   5. AutoScaleChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning pattern
 *   6. AutoScaleInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./AutoScaleScene.module.css";

/* ============================================================================
 * 1. STEP 1 — AUTO SCALING PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const AUTOSCALE_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Elastic vs Fixed",
    icon: "/icons/autoscaling/pod-rack.jpg",
    badge: "1 of 3",
    meta: "Match pod count to live demand instead of paying for 24/7 peak capacity",
    heading: "Elastic vs Fixed — At a glance",
    tag: "73% Cost Savings",
    pointers: [
      { label: "Everyday analogy", text: "Supermarket checkout lanes: open 4 lanes at 2 AM, 20 lanes at 6 PM rush." },
      { label: "Fixed fleet waste", text: "20 boxes all day = 480 instance-hours, sitting 80% idle overnight." },
      { label: "Elastic fleet win", text: "Scale 4 → 20 → 4 with traffic = 128 instance-hours (73% less compute bill)." },
      { label: "Stateless rule", text: "Keep sessions in Redis and files in Amazon S3 (cloud object storage) so any pod can start or stop safely." },
    ],
    pro: "Cuts cloud bills by ~70% while keeping latency flat during evening peaks.",
    con: "Stateful pods with local disk or in-memory sessions cannot scale cleanly.",
  },
  {
    id: "warn" as const,
    title: "2 · Formula & Lag",
    icon: "/icons/autoscaling/cpu-thermo.jpg",
    badge: "2 of 3",
    meta: "Right metric + target formula, 210 s boot lag, 50% headroom, and anti-flapping",
    heading: "Formula & Lag — At a glance",
    tag: "210 s Lag · 50% Headroom",
    pointers: [
      { label: "Desired formula", text: "desired = ceil (round up) of (current × metric / target) with a ±10% deadband." },
      { label: "Best signals", text: "Scale Application Programming Interfaces (APIs) on Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS), workers on queue backlog — avoid Random Access Memory (RAM) or latency." },
      { label: "Scale-up lag", text: "60-second window + 15-second evaluation + 90-second boot + 45-second warm-up = 210 seconds before pods help." },
      { label: "Stop flapping", text: "Target 50% headroom for spikes, scale out fast, and wait 5 minutes to scale in." },
    ],
    pro: "Absorbs sudden bursts with zero dropped requests and zero pod-count thrashing.",
    con: "Scaling on Random Access Memory (RAM) or setting an 85% Central Processing Unit (CPU) target causes outages before new pods boot.",
  },
  {
    id: "db" as const,
    title: "3 · Limits & Safety",
    icon: "/icons/autoscaling/warmup-clock.jpg",
    badge: "3 of 3",
    meta: "Protect Database (DB) connection caps, drain pods gracefully, and plan node vs pod scale",
    heading: "Limits & Safety — At a glance",
    tag: "Database Cap · Drain · Nodes",
    pointers: [
      { label: "Database pool ceiling", text: "20 pods × 10 connections = 200 > 150 Database (DB) cap — unlimited scale crashes Postgres!" },
      { label: "Pooler fix", text: "Cap maximum (max) replicas at 14, trim pool to 7, or add PgBouncer to multiplex 300+." },
      { label: "Graceful drain", text: "Stop new traffic → finish in-flight requests → acknowledge (ack) & exit (zero HTTP 502 Bad Gateway errors)." },
      { label: "Pod vs Node", text: "Pods boot in ~20 seconds if node room exists; new Virtual Machines (VMs) take 2–4 minutes without warm buffer." },
    ],
    pro: "Prevents autoscaling from flooding (DDoS) your own database or dropping live checkouts.",
    con: "Forgetting maximum-replica (max) caps turns a traffic spike into a self-inflicted Database (DB) outage.",
  },
] as const;

export function AutoScalePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), AUTOSCALE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = AUTOSCALE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Auto scaling automatically adds and removes stateless pods to match live demand — master the 3 pillars: elasticity, formula &amp; lag, and safety limits!
        </span>
      </div>

      <div className={s.grid3}>
        {AUTOSCALE_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — ELASTICITY, FORMULA & METRICS (moments: 4)
 * ========================================================================== */

const FORMULA_STEPS = [
  {
    pill: "1 · Fixed vs Elastic",
    state: "480 vs 128 instance-hours",
    tone: "ok" as const,
    note: "Fixed fleet pays for 20 boxes × 24 hours = 480 instance-hours even when 3 AM traffic needs only 4. Elastic scaling follows demand and uses 128 instance-hours — 73% less compute!",
    anchor: { x: 500, y: 36 },
  },
  {
    pill: "2 · Desired Formula",
    state: "ceil(10 × 90 / 60) = 15",
    tone: "info" as const,
    note: "Kubernetes Horizontal Pod Autoscaler (HPA) runs desired = ceil (round up) of (current × metric / target). At 90% Central Processing Unit (CPU, processor usage) with a 60% target, 10 pods scale to 15. At 63% (ratio 1.05, inside ±10% tolerance), it holds at 10!",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "3 · Pick Right Metric",
    state: "RPS / Backlog = 12",
    tone: "warn" as const,
    note: "Scale Application Programming Interfaces (APIs) on Requests Per Second (RPS: 6,000 / 500 = 12 pods) or Central Processing Unit (CPU, processor usage), and workers on queue backlog (1,200 / 100 = 12). Avoid Random Access Memory (RAM — stays high after Garbage Collection) and Latency (slow Database makes more pods worse)!",
    anchor: { x: 186, y: 26 },
  },
  {
    pill: "4 · Scheduled vs Reactive",
    state: "Pre-warm + HPA net",
    tone: "db" as const,
    note: "Known event like an 8 PM flash sale? Schedule a pre-warm at 19:50 so 20 pods are already hot. Keep reactive Horizontal Pod Autoscaler (HPA) on top to catch unexpected traffic surges.",
    anchor: { x: 340, y: 34 },
  },
];

export function AutoScaleFormulaScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FORMULA_STEPS.length - 1);
  const step = FORMULA_STEPS[idx];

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
          Calculate exact pod counts with the Horizontal Pod Autoscaler (HPA) formula, pick leading signals (Requests Per Second or queue backlog), and pair scheduled pre-warming with reactive scaling.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Elasticity, Horizontal Pod Autoscaler (HPA) Formula &amp; Signals</span>
            <span className={s.stageBadge} data-tone="client">Math &amp; Metrics</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Fixed vs elastic fleet cost, HPA desired replica formula, right scaling metrics, and scheduled vs reactive scaling">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: FIXED VS ELASTIC */}
              {idx === 0 && (
                <>
                  {/* Left: Fixed fleet */}
                  <rect x="20" y="38" width="298" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="40" y="64" fontSize="12" fontWeight="800" fill="#7c271b">Fixed Fleet (Always Peak)</text>
                  <rect x="40" y="78" width="258" height="92" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  {/* Fixed ceiling line */}
                  <line x1="52" y1="96" x2="286" y2="96" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" />
                  <text x="282" y="91" textAnchor="end" fontSize="8.8" fontWeight="800" fill="#a8402f">20 pods × 24h</text>
                  {/* Traffic wave below */}
                  <path d="M 52 156 Q 110 154, 150 132 T 236 102 T 286 150" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <text x="168" y="132" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">Idle waste (73%)</text>
                  <rect x="40" y="182" width="258" height="36" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="169" y="204" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">480 instance-hours / day</text>

                  {/* Connector wire */}
                  <path d="M 318 136 L 362 136" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 318 136 L 362 136" />
                  </circle>

                  {/* Right: Elastic fleet */}
                  <rect x="362" y="38" width="298" height="196" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="382" y="64" fontSize="12" fontWeight="800" fill="#244019">Elastic Fleet (Auto Scaled)</text>
                  <rect x="382" y="78" width="258" height="92" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  {/* Stepped elastic capacity hugging wave */}
                  <path d="M 394 150 L 452 150 L 452 126 L 516 126 L 516 96 L 594 96 L 594 142 L 628 142" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 394 156 Q 452 154, 492 132 T 578 102 T 628 150" stroke="#1e3568" strokeWidth="2" strokeDasharray="3 3" fill="none" />
                  <text x="511" y="160" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Hugs live demand (4 → 20 pods)</text>
                  <rect x="382" y="182" width="258" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="511" y="204" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">128 instance-hours / day · 73% less ✓</text>
                </>
              )}

              {/* STEP 2: DESIRED FORMULA */}
              {idx === 1 && (
                <>
                  {/* Top formula banner */}
                  <rect x="110" y="26" width="460" height="54" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="49" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    desired = ceil (round up) of ( current × metric / target )
                  </text>
                  <text x="340" y="68" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    ±10% tolerance deadband (0.90 to 1.10) ignores tiny jitter
                  </text>

                  {/* Wires down to 2 examples */}
                  <path d="M 240 80 L 180 116" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 440 80 L 500 116" stroke="#6b4910" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 240 80 L 180 116" />
                  </circle>
                  <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 440 80 L 500 116" />
                  </circle>

                  {/* Left card: Scale Out */}
                  <rect x="24" y="116" width="302" height="126" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/autoscaling/pod-rack.jpg" x="38" y="132" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="108" y="144" fontSize="11.8" fontWeight="800" fill="#244019">Real Spike → Scale Out!</text>
                  <text x="108" y="164" fontSize="10.2" fontWeight="700" fill="#2a2622">10 pods · CPU 90% · Target 60%</text>
                  <text x="108" y="182" fontSize="10.2" fontWeight="800" fill="#1e3568">ceil(10 × 90 / 60) = 15 pods</text>
                  <rect x="40" y="200" width="270" height="28" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="175" y="218" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Ratio 1.50 &gt; 1.10 → Add +5 pods ✓
                  </text>

                  {/* Right card: Tolerance Hold */}
                  <rect x="354" y="116" width="302" height="126" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/cpu-thermo.jpg" x="368" y="132" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
                  <text x="438" y="144" fontSize="11.8" fontWeight="800" fill="#6b4910">Tiny Blip → Hold Steady</text>
                  <text x="438" y="164" fontSize="10.2" fontWeight="700" fill="#2a2622">10 pods · CPU 63% · Target 60%</text>
                  <text x="438" y="182" fontSize="10.2" fontWeight="800" fill="#6b4910">63 / 60 = 1.05 (within ±10%)</text>
                  <rect x="370" y="200" width="270" height="28" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="505" y="218" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Inside deadband → Keep 10 pods (no churn)
                  </text>
                </>
              )}

              {/* STEP 3: PICK RIGHT METRIC */}
              {idx === 2 && (
                <>
                  {/* Left: Good leading signals */}
                  <rect x="20" y="28" width="312" height="214" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="40" y="54" fontSize="12" fontWeight="800" fill="#244019">✓ Scale on Leading Signals</text>

                  <rect x="36" y="68" width="280" height="72" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="50" y="90" fontSize="10.5" fontWeight="800" fill="#1e3568">1. API Requests Per Second (RPS)</text>
                  <text x="50" y="108" fontSize="9.6" fontWeight="700" fill="#4f473f">6,000 RPS ÷ 500 per pod = 12 pods</text>
                  <text x="50" y="126" fontSize="9.2" fontWeight="800" fill="#244019">Linear, instant demand signal ✓</text>

                  <rect x="36" y="152" width="280" height="74" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="50" y="174" fontSize="10.8" fontWeight="800" fill="#4f3285">2. Queue Backlog (SQS / Kafka)</text>
                  <text x="50" y="192" fontSize="9.6" fontWeight="700" fill="#4f473f">1,200 jobs ÷ 100 per worker = 12 workers</text>
                  <text x="50" y="210" fontSize="9.2" fontWeight="800" fill="#244019">Scales async workers cleanly ✓</text>

                  {/* Right: Bad lagging / trap signals */}
                  <rect x="348" y="28" width="312" height="214" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="368" y="54" fontSize="12" fontWeight="800" fill="#7c271b">✕ Avoid These Trap Metrics</text>

                  <rect x="364" y="68" width="280" height="72" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="378" y="90" fontSize="10.5" fontWeight="800" fill="#7c271b">✕ Random Access Memory (RAM %)</text>
                  <text x="378" y="108" fontSize="9.6" fontWeight="700" fill="#4f473f">Java/Go holds heap even when traffic drops</text>
                  <text x="378" y="126" fontSize="9.2" fontWeight="800" fill="#a8402f">Fleet scales up and never scales back in!</text>

                  <rect x="364" y="152" width="280" height="74" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="378" y="174" fontSize="10.4" fontWeight="800" fill="#7c271b">✕ Downstream Latency (99th percentile)</text>
                  <text x="378" y="192" fontSize="9.6" fontWeight="700" fill="#4f473f">If Database is slow, latency spikes</text>
                  <text x="378" y="210" fontSize="9.2" fontWeight="800" fill="#a8402f">More pods slam the slow Database harder!</text>
                </>
              )}

              {/* STEP 4: SCHEDULED VS REACTIVE */}
              {idx === 3 && (
                <>
                  {/* Left: Scheduled Pre-Warm */}
                  <rect x="20" y="36" width="176" height="176" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/warmup-clock.jpg" x="76" y="48" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="108" y="130" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Scheduled</text>
                  <text x="108" y="148" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">19:50 pre-warm</text>
                  <rect x="36" y="162" width="144" height="32" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="108" y="181" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">4 → 20 pods ready</text>

                  {/* Wires */}
                  <path d="M 196 124 L 254 124" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 426 124 L 484 124" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 196 124 L 254 124" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 426 124 L 484 124" />
                  </circle>

                  {/* Center: 20:00 Flash Sale */}
                  <rect x="254" y="36" width="172" height="176" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/autoscaling/pod-rack.jpg" x="308" y="48" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="130" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">20:00 Flash Sale</text>
                  <text x="340" y="148" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">10× instant traffic</text>
                  <rect x="270" y="162" width="140" height="32" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="181" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">0 s boot wait! ✓</text>

                  {/* Right: Reactive Safety Net */}
                  <rect x="484" y="36" width="176" height="176" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/cpu-thermo.jpg" x="540" y="48" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="572" y="130" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Reactive HPA</text>
                  <text x="572" y="148" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Catches extra surge</text>
                  <rect x="500" y="162" width="144" height="32" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="572" y="181" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">20 → 26 if viral ✓</text>

                  {/* Bottom summary pill */}
                  <rect x="130" y="226" width="420" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="241" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Best combo: Scheduled pre-warm for known peaks + Reactive HPA for surprises
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Auto scaling formula steps">
                {FORMULA_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Elastic / good signal</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Horizontal Pod Autoscaler (HPA)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Tolerance hold</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Waste / trap metric</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {FORMULA_STEPS.map((st, i) => (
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
 * 3. STEP 3 — SCALE-UP LAG, HEADROOM & FLAPPING (moments: 4)
 * ========================================================================== */

const LAG_STEPS = [
  {
    pill: "1 · 210 s Scale-Up Lag",
    state: "60+15+90+45 = 210 s",
    tone: "warn" as const,
    note: "New pods are never instant: 60-second metric window + 15-second Horizontal Pod Autoscaler (HPA) evaluation + 90-second image pull & boot + 45-second Java Virtual Machine (JVM) & cache warm-up = 210 seconds before new capacity serves a single request!",
    anchor: { x: 340, y: 26 },
  },
  {
    pill: "2 · Headroom (50%)",
    state: "16,800 lost vs 0 lost",
    tone: "ok" as const,
    note: "At a 60% Central Processing Unit (CPU, processor usage) target, a sudden 2× burst hits 100% and drops 16,800 requests during the 210-second boot lag. Keeping 50% headroom lets current pods absorb the spike with 0 lost!",
    anchor: { x: 500, y: 34 },
  },
  {
    pill: "3 · Flapping Thrash",
    state: "700/500 · 12 ↔ 9 pods",
    tone: "bad" as const,
    note: "Without stabilization, 12 pods cool Central Processing Unit (CPU) load to 500% total (42%/pod) → Horizontal Pod Autoscaler (HPA) kills 3 pods → 9 pods jump back to 700% (78%/pod) → HPA adds 3 pods. Endless 12 ↔ 9 thrashing!",
    anchor: { x: 340, y: 30 },
  },
  {
    pill: "4 · Scale In Slowly",
    state: "5 min · min 4, max 14",
    tone: "info" as const,
    note: "Fix flapping with asymmetric scaling: scale OUT immediately on spikes, but require a 5-minute stabilization window before scaling IN — always bounded by minimum (min) 4 and maximum (max) 14 pods.",
    anchor: { x: 500, y: 36 },
  },
];

export function AutoScaleLagScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LAG_STEPS.length - 1);
  const step = LAG_STEPS[idx];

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
          See why a 210-second boot lag breaks tight Central Processing Unit (CPU, processor usage) targets, how 50% headroom prevents 16,800 dropped requests, and how a 5-minute cooldown stops pod flapping.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Scale-Up Lag, Headroom &amp; Stability</span>
            <span className={s.stageBadge} data-tone="warn">210 s · 50% · 5 min</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="210 second scale-up lag breakdown, 50% headroom vs 60% target request loss, flapping oscillation, and 5 minute scale-in stabilization">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: 210s SCALE-UP LAG BAR */}
              {idx === 0 && (
                <>
                  <rect x="20" y="28" width="640" height="214" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/warmup-clock.jpg" x="36" y="42" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="64" fontSize="12.5" fontWeight="800" fill="#6b4910">
                    Why Reactive Scaling Is Never Instant: 210 Seconds Total Lag
                  </text>
                  <text x="102" y="84" fontSize="10" fontWeight="700" fill="#4f473f">
                    Existing pods must survive 3.5 full minutes before new pods serve live traffic!
                  </text>

                  {/* Timeline track wire + animated progress dot BEFORE bars */}
                  <path d="M 44 134 L 636 134" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="-0.4s" path="M 44 134 L 636 134" />
                  </circle>

                  {/* 4 proportional segments summing to 592px (60 + 15 + 90 + 45 = 210s) */}
                  <rect x="44" y="114" width="168" height="40" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="128" y="132" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">60 s Metric</text>
                  <text x="128" y="146" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Avg scrape window</text>

                  <rect x="218" y="114" width="66" height="40" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="251" y="132" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">15 s</text>
                  <text x="251" y="146" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">HPA eval</text>

                  <rect x="290" y="114" width="218" height="40" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="399" y="132" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">90 s Pull &amp; Boot</text>
                  <text x="399" y="146" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Container start + OS</text>

                  <rect x="514" y="114" width="122" height="40" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="575" y="132" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">45 s Warm-up</text>
                  <text x="575" y="146" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">JIT + conn pool</text>

                  {/* Total bar */}
                  <rect x="136" y="182" width="408" height="36" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="204" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                    60 s + 15 s + 90 s + 45 s = 210 s (3.5 min blind window!)
                  </text>
                </>
              )}

              {/* STEP 2: HEADROOM (50%) VS 60% */}
              {idx === 1 && (
                <>
                  {/* Left: 60% target = 16,800 lost */}
                  <rect x="20" y="36" width="302" height="198" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="40" y="62" fontSize="12" fontWeight="800" fill="#7c271b">60% Target (Too Tight!)</text>
                  <text x="40" y="80" fontSize="9.6" fontWeight="700" fill="#a8402f">2× spike hits 120% load → clips at 100%</text>

                  <rect x="40" y="96" width="262" height="72" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <rect x="52" y="108" width="238" height="22" rx="6" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="171" y="123" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">Overflow: 80 req/s dropped × 210 s</text>
                  <rect x="52" y="138" width="238" height="20" rx="6" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="171" y="152" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6b4910">Existing pods pinned at 100% CPU</text>

                  <rect x="40" y="182" width="262" height="36" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="171" y="204" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#a8402f">
                    16,800 requests lost! ✕
                  </text>

                  {/* Connector wire */}
                  <path d="M 322 136 L 358 136" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 322 136 L 358 136" />
                  </circle>

                  {/* Right: 50% Headroom = 0 lost */}
                  <rect x="358" y="36" width="302" height="198" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="378" y="62" fontSize="12" fontWeight="800" fill="#244019">50% Headroom Target ✓</text>
                  <text x="378" y="80" fontSize="9.6" fontWeight="700" fill="#244019">2× spike lands at 100% — zero overflow!</text>

                  <rect x="378" y="96" width="262" height="72" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <rect x="390" y="108" width="120" height="46" rx="7" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="450" y="129" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">50% Normal</text>
                  <text x="450" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Steady load</text>

                  <rect x="516" y="108" width="112" height="46" rx="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="572" y="129" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">50% Buffer</text>
                  <text x="572" y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Absorbs 210 s!</text>

                  <rect x="378" y="182" width="262" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="509" y="204" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">
                    0 requests lost while pods boot ✓
                  </text>
                </>
              )}

              {/* STEP 3: FLAPPING THRASH */}
              {idx === 2 && (
                <>
                  <rect x="20" y="32" width="640" height="206" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="40" y="58" fontSize="12.2" fontWeight="800" fill="#7c271b">
                    Flapping Thrash: 700% / 500% Total CPU Oscillates 12 ↔ 9 Pods
                  </text>

                  {/* Ping-pong wires between 9 pods and 12 pods */}
                  <path d="M 226 116 L 454 116" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <path d="M 454 166 L 226 166" stroke="#6b4910" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />

                  <circle r="4.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 226 116 L 454 116" />
                  </circle>
                  <circle r="4.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.0s" path="M 454 166 L 226 166" />
                  </circle>

                  {/* Left box: 9 Pods Hot */}
                  <rect x="40" y="76" width="186" height="122" rx="14" fill="#fff" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="133" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">9 Pods Running</text>
                  <text x="133" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">700% total CPU</text>
                  <text x="133" y="144" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">78% / pod (&gt;60%)</text>
                  <rect x="56" y="158" width="154" height="26" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="133" y="175" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">Scale OUT → 12 pods</text>

                  {/* Right box: 12 Pods Cool */}
                  <rect x="454" y="76" width="186" height="122" rx="14" fill="#fff" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="547" y="102" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">12 Pods Running</text>
                  <text x="547" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">500% total CPU</text>
                  <text x="547" y="144" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">42% / pod (&lt;60%)</text>
                  <rect x="470" y="158" width="154" height="26" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="547" y="175" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Scale IN → 9 pods</text>

                  {/* Center status pills painted AFTER animateMotion */}
                  <rect x="266" y="96" width="148" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="110" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Minute 1: +3 pods</text>
                  <rect x="266" y="168" width="148" height="22" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="182" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Minute 2: −3 pods</text>

                  <text x="340" y="222" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">
                    Result: Constant cold starts, cache misses, and dropped connections!
                  </text>
                </>
              )}

              {/* STEP 4: SCALE IN SLOWLY */}
              {idx === 3 && (
                <>
                  {/* Left: Fast Scale-Out */}
                  <rect x="20" y="38" width="298" height="196" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/cpu-thermo.jpg" x="36" y="54" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="74" fontSize="12" fontWeight="800" fill="#1e3568">Scale OUT Fast</text>
                  <text x="102" y="92" fontSize="9.6" fontWeight="700" fill="#4f473f">0 s cooldown on spikes</text>
                  <rect x="38" y="122" width="262" height="44" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="169" y="141" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Double pods if needed</text>
                  <text x="169" y="157" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Protects latency immediately</text>
                  <rect x="38" y="180" width="262" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="169" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Hard cap: maximum (max) 14 pods ✓
                  </text>

                  {/* Connector */}
                  <path d="M 318 136 L 362 136" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.5s" path="M 318 136 L 362 136" />
                  </circle>

                  {/* Right: Slow Scale-In */}
                  <rect x="362" y="38" width="298" height="196" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/autoscaling/warmup-clock.jpg" x="378" y="54" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                  <text x="444" y="74" fontSize="12" fontWeight="800" fill="#244019">Scale IN Slowly</text>
                  <text x="444" y="92" fontSize="9.6" fontWeight="700" fill="#244019">5 min stabilization window</text>
                  <rect x="380" y="122" width="262" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="511" y="141" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Wait 5 min · Step −10% / min</text>
                  <text x="511" y="157" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Holds highest recommendation in window</text>
                  <rect x="380" y="180" width="262" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="511" y="202" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    Safe floor: minimum 4 pods (High Availability) ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Scale-up lag and stability steps">
                {LAG_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />210 s boot lag</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />50% headroom / stable</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Dropped / flapping</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Fast scale-out</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LAG_STEPS.map((st, i) => (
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
 * 4. STEP 4 — LIMITS, DB CAPS, DRAIN & NODE SCALE (moments: 4)
 * ========================================================================== */

const LIMITS_STEPS = [
  {
    pill: "1 · DB Pool Ceiling",
    state: "20 × 10 = 200 > 150",
    tone: "bad" as const,
    note: "Each app pod opens 10 Postgres Database (DB) connections. If Horizontal Pod Autoscaler (HPA) scales to 20 pods, 20 × 10 = 200 connections — smashing past the 150 Database cap and causing connection-refused errors!",
    anchor: { x: 588, y: 46 },
  },
  {
    pill: "2 · Pooler Fix",
    state: "Max 14 · Pool 7 · Pooler 29",
    tone: "ok" as const,
    note: "Three clean fixes: (1) Cap Horizontal Pod Autoscaler (HPA) at maximum (max) 14 pods (140 connections), (2) Shrink app pool to 7 (20 × 7 = 140 connections), or (3) Add PgBouncer (300 client slots → 29 pods multiplexed safely)!",
    anchor: { x: 340, y: 40 },
  },
  {
    pill: "3 · Graceful Drain",
    state: "Stop → Finish → Ack",
    tone: "info" as const,
    note: "Never kill a busy pod mid-checkout! On scale-in: 1. Mark pod NotReady so the Load Balancer (LB) stops new traffic, 2. Wait for in-flight requests to finish, 3. Acknowledge (ack) & exit cleanly with zero HTTP 502 Bad Gateway errors.",
    anchor: { x: 340, y: 36 },
  },
  {
    pill: "4 · Pod vs Node Scale",
    state: "HPA 20s · CA 3 min",
    tone: "db" as const,
    note: "Horizontal Pod Autoscaler (HPA) starts new pods in ~20 seconds if worker nodes have free room. Once nodes fill up, Cluster Autoscaler (CA) must boot a new cloud Virtual Machine (VM, ~3 minutes) — keep warm buffer nodes for fast bursts!",
    anchor: { x: 500, y: 36 },
  },
];

export function AutoScaleLimitsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LIMITS_STEPS.length - 1);
  const step = LIMITS_STEPS[idx];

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
          Prevent autoscaling from overwhelming Postgres Database (DB) connection limits, drain pods cleanly on scale-in, and coordinate pod scaling with underlying Virtual Machine (VM) node capacity.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Database (DB) Limits, Graceful Drain &amp; Node Scaling</span>
            <span className={s.stageBadge} data-tone="db">Production Guardrails</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Database connection pool ceiling, PgBouncer pooler fix, graceful pod drain steps, and pod vs node scaling">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: DB POOL CEILING */}
              {idx === 0 && (
                <>
                  {/* Left: 20 App Pods */}
                  <rect x="22" y="48" width="180" height="162" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/pod-rack.jpg" x="78" y="60" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="112" y="146" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">20 App Pods</text>
                  <text x="112" y="166" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">10 DB connections each</text>
                  <rect x="40" y="178" width="144" height="22" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="112" y="192" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">20 × 10 = 200 connections</text>

                  {/* Wire into Postgres */}
                  <path d="M 202 128 L 498 128" stroke="#a8402f" strokeWidth="2.8" fill="none" />
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 202 128 L 498 128" />
                  </circle>
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.0s" path="M 202 128 L 498 128" />
                  </circle>

                  {/* Center warning pill painted AFTER animateMotion */}
                  <rect x="242" y="98" width="216" height="32" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="350" y="118" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                    200 requested &gt; 150 Database cap!
                  </text>

                  {/* Right: Postgres Overload */}
                  <rect x="498" y="48" width="160" height="162" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/acid/ledger.jpg" x="546" y="60" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="578" y="144" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7c271b">Postgres Database</text>
                  <text x="578" y="164" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">max connections = 150</text>
                  <rect x="514" y="178" width="128" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="578" y="192" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">FATAL: too many! ✕</text>
                </>
              )}

              {/* STEP 2: POOLER FIX (3 OPTIONS) */}
              {idx === 1 && (
                <>
                  {/* Left: App Pods */}
                  <rect x="18" y="42" width="152" height="176" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/pod-rack.jpg" x="62" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="94" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">App Fleet</text>
                  <text x="94" y="158" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Bounded safely</text>
                  <rect x="34" y="172" width="120" height="32" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="94" y="191" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">Up to 29 pods ✓</text>

                  {/* Wires */}
                  <path d="M 170 130 L 224 130" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 456 130 L 510 130" stroke="#4f3285" strokeWidth="2.4" fill="none" />

                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 170 130 L 224 130" />
                  </circle>
                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 456 130 L 510 130" />
                  </circle>

                  {/* Center: 3 Safe Fixes */}
                  <rect x="224" y="42" width="232" height="176" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="66" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">3 Ways to Respect Database Cap</text>

                  <rect x="238" y="78" width="204" height="38" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="95" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">1. Cap HPA maximum = 14 pods</text>
                  <text x="340" y="110" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">14 × 10 = 140 ≤ 150 connections</text>

                  <rect x="238" y="122" width="204" height="38" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="139" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">2. Trim app pool to 7</text>
                  <text x="340" y="154" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">20 × 7 = 140 ≤ 150 connections</text>

                  <rect x="238" y="166" width="204" height="40" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="340" y="183" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">3. Add PgBouncer Pooler</text>
                  <text x="340" y="198" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f3285">300 client slots → 29 pods ✓</text>

                  {/* Right: Calm Postgres */}
                  <rect x="510" y="42" width="152" height="176" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <image href="/icons/acid/ledger.jpg" x="554" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="586" y="138" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Postgres Database</text>
                  <text x="586" y="158" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">140 / 150 connections ✓</text>
                  <rect x="526" y="172" width="120" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="586" y="191" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Calm &amp; healthy</text>
                </>
              )}

              {/* STEP 3: GRACEFUL DRAIN */}
              {idx === 2 && (
                <>
                  {/* Connecting line across 3 drain stages */}
                  <path d="M 196 124 L 250 124" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 430 124 L 484 124" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 196 124 L 250 124" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 430 124 L 484 124" />
                  </circle>

                  {/* Stage 1: Stop New */}
                  <rect x="20" y="38" width="176" height="172" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="108" y="66" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">1 · Stop New</text>
                  <image href="/icons/storage/server-node.jpg" x="78" y="76" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="108" y="156" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Readiness → False</text>
                  <rect x="34" y="168" width="148" height="28" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="108" y="185" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Load Balancer removes pod</text>

                  {/* Stage 2: Finish In-Flight */}
                  <rect x="250" y="38" width="180" height="172" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <text x="340" y="66" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">2 · Finish In-Flight</text>
                  <image href="/icons/autoscaling/warmup-clock.jpg" x="310" y="76" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">SIGTERM (shutdown signal)</text>
                  <rect x="266" y="168" width="148" height="28" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="340" y="185" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#1e3568">Drain active checkouts</text>

                  {/* Stage 3: Ack & Exit */}
                  <rect x="484" y="38" width="176" height="172" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="572" y="66" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">3 · Acknowledge &amp; Exit</text>
                  <image href="/icons/autoscaling/pod-rack.jpg" x="542" y="76" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="572" y="156" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Close Database pool cleanly</text>
                  <rect x="498" y="168" width="148" height="28" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="572" y="185" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Zero HTTP 502 errors! ✓</text>

                  <rect x="148" y="224" width="384" height="24" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.3" />
                  <text x="340" y="239" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">
                    terminationGracePeriodSeconds (30–60s) gives active calls time to finish
                  </text>
                </>
              )}

              {/* STEP 4: POD VS NODE SCALE */}
              {idx === 3 && (
                <>
                  {/* Left: Pod Scale (HPA) */}
                  <rect x="20" y="38" width="298" height="196" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/autoscaling/pod-rack.jpg" x="36" y="52" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="74" fontSize="12" fontWeight="800" fill="#244019">Pod Scale (HPA)</text>
                  <text x="102" y="92" fontSize="9.6" fontWeight="700" fill="#244019">Fast: ~15–30 seconds</text>
                  <rect x="38" y="122" width="262" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="169" y="141" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Schedules onto free node room</text>
                  <text x="169" y="157" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Uses existing Virtual Machine room</text>
                  <rect x="38" y="180" width="262" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="169" y="202" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Works fast until nodes are full!
                  </text>

                  {/* Connector */}
                  <path d="M 318 136 L 362 136" stroke="#4f3285" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.5s" path="M 318 136 L 362 136" />
                  </circle>

                  {/* Right: Node Scale (Cluster Autoscaler) */}
                  <rect x="362" y="38" width="298" height="196" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="378" y="52" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="444" y="74" fontSize="11.2" fontWeight="800" fill="#4f3285">Node Scale (Cluster Autoscaler)</text>
                  <text x="444" y="92" fontSize="9.6" fontWeight="700" fill="#4f3285">Slower: ~2–4 minutes</text>
                  <rect x="380" y="122" width="262" height="44" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="511" y="141" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Triggered by Pending pods</text>
                  <text x="511" y="157" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4f473f">Provisions new Virtual Machine + joins</text>
                  <rect x="380" y="180" width="262" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="511" y="202" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    Tip: Keep warm buffer nodes ready ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Auto scaling limits and safety steps">
                {LIMITS_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={`${s.pill} ${s.pillCompact}`}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Database pool overflow</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Pooler / clean exit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Graceful drain</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Node autoscaler</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LIMITS_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT AUTO SCALING PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "flashsale",
    title: "1 · Flash sale (20:00)",
    signal: "Known 10× checkout surge the exact second the sale opens",
    winner: "scheduled" as const,
    winnerTone: "db" as const,
    winnerLabel: "Scheduled Pre-Warm",
    winnerTools: "19:50 Pre-Scale + Reactive Horizontal Pod Autoscaler",
    why: "A 210-second boot lag would drop thousands of shoppers at 20:00:01. Schedule a pre-warm at 19:50 so 20 warm pods are already online, with reactive Horizontal Pod Autoscaler (HPA) on top for surprises.",
    watchOut: "Remember to warm Database (DB) caches and keep warm worker nodes ready too — not just pods.",
    lane1Note: "Winner! Warm pods ready before 20:00",
    lane2Note: "Too slow — 210s lag drops early buyers",
    lane3Note: "Pooler helps Database, pods still boot late",
  },
  {
    id: "backlog",
    title: "2 · Order worker backlog",
    signal: "Async order jobs piling up in Amazon SQS / Kafka while Central Processing Unit (CPU) looks low",
    winner: "queue" as const,
    winnerTone: "server" as const,
    winnerLabel: "Queue-Depth Scale",
    winnerTools: "Backlog ÷ Target (Kubernetes Event-driven Autoscaling — KEDA)",
    why: "Workers waiting on external payment Application Programming Interfaces (APIs) have low Central Processing Unit (CPU, processor usage) even when 1,200 orders are stuck in the queue. Scaling on queue depth with Kubernetes Event-driven Autoscaling (KEDA: 1,200 ÷ 100 = 12 workers) drains the backlog smoothly.",
    watchOut: "Use graceful shutdown so a scaled-in worker finishes and acknowledges (acks) its current job instead of re-queueing it.",
    lane1Note: "Order spikes are unpredictable — schedule misses",
    lane2Note: "Winner! Scales directly on backlog count",
    lane3Note: "Database cap matters, but signal must be queue",
  },
  {
    id: "random",
    title: "3 · Random traffic spike",
    signal: "Unplanned viral social post doubles Application Programming Interface (API) traffic in 30 seconds",
    winner: "headroom" as const,
    winnerTone: "warn" as const,
    winnerLabel: "50% Headroom + HPA",
    winnerTools: "50% Target + Fast Out / 5 min In",
    why: "You cannot schedule an unplanned viral spike. Keeping a 50% Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS) headroom target lets existing pods absorb a 2× burst with 0 lost requests while Horizontal Pod Autoscaler (HPA) boots new pods in 210 seconds.",
    watchOut: "Set a 5-minute scale-in stabilization window so traffic dips do not trigger 12 ↔ 9 pod flapping.",
    lane1Note: "Cannot predict random viral moments",
    lane2Note: "Winner! 50% buffer absorbs the 210s boot lag",
    lane3Note: "Still pair with maximum cap to protect Database",
  },
  {
    id: "dbbound",
    title: "4 · DB-bound API",
    signal: "Stateless Application Programming Interface (API) pods scale to 20, but Postgres caps at 150 connections",
    winner: "pooler" as const,
    winnerTone: "client" as const,
    winnerLabel: "Max Cap + Pooler",
    winnerTools: "PgBouncer + maximum 14 / pool 7 Guard",
    why: "20 pods × 10 connections = 200 > 150 Database (DB) cap crashes Postgres. Add PgBouncer to multiplex 300+ app slots onto 150 Database connections, and enforce a Horizontal Pod Autoscaler (HPA) maximum-replica ceiling.",
    watchOut: "Never set Horizontal Pod Autoscaler (HPA) maximum replicas higher than your downstream Database or third-party Application Programming Interface (API) can survive.",
    lane1Note: "Pre-warming 20 pods just crashes Database earlier",
    lane2Note: "Headroom alone does not fix connection overflow",
    lane3Note: "Winner! Pooler + max cap keeps Postgres calm",
  },
] as const;

export function AutoScaleChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "scheduled",
      label: "Scheduled Pre-Warm + HPA",
      icon: "/icons/autoscaling/warmup-clock.jpg",
      y: 18,
      note: c.lane1Note,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "scheduled",
    },
    {
      key: "reactive",
      label: c.winner === "queue" ? "Queue-Depth Scaling (KEDA)" : "50% Headroom + Fast HPA",
      icon: "/icons/autoscaling/cpu-thermo.jpg",
      y: 74,
      note: c.lane2Note,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "queue" || c.winner === "headroom",
    },
    {
      key: "pooler",
      label: "Max Cap + PgBouncer Pooler",
      icon: "/icons/autoscaling/pod-rack.jpg",
      y: 130,
      note: c.lane3Note,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "pooler",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world traffic scenarios to the right auto scaling strategy in 5 seconds — and see why the other options fall short.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing auto scaling patterns for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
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
    say: "I scale stateless pods elastically using leading signals — Requests Per Second (RPS) or queue depth — budget 50% headroom for the 210-second boot lag, stabilize scale-in with a 5-minute window, and cap maximum replicas to protect the Postgres Database.",
    anchor: { x: 96, y: 62 },
  },
  {
    label: "Q1 · Formula & Metric",
    say: "Point at Formula & Metrics: Horizontal Pod Autoscaler (HPA) computes ceil (round up) of (current × metric / target) with a ±10% deadband. Scale Application Programming Interfaces (APIs) on Central Processing Unit (CPU, processor usage) or Requests Per Second (RPS) and workers on queue backlog — never Random Access Memory (RAM) or downstream latency.",
    anchor: { x: 506, y: 18 },
  },
  {
    label: "Q2 · Why Headroom",
    say: "Point at Lag & Headroom: Scale-up takes ~210 seconds (60-second metric + 15-second evaluation + 90-second boot + 45-second warm-up). A 50% target absorbs a 2× burst with 0 lost requests — and pre-warm scheduled sales.",
    anchor: { x: 506, y: 98 },
  },
  {
    label: "Q3 · Stop Flapping",
    say: "Point at the Stability wire: Use asymmetric policies — scale out immediately on spikes, but require a 5-minute stabilization window and gentle step-down before scaling in, bounded by minimum (min) and maximum (max) replicas.",
    anchor: { x: 268, y: 112 },
  },
  {
    label: "Q4 · DB Cap & Drain",
    say: "Point at Limits & Safety: 20 pods × 10 connections = 200 exceeds a 150 Database (DB) cap — so cap maximum replicas or add PgBouncer. On scale-in, fail readiness first so the Load Balancer stops new traffic, finish in-flight calls, acknowledge (ack) jobs, and exit with zero HTTP 502 Bad Gateway errors.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Which metric & formula?", a: "ceil (round up) of (current × metric / target) ±10%; use Requests Per Second (RPS) or Central Processing Unit (CPU) for APIs, queue depth for workers." },
  { tab: 2, q: "Q2 · Why target 50% instead of 80%?", a: "210-second boot lag needs 50% headroom so a 2× burst drops 0 requests while pods start." },
  { tab: 3, q: "Q3 · How do you stop pod flapping?", a: "Fast scale-out, 5-minute scale-in stabilization window, ±10% deadband, minimum (min) and maximum (max) bounds." },
  { tab: 4, q: "Q4 · How do you protect Database & in-flight calls?", a: "Cap maximum replicas + PgBouncer pooler for Database safety; deregister from Load Balancer and drain before exit." },
] as const;

const PITCH_30S =
  "I keep app pods stateless so horizontal autoscaling cuts compute spend by around 70 percent compared to a fixed peak fleet. I scale Application Programming Interfaces (APIs) on Requests Per Second (RPS) or Central Processing Unit (CPU, processor usage) and async workers on queue backlog using ceil — rounding up current times metric over target — with a 10 percent tolerance band, avoiding Random Access Memory (RAM) and downstream latency traps. Because scale-up takes about 210 seconds end-to-end, I target 50 percent headroom for random bursts and schedule pre-warming for known flash sales. Finally, I stop flapping with a 5-minute scale-in window, protect the Postgres Database with a maximum-replica cap or PgBouncer connection pooler, and drain in-flight requests cleanly before terminating any pod.";

const MEMORY_PILLS = [
  "ceil (round up) = current × metric / target",
  "Requests Per Second & Backlog, Not RAM",
  "210 s Boot Lag = 50% Headroom",
  "Fast Out · 5 min Scale-In",
  "Max Cap + PgBouncer = Safe Database",
  "Stop New → Drain → Acknowledge & Exit",
];

export function AutoScaleInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showFormula = idx === 0 || idx === 1;
  const showLag = idx === 0 || idx === 2 || idx === 3;
  const showLimits = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Autoscaler to Formula &amp; Metrics, Lag &amp; Stability, and Database (DB) Cap &amp; Drain.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              className={`${s.pill} ${s.pillCompact}`}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Autoscaler to Formula and Metrics, Lag and Stability, and DB Cap and Drain">
          {/* Flush top-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Autoscaler Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/autoscaling/pod-rack.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Autoscaler</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">HPA · KEDA · CA</text>

          {/* Wires from Autoscaler to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showFormula ? "#1e3568" : "#d6cfc4"} strokeWidth={showFormula ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={idx === 3 ? "#a8402f" : showLag ? "#6b4910" : "#d6cfc4"} strokeWidth={showLag ? "2.4" : "1.5"} strokeDasharray={idx === 3 ? "5 4" : undefined} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showLimits ? "#4f3285" : "#d6cfc4"} strokeWidth={showLimits ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showFormula && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showLag && idx !== 3 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showLimits && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Anti-flapping pill on Branch 2 wire */}
          {idx === 3 && (
            <g>
              <rect x="192" y="114" width="152" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="268" y="129" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                5 min scale-in · min/max ✓
              </text>
            </g>
          )}

          {/* Branch 1: Formula & Metrics */}
          <g opacity={showFormula ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/autoscaling/cpu-thermo.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Formula &amp; Metrics</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">ceil(c×m/t) · RPS / Backlog · Pre-Warm</text>
          </g>

          {/* Branch 2: Lag, Headroom & Flapping */}
          <g opacity={showLag ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 || idx === 3 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/autoscaling/warmup-clock.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · Lag &amp; Stability</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">210 s Boot · 50% Buffer · 5 min Window</text>
          </g>

          {/* Branch 3: Limits, DB Cap & Drain */}
          <g opacity={showLimits ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/acid/ledger.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · DB Cap &amp; Drain</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">Max Cap · PgBouncer · Graceful Exit</text>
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
          <span>Ask: known flash sale, random spike, or queue workers?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Size</small>
          <span>Pick Requests Per Second (RPS) or backlog metric, 50% headroom, and 210-second lag budget.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Safeguard</small>
          <span>Add 5-minute scale-in, Database (DB) maximum cap + pooler, and graceful drain.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Scale stateless pods on Requests Per Second (RPS) or queue depth with 50% headroom for the 210-second boot lag, use a 5-minute scale-in cooldown, cap maximum replicas for the Postgres Database, and drain pods gracefully.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Set Central Processing Unit (CPU) target to 90% with unlimited maximum pods — Kubernetes will add servers instantly whenever traffic jumps.&rdquo;
        </div>
      </div>
    </div>
  );
}
