"use client";

/*
 * Bespoke white-stage visual scenes for Design a Distributed Message Queue:
 *   0. DistQueueIntroScene     (dmq-intro, moments: 4)        — End-user intro: The Pain, Drop Order In, Wait Safely, Worker Finishes
 *   1. DistQueuePillarsScene   (dmq-pillars, moments: 2)      — Append-Only Log (Brokers) vs Consumer Groups (Partitions) + At a glance 4-pointer card + animated mini overview SVG
 *   2. DistQueueSizingScene    (dmq-sizing, moments: 6)       — Scope, 1M Msg/s, Partition Math, 7-Day Disk, Leader/Follower, Replication Factor
 *   3. DistQueueArchScene      (dmq-architecture, moments: 6) — Direct RPC, Broker Log, Topics & Partitions, Consumer Groups, Offset Commit, Replicas & DLQ
 *   4. DistQueueTradeoffsScene (dmq-tradeoffs, moments: 4)    — 2×2 Next-synced spotlight grid: Push vs Pull, At-Least-Once vs Exact, Ordering vs Parallel, Log vs Queue Delete
 *   5. DistQueueChooseScene    (dmq-choose, moments: 4)       — Event Replay Stream, Background Jobs, Financial Ledger, IoT Burst
 *   6. DistQueueInterviewScene (dmq-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./DistQueueScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A DISTRIBUTED MESSAGE QUEUE? (4-Step Next-Synced Story)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Drop Order In", "3 · Wait Safely", "4 · Worker Finishes"] as const;

const SHOP_ITEMS = [
  { label: "Shoes", name: "Cloud Sneakers", price: "$89", ticket: "#101" },
  { label: "Earbuds", name: "Studio Earbuds", price: "$64", ticket: "#102" },
  { label: "Mug", name: "Smart Coffee Mug", price: "$38", ticket: "#103" },
] as const;

const HELPER_WORKERS = [
  { id: "email", icon: "✉", name: "Email", pain: "Timed out ✕", ready: "Ready", paused: "Paused ⏸", done: "Sent #101 ✓" },
  { id: "inventory", icon: "📦", name: "Inventory", pain: "Blocked ✕", ready: "Ready", paused: "Paused ⏸", done: "Packed #102 ✓" },
  { id: "receipt", icon: "🧾", name: "Receipt", pain: "Frozen ✕", ready: "Ready", paused: "Paused ⏸", done: "Saved #103 ✓" },
] as const;

export function DistQueueIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [itemIdx, setItemIdx] = useState(0);
  const [dropCount, setDropCount] = useState(0);
  const [override, setOverride] = useState<{ at: number; paused?: boolean } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isPain = step === 0;
  const isPaused = cur?.paused ?? step === 2;
  const isDone = step === 3 && !isPaused;

  const activeItem = SHOP_ITEMS[itemIdx];
  const latestTicketNum = 101 + (dropCount % 9);
  const focusRight = step === 2 || step === 3;

  const queueState: "pain" | "queued" | "waiting" | "done" = isPain
    ? "pain"
    : isPaused
      ? "waiting"
      : isDone
        ? "done"
        : "queued";

  const handlePlaceOrder = () => {
    setDropCount((n) => n + 1);
    if (step === 0) {
      setOverride(null);
      onPick?.(1);
    }
  };

  const handleTogglePause = () => {
    if (!isPaused) {
      setOverride({ at: step, paused: true });
      onPick?.(2);
    } else {
      setOverride({ at: step, paused: false });
      onPick?.(3);
    }
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Watch what happens during a <b>flash sale</b> when 100 shoppers tap <b>Place Order</b> at once — tap <b>Place Order →</b> on the phone or <b>Pause Helpers</b> on the ticket belt!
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
                onClick={() => {
                  setOverride(null);
                  onPick?.(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.checkoutDemoGrid}>
          {/* LEFT: Order Checkout Phone */}
          <div
            className={s.mobileDevice}
            data-focus={!focusRight}
            data-point-now={!focusRight ? "" : undefined}
            data-point-under={!focusRight ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 0 : 1)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Shop App</span>
                <span
                  className={s.rolePill}
                  data-tone={
                    queueState === "pain"
                      ? "bad"
                      : queueState === "waiting"
                        ? "warn"
                        : "online"
                  }
                >
                  {queueState === "pain"
                    ? "Timed out"
                    : queueState === "waiting"
                      ? "Safe queue"
                      : queueState === "done"
                        ? "All done ✓"
                        : "Confirmed ✓"}
                </span>
              </div>

              <div className={s.phoneBody}>
                <div className={s.shopHeroCard}>
                  <div className={s.shopHeroTop}>
                    <span className={s.shopSaleTag}>⚡ Flash Sale</span>
                    <span className={s.shopBuyerCount}>100 buyers</span>
                  </div>
                  <div className={s.shopItemRow}>
                    <div>
                      <b>{activeItem.name}</b>
                      <small>Ticket {activeItem.ticket} · Ready to ship</small>
                    </div>
                    <span className={s.shopPrice}>{activeItem.price}</span>
                  </div>
                  <div className={s.itemChips}>
                    {SHOP_ITEMS.map((it, i) => (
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
                </div>

                {/* Step-synced checkout result card */}
                {queueState === "pain" && (
                  <div className={s.checkoutAlert} data-tone="bad">
                    <b>⚠ Direct Call Timed Out!</b>
                    <span>
                      Waiting on Email, Inventory &amp; Receipt one by one froze checkout — paid orders dropped!
                    </span>
                  </div>
                )}
                {queueState === "queued" && (
                  <div className={s.checkoutAlert} data-tone="ok">
                    <b>✓ Order #{latestTicketNum} Confirmed!</b>
                    <span>
                      Ticket dropped onto the conveyor belt in 1 blink — shopper is done instantly!
                    </span>
                  </div>
                )}
                {queueState === "waiting" && (
                  <div className={s.checkoutAlert} data-tone="warn">
                    <b>✓ Instant Checkout Still Works!</b>
                    <span>
                      Helpers paused for a break, yet every tap drops safely onto the belt with 0 lost orders.
                    </span>
                  </div>
                )}
                {queueState === "done" && (
                  <div className={s.checkoutAlert} data-tone="ok">
                    <b>✓ #101 → #102 → #103 Complete!</b>
                    <span>
                      Shoppers paid in 1 blink while Email, Inventory &amp; Receipt finished smoothly behind the scenes.
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  className={s.placeOrderBtn}
                  data-hot={queueState === "pain"}
                  data-tone={queueState === "pain" ? "warn" : "ok"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlaceOrder();
                  }}
                >
                  {queueState === "pain"
                    ? "Add Queue & Place Order →"
                    : `Place Order #${latestTicketNum + 1} →`}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Conveyor-Belt Ticket Queue SVG + Parallel Helper Workers */}
          <div
            className={s.queueBoardFrame}
            data-focus={focusRight}
            data-point-now={focusRight ? "" : undefined}
            data-point-under={focusRight ? "" : undefined}
            onClick={() => onPick?.(step === 2 ? 2 : 3)}
          >
            <div className={s.queueBoardBar}>
              <div className={s.queueBoardTitle}>
                <span className={s.queueDot} data-tone={queueState} aria-hidden="true" />
                <span>
                  {queueState === "pain"
                    ? "Direct Calls (No Waiting Line)"
                    : "Conveyor-Belt Ticket Queue"}
                </span>
              </div>
              <button
                type="button"
                className={s.pauseToggleBtn}
                aria-pressed={isPaused}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePause();
                }}
              >
                {isPaused ? "Resume Helpers ▶" : "Pause Helpers"}
              </button>
            </div>

            <div className={s.queueBoardBody}>
              {/* Live Animated Conveyor-Belt Ticket Queue SVG */}
              <svg
                className={s.beltSvg}
                viewBox="0 0 380 132"
                role="img"
                aria-label="Live conveyor-belt ticket queue showing orders #101, #102, and #103 gliding smoothly to parallel helper workers"
              >
                <rect x="0" y="0" width="380" height="132" rx="11" fill="#faf7f2" stroke="#e4dacb" strokeWidth="1.2" />

                {queueState === "pain" ? (
                  <g>
                    {/* Overwhelmed direct caller lines */}
                    <path d="M 78 66 C 140 66, 155 28, 286 28" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                    <path d="M 78 66 L 286 66" stroke="#a8402f" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                    <path d="M 78 66 C 140 66, 155 104, 286 104" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />

                    {/* Animated jammed red parcel dots */}
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
                      <animateMotion dur="1.4s" repeatCount="indefinite" path="M 78 66 L 178 66" />
                    </circle>
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path="M 78 66 C 125 66, 145 36, 178 36" />
                    </circle>
                    <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
                      <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 78 66 C 125 66, 145 96, 178 96" />
                    </circle>

                    {/* Left checkout node */}
                    <rect x="12" y="42" width="68" height="48" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                    <text x="46" y="63" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7c271b">Checkout</text>
                    <text x="46" y="77" textAnchor="middle" fontSize="8" fontWeight="700" fill="#a8402f">100 taps!</text>

                    {/* Center jam badge */}
                    <rect x="132" y="45" width="116" height="42" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
                    <text x="190" y="63" textAnchor="middle" fontSize="9.6" fontWeight="900" fill="#7c271b">⚠ JAM · TIMEOUT</text>
                    <text x="190" y="77" textAnchor="middle" fontSize="8" fontWeight="700" fill="#a8402f">No buffer line!</text>

                    {/* Right blocked helper pills */}
                    {[
                      { y: 14, label: "Email ✕" },
                      { y: 52, label: "Inventory ✕" },
                      { y: 90, label: "Receipt ✕" },
                    ].map((h) => (
                      <g key={h.label}>
                        <rect x="286" y={h.y} width="80" height="28" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                        <text x="326" y={h.y + 17.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">
                          {h.label}
                        </text>
                      </g>
                    ))}
                  </g>
                ) : (
                  <g>
                    {/* Drop-in chute from Checkout Phone */}
                    <path d="M 14 54 L 68 54" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                    <polygon points="68,54 61,49 61,59" fill="#1e3568" />
                    <text x="40" y="42" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#1e3568">
                      Drop in
                    </text>

                    {/* Animated parcel dot dropping into the belt (re-pulses on tap!) */}
                    <circle key={`drop-${dropCount}`} r="4.8" fill="#1e3568" stroke="#fff" strokeWidth="1.2">
                      <animateMotion dur="1.3s" repeatCount="indefinite" path="M 12 54 L 68 54" />
                    </circle>
                    {dropCount > 0 && (
                      <circle key={`extra-${dropCount}`} r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1">
                        <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.55s" path="M 12 54 L 68 54" />
                      </circle>
                    )}

                    {/* Conveyor-Belt Body */}
                    <rect
                      x="70"
                      y="24"
                      width="224"
                      height="62"
                      rx="14"
                      fill={queueState === "waiting" ? "#fff8e6" : "#fff"}
                      stroke={queueState === "waiting" ? "#b7852b" : "#2a2622"}
                      strokeWidth="1.8"
                    />

                    {/* Conveyor roller rail underneath tickets */}
                    <rect x="82" y="72" width="200" height="8" rx="4" fill="#ebe3d5" stroke="#2a2622" strokeWidth="1.2" />
                    <line
                      x1="88"
                      y1="76"
                      x2="276"
                      y2="76"
                      stroke="#6f665c"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                    >
                      {queueState !== "waiting" && (
                        <animate attributeName="stroke-dashoffset" from="12" to="0" dur="0.9s" repeatCount="indefinite" />
                      )}
                    </line>
                    <circle cx="88" cy="76" r="3" fill="#2a2622" />
                    <circle cx="182" cy="76" r="3" fill="#2a2622" />
                    <circle cx="276" cy="76" r="3" fill="#2a2622" />

                    {/* Top status caption inside belt */}
                    <text
                      x="182"
                      y="17"
                      textAnchor="middle"
                      fontSize="8.6"
                      fontWeight="800"
                      fill={queueState === "waiting" ? "#6b4910" : queueState === "done" ? "#244019" : "#1e3568"}
                    >
                      {queueState === "waiting"
                        ? "🛡 Helpers paused — #101, #102, #103 held safely (0 lost)"
                        : queueState === "done"
                          ? "✓ Gliding smoothly to Email, Inventory & Receipt"
                          : "Order tickets gliding in exact arrival order →"}
                    </text>

                    {/* Gliding Tickets #101, #102, #103 */}
                    <g>
                      {queueState !== "waiting" && (
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          values="-4 0; 6 0; -4 0"
                          dur="2.6s"
                          repeatCount="indefinite"
                        />
                      )}
                      {[
                        { x: 84, id: "#101", fill: "#dfebf9", stroke: "#1e3568", text: "#1e3568", tag: "Shoes" },
                        { x: 152, id: "#102", fill: "#fff3d6", stroke: "#b7852b", text: "#6b4910", tag: "Buds" },
                        { x: 220, id: "#103", fill: "#e2f2d7", stroke: "#244019", text: "#244019", tag: "Mug" },
                      ].map((t) => (
                        <g key={t.id}>
                          <rect
                            x={t.x}
                            y="32"
                            width="58"
                            height="35"
                            rx="8"
                            fill={queueState === "waiting" ? "#fff3d6" : t.fill}
                            stroke={queueState === "waiting" ? "#b7852b" : t.stroke}
                            strokeWidth="1.5"
                          />
                          <text
                            x={t.x + 29}
                            y="47"
                            textAnchor="middle"
                            fontSize="10.2"
                            fontWeight="900"
                            fill={queueState === "waiting" ? "#6b4910" : t.text}
                          >
                            {t.id}
                          </text>
                          <text x={t.x + 29} y="60" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#4f473f">
                            {t.tag}
                          </text>
                        </g>
                      ))}
                    </g>

                    {/* Right dispatch chutes into Parallel Helper Workers */}
                    {queueState === "waiting" ? (
                      <g>
                        <rect x="304" y="38" width="64" height="34" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                        <text x="336" y="53" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Paused ⏸</text>
                        <text x="336" y="65" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#6b4910">Safe on belt</text>
                      </g>
                    ) : (
                      <g>
                        <path d="M 294 55 C 312 55, 312 24, 332 24" stroke="#244019" strokeWidth="1.9" fill="none" />
                        <path d="M 294 55 L 332 55" stroke="#244019" strokeWidth="1.9" fill="none" />
                        <path d="M 294 55 C 312 55, 312 86, 332 86" stroke="#244019" strokeWidth="1.9" fill="none" />
                        {queueState === "done" && (
                          <>
                            <circle r="4" fill="#244019" stroke="#fff" strokeWidth="1">
                              <animateMotion dur="1.3s" repeatCount="indefinite" path="M 294 55 C 312 55, 312 24, 332 24" />
                            </circle>
                            <circle r="4" fill="#244019" stroke="#fff" strokeWidth="1">
                              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 294 55 L 332 55" />
                            </circle>
                            <circle r="4" fill="#244019" stroke="#fff" strokeWidth="1">
                              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 294 55 C 312 55, 312 86, 332 86" />
                            </circle>
                          </>
                        )}
                        <text x="355" y="27" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">✉ Mail</text>
                        <text x="355" y="58" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">📦 Stock</text>
                        <text x="355" y="89" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#244019">🧾 Bill</text>
                      </g>
                    )}

                    {/* Bottom belt caption */}
                    <text x="190" y="114" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#5b534a">
                      {queueState === "waiting"
                        ? "Tap Resume Helpers ▶ to watch all 3 helpers clear the line"
                        : queueState === "done"
                          ? "Each helper pulls tickets at its own steady speed — zero overload!"
                          : "Checkout hands off the ticket and moves on to the next shopper"}
                    </text>
                  </g>
                )}
              </svg>

              {/* Parallel Helper Workers Row */}
              <div className={s.workersGrid} aria-label="Parallel helper workers">
                {HELPER_WORKERS.map((w) => (
                  <div key={w.id} className={s.workerCard} data-state={queueState}>
                    <div className={s.workerHead}>
                      <span>{w.icon}</span>
                      <b>{w.name}</b>
                    </div>
                    <span className={s.workerStatus}>
                      {queueState === "pain"
                        ? w.pain
                        : queueState === "waiting"
                          ? w.paused
                          : queueState === "done"
                            ? w.done
                            : w.ready}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant checkout</span>
              <span className={s.introBenefitPill}>Zero lost orders</span>
              <span className={s.introBenefitPill}>Ordered tickets</span>
              <span className={s.introBenefitPill}>Steady helpers</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real apps you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Uber</span>
              <span className={s.introAppPill}>Amazon</span>
              <span className={s.introAppPill}>Instagram</span>
              <span className={s.introAppPill}>Stripe</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday conveyor-belt story! Ready to see how engineers scale it to 1M messages/sec?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: APPEND-ONLY LOG vs CONSUMER GROUPS (moments: 2)
 * ========================================================================== */

const DMQ_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Append-Only Log (Brokers)",
    icon: "/icons/dmq/broker-pipe.jpg",
    badge: "Write Path · O(1)",
    meta: "Brokers append every message to the end of immutable disk segments — sequential I/O (Input/Output) at 1M msg/s",
    heading: "Append-Only Log (Brokers) — At a glance",
    tag: "Sequential Disk · Immutable",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a numbered bank ledger: you only write new rows at the bottom — never erase or shuffle old pages.",
      },
      {
        label: "What happens",
        text: "Producers send records to a Topic Partition Leader; the broker appends bytes sequentially to disk with an increasing offset (0, 1, 2…).",
      },
      {
        label: "Why it is blazing fast",
        text: "Sequential disk I/O (Input/Output) + OS (Operating System) Page Cache in RAM (Random Access Memory) + zero-copy sendfile beats random B-Tree writes by 100×.",
      },
      {
        label: "Core guarantee",
        text: "Messages stay on disk for a retention window (e.g., 7 days) even after being read — enabling instant replay and audit.",
      },
    ],
    pro: "Append-only segments sustain millions of writes/sec on commodity disks and let multiple teams read the same stream independently.",
    con: "A single partition log is bounded by one broker's disk and network throughput — you must split topics into multiple partitions to scale.",
  },
  {
    id: "server" as const,
    title: "2 · Consumer Groups (Partitions)",
    icon: "/icons/dmq/consumer-group.jpg",
    badge: "Read Path · Parallel",
    meta: "Each partition is assigned to one worker inside a consumer group — scaling reads in parallel while keeping strict FIFO order",
    heading: "Consumer Groups (Partitions) — At a glance",
    tag: "Pull Model · Offset Tracked",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like 4 supermarket checkout lanes: each lane serves shoppers strictly one-by-one, while 4 cashiers work side-by-side.",
      },
      {
        label: "What happens",
        text: "Each Consumer pulls a batch from its assigned partition(s), processes the work, and commits its latest offset bookmark back to the cluster.",
      },
      {
        label: "Parallelism & ordering",
        text: "Strict FIFO (First-In, First-Out) order holds inside each partition. Adding more workers scales throughput up to the number of partitions.",
      },
      {
        label: "Two modes in one design",
        text: "Workers in the SAME group split partitions (point-to-point queue); DIFFERENT groups each read every message (pub/sub broadcast).",
      },
    ],
    pro: "Pull-based consumers never get drowned by bursts (natural backpressure) and can rewind offsets to replay past events after a bug fix.",
    con: "Extra consumers beyond the partition count sit idle — and adding partitions later changes key-hash routing.",
  },
] as const;

