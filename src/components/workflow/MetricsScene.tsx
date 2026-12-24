"use client";

/*
 * Bespoke white-stage visual scenes for Design a Metrics & Monitoring Platform:
 *   0. MetricsIntroScene     (met-intro, moments: 4)        — End-user intro: The Pain, Spike Happens, Live Graph Jumps, Alert Fires
 *   1. MetricsPillarsScene   (met-pillars, moments: 2)      — Collect & Store (TSDB) vs Query & Alert (Dashboards) + At a glance 4-pointer card + animated mini overview SVG
 *   2. MetricsSizingScene    (met-sizing, moments: 6)       — Scope, 100K Servers, 100M Metrics/min, Storage Math, Retention Downsampling, Alert Latency
 *   3. MetricsArchScene      (met-architecture, moments: 6) — Pull vs Push, Collector & Queue, Time-Series DB, Rollup Downsampler, Dashboard Cache, Alert Evaluator
 *   4. MetricsTradeoffsScene (met-tradeoffs, moments: 4)    — 2×2 Next-synced spotlight grid: Pull vs Push, Raw vs Downsampled, High Cardinality, Alert Fatigue
 *   5. MetricsChooseScene    (met-choose, moments: 4)       — Kubernetes Cluster, Short Batch Jobs, SaaS Dashboards, Real-Time SLO Alerts
 *   6. MetricsInterviewScene (met-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./MetricsScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS METRICS & MONITORING? (4-Step Next-Synced User Story)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Spike Happens", "3 · Live Graph Jumps", "4 · Alert Fires"] as const;

const TRAFFIC_EVENTS = [
  {
    id: "normal",
    label: "Normal · 15% CPU",
    peakPct: 15,
    statusLine: "Everyday shopping traffic — all checkout servers humming smoothly.",
    alertText: "All systems healthy (15% CPU)",
    overLimit: false,
  },
  {
    id: "surge",
    label: "Traffic Surge · 72%",
    peakPct: 72,
    statusLine: "Flash sale started — load is rising fast, still below the 85% danger line.",
    alertText: "Elevated load (72% CPU) — watching closely",
    overLimit: false,
  },
  {
    id: "crash",
    label: "Checkout Crash · 98%",
    peakPct: 98,
    statusLine: "Payment checkout stuck in a loop — orders failing right now!",
    alertText: "⚠ Checkout CPU 98% · Open Graph!",
    overLimit: true,
  },
] as const;

export function MetricsIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [eventIdx, setEventIdx] = useState(2);
  const [openedGraph, setOpenedGraph] = useState(false);

  const selected = TRAFFIC_EVENTS[eventIdx];
  const displayPct =
    step === 0
      ? 15
      : step === 1
        ? Math.min(selected.peakPct, Math.max(15, Math.round(selected.peakPct * 0.58)))
        : selected.peakPct;

  const crossedThreshold = step >= 2 && displayPct > 85;
  const alertFired = step >= 3 && selected.overLimit;
  const focusPhone = step === 3;

  // Map percentage (0..100) to chart Y coordinate (72 bottom .. 10 top)
  const pctToY = (p: number) => Math.round(72 - (p / 100) * 60);
  const thresholdY = pctToY(85); // y = 21

  const chartPoints =
    step === 0
      ? [14, 16, 15, 17, 15, 16, 15]
      : step === 1
        ? [15, 16, 18, 24, 34, Math.max(20, Math.round(displayPct * 0.85)), displayPct]
        : [15, 17, 22, 38, Math.round(displayPct * 0.78), Math.round(displayPct * 0.94), displayPct];

  const polylineStr = chartPoints
    .map((p, i) => `${18 + i * 38},${pctToY(p)}`)
    .join(" ");

  const lastX = 18 + (chartPoints.length - 1) * 38;
  const lastY = pctToY(chartPoints[chartPoints.length - 1]);

  const handleSelectEvent = (i: number) => {
    setEventIdx(i);
    setOpenedGraph(false);
    if (i === 0) onPick?.(0);
    else if (step === 0) onPick?.(2);
  };

  const handleSimulateSpike = () => {
    setEventIdx(2);
    setOpenedGraph(false);
    if (step < 3) onPick?.(step + 1);
    else onPick?.(1);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>User story</span>
        <span>
          Follow what happens when a busy store&apos;s checkout starts failing: without monitoring, <b>customers complain before engineers even notice</b>. With live health graphs and instant alerts, the on-call engineer spots and fixes it in seconds!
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
                  setOpenedGraph(false);
                  onPick?.(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.appDemoGrid}>
          {/* LEFT: Live Server Health (watch.ops) */}
          <div
            className={s.browserFrame}
            data-focus={!focusPhone}
            data-point-now={!focusPhone ? "" : undefined}
            data-point-under={!focusPhone ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : step)}
          >
            <div className={s.browserBar}>
              <div className={s.browserDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className={s.browserUrl}>https://watch.ops/live-health</div>
            </div>

            <div className={s.browserBody}>
              <div className={s.appBrandRow}>
                <div className={s.appBrand}>
                  <img src="/icons/metrics/gauge-chart.jpg" alt="watch.ops health gauge" />
                  <span>watch.ops Live Health</span>
                </div>
                <span className={s.appStepHint}>
                  {step === 0 ? "1 · Quiet Before" : step === 1 ? "2 · Load Climbing" : step === 2 ? "3 · Danger Line!" : "4 · Alert Sent ✓"}
                </span>
              </div>

              <div className={s.presetRow}>
                <span className={s.presetLabel}>Traffic event:</span>
                {TRAFFIC_EVENTS.map((ev, i) => (
                  <button
                    key={ev.id}
                    type="button"
                    className={s.presetBtn}
                    aria-pressed={eventIdx === i}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectEvent(i);
                    }}
                  >
                    {ev.label}
                  </button>
                ))}
              </div>

              {/* Live SVG Health Chart */}
              <div className={s.chartBox}>
                <div className={s.chartHeader}>
                  <span>Checkout Server Busy % (Last 60 sec)</span>
                  <span
                    className={s.chartReading}
                    data-alert={displayPct > 85}
                    data-warn={displayPct >= 50 && displayPct <= 85}
                  >
                    {displayPct}% CPU
                  </span>
                </div>
                <svg className={s.svg} viewBox="0 0 264 84" role="img" aria-label={`Live server busy graph currently at ${displayPct} percent with red danger threshold at 85 percent`}>
                  {/* Soft grid lines */}
                  <line x1="14" y1="72" x2="254" y2="72" stroke="#e2d6c6" strokeWidth="1" />
                  <line x1="14" y1="42" x2="254" y2="42" stroke="#ede5d8" strokeWidth="1" />

                  {/* Dashed red 85% danger threshold */}
                  <line x1="14" y1={thresholdY} x2="254" y2={thresholdY} stroke="#a8402f" strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="16" y={thresholdY - 4} textAnchor="start" fontSize="8.2" fontWeight="800" fill="#a8402f">
                    Alert line &gt; 85%
                  </text>

                  {/* Live chart line */}
                  <polyline
                    points={polylineStr}
                    fill="none"
                    stroke={crossedThreshold ? "#a8402f" : displayPct >= 50 ? "#b7852b" : "#244019"}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Current live point */}
                  <circle
                    cx={lastX}
                    cy={lastY}
                    r="4.5"
                    fill={crossedThreshold ? "#fce0dc" : "#e2f2d7"}
                    stroke={crossedThreshold ? "#a8402f" : "#244019"}
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className={s.actionRow}>
                <button
                  type="button"
                  className={s.simulateBtn}
                  data-hot={step === 0 || step === 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSimulateSpike();
                  }}
                >
                  {step >= 3 ? "Replay Spike →" : "Simulate Spike →"}
                </button>
                <span className={s.statChip} data-tone={crossedThreshold ? "bad" : "ok"}>
                  {crossedThreshold ? "Threshold breached (> 85%)" : "Healthy (< 85%)"}
                </span>
              </div>

              <div
                className={s.resultBox}
                data-state={step === 0 ? "warn" : step === 1 ? "rising" : step === 2 && crossedThreshold ? "warn" : "ok"}
              >
                {step === 0 && (
                  <span className={s.resultStats}>
                    ⚠ The Pain: without live graphs &amp; alerts, <b>customers complain on social media before engineers even notice</b> the checkout is broken!
                  </span>
                )}
                {step === 1 && (
                  <span className={s.resultStats}>
                    ↗ Spike starts! Checkout load jumps to <b>{displayPct}%</b> — {selected.statusLine}
                  </span>
                )}
                {step === 2 && (
                  <span className={s.resultStats}>
                    {crossedThreshold ? (
                      <>
                        🚨 Live graph jumped to <b>{displayPct}%</b> — crossed the dashed red <b>&gt; 85%</b> danger line!
                      </>
                    ) : (
                      <>
                        ✓ Live graph shows <b>{displayPct}%</b> — still safely under the 85% alert line. Try <b>Checkout Crash · 98%</b>!
                      </>
                    )}
                  </span>
                )}
                {step === 3 && (
                  <span className={s.resultStats}>
                    {alertFired ? (
                      <>
                        <span className={s.statChip} data-tone="ok">✓ On-call phone buzzed in 15 seconds!</span>
                        <span>Engineer taps the alert and fixes checkout before shoppers even leave.</span>
                      </>
                    ) : (
                      <span>✓ No false alarm! Because load stayed at {displayPct}% (&lt; 85%), the on-call engineer keeps sleeping peacefully.</span>
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: On-Call Phone Alert */}
          <div
            className={s.phoneFrame}
            data-focus={focusPhone}
            data-point-now={focusPhone ? "" : undefined}
            data-point-under={focusPhone ? "" : undefined}
            onClick={() => onPick?.(3)}
          >
            <div className={s.phoneNotch} aria-hidden="true" />
            <div className={s.phoneScreen}>
              <div className={s.phoneHeader} data-alert={alertFired}>
                <span>On-Call Phone</span>
                <span>{alertFired ? "Alert Active!" : "All green"}</span>
              </div>

              <div className={s.phoneBody}>
                {!alertFired ? (
                  <>
                    <div className={s.statusCard}>
                      <b>✓ All green</b>
                      <span>
                        {step === 0
                          ? "Everything looks quiet — unless a hidden bug hits with no monitor watching."
                          : step === 1
                            ? "Traffic is climbing, waiting to see if it crosses the 85% danger line..."
                            : crossedThreshold
                              ? "Graph just crossed 85%! Preparing wake-up alert now..."
                              : `Server load is ${displayPct}% — under 85%, so no wake-up needed.`}
                      </span>
                    </div>

                    {step === 0 && (
                      <span className={s.painBadge}>⚠ Blind spot without alerts</span>
                    )}
                    {step === 2 && crossedThreshold && (
                      <span className={s.painBadge}>↗ Sending alert in 15s...</span>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className={s.alertBannerBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenedGraph(true);
                      }}
                    >
                      <span className={s.alertBannerHead}>{selected.alertText}</span>
                      <span className={s.alertBannerSub}>
                        Buzzed 15s after spike · Tap to inspect live chart →
                      </span>
                    </button>

                    {!openedGraph ? (
                      <span className={s.solvedBadge}>Tap red alert banner above!</span>
                    ) : (
                      <div className={s.openedCard} role="status">
                        <span className={s.openedHead}>✓ Opened Checkout Health Graph!</span>
                        <span className={s.openedSub}>
                          Spotted bad deploy at 2:14 PM → rolled back in 2 minutes. Zero angry customers!
                        </span>
                      </div>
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
              <span className={s.introBenefitPill}>Catch bugs early</span>
              <span className={s.introBenefitPill}>Live health graphs</span>
              <span className={s.introBenefitPill}>Instant wake-up alerts</span>
              <span className={s.introBenefitPill}>Track past trends</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Datadog</span>
              <span className={s.introAppPill}>Prometheus</span>
              <span className={s.introAppPill}>Grafana</span>
              <span className={s.introAppPill}>CloudWatch</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full end-user story! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PATHS: COLLECT & STORE vs QUERY & ALERT (moments: 2)
 * ========================================================================== */

const METRICS_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Collect & Store (TSDB)",
    icon: "/icons/metrics/gauge-chart.jpg",
    badge: "WRITE PATH",
    meta: "Ingest 1.67M data points/sec from 100K hosts into a Time-Series Database (TSDB)",
    heading: "Collect & Store (TSDB) — At a glance",
    tag: "1.67M writes/sec · Write-Heavy",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a hospital heart-rate monitor recording every beat in order — you only append new readings and never edit yesterday's heartbeat.",
      },
      {
        label: "What happens",
        text: "Agents or scrapers collect (metric_name, tags, timestamp, value), buffer spikes in Apache Kafka, and append Gorilla-compressed chunks into a TSDB (Time-Series Database).",
      },
      {
        label: "Traffic & budget",
        text: "~100,000 servers × ~1,000 metrics every 60s = 100M points/min (~1.67M writes/sec) — massively write-heavy (~167:1 writes to reads)!",
      },
      {
        label: "Core guarantee",
        text: "Append-only sequential writes + Gorilla delta compression (~2 bytes/point) keep ingestion fast without crushing disk I/O (Input/Output).",
      },
    ],
    pro: "Append-only time-ordered blocks compress by ~8× with Gorilla encoding and handle millions of writes/sec smoothly.",
    con: "Unbounded tag values (like putting user_id in a label) explode index RAM (Random Access Memory) — known as High Cardinality.",
  },
  {
    id: "server" as const,
    title: "2 · Query & Alert (Dashboards)",
    icon: "/icons/metrics/alert-siren.jpg",
    badge: "READ PATH",
    meta: "Power sub-second Grafana graphs and fire on-call alerts within 30 seconds of a breach",
    heading: "Query & Alert (Dashboards) — At a glance",
    tag: "< 30s Alert · Sub-sec Graph",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a smoke detector plus a flight dashboard: one quietly watches for danger 24/7 while the other lets pilots zoom into any hour.",
      },
      {
        label: "What happens",
        text: "Query Service fans out time-range reads to TSDB shards (cached in Redis), while Alert Evaluator runs threshold rules every 15–30s and deduplicates pages.",
      },
      {
        label: "Read pattern",
        text: "~10,000 reads/sec — mostly recent 15-minute live dashboards and periodic alert rule checks, plus occasional 1-year trend queries from rollups.",
      },
      {
        label: "Core guarantee",
        text: "Alerts evaluate on a dedicated path so a heavy 1-year dashboard query can never delay a critical checkout-down wake-up page.",
      },
    ],
    pro: "Caching recent time windows in Redis + pre-computed 1-min/1-hr rollups make Grafana dashboards load in < 200 ms (milliseconds).",
    con: "Alerting on a single noisy spike causes 3 AM alert fatigue — always require sustained windows (e.g., > 85% for 3 minutes) + deduplication.",
  },
] as const;

export function MetricsPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), METRICS_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = METRICS_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Metrics &amp; Monitoring platform into its two core engines: a massively <b>write-heavy Collect &amp; Store path (TSDB)</b> and a low-latency <b>Query &amp; Alert path</b> that keeps dashboards snappy and pages on-call engineers in seconds.
        </span>
      </div>

      <div className={s.grid2}>
        {METRICS_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Collect and Store write path: 100K Servers emit metrics to Collectors and Kafka Queue, then append Gorilla-compressed chunks into Time-Series DB">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.4" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.65s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.3s" path="M 358 59 L 414 59" />
              </circle>

              {/* 100K Servers */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">100K Servers</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">CPU, RAM, HTTP</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">1.67M writes/sec</text>

              {/* Collector + Kafka */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Collector + Kafka</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">Batch &amp; absorb spikes</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Zero dropped data ✓</text>

              {/* TSDB */}
              <rect x="414" y="22" width="132" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="480" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">TSDB Shards</text>
              <text x="480" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Append-only blocks</text>
              <text x="480" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Gorilla (~2 B/pt)</text>

              {/* Rollup pill */}
              <rect x="584" y="26" width="84" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="53" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Rollups</text>
              <text x="626" y="71" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">1m · 1hr ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Query and Alert read path: TSDB feeds Query Service with Redis cache for dashboards and Alert Evaluator for under 30 second on-call pages">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#a8402f" strokeWidth="2.4" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 358 76 L 414 86" />
              </circle>

              {/* TSDB */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">TSDB + Rollups</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Hot SSD + Cold S3</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">~10K reads/sec</text>

              {/* Query + Alert Engine */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Query &amp; Rules</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Redis Cache + Eval</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Isolated paths ✓</text>

              {/* Dashboards */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.6" fontWeight="800" fill="#244019">Grafana Dashboards (&lt; 200 ms ✓)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Live 15m charts from Redis + 1yr trends</text>

              {/* On-Call Alerts */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
              <text x="428" y="83" fontSize="10.4" fontWeight="800" fill="#7c271b">Alert Manager (&lt; 30s Page!)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Sustained check → dedupe → PagerDuty</text>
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
    note: "Start every Metrics & Monitoring interview with scope: ingest time-series metrics from 100K servers, render live dashboards in < 1 second, fire alerts within 30 seconds, retain 1 year of trends via downsampling, and stay highly available during outages.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 100K Servers",
    state: "100M Series",
    tone: "info" as const,
    note: "Suppose we monitor 100,000 servers & containers. Each host emits ~1,000 metrics (CPU, memory, disk I/O, network, HTTP latency buckets, error counts) every 60 seconds → 100 million active metric streams!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 100M/min",
    state: "1.67M W/s · Write-Heavy",
    tone: "ok" as const,
    note: "100 million data points/minute ÷ 60 = ~1.67 million writes/sec! Compare that to ~10,000 dashboard & alert reads/sec (~167:1 write-heavy). Unlike a URL shortener, this system is overwhelmingly write-heavy.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Storage Math",
    state: "2.3 TB → 290 GB/day",
    tone: "db" as const,
    note: "1.67M points/sec × 86,400 sec/day ≈ 144 billion points/day. Raw uncompressed (~16 bytes/point: 8B timestamp + 8B float) = ~2.3 TB/day. With Gorilla delta-of-delta + XOR compression (~2 bytes/point), daily storage drops 8× to ~290 GB/day!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Downsampling",
    state: "Hot → Warm → Cold",
    tone: "warn" as const,
    note: "Nobody needs 10-second precision from 9 months ago! Keep 10s raw points for 7 days on Hot SSD (~2 TB), downsample to 1-min rollups for 30 days on Warm disk, and 1-hour rollups for 1 year on Cold S3 Object Storage — slashing storage bills by 85%+.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Alert Latency",
    state: "< 30s End-to-End",
    tone: "bad" as const,
    note: "Budget every second of the 30-second alert SLO (Service Level Objective): Collect/Scrape (10s) + Kafka & TSDB Ingest (3s) + Alert Rule Evaluation (5s) + Dedupe & PagerDuty Delivery (2s) = ~20 seconds total!",
    anchor: { x: 340, y: 254 },
  },
];

export function MetricsSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx <= 1 ? "client" : idx === 2 ? "server" : idx === 3 ? "db" : idx === 4 ? "warn" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second interview math: 100K servers producing 100M metrics/min (~1.67M writes/sec), Gorilla compression cutting 2.3 TB/day down to ~290 GB/day, Hot/Warm/Cold retention downsampling, and a &lt; 30-second alert latency budget.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Compression &amp; Alert Budget</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Metrics platform capacity sizing, write-heavy ratio, Gorilla compression math, tiered retention, and 30 second alert budget">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Ingest Metrics", d: "Collect (name, tags, ts, val) from 100K hosts" },
                    { t: "2. Live Dashboards", d: "Query 15m–1yr charts with aggregations" },
                    { t: "3. Real-Time Alerts", d: "Evaluate rules & page on-call via PagerDuty" },
                    { t: "4. Multi-Tier Retention", d: "Raw 7d, 1-min 30d, 1-hour 1 year" },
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
                    { t: "Write-Heavy (167:1)", d: "1.67M writes/sec vs ~10K reads/sec" },
                    { t: "Fast Alerting", d: "< 30s end-to-end from spike to phone buzz" },
                    { t: "High Availability", d: "Monitoring MUST stay up during outages!" },
                    { t: "Bounded Cost", d: "Gorilla compression + tiered downsampling" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 100K SERVERS */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#1e3568">Fleet Scale: 100,000 Servers × 1,000 Metrics Each</text>

                  <rect x="40" y="64" width="172" height="64" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="126" y="90" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1e3568">100,000</text>
                  <text x="126" y="110" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Servers &amp; Pods</text>

                  <text x="232" y="101" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="252" y="64" width="172" height="64" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="338" y="90" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#6b4910">1,000 Metrics</text>
                  <text x="338" y="110" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">per host / minute</text>

                  <text x="444" y="101" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="464" y="64" width="176" height="64" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="552" y="90" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#244019">100M / min</text>
                  <text x="552" y="110" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Active time-series ✓</text>

                  {/* Sample metric tuple */}
                  <rect x="40" y="148" width="600" height="82" rx="12" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.4" />
                  <text x="56" y="170" fontSize="10.4" fontWeight="800" fill="#2a2622">What a single metric data point looks like:</text>
                  <rect x="56" y="180" width="568" height="34" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="201" textAnchor="middle" fontSize="10.2" fontWeight="800" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fill="#1e3568">
                    cpu.usage &#123;service=&quot;checkout&quot;, region=&quot;us-east&quot;, host=&quot;web-42&quot;&#125; 1735081200 → 98.4
                  </text>
                </>
              )}

              {/* STEP 3: 100M METRICS/MIN (WRITE-HEAVY ASYMMETRY) */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Traffic Asymmetry: Massively Write-Heavy (~167 Writes per 1 Read)</text>

                  {/* Write bar */}
                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#244019">Writes (Ingest)</text>
                  <rect x="180" y="66" width="460" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="410" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    1,670,000 writes/sec (100M points/min!)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 192 80 L 628 80" />
                  </circle>

                  {/* Read bar */}
                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#1e3568">Reads (Graphs)</text>
                  <rect x="180" y="118" width="460" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="118" width="32" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="224" y="136" fontSize="10.2" fontWeight="800" fill="#1e3568">~10,000 reads/sec (Dashboards + Alert Rules)</text>

                  {/* Takeaway cards */}
                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Why Relational SQL Fails Here</text>
                  <text x="54" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">Random B-Tree index updates choke at 1.67M/s</text>

                  <rect x="348" y="172" width="292" height="60" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="362" y="194" fontSize="10.6" fontWeight="800" fill="#4f3285">Design Consequence</text>
                  <text x="362" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">Kafka buffer + LSM/append-only TSDB chunks ✓</text>
                </>
              )}

              {/* STEP 4: STORAGE MATH (GORILLA COMPRESSION) */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Daily Storage Math: Gorilla Compression Saves 8× Disk</text>

                  {/* Raw bar */}
                  <text x="40" y="84" fontSize="10.4" fontWeight="800" fill="#a8402f">Uncompressed</text>
                  <rect x="166" y="66" width="474" height="26" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="403" y="83" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">
                    144B points/day × 16 B = ~2.3 TB/day (~840 TB/year!)
                  </text>

                  {/* Compressed bar */}
                  <text x="40" y="128" fontSize="10.4" fontWeight="800" fill="#244019">Gorilla (~2 B/pt)</text>
                  <rect x="166" y="110" width="474" height="26" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="166" y="110" width="94" height="26" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="213" y="127" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#244019">~290 GB/d</text>
                  <text x="274" y="127" fontSize="9.6" fontWeight="800" fill="#244019">← 8× smaller! Delta-of-delta timestamps + XOR floats</text>

                  {/* How Gorilla works */}
                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="56" y="179" fontSize="10.8" fontWeight="800" fill="#1e3568">1. Delta-of-Delta Timestamps</text>
                  <text x="56" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">t = 10s, 20s, 30s → delta is always +10s</text>
                  <text x="56" y="215" fontSize="9.2" fontWeight="700" fill="#1e3568">Stores &quot;0&quot; in just 1 single bit! ✓</text>

                  <rect x="350" y="156" width="290" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="366" y="179" fontSize="10.8" fontWeight="800" fill="#4f3285">2. XOR Float Values</text>
                  <text x="366" y="198" fontSize="9.2" fontWeight="700" fill="#4f473f">CPU 42.1 → 42.2 shares almost all bits</text>
                  <text x="366" y="215" fontSize="9.2" fontWeight="700" fill="#4f3285">Only stores tiny XOR diff → ~2 B/pt ✓</text>
                </>
              )}

              {/* STEP 5: RETENTION DOWNSAMPLING */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Tiered Retention Downsampling: Keep Detail Fresh, Trends Cheap</text>

                  {/* Connecting arrows painted BEFORE tier cards */}
                  <path d="M 224 128 L 254 128" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <path d="M 434 128 L 464 128" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 224 128 L 254 128" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 434 128 L 464 128" />
                  </circle>

                  {/* Hot Tier */}
                  <rect x="40" y="64" width="184" height="128" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="132" y="88" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Hot Tier · 7 Days</text>
                  <text x="132" y="108" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Raw 10-sec points</text>
                  <rect x="58" y="120" width="148" height="26" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="132" y="137" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">Fast NVMe SSD (~2 TB)</text>
                  <text x="132" y="172" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Live debugging &amp; alerts</text>

                  {/* Warm Tier */}
                  <rect x="254" y="64" width="180" height="128" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="344" y="88" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Warm Tier · 30 Days</text>
                  <text x="344" y="108" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">1-min rollups (6× less)</text>
                  <rect x="270" y="120" width="148" height="26" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="344" y="137" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">min / max / avg / p99</text>
                  <text x="344" y="172" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Weekly release reviews</text>

                  {/* Cold Tier */}
                  <rect x="464" y="64" width="176" height="128" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="552" y="88" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Cold Tier · 1 Year+</text>
                  <text x="552" y="108" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">1-hour rollups (360× less)</text>
                  <rect x="480" y="120" width="144" height="26" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="552" y="137" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">Cheap S3 Object Store</text>
                  <text x="552" y="172" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Annual capacity planning</text>

                  <rect x="110" y="206" width="460" height="30" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="340" y="225" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Result: 85%+ storage cost saved + 1-year graphs render in milliseconds! ✓
                  </text>
                </>
              )}

              {/* STEP 6: ALERT LATENCY BUDGET */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7c271b">Alert Latency Budget: Spike to On-Call Phone in ~20s (&lt; 30s SLO)</text>

                  {[
                    { label: "1. Scrape / Push", sec: "10s", x: 40, w: 185, fill: "#dfebf9", stroke: "#1e3568" },
                    { label: "2. Kafka + TSDB", sec: "3s", x: 233, w: 105, fill: "#fff3d6", stroke: "#b7852b" },
                    { label: "3. Rule Eval", sec: "5s", x: 346, w: 145, fill: "#f2eaf9", stroke: "#4f3285" },
                    { label: "4. Page Phone", sec: "2s", x: 499, w: 141, fill: "#fce0dc", stroke: "#a8402f" },
                  ].map((seg) => (
                    <g key={seg.label}>
                      <rect x={seg.x} y="74" width={seg.w} height="58" rx="11" fill={seg.fill} stroke={seg.stroke} strokeWidth="1.8" />
                      <text x={seg.x + seg.w / 2} y="99" textAnchor="middle" fontSize="10.4" fontWeight="800" fill={seg.stroke}>
                        {seg.label}
                      </text>
                      <text x={seg.x + seg.w / 2} y="119" textAnchor="middle" fontSize="11.2" fontWeight="900" fill="#2a2622">
                        ~{seg.sec}
                      </text>
                    </g>
                  ))}

                  {/* Animated dot across full budget bar */}
                  <path d="M 48 154 L 632 154" stroke="#244019" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 48 154 L 632 154" />
                  </circle>

                  <rect x="40" y="176" width="600" height="56" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="200" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">
                    Total End-to-End: ~20 seconds (&lt; 30s SLO Target) ✓
                  </text>
                  <text x="340" y="219" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Keep alert evaluation decoupled from heavy dashboard queries so pages never stall!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and budget steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Fleet</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />1.67M Writes/s</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Gorilla Storage</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />&lt; 30s Alert SLO</span>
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
    pill: "1 · Pull vs Push",
    state: "Metric Collection",
    tone: "info" as const,
    note: "Start at the edge: Pull scrapers (like Prometheus) discover services and scrape HTTP /metrics every 10–15s with clean backpressure, while Push gateways catch short-lived cron & serverless jobs before they exit.",
    anchor: { x: 80, y: 24 },
  },
  {
    pill: "2 · Collector & Queue",
    state: "Kafka Shock Absorber",
    tone: "warn" as const,
    note: "Collectors batch payloads and publish into Apache Kafka partitioned by hash(metric_name, tags). If 100K servers spike during an outage or TSDB restarts, Kafka buffers minutes of metrics so zero telemetry is lost!",
    anchor: { x: 256, y: 24 },
  },
  {
    pill: "3 · Time-Series DB",
    state: "TSDB + Gorilla",
    tone: "db" as const,
    note: "Sharded TSDB (Time-Series Database) ingesters consume from Kafka into in-memory blocks backed by a WAL (Write-Ahead Log), then flush immutable Gorilla-compressed (~2 bytes/point) time chunks to disk.",
    anchor: { x: 528, y: 18 },
  },
  {
    pill: "4 · Downsampler",
    state: "Hot → Warm → Cold",
    tone: "ok" as const,
    note: "Async Rollup Downsamplers compact 10-second raw chunks into 1-minute (30d) and 1-hour (1yr) rollups storing min/max/avg/count, shipping older tiers to cheap Object Storage (S3).",
    anchor: { x: 528, y: 98 },
  },
  {
    pill: "5 · Dashboard Cache",
    state: "< 200 ms Graphs",
    tone: "cache" as const,
    note: "The stateless Query Service fans out time-range queries to TSDB shards and caches recent dashboard windows in Redis. Even if 500 engineers stare at the same outage graph, Redis serves it in < 200 ms!",
    anchor: { x: 528, y: 178 },
  },
  {
    pill: "6 · Alert Evaluator",
    state: "< 30s On-Call Page",
    tone: "bad" as const,
    note: "Alert Manager evaluates threshold rules every 15–30s on an isolated path, waits for sustained windows (for: 3m) to stop flapping, groups correlated alerts into one incident, and pages PagerDuty/Slack.",
    anchor: { x: 528, y: 254 },
  },
];

