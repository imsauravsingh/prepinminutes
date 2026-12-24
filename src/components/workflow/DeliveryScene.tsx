"use client";

/*
 * Bespoke white-stage visual scenes for Delivery Guarantees (Transactional Outbox & CDC):
 *   1. DeliveryPillarsScene   (Step 1, moments: 3) — At-Most-Once, At-Least-Once, Exactly-Once + dynamic At a glance card
 *   2. DeliveryDualWriteScene (Step 2, moments: 6) — Dual-write failure modes (DB OK/Msg Fail, Msg OK/DB Fail) & Outbox fix
 *   3. DeliveryCdcScene       (Step 3, moments: 7) — Outbox + WAL + Polling vs Debezium CDC + Idempotent Consumer & Dedup table
 *   4. DeliveryPatternsScene  (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (Polling, CDC, Kafka TX, Idempotency Keys)
 *   5. DeliveryChooseScene    (Step 5, moments: 4) — 4 real-world cases + winning delivery architecture lane
 *   6. DeliveryInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./DeliveryScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THE 3 DELIVERY GUARANTEES (moments: 3)
 * ========================================================================== */

const DELIVERY_PILLARS = [
  {
    id: "warn" as const,
    title: "1 · At-Most-Once",
    badge: "0 or 1",
    meta: "Fire-and-forget: send once with zero retries — fastest path, but packets can vanish forever",
    heading: "At-Most-Once Delivery (0 or 1 times) — At a glance",
    tag: "Fire & Forget · Zero Retries",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Dropping a postcard with no tracking number — fast and cheap, and if the mail truck loses it, nobody sends a replacement.",
      },
      {
        label: "How it works",
        text: "Producer fires the message and moves on without waiting for an ACK (Acknowledgment); Consumer commits offsets before processing.",
      },
      {
        label: "What can go wrong",
        text: "Silent data loss on any network blip, broker restart, or worker crash right after reading the message.",
      },
      {
        label: "Best real-world fit",
        text: "High-volume server metrics, live IoT (Internet of Things) temperature ticks, or clickstream heatmaps where losing 0.1% is harmless.",
      },
    ],
    pro: "Lowest latency (~1–3 ms / milliseconds) and zero duplicate-handling or deduplication table overhead.",
    con: "Never use for payments, orders, or emails — lost messages vanish silently with no recovery path.",
  },
  {
    id: "client" as const,
    title: "2 · At-Least-Once",
    badge: "1 or More",
    meta: "Retry until ACK (Acknowledgment) arrives — zero lost events, but duplicates WILL happen",
    heading: "At-Least-Once Delivery (1 or more times) — At a glance",
    tag: "Industry Default · Retry Until ACK",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Texting a friend until they reply Got it — if their reply drops in the subway, you text again so they might read it twice.",
      },
      {
        label: "How it works",
        text: "Producer retries until the Broker writes to disk and sends an ACK (Acknowledgment); Consumer commits offsets only AFTER finishing work.",
      },
      {
        label: "What can go wrong",
        text: "If the Consumer finishes charging a card and crashes 1 ms (millisecond) before sending ACK, the Broker redelivers the same message.",
      },
      {
        label: "Best real-world fit",
        text: "Almost every production microservice queue (Kafka, RabbitMQ, SQS — Simple Queue Service) paired with an Idempotent Consumer.",
      },
    ],
    pro: "Guarantees zero lost orders or notifications even across broker restarts, timeouts, and worker crashes.",
    con: "Duplicates are guaranteed during retries — your Consumer MUST deduplicate or you will double-charge users.",
  },
  {
    id: "server" as const,
    title: "3 · Exactly-Once",
    badge: "Effectively 1",
    meta: "No lost events AND no duplicate side effects — achieved via Outbox + Idempotent Consumers",
    heading: "Exactly-Once / Effectively-Once (EOS — Exactly-Once Semantics) — At a glance",
    tag: "At-Least-Once + Idempotency",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A check with a unique serial number #42: even if someone brings a photocopy to the bank, the teller sees #42 was already cashed.",
      },
      {
        label: "The honest truth",
        text: "True network-level exactly-once across two separate systems is impossible; real teams achieve Effectively-Once processing.",
      },
      {
        label: "How teams build it",
        text: "Transactional Outbox + CDC (Change Data Capture) guarantees sending, and a consumer Deduplication Table blocks duplicate msg_id rows.",
      },
      {
        label: "Best real-world fit",
        text: "Payment charges, bank ledger postings, inventory deductions, and e-commerce order-to-shipping workflows.",
      },
    ],
    pro: "Prevents both lost revenue (missing events) and angry customers (double charges or duplicate shipments).",
    con: "Requires an outbox table, a relay or CDC (Change Data Capture) pipeline, and a unique msg_id check on every consumer.",
  },
] as const;

