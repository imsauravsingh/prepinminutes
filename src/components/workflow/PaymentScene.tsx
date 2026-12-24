"use client";

/*
 * Bespoke white-stage visual scenes for Design a Payment Gateway:
 *   0. PaymentIntroScene     (pay-intro, moments: 4)        — End-user intro: Checkout + Double-Click Retry + Buyer's Bank Alert Phone
 *   1. PaymentPillarsScene   (pay-pillars, moments: 2)      — Safe Charge (Idempotency) vs Double-Entry Ledger (Audit) + At a glance + mini SVG
 *   2. PaymentSizingScene    (pay-sizing, moments: 6)       — Scope, 1M Tx/day, Peak QPS, Ledger Rows, Reconciliation, Idempotency TTL
 *   3. PaymentArchScene      (pay-architecture, moments: 6) — Naive Charge, Idempotency Key, PSP Router, Double-Entry Ledger, Async Webhook, Nightly Reconcile
 *   4. PaymentTradeoffsScene (pay-tradeoffs, moments: 4)    — Sync Auth vs Async Settle, Double-Entry vs Balance Col, 1 PSP vs Multi-PSP, Retry vs Duplicate
 *   5. PaymentChooseScene    (pay-choose, moments: 4)       — Card Checkout, Digital Wallet, Subscriptions, Marketplace Payouts
 *   6. PaymentInterviewScene (pay-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./PaymentScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A PAYMENT GATEWAY? (Dual-Device Tap Checkout ↔ Bank Ledger)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Click Pay", "3 · Double-Check Safe", "4 · Balanced Receipt"] as const;

const INTRO_ITEMS = [
  {
    short: "Jacket $50",
    name: "Jacket",
    price: 50,
    storeCut: "48.50",
    feeCut: "1.50",
    shop: "North Peak Goods",
    ticket: "ord_4812",
    ticketNum: "#4812",
  },
  {
    short: "Audio $100",
    name: "Headphones",
    price: 100,
    storeCut: "97.00",
    feeCut: "3.00",
    shop: "SoundWave Shop",
    ticket: "ord_5190",
    ticketNum: "#5190",
  },
  {
    short: "Coffee $20",
    name: "Coffee Box",
    price: 20,
    storeCut: "19.40",
    feeCut: "0.60",
    shop: "Roast & Brew",
    ticket: "ord_3372",
    ticketNum: "#3372",
  },
] as const;

export function PaymentIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [itemIdx, setItemIdx] = useState(0);
  const [override, setOverride] = useState<{ at: number; retries: number } | null>(null);

  const cur = override && override.at === step ? override : null;
  const retries = cur?.retries ?? (step >= 2 ? 1 : 0);

  const item = INTRO_ITEMS[itemIdx];
  const focusBank = step >= 2;

  const pickItem = (i: number) => {
    setItemIdx(i);
    setOverride(null);
  };

  const handlePayNow = () => {
    setOverride(null);
    onPick?.(1);
  };

  const handleRetryTap = () => {
    if (step < 2) {
      setOverride({ at: 2, retries: 1 });
      onPick?.(2);
    } else {
      setOverride({ at: step, retries: retries + 1 });
    }
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how <b>Stripe / Apple Pay</b> actually works across <b>two live screens</b> — your checkout phone with contactless card tap and the bank &amp; receipt ledger on the other end. Pick an item, tap <b>Pay</b>, or test <b>Double-Tap Retry</b> on shaky Wi-Fi!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user payment story steps">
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

        <div className={s.dualPhoneGrid}>
          {/* LEFT DEVICE: CHECKOUT PHONE + CARD TAP TERMINAL */}
          <div
            className={s.mobileDevice}
            data-focus={!focusBank}
            data-point-now={!focusBank ? "" : undefined}
            data-point-under={!focusBank ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step >= 2 ? 1 : step)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Checkout Pay</span>
                <span
                  className={s.rolePill}
                  data-tone={step === 0 ? "bad" : step === 1 ? "ping" : "online"}
                >
                  {step === 0
                    ? "Weak Wi-Fi"
                    : step === 1
                    ? `Ticket ${item.ticketNum}`
                    : step === 2
                    ? "1× Paid ✓"
                    : "Receipt ✓"}
                </span>
              </div>

              {/* ANIMATED CARD TAP TERMINAL SVG */}
              <svg
                className={s.payCanvas}
                viewBox="0 0 264 134"
                role="img"
                aria-label="Contactless card tap terminal showing payment card with animated contactless waves and checkout status"
              >
                <rect x="0" y="0" width="264" height="134" fill="#f6f2ea" />
                {/* Subtle desk pad */}
                <rect x="10" y="10" width="244" height="114" rx="14" fill="#fffdf9" stroke="#e4dacb" strokeWidth="1.2" />

                {/* Payment Card */}
                <g transform="translate(20, 26)">
                  <rect x="0" y="0" width="114" height="74" rx="11" fill="#1e3568" stroke="#2a2622" strokeWidth="1.6" />
                  <rect x="0" y="16" width="114" height="10" fill="#2c4986" opacity="0.55" />
                  {/* Golden EMV Chip */}
                  <rect x="12" y="24" width="18" height="14" rx="3" fill="#f6d47a" stroke="#6b4910" strokeWidth="0.9" />
                  <path d="M 12 31 L 30 31 M 21 24 L 21 38" stroke="#6b4910" strokeWidth="0.7" opacity="0.6" />
                  {/* Contactless NFC Waves */}
                  <g transform="translate(88, 22)" fill="none" stroke="#dfebf9" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M 0 6 A 6 6 0 0 1 0 14">
                      <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" begin="0s" repeatCount="indefinite" />
                    </path>
                    <path d="M 4 3 A 10 10 0 0 1 4 17">
                      <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" begin="0.22s" repeatCount="indefinite" />
                    </path>
                    <path d="M 8 0 A 14 14 0 0 1 8 20">
                      <animate attributeName="opacity" values="0.25;1;0.25" dur="1.4s" begin="0.44s" repeatCount="indefinite" />
                    </path>
                  </g>
                  <text x="12" y="54" fontSize="9.2" fontWeight="800" fill="#fff" fontFamily="ui-monospace, Menlo, monospace">
                    •••• 4242
                  </text>
                  <text x="12" y="65" fontSize="7.2" fontWeight="700" fill="#bfd3ed">
                    TAP TO PAY
                  </text>
                  <text x="102" y="65" textAnchor="end" fontSize="8.5" fontWeight="900" fill="#fff3d6">
                    ${item.price}
                  </text>
                </g>

                {/* Terminal Reader Pad (right side) */}
                <g transform="translate(150, 22)">
                  <rect
                    x="0"
                    y="0"
                    width="94"
                    height="82"
                    rx="12"
                    fill={step === 0 ? "#fce0dc" : step === 1 ? "#fff3d6" : "#e2f2d7"}
                    stroke={step === 0 ? "#a8402f" : step === 1 ? "#b7852b" : "#244019"}
                    strokeWidth="1.6"
                  />

                  {step === 0 && (
                    <>
                      {/* Shaky Wi-Fi warning pulse */}
                      <circle cx="47" cy="34" r="14" fill="rgba(168, 64, 47, 0.16)">
                        <animate attributeName="r" values="10;18;10" dur="1.4s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0.15;0.8" dur="1.4s" repeatCount="indefinite" />
                      </circle>
                      <circle cx="47" cy="34" r="11" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                      <text x="47" y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#a8402f">
                        ×2!
                      </text>
                      <text x="47" y="60" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#7c271b">
                        Spinner froze
                      </text>
                      <text x="47" y="72" textAnchor="middle" fontSize="7.6" fontWeight="700" fill="#a8402f">
                        Double-tap risk
                      </text>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      {/* Sealed Ticket Stamp */}
                      <circle cx="47" cy="33" r="14" fill="rgba(183, 133, 43, 0.2)">
                        <animate attributeName="r" values="11;18;11" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.75;0.1;0.75" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                      <rect x="27" y="21" width="40" height="24" rx="6" fill="#fff" stroke="#b7852b" strokeWidth="1.5" />
                      <text x="47" y="36" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#6b4910" fontFamily="ui-monospace, Menlo, monospace">
                        {item.ticketNum}
                      </text>
                      <text x="47" y="59" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#6b4910">
                        Sealed Ticket
                      </text>
                      <text x="47" y="71" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#825b16">
                        Card locked 🔒
                      </text>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      {/* Shield blocking duplicate retry */}
                      <circle cx="47" cy="33" r="14" fill="rgba(36, 64, 25, 0.16)">
                        <animate attributeName="r" values="10;18;10" dur="1.6s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.75;0.1;0.75" dur="1.6s" repeatCount="indefinite" />
                      </circle>
                      <circle cx="47" cy="33" r="11" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                      <text x="47" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#244019">
                        ✓
                      </text>
                      <text x="47" y="59" textAnchor="middle" fontSize="8.1" fontWeight="800" fill="#244019">
                        2nd Tap Safe
                      </text>
                      <text x="47" y="71" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2f5222">
                        Blocked: {retries}×
                      </text>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      {/* Verified Paid Receipt */}
                      <circle cx="47" cy="33" r="14" fill="rgba(36, 64, 25, 0.16)">
                        <animate attributeName="r" values="11;17;11" dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.7;0.15;0.7" dur="2s" repeatCount="indefinite" />
                      </circle>
                      <circle cx="47" cy="33" r="11" fill="#244019" />
                      <text x="47" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                        ✓
                      </text>
                      <text x="47" y="59" textAnchor="middle" fontSize="8.3" fontWeight="800" fill="#244019">
                        Paid ${item.price}.00
                      </text>
                      <text x="47" y="71" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2f5222">
                        Instant receipt
                      </text>
                    </>
                  )}
                </g>

                {/* Bottom subtle caption */}
                <text x="132" y="116" textAnchor="middle" fontSize="7.7" fontWeight="700" fill="#6f665c">
                  {item.shop} · Order {item.ticket}
                </text>
              </svg>

              {/* INTERACTIVE CHECKOUT BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                <div className={s.destChips} role="group" aria-label="Pick item to buy">
                  {INTRO_ITEMS.map((it, i) => (
                    <button
                      key={it.ticket}
                      type="button"
                      className={s.destChip}
                      aria-pressed={itemIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickItem(i);
                      }}
                    >
                      {it.short}
                    </button>
                  ))}
                </div>

                <div className={s.orderSummaryBar}>
                  <span>🛍 {item.name}</span>
                  <span style={{ color: "#1e3568" }}>${item.price}.00</span>
                </div>

                {step === 0 && (
                  <>
                    <div className={s.statusNotice} data-tone="bad">
                      <div className={s.noticeTitle}>
                        <span>⚠ Slow Wi-Fi double-tap trap</span>
                      </div>
                      <span className={s.noticeMeta}>
                        The spinner freezes, so you tap Pay twice — an unprotected checkout bills <b>${item.price * 2}.00</b>!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.payPrimaryBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePayNow();
                      }}
                    >
                      Tap Pay ${item.price}.00 Safely →
                    </button>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className={s.statusNotice} data-tone="warn">
                      <div className={s.noticeTitle}>
                        <span>🔒 Sealed as {item.ticket}</span>
                        <b>1× Sent</b>
                      </div>
                      <span className={s.noticeMeta}>
                        Card digits stay sealed in a one-time token stamped with unique Ticket <b>{item.ticketNum}</b>.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.payPrimaryBtn}
                      data-tone="warn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRetryTap();
                      }}
                    >
                      Simulate Double-Tap Retry! →
                    </button>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className={s.statusNotice} data-tone="ok">
                      <div className={s.noticeTitle}>
                        <span>✓ Paid Once (${item.price}.00)</span>
                        <b>{retries}× Blocked</b>
                      </div>
                      <span className={s.noticeMeta}>
                        Frantic repeat taps carry the same Ticket <b>{item.ticketNum}</b>, so your card is never billed twice.
                      </span>
                    </div>
                    <div className={s.splitBtnRow}>
                      <button
                        type="button"
                        className={s.retryTapBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRetryTap();
                        }}
                      >
                        Tap Retry Again! (+1)
                      </button>
                      <button
                        type="button"
                        className={s.nextStepMiniBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPick?.(3);
                        }}
                      >
                        Receipt →
                      </button>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className={s.statusNotice} data-tone="ok">
                      <div className={s.noticeTitle}>
                        <span>✓ Clean Green Receipt</span>
                        <b>${item.price}.00</b>
                      </div>
                      <span className={s.noticeMeta}>
                        Order <b>{item.ticket}</b> confirmed once with {item.shop}. Zero extra charges!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.payPrimaryBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOverride(null);
                        onPick?.(0);
                      }}
                    >
                      Try Another Purchase ↺
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE ENCRYPTED SIGNAL BRIDGE */}
          <div className={s.signalBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={step === 0 ? "pain" : step === 1 ? "ping" : "gps"}
            >
              {step === 0 ? "2× Risk" : step === 1 ? "Sealed →" : step === 2 ? "← Replay" : "Balanced"}
            </span>
            <svg width="52" height="30" viewBox="0 0 52 30">
              <path
                d="M 4 15 L 48 15"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {step === 0 && (
                <>
                  <circle r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="0s" path="M 4 15 L 48 15" />
                  </circle>
                  <circle r="3.6" fill="#a8402f" stroke="#2a2622" strokeWidth="1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" begin="0.45s" path="M 4 15 L 48 15" />
                  </circle>
                </>
              )}
              {step === 1 && (
                <g>
                  <circle r="6.5" fill="rgba(183, 133, 43, 0.25)">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 4 15 L 48 15" />
                  </circle>
                  <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 4 15 L 48 15" />
                  </circle>
                </g>
              )}
              {step === 2 && (
                <g>
                  <circle r="6.5" fill="rgba(36, 64, 25, 0.2)">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 48 15 L 4 15" />
                  </circle>
                  <circle r="3.8" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 48 15 L 4 15" />
                  </circle>
                </g>
              )}
              {step === 3 && (
                <g>
                  <circle r="6.5" fill="rgba(36, 64, 25, 0.2)">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 4 15 L 48 15" />
                  </circle>
                  <circle r="3.8" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 4 15 L 48 15" />
                  </circle>
                </g>
              )}
            </svg>
            <span className={s.signalLabel}>
              {step === 0 ? "No check" : step === 1 ? item.ticketNum : step === 2 ? `Same ${item.ticketNum}` : "$0.00 sum"}
            </span>
          </div>

          {/* RIGHT DEVICE: BANK ALERT & DOUBLE-ENTRY LEDGER RECEIPT */}
          <div
            className={s.mobileDevice}
            data-bank="true"
            data-focus={focusBank}
            data-point-now={focusBank ? "" : undefined}
            data-point-under={focusBank ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>Bank &amp; Ledger</span>
                <span
                  className={s.rolePill}
                  data-tone={step === 0 ? "bad" : step === 1 ? "ping" : "online"}
                >
                  {step === 0
                    ? "Unprotected"
                    : step === 1
                    ? "Ticket Check"
                    : step === 2
                    ? "Protected ✓"
                    : "Balanced ✓"}
                </span>
              </div>

              {/* ANIMATED BANK STATEMENT / DOUBLE-ENTRY LEDGER SVG */}
              <svg
                className={s.payCanvas}
                viewBox="0 0 264 134"
                role="img"
                aria-label="Bank alert and double-entry ledger showing duplicate charge protection and balanced rows summing to zero"
              >
                <rect x="0" y="0" width="264" height="134" fill="#eff4fa" />
                <rect x="10" y="10" width="244" height="114" rx="14" fill="#fff" stroke="#cddbeb" strokeWidth="1.3" />

                {step === 0 && (
                  <>
                    <text x="22" y="27" fontSize="8.5" fontWeight="800" fill="#7c271b">
                      BANK STATEMENT · NO DUPLICATE GUARD
                    </text>
                    {/* Charge 1 */}
                    <rect x="20" y="34" width="224" height="24" rx="7" fill="#fce0dc" stroke="#e09a8e" strokeWidth="1.2" />
                    <text x="30" y="49" fontSize="8.8" fontWeight="800" fill="#2a2622">
                      1 · {item.shop}
                    </text>
                    <text x="234" y="49" textAnchor="end" fontSize="9.5" fontWeight="900" fill="#a8402f" fontFamily="ui-monospace, Menlo, monospace">
                      -${item.price}.00
                    </text>
                    {/* Charge 2 (pulsing duplicate) */}
                    <rect x="20" y="63" width="224" height="24" rx="7" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5">
                      <animate attributeName="opacity" values="1;0.55;1" dur="1.2s" repeatCount="indefinite" />
                    </rect>
                    <text x="30" y="78" fontSize="8.8" fontWeight="800" fill="#7c271b">
                      2 · {item.shop} (Duplicate!)
                    </text>
                    <text x="234" y="78" textAnchor="end" fontSize="9.5" fontWeight="900" fill="#a8402f" fontFamily="ui-monospace, Menlo, monospace">
                      -${item.price}.00
                    </text>
                    {/* Total pain */}
                    <rect x="20" y="94" width="224" height="22" rx="7" fill="#a8402f" />
                    <text x="132" y="108" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#fff" fontFamily="ui-monospace, Menlo, monospace">
                      BILLED TWICE: ${item.price} × 2 = ${item.price * 2}.00!
                    </text>
                  </>
                )}

                {step === 1 && (
                  <>
                    <text x="22" y="27" fontSize="8.5" fontWeight="800" fill="#6b4910">
                      GATEWAY TICKET CHECK · NEW ORDER
                    </text>
                    <rect x="20" y="36" width="224" height="32" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                    <text x="30" y="50" fontSize="8.8" fontWeight="800" fill="#6b4910">
                      Stamped Ticket: {item.ticket}
                    </text>
                    <text x="30" y="62" fontSize="7.8" fontWeight="700" fill="#4f473f">
                      First time seen → safe to charge once
                    </text>
                    <circle cx="228" cy="52" r="7" fill="#b7852b">
                      <animate attributeName="opacity" values="1;0.35;1" dur="1.2s" repeatCount="indefinite" />
                    </circle>
                    <text x="228" y="55" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">
                      1
                    </text>

                    <rect x="20" y="76" width="224" height="36" rx="9" fill="#dfebf9" stroke="#9bbbe8" strokeWidth="1.3" />
                    <text x="30" y="91" fontSize="8.6" fontWeight="800" fill="#1e3568">
                      Bank Check · Card •••• 4242
                    </text>
                    <text x="30" y="104" fontSize="8" fontWeight="700" fill="#4f473f">
                      Reserving ${item.price}.00 for {item.shop}…
                    </text>
                  </>
                )}

                {step === 2 && (
                  <>
                    <text x="22" y="27" fontSize="8.5" fontWeight="800" fill="#244019">
                      DUPLICATE SHIELD · TICKET {item.ticketNum}
                    </text>
                    {/* Original charge */}
                    <rect x="20" y="34" width="224" height="28" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                    <text x="30" y="51" fontSize="8.8" fontWeight="800" fill="#244019">
                      ✓ {item.ticket} · Paid Once
                    </text>
                    <text x="234" y="51" textAnchor="end" fontSize="9.5" fontWeight="900" fill="#244019" fontFamily="ui-monospace, Menlo, monospace">
                      -${item.price}.00
                    </text>
                    {/* Blocked retry */}
                    <rect x="20" y="67" width="224" height="26" rx="8" fill="#faf7f2" stroke="#9ec57f" strokeWidth="1.3" strokeDasharray="4 3" />
                    <text x="30" y="83" fontSize="8.4" fontWeight="700" fill="#5b534a">
                      Retry #{retries} ({item.ticketNum}) → Replayed!
                    </text>
                    <text x="234" y="83" textAnchor="end" fontSize="8.8" fontWeight="900" fill="#244019" fontFamily="ui-monospace, Menlo, monospace">
                      $0.00
                    </text>
                    {/* Footer */}
                    <rect x="20" y="98" width="224" height="19" rx="6" fill="#244019" />
                    <text x="132" y="110.5" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#fff">
                      ✓ SAME TICKET → ZERO DOUBLE CHARGE
                    </text>
                  </>
                )}

                {step === 3 && (
                  <>
                    <text x="22" y="25" fontSize="8.2" fontWeight="800" fill="#244019">
                      DOUBLE-ENTRY RECEIPT · {item.ticket}
                    </text>
                    {/* Row 1: Buyer Debit */}
                    <rect x="20" y="31" width="224" height="20" rx="6" fill="#fce0dc" stroke="#e09a8e" strokeWidth="1.1" />
                    <text x="29" y="44" fontSize="8.4" fontWeight="800" fill="#7c271b">
                      Buyer (You)
                    </text>
                    <text x="235" y="44" textAnchor="end" fontSize="9" fontWeight="900" fill="#7c271b" fontFamily="ui-monospace, Menlo, monospace">
                      -${item.price}.00
                    </text>
                    {/* Row 2: Store Credit (lights up green) */}
                    <rect x="20" y="54" width="224" height="20" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2">
                      <animate attributeName="fill" values="#e2f2d7;#cde8ba;#e2f2d7" dur="2.2s" begin="0s" repeatCount="indefinite" />
                    </rect>
                    <text x="29" y="67" fontSize="8.4" fontWeight="800" fill="#244019">
                      Store ({item.shop})
                    </text>
                    <text x="235" y="67" textAnchor="end" fontSize="9" fontWeight="900" fill="#244019" fontFamily="ui-monospace, Menlo, monospace">
                      +${item.storeCut}
                    </text>
                    {/* Row 3: Platform Fee (lights up green) */}
                    <rect x="20" y="77" width="224" height="20" rx="6" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2">
                      <animate attributeName="fill" values="#e2f2d7;#cde8ba;#e2f2d7" dur="2.2s" begin="0.4s" repeatCount="indefinite" />
                    </rect>
                    <text x="29" y="90" fontSize="8.4" fontWeight="800" fill="#244019">
                      Platform Fee (3%)
                    </text>
                    <text x="235" y="90" textAnchor="end" fontSize="9" fontWeight="900" fill="#244019" fontFamily="ui-monospace, Menlo, monospace">
                      +${item.feeCut}
                    </text>
                    {/* Sum = $0.00 */}
                    <rect x="20" y="100" width="224" height="18" rx="6" fill="#244019" />
                    <text x="132" y="112" textAnchor="middle" fontSize="8.4" fontWeight="900" fill="#fff" fontFamily="ui-monospace, Menlo, monospace">
                      BALANCE CHECK: SUM = $0.00 ✓
                    </text>
                  </>
                )}
              </svg>

              {/* BANK & LEDGER BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                {step === 0 && (
                  <div className={s.statusNotice} data-tone="bad">
                    <div className={s.noticeTitle}>
                      <span>⚠ Billed Twice!</span>
                      <b>${item.price * 2}.00</b>
                    </div>
                    <span className={s.noticeMeta}>
                      Without a ticket number, the bank treats both taps as two separate orders and charges <b>${item.price}.00 × 2</b>.
                    </span>
                  </div>
                )}

                {step === 1 && (
                  <div className={s.statusNotice} data-tone="warn">
                    <div className={s.noticeTitle}>
                      <span>Ticket {item.ticketNum} Logged</span>
                      <b>${item.price}.00</b>
                    </div>
                    <span className={s.noticeMeta}>
                      The gateway saves <b>{item.ticket}</b> before billing your card so any retry later is recognized instantly.
                    </span>
                  </div>
                )}

                {step === 2 && (
                  <div className={s.statusNotice} data-tone="ok">
                    <div className={s.noticeTitle}>
                      <span>✓ 1 Charge Only</span>
                      <b>${item.price}.00</b>
                    </div>
                    <span className={s.noticeMeta}>
                      Matched Ticket <b>{item.ticketNum}</b> — {retries} extra tap{retries > 1 ? "s" : ""} ignored. Original confirmation sent back!
                    </span>
                  </div>
                )}

                {step === 3 && (
                  <>
                    <div className={s.statusNotice} data-tone="ok">
                      <div className={s.noticeTitle}>
                        <span>✓ Every Cent Accounted For</span>
                        <b>$0.00 drift</b>
                      </div>
                      <span className={s.noticeMeta}>
                        Every dollar leaving your pocket lands cleanly in the store &amp; fee rows — nothing vanishes!
                      </span>
                    </div>
                    <div className={s.ledgerTripleRow}>
                      <span className={s.ledgerPillDebit}>-${item.price} You</span>
                      <span className={s.ledgerPillCredit}>+${item.storeCut} Store</span>
                      <span className={s.ledgerPillFee}>+${item.feeCut} Fee</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Zero double charges</span>
              <span className={s.introBenefitPill}>Instant receipts</span>
              <span className={s.introBenefitPill}>Safe card handling</span>
              <span className={s.introBenefitPill}>Balanced books</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Stripe</span>
              <span className={s.introAppPill}>PayPal</span>
              <span className={s.introAppPill}>Apple Pay</span>
              <span className={s.introAppPill}>Razorpay</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the everyday checkout story! Ready to see how engineers guarantee zero lost pennies?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: SAFE CHARGE vs DOUBLE-ENTRY LEDGER (moments: 2)
 * ========================================================================== */

const PAYMENT_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Safe Charge (Idempotency)",
    icon: "/icons/payment/card-shield.jpg",
    badge: "POST /payments",
    meta: "Guarantee a flaky network retry never charges the buyer's card twice using a unique Idempotency-Key",
    heading: "Safe Charge (Idempotency) — At a glance",
    tag: "Exactly-Once Money Move",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a numbered coat-check claim ticket: if you ask twice with ticket #8421, the clerk hands back the same receipt instead of charging you a second fee.",
      },
      {
        label: "What happens",
        text: "Client sends HTTP (Hypertext Transfer Protocol) POST /payments with header Idempotency-Key: ord_8421. Server locks that key in a UNIQUE database column before calling the PSP (Payment Service Provider).",
      },
      {
        label: "Duplicate retry rule",
        text: "If the buyer clicks Pay twice or the mobile app retries after a 5-second timeout, the gateway finds ord_8421 already stored and returns the exact saved response.",
      },
      {
        label: "Card security (PCI-DSS)",
        text: "Browser tokenizes the card directly with the PSP vault so raw card numbers never touch your app servers, minimizing PCI-DSS (Payment Card Industry Data Security Standard) scope.",
      },
    ],
    pro: "Turns unreliable networks and impatient double-clicks into 100% safe, repeatable API (Application Programming Interface) calls.",
    con: "If the PSP times out mid-flight, you still do not know if the bank approved it until an async webhook or status poll confirms the final state.",
  },
  {
    id: "server" as const,
    title: "2 · Double-Entry Ledger (Audit)",
    icon: "/icons/payment/double-ledger.jpg",
    badge: "DEBIT = CREDIT",
    meta: "Record every penny as immutable append-only Debit and Credit rows that always sum to $0.00",
    heading: "Double-Entry Ledger (Audit) — At a glance",
    tag: "Append-Only · Zero Drift",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like an accountant's ink notebook: you never erase or overwrite a line with white-out — to refund $49, you append a brand-new reversing entry.",
      },
      {
        label: "What happens",
        text: "Inside one ACID (Atomicity, Consistency, Isolation, Durability) database transaction, the ledger appends two rows: Debit Buyer -$49.00 and Credit Merchant +$49.00.",
      },
      {
        label: "Built-in math check",
        text: "Because every debit has a matching credit, the sum of all ledger rows across the entire system MUST equal $0.00 at any instant — any bug is caught immediately.",
      },
      {
        label: "Audit & disputes",
        text: "Bank regulators, tax audits, and chargeback disputes can replay the exact timeline of every cent from checkout to refund to merchant payout.",
      },
    ],
    pro: "Eliminates lost updates, race conditions on a single balance column, and mystery missing money during audits.",
    con: "Generates 2–4× more database rows per payment and requires nightly reconciliation against external bank settlement files.",
  },
] as const;