export function DistQueuePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DMQ_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = DMQ_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Distributed Message Queue into its two foundational engines: an <b>Append-Only Log</b> on Brokers for 1M msg/s durable writes, and <b>Consumer Groups</b> across Partitions for ordered parallel reads.
        </span>
      </div>

      <div className={s.grid2}>
        {DMQ_PILLARS.map((p, i) => {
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
              <img src={p.icon} alt={p.title} className={s.clayIcon} />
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Append-only log flow: Producer sends message to Partition Leader Broker which appends sequentially to offsets 0, 1, 2, 3 and replicates to followers">
              {/* Wires painted BEFORE nodes */}
              <path d="M 150 59 L 204 59" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 484 59 L 538 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 150 59 L 204 59" />
              </circle>
              <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 484 59 L 538 59" />
              </circle>

              {/* Producer */}
              <rect x="14" y="22" width="136" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="82" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Producer</text>
              <text x="82" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">key=order_42</text>
              <text x="82" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Batch append →</text>

              {/* Append-Only Segment */}
              <rect x="204" y="16" width="280" height="86" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="344" y="36" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Broker Partition 0 (Append-Only Log)</text>
              {[0, 1, 2, 3].map((off) => (
                <g key={off}>
                  <rect x={218 + off * 64} y="46" width="56" height="42" rx="8" fill={off === 3 ? "#e2f2d7" : "#fff"} stroke={off === 3 ? "#244019" : "#b7852b"} strokeWidth="1.4" />
                  <text x={246 + off * 64} y="64" textAnchor="middle" fontSize="9.8" fontWeight="900" fill={off === 3 ? "#244019" : "#2a2622"}>off:{off}</text>
                  <text x={246 + off * 64} y="79" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#5b534a">{off === 3 ? "NEW ✓" : "saved"}</text>
                </g>
              ))}

              {/* Follower / Disk */}
              <rect x="538" y="22" width="128" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="602" y="47" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">ISR Replicas</text>
              <text x="602" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Page Cache + Disk</text>
              <text x="602" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">acks=all ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Consumer group flow: Partitions P0 and P1 are pulled in parallel by Consumer C1 and Consumer C2 with independent committed offsets">
              {/* Wires painted BEFORE nodes */}
              <path d="M 216 34 L 294 34" stroke="#244019" strokeWidth="2.3" fill="none" />
              <path d="M 216 84 L 294 84" stroke="#1e3568" strokeWidth="2.3" fill="none" />
              <path d="M 468 34 L 528 52" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <path d="M 468 84 L 528 68" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />

              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.1s" path="M 216 34 L 294 34" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.6s" path="M 216 84 L 294 84" />
              </circle>

              {/* Partitions */}
              <rect x="16" y="12" width="200" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="116" y="31" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Partition 0 · [0][1][2][3]</text>
              <text x="116" y="46" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Strict FIFO order inside P0</text>

              <rect x="16" y="62" width="200" height="44" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="116" y="81" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Partition 1 · [0][1][2]</text>
              <text x="116" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Strict FIFO order inside P1</text>

              {/* Consumer Group */}
              <rect x="294" y="12" width="174" height="44" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.7" />
              <text x="381" y="31" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Consumer C1 (Group A)</text>
              <text x="381" y="46" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Pulls P0 · commits off=3</text>

              <rect x="294" y="62" width="174" height="44" rx="11" fill="#fff" stroke="#1e3568" strokeWidth="1.7" />
              <text x="381" y="81" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">Consumer C2 (Group A)</text>
              <text x="381" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Pulls P1 · commits off=2</text>

              {/* Offset Store */}
              <rect x="528" y="22" width="136" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="596" y="46" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">Offset Store</text>
              <text x="596" y="64" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Group A: P0→3, P1→2</text>
              <text x="596" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Replay anytime ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & CAPACITY MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start a Distributed Message Queue interview with scope: Publish to topics, Subscribe via consumer groups, 7-day replay by offset, and Non-Functional SLOs (Service Level Objectives): 1M msg/s throughput, <15 ms p99 publish latency, 99.99% durability, and per-partition FIFO (First-In, First-Out) ordering.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1M Msg/s",
    state: "1 GB/s Ingress",
    tone: "ok" as const,
    note: "At 1,000,000 messages/sec × 1 KB (Kilobyte) average payload, cluster ingress is ~1 GB/s (Gigabyte per second). With 3 independent consumer groups reading the same stream, egress hits ~3 GB/s — and 3× peak burst means planning for 3M msg/s!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Partition Math",
    state: "50–100 Partitions",
    tone: "warn" as const,
    note: "If one partition sustains ~20 MB/s (Megabytes per second) write (~20,000 msg/s) and one consumer reads ~10 MB/s, handling 1 GB/s requires at least 1,000 ÷ 20 = 50 write partitions (or ~100 partitions to keep consumers comfortably under 10 MB/s each).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · 7-Day Disk",
    state: "~605 TB Raw",
    tone: "db" as const,
    note: "1 GB/s × 86,400 sec/day = 86.4 TB/day (Terabytes per day). Retaining 7 days = ~605 TB raw! With Replication Factor 3 (RF=3) that is ~1.8 PB (Petabytes) uncompressed — or ~600 TB with ~3:1 LZ4/Zstd batch compression across NVMe (Non-Volatile Memory Express) brokers.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Leader/Follower",
    state: "ISR Sync",
    tone: "cache" as const,
    note: "Each partition elects 1 Leader broker that serves all appends and reads (guaranteeing strict offset order) plus 2 Follower brokers that pull batches sequentially. Followers caught up within the lag threshold form the ISR (In-Sync Replicas) set.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Replication Factor",
    state: "RF=3 · acks=all",
    tone: "ok" as const,
    note: "Use RF=3 (Replication Factor 3) with acks=all and min.insync.replicas=2. Every write is confirmed only after at least 2 brokers persist it — surviving 1 broker crash with zero lost messages while a Raft / KRaft controller promotes an ISR follower in seconds!",
    anchor: { x: 340, y: 254 },
  },
];

export function DistQueueSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SIZING_STEPS.length - 1);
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
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "warn" : idx === 3 ? "db" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second interview math for a <b>1M msg/s</b> Distributed Message Queue: 1 GB/s ingress, 50–100 partitions, ~605 TB 7-day raw disk, Leader/Follower ISR (In-Sync Replicas), and RF=3 (Replication Factor 3) durability.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing, Partition Math &amp; Replication Budget</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Distributed message queue sizing charts for 1 million messages per second, partition math, 7-day disk, leader follower replication, and replication factor 3">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Publish to Topic", d: "send(topic, key, payload) → offset" },
                    { t: "2. Consumer Groups", d: "Point-to-point queue & pub/sub fan-out" },
                    { t: "3. Replay by Offset", d: "Rewind bookmark to re-read past events" },
                    { t: "4. 7-Day Retention", d: "Durable disk segments, not lost on read" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="36" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#1e3568">{row.t}</text>
                      <text x="48" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}

                  <rect x="350" y="18" width="310" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="505" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#244019">Non-Functional Goals (SLOs)</text>
                  {[
                    { t: "1M Messages / Sec", d: "1 GB/s ingress · 3× burst ready" },
                    { t: "Low Publish Latency", d: "< 15 ms p99 with batched acks=all" },
                    { t: "Zero Data Loss", d: "99.99% durability via RF=3 replicas" },
                    { t: "Per-Partition FIFO", d: "Strict order for same partition key" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1M MSG/S BANDWIDTH */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Throughput Math: 1M Msg/s × 1 KB = 1 GB/s Ingress</text>

                  {/* Ingress bar */}
                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#1e3568">Write Ingress</text>
                  <rect x="190" y="66" width="444" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="190" y="66" width="150" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="265" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">1 GB/s (1M/s)</text>
                  <text x="352" y="84" fontSize="9.6" fontWeight="700" fill="#4f473f">Producers → Partition Leaders</text>

                  {/* Egress bar (3x consumer fan-out) */}
                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#244019">Read Egress (3×)</text>
                  <rect x="190" y="118" width="444" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="412" y="136" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#244019">
                    3 GB/s Egress (Billing + Analytics + Search groups)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.35s" repeatCount="indefinite" path="M 200 132 L 624 132" />
                  </circle>

                  {/* Takeaway boxes */}
                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Peak Burst Headroom (3×)</text>
                  <text x="54" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">Flash sales spike to 3M msg/s (~3 GB/s in)</text>

                  <rect x="348" y="172" width="292" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="362" y="194" fontSize="10.6" fontWeight="800" fill="#7b2541">Zero-Copy &amp; Batching</text>
                  <text x="362" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">OS Page Cache + LZ4 cuts network &amp; CPU 3×</text>
                </>
              )}

              {/* STEP 3: PARTITION MATH */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Partition Sizing: Max(Write Budget, Read Budget) = 50–100 Partitions</text>

                  <rect x="40" y="64" width="182" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="131" y="88" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">Target: 1 GB/s</text>
                  <text x="131" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1,000 MB/s total write</text>

                  <text x="240" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">÷</text>

                  <rect x="258" y="64" width="176" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="346" y="88" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">10–20 MB/s</text>
                  <text x="346" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">safe per partition</text>

                  <text x="452" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="470" y="64" width="170" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="555" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#244019">50–100 Parts</text>
                  <text x="555" y="108" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Up to 100 workers ✓</text>

                  <text x="40" y="156" fontSize="10.4" fontWeight="800" fill="#2a2622">Spread partitions evenly across brokers (avoid hot keys skewing one partition!):</text>
                  {["Broker 1 · P0..P24", "Broker 2 · P25..P49", "Broker 3 · P50..P74", "Broker 4 · P75..P99"].map((b, bi) => (
                    <g key={b}>
                      <rect x={40 + bi * 152} y="170" width="144" height="58" rx="11" fill="#fbfaf7" stroke="#b7852b" strokeWidth="1.5" />
                      <text x={112 + bi * 152} y="194" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">{b}</text>
                      <rect x={54 + bi * 152} y="204" width="116" height="12" rx="6" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.1" />
                      <rect x={54 + bi * 152} y="204" width="84" height="12" rx="6" fill="#e2c179" />
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: 7-DAY DISK */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">7-Day Retention Disk Math: ~605 TB Raw → ~1.8 PB (RF=3)</text>

                  <rect x="40" y="64" width="170" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="125" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">86.4 TB/day</text>
                  <text x="125" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">1 GB/s × 86,400 s</text>

                  <text x="230" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="250" y="64" width="170" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="335" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">7 Days × RF=3</text>
                  <text x="335" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">605 TB raw × 3 copies</text>

                  <text x="440" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="64" width="180" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#4f3285">~1.8 PB Raw</text>
                  <text x="550" y="106" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">~600 TB w/ LZ4 ✓</text>

                  {/* Tiered storage tip */}
                  <rect x="40" y="148" width="290" height="82" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="56" y="172" fontSize="10.8" fontWeight="800" fill="#4f3285">Hot Local NVMe (24–48 hrs)</text>
                  <text x="56" y="191" fontSize="9.2" fontWeight="700" fill="#4f473f">Serves real-time tail reads from OS Page Cache</text>
                  <text x="56" y="210" fontSize="9.2" fontWeight="800" fill="#4f3285">Zero disk seek on live consumers ✓</text>

                  <rect x="350" y="148" width="290" height="82" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="172" fontSize="10.8" fontWeight="800" fill="#244019">Tiered Object Storage (S3)</text>
                  <text x="366" y="191" fontSize="9.2" fontWeight="700" fill="#4f473f">Offload segments older than 24 hrs to S3</text>
                  <text x="366" y="210" fontSize="9.2" fontWeight="800" fill="#244019">Cuts broker NVMe cost by 70%+ ✓</text>
                </>
              )}

              {/* STEP 5: LEADER / FOLLOWER */}
              {idx === 4 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 156 124 L 222 124" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <path d="M 412 104 L 486 72" stroke="#7b2541" strokeWidth="2.3" fill="none" />
                  <path d="M 412 146 L 486 178" stroke="#7b2541" strokeWidth="2.3" fill="none" />
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 156 124 L 222 124" />
                  </circle>
                  <circle r="4" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 412 104 L 486 72" />
                  </circle>
                  <circle r="4" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 412 146 L 486 178" />
                  </circle>

                  {/* Producer */}
                  <rect x="20" y="72" width="136" height="104" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="88" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Producer</text>
                  <text x="88" y="126" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Writes to Leader</text>
                  <text x="88" y="146" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3568">acks=all</text>

                  {/* Partition Leader */}
                  <rect x="222" y="54" width="190" height="140" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.1" />
                  <text x="317" y="84" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#6b4910">Partition 0 Leader</text>
                  <text x="317" y="104" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Broker 1 · High Watermark</text>
                  <rect x="242" y="118" width="150" height="28" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="317" y="136" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">[0] [1] [2] [3] [4]</text>
                  <text x="317" y="172" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">ISR = &#123;B1, B2, B3&#125; ✓</text>

                  {/* Followers */}
                  <rect x="486" y="32" width="174" height="78" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="573" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">Follower 1 (Broker 2)</text>
                  <text x="573" y="77" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Pulls log [0..4] · In-Sync ✓</text>
                  <text x="573" y="94" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Rack / AZ-B</text>

                  <rect x="486" y="140" width="174" height="78" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
                  <text x="573" y="166" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">Follower 2 (Broker 3)</text>
                  <text x="573" y="185" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Pulls log [0..4] · In-Sync ✓</text>
                  <text x="573" y="202" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Rack / AZ-C</text>
                </>
              )}

              {/* STEP 6: REPLICATION FACTOR */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Durability Dial: Why Production Uses RF=3 + acks=all + min.insync=2</text>

                  {[
                    { cfg: "acks=0 (Fire & Forget)", lat: "~1 ms", risk: "Loses data on any drop", fill: "#fce0dc", stroke: "#a8402f", tag: "Metrics only" },
                    { cfg: "acks=1 (Leader Only)", lat: "~4 ms", risk: "Loses if leader crashes", fill: "#fff3d6", stroke: "#b7852b", tag: "Log analytics" },
                    { cfg: "acks=all · RF=3 · minISR=2", lat: "~8–12 ms", risk: "0 data loss on crash ✓", fill: "#e2f2d7", stroke: "#244019", tag: "GOLD STANDARD ✓" },
                  ].map((row, ri) => {
                    const y = 66 + ri * 58;
                    return (
                      <g key={row.cfg}>
                        <rect x="40" y={y} width="600" height="46" rx="11" fill={row.fill} stroke={row.stroke} strokeWidth={ri === 2 ? "2.1" : "1.4"} />
                        <text x="56" y={y + 21} fontSize="11" fontWeight="800" fill={row.stroke}>{row.cfg}</text>
                        <text x="56" y={y + 37} fontSize="9.1" fontWeight="700" fill="#4f473f">Latency: {row.lat} · {row.risk}</text>
                        <rect x="498" y={y + 11} width="128" height="24" rx="10" fill="#fff" stroke={row.stroke} strokeWidth="1.3" />
                        <text x="562" y={y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={row.stroke}>{row.tag}</text>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and capacity steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Ingress</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Partitions</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />7-Day Disk</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />RF=3 Durability</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SIZING_STEPS.map((st, i) => (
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION & FAILURE MODES (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Direct RPC",
    state: "Tightly Coupled ✕",
    tone: "bad" as const,
    status: "Drops on crash ✕",
    statusTone: "bad" as const,
    note: "Without a queue, Order Service calls Inventory & Email via direct RPC (Remote Procedure Call). If Email slows down or crashes during a flash sale, checkout threads pile up and paid orders fail!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Broker Log",
    state: "Decoupled · Safe",
    tone: "info" as const,
    status: "~8 ms Append ✓",
    statusTone: "client" as const,
    note: "Insert a Broker with an Append-Only Log between Producer and Consumer. Producers finish in ~8 ms (milliseconds) after appending to disk; traffic bursts sit safely buffered even if downstream workers restart.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Topics & Partitions",
    state: "Horizontal Scale",
    tone: "warn" as const,
    status: "1M Msg/s Ready",
    statusTone: "warn" as const,
    note: "Split each Topic (e.g., orders) into N Partitions (P0, P1, P2…) spread across brokers. Hash(order_id) % N routes every event for the same order to the same partition so per-key FIFO (First-In, First-Out) ordering never breaks.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Consumer Groups",
    state: "Parallel + Fan-out",
    tone: "ok" as const,
    status: "Pull · Backpressure",
    statusTone: "server" as const,
    note: "Group A (Inventory workers) splits P0..P2 one-to-one for parallel speed, while Group B (Analytics) reads the exact same stream at its own pace. Pull-based fetching prevents slow consumers from crashing.",
    anchor: { x: 560, y: 18 },
  },
  {
    pill: "5 · Offset Commit",
    state: "Crash Resume ✓",
    tone: "db" as const,
    status: "Bookmark Saved",
    statusTone: "db" as const,
    note: "After processing a batch, each consumer commits its offset (e.g., P0 → off:42) to the internal Offset Store. If a worker crashes, the next worker resumes from off:43 — and teams can rewind to off:0 to replay history!",
    anchor: { x: 560, y: 254 },
  },
  {
    pill: "6 · Replicas & DLQ",
    state: "HA + Poison Guard",
    tone: "ok" as const,
    status: "RF=3 + DLQ ✓",
    statusTone: "server" as const,
    note: "Pair RF=3 (Replication Factor 3) ISR (In-Sync Replicas) for zero-loss broker failover with a DLQ (Dead Letter Queue): if a poison message fails 5 retries, shunt it to the DLQ so one bad payload never stalls the whole partition!",
    anchor: { x: 340, y: 254 },
  },
];

export function DistQueueArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const isDirectRpc = idx === 0;
  const hasPartitions = idx >= 2;
  const hasGroups = idx >= 3;
  const hasOffsets = idx >= 4;
  const hasReplicasDlq = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Distributed Message Queue step by step: fragile Direct RPC → Broker Append-Only Log → Topics &amp; Partitions → Consumer Groups → Offset Commits → RF=3 Replicas &amp; DLQ (Dead Letter Queue).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Producer → Broker Cluster → Consumer Groups</span>
            <span className={s.stageBadge} data-tone={step.statusTone}>{step.status}</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated distributed message queue architecture showing Producer, Broker Cluster with Partitions and ISR Replicas, Consumer Groups, Offset Store, and Dead Letter Queue">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {isDirectRpc ? (
                <>
                  <path d="M 142 126 L 466 126" stroke="#a8402f" strokeWidth="2.6" strokeDasharray="6 4" fill="none" />
                  <circle r="4.5" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 142 126 L 466 126" />
                  </circle>
                </>
              ) : (
                <>
                  {/* Producer -> Broker */}
                  <path d="M 142 124 L 204 124" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  {/* Broker -> Consumers */}
                  <path d="M 426 96 L 474 72" stroke="#244019" strokeWidth="2.3" fill="none" />
                  {hasGroups && (
                    <path d="M 426 146 L 474 166" stroke="#1e3568" strokeWidth="2.1" fill="none" />
                  )}
                  {/* Consumer -> Offset Store */}
                  {hasOffsets && (
                    <path d="M 566 114 L 566 196" stroke="#4f3285" strokeWidth="1.9" strokeDasharray="4 3" fill="none" />
                  )}
                  {/* Broker/Consumer -> DLQ */}
                  {hasReplicasDlq && (
                    <path d="M 474 176 L 426 218" stroke="#a8402f" strokeWidth="1.9" strokeDasharray="4 3" fill="none" />
                  )}

                  {/* Animated packets */}
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 124 L 204 124" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 426 96 L 474 72" />
                  </circle>
                  {hasGroups && (
                    <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 426 146 L 474 166" />
                    </circle>
                  )}
                </>
              )}

              {/* Left: Producer */}
              <rect x="18" y="60" width="124" height="132" rx="15" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/server-node.jpg" x="50" y="70" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="144" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Producers</text>
              <rect x="28" y="155" width="104" height="26" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="172" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#4f473f">
                {isDirectRpc ? "Direct RPC ✕" : "hash(key) % N"}
              </text>

              {/* Center: Broker Cluster (hidden/warned in step 0) */}
              {isDirectRpc ? (
                <g>
                  <rect x="208" y="84" width="214" height="84" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" strokeDasharray="5 4" />
                  <text x="315" y="114" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#a8402f">No Queue Buffer!</text>
                  <text x="315" y="134" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#7c271b">Worker outage = 500 errors</text>
                  <text x="315" y="152" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">&amp; dropped paid orders</text>
                </g>
              ) : (
                <g>
                  <rect
                    x="204"
                    y="22"
                    width="222"
                    height={hasReplicasDlq ? 168 : 196}
                    rx="15"
                    fill="#fff3d6"
                    stroke="#b7852b"
                    strokeWidth={idx === 1 || idx === 2 ? "2.2" : "1.7"}
                  />
                  <text x="315" y="44" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">
                    {hasPartitions ? "Broker Cluster · Topic: orders" : "Single Broker · Append Log"}
                  </text>

                  {hasPartitions ? (
                    <>
                      {[
                        { p: "P0 · Leader B1", slots: "[0][1][2][3]", tone: "#e2f2d7", stroke: "#244019" },
                        { p: "P1 · Leader B2", slots: "[0][1][2]", tone: "#dfebf9", stroke: "#1e3568" },
                        { p: "P2 · Leader B3", slots: "[0][1][2][3]", tone: "#f2eaf9", stroke: "#4f3285" },
                      ].map((row, ri) => (
                        <g key={row.p}>
                          <rect x="218" y={54 + ri * 40} width="194" height="33" rx="9" fill={row.tone} stroke={row.stroke} strokeWidth="1.3" />
                          <text x="228" y={74 + ri * 40} fontSize="9.2" fontWeight="800" fill={row.stroke}>{row.p}</text>
                          <text x="402" y={74 + ri * 40} textAnchor="end" fontSize="9" fontWeight="800" fill="#2a2622">{row.slots}</text>
                        </g>
                      ))}
                    </>
                  ) : (
                    <g>
                      <rect x="218" y="62" width="194" height="62" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                      <text x="315" y="86" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Sequential Disk Log</text>
                      <text x="315" y="106" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">[0] [1] [2] [3] [4] →</text>
                      <text x="315" y="154" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Producer decoupled (~8 ms ✓)</text>
                    </g>
                  )}

                  {hasReplicasDlq && (
                    <g>
                      <rect x="204" y="198" width="222" height="52" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                      <text x="315" y="219" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#7c271b">ISR RF=3 + DLQ (Dead Letter)</text>
                      <text x="315" y="236" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Poison msg → DLQ after 5 retries ✓</text>
                    </g>
                  )}
                </g>
              )}

              {/* Right: Consumers / Groups + Offset Store */}
              <rect
                x="474"
                y="24"
                width="188"
                height="90"
                rx="14"
                fill={isDirectRpc ? "#fce0dc" : "#e2f2d7"}
                stroke={isDirectRpc ? "#a8402f" : "#244019"}
                strokeWidth={idx === 3 ? "2.2" : "1.7"}
              />
              <text x="568" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isDirectRpc ? "#a8402f" : "#244019"}>
                {hasGroups ? "Group A · Inventory" : "Worker Service"}
              </text>
              <text x="568" y="66" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {isDirectRpc ? "Saturated by traffic spike!" : hasGroups ? "C1→P0 · C2→P1 · C3→P2" : "Pulls at own safe pace"}
              </text>
              <rect x="490" y="76" width="156" height="26" rx="8" fill="#fff" stroke={isDirectRpc ? "#a8402f" : "#244019"} strokeWidth="1.2" />
              <text x="568" y="93" textAnchor="middle" fontSize="8.9" fontWeight="800" fill={isDirectRpc ? "#a8402f" : "#244019"}>
                {isDirectRpc ? "503 Timeout ✕" : "Pull Batch + Process ✓"}
              </text>

              {hasGroups && (
                <g>
                  <rect x="474" y="124" width="188" height="62" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="568" y="147" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">Group B · Analytics</text>
                  <text x="568" y="166" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Reads same stream · Own pace</text>
                </g>
              )}

              <g opacity={hasOffsets ? 1 : 0.34}>
                <rect x="474" y="196" width="188" height="54" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth={idx === 4 ? "2.2" : "1.5"} />
                <text x="568" y="218" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">Offset Store (__offsets)</text>
                <text x="568" y="236" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">A: P0→42 · B: P0→19 · Replay ✓</text>
              </g>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Producers / Fan-out</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Broker Partitions</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Offset Store</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />ISR / DLQ Guard</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ARCH_STEPS.map((st, i) => (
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
 * 4. STEP 5 — 4 CORE MESSAGE QUEUE TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Push vs Pull",
    state: "Pull wins at scale",
    tone: "info" as const,
    title: "1/4 · Push vs Pull Delivery",
    sub: "Backpressure vs ultra-low push latency",
    points: [
      "Push sends ASAP, but can overwhelm slow workers",
      "Pull lets each worker fetch only what it can handle",
      "Pull enables large batches (10× better throughput)",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Push brokers (like classic RabbitMQ) deliver with sub-millisecond latency when consumers are fast, but need complex prefetch limits to avoid flooding slow workers. Pull brokers (like Kafka) give natural backpressure and massive batch efficiency — use long-polling so idle queues waste zero CPU.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · At-Least-Once vs Exact",
    state: "Idempotent consumer",
    tone: "ok" as const,
    title: "2/4 · At-Least-Once vs Exactly-Once",
    sub: "Fast retries vs heavy coordination",
    points: [
      "At-most-once can lose data (never use for orders)",
      "At-least-once retries safely; duplicates can happen",
      "Pair at-least-once + idempotency key = effective exact!",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "True distributed Exactly-Once across external databases is expensive and brittle. In production, use At-Least-Once delivery (commit offset AFTER processing) plus an Idempotency Key (unique message_id / order_id in your DB) so duplicate deliveries become harmless no-ops!",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Ordering vs Parallel",
    state: "Partition-key order",
    tone: "warn" as const,
    title: "3/4 · Ordering vs Parallelism",
    sub: "Global order kills scale",
    points: [
      "Global FIFO forces 1 single partition (bottleneck)",
      "Partition by key (user_id / order_id) scales 100×",
      "Hot key skew? Add salt or split high-volume tenants",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Global strict ordering across all users limits you to a single partition and a single consumer. Instead, guarantee per-entity ordering by routing hash(order_id) % N to one partition — Order #42 stays strictly Created → Paid → Shipped while 99 other partitions run in parallel!",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Log vs Queue Delete",
    state: "Retain for replay",
    tone: "db" as const,
    title: "4/4 · Append Log vs Delete-on-Ack",
    sub: "Event replay vs simple task queue",
    points: [
      "Delete-on-ack (SQS/RabbitMQ): tiny disk, no replay",
      "Append-only log (Kafka/Pulsar): 7-day time travel",
      "Multiple teams read the same log independently",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Traditional work queues delete a message the moment a worker acknowledges it — great for simple one-off tasks (send email, resize photo). Append-only logs keep messages for days so new microservices can join later, backfill search indexes, or replay after fixing a bug!",
    anchor: { x: 505, y: 256 },
  },
];

export function DistQueueTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRADEOFF_STEPS.length - 1);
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
          Nail the 4 follow-up trade-offs interviewers always probe: Push vs Pull, At-Least-Once + Idempotency vs Exactly-Once, Ordering vs Parallelism, and Append Log vs Delete-on-Ack.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Message Queue Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "db"}>
              {step.pill}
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
            <div className={s.pillRowSingle} role="group" aria-label="Message queue trade-offs spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Push versus Pull, At-Least-Once versus Exactly-Once, Ordering versus Parallelism, and Log versus Queue Delete">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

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
                    <text x={pos.x + 16} y={pos.y + 24} fontSize="11.4" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <text x={pos.x + 16} y={pos.y + 40} fontSize="9.1" fontWeight="700" fill="#4f473f">
                      {card.sub}
                    </text>
                    {card.points.map((pt, pi) => (
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.2" fontWeight="700" fill="#2a2622">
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
 * 5. STEP 6 — CHOOSE THE RIGHT MESSAGE QUEUE PROFILE (moments: 4)
 * ========================================================================== */

const DMQ_CHOOSE_CASES = [
  {
    id: "replay",
    title: "1 · Event Replay Stream",
    signal: "Clickstreams, search indexing & audit — multiple teams re-read 7 days",
    winner: "log" as const,
    winnerTone: "server" as const,
    winnerLabel: "Log Stream (Kafka)",
    winnerTools: "Append Log · 7-Day S3 Tier · Multi-Group",
    why: "An append-only partitioned log lets Analytics, Search, and Fraud teams each maintain their own offset cursor and rewind days of history whenever a bug is fixed.",
    switchLater: "Add tiered object storage (S3) once retention exceeds 7 days so NVMe broker disks stay small and affordable.",
    logNote: "Winner! Multi-group fan-out + 7-day offset replay",
    queueNote: "Deletes on ack — cannot replay or fan out cleanly",
    ledgerNote: "Extra transactional overhead not needed for clicks",
  },
  {
    id: "jobs",
    title: "2 · Background Jobs",
    signal: "Send welcome emails, resize photos & retry failed webhooks",
    winner: "queue" as const,
    winnerTone: "client" as const,
    winnerLabel: "Work Queue + DLQ",
    winnerTools: "SQS / RabbitMQ · Visibility Timeout · DLQ",
    why: "Independent background tasks do not need strict partition ordering or multi-day replay. A delete-on-ack work queue scales workers freely and shunts failing jobs straight to a DLQ (Dead Letter Queue).",
    switchLater: "Move to a partitioned log if other microservices later need to subscribe to the same job-completed event stream.",
    logNote: "Partition count caps worker scaling unnecessarily",
    queueNote: "Winner! Elastic worker pool + per-message retry/DLQ",
    ledgerNote: "Overkill for non-financial image/email tasks",
  },
  {
    id: "ledger",
    title: "3 · Financial Ledger",
    signal: "Card charges & bank transfers — zero loss, zero double-charge",
    winner: "ledger" as const,
    winnerTone: "warn" as const,
    winnerLabel: "RF=3 + Idempotent",
    winnerTools: "acks=all · minISR=2 · Idempotency Key",
    why: "Combine RF=3 (Replication Factor 3) + acks=all + key-partitioned FIFO by account_id + a transactional DB idempotency table so even broker crashes and network retries never lose or double-charge a cent.",
    switchLater: "Add an Outbox Table + CDC (Change Data Capture) so database commit and queue publish stay atomically in sync.",
    logNote: "Needs acks=all + idempotency key to prevent duplicates",
    queueNote: "Risky without strict per-account ordering & audit log",
    ledgerNote: "Winner! Zero data loss + deduplicated transfers",
  },
  {
    id: "iot",
    title: "4 · IoT Burst",
    signal: "10M sensors spike every minute — absorb 3× bursts cheaply",
    winner: "log" as const,
    winnerTone: "db" as const,
    winnerLabel: "Partitioned Log",
    winnerTools: "Batching · LZ4 Compression · Pull Workers",
    why: "Sensors produce huge, bursty append-only streams. Batched producer writes with LZ4 compression + 100+ partitions absorb 3× spikes on sequential disk while pull consumers drain smoothly at steady cost.",
    switchLater: "Use acks=1 (leader-only) if losing 1 second of noisy temperature telemetry is acceptable to cut publish latency in half.",
    logNote: "Winner! Sequential disk + LZ4 absorbs 3× bursts",
    queueNote: "Per-message ack overhead chokes at 1M+ msg/s",
    ledgerNote: "Heavy transactional locks slow down sensor ingest",
  },
] as const;

export function DistQueueChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DMQ_CHOOSE_CASES.length - 1);
  const c = DMQ_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "log",
      label: "Append-Only Log Stream (Kafka / Pulsar)",
      icon: "/icons/dmq/broker-pipe.jpg",
      y: 18,
      note: c.logNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "log",
    },
    {
      key: "queue",
      label: "Work Queue + DLQ (SQS / RabbitMQ)",
      icon: "/icons/dmq/consumer-group.jpg",
      y: 74,
      note: c.queueNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "queue",
    },
    {
      key: "ledger",
      label: "RF=3 acks=all + Idempotent Outbox",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.ledgerNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "ledger",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Distributed Message Queue scenarios to the winning broker architecture, delivery guarantee, and retention model in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {DMQ_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning distributed message queue pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          {/* Right comparison lanes with clean gap before PICK ✓ */}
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
              <image href={lane.icon} x="319" y={lane.y + 6} width="34" height="34" style={{ mixBlendMode: "multiply" }} />
              <text x="360" y={lane.y + 20} fontSize="10.4" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="360" y={lane.y + 36} fontSize="8.8" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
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
          <div className={s.conBox}><b>↻ When to switch later:</b> {c.switchLater}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Distributed Queue Hub: Start with sizing (1M msg/s = 1 GB/s ingress, 50–100 partitions, ~605 TB 7-day raw disk, RF=3), then walk the 3 branches — Append-Only Log & Partitions, Consumer Groups & Ordering, and Replication, Idempotency & DLQ.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Broker Crashes",
    say: "Point at Branch 3 (Replication & Failover): Every partition has RF=3 (1 Leader + 2 Followers in ISR) across separate availability zones. With acks=all and min.insync.replicas=2, zero committed messages are lost; the Raft/KRaft controller promotes an in-sync follower in seconds!",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q2 · Slow Consumer",
    say: "Point at Branch 2 (Consumer Groups): Because consumers PULL batches at their own pace, a slow worker never crashes the broker — it just builds consumer lag safely on disk. Scale out by adding workers up to the partition count, and shunt poison messages to a DLQ (Dead Letter Queue).",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Keep Order",
    say: "Point at Branch 1 (Log & Partitions): Global FIFO kills parallelism, so we guarantee per-entity ordering: hash(order_id) % N routes every event for the same order to the same partition, where the append-only log assigns strictly increasing offsets and only 1 consumer per group reads it.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q4 · Duplicate Msg",
    say: "Point above Branch 3 wire: Network timeouts after commit cause at-least-once retries. Enable producer sequence IDs to deduplicate broker appends, and store a unique idempotency_key (message_id) in the consumer's database so re-delivered messages become safe no-ops!",
    anchor: { x: 266, y: 184 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens if a Broker Leader crashes mid-write?",
    a: "RF=3 with acks=all and min.insync.replicas=2 ensures at least 2 brokers persisted the record; Raft/KRaft promotes an ISR follower with zero data loss.",
  },
  {
    tab: 2,
    q: "Q2 · How do you handle a slow consumer or poison message?",
    a: "Pull-based consumers apply natural backpressure (lag sits safely on disk); scale workers up to partition count and route repeated failures to a DLQ.",
  },
  {
    tab: 3,
    q: "Q3 · How do you guarantee strict ordering without killing scale?",
    a: "Partition by entity key (hash(order_id) % N): all events for one order hit one partition in strict FIFO offset order while 99 other partitions run in parallel.",
  },
  {
    tab: 4,
    q: "Q4 · How do you prevent duplicate charges under At-Least-Once?",
    a: "Commit offsets AFTER processing, enable idempotent producers, and check a unique idempotency_key in the consumer DB so retries are harmless no-ops.",
  },
] as const;

const PITCH_30S =
  "A Distributed Message Queue decouples producers and consumers at 1M messages/sec (~1 GB/s ingress) using partitioned, append-only logs on broker disks. Each topic splits into 50–100 partitions routed by hash(entity_key) % N, giving strict per-key FIFO (First-In, First-Out) ordering while scaling horizontally. Sequential disk I/O (Input/Output), OS (Operating System) Page Cache, and LZ4 batching keep p99 publish latency under 15 ms (milliseconds) and retain 7 days (~605 TB raw, tiered to S3) for replay. Consumers use a pull model in Consumer Groups — one worker per partition for parallel speed, and separate groups for independent fan-out — committing offsets after processing. Finally, RF=3 (Replication Factor 3) with acks=all and min.insync.replicas=2 survives broker crashes with zero data loss, while idempotency keys and a DLQ (Dead Letter Queue) handle duplicates and poison messages.";

const MEMORY_PILLS = [
  "1M Msg/s = 1 GB/s In · 50–100 Partitions",
  "Append-Only Log + OS Page Cache = O(1) I/O",
  "hash(key) % N = Per-Key FIFO + Parallelism",
  "Pull Consumer Groups + Offset Replay",
  "RF=3 + acks=all + minISR=2 = Zero Data Loss",
  "At-Least-Once + Idempotency Key + DLQ",
];

export function DistQueueInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showLog = idx === 0 || idx === 3;
  const showConsumers = idx === 0 || idx === 2;
  const showReliability = idx === 0 || idx === 1 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Distributed Message Queue whiteboard: connect the core hub to Append-Only Log &amp; Partitions, Consumer Groups &amp; Pull Backpressure, and RF=3 Replication, Idempotency &amp; DLQ.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Distributed Message Queue hub to Append-Only Log and Partitions, Consumer Groups and Ordering, and Replication with Idempotency and DLQ">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Distributed Queue Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/dmq/broker-pipe.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Message Queue</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">1M msg/s · 7-Day Log</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showLog ? "#b7852b" : "#d6cfc4"} strokeWidth={showLog ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showConsumers ? "#244019" : "#d6cfc4"} strokeWidth={showConsumers ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showReliability ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showReliability ? "2.4" : "1.5"}
            strokeDasharray={idx === 1 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showLog && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showConsumers && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showReliability && idx !== 4 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Duplicate Msg badge on Branch 3 wire (anchor sits cleanly ABOVE pill at y=184) */}
          {idx === 4 && (
            <g>
              <rect x="192" y="192" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="207" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                Idempotency Key = Dedup ✓
              </text>
            </g>
          )}

          {/* Branch 1: Append-Only Log & Partitions */}
          <g opacity={showLog ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/dmq/broker-pipe.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#6b4910">1 · Log &amp; Partitions</text>
            <text x="422" y="65" fontSize="9.4" fontWeight="700" fill="#4f473f">Append-Only · hash(key)%N FIFO</text>
          </g>

          {/* Branch 2: Consumer Groups & Backpressure */}
          <g opacity={showConsumers ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/dmq/consumer-group.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#244019">2 · Consumer Groups</text>
            <text x="422" y="145" fontSize="9.4" fontWeight="700" fill="#4f473f">Pull Backpressure · Offset Replay</text>
          </g>

          {/* Branch 3: Replication, Idempotency & DLQ */}
          <g opacity={showReliability ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 1 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 1 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#7c271b">3 · Replicas, Dedup &amp; DLQ</text>
            <text x="422" y="225" fontSize="9.4" fontWeight="700" fill="#4f473f">RF=3 ISR · Idempotency · Poison DLQ</text>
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
          <small>Step 1 · Size It</small>
          <span>State 1M msg/s (1 GB/s in), 50–100 partitions, ~605 TB 7-day raw disk, and RF=3.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Scale Log &amp; Reads</small>
          <span>Append-only segments + hash(key)%N FIFO for writes; pull consumer groups + offsets for reads.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Failures</small>
          <span>Survive broker crashes (RF=3 ISR), slow consumers (pull lag + DLQ), and duplicates (idempotency).</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;To sustain 1M msg/s with zero lost orders, I partition topics into 50–100 append-only logs routed by hash(entity_id) for per-key FIFO, use pull-based consumer groups with offset commits for backpressure and replay, and combine RF=3 acks=all with consumer idempotency keys and a DLQ.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will put all messages into one global FIFO table, push them to consumers immediately, and rely on network TCP guarantees for exactly-once delivery.&rdquo;
        </div>
      </div>
    </div>
  );
}
