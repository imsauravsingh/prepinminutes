"use client";

/*
 * Bespoke white-stage visual scenes for Observability (Logs, Metrics & Tracing):
 *   1. ObsPillarsScene   (Step 1, moments: 3) — Metrics (Alert), Traces (Locate), Logs (Explain) + At a glance
 *   2. ObsMetricsScene   (Step 2, moments: 4) — Types (C/G/H), Cardinality Trap, RED & USE, Symptom Alerts
 *   3. ObsTracingScene   (Step 3, moments: 4) — 1,800 ms Waterfall, Bottleneck, Queue traceparent, Head vs Tail
 *   4. ObsLogsScene      (Step 4, moments: 4) — Structured JSON, Scrub Secrets/PII, OpenTelemetry, Hot/Warm/Cold
 *   5. ObsChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning pattern
 *   6. ObsInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s pitch
 */

import { useState } from "react";
import s from "./ObservabilityScene.module.css";

/* ============================================================================
 * 1. STEP 1 — OBSERVABILITY PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const OBS_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Metrics (Alert)",
    icon: "/icons/observability/metrics-dial.jpg",
    badge: "1 of 3",
    meta: "Cheap numbers over time that tell you THAT something is slow or failing",
    heading: "Metrics (Alert) — At a glance",
    tag: "Counters · Gauges · Histograms",
    pointers: [
      { label: "Everyday analogy", text: "A car dashboard speedometer and temperature warning light." },
      { label: "Best question", text: "Is checkout p99 (99th percentile, slowest 1%) latency or error rate burning our SLO (Service Level Objective) right now?" },
      { label: "Why first?", text: "Tiny storage footprint — fast to chart and trigger on-call pages." },
      { label: "Golden rule", text: "Keep labels bounded (route, status) — never put user_id (user identifier) on a metric." },
    ],
    pro: "Tracks millions of requests per second cheaply and fires fast symptom alerts.",
    con: "Aggregated numbers cannot tell you which single order failed or why.",
  },
  {
    id: "warn" as const,
    title: "2 · Traces (Locate)",
    icon: "/icons/observability/trace-waterfall.jpg",
    badge: "2 of 3",
    meta: "One request's timeline across services to pinpoint WHERE the delay sits",
    heading: "Traces (Locate) — At a glance",
    tag: "Spans · traceparent · Sampling",
    pointers: [
      { label: "Everyday analogy", text: "Package tracking scans showing which warehouse held your parcel." },
      { label: "Best question", text: "Which hop inside a 1,800 ms checkout burned 83% of the time?" },
      { label: "How hops link", text: "Pass the W3C (World Wide Web Consortium) traceparent header over HTTP (Hypertext Transfer Protocol) and inside queue messages." },
      { label: "Cost control", text: "Use tail sampling to keep 100% of errors and slow traces, 1% of normal." },
    ],
    pro: "Instantly isolates the exact slow dependency (like bank.authorize at 1,500 ms).",
    con: "Storing 100% of traces at scale is expensive and breaks if a queue drops context.",
  },
  {
    id: "db" as const,
    title: "3 · Logs (Explain)",
    icon: "/icons/observability/log-scroll.jpg",
    badge: "3 of 3",
    meta: "Structured JSON (JavaScript Object Notation) event records that explain WHY that exact hop failed",
    heading: "Logs (Explain) — At a glance",
    tag: "JSON · trace_id · PII Scrubbing",
    pointers: [
      { label: "Everyday analogy", text: "Flight black-box recorder noting exact error codes and retries." },
      { label: "Best question", text: "Why did bank.authorize take 1,500 ms on order o-48213?" },
      { label: "Link to traces", text: "Stamp trace_id (trace identifier) and order_id (order identifier) on every JSON (JavaScript Object Notation) log line for 1-click lookup." },
      { label: "Safety rule", text: "Scrub PII (Personally Identifiable Information) like card numbers, passwords, and tokens before logs leave the collector." },
    ],
    pro: "Captures rich context (1,000 ms timeout + 500 ms retry) for root-cause fixes.",
    con: "Highest byte volume — noisy DEBUG logs blow up storage bills fast.",
  },
] as const;

export function ObsPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), OBS_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = OBS_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          When checkout slows down at 2 AM, use the 3 observability signals in order: Metrics alert you THAT it broke, Traces locate WHERE it stalled, and Logs explain WHY!
        </span>
      </div>

      <div className={s.grid3}>
        {OBS_PILLARS.map((t, i) => {
          const active = idx === i;
          return (
            <button
              key={t.title}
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
 * 2. STEP 2 — METRICS, CARDINALITY & SYMPTOM ALERTS (moments: 4)
 * ========================================================================== */

const METRIC_STEPS = [
  {
    pill: "1 · Types (C / G / H)",
    state: "12 series per histogram",
    tone: "info" as const,
    note: "C / G / H stands for Counter (only goes up, like requests_total), Gauge (goes up and down, like in-flight jobs), and Histogram (sorts latencies into 10 buckets + sum + count = 12 series) so you can compute p99 (99th percentile, slowest 1%) across pods.",
    anchor: { x: 540, y: 40 },
  },
  {
    pill: "2 · Cardinality Trap",
    state: "1,200 vs 10M series!",
    tone: "bad" as const,
    note: "20 routes × 5 statuses = 100 label combos (×12 histogram series = 1,200 series — cheap!). Add user_id (user identifier for 100,000 users) and it explodes to 10,000,000 series, causing Out-of-Memory (OOM) crashes in RAM (Random Access Memory)!",
    anchor: { x: 510, y: 40 },
  },
  {
    pill: "3 · RED & USE",
    state: "Services vs Hosts",
    tone: "ok" as const,
    note: "Use RED on every API (Application Programming Interface) service (Rate, Errors, Duration) to see what users feel. Use USE on infrastructure (Utilization, Saturation, Errors) to inspect CPU (Central Processing Unit), RAM (Random Access Memory), disk, and DB (database) pools.",
    anchor: { x: 184, y: 40 },
  },
  {
    pill: "4 · Symptom Alerts",
    state: "Page p99 · Not CPU 85%",
    tone: "warn" as const,
    note: "Wake on-call engineers on user-facing symptoms like checkout p99 (99th percentile, slowest 1%) SLO (Service Level Objective) burn rate — never on CPU (Central Processing Unit) 85% alone. High CPU with fast p99 is a dashboard clue, not a 3 AM pager emergency.",
    anchor: { x: 500, y: 40 },
  },
];