export function PaymentPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PAYMENT_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = PAYMENT_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Build a Payment Gateway on two non-negotiable pillars: <b>Safe Charge (Idempotency)</b> so retries never double-bill, and an <b>Append-Only Double-Entry Ledger</b> so every penny is auditable and sums to $0.00.
        </span>
      </div>

      <div className={s.grid2}>
        {PAYMENT_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Idempotent payment flow: POST /payments with Idempotency-Key locks key in database, calls PSP once, and returns 200 OK even on retries">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 362 59 L 418 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 548 59 L 584 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 362 59 L 418 59" />
              </circle>

              {/* Checkout Request */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">POST /payments</text>
              <text x="83" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Key: ord_8421</text>
              <text x="83" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Retry-safe header</text>

              {/* Idempotency Lock */}
              <rect x="210" y="18" width="152" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="286" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Idempotency Lock</text>
              <text x="286" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">UNIQUE(key) in DB</text>
              <text x="286" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Duplicate → Return saved</text>

              {/* External PSP */}
              <rect x="418" y="22" width="130" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="483" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">PSP / Bank</text>
              <text x="483" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Stripe / Adyen</text>
              <text x="483" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Authorize $49</text>

              {/* Result */}
              <rect x="584" y="26" width="84" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">200 OK</text>
              <text x="626" y="71" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">1 Charge ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Double-entry ledger flow: one atomic transaction appends Debit Buyer minus 49 dollars and Credit Merchant plus 49 dollars so total balance drift is zero">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#a8402f" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#244019" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 358 76 L 414 86" />
              </circle>

              {/* Captured Payment */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Payment Tx</text>
              <text x="83" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">tx_8421 · $49.00</text>
              <text x="83" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">ACID Commit</text>

              {/* Ledger Service */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="284" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Ledger Engine</text>
              <text x="284" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Append-only rows</text>
              <text x="284" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Sum = $0.00 ✓</text>

              {/* Debit Row */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.4" fontWeight="800" fill="#7c271b">Row 1 · DEBIT Buyer Account</text>
              <text x="428" y="45" fontSize="9.2" fontWeight="800" fill="#a8402f">-$49.00 · immutable · tx_8421</text>

              {/* Credit Row */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="428" y="83" fontSize="10.4" fontWeight="800" fill="#244019">Row 2 · CREDIT Merchant Account</text>
              <text x="428" y="98" fontSize="9.2" fontWeight="800" fill="#244019">+$49.00 · immutable · tx_8421</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING & LEDGER MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Zero-Error SLOs",
    tone: "info" as const,
    note: "Start a Payment Gateway interview with strict financial SLOs (Service Level Objectives): Zero double-charges, 100% balanced double-entry ledger, PCI-DSS (Payment Card Industry Data Security Standard) card tokenization, 99.99% availability, and strong ACID (Atomicity, Consistency, Isolation, Durability) consistency.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1M Tx/day",
    state: "~12 TPS Average",
    tone: "ok" as const,
    note: "1,000,000 payments per day ÷ 86,400 seconds ≈ ~12 TPS (Transactions Per Second) average. Unlike social feeds (100K QPS), payment volume is modest — the real engineering challenge is correctness, idempotency, and auditability under failures!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Peak QPS",
    state: "10× Burst (~120 TPS)",
    tone: "warn" as const,
    note: "Flash sales, Black Friday, or concert ticket drops cause 10×–20× traffic spikes: ~120–250 TPS (Transactions Per Second) peak. Size database connection pools, PSP (Payment Service Provider) rate limits, and async webhook workers for peak burst, not daily average.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Ledger Rows",
    state: "~1B Rows/yr · 500 GB",
    tone: "db" as const,
    note: "Each payment appends 2–4 immutable double-entry ledger rows (Buyer Debit, Merchant Credit, Platform Fee, Tax). At 1M Tx/day × ~3 rows × 365 days ≈ ~1.1 billion rows/year (~500 GB/yr, ~2.5 TB over 5 years) — partition by month for fast queries and 7-year compliance retention.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Reconciliation",
    state: "T+1 Nightly Match",
    tone: "cache" as const,
    note: "Banks and PSPs (Payment Service Providers) send T+1 settlement files every night. Our Reconciliation Engine diffs all 1M daily ledger transactions against bank settlement totals to catch missing webhooks, fee mismatches, or silent chargebacks before merchant payouts run.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Idempotency TTL",
    state: "24–72 hr (~1.5 GB)",
    tone: "ok" as const,
    note: "Store Idempotency-Key records for 24–72 hours so offline mobile retries never double-charge. 3 days × 1M keys × ~500 bytes ≈ ~1.5 GB (Gigabytes) — tiny enough to stay blazing fast in a primary SQL (Structured Query Language) index or Redis + DB backing store!",
    anchor: { x: 340, y: 254 },
  },
];

export function PaymentSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Do the 60-second payment math: 1M Tx/day (~12 TPS average, ~120 TPS flash-sale peak), ~1B append-only ledger rows/year (~500 GB/yr), nightly T+1 bank reconciliation, and a ~1.5 GB Idempotency-Key store with 24–72 hr TTL (Time To Live).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Payment Capacity Sizing &amp; Ledger Retention Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Payment gateway capacity sizing bars, ledger row growth, reconciliation check, and idempotency key TTL sizing">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Pay-In (Charge)", d: "Authorize & capture buyer cards/wallets" },
                    { t: "2. Pay-Out (Settle)", d: "Transfer net balance to merchants (T+1)" },
                    { t: "3. Refunds & Voids", d: "Append reversing ledger entries safely" },
                    { t: "4. Audit Ledger", d: "Immutable Debit/Credit history per penny" },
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
                    { t: "Exactly-Once Charge", d: "Idempotency-Key blocks duplicate billing" },
                    { t: "ACID Strong Consistency", d: "No eventual consistency for money balances" },
                    { t: "99.99% Availability", d: "Multi-PSP failover if one bank lags" },
                    { t: "PCI-DSS Security", d: "Vault card tokens — never store raw PAN" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1M TX/DAY */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Daily Volume: 1,000,000 Payments/Day ≈ ~12 TPS Average</text>

                  <rect x="40" y="64" width="180" height="62" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="130" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1e3568">1,000,000</text>
                  <text x="130" y="108" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Payments per day</text>

                  <text x="240" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">÷</text>

                  <rect x="260" y="64" width="160" height="62" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#6b4910">86,400 s</text>
                  <text x="340" y="108" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#4f473f">Seconds in 24 hours</text>

                  <text x="440" y="100" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">≈</text>

                  <rect x="460" y="64" width="180" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#244019">~12 TPS ✓</text>
                  <text x="550" y="108" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">Steady-state writes/sec</text>

                  <rect x="40" y="148" width="600" height="80" rx="13" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.5" />
                  <text x="58" y="174" fontSize="11" fontWeight="800" fill="#2a2622">Why Interviews Focus on Correctness Over Raw QPS Here:</text>
                  <text x="58" y="195" fontSize="9.6" fontWeight="700" fill="#4f473f">• A single PostgreSQL primary easily handles 12–250 ACID TPS — you do NOT need premature sharding on Day 1.</text>
                  <text x="58" y="214" fontSize="9.6" fontWeight="700" fill="#244019">• Spend your architecture budget on Idempotency, Double-Entry Integrity, and External PSP Failure Handling!</text>
                </>
              )}

              {/* STEP 3: PEAK QPS */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Peak Flash-Sale Traffic: Plan for 10×–20× Burst Headroom</text>

                  <text x="40" y="86" fontSize="10.8" fontWeight="800" fill="#1e3568">Average Load</text>
                  <rect x="180" y="68" width="460" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="180" y="68" width="46" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="236" y="86" fontSize="10.2" fontWeight="800" fill="#1e3568">~12 TPS (normal weekday checkout)</text>

                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#6b4910">10× Flash Sale</text>
                  <rect x="180" y="118" width="460" height="28" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="410" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">
                    ~120–250 TPS Peak (Black Friday / Ticket Drop)
                  </text>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 190 132 L 628 132" />
                  </circle>

                  <rect x="40" y="168" width="290" height="62" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="56" y="191" fontSize="10.6" fontWeight="800" fill="#7c271b">External PSP Bottleneck</text>
                  <text x="56" y="211" fontSize="9.2" fontWeight="700" fill="#4f473f">Bank APIs take ~300–800 ms → keep pools non-blocking</text>

                  <rect x="350" y="168" width="290" height="62" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="191" fontSize="10.6" fontWeight="800" fill="#244019">Multi-PSP Burst Shield</text>
                  <text x="366" y="211" fontSize="9.2" fontWeight="700" fill="#4f473f">Split peak load across Stripe + Adyen + async queues</text>
                </>
              )}

              {/* STEP 4: LEDGER ROWS */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Append-Only Ledger Storage: ~1.1 Billion Rows/Yr (~500 GB/Yr)</text>

                  <rect x="40" y="62" width="170" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="125" y="86" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">365M Tx/yr</text>
                  <text x="125" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">1M/day × 365 days</text>

                  <text x="230" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="250" y="62" width="170" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="335" y="86" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">3 Rows · 500 B</text>
                  <text x="335" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Debit + Credit + Fee</text>

                  <text x="440" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">≈</text>

                  <rect x="460" y="62" width="180" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="86" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#4f3285">~500 GB/yr</text>
                  <text x="550" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f3285">~2.5 TB in 5 yrs ✓</text>

                  <text x="40" y="152" fontSize="10.4" fontWeight="800" fill="#2a2622">Time-Partitioned Ledger Tables (keeps hot month index in RAM + 7-yr compliance):</text>
                  {["Current Month (Hot SSD)", "Months 2–12 (Warm DB)", "Years 2–7 (Cold Archive)"].map((label, si) => (
                    <g key={label}>
                      <rect x={40 + si * 206} y="166" width="190" height="64" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                      <text x={135 + si * 206} y="193" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">{label}</text>
                      <rect x={56 + si * 206} y="204" width="158" height="14" rx="7" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                      <rect x={56 + si * 206} y="204" width={si === 0 ? 140 : si === 1 ? 105 : 70} height="14" rx="7" fill="#c5afe8" />
                    </g>
                  ))}
                </>
              )}

              {/* STEP 5: RECONCILIATION */}
              {idx === 4 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 222 106 L 266 106" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 414 106 L 458 106" stroke="#7b2541" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 222 106 L 266 106" />
                  </circle>
                  <circle r="4" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 458 106 L 414 106" />
                  </circle>

                  <rect x="20" y="34" width="202" height="144" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="121" y="64" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">Internal Ledger</text>
                  <text x="121" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">1,000,000 Tx rows</text>
                  <rect x="38" y="102" width="166" height="56" rx="10" fill="#fff" stroke="#c5afe8" strokeWidth="1.3" />
                  <text x="121" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Daily Total:</text>
                  <text x="121" y="144" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4f3285">$48,210,490.00</text>

                  <rect x="266" y="42" width="148" height="128" rx="15" fill="#fde9ef" stroke="#7b2541" strokeWidth="2" />
                  <text x="340" y="76" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#7b2541">T+1 Diff Job</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#2a2622">3-Way Match</text>
                  <rect x="282" y="110" width="116" height="40" rx="9" fill="#fff" stroke="#7b2541" strokeWidth="1.3" />
                  <text x="340" y="128" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Diff = $0.00 ✓</text>
                  <text x="340" y="142" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7b2541">Mismatch → Alert!</text>

                  <rect x="458" y="34" width="202" height="144" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="559" y="64" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Bank / PSP File</text>
                  <text x="559" y="84" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Nightly S3 / SFTP CSV</text>
                  <rect x="476" y="102" width="166" height="56" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="559" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">Settled Cash:</text>
                  <text x="559" y="144" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1e3568">$48,210,490.00</text>

                  <rect x="70" y="198" width="540" height="44" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Golden Rule: Never release merchant payouts until T+1 reconciliation confirms zero drift!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">
                    Catches dropped webhooks, partial captures, and bank fee discrepancies automatically
                  </text>
                </>
              )}

              {/* STEP 6: IDEMPOTENCY TTL */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Idempotency-Key Store Sizing: Only ~1.5 GB for 72 Hours!</text>

                  <rect x="40" y="64" width="286" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="56" y="88" fontSize="10.8" fontWeight="800" fill="#244019">72-Hour Retention Window</text>
                  <text x="56" y="107" fontSize="9.4" fontWeight="700" fill="#4f473f">3M keys × ~500 B (key + status + payload)</text>
                  <text x="56" y="125" fontSize="9.6" fontWeight="800" fill="#244019">= ~1.5 GB → fits completely in RAM/SSD ✓</text>

                  <rect x="354" y="64" width="286" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="370" y="88" fontSize="10.8" fontWeight="800" fill="#6b4910">Key State Machine</text>
                  <text x="370" y="107" fontSize="9.4" fontWeight="700" fill="#4f473f">IN_PROGRESS → return 409 Conflict / wait</text>
                  <text x="370" y="125" fontSize="9.4" fontWeight="700" fill="#6b4910">COMPLETED → replay exact 200 OK JSON</text>

                  <rect x="40" y="156" width="600" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="58" y="180" fontSize="10.8" fontWeight="800" fill="#1e3568">Why 24–72 Hours (and Not 5 Minutes)?</text>
                  <text x="58" y="200" fontSize="9.4" fontWeight="700" fill="#4f473f">• Users on flights or subways may reopen a checkout tab hours later; background job queues retry over 24 hrs.</text>
                  <text x="58" y="218" fontSize="9.4" fontWeight="700" fill="#1e3568">• After 72 hrs TTL (Time To Live), archive or expire keys — keeping the active UNIQUE index tiny &amp; sub-millisecond.</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Payment sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Bank</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />TPS / Idempotency</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Double-Entry Ledger</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />T+1 Reconcile</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION & FAILURE GUARDRAILS (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Naive Charge",
    state: "Double-Charge Risk!",
    tone: "bad" as const,
    statusBadge: "Unsafe ⚠",
    badgeTone: "bad" as const,
    note: "Naive design: Checkout calls Payment Service → External Bank directly. If the network drops right after the bank approves, the user retries and gets charged $49 twice with no audit trail!",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Idempotency Key",
    state: "1 Charge Guaranteed",
    tone: "warn" as const,
    statusBadge: "Idempotent ✓",
    badgeTone: "warn" as const,
    note: "Insert Idempotency-Key (ord_8421) into PostgreSQL with a UNIQUE constraint BEFORE calling the external processor. Any retry hits the unique key and receives the saved status instead of issuing a second charge.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "3 · PSP Router",
    state: "Multi-PSP Failover",
    tone: "info" as const,
    statusBadge: "99.99% Up ✓",
    badgeTone: "client" as const,
    note: "Add a PSP (Payment Service Provider) Router in front of Stripe, Adyen, and Braintree. If Stripe's EU gateway degrades or spikes latency, the router automatically shifts new checkouts to a healthy backup PSP.",
    anchor: { x: 528, y: 18 },
  },
  {
    pill: "4 · Double-Entry Ledger",
    state: "ACID Debit = Credit",
    tone: "db" as const,
    statusBadge: "Zero Drift ✓",
    badgeTone: "db" as const,
    note: "Once authorized/captured, append immutable Debit (-$49 Buyer) and Credit (+$49 Merchant) rows inside one ACID (Atomicity, Consistency, Isolation, Durability) transaction. Never mutate a single balance column in place!",
    anchor: { x: 528, y: 100 },
  },
  {
    pill: "5 · Async Webhook",
    state: "Signed Event Queue",
    tone: "ok" as const,
    statusBadge: "Self-Healing ✓",
    badgeTone: "server" as const,
    note: "Banks often confirm settlement seconds or minutes later. External PSPs push signed webhooks (verified via HMAC — Hash-based Message Authentication Code) into Kafka/SQS, advancing payment state PENDING → CAPTURED even if the user closed the tab.",
    anchor: { x: 528, y: 182 },
  },
  {
    pill: "6 · Nightly Reconcile",
    state: "T+1 Bank Audit",
    tone: "cache" as const,
    statusBadge: "Audit-Ready ✓",
    badgeTone: "cache" as const,
    note: "Every night, the Reconciliation Worker downloads settlement files from each PSP and cross-checks every transaction against the Double-Entry Ledger. Any penny mismatch triggers an alert before merchant payouts execute.",
    anchor: { x: 528, y: 254 },
  },
];

