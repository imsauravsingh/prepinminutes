"use client";

/*
 * Bespoke white-stage visual scenes for SLA, SLO & SLI (latency-throughput-slos):
 *   1. SloPillarsScene   (Step 1, moments: 3) — SLI, SLO, SLA cards + dynamic At a glance 4-pointer card
 *   2. SloMetricsScene   (Step 2, moments: 4) — Availability, Latency & Freshness, QPS, Where to Measure
 *   3. SloTailScene      (Step 3, moments: 4) — Mean Lies, Merge Histograms, Fan-out, Request Hedging
 *   4. SloBudgetScene    (Step 4, moments: 4) — Budget Math, Burn Rate Alerts, Blip vs Outage, Freeze Policy
 *   5. SloChooseScene    (Step 5, moments: 4) — 4 real-world SLO scenarios + animated winning action
 *   6. SloInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./SloScene.module.css";

/* ============================================================================
 * 1. STEP 1 — SLI, SLO & SLA PILLARS (moments: 3)
 * ========================================================================== */

const SLO_PILLARS = [
  {
    id: "client" as const,
    title: "1 · SLI (Measure)",
    icon: "/icons/slo/sli-gauge.jpg",
    badge: "1 of 3",
    meta: "The live ratio that measures real user happiness right now",
    heading: "SLI (Service Level Indicator) — At a glance",
    tag: "Good ÷ Valid Events",
    pointers: [
      { label: "Everyday analogy", text: "Your car speedometer showing 58 mph right this second — just a live reading." },
      { label: "Golden formula", text: "Good events divided by valid events (exclude 4xx Client Errors like typos from server blame)." },
      { label: "Common picks", text: "Availability (% non-5xx Server Errors), latency (% under 300 ms), and data freshness (% under 5 s)." },
      { label: "Golden rule", text: "Measure as close to the user as possible so DNS (Domain Name System), TLS (Transport Layer Security), and edge drops are visible." },
    ],
    pro: "Turns vague 'feels slow' complaints into one objective percentage everyone agrees on.",
    con: "Measuring only CPU (Central Processing Unit) or single-host metrics hides broken user journeys and network drops.",
  },
  {
    id: "server" as const,
    title: "2 · SLO (Target)",
    icon: "/icons/slo/slo-target.jpg",
    badge: "2 of 3",
    meta: "Your team's internal goal over a rolling window (e.g. 99.9% over 30 days)",
    heading: "SLO (Service Level Objective) — At a glance",
    tag: "Internal Goal · 30d Window",
    pointers: [
      { label: "Everyday analogy", text: "The 60 mph speed limit you aim to stay under on the highway." },
      { label: "Concrete shape", text: "99.9% of valid checkout requests succeed in under 300 ms over a rolling 30-day window." },
      { label: "Unlocks budget", text: "100% minus SLO (Service Level Objective) equals your Error Budget (0.1% allowed failures = 43.2 min/month)." },
      { label: "Why not 100%?", text: "Chasing 100% freezes releases and explodes infrastructure cost with diminishing returns." },
    ],
    pro: "Balances feature velocity with reliability using clear data instead of gut arguments.",
    con: "Setting an SLO (Service Level Objective) tighter than users notice wastes engineering time and triggers false pages.",
  },
  {
    id: "warn" as const,
    title: "3 · SLA (Contract)",
    icon: "/icons/acid/ledger.jpg",
    badge: "3 of 3",
    meta: "The legal promise to paying customers with refunds or credits if broken",
    heading: "SLA (Service Level Agreement) — At a glance",
    tag: "Legal Contract · Refunds",
    pointers: [
      { label: "Everyday analogy", text: "The pizza shop guarantee: delivered in 45 minutes or your pie is free." },
      { label: "Always looser", text: "Keep your internal SLO (Service Level Objective) stricter than your external SLA (Service Level Agreement), e.g. 99.95% SLO vs 99.9% SLA." },
      { label: "Why a buffer?", text: "Your team gets paged and fixes trouble well before legal credits are ever owed." },
      { label: "Who writes it", text: "Product and legal own SLA (Service Level Agreement) terms; engineering owns SLIs (Service Level Indicators) and SLOs (Service Level Objectives) to stay safely above." },
    ],
    pro: "Builds enterprise trust with clear, verifiable uptime commitments and safety headroom.",
    con: "Promising a 99.99% SLA (Service Level Agreement) when a dependency only gives 99.9% guarantees monthly refund payouts.",
  },
] as const;

