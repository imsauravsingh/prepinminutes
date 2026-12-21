"use client";

/*
 * Bespoke interactive visual scenes for Event-Driven Architecture & Pub/Sub Brokers:
 *   - PubSubShapesScene: 3 broker shapes (Work Queue, Pub/Sub Topic, Retained Log) + bottom-routed connector + At a glance
 *   - PubSubFanoutScene: 3D-isometric fan-out flow diagram covering ALL 6 scenarios with visible per-subscriber held buffers
 *   - PubSubRisksScene:  Visual Risk vs Fix flow diagrams for Duplicates, Ordering, and Schema Evolution + Rule of thumb
 *   - PubSubChooseScene: Topic-specific visual decision picker replacing generic ping-pong message flow boxes
 */
import { useState } from "react";
import s from "./PubSubScene.module.css";

/* ---------- Shared extruded 3D isometric slab helper ---------- */
type Pal = { top: string; left: string; right: string; text: string };
const ISO: Record<string, Pal> = {
  blue: { top: "#dfebf9", left: "#bcd3ef", right: "#9fbce2", text: "#1e3568" },
  orange: { top: "#fee6cc", left: "#f9c697", right: "#eba96f", text: "#7a3b0e" },
  green: { top: "#e2f2d7", left: "#c3e1b2", right: "#a7cf92", text: "#244019" },
  amber: { top: "#fff3d6", left: "#fcdb9c", right: "#efc471", text: "#6b4910" },
  purple: { top: "#f2eaf9", left: "#d9cbef", right: "#c3afe4", text: "#4f3285" },
  red: { top: "#fce0dc", left: "#f3b7ae", right: "#e4968a", text: "#7c271b" },
  muted: { top: "#f2efe9", left: "#e1dbd2", right: "#cfc7bb", text: "#6f665c" },
};