export function PaymentArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasIdem = idx >= 1;
  const hasRouter = idx >= 2;
  const hasLedger = idx >= 3;
  const hasWebhook = idx >= 4;
  const hasReconcile = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Payment Gateway step by step: Naive Charge → Idempotency-Key Lock → Multi-PSP Router → Append-Only Double-Entry Ledger → Signed Async Webhooks → Nightly T+1 Reconciliation.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Checkout → Payment Core → PSP / Ledger / Webhooks</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>
              {step.statusBadge}
            </span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated payment gateway architecture diagram showing Checkout, Payment Service with Idempotency lock, Multi-PSP Router, Double-Entry Ledger, and Async Webhook plus Reconciliation">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 140 132 L 190 132" stroke={idx === 0 ? "#a8402f" : "#1e3568"} strokeWidth="2.4" fill="none" />
              <path
                d="M 332 104 L 370 104 L 370 50 L 404 50"
                stroke={hasRouter ? "#1e3568" : "#a8402f"}
                strokeWidth="2.4"
                fill="none"
              />
              <path
                d="M 332 132 L 404 132"
                stroke={hasLedger ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasLedger ? "2.4" : "1.5"}
                strokeDasharray={hasLedger ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 332 160 L 370 160 L 370 214 L 404 214"
                stroke={hasWebhook ? "#244019" : "#d6cfc4"}
                strokeWidth={hasWebhook ? "2.4" : "1.5"}
                strokeDasharray={hasWebhook ? undefined : "4 4"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={idx === 0 ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 140 132 L 190 132" />
              </circle>
              <circle r="4.2" fill={hasRouter ? "#1e3568" : "#a8402f"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.5s" path="M 332 104 L 370 104 L 370 50 L 404 50" />
              </circle>
              {hasLedger && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 332 132 L 404 132" />
                </circle>
              )}
              {hasWebhook && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 404 214 L 370 214 L 370 160 L 332 160" />
                </circle>
              )}

              {/* Left: Checkout Client */}
              <rect x="16" y="76" width="124" height="112" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
              <text x="78" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Checkout</text>
              <text x="78" y="124" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Card Token</text>
              <rect x="28" y="138" width="100" height="36" rx="9" fill="#fff" stroke={hasIdem ? "#244019" : "#a8402f"} strokeWidth="1.3" />
              <text x="78" y="154" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasIdem ? "#244019" : "#a8402f"}>
                {hasIdem ? "Key: ord_8421" : "No Key!"}
              </text>
              <text x="78" y="167" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#4f473f">
                {hasIdem ? "Retry-safe ✓" : "2× click = 2× pay"}
              </text>

              {/* Center: Payment Core + Idempotency Lock */}
              <rect
                x="190"
                y="62"
                width="142"
                height="140"
                rx="15"
                fill={hasIdem ? "#fff3d6" : "#fce0dc"}
                stroke={hasIdem ? "#b7852b" : "#a8402f"}
                strokeWidth={idx <= 1 ? "2.3" : "1.7"}
              />
              <text x="261" y="90" textAnchor="middle" fontSize="11.6" fontWeight="800" fill={hasIdem ? "#6b4910" : "#7c271b"}>
                Payment Core
              </text>
              <text x="261" y="108" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                State Machine
              </text>
              <rect x="204" y="120" width="114" height="68" rx="10" fill="#fff" stroke={hasIdem ? "#b7852b" : "#a8402f"} strokeWidth="1.3" />
              <text x="261" y="140" textAnchor="middle" fontSize="9.3" fontWeight="800" fill={hasIdem ? "#244019" : "#a8402f"}>
                {hasIdem ? "UNIQUE(key) ✓" : "⚠ No Dedup"}
              </text>
              <text x="261" y="156" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">
                {hasIdem ? "INIT → PENDING" : "Calls PSP blindly"}
              </text>
              <text x="261" y="172" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={hasIdem ? "#1e3568" : "#a8402f"}>
                {hasIdem ? "→ CAPTURED" : "Timeout = Bug!"}
              </text>

              {/* Top-Right: Multi-PSP Router */}
              <rect
                x="404"
                y="18"
                width="258"
                height="64"
                rx="14"
                fill={hasRouter ? "#dfebf9" : "#fbfaf7"}
                stroke={idx === 2 ? "#1e3568" : "#9bbbe8"}
                strokeWidth={idx === 2 ? "2.3" : "1.6"}
              />
              <text x="420" y="40" fontSize="11.4" fontWeight="800" fill="#1e3568">
                {hasRouter ? "Multi-PSP Router (Failover ✓)" : "Single External Bank / PSP"}
              </text>
              <text x="420" y="57" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {hasRouter ? "Stripe (Primary) · Adyen (Backup) · Health check" : "Single point of failure if PSP has an outage"}
              </text>
              <text x="420" y="72" fontSize="8.6" fontWeight="800" fill="#1e3568">
                {hasRouter ? "PCI-DSS Vaulted Tokens · ~300 ms Auth" : "Direct sync call"}
              </text>

              {/* Middle-Right: Double-Entry Ledger */}
              <g opacity={hasLedger ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#f2eaf9"
                  stroke="#4f3285"
                  strokeWidth={idx === 3 ? "2.3" : "1.6"}
                />
                <text x="420" y="121" fontSize="11.4" fontWeight="800" fill="#4f3285">
                  Double-Entry Ledger (ACID)
                </text>
                <text x="420" y="139" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Debit -$49 Buyer · Credit +$49 Shop · Append-only
                </text>
                <text x="420" y="154" fontSize="8.6" fontWeight="800" fill="#4f3285">
                  Total Sum = $0.00 · Never overwrite balances
                </text>
              </g>

              {/* Bottom-Right: Async Webhook + Nightly Reconcile */}
              <g opacity={hasWebhook ? 1 : 0.36}>
                <rect
                  x="404"
                  y="180"
                  width="258"
                  height="72"
                  rx="14"
                  fill={hasReconcile ? "#fde9ef" : "#e2f2d7"}
                  stroke={hasReconcile ? "#7b2541" : "#244019"}
                  strokeWidth={idx >= 4 ? "2.3" : "1.6"}
                />
                <text x="420" y="203" fontSize="11.2" fontWeight="800" fill={hasReconcile ? "#7b2541" : "#244019"}>
                  {hasReconcile ? "Webhooks + T+1 Reconciliation ✓" : "Signed Async Webhook Queue"}
                </text>
                <text x="420" y="221" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  HMAC-verified PSP events → Kafka / SQS worker
                </text>
                <text x="420" y="238" fontSize="8.8" fontWeight="800" fill={hasReconcile ? "#7b2541" : "#244019"}>
                  {hasReconcile ? "Nightly S3 settlement diff catches $0.01 drift!" : "Resolves timed-out PENDING payments cleanly"}
                </text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Idempotency Lock</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Multi-PSP Router</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />ACID Ledger</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Webhooks &amp; T+1 Diff</span>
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
 * 4. STEP 5 — 4 KEY PAYMENT TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Sync Auth vs Async Settle",
    state: "Fast UX + Safe Cash",
    tone: "info" as const,
    title: "1/4 · Sync Auth vs Async Settle",
    sub: "Hold funds in ~300 ms, move cash T+1",
    points: [
      "Sync Auth: verify card & reserve $49 instantly",
      "Async Capture/Settle: bank clears in 1–2 days",
      "Separates fast checkout UX from slow bank rails",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Users expect checkout confirmation in under 1 second, while bank clearing houses settle in 1–2 days. Run card authorization synchronously (~300 ms) to reserve funds, then handle capture, webhooks, and settlement asynchronously.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Double-Entry vs Balance Col",
    state: "Audit-Proof Ledger",
    tone: "db" as const,
    title: "2/4 · Double-Entry vs Balance Col",
    sub: "Append-only rows vs mutable UPDATE",
    points: [
      "UPDATE balance = balance - 49 loses history",
      "Append-only Debit/Credit gives full audit trail",
      "Global sum = $0.00 catches bugs immediately",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "A single mutable balance column is fragile: race conditions or crashes leave no proof of why a balance changed. An append-only double-entry ledger records every debit and credit immutably, making audits and dispute replays trivial.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · 1 PSP vs Multi-PSP",
    state: "Resilience vs Complexity",
    tone: "ok" as const,
    title: "3/4 · 1 PSP vs Multi-PSP Router",
    sub: "Simple MVP vs 99.99% global failover",
    points: [
      "1 PSP (e.g. Stripe): fastest launch & 1 contract",
      "Multi-PSP: auto-failover + lower regional fees",
      "Requires unified state machine & reconciliation",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Start with 1 PSP (Payment Service Provider) for speed, but design an adapter interface early. At scale, a Multi-PSP Router boosts approval rates, cuts cross-border fees, and survives single-PSP outages without halting revenue.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Retry vs Duplicate",
    state: "Idempotency-Key Shield",
    tone: "warn" as const,
    title: "4/4 · Safe Retry vs Duplicate",
    sub: "Recover timeouts without double-billing",
    points: [
      "Blind retry on timeout → angry double-charge",
      "Idempotency-Key + backoff → 100% safe retry",
      "Propagate the same key all the way to the PSP",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Networks always fail. Never disable retries (you lose sales), and never retry blindly (you double-charge). Attach an Idempotency-Key from client to gateway to PSP so retries safely converge to one single charge.",
    anchor: { x: 505, y: 256 },
  },
];

export function PaymentTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 payment trade-offs interviewers probe hardest: Sync Auth vs Async Settle, Double-Entry vs Balance Column, 1 PSP vs Multi-PSP Router, and Safe Retries vs Duplicate Charges.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Payment Gateway Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "db" : idx === 2 ? "server" : "warn"}>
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
            <div className={s.pillRowSingle} role="group" aria-label="Payment trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Sync Auth vs Async Settle, Double-Entry vs Balance Column, 1 PSP vs Multi-PSP, and Retry vs Duplicate">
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
                    <text x={pos.x + 16} y={pos.y + 24} fontSize="11.2" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <text x={pos.x + 16} y={pos.y + 40} fontSize="9.1" fontWeight="700" fill="#4f473f">
                      {card.sub}
                    </text>
                    {card.points.map((pt, pi) => (
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.1" fontWeight="700" fill="#2a2622">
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
 * 5. STEP 6 — CHOOSE THE RIGHT PAYMENT PATTERN (moments: 4)
 * ========================================================================== */

const PAYMENT_CHOOSE_CASES = [
  {
    id: "card",
    title: "1 · Card Checkout",
    signal: "E-commerce cart — buyer expects instant approval in <1 sec",
    winner: "sync" as const,
    winnerTone: "client" as const,
    winnerLabel: "Sync Auth + Multi-PSP",
    winnerTools: "Idempotency-Key · Card Token · Failover",
    why: "Use synchronous card authorization (~300 ms) with an Idempotency-Key and Multi-PSP Router so buyers get instant confirmation while failed processors fail over seamlessly.",
    switchLater: "Add 3DS (3-D Secure) step-up challenges and smart BIN (Bank Identification Number) routing when expanding internationally.",
    syncNote: "Winner! Instant <1s UX + safe retries",
    ledgerNote: "Records the capture, but needs PSP auth first",
    vaultNote: "Used for saved cards, not one-off guest checkout",
  },
  {
    id: "wallet",
    title: "2 · Digital Wallet",
    signal: "Peer-to-peer transfers (Venmo / UPI / Apple Cash) inside one app",
    winner: "ledger" as const,
    winnerTone: "db" as const,
    winnerLabel: "Internal ACID Ledger",
    winnerTools: "Double-Entry · Zero Card Fees · Instant",
    why: "When both sender and receiver hold balances in your platform, move money purely inside your ACID (Atomicity, Consistency, Isolation, Durability) Double-Entry Ledger — zero external card fees and sub-10 ms finality!",
    switchLater: "Add external bank ACH (Automated Clearing House) / instant payout rails when users cash out to their real bank.",
    syncNote: "Unnecessary card network fees for internal moves",
    ledgerNote: "Winner! Instant $0-fee atomic Debit/Credit",
    vaultNote: "Only needed when topping up wallet from a card",
  },
  {
    id: "subs",
    title: "3 · Subscriptions",
    signal: "Monthly SaaS or streaming renewals — buyer is offline at billing time",
    winner: "vault" as const,
    winnerTone: "server" as const,
    winnerLabel: "Token Vault + Async Retry",
    winnerTools: "PCI Token · Smart Dunning · Webhooks",
    why: "Store a PCI-DSS (Payment Card Industry Data Security Standard) network token in the vault and trigger recurring charges via an async scheduler with deterministic Idempotency-Keys (sub_123_2026_05) and smart retry backoff.",
    switchLater: "Add Account Updater services to auto-refresh expired cards so involuntary subscription churn drops by 20%+.",
    syncNote: "Buyer is not online to re-enter card details",
    ledgerNote: "Books revenue after webhook confirms capture",
    vaultNote: "Winner! Offline recurring billing + dunning",
  },
  {
    id: "marketplace",
    title: "4 · Marketplace Payouts",
    signal: "Uber / Airbnb / Etsy — split 1 buyer charge across platform fee + sellers",
    winner: "ledger" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Split Ledger + T+1 Escrow",
    winnerTools: "Multi-Leg Ledger · Hold · Batch Payout",
    why: "One $100 buyer charge appends 3+ ledger legs (Debit Buyer -$100, Credit Seller Escrow +$85, Credit Platform Fee +$15). Hold funds until delivery + T+1 reconciliation, then batch-payout sellers!",
    switchLater: "Add KYC (Know Your Customer) compliance checks and instant debit-card push payouts for top-tier sellers.",
    syncNote: "Only handles buyer pay-in, not multi-party splits",
    ledgerNote: "Winner! Multi-leg split + escrow + T+1 audit",
    vaultNote: "Used for seller bank account tokens on payout",
  },
] as const;

export function PaymentChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), PAYMENT_CHOOSE_CASES.length - 1);
  const c = PAYMENT_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "sync",
      label: "Sync Auth + Idempotent Multi-PSP",
      icon: "/icons/payment/card-shield.jpg",
      y: 18,
      note: c.syncNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "sync",
    },
    {
      key: "ledger",
      label: "ACID Double-Entry Split Ledger",
      icon: "/icons/payment/double-ledger.jpg",
      y: 74,
      note: c.ledgerNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "ledger",
    },
    {
      key: "vault",
      label: "PCI Token Vault + Async Scheduler",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.vaultNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "vault",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world payment scenarios — Card Checkout, Digital Wallet, Subscriptions, and Marketplace Payouts — to the winning architecture pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {PAYMENT_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning payment pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">{c.title}</text>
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
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Payment Gateway Hub: Start with sizing (1M Tx/day ≈ 12 TPS avg, 120+ TPS peak, ~500 GB/yr ledger, 1.5 GB Idempotency store), then walk the 3 branches — Idempotent Charge + Multi-PSP, Append-Only Double-Entry Ledger, and Signed Webhooks + T+1 Reconciliation.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Double Charge",
    say: "Point at Branch 1 (Safe Idempotent Charge): Every checkout generates a unique Idempotency-Key (ord_8421). We lock it in a UNIQUE database column BEFORE calling the PSP (Payment Service Provider) and forward the same key to Stripe/Adyen — duplicate clicks or retries simply replay the saved response.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Crash Mid-Pay",
    say: "Point at Branch 2 (Double-Entry Ledger): We write a durable PENDING state row first, never mutate a balance column in place, and commit Debit (-$49) + Credit (+$49) together inside one ACID (Atomicity, Consistency, Isolation, Durability) transaction. If the server crashes mid-flight, a recovery worker polls the PSP using the same Idempotency-Key.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Money Doesn't Match",
    say: "Point at Branch 3 (Webhooks & Reconcile): Our internal ledger enforces Sum(Debit + Credit) = $0.00 at write time, and our nightly T+1 Reconciliation Job diffs every ledger row against external bank settlement CSVs. Any $0.01 discrepancy pauses merchant payout and pages on-call immediately.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Bank Timeout",
    say: "Point above Branch 3 wire: When a bank API times out after 5 seconds, we do NOT mark the payment failed immediately (the bank might still approve it!). We keep it PENDING, let the signed HMAC (Hash-based Message Authentication Code) webhook or async status poller resolve the true outcome, and route new checkouts to a backup PSP.",
    anchor: { x: 266, y: 194 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you guarantee a user is never double-charged?",
    a: "Require a client Idempotency-Key, lock it via a UNIQUE DB constraint before calling the PSP, and forward that same key downstream so retries return the saved result.",
  },
  {
    tab: 2,
    q: "Q2 · What if your payment server crashes right after the bank approves?",
    a: "The DB still holds a PENDING record with the Idempotency-Key; the PSP's async webhook (or a background poller) finishes the state transition and commits the ACID double-entry ledger.",
  },
  {
    tab: 3,
    q: "Q3 · How do you detect if our ledger doesn't match the bank's cash?",
    a: "Run a nightly T+1 3-way Reconciliation Job comparing our append-only ledger against PSP settlement files, alerting on any mismatch before releasing merchant payouts.",
  },
  {
    tab: 4,
    q: "Q4 · What happens when the external bank API times out?",
    a: "Never assume failure on timeout! Keep status PENDING, verify via signed async webhooks or exponential-backoff status polling, and shift new traffic via the Multi-PSP Router.",
  },
] as const;

const PITCH_30S =
  "A Payment Gateway handles around 1 million transactions per day (~12 TPS average, ~120+ TPS flash-sale peak), where correctness beats raw QPS. To guarantee zero double-charges, every checkout attaches an Idempotency-Key locked in a UNIQUE database column before calling a Multi-PSP (Payment Service Provider) Router, and forwards that same key downstream while tokenizing cards to minimize PCI-DSS (Payment Card Industry Data Security Standard) scope. Instead of updating a mutable balance column, every settled payment appends immutable Debit and Credit rows in an ACID (Atomicity, Consistency, Isolation, Durability) Double-Entry Ledger that always sums to $0.00. Finally, HMAC-signed async webhooks resolve timed-out PENDING payments, and a nightly T+1 Reconciliation Job diffs our ledger against bank settlement files before merchant payouts execute.";

const MEMORY_PILLS = [
  "1M Tx/day (~12 TPS · ~120 Peak)",
  "UNIQUE(Idempotency-Key) = 0 Double Charges",
  "Append-Only Ledger: Debit + Credit = $0.00",
  "Sync Auth (~300 ms) · Async Settle (T+1)",
  "HMAC-Signed Webhooks Heal Timeouts",
  "Nightly T+1 Reconciliation Before Payouts",
];

export function PaymentInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showCharge = idx === 0 || idx === 1;
  const showLedger = idx === 0 || idx === 2;
  const showReconcile = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Payment Gateway whiteboard: connect the core gateway to Safe Idempotent Charges (Multi-PSP), the ACID Double-Entry Ledger, and Signed Webhooks + T+1 Reconciliation.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Payment Gateway hub to Safe Idempotent Charges, ACID Double-Entry Ledger, and Signed Webhooks plus Nightly Reconciliation">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Payment Gateway Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/payment/card-shield.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Payment Gateway</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">1M Tx/day · $0 Drift</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showCharge ? "#b7852b" : "#d6cfc4"} strokeWidth={showCharge ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showLedger ? "#4f3285" : "#d6cfc4"} strokeWidth={showLedger ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showReconcile ? "#244019" : "#d6cfc4"}
            strokeWidth={showReconcile ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showCharge && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showLedger && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showReconcile && idx !== 4 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 352 214 L 248 214 L 248 162 L 174 162" />
            </circle>
          )}

          {/* Q4 Bank Timeout badge on Branch 3 wire (anchor sits cleanly ABOVE pill at y=194) */}
          {idx === 4 && (
            <g>
              <rect x="192" y="202" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                PENDING → Webhook Poll
              </text>
            </g>
          )}

          {/* Branch 1: Safe Idempotent Charge */}
          <g opacity={showCharge ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/payment/card-shield.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#6b4910">1 · Safe Idempotent Charge</text>
            <text x="422" y="65" fontSize="9.4" fontWeight="700" fill="#4f473f">Idempotency-Key · Multi-PSP · PCI Vault</text>
          </g>

          {/* Branch 2: Double-Entry Ledger */}
          <g opacity={showLedger ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/payment/double-ledger.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#4f3285">2 · Double-Entry Ledger</text>
            <text x="422" y="145" fontSize="9.4" fontWeight="700" fill="#4f473f">Append-Only ACID · Debit = Credit ($0)</text>
          </g>

          {/* Branch 3: Webhooks & Reconcile */}
          <g opacity={showReconcile ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 || idx === 4 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#244019">3 · Webhooks &amp; Reconcile</text>
            <text x="422" y="225" fontSize="9.4" fontWeight="700" fill="#4f473f">HMAC Events · Async Poll · T+1 Bank Diff</text>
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
          <small>Step 1 · Guard the Charge</small>
          <span>Lock Idempotency-Key in a UNIQUE DB column before calling a Multi-PSP Router with vaulted tokens.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Book Every Penny</small>
          <span>Append immutable Debit and Credit rows in an ACID Double-Entry Ledger that always sums to $0.00.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Verify &amp; Reconcile</small>
          <span>Heal bank timeouts with HMAC-signed webhooks and run nightly T+1 reconciliation before payouts.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I lock an Idempotency-Key in a UNIQUE database column before calling a Multi-PSP Router, record every cent in an append-only ACID Double-Entry Ledger so Debits equal Credits, heal timeouts with HMAC-signed webhooks, and run T+1 bank reconciliation before merchant payouts.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will store the card number in MySQL, run UPDATE accounts SET balance = balance - 49, and retry the bank API in a loop if it times out.&rdquo;
        </div>
      </div>
    </div>
  );
}
