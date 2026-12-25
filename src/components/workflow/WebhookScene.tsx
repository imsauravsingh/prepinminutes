"use client";

/*
 * Bespoke white-stage visual scenes for Design a Webhook Delivery System:
 *   1. WebhookIntroScene     (whk-intro, moments: 4)        — End-user intro: The Pain, Payment Happens, Auto-POST Sent, Retry & Verify
 *   2. WebhookPillarsScene   (whk-pillars, moments: 2)      — Reliable Delivery (Queue & Retry) vs Security & Verify (HMAC + Dedup)
 *   3. WebhookSizingScene    (whk-sizing, moments: 6)       — Scope, 10M Events/day, Fan-Out Multipliers, Retry Storm Math, Timeout Budget, Log Retention
 *   4. WebhookArchScene      (whk-architecture, moments: 6) — Sync Webhook Fail, Durable Event Queue, Delivery Workers, Exponential Backoff, HMAC Signing, Circuit Breaker & DLQ
 *   5. WebhookTradeoffsScene (whk-tradeoffs, moments: 4)    — 2×2 spotlight: Polling vs Webhooks, At-Least-Once Dedup, Strict Timeout, SSRF Defense
 *   6. WebhookChooseScene    (whk-choose, moments: 4)       — Payment Callback, GitHub Push CI, High-Volume SaaS, Flaky Partner App
 *   7. WebhookInterviewScene (whk-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./WebhookScene.module.css";

/* ============================================================================
 * 1. STEP 1 — WHAT IS A WEBHOOK? (Payment App ↔ Doorbell Bridge ↔ Shop Server)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Payment Happens",
  "3 · Auto-POST Sent",
  "4 · Retry & Verify",
] as const;

const INTRO_EVENTS = [
  {
    label: "Payment Paid",
    icon: "💳",
    code: "payment.succeeded",
    badge: "$49.00 · Order #1042",
    summary: "Customer tapped Pay $49.00 for Order #1042",
    targetUrl: "shop-app.com/hooks/payments",
    shopAction: "Order #1042 marked Paid & Ready to Ship!",
    payloadLine: "payment.succeeded · $49.00 · #1042",
  },
  {
    label: "Order Shipped",
    icon: "📦",
    code: "order.shipped",
    badge: "Parcel #884 · Express",
    summary: "Warehouse scanned Parcel #884 onto courier truck",
    targetUrl: "shop-app.com/hooks/shipping",
    shopAction: "Live tracking link emailed to buyer!",
    payloadLine: "order.shipped · courier #884 · express",
  },
  {
    label: "Refund Sent",
    icon: "↩️",
    code: "refund.sent",
    badge: "$24.50 · Customer #319",
    summary: "Returned $24.50 back to Customer #319's card",
    targetUrl: "shop-app.com/hooks/refunds",
    shopAction: "Refund receipt sent & balance updated!",
    payloadLine: "refund.sent · $24.50 · #319",
  },
] as const;

export function WebhookIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [eventIdx, setEventIdx] = useState(0);
  const [serverDown, setServerDown] = useState(false);
  const [override, setOverride] = useState<{ at: number; triggered?: boolean; down?: boolean } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isDown = cur?.down ?? (step === 3 ? true : serverDown);
  const isFired = cur?.triggered ?? step >= 1;
  const isSent = step >= 2;
  const isRetryStep = step >= 3;

  const activeEvent = INTRO_EVENTS[eventIdx];
  const focusReceiver = step === 0 || step === 2 || step === 3;

  const pickEvent = (i: number) => {
    setEventIdx(i);
    setOverride({ at: step, triggered: step >= 1, down: isDown });
  };

  const handleTrigger = () => {
    setOverride({ at: step, triggered: true, down: isDown });
    if (step === 0) onPick?.(1);
    else if (step === 1) onPick?.(isDown ? 3 : 2);
    else onPick?.(isDown ? 3 : 2);
  };

  const handleToggleDown = () => {
    const nextDown = !isDown;
    setServerDown(nextDown);
    setOverride({ at: step, triggered: isFired, down: nextDown });
    if (nextDown && step === 2) onPick?.(3);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>User story</span>
        <span>
          See why apps ditch exhausting <b>&ldquo;Are we there yet?&rdquo;</b> polling and instead ring a <b>Webhook doorbell</b> — pushing an instant, padlock-sealed receipt with safe auto-retry if the shop blinks!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="Webhook user story steps">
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
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.webhookStageGrid}>
          {/* LEFT CARD: PAYMENT APP EVENT CARD */}
          <div
            className={s.paymentCard}
            data-focus={!focusReceiver}
            data-point-now={!focusReceiver ? "" : undefined}
            data-point-under={!focusReceiver ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            <div className={s.appCardHeader} data-tone="sender">
              <div className={s.appBrand}>
                <img src="/icons/whk/webhook-hook.jpg" alt="PayFlow Payment App icon" />
                <div className={s.appBrandText}>
                  <span>PayFlow App</span>
                  <small>Payment &amp; Event Sender</small>
                </div>
              </div>
              <span
                className={s.cardStatusPill}
                data-tone={step === 0 ? "bad" : step === 1 ? "warn" : "ok"}
              >
                {step === 0
                  ? "Spammed"
                  : step === 1
                    ? "Event Fired"
                    : step === 2
                      ? "Push Sent ✓"
                      : "Retried ✓"}
              </span>
            </div>

            <div className={s.appCardBody}>
              <div className={s.triggerSection}>
                <span className={s.triggerHeading}>Pick a live event to trigger</span>
                <div className={s.triggerPillRow} role="group" aria-label="Choose payment event">
                  {INTRO_EVENTS.map((ev, i) => (
                    <button
                      key={ev.code}
                      type="button"
                      className={s.triggerChip}
                      aria-pressed={eventIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickEvent(i);
                      }}
                    >
                      <span aria-hidden="true">{ev.icon}</span>
                      <span>{ev.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={s.eventTicket}
                data-tone={step === 0 ? "bad" : step === 1 ? "warn" : "ok"}
              >
                <div className={s.ticketTop}>
                  <span className={s.ticketBadge}>{activeEvent.badge}</span>
                  <code className={s.ticketCode}>{activeEvent.code}</code>
                </div>
                <div className={s.ticketSummary}>{activeEvent.summary}</div>
                <div className={s.ticketFooter}>
                  <span className={s.ticketRoute}>Doorbell: {activeEvent.targetUrl}</span>
                  {step === 0 && (
                    <span className={s.ticketNote} data-tone="bad">
                      ⚠ 99 empty &ldquo;Paid yet?&rdquo; checks/min flooding us
                    </span>
                  )}
                  {step === 1 && (
                    <span className={s.ticketNote} data-tone="warn">
                      🔔 Event created! Ready to ring shop&apos;s doorbell
                    </span>
                  )}
                  {step === 2 && !isDown && (
                    <span className={s.ticketNote} data-tone="ok">
                      🔒 Sealed &amp; pushed in 120 ms → 200 OK
                    </span>
                  )}
                  {(step === 3 || (step === 2 && isDown)) && (
                    <span className={s.ticketNote} data-tone="ok">
                      {isDown
                        ? "↺ Got 503 → waited safely → retry 200 OK ✓"
                        : "🔒 Padlock seal verified · 200 OK ✓"}
                    </span>
                  )}
                </div>
              </div>

              <div className={s.cardActionRow}>
                <button
                  type="button"
                  className={s.fireEventBtn}
                  data-hot={step === 0 || step === 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTrigger();
                  }}
                >
                  {step === 0
                    ? `Fire ${activeEvent.label} →`
                    : step === 1
                      ? "Ring Shop Doorbell →"
                      : `Send ${activeEvent.label} Again ↺`}
                </button>
                <button
                  type="button"
                  className={s.outageToggleBtn}
                  aria-pressed={isDown}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleDown();
                  }}
                >
                  {isDown ? "⚡ Shop Offline (503): ON" : "Shop Offline?"}
                </button>
              </div>
            </div>
          </div>

          {/* MIDDLE: ANIMATED DOORBELL DELIVERY BRIDGE */}
          <div className={s.doorbellBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={step === 0 ? "bad" : step === 1 ? "warn" : isRetryStep && isDown ? "warn" : "ok"}
            >
              {step === 0
                ? "Polling ↺"
                : step === 1
                  ? "Bell Ready"
                  : isRetryStep && isDown
                    ? "Auto-Retry"
                    : "Push Bell"}
            </span>

            <svg className={s.bridgeSvg} viewBox="0 0 116 142">
              {step === 0 ? (
                <>
                  {/* Exhausting "Are we there yet?" polling arrows */}
                  <rect x="4" y="6" width="108" height="24" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="58" y="21" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7c271b">
                    &ldquo;Are we there yet?&rdquo;
                  </text>

                  {/* Top track: Shop asks Payment App */}
                  <path d="M 106 54 L 10 54" stroke="#c96f62" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <polygon points="10,54 17,50 17,58" fill="#a8402f" />
                  <circle r="3.6" fill="#a8402f" stroke="#fff" strokeWidth="1">
                    <animateMotion dur="1.15s" repeatCount="indefinite" path="M 104 54 L 12 54" />
                  </circle>
                  <text x="58" y="47" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7c271b">
                    Paid yet? (#99)
                  </text>

                  {/* Bottom track: Empty Nope reply */}
                  <path d="M 10 88 L 106 88" stroke="#c96f62" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <polygon points="106,88 99,84 99,92" fill="#a8402f" />
                  <circle r="3.6" fill="#e09a8e" stroke="#7c271b" strokeWidth="1">
                    <animateMotion dur="1.15s" begin="0.55s" repeatCount="indefinite" path="M 12 88 L 104 88" />
                  </circle>
                  <text x="58" y="102" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7c271b">
                    Nope… (empty)
                  </text>

                  <rect x="12" y="114" width="92" height="20" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="58" y="127" textAnchor="middle" fontSize="8" fontWeight="800" fill="#a8402f">
                    99% wasted calls
                  </text>
                </>
              ) : step === 1 ? (
                <>
                  {/* Doorbell pulsing calmly, ready to push */}
                  <circle cx="58" cy="54" r="24" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" opacity="0.7">
                    <animate attributeName="r" values="20;28;20" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.75;0.18;0.75" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="58" cy="54" r="18" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.5" />
                  {/* Crisp Bell SVG */}
                  <path
                    d="M58 43 c-4.5 0 -7 3.2 -7 7.5 v4.5 l-2.2 2.4 h18.4 l-2.2 -2.4 v-4.5 c0 -4.3 -2.5 -7.5 -7 -7.5 z"
                    fill="#f6c762"
                    stroke="#2a2622"
                    strokeWidth="1.3"
                  />
                  <circle cx="58" cy="60.5" r="2.2" fill="#2a2622" />

                  <path d="M 10 92 L 106 92" stroke="#b7852b" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <polygon points="106,92 99,88 99,96" fill="#b7852b" />
                  <circle r="3.8" fill="#f6c762" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 12 92 L 62 92" />
                  </circle>

                  <rect x="8" y="108" width="100" height="22" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="58" y="122" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b4910">
                    Queued · Ready →
                  </text>
                </>
              ) : (
                <>
                  {/* Padlock Signature Badge at top */}
                  <rect x="8" y="4" width="100" height="26" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  {/* Tiny Padlock Icon */}
                  <path d="M20 15 v-2.5 a3 3 0 0 1 6 0 V15" fill="none" stroke="#4f3285" strokeWidth="1.5" />
                  <rect x="18" y="15" width="10" height="8" rx="2" fill="#c5afe8" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="64" y="20" textAnchor="middle" fontSize="8" fontWeight="800" fill="#4f3285">
                    Signed Seal ✓
                  </text>

                  {/* Animated Push Doorbell Delivery Track */}
                  <path d="M 8 54 L 108 54" stroke="#244019" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
                  <polygon points="108,54 101,50 101,58" fill="#244019" />
                  {/* Gliding sealed envelope */}
                  <g>
                    <rect x="-8" y="-5.5" width="16" height="11" rx="2.5" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                    <path d="M -7 -4 L 0 1 L 7 -4" fill="none" stroke="#244019" strokeWidth="1.1" />
                    <animateMotion dur="1.45s" repeatCount="indefinite" path="M 16 54 L 98 54" />
                  </g>

                  {/* Retry Backoff Ladder (Step 3 or Server Down) vs Instant 200 OK (Step 2) */}
                  {isRetryStep && isDown ? (
                    <>
                      <rect x="4" y="72" width="108" height="64" rx="10" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.2" />
                      <text x="58" y="85" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#6f665c">
                        SAFE RETRY BACKOFF
                      </text>
                      {/* Row 1: 503 */}
                      <rect x="10" y="90" width="96" height="13" rx="6" fill="#fce0dc" stroke="#e09a8e" strokeWidth="0.9" />
                      <text x="58" y="99.5" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#7c271b">
                        1. Try → 503 Offline
                      </text>
                      {/* Row 2: wait */}
                      <rect x="10" y="105" width="96" height="13" rx="6" fill="#fff3d6" stroke="#e2c179" strokeWidth="0.9" />
                      <text x="58" y="114.5" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#6b4910">
                        2. Wait 5s → 30s
                      </text>
                      {/* Row 3: 200 OK */}
                      <rect x="10" y="120" width="96" height="13" rx="6" fill="#e2f2d7" stroke="#7ea863" strokeWidth="0.9" />
                      <text x="58" y="129.5" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#244019">
                        3. Retry → 200 OK ✓
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Ringing Doorbell Celebration */}
                      <circle cx="58" cy="92" r="18" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                      <path
                        d="M58 82 c-4 0 -6.4 2.8 -6.4 6.8 v4 l-2 2.2 h16.8 l-2 -2.2 v-4 c0 -4 -2.4 -6.8 -6.4 -6.8 z"
                        fill="#f6c762"
                        stroke="#2a2622"
                        strokeWidth="1.2"
                      />
                      <circle cx="58" cy="98" r="2" fill="#2a2622" />
                      {/* Ring waves */}
                      <path d="M 35 86 Q 31 92 35 98" fill="none" stroke="#244019" strokeWidth="1.4" strokeLinecap="round" />
                      <path d="M 81 86 Q 85 92 81 98" fill="none" stroke="#244019" strokeWidth="1.4" strokeLinecap="round" />
                      <rect x="10" y="116" width="96" height="20" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                      <text x="58" y="129" textAnchor="middle" fontSize="8" fontWeight="800" fill="#244019">
                        200 OK · 120 ms
                      </text>
                    </>
                  )}
                </>
              )}
            </svg>

            <span className={s.bridgeSubPill}>
              {step === 0
                ? "Every 5s ⚠"
                : step === 1
                  ? "0 wasted"
                  : isRetryStep && isDown
                    ? "503→wait→200"
                    : "🔒 Verified"}
            </span>
          </div>

          {/* RIGHT CARD: PARTNER SHOP SERVER RECEIVER CARD */}
          <div
            className={s.receiverCard}
            data-focus={focusReceiver}
            data-pain={step === 0}
            data-point-now={focusReceiver ? "" : undefined}
            data-point-under={focusReceiver ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div
              className={s.appCardHeader}
              data-tone={step === 0 ? "bad" : step === 1 ? "idle" : "ok"}
            >
              <div className={s.appBrand}>
                <span className={s.shopIconBadge} aria-hidden="true">🏪</span>
                <div className={s.appBrandText}>
                  <span>Partner Shop Server</span>
                  <small>Webhook Receiver</small>
                </div>
              </div>
              <span
                className={s.cardStatusPill}
                data-tone={step === 0 ? "bad" : step === 1 ? "client" : "ok"}
              >
                {step === 0
                  ? "Exhausted"
                  : step === 1
                    ? "Standing By"
                    : step === 2
                      ? "200 OK ✓"
                      : "Recovered ✓"}
              </span>
            </div>

            <div className={s.appCardBody}>
              {step === 0 ? (
                <>
                  <div className={s.pollLogBox}>
                    <div className={s.pollLogRow}>
                      <b>Check #1</b>
                      <span>&ldquo;Did Order #1042 pay yet?&rdquo;</span>
                      <em className={s.pollNo}>No</em>
                    </div>
                    <div className={s.pollLogRow}>
                      <b>Check #2</b>
                      <span>&ldquo;Did Order #1042 pay yet?&rdquo;</span>
                      <em className={s.pollNo}>No</em>
                    </div>
                    <div className={s.pollLogRow}>
                      <b>Check #99</b>
                      <span>&ldquo;Are we there yet?!&rdquo;</span>
                      <em className={s.pollNo}>No</em>
                    </div>
                  </div>
                  <div className={s.painBanner}>
                    ⚠ Polling every 5s wastes <b>99%</b> of server calls!
                  </div>
                  <button
                    type="button"
                    className={s.switchPushBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPick?.(1);
                    }}
                  >
                    Switch to Push Doorbell →
                  </button>
                </>
              ) : step === 1 ? (
                <>
                  <div className={s.standbyCard}>
                    <div className={s.standbyTitle}>😌 Resting calmly — 0 polling checks</div>
                    <p className={s.standbyText}>
                      We gave PayFlow our doorbell address (<code>{activeEvent.targetUrl}</code>). The moment{" "}
                      <b>{activeEvent.label}</b> finishes, they will knock automatically!
                    </p>
                  </div>
                  <div className={s.receiverMetaRow}>
                    <span className={s.solvedBadge}>0 wasted requests ✓</span>
                    <span className={s.waitingChip}>Listening for doorbell…</span>
                  </div>
                </>
              ) : (
                <>
                  <div className={s.incomingPushCard}>
                    <div className={s.incomingTop}>
                      <span>🔔 Doorbell Push Received</span>
                      <span className={s.sealChip}>🔒 Seal Matched</span>
                    </div>
                    <code className={s.incomingPayload}>{activeEvent.payloadLine}</code>
                    {isRetryStep && isDown && (
                      <div className={s.retrySummaryStrip}>
                        <span className={s.retryStepBad}>503 Restarting</span>
                        <span aria-hidden="true">→</span>
                        <span className={s.retryStepWarn}>Wait 5s</span>
                        <span aria-hidden="true">→</span>
                        <span className={s.retryStepOk}>200 OK ✓</span>
                      </div>
                    )}
                  </div>

                  <div className={s.unlockedReceipt} role="status">
                    <div className={s.unlockedTitle}>✓ Instant receipt unlocked!</div>
                    <div className={s.unlockedAction}>{activeEvent.shopAction}</div>
                    <div className={s.unlockedChips}>
                      <span>Padlock seal valid</span>
                      <span>Duplicate check OK</span>
                      <span>Replied 200 OK</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Zero polling waste</span>
              <span className={s.introBenefitPill}>Instant doorbell push</span>
              <span className={s.introBenefitPill}>Safe auto-retries</span>
              <span className={s.introBenefitPill}>Padlock signature seal</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Stripe</span>
              <span className={s.introAppPill}>GitHub</span>
              <span className={s.introAppPill}>Shopify</span>
              <span className={s.introAppPill}>Slack</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full everyday story! Ready to design the engine behind Stripe &amp; GitHub?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — TWO CORE PILLARS (moments: 2)
 * ========================================================================== */

const WEBHOOK_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Reliable Delivery (Queue & Retry)",
    icon: "/icons/whk/webhook-hook.jpg",
    badge: "Async Queue + Backoff",
    meta: "Decouple event producers from flaky customer endpoints using a durable queue, worker pool, exponential backoff, and DLQ",
    heading: "Reliable Delivery (Queue & Retry) — At a glance",
    tag: "At-Least-Once · Zero Lost Events",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a courier depot: the online store drops your parcel at the depot and moves on; if you are not home, the courier retries tomorrow instead of freezing the checkout counter.",
      },
      {
        label: "What happens",
        text: "App writes the event to a durable Message Queue (Kafka / SQS); Delivery Workers send HTTP (Hypertext Transfer Protocol) POST requests with strict 5–10s timeouts and retry on 5xx or timeout.",
      },
      {
        label: "Backoff + Circuit Breaker",
        text: "Failed deliveries back off exponentially with jitter (5s → 30s → 2m → 15m → 1h up to 24h). If one partner stays down, a per-endpoint Circuit Breaker isolates it and routes poison events to a DLQ (Dead Letter Queue).",
      },
      {
        label: "Core guarantee",
        text: "At-least-once delivery: payments and order events are never dropped even if a partner's server crashes for 3 hours.",
      },
    ],
    pro: "Slow or dead customer servers never stall your core checkout API (Application Programming Interface) or starve healthy partners.",
    con: "Because retries happen whenever an ACK (Acknowledgment) is lost, partners can receive the exact same event twice — deduplication is mandatory.",
  },
  {
    id: "server" as const,
    title: "2 · Security & Verify (HMAC + Dedup)",
    icon: "/icons/whk/webhook-lock.jpg",
    badge: "HMAC-SHA256 + Idempotency",
    meta: "Prove every webhook came from you, block replay and SSRF attacks, and ensure duplicate deliveries never double-charge",
    heading: "Security & Verify (HMAC + Dedup) — At a glance",
    tag: "Zero Forgery · Safe Retries",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a wax-sealed bank letter with a unique serial number and timestamp: the receiver checks the wax seal, verifies the date is fresh, and ignores any photocopy with the same serial number.",
      },
      {
        label: "HMAC Signing",
        text: "Sender hashes (timestamp + payload) with a per-endpoint shared secret using HMAC (Hash-based Message Authentication Code) SHA-256 and attaches X-Webhook-Signature; receiver verifies in constant time.",
      },
      {
        label: "Replay & Dedup Guard",
        text: "Reject timestamps older than 5 minutes to block replay attacks, and store event_id in a UNIQUE database table or Redis key so retried webhooks run once (idempotency).",
      },
      {
        label: "SSRF Defense",
        text: "Block SSRF (Server-Side Request Forgery) by enforcing HTTPS/TLS (Transport Layer Security) and forbidding private IPs (10.x, 127.0.0.1, 169.254.169.254) at DNS (Domain Name System) resolution time.",
      },
    ],
    pro: "Partners trust incoming public POST endpoints without opening firewall ports or sharing database credentials.",
    con: "Rotating shared secrets requires supporting dual active keys (current + previous) during a grace window so in-flight retries do not fail verification.",
  },
] as const;

