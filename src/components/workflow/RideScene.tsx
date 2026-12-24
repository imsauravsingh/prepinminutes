"use client";

/*
 * Bespoke white-stage visual scenes for Design Ride-Sharing (Uber) (ride-sharing-dispatch):
 *   0. RideIntroScene      (Step 1, moments: 4) — End-user intro: The Pain, Set Pickup, Match Nearby, Live Tracking
 *   1. RidePillarsScene    (Step 2, moments: 2) — Live Driver Location (Geo Index) vs Trip Dispatch & Match (State)
 *   2. RideSizingScene     (Step 3, moments: 6) — Scope, 1M Drivers, 250K GPS Pings/s, H3 Hex Cells, Match SLA, Trip Storage
 *   3. RideArchScene       (Step 4, moments: 6) — Naive SQL Distance, Quadtree/H3 Grid, Redis Geo Index, Dispatch Lock, ETA Routing, Surge Pricing
 *   4. RideTradeoffsScene  (Step 5, moments: 4) — Geohash vs H3 vs Quadtree, Broadcast vs Serial Offer, Surge Zones, Driver Offline
 *   5. RideChooseScene     (Step 6, moments: 4) — City Uber Rush, Airport Queue, Food Delivery Batch, Scheduled Ride
 *   6. RideInterviewScene  (Step 7, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./RideScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A RIDE-SHARING APP? (Dual-Phone Live City-Map Demo)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Set Pickup", "3 · Match Nearby", "4 · Live Tracking"] as const;

const INTRO_TRIPS = [
  {
    label: "Airport",
    pickup: "MG Road",
    dropoff: "Airport T2",
    dist: "12 km",
    rideMin: "22 min",
    goFare: "$24",
    xlFare: "$34",
    dropX: 224,
    dropY: 32,
  },
  {
    label: "Cafe",
    pickup: "Main St",
    dropoff: "Roast Cafe",
    dist: "3 km",
    rideMin: "7 min",
    goFare: "$8",
    xlFare: "$13",
    dropX: 214,
    dropY: 112,
  },
  {
    label: "Office",
    pickup: "Oak Gate",
    dropoff: "Tech Hub",
    dist: "7 km",
    rideMin: "15 min",
    goFare: "$14",
    xlFare: "$21",
    dropX: 230,
    dropY: 66,
  },
] as const;

function CarGlyph({ color = "#2a2622", label }: { color?: string; label?: string }) {
  return (
    <g>
      <rect x="-11" y="-6.5" width="22" height="13" rx="4.5" fill={color} stroke="#2a2622" strokeWidth="1.4" />
      <rect x="-6" y="-4" width="10" height="8" rx="2" fill="#dfebf9" stroke="#2a2622" strokeWidth="0.7" />
      <circle cx="8" cy="-3.5" r="1.1" fill="#fff3d6" />
      <circle cx="8" cy="3.5" r="1.1" fill="#fff3d6" />
      {label && (
        <text x="0" y="-10" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#2a2622">
          {label}
        </text>
      )}
    </g>
  );
}

function RiderStandingGlyph({ x, y, waving }: { x: number; y: number; waving?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* soft pulse beacon when waiting/requesting */}
      <circle r="12" fill="rgba(30, 53, 104, 0.14)">
        <animate attributeName="r" values="9;20;9" dur="1.9s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.7;0.05;0.7" dur="1.9s" repeatCount="indefinite" />
      </circle>
      {/* tiny standing person */}
      <circle cx="0" cy="-12" r="4.2" fill="#1e3568" stroke="#fff" strokeWidth="1.2" />
      <path d="M-4.5,-7 L4.5,-7 L5.5,2 L-5.5,2 Z" fill="#1e3568" stroke="#fff" strokeWidth="1.1" />
      {waving && (
        <path d="M4.5,-5 L10,-12" stroke="#a8402f" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="-12 4.5 -5;18 4.5 -5;-12 4.5 -5" dur="0.9s" repeatCount="indefinite" />
        </path>
      )}
      <circle cx="0" cy="4" r="2.6" fill="#2a2622" />
    </g>
  );
}

