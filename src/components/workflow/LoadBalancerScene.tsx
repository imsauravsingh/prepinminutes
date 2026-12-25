"use client";

/*
 * Bespoke white-stage visual scenes for Load Balancers (Fundamentals):
 *   1. LbPillarsScene   (Step 1, moments: 2) — Two core jobs: Split Traffic & Health Checks + dynamic At a glance card
 *   2. LbAlgosScene     (Step 2, moments: 4) — Interactive live animated traffic splitter (Round Robin, Weighted, Least Conn., IP Hash)
 *   3. LbStatelessScene (Step 3, moments: 4) — Logged Out Trap, Sticky Sessions, Shared Store (Redis), Stateless Servers
 *   4. LbHealthScene    (Step 4, moments: 4) — Heartbeat Ping, Server Crashes, Safe Drain, Backup LB (Active-Passive)
 *   5. LbChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning LB setup
 *   6. LbInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + copyable 30s pitch
 */

import { useState } from "react";
import s from "./LoadBalancerScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO CORE JOBS: SPLIT TRAFFIC & HEALTH CHECKS (moments: 2)
 * ========================================================================== */

const LB_PILLARS = [
  {
    id: "lb" as const,
    title: "1 · Split Traffic",
    icon: "/icons/lb/traffic-cop.jpg",
    badge: "Job 1 of 2",
    meta: "One public address in front spreads rush-hour requests evenly across many app servers behind",
    heading: "Split Traffic Across Servers — At a glance",
    tag: "L4 TCP / L7 HTTP Routing",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A restaurant host greets everyone at one front door and guides each party to an open table instead of crowding Table 1.",
      },
      {
        label: "One address, many servers",
        text: "DNS (Domain Name System) points users to one LB (Load Balancer) IP (Internet Protocol) address; the LB fans 3,600 req/s out to 3 servers (1,200 req/s each).",
      },
      {
        label: "Layer 4 vs Layer 7",
        text: "L4 routes fast using TCP (Transmission Control Protocol) IP & port; L7 reads HTTP (Hypertext Transfer Protocol) paths like /api or /images and handles TLS (Transport Layer Security).",
      },
      {
        label: "Instant capacity boost",
        text: "Adding App 4 behind the LB (Load Balancer) raises total capacity without changing the website URL users type.",
      },
    ],
    pro: "Turns a single 2,000 req/s bottleneck into a horizontally scalable pool of servers that share rush-hour traffic smoothly.",
    con: "Splitting traffic blindly without checking server health will still send requests into crashed machines.",
  },
  {
    id: "server" as const,
    title: "2 · Health Checks",
    icon: "/icons/lb/health-heart.jpg",
    badge: "Job 2 of 2",
    meta: "Pings every server every few seconds and silently removes dead machines from rotation",
    heading: "Health Checks & Automatic Failover — At a glance",
    tag: "Zero-Downtime Pool",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A nurse checks each runner's pulse before a relay; if one twists an ankle, the baton automatically goes to the healthy teammates.",
      },
      {
        label: "Heartbeat probe",
        text: "Every 5 seconds, the LB (Load Balancer) sends an HTTP (Hypertext Transfer Protocol) GET /health ping and expects HTTP 200 (OK).",
      },
      {
        label: "Fast removal",
        text: "After 2–3 missed pings, the crashed server is pulled out of the pool so zero new users hit HTTP 502 (Bad Gateway) errors.",
      },
      {
        label: "Safe deploys & recovery",
        text: "When a patched server boots back up and passes /health checks again, the LB (Load Balancer) smoothly brings it back into rotation.",
      },
    ],
    pro: "Keeps the site online automatically when any single app server crashes, reboots, or deploys new code.",
    con: "Remaining healthy servers absorb the extra traffic, so you must keep N+1 spare capacity headroom.",
  },
] as const;