export function WebhookPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), WEBHOOK_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = WEBHOOK_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a production Webhook Delivery System into two decoupled pillars: <b>Reliable Delivery</b> (durable queue, workers, exponential backoff, DLQ) and <b>Security &amp; Verification</b> (HMAC signatures, idempotent dedup, SSRF defense).
        </span>
      </div>

      <div className={s.grid2}>
        {WEBHOOK_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Reliable delivery flow: Event Producer writes to Durable Queue, Delivery Worker sends HTTP POST to Partner URL, and failed attempts loop through Exponential Backoff and Dead Letter Queue">
              {/* Wires painted BEFORE nodes */}
              <path d="M 142 59 L 194 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 332 59 L 386 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 526 42 L 574 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 526 76 L 574 84" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.1s" path="M 142 59 L 194 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 332 59 L 386 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-1.1s" path="M 526 42 L 574 34" />
              </circle>

              {/* Producer */}
              <rect x="14" y="22" width="128" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="78" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Event API</text>
              <text x="78" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">order.paid</text>
              <text x="78" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Returns fast ✓</text>

              {/* Durable Queue */}
              <rect x="194" y="20" width="138" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="263" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Durable Queue</text>
              <text x="263" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Kafka / SQS</text>
              <text x="263" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Zero lost events</text>

              {/* Delivery Worker */}
              <rect x="386" y="20" width="140" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="456" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Worker Pool</text>
              <text x="456" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">HTTP POST (5s cap)</text>
              <text x="456" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Isolated per host</text>

              {/* 200 OK */}
              <rect x="574" y="12" width="94" height="42" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="621" y="31" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">200 OK ✓</text>
              <text x="621" y="45" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#244019">Mark delivered</text>

              {/* Retry / DLQ */}
              <rect x="574" y="64" width="94" height="42" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="621" y="83" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#7c271b">5xx / Timeout</text>
              <text x="621" y="97" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#7c271b">Backoff → DLQ</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Security and verification flow: Worker signs timestamp and payload with HMAC-SHA256, sends over HTTPS after SSRF check, and Partner verifies signature and deduplicates by event ID">
              {/* Wires painted BEFORE nodes */}
              <path d="M 164 59 L 222 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 412 59 L 470 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 164 59 L 222 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 412 59 L 470 59" />
              </circle>

              {/* HMAC Signer */}
              <rect x="14" y="20" width="150" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="89" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">HMAC-SHA256 Sign</text>
              <text x="89" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">hash(secret, ts+body)</text>
              <text x="89" y="81" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#4f3285">X-Webhook-Signature</text>

              {/* Egress Proxy / SSRF Guard */}
              <rect x="222" y="20" width="190" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="317" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">HTTPS + SSRF Proxy</text>
              <text x="317" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2a2622">Blocks 10.x / 169.254.x</text>
              <text x="317" y="81" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#6b4910">TLS verified · No redirects</text>

              {/* Partner Verify + Dedup */}
              <rect x="470" y="20" width="196" height="78" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="568" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Partner Verify &amp; Dedup</text>
              <text x="568" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">1. Check HMAC + ts &lt; 5m</text>
              <text x="568" y="79" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">2. INSERT UNIQUE(event_id)</text>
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
 * 3. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start by scoping the Webhook Delivery System: register partner URLs and event subscriptions, deliver signed HTTP (Hypertext Transfer Protocol) POSTs with at-least-once guarantees, support exponential backoff retries + DLQ (Dead Letter Queue), and isolate slow or dead partners.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 10M Events/day",
    state: "~115/s avg · ~600/s peak",
    tone: "ok" as const,
    note: "Assume 10 million business events per day (payments, orders, commits). 10M ÷ 86,400 seconds ≈ 115 events/sec average. With 5× flash-sale or billing-hour bursts, plan for ~600 events/sec entering your ingestion queue!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Fan-Out Multipliers",
    state: "3× subs → 1,800 POST/s",
    tone: "warn" as const,
    note: "One business event often triggers multiple customer webhook endpoints (e.g., billing app + Slack bot + analytics sink). At an average fan-out of 3 subscriptions per event, 600 peak events/sec expands to ~1,800 outbound HTTP POSTs/sec!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Retry Storm Math",
    state: "5% fail → 3×–5× spike",
    tone: "bad" as const,
    note: "If 5% of endpoints fail during a partner cloud outage, retries stack on top of live traffic. Without exponential backoff + jitter + per-endpoint circuit breakers, synchronized retries can amplify outbound traffic 3×–5× into a self-inflicted Retry Storm!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Timeout Budget",
    state: "5s cap · Concurrency math",
    tone: "cache" as const,
    note: "By Little's Law (Concurrency = Rate × Latency): at 1,800 POSTs/sec, fast 200 ms partners need only ~360 open sockets. If one slow partner hangs for 30s, workers freeze! Enforce a strict 5s–10s HTTP timeout and per-partner concurrency caps.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Log Retention",
    state: "~9 TB / 90 days",
    tone: "db" as const,
    note: "30M deliveries/day (10M events × 3 fan-out) × ~3 KB (Kilobytes) per delivery log (headers, JSON payload, HTTP status, latency) = ~90 GB/day → ~2.7 TB/month → ~8–9 TB over 90 days! Keep hot 7-day logs in DB/ClickHouse and archive older logs to S3.",
    anchor: { x: 340, y: 254 },
  },
];