export function MetricsArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasKafka = idx >= 1;
  const hasTsdb = idx >= 2;
  const hasRollup = idx >= 3;
  const hasCache = idx >= 4;
  const hasAlert = idx >= 5;

  const badgeTone =
    idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "db" : idx === 3 ? "server" : idx === 4 ? "cache" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch the complete Metrics &amp; Monitoring pipeline assemble step by step: Pull/Push collection → Kafka shock-absorber → Gorilla TSDB shards → Rollup Downsampler → Redis-cached Dashboards → Isolated Alert Evaluator.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>End-to-End Metrics &amp; Alerting Architecture</span>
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
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="End-to-end Metrics architecture connecting 100K hosts to Collector and Kafka queue, Time-Series DB, Rollup Downsampler, Dashboard Query Cache, and Alert Evaluator">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 144 134 L 194 134" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path
                d="M 322 104 L 366 104 L 366 48 L 404 48"
                stroke={hasTsdb ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasTsdb ? "2.4" : "1.5"}
                fill="none"
              />
              <path
                d="M 322 126 L 366 126 L 366 112 L 404 112"
                stroke={hasRollup ? "#244019" : "#d6cfc4"}
                strokeWidth={hasRollup ? "2.2" : "1.5"}
                strokeDasharray={hasRollup ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 322 146 L 366 146 L 366 176 L 404 176"
                stroke={hasCache ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasCache ? "2.2" : "1.5"}
                strokeDasharray={hasCache ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 322 164 L 366 164 L 366 238 L 404 238"
                stroke={hasAlert ? "#a8402f" : "#d6cfc4"}
                strokeWidth={hasAlert ? "2.4" : "1.5"}
                strokeDasharray={hasAlert ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets */}
              <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" path="M 144 134 L 194 134" />
              </circle>
              {hasTsdb && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 322 104 L 366 104 L 366 48 L 404 48" />
                </circle>
              )}
              {hasRollup && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="M 322 126 L 366 126 L 366 112 L 404 112" />
                </circle>
              )}
              {hasCache && (
                <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 322 146 L 366 146 L 366 176 L 404 176" />
                </circle>
              )}
              {hasAlert && (
                <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 322 164 L 366 164 L 366 238 L 404 238" />
                </circle>
              )}

              {/* Left: 100K Hosts (Pull / Push) */}
              <rect
                x="18"
                y="62"
                width="126"
                height="144"
                rx="15"
                fill="#dfebf9"
                stroke={idx === 0 ? "#1e3568" : "#2a2622"}
                strokeWidth={idx === 0 ? "2.3" : "1.8"}
              />
              <image href="/icons/storage/server-node.jpg" x="51" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="81" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">100K Hosts</text>
              <rect x="28" y="160" width="106" height="32" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="81" y="180" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Pull /metrics · Push</text>

              {/* Center: Collector + Kafka Queue */}
              <g opacity={hasKafka ? 1 : 0.4}>
                <rect
                  x="194"
                  y="62"
                  width="128"
                  height="144"
                  rx="15"
                  fill="#fff3d6"
                  stroke={idx === 1 ? "#b7852b" : "#2a2622"}
                  strokeWidth={idx === 1 ? "2.3" : "1.8"}
                />
                <image href="/icons/metrics/gauge-chart.jpg" x="228" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                <text x="258" y="148" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Collector + Kafka</text>
                <rect x="204" y="160" width="108" height="32" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                <text x="258" y="180" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">1.67M/s Buffer ✓</text>
              </g>

              {/* Right 1: Time-Series DB */}
              <g opacity={hasTsdb ? 1 : 0.36}>
                <rect x="404" y="18" width="258" height="54" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 2 ? "2.3" : "1.6"} />
                <text x="418" y="40" fontSize="11.2" fontWeight="800" fill="#4f3285">Time-Series DB (TSDB Shards)</text>
                <text x="418" y="57" fontSize="9.1" fontWeight="700" fill="#4f473f">WAL + Gorilla (~2 B/pt) · ~290 GB/day</text>
              </g>

              {/* Right 2: Rollup Downsampler */}
              <g opacity={hasRollup ? 1 : 0.36}>
                <rect x="404" y="84" width="258" height="54" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 3 ? "2.3" : "1.6"} />
                <text x="418" y="106" fontSize="11.2" fontWeight="800" fill="#244019">Rollup Downsampler</text>
                <text x="418" y="123" fontSize="9.1" fontWeight="700" fill="#4f473f">10s (7d) → 1m (30d) → 1hr (1yr S3)</text>
              </g>

              {/* Right 3: Dashboard Query Cache */}
              <g opacity={hasCache ? 1 : 0.36}>
                <rect x="404" y="150" width="258" height="54" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth={idx === 4 ? "2.3" : "1.6"} />
                <text x="418" y="172" fontSize="11.2" fontWeight="800" fill="#7b2541">Query Service + Redis Cache</text>
                <text x="418" y="189" fontSize="9.1" fontWeight="700" fill="#4f473f">Recent 15m charts cached · &lt; 200 ms</text>
              </g>

              {/* Right 4: Alert Evaluator */}
              <g opacity={hasAlert ? 1 : 0.36}>
                <rect x="404" y="214" width="258" height="48" rx="13" fill="#fce0dc" stroke="#a8402f" strokeWidth={idx === 5 ? "2.3" : "1.6"} />
                <text x="418" y="234" fontSize="11.2" fontWeight="800" fill="#7c271b">Alert Evaluator + PagerDuty</text>
                <text x="418" y="250" fontSize="9" fontWeight="700" fill="#4f473f">Sustained check + dedupe · &lt; 30s page</text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Kafka Buffer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />TSDB (~2 B/pt)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Graph Cache</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Isolated Alerts</span>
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
    pill: "1/4 · Pull vs Push",
    state: "Backpressure vs Ephemeral",
    tone: "info" as const,
    title: "1/4 · Pull vs Push Collection",
    sub: "Scrape /metrics vs Agent push",
    points: [
      "Pull: scraper controls rate + instantly detects dead hosts",
      "Push: required for 5-sec batch jobs & firewalled clients",
      "Hybrid wins: Pull for long-lived services + Pushgateway for jobs",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Pull (Prometheus) gives natural backpressure and lets the monitor know immediately when a host is unreachable. Push (Datadog/Pushgateway) is essential for short-lived cron or serverless jobs that exit before a scraper arrives. Production systems support both!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Raw vs Downsampled",
    state: "Precision vs Cost",
    tone: "ok" as const,
    title: "2/4 · Raw vs Downsampled",
    sub: "10s detail vs 1m / 1hr rollups",
    points: [
      "Raw 10s points catch micro-spikes during live incidents",
      "1-min & 1-hr rollups shrink 1-year storage by 85%+",
      "Store min, max, sum & count — never average averages!",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Keeping 10-second raw data for a full year is wasteful and makes 1-year dashboards scan billions of points. Keep raw points for 7 days, then downsample into 1-minute (30d) and 1-hour (1yr) rollups preserving min/max/sum/count.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · High Cardinality",
    state: "The #1 TSDB Killer",
    tone: "warn" as const,
    title: "3/4 · High Cardinality Trap",
    sub: "Bounded tags vs unbounded IDs",
    points: [
      "Bad tag: user_id or request_id → millions of series!",
      "Inverted index explodes RAM (Out-Of-Memory crash)",
      "Fix: cap labels to enums (region, service, status) + drop rules",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Every unique combination of (metric_name + tags) creates a new time-series in the TSDB inverted index. Putting user_id or order_id as a tag creates millions of series and OOM-kills the database! Enforce strict cardinality quotas at the collector.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Alert Fatigue",
    state: "Signal over Noise",
    tone: "bad" as const,
    title: "4/4 · Stopping Alert Fatigue",
    sub: "Noisy blips vs actionable pages",
    points: [
      "Single-sample spike wakes on-call for 2-sec GC pauses",
      "Require sustained breach (e.g., CPU > 85% for 3 mins)",
      "Group & dedupe correlated alerts + route low-sev to Slack",
    ],
    fill: "#fce0dc",
    stroke: "#a8402f",
    note: "If engineers get paged 20 times a night for brief blips, they start ignoring real outages. Use sustained evaluation windows (for: 3m), group correlated pod failures into one incident, and only wake phones for customer-facing SLO breaches.",
    anchor: { x: 505, y: 256 },
  },
];

export function MetricsTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 classic Metrics &amp; Monitoring trade-offs interviewers probe: Pull vs Push, Raw vs Downsampled rollups, High Cardinality index explosions, and preventing 3 AM Alert Fatigue.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Metrics &amp; Monitoring Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Metrics trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Pull vs Push, Raw vs Downsampled, High Cardinality, and Alert Fatigue">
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
 * 5. STEP 6 — CHOOSE THE RIGHT MONITORING PROFILE (moments: 4)
 * ========================================================================== */

const METRICS_CHOOSE_CASES = [
  {
    id: "k8s",
    title: "1 · Kubernetes Cluster",
    signal: "Dynamic pods scaling up & down every minute across nodes",
    winner: "pull" as const,
    winnerTone: "client" as const,
    winnerLabel: "Pull + Discovery",
    winnerTools: "Prometheus · Service Discovery · /metrics",
    why: "Pull scraping paired with Kubernetes Service Discovery automatically finds new pods, controls scrape rate for backpressure, and immediately flags unreachable pods as down.",
    switchLater: "Add remote-write to a central sharded TSDB (Thanos/Mimir) once you grow beyond a single cluster or need 1-year retention.",
    pullNote: "Winner! Auto-discovers pods + built-in health check",
    pushNote: "Harder to detect silently crashed pods",
    alertNote: "Pair with alerting after metrics are scraped",
  },
  {
    id: "batch",
    title: "2 · Short Batch Jobs",
    signal: "5-second cron & serverless Lambda scripts that exit fast",
    winner: "push" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Push Gateway",
    winnerTools: "Push Agent · Kafka · StatsD",
    why: "A 5-second job finishes before a 15-second pull scraper ever visits it. Pushing final duration & row-count metrics on exit guarantees zero missed runs.",
    switchLater: "Aggregate push counters in a local collector or StatsD daemon if thousands of jobs push simultaneously.",
    pullNote: "Misses short jobs that exit between scrapes!",
    pushNote: "Winner! Captures exit metrics before process ends",
    alertNote: "Add dead-man's-switch alert if cron never pushes",
  },
  {
    id: "saas",
    title: "3 · SaaS Dashboards",
    signal: "1-year multi-tenant trend charts loaded by 500+ users",
    winner: "push" as const,
    winnerTone: "server" as const,
    winnerLabel: "Rollups + Redis",
    winnerTools: "1m/1hr Rollups · S3 · Query Cache",
    why: "Pre-computed 1-minute and 1-hour rollups plus a Redis query cache let 1-year SaaS (Software as a Service) dashboards render in < 200 ms without scanning raw 10-second chunks.",
    switchLater: "Enforce per-tenant cardinality quotas and query rate limits so one noisy customer cannot slow down others.",
    pullNote: "Raw 10s scrape data is too slow for 1-yr charts",
    pushNote: "Winner! Downsampled rollups + Redis < 200 ms",
    alertNote: "Dashboards are read-focused, not paging",
  },
  {
    id: "slo",
    title: "4 · Real-Time SLO Alerts",
    signal: "Checkout outage must wake on-call in < 30s with zero noise",
    winner: "alert" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Isolated Alerts",
    winnerTools: "Sustained Window · Dedupe · PagerDuty",
    why: "Run Alert Evaluator on a dedicated path with sustained windows (for: 3m), grouping, and deduplication so critical SLO (Service Level Objective) breaches page in < 30s without 3 AM flapping.",
    switchLater: "Add multi-burn-rate error-budget alerts once basic threshold alerts are stable.",
    pullNote: "Collection alone cannot dedupe or page phones",
    pushNote: "Rollups are too delayed for < 30s critical pages",
    alertNote: "Winner! Isolated < 30s eval + sustained dedupe",
  },
] as const;

export function MetricsChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), METRICS_CHOOSE_CASES.length - 1);
  const c = METRICS_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "pull",
      label: "Pull Scraper + Service Discovery",
      icon: "/icons/metrics/gauge-chart.jpg",
      y: 18,
      note: c.pullNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "pull",
    },
    {
      key: "push",
      label: idx === 2 ? "Downsampled Rollups + Redis Cache" : "Push Gateway + Rollup Query Cache",
      icon: "/icons/storage/server-node.jpg",
      y: 74,
      note: c.pushNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "push",
    },
    {
      key: "alert",
      label: "Isolated Alert Engine + Dedupe",
      icon: "/icons/metrics/alert-siren.jpg",
      y: 130,
      note: c.alertNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "alert",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world monitoring scenarios — Kubernetes clusters, short batch jobs, SaaS dashboards, and real-time SLO (Service Level Objective) alerts — to the winning architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {METRICS_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning metrics architecture comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">{c.title}</text>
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
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Metrics Platform Hub: Start with sizing (100K hosts, 100M metrics/min ≈ 1.67M writes/sec, ~290 GB/day with Gorilla compression), then walk the 3 branches — Pull/Push + Kafka Ingest, TSDB + Rollups, and Cached Dashboards + Isolated < 30s Alerts.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Pull vs Push",
    say: "Point at Branch 1 (Ingest & Buffer): Use Pull scraping (Prometheus) for long-lived services and Kubernetes pods because it gives natural backpressure and instant liveness detection, and add a Pushgateway for short-lived batch/Lambda jobs — both buffered through Apache Kafka.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · High Cardinality",
    say: "Point above Branch 1 wire: Unbounded labels like user_id or request_id explode the TSDB inverted index and OOM-crash memory. Enforce strict label allowlists (region, service, status_code) and per-service series quotas at the collector layer.",
    anchor: { x: 266, y: 34 },
  },
  {
    label: "Q3 · Storage Cost",
    say: "Point at Branch 2 (TSDB & Rollups): Gorilla delta-of-delta + XOR compression cuts daily raw storage 8× (2.3 TB → ~290 GB/day). Then async downsamplers roll 10s data (7d Hot SSD) into 1-min (30d Warm) and 1-hour (1yr Cold S3), saving 85%+!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Missed Alerts",
    say: "Point at Branch 3 (Query & Alerts): Isolate the Alert Evaluator from heavy dashboard queries so a 1-year graph can never delay a page. Run redundant evaluators with dead-man's-switch heartbeats, sustained windows (for: 3m), and deduplication to prevent both missed pages and alert fatigue.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Pull vs Push — which collection model should we choose?",
    a: "Use Pull for long-lived services/K8s (backpressure + liveness checks) and Pushgateway for short-lived batch/serverless jobs — buffered through Kafka.",
  },
  {
    tab: 2,
    q: "Q2 · What happens if a developer adds user_id as a metric tag?",
    a: "High cardinality explodes the TSDB inverted index and OOM-kills memory! Enforce bounded tag allowlists and per-service series quotas at the collector.",
  },
  {
    tab: 3,
    q: "Q3 · How do you store 100M metrics/min for 1 year without huge bills?",
    a: "Gorilla compression (~2 B/pt) shrinks raw data 8×, and tiered downsampling (10s Hot 7d → 1m Warm 30d → 1hr Cold S3 1yr) cuts costs by 85%+.",
  },
  {
    tab: 4,
    q: "Q4 · How do you guarantee critical alerts never get missed or delayed?",
    a: "Decouple Alert Evaluator from dashboards, run active-active replicas with a dead-man's-switch heartbeat, sustained windows, and alert deduplication.",
  },
] as const;

