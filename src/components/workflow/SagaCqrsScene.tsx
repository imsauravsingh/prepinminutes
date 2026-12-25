"use client";

/*
 * Bespoke white-stage visual scenes for Sagas & CQRS (Command Query Responsibility Segregation):
 *   1. SagaPillarsScene   (Step 1, moments: 2) — Saga Pattern vs CQRS + dynamic At a glance 4-pointer card
 *   2. SagaFlowsScene     (Step 2, moments: 7) — 3-service travel booking, failure, undo chain, Choreography vs Orchestration
 *   3. SagaCqrsScene      (Step 3, moments: 7) — Command API -> Write DB -> Projector -> Read View DB, Read Lag, Event Sourcing
 *   4. SagaCompareScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (2PC vs Saga, Choreo vs Orch, Plain CQRS, CQRS + ES)
 *   5. SagaChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning architecture lane
 *   6. SagaInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s pitch
 */

import { useState } from "react";
import s from "./SagaCqrsScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PATTERNS OVERVIEW: SAGA vs CQRS (moments: 2)
 * ========================================================================== */

const SAGA_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Saga Pattern",
    icon: "/icons/sagas/saga-steps.jpg",
    badge: "1 of 2",
    meta: "Coordinate multi-service writes as local steps with semantic compensating undos — zero distributed locks",
    heading: "Saga Pattern (Distributed Multi-Step Workflows) — At a glance",
    tag: "Write Flows · Semantic Undo",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Booking a trip: reserve the flight, then the hotel, then charge your card — if the card declines, you cancel the hotel and refund the flight.",
      },
      {
        label: "Local transactions",
        text: "Each microservice commits to its own private Database (DB) immediately so no service holds slow cross-network locks.",
      },
      {
        label: "Compensating undo",
        text: "Instead of a database ROLLBACK, each step pairs with a semantic business undo action like Cancel Hotel or Refund Flight.",
      },
      {
        label: "Two coordination styles",
        text: "Choreography uses an Event Bus (no central boss); Orchestration uses a central state machine to command each service.",
      },
    ],
    pro: "Keeps microservices loosely coupled and highly available without Two-Phase Commit (2PC) blocking locks.",
    con: "Intermediate states are briefly visible (no full ACID Isolation) and every undo action must be idempotent on retries.",
  },
  {
    id: "db" as const,
    title: "2 · CQRS",
    icon: "/icons/sagas/cqrs-split.jpg",
    badge: "2 of 2",
    meta: "Command Query Responsibility Segregation — separate the write model from fast denormalized read views",
    heading: "CQRS (Command Query Responsibility Segregation) — At a glance",
    tag: "Read/Write Split · Fast Views",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A restaurant kitchen (writes) prepares orders in a strict ledger while the front display screen (reads) shows ready-to-scan status cards.",
      },
      {
        label: "Write side (Commands)",
        text: "The Command Application Programming Interface (API) validates rules and writes clean normalized rows to the Write Database (DB).",
      },
      {
        label: "Projector + Read View",
        text: "An asynchronous Projector listens to domain events and builds pre-joined Read Views for ~5 ms (milliseconds) queries.",
      },
      {
        label: "Independent scaling",
        text: "Scale read replicas or search indexes for 95% read traffic without slowing down critical checkout writes.",
      },
    ],
    pro: "Eliminates heavy multi-table joins on hot dashboards and lets read and write stores scale independently.",
    con: "Introduces eventual consistency read lag (~50–500 ms / milliseconds) between a write commit and the updated read view.",
  },
] as const;