export function WebhookSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : idx === 3 ? "bad" : idx === 4 ? "cache" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Run the 60-second interview math: 10M events/day (~600/s peak), 3× subscription fan-out (~1,800 POSTs/s), retry-storm amplification, Little&apos;s Law timeout budgets, and ~9 TB (Terabytes) of 90-day delivery logs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Webhook Capacity Sizing, Fan-Out &amp; Timeout Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Webhook delivery capacity sizing covering scope, 10 million daily events, fan-out multipliers, retry storm math, timeout budget, and 90 day log retention">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Register Endpoints", d: "Partner saves HTTPS URL + subscribed topics" },
                    { t: "2. Push Signed POST", d: "Deliver JSON + HMAC-SHA256 signature" },
                    { t: "3. Auto-Retry + DLQ", d: "Exponential backoff up to 24h + replay UI" },
                    { t: "4. Delivery Logs", d: "Inspect status codes, latency & payloads" },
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
                    { t: "At-Least-Once", d: "Zero lost events even across partner outages" },
                    { t: "Tenant Isolation", d: "1 slow partner never stalls healthy tenants" },
                    { t: "Fast First Attempt", d: "< 2s p99 from event creation to first POST" },
                    { t: "Hardened Security", d: "HMAC verify, replay window & SSRF block" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 10M EVENTS/DAY */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Event Ingestion Rate: 10M Events/Day → ~600 Events/Sec Peak</text>

                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#1e3568">Average Load</text>
                  <rect x="180" y="66" width="450" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="66" width="96" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="286" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">~115 events/sec (10M ÷ 86,400s)</text>

                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#244019">5× Peak Burst</text>
                  <rect x="180" y="118" width="450" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="405" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    ~600 events/sec (Billing midnight / Flash sales!)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 190 132 L 620 132" />
                  </circle>

                  <rect x="40" y="172" width="288" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Why Burst Sizing Matters</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Monthly renewals fire at 00:00 UTC all at once</text>

                  <rect x="346" y="172" width="294" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="360" y="194" fontSize="10.6" fontWeight="800" fill="#1e3568">Queue Absorbs Spikes</text>
                  <text x="360" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Kafka / SQS buffers bursts cleanly without 503s</text>
                </>
              )}

              {/* STEP 3: FAN-OUT MULTIPLIERS */}
              {idx === 2 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 176 116 L 266 56" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 176 116 L 266 116" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <path d="M 176 116 L 266 176" stroke="#b7852b" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 176 116 L 266 56" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.45s" path="M 176 116 L 266 116" />
                  </circle>
                  <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.9s" path="M 176 116 L 266 176" />
                  </circle>

                  <rect x="20" y="64" width="156" height="104" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="98" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1 Event Fired</text>
                  <text x="98" y="116" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">order.paid</text>
                  <text x="98" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">~600 events/s peak</text>

                  {[
                    { y: 30, title: "Sub 1 · Fulfillment URL", sub: "POST /hooks/ship", fill: "#e2f2d7", stroke: "#244019" },
                    { y: 90, title: "Sub 2 · Slack Alert URL", sub: "POST /hooks/slack", fill: "#fff3d6", stroke: "#b7852b" },
                    { y: 150, title: "Sub 3 · Analytics Sink", sub: "POST /hooks/metrics", fill: "#f2eaf9", stroke: "#4f3285" },
                  ].map((sub) => (
                    <g key={sub.title}>
                      <rect x="266" y={sub.y} width="194" height="52" rx="11" fill={sub.fill} stroke={sub.stroke} strokeWidth="1.6" />
                      <text x="280" y={sub.y + 22} fontSize="10.4" fontWeight="800" fill={sub.stroke}>{sub.title}</text>
                      <text x="280" y={sub.y + 39} fontSize="9" fontWeight="700" fill="#4f473f">{sub.sub}</text>
                    </g>
                  ))}

                  <rect x="480" y="44" width="180" height="144" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="570" y="76" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Fan-Out Multiplier</text>
                  <text x="570" y="106" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">3× Subs</text>
                  <text x="570" y="130" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">600 × 3 = 1,800 POST/s</text>
                  <text x="570" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">30M outbound POSTs/day</text>

                  <rect x="20" y="216" width="640" height="34" rx="10" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="237" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#4f473f">
                    Tip: Expand fan-out into separate per-subscription delivery jobs so Sub 1 succeeds even if Sub 2 is down!
                  </text>
                </>
              )}

              {/* STEP 4: RETRY STORM MATH */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">Retry Storm Math: How 5% Failures Multiply Traffic 3×–5×</text>

                  <rect x="40" y="64" width="184" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="132" y="88" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Normal Traffic</text>
                  <text x="132" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2a2622">1,800 POST/s</text>
                  <text x="132" y="124" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">95% succeed on try 1</text>

                  <text x="242" y="104" textAnchor="middle" fontSize="16" fontWeight="900" fill="#a8402f">+</text>

                  <rect x="260" y="64" width="184" height="70" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="352" y="88" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7c271b">Naive Fixed Retry</text>
                  <text x="352" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">Every 10s × 5 retries</text>
                  <text x="352" y="124" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#7c271b">Spikes 3×–5× in unison!</text>

                  <text x="462" y="104" textAnchor="middle" fontSize="16" fontWeight="900" fill="#244019">→</text>

                  <rect x="480" y="64" width="160" height="70" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="560" y="88" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Backoff + Jitter</text>
                  <text x="560" y="108" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">5s → 30s → 2m → 15m</text>
                  <text x="560" y="124" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">+ random ±20% jitter ✓</text>

                  <rect x="40" y="156" width="600" height="76" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="56" y="179" fontSize="10.8" fontWeight="800" fill="#7c271b">3 Defenses Against Retry Storms:</text>
                  <text x="56" y="199" fontSize="9.4" fontWeight="700" fill="#2a2622">1. Exponential backoff + random jitter spreads retry waves across time.</text>
                  <text x="56" y="217" fontSize="9.4" fontWeight="700" fill="#2a2622">2. Per-endpoint Circuit Breaker pauses hammering a dead host. 3. Cap max retries → move to DLQ.</text>
                </>
              )}

              {/* STEP 5: TIMEOUT BUDGET */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Timeout Budget &amp; Little&apos;s Law (Concurrency = Rate × Latency)</text>

                  {/* Healthy partner bar */}
                  <text x="40" y="86" fontSize="10.4" fontWeight="800" fill="#244019">Healthy (200 ms)</text>
                  <rect x="176" y="68" width="464" height="26" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="68" width="54" height="26" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="242" y="85" fontSize="9.8" fontWeight="800" fill="#244019">1,800/s × 0.2s = ~360 in-flight sockets ✓</text>

                  {/* Slow partner bar */}
                  <text x="40" y="130" fontSize="10.4" fontWeight="800" fill="#a8402f">Hanging (30s!)</text>
                  <rect x="176" y="112" width="464" height="26" rx="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="408" y="129" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">
                    1,800/s × 30s = 54,000 stuck workers → Pool Exhausted!
                  </text>

                  <rect x="40" y="160" width="290" height="72" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="182" fontSize="10.6" fontWeight="800" fill="#7b2541">Strict Timeout Rule</text>
                  <text x="56" y="200" fontSize="9.3" fontWeight="700" fill="#4f473f">Connect timeout: 2s · Read timeout: 5–10s</text>
                  <text x="56" y="217" fontSize="9.3" fontWeight="700" fill="#7b2541">Partner must ACK 2xx fast &amp; process async!</text>

                  <rect x="350" y="160" width="290" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="182" fontSize="10.6" fontWeight="800" fill="#244019">Per-Tenant Bulkhead</text>
                  <text x="366" y="200" fontSize="9.3" fontWeight="700" fill="#4f473f">Cap max concurrent POSTs per partner host</text>
                  <text x="366" y="217" fontSize="9.3" fontWeight="700" fill="#244019">Slow tenant never steals global worker pool ✓</text>
                </>
              )}

              {/* STEP 6: LOG RETENTION */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Delivery Log Retention Math: ~9 TB (Terabytes) Over 90 Days</text>

                  <rect x="40" y="64" width="166" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">30M / day</text>
                  <text x="123" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">10M events × 3 fan-out</text>

                  <text x="226" y="99" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="246" y="64" width="166" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="329" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~3 KB / log</text>
                  <text x="329" y="106" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">payload + headers + status</text>

                  <text x="432" y="99" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="452" y="64" width="188" height="60" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="546" y="88" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#4f3285">~90 GB / day</text>
                  <text x="546" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">~8.1–9 TB for 90 days</text>

                  <rect x="40" y="150" width="290" height="80" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="56" y="174" fontSize="10.8" fontWeight="800" fill="#244019">Hot Tier (7–14 Days · ~1 TB)</text>
                  <text x="56" y="193" fontSize="9.3" fontWeight="700" fill="#4f473f">Time-partitioned Postgres / ClickHouse</text>
                  <text x="56" y="211" fontSize="9.3" fontWeight="700" fill="#244019">Powers instant partner debugging dashboard ✓</text>

                  <rect x="350" y="150" width="290" height="80" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="366" y="174" fontSize="10.8" fontWeight="800" fill="#4f3285">Cold Archive (90+ Days · S3)</text>
                  <text x="366" y="193" fontSize="9.3" fontWeight="700" fill="#4f473f">Compressed Parquet / Object Storage</text>
                  <text x="366" y="211" fontSize="9.3" fontWeight="700" fill="#4f3285">Drops old DB partitions cleanly via TTL ✓</text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Rate</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />3× Fan-Out</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Retry Storm</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />9 TB Logs</span>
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
 * 4. STEP 4 — ARCHITECTURE EVOLUTION & FAILURE MODES (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Sync Webhook Fail",
    state: "Blocked API ⚠",
    tone: "bad" as const,
    status: "Sync Blocked ⚠",
    statusTone: "bad" as const,
    note: "Anti-pattern: calling a customer's webhook synchronously inside your Payment API (Application Programming Interface). If the partner takes 15 seconds or returns 500, your checkout thread hangs and the user's payment fails!",
    anchor: { x: 82, y: 20 },
  },
  {
    pill: "2 · Durable Event Queue",
    state: "Decoupled · Safe",
    tone: "info" as const,
    status: "Async Queued ✓",
    statusTone: "client" as const,
    note: "Fix #1: write the event to your DB + Transactional Outbox and publish to a Durable Event Queue (Kafka / SQS). The Payment API returns 200 OK in ~20 ms, and events survive server crashes.",
    anchor: { x: 248, y: 20 },
  },
  {
    pill: "3 · Delivery Workers",
    state: "1,800 POST/s · 5s cap",
    tone: "ok" as const,
    status: "Workers Live ✓",
    statusTone: "server" as const,
    note: "Stateless Delivery Workers consume events, expand subscription fan-out, and send HTTP (Hypertext Transfer Protocol) POST requests via an SSRF-hardened egress proxy with a strict 5s timeout and per-partner concurrency cap.",
    anchor: { x: 430, y: 20 },
  },
  {
    pill: "4 · Exponential Backoff",
    state: "5s → 30s → 2m + Jitter",
    tone: "warn" as const,
    status: "Backoff Active",
    statusTone: "warn" as const,
    note: "When a partner returns 5xx, 429, or times out, do NOT re-queue immediately! Schedule retries with exponential backoff + random jitter (5s → 30s → 2m → 15m → 1h) using delay queues or a partitioned retry timer wheel.",
    anchor: { x: 430, y: 254 },
  },
  {
    pill: "5 · HMAC Signing",
    state: "SHA-256 + Timestamp",
    tone: "db" as const,
    status: "HMAC Signed ✓",
    statusTone: "db" as const,
    note: "Before egress, workers sign (timestamp + raw JSON body) with the endpoint's secret using HMAC (Hash-based Message Authentication Code) SHA-256 and send X-Webhook-Signature + unique event_id so partners verify authenticity and deduplicate safely.",
    anchor: { x: 430, y: 120 },
  },
  {
    pill: "6 · Circuit Breaker & DLQ",
    state: "Isolate Dead Hosts",
    tone: "bad" as const,
    status: "CB + DLQ Guard ✓",
    statusTone: "server" as const,
    note: "If one partner fails 50+ times in a row, open its per-endpoint Circuit Breaker so it cannot clog shared workers. After 24h of retries, park undelivered events in a DLQ (Dead Letter Queue) with a one-click Partner Replay UI.",
    anchor: { x: 604, y: 254 },
  },
];

