"use client";

/*
 * Bespoke white-stage visual scenes for Distributed ID Generation:
 *   1. IdGenPillarsScene    (Step 1, moments: 3) — 3 pillars (UUID, DB Tickets, Snowflake ID) + dynamic At a glance card
 *   2. IdGenSnowflakeScene  (Step 2, moments: 7) — 64-bit Snowflake bit-layout bar, live bit math, max scale & full example
 *   3. IdGenHazardsScene    (Step 3, moments: 5) — 5 real-world failure modes (Clock Drift, Seq Overflow, ID Reuse, JS 53-bit, ID Guessing)
 *   4. IdGenApproachesScene (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (UUID v4/v7, Ticket Server, Snowflake, ULID/KSUID)
 *   5. IdGenChooseScene     (Step 5, moments: 4) — 4 real-world cases + animated winning lane
 *   6. IdGenInterviewScene  (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./IdGenScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE ID PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const IDGEN_PILLARS = [
  {
    id: "client" as const,
    title: "1 · UUID",
    iconType: "svg" as const,
    icon: "",
    badge: "1 of 3",
    meta: "Every server rolls a 128-bit Universally Unique Identifier locally with zero network calls",
    heading: "UUID (Universally Unique Identifier) — At a glance",
    tag: "Zero Coordination · 128-bit",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Handing every cashier a giant 36-character random stamp — no two people will ever pick the same code even without talking.",
      },
      {
        label: "UUID v4 (Random)",
        text: "122 random bits: zero central server needed and unguessable, but random inserts fragment database B-Tree (Balanced Tree) indexes.",
      },
      {
        label: "UUID v7 (Time-Ordered)",
        text: "Puts a 48-bit Unix ms (millisecond) timestamp in front of random bits so rows append neatly in time order.",
      },
      {
        label: "Storage footprint",
        text: "128 bits (16 bytes binary or 36 bytes as text) — twice the size of a 64-bit integer primary key.",
      },
    ],
    pro: "Zero network hops, zero single point of failure, and works offline on mobile clients or across 100 regions immediately.",
    con: "UUID v4 random keys cause B-Tree (Balanced Tree) page splits and larger indexes; prefer UUID v7 for database primary keys.",
  },
  {
    id: "warn" as const,
    title: "2 · DB Tickets",
    iconType: "img" as const,
    icon: "/icons/idgen/clock-worker.jpg",
    badge: "2 of 3",
    meta: "Central Database auto-increment servers hand out clean 64-bit integers using odd/even offsets",
    heading: "DB (Database) Ticket Servers — At a glance",
    tag: "Simple 64-bit · Odd/Even",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Two deli ticket dispensers: Dispenser 1 prints odd numbers (1, 3, 5) and Dispenser 2 prints even numbers (2, 4, 6).",
      },
      {
        label: "How Flickr scaled it",
        text: "Set auto_increment_increment = K (server count) and give each database a unique starting offset (1..K).",
      },
      {
        label: "Batching trick",
        text: "App servers reserve a block of 1,000 IDs in one DB (Database) write and hand them out from RAM (Random Access Memory).",
      },
      {
        label: "Scaling limit",
        text: "Adding or removing ticket servers changes K, and cross-region network calls add latency compared to local generation.",
      },
    ],
    pro: "Super simple to build with MySQL or PostgreSQL and produces compact 64-bit numeric keys that keep indexes small.",
    con: "Introduces a shared DB (Database) dependency, extra network round-trips, and tricky rebalancing if you add more regions.",
  },
  {
    id: "db" as const,
    title: "3 · Snowflake ID",
    iconType: "img" as const,
    icon: "/icons/idgen/snowflake-id.jpg",
    badge: "3 of 3",
    meta: "Each worker packs timestamp + machine ID + sequence into one sortable 64-bit integer locally",
    heading: "Snowflake ID (64-bit Time-Sorted Integer) — At a glance",
    tag: "Fast · Time-Sorted · 64-bit",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A race bib stamped with exact millisecond + stadium gate + runner number — globally unique and naturally sorted by time.",
      },
      {
        label: "Exact bit layout",
        text: "1 sign bit + 41 timestamp bits (~69 years) + 10 datacenter/worker bits (1,024 nodes) + 12 sequence bits (4,096/ms).",
      },
      {
        label: "Database super-power",
        text: "Fits in a single 8-byte BIGINT column and appends cleanly at the right edge of B-Tree (Balanced Tree) indexes.",
      },
      {
        label: "Operational guardrails",
        text: "Must guard against NTP (Network Time Protocol) clock drift backwards and serialize as strings in JSON (JavaScript Object Notation).",
      },
    ],
    pro: "Generates over 4 million sortable 64-bit IDs per millisecond across 1,024 workers with zero database round-trips.",
    con: "Requires assigning unique worker IDs (via ZooKeeper or etcd) and handling backwards system clock jumps safely.",
  },
] as const;

function UuidPastelBadge() {
  return (
    <svg className={s.svgIconBadge} viewBox="0 0 70 70" role="img" aria-label="UUID 128-bit random identifier badge">
      <rect x="7" y="7" width="56" height="56" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.2" />
      <rect x="14" y="16" width="42" height="14" rx="5" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
      <text x="35" y="26.5" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#1e3568">9b1d-4f2a</text>
      <rect x="14" y="34" width="19" height="20" rx="5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
      <circle cx="20.5" cy="40.5" r="2" fill="#6b4910" />
      <circle cx="26.5" cy="47.5" r="2" fill="#6b4910" />
      <rect x="37" y="34" width="19" height="20" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
      <text x="46.5" y="47.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#244019">128b</text>
    </svg>
  );
}

export function IdGenPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), IDGEN_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = IDGEN_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Compare the 3 pillars of Distributed ID (Identifier) Generation — UUID (Universally Unique Identifier), DB (Database) Ticket Servers, and 64-bit Snowflake IDs — so you know how scale breaks auto-increment.
        </span>
      </div>

      <div className={s.grid3}>
        {IDGEN_PILLARS.map((t, i) => {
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
              {t.iconType === "svg" ? (
                <UuidPastelBadge />
              ) : (
                <img src={t.icon} alt={t.title} className={s.clayIcon} />
              )}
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

        {/* Synced animated mini overview SVG */}
        <div className={s.miniVisualBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="UUID overview showing three independent servers generating 128-bit IDs locally with zero network hops">
              <path d="M 150 59 L 252 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 412 59 L 474 33" stroke="#1e3568" strokeWidth="2" fill="none" />
              <path d="M 412 59 L 474 85" stroke="#244019" strokeWidth="2" fill="none" />
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 150 59 L 252 59" />
              </circle>
              <circle r="3.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 412 59 L 474 85" />
              </circle>

              <rect x="16" y="24" width="134" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Any App Node</text>
              <text x="83" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">0 network hops ✓</text>

              <rect x="252" y="24" width="160" height="70" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.6" />
              <text x="332" y="51" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">128-bit Generator</text>
              <text x="332" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3568">3.4 × 10^38 space</text>

              <rect x="474" y="10" width="190" height="44" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="569" y="29" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">UUID v4 (Random)</text>
              <text x="569" y="44" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Hurts B-Tree page locality</text>

              <rect x="474" y="64" width="190" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="569" y="83" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">UUID v7 (Time Prefix)</text>
              <text x="569" y="98" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">48b ms + random · DB friendly ✓</text>
            </svg>
          )}
          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Database Ticket Servers using odd and even auto-increment offsets to hand out 64-bit IDs">
              <path d="M 150 59 L 222 33" stroke="#b7852b" strokeWidth="2.1" fill="none" />
              <path d="M 150 59 L 222 85" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 426 33 L 486 59" stroke="#b7852b" strokeWidth="2" fill="none" />
              <path d="M 426 85 L 486 59" stroke="#1e3568" strokeWidth="2" fill="none" />
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 150 59 L 222 33" />
              </circle>
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 150 59 L 222 85" />
              </circle>

              <rect x="16" y="24" width="134" height="70" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.6" />
              <text x="83" y="54" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#2a2622">App Workers</text>
              <text x="83" y="72" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">Ask DB for IDs</text>

              <rect x="222" y="10" width="204" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="324" y="29" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">Ticket DB 1 (Step +2, Start 1)</text>
              <text x="324" y="44" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Issues: 1, 3, 5, 7, 9 ...</text>

              <rect x="222" y="64" width="204" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="324" y="83" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Ticket DB 2 (Step +2, Start 2)</text>
              <text x="324" y="98" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Issues: 2, 4, 6, 8, 10 ...</text>

              <rect x="486" y="24" width="178" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="575" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Clean 64-bit Ints</text>
              <text x="575" y="69" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Watch: DB network hop</text>
            </svg>
          )}
          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Snowflake 64-bit generator combining timestamp, machine ID, and sequence into one sortable integer">
              <path d="M 156 59 L 210 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 470 59 L 516 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 156 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 470 59 L 516 59" />
              </circle>

              <rect x="16" y="24" width="140" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="86" y="52" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Worker #17</text>
              <text x="86" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Local RAM · 0 DB hop</text>

              {/* Mini 64-bit bar */}
              <rect x="210" y="24" width="260" height="70" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="340" y="42" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">64-bit Snowflake Layout</text>
              <rect x="220" y="50" width="18" height="28" rx="5" fill="#fbfaf7" stroke="#6f665c" strokeWidth="1.2" />
              <text x="229" y="68" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#6f665c">0</text>
              <rect x="242" y="50" width="110" height="28" rx="5" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
              <text x="297" y="68" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">41b Time (ms)</text>
              <rect x="356" y="50" width="52" height="28" rx="5" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
              <text x="382" y="68" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#4f3285">10b Node</text>
              <rect x="412" y="50" width="48" height="28" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
              <text x="436" y="68" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">12b Seq</text>

              <rect x="516" y="24" width="148" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="590" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">4,096 / ms</text>
              <text x="590" y="70" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#244019">Time-sorted 8B int ✓</text>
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
 * 2. STEP 2 — SNOWFLAKE 64-BIT ANATOMY (moments: 7)
 * ========================================================================== */

