"use client";

/*
 * Bespoke white-stage visual scenes for Intro to System Design:
 *   1. IntroSdPillarsScene   (Step 1, moments: 2) — Building Blocks vs Growing Traffic + At a glance 4-pointer card
 *   2. IntroSdGrowthScene    (Step 2, moments: 5) — Grow It Step by Step: 1 box -> Split DB -> Cache -> Queue -> Backup
 *   3. IntroSdBlueprintScene (Step 3, moments: 5) — Five Pillars: Scope, Estimate, Read vs Write, Speed & Cache, Failures
 *   4. IntroSdFlowScene      (Step 4, moments: 4) — One Request end to end: Click -> Edge & LB -> Server & Cache -> Saved & Reply
 *   5. IntroSdChooseScene    (Step 5, moments: 4) — 4 real-world apps + animated winning architecture lane
 *   6. IntroSdInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + copyable 30s pitch
 */

import { useState } from "react";
import s from "./IntroSdScene.module.css";

/* ============================================================================
 * 1. STEP 1 — CORE IDEA: BUILDING BLOCKS vs GROWING TRAFFIC (moments: 2)
 * ========================================================================== */

const INTRO_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Building Blocks",
    icon: "/icons/intro-sd/blueprint-blocks.jpg",
    badge: "1 of 2",
    meta: "Every large app is built from the same small set of reusable parts: servers, databases, caches, and queues",
    heading: "Building Blocks — At a glance",
    tag: "Core Parts · One Job Each",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a restaurant: a host greets guests (LB — Load Balancer), cooks prepare orders (App Servers), and a pantry stores ingredients (DB — Database).",
      },
      {
        label: "Why split jobs?",
        text: "When code and storage live on separate machines, each layer can grow on its own without blocking the other.",
      },
      {
        label: "The standard toolkit",
        text: "LB (Load Balancer), stateless App Servers, DB (Database), Cache (fast memory), Queue (background jobs), and Backup Replica.",
      },
      {
        label: "Golden rule",
        text: "Never add a box just to look smart — add each building block only when a measured bottleneck or failure risk demands it.",
      },
    ],
    pro: "Learning 6 core building blocks unlocks 90% of real-world websites, mobile apps, and system design interviews.",
    con: "Adding every block on day one wastes money and adds bugs when a simple 2-box setup would handle early traffic.",
  },
  {
    id: "server" as const,
    title: "2 · Growing Traffic",
    icon: "/icons/intro-sd/traffic-growth.jpg",
    badge: "2 of 2",
    meta: "When users jump from 500 to 2,000,000 a day, bottlenecks move from app code to database to slow background work",
    heading: "Growing Traffic — At a glance",
    tag: "Scale · Bottlenecks Move",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A food truck serves 20 customers easily, but at 2,000 customers you need multiple cashiers, pre-cooked popular items, and a delivery runner.",
      },
      {
        label: "Bottlenecks move",
        text: "Adding more App Servers fixes CPU (Central Processing Unit) overload, which immediately pushes pressure onto the single DB (Database).",
      },
      {
        label: "Four numbers to watch",
        text: "Golden signals: Traffic in QPS (Queries Per Second), Latency (speed), Errors, and Saturation (how full each machine is).",
      },
      {
        label: "Plan for failures",
        text: "Any machine without a backup is a SPOF (Single Point of Failure) — one hardware crash can take the entire shop offline.",
      },
    ],
    pro: "Growing step by step keeps costs low while proving you understand exactly why each upgrade is needed.",
    con: "Guessing without estimating QPS (Queries Per Second) or checking failure points leaves hidden bottlenecks that crash at peak.",
  },
] as const;