export function SagaPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SAGA_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SAGA_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the Saga Pattern for multi-service writes without Two-Phase Commit (2PC) locks, and CQRS (Command Query Responsibility Segregation) to separate writes from fast denormalized read views.
        </span>
      </div>

      <div className={s.grid2}>
        {SAGA_PILLARS.map((item, i) => {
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
              <img src={item.icon} alt={item.title} className={s.clayIcon} />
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

        <div className={s.miniVisualBox}>
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level Saga Pattern diagram showing Flight to Hotel to Payment forward steps and backward compensating undo chain"
            >
              {/* Forward wires */}
              <path d="M 188 38 L 258 38" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 422 38 L 492 38" stroke="#244019" strokeWidth="2.2" fill="none" />
              {/* Backward undo wire */}
              <path d="M 574 66 L 574 96 L 106 96 L 106 66" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.2s" path="M 188 38 L 492 38" />
              </circle>
              <circle r="3.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.6s" repeatCount="indefinite" begin="-0.9s" path="M 574 66 L 574 96 L 106 96 L 106 66" />
              </circle>

              {/* Step 1: Flight */}
              <rect x="24" y="12" width="164" height="54" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="106" y="34" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1 · Flight Service</text>
              <text x="106" y="51" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reserve Seat 14A ✓</text>

              {/* Step 2: Hotel */}
              <rect x="258" y="12" width="164" height="54" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="340" y="34" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">2 · Hotel Service</text>
              <text x="340" y="51" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reserve Room 402 ✓</text>

              {/* Step 3: Payment */}
              <rect x="492" y="12" width="164" height="54" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="574" y="34" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">3 · Payment Service</text>
              <text x="574" y="51" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">If fails → Trigger Undo</text>

              {/* Undo label pill */}
              <rect x="206" y="84" width="268" height="24" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
              <text x="340" y="99" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                Undo Chain: Cancel Hotel ← Refund Flight
              </text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="High-level CQRS diagram showing Command API writing to Write Database, Projector updating Read View Database, and Query API reading fast"
            >
              {/* Wires */}
              <path d="M 150 32 L 210 32" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 358 32 L 424 32 L 424 84 L 456 84" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="5 4" fill="none" />
              <path d="M 150 84 L 456 84" stroke="#244019" strokeWidth="2.1" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 150 32 L 210 32" />
              </circle>
              <circle r="3.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.7s" path="M 358 32 L 424 32 L 424 84 L 456 84" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 150 84 L 456 84" />
              </circle>

              {/* Command API */}
              <rect x="16" y="10" width="134" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="29" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">Command API</text>
              <text x="83" y="44" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Writes &amp; Rules</text>

              {/* Write DB */}
              <rect x="210" y="10" width="148" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="284" y="29" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">Write Database</text>
              <text x="284" y="44" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Normalized SQL</text>

              {/* Projector pill */}
              <rect x="372" y="46" width="104" height="22" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
              <text x="424" y="60" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Async Projector</text>

              {/* Query API */}
              <rect x="16" y="62" width="134" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="81" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Query API</text>
              <text x="83" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">~5 ms Fast Reads</text>

              {/* Read View DB */}
              <rect x="456" y="62" width="208" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="560" y="81" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">Read View Database</text>
              <text x="560" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Denormalized · Zero Joins</text>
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
 * 2. STEP 2 — SAGA FLOWS IN ACTION (moments: 7)
 * ========================================================================== */

const SAGA_FLOW_STEPS = [
  {
    pill: "1 · What",
    state: "Local steps + Undo",
    tone: "info" as const,
    note: "A Saga breaks one cross-service workflow into local Database (DB) transactions (T1 → T2 → T3). Because microservices cannot share one database lock, every forward step pairs with a semantic compensating undo (C2 ← C1) that reverses its business effect if a later step fails.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Monolith vs Microservices",
    tone: "warn" as const,
    note: "A single-database monolith relies on ACID (Atomicity, Consistency, Isolation, Durability) ROLLBACK. Once you split into separate Flight, Hotel, and Payment microservices, Two-Phase Commit (2PC) blocks everyone during outages — so Travel Booking, E-Commerce Checkout, Food Delivery, and Ride Booking use Sagas.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Happy Path",
    state: "All 3 commit ✓",
    tone: "ok" as const,
    note: "Happy path: Flight Service reserves Seat 14A and commits locally, Hotel Service reserves Room 402 and commits locally, and Payment Service charges $650. Every service releases its local lock immediately — high throughput and zero distributed locks!",
    anchor: { x: 340, y: 24 },
  },
  {
    pill: "4 · Step 3 Fails",
    state: "Payment declined ✕",
    tone: "bad" as const,
    note: "Failure at Step 3: Flight Seat 14A and Hotel Room 402 are already committed in their own databases, and then Payment fails (Card Declined). You cannot run a SQL ROLLBACK on Flight or Hotel because their transactions already closed!",
    anchor: { x: 562, y: 24 },
  },
  {
    pill: "5 · Undo Chain",
    state: "Compensate backward",
    tone: "warn" as const,
    note: "Compensating Undo Chain runs in reverse order: first Cancel Hotel Room 402, then Refund Flight Seat 14A. Each compensating action is a brand-new idempotent local transaction — semantic undo, not a database time machine!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Choreography",
    state: "Event-driven bus",
    tone: "info" as const,
    note: "Choreography uses an Event Bus (Kafka / RabbitMQ) with no central boss: Flight emits FlightReserved, Hotel listens and emits HotelReserved, Payment listens and emits PaymentFailed. Loose coupling and simple for 2–4 steps, but hard to trace when 10+ services ping-pong events.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "7 · Orchestration",
    state: "Central coordinator",
    tone: "db" as const,
    note: "Orchestration adds a dedicated Saga Orchestrator (Temporal, AWS Step Functions, or Camunda) that commands Flight → Hotel → Payment in order, persists state transitions, and drives compensating undos on failure. One clear dashboard for complex multi-step workflows!",
    anchor: { x: 340, y: 18 },
  },
] as const;

export function SagaFlowsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SAGA_FLOW_STEPS.length - 1);
  const step = SAGA_FLOW_STEPS[idx];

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
      ? "Saga Pattern: Forward Steps + Semantic Undos"
      : idx === 1
        ? "Why Sagas Exist: Private DBs per Service"
        : idx === 5
          ? "Choreography: Event-Driven Bus (No Boss)"
          : idx === 6
            ? "Orchestration: Central Saga State Machine"
            : "3-Service Travel Booking: Flight → Hotel → Payment";

  const badgeTone =
    idx === 0 || idx === 5
      ? "client"
      : idx === 1 || idx === 4
        ? "warn"
        : idx === 2
          ? "server"
          : idx === 3
            ? "bad"
            : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Walk through a 3-service travel booking Saga (Flight → Hotel → Payment): watch the happy path, a Step 3 payment failure, the backward compensating undo chain, and Choreography vs Orchestration.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={badgeTone}>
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
              viewBox="0 0 680 268"
              role="img"
              aria-label="Saga Pattern travel booking flow showing forward steps, payment failure, compensating undo chain, Choreography, and Orchestration"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS A SAGA? */}
              {idx === 0 && (
                <>
                  {/* Forward & Undo wires */}
                  <path d="M 196 70 L 258 70" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 422 70 L 484 70" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 564 114 L 564 186 L 422 186" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 258 186 L 196 186" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                  {/* Animated pulses painted BEFORE boxes */}
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.3s" path="M 196 70 L 484 70" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.8s" path="M 564 114 L 564 186 L 196 186" />
                  </circle>

                  {/* Top forward row */}
                  <rect x="28" y="28" width="168" height="84" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="112" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">T1 · Local Commit</text>
                  <text x="112" y="74" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Flight DB writes Seat</text>
                  <rect x="52" y="84" width="120" height="20" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="112" y="97" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Lock released fast ✓</text>

                  <rect x="258" y="28" width="164" height="84" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">T2 · Local Commit</text>
                  <text x="340" y="74" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Hotel DB writes Room</text>
                  <rect x="280" y="84" width="120" height="20" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="97" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Lock released fast ✓</text>

                  <rect x="484" y="28" width="168" height="84" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="568" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">T3 · Local Commit</text>
                  <text x="568" y="74" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Payment charges Card</text>
                  <rect x="504" y="84" width="128" height="20" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="568" y="97" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">If T3 fails → Undo!</text>

                  {/* Bottom compensating undo row */}
                  <rect x="28" y="150" width="168" height="72" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="112" y="176" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">C1 · Refund Flight</text>
                  <text x="112" y="195" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Semantic undo for T1</text>
                  <text x="112" y="211" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">Idempotent retry safe ✓</text>

                  <rect x="258" y="150" width="164" height="72" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="340" y="176" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">C2 · Cancel Hotel</text>
                  <text x="340" y="195" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Semantic undo for T2</text>
                  <text x="340" y="211" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#244019">Runs first on T3 fail</text>

                  {/* Bottom rule pill */}
                  <rect x="132" y="234" width="416" height="26" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="251" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    Saga Rule: Every forward step T(i) has a matching business undo C(i)
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 94 L 284 94" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 94 L 284 94" />
                  </circle>
                  <text x="255" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Split →</text>

                  {/* Left: Single Monolith DB */}
                  <rect x="20" y="22" width="206" height="146" rx="14" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.8" />
                  <image href="/icons/sagas/saga-steps.jpg" x="95" y="32" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="123" y="106" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#2a2622">1 Monolith DB</text>
                  <text x="123" y="123" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">All tables in one engine</text>
                  <rect x="40" y="135" width="166" height="24" rx="10" fill="#fff" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="123" y="151" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">ACID ROLLBACK works ✓</text>

                  {/* Right: Microservices with Private DBs */}
                  <rect x="284" y="22" width="376" height="146" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="472" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    3+ Microservices → Private DBs Need Sagas!
                  </text>
                  <text x="472" y="62" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    No shared DB lock across separate teams &amp; regions:
                  </text>

                  <rect x="302" y="74" width="164" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="384" y="90" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Travel Booking</text>
                  <text x="384" y="103" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Flight + Hotel + Card</text>

                  <rect x="478" y="74" width="164" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="560" y="90" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">E-Commerce Order</text>
                  <text x="560" y="103" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Order + Stock + Ship</text>

                  <rect x="302" y="120" width="164" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="384" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Food Delivery</text>
                  <text x="384" y="149" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Kitchen + Driver + Pay</text>

                  <rect x="478" y="120" width="164" height="36" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="560" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7b2541">Ride Hailing</text>
                  <text x="560" y="149" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Match + Hold + Receipt</text>

                  {/* Bottom contrast strip */}
                  <rect x="20" y="182" width="640" height="72" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="192" width="144" height="20" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="106" y="205" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7c271b">WHY NOT 2PC LOCKS?</text>
                  <text x="190" y="205" fontSize="9.4" fontWeight="700" fill="#5b534a">Two-Phase Commit (2PC) stalls every service if one coordinator crashes:</text>

                  <rect x="34" y="218" width="296" height="26" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="182" y="235" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#7c271b">2PC: Holds DB locks across network ✕</text>

                  <rect x="346" y="218" width="300" height="26" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="496" y="235" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Saga: Fast local commits + undo later ✓</text>
                </>
              )}

              {/* STEPS 3–5: ANIMATED 3-SERVICE TRAVEL BOOKING (Happy Path, Step 3 Fails, Undo Chain) */}
              {idx >= 2 && idx <= 4 && (
                <>
                  {/* Forward connecting wires */}
                  <path d="M 206 96 L 254 96" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path
                    d="M 426 96 L 474 96"
                    stroke={idx === 2 ? "#244019" : "#a8402f"}
                    strokeWidth="2.6"
                    strokeDasharray={idx === 2 ? undefined : "5 4"}
                    fill="none"
                  />

                  {/* Undo backward wire for Step 5 */}
                  {idx === 4 && (
                    <path
                      d="M 562 162 L 562 206 L 340 206 L 340 162 M 340 206 L 118 206 L 118 162"
                      stroke="#a8402f"
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                  )}

                  {/* Animated dots painted BEFORE nodes */}
                  {idx === 2 && (
                    <>
                      <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 206 96 L 254 96" />
                      </circle>
                      <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 426 96 L 474 96" />
                      </circle>
                    </>
                  )}
                  {idx === 3 && (
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.3s" path="M 426 96 L 474 96" />
                    </circle>
                  )}
                  {idx === 4 && (
                    <>
                      <circle r="4.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.2s" path="M 562 162 L 562 206 L 340 206 L 340 162" />
                      </circle>
                      <circle r="4.6" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.9s" path="M 340 206 L 118 206 L 118 162" />
                      </circle>
                    </>
                  )}

                  {/* Service 1: Flight */}
                  <rect
                    x="30"
                    y="32"
                    width="176"
                    height="130"
                    rx="15"
                    fill={idx === 4 ? "#fff3d6" : "#dfebf9"}
                    stroke={idx === 4 ? "#b7852b" : "#1e3568"}
                    strokeWidth="2"
                  />
                  <text x="118" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 4 ? "#6b4910" : "#1e3568"}>
                    1 · Flight Service
                  </text>
                  <text x="118" y="76" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Private Flight DB
                  </text>
                  <rect x="46" y="88" width="144" height="26" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="118" y="105" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Reserve Seat 14A ✓
                  </text>
                  <rect
                    x="46"
                    y="122"
                    width="144"
                    height="26"
                    rx="10"
                    fill={idx === 4 ? "#fce0dc" : "#e2f2d7"}
                    stroke={idx === 4 ? "#a8402f" : "#244019"}
                    strokeWidth="1.2"
                  />
                  <text x="118" y="139" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={idx === 4 ? "#7c271b" : "#244019"}>
                    {idx === 4 ? "C1: Refund Flight ↺" : "Committed locally"}
                  </text>

                  {/* Service 2: Hotel */}
                  <rect
                    x="254"
                    y="32"
                    width="172"
                    height="130"
                    rx="15"
                    fill={idx === 4 ? "#fff3d6" : "#e2f2d7"}
                    stroke={idx === 4 ? "#b7852b" : "#244019"}
                    strokeWidth="2"
                  />
                  <text x="340" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 4 ? "#6b4910" : "#244019"}>
                    2 · Hotel Service
                  </text>
                  <text x="340" y="76" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Private Hotel DB
                  </text>
                  <rect x="270" y="88" width="140" height="26" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="105" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Reserve Room 402 ✓
                  </text>
                  <rect
                    x="270"
                    y="122"
                    width="140"
                    height="26"
                    rx="10"
                    fill={idx === 4 ? "#fce0dc" : "#e2f2d7"}
                    stroke={idx === 4 ? "#a8402f" : "#244019"}
                    strokeWidth="1.2"
                  />
                  <text x="340" y="139" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={idx === 4 ? "#7c271b" : "#244019"}>
                    {idx === 4 ? "C2: Cancel Hotel ↺" : "Committed locally"}
                  </text>

                  {/* Service 3: Payment */}
                  <rect
                    x="474"
                    y="32"
                    width="176"
                    height="130"
                    rx="15"
                    fill={idx === 2 ? "#f2eaf9" : "#fce0dc"}
                    stroke={idx === 2 ? "#4f3285" : "#a8402f"}
                    strokeWidth={idx === 3 ? "2.4" : "2"}
                  />
                  <text x="562" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill={idx === 2 ? "#4f3285" : "#7c271b"}>
                    3 · Payment Service
                  </text>
                  <text x="562" y="76" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Private Ledger DB
                  </text>
                  <rect x="490" y="88" width="144" height="26" rx="10" fill="#fff" stroke={idx === 2 ? "#4f3285" : "#a8402f"} strokeWidth="1.2" />
                  <text x="562" y="105" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={idx === 2 ? "#244019" : "#a8402f"}>
                    {idx === 2 ? "Charge $650 ✓" : "Card Declined ✕"}
                  </text>
                  <rect
                    x="490"
                    y="122"
                    width="144"
                    height="26"
                    rx="10"
                    fill={idx === 2 ? "#e2f2d7" : "#fff3d6"}
                    stroke={idx === 2 ? "#244019" : "#b7852b"}
                    strokeWidth="1.2"
                  />
                  <text x="562" y="139" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={idx === 2 ? "#244019" : "#6b4910"}>
                    {idx === 2 ? "Trip Confirmed ✓" : idx === 3 ? "No SQL rollback!" : "Undo triggered →"}
                  </text>

                  {/* Bottom status banner */}
                  <rect
                    x="96"
                    y="222"
                    width="488"
                    height="34"
                    rx="13"
                    fill={idx === 2 ? "#e2f2d7" : idx === 3 ? "#fce0dc" : "#fff3d6"}
                    stroke={idx === 2 ? "#244019" : idx === 3 ? "#a8402f" : "#b7852b"}
                    strokeWidth="1.6"
                  />
                  <text
                    x="340"
                    y="243"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill={idx === 2 ? "#244019" : idx === 3 ? "#7c271b" : "#6b4910"}
                  >
                    {idx === 2
                      ? "Happy Path Complete: All 3 private DBs committed with zero cross-service locks ✓"
                      : idx === 3
                        ? "Stuck State! Flight & Hotel are booked, but Payment failed — must run compensating undos!"
                        : "Undo Chain Complete: Cancel Hotel ← Refund Flight restores clean consistent state ✓"}
                  </text>
                </>
              )}

              {/* STEP 6: CHOREOGRAPHY (Event-driven Bus) */}
              {idx === 5 && (
                <>
                  {/* Vertical event bus connectors */}
                  <path d="M 118 122 L 118 184" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 340 122 L 340 184" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 562 122 L 562 184" stroke="#4f3285" strokeWidth="2.2" fill="none" />

                  {/* Animated event dots along bus */}
                  <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.2s" path="M 118 122 L 118 206 L 340 206 L 340 122" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.1s" path="M 340 122 L 340 206 L 562 206 L 562 122" />
                  </circle>

                  {/* Top 3 Services */}
                  <rect x="30" y="24" width="176" height="98" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="118" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Flight Service</text>
                  <text x="118" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Publishes:</text>
                  <rect x="46" y="78" width="144" height="24" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="118" y="94" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">FlightReserved →</text>

                  <rect x="254" y="24" width="172" height="98" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">Hotel Service</text>
                  <text x="340" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reacts &amp; publishes:</text>
                  <rect x="270" y="78" width="140" height="24" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="94" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">HotelReserved →</text>

                  <rect x="474" y="24" width="176" height="98" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="562" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Payment Service</text>
                  <text x="562" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reacts &amp; publishes:</text>
                  <rect x="490" y="78" width="144" height="24" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="562" y="94" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">PaymentFailed ↺</text>

                  {/* Shared Event Bus Bar */}
                  <rect x="30" y="182" width="620" height="68" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="208" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">
                    Shared Event Bus (Kafka / RabbitMQ) — Zero Central Boss
                  </text>
                  <text x="340" y="230" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b534a">
                    Best for 2–4 simple steps · Watch out for hidden event spaghetti at 10+ services!
                  </text>
                </>
              )}

              {/* STEP 7: ORCHESTRATION (Central Coordinator) */}
              {idx === 6 && (
                <>
                  {/* Command wires from Orchestrator down to 3 Services */}
                  <path d="M 270 100 L 118 100 L 118 152" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 340 118 L 340 152" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 410 100 L 562 100 L 562 152" stroke="#4f3285" strokeWidth="2.3" fill="none" />

                  {/* Animated command dots */}
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 270 100 L 118 100 L 118 152" />
                  </circle>
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 340 118 L 340 152" />
                  </circle>
                  <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 410 100 L 562 100 L 562 152" />
                  </circle>

                  {/* Top Center: Saga Orchestrator */}
                  <rect x="190" y="20" width="300" height="98" rx="16" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
                  <text x="340" y="46" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4f3285">
                    Trip Saga Orchestrator
                  </text>
                  <text x="340" y="65" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Temporal · AWS Step Functions · State Machine
                  </text>
                  <rect x="218" y="78" width="244" height="26" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="340" y="95" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    Commands 1 → 2 → 3 · Runs Undo on Fail ✓
                  </text>

                  {/* Bottom 3 Worker Services */}
                  <rect x="30" y="152" width="176" height="96" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="118" y="180" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">1 · Flight Service</text>
                  <text x="118" y="199" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">BookSeat() / Refund()</text>
                  <rect x="52" y="212" width="132" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="118" y="226" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">No sibling awareness</text>

                  <rect x="254" y="152" width="172" height="96" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="180" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#244019">2 · Hotel Service</text>
                  <text x="340" y="199" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">BookRoom() / Cancel()</text>
                  <rect x="274" y="212" width="132" height="22" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="340" y="226" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Clean state audit ✓</text>

                  <rect x="474" y="152" width="176" height="96" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="562" y="180" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">3 · Payment Service</text>
                  <text x="562" y="199" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Charge() / Void()</text>
                  <rect x="496" y="212" width="132" height="22" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="562" y="226" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Retries + timeouts ✓</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Saga flow steps">
                {SAGA_FLOW_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Flight step</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Hotel / Commit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Failure / Undo</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Orchestrator</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SAGA_FLOW_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CQRS & EVENT SOURCING IN ACTION (moments: 7)
 * ========================================================================== */

const CQRS_STEPS = [
  {
    pill: "1 · What",
    state: "Split Write & Read",
    tone: "info" as const,
    note: "CQRS (Command Query Responsibility Segregation) separates Commands (Create, Update, Cancel that change state) from Queries (Search, Dashboards, Feeds that only read state) so each side uses its ideal schema and database.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "95% reads vs heavy writes",
    tone: "warn" as const,
    note: "A single CRUD (Create, Read, Update, Delete) database slows down when 95% of traffic is complex 6-table dashboard joins competing with checkout writes. CQRS shines in E-Commerce Order History, Activity Feeds, Analytics Dashboards, and Search.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Write Side",
    state: "Command API → Write DB",
    tone: "info" as const,
    note: "Write Side: The Command Application Programming Interface (API) validates business invariants (stock >= 1, valid coupon), writes clean normalized rows to the Write Database (PostgreSQL), and emits an OrderPlaced event via the Transactional Outbox.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "4 · Projector",
    state: "Async event builder",
    tone: "warn" as const,
    note: "Projector Worker: Consumes OrderPlaced from the Event Bus (Kafka / RabbitMQ), enriches it with product title and customer name, and upserts a flat, ready-to-render document into the Read View Database.",
    anchor: { x: 560, y: 120 },
  },
  {
    pill: "5 · Read Side",
    state: "~5 ms zero-join reads",
    tone: "ok" as const,
    note: "Read Side: The Query Application Programming Interface (API) reads directly from the denormalized Read View Database (Elasticsearch, Redis, or MongoDB) in ~5 ms (milliseconds) with zero SQL joins — and scales read replicas independently!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Read Lag",
    state: "Eventual ~50–500 ms",
    tone: "bad" as const,
    note: "Read Lag Warning: Because the Projector runs asynchronously, the Read View lags behind the Write Database by ~50–500 ms (milliseconds). Fix stale refreshes with Optimistic User Interface (UI) updates, returning the written payload directly, or passing a version token.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "7 · Event Sourcing",
    state: "Append-only Event Store",
    tone: "db" as const,
    note: "Optional Pairing — Event Sourcing: Instead of overwriting a single row in the Write Database, append every immutable fact (OrderCreated, ItemAdded, Paid) to an Event Store. Replay events anytime to build brand-new Read Views or full financial audits!",
    anchor: { x: 340, y: 20 },
  },
] as const;

export function SagaCqrsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CQRS_STEPS.length - 1);
  const step = CQRS_STEPS[idx];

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
      ? "CQRS: Separate Commands (Writes) & Queries (Reads)"
      : idx === 1
        ? "Why CQRS: Decouple Heavy Reads from Checkout Writes"
        : idx === 6
          ? "CQRS + Event Sourcing: Immutable Event Store"
          : "CQRS Pipeline: Command API → Projector → Read View";

  const badgeTone =
    idx === 0 || idx === 2
      ? "client"
      : idx === 1 || idx === 3
        ? "warn"
        : idx === 4
          ? "server"
          : idx === 5
            ? "bad"
            : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow CQRS (Command Query Responsibility Segregation) end to end: Command API → Write Database → Async Projector → fast Read View Database, plus Read Lag fixes and optional Event Sourcing.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={badgeTone}>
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
              viewBox="0 0 680 268"
              role="img"
              aria-label="CQRS split architecture showing Command API, Write Database, async Projector, Read View Database, eventual read lag, and Event Sourcing"
            >
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS CQRS? */}
              {idx === 0 && (
                <>
                  <path d="M 156 106 L 236 68" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 156 154 L 236 188" stroke="#244019" strokeWidth="2.4" fill="none" />

                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 156 106 L 236 68" />
                  </circle>
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 156 154 L 236 188" />
                  </circle>

                  {/* Left Client Box */}
                  <rect x="20" y="64" width="136" height="132" rx="15" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <image href="/icons/sagas/cqrs-split.jpg" x="56" y="76" width="64" height="64" style={{ mixBlendMode: "multiply" }} />
                  <text x="88" y="158" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#2a2622">Client App</text>
                  <text x="88" y="176" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Splits traffic →</text>

                  {/* Top Branch: Commands (Write Model) */}
                  <rect x="236" y="22" width="424" height="94" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="256" y="48" fontSize="12" fontWeight="800" fill="#1e3568">
                    C · Commands (Write Model)
                  </text>
                  <text x="256" y="67" fontSize="9.5" fontWeight="700" fill="#2a2622">
                    Mutates state: PlaceOrder, UpdateAddress, CancelTrip
                  </text>
                  <rect x="256" y="78" width="194" height="24" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="353" y="94" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Strict validation + ACID DB</text>
                  <rect x="462" y="78" width="182" height="24" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="553" y="94" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">Emits domain events →</text>

                  {/* Bottom Branch: Queries (Read Model) */}
                  <rect x="236" y="136" width="424" height="94" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="256" y="162" fontSize="12" fontWeight="800" fill="#244019">
                    Q · Queries (Read Model)
                  </text>
                  <text x="256" y="181" fontSize="9.5" fontWeight="700" fill="#2a2622">
                    Reads only: SearchOrders, SellerDashboard, UserFeed
                  </text>
                  <rect x="256" y="192" width="194" height="24" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="353" y="208" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Pre-joined views (~5 ms ✓)</text>
                  <rect x="462" y="192" width="182" height="24" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="553" y="208" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Scale reads independently</text>

                  {/* Bottom rule pill */}
                  <rect x="132" y="238" width="416" height="24" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="254" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Commands never return heavy views; Queries never mutate database state!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 226 94 L 284 94" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 226 94 L 284 94" />
                  </circle>
                  <text x="255" y="82" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Split →</text>

                  {/* Left: Single CRUD Table Bottleneck */}
                  <rect x="20" y="22" width="206" height="146" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="123" y="50" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">1 Shared CRUD DB</text>
                  <text x="123" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">5% Writes + 95% Joins</text>
                  <rect x="38" y="84" width="170" height="32" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="123" y="99" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">6-table dashboard joins</text>
                  <text x="123" y="111" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">choke checkout writes!</text>
                  <rect x="38" y="126" width="170" height="24" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="123" y="142" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">Fine for small admin apps</text>

                  {/* Right: Where CQRS Wins */}
                  <rect x="284" y="22" width="376" height="146" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="472" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Asymmetric Traffic → CQRS Shines!
                  </text>
                  <text x="472" y="62" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">
                    Use when read shapes and scale differ sharply from writes:
                  </text>

                  <rect x="302" y="74" width="164" height="36" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="384" y="90" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Order History</text>
                  <text x="384" y="103" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">SQL write → JSON read</text>

                  <rect x="478" y="74" width="164" height="36" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="560" y="90" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Product Search</text>
                  <text x="560" y="103" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">SQL write → Elastic read</text>

                  <rect x="302" y="120" width="164" height="36" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="384" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Live Dashboards</text>
                  <text x="384" y="149" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Pre-aggregated counters</text>

                  <rect x="478" y="120" width="164" height="36" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.4" />
                  <text x="560" y="136" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7b2541">Social Feeds</text>
                  <text x="560" y="149" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Fan-out to Redis views</text>

                  {/* Bottom rule strip */}
                  <rect x="20" y="182" width="640" height="72" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="192" width="152" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="110" y="205" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">GOLDEN RULE FOR CQRS</text>
                  <text x="198" y="205" fontSize="9.4" fontWeight="700" fill="#5b534a">Only pay the extra sync complexity where it earns real speed:</text>

                  <rect x="34" y="218" width="296" height="26" rx="10" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.3" />
                  <text x="182" y="235" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#5b534a">Simple CRUD Admin → Skip CQRS ✓</text>

                  <rect x="346" y="218" width="300" height="26" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="496" y="235" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">High-Read Feed + Search → Use CQRS ✓</text>
                </>
              )}

              {/* STEPS 3–6: CLEAN CQRS SPLIT PIPELINE (Write Side, Projector, Read Side, Read Lag) */}
              {idx >= 2 && idx <= 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  {/* Client -> Command API -> Write DB */}
                  <path d="M 134 62 L 178 62" stroke={idx === 2 ? "#1e3568" : "#9bbbe8"} strokeWidth={idx === 2 ? "2.6" : "1.8"} fill="none" />
                  <path d="M 322 62 L 368 62" stroke={idx === 2 ? "#4f3285" : "#c5afe8"} strokeWidth={idx === 2 ? "2.6" : "1.8"} fill="none" />
                  {/* Write DB -> Projector -> Read View DB */}
                  <path
                    d="M 526 62 L 584 62 L 584 102"
                    stroke={idx === 3 || idx === 5 ? "#b7852b" : "#e2c179"}
                    strokeWidth={idx === 3 || idx === 5 ? "2.6" : "1.8"}
                    strokeDasharray="5 4"
                    fill="none"
                  />
                  <path
                    d="M 584 152 L 584 190 L 526 190"
                    stroke={idx === 3 || idx === 5 ? "#b7852b" : "#e2c179"}
                    strokeWidth={idx === 3 || idx === 5 ? "2.6" : "1.8"}
                    strokeDasharray="5 4"
                    fill="none"
                  />
                  {/* Client -> Query API -> Read View DB */}
                  <path d="M 134 190 L 178 190" stroke={idx === 4 || idx === 5 ? "#244019" : "#9ec57f"} strokeWidth={idx === 4 ? "2.6" : "1.8"} fill="none" />
                  <path d="M 322 190 L 368 190" stroke={idx === 4 || idx === 5 ? "#244019" : "#9ec57f"} strokeWidth={idx === 4 ? "2.6" : "1.8"} fill="none" />

                  {/* Animated packets painted BEFORE nodes */}
                  {idx === 2 && (
                    <circle r="4.5" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 134 62 L 368 62" />
                    </circle>
                  )}
                  {(idx === 3 || idx === 5) && (
                    <circle r="4.5" fill={idx === 5 ? "#a8402f" : "#b7852b"} stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur={idx === 5 ? "2.8s" : "1.8s"} repeatCount="indefinite" begin="-0.4s" path="M 526 62 L 584 62 L 584 190 L 526 190" />
                    </circle>
                  )}
                  {idx === 4 && (
                    <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 134 190 L 368 190" />
                    </circle>
                  )}

                  {/* Left: Client Box spanning Write & Read */}
                  <rect x="20" y="28" width="114" height="196" rx="14" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="77" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">POST /order</text>
                  <text x="77" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Command →</text>
                  <line x1="34" y1="126" x2="120" y2="126" stroke="#d6cfc4" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="77" y="186" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">GET /feed</text>
                  <text x="77" y="202" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Query →</text>

                  {/* Top-Middle: Command API */}
                  <g opacity={idx === 2 ? 1 : 0.6}>
                    <rect x="178" y="28" width="144" height="68" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 2 ? "2.3" : "1.6"} />
                    <text x="250" y="53" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Command API</text>
                    <text x="250" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Validate + Execute</text>
                    <text x="250" y="84" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1e3568">Outbox event</text>
                  </g>

                  {/* Top-Right: Write DB */}
                  <g opacity={idx === 2 || idx === 3 || idx === 5 ? 1 : 0.6}>
                    <rect x="368" y="28" width="158" height="68" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 2 ? "2.3" : "1.6"} />
                    <text x="447" y="53" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">Write DB (SQL)</text>
                    <text x="447" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Normalized ACID</text>
                    <text x="447" y="84" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Order #42 = Paid ✓</text>
                  </g>

                  {/* Right Side: Projector Worker */}
                  <g opacity={idx === 3 || idx === 5 ? 1 : 0.65}>
                    <rect x="518" y="102" width="144" height="50" rx="12" fill={idx === 5 ? "#fce0dc" : "#fff3d6"} stroke={idx === 5 ? "#a8402f" : "#b7852b"} strokeWidth={idx === 3 || idx === 5 ? "2.3" : "1.6"} />
                    <text x="590" y="123" textAnchor="middle" fontSize="11" fontWeight="800" fill={idx === 5 ? "#7c271b" : "#6b4910"}>
                      {idx === 5 ? "Lag ~50–500 ms" : "Async Projector"}
                    </text>
                    <text x="590" y="140" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">
                      {idx === 5 ? "In-flight event!" : "Denormalize JSON"}
                    </text>
                  </g>

                  {/* Bottom-Middle: Query API */}
                  <g opacity={idx === 4 || idx === 5 ? 1 : 0.6}>
                    <rect x="178" y="156" width="144" height="68" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 4 ? "2.3" : "1.6"} />
                    <text x="250" y="181" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Query API</text>
                    <text x="250" y="198" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Zero SQL Joins</text>
                    <text x="250" y="212" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">~5 ms Latency ✓</text>
                  </g>

                  {/* Bottom-Right: Read View DB */}
                  <g opacity={idx === 3 || idx === 4 || idx === 5 ? 1 : 0.6}>
                    <rect
                      x="368"
                      y="156"
                      width="158"
                      height="68"
                      rx="13"
                      fill={idx === 5 ? "#fff3d6" : "#e2f2d7"}
                      stroke={idx === 5 ? "#b7852b" : "#244019"}
                      strokeWidth={idx === 4 || idx === 5 ? "2.3" : "1.6"}
                    />
                    <text x="447" y="181" textAnchor="middle" fontSize="11.4" fontWeight="800" fill={idx === 5 ? "#6b4910" : "#244019"}>
                      Read View DB
                    </text>
                    <text x="447" y="198" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                      Elastic / Redis / Doc
                    </text>
                    <text x="447" y="212" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={idx === 5 ? "#a8402f" : "#244019"}>
                      {idx === 5 ? "Briefly stale (Pending)" : "Order #42 Ready ✓"}
                    </text>
                  </g>

                  {/* Bottom Callout Strip */}
                  <rect
                    x="74"
                    y="234"
                    width="532"
                    height="26"
                    rx="11"
                    fill={idx === 5 ? "#fce0dc" : "#fbfaf7"}
                    stroke={idx === 5 ? "#a8402f" : "#2a2622"}
                    strokeWidth="1.4"
                  />
                  <text x="340" y="251" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={idx === 5 ? "#7c271b" : "#2a2622"}>
                    {idx === 2
                      ? "Step 3: Write DB stays clean & normalized — emits OrderPlaced via Outbox"
                      : idx === 3
                        ? "Step 4: Projector transforms OrderPlaced into a pre-joined Read View document"
                        : idx === 4
                          ? "Step 5: Query API serves millions of reads in ~5 ms without touching Write DB ✓"
                          : "Fix Read Lag: Optimistic UI update + version token (wait until view >= v42) ✓"}
                  </text>
                </>
              )}

              {/* STEP 7: EVENT SOURCING PAIRING */}
              {idx === 6 && (
                <>
                  {/* Wires */}
                  <path d="M 150 96 L 204 96" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 454 64 L 504 54" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 454 128 L 504 140" stroke="#1e3568" strokeWidth="2.2" fill="none" />

                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 150 96 L 204 96" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.6s" path="M 454 64 L 504 54" />
                  </circle>
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 454 128 L 504 140" />
                  </circle>

                  {/* Left: Command API */}
                  <rect x="20" y="54" width="130" height="84" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="85" y="86" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Command API</text>
                  <text x="85" y="105" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Append facts only</text>
                  <text x="85" y="121" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#4f3285">Never UPDATE rows</text>

                  {/* Center: Immutable Event Store */}
                  <rect x="204" y="24" width="250" height="148" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="329" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">
                    Immutable Event Store (Log)
                  </text>
                  {[
                    { ev: "v1 · OrderCreated ($0)", y: 60 },
                    { ev: "v2 · ItemAdded (+$650)", y: 92 },
                    { ev: "v3 · PaymentCaptured ✓", y: 124 },
                  ].map((row) => (
                    <g key={row.ev}>
                      <rect x="220" y={row.y} width="218" height="24" rx="8" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                      <text x="329" y={row.y + 16} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">
                        {row.ev}
                      </text>
                    </g>
                  ))}

                  {/* Right: Multiple Replayable Read Views */}
                  <rect x="504" y="24" width="156" height="66" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="582" y="48" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">Read View A</text>
                  <text x="582" y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Live Order Card</text>
                  <text x="582" y="80" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">Rebuilt anytime ↺</text>

                  <rect x="504" y="106" width="156" height="66" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="582" y="130" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Read View B</text>
                  <text x="582" y="147" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Bank Audit Trail</text>
                  <text x="582" y="162" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#6b4910">Time-travel replay ✓</text>

                  {/* Bottom summary pill */}
                  <rect x="96" y="196" width="488" height="52" rx="13" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Key Distinction: You CAN use Plain CQRS without Event Sourcing!
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Add Event Sourcing only when you need immutable audit logs, time-travel, or new view replays.
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="CQRS flow steps">
                {CQRS_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Command API</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Write DB / Event Store</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Async Projector</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Fast Read View</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CQRS_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 2x2 COMPARE & TRADE-OFFS SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const COMPARE_STEPS = [
  {
    pill: "1/4 · 2PC vs Saga",
    state: "Locks vs Local Steps",
    tone: "bad" as const,
    note: "Two-Phase Commit (2PC) holds blocking locks across every participating database until the coordinator finishes — one slow service freezes the cluster. Sagas commit locally right away and undo semantically on failure, keeping microservices fast and available.",
    anchor: { x: 174, y: 12 },
  },
  {
    pill: "2/4 · Choreo vs Orch",
    state: "Event Bus vs Boss",
    tone: "info" as const,
    note: "Choreography (Event Bus) has zero central boss and works great for 2–4 loosely coupled steps, but becomes hard to debug at 10+ services. Orchestration (Temporal / Step Functions) centralizes workflow state, retries, and undo order in one traceable brain.",
    anchor: { x: 506, y: 12 },
  },
  {
    pill: "3/4 · Plain CQRS",
    state: "SQL Write + Fast View",
    tone: "ok" as const,
    note: "Plain CQRS (Command Query Responsibility Segregation) keeps a normal relational Write Database (PostgreSQL) and projects events into a fast Read View (Redis or Elasticsearch). You get ~5 ms (milliseconds) reads without event-log schema migration pain!",
    anchor: { x: 174, y: 274 },
  },
  {
    pill: "4/4 · CQRS + Event Sourcing",
    state: "Full Audit & Replay",
    tone: "db" as const,
    note: "Pairing CQRS with Event Sourcing replaces mutable write rows with an append-only Event Store. Ideal for Bank Ledgers and compliance audits where you need time-travel history and replayable projections — overkill for simple Create, Read, Update, Delete (CRUD) apps.",
    anchor: { x: 506, y: 274 },
  },
] as const;

export function SagaCompareScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), COMPARE_STEPS.length - 1);
  const step = COMPARE_STEPS[idx];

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
          Compare the 4 core interview trade-offs side by side: Two-Phase Commit (2PC) vs Saga, Choreography vs Orchestration, Plain CQRS (Command Query Responsibility Segregation), and CQRS + Event Sourcing.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Saga &amp; CQRS Trade-Off Spotlight</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "bad" : idx === 1 ? "client" : idx === 2 ? "server" : "db"}>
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

        {/* 1-line sub-step strip at top */}
        <div className={s.subStepStrip} role="group" aria-label="Saga and CQRS comparison spotlight">
          {COMPARE_STEPS.map((st, i) => (
            <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {st.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 286"
              role="img"
              aria-label="2 by 2 spotlight grid comparing 2PC vs Saga, Choreography vs Orchestration, Plain CQRS, and CQRS plus Event Sourcing"
            >
              {/* Outer-rim anchor: TOP rim for cards 0 & 1, BOTTOM rim for cards 2 & 3 */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* CARD 0 (Top-Left): 1/4 · 2PC vs Saga */}
              <g
                opacity={idx === 0 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(0)}
              >
                <rect x="16" y="12" width="316" height="122" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth={idx === 0 ? "2.6" : "1.6"} />
                <text x="32" y="36" fontSize="11.4" fontWeight="800" fill="#7c271b">1/4 · 2PC vs Saga</text>
                <rect x="234" y="21" width="86" height="20" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                <text x="277" y="34" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Saga Wins ✓</text>

                <rect x="30" y="48" width="288" height="34" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                <text x="42" y="64" fontSize="9.4" fontWeight="800" fill="#a8402f">2PC: Blocking locks across every service DB</text>
                <text x="42" y="76" fontSize="8.5" fontWeight="700" fill="#5b534a">Coordinator crash leaves rows frozen</text>

                <rect x="30" y="88" width="288" height="34" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                <text x="42" y="104" fontSize="9.4" fontWeight="800" fill="#244019">Saga: Fast local commits + compensating undo</text>
                <text x="42" y="116" fontSize="8.5" fontWeight="700" fill="#4f473f">High availability · eventual consistency</text>
              </g>

              {/* CARD 1 (Top-Right): 2/4 · Choreo vs Orch */}
              <g
                opacity={idx === 1 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(1)}
              >
                <rect x="348" y="12" width="316" height="122" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth={idx === 1 ? "2.6" : "1.6"} />
                <text x="364" y="36" fontSize="11.4" fontWeight="800" fill="#1e3568">2/4 · Choreo vs Orch</text>
                <rect x="556" y="21" width="96" height="20" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                <text x="604" y="34" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">Pick by Size</text>

                <rect x="362" y="48" width="288" height="34" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                <text x="374" y="64" fontSize="9.4" fontWeight="800" fill="#1e3568">Choreography: Event bus · 2–4 simple steps</text>
                <text x="374" y="76" fontSize="8.5" fontWeight="700" fill="#5b534a">Zero central boss · hard to trace at 10+ steps</text>

                <rect x="362" y="88" width="288" height="34" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.2" />
                <text x="374" y="104" fontSize="9.4" fontWeight="800" fill="#4f3285">Orchestration: Central state machine (Temporal)</text>
                <text x="374" y="116" fontSize="8.5" fontWeight="700" fill="#4f473f">Clear retries, timeouts &amp; undo tracking ✓</text>
              </g>

              {/* CARD 2 (Bottom-Left): 3/4 · Plain CQRS */}
              <g
                opacity={idx === 2 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(2)}
              >
                <rect x="16" y="152" width="316" height="122" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth={idx === 2 ? "2.6" : "1.6"} />
                <text x="32" y="176" fontSize="11.4" fontWeight="800" fill="#244019">3/4 · Plain CQRS</text>
                <rect x="224" y="161" width="96" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                <text x="272" y="174" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">80% Best Fit ✓</text>

                <rect x="30" y="188" width="288" height="34" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                <text x="42" y="204" fontSize="9.4" fontWeight="800" fill="#244019">Write: Normal PostgreSQL + Outbox events</text>
                <text x="42" y="216" fontSize="8.5" fontWeight="700" fill="#4f473f">Simple CRUD writes · familiar SQL schema</text>

                <rect x="30" y="228" width="288" height="34" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                <text x="42" y="244" fontSize="9.4" fontWeight="800" fill="#6b4910">Read: Denormalized Redis / Elastic (~5 ms)</text>
                <text x="42" y="256" fontSize="8.5" fontWeight="700" fill="#5b534a">No Event Store needed — fast &amp; practical</text>
              </g>

              {/* CARD 3 (Bottom-Right): 4/4 · CQRS + Event Sourcing */}
              <g
                opacity={idx === 3 ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(3)}
              >
                <rect x="348" y="152" width="316" height="122" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 3 ? "2.6" : "1.6"} />
                <text x="364" y="176" fontSize="11.2" fontWeight="800" fill="#4f3285">4/4 · CQRS + Event Sourcing</text>
                <rect x="556" y="161" width="96" height="20" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                <text x="604" y="174" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">Audit Heavy</text>

                <rect x="362" y="188" width="288" height="34" rx="9" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                <text x="374" y="204" fontSize="9.4" fontWeight="800" fill="#4f3285">Write: Append-only immutable Event Store</text>
                <text x="374" y="216" fontSize="8.5" fontWeight="700" fill="#4f473f">Full time-travel audit &amp; replayable views ✓</text>

                <rect x="362" y="228" width="288" height="34" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                <text x="374" y="244" fontSize="9.4" fontWeight="800" fill="#7c271b">Watch out: Schema versioning + snapshots</text>
                <text x="374" y="256" fontSize="8.5" fontWeight="700" fill="#5b534a">Reserve for ledgers, finance &amp; compliance</text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />2PC vs Saga</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Choreo vs Orch</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Plain CQRS</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />CQRS + Event Sourcing</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {COMPARE_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT ARCHITECTURE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "travel",
    title: "Flight + Hotel",
    signal: "Multi-service trip booking where payment failure must cancel room & seat",
    winner: "saga" as const,
    winnerTone: "client" as const,
    winnerLabel: "Saga Orch",
    winnerTools: "Temporal · Step Functions · Undo Chain",
    why: "Flight, Hotel, and Payment each own separate databases and third-party Application Programming Interfaces (APIs). A Saga Orchestrator tracks every step, retries transient errors, and runs Cancel Hotel ← Refund Flight cleanly if payment declines.",
    switchLater: "Start with Choreography only if you have 2–3 tiny internal events; switch to an Orchestrator the moment branching, timeouts, or 4+ undo steps appear.",
    sagaNote: "Clean multi-step undo & retries ✓",
    cqrsNote: "Solves reads, not cross-service undo",
    crudNote: "Cannot span 3 separate service DBs",
    esNote: "Extra event-log complexity not needed",
  },
  {
    id: "checkout",
    title: "Checkout + Feed",
    signal: "Strict order checkout writes paired with 95% fast order-history & search reads",
    winner: "cqrs" as const,
    winnerTone: "server" as const,
    winnerLabel: "Plain CQRS",
    winnerTools: "Postgres Write · Outbox · Elastic/Redis Read",
    why: "Plain CQRS (Command Query Responsibility Segregation) keeps checkout writes ACID-safe in PostgreSQL while an async Projector builds denormalized search and feed views serving in ~5 ms (milliseconds) with zero SQL joins.",
    switchLater: "Add Event Sourcing later only if regulators require full time-travel history; add a Saga if checkout expands into separate Warehouse and Shipping microservices.",
    sagaNote: "Pair later if shipping splits out",
    cqrsNote: "Fast ~5 ms views + safe SQL writes ✓",
    crudNote: "Heavy feed joins choke checkout DB",
    esNote: "Overkill unless full audit is required",
  },
  {
    id: "admin",
    title: "Simple Admin App",
    signal: "Internal back-office tool with 200 daily users and low balanced read/write load",
    winner: "crud" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Single DB",
    winnerTools: "PostgreSQL · ACID Transactions · Zero Lag",
    why: "Never over-engineer! One relational Database (DB) gives you instant read-your-own-writes consistency, native ACID (Atomicity, Consistency, Isolation, Durability) ROLLBACK, and zero projector lag or compensating undo code to maintain.",
    switchLater: "Introduce a read replica first if reporting slows down; upgrade to CQRS or Sagas only when teams split services or read traffic exceeds 10x–20x writes.",
    sagaNote: "Unnecessary when 1 DB handles it",
    cqrsNote: "Adds read lag & extra sync plumbing",
    crudNote: "Zero lag · native ACID ROLLBACK ✓",
    esNote: "Massive overkill for an admin tool",
  },
  {
    id: "ledger",
    title: "Bank Audit Ledger",
    signal: "Regulated financial ledger needing tamper-proof history and replayable reports",
    winner: "es" as const,
    winnerTone: "db" as const,
    winnerLabel: "CQRS + ES",
    winnerTools: "Immutable Event Store · Snapshots · Views",
    why: "CQRS + Event Sourcing stores every deposit, fee, and transfer as an immutable fact in an append-only Event Store. Auditors can replay history to any exact timestamp and spin up brand-new compliance Read Views without risking live balances.",
    switchLater: "Add periodic snapshots (every 100–500 events) as account histories grow long so rebuilding balances stays fast, and version event schemas carefully.",
    sagaNote: "Use alongside for cross-bank wires",
    cqrsNote: "Loses exact historical audit trail",
    crudNote: "UPDATE overwrites past state forever",
    esNote: "Immutable audit + replayable views ✓",
  },
] as const;

export function SagaChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "saga",
      label: "Saga Orchestrator",
      y: 12,
      note: c.sagaNote,
      path: "M 164 114 L 242 114 L 242 35 L 316 35",
      isWin: c.winner === "saga",
    },
    {
      key: "cqrs",
      label: "Plain CQRS Split",
      y: 66,
      note: c.cqrsNote,
      path: "M 164 114 L 242 114 L 242 89 L 316 89",
      isWin: c.winner === "cqrs",
    },
    {
      key: "crud",
      label: "Single DB (ACID CRUD)",
      y: 120,
      note: c.crudNote,
      path: "M 164 114 L 242 114 L 242 143 L 316 143",
      isWin: c.winner === "crud",
    },
    {
      key: "es",
      label: "CQRS + Event Sourcing",
      y: 174,
      note: c.esNote,
      path: "M 164 114 L 242 114 L 242 197 L 316 197",
      isWin: c.winner === "es",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world system requirements to Saga Orchestration, Plain CQRS (Command Query Responsibility Segregation), Single Database CRUD (Create, Read, Update, Delete), or CQRS + Event Sourcing.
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
                <b>{`${i + 1} · ${item.title}`}</b>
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

        <svg className={s.svg} viewBox="0 0 680 232" role="img" aria-label={`Comparing Saga, Plain CQRS, Single Database, and Event Sourcing for ${c.title}`}>
          {/* Left workload card */}
          <rect x="16" y="74" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="126" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Right comparison lanes with generous clearance before PICK ✓ */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="316"
                y={lane.y}
                width="348"
                height="46"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <text x="332" y={lane.y + 20} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="332" y={lane.y + 35} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 12} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 26} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Microservices Hub: When each service owns a private Database (DB), we coordinate multi-step writes with Sagas (local commits + semantic compensating undos) instead of Two-Phase Commit (2PC) locks, and use CQRS (Command Query Responsibility Segregation) to keep reads fast (~5 ms / milliseconds) via projected Read Views.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Why Not 2PC?",
    say: "Point at Branch 1 (Saga & Semantic Undo): Two-Phase Commit (2PC) locks rows across every participating database until the coordinator finishes — if one service or network link stalls, every database blocks. Sagas release local locks immediately and stay available.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Semantic Undo",
    say: "Point at Branch 1 (Compensating Actions): Because Flight and Hotel already committed locally, you cannot run SQL ROLLBACK when Payment fails. Instead, run idempotent semantic compensating actions backward (Cancel Hotel ← Refund Flight) and design for brief intermediate visibility.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q3 · Choreo vs Orch",
    say: "Point at Branch 2 (Choreography vs Orchestration): Use Event-Driven Choreography (Kafka / RabbitMQ) for 2–4 simple, loosely coupled steps. Switch to a central Saga Orchestrator (Temporal / AWS Step Functions) for 4+ steps, retries, timeouts, and traceable undo chains.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · CQRS Lag Fix",
    say: "Point at Branch 3 wire (Read Lag Mitigation): Because the CQRS (Command Query Responsibility Segregation) Projector updates Read Views asynchronously (~50–500 ms / milliseconds lag), avoid stale user refreshes with Optimistic User Interface (UI) updates, returning the written object directly, or passing a version token.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why avoid Two-Phase Commit (2PC) in microservices?",
    a: "2PC holds blocking cross-service database locks; a coordinator crash or slow participant stalls the whole system.",
  },
  {
    tab: 2,
    q: "Q2 · How does a Saga roll back a failed Step 3?",
    a: "It runs idempotent semantic compensating transactions backward (Cancel Hotel ← Refund Flight), not a SQL ROLLBACK.",
  },
  {
    tab: 3,
    q: "Q3 · Choreography or Orchestration — which do you pick?",
    a: "Choreography for 2–4 simple events; Orchestration (Temporal / Step Functions) once flows have 4+ steps, timeouts, or complex undos.",
  },
  {
    tab: 4,
    q: "Q4 · How do you hide CQRS eventual read lag from users?",
    a: "Use Optimistic User Interface (UI) updates, return the mutated payload on write, or check a monotonic version token before reading.",
  },
] as const;

