"use client";

/*
 * Bespoke white-stage visual scenes for Kafka & Event Streaming:
 *   1. KafkaPillarsScene    (Step 1, moments: 3) — Topics & Partitions, Consumer Groups, Brokers & Replication + At a glance
 *   2. KafkaLogScene        (Step 2, moments: 7) — Horizontal append-only partition tube, offsets, retention, key order, hot key
 *   3. KafkaConsumersScene  (Step 3, moments: 6) — 4-partition topic mapped to 2, 4, and 5 consumers, idle trap, rebalance, commit
 *   4. KafkaDurabilityScene (Step 4, moments: 4) — 2x2 Next-synced spotlight: acks=0, acks=1, acks=all + ISR, KRaft & Zero-Copy
 *   5. KafkaChooseScene     (Step 5, moments: 4) — 4 real-world cases + animated winning lane
 *   6. KafkaInterviewScene  (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./KafkaScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE KAFKA PILLARS OVERVIEW (moments: 3)
 * ========================================================================== */

const KAFKA_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Topics & Partitions",
    icon: "/icons/kafka/kafka-log.jpg",
    badge: "1 of 3",
    meta: "An append-only event log split into numbered lanes (partitions) where events stay on disk",
    heading: "Topics & Partitions — At a glance",
    tag: "Append-Only Log",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A bank ledger notebook split into 4 numbered columns — new receipts are only added at the bottom, never erased.",
      },
      {
        label: "Offsets = bookmarks",
        text: "Every event gets a permanent sequential ID (0, 1, 2, 3...) inside its partition so readers can pause or replay.",
      },
      {
        label: "Ordering rule",
        text: "Kafka guarantees strict order inside a single partition — hash a key like userId so one user stays in one lane.",
      },
      {
        label: "Retention, not delete",
        text: "Events stay on disk for days (e.g., 7 days or 500 GB / Gigabytes) even after consumers read them.",
      },
    ],
    pro: "Sequential disk writes and multiple consumer teams reading the same stream independently without slowing each other down.",
    con: "Global ordering across all partitions is not guaranteed, and a skewed hot key can overload one partition.",
  },
  {
    id: "server" as const,
    title: "2 · Consumer Groups",
    icon: "/icons/kafka/consumer-group.jpg",
    badge: "2 of 3",
    meta: "Independent teams read the same topic at their own speed, scaling out up to 1 consumer per partition",
    heading: "Consumer Groups — At a glance",
    tag: "Parallel Scaling",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A newspaper printed once: Billing, Analytics, and Fraud teams each keep their own bookmark on the same pages.",
      },
      {
        label: "1-to-1 partition cap",
        text: "Inside one group, each partition is read by at most 1 consumer — adding a 5th worker to 4 partitions leaves it idle.",
      },
      {
        label: "Independent fan-out",
        text: "Two different groups (e.g., email-group and analytics-group) both receive 100% of events with separate offsets.",
      },
      {
        label: "Offset commits",
        text: "Consumers save their latest processed offset to __consumer_offsets so crashes resume cleanly without losing track.",
      },
    ],
    pro: "Combines pub-sub fan-out (across groups) and parallel worker queues (inside a group) in one unified system.",
    con: "Adding or crashing a worker triggers a rebalance pause; always design consumers to be idempotent for at-least-once retries.",
  },
  {
    id: "db" as const,
    title: "3 · Brokers & Replication",
    icon: null,
    badge: "3 of 3",
    meta: "Brokers copy each partition across ISR (In-Sync Replicas) so losing a machine never loses committed events",
    heading: "Brokers & Replication — At a glance",
    tag: "Zero-Loss Durability",
    pointers: [
      {
        label: "Leader + followers",
        text: "Each partition has 1 Leader broker that takes writes and 2 Follower brokers copying every byte in real time.",
      },
      {
        label: "ISR (In-Sync Replicas)",
        text: "Followers caught up with the leader stay in the ISR (In-Sync Replicas) list; acks=all waits for every ISR to confirm.",
      },
      {
        label: "KRaft (Kafka Raft)",
        text: "Modern Kafka uses KRaft (Kafka Raft Metadata Mode) built into brokers — no separate ZooKeeper cluster needed.",
      },
      {
        label: "Zero-Copy speed",
        text: "OS (Operating System) sendfile streams bytes straight from page cache to the network card at hundreds of MB (Megabytes)/sec.",
      },
    ],
    pro: "Survives broker crashes automatically with zero data loss when paired with acks=all and min.insync.replicas=2.",
    con: "Stronger durability (acks=all) adds a few milliseconds of replication latency compared to fire-and-forget acks=0.",
  },
] as const;