export function ObsMetricsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), METRIC_STEPS.length - 1);
  const step = METRIC_STEPS[idx];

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
          Master the 3 metric shapes (Counter, Gauge, Histogram), avoid the high-cardinality user_id (user identifier) explosion, apply RED (Rate, Errors, Duration) &amp; USE (Utilization, Saturation, Errors) dashboards, and page only on real user symptoms.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Metrics, Cardinality &amp; Alerting</span>
            <span className={s.stageBadge} data-tone="client">Alert Signal</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Metric types, cardinality explosion, RED and USE frameworks, and symptom alerting">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: TYPES (COUNTER / GAUGE / HISTOGRAM) */}
              {idx === 0 && (
                <>
                  {/* Counter */}
                  <rect x="20" y="40" width="198" height="196" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="119" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Counter (↑ only)</text>
                  <text x="119" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">requests_total</text>
                  <path d="M 44 166 L 82 148 L 122 132 L 164 110 L 194 98" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.4s" path="M 44 166 L 82 148 L 122 132 L 164 110 L 194 98" />
                  </circle>
                  <rect x="38" y="186" width="162" height="32" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="119" y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Use rate() for req/s ✓</text>

                  {/* Gauge */}
                  <rect x="240" y="40" width="198" height="196" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="339" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Gauge (↑↓ now)</text>
                  <text x="339" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">in_flight_requests</text>
                  <path d="M 264 148 L 302 114 L 338 156 L 378 108 L 414 136" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.7s" path="M 264 148 L 302 114 L 338 156 L 378 108 L 414 136" />
                  </circle>
                  <rect x="258" y="186" width="162" height="32" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="339" y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Snapshot: CPU, RAM, queue</text>

                  {/* Histogram */}
                  <rect x="460" y="40" width="200" height="196" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="560" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Histogram (p99)</text>
                  <text x="560" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#244019">10 buckets + sum + count</text>
                  {[
                    { x: 484, h: 24, c: "#9ec57f" },
                    { x: 506, h: 52, c: "#9ec57f" },
                    { x: 528, h: 66, c: "#3d6b26" },
                    { x: 550, h: 42, c: "#9ec57f" },
                    { x: 572, h: 26, c: "#e2c179" },
                    { x: 594, h: 16, c: "#e09a8e" },
                    { x: 616, h: 12, c: "#a8402f" },
                  ].map((b) => (
                    <rect key={b.x} x={b.x} y={168 - b.h} width="16" height={b.h} rx="4" fill={b.c} stroke="#2a2622" strokeWidth="1.1" />
                  ))}
                  <rect x="478" y="186" width="164" height="32" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="560" y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">= 12 series per label combo</text>
                </>
              )}

              {/* STEP 2: CARDINALITY TRAP */}
              {idx === 1 && (
                <>
                  {/* Left: Safe bounded labels */}
                  <rect x="20" y="40" width="286" height="196" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="163" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Safe: Bounded Labels ✓</text>
                  <rect x="38" y="80" width="250" height="34" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="163" y="101" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">requests_total &#123;route, status&#125;</text>
                  <text x="163" y="138" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">20 routes × 5 statuses = 100</text>
                  <text x="163" y="158" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4f473f">× 12 histogram series = 1,200 series</text>
                  <rect x="52" y="180" width="222" height="36" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="163" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Tiny RAM · Fast queries ✓</text>

                  {/* Wire between safe and explosion */}
                  <path d="M 306 138 L 366 138" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.4s" path="M 306 138 L 366 138" />
                  </circle>
                  <rect x="312" y="108" width="48" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="336" y="121" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">+user_id</text>

                  {/* Right: Cardinality bomb */}
                  <rect x="366" y="40" width="294" height="196" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="513" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Trap: Unbounded Label ✕</text>
                  <rect x="384" y="80" width="258" height="34" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="513" y="101" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">requests_total &#123;route, status, user_id&#125;</text>
                  <text x="513" y="138" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">100 × 100,000 users = 10,000,000</text>
                  <text x="513" y="158" textAnchor="middle" fontSize="10" fontWeight="700" fill="#a8402f">10M series → Out of Memory!</text>
                  <rect x="388" y="180" width="250" height="36" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="513" y="202" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">Put user_id in Logs / Traces only!</text>
                </>
              )}

              {/* STEP 3: RED & USE */}
              {idx === 2 && (
                <>
                  {/* RED: Service / User facing */}
                  <rect x="20" y="40" width="308" height="198" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <image href="/icons/observability/metrics-dial.jpg" x="34" y="50" width="46" height="46" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="69" fontSize="12.5" fontWeight="800" fill="#1e3568">RED — For Services</text>
                  <text x="90" y="86" fontSize="9.6" fontWeight="600" fill="#4f473f">What users feel on Checkout API</text>
                  {[
                    { k: "R · Rate", v: "1,000 req/s hitting /checkout" },
                    { k: "E · Errors", v: "10 failed/s (1.0% 5xx rate)" },
                    { k: "D · Duration", v: "p99 = 1,800 ms (over budget!)" },
                  ].map((row, ri) => (
                    <g key={row.k}>
                      <rect x="36" y={108 + ri * 40} width="276" height="32" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={128 + ri * 40} fontSize="10" fontWeight="800" fill="#1e3568">{row.k}</text>
                      <text x="300" y={128 + ri * 40} textAnchor="end" fontSize="9.4" fontWeight="700" fill="#2a2622">{row.v}</text>
                    </g>
                  ))}

                  {/* USE: Hosts & Resources */}
                  <rect x="352" y="40" width="308" height="198" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <image href="/icons/storage/server-node.jpg" x="366" y="50" width="46" height="46" style={{ mixBlendMode: "multiply" }} />
                  <text x="422" y="69" fontSize="12.5" fontWeight="800" fill="#4f3285">USE — For Resources</text>
                  <text x="422" y="86" fontSize="9.6" fontWeight="600" fill="#4f473f">Health of CPU, RAM, Disk, DB pools</text>
                  {[
                    { k: "U · Utilization", v: "CPU 85% busy, DB pool 90% full" },
                    { k: "S · Saturation", v: "42 queries waiting in queue" },
                    { k: "E · Errors", v: "Disk I/O retries, TCP drops" },
                  ].map((row, ri) => (
                    <g key={row.k}>
                      <rect x="368" y={108 + ri * 40} width="276" height="32" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                      <text x="380" y={128 + ri * 40} fontSize="10" fontWeight="800" fill="#4f3285">{row.k}</text>
                      <text x="632" y={128 + ri * 40} textAnchor="end" fontSize="9.4" fontWeight="700" fill="#2a2622">{row.v}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: SYMPTOM ALERTS */}
              {idx === 3 && (
                <>
                  {/* Top lane: Good Symptom Alert */}
                  <rect x="20" y="40" width="640" height="92" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <rect x="38" y="58" width="196" height="56" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="136" y="81" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Checkout p99 Burn Rate</text>
                  <text x="136" y="99" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Users wait 1,800 ms now!</text>

                  <path d="M 234 86 L 348 86" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 234 86 L 348 86" />
                  </circle>
                  <rect x="252" y="60" width="78" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="291" y="73" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">PAGE ✓</text>

                  <rect x="348" y="58" width="292" height="56" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="494" y="81" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Wake On-Call (Symptom Alert)</text>
                  <text x="494" y="99" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#244019">Real customer pain → open a slow trace next</text>

                  {/* Bottom lane: Noisy Cause Alert */}
                  <rect x="20" y="148" width="640" height="92" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <rect x="38" y="166" width="196" height="56" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="136" y="189" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">Host CPU at 85%</text>
                  <text x="136" y="207" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#a8402f">Latency still 40 ms (fine!)</text>

                  <path d="M 234 194 L 348 194" stroke="#b7852b" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <rect x="246" y="168" width="90" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="291" y="181" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">NO PAGE ✕</text>

                  <rect x="348" y="166" width="292" height="56" rx="11" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="494" y="189" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Keep on Dashboard Only (Cause)</text>
                  <text x="494" y="207" textAnchor="middle" fontSize="9.3" fontWeight="600" fill="#5b534a">Prevents 3 AM alert fatigue when users are happy</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Metrics steps">
                {METRIC_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Counter / RED</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Histogram / Symptom</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />USE resources</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Cardinality trap</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {METRIC_STEPS.map((st, i) => (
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
 * 3. STEP 3 — DISTRIBUTED TRACING & SAMPLING (moments: 4)
 * ========================================================================== */

const TRACING_STEPS = [
  {
    pill: "1 · Trace Waterfall",
    state: "1,800 ms root span",
    tone: "info" as const,
    note: "One slow order starts a root span (checkout.order: 0–1,800 ms) with a 32-hex (32 hexadecimal character) trace_id (trace identifier). Every downstream call adds a timed child span so you see the whole tree at a glance.",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "2 · Find the Bottleneck",
    state: "bank.authorize 83%",
    tone: "bad" as const,
    note: "bank.authorize took 1,500 of 1,800 ms (83%). Subtract child spans to get exclusive time: payments.charge = 1,600 − 60 − 1,500 = 40 ms. The slowness is the bank call, not payments code!",
    anchor: { x: 430, y: 24 },
  },
  {
    pill: "3 · Queue traceparent",
    state: "W3C header in message",
    tone: "warn" as const,
    note: "HTTP (Hypertext Transfer Protocol) libraries forward the W3C (World Wide Web Consortium) traceparent header automatically, but queues do not! Copy 00-7d3c...-3a91...-01 into queue message attributes so the worker joins the same trace instead of leaving a 1,600 ms gap.",
    anchor: { x: 340, y: 46 },
  },
  {
    pill: "4 · Sampling (Head vs Tail)",
    state: "Tail: 0 errors lost!",
    tone: "ok" as const,
    note: "At 1,000 requests per second (30 errors/slow): Head sampling (10%) keeps 100/s blind — only 3/s interesting kept, 27 lost! Tail sampling buffers 30,000 traces for 30s in collector RAM (Random Access Memory) and keeps 39.7/s: ALL 30 interesting (0 lost) + 1% normal.",
    anchor: { x: 510, y: 36 },
  },
];

const WATERFALL_SPANS = [
  { name: "checkout.order", ms: "1,800 ms", x: 158, w: 468, fill: "#dfebf9", stroke: "#1e3568", hot: false, excl: "" },
  { name: "inventory.check", ms: "60 ms", x: 164, w: 20, fill: "#e2f2d7", stroke: "#244019", hot: false, excl: "" },
  { name: "payments.charge", ms: "1,600 ms (40 ms excl.)", x: 182, w: 416, fill: "#fff3d6", stroke: "#6b4910", hot: false, excl: "40 ms excl." },
  { name: "fraud.check", ms: "60 ms", x: 186, w: 20, fill: "#f2eaf9", stroke: "#4f3285", hot: false, excl: "" },
  { name: "bank.authorize", ms: "1,500 ms (83%!)", x: 204, w: 390, fill: "#fce0dc", stroke: "#a8402f", hot: true, excl: "83% of total!" },
  { name: "db.insert", ms: "60 ms", x: 600, w: 20, fill: "#e2f2d7", stroke: "#244019", hot: false, excl: "" },
] as const;

export function ObsTracingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRACING_STEPS.length - 1);
  const step = TRACING_STEPS[idx];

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
          Read a 1,800 ms trace waterfall to spot exclusive vs total time, keep traces unbroken across HTTP (Hypertext Transfer Protocol) and queues with the W3C (World Wide Web Consortium) traceparent header, and compare Head vs Tail sampling.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Distributed Tracing &amp; Sampling</span>
            <span className={s.stageBadge} data-tone="warn">Locate Signal</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Trace waterfall, bottleneck analysis, queue traceparent propagation, and head versus tail sampling">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1 & STEP 2: 1,800 ms TRACE WATERFALL */}
              {(idx === 0 || idx === 1) && (
                <>
                  <rect x="18" y="24" width="644" height="222" rx="15" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="34" y="46" fontSize="11.5" fontWeight="800" fill="#2a2622">
                    {idx === 0 ? "Trace Waterfall · trace_id: 7d3c5a19…1357" : "Bottleneck Check · Exclusive vs Total Time"}
                  </text>
                  <text x="646" y="46" textAnchor="end" fontSize="9.8" fontWeight="700" fill="#6f665c">
                    0 ms ──────────────────── 1,800 ms
                  </text>

                  {/* Animated timeline sweep dot BEFORE span pills */}
                  <path d="M 158 58 L 626 58" stroke="#d6cfc4" strokeWidth="1.4" strokeDasharray="4 3" fill="none" />
                  <circle r="4.2" fill={idx === 1 ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.4s" repeatCount="indefinite" begin="-0.5s" path="M 158 58 L 626 58" />
                  </circle>

                  {WATERFALL_SPANS.map((sp, si) => {
                    const y = 70 + si * 28;
                    const dimmed = idx === 1 && !sp.hot && sp.name !== "payments.charge";
                    return (
                      <g key={sp.name} opacity={dimmed ? 0.42 : 1}>
                        <text x="32" y={y + 14} fontSize="10" fontWeight={sp.hot ? "800" : "700"} fill={sp.hot ? "#a8402f" : "#2a2622"}>
                          {sp.name}
                        </text>
                        <rect
                          x={sp.x}
                          y={y}
                          width={sp.w}
                          height="20"
                          rx="6"
                          fill={sp.fill}
                          stroke={sp.stroke}
                          strokeWidth={idx === 1 && sp.hot ? "2.2" : "1.4"}
                        />
                        {sp.w >= 140 ? (
                          <text x={sp.x + 8} y={y + 13.5} fontSize="9.2" fontWeight="800" fill={sp.stroke}>
                            {idx === 1 && sp.excl ? `${sp.ms}` : sp.ms.split(" (")[0]}
                          </text>
                        ) : (
                          <text x={sp.x + sp.w + 6} y={y + 13.5} fontSize="9" fontWeight="700" fill={sp.stroke}>
                            {sp.ms}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 3: QUEUE TRACEPARENT PROPAGATION */}
              {idx === 2 && (
                <>
                  {/* Wires */}
                  <path d="M 176 116 L 260 116" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <path d="M 420 116 L 504 116" stroke="#244019" strokeWidth="2.5" fill="none" />

                  {/* Animated dots painted BEFORE status pills */}
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 176 116 L 260 116" />
                  </circle>
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 420 116 L 504 116" />
                  </circle>

                  {/* Checkout Producer */}
                  <rect x="20" y="46" width="156" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="66" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="98" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Checkout</text>
                  <text x="98" y="156" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Injects header</text>

                  {/* Payment Queue carrying traceparent */}
                  <rect x="260" y="46" width="160" height="140" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <image href="/icons/observability/trace-waterfall.jpg" x="308" y="54" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="134" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Payment Queue</text>
                  <rect x="272" y="146" width="136" height="28" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="164" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">attr: traceparent ✓</text>

                  {/* Payments Worker */}
                  <rect x="504" y="46" width="156" height="140" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="550" y="56" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="582" y="138" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Payments Worker</text>
                  <text x="582" y="156" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Same trace_id ✓</text>

                  {/* Bottom W3C header pill + warning */}
                  <rect x="34" y="204" width="612" height="44" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="223" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">
                    traceparent: 00 - 7d3c5a19…1357 (trace_id) - 3a91c0d2…4f68 (parent) - 01
                  </text>
                  <text x="340" y="239" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">
                    Drop this header at the queue → worker starts an orphan trace + 1,600 ms blind gap!
                  </text>
                </>
              )}

              {/* STEP 4: HEAD VS TAIL SAMPLING */}
              {idx === 3 && (
                <>
                  {/* Head Sampling 10% */}
                  <rect x="20" y="36" width="308" height="206" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="174" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Head Sampling (10% Blind)</text>
                  <text x="174" y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">Decides at start of 1,000 req/s</text>

                  <rect x="36" y="94" width="276" height="36" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="48" y="116" fontSize="10" fontWeight="800" fill="#2a2622">Total stored:</text>
                  <text x="300" y="116" textAnchor="end" fontSize="10" fontWeight="800" fill="#7c271b">100 traces/s (97 normal)</text>

                  <rect x="36" y="138" width="276" height="36" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="48" y="160" fontSize="10" fontWeight="800" fill="#a8402f">Of 30 errors/slow:</text>
                  <text x="300" y="160" textAnchor="end" fontSize="10" fontWeight="800" fill="#a8402f">3/s kept · 27 LOST ✕</text>

                  <rect x="36" y="186" width="276" height="38" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="174" y="209" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Cheap collector, but drops 90% of bugs!</text>

                  {/* Tail Sampling */}
                  <rect x="352" y="36" width="308" height="206" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="506" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Tail Sampling (Smart) ✓</text>
                  <text x="506" y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">Decides at end in Collector</text>

                  <rect x="368" y="94" width="276" height="36" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="380" y="116" fontSize="10" fontWeight="800" fill="#2a2622">Total stored:</text>
                  <text x="632" y="116" textAnchor="end" fontSize="10" fontWeight="800" fill="#244019">39.7/s (30 bad + 9.7 ok)</text>

                  <rect x="368" y="138" width="276" height="36" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.5" />
                  <text x="380" y="160" fontSize="10" fontWeight="800" fill="#244019">Of 30 errors/slow:</text>
                  <text x="632" y="160" textAnchor="end" fontSize="10" fontWeight="800" fill="#244019">30/s kept · 0 LOST ✓</text>

                  <rect x="368" y="186" width="276" height="38" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="506" y="209" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">Collector buffers 30k traces / 30s window</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Tracing steps">
                {TRACING_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Root / buffer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Queue / parent span</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Fast / Tail kept</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Bottleneck / Head lost</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TRACING_STEPS.map((st, i) => (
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
 * 4. STEP 4 — STRUCTURED LOGS, OPENTELEMETRY & STORAGE TIERS (moments: 4)
 * ========================================================================== */

const LOG_STEPS = [
  {
    pill: "1 · Structured JSON",
    state: "trace_id + order_id",
    tone: "info" as const,
    note: "Emit structured JSON (JavaScript Object Notation) logs with trace_id (trace identifier) and order_id (order identifier, o-48213) instead of messy plain text. One click on trace_id jumps from the slow bank.authorize span straight to its exact 1,000 ms timeout + 500 ms retry.",
    anchor: { x: 460, y: 40 },
  },
  {
    pill: "2 · Scrub Secrets / PII",
    state: "PII redacted ✓",
    tone: "warn" as const,
    note: "Never log PII (Personally Identifiable Information) or secrets like credit card numbers, passwords, or JWT (JSON Web Token) auth tokens! Log safe IDs like order_id, and redact sensitive fields in the logger SDK (Software Development Kit) and collector before logs hit disk.",
    anchor: { x: 340, y: 46 },
  },
  {
    pill: "3 · OpenTelemetry",
    state: "50 services → 1 Collector",
    tone: "ok" as const,
    note: "All 50 services use one vendor-neutral OpenTelemetry (OTel) SDK (Software Development Kit) sending OTLP (OpenTelemetry Protocol) to an OpenTelemetry Collector. The collector batches, tail-samples, and redacts PII (Personally Identifiable Information) — then routes to Metrics, Traces, and Logs stores.",
    anchor: { x: 340, y: 46 },
  },
  {
    pill: "4 · Hot / Warm / Cold",
    state: "7d → 30d → 1 yr",
    tone: "db" as const,
    note: "Logs drive the biggest storage bill. Keep 7 days on Hot NVMe SSD (Solid-State Drive) for fast incident search, move 30 days to Warm storage, and archive 1 year in Cold object storage (Amazon S3, Simple Storage Service) for audits at pennies per GB (gigabyte).",
    anchor: { x: 340, y: 40 },
  },
];

export function ObsLogsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LOG_STEPS.length - 1);
  const step = LOG_STEPS[idx];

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
          Turn noisy text logs into searchable trace-linked JSON (JavaScript Object Notation), scrub PII (Personally Identifiable Information) safely, unify 50 services with OpenTelemetry (OTel), and control cost with Hot / Warm / Cold storage tiers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Logs, Hygiene &amp; OpenTelemetry Pipeline</span>
            <span className={s.stageBadge} data-tone="db">Explain Signal</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Structured JSON logs, PII scrubbing, OpenTelemetry collector pipeline, and Hot Warm Cold storage tiers">
              {/* Flush top-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: STRUCTURED JSON */}
              {idx === 0 && (
                <>
                  <rect x="20" y="40" width="212" height="194" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="126" y="66" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Plain Text Log ✕</text>
                  <rect x="34" y="82" width="184" height="86" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="44" y="104" fontSize="9.2" fontWeight="700" fill="#5b534a">WARN bank failed!</text>
                  <text x="44" y="122" fontSize="9.2" fontWeight="700" fill="#5b534a">retrying order...</text>
                  <text x="44" y="140" fontSize="9.2" fontWeight="700" fill="#a8402f">No trace_id or order!</text>
                  <text x="126" y="206" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">Slow grep · Hard to filter</text>

                  <path d="M 232 137 L 284 137" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 232 137 L 284 137" />
                  </circle>

                  <rect x="284" y="40" width="376" height="194" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <image href="/icons/observability/log-scroll.jpg" x="598" y="50" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
                  <text x="302" y="66" fontSize="12" fontWeight="800" fill="#244019">Structured JSON Log ✓</text>
                  <rect x="300" y="80" width="286" height="136" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="312" y="102" fontSize="9.8" fontWeight="800" fill="#1e3568">&quot;level&quot;: &quot;WARN&quot;,</text>
                  <text x="312" y="122" fontSize="9.8" fontWeight="800" fill="#4f3285">&quot;trace_id&quot;: &quot;7d3c5a19…1357&quot;,</text>
                  <text x="312" y="142" fontSize="9.8" fontWeight="800" fill="#244019">&quot;order_id&quot;: &quot;o-48213&quot;,</text>
                  <text x="312" y="162" fontSize="9.8" fontWeight="800" fill="#6b4910">&quot;span&quot;: &quot;bank.authorize&quot;,</text>
                  <text x="312" y="182" fontSize="9.8" fontWeight="800" fill="#a8402f">&quot;msg&quot;: &quot;timeout 1000ms + retry 500ms&quot;</text>
                  <text x="312" y="202" fontSize="9.2" fontWeight="700" fill="#244019">Instant 1-click search by trace_id ✓</text>
                </>
              )}

              {/* STEP 2: SCRUB SECRETS / PII */}
              {idx === 1 && (
                <>
                  <path d="M 206 132 L 266 132" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <path d="M 416 132 L 476 132" stroke="#244019" strokeWidth="2.5" fill="none" />

                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 206 132 L 266 132" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 416 132 L 476 132" />
                  </circle>

                  {/* Raw event with PII */}
                  <rect x="20" y="46" width="186" height="172" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="113" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7c271b">Raw App Event</text>
                  <rect x="34" y="86" width="158" height="114" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="44" y="108" fontSize="9.4" fontWeight="700" fill="#244019">order_id: o-48213</text>
                  <text x="44" y="130" fontSize="9.4" fontWeight="800" fill="#a8402f">card: 4111-xxxx ✕</text>
                  <text x="44" y="152" fontSize="9.4" fontWeight="800" fill="#a8402f">jwt: eyJhbGci… ✕</text>
                  <text x="44" y="174" fontSize="9.4" fontWeight="800" fill="#a8402f">email: a@b.com ✕</text>

                  {/* Scrubber Shield */}
                  <rect x="266" y="46" width="150" height="172" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <image href="/icons/observability/log-scroll.jpg" x="309" y="58" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="341" y="142" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">PII Scrubber</text>
                  <text x="341" y="160" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Logger + Collector</text>
                  <rect x="282" y="176" width="118" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="341" y="191" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">PII SCRUBBED ✓</text>

                  {/* Safe Stored Log */}
                  <rect x="476" y="46" width="184" height="172" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="568" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">Safe Log Store ✓</text>
                  <rect x="490" y="86" width="156" height="114" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="500" y="108" fontSize="9.4" fontWeight="800" fill="#244019">order_id: o-48213</text>
                  <text x="500" y="130" fontSize="9.4" fontWeight="800" fill="#4f3285">trace_id: 7d3c…57</text>
                  <text x="500" y="152" fontSize="9.4" fontWeight="700" fill="#6f665c">card: [REDACTED]</text>
                  <text x="500" y="174" fontSize="9.4" fontWeight="700" fill="#6f665c">token: [REDACTED]</text>
                </>
              )}

              {/* STEP 3: OPENTELEMETRY PIPELINE */}
              {idx === 2 && (
                <>
                  {/* Wires */}
                  <path d="M 176 132 L 256 132" stroke="#1e3568" strokeWidth="2.5" fill="none" />
                  <path d="M 424 102 L 496 66" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 424 132 L 496 132" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 424 162 L 496 198" stroke="#4f3285" strokeWidth="2.2" fill="none" />

                  {/* Animated packets BEFORE pills */}
                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 176 132 L 256 132" />
                  </circle>
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 424 102 L 496 66" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 424 132 L 496 132" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 424 162 L 496 198" />
                  </circle>

                  {/* OTLP pill */}
                  <rect x="188" y="104" width="56" height="20" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="216" y="117" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">OTLP</text>

                  {/* 50 Services */}
                  <rect x="20" y="54" width="156" height="156" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="66" y="66" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="98" y="150" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">50 Services</text>
                  <text x="98" y="168" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1 OpenTelemetry SDK</text>
                  <text x="98" y="186" textAnchor="middle" fontSize="9" fontWeight="600" fill="#1e3568">Vendor-neutral ✓</text>

                  {/* OTel Collector */}
                  <rect x="256" y="46" width="168" height="172" rx="15" fill="#fee6cc" stroke="#7a4414" strokeWidth="2" />
                  <text x="340" y="74" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">OpenTelemetry Collector</text>
                  {[
                    "1. Batch & compress",
                    "2. Tail sample traces",
                    "3. Scrub PII / secrets",
                  ].map((item, ii) => (
                    <g key={item}>
                      <rect x="272" y={88 + ii * 38} width="136" height="28" rx="8" fill="#fff" stroke="#e2b483" strokeWidth="1.2" />
                      <text x="340" y={106 + ii * 38} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">{item}</text>
                    </g>
                  ))}

                  {/* 3 Stores */}
                  <rect x="496" y="34" width="164" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="578" y="59" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Metric Store</text>
                  <text x="578" y="77" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Cost: active series</text>

                  <rect x="496" y="103" width="164" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="578" y="128" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Trace Store</text>
                  <text x="578" y="146" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Cost: spans kept</text>

                  <rect x="496" y="172" width="164" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="578" y="197" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Log Store</text>
                  <text x="578" y="215" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#4f473f">Cost: GB ingested</text>
                </>
              )}

              {/* STEP 4: HOT / WARM / COLD TIERS */}
              {idx === 3 && (
                <>
                  {/* Connecting arrows */}
                  <path d="M 220 132 L 244 132" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <path d="M 436 132 L 460 132" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 220 132 L 244 132" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 436 132 L 460 132" />
                  </circle>

                  {/* Hot */}
                  <rect x="20" y="40" width="200" height="188" rx="15" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.9" />
                  <text x="120" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7b2541">Hot Tier (0–7 days)</text>
                  <text x="120" y="88" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Indexed NVMe SSDs</text>
                  <rect x="36" y="106" width="168" height="44" rx="10" fill="#fff" stroke="#e3a8bc" strokeWidth="1.3" />
                  <text x="120" y="125" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">Sub-second search</text>
                  <text x="120" y="141" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Live incident debugging</text>
                  <rect x="52" y="168" width="136" height="28" rx="14" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                  <text x="120" y="186" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7b2541">Cost: $$$ / GB</text>

                  {/* Warm */}
                  <rect x="244" y="40" width="192" height="188" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="340" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">Warm Tier (7–30 d)</text>
                  <text x="340" y="88" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Compressed blocks</text>
                  <rect x="260" y="106" width="160" height="44" rx="10" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                  <text x="340" y="125" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">Few-second queries</text>
                  <text x="340" y="141" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Postmortems &amp; trends</text>
                  <rect x="272" y="168" width="136" height="28" rx="14" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="186" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Cost: $$ / GB</text>

                  {/* Cold */}
                  <rect x="460" y="40" width="200" height="188" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="560" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">Cold Tier (30 d–1 yr)</text>
                  <text x="560" y="88" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Object Storage (S3)</text>
                  <rect x="476" y="106" width="168" height="44" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="560" y="125" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">Rehydrate on demand</text>
                  <text x="560" y="141" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Audits &amp; compliance</text>
                  <rect x="492" y="168" width="136" height="28" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="560" y="186" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Cost: $ (pennies!) ✓</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Logs and OTel steps">
                {LOG_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Safe JSON / scrubbed</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fee6cc" }} />OpenTelemetry Collector</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Hot SSD</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Cold object archive</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LOG_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT OBSERVABILITY PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "launch",
    title: "1 · New service launch",
    signal: "Shipping a brand-new Payments API (Application Programming Interface) to production next week",
    winner: "red" as const,
    winnerTone: "client" as const,
    winnerLabel: "RED + OTel JSON",
    winnerTools: "Bounded Metrics + Structured Logs",
    why: "Start with the 3 RED metrics (Rate, Errors, Duration) using bounded route/status labels, wire OpenTelemetry (OTel) auto-instrumentation, and emit JSON (JavaScript Object Notation) logs with trace_id (trace identifier) so day-1 incidents are trivial to debug.",
    watchOut: "Alert on p99 (99th percentile, slowest 1%) SLO (Service Level Objective) burn rate and 5xx server error rate — do not page on host CPU (Central Processing Unit) spikes during normal traffic bursts.",
    lane1Note: "Winner! Day-1 RED alerts + trace-linked JSON",
    lane2Note: "Wait until traffic volume forces sampling",
    lane3Note: "Add cold archival once log volume grows",
  },
  {
    id: "intermittent",
    title: "2 · Intermittent errors",
    signal: "0.5% of checkouts fail randomly — head sampling misses them!",
    winner: "tail" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Tail Sampling",
    winnerTools: "100% Errors & Slow + 1% Normal",
    why: "Head sampling at 10% throws away 90% of rare bugs before they even fail. Tail sampling buffers traces for 30 seconds in collector RAM (Random Access Memory) and keeps 100% of error and slow traces with zero lost bugs.",
    watchOut: "Make sure all spans of the same trace_id (trace identifier) route to the same collector instance (load-balance by trace_id).",
    lane1Note: "Metrics alert you, but cannot show one bug",
    lane2Note: "Winner! Keeps 100% of errors & slow traces",
    lane3Note: "Storage tiers alone will not catch dropped traces",
  },
  {
    id: "cost",
    title: "3 · Cost blow-up",
    signal: "Observability bill tripled after a deploy added user_id (user identifier) labels",
    winner: "cost" as const,
    winnerTone: "db" as const,
    winnerLabel: "Cardinality + Tiers",
    winnerTools: "Drop user_id + Tail Sample + S3 Cold",
    why: "Remove unbounded labels (user_id, order_id) from metrics immediately to drop from 10M series back to 1,200, switch noisy DEBUG logs to INFO, and move logs older than 7 days to Warm/Cold object storage (Amazon S3).",
    watchOut: "Add a CI (Continuous Integration) or collector cardinality limit rule so a future PR (Pull Request) can never sneak an unbounded label back in.",
    lane1Note: "Keep RED metrics, just strip user_id labels",
    lane2Note: "Tail sampling cuts normal trace volume 99%",
    lane3Note: "Winner! Slashes series, bytes & hot disk spend",
  },
  {
    id: "queue",
    title: "4 · Cross-queue delay",
    signal: "Checkout trace shows a 1,600 ms blind gap at the payment queue",
    winner: "queue" as const,
    winnerTone: "server" as const,
    winnerLabel: "Queue traceparent",
    winnerTools: "W3C Context in Message Attributes",
    why: "Copy the W3C (World Wide Web Consortium) traceparent header into the queue message attributes when publishing, and extract it in the worker before starting its child span — stitching both sides into one unbroken waterfall.",
    watchOut: "Also record queue_wait_ms as a span attribute so you can tell queue backlog apart from slow worker code.",
    lane1Note: "HTTP headers alone stop at the message broker",
    lane2Note: "Winner! Stitches producer & worker spans",
    lane3Note: "Logs alone cannot draw the parent-child tree",
  },
] as const;

export function ObsChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "red",
      label: "RED Metrics + OTel JSON",
      icon: "/icons/observability/metrics-dial.jpg",
      y: 18,
      note: c.lane1Note,
      path: "M 172 91 L 258 91 L 258 44 L 326 44",
      isWin: c.winner === "red",
    },
    {
      key: "trace",
      label: c.winner === "queue" ? "Queue traceparent Header" : "Tail Sampling (Collector)",
      icon: "/icons/observability/trace-waterfall.jpg",
      y: 74,
      note: c.lane2Note,
      path: "M 172 91 L 326 91",
      isWin: c.winner === "tail" || c.winner === "queue",
    },
    {
      key: "cost",
      label: "Drop Cardinality + Cold Tiers",
      icon: "/icons/observability/log-scroll.jpg",
      y: 130,
      note: c.lane3Note,
      path: "M 172 91 L 258 91 L 258 154 L 326 154",
      isWin: c.winner === "cost",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world production observability scenarios to the winning pattern in 5 seconds — and know the key guardrail for each.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing observability patterns for ${c.title}`}>
          {/* Left scenario box */}
          <rect x="16" y="52" width="156" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="94" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="94" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Animated packet on winning wire BEFORE right lane cards */}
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
              <text x="382" y={lane.y + 21} fontSize="11.3" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.4" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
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
    say: "I instrument services once with OpenTelemetry (OTel) over OTLP (OpenTelemetry Protocol): Metrics fire symptom alerts, Traces pinpoint the slow hop with tail sampling, and JSON (JavaScript Object Notation) Logs linked by trace_id (trace identifier) explain why.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · 3 Signals",
    say: "Point down all 3 branches: Open Metrics first to confirm checkout p99 (99th percentile, slowest 1%) breached our SLO (Service Level Objective), jump to a Trace to see bank.authorize took 1,500 ms (83%), then filter Logs by trace_id (trace identifier) for the exact timeout.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Cardinality",
    say: "Point at Metrics: 20 routes × 5 statuses is 100 series (1,200 with histogram buckets), but adding 100,000 user_id (user identifier) values explodes to 10M series in RAM (Random Access Memory)! Keep metric labels bounded; put user_id in traces and logs.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q3 · Head vs Tail",
    say: "Point at Traces: Head 10% drops 27 of 30 errors/slow traces per second. Tail sampling buffers 30,000 traces for 30s in collector RAM (Random Access Memory) to keep 100% of errors and slow traces plus 1% normal (39.7/s).",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Queue Context",
    say: "Point at the Queue pill on Traces: HTTP (Hypertext Transfer Protocol) forwards the W3C (World Wide Web Consortium) traceparent header automatically, but queues drop it unless you copy traceparent into message attributes and extract it in the worker.",
    anchor: { x: 264, y: 112 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Which signal do you open first?", a: "Metrics to alert (THAT), Traces to locate (WHERE), Logs by trace_id (trace identifier) to explain (WHY)." },
  { tab: 2, q: "Q2 · Why not put user_id on a metric?", a: "Cardinality explodes from 1,200 to 10M series — put high-cardinality identifiers (IDs) in logs and traces." },
  { tab: 3, q: "Q3 · Head vs Tail trace sampling?", a: "Head 10% loses 27/30 bugs; Tail keeps 100% of errors/slow + 1% normal (39.7/s)." },
  { tab: 4, q: "Q4 · Why do traces break across queues?", a: "Copy W3C (World Wide Web Consortium) traceparent into queue message attributes so the worker joins the same trace." },
] as const;

const PITCH_30S =
  "I instrument services with one vendor-neutral OpenTelemetry (OTel) SDK (Software Development Kit) sending OTLP (OpenTelemetry Protocol) to an OpenTelemetry Collector. I use RED (Rate, Errors, Duration) metrics with bounded labels (never user_id) to page on user symptoms like p99 (99th percentile, slowest 1%) SLO (Service Level Objective) burn rate instead of raw CPU (Central Processing Unit). When an alert fires, I open a distributed trace — propagating W3C (World Wide Web Consortium) traceparent over both HTTP (Hypertext Transfer Protocol) and queues — and use tail sampling so we keep 100% of error and slow traces while dropping 99% of normal ones. Finally, I click the trace_id (trace identifier) to read PII-scrubbed (Personally Identifiable Information) JSON (JavaScript Object Notation) logs and tier storage across Hot, Warm, and Cold object storage (Amazon S3) to control cost.";

const MEMORY_PILLS = [
  "Metrics → Traces → Logs",
  "No user_id on Metrics",
  "RED (Services) & USE (Resources)",
  "Page User Symptom, Not CPU",
  "Tail Keeps 100% Bugs",
  "Copy traceparent to Queue",
];

export function ObsInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showMetrics = idx === 0 || idx === 1 || idx === 2;
  const showTraces = idx === 0 || idx === 1 || idx === 3 || idx === 4;
  const showLogs = idx === 0 || idx === 1;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Services + OpenTelemetry (OTel) Collector to Metrics (Alert), Traces (Locate), and Logs (Explain).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Services and OpenTelemetry Collector to Metrics, Traces, and Logs">
          {/* Dynamic flush top-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Services + OTel Collector Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">50 Services + OTel</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Collector (OTLP)</text>

          {/* Wires from OTel Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={idx === 2 ? "#a8402f" : showMetrics ? "#1e3568" : "#d6cfc4"} strokeWidth={showMetrics ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showTraces ? "#6b4910" : "#d6cfc4"} strokeWidth={showTraces ? "2.4" : "1.5"} strokeDasharray={idx === 4 ? "5 4" : undefined} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showLogs ? "#4f3285" : "#d6cfc4"} strokeWidth={showLogs ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showMetrics && (
            <circle r="4.3" fill={idx === 2 ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showTraces && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showLogs && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Queue Context pill on Branch 2 wire */}
          {idx === 4 && (
            <g>
              <rect x="190" y="112" width="148" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="264" y="127" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">
                Queue: traceparent ✓
              </text>
            </g>
          )}

          {/* Branch 1: Metrics (Alert) */}
          <g opacity={showMetrics ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 2 ? "#a8402f" : idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/observability/metrics-dial.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Metrics (Alert)</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">RED &amp; USE · Bounded labels · p99 burn</text>
          </g>

          {/* Branch 2: Traces (Locate) */}
          <g opacity={showTraces ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 || idx === 4 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/observability/trace-waterfall.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · Traces (Locate)</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Waterfall · Tail sampling · traceparent</text>
          </g>

          {/* Branch 3: Logs (Explain) */}
          <g opacity={showLogs ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/observability/log-scroll.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#4f3285">3 · Logs (Explain)</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">JSON + trace_id · Scrub PII · Hot/Cold</text>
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
          <small>Step 1 · Alert</small>
          <span>RED (Rate, Errors, Duration) metrics fire on p99 (99th percentile) burn rate, not raw CPU (Central Processing Unit).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Locate</small>
          <span>Open a tail-sampled trace to spot the 83% slow hop.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Explain</small>
          <span>Filter PII-scrubbed (Personally Identifiable Information) JSON (JavaScript Object Notation) logs by trace_id for why.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Page on user symptoms with bounded RED (Rate, Errors, Duration) metrics, locate slow hops with tail-sampled traces and queue traceparent headers, and explain root causes with PII-scrubbed JSON (JavaScript Object Notation) logs.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Log every request at DEBUG level, put user_id (user identifier) on Prometheus metrics, and page on-call whenever CPU (Central Processing Unit) hits 80%.&rdquo;
        </div>
      </div>
    </div>
  );
}
