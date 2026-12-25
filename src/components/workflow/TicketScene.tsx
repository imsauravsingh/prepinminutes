"use client";

/*
 * Bespoke white-stage visual scenes for Design a Ticket Booking System:
 *   0. TicketIntroScene     (Step 1, moments: 4) — End-user intro: The Pain, Pick a Seat, 10-Min Hold, Confirmed Ticket
 *   1. TicketPillarsScene   (Step 2, moments: 2) — Seat Hold Lock vs Confirm & Queue + At a glance 4-pointer card + animated mini overview SVG
 *   2. TicketSizingScene    (Step 3, moments: 6) — Scope, Concert Spike, 100K/sec Clicks, Seat Table Size, 10-Min TTL Holds, Queue Rate
 *   3. TicketArchScene      (Step 5, moments: 6) — Basic Race Bug, Virtual Queue, Redis Seat Lock, DB Unique Constraint, Payment Confirm, Auto-Expire Hold
 *   4. TicketTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: Pessimistic vs Optimistic, Redis Lock vs SQL Row, Waiting Room vs Crash, Payment Timeout
 *   5. TicketChooseScene    (Step 7, moments: 4) — Stadium Concert, Movie Theater, Flight Seats, Free Meetup RSVP
 *   6. TicketInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./TicketScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A TICKET BOOKING SYSTEM? (Interactive Seat-Map Phone ↔ Hold Bridge ↔ Digital Ticket Pass)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Pick a Seat", "3 · 10-Min Hold", "4 · Confirmed Ticket"] as const;

type SeatMeta = {
  id: string;
  row: "A" | "B" | "C";
  num: number;
  tier: string;
  price: string;
};

const CONCERT_SEATS: readonly SeatMeta[] = [
  { id: "A1", row: "A", num: 1, tier: "VIP Front", price: "$65" },
  { id: "A2", row: "A", num: 2, tier: "VIP Front", price: "$65" },
  { id: "A3", row: "A", num: 3, tier: "VIP Front", price: "$65" },
  { id: "A4", row: "A", num: 4, tier: "VIP Front", price: "$65" },
  { id: "B1", row: "B", num: 1, tier: "Center Row", price: "$48" },
  { id: "B2", row: "B", num: 2, tier: "Center Row", price: "$48" },
  { id: "B3", row: "B", num: 3, tier: "Center Row", price: "$48" },
  { id: "B4", row: "B", num: 4, tier: "Center Row", price: "$48" },
  { id: "C1", row: "C", num: 1, tier: "Balcony", price: "$35" },
  { id: "C2", row: "C", num: 2, tier: "Balcony", price: "$35" },
  { id: "C3", row: "C", num: 3, tier: "Balcony", price: "$35" },
  { id: "C4", row: "C", num: 4, tier: "Balcony", price: "$35" },
];

const SOLD_SEATS = new Set<string>(["A1", "A4", "B1", "C2"]);

export function TicketIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [selectedSeatId, setSelectedSeatId] = useState<string>("B3");
  const [override, setOverride] = useState<{ at: number; stage?: number } | null>(null);

  const effectiveStep = override && override.at === step && override.stage !== undefined ? override.stage : step;
  const activeSeat = CONCERT_SEATS.find((seat) => seat.id === selectedSeatId) ?? CONCERT_SEATS[6];
  const focusWallet = effectiveStep >= 2;

  const goStage = (nextStage: number) => {
    setOverride({ at: step, stage: nextStage });
    onPick?.(nextStage);
  };

  const handleSeatClick = (seatId: string) => {
    if (SOLD_SEATS.has(seatId)) return;
    setSelectedSeatId(seatId);
    if (effectiveStep === 0 || effectiveStep === 3) {
      goStage(1);
    }
  };

  const seatState = (seatId: string): "sold" | "clash" | "picked" | "held" | "yours" | "available" => {
    if (SOLD_SEATS.has(seatId)) return "sold";
    if (seatId !== activeSeat.id) return "available";
    if (effectiveStep === 0) return "clash";
    if (effectiveStep === 1) return "picked";
    if (effectiveStep === 2) return "held";
    return "yours";
  };

  const seatCaption = (state: ReturnType<typeof seatState>, price: string) => {
    if (state === "sold") return "Sold";
    if (state === "clash") return "You+Sam!";
    if (state === "picked") return "Picked";
    if (state === "held") return "10:00";
    if (state === "yours") return "Yours ✓";
    return price;
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See what happens when two fans (<b>You</b> &amp; <b>Sam</b>) tap Seat <b>{activeSeat.id}</b> at the exact same second — and how a <b>10-minute seat hold</b> turns double-booking panic into a confirmed digital ticket stub. Try tapping any available seat!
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
                aria-pressed={effectiveStep === i}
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

        <div className={s.dualPhoneGrid}>
          {/* LEFT SMARTPHONE: INTERACTIVE THEATER / CONCERT SEAT-MAP PHONE */}
          <div
            className={s.mobileDevice}
            data-focus={!focusWallet}
            data-point-now={!focusWallet ? "" : undefined}
            data-point-under={!focusWallet ? "" : undefined}
            onClick={() => onPick?.(effectiveStep >= 2 ? 1 : effectiveStep)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Seat Map</span>
                <span
                  className={s.rolePill}
                  data-tone={
                    effectiveStep === 0
                      ? "bad"
                      : effectiveStep === 1
                        ? "info"
                        : effectiveStep === 2
                          ? "ping"
                          : "online"
                  }
                >
                  {effectiveStep === 0
                    ? `2 fans on ${activeSeat.id}!`
                    : effectiveStep === 1
                      ? `${activeSeat.id} Available`
                      : effectiveStep === 2
                        ? "Held 09:59"
                        : `${activeSeat.id} Sold ✓`}
                </span>
              </div>

              {/* Event header strip */}
              <div className={s.eventHeader}>
                <div className={s.eventTitleBlock}>
                  <b>Neon Nights Live</b>
                  <small>Arena Hall A · Tonight 7:30 PM</small>
                </div>
                <span className={s.eventPriceChip}>
                  {activeSeat.id} · {activeSeat.price}
                </span>
              </div>

              {/* Curved Concert Stage SVG */}
              <div className={s.stageCanvasWrap}>
                <svg className={s.stageArcSvg} viewBox="0 0 260 30" role="img" aria-label="Concert main stage">
                  <defs>
                    <linearGradient id="tktStageGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#dfebf9" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M 18 22 Q 130 2 242 22 L 242 30 L 18 30 Z" fill="url(#tktStageGlow)" />
                  <path d="M 18 22 Q 130 2 242 22" fill="none" stroke="#2a2622" strokeWidth="2.4" strokeLinecap="round" />
                  <text x="130" y="23" textAnchor="middle" fontSize="8.2" fontWeight="800" letterSpacing="1.6" fill="#4f473f">
                    MAIN STAGE
                  </text>
                </svg>

                {/* Interactive A1..C4 Seat Map */}
                <div className={s.seatMapGrid} role="group" aria-label="Interactive 3 by 4 concert seat map A1 to C4">
                  {CONCERT_SEATS.map((seat) => {
                    const st = seatState(seat.id);
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        className={s.seatTile}
                        data-state={st}
                        disabled={st === "sold"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSeatClick(seat.id);
                        }}
                      >
                        {st === "clash" && (
                          <span className={s.clashAvatars} aria-hidden="true">
                            <i className={s.fanTagYou}>You</i>
                            <i className={s.fanTagSam}>Sam</i>
                          </span>
                        )}
                        <span className={s.seatCode}>{seat.id}</span>
                        <small className={s.seatSub}>{seatCaption(st, seat.price)}</small>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Legend */}
                <div className={s.seatLegendRow}>
                  <span className={s.seatLegendItem}>
                    <i className={s.seatSwatch} style={{ background: "#f4fbf0", borderColor: "#7ea862" }} />
                    Available
                  </span>
                  <span className={s.seatLegendItem}>
                    <i className={s.seatSwatch} style={{ background: "#fff3d6", borderColor: "#b7852b" }} />
                    Held 10:00
                  </span>
                  <span className={s.seatLegendItem}>
                    <i className={s.seatSwatch} style={{ background: "#f1ece3", borderColor: "#c8bfb2" }} />
                    Sold
                  </span>
                </div>
              </div>

              {/* Bottom Action Sheet inside Left Phone */}
              <div className={s.phoneSheet}>
                {effectiveStep === 0 && (
                  <>
                    <div className={s.sheetCard} data-tone="bad">
                      <b>⚠ Double-Booked Panic on Seat {activeSeat.id}!</b>
                      <span>
                        <b>You</b> and <b>Sam</b> both tapped Seat {activeSeat.id} at the exact same second. Without a lock, both cards get charged for one chair!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.phoneBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        goStage(1);
                      }}
                    >
                      Pick Seat Cleanly →
                    </button>
                  </>
                )}

                {effectiveStep === 1 && (
                  <>
                    <div className={s.sheetCard} data-tone="info">
                      <b>Seat {activeSeat.id} · {activeSeat.tier} ({activeSeat.price})</b>
                      <span>
                        Available right now! Tap below to lock Seat {activeSeat.id} to your cart for 10 minutes before anyone else grabs it.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.phoneBtn}
                      data-tone="warn"
                      onClick={(e) => {
                        e.stopPropagation();
                        goStage(2);
                      }}
                    >
                      Reserve Seat {activeSeat.id} (10:00 Hold) →
                    </button>
                  </>
                )}

                {effectiveStep === 2 && (
                  <>
                    <div className={s.sheetCard} data-tone="warn">
                      <b>🔒 Seat {activeSeat.id} Held for You · 09:59</b>
                      <span>
                        Sam immediately sees Seat {activeSeat.id} as Held and cannot steal it while you finish checkout.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.phoneBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        goStage(3);
                      }}
                    >
                      Pay {activeSeat.price} &amp; Confirm →
                    </button>
                  </>
                )}

                {effectiveStep === 3 && (
                  <>
                    <div className={s.sheetCard} data-tone="ok">
                      <b>✓ Seat {activeSeat.id} Permanently Booked</b>
                      <span>
                        Seat {activeSeat.id} flipped to Sold for everyone else and your digital concert stub is ready to scan!
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.phoneBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        goStage(0);
                      }}
                    >
                      Replay From Clash ↺
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE LIVE HOLD TIMER BRIDGE */}
          <div className={s.holdBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={
                effectiveStep === 0
                  ? "pain"
                  : effectiveStep === 1
                    ? "info"
                    : effectiveStep === 2
                      ? "warn"
                      : "ok"
              }
            >
              {effectiveStep === 0
                ? "CLASH!"
                : effectiveStep === 1
                  ? "CHECK →"
                  : effectiveStep === 2
                    ? "🔒 09:59"
                    : "PASS ✓"}
            </span>
            <svg width="52" height="28" viewBox="0 0 52 28">
              <path
                d="M 4 14 L 48 14"
                stroke={
                  effectiveStep === 0
                    ? "#c96f62"
                    : effectiveStep === 1
                      ? "#1e3568"
                      : effectiveStep === 2
                        ? "#b7852b"
                        : "#244019"
                }
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {effectiveStep === 0 ? (
                <g transform="translate(26, 14)">
                  <circle r="8" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke="#a8402f" strokeWidth="1.8" strokeLinecap="round" />
                </g>
              ) : (
                <circle
                  r="4"
                  fill={effectiveStep === 1 ? "#dfebf9" : effectiveStep === 2 ? "#fff3d6" : "#e2f2d7"}
                  stroke="#2a2622"
                  strokeWidth="1.3"
                >
                  <animateMotion dur="1.35s" repeatCount="indefinite" path="M 4 14 L 48 14" />
                </circle>
              )}
            </svg>
            <span className={s.bridgeSubPill}>
              {effectiveStep === 0
                ? "2 buyers"
                : effectiveStep === 1
                  ? `Seat ${activeSeat.id}`
                  : effectiveStep === 2
                    ? "Hold lock"
                    : "QR stub"}
            </span>
          </div>

          {/* RIGHT SMARTPHONE: CHECKOUT HOLD & PERFORATED DIGITAL TICKET PASS */}
          <div
            className={s.mobileDevice}
            data-wallet="true"
            data-focus={focusWallet}
            data-point-now={focusWallet ? "" : undefined}
            data-point-under={focusWallet ? "" : undefined}
            onClick={() => onPick?.(effectiveStep < 2 ? 2 : effectiveStep)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Ticket Pass</span>
                <span
                  className={s.rolePill}
                  data-tone={
                    effectiveStep === 0
                      ? "bad"
                      : effectiveStep === 1
                        ? "info"
                        : effectiveStep === 2
                          ? "ping"
                          : "online"
                  }
                >
                  {effectiveStep === 0
                    ? "Double Book!"
                    : effectiveStep === 1
                      ? "Cart Ready"
                      : effectiveStep === 2
                        ? "⏱ 09:59 Left"
                        : "Confirmed ✓"}
                </span>
              </div>

              <div className={s.walletBody}>
                {/* STEP 0: DOUBLE-BOOKED PANIC — YOU & SAM COLLIDE */}
                {effectiveStep === 0 && (
                  <div className={s.walletStack}>
                    <div className={s.clashPairGrid}>
                      <div className={s.clashMiniTicket}>
                        <div className={s.clashMiniHead}>
                          <span className={s.fanTagYou}>You</span>
                          <b>PAID</b>
                        </div>
                        <div className={s.clashMiniSeat}>Seat {activeSeat.id}</div>
                        <small>{activeSeat.price} charged</small>
                      </div>
                      <div className={s.clashMiniTicket}>
                        <div className={s.clashMiniHead}>
                          <span className={s.fanTagSam}>Sam</span>
                          <b>PAID</b>
                        </div>
                        <div className={s.clashMiniSeat}>Seat {activeSeat.id}</div>
                        <small>{activeSeat.price} charged</small>
                      </div>
                    </div>

                    <div className={s.clashBanner}>
                      <b>⚠ Two valid receipts for ONE chair!</b>
                      <span>
                        Both fans arrive at Row {activeSeat.row}, Seat {activeSeat.num} — instant box-office chaos.
                      </span>
                    </div>

                    <span className={s.painBadge}>Problem: No temporary seat lock</span>
                  </div>
                )}

                {/* STEP 1: SEAT PICKED & READY TO LOCK */}
                {effectiveStep === 1 && (
                  <div className={s.walletStack}>
                    <div className={s.previewPassCard}>
                      <div className={s.previewPassHead}>
                        <b>Seat {activeSeat.id} Selected</b>
                        <span>{activeSeat.price}</span>
                      </div>
                      <div className={s.previewPassMeta}>
                        <span>Neon Nights Live · Arena Hall A</span>
                        <span>Row {activeSeat.row} · Seat {activeSeat.num} · {activeSeat.tier}</span>
                      </div>
                      <div className={s.fanRaceStrip}>
                        <span className={s.fanRaceWin}>You: First to tap ✓</span>
                        <span className={s.fanRaceWait}>Sam: Looking…</span>
                      </div>
                    </div>

                    <div className={s.walletHintBox}>
                      Tap <b>Reserve Seat</b> to start your private <b>10:00 hold timer</b> before paying.
                    </div>
                  </div>
                )}

                {/* STEP 2: LIVE 10-MINUTE HOLD TIMER & CHECKOUT */}
                {effectiveStep === 2 && (
                  <div className={s.walletStack}>
                    <div className={s.holdTimerCard}>
                      <div className={s.holdRingWrap}>
                        <svg className={s.holdRingSvg} viewBox="0 0 84 84" role="img" aria-label="10 minute seat hold countdown ring">
                          <circle cx="42" cy="42" r="34" fill="#fff9eb" stroke="#ead9b5" strokeWidth="6" />
                          <circle
                            cx="42"
                            cy="42"
                            r="34"
                            fill="none"
                            stroke="#d99a26"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray="213.6"
                            strokeDashoffset="36"
                            transform="rotate(-90 42 42)"
                          />
                          <text x="42" y="40" textAnchor="middle" fontSize="14" fontWeight="900" fill="#6b4910">
                            09:59
                          </text>
                          <text x="42" y="53" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#8b651f">
                            HELD FOR YOU
                          </text>
                        </svg>
                      </div>

                      <div className={s.holdDetailRow}>
                        <span>Seat {activeSeat.id} · {activeSeat.tier}</span>
                        <b>{activeSeat.price}</b>
                      </div>

                      <div className={s.samBlockedStrip}>
                        <span className={s.fanTagSam}>Sam</span>
                        <span>Sees Seat {activeSeat.id} as <b>Held</b> — picks another seat cleanly.</span>
                      </div>

                      <button
                        type="button"
                        className={s.phoneBtn}
                        data-tone="ok"
                        onClick={(e) => {
                          e.stopPropagation();
                          goStage(3);
                        }}
                      >
                        Pay {activeSeat.price} Now →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: CRISP PERFORATED DIGITAL TICKET STUB */}
                {effectiveStep === 3 && (
                  <div className={s.walletStack}>
                    <div className={s.ticketStub} role="status">
                      <div className={s.ticketStubTop}>
                        <div>
                          <b>NEON NIGHTS LIVE</b>
                          <small>Arena Hall A · Tonight 7:30 PM</small>
                        </div>
                        <span className={s.stubPaidPill}>PAID {activeSeat.price}</span>
                      </div>

                      <div className={s.ticketStubInfo}>
                        <div>
                          <small>ROW</small>
                          <b>{activeSeat.row}</b>
                        </div>
                        <div>
                          <small>SEAT</small>
                          <b>{activeSeat.num}</b>
                        </div>
                        <div>
                          <small>GATE</small>
                          <b>B2</b>
                        </div>
                        <div>
                          <small>FAN</small>
                          <b>You</b>
                        </div>
                      </div>

                      {/* Perforated tear divider with side ticket notches */}
                      <div className={s.stubPerforation} aria-hidden="true">
                        <i className={s.stubNotchLeft} />
                        <span className={s.stubDashLine} />
                        <i className={s.stubNotchRight} />
                      </div>

                      <div className={s.ticketStubBottom}>
                        <svg className={s.ticketQr} viewBox="0 0 64 64" role="img" aria-label={`Digital QR pass for Seat ${activeSeat.id}`}>
                          <rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="#2a2622" strokeWidth="3" />
                          <rect x="9" y="9" width="6" height="6" fill="#2a2622" />
                          <rect x="44" y="4" width="16" height="16" rx="2" fill="none" stroke="#2a2622" strokeWidth="3" />
                          <rect x="49" y="9" width="6" height="6" fill="#2a2622" />
                          <rect x="4" y="44" width="16" height="16" rx="2" fill="none" stroke="#2a2622" strokeWidth="3" />
                          <rect x="9" y="49" width="6" height="6" fill="#2a2622" />
                          <rect x="26" y="6" width="5" height="5" fill="#2a2622" />
                          <rect x="34" y="12" width="5" height="5" fill="#2a2622" />
                          <rect x="26" y="24" width="6" height="6" fill="#244019" />
                          <rect x="36" y="24" width="5" height="5" fill="#2a2622" />
                          <rect x="46" y="26" width="6" height="6" fill="#2a2622" />
                          <rect x="8" y="28" width="5" height="5" fill="#2a2622" />
                          <rect x="16" y="34" width="6" height="6" fill="#2a2622" />
                          <rect x="28" y="36" width="6" height="6" fill="#2a2622" />
                          <rect x="40" y="36" width="6" height="6" fill="#244019" />
                          <rect x="52" y="38" width="6" height="6" fill="#2a2622" />
                          <rect x="26" y="48" width="6" height="6" fill="#2a2622" />
                          <rect x="36" y="48" width="6" height="6" fill="#2a2622" />
                          <rect x="48" y="48" width="10" height="10" rx="2" fill="#244019" />
                        </svg>
                        <div className={s.stubCodeMeta}>
                          <b>Seat {activeSeat.id} · Confirmed ✓</b>
                          <span>PASS #TKT-{activeSeat.id}-942</span>
                          <small>Scan at Gate B2 — 100% yours</small>
                        </div>
                      </div>
                    </div>

                    <span className={s.solvedBadge}>✓ Zero double-booking guaranteed</span>
                  </div>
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
              <span className={s.introBenefitPill}>Zero double seats</span>
              <span className={s.introBenefitPill}>Fair virtual queue</span>
              <span className={s.introBenefitPill}>10-min pay timer</span>
              <span className={s.introBenefitPill}>Instant QR stub</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Ticketmaster</span>
              <span className={s.introAppPill}>BookMyShow</span>
              <span className={s.introAppPill}>Fandango</span>
              <span className={s.introAppPill}>Eventbrite</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full fan journey! Ready to see how engineers guarantee zero double-bookings?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: SEAT HOLD LOCK vs CONFIRM & QUEUE (moments: 2)
 * ========================================================================== */

const TICKET_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Seat Hold Lock (No Double Book)",
    icon: "/icons/ticket/hold-timer.jpg",
    badge: "POST /holds",
    meta: "Atomically lock Seat A3 for 10 minutes using Redis TTL (Time To Live) so only ONE buyer can pay",
    heading: "Seat Hold Lock (No Double Book) — At a glance",
    tag: "Strict 1-Winner Lock · 10-Min TTL",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like putting a 10-minute 'Reserved' sign on a concert chair while you walk to the cash register — nobody else can sit there until the timer runs out.",
      },
      {
        label: "What happens",
        text: "App Server runs atomic Redis SET seat:A3 user_1 NX EX 600 (Set if Not Exists, 600-second Time To Live). Exactly one fan wins; the second fan instantly gets HTTP (Hypertext Transfer Protocol) 409 Conflict.",
      },
      {
        label: "Two-phase booking",
        text: "Phase 1 is a temporary Hold (10 minutes in RAM); Phase 2 is durable Booking in SQL (Structured Query Language) only after the payment gateway confirms.",
      },
      {
        label: "Core guarantee",
        text: "Zero double-bookings even when 1,000 fans tap Seat A3 in the same millisecond — backed by a Database UNIQUE (event_id, seat_id) constraint.",
      },
    ],
    pro: "Sub-2 ms (millisecond) atomic lock checks in Redis keep seat-map clicks snappy and auto-release abandoned holds with zero cron lag.",
    con: "If payment takes longer than the 10-minute TTL (Time To Live), the hold expires — so the final SQL commit must re-verify ownership before charging.",
  },
  {
    id: "server" as const,
    title: "2 · Confirm & Queue (High Burst)",
    icon: "/icons/ticket/seat-grid.jpg",
    badge: "Virtual Queue",
    meta: "Meter 100K/sec concert drop spikes through a fair waiting room before fans hit checkout & DB (Database)",
    heading: "Confirm & Queue (High Burst) — At a glance",
    tag: "100K/sec Burst → Smooth DB Writes",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a velvet rope outside a popular club: 100,000 fans wait neatly in line while the bouncer lets 2,000 people inside at a time so the lobby never crushes.",
      },
      {
        label: "What happens",
        text: "CDN (Content Delivery Network) + Waiting Room issues signed queue tokens. Only admitted fans can load the live seat map and call POST /bookings.",
      },
      {
        label: "Payment & Confirm",
        text: "When the payment provider succeeds, Booking Service runs an ACID (Atomicity, Consistency, Isolation, Durability) SQL transaction to mark seat = BOOKED and issue the QR e-ticket.",
      },
      {
        label: "Burst protection",
        text: "Absorbs 100,000 clicks/sec at the edge while keeping the primary SQL Database calm at ~2,000 bookings/sec.",
      },
    ],
    pro: "Turns a catastrophic flash-sale traffic cliff into a predictable, fair trickle that your database and payment gateway handle effortlessly.",
    con: "Fans dislike waiting rooms if queue position freezes — use WebSockets or short polling to show live countdown progress and prevent frantic refreshes.",
  },
] as const;