const PITCH_30S =
  "In microservices where every service owns a private Database (DB), I avoid Two-Phase Commit (2PC) because cross-network locks hurt availability. Instead, I coordinate multi-service writes with the Saga Pattern: each service commits locally and pairs every forward step with an idempotent semantic compensating undo (like Cancel Hotel then Refund Flight if Payment declines). I use Event-Driven Choreography for 2–4 simple steps and a central Saga Orchestrator like Temporal for complex workflows with retries and timeouts. For read-heavy dashboards or search, I apply CQRS (Command Query Responsibility Segregation): a Command Application Programming Interface (API) writes to a normalized Write Database and emits Outbox events to an async Projector that builds ~5 ms (milliseconds) denormalized Read Views. Finally, I mask the ~50–500 ms (milliseconds) eventual read lag with Optimistic User Interface (UI) updates or version tokens, and only add Event Sourcing when immutable audit trails are truly required.";

const MEMORY_PILLS = [
  "No 2PC Locks Across Microservices",
  "Saga = Local Commits + Idempotent Undo",
  "Choreography (2–4) vs Orchestrator (4+)",
  "CQRS = Normalized Write + ~5 ms Read View",
  "Fix Read Lag: Optimistic UI + Version Token",
  "Plain CQRS First · Add Event Sourcing for Audits",
];