const SNOWFLAKE_STEPS = [
  {
    pill: "1 · What",
    state: "64 bits · 5 fields",
    tone: "info" as const,
    note: "Snowflake packs a 64-bit signed integer into 5 clean bit ranges: 1 Sign bit (always 0 so IDs stay positive), 41 Timestamp bits, 5 Data Center (DC) bits, 5 Worker bits, and 12 Sequence bits — sortable by creation time with zero database coordination!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "1 DB vs 1,024 nodes",
    tone: "warn" as const,
    note: "A single database auto_increment column becomes a write bottleneck and SPOF (Single Point of Failure) once you shard across multiple machines or regions. Twitter, Discord, and Instagram use Snowflake-style IDs so every microservice generates sortable 64-bit keys locally in RAM (Random Access Memory).",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Sign & Time",
    state: "1b + 41b ≈ 69.7 yrs",
    tone: "info" as const,
    note: "Bit 63 is always 0 (positive signed 64-bit integer). The next 41 bits store milliseconds since a custom epoch (for example, 2020-01-01): 2^41 - 1 = 2,199,023,255,551 ms (milliseconds) ≈ 69.7 years before rollover!",
    anchor: { x: 205, y: 18 },
  },
  {
    pill: "4 · Region/Node",
    state: "5b DC + 5b Worker",
    tone: "db" as const,
    note: "10 bits identify the machine without any cross-node chat: 5 bits for Data Center (DC) give 2^5 = 32 regions, and 5 bits for Worker give 2^5 = 32 machines per region — 32 × 32 = 1,024 independent generators!",
    anchor: { x: 432, y: 18 },
  },
  {
    pill: "5 · Sequence",
    state: "12b = 4,096 / ms",
    tone: "ok" as const,
    note: "The final 12 bits hold a per-millisecond counter starting at 0 and incrementing up to 2^12 - 1 = 4,095. One single worker can mint 4,096 unique IDs every millisecond (4.096 million IDs/sec) and resets to 0 on the next millisecond tick!",
    anchor: { x: 586, y: 18 },
  },
  {
    pill: "6 · Max Scale",
    state: "4.19M IDs / ms",
    tone: "ok" as const,
    note: "Multiply the pieces together: 32 Data Centers × 32 Workers × 4,096 IDs/ms = 4,194,304 IDs per millisecond (~4.19 billion IDs per second globally) — all fitting inside an 8-byte BIGINT column!",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "7 · Full Example",
    state: "Live bit-shift math",
    tone: "db" as const,
    note: "Take Δt = 175,000,000,000 ms (since custom epoch), DC = 3, Worker = 17, Sequence = 42. Bit-shift each field left: (Δt << 22) | (3 << 17) | (17 << 12) | 42 = 734,003,200,462,890 — one compact, time-ordered 64-bit integer!",
    anchor: { x: 340, y: 254 },
  },
] as const;