export function IntroSdPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTRO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = INTRO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how System Design connects simple building blocks — LB (Load Balancer), App Servers, Cache, Queue, and DB (Database) — so one small app can grow safely to millions of users.
        </span>
      </div>

      <div className={s.grid2}>
        {INTRO_PILLARS.map((t, i) => {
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

        <div className={s.miniDiagramBox}>
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level building blocks connecting User to Load Balancer, App Server, Cache, and Database">
              <path d="M 118 59 L 174 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 294 59 L 348 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 472 59 L 528 32" stroke="#7b2541" strokeWidth="2.1" fill="none" />
              <path d="M 472 59 L 528 86" stroke="#4f3285" strokeWidth="2.1" fill="none" />

              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 118 59 L 174 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.7s" path="M 294 59 L 348 59" />
              </circle>
              <circle r="3.8" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 472 59 L 528 32" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.5s" path="M 472 59 L 528 86" />
              </circle>

              <rect x="14" y="28" width="104" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="66" y="55" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
              <text x="66" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Browser / App</text>

              <rect x="174" y="28" width="120" height="62" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.6" />
              <text x="234" y="55" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">LB (Balancer)</text>
              <text x="234" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Splits traffic</text>

              <rect x="348" y="28" width="124" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="410" y="55" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">App Servers</text>
              <text x="410" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Runs app code</text>

              <rect x="528" y="10" width="138" height="44" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="597" y="29" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">Cache (RAM)</text>
              <text x="597" y="44" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Hot reads · ~40 ms</text>

              <rect x="528" y="64" width="138" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="597" y="83" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">DB (Database)</text>
              <text x="597" y="98" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Durable storage</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Traffic growth progression from Day-1 1 box to 10x Load Balancer and Cache to 100x Queue and Backup Replica">
              <path d="M 196 59 L 242 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 438 59 L 484 59" stroke="#244019" strokeWidth="2.2" fill="none" />

              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 196 59 L 242 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 438 59 L 484 59" />
              </circle>

              <rect x="14" y="18" width="182" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="105" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Day 1 · 1 Box</text>
              <text x="105" y="60" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">463 QPS (Queries/sec)</text>
              <text x="105" y="78" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">1 crash = site down</text>

              <rect x="242" y="18" width="196" height="82" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="340" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">4× Growth · Split &amp; Cache</text>
              <text x="340" y="60" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">1,852 QPS peak load</text>
              <text x="340" y="78" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">LB + 3 Apps + Cache</text>

              <rect x="484" y="18" width="182" height="82" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="575" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Resilient · Queue &amp; Copy</text>
              <text x="575" y="60" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">p95 latency: 80 ms</text>
              <text x="575" y="78" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Zero SPOF · Standby DB</text>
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
 * 2. STEP 2 — GROW IT STEP BY STEP (moments: 5)
 * ========================================================================== */

const GROWTH_STEPS = [
  {
    pill: "1 · One Machine",
    state: "463 QPS · SPOF",
    tone: "warn" as const,
    note: "Snapkart starts on 1 machine running both the App code and the DB (Database). At 0.5M daily users (463 QPS — Queries Per Second), it works fine — but it is a SPOF (Single Point of Failure): if this 1 server dies, the whole store disappears.",
    anchor: { x: 430, y: 42 },
  },
  {
    pill: "2 · Separate DB",
    state: "1,852 QPS · DB 116%",
    tone: "bad" as const,
    note: "Traffic quadruples to 2M daily users (1,852 QPS peak). We put an LB (Load Balancer) in front of 3 stateless App Servers and move the DB (Database) to its own machine. App CPU drops to 41%, but the bottleneck moves: the single DB hits 116% load and drops queries!",
    anchor: { x: 560, y: 44 },
  },
  {
    pill: "3 · Add Cache",
    state: "DB 116% → 37%",
    tone: "ok" as const,
    note: "80% of requests are reads of the same popular products. Adding an in-memory Cache (RAM — Random Access Memory, such as Redis) answers 85% of reads in ~40 ms (milliseconds), dropping DB (Database) load from 116% down to a comfortable 37%.",
    anchor: { x: 540, y: 20 },
  },
  {
    pill: "4 · Add Queue",
    state: "p95: 430 ms → 80 ms",
    tone: "info" as const,
    note: "Checkout still feels slow (430 ms at p95 — 95th Percentile Latency) because the server waits ~350 ms for the confirmation email. Dropping the email job onto a Message Queue lets a background Worker send it asynchronously — checkout replies in ~80 ms!",
    anchor: { x: 356, y: 248 },
  },
  {
    pill: "5 · Add Backup",
    state: "Zero DB SPOF ✓",
    tone: "ok" as const,
    note: "If the primary DB (Database) crashes, every order and cache miss fails (~32% errors). Adding a live Standby Replica (~1 s replication lag) removes the DB SPOF (Single Point of Failure) — automatic failover promotes the replica in ~8 seconds.",
    anchor: { x: 556, y: 248 },
  },
];

export function IntroSdGrowthScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), GROWTH_STEPS.length - 1);
  const step = GROWTH_STEPS[idx];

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
      ? "Stage 1: Everything on One Machine"
      : idx === 1
        ? "Stage 2: Load Balancer + 3 Apps + Separate DB"
        : idx === 2
          ? "Stage 3: Cache Absorbs 85% of Hot Reads"
          : idx === 3
            ? "Stage 4: Queue Moves Slow Emails Off Checkout"
            : "Stage 5: Standby DB Replica Removes SPOF";

  const stageBadgeTone =
    idx === 0 ? "warn" : idx === 1 ? "bad" : idx === 2 ? "cache" : idx === 3 ? "client" : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Watch one small online shop (Snapkart) grow from 1 server to a resilient production architecture — adding each piece only when a real bottleneck or failure appears.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Snapkart architecture evolving across 5 stages from single box to load balancer, cache, queue, and replicated database">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STAGE 1: ONE MACHINE */}
              {idx === 0 && (
                <>
                  <path d="M 186 126 L 310 126" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 186 126 L 310 126" />
                  </circle>

                  <rect x="28" y="72" width="158" height="108" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="107" y="108" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3568">Users</text>
                  <text x="107" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">0.5M users / day</text>
                  <text x="107" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">463 QPS at peak</text>

                  <rect x="310" y="42" width="240" height="164" rx="16" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="430" y="68" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">Single Machine (31% CPU)</text>
                  <rect x="332" y="82" width="196" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="430" y="101" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">App Code (Web + API)</text>
                  <text x="430" y="116" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Shares RAM &amp; CPU</text>
                  <rect x="332" y="138" width="196" height="44" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="430" y="157" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">DB (Database)</text>
                  <text x="430" y="172" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Products · Orders</text>

                  <rect x="190" y="222" width="300" height="30" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="241" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">
                    ⚠ SPOF (Single Point of Failure): 1 crash = shop offline
                  </text>
                </>
              )}

              {/* STAGE 2: SEPARATE DB + LB + 3 APPS */}
              {idx === 1 && (
                <>
                  <path d="M 118 126 L 166 126" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 272 126 L 320 68" stroke="#244019" strokeWidth="2" fill="none" />
                  <path d="M 272 126 L 320 126" stroke="#244019" strokeWidth="2" fill="none" />
                  <path d="M 272 126 L 320 184" stroke="#244019" strokeWidth="2" fill="none" />
                  <path d="M 432 68 L 484 126" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 432 126 L 484 126" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 432 184 L 484 126" stroke="#a8402f" strokeWidth="2.2" fill="none" />

                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 118 126 L 166 126" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 272 126 L 320 68" />
                  </circle>
                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.8s" path="M 432 126 L 484 126" />
                  </circle>

                  <rect x="16" y="84" width="102" height="84" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="67" y="116" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
                  <text x="67" y="135" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">2M / day</text>
                  <text x="67" y="151" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">1,852 QPS</text>

                  <rect x="166" y="88" width="106" height="76" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.7" />
                  <text x="219" y="120" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">LB</text>
                  <text x="219" y="137" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Load Balancer</text>

                  <rect x="320" y="44" width="112" height="46" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="376" y="64" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">App 1</text>
                  <text x="376" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">41% busy</text>

                  <rect x="320" y="103" width="112" height="46" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="376" y="123" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">App 2</text>
                  <text x="376" y="139" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">41% busy</text>

                  <rect x="320" y="162" width="112" height="46" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="376" y="182" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">App 3</text>
                  <text x="376" y="198" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">41% busy</text>

                  <rect x="484" y="44" width="176" height="164" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2.1" />
                  <text x="572" y="96" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7c271b">Single DB (Database)</text>
                  <text x="572" y="118" textAnchor="middle" fontSize="11" fontWeight="800" fill="#a8402f">116% Overloaded!</text>
                  <text x="572" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Limit: ~1,600 queries/s</text>
                  <text x="572" y="156" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7c271b">14% queries dropped</text>

                  <rect x="148" y="226" width="384" height="28" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="244" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                    Bottleneck moved: App servers are fine, now the Database is saturated
                  </text>
                </>
              )}

              {/* STAGE 3: ADD CACHE */}
              {idx === 2 && (
                <>
                  <path d="M 118 134 L 166 134" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 272 134 L 316 134" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 432 114 L 478 66" stroke="#7b2541" strokeWidth="2.5" fill="none" />
                  <path d="M 432 154 L 478 182" stroke="#4f3285" strokeWidth="2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.2s" path="M 432 114 L 478 66" />
                  </circle>
                  <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.9s" path="M 432 154 L 478 182" />
                  </circle>

                  <rect x="16" y="92" width="102" height="84" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="67" y="126" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Users</text>
                  <text x="67" y="144" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">80% Reads</text>
                  <text x="67" y="160" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">20% Writes</text>

                  <rect x="166" y="96" width="106" height="76" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.7" />
                  <text x="219" y="128" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">LB</text>
                  <text x="219" y="146" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">1,852 QPS</text>

                  <rect x="316" y="92" width="116" height="84" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="374" y="126" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">3 App Servers</text>
                  <text x="374" y="144" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Check Cache 1st</text>

                  <rect x="478" y="20" width="184" height="92" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="2.1" />
                  <text x="570" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">Cache (Redis RAM)</text>
                  <text x="570" y="68" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">85% Read Hit Rate ✓</text>
                  <text x="570" y="86" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Replies in ~40 ms</text>
                  <text x="570" y="101" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7b2541">Hot product pages</text>

                  <rect x="478" y="136" width="184" height="86" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="570" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">DB (Database)</text>
                  <text x="570" y="184" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Load: 116% → 37%</text>
                  <text x="570" y="202" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Only 15% misses + writes</text>

                  <rect x="130" y="232" width="420" height="26" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="249" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Errors drop from 14% to 0.1% — Cache protects the Database from repeat reads
                  </text>
                </>
              )}

              {/* STAGE 4: ADD QUEUE */}
              {idx === 3 && (
                <>
                  <path d="M 124 88 L 210 88" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 354 88 L 466 64" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 282 134 L 282 172" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 432 210 L 486 210" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 124 88 L 210 88" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 282 134 L 282 172" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 432 210 L 486 210" />
                  </circle>

                  <rect x="16" y="46" width="108" height="84" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="70" y="78" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Checkout</text>
                  <text x="70" y="96" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Fast reply!</text>
                  <text x="70" y="113" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">80 ms p95 ✓</text>

                  <rect x="210" y="42" width="144" height="92" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="282" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">App Server</text>
                  <text x="282" y="92" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">1. Save order (DB)</text>
                  <text x="282" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6b4910">2. Enqueue email</text>

                  <rect x="466" y="28" width="196" height="76" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="564" y="58" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">DB (Database)</text>
                  <text x="564" y="78" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Order saved safely · 80 ms</text>

                  <rect x="210" y="172" width="222" height="76" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.1" />
                  <text x="321" y="200" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Message Queue</text>
                  <text x="321" y="218" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">[Email #101] [Email #102]</text>
                  <text x="321" y="235" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">User never waits ~350 ms</text>

                  <rect x="486" y="172" width="176" height="76" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="574" y="200" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Email Worker</text>
                  <text x="574" y="218" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Sends at its own pace</text>
                  <text x="574" y="235" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Retries if mail is slow</text>
                </>
              )}

              {/* STAGE 5: ADD BACKUP REPLICA */}
              {idx === 4 && (
                <>
                  <path d="M 118 118 L 166 118" stroke="#1e3568" strokeWidth="2" fill="none" />
                  <path d="M 272 118 L 318 118" stroke="#244019" strokeWidth="2" fill="none" />
                  <path d="M 430 98 L 478 58" stroke="#7b2541" strokeWidth="2" fill="none" />
                  <path d="M 430 124 L 478 124" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 570 156 L 570 184" stroke="#244019" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 430 124 L 478 124" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 570 156 L 570 184" />
                  </circle>

                  <rect x="16" y="76" width="102" height="84" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="67" y="112" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Users</text>
                  <text x="67" y="130" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">99.9%+ Uptime</text>

                  <rect x="166" y="80" width="106" height="76" rx="12" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.6" />
                  <text x="219" y="112" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7a4414">LB Pair</text>
                  <text x="219" y="130" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Active + Standby</text>

                  <rect x="318" y="76" width="112" height="84" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="374" y="110" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">3 App Servers</text>
                  <text x="374" y="128" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">+ Queue Worker</text>

                  <rect x="478" y="18" width="184" height="58" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <text x="570" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">Cache (Redis)</text>
                  <text x="570" y="59" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Hot reads · 85% hit</text>

                  <rect x="478" y="92" width="184" height="64" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="570" y="118" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">Primary DB</text>
                  <text x="570" y="136" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Takes writes · copies live</text>

                  <rect x="478" y="184" width="184" height="64" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="570" y="210" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Standby Replica ✓</text>
                  <text x="570" y="228" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">~1 s lag · Failover ~8 s</text>

                  <rect x="16" y="196" width="414" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="223" y="216" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Failover check: If Primary DB crashes, Standby promotes in ~8 s
                  </text>
                  <text x="223" y="232" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Backups restore data in hours — live Replicas keep the shop open
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Growth stages">
                {GROWTH_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#dfebf9" }} /> Users / Edge</span>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#e2f2d7" }} /> Stateless App / Standby</span>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#fde9ef" }} /> Cache (RAM)</span>
                <span className={s.legendItem}><span className={s.legendDot} style={{ background: "#f2eaf9" }} /> DB (Database)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {GROWTH_STEPS.map((st, i) => (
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
 * 3. STEP 3 — FIVE PILLARS (moments: 5)
 * ========================================================================== */

const BLUEPRINT_STEPS = [
  {
    pill: "1 · Scope",
    state: "3 IN · 2 OUT",
    tone: "info" as const,
    note: "Before drawing a single box, agree on Scope: what is IN (browse products, cart, place order, 2M DAU — Daily Active Users, p95 < 300 ms) and what is OUT (payments via Stripe, ML recommendations later). Designing the wrong system is the #1 interview mistake.",
    anchor: { x: 185, y: 26 },
  },
  {
    pill: "2 · Estimate",
    state: "463 avg · 1,852 peak",
    tone: "warn" as const,
    note: "Back-of-envelope math sizes your hardware: 2M users × 20 requests = 40M/day ÷ 86,400 s ≈ 463 QPS (Queries Per Second) average. Multiply by 4× evening peak ≈ 1,852 QPS. Since 1 App Server handles ~1,500 QPS, we know we need 2–3 servers before coding!",
    anchor: { x: 340, y: 26 },
  },
  {
    pill: "3 · Read vs Write",
    state: "80% Read · 20% Write",
    tone: "db" as const,
    note: "Separate Read paths from Write paths. Reads (80% — browsing products) love Caches and Read Replicas for ~40 ms speed. Writes (20% — placing orders) must hit the durable Primary DB (Database) and push slow side-effects like emails to a Queue.",
    anchor: { x: 185, y: 248 },
  },
  {
    pill: "4 · Speed & Cache",
    state: "4 Golden Signals",
    tone: "ok" as const,
    note: "Keep users close to fast data with a CDN (Content Delivery Network) for images and an in-memory Cache (RAM) for hot rows (85% hit rate). Track the 4 Golden Signals: Traffic (QPS), Latency (p95), Errors (%), and Saturation (CPU/DB %). ",
    anchor: { x: 340, y: 26 },
  },
  {
    pill: "5 · Failures",
    state: "No SPOF · Degrade",
    tone: "bad" as const,
    note: "Point at every box and ask: what happens if this dies? Eliminate every SPOF (Single Point of Failure) with standby LBs, 3+ stateless apps, and a live DB Replica. Under a 5× traffic spike, degrade gracefully (serve cached pages) instead of crashing.",
    anchor: { x: 340, y: 248 },
  },
];

export function IntroSdBlueprintScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BLUEPRINT_STEPS.length - 1);
  const step = BLUEPRINT_STEPS[idx];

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
      ? "Pillar 1: Agree the Scope & Boundaries First"
      : idx === 1
        ? "Pillar 2: Back-of-Envelope Capacity Estimation"
        : idx === 2
          ? "Pillar 3: Split Read Paths vs Write Paths"
          : idx === 3
            ? "Pillar 4: Speed, Caching & 4 Golden Signals"
            : "Pillar 5: Eliminate SPOFs & Plan for Failures";

  const stageBadgeTone =
    idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "db" : idx === 3 ? "server" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 5 universal pillars behind every System Design: Scope, Estimation, Read vs Write paths, Speed &amp; Caching, and Failure Planning.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="The five pillars of system design from scope and estimation to read-write split, caching, and failure planning">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* PILLAR 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="24" y="26" width="322" height="176" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="185" y="54" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#244019">IN SCOPE (Build Now)</text>
                  <rect x="42" y="70" width="286" height="34" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="56" y="91" fontSize="10.4" fontWeight="700" fill="#2a2622">✓ Browse product catalog &amp; details</text>
                  <rect x="42" y="112" width="286" height="34" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="56" y="133" fontSize="10.4" fontWeight="700" fill="#2a2622">✓ Add to cart &amp; place order</text>
                  <rect x="42" y="154" width="286" height="34" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="56" y="175" fontSize="10.4" fontWeight="700" fill="#244019">✓ Target: 2M DAU · p95 &lt; 300 ms</text>

                  <rect x="366" y="26" width="290" height="176" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="511" y="54" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7c271b">OUT OF SCOPE (Skip / Defer)</text>
                  <rect x="384" y="76" width="254" height="44" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.4" />
                  <text x="398" y="96" fontSize="10.4" fontWeight="700" fill="#7c271b">✕ Payment processing</text>
                  <text x="398" y="112" fontSize="9.1" fontWeight="600" fill="#5b534a">Delegate to external provider (Stripe)</text>
                  <rect x="384" y="134" width="254" height="44" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.4" />
                  <text x="398" y="154" fontSize="10.4" fontWeight="700" fill="#7c271b">✕ AI recommendations &amp; ads</text>
                  <text x="398" y="170" fontSize="9.1" fontWeight="600" fill="#5b534a">Not required for core checkout v1</text>

                  <rect x="100" y="220" width="480" height="32" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="240" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    Spend the first 3–5 minutes aligning scope before drawing any boxes
                  </text>
                </>
              )}

              {/* PILLAR 2: ESTIMATE */}
              {idx === 1 && (
                <>
                  <path d="M 164 114 L 196 114" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 332 114 L 364 114" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 500 114 L 532 114" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.1s" path="M 164 114 L 196 114" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 332 114 L 364 114" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 500 114 L 532 114" />
                  </circle>

                  <rect x="20" y="54" width="144" height="120" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="92" y="82" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1 · Daily Volume</text>
                  <text x="92" y="108" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">2M × 20 req</text>
                  <text x="92" y="130" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">= 40M / day</text>
                  <text x="92" y="154" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">DAU × actions</text>

                  <rect x="196" y="26" width="136" height="148" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="264" y="62" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">2 · Average QPS</text>
                  <text x="264" y="96" textAnchor="middle" fontSize="10.4" fontWeight="700" fill="#2a2622">40M ÷ 86,400 s</text>
                  <text x="264" y="124" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6b4910">≈ 463 QPS</text>
                  <text x="264" y="152" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Tip: 1 day ≈ 100k s</text>

                  <rect x="364" y="54" width="136" height="120" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="432" y="82" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">3 · Peak (×4)</text>
                  <text x="432" y="110" textAnchor="middle" fontSize="13" fontWeight="800" fill="#a8402f">≈ 1,852 QPS</text>
                  <text x="432" y="134" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Evening rush</text>
                  <text x="432" y="154" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Exceeds 1 box!</text>

                  <rect x="532" y="54" width="130" height="120" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="597" y="82" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">4 · Machines</text>
                  <text x="597" y="108" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#2a2622">1 box ≈ 1,500</text>
                  <text x="597" y="132" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#244019">Need 3 Apps</text>
                  <text x="597" y="154" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Headroom + HA</text>

                  <rect x="110" y="212" width="460" height="34" rx="12" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.5" />
                  <text x="340" y="233" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    Round hard: order of magnitude (100 vs 10,000 QPS) drives your architecture
                  </text>
                </>
              )}

              {/* PILLAR 3: READ VS WRITE */}
              {idx === 2 && (
                <>
                  <path d="M 150 124 L 222 72" stroke="#7b2541" strokeWidth="2.4" fill="none" />
                  <path d="M 150 124 L 222 184" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 432 72 L 486 72" stroke="#7b2541" strokeWidth="2.2" fill="none" />
                  <path d="M 432 184 L 486 184" stroke="#4f3285" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 150 124 L 222 72" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.7s" path="M 150 124 L 222 184" />
                  </circle>

                  <rect x="20" y="76" width="130" height="96" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="114" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">App Traffic</text>
                  <text x="85" y="134" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">1,852 QPS</text>
                  <text x="85" y="152" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Split by intent</text>

                  <rect x="222" y="28" width="210" height="88" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="2" />
                  <text x="327" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">80% Reads (Browse)</text>
                  <text x="327" y="74" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">GET /product/42</text>
                  <text x="327" y="94" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7b2541">Cache + Read Replicas</text>

                  <rect x="486" y="28" width="174" height="88" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="573" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">~40 ms Reply ✓</text>
                  <text x="573" y="80" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Tiny staleness OK</text>
                  <text x="573" y="97" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Scales easily</text>

                  <rect x="222" y="140" width="210" height="108" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="327" y="168" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">20% Writes (Orders)</text>
                  <text x="327" y="188" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">POST /orders</text>
                  <text x="327" y="208" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f3285">Primary DB + Async Queue</text>
                  <text x="327" y="226" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Must be durable &amp; exact</text>

                  <rect x="486" y="140" width="174" height="108" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="573" y="174" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">~80 ms Reply ✓</text>
                  <text x="573" y="194" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Saved to disk first</text>
                  <text x="573" y="212" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Email sent later</text>
                </>
              )}

              {/* PILLAR 4: SPEED & CACHE + GOLDEN SIGNALS */}
              {idx === 3 && (
                <>
                  <rect x="24" y="26" width="632" height="96" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.9" />
                  <text x="340" y="50" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7b2541">Speed Layers: Answer Closer &amp; Faster</text>

                  <rect x="44" y="64" width="180" height="44" rx="10" fill="#fff" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="134" y="83" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e3568">CDN (Edge Network)</text>
                  <text x="134" y="99" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Images &amp; static files · ~15 ms</text>

                  <rect x="250" y="64" width="180" height="44" rx="10" fill="#fff" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="340" y="83" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7b2541">Cache (Redis RAM)</text>
                  <text x="340" y="99" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">85% hot reads · ~40 ms</text>

                  <rect x="456" y="64" width="180" height="44" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="546" y="83" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#4f3285">DB (Database Disk)</text>
                  <text x="546" y="99" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Source of truth · ~110 ms</text>

                  <text x="340" y="148" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
                    The 4 Golden Signals (Watch These Numbers to Know When to Scale)
                  </text>

                  <rect x="24" y="162" width="146" height="84" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="97" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">1 · Traffic</text>
                  <text x="97" y="210" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">QPS (Queries/s)</text>
                  <text x="97" y="228" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#4f473f">How busy we are</text>

                  <rect x="186" y="162" width="146" height="84" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="259" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">2 · Latency</text>
                  <text x="259" y="210" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">p95 &amp; p99 speed</text>
                  <text x="259" y="228" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#4f473f">Tail matters most</text>

                  <rect x="348" y="162" width="146" height="84" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="421" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">3 · Errors</text>
                  <text x="421" y="210" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">HTTP 5xx rate</text>
                  <text x="421" y="228" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#4f473f">Failed user calls</text>

                  <rect x="510" y="162" width="146" height="84" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="583" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">4 · Saturation</text>
                  <text x="583" y="210" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">CPU / DB % full</text>
                  <text x="583" y="228" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#4f473f">Warning before crash</text>
                </>
              )}

              {/* PILLAR 5: FAILURES & SPOF */}
              {idx === 4 && (
                <>
                  <rect x="24" y="24" width="200" height="104" rx="14" fill="#fee6cc" stroke="#7a4414" strokeWidth="1.7" />
                  <text x="124" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">LB Fails?</text>
                  <text x="124" y="74" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Standby LB takes over</text>
                  <text x="124" y="94" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">✓ Active-Passive pair</text>
                  <text x="124" y="112" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#5b534a">No front-door SPOF</text>

                  <rect x="240" y="24" width="200" height="104" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="340" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">App Server Fails?</text>
                  <text x="340" y="74" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">LB routes to other 2</text>
                  <text x="340" y="94" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">✓ Stateless servers</text>
                  <text x="340" y="112" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#5b534a">Zero user sessions lost</text>

                  <rect x="456" y="24" width="200" height="104" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="556" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">Primary DB Fails?</text>
                  <text x="556" y="74" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Promote live Replica</text>
                  <text x="556" y="94" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">✓ Failover in ~8 s</text>
                  <text x="556" y="112" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#5b534a">RTO ~8 s · RPO ~1 s</text>

                  <rect x="24" y="148" width="632" height="100" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="340" y="176" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#7c271b">
                    Graceful Degradation (When Traffic Spikes 5×)
                  </text>
                  <text x="340" y="200" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#2a2622">
                    Keep Checkout &amp; Cached Catalog alive — pause non-critical extras (reviews, emails, recommendations)
                  </text>
                  <text x="340" y="224" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#7c271b">
                    A slower, simpler store beats a completely crashed 500 error page
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Five pillars">
                {BLUEPRINT_STEPS.map((st, i) => (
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
            {BLUEPRINT_STEPS.map((st, i) => (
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
 * 4. STEP 4 — ONE REQUEST END TO END (moments: 4)
 * ========================================================================== */

const FLOW_STEPS = [
  {
    pill: "1 · User Clicks",
    state: "DNS → IP Address",
    tone: "info" as const,
    note: "A shopper taps product #42 on snapkart.com. First, DNS (Domain Name System) translates the human name snapkart.com into a server IP (Internet Protocol) address so the browser knows where to send the HTTP (Hypertext Transfer Protocol) request.",
    anchor: { x: 96, y: 40 },
  },
  {
    pill: "2 · Edge & LB",
    state: "CDN + Load Balancer",
    tone: "warn" as const,
    note: "Static images load instantly from the nearest CDN (Content Delivery Network) edge (~15 ms). The API (Application Programming Interface) call GET /product/42 reaches the LB (Load Balancer), which picks the healthiest, least-busy App Server.",
    anchor: { x: 266, y: 40 },
  },
  {
    pill: "3 · Server & Cache",
    state: "85% Cache Hit (~40 ms)",
    tone: "ok" as const,
    note: "The stateless App Server checks the in-memory Cache (Redis RAM) first. 85% of popular product reads hit the cache and skip the database completely (~40 ms). Only cache misses or writes continue to the DB (Database).",
    anchor: { x: 446, y: 40 },
  },
  {
    pill: "4 · Saved & Reply",
    state: "DB + Queue → ~80 ms",
    tone: "db" as const,
    note: "For a write (POST /orders), the App Server saves the order durably to the Primary DB (Database), drops the email receipt job onto the Message Queue for a background Worker, and returns HTTP 200 OK to the shopper in ~80 ms!",
    anchor: { x: 590, y: 246 },
  },
];

export function IntroSdFlowScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FLOW_STEPS.length - 1);
  const step = FLOW_STEPS[idx];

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
      ? "Hop 1: Browser Resolves DNS & Sends Request"
      : idx === 1
        ? "Hop 2: CDN Serves Images & LB Picks an App"
        : idx === 2
          ? "Hop 3: Stateless App Checks Cache First"
          : "Hop 4: Primary DB Saves & Queue Handles Email";

  const stageBadgeTone = idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "cache" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Follow one real user click from Browser and DNS (Domain Name System) through CDN (Content Delivery Network), LB (Load Balancer), App Server, Cache, and DB (Database) in under 80 ms (milliseconds).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="End-to-end request lifecycle across User Browser, DNS, CDN, Load Balancer, App Server, Cache, Database, and Queue">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires */}
              <path d="M 164 102 L 198 102" stroke={idx >= 1 ? "#1e3568" : "#d6cfc4"} strokeWidth={idx >= 1 ? "2.4" : "1.6"} fill="none" />
              <path d="M 334 102 L 372 102" stroke={idx >= 2 ? "#244019" : "#d6cfc4"} strokeWidth={idx >= 2 ? "2.4" : "1.6"} fill="none" />
              <path d="M 520 82 L 556 58" stroke={idx === 2 ? "#7b2541" : "#d6cfc4"} strokeWidth={idx === 2 ? "2.4" : "1.6"} fill="none" />
              <path d="M 520 116 L 556 146" stroke={idx === 3 ? "#4f3285" : "#d6cfc4"} strokeWidth={idx === 3 ? "2.4" : "1.6"} fill="none" />
              <path d="M 446 154 L 446 210 L 556 210" stroke={idx === 3 ? "#b7852b" : "#d6cfc4"} strokeWidth={idx === 3 ? "2.2" : "1.5"} strokeDasharray="5 4" fill="none" />

              {/* Animated packet on active hop */}
              {idx === 0 && (
                <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" path="M 96 160 L 96 196" />
                </circle>
              )}
              {idx === 1 && (
                <circle r="4.3" fill="#7a4414" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" path="M 164 102 L 198 102" />
                </circle>
              )}
              {idx === 2 && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" path="M 520 82 L 556 58" />
                </circle>
              )}
              {idx === 3 && (
                <>
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 520 116 L 556 146" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.5s" path="M 446 154 L 446 210 L 556 210" />
                  </circle>
                </>
              )}

              {/* Hop 1: Browser + DNS */}
              <g opacity={idx === 0 ? 1 : 0.6}>
                <rect x="28" y="40" width="136" height="120" rx="14" fill="#dfebf9" stroke={idx === 0 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 0 ? "2.3" : "1.5"} />
                <text x="96" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">1 · Browser</text>
                <text x="96" y="94" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">GET /product/42</text>
                <text x="96" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">or POST /orders</text>
                <text x="96" y="138" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">HTTPS Request</text>

                <path d="M 96 160 L 96 196" stroke="#b7852b" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                <rect x="28" y="196" width="136" height="50" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                <text x="96" y="218" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">DNS Lookup</text>
                <text x="96" y="234" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">snapkart.com → IP</text>
              </g>

              {/* Hop 2: CDN + LB */}
              <g opacity={idx === 1 ? 1 : 0.6}>
                <rect x="198" y="40" width="136" height="120" rx="14" fill="#fee6cc" stroke={idx === 1 ? "#7a4414" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.5"} />
                <text x="266" y="72" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a4414">2 · Edge &amp; LB</text>
                <text x="266" y="94" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">CDN: Images ~15 ms</text>
                <text x="266" y="114" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">LB: Routes API</text>
                <text x="266" y="138" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7a4414">Health checks</text>
              </g>

              {/* Hop 3: Stateless App Server */}
              <g opacity={idx === 2 || idx === 3 ? 1 : 0.6}>
                <rect x="372" y="40" width="148" height="114" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.5"} />
                <text x="446" y="70" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">3 · App Server</text>
                <text x="446" y="92" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#2a2622">Stateless code</text>
                <text x="446" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7b2541">Checks Cache first</text>
                <text x="446" y="132" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Runs business logic</text>
              </g>

              {/* Cache */}
              <g opacity={idx === 2 ? 1 : 0.55}>
                <rect x="556" y="20" width="108" height="72" rx="12" fill="#fde9ef" stroke={idx === 2 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 2 ? "2.2" : "1.5"} />
                <text x="610" y="48" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">Cache</text>
                <text x="610" y="66" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">85% hit · 40 ms</text>
              </g>

              {/* Primary DB */}
              <g opacity={idx === 3 ? 1 : 0.55}>
                <rect x="556" y="108" width="108" height="68" rx="12" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.2" : "1.5"} />
                <text x="610" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">4 · DB</text>
                <text x="610" y="154" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Saves order</text>
              </g>

              {/* Async Queue */}
              <g opacity={idx === 3 ? 1 : 0.55}>
                <rect x="556" y="188" width="108" height="58" rx="12" fill="#fff3d6" stroke={idx === 3 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 ? "2.2" : "1.5"} />
                <text x="610" y="213" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">Queue</text>
                <text x="610" y="230" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Email async ✓</text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Request hops">
                {FLOW_STEPS.map((st, i) => (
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
            {FLOW_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT STARTING DESIGN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "startup",
    title: "1 · Day-1 Startup",
    signal: "500 early users, small team, shipping fast matters most",
    winner: "simple" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Simple 2-Box",
    winnerTools: "1 App Server + 1 Managed DB",
    why: "With under 50 QPS (Queries Per Second), one stateless App Server plus one managed DB (Database) with automated nightly backups ships in a weekend and costs pennies.",
    switchLater: "Add an LB (Load Balancer) and a second App Server once CPU (Central Processing Unit) crosses ~60% or when downtime starts costing revenue.",
    simpleNote: "Winner! Fast to ship, zero wasted complexity ✓",
    cacheNote: "Premature: adds Redis ops work for tiny traffic",
    durableNote: "Overkill on Day 1: expensive multi-region setup",
  },
  {
    id: "viral",
    title: "2 · Viral App",
    signal: "Social feed or news site — 95% reads, sudden 10× traffic bursts",
    winner: "cache" as const,
    winnerTone: "cache" as const,
    winnerLabel: "Cache + CDN",
    winnerTools: "CDN · LB · Stateless Apps · Redis Cache",
    why: "When 95% of requests read the same trending posts, a CDN (Content Delivery Network) and in-memory Cache (RAM) absorb 85–95% of load so the DB (Database) stays calm.",
    switchLater: "Add Read Replicas and a Message Queue once write bursts (likes, comments, notifications) start slowing down the primary DB.",
    simpleNote: "Crashes immediately under a viral 10× read spike!",
    cacheNote: "Winner! Serves 90%+ reads from RAM & Edge ✓",
    durableNote: "Too slow for viral browsing without a Cache",
  },
  {
    id: "bank",
    title: "3 · Bank App",
    signal: "Money transfers & ledgers — zero lost writes, zero wrong balances",
    winner: "durable" as const,
    winnerTone: "db" as const,
    winnerLabel: "Durable + Backup",
    winnerTools: "LB Pair · Sync DB Replica · Audit Log",
    why: "Financial writes cannot be stale or lost. Use a strong Primary DB (Database) with synchronous Standby Replica so every committed transfer survives a machine crash.",
    switchLater: "Add a Message Queue for non-critical work like statement PDFs and email alerts, while keeping money movement strictly synchronous.",
    simpleNote: "Dangerous: 1 disk crash loses customer balances!",
    cacheNote: "Risky: never serve live bank balances from stale cache",
    durableNote: "Winner! Zero lost writes + instant failover ✓",
  },
  {
    id: "video",
    title: "4 · Video App",
    signal: "Huge media files uploaded by creators, watched globally by millions",
    winner: "cache" as const,
    winnerTone: "server" as const,
    winnerLabel: "CDN + Queue",
    winnerTools: "Object Storage · CDN Edge · Transcode Queue",
    why: "Never stream gigabyte videos through your App Server or DB (Database). Store files in Object Storage, serve them from a global CDN (Content Delivery Network), and transcode uploads asynchronously via a Queue.",
    switchLater: "Partition video metadata across sharded databases once your catalog grows past billions of rows.",
    simpleNote: "App server bandwidth saturates after 5 viewers!",
    cacheNote: "Winner! Global CDN streams + async Queue ✓",
    durableNote: "Databases are not built for gigabyte video blobs",
  },
] as const;

export function IntroSdChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "simple",
      label: "Simple 2-Box (App + Managed DB)",
      icon: "/icons/intro-sd/blueprint-blocks.jpg",
      y: 18,
      note: c.simpleNote,
      path: "M 164 91 L 256 91 L 256 42 L 326 42",
      isWin: c.winner === "simple",
    },
    {
      key: "cache",
      label: "Read-Heavy (CDN + Cache + Queue)",
      icon: "/icons/intro-sd/traffic-growth.jpg",
      y: 74,
      note: c.cacheNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "cache",
    },
    {
      key: "durable",
      label: "Strict Durable (Sync DB Replica)",
      icon: "/icons/intro-sd/blueprint-blocks.jpg",
      y: 130,
      note: c.durableNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "durable",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 everyday app types to the right starting architecture — never over-engineer Day 1, and never under-protect a Bank or Viral launch.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing starting architectures for ${c.title}`}>
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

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
              <text x="382" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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
          <div className={s.conBox}><b>⚠ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the System Design Blueprint hub: I always start by clarifying Scope & estimating QPS (Queries Per Second), then build a clean stateless App + DB (Database) core, scale bottlenecks with a Cache and Queue, and remove every SPOF (Single Point of Failure).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Start",
    say: "Point at Branch 1 (Scope & Estimate): Never jump straight into drawing boxes. Spend 3–5 minutes agreeing on what is in scope, target DAU (Daily Active Users), latency SLA (Service Level Agreement), and back-of-envelope peak QPS (Queries Per Second).",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Scale",
    say: "Point at Branch 2 (Scale & Bottlenecks): Start simple with stateless App Servers behind an LB (Load Balancer) and a separate DB (Database). Keeping servers stateless lets you add or remove machines horizontally in minutes.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Bottleneck",
    say: "Point at Branch 2 (Scale & Bottlenecks): Bottlenecks always move! Once 3 App Servers handle peak QPS, the DB becomes the bottleneck — add an in-memory Cache for hot reads and a Message Queue for slow background jobs like emails.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Failures",
    say: "Point at Branch 3 (Failures & Trade-offs): Walk every box and ask what happens if it dies. Remove every SPOF (Single Point of Failure) using standby LBs, multiple stateless Apps, a live DB Replica for failover, and graceful degradation under spikes.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What do you do in the first 5 minutes?",
    a: "Clarify IN/OUT scope, DAU (Daily Active Users), latency SLA (Service Level Agreement), and estimate average + peak QPS (Queries Per Second).",
  },
  {
    tab: 2,
    q: "Q2 · How do you scale from 1 server to millions?",
    a: "Split stateless App Servers from the DB (Database), put an LB (Load Balancer) in front, then add CDN, Cache, Queue, and Replicas as needed.",
  },
  {
    tab: 3,
    q: "Q3 · What happens after you add more App Servers?",
    a: "The bottleneck moves to the DB (Database) or slow inline tasks — fix hot reads with a Cache (RAM) and slow work with a Message Queue.",
  },
  {
    tab: 4,
    q: "Q4 · How do you check if your design is reliable?",
    a: "Audit every box for SPOF (Single Point of Failure), add a live DB Replica for ~8 s failover, and watch the 4 Golden Signals.",
  },
] as const;

const PITCH_30S =
  "I approach every system design in four clear stages. First, I lock down Scope and run quick back-of-envelope math to estimate peak QPS (Queries Per Second) and latency SLA (Service Level Agreement) targets before drawing any boxes. Second, I design a clean, stateless App Server tier behind an LB (Load Balancer) separated from the DB (Database), so compute and storage can scale independently. Third, I follow one read and one write end to end to spot moving bottlenecks — adding a CDN (Content Delivery Network) and in-memory Cache for hot reads, and a Message Queue with background Workers for slow tasks like emails. Finally, I audit every component for a SPOF (Single Point of Failure), adding a live DB Replica for fast failover and tracking the four Golden Signals: Traffic, Latency, Errors, and Saturation.";

const MEMORY_PILLS = [
  "1 · Scope First (3–5 min)",
  "2 · Estimate Peak QPS (×4)",
  "3 · Keep App Servers Stateless",
  "4 · Cache Hot Reads · Queue Slow Work",
  "5 · Remove Every SPOF (Live Replica)",
  "6 · Watch 4 Golden Signals",
];

export function IntroSdInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showB1 = idx === 0 || idx === 1;
  const showB2 = idx === 0 || idx === 2 || idx === 3;
  const showB3 = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Use this 3-branch whiteboard in any System Design interview: Scope &amp; Estimate → Scale &amp; Bottlenecks → Failures &amp; Trade-offs.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting System Design Blueprint to Scope and Estimate, Scale and Bottlenecks, and Failures and Trade-offs">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Blueprint Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/intro-sd/blueprint-blocks.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">System Design</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Interview Blueprint</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showB1 ? "#1e3568" : "#d6cfc4"} strokeWidth={showB1 ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showB2 ? "#244019" : "#d6cfc4"} strokeWidth={showB2 ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showB3 ? "#a8402f" : "#d6cfc4"} strokeWidth={showB3 ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE badges */}
          {showB1 && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showB2 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showB3 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.2s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Branch 1: Scope & Estimate */}
          <g opacity={showB1 ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/intro-sd/blueprint-blocks.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Scope &amp; Estimate</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">IN/OUT · DAU · Peak QPS · SLA</text>
          </g>

          {/* Branch 2: Scale & Bottlenecks */}
          <g opacity={showB2 ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/intro-sd/traffic-growth.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Scale &amp; Bottlenecks</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">LB + Apps → Cache → Queue</text>
          </g>

          {/* Branch 3: Failures & Trade-offs */}
          <g opacity={showB3 ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/intro-sd/blueprint-blocks.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Failures &amp; Trade-offs</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">No SPOF · DB Replica · Golden Signals</text>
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
          <span>Agree on Scope, DAU (Daily Active Users), and peak QPS before drawing.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Evolve</small>
          <span>Start simple (LB + Apps + DB), then add Cache and Queue for real bottlenecks.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Harden</small>
          <span>Eliminate every SPOF (Single Point of Failure) with live Replicas and Golden Signals.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Before drawing boxes, let us align on scope and estimate peak QPS (Queries Per Second). I will start with stateless App Servers and a separate DB (Database), then add a Cache and Queue only where bottlenecks move.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Let us start with Kubernetes, Kafka, five microservices, and sharded databases right away without checking how many users we have.&rdquo;
        </div>
      </div>
    </div>
  );
}