export function SagaInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showSaga = idx === 0 || idx === 1 || idx === 2;
  const showCoord = idx === 0 || idx === 3;
  const showCqrs = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Microservices to Saga &amp; Semantic Undo, Choreography vs Orchestration, and CQRS (Command Query Responsibility Segregation) with Read Lag fixes.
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
          aria-label="Interview whiteboard connecting Microservices to Saga Semantic Undo, Choreography versus Orchestration, and CQRS Read Lag mitigation"
        >
          {/* Dynamic outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Microservices Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/sagas/saga-steps.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Microservices</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Private DB per Service</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showSaga ? "#a8402f" : "#d6cfc4"} strokeWidth={showSaga ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showCoord ? "#1e3568" : "#d6cfc4"} strokeWidth={showCoord ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showCqrs ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showCqrs ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showSaga && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showCoord && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showCqrs && idx !== 4 && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Read Lag Fix pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="192" y="202" width="156" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="270" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">
                Optimistic UI + Token ✓
              </text>
            </g>
          )}

          {/* Branch 1: Saga & Semantic Undo */}
          <g opacity={showSaga ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fce0dc"
              stroke={idx === 1 || idx === 2 ? "#a8402f" : "#2a2622"}
              strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/sagas/saga-steps.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7c271b">1 · Saga &amp; Semantic Undo</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">No 2PC locks · Idempotent undo chain</text>
          </g>

          {/* Branch 2: Choreography vs Orchestration */}
          <g opacity={showCoord ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#dfebf9"
              stroke={idx === 3 ? "#1e3568" : "#2a2622"}
              strokeWidth={idx === 3 ? "2.3" : "1.6"}
            />
            <rect x="366" y="114" width="44" height="40" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
            <text x="388" y="139" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">⇄</text>
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#1e3568">2 · Choreo vs Orchestrator</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Event Bus (2–4) vs Temporal (4+)</text>
          </g>

          {/* Branch 3: CQRS & Read Lag Fix */}
          <g opacity={showCqrs ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#f2eaf9"
              stroke={idx === 4 ? "#4f3285" : "#2a2622"}
              strokeWidth={idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/sagas/cqrs-split.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · CQRS &amp; Read Views</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Write DB → Projector → ~5 ms Read</text>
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
          <small>Step 1 · Replace 2PC</small>
          <span>Use Sagas with local commits and idempotent semantic undos across private DBs.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Read Views</small>
          <span>Apply Plain CQRS with an async Projector when read traffic is 10x+ heavier than writes.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Handle Lag &amp; Scope</small>
          <span>Mask ~50–500 ms read lag with Optimistic UI; add Event Sourcing only for audit ledgers.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I use a Saga Orchestrator for multi-service writes with idempotent compensating undos, Plain CQRS (Command Query Responsibility Segregation) to keep heavy reads around ~5 ms (milliseconds), and Optimistic User Interface (UI) or version tokens to handle read lag.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will wrap Flight, Hotel, and Payment in a single Two-Phase Commit (2PC) lock and always pair CQRS with Event Sourcing on every microservice.&rdquo;
        </div>
      </div>
    </div>
  );
}
