"use client";

/*
 * Bespoke white-stage visual scenes for Probabilistic Data Structures (Bloom Filters & HyperLogLog):
 *   1. ProbPillarsScene   (Step 1, moments: 2) — Bloom Filter vs HyperLogLog + dynamic At a glance 4-pointer card
 *   2. ProbBloomScene     (Step 2, moments: 7) — Interactive bit-array [0..9], 3 hash arrows, Definite NO, Maybe YES, False Positive, No Delete
 *   3. ProbHllScene       (Step 3, moments: 7) — Coin-flip analogy, binary leading zeros, 16,384 buckets, 12 KB vs 8 GB math, max() shard merge
 *   4. ProbSystemsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (Bloom, HLL, Count-Min Sketch, T-Digest / Top-K)
 *   5. ProbChooseScene    (Step 5, moments: 4) — 4 real-world cases + winning lane comparison + Why pick & When to switch
 *   6. ProbInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s pitch + Copy button
 */

import { useState } from "react";
import s from "./ProbScene.module.css";

/* ============================================================================
 * 1. STEP 1 — TWO PILLARS: BLOOM FILTER vs HYPERLOGLOG (moments: 2)
 * ========================================================================== */

const PROB_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Bloom Filter",
    icon: "/icons/prob/bloom-sieve.jpg",
    badge: "1 of 2",
    meta: "Ultra-compact bit array that checks membership in O(k) time — 0% false negatives, tiny ~1% false positives",
    heading: "Bloom Filter (Probabilistic Membership Sieve) — At a glance",
    tag: "Membership · Definite NO or Maybe YES",
    pointers: [
      {
        label: "Everyday analogy",
        text: "A fast club bouncer checking a tiny wristband punch card: if any hole is unpunched, you are definitely not inside!",
      },
      {
        label: "Question answered",
        text: "Have we seen this key before? Returns either Definite NO (skip disk!) or Maybe YES (verify in Database).",
      },
      {
        label: "Memory savings",
        text: "Stores ~10 bits per item (~1.2 GB / Gigabytes for 1 billion keys) instead of ~40 GB in a full Hash Set.",
      },
      {
        label: "Where it shines",
        text: "Cassandra & RocksDB SSTables (Sorted String Tables), Chrome Safe Browsing URLs, and username availability checks.",
      },
    ],
    pro: "Blocks 99% of useless disk reads for missing keys while using ~30x less RAM (Random Access Memory) than a Hash Set.",
    con: "Standard Bloom Filters cannot delete items (unsetting a shared 1 bit breaks another key) and have a tunable ~1% false-positive rate.",
  },
  {
    id: "db" as const,
    title: "2 · HyperLogLog",
    icon: "/icons/prob/hll-counter.jpg",
    badge: "2 of 2",
    meta: "Counts billions of unique items (cardinality) in a fixed 12 KB of RAM with ~0.81% standard error",
    heading: "HyperLogLog (HLL · Probabilistic Distinct Counter) — At a glance",
    tag: "Cardinality · Fixed 12 KB RAM",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Guessing crowd size by asking everyone the longest streak of coin Heads they flipped — 10 Heads in a row implies ~1,024 people!",
      },
      {
        label: "Question answered",
        text: "How many unique users, IP (Internet Protocol) addresses, or search queries arrived today — without storing any IDs (Identifiers)?",
      },
      {
        label: "Memory savings",
        text: "Uses a fixed 12 KB (Kilobytes) of RAM (Random Access Memory) even for 1 billion unique users (~650,000x smaller than an 8 GB Hash Set).",
      },
      {
        label: "Lossless merging",
        text: "Combine counts from 100 servers by taking the element-wise maximum of each bucket — zero double-counting of overlapping users!",
      },
    ],
    pro: "Turns an 8 GB (Gigabytes) exact distinct-count job into a 12 KB (Kilobytes) register array you can merge across regions in microseconds.",
    con: "Never returns exact counts (~0.81% error) and cannot tell you whether a specific user ID (Identifier) was seen.",
  },
] as const;