export function TicketPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TICKET_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = TICKET_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Ticket Booking System into its two core engines: a strict <b>Seat Hold Lock</b> (zero double-bookings with 10-minute Time To Live) and a <b>Virtual Queue &amp; Confirm</b> pipeline (surviving 100,000/sec flash-sale drops).
        </span>
      </div>

      <div className={s.grid2}>
        {TICKET_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Seat hold lock flow: Two fans click Seat A3, Redis SET NX EX 600 grants hold to Fan 1 and rejects Fan 2 with HTTP 409 Conflict">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 38 L 214 52" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 152 80 L 214 66" stroke="#a8402f" strokeWidth="2.2" strokeDasharray="4 3" fill="none" />
              <path d="M 392 44 L 452 34" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 392 74 L 452 84" stroke="#a8402f" strokeWidth="2" strokeDasharray="4 3" fill="none" />

              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.2s" path="M 152 38 L 214 52" />
              </circle>
              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 152 80 L 214 66" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 392 44 L 452 34" />
              </circle>

              {/* Left: Two competing fans */}
              <rect x="14" y="14" width="138" height="42" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="33" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">Fan 1 · Tap A3</text>
              <text x="83" y="48" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f473f">t = 12:00:00.001</text>

              <rect x="14" y="62" width="138" height="42" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="83" y="81" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">Fan 2 · Tap A3</text>
              <text x="83" y="96" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#7c271b">t = 12:00:00.002</text>

              {/* Middle: Redis Atomic Lock */}
              <rect x="214" y="18" width="178" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
              <text x="303" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Redis Atomic Lock</text>
              <text x="303" y="61" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#2a2622">SET seat:A3 u1 NX EX 600</text>
              <text x="303" y="80" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Single-threaded · 1 winner</text>

              {/* Right top: Winner */}
              <rect x="452" y="12" width="214" height="44" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="466" y="31" fontSize="10.4" fontWeight="800" fill="#244019">Fan 1 → 200 Held (10 min ✓)</text>
              <text x="466" y="46" fontSize="8.8" fontWeight="700" fill="#4f473f">Proceeds safely to payment</text>

              {/* Right bottom: Loser */}
              <rect x="452" y="64" width="214" height="42" rx="11" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="466" y="82" fontSize="10.2" fontWeight="800" fill="#7c271b">Fan 2 → 409 Seat Taken ✕</text>
              <text x="466" y="97" fontSize="8.8" fontWeight="700" fill="#7c271b">Picks another open seat fast</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Virtual queue and confirm flow: 100,000 fans per second enter Waiting Room, 2,000 per second reach Checkout and Payment, then SQL ACID commit confirms ticket">
              {/* Wires painted BEFORE nodes */}
              <path d="M 142 59 L 194 59" stroke="#a8402f" strokeWidth="2.4" fill="none" />
              <path d="M 332 59 L 386 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 526 59 L 570 59" stroke="#244019" strokeWidth="2.2" fill="none" />

              <circle r="3.9" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.8s" repeatCount="indefinite" begin="-0.1s" path="M 142 59 L 194 59" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 332 59 L 386 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 526 59 L 570 59" />
              </circle>

              {/* Flash Sale Spike */}
              <rect x="14" y="22" width="128" height="74" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
              <text x="78" y="47" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">Flash Drop</text>
              <text x="78" y="64" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">100K clicks/sec</text>
              <text x="78" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">Taylor concert</text>

              {/* Virtual Queue */}
              <rect x="194" y="20" width="138" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="263" y="45" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Waiting Room</text>
              <text x="263" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Admits 2K/sec</text>
              <text x="263" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Signed token ✓</text>

              {/* Payment + SQL Commit */}
              <rect x="386" y="20" width="140" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
              <text x="456" y="45" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Pay + SQL Commit</text>
              <text x="456" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">ACID + UNIQUE key</text>
              <text x="456" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Zero oversell</text>

              {/* E-Ticket */}
              <rect x="570" y="24" width="96" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
              <text x="618" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Confirmed</text>
              <text x="618" y="71" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">QR Pass ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Ticket Booking interview with scope: browse events & live seat maps, 10-minute seat hold, payment confirmation, strong consistency (ZERO double-bookings ever!), and surviving massive flash-sale spikes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Concert Spike",
    state: "50K Seats · 1M Fans",
    tone: "bad" as const,
    note: "A stadium concert has only ~50,000 seats, but 1,000,000 fans open the app at 10:00:00 AM sharp! Unlike steady e-commerce traffic, ticket booking is defined by extreme 100×–1,000× flash bursts.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 100K/s Clicks",
    state: "Burst QPS",
    tone: "warn" as const,
    note: "During the first 10 seconds of a hot drop, seat-map refreshes and click bursts hit ~100,000 QPS (Queries Per Second). A single SQL (Structured Query Language) database melts at ~5,000 write QPS — so caching and queueing are mandatory!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Seat Table",
    state: "~5 MB / Stadium",
    tone: "db" as const,
    note: "Surprise interview insight: seat data is tiny! 50,000 seats × ~100 bytes per row (event_id, seat_id, status, hold_user_id, hold_until) = only ~5 MB (Megabytes) per stadium! Even 10,000 active events fit in ~50 GB (Gigabytes) of SSD/RAM.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · 10-Min Holds",
    state: "TTL RAM Budget",
    tone: "cache" as const,
    note: "Each temporary seat hold stored in Redis with a 600-second TTL (Time To Live) takes ~100 bytes. Even 100,000 simultaneous active holds across all concerts take only ~10 MB (Megabytes) of RAM (Random Access Memory)!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Queue Rate",
    state: "2K/s Smooth Flow",
    tone: "ok" as const,
    note: "Meter the 100,000/sec burst through a Virtual Waiting Room admitting ~2,000 fans/sec into seat selection & checkout. All 50,000 stadium seats sell out cleanly in ~25–60 seconds with zero database crashes!",
    anchor: { x: 340, y: 254 },
  },
];

