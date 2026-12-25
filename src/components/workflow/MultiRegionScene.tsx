"use client";

/*
 * Bespoke white-stage visual scenes for Multi-Region Architecture:
 *   1. MrPillarsScene   (Step 1, moments: 3) — 3 global blueprints (Active-Passive, Active-Active, Cell / Geo-Pin) + dynamic At a glance 4-pointer card + synced mini SVG
 *   2. MrActiveScene    (Step 2, moments: 7) — US / EU / APAC 3-region topology: Geo DNS, Anycast Edge, Write Home, Cross-Region latency, and dead-region Failover
 *   3. MrDataScene      (Step 3, moments: 6) — Replication, Async Conflicts, CRDT / LWW, Geo-Pinning, GDPR Residency Rules, and Spanner / HLC
 *   4. MrPatternsScene  (Step 4, moments: 4) — 2x2 Next-synced spotlight grid with top/bottom rim anchors and 1-line top strip
 *   5. MrChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning topology + Why pick this / When to switch later
 *   6. MrInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + Say while pointing + Q&As + 30s pitch
 */

import { useState } from "react";
import s from "./MultiRegionScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE GLOBAL BLUEPRINTS OVERVIEW (moments: 3)
 * ========================================================================== */

const MR_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Active-Passive",
    icon: "/icons/multiregion/region-globe.jpg",
    badge: "1 of 3",
    meta: "One Primary region serves all live traffic while a Warm Standby region replicates asynchronously for disaster failover",
    heading: "Active-Passive (Primary + Standby Failover) — At a glance",
    tag: "Simple · Zero Conflicts",
    pointers: [
      {
        label: "Everyday analogy",
        text: "One main restaurant kitchen cooks every order while a second kitchen across town stays stocked and ready to open if the power cuts out.",
      },
      {
        label: "How writes work",
        text: "Every write lands in 1 Primary region (for example, United States East), so there are zero multi-writer conflicts.",
      },
      {
        label: "Disaster failover",
        text: "When the Primary dies, DNS (Domain Name System) shifts traffic to Standby — typical RTO (Recovery Time Objective) is 1–5 minutes.",
      },
      {
        label: "Hidden trade-off",
        text: "Overseas users in Tokyo or Frankfurt pay ~120–180 ms (milliseconds) round-trip latency on every request.",
      },
    ],
    pro: "Easiest multi-region design to operate: zero write-conflict math, strong single-primary consistency, and clean backup testing.",
    con: "Standby hardware sits mostly idle, overseas latency stays high, and async replication can drop the last few seconds of writes (RPO — Recovery Point Objective > 0).",
  },
  {
    id: "server" as const,
    title: "2 · Active-Active",
    icon: "/icons/multiregion/dns-compass.jpg",
    badge: "2 of 3",
    meta: "Every region (US, EU, APAC) serves reads and writes locally in ~15 ms (milliseconds) and syncs across oceans",
    heading: "Active-Active (All Regions Live) — At a glance",
    tag: "Fast Local · Always On",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Three branch offices in New York, Frankfurt, and Tokyo each serve local customers instantly and fax daily ledger updates to each other.",
      },
      {
        label: "Local speed",
        text: "Geo DNS (Domain Name System) and BGP (Border Gateway Protocol) Anycast route users to the closest region for ~15 ms (milliseconds) reads.",
      },
      {
        label: "Instant resilience",
        text: "If US (United States) goes dark, EU (European Union) and APAC (Asia-Pacific) are already warm and absorb traffic in seconds.",
      },
      {
        label: "Hardest problem",
        text: "Two regions can edit the same record at once, requiring CRDTs (Conflict-free Replicated Data Types), LWW (Last Write Wins), or Write-Home routing.",
      },
    ],
    pro: "Lowest global latency (~15 ms local) and near-zero downtime when an entire cloud region fails.",
    con: "Highest engineering cost: you must handle async write conflicts, cross-region replication lag, and double the operational complexity.",
  },
  {
    id: "db" as const,
    title: "3 · Cell / Geo-Pin",
    icon: null,
    badge: "3 of 3",
    meta: "Pin each user or tenant strictly to one home region or isolated Cell for legal residency and small blast radius",
    heading: "Cell Architecture & Geo-Pinning — At a glance",
    tag: "GDPR Safe · Blast Shield",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Watertight ship compartments: if one hull cell floods, bulkheads keep the other 95% of passengers completely dry and sailing.",
      },
      {
        label: "Data residency",
        text: "EU (European Union) user rows live strictly inside Frankfurt to satisfy GDPR (General Data Protection Regulation) without crossing oceans.",
      },
      {
        label: "Write-Home clarity",
        text: "Each user has exactly 1 home region that owns their writes — eliminating cross-ocean write conflicts completely.",
      },
      {
        label: "Blast radius cap",
        text: "Splitting 10M users into 10 independent Cells means a bad deploy or database outage affects at most 10% of customers.",
      },
    ],
    pro: "Combines local low latency, strict legal compliance, zero write conflicts, and tiny blast radius in one clean pattern.",
    con: "Cross-cell features (such as global search or a US user messaging an EU user) need an extra routing or federation layer.",
  },
] as const;