export function LbPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LB_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = LB_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two core jobs of a LB (Load Balancer): spreading rush-hour traffic across healthy servers and automatically skipping crashed machines.
        </span>
      </div>

      <div className={s.grid2}>
        {LB_PILLARS.map((t, i) => {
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

        {/* High-level animated mini overview diagram synced to the selected job */}
        <div className={s.miniDiagramBox}>
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 120" role="img" aria-label="High-level Load Balancer splitting 3,600 requests per second evenly across App 1, App 2, and App 3">
              {/* Wires */}
              <path d="M 136 60 L 244 60" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 382 60 L 434 60 L 434 24 L 496 24" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 382 60 L 496 60" stroke="#244019" strokeWidth="2" fill="none" />
              <path d="M 382 60 L 434 60 L 434 96 L 496 96" stroke="#244019" strokeWidth="2" fill="none" />

              {/* Animated packets painted BEFORE boxes */}
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.1s" path="M 136 60 L 244 60" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 382 60 L 434 60 L 434 24 L 496 24" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 382 60 L 496 60" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.2s" path="M 382 60 L 434 60 L 434 96 L 496 96" />
              </circle>

              {/* Users */}
              <rect x="16" y="26" width="120" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="76" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
              <text x="76" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">3,600 req/s</text>

              {/* Load Balancer */}
              <rect x="244" y="22" width="138" height="76" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.8" />
              <text x="313" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">Load Balancer</text>
              <text x="313" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">1 public IP</text>
              <text x="313" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7a4414">L4 TCP / L7 HTTP</text>

              {/* 3 App Servers */}
              <rect x="496" y="8" width="168" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="580" y="27" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">App 1 · 1,200 req/s ✓</text>

              <rect x="496" y="45" width="168" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="580" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">App 2 · 1,200 req/s ✓</text>

              <rect x="496" y="82" width="168" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="580" y="101" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">App 3 · 1,200 req/s ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 120" role="img" aria-label="High-level Health Check diagram showing GET /health pings detecting crashed App 3 and shifting traffic to App 1 and App 2">
              {/* Wires */}
              <path d="M 196 42 L 486 24" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 196 60 L 486 60" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 196 78 L 486 96" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />

              {/* Animated packets painted BEFORE boxes */}
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 196 42 L 486 24" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 196 60 L 486 60" />
              </circle>
              <circle r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.4s" path="M 196 78 L 486 96" />
              </circle>

              {/* LB Health Checker */}
              <rect x="20" y="22" width="176" height="76" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.8" />
              <text x="108" y="51" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">LB Health Monitor</text>
              <text x="108" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">GET /health every 5 s</text>
              <text x="108" y="83" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">2 of 3 Healthy</text>

              {/* Mid status pill */}
              <rect x="266" y="47" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
              <text x="338" y="62" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Skip dead · 0 errors</text>

              {/* App 1, App 2 healthy, App 3 out */}
              <rect x="486" y="8" width="178" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="575" y="27" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">App 1 · 200 OK (active)</text>

              <rect x="486" y="45" width="178" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="575" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">App 2 · 200 OK (active)</text>

              <rect x="486" y="82" width="178" height="30" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="575" y="101" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">App 3 · Timeout (removed)</text>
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
 * 2. STEP 2 — ROUTING RULES: INTERACTIVE TRAFFIC SPLITTER (moments: 4)
 * ========================================================================== */

const ALGO_STEPS = [
  {
    pill: "1 · Round Robin",
    state: "1 → 2 → 3 → repeat",
    tone: "info" as const,
    badge: "Equal Turns",
    badgeTone: "client" as const,
    title: "Round Robin: Strict Turn-Taking Across Equal Servers",
    note: "Round Robin sends request 1 to App 1, request 2 to App 2, request 3 to App 3, then repeats. Best when all servers have identical CPU (Central Processing Unit) and every request takes similar time — click Send request to watch turns rotate!",
    anchor: { x: 540, y: 20 },
    baseCounts: [2, 2, 2],
    weights: ["1x", "1x", "1x"],
    openConns: [2, 2, 2],
    serverLabels: ["App 1 (Equal)", "App 2 (Equal)", "App 3 (Equal)"],
  },
  {
    pill: "2 · Weighted",
    state: "Bigger box gets more",
    tone: "warn" as const,
    badge: "Capacity Ratio 3:2:1",
    badgeTone: "lb" as const,
    title: "Weighted Round Robin: Match Traffic to Server Power",
    note: "When servers have different sizes (for example App 1 has 3x CPU capacity, App 2 has 2x, App 3 has 1x), Weighted Round Robin sends 3 of every 6 requests to App 1, 2 to App 2, and 1 to App 3 so no small box gets crushed.",
    anchor: { x: 540, y: 20 },
    baseCounts: [3, 2, 1],
    weights: ["3x", "2x", "1x"],
    openConns: [3, 2, 1],
    serverLabels: ["App 1 (Large 3x)", "App 2 (Med 2x)", "App 3 (Small 1x)"],
  },
  {
    pill: "3 · Least Conn.",
    state: "Pick fewest open calls",
    tone: "ok" as const,
    badge: "Smart Live Load",
    badgeTone: "server" as const,
    title: "Least Connections: Skip Busy Servers Holding Slow Exports",
    note: "If App 2 is stuck running slow PDF/CSV exports (holding 7 open connections), Round Robin would keep piling work onto it. Least Connections counts open requests per server and routes new clicks to App 1 or App 3 instead!",
    anchor: { x: 540, y: 244 },
    baseCounts: [3, 1, 3],
    weights: ["1x", "1x", "1x"],
    openConns: [2, 7, 1],
    serverLabels: ["App 1 (2 open)", "App 2 (7 open · slow!)", "App 3 (1 open)"],
  },
  {
    pill: "4 · IP Hash",
    state: "hash(IP) % 3 = same box",
    tone: "info" as const,
    badge: "Deterministic Pin",
    badgeTone: "db" as const,
    title: "IP (Internet Protocol) Hash: Same User Always Hits Same Server",
    note: "The LB (Load Balancer) hashes the client IP (Internet Protocol) address modulo 3 so User A always lands on App 1 and User B always lands on App 3 — great for local in-memory caches, but risky if one office shares one IP.",
    anchor: { x: 540, y: 244 },
    baseCounts: [4, 1, 2],
    weights: ["Hash 0", "Hash 1", "Hash 2"],
    openConns: [4, 1, 2],
    serverLabels: ["App 1 (User A pinned)", "App 2 (User C pinned)", "App 3 (User B pinned)"],
  },
] as const;

const WEIGHTED_RING = [0, 0, 0, 1, 1, 2] as const;
const IP_HASH_USERS = [
  { name: "User A (10.0.1.4)", target: 0 },
  { name: "User A (10.0.1.4)", target: 0 },
  { name: "User B (10.0.2.9)", target: 2 },
  { name: "User A (10.0.1.4)", target: 0 },
  { name: "User C (10.0.3.2)", target: 1 },
  { name: "User B (10.0.2.9)", target: 2 },
] as const;

export function LbAlgosScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const [simState, setSimState] = useState<{ algo: number; extra: [number, number, number]; clicks: number; lastTarget: number; lastLabel: string }>({
    algo: 0,
    extra: [0, 0, 0],
    clicks: 0,
    lastTarget: 0,
    lastLabel: "Click + Send request to watch live routing",
  });

  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ALGO_STEPS.length - 1);
  const step = ALGO_STEPS[idx];

  const activeSim =
    simState.algo === idx
      ? simState
      : { algo: idx, extra: [0, 0, 0] as [number, number, number], clicks: 0, lastTarget: idx === 2 ? 2 : 0, lastLabel: "Click + Send request to test this rule" };

  const counts: [number, number, number] = [
    step.baseCounts[0] + activeSim.extra[0],
    step.baseCounts[1] + activeSim.extra[1],
    step.baseCounts[2] + activeSim.extra[2],
  ];

  const liveOpen: [number, number, number] = [
    step.openConns[0] + activeSim.extra[0],
    step.openConns[1] + activeSim.extra[1],
    step.openConns[2] + activeSim.extra[2],
  ];

  const sendOne = () => {
    const nextClicks = activeSim.clicks + 1;
    let target = 0;
    let label = "";

    if (idx === 0) {
      target = (nextClicks - 1) % 3;
      label = `Req #${nextClicks} → App ${target + 1} (turn ${(target + 1)} of 3)`;
    } else if (idx === 1) {
      target = WEIGHTED_RING[(nextClicks - 1) % WEIGHTED_RING.length];
      label = `Req #${nextClicks} → App ${target + 1} (weight ${step.weights[target]})`;
    } else if (idx === 2) {
      const minVal = Math.min(liveOpen[0], liveOpen[1], liveOpen[2]);
      target = liveOpen.indexOf(minVal);
      label = `Req #${nextClicks} → App ${target + 1} (fewest open: ${minVal})`;
    } else {
      const sample = IP_HASH_USERS[(nextClicks - 1) % IP_HASH_USERS.length];
      target = sample.target;
      label = `${sample.name} → hash % 3 = App ${target + 1}`;
    }

    const nextExtra: [number, number, number] = [...activeSim.extra];
    nextExtra[target] += 1;
    setSimState({ algo: idx, extra: nextExtra, clicks: nextClicks, lastTarget: target, lastLabel: label });
  };

  const resetSim = () => {
    setSimState({ algo: idx, extra: [0, 0, 0], clicks: 0, lastTarget: idx === 2 ? 2 : 0, lastLabel: "Counts reset — click + Send request" });
  };

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const paths = [
    "M 322 132 L 374 132 L 374 54 L 424 54",
    "M 322 132 L 424 132",
    "M 322 132 L 374 132 L 374 210 L 424 210",
  ];

  const maxCount = Math.max(6, counts[0], counts[1], counts[2]);

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how the LB (Load Balancer) chooses the next server under 4 routing rules — Round Robin, Weighted, Least Connections, and IP (Internet Protocol) Hash.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label={`Interactive load balancer traffic splitter showing ${step.pill}`}>
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Incoming wire from Users to LB */}
              <path d="M 132 132 L 194 132" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.2s" path="M 132 132 L 194 132" />
              </circle>

              {/* Outgoing wires from LB to 3 Servers */}
              {paths.map((p, i) => {
                const isSlowBusy = idx === 2 && i === 1;
                const isPrimary =
                  idx === 0 ||
                  (idx === 1 && i === 0) ||
                  (idx === 2 && i !== 1) ||
                  (idx === 3 && i === 0);
                return (
                  <g key={p}>
                    <path
                      d={p}
                      stroke={isSlowBusy ? "#a8402f" : isPrimary ? "#244019" : "#9c9184"}
                      strokeWidth={activeSim.lastTarget === i ? "2.8" : isPrimary ? "2.2" : "1.6"}
                      strokeDasharray={isSlowBusy ? "5 4" : undefined}
                      fill="none"
                    />
                    {!isSlowBusy && (
                      <circle r="4" fill={activeSim.lastTarget === i ? "#d97706" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion
                          dur={idx === 1 ? `${1.2 + i * 0.45}s` : "1.6s"}
                          repeatCount="indefinite"
                          begin={`${-0.3 - i * 0.45}s`}
                          path={p}
                        />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Left: Users box */}
              <rect x="14" y="86" width="118" height="92" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="73" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Users</text>
              <text x="73" y="136" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">HTTP Requests</text>
              <text x="73" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">
                {idx === 3 ? "User A · B · C" : "Live Stream"}
              </text>

              {/* Middle: LB Splitter */}
              <rect x="194" y="64" width="128" height="136" rx="15" fill="#fee6cc" stroke="#7a4414" strokeWidth="2" />
              <image href="/icons/lb/traffic-cop.jpg" x="228" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="258" y="150" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">Load Balancer</text>
              <text x="258" y="167" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">{step.pill.replace(/^\d\s·\s/, "")}</text>
              <text x="258" y="185" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7a4414">{step.state}</text>

              {/* Right: 3 App Server Cards with live load bars */}
              {[0, 1, 2].map((i) => {
                const yTop = 20 + i * 78;
                const isBusy = idx === 2 && i === 1;
                const isLast = activeSim.lastTarget === i;
                const fillPct = Math.min(100, Math.round((counts[i] / maxCount) * 100));
                const barW = Math.max(14, Math.round((fillPct / 100) * 150));

                return (
                  <g key={i}>
                    <rect
                      x="424"
                      y={yTop}
                      width="240"
                      height="68"
                      rx="13"
                      fill={isBusy ? "#fce0dc" : isLast ? "#e2f2d7" : "#fbfaf7"}
                      stroke={isBusy ? "#a8402f" : isLast ? "#244019" : "#2a2622"}
                      strokeWidth={isLast || isBusy ? "2.1" : "1.5"}
                    />
                    <text x="438" y={yTop + 21} fontSize="11.4" fontWeight="800" fill={isBusy ? "#7c271b" : "#2a2622"}>
                      {step.serverLabels[i]}
                    </text>

                    {/* Weight / Hash pill on top right */}
                    <rect
                      x="592"
                      y={yTop + 8}
                      width="62"
                      height="20"
                      rx="10"
                      fill={isBusy ? "#fff" : "#fff3d6"}
                      stroke={isBusy ? "#a8402f" : "#b7852b"}
                      strokeWidth="1.2"
                    />
                    <text x="623" y={yTop + 21} textAnchor="middle" fontSize="8.9" fontWeight="800" fill={isBusy ? "#a8402f" : "#6b4910"}>
                      {idx === 2 ? `${liveOpen[i]} open` : step.weights[i]}
                    </text>

                    {/* Meter track */}
                    <rect x="438" y={yTop + 34} width="150" height="12" rx="6" fill="#ebe5dc" stroke="#cdbfab" strokeWidth="1" />
                    <rect
                      x="438"
                      y={yTop + 34}
                      width={isBusy ? 142 : barW}
                      height="12"
                      rx="6"
                      fill={isBusy ? "#d9534f" : "#4d8b31"}
                    />
                    <text x="596" y={yTop + 44} fontSize="9.8" fontWeight="800" fill={isBusy ? "#a8402f" : "#244019"}>
                      {counts[i]} reqs
                    </text>

                    <text x="438" y={yTop + 60} fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {isBusy
                        ? "Skipped while slow exports finish"
                        : isLast
                          ? "★ Received latest routed request"
                          : "Ready for next request"}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Interactive live traffic trigger */}
            <div className={s.simStrip}>
              <div className={s.simBtns}>
                <button type="button" className={s.simActionBtn} onClick={sendOne}>
                  + Send request
                </button>
                <button type="button" className={s.simResetBtn} onClick={resetSim}>
                  Reset counts
                </button>
              </div>
              <span className={s.simTrace}>{activeSim.lastLabel}</span>
            </div>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Routing algorithm steps">
                {ALGO_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#dfebf9" }} /> Incoming HTTP request</span>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#e2f2d7" }} /> Healthy server selected</span>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#fce0dc" }} /> Busy / slow server skipped</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ALGO_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div>
                  <div className={s.storyHead}>
                    <b>{st.pill}</b>
                    <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                  </div>
                  <p className={s.storyText}>{st.note}</p>
                </div>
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
 * 3. STEP 3 — SESSIONS: LOGGED OUT TRAP TO STATELESS SERVERS (moments: 4)
 * ========================================================================== */

const SESSION_STEPS = [
  {
    pill: "1 · Logged Out Trap",
    state: "2 of 3 clicks fail",
    tone: "bad" as const,
    badge: "In-Memory Trap",
    badgeTone: "bad" as const,
    title: "Trap: Storing Login Sessions Inside One Server's RAM",
    note: "Priya logs in on App 1, which saves her login cookie inside App 1's own RAM (Random Access Memory). Her next click is routed by the LB (Load Balancer) to App 2 — App 2 has never heard of her and kicks her back to the login screen!",
    anchor: { x: 472, y: 224 },
  },
  {
    pill: "2 · Sticky Sessions",
    state: "Pinned · Uneven risk",
    tone: "warn" as const,
    badge: "Cookie Affinity",
    badgeTone: "warn" as const,
    title: "Quick Patch: Sticky Sessions Pin Each User to One Box",
    note: "With Sticky Sessions (session affinity), the LB (Load Balancer) attaches a cookie so Priya always returns to App 1. It fixes random logouts quickly, but if App 1 crashes she still gets logged out — and heavy power users overload one server.",
    anchor: { x: 472, y: 24 },
  },
  {
    pill: "3 · Shared Store",
    state: "~1 ms Redis lookup",
    tone: "ok" as const,
    badge: "External Session Store",
    badgeTone: "cache" as const,
    title: "Production Fix: Move Sessions Out to Shared Redis",
    note: "Instead of hiding sessions inside App 1's RAM (Random Access Memory), every app server reads and writes sessions in one fast shared Redis store (~1 ms lookup). Now Priya can log in on App 1 and click straight onto App 2 seamlessly.",
    anchor: { x: 602, y: 66 },
  },
  {
    pill: "4 · Stateless Servers",
    state: "Any server · Any user",
    tone: "ok" as const,
    badge: "Cloud Gold Standard",
    badgeTone: "server" as const,
    title: "Stateless App Servers: Scale, Restart, or Crash Safely",
    note: "Because app servers hold zero user state in memory, they are completely stateless. You can restart App 1 for a deploy, add App 4 during a flash sale, or survive a crash — zero users ever get logged out!",
    anchor: { x: 419, y: 24 },
  },
] as const;

export function LbStatelessScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SESSION_STEPS.length - 1);
  const step = SESSION_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const showRedis = idx >= 2;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Stop users from getting logged out behind a LB (Load Balancer) by moving login sessions out of server RAM (Random Access Memory) into a shared store so servers stay stateless.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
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
            <svg className={s.svg} viewBox="0 0 680 250" role="img" aria-label={`Load balancer session handling: ${step.pill}`}>
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires: User -> LB */}
              <path d="M 118 124 L 170 124" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 118 124 L 170 124" />
              </circle>

              {/* Wires: LB -> App 1 & App 2 */}
              <path
                d="M 276 106 L 316 106 L 316 64 L 354 64"
                stroke={idx === 1 ? "#b7852b" : "#244019"}
                strokeWidth="2.3"
                fill="none"
              />
              <path
                d="M 276 142 L 316 142 L 316 184 L 354 184"
                stroke={idx === 0 ? "#a8402f" : idx === 1 ? "#d6cfc4" : "#244019"}
                strokeWidth={idx === 1 ? "1.6" : "2.3"}
                strokeDasharray={idx === 1 ? "5 4" : undefined}
                fill="none"
              />

              {/* Animated packets LB -> Apps */}
              <circle r="3.8" fill={idx === 1 ? "#b7852b" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 276 106 L 316 106 L 316 64 L 354 64" />
              </circle>
              {idx !== 1 && (
                <circle r="3.8" fill={idx === 0 ? "#a8402f" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 276 142 L 316 142 L 316 184 L 354 184" />
                </circle>
              )}

              {/* Wires: Apps -> Shared Redis (steps 3 & 4) */}
              {showRedis && (
                <>
                  <path d="M 484 64 L 516 64 L 516 106 L 538 106" stroke="#7b2541" strokeWidth="2.1" fill="none" />
                  <path d="M 484 184 L 516 184 L 516 142 L 538 142" stroke="#7b2541" strokeWidth="2.1" fill="none" />
                  <circle r="3.8" fill="#c03964" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 484 64 L 516 64 L 516 106 L 538 106" />
                  </circle>
                  <circle r="3.8" fill="#c03964" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 484 184 L 516 184 L 516 142 L 538 142" />
                  </circle>
                </>
              )}

              {/* User box */}
              <rect x="14" y="84" width="104" height="80" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="66" y="114" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Priya</text>
              <text x="66" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Cookie: sid=42</text>
              <text x="66" y="149" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">
                {idx === 0 ? "Click 1 → Click 2" : idx === 1 ? "Pinned to App 1" : "Any server OK ✓"}
              </text>

              {/* LB box */}
              <rect x="170" y="78" width="106" height="92" rx="14" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.8" />
              <text x="223" y="110" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">Load</text>
              <text x="223" y="126" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">Balancer</text>
              <text x="223" y="148" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#5b534a">
                {idx === 1 ? "Sticky cookie" : "Even split"}
              </text>

              {/* App 1 */}
              <rect
                x="354"
                y="24"
                width={showRedis ? 130 : 236}
                height="80"
                rx="13"
                fill={idx === 1 ? "#fff3d6" : "#e2f2d7"}
                stroke={idx === 1 ? "#b7852b" : "#244019"}
                strokeWidth="1.8"
              />
              <text x={showRedis ? 419 : 472} y="49" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
                {idx === 3 ? "App 1 (Stateless)" : "App 1"}
              </text>
              <text x={showRedis ? 419 : 472} y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                {idx === 0
                  ? "RAM: sid=42 ✓ (Login saved here)"
                  : idx === 1
                    ? "RAM: sid=42 · Overloaded by power users"
                    : "Reads sid=42 from Redis"}
              </text>
              <text x={showRedis ? 419 : 472} y="88" textAnchor="middle" fontSize="8.9" fontWeight="800" fill={idx === 1 ? "#6b4910" : "#244019"}>
                {idx === 0 ? "Click 1: Logged in ✓" : idx === 1 ? "⚠ Crash logs Priya out!" : idx === 3 ? "Safe to restart anytime ✓" : "Zero local session"}
              </text>

              {/* App 2 */}
              <rect
                x="354"
                y="144"
                width={showRedis ? 130 : 236}
                height="80"
                rx="13"
                fill={idx === 0 ? "#fce0dc" : idx === 1 ? "#f7f4ee" : "#e2f2d7"}
                stroke={idx === 0 ? "#a8402f" : idx === 1 ? "#cdbfab" : "#244019"}
                strokeWidth={idx === 0 || idx >= 2 ? "1.8" : "1.4"}
                opacity={idx === 1 ? 0.6 : 1}
              />
              <text x={showRedis ? 419 : 472} y="169" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 0 ? "#7c271b" : "#2a2622"}>
                {idx === 3 ? "App 2 (Stateless)" : "App 2"}
              </text>
              <text x={showRedis ? 419 : 472} y="188" textAnchor="middle" fontSize="9.2" fontWeight="700" fill={idx === 0 ? "#a8402f" : "#4f473f"}>
                {idx === 0
                  ? "RAM: empty — Who is sid=42?!"
                  : idx === 1
                    ? "Idle · cannot help Priya"
                    : "Reads sid=42 from Redis"}
              </text>
              <text x={showRedis ? 419 : 472} y="208" textAnchor="middle" fontSize="8.9" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#244019"}>
                {idx === 0 ? "✕ Click 2: Logged out!" : idx === 1 ? "Uneven cluster load" : "Click 2: Logged in ✓"}
              </text>

              {/* Shared Redis Store (steps 3 & 4) */}
              {showRedis && (
                <g>
                  <rect x="538" y="66" width="128" height="116" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="2" />
                  <text x="602" y="96" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7b2541">Shared Redis</text>
                  <text x="602" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Session Store</text>
                  <rect x="552" y="126" width="100" height="22" rx="8" fill="#fff" stroke="#e3a8bc" strokeWidth="1.2" />
                  <text x="602" y="140" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">sid=42 → Priya</text>
                  <text x="602" y="168" textAnchor="middle" fontSize="8.9" fontWeight="800" fill="#244019">~1 ms lookup ✓</text>
                </g>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Session steps">
                {SESSION_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SESSION_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div>
                  <div className={s.storyHead}>
                    <b>{st.pill}</b>
                    <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                  </div>
                  <p className={s.storyText}>{st.note}</p>
                </div>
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
 * 4. STEP 4 — HEALTH & BACKUP: HEARTBEATS, DRAIN & ACTIVE-PASSIVE LB (moments: 4)
 * ========================================================================== */

const HEALTH_STEPS = [
  {
    pill: "1 · Heartbeat Ping",
    state: "GET /health · 200 OK",
    tone: "ok" as const,
    badge: "Every 5 Seconds",
    badgeTone: "server" as const,
    title: "Active Health Checks: Continuous Pulse Monitoring",
    note: "Every 5 seconds the LB (Load Balancer) sends an HTTP (Hypertext Transfer Protocol) GET /health request to each server. Healthy servers reply HTTP 200 (OK) only when their app process and database connection are ready.",
    anchor: { x: 256, y: 40 },
  },
  {
    pill: "2 · Server Crashes",
    state: "33% errors → 0.1%",
    tone: "bad" as const,
    badge: "Auto-Evict Dead Box",
    badgeTone: "bad" as const,
    title: "App 3 Crashes: Remove From Pool Before Users Notice",
    note: "When App 3 runs out of memory and stops replying, 2 missed pings trigger automatic removal. The LB (Load Balancer) shifts all 3,600 req/s onto App 1 and App 2 (1,800 req/s each), dropping failed requests from 33% back to 0.1%.",
    anchor: { x: 544, y: 244 },
  },
  {
    pill: "3 · Safe Drain",
    state: "Finish in-flight calls",
    tone: "warn" as const,
    badge: "Zero-Drop Deploy",
    badgeTone: "warn" as const,
    title: "Graceful Connection Draining During Deploys",
    note: "Before restarting App 2 for a code deploy, the LB (Load Balancer) stops sending new requests to App 2 while letting existing in-flight checkout calls finish cleanly for up to 30 seconds — zero cut-off payments!",
    anchor: { x: 256, y: 40 },
  },
  {
    pill: "4 · Backup LB",
    state: "No SPOF · Active-Passive",
    tone: "ok" as const,
    badge: "LB Redundancy",
    badgeTone: "lb" as const,
    title: "Backup LB (Load Balancer): Remove the Single Point of Failure",
    note: "If every user flows through one LB (Load Balancer), that LB becomes a SPOF (Single Point Of Failure). A Standby LB watches the Primary with heartbeats and grabs its shared VIP (Virtual Internet Protocol) address in seconds if Primary dies!",
    anchor: { x: 256, y: 246 },
  },
] as const;

export function LbHealthScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), HEALTH_STEPS.length - 1);
  const step = HEALTH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const showStandby = idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Keep traffic flowing even when servers crash, deploy new code, or when the LB (Load Balancer) itself fails — eliminating every SPOF (Single Point Of Failure).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{step.title}</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label={`Health checks and redundancy: ${step.pill}`}>
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Users -> LB wire */}
              <path d="M 118 96 L 182 96" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 118 96 L 182 96" />
              </circle>

              {/* LB -> 3 Apps */}
              <path d="M 330 82 L 382 82 L 382 54 L 424 54" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path
                d="M 330 96 L 382 96 L 382 132 L 424 132"
                stroke={idx === 2 ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray={idx === 2 ? "5 4" : undefined}
                fill="none"
              />
              <path
                d="M 330 112 L 382 112 L 382 210 L 424 210"
                stroke={idx === 1 ? "#a8402f" : "#244019"}
                strokeWidth={idx === 1 ? "1.8" : "2.2"}
                strokeDasharray={idx === 1 ? "5 4" : undefined}
                fill="none"
              />

              {/* Animated dots on active wires */}
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 330 82 L 382 82 L 382 54 L 424 54" />
              </circle>
              <circle r="3.8" fill={idx === 2 ? "#b7852b" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur={idx === 2 ? "2.4s" : "1.5s"} repeatCount="indefinite" begin="-0.7s" path="M 330 96 L 382 96 L 382 132 L 424 132" />
              </circle>
              {idx !== 1 && (
                <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 330 112 L 382 112 L 382 210 L 424 210" />
                </circle>
              )}

              {/* Standby LB Heartbeat wire (step 4) */}
              {showStandby && (
                <>
                  <path d="M 256 154 L 256 184" stroke="#7a4414" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <circle r="3.6" fill="#d97706" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 256 154 L 256 184" />
                  </circle>
                </>
              )}

              {/* Users */}
              <rect x="14" y="56" width="104" height="80" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="66" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
              <text x="66" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">3,600 req/s</text>
              <text x="66" y="123" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">
                {showStandby ? "Shared VIP" : "Public DNS"}
              </text>

              {/* Primary LB */}
              <rect x="182" y="40" width="148" height="114" rx="14" fill="#fee6cc" stroke="#7a4414" strokeWidth="2" />
              <image href="/icons/lb/health-heart.jpg" x="228" y="46" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
              <text x="256" y="114" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">
                {showStandby ? "Primary LB (Active)" : "Load Balancer"}
              </text>
              <text x="256" y="131" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                {idx === 0 ? "Ping GET /health" : idx === 1 ? "Evicts App 3 ✓" : idx === 2 ? "Draining App 2" : "Holds VIP 203.0.113.5"}
              </text>
              <text x="256" y="145" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">
                {idx === 1 ? "2/3 Healthy" : "3/3 Pool Ready"}
              </text>

              {/* Standby LB (Step 4) */}
              {showStandby && (
                <g>
                  <rect x="182" y="184" width="148" height="62" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="256" y="207" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Standby LB (Backup)</text>
                  <text x="256" y="223" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Watches heartbeat · 0 SPOF</text>
                  <text x="256" y="238" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#244019">Takes VIP in &lt;3 s ✓</text>
                </g>
              )}

              {/* App 1 */}
              <rect x="424" y="20" width="240" height="68" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="438" y="43" fontSize="11.5" fontWeight="800" fill="#244019">App 1 · Healthy ✓</text>
              <text x="438" y="61" fontSize="9.2" fontWeight="700" fill="#4f473f">
                {idx === 1 ? "Carrying 1,800 req/s (N+1 headroom)" : idx === 2 ? "Absorbing new traffic during deploy" : "GET /health → HTTP 200 OK"}
              </text>
              <text x="438" y="77" fontSize="8.8" fontWeight="800" fill="#244019">In rotation</text>

              {/* App 2 */}
              <rect
                x="424"
                y="98"
                width="240"
                height="68"
                rx="13"
                fill={idx === 2 ? "#fff3d6" : "#e2f2d7"}
                stroke={idx === 2 ? "#b7852b" : "#244019"}
                strokeWidth={idx === 2 ? "2.1" : "1.7"}
              />
              <text x="438" y="121" fontSize="11.5" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#244019"}>
                {idx === 2 ? "App 2 · Draining (Deploy)" : "App 2 · Healthy ✓"}
              </text>
              <text x="438" y="139" fontSize="9.2" fontWeight="700" fill="#4f473f">
                {idx === 2 ? "0 new requests · 2 in-flight finishing" : idx === 1 ? "Carrying 1,800 req/s (N+1 headroom)" : "GET /health → HTTP 200 OK"}
              </text>
              <text x="438" y="155" fontSize="8.8" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#244019"}>
                {idx === 2 ? "Restarts safely after 0 open calls ✓" : "In rotation"}
              </text>

              {/* App 3 */}
              <rect
                x="424"
                y="176"
                width="240"
                height="68"
                rx="13"
                fill={idx === 1 ? "#fce0dc" : "#e2f2d7"}
                stroke={idx === 1 ? "#a8402f" : "#244019"}
                strokeWidth={idx === 1 ? "2.1" : "1.7"}
                strokeDasharray={idx === 1 ? "5 3" : undefined}
              />
              <text x="438" y="199" fontSize="11.5" fontWeight="800" fill={idx === 1 ? "#a8402f" : "#244019"}>
                {idx === 1 ? "App 3 · CRASHED ✕" : "App 3 · Healthy ✓"}
              </text>
              <text x="438" y="217" fontSize="9.2" fontWeight="700" fill={idx === 1 ? "#7c271b" : "#4f473f"}>
                {idx === 1 ? "GET /health → Timeout (2 misses)" : "GET /health → HTTP 200 OK"}
              </text>
              <text x="438" y="233" fontSize="8.8" fontWeight="800" fill={idx === 1 ? "#a8402f" : "#244019"}>
                {idx === 1 ? "Removed from pool · 0 user errors ✓" : "In rotation"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Health and backup steps">
                {HEALTH_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {HEALTH_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div>
                  <div className={s.storyHead}>
                    <b>{st.pill}</b>
                    <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                  </div>
                  <p className={s.storyText}>{st.note}</p>
                </div>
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
 * 5. STEP 5 — CHOOSE: MATCH 4 REAL WORKLOADS TO THE RIGHT LB SETUP (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "equal-api",
    title: "1 · Equal API",
    signal: "Fast JSON endpoints · identical servers · ~15 ms each",
    winner: "rr" as const,
    winnerLabel: "L7 + Round Robin",
    winnerTone: "client" as const,
    winnerTools: "ALB / NGINX · Stateless + Redis",
    why: "When every server has identical CPU (Central Processing Unit) and every HTTP (Hypertext Transfer Protocol) API call finishes in ~15 ms, Round Robin spreads work evenly with zero tracking overhead.",
    watchOut: "Switch to Least Connections if you later add heavy report or video-processing endpoints to the same pool.",
    rrNote: "Winner! Fast, simple, perfectly balanced ✓",
    lcNote: "Works too, but extra connection tracking is unnecessary",
    l4Note: "Misses HTTP path routing (/api vs /static)",
  },
  {
    id: "heavy-exports",
    title: "2 · Heavy Exports",
    signal: "Mixed 20 ms clicks + 12-second PDF/CSV report downloads",
    winner: "lc" as const,
    winnerLabel: "L7 + Least Conn.",
    winnerTone: "server" as const,
    winnerTools: "HAProxy / Envoy · Least Connections",
    why: "Slow exports hold connections open for seconds. Least Connections counts active open calls and routes quick clicks away from any server stuck rendering reports.",
    watchOut: "Pair with connection draining so deploys never kill a 12-second report halfway through.",
    rrNote: "Piles fast clicks behind slow 12 s exports!",
    lcNote: "Winner! Routes around busy report servers ✓",
    l4Note: "Cannot inspect HTTP paths to isolate /export traffic",
  },
  {
    id: "live-chat",
    title: "3 · Live Chat",
    signal: "Millions of long-lived WebSocket / TCP chat connections",
    winner: "l4" as const,
    winnerLabel: "L4 TCP + Least Conn.",
    winnerTone: "lb" as const,
    winnerTools: "NLB (Network LB) · Ultra-Low Latency",
    why: "Chat apps keep persistent TCP (Transmission Control Protocol) connections open for hours. An L4 LB (Load Balancer) forwards packets at wire speed without parsing every message, and Least Connections balances open sockets.",
    watchOut: "Never rely on sticky in-memory chat state alone — store presence and recent messages in shared Redis.",
    rrNote: "Reconnecting bursts create uneven long-lived socket piles",
    lcNote: "Good algorithm, but L7 HTTP parsing adds overhead",
    l4Note: "Winner! Wire-speed TCP forwarding + socket balance ✓",
  },
  {
    id: "global-app",
    title: "4 · Global App",
    signal: "Users in Tokyo, London, and New York · zero SPOF",
    winner: "global" as const,
    winnerLabel: "DNS + Multi-Region LB",
    winnerTone: "db" as const,
    winnerTools: "Geo-DNS + Active-Active Regional LBs",
    why: "Geo-DNS (Domain Name System) sends each user to the closest region's redundant LB (Load Balancer) pair, cutting cross-ocean latency and removing any single region as a SPOF (Single Point Of Failure).",
    watchOut: "DNS records are cached by browsers (TTL), so keep health-checked Active-Passive LBs inside every region for instant failover.",
    rrNote: "Single-region Round Robin forces Tokyo users across an ocean",
    lcNote: "Great inside each region, needs Geo-DNS in front",
    l4Note: "Winner! Geo-DNS + redundant regional LBs ✓",
  },
] as const;

export function LbChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "rr",
      label: "L7 HTTP + Round Robin",
      icon: "/icons/lb/traffic-cop.jpg",
      y: 18,
      note: c.rrNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "rr",
    },
    {
      key: "lc",
      label: "L7 HTTP + Least Connections",
      icon: "/icons/lb/health-heart.jpg",
      y: 74,
      note: c.lcNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "lc",
    },
    {
      key: "l4",
      label: c.winner === "global" ? "Geo-DNS + Redundant Regional LBs" : "L4 TCP LB + Least Connections",
      icon: "/icons/lb/traffic-cop.jpg",
      y: 130,
      note: c.l4Note,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "l4" || c.winner === "global",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic interview workloads to the right LB (Load Balancer) layer (L4 TCP vs L7 HTTP) and routing rule in 5 seconds.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing load balancer choices for ${c.title}`}>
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
              <text x="382" y={lane.y + 21} fontSize="11.1" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.3" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 27} textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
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
    say: "Point at the LB (Load Balancer) Hub: Put a redundant LB pair in front of stateless app servers. Use L7 HTTP (Hypertext Transfer Protocol) routing with Least Connections, keep sessions in shared Redis, run GET /health checks every 5 seconds, and remove the LB as a SPOF (Single Point Of Failure) with Active-Passive failover.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Algorithms",
    say: "Point at Branch 1 (Routing Rules): Start with Round Robin for identical servers and uniform fast requests. Switch to Weighted when server sizes differ, Least Connections when slow exports mix with fast clicks, and IP (Internet Protocol) Hash only when deterministic pinning is needed.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Sticky vs Shared",
    say: "Point at Branch 2 (Stateless Sessions): Avoid sticky sessions in production — they cause uneven load and log users out when a server crashes. Instead, store login sessions in shared Redis (~1 ms lookup) so every app server is stateless and replaceable.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Health Failover",
    say: "Point at Branch 3 (Health & Drain): Configure active HTTP (Hypertext Transfer Protocol) GET /health checks every 5 seconds to evict crashed servers automatically, keep N+1 spare capacity headroom, and use connection draining during deploys so in-flight requests finish cleanly.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · LB Backup",
    say: "Point at Branch 3 wire (Active-Passive LB): One LB (Load Balancer) is a SPOF (Single Point Of Failure). Run an Active-Passive pair with heartbeats and a floating VIP (Virtual Internet Protocol) address — or multi-AZ managed cloud LBs with Geo-DNS (Domain Name System) in front.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Round Robin vs Least Connections — when to pick each?",
    a: "Use Round Robin for uniform fast APIs; switch to Least Connections when slow requests pile up on one server.",
  },
  {
    tab: 2,
    q: "Q2 · Why prefer shared Redis over sticky sessions?",
    a: "Sticky sessions break on server crashes and skew load; shared Redis keeps servers stateless so any box serves any user.",
  },
  {
    tab: 3,
    q: "Q3 · How do health checks and draining prevent user errors?",
    a: "GET /health removes dead servers within seconds, while draining lets in-flight requests finish before a deploy restarts a box.",
  },
  {
    tab: 4,
    q: "Q4 · How do you stop the LB (Load Balancer) from being a SPOF?",
    a: "Run an Active-Passive LB pair with heartbeats + shared VIP (Virtual Internet Protocol), or multi-zone cloud LBs behind DNS.",
  },
] as const;

const PITCH_30S =
  "I put a redundant LB (Load Balancer) in front of a pool of stateless app servers so one public address scales horizontally. For web APIs, I choose an L7 HTTP (Hypertext Transfer Protocol) LB to handle TLS (Transport Layer Security) termination and path routing; for raw WebSocket or chat traffic, I use an L4 TCP (Transmission Control Protocol) LB. I default to Round Robin for uniform requests or Least Connections when slow exports mix with fast clicks. To prevent random logouts without sticky-session hotspots, I store sessions in a shared Redis store so any server can handle any user. Finally, I enable GET /health checks with N+1 spare capacity, drain connections on deploys, and run an Active-Passive LB pair so the balancer itself is never a SPOF (Single Point Of Failure).";

const MEMORY_PILLS = [
  "L4 (TCP/IP Fast) vs L7 (HTTP/TLS Smart)",
  "Round Robin (Equal) vs Least Conn. (Mixed)",
  "Shared Redis Sessions = Stateless Servers",
  "GET /health Evicts Crashed Boxes Fast",
  "Drain In-Flight Calls Before Deploys",
  "Active-Passive LB Pair = Zero SPOF",
];

export function LbInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showAlgos = idx === 0 || idx === 1;
  const showSessions = idx === 0 || idx === 2;
  const showHealth = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect the LB (Load Balancer) Hub to Routing Rules, Stateless Sessions, and Health Checks + Redundant Backup.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Load Balancer to Routing Rules, Stateless Sessions, and Health Checks with Backup LB">
          {/* Zero-overlap PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: LB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/lb/traffic-cop.jpg" x="62" y="74" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7a4414">Load Balancer</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">L4 TCP / L7 HTTP</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showAlgos ? "#1e3568" : "#d6cfc4"} strokeWidth={showAlgos ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showSessions ? "#7b2541" : "#d6cfc4"} strokeWidth={showSessions ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#7a4414" : showHealth ? "#244019" : "#d6cfc4"}
            strokeWidth={showHealth ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showAlgos && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showSessions && (
            <circle r="4.3" fill="#c03964" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showHealth && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Standby LB pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="202" width="144" height="24" rx="12" fill="#fff3d6" stroke="#7a4414" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#7a4414">
                Active-Passive · 0 SPOF ✓
              </text>
            </g>
          )}

          {/* Branch 1: Routing Rules */}
          <g opacity={showAlgos ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/lb/traffic-cop.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Routing Rules</text>
            <text x="422" y="65" fontSize="9.8" fontWeight="700" fill="#4f473f">Round Robin · Weighted · Least Conn.</text>
          </g>

          {/* Branch 2: Stateless Sessions */}
          <g opacity={showSessions ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 2 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/lb/traffic-cop.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#7b2541">2 · Stateless Sessions</text>
            <text x="422" y="145" fontSize="9.8" fontWeight="700" fill="#4f473f">Shared Redis Store &gt; Sticky Cookies</text>
          </g>

          {/* Branch 3: Health Checks & Backup */}
          <g opacity={showHealth ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/lb/health-heart.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#244019">3 · Health &amp; Redundancy</text>
            <text x="422" y="225" fontSize="9.8" fontWeight="700" fill="#4f473f">/health Ping · Safe Drain · Standby LB</text>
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
          <small>Step 1 · Pick Layer &amp; Rule</small>
          <span>Choose L4 TCP or L7 HTTP, then Round Robin or Least Connections.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Keep Servers Stateless</small>
          <span>Move login sessions to shared Redis so any server handles any click.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Remove Every SPOF</small>
          <span>Add /health checks, connection draining, and an Active-Passive LB pair.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I use an L7 HTTP (Hypertext Transfer Protocol) LB (Load Balancer) with Least Connections, store sessions in shared Redis so app servers stay stateless, enable GET /health checks with connection draining, and deploy an Active-Passive LB pair so there is zero SPOF (Single Point Of Failure).&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will turn on sticky sessions so users stay logged in on their server, and one big load balancer in front is enough.&rdquo;
        </div>
      </div>
    </div>
  );
}