export function ProbPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PROB_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = PROB_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Trade 1% exactness for 30x to 650,000x less RAM (Random Access Memory): use Bloom Filters for fast membership checks and HyperLogLog (HLL) for billion-scale unique counting.
        </span>
      </div>

      <div className={s.grid2}>
        {PROB_PILLARS.map((t, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level Bloom Filter diagram hashing a key into a bit array to return Definite NO or Maybe YES">
              {/* Wires painted BEFORE dots and boxes */}
              <path d="M 134 59 L 210 59" stroke="#1e3568" strokeWidth="2.1" fill="none" />
              <path d="M 386 59 L 444 33" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 386 59 L 444 85" stroke="#b7852b" strokeWidth="2.1" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 134 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.6s" path="M 386 59 L 444 33" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 386 59 L 444 85" />
              </circle>

              {/* Key Input */}
              <rect x="16" y="24" width="118" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="75" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">Lookup Key</text>
              <text x="75" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">h1, h2, h3</text>

              {/* Bit Array Box */}
              <rect x="210" y="22" width="176" height="74" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="298" y="42" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">Bit Array (10 bits/key)</text>
              {[0, 1, 0, 1, 0, 1].map((bit, bi) => (
                <g key={bi}>
                  <rect
                    x={224 + bi * 25}
                    y="52"
                    width="22"
                    height="26"
                    rx="6"
                    fill={bit === 1 ? "#e2f2d7" : "#f7f4ee"}
                    stroke={bit === 1 ? "#244019" : "#cdbfab"}
                    strokeWidth="1.3"
                  />
                  <text x={235 + bi * 25} y="69" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={bit === 1 ? "#244019" : "#6f665c"}>
                    {bit}
                  </text>
                </g>
              ))}

              {/* Branch 1: Definite NO */}
              <rect x="444" y="10" width="220" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="458" y="29" fontSize="10.6" fontWeight="800" fill="#244019">Any bit is 0 → Definite NO ✓</text>
              <text x="458" y="44" fontSize="9.1" fontWeight="700" fill="#4f473f">0% false negatives · skip disk read</text>

              {/* Branch 2: Maybe YES */}
              <rect x="444" y="64" width="220" height="44" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="458" y="83" fontSize="10.6" fontWeight="800" fill="#6b4910">All bits are 1 → Maybe YES</text>
              <text x="458" y="98" fontSize="9.1" fontWeight="700" fill="#4f473f">~1% false positives · verify in DB</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="High-level HyperLogLog diagram hashing 1 billion user IDs into leading zero counts across 16,384 buckets using 12 KB RAM">
              {/* Wires */}
              <path d="M 150 59 L 210 59" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 386 59 L 444 59" stroke="#244019" strokeWidth="2.1" fill="none" />

              {/* Animated dots BEFORE boxes */}
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 150 59 L 210 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 386 59 L 444 59" />
              </circle>

              {/* Stream Box */}
              <rect x="16" y="24" width="134" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="83" y="53" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">1B Event Stream</text>
              <text x="83" y="71" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Hash → 0000101…</text>

              {/* Register Buckets Box */}
              <rect x="210" y="20" width="176" height="78" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.6" />
              <text x="298" y="40" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#2a2622">16,384 Buckets (12 KB)</text>
              {[4, 7, 2, 5, 6].map((val, vi) => (
                <g key={vi}>
                  <rect x={222 + vi * 31} y="50" width="26" height="32" rx="6" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x={235 + vi * 31} y="65" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">{val}</text>
                  <text x={235 + vi * 31} y="77" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#6f665c">max0</text>
                </g>
              ))}

              {/* Estimate Output */}
              <rect x="444" y="22" width="220" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="554" y="51" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">~1,000,000,000 Unique ✓</text>
              <text x="554" y="68" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Harmonic Mean · ±0.81% error</text>
              <text x="554" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">Fixed 12 KB vs 8 GB Hash Set</text>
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
 * 2. STEP 2 — BLOOM FILTER IN ACTION (moments: 7)
 * ========================================================================== */

const BLOOM_STEPS = [
  {
    pill: "1 · What",
    state: "Fast bit-array bouncer",
    tone: "info" as const,
    note: "A Bloom Filter is a compact array of bits (all starting at 0) paired with k fast hash functions (like h1, h2, h3). It answers membership questions in O(k) time with 0% false negatives (a NO is 100% certain) and a small tunable false-positive rate (a YES means check the Database).",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why & Where",
    state: "1.2 GB vs 40 GB RAM",
    tone: "warn" as const,
    note: "Storing 1 billion usernames or URLs in an exact Hash Set takes ~40 GB (Gigabytes) of RAM (Random Access Memory). A 1%-error Bloom Filter needs only ~10 bits per key (~1.2 GB) — used in Cassandra & RocksDB SSTables (Sorted String Tables), Chrome Safe Browsing, and CDN (Content Delivery Network) caches.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Hash & Set",
    state: "Insert alice → bits 1, 4, 6",
    tone: "ok" as const,
    note: "To insert the key alice, we run 3 independent hash functions: h1(alice) = 1, h2(alice) = 4, and h3(alice) = 6. We flip those 3 slots in our 10-bit array from 0 to 1 — we never store the actual string alice inside the filter!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Definite NO",
    state: "Lookup bob → bit 3 is 0",
    tone: "ok" as const,
    note: "Now look up bob: h1(bob) = 1 (bit is 1), h2(bob) = 3 (bit is 0!), h3(bob) = 8 (bit is 0!). Because even a single hashed slot is still 0, bob was NEVER inserted. Return Definite NO immediately and skip the expensive disk read!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "5 · Maybe YES",
    state: "Lookup alice → all 3 bits 1",
    tone: "info" as const,
    note: "Look up alice: h1(alice) = 1 (1), h2(alice) = 4 (1), and h3(alice) = 6 (1). Every checked bit is 1, so the Bloom Filter returns Maybe YES — now we safely perform the disk or Database lookup to fetch the actual record.",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · False Pos",
    state: "dave hits alice + carol bits",
    tone: "warn" as const,
    note: "After inserting carol (bits 4, 6, 9), suppose unseen key dave hashes to h1=1, h2=6, h3=9. All three bits happen to be 1 from alice and carol! The filter says Maybe YES (a False Positive) — the Database check catches that dave is missing. More bits m lowers this rate!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "7 · No Delete",
    state: "Flipping 1→0 breaks alice!",
    tone: "bad" as const,
    note: "Why can you NOT delete from a standard Bloom Filter? Trying to delete carol by resetting bit 6 from 1 back to 0 accidentally erases alice too (alice also relies on bit 6!), causing a forbidden False Negative. Fix: use a Counting Bloom Filter (4-bit counters) or a Cuckoo Filter!",
    anchor: { x: 340, y: 256 },
  },
];

const BIT_X = (index: number) => 60 + index * 56;

export function ProbBloomScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BLOOM_STEPS.length - 1);
  const step = BLOOM_STEPS[idx];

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
      ? "Bloom Filter: The 2 Core Guarantees"
      : idx === 1
        ? "Why Bloom Filters Exist & Where They Run"
        : idx === 2
          ? "Insert Key: 3 Hashes Flip Bits 0 → 1"
          : idx === 3
            ? "Lookup Miss: Any 0 Bit = Definite NO"
            : idx === 4
              ? "Lookup Hit: All 1 Bits = Maybe YES"
              : idx === 5
                ? "Collision: Unseen Key Hits Shared 1s"
                : "Why Standard Bloom Filters Cannot Delete";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2 || idx === 3
          ? "server"
          : idx === 4
            ? "client"
            : idx === 5
              ? "warn"
              : "bad";

  const stageBadgeText =
    idx === 0
      ? "0% False Neg"
      : idx === 1
        ? "~30x Less RAM"
        : idx === 2
          ? "Write Path"
          : idx === 3
            ? "Definite NO ✓"
            : idx === 4
              ? "Maybe YES"
              : idx === 5
                ? "False Positive"
                : "No Delete ✕";

  // Bit-array state per interactive step (idx 2..6)
  // Indices: 0 1 2 3 4 5 6 7 8 9
  // alice -> 1, 4, 6; carol -> 4, 6, 9; bob -> 1, 3, 8; dave -> 1, 6, 9
  const bitValues =
    idx === 2 || idx === 3 || idx === 4
      ? [0, 1, 0, 0, 1, 0, 1, 0, 0, 0]
      : idx === 5
        ? [0, 1, 0, 0, 1, 0, 1, 0, 0, 1]
        : [0, 1, 0, 0, 1, 0, 0, 0, 0, 0]; // idx === 6: bit 6 & 9 cleared on bad delete of carol

  const hashTargets =
    idx === 2 || idx === 4
      ? [1, 4, 6]
      : idx === 3
        ? [1, 3, 8]
        : idx === 5
          ? [1, 6, 9]
          : [4, 6, 9];

  const activeKey =
    idx === 2
      ? 'Insert: "alice"'
      : idx === 3
        ? 'Lookup: "bob"'
        : idx === 4
          ? 'Lookup: "alice"'
          : idx === 5
            ? 'Lookup: "dave" (unseen!)'
            : 'Delete: "carol" (unsafe!)';

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Follow a 10-bit Bloom Filter step by step: watch 3 hash functions flip bits from 0 to 1, reject missing keys in nanoseconds, trigger a false-positive collision, and see why unsetting a bit breaks other keys.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {stageBadgeText}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Interactive Bloom Filter visualization showing bit array operations, hash functions, lookups, false positives, and why deletion fails">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS A BLOOM FILTER? */}
              {idx === 0 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 340 84 L 180 132" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 340 84 L 500 132" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 340 84 L 180 132" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 340 84 L 500 132" />
                  </circle>

                  {/* Top: Bloom Filter Sieve */}
                  <rect x="172" y="16" width="336" height="72" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <image href="/icons/prob/bloom-sieve.jpg" x="186" y="26" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="252" y="44" fontSize="12.4" fontWeight="800" fill="#1e3568">Bloom Filter (Bit Array)</text>
                  <text x="252" y="62" fontSize="9.6" fontWeight="700" fill="#2a2622">Stores 0/1 bits only — never stores full keys</text>
                  <text x="252" y="77" fontSize="8.8" fontWeight="700" fill="#4f473f">Checked in O(k) time (~nanoseconds in RAM)</text>

                  {/* Left: Definite NO */}
                  <rect x="20" y="132" width="308" height="84" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="174" y="158" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    Definite NO · 100% Certain ✓
                  </text>
                  <text x="174" y="177" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    Zero False Negatives — guaranteed!
                  </text>
                  <text x="174" y="196" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    If any bit is 0, skip the slow Disk / DB read
                  </text>

                  {/* Right: Maybe YES */}
                  <rect x="352" y="132" width="308" height="84" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="506" y="158" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">
                    Maybe YES · ~1% False Positive
                  </text>
                  <text x="506" y="177" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    All checked bits are 1 (possibly from other keys)
                  </text>
                  <text x="506" y="196" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">
                    Verify in the Database to confirm the key exists
                  </text>

                  {/* Bottom rule pill */}
                  <rect x="136" y="228" width="408" height="28" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="340" y="246" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">
                    Rule of thumb: ~10 bits per item gives ~1% false positive rate!
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  {/* Wire */}
                  <path d="M 232 94 L 284 94" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 232 94 L 284 94" />
                  </circle>
                  <text x="258" y="82" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">30x less</text>

                  {/* Left: Exact Hash Set */}
                  <rect x="20" y="20" width="212" height="148" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="126" y="45" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#7c271b">Exact Hash Set</text>
                  <text x="126" y="64" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">1 Billion keys × 40 bytes</text>
                  <rect x="42" y="80" width="168" height="36" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="126" y="103" textAnchor="middle" fontSize="13" fontWeight="900" fill="#a8402f">~40 GB RAM</text>
                  <text x="126" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7c271b">Expensive · spills to disk!</text>
                  <text x="126" y="153" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">Stores every full string</text>

                  {/* Right: Bloom Filter + 4 Real Uses */}
                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="472" y="43" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Bloom Filter: ~1.2 GB RAM for 1B Keys ✓
                  </text>
                  <text x="472" y="59" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Fits cleanly in RAM (Random Access Memory) in production:
                  </text>

                  <rect x="300" y="70" width="166" height="38" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="383" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Cassandra / RocksDB</text>
                  <text x="383" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Skip missing SSTables</text>

                  <rect x="478" y="70" width="166" height="38" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="561" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Chrome Safe Browsing</text>
                  <text x="561" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Flag malicious URLs locally</text>

                  <rect x="300" y="116" width="166" height="38" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="383" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Username Sign-up</text>
                  <text x="383" y="146" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Instant free-name check</text>

                  <rect x="478" y="116" width="166" height="38" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="561" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">CDN Cache Guard</text>
                  <text x="561" y="146" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Ignore one-hit wonders</text>

                  {/* Bottom Strip */}
                  <rect x="20" y="182" width="640" height="72" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <rect x="34" y="193" width="128" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="98" y="206" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">THE SWEET SPOT</text>
                  <text x="176" y="206" fontSize="9.5" fontWeight="700" fill="#4f473f">
                    Place a Bloom Filter IN FRONT of slow disk or network calls:
                  </text>
                  <rect x="34" y="220" width="612" height="24" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="340" y="236" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">
                    99% of missing keys stop in RAM (~100 ns) · Only ~1% false positives hit disk ✓
                  </text>
                </>
              )}

              {/* STEPS 3–7: INTERACTIVE 10-BIT ARRAY + 3 HASH ARROWS */}
              {idx >= 2 && (
                <>
                  {/* 3 Hash Wires from top key box (center x=340, y=68) to target bit cells (y=138) */}
                  {hashTargets.map((bitIdx, hi) => {
                    const tx = BIT_X(bitIdx) + 24;
                    const midY = 98 + hi * 6;
                    const path = `M 340 66 L 340 ${midY} L ${tx} ${midY} L ${tx} 138`;
                    const isMissBit = idx === 3 && bitValues[bitIdx] === 0;
                    const isBreakBit = idx === 6 && bitIdx === 6;
                    const wireColor = isMissBit || isBreakBit ? "#a8402f" : idx === 5 ? "#b7852b" : "#1e3568";
                    return (
                      <g key={hi}>
                        <path
                          d={path}
                          stroke={wireColor}
                          strokeWidth="2.1"
                          strokeDasharray={isMissBit || isBreakBit ? "5 3" : undefined}
                          fill="none"
                        />
                        <circle r="4" fill={wireColor} stroke="#2a2622" strokeWidth="1.1">
                          <animateMotion dur={`${1.4 + hi * 0.25}s`} repeatCount="indefinite" begin={`${-0.3 * hi}s`} path={path} />
                        </circle>
                      </g>
                    );
                  })}

                  {/* Top Key Pill */}
                  <rect
                    x="186"
                    y="16"
                    width="308"
                    height="52"
                    rx="14"
                    fill={idx === 6 ? "#fce0dc" : idx === 5 ? "#fff3d6" : "#dfebf9"}
                    stroke={idx === 6 ? "#a8402f" : idx === 5 ? "#b7852b" : "#1e3568"}
                    strokeWidth="1.9"
                  />
                  <text
                    x="340"
                    y="38"
                    textAnchor="middle"
                    fontSize="12.2"
                    fontWeight="800"
                    fill={idx === 6 ? "#7c271b" : idx === 5 ? "#6b4910" : "#1e3568"}
                  >
                    {activeKey}
                  </text>
                  <text x="340" y="56" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f473f">
                    {`h1 → [${hashTargets[0]}]   ·   h2 → [${hashTargets[1]}]   ·   h3 → [${hashTargets[2]}]`}
                  </text>

                  {/* Hash label pills just above target bit cells */}
                  {hashTargets.map((bitIdx, hi) => {
                    const cx = BIT_X(bitIdx) + 24;
                    const isMiss = idx === 3 && bitValues[bitIdx] === 0;
                    const isBreak = idx === 6 && bitIdx === 6;
                    return (
                      <g key={`lbl-${hi}`}>
                        <rect
                          x={cx - 16}
                          y="116"
                          width="32"
                          height="18"
                          rx="8"
                          fill={isMiss || isBreak ? "#fce0dc" : idx === 5 ? "#fff3d6" : "#e2f2d7"}
                          stroke={isMiss || isBreak ? "#a8402f" : idx === 5 ? "#b7852b" : "#244019"}
                          strokeWidth="1.2"
                        />
                        <text
                          x={cx}
                          y="128"
                          textAnchor="middle"
                          fontSize="8.8"
                          fontWeight="800"
                          fill={isMiss || isBreak ? "#a8402f" : idx === 5 ? "#6b4910" : "#244019"}
                        >
                          {`h${hi + 1}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* 10-Bit Array [0..9] */}
                  {bitValues.map((val, bi) => {
                    const x = BIT_X(bi);
                    const isHit = hashTargets.includes(bi);
                    const isRed = (idx === 3 && isHit && val === 0) || (idx === 6 && bi === 6);
                    const isWarn = idx === 5 && isHit;
                    const fill = isRed
                      ? "#fce0dc"
                      : isWarn
                        ? "#fff3d6"
                        : isHit && val === 1
                          ? "#e2f2d7"
                          : val === 1
                            ? "#dfebf9"
                            : "#fbfaf7";
                    const stroke = isRed
                      ? "#a8402f"
                      : isWarn
                        ? "#b7852b"
                        : isHit
                          ? "#244019"
                          : val === 1
                            ? "#1e3568"
                            : "#cdbfab";
                    return (
                      <g key={bi}>
                        <rect
                          x={x}
                          y="140"
                          width="48"
                          height="48"
                          rx="10"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isHit ? "2.3" : "1.4"}
                        />
                        <text
                          x={x + 24}
                          y="168"
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="900"
                          fill={isRed ? "#a8402f" : isWarn ? "#6b4910" : val === 1 ? "#244019" : "#6f665c"}
                        >
                          {val}
                        </text>
                        <text x={x + 24} y="182" textAnchor="middle" fontSize="8" fontWeight="700" fill="#6f665c">
                          {`[${bi}]`}
                        </text>
                        {idx === 6 && bi === 6 && (
                          <text x={x + 24} y="200" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#a8402f">
                            1→0 ✕
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Bottom Verdict Strip */}
                  <rect
                    x="60"
                    y="208"
                    width="560"
                    height="48"
                    rx="13"
                    fill={
                      idx === 2 || idx === 3
                        ? "#e2f2d7"
                        : idx === 4
                          ? "#dfebf9"
                          : idx === 5
                            ? "#fff3d6"
                            : "#fce0dc"
                    }
                    stroke={
                      idx === 2 || idx === 3
                        ? "#244019"
                        : idx === 4
                          ? "#1e3568"
                          : idx === 5
                            ? "#b7852b"
                            : "#a8402f"
                    }
                    strokeWidth="1.7"
                  />
                  <text
                    x="340"
                    y="228"
                    textAnchor="middle"
                    fontSize="11.2"
                    fontWeight="800"
                    fill={
                      idx === 2 || idx === 3
                        ? "#244019"
                        : idx === 4
                          ? "#1e3568"
                          : idx === 5
                            ? "#6b4910"
                            : "#7c271b"
                    }
                  >
                    {idx === 2
                      ? 'Bits [1], [4], [6] flipped 0 → 1! Key "alice" is now recorded.'
                      : idx === 3
                        ? 'Bit [3] and [8] are 0 → DEFINITE NO! Skip disk read immediately ✓'
                        : idx === 4
                          ? 'Bits [1], [4], [6] are all 1 → MAYBE YES! Confirm "alice" in Database.'
                          : idx === 5
                            ? 'FALSE POSITIVE! "dave" hits bits [1] (alice) + [6],[9] (carol) → DB catches it.'
                            : 'BROKEN! Clearing bit [6] for "carol" breaks "alice" (False Negative ✕)'}
                  </text>
                  <text x="340" y="246" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    {idx === 2
                      ? "Original string is discarded — only 3 bit flips remain in RAM."
                      : idx === 3
                        ? "Zero False Negatives: if bob had been added, bits [3] and [8] would be 1."
                        : idx === 4
                          ? "Bloom Filter narrows 100% of disk checks down to actual hits + ~1% noise."
                          : idx === 5
                            ? "Fix: increase bit array size m (~10 bits/item) to keep false positives near ~1%."
                            : "Need deletes? Use a Counting Bloom Filter (4-bit counters) or Cuckoo Filter ✓"}
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Bloom Filter steps">
                {BLOOM_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />1 Bit / Definite NO</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Existing 1 Bit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />False Positive</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />0 Miss / Unsafe Delete</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BLOOM_STEPS.map((st, i) => (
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
 * 3. STEP 3 — HYPERLOGLOG (HLL) IN ACTION (moments: 7)
 * ========================================================================== */

const HLL_STEPS = [
  {
    pill: "1 · What",
    state: "Billions counted in 12 KB",
    tone: "db" as const,
    note: "HyperLogLog (HLL) estimates cardinality (the number of unique items in a huge stream) using a fixed 12 KB (Kilobytes) of RAM (Random Access Memory) with ~0.81% standard error — whether you count 10,000 users or 1 billion users!",
    anchor: { x: 340, y: 16 },
  },
  {
    pill: "2 · Why & Where",
    state: "12 KB vs 8 GB Hash Set",
    tone: "warn" as const,
    note: "Counting 1 billion unique 8-byte User IDs (Identifiers) in an exact Hash Set takes ~8 GB (Gigabytes) per metric — 1,000 dashboards would need 8 TB (Terabytes)! HyperLogLog fits in 12 KB (Kilobytes) and powers Redis PFADD/PFCOUNT, YouTube unique views, DDoS (Distributed Denial of Service) unique IP tracking, and BigQuery.",
    anchor: { x: 472, y: 18 },
  },
  {
    pill: "3 · Coin-Flip",
    state: "Rare streak = big crowd",
    tone: "info" as const,
    note: "Intuition: flip a fair coin until Tails. Seeing HT (1 Head) takes ~2 tries; HHT (2 Heads) takes ~4 tries; HHHHT (4 Heads) takes ~16 tries! If someone reports 10 Heads in a row, roughly 2^10 = 1,024 distinct people probably flipped coins.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Leading 0s",
    state: "Binary hash = coin flips",
    tone: "ok" as const,
    note: "A 64-bit uniform hash turns every User ID (Identifier) into random coin flips (0 = Heads, 1 = Tails). The first 14 bits pick one of 16,384 buckets, and we count the leading zeros in the remaining bits — storing ONLY the max streak seen per bucket!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Buckets",
    state: "16,384 buckets + Harmonic Mean",
    tone: "db" as const,
    note: "One lucky person flipping 12 Heads early would ruin a single counter. HyperLogLog splits traffic across m = 16,384 independent buckets and combines them with the Harmonic Mean (which dampens lucky outliers), giving a tight ~0.81% error (1.04 / sqrt(16,384)).",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "6 · 12 KB Math",
    state: "16,384 × 6 bits = 12 KB",
    tone: "ok" as const,
    note: "Each of the 16,384 buckets only needs 6 bits (enough to store leading-zero counts up to 63). Multiply 16,384 × 6 bits = 98,304 bits = 12,288 bytes = 12 KB (Kilobytes) fixed forever — ~650,000x smaller than an 8 GB (Gigabytes) exact Hash Set!",
    anchor: { x: 340, y: 256 },
  },
  {
    pill: "7 · Merging",
    state: "max(A[i], B[i]) across shards",
    tone: "info" as const,
    note: "Best superpower: HyperLogLog is trivially mergeable! To combine US-East and EU-West counts without double-counting travelers who hit both regions, just take max(A[i], B[i]) for every bucket i (Redis PFMERGE). Zero raw User IDs ever cross the network!",
    anchor: { x: 340, y: 256 },
  },
];

export function ProbHllScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), HLL_STEPS.length - 1);
  const step = HLL_STEPS[idx];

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
      ? "HyperLogLog (HLL): Unique Counting in 12 KB"
      : idx === 1
        ? "Why Exact Counting Breaks & Where HLL Runs"
        : idx === 2
          ? "The Coin-Flip Analogy: Streaks Estimate Crowd Size"
          : idx === 3
            ? "64-Bit Hash: Bucket Index + Leading Zeros"
            : idx === 4
              ? "16,384 Buckets + Harmonic Mean Tame Luck"
              : idx === 5
                ? "The 12 KB Math: 650,000x Smaller Than Exact"
                : "Distributed Shard Merging: max(A[i], B[i])";

  const stageBadgeTone =
    idx === 0 || idx === 4
      ? "db"
      : idx === 1
        ? "warn"
        : idx === 2 || idx === 6
          ? "client"
          : "server";

  const stageBadgeText =
    idx === 0
      ? "±0.81% Error"
      : idx === 1
        ? "650,000x Less RAM"
        : idx === 2
          ? "2^k Intuition"
          : idx === 3
            ? "Leading 0s"
            : idx === 4
              ? "m = 16,384"
              : idx === 5
                ? "12 KB Fixed"
                : "PFMERGE ✓";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          See how HyperLogLog (HLL) turns coin-flip probability and binary leading zeros into a fixed 12 KB (Kilobytes) counter that estimates 1 billion unique users and merges across global shards with zero double-counting.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {stageBadgeText}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="HyperLogLog step-by-step visualization covering coin-flip intuition, binary leading zeros, 16,384 register buckets, 12 KB memory math, and shard merging">
              {/* Zero-overlap PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS HLL */}
              {idx === 0 && (
                <>
                  <path d="M 192 98 L 252 98" stroke="#4f3285" strokeWidth="2.3" fill="none" />
                  <path d="M 428 98 L 488 98" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 192 98 L 252 98" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 428 98 L 488 98" />
                  </circle>

                  {/* Left: Raw Stream */}
                  <rect x="20" y="34" width="172" height="128" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="106" y="64" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Noisy Stream</text>
                  <text x="106" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">user_42, user_99,</text>
                  <text x="106" y="100" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">user_42 (dup!), …</text>
                  <rect x="38" y="116" width="136" height="28" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="106" y="134" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">1 Billion events/day</text>

                  {/* Center: HLL Counter */}
                  <rect x="252" y="24" width="176" height="148" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <image href="/icons/prob/hll-counter.jpg" x="306" y="32" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
                  <text x="340" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">HyperLogLog</text>
                  <text x="340" y="136" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Tracks max leading 0s</text>
                  <rect x="278" y="144" width="124" height="20" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="340" y="158" textAnchor="middle" fontSize="9" fontWeight="800" fill="#4f3285">Fixed 12 KB RAM</text>

                  {/* Right: Output */}
                  <rect x="488" y="34" width="172" height="128" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="574" y="64" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#244019">Unique Count ✓</text>
                  <text x="574" y="92" textAnchor="middle" fontSize="14" fontWeight="900" fill="#244019">~1.00B</text>
                  <text x="574" y="110" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Standard error ±0.81%</text>
                  <rect x="506" y="122" width="136" height="24" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="574" y="138" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">Zero IDs stored!</text>

                  {/* Bottom takeaway */}
                  <rect x="76" y="196" width="528" height="52" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6b4910">
                    Duplicates hash to the exact same bit pattern — so repeats never inflate the count!
                  </text>
                  <text x="340" y="236" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">
                    Same 12 KB footprint whether you count 500 users or 5,000,000,000 users.
                  </text>
                </>
              )}

              {/* STEP 2: WHY & WHERE */}
              {idx === 1 && (
                <>
                  <path d="M 232 94 L 284 94" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 232 94 L 284 94" />
                  </circle>
                  <text x="258" y="80" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#4f3285">650Kx</text>

                  {/* Left: Exact Hash Set */}
                  <rect x="20" y="20" width="212" height="148" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="126" y="45" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7c271b">Exact COUNT(DISTINCT)</text>
                  <text x="126" y="64" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1B User IDs × 8 bytes each</text>
                  <rect x="42" y="78" width="168" height="36" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="126" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#a8402f">~8 GB per metric</text>
                  <text x="126" y="135" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7c271b">1,000 pages = 8 TB RAM!</text>
                  <text x="126" y="151" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">OOM (Out of Memory) crash</text>

                  {/* Right: Real Production HLL Uses */}
                  <rect x="284" y="20" width="376" height="148" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <text x="472" y="43" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#4f3285">
                    HyperLogLog: 12 KB per Metric ✓
                  </text>
                  <text x="472" y="59" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    1,000 dashboards fit in just 12 MB (Megabytes) of RAM:
                  </text>

                  <rect x="300" y="70" width="166" height="38" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="383" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">Redis HyperLogLog</text>
                  <text x="383" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">PFADD · PFCOUNT · PFMERGE</text>

                  <rect x="478" y="70" width="166" height="38" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="561" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">YouTube / Analytics</text>
                  <text x="561" y="100" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Unique viewers per video</text>

                  <rect x="300" y="116" width="166" height="38" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="383" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">DDoS Detection</text>
                  <text x="383" y="146" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">Unique attacker IP spike</text>

                  <rect x="478" y="116" width="166" height="38" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="561" y="133" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">BigQuery / Presto</text>
                  <text x="561" y="146" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#5b534a">APPROX_COUNT_DISTINCT</text>

                  {/* Bottom Strip */}
                  <rect x="20" y="182" width="640" height="72" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.7" />
                  <text x="340" y="207" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#2a2622">
                    Nobody cares if a viral post had 1,004,120 vs 1,000,000 unique viewers!
                  </text>
                  <rect x="44" y="218" width="592" height="24" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="340" y="234" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Use HLL for analytics &amp; dashboards — keep Exact SQL / Ledgers for billing &amp; money ✓
                  </text>
                </>
              )}

              {/* STEP 3: COIN-FLIP ANALOGY */}
              {idx === 2 && (
                <>
                  {[
                    {
                      x: 20,
                      seq: "H T",
                      heads: "1 Head",
                      prob: "1 in 2 chance",
                      est: "~2 people",
                      fill: "#dfebf9",
                      stroke: "#1e3568",
                    },
                    {
                      x: 238,
                      seq: "H H T",
                      heads: "2 Heads",
                      prob: "1 in 4 chance",
                      est: "~4 people",
                      fill: "#fff3d6",
                      stroke: "#b7852b",
                    },
                    {
                      x: 456,
                      seq: "H H H H T",
                      heads: "4 Heads",
                      prob: "1 in 16 chance",
                      est: "~16 people",
                      fill: "#e2f2d7",
                      stroke: "#244019",
                    },
                  ].map((c) => (
                    <g key={c.seq}>
                      <rect x={c.x} y="20" width="204" height="150" rx="14" fill={c.fill} stroke={c.stroke} strokeWidth="1.9" />
                      <rect x={c.x + 20} y="36" width="164" height="36" rx="10" fill="#fff" stroke={c.stroke} strokeWidth="1.4" />
                      <text x={c.x + 102} y="59" textAnchor="middle" fontSize="14" fontWeight="900" fill={c.stroke}>
                        {c.seq}
                      </text>
                      <text x={c.x + 102} y="94" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2a2622">
                        {c.heads} before Tails
                      </text>
                      <text x={c.x + 102} y="114" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#5b534a">
                        Probability: {c.prob}
                      </text>
                      <rect x={c.x + 34} y="128" width="136" height="28" rx="10" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
                      <text x={c.x + 102} y="146" textAnchor="middle" fontSize="10.4" fontWeight="800" fill={c.stroke}>
                        Est. crowd: {c.est}
                      </text>
                    </g>
                  ))}

                  {/* Bottom scaling formula */}
                  <rect x="20" y="186" width="640" height="68" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="340" y="211" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">
                    Max Streak = k Heads  →  Estimated Unique Tries ≈ 2^k
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">
                    Saw 10 Heads in a row? Roughly 2^10 = 1,024 people flipped. Saw 20 Heads? ~1,000,000 people!
                  </text>
                </>
              )}

              {/* STEP 4: BINARY HASH LEADING ZEROS */}
              {idx === 3 && (
                <>
                  {/* Wire */}
                  <path d="M 340 66 L 340 94" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 340 66 L 340 94" />
                  </circle>

                  {/* Top: User ID */}
                  <rect x="190" y="16" width="300" height="50" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="340" y="38" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    Input: user_94821 → 64-Bit Hash
                  </text>
                  <text x="340" y="55" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Uniform random 0s &amp; 1s act like fair coin flips
                  </text>

                  {/* Binary Bit Split Box */}
                  <rect x="20" y="94" width="640" height="90" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />

                  {/* Left 14 bits: Bucket Index */}
                  <rect x="34" y="108" width="230" height="62" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="149" y="130" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">
                    FIRST 14 BITS → BUCKET ID
                  </text>
                  <text x="149" y="152" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#2a2622">
                    01001101101100
                  </text>
                  <text x="149" y="165" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">
                    Bucket #4,972 (out of 16,384)
                  </text>

                  {/* Middle: Leading 0s + Stop 1 */}
                  <rect x="278" y="108" width="212" height="62" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="384" y="130" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    LEADING ZEROS + FIRST 1
                  </text>
                  <text x="384" y="152" textAnchor="middle" fontSize="15" fontWeight="900" fill="#244019">
                    0 0 0 0  1
                  </text>
                  <text x="384" y="165" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">
                    4 leading zeros → rank ρ = 5 ✓
                  </text>

                  {/* Right: Rest of bits ignored */}
                  <rect x="504" y="108" width="142" height="62" rx="11" fill="#f7f4ee" stroke="#cdbfab" strokeWidth="1.4" />
                  <text x="575" y="130" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6f665c">
                    REMAINING BITS
                  </text>
                  <text x="575" y="151" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6f665c">
                    0110101…
                  </text>
                  <text x="575" y="165" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#6f665c">
                    Ignored
                  </text>

                  {/* Bottom Update Rule */}
                  <rect x="80" y="200" width="520" height="52" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="340" y="222" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">
                    Update: register[4972] = max(register[4972], 5)
                  </text>
                  <text x="340" y="240" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    We only keep the largest streak ever seen in each bucket — never the user ID!
                  </text>
                </>
              )}

              {/* STEP 5: 16,384 BUCKETS + HARMONIC MEAN */}
              {idx === 4 && (
                <>
                  {/* Top: 16,384 Register Buckets Array */}
                  <rect x="20" y="18" width="640" height="114" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="40" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">
                    m = 16,384 Independent Register Buckets (2^14)
                  </text>

                  {[
                    { idx: "#0", val: "4", outlier: false },
                    { idx: "#1", val: "5", outlier: false },
                    { idx: "#2", val: "4", outlier: false },
                    { idx: "#3", val: "14", outlier: true },
                    { idx: "#4", val: "5", outlier: false },
                    { idx: "#5", val: "4", outlier: false },
                    { idx: "…", val: "…", outlier: false },
                    { idx: "#16383", val: "5", outlier: false },
                  ].map((b, bi) => {
                    const x = 36 + bi * 77;
                    return (
                      <g key={b.idx}>
                        <rect
                          x={x}
                          y="52"
                          width="68"
                          height="64"
                          rx="10"
                          fill={b.outlier ? "#fce0dc" : "#f2eaf9"}
                          stroke={b.outlier ? "#a8402f" : "#4f3285"}
                          strokeWidth={b.outlier ? "2" : "1.4"}
                        />
                        <text x={x + 34} y="69" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6f665c">
                          {b.idx}
                        </text>
                        <text
                          x={x + 34}
                          y="93"
                          textAnchor="middle"
                          fontSize="15"
                          fontWeight="900"
                          fill={b.outlier ? "#a8402f" : "#4f3285"}
                        >
                          {b.val}
                        </text>
                        <text x={x + 34} y="109" textAnchor="middle" fontSize="7.8" fontWeight="800" fill={b.outlier ? "#a8402f" : "#4f473f"}>
                          {b.outlier ? "Lucky!" : "6 bits"}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bottom 2 Comparison Boxes: Arithmetic Mean vs Harmonic Mean */}
                  <rect x="20" y="148" width="308" height="104" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                  <text x="174" y="172" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">
                    Regular Average (Arithmetic) ✕
                  </text>
                  <text x="174" y="193" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    One lucky bucket (#3 = 14 → 16,384)
                  </text>
                  <text x="174" y="210" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">
                    pulls the entire estimate way too high!
                  </text>
                  <rect x="64" y="220" width="220" height="22" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="174" y="235" textAnchor="middle" fontSize="9" fontWeight="800" fill="#a8402f">
                    Too sensitive to lucky streaks
                  </text>

                  <rect x="352" y="148" width="308" height="104" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="506" y="172" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">
                    Harmonic Mean (HyperLogLog) ✓
                  </text>
                  <text x="506" y="193" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    Inverts values (2^-M[j]) so huge outliers
                  </text>
                  <text x="506" y="210" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#244019">
                    barely nudge the final unique count!
                  </text>
                  <rect x="396" y="220" width="220" height="22" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="506" y="235" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">
                    Error = 1.04 / √16,384 ≈ ±0.81% ✓
                  </text>
                </>
              )}

              {/* STEP 6: 12 KB vs 8 GB MEMORY BAR COMPARISON */}
              {idx === 5 && (
                <>
                  {/* Top Card: Memory Bar Visual */}
                  <rect x="20" y="18" width="640" height="148" rx="14" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="340" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a2622">
                    Memory Needed to Count 1,000,000,000 Unique Users
                  </text>

                  {/* Bar 1: Exact Hash Set (8 GB) */}
                  <text x="36" y="72" fontSize="10.4" fontWeight="800" fill="#7c271b">Exact Hash Set (8-byte User IDs)</text>
                  <rect x="36" y="80" width="608" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="340" y="98" textAnchor="middle" fontSize="10.6" fontWeight="900" fill="#a8402f">
                    8,000,000 KB (8 GB RAM) — grows linearly with every new user!
                  </text>

                  {/* Bar 2: HyperLogLog (12 KB) */}
                  <text x="36" y="128" fontSize="10.4" fontWeight="800" fill="#244019">HyperLogLog (16,384 buckets × 6 bits)</text>
                  <rect x="36" y="136" width="18" height="22" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="64" y="151" fontSize="10.4" fontWeight="900" fill="#244019">
                    12 KB (Fixed forever · ~650,000x smaller ✓)
                  </text>

                  {/* Bottom: 3-Step Formula Cards */}
                  <rect x="20" y="180" width="202" height="74" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="121" y="204" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">1 · Buckets (m)</text>
                  <text x="121" y="224" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2a2622">2^14 = 16,384</text>
                  <text x="121" y="242" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Standard Redis size</text>

                  <rect x="239" y="180" width="202" height="74" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="340" y="204" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">2 · Bits per Bucket</text>
                  <text x="340" y="224" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2a2622">6 bits (max 63)</text>
                  <text x="340" y="242" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Fits 64-bit leading 0s</text>

                  <rect x="458" y="180" width="202" height="74" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="559" y="204" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">3 · Total RAM</text>
                  <text x="559" y="224" textAnchor="middle" fontSize="12" fontWeight="900" fill="#244019">12 KB Fixed ✓</text>
                  <text x="559" y="242" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">98,304 bits = 12,288 B</text>
                </>
              )}

              {/* STEP 7: MERGING SHARDS max(A[i], B[i]) */}
              {idx === 6 && (
                <>
                  {/* Merge Wires painted BEFORE boxes */}
                  <path d="M 278 68 L 362 68 L 362 114 L 404 114" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 278 164 L 362 164 L 362 114 L 404 114" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 278 68 L 362 68 L 362 114 L 404 114" />
                  </circle>
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.0s" path="M 278 164 L 362 164 L 362 114 L 404 114" />
                  </circle>

                  {/* Shard A: US-East */}
                  <rect x="20" y="24" width="258" height="84" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="149" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Shard A · US-East (12 KB)</text>
                  {[4, 7, 2, 5].map((v, vi) => (
                    <g key={vi}>
                      <rect x={44 + vi * 54} y="56" width="44" height="38" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.4" />
                      <text x={66 + vi * 54} y="80" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1e3568">{v}</text>
                    </g>
                  ))}

                  {/* Shard B: EU-West */}
                  <rect x="20" y="122" width="258" height="84" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="149" y="143" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Shard B · EU-West (12 KB)</text>
                  {[6, 3, 2, 8].map((v, vi) => (
                    <g key={vi}>
                      <rect x={44 + vi * 54} y="154" width="44" height="38" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.4" />
                      <text x={66 + vi * 54} y="178" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">{v}</text>
                    </g>
                  ))}

                  {/* Center max() Operator Pill */}
                  <rect x="314" y="98" width="84" height="32" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="356" y="118" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6b4910">max(A, B)</text>

                  {/* Right: Global Merged HLL */}
                  <rect x="404" y="56" width="256" height="118" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="532" y="80" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Global Merged HLL ✓</text>
                  <text x="532" y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Element-wise max per bucket:</text>
                  {[6, 7, 2, 8].map((v, vi) => (
                    <g key={vi}>
                      <rect x={426 + vi * 54} y="108" width="44" height="40" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                      <text x={448 + vi * 54} y="133" textAnchor="middle" fontSize="14" fontWeight="900" fill="#244019">{v}</text>
                    </g>
                  ))}
                  <text x="532" y="164" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">
                    Still 12 KB · Zero double-counting!
                  </text>

                  {/* Bottom Strip */}
                  <rect x="20" y="218" width="640" height="38" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="340" y="241" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">
                    Redis PFMERGE combines hourly HLLs into Daily / Weekly / Monthly unique counts effortlessly ✓
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="HyperLogLog steps">
                {HLL_STEPS.map((st, i) => (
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HLL Buckets (12 KB)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Leading 0s / Merged</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Hash / Shard Input</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Exact 8 GB / Outlier</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {HLL_STEPS.map((st, i) => (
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
 * 4. STEP 4 — THE 4 PROBABILISTIC DATA STRUCTURES TOOLKIT (moments: 4)
 * ========================================================================== */

const PROB_SYSTEMS = [
  {
    pill: "1/4 · Bloom Filters",
    title: "1/4 · Bloom Filters",
    question: "Membership: Have we seen key X?",
    fill: "#dfebf9",
    stroke: "#1e3568",
    x: 18,
    y: 18,
    anchor: { x: 175, y: 18 },
    chips: ["~10 bits/item · 0% false neg", "Cassandra · RocksDB · Chrome"],
    note: "Bloom Filters answer membership checks (Is X in the set?) in ~10 bits per item with 0% false negatives and ~1% false positives. Cassandra, RocksDB, and Chrome Safe Browsing use them to skip expensive disk or network lookups.",
  },
  {
    pill: "2/4 · HyperLogLog",
    title: "2/4 · HyperLogLog",
    question: "Cardinality: How many unique X?",
    fill: "#f2eaf9",
    stroke: "#4f3285",
    x: 348,
    y: 18,
    anchor: { x: 505, y: 18 },
    chips: ["Fixed 12 KB · ±0.81% error", "Redis PFADD · BigQuery · YouTube"],
    note: "HyperLogLog (HLL) estimates unique counts (cardinality) across billions of events in a fixed 12 KB (Kilobytes) of RAM (Random Access Memory) with ±0.81% error, and merges losslessly across shards via max(A[i], B[i]).",
  },
  {
    pill: "3/4 · Count-Min Sketch",
    title: "3/4 · Count-Min Sketch",
    question: "Frequency: How often did X appear?",
    fill: "#e2f2d7",
    stroke: "#244019",
    x: 18,
    y: 142,
    anchor: { x: 175, y: 256 },
    chips: ["2D counter grid · min() across rows", "Trending hashtags · DDoS heavy hitters"],
    note: "Count-Min Sketch (CMS) tracks per-item frequency using a compact 2D grid of counters and multiple hash rows. Reading the minimum across hashed cells guarantees it never undercounts (slight overestimate only) — ideal for trending hashtags and DDoS (Distributed Denial of Service) rate limits.",
  },
  {
    pill: "4/4 · T-Digest / Top-K",
    title: "4/4 · T-Digest / Top-K",
    question: "Quantiles & Heavy Hitters: What is p99?",
    fill: "#fff3d6",
    stroke: "#b7852b",
    x: 348,
    y: 142,
    anchor: { x: 505, y: 256 },
    chips: ["Tiny merged centroids (~KB RAM)", "Datadog · Prometheus · Elasticsearch"],
    note: "T-Digest computes extreme tail percentiles like p99 (99th Percentile) and p99.9 latency over billions of requests in kilobytes of RAM without sorting raw samples, while Top-K sketches (HeavyKeeper / Space-Saving) track the hottest trending items.",
  },
] as const;

export function ProbSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PROB_SYSTEMS.length - 1);
  const current = PROB_SYSTEMS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Know the full 4-tool probabilistic toolkit so you pick the right sketch for membership, unique counting, item frequency, or p99 (99th Percentile) latency in any System Design interview.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>The 4 Probabilistic Sketches in Production</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "db" : idx === 2 ? "server" : "warn"}>
              {current.pill}
            </span>
          </div>
        </div>

        {/* 1-line top strip */}
        <div className={s.pillRowSingle} role="group" aria-label="Probabilistic data structures">
          {PROB_SYSTEMS.map((sys, i) => (
            <button
              key={sys.pill}
              type="button"
              className={s.pillCompact}
              aria-pressed={idx === i}
              onClick={() => pick(i)}
            >
              {sys.pill}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 266" role="img" aria-label="2 by 2 spotlight grid comparing Bloom Filters, HyperLogLog, Count-Min Sketch, and T-Digest / Top-K">
          {/* Outer top/bottom rim PanelLink anchor */}
          <rect x={current.anchor.x} y={current.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {PROB_SYSTEMS.map((sys, i) => {
            const active = idx === i;
            return (
              <g
                key={sys.title}
                opacity={active ? 1 : 0.36}
                style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                onClick={() => pick(i)}
              >
                <rect
                  x={sys.x}
                  y={sys.y}
                  width="314"
                  height="112"
                  rx="14"
                  fill={sys.fill}
                  stroke={sys.stroke}
                  strokeWidth={active ? "2.6" : "1.6"}
                />
                <text x={sys.x + 14} y={sys.y + 24} fontSize="11.6" fontWeight="800" fill={sys.stroke}>
                  {sys.title}
                </text>
                <text x={sys.x + 14} y={sys.y + 41} fontSize="9.2" fontWeight="700" fill="#4f473f">
                  {sys.question}
                </text>
                {sys.chips.map((chip, ci) => (
                  <g key={chip}>
                    <rect
                      x={sys.x + 14}
                      y={sys.y + 52 + ci * 25}
                      width="286"
                      height="21"
                      rx="8"
                      fill="#fff"
                      stroke={sys.stroke}
                      strokeWidth="1.2"
                    />
                    <text x={sys.x + 157} y={sys.y + 66 + ci * 25} textAnchor="middle" fontSize="9.3" fontWeight="800" fill={sys.stroke}>
                      {chip}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>

        <div className={s.footerBar}>
          <div className={s.stepNote}>{current.note}</div>
          <div className={s.legendRow}>
            <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Membership (Bloom)</span>
            <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Unique Count (HLL)</span>
            <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Frequency (CMS)</span>
            <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Percentiles (T-Digest)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT SKETCH (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "username",
    title: "1 · Check Username",
    signal: "1B registered handles — reject free names in RAM before hitting SQL",
    winner: "bloom" as const,
    winnerTone: "client" as const,
    winnerLabel: "Bloom Filter",
    winnerTools: "~1.2 GB RAM · 0% False Neg",
    why: "A Bloom Filter answers membership in nanoseconds: if any bit is 0, the username is 100% available without touching the Database. Only taken names (and ~1% false positives) verify against the primary SQL unique index.",
    switchLater: "Switch to a Counting Bloom Filter or Cuckoo Filter if users frequently delete or rename accounts; always keep the Database UNIQUE constraint as the final source of truth.",
    bloomNote: "Winner! Blocks 99% of needless DB reads ✓",
    hllNote: "Wrong tool: only counts total users, not membership",
    cmsNote: "Overkill: frequency counters waste 4x more bits",
    tdigestNote: "Wrong tool: built for numeric percentiles, not strings",
  },
  {
    id: "dau",
    title: "2 · Unique Daily Users",
    signal: "Count DAU (Daily Active Users) across 50M visitors & 10 global shards",
    winner: "hll" as const,
    winnerTone: "db" as const,
    winnerLabel: "HyperLogLog",
    winnerTools: "12 KB RAM · Redis PFMERGE",
    why: "HyperLogLog (HLL) counts 50M or 1B unique users in a fixed 12 KB (Kilobytes) per day with ±0.81% error, and merges daily HLLs into Weekly / Monthly Active Users (WAU / MAU) with zero double-counting via max(A[i], B[i]).",
    switchLater: "Switch to an exact SQL COUNT(DISTINCT) or Roaring Bitmap if you are billing advertisers per exact unique click or need to export the list of user IDs (Identifiers).",
    bloomNote: "Cannot merge cleanly or estimate exact cardinality cheaply",
    hllNote: "Winner! Fixed 12 KB + lossless shard merge ✓",
    cmsNote: "Tracks per-item frequency, not total unique items",
    tdigestNote: "Built for latency quantiles, not distinct user counts",
  },
  {
    id: "hashtags",
    title: "3 · Trending Hashtags",
    signal: "Find the top 100 hottest hashtags in a 500K-posts/sec firehose",
    winner: "cms" as const,
    winnerTone: "server" as const,
    winnerLabel: "Count-Min Sketch",
    winnerTools: "2D Counter Grid + Min-Heap",
    why: "Count-Min Sketch (CMS) estimates how many times each hashtag appeared in fixed kilobytes of RAM (Random Access Memory), never undercounting. Pair it with a tiny Top-100 Min-Heap to stream live trending topics.",
    switchLater: "Switch to exact windowed aggregations in Apache Flink or ClickHouse when you need exact ad-impression counts for financial payouts.",
    bloomNote: "Only knows seen/unseen — cannot count how many times",
    hllNote: "Counts total unique hashtags, not which one is #1",
    cmsNote: "Winner! Fast frequency + Top-K heap in KB ✓",
    tdigestNote: "Measures numeric distributions, not hashtag frequency",
  },
  {
    id: "p99",
    title: "4 · p99 Latency Alert",
    signal: "Alert when API p99 (99th Percentile) latency crosses 250 ms across 500 hosts",
    winner: "tdigest" as const,
    winnerTone: "warn" as const,
    winnerLabel: "T-Digest / Top-K",
    winnerTools: "Mergeable Centroids · KB RAM",
    why: "Averages hide tail spikes, and sorting billions of raw millisecond timings explodes RAM. T-Digest compresses latency distributions into tiny mergeable centroids that stay ultra-accurate at p99 and p99.9 across all 500 hosts.",
    switchLater: "Switch to raw trace sampling (OpenTelemetry) when debugging why one specific request took 4.2 seconds.",
    bloomNote: "Cannot compute numeric percentiles or distributions",
    hllNote: "Counts distinct numbers, not 99th percentile latency",
    cmsNote: "Counts discrete item frequencies, not continuous tails",
    tdigestNote: "Winner! Accurate p99/p99.9 merged across hosts ✓",
  },
] as const;

export function ProbChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "bloom",
      label: "Bloom Filter (Membership)",
      icon: "/icons/prob/bloom-sieve.jpg",
      y: 14,
      note: c.bloomNote,
      path: "M 164 110 L 256 110 L 256 35 L 326 35",
      isWin: c.winner === "bloom",
    },
    {
      key: "hll",
      label: "HyperLogLog (Unique Count)",
      icon: "/icons/prob/hll-counter.jpg",
      y: 64,
      note: c.hllNote,
      path: "M 164 110 L 256 110 L 256 85 L 326 85",
      isWin: c.winner === "hll",
    },
    {
      key: "cms",
      label: "Count-Min Sketch (Frequency)",
      icon: "/icons/storage/server-node.jpg",
      y: 114,
      note: c.cmsNote,
      path: "M 164 110 L 256 110 L 256 135 L 326 135",
      isWin: c.winner === "cms",
    },
    {
      key: "tdigest",
      label: "T-Digest / Top-K (p99 Tails)",
      icon: "/icons/storage/server-node.jpg",
      y: 164,
      note: c.tdigestNote,
      path: "M 164 110 L 256 110 L 256 185 L 326 185",
      isWin: c.winner === "tdigest",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic System Design prompts to Bloom Filters, HyperLogLog (HLL), Count-Min Sketch, or T-Digest in 5 seconds — and know when to fall back to exact storage.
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

        <svg className={s.svg} viewBox="0 0 680 220" role="img" aria-label={`Comparing probabilistic data structures for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="70" width="148" height="80" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="103" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="122" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning sketch →</text>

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
          <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes with clean clearance before PICK pill */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.44}>
              <rect
                x="326"
                y={lane.y}
                width="338"
                height="42"
                rx="11"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="334" y={lane.y + 5} width="32" height="32" style={{ mixBlendMode: "multiply" }} />
              <text x="374" y={lane.y + 18} fontSize="10.4" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="374" y={lane.y + 33} fontSize="8.9" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 10} width="56" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="628" y={lane.y + 24} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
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
    say: "Point at the Big Data Stream Hub: When exact Hash Sets blow up RAM (Random Access Memory), I pick a probabilistic sketch by question type — Bloom Filters for membership (~10 bits/item, 0% false negatives), HyperLogLog (HLL) for unique counts (fixed 12 KB / Kilobytes, ±0.81% error), and mergeable shard sketches for global analytics.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Delete Bloom",
    say: "Point at Branch 1 (Bloom Filter): You cannot delete from a standard Bloom Filter because flipping a shared 1 bit back to 0 breaks other keys and creates a forbidden False Negative. If deletes are required, use a Counting Bloom Filter (4-bit counters per slot) or a Cuckoo Filter.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Exact vs Approx",
    say: "Point at Branch 3 (Merge & Trade-offs): Never use probabilistic sketches for money, inventory, authentication, or ad billing — keep exact ACID (Atomicity, Consistency, Isolation, Durability) Databases there. Use Bloom Filters only as a pre-check guard, and HLL / Count-Min Sketch for analytics dashboards.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q3 · HLL Memory",
    say: "Point at Branch 2 (HyperLogLog): Standard HyperLogLog uses m = 16,384 buckets (2^14), each holding a 6-bit max leading-zero count. 16,384 × 6 bits = 12 KB (Kilobytes) fixed forever — giving ±0.81% error (1.04 / sqrt(m)) even at 1 billion unique users!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Merge Shards",
    say: "Point at Branch 3 wire (PFMERGE): To combine unique user counts across regions or days without double-counting overlapping users, take the element-wise maximum max(A[i], B[i]) of every bucket (Redis PFMERGE). Two 12 KB arrays merge into one 12 KB array in microseconds!",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · Why can you not delete from a standard Bloom Filter?",
    a: "Shared 1 bits belong to multiple keys — resetting a bit to 0 causes False Negatives. Use a Counting Bloom Filter or Cuckoo Filter instead.",
  },
  {
    tab: 2,
    q: "Q2 · When should you avoid probabilistic structures?",
    a: "Avoid them for bank balances, seat locks, auth checks, or exact billing. Use exact Databases there, or keep Bloom Filters strictly as a read-skipping cache.",
  },
  {
    tab: 3,
    q: "Q3 · Why does HyperLogLog always take just 12 KB of RAM?",
    a: "16,384 register buckets × 6 bits per bucket = 98,304 bits = 12 KB (Kilobytes) fixed, giving ~0.81% standard error via the Harmonic Mean.",
  },
  {
    tab: 4,
    q: "Q4 · How do you merge HyperLogLog counts across shards?",
    a: "Take element-wise max(A[i], B[i]) across all 16,384 buckets (Redis PFMERGE) — zero raw User IDs cross the network and duplicates never double-count.",
  },
] as const;

const PITCH_30S =
  "At billion-item scale, exact Hash Sets consume gigabytes of RAM (Random Access Memory), so I trade ~1% accuracy for 30x to 650,000x less memory using probabilistic data structures. For membership checks like SSTables (Sorted String Tables) or username lookups, I put a Bloom Filter (~10 bits per item) in front of disk: it guarantees 0% false negatives so missing keys stop immediately, while ~1% false positives verify against the Database — and if deletes are needed, I upgrade to a Counting Bloom or Cuckoo Filter. For unique counting like Daily Active Users or YouTube views, I use HyperLogLog (HLL): 16,384 buckets × 6 bits take a fixed 12 KB (Kilobytes) with ±0.81% error, and merge losslessly across global shards using element-wise max(A[i], B[i]). Finally, I reserve exact Databases for money, auth, and billing.";

const MEMORY_PILLS = [
  "Bloom = 0% False Negatives (~10 bits/item)",
  "No Delete in Standard Bloom → Use Counting / Cuckoo",
  "HLL = Fixed 12 KB RAM (16,384 × 6 bits)",
  "HLL Error = 1.04 / √m ≈ ±0.81%",
  "HLL Merge = Element-wise max(A[i], B[i])",
  "Exact DB for Money · Sketches for Speed & Analytics",
];

export function ProbInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showBloom = idx === 0 || idx === 1;
  const showHll = idx === 0 || idx === 3;
  const showMerge = idx === 0 || idx === 2 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect Big Data Stream to Bloom Filter (Membership), HyperLogLog (12 KB Cardinality), and Shard Merging &amp; Exact Trade-offs.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Big Data Stream to Bloom Filter, HyperLogLog, and Shard Merging with Exact Trade-offs">
          {/* Zero-overlap PanelLink anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Big Data Stream Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">1B Event Stream</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">RAM-Tight Scale</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showBloom ? "#1e3568" : "#d6cfc4"} strokeWidth={showBloom ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showHll ? "#4f3285" : "#d6cfc4"} strokeWidth={showHll ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#244019" : showMerge ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showMerge ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE pills */}
          {showBloom && (
            <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showHll && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showMerge && idx !== 4 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Merge Shards pill on Branch 3 wire */}
          {idx === 4 && (
            <g>
              <rect x="200" y="202" width="144" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">
                max(A[i], B[i]) ✓
              </text>
            </g>
          )}

          {/* Branch 1: Bloom Filter */}
          <g opacity={showBloom ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/prob/bloom-sieve.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.2" fontWeight="800" fill="#1e3568">1 · Bloom Filter</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">0% False Neg · Counting/Cuckoo to delete</text>
          </g>

          {/* Branch 2: HyperLogLog */}
          <g opacity={showHll ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 3 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/prob/hll-counter.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.2" fontWeight="800" fill="#4f3285">2 · HyperLogLog (HLL)</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">16,384 × 6 bits = 12 KB · ±0.81% error</text>
          </g>

          {/* Branch 3: Merge & Exact Trade-offs */}
          <g opacity={showMerge ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 || idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.2" fontWeight="800" fill="#6b4910">3 · Merge &amp; Exact Guard</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">PFMERGE shards · Exact DB for money</text>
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
          <small>Step 1 · Spot the Memory Wall</small>
          <span>Call out when exact Hash Sets need gigabytes of RAM across billions of keys.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Match the Sketch</small>
          <span>Bloom for membership (~10 bits/item), HLL for uniques (12 KB), CMS for frequency.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · State the Guardrail</small>
          <span>Verify Bloom positives in DB, merge HLL with max(), keep exact DB for money.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I put a Bloom Filter (~10 bits/item, 0% false negatives) in front of disk to block missing-key reads, and use HyperLogLog (12 KB fixed, ±0.81% error) with PFMERGE for billion-scale unique analytics — while keeping exact Databases for billing and auth.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will delete expired keys directly from our standard Bloom Filter and use HyperLogLog to check if a specific user ID already registered.&rdquo;
        </div>
      </div>
    </div>
  );
}