export function RideIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [tripIdx, setTripIdx] = useState(0);
  const [tier, setTier] = useState<"go" | "xl">("go");
  const [override, setOverride] = useState<{
    at: number;
    requested?: boolean;
    accepted?: boolean;
    skipped?: boolean;
  } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isRequested = cur?.requested ?? step >= 1;
  const isAccepted = cur?.accepted ?? step >= 2;
  const isArriving = step >= 3;
  const isSkipped = cur?.skipped ?? false;

  const activeTrip = INTRO_TRIPS[tripIdx];
  const fare = tier === "go" ? activeTrip.goFare : activeTrip.xlFare;
  const focusDriver = step === 2 || (step === 1 && isRequested && !isAccepted);

  const handleRequest = () => {
    setOverride({ at: step, requested: true, accepted: false, skipped: false });
    if (step === 0) onPick?.(1);
  };

  const handleAccept = () => {
    setOverride({ at: step, requested: true, accepted: true, skipped: false });
    onPick?.(step < 2 ? 2 : 3);
  };

  const handleSkip = () => {
    setOverride({ at: step, requested: true, accepted: false, skipped: true });
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          See how <b>Uber / Ola</b> actually works on <b>two real phones</b> — a rider standing on the street and a nearby driver cruising past. Tap destinations, request a cab, or accept the ride on Maya&apos;s phone!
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
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.dualPhoneGrid}>
          {/* LEFT SMARTPHONE: RIDER APP (Uber / Ola Style) */}
          <div
            className={s.mobileDevice}
            data-focus={!focusDriver}
            data-point-now={!focusDriver ? "" : undefined}
            data-point-under={!focusDriver ? "" : undefined}
            onClick={() => onPick?.(step === 3 ? 3 : step === 0 ? 1 : step)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Rider App</span>
                <span className={s.rolePill} data-tone={isArriving ? "online" : isAccepted ? "ping" : undefined}>
                  {isArriving ? "Arriving" : isAccepted ? "Matched" : isRequested ? "Finding car" : "Street curb"}
                </span>
              </div>

              {/* LIVE ANIMATED CITY MAP */}
              <svg
                className={s.mapCanvas}
                viewBox="0 0 264 136"
                role="img"
                aria-label="Live city map with moving cars, standing rider at pickup pin, and route to destination"
              >
                {/* City blocks & park */}
                <rect x="0" y="0" width="264" height="136" fill="#f3efe6" />
                <rect x="10" y="10" width="66" height="44" rx="7" fill="#e2f2d7" stroke="#c8dcba" strokeWidth="1" />
                <rect x="92" y="10" width="84" height="44" rx="7" fill="#ebe4d7" />
                <rect x="192" y="10" width="62" height="44" rx="7" fill="#dfebf9" stroke="#bfd3ed" strokeWidth="1" />
                <rect x="10" y="72" width="66" height="54" rx="7" fill="#ebe4d7" />
                <rect x="92" y="72" width="84" height="54" rx="7" fill="#ebe4d7" />
                <rect x="192" y="72" width="62" height="54" rx="7" fill="#e2f2d7" stroke="#c8dcba" strokeWidth="1" />

                {/* White street grid */}
                <path d="M 0 63 L 264 63" stroke="#fff" strokeWidth="10" />
                <path d="M 84 0 L 84 136" stroke="#fff" strokeWidth="9" />
                <path d="M 184 0 L 184 136" stroke="#fff" strokeWidth="9" />

                {/* Trip route dashed line (once picked/requested) */}
                {step >= 1 && (
                  <path
                    d={`M 84 63 L 184 63 L 184 ${activeTrip.dropY} L ${activeTrip.dropX} ${activeTrip.dropY}`}
                    stroke="#1e3568"
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}

                {/* Other background cruising cars (kept off pickup center) */}
                <g opacity="0.65">
                  <CarGlyph color="#fee6cc" />
                  <animateMotion dur="8.5s" repeatCount="indefinite" begin="-3s" path="M 184 128 L 184 12" />
                </g>

                {/* Maya's car: drives past in step 0, approaches rider in step 2–3! */}
                {step === 0 && (
                  <g>
                    <CarGlyph color="#fff3d6" label="Free cab" />
                    <animateMotion dur="4.2s" repeatCount="indefinite" path="M 248 63 L 16 63" />
                  </g>
                )}
                {step === 1 && (
                  <g transform="translate(156, 63)">
                    <CarGlyph color="#fff3d6" label="Maya · 0.6km" />
                  </g>
                )}
                {step === 2 && (
                  <g>
                    <CarGlyph color="#e2f2d7" label="Maya · 2m" />
                    <animateMotion dur="3.4s" repeatCount="indefinite" path="M 182 63 L 122 63" />
                  </g>
                )}
                {step === 3 && (
                  <g>
                    <CarGlyph color="#e2f2d7" label="Arrived ✓" />
                    <animateMotion dur="3.2s" repeatCount="indefinite" path={`M 98 63 L 184 63 L 184 ${activeTrip.dropY} L ${activeTrip.dropX} ${activeTrip.dropY}`} />
                  </g>
                )}

                {/* Pickup curb dot on the road + Standing Rider waving on the curb above */}
                <circle cx="84" cy="63" r="4.2" fill="#1e3568" stroke="#fff" strokeWidth="1.4" />
                <RiderStandingGlyph x={84} y={48} waving={step === 0} />

                {/* Destination pin */}
                {step >= 1 && (
                  <g transform={`translate(${activeTrip.dropX}, ${activeTrip.dropY})`}>
                    <circle r="7" fill="#a8402f" stroke="#fff" strokeWidth="1.6" />
                    <text x="0" y="-10" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7c271b">
                      {activeTrip.label}
                    </text>
                  </g>
                )}
                <text x="84" y="84" textAnchor="middle" fontSize="7.6" fontWeight="800" fill="#1e3568">
                  You ({activeTrip.pickup})
                </text>
              </svg>

              {/* AUTHENTIC BOTTOM SHEET */}
              <div className={s.bottomSheet}>
                <div className={s.whereToBar}>
                  <span>📍 Where to?</span>
                  <span style={{ color: "#1e3568" }}>{activeTrip.dropoff} · {activeTrip.dist}</span>
                </div>

                <div className={s.destChips}>
                  {INTRO_TRIPS.map((t, i) => (
                    <button
                      key={t.label}
                      type="button"
                      className={s.destChip}
                      aria-pressed={tripIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTripIdx(i);
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {step === 0 && (
                  <>
                    <div className={s.driverOfferCard} data-tone="bad">
                      <div className={s.offerTitle}>
                        <span>⚠ Waving on the street</span>
                      </div>
                      <span className={s.offerMeta}>
                        Empty cabs cruise right past without seeing you. No upfront price or pickup ETA.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={s.uberBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRequest();
                      }}
                    >
                      Open App &amp; Request Ride →
                    </button>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className={s.rideTierRow}>
                      <button
                        type="button"
                        className={s.rideTierCard}
                        aria-pressed={tier === "go"}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTier("go");
                        }}
                      >
                        <span className={s.rideTierMeta}>
                          <span>Cab Go</span>
                          <small>2 min away</small>
                        </span>
                        <b>{activeTrip.goFare}</b>
                      </button>
                      <button
                        type="button"
                        className={s.rideTierCard}
                        aria-pressed={tier === "xl"}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTier("xl");
                        }}
                      >
                        <span className={s.rideTierMeta}>
                          <span>Cab XL</span>
                          <small>4 min away</small>
                        </span>
                        <b>{activeTrip.xlFare}</b>
                      </button>
                    </div>
                    <button
                      type="button"
                      className={s.uberBtn}
                      data-tone="warn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRequest();
                        onPick?.(2);
                      }}
                    >
                      Confirm {tier === "go" ? "Cab Go" : "Cab XL"} · {fare} →
                    </button>
                  </>
                )}

                {step === 2 && (
                  <div className={s.driverMatchedStrip}>
                    <div>
                      <b>Maya · Silver Sedan</b>
                      <div style={{ fontSize: "8.9px" }}>KA-01-42 · ★ 4.9 · {fare}</div>
                    </div>
                    <b>2 min</b>
                  </div>
                )}

                {step === 3 && (
                  <>
                    <div className={s.driverMatchedStrip}>
                      <div>
                        <b>✓ En route to {activeTrip.dropoff}</b>
                        <div style={{ fontSize: "8.9px" }}>{activeTrip.rideMin} · Auto-pay {fare}</div>
                      </div>
                      <b>LIVE</b>
                    </div>
                    <button
                      type="button"
                      className={s.uberBtn}
                      data-tone="ok"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPick?.(0);
                      }}
                    >
                      Book Another Ride ↺
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE LIVE SIGNAL BRIDGE */}
          <div className={s.signalBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={step === 0 ? "pain" : step === 1 ? "ping" : "gps"}
            >
              {step === 0 ? "No link" : step === 1 ? "Ping →" : "← GPS"}
            </span>
            <svg width="46" height="24" viewBox="0 0 46 24">
              <path
                d="M 4 12 L 42 12"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#b7852b" : "#244019"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {step >= 1 && (
                <circle r="3.6" fill={step === 1 ? "#b7852b" : "#244019"} stroke="#2a2622" strokeWidth="1">
                  <animateMotion
                    dur="1.4s"
                    repeatCount="indefinite"
                    path={step === 1 ? "M 4 12 L 42 12" : "M 42 12 L 4 12"}
                  />
                </circle>
              )}
            </svg>
            <span className={s.signalLabel}>
              {step === 0 ? "Missed" : step === 1 ? "0.6 km" : "4s live"}
            </span>
          </div>

          {/* RIGHT SMARTPHONE: DRIVER PARTNER APP (Maya) */}
          <div
            className={s.mobileDevice}
            data-driver="true"
            data-focus={focusDriver}
            data-point-now={focusDriver ? "" : undefined}
            data-point-under={focusDriver ? "" : undefined}
            onClick={() => onPick?.(step < 2 ? 2 : 3)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Driver App</span>
                <span className={s.rolePill} data-tone={isRequested && !isAccepted ? "ping" : "online"}>
                  {isArriving ? "On trip" : isAccepted ? "To pickup" : isRequested ? "New ping!" : "● Online"}
                </span>
              </div>

              {/* DRIVER NAVIGATION MAP */}
              <svg
                className={s.mapCanvas}
                viewBox="0 0 264 136"
                role="img"
                aria-label="Driver phone navigation map showing Maya's car and nearby pickup alert"
              >
                <rect x="0" y="0" width="264" height="136" fill="#edf2f7" />
                <rect x="14" y="12" width="70" height="44" rx="7" fill="#dde7f2" />
                <rect x="102" y="12" width="72" height="44" rx="7" fill="#e2f2d7" />
                <rect x="192" y="12" width="58" height="44" rx="7" fill="#dde7f2" />
                <rect x="14" y="74" width="70" height="50" rx="7" fill="#dde7f2" />
                <rect x="102" y="74" width="148" height="50" rx="7" fill="#dde7f2" />

                <path d="M 0 64 L 264 64" stroke="#fff" strokeWidth="10" />
                <path d="M 92 0 L 92 136" stroke="#fff" strokeWidth="9" />
                <path d="M 182 0 L 182 136" stroke="#fff" strokeWidth="9" />

                {(step === 1 || step === 2) && (
                  <path
                    d="M 178 64 L 92 64"
                    stroke={step === 1 ? "#b7852b" : "#244019"}
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    fill="none"
                  />
                )}

                {step >= 1 && (
                  <g transform="translate(92, 64)">
                    <circle r="13" fill="rgba(183, 133, 43, 0.22)">
                      <animate attributeName="r" values="9;22;9" dur="1.6s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.8;0.05;0.8" dur="1.6s" repeatCount="indefinite" />
                    </circle>
                    <circle r="6" fill="#1e3568" stroke="#fff" strokeWidth="1.5" />
                    <text x="0" y="21" textAnchor="middle" fontSize="7.8" fontWeight="800" fill="#1e3568">
                      Pickup
                    </text>
                  </g>
                )}

                {step === 0 && (
                  <g>
                    <CarGlyph color="#fff3d6" label="Maya (idle)" />
                    <animateMotion dur="5s" repeatCount="indefinite" path="M 244 64 L 20 64" />
                  </g>
                )}
                {step === 1 && (
                  <g transform="translate(178, 64)">
                    <CarGlyph color="#fff3d6" label="You are here" />
                  </g>
                )}
                {step >= 2 && (
                  <g>
                    <CarGlyph color="#e2f2d7" label={isArriving ? "With rider" : "0.6 km"} />
                    <animateMotion
                      dur="3.4s"
                      repeatCount="indefinite"
                      path={isArriving ? "M 92 64 L 244 64" : "M 182 64 L 106 64"}
                    />
                  </g>
                )}
              </svg>

              {/* DRIVER BOTTOM CARD */}
              <div className={s.bottomSheet}>
                {step === 0 && (
                  <div className={s.driverOfferCard} data-tone="idle">
                    <div className={s.offerTitle}>
                      <span>Maya · Driving around</span>
                      <span className={s.rolePill} data-tone="online">Free</span>
                    </div>
                    <span className={s.offerMeta}>
                      Drove right past the waving rider! Without a live app connection, neither person knows the other is 1 block away.
                    </span>
                  </div>
                )}

                {step === 1 && (
                  <div className={s.driverOfferCard} data-tone={isSkipped ? "bad" : undefined}>
                    <div className={s.offerTitle}>
                      <span>{isSkipped ? "Passed to next car…" : "New Ride Request!"}</span>
                      <b>{fare}</b>
                    </div>
                    <span className={s.offerMeta}>
                      {isSkipped
                        ? "Another nearby driver receives the ring within seconds."
                        : `${activeTrip.pickup} → ${activeTrip.dropoff} (${activeTrip.dist} · 0.6 km away)`}
                    </span>
                    <div className={s.offerBtnRow}>
                      <button
                        type="button"
                        className={s.acceptBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccept();
                        }}
                      >
                        Accept Ride ✓
                      </button>
                      <button
                        type="button"
                        className={s.skipBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSkip();
                        }}
                      >
                        Skip
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className={s.driverOfferCard} data-tone="ok">
                    <div className={s.offerTitle}>
                      <span>✓ Ride Locked to Maya</span>
                      <b>2 min</b>
                    </div>
                    <span className={s.offerMeta}>
                      Navigate straight to <b>{activeTrip.pickup}</b>. No other driver can grab this rider!
                    </span>
                  </div>
                )}

                {step === 3 && (
                  <div className={s.driverOfferCard} data-tone="ok">
                    <div className={s.offerTitle}>
                      <span>✓ Rider Picked Up!</span>
                      <b>{fare}</b>
                    </div>
                    <span className={s.offerMeta}>
                      Live route to <b>{activeTrip.dropoff}</b> · Fare deposits automatically at drop-off.
                    </span>
                  </div>
                )}

                <div className={s.whereToBar} style={{ marginTop: "2px", fontSize: "9.2px", color: "#5c534a" }}>
                  <span>Today: <b>6 trips</b> · ★ 4.9</span>
                  <span>Online 3h 20m</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>See cars live</span>
              <span className={s.introBenefitPill}>Upfront fare</span>
              <span className={s.introBenefitPill}>Instant pickup</span>
              <span className={s.introBenefitPill}>Safe trip sharing</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Uber</span>
              <span className={s.introAppPill}>Lyft</span>
              <span className={s.introAppPill}>Ola</span>
              <span className={s.introAppPill}>Grab</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the real Uber/Ola phone loop! Ready to see how engineers power it across millions of cars?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE PILLARS: LIVE DRIVER LOCATION vs TRIP DISPATCH (moments: 2)
 * ========================================================================== */

