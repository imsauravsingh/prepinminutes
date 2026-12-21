"use client";

/*
 * Bespoke interactive visual scenes for Event-Driven Architecture & Pub/Sub Brokers:
 *   - PubSubShapesScene: 3 broker shapes (Work Queue, Pub/Sub Topic, Retained Log)
 *   - PubSubFanoutScene: 6-step fan-out lane board showing Email, Inventory (goes down!), and Analytics acking independently
 *   - PubSubRisksScene:  3 interactive Problem vs Fix comparisons (Duplicates, Ordering, Schema)
 *
 * Pure white stage, PrepInMinutes pastel palette (#2a2622 outlines, hard shadows), paused by default.
 */
import { useState } from "react";
import s from "./PubSubScene.module.css";

const SHAPES = [
  {
    id: "queue",
    title: "Work Queue",
    meta: "1 message → 1 worker finishes it",
    heading: "Work Queue — At a glance",
    tag: "1 Message → 1 Worker",
    pointers: [
      { label: "Who Gets It", text: "Exactly ONE worker from the pool grabs each job." },
      { label: "After Finishing", text: "Job is deleted/acked so nobody runs it twice." },
      { label: "Common Tools", text: "Amazon SQS, RabbitMQ, Celery, BullMQ." },
      { label: "Best Fit For", text: "Image resizing, PDF invoices, email sending jobs." },
    ],
    pro: "Spreads heavy background jobs evenly and absorbs traffic spikes.",
    con: "Once finished, no other service can see or replay that message.",
  },
  {
    id: "pubsub",
    title: "Pub/Sub Topic",
    meta: "1 fact → every subscriber gets a copy",
    heading: "Pub/Sub Topic — At a glance",
    tag: "1 Fact → Many Copies",
    pointers: [
      { label: "Who Gets It", text: "EVERY subscribed service gets its own copy." },
      { label: "Producer Coupling", text: "Sender knows only the topic — never the listeners." },
      { label: "Common Tools", text: "Amazon SNS, Google Pub/Sub, Redis Pub/Sub, NATS." },
      { label: "Best Fit For", text: "Fan-out events like OrderPlaced → Email + Stock + Stats." },
    ],
    pro: "Add a brand-new subscriber next month without changing the sender.",
    con: "Plain pub/sub drops messages after delivery — no history replay.",
  },
  {
    id: "log",
    title: "Retained Log",
    meta: "Saved tape → new readers replay history",
    heading: "Retained Log — At a glance",
    tag: "Saved & Replayable",
    pointers: [
      { label: "How It Stores", text: "Append-only numbered tape (#0, #1, #2…) kept on disk." },
      { label: "Reader Progress", text: "Each service keeps its own bookmark (offset)." },
      { label: "Common Tools", text: "Apache Kafka, Redpanda, Amazon Kinesis, Pulsar." },
      { label: "Best Fit For", text: "Audit trails, analytics pipelines, rebuilding new DBs." },
    ],
    pro: "New services can start at #0 and replay months of history safely.",
    con: "Uses more disk storage and needs careful schema compatibility.",
  },
] as const;