export function TicketSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 ? "bad" : idx === 2 ? "warn" : idx === 3 ? "db" : idx === 4 ? "cache" : "server";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second Ticket Booking math: tiny storage (~5 MB per stadium, ~10 MB of Redis holds), but massive concurrency (1M fans chasing 50K seats at 100,000 QPS) smoothed to ~2,000/sec by a Virtual Queue.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing: Tiny Data, Massive Flash-Sale Contention</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Ticket booking capacity sizing showing scope, concert spike, 100K clicks per second, 5 MB seat table, 10-minute TTL holds, and 2K per second queue admission rate">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Browse Seat Map", d: "View Open / Held / Booked seats live" },
                    { t: "2. 10-Min Seat Hold", d: "POST /holds locks chosen seats temporarily" },
                    { t: "3. Pay & Confirm", d: "Payment webhook flips Hold → Booked" },
                    { t: "4. Auto-Expire Hold", d: "Unpaid seats return to pool after 10 min" },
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
                    { t: "Strong Consistency", d: "ZERO double-bookings (ACID + lock)" },
                    { t: "Flash-Sale Survival", d: "Absorb 100K/sec drops via Waiting Room" },
                    { t: "Fair Ordering", d: "First-come queue tokens — block bots" },
                    { t: "Fast Seat Reads", d: "< 50 ms cached seat-map refresh" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: CONCERT SPIKE */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7c271b">The Contention Cliff: 1,000,000 Fans vs 50,000 Stadium Seats</text>

                  <text x="40" y="84" fontSize="10.8" fontWeight="800" fill="#244019">Stadium Supply</text>
                  <rect x="196" y="66" width="440" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="196" y="66" width="38" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="244" y="84" fontSize="10.2" fontWeight="800" fill="#244019">50,000 seats (20 fans fighting per seat!)</text>

                  <text x="40" y="136" fontSize="10.8" fontWeight="800" fill="#a8402f">10:00 AM Demand</text>
                  <rect x="196" y="118" width="440" height="28" rx="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="416" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">
                    1,000,000 concurrent fans hitting at the exact same second!
                  </text>
                  <circle r="4.2" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.1s" repeatCount="indefinite" path="M 206 132 L 626 132" />
                  </circle>

                  <rect x="40" y="172" width="290" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Why Normal Scaling Fails</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Auto-scaling takes minutes; spikes hit in 1 sec</text>

                  <rect x="348" y="172" width="292" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="362" y="194" fontSize="10.6" fontWeight="800" fill="#1e3568">Hotspot Problem</text>
                  <text x="362" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Everyone clicks front-row seats at once!</text>
                </>
              )}

              {/* STEP 3: 100K/SEC CLICKS */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Peak Request Rate: 100,000 Clicks/sec vs 5,000 DB Writes/sec</text>

                  {[
                    { label: "Seat-Map Reads", rate: "80,000 QPS", w: 380, fill: "#dfebf9", stroke: "#1e3568", note: "Serve from CDN + Redis" },
                    { label: "Hold Attempts", rate: "20,000 QPS", w: 220, fill: "#fff3d6", stroke: "#b7852b", note: "Redis SET NX handles easily" },
                    { label: "SQL DB Safe Limit", rate: "~2,000–5,000/s", w: 96, fill: "#f2eaf9", stroke: "#4f3285", note: "Protected by Waiting Room ✓" },
                  ].map((row, ri) => {
                    const y = 68 + ri * 54;
                    return (
                      <g key={row.label}>
                        <text x="40" y={y + 18} fontSize="10.4" fontWeight="800" fill="#2a2622">{row.label}</text>
                        <rect x="176" y={y + 2} width={row.w} height="26" rx="8" fill={row.fill} stroke={row.stroke} strokeWidth="1.7" />
                        <text x="186" y={y + 19} fontSize="9.6" fontWeight="800" fill={row.stroke}>{row.rate}</text>
                        <text x={186 + row.w + 8} y={y + 19} fontSize="9.2" fontWeight="700" fill="#4f473f">{row.note}</text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 4: SEAT TABLE SIZE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">Storage Math: A Whole Stadium Fits in ~5 MB (Megabytes)!</text>

                  <rect x="40" y="64" width="168" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="124" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">50,000 Seats</text>
                  <text x="124" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1 full stadium event</text>

                  <text x="228" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="248" y="64" width="168" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="332" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~100 Bytes</text>
                  <text x="332" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">seat_id, status, user</text>

                  <text x="436" y="98" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="456" y="64" width="184" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="548" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">~5 MB / Event</text>
                  <text x="548" y="106" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">Fits in RAM easily ✓</text>

                  <rect x="40" y="148" width="600" height="82" rx="12" fill="#fbfaf7" stroke="#c5afe8" strokeWidth="1.5" />
                  <text x="56" y="172" fontSize="10.8" fontWeight="800" fill="#4f3285">Key Schema Insight (Partition by event_id)</text>
                  <text x="56" y="193" fontSize="9.5" fontWeight="700" fill="#2a2622">
                    seats (event_id, seat_id, status, booking_id) · PRIMARY KEY (event_id, seat_id)
                  </text>
                  <text x="56" y="213" fontSize="9.2" fontWeight="700" fill="#4f473f">
                    Because storage is tiny (~50 GB for 10K events), bottleneck is LOCK CONTENTION, not disk size!
                  </text>
                </>
              )}

              {/* STEP 5: 10-MIN TTL HOLDS */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">10-Minute TTL (Time To Live) Holds: ~10 MB in Redis RAM</text>

                  <rect x="40" y="66" width="600" height="62" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                  <text x="56" y="90" fontSize="11" fontWeight="800" fill="#7b2541">Redis Key Pattern: hold:&lt;event_id&gt;:&lt;seat_id&gt; → user_id</text>
                  <text x="56" y="111" fontSize="9.5" fontWeight="700" fill="#2a2622">
                    100,000 active holds globally × ~100 bytes = ~10 MB RAM · Auto-deleted after 600 seconds ✓
                  </text>

                  <rect x="40" y="148" width="290" height="80" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="56" y="172" fontSize="10.6" fontWeight="800" fill="#6b4910">Why 10 Minutes (600s)?</text>
                  <text x="56" y="191" fontSize="9.2" fontWeight="700" fill="#4f473f">Long enough to enter card + 2FA OTP</text>
                  <text x="56" y="209" fontSize="9.2" fontWeight="700" fill="#6b4910">Short enough to stop scalper hoarding</text>

                  <rect x="350" y="148" width="290" height="80" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="172" fontSize="10.6" fontWeight="800" fill="#244019">Zero Stuck Seats</text>
                  <text x="366" y="191" fontSize="9.2" fontWeight="700" fill="#4f473f">Browser closes? Redis TTL expires key</text>
                  <text x="366" y="209" fontSize="9.2" fontWeight="700" fill="#244019">Seat turns Open again automatically ✓</text>
                </>
              )}

              {/* STEP 6: QUEUE RATE */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 174 114 L 242 114" stroke="#a8402f" strokeWidth="2.6" fill="none" />
                  <path d="M 438 114 L 506 114" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="0.9s" repeatCount="indefinite" path="M 174 114 L 242 114" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.5s" path="M 438 114 L 506 114" />
                  </circle>

                  <rect x="20" y="48" width="154" height="132" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="97" y="82" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">Incoming Spike</text>
                  <text x="97" y="110" textAnchor="middle" fontSize="15" fontWeight="900" fill="#a8402f">100K/sec</text>
                  <text x="97" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1M fans at 10:00 AM</text>
                  <text x="97" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7c271b">Hits CDN / Edge</text>

                  <rect x="242" y="38" width="196" height="152" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="70" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Virtual Waiting Room</text>
                  <text x="340" y="96" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">FIFO / Fair Lottery Queue</text>
                  <rect x="262" y="110" width="156" height="32" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="130" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">Admit 2,000 fans/sec</text>
                  <text x="340" y="166" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">Signed short-lived JWT token</text>

                  <rect x="506" y="48" width="154" height="132" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="583" y="82" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Calm Booking DB</text>
                  <text x="583" y="110" textAnchor="middle" fontSize="15" fontWeight="900" fill="#244019">2K/sec ✓</text>
                  <text x="583" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Zero timeouts</text>
                  <text x="583" y="156" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">50K seats sold cleanly</text>

                  <rect x="110" y="206" width="460" height="40" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="340" y="230" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e3568">
                    Takeaway: Control admission rate at the door so checkout stays 100% reliable!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Capacity sizing steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />100K/s Burst</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />5 MB Seat Table</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />10-Min TTL Holds</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />2K/s Smooth Queue</span>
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
 * 3. STEP 5 — ARCHITECTURE EVOLUTION & FAILURE MODES (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Race Bug",
    state: "Double-Book ⚠",
    tone: "bad" as const,
    status: "Race Bug ⚠",
    statusTone: "bad" as const,
    note: "Naive MVP: Fan A and Fan B both read Seat A3 = OPEN at the same time, both pay, and both write BOOKED — classic Read-Modify-Write race condition causing an angry double-booking!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Virtual Queue",
    state: "Edge Throttle",
    tone: "warn" as const,
    status: "2K/s Queued",
    statusTone: "warn" as const,
    note: "Put a Virtual Waiting Room at the API (Application Programming Interface) Gateway / CDN (Content Delivery Network) edge. 100K/sec fans wait safely outside while ~2,000/sec enter with signed tokens.",
    anchor: { x: 80, y: 20 },
  },
  {
    pill: "3 · Redis Lock",
    state: "SET NX EX 600",
    tone: "cache" as const,
    status: "1-Winner Lock ✓",
    statusTone: "cache" as const,
    note: "When a fan taps Seat A3, Booking Service executes atomic Redis SET hold:E1:A3 user_1 NX EX 600. Single-threaded Redis guarantees only ONE fan gets the 10-minute hold; everyone else gets HTTP 409 immediately.",
    anchor: { x: 520, y: 18 },
  },
  {
    pill: "4 · DB Unique",
    state: "ACID Safety Net",
    tone: "db" as const,
    status: "UNIQUE Key ✓",
    statusTone: "db" as const,
    note: "Never trust Redis alone for money! Add a SQL (Structured Query Language) PRIMARY KEY / UNIQUE (event_id, seat_id) constraint on bookings so even if Redis fails over mid-checkout, the Database mathematically blocks any duplicate seat.",
    anchor: { x: 520, y: 254 },
  },
  {
    pill: "5 · Payment OK",
    state: "Idempotent Commit",
    tone: "ok" as const,
    status: "Booked ✓",
    statusTone: "server" as const,
    note: "Fan pays via Stripe/Adyen with an idempotency key (so double-clicks never double-charge). The webhook commits status = BOOKED in SQL, clears the Redis hold, and sends the QR e-ticket.",
    anchor: { x: 520, y: 100 },
  },
  {
    pill: "6 · Auto-Expire",
    state: "Self-Healing TTL",
    tone: "info" as const,
    status: "Auto-Release ✓",
    statusTone: "client" as const,
    note: "What if a buyer abandons checkout or their card declines? After 600 seconds, Redis TTL (Time To Live) deletes the hold key automatically and a background sweeper cleans any stale PENDING DB rows so Seat A3 returns to OPEN.",
    anchor: { x: 520, y: 18 },
  },
];

export function TicketArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const isRace = idx === 0;
  const hasQueue = idx >= 1;
  const hasRedis = idx >= 2;
  const hasUnique = idx >= 3;
  const hasPay = idx >= 4;
  const isExpire = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the Ticket Booking architecture step by step: Basic Race Bug → Virtual Waiting Room → Redis 10-Min Seat Lock → SQL UNIQUE Safety Net → Idempotent Payment Confirm → Auto-Expiring Holds.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Fans → Queue → Booking → Redis / Pay / SQL</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated ticket booking architecture diagram showing Fans and Virtual Queue, Booking Service, Redis Seat Lock, Payment Gateway, and SQL Database with UNIQUE constraint">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 142 132 L 194 132" stroke={isRace ? "#a8402f" : "#1e3568"} strokeWidth="2.4" fill="none" />
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={!hasRedis ? "#d6cfc4" : isExpire ? "#1e3568" : "#7b2541"}
                strokeWidth={hasRedis ? "2.4" : "1.5"}
                strokeDasharray={!hasRedis ? "5 4" : undefined}
                fill="none"
              />
              <path
                d="M 326 132 L 404 132"
                stroke={hasPay ? "#244019" : "#d6cfc4"}
                strokeWidth={hasPay ? "2.3" : "1.5"}
                strokeDasharray={hasPay ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={isRace ? "#a8402f" : "#4f3285"}
                strokeWidth={isRace || hasUnique ? "2.4" : "1.7"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={isRace ? "#a8402f" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasRedis && (
                <circle r="4.3" fill={isExpire ? "#1e3568" : "#7b2541"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasPay && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {(isRace || hasUnique) && (
                <circle r="4.3" fill={isRace ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Fans / Virtual Queue */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={isRace ? "#fce0dc" : hasQueue ? "#fff3d6" : "#dfebf9"}
                stroke={isRace ? "#a8402f" : hasQueue ? "#b7852b" : "#2a2622"}
                strokeWidth={idx === 1 || isRace ? "2.2" : "1.8"}
              />
              <image href="/icons/ticket/seat-grid.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={isRace ? "#7c271b" : "#6b4910"}>
                {hasQueue ? "Virtual Queue" : "100K Fans"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={isRace ? "#a8402f" : "#b7852b"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={isRace ? "#a8402f" : "#6b4910"}>
                {hasQueue ? "Admit 2K/s ✓" : "Raw Flood ⚠"}
              </text>

              {/* Center: Booking Service */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">Booking Service</text>
              <rect
                x="206"
                y="160"
                width="108"
                height="30"
                rx="9"
                fill={isRace ? "#fce0dc" : "#e2f2d7"}
                stroke={isRace ? "#a8402f" : "#244019"}
                strokeWidth="1.3"
              />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isRace ? "#a8402f" : "#244019"}>
                {step.status}
              </text>

              {/* Top-Right: Redis Seat Lock */}
              <g opacity={hasRedis ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill={isExpire ? "#dfebf9" : "#fde9ef"}
                  stroke={isExpire ? "#1e3568" : "#7b2541"}
                  strokeWidth={idx === 2 || isExpire ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill={isExpire ? "#1e3568" : "#7b2541"}>
                  {isExpire ? "Redis TTL Auto-Expire (600s)" : "Redis Seat Lock (10-Min TTL)"}
                </text>
                <text x="420" y="60" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  {isExpire
                    ? "Unpaid hold vanishes → Seat A3 opens again ✓"
                    : "SET hold:E1:A3 user_1 NX EX 600 · 1 winner"}
                </text>
              </g>

              {/* Middle-Right: Payment Gateway */}
              <g opacity={hasPay ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 4 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#244019">
                  Payment Gateway (Stripe / Adyen)
                </text>
                <text x="420" y="140" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  Idempotency key → Webhook confirms BOOKED
                </text>
              </g>

              {/* Bottom-Right: SQL Database */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={isRace ? "#fce0dc" : "#f2eaf9"}
                stroke={isRace ? "#a8402f" : "#4f3285"}
                strokeWidth={isRace || idx === 3 ? "2.2" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.2" fontWeight="800" fill={isRace ? "#7c271b" : "#4f3285"}>
                {hasUnique ? "SQL Database · UNIQUE (event_id, seat_id)" : "SQL Database (No Lock Guard!)"}
              </text>
              <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke={isRace ? "#a8402f" : "#4f3285"} strokeWidth="1.3" />
              <text x="533" y="230" textAnchor="middle" fontSize="9.3" fontWeight="800" fill={isRace ? "#a8402f" : "#4f3285"}>
                {isRace
                  ? "Fan A & Fan B both write Seat A3! ✕"
                  : "ACID Transaction · Final Source of Truth ✓"}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Virtual Queue</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis SET NX</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Payment Confirm</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />SQL UNIQUE Key</span>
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
 * 4. STEP 6 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Pessimistic vs Opt",
    state: "Lock on hot seats",
    tone: "info" as const,
    title: "1/4 · Pessimistic vs Optimistic",
    sub: "Upfront lock vs version-check retry",
    points: [
      "Optimistic (version col) fails 99% on hot concerts",
      "Pessimistic hold locks seat upfront for 10 min",
      "Best for concerts: Pessimistic Redis + SQL UNIQUE",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Optimistic locking (checking a version column on commit) causes massive retry storms when 1,000 fans chase the same front-row seat. Pessimistic upfront holds (Redis SET NX or SQL SELECT FOR UPDATE) pick 1 winner immediately and save wasted payment attempts!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Redis vs SQL Row",
    state: "Fast hold + ACID DB",
    tone: "ok" as const,
    title: "2/4 · Redis Lock vs SQL Row Lock",
    sub: "In-memory TTL vs Database row lock",
    points: [
      "SQL FOR UPDATE ties up DB connections for seconds",
      "Redis SET NX EX 600 holds in ~1 ms + auto-expires",
      "Pair Redis hold with SQL UNIQUE on final commit",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Holding a SQL (Structured Query Language) row lock across a 10-minute checkout would exhaust database connection pools instantly. Use Redis SET NX EX 600 for the fast 10-minute hold, and use SQL UNIQUE (event_id, seat_id) as the durable ACID safety net at payment commit.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Queue vs Crash",
    state: "Waiting room wins",
    tone: "warn" as const,
    title: "3/4 · Waiting Room vs Direct Hit",
    sub: "Controlled admission vs DB meltdown",
    points: [
      "Direct 100K/s spike crashes checkout for everyone",
      "Virtual Queue caps active shoppers to ~2K/sec",
      "Fair FIFO tokens stop refresh bots from winning",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Letting 100,000 fans hit the seat map and database simultaneously causes cascading timeouts so nobody can buy tickets. A Virtual Waiting Room at the edge keeps checkout fast for admitted buyers while showing queued fans a live position.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Pay Timeout",
    state: "Late webhook guard",
    tone: "db" as const,
    title: "4/4 · Payment Timeout & Late Webhook",
    sub: "What if payment arrives at 10:02?",
    points: [
      "Hold expires at 10:00 → Fan B may grab Seat A3",
      "Add 60s grace buffer before releasing seat to UI",
      "If late webhook arrives after resale → auto-refund!",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Classic senior follow-up: what if Fan A's payment succeeds at 10:02 right after the 10-minute hold expired? Keep a 60-second hidden grace buffer (show 10:00 in UI, expire Redis at 11:00), and if a webhook still arrives after the seat was resold, automatically trigger a full refund!",
    anchor: { x: 505, y: 256 },
  },
];

export function TicketTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Nail the 4 trade-offs interviewers always probe: Pessimistic vs Optimistic locking, Redis Lock vs SQL Row Lock, Virtual Waiting Room vs Direct Hit, and Payment Timeout grace buffers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Ticket Booking Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Design trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Pessimistic vs Optimistic, Redis Lock vs SQL Row, Waiting Room vs Crash, and Payment Timeout">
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
 * 5. STEP 7 — CHOOSE THE RIGHT TICKETING PROFILE (moments: 4)
 * ========================================================================== */

const TICKET_CHOOSE_CASES = [
  {
    id: "concert",
    title: "1 · Stadium Concert",
    signal: "1M fans chasing 50K seats at 10:00 AM — extreme flash burst",
    winner: "queue" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Queue + Redis + SQL",
    winnerTools: "Waiting Room · Redis TTL · SQL UNIQUE",
    why: "Extreme 100K/sec contention demands the full 3-layer defense: a Virtual Waiting Room to meter traffic, Redis SET NX EX 600 for 10-minute seat holds, and SQL UNIQUE (event_id, seat_id) for zero double-bookings.",
    switchLater: "Relax the waiting room after the first 30 minutes once initial flash-sale demand drops below ~2,000 QPS.",
    queueNote: "Winner! Absorbs 100K/s burst + zero double seats",
    sqlNote: "DB melts under 1M fans refreshing at once",
    counterNote: "Cannot assign exact stadium sections & seat numbers",
  },
  {
    id: "movie",
    title: "2 · Movie Theater",
    signal: "200 seats per screen · steady weekend bookings · pick exact seats",
    winner: "sql" as const,
    winnerTone: "server" as const,
    winnerLabel: "Redis Hold + SQL ACID",
    winnerTools: "Redis 10-Min Hold · SQL UNIQUE · No Queue",
    why: "Most movie shows don't have 1M-fan drops, so skip the annoying Waiting Room! Use a lightweight Redis 10-minute seat hold (or SQL status + hold_until with row-level lock) plus a UNIQUE constraint.",
    switchLater: "Turn on the Virtual Waiting Room automatically only for blockbuster opening-night pre-sales.",
    queueNote: "Unnecessary friction for a quiet Tuesday matinee",
    sqlNote: "Winner! Instant seat map + clean 10-min hold",
    counterNote: "Cinema fans need exact row/aisle seats, not a count",
  },
  {
    id: "flight",
    title: "3 · Flight Seats",
    signal: "Airline inventory · strict fare rules · rare deliberate overbooking",
    winner: "sql" as const,
    winnerTone: "client" as const,
    winnerLabel: "SQL ACID + Saga",
    winnerTools: "ACID Ledger · GDS Sync · Idempotent Pay",
    why: "Airlines coordinate multi-leg itineraries, fare buckets, and external GDS (Global Distribution System) partners. Strong SQL ACID transactions + idempotent payment sagas ensure every ticketed passenger is accounted for.",
    switchLater: "Add an edge queue only during rare holiday flash-fare promos where traffic spikes 50×.",
    queueNote: "Rarely needed — flight searches are steady, not 1-sec drops",
    sqlNote: "Winner! Multi-leg ACID consistency + payment saga",
    counterNote: "Cannot enforce cabin classes & specific seat assignments",
  },
  {
    id: "meetup",
    title: "4 · Free Meetup RSVP",
    signal: "General admission (150 spots, no seat map, no payment step)",
    winner: "counter" as const,
    winnerTone: "db" as const,
    winnerLabel: "Atomic Counter Only",
    winnerTools: "Redis DECR / SQL CHECK(spots >= 0)",
    why: "Without assigned seats or a 10-minute credit-card flow, you don't need a two-phase hold! One atomic Redis DECR (or SQL UPDATE events SET spots = spots - 1 WHERE spots > 0) books the RSVP in a single round-trip.",
    switchLater: "Upgrade to two-phase holds with TTL only if the meetup starts charging paid tickets with assigned seating.",
    queueNote: "Overkill for a 150-person community event",
    sqlNote: "Two-phase seat holds add complexity with no payment",
    counterNote: "Winner! Single atomic decrement — simple & fast ✓",
  },
] as const;

export function TicketChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TICKET_CHOOSE_CASES.length - 1);
  const c = TICKET_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "queue",
      label: "Waiting Room + Redis Lock + SQL UNIQUE",
      icon: "/icons/ticket/seat-grid.jpg",
      y: 18,
      note: c.queueNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "queue",
    },
    {
      key: "sql",
      label: "Direct Seat Hold + SQL ACID Transaction",
      icon: "/icons/ticket/hold-timer.jpg",
      y: 74,
      note: c.sqlNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "sql",
    },
    {
      key: "counter",
      label: "Single Atomic Counter (No Seat Map)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.counterNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "counter",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world booking scenarios (Stadium Concert, Movie Theater, Flight Seats, Free Meetup RSVP) to the right locking and queueing architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {TICKET_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning ticket booking pattern comparison for ${c.title}`}>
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
 * 6. STEP 8 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Ticket Booking Hub: Start with the core insight — storage is tiny (~5 MB per stadium), so the real problem is 100K/sec flash contention and zero double-bookings. Walk the 3 branches: Seat Hold Lock (Redis + SQL UNIQUE), Flash Traffic Queue, and Payment & Expiry Recovery.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Double Booking",
    say: "Point at Branch 1 (Zero Double-Booking): Use a two-phase booking flow. Phase 1 acquires an atomic Redis lock (SET hold:E1:A3 user_1 NX EX 600) so only ONE buyer holds the seat for 10 minutes. Phase 2 commits in SQL with a UNIQUE (event_id, seat_id) constraint as an ACID safety net.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Flash Traffic",
    say: "Point at Branch 2 (Flash-Sale Queue): When 1M fans hit a 50K-seat concert at 10:00 AM (100K/sec clicks), put a Virtual Waiting Room at the CDN / API Gateway edge. Serve cached seat maps and admit ~2,000 fans/sec with signed queue tokens so the SQL Database never melts.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Payment Fails",
    say: "Point below Branch 3 wire: Always attach an idempotency key to every payment attempt so retries never double-charge. If a card declines (typo or insufficient funds), keep the user's 10-minute hold alive so they can try another card right away — only release if they cancel or the timer expires.",
    anchor: { x: 266, y: 196 },
  },
  {
    label: "Q4 · Expired Hold",
    say: "Point at Branch 3 (Payment & Expiry): If a buyer closes their laptop, Redis TTL (Time To Live) automatically expires the hold after 630s (10 min + 30s grace buffer) and a sweeper cleans stale PENDING rows. Auto-refund if a late payment webhook arrives after resale!",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you guarantee ZERO double-bookings under concurrency?",
    a: "Two-phase flow: atomic Redis SET NX EX 630 grants one 10-minute hold (+30s grace), backed by a SQL UNIQUE (event_id, seat_id) ACID constraint on final commit.",
  },
  {
    tab: 2,
    q: "Q2 · How do you survive 100,000 fans clicking at 10:00 AM sharp?",
    a: "Edge Virtual Waiting Room meters 100K/sec bursts down to ~2,000 admitted buyers/sec using signed tokens, while CDN/Redis serves seat-map reads.",
  },
  {
    tab: 3,
    q: "Q3 · What happens if payment fails or the user clicks Pay twice?",
    a: "Idempotency keys prevent double-charging on retries; on card decline, keep the 10-minute hold alive so they can retry another card without losing Seat A3.",
  },
  {
    tab: 4,
    q: "Q4 · What if a buyer abandons checkout or a payment webhook arrives late?",
    a: "Redis TTL auto-releases abandoned holds after 10 min; keep a 30s hidden grace buffer (EX 630) and trigger an automatic refund if a late webhook arrives post-resale.",
  },
] as const;

const PITCH_30S =
  "A Ticket Booking System has tiny storage (~5 MB per 50,000-seat stadium) but extreme flash-sale contention: up to 100,000 clicks/sec when a concert drops. To survive the spike, I put a Virtual Waiting Room at the edge that meters traffic to ~2,000 admitted buyers/sec with signed queue tokens while serving seat-map reads from Redis. To guarantee zero double-bookings, I use a two-phase hold-and-confirm design: tapping a seat runs an atomic Redis SET NX EX 630 (10-minute Time To Live + 30s grace buffer) so exactly one fan holds the seat, and once the idempotent payment webhook succeeds, an ACID SQL transaction commits BOOKED protected by a UNIQUE (event_id, seat_id) constraint. Abandoned holds auto-expire via Redis TTL, and auto-refund handles late payment webhooks cleanly.";

const MEMORY_PILLS = [
  "~5 MB / Stadium · Contention > Disk",
  "100K/s Burst → 2K/s Virtual Queue",
  "Redis SET NX EX 630 = 1-Winner Hold",
  "SQL UNIQUE (event_id, seat_id) Net",
  "Idempotent Payment + 30s Grace Buffer",
  "TTL Auto-Expire Releases Abandoned Seats",
];

export function TicketInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showLock = idx === 0 || idx === 1;
  const showQueue = idx === 0 || idx === 2;
  const showPay = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Ticket Booking whiteboard: connect the core Booking Hub to Zero Double-Booking (Redis Hold + SQL UNIQUE), Flash-Sale Queue (100K/s → 2K/s), and Payment &amp; TTL Expiry Recovery.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Ticket Booking hub to Zero Double-Booking lock, Flash-Sale Virtual Queue, and Payment and Expiry recovery">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Ticket Booking Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/ticket/seat-grid.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Ticket Booking</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">50K Seats · 100K/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showLock ? "#b7852b" : "#d6cfc4"} strokeWidth={showLock ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showQueue ? "#244019" : "#d6cfc4"} strokeWidth={showQueue ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showPay ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showPay ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showLock && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showQueue && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showPay && idx !== 3 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 Idempotency badge on Branch 3 wire */}
          {idx === 3 && (
            <g>
              <rect x="190" y="172" width="152" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="187" textAnchor="middle" fontSize="9.0" fontWeight="800" fill="#6b4910">
                Idempotent Pay + Keep Hold
              </text>
            </g>
          )}

          {/* Branch 1: Zero Double-Booking */}
          <g opacity={showLock ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/ticket/hold-timer.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Zero Double-Booking</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Redis SET NX (10m) + SQL UNIQUE</text>
          </g>

          {/* Branch 2: Flash-Sale Queue */}
          <g opacity={showQueue ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/ticket/seat-grid.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Flash-Sale Queue</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">100K/s → 2K/s Waiting Room Tokens</text>
          </g>

          {/* Branch 3: Payment & Expiry */}
          <g opacity={showPay ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Payment &amp; Expiry</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Idempotent Pay · TTL · Auto-Refund</text>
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
          <small>Step 1 · Frame Contention</small>
          <span>~5 MB per stadium is tiny — the hard problem is 100K/s flash clicks chasing 50K seats.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Two-Phase Lock</small>
          <span>Redis SET NX EX 600 holds Seat A3 for 10 min; SQL UNIQUE (event_id, seat_id) confirms ACID booking.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Queue &amp; Recover</small>
          <span>Virtual Waiting Room meters 2K/s; idempotency keys, TTL auto-expire, and 60s grace buffer guard edge cases.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I separate fast 10-minute seat holds in Redis (SET NX EX 600) from durable ACID booking commits in SQL protected by a UNIQUE (event_id, seat_id) constraint, put a Virtual Waiting Room in front to meter 100K/sec drops to 2K/sec, and handle late payment webhooks with a 60-second grace buffer and auto-refund.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will hold a SQL SELECT FOR UPDATE database transaction open for 10 minutes while the user types their credit card, and rely on eventual consistency for seat availability.&rdquo;
        </div>
      </div>
    </div>
  );
}