export function MrPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), MR_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = MR_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the 3 global multi-region blueprints — Active-Passive failover, Active-Active local speed, and Cell / Geo-Pinning for strict data residency and blast-radius isolation.
        </span>
      </div>

      <div className={s.grid3}>
        {MR_PILLARS.map((item, i) => {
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
                <span className={s.shapeBadge} data-tone={item.id}>{item.badge}</span>
              </div>
              {item.icon ? (
                <img src={item.icon} alt={item.title} className={s.clayIcon} />
              ) : (
                <svg className={s.inlineBadgeIcon} viewBox="0 0 70 70" role="img" aria-label="Cell and Geo-Pinning bulkhead grid badge">
                  <rect x="6" y="6" width="58" height="58" rx="16" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <rect x="14" y="14" width="18" height="18" rx="5" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <rect x="38" y="14" width="18" height="18" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <rect x="14" y="38" width="18" height="18" rx="5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <rect x="38" y="38" width="18" height="18" rx="5" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <circle cx="23" cy="23" r="3" fill="#1e3568" />
                  <circle cx="47" cy="23" r="3" fill="#244019" />
                  <circle cx="23" cy="47" r="3" fill="#6b4910" />
                  <circle cx="47" cy="47" r="3" fill="#7b2541" />
                </svg>
              )}
              <span className={s.shapeMeta}>{item.meta}</span>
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
        <div className={s.miniOverviewBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="Active-Passive diagram showing global users routed to US Primary with async replication to EU Warm Standby">
              <path d="M 148 58 L 236 58" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 412 58 L 494 58" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 148 58 L 236 58" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.8s" path="M 412 58 L 494 58" />
              </circle>

              <rect x="16" y="24" width="132" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="82" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Global Users</text>
              <text x="82" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">100% live traffic</text>

              <rect x="236" y="18" width="176" height="80" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
              <text x="324" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">US Primary (Active)</text>
              <text x="324" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">All reads + writes ✓</text>
              <text x="324" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Zero write conflicts</text>

              <rect x="494" y="18" width="170" height="80" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" strokeDasharray="5 3" />
              <text x="579" y="46" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">EU Warm Standby</text>
              <text x="579" y="64" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6b4910">Async copy · Passive</text>
              <text x="579" y="81" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Promotes on disaster</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="Active-Active diagram showing US, EU, and APAC regions all serving live users locally and syncing asynchronously">
              <path d="M 218 58 L 254 58" stroke="#4f3285" strokeWidth="2.1" strokeDasharray="4 3" fill="none" />
              <path d="M 426 58 L 462 58" stroke="#4f3285" strokeWidth="2.1" strokeDasharray="4 3" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 218 58 L 254 58" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 462 58 L 426 58" />
              </circle>

              <rect x="18" y="18" width="200" height="80" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="118" y="44" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">US · Virginia (Active)</text>
              <text x="118" y="62" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Local read/write ~15 ms</text>
              <text x="118" y="79" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Serves Americas</text>

              <rect x="254" y="18" width="172" height="80" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="340" y="44" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">EU · Frankfurt (Active)</text>
              <text x="340" y="62" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Local read/write ~15 ms</text>
              <text x="340" y="79" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Serves Europe</text>

              <rect x="462" y="18" width="200" height="80" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
              <text x="562" y="44" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">APAC · Tokyo (Active)</text>
              <text x="562" y="62" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Local read/write ~15 ms</text>
              <text x="562" y="79" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Serves Asia-Pacific</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="Cell and Geo-Pinning diagram showing Cell Router pinning EU tenants to Frankfurt and US tenants to Virginia with isolated blast radius">
              <path d="M 156 44 L 222 44" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 156 72 L 222 72" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 156 44 L 222 44" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 156 72 L 222 72" />
              </circle>

              <rect x="16" y="20" width="140" height="76" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="86" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Cell Router</text>
              <text x="86" y="65" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">Lookup Home Cell</text>
              <text x="86" y="81" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#6b4910">1 user = 1 owner</text>

              <rect x="222" y="14" width="208" height="88" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="326" y="39" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Cell EU-1 · Frankfurt</text>
              <text x="326" y="57" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">EU citizen rows pinned ✓</text>
              <text x="326" y="74" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">GDPR compliant · Zero export</text>
              <text x="326" y="90" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#1e3568">Bulkhead blast cap: 10%</text>

              <rect x="448" y="14" width="216" height="88" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
              <text x="556" y="39" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Cell US-1 · Virginia</text>
              <text x="556" y="57" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">US tenant rows pinned ✓</text>
              <text x="556" y="74" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Independent DB + Queue</text>
              <text x="556" y="90" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f3285">Isolated failure domain</text>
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
 * 2. STEP 2 — ACTIVE-ACTIVE 3-REGION TOPOLOGY & ROUTING (moments: 7)
 * ========================================================================== */

const ACTIVE_STEPS = [
  {
    pill: "1 · What",
    state: "3 live cloud regions",
    tone: "info" as const,
    note: "Multi-Region Architecture runs your full application stack in 2 or more independent geographic cloud regions — here US (United States · Virginia), EU (European Union · Frankfurt), and APAC (Asia-Pacific · Tokyo) — each with its own compute, cache, and database replica.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why",
    state: "Physics + resilience",
    tone: "warn" as const,
    note: "Two hard forces drive multi-region design: (1) Speed of light — a fiber round-trip from Tokyo to Virginia takes ~160 ms (milliseconds) even before your code runs, and (2) Blast radius — an entire cloud region can lose power, fiber, or DNS (Domain Name System).",
    anchor: { x: 562, y: 16 },
  },
  {
    pill: "3 · Geo DNS",
    state: "Nearest region lookup",
    tone: "ok" as const,
    note: "Geo-Proximity / Latency-Based DNS (Domain Name System) inspects the caller's location and returns the IP (Internet Protocol) address of the closest healthy region: New York hits Virginia (~15 ms), Berlin hits Frankfurt (~14 ms), and Tokyo hits Tokyo (~12 ms).",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "4 · Anycast Edge",
    state: "1 IP via BGP",
    tone: "db" as const,
    note: "BGP (Border Gateway Protocol) Anycast announces the exact same IP (Internet Protocol) address from 200+ global edge PoPs (Points of Presence). Routers pull traffic into the closest edge for fast TLS (Transport Layer Security) termination and CDN (Content Delivery Network) caching — zero DNS TTL (Time To Live) wait on failover!",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "5 · Write Home",
    state: "Local read, home write",
    tone: "info" as const,
    note: "Read-Local, Write-Home serves 95% of reads locally in ~15 ms (milliseconds), while forwarding writes for a US-owned record to its single Primary (Virginia) over private cloud backbone (~120 ms / milliseconds). Zero write conflicts with snappy reads!",
    anchor: { x: 118, y: 262 },
  },
  {
    pill: "6 · Cross-Region",
    state: "~15 ms vs ~120 ms",
    tone: "warn" as const,
    note: "Physics sets the floor: light in glass fiber travels at ~200,000 km/s (kilometers per second). A local read inside Frankfurt takes ~15 ms (milliseconds), whereas a synchronous cross-ocean write between Frankfurt and Virginia takes ~120 ms (milliseconds) minimum.",
    anchor: { x: 340, y: 262 },
  },
  {
    pill: "7 · Failover",
    state: "US down → EU absorbs",
    tone: "bad" as const,
    note: "When US (Virginia) fails health checks, BGP (Border Gateway Protocol) Anycast and Geo DNS (Domain Name System) withdraw Virginia and reroute US users to EU (Frankfurt) and APAC (Tokyo) within seconds — keeping the global app online while engineers recover Virginia.",
    anchor: { x: 118, y: 262 },
  },
] as const;

export function MrActiveScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ACTIVE_STEPS.length - 1);
  const step = ACTIVE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const usDown = idx === 6;
  const isAnycast = idx === 3 || idx === 6;
  const isWriteHome = idx === 4;
  const isCrossRegion = idx === 5;
  const isWhy = idx === 1;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Trace how a global request crosses Geo DNS (Domain Name System) and BGP (Border Gateway Protocol) Anycast into US (Virginia), EU (Frankfurt), and APAC (Tokyo) — comparing ~15 ms local reads, ~120 ms cross-ocean writes, and live region failover.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Global 3-Region Topology: US · EU · APAC</span>
            <span
              className={s.stageBadge}
              data-tone={usDown ? "bad" : isAnycast ? "db" : isWriteHome ? "client" : isCrossRegion || isWhy ? "warn" : "server"}
            >
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 278"
              role="img"
              aria-label="Three-region global architecture diagram connecting users via Geo DNS and Anycast Edge to US Virginia, EU Frankfurt, and APAC Tokyo"
            >
              {/* Outer-rim zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* TOP ROUTING LAYER: Geo DNS or Anycast Edge */}
              <rect
                x="148"
                y="20"
                width="384"
                height="48"
                rx="14"
                fill={isAnycast ? "#f2eaf9" : "#fff3d6"}
                stroke={isAnycast ? "#4f3285" : "#2a2622"}
                strokeWidth="1.9"
              />
              <image
                href={isAnycast ? "/icons/multiregion/region-globe.jpg" : "/icons/multiregion/dns-compass.jpg"}
                x="160"
                y="26"
                width="36"
                height="36"
                style={{ mixBlendMode: "multiply" }}
              />
              <text x="206" y="40" fontSize="11.5" fontWeight="800" fill={isAnycast ? "#4f3285" : "#6b4910"}>
                {isAnycast
                  ? "BGP Anycast Global Edge (1 Shared IP · 200+ PoPs)"
                  : "Geo-Proximity DNS (Routes to Nearest Healthy Region)"}
              </text>
              <text x="206" y="57" fontSize="9.3" fontWeight="700" fill="#4f473f">
                {usDown
                  ? "Health check failed in Virginia → US traffic rerouted to EU!"
                  : isAnycast
                    ? "Local TLS handshake + CDN cache · Instant BGP withdrawal"
                    : "Latency-based lookup · Health probes every 10 seconds"}
              </text>

              {/* USER ROUTING ARCS (painted BEFORE animated dots & region cards) */}
              {/* Arc to US */}
              <path
                d={usDown ? "M 230 68 Q 220 96 310 116" : "M 230 68 Q 160 88 118 116"}
                stroke={usDown ? "#a8402f" : "#1e3568"}
                strokeWidth={usDown ? "2.4" : "2.2"}
                strokeDasharray={usDown ? "5 4" : undefined}
                fill="none"
              />
              {/* Arc to EU */}
              <path
                d="M 340 68 L 340 116"
                stroke="#244019"
                strokeWidth="2.2"
                fill="none"
              />
              {/* Arc to APAC */}
              <path
                d={isWhy ? "M 562 116 Q 340 76 142 116" : "M 450 68 Q 520 88 562 116"}
                stroke={isWhy ? "#a8402f" : "#4f3285"}
                strokeWidth="2.2"
                strokeDasharray={isWhy ? "5 4" : undefined}
                fill="none"
              />

              {/* Cross-ocean backbone wires between regions */}
              <path
                d="M 218 182 L 244 182"
                stroke={usDown ? "#d6cfc4" : isWriteHome || isCrossRegion ? "#a8402f" : "#6f665c"}
                strokeWidth={isWriteHome || isCrossRegion ? "2.6" : "1.8"}
                strokeDasharray={isWriteHome || isCrossRegion ? undefined : "4 3"}
                fill="none"
              />
              <path
                d="M 436 182 L 462 182"
                stroke={isCrossRegion ? "#b7852b" : "#6f665c"}
                strokeWidth={isCrossRegion ? "2.4" : "1.8"}
                strokeDasharray="4 3"
                fill="none"
              />

              {/* Animated routing packets (painted BEFORE boxes and pills) */}
              {!usDown && (
                <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 230 68 Q 160 88 118 116" />
                </circle>
              )}
              {usDown && (
                <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 230 68 Q 220 96 310 116" />
                </circle>
              )}
              <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 340 68 L 340 116" />
              </circle>
              <circle r="4.2" fill={isWhy ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion
                  dur={isWhy ? "2.4s" : "1.6s"}
                  repeatCount="indefinite"
                  begin="-1.0s"
                  path={isWhy ? "M 562 116 Q 340 76 142 116" : "M 450 68 Q 520 88 562 116"}
                />
              </circle>

              {/* Cross-ocean write packet */}
              {!usDown && (isWriteHome || isCrossRegion) && (
                <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 244 182 L 218 182" />
                </circle>
              )}

              {/* REGION 1: US VIRGINIA */}
              <g opacity={usDown ? 0.58 : 1}>
                <rect
                  x="18"
                  y="116"
                  width="200"
                  height="118"
                  rx="15"
                  fill={usDown ? "#fce0dc" : "#dfebf9"}
                  stroke={usDown ? "#a8402f" : isWriteHome ? "#2a2622" : "#1e3568"}
                  strokeWidth={usDown || isWriteHome ? "2.2" : "1.7"}
                  strokeDasharray={usDown ? "6 4" : undefined}
                />
                <text x="118" y="139" textAnchor="middle" fontSize="11.8" fontWeight="800" fill={usDown ? "#a8402f" : "#1e3568"}>
                  {usDown ? "US · Virginia (DOWN ✕)" : "US · Virginia (us-east)"}
                </text>
                <rect x="34" y="148" width="168" height="24" rx="9" fill="#fff" stroke={usDown ? "#a8402f" : "#9bbbe8"} strokeWidth="1.2" />
                <text x="118" y="163" textAnchor="middle" fontSize="9.3" fontWeight="800" fill={usDown ? "#a8402f" : "#1e3568"}>
                  {usDown ? "Outage · Health check fail" : isWriteHome ? "HOME PRIMARY (Writes ✓)" : "App + Cache + DB Replica"}
                </text>
                <rect x="34" y="180" width="168" height="22" rx="9" fill={usDown ? "#fff" : "#e2f2d7"} stroke={usDown ? "#a8402f" : "#9ec57f"} strokeWidth="1.2" />
                <text x="118" y="194" textAnchor="middle" fontSize="9.1" fontWeight="800" fill={usDown ? "#7c271b" : "#244019"}>
                  {usDown ? "Withdrawn from BGP/DNS" : "Local Read: ~15 ms ✓"}
                </text>
                <text x="118" y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                  {usDown ? "Zero user errors via cutover" : "Serves North & South America"}
                </text>
              </g>

              {/* REGION 2: EU FRANKFURT */}
              <g>
                <rect
                  x="244"
                  y="116"
                  width="192"
                  height="118"
                  rx="15"
                  fill="#e2f2d7"
                  stroke={usDown || isCrossRegion ? "#2a2622" : "#244019"}
                  strokeWidth={usDown || isCrossRegion ? "2.2" : "1.7"}
                />
                <text x="340" y="139" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">
                  EU · Frankfurt (eu-central)
                </text>
                <rect x="260" y="148" width="160" height="24" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                <text x="340" y="163" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                  {usDown ? "Absorbing US + EU Traffic!" : isWriteHome ? "Read Replica → Forwards Write" : "App + Cache + DB Replica"}
                </text>
                <rect x="260" y="180" width="160" height="22" rx="9" fill={isCrossRegion ? "#fff3d6" : "#dfebf9"} stroke={isCrossRegion ? "#b7852b" : "#9bbbe8"} strokeWidth="1.2" />
                <text x="340" y="194" textAnchor="middle" fontSize="9.1" fontWeight="800" fill={isCrossRegion ? "#6b4910" : "#1e3568"}>
                  {usDown ? "Warm capacity scales up ✓" : isCrossRegion ? "Cross-Ocean Write: ~120 ms" : "Local Read: ~14 ms ✓"}
                </text>
                <text x="340" y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                  {usDown ? "RTO: seconds · App stays live" : "Serves Europe & Africa"}
                </text>
              </g>

              {/* REGION 3: APAC TOKYO */}
              <g>
                <rect
                  x="462"
                  y="116"
                  width="200"
                  height="118"
                  rx="15"
                  fill="#f2eaf9"
                  stroke={isWhy ? "#a8402f" : "#4f3285"}
                  strokeWidth={isWhy ? "2.2" : "1.7"}
                />
                <text x="562" y="139" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">
                  APAC · Tokyo (ap-northeast)
                </text>
                <rect x="478" y="148" width="168" height="24" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                <text x="562" y="163" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#4f3285">
                  {isWhy ? "Single-Region = ~160 ms RTT!" : "App + Cache + DB Replica"}
                </text>
                <rect x="478" y="180" width="168" height="22" rx="9" fill={isWhy ? "#fce0dc" : "#e2f2d7"} stroke={isWhy ? "#a8402f" : "#9ec57f"} strokeWidth="1.2" />
                <text x="562" y="194" textAnchor="middle" fontSize="9.1" fontWeight="800" fill={isWhy ? "#a8402f" : "#244019"}>
                  {isWhy ? "Speed-of-light penalty ✕" : "Local Read: ~12 ms ✓"}
                </text>
                <text x="562" y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                  Serves Asia-Pacific users
                </text>
              </g>

              {/* BOTTOM LATENCY / STATUS STRIP */}
              <rect x="18" y="244" width="644" height="24" rx="11" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
              <text x="340" y="259" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                {usDown
                  ? "Failover live: US region isolated · EU + APAC keep serving · Auto-scale handles overflow"
                  : isWriteHome
                    ? "Write-Home pattern: 95% reads stay local (~15 ms) · Writes route to Home Primary (~120 ms) · Zero conflicts"
                    : isCrossRegion
                      ? "Physics floor: Local read ~15 ms (same city) vs Cross-ocean sync write ~120 ms (Virginia ↔ Frankfurt)"
                      : isWhy
                        ? "Without Multi-Region: Tokyo → Virginia round-trip burns ~160 ms before your server even runs 1 line of code"
                        : "3 independent fault domains: Private backbone syncs replicas while users stay pinned to their nearest region"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Multi-region routing steps">
                {ACTIVE_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />US Virginia</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />EU Frankfurt (~14 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />APAC Tokyo / Anycast</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Cross-ocean / Failover</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ACTIVE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — DATA REPLICATION, CONFLICTS & RESIDENCY (moments: 6)
 * ========================================================================== */

const DATA_STEPS = [
  {
    pill: "1 · Replication",
    state: "Sync vs Async across oceans",
    tone: "info" as const,
    note: "Synchronous cross-region replication waits for an ocean round-trip (~120 ms / milliseconds) before saying OK — giving RPO (Recovery Point Objective) = 0 (zero lost writes). Asynchronous replication commits locally in ~15 ms (milliseconds) and ships logs later, risking a few seconds of data loss if a region dies.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Async Conflicts",
    state: "US + EU write same key!",
    tone: "bad" as const,
    note: "In Active-Active async replication, Alice in US (Virginia) updates Bio = 'NYC' at t = 10:00.01 while Bob in EU (Frankfurt) updates the same record to Bio = 'Berlin' at t = 10:00.02 — before either write crosses the Atlantic. Both commits succeed locally, creating a write-write conflict!",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "3 · CRDT / LWW",
    state: "Merge vs silent overwrite",
    tone: "ok" as const,
    note: "LWW (Last Write Wins) compares wall-clock timestamps and silently discards the older update (risky due to clock skew!). CRDTs (Conflict-free Replicated Data Types) — like counters or add-wins sets — mathematically merge both regions' edits so zero updates disappear.",
    anchor: { x: 340, y: 262 },
  },
  {
    pill: "4 · Geo-Pinning",
    state: "EU row pinned in Frankfurt",
    tone: "db" as const,
    note: "Geo-Pinning (Partitioned Data Ownership) attaches a home_region column to every user row: EU (European Union) user rows live and write strictly inside Frankfurt, while US (United States) user rows live inside Virginia. Local speed (~15 ms) + zero write conflicts!",
    anchor: { x: 184, y: 16 },
  },
  {
    pill: "5 · GDPR Rules",
    state: "Hard legal border",
    tone: "warn" as const,
    note: "Under GDPR (General Data Protection Regulation) and regional banking laws, EU citizen PII (Personally Identifiable Information) cannot legally replicate to US storage. A strict policy firewall pins Frankfurt PII inside the EU while allowing anonymized metrics globally.",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "6 · Spanner/HLC",
    state: "Global ordered commits",
    tone: "info" as const,
    note: "When you truly need globally consistent SQL (Structured Query Language) transactions, Google Spanner uses TrueTime (GPS + atomic clocks) and CockroachDB uses HLC (Hybrid Logical Clocks) with Raft/Paxos consensus to order writes globally without stale reads.",
    anchor: { x: 340, y: 262 },
  },
] as const;

export function MrDataScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DATA_STEPS.length - 1);
  const step = DATA_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Cross-Region Replication: Sync vs Async"
      : idx === 1
        ? "Async Write-Write Conflict (US ↔ EU)"
        : idx === 2
          ? "Conflict Resolution: CRDT Merge vs LWW Loss"
          : idx === 3
            ? "Geo-Pinning: 1 User Row = 1 Home Region"
            : idx === 4
              ? "GDPR Data Residency Boundary"
              : "Global Ordering: Spanner TrueTime & HLC";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Master the hardest part of multi-region systems — data: async write conflicts between US and EU, CRDT (Conflict-free Replicated Data Type) merge vs LWW (Last Write Wins), Geo-Pinning, GDPR (General Data Protection Regulation) residency, and Spanner / HLC (Hybrid Logical Clock).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 1 ? "bad" : idx === 2 ? "server" : idx === 3 ? "db" : idx === 4 ? "warn" : "client"}
            >
              {step.state}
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
              viewBox="0 0 680 278"
              role="img"
              aria-label="Multi-region data replication, async write conflicts, CRDT versus LWW resolution, geo-pinning, GDPR data residency, and Spanner TrueTime ordering"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SYNC VS ASYNC REPLICATION */}
              {idx === 0 && (
                <>
                  {/* Top lane: Sync Replication */}
                  <rect x="20" y="24" width="640" height="106" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="38" y="47" fontSize="11.6" fontWeight="800" fill="#1e3568">
                    A · Synchronous Replication (Wait for Atlantic ACK)
                  </text>
                  <path d="M 192 84 L 352 84" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 352 96 L 192 96" stroke="#4f3285" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.2s" path="M 192 84 L 352 84" />
                  </circle>
                  <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-1.3s" path="M 352 96 L 192 96" />
                  </circle>
                  <rect x="38" y="62" width="154" height="52" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="115" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">US Primary DB</text>
                  <text x="115" y="100" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Holds client ~120 ms</text>

                  <rect x="352" y="62" width="154" height="52" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="429" y="84" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">EU Replica DB</text>
                  <text x="429" y="100" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">Exact match (RPO = 0)</text>

                  <rect x="524" y="62" width="120" height="52" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="584" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Zero Data Loss</text>
                  <text x="584" y="100" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Slower writes</text>

                  {/* Bottom lane: Async Replication */}
                  <rect x="20" y="146" width="640" height="106" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="38" y="169" fontSize="11.6" fontWeight="800" fill="#244019">
                    B · Asynchronous Replication (Reply Fast, Ship Log Later)
                  </text>
                  <path d="M 192 210 L 352 210" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 192 210 L 352 210" />
                  </circle>
                  <rect x="38" y="184" width="154" height="52" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="115" y="206" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">US Local DB</text>
                  <text x="115" y="222" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">Replies in ~15 ms ✓</text>

                  <rect x="352" y="184" width="154" height="52" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="429" y="206" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">EU Async Replica</text>
                  <text x="429" y="222" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#6b4910">Lags ~200–500 ms</text>

                  <rect x="524" y="184" width="120" height="52" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="584" y="206" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Snappy UX ✓</text>
                  <text x="584" y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">RPO &gt; 0 on crash</text>
                </>
              )}

              {/* STEP 2: ASYNC WRITE-WRITE CONFLICT BETWEEN US & EU */}
              {idx === 1 && (
                <>
                  {/* Converging conflict arrows painted BEFORE boxes */}
                  <path d="M 224 128 L 284 128" stroke="#a8402f" strokeWidth="2.5" fill="none" />
                  <path d="M 456 128 L 396 128" stroke="#a8402f" strokeWidth="2.5" fill="none" />
                  <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 224 128 L 284 128" />
                  </circle>
                  <circle r="4.5" fill="#244019" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 456 128 L 396 128" />
                  </circle>

                  {/* US Writer */}
                  <rect x="20" y="34" width="204" height="184" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="122" y="60" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">US · Virginia</text>
                  <rect x="36" y="74" width="172" height="52" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="122" y="95" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Alice writes at 10:00.01</text>
                  <text x="122" y="113" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">SET bio = &quot;NYC&quot;</text>
                  <rect x="36" y="138" width="172" height="30" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="122" y="157" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Committed locally (~15 ms)</text>
                  <text x="122" y="196" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Has NOT seen EU write yet!</text>

                  {/* Center Collision Badge */}
                  <rect x="284" y="74" width="112" height="108" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 3" />
                  <text x="340" y="106" textAnchor="middle" fontSize="18" fontWeight="900" fill="#a8402f">⚡</text>
                  <text x="340" y="129" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">CONFLICT!</text>
                  <text x="340" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">2 winners for</text>
                  <text x="340" y="163" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">same row key</text>

                  {/* EU Writer */}
                  <rect x="456" y="34" width="204" height="184" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="558" y="60" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">EU · Frankfurt</text>
                  <rect x="472" y="74" width="172" height="52" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="558" y="95" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Bob writes at 10:00.02</text>
                  <text x="558" y="113" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">SET bio = &quot;Berlin&quot;</text>
                  <rect x="472" y="138" width="172" height="30" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="558" y="157" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Committed locally (~14 ms)</text>
                  <text x="558" y="196" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Has NOT seen US write yet!</text>

                  <rect x="20" y="232" width="640" height="32" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="252" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    When replication packets cross the Atlantic 120 ms later, both regions discover diverged values!
                  </text>
                </>
              )}

              {/* STEP 3: CRDT MERGE VS LWW DATA LOSS */}
              {idx === 2 && (
                <>
                  {/* Left: LWW (Last Write Wins) */}
                  <rect x="20" y="28" width="308" height="224" rx="16" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="174" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">
                    LWW (Last Write Wins)
                  </text>
                  <rect x="38" y="68" width="272" height="50" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="174" y="88" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    US: +1 Cart (Hat) · t = 10:00.01
                  </text>
                  <text x="174" y="106" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    EU: +1 Cart (Shoes) · t = 10:00.02
                  </text>

                  <rect x="38" y="130" width="272" height="46" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="174" y="150" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">
                    Result: [Shoes] — Hat SILENTLY LOST ✕
                  </text>
                  <text x="174" y="167" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#6b4910">
                    Higher timestamp overwrites entire object
                  </text>

                  <text x="174" y="204" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#7c271b">
                    Clock skew can even drop the newer write!
                  </text>
                  <text x="174" y="224" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Use only for non-critical metadata / caches
                  </text>

                  {/* Right: CRDT (Conflict-free Replicated Data Type) */}
                  <rect x="352" y="28" width="308" height="224" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="506" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    CRDT (Automatic Math Merge)
                  </text>
                  <rect x="370" y="68" width="272" height="50" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="506" y="88" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    US Set: &#123;Hat&#125; ∪ EU Set: &#123;Shoes&#125;
                  </text>
                  <text x="506" y="106" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">
                    Commutative + associative merge rule
                  </text>

                  <rect x="370" y="130" width="272" height="46" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="506" y="150" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Result: [Hat, Shoes] — Zero Loss ✓
                  </text>
                  <text x="506" y="167" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Both regions converge to exact same state
                  </text>

                  <text x="506" y="204" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                    Great for: Carts, Likes, Counters, Collab Docs
                  </text>
                  <text x="506" y="224" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Not for: Bank balance &gt;= 0 invariants
                  </text>
                </>
              )}

              {/* STEP 4: GEO-PINNING */}
              {idx === 3 && (
                <>
                  {/* Wires */}
                  <path d="M 340 72 L 184 114" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 340 72 L 496 114" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 340 72 L 184 114" />
                  </circle>
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 340 72 L 496 114" />
                  </circle>

                  {/* Global Directory */}
                  <rect x="190" y="20" width="300" height="52" rx="13" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="42" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">
                    Global User Directory (user_id → home_region)
                  </text>
                  <text x="340" y="59" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Hans (EU) → Frankfurt · Maya (US) → Virginia
                  </text>

                  {/* Frankfurt Pinned Card */}
                  <rect x="24" y="114" width="304" height="142" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="176" y="140" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    EU · Frankfurt (Pinned Owner)
                  </text>
                  <rect x="42" y="152" width="268" height="44" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="176" y="170" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    Row: user=Hans | region=EU | bal=€840
                  </text>
                  <text x="176" y="187" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">
                    All reads &amp; writes happen in Frankfurt (~14 ms)
                  </text>
                  <text x="176" y="220" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    ✓ Zero write conflicts (1 authoritative owner)
                  </text>
                  <text x="176" y="238" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    If Hans visits New York, writes route home to Frankfurt
                  </text>

                  {/* Virginia Pinned Card */}
                  <rect x="352" y="114" width="304" height="142" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="504" y="140" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    US · Virginia (Pinned Owner)
                  </text>
                  <rect x="370" y="152" width="268" height="44" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="504" y="170" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    Row: user=Maya | region=US | bal=$920
                  </text>
                  <text x="504" y="187" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3568">
                    All reads &amp; writes happen in Virginia (~15 ms)
                  </text>
                  <text x="504" y="220" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">
                    ✓ Strong ACID transactions inside local region
                  </text>
                  <text x="504" y="238" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Replicates only within US multi-AZ for durability
                  </text>
                </>
              )}

              {/* STEP 5: GDPR REGULATORY RESIDENCY */}
              {idx === 4 && (
                <>
                  {/* EU Legal Zone */}
                  <rect x="20" y="24" width="292" height="228" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="166" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    EU Legal Boundary (Frankfurt)
                  </text>
                  <rect x="38" y="64" width="256" height="58" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="166" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    EU Citizen PII (Protected)
                  </text>
                  <text x="166" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Name · Email · IBAN · Medical · Backups
                  </text>

                  <rect x="38" y="134" width="256" height="46" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="166" y="153" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    KMS Encryption Keys stay in EU ✓
                  </text>
                  <text x="166" y="169" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">
                    Logs &amp; backups never leave Frankfurt!
                  </text>

                  <text x="166" y="208" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                    GDPR (General Data Protection Regulation)
                  </text>
                  <text x="166" y="226" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Right to erasure = delete inside 1 region
                  </text>

                  {/* Hard Legal Firewall */}
                  <line x1="340" y1="26" x2="340" y2="252" stroke="#a8402f" strokeWidth="3" strokeDasharray="7 4" />
                  <rect x="304" y="76" width="72" height="42" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="340" y="95" textAnchor="middle" fontSize="10" fontWeight="900" fill="#a8402f">BLOCK ✕</text>
                  <text x="340" y="110" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7c271b">No EU PII</text>

                  {/* Allowed Anonymized Flow */}
                  <path d="M 312 186 L 368 186" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 312 186 L 368 186" />
                  </circle>

                  {/* Global Analytics / US Region */}
                  <rect x="368" y="24" width="292" height="228" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="514" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    Global / US Region (Virginia)
                  </text>
                  <rect x="386" y="64" width="256" height="58" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="514" y="86" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                    Raw EU PII Blocked Here ✕
                  </text>
                  <text x="514" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">
                    Never replicate EU DB rows to US!
                  </text>

                  <rect x="386" y="156" width="256" height="58" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="514" y="178" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">
                    Allowed: Anonymized Aggregates ✓
                  </text>
                  <text x="514" y="196" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Daily revenue totals · Latency metrics
                  </text>
                </>
              )}

              {/* STEP 6: SPANNER TRUETIME & HLC */}
              {idx === 5 && (
                <>
                  {/* Consensus Wires */}
                  <path d="M 340 82 L 122 132" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 340 82 L 340 132" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 340 82 L 558 132" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 340 82 L 122 132" />
                  </circle>
                  <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.6s" path="M 340 82 L 340 132" />
                  </circle>
                  <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 340 82 L 558 132" />
                  </circle>

                  {/* Top Clock Engine */}
                  <rect x="136" y="20" width="408" height="62" rx="14" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.9" />
                  <text x="340" y="44" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">
                    Spanner TrueTime (GPS + Atomic Clocks) / CockroachDB HLC
                  </text>
                  <text x="340" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Bounds clock uncertainty (~7 ms) + Paxos / Raft majority quorum
                  </text>

                  {/* 3 Quorum Replicas */}
                  <rect x="24" y="132" width="196" height="84" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="122" y="156" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">US · Paxos Leader</text>
                  <text x="122" y="175" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Commit ts = T104 ✓</text>
                  <text x="122" y="195" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Vote 1 of 3</text>

                  <rect x="242" y="132" width="196" height="84" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="340" y="156" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">EU · Paxos Voter</text>
                  <text x="340" y="175" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">Commit ts = T104 ✓</text>
                  <text x="340" y="195" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Vote 2 of 3 (Quorum!)</text>

                  <rect x="460" y="132" width="196" height="84" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="558" y="156" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">APAC · Read Replica</text>
                  <text x="558" y="175" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#6b4910">Consistent snapshot ✓</text>
                  <text x="558" y="195" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Vote 3 of 3</text>

                  <rect x="24" y="230" width="632" height="28" rx="11" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="248" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    External Consistency: Global SQL transactions with zero conflicts — trade-off is ~100–150 ms write latency!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Multi-region data steps">
                {DATA_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Sync / US</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />CRDT / EU Safe</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Conflict / Blocked PII</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Spanner / HLC</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {DATA_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 4 MULTI-REGION PATTERNS 2x2 SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const PATTERN_STEPS = [
  {
    pill: "1/4 · Active-Passive",
    shortTitle: "1/4 · Active-Passive",
    state: "Primary + Warm Standby",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    strip: "Spotlight 1/4 · Active-Passive: 1 live Primary + 1 Warm Standby — zero write conflicts, RTO 1–5 min",
    line1: "1 Primary serves 100% live traffic",
    line2: "Warm Standby syncs async for failover",
    badge: "Simplest · RTO 1–5 min",
    note: "Active-Passive runs all live reads and writes in 1 Primary region while replicating to a Warm Standby region. Best starting point for startups and regional SaaS (Software as a Service) that need disaster recovery without Active-Active conflict complexity.",
    anchor: { x: 176, y: 14 },
  },
  {
    pill: "2/4 · Follow-the-Sun",
    shortTitle: "2/4 · Follow-the-Sun",
    state: "Primary shifts by timezone",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#6b4910",
    strip: "Spotlight 2/4 · Follow-the-Sun: Move Primary write leader as business hours sweep Tokyo → EU → US",
    line1: "Write leader shifts with peak daytime",
    line2: "Zero conflicts (1 active writer at a time)",
    badge: "B2B Workday · Clean Handoff",
    note: "Follow-the-Sun hands off the single Primary write leader across regions as peak business hours move from APAC (Tokyo) → EU (Frankfurt) → US (Virginia). Local daytime users enjoy ~15 ms (milliseconds) writes without ever running simultaneous multi-primary conflict resolution.",
    anchor: { x: 504, y: 14 },
  },
  {
    pill: "3/4 · Active-Active",
    shortTitle: "3/4 · Active-Active",
    state: "Every region reads & writes",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    strip: "Spotlight 3/4 · Active-Active: All regions accept local reads/writes (~15 ms) + CRDT/LWW merge",
    line1: "US, EU & APAC all serve live traffic",
    line2: "Survives region death in seconds",
    badge: "99.995% SLA · Needs Merge",
    note: "Active-Active serves reads and writes locally in every region (~15 ms / milliseconds) and syncs asynchronously across oceans. Ideal for global social feeds, messaging, and streaming catalogs that demand ultra-high SLA (Service Level Agreement) availability and can tolerate CRDT (Conflict-free Replicated Data Type) or eventual convergence.",
    anchor: { x: 176, y: 274 },
  },
  {
    pill: "4/4 · Cell Architecture",
    shortTitle: "4/4 · Cell Architecture",
    state: "Isolated tenant bulkheads",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    strip: "Spotlight 4/4 · Cell Architecture: Independent self-contained Cells cap blast radius & enforce GDPR",
    line1: "Each Cell = own App + Cache + DB",
    line2: "1 broken Cell hits at most 10% of users",
    badge: "Blast Shield · GDPR Ready",
    note: "Cell Architecture (used by AWS, Slack, and Shopify) partitions users into independent, self-contained Cells per region. A bad release or database failure stays trapped inside 1 Cell, while EU Cells keep customer data strictly inside Frankfurt for GDPR (General Data Protection Regulation).",
    anchor: { x: 504, y: 274 },
  },
] as const;

export function MrPatternsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const boxes = [
    { x: 20, y: 22 },
    { x: 352, y: 22 },
    { x: 20, y: 152 },
    { x: 352, y: 152 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the 4 battle-tested multi-region deployment patterns side-by-side — click any card or press Next to spotlight Active-Passive, Follow-the-Sun, Active-Active, and Cell Architecture.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Multi-Region Patterns (2×2 Spotlight)</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "server" : "db"}
            >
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

        {/* 1-line top summary strip */}
        <div className={s.topStrip}>{step.strip}</div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 284"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Active-Passive, Follow-the-Sun, Active-Active, and Cell Architecture"
            >
              {/* Outer-rim PanelLink anchor (top rim for row 1, bottom rim for row 2) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {PATTERN_STEPS.map((p, i) => {
                const pos = boxes[i];
                const active = idx === i;
                return (
                  <g
                    key={p.pill}
                    opacity={active ? 1 : 0.44}
                    style={{ cursor: "pointer" }}
                    onClick={() => pick(i)}
                  >
                    {active && (
                      <rect
                        x={pos.x + 3}
                        y={pos.y + 4}
                        width="308"
                        height="114"
                        rx="15"
                        fill="#2a2622"
                      />
                    )}
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width="308"
                      height="114"
                      rx="15"
                      fill={p.fill}
                      stroke={active ? "#2a2622" : p.stroke}
                      strokeWidth={active ? "2.2" : "1.5"}
                    />
                    <text x={pos.x + 16} y={pos.y + 27} fontSize="12" fontWeight="800" fill={p.stroke}>
                      {p.shortTitle}
                    </text>
                    <rect
                      x={pos.x + 178}
                      y={pos.y + 12}
                      width="116"
                      height="21"
                      rx="10"
                      fill="#fff"
                      stroke={p.stroke}
                      strokeWidth="1.2"
                    />
                    <text x={pos.x + 236} y={pos.y + 26} textAnchor="middle" fontSize="8.6" fontWeight="800" fill={p.stroke}>
                      {p.badge}
                    </text>

                    <rect
                      x={pos.x + 14}
                      y={pos.y + 42}
                      width="280"
                      height="58"
                      rx="10"
                      fill="#fff"
                      stroke={p.stroke}
                      strokeWidth="1.2"
                    />
                    <text x={pos.x + 26} y={pos.y + 64} fontSize="9.8" fontWeight="800" fill="#2a2622">
                      • {p.line1}
                    </text>
                    <text x={pos.x + 26} y={pos.y + 84} fontSize="9.6" fontWeight="700" fill="#4f473f">
                      • {p.line2}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Multi-region pattern spotlight">
                {PATTERN_STEPS.map((st, i) => (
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
                  Spotlight →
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
 * 5. STEP 5 — CHOOSE THE RIGHT MULTI-REGION TOPOLOGY (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "social",
    title: "Global Social Feed",
    signal: "100M users posting photos & likes worldwide — instant ~15 ms scrolling matters most",
    winner: "active" as const,
    winnerTone: "server" as const,
    winnerLabel: "Active-Active",
    winnerTools: "Anycast Edge · Local Cache · CRDT Likes",
    why: "Social feeds are 99% reads and tolerate 1–2 seconds of eventual consistency. Active-Active serves timelines locally in ~15 ms (milliseconds) and merges like counters cleanly with CRDTs (Conflict-free Replicated Data Types).",
    switchLater: "Introduce Cell Architecture once a single global feed fan-out cluster gets too large to deploy safely at once.",
    passiveNote: "Too slow: Tokyo & EU users wait ~150 ms",
    activeNote: "Winner! Local ~15 ms reads + CRDT likes",
    cellNote: "Great later, but cross-follow needs federation",
  },
  {
    id: "banking",
    title: "EU Banking SaaS",
    signal: "Strict GDPR residency + zero double-spend on transfers for European banks",
    winner: "cell" as const,
    winnerTone: "db" as const,
    winnerLabel: "Cell / Geo-Pin",
    winnerTools: "Frankfurt Cell · Sync Multi-AZ · GDPR Lock",
    why: "GDPR (General Data Protection Regulation) forbids replicating EU citizen PII (Personally Identifiable Information) to US servers. Pinning every EU bank tenant to a Frankfurt Cell guarantees legal compliance, strong ACID (Atomicity, Consistency, Isolation, Durability) ledgers, and zero cross-ocean conflicts.",
    switchLater: "Add a second independent EU region (Dublin or Zurich) as a warm EU-only standby for regional disaster recovery.",
    passiveNote: "Only legal if Standby stays inside EU",
    activeNote: "Violates GDPR if EU PII syncs to US!",
    cellNote: "Winner! EU-pinned data + tiny blast radius",
  },
  {
    id: "ecommerce",
    title: "Regional E-Commerce",
    signal: "95% of shoppers live in North America — need disaster backup without complex sync",
    winner: "passive" as const,
    winnerTone: "client" as const,
    winnerLabel: "Active-Passive",
    winnerTools: "US-East Primary · US-West Warm Standby",
    why: "When 95% of traffic is in one continent, Active-Active adds huge conflict complexity for almost zero latency gain. Active-Passive keeps inventory counts strictly accurate in US-East while US-West stands ready for disaster failover.",
    switchLater: "Upgrade to Read-Local, Write-Home or EU Cells once European sales cross 25% of total revenue.",
    passiveNote: "Winner! Simple, exact stock + DR backup",
    activeNote: "Overkill: risks overselling last item!",
    cellNote: "Extra routing work before you go global",
  },
  {
    id: "chat",
    title: "Global Chat App",
    signal: "Real-time messages across US, EU & APAC — must survive region outages with zero dropped rooms",
    winner: "cell" as const,
    winnerTone: "db" as const,
    winnerLabel: "Cell + Edge",
    winnerTools: "Anycast Edge · Home Cell per Workspace",
    why: "Pinning each workspace or chat room to its nearest Home Cell (Cell Architecture) keeps message ordering strictly linear with zero write conflicts, while BGP (Border Gateway Protocol) Anycast pulls users onto the fast private backbone.",
    switchLater: "Add Active-Active regional message relays if single workspaces frequently span US, EU, and APAC simultaneously.",
    passiveNote: "High latency for Tokyo & EU chat rooms",
    activeNote: "Out-of-order messages across async links",
    cellNote: "Winner! Ordered rooms + isolated blast cap",
  },
] as const;

export function MrChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "passive",
      label: "Active-Passive (Primary + Standby)",
      icon: "/icons/multiregion/region-globe.jpg",
      y: 18,
      note: c.passiveNote,
      path: "M 164 93 L 254 93 L 254 44 L 322 44",
      isWin: c.winner === "passive",
    },
    {
      key: "active",
      label: "Active-Active (All Regions Live)",
      icon: "/icons/multiregion/dns-compass.jpg",
      y: 74,
      note: c.activeNote,
      path: "M 164 93 L 322 93",
      isWin: c.winner === "active",
    },
    {
      key: "cell",
      label: "Cell / Geo-Pin (Pinned Owners)",
      icon: null,
      y: 130,
      note: c.cellNote,
      path: "M 164 93 L 254 93 L 254 156 L 322 156",
      isWin: c.winner === "cell",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world global workloads to the right multi-region blueprint in 5 seconds — avoiding over-engineering on regional apps and legal traps on EU (European Union) data.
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

        <svg className={s.svg} viewBox="0 0 680 198" role="img" aria-label={`Comparing multi-region topologies for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="54" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="86" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="105" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Right comparison lanes (generous gap before PICK ✓ pill!) */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="322"
                y={lane.y}
                width="342"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              {lane.icon ? (
                <image href={lane.icon} x="331" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              ) : (
                <g transform={`translate(331, ${lane.y + 6})`}>
                  <rect x="2" y="2" width="32" height="32" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <rect x="7" y="7" width="9" height="9" rx="2.5" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.1" />
                  <rect x="20" y="7" width="9" height="9" rx="2.5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.1" />
                  <rect x="7" y="20" width="9" height="9" rx="2.5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.1" />
                  <rect x="20" y="20" width="9" height="9" rx="2.5" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.1" />
                </g>
              )}
              <text x="376" y={lane.y + 20} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="376" y={lane.y + 36} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="628" y={lane.y + 27} textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>→ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the Global Edge Hub: Start with Geo DNS (Domain Name System) + BGP (Border Gateway Protocol) Anycast to route users to the closest region (~15 ms local), then split your architecture across 3 branches — Routing & Active-Active, Data & Write Conflicts, and Residency & Cell Failover.",
    anchor: { x: 97, y: 14 },
  },
  {
    label: "Q1 · Active-Active",
    say: "Point at Branch 1 (Routing & Active-Active): Only choose Active-Active when you truly need ~15 ms (milliseconds) local latency worldwide or sub-minute region failover. Otherwise, start with Active-Passive or Read-Local, Write-Home to avoid multi-writer conflict headaches.",
    anchor: { x: 506, y: 14 },
  },
  {
    label: "Q2 · Write Conflict",
    say: "Point at Branch 2 (Data & Write Conflicts): Async Active-Active lets US and EU write the same row simultaneously. Solve it by avoiding conflicts (Write-Home / Geo-Pinning), auto-merging with CRDTs (Conflict-free Replicated Data Types), or using Spanner TrueTime / HLC (Hybrid Logical Clocks) when strong SQL ordering is mandatory.",
    anchor: { x: 662, y: 134 },
  },
  {
    label: "Q3 · Data Residency",
    say: "Point at Branch 3 (Residency & Failover): Under GDPR (General Data Protection Regulation), pin EU citizen PII (Personally Identifiable Information), backups, and encryption keys strictly inside Frankfurt Cells — never replicate raw EU rows to US clusters, and cap blast radius per Cell.",
    anchor: { x: 506, y: 254 },
  },
  {
    label: "Q4 · Speed of Light",
    say: "Point at Branch 2 wire (Speed of Light): Fiber physics caps cross-ocean sync writes at ~120 ms (milliseconds) round-trip. Keep 95% of reads local (~15 ms), push static assets to CDN (Content Delivery Network) edge, and reserve cross-region quorum strictly for critical money or seat writes.",
    anchor: { x: 266, y: 146 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · When do you pick Active-Active vs Active-Passive?",
    a: "Start with Active-Passive (simple, zero conflicts) for regional apps; upgrade to Active-Active or Write-Home when global ~15 ms latency or instant region failover is required.",
  },
  {
    tab: 2,
    q: "Q2 · How do you resolve Active-Active write conflicts?",
    a: "Avoid them via Geo-Pinning / Write-Home, merge safely with CRDTs (Conflict-free Replicated Data Types), avoid naive LWW (Last Write Wins) for critical data, or use Spanner / HLC for global transactions.",
  },
  {
    tab: 3,
    q: "Q3 · How do you enforce GDPR data residency?",
    a: "Pin EU user rows, logs, backups, and KMS (Key Management Service) keys strictly inside Frankfurt Cells — only anonymized aggregates may cross borders.",
  },
  {
    tab: 4,
    q: "Q4 · Why can't we make cross-ocean sync writes take 10 ms?",
    a: "Speed of light in optical fiber (~200,000 km/s) sets a hard ~120 ms (milliseconds) round-trip floor between Virginia and Frankfurt — serve reads locally and minimize cross-ocean consensus.",
  },
] as const;

const PITCH_30S =
  "For Multi-Region Architecture, I first check whether the business actually needs Active-Active — regional apps should start with Active-Passive (zero write conflicts, clean failover). For global apps, I put BGP (Border Gateway Protocol) Anycast and Geo DNS (Domain Name System) in front of US, EU, and APAC regions so reads finish locally in ~15 ms (milliseconds) while respecting the ~120 ms (milliseconds) speed-of-light floor for cross-ocean sync writes. To handle data cleanly, I prefer Geo-Pinning or Read-Local, Write-Home so each user row has one authoritative writer; where true multi-writer is needed, I use CRDTs (Conflict-free Replicated Data Types) instead of naive LWW (Last Write Wins) or Spanner / HLC (Hybrid Logical Clocks) for global SQL transactions. Finally, I isolate tenants into regional Cells to cap blast radius and keep EU PII (Personally Identifiable Information) strictly inside Frankfurt for GDPR (General Data Protection Regulation) compliance.";

const MEMORY_PILLS = [
  "Local Read ~15 ms vs Ocean Write ~120 ms",
  "BGP Anycast = 1 IP + Instant Failover",
  "Read-Local, Write-Home = Zero Conflicts",
  "CRDT Merges Safely · LWW Risks Data Loss",
  "GDPR = Pin EU PII + Backups in Frankfurt",
  "Cell Architecture = Small Blast Radius",
];

export function MrInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showRouting = idx === 0 || idx === 1;
  const showData = idx === 0 || idx === 2 || idx === 4;
  const showResidency = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch whiteboard in your interview: connect Global Edge to Routing &amp; Active-Active, Data &amp; Write Conflicts, and GDPR (General Data Protection Regulation) Residency &amp; Cell Failover.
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
          aria-label="Interview whiteboard connecting Global Edge to Routing and Active-Active, Data and Write Conflicts, and Residency and Cell Failover"
        >
          {/* Outer-rim PanelLink anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Global Edge Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.9" />
          <image href="/icons/multiregion/region-globe.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Global Edge</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Geo DNS + Anycast</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 248 102 L 248 54 L 352 54"
            stroke={showRouting ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showRouting ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={idx === 4 ? "#b7852b" : showData ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showData ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResidency ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showResidency ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showRouting && (
            <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showData && idx !== 4 && (
            <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResidency && (
            <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.2s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Speed-of-Light pill on middle wire */}
          {idx === 4 && (
            <g>
              <rect x="194" y="120" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                ~15 ms Local · ~120 ms Ocean
              </text>
            </g>
          )}

          {/* Branch 1: Routing & Active-Active */}
          <g opacity={showRouting ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/multiregion/dns-compass.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Routing &amp; Active-Active</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Geo DNS · Anycast · Passive vs Active</text>
          </g>

          {/* Branch 2: Data & Write Conflicts */}
          <g opacity={showData ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 2 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <g transform="translate(364, 110)">
              <rect x="2" y="2" width="44" height="44" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
              <text x="24" y="29" textAnchor="middle" fontSize="18" fontWeight="900" fill="#a8402f">⚡</text>
            </g>
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#7c271b">2 · Data &amp; Write Conflicts</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Write-Home · CRDT vs LWW · Spanner</text>
          </g>

          {/* Branch 3: Residency & Cell Failover */}
          <g opacity={showResidency ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <g transform="translate(364, 190)">
              <rect x="2" y="2" width="44" height="44" rx="11" fill="#fff" stroke="#4f3285" strokeWidth="1.5" />
              <rect x="9" y="9" width="12" height="12" rx="3" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.2" />
              <rect x="27" y="9" width="12" height="12" rx="3" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
              <rect x="9" y="27" width="12" height="12" rx="3" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
              <rect x="27" y="27" width="12" height="12" rx="3" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.2" />
            </g>
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Residency &amp; Cell Failover</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">GDPR Geo-Pin · Blast Radius Bulkhead</text>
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
          <small>Step 1 · Clarify Scope</small>
          <span>Ask: do we need disaster backup (Active-Passive) or global ~15 ms speed + GDPR residency?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Route &amp; Own Data</small>
          <span>Pair BGP Anycast + Geo DNS with Geo-Pinning or Write-Home to avoid write conflicts.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Contain Blast Radius</small>
          <span>Isolate tenants into Cells and spell out CRDT vs Spanner trade-offs for shared state.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I default to Active-Passive or Geo-Pinned Cells so each user has one home writer with zero conflicts, and only add Active-Active CRDTs or Spanner TrueTime where global multi-writer state is strictly required.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will just turn on Active-Active multi-master everywhere with synchronous replication across all continents so every write is 10 ms and strongly consistent.&rdquo;
        </div>
      </div>
    </div>
  );
}