const RIDE_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Live Driver Location (Geo Index)",
    icon: "/icons/ride/hex-map.jpg",
    badge: "PUT /location",
    meta: "Ingest 250,000 GPS (Global Positioning System) pings/sec into an in-memory hexagonal map index",
    heading: "Live Driver Location (Geo Index) — At a glance",
    tag: "250K writes/sec · Ephemeral RAM",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like air-traffic radar tiles: every plane blips its fresh square every few seconds, and old blips fade away automatically.",
      },
      {
        label: "What happens",
        text: "1M active drivers send (lat, lng, status) every 4 seconds; Location Ingest maps coordinates to an H3 (Hexagonal Hierarchical Spatial Index) cell and updates Redis RAM (Random Access Memory).",
      },
      {
        label: "Traffic & budget",
        text: "250,000 updates/sec is write-heavy and short-lived — storing only the latest coordinates with a 15-second TTL (Time To Live) keeps memory under ~2 GB (Gigabytes).",
      },
      {
        label: "Core guarantee",
        text: "Sub-5 ms (millisecond) nearby-driver queries by scanning only the rider's hex cell plus its 6 immediate neighbor rings (k-ring).",
      },
    ],
    pro: "Keeping live driver coordinates purely in sharded Redis RAM avoids hammering disk databases with 250,000 GPS writes every second.",
    con: "GPS jitter and drivers crossing cell borders require querying the center hex plus 6 neighbors so nearby cars are never missed.",
  },
  {
    id: "server" as const,
    title: "2 · Trip Dispatch & Match (State)",
    icon: "/icons/ride/car-pin.jpg",
    badge: "POST /trips",
    meta: "Atomically lock one free driver, manage trip state transitions, and persist durable receipts",
    heading: "Trip Dispatch & Match (State) — At a glance",
    tag: "ACID State · Zero Double-Booking",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a taxi stand dispatcher handing one physical key to one driver — nobody else can grab the same car until it returns.",
      },
      {
        label: "What happens",
        text: "Dispatch queries the Geo Index for top nearby drivers, ranks them by road ETA (Estimated Time of Arrival), acquires a 15-second Redis lock on the chosen driver, and writes the trip to an ACID (Atomicity, Consistency, Isolation, Durability) database.",
      },
      {
        label: "Traffic & budget",
        text: "Far lower QPS (Queries Per Second) than GPS pings (~5K–15K trip requests/sec globally), so strong consistency and durable writes are affordable.",
      },
      {
        label: "Core guarantee",
        text: "Zero double-dispatch: atomic Compare-And-Swap (CAS) / Redis SET NX lock ensures two riders never book the same driver simultaneously.",
      },
    ],
    pro: "Decoupling durable trip state from ephemeral GPS firehoses lets each system scale independently with the right database engine.",
    con: "If a driver ignores an offer or drops offline mid-dispatch, the 15-second lock must auto-expire and smoothly cascade to the next closest driver.",
  },
] as const;

