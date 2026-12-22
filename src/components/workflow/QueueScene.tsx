"use client";

/*
 * Bespoke interactive visual scenes for Message Queues & Asynchronous Processing:
 *   - QueueShapesScene:     Standard Queue vs FIFO Queue vs Dead-Letter Queue (DLQ) + bottom-routed connector + At a glance
 *   - QueueVisibilityScene: 6-stage visibility-timeout conveyor showing msg-42 hide → Worker A crash → timeout expire → Worker B ACK
 *   - QueueDlqScene:        Visual Risk vs Fix flow diagrams for Retry+Backoff, Poison/DLQ, and Scale-by-Age + Rule of thumb
 *   - QueueChooseScene:     Topic-specific visual decision picker (Standard, FIFO, DLQ, Sync Call)
 */
import { useState } from "react";
import s from "./QueueScene.module.css";

/* ---------- 1. THREE QUEUE TYPES (Step 1) ---------- */

const SHAPES = [
  {
    id: "std",
    title: "Standard Queue",
    meta: "Massive throughput · Best-effort order",
    heading: "Standard Queue — At a glance",
    tag: "High Scale · Default",
    pointers: [
      { label: "Delivery Rule", text: "At-least-once — a job can rarely arrive twice." },
      { label: "Ordering", text: "Best-effort (mostly in order, not guaranteed)." },
      { label: "Common Tools", text: "Amazon SQS Standard, RabbitMQ, Redis Lists." },
      { label: "Best Fit For", text: "PDF invoices, photo resizing, sending receipts." },
    ],
    pro: "Nearly unlimited throughput — handles huge bursts effortlessly.",
    con: "Workers must be idempotent and tolerate occasional out-of-order jobs.",
  },
  {
    id: "fifo",
    title: "FIFO Queue",
    meta: "Strict first-in, first-out order + dedup",
    heading: "FIFO Queue — At a glance",
    tag: "Strict Order",
    pointers: [
      { label: "Delivery Rule", text: "First-in, first-out inside each message group." },
      { label: "Deduplication", text: "Drops duplicate sends inside a 5-min window." },
      { label: "Common Tools", text: "Amazon SQS FIFO, Azure Service Bus Sessions." },
      { label: "Best Fit For", text: "Bank ledger updates, inventory decrements, state machines." },
    ],
    pro: "Guarantees exact sequence (#1 → #2 → #3) per account or order.",
    con: "Lower max throughput per group and slightly higher latency.",
  },
  {
    id: "dlq",
    title: "Dead-Letter Queue",
    meta: "Parking lot for repeatedly failing jobs",
    heading: "Dead-Letter Queue (DLQ) — At a glance",
    tag: "Safety Net",
    pointers: [
      { label: "When It Triggers", text: "After maxReceiveCount failures (e.g. 3 tries)." },
      { label: "What It Prevents", text: "One bad 'poison' job blocking healthy jobs forever." },
      { label: "What Happens Next", text: "Fires an engineer alert to inspect & replay safely." },
      { label: "Best Fit For", text: "Corrupt JSON, deleted user IDs, permanent 400 errors." },
    ],
    pro: "Keeps the main queue flowing cleanly with zero silent data loss.",
    con: "Someone must monitor and replay DLQ alerts so jobs aren't forgotten.",
  },
] as const;

