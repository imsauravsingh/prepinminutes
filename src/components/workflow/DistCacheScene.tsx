"use client";

/*
 * Bespoke white-stage visual scenes for Design a Distributed Cache:
 *   0. DistCacheIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Ask for Item, Save in Fast RAM, Instant Hit!
 *   1. DistCachePillarsScene   (Step 2, moments: 2) — Shard & Replicate (RAM) vs Eviction & Expiry (LRU / TTL) + At a glance + mini SVG
 *   2. DistCacheSizingScene    (Step 3, moments: 6) — Scope, 1M Reads/s, 80/20 Hot Set, RAM Budget, Hit Ratio Math, Stampede Math
 *   3. DistCacheArchScene      (Step 5, moments: 6) — DB Only, Cache-Aside, Hash Ring Shards, Primary + Replicas, Stampede Shield, Multi-Tier L1/L2
 *   4. DistCacheTradeoffsScene (Step 6, moments: 4) — 2×2 spotlight grid: Cache-Aside vs Write-Through, LRU vs LFU, Hot Key Defense, Stale Data TTL
 *   5. DistCacheChooseScene    (Step 7, moments: 4) — Read-Heavy Profile, Session Store, Viral Product Page, Financial Balance
 *   6. DistCacheInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DistCacheScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A DISTRIBUTED CACHE? (Smartphone App ↔ Speed Race Shelf)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Ask for Item",
  "3 · Save in Fast RAM",
  "4 · Instant Hit!",
] as const;

const INTRO_ITEMS = [
  {
    label: "Top Sneakers",
    category: "Shop · Trending",
    headline: "Air Glide Runner",
    preview: "$89 · 4.9★ · In Stock",
    crowd: "50,000 shoppers tapping now",
    tag: "HOT DEAL",
  },
  {
    label: "Match Score",
    category: "Sports · Live",
    headline: "Final Over Update",
    preview: "248 / 4 · 42.3 overs",
    crowd: "200,000 fans refreshing now",
    tag: "LIVE",
  },
  {
    label: "Breaking News",
    category: "News · Front Page",
    headline: "Moon Rover Lands",
    preview: "Live photos · 2m ago",
    crowd: "120,000 readers opening now",
    tag: "BREAKING",
  },
] as const;

export function DistCacheIntroScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [itemIdx, setItemIdx] = useState(0);

  const isFetched = step >= 1;
  const isSaved = step >= 2;
  const isHit = step >= 3;

  const activeItem = INTRO_ITEMS[itemIdx];
  const focusShelf = step === 1 || step === 2;

  const handlePrimaryTap = () => {
    if (step === 0) onPick?.(1);
    else if (step === 1) onPick?.(2);
    else if (step === 2) onPick?.(3);
    else onPick?.(0);
  };

  const bridgeTone = isHit ? "ok" : isSaved ? "cache" : isFetched ? "warn" : "bad";
  const bridgeStroke = isHit ? "#244019" : isSaved ? "#7b2541" : isFetched ? "#b7852b" : "#a8402f";
  const bridgeDot = isHit ? "#244019" : isSaved ? "#b8456c" : isFetched ? "#b7852b" : "#a8402f";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See why popular apps feel instant: tap any hot item on the <b>Shopper Phone</b> and compare the{" "}
          <b>Nearby Counter (1 ms HIT)</b> against walking all the way to the <b>Back Warehouse (45 ms MISS)</b>!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user story steps">
            {INTRO_STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={s.pillCompact}
                aria-pressed={step === i}
                onClick={() => onPick?.(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">
            No jargon yet
          </span>
        </div>

        <div className={s.cacheDemoGrid}>
          {/* LEFT: AUTHENTIC SMARTPHONE APP */}
          <div
            className={s.mobileDevice}
            data-focus={!focusShelf}
            data-point-now={!focusShelf ? "" : undefined}
            data-point-under={!focusShelf ? "" : undefined}
            onClick={() => onPick?.(isHit ? 3 : 0)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Everyday App</span>
                <span
                  className={s.rolePill}
                  data-tone={isHit ? "hit" : isSaved ? "warm" : isFetched ? "miss" : "slow"}
                >
                  {isHit ? "⚡ 1 ms HIT" : isSaved ? "Shelf Warm" : isFetched ? "45 ms MISS" : "45 ms Slow"}
                </span>
              </div>

              <div className={s.mobileBody}>
                <div className={s.itemPickerLabel}>Tap a popular item:</div>
                <div className={s.itemChips} role="group" aria-label="Popular app items">
                  {INTRO_ITEMS.map((it, i) => (
                    <button
                      key={it.label}
                      type="button"
                      className={s.itemChip}
                      aria-pressed={itemIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        setItemIdx(i);
                      }}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>

                {/* LIVE APP SCREEN CARD */}
                <div
                  className={s.appItemCard}
                  data-state={isHit ? "hit" : isSaved ? "warm" : isFetched ? "miss" : "pain"}
                >
                  <div className={s.appItemTop}>
                    <span className={s.appItemCat}>{activeItem.category}</span>
                    <span className={s.appItemTag} data-hit={isHit}>
                      {isHit ? "⚡ INSTANT" : activeItem.tag}
                    </span>
                  </div>

                  {step === 0 ? (
                    <div className={s.loaderRow}>
                      <svg className={s.spinnerSvg} viewBox="0 0 28 28" aria-hidden="true">
                        <circle cx="14" cy="14" r="10" fill="none" stroke="#e9cfc9" strokeWidth="3.2" />
                        <path d="M 14 4 A 10 10 0 0 1 24 14" fill="none" stroke="#a8402f" strokeWidth="3.2" strokeLinecap="round">
                          <animateTransform
                            attributeName="transform"
                            type="rotate"
                            from="0 14 14"
                            to="360 14 14"
                            dur="1.1s"
                            repeatCount="indefinite"
                          />
                        </path>
                      </svg>
                      <div className={s.loaderText}>
                        <b>Loading {activeItem.label}…</b>
                        <span>Waiting 45 ms on Back Warehouse every single tap</span>
                      </div>
                    </div>
                  ) : (
                    <div className={s.loadedContent}>
                      <div className={s.loadedHeadline}>{activeItem.headline}</div>
                      <div className={s.loadedPreview}>{activeItem.preview}</div>
                      <div className={s.loadedCrowd}>{activeItem.crowd}</div>
                    </div>
                  )}

                  <div className={s.latencyFooter} data-fast={isHit}>
                    <span>{isHit ? "Served from Nearby Counter" : "Fetched from Back Warehouse"}</span>
                    <b>{isHit ? "1 ms · 45× faster!" : "45 ms"}</b>
                  </div>
                </div>

                {/* INTERACTIVE PHONE CTA */}
                <button
                  type="button"
                  className={s.phoneActionBtn}
                  data-tone={isHit ? "hit" : isSaved ? "warm" : isFetched ? "miss" : "pain"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrimaryTap();
                  }}
                >
                  {step === 0 && `Tap "${activeItem.label}" →`}
                  {step === 1 && "Keep Copy on Nearby Counter →"}
                  {step === 2 && "Tap Again (Feel 1 ms Hit!) →"}
                  {step === 3 && "Clear Shelf (Try Cold Start) ↺"}
                </button>
              </div>
            </div>
          </div>

          {/* MIDDLE: LIVE REQUEST BRIDGE */}
          <div className={s.requestBridge} aria-hidden="true">
            <span className={s.bridgePill} data-tone={bridgeTone}>
              {isHit ? "← 1 ms" : isSaved ? "Save ✓" : isFetched ? "Miss →" : "45 ms →"}
            </span>
            <svg width="46" height="32" viewBox="0 0 46 32">
              <path
                d="M 4 16 L 42 16"
                stroke={bridgeStroke}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              <circle r="3.8" fill={bridgeDot} stroke="#2a2622" strokeWidth="1.1">
                <animateMotion
                  dur={isHit ? "0.65s" : "1.8s"}
                  repeatCount="indefinite"
                  path={isHit ? "M 42 16 L 4 16" : "M 4 16 L 42 16"}
                />
              </circle>
            </svg>
            <span className={s.bridgeSub} data-tone={bridgeTone}>
              {isHit ? "45× fast" : isSaved ? "Pinned" : isFetched ? "Back trip" : "Slow"}
            </span>
          </div>

          {/* RIGHT: TWO-SHELF SPEED RACE CARD */}
          <div
            className={s.shelfCard}
            data-focus={focusShelf}
            data-point-now={focusShelf ? "" : undefined}
            data-point-under={focusShelf ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.shelfHeader}>
              <div className={s.shelfHeaderTitle}>
                <img src="/icons/dch/cache-ram.jpg" alt="Fast memory shelf" />
                <span>Two-Shelf Speed Race</span>
              </div>
              <button
                type="button"
                className={s.clearShelfBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  onPick?.(isSaved ? 0 : 2);
                }}
              >
                {isSaved ? "Flush Shelf" : "Stock Shelf"}
              </button>
            </div>

            <div className={s.shelfBody}>
              {/* SHELF 1: NEARBY COUNTER / CACHE SHELF (PINK) */}
              <div className={s.shelfRow} data-kind="cache" data-active={isSaved}>
                <div className={s.shelfRowTop}>
                  <span className={s.shelfName}>Nearby Counter · Cache Shelf</span>
                  <span className={s.shelfBadge} data-tone={isHit ? "hit" : isSaved ? "cache" : "empty"}>
                    {isHit ? "⚡ 1 ms HIT" : isSaved ? "Stocked · Ready" : "Empty · MISS"}
                  </span>
                </div>
                <div className={s.shelfSlot} data-filled={isSaved}>
                  <span>{isSaved ? activeItem.label : "— empty front counter —"}</span>
                  <b>{isSaved ? activeItem.preview : "0 copies"}</b>
                </div>
              </div>

              {/* SHELF 2: BACK WAREHOUSE / MAIN STORAGE (PURPLE) */}
              <div className={s.shelfRow} data-kind="warehouse" data-active={!isHit}>
                <div className={s.shelfRowTop}>
                  <span className={s.shelfName}>Back Warehouse · Main Storage</span>
                  <span className={s.shelfBadge} data-tone={!isHit ? "warehouse" : "resting"}>
                    {isHit ? "0 trips · Resting" : "45 ms MISS"}
                  </span>
                </div>
                <div className={s.shelfSlot} data-filled="true">
                  <span>All store records (slow disk)</span>
                  <b>{isHit ? "Idle ✓" : "45 ms walk"}</b>
                </div>
              </div>

              {/* ANIMATED SVG STOPWATCH RACE BARS */}
              <div className={s.raceCard}>
                <div className={s.raceHead}>
                  <span>⏱ Live Stopwatch Race</span>
                  <span className={s.raceWinner} data-fast={isHit}>
                    {isHit ? "Counter wins · 45× faster!" : isSaved ? "Ready for 1 ms sprint" : "Warehouse takes 45 ms"}
                  </span>
                </div>
                <svg
                  className={s.raceSvg}
                  viewBox="0 0 280 76"
                  role="img"
                  aria-label="Animated stopwatch speed race comparing 1 ms Nearby Counter cache hit against 45 ms Back Warehouse miss"
                >
                  {/* Track 1: Nearby Counter (Pink / 1 ms) */}
                  <text x="2" y="13" fontSize="9.2" fontWeight="800" fill="#7b2541">
                    Nearby Counter (Cache)
                  </text>
                  <text x="278" y="13" textAnchor="end" fontSize="9.2" fontWeight="800" fill={isHit ? "#244019" : "#7b2541"}>
                    {isSaved ? "1 ms HIT" : "Empty"}
                  </text>
                  <rect x="2" y="19" width="276" height="13" rx="6.5" fill="#fde9ef" stroke="#e3a8bc" strokeWidth="1.2" />
                  {isSaved && (
                    <rect
                      x="3"
                      y="20"
                      width={isHit ? 22 : 16}
                      height="11"
                      rx="5.5"
                      fill={isHit ? "#7ea863" : "#d46a8e"}
                    >
                      {isHit && (
                        <animate attributeName="width" values="10;24;20" dur="0.9s" repeatCount="indefinite" />
                      )}
                    </rect>
                  )}
                  {isHit && (
                    <text x="32" y="29" fontSize="8.5" fontWeight="800" fill="#244019">
                      Done in 1 ms! ⚡
                    </text>
                  )}

                  {/* Track 2: Back Warehouse (Purple / 45 ms) */}
                  <text x="2" y="49" fontSize="9.2" fontWeight="800" fill="#4f3285">
                    Back Warehouse (Main Storage)
                  </text>
                  <text x="278" y="49" textAnchor="end" fontSize="9.2" fontWeight="800" fill="#4f3285">
                    45 ms MISS
                  </text>
                  <rect x="2" y="55" width="276" height="13" rx="6.5" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.2" />
                  <rect
                    x="3"
                    y="56"
                    width="260"
                    height="11"
                    rx="5.5"
                    fill="#8b6cc1"
                    opacity={isHit ? 0.35 : 0.92}
                  >
                    {!isHit && (
                      <animate attributeName="width" values="28;260;260" dur="2.2s" repeatCount="indefinite" />
                    )}
                  </rect>
                  <text x="256" y="65" textAnchor="end" fontSize="8.2" fontWeight="800" fill="#fff">
                    45 ms
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>45× faster reads</span>
              <span className={s.introBenefitPill}>Protects main storage</span>
              <span className={s.introBenefitPill}>Survives traffic spikes</span>
              <span className={s.introBenefitPill}>Lowers server cost</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Redis</span>
              <span className={s.introAppPill}>Memcached</span>
              <span className={s.introAppPill}>Amazon</span>
              <span className={s.introAppPill}>Instagram</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday magic of caching! Ready to scale it across dozens of machines?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS (moments: 2)
 * ========================================================================== */

const DCH_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Shard & Replicate (RAM)",
    icon: "/icons/dch/cache-ram.jpg",
    badge: "Consistent Hash Ring",
    meta: "Split terabytes of hot RAM (Random Access Memory) across cache shards and mirror each shard to read replicas",
    heading: "Shard & Replicate (RAM) — At a glance",
    tag: "1M Reads/s · Horizontal Scale",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like 16 coffee counters arranged in a circle, each handling specific last-name initials — if one cashier takes a break, their backup steps in.",
      },
      {
        label: "How keys find a shard",
        text: "Consistent Hashing with virtual nodes maps each key onto a hash ring so adding or removing a cache node moves only ~1/N of the keys.",
      },
      {
        label: "High availability",
        text: "Each Primary shard streams asynchronous updates to 1–2 Read Replicas; if a primary dies, a replica promotes in seconds without a full cold-start.",
      },
      {
        label: "Latency & throughput",
        text: "One Redis shard serves ~100K QPS (Queries Per Second) at ~1–2 ms (milliseconds); 16 shards easily absorb 1M+ QPS with headroom.",
      },
    ],
    pro: "Scales RAM capacity and network bandwidth linearly — just add more shards to the consistent hash ring.",
    con: "A single celebrity viral key still hashes to ONE shard unless mitigated by local L1 caching or key salting.",
  },
  {
    id: "server" as const,
    title: "2 · Eviction & Expiry (LRU / TTL)",
    icon: "/icons/dch/eviction-stack.jpg",
    badge: "Bounded Memory",
    meta: "RAM is precious and finite — evict cold items with LRU / LFU and expire stale entries with jittered TTL",
    heading: "Eviction & Expiry (LRU / TTL) — At a glance",
    tag: "O(1) Eviction · Fresh Data",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A small front-counter pastry case: stale items expire by their best-by timestamp (TTL), and when the shelf is full, the least-popular tray is removed first.",
      },
      {
        label: "O(1) LRU & LFU",
        text: "LRU (Least Recently Used) pairs a Hash Map + Doubly Linked List for O(1) get/put/evict; LFU (Least Frequently Used) protects popular keys from one-off scan bursts.",
      },
      {
        label: "Lazy + Active TTL",
        text: "TTL (Time To Live) checks expiry lazily on read AND runs a lightweight background sample sweep (e.g., 20 random keys every 100 ms) to reclaim RAM.",
      },
      {
        label: "Jitter stops thundering herds",
        text: "Add ±10% random jitter to every TTL (e.g., 300 s + rand(0..30 s)) so thousands of keys never expire on the exact same millisecond.",
      },
    ],
    pro: "Keeps memory usage strictly bounded (never OOM-crashes) while holding the hottest 20% of keys for 95%+ hit ratios.",
    con: "Setting TTL too long serves stale prices or permissions; setting TTL too short causes constant database misses.",
  },
] as const;