function IsoNode({
  cx,
  cy,
  hw,
  hh,
  depth = 16,
  pal,
  label,
  sub,
  badge,
  badgeTone,
}: {
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  depth?: number;
  pal: Pal;
  label: string;
  sub?: string;
  badge?: string;
  badgeTone?: "ok" | "warn" | "bad" | "info";
}) {
  const top = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx} ${cy + hh} L ${cx - hw} ${cy} Z`;
  const left = `M ${cx - hw} ${cy} L ${cx} ${cy + hh} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} Z`;
  const right = `M ${cx} ${cy + hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} Z`;
  const sil = `M ${cx} ${cy - hh} L ${cx + hw} ${cy} L ${cx + hw} ${cy + depth} L ${cx} ${cy + hh + depth} L ${cx - hw} ${cy + depth} L ${cx - hw} ${cy} Z`;
  const bf = badgeTone === "ok" ? "#cfe5b8" : badgeTone === "bad" ? "#f3c9c2" : badgeTone === "warn" ? "#f3d48a" : "#dfebf9";
  const bi = badgeTone === "ok" ? "#244019" : badgeTone === "bad" ? "#7c271b" : badgeTone === "warn" ? "#6b4910" : "#1e3568";

  return (
    <g>
      <path d={left} fill={pal.left} />
      <path d={right} fill={pal.right} />
      <path d={top} fill={pal.top} />
      <path d={sil} fill="none" stroke="#2a2622" strokeWidth="2" strokeLinejoin="round" />
      <text x={cx} y={cy + (sub ? -1 : 4)} textAnchor="middle" fontSize="11" fontWeight="800" fill={pal.text}>
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + 11} textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#4f473f">
          {sub}
        </text>
      )}
      {badge && (
        <g transform={`translate(${cx}, ${cy - hh - 13})`}>
          <rect
            x={-Math.max(30, badge.length * 3.2 + 8)}
            y={-9}
            width={Math.max(60, badge.length * 6.4 + 16)}
            height={18}
            rx={9}
            fill={bf}
            stroke="#2a2622"
            strokeWidth="1.4"
          />
          <text x={0} y={3.2} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={bi}>
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}

/* ---------- 1. BROKER SHAPES (Step 1) ---------- */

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
            <rect x="44" y="62" width="122" height="28" rx="8" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <rect x="52" y="68" width="30" height="16" rx="4" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.2" />
            <text x="67" y="79" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6b4910">#79</text>
            <rect x="88" y="68" width="30" height="16" rx="4" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.2" />
            <text x="103" y="79" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6b4910">#78</text>
            <rect x="124" y="68" width="34" height="16" rx="4" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.4" />
            <text x="141" y="79" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">#77</text>
            <path d="M105 90 L42 118" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="3 3" />
            <path d="M105 90 L105 118" stroke="#3d6b26" strokeWidth="2.4" />
            <path d="M105 90 L168 118" stroke="#cdbfab" strokeWidth="1.6" strokeDasharray="3 3" />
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
            <rect x="44" y="62" width="122" height="28" rx="14" fill="#fee6cc" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="80" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">OrderPlaced topic</text>
            <path d="M105 90 L42 118" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M105 90 L105 118" stroke="#3d6b26" strokeWidth="2.2" />
            <path d="M105 90 L168 118" stroke="#3d6b26" strokeWidth="2.2" />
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
            <rect x="16" y="62" width="178" height="34" rx="8" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            {[0, 1, 2, 3, 4].map((o) => (
              <g key={o}>
                <rect x={22 + o * 34} y="68" width="30" height="22" rx="4" fill={o === 4 ? "#cfe5b8" : "#d9cbef"} stroke="#2a2622" strokeWidth="1.4" />
                <text x={37 + o * 34} y="82" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">#{o}</text>
              </g>
            ))}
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

/* ---------- 2. 3D-ISOMETRIC FAN-OUT & LAG DIAGRAM (Step 3, all 6 scenarios) ---------- */

const FANOUT_STEPS = [
  {
    label: "1 · Publish",
    orderBadge: "sent e-42 (5 ms)",
    topicBadge: "receiving",
    email: { pal: ISO.muted, badge: "waiting", tone: "info" as const, buf: [] as string[], wire: "idle" as const },
    stock: { pal: ISO.muted, badge: "waiting", tone: "info" as const, buf: [] as string[], wire: "idle" as const },
    stats: { pal: ISO.muted, badge: "waiting", tone: "info" as const, buf: [] as string[], wire: "idle" as const },
    producerMs: "5 ms",
    backlog: "0 events",
    consistency: "Just sent",
    risk: "None",
    caption: "Orders svc publishes OrderPlaced (e-42) to the Topic and finishes in 5 ms!",
  },
  {
    label: "2 · Store copies",
    orderBadge: "done! ✓",
    topicBadge: "3 copies saved",
    email: { pal: ISO.amber, badge: "queued", tone: "warn" as const, buf: ["e-42"], wire: "active" as const },
    stock: { pal: ISO.amber, badge: "queued", tone: "warn" as const, buf: ["e-42"], wire: "active" as const },
    stats: { pal: ISO.amber, badge: "queued", tone: "warn" as const, buf: ["e-42"], wire: "active" as const },
    producerMs: "5 ms",
    backlog: "3 copies",
    consistency: "In flight",
    risk: "Low",
    caption: "Topic clones e-42 into 3 separate per-subscriber buffers so nobody blocks anyone else.",
  },
  {
    label: "3 · Email acks",
    orderBadge: "done! ✓",
    topicBadge: "2 waiting",
    email: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    stock: { pal: ISO.amber, badge: "queued", tone: "warn" as const, buf: ["e-42"], wire: "active" as const },
    stats: { pal: ISO.amber, badge: "queued", tone: "warn" as const, buf: ["e-42"], wire: "active" as const },
    producerMs: "5 ms",
    backlog: "2 copies",
    consistency: "Partial",
    risk: "Low",
    caption: "Email finishes first and sends ACK ✓. Stock and Stats progress independently.",
  },
  {
    label: "4 · Stock DOWN!",
    orderBadge: "5 ms · unaffected!",
    topicBadge: "holding Stock",
    email: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    stock: { pal: ISO.red, badge: "DOWN!", tone: "bad" as const, buf: ["e-42", "e-43", "e-44"], wire: "bad" as const },
    stats: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    producerMs: "5 ms",
    backlog: "3 held (Stock)",
    consistency: "Lagging",
    risk: "Isolated!",
    caption: "Stock crashes! Its 3 events stay SAFE in Stock's buffer while Email & Stats succeed!",
  },
  {
    label: "5 · Catch-up",
    orderBadge: "no data lost",
    topicBadge: "draining Stock",
    email: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    stock: { pal: ISO.amber, badge: "draining →", tone: "warn" as const, buf: ["e-43", "e-44"], wire: "active" as const },
    stats: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    producerMs: "5 ms",
    backlog: "2 draining",
    consistency: "Catching up",
    risk: "Low",
    caption: "Stock restarts and drains its waiting buffer in order: e-42 → e-43 → e-44.",
  },
  {
    label: "6 · All acked",
    orderBadge: "consistent ✓",
    topicBadge: "0 backlog",
    email: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    stock: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    stats: { pal: ISO.green, badge: "acked ✓", tone: "ok" as const, buf: [], wire: "ok" as const },
    producerMs: "5 ms",
    backlog: "0 events",
    consistency: "Consistent ✓",
    risk: "Resolved",
    caption: "All 3 subscribers acked! Zero orders lost — Eventual Consistency achieved ✓.",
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

  const subs = [
    { y: 66, label: "Email svc", sub: "Sub A", data: st.email },
    { y: 158, label: "Stock svc", sub: "Sub B", data: st.stock },
    { y: 250, label: "Stats svc", sub: "Sub C", data: st.stats },
  ];

  const wireColor = (w: "idle" | "active" | "ok" | "bad") =>
    w === "ok" ? "#3d6b26" : w === "bad" ? "#a8402f" : w === "active" ? "#b7852b" : "#c7beb2";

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
        <button type="button" className={s.toggleBtn} data-on={idx === 3} onClick={() => pick(idx === 3 ? 5 : 3)}>
          {idx === 3 ? "Bring Stock back up" : "Simulate Stock down"}
        </button>
      </div>

      <div className={s.canvasCard} data-point-now="">
        <svg className={s.svg} viewBox="0 0 700 306" role="img" aria-label="3D fan-out diagram with OrderPlaced topic and three independent subscriber buffers">
          {/* Wire: Orders → Topic */}
          <line x1="128" y1="158" x2="206" y2="158" stroke={idx === 0 ? "#2f4f9a" : "#3d6b26"} strokeWidth="3" strokeDasharray={idx === 0 ? "6 4" : undefined} />
          {idx === 0 && (
            <g transform="translate(150, 146)">
              <rect width="38" height="18" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.5" />
              <text x="19" y="12.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">e-42</text>
            </g>
          )}

          {/* Fan-out wires + per-subscriber visible buffer queues */}
          {subs.map((sub) => (
            <g key={sub.label}>
              <path
                d={`M 314 158 C 350 158, 350 ${sub.y}, 394 ${sub.y}`}
                fill="none"
                stroke={wireColor(sub.data.wire)}
                strokeWidth={sub.data.wire === "idle" ? 2 : 3}
                strokeDasharray={sub.data.wire === "bad" ? "6 4" : sub.data.wire === "idle" ? "4 4" : undefined}
              />
              {/* Visible buffer box in front of each subscriber */}
              <rect
                x="394"
                y={sub.y - 16}
                width="138"
                height="32"
                rx="9"
                fill={sub.data.wire === "bad" ? "#fdf3f1" : sub.data.buf.length ? "#fffaf0" : "#faf9f6"}
                stroke={sub.data.wire === "bad" ? "#a8402f" : "#9c9083"}
                strokeWidth={sub.data.wire === "bad" ? 2 : 1.5}
                strokeDasharray={sub.data.buf.length ? undefined : "4 3"}
              />
              {sub.data.buf.length === 0 ? (
                <text x="463" y={sub.y + 3.5} textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#8b8176">
                  {sub.data.wire === "ok" ? "empty · acked ✓" : "buffer empty"}
                </text>
              ) : (
                sub.data.buf.map((evt, ei) => (
                  <g key={evt} transform={`translate(${401 + ei * 43}, ${sub.y - 10})`}>
                    <rect
                      width="39"
                      height="20"
                      rx="5"
                      fill={sub.data.wire === "bad" ? "#f3c9c2" : "#f3d48a"}
                      stroke="#2a2622"
                      strokeWidth="1.3"
                    />
                    <text x="19.5" y="13.5" textAnchor="middle" fontSize="9" fontWeight="800" fill={sub.data.wire === "bad" ? "#7c271b" : "#6b4910"}>
                      {evt}
                    </text>
                  </g>
                ))
              )}
              {/* Buffer → Subscriber arrow */}
              <line x1="532" y1={sub.y} x2="564" y2={sub.y} stroke={wireColor(sub.data.wire)} strokeWidth="2.4" />
              {/* 3D Subscriber node */}
              <IsoNode
                cx={620}
                cy={sub.y - 6}
                hw={52}
                hh={20}
                depth={14}
                pal={sub.data.pal}
                label={sub.label}
                sub={sub.sub}
                badge={sub.data.badge}
                badgeTone={sub.data.tone}
              />
            </g>
          ))}

          {/* Left 3D Producer */}
          <IsoNode
            cx={76}
            cy={152}
            hw={50}
            hh={22}
            depth={15}
            pal={ISO.blue}
            label="Orders svc"
            sub="producer"
            badge={st.orderBadge}
            badgeTone="ok"
          />

          {/* Center 3D Cylindrical Topic Tube with message dots flowing inside */}
          <g>
            {/* Soft ground shadow */}
            <ellipse cx="260" cy="186" rx="64" ry="8" fill="rgba(42,38,34,0.10)" />
            {/* Topic status badge above cylinder */}
            <g transform="translate(260, 118)">
              <rect
                x={-Math.max(36, st.topicBadge.length * 3.4 + 10)}
                y={-9}
                width={Math.max(72, st.topicBadge.length * 6.8 + 20)}
                height={18}
                rx={9}
                fill={idx === 3 ? "#f3d48a" : "#dfebf9"}
                stroke="#2a2622"
                strokeWidth="1.4"
              />
              <text x="0" y="3.2" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 3 ? "#6b4910" : "#1e3568"}>
                {st.topicBadge}
              </text>
            </g>
            {/* Inner cylinder body */}
            <path d="M 206 134 H 314 A 11 24 0 0 1 314 182 H 206 A 11 24 0 0 1 206 134 Z" fill="#fde7c9" stroke="#2a2622" strokeWidth="2" strokeLinejoin="round" />
            {/* Subtle internal divider rings */}
            {[234, 260, 286].map((lx) => (
              <path key={lx} d={`M ${lx} 136 A 8 22 0 0 1 ${lx} 180`} fill="none" stroke="rgba(180,126,64,0.32)" strokeWidth="1.3" strokeDasharray="3 3" />
            ))}
            {/* Open left mouth */}
            <ellipse cx="206" cy="158" rx="11" ry="24" fill="#f4c892" stroke="#2a2622" strokeWidth="2" />
            <ellipse cx="206" cy="158" rx="6.5" ry="15" fill="#d99d5d" />
            {/* Message dots inside the cylinder */}
            {[
              { x: 224, y: 151, fill: "#efa45f" },
              { x: 248, y: 164, fill: "#76c070" },
              { x: 274, y: 154, fill: "#5c86d6" },
              { x: 296, y: 165, fill: idx === 3 ? "#e89b8e" : "#f3d48a" },
            ].map((d, di) => (
              <circle key={di} cx={d.x} cy={d.y} r="6.2" fill={d.fill} stroke="#2a2622" strokeWidth="1.4" opacity={idx === 0 && di > 0 ? 0.25 : 1} />
            ))}
            {/* Glossy top sheen + right mouth rim */}
            <line x1="214" y1="141" x2="306" y2="141" stroke="rgba(255,255,255,0.85)" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="314" cy="158" rx="11" ry="24" fill="rgba(252,216,170,0.45)" stroke="#2a2622" strokeWidth="2" />
            {/* Label underneath cylinder */}
            <text x="260" y="201" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a3b0e">OrderPlaced</text>
            <text x="260" y="213" textAnchor="middle" fontSize="9" fontWeight="600" fill="#6f665c">Topic cylinder</text>
          </g>
        </svg>
        <div style={{ marginTop: 8, padding: "7px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600, color: "#2a2622" }}>
          {st.caption}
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

/* ---------- 3. VISUAL RISK vs FIX DIAGRAMS (Step 4) ---------- */

const RISKS = [
  {
    id: "dup",
    label: "1 · Duplicates",
    badTitle: "At-least-once resend (Risk)",
    goodTitle: "Fix: Idempotent consumer (seen_ids DB)",
    badNote: "When an ACK gets lost on the network, the broker retries evt-7 — causing double emails or double charges!",
    goodNote: "Save evt-7 in seen_ids inside the same DB transaction so any retry is safely ignored.",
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
    badTitle: "Parallel lanes overtake (Risk)",
    goodTitle: "Fix: Partition key = order_42",
    badNote: "Without a key, OrderPaid can finish on Lane B before OrderPlaced finishes on Lane A!",
    goodNote: "Same key always enters the exact same lane — strict order per order while scaling in parallel.",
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
    badTitle: "Deleting or renaming a field (Risk)",
    goodTitle: "Fix: Additive optional field only",
    badNote: "Producer drops total in v2 — old Analytics consumer reads undefined and crashes overnight!",
    goodNote: "Add optional coupon_code instead; old consumers ignore unknown fields and keep running cleanly.",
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

function RiskSvg({ id, kind }: { id: "dup" | "order" | "schema"; kind: "bad" | "good" }) {
  if (id === "dup" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 74" role="img" aria-label="Lost ACK causes broker to resend evt-7 and double charge">
        <rect x="8" y="18" width="90" height="36" rx="9" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
        <text x="53" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7a3b0e">Broker</text>
        <path d="M98 30 H188" stroke="#a8402f" strokeWidth="2.2" />
        <text x="143" y="23" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">evt-7 (1st)</text>
        <path d="M98 44 H188" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" />
        <text x="143" y="59" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">resend evt-7!</text>
        <rect x="188" y="18" width="128" height="36" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="252" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3568">Payment svc</text>
        <path d="M316 36 H408" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" />
        <text x="362" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">ACK lost ✕</text>
        <rect x="408" y="16" width="218" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="517" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Card charged TWICE! 💥</text>
      </svg>
    );
  }
  if (id === "dup" && kind === "good") {
    return (
      <svg className={s.svg} viewBox="0 0 640 74" role="img" aria-label="seen_ids table catches duplicate evt-7 so card is charged once">
        <rect x="8" y="18" width="90" height="36" rx="9" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
        <text x="53" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7a3b0e">Broker</text>
        <path d="M98 36 H178" stroke="#3d6b26" strokeWidth="2.2" />
        <text x="138" y="27" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">evt-7 again</text>
        <rect x="178" y="14" width="144" height="44" rx="9" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="250" y="33" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">seen_ids DB</text>
        <text x="250" y="48" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f3285">has evt-7 already!</text>
        <path d="M322 36 H408" stroke="#3d6b26" strokeWidth="2.2" />
        <text x="365" y="27" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#3d6b26">skip + ACK</text>
        <rect x="408" y="16" width="218" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
        <text x="517" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Charged ONCE ✓</text>
      </svg>
    );
  }
  if (id === "order" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 82" role="img" aria-label="No partition key sends Paid before Placed across two lanes">
        <rect x="8" y="24" width="90" height="36" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="53" y="46" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3568">No key</text>
        <path d="M98 34 L164 20" stroke="#a8402f" strokeWidth="2" />
        <path d="M98 50 L164 62" stroke="#a8402f" strokeWidth="2" />
        <rect x="164" y="6" width="212" height="28" rx="7" fill="#fffaf0" stroke="#2a2622" strokeWidth="1.5" />
        <text x="270" y="24" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">Lane A: OrderPlaced (slow)</text>
        <rect x="164" y="48" width="212" height="28" rx="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
        <text x="270" y="66" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">Lane B: OrderPaid (arrives 1st!)</text>
        <path d="M376 20 L414 40 M376 62 L414 44" stroke="#a8402f" strokeWidth="2" />
        <rect x="414" y="22" width="212" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="520" y="46" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">Paid before Placed! 💥</text>
      </svg>
    );
  }
  if (id === "order" && kind === "good") {
    return (
      <svg className={s.svg} viewBox="0 0 640 74" role="img" aria-label="Partition key order_42 keeps Placed, Paid, and Shipped in one ordered lane">
        <rect x="8" y="18" width="114" height="36" rx="9" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.8" />
        <text x="65" y="40" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a3b0e">key = order_42</text>
        <path d="M122 36 H166" stroke="#3d6b26" strokeWidth="2.4" />
        <rect x="166" y="14" width="268" height="44" rx="9" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
        <rect x="176" y="24" width="76" height="24" rx="5" fill="#fff" stroke="#3d6b26" strokeWidth="1.4" />
        <text x="214" y="39" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">1. Placed</text>
        <text x="258" y="39" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">→</text>
        <rect x="266" y="24" width="68" height="24" rx="5" fill="#fff" stroke="#3d6b26" strokeWidth="1.4" />
        <text x="300" y="39" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">2. Paid</text>
        <text x="340" y="39" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">→</text>
        <rect x="348" y="24" width="76" height="24" rx="5" fill="#fff" stroke="#3d6b26" strokeWidth="1.4" />
        <text x="386" y="39" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">3. Shipped</text>
        <path d="M434 36 H468" stroke="#3d6b26" strokeWidth="2.4" />
        <rect x="468" y="16" width="158" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
        <text x="547" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Strict order ✓</text>
      </svg>
    );
  }
  if (id === "schema" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 74" role="img" aria-label="Removing total field in v2 breaks old Analytics consumer">
        <rect x="8" y="16" width="166" height="40" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
        <text x="91" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">v2 event (breaking!)</text>
        <text x="91" y="48" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill="#7c271b">{`{ id: 42 } (no total)`}</text>
        <path d="M174 36 H228" stroke="#a8402f" strokeWidth="2.2" />
        <rect x="228" y="16" width="162" height="40" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="309" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Old Stats svc</text>
        <text x="309" y="48" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill="#4f473f">reads event.total</text>
        <path d="M390 36 H430" stroke="#a8402f" strokeWidth="2.2" />
        <rect x="430" y="16" width="196" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="528" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">Crash: undefined! 💥</text>
      </svg>
    );
  }
  return (
    <svg className={s.svg} viewBox="0 0 640 74" role="img" aria-label="Adding optional coupon_code field keeps old Analytics consumer running safely">
      <rect x="8" y="16" width="204" height="40" rx="9" fill="#e2f2d7" stroke="#3d6b26" strokeWidth="1.8" />
      <text x="110" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">v2 event (additive ✓)</text>
      <text x="110" y="48" textAnchor="middle" fontSize="8.8" fontFamily="ui-monospace, monospace" fill="#244019">{`{ id, total, coupon? }`}</text>
      <path d="M212 36 H252" stroke="#3d6b26" strokeWidth="2.2" />
      <rect x="252" y="16" width="166" height="40" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
      <text x="335" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Old Stats svc</text>
      <text x="335" y="48" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill="#4f473f">ignores coupon?</text>
      <path d="M418 36 H452" stroke="#3d6b26" strokeWidth="2.2" />
      <rect x="452" y="16" width="174" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
      <text x="539" y="40" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Keeps running ✓</text>
    </svg>
  );
}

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

      <div className={s.riskStack} data-point-now="">
        <div className={s.riskBox} data-kind="bad">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13, color: "#7c271b" }}>{r.badTitle}</b>
            <span className={s.riskTag}>Risk</span>
          </div>
          <RiskSvg id={r.id} kind="bad" />
          <p>{r.badNote}</p>
        </div>

        <div className={s.riskBox} data-kind="good">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13, color: "#244019" }}>{r.goodTitle}</b>
            <span className={s.riskTag}>Fix</span>
          </div>
          <RiskSvg id={r.id} kind="good" />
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

/* ---------- 4. TOPIC-SPECIFIC CHOOSE SCENE (Step 5) ---------- */

const CHOOSE_CASES = [
  {
    id: "price",
    title: "Show live price in cart",
    signal: "Needs reply right now",
    bestFit: "Direct call",
    why: "Shopper waits to see the exact price before clicking Pay — events give no instant reply.",
    reconsider: "If a 5-second stale price is okay, cache PriceChanged events locally.",
  },
  {
    id: "order_placed",
    title: "Order placed (3+ reactors)",
    signal: "Many react, zero reply",
    bestFit: "Pub/Sub topic",
    why: "Orders publishes once (~5 ms) and stays untouched when Fraud joins next month.",
    reconsider: "If Orders must confirm stock BEFORE answering, use a direct call or Saga.",
  },
  {
    id: "photos",
    title: "Resize uploaded photos",
    signal: "Workers share heavy jobs",
    bestFit: "Work queue",
    why: "Each image must be resized ONCE — pub/sub would waste 3× CPU across workers.",
    reconsider: "If other services also want to react, publish PhotoUploaded too.",
  },
  {
    id: "audit",
    title: "Audit & future replay",
    signal: "New services need history",
    bestFit: "Retained log",
    why: "Kafka keeps numbered events (#0, #1, #2…) so brand-new services rewind and replay everything.",
    reconsider: "If nobody ever replays old events, a plain topic or queue is simpler.",
  },
] as const;

function ChooseSvg({ id }: { id: (typeof CHOOSE_CASES)[number]["id"] }) {
  if (id === "price") {
    return (
      <svg className={s.svg} viewBox="0 0 640 100" role="img" aria-label="Direct synchronous call from Cart to Pricing service">
        <rect x="60" y="28" width="140" height="44" rx="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
        <text x="130" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Cart page</text>
        <path d="M200 42 H436" stroke="#2f4f9a" strokeWidth="2.4" />
        <text x="318" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3568">GET /price?sku=42 →</text>
        <path d="M436 58 H200" stroke="#3d6b26" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x="318" y="75" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">← ₹1,200 (instant reply)</text>
        <rect x="436" y="28" width="144" height="44" rx="11" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
        <text x="508" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">Pricing svc</text>
      </svg>
    );
  }
  if (id === "order_placed") {
    return (
      <svg className={s.svg} viewBox="0 0 640 112" role="img" aria-label="Orders publishes OrderPlaced once to a topic fanning out to Email, Stock, and Stats">
        <rect x="28" y="34" width="122" height="44" rx="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
        <text x="89" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Orders svc</text>
        <path d="M150 56 H226" stroke="#3d6b26" strokeWidth="2.6" />
        <text x="188" y="47" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">5 ms ✓</text>
        <rect x="226" y="34" width="136" height="44" rx="22" fill="#fee6cc" stroke="#2a2622" strokeWidth="2" />
        <text x="294" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7a3b0e">OrderPlaced</text>
        <path d="M362 46 L458 22 M362 56 L458 56 M362 66 L458 90" stroke="#3d6b26" strokeWidth="2.2" />
        {[
          { y: 6, label: "Email svc (copy)" },
          { y: 40, label: "Stock svc (copy)" },
          { y: 74, label: "Stats svc (copy)" },
        ].map((sub) => (
          <g key={sub.label}>
            <rect x="458" y={sub.y} width="150" height="30" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="533" y={sub.y + 19} textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">{sub.label}</text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === "photos") {
    return (
      <svg className={s.svg} viewBox="0 0 640 112" role="img" aria-label="Upload service pushes photo resize jobs to a queue where one worker runs each job">
        <rect x="28" y="34" width="122" height="44" rx="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
        <text x="89" y="60" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Upload svc</text>
        <path d="M150 56 H204" stroke="#2a2622" strokeWidth="2.2" />
        <rect x="204" y="34" width="166" height="44" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
        <rect x="214" y="44" width="44" height="24" rx="5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3" />
        <text x="236" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">#79</text>
        <rect x="265" y="44" width="44" height="24" rx="5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.3" />
        <text x="287" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">#78</text>
        <rect x="316" y="44" width="44" height="24" rx="5" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.5" />
        <text x="338" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">#77</text>
        <path d="M370 46 L458 22" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 3" />
        <path d="M370 56 L458 56" stroke="#3d6b26" strokeWidth="2.6" />
        <path d="M370 66 L458 90" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 3" />
        <rect x="458" y="6" width="150" height="30" rx="8" fill="#f7f5f0" stroke="#cdbfab" strokeWidth="1.5" />
        <text x="533" y="25" textAnchor="middle" fontSize="10.2" fill="#8b8176">Worker A (idle)</text>
        <rect x="458" y="40" width="150" height="30" rx="8" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
        <text x="533" y="59" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Worker B (gets #77 ✓)</text>
        <rect x="458" y="74" width="150" height="30" rx="8" fill="#f7f5f0" stroke="#cdbfab" strokeWidth="1.5" />
        <text x="533" y="93" textAnchor="middle" fontSize="10.2" fill="#8b8176">Worker C (idle)</text>
      </svg>
    );
  }
  return (
    <svg className={s.svg} viewBox="0 0 640 116" role="img" aria-label="Retained append-only log with offsets 0 through 4 so Audit can rewind and replay while Email reads live">
      <rect x="28" y="18" width="122" height="36" rx="10" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
      <text x="89" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Orders svc</text>
      <path d="M150 36 H532" stroke="#2a2622" strokeWidth="2" strokeDasharray="4 3" />
      <text x="340" y="27" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b3b96">appends new events to end →</text>
      <rect x="174" y="44" width="400" height="34" rx="9" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((o) => (
        <g key={o}>
          <rect x={182 + o * 78} y="50" width="70" height="22" rx="5" fill={o === 4 ? "#cfe5b8" : "#d9cbef"} stroke="#2a2622" strokeWidth="1.4" />
          <text x={217 + o * 78} y="65" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">#{o}</text>
        </g>
      ))}
      <path d="M217 94 V80" stroke="#5b3b96" strokeWidth="2.4" />
      <text x="217" y="109" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5b3b96">New Audit rewinds to #0 ↺</text>
      <path d="M529 94 V80" stroke="#3d6b26" strokeWidth="2.4" />
      <text x="529" y="109" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Email reads live #4 ✓</text>
    </svg>
  );
}

export function PubSubChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.grid4}>
        {CHOOSE_CASES.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={s.shapeCard}
            data-active={idx === i}
            data-point-now={idx === i ? "" : undefined}
            data-point-under={idx === i ? "" : undefined}
            onClick={() => pick(i)}
          >
            <div className={s.shapeHead}>
              <b>{item.title}</b>
              <span className={s.shapeBadge}>{item.bestFit}</span>
            </div>
            <span className={s.shapeMeta}>{item.signal}</span>
          </button>
        ))}
      </div>

      <div className={s.canvasCard}>
        <div className={s.detailHead} style={{ marginBottom: 8 }}>
          <span className={s.detailTitle}>{c.title} → {c.bestFit}</span>
          <span className={s.detailPill} data-tone={c.id}>{c.bestFit}</span>
        </div>
        <ChooseSvg id={c.id} />
        <div className={s.proConRow} style={{ marginTop: 10 }}>
          <div className={s.proBox}>
            <b>✓ Why it fits:</b> {c.why}
          </div>
          <div className={s.conBox}>
            <b>↻ Reconsider when:</b> {c.reconsider}
          </div>
        </div>
      </div>
    </div>
  );
}