export function SloPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SLO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SLO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate the live measurement — SLI (Service Level Indicator), your team&apos;s internal target — SLO (Service Level Objective), and the legal customer contract — SLA (Service Level Agreement) so engineering stays ahead of outages!
        </span>
      </div>

      <div className={s.grid3}>
        {SLO_PILLARS.map((t, i) => {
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
 * 2. STEP 2 — CORE SLI METRICS & PROBE PLACEMENT (moments: 4)
 * ========================================================================== */

const METRIC_STEPS = [
  {
    pill: "1 · Availability",
    state: "good ÷ valid (no 4xx)",
    tone: "ok" as const,
    note: "Availability is good requests divided by valid requests. Exclude 4xx (Client Errors) like bad passwords so a user typo does not burn your server SLO (Service Level Objective)!",
    anchor: { x: 339, y: 40 },
  },
  {
    pill: "2 · Latency & Freshness",
    state: "<300 ms · <5 s fresh",
    tone: "info" as const,
    note: "Request-response APIs (Application Programming Interfaces) track latency (% finished under 300 ms). Feeds, caches, and search indexes track freshness (% served with data newer than 5 seconds).",
    anchor: { x: 185, y: 40 },
  },
  {
    pill: "3 · Throughput (QPS)",
    state: "QPS vs latency knee",
    tone: "warn" as const,
    note: "Throughput — QPS (Queries Per Second) / RPS (Requests Per Second) — measures capacity, not happiness by itself. Watch the hockey-stick knee: past ~80% CPU (Central Processing Unit) or DB (Database) saturation, adding 10% more QPS makes p99 (99th percentile) latency skyrocket!",
    anchor: { x: 455, y: 36 },
  },
  {
    pill: "4 · Where to Measure",
    state: "Client vs LB vs Server",
    tone: "db" as const,
    note: "Server logs miss DNS (Domain Name System), TLS (Transport Layer Security), and LB (Load Balancer) drops. Load Balancer metrics are the practical default; add client RUM (Real User Monitoring) via a browser/mobile SDK (Software Development Kit) or synthetic probes to catch edge and ISP (Internet Service Provider) outages.",
    anchor: { x: 339, y: 48 },
  },
];

export function SloMetricsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Pick the exact SLI (Service Level Indicator) formula for your workload — Availability, Latency/Freshness, and QPS (Queries Per Second) saturation — and place probes where real user pain actually happens.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Core SLIs &amp; Probe Placement</span>
            <span className={s.stageBadge} data-tone="client">Ratio · Latency · Probes</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Core SLI metrics covering availability ratio, latency and freshness thresholds, QPS saturation curve, and probe placement">
              {/* Dynamic PanelLink anchor flush on top center rim of target node */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: AVAILABILITY (good / valid, 4xx excluded) */}
              {idx === 0 && (
                <>
                  {/* Main Availability Ratio Card */}
                  <rect x="28" y="40" width="624" height="196" rx="16" fill="#f5fbf0" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/slo/sli-gauge.jpg" x="46" y="56" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="114" y="76" fontSize="13" fontWeight="800" fill="#244019">
                    Availability SLI = Good Requests ÷ Valid Requests
                  </text>
                  <text x="114" y="96" fontSize="10.2" fontWeight="700" fill="#4f473f">
                    99,920 good (2xx/3xx) ÷ 100,000 valid = 99.92%  (meets 99.9% SLO ✓)
                  </text>

                  {/* Animated flow dot along ratio bar BEFORE pills */}
                  <path d="M 52 138 L 494 138" stroke="none" fill="none" />
                  <rect x="48" y="122" width="446" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.5s" path="M 60 138 L 480 138" />
                  </circle>
                  <text x="271" y="142" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    99,920 Good (2xx / 3xx) — 99.92%
                  </text>

                  {/* 5xx failure slice */}
                  <rect x="498" y="122" width="134" height="32" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="565" y="142" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">
                    80 Server 5xx ✕
                  </text>

                  {/* Excluded 4xx pill */}
                  <rect x="48" y="172" width="584" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" strokeDasharray="5 4" />
                  <text x="340" y="191" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    Excluded: 1,450 Client 4xx Errors (bad password, missing fields, 404)
                  </text>
                  <text x="340" y="207" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#5b534a">
                    User mistakes are not server outages — keep 4xx Client Errors out of availability math!
                  </text>
                </>
              )}

              {/* STEP 2: LATENCY & FRESHNESS */}
              {idx === 1 && (
                <>
                  {/* Left card: Latency */}
                  <rect x="24" y="40" width="322" height="196" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="185" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">
                    API Latency SLI (&lt;300 ms)
                  </text>
                  <text x="185" y="86" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Request-response endpoints (Checkout, Search)
                  </text>
                  <path d="M 48 122 L 320 122" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 48 122 L 320 122" />
                  </circle>
                  <rect x="44" y="140" width="212" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="150" y="159" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    99.4% &lt; 300 ms ✓
                  </text>
                  <rect x="262" y="140" width="64" height="30" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="294" y="159" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                    0.6% slow
                  </text>
                  <rect x="44" y="184" width="282" height="34" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="185" y="205" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#1e3568">
                    Good = response returned in under 300 ms
                  </text>

                  {/* Right card: Freshness */}
                  <rect x="364" y="40" width="292" height="196" rx="16" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="510" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4f3285">
                    Data Freshness SLI (&lt;5 s)
                  </text>
                  <text x="510" y="86" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Feeds, caches, &amp; async pipelines
                  </text>
                  <path d="M 388 122 L 632 122" stroke="#4f3285" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.8s" path="M 388 122 L 632 122" />
                  </circle>
                  <rect x="384" y="140" width="252" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="510" y="159" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    99.1% data updated &lt; 5 s ago ✓
                  </text>
                  <rect x="384" y="184" width="252" height="34" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="510" y="205" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f3285">
                    Fast 20 ms reply is useless if data is 1h stale!
                  </text>
                </>
              )}

              {/* STEP 3: THROUGHPUT (QPS) VS LATENCY CURVE */}
              {idx === 2 && (
                <>
                  {/* Left: QPS Gauge card */}
                  <rect x="22" y="46" width="184" height="184" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/slo/sli-gauge.jpg" x="78" y="58" width="72" height="72" style={{ mixBlendMode: "multiply" }} />
                  <text x="114" y="148" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Throughput (QPS)</text>
                  <text x="114" y="166" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">8,000 req/s = knee</text>
                  <rect x="38" y="180" width="152" height="34" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="114" y="196" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Past 80% saturation:</text>
                  <text x="114" y="209" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">queues explode p99!</text>

                  {/* Right: Hockey-stick QPS vs Latency curve */}
                  <rect x="234" y="36" width="424" height="198" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="254" y="60" fontSize="12" fontWeight="800" fill="#2a2622">
                    Latency vs QPS Saturation Curve (Hockey Stick)
                  </text>

                  {/* Axes */}
                  <line x1="274" y1="196" x2="626" y2="196" stroke="#2a2622" strokeWidth="1.6" />
                  <line x1="274" y1="76" x2="274" y2="196" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="254" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a" transform="rotate(-90 254 138)">p99 ms</text>
                  <text x="450" y="218" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b534a">Throughput (QPS) →</text>

                  {/* Safe zone shading & danger zone */}
                  <rect x="275" y="78" width="225" height="117" fill="#e2f2d7" opacity="0.45" />
                  <rect x="500" y="78" width="124" height="117" fill="#fce0dc" opacity="0.55" />
                  <line x1="500" y1="78" x2="500" y2="196" stroke="#a8402f" strokeWidth="1.6" strokeDasharray="4 3" />

                  {/* Curve path + animated dot BEFORE pills */}
                  <path d="M 278 184 L 380 180 Q 486 176 516 146 T 602 82" stroke="#a8402f" strokeWidth="3" fill="none" />
                  <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.6s" path="M 278 184 L 380 180 Q 486 176 516 146 T 602 82" />
                  </circle>

                  {/* Labels */}
                  <rect x="292" y="90" width="142" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="363" y="105" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Flat &amp; fast (~80 ms)</text>

                  <rect x="510" y="106" width="106" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="563" y="121" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Knee! 2,000 ms+</text>
                </>
              )}

              {/* STEP 4: WHERE TO MEASURE (CLIENT VS LB VS SERVER) */}
              {idx === 3 && (
                <>
                  {/* Wires */}
                  <path d="M 192 126 L 246 126" stroke="#2a2622" strokeWidth="2.4" fill="none" />
                  <path d="M 434 126 L 488 126" stroke="#2a2622" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 192 126 L 246 126" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 434 126 L 488 126" />
                  </circle>

                  {/* Node 1: Client / RUM */}
                  <rect x="20" y="48" width="172" height="156" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="106" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">1. Client / RUM</text>
                  <text x="106" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Real User Monitoring SDK</text>
                  <rect x="34" y="110" width="144" height="40" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="106" y="127" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Catches DNS, TLS, CDN</text>
                  <text x="106" y="142" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Noisy on flaky mobile</text>
                  <rect x="44" y="162" width="124" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="106" y="177" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Truest user view ✓</text>

                  {/* Node 2: Load Balancer (Best Default!) */}
                  <rect x="246" y="48" width="188" height="156" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2.2" />
                  <text x="340" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">2. Load Balancer ★</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">Practical Default</text>
                  <rect x="260" y="110" width="160" height="40" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="340" y="127" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Sees 502 Bad Gateway</text>
                  <text x="340" y="142" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Clean, zero client noise</text>
                  <rect x="272" y="162" width="136" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="340" y="177" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">Best primary SLI ✓</text>

                  {/* Node 3: App Server */}
                  <rect x="488" y="48" width="172" height="156" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/storage/server-node.jpg" x="550" y="54" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
                  <text x="574" y="116" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">3. App Server</text>
                  <rect x="502" y="126" width="144" height="34" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="574" y="141" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Blind to dropped</text>
                  <text x="574" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">packets &amp; timeouts!</text>
                  <rect x="514" y="168" width="120" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="574" y="182" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Never rely alone ✕</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Core SLI metric steps">
                {METRIC_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={`${s.pill} ${s.pillCompact}`} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Good / Default probe</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Latency / Real User Monitoring (RUM)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Excluded 4xx (Client) / QPS</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />5xx (Server) / Blind spot</span>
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
 * 3. STEP 3 — TAIL LATENCY, HISTOGRAMS, FAN-OUT & HEDGING (moments: 4)
 * ========================================================================== */

const TAIL_STEPS = [
  {
    pill: "1 · Mean Lies",
    state: "Mean 158 vs p99 3,000 ms",
    tone: "bad" as const,
    note: "Take 98 fast requests at 100 ms and 2 stalled requests at 3,000 ms. The average (158 ms), p50 (50th percentile, 100 ms), and p95 (95th percentile, 100 ms) look green — only p99 (99th percentile, 3,000 ms) exposes the user pain!",
    anchor: { x: 547, y: 40 },
  },
  {
    pill: "2 · Merge Histograms",
    state: "Merged p99 = 600 ms",
    tone: "info" as const,
    note: "Never average percentiles across servers! Host A (900 reqs @ 400 ms) + Host B (100 reqs @ 2,000 ms) naively averages to 1,200 ms — merging raw bucket histograms yields the true 600 ms p99 (99th percentile).",
    anchor: { x: 515, y: 40 },
  },
  {
    pill: "3 · Fan-out (1−0.99^N)",
    state: "1% → 9.6% → 63.4%",
    tone: "warn" as const,
    note: "Even if each microservice has a tiny 1% chance of being slow, calling N=10 services in parallel hits a slow tail 9.6% of the time — and N=100 services hits it 63.4% of the time!",
    anchor: { x: 339, y: 36 },
  },
  {
    pill: "4 · Request Hedging",
    state: "+4.99% load → 0.01% slow",
    tone: "ok" as const,
    note: "Wait until p95 (95th percentile), then fire one duplicate read to another replica and take the faster reply. Extra traffic stays tiny (+4.99%), while the chance BOTH are p99 (99th percentile) slow drops to 0.01%!",
    anchor: { x: 339, y: 40 },
  },
];

export function SloTailScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TAIL_STEPS.length - 1);
  const step = TAIL_STEPS[idx];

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
          See why averages hide slow outliers, how to merge bucket histograms across hosts, why fan-out amplifies tail latency, and how request hedging cuts p99 (99th percentile) latency!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Tail Latency (p99), Histograms &amp; Hedging</span>
            <span className={s.stageBadge} data-tone="warn">p99 · Fan-out · Hedge</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Tail latency math showing mean vs p99, merging histograms, fan-out amplification, and request hedging">
              {/* Dynamic PanelLink anchor flush on top center rim of target node */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: MEAN LIES */}
              {idx === 0 && (
                <>
                  {/* Left: 100 Requests breakdown */}
                  <rect x="22" y="40" width="380" height="196" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="42" y="66" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    100 Checkout Requests (Same Batch)
                  </text>

                  {/* 98 fast bar */}
                  <rect x="42" y="84" width="340" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="56" y="103" fontSize="10.6" fontWeight="800" fill="#244019">98 Fast Requests = 100 ms each</text>
                  <text x="56" y="119" fontSize="9.3" fontWeight="700" fill="#4f473f">p50 = 100 ms · p95 = 100 ms (looks totally fine!)</text>

                  {/* 2 slow bar */}
                  <rect x="42" y="140" width="340" height="44" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="56" y="159" fontSize="10.6" fontWeight="800" fill="#a8402f">2 Stalled Requests = 3,000 ms each!</text>
                  <text x="56" y="175" fontSize="9.1" fontWeight="700" fill="#7c271b">Garbage-collection pause or cold Database lock</text>

                  {/* Mean callout */}
                  <rect x="42" y="196" width="340" height="28" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="212" y="214" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Mean = (98×100 + 2×3,000) ÷ 100 = 158 ms (hides the 3s stall!)
                  </text>

                  {/* Right: p99 Spotlight */}
                  <path d="M 402 138 L 436 138" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 402 138 L 436 138" />
                  </circle>

                  <rect x="436" y="40" width="224" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.2" />
                  <text x="548" y="72" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7c271b">
                    p99 Catches It!
                  </text>
                  <rect x="458" y="88" width="180" height="44" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="548" y="108" textAnchor="middle" fontSize="15" fontWeight="800" fill="#a8402f">p99 = 3,000 ms</text>
                  <text x="548" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">30× slower than p50!</text>

                  <rect x="458" y="146" width="180" height="32" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="548" y="166" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Mean: 158 ms (Lies)</text>

                  <rect x="458" y="188" width="180" height="32" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="548" y="208" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">p50 / p95: 100 ms</text>
                </>
              )}

              {/* STEP 2: MERGE HISTOGRAMS */}
              {idx === 1 && (
                <>
                  {/* Host A */}
                  <rect x="20" y="34" width="246" height="88" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
                  <image href="/icons/storage/server-node.jpg" x="30" y="48" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="64" fontSize="11.8" fontWeight="800" fill="#1e3568">Host A (Busy)</text>
                  <text x="92" y="83" fontSize="10" fontWeight="700" fill="#2a2622">900 reqs @ 400 ms</text>
                  <text x="92" y="101" fontSize="9.2" fontWeight="700" fill="#4f473f">Host A p99 = 400 ms</text>

                  {/* Host B */}
                  <rect x="20" y="142" width="246" height="88" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.7" />
                  <image href="/icons/storage/server-node.jpg" x="30" y="156" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="92" y="172" fontSize="11.8" fontWeight="800" fill="#6b4910">Host B (Quiet)</text>
                  <text x="92" y="191" fontSize="10" fontWeight="700" fill="#2a2622">100 reqs @ 2,000 ms</text>
                  <text x="92" y="209" fontSize="9.2" fontWeight="700" fill="#4f473f">Host B p99 = 2,000 ms</text>

                  {/* Wires into Merged Histogram */}
                  <path d="M 266 78 L 372 118" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 266 186 L 372 146" stroke="#6b4910" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 266 78 L 372 118" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 266 186 L 372 146" />
                  </circle>

                  {/* Right: Merged Bucket Histogram */}
                  <rect x="372" y="40" width="288" height="192" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2.2" />
                  <text x="516" y="66" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    Merged Bucket Histogram ✓
                  </text>
                  <text x="516" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Sum raw bucket counts across all 1,000 reqs
                  </text>

                  {/* Mini bucket bars */}
                  <rect x="392" y="98" width="248" height="28" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <rect x="396" y="102" width="180" height="20" rx="6" fill="#dfebf9" />
                  <text x="404" y="116" fontSize="9.3" fontWeight="800" fill="#1e3568">≤500 ms bucket: 900 reqs</text>

                  <rect x="392" y="132" width="248" height="28" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <rect x="396" y="136" width="54" height="20" rx="6" fill="#fff3d6" />
                  <text x="404" y="150" fontSize="9.3" fontWeight="800" fill="#6b4910">&gt;500 ms bucket: 100 reqs</text>

                  <rect x="392" y="170" width="248" height="24" rx="12" fill="#244019" />
                  <text x="516" y="185" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#fff">
                    True Fleet p99 = 600 ms ✓
                  </text>
                  <text x="516" y="216" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">
                    ✕ Wrong naive avg of p99s: (400+2,000)÷2 = 1,200 ms!
                  </text>
                </>
              )}

              {/* STEP 3: FAN-OUT AMPLIFICATION (1 - 0.99^N) */}
              {idx === 2 && (
                <>
                  <rect x="24" y="36" width="632" height="200" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="64" textAnchor="middle" fontSize="12.8" fontWeight="800" fill="#6b4910">
                    Fan-out Amplification: P(at least 1 slow call) = 1 − 0.99^N
                  </text>
                  <text x="340" y="82" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#4f473f">
                    Each backend service is 99% fast (only 1% slow), yet parallel calls multiply the tail!
                  </text>

                  {/* 3 horizontal fan-out bars */}
                  {[
                    { label: "N = 1 service", pct: "1.0% slow", barW: 36, fill: "#e2f2d7", stroke: "#244019", y: 102 },
                    { label: "N = 10 services", pct: "9.6% slow", barW: 118, fill: "#fee6cc", stroke: "#7a4414", y: 144 },
                    { label: "N = 100 services", pct: "63.4% slow!", barW: 396, fill: "#fce0dc", stroke: "#a8402f", y: 186 },
                  ].map((row) => (
                    <g key={row.label}>
                      <rect x="44" y={row.y} width="592" height="32" rx="10" fill="#fff" stroke="#d6cfc4" strokeWidth="1.3" />
                      <text x="58" y={row.y + 20} fontSize="10.4" fontWeight="800" fill="#2a2622">{row.label}</text>
                      <rect x="176" y={row.y + 6} width={row.barW} height="20" rx="7" fill={row.fill} stroke={row.stroke} strokeWidth="1.4" />
                      <text x={186 + row.barW} y={row.y + 20} fontSize="10" fontWeight="800" fill={row.stroke}>
                        {row.pct}
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: REQUEST HEDGING */}
              {idx === 3 && (
                <>
                  {/* Left: Client / Caller */}
                  <rect x="20" y="62" width="140" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/slo/slo-target.jpg" x="58" y="72" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="90" y="154" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Caller API</text>
                  <text x="90" y="172" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Idempotent read</text>

                  {/* Wires */}
                  <path d="M 160 108 L 248 90 L 494 90" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 160 156 L 248 178 L 494 178" stroke="#244019" strokeWidth="2.6" fill="none" />

                  {/* Animated packets painted BEFORE status pills */}
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="-0.3s" path="M 160 108 L 248 90 L 494 90" />
                  </circle>
                  <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.5s" path="M 160 156 L 248 178 L 494 178" />
                  </circle>

                  {/* Center: Hedge Timer Box */}
                  <rect x="234" y="40" width="212" height="184" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="340" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Hedge After p95 Timer
                  </text>
                  <rect x="250" y="78" width="180" height="44" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="340" y="96" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">Req 1 stalled (&gt;p95)</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="9" fontWeight="600" fill="#7c271b">Don&apos;t wait 3,000 ms!</text>

                  <rect x="250" y="132" width="180" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="340" y="150" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Fire Req 2 to Replica B ✓</text>
                  <text x="340" y="166" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Return first fast reply</text>

                  <rect x="250" y="186" width="180" height="26" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="202" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                    +4.99% load → 0.01% slow!
                  </text>

                  {/* Right: Replicas */}
                  <rect x="494" y="48" width="166" height="76" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="577" y="78" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Replica A (GC Pause)</text>
                  <text x="577" y="98" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#a8402f">1% slow tail</text>

                  <rect x="494" y="140" width="166" height="76" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="577" y="170" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Replica B (Fast ✓)</text>
                  <text x="577" y="190" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Replies in 25 ms!</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Tail latency steps">
                {TAIL_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={`${s.pill} ${s.pillCompact}`} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Fast majority / Host A</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />p99 tail / Fan-out hit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Merged histogram / Hedge win</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Mean trap / Overhead</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TAIL_STEPS.map((st, i) => (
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
 * 4. STEP 4 — ERROR BUDGETS, BURN RATE ALERTS & FREEZE POLICY (moments: 4)
 * ========================================================================== */

const BUDGET_STEPS = [
  {
    pill: "1 · Budget Math",
    state: "99.9% = 43.2m · 99.999% = 26s",
    tone: "info" as const,
    note: "With 10M requests over 30 days: a 99.9% SLO (Service Level Objective) gives 43.2 min (10,000 errors), 99.99% gives 4.32 min (1,000 errors), and 99.999% gives just ~26 seconds (100 errors)!",
    anchor: { x: 451, y: 36 },
  },
  {
    pill: "2 · Burn Rate Alerts",
    state: "14.4×/1h+5m · 6×/6h+30m",
    tone: "bad" as const,
    note: "Page on burn rate, not tiny error blips! Multi-window alerts check BOTH a long window and short window: 14.4× over 1 hour + 5 min (2% budget) or 6× over 6 hours + 30 min (5% budget).",
    anchor: { x: 339, y: 34 },
  },
  {
    pill: "3 · Blip vs Real Outage",
    state: "1.2×/1h → No page!",
    tone: "ok" as const,
    note: "A 5-minute network blip burns only 1.2× over 1 hour and clears before the short window holds — so on-call sleeps! A real sustained 14.4× outage trips both windows and pages fast.",
    anchor: { x: 185, y: 40 },
  },
  {
    pill: "4 · Freeze Policy",
    state: "0% jar → Release freeze",
    tone: "warn" as const,
    note: "When the error budget jar hits 0% before day 30, feature launches pause automatically. Only rollbacks, P0 (Priority-Zero / Critical) security patches, and reliability fixes ship until budget recovers!",
    anchor: { x: 465, y: 44 },
  },
];

export function SloBudgetScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BUDGET_STEPS.length - 1);
  const step = BUDGET_STEPS[idx];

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
          Convert your SLO (Service Level Objective) into an Error Budget jar, alert with multi-window burn rates so brief blips never wake you, and enforce a fair release freeze when the jar runs dry.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Error Budgets &amp; Burn Rate Alerting</span>
            <span className={s.stageBadge} data-tone="server">Budget · Burn · Policy</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Error budget math table, multi-window burn rate alerts, blip vs real outage comparison, and release freeze policy">
              {/* Dynamic PanelLink anchor flush on top center rim of target node */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: BUDGET MATH */}
              {idx === 0 && (
                <>
                  <rect x="22" y="44" width="184" height="184" rx="15" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/slo/error-budget.jpg" x="78" y="56" width="72" height="72" style={{ mixBlendMode: "multiply" }} />
                  <text x="114" y="146" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Error Budget Jar</text>
                  <text x="114" y="164" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">10M reqs / 30 days</text>
                  <rect x="38" y="178" width="152" height="32" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="114" y="198" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Budget = 100% − SLO</text>

                  <path d="M 206 136 L 244 136" stroke="#6b4910" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 206 136 L 244 136" />
                  </circle>

                  <rect x="244" y="36" width="414" height="198" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="264" y="62" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    Each Extra Nine Cuts Your Budget 10×!
                  </text>
                  {[
                    { slo: "99.9% (3 nines)", time: "43.2 min / 30d", errs: "10,000 errs", barW: 162, fill: "#e2f2d7", stroke: "#244019" },
                    { slo: "99.99% (4 nines)", time: "4.32 min / 30d", errs: "1,000 errs", barW: 94, fill: "#fff3d6", stroke: "#6b4910" },
                    { slo: "99.999% (5 nines)", time: "~26 sec / 30d", errs: "100 errs", barW: 44, fill: "#fce0dc", stroke: "#a8402f" },
                  ].map((row, ri) => (
                    <g key={row.slo}>
                      <rect x="262" y={78 + ri * 48} width="378" height="38" rx="10" fill="#fff" stroke="#d6cfc4" strokeWidth="1.3" />
                      <text x="274" y={101 + ri * 48} fontSize="10.2" fontWeight="800" fill="#2a2622">{row.slo}</text>
                      <rect x="394" y={87 + ri * 48} width={row.barW} height="20" rx="7" fill={row.fill} stroke={row.stroke} strokeWidth="1.3" />
                      <text x="402" y={101 + ri * 48} fontSize="9.2" fontWeight="800" fill={row.stroke}>{row.time}</text>
                      <text x="628" y={101 + ri * 48} textAnchor="end" fontSize="9.2" fontWeight="700" fill="#5b534a">{row.errs}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: DUAL-WINDOW BURN RATE ALERTS */}
              {idx === 1 && (
                <>
                  {/* Fast Burn Alert */}
                  <rect x="24" y="34" width="632" height="92" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="44" y="58" fontSize="12" fontWeight="800" fill="#7c271b">
                    Fast Burn Page — 14.4× Burn Rate (Drains 2% of 30d budget in 1 hour!)
                  </text>
                  <rect x="44" y="70" width="214" height="40" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="151" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Long Window: 1h ≥ 14.4×</text>
                  <text x="151" y="103" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Confirms real budget drain</text>

                  <path d="M 258 90 L 314 90" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 258 90 L 314 90" />
                  </circle>

                  <rect x="314" y="70" width="214" height="40" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="421" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Short Window: 5m ≥ 14.4×</text>
                  <text x="421" y="103" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Confirms outage is STILL active</text>

                  <rect x="544" y="75" width="96" height="30" rx="15" fill="#a8402f" />
                  <text x="592" y="94" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">PAGE NOW!</text>

                  {/* Slow Burn Alert */}
                  <rect x="24" y="142" width="632" height="92" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="44" y="166" fontSize="12" fontWeight="800" fill="#6b4910">
                    Steady Burn Page — 6× Burn Rate (Drains 5% of 30d budget in 6 hours!)
                  </text>
                  <rect x="44" y="178" width="214" height="40" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="151" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Long Window: 6h ≥ 6×</text>
                  <text x="151" y="211" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Catches creeping regressions</text>

                  <path d="M 258 198 L 314 198" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.7s" path="M 258 198 L 314 198" />
                  </circle>

                  <rect x="314" y="178" width="214" height="40" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="421" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Short Window: 30m ≥ 6×</text>
                  <text x="421" y="211" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5b534a">Auto-resolves fast after fix</text>

                  <rect x="544" y="183" width="96" height="30" rx="15" fill="#b7852b" />
                  <text x="592" y="202" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">PAGE NOW!</text>
                </>
              )}

              {/* STEP 3: BLIP VS REAL OUTAGE */}
              {idx === 2 && (
                <>
                  {/* Left: 5-min Blip */}
                  <rect x="24" y="40" width="322" height="196" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="185" y="68" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    5-Min Network Blip (No Page ✓)
                  </text>
                  <text x="185" y="86" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    1h burn = 1.2× · Short 5m window already recovered
                  </text>

                  {/* Tiny spike graph */}
                  <rect x="44" y="102" width="282" height="68" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <path d="M 58 154 L 138 154 L 154 118 L 170 154 L 312 154" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.5s" path="M 58 154 L 138 154 L 154 118 L 170 154 L 312 154" />
                  </circle>
                  <text x="154" y="113" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Brief 5m spike</text>

                  <rect x="62" y="186" width="246" height="32" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="185" y="206" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    On-call sleeps · Budget safe (99.8% left)
                  </text>

                  {/* Right: Real Outage */}
                  <rect x="364" y="40" width="292" height="196" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="510" y="68" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#7c271b">
                    Real Bad Deploy (Page Now!)
                  </text>
                  <text x="510" y="86" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">
                    1h burn = 14.4× AND 5m burn = 14.4×
                  </text>

                  {/* Sustained cliff graph */}
                  <rect x="384" y="102" width="252" height="68" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <path d="M 398 154 L 444 154 L 456 116 L 622 116" stroke="#a8402f" strokeWidth="2.6" fill="none" />
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 398 154 L 444 154 L 456 116 L 622 116" />
                  </circle>
                  <text x="542" y="138" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">Sustained error cliff!</text>

                  <rect x="402" y="186" width="216" height="32" rx="12" fill="#a8402f" />
                  <text x="510" y="206" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#fff">
                    Page in 5m → Instant Rollback!
                  </text>
                </>
              )}

              {/* STEP 4: FREEZE POLICY */}
              {idx === 3 && (
                <>
                  {/* Left: Empty Error Budget Jar */}
                  <rect x="22" y="44" width="194" height="184" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <image href="/icons/slo/error-budget.jpg" x="83" y="54" width="72" height="72" style={{ mixBlendMode: "multiply" }} />
                  <text x="119" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">Budget Jar: 0% Left</text>
                  <text x="119" y="162" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">Exhausted on Day 20!</text>
                  <rect x="40" y="176" width="158" height="32" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="119" y="196" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">Trigger agreed policy →</text>

                  <path d="M 216 136 L 272 136" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 216 136 L 272 136" />
                  </circle>

                  {/* Right: Release Freeze Policy */}
                  <rect x="272" y="44" width="386" height="184" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="465" y="70" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">
                    Error Budget Freeze Policy (Pre-Agreed!)
                  </text>

                  <rect x="292" y="86" width="346" height="40" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="308" y="110" fontSize="10.2" fontWeight="800" fill="#a8402f">
                    ✕ PAUSED: New feature launches &amp; risky migrations
                  </text>

                  <rect x="292" y="136" width="346" height="40" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="308" y="160" fontSize="10.2" fontWeight="800" fill="#244019">
                    ✓ ALLOWED: Rollbacks, critical security &amp; reliability fixes
                  </text>

                  <text x="465" y="204" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">
                    Once rolling 30d budget turns positive again, feature deploys resume!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Error budget steps">
                {BUDGET_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={`${s.pill} ${s.pillCompact}`} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Nines budget math</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Fast burn / Empty jar</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Safe blip / Allowed fix</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Steady burn / Freeze policy</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BUDGET_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT SLO ACTION (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "healthy",
    title: "1 · 80% left (day 12)",
    signal: "Error budget is mostly full — users are happy and p99 (99th percentile) is green",
    winner: "ship" as const,
    winnerTone: "server" as const,
    winnerLabel: "Ship Features Fast",
    winnerTools: "Spend budget on velocity & tests",
    why: "An error budget is meant to be spent! With 80% budget left on day 12, ship new product features, run safe canary experiments, and move fast without extra bureaucracy.",
    watchOut: "Keep automated canary rollbacks enabled so one bad deploy does not burn the whole 80% in an hour.",
    shipNote: "Winner! Healthy budget → ship & innovate",
    freezeNote: "Overly cautious — stalls product delivery",
    ticketNote: "No reliability debt needs a ticket yet",
  },
  {
    id: "empty",
    title: "2 · 0% left (day 20)",
    signal: "Two big incidents emptied the 30-day error budget 10 days early",
    winner: "freeze" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Freeze Feature Deploys",
    winnerTools: "Reliability & critical fixes only",
    why: "Trigger the pre-agreed error budget policy: pause non-critical feature launches and shift the sprint to automated rollbacks, load tests, and fixing the root causes.",
    watchOut: "Never block P0 (Priority-Zero / Critical) security patches or bug fixes that improve reliability during a freeze.",
    shipNote: "Risky! More deploys will break customer SLA",
    freezeNote: "Winner! Pause features until budget recovers",
    ticketNote: "Too weak — needs an immediate deploy pause",
  },
  {
    id: "slowburn",
    title: "3 · 1× burn for 3d",
    signal: "Steady 1× burn rate — will exhaust budget in 30 days, not tonight",
    winner: "ticket" as const,
    winnerTone: "warn" as const,
    winnerLabel: "File Ticket, Don't Page",
    winnerTools: "Fix during work hours",
    why: "A 1× burn rate consumes only ~3.3% of your monthly budget per day. Waking an engineer at 3 AM causes burnout without urgency — file a priority ticket for business hours.",
    watchOut: "Reserve middle-of-the-night pages for high burn rates (14.4×/1h or 6×/6h) that threaten the monthly budget right now.",
    shipNote: "Ignoring it will quietly drain the full budget",
    freezeNote: "Overkill — plenty of runway left to fix",
    ticketNote: "Winner! Protect sleep; fix in business hours",
  },
  {
    id: "slaask",
    title: "4 · 99.99% SLA ask",
    signal: "Sales wants to sign a 99.99% SLA (Service Level Agreement) contract with a new enterprise buyer",
    winner: "buffer" as const,
    winnerTone: "client" as const,
    winnerLabel: "Buffer: SLO > SLA",
    winnerTools: "99.99% SLO → 99.9% SLA (or check deps)",
    why: "Never set your external legal SLA (Service Level Agreement) equal to your internal SLO (Service Level Objective)! Audit every downstream dependency first, and keep your internal SLO tighter (e.g., 99.99% SLO backing a 99.9% SLA) so you catch trouble before owing refunds.",
    watchOut: "If your database or payment provider only promises 99.9%, you cannot honestly promise 99.99% without multi-region fallback.",
    shipNote: "Signing blindly risks automatic refund payouts",
    freezeNote: "Not an outage — it is a contract design call",
    ticketNote: "Winner! Keep internal SLO stricter than SLA",
  },
] as const;

export function SloChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "ship",
      label: "Ship Features & Experiments",
      icon: "/icons/slo/slo-target.jpg",
      y: 18,
      note: c.shipNote,
      path: "M 164 91 L 260 91 L 260 44 L 330 44",
      isWin: c.winner === "ship",
    },
    {
      key: "freeze",
      label: "Freeze Deploys (Reliability Sprint)",
      icon: "/icons/slo/error-budget.jpg",
      y: 74,
      note: c.freezeNote,
      path: "M 164 91 L 330 91",
      isWin: c.winner === "freeze",
    },
    {
      key: "third",
      label: c.winner === "buffer" ? "Keep Internal SLO > Legal SLA" : "File Ticket (No 3 AM Page)",
      icon: c.winner === "buffer" ? "/icons/acid/ledger.jpg" : "/icons/slo/sli-gauge.jpg",
      y: 130,
      note: c.ticketNote,
      path: "M 164 91 L 260 91 L 260 154 L 330 154",
      isWin: c.winner === "ticket" || c.winner === "buffer",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Practice 4 real-world SLO (Service Level Objective) judgment calls — know in 5 seconds when to ship fast, freeze deploys, file a daytime ticket, or push back on a tight SLA (Service Level Agreement)!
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Choosing the best SLO action for ${c.title}`}>
          {/* Left scenario box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Best action →</text>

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
    say: "I start with user-facing SLIs (Service Level Indicators) at the Load Balancer (LB), set an internal SLO (Service Level Objective) stricter than our legal SLA (Service Level Agreement), track p99 (99th percentile) via merged histograms, and page only on multi-window error budget burn rates.",
    anchor: { x: 96, y: 64 },
  },
  {
    label: "Q1 · SLI vs SLO vs SLA",
    say: "Point at Branch 1: SLI (Service Level Indicator) is the live good-divided-by-valid ratio excluding 4xx (Client Errors), SLO (Service Level Objective) is our internal 30-day target, and SLA (Service Level Agreement) is the looser legal contract with a safety buffer.",
    anchor: { x: 505, y: 20 },
  },
  {
    label: "Q2 · Why p99 > Mean",
    say: "Point at Branch 2: Averages hide 3-second stalls inside 98 fast requests. Track p99 (99th percentile) and merge raw bucket histograms across servers — never average percentiles!",
    anchor: { x: 505, y: 100 },
  },
  {
    label: "Q3 · Error Budget",
    say: "Point at Branch 3: 100% minus SLO (Service Level Objective) is our error budget (99.9% = 43.2 min/month). Page on dual-window burn rates (14.4×/1h + 5m) and freeze features if the jar hits 0%.",
    anchor: { x: 505, y: 248 },
  },
  {
    label: "Q4 · Fan-out & Hedge",
    say: "Point at the Fan-out pill on Branch 2: Calling N=100 services turns a 1% tail into 63.4% slow (1 − 0.99^N). For idempotent reads, hedge after p95 (95th percentile) to cut slow tails to 0.01% for +4.99% load.",
    anchor: { x: 263, y: 112 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Difference between SLI, SLO, and SLA?", a: "SLI (Service Level Indicator) = live ratio, SLO (Service Level Objective) = internal target, SLA (Service Level Agreement) = looser legal contract with refunds." },
  { tab: 2, q: "Q2 · Why track p99 instead of average latency?", a: "Mean hides 3s stalls; track p99 (99th percentile) and always merge raw bucket histograms across hosts, never average p99s." },
  { tab: 3, q: "Q3 · How do error budgets stop alert fatigue?", a: "Page only on dual-window burn rates (14.4×/1h + 5m) so 5-min blips never wake on-call." },
  { tab: 4, q: "Q4 · How do you tame fan-out tail latency?", a: "1 − 0.99^N explodes at scale; use request hedging after p95 (95th percentile) on idempotent reads." },
] as const;

const PITCH_30S =
  "I design reliability around user-facing SLIs (Service Level Indicators) — good divided by valid events at the Load Balancer, excluding 4xx (Client Errors). From there, I set a rolling 30-day SLO (Service Level Objective) stricter than our legal SLA (Service Level Agreement) so we have a safety buffer before refunds ever trigger. For latency, I track p99 (99th percentile) using merged bucket histograms rather than averages, and tame microservice fan-out with p95 (95th percentile) request hedging on idempotent reads. Finally, I turn 100% minus SLO into an error budget, paging only on multi-window burn rates like 14.4× over 1 hour and 5 minutes, and freezing feature deploys if the budget hits zero.";

const MEMORY_PILLS = [
  "SLI (Indicator) = Good ÷ Valid (No 4xx Client Errors)",
  "Internal SLO (Objective) > Legal SLA (Agreement)",
  "p99 (99th percentile) > Mean · Merge Buckets",
  "Fan-out = 1 − 0.99^N",
  "99.9% SLO = 43.2m / 30d",
  "Dual-Window Burn: 14.4×/1h+5m",
];

export function SloInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showPillars = idx === 0 || idx === 1;
  const showTail = idx === 0 || idx === 2 || idx === 4;
  const showBudget = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch reliability whiteboard in your interview: connect User Traffic to SLI (Service Level Indicator) / SLO (Service Level Objective) / SLA (Service Level Agreement), Tail Latency &amp; Hedging, and Error Budget Burn Alerts.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={`${s.pill} ${s.pillCompact}`} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting User Traffic to SLI SLO SLA, Tail Latency and Hedging, and Error Budgets">
          {/* Dynamic PanelLink anchor flush on top center rim of target node */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: User Traffic / LB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/slo/sli-gauge.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">User Traffic</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Load Balancer + Client</text>

          {/* Wires from User Traffic to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showPillars ? "#1e3568" : "#d6cfc4"} strokeWidth={showPillars ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={idx === 4 ? "#a8402f" : showTail ? "#6b4910" : "#d6cfc4"} strokeWidth={showTail ? "2.4" : "1.5"} strokeDasharray={idx === 4 ? "5 4" : undefined} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showBudget ? "#244019" : "#d6cfc4"} strokeWidth={showBudget ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showPillars && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showTail && idx !== 4 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showBudget && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Fan-out & Hedge pill on Branch 2 wire */}
          {idx === 4 && (
            <g>
              <rect x="192" y="112" width="144" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="264" y="127" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#a8402f">
                Hedge @ p95 → 0.01% ✓
              </text>
            </g>
          )}

          {/* Branch 1: SLI · SLO · SLA */}
          <g opacity={showPillars ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/acid/ledger.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · SLI · SLO · SLA</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">Good÷Valid · Internal Goal · Buffer</text>
          </g>

          {/* Branch 2: Tail Latency & Hedging */}
          <g opacity={showTail ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 || idx === 4 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/slo/slo-target.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#6b4910">2 · Tail Latency (p99)</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Merge Histograms · Fan-out · Hedge</text>
          </g>

          {/* Branch 3: Error Budgets & Burn Alerts */}
          <g opacity={showBudget ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/slo/error-budget.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#244019">3 · Error Budget &amp; Burn</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">14.4×/1h+5m · Freeze @ 0% Jar</text>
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
          <small>Step 1 · Measure</small>
          <span>Pick good ÷ valid SLIs (Service Level Indicators) at the Load Balancer (exclude 4xx Client Errors) + p99 (99th percentile).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Target</small>
          <span>Set internal SLO (Service Level Objective) tighter than SLA (Service Level Agreement) + error budget jar.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Operate</small>
          <span>Page on dual-window burn rates; freeze at 0% budget.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;We measure good ÷ valid at the Load Balancer, track p99 (99th percentile) via merged histograms, page on 14.4×/1h + 5m burn rates, and keep our internal SLO (Service Level Objective) stricter than our legal SLA (Service Level Agreement).&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We aim for 100% uptime, alert whenever average latency spikes for 1 minute, and average p99 (99th percentile) across all our servers.&rdquo;
        </div>
      </div>
    </div>
  );
}