export function RidePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RIDE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = RIDE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split Ride-Sharing into its two fundamentally different engines: an ultra-high-throughput ephemeral <b>Live Driver Location (Geo Index)</b> in RAM and a strongly consistent <b>Trip Dispatch &amp; Match (State)</b> engine.
        </span>
      </div>

      <div className={s.grid2}>
        {RIDE_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Live Driver Location flow: 1M drivers send 250K GPS pings per second to Location Ingest, converting to H3 Hex Cells stored in Redis RAM with 15s TTL">
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#7b2541" strokeWidth="2.4" fill="none" />
              <path d="M 556 59 L 592 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.0s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.0s" repeatCount="indefinite" begin="-0.6s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.3s" path="M 358 59 L 414 59" />
              </circle>

              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">1M Drivers</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">GPS every 4 sec</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">250K pings/sec</text>

              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">H3 Hex Mapper</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">(lat, lng) → Cell ID</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Res 9 · ~0.1 km²</text>

              <rect x="414" y="22" width="142" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="485" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">Redis Geo RAM</text>
              <text x="485" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">cell → [driver_ids]</text>
              <text x="485" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">15s TTL · No Disk</text>

              <rect x="592" y="26" width="76" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="630" y="53" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">&lt; 5 ms</text>
              <text x="630" y="71" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">k-ring</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Trip Dispatch flow: Rider requests trip, Dispatch queries k-ring drivers, acquires atomic Redis lock, and writes durable Trip state to ACID database">
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#b7852b" strokeWidth="2.4" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.4s" path="M 358 44 L 414 34" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 358 76 L 414 86" />
              </circle>

              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">POST /trips</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Rider pickup pin</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Match &lt; 2 sec</text>

              <rect x="210" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Dispatch Engine</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Rank by Road ETA</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Top-K candidates</text>

              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.4" fontWeight="800" fill="#6b4910">Atomic Lock: SET lock:driver NX EX 15</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Zero double-booking across concurrent riders ✓</text>

              <rect x="414" y="64" width="252" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#4f3285">Trip State DB (ACID Durable)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">REQUESTED → MATCHED → ON_TRIP → PAID</text>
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
    note: "Start every Uber interview with crisp scope: match riders to nearby drivers in under 2 seconds, stream live driver locations, compute road ETA (Estimated Time of Arrival) and surge pricing, and guarantee zero double-booking with strong dispatch locking.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1M Drivers",
    state: "Global active fleet",
    tone: "ok" as const,
    note: "Assume ~1,000,000 active online drivers worldwide during peak rush hour (and ~20M daily trips). Storing each driver's latest ID, coordinates, heading, and status (~128 bytes) takes only ~128 MB (Megabytes) of raw RAM (Random Access Memory) — easily fits in memory!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 250K Pings/s",
    state: "Write-heavy GPS",
    tone: "cache" as const,
    note: "1,000,000 active drivers sending a GPS (Global Positioning System) ping every 4 seconds = 250,000 location writes/sec! A traditional SQL (Structured Query Language) disk database would melt under 250K updates/sec — this proves why live locations MUST live in sharded Redis RAM.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · H3 Hex Cells",
    state: "Res 9 · ~0.1 km²",
    tone: "warn" as const,
    note: "Uber's H3 (Hexagonal Hierarchical Spatial Index) tiles the Earth into equal-area hexagons. At Resolution 9 (~0.1 km² per hex, ~174 m edge), querying 1 center cell + 6 neighbors (k-ring = 1) searches ~0.7 km² in O(1) hash lookups with equal distance to every neighbor!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Match SLA",
    state: "p99 < 2 sec",
    tone: "ok" as const,
    note: "Match SLA (Service Level Agreement): Geo lookup (< 5 ms) + Road ETA ranking (< 40 ms) + Atomic driver lock (< 5 ms) + push notification to driver phone (< 200 ms). The system pipeline finishes in ~250 ms — leaving the rest for human driver tap time!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Trip Storage",
    state: "~15 TB / year",
    tone: "db" as const,
    note: "20M trips/day × ~2 KB (Kilobytes) per trip record (rider, driver, polyline route, fare, timestamps) = ~40 GB/day ≈ ~15 TB (Terabytes)/year. Shard durable Trip DB by city_id + trip_id, and archive historical GPS breadcrumbs to cold object storage (S3).",
    anchor: { x: 340, y: 254 },
  },
];