export function KafkaPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), KAFKA_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = KAFKA_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 3 building blocks of Apache Kafka: append-only Topics &amp; Partitions, parallel Consumer Groups, and fault-tolerant Brokers &amp; Replication with ISR (In-Sync Replicas).
        </span>
      </div>

      <div className={s.grid3}>
        {KAFKA_PILLARS.map((p, i) => {
          const active = idx === i;
          return (
            <button
              key={p.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{p.title}</b>
                <span className={s.shapeBadge} data-tone={p.id}>{p.badge}</span>
              </div>
              {p.icon ? (
                <img src={p.icon} alt={p.title} className={s.clayIcon} />
              ) : (
                <svg className={s.inlineBadgeSvg} viewBox="0 0 80 80" role="img" aria-label="Brokers and ISR replication cluster badge">
                  <rect x="6" y="10" width="68" height="60" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2.2" />
                  <rect x="14" y="19" width="22" height="18" rx="5" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="25" y="31" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#6b4910">L</text>
                  <rect x="44" y="19" width="22" height="18" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="55" y="31" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">F1</text>
                  <rect x="29" y="45" width="22" height="18" rx="5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                  <text x="40" y="57" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#244019">F2</text>
                  <path d="M 36 28 L 44 28 M 25 37 L 35 45" stroke="#4f3285" strokeWidth="1.8" fill="none" />
                </svg>
              )}
              <span className={s.shapeMeta}>{p.meta}</span>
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
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="Producer appending numbered events into Topic Partition 0 and Partition 1">
              <path d="M 142 58 L 210 34" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 142 58 L 210 82" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 142 58 L 210 34" />
              </circle>
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 142 58 L 210 82" />
              </circle>

              <rect x="16" y="24" width="126" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="79" y="53" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Producer</text>
              <text x="79" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Append right →</text>

              {/* Partition 0 */}
              <rect x="210" y="14" width="454" height="40" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.6" />
              <text x="224" y="38" fontSize="10.4" fontWeight="800" fill="#1e3568">P0</text>
              {[0, 1, 2, 3, 4].map((n) => (
                <g key={n}>
                  <rect x={256 + n * 76} y="21" width="66" height="26" rx="7" fill={n === 4 ? "#fff3d6" : "#dfebf9"} stroke={n === 4 ? "#b7852b" : "#1e3568"} strokeWidth="1.3" />
                  <text x={289 + n * 76} y="38" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={n === 4 ? "#6b4910" : "#1e3568"}>
                    {n === 4 ? "offset 4 +" : `offset ${n}`}
                  </text>
                </g>
              ))}

              {/* Partition 1 */}
              <rect x="210" y="62" width="454" height="40" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.6" />
              <text x="224" y="86" fontSize="10.4" fontWeight="800" fill="#244019">P1</text>
              {[0, 1, 2, 3].map((n) => (
                <g key={n}>
                  <rect x={256 + n * 76} y="69" width="66" height="26" rx="7" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x={289 + n * 76} y="86" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">offset {n}</text>
                </g>
              ))}
              <text x="580" y="86" fontSize="9.2" fontWeight="700" fill="#6f665c">Immutable log</text>
            </svg>
          )}
          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="One Kafka topic read independently by Billing Group and Analytics Group">
              <path d="M 196 40 L 292 32" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 196 76 L 292 84" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 196 40 L 292 32" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.8s" path="M 196 76 L 292 84" />
              </circle>

              <rect x="16" y="18" width="180" height="80" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="106" y="48" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Topic: orders</text>
              <text x="106" y="66" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">[0][1][2][3][4]</text>
              <text x="106" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3568">Shared disk log</text>

              <rect x="292" y="10" width="372" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="308" y="29" fontSize="10.8" fontWeight="800" fill="#244019">Group A · Billing (at offset 4)</text>
              <text x="308" y="44" fontSize="9.1" fontWeight="700" fill="#4f473f">Real-time charges · own bookmark · scales up to N partitions</text>

              <rect x="292" y="62" width="372" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="308" y="81" fontSize="10.8" fontWeight="800" fill="#4f3285">Group B · Analytics (at offset 1)</text>
              <text x="308" y="96" fontSize="9.1" fontWeight="700" fill="#4f473f">Batch dashboard · reads same events at its own pace</text>
            </svg>
          )}
          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 116" role="img" aria-label="Producer writing to Leader broker which replicates to two ISR Follower brokers">
              <path d="M 148 58 L 222 58" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 382 44 L 456 32" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 382 72 L 456 84" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 148 58 L 222 58" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 382 44 L 456 32" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.0s" path="M 382 72 L 456 84" />
              </circle>

              <rect x="16" y="24" width="132" height="68" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
              <text x="82" y="53" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Producer</text>
              <text x="82" y="71" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">acks=all ✓</text>

              <rect x="222" y="18" width="160" height="80" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="302" y="46" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Broker 1 (Leader)</text>
              <text x="302" y="64" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Partition P0 Primary</text>
              <text x="302" y="82" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">ISR = [B1, B2, B3]</text>

              <rect x="456" y="12" width="208" height="40" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="560" y="30" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Broker 2 · Follower (ISR ✓)</text>
              <text x="560" y="44" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Synced copy · ready for failover</text>

              <rect x="456" y="64" width="208" height="40" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="560" y="82" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Broker 3 · Follower (ISR ✓)</text>
              <text x="560" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Synced copy · survives broker loss</text>
            </svg>
          )}
        </div>

        <div className={s.pointerGrid}>
          {current.pointers.map((pt) => (
            <div key={pt.label} className={s.pointerItem}>
              <small>{pt.label}</small>
              <span>{pt.text}</span>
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
 * 2. STEP 2 — APPEND-ONLY LOG, PARTITIONS & ORDERING (moments: 7)
 * ========================================================================== */

const LOG_STEPS = [
  {
    pill: "1 · What",
    state: "Append-only log",
    tone: "info" as const,
    note: "A Kafka topic is an append-only commit log on disk: producers always append new events at the right end ([0][1][2][3][4]), and older events are never mutated or deleted when read.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why & Where",
    state: "Decouple & replay",
    tone: "ok" as const,
    note: "Why Kafka? One checkout event can feed Billing, Inventory, Search, and Fraud at the same time — no brittle point-to-point HTTP (Hypertext Transfer Protocol) chains, and spikes buffer safely in the log.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Partitions",
    state: "Split into lanes",
    tone: "info" as const,
    note: "One topic splits into multiple Partitions (P0, P1, P2) stored across different brokers so writes and reads scale horizontally to millions of events per second.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Offsets",
    state: "Cursor + replay",
    tone: "warn" as const,
    note: "Each consumer tracks its own integer Offset cursor (e.g., at offset 3). Need to re-run after fixing a bug? Just rewind the cursor back to offset 1 and replay!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "5 · Retention",
    state: "Time / size window",
    tone: "db" as const,
    note: "Unlike a queue that deletes messages on read, Kafka keeps log segments on disk for a retention window (e.g., 7 days or 500 GB / Gigabytes) or compacts by key before pruning old segments.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · Key Order",
    state: "hash(userId) % N",
    tone: "ok" as const,
    note: "Kafka guarantees strict ordering ONLY inside one partition. Setting key = userId hashes every event for user_42 into the exact same partition (P1), keeping Create → Pay → Ship in order.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "7 · Hot Key",
    state: "Partition skew!",
    tone: "bad" as const,
    note: "Danger: if one celebrity or mega-tenant generates 80% of traffic under a single key, hash(key) dumps all traffic into one hot partition (P1) while P0 and P2 sit mostly idle. Fix with salted keys or sub-partitioning.",
    anchor: { x: 340, y: 256 },
  },
] as const;

export function KafkaLogScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), LOG_STEPS.length - 1);
  const step = LOG_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageBadgeTone =
    idx === 0 || idx === 2 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 3 ? "warn" : idx === 4 ? "db" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow how Kafka stores events in an append-only partition tube, moves consumer offset bookmarks, replays past events, and routes keys with hash(userId) % N.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Append-Only Partition Log &amp; Key Routing</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>{step.state}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Kafka append-only partition tube showing numbered offsets, producer appends, consumer replay cursor, retention, key hashing, and hot key skew">
              {/* Outer-rim zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1 (What), STEP 4 (Offsets & Replay), STEP 5 (Retention): HORIZONTAL APPEND-ONLY PARTITION TUBE */}
              {(idx === 0 || idx === 3 || idx === 4) && (
                <>
                  {/* Producer append wire painted BEFORE boxes */}
                  <path d="M 556 124 L 626 124" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 626 124 L 556 124" />
                  </circle>

                  {/* Replay jump arc for Step 4 */}
                  {idx === 3 && (
                    <>
                      <path d="M 382 178 Q 284 226 196 178" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                      <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="2s" repeatCount="indefinite" begin="-0.3s" path="M 382 178 Q 284 226 196 178" />
                      </circle>
                    </>
                  )}

                  {/* Top status header pill */}
                  <rect x="190" y="22" width="300" height="32" rx="13" fill={idx === 0 ? "#dfebf9" : idx === 3 ? "#fff3d6" : "#f2eaf9"} stroke={idx === 0 ? "#1e3568" : idx === 3 ? "#b7852b" : "#4f3285"} strokeWidth="1.6" />
                  <text x="340" y="42" textAnchor="middle" fontSize="10.6" fontWeight="800" fill={idx === 0 ? "#1e3568" : idx === 3 ? "#6b4910" : "#4f3285"}>
                    {idx === 0
                      ? "Topic: orders · Partition P0 (Append-Only Tube)"
                      : idx === 3
                        ? "Offset Bookmark & Replay Jump (3 → 1)"
                        : "7-Day Disk Retention · Old Segments Pruned"}
                  </text>

                  {/* Horizontal Partition Tube container */}
                  <rect x="22" y="76" width="534" height="96" rx="18" fill="#fbfaf7" stroke="#2a2622" strokeWidth="2" />
                  <text x="40" y="96" fontSize="9.6" fontWeight="800" fill="#6f665c">OLDEST EVENTS (LEFT)</text>
                  <text x="538" y="96" textAnchor="end" fontSize="9.6" fontWeight="800" fill="#1e3568">NEWEST APPENDS (RIGHT) →</text>

                  {/* Numbered offset slots [0][1][2][3][4] */}
                  {[
                    { n: 0, label: "created" },
                    { n: 1, label: "paid" },
                    { n: 2, label: "packed" },
                    { n: 3, label: "shipped" },
                    { n: 4, label: "new +" },
                  ].map((slot) => {
                    const x = 38 + slot.n * 100;
                    const expired = idx === 4 && slot.n === 0;
                    const replayTarget = idx === 3 && slot.n === 1;
                    const currentCursor = idx === 3 && slot.n === 3;
                    const isNew = slot.n === 4;
                    const fill = expired
                      ? "#fce0dc"
                      : replayTarget
                        ? "#fff3d6"
                        : currentCursor
                          ? "#e2f2d7"
                          : isNew
                            ? "#dfebf9"
                            : "#fff";
                    const stroke = expired
                      ? "#a8402f"
                      : replayTarget
                        ? "#b7852b"
                        : currentCursor
                          ? "#244019"
                          : isNew
                            ? "#1e3568"
                            : "#2a2622";
                    return (
                      <g key={slot.n} opacity={expired ? 0.55 : 1}>
                        <rect
                          x={x}
                          y="106"
                          width="90"
                          height="54"
                          rx="11"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={replayTarget || currentCursor || isNew ? "2.1" : "1.5"}
                          strokeDasharray={expired ? "4 3" : undefined}
                        />
                        <text x={x + 45} y="129" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={stroke}>
                          [{slot.n}]
                        </text>
                        <text x={x + 45} y="147" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">
                          {expired ? "pruned >7d" : slot.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Right Producer Pill */}
                  <rect x="576" y="88" width="88" height="72" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="620" y="118" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Producer</text>
                  <text x="620" y="135" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">← Append</text>
                  <text x="620" y="149" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">O(1) disk</text>

                  {/* Bottom callout bar */}
                  {idx === 0 && (
                    <>
                      <rect x="92" y="196" width="496" height="44" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                      <text x="340" y="215" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                        Sequential Append-Only Writes = Blazing Fast Disk Throughput
                      </text>
                      <text x="340" y="231" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                        Events stay immutable in [0][1][2][3][4] — reading does NOT pop or erase them ✓
                      </text>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <rect x="130" y="180" width="124" height="24" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="192" y="196" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Replay to [1] ↺</text>

                      <rect x="318" y="180" width="128" height="24" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                      <text x="382" y="196" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Cursor at [3] ▲</text>

                      <rect x="152" y="220" width="376" height="28" rx="11" fill="#fbfaf7" stroke="#b7852b" strokeWidth="1.4" />
                      <text x="340" y="238" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                        Fix a consumer bug → seek(offset = 1) → reprocess cleanly ✓
                      </text>
                    </>
                  )}
                  {idx === 4 && (
                    <>
                      <rect x="64" y="196" width="552" height="44" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                      <text x="340" y="215" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                        Retention Policy: Time (7 days) · Size (500 GB / Gigabytes) · or Log Compaction
                      </text>
                      <text x="340" y="231" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                        Old closed segments drop off the left end automatically — zero delete-on-read overhead
                      </text>
                    </>
                  )}
                </>
              )}

              {/* STEP 2: WHY & WHERE (Decouple 1 Event Stream to 3 Downstream Teams) */}
              {idx === 1 && (
                <>
                  <path d="M 152 126 L 230 126" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 414 96 L 474 56" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 414 126 L 474 126" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 414 156 L 474 196" stroke="#b7852b" strokeWidth="2.2" fill="none" />

                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 152 126 L 230 126" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 414 96 L 474 56" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 414 126 L 474 126" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.2s" path="M 414 156 L 474 196" />
                  </circle>

                  <rect x="20" y="72" width="132" height="108" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="86" y="114" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Checkout API</text>
                  <text x="86" y="132" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Emits 1 event:</text>
                  <rect x="34" y="142" width="104" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="86" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">OrderPlaced</text>

                  <rect x="230" y="64" width="184" height="124" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
                  <text x="322" y="94" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Kafka Event Bus</text>
                  <text x="322" y="112" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Topic: order-events</text>
                  <rect x="248" y="122" width="148" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="322" y="138" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">[0][1][2][3][4] ...</text>
                  <text x="322" y="168" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Buffers traffic spikes ✓</text>

                  <rect x="474" y="28" width="186" height="54" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="567" y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Billing &amp; Receipts</text>
                  <text x="567" y="68" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Fast real-time consumer</text>

                  <rect x="474" y="99" width="186" height="54" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="567" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Fraud &amp; Risk ML</text>
                  <text x="567" y="139" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Independent group</text>

                  <rect x="474" y="170" width="186" height="54" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="567" y="193" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Warehouse Analytics</text>
                  <text x="567" y="210" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Slow batch OK — zero impact</text>
                </>
              )}

              {/* STEP 3 (Partitions), STEP 6 (Key Order), STEP 7 (Hot Key Skew): 3-PARTITION ROUTING VIEW */}
              {(idx === 2 || idx === 5 || idx === 6) && (
                <>
                  {/* Routing wires painted BEFORE nodes */}
                  <path d="M 168 122 L 244 58" stroke={idx === 6 ? "#d6cfc4" : "#1e3568"} strokeWidth={idx === 6 ? "1.6" : "2.2"} fill="none" />
                  <path d="M 168 122 L 244 128" stroke={idx === 6 ? "#a8402f" : "#244019"} strokeWidth={idx === 6 ? "3.2" : "2.4"} fill="none" />
                  <path d="M 168 122 L 244 198" stroke={idx === 6 ? "#d6cfc4" : "#4f3285"} strokeWidth={idx === 6 ? "1.6" : "2.2"} fill="none" />

                  {idx !== 6 && (
                    <>
                      <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.2s" path="M 168 122 L 244 58" />
                      </circle>
                      <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 168 122 L 244 128" />
                      </circle>
                      <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.1s" path="M 168 122 L 244 198" />
                      </circle>
                    </>
                  )}
                  {idx === 6 && (
                    <>
                      <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 168 122 L 244 128" />
                      </circle>
                      <circle r="4.8" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.55s" path="M 168 122 L 244 128" />
                      </circle>
                    </>
                  )}

                  {/* Left Producer + Hash Router */}
                  <rect x="18" y="54" width="150" height="136" rx="15" fill={idx === 6 ? "#fce0dc" : "#dfebf9"} stroke={idx === 6 ? "#a8402f" : "#1e3568"} strokeWidth="1.9" />
                  <text x="93" y="84" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 6 ? "#7c271b" : "#1e3568"}>
                    {idx === 2 ? "Producer" : idx === 5 ? "Key Hasher" : "Hot Key Flood!"}
                  </text>
                  <rect x="30" y="96" width="126" height="38" rx="9" fill="#fff" stroke={idx === 6 ? "#a8402f" : "#1e3568"} strokeWidth="1.3" />
                  <text x="93" y="113" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#2a2622">
                    {idx === 2 ? "Round-robin / Key" : idx === 5 ? "hash(user_42) % 3" : "key = mega_store"}
                  </text>
                  <text x="93" y="127" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={idx === 6 ? "#a8402f" : "#244019"}>
                    {idx === 2 ? "Spread across 3 lanes" : idx === 5 ? "Always → P1 ✓" : "80% traffic → P1 ✕"}
                  </text>
                  <text x="93" y="160" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    {idx === 6 ? "Fix: add salt suffix" : "Parallel throughput"}
                  </text>

                  {/* Partition 0 */}
                  <rect x="244" y="28" width="416" height="58" rx="13" fill={idx === 6 ? "#fbfaf7" : "#dfebf9"} stroke={idx === 6 ? "#cdbfab" : "#1e3568"} strokeWidth="1.7" opacity={idx === 6 ? 0.55 : 1} />
                  <text x="260" y="53" fontSize="11" fontWeight="800" fill="#1e3568">P0</text>
                  <text x="260" y="70" fontSize="8.6" fontWeight="700" fill="#5b534a">Broker 1</text>
                  {["[0] u_11", "[1] u_19", "[2] u_11"].map((t, ti) => (
                    <g key={t}>
                      <rect x={324 + ti * 106} y="41" width="96" height="32" rx="8" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                      <text x={372 + ti * 106} y="61" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">{t}</text>
                    </g>
                  ))}

                  {/* Partition 1 (Highlighted for Key Order & Hot Key) */}
                  <rect
                    x="244"
                    y="98"
                    width="416"
                    height="62"
                    rx="13"
                    fill={idx === 6 ? "#fce0dc" : "#e2f2d7"}
                    stroke={idx === 6 ? "#a8402f" : "#244019"}
                    strokeWidth={idx === 5 || idx === 6 ? "2.4" : "1.7"}
                  />
                  <text x="260" y="124" fontSize="11" fontWeight="800" fill={idx === 6 ? "#7c271b" : "#244019"}>P1</text>
                  <text x="260" y="142" fontSize="8.6" fontWeight="700" fill="#5b534a">{idx === 6 ? "HOT! 98%" : "Broker 2"}</text>
                  {(idx === 6
                    ? ["[0] mega", "[1] mega", "[2] mega", "[3] mega"]
                    : idx === 5
                      ? ["[0] u_42 Add", "[1] u_42 Pay", "[2] u_42 Ship"]
                      : ["[0] u_42", "[1] u_07", "[2] u_42"]
                  ).map((t, ti, arr) => {
                    const w = arr.length === 4 ? 76 : 100;
                    const stepX = arr.length === 4 ? 82 : 108;
                    return (
                      <g key={t}>
                        <rect x={322 + ti * stepX} y="113" width={w} height="32" rx="8" fill="#fff" stroke={idx === 6 ? "#a8402f" : "#244019"} strokeWidth="1.3" />
                        <text x={322 + ti * stepX + w / 2} y="133" textAnchor="middle" fontSize={arr.length === 4 ? "8.8" : "9.3"} fontWeight="800" fill={idx === 6 ? "#a8402f" : "#244019"}>
                          {t}
                        </text>
                      </g>
                    );
                  })}

                  {/* Partition 2 */}
                  <rect x="244" y="172" width="416" height="58" rx="13" fill={idx === 6 ? "#fbfaf7" : "#f2eaf9"} stroke={idx === 6 ? "#cdbfab" : "#4f3285"} strokeWidth="1.7" opacity={idx === 6 ? 0.55 : 1} />
                  <text x="260" y="197" fontSize="11" fontWeight="800" fill="#4f3285">P2</text>
                  <text x="260" y="214" fontSize="8.6" fontWeight="700" fill="#5b534a">Broker 3</text>
                  {["[0] u_88", "[1] u_03", "[2] u_88"].map((t, ti) => (
                    <g key={t}>
                      <rect x={324 + ti * 106} y="185" width="96" height="32" rx="8" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                      <text x={372 + ti * 106} y="205" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">{t}</text>
                    </g>
                  ))}

                  {/* Bottom rule pill */}
                  <rect x="148" y="238" width="384" height="22" rx="10" fill={idx === 6 ? "#fff3d6" : "#fbfaf7"} stroke={idx === 6 ? "#b7852b" : "#d6cfc4"} strokeWidth="1.2" />
                  <text x="340" y="253" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 6 ? "#6b4910" : "#4f473f"}>
                    {idx === 2
                      ? "More partitions = higher parallelism across brokers"
                      : idx === 5
                        ? "Strict order guaranteed inside P1: Add → Pay → Ship ✓"
                        : "Fix hot key: salt key (mega_store#0..3) to spread load across P0–P2"}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Kafka log steps">
                {LOG_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Append / Partition</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Ordered / Healthy</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Offset Replay</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Hot Key / Pruned</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {LOG_STEPS.map((st, i) => (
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
 * 3. STEP 3 — CONSUMER GROUPS, SCALING & REBALANCING (moments: 6)
 * ========================================================================== */

const CONSUMER_STEPS = [
  {
    pill: "1 · What & Why",
    state: "Parallel team reads",
    tone: "info" as const,
    note: "A Consumer Group is a team of worker instances sharing one group.id. Kafka splits the topic's partitions across the group so multiple servers share the workload in parallel.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1-to-1 Rule",
    state: "4 partitions → 2 workers",
    tone: "ok" as const,
    note: "Golden rule: inside one group, each partition belongs to AT MOST 1 consumer (to preserve order). With 4 partitions and 2 consumers, C1 owns P0+P1 and C2 owns P2+P3.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Scale Out",
    state: "4 partitions → 4 workers",
    tone: "ok" as const,
    note: "Peak traffic hits! Scale the group up to 4 consumers — now every worker owns exactly 1 partition (P0→C1, P1→C2, P2→C3, P3→C4), doubling your throughput cleanly.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Idle Trap",
    state: "5th worker sits idle!",
    tone: "bad" as const,
    note: "Trap! Adding a 5th consumer (C5) to a 4-partition topic does ZERO extra work — C5 sits completely IDLE because partitions cannot be split between two workers in the same group.",
    anchor: { x: 540, y: 256 },
  },
  {
    pill: "5 · Rebalance",
    state: "Crash → reassign",
    tone: "warn" as const,
    note: "If C2 crashes or a new pod deploys, the Group Coordinator triggers a Rebalance to reassign P1 to a healthy worker. Use Cooperative Sticky Rebalance so other partitions do not pause!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Offset Commit",
    state: "Bookmark + DLQ",
    tone: "db" as const,
    note: "Commit offsets AFTER processing (manual commit) into __consumer_offsets for at-least-once safety. Make handlers idempotent so retries never double-charge, and route poison pills to a DLQ (Dead Letter Queue).",
    anchor: { x: 340, y: 256 },
  },
] as const;

export function KafkaConsumersScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CONSUMER_STEPS.length - 1);
  const step = CONSUMER_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 || idx === 2 ? "server" : idx === 3 ? "bad" : idx === 4 ? "warn" : "db";

  // Partition y-centers: 54, 104, 154, 204
  const pYs = [54, 104, 154, 204];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Watch a 4-partition topic scale from 2 to 4 to 5 consumers, spot the idle 5th consumer trap, handle a rebalance, and commit offsets safely with a DLQ (Dead Letter Queue).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Consumer Group Partition Assignment (4 Partitions)</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Four Kafka partitions mapped to 2, 4, or 5 consumers demonstrating the 1-to-1 partition rule, idle 5th consumer, rebalance, and offset commit">
              {/* Outer-rim zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left: 4-Partition Topic Box */}
              <rect x="18" y="20" width="188" height="224" rx="15" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.9" />
              <text x="112" y="38" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Topic: orders (4 Partitions)</text>
              {["P0", "P1", "P2", "P3"].map((p, pi) => (
                <g key={p}>
                  <rect x="30" y={42 + pi * 50} width="164" height="36" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="48" y={64 + pi * 50} fontSize="11" fontWeight="800" fill="#1e3568">{p}</text>
                  <text x="182" y={64 + pi * 50} textAnchor="end" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {idx === 5 && pi === 0 ? "committed: 42 ✓" : `[0][1][2][3]`}
                  </text>
                </g>
              ))}

              {/* MODE A: 2 Consumers (idx 0 or idx 1) */}
              {(idx === 0 || idx === 1) && (
                <>
                  {/* Wires BEFORE dots and cards */}
                  <path d="M 194 60 L 420 84" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 194 110 L 420 96" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 194 160 L 420 174" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 194 210 L 420 186" stroke="#4f3285" strokeWidth="2.2" fill="none" />

                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 194 60 L 420 84" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 194 110 L 420 96" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.5s" path="M 194 160 L 420 174" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.2s" path="M 194 210 L 420 186" />
                  </circle>

                  {/* Right Consumer Group container */}
                  <rect x="404" y="20" width="258" height="224" rx="15" fill="#fbfaf7" stroke="#244019" strokeWidth="1.8" />
                  <text x="533" y="40" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">
                    Consumer Group: billing-svc (2 workers)
                  </text>

                  <rect x="420" y="56" width="226" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="533" y="84" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Consumer C1</text>
                  <text x="533" y="103" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">Reads P0 + P1 (2 partitions)</text>

                  <rect x="420" y="144" width="226" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="533" y="172" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">Consumer C2</text>
                  <text x="533" y="191" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">Reads P2 + P3 (2 partitions)</text>
                </>
              )}

              {/* MODE B: 4 Consumers — Ideal 1-to-1 (idx 2) */}
              {idx === 2 && (
                <>
                  {pYs.map((py, pi) => (
                    <g key={py}>
                      <path d={`M 194 ${py + 6} L 420 ${py + 6}`} stroke="#244019" strokeWidth="2.3" fill="none" />
                      <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.4s" repeatCount="indefinite" begin={`${-0.3 * pi}s`} path={`M 194 ${py + 6} L 420 ${py + 6}`} />
                      </circle>
                    </g>
                  ))}

                  <rect x="404" y="20" width="258" height="224" rx="15" fill="#fbfaf7" stroke="#244019" strokeWidth="1.9" />
                  <text x="533" y="38" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Max Parallelism: 4 Workers = 4 Partitions ✓
                  </text>
                  {["C1 ← P0", "C2 ← P1", "C3 ← P2", "C4 ← P3"].map((label, ci) => (
                    <g key={label}>
                      <rect x="420" y={42 + ci * 50} width="226" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
                      <text x="533" y={64 + ci * 50} textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                        {label} · 100% Active ✓
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* MODE C: 5 Consumers — Idle 5th Worker Trap (idx 3) */}
              {idx === 3 && (
                <>
                  {[46, 86, 126, 166].map((cy, ci) => (
                    <g key={cy}>
                      <path d={`M 194 ${60 + ci * 50} L 420 ${cy + 14}`} stroke="#244019" strokeWidth="2" fill="none" />
                      <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                        <animateMotion dur="1.5s" repeatCount="indefinite" begin={`${-0.3 * ci}s`} path={`M 194 ${60 + ci * 50} L 420 ${cy + 14}`} />
                      </circle>
                    </g>
                  ))}

                  <rect x="404" y="18" width="258" height="236" rx="15" fill="#fbfaf7" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="533" y="36" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#a8402f">
                    5 Workers &gt; 4 Partitions → C5 Idle!
                  </text>
                  {["C1 ← P0", "C2 ← P1", "C3 ← P2", "C4 ← P3"].map((label, ci) => (
                    <g key={label}>
                      <rect x="420" y={44 + ci * 40} width="226" height="30" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                      <text x="533" y={63 + ci * 40} textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">{label}</text>
                    </g>
                  ))}
                  {/* Idle 5th Consumer */}
                  <rect x="420" y="206" width="226" height="36" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 3" />
                  <text x="533" y="228" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">
                    C5 · IDLE ✕ (No partition left!)
                  </text>
                </>
              )}

              {/* MODE D: Rebalance when C2 crashes (idx 4) */}
              {idx === 4 && (
                <>
                  <path d="M 194 60 L 420 60" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 194 110 L 420 68" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <path d="M 194 160 L 420 160" stroke="#244019" strokeWidth="2.1" fill="none" />
                  <path d="M 194 210 L 420 210" stroke="#244019" strokeWidth="2.1" fill="none" />

                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 194 110 L 420 68" />
                  </circle>

                  {/* Center Rebalance badge */}
                  <rect x="234" y="98" width="142" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="305" y="116" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">Cooperative Sticky</text>
                  <text x="305" y="131" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Only P1 moves → C1 ✓</text>

                  <rect x="404" y="20" width="258" height="224" rx="15" fill="#fbfaf7" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="533" y="38" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Rebalance: C2 Crashed → C1 Takes P1
                  </text>

                  <rect x="420" y="42" width="226" height="38" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="533" y="65" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">C1 ← P0 + P1 (reassigned)</text>

                  <rect x="420" y="92" width="226" height="36" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" strokeDasharray="4 3" />
                  <text x="533" y="114" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">C2 · Crashed (Heartbeat lost ✕)</text>

                  <rect x="420" y="142" width="226" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="533" y="164" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">C3 ← P2 (zero pause ✓)</text>

                  <rect x="420" y="192" width="226" height="36" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="533" y="214" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">C4 ← P3 (zero pause ✓)</text>
                </>
              )}

              {/* MODE E: Offset Commit & DLQ (idx 5) */}
              {idx === 5 && (
                <>
                  <path d="M 194 60 L 278 60" stroke="#1e3568" strokeWidth="2.3" fill="none" />
                  <path d="M 442 60 L 496 60" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 360 112 L 360 156" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 442 84 L 496 178" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" fill="none" />

                  <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 194 60 L 278 60" />
                  </circle>
                  <circle r="4.1" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 360 112 L 360 156" />
                  </circle>

                  {/* Consumer C1 */}
                  <rect x="278" y="24" width="164" height="88" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="360" y="52" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Consumer C1</text>
                  <text x="360" y="70" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1. Process event #42</text>
                  <text x="360" y="86" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">2. Dedup by eventId</text>
                  <text x="360" y="102" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4f3285">3. Commit offset 42 ✓</text>

                  {/* DB / Downstream */}
                  <rect x="496" y="28" width="166" height="68" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="579" y="56" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Billing DB</text>
                  <text x="579" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">Idempotent upsert ✓</text>

                  {/* __consumer_offsets */}
                  <rect x="256" y="156" width="208" height="84" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="360" y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">__consumer_offsets</text>
                  <text x="360" y="200" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">group: billing · P0 = 42</text>
                  <text x="360" y="218" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Bookmark survives restart ✓</text>

                  {/* DLQ */}
                  <rect x="496" y="156" width="166" height="84" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="579" y="182" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">DLQ Topic</text>
                  <text x="579" y="200" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a8402f">Dead Letter Queue</text>
                  <text x="579" y="218" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Isolates poison events</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Consumer group steps">
                {CONSUMER_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Topic Partitions</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Active Consumer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Rebalance</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Idle / Crash / DLQ</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CONSUMER_STEPS.map((st, i) => (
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
 * 4. STEP 4 — DURABILITY, ISR, KRAFT & ZERO-COPY (moments: 4, 2x2 Spotlight)
 * ========================================================================== */

const DURABILITY_STEPS = [
  {
    pill: "1/4 · acks=0",
    state: "Fire & forget",
    tone: "bad" as const,
    strip: "acks=0 · Fastest (~1 ms) · Zero confirmation · Broker crash drops events!",
    note: "acks=0 (Fire and Forget): Producer sends the batch over the network and never waits for a broker reply. Lowest latency (~1 ms / millisecond) and highest throughput, but any broker crash or packet drop silently loses data — only for non-critical metrics or click logs.",
    anchor: { x: 180, y: 16 },
  },
  {
    pill: "2/4 · acks=1",
    state: "Leader only",
    tone: "warn" as const,
    strip: "acks=1 · Balanced (~3–5 ms) · Leader confirms · Risk if Leader dies before followers copy!",
    note: "acks=1 (Leader Only): Producer waits until the Partition Leader writes the event to its local log, then returns OK. Good balance for analytics, but if the Leader crashes before Followers replicate that batch, the newly elected Leader will miss those events.",
    anchor: { x: 500, y: 16 },
  },
  {
    pill: "3/4 · acks=all + ISR",
    state: "Zero data loss",
    tone: "ok" as const,
    strip: "acks=all + min.insync.replicas=2 · Waits for ISR (In-Sync Replicas) · Zero committed loss ✓",
    note: "acks=all (or -1) + min.insync.replicas=2 (with Replication Factor = 3): The Leader waits until every broker in the ISR (In-Sync Replicas) set confirms the write. Survives 1 broker crash with zero lost events — mandatory for payments and orders.",
    anchor: { x: 180, y: 262 },
  },
  {
    pill: "4/4 · KRaft & Zero-Copy",
    state: "Modern internals",
    tone: "db" as const,
    strip: "KRaft (Kafka Raft) replaces ZooKeeper · OS (Operating System) sendfile Zero-Copy = 100s MB/s ✓",
    note: "Two secrets behind modern Kafka's speed and simplicity: KRaft (Kafka Raft Metadata Mode) removes ZooKeeper so metadata failover takes milliseconds, and OS (Operating System) Zero-Copy (sendfile) streams bytes straight from page cache to the network card bypassing JVM (Java Virtual Machine) heap copies.",
    anchor: { x: 500, y: 262 },
  },
] as const;

export function KafkaDurabilityScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DURABILITY_STEPS.length - 1);
  const step = DURABILITY_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone = idx === 0 ? "bad" : idx === 1 ? "warn" : idx === 2 ? "server" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Tune Kafka&apos;s durability dial from acks=0 to acks=all + ISR (In-Sync Replicas), and explain how KRaft (Kafka Raft Metadata Mode) and OS (Operating System) Zero-Copy keep clusters fast.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Durability Modes, ISR &amp; Modern Internals (2×2 Spotlight)</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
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

        <div className={s.topStrip}>
          <span className={s.topStripTag}>{step.pill}</span>
          <span>{step.strip}</span>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="2 by 2 spotlight grid comparing acks=0, acks=1, acks=all with ISR, and KRaft plus Zero-Copy">
              {/* Top/Bottom rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Quadrant 1 (Top-Left): acks=0 */}
              <g opacity={idx === 0 ? 1 : 0.4} style={{ cursor: "pointer" }} onClick={() => pick(0)}>
                <rect x="18" y="18" width="314" height="114" rx="14" fill="#fce0dc" stroke={idx === 0 ? "#2a2622" : "#e09a8e"} strokeWidth={idx === 0 ? "2.4" : "1.6"} />
                <text x="34" y="40" fontSize="11.4" fontWeight="800" fill="#7c271b">1/4 · acks=0 (Fire &amp; Forget)</text>
                <rect x="234" y="25" width="84" height="20" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                <text x="276" y="39" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">~1 ms · Risky</text>

                <path d="M 116 78 L 210 78" stroke="#a8402f" strokeWidth="2.1" strokeDasharray="5 3" fill="none" />
                {idx === 0 && (
                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 116 78 L 210 78" />
                  </circle>
                )}
                <rect x="34" y="58" width="82" height="40" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                <text x="75" y="82" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">Producer</text>

                <rect x="210" y="58" width="106" height="40" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                <text x="263" y="76" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c271b">Leader Broker</text>
                <text x="263" y="90" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#a8402f">No ACK waited</text>
                <text x="34" y="118" fontSize="9.1" fontWeight="700" fill="#7c271b">Use only for disposable telemetry / metrics</text>
              </g>

              {/* Quadrant 2 (Top-Right): acks=1 */}
              <g opacity={idx === 1 ? 1 : 0.4} style={{ cursor: "pointer" }} onClick={() => pick(1)}>
                <rect x="348" y="18" width="314" height="114" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#2a2622" : "#e2c179"} strokeWidth={idx === 1 ? "2.4" : "1.6"} />
                <text x="364" y="40" fontSize="11.4" fontWeight="800" fill="#6b4910">2/4 · acks=1 (Leader Only)</text>
                <rect x="562" y="25" width="86" height="20" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                <text x="605" y="39" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">~4 ms · Default</text>

                <path d="M 440 78 L 502 78" stroke="#b7852b" strokeWidth="2.1" fill="none" />
                <path d="M 578 78 L 604 78" stroke="#b7852b" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                {idx === 1 && (
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 440 78 L 502 78" />
                  </circle>
                )}
                <rect x="364" y="58" width="76" height="40" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                <text x="402" y="82" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">Producer</text>

                <rect x="502" y="58" width="76" height="40" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.5" />
                <text x="540" y="76" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Leader ✓</text>
                <text x="540" y="90" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#244019">ACK sent</text>

                <rect x="604" y="58" width="44" height="40" rx="9" fill="#fbfaf7" stroke="#cdbfab" strokeWidth="1.2" />
                <text x="626" y="76" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6f665c">F1</text>
                <text x="626" y="90" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#6f665c">async</text>
                <text x="364" y="118" fontSize="9.1" fontWeight="700" fill="#6b4910">Loss window if Leader crashes before F1 copies</text>
              </g>

              {/* Quadrant 3 (Bottom-Left): acks=all + ISR */}
              <g opacity={idx === 2 ? 1 : 0.4} style={{ cursor: "pointer" }} onClick={() => pick(2)}>
                <rect x="18" y="144" width="314" height="114" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#2a2622" : "#9ec57f"} strokeWidth={idx === 2 ? "2.4" : "1.6"} />
                <text x="34" y="166" fontSize="11.4" fontWeight="800" fill="#244019">3/4 · acks=all + ISR</text>
                <rect x="220" y="151" width="98" height="20" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                <text x="269" y="165" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Zero Loss ✓</text>

                <path d="M 104 204 L 146 204" stroke="#244019" strokeWidth="2.2" fill="none" />
                <path d="M 218 194 L 246 188 M 218 214 L 246 220" stroke="#244019" strokeWidth="2" fill="none" />
                {idx === 2 && (
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 104 204 L 146 204" />
                  </circle>
                )}
                <rect x="34" y="184" width="70" height="40" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                <text x="69" y="208" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Producer</text>

                <rect x="146" y="184" width="72" height="40" rx="9" fill="#fff3d6" stroke="#244019" strokeWidth="1.5" />
                <text x="182" y="202" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Leader</text>
                <text x="182" y="216" textAnchor="middle" fontSize="8" fontWeight="800" fill="#244019">min.isr=2</text>

                <rect x="246" y="176" width="72" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                <text x="282" y="192" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">F1 (ISR ✓)</text>
                <rect x="246" y="206" width="72" height="24" rx="7" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                <text x="282" y="222" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">F2 (ISR ✓)</text>

                <text x="34" y="246" fontSize="9.1" fontWeight="700" fill="#244019">RF=3 + min.insync.replicas=2 → Payments &amp; Orders</text>
              </g>

              {/* Quadrant 4 (Bottom-Right): KRaft & Zero-Copy */}
              <g opacity={idx === 3 ? 1 : 0.4} style={{ cursor: "pointer" }} onClick={() => pick(3)}>
                <rect x="348" y="144" width="314" height="114" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#2a2622" : "#c5afe8"} strokeWidth={idx === 3 ? "2.4" : "1.6"} />
                <text x="364" y="166" fontSize="11.4" fontWeight="800" fill="#4f3285">4/4 · KRaft &amp; Zero-Copy</text>
                <rect x="556" y="151" width="92" height="20" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                <text x="602" y="165" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">No ZooKeeper</text>

                <rect x="364" y="178" width="136" height="52" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                <text x="432" y="198" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f3285">KRaft Metadata</text>
                <text x="432" y="213" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Built-in Raft quorum</text>
                <text x="432" y="225" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">Fast controller failover</text>

                <rect x="512" y="178" width="136" height="52" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                <text x="580" y="198" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">OS Zero-Copy</text>
                <text x="580" y="213" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f473f">Page Cache → NIC</text>
                <text x="580" y="225" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">Skips JVM heap copy ✓</text>

                <text x="364" y="246" fontSize="9.1" fontWeight="700" fill="#4f3285">Streams 100s of MB (Megabytes)/sec per broker</text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Durability steps">
                {DURABILITY_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />acks=0 (fast/lossy)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />acks=1 (leader only)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />acks=all + ISR</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />KRaft &amp; Zero-Copy</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {DURABILITY_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE KAFKA VS QUEUE VS DIRECT CALL (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "clickstream",
    title: "1 · Clickstream Analytics",
    signal: "500,000 clicks/sec feeding live dashboards, ML models, and data lakes simultaneously",
    winner: "kafka" as const,
    winnerTone: "client" as const,
    winnerLabel: "Kafka Stream",
    winnerTools: "High Partitions · acks=1 · Multiple Groups",
    why: "Kafka excels at high-throughput append-only streams where multiple independent teams (Dashboards, ML, Warehouse) read the exact same click events at different speeds without interfering.",
    switchLater: "If traffic is tiny (<100 events/sec) and only 1 warehouse needs hourly CSV dumps, a simpler object-storage batch pipeline avoids cluster operations.",
    kafkaNote: "Winner! High throughput + multi-group fan-out",
    queueNote: "Deletes on read — hard to fan out & replay",
    directNote: "Overloads DB (Database) during traffic spikes",
  },
  {
    id: "orders",
    title: "2 · Order Event Bus",
    signal: "One checkout triggers Billing, Inventory, Shipping, and Fraud with zero lost orders",
    winner: "kafka" as const,
    winnerTone: "server" as const,
    winnerLabel: "Kafka (acks=all)",
    winnerTools: "key=orderId · acks=all · ISR=2 · DLQ",
    why: "Partitioning by orderId keeps Create → Pay → Ship strictly ordered, acks=all + ISR (In-Sync Replicas) prevents lost orders, and each microservice scales independently in its own Consumer Group.",
    switchLater: "Add the Transactional Outbox Pattern when writing to your SQL DB (Database) and publishing to Kafka so both stay atomic.",
    kafkaNote: "Winner! Ordered by orderId + durable fan-out",
    queueNote: "No native log replay if a downstream bug hits",
    directNote: "Tight coupling — 1 slow service blocks checkout",
  },
  {
    id: "email",
    title: "3 · Simple Email Job",
    signal: "Send welcome emails & password resets asynchronously with per-message retries",
    winner: "queue" as const,
    winnerTone: "warn" as const,
    winnerLabel: "RabbitMQ / SQS",
    winnerTools: "Task Queue · Per-Msg ACK · Backoff",
    why: "A traditional message queue like RabbitMQ or Amazon SQS (Simple Queue Service) is simpler here: no partition planning, per-message visibility timeouts, and built-in retry/DLQ (Dead Letter Queue) per email.",
    switchLater: "Switch to Kafka later only if multiple downstream services (CRM, Analytics, Audit) all need to consume and replay the same notification event stream.",
    kafkaNote: "Overkill — managing partitions for simple jobs",
    queueNote: "Winner! Zero-ops task queue + per-msg retry",
    directNote: "Slow SMTP calls block the signup HTTP response",
  },
  {
    id: "audit",
    title: "4 · Live Replay / Audit",
    signal: "Re-run last 7 days of financial events after fixing a bug or onboarding a new service",
    winner: "kafka" as const,
    winnerTone: "db" as const,
    winnerLabel: "Kafka Replay Log",
    winnerTools: "7-Day Retention · Offset Seek · Compaction",
    why: "Because Kafka retains immutable events on disk rather than deleting them on read, a new consumer group or fixed service simply seeks back to offset 0 (or any timestamp) and replays cleanly.",
    switchLater: "For multi-year legal archives (>30 days), enable Kafka Tiered Storage to offload older segments cheaply to S3/GCS while keeping recent days on local SSDs.",
    kafkaNote: "Winner! Seek offset 0 & replay any time",
    queueNote: "Messages vanish once ACKed — cannot replay",
    directNote: "No event history — only current DB row state",
  },
] as const;

export function KafkaChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "kafka",
      label: "Apache Kafka (Event Log)",
      badge: "LOG",
      badgeFill: "#dfebf9",
      badgeStroke: "#1e3568",
      y: 16,
      note: c.kafkaNote,
      path: "M 164 91 L 244 91 L 244 40 L 312 40",
      isWin: c.winner === "kafka",
    },
    {
      key: "queue",
      label: "Message Queue (RabbitMQ / SQS)",
      badge: "MQ",
      badgeFill: "#fff3d6",
      badgeStroke: "#b7852b",
      y: 72,
      note: c.queueNote,
      path: "M 164 91 L 312 91",
      isWin: c.winner === "queue",
    },
    {
      key: "direct",
      label: "Direct HTTP / DB Poll",
      badge: "RPC",
      badgeFill: "#fce0dc",
      badgeStroke: "#a8402f",
      y: 128,
      note: c.directNote,
      path: "M 164 91 L 244 91 L 244 152 L 312 152",
      isWin: false,
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Know when to pick Apache Kafka versus a simpler message queue like RabbitMQ or Amazon SQS (Simple Queue Service) — and when to switch as scale grows.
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

        <svg className={s.svg} viewBox="0 0 680 192" role="img" aria-label={`Comparing Kafka, Message Queue, and Direct HTTP for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Wires */}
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

          {/* Animated packet BEFORE lane cards */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes with clean clearance before PICK pill */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="312"
                y={lane.y}
                width="352"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              {/* Clean inline pastel badge */}
              <rect x="322" y={lane.y + 9} width="34" height="30" rx="8" fill={lane.badgeFill} stroke={lane.badgeStroke} strokeWidth="1.4" />
              <text x="339" y={lane.y + 28} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={lane.badgeStroke}>
                {lane.badge}
              </text>
              <text x="366" y={lane.y + 21} fontSize="11" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="366" y={lane.y + 37} fontSize="9.2" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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
          <div className={s.conBox}><b>⇄ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the Kafka Event Log Hub: Kafka is a distributed, append-only commit log split into Partitions for parallel scale, read by independent Consumer Groups with offset bookmarks, and protected by ISR (In-Sync Replicas) under KRaft (Kafka Raft Metadata Mode).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · vs RabbitMQ",
    say: "Point at Branch 1 (Append-Only Log): RabbitMQ is a smart broker that deletes messages after ACK — great for simple task queues. Kafka is a dumb broker with smart consumers: events stay on disk for days so multiple teams can fan out and replay from any offset.",
    anchor: { x: 506, y: 18 },
  },
  {
    label: "Q2 · Scale Consumers",
    say: "Point at Branch 2 (Consumer Groups): Inside one Consumer Group, max parallelism equals the number of partitions (1-to-1 rule). Adding a 5th consumer to a 4-partition topic leaves it idle — plan partition counts ahead and use Cooperative Sticky Rebalance.",
    anchor: { x: 506, y: 98 },
  },
  {
    label: "Q3 · Zero Loss",
    say: "Point at Branch 3 (Durability & ISR): For zero lost orders, set Replication Factor = 3, acks=all, and min.insync.replicas=2 on the producer, disable auto-commit on consumers, make handlers idempotent, and route poison pills to a DLQ (Dead Letter Queue).",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Ordering",
    say: "Point at Branch 1 wire (Key Routing): Kafka guarantees strict order ONLY within a single partition. Pass key = userId or orderId so hash(key) % N routes that entity's events to the same partition — and salt hot keys if one mega-tenant causes skew.",
    anchor: { x: 266, y: 42 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · When do you pick Kafka over RabbitMQ or SQS?",
    a: "Pick Kafka for high-throughput event streams, multi-team fan-out, and offset replay; pick RabbitMQ or SQS (Simple Queue Service) for simple task queues with per-message retries.",
  },
  {
    tab: 2,
    q: "Q2 · Why is my 5th consumer sitting idle?",
    a: "Each partition can only be assigned to 1 consumer inside a group to preserve order — 4 partitions cap parallelism at 4 active consumers.",
  },
  {
    tab: 3,
    q: "Q3 · How do you guarantee zero data loss in Kafka?",
    a: "Combine Replication Factor = 3, acks=all, min.insync.replicas=2, manual offset commits after processing, idempotent consumers, and a DLQ (Dead Letter Queue).",
  },
  {
    tab: 4,
    q: "Q4 · How does Kafka keep one user's events in order?",
    a: "Set key = userId so hash(key) % N pins all of that user's events to one partition, where append-only offsets preserve strict order.",
  },
] as const;

const PITCH_30S =
  "Apache Kafka is a distributed, append-only event log designed for high-throughput streaming and replay. Instead of deleting messages when read like a traditional queue, Kafka keeps events on disk across numbered Partitions — setting key = orderId hashes one entity's events into the same partition for strict ordering. Multiple downstream services read the same topic independently as separate Consumer Groups, scaling up to 1 active worker per partition while tracking their own offset bookmarks. For zero data loss on critical flows like payments, I configure Replication Factor = 3, acks=all, and min.insync.replicas=2 across ISR (In-Sync Replicas) managed by KRaft (Kafka Raft Metadata Mode), commit offsets manually after idempotent writes, and send poison-pill records to a DLQ (Dead Letter Queue).";

const MEMORY_PILLS = [
  "Append-Only Log (Replay Any Offset)",
  "Order Guaranteed Inside 1 Partition Only",
  "Max Active Consumers = Partition Count",
  "acks=all + min.insync.replicas=2 = Zero Loss",
  "KRaft Replaces ZooKeeper + OS Zero-Copy",
  "Manual Commit + Idempotency + DLQ",
];

export function KafkaInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showLog = idx === 0 || idx === 1 || idx === 4;
  const showGroup = idx === 0 || idx === 2;
  const showDurability = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Kafka whiteboard in your interview: connect Kafka Event Log to Partitions &amp; Key Order, Consumer Groups &amp; Rebalance, and Durability with ISR (In-Sync Replicas) &amp; KRaft.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Kafka Event Log to Log and Key Ordering, Consumer Groups, and ISR Durability">
          {/* Outer-rim zero-overlap PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Kafka Event Log Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/kafka/kafka-log.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Kafka Event Log</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">Append-Only Stream</text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 248 102 L 248 54 L 352 54"
            stroke={showLog ? "#1e3568" : "#d6cfc4"}
            strokeWidth={showLog ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />
          <path d="M 174 132 L 352 132" stroke={showGroup ? "#244019" : "#d6cfc4"} strokeWidth={showGroup ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 248 162 L 248 214 L 352 214" stroke={showDurability ? "#4f3285" : "#d6cfc4"} strokeWidth={showDurability ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE pills and branch boxes */}
          {showLog && idx !== 4 && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showGroup && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showDurability && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.2s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Key Routing pill on Branch 1 wire */}
          {idx === 4 && (
            <g>
              <rect x="194" y="42" width="144" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="57" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                hash(userId) % N ✓
              </text>
            </g>
          )}

          {/* Branch 1: Log, Partitions & Key Order */}
          <g opacity={showLog ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 || idx === 4 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/kafka/kafka-log.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#1e3568">1 · Log, Partitions &amp; Order</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Retention + Replay · Key → 1 Partition</text>
          </g>

          {/* Branch 2: Consumer Groups & Rebalance */}
          <g opacity={showGroup ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/kafka/consumer-group.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Consumer Groups</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">1-to-1 Cap · Cooperative Rebalance</text>
          </g>

          {/* Branch 3: Durability (acks=all, ISR, KRaft) */}
          <g opacity={showDurability ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <rect x="364" y="192" width="46" height="44" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.5" />
            <text x="387" y="212" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">ISR</text>
            <text x="387" y="226" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#244019">acks=all</text>
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Durability &amp; Internals</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">RF=3 · min.isr=2 · KRaft · Zero-Copy</text>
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
          <small>Step 1 · Model the Log</small>
          <span>Pick partition count for peak throughput and choose a partition key (orderId/userId) for ordering.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Scale Groups</small>
          <span>Give each downstream team its own Consumer Group (max 1 worker per partition) with manual commits.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Harden Delivery</small>
          <span>Set RF=3, acks=all, min.insync.replicas=2, idempotent handlers, and a DLQ (Dead Letter Queue).</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Kafka guarantees ordering only within a single partition via hash(key) % N, caps active workers per group at the partition count, and achieves zero committed data loss with RF=3, acks=all, min.insync.replicas=2, idempotent consumers, and a DLQ (Dead Letter Queue).&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;Kafka deletes messages once read, guarantees global order across the whole topic, and scales infinitely just by adding more consumers without increasing partitions.&rdquo;
        </div>
      </div>
    </div>
  );
}