export function WebhookArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const isSyncFail = idx === 0;
  const hasQueue = idx >= 1;
  const hasWorkers = idx >= 2;
  const hasBackoff = idx >= 3;
  const hasHmac = idx >= 4;
  const hasDlq = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Webhook Delivery architecture step by step: Sync Anti-Pattern → Durable Event Queue → Delivery Workers → Exponential Backoff → HMAC-SHA256 Signing → Per-Endpoint Circuit Breaker &amp; DLQ.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Producer → Queue → Workers → Partner / Retry / DLQ</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated webhook delivery architecture showing Event Producer, Durable Queue, Delivery Workers with HMAC signing, Partner Endpoints, Exponential Backoff Retry Scheduler, and Circuit Breaker Dead Letter Queue">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {isSyncFail ? (
                <path d="M 142 92 L 538 92" stroke="#a8402f" strokeWidth="2.6" strokeDasharray="6 4" fill="none" />
              ) : (
                <>
                  {/* Producer -> Queue */}
                  <path d="M 142 92 L 188 92" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  {/* Queue -> Workers */}
                  <path d="M 314 92 L 360 92" stroke={hasWorkers ? "#244019" : "#d6cfc4"} strokeWidth={hasWorkers ? "2.4" : "1.5"} fill="none" />
                  {/* Workers -> Partner */}
                  <path d="M 500 92 L 544 92" stroke={hasWorkers ? (hasHmac ? "#4f3285" : "#244019") : "#d6cfc4"} strokeWidth={hasWorkers ? "2.4" : "1.5"} fill="none" />
                  {/* Workers -> Retry Backoff */}
                  <path
                    d="M 430 144 L 430 184"
                    stroke={hasBackoff ? "#b7852b" : "#d6cfc4"}
                    strokeWidth={hasBackoff ? "2.2" : "1.4"}
                    strokeDasharray={hasBackoff ? "4 3" : "3 4"}
                    fill="none"
                  />
                  {/* Retry Backoff -> Queue loop */}
                  <path
                    d="M 358 214 L 251 214 L 251 144"
                    stroke={hasBackoff ? "#b7852b" : "#d6cfc4"}
                    strokeWidth={hasBackoff ? "2" : "1.4"}
                    strokeDasharray="4 3"
                    fill="none"
                  />
                  {/* Retry -> Circuit Breaker & DLQ */}
                  <path
                    d="M 502 214 L 544 214"
                    stroke={hasDlq ? "#a8402f" : "#d6cfc4"}
                    strokeWidth={hasDlq ? "2.2" : "1.4"}
                    strokeDasharray={hasDlq ? undefined : "4 4"}
                    fill="none"
                  />
                </>
              )}

              {/* Animated packets painted BEFORE nodes */}
              {isSyncFail ? (
                <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2.8s" repeatCount="indefinite" path="M 142 92 L 538 92" />
                </circle>
              ) : (
                <>
                  <circle r="4.2" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 142 92 L 188 92" />
                  </circle>
                  {hasWorkers && (
                    <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 314 92 L 360 92" />
                    </circle>
                  )}
                  {hasWorkers && (
                    <circle r="4.2" fill={hasHmac ? "#4f3285" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.8s" path="M 500 92 L 544 92" />
                    </circle>
                  )}
                  {hasBackoff && (
                    <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                      <animateMotion dur="2s" repeatCount="indefinite" path="M 358 214 L 251 214 L 251 144" />
                    </circle>
                  )}
                </>
              )}

              {/* Node 1: Producer API */}
              <rect
                x="18"
                y="40"
                width="124"
                height="104"
                rx="14"
                fill={isSyncFail ? "#fce0dc" : "#dfebf9"}
                stroke={isSyncFail ? "#a8402f" : "#1e3568"}
                strokeWidth={isSyncFail ? "2.2" : "1.8"}
              />
              <text x="80" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isSyncFail ? "#7c271b" : "#1e3568"}>
                Payment API
              </text>
              <text x="80" y="92" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {isSyncFail ? "Calls partner inline!" : "Outbox → Queue"}
              </text>
              <text x="80" y="114" textAnchor="middle" fontSize="9" fontWeight="800" fill={isSyncFail ? "#a8402f" : "#1e3568"}>
                {isSyncFail ? "15s hang → 500 ⚠" : "Returns 200 (20ms)"}
              </text>

              {/* Sync anti-pattern warning banner */}
              {isSyncFail && (
                <g>
                  <rect x="200" y="64" width="280" height="56" rx="12" fill="#fff3d6" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="340" y="87" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">
                    ⚠ Synchronous Webhook Anti-Pattern
                  </text>
                  <text x="340" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Partner outage directly crashes your checkout API!
                  </text>
                </g>
              )}

              {/* Node 2: Durable Queue */}
              {!isSyncFail && (
                <g opacity={hasQueue ? 1 : 0.35}>
                  <rect
                    x="188"
                    y="40"
                    width="126"
                    height="104"
                    rx="14"
                    fill="#fff3d6"
                    stroke="#b7852b"
                    strokeWidth={idx === 1 ? "2.3" : "1.6"}
                  />
                  <text x="251" y="72" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">
                    Event Queue
                  </text>
                  <text x="251" y="92" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Kafka / SQS
                  </text>
                  <text x="251" y="114" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">
                    Durable · Partitioned
                  </text>
                </g>
              )}

              {/* Node 3: Delivery Workers (+ HMAC badge) */}
              {!isSyncFail && (
                <g opacity={hasWorkers ? 1 : 0.35}>
                  <rect
                    x="360"
                    y="40"
                    width="140"
                    height="104"
                    rx="14"
                    fill={hasHmac ? "#f2eaf9" : "#e2f2d7"}
                    stroke={hasHmac ? "#4f3285" : "#244019"}
                    strokeWidth={idx === 2 || idx === 4 ? "2.3" : "1.6"}
                  />
                  <text x="430" y="68" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasHmac ? "#4f3285" : "#244019"}>
                    Delivery Workers
                  </text>
                  <text x="430" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    5s Timeout · SSRF Guard
                  </text>
                  <rect x="374" y="100" width="112" height="28" rx="8" fill="#fff" stroke={hasHmac ? "#4f3285" : "#244019"} strokeWidth="1.2" />
                  <text x="430" y="118" textAnchor="middle" fontSize="8.9" fontWeight="800" fill={hasHmac ? "#4f3285" : "#244019"}>
                    {hasHmac ? "HMAC-SHA256 + ts ✓" : "Fan-out POST pool"}
                  </text>
                </g>
              )}

              {/* Node 4: Partner Endpoints */}
              <rect
                x="544"
                y="40"
                width="120"
                height="104"
                rx="14"
                fill={isSyncFail ? "#fce0dc" : "#e2f2d7"}
                stroke={isSyncFail ? "#a8402f" : "#244019"}
                strokeWidth="1.8"
              />
              <text x="604" y="72" textAnchor="middle" fontSize="11" fontWeight="800" fill={isSyncFail ? "#7c271b" : "#244019"}>
                Partner URL
              </text>
              <text x="604" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                {isSyncFail ? "Slow / 503 Error" : "Verify + Dedup"}
              </text>
              <text x="604" y="114" textAnchor="middle" fontSize="9" fontWeight="800" fill={isSyncFail ? "#a8402f" : "#244019"}>
                {isSyncFail ? "Times out!" : "200 OK Fast ✓"}
              </text>

              {/* Bottom-Mid: Exponential Backoff Scheduler */}
              {!isSyncFail && (
                <g opacity={hasBackoff ? 1 : 0.3}>
                  <rect
                    x="358"
                    y="184"
                    width="144"
                    height="62"
                    rx="12"
                    fill="#fff3d6"
                    stroke="#b7852b"
                    strokeWidth={idx === 3 ? "2.3" : "1.5"}
                  />
                  <text x="430" y="207" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#6b4910">
                    Retry Scheduler
                  </text>
                  <text x="430" y="225" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">
                    5s → 30s → 2m + Jitter
                  </text>
                </g>
              )}

              {/* Bottom-Right: Circuit Breaker & DLQ */}
              {!isSyncFail && (
                <g opacity={hasDlq ? 1 : 0.3}>
                  <rect
                    x="544"
                    y="184"
                    width="120"
                    height="62"
                    rx="12"
                    fill="#fce0dc"
                    stroke="#a8402f"
                    strokeWidth={idx === 5 ? "2.3" : "1.5"}
                  />
                  <text x="604" y="207" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">
                    CB + DLQ
                  </text>
                  <text x="604" y="225" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">
                    Isolate + Replay UI
                  </text>
                </g>
              )}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Queue &amp; Backoff</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Workers / 200 OK</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />HMAC Sign</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />CB &amp; DLQ</span>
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
 * 5. STEP 5 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Polling vs Webhooks",
    state: "Push beats pull",
    tone: "info" as const,
    title: "1/4 · Polling vs Webhooks",
    sub: "Stop 99% empty check-ins",
    points: [
      "Polling burns API quota & adds latency delay",
      "Webhooks push instantly only when state changes",
      "Keep a Pull API as backup for missed DLQ syncs",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Polling every second wastes ~99% of requests returning 'no new data'. Webhooks push real-time events only when state changes — and great platforms (like Stripe) still offer a GET /events API so partners can reconcile after long outages.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · At-Least-Once Dedup",
    state: "Idempotent receiver",
    tone: "ok" as const,
    title: "2/4 · At-Least-Once & Dedup",
    sub: "Network ACKs can be lost",
    points: [
      "Exactly-once over public HTTP is impossible",
      "Attach immutable event_id to every webhook",
      "Partner enforces UNIQUE(event_id) before action",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "If a partner processes order.paid but the network drops their 200 OK response, your worker MUST retry. Guarantee at-least-once delivery with a stable event_id, and instruct partners to deduplicate with a UNIQUE DB constraint so actions are idempotent.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Strict Timeout",
    state: "5–10s cap · Fast ACK",
    tone: "warn" as const,
    title: "3/4 · Strict Timeout Budget",
    sub: "Protect your worker pool",
    points: [
      "Enforce 2s connect + 5–10s response timeout",
      "Partner returns 200 OK first, processes in queue",
      "Never follow 3xx redirects blindly (latency + SSRF)",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Never wait 60 seconds for a partner to generate a PDF inside their webhook handler. Enforce a strict 5–10s HTTP timeout, require partners to return 2xx immediately and process asynchronously, and disable auto-redirects.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · SSRF Defense",
    state: "Block internal IPs",
    tone: "bad" as const,
    title: "4/4 · SSRF Defense",
    sub: "Partners control target URLs!",
    points: [
      "Attacker registers http://169.254.169.254/meta",
      "Route all POSTs through an isolated egress proxy",
      "Resolve DNS & block RFC1918 / loopback / link-local",
    ],
    fill: "#fce0dc",
    stroke: "#a8402f",
    note: "Because users supply arbitrary webhook URLs, your delivery workers are a prime target for SSRF (Server-Side Request Forgery). Route egress through a dedicated proxy in an isolated VPC, enforce HTTPS, and validate resolved IPs against private CIDRs before connecting!",
    anchor: { x: 505, y: 256 },
  },
];

export function WebhookTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 follow-up trade-offs senior interviewers love: Polling vs Webhooks, At-Least-Once Idempotent Dedup, Strict Timeout Budgets, and SSRF (Server-Side Request Forgery) Defense.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Webhook Delivery Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "bad"}>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Polling vs Webhooks, At-Least-Once Dedup, Strict Timeout, and SSRF Defense">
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
 * 6. STEP 6 — CHOOSE THE RIGHT WEBHOOK PATTERN (moments: 4)
 * ========================================================================== */