const PITCH_30S =
  "A Metrics & Monitoring platform is massively write-heavy: monitoring 100,000 servers at 1,000 metrics/min generates 100 million data points/minute (~1.67M writes/sec) versus ~10,000 dashboard and alert reads/sec. On the write path, we support Pull scraping with service discovery for long-lived services plus a Pushgateway for short-lived batch jobs, buffering spikes in Apache Kafka before writing append-only Gorilla-compressed (~2 bytes/point) chunks into a sharded TSDB (Time-Series Database) while enforcing collector cardinality caps so unbounded tags never OOM-crash the index. Background downsamplers roll 10-second Hot SSD data (7d) into 1-minute Warm (30d) and 1-hour Cold S3 rollups (1yr), cutting storage costs by 85%+. On the read path, Redis caches recent dashboard windows for < 200 ms Grafana graphs, while an isolated, redundant Alert Evaluator checks sustained thresholds and deduplicates incidents to page on-call in under 30 seconds.";

const MEMORY_PILLS = [
  "100K Hosts · 100M/min (1.67M W/s)",
  "Write-Heavy 167:1 → Kafka + TSDB",
  "Gorilla ~2 B/pt (2.3 TB → 290 GB/d)",
  "Hot 7d (10s) → Warm 30d (1m) → Cold 1yr (1h)",
  "Cap Cardinality (No user_id Tags!)",
  "Isolated Alerts + Sustained Window (< 30s)",
];