const BIT_SEGMENTS = [
  { key: "sign", label: "Sign", bits: "1b", x: 24, w: 36, fill: "#fbfaf7", stroke: "#6f665c", text: "#4f473f", bitSample: "0", range: "Always 0" },
  { key: "time", label: "41b Timestamp (ms)", bits: "41b", x: 64, w: 266, fill: "#dfebf9", stroke: "#1e3568", text: "#1e3568", bitSample: "00101000...101100", range: "~69.7 yrs" },
  { key: "dc", label: "5b DC", bits: "5b", x: 334, w: 74, fill: "#f2eaf9", stroke: "#4f3285", text: "#4f3285", bitSample: "00011", range: "0..31" },
  { key: "worker", label: "5b Worker", bits: "5b", x: 412, w: 86, fill: "#fde9ef", stroke: "#7b2541", text: "#7b2541", bitSample: "10001", range: "0..31" },
  { key: "seq", label: "12b Sequence", bits: "12b", x: 502, w: 154, fill: "#e2f2d7", stroke: "#244019", text: "#244019", bitSample: "000000101010", range: "0..4,095" },
] as const;

export function IdGenSnowflakeScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SNOWFLAKE_STEPS.length - 1);
  const step = SNOWFLAKE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const isSegActive = (key: string) => {
    if (idx === 0 || idx === 5 || idx === 6) return true;
    if (idx === 2) return key === "sign" || key === "time";
    if (idx === 3) return key === "dc" || key === "worker";
    if (idx === 4) return key === "seq";
    return false;
  };

  const badgeTone =
    idx === 0 || idx === 2 ? "client" : idx === 1 ? "warn" : idx === 3 || idx === 6 ? "db" : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Dissect every bit of a 64-bit Snowflake ID: 1 Sign bit + 41 Timestamp bits + 5 Data Center (DC) bits + 5 Worker bits + 12 Sequence bits — and watch how bit-shifting creates sortable integers at 4.19M IDs/ms (milliseconds).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>64-Bit Snowflake Anatomy &amp; Bit Math</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Color-coded 64-bit Snowflake bit-layout bar showing Sign, Timestamp, Data Center, Worker, and Sequence segments with live decimal math">
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 2: WHY & WHERE (Single DB bottleneck vs 1,024 Snowflake Workers) */}
              {idx === 1 ? (
                <>
                  <path d="M 232 98 L 288 98" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 232 98 L 288 98" />
                  </circle>
                  <text x="260" y="86" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">Shard →</text>

                  {/* Left: Single DB Auto-Increment */}
                  <rect x="20" y="20" width="212" height="156" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <image href="/icons/idgen/clock-worker.jpg" x="98" y="30" width="56" height="56" style={{ mixBlendMode: "multiply" }} />
                  <text x="126" y="102" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">1-DB Auto-Increment</text>
                  <text x="126" y="119" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Lock contention &amp; SPOF</text>
                  <rect x="38" y="132" width="176" height="28" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="126" y="150" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#a8402f">Breaks across sharded DBs ✕</text>

                  {/* Right: Distributed Snowflake Workers */}
                  <rect x="288" y="20" width="372" height="156" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="474" y="43" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    Snowflake: Independent Local Workers ✓
                  </text>
                  <text x="474" y="59" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Used by Twitter/X, Discord, Instagram &amp; global order systems:
                  </text>

                  <rect x="306" y="72" width="162" height="40" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="387" y="89" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Zero DB Round-Trip</text>
                  <text x="387" y="103" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">Generated in RAM (&lt;1 µs)</text>

                  <rect x="480" y="72" width="162" height="40" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="561" y="89" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">B-Tree Friendly</text>
                  <text x="561" y="103" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Roughly time-sorted inserts</text>

                  <rect x="306" y="122" width="162" height="40" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="387" y="139" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Compact 8-Byte Int</text>
                  <text x="387" y="153" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">Half the size of 16B UUID</text>

                  <rect x="480" y="122" width="162" height="40" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="561" y="139" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Multi-Region Ready</text>
                  <text x="561" y="153" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#5b534a">Up to 32 Data Centers</text>

                  {/* Bottom summary bar */}
                  <rect x="20" y="190" width="640" height="62" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
                  <text x="340" y="213" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                    Core Goal: Unique + Time-Sortable + 64-bit Numeric + High Availability
                  </text>
                  <text x="340" y="234" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">
                    Every worker holds its own 10-bit Machine ID so zero coordination is needed per request ✓
                  </text>
                </>
              ) : (
                <>
                  {/* 64-BIT SNOWFLAKE BIT-LAYOUT BAR (Steps 1, 3, 4, 5, 6, 7) */}
                  <rect x="16" y="22" width="648" height="106" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="30" y="42" fontSize="10.2" fontWeight="800" fill="#2a2622">
                    64-BIT SNOWFLAKE BIT LAYOUT (MSB Bit 63 → LSB Bit 0)
                  </text>
                  <text x="650" y="42" textAnchor="end" fontSize="9.6" fontWeight="800" fill="#6f665c">
                    Total: 1 + 41 + 5 + 5 + 12 = 64 bits (8 bytes)
                  </text>

                  {/* Animated pulse along the bit-bar rail painted BEFORE segments */}
                  <path d="M 34 80 L 646 80" stroke="#e2d6c6" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="-0.4s" path="M 34 80 L 646 80" />
                  </circle>

                  {/* 5 Color-Coded Bit Segments */}
                  {BIT_SEGMENTS.map((seg) => {
                    const active = isSegActive(seg.key);
                    return (
                      <g key={seg.key} opacity={active ? 1 : 0.32}>
                        <rect
                          x={seg.x}
                          y="52"
                          width={seg.w}
                          height="56"
                          rx="9"
                          fill={seg.fill}
                          stroke={seg.stroke}
                          strokeWidth={active ? "2.2" : "1.3"}
                        />
                        <text x={seg.x + seg.w / 2} y="70" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={seg.text}>
                          {seg.label}
                        </text>
                        <text x={seg.x + seg.w / 2} y="86" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#2a2622">
                          {seg.bitSample}
                        </text>
                        <text x={seg.x + seg.w / 2} y="100" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#5b534a">
                          {seg.range}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bit index ruler */}
                  <text x="42" y="121" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6f665c">63</text>
                  <text x="197" y="121" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e3568">62 ──────── 22</text>
                  <text x="371" y="121" textAnchor="middle" fontSize="8" fontWeight="700" fill="#4f3285">21..17</text>
                  <text x="455" y="121" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7b2541">16..12</text>
                  <text x="579" y="121" textAnchor="middle" fontSize="8" fontWeight="700" fill="#244019">11 ──── 0</text>

                  {/* Lower detail panel per step */}
                  {idx === 0 && (
                    <>
                      <rect x="16" y="142" width="648" height="110" rx="14" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.6" />
                      <image href="/icons/idgen/snowflake-id.jpg" x="30" y="162" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                      <text x="114" y="168" fontSize="11.8" fontWeight="800" fill="#2a2622">
                        Why Putting Timestamp First Is Genius:
                      </text>
                      <text x="114" y="188" fontSize="9.8" fontWeight="700" fill="#1e3568">
                        • Higher bits = time → newer IDs are always larger numbers (sortable by ORDER BY id!)
                      </text>
                      <text x="114" y="207" fontSize="9.8" fontWeight="700" fill="#4f3285">
                        • Middle 10 bits = Data Center + Worker → guarantees zero collisions across machines
                      </text>
                      <text x="114" y="226" fontSize="9.8" fontWeight="700" fill="#244019">
                        • Lowest 12 bits = Sequence → absorbs up to 4,096 requests in the exact same millisecond ✓
                      </text>
                    </>
                  )}

                  {idx === 2 && (
                    <>
                      <rect x="16" y="142" width="184" height="110" rx="14" fill="#fbfaf7" stroke="#6f665c" strokeWidth="1.6" />
                      <text x="108" y="168" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">1b Sign Bit = 0</text>
                      <text x="108" y="190" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">Reserved for signed</text>
                      <text x="108" y="206" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#5b534a">64-bit BIGINT languages</text>
                      <rect x="34" y="218" width="148" height="22" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                      <text x="108" y="233" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Never negative ✓</text>

                      <rect x="214" y="142" width="450" height="110" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                      <text x="439" y="167" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">
                        41-Bit Millisecond Timestamp Math (Custom Epoch)
                      </text>
                      <rect x="234" y="178" width="410" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                      <text x="439" y="197" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">
                        2^41 − 1 = 2,199,023,255,551 ms ÷ (1000 × 60 × 60 × 24 × 365.25) ≈ 69.7 Years
                      </text>
                      <text x="439" y="232" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#1e3568">
                        Tip: Use your launch date (e.g., 2020-01-01) instead of 1970 so you get the full ~69 years!
                      </text>
                    </>
                  )}

                  {idx === 3 && (
                    <>
                      <rect x="16" y="142" width="314" height="110" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                      <text x="173" y="168" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">
                        5b Data Center (DC) = 32 Regions
                      </text>
                      <text x="173" y="190" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                        2^5 = 32 possible Data Center IDs (0 to 31)
                      </text>
                      <rect x="40" y="206" width="266" height="30" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                      <text x="173" y="225" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">
                        Example: us-east = 3 (binary 00011)
                      </text>

                      <rect x="346" y="142" width="318" height="110" rx="14" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                      <text x="505" y="168" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7b2541">
                        5b Worker ID = 32 Nodes / Region
                      </text>
                      <text x="505" y="190" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                        32 DCs × 32 Workers = 1,024 Total Nodes
                      </text>
                      <rect x="370" y="206" width="270" height="30" rx="9" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                      <text x="505" y="225" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">
                        Assigned at startup via ZooKeeper / etcd lease
                      </text>
                    </>
                  )}

                  {idx === 4 && (
                    <>
                      <rect x="16" y="142" width="648" height="110" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                      <text x="340" y="167" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">
                        12-Bit Per-Millisecond Sequence Counter (0 → 4,095)
                      </text>
                      {/* Animated sequence counter chips */}
                      {[
                        { x: 40, t: "t = 100ms · seq 0", w: 128 },
                        { x: 184, t: "t = 100ms · seq 1", w: 128 },
                        { x: 328, t: "t = 100ms · seq 4095", w: 146 },
                        { x: 490, t: "t = 101ms · reset 0 ✓", w: 150 },
                      ].map((chip, ci) => (
                        <g key={chip.t}>
                          <rect x={chip.x} y="182" width={chip.w} height="30" rx="9" fill={ci === 3 ? "#fff3d6" : "#fff"} stroke={ci === 3 ? "#b7852b" : "#244019"} strokeWidth="1.4" />
                          <text x={chip.x + chip.w / 2} y="201" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={ci === 3 ? "#6b4910" : "#244019"}>
                            {chip.t}
                          </text>
                        </g>
                      ))}
                      <text x="340" y="236" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">
                        1 worker = 2^12 = 4,096 IDs/ms = 4,096,000 IDs/second without touching any database!
                      </text>
                    </>
                  )}

                  {idx === 5 && (
                    <>
                      <rect x="16" y="142" width="648" height="110" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                      <text x="340" y="167" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#2a2622">
                        Global Max Throughput Capacity Formula
                      </text>
                      <rect x="34" y="180" width="144" height="44" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                      <text x="106" y="199" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4f3285">32 DCs</text>
                      <text x="106" y="214" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">5 bits</text>

                      <text x="193" y="207" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2a2622">×</text>

                      <rect x="208" y="180" width="144" height="44" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.4" />
                      <text x="280" y="199" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7b2541">32 Workers</text>
                      <text x="280" y="214" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">5 bits (1,024 nodes)</text>

                      <text x="367" y="207" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2a2622">×</text>

                      <rect x="382" y="180" width="118" height="44" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                      <text x="441" y="199" textAnchor="middle" fontSize="11" fontWeight="900" fill="#244019">4,096 / ms</text>
                      <text x="441" y="214" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">12 bits</text>

                      <text x="513" y="207" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2a2622">=</text>

                      <rect x="526" y="180" width="122" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                      <text x="587" y="199" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6b4910">4.19M / ms</text>
                      <text x="587" y="214" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">4.19B / sec ✓</text>

                      <text x="340" y="242" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                        More than enough for global payment, messaging, and social-feed workloads
                      </text>
                    </>
                  )}

                  {idx === 6 && (
                    <>
                      <rect x="16" y="142" width="648" height="110" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                      <text x="340" y="166" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">
                        Full Bit-Shift Assembly Example
                      </text>
                      <rect x="32" y="176" width="616" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                      <text x="340" y="195" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                        id = (175,000,000,000 &lt;&lt; 22) | (3 &lt;&lt; 17) | (17 &lt;&lt; 12) | 42
                      </text>
                      <rect x="132" y="214" width="416" height="28" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                      <text x="340" y="232" textAnchor="middle" fontSize="10.8" fontWeight="900" fill="#244019">
                        Decimal Output: 734003200462890 (fits in 64-bit BIGINT ✓)
                      </text>
                    </>
                  )}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Snowflake 64-bit steps">
                {SNOWFLAKE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />41b Timestamp</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />5b Data Center</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />5b Worker</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />12b Sequence</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SNOWFLAKE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — PRODUCTION HAZARDS & FIXES (moments: 5)
 * ========================================================================== */

const HAZARD_STEPS = [
  {
    pill: "1 · Clock Drift",
    state: "NTP jumps backwards",
    tone: "bad" as const,
    problemTitle: "NTP (Network Time Protocol) Clock Moves Backwards",
    problemLines: [
      "Server clock syncs back by −15 ms (milliseconds)",
      "Worker repeats an old timestamp + sequence = DUPLICATE ID!",
    ],
    fixTitle: "Guard & Recover Safely",
    fixLines: [
      "Tiny drift (<5 ms): wait until lastTimestamp catches up",
      "Large drift: reject / alert or bump logical clock / worker ID",
    ],
    badge: "Always check: now < lastTimestamp",
    note: "Wall clocks are NOT monotonic! If NTP (Network Time Protocol) adjusts a server clock backwards by 15 ms (milliseconds), Snowflake could mint duplicate IDs. Detect now < lastTimestamp: spin-wait for tiny drifts, or refuse requests and swap worker ID for large jumps.",
    anchor: { x: 185, y: 24 },
  },
  {
    pill: "2 · Seq Overflow",
    state: ">4,096 IDs in 1 ms",
    tone: "warn" as const,
    problemTitle: "Sequence Counter Hits 4,095 Inside 1 Millisecond",
    problemLines: [
      "Flash sale bursts 5,000 requests on 1 worker in 1 ms",
      "12-bit counter wraps 4,095 → 0 inside the same millisecond!",
    ],
    fixTitle: "Wait 1 ms or Shard Workers",
    fixLines: [
      "Spin-wait (tilNextMillis) until clock ticks to t + 1 ms ✓",
      "Or run multiple worker IDs / borrow a future ms carefully",
    ],
    badge: "seq = (seq + 1) & 4095",
    note: "When a worker issues 4,096 IDs inside one millisecond, the 12-bit sequence wraps back to 0. Never reuse 0 in the same millisecond — wait for the next millisecond tick (under 1 ms delay) or spread traffic across more worker IDs.",
    anchor: { x: 495, y: 24 },
  },
  {
    pill: "3 · ID Reuse",
    state: "Duplicate Worker ID",
    tone: "bad" as const,
    problemTitle: "Two Containers Claim the Exact Same Worker ID",
    problemLines: [
      "Autoscaler boots Pod A & Pod B with Worker ID = 17",
      "Same millisecond + same Worker ID + seq 0 = COLLISION!",
    ],
    fixTitle: "Ephemeral Lease Registry",
    fixLines: [
      "Lease Worker IDs in ZooKeeper or etcd with heartbeat TTL ✓",
      "Persist last timestamp or wait grace window before reusing ID",
    ],
    badge: "Unique 10-bit lease required",
    note: "In Kubernetes or autoscaling fleets, hardcoding Worker IDs causes silent collisions when two pods share an ID. Use ZooKeeper or etcd ephemeral leases with TTL (Time To Live) heartbeats so only one live node ever owns Worker ID 17.",
    anchor: { x: 185, y: 24 },
  },
  {
    pill: "4 · JS 53-bit",
    state: "JSON rounds 64-bit",
    tone: "info" as const,
    problemTitle: "JavaScript Number Silently Corrupts 64-Bit IDs",
    problemLines: [
      "JS Number max safe integer is 2^53 − 1 (9,007,199,254,740,991)",
      "734003200462890123 → silently rounded to ...0100 in browsers!",
    ],
    fixTitle: "Serialize IDs as Strings in APIs",
    fixLines: [
      "Store BIGINT (8 bytes) in DB, send id_str in JSON APIs ✓",
      "Or use JavaScript BigInt when doing client-side math",
    ],
    badge: "Twitter famously added id_str",
    note: "JavaScript uses IEEE-754 64-bit floats with only 53 bits of integer precision! Sending raw 64-bit Snowflake numbers in JSON (JavaScript Object Notation) causes silent rounding bugs in browsers. Store 64-bit BIGINT in your DB (Database), but always serialize as strings in API (Application Programming Interface) responses.",
    anchor: { x: 495, y: 24 },
  },
  {
    pill: "5 · ID Guessing",
    state: "Leaks order volume",
    tone: "db" as const,
    problemTitle: "Public Sequential IDs Leak Business Metrics",
    problemLines: [
      "URLs like /orders/10042 let rivals count daily orders",
      "Attackers scrape /users/10001..10099 effortlessly",
    ],
    fixTitle: "Decouple Internal Key vs Public Token",
    fixLines: [
      "Keep Snowflake 64-bit internally for fast DB B-Tree joins ✓",
      "Expose UUID v4, Hashids, or encrypted slugs in public URLs",
    ],
    badge: "Never expose raw sequential IDs",
    note: "Even Snowflake IDs embed timestamps, which can leak creation time and approximate signup volume. Keep 64-bit Snowflake as your fast internal primary key, and map public URLs (Uniform Resource Locators) to an opaque random token (like UUID v4) so nobody can scrape or guess records.",
    anchor: { x: 340, y: 248 },
  },
] as const;

export function IdGenHazardsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), HAZARD_STEPS.length - 1);
  const step = HAZARD_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone = step.tone === "bad" ? "bad" : step.tone === "warn" ? "warn" : step.tone === "db" ? "db" : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Production ID (Identifier) generators fail in 5 classic ways — NTP (Network Time Protocol) clock drift, sequence overflow, worker ID reuse, JavaScript 53-bit rounding, and ID scraping. Know every failure and its exact fix!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Production Hazards &amp; Senior Fixes</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 260" role="img" aria-label={`Production hazard ${step.pill}: ${step.problemTitle} and its fix ${step.fixTitle}`}>
              {/* Zero-overlap outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wire from Problem card to Fix card painted BEFORE cards */}
              <path d="M 322 114 L 358 114" stroke="#244019" strokeWidth="2.6" fill="none" />
              <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 322 114 L 358 114" />
              </circle>

              {/* Left: PROBLEM CARD */}
              <rect x="18" y="24" width="304" height="178" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
              <rect x="32" y="36" width="96" height="22" rx="11" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
              <text x="80" y="51" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#a8402f">⚠ PROBLEM</text>

              <image
                href={idx === 0 || idx === 2 ? "/icons/idgen/clock-worker.jpg" : "/icons/idgen/snowflake-id.jpg"}
                x="252"
                y="34"
                width="54"
                height="54"
                style={{ mixBlendMode: "multiply" }}
              />

              <text x="32" y="84" fontSize="11.2" fontWeight="800" fill="#7c271b">
                {step.problemTitle.slice(0, 34)}
              </text>
              {step.problemTitle.length > 34 && (
                <text x="32" y="99" fontSize="11.2" fontWeight="800" fill="#7c271b">
                  {step.problemTitle.slice(34).trim()}
                </text>
              )}

              <rect x="32" y="112" width="276" height="34" rx="9" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
              <text x="42" y="133" fontSize="9.4" fontWeight="700" fill="#2a2622">{step.problemLines[0]}</text>

              <rect x="32" y="154" width="276" height="34" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
              <text x="42" y="175" fontSize="9.4" fontWeight="800" fill="#a8402f">{step.problemLines[1]}</text>

              {/* Center arrow badge */}
              <circle cx="340" cy="114" r="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
              <text x="340" y="119" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2a2622">→</text>

              {/* Right: PRODUCTION FIX CARD */}
              <rect x="358" y="24" width="304" height="178" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
              <rect x="372" y="36" width="118" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
              <text x="431" y="51" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#244019">✓ SENIOR FIX</text>

              <text x="372" y="84" fontSize="11.5" fontWeight="800" fill="#244019">
                {step.fixTitle}
              </text>

              <rect x="372" y="112" width="276" height="34" rx="9" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
              <text x="382" y="133" fontSize="9.4" fontWeight="700" fill="#244019">{step.fixLines[0]}</text>

              <rect x="372" y="154" width="276" height="34" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
              <text x="382" y="175" fontSize="9.4" fontWeight="700" fill="#2a2622">{step.fixLines[1]}</text>

              {/* Bottom rule badge */}
              <rect x="136" y="216" width="408" height="32" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="340" y="236" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                Production Rule: {step.badge}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Production hazard steps">
                {HAZARD_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Failure mode</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Production fix</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Guardrail rule</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {HAZARD_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 4 APPROACHES 2×2 SPOTLIGHT GRID (moments: 4)
 * ========================================================================== */

const APPROACH_CARDS = [
  {
    pill: "1/4 · UUID v4 / v7",
    title: "1/4 · UUID v4 / v7",
    subtitle: "128-bit · Zero Central Server",
    bits: "128 bits (16B)",
    sortable: "v4: No · v7: Yes (48b ms)",
    coord: "None (local generation)",
    best: "Offline clients, public tokens, v7 for DBs",
    fill: "#dfebf9",
    stroke: "#1e3568",
    tone: "info" as const,
    x: 18,
    y: 22,
    anchor: { x: 176, y: 22 },
    note: "UUID (Universally Unique Identifier) needs zero coordination between servers. Avoid UUID v4 as a clustered primary key because random writes split B-Tree (Balanced Tree) pages — use UUID v7 (48-bit Unix ms timestamp prefix) for time-ordered inserts.",
  },
  {
    pill: "2/4 · Ticket Server",
    title: "2/4 · Ticket Server",
    subtitle: "Central DB Auto-Increment",
    bits: "64 bits (8B)",
    sortable: "Strictly numeric (odd/even)",
    coord: "Central DB (or batch block)",
    best: "Small-to-mid SQL apps & simple setup",
    fill: "#fff3d6",
    stroke: "#b7852b",
    tone: "warn" as const,
    x: 348,
    y: 22,
    anchor: { x: 506, y: 22 },
    note: "Ticket Servers (popularized by Flickr) use dedicated MySQL or PostgreSQL instances with odd/even auto_increment offsets. Simple and 64-bit compact, but adds a network hop and becomes awkward to rebalance across global regions.",
  },
  {
    pill: "3/4 · Snowflake",
    title: "3/4 · Snowflake",
    subtitle: "64-bit Time + Node + Seq",
    bits: "64 bits (8B)",
    sortable: "Roughly time-ordered ✓",
    coord: "10b Worker ID lease only",
    best: "High-scale sharded DBs, orders & feeds",
    fill: "#f2eaf9",
    stroke: "#4f3285",
    tone: "db" as const,
    x: 18,
    y: 144,
    anchor: { x: 176, y: 254 },
    note: "Snowflake is the interview gold standard for high-scale sharded databases: 64-bit BIGINT, B-Tree (Balanced Tree) friendly, zero DB round-trips, and 4,096 IDs/ms per worker. Guard against NTP (Network Time Protocol) clock drift and serialize as strings in JSON (JavaScript Object Notation).",
  },
  {
    pill: "4/4 · ULID / KSUID",
    title: "4/4 · ULID / KSUID",
    subtitle: "Time-Sorted Base32 / Base62",
    bits: "128b / 160b",
    sortable: "Lexicographically sorted ✓",
    coord: "None (local generation)",
    best: "Distributed logs, traces & URL-safe keys",
    fill: "#e2f2d7",
    stroke: "#244019",
    tone: "ok" as const,
    x: 348,
    y: 144,
    anchor: { x: 506, y: 254 },
    note: "ULID (Universally Unique Lexicographically Sortable Identifier — 26-char Base32) and KSUID (K-Sortable Unique Identifier — 27-char Base62) combine time-order with randomness and zero worker registry. Slightly wider than 64-bit Snowflake, but awesome for logs and URL-safe IDs!",
  },
] as const;

export function IdGenApproachesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), APPROACH_CARDS.length - 1);
  const current = APPROACH_CARDS[idx];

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
          Compare all 4 industry ID (Identifier) approaches side-by-side — UUID v4/v7, DB Ticket Server, 64-bit Snowflake, and ULID / KSUID — across bit size, sortability, and coordination cost.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 ID Generation Approaches Compared</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "warn" : idx === 2 ? "db" : "server"}>
              {current.bits}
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

        {/* 1-line top strip */}
        <div className={s.pillRowSingle} role="group" aria-label="ID approaches spotlight">
          {APPROACH_CARDS.map((card, i) => (
            <button key={card.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {card.pill}
            </button>
          ))}
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 266" role="img" aria-label="2 by 2 comparison grid of UUID v4 and v7, DB Ticket Server, Snowflake, and ULID or KSUID">
              {/* Zero-overlap top/bottom rim PanelLink anchor */}
              <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {APPROACH_CARDS.map((card, i) => {
                const active = idx === i;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="314"
                      height="110"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={card.x + 14} y={card.y + 23} fontSize="11.6" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <rect x={card.x + 216} y={card.y + 10} width="86" height="19" rx="9" fill="#fff" stroke={card.stroke} strokeWidth="1.2" />
                    <text x={card.x + 259} y={card.y + 23} textAnchor="middle" fontSize="8.6" fontWeight="800" fill={card.stroke}>
                      {card.bits}
                    </text>

                    <text x={card.x + 14} y={card.y + 42} fontSize="9.3" fontWeight="700" fill="#5b534a">
                      {card.subtitle}
                    </text>

                    <rect x={card.x + 12} y={card.y + 51} width="290" height="22" rx="7" fill="#fff" stroke={card.stroke} strokeWidth="1.1" />
                    <text x={card.x + 20} y={card.y + 65} fontSize="8.9" fontWeight="800" fill="#2a2622">
                      Sort: {card.sortable} · Coord: {card.coord}
                    </text>

                    <rect x={card.x + 12} y={card.y + 79} width="290" height="22" rx="7" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.1" />
                    <text x={card.x + 20} y={card.y + 93} fontSize="8.9" fontWeight="700" fill={card.stroke}>
                      Best fit: {card.best}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{current.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />UUID v4/v7 (128b)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Ticket DB (64b)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Snowflake (64b)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />ULID / KSUID (Base32/62)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {APPROACH_CARDS.map((card, i) => (
              <div key={card.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{card.title}</b>
                  <span className={s.storyState} data-tone={card.tone}>{card.bits}</span>
                </div>
                <p className={s.storyText}>{card.note}</p>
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
 * 5. STEP 5 — CHOOSE THE RIGHT ID GENERATOR (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "orders",
    title: "1 · Global Orders",
    signal: "Sharded multi-region e-commerce orders needing fast 8-byte B-Tree inserts",
    winner: "snowflake" as const,
    winnerTone: "db" as const,
    winnerLabel: "Snowflake 64b",
    winnerTools: "64-bit BIGINT · ZooKeeper Lease · id_str",
    why: "Global Orders write heavily across sharded databases. Snowflake gives compact 8-byte BIGINT keys that append cleanly at the B-Tree (Balanced Tree) tail with zero central DB (Database) round-trip.",
    switchLater: "Keep Snowflake internally, and add an opaque external order code (e.g. ORD-9X2K) if you want to hide daily order volume from public URLs.",
    snowNote: "Winner! 8B sortable int + zero DB hop ✓",
    uuidNote: "16B wide; v4 random splits B-Tree pages",
    ticketNote: "Cross-region DB hop hurts write latency",
  },
  {
    id: "share",
    title: "2 · Public Share Link",
    signal: "Invite links, password resets, and public doc URLs — zero guessing allowed",
    winner: "uuid" as const,
    winnerTone: "client" as const,
    winnerLabel: "UUID v4",
    winnerTools: "128-bit CSPRNG · Opaque Public Token",
    why: "Public links must be completely unguessable so attackers cannot scrape neighboring documents. UUID v4 (Universally Unique Identifier version 4) packs 122 cryptographically random bits with zero timestamp leakage.",
    switchLater: "Store a 64-bit Snowflake or integer internal primary key for joins, and map the public URL slug to the UUID v4 column with a unique index.",
    snowNote: "Leaks creation time & easy to enumerate",
    uuidNote: "Winner! 122 random bits, unguessable ✓",
    ticketNote: "Sequential /doc/1002 is trivially scraped",
  },
  {
    id: "singledb",
    title: "3 · Single-DB App",
    signal: "Early-stage SaaS or internal admin app running on one PostgreSQL instance",
    winner: "ticket" as const,
    winnerTone: "warn" as const,
    winnerLabel: "DB Auto-Inc",
    winnerTools: "PostgreSQL BIGSERIAL · Zero Extra Ops",
    why: "Never over-engineer on day one! When all writes live on a single PostgreSQL or MySQL database, native BIGSERIAL / AUTO_INCREMENT is fast, 64-bit compact, and requires zero ZooKeeper or clock-drift logic.",
    switchLater: "Migrate to Snowflake or UUID v7 once you shard writes across multiple database clusters or need offline client-side ID creation.",
    snowNote: "Extra worker-ID lease ops not needed yet",
    uuidNote: "Double index size with zero benefit here",
    ticketNote: "Winner! Built-in BIGSERIAL, zero ops ✓",
  },
  {
    id: "logs",
    title: "4 · Distributed Logs",
    signal: "10,000 ephemeral microservices & serverless functions emitting sortable traces",
    winner: "uuid" as const,
    winnerTone: "server" as const,
    winnerLabel: "UUID v7 / ULID",
    winnerTools: "48b Time Prefix · Zero Worker Registry",
    why: "Serverless functions spin up and vanish every second — managing a 1,024-node Snowflake Worker ID lease is painful. UUID v7 or ULID (Universally Unique Lexicographically Sortable Identifier) stays time-sorted with zero worker coordination.",
    switchLater: "If petabyte-scale index RAM becomes your top cost, move hot relational tables to 64-bit Snowflake while keeping ULID/UUID v7 for event streams.",
    snowNote: "10-bit worker limit too tight for 10k pods",
    uuidNote: "Winner! Time-sorted, zero lease registry ✓",
    ticketNote: "Central DB melts under log write volume",
  },
] as const;

export function IdGenChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "snowflake",
      label: "Snowflake (64-bit Time + Node)",
      iconType: "img" as const,
      icon: "/icons/idgen/snowflake-id.jpg",
      y: 18,
      note: c.snowNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "snowflake",
    },
    {
      key: "uuid",
      label: c.id === "logs" ? "UUID v7 / ULID (Time + Random)" : "UUID v4 (128-bit Random Token)",
      iconType: "svg" as const,
      icon: "",
      y: 74,
      note: c.uuidNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "uuid",
    },
    {
      key: "ticket",
      label: "DB Auto-Increment / Ticket Server",
      iconType: "img" as const,
      icon: "/icons/idgen/clock-worker.jpg",
      y: 130,
      note: c.ticketNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "ticket",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world engineering workloads — Global Orders, Public Share Links, Single-DB Apps, and Distributed Logs — to the exact right ID (Identifier) generator in 5 seconds.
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Snowflake, UUID or ULID, and Database Ticket Server for ${c.title}`}>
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

          {/* Right comparison lanes (text cleanly clears x=598 PICK ✓ pill) */}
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
              {lane.iconType === "img" ? (
                <image href={lane.icon} x="336" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              ) : (
                <g>
                  <rect x="338" y={lane.y + 8} width="32" height="32" rx="8" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.4" />
                  <text x="354" y={lane.y + 28} textAnchor="middle" fontSize="9" fontWeight="900" fill="#1e3568">128b</text>
                </g>
              )}
              <text x="380" y={lane.y + 21} fontSize="10.6" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="380" y={lane.y + 37} fontSize="9.1" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="598" y={lane.y + 13} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="626" y={lane.y + 27} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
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
    say: "Point at the Distributed ID Service Hub: For high-scale sharded databases, I default to 64-bit Snowflake (1b sign + 41b ms timestamp + 10b node + 12b sequence) for compact B-Tree (Balanced Tree) sorted inserts, fall back to UUID v7 / ULID for ephemeral serverless fleets, and keep public URLs opaque.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Clock Back",
    say: "Point at Branch 1 (Snowflake & Clocks): If NTP (Network Time Protocol) steps the clock backwards, compare now < lastTimestamp. For tiny drifts (<5 ms), spin-wait until time catches up; for larger jumps, reject or fail over to a fresh leased Worker ID so we never mint a duplicate.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · UUID B-Tree",
    say: "Point at Branch 2 (UUID v4 vs v7): Random UUID v4 inserts land in scattered B-Tree (Balanced Tree) leaf pages, triggering frequent page splits and cache misses. Switching to UUID v7 puts a 48-bit Unix millisecond timestamp first so inserts stay append-only!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Why 64-bit?",
    say: "Point at Branch 2/3 comparison: A 64-bit Snowflake BIGINT takes 8 bytes — half the size of a 16-byte UUID — which shrinks primary and secondary indexes in RAM (Random Access Memory). Just remember to serialize it as a string in JSON (JavaScript Object Notation) so JavaScript's 53-bit Number never rounds it!",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · No Scraping",
    say: "Point at Branch 3 wire (Internal vs Public): Never expose raw auto-increment or Snowflake IDs in public URLs (Uniform Resource Locators) if order volume is sensitive. Keep 64-bit Snowflake as the internal DB (Database) primary key and map public endpoints to an unguessable UUID v4 or encrypted token.",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What if NTP (Network Time Protocol) moves the clock backwards?",
    a: "Detect now < lastTimestamp: wait out tiny drifts (<5 ms), and refuse requests or rotate the leased Worker ID on big clock jumps.",
  },
  {
    tab: 2,
    q: "Q2 · Why does random UUID v4 hurt database write performance?",
    a: "Random keys scatter writes across B-Tree (Balanced Tree) leaf pages, causing page splits and buffer-pool misses — use UUID v7 or Snowflake instead.",
  },
  {
    tab: 3,
    q: "Q3 · Why pick 64-bit Snowflake over 128-bit UUID v7?",
    a: "Half the index footprint (8 bytes vs 16 bytes) and native BIGINT comparisons — just serialize as a string in JSON APIs for JavaScript safety.",
  },
  {
    tab: 4,
    q: "Q4 · How do you prevent users from scraping or guessing IDs?",
    a: "Keep 64-bit Snowflake for fast internal DB joins, and expose a separate opaque UUID v4 or Hashid slug in public URLs.",
  },
] as const;

const PITCH_30S =
  "For a distributed ID (Identifier) generator, I start by clarifying whether IDs must be 64-bit numeric, time-sortable, and unguessable. For high-scale sharded databases, I pick a 64-bit Snowflake layout: 1 sign bit, 41 millisecond timestamp bits (~69 years), 10 datacenter and worker bits (1,024 nodes leased via ZooKeeper or etcd), and 12 sequence bits (4,096 IDs per millisecond per worker). Putting the timestamp first keeps database B-Tree (Balanced Tree) inserts append-only and compact at 8 bytes. In production, I guard against NTP (Network Time Protocol) backwards clock drift, spin-wait on sequence overflow, serialize IDs as strings in JSON (JavaScript Object Notation) to avoid JavaScript's 53-bit precision limit, and use UUID v7 or ULID when running thousands of ephemeral serverless nodes or UUID v4 for opaque public URLs.";

const MEMORY_PILLS = [
  "Snowflake = 1b + 41b Time + 10b Node + 12b Seq",
  "41b ms ≈ 69.7 Years · 12b = 4,096 IDs/ms",
  "Guard NTP Clock Drift (now < lastTimestamp)",
  "Lease Worker IDs via ZooKeeper / etcd TTL",
  "Send 64-bit IDs as JSON Strings (JS 53-bit!)",
  "UUID v4 Splits B-Trees → Use UUID v7 or Snowflake",
];

export function IdGenInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showSnow = idx === 0 || idx === 1;
  const showUuid = idx === 0 || idx === 2 || idx === 3;
  const showApi = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Distributed ID Service to 64-bit Snowflake &amp; Clock Drift, UUID v4 vs v7 &amp; B-Tree (Balanced Tree) locality, and JSON / Public URL Safety.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Distributed ID Service to Snowflake 64-bit and Clock Drift, UUID v4 versus v7 B-Tree locality, and API Safety">
          {/* Zero-overlap outer-rim PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Distributed ID Service Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/idgen/snowflake-id.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">ID Generator</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Global Multi-Node</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showSnow ? "#4f3285" : "#d6cfc4"} strokeWidth={showSnow ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showUuid ? "#1e3568" : "#d6cfc4"} strokeWidth={showUuid ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showApi ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showApi ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showSnow && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showUuid && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showApi && idx !== 4 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Anti-Scraping pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="196" y="202" width="152" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">
                Internal 64b + Public UUID ✓
              </text>
            </g>
          )}

          {/* Branch 1: Snowflake 64-bit & Clocks */}
          <g opacity={showSnow ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/idgen/clock-worker.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · Snowflake &amp; Clocks</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">1+41+10+12b · NTP Guard + Lease</text>
          </g>

          {/* Branch 2: UUID v4 vs v7 & B-Tree */}
          <g opacity={showUuid ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 2 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <rect x="366" y="112" width="44" height="44" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.5" />
            <text x="388" y="138" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1e3568">v7</text>
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#1e3568">2 · UUID v4 vs v7 &amp; 64b</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Time-ordered = zero B-Tree splits</text>
          </g>

          {/* Branch 3: API Safety & Anti-Scraping */}
          <g opacity={showApi ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 || idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/idgen/snowflake-id.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#6b4910">3 · API &amp; URL Safety</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">JSON id_str (JS 53b) + Public Slug</text>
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
          <small>Step 1 · Clarify Constraints</small>
          <span>Ask: 64-bit numeric? Time-sortable? Publicly unguessable?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Lay Out 64 Bits</small>
          <span>Draw 1b Sign + 41b ms + 10b Node + 12b Seq = 4,096/ms/node.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Call Out Hazards</small>
          <span>Cover NTP drift, ZooKeeper lease, JSON strings, and public tokens.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I use 64-bit Snowflake internally for compact, time-sorted B-Tree (Balanced Tree) inserts, lease Worker IDs via etcd, guard against NTP (Network Time Protocol) clock drift, serialize IDs as strings in JSON, and expose opaque tokens in public URLs.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just use random UUID v4 for every primary key because it is unique, or send raw 64-bit Snowflake integers straight to JavaScript clients.&rdquo;
        </div>
      </div>
    </div>
  );
}