const WEBHOOK_CHOOSE_CASES = [
  {
    id: "payment",
    title: "1 · Payment Callback",
    signal: "Stripe-style checkout confirmation — zero lost events, zero double-charges",
    winner: "hmac" as const,
    winnerTone: "db" as const,
    winnerLabel: "HMAC + Idempotency",
    winnerTools: "Outbox · HMAC-SHA256 · UNIQUE(event_id)",
    why: "Financial callbacks cannot tolerate forgery or duplicate fulfillment. Pair a Transactional Outbox with HMAC-SHA256 signatures, 5-minute replay protection, 24h exponential retries, and a UNIQUE(event_id) dedup table.",
    switchLater: "Add dual-secret key rotation and signed webhook receipts when onboarding enterprise banks.",
    hmacNote: "Winner! Tamper-proof + safe against retries",
    queueNote: "Good delivery, but missing financial auth",
    cbNote: "Add circuit breaker on top for flaky merchants",
  },
  {
    id: "github",
    title: "2 · GitHub Push CI",
    signal: "Trigger CI (Continuous Integration) builds instantly on every git push",
    winner: "queue" as const,
    winnerTone: "server" as const,
    winnerLabel: "Fast Queue + Fan-Out",
    winnerTools: "Kafka Fan-Out · 5s Timeout · Replay UI",
    why: "One git push fans out to CI runners, Slack bots, and deploy previews. Async fan-out workers deliver in under 1 second with a strict 5s timeout so CI servers ACK immediately and run builds offline.",
    switchLater: "Add per-repo rate limits and payload truncation if monorepos emit thousands of commits per minute.",
    hmacNote: "Always sign X-Hub-Signature-256 too",
    queueNote: "Winner! Sub-second fan-out + replay button",
    cbNote: "Only needed if partner CI stays offline for hours",
  },
  {
    id: "saas",
    title: "3 · High-Volume SaaS",
    signal: "Multi-tenant platform pushing 10M+ daily events to 50,000 customer URLs",
    winner: "cb" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Tenant Bulkheads + CB",
    winnerTools: "Fair Queues · Per-Host Cap · SSRF Proxy",
    why: "At 50,000 tenants, noisy neighbors and slow endpoints are guaranteed. Combine per-tenant fair queuing, per-endpoint concurrency caps, Circuit Breakers, and an isolated SSRF egress proxy.",
    switchLater: "Offer batch webhook delivery (array of 50 events per POST) for enterprise tenants with extreme throughput.",
    hmacNote: "Baseline security for every tenant",
    queueNote: "Single shared queue gets clogged by 1 slow tenant",
    cbNote: "Winner! Isolates noisy & dead tenants cleanly",
  },
  {
    id: "flaky",
    title: "4 · Flaky Partner App",
    signal: "Legacy partner server goes down for 2 hours every night for maintenance",
    winner: "cb" as const,
    winnerTone: "bad" as const,
    winnerLabel: "Backoff + CB + DLQ",
    winnerTools: "24h Backoff · Auto-Disable · DLQ Replay",
    why: "Exponential backoff with jitter bridges short blips, while a Circuit Breaker stops wasting worker threads during 2-hour outages. Park failed events in a DLQ (Dead Letter Queue) so the partner clicks Replay when back online.",
    switchLater: "Auto-pause endpoints after 72 hours of consecutive failures and email the partner admin automatically.",
    hmacNote: "Signature still required when replaying DLQ",
    queueNote: "Immediate retries cause a 5× retry storm",
    cbNote: "Winner! Bridges downtime + one-click replay",
  },
] as const;