export function DistCachePillarsScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    DCH_PILLARS.length - 1
  );
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DCH_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two pillars of a Distributed Cache: scaling RAM (Random Access Memory) across a Consistent Hash Ring with replicas, and keeping memory bounded and fresh with O(1) LRU (Least Recently Used) eviction + jittered TTL (Time To Live).
        </span>
      </div>

      <div className={s.grid2}>
        {DCH_PILLARS.map((p, i) => {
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
                <span className={s.shapeBadge} data-tone={p.id}>
                  {p.badge}
                </span>
              </div>
              <img src={p.icon} alt={p.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{p.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>
            {current.tag}
          </span>
        </div>

        {/* Synced animated mini overview SVG */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="Consistent hash ring routing keys to Primary RAM shards with asynchronous read replicas"
            >
              {/* Wires painted BEFORE nodes */}
              <path d="M 148 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 44 L 418 32" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <path d="M 358 74 L 418 86" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 552 32 L 586 32" stroke="#244019" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <path d="M 552 86 L 586 86" stroke="#244019" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 148 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 358 44 L 418 32" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 358 74 L 418 86" />
              </circle>

              {/* App Server */}
              <rect x="14" y="22" width="134" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="81" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">App Client</text>
              <text x="81" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">GET user:42</text>
              <text x="81" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">1M reads/sec</text>

              {/* Hash Ring */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Hash Ring</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">hash(key) + vnodes</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Only ~1/N moves ✓</text>

              {/* Primary Shards */}
              <rect x="418" y="10" width="134" height="44" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="485" y="29" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7b2541">Shard A Primary</text>
              <text x="485" y="44" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">64 GB RAM · ~1 ms</text>

              <rect x="418" y="64" width="134" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="485" y="83" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">Shard B Primary</text>
              <text x="485" y="98" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">64 GB RAM · ~1 ms</text>

              {/* Replicas */}
              <rect x="586" y="10" width="80" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="626" y="29" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Replica A</text>
              <text x="626" y="44" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">Failover ✓</text>

              <rect x="586" y="64" width="80" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="626" y="83" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Replica B</text>
              <text x="626" y="98" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#244019">Failover ✓</text>
            </svg>
          ) : (
            <svg
              className={s.svg}
              viewBox="0 0 680 118"
              role="img"
              aria-label="O(1) LRU Doubly Linked List and Hash Map moving hot keys to head and evicting cold tail keys with TTL expiry"
            >
              {/* Wires painted BEFORE nodes */}
              <path d="M 164 59 L 214 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 526 59 L 574 59" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 164 59 L 214 59" />
              </circle>
              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 526 59 L 574 59" />
              </circle>

              {/* Hash Map */}
              <rect x="14" y="20" width="150" height="78" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="89" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">O(1) Hash Map</text>
              <text x="89" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">key → node pointer</text>
              <text x="89" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Instant lookup ✓</text>

              {/* Doubly Linked List */}
              <rect x="214" y="14" width="312" height="90" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="370" y="34" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                Doubly Linked List (Most Recent → Least Recent)
              </text>
              <rect x="228" y="44" width="84" height="48" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="270" y="65" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">HEAD · Hot</text>
              <text x="270" y="80" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">TTL 295s</text>

              <rect x="328" y="44" width="84" height="48" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
              <text x="370" y="65" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Warm Key</text>
              <text x="370" y="80" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">TTL 142s</text>

              <rect x="428" y="44" width="84" height="48" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.4" />
              <text x="470" y="65" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#a8402f">TAIL · Cold</text>
              <text x="470" y="80" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#a8402f">Evict next</text>

              {/* Evicted */}
              <rect x="574" y="24" width="92" height="70" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="620" y="53" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">Evicted ✕</text>
              <text x="620" y="71" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">RAM stays safe</text>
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
          <div className={s.proBox}>
            <b>✓ Big win:</b> {current.pro}
          </div>
          <div className={s.conBox}>
            <b>⚠ Watch out:</b> {current.con}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Distributed Cache interview with crisp scope: sub-2 ms (millisecond) P99 GET/SET/DELETE operations, 99.99% high availability, horizontal RAM (Random Access Memory) scaling, bounded memory via LRU (Least Recently Used) + TTL (Time To Live), and survival under hot keys and shard crashes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1M Reads/s",
    state: "100:1 Read-Heavy",
    tone: "ok" as const,
    note: "Suppose our platform handles 1,000,000 reads/sec (1M QPS — Queries Per Second) and 10,000 writes/sec. A single Redis shard comfortably serves ~100K QPS, so we need at least 10 shards for throughput — and 16 shards (or primary + replicas) for safe 50–60% CPU (Central Processing Unit) headroom during spikes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 80/20 Hot Set",
    state: "20% Drives 80%+",
    tone: "cache" as const,
    note: "You never cache the entire 10 TB (Terabyte) database! By the 80/20 power law, caching the hottest ~20% of active records (say ~500 million keys × ~1 KB average value + key metadata) requires ~500 GB (Gigabytes) of working set RAM.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · RAM Budget",
    state: "~1 TB Cluster",
    tone: "db" as const,
    note: "Never run RAM at 100% — leave 30–40% headroom for hash-table overhead, slab fragmentation, and snapshot copy-on-write forks. 500 GB working set × 1.5 overhead ≈ 750 GB–1 TB across 16 shards (64 GB RAM per shard), plus 1 replica per shard for failover.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Hit Ratio Math",
    state: "95% vs 99% Drop",
    tone: "warn" as const,
    note: "Hit ratio math is dramatic! At 1M reads/sec: a 99% hit rate sends only 10,000 misses/sec to your database. Drop just 4 points to 95% and DB load jumps 5× to 50,000 misses/sec! Every extra 1% hit rate saves huge database hardware cost.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Stampede Math",
    state: "1 Key = 20K Misses",
    tone: "bad" as const,
    note: "If ONE viral homepage key (20,000 reads/sec) expires at 12:00:00 and takes 50 ms to recompute from DB, then 20,000 × 0.05 s = 1,000 simultaneous duplicate DB queries slam your database at once! Single-flight request coalescing shrinks those 1,000 queries down to 1.",
    anchor: { x: 340, y: 254 },
  },
];

export function DistCacheSizingScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    SIZING_STEPS.length - 1
  );
  const step = SIZING_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "server"
        : idx === 2
          ? "cache"
          : idx === 3
            ? "db"
            : idx === 4
              ? "warn"
              : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Run the 60-second Distributed Cache math: 1M QPS (Queries Per Second) reads, 80/20 hot working set (~500 GB), ~1 TB total RAM (Random Access Memory) across 16 shards, why 99% → 95% hit ratio multiplies DB load by 5×, and how one expired hot key spawns 1,000 stampede queries.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Hit Ratio &amp; Stampede Math</span>
            <span className={s.stageBadge} data-tone={badgeTone}>
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "step"}
              onClick={() => setView("step")}
            >
              Step by step
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "all"}
              onClick={() => setView("all")}
            >
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="Distributed cache sizing charts covering scope, 1 million reads per second, 80/20 hot set, RAM budget, hit ratio math, and stampede math"
            >
              <rect
                x={step.anchor.x}
                y={step.anchor.y}
                width="2"
                height="2"
                fill="none"
                data-point-now=""
              />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">
                    Functional API (Core Ops)
                  </text>
                  {[
                    { t: "1. GET(key)", d: "Return cached value in ~1–2 ms or MISS" },
                    { t: "2. PUT(key, val, ttl)", d: "Insert/update entry with expiry TTL" },
                    { t: "3. DELETE(key)", d: "Explicitly invalidate on DB write" },
                    { t: "4. Auto Eviction", d: "LRU / LFU frees RAM when full" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="36" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#1e3568">{row.t}</text>
                      <text x="48" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}

                  <rect x="350" y="18" width="310" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="505" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#244019">
                    Non-Functional Goals (SLOs)
                  </text>
                  {[
                    { t: "Ultra-Low Latency", d: "< 2 ms P99 reads from RAM" },
                    { t: "High Throughput", d: "1,000,000+ reads/sec across shards" },
                    { t: "High Availability", d: "99.99% uptime via primary + replicas" },
                    { t: "Graceful Degradation", d: "Survive hot keys, stampedes & crashes" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1M READS/S */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">
                    Throughput Sizing: 1,000,000 Reads/sec (100:1 Read-Heavy)
                  </text>

                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Writes (PUT / DEL)</text>
                  <rect x="200" y="66" width="430" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="200" y="66" width="32" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="242" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">10,000 writes/sec</text>

                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#244019">Reads (GET key)</text>
                  <rect x="200" y="118" width="430" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="415" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    1,000,000 reads/sec (100× writes · 16 shards @ ~62K QPS each)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 210 132 L 620 132" />
                  </circle>

                  <rect x="40" y="172" width="286" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Single Node Ceiling</text>
                  <text x="54" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">1 Redis core ≈ 100K QPS → need ≥ 10 shards</text>

                  <rect x="344" y="172" width="296" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="358" y="194" fontSize="10.6" fontWeight="800" fill="#7b2541">Headroom Rule (16 Shards)</text>
                  <text x="358" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">Keep CPU under 60% so 2× traffic spikes stay &lt; 2 ms</text>
                </>
              )}

              {/* STEP 3: 80/20 HOT SET */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">
                    80/20 Working Set: Cache Only the Hottest ~500 GB
                  </text>

                  <text x="40" y="82" fontSize="10.4" fontWeight="800" fill="#4f3285">Full DB (10 TB)</text>
                  <rect x="176" y="66" width="464" height="24" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="408" y="82" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">
                    10 Billion total rows on SSD — ~50–80 ms disk read
                  </text>

                  <text x="40" y="124" fontSize="10.4" fontWeight="800" fill="#7b2541">Hot RAM (500 GB)</text>
                  <rect x="176" y="108" width="464" height="24" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="108" width="122" height="24" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="237" y="124" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">500 GB Hot</text>
                  <text x="310" y="124" fontSize="9.5" fontWeight="800" fill="#244019">
                    ← Serves 95–99% of all 1M reads/sec in ~1–2 ms!
                  </text>

                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="179" fontSize="10.8" fontWeight="800" fill="#7b2541">Working Set Formula</text>
                  <text x="56" y="198" fontSize="9.3" fontWeight="700" fill="#4f473f">500M hot keys × ~1 KB (key + JSON)</text>
                  <text x="56" y="215" fontSize="9.3" fontWeight="700" fill="#7b2541">= ~500 GB pure hot data ✓</text>

                  <rect x="350" y="156" width="290" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="179" fontSize="10.8" fontWeight="800" fill="#244019">Why Not Cache 10 TB?</text>
                  <text x="366" y="198" fontSize="9.3" fontWeight="700" fill="#4f473f">RAM costs ~15× more than SSD disk —</text>
                  <text x="366" y="215" fontSize="9.3" fontWeight="700" fill="#244019">caching cold 80% wastes $100K+/yr ✓</text>
                </>
              )}

              {/* STEP 4: RAM BUDGET */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">
                    Cluster RAM Budget: 500 GB Data × 1.5 Headroom ≈ 1 TB (16 Shards)
                  </text>

                  <rect x="40" y="64" width="166" height="58" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="123" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#7b2541">500 GB</text>
                  <text x="123" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Hot working set</text>

                  <text x="226" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="246" y="64" width="174" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="333" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">1.5×–2× Buffer</text>
                  <text x="333" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Slabs + fork headroom</text>

                  <text x="440" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="64" width="180" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#4f3285">~1 TB RAM</text>
                  <text x="550" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f3285">16 Shards × 64 GB ✓</text>

                  <text x="40" y="152" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    Topology: 16 Primary Shards (64 GB each) + 16 Read Replicas (High Availability):
                  </text>
                  {[
                    { t: "Shards 1–4", d: "256 GB + 4 Replicas" },
                    { t: "Shards 5–8", d: "256 GB + 4 Replicas" },
                    { t: "Shards 9–12", d: "256 GB + 4 Replicas" },
                    { t: "Shards 13–16", d: "256 GB + 4 Replicas" },
                  ].map((grp, gi) => (
                    <g key={grp.t}>
                      <rect x={40 + gi * 153} y="166" width="142" height="64" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                      <text x={111 + gi * 153} y="191" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">{grp.t}</text>
                      <text x={111 + gi * 153} y="211" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">{grp.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 5: HIT RATIO MATH */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">
                    Why Hit Ratio Matters: 99% vs 95% = 5× More Database Traffic!
                  </text>

                  {[
                    { rate: "99% Hit Rate", miss: "10,000 misses/s", w: 68, fill: "#e2f2d7", stroke: "#244019", tag: "DB sleeps at ~10% CPU ✓" },
                    { rate: "95% Hit Rate", miss: "50,000 misses/s", w: 220, fill: "#fff3d6", stroke: "#b7852b", tag: "5× DB load — alerts fire!" },
                    { rate: "90% Hit Rate", miss: "100,000 misses/s", w: 340, fill: "#fce0dc", stroke: "#a8402f", tag: "10× DB load — DB melts ✕" },
                  ].map((bar, bi) => {
                    const y = 70 + bi * 54;
                    return (
                      <g key={bar.rate}>
                        <text x="40" y={y + 21} fontSize="10.8" fontWeight="800" fill="#2a2622">{bar.rate}</text>
                        <rect x="152" y={y + 3} width={bar.w} height="28" rx="9" fill={bar.fill} stroke={bar.stroke} strokeWidth={bi === 0 ? "2" : "1.5"} />
                        <text x={162} y={y + 21} fontSize="9.4" fontWeight="800" fill={bar.stroke}>{bar.miss}</text>
                        <text x={162 + bar.w + 10} y={y + 21} fontSize="9.3" fontWeight="800" fill={bar.stroke}>{bar.tag}</text>
                      </g>
                    );
                  })}

                  <rect x="40" y="226" width="600" height="16" rx="6" fill="#fbfaf7" />
                  <text x="340" y="238" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f473f">
                    Rule of thumb: Always track Miss Rate (1 − Hit Rate) — that is what actually hits your database!
                  </text>
                </>
              )}

              {/* STEP 6: STAMPEDE MATH */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE nodes */}
                  <path d="M 188 106 L 254 106" stroke="#a8402f" strokeWidth="2.4" fill="none" />
                  <path d="M 434 106 L 500 106" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 188 106 L 254 106" />
                  </circle>
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 434 106 L 500 106" />
                  </circle>

                  {/* Expired Hot Key */}
                  <rect x="20" y="36" width="168" height="140" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="104" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">1 Hot Key Expires</text>
                  <text x="104" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">20,000 reads/sec</text>
                  <text x="104" y="102" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">× 50 ms DB query</text>
                  <rect x="34" y="118" width="140" height="42" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="104" y="136" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#a8402f">= 1,000 parallel</text>
                  <text x="104" y="151" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">DB queries at once!</text>

                  {/* Single-Flight Shield */}
                  <rect x="254" y="36" width="180" height="140" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="344" y="64" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Single-Flight Lock</text>
                  <text x="344" y="86" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">Request Coalescing</text>
                  <rect x="270" y="102" width="148" height="56" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="344" y="124" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">1 leader fetches DB</text>
                  <text x="344" y="142" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">999 wait ~50 ms &amp; share</text>

                  {/* Protected DB */}
                  <rect x="500" y="36" width="160" height="140" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="580" y="64" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Database Safe ✓</text>
                  <rect x="518" y="86" width="124" height="36" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="580" y="109" textAnchor="middle" fontSize="11" fontWeight="900" fill="#244019">1 Query (Not 1K)</text>
                  <text x="580" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#244019">+ ±10% TTL jitter</text>

                  {/* Bottom strip */}
                  <rect x="90" y="196" width="500" height="46" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">
                    Pro Bonus: Pair Single-Flight with Probabilistic Early Refresh (refresh hot key before TTL = 0)
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Zero users ever see a cache miss on the homepage!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing steps">
                {SIZING_STEPS.map((st, i) => (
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
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#e2f2d7" }} />1M Reads/s
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#fde9ef" }} />500 GB Hot Set
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#f2eaf9" }} />16 Shards (~1 TB)
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#fce0dc" }} />Stampede Math
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SIZING_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>
                    {st.state}
                  </span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => jumpToStep(i)}
                >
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
 * 3. STEP 5 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · DB Only",
    state: "~80 ms · Overloaded",
    tone: "bad" as const,
    latency: "~80 ms ⚠",
    latencyTone: "bad" as const,
    note: "Baseline: App Servers query the primary SQL/NoSQL database directly on every read. At 1M reads/sec, disk I/O and connection pools saturate immediately and P99 latency spikes to 80 ms+.",
    anchor: { x: 520, y: 254 },
  },
  {
    pill: "2 · Cache-Aside",
    state: "~2 ms · 95%+ Hits",
    tone: "ok" as const,
    latency: "~2 ms ✓",
    latencyTone: "server" as const,
    note: "Add Cache-Aside (Lazy Loading): App checks Redis first; on a miss, it reads the database, writes the key into Redis with a TTL (Time To Live), and returns. On DB writes, invalidate (delete) the cache key rather than racing to overwrite it.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "3 · Hash Ring Shards",
    state: "16 Shards · 1 TB",
    tone: "warn" as const,
    latency: "~1.5 ms ✓",
    latencyTone: "warn" as const,
    note: "One cache box caps out around ~100K QPS and ~64 GB RAM. Introduce a Consistent Hash Ring with virtual nodes (100–200 vnodes/shard) so keys spread evenly across 16 shards and adding a node moves only ~1/16 of keys.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "4 · Primary + Replicas",
    state: "Zero Cold Failover",
    tone: "db" as const,
    latency: "~1.5 ms ✓",
    latencyTone: "db" as const,
    note: "Attach 1–2 Read Replicas to every Primary shard via asynchronous replication. Replicas absorb extra read load and promote automatically via Sentinel / Cluster gossip if a primary crashes — avoiding a devastating cold-cache outage.",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "5 · Stampede Shield",
    state: "Coalesce + Jitter",
    tone: "cache" as const,
    latency: "~1.5 ms ✓",
    latencyTone: "cache" as const,
    note: "Protect the database from thundering herds: wrap cache misses in Single-Flight Request Coalescing (1 DB query per missing key), add ±10% random TTL jitter, and cache short-lived negative tombstones (e.g., 30 s) for missing IDs to stop cache penetration.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "6 · Multi-Tier L1/L2",
    state: "0.1 ms Hot Key",
    tone: "ok" as const,
    latency: "~0.1 ms ✓",
    latencyTone: "server" as const,
    note: "What if ONE celebrity key gets 500K reads/sec and overwhelms a single Redis shard? Add a tiny in-process L1 RAM cache (e.g., 5–10 s TTL) inside each App Server in front of the L2 Distributed Redis cluster — hot keys finish in ~0.1 ms with zero network hops!",
    anchor: { x: 260, y: 20 },
  },
];

export function DistCacheArchScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    ARCH_STEPS.length - 1
  );
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const hasCache = idx >= 1;
  const hasShards = idx >= 2;
  const hasReplicas = idx >= 3;
  const hasShield = idx >= 4;
  const hasL1 = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve from a melting single database (~80 ms) to a 1M QPS (Queries Per Second) Distributed Cache: Cache-Aside → 16 Consistent-Hash Shards → Primary + Replicas → Stampede Shield → Multi-Tier L1/L2 (~0.1 ms hot keys).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: App (L1) → Hash Ring Shards (L2) → DB</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Latency: {step.latency}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "step"}
              onClick={() => setView("step")}
            >
              Step by step
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "all"}
              onClick={() => setView("all")}
            >
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="Animated distributed cache architecture evolving from database only to cache-aside, consistent hash ring shards, primary plus replicas, stampede shield, and multi-tier L1 and L2 cache"
            >
              <rect
                x={step.anchor.x}
                y={step.anchor.y}
                width="2"
                height="2"
                fill="none"
                data-point-now=""
              />

              {/* Wires painted BEFORE boxes */}
              <path d="M 138 132 L 190 132" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path
                d="M 332 104 L 372 104 L 372 52 L 404 52"
                stroke={hasCache ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasCache ? "2.4" : "1.5"}
                strokeDasharray={hasCache ? undefined : "5 4"}
                fill="none"
              />
              <path
                d="M 332 132 L 404 132"
                stroke={hasReplicas ? "#244019" : "#d6cfc4"}
                strokeWidth={hasReplicas ? "2.2" : "1.5"}
                strokeDasharray={hasReplicas ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 332 160 L 372 160 L 372 214 L 404 214"
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 ? "2.6" : "1.7"}
                strokeDasharray={hasCache ? "4 3" : undefined}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.1s" path="M 138 132 L 190 132" />
              </circle>
              {hasCache && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.4s" path="M 332 104 L 372 104 L 372 52 L 404 52" />
                </circle>
              )}
              {hasReplicas && (
                <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 332 132 L 404 132" />
                </circle>
              )}
              <circle r="4.2" fill={idx === 0 ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur={idx === 0 ? "0.9s" : "2.4s"} repeatCount="indefinite" begin="-0.3s" path="M 332 160 L 372 160 L 372 214 L 404 214" />
              </circle>

              {/* Left: Clients */}
              <rect x="18" y="62" width="120" height="140" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/dch/cache-ram.jpg" x="48" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="78" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Clients</text>
              <rect x="28" y="160" width="100" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="78" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f473f">1M Reads/s</text>

              {/* Center: App Servers + Optional Shield / L1 */}
              <rect
                x="190"
                y="54"
                width="142"
                height="156"
                rx="15"
                fill={hasL1 ? "#e2f2d7" : hasShield ? "#fff3d6" : "#fff"}
                stroke={hasL1 ? "#244019" : hasShield ? "#b7852b" : "#2a2622"}
                strokeWidth={hasShield || hasL1 ? "2.2" : "1.8"}
              />
              <image href="/icons/storage/server-node.jpg" x="231" y="62" width="58" height="58" style={{ mixBlendMode: "multiply" }} />
              <text x="261" y="135" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                App Servers
              </text>
              <rect x="202" y="144" width="118" height="24" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.2" />
              <text x="261" y="160" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasL1 ? "#244019" : hasShield ? "#6b4910" : "#4f473f"}>
                {hasL1 ? "L1 RAM (~0.1 ms) ✓" : hasShield ? "Single-Flight Lock" : "Cache Client SDK"}
              </text>
              <rect x="202" y="174" width="118" height="24" rx="8" fill={idx === 0 ? "#fce0dc" : "#e2f2d7"} stroke={idx === 0 ? "#a8402f" : "#244019"} strokeWidth="1.2" />
              <text x="261" y="190" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: L2 Cache / Hash Ring Shards */}
              <g opacity={hasCache ? 1 : 0.34}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="68"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 1 || idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="40" fontSize="11.2" fontWeight="800" fill="#7b2541">
                  {hasShards ? "L2 Consistent Hash Ring (16 Shards)" : "L2 Redis Cache (Single Node)"}
                </text>
                {hasShards ? (
                  <>
                    {["Shard 1", "Shard 2", "…", "Shard 16"].map((sh, si) => (
                      <g key={sh}>
                        <rect x={420 + si * 58} y="49" width="52" height="26" rx="7" fill="#fff" stroke="#7b2541" strokeWidth="1.2" />
                        <text x={446 + si * 58} y="66" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7b2541">
                          {sh}
                        </text>
                      </g>
                    ))}
                  </>
                ) : (
                  <text x="420" y="61" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Cache-Aside: GET → hit (~2 ms) / miss → backfill
                  </text>
                )}
              </g>

              {/* Middle-Right: Read Replicas */}
              <g opacity={hasReplicas ? 1 : 0.34}>
                <rect
                  x="404"
                  y="100"
                  width="258"
                  height="64"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 3 ? "2.2" : "1.6"}
                />
                <text x="420" y="124" fontSize="11.2" fontWeight="800" fill="#244019">
                  Read Replicas + Auto Failover
                </text>
                <text x="420" y="143" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Async mirror per shard · Sentinel promotes in &lt; 3s
                </text>
              </g>

              {/* Bottom-Right: Origin Database */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={idx === 0 ? "#fce0dc" : "#f2eaf9"}
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 ? "2.3" : "1.6"}
              />
              <text x="420" y="202" fontSize="11.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                {idx === 0 ? "Origin Database — SATURATED ✕" : "Origin Database (Source of Truth)"}
              </text>
              <rect x="420" y="213" width="226" height="27" rx="8" fill="#fff" stroke={idx === 0 ? "#a8402f" : "#4f3285"} strokeWidth="1.2" />
              <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                {idx === 0
                  ? "1M reads/s slamming disk → ~80 ms!"
                  : hasShield
                    ? "Only ~1% misses · Coalesced & protected ✓"
                    : "Handles ~1–5% cache misses + durable writes"}
              </text>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Architecture evolution steps">
                {ARCH_STEPS.map((st, i) => (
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
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#fde9ef" }} />L2 Hash Ring Shards
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#e2f2d7" }} />Replicas / L1 (~0.1 ms)
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#fff3d6" }} />Stampede Shield
                </span>
                <span className={s.legendItem}>
                  <i className={s.legendDot} style={{ background: "#f2eaf9" }} />Origin DB
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ARCH_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>
                    {st.state}
                  </span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => jumpToStep(i)}
                >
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
 * 4. STEP 6 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Cache-Aside vs Write-Through",
    state: "Read-heavy vs fresh",
    tone: "info" as const,
    title: "1/4 · Cache-Aside vs Write-Through",
    sub: "Lazy load on miss vs sync write to both",
    points: [
      "Cache-Aside: only caches keys actually read (best default)",
      "Write-Through: writes cache + DB together (higher write latency)",
      "On DB update, DELETE cache key instead of racing to SET",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Cache-Aside (Lazy Loading) is the default for read-heavy workloads because only requested items consume RAM and the app stays resilient if cache dies. Write-Through keeps cache always warm and fresh, but pays extra write latency and wastes RAM on write-once keys.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · LRU vs LFU",
    state: "Recency vs popularity",
    tone: "ok" as const,
    title: "2/4 · LRU vs LFU Eviction",
    sub: "Recency list vs frequency counter",
    points: [
      "LRU (Least Recently Used): O(1) map + list; simple & fast",
      "LFU (Least Frequently Used): resists one-time scan bursts",
      "Production tip: Window-TinyLFU blends recency + frequency",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "LRU (Least Recently Used) is fast and great for news feeds where recent items are hot, but a single batch scan can flush your entire cache! LFU (Least Frequently Used) tracks access frequency so evergreen hot items survive scan storms.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Hot Key Defense",
    state: "Stop 1-shard melt",
    tone: "warn" as const,
    title: "3/4 · Hot Key Defense",
    sub: "When 1 viral key melts 1 shard",
    points: [
      "L1 in-process cache (5–10 s TTL) absorbs spikes locally",
      "Key salting: split key#1..key#10 across 10 shards",
      "Dedicated read replicas spread hot reads horizontally",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Consistent hashing balances key COUNT, not traffic SKEW. If a celebrity tweet or flash-sale SKU gets 500K QPS, one shard's NIC melts! Defend it with tiny L1 local RAM caches in app servers or by salting the key (hot_key#0..#9) across multiple shards.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Stale Data TTL",
    state: "Bounded staleness",
    tone: "db" as const,
    title: "4/4 · Stale Data & TTL Safety",
    sub: "Eventual consistency + CDC sync",
    points: [
      "Always attach a TTL (Time To Live) as a safety net",
      "Add ±10% random jitter so keys don't expire together",
      "Use CDC (Change Data Capture) binlog to invalidate reliably",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Cache and DB can drift if an app crashes between writing the DB and deleting the cache key. Always set a bounded jittered TTL as your safety net, and for strict freshness, stream DB binlog events via CDC (Change Data Capture) to invalidate cache asynchronously.",
    anchor: { x: 505, y: 256 },
  },
];

export function DistCacheTradeoffsScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    TRADEOFF_STEPS.length - 1
  );
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const coords = [
    { x: 20, y: 18 },
    { x: 350, y: 18 },
    { x: 20, y: 144 },
    { x: 350, y: 144 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Nail the 4 trade-offs interviewers always drill into: Cache-Aside vs Write-Through, LRU (Least Recently Used) vs LFU (Least Frequently Used), Hot Key Defense, and Stale Data TTL (Time To Live) + CDC (Change Data Capture).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Distributed Cache Trade-Offs</span>
            <span
              className={s.stageBadge}
              data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "db"}
            >
              {step.pill}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "step"}
              onClick={() => setView("step")}
            >
              Step by step
            </button>
            <button
              type="button"
              className={s.modeBtn}
              aria-pressed={view === "all"}
              onClick={() => setView("all")}
            >
              See all 4 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <div className={s.pillRowSingle} role="group" aria-label="Trade-off spotlight">
              {TRADEOFF_STEPS.map((st, i) => (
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

            <svg
              className={s.svg}
              viewBox="0 0 680 268"
              role="img"
              aria-label="2 by 2 spotlight grid comparing Cache-Aside versus Write-Through, LRU versus LFU, Hot Key Defense, and Stale Data TTL"
            >
              <rect
                x={step.anchor.x}
                y={step.anchor.y}
                width="2"
                height="2"
                fill="none"
                data-point-now=""
              />

              {TRADEOFF_STEPS.map((card, i) => {
                const active = idx === i;
                const pos = coords[i];
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width="310"
                      height="112"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text
                      x={pos.x + 16}
                      y={pos.y + 24}
                      fontSize="11.2"
                      fontWeight="800"
                      fill={card.stroke}
                    >
                      {card.title}
                    </text>
                    <text
                      x={pos.x + 16}
                      y={pos.y + 40}
                      fontSize="9.1"
                      fontWeight="700"
                      fill="#4f473f"
                    >
                      {card.sub}
                    </text>
                    {card.points.map((pt, pi) => (
                      <text
                        key={pt}
                        x={pos.x + 16}
                        y={pos.y + 60 + pi * 17}
                        fontSize="9.1"
                        fontWeight="700"
                        fill="#2a2622"
                      >
                        • {pt}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TRADEOFF_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>
                    {st.state}
                  </span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button
                  type="button"
                  className={s.playStepBtn}
                  onClick={() => jumpToStep(i)}
                >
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
 * 5. STEP 7 — CHOOSE THE RIGHT CACHING STRATEGY (moments: 4)
 * ========================================================================== */

const DCH_CHOOSE_CASES = [
  {
    id: "profile",
    title: "1 · Read-Heavy Profile",
    signal: "User bios & avatars read 500× for every 1 profile edit",
    winner: "aside" as const,
    winnerTone: "server" as const,
    winnerLabel: "Cache-Aside + TTL",
    winnerTools: "Redis LRU · Invalidate on Edit · 5m TTL",
    why: "Cache-Aside only loads active users into RAM (Random Access Memory), serves 98%+ of profile reads in ~1.5 ms, and deletes the cache key whenever a user edits their bio — with a 5-minute jittered TTL (Time To Live) as a safety net.",
    switchLater: "Add CDC (Change Data Capture) binlog invalidation if multiple microservices update the user table independently.",
    asideNote: "Winner! Lazy load + ~1.5 ms reads + clean delete",
    l1Note: "Unnecessary complexity unless 1 user is viral",
    bypassNote: "Wastes DB CPU re-reading unchanged profiles",
  },
  {
    id: "session",
    title: "2 · Session Store",
    signal: "Auth tokens & shopping carts checked on every API request",
    winner: "aside" as const,
    winnerTone: "client" as const,
    winnerLabel: "Replicated Redis + TTL",
    winnerTools: "Write-Through / Primary-Only · Sliding TTL",
    why: "Store sessions directly in a replicated Redis cluster with sliding TTL (e.g., 30 minutes) and AOF (Append-Only File) / replica persistence so a single node crash never logs out millions of active shoppers.",
    switchLater: "Use stateless signed JWT (JSON Web Token) + small Redis revocation blocklist if global multi-region latency dominates.",
    asideNote: "Winner! Replicated RAM + sliding expiry TTL",
    l1Note: "Risky: local L1 can hold revoked logout tokens!",
    bypassNote: "Too slow to hit SQL on every authenticated tap",
  },
  {
    id: "viral",
    title: "3 · Viral Product Page",
    signal: "Flash-sale sneaker drop: 500K shoppers hit ONE SKU at once",
    winner: "l1" as const,
    winnerTone: "warn" as const,
    winnerLabel: "L1 Local + L2 + Coalesce",
    winnerTools: "5s L1 RAM · Single-Flight · Key Salting",
    why: "One Redis shard melts at 500K QPS on a single hot key! A tiny 5-second L1 in-process cache in each App Server absorbs 99.9% of reads locally in ~0.1 ms, while Single-Flight coalescing protects the DB on refresh.",
    switchLater: "Push static product images & descriptions even closer to users on a CDN (Content Delivery Network) Edge cache.",
    asideNote: "Bottleneck: 1 Redis shard melts under 500K QPS!",
    l1Note: "Winner! L1 local RAM (~0.1 ms) + Single-Flight",
    bypassNote: "Instant database outage within 2 seconds!",
  },
  {
    id: "balance",
    title: "4 · Financial Balance",
    signal: "Bank ledger & double-spend check — stale data loses money",
    winner: "bypass" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Bypass Cache (ACID DB)",
    winnerTools: "Read Primary DB · Strong Consistency",
    why: "Never serve authoritative bank balances or inventory deductions from an eventually consistent cache! Route money-moving checks directly to the ACID (Atomicity, Consistency, Isolation, Durability) primary database with row locks or optimistic versioning.",
    switchLater: "You may cache non-critical UI badges (like 'last statement PDF'), but keep debit/credit checks strictly on the primary DB.",
    asideNote: "Dangerous: stale balance allows double-spending!",
    l1Note: "Broken: every app server sees a different balance",
    bypassNote: "Winner! Strong ACID DB truth — zero stale risk",
  },
] as const;

export function DistCacheChooseScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    DCH_CHOOSE_CASES.length - 1
  );
  const c = DCH_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "aside",
      label: "Distributed L2 Redis (Cache-Aside / Replicated)",
      icon: "/icons/dch/cache-ram.jpg",
      y: 18,
      note: c.asideNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "aside",
    },
    {
      key: "l1",
      label: "Multi-Tier L1 Local RAM + L2 + Single-Flight",
      icon: "/icons/dch/eviction-stack.jpg",
      y: 74,
      note: c.l1Note,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "l1",
    },
    {
      key: "bypass",
      label: "Bypass Cache → ACID Primary Database",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.bypassNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "bypass",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world workloads to the winning caching pattern — including knowing when NOT to cache at all (like financial balances).
        </span>
      </div>

      <div className={s.grid4}>
        {DCH_CHOOSE_CASES.map((item, i) => {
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
                <span className={s.shapeBadge} data-tone={item.winnerTone}>
                  {item.winnerLabel}
                </span>
              </div>
              <span className={s.shapeMeta}>{item.signal}</span>
            </button>
          );
        })}
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>
              {c.title} → {c.winnerLabel}
            </span>
            <span className={s.stageBadge} data-tone={c.winnerTone}>
              {c.winnerTools}
            </span>
          </div>
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 680 194"
          role="img"
          aria-label={`Winning distributed cache pattern comparison for ${c.title}`}
        >
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">
            {c.title}
          </text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">
            Winning pick →
          </text>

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
                x="310"
                y={lane.y}
                width="354"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image
                href={lane.icon}
                x="319"
                y={lane.y + 6}
                width="34"
                height="34"
                style={{ mixBlendMode: "multiply" }}
              />
              <text
                x="360"
                y={lane.y + 20}
                fontSize="10.2"
                fontWeight="800"
                fill={lane.isWin ? "#244019" : "#5b534a"}
              >
                {lane.label}
              </text>
              <text
                x="360"
                y={lane.y + 36}
                fontSize="8.8"
                fontWeight="700"
                fill={lane.isWin ? "#244019" : "#6f665c"}
              >
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect
                    x="602"
                    y={lane.y + 13}
                    width="54"
                    height="22"
                    rx="11"
                    fill="#fff"
                    stroke="#244019"
                    strokeWidth="1.3"
                  />
                  <text
                    x="629"
                    y={lane.y + 27}
                    textAnchor="middle"
                    fontSize="9.2"
                    fontWeight="800"
                    fill="#244019"
                  >
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}>
            <b>✓ Why pick this?</b> {c.why}
          </div>
          <div className={s.conBox}>
            <b>↻ When to switch later:</b> {c.switchLater}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 8 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Distributed Cache Hub: Start with sizing (1M reads/sec, 500 GB hot working set, 16 × 64 GB RAM shards with replicas), then walk the 3 branches — Consistent Hash Ring Sharding, O(1) LRU/TTL & Write Invalidation, and Failure Defense (Stampede, Hot Keys, and Shard Failover).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Cache Stampede",
    say: "Point at Branch 3 (Failure Defense): When a viral key expires, 1,000 requests can miss and slam the database simultaneously. I stop it with Single-Flight Request Coalescing (only 1 leader queries DB while others wait ~50 ms), ±10% random TTL jitter, and probabilistic early refresh before TTL hits zero.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q2 · Hot Key",
    say: "Point at Branch 1 (Sharding & Scale): Consistent hashing balances key count, not traffic skew — one celebrity key can still saturate a single shard's NIC. I defend it with a tiny 5–10 s L1 in-process cache in each App Server (~0.1 ms local reads) or by salting the hot key (key#0..#9) across multiple shards.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q3 · Stale Writes",
    say: "Point at Branch 2 (Eviction & Consistency): Under Cache-Aside, I update the DB first and then DELETE (not overwrite) the cache key to avoid concurrent write races. I always pair that with a bounded jittered TTL safety net, and use CDC (Change Data Capture) binlog streams when strict cross-service freshness is required.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Shard Dies",
    say: "Point above Branch 3 wire: If a primary shard crashes, Sentinel / Cluster gossip promotes its asynchronous Read Replica in seconds so we never suffer a cold-cache thundering herd. If an entire shard pair vanishes, consistent hashing reroutes only ~1/N keys while circuit breakers protect the database.",
    anchor: { x: 266, y: 170 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you prevent a Cache Stampede (Thundering Herd)?",
    a: "Use Single-Flight Request Coalescing (1 DB query per missing key), ±10% random TTL jitter, and probabilistic early refresh for hot keys.",
  },
  {
    tab: 2,
    q: "Q2 · What if ONE viral Hot Key melts a single Redis shard?",
    a: "Add a short-TTL (5–10 s) L1 in-process RAM cache in App Servers (~0.1 ms) or salt the hot key (key#0..#9) across multiple shards.",
  },
  {
    tab: 3,
    q: "Q3 · How do you avoid stale data when the database updates?",
    a: "Write DB first then DELETE the cache key, attach a bounded TTL safety net, and stream DB binlog via CDC (Change Data Capture) for reliable invalidation.",
  },
  {
    tab: 4,
    q: "Q4 · What happens when a cache shard crashes?",
    a: "Auto-promote its warm Read Replica in < 3 s via Sentinel/Cluster gossip; consistent hashing limits key movement to ~1/N if a node is removed.",
  },
] as const;

const PITCH_30S =
  "To design a Distributed Cache for 1 million reads/sec at sub-2 ms (millisecond) P99 latency, I size the 80/20 hot working set at ~500 GB (Gigabytes) and provision ~1 TB of RAM (Random Access Memory) across 16 Primary shards (64 GB each) plus 16 asynchronous Read Replicas for high availability. Keys route via Consistent Hashing with virtual nodes so scaling moves only ~1/N keys, and each shard enforces bounded memory using O(1) LRU (Least Recently Used) or LFU (Least Frequently Used) eviction plus lazy and active jittered TTL (Time To Live). For reads and writes, I default to Cache-Aside (update DB, then DELETE the cache key, backed by CDC binlog invalidation). Finally, I defend production with Single-Flight request coalescing against cache stampedes, short-TTL L1 local app caches against viral hot keys, and negative caching to stop 404 penetration storms.";

const MEMORY_PILLS = [
  "1M Reads/s · ~500 GB Hot Set → 16 × 64 GB Shards",
  "Consistent Hashing + Vnodes (~1/N key move)",
  "O(1) LRU (Map + DLL) + Lazy/Active Jittered TTL",
  "99% → 95% Hit Rate = 5× Database Load",
  "Single-Flight Coalescing Stops Stampedes",
  "L1 Local RAM (~0.1 ms) + Key Salting Stops Hot Keys",
];

export function DistCacheInterviewScene({
  at,
  onPick,
}: {
  at: number;
  onPick?: (idx: number) => void;
}) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(
    Math.max(0, manual && manual.at === at ? manual.idx : at),
    INTERVIEW_TABS.length - 1
  );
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

  const showShard = idx === 0 || idx === 2;
  const showEvict = idx === 0 || idx === 3;
  const showDefend = idx === 0 || idx === 1 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Distributed Cache whiteboard: connect the core cluster to Consistent Hash Ring Sharding, O(1) LRU/TTL &amp; Consistency, and Failure Defense (Stampedes, Hot Keys, and Shard Failover).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <svg
          className={s.svg}
          viewBox="0 0 680 264"
          role="img"
          aria-label="Interview whiteboard connecting Distributed Cache hub to Consistent Hashing and Hot Key Defense, Eviction TTL and Write Consistency, and Stampede and Shard Failover Defense"
        >
          {/* Dynamic outer-rim anchor */}
          <rect
            x={tab.anchor.x}
            y={tab.anchor.y}
            width="2"
            height="2"
            fill="none"
            data-point-now=""
          />

          {/* Left: Distributed Cache Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/dch/cache-ram.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">
            Distributed Cache
          </text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">
            1M R/s · 16 Shards
          </text>

          {/* Wires from Hub to 3 Branches */}
          <path
            d="M 174 102 L 248 102 L 248 54 L 352 54"
            stroke={showShard ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showShard ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 132 L 352 132"
            stroke={showEvict ? "#244019" : "#d6cfc4"}
            strokeWidth={showEvict ? "2.4" : "1.5"}
            fill="none"
          />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showDefend ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showDefend ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showShard && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showEvict && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showDefend && idx !== 4 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Shard Dies failover badge on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="192" y="182" width="148" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="266" y="197" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7c271b">
                Replica Promotes &lt; 3s
              </text>
            </g>
          )}

          {/* Branch 1: Sharding & Hot Keys */}
          <g opacity={showShard ? 1 : 0.34}>
            <rect
              x="352"
              y="20"
              width="308"
              height="68"
              rx="14"
              fill="#fff3d6"
              stroke={idx === 2 ? "#b7852b" : "#2a2622"}
              strokeWidth={idx === 2 ? "2.3" : "1.6"}
            />
            <image href="/icons/dch/cache-ram.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#6b4910">
              1 · Hash Ring &amp; Hot Keys
            </text>
            <text x="422" y="65" fontSize="9.4" fontWeight="700" fill="#4f473f">
              16 Shards + Vnodes · L1 Local + Salting
            </text>
          </g>

          {/* Branch 2: Eviction & Consistency */}
          <g opacity={showEvict ? 1 : 0.34}>
            <rect
              x="352"
              y="100"
              width="308"
              height="68"
              rx="14"
              fill="#e2f2d7"
              stroke={idx === 3 ? "#244019" : "#2a2622"}
              strokeWidth={idx === 3 ? "2.3" : "1.6"}
            />
            <image href="/icons/dch/eviction-stack.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#244019">
              2 · Eviction &amp; Consistency
            </text>
            <text x="422" y="145" fontSize="9.4" fontWeight="700" fill="#4f473f">
              O(1) LRU/LFU · Delete on Write · CDC + TTL
            </text>
          </g>

          {/* Branch 3: Stampede & Failover */}
          <g opacity={showDefend ? 1 : 0.34}>
            <rect
              x="352"
              y="180"
              width="308"
              height="68"
              rx="14"
              fill="#fce0dc"
              stroke={idx === 1 || idx === 4 ? "#a8402f" : "#2a2622"}
              strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"}
            />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#7c271b">
              3 · Stampede &amp; Failover
            </text>
            <text x="422" y="225" fontSize="9.4" fontWeight="700" fill="#4f473f">
              Single-Flight · ±10% Jitter · Warm Replicas
            </text>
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
          <button
            type="button"
            className={s.copyBtn}
            data-copied={copied}
            onClick={copyPitch}
          >
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>{PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>
            {m}
          </span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Size &amp; Shard</small>
          <span>1M reads/s, 500 GB hot set → 16 × 64 GB RAM shards + replicas on a Consistent Hash Ring.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Evict &amp; Sync</small>
          <span>O(1) LRU/LFU + jittered TTL; Cache-Aside deletes on DB write, backed by CDC binlog.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Spikes</small>
          <span>Single-Flight stops stampedes, L1 local RAM stops hot keys, replicas prevent cold-boot crashes.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I shard ~1 TB of RAM across 16 Primary + Replica pairs on a Consistent Hash Ring with virtual nodes, pair O(1) LRU eviction with jittered TTL and Cache-Aside key deletion, and protect against stampedes and hot keys with Single-Flight coalescing and a short-TTL L1 local cache.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just use hash(key) % N across Redis servers, set the same 5-minute TTL on every key, and cache bank balances so everything is fast.&rdquo;
        </div>
      </div>
    </div>
  );
}