export function QueueShapesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SHAPES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a queue type">
          {SHAPES.map((sh, i) => (
            <button key={sh.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {i + 1}. {sh.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a queue or press Next</span>
      </div>

      <div className={s.grid3}>
        {/* 1. Standard Queue */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 0}
          data-point-now={idx === 0 ? "" : undefined}
          data-point-under={idx === 0 ? "" : undefined}
          onClick={() => pick(0)}
        >
          <div className={s.shapeHead}>
            <b>Standard Queue</b>
            <span className={s.shapeBadge}>1 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 158" role="img" aria-label="Standard queue cylinder feeding multiple parallel workers">
            {/* Cylinder tube */}
            <path d="M 22 48 H 134 A 8 20 0 0 1 134 88 H 22 A 8 20 0 0 1 22 48 Z" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <ellipse cx="22" cy="68" rx="8" ry="20" fill="#bcd3ef" stroke="#2a2622" strokeWidth="2" />
            <circle cx="48" cy="63" r="8" fill="#efa45f" stroke="#2a2622" strokeWidth="1.4" />
            <circle cx="76" cy="73" r="8" fill="#76c070" stroke="#2a2622" strokeWidth="1.4" />
            <circle cx="106" cy="64" r="8" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.4" />
            <ellipse cx="134" cy="68" rx="8" ry="20" fill="rgba(188,211,239,0.5)" stroke="#2a2622" strokeWidth="2" />
            {/* Fan to 2 workers */}
            <path d="M142 60 L164 42 M142 76 L164 96" stroke="#3d6b26" strokeWidth="2" />
            <rect x="164" y="28" width="38" height="28" rx="6" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="183" y="46" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">W1</text>
            <rect x="164" y="82" width="38" height="28" rx="6" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="183" y="100" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">W2</text>
            <text x="105" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3568">Huge scale · best-effort order</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[0].meta}</span>
        </button>

        {/* 2. FIFO Queue */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 1}
          data-point-now={idx === 1 ? "" : undefined}
          data-point-under={idx === 1 ? "" : undefined}
          onClick={() => pick(1)}
        >
          <div className={s.shapeHead}>
            <b>FIFO Queue</b>
            <span className={s.shapeBadge}>2 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 158" role="img" aria-label="FIFO queue delivers jobs 1, 2, 3 in strict sequence">
            <rect x="16" y="48" width="132" height="40" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            {[
              { x: 26, t: "#3" },
              { x: 66, t: "#2" },
              { x: 106, t: "#1" },
            ].map((j, ji) => (
              <g key={j.t}>
                <rect x={j.x} y="56" width="32" height="24" rx="5" fill={ji === 2 ? "#cfe5b8" : "#f3d48a"} stroke="#2a2622" strokeWidth="1.4" />
                <text x={j.x + 16} y="72" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">{j.t}</text>
              </g>
            ))}
            <path d="M148 68 H164" stroke="#6b4910" strokeWidth="2.2" />
            <rect x="164" y="50" width="38" height="36" rx="7" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
            <text x="183" y="72" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">W1</text>
            <text x="105" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">Exact order: #1 → #2 → #3</text>
          </svg>
          <span className={s.shapeMeta}>{SHAPES[1].meta}</span>
        </button>

        {/* 3. Dead-Letter Queue */}
        <button
          type="button"
          className={s.shapeCard}
          data-active={idx === 2}
          data-point-now={idx === 2 ? "" : undefined}
          data-point-under={idx === 2 ? "" : undefined}
          onClick={() => pick(2)}
        >
          <div className={s.shapeHead}>
            <b>Dead-Letter (DLQ)</b>
            <span className={s.shapeBadge}>3 of 3</span>
          </div>
          <svg className={s.svg} viewBox="0 0 210 158" role="img" aria-label="Poison message moves to DLQ after 3 failed retries">
            <rect x="14" y="34" width="90" height="30" rx="8" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
            <text x="59" y="53" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e3568">Main queue</text>
            <path d="M104 49 H148" stroke="#3d6b26" strokeWidth="2" />
            <text x="176" y="53" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">OK ✓</text>
            <path d="M59 64 V88" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" />
            <text x="98" y="80" fontSize="8.5" fontWeight="800" fill="#a8402f">3 fails!</text>
            <rect x="20" y="88" width="170" height="32" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
            <text x="105" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">DLQ: bad.json (alert!)</text>
            <text x="105" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7c271b">Main line never gets stuck</text>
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

/* ---------- 2. VISIBILITY TIMEOUT CONVEYOR (Step 3, 6 stages) ---------- */

const VIS_STAGES = [
  {
    label: "1 · Enqueue",
    msgState: "visible · waiting",
    timerPct: 0,
    timerText: "not claimed yet",
    tone: "good" as const,
    delivery: "0",
    lost: "No",
    wa: { state: "idle", text: "Worker A (idle)" },
    wb: { state: "idle", text: "Worker B (idle)" },
    note: "App drops msg-42 inside the queue cylinder. It is visible so any idle worker can grab it.",
  },
  {
    label: "2 · Lock 30 s",
    msgState: "hidden (in flight)",
    timerPct: 18,
    timerText: "30 s visibility lock running",
    tone: "good" as const,
    delivery: "1",
    lost: "No",
    wa: { state: "active", text: "Worker A holds it" },
    wb: { state: "idle", text: "Worker B (can't see)" },
    note: "Worker A grabs msg-42. Queue HIDES it for 30 s so Worker B does not duplicate the job!",
  },
  {
    label: "3 · A Crashes!",
    msgState: "hidden · no ACK",
    timerPct: 60,
    timerText: "Worker A died · 12 s left!",
    tone: "bad" as const,
    delivery: "1",
    lost: "Safe in queue!",
    wa: { state: "down", text: "Worker A CRASHED ✕" },
    wb: { state: "idle", text: "Worker B (waiting)" },
    note: "Worker A dies before sending ACK! Queue NEVER deletes the message — it just waits for the 30 s lock to expire.",
  },
  {
    label: "4 · Timer Expires",
    msgState: "visible again!",
    timerPct: 100,
    timerText: "30 s reached → UNLOCKED!",
    tone: "warn" as const,
    delivery: "1",
    lost: "No",
    wa: { state: "down", text: "Worker A (gone)" },
    wb: { state: "idle", text: "Worker B sees msg-42!" },
    note: "At 30 s the visibility lock ends, so msg-42 automatically reappears in the queue!",
  },
  {
    label: "5 · Retry #2",
    msgState: "hidden (retry #2)",
    timerPct: 25,
    timerText: "fresh 30 s lock for B",
    tone: "warn" as const,
    delivery: "2",
    lost: "No",
    wa: { state: "down", text: "Worker A (gone)" },
    wb: { state: "active", text: "Worker B running #2" },
    note: "Worker B claims msg-42 (delivery #2) with a brand-new 30 s visibility lock.",
  },
  {
    label: "6 · ACK & Delete",
    msgState: "deleted ✓",
    timerPct: 0,
    timerText: "completed & removed",
    tone: "good" as const,
    delivery: "2",
    lost: "Completed ✓",
    wa: { state: "down", text: "Worker A (gone)" },
    wb: { state: "ok", text: "Worker B ACKed ✓" },
    note: "B finishes the job FIRST and sends ACK — only NOW does the queue permanently delete msg-42!",
  },
];

export function QueueVisibilityScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), VIS_STAGES.length - 1);
  const st = VIS_STAGES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const wStyle = (state: string) =>
    state === "down"
      ? { fill: "#fce0dc", stroke: "#a8402f", ink: "#7c271b" }
      : state === "ok"
        ? { fill: "#cfe5b8", stroke: "#3d6b26", ink: "#244019" }
        : state === "active"
          ? { fill: "#fff3d6", stroke: "#b7852b", ink: "#6b4910" }
          : { fill: "#f2efe9", stroke: "#9c9083", ink: "#6f665c" };

  const waS = wStyle(st.wa.state);
  const wbS = wStyle(st.wb.state);

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Visibility timeout step">
          {VIS_STAGES.map((item, i) => (
            <button key={item.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" className={s.toggleBtn} data-on={idx === 2} onClick={() => pick(idx === 2 ? 5 : 2)}>
          {idx === 2 ? "Let Worker B finish" : "Simulate Worker A crash"}
        </button>
      </div>

      <div className={s.canvasCard} data-point-now="">
        <svg className={s.svg} viewBox="0 0 680 182" role="img" aria-label="Queue visibility timeout lifecycle with msg-42 moving from Worker A crash to Worker B ACK">
          {/* App */}
          <rect x="20" y="68" width="94" height="46" rx="11" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
          <text x="67" y="95" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">App API</text>
          <line x1="114" y1="91" x2="162" y2="91" stroke="#2a2622" strokeWidth="2.4" />

          {/* Queue Cylinder */}
          <path d="M 162 63 H 338 A 10 28 0 0 1 338 119 H 162 A 10 28 0 0 1 162 63 Z" fill="#fde7c9" stroke="#2a2622" strokeWidth="2" />
          <ellipse cx="162" cy="91" rx="10" ry="28" fill="#f4c892" stroke="#2a2622" strokeWidth="2" />
          <line x1="172" y1="71" x2="328" y2="71" stroke="rgba(255,255,255,0.85)" strokeWidth="3.5" strokeLinecap="round" />

          {/* msg-42 state inside cylinder */}
          <rect
            x="200"
            y="77"
            width="106"
            height="28"
            rx="14"
            fill={idx === 5 ? "#f2efe9" : idx === 1 || idx === 2 || idx === 4 ? "#f3d48a" : "#cfe5b8"}
            stroke="#2a2622"
            strokeWidth="1.8"
            strokeDasharray={idx === 5 ? "4 3" : undefined}
          />
          <text x="253" y="95" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2a2622">
            {idx === 5 ? "deleted ✓" : idx === 1 || idx === 2 || idx === 4 ? "msg-42 🔒" : "msg-42 visible"}
          </text>
          <ellipse cx="338" cy="91" rx="10" ry="28" fill="rgba(252,216,170,0.45)" stroke="#2a2622" strokeWidth="2" />
          <text x="250" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7a3b0e">Queue ({st.msgState})</text>

          {/* Delivery lines to Worker A and B */}
          <path d="M 348 80 C 394 80, 394 46, 444 46" fill="none" stroke={idx === 1 || idx === 2 ? "#a8402f" : "#c7beb2"} strokeWidth="2.4" strokeDasharray={idx === 2 ? "5 3" : undefined} />
          <path d="M 348 102 C 394 102, 394 134, 444 134" fill="none" stroke={idx >= 4 ? "#3d6b26" : "#c7beb2"} strokeWidth="2.4" />

          {/* Worker A */}
          <rect x="444" y="22" width="214" height="48" rx="12" fill={waS.fill} stroke={waS.stroke} strokeWidth="2.2" />
          <text x="551" y="51" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={waS.ink}>{st.wa.text}</text>

          {/* Worker B */}
          <rect x="444" y="110" width="214" height="48" rx="12" fill={wbS.fill} stroke={wbS.stroke} strokeWidth="2.2" />
          <text x="551" y="139" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={wbS.ink}>{st.wb.text}</text>
        </svg>

        <div className={s.meterWrap}>
          <div className={s.meterLabels}>
            <span>Visibility lock clock (0 s)</span>
            <span>{st.timerText}</span>
            <span>30 s expire</span>
          </div>
          <div className={s.meterTrack}>
            <div className={s.meterFill} data-tone={idx === 2 ? "bad" : idx === 3 || idx === 4 ? "warn" : undefined} style={{ width: `${st.timerPct}%` }} />
          </div>
        </div>
        <div style={{ marginTop: 10, padding: "7px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600 }}>
          {st.note}
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric} data-tone={idx === 2 ? "bad" : idx === 5 ? "good" : "warn"}>
          <dt>Message state</dt>
          <dd>{st.msgState}</dd>
        </div>
        <div className={s.metric}>
          <dt>Delivery #</dt>
          <dd>{st.delivery}</dd>
        </div>
        <div className={s.metric} data-tone={idx === 3 ? "warn" : undefined}>
          <dt>Lock timeout</dt>
          <dd>30 s</dd>
        </div>
        <div className={s.metric} data-tone="good">
          <dt>Work lost?</dt>
          <dd>{st.lost}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- 3. RETRY / BACKOFF / DLQ / SCALE (Step 4) ---------- */

const DLQ_RULES = [
  {
    id: "backoff",
    label: "1 · Retry + Backoff",
    badTitle: "Immediate hot retry loop (Risk)",
    goodTitle: "Fix: Exponential backoff + random jitter",
    badNote: "100 workers retrying instantly every millisecond hammer a recovering database and keep it DOWN!",
    goodNote: "Double the wait (1 s → 2 s → 4 s) plus random jitter so retries spread out cleanly.",
    tag: "Thundering Herd Fix",
    pointers: [
      { label: "Why Immediate Retries Hurt", text: "They double or triple traffic onto an already struggling service." },
      { label: "Exponential Backoff", text: "Wait 1 s, then 2 s, then 4 s, then 8 s before trying again." },
      { label: "Why Add Jitter?", text: "Random ms offset stops 1,000 workers waking up at the exact same second." },
      { label: "Interview Phrase", text: "“Always cap retries and use exponential backoff with jitter.”" },
    ],
    pro: "Gives downstream databases breathing room to recover gracefully.",
    con: "Slow jobs take a few extra seconds before succeeding or landing in DLQ.",
  },
  {
    id: "poison",
    label: "2 · Poison & DLQ",
    badTitle: "Infinite retry loop (Risk)",
    goodTitle: "Fix: Move to DLQ after 3 failed tries",
    badNote: "One corrupt JSON message fails forever — wasting worker CPU and blocking healthy customers!",
    goodNote: "After maxReceiveCount = 3, quarantine the bad message inside the Dead-Letter Queue and alert.",
    tag: "Poison Pill Defense",
    pointers: [
      { label: "What Is a Poison Message?", text: "A job that ALWAYS crashes code (bad JSON, deleted user, schema bug)." },
      { label: "Why Cap Retries?", text: "Retrying a bug 1,000 times never fixes it — it only burns workers." },
      { label: "DLQ Workflow", text: "Alert on DLQ > 0 → fix bug → inspect & safely replay messages." },
      { label: "Interview Phrase", text: "“Set maxReceiveCount to 3–5 and attach a monitored DLQ.”" },
    ],
    pro: "Healthy jobs stay fast while zero broken jobs disappear silently.",
    con: "DLQ needs an alarm and runbook so bad jobs aren't ignored forever.",
  },
  {
    id: "scale",
    label: "3 · Scale by Age",
    badTitle: "Autoscale only on CPU (Risk)",
    goodTitle: "Fix: Scale on Queue Depth & Oldest Age",
    badNote: "Workers stuck waiting on slow APIs show 10% CPU — autoscaler sleeps while backlog explodes!",
    goodNote: "Watch 'oldest message age' (e.g. > 30 s) and add workers automatically when jobs wait too long.",
    tag: "Autoscaling Signal",
    pointers: [
      { label: "Queue Depth", text: "How many messages are currently sitting waiting in line." },
      { label: "Oldest Message Age", text: "How long the front message has waited (the REAL user pain metric!)." },
      { label: "When to Scale Up", text: "When arrivals > worker speed and message age climbs past SLO." },
      { label: "Interview Phrase", text: "“Scale queue workers on oldest-message age, not just CPU.”" },
    ],
    pro: "Workers scale up right when backlog builds — even if CPU looks low.",
    con: "Scaling down too aggressively during a spike can cause thrashing.",
  },
] as const;

function DlqSvg({ id, kind }: { id: "backoff" | "poison" | "scale"; kind: "bad" | "good" }) {
  if (id === "backoff" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="Hot retry loop slams recovering database">
        <rect x="8" y="16" width="120" height="36" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="68" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">100 workers</text>
        <path d="M128 24 H392 M128 34 H392 M128 44 H392" stroke="#a8402f" strokeWidth="2.2" />
        <text x="260" y="16" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">retry immediately! retry! retry!</text>
        <rect x="392" y="14" width="234" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="509" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">DB stays crushed! 💥</text>
      </svg>
    );
  }
  if (id === "backoff" && kind === "good") {
    return (
      <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="Exponential backoff with jitter waits 1s, 2s, 4s then succeeds">
        <rect x="8" y="16" width="90" height="36" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
        <text x="53" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Try 1</text>
        <text x="130" y="38" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#3d6b26">1 s + jtr →</text>
        <rect x="164" y="16" width="90" height="36" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
        <text x="209" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Try 2</text>
        <text x="286" y="38" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#3d6b26">2 s + jtr →</text>
        <rect x="320" y="16" width="90" height="36" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
        <text x="365" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Try 3</text>
        <text x="440" y="38" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#3d6b26">4 s →</text>
        <rect x="466" y="14" width="160" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
        <text x="546" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">DB recovers ✓</text>
      </svg>
    );
  }
  if (id === "poison" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="Poison message loops infinitely and blocks healthy queue items">
        <rect x="8" y="16" width="136" height="36" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
        <text x="76" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">bad.json ↻ forever</text>
        <path d="M144 34 H390" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" />
        <text x="267" y="25" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">eats worker CPU non-stop</text>
        <rect x="390" y="14" width="236" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="508" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">Healthy jobs starved! 💥</text>
      </svg>
    );
  }
  if (id === "poison" && kind === "good") {
    return (
      <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="After 3 tries poison message moves to DLQ while main queue stays healthy">
        <rect x="8" y="16" width="128" height="36" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
        <text x="72" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">bad.json (3 fails)</text>
        <path d="M136 34 H216" stroke="#3d6b26" strokeWidth="2.2" />
        <text x="176" y="25" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">move</text>
        <rect x="216" y="14" width="184" height="40" rx="9" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="308" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">DLQ + Pager Alert 🔔</text>
        <path d="M400 34 H444" stroke="#3d6b26" strokeWidth="2.2" />
        <rect x="444" y="14" width="182" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
        <text x="535" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Main queue flows ✓</text>
      </svg>
    );
  }
  if (id === "scale" && kind === "bad") {
    return (
      <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="Autoscaler watches low CPU and misses growing queue age">
        <rect x="8" y="16" width="150" height="36" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
        <text x="83" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Workers: CPU 10%</text>
        <path d="M158 34 H238" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" />
        <rect x="238" y="16" width="158" height="36" rx="9" fill="#f2efe9" stroke="#2a2622" strokeWidth="1.8" />
        <text x="317" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6f665c">Autoscaler: sleeps!</text>
        <path d="M396 34 H438" stroke="#a8402f" strokeWidth="2.2" />
        <rect x="438" y="14" width="188" height="40" rx="10" fill="#f3c9c2" stroke="#a8402f" strokeWidth="2" />
        <text x="532" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">Age hits 20 min! 💥</text>
      </svg>
    );
  }
  return (
    <svg className={s.svg} viewBox="0 0 640 68" role="img" aria-label="Autoscaler watches oldest message age and spawns more workers">
      <rect x="8" y="16" width="174" height="36" rx="9" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
      <text x="95" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Oldest msg age &gt; 30 s</text>
      <path d="M182 34 H240" stroke="#3d6b26" strokeWidth="2.2" />
      <rect x="240" y="16" width="166" height="36" rx="9" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
      <text x="323" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Scale: 2 → 10 workers</text>
      <path d="M406 34 H448" stroke="#3d6b26" strokeWidth="2.2" />
      <rect x="448" y="14" width="178" height="40" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
      <text x="537" y="38" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Backlog drains ✓</text>
    </svg>
  );
}

export function QueueDlqScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DLQ_RULES.length - 1);
  const r = DLQ_RULES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Queue reliability rule">
          {DLQ_RULES.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a rule or press Next</span>
      </div>

      <div className={s.riskStack} data-point-now="">
        <div className={s.riskBox} data-kind="bad">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13, color: "#7c271b" }}>{r.badTitle}</b>
            <span className={s.riskTag}>Risk</span>
          </div>
          <DlqSvg id={r.id} kind="bad" />
          <p>{r.badNote}</p>
        </div>

        <div className={s.riskBox} data-kind="good">
          <div className={s.riskHead}>
            <b style={{ fontSize: 13, color: "#244019" }}>{r.goodTitle}</b>
            <span className={s.riskTag}>Fix</span>
          </div>
          <DlqSvg id={r.id} kind="good" />
          <p>{r.goodNote}</p>
        </div>
      </div>

      <div className={s.detailCard} role="region" aria-label={`${r.label} rule of thumb`}>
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
    id: "pdf",
    title: "Generate PDF invoice",
    signal: "Slow 3 s job, reply now",
    bestFit: "Standard Queue",
    why: "Return 202 Accepted in 20 ms while background workers build and email the PDF smoothly.",
    reconsider: "If user literally must download the PDF before leaving the screen, poll or stream status.",
  },
  {
    id: "ledger",
    title: "Bank ledger transfers",
    signal: "Exact order per account",
    bestFit: "FIFO Queue",
    why: "Deposit must run before Withdrawal for account #99 — strict order + deduplication ID.",
    reconsider: "If order across different accounts doesn't matter, partition by accountId for speed.",
  },
  {
    id: "poison",
    title: "Bad job keeps crashing",
    signal: "Fails 3× in a row",
    bestFit: "DLQ + Alert",
    why: "Move the poison message out of the main line after 3 tries so healthy orders keep flowing.",
    reconsider: "Transient 503 blips should retry with backoff before hitting the DLQ.",
  },
  {
    id: "sync",
    title: "Show live stock count",
    signal: "Caller needs reply NOW",
    bestFit: "Direct call",
    why: "A queue cannot give an instant answer in the same HTTP request — just query stock directly!",
    reconsider: "If eventual consistency is okay, read from a cached projection instead.",
  },
] as const;

export function QueueChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
        {c.id === "pdf" && (
          <svg className={s.svg} viewBox="0 0 640 94" role="img" aria-label="API replies 202 immediately while workers build PDF">
            <rect x="24" y="24" width="120" height="44" rx="10" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="84" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Checkout API</text>
            <text x="84" y="59" textAnchor="middle" fontSize="8.8" fill="#1e3568">202 in 20 ms ✓</text>
            <path d="M144 46 H220" stroke="#3d6b26" strokeWidth="2.4" />
            <rect x="220" y="24" width="180" height="44" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <text x="310" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">PDF Queue (jobs)</text>
            <path d="M400 46 H468" stroke="#3d6b26" strokeWidth="2.4" />
            <rect x="468" y="24" width="148" height="44" rx="10" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="542" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">3 PDF Workers</text>
          </svg>
        )}
        {c.id === "ledger" && (
          <svg className={s.svg} viewBox="0 0 640 94" role="img" aria-label="FIFO queue processes Deposit then Withdraw strictly in order">
            <rect x="24" y="24" width="116" height="44" rx="10" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="82" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Bank API</text>
            <path d="M140 46 H190" stroke="#6b4910" strokeWidth="2.4" />
            <rect x="190" y="22" width="246" height="48" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <rect x="202" y="34" width="102" height="24" rx="5" fill="#f3d48a" stroke="#2a2622" strokeWidth="1.4" />
            <text x="253" y="50" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">2. Withdraw</text>
            <rect x="318" y="34" width="104" height="24" rx="5" fill="#cfe5b8" stroke="#2a2622" strokeWidth="1.4" />
            <text x="370" y="50" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">1. Deposit ✓</text>
            <path d="M436 46 H480" stroke="#3d6b26" strokeWidth="2.4" />
            <rect x="480" y="24" width="136" height="44" rx="10" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="548" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Ledger svc</text>
          </svg>
        )}
        {c.id === "poison" && (
          <svg className={s.svg} viewBox="0 0 640 94" role="img" aria-label="Failed message moves after 3 tries to DLQ for engineer inspection">
            <rect x="24" y="24" width="132" height="44" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
            <text x="90" y="50" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c271b">corrupt.json (3×)</text>
            <path d="M156 46 H228" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="4 3" />
            <rect x="228" y="24" width="176" height="44" rx="10" fill="#f2eaf9" stroke="#2a2622" strokeWidth="2" />
            <text x="316" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">DLQ + Alert 🔔</text>
            <path d="M404 46 H468" stroke="#3d6b26" strokeWidth="2.4" />
            <rect x="468" y="24" width="148" height="44" rx="10" fill="#cfe5b8" stroke="#3d6b26" strokeWidth="2" />
            <text x="542" y="50" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#244019">Fix & Replay ✓</text>
          </svg>
        )}
        {c.id === "sync" && (
          <svg className={s.svg} viewBox="0 0 640 94" role="img" aria-label="Product page makes direct call to Stock service for instant reply">
            <rect x="64" y="24" width="140" height="44" rx="10" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="134" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Product page</text>
            <path d="M204 38 H434" stroke="#2f4f9a" strokeWidth="2.4" />
            <text x="319" y="30" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1e3568">GET /stock/42 →</text>
            <path d="M434 54 H204" stroke="#3d6b26" strokeWidth="2.4" strokeDasharray="5 3" />
            <text x="319" y="72" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">← 7 in stock (now!)</text>
            <rect x="434" y="24" width="142" height="44" rx="10" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="505" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Stock svc</text>
          </svg>
        )}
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