export function WebhookChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), WEBHOOK_CHOOSE_CASES.length - 1);
  const c = WEBHOOK_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "hmac",
      label: "HMAC-SHA256 + Outbox + Dedup",
      icon: "/icons/whk/webhook-lock.jpg",
      y: 18,
      note: c.hmacNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "hmac",
    },
    {
      key: "queue",
      label: "Async Fan-Out Queue + 5s Timeout",
      icon: "/icons/whk/webhook-hook.jpg",
      y: 74,
      note: c.queueNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "queue",
    },
    {
      key: "cb",
      label: "Tenant Bulkhead + Circuit Breaker + DLQ",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.cbNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "cb",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Webhook scenarios — Payment Callbacks, GitHub CI, High-Volume SaaS, and Flaky Partner Apps — to the winning delivery and isolation pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {WEBHOOK_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning webhook pattern comparison for ${c.title}`}>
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
 * 7. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Webhook Engine Hub: Start with sizing (10M events/day, 3× fan-out → 1,800 peak POSTs/s, 9 TB 90-day logs), then walk the 3 branches — Async Queue & Exponential Retry, HMAC Signing & Idempotent Dedup, and Tenant Isolation (Timeouts, Circuit Breaker, DLQ, SSRF).",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Partner Down",
    say: "Point at Branch 1 (Async Queue & Retry): Never call webhooks synchronously inside your API. Publish via a Transactional Outbox to Kafka/SQS, retry 5xx/timeouts with exponential backoff + jitter (5s → 30s → 2m → 1h up to 24h), and park exhausted events in a DLQ (Dead Letter Queue) with a Replay UI.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Duplicate Event",
    say: "Point at Branch 2 (HMAC & Idempotency): Exactly-once delivery over public HTTP is impossible when ACKs drop, so we guarantee at-least-once delivery with an immutable event_id. Partners enforce a UNIQUE(event_id) check before processing so retries never double-charge.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Fake Request",
    say: "Point above Branch 2 wire: Sign (timestamp + raw body) with a per-endpoint secret using HMAC-SHA256 in X-Webhook-Signature. Partners verify the signature in constant time and reject timestamps older than 5 minutes to block both forgery and replay attacks.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Slow Endpoint",
    say: "Point at Branch 3 (Isolation, CB & SSRF): Enforce a strict 5s–10s HTTP timeout, cap max concurrent requests per partner host, open a per-endpoint Circuit Breaker when a host stalls so it cannot starve healthy tenants, and route all egress through an SSRF-blocking proxy.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · What happens if a partner's server is down for 2 hours?",
    a: "Events sit safely in the durable queue, retry with exponential backoff + jitter up to 24h, open a per-host circuit breaker, and land in a replayable DLQ.",
  },
  {
    tab: 2,
    q: "Q2 · How do you prevent duplicate webhooks from double-charging?",
    a: "Attach an immutable event_id to every delivery; partners store UNIQUE(event_id) in their DB/Redis so retried webhooks are idempotent no-ops.",
  },
  {
    tab: 3,
    q: "Q3 · How does a partner know a webhook is really from you?",
    a: "Sign (timestamp + raw payload) with a shared secret via HMAC-SHA256 in X-Webhook-Signature, verified in constant time with a 5-minute replay window.",
  },
  {
    tab: 4,
    q: "Q4 · How do you stop 1 slow partner from freezing all other webhooks?",
    a: "Enforce strict 5s timeouts, per-partner concurrency limits, fair queues, and a Circuit Breaker — plus an isolated egress proxy to block SSRF.",
  },
] as const;

const PITCH_30S =
  "A Webhook Delivery System handles roughly 10M events/day (~600/s peak), expanding via 3× subscription fan-out to ~1,800 outbound HTTP (Hypertext Transfer Protocol) POSTs/sec and ~9 TB (Terabytes) of 90-day delivery logs. To keep core APIs fast, producers write via a Transactional Outbox to a durable queue (Kafka or SQS), and stateless Delivery Workers fan out signed POST requests with strict 5s timeouts. For reliability, failed deliveries retry with exponential backoff plus random jitter up to 24 hours before moving to a replayable DLQ (Dead Letter Queue), while per-endpoint concurrency caps and Circuit Breakers stop one slow or dead partner from starving healthy tenants. For security, every request carries an HMAC-SHA256 signature with a 5-minute timestamp window, an immutable event_id for idempotent partner deduplication, and routes through an isolated egress proxy that blocks SSRF (Server-Side Request Forgery) against internal IPs.";

const MEMORY_PILLS = [
  "10M Events/day · 3× Fan-Out → 1,800 POST/s",
  "Transactional Outbox → Durable Queue",
  "Exponential Backoff + Jitter → DLQ Replay",
  "HMAC-SHA256 + 5m Timestamp = Anti-Spoof",
  "At-Least-Once + UNIQUE(event_id) = Idempotent",
  "5s Timeout + Per-Host CB + SSRF Egress Proxy",
];

export function WebhookInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showRetry = idx === 0 || idx === 1;
  const showSecurity = idx === 0 || idx === 2 || idx === 3;
  const showIsolation = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Webhook Delivery whiteboard: connect the Webhook Engine to Async Queue &amp; Retry, HMAC &amp; Idempotent Dedup, and Tenant Isolation (Timeouts, Circuit Breaker, SSRF).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Webhook Engine hub to Async Queue and Retry, HMAC and Idempotency, and Isolation Circuit Breaker and SSRF">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Webhook Engine Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/whk/webhook-hook.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Webhook Engine</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">1,800 POST/s · 9 TB</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showRetry ? "#b7852b" : "#d6cfc4"} strokeWidth={showRetry ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showSecurity ? "#244019" : "#d6cfc4"} strokeWidth={showSecurity ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showIsolation ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showIsolation ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showRetry && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showSecurity && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showIsolation && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Fake Request badge on Branch 2 wire */}
          {idx === 3 && (
            <g>
              <rect x="194" y="120" width="144" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">
                HMAC-SHA256 + 5m TS
              </text>
            </g>
          )}

          {/* Branch 1: Async Queue & Retry */}
          <g opacity={showRetry ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/whk/webhook-hook.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Async Queue &amp; Retry</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Outbox → Kafka · Backoff+Jitter · DLQ</text>
          </g>

          {/* Branch 2: HMAC & Idempotency */}
          <g opacity={showSecurity ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/whk/webhook-lock.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · HMAC &amp; Idempotency</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">SHA-256 Sign · Replay Cap · event_id</text>
          </g>

          {/* Branch 3: Isolation, CB & SSRF */}
          <g opacity={showIsolation ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Isolation, CB &amp; SSRF</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">5s Cap · Per-Host CB · Egress Proxy</text>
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
          <small>Step 1 · Size &amp; Decouple</small>
          <span>10M events/day × 3 fan-out = 1,800 POST/s; never send webhooks synchronously inside APIs.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Retry &amp; Verify</small>
          <span>Exponential backoff + jitter + DLQ for delivery; HMAC-SHA256 + event_id dedup for safety.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Isolate &amp; Defend</small>
          <span>5s timeouts, per-partner Circuit Breakers, and an SSRF-blocking egress proxy protect workers.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I decouple event producers with a Transactional Outbox and durable queue, deliver via workers with 5s timeouts, per-partner Circuit Breakers, and exponential backoff + jitter into a replayable DLQ, and secure every POST with HMAC-SHA256, event_id idempotency, and an SSRF egress proxy.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just fire an HTTP POST right inside the checkout handler, retry immediately in a loop if it fails, and trust any URL the customer types in.&rdquo;
        </div>
      </div>
    </div>
  );
}