export function RideSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 4 ? "server" : idx === 2 ? "cache" : idx === 3 ? "warn" : "db";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second Uber interview math: 1M active drivers sending 250,000 GPS (Global Positioning System) pings/sec into H3 hex cells, hitting a sub-2s match SLA (Service Level Agreement) while storing ~15 TB/year of durable trips.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing: 250K GPS Pings/s &amp; H3 Hex Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Ride-sharing capacity sizing diagram covering scope, 1M drivers, 250K GPS pings per second, H3 hex cells, match SLA budget, and trip storage">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Live Driver Tracking", d: "Ingest driver GPS every 4s into geo index" },
                    { t: "2. Rider-Driver Match", d: "Find closest free cars & lock 1 driver" },
                    { t: "3. Road ETA & Route", d: "Rank by real driving time, not straight line" },
                    { t: "4. Dynamic Surge", d: "Adjust price per hex cell on supply/demand" },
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
                    { t: "Fast Dispatch", d: "Match pipeline < 250 ms; p99 < 2 sec" },
                    { t: "Zero Double-Booking", d: "Strong atomic lock on driver acceptance" },
                    { t: "High Write Throughput", d: "Absorb 250,000 GPS pings/sec in RAM" },
                    { t: "City-Level Isolation", d: "Outage in London never breaks NYC" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1M DRIVERS */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="46" fontSize="12.4" fontWeight="800" fill="#2a2622">1,000,000 Online Drivers Fit Easily Inside RAM</text>

                  <rect x="40" y="68" width="180" height="106" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="130" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">1M Active Drivers</text>
                  <text x="130" y="118" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">Global peak rush hour</text>
                  <text x="130" y="140" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#1e3568">~20M trips / day</text>

                  <text x="242" y="126" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2a2622">×</text>

                  <rect x="264" y="68" width="170" height="106" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="349" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">128 Bytes / Car</text>
                  <text x="349" y="118" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">driver_id + lat + lng</text>
                  <text x="349" y="138" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">heading + status + H3</text>

                  <text x="456" y="126" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2a2622">=</text>

                  <rect x="478" y="68" width="162" height="106" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="559" y="98" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#244019">~128 MB RAM</text>
                  <text x="559" y="120" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#244019">(~2 GB w/ indexes)</text>
                  <text x="559" y="142" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">100% In-Memory ✓</text>

                  <rect x="40" y="192" width="600" height="42" rx="11" fill="#f5fbf0" stroke="#9ec57f" strokeWidth="1.4" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Key insight: Data size is tiny (~2 GB), so the real bottleneck is WRITE QPS (250K/s), not memory size!
                  </text>
                </>
              )}

              {/* STEP 3: 250K GPS PINGS/S */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="46" fontSize="12.4" fontWeight="800" fill="#2a2622">Write-Heavy Firehose: 250,000 GPS Pings/sec vs 5,000 Matches/sec</text>

                  {/* GPS Bar */}
                  <text x="40" y="84" fontSize="10.6" fontWeight="800" fill="#7b2541">Live GPS Writes (1M drivers ÷ 4s)</text>
                  <rect x="40" y="94" width="580" height="34" rx="10" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="330" y="116" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">250,000 writes/sec → Sharded Redis RAM (No Disk!)</text>

                  {/* Dispatch Bar */}
                  <text x="40" y="156" fontSize="10.6" fontWeight="800" fill="#1e3568">Trip Dispatch Requests (~20M/day peak)</text>
                  <rect x="40" y="166" width="120" height="34" rx="10" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="100" y="188" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#1e3568">~5K–15K / sec</text>
                  <text x="174" y="188" fontSize="10" fontWeight="700" fill="#4f473f">50× lower than GPS writes → ACID DB + Lock is easy!</text>

                  <rect x="40" y="212" width="600" height="26" rx="8" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="229" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    Adaptive ping rate: idle drivers ping every 4s; parked drivers every 15s; on-trip drivers every 2s.
                  </text>
                </>
              )}

              {/* STEP 4: H3 HEX CELLS */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="45" fontSize="12.2" fontWeight="800" fill="#6b4910">H3 Hexagonal Grid: Center Cell + 6 Equal-Distance Neighbors (k-ring = 1)</text>

                  {/* 7-hex cluster on left */}
                  {[
                    { cx: 170, cy: 132, main: true, label: "Rider" },
                    { cx: 170, cy: 84, main: false, label: "N1" },
                    { cx: 212, cy: 108, main: false, label: "N2" },
                    { cx: 212, cy: 156, main: false, label: "N3" },
                    { cx: 170, cy: 180, main: false, label: "N4" },
                    { cx: 128, cy: 156, main: false, label: "N5" },
                    { cx: 128, cy: 108, main: false, label: "N6" },
                  ].map((h) => {
                    const r = 24;
                    const pts = Array.from({ length: 6 }, (_, k) => {
                      const a = (Math.PI / 3) * k;
                      return `${(h.cx + r * Math.cos(a)).toFixed(1)},${(h.cy + r * Math.sin(a)).toFixed(1)}`;
                    }).join(" ");
                    return (
                      <g key={h.label}>
                        <polygon
                          points={pts}
                          fill={h.main ? "#fff3d6" : "#e2f2d7"}
                          stroke={h.main ? "#b7852b" : "#244019"}
                          strokeWidth={h.main ? "2.2" : "1.5"}
                        />
                        <text x={h.cx} y={h.cy + 3.5} textAnchor="middle" fontSize="9.4" fontWeight="800" fill={h.main ? "#6b4910" : "#244019"}>
                          {h.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Explanation cards on right */}
                  <rect x="290" y="66" width="350" height="50" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="306" y="87" fontSize="10.6" fontWeight="800" fill="#1e3568">1. Zero Diagonal Distortion</text>
                  <text x="306" y="104" fontSize="9.2" fontWeight="700" fill="#4f473f">Squares have 4 close + 4 far corners; hexes have 6 equal neighbors!</text>

                  <rect x="290" y="126" width="350" height="50" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="306" y="147" fontSize="10.6" fontWeight="800" fill="#244019">2. O(1) Hash Lookup (k-ring = 1)</text>
                  <text x="306" y="164" fontSize="9.2" fontWeight="700" fill="#4f473f">Query 7 hex IDs (~0.7 km²). Sparse suburb? Expand to k-ring = 2!</text>

                  <rect x="290" y="186" width="350" height="46" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="306" y="206" fontSize="10.4" fontWeight="800" fill="#6b4910">3. Built-in Surge &amp; Sharding Key</text>
                  <text x="306" y="222" fontSize="9.2" fontWeight="700" fill="#4f473f">Count riders vs free drivers inside each Resolution 7–8 hex cell.</text>
                </>
              )}

              {/* STEP 5: MATCH SLA */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="46" fontSize="12.4" fontWeight="800" fill="#244019">Sub-2-Second Match SLA Budget Breakdown</text>

                  {[
                    { name: "1. Redis H3 Geo Query (k-ring)", ms: "~5 ms", w: 68, fill: "#fde9ef", stroke: "#7b2541" },
                    { name: "2. Road ETA Ranking (Top 10 cars)", ms: "~40 ms", w: 165, fill: "#dfebf9", stroke: "#1e3568" },
                    { name: "3. Atomic Driver Lock (SET NX)", ms: "~5 ms", w: 68, fill: "#fff3d6", stroke: "#b7852b" },
                    { name: "4. Push Offer to Driver Phone", ms: "~180 ms", w: 295, fill: "#e2f2d7", stroke: "#244019" },
                  ].map((b, bi) => (
                    <g key={b.name}>
                      <text x="40" y={80 + bi * 40} fontSize="10.2" fontWeight="800" fill="#2a2622">{b.name}</text>
                      <rect x="266" y={65 + bi * 40} width={b.w} height="24" rx="8" fill={b.fill} stroke={b.stroke} strokeWidth="1.6" />
                      <text x={274 + b.w} y={81 + bi * 40} fontSize="10" fontWeight="800" fill={b.stroke}>{b.ms}</text>
                    </g>
                  ))}

                  <rect x="40" y="216" width="600" height="24" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="340" y="232" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                    Total backend dispatch latency: ~230 ms ✓ — leaves generous headroom inside the 2-second SLA!
                  </text>
                </>
              )}

              {/* STEP 6: TRIP STORAGE */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="46" fontSize="12.4" fontWeight="800" fill="#4f3285">Durable Trip Storage: ~15 TB/year Split by City Shard</text>

                  <rect x="40" y="68" width="188" height="106" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.7" />
                  <text x="134" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Trip DB (Hot)</text>
                  <text x="134" y="118" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">20M trips/day × 2 KB</text>
                  <text x="134" y="138" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">~40 GB/day · ~15 TB/yr</text>

                  <rect x="246" y="68" width="188" height="106" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="340" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">City Sharding</text>
                  <text x="340" y="118" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Partition by city_id</text>
                  <text x="340" y="138" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">NYC · London · Tokyo</text>

                  <rect x="452" y="68" width="188" height="106" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.7" />
                  <text x="546" y="96" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Cold GPS Archive</text>
                  <text x="546" y="118" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#4f473f">Kafka → S3 Parquet</text>
                  <text x="546" y="138" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">Disputes, ML &amp; ETA</text>

                  <rect x="40" y="192" width="600" height="42" rx="11" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.4" />
                  <text x="340" y="217" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Never store raw 4-second GPS pings in PostgreSQL — batch-stream them via Kafka to cheap object storage!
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope &amp; Cities</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />250K GPS Pings/s</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />H3 Hex Grid</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />15 TB/yr Trips</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Naive SQL",
    state: "~4,200 ms · Melts",
    tone: "bad" as const,
    latency: "~4,200 ms ✕",
    latencyTone: "bad" as const,
    note: "Naive SQL (Structured Query Language) distance scan: computing Haversine distance across 1,000,000 driver rows on disk while handling 250,000 updates/sec causes full table scans and lock contention. Match time explodes to seconds!",
    anchor: { x: 468, y: 254 },
  },
  {
    pill: "2 · H3 / Quadtree",
    state: "Spatial Partition",
    tone: "warn" as const,
    latency: "~80 ms",
    latencyTone: "warn" as const,
    note: "Replace full scans with a spatial grid! Quadtrees split busy downtown areas into smaller squares, while Uber's H3 (Hexagonal Hierarchical Spatial Index) tiles the map into equal-area hexagons so we only check 7 nearby cells instead of 1M drivers.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "3 · Redis Geo",
    state: "~5 ms · In RAM",
    tone: "ok" as const,
    latency: "~5 ms ✓",
    latencyTone: "server" as const,
    note: "Move live driver positions into sharded Redis RAM (Random Access Memory) keyed by city + H3 cell with a 15-second TTL (Time To Live). 250K GPS pings/sec write effortlessly in memory, and k-ring nearby lookups finish in under 5 ms!",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "4 · Dispatch Lock",
    state: "Zero Double-Book",
    tone: "ok" as const,
    latency: "~25 ms ✓",
    latencyTone: "server" as const,
    note: "What if two riders tap Request at the exact same millisecond? Dispatch runs atomic Redis SET lock:driver_42 trip_99 NX EX 15 (only 1 winner!) before writing the MATCHED trip to the ACID Trip Database. Zero double-booking!",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "5 · ETA Routing",
    state: "Road Graph · ~40 ms",
    tone: "info" as const,
    latency: "~65 ms ✓",
    latencyTone: "client" as const,
    note: "Straight-line distance lies when a river or highway sits between driver and rider! After Redis returns the top 15 nearby cars, the ETA (Estimated Time of Arrival) Service scores them on a real road graph (Contraction Hierarchies + live traffic) to pick the fastest arrival.",
    anchor: { x: 468, y: 178 },
  },
  {
    pill: "6 · Surge Pricing",
    state: "Per-Hex Balance",
    tone: "warn" as const,
    latency: "~70 ms ✓",
    latencyTone: "warn" as const,
    note: "A streaming Flink / Kafka job counts rider requests vs free drivers per H3 hex cell over a sliding 2-minute window. When demand spikes (e.g. concert ends), Surge Engine raises the cell multiplier (1.4×) to attract nearby drivers and balance wait times!",
    anchor: { x: 96, y: 20 },
  },
];

export function RideArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasGrid = idx >= 1;
  const hasRedis = idx >= 2;
  const hasLock = idx >= 3;
  const hasEta = idx >= 4;
  const hasSurge = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve Uber&apos;s architecture step by step: Naive SQL Distance (melts!) → Quadtree / H3 Grid → Redis Geo Index (~5 ms) → Atomic Dispatch Lock → Road ETA Routing → Real-Time Hex Surge Pricing.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Rider / Driver → Dispatch → Redis Geo / Lock / ETA</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Match: {step.latency}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated Uber dispatch architecture showing Rider and Driver clients, Dispatch and H3 Router, Redis Geo Index, Atomic Dispatch Lock, and Road ETA with Trip Database">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              <path d="M 142 132 L 194 132" stroke={hasSurge ? "#b7852b" : "#1e3568"} strokeWidth="2.4" fill="none" />
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={!hasRedis ? "#d6cfc4" : "#7b2541"}
                strokeWidth={hasRedis ? "2.4" : "1.5"}
                strokeDasharray={hasRedis ? undefined : "5 4"}
                fill="none"
              />
              <path
                d="M 326 132 L 404 132"
                stroke={hasLock ? "#244019" : "#d6cfc4"}
                strokeWidth={hasLock ? "2.4" : "1.5"}
                strokeDasharray={hasLock ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 || hasEta ? "2.4" : "1.7"}
                fill="none"
              />

              {/* Animated packets */}
              <circle r="4.3" fill={hasSurge ? "#b7852b" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasRedis && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasLock && (
                <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {(idx === 0 || hasEta) && (
                <circle r="4.3" fill={idx === 0 ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur={idx === 0 ? "2.2s" : "1.4s"} repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Rider & Driver Gateway */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasSurge ? "#fff3d6" : "#dfebf9"}
                stroke={hasSurge ? "#b7852b" : "#2a2622"}
                strokeWidth={hasSurge ? "2.2" : "1.8"}
              />
              <image href="/icons/ride/car-pin.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasSurge ? "#6b4910" : "#1e3568"}>
                {hasSurge ? "Surge + API" : "Riders & Cars"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={hasSurge ? "#b7852b" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasSurge ? "#6b4910" : "#4f473f"}>
                {hasSurge ? "1.4× Hex Surge" : "GPS + Trip Req"}
              </text>

              {/* Center: Dispatch & H3 Router */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/ride/hex-map.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                {hasGrid ? "H3 Dispatch" : "App Server"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={idx === 0 ? "#fce0dc" : "#e2f2d7"} stroke={idx === 0 ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: Redis Geo Index */}
              <g opacity={hasRedis ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 2 ? "2.3" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#7b2541">
                  Redis Geo Index (H3 Cells)
                </text>
                <text x="420" y="60" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  250K GPS pings/s · 15s TTL · k-ring &lt; 5 ms
                </text>
              </g>

              {/* Middle-Right: Atomic Dispatch Lock */}
              <g opacity={hasLock ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 3 ? "2.3" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#244019">
                  Atomic Dispatch Lock (SET NX)
                </text>
                <text x="420" y="140" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  15s driver lease · Zero double-booking ✓
                </text>
              </g>

              {/* Bottom-Right: ETA Routing + Trip DB */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={idx === 0 ? "#fce0dc" : "#f2eaf9"}
                stroke={idx === 0 ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 || idx === 4 ? "2.3" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                {idx === 0 ? "Naive SQL Table Scan (1M rows ✕)" : hasEta ? "Road ETA Engine + City Trip DB" : "Trip State DB (City Shards)"}
              </text>
              <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke={idx === 0 ? "#a8402f" : "#4f3285"} strokeWidth="1.3" />
              <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#4f3285"}>
                {idx === 0
                  ? "SELECT * WHERE dist < 3km → 4.2s!"
                  : hasEta
                    ? "Road Graph ETA (~40 ms) + ACID Trips"
                    : "trips (trip_id, driver_id, state)"}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis Geo (~5 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Dispatch Lock</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Road ETA &amp; Trip DB</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Hex Surge</span>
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
 * 4. STEP 5 — 4 KEY TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Geohash vs H3",
    state: "H3 hex wins",
    tone: "info" as const,
    title: "1/4 · Geohash vs H3 vs Quadtree",
    sub: "Picking the right spatial index",
    points: [
      "Geohash: fast prefix, but rectangular edge distortion",
      "Quadtree: adapts to density, harder to shard in Redis",
      "H3 Hex: 6 equal neighbors, ideal for k-ring & surge",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Geohash is simple in Redis GEO, but squares have 4 close edges and 4 far corners. Quadtrees handle uneven density well in memory but complicate distributed sharding. Uber built H3 hexagons because every neighbor is equidistant — perfect for both k-ring search and surge pricing!",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Broadcast vs Serial",
    state: "Serial w/ 15s lock",
    tone: "ok" as const,
    title: "2/4 · Broadcast vs Serial Offer",
    sub: "How to ping nearby drivers",
    points: [
      "Broadcast: ping 5 drivers at once → fastest, but 4 lose",
      "Serial: lock & offer #1 for 15s, then cascade to #2",
      "Hybrid: serial in dense cities; small batch in suburbs",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Broadcasting an offer to 5 drivers at once matches quickly, but 4 drivers get frustrated when the trip vanishes mid-tap. Serial offers with a 15-second lock keep driver morale high and stop race conditions — falling back to batched offers only in sparse low-supply suburbs.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Surge Zones",
    state: "Smoothed hexes",
    tone: "warn" as const,
    title: "3/4 · Surge Zones & Fairness",
    sub: "Avoid cliff-edge price jumps",
    points: [
      "Compute supply/demand per H3 cell on 2-min window",
      "Smooth borders with neighbor cells (no 1.0× → 2.5× cliff)",
      "Lock quoted fare for 2–3 min so rider never sees surprise",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "If one hex cell surges to 2.5× while the street across the border is 1.0×, riders walk 20 meters and drivers chase phantom surge. Smooth surge multipliers across neighboring hexes, update every 1–2 minutes, and freeze the quoted fare during checkout.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Driver Offline",
    state: "TTL + auto-reassign",
    tone: "db" as const,
    title: "4/4 · Driver Drops Offline",
    sub: "Survive tunnels & dead batteries",
    points: [
      "15s Redis TTL evicts silent drivers from Geo Index",
      "No heartbeat for 15s during offer → release lock & retry",
      "On-trip disconnect: buffer GPS locally & sync on reconnect",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Mobile networks drop in tunnels and parking garages! A 15-second TTL (Time To Live) automatically evicts stale drivers from Redis Geo so riders are never matched to ghost cars. If a driver loses signal after accepting, Dispatch detects missed heartbeats and auto-reassigns cleanly.",
    anchor: { x: 505, y: 256 },
  },
];

export function RideTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Master the 4 hard follow-up trade-offs interviewers probe: Geohash vs H3 vs Quadtree, Broadcast vs Serial Offers, Surge Zone Smoothing, and handling Offline Drivers.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Ride-Sharing Trade-Offs</span>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Geohash vs H3 vs Quadtree, Broadcast vs Serial Offer, Surge Zones, and Driver Offline recovery">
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
 * 5. STEP 6 — CHOOSE THE RIGHT DISPATCH PATTERN (moments: 4)
 * ========================================================================== */

const RIDE_CHOOSE_CASES = [
  {
    id: "rush",
    title: "1 · City Uber Rush",
    signal: "Dense downtown rush hour — thousands of riders & drivers moving fast",
    winner: "h3" as const,
    winnerTone: "server" as const,
    winnerLabel: "H3 + Road ETA",
    winnerTools: "H3 k-ring · Redis Lock · Serial Offer",
    why: "In dense cities, H3 Resolution 9 k-ring queries find 20+ nearby cars in < 5 ms, Road ETA avoids river/highway traps, and a 15-second Redis lock prevents double-booking.",
    switchLater: "Expand search to k-ring = 2 or 3 during late-night low-supply hours when fewer drivers are online.",
    h3Note: "Winner! Sub-5 ms hex lookup + real road ETA",
    fifoNote: "Wrong: drivers are scattered, not in 1 lot",
    batchNote: "Adds wait time riders hate during rush hour",
  },
  {
    id: "airport",
    title: "2 · Airport Queue",
    signal: "400 drivers waiting inside one airport geofence staging lot",
    winner: "fifo" as const,
    winnerTone: "client" as const,
    winnerLabel: "FIFO Staging Queue",
    winnerTools: "Geofence Polygon · Redis FIFO List",
    why: "Everyone in the airport lot has almost the exact same GPS distance! Pure distance matching would starve early arrivals, so switch to a strict FIFO (First-In, First-Out) queue gated by an airport geofence.",
    switchLater: "Add rematch optimization: let a driver who just dropped off at Departures skip the lot for an immediate Arrivals pickup.",
    h3Note: "Unfair: all 400 cars sit in the same hex cell",
    fifoNote: "Winner! Fair First-In, First-Out staging queue",
    batchNote: "Only needed for shared airport shuttles",
  },
  {
    id: "food",
    title: "3 · Food Delivery Batch",
    signal: "Restaurant prep takes 12 min — courier can carry 2 nearby orders",
    winner: "batch" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Batch / Windowed Match",
    winnerTools: "Prep-Time ETA · Multi-Stop Optimizer",
    why: "Unlike instant rides, food needs kitchen prep time. Holding orders in a 60–90 second matching window lets the optimizer bundle 2 nearby drop-offs onto one courier, cutting delivery cost by ~30%.",
    switchLater: "Drop out of batching for priority express orders or melting items like ice cream.",
    h3Note: "Greedy 1-to-1 wastes courier capacity",
    fifoNote: "Ignores drop-off route overlap",
    batchNote: "Winner! 60s batch window + prep-time sync",
  },
  {
    id: "scheduled",
    title: "4 · Scheduled Ride",
    signal: "Rider books a 5:00 AM airport cab 24 hours in advance",
    winner: "batch" as const,
    winnerTone: "db" as const,
    winnerLabel: "Pre-Reserve + Fallback",
    winnerTools: "Timer Wheel · T-15m Dispatch Fallback",
    why: "Store the reservation durably in the Trip DB and offer it to drivers in advance; if the assigned driver cancels or sleeps in, a T-15 minute timer automatically injects the trip into live H3 priority dispatch!",
    switchLater: "Add driver-wakeup check-ins at T-45 min to catch no-shows before the rush window.",
    h3Note: "Too early: live drivers at 5 PM won't be at 5 AM",
    fifoNote: "Doesn't guarantee a driver at the rider's home",
    batchNote: "Winner! Durable timer + T-15m live fallback",
  },
] as const;

export function RideChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), RIDE_CHOOSE_CASES.length - 1);
  const c = RIDE_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "h3",
      label: "Live H3 Geo + Road ETA + Serial Lock",
      icon: "/icons/ride/hex-map.jpg",
      y: 18,
      note: c.h3Note,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "h3",
    },
    {
      key: "fifo",
      label: "Geofenced FIFO Staging Queue",
      icon: "/icons/ride/car-pin.jpg",
      y: 74,
      note: c.fifoNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "fifo",
    },
    {
      key: "batch",
      label: "Windowed Batch / Scheduled Timer",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.batchNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "batch",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world mobility scenarios to the winning dispatch algorithm in 5 seconds — knowing when NOT to use plain nearest-driver H3 is a senior interview signal!
        </span>
      </div>

      <div className={s.grid4}>
        {RIDE_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning dispatch pattern comparison for ${c.title}`}>
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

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

          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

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
    say: "Point at the Ride-Sharing Hub: Start with sizing (1M active drivers, 250K GPS pings/sec, ~15 TB/yr trips, p99 match < 2s), then walk the 3 branches — H3 Geo Index in Redis RAM, Atomic Dispatch Lock + Road ETA, and Real-Time Surge & Offline Resilience.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Find Nearest",
    say: "Point at Branch 1 (Geo Index): Never scan 1M drivers in SQL! Tile each city with Uber's H3 hexagons (Res 9 ≈ 0.1 km²), query the rider's hex + 6 equal-distance neighbors (k-ring = 1) in Redis RAM in under 5 ms, and rank top candidates by real Road ETA (Estimated Time of Arrival).",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Double Dispatch",
    say: "Point at Branch 2 (Dispatch Lock): To guarantee zero double-booking when two riders request at the exact same millisecond, acquire an atomic Redis lock (SET lock:driver_id trip_id NX EX 15) before persisting MATCHED in the ACID Trip DB. If the driver ignores the offer, the 15s lock auto-expires and cascades to candidate #2.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · 250K Pings/s",
    say: "Point above Branch 1 wire: 1M drivers pinging every 4 seconds = 250,000 writes/sec. Keep live coordinates purely in city-sharded Redis RAM with a 15-second TTL (Time To Live) — zero disk writes on the hot path — and batch-stream GPS breadcrumbs via Kafka to S3 for analytics.",
    anchor: { x: 266, y: 38 },
  },
  {
    label: "Q4 · Surge Fairness",
    say: "Point at Branch 3 (Surge & Resilience): Compute supply vs demand per H3 hex cell over a sliding 2-minute Flink/Kafka window, smooth multipliers across neighboring cells so there are no harsh street-border price cliffs, and lock the quoted fare for 2–3 minutes during rider checkout.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you find the nearest drivers out of 1M cars in < 5 ms?",
    a: "Index drivers by H3 hex cell (Res 9) in city-sharded Redis RAM, query k-ring = 1 (7 hexes) in O(1), then rank the top 15 by Road ETA.",
  },
  {
    tab: 2,
    q: "Q2 · How do you guarantee two riders never book the same driver?",
    a: "Acquire an atomic Redis lock (SET lock:driver trip NX EX 15) before updating the ACID Trip DB; 15s TTL auto-releases ignored offers.",
  },
  {
    tab: 3,
    q: "Q3 · How does the system absorb 250,000 GPS pings/sec?",
    a: "Write only the latest coordinates to sharded Redis RAM with a 15s TTL (never PostgreSQL), and batch-archive history via Kafka to S3.",
  },
  {
    tab: 4,
    q: "Q4 · How do you compute surge pricing fairly without sudden price cliffs?",
    a: "Aggregate rider requests vs free drivers per H3 hex in a 2-minute sliding window, smooth across neighbors, and freeze quoted fares at checkout.",
  },
] as const;

const PITCH_30S =
  "A ride-sharing platform like Uber splits into two distinct engines: a write-heavy ephemeral Geo Index and a strongly consistent Dispatch State machine. With 1 million active drivers pinging GPS (Global Positioning System) every 4 seconds, we absorb 250,000 location writes/sec in city-sharded Redis RAM (Random Access Memory) keyed by H3 (Hexagonal Hierarchical Spatial Index) Resolution 9 cells with a 15-second TTL (Time To Live) so offline drivers vanish automatically. When a rider requests a trip, Dispatch queries the rider's hex plus 6 equal-distance neighbors (k-ring = 1) in under 5 ms (milliseconds), ranks the top candidates by real Road ETA (Estimated Time of Arrival), and acquires an atomic Redis SET NX 15-second lock before writing the trip to a city-sharded ACID database — guaranteeing zero double-booking. Finally, a streaming window computes smoothed per-hex surge multipliers while Kafka archives GPS breadcrumbs to object storage.";

const MEMORY_PILLS = [
  "1M Drivers ÷ 4s = 250K GPS Pings/s",
  "H3 Hex Res 9 + k-ring (7 cells) < 5 ms",
  "Redis RAM + 15s TTL (No Disk on GPS)",
  "Atomic SET NX 15s Lock = 0 Double-Book",
  "Rank by Road ETA, Not Straight Line",
  "Smoothed Hex Surge + City Sharding",
];

export function RideInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showGeo = idx === 0 || idx === 1 || idx === 3;
  const showDispatch = idx === 0 || idx === 2;
  const showSurge = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Uber whiteboard: connect the core Dispatch Hub to H3 Geo Index (250K pings/s), Atomic Dispatch Lock + Road ETA, and Smoothed Hex Surge + City Isolation.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Ride-Sharing Hub to H3 Geo Index, Atomic Dispatch Lock and Road ETA, and Surge Fairness with Offline Resilience">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Ride-Sharing Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/ride/car-pin.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Uber Dispatch</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">1M Cars · 250K/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showGeo ? "#7b2541" : "#d6cfc4"} strokeWidth={showGeo ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showDispatch ? "#244019" : "#d6cfc4"} strokeWidth={showDispatch ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showSurge ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showSurge ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showGeo && idx !== 3 && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showDispatch && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showSurge && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 250K Pings/s badge on Branch 1 wire */}
          {idx === 3 && (
            <g>
              <rect x="196" y="42" width="142" height="24" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
              <text x="267" y="57" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#7b2541">
                250K/s RAM · 15s TTL
              </text>
            </g>
          )}

          {/* Branch 1: H3 Geo Index */}
          <g opacity={showGeo ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 || idx === 3 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/ride/hex-map.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7b2541">1 · H3 Geo Index (RAM)</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">250K pings/s · k-ring &lt; 5 ms · 15s TTL</text>
          </g>

          {/* Branch 2: Dispatch Lock + Road ETA */}
          <g opacity={showDispatch ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/ride/car-pin.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Atomic Lock &amp; Road ETA</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">SET NX 15s Lock · ACID Trip State DB</text>
          </g>

          {/* Branch 3: Surge & Resilience */}
          <g opacity={showSurge ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#6b4910">3 · Surge &amp; City Isolation</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Smoothed Hex Surge · Kafka S3 Archive</text>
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
          <span>State 1M drivers, 250K GPS pings/s, ~15 TB/yr trips, and p99 match &lt; 2 sec.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Location &amp; State</small>
          <span>H3 hexes in Redis RAM (15s TTL) for GPS; atomic SET NX lock + ACID DB for trips.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Optimize &amp; Defend</small>
          <span>Rank by Road ETA, smooth per-hex surge, shard by city, and handle offline drops.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Because 1M drivers generate 250K GPS pings/sec, I store live coordinates purely in city-sharded Redis RAM indexed by H3 hexagons with a 15-second TTL, rank k-ring candidates by Road ETA, and use an atomic SET NX lock + ACID Trip DB to guarantee zero double-booking.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will update every driver&apos;s latitude and longitude in PostgreSQL every 4 seconds and run a straight-line distance query to broadcast the trip to the closest 10 cars.&rdquo;
        </div>
      </div>
    </div>
  );
}