export function MetricsInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showIngest = idx === 0 || idx === 1 || idx === 2;
  const showStorage = idx === 0 || idx === 3;
  const showAlerts = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Metrics &amp; Monitoring whiteboard: connect the core platform to Ingest &amp; Cardinality Guard, TSDB Compression &amp; Rollups, and Cached Dashboards + Isolated &lt; 30s Alerts.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Metrics Platform hub to Ingest and Buffer, TSDB and Rollups, and Query and Alerts">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Metrics Platform Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/metrics/gauge-chart.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Metrics Platform</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">100K Hosts · 1.67M/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showIngest ? "#b7852b" : "#d6cfc4"} strokeWidth={showIngest ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showStorage ? "#4f3285" : "#d6cfc4"} strokeWidth={showStorage ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showAlerts ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showAlerts ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE badges */}
          {showIngest && idx !== 2 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showStorage && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showAlerts && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q2 High Cardinality badge on Branch 1 wire */}
          {idx === 2 && (
            <g>
              <rect x="196" y="42" width="142" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="267" y="57" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7c271b">
                Cap Tags · No user_id!
              </text>
            </g>
          )}

          {/* Branch 1: Ingest & Buffer */}
          <g opacity={showIngest ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 || idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Ingest &amp; Buffer</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Pull/Push · Kafka · Cardinality Cap</text>
          </g>

          {/* Branch 2: TSDB & Rollups */}
          <g opacity={showStorage ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/metrics/gauge-chart.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#4f3285">2 · TSDB &amp; Rollups</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">Gorilla ~2 B/pt · Hot / Warm / Cold S3</text>
          </g>

          {/* Branch 3: Query & Alerts */}
          <g opacity={showAlerts ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/metrics/alert-siren.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Query &amp; Alerts</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Redis Cache · Isolated &lt; 30s Pager</text>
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
          <small>Step 1 · Size It</small>
          <span>State 100K hosts, 100M metrics/min (1.67M W/s), 167:1 write-heavy, ~290 GB/day Gorilla.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Buffer &amp; Tier</small>
          <span>Pull/Push → Kafka → TSDB shards + Hot (10s) / Warm (1m) / Cold S3 (1h) rollups.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Guard &amp; Page</small>
          <span>Cap tag cardinality, cache dashboards in Redis, and isolate redundant &lt; 30s alert rules.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Metrics ingestion is 167:1 write-heavy (~1.67M writes/sec), so I buffer Pull/Push traffic in Kafka, store Gorilla-compressed chunks (~2 B/pt) in a sharded TSDB with 10s/1m/1h downsampling, enforce tag cardinality caps, and isolate redundant alert evaluators from dashboard queries.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will write every server metric directly into a single PostgreSQL table with user_id as a tag and fire a PagerDuty alert whenever a single sample crosses 85%.&rdquo;
        </div>
      </div>
    </div>
  );
}