export function PubSubShapesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHAPES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a delivery pattern">
          {SHAPES.map((sh, i) => (
            <button key={sh.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {i + 1}. {sh.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a shape or press Next</span>
      </div>

      <div className={s.grid3}>
        {/* 1. Work Queue */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 0}
          data-point-now={idx === 0 ? "" : undefined}
          data-point-under={idx === 0 ? "" : undefined}
          onClick={() => pick(0)}
        >
          <div className={s.shapeHead}>
            <b>Work Queue</b>
            <span className={s.shapeBadge}>1 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 170" role="img" aria-label="Work queue sends job 77 to exactly one worker">
            <rect x="65" y="12" width="80" height="30" rx="8" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="31" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3568">Upload app</text>
            <line x1="105" y1="42" x2="105" y2="62" stroke="#2a2622" strokeWidth="2" />
            {/* Queue boxes */}
            <rect x="44" y="62" width="122" height="28" rx="8" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <rect x="52" y="68" width="30" height="16" rx="4" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.2" />
            <text x="67" y="79" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6b4910">#79</text>
            <rect x="88" y="68" width="30" height="16" rx="4" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.2" />
            <text x="103" y="79" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6b4910">#78</text>
            <rect x="124" y="68" width="34" height="16" rx="4" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.4" />
            <text x="141" y="79" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">#77</text>
            {/* Arrows to workers */}
            <path d="M105 90 L42 118" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="3 3" />
            <path d="M105 90 L105 118" stroke="#3d6b26" strokeWidth="2.4" />
            <path d="M105 90 L168 118" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="3 3" />
            {/* Workers */}
            <rect x="14" y="118" width="56" height="32" rx="8" fill="#f7f5f0" stroke="#cdbfab" strokeWidth="1.5" />
            <text x="42" y="138" textAnchor="middle" fontSize="9.5" fill="#8b8176">Worker A</text>
            <rect x="77" y="118" width="56" height="32" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="133" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">Worker B</text>
            <text x="105" y="145" textAnchor="middle" fontSize="8" fontWeight="700" fill="#3d6b26">gets #77</text>
            <rect x="140" y="118" width="56" height="32" rx="8" fill="#f7f5f0" stroke="#cdbfab" strokeWidth="1.5" />
            <text x="168" y="138" textAnchor="middle" fontSize="9.5" fill="#8b8176">Worker C</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[0].meta}</span>
        </button>

        {/* 2. Pub/Sub Topic */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 1}
          data-point-now={idx === 1 ? "" : undefined}
          data-point-under={idx === 1 ? "" : undefined}
          onClick={() => pick(1)}
        >
          <div className={s.shapeHead}>
            <b>Pub/Sub</b>
            <span className={s.shapeBadge}>2 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 170" role="img" aria-label="Pub/Sub topic fans out one OrderPlaced event to all three subscribers">
            <rect x="60" y="12" width="90" height="30" rx="8" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="31" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3568">Order svc</text>
            <line x1="105" y1="42" x2="105" y2="62" stroke="#2a2622" strokeWidth="2" />
            {/* Topic */}
            <rect x="44" y="62" width="122" height="28" rx="14" fill="#fee6cc" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="80" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">OrderPlaced topic</text>
            {/* 3 solid fan-out lines */}
            <path d="M105 90 L42 118" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M105 90 L105 118" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M105 90 L168 118" stroke="#3d6b26" strokeWidth="2.2" />
            {/* 3 subscribers each get a copy */}
            {[
              { x: 14, label: "Email" },
              { x: 77, label: "Stock" },
              { x: 140, label: "Stats" },
            ].map((sub) => (
              <g key={sub.label}>
                <rect x={sub.x} y="118" width="56" height="34" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
                <text x={sub.x + 28} y="133" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">{sub.label}</text>
                <text x={sub.x + 28} y="145" textAnchor="middle" fontSize="8" fontWeight="700" fill="#3d6b26">copy ✓</text>
              </g>
            ))}
          </svg>
          <span className={s.shapeMeta}>{SHAPES[1].meta}</span>
        </button>

        {/* 3. Retained Log */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 2}
          data-point-now={idx === 2 ? "" : undefined}
          data-point-under={idx === 2 ? "" : undefined}
          onClick={() => pick(2)}
        >
          <div className={s.shapeHead}>
            <b>Retained Log</b>
            <span className={s.shapeBadge}>3 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 170" role="img" aria-label="Retained append-only log with offset pointers so new readers can replay">
            <rect x="60" y="12" width="90" height="30" rx="8" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="31" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3568">Order svc</text>
            <line x1="150" y1="27" x2="182" y2="62" stroke="#2a2622" strokeWidth="1.8" strokeDasharray="3 2" />
            {/* Append-only numbered log */}
            <rect x="16" y="62" width="178" height="34" rx="8" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            {[0, 1, 2, 3, 4].map((o) => (
              <g key={o}>
                <rect x={22 + o * 34} y="68" width="30" height="22" rx="4" fill={o === 4 ? "#cfe5b8" : "#d9cbef"} stroke="#2a2622" strokeWidth="1.4" />
                <text x={37 + o * 34} y="82" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">#{o}</text>
              </g>
            ))}
            {/* Independent read cursors */}
            <path d="M37 118 L37 98" stroke="#5b3b96" strokeWidth="2.2" />
            <rect x="14" y="118" width="76" height="34" rx="8" fill="#fde9ef" stroke="#2a2622" strokeWidth="2" />
            <text x="52" y="133" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">New Audit</text>
            <text x="52" y="145" textAnchor="middle" fontSize="8" fill="#7c271b">replays #0…</text>

            <path d="M173 118 L173 98" stroke="#3d6b26" strokeWidth="2.2" />
            <rect x="120" y="118" width="76" height="34" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="158" y="133" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Email</text>
            <text x="158" y="145" textAnchor="middle" fontSize="8" fill="#3d6b26">reads live #4</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[2].meta}</span>
        </button>
      </div>

      {/* Dynamic pointer summary below the 3 cards (clear gap above for the bottom-routed connector!) */}
      <div className={s.detailCard} role="region" aria-label={SHAPES[idx].heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{SHAPES[idx].heading}</span>
          <span className={s.detailPill} data-tone={SHAPES[idx].id}>
            {SHAPES[idx].tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {SHAPES[idx].pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {SHAPES[idx].pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {SHAPES[idx].con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. FAN-OUT & INDEPENDENT LAG (6 steps) ---------- */

const FANOUT_STEPS = [
  {
    label: "1 · Publish",
    order: "Published OrderPlaced (5 ms)",
    email: { state: "idle" as const, dots: [], badge: "waiting", tone: undefined },
    inv: { state: "idle" as const, dots: [], badge: "waiting", tone: undefined },
    ana: { state: "idle" as const, dots: [], badge: "waiting", tone: undefined },
    producerMs: "5 ms",
    backlog: "0 events",
    consistency: "Just sent",
    risk: "None",
  },
  {
    label: "2 · Store copies",
    order: "Order svc is already done!",
    email: { state: "idle" as const, dots: [{ t: "e-42", tone: "info" }], badge: "queued", tone: "warn" as const },
    inv: { state: "idle" as const, dots: [{ t: "e-42", tone: "info" }], badge: "queued", tone: "warn" as const },
    ana: { state: "idle" as const, dots: [{ t: "e-42", tone: "info" }], badge: "queued", tone: "warn" as const },
    producerMs: "5 ms",
    backlog: "3 copies",
    consistency: "In flight",
    risk: "Low",
  },
  {
    label: "3 · Email acks",
    order: "No wait on producer",
    email: { state: "ok" as const, dots: [{ t: "e-42 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    inv: { state: "idle" as const, dots: [{ t: "e-42", tone: "info" }], badge: "queued", tone: "warn" as const },
    ana: { state: "idle" as const, dots: [{ t: "e-42", tone: "info" }], badge: "queued", tone: "warn" as const },
    producerMs: "5 ms",
    backlog: "2 copies",
    consistency: "Partial",
    risk: "Low",
  },
  {
    label: "4 · Stock DOWN!",
    order: "Producer never noticed!",
    email: { state: "ok" as const, dots: [{ t: "e-42 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    inv: {
      state: "down" as const,
      dots: [
        { t: "e-42 held", tone: "down" },
        { t: "e-43 held", tone: "held" },
        { t: "e-44 held", tone: "held" },
      ],
      badge: "down · held",
      tone: "bad" as const,
    },
    ana: { state: "ok" as const, dots: [{ t: "e-42 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    producerMs: "5 ms",
    backlog: "3 held (B)",
    consistency: "Lagging (B)",
    risk: "Isolated!",
  },
  {
    label: "5 · Catch-up",
    order: "No data lost",
    email: { state: "ok" as const, dots: [{ t: "e-42 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    inv: {
      state: "catchup" as const,
      dots: [
        { t: "e-42 →", tone: "held" },
        { t: "e-43 →", tone: "held" },
      ],
      badge: "draining",
      tone: "warn" as const,
    },
    ana: { state: "ok" as const, dots: [{ t: "e-42 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    producerMs: "5 ms",
    backlog: "2 draining",
    consistency: "Catching up",
    risk: "Low",
  },
  {
    label: "6 · All acked",
    order: "Eventually consistent ✓",
    email: { state: "ok" as const, dots: [{ t: "e-42..44 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    inv: { state: "ok" as const, dots: [{ t: "e-42..44 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    ana: { state: "ok" as const, dots: [{ t: "e-42..44 ✓", tone: "ok" }], badge: "acked", tone: "ok" as const },
    producerMs: "5 ms",
    backlog: "0 events",
    consistency: "Consistent ✓",
    risk: "Resolved",
  },
];

export function PubSubFanoutScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FANOUT_STEPS.length - 1);
  const st = FANOUT_STEPS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const rows = [
    { name: "Sub A · Email", sub: "receipt mailer", data: st.email },
    { name: "Sub B · Inventory", sub: "stock reducer", data: st.inv },
    { name: "Sub C · Analytics", sub: "sales dashboard", data: st.ana },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Fan-out stage">
          {FANOUT_STEPS.map((step, i) => (
            <button key={step.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {step.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={s.toggleBtn}
          data-on={idx === 3}
          onClick={() => pick(idx === 3 ? 5 : 3)}
        >
          {idx === 3 ? "Bring Inventory back up" : "Simulate Inventory down"}
        </button>
      </div>

      <div className={s.canvasCard}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#1e3568", background: "#dfebf9", border: "1.6px solid #2a2622", borderRadius: 999, padding: "3px 10px" }}>
            Order svc → Topic: OrderPlaced
          </span>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: "#6f665c" }}>{st.order}</span>
        </div>

        <div className={s.lanes}>
          {rows.map((r) => (
            <div key={r.name} className={s.laneRow} data-state={r.data.state}>
              <div className={s.laneName}>
                <b>{r.name}</b>
                <small>{r.sub}</small>
              </div>
              <div className={s.laneTrack}>
                {r.data.dots.length === 0 ? (
                  <span style={{ fontSize: 11, color: "#8b8176" }}>Waiting for Broker copy…</span>
                ) : (
                  r.data.dots.map((d) => (
                    <span key={d.t} className={s.evtDot} data-tone={d.tone === "info" ? undefined : d.tone}>
                      {d.t}
                    </span>
                  ))
                )}
              </div>
              <span className={s.laneStatus} data-tone={r.data.tone}>
                {r.data.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric} data-tone="good">
          <dt>Producer wait</dt>
          <dd>{st.producerMs}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "bad" : idx === 4 ? "warn" : "good"}>
          <dt>Backlog</dt>
          <dd>{st.backlog}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "warn" : idx === 5 ? "good" : undefined}>
          <dt>Consistency</dt>
          <dd>{st.consistency}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "good" : undefined}>
          <dt>Blast radius</dt>
          <dd>{st.risk}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- 3. THREE DELIVERY RISKS & FIXES ---------- */

const RISKS = [
  {
    id: "dup",
    label: "1 · Duplicates",
    badTitle: "At-least-once resend",
    badFlow: "evt-7 processed → ACK lost → broker resends evt-7 → double email / double charge!",
    badNote: "Brokers guarantee delivery by retrying when they don't hear back. So duplicates WILL happen.",
    goodTitle: "Fix: Idempotent consumer",
    goodFlow: "Check seen_ids table → evt-7 already inside → safely skip!",
    goodNote: "Save the event id in the same database transaction as the work so retries never run twice.",
    tag: "At-Least-Once Trap",
    pointers: [
      { label: "Why It Happens", text: "Consumer crashes or drops network before its ACK reaches the broker." },
      { label: "Key Fix", text: "Record every processed event_id inside the same DB transaction." },
      { label: "Real Example", text: "Prevent charging a credit card twice when PaymentCharged retries." },
      { label: "Interview Phrase", text: "“Assume at-least-once delivery; build idempotent consumers.”" },
    ],
    pro: "Zero double charges or duplicate emails even under retries.",
    con: "Slightly extra storage/unique index for processed event IDs.",
  },
  {
    id: "order",
    label: "2 · Ordering",
    badTitle: "No global order",
    badFlow: "Worker 2 runs OrderPaid before Worker 1 finishes OrderPlaced → broken state!",
    badNote: "With multiple lanes/partitions, messages for the same order can overtake each other.",
    goodTitle: "Fix: Partition by key",
    goodFlow: "Key = order_42 → ALL events for order 42 go into the exact same lane in order!",
    goodNote: "Order holds strictly inside one key/partition—while different orders still run in parallel.",
    tag: "Per-Key Ordering",
    pointers: [
      { label: "Why It Happens", text: "Multiple partitions and workers process events in parallel." },
      { label: "Key Fix", text: "Set partition key = order_id so one order stays in one lane." },
      { label: "Real Example", text: "OrderPlaced → OrderPaid → OrderShipped always run in sequence." },
      { label: "Interview Phrase", text: "“Brokers promise order per key/partition, not globally.”" },
    ],
    pro: "Strict order where it matters while keeping high parallel speed.",
    con: "One super-busy key (hot partition) can lag behind other lanes.",
  },
  {
    id: "schema",
    label: "3 · Schema change",
    badTitle: "Deleting or renaming a field",
    badFlow: "v2 removes `total` → old Analytics consumer crashes overnight!",
    badNote: "Even decoupled services share a contract: the shape of the event JSON / Protobuf.",
    goodTitle: "Fix: Additive changes only",
    goodFlow: "v2 adds optional `coupon?` → old consumers ignore it and keep humming ✓",
    goodNote: "Need a truly breaking change? Publish a new versioned topic (e.g. order.placed.v2) while migrating.",
    tag: "Contract Safety",
    pointers: [
      { label: "Why It Happens", text: "Producer removes or renames a field old consumers still read." },
      { label: "Key Fix", text: "Only add optional fields — never delete or rename in place." },
      { label: "Real Example", text: "Add optional coupon_code instead of renaming total to amount." },
      { label: "Interview Phrase", text: "“Decoupled in time, still coupled by the event schema contract.”" },
    ],
    pro: "Deploy producer updates without coordinating every consumer team.",
    con: "Breaking changes need a versioned topic (v2) during migration.",
  },
] as const;

export function PubSubRisksScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RISKS.length - 1);
  const r = RISKS[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a delivery risk">
          {RISKS.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a risk or press Next</span>
      </div>

      <div className={s.compareRow}>
        <div className={s.riskBox} data-kind="bad">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13.5, color: "#7c271b" }}>{r.badTitle}</b>
            <span className={s.riskTag}>Risk</span>
          </div>
          <div style={{ padding: "8px 10px", borderRadius: 9, background: "#fff", border: "1.4px solid #e09a8e", fontFamily: "ui-monospace, monospace", fontSize: 11.5, lineHeight: 1.45, color: "#7c271b" }}>
            {r.badFlow}
          </div>
          <p>{r.badNote}</p>
        </div>

        <div className={s.riskBox} data-kind="good">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13.5, color: "#244019" }}>{r.goodTitle}</b>
            <span className={s.riskTag}>Fix</span>
          </div>
          <div style={{ padding: "8px 10px", borderRadius: 9, background: "#fff", border: "1.4px solid #9ec57f", fontFamily: "ui-monospace, monospace", fontSize: 11.5, lineHeight: 1.45, color: "#244019" }}>
            {r.goodFlow}
          </div>
          <p>{r.goodNote}</p>
        </div>
      </div>

      <div className={s.detailCard} role="region" aria-label={`${r.label} quick checklist`}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{r.label.replace(/^\d+\s*·\s*/, "")} — Rule of thumb</span>
          <span className={s.detailPill} data-tone={r.id}>
            {r.tag}
          </span>
        </div>
        <div className={s.pointerGrid}>
          {r.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Big win:</b> {r.pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {r.con}
          </div>
        </div>
      </div>
    </div>
  );
}