export function DeliveryPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DELIVERY_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DELIVERY_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 3 message delivery guarantees — At-Most-Once, At-Least-Once, and Effectively Exactly-Once — and see why real systems combine the Transactional Outbox with Idempotent Consumers.
        </span>
      </div>

      <div className={s.grid3}>
        {DELIVERY_PILLARS.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.title}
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
              {i === 0 ? (
                <svg className={s.svgBadgeIcon} viewBox="0 0 70 70" role="img" aria-label="At-Most-Once fire and forget envelope badge">
                  <rect x="6" y="8" width="58" height="54" rx="14" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
                  <path d="M 18 34 L 51 20 L 42 49 L 33 38 Z" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M 33 38 L 51 20" stroke="#a8402f" strokeWidth="1.6" />
                  <rect x="14" y="47" width="42" height="12" rx="6" fill="#fff" stroke="#6b4910" strokeWidth="1.2" />
                  <text x="35" y="56" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#6b4910">NO RETRY</text>
                </svg>
              ) : i === 1 ? (
                <img src="/icons/delivery/outbox-tray.jpg" alt="At-Least-Once outbox tray" className={s.clayIcon} />
              ) : (
                <img src="/icons/delivery/cdc-stream.jpg" alt="Exactly-Once CDC stream" className={s.clayIcon} />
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

        <div className={s.miniOverviewBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="At-Most-Once overview: Producer fires message once, packet drops in transit, Consumer never receives it">
              <path d="M 162 59 L 306 59" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
              <path d="M 382 59 L 518 59" stroke="#cdbfab" strokeWidth="2" strokeDasharray="5 5" fill="none" />
              <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 162 59 L 306 59" />
              </circle>

              <rect x="18" y="24" width="144" height="70" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="90" y="53" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Producer</text>
              <text x="90" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Fire &amp; move on</text>

              <rect x="306" y="30" width="76" height="58" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" strokeDasharray="4 3" />
              <text x="344" y="55" textAnchor="middle" fontSize="12" fontWeight="800" fill="#a8402f">✕ Drop</text>
              <text x="344" y="72" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">No retry!</text>

              <rect x="518" y="24" width="144" height="70" rx="12" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.7" />
              <text x="590" y="53" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#5b534a">Consumer</text>
              <text x="590" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#a8402f">0 times (Lost)</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="At-Least-Once overview: Producer retries until ACK arrives, so Consumer receives the message 1 or 2 times">
              <path d="M 162 46 L 518 46" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 518 74 L 162 74" stroke="#b7852b" strokeWidth="2" strokeDasharray="5 4" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 162 46 L 518 46" />
              </circle>
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 162 46 L 518 46" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.5s" path="M 518 74 L 162 74" />
              </circle>

              <rect x="18" y="22" width="144" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="90" y="52" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Producer</text>
              <text x="90" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Retry until ACK</text>

              <rect x="252" y="14" width="176" height="24" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
              <text x="340" y="30" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#1e3568">msg_id=42 (sent 2x)</text>

              <rect x="252" y="80" width="176" height="24" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
              <text x="340" y="96" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">ACK timeout → retry!</text>

              <rect x="518" y="22" width="144" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="590" y="52" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Consumer</text>
              <text x="590" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#6b4910">Gets 1+ copies!</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Effectively-Once overview: Outbox table sends via CDC to Broker, and Consumer Dedup table applies msg_id=42 exactly once">
              <path d="M 164 59 L 250 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 412 59 L 496 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 164 59 L 250 59" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 412 59 L 496 59" />
              </circle>

              <rect x="18" y="22" width="146" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="91" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">DB + Outbox</text>
              <text x="91" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">1 ACID TX ✓</text>

              <rect x="250" y="22" width="162" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="331" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">CDC → Broker</text>
              <text x="331" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">At-Least-Once relay</text>

              <rect x="496" y="22" width="166" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="579" y="50" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Dedup Consumer</text>
              <text x="579" y="68" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Applied 1x ✓ (Skip dup)</text>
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
 * 2. STEP 2 — THE DUAL-WRITE PROBLEM & OUTBOX FIX (moments: 6)
 * ========================================================================== */

const DUAL_WRITE_STEPS = [
  {
    pill: "1 · What",
    state: "2 separate writes",
    tone: "info" as const,
    note: "The Dual-Write Problem happens when your service updates a DB (Database) AND publishes an event to a Message Broker (like Apache Kafka) as two separate network calls. Because there is no shared transaction across both systems, a crash in between leaves them permanently out of sync!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Every microservice",
    tone: "warn" as const,
    note: "This bug hits Checkout (Orders → Shipping), Payments (Ledger → Receipt Email), Inventory (Stock → Search Index), and User Signup. Classic 2PC (Two-Phase Commit) locks both systems across the network, fails when Kafka does not support XA (eXtended Architecture) locks, and kills throughput.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "3 · DB OK/Msg Fail",
    state: "Silent lost event",
    tone: "bad" as const,
    note: "Failure Mode A: Your app commits Order #42 to PostgreSQL, then crashes or hits a Kafka timeout 2 ms (milliseconds) later. The customer sees Order Confirmed and gets charged, but the Shipping service NEVER receives the event — a silent lost order!",
    anchor: { x: 520, y: 248 },
  },
  {
    pill: "4 · Msg OK/DB Fail",
    state: "Phantom event",
    tone: "bad" as const,
    note: "Failure Mode B: Flipping the order does not save you! If you publish Order #42 to Kafka first and then the DB (Database) transaction rolls back on a constraint error, the warehouse ships a real laptop for an order that does not exist — a phantom event!",
    anchor: { x: 520, y: 20 },
  },
  {
    pill: "5 · Outbox Fix",
    state: "1 local ACID TX",
    tone: "ok" as const,
    note: "The Transactional Outbox Fix: Stop calling Kafka inside the checkout request! Write BOTH the orders row AND an outbox_events row into the SAME DB (Database) inside ONE local ACID (Atomicity, Consistency, Isolation, Durability) transaction — either BOTH commit or BOTH roll back!",
    anchor: { x: 430, y: 20 },
  },
  {
    pill: "6 · Relay Flow",
    state: "Async reliable publish",
    tone: "db" as const,
    note: "A separate Relay worker reads committed rows from outbox_events and publishes them to Kafka with retries. Now zero events are ever lost and zero phantom events are ever emitted — you turned a brittle 2-system dual write into a rock-solid single-database commit!",
    anchor: { x: 572, y: 20 },
  },
];

export function DeliveryDualWriteScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DUAL_WRITE_STEPS.length - 1);
  const step = DUAL_WRITE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 || idx === 3 ? "bad" : idx === 4 ? "server" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          See why writing to a DB (Database) and Kafka in the same request breaks in both directions — and how the Transactional Outbox collapses two risky writes into one atomic ACID (Atomicity, Consistency, Isolation, Durability) commit.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Dual-Write Failure Modes → Transactional Outbox</span>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Dual-write problem showing App splitting writes to Database and Kafka, silent lost events, phantom events, and the Transactional Outbox fix">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS DUAL WRITE? */}
              {idx === 0 && (
                <>
                  <path d="M 190 116 L 296 116 L 296 68 L 418 68" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 190 116 L 296 116 L 296 172 L 418 172" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 190 116 L 296 116 L 296 68 L 418 68" />
                  </circle>
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 190 116 L 296 116 L 296 172 L 418 172" />
                  </circle>

                  <rect x="22" y="54" width="168" height="124" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="106" y="96" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">Order Service</text>
                  <text x="106" y="116" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">POST /checkout</text>
                  <rect x="38" y="132" width="136" height="28" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="106" y="150" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">2 Separate Calls!</text>

                  <rect x="242" y="102" width="128" height="28" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="306" y="120" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">No Shared TX!</text>

                  <rect x="418" y="24" width="240" height="88" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="538" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">1 · Orders DB (PostgreSQL)</text>
                  <text x="538" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">INSERT INTO orders (#42)</text>
                  <text x="538" y="94" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f3285">Local ACID transaction only</text>

                  <rect x="418" y="128" width="240" height="88" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="538" y="158" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">2 · Message Broker (Kafka)</text>
                  <text x="538" y="178" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b534a">PUBLISH OrderCreated (#42)</text>
                  <text x="538" y="198" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b4910">Separate network hop!</text>

                  <rect x="116" y="226" width="448" height="26" rx="11" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.4" />
                  <text x="340" y="243" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                    If the app crashes between Call 1 and Call 2, your DB and Broker disagree forever!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE + WHY NOT 2PC */}
              {idx === 1 && (
                <>
                  <rect x="20" y="22" width="290" height="156" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="165" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Where Dual-Writes Strike</text>
                  {[
                    { title: "Checkout → Shipping", sub: "Save order + notify warehouse" },
                    { title: "Payment → Email", sub: "Charge card + send receipt" },
                    { title: "Inventory → Search", sub: "Update stock + refresh catalog" },
                  ].map((item, ri) => (
                    <g key={item.title}>
                      <rect x="36" y={58 + ri * 38} width="258" height="30" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={77 + ri * 38} fontSize="9.8" fontWeight="800" fill="#1e3568">{item.title}</text>
                      <text x="284" y={77 + ri * 38} textAnchor="end" fontSize="8.8" fontWeight="600" fill="#5b534a">{item.sub}</text>
                    </g>
                  ))}

                  <rect x="330" y="22" width="330" height="156" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="495" y="46" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Why Not 2PC (Two-Phase Commit)?</text>
                  {[
                    "Blocks rows across network while waiting for coordinator",
                    "Kafka & SQS do not support distributed XA DB locks",
                    "If coordinator crashes mid-prepare, both sides hang",
                  ].map((txt, ri) => (
                    <g key={txt}>
                      <rect x="346" y={58 + ri * 38} width="298" height="30" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                      <text x="358" y={77 + ri * 38} fontSize="9.3" fontWeight="700" fill="#7c271b">✕ {txt}</text>
                    </g>
                  ))}

                  <rect x="20" y="194" width="640" height="54" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="340" y="216" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">
                    Modern Rule: Never lock two remote systems — commit locally once, then relay asynchronously!
                  </text>
                  <text x="340" y="235" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    That is why senior engineers reach for the Transactional Outbox Pattern instead of 2PC.
                  </text>
                </>
              )}

              {/* STEP 3: DB OK / MSG FAIL (SILENT LOST EVENT) */}
              {idx === 2 && (
                <>
                  <path d="M 190 112 L 296 112 L 296 66 L 418 66" stroke="#244019" strokeWidth="2.6" fill="none" />
                  <path d="M 190 112 L 296 112 L 296 172 L 352 172" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 190 112 L 296 112 L 296 66 L 418 66" />
                  </circle>
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 190 112 L 296 112 L 296 172 L 352 172" />
                  </circle>

                  <rect x="22" y="54" width="168" height="118" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="106" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Order Service</text>
                  <text x="106" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">1. DB Commit OK ✓</text>
                  <text x="106" y="132" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">2. Pod Crashes ⚡</text>

                  <rect x="418" y="22" width="240" height="84" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="538" y="50" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Orders DB · SAVED ✓</text>
                  <text x="538" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">Order #42 = PAID ($120)</text>
                  <text x="538" y="88" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Customer charged &amp; sees Confirmed</text>

                  <rect x="348" y="144" width="60" height="52" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="378" y="168" textAnchor="middle" fontSize="13" fontWeight="900" fill="#a8402f">✕</text>
                  <text x="378" y="185" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7c271b">CRASH</text>

                  <rect x="418" y="128" width="240" height="84" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="5 4" />
                  <text x="538" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Kafka · NEVER SENT ✕</text>
                  <text x="538" y="176" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">0 events in order-created topic</text>
                  <text x="538" y="194" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Warehouse never ships the item!</text>

                  <rect x="92" y="224" width="496" height="28" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="340" y="242" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                    Result: SILENT LOST EVENT — DB says Paid, downstream services know nothing!
                  </text>
                </>
              )}

              {/* STEP 4: MSG OK / DB FAIL (PHANTOM EVENT) */}
              {idx === 3 && (
                <>
                  <path d="M 190 112 L 296 112 L 296 66 L 352 66" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
                  <path d="M 190 112 L 296 112 L 296 172 L 418 172" stroke="#b7852b" strokeWidth="2.6" fill="none" />
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 190 112 L 296 112 L 296 172 L 418 172" />
                  </circle>

                  <rect x="22" y="54" width="168" height="118" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="106" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Order Service</text>
                  <text x="106" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#6b4910">1. Kafka Send OK ✓</text>
                  <text x="106" y="132" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#a8402f">2. DB Rollback ✕</text>

                  <rect x="348" y="40" width="60" height="52" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="378" y="64" textAnchor="middle" fontSize="13" fontWeight="900" fill="#a8402f">✕</text>
                  <text x="378" y="81" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#7c271b">ROLLBACK</text>

                  <rect x="418" y="22" width="240" height="84" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="5 4" />
                  <text x="538" y="50" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Orders DB · NO ROW ✕</text>
                  <text x="538" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#a8402f">Constraint error / deadlock rollback</text>
                  <text x="538" y="88" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Order #42 does NOT exist in DB!</text>

                  <rect x="418" y="128" width="240" height="84" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="538" y="156" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#6b4910">Kafka · ALREADY SENT!</text>
                  <text x="538" y="176" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">OrderCreated (#42) is live</text>
                  <text x="538" y="194" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Warehouse ships a free laptop!</text>

                  <rect x="92" y="224" width="496" height="28" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="340" y="242" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                    Result: PHANTOM EVENT — You cannot un-publish a message once Kafka has it!
                  </text>
                </>
              )}

              {/* STEP 5: TRANSACTIONAL OUTBOX FIX */}
              {idx === 4 && (
                <>
                  <path d="M 184 118 L 246 118" stroke="#244019" strokeWidth="2.8" fill="none" />
                  <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 184 118 L 246 118" />
                  </circle>

                  <rect x="20" y="54" width="164" height="128" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="102" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Order Service</text>
                  <text x="102" y="112" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">No Kafka call here!</text>
                  <rect x="34" y="128" width="136" height="34" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="102" y="149" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">1 Local ACID TX ✓</text>

                  {/* Single Database box holding BOTH tables */}
                  <rect x="246" y="20" width="414" height="192" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="453" y="45" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    SAME PostgreSQL DB · BEGIN ... COMMIT (Atomic!)
                  </text>

                  <rect x="268" y="60" width="176" height="132" rx="12" fill="#fff" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="356" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">1. orders table</text>
                  <rect x="282" y="96" width="148" height="36" rx="8" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="356" y="112" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">id = 42 · $120</text>
                  <text x="356" y="125" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">status = PAID</text>
                  <text x="356" y="160" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Business state saved</text>

                  <text x="455" y="132" textAnchor="middle" fontSize="18" fontWeight="900" fill="#244019">+</text>

                  <rect x="466" y="60" width="176" height="132" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="554" y="84" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">2. outbox_events</text>
                  <rect x="480" y="96" width="148" height="36" rx="8" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="554" y="112" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">msg_id = 42</text>
                  <text x="554" y="125" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">OrderCreated JSON</text>
                  <text x="554" y="160" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#244019">Event intent saved</text>

                  <rect x="114" y="224" width="452" height="28" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="340" y="242" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">
                    All-or-Nothing: Either BOTH rows commit together, or NEITHER exists!
                  </text>
                </>
              )}

              {/* STEP 6: RELAY FLOW TO KAFKA & CONSUMER */}
              {idx === 5 && (
                <>
                  <path d="M 186 116 L 246 116" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <path d="M 382 116 L 444 116" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 556 116 L 604 116" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 186 116 L 246 116" />
                  </circle>
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 382 116 L 444 116" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.1s" path="M 556 116 L 604 116" />
                  </circle>

                  <rect x="18" y="42" width="168" height="148" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <image href="/icons/delivery/outbox-tray.jpg" x="72" y="50" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="102" y="128" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">DB + Outbox</text>
                  <text x="102" y="146" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">orders + outbox_events</text>
                  <text x="102" y="166" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Committed ✓</text>

                  <rect x="246" y="42" width="136" height="148" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <image href="/icons/delivery/cdc-stream.jpg" x="284" y="50" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="314" y="128" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Relay / CDC</text>
                  <text x="314" y="146" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Reads committed</text>
                  <text x="314" y="166" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Retries if down</text>

                  <rect x="444" y="42" width="112" height="148" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="500" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Kafka</text>
                  <text x="500" y="114" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">order-events</text>
                  <rect x="456" y="132" width="88" height="24" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="500" y="148" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">msg_id=42</text>

                  <rect x="604" y="42" width="62" height="148" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="635" y="102" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Ship</text>
                  <text x="635" y="120" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">Dedup</text>
                  <text x="635" y="142" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">1x ✓</text>

                  <rect x="92" y="212" width="496" height="32" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Zero lost events + Zero phantom events — even if Kafka or the app restarts!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Dual-write and outbox steps">
                {DUAL_WRITE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Dual-write bug</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />1 local ACID TX</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Relay / CDC</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Kafka broker</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {DUAL_WRITE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CDC PIPELINE & IDEMPOTENT CONSUMER (moments: 7)
 * ========================================================================== */

const CDC_STEPS = [
  {
    pill: "1 · What & Why",
    state: "End-to-end pipeline",
    tone: "info" as const,
    note: "Getting a row from outbox_events to your downstream consumer safely requires two halves: (1) reliably relaying DB (Database) commits to the Broker via Polling or CDC (Change Data Capture), and (2) deduplicating retries on the Consumer side.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Same ACID TX",
    state: "Write + WAL append",
    tone: "ok" as const,
    note: "Inside one ACID (Atomicity, Consistency, Isolation, Durability) transaction, PostgreSQL writes both orders (#42) and outbox_events (msg_id=42). Under the hood, the DB (Database) appends every committed change sequentially into its WAL (Write-Ahead Log).",
    anchor: { x: 96, y: 20 },
  },
  {
    pill: "3 · Polling",
    state: "SELECT every 500 ms",
    tone: "warn" as const,
    note: "Relay Option A — Polling Publisher: A cron worker queries SELECT * FROM outbox_events WHERE sent = false every ~500 ms (milliseconds), sends to Kafka, and marks sent = true. Super easy to build on day one, but adds extra DB (Database) read load and polling latency.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "4 · WAL Tail",
    state: "Zero SELECT queries",
    tone: "db" as const,
    note: "Relay Option B — Transaction Log Tailing: Instead of querying tables, read the DB (Database) WAL (Write-Ahead Log) sequentially! Zero extra SELECT load on your primary database, strict commit order preserved, and ~10 ms (milliseconds) lag.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "5 · Debezium",
    state: "CDC to Kafka",
    tone: "info" as const,
    note: "Debezium is the standard open-source CDC (Change Data Capture) engine that tails PostgreSQL WAL (Write-Ahead Log) or MySQL binlog and streams each outbox_events insert straight to Kafka topics in milliseconds with At-Least-Once reliability.",
    anchor: { x: 400, y: 20 },
  },
  {
    pill: "6 · Idempotent",
    state: "Retry sends dup #42",
    tone: "warn" as const,
    note: "Because CDC (Change Data Capture) and Kafka guarantee At-Least-Once delivery, a broker timeout or consumer restart WILL deliver msg_id=42 a second time! Your Consumer must be Idempotent: processing msg_id=42 twice produces the exact same state as processing it once.",
    anchor: { x: 568, y: 20 },
  },
  {
    pill: "7 · Dedup Table",
    state: "UNIQUE(msg_id) ✓",
    tone: "ok" as const,
    note: "How to make any Consumer Idempotent: Insert msg_id=42 into a processed_events table (with a UNIQUE constraint on msg_id) inside the SAME local ACID (Atomicity, Consistency, Isolation, Durability) transaction as the business update. First copy commits; duplicate msg_id=42 hits conflict and is safely skipped!",
    anchor: { x: 568, y: 248 },
  },
];

export function DeliveryCdcScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CDC_STEPS.length - 1);
  const step = CDC_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const highlightDb = idx === 0 || idx === 1;
  const highlightWal = idx === 0 || idx === 2 || idx === 3 || idx === 4;
  const highlightBroker = idx === 0 || idx === 4 || idx === 5;
  const highlightConsumer = idx === 0 || idx === 5 || idx === 6;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Trace a single event (msg_id=42) from Orders + Outbox → WAL (Write-Ahead Log) → CDC (Change Data Capture) Relay → Broker → Consumer with a processed_events deduplication table.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Outbox → WAL → Debezium CDC → Dedup Consumer</span>
            <span className={s.stageBadge} data-tone={step.tone === "ok" ? "server" : step.tone === "info" ? "client" : step.tone}>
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
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="CDC pipeline from Orders and Outbox through WAL and Debezium Relay to Broker and Idempotent Consumer with processed_events table">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE nodes */}
              <path d="M 164 104 L 194 104" stroke={highlightDb || highlightWal ? "#4f3285" : "#d6cfc4"} strokeWidth="2.4" fill="none" />
              <path d="M 318 104 L 348 104" stroke={highlightWal || highlightBroker ? "#1e3568" : "#d6cfc4"} strokeWidth="2.4" fill="none" />
              <path d="M 452 104 L 482 104" stroke={highlightBroker || highlightConsumer ? "#244019" : "#d6cfc4"} strokeWidth="2.4" fill="none" />
              {idx >= 5 && (
                <path d="M 452 126 L 482 126" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
              )}

              {/* Animated packets */}
              {(idx === 0 || idx === 1 || idx === 3 || idx === 4) && (
                <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 164 104 L 194 104" />
                </circle>
              )}
              {(idx === 0 || idx === 2 || idx === 3 || idx === 4) && (
                <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 318 104 L 348 104" />
                </circle>
              )}
              {(idx === 0 || idx === 4 || idx === 5 || idx === 6) && (
                <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-1.0s" path="M 452 104 L 482 104" />
                </circle>
              )}
              {idx >= 5 && (
                <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 452 126 L 482 126" />
                </circle>
              )}

              {/* Stage 1: Orders + Outbox DB */}
              <g opacity={highlightDb ? 1 : 0.48}>
                <rect x="16" y="24" width="148" height="162" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.7"} />
                <text x="90" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Orders + Outbox</text>
                <rect x="28" y="58" width="124" height="34" rx="8" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                <text x="90" y="73" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">orders (#42)</text>
                <text x="90" y="85" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#4f3285">status = PAID</text>
                <rect x="28" y="100" width="124" height="36" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                <text x="90" y="116" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">outbox_events</text>
                <text x="90" y="129" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">msg_id = 42 ✓</text>
                <text x="90" y="156" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">1 ACID Commit</text>
                <text x="90" y="172" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#5b534a">Appends to WAL</text>
              </g>

              {/* Stage 2: WAL / Relay (Polling vs CDC) */}
              <g opacity={highlightWal ? 1 : 0.48}>
                <rect
                  x="194"
                  y="24"
                  width="124"
                  height="162"
                  rx="14"
                  fill={idx === 2 ? "#fff3d6" : "#dfebf9"}
                  stroke={idx === 2 ? "#b7852b" : idx === 3 || idx === 4 ? "#1e3568" : "#2a2622"}
                  strokeWidth={idx === 2 || idx === 3 || idx === 4 ? "2.3" : "1.7"}
                />
                <text x="256" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#1e3568"}>
                  {idx === 2 ? "Polling Relay" : "WAL + CDC"}
                </text>
                <image href="/icons/delivery/cdc-stream.jpg" x="229" y="54" width="54" height="54" style={{ mixBlendMode: "multiply" }} />
                <rect x="204" y="116" width="104" height="34" rx="8" fill="#fff" stroke={idx === 2 ? "#b7852b" : "#1e3568"} strokeWidth="1.2" />
                <text x="256" y="131" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#1e3568"}>
                  {idx === 2 ? "SELECT * (500ms)" : idx === 4 ? "Debezium CDC" : "Tail WAL (~10ms)"}
                </text>
                <text x="256" y="143" textAnchor="middle" fontSize="8.1" fontWeight="700" fill="#5b534a">
                  {idx === 2 ? "Extra DB load" : "Zero SELECT load"}
                </text>
                <text x="256" y="172" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={idx === 2 ? "#6b4910" : "#1e3568"}>
                  {idx === 2 ? "Simple start" : "Ordered stream ✓"}
                </text>
              </g>

              {/* Stage 3: Message Broker */}
              <g opacity={highlightBroker ? 1 : 0.48}>
                <rect x="348" y="24" width="104" height="162" rx="14" fill="#fff3d6" stroke={idx === 4 || idx === 5 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 4 || idx === 5 ? "2.2" : "1.7"} />
                <text x="400" y="48" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Broker</text>
                <text x="400" y="64" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Apache Kafka</text>
                <rect x="358" y="76" width="84" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                <text x="400" y="92" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">msg_id=42</text>
                {idx >= 5 && (
                  <>
                    <rect x="358" y="108" width="84" height="24" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" strokeDasharray="3 2" />
                    <text x="400" y="124" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#a8402f">dup #42 ↻</text>
                  </>
                )}
                <text x="400" y="160" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#6b4910">At-Least-Once</text>
                <text x="400" y="174" textAnchor="middle" fontSize="8.1" fontWeight="700" fill="#5b534a">Retries on timeout</text>
              </g>

              {/* Stage 4: Consumer + processed_events Dedup Table */}
              <g opacity={highlightConsumer ? 1 : 0.48}>
                <rect x="482" y="24" width="182" height="162" rx="14" fill="#e2f2d7" stroke={idx === 5 || idx === 6 ? "#244019" : "#2a2622"} strokeWidth={idx === 5 || idx === 6 ? "2.3" : "1.7"} />
                <text x="573" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Consumer + Dedup</text>
                <rect x="494" y="56" width="158" height="62" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                <text x="573" y="72" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">processed_events (UNIQUE)</text>
                <rect x="502" y="79" width="142" height="16" rx="5" fill="#e2f2d7" />
                <text x="573" y="90" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">1st msg_id=42 → INSERT ✓</text>
                <rect x="502" y="98" width="142" height="16" rx="5" fill={idx >= 5 ? "#fce0dc" : "#fbfaf7"} />
                <text x="573" y="109" textAnchor="middle" fontSize="8.4" fontWeight="800" fill={idx >= 5 ? "#a8402f" : "#6f665c"}>
                  {idx >= 5 ? "2nd msg_id=42 → SKIP ✕" : "dup check ready"}
                </text>
                <rect x="494" y="126" width="158" height="48" rx="9" fill="#f5fbf0" stroke="#9ec57f" strokeWidth="1.2" />
                <text x="573" y="146" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Business Write + Dedup</text>
                <text x="573" y="162" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">in 1 Local ACID TX ✓</text>
              </g>

              {/* Bottom summary banner */}
              <rect x="16" y="202" width="648" height="46" rx="13" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
              <text x="340" y="222" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                {idx === 2
                  ? "Polling Publisher: Simple SQL query every 500 ms, fine for low volume — watch DB read load at scale."
                  : idx === 3 || idx === 4
                    ? "WAL Tailing + Debezium CDC: Reads the sequential Write-Ahead Log (~10 ms) with zero SELECT load!"
                    : idx >= 5
                      ? "Effectively-Once Formula = At-Least-Once Relay + Idempotent Consumer (UNIQUE msg_id in processed_events) ✓"
                      : "Full Pipeline: Outbox commits atomically → WAL/CDC streams reliably → Dedup table rejects duplicates."}
              </text>
              <text x="340" y="239" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                {idx >= 5
                  ? "Even if msg_id=42 arrives 3 times, the customer is charged & shipped strictly ONCE."
                  : "Every stage uses durable storage so no crash can silently drop an order."}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="CDC and idempotency steps">
                {CDC_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />DB + Outbox</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />WAL / Debezium CDC</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Kafka retry</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Dedup table</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CDC_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 4 PRODUCTION DELIVERY PATTERNS (moments: 4)
 * ========================================================================== */

const PATTERN_STEPS = [
  {
    pill: "1/4 · Outbox + Polling",
    title: "1/4 · Outbox + Polling",
    badge: "Simplest Start",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    textCol: "#6b4910",
    strip: "Spotlight 1/4: Outbox + Polling — easiest to ship in 1 day with plain SQL; great under ~500 events/sec.",
    lines: [
      "Worker runs SELECT ... WHERE sent=false",
      "Zero extra infra (no Debezium cluster)",
      "Trade-off: ~500 ms lag + DB read load",
    ],
    note: "Outbox + Polling is the fastest production fix for dual-writes: write to outbox_events in the same ACID (Atomicity, Consistency, Isolation, Durability) transaction, and let a background worker poll unsent rows every 500 ms (milliseconds). Upgrade to CDC (Change Data Capture) only when polling load or latency hurts.",
    anchor: { x: 174, y: 46 },
  },
  {
    pill: "2/4 · Outbox + CDC",
    title: "2/4 · Outbox + CDC",
    badge: "High Scale",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    textCol: "#1e3568",
    strip: "Spotlight 2/4: Outbox + CDC (Debezium) — tails the WAL in ~10 ms with zero SELECT load on your DB.",
    lines: [
      "Debezium tails PostgreSQL WAL / MySQL binlog",
      "~10 ms lag + strict commit ordering",
      "Trade-off: Run Kafka Connect + Debezium",
    ],
    note: "Outbox + CDC (Change Data Capture) with Debezium is the gold standard at high throughput: zero polling queries hit your primary DB (Database), events stream in ~10 ms (milliseconds), and commit order is preserved automatically.",
    anchor: { x: 506, y: 46 },
  },
  {
    pill: "3/4 · Kafka TX",
    title: "3/4 · Kafka TX",
    badge: "Stream-to-Stream",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    textCol: "#4f3285",
    strip: "Spotlight 3/4: Kafka Transactions (EOS) — atomic consume-transform-produce ONLY inside Kafka itself.",
    lines: [
      "Atomic read Topic A → write Topic B",
      "Uses idempotent producer + TX coordinator",
      "Trap: Does NOT cover external SQL DBs!",
    ],
    note: "Kafka Transactions give true EOS (Exactly-Once Semantics) for Kafka-to-Kafka stream pipelines (like Kafka Streams or Flink). Senior interview nuance: Kafka TX only spans Kafka topics — the moment you touch an external DB (Database) or payment API, you still need Outbox + Idempotency!",
    anchor: { x: 174, y: 266 },
  },
  {
    pill: "4/4 · Idempotency Keys",
    title: "4/4 · Idempotency Keys",
    badge: "API + Consumer",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    textCol: "#244019",
    strip: "Spotlight 4/4: Idempotency Keys — client sends UUID key; server caches first outcome so retries never double-charge.",
    lines: [
      "Header: Idempotency-Key: uuid-v4",
      "UNIQUE key in DB returns saved receipt",
      "Works across HTTP retries & queue retries",
    ],
    note: "Idempotency Keys (made famous by Stripe) protect both HTTP APIs and queue consumers: the client generates a unique UUID (Universally Unique Identifier) per intent, and the server stores the key + response in a UNIQUE column so retrying on a timeout returns the original receipt instead of charging twice.",
    anchor: { x: 506, y: 266 },
  },
];

export function DeliveryPatternsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const positions = [
    { x: 18, y: 50 },
    { x: 350, y: 50 },
    { x: 18, y: 162 },
    { x: 350, y: 162 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the 4 real-world delivery patterns side-by-side — Outbox + Polling, Outbox + CDC (Change Data Capture), Kafka Transactions, and Idempotency Keys — and know the exact boundary of each.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Production Delivery Patterns Compared</span>
            <span className={s.stageBadge} data-tone={step.tone === "ok" ? "server" : step.tone === "info" ? "client" : step.tone}>
              {step.badge}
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
            <svg className={s.svg} viewBox="0 0 680 274" role="img" aria-label="2 by 2 spotlight grid comparing Outbox plus Polling, Outbox plus CDC, Kafka Transactions, and Idempotency Keys">
              {/* Top/bottom outer-rim anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* 1-line synced top strip */}
              <rect x="18" y="10" width="644" height="28" rx="11" fill={step.fill} stroke={step.stroke} strokeWidth="1.5" />
              <text x="340" y="28" textAnchor="middle" fontSize="9.8" fontWeight="800" fill={step.textCol}>
                {step.strip}
              </text>

              {/* 2x2 Spotlight Grid */}
              {PATTERN_STEPS.map((card, ci) => {
                const pos = positions[ci];
                const active = idx === ci;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.42}
                    style={{ cursor: "pointer", transition: "opacity 150ms ease" }}
                    onClick={() => pick(ci)}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width="312"
                      height="100"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.5"}
                    />
                    <text x={pos.x + 14} y={pos.y + 24} fontSize="11.6" fontWeight="800" fill={card.textCol}>
                      {card.title}
                    </text>
                    <rect x={pos.x + 210} y={pos.y + 10} width="90" height="20" rx="10" fill="#fff" stroke={card.stroke} strokeWidth="1.2" />
                    <text x={pos.x + 255} y={pos.y + 23} textAnchor="middle" fontSize="8.6" fontWeight="800" fill={card.textCol}>
                      {card.badge}
                    </text>
                    {card.lines.map((line, li) => (
                      <text key={line} x={pos.x + 14} y={pos.y + 46 + li * 18} fontSize="9.5" fontWeight="700" fill="#2a2622">
                        • {line}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Delivery patterns">
                {PATTERN_STEPS.map((st, i) => (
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
            {PATTERN_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.title}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.badge}</span>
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
 * 5. STEP 5 — CHOOSE THE RIGHT DELIVERY PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "payment",
    title: "1 · Payment Charge",
    signal: "Charging a user credit card — zero lost charges AND zero double charges allowed",
    winner: "outbox-dedup" as const,
    winnerTone: "server" as const,
    winnerLabel: "Outbox + Dedup",
    winnerTools: "Outbox + CDC + Idempotency Key",
    why: "Money requires Effectively-Once processing: commit the ledger row + outbox_events row in one ACID (Atomicity, Consistency, Isolation, Durability) transaction, relay via CDC (Change Data Capture), and enforce a UNIQUE Idempotency Key on the payment gateway.",
    switchLater: "Start with Outbox + Polling under ~500 payments/sec; switch the relay to Debezium WAL (Write-Ahead Log) tailing once polling load or 500 ms lag matters.",
    atMostNote: "Dangerous: lost charges = lost revenue!",
    outboxNote: "Winner! Zero lost or double charges ✓",
    kafkaTxNote: "Does not span Stripe API or SQL DB",
  },
  {
    id: "analytics",
    title: "2 · Analytics Metrics",
    signal: "Millions of page-view & CPU ticks/sec — losing 0.1% is totally fine",
    winner: "at-most" as const,
    winnerTone: "warn" as const,
    winnerLabel: "At-Most-Once",
    winnerTools: "Fire-and-Forget · UDP / Async Batch",
    why: "Dashboards and click heatmaps care about high throughput and tiny latency (~1–3 ms / milliseconds), not 100% perfection on every single metric sample. Skipping retries and dedup tables saves huge CPU and storage cost.",
    switchLater: "Switch to At-Least-Once + Outbox only if these events start feeding customer billing or ad-revenue invoices.",
    atMostNote: "Winner! Fastest path, zero dedup cost ✓",
    outboxNote: "Overkill: slows down telemetry firehose",
    kafkaTxNote: "Unnecessary TX overhead for metrics",
  },
  {
    id: "order",
    title: "3 · Order Confirmation",
    signal: "E-commerce order saved in SQL DB → must trigger shipping & email reliably",
    winner: "outbox-dedup" as const,
    winnerTone: "server" as const,
    winnerLabel: "Outbox + CDC",
    winnerTools: "Orders + Outbox → Debezium → Dedup",
    why: "Classic dual-write trap! Writing orders + outbox_events in one DB (Database) transaction guarantees zero lost shipments and zero phantom packages, while processed_events stops duplicate emails.",
    switchLater: "Begin with simple Polling every 500 ms (milliseconds) for a small store; move to Debezium CDC (Change Data Capture) as order volume scales.",
    atMostNote: "Broken: paid orders vanish silently!",
    outboxNote: "Winner! Atomic DB + reliable ship ✓",
    kafkaTxNote: "Cannot wrap PostgreSQL + Kafka TX",
  },
  {
    id: "bank-stream",
    title: "4 · Bank Stream",
    signal: "Fraud & balance aggregation staying 100% inside Kafka topics (Topic A → Topic B)",
    winner: "kafka-tx" as const,
    winnerTone: "db" as const,
    winnerLabel: "Kafka TX (EOS)",
    winnerTools: "Kafka Streams · isolation.level=read_committed",
    why: "When both input and output live inside the same Kafka cluster, Kafka Transactions give native EOS (Exactly-Once Semantics) across read → aggregate → write without maintaining a separate SQL outbox table.",
    switchLater: "The moment this pipeline writes out to an external SQL database or third-party REST API, add an Idempotent Consumer dedup table at the sink.",
    atMostNote: "Unacceptable: drops fraud alerts!",
    outboxNote: "Not needed when no SQL DB is involved",
    kafkaTxNote: "Winner! Native Kafka-to-Kafka EOS ✓",
  },
] as const;

export function DeliveryChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "at-most",
      label: "At-Most-Once (Fire & Forget)",
      y: 18,
      note: c.atMostNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "at-most",
      icon: "badge" as const,
    },
    {
      key: "outbox-dedup",
      label: "Outbox + CDC + Dedup Table",
      y: 74,
      note: c.outboxNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "outbox-dedup",
      icon: "outbox" as const,
    },
    {
      key: "kafka-tx",
      label: "Kafka TX (Stream-to-Stream EOS)",
      y: 130,
      note: c.kafkaTxNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "kafka-tx",
      icon: "cdc" as const,
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[1];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic system design workloads to At-Most-Once, Outbox + CDC (Change Data Capture) + Dedup, or Kafka TX (Transactions) in 5 seconds.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing delivery architectures for ${c.title}`}>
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

          {/* Right comparison lanes — clean clearance before PICK ✓ at x=598 */}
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
              {lane.icon === "badge" ? (
                <g>
                  <rect x="320" y={lane.y + 8} width="32" height="32" rx="8" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="336" y={lane.y + 28} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6b4910">0|1</text>
                </g>
              ) : (
                <image
                  href={lane.icon === "outbox" ? "/icons/delivery/outbox-tray.jpg" : "/icons/delivery/cdc-stream.jpg"}
                  x="318"
                  y={lane.y + 6}
                  width="36"
                  height="36"
                  style={{ mixBlendMode: "multiply" }}
                />
              )}
              <text x="362" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="362" y={lane.y + 37} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Order Service + DB Hub: Never dual-write to a DB (Database) and Kafka in one request. Commit business data + outbox_events in 1 local ACID (Atomicity, Consistency, Isolation, Durability) transaction, relay via Debezium CDC (Change Data Capture) from the WAL (Write-Ahead Log), and deduplicate retries in processed_events for Effectively-Once delivery.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Dual-Write",
    say: "Point at Branch 1 (Transactional Outbox): Calling DB + Kafka separately fails both ways — crashing after DB commit creates a silent lost event, while sending to Kafka before a DB rollback creates a phantom event. Writing both rows into one local ACID transaction makes them atomic!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · EOS Myth",
    say: "Point at Branch 3 (Idempotent Consumer): True network-level Exactly-Once across a DB and a Broker does not exist (Two Generals Problem). Instead, senior engineers build Effectively-Once = At-Least-Once delivery + an Idempotent Consumer. Even Kafka EOS only covers Kafka-to-Kafka streams.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · Poll vs CDC",
    say: "Point at Branch 2 (WAL & CDC Relay): Start with Polling (SELECT unsent rows every 500 ms) for simplicity on small services; switch to Debezium CDC (Change Data Capture) tailing the PostgreSQL WAL (Write-Ahead Log) for ~10 ms latency, commit order, and zero SELECT load on your DB.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Idempotency",
    say: "Point at Branch 3 wire (Dedup Table): Give every event a unique msg_id. In the Consumer, insert msg_id into a processed_events table (UNIQUE constraint) inside the SAME local ACID transaction as the business update — duplicates hit a unique conflict and are safely skipped!",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why can't I just write to DB and publish to Kafka?",
    a: "A crash in between causes either a silent lost event (DB committed, Kafka missed) or a phantom event (Kafka sent, DB rolled back).",
  },
  {
    tab: 2,
    q: "Q2 · Does Kafka give me end-to-end Exactly-Once?",
    a: "No! Kafka TX (Transactions) only covers Kafka-to-Kafka streams. Across an external DB or API, use Outbox + Idempotent Consumer.",
  },
  {
    tab: 3,
    q: "Q3 · Polling Publisher vs Debezium CDC — which to pick?",
    a: "Polling is simpler for low volume (~500 ms lag); Debezium CDC (Change Data Capture) tails the WAL (Write-Ahead Log) in ~10 ms with zero SELECT load.",
  },
  {
    tab: 4,
    q: "Q4 · How do you prevent double-charging on retries?",
    a: "Insert the unique msg_id or Idempotency Key into a processed_events table in the same local ACID transaction as the charge.",
  },
] as const;

const PITCH_30S =
  "Across a DB (Database) and a Message Broker like Kafka, writing to both in one request creates the Dual-Write Problem: a crash after the DB commit drops the event silently, and publishing before a DB rollback emits a phantom event. Instead of brittle 2PC (Two-Phase Commit), I use the Transactional Outbox Pattern — writing the business row and an outbox_events row in ONE local ACID (Atomicity, Consistency, Isolation, Durability) transaction. A relay then publishes committed rows with At-Least-Once delivery: simple Polling for low volume, or Debezium CDC (Change Data Capture) tailing the WAL (Write-Ahead Log) for ~10 ms latency and zero SELECT load. Finally, because At-Least-Once will send duplicates on timeouts, every Consumer records msg_id in a UNIQUE processed_events table inside its local transaction — giving Effectively-Once semantics end to end.";

const MEMORY_PILLS = [
  "Dual-Write = Lost OR Phantom Events",
  "Outbox = 1 Local ACID TX (No 2PC)",
  "Polling (500ms) vs Debezium WAL (~10ms)",
  "Effectively-Once = At-Least-Once + Dedup",
  "Kafka EOS = Kafka-to-Kafka Only",
  "UNIQUE(msg_id) in processed_events",
];

export function DeliveryInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showOutbox = idx === 0 || idx === 1;
  const showCdc = idx === 0 || idx === 3;
  const showIdemp = idx === 0 || idx === 2 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Order Service + DB (Database) to Transactional Outbox, WAL (Write-Ahead Log) &amp; CDC (Change Data Capture) Relay, and Idempotent Consumer with processed_events.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Order Service and DB to Transactional Outbox, WAL and CDC Relay, and Idempotent Consumer">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Order Service + DB Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/delivery/outbox-tray.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Order Service + DB</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">1 Local ACID TX</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showOutbox ? "#4f3285" : "#d6cfc4"} strokeWidth={showOutbox ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showCdc ? "#1e3568" : "#d6cfc4"} strokeWidth={showCdc ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showIdemp ? "#244019" : "#d6cfc4"}
            strokeWidth={showIdemp ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE pills */}
          {showOutbox && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showCdc && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showIdemp && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Dedup pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="150" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="271" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">
                UNIQUE(msg_id=42) ✓
              </text>
            </g>
          )}

          {/* Branch 1: Transactional Outbox */}
          <g opacity={showOutbox ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/delivery/outbox-tray.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · Transactional Outbox</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">orders + outbox in 1 ACID TX (No Dual-Write)</text>
          </g>

          {/* Branch 2: WAL & CDC Relay */}
          <g opacity={showCdc ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 3 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/delivery/cdc-stream.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#1e3568">2 · WAL &amp; CDC Relay</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Polling (500ms) vs Debezium WAL (~10ms)</text>
          </g>

          {/* Branch 3: Idempotent Consumer */}
          <g opacity={showIdemp ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <rect x="366" y="194" width="44" height="40" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.5" />
            <text x="388" y="218" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#244019">1x ✓</text>
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#244019">3 · Idempotent Consumer</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">At-Least-Once + Dedup = Effectively-Once</text>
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
          <small>Step 1 · Spot Dual-Write</small>
          <span>Call out lost &amp; phantom events whenever code writes to DB + Kafka separately.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Outbox + CDC</small>
          <span>Commit orders + outbox_events in 1 ACID TX, then tail the WAL with Debezium.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Deduplicate</small>
          <span>Record UNIQUE msg_id in processed_events to achieve Effectively-Once delivery.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;True network-level exactly-once across a DB (Database) and a Broker does not exist. I pair the Transactional Outbox with Debezium CDC (Change Data Capture) for At-Least-Once delivery and a UNIQUE processed_events table for Effectively-Once processing.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will just turn on Kafka Exactly-Once Semantics and wrap our PostgreSQL write and Kafka publish in a distributed 2PC transaction.&rdquo;
        </div>
      </div>
    </div>
  );
}
